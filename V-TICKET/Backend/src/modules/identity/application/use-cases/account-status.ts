import { DomainError } from '../../../../shared/domain/domain-error';
import { DAY, identityErrors as err, POLICY } from '../../domain/identity-policy';
import { isGone, NO_PASSWORD_HASH, normalizeEmail, PRIVILEGED_ROLES, type LockReasonCode, type User } from '../../domain/user';
import { accAudit } from '../acc-audit';
import type { AuthContext, ClientInfo, IdentityDeps, IdentityRepositories } from '../ports';
import { opaqueToken, sha256 } from '../secure-token';
import type { OtpUseCases } from './otp';
import { confirmPassword } from './passwords';

const notFound = () => new DomainError('ACC_NOT_FOUND', 404, 'Không tìm thấy');
const invalidState = (message: string) => new DomainError('ACC_INVALID_STATE_TRANSITION', 409, message);
const requestExists = () => new DomainError('ACC_ACCOUNT_REQUEST_EXISTS', 409, 'Đã có yêu cầu xóa tài khoản đang chờ');

export interface AdminLockInput {
  reasonCode: LockReasonCode;
  reason: string;
  supportCaseId?: string;
}

export interface ClosureInput {
  type: 'LOCK' | 'DELETE';
  reason?: string;
  password?: string;
  stepUpToken?: string;
}

/** FEAT-ACC-015 (API-ACC-037/038) và FEAT-ACC-021 (API-ACC-056..058 + job ẩn danh hóa). */
export class AccountStatusUseCases {
  constructor(
    private readonly deps: IdentityDeps,
    private readonly otp: OtpUseCases,
  ) {}

  /** API-ACC-037 (BR-ACC-025, 027): khóa, thu hồi mọi phiên; khóa đè lên tự khóa (EC-ACC-023). */
  adminLock(actorId: string, targetId: string, input: AdminLockInput) {
    return this.deps.uow.transaction((repos) => this.lockIn(repos, actorId, targetId, input));
  }

  /** Lõi API-ACC-037 trong transaction có sẵn (xử lý vi phạm LOCK dùng chung, BR-ACC-051). */
  async lockIn(repos: IdentityRepositories, actorId: string, targetId: string, input: AdminLockInput) {
    if (actorId === targetId) throw selfForbidden();
    const peek = await repos.users.getUser(targetId);
    if (!peek || isGone(peek.status)) throw notFound();
    // Khóa mọi SUPER_ADMIN trước khi đếm để hai SA khóa nhau đồng thời không còn lại < 2.
    const superAdmins = peek.roles.includes('SUPER_ADMIN') ? await repos.users.lockSuperAdmins() : 0;
    const target = (await repos.users.getUserForUpdate(targetId))!;
    await this.checkAuthority(repos, actorId, target);
    if (target.status === 'LOCKED' && target.lockReasonCode !== 'USER_REQUEST')
      throw invalidState('Tài khoản đã bị khóa');
    if (target.roles.includes('SUPER_ADMIN') && target.status === 'ACTIVE' && superAdmins - 1 < POLICY.minSuperAdmins) {
      throw new DomainError(
        'ACC_MIN_SUPER_ADMIN',
        409,
        `Phải còn ít nhất ${POLICY.minSuperAdmins} Super Admin hoạt động`,
      );
    }
    if (target.status === 'PENDING_DELETION') {
      const pending = await repos.closures.pendingOf(targetId);
      if (pending) await repos.closures.cancel(targetId, pending.id);
    }
    const { version, lockedAt } = await repos.users.lock(targetId, input.reason, input.reasonCode, actorId);
    const revoked = await repos.sessions.revokeAllOfUser(targetId, 'ACCOUNT_LOCKED');
    const needsOwner = await afterLock(repos, targetId);
    await publishLocked(repos, targetId, version, input.reasonCode, actorId);
    await repos.audit.record(
      accAudit('user.lock', actorId, {
        resourceId: targetId,
        reason: input.reason,
        metadata: {
          reasonCode: input.reasonCode,
          supportCaseId: input.supportCaseId,
          revokedSessions: revoked,
          needsOwner,
        },
      }),
    );
    return { status: 'LOCKED' as const, lockedAt };
  }

  /** Gửi lại link mở lại tài khoản tự khóa (BR-ACC-041); không lộ trạng thái tài khoản (BR-ACC-007). */
  async resendReactivation(email: string): Promise<void> {
    const found = await this.deps.uow.repos.users.getUserByEmail(normalizeEmail(email));
    if (!found) return;
    const reactivate = opaqueToken();
    await this.deps.uow.transaction(async (repos) => {
      const user = await repos.users.getUserForUpdate(found.id);
      if (user?.status !== 'LOCKED' || user.lockReasonCode !== 'USER_REQUEST') return;
      if ((await repos.tokens.countSince(user.id, 'ACCOUNT_REACTIVATE', DAY)) >= POLICY.reactivateLinksPerDay) return;
      await repos.tokens.issue(user.id, 'ACCOUNT_REACTIVATE', reactivate.hash, POLICY.accountReactivateTtl);
      await repos.mail.enqueue(this.reactivateMail(user.email, reactivate.token, 'Bạn vừa yêu cầu gửi lại liên kết mở lại tài khoản.'));
    });
  }

  private reactivateMail(to: string, token: string, intro: string) {
    return {
      to,
      subject: 'Mở lại tài khoản V-TICKET',
      text: `${intro} Mở lại trong 24 giờ: ${this.deps.appUrl}/account/reactivate?token=${token}`,
    };
  }

  /** API-ACC-038. */
  async adminUnlock(actorId: string, targetId: string, reason: string) {
    if (actorId === targetId) throw selfForbidden();
    return this.deps.uow.transaction(async (repos) => {
      const target = await repos.users.getUserForUpdate(targetId);
      if (!target || isGone(target.status)) throw notFound();
      await this.checkAuthority(repos, actorId, target);
      const after = await repos.users.unlock(targetId);
      if (!after) throw invalidState('Tài khoản không ở trạng thái bị khóa');
      await publishUnlocked(repos, targetId, after.version, actorId);
      await repos.audit.record(accAudit('user.unlock', actorId, { resourceId: targetId, reason }));
      return { status: after.status };
    });
  }

  /** API-ACC-039 (BR-ACC-027): buộc đặt lại mật khẩu — thu hồi mọi phiên, gửi link đặt lại; Admin không xem/đặt mật khẩu thay. */
  forceCredentialReset(actorId: string, targetId: string, input: { password: boolean; mfa: boolean; supportCaseId: string }) {
    if (actorId === targetId) throw selfForbidden();
    const reset = opaqueToken();
    return this.deps.uow.transaction(async (repos) => {
      const target = await repos.users.getUserForUpdate(targetId);
      if (!target || isGone(target.status)) throw notFound();
      await this.checkAuthority(repos, actorId, target);
      let revokedSessions = 0;
      if (input.password) {
        await repos.users.setMustResetPassword(targetId);
        revokedSessions = await repos.sessions.revokeAllOfUser(targetId, 'FORCED_RESET');
        // Tài khoản bị khóa: chỉ đặt cờ, link gửi khi mở khóa không có — user dùng "quên mật khẩu" sau khi được mở khóa.
        if (target.status === 'ACTIVE') {
          await repos.tokens.issue(targetId, 'PASSWORD_RESET', reset.hash, POLICY.passwordResetTtl);
          await repos.mail.enqueue({
            to: target.email,
            subject: 'V-TICKET yêu cầu bạn đặt lại mật khẩu',
            text: `Quản trị viên yêu cầu đặt lại mật khẩu vì lý do bảo mật. Mở liên kết trong 30 phút: ${this.deps.appUrl}/reset-password?token=${reset.token}`,
          });
        }
      }
      // shortcut: 2FA (FEAT-ACC-008) chưa làm nên `mfa` chưa có factor nào để xóa; nối vào khi có mfa_factors.
      await repos.audit.record(
        accAudit('user.force_credential_reset', actorId, {
          resourceId: targetId,
          metadata: { password: input.password, mfa: input.mfa, supportCaseId: input.supportCaseId, revokedSessions },
        }),
      );
      return { password: input.password, mfa: input.mfa, revokedSessions };
    });
  }

  /** API-ACC-056: tự khóa (BR-ACC-041) hoặc yêu cầu xóa sau 14 ngày (BR-ACC-042); cần xác nhận lại mật khẩu hoặc step-up OTP. */
  async requestClosure({ user, sessionId }: AuthContext, input: ClosureInput, client: ClientInfo) {
    await this.reconfirm(user.id, input, client);
    if (user.status === 'PENDING_DELETION') throw requestExists();
    if (user.status !== 'ACTIVE') throw invalidState('Tài khoản không ở trạng thái hoạt động');
    if (input.type === 'DELETE') {
      const blockers = await this.blockers(this.deps.uow.repos, user.id);
      if (blockers.length) {
        throw new DomainError('ACC_ACCOUNT_DELETION_BLOCKED', 409, 'Chưa thể xóa tài khoản', { blockers });
      }
    }
    const reactivate = opaqueToken();
    return this.deps.uow.transaction(async (repos) => {
      const current = await repos.users.getUserForUpdate(user.id);
      if (current?.status !== 'ACTIVE') throw requestExists();
      if (input.type === 'LOCK') {
        const request = (await repos.closures.create(user.id, 'LOCK', input.reason))!;
        const { version } = await repos.users.lock(
          user.id,
          input.reason ?? 'Người dùng tự khóa',
          'USER_REQUEST',
          user.id,
        );
        const revoked = await repos.sessions.revokeAllOfUser(user.id, 'ACCOUNT_LOCKED');
        await afterLock(repos, user.id);
        await repos.tokens.issue(user.id, 'ACCOUNT_REACTIVATE', reactivate.hash, POLICY.accountReactivateTtl);
        await repos.mail.enqueue(this.reactivateMail(user.email, reactivate.token, 'Tài khoản đã khóa và mọi phiên đã bị thu hồi.'));
        await publishLocked(repos, user.id, version, 'USER_REQUEST', user.id);
        await repos.audit.record(
          accAudit('account.lock_self', user.id, { metadata: { requestId: request.id, revokedSessions: revoked } }),
        );
        return { requestId: request.id, type: 'LOCK' as const };
      }
      const request = await repos.closures.create(user.id, 'DELETE', input.reason, POLICY.deletionCooling);
      if (!request) throw requestExists();
      await repos.users.transition(user.id, 'ACTIVE', 'PENDING_DELETION');
      const revoked = await repos.sessions.revokeAllOfUser(user.id, 'ACCOUNT_DELETION_REQUESTED', sessionId);
      await repos.mail.enqueue({
        to: user.email,
        subject: 'Yêu cầu xóa tài khoản V-TICKET',
        text: `Tài khoản sẽ bị xóa vào ${request.scheduledAt!.toISOString()}. Đăng nhập và chọn "Giữ tài khoản" trước thời điểm đó để hủy.`,
      });
      await repos.audit.record(
        accAudit('account.delete_requested', user.id, {
          metadata: { requestId: request.id, revokedSessions: revoked },
        }),
      );
      return { requestId: request.id, type: 'DELETE' as const, scheduledAt: request.scheduledAt };
    });
  }

  /** API-ACC-057. */
  cancelClosure(userId: string, requestId: string) {
    return this.deps.uow.transaction(async (repos) => {
      const { cancelled, exists } = await repos.closures.cancel(userId, requestId);
      if (!exists) throw notFound();
      if (!cancelled) throw invalidState('Yêu cầu không còn ở trạng thái chờ');
      await repos.users.transition(userId, 'PENDING_DELETION', 'ACTIVE');
      await repos.audit.record(accAudit('account.delete_cancelled', userId, { metadata: { requestId } }));
      return { status: 'CANCELLED' as const };
    });
  }

  /** Hiển thị "Tài khoản đang chờ xóa vào {ngày}" (EC-ACC-023). */
  pendingClosure(userId: string) {
    return this.deps.uow.repos.closures.pendingOf(userId);
  }

  /**
   * API-ACC-058: chỉ mở được tài khoản tự khóa; Admin đã khóa (đè) → 423. Tài khoản tạo qua Google chưa có mật khẩu
   * nên chỉ cần link (đã gửi tới email của chính tài khoản); có mật khẩu thì phải nhập lại.
   */
  async reactivate(token: string, password: string | undefined, client: ClientInfo) {
    const { uow } = this.deps;
    const found = await uow.repos.tokens.findOpen(sha256(token), 'ACCOUNT_REACTIVATE');
    if (!found) throw err.tokenInvalid();
    if (found.expired) throw err.tokenExpired();
    const account = await uow.repos.users.getLoginAccountById(found.userId);
    if (account?.passwordHash !== NO_PASSWORD_HASH) await confirmPassword(this.deps, found.userId, password, client);
    return uow.transaction(async (repos) => {
      if (!(await repos.tokens.consume(found.id))) throw err.tokenInvalid();
      const after = await repos.users.unlock(found.userId, 'USER_REQUEST');
      if (!after) {
        if ((await repos.users.getUser(found.userId))?.status === 'LOCKED') throw err.accountLocked();
        throw err.tokenInvalid();
      }
      await publishUnlocked(repos, found.userId, after.version, found.userId);
      await repos.audit.record(accAudit('account.reactivate', found.userId));
      return { status: after.status };
    });
  }

  /** Job hằng ngày (BR-ACC-042): ẩn danh hóa tài khoản hết thời gian chờ; còn điều kiện chặn thì hoãn 1 ngày và báo user. */
  async completeDueDeletions(): Promise<number> {
    let completed = 0;
    for (const requestId of await this.deps.uow.repos.closures.listDue(100)) {
      const done = await this.deps.uow.transaction(async (repos) => {
        const userId = await repos.closures.lockDue(requestId);
        if (!userId) return false;
        const blockers = await this.blockers(repos, userId);
        if (blockers.length) {
          await repos.closures.postpone(requestId, DAY);
          const email = (await repos.users.getUser(userId))!.email;
          await repos.mail.enqueue({
            to: email,
            subject: 'Chưa thể hoàn tất xóa tài khoản V-TICKET',
            text: `Còn điều kiện chặn (${blockers.join(', ')}). Hệ thống sẽ thử lại sau 24 giờ.`,
          });
          return false;
        }
        const version = await repos.users.anonymize(userId);
        await repos.sessions.revokeAllOfUser(userId, 'ACCOUNT_DELETED');
        await repos.closures.complete(requestId);
        // EV-064: không chứa PII.
        await repos.events.publish({
          eventType: 'identity.user.deleted',
          aggregateType: 'user',
          aggregateId: userId,
          aggregateVersion: version,
          actor: { type: 'SYSTEM' },
          payload: { userId, anonymizedAt: new Date().toISOString() },
        });
        await repos.audit.record(
          accAudit('account.deleted', userId, { actor: { type: 'SYSTEM' }, metadata: { requestId } }),
        );
        return true;
      });
      if (done) completed++;
    }
    return completed;
  }

  private async blockers(repos: IdentityRepositories, userId: string): Promise<string[]> {
    return [...(await repos.users.deletionBlockers(userId)), ...(await this.deps.externalDeletionBlockers(userId))];
  }

  private async reconfirm(userId: string, input: ClosureInput, client: ClientInfo): Promise<void> {
    if (input.password !== undefined) return confirmPassword(this.deps, userId, input.password, client);
    if (!(await this.otp.consumeStepUp(userId, input.stepUpToken))) {
      throw new DomainError('ACC_STEP_UP_REQUIRED', 403, 'Cần xác nhận lại bằng mật khẩu hoặc OTP');
    }
  }

  /** BR-ACC-027: ADMIN không khóa/mở khóa ADMIN, SUPER_ADMIN; chỉ SUPER_ADMIN làm được. */
  private async checkAuthority(repos: IdentityRepositories, actorId: string, target: User): Promise<void> {
    if (!target.roles.some((r) => PRIVILEGED_ROLES.includes(r))) return;
    const actor = await repos.users.getUser(actorId);
    if (!actor?.roles.includes('SUPER_ADMIN')) {
      throw new DomainError('ACC_INSUFFICIENT_AUTHORITY', 403, 'Không đủ thẩm quyền với tài khoản quản trị');
    }
  }
}

const selfForbidden = () =>
  new DomainError('ACC_SELF_ACTION_FORBIDDEN', 403, 'Không thể thao tác trên chính tài khoản của mình');

/** EV-002: BKG, PAY, TKT… tiêu thụ để chặn thao tác mới của user bị khóa. */
const publishLocked = (
  repos: IdentityRepositories,
  userId: string,
  version: number,
  reasonCode: LockReasonCode,
  lockedBy: string,
) =>
  repos.events.publish({
    eventType: 'identity.user.locked',
    aggregateType: 'user',
    aggregateId: userId,
    aggregateVersion: version,
    actor: { type: 'USER', userId: lockedBy },
    payload: { userId, reasonCode, lockedBy },
  });

const publishUnlocked = (repos: IdentityRepositories, userId: string, version: number, unlockedBy: string) =>
  repos.events.publish({
    eventType: 'identity.user.unlocked',
    aggregateType: 'user',
    aggregateId: userId,
    aggregateVersion: version,
    actor: { type: 'USER', userId: unlockedBy },
    payload: { userId, unlockedBy },
  });

/**
 * Sau khi khóa: hủy yêu cầu chuyển quyền đang chờ (EC-ACC-024); tổ chức mất chủ sở hữu/Organizer cuối → needs_owner (BR-ACC-020, 046).
 * shortcut: chưa gửi cảnh báo cho Admin (chưa có Notification Center MOD-14); Admin thấy qua cờ `needsOwner` của tổ chức.
 */
async function afterLock(repos: IdentityRepositories, userId: string) {
  await repos.organizations.cancelTransfersOf(userId);
  return repos.organizations.flagNeedsOwner(userId);
}

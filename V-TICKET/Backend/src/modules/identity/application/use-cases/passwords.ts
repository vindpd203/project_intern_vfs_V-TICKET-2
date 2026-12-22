import { DomainError } from '../../../../shared/domain/domain-error';
import { HOUR, identityErrors as err, POLICY } from '../../domain/identity-policy';
import { checkPasswordPolicy } from '../../domain/password-policy';
import { isGone, normalizeEmail } from '../../domain/user';
import type { AuthContext, ClientInfo, IdentityDeps, IdentityUnitOfWork } from '../ports';
import { accAudit } from '../acc-audit';
import { opaqueToken, sha256 } from '../secure-token';

export const temporarilyLocked = (retryAfter: number) =>
  new DomainError('ACC_TEMPORARILY_LOCKED', 423, 'Nhập sai mật khẩu quá nhiều lần, thử lại sau', { retryAfter });

/** Mọi lần sai mật khẩu (đăng nhập, liên kết Google, nhập lại mật khẩu) dùng chung bộ đếm khóa tạm (BR-ACC-006). */
export function recordPasswordFailure(uow: IdentityUnitOfWork, userId: string, client: ClientInfo): Promise<void> {
  return uow.transaction(async (repos) => {
    const lockedNow = await repos.users.recordLoginFailure(
      userId,
      client,
      POLICY.loginFailLimit,
      POLICY.loginFailWindow,
      POLICY.loginLockDuration,
    );
    // spec v2: mọi lần thử đã vào login_history; audit chỉ ghi lần có tác động bảo mật (khóa tạm).
    if (lockedNow) {
      await repos.audit.record(
        accAudit('auth.login.locked', userId, { actor: { type: 'SYSTEM' }, result: 'DENIED', reason: 'LOGIN_FAILURE_LIMIT' }),
      );
    }
  });
}

/**
 * Nhập lại mật khẩu khi đã có phiên (đổi mật khẩu, đổi email, đóng/mở lại tài khoản): đang khóa tạm → 423,
 * sai → tính vào bộ đếm như đăng nhập, để token bị lộ không dò được mật khẩu.
 */
export async function confirmPassword(
  { uow, hasher }: Pick<IdentityDeps, 'uow' | 'hasher'>,
  userId: string,
  password: string | undefined,
  client: ClientInfo,
): Promise<void> {
  const account = await uow.repos.users.getLoginAccountById(userId);
  if (!account || password === undefined) throw err.invalidCredentials();
  if (account.lockSeconds > 0) throw temporarilyLocked(account.lockSeconds);
  if (await hasher.verify(password, account.passwordHash)) return;
  await recordPasswordFailure(uow, userId, client);
  throw err.invalidCredentials();
}

/** API-ACC-008, 009, 010. */
export class PasswordUseCases {
  constructor(private readonly deps: IdentityDeps) {}

  /** API-ACC-008. Luôn kết thúc bình thường; user LOCKED không nhận link (BR-ACC-010). */
  async forgotPassword(email: string): Promise<void> {
    const { uow, appUrl } = this.deps;
    const user = await uow.repos.users.getUserByEmail(normalizeEmail(email));
    if (!user || user.status === 'LOCKED' || isGone(user.status)) return;
    const reset = opaqueToken();
    await uow.transaction(async (repos) => {
      if ((await repos.tokens.countSince(user.id, 'PASSWORD_RESET', HOUR)) >= POLICY.passwordResetPerHour) return;
      await repos.tokens.issue(user.id, 'PASSWORD_RESET', reset.hash, POLICY.passwordResetTtl);
      await repos.mail.enqueue({
        to: user.email,
        subject: 'Đặt lại mật khẩu V-TICKET',
        text: `Mở liên kết trong 30 phút để đặt mật khẩu mới: ${appUrl}/reset-password?token=${reset.token}`,
      });
    });
  }

  /** API-ACC-009. Thu hồi mọi phiên, gỡ khóa tạm. */
  async resetPassword(token: string, newPassword: string): Promise<void> {
    const { uow, hasher } = this.deps;
    const found = await uow.repos.tokens.findOpen(sha256(token), 'PASSWORD_RESET');
    if (!found || found.status === 'LOCKED' || isGone(found.status)) throw err.tokenInvalid();
    if (found.expired) throw err.tokenExpired();
    checkPasswordPolicy(newPassword, found.email);
    const passwordHash = await hasher.hash(newPassword);
    await uow.transaction(async (repos) => {
      if (!(await repos.tokens.consume(found.id))) throw err.tokenInvalid();
      await repos.users.setPassword(found.userId, passwordHash);
      await repos.users.clearLock(found.userId);
      const revoked = await repos.sessions.revokeAllOfUser(found.userId, 'PASSWORD_RESET');
      await repos.audit.record(accAudit('password.reset', found.userId, { metadata: { revokedSessions: revoked } }));
      await repos.mail.enqueue(passwordChangedMail(found.email));
    });
  }

  /** API-ACC-010. Giữ phiên hiện tại, thu hồi phiên khác; access token cũ hết hiệu lực do `ver` tăng. */
  async changePassword({ user, sessionId }: AuthContext, currentPassword: string, newPassword: string, client: ClientInfo) {
    const { uow, hasher } = this.deps;
    await confirmPassword(this.deps, user.id, currentPassword, client);
    checkPasswordPolicy(newPassword, user.email);
    const passwordHash = await hasher.hash(newPassword);
    await uow.transaction(async (repos) => {
      await repos.users.setPassword(user.id, passwordHash);
      const revoked = await repos.sessions.revokeAllOfUser(user.id, 'PASSWORD_CHANGED', sessionId);
      await repos.audit.record(accAudit('password.change', user.id, { metadata: { revokedSessions: revoked } }));
      await repos.mail.enqueue(passwordChangedMail(user.email));
    });
  }
}

const passwordChangedMail = (to: string) => ({
  to,
  subject: 'Mật khẩu V-TICKET đã thay đổi',
  text: 'Mật khẩu tài khoản của bạn vừa được thay đổi. Nếu không phải bạn, hãy đặt lại mật khẩu ngay.',
});

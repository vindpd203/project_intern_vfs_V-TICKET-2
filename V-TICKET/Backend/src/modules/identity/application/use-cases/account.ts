import { DomainError } from '../../../../shared/domain/domain-error';
import { POLICY } from '../../domain/identity-policy';
import { normalizePhone } from '../../domain/phone';
import { normalizeEmail, type User } from '../../domain/user';
import { accAudit } from '../acc-audit';
import type { AuthContext, ClientInfo, IdentityDeps, UserSearch } from '../ports';
import { opaqueToken } from '../secure-token';
import { decodeCursor, keysetPage } from './history';
import { maskEmail } from './organizations';
import { confirmPassword } from './passwords';

export type UserSearchQuery = Omit<UserSearch, 'email' | 'phone' | 'name' | 'after'> & {
  q?: string;
  cursor?: string;
  supportCaseId?: string;
  incidentId?: string;
};

const EMAIL_SHAPE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface ProfileInput {
  fullName?: string;
  phone?: string;
  locale?: 'vi' | 'en';
  email?: string;
  currentPassword?: string;
}

const deviceNotFound = () => new DomainError('ACC_DEVICE_NOT_FOUND', 404, 'Không tìm thấy thiết bị');

/** API-ACC-012, 016..021, 061: hồ sơ, phiên, thiết bị của chính người dùng. */
export class AccountUseCases {
  constructor(private readonly deps: IdentityDeps) {}

  /**
   * API-ACC-012. Đổi email (BR-ACC-017, EC-ACC-015): nhập lại mật khẩu, lưu `pending_email`, link tới email mới,
   * báo email cũ; email mới đã có chủ thì chỉ báo email đó, phản hồi giống hệt (không lộ tồn tại).
   */
  async updateProfile(
    userId: string,
    input: ProfileInput,
    expectedVersion: number,
    client: ClientInfo,
  ): Promise<{ user: User; emailChangeRequested: boolean }> {
    const { email, currentPassword, ...fields } = input;
    const phone = fields.phone === undefined ? undefined : normalizePhone(fields.phone);
    if (phone === null) throw new DomainError('ACC_VALIDATION_FAILED', 422, 'Số điện thoại phải theo E.164');
    if (email !== undefined) await confirmPassword(this.deps, userId, currentPassword, client);
    const change = opaqueToken();
    return this.deps.uow.transaction(async (repos) => {
      const before = (await repos.users.getUser(userId))!;
      if (!(await repos.users.updateProfile(userId, { ...fields, phone }, expectedVersion))) {
        throw new DomainError('ACC_VERSION_CONFLICT', 409, 'Hồ sơ đã bị sửa ở nơi khác, tải lại rồi thử lại');
      }
      const target = email === undefined ? null : normalizeEmail(email);
      const emailChangeRequested = target !== null && target !== before.email;
      if (emailChangeRequested) {
        if (await repos.users.getUserByEmail(target)) {
          await repos.mail.enqueue({
            to: target,
            subject: 'Yêu cầu đổi email V-TICKET',
            text: 'Có người muốn đổi email tài khoản V-TICKET sang địa chỉ này, nhưng địa chỉ đã gắn với một tài khoản khác nên yêu cầu không được thực hiện.',
          });
        } else {
          await repos.users.setPendingEmail(userId, target);
          await repos.tokens.issue(userId, 'EMAIL_CHANGE', change.hash, POLICY.emailVerifyTtl);
          await repos.mail.enqueue({
            to: target,
            subject: 'Xác nhận email mới cho V-TICKET',
            text: `Mở liên kết trong 24 giờ để dùng email này cho tài khoản: ${this.deps.appUrl}/verify-email?token=${change.token}`,
          });
          await repos.mail.enqueue({
            to: before.email,
            subject: 'Yêu cầu đổi email V-TICKET',
            text: 'Tài khoản của bạn vừa yêu cầu đổi email. Email hiện tại vẫn dùng để đăng nhập cho tới khi email mới được xác nhận. Nếu không phải bạn, hãy đổi mật khẩu ngay.',
          });
        }
        await repos.audit.record(accAudit('profile.email_change_requested', userId));
      }
      return { user: (await repos.users.getUser(userId))!, emailChangeRequested };
    });
  }

  /**
   * API-ACC-036 (BR-ACC-058): `q` là email/SĐT đầy đủ (so khớp chính xác) hoặc ≥ 3 ký tự họ tên; không tìm một phần
   * email/SĐT. Operator (không giữ ADMIN/SUPER_ADMIN) phải kèm mã hồ sơ; mọi lượt tìm được audit, không ghi `q`.
   */
  async searchUsers(actor: User, query: UserSearchQuery) {
    const { q, cursor, supportCaseId, incidentId, ...filter } = query;
    const invalid = (message: string) => new DomainError('ACC_VALIDATION_FAILED', 422, message);
    if (!actor.roles.some((r) => r === 'ADMIN' || r === 'SUPER_ADMIN') && !supportCaseId && !incidentId) {
      throw invalid('Operator cần supportCaseId hoặc incidentId');
    }
    const term = q?.trim() ?? '';
    const by: Pick<UserSearch, 'email' | 'phone' | 'name'> = {};
    if (term.includes('@')) {
      if (!EMAIL_SHAPE.test(term)) throw invalid('Chỉ tìm theo email đầy đủ');
      by.email = normalizeEmail(term);
    } else if (/^[+\d][\d\s.-]*$/.test(term)) {
      const phone = normalizePhone(term);
      if (!phone) throw invalid('Chỉ tìm theo số điện thoại đầy đủ (E.164)');
      by.phone = phone;
    } else if (term) {
      if (term.length < 3) throw invalid('Tìm theo họ tên cần ít nhất 3 ký tự');
      by.name = term;
    }
    const rows = await this.deps.uow.repos.users.search({ ...filter, ...by, after: cursor ? decodeCursor(cursor) : undefined });
    const { items, nextCursor } = keysetPage(rows, filter.limit);
    await this.deps.uow.transaction((repos) =>
      repos.audit.record(
        accAudit('user.search', actor.id, {
          resourceType: 'user',
          metadata: { by: Object.keys(by)[0] ?? null, ...filter, supportCaseId, incidentId, resultCount: items.length },
        }),
      ),
    );
    return { items: items.map(({ email, createdAt: _c, ...u }) => ({ ...u, emailMasked: maskEmail(email) })), nextCursor };
  }

  /** API-ACC-016. */
  async listSessions({ user, sessionId }: AuthContext) {
    const sessions = await this.deps.uow.repos.sessions.listActive(user.id);
    return sessions.map((s) => ({ ...s, current: s.id === sessionId }));
  }

  /** API-ACC-017. */
  async revokeSession(userId: string, sessionId: string): Promise<void> {
    await this.deps.uow.transaction(async (repos) => {
      if (!(await repos.sessions.revoke(sessionId, 'USER_REVOKED', userId))) {
        throw new DomainError('ACC_SESSION_NOT_FOUND', 404, 'Không tìm thấy phiên');
      }
      await repos.audit.record(accAudit('session.revoke', userId, { resourceType: 'session', resourceId: sessionId }));
    });
  }

  /** API-ACC-042: quyền hiệu lực theo scope (TC-ACC-055). Chưa cache 60 s; client gọi khi đăng nhập/đổi portal. */
  async listPermissions(userId: string) {
    const permissions = await this.deps.uow.repos.users.listPermissions(userId);
    return { permissions, computedAt: new Date().toISOString() };
  }

  /** API-ACC-019. */
  async listDevices({ user, sessionId }: AuthContext) {
    const { devices, sessions } = this.deps.uow.repos;
    const [list, currentDevice] = await Promise.all([devices.list(user.id), sessions.deviceOf(sessionId)]);
    return list.map((d) => ({ ...d, current: d.id === currentDevice }));
  }

  /** API-ACC-020. */
  async renameDevice(userId: string, deviceId: string, name: string) {
    const device = await this.deps.uow.repos.devices.rename(userId, deviceId, name);
    if (!device) throw deviceNotFound();
    return device;
  }

  /** API-ACC-021: gỡ thiết bị và thu hồi mọi phiên trên đó. */
  async removeDevice(userId: string, deviceId: string): Promise<void> {
    await this.deps.uow.transaction(async (repos) => {
      if (!(await repos.devices.remove(userId, deviceId))) throw deviceNotFound();
      const revoked = await repos.sessions.revokeByDevice(deviceId, 'DEVICE_REMOVED');
      await repos.audit.record(accAudit('device.remove', userId, { resourceType: 'device', resourceId: deviceId, metadata: { revoked } }));
    });
  }

  /** API-ACC-061: "Đây là tôi" / "Không phải tôi"; DENIED thu hồi phiên của lần đăng nhập đó (BR-ACC-044). */
  async confirmLogin(userId: string, entryId: string, result: 'CONFIRMED' | 'DENIED') {
    await this.deps.uow.transaction(async (repos) => {
      const { updated, exists } = await repos.users.confirmLogin(userId, entryId, result);
      if (!updated && !exists) throw new DomainError('ACC_NOT_FOUND', 404, 'Không tìm thấy lần đăng nhập');
      if (!updated) throw new DomainError('ACC_INVALID_STATE_TRANSITION', 409, 'Lần đăng nhập này đã được phản hồi');
      const revoked = result === 'DENIED' && updated.sessionId ? await repos.sessions.revoke(updated.sessionId, 'USER_DENIED_LOGIN', userId) : 0;
      await repos.audit.record(accAudit(`login.${result.toLowerCase()}`, userId, { resourceType: 'login_history', resourceId: entryId, metadata: { revoked } }));
    });
    return { id: entryId, userConfirmation: result };
  }

  /** API-ACC-018. */
  revokeOtherSessions({ user, sessionId }: AuthContext): Promise<number> {
    return this.deps.uow.transaction(async (repos) => {
      const revoked = await repos.sessions.revokeAllOfUser(user.id, 'USER_REVOKED', sessionId);
      await repos.audit.record(accAudit('session.revoke_others', user.id, { metadata: { revoked } }));
      return revoked;
    });
  }
}

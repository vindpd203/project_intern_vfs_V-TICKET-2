import { HOUR, identityErrors as err, POLICY } from '../../domain/identity-policy';
import { checkPasswordPolicy } from '../../domain/password-policy';
import { isGone, normalizeEmail } from '../../domain/user';
import type { AuthContext, IdentityDeps } from '../ports';
import { opaqueToken, sha256 } from '../secure-token';

/** API-ACC-008, 009, 010. */
export class PasswordUseCases {
  constructor(private readonly deps: IdentityDeps) {}

  /** API-ACC-008. Luôn kết thúc bình thường; user LOCKED không nhận link (BR-ACC-010). */
  async forgotPassword(email: string): Promise<void> {
    const { uow, mailer, appUrl } = this.deps;
    const user = await uow.repos.users.getUserByEmail(normalizeEmail(email));
    if (!user || user.status === 'LOCKED' || isGone(user.status)) return;
    const reset = opaqueToken();
    const issued = await uow.transaction(async (repos) => {
      if ((await repos.tokens.countSince(user.id, 'PASSWORD_RESET', HOUR)) >= POLICY.passwordResetPerHour) return false;
      await repos.tokens.issue(user.id, 'PASSWORD_RESET', reset.hash, POLICY.passwordResetTtl);
      return true;
    });
    if (!issued) return;
    await mailer.send({
      to: user.email,
      subject: 'Đặt lại mật khẩu V-TICKET',
      text: `Mở liên kết trong 30 phút để đặt mật khẩu mới: ${appUrl}/reset-password?token=${reset.token}`,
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
      await repos.sessions.revokeAllOfUser(found.userId, 'PASSWORD_RESET');
    });
    await this.notifyChanged(found.email);
  }

  /** API-ACC-010. Giữ phiên hiện tại, thu hồi phiên khác; access token cũ hết hiệu lực do `ver` tăng. */
  async changePassword({ user, sessionId }: AuthContext, currentPassword: string, newPassword: string) {
    const { uow, hasher } = this.deps;
    const stored = await uow.repos.users.getPasswordHash(user.id);
    if (!stored || !(await hasher.verify(currentPassword, stored))) throw err.invalidCredentials();
    checkPasswordPolicy(newPassword, user.email);
    const passwordHash = await hasher.hash(newPassword);
    await uow.transaction(async (repos) => {
      await repos.users.setPassword(user.id, passwordHash);
      await repos.sessions.revokeAllOfUser(user.id, 'PASSWORD_CHANGED', sessionId);
    });
    await this.notifyChanged(user.email);
  }

  private notifyChanged(to: string) {
    return this.deps.mailer.send({
      to,
      subject: 'Mật khẩu V-TICKET đã thay đổi',
      text: 'Mật khẩu tài khoản của bạn vừa được thay đổi. Nếu không phải bạn, hãy đặt lại mật khẩu ngay.',
    });
  }
}

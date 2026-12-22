import { DomainError } from '../../../../shared/domain/domain-error';
import { DAY, identityErrors as err, POLICY } from '../../domain/identity-policy';
import { checkPasswordPolicy } from '../../domain/password-policy';
import { normalizePhone } from '../../domain/phone';
import { normalizeEmail } from '../../domain/user';
import { accAudit } from '../acc-audit';
import type { IdentityDeps } from '../ports';
import { opaqueToken, sha256 } from '../secure-token';

/** API-ACC-001..003: đăng ký và xác minh email. */
export class RegistrationUseCases {
  constructor(private readonly deps: IdentityDeps) {}

  /** API-ACC-001. Email đã tồn tại vẫn kết thúc bình thường để không lộ email (BR-ACC-007). */
  async register(email: string, password: string, fullName: string, phone?: string): Promise<void> {
    const normalized = normalizeEmail(email);
    checkPasswordPolicy(password, normalized);
    // SĐT lưu chưa xác minh; xác minh qua OTP PHONE_VERIFY (API-ACC-044/045) mới dùng đăng nhập được.
    const e164 = phone === undefined ? null : normalizePhone(phone);
    if (phone !== undefined && !e164) throw new DomainError('ACC_VALIDATION_FAILED', 422, 'Số điện thoại phải theo E.164');
    const passwordHash = await this.deps.hasher.hash(password);
    const verify = opaqueToken();
    await this.deps.uow.transaction(async (repos) => {
      const userId = await repos.users.createUser(normalized, fullName, passwordHash, e164);
      if (!userId) return;
      await repos.tokens.issue(userId, 'EMAIL_VERIFY', verify.hash, POLICY.emailVerifyTtl);
      // EV-001: không chứa email (domain-events §payload).
      await repos.events.publish({
        eventType: 'identity.user.registered',
        aggregateType: 'user',
        aggregateId: userId,
        aggregateVersion: 1,
        actor: { type: 'USER', userId },
        payload: { userId, occurredAt: new Date().toISOString() },
      });
      await repos.mail.enqueue(this.verifyMail(normalized, verify.token));
    });
  }

  /** API-ACC-003. Luôn kết thúc bình thường; quá 5 lần/ngày thì không gửi. */
  async resendVerification(email: string): Promise<void> {
    const user = await this.deps.uow.repos.users.getUserByEmail(normalizeEmail(email));
    if (!user || user.status !== 'PENDING_VERIFICATION') return;
    const verify = opaqueToken();
    await this.deps.uow.transaction(async (repos) => {
      if ((await repos.tokens.countSince(user.id, 'EMAIL_VERIFY', DAY)) >= POLICY.emailVerifyPerDay) return;
      await repos.tokens.issue(user.id, 'EMAIL_VERIFY', verify.hash, POLICY.emailVerifyTtl);
      await repos.mail.enqueue(this.verifyMail(user.email, verify.token));
    });
  }

  /** API-ACC-002. */
  async verifyEmail(token: string): Promise<{ status: string }> {
    const found = await this.deps.uow.repos.tokens.findOpen(sha256(token), 'EMAIL_VERIFY');
    if (!found) return this.confirmEmailChange(token);
    if (found.expired) throw err.tokenExpired();
    const status = await this.deps.uow.transaction(async (repos) => {
      if (!(await repos.tokens.consume(found.id))) throw err.tokenInvalid();
      const after = await repos.users.activate(found.userId);
      if (after.changed) {
        await repos.events.publish({
          eventType: 'identity.user.email_verified',
          aggregateType: 'user',
          aggregateId: found.userId,
          aggregateVersion: after.version,
          actor: { type: 'USER', userId: found.userId },
          payload: { userId: found.userId },
        });
      }
      return after.status;
    });
    return { status };
  }

  /** BR-ACC-017: token EMAIL_CHANGE cùng endpoint xác minh; kiểm tra lại email chưa có chủ lúc xác nhận. */
  private async confirmEmailChange(token: string): Promise<{ status: string }> {
    const found = await this.deps.uow.repos.tokens.findOpen(sha256(token), 'EMAIL_CHANGE');
    if (!found) throw err.tokenInvalid();
    if (found.expired) throw err.tokenExpired();
    return this.deps.uow.transaction(async (repos) => {
      if (!(await repos.tokens.consume(found.id))) throw err.tokenInvalid();
      const changed = await repos.users.confirmEmailChange(found.userId);
      if (!changed) throw err.tokenInvalid();
      if (changed === 'TAKEN') throw new DomainError('ACC_EMAIL_UNAVAILABLE', 409, 'Email này đã gắn với tài khoản khác');
      await repos.events.publish({
        eventType: 'identity.user.email_changed',
        aggregateType: 'user',
        aggregateId: found.userId,
        aggregateVersion: changed.version,
        actor: { type: 'USER', userId: found.userId },
        payload: { userId: found.userId },
      });
      await repos.audit.record(accAudit('profile.email_changed', found.userId));
      return { status: 'EMAIL_CHANGED' };
    });
  }

  private verifyMail(to: string, token: string) {
    return {
      to,
      subject: 'Xác minh email V-TICKET',
      text: `Mở liên kết trong 24 giờ để xác minh: ${this.deps.appUrl}/verify-email?token=${token}`,
    };
  }
}

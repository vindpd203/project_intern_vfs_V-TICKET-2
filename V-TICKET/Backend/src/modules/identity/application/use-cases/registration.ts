import { DAY, identityErrors as err, POLICY } from '../../domain/identity-policy';
import { checkPasswordPolicy } from '../../domain/password-policy';
import { normalizeEmail } from '../../domain/user';
import type { IdentityDeps } from '../ports';
import { opaqueToken, sha256 } from '../secure-token';

/** API-ACC-001..003: đăng ký và xác minh email. */
export class RegistrationUseCases {
  constructor(private readonly deps: IdentityDeps) {}

  /** API-ACC-001. Email đã tồn tại vẫn kết thúc bình thường để không lộ email (BR-ACC-007). */
  async register(email: string, password: string, fullName: string): Promise<void> {
    const normalized = normalizeEmail(email);
    checkPasswordPolicy(password, normalized);
    const passwordHash = await this.deps.hasher.hash(password);
    const verify = opaqueToken();
    const created = await this.deps.uow.transaction(async (repos) => {
      const userId = await repos.users.createUser(normalized, fullName, passwordHash);
      if (userId) await repos.tokens.issue(userId, 'EMAIL_VERIFY', verify.hash, POLICY.emailVerifyTtl);
      return userId !== null;
    });
    // shortcut: gửi mail sau commit thay vì qua outbox; mail lỗi thì người dùng bấm gửi lại (API-ACC-003).
    if (created) await this.sendVerifyEmail(normalized, verify.token);
  }

  /** API-ACC-003. Luôn kết thúc bình thường; quá 5 lần/ngày thì không gửi. */
  async resendVerification(email: string): Promise<void> {
    const user = await this.deps.uow.repos.users.getUserByEmail(normalizeEmail(email));
    if (!user || user.status !== 'PENDING_VERIFICATION') return;
    const verify = opaqueToken();
    const issued = await this.deps.uow.transaction(async (repos) => {
      if ((await repos.tokens.countSince(user.id, 'EMAIL_VERIFY', DAY)) >= POLICY.emailVerifyPerDay) return false;
      await repos.tokens.issue(user.id, 'EMAIL_VERIFY', verify.hash, POLICY.emailVerifyTtl);
      return true;
    });
    if (issued) await this.sendVerifyEmail(user.email, verify.token);
  }

  /** API-ACC-002. */
  async verifyEmail(token: string): Promise<{ status: string }> {
    const found = await this.deps.uow.repos.tokens.findOpen(sha256(token), 'EMAIL_VERIFY');
    if (!found) throw err.tokenInvalid();
    if (found.expired) throw err.tokenExpired();
    const status = await this.deps.uow.transaction(async (repos) => {
      if (!(await repos.tokens.consume(found.id))) throw err.tokenInvalid();
      return repos.users.activate(found.userId);
    });
    return { status };
  }

  private sendVerifyEmail(to: string, token: string) {
    return this.deps.mailer.send({
      to,
      subject: 'Xác minh email V-TICKET',
      text: `Mở liên kết trong 24 giờ để xác minh: ${this.deps.appUrl}/verify-email?token=${token}`,
    });
  }
}

import { createHmac, randomInt, randomUUID, timingSafeEqual } from 'node:crypto';
import { DomainError } from '../../../../shared/domain/domain-error';
import { HOUR, POLICY } from '../../domain/identity-policy';
import { normalizePhone } from '../../domain/phone';
import { isGone, normalizeEmail, type User } from '../../domain/user';
import { accAudit } from '../acc-audit';
import type { AuthContext, ClientInfo, IdentityDeps, IdentityRepositories, OtpChannel, OtpPurpose } from '../ports';
import { opaqueToken, sha256 } from '../secure-token';
import type { AuthenticationUseCases } from './authentication';

/** Tiêu token step-up dùng một lần trong transaction có sẵn (BR-ACC-024, 046; API-ACC-080); thiếu hoặc sai → 403. */
export async function requireStepUp(repos: IdentityRepositories, userId: string, token: string | undefined): Promise<void> {
  if (!token || !(await repos.otp.consumeStepUp(userId, sha256(token)))) {
    throw new DomainError('ACC_STEP_UP_REQUIRED', 403, 'Cần xác nhận lại bằng OTP (step-up)');
  }
}

export interface OtpSendInput {
  purpose: OtpPurpose;
  channel: OtpChannel;
  phone?: string;
  email?: string;
}

const PUBLIC_PURPOSES: OtpPurpose[] = ['LOGIN', 'SESSION_RESCUE'];

const otpErr = {
  invalid: () => new DomainError('ACC_OTP_INVALID', 401, 'Mã xác thực không đúng'),
  expired: () => new DomainError('ACC_OTP_EXPIRED', 410, 'Mã xác thực đã hết hạn'),
  tooMany: () => new DomainError('ACC_OTP_TOO_MANY_ATTEMPTS', 429, 'Nhập sai quá nhiều lần, hãy yêu cầu mã mới'),
  badInput: (detail: string) => new DomainError('GEN_VALIDATION_FAILED', 400, detail),
};

/** API-ACC-044/045 (FEAT-ACC-018, BR-ACC-034, 035). SMS là kênh mô phỏng (sink file). */
export class OtpUseCases {
  constructor(
    private readonly deps: IdentityDeps,
    private readonly authentication: AuthenticationUseCases,
  ) {}

  /**
   * Mục đích công khai (LOGIN, SESSION_RESCUE) luôn trả cùng dạng phản hồi kể cả khi không gửi (chống dò, BR-ACC-007);
   * PHONE_VERIFY/STEP_UP cần Bearer và báo lỗi rõ.
   */
  async send(input: OtpSendInput, auth: AuthContext | null) {
    const otpId = randomUUID();
    const response = { otpId, expiresIn: POLICY.otpTtl, resendAfter: POLICY.otpResend };
    const isPublic = PUBLIC_PURPOSES.includes(input.purpose);
    if (!isPublic && !auth) throw new DomainError('ACC_UNAUTHENTICATED', 401, 'Cần đăng nhập');

    const target = isPublic ? await this.publicTarget(input) : this.ownTarget(input, auth!.user);
    if (!target) return response;
    const { user, destination, pendingPhone } = target;

    const since = await this.deps.uow.repos.otp.secondsSinceLast(user.id, input.purpose);
    const tooSoon = since !== null && since < POLICY.otpResend;
    const overQuota =
      (await this.deps.uow.repos.otp.countToDestinationSince(this.hmac(destination), HOUR)) >=
      POLICY.otpPerDestinationPerHour;
    if (isPublic && (tooSoon || overQuota)) return response; // BR-ACC-035: vẫn 202, không gửi
    if (tooSoon) {
      throw new DomainError('ACC_OTP_RESEND_TOO_SOON', 429, 'Vui lòng chờ trước khi gửi lại mã', {
        retryAfter: Math.ceil(POLICY.otpResend - since),
      });
    }
    if (overQuota) throw new DomainError('ACC_RATE_LIMITED', 429, 'Đã gửi quá nhiều mã tới đích này, thử lại sau');

    await this.issue(otpId, user.id, input.purpose, input.channel, destination, pendingPhone, !!auth);
    return response;
  }

  /** Thử thách OTP email cho lần đăng nhập rủi ro HIGH (BR-ACC-044); luôn gửi, lần thử đã bị rate limit ở route. */
  async issueLoginChallenge(userId: string): Promise<string> {
    const user = (await this.deps.uow.repos.users.getUser(userId))!;
    const otpId = randomUUID();
    await this.issue(otpId, userId, 'LOGIN', 'EMAIL', user.email, null, false);
    return otpId;
  }

  private async issue(
    otpId: string,
    userId: string,
    purpose: OtpPurpose,
    channel: OtpChannel,
    destination: string,
    pendingPhone: string | null,
    byUser: boolean,
  ) {
    const code = String(randomInt(0, 1_000_000)).padStart(6, '0');
    await this.deps.uow.transaction(async (repos) => {
      await repos.otp.create({
        id: otpId,
        userId,
        purpose,
        channel,
        destinationHash: this.hmac(destination),
        pendingPhone,
        codeHash: this.hmac(`${otpId}:${code}`),
        ttlSeconds: POLICY.otpTtl,
      });
      await repos.mail.enqueue(
        { to: destination, subject: 'Mã xác thực V-TICKET', text: `Mã xác thực của bạn: ${code} (hiệu lực 5 phút). Không chia sẻ mã này.` },
        channel,
      );
      await repos.audit.record(
        accAudit('otp.send', userId, {
          actor: byUser ? { type: 'USER', userId } : { type: 'SYSTEM' },
          metadata: { purpose, channel },
        }),
      );
    });
  }

  /** API-ACC-045: sai mã được ghi nhận (commit) rồi mới báo lỗi; đủ 5 lần thì hủy mã. */
  async verify(otpId: string, code: string, auth: AuthContext | null, client: ClientInfo) {
    const outcome = await this.deps.uow.transaction(async (repos) => {
      const otp = await repos.otp.findOpenForUpdate(otpId);
      if (!otp) return 'invalid' as const;
      const needsOwner = !PUBLIC_PURPOSES.includes(otp.purpose);
      if (needsOwner && auth?.user.id !== otp.userId) return 'invalid' as const;
      if (otp.expired) return 'expired' as const;
      const expected = this.hmac(`${otp.id}:${code}`);
      if (!timingSafeEqual(expected, otp.codeHash)) {
        const attempts = await repos.otp.recordFailure(otp.id, POLICY.otpMaxAttempts);
        await repos.audit.record(
          accAudit('otp.verify.failed', otp.userId, {
            actor: { type: 'SYSTEM' },
            result: 'DENIED',
            metadata: { purpose: otp.purpose, attempts },
          }),
        );
        return attempts >= POLICY.otpMaxAttempts ? ('tooMany' as const) : ('invalid' as const);
      }
      await repos.otp.consume(otp.id);
      if (otp.purpose !== 'LOGIN') return { otp };
      // Tạo phiên cùng transaction: phiên bị từ chối (khóa, giới hạn phiên, buộc đặt lại mật khẩu) thì mã OTP không bị tiêu.
      const user = await repos.users.getUser(otp.userId);
      if (!user || isGone(user.status)) throw otpErr.invalid();
      if (user.status === 'LOCKED') throw new DomainError('ACC_ACCOUNT_LOCKED', 423, 'Tài khoản đã bị khóa');
      // OTP SMS là phương thức đăng nhập; OTP email là thử thách sau mật khẩu đúng (BR-ACC-044).
      const method = otp.channel === 'SMS' ? 'PHONE_OTP' : 'PASSWORD';
      return { otp, session: await this.authentication.startSessionIn(repos, user.id, client, method) };
    });
    if (typeof outcome === 'string') throw otpErr[outcome]();
    const { otp, session } = outcome;

    const { uow } = this.deps;
    switch (otp.purpose) {
      case 'PHONE_VERIFY':
        await uow.transaction(async (repos) => {
          const lostBy = await repos.users.setVerifiedPhone(otp.userId, otp.pendingPhone!);
          await repos.audit.record(accAudit('phone.verify', otp.userId));
          if (lostBy) {
            await repos.mail.enqueue({
              to: lostBy,
              subject: 'Số điện thoại đã được xác minh ở tài khoản khác',
              text: 'Số điện thoại của bạn vừa được xác minh bởi một tài khoản V-TICKET khác nên không còn dùng để đăng nhập tài khoản này.',
            });
          }
        });
        return { kind: 'phone' as const, body: { phoneVerified: true } };
      case 'STEP_UP': {
        const stepUp = opaqueToken();
        await uow.transaction((repos) => repos.otp.grantStepUp(otp.id, stepUp.hash, POLICY.stepUpTtl));
        return { kind: 'stepUp' as const, body: { stepUpToken: stepUp.token, expiresIn: POLICY.stepUpTtl } };
      }
      case 'SESSION_RESCUE': {
        const revokedCount = await uow.transaction(async (repos) => {
          const n = await repos.sessions.revokeAllOfUser(otp.userId, 'SESSION_RESCUE');
          await repos.audit.record(accAudit('session.rescue', otp.userId, { metadata: { revoked: n } }));
          return n;
        });
        return { kind: 'rescue' as const, body: { revokedCount } };
      }
      case 'LOGIN':
        return { kind: 'login' as const, session: session! };
    }
  }

  /** Token bước-tăng dùng một lần (BR-ACC-024, 041, 046). */
  async consumeStepUp(userId: string, token: string | undefined): Promise<boolean> {
    return !!token && this.deps.uow.transaction((repos) => repos.otp.consumeStepUp(userId, sha256(token)));
  }

  private async publicTarget(input: OtpSendInput) {
    const { users } = this.deps.uow.repos;
    if (input.channel === 'SMS' && input.purpose === 'LOGIN') {
      const phone = normalizePhone(input.phone ?? '');
      if (!phone) throw otpErr.badInput('Cần phone dạng E.164');
      const account = await users.getLoginAccountByPhone(phone);
      const user = account ? await users.getUser(account.id) : null;
      return user && this.eligible(user) ? { user, destination: phone, pendingPhone: null } : null;
    }
    if (input.channel !== 'EMAIL' || !input.email) throw otpErr.badInput('Cần email cho kênh EMAIL');
    const user = await users.getUserByEmail(normalizeEmail(input.email));
    return user && this.eligible(user) ? { user, destination: user.email, pendingPhone: null } : null;
  }

  private ownTarget(input: OtpSendInput, user: User) {
    if (input.purpose === 'PHONE_VERIFY') {
      const phone = normalizePhone(input.phone ?? '');
      if (input.channel !== 'SMS' || !phone) throw otpErr.badInput('PHONE_VERIFY cần kênh SMS và phone dạng E.164');
      return { user, destination: phone, pendingPhone: phone };
    }
    if (input.channel === 'SMS') {
      if (!user.phoneVerified || !user.phone) throw otpErr.badInput('Tài khoản chưa có SĐT đã xác minh');
      return { user, destination: user.phone, pendingPhone: null };
    }
    return { user, destination: user.email, pendingPhone: null };
  }

  private eligible = (user: User) => user.status === 'ACTIVE' || user.status === 'PENDING_VERIFICATION';

  private hmac(value: string): Buffer {
    return createHmac('sha256', this.deps.otpKey).update(value).digest();
  }
}

import { randomUUID } from 'node:crypto';
import type { AccessDecision, Scope } from '../../../../shared/application/authorization';
import { DomainError } from '../../../../shared/domain/domain-error';
import { identityErrors as err, POLICY } from '../../domain/identity-policy';
import { isGone, normalizeEmail, PENDING_DELETION_PERMISSIONS, type User } from '../../domain/user';
import type { AuthContext, ClientInfo, IdentityDeps, IdentityRepositories, LoginMethod, RefreshRecord } from '../ports';
import { looksLikePhone, normalizePhone } from '../../domain/phone';
import { describeDevice, evaluateLoginRisk, LOW_RISK, type LoginRisk } from '../../domain/login-risk';
import { accAudit } from '../acc-audit';
import { opaqueToken, sha256 } from '../secure-token';
import { recordPasswordFailure, temporarilyLocked } from './passwords';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type LoginOutcome = (TokenPair & { user: User; deviceKey?: string }) | { challengeRequired: true; otpId: string };

const alertMail = (to: string, device: string, appUrl: string) => ({
  to,
  subject: 'Cảnh báo đăng nhập bất thường V-TICKET',
  text: `Tài khoản vừa đăng nhập từ ${device} với dấu hiệu bất thường. Nếu không phải bạn, xác nhận "Không phải tôi" tại ${appUrl}/account/security để thu hồi phiên.`,
});

const newDeviceMail = (to: string, device: string, appUrl: string) => ({
  to,
  subject: 'Đăng nhập từ thiết bị mới',
  text: `Tài khoản vừa đăng nhập từ thiết bị mới: ${device}. Nếu không phải bạn, thu hồi phiên tại ${appUrl}/account/sessions.`,
});

export interface TokenPair {
  accessToken: string;
  expiresIn: number;
  refreshToken: string;
}

/** API-ACC-004, 006, 007, 049 và kiểm tra access token cho mọi API Bearer. */
export class AuthenticationUseCases {
  // Băm thử cả khi không có email để thời gian phản hồi không lộ email nào đã đăng ký (BR-ACC-007).
  private readonly dummyHash: Promise<string>;

  constructor(
    private readonly deps: IdentityDeps,
    /** OTP email mục đích LOGIN cho lần đăng nhập rủi ro HIGH (OtpUseCases, nối ở createUseCases). */
    private readonly issueLoginChallenge: (userId: string) => Promise<string>,
  ) {
    this.dummyHash = deps.hasher.hash('khong-phai-mat-khau-that');
  }

  /** API-ACC-004. `identifier` là email hoặc SĐT đã xác minh (BR-ACC-034); sai/không tồn tại đều cùng lỗi (BR-ACC-007). */
  async login(identifier: string, password: string, client: ClientInfo): Promise<LoginOutcome> {
    const { uow, hasher } = this.deps;
    const account = await this.findLoginAccount(identifier);
    if (account && account.lockSeconds > 0) throw temporarilyLocked(account.lockSeconds);
    const valid = await hasher.verify(password, account?.passwordHash ?? (await this.dummyHash));
    if (!account || isGone(account.status)) throw err.invalidCredentials();
    if (!valid) {
      await recordPasswordFailure(uow, account.id, client);
      throw err.invalidCredentials();
    }
    if (account.status === 'LOCKED') throw err.accountLocked();
    // API-ACC-039: link đặt lại đã gửi qua email; đặt lại xong (API-ACC-009) mới đăng nhập lại bằng mật khẩu.
    if (account.mustResetPassword) throw err.passwordResetRequired();

    // BR-ACC-044: chấm rủi ro trước khi cấp phiên; HIGH phải qua OTP email.
    const deviceId = client.deviceKey ? await uow.repos.devices.find(account.id, sha256(client.deviceKey)) : null;
    const { recentFailures, hasLoggedIn } = await uow.repos.users.loginContext(account.id, POLICY.loginFailWindow);
    const risk = evaluateLoginRisk({
      newDevice: !deviceId,
      recentFailures,
      blockedIp: !!client.ip && this.deps.isBlockedIp(client.ip),
      firstLogin: !hasLoggedIn,
    });
    if (risk.level === 'HIGH') return { challengeRequired: true, otpId: await this.challenge(account.id, client, risk) };
    return this.startSession(account.id, client, 'PASSWORD', risk);
  }

  private findLoginAccount(identifier: string) {
    const { users } = this.deps.uow.repos;
    if (!looksLikePhone(identifier)) return users.getLoginAccount(normalizeEmail(identifier));
    const phone = normalizePhone(identifier);
    // SĐT sai định dạng → không tra cứu, rơi vào cùng lỗi sai thông tin đăng nhập (BR-ACC-007).
    return phone ? users.getLoginAccountByPhone(phone) : Promise.resolve(null);
  }

  /**
   * Tạo phiên + refresh token sau khi đã xác thực (mật khẩu, OTP, Google): nhận diện/tạo thiết bị (BR-ACC-016),
   * ghi `login_history` kèm rủi ro, cảnh báo MEDIUM bằng event + email (BR-ACC-044). `deviceKey` có giá trị khi vừa cấp thiết bị mới.
   */
  startSession(userId: string, client: ClientInfo, method: LoginMethod, risk: LoginRisk = LOW_RISK) {
    return this.deps.uow.transaction((repos) => this.startSessionIn(repos, userId, client, method, risk));
  }

  /** Như `startSession` nhưng trong transaction có sẵn: OTP LOGIN tiêu mã cùng transaction, phiên lỗi thì mã không mất. */
  async startSessionIn(
    repos: IdentityRepositories,
    userId: string,
    client: ClientInfo,
    method: LoginMethod,
    risk: LoginRisk = LOW_RISK,
  ): Promise<TokenPair & { user: User; deviceKey?: string }> {
    const refresh = opaqueToken();
    const newDevice = opaqueToken();
    const limit = await repos.sessions.sessionLimit(userId, POLICY.maxActiveSessions);
    const { email, mustResetPassword } = (await repos.users.getUser(userId))!;
    // API-ACC-039: chặn ở đây để mọi cách đăng nhập (mật khẩu, OTP SMS, Google) đều phải đặt lại mật khẩu trước.
    if (mustResetPassword) throw err.passwordResetRequired();
    if (limit.denyNew && limit.active >= limit.max) {
      throw new DomainError('ACC_SESSION_LIMIT_REACHED', 409, 'Đã đạt số phiên tối đa; đăng xuất thiết bị khác hoặc dùng OTP SESSION_RESCUE', {
        maxActiveSessions: limit.max,
      });
    }
    // Đọc lại trong transaction dù login() đã đọc để chấm rủi ro: OTP/Google vào thẳng đây, và thiết bị có thể vừa bị gỡ.
    const known = client.deviceKey ? await repos.devices.find(userId, sha256(client.deviceKey)) : null;
    const { hasLoggedIn } = await repos.users.loginContext(userId, POLICY.loginFailWindow);
    const { name, platform } = describeDevice(client.userAgent);
    const deviceId = known ?? (await repos.devices.create(userId, newDevice.hash, name, platform));
    if (known) await repos.devices.touch(known);
    const sessionId = await repos.sessions.create(userId, client, POLICY.sessionAbsoluteTtl, { method, deviceId, riskLevel: risk.level });
    const loginId = await repos.users.recordLoginSuccess(userId, client, { method, sessionId, deviceId, risk });
    await repos.sessions.addRefreshToken(randomUUID(), sessionId, randomUUID(), refresh.hash, POLICY.refreshTtl);
    await repos.sessions.revokeOverLimit(userId, limit.max);
    if (risk.level === 'MEDIUM') {
      await this.publishSuspicious(repos, userId, 'session', sessionId, loginId, risk);
      await repos.mail.enqueue(alertMail(email, name, this.deps.appUrl));
    } else if (!known && hasLoggedIn) {
      await repos.mail.enqueue(newDeviceMail(email, name, this.deps.appUrl));
    }
    const deviceKey = known ? undefined : newDevice.token;
    const { ver, sessionActive: _, ...user } = (await repos.users.getAuthState(userId, sessionId))!;
    return { ...this.pair({ sub: userId, sid: sessionId, ver }, refresh.token), user, deviceKey };
  }

  /** HIGH: ghi lần thử CHALLENGED, phát event, gửi OTP email (mục đích LOGIN); phiên chỉ cấp sau API-ACC-045. */
  private async challenge(userId: string, client: ClientInfo, risk: LoginRisk): Promise<string> {
    const otpId = await this.issueLoginChallenge(userId);
    await this.deps.uow.transaction(async (repos) => {
      const loginId = await repos.users.recordLoginChallenge(userId, client, risk);
      await this.publishSuspicious(repos, userId, 'login_challenge', otpId, loginId, risk);
      await repos.audit.record(
        accAudit('auth.login.challenged', userId, {
          actor: { type: 'SYSTEM' },
          result: 'DENIED',
          reason: 'HIGH_RISK',
          metadata: { signals: risk.signals },
        }),
      );
    });
    return otpId;
  }

  /** `identity.session.suspicious_login_detected`: không chứa IP (api-specification §4). */
  private publishSuspicious(
    repos: IdentityRepositories,
    userId: string,
    aggregateType: string,
    aggregateId: string,
    loginHistoryId: string,
    risk: LoginRisk,
  ) {
    return repos.events.publish({
      eventType: 'identity.session.suspicious_login_detected',
      aggregateType,
      aggregateId,
      aggregateVersion: 1,
      partitionKey: `user:${userId}`,
      actor: { type: 'SYSTEM' },
      payload: {
        userId,
        loginHistoryId,
        sessionId: aggregateType === 'session' ? aggregateId : null,
        riskLevel: risk.level,
        signals: risk.signals,
        occurredAt: new Date().toISOString(),
      },
    });
  }

  /** API-ACC-006. Xoay vòng refresh token; phát hiện dùng lại (BR-ACC-009). */
  async refresh(token: string | undefined): Promise<TokenPair> {
    if (!token) throw err.sessionExpired();
    const next = opaqueToken();
    // Lỗi "dùng lại" phải commit việc thu hồi rồi mới báo, nên transaction trả kết quả thay vì ném.
    const outcome = await this.deps.uow.transaction(async (repos): Promise<RefreshRecord | keyof typeof err> => {
      const current = await repos.sessions.findRefreshForUpdate(sha256(token), POLICY.refreshGrace);
      if (!current) return 'sessionExpired';
      if (current.status === 'ROTATED') {
        if (current.inGrace && current.usable) return 'refreshConflict';
        // Replay sau khi phiên đã bị thu hồi thì không ghi thêm audit (chỉ lần phát hiện đầu).
        if (await repos.sessions.revoke(current.sessionId, 'REFRESH_REUSE'))
          await repos.audit.record(
            accAudit('auth.refresh.reuse_detected', current.userId, {
              actor: { type: 'SYSTEM' },
              resourceType: 'session',
              resourceId: current.sessionId,
              result: 'DENIED',
              metadata: { userId: current.userId },
            }),
          );
        return 'refreshReused';
      }
      if (current.status !== 'ACTIVE' || !current.usable || isGone(current.userStatus)) return 'sessionExpired';
      if (current.userStatus === 'LOCKED') return 'accountLocked';
      await repos.sessions.rotateRefreshToken(current, randomUUID(), next.hash, POLICY.refreshTtl);
      return current;
    });
    if (typeof outcome === 'string') throw err[outcome]();
    return this.pair({ sub: outcome.userId, sid: outcome.sessionId, ver: outcome.ver }, next.token);
  }

  /** API-ACC-007. Idempotent: thu hồi phiên của refresh token, hoặc của access token nếu không có cookie. */
  async logout(refreshToken: string | undefined, accessToken: string | undefined): Promise<void> {
    const { uow, tokens } = this.deps;
    const claims = !refreshToken && accessToken ? tokens.verify(accessToken) : null;
    if (!refreshToken && !claims) return;
    await uow.transaction(async (repos) => {
      const userId = refreshToken
        ? await repos.sessions.revokeByRefreshHash(sha256(refreshToken), 'LOGOUT')
        : (await repos.sessions.revoke(claims!.sid, 'LOGOUT', claims!.sub)) > 0
          ? claims!.sub
          : null;
      if (userId) await repos.audit.record(accAudit('auth.logout', userId));
    });
  }

  /** API-ACC-049. Thu hồi mọi phiên, kể cả phiên hiện tại (BR-ACC-037). */
  logoutAll(userId: string): Promise<number> {
    return this.deps.uow.transaction(async (repos) => {
      const revoked = await repos.sessions.revokeAllOfUser(userId, 'LOGOUT_ALL');
      await repos.audit.record(accAudit('auth.logout_all', userId, { metadata: { revoked } }));
      return revoked;
    });
  }

  /** Chữ ký + `ver` + phiên còn ACTIVE (BR-ACC-012). */
  async authenticate(accessToken: string): Promise<AuthContext> {
    const claims = this.deps.tokens.verify(accessToken);
    const state = claims ? await this.deps.uow.repos.users.getAuthState(claims.sub, claims.sid) : null;
    if (!claims || !state || state.ver !== claims.ver || !state.sessionActive || isGone(state.status)) {
      throw err.unauthenticated();
    }
    if (state.status === 'LOCKED') throw err.accountLocked();
    const { ver: _ver, sessionActive: _active, ...user } = state;
    return { user, sessionId: claims.sid };
  }

  /** ADR-020: quyết định cho `requirePermission`. Own/Platform không cần che tồn tại nên thiếu quyền là 403. */
  async authorize(user: Pick<User, 'id' | 'status'>, permission: string, scope: Scope): Promise<AccessDecision> {
    if ('id' in scope && !UUID.test(scope.id)) return 'NOT_FOUND';
    // EC-ACC-023: trong thời gian chờ xóa chỉ còn xem hồ sơ và hủy yêu cầu.
    if (user.status === 'PENDING_DELETION' && !PENDING_DELETION_PERMISSIONS.has(permission)) return 'FORBIDDEN';
    const { allowed, inScope } = await this.deps.uow.repos.users.checkPermission(user.id, permission, scope);
    if (allowed) return 'ALLOW';
    return inScope || scope.type === 'OWN' || scope.type === 'PLATFORM' ? 'FORBIDDEN' : 'NOT_FOUND';
  }

  private pair(claims: { sub: string; sid: string; ver: number }, refreshToken: string): TokenPair {
    const { tokens } = this.deps;
    return {
      accessToken: tokens.issue(claims),
      expiresIn: tokens.ttlSeconds,
      refreshToken,
    };
  }
}

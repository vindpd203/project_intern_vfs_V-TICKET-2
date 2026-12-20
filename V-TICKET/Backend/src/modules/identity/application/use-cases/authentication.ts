import { randomUUID } from 'node:crypto';
import { DomainError } from '../../../../shared/domain/domain-error';
import { identityErrors as err, POLICY } from '../../domain/identity-policy';
import { isGone, normalizeEmail, type User } from '../../domain/user';
import type { AuthContext, ClientInfo, IdentityDeps, RefreshRecord } from '../ports';
import { opaqueToken, sha256 } from '../secure-token';

export interface TokenPair {
  accessToken: string;
  expiresIn: number;
  refreshToken: string;
}

/** API-ACC-004, 006, 007, 049 và kiểm tra access token cho mọi API Bearer. */
export class AuthenticationUseCases {
  // Băm thử cả khi không có email để thời gian phản hồi không lộ email nào đã đăng ký (BR-ACC-007).
  private readonly dummyHash: Promise<string>;

  constructor(private readonly deps: IdentityDeps) {
    this.dummyHash = deps.hasher.hash('khong-phai-mat-khau-that');
  }

  /** API-ACC-004. */
  async login(email: string, password: string, client: ClientInfo): Promise<TokenPair & { user: User }> {
    const { uow, hasher } = this.deps;
    const account = await uow.repos.users.getLoginAccount(normalizeEmail(email));
    if (account && account.lockSeconds > 0) {
      throw new DomainError('ACC_TEMPORARILY_LOCKED', 423, 'Đăng nhập sai quá nhiều lần, thử lại sau', {
        retryAfter: account.lockSeconds,
      });
    }
    const valid = await hasher.verify(password, account?.passwordHash ?? (await this.dummyHash));
    if (!account || isGone(account.status)) throw err.invalidCredentials();
    if (!valid) {
      await uow.transaction((repos) =>
        repos.users.recordLoginFailure(account.id, client, POLICY.loginFailLimit, POLICY.loginFailWindow, POLICY.loginLockDuration),
      );
      throw err.invalidCredentials();
    }
    if (account.status === 'LOCKED') throw err.accountLocked();

    const refresh = opaqueToken();
    const sessionId = await uow.transaction(async (repos) => {
      await repos.users.recordLoginSuccess(account.id, client);
      const id = await repos.sessions.create(account.id, client, POLICY.sessionAbsoluteTtl);
      await repos.sessions.addRefreshToken(randomUUID(), id, randomUUID(), refresh.hash, POLICY.refreshTtl);
      await repos.sessions.revokeOverLimit(account.id, POLICY.maxActiveSessions);
      return id;
    });
    const { ver, sessionActive: _, ...user } = (await uow.repos.users.getAuthState(account.id, sessionId))!;
    return { ...this.pair({ sub: account.id, sid: sessionId, ver }, refresh.token), user };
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
        await repos.sessions.revoke(current.sessionId, 'REFRESH_REUSE');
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
    if (refreshToken) {
      await uow.repos.sessions.revokeByRefreshHash(sha256(refreshToken), 'LOGOUT');
      return;
    }
    const claims = accessToken ? tokens.verify(accessToken) : null;
    if (claims) await uow.repos.sessions.revoke(claims.sid, 'LOGOUT', claims.sub);
  }

  /** API-ACC-049. Thu hồi mọi phiên, kể cả phiên hiện tại (BR-ACC-037). */
  logoutAll(userId: string): Promise<number> {
    return this.deps.uow.repos.sessions.revokeAllOfUser(userId, 'LOGOUT_ALL');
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

  private pair(claims: { sub: string; sid: string; ver: number }, refreshToken: string): TokenPair {
    const { tokens } = this.deps;
    return { accessToken: tokens.issue(claims), expiresIn: tokens.ttlSeconds, refreshToken };
  }
}

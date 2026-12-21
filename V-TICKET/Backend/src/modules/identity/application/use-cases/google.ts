import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { DomainError } from '../../../../shared/domain/domain-error';
import { identityErrors as err } from '../../domain/identity-policy';
import { NO_PASSWORD_HASH, normalizeEmail } from '../../domain/user';
import { accAudit } from '../acc-audit';
import { OidcProviderError, type ClientInfo, type IdentityDeps, type OidcIdentity, type OidcProvider } from '../ports';
import type { AuthenticationUseCases, LoginOutcome } from './authentication';
import { confirmPassword } from './passwords';

/** BR-ACC-036: state/nonce/PKCE một lần, TTL 10 phút. */
export const OAUTH_TTL_SECONDS = 600;
const LINK_TTL_SECONDS = 600;

/** Giữ trong cookie `vt_oauth` (httpOnly) giữa API-ACC-046 và 047. */
export interface OAuthState {
  state: string;
  nonce: string;
  verifier: string;
  exp: number;
  /** Đường dẫn nội bộ frontend quay về sau đăng nhập (đã kiểm ở ranh giới HTTP). */
  returnUrl?: string;
}

export type GoogleOutcome = LoginOutcome | { linkRequired: true; linkToken: string };

const random = () => randomBytes(32).toString('base64url');
const stateInvalid = () => new DomainError('ACC_OAUTH_STATE_INVALID', 400, 'Phiên đăng nhập Google không hợp lệ hoặc đã hết hạn');

/** FEAT-ACC-017: đăng nhập Google (API-ACC-046..048). 2FA của V-TICKET chưa có (FEAT-ACC-008) nên chưa áp ở đây. */
export class GoogleLoginUseCases {
  constructor(
    private readonly deps: IdentityDeps,
    private readonly authentication: AuthenticationUseCases,
  ) {}

  private get provider(): OidcProvider {
    if (!this.deps.google) throw new DomainError('GEN_NOT_FOUND', 404, 'Không tìm thấy dữ liệu');
    return this.deps.google;
  }

  private get redirectUri() {
    return `${this.deps.appUrl}/auth/google/callback`;
  }

  /** API-ACC-046. */
  start(returnUrl?: string): { url: string; oauth: OAuthState } {
    const oauth = { state: random(), nonce: random(), verifier: random(), exp: Date.now() + OAUTH_TTL_SECONDS * 1000, returnUrl };
    const codeChallenge = createHash('sha256').update(oauth.verifier).digest('base64url');
    const url = this.provider.authorizationUrl({ state: oauth.state, nonce: oauth.nonce, codeChallenge, redirectUri: this.redirectUri });
    return { url, oauth };
  }

  /** API-ACC-047: đã liên kết `sub` → đăng nhập; email mới → tạo tài khoản; email đã có → cần mật khẩu để liên kết. */
  async callback(oauth: OAuthState | null, input: { code: string; state: string }, client: ClientInfo): Promise<GoogleOutcome> {
    const provider = this.provider;
    if (!oauth || oauth.exp < Date.now() || !safeEqual(oauth.state, input.state)) throw stateInvalid();
    let identity: OidcIdentity;
    try {
      identity = await provider.exchange({ code: input.code, codeVerifier: oauth.verifier, nonce: oauth.nonce, redirectUri: this.redirectUri });
    } catch (e) {
      if (e instanceof OidcProviderError) throw new DomainError('ACC_OAUTH_PROVIDER_ERROR', 502, 'Google không phản hồi hợp lệ, thử lại sau');
      throw e;
    }
    if (!identity.emailVerified) throw new DomainError('ACC_OAUTH_EMAIL_UNVERIFIED', 403, 'Email Google chưa được xác minh');

    const { users } = this.deps.uow.repos;
    const linked = await users.findExternalIdentity('GOOGLE', identity.subject);
    if (linked) return this.sessionFor(linked, client);
    const email = normalizeEmail(identity.email);
    const existing = await users.getUserByEmail(email);
    if (existing) return { linkRequired: true, linkToken: this.signLink(existing.id, identity) };

    const userId = await this.register(email, identity);
    if (!userId) return { linkRequired: true, linkToken: this.signLink((await users.getUserByEmail(email))!.id, identity) };
    return this.sessionFor(userId, client);
  }

  /** API-ACC-048 (EC-ACC-020): nhập đúng mật khẩu tài khoản sẵn có mới liên kết; sai tính như đăng nhập sai. */
  async link(linkToken: string, password: string, client: ClientInfo) {
    const { uow } = this.deps;
    const link = this.verifyLink(linkToken);
    const account = await uow.repos.users.getLoginAccount((await uow.repos.users.getUser(link.userId))?.email ?? '');
    if (!account || account.status === 'DELETED') throw err.tokenInvalid();
    if (account.status === 'LOCKED') throw err.accountLocked();
    await confirmPassword(this.deps, account.id, password, client);
    await uow.transaction(async (repos) => {
      if (!(await repos.users.linkExternalIdentity(account.id, 'GOOGLE', link.subject, link.email))) {
        throw new DomainError('ACC_OAUTH_LINK_CONFLICT', 409, 'Tài khoản Google hoặc tài khoản V-TICKET đã được liên kết');
      }
      await repos.audit.record(accAudit('auth.google.linked', account.id));
    });
    return this.sessionFor(account.id, client);
  }

  private async sessionFor(userId: string, client: ClientInfo): Promise<LoginOutcome> {
    const user = await this.deps.uow.repos.users.getUser(userId);
    if (!user || user.status === 'DELETED') throw err.invalidCredentials();
    if (user.status === 'LOCKED') throw err.accountLocked();
    return this.authentication.startSession(userId, client, 'GOOGLE');
  }

  /** Tài khoản mới: email đã được Google xác minh → ACTIVE ngay; mật khẩu không dùng được tới khi user đặt lại. */
  private register(email: string, identity: OidcIdentity): Promise<string | null> {
    return this.deps.uow.transaction(async (repos) => {
      const userId = await repos.users.createUser(email, (identity.name ?? email.split('@')[0]).slice(0, 100), NO_PASSWORD_HASH);
      if (!userId) return null;
      await repos.events.publish({
        eventType: 'identity.user.registered',
        aggregateType: 'user',
        aggregateId: userId,
        aggregateVersion: 1,
        actor: { type: 'USER', userId },
        payload: { userId, occurredAt: new Date().toISOString() },
      });
      const after = await repos.users.activate(userId);
      await repos.events.publish({
        eventType: 'identity.user.email_verified',
        aggregateType: 'user',
        aggregateId: userId,
        aggregateVersion: after.version,
        actor: { type: 'USER', userId },
        payload: { userId },
      });
      await repos.users.linkExternalIdentity(userId, 'GOOGLE', identity.subject, email);
      await repos.audit.record(accAudit('auth.google.registered', userId));
      return userId;
    });
  }

  /** linkToken không lưu DB: HMAC(otpKey) trên {userId, sub, email, exp}. */
  private signLink(userId: string, identity: OidcIdentity): string {
    const body = Buffer.from(
      JSON.stringify({ userId, subject: identity.subject, email: normalizeEmail(identity.email), exp: Date.now() + LINK_TTL_SECONDS * 1000 }),
    ).toString('base64url');
    return `${body}.${this.mac(body)}`;
  }

  private verifyLink(token: string): { userId: string; subject: string; email: string } {
    const [body, mac] = token.split('.');
    if (!body || !mac || !safeEqual(mac, this.mac(body))) throw err.tokenInvalid();
    const link = JSON.parse(Buffer.from(body, 'base64url').toString()) as { userId: string; subject: string; email: string; exp: number };
    if (link.exp < Date.now()) throw err.tokenExpired();
    return link;
  }

  private mac(body: string) {
    return createHmac('sha256', this.deps.otpKey).update(`oauth-link:${body}`).digest('base64url');
  }
}

function safeEqual(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

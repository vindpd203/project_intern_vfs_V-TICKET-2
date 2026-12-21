import { createPublicKey, type JsonWebKey, type KeyObject } from 'node:crypto';
import jwt from 'jsonwebtoken';
import { OidcProviderError, type OidcIdentity, type OidcProvider } from '../../application/ports';

const AUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth';
const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const JWKS_URL = 'https://www.googleapis.com/oauth2/v3/certs';
const ISSUERS: [string, string] = ['https://accounts.google.com', 'accounts.google.com'];
const TIMEOUT_MS = 5000;
const JWKS_TTL_MS = 3600_000;

/**
 * Google OIDC thật (BR-ACC-036). Chỉ dựng khi có GOOGLE_CLIENT_ID/SECRET; test dùng IdP giả lập.
 * Xác minh ID token theo JWKS (RS256), `iss`, `aud`, `exp`, `nonce`.
 */
export class GoogleOidcProvider implements OidcProvider {
  private keys?: { at: number; byKid: Map<string, KeyObject> };

  constructor(
    private readonly clientId: string,
    private readonly clientSecret: string,
  ) {}

  authorizationUrl(p: { state: string; nonce: string; codeChallenge: string; redirectUri: string }): string {
    const q = new URLSearchParams({
      client_id: this.clientId,
      redirect_uri: p.redirectUri,
      response_type: 'code',
      scope: 'openid email profile',
      state: p.state,
      nonce: p.nonce,
      code_challenge: p.codeChallenge,
      code_challenge_method: 'S256',
    });
    return `${AUTH_URL}?${q}`;
  }

  async exchange(p: { code: string; codeVerifier: string; nonce: string; redirectUri: string }): Promise<OidcIdentity> {
    const res = await this.fetch(TOKEN_URL, {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code: p.code,
        client_id: this.clientId,
        client_secret: this.clientSecret,
        redirect_uri: p.redirectUri,
        grant_type: 'authorization_code',
        code_verifier: p.codeVerifier,
      }),
    });
    const { id_token: idToken } = (await res.json()) as { id_token?: string };
    if (!idToken) throw new OidcProviderError('Thiếu id_token');
    const kid = jwt.decode(idToken, { complete: true })?.header.kid;
    const key = kid ? await this.key(kid) : undefined;
    if (!key) throw new OidcProviderError('Không tìm thấy khóa ký ID token');
    let claims: jwt.JwtPayload;
    try {
      claims = jwt.verify(idToken, key, { algorithms: ['RS256'], issuer: ISSUERS, audience: this.clientId }) as jwt.JwtPayload;
    } catch (e) {
      throw new OidcProviderError(`ID token không hợp lệ: ${(e as Error).message}`);
    }
    if (claims.nonce !== p.nonce || typeof claims.sub !== 'string' || typeof claims.email !== 'string') {
      throw new OidcProviderError('ID token sai nonce hoặc thiếu claim');
    }
    return { subject: claims.sub, email: claims.email, emailVerified: claims.email_verified === true, name: claims.name };
  }

  private async key(kid: string): Promise<KeyObject | undefined> {
    if (!this.keys || Date.now() - this.keys.at > JWKS_TTL_MS || !this.keys.byKid.has(kid)) {
      const { keys } = (await (await this.fetch(JWKS_URL)).json()) as { keys: (JsonWebKey & { kid: string })[] };
      this.keys = { at: Date.now(), byKid: new Map(keys.map((k) => [k.kid, createPublicKey({ key: k, format: 'jwk' })])) };
    }
    return this.keys.byKid.get(kid);
  }

  private async fetch(url: string, init: RequestInit = {}): Promise<Response> {
    try {
      const res = await fetch(url, { ...init, signal: AbortSignal.timeout(TIMEOUT_MS) });
      if (!res.ok) throw new OidcProviderError(`Google trả HTTP ${res.status}`);
      return res;
    } catch (e) {
      throw e instanceof OidcProviderError ? e : new OidcProviderError(`Không gọi được Google: ${(e as Error).message}`);
    }
  }
}

/** Thông tin từ ID token đã xác minh chữ ký (JWKS), `iss`, `aud`, `exp`, `nonce` (BR-ACC-036). */
export interface OidcIdentity {
  subject: string;
  email: string;
  emailVerified: boolean;
  name?: string;
}

/** IdP OIDC (Authorization Code + PKCE S256). Lỗi mạng/IdP/token không hợp lệ → `OidcProviderError`. */
export interface OidcProvider {
  authorizationUrl(p: { state: string; nonce: string; codeChallenge: string; redirectUri: string }): string;
  exchange(p: { code: string; codeVerifier: string; nonce: string; redirectUri: string }): Promise<OidcIdentity>;
}

export class OidcProviderError extends Error {}

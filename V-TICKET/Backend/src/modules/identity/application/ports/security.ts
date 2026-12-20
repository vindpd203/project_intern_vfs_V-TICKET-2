export interface PasswordHasher {
  hash(password: string): Promise<string>;
  /** false nếu sai mật khẩu hoặc hash hỏng. */
  verify(password: string, hash: string): Promise<boolean>;
}

/** Claim của access token (docs/11-security/authentication.md): `ver` = credential_version. */
export interface AccessClaims {
  sub: string;
  sid: string;
  ver: number;
}

export interface AccessTokenService {
  readonly ttlSeconds: number;
  issue(claims: AccessClaims): string;
  /** null nếu sai chữ ký, hết hạn hoặc thiếu claim. */
  verify(token: string): AccessClaims | null;
}

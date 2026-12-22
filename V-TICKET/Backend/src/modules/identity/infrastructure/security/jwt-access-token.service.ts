import { createHash, createPrivateKey, createPublicKey, generateKeyPairSync, randomUUID, type KeyObject } from 'node:crypto';
import jwt from 'jsonwebtoken';
import { logger } from '../../../../shared/infrastructure/observability/logger';
import type { AccessClaims, AccessTokenService } from '../../application/ports';

const ALGORITHM = 'ES256';
// VT-AUDIT-046: token chỉ hợp lệ cho API của V-TICKET; `jti` để truy vết/thu hồi từng token sau này.
const ISSUER = 'v-ticket';
const AUDIENCE = 'v-ticket-api';

/** JWT ES256 có `kid`, `iss`, `aud`, `jti` (BR-ACC-008, VT-AUDIT-046). */
export class JwtAccessTokenService implements AccessTokenService {
  private readonly publicKey: KeyObject;
  readonly kid: string;

  constructor(
    private readonly privateKey: KeyObject,
    readonly ttlSeconds: number,
  ) {
    this.publicKey = createPublicKey(privateKey);
    const der = this.publicKey.export({ type: 'spki', format: 'der' });
    this.kid = createHash('sha256').update(der).digest('base64url').slice(0, 16);
  }

  /** PEM P-256 từ env; không có thì sinh khóa tạm (token mất hiệu lực khi restart). */
  static fromPem(pem: string | undefined, ttlSeconds: number): JwtAccessTokenService {
    if (pem) return new JwtAccessTokenService(createPrivateKey(pem.replace(/\\n/g, '\n')), ttlSeconds);
    logger.warn('jwt_ephemeral_key', { detail: 'JWT_PRIVATE_KEY chưa đặt: dùng khóa ES256 tạm, chỉ phù hợp khi chạy thử trên máy.' });
    return new JwtAccessTokenService(generateKeyPairSync('ec', { namedCurve: 'P-256' }).privateKey, ttlSeconds);
  }

  issue({ sub, sid, ver }: AccessClaims): string {
    return jwt.sign({ sid, ver }, this.privateKey, {
      algorithm: ALGORITHM,
      keyid: this.kid,
      subject: sub,
      expiresIn: this.ttlSeconds,
      issuer: ISSUER,
      audience: AUDIENCE,
      jwtid: randomUUID(),
    });
  }

  /** Trả null nếu sai chữ ký, hết hạn hoặc thiếu claim. */
  verify(token: string): AccessClaims | null {
    try {
      const p = jwt.verify(token, this.publicKey, { algorithms: [ALGORITHM], issuer: ISSUER, audience: AUDIENCE });
      if (typeof p === 'string' || !p.exp) return null;
      if (typeof p.sub !== 'string' || typeof p.sid !== 'string' || typeof p.ver !== 'number') return null;
      return { sub: p.sub, sid: p.sid, ver: p.ver };
    } catch {
      return null;
    }
  }
}

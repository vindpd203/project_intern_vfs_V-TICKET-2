import { createHash, createPrivateKey, createPublicKey, generateKeyPairSync, type KeyObject } from 'node:crypto';
import jwt from 'jsonwebtoken';
import type { AccessClaims, AccessTokenService } from '../../application/ports';

const ALGORITHM = 'ES256';

/** JWT ES256 có `kid` (BR-ACC-008). */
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
    console.warn('JWT_PRIVATE_KEY chưa đặt: dùng khóa ES256 tạm, chỉ phù hợp khi chạy thử trên máy.');
    return new JwtAccessTokenService(generateKeyPairSync('ec', { namedCurve: 'P-256' }).privateKey, ttlSeconds);
  }

  issue({ sub, sid, ver }: AccessClaims): string {
    return jwt.sign({ sid, ver }, this.privateKey, {
      algorithm: ALGORITHM,
      keyid: this.kid,
      subject: sub,
      expiresIn: this.ttlSeconds,
    });
  }

  /** Trả null nếu sai chữ ký, hết hạn hoặc thiếu claim. */
  verify(token: string): AccessClaims | null {
    try {
      const p = jwt.verify(token, this.publicKey, { algorithms: [ALGORITHM] });
      if (typeof p === 'string' || !p.exp) return null;
      if (typeof p.sub !== 'string' || typeof p.sid !== 'string' || typeof p.ver !== 'number') return null;
      return { sub: p.sub, sid: p.sid, ver: p.ver };
    } catch {
      return null;
    }
  }
}

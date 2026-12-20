import { createHash, randomBytes } from 'node:crypto';

export const sha256 = (value: string): Buffer => createHash('sha256').update(value).digest();

/** Token ngẫu nhiên 32 byte gửi cho client; DB chỉ lưu SHA-256 (BR-ACC-005). */
export function opaqueToken(): { token: string; hash: Buffer } {
  const token = randomBytes(32).toString('base64url');
  return { token, hash: sha256(token) };
}

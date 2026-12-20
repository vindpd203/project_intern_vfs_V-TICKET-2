import * as argon2 from 'argon2';
import type { PasswordHasher } from '../../application/ports';

/** Argon2id (BR-ACC-003). */
export class Argon2PasswordHasher implements PasswordHasher {
  hash(password: string): Promise<string> {
    return argon2.hash(password, { type: argon2.argon2id });
  }

  async verify(password: string, hash: string): Promise<boolean> {
    try {
      return await argon2.verify(hash, password);
    } catch {
      return false; // hash hỏng hoặc sai định dạng
    }
  }
}

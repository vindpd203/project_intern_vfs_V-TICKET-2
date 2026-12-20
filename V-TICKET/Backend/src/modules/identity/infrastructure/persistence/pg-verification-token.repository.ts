import { queryOne, seconds, type Queryable } from '../../../../shared/infrastructure/database/postgres';
import type { OpenToken, TokenPurpose, VerificationTokenRepository } from '../../application/ports';

/** verification_tokens (BR-ACC-005, BR-ACC-010). */
export class PgVerificationTokenRepository implements VerificationTokenRepository {
  constructor(private readonly db: Queryable) {}

  /** Hai câu lệnh: gọi trong transaction. */
  async issue(userId: string, purpose: TokenPurpose, hash: Buffer, ttlSeconds: number): Promise<void> {
    await this.db.query(
      `UPDATE verification_tokens SET invalidated_at = now()
        WHERE user_id = $1 AND purpose = $2 AND consumed_at IS NULL AND invalidated_at IS NULL`,
      [userId, purpose],
    );
    await this.db.query(
      `INSERT INTO verification_tokens (user_id, purpose, token_hash, expires_at)
       VALUES ($1, $2, $3, now() + ${seconds('$4')})`,
      [userId, purpose, hash, ttlSeconds],
    );
  }

  async countSince(userId: string, purpose: TokenPurpose, secondsAgo: number): Promise<number> {
    const row = await queryOne<{ n: number }>(
      this.db,
      `SELECT count(*)::int AS n FROM verification_tokens
        WHERE user_id = $1 AND purpose = $2 AND created_at > now() - ${seconds('$3')}`,
      [userId, purpose, secondsAgo],
    );
    return row!.n;
  }

  findOpen(hash: Buffer, purpose: TokenPurpose): Promise<OpenToken | null> {
    return queryOne<OpenToken>(
      this.db,
      `SELECT t.id, t.user_id AS "userId", u.email_normalized AS email, u.status, t.expires_at <= now() AS expired
         FROM verification_tokens t JOIN users u ON u.id = t.user_id
        WHERE t.token_hash = $1 AND t.purpose = $2 AND t.consumed_at IS NULL AND t.invalidated_at IS NULL`,
      [hash, purpose],
    );
  }

  async consume(id: string): Promise<boolean> {
    const { rowCount } = await this.db.query(
      `UPDATE verification_tokens SET consumed_at = now()
        WHERE id = $1 AND consumed_at IS NULL AND invalidated_at IS NULL AND expires_at > now()`,
      [id],
    );
    return rowCount === 1;
  }
}

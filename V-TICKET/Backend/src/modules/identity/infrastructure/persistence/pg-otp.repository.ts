import { queryOne, seconds, type Queryable } from '../../../../shared/infrastructure/database/postgres';
import type { NewOtp, OtpPurpose, OtpRecord, OtpRepository } from '../../application/ports';

export class PgOtpRepository implements OtpRepository {
  constructor(private readonly db: Queryable) {}

  async secondsSinceLast(userId: string, purpose: OtpPurpose): Promise<number | null> {
    const row = await queryOne<{ s: number | null }>(
      this.db,
      `SELECT extract(epoch FROM now() - max(created_at))::float AS s FROM otp_challenges WHERE user_id = $1 AND purpose = $2`,
      [userId, purpose],
    );
    return row?.s ?? null;
  }

  async countToDestinationSince(destinationHash: Buffer, windowSeconds: number): Promise<number> {
    const row = await queryOne<{ n: number }>(
      this.db,
      `SELECT count(*)::int AS n FROM otp_challenges WHERE destination_hash = $1 AND created_at > now() - ${seconds('$2')}`,
      [destinationHash, windowSeconds],
    );
    return row!.n;
  }

  async create(o: NewOtp): Promise<void> {
    await this.db.query(
      `UPDATE otp_challenges SET invalidated_at = now()
        WHERE user_id = $1 AND purpose = $2 AND consumed_at IS NULL AND invalidated_at IS NULL`,
      [o.userId, o.purpose],
    );
    await this.db.query(
      `INSERT INTO otp_challenges (id, user_id, purpose, channel, destination_hash, pending_phone, code_hash, expires_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, now() + ${seconds('$8')})`,
      [o.id, o.userId, o.purpose, o.channel, o.destinationHash, o.pendingPhone, o.codeHash, o.ttlSeconds],
    );
  }

  findOpenForUpdate(id: string): Promise<OtpRecord | null> {
    return queryOne<OtpRecord>(
      this.db,
      `SELECT id, user_id AS "userId", purpose, channel, pending_phone AS "pendingPhone", code_hash AS "codeHash",
              attempt_count AS "attemptCount", expires_at <= now() AS expired
         FROM otp_challenges WHERE id = $1 AND consumed_at IS NULL AND invalidated_at IS NULL FOR UPDATE`,
      [id],
    );
  }

  async recordFailure(id: string, max: number): Promise<number> {
    const row = await queryOne<{ n: number }>(
      this.db,
      `UPDATE otp_challenges SET attempt_count = attempt_count + 1,
              invalidated_at = CASE WHEN attempt_count + 1 >= $2 THEN now() END
        WHERE id = $1 RETURNING attempt_count AS n`,
      [id, max],
    );
    return row!.n;
  }

  async consume(id: string): Promise<void> {
    await this.db.query('UPDATE otp_challenges SET consumed_at = now() WHERE id = $1', [id]);
  }

  async grantStepUp(id: string, tokenHash: Buffer, ttlSeconds: number): Promise<void> {
    await this.db.query(
      `UPDATE otp_challenges SET step_up_hash = $2, step_up_expires_at = now() + ${seconds('$3')} WHERE id = $1`,
      [id, tokenHash, ttlSeconds],
    );
  }

  async consumeStepUp(userId: string, tokenHash: Buffer): Promise<boolean> {
    const { rowCount } = await this.db.query(
      `UPDATE otp_challenges SET step_up_expires_at = now()
        WHERE user_id = $1 AND step_up_hash = $2 AND step_up_expires_at > now()`,
      [userId, tokenHash],
    );
    return rowCount === 1;
  }
}

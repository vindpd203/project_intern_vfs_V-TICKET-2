import { queryOne, seconds, type Queryable } from '../../../../shared/infrastructure/database/postgres';
import type { ClosureRepository, ClosureRequest } from '../../application/ports';

const VIEW = 'id, scheduled_at AS "scheduledAt"';

export class PgClosureRepository implements ClosureRepository {
  constructor(private readonly db: Queryable) {}

  create(userId: string, type: 'LOCK' | 'DELETE', reason: string | undefined, coolingSeconds?: number) {
    return queryOne<ClosureRequest>(
      this.db,
      `INSERT INTO account_closure_requests (user_id, type, status, reason, scheduled_at, decided_at)
       SELECT $1, $2, s.status, $3, CASE WHEN $2 = 'DELETE' THEN now() + ${seconds('$4')} END,
              CASE WHEN s.status = 'COMPLETED' THEN now() END
         FROM (SELECT CASE WHEN $2 = 'LOCK' THEN 'COMPLETED' ELSE 'PENDING' END AS status) s
       ON CONFLICT (user_id) WHERE status = 'PENDING' DO NOTHING
       RETURNING ${VIEW}`,
      [userId, type, reason ?? null, coolingSeconds ?? 0],
    );
  }

  pendingOf(userId: string) {
    return queryOne<ClosureRequest>(
      this.db,
      `SELECT ${VIEW} FROM account_closure_requests WHERE user_id = $1 AND status = 'PENDING'`,
      [userId],
    );
  }

  async cancel(userId: string, requestId: string) {
    const { rowCount } = await this.db.query(
      `UPDATE account_closure_requests SET status = 'CANCELLED', decided_at = now()
        WHERE id = $2 AND user_id = $1 AND status = 'PENDING'`,
      [userId, requestId],
    );
    if (rowCount === 1) return { cancelled: true, exists: true };
    const row = await queryOne(this.db, 'SELECT 1 FROM account_closure_requests WHERE id = $2 AND user_id = $1', [userId, requestId]);
    return { cancelled: false, exists: !!row };
  }

  async listDue(limit: number): Promise<string[]> {
    const { rows } = await this.db.query<{ id: string }>(
      `SELECT id FROM account_closure_requests WHERE status = 'PENDING' AND scheduled_at <= now()
        ORDER BY scheduled_at LIMIT $1`,
      [limit],
    );
    return rows.map((r) => r.id);
  }

  async lockDue(requestId: string): Promise<string | null> {
    const row = await queryOne<{ userId: string }>(
      this.db,
      `SELECT user_id AS "userId" FROM account_closure_requests
        WHERE id = $1 AND status = 'PENDING' AND scheduled_at <= now() FOR UPDATE SKIP LOCKED`,
      [requestId],
    );
    return row?.userId ?? null;
  }

  async postpone(requestId: string, delay: number): Promise<void> {
    await this.db.query(`UPDATE account_closure_requests SET scheduled_at = now() + ${seconds('$2')} WHERE id = $1`, [
      requestId,
      delay,
    ]);
  }

  async complete(requestId: string): Promise<void> {
    await this.db.query(`UPDATE account_closure_requests SET status = 'COMPLETED', decided_at = now() WHERE id = $1`, [requestId]);
  }
}

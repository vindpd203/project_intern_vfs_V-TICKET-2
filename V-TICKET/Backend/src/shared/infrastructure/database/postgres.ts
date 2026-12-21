import { setTimeout as sleep } from 'node:timers/promises';
import { Pool, type PoolClient } from 'pg';
import { logger } from '../observability/logger';

/** Pool hoặc client đang trong transaction; repository dùng được cả hai. */
export type Queryable = Pool | PoolClient;

/** Pool không tự chạy schema: migration là bước riêng (`dist/migrate.js`, ADR-022). */
export function createPool(databaseUrl: string): Pool {
  const pool = new Pool({ connectionString: databaseUrl, connectionTimeoutMillis: 5_000, idleTimeoutMillis: 30_000 });
  // Client rảnh bị DB ngắt sẽ phát 'error'; không bắt thì process chết thay vì readiness trả 503.
  pool.on('error', (error) => logger.warn('pg_idle_client_error', { error: error.message }));
  return pool;
}

export interface TransactionOptions {
  /** `SET LOCAL lock_timeout`; mặc định 2 s cho đường khách hàng (transaction-strategy §5). */
  lockTimeoutMs?: number;
  /** `SET LOCAL statement_timeout`; mặc định 5 s. Job theo lô truyền 60 000. */
  statementTimeoutMs?: number;
  /** Số lần chạy lại toàn bộ transaction khi gặp serialization failure/deadlock; mặc định 3. */
  maxRetries?: number;
}

/** 40001 serialization_failure, 40P01 deadlock_detected: chạy lại cả transaction là an toàn. */
const RETRYABLE = new Set(['40001', '40P01']);

const isRetryable = (error: unknown) => RETRYABLE.has((error as { code?: string }).code ?? '');

/**
 * BEGIN … COMMIT với timeout cục bộ và retry có giới hạn (ADR-020, phần transaction).
 * `work` có thể chạy nhiều lần: chỉ đặt việc DB bên trong, gửi mail/gọi ngoài sau khi commit.
 */
export async function withTransaction<T>(
  pool: Pool,
  work: (client: PoolClient) => Promise<T>,
  { lockTimeoutMs = 2_000, statementTimeoutMs = 5_000, maxRetries = 3 }: TransactionOptions = {},
): Promise<T> {
  for (const value of [lockTimeoutMs, statementTimeoutMs, maxRetries]) {
    // Timeout ghép thẳng vào câu SET (lệnh SET không nhận tham số $1).
    if (!Number.isSafeInteger(value) || value < 0) throw new RangeError(`Tham số transaction không hợp lệ: ${value}`);
  }
  for (let attempt = 0; ; attempt++) {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query(`SET LOCAL lock_timeout = ${lockTimeoutMs}; SET LOCAL statement_timeout = ${statementTimeoutMs}`);
      const result = await work(client);
      await client.query('COMMIT');
      return result;
    } catch (error) {
      await client.query('ROLLBACK').catch(() => undefined);
      if (!isRetryable(error) || attempt >= maxRetries) throw error;
      logger.warn('transaction_retry', { code: (error as { code: string }).code, attempt: attempt + 1 });
    } finally {
      client.release();
    }
    await sleep(20 + Math.random() * 80); // backoff 20–100 ms có jitter
  }
}

/** Dòng đầu tiên hoặc null. */
export async function queryOne<T extends object>(db: Queryable, sql: string, params: unknown[]): Promise<T | null> {
  const { rows } = await db.query<T>(sql, params);
  return rows[0] ?? null;
}

/** `interval` từ tham số số giây, ví dụ `now() + ${seconds('$2')}`. */
export const seconds = (param: string) => `make_interval(secs => ${param})`;

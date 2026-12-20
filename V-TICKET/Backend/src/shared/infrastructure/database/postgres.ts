import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Pool, type PoolClient } from 'pg';

// Cùng độ sâu từ src/... và dist/... nên đường dẫn đúng cả khi chạy test lẫn bản build.
const SCHEMA = readFileSync(join(__dirname, '..', '..', '..', '..', 'db', 'schema.sql'), 'utf8');
const SCHEMA_LOCK = 7_115_001; // advisory lock: nhiều tiến trình khởi động cùng lúc không tạo bảng chồng nhau

/** Pool hoặc client đang trong transaction; repository dùng được cả hai. */
export type Queryable = Pool | PoolClient;

export async function createPool(databaseUrl: string): Promise<Pool> {
  const pool = new Pool({ connectionString: databaseUrl });
  const client = await pool.connect();
  try {
    await client.query('SELECT pg_advisory_lock($1)', [SCHEMA_LOCK]);
    await client.query(SCHEMA);
  } finally {
    await client.query('SELECT pg_advisory_unlock($1)', [SCHEMA_LOCK]).catch(() => undefined);
    client.release();
  }
  return pool;
}

/** BEGIN … COMMIT; lỗi thì ROLLBACK và ném tiếp. */
export async function withTransaction<T>(pool: Pool, work: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await work(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK').catch(() => undefined);
    throw error;
  } finally {
    client.release();
  }
}

/** Dòng đầu tiên hoặc null. */
export async function queryOne<T extends object>(db: Queryable, sql: string, params: unknown[]): Promise<T | null> {
  const { rows } = await db.query<T>(sql, params);
  return rows[0] ?? null;
}

/** `interval` từ tham số số giây, ví dụ `now() + ${seconds('$2')}`. */
export const seconds = (param: string) => `make_interval(secs => ${param})`;

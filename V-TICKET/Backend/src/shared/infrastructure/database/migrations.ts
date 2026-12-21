import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Pool } from 'pg';

// Cùng độ sâu từ src/... và dist/... nên đường dẫn đúng cả khi chạy test lẫn bản build.
export const MIGRATIONS_DIR = join(__dirname, '..', '..', '..', '..', 'db', 'migrations');
const MIGRATION_LOCK = 7_115_001; // advisory lock: hai tiến trình migrate cùng lúc không áp chồng nhau
const FILE_NAME = /^(\d{4})_[a-z0-9_]+\.sql$/;

export interface Migration {
  version: string;
  name: string;
  sql: string;
  checksum: string;
}

/** File `NNNN_ten.sql` theo thứ tự version; checksum bỏ qua khác biệt CRLF/LF giữa Windows và CI. */
export function loadMigrations(dir = MIGRATIONS_DIR): Migration[] {
  const migrations = readdirSync(dir)
    .filter((name) => name.endsWith('.sql'))
    .sort()
    .map((name) => {
      const version = FILE_NAME.exec(name)?.[1];
      if (!version) throw new Error(`Tên migration phải theo dạng NNNN_ten.sql: ${name}`);
      const sql = readFileSync(join(dir, name), 'utf8');
      return { version, name, sql, checksum: createHash('sha256').update(sql.replace(/\r\n/g, '\n')).digest('hex') };
    });
  const versions = migrations.map((m) => m.version);
  const duplicate = versions.find((v, i) => versions.indexOf(v) !== i);
  if (duplicate) throw new Error(`Trùng version migration ${duplicate}`);
  return migrations;
}

/** Version cao nhất mà bản code này cần; readiness so với `schema_migrations` (BR-OPS-008). */
export const requiredSchemaVersion = (migrations = loadMigrations()) => migrations.at(-1)?.version ?? '0000';

/**
 * Áp các migration chưa chạy, mỗi file một transaction. File đã áp mà nội dung đổi thì dừng (BR-OPS-006).
 * Trả về tên file vừa áp.
 */
export async function migrate(pool: Pool, migrations = loadMigrations()): Promise<string[]> {
  const client = await pool.connect();
  try {
    await client.query('SELECT pg_advisory_lock($1)', [MIGRATION_LOCK]);
    await client.query(`CREATE TABLE IF NOT EXISTS schema_migrations (
      version    TEXT PRIMARY KEY,
      name       TEXT NOT NULL,
      checksum   TEXT NOT NULL,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )`);
    const { rows } = await client.query<{ version: string; checksum: string }>('SELECT version, checksum FROM schema_migrations');
    const applied = new Map(rows.map((r) => [r.version, r.checksum]));
    const ran: string[] = [];
    for (const migration of migrations) {
      const checksum = applied.get(migration.version);
      if (checksum !== undefined) {
        if (checksum !== migration.checksum) throw new Error(`Migration ${migration.name} đã áp nhưng file bị sửa`);
        continue;
      }
      try {
        await client.query('BEGIN');
        await client.query(migration.sql);
        await client.query('INSERT INTO schema_migrations (version, name, checksum) VALUES ($1, $2, $3)', [
          migration.version,
          migration.name,
          migration.checksum,
        ]);
        await client.query('COMMIT');
      } catch (error) {
        await client.query('ROLLBACK').catch(() => undefined);
        throw new Error(`Migration ${migration.name} lỗi: ${(error as Error).message}`, { cause: error });
      }
      ran.push(migration.name);
    }
    return ran;
  } finally {
    await client.query('SELECT pg_advisory_unlock($1)', [MIGRATION_LOCK]).catch(() => undefined);
    client.release();
  }
}

/** Role đăng nhập cho `api`, thuộc nhóm `vticket_app` (0002); mật khẩu lấy từ env nên không nằm trong file SQL. */
export async function ensureAppLogin(pool: Pool, user: string, password: string): Promise<void> {
  const client = await pool.connect();
  try {
    const role = client.escapeIdentifier(user);
    const { rowCount } = await client.query('SELECT 1 FROM pg_roles WHERE rolname = $1', [user]);
    await client.query(`${rowCount ? 'ALTER' : 'CREATE'} ROLE ${role} LOGIN PASSWORD ${client.escapeLiteral(password)}`);
    await client.query(`GRANT vticket_app TO ${role}`);
    // Thiết lập theo role không kế thừa từ nhóm nên đặt trên role đăng nhập (transaction-strategy §5).
    await client.query(`ALTER ROLE ${role} SET idle_in_transaction_session_timeout = '10s'`);
  } finally {
    client.release();
  }
}

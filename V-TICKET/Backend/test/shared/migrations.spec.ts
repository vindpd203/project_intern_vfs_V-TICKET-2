import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { Pool } from 'pg';
import { loadMigrations, migrate, requiredSchemaVersion } from '../../src/shared/infrastructure/database/migrations';
import { setup } from '../helpers';

jest.setTimeout(30_000);

let pool: Pool;

beforeAll(async () => {
  ({ pool } = await setup()); // setup đã migrate một lần
});
afterAll(() => pool.end());

const dirWith = (files: Record<string, string>) => {
  const dir = mkdtempSync(join(tmpdir(), 'vt-mig-'));
  for (const [name, sql] of Object.entries(files)) writeFileSync(join(dir, name), sql);
  return dir;
};

describe('migration runner (TASK-031a, ADR-022, BR-OPS-006)', () => {
  test('chạy lại không áp gì thêm; schema_migrations có đủ version của repo', async () => {
    expect(await migrate(pool)).toEqual([]);
    const { rows } = await pool.query('SELECT version FROM schema_migrations ORDER BY version');
    expect(rows.map((r) => r.version)).toEqual(loadMigrations().map((m) => m.version));
    expect(requiredSchemaVersion()).toBe(rows.at(-1).version);
  });

  test('file đã áp bị sửa → dừng, không áp tiếp (TC-OPS-007)', async () => {
    const edited = loadMigrations().map((m) => (m.version === '0001' ? { ...m, checksum: 'sua-noi-dung' } : m));
    await expect(migrate(pool, edited)).rejects.toThrow('0001_identity.sql đã áp nhưng file bị sửa');
  });

  test('migration lỗi giữa chừng được rollback, không ghi version', async () => {
    const broken = [...loadMigrations(), ...loadMigrations(dirWith({ '9998_broken.sql': 'CREATE TABLE mig_tmp (id INT); SELECT 1/0;' }))];
    await expect(migrate(pool, broken)).rejects.toThrow('9998_broken.sql lỗi');
    const { rows } = await pool.query("SELECT to_regclass('mig_tmp') AS t, (SELECT count(*)::int FROM schema_migrations WHERE version = '9998') AS n");
    expect(rows[0]).toEqual({ t: null, n: 0 });
  });

  test('tên file sai quy ước hoặc trùng version → lỗi khi đọc', () => {
    expect(() => loadMigrations(dirWith({ 'init.sql': '' }))).toThrow('NNNN_ten.sql');
    expect(() => loadMigrations(dirWith({ '0001_a.sql': '', '0001_b.sql': '' }))).toThrow('Trùng version migration 0001');
  });

  test('checksum không đổi giữa CRLF và LF', () => {
    const [lf] = loadMigrations(dirWith({ '0001_a.sql': 'SELECT 1;\nSELECT 2;\n' }));
    const [crlf] = loadMigrations(dirWith({ '0001_a.sql': 'SELECT 1;\r\nSELECT 2;\r\n' }));
    expect(crlf.checksum).toBe(lf.checksum);
  });
});

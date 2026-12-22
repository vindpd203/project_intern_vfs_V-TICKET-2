import type { Pool } from 'pg';
import { createPool, withTransaction } from '../../src/shared/infrastructure/database/postgres';
import { testDatabaseUrl } from '../helpers';

jest.setTimeout(30_000);

let pool: Pool;

beforeAll(async () => {
  pool = createPool(testDatabaseUrl());
  await pool.query('CREATE TABLE IF NOT EXISTS tx_probe (id INT PRIMARY KEY, n INT NOT NULL)');
});
beforeEach(() => pool.query('TRUNCATE tx_probe; INSERT INTO tx_probe VALUES (1, 0), (2, 0)'));
afterAll(async () => {
  await pool.query('DROP TABLE IF EXISTS tx_probe');
  await pool.end();
});

const bump = (db: { query: Pool['query'] }, id: number) => db.query('UPDATE tx_probe SET n = n + 1 WHERE id = $1', [id]);

describe('withTransaction (ADR-020, transaction-strategy §5)', () => {
  test('deadlock 40P01 thật trên PostgreSQL: nạn nhân được chạy lại, cả hai transaction commit', async () => {
    let attempts = 0;
    let locked = 0;
    let bothLocked!: () => void;
    const barrier = new Promise<void>((resolve) => (bothLocked = resolve));
    const crossLock = (first: number, second: number) =>
      withTransaction(pool, async (client) => {
        attempts++;
        await bump(client, first);
        if (++locked === 2) bothLocked();
        await barrier; // hai bên đều giữ dòng đầu rồi mới khóa dòng của bên kia → deadlock
        await bump(client, second);
      });

    await Promise.all([crossLock(1, 2), crossLock(2, 1)]);

    expect(attempts).toBe(3); // 2 lần đầu + 1 lần chạy lại của nạn nhân
    const { rows } = await pool.query('SELECT id, n FROM tx_probe ORDER BY id');
    expect(rows).toEqual([
      { id: 1, n: 2 },
      { id: 2, n: 2 },
    ]);
  });

  test('lock_timeout (55P03) không retry: báo lỗi ngay, dữ liệu không đổi', async () => {
    const holder = await pool.connect();
    try {
      await holder.query('BEGIN');
      await bump(holder, 1);
      let attempts = 0;
      const started = Date.now();
      await expect(
        withTransaction(pool, async (client) => {
          attempts++;
          await bump(client, 1);
        }, { lockTimeoutMs: 100 }),
      ).rejects.toMatchObject({ code: '55P03' });
      expect(attempts).toBe(1);
      expect(Date.now() - started).toBeLessThan(2_000);
    } finally {
      await holder.query('ROLLBACK');
      holder.release();
    }
  });

  test('statement_timeout (57014) cắt câu lệnh chạy quá lâu', async () => {
    await expect(withTransaction(pool, (c) => c.query('SELECT pg_sleep(2)'), { statementTimeoutMs: 100 })).rejects.toMatchObject({
      code: '57014',
    });
  });

  test('hết số lần retry thì ném lỗi gốc; lỗi khác không retry', async () => {
    let attempts = 0;
    await expect(
      withTransaction(pool, async () => {
        attempts++;
        throw Object.assign(new Error('serialization'), { code: '40001' });
      }, { maxRetries: 2 }),
    ).rejects.toMatchObject({ code: '40001' });
    expect(attempts).toBe(3);

    attempts = 0;
    await expect(
      withTransaction(pool, async () => {
        attempts++;
        throw Object.assign(new Error('unique'), { code: '23505' });
      }),
    ).rejects.toMatchObject({ code: '23505' });
    expect(attempts).toBe(1);
  });

  test('tham số timeout không phải số nguyên ≥ 0 thì từ chối trước khi chạm DB', async () => {
    await expect(withTransaction(pool, async () => 1, { lockTimeoutMs: 1.5 })).rejects.toThrow(RangeError);
  });
});

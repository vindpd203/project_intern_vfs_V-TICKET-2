// TASK-089d — job trong process API (ADR-018 O1; AC-OPS-007; BR-OPS-012/013/014; TC-OPS-018, TC-OPS-027).
import type { Pool } from 'pg';
import type { Clock } from '../../src/shared/application/clock';
import { JobRunner } from '../../src/shared/infrastructure/jobs/job-runner';
import { pruneJobs } from '../../src/shared/infrastructure/jobs/prune-jobs';
import { migrate } from '../../src/shared/infrastructure/database/migrations';
import { createPool } from '../../src/shared/infrastructure/database/postgres';
import { configureLogger } from '../../src/shared/infrastructure/observability/logger';
import { testDatabaseUrl } from '../helpers';

jest.setTimeout(30_000);

/** Đồng hồ giả: chỉ điều khiển tick; mọi callback đến hạn chạy song song như các replica thật. */
class FakeClock implements Clock {
  private ms = Date.UTC(2026, 11, 21);
  private timers: { every: number; due: number; fn: () => Promise<void> }[] = [];
  now = () => new Date(this.ms);
  every(ms: number, fn: () => Promise<void>) {
    const timer = { every: ms, due: this.ms + ms, fn };
    this.timers.push(timer);
    return () => void (this.timers = this.timers.filter((t) => t !== timer));
  }
  async advance(ms: number) {
    this.ms += ms;
    const due = this.timers.filter((t) => t.due <= this.ms);
    for (const t of due) t.due += t.every;
    await Promise.all(due.map((t) => t.fn()));
  }
}

const QUEUE = 'test.sweep';
let pool: Pool;
const jobs = (where = 'true') => pool.query(`SELECT * FROM jobs WHERE ${where} ORDER BY created_at`).then((r) => r.rows);
const seedRunning = (lease: string) =>
  pool.query(
    `INSERT INTO jobs (queue, state, attempts, max_attempts, locked_by, lease_expires_at)
     VALUES ($1, 'RUNNING', 1, 5, 'chet:1', now() + $2::interval) RETURNING id`,
    [QUEUE, lease],
  ).then((r) => r.rows[0].id as string);

beforeAll(async () => {
  pool = createPool(testDatabaseUrl());
  await migrate(pool);
});
beforeEach(() => pool.query('TRUNCATE jobs'));
afterAll(() => pool.end());

describe('JobRunner', () => {
  test('T1 hai runner, tick lúc khởi động + 10 tick cron: handler chạy đúng 11 lần (TC-OPS-018)', async () => {
    const clock = new FakeClock();
    let runs = 0;
    const errors: string[] = [];
    configureLogger({ level: 'error', write: (line) => errors.push(line) });
    const make = (id: string) =>
      new JobRunner(pool, {
        clock,
        workerId: id,
        handlers: { [QUEUE]: async () => void runs++ },
        schedules: [{ queue: QUEUE, everyMs: 1000 }],
      });
    const [a, b] = [make('a'), make('b')];
    a.start();
    b.start();
    for (let i = 0; i < 10; i++) await clock.advance(1000);
    await Promise.all([a.drain(), b.drain()]);
    await Promise.all([a.stop(), b.stop()]);

    configureLogger({ level: 'silent' });
    expect(errors).toEqual([]); // tick trùng không được va unique index (23505) — khóa advisory phải chặn trước
    expect(runs).toBe(11);
    expect(await jobs(`state = 'SUCCEEDED'`)).toHaveLength(11);
  });

  test('T9 lịch dài (24h) chạy ngay khi khởi động; restart trong cùng slot không sinh job trùng', async () => {
    const clock = new FakeClock();
    let runs = 0;
    const handlers = { [QUEUE]: async () => void runs++ };
    const worker = new JobRunner(pool, { workerId: 'worker', handlers });
    for (let restart = 0; restart < 3; restart++) {
      const runner = new JobRunner(pool, { clock, workerId: 'boot', handlers, schedules: [{ queue: QUEUE, everyMs: 24 * 3600 * 1000 }] });
      runner.start();
      await runner.stop(); // stop() chờ tick lúc khởi động xong
      await worker.drain();
      await clock.advance(3600 * 1000); // restart mỗi giờ: không bao giờ chờ đủ 24h
    }
    expect(runs).toBe(1);
  });

  test('T2 job RUNNING quá lease: reaper trả về QUEUED, runner khác chạy lại đúng một lần (TC-OPS-027)', async () => {
    const expired = await seedRunning(`-1 second`);
    const alive = await seedRunning(`5 minutes`);
    const ran: string[] = [];
    const b = new JobRunner(pool, { workerId: 'b', handlers: { [QUEUE]: async (job) => void ran.push(job.id) } });

    await b.drain();

    expect(ran).toEqual([expired]);
    const [e] = await jobs(`id = '${expired}'`);
    expect(e).toMatchObject({ state: 'SUCCEEDED', attempts: 2, locked_by: null, lease_expires_at: null });
    const [l] = await jobs(`id = '${alive}'`);
    expect(l).toMatchObject({ state: 'RUNNING', attempts: 1, locked_by: 'chet:1' });
  });

  test('T3 stop() chờ job đang chạy xong rồi mới trả về', async () => {
    let release!: () => void;
    const gate = new Promise<void>((r) => (release = r));
    let started!: () => void;
    const running = new Promise<void>((r) => (started = r));
    const clock = new FakeClock();
    const runner = new JobRunner(pool, {
      clock,
      workerId: 'c',
      handlers: { [QUEUE]: () => (started(), gate) },
    });
    await pool.query(`INSERT INTO jobs (queue) VALUES ($1)`, [QUEUE]);
    runner.start();
    void clock.advance(1000); // poll lấy job, handler treo ở gate
    await running;

    let stopped = false;
    const stopping = runner.stop().then(() => (stopped = true));
    await new Promise((r) => setImmediate(r));
    expect(stopped).toBe(false);
    release();
    await stopping;
    expect((await jobs())[0].state).toBe('SUCCEEDED');
  });

  test('T4 handler lỗi: FAILED có backoff và last_error; hết lượt thì DEAD (BR-OPS-013)', async () => {
    const runner = new JobRunner(pool, {
      workerId: 'd',
      handlers: {
        [QUEUE]: async () => {
          throw new Error('hỏng');
        },
      },
    });
    await pool.query(`INSERT INTO jobs (queue, max_attempts) VALUES ($1, 5), ($1, 1)`, [QUEUE]);

    await runner.drain();

    const rows = await jobs();
    const failed = rows.find((r) => r.max_attempts === 5);
    expect(failed).toMatchObject({ state: 'FAILED', attempts: 1, last_error: 'hỏng', locked_by: null });
    expect(failed.run_at.getTime()).toBeGreaterThan(Date.now() + 5_000); // backoff 10s
    expect(rows.find((r) => r.max_attempts === 1)).toMatchObject({ state: 'DEAD', attempts: 1 });
  });

  test('T5 cùng worker: drain() chồng nhau khi lease đã hết không chạy lại job đang chạy (review #1)', async () => {
    let release!: () => void;
    const gate = new Promise<void>((r) => (release = r));
    let runs = 0;
    const runner = new JobRunner(pool, {
      workerId: 'e',
      leaseMs: 1, // lease hết gần như ngay: lần drain thứ hai sẽ thấy job "quá lease"
      handlers: { [QUEUE]: () => (runs++, gate) },
    });
    await pool.query('INSERT INTO jobs (queue) VALUES ($1)', [QUEUE]);

    const first = runner.drain();
    while (runs === 0) await new Promise((r) => setTimeout(r, 5));
    await new Promise((r) => setTimeout(r, 20));
    const second = runner.drain();
    await new Promise((r) => setTimeout(r, 50));
    release();
    await Promise.all([first, second]);

    expect(runs).toBe(1);
    expect((await jobs())[0]).toMatchObject({ state: 'SUCCEEDED', attempts: 1 });
  });

  test('T6 reaper: job quá lease đã hết lượt thì DEAD, không lặp vô hạn (review #2)', async () => {
    const { rows } = await pool.query(
      `INSERT INTO jobs (queue, state, attempts, max_attempts, locked_by, lease_expires_at)
       VALUES ($1, 'RUNNING', 3, 3, 'chet:1', now() - interval '1 second') RETURNING id`,
      [QUEUE],
    );
    let runs = 0;
    await new JobRunner(pool, { workerId: 'f', handlers: { [QUEUE]: async () => void runs++ } }).drain();

    expect(runs).toBe(0);
    expect((await jobs(`id = '${rows[0].id}'`))[0]).toMatchObject({ state: 'DEAD', last_error: 'lease expired', locked_by: null });
  });

  test('T7 DB lỗi đúng lúc đánh dấu SUCCEEDED: không tính là handler lỗi, sau lease chạy lại và xong', async () => {
    // Pool bọc: chỉ câu UPDATE đánh dấu xong ném lỗi, mọi câu khác đi qua pool thật.
    const flaky = Object.assign(Object.create(pool), {
      query: (sql: string, params?: unknown[]) =>
        sql.includes("state = 'SUCCEEDED'") ? Promise.reject(new Error('db down')) : pool.query(sql, params),
    }) as Pool;
    let runs = 0;
    const handlers = { [QUEUE]: async () => void runs++ };
    await pool.query('INSERT INTO jobs (queue) VALUES ($1)', [QUEUE]);

    await expect(new JobRunner(flaky, { workerId: 'g', leaseMs: 1, handlers }).drain()).rejects.toThrow('db down');
    expect((await jobs())[0]).toMatchObject({ state: 'RUNNING', attempts: 1, last_error: null });

    await new Promise((r) => setTimeout(r, 20)); // lease 1 ms đã hết
    await new JobRunner(pool, { workerId: 'h', handlers }).drain();
    expect(runs).toBe(2); // handler idempotent chạy lại (BR-OPS-012)
    expect((await jobs())[0]).toMatchObject({ state: 'SUCCEEDED', attempts: 2 });
  });

  test('T8 ops.prune-jobs: SUCCEEDED/CANCELLED quá 7 ngày, DEAD quá 30 ngày bị xóa; còn lại giữ nguyên', async () => {
    await pool.query(
      `INSERT INTO jobs (queue, state, dedupe_key, lease_expires_at, updated_at)
       SELECT $1, s, s || '-' || d, CASE WHEN s = 'RUNNING' THEN now() END, now() - make_interval(days => d)
         FROM unnest(ARRAY['SUCCEEDED', 'CANCELLED', 'DEAD', 'QUEUED', 'FAILED', 'RUNNING']) s, unnest(ARRAY[6, 8, 31]) d`,
      [QUEUE],
    );
    expect(await pruneJobs(pool)).toBe(5); // SUCCEEDED 8/31, CANCELLED 8/31, DEAD 31
    const left = (await jobs()).map((j) => j.dedupe_key).sort();
    expect(left).toEqual(
      ['CANCELLED-6', 'DEAD-6', 'DEAD-8', 'FAILED-31', 'FAILED-6', 'FAILED-8', 'QUEUED-31', 'QUEUED-6', 'QUEUED-8', 'RUNNING-31', 'RUNNING-6', 'RUNNING-8', 'SUCCEEDED-6'],
    );
  });
});

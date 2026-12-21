// TASK-033b — outbox relay, processed_events, consumer registry (ADR-007, ADR-018; FEAT-OPS-006; TC-OPS-013).
import { randomUUID } from 'node:crypto';
import type { Pool } from 'pg';
import type { EventConsumer, EventEnvelope } from '../../src/shared/application/event-publisher';
import { PgEventPublisher } from '../../src/shared/infrastructure/events/pg-event-publisher';
import { OutboxRelay } from '../../src/shared/infrastructure/events/outbox-relay';
import { migrate } from '../../src/shared/infrastructure/database/migrations';
import { createPool, type Queryable } from '../../src/shared/infrastructure/database/postgres';
import { testDatabaseUrl } from '../helpers';

jest.setTimeout(30_000);

let pool: Pool;
const publisher = new PgEventPublisher();

const publish = (aggregateId = randomUUID(), version = 1, eventType = 'test.created') =>
  publisher.publish(pool, {
    eventType,
    aggregateType: 'test',
    aggregateId,
    aggregateVersion: version,
    actor: { type: 'SYSTEM' },
    payload: { version },
  });

/** Consumer ghi tác động nghiệp vụ vào `relay_effects` trong transaction relay đưa cho. */
function recorder(name: string, failTimes = 0): EventConsumer<Queryable> & { seen: string[] } {
  let failures = failTimes;
  const seen: string[] = [];
  return {
    name,
    eventTypes: ['test.created'],
    seen,
    async handle(tx: Queryable, event: EventEnvelope) {
      seen.push(event.eventId);
      if (failures-- > 0) throw new Error(`${name} hỏng`);
      await tx.query('INSERT INTO relay_effects (consumer, event_id) VALUES ($1, $2)', [name, event.eventId]);
    },
  };
}

const effects = () => pool.query('SELECT consumer, event_id FROM relay_effects ORDER BY id').then((r) => r.rows);
const outbox = () =>
  pool.query('SELECT event_id, published_at, attempts, last_error, dead_lettered_at FROM outbox_messages ORDER BY id').then((r) => r.rows);

beforeAll(async () => {
  pool = createPool(testDatabaseUrl());
  await migrate(pool);
  await pool.query(`CREATE TABLE IF NOT EXISTS relay_effects (id serial PRIMARY KEY, consumer text NOT NULL, event_id uuid NOT NULL)`);
});
beforeEach(() => pool.query('TRUNCATE outbox_messages, domain_events, processed_events, relay_effects'));
afterAll(async () => {
  await pool.query('DROP TABLE IF EXISTS relay_effects');
  await pool.end();
});

describe('OutboxRelay', () => {
  /** Bỏ qua thời gian chờ backoff để thử lại ngay. */
  const skipBackoff = () => pool.query('UPDATE outbox_messages SET next_attempt_at = now() WHERE next_attempt_at IS NOT NULL');

  test('T1 giao theo thứ tự id cho consumer đăng ký, ghi processed_events, đánh dấu published_at', async () => {
    const agg = randomUUID();
    const first = await publish(agg, 1);
    const second = await publish(agg, 2);
    const other = await publish(randomUUID(), 1, 'test.ignored'); // không consumer nào nghe: vẫn được đánh dấu đã gửi
    const consumer = recorder('c1');

    expect(await new OutboxRelay(pool, [consumer]).relayOnce()).toBe(3);

    expect(consumer.seen).toEqual([first, second]);
    expect((await effects()).map((e) => e.event_id)).toEqual([first, second]);
    expect((await outbox()).every((m) => m.published_at !== null)).toBe(true);
    const { rows } = await pool.query('SELECT consumer, event_id FROM processed_events ORDER BY processed_at');
    expect(rows).toEqual([
      { consumer: 'c1', event_id: first },
      { consumer: 'c1', event_id: second },
    ]);
    expect(other).toBeDefined();
  });

  test('T2 relay chết sau khi handler commit, trước published_at: chạy lại giao lần 2, tác động đúng 1 lần (TC-OPS-013)', async () => {
    const eventId = await publish();
    // "Kill" relay: trigger chặn lần đánh dấu published_at đầu tiên, như process chết ngay sau handler.
    // Đếm bằng sequence vì nextval không bị rollback cùng RAISE.
    await pool.query(`
      CREATE SEQUENCE relay_kill;
      CREATE FUNCTION relay_kill_fn() RETURNS trigger LANGUAGE plpgsql AS $$
      BEGIN
        IF NEW.published_at IS NOT NULL AND nextval('relay_kill') = 1 THEN
          RAISE EXCEPTION 'relay bị kill';
        END IF;
        RETURN NEW;
      END $$;
      CREATE TRIGGER relay_kill BEFORE UPDATE ON outbox_messages FOR EACH ROW EXECUTE FUNCTION relay_kill_fn();`);
    try {
      const consumer = recorder('ticket');
      await expect(new OutboxRelay(pool, [consumer]).relayOnce()).rejects.toThrow('relay bị kill');
      expect((await outbox())[0].published_at).toBeNull();

      await new OutboxRelay(pool, [consumer]).relayOnce(); // khởi động lại relay

      expect(await effects()).toEqual([{ consumer: 'ticket', event_id: eventId }]);
      expect(consumer.seen).toEqual([eventId]); // lần giao thứ 2 bị processed_events chặn trước handler
      expect((await outbox())[0].published_at).not.toBeNull();
    } finally {
      await pool.query('DROP TRIGGER relay_kill ON outbox_messages; DROP FUNCTION relay_kill_fn(); DROP SEQUENCE relay_kill;');
    }
  });

  test('T3 một consumer lỗi: message chưa gửi, message sau cùng aggregate chờ; consumer đã xong không chạy lại', async () => {
    const agg = randomUUID();
    const first = await publish(agg, 1);
    const second = await publish(agg, 2);
    const elsewhere = await publish(randomUUID(), 1);
    const ok = recorder('ok');
    const flaky = recorder('flaky', 1);
    const relay = new OutboxRelay(pool, [ok, flaky]);

    expect(await relay.relayOnce()).toBe(1); // chỉ message của aggregate khác
    let rows = await outbox();
    expect(rows[0]).toMatchObject({ event_id: first, published_at: null, attempts: 1, last_error: 'flaky hỏng' });
    expect(rows[1]).toMatchObject({ event_id: second, published_at: null, attempts: 0 });
    expect(rows[2].published_at).not.toBeNull();

    // Còn trong thời gian backoff: không thử lại, message sau cùng aggregate vẫn chờ (BR-OPS-013).
    expect(await relay.relayOnce()).toBe(0);
    expect(flaky.seen.filter((id) => id === first)).toHaveLength(1);

    await skipBackoff();
    expect(await relay.relayOnce()).toBe(2);
    rows = await outbox();
    expect(rows.every((m) => m.published_at !== null)).toBe(true);
    expect(ok.seen).toEqual([first, elsewhere, second]); // "ok" không bị gọi lại cho `first`
    expect((await effects()).filter((e) => e.consumer === 'flaky').map((e) => e.event_id)).toEqual([elsewhere, first, second]);
  });

  test('T4 lỗi quá maxAttempts: dead_letter, không chặn aggregate mãi', async () => {
    const agg = randomUUID();
    const poison = await publish(agg, 1);
    const next = await publish(agg, 2);
    const relay = new OutboxRelay(pool, [recorder('c', 2)], { maxAttempts: 2 });

    await relay.relayOnce();
    await skipBackoff();
    await relay.relayOnce();
    const rows = await outbox();
    expect(rows[0]).toMatchObject({ event_id: poison, attempts: 2, published_at: null });
    expect(rows[0].dead_lettered_at).not.toBeNull();

    await relay.relayOnce();
    expect((await outbox())[1]).toMatchObject({ event_id: next });
    expect((await outbox())[1].published_at).not.toBeNull();
  });

  test('T5 hai relay cùng lúc: chỉ một relay chạy, mỗi event giao một lần', async () => {
    for (let i = 0; i < 5; i++) await publish();
    const consumer = recorder('c');
    const [a, b] = [new OutboxRelay(pool, [consumer]), new OutboxRelay(pool, [consumer])];

    const counts = await Promise.all([a.relayOnce(), b.relayOnce()]);

    expect(counts.reduce((x: number, y: number) => x + y, 0)).toBe(5);
    expect(consumer.seen).toHaveLength(5);
    expect(await effects()).toHaveLength(5);
  });

  test('T6 lỗi hạ tầng (không phải handler) dừng lô, không tăng attempts (review Sprint 3 #3)', async () => {
    await publish();
    await pool.query(`
      CREATE SEQUENCE relay_infra;
      CREATE FUNCTION relay_infra_fn() RETURNS trigger LANGUAGE plpgsql AS $$
      BEGIN
        IF nextval('relay_infra') = 1 THEN RAISE EXCEPTION 'db quá tải'; END IF;
        RETURN NEW;
      END $$;
      CREATE TRIGGER relay_infra BEFORE INSERT ON processed_events FOR EACH ROW EXECUTE FUNCTION relay_infra_fn();`);
    try {
      const relay = new OutboxRelay(pool, [recorder('c')], { maxAttempts: 1 });
      await expect(relay.relayOnce()).rejects.toThrow('db quá tải');
      expect((await outbox())[0]).toMatchObject({ attempts: 0, dead_lettered_at: null, published_at: null });

      expect(await relay.relayOnce()).toBe(1);
    } finally {
      await pool.query('DROP TRIGGER relay_infra ON processed_events; DROP FUNCTION relay_infra_fn(); DROP SEQUENCE relay_infra;');
    }
  });

  test('T7 tên consumer sai định dạng bị từ chối ngay khi dựng relay (review Sprint 3 #4)', () => {
    expect(() => new OutboxRelay(pool, [{ ...recorder('x'), name: 'My_Consumer' }])).toThrow('My_Consumer');
  });
});

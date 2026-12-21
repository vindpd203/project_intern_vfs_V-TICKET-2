// TASK-033a — kernel event log, outbox, audit append-only (AC-OPS-004, BR-OPS-021, INV-013, TC-OPS-033).
import { randomUUID } from 'node:crypto';
import type { Pool, PoolClient } from 'pg';
import { PgEventPublisher } from '../../src/shared/infrastructure/events/pg-event-publisher';
import { migrate } from '../../src/shared/infrastructure/database/migrations';
import { createPool, withTransaction } from '../../src/shared/infrastructure/database/postgres';
import { requestContext } from '../../src/shared/infrastructure/observability/logger';
import { testDatabaseUrl } from '../helpers';

jest.setTimeout(30_000);

let pool: Pool;
const publisher = new PgEventPublisher();

const sampleEvent = () => ({
  eventType: 'test.created',
  aggregateType: 'test',
  aggregateId: randomUUID(),
  aggregateVersion: 1,
  correlationId: randomUUID(),
  actor: { type: 'SYSTEM' as const },
  payload: { note: 'mẫu' },
});

beforeAll(async () => {
  pool = createPool(testDatabaseUrl());
  await migrate(pool);
});
beforeEach(() => pool.query('TRUNCATE outbox_messages, processed_events, domain_events, audit_logs'));
afterAll(() => pool.end());

/** Chạy câu lệnh dưới quyền role ứng dụng (DML-only) trên client riêng. */
async function asApp<T>(work: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query('SET ROLE vticket_app');
    return await work(client);
  } finally {
    await client.query('RESET ROLE');
    client.release();
  }
}

const count = async (table: string) => (await pool.query(`SELECT count(*)::int AS n FROM ${table}`)).rows[0].n as number;

describe('EventPublisher (ADR-007, event-driven-design §4)', () => {
  test('T1 publish ghi domain_events và outbox_messages trong cùng transaction, đúng envelope', async () => {
    const event = sampleEvent();
    const eventId = await withTransaction(pool, (client) => publisher.publish(client, event));

    const { rows } = await pool.query('SELECT * FROM domain_events WHERE event_id = $1', [eventId]);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({
      event_type: 'test.created',
      schema_version: 1,
      aggregate_type: 'test',
      aggregate_id: event.aggregateId,
      aggregate_version: 1,
      partition_key: `test:${event.aggregateId}`,
      correlation_id: event.correlationId,
      environment: 'LIVE',
      payload: { note: 'mẫu' },
    });
    const outbox = await pool.query('SELECT event_type, partition_key, payload, published_at FROM outbox_messages WHERE event_id = $1', [eventId]);
    expect(outbox.rows).toHaveLength(1);
    expect(outbox.rows[0]).toMatchObject({ event_type: 'test.created', published_at: null });
    // Envelope trong outbox đủ field bắt buộc cho consumer.
    expect(outbox.rows[0].payload).toMatchObject({
      eventId,
      eventType: 'test.created',
      schemaVersion: 1,
      aggregateId: event.aggregateId,
      correlationId: event.correlationId,
      actor: { type: 'SYSTEM' },
      environment: 'LIVE',
      payload: { note: 'mẫu' },
    });
  });

  test('T2 lỗi sau publish thì rollback cả event lẫn outbox', async () => {
    await expect(
      withTransaction(pool, async (client) => {
        await publisher.publish(client, sampleEvent());
        throw new Error('nghiệp vụ lỗi sau khi phát event');
      }),
    ).rejects.toThrow('nghiệp vụ lỗi');
    expect(await count('domain_events')).toBe(0);
    expect(await count('outbox_messages')).toBe(0);
  });

  test('T2b không truyền correlationId: lấy từ ngữ cảnh request (TASK-034, BR-OPS-015)', async () => {
    const correlationId = randomUUID();
    const { correlationId: _omit, ...event } = sampleEvent();
    await requestContext.run({ requestId: 'req-ctx', correlationId }, () => publisher.publish(pool, event));

    const { rows } = await pool.query('SELECT correlation_id, trace_id FROM domain_events');
    expect(rows).toEqual([{ correlation_id: correlationId, trace_id: 'req-ctx' }]);
  });
});

describe('Append-only với role ứng dụng (INV-013, TC-OPS-033)', () => {
  beforeEach(async () => {
    await withTransaction(pool, (client) => publisher.publish(client, sampleEvent()));
    await pool.query(
      `INSERT INTO audit_logs (actor_type, action, module, resource_type, result, trace_id) VALUES ('SYSTEM', 'test.run', 'OPS', 'test', 'SUCCESS', 't')`,
    );
  });

  test('T3 vticket_app không UPDATE được audit_logs', async () => {
    await expect(asApp((c) => c.query(`UPDATE audit_logs SET reason = 'sửa'`))).rejects.toMatchObject({ code: '42501' });
  });

  test('T4 vticket_app không DELETE/TRUNCATE được domain_events và audit_logs', async () => {
    await expect(asApp((c) => c.query('DELETE FROM domain_events'))).rejects.toMatchObject({ code: '42501' });
    await expect(asApp((c) => c.query('DELETE FROM audit_logs'))).rejects.toMatchObject({ code: '42501' });
    await expect(asApp((c) => c.query('TRUNCATE domain_events'))).rejects.toMatchObject({ code: '42501' });
    await expect(asApp((c) => c.query('UPDATE domain_events SET payload = $1', [{}]))).rejects.toMatchObject({ code: '42501' });
  });

  test('T5 vticket_app vẫn INSERT/SELECT được; relay được đánh dấu outbox đã gửi', async () => {
    await asApp(async (c) => {
      await c.query(
        `INSERT INTO audit_logs (actor_type, action, module, resource_type, result, trace_id) VALUES ('SYSTEM', 'test.run', 'OPS', 'test', 'SUCCESS', 't')`,
      );
      await publisher.publish(c, sampleEvent());
      await c.query('UPDATE outbox_messages SET published_at = now()');
      expect((await c.query('SELECT count(*)::int AS n FROM domain_events')).rows[0].n).toBe(2);
    });
    expect(await count('audit_logs')).toBe(2);
  });
});

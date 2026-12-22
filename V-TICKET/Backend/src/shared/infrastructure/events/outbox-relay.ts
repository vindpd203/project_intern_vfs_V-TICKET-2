import type { Pool } from 'pg';
import { systemClock, type Clock } from '../../application/clock';
import type { EventConsumer, EventEnvelope } from '../../application/event-publisher';
import { withTransaction, type Queryable } from '../database/postgres';
import { BACKOFF_SECONDS } from '../jobs/job-runner';
import { logger, requestContext } from '../observability/logger';

export interface OutboxRelayOptions {
  clock?: Clock;
  /** event-driven-design: polling mặc định 200 ms. */
  pollMs?: number;
  batchSize?: number;
  /** Quá số lần lỗi thì chuyển dead letter và cảnh báo (đề xuất 10). */
  maxAttempts?: number;
}

const LOCK_KEY = 'outbox-relay';
const CONSUMER_NAME = /^[a-z][a-z0-9.-]*$/; // khớp CHECK của processed_events.consumer

/** Lỗi do consumer ném ra; chỉ lỗi này mới tính vào attempts/dead letter. Giữ `code` để withTransaction vẫn retry 40001/40P01. */
class HandlerError extends Error {
  readonly code?: string;
  constructor(cause: unknown) {
    super(cause instanceof Error ? cause.message : String(cause), { cause });
    this.code = (cause as { code?: string } | null)?.code;
  }
}

interface PendingMessage {
  id: string;
  event_id: string;
  event_type: string;
  partition_key: string;
  payload: EventEnvelope;
  /** Đang chờ backoff sau lần giao lỗi. */
  waiting: boolean;
}

/**
 * Relay Transactional Outbox trong process API (ADR-007 O2, ADR-018 O1).
 * - Một relay hoạt động nhờ advisory lock phiên trên kết nối riêng (nhả khi kết nối chết).
 * - Đọc `published_at IS NULL ORDER BY id`, không dùng con trỏ `id > last` (id cấp lúc INSERT, commit có thể muộn).
 * - Mỗi consumer một transaction: `processed_events` + tác động nghiệp vụ ⇒ giao trùng chỉ tác động một lần.
 * - Message lỗi: thử lại theo backoff (BR-OPS-013); các message sau cùng `partition_key` chờ để giữ thứ tự theo aggregate.
 */
export class OutboxRelay {
  private readonly clock: Clock;
  private readonly byType = new Map<string, EventConsumer<Queryable>[]>();
  private cancel?: () => void;
  private running?: Promise<number>;

  constructor(
    private readonly pool: Pool,
    consumers: EventConsumer<Queryable>[],
    private readonly options: OutboxRelayOptions = {},
  ) {
    this.clock = options.clock ?? systemClock;
    const names = new Set<string>();
    for (const consumer of consumers) {
      if (!CONSUMER_NAME.test(consumer.name)) throw new Error(`Tên consumer không hợp lệ: ${consumer.name}`);
      if (names.has(consumer.name)) throw new Error(`Consumer trùng tên: ${consumer.name}`);
      names.add(consumer.name);
      for (const type of consumer.eventTypes) this.byType.set(type, [...(this.byType.get(type) ?? []), consumer]);
    }
  }

  start(): void {
    this.cancel = this.clock.every(this.options.pollMs ?? 200, async () => {
      if (this.running) return; // vòng trước chưa xong thì bỏ tick này
      this.running = this.relayOnce().finally(() => (this.running = undefined));
      await this.running.catch((err: unknown) =>
        logger.error('outbox_relay_error', { error: err instanceof Error ? err.message : String(err) }),
      );
    });
  }

  /** Ngừng poll, chờ vòng đang chạy xong (gọi trước `pool.end()` khi SIGTERM). */
  async stop(): Promise<void> {
    this.cancel?.();
    await this.running?.catch(() => undefined);
  }

  /** Giao một lô; trả số message đã đánh dấu gửi. Relay khác đang giữ khóa thì trả 0. */
  async relayOnce(): Promise<number> {
    const client = await this.pool.connect();
    let locked = false;
    let broken = false;
    try {
      locked = (await client.query<{ ok: boolean }>('SELECT pg_try_advisory_lock(hashtext($1)) AS ok', [LOCK_KEY])).rows[0].ok;
      if (!locked) return 0;
      const { rows } = await client.query<PendingMessage>(
        // shortcut: message đang chờ backoff vẫn chiếm chỗ trong lô (để chặn partition của nó); >batchSize message cùng chờ ở đầu hàng thì lô sau mới tới phần còn lại — tách truy vấn theo partition khi gặp.
        `SELECT id, event_id, event_type, partition_key, payload, COALESCE(next_attempt_at > now(), false) AS waiting FROM outbox_messages
          WHERE published_at IS NULL AND dead_lettered_at IS NULL
          ORDER BY id LIMIT $1`,
        [this.options.batchSize ?? 100],
      );
      const blocked = new Set<string>();
      let published = 0;
      for (const message of rows) {
        if (blocked.has(message.partition_key)) continue;
        if (message.waiting || !(await this.deliver(message))) {
          blocked.add(message.partition_key);
          continue;
        }
        await this.pool.query('UPDATE outbox_messages SET published_at = now() WHERE id = $1', [message.id]);
        published++;
      }
      return published;
    } finally {
      if (locked) {
        await client.query('SELECT pg_advisory_unlock(hashtext($1))', [LOCK_KEY]).catch(() => (broken = true));
      }
      client.release(broken); // nhả khóa thất bại thì hủy kết nối để khóa phiên không kẹt trong pool
    }
  }

  /**
   * true khi mọi consumer đã xử lý (hoặc đã xử lý từ lần giao trước); false khi handler lỗi.
   * Lỗi hạ tầng (DB, pool) ném tiếp: dừng lô, không tăng attempts để không dead-letter event lành.
   */
  private async deliver(message: PendingMessage): Promise<boolean> {
    const event = message.payload;
    try {
      for (const consumer of this.byType.get(message.event_type) ?? []) {
        await withTransaction(this.pool, async (tx) => {
          const { rowCount } = await tx.query(
            'INSERT INTO processed_events (consumer, event_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
            [consumer.name, message.event_id],
          );
          if (!rowCount) return; // giao trùng: đã xử lý ở lần trước
          // Log/audit/event do consumer sinh ra nối cùng correlationId của event gốc (BR-OPS-015).
          await requestContext.run({ requestId: event.correlationId, correlationId: event.correlationId }, () =>
            consumer.handle(tx, event).catch((err: unknown) => {
              throw new HandlerError(err);
            }),
          );
        });
      }
      return true;
    } catch (err) {
      if (!(err instanceof HandlerError)) throw err;
      const error = err.message.slice(0, 2000);
      const { rows } = await this.pool.query<{ dead: boolean }>(
        `UPDATE outbox_messages SET attempts = attempts + 1, last_error = $2,
           dead_lettered_at = CASE WHEN attempts + 1 >= $3 THEN now() END,
           next_attempt_at = now() + make_interval(secs => ($4::int[])[LEAST(attempts + 1, cardinality($4::int[]))])
         WHERE id = $1 RETURNING dead_lettered_at IS NOT NULL AS dead`,
        [message.id, error, this.options.maxAttempts ?? 10, BACKOFF_SECONDS],
      );
      const fields = { eventId: message.event_id, eventType: message.event_type, error };
      if (rows[0]?.dead) logger.error('outbox_dead_lettered', fields);
      else logger.warn('outbox_delivery_failed', fields);
      return false;
    }
  }
}

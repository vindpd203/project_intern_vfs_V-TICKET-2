import { randomUUID } from 'node:crypto';
import type { Pool } from 'pg';
import { systemClock, type Clock } from '../../application/clock';
import { withTransaction } from '../database/postgres';
import { currentCorrelationId, logger, requestContext } from '../observability/logger';

export interface ClaimedJob {
  id: string;
  queue: string;
  payload: unknown;
  attempts: number;
}

/** Handler phải idempotent (BR-OPS-012): job có thể chạy lại sau khi worker chết. */
export type JobHandler = (job: ClaimedJob) => Promise<void>;

export interface CronSchedule {
  queue: string;
  everyMs: number;
}

export interface JobRunnerOptions {
  workerId: string;
  handlers: Record<string, JobHandler>;
  schedules?: CronSchedule[];
  clock?: Clock;
  pollMs?: number;
  /** shortcut: chưa gia hạn lease khi chạy; lease phải dài hơn handler lâu nhất, thêm heartbeat khi có job dài. */
  leaseMs?: number;
}

// BR-OPS-013: 10s, 30s, 1m, 5m, 15m; sau đó giữ 15m.
export const BACKOFF_SECONDS = [10, 30, 60, 300, 900];

/**
 * Scheduler + worker trong process API (ADR-018 O1). Hai cơ chế độc lập:
 * - tick cron: advisory lock theo queue + `dedupe_key` theo mốc tick ⇒ mỗi tick sinh đúng một job dù nhiều runner (BR-OPS-014);
 * - chạy job: lấy bằng `FOR UPDATE SKIP LOCKED` + lease; reaper trả job `RUNNING` quá lease về `QUEUED` (EC-OPS-001).
 */
export class JobRunner {
  private readonly clock: Clock;
  private cancels: (() => void)[] = [];
  private readonly inFlight = new Set<Promise<void>>();
  private stopping = false;
  private draining?: Promise<void>;

  constructor(
    private readonly pool: Pool,
    private readonly options: JobRunnerOptions,
  ) {
    this.clock = options.clock ?? systemClock;
  }

  start(): void {
    this.stopping = false;
    for (const s of this.options.schedules ?? []) {
      // Tick ngay khi khởi động: lịch 24h không bị bỏ lỡ khi process restart sớm hơn chu kỳ; dedupe theo slot nên không chạy trùng.
      void this.track(this.tick(s));
      this.cancels.push(this.clock.every(s.everyMs, () => this.track(this.tick(s))));
    }
    this.cancels.push(this.clock.every(this.options.pollMs ?? 1000, () => this.track(this.drain())));
  }

  /** Ngừng nhận việc mới, chờ job đang chạy xong (dừng êm khi SIGTERM). */
  async stop(): Promise<void> {
    this.stopping = true;
    for (const cancel of this.cancels) cancel();
    this.cancels = [];
    while (this.inFlight.size > 0) await Promise.allSettled([...this.inFlight]);
  }

  /** Sinh job cho mốc tick hiện tại; khóa theo (queue, slot): runner khác đang giữ khóa slot này thì bỏ qua vì nó sẽ sinh. */
  async tick(schedule: CronSchedule): Promise<void> {
    // shortcut: mốc tick theo đồng hồ Node; replica lệch giờ qua ranh giới slot có thể sinh 2 job cho 1 tick — handler idempotent (BR-OPS-012) chịu được; khi cần chặt hơn thì tính slot bằng now() của DB.
    const slot = Math.floor(this.clock.now().getTime() / schedule.everyMs) * schedule.everyMs;
    await withTransaction(this.pool, async (client) => {
      const { rows } = await client.query<{ ok: boolean }>('SELECT pg_try_advisory_xact_lock(hashtext($1)) AS ok', [
        `cron:${schedule.queue}:${slot}`,
      ]);
      if (!rows[0].ok) return;
      // NOT EXISTS trên mọi trạng thái (unique index chỉ phủ job chưa xong): tick trễ không sinh lại slot đã chạy.
      await client.query(
        `INSERT INTO jobs (queue, dedupe_key, max_attempts, correlation_id, created_by)
         SELECT $1, $2, 100, $3, 'scheduler'
         WHERE NOT EXISTS (SELECT 1 FROM jobs WHERE queue = $1 AND dedupe_key = $2)`,
        [schedule.queue, new Date(slot).toISOString(), randomUUID()],
      );
    });
  }

  /**
   * Thu hồi lease hết hạn rồi chạy hết job sẵn sàng của các queue mình có handler.
   * Mỗi runner chỉ một vòng drain tại một thời điểm: poll tới khi đang drain thì dùng chung vòng đang chạy,
   * để không tự reap rồi chạy lại job của chính mình (mỗi runner chạy tuần tự từng job).
   */
  drain(): Promise<void> {
    this.draining ??= this.drainOnce().finally(() => (this.draining = undefined));
    return this.draining;
  }

  private async drainOnce(): Promise<void> {
    // Job làm chết worker nhiều lần cũng phải dừng ở DEAD (BR-OPS-013), không lặp vô hạn qua reaper.
    const reaped = await this.pool.query(
      `UPDATE jobs SET state = CASE WHEN attempts >= max_attempts THEN 'DEAD' ELSE 'QUEUED' END,
         last_error = 'lease expired', locked_by = NULL, lease_expires_at = NULL, updated_at = now()
       WHERE state = 'RUNNING' AND lease_expires_at < now()`,
    );
    if (reaped.rowCount) logger.warn('job_lease_reaped', { count: reaped.rowCount });

    while (!this.stopping) {
      const job = await this.claim();
      if (!job) return;
      await this.run(job);
    }
  }

  private async claim(): Promise<(ClaimedJob & { correlation_id: string | null }) | undefined> {
    const { rows } = await this.pool.query<ClaimedJob & { correlation_id: string | null }>(
      `UPDATE jobs SET state = 'RUNNING', attempts = attempts + 1, locked_by = $1,
         lease_expires_at = now() + make_interval(secs => $2 / 1000.0), updated_at = now()
       WHERE id = (SELECT id FROM jobs WHERE state IN ('QUEUED', 'FAILED') AND run_at <= now() AND queue = ANY($3)
                   ORDER BY run_at FOR UPDATE SKIP LOCKED LIMIT 1)
       RETURNING id, queue, payload, attempts, correlation_id`,
      [this.options.workerId, this.options.leaseMs ?? 60_000, Object.keys(this.options.handlers)],
    );
    return rows[0];
  }

  private async run(job: ClaimedJob & { correlation_id: string | null }): Promise<void> {
    const correlationId = job.correlation_id ?? currentCorrelationId() ?? randomUUID();
    // Lượt claim (locked_by + attempts) là token lease: lượt cũ đã bị reap và claim lại không ghi đè lượt mới.
    const lease = [job.id, this.options.workerId, job.attempts];
    try {
      // Log/audit/event trong handler mang correlationId của job (BR-OPS-015).
      await requestContext.run({ requestId: correlationId, correlationId }, () =>
        this.options.handlers[job.queue]({ id: job.id, queue: job.queue, payload: job.payload, attempts: job.attempts }),
      );
    } catch (err) {
      const message = (err instanceof Error ? err.message : String(err)).slice(0, 2000);
      const backoff = BACKOFF_SECONDS[Math.min(job.attempts, BACKOFF_SECONDS.length) - 1];
      const { rows } = await this.pool.query<{ state: string }>(
        `UPDATE jobs SET state = CASE WHEN attempts >= max_attempts THEN 'DEAD' ELSE 'FAILED' END,
           run_at = now() + make_interval(secs => $4), last_error = $5, locked_by = NULL, lease_expires_at = NULL,
           updated_at = now()
         WHERE id = $1 AND locked_by = $2 AND attempts = $3
         RETURNING state`,
        [...lease, backoff, message],
      );
      logger.error(rows[0]?.state === 'DEAD' ? 'job_dead' : 'job_failed', { jobId: job.id, queue: job.queue, error: message });
      return;
    }
    // Ngoài try: lỗi DB lúc đánh dấu xong không bị tính là handler lỗi; job giữ RUNNING tới hết lease rồi chạy lại (idempotent).
    await this.pool.query(
      `UPDATE jobs SET state = 'SUCCEEDED', completed_at = now(), locked_by = NULL, lease_expires_at = NULL,
         updated_at = now()
       WHERE id = $1 AND locked_by = $2 AND attempts = $3`,
      lease,
    );
  }

  private async track(work: Promise<void>): Promise<void> {
    this.inFlight.add(work);
    try {
      await work;
    } catch (err) {
      logger.error('job_runner_error', { error: err instanceof Error ? err.message : String(err) });
    } finally {
      this.inFlight.delete(work);
    }
  }
}

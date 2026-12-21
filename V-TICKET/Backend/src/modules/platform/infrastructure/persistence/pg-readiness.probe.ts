import type { Pool } from 'pg';
import type { DependencyCheck, ReadinessProbe } from '../../application/ports/readiness-probe';

/** DB trả lời trong `timeoutMs` và đã áp tới `requiredVersion` (API-OPS-002, BR-OPS-008). */
export class PgReadinessProbe implements ReadinessProbe {
  constructor(
    private readonly pool: Pool,
    private readonly requiredVersion: string,
    private readonly timeoutMs = 500,
  ) {}

  async check(): Promise<DependencyCheck[]> {
    let timer: NodeJS.Timeout | undefined;
    const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(new Error('timeout')), this.timeoutMs);
    });
    try {
      const { rows } = await Promise.race([
        this.pool.query<{ version: string | null }>('SELECT max(version) AS version FROM schema_migrations'),
        timeout,
      ]);
      const version = rows[0]?.version ?? '';
      return [
        { name: 'database', status: 'UP' },
        { name: 'schema', status: version >= this.requiredVersion ? 'UP' : 'DOWN' },
      ];
    } catch (error) {
      // 42P01: DB lên nhưng chưa có bảng schema_migrations (chưa chạy migrate).
      const databaseUp = (error as { code?: string }).code === '42P01';
      return [
        { name: 'database', status: databaseUp ? 'UP' : 'DOWN' },
        { name: 'schema', status: 'DOWN' },
      ];
    } finally {
      clearTimeout(timer);
    }
  }
}

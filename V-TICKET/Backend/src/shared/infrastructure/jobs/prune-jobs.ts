import type { Queryable } from '../database/postgres';

/** Job dọn bảng `jobs` (data-lifecycle: `ops.prune-jobs`, MOD-14). */
export const PRUNE_JOBS_QUEUE = 'ops.prune-jobs';

/** SUCCEEDED/CANCELLED giữ 7 ngày, DEAD giữ 30 ngày kể từ lần cập nhật cuối; job đang chờ/chạy/lỗi không đụng tới. */
export async function pruneJobs(db: Queryable): Promise<number> {
  const { rowCount } = await db.query(
    `DELETE FROM jobs
      WHERE (state IN ('SUCCEEDED', 'CANCELLED') AND updated_at < now() - interval '7 days')
         OR (state = 'DEAD' AND updated_at < now() - interval '30 days')`,
  );
  return rowCount ?? 0;
}

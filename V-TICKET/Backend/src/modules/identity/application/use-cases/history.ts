import { DomainError } from '../../../../shared/domain/domain-error';
import { DAY, POLICY } from '../../domain/identity-policy';
import { accAudit } from '../acc-audit';
import type { Cursored, HistoryFilter, IdentityDeps, Keyset } from '../ports';

export interface HistoryQuery {
  cursor?: string;
  limit: number;
  from?: Date;
  to?: Date;
  type?: string;
  result?: string;
}

const badCursor = () => new DomainError('GEN_VALIDATION_FAILED', 400, 'cursor không hợp lệ');

/** Cursor mờ = base64url("<cursorAt µs>|<id>") của dòng cuối trang (xem `Keyset`). */
export function decodeCursor(cursor: string): Keyset {
  const [at, id] = Buffer.from(cursor, 'base64url').toString().split('|');
  if (!id || Number.isNaN(new Date(at).getTime())) throw badCursor();
  return { at, id };
}

/** Cắt trang từ `limit + 1` dòng repository trả về; bỏ `cursorAt` khỏi item, cursor trang sau lấy từ dòng cuối. */
export function keysetPage<T extends { id: string }>(rows: Cursored<T>[], limit: number) {
  const page = rows.slice(0, limit);
  const last = page.at(-1);
  return {
    items: page.map(({ cursorAt: _, ...item }) => item as unknown as T),
    nextCursor: rows.length > limit && last ? Buffer.from(`${last.cursorAt}|${last.id}`).toString('base64url') : null,
  };
}

/** API-ACC-040/041 (BR-ACC-032, 057) và API-ACC-059/060 (BR-ACC-043): chỉ hiển thị 180 ngày gần nhất. */
export class HistoryUseCases {
  constructor(private readonly deps: IdentityDeps) {}

  listActivity(userId: string, q: HistoryQuery) {
    return this.paged(q, (f) => this.deps.uow.repos.history.listActivity(userId, f));
  }

  listLoginHistory(userId: string, q: HistoryQuery) {
    return this.paged(q, (f) => this.deps.uow.repos.history.listLoginHistory(userId, f));
  }

  /** API-ACC-041/060: Admin/Operator xem lịch sử của user khác, bắt buộc mã hồ sơ và được audit (BR-ACC-057). */
  async readForSupport(
    actorId: string,
    targetUserId: string,
    kind: 'activity' | 'login_history',
    q: HistoryQuery,
    caseRef: { supportCaseId?: string; incidentId?: string },
  ) {
    const { uow } = this.deps;
    if (!(await uow.repos.users.getUser(targetUserId))) throw new DomainError('ACC_NOT_FOUND', 404, 'Không tìm thấy');
    await uow.transaction((repos) =>
      repos.audit.record(
        accAudit(`user.${kind}.read`, actorId, { resourceId: targetUserId, metadata: { ...caseRef } }),
      ),
    );
    return kind === 'activity' ? this.listActivity(targetUserId, q) : this.listLoginHistory(targetUserId, q);
  }

  private async paged<T extends { id: string }>(
    q: HistoryQuery,
    load: (f: HistoryFilter) => Promise<Cursored<T>[]>,
  ) {
    const now = Date.now();
    const oldest = new Date(now - POLICY.activityVisibleDays * DAY * 1000);
    const from = q.from ?? oldest;
    const to = q.to ?? new Date(now);
    if (from < oldest || from > to) {
      throw new DomainError('ACC_RANGE_TOO_LARGE', 422, `Chỉ xem được ${POLICY.activityVisibleDays} ngày gần nhất`);
    }
    const rows = await load({
      from,
      to,
      limit: q.limit,
      after: q.cursor ? decodeCursor(q.cursor) : undefined,
      type: q.type,
      result: q.result,
    });
    return keysetPage(rows, q.limit);
  }
}

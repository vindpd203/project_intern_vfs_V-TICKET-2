import { queryOne, type Queryable } from '../../../../shared/infrastructure/database/postgres';
import type { Cursored, NewViolation, Violation, ViolationAction, ViolationFilter, ViolationRepository } from '../../application/ports';
import { cursorAt } from './sql';

const VIEW = `v.id, v.user_id AS "userId", u.email_normalized AS "userEmail", v.source, v.category, v.severity, v.description,
  v.status, v.evidence_refs AS "evidenceRefs", v.signal_count AS "signalCount", v.event_id AS "eventId",
  v.reported_by AS "reportedBy", v.resolved_by AS "resolvedBy", v.resolution_action AS "resolutionAction",
  v.resolution_reason AS "resolutionReason", v.created_at AS "createdAt", v.resolved_at AS "resolvedAt"`;
const SEVERITY = `ARRAY['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']`;

export class PgViolationRepository implements ViolationRepository {
  constructor(private readonly db: Queryable) {}

  async report(v: NewViolation) {
    // xmax <> 0: dòng có sẵn bị cập nhật (gộp), không phải dòng mới.
    const row = await queryOne<{ id: string; version: number; merged: boolean }>(
      this.db,
      `INSERT INTO account_violations AS a (user_id, source, category, severity, description, evidence_refs, source_event_ids, event_id, reported_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       ON CONFLICT (user_id, source, category) WHERE status = 'OPEN' DO UPDATE SET
              signal_count = a.signal_count + 1,
              severity = CASE WHEN array_position(${SEVERITY}, EXCLUDED.severity) > array_position(${SEVERITY}, a.severity)
                              THEN EXCLUDED.severity ELSE a.severity END,
              evidence_refs = (SELECT coalesce(array_agg(DISTINCT e), '{}') FROM unnest(a.evidence_refs || EXCLUDED.evidence_refs) e),
              source_event_ids = a.source_event_ids || EXCLUDED.source_event_ids,
              version = a.version + 1, updated_at = now()
       RETURNING id, version, xmax <> 0 AS merged`,
      [v.userId, v.source, v.category, v.severity, v.description, v.evidenceRefs, v.sourceEventId ? [v.sourceEventId] : [], v.eventId ?? null, v.reportedBy ?? null],
    );
    return row!;
  }

  getForUpdate(id: string) {
    return queryOne<Violation>(this.db, `SELECT ${VIEW} FROM account_violations v JOIN users u ON u.id = v.user_id WHERE v.id = $1 FOR UPDATE OF v`, [id]);
  }

  async resolve(id: string, by: string, action: ViolationAction, reason: string): Promise<number> {
    const row = await queryOne<{ version: number }>(
      this.db,
      `UPDATE account_violations SET status = CASE WHEN $3 = 'DISMISS' THEN 'DISMISSED' ELSE 'ACTIONED' END,
              resolved_by = $2, resolution_action = $3, resolution_reason = $4, resolved_at = now(), version = version + 1, updated_at = now()
        WHERE id = $1 AND status = 'OPEN' RETURNING version`,
      [id, by, action, reason],
    );
    return row!.version;
  }

  async list(f: ViolationFilter): Promise<Cursored<Violation>[]> {
    const { rows } = await this.db.query<Cursored<Violation>>(
      `SELECT ${VIEW}, ${cursorAt('v.created_at')} FROM account_violations v JOIN users u ON u.id = v.user_id
        WHERE ($1::text IS NULL OR v.status = $1) AND ($2::text IS NULL OR v.category = $2) AND ($3::text IS NULL OR v.severity = $3)
          AND ($4::text IS NULL OR v.source = $4) AND ($5::uuid IS NULL OR v.user_id = $5)
          AND ($6::timestamptz IS NULL OR (v.created_at, v.id::text) < ($6, $7::text))
        ORDER BY v.created_at DESC, v.id::text DESC LIMIT $8`,
      [f.status ?? null, f.category ?? null, f.severity ?? null, f.source ?? null, f.userId ?? null, f.after?.at ?? null, f.after?.id ?? null, f.limit + 1],
    );
    return rows;
  }
}

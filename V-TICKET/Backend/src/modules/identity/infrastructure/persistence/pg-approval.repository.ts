import { queryOne, type Queryable } from '../../../../shared/infrastructure/database/postgres';
import type {
  ApprovalPolicy,
  PolicyChange,
  ApprovalRepository,
  ApprovalRequest,
  ApprovalStatus,
  ApprovalStep,
  ApprovalView,
  Cursored,
  Keyset,
  NewApproval,
} from '../../application/ports';
import { cursorAt } from './sql';

const REQUEST = `a.id, a.subject_type AS "subjectType", a.subject_id AS "subjectId", a.subject_version AS "subjectVersion",
  a.subject_module AS "subjectModule", a.amount_vnd::float8 AS "amountVnd", a.organization_id AS "organizationId",
  a.requested_by AS "requestedBy", a.reason, a.summary, a.level_count AS "levelCount", a.current_level AS "currentLevel",
  a.status, a.status = 'PENDING' AND a.expires_at <= now() AS expired, a.expires_at AS "expiresAt",
  a.policy_version AS "policyVersion", a.version, a.created_at AS "createdAt"`;

/** Chờ người xem quyết định: không phải người yêu cầu, chưa quyết định bước nào của request (BR-ACC-053). */
const TO_DECIDE = `a.status = 'PENDING' AND a.expires_at > now() AND a.requested_by <> $1
  AND NOT EXISTS (SELECT 1 FROM approval_steps d WHERE d.request_id = a.id AND d.decided_by = $1)
  AND EXISTS (SELECT 1 FROM approval_steps s WHERE s.request_id = a.id AND s.level = a.current_level
                AND s.decision IS NULL
                AND (s.approver_permission = ANY($2::text[]) OR a.organization_id::text || ':' || s.approver_permission = ANY($2::text[])))`;

const POLICY = `subject_type AS "subjectType", version, owning_module AS "owningModule", scope_type AS "scopeType",
  level_count AS "levelCount", level1_approver_permission AS "level1Permission", level2_approver_permission AS "level2Permission",
  two_level_threshold_vnd::float8 AS "twoLevelThresholdVnd", ttl_hours AS "ttlHours", high_risk AS "highRisk"`;

export class PgApprovalRepository implements ApprovalRepository {
  constructor(private readonly db: Queryable) {}

  activePolicy(subjectType: string) {
    return queryOne<ApprovalPolicy>(this.db, `SELECT ${POLICY} FROM approval_policies WHERE subject_type = $1 AND status = 'ACTIVE'`, [
      subjectType,
    ]);
  }

  async policies() {
    const { rows } = await this.db.query<ApprovalPolicy>(
      `SELECT ${POLICY} FROM approval_policies WHERE status = 'ACTIVE' ORDER BY subject_type`,
    );
    return rows;
  }

  async replacePolicy(current: ApprovalPolicy, c: PolicyChange, by: string) {
    const retired = await this.db.query(
      `UPDATE approval_policies SET status = 'RETIRED' WHERE subject_type = $1 AND version = $2 AND status = 'ACTIVE'`,
      [current.subjectType, current.version],
    );
    if (!retired.rowCount) return null;
    return queryOne<ApprovalPolicy>(
      this.db,
      `INSERT INTO approval_policies (subject_type, version, owning_module, scope_type, level_count, level1_approver_permission,
                                      level2_approver_permission, two_level_threshold_vnd, ttl_hours, high_risk, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) RETURNING ${POLICY}`,
      [
        current.subjectType,
        current.version + 1,
        current.owningModule,
        current.scopeType,
        c.levelCount,
        c.level1Permission,
        c.level2Permission,
        c.twoLevelThresholdVnd,
        c.ttlHours,
        current.highRisk,
        by,
      ],
    );
  }

  async create(a: NewApproval, p: ApprovalPolicy, levels: string[]) {
    const row = await queryOne<{ id: string; expiresAt: Date }>(
      this.db,
      `INSERT INTO approval_requests (subject_type, subject_id, subject_module, policy_version, organization_id, requested_by,
                                      reason, summary, level_count, expires_at, subject_version, amount_vnd,
                                      idempotency_key, request_hash)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, now() + make_interval(hours => $10), $11, $12, $13, $14)
       ON CONFLICT (subject_type, subject_id) WHERE status = 'PENDING' DO NOTHING
       RETURNING id, expires_at AS "expiresAt"`,
      [
        a.subjectType,
        a.subjectId,
        a.subjectModule,
        p.version,
        a.organizationId,
        a.requestedBy,
        a.reason,
        a.summary,
        levels.length,
        p.ttlHours,
        a.subjectVersion ?? 1,
        a.amountVnd ?? null,
        a.idempotency?.key ?? null,
        a.idempotency?.hash ?? null,
      ],
    );
    if (row) {
      await this.db.query(
        `INSERT INTO approval_steps (request_id, level, approver_permission, requested_by)
         SELECT $1, ord, perm, $3 FROM unnest($2::text[]) WITH ORDINALITY AS l(perm, ord)`,
        [row.id, levels, a.requestedBy],
      );
    }
    return row;
  }

  async byIdempotencyKey(userId: string, key: string) {
    const row = await queryOne<ApprovalRequest & { hash: string }>(
      this.db,
      `SELECT ${REQUEST}, a.request_hash AS hash FROM approval_requests a WHERE a.requested_by = $1 AND a.idempotency_key = $2`,
      [userId, key],
    );
    if (!row) return null;
    const { hash, ...request } = row;
    return { request, hash };
  }

  pendingFor(subjectType: string, subjectId: string) {
    return queryOne<ApprovalRequest>(
      this.db,
      `SELECT ${REQUEST} FROM approval_requests a WHERE a.subject_type = $1 AND a.subject_id = $2 AND a.status = 'PENDING' FOR UPDATE`,
      [subjectType, subjectId],
    );
  }

  async refreshPendingSummary(subjectType: string, subjectId: string, summary: Record<string, unknown>) {
    await this.db.query(
      `UPDATE approval_requests SET summary = $3, version = version + 1
        WHERE subject_type = $1 AND subject_id = $2 AND status = 'PENDING'`,
      [subjectType, subjectId, summary],
    );
  }

  async advance(id: string) {
    const row = await queryOne<{ version: number }>(
      this.db,
      `UPDATE approval_requests SET current_level = current_level + 1, version = version + 1 WHERE id = $1 RETURNING version`,
      [id],
    );
    return row!.version;
  }

  async dueForExpiry(limit: number) {
    const { rows } = await this.db.query<ApprovalRequest>(
      `SELECT ${REQUEST} FROM approval_requests a WHERE a.status = 'PENDING' AND a.expires_at <= now()
        ORDER BY a.expires_at LIMIT $1 FOR UPDATE SKIP LOCKED`,
      [limit],
    );
    return rows;
  }

  get(id: string, forUpdate = false) {
    return queryOne<ApprovalRequest>(
      this.db,
      `SELECT ${REQUEST} FROM approval_requests a WHERE a.id = $1 ${forUpdate ? 'FOR UPDATE' : ''}`,
      [id],
    );
  }

  async steps(id: string): Promise<ApprovalStep[]> {
    const { rows } = await this.db.query<ApprovalStep>(
      `SELECT level, approver_permission AS "approverPermission", decided_by AS "decidedBy", decision, reason,
              decided_at AS "decidedAt"
         FROM approval_steps WHERE request_id = $1 ORDER BY level`,
      [id],
    );
    return rows;
  }

  async decideStep(id: string, level: number, decidedBy: string, decision: 'APPROVED' | 'REJECTED', reason: string | null) {
    await this.db.query(
      `UPDATE approval_steps SET decided_by = $3, decision = $4, reason = $5, decided_at = now()
        WHERE request_id = $1 AND level = $2 AND decision IS NULL`,
      [id, level, decidedBy, decision, reason],
    );
  }

  async finish(id: string, status: Exclude<ApprovalStatus, 'PENDING'>): Promise<number> {
    const row = await queryOne<{ version: number }>(
      this.db,
      `UPDATE approval_requests SET status = $2, decided_at = now(), version = version + 1 WHERE id = $1 RETURNING version`,
      [id, status],
    );
    return row!.version;
  }

  async list(
    view: ApprovalView,
    userId: string,
    approverPermissions: string[],
    q: { status?: ApprovalStatus; subjectType?: string; after?: Keyset; limit: number },
  ): Promise<Cursored<ApprovalRequest>[]> {
    const where = {
      TO_DECIDE,
      // $2 chỉ dùng ở TO_DECIDE; nêu kiểu để PostgreSQL không báo "could not determine data type".
      MINE: 'a.requested_by = $1 AND $2::text[] IS NOT NULL',
      HISTORY: 'EXISTS (SELECT 1 FROM approval_steps s WHERE s.request_id = a.id AND s.decided_by = $1) AND $2::text[] IS NOT NULL',
    }[view];
    const { rows } = await this.db.query<Cursored<ApprovalRequest>>(
      `SELECT ${REQUEST}, ${cursorAt('a.created_at')} FROM approval_requests a
        WHERE ${where} AND ($3::text IS NULL OR a.status = $3) AND ($4::text IS NULL OR a.subject_type = $4)
          AND ($5::timestamptz IS NULL OR (a.created_at, a.id::text) < ($5, $6::text))
        ORDER BY a.created_at DESC, a.id::text DESC LIMIT $7`,
      [userId, approverPermissions, q.status ?? null, q.subjectType ?? null, q.after?.at ?? null, q.after?.id ?? null, q.limit + 1],
    );
    return rows;
  }

  async countToDecide(userId: string, approverPermissions: string[]) {
    const row = await queryOne<{ n: number }>(this.db, `SELECT count(*)::int AS n FROM approval_requests a WHERE ${TO_DECIDE}`, [
      userId,
      approverPermissions,
    ]);
    return row!.n;
  }

  async approverPermissions(): Promise<string[]> {
    const { rows } = await this.db.query<{ code: string }>(
      `SELECT level1_approver_permission AS code FROM approval_policies WHERE status = 'ACTIVE'
       UNION SELECT level2_approver_permission FROM approval_policies WHERE status = 'ACTIVE' AND level2_approver_permission IS NOT NULL`,
    );
    return rows.map((r) => r.code);
  }
}

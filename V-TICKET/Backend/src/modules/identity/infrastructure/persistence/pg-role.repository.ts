import { queryOne, seconds, type Queryable } from '../../../../shared/infrastructure/database/postgres';
import type { Assignment, AssignmentQuery, AssignmentRequest, AssignmentView, NewAssignment, PermissionChange, RoleRepository, RoleView, ScopeType } from '../../application/ports';

const ASSIGNMENT = `id, user_id AS "userId", role_code AS "roleCode", scope_type AS "scopeType", scope_id AS "scopeId",
  status, expires_at AS "expiresAt"`;

export class PgRoleRepository implements RoleRepository {
  constructor(private readonly db: Queryable) {}

  async listAssignments(q: AssignmentQuery) {
    const { rows } = await this.db.query<AssignmentView>(
      `SELECT ${ASSIGNMENT}, granted_by AS "grantedBy", granted_at AS "grantedAt", revoked_at AS "revokedAt"
         FROM role_assignments
        WHERE ($1::uuid IS NULL OR user_id = $1) AND ($2::uuid IS NULL OR (scope_type = 'ORGANIZATION' AND scope_id = $2))
          AND ($3::text IS NULL OR status = $3) AND ($4::uuid IS NULL OR id > $4)
        ORDER BY id LIMIT $5`,
      [q.userId ?? null, q.organizationId ?? null, q.status ?? null, q.cursor ?? null, q.limit + 1],
    );
    return rows;
  }

  assign(a: NewAssignment) {
    return queryOne<Assignment>(
      this.db,
      `INSERT INTO role_assignments (user_id, role_code, scope_type, scope_id, granted_by, expires_at, request_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT (user_id, role_code, scope_type, scope_id) WHERE status = 'ACTIVE' DO NOTHING
       RETURNING ${ASSIGNMENT}`,
      [a.userId, a.roleCode, a.scopeType, a.scopeId, a.grantedBy, a.expiresAt ?? null, a.requestId ?? null],
    );
  }

  getAssignment(id: string) {
    return queryOne<Assignment>(this.db, `SELECT ${ASSIGNMENT} FROM role_assignments WHERE id = $1`, [id]);
  }

  async revoke(id: string, by: string, reason: string | null): Promise<boolean> {
    const { rowCount } = await this.db.query(
      `UPDATE role_assignments SET status = 'REVOKED', revoked_by = $2, revoked_at = now(), revoke_reason = $3
        WHERE id = $1 AND status = 'ACTIVE'`,
      [id, by, reason],
    );
    return rowCount === 1;
  }

  async revokeInScope(userId: string, scopeType: ScopeType, scopeId: string, by: string, reason: string) {
    const { rows } = await this.db.query<Assignment>(
      `UPDATE role_assignments SET status = 'REVOKED', revoked_by = $4, revoked_at = now(), revoke_reason = $5
        WHERE user_id = $1 AND scope_type = $2 AND scope_id = $3 AND status = 'ACTIVE' RETURNING ${ASSIGNMENT}`,
      [userId, scopeType, scopeId, by, reason],
    );
    return rows;
  }

  findPlatform(userId: string, roleCode: string) {
    return queryOne<Assignment>(
      this.db,
      `SELECT ${ASSIGNMENT} FROM role_assignments
        WHERE user_id = $1 AND role_code = $2 AND scope_type = 'PLATFORM' AND status = 'ACTIVE'`,
      [userId, roleCode],
    );
  }

  async platformRoles(userId: string): Promise<string[]> {
    const { rows } = await this.db.query<{ code: string }>(
      `SELECT role_code AS code FROM role_assignments
        WHERE user_id = $1 AND scope_type = 'PLATFORM' AND status = 'ACTIVE' AND (expires_at IS NULL OR expires_at > now())`,
      [userId],
    );
    return rows.map((r) => r.code);
  }

  async listRoles(includePermissions: boolean): Promise<RoleView[]> {
    const { rows } = await this.db.query<RoleView>(
      `SELECT r.code, r.name, r.allowed_scope_types AS "allowedScopeTypes", r.max_active_sessions AS "maxActiveSessions",
              r.session_limit_action AS "sessionLimitAction",
              COALESCE((SELECT array_agg(p.permission_code ORDER BY p.permission_code) FROM role_permissions p
                         WHERE p.role_code = r.code), '{}') AS permissions
         FROM roles r ORDER BY r.code`,
    );
    return includePermissions ? rows : rows.map(({ permissions: _p, ...r }) => r);
  }

  setSessionPolicy(roleCode: string, max: number, action: 'REVOKE_OLDEST' | 'DENY_NEW') {
    return queryOne<RoleView>(
      this.db,
      `UPDATE roles SET max_active_sessions = $2, session_limit_action = $3 WHERE code = $1
       RETURNING code, name, allowed_scope_types AS "allowedScopeTypes", max_active_sessions AS "maxActiveSessions",
                 session_limit_action AS "sessionLimitAction"`,
      [roleCode, max, action],
    );
  }

  activateBreakGlass(userId: string, reason: string, minutes: number) {
    return queryOne<{ id: string; endsAt: Date }>(
      this.db,
      `INSERT INTO break_glass_grants (user_id, reason, ends_at) VALUES ($1, $2, now() + make_interval(mins => $3))
       ON CONFLICT (user_id) WHERE ended_at IS NULL DO NOTHING RETURNING id, ends_at AS "endsAt"`,
      [userId, reason, minutes],
    );
  }

  async endDueBreakGlass(userId?: string) {
    const { rows } = await this.db.query<{ id: string; userId: string }>(
      `UPDATE break_glass_grants SET ended_at = ends_at
        WHERE ended_at IS NULL AND ends_at <= now() AND ($1::uuid IS NULL OR user_id = $1) RETURNING id, user_id AS "userId"`,
      [userId ?? null],
    );
    return rows;
  }

  async superAdminEmails(exceptUserId: string) {
    const { rows } = await this.db.query<{ email: string }>(
      `SELECT DISTINCT u.email_normalized AS email FROM role_assignments a JOIN users u ON u.id = a.user_id
        WHERE a.role_code = 'SUPER_ADMIN' AND a.status = 'ACTIVE' AND u.status = 'ACTIVE' AND u.id <> $1`,
      [exceptUserId],
    );
    return rows.map((r) => r.email);
  }

  async listPermissions(q: { module?: string; q?: string }) {
    const { rows } = await this.db.query<{ permId: string; code: string; owningModule: string; roles: string[] }>(
      `SELECT p.perm_id AS "permId", p.code, p.owning_module AS "owningModule",
              COALESCE(array_agg(rp.role_code ORDER BY rp.role_code) FILTER (WHERE rp.role_code IS NOT NULL), '{}') AS roles
         FROM permissions p LEFT JOIN role_permissions rp ON rp.permission_code = p.code
        WHERE ($1::text IS NULL OR p.owning_module = $1) AND ($2::text IS NULL OR p.code ILIKE '%' || $2 || '%')
        GROUP BY p.perm_id, p.code, p.owning_module ORDER BY p.perm_id`,
      [q.module ?? null, q.q ?? null],
    );
    return rows;
  }

  async unknownPermissions(codes: string[]): Promise<string[]> {
    const { rows } = await this.db.query<{ code: string }>(
      `SELECT c AS code FROM unnest($1::text[]) c WHERE NOT EXISTS (SELECT 1 FROM permissions p WHERE p.code = c)`,
      [codes],
    );
    return rows.map((r) => r.code);
  }

  async rolePermissions(roleCode: string): Promise<string[]> {
    const { rows } = await this.db.query<{ code: string }>(
      'SELECT permission_code AS code FROM role_permissions WHERE role_code = $1',
      [roleCode],
    );
    return rows.map((r) => r.code);
  }

  async createAssignmentRequest(r: Omit<AssignmentRequest, 'id'>, reason: string | null, ttl: number): Promise<string> {
    const row = await queryOne<{ id: string }>(
      this.db,
      `INSERT INTO role_assignment_requests (action, target_user_id, role_code, assignment_id, requested_by, reason, expires_at)
       VALUES ($1, $2, $3, $4, $5, $6, now() + ${seconds('$7')}) RETURNING id`,
      [r.action, r.targetUserId, r.roleCode, r.assignmentId, r.requestedBy, reason, ttl],
    );
    return row!.id;
  }

  getAssignmentRequest(id: string) {
    return queryOne<AssignmentRequest>(
      this.db,
      `SELECT id, action, target_user_id AS "targetUserId", role_code AS "roleCode", assignment_id AS "assignmentId",
              requested_by AS "requestedBy"
         FROM role_assignment_requests WHERE id = $1`,
      [id],
    );
  }

  async setAssignmentRequestStatus(id: string, status: string, decidedBy: string | null, approvalRequestId?: string) {
    await this.db.query(
      `UPDATE role_assignment_requests SET status = $2, decided_by = coalesce($3, decided_by),
              approval_request_id = coalesce($4, approval_request_id) WHERE id = $1`,
      [id, status, decidedBy, approvalRequestId ?? null],
    );
  }

  async createPermissionChange(c: Omit<PermissionChange, 'id'>, reason: string, requestedBy: string) {
    const row = await queryOne<{ id: string }>(
      this.db,
      `INSERT INTO role_permission_changes (role_code, add_permissions, remove_permissions, reason, requested_by)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (role_code) WHERE status = 'PENDING_APPROVAL' DO NOTHING RETURNING id`,
      [c.roleCode, c.add, c.remove, reason, requestedBy],
    );
    return row?.id ?? null;
  }

  getPermissionChange(id: string) {
    return queryOne<PermissionChange>(
      this.db,
      `SELECT id, role_code AS "roleCode", add_permissions AS add, remove_permissions AS remove
         FROM role_permission_changes WHERE id = $1`,
      [id],
    );
  }

  async setPermissionChangeStatus(id: string, status: string, approvalRequestId?: string) {
    await this.db.query(
      `UPDATE role_permission_changes SET status = $2, approval_request_id = coalesce($3, approval_request_id),
              applied_at = CASE WHEN $2 = 'APPLIED' THEN now() END WHERE id = $1`,
      [id, status, approvalRequestId ?? null],
    );
  }

  async applyPermissionChange(c: PermissionChange): Promise<void> {
    // Hàm SECURITY DEFINER (migration 0012) kiểm lại đã có người khác duyệt; app không có quyền ghi role_permissions.
    await this.db.query('SELECT apply_role_permission_change($1)', [c.id]);
  }
}

import type { Queryable } from '../../../../shared/infrastructure/database/postgres';
import type {
  ActivityItem,
  Cursored,
  HistoryFilter,
  HistoryRepository,
  LoginHistoryItem,
  PermissionHistoryFilter,
  PermissionHistoryItem,
} from '../../application/ports';
import { cursorAt } from './sql';

const page = (f: HistoryFilter) => [f.from, f.to, f.after?.at ?? null, f.after?.id ?? null, f.limit + 1];

/** Keyset (occurred_at, id) giảm dần; $1..$5 theo `page()`. */
const KEYSET = `occurred_at >= $1 AND occurred_at <= $2
  AND ($3::timestamptz IS NULL OR (occurred_at, id::text) < ($3, $4::text))`;

export class PgHistoryRepository implements HistoryRepository {
  constructor(private readonly db: Queryable) {}

  async listActivity(userId: string, f: HistoryFilter): Promise<Cursored<ActivityItem>[]> {
    const { rows } = await this.db.query<Cursored<ActivityItem>>(
      `SELECT id, occurred_at AS "occurredAt", ${cursorAt('occurred_at')}, action, resource_type AS "resourceType", resource_id AS "resourceId",
              result, reason
         FROM audit_logs
        -- Hồ sơ vi phạm (người báo cáo, lý do) chỉ dành cho Operator/Admin: không hiện cho người bị báo cáo.
        WHERE (actor_user_id = $6 OR (resource_type = 'user' AND resource_id = $6::text)
               OR (metadata->>'userId' = $6::text AND resource_type IS DISTINCT FROM 'account_violation'))
          AND ($7::text IS NULL OR action = $7 OR action LIKE $7 || '.%')
          AND ${KEYSET}
        ORDER BY occurred_at DESC, id::text DESC LIMIT $5`,
      [...page(f), userId, f.type ?? null],
    );
    return rows;
  }

  async listLoginHistory(userId: string, f: HistoryFilter): Promise<Cursored<LoginHistoryItem>[]> {
    const { rows } = await this.db.query<Cursored<LoginHistoryItem>>(
      `SELECT id::text, occurred_at AS "occurredAt", ${cursorAt('occurred_at')}, method, result, host(ip_prefix) AS "ipPrefix",
              user_agent AS "userAgent", device_id AS "deviceId", risk_level AS "riskLevel",
              user_confirmation AS "userConfirmation"
         FROM login_history
        WHERE user_id = $6 AND ($7::text IS NULL OR result = $7) AND ${KEYSET}
        ORDER BY occurred_at DESC, id::text DESC LIMIT $5`,
      [...page(f), userId, f.result ?? null],
    );
    return rows;
  }

  async listPermissionHistory(f: PermissionHistoryFilter): Promise<Cursored<PermissionHistoryItem>[]> {
    const { rows } = await this.db.query<Cursored<PermissionHistoryItem>>(
      `WITH h AS (
         SELECT 'A' || r.id AS id, r.granted_at AS occurred_at, 'ASSIGNED' AS change_type, r.granted_by AS actor_id, r.user_id AS target_user_id,
                r.role_code AS role, r.scope_type, r.scope_id, NULL::text AS reason, q.approval_request_id
           FROM role_assignments r LEFT JOIN role_assignment_requests q ON q.id = r.request_id
         UNION ALL
         SELECT 'R' || r.id, coalesce(r.revoked_at, r.expires_at), r.status, r.revoked_by, r.user_id, r.role_code, r.scope_type, r.scope_id,
                r.revoke_reason, NULL
           FROM role_assignments r WHERE r.status IN ('REVOKED', 'EXPIRED')
         UNION ALL
         SELECT 'P' || c.id, c.applied_at, 'ROLE_PERMISSION_CHANGED', c.requested_by, NULL, c.role_code, 'PLATFORM', NULL, c.reason, c.approval_request_id
           FROM role_permission_changes c WHERE c.status = 'APPLIED' AND $6::uuid IS NULL AND $7::uuid IS NULL
         UNION ALL
         SELECT 'B' || g.id, g.starts_at, 'BREAK_GLASS', g.user_id, g.user_id, 'SUPER_ADMIN', 'PLATFORM', NULL, g.reason, NULL
           FROM break_glass_grants g
       )
       SELECT id, occurred_at AS "occurredAt", ${cursorAt('occurred_at')}, change_type AS "changeType", actor_id AS "actorId", target_user_id AS "targetUserId",
              role, scope_type AS "scopeType", scope_id AS "scopeId", reason, approval_request_id AS "approvalRequestId"
         FROM h
        WHERE ($6::uuid IS NULL OR (scope_type = 'ORGANIZATION' AND scope_id = $6))
          AND ($7::uuid IS NULL OR target_user_id = $7) AND ($8::text IS NULL OR role = $8)
          AND ${KEYSET}
        ORDER BY occurred_at DESC, id DESC LIMIT $5`,
      [...page(f), f.organizationId ?? null, f.userId ?? null, f.roleCode ?? null],
    );
    return rows;
  }
}

import { randomUUID } from 'node:crypto';
import type { AuditEntry, AuditService } from '../../application/audit';
import type { Queryable } from '../database/postgres';
import { currentCorrelationId, currentRequestId, redact } from '../observability/logger';

// Tự stringify: driver `pg` biến mảng JS thành mảng PostgreSQL chứ không phải jsonb. Che field nhạy cảm trước khi lưu.
const json = (value: unknown) => (value === undefined ? null : JSON.stringify(redact(value)));

/** Ghi `audit_logs` bằng client của transaction nghiệp vụ: rollback nghiệp vụ thì audit cũng không còn. */
export class PgAuditService implements AuditService<Queryable> {
  async record(db: Queryable, entry: AuditEntry): Promise<void> {
    const correlationId = currentCorrelationId() ?? randomUUID();
    const actorUserId = entry.actor.type === 'USER' ? entry.actor.userId : null;
    const actorRole = entry.actor.type === 'USER' ? (entry.actor.role ?? null) : null;
    await db.query(
      `INSERT INTO audit_logs (actor_type, actor_user_id, actor_role, action, module, resource_type, resource_id,
         organization_id, result, reason, before_state, after_state, metadata, correlation_id, trace_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)`,
      [
        entry.actor.type, actorUserId, actorRole, entry.action, entry.module, entry.resourceType,
        entry.resourceId ?? null, entry.organizationId ?? null, entry.result ?? 'SUCCESS', entry.reason ?? null,
        json(entry.before), json(entry.after), json(entry.metadata),
        correlationId, currentRequestId() ?? correlationId, // ngoài request: trace_id NOT NULL nên dùng chính correlationId
      ],
    );
  }
}

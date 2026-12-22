import type { EventActor } from './event-publisher';

/** Một hành động nhạy cảm cần lưu vết (audit-logging §1). `correlationId` lấy từ ngữ cảnh request, không truyền tay. */
export interface AuditEntry {
  actor: EventActor;
  action: string;
  module: string;
  resourceType: string;
  resourceId?: string;
  organizationId?: string;
  result?: 'SUCCESS' | 'DENIED' | 'FAILED';
  reason?: string;
  before?: unknown;
  after?: unknown;
  metadata?: Record<string, unknown>;
}

/** Cổng ghi `audit_logs`; module nghiệp vụ gọi bằng transaction của mình, không tự INSERT. */
export interface AuditService<Tx> {
  record(tx: Tx, entry: AuditEntry): Promise<void>;
}

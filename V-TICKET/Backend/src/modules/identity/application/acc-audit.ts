import type { AuditEntry } from '../../../shared/application/audit';

/** Bản ghi audit của MOD-01 (BR-ACC-028): module `ACC`, mặc định do chính người dùng thao tác. */
export function accAudit(
  action: string,
  userId: string,
  extra: Partial<Omit<AuditEntry, 'action' | 'module'>> = {},
): AuditEntry {
  return { actor: { type: 'USER', userId }, action, module: 'ACC', resourceType: 'user', resourceId: userId, ...extra };
}

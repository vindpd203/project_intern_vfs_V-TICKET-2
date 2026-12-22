/** Mốc keyset: `at` là timestamptz nguyên văn từ DB (µs); Date của JS chỉ giữ ms nên làm rơi dòng cùng mili-giây. */
export interface Keyset {
  at: string;
  id: string;
}

/** Dòng kèm mốc keyset của chính nó; use case bỏ `cursorAt` trước khi trả API. */
export type Cursored<T> = T & { cursorAt: string };

export interface HistoryFilter {
  from: Date;
  to: Date;
  limit: number;
  /** Mốc keyset (occurredAt, id) của dòng cuối trang trước. */
  after?: Keyset;
  /** Tiền tố action (`auth`, `password.change`…) cho lịch sử hoạt động. */
  type?: string;
  /** SUCCESS/FAILED/CHALLENGED/BLOCKED cho lịch sử đăng nhập. */
  result?: string;
}

export interface ActivityItem {
  id: string;
  occurredAt: Date;
  action: string;
  resourceType: string;
  resourceId: string | null;
  result: string;
  reason: string | null;
}

export interface LoginHistoryItem {
  id: string;
  occurredAt: Date;
  method: string;
  result: string;
  ipPrefix: string | null;
  userAgent: string | null;
  deviceId: string | null;
  riskLevel: string | null;
  userConfirmation: string | null;
}

export interface PermissionHistoryItem {
  id: string;
  occurredAt: Date;
  changeType: 'ASSIGNED' | 'REVOKED' | 'EXPIRED' | 'ROLE_PERMISSION_CHANGED' | 'BREAK_GLASS';
  actorId: string | null;
  targetUserId: string | null;
  role: string;
  scopeType: string;
  scopeId: string | null;
  reason: string | null;
  approvalRequestId: string | null;
}

export interface PermissionHistoryFilter extends HistoryFilter {
  /** Chỉ assignment scope tổ chức này; null = toàn nền tảng (kèm thay đổi role → permission). */
  organizationId?: string;
  userId?: string;
  roleCode?: string;
}

/** Đọc `audit_logs` (bộ lọc theo user, BR-ACC-057) và `login_history` (BR-ACC-043). Trả tối đa `limit + 1` dòng. */
export interface HistoryRepository {
  listActivity(userId: string, filter: HistoryFilter): Promise<Cursored<ActivityItem>[]>;
  listLoginHistory(userId: string, filter: HistoryFilter): Promise<Cursored<LoginHistoryItem>[]>;
  /** BR-ACC-050: dựng từ role_assignments (gán/thu hồi/hết hạn) + role_permission_changes đã áp dụng. */
  listPermissionHistory(filter: PermissionHistoryFilter): Promise<Cursored<PermissionHistoryItem>[]>;
}

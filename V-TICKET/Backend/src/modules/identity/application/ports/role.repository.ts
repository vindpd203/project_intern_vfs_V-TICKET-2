export type ScopeType = 'PLATFORM' | 'ORGANIZATION' | 'VENUE' | 'EVENT' | 'PERFORMANCE';

export interface Assignment {
  id: string;
  userId: string;
  roleCode: string;
  scopeType: ScopeType;
  scopeId: string | null;
  status: 'ACTIVE' | 'REVOKED' | 'EXPIRED';
  expiresAt: Date | null;
}

export interface AssignmentView extends Assignment {
  grantedBy: string | null;
  grantedAt: Date;
  revokedAt: Date | null;
}

export interface AssignmentQuery {
  userId?: string;
  organizationId?: string;
  status?: Assignment['status'];
  cursor?: string;
  limit: number;
}

export interface NewAssignment {
  userId: string;
  roleCode: string;
  scopeType: ScopeType;
  scopeId: string | null;
  grantedBy: string | null;
  expiresAt?: Date | null;
  requestId?: string | null;
}

export interface RoleView {
  code: string;
  name: string;
  allowedScopeTypes: string[];
  maxActiveSessions: number;
  sessionLimitAction: string;
  permissions?: string[];
}

export interface AssignmentRequest {
  id: string;
  action: 'ASSIGN' | 'REVOKE';
  targetUserId: string;
  roleCode: string;
  assignmentId: string | null;
  requestedBy: string;
}

export interface PermissionChange {
  id: string;
  roleCode: string;
  add: string[];
  remove: string[];
}

/** Aggregate Role: roles, permissions (đọc), role_permissions, role_assignments, role_assignment_requests, role_permission_changes. */
export interface RoleRepository {
  /** null nếu đã có assignment ACTIVE trùng. */
  assign(a: NewAssignment): Promise<Assignment | null>;
  getAssignment(id: string): Promise<Assignment | null>;
  revoke(id: string, by: string, reason: string | null): Promise<boolean>;
  /** Thu hồi mọi assignment của user trong scope (rời/bị xóa khỏi tổ chức). */
  revokeInScope(userId: string, scopeType: ScopeType, scopeId: string, by: string, reason: string): Promise<Assignment[]>;
  /** Assignment ACTIVE của user với role ở PLATFORM. */
  findPlatform(userId: string, roleCode: string): Promise<Assignment | null>;
  /** API-ACC-031: keyset theo id. */
  listAssignments(q: AssignmentQuery): Promise<AssignmentView[]>;
  /** Role ACTIVE cấp PLATFORM của user (BR-ACC-019). */
  platformRoles(userId: string): Promise<string[]>;
  listRoles(includePermissions: boolean): Promise<RoleView[]>;
  /** API-ACC-062; null nếu role không tồn tại. */
  setSessionPolicy(roleCode: string, max: number, action: 'REVOKE_OLDEST' | 'DENY_NEW'): Promise<RoleView | null>;
  /** BR-ACC-031: null nếu user đang có grant chưa kết thúc. */
  activateBreakGlass(userId: string, reason: string, minutes: number): Promise<{ id: string; endsAt: Date } | null>;
  /** Kết thúc grant đã quá `ends_at` (job; hoặc chỉ của `userId` trước khi kích hoạt lại). */
  endDueBreakGlass(userId?: string): Promise<{ id: string; userId: string }[]>;
  /** Email Super Admin ACTIVE khác `exceptUserId` (cảnh báo break-glass). */
  superAdminEmails(exceptUserId: string): Promise<string[]>;
  listPermissions(q: { module?: string; q?: string }): Promise<{ permId: string; code: string; owningModule: string; roles: string[] }[]>;
  unknownPermissions(codes: string[]): Promise<string[]>;
  rolePermissions(roleCode: string): Promise<string[]>;
  createAssignmentRequest(r: Omit<AssignmentRequest, 'id'>, reason: string | null, ttlSeconds: number): Promise<string>;
  getAssignmentRequest(id: string): Promise<AssignmentRequest | null>;
  setAssignmentRequestStatus(id: string, status: 'APPROVED' | 'REJECTED' | 'CANCELLED' | 'EXPIRED', decidedBy: string | null, approvalRequestId?: string): Promise<void>;
  /** null nếu role đã có thay đổi đang chờ. */
  createPermissionChange(c: Omit<PermissionChange, 'id'>, reason: string, requestedBy: string): Promise<string | null>;
  getPermissionChange(id: string): Promise<PermissionChange | null>;
  setPermissionChangeStatus(id: string, status: 'APPLIED' | 'REJECTED' | 'CANCELLED' | 'EXPIRED', approvalRequestId?: string): Promise<void>;
  applyPermissionChange(c: PermissionChange): Promise<void>;
}

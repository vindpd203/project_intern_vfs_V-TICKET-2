import type { Scope } from '../../../../shared/application/authorization';
import { DomainError } from '../../../../shared/domain/domain-error';
import { DAY } from '../../domain/identity-policy';
import { PRIVILEGED_ROLES, type User } from '../../domain/user';
import { accAudit } from '../acc-audit';
import type { Assignment, AssignmentQuery, IdentityDeps, IdentityRepositories, ScopeType } from '../ports';
import { publishRole, type ApprovalUseCases } from './approvals';
import type { AuthenticationUseCases } from './authentication';
import { decodeCursor, keysetPage } from './history';
import { ORGANIZATION_ROLES } from './organizations';

/** BR-ACC-024: role.request_ttl_hours = 72. */
const ROLE_REQUEST_TTL = 3 * DAY;
/** Role nền tảng SUPER_ADMIN gán trực tiếp (RP 98). */
const PLATFORM_ROLES = ['OPERATOR', 'ACCOUNTANT', 'ANALYST'];

const scopeViolation = (message: string) => new DomainError('ACC_SCOPE_VIOLATION', 403, message);
const selfEscalation = () => new DomainError('ACC_SELF_ESCALATION_FORBIDDEN', 403, 'Không được tự gán hoặc thu hồi role của chính mình');
const invalid = (message: string) => new DomainError('ACC_VALIDATION_FAILED', 422, message);

export interface AssignInput {
  userId: string;
  role: string;
  scopeType: ScopeType;
  scopeId?: string;
  expiresAt?: Date;
  reason?: string;
}

type Actor = Pick<User, 'id' | 'status'>;

export interface PermissionHistoryQuery {
  organizationId?: string;
  userId?: string;
  roleCode?: string;
  from: Date;
  to: Date;
  cursor?: string;
  limit: number;
}

/**
 * FEAT-ACC-014 gán/thu hồi role (API-ACC-032/033) và FEAT-ACC-025 role-permission (API-ACC-067..069).
 * Quyền cụ thể phụ thuộc role/scope trong body nên kiểm ở đây, route chỉ chặn chưa đăng nhập.
 */
export class RoleUseCases {
  constructor(
    private readonly deps: IdentityDeps,
    private readonly authentication: AuthenticationUseCases,
    private readonly approvals: ApprovalUseCases,
  ) {}

  /** API-ACC-031 (PERM-ACC-025): Admin/SA mọi assignment; Organizer theo tổ chức; còn lại chỉ của mình. */
  async listAssignments(actor: Actor, q: AssignmentQuery) {
    const can = async (scope: Scope) => (await this.authentication.authorize(actor, 'role_assignment.read', scope)) === 'ALLOW';
    const platform = await can({ type: 'PLATFORM' });
    if (!platform && q.organizationId && !(await can({ type: 'ORGANIZATION', id: q.organizationId }))) {
      throw new DomainError('ACC_NOT_FOUND', 404, 'Không tìm thấy');
    }
    if (!platform && !q.organizationId && q.userId && q.userId !== actor.id) throw new DomainError('ACC_NOT_FOUND', 404, 'Không tìm thấy');
    const filter = platform || q.organizationId ? q : { ...q, userId: actor.id };
    const rows = await this.deps.uow.repos.roles.listAssignments(filter);
    const items = rows.slice(0, q.limit);
    return { items, nextCursor: rows.length > q.limit ? items.at(-1)!.id : null };
  }

  /**
   * API-ACC-070 (BR-ACC-050): Admin/Super Admin xem toàn nền tảng (được audit); Organizer chỉ tổ chức của mình,
   * tổ chức khác hoặc thiếu `organizationId` → 404 như ngoài scope.
   */
  async permissionHistory(actor: Actor, q: PermissionHistoryQuery) {
    if (q.from > q.to || q.to.getTime() - q.from.getTime() > 366 * DAY * 1000) {
      throw new DomainError('ACC_RANGE_TOO_LARGE', 422, 'Khoảng thời gian tối đa 366 ngày');
    }
    const platform = (await this.authentication.authorize(actor, 'permission_history.read.platform', { type: 'PLATFORM' })) === 'ALLOW';
    const inOrg =
      !platform &&
      !!q.organizationId &&
      (await this.authentication.authorize(actor, 'permission_history.read.organization', { type: 'ORGANIZATION', id: q.organizationId })) === 'ALLOW';
    if (!platform && !inOrg) throw new DomainError('ACC_NOT_FOUND', 404, 'Không tìm thấy');
    const { cursor, ...filter } = q;
    const rows = await this.deps.uow.repos.history.listPermissionHistory({ ...filter, after: cursor ? decodeCursor(cursor) : undefined });
    if (platform) {
      await this.deps.uow.transaction((repos) =>
        repos.audit.record(accAudit('permission_history.read', actor.id, { resourceType: 'permission_history', metadata: { ...filter } })),
      );
    }
    return keysetPage(rows, q.limit);
  }

  /** API-ACC-032: role đặc quyền → 202 chờ SUPER_ADMIN khác duyệt (BR-ACC-024); còn lại cấp ngay. */
  async assign(actor: Actor, input: AssignInput) {
    if (input.userId === actor.id) throw selfEscalation();
    const target = await this.deps.uow.repos.users.getUser(input.userId);
    if (!target || target.status === 'DELETED') throw new DomainError('ACC_NOT_FOUND', 404, 'Không tìm thấy user');
    const scope = await this.authorizeFor(actor, input.role, input.scopeType, input.scopeId ?? null, 'assign');

    if (PRIVILEGED_ROLES.includes(input.role)) {
      return this.deps.uow.transaction(async (repos) => {
        if (await repos.roles.findPlatform(input.userId, input.role)) throw exists();
        const requestId = await repos.roles.createAssignmentRequest(
          { action: 'ASSIGN', targetUserId: input.userId, roleCode: input.role, assignmentId: null, requestedBy: actor.id },
          input.reason ?? null,
          ROLE_REQUEST_TTL,
        );
        const approval = (await this.approvals.open(repos, {
          subjectType: 'ROLE_ASSIGNMENT',
          subjectId: requestId,
          subjectModule: 'ACC',
          organizationId: null,
          requestedBy: actor.id,
          reason: input.reason ?? null,
          summary: { title: `Cấp ${input.role}`, action: 'ASSIGN', targetUserId: input.userId, roleCode: input.role },
        }))!;
        await repos.audit.record(roleAudit('role.assign.requested', actor.id, input.userId, { role: input.role, requestId }));
        return { accepted: true as const, body: { requestId, approvalRequestId: approval.id, status: 'PENDING_APPROVAL' as const } };
      });
    }

    if (scope.type === 'ORGANIZATION' && (await this.deps.uow.repos.organizations.memberStatus(scope.id, input.userId)) !== 'ACTIVE') {
      throw scopeViolation('User chưa là thành viên hoạt động của tổ chức (mời qua API-ACC-028)');
    }
    return this.deps.uow.transaction(async (repos) => {
      const a = await repos.roles.assign({
        userId: input.userId,
        roleCode: input.role,
        scopeType: input.scopeType,
        scopeId: input.scopeType === 'PLATFORM' ? null : input.scopeId!,
        grantedBy: actor.id,
        expiresAt: input.expiresAt,
      });
      if (!a) throw exists();
      await publishRole(repos, 'assigned', actor.id, a);
      await repos.audit.record(roleAudit('role.assign', actor.id, input.userId, { role: input.role, assignmentId: a.id }));
      return { accepted: false as const, body: { assignmentId: a.id, status: 'ACTIVE' as const } };
    });
  }

  /** API-ACC-033 (BR-ACC-020, 022, 025). */
  async revoke(actor: Actor, assignmentId: string, reason?: string) {
    const a = await this.deps.uow.repos.roles.getAssignment(assignmentId);
    if (!a || a.status !== 'ACTIVE') throw new DomainError('ACC_NOT_FOUND', 404, 'Không tìm thấy role assignment');
    if (a.userId === actor.id) throw selfEscalation();
    await this.authorizeFor(actor, a.roleCode, a.scopeType, a.scopeId, 'revoke');

    if (PRIVILEGED_ROLES.includes(a.roleCode)) {
      return this.deps.uow.transaction(async (repos) => {
        const requestId = await repos.roles.createAssignmentRequest(
          { action: 'REVOKE', targetUserId: a.userId, roleCode: a.roleCode, assignmentId: a.id, requestedBy: actor.id },
          reason ?? null,
          ROLE_REQUEST_TTL,
        );
        const approval = (await this.approvals.open(repos, {
          subjectType: 'ROLE_ASSIGNMENT',
          subjectId: requestId,
          subjectModule: 'ACC',
          organizationId: null,
          requestedBy: actor.id,
          reason: reason ?? null,
          summary: { title: `Thu hồi ${a.roleCode}`, action: 'REVOKE', targetUserId: a.userId, roleCode: a.roleCode },
        }))!;
        await repos.audit.record(roleAudit('role.revoke.requested', actor.id, a.userId, { role: a.roleCode, requestId }));
        return { requestId, approvalRequestId: approval.id, status: 'PENDING_APPROVAL' as const };
      });
    }

    await this.deps.uow.transaction(async (repos) => {
      if (a.roleCode === 'ORGANIZER' && a.scopeId) await this.assertKeepsOrganizer(repos, a);
      if (!(await repos.roles.revoke(a.id, actor.id, reason ?? null))) throw new DomainError('ACC_NOT_FOUND', 404, 'Không tìm thấy role assignment');
      await publishRole(repos, 'revoked', actor.id, a);
      await repos.audit.record(roleAudit('role.revoke', actor.id, a.userId, { role: a.roleCode, assignmentId: a.id }));
    });
    return null;
  }

  /** API-ACC-067. */
  listRoles(includePermissions: boolean) {
    return this.deps.uow.repos.roles.listRoles(includePermissions);
  }

  /** API-ACC-062 (BR-ACC-045): không thu hồi hồi tố phiên đang có. */
  setSessionPolicy(actor: Actor, roleCode: string, input: { maxActiveSessions: number; onLimit: 'REVOKE_OLDEST' | 'DENY_NEW' }) {
    return this.deps.uow.transaction(async (repos) => {
      const saved = await repos.roles.setSessionPolicy(roleCode, input.maxActiveSessions, input.onLimit);
      if (!saved) throw new DomainError('ACC_NOT_FOUND', 404, 'Không tìm thấy role');
      await repos.audit.record(accAudit('session_policy.update', actor.id, { resourceType: 'role', metadata: { roleCode, ...input } }));
      return saved;
    });
  }

  /**
   * API-ACC-043 (BR-ACC-031): ghi grant có hạn ≤ 60 phút, cảnh báo mọi SA khác, job tự kết thúc.
   * shortcut: chưa gắn cờ `breakGlass=true` vào từng audit trong thời gian grant; nối khi có middleware audit chung.
   */
  activateBreakGlass(actor: Actor, input: { reason: string; durationMinutes: number }) {
    return this.deps.uow.transaction(async (repos) => {
      // Grant đã quá hạn nhưng job chưa kịp đóng thì đóng luôn, không chặn lần kích hoạt mới.
      await endDue(repos, actor.id);
      const grant = await repos.roles.activateBreakGlass(actor.id, input.reason, input.durationMinutes);
      if (!grant) throw new DomainError('ACC_BREAK_GLASS_ACTIVE', 409, 'Đang có break-glass chưa kết thúc');
      for (const to of await repos.roles.superAdminEmails(actor.id)) {
        await repos.mail.enqueue({
          to,
          subject: 'Cảnh báo: Super Admin vừa kích hoạt break-glass',
          text: `Một Super Admin kích hoạt break-glass tới ${grant.endsAt.toISOString()}. Lý do: ${input.reason}. Hãy hậu kiểm nhật ký audit.`,
        });
      }
      await repos.events.publish({
        eventType: 'identity.break_glass.activated',
        aggregateType: 'break_glass_grant',
        aggregateId: grant.id,
        aggregateVersion: 1,
        actor: { type: 'USER', userId: actor.id },
        payload: { grantId: grant.id, userId: actor.id, endsAt: grant.endsAt.toISOString() },
      });
      await repos.audit.record(
        accAudit('break_glass.activate', actor.id, { resourceType: 'break_glass_grant', resourceId: grant.id, reason: input.reason }),
      );
      return { grantId: grant.id, endsAt: grant.endsAt };
    });
  }

  /** Job: kết thúc grant quá hạn. */
  endDueBreakGlass() {
    return this.deps.uow.transaction((repos) => endDue(repos));
  }

  /** API-ACC-068. */
  listPermissions(q: { module?: string; q?: string }) {
    return this.deps.uow.repos.roles.listPermissions(q);
  }

  /**
   * API-ACC-069 (BR-ACC-049): thay đổi chờ SUPER_ADMIN khác duyệt (ROLE_PERMISSION_CHANGE).
   * shortcut: chưa mã hóa danh sách SOD-01..07; chỉ chặn gỡ quyền người duyệt của policy ACTIVE.
   */
  async requestPermissionChange(actor: Actor, input: { roleCode: string; add: string[]; remove: string[]; reason: string }) {
    const { roles, approvals } = this.deps.uow.repos;
    if (!(await roles.listRoles(false)).some((r) => r.code === input.roleCode)) throw invalid(`Role ${input.roleCode} không tồn tại`);
    if (!input.add.length && !input.remove.length) throw invalid('Cần ít nhất một permission để thêm hoặc gỡ');
    if (input.add.some((p) => input.remove.includes(p))) throw invalid('Một permission không thể vừa thêm vừa gỡ');
    const unknown = await roles.unknownPermissions([...input.add, ...input.remove]);
    if (unknown.length) throw invalid(`Permission không tồn tại: ${unknown.join(', ')}`);
    const current = await roles.rolePermissions(input.roleCode);
    const noop = [...input.add.filter((p) => current.includes(p)), ...input.remove.filter((p) => !current.includes(p))];
    if (noop.length) throw invalid(`Không thay đổi gì với: ${noop.join(', ')}`);
    const required = (await approvals.approverPermissions()).filter((p) => input.remove.includes(p));
    if (required.length) {
      throw new DomainError('ACC_PERMISSION_REQUIRED_BY_SOD', 409, `Permission đang dùng cho bước phê duyệt: ${required.join(', ')}`);
    }
    return this.deps.uow.transaction(async (repos) => {
      const changeId = await repos.roles.createPermissionChange(
        { roleCode: input.roleCode, add: input.add, remove: input.remove },
        input.reason,
        actor.id,
      );
      if (!changeId) throw new DomainError('ACC_APPROVAL_ALREADY_PENDING', 409, 'Role này đã có thay đổi đang chờ duyệt');
      const approval = (await this.approvals.open(repos, {
        subjectType: 'ROLE_PERMISSION_CHANGE',
        subjectId: changeId,
        subjectModule: 'ACC',
        organizationId: null,
        requestedBy: actor.id,
        reason: input.reason,
        summary: { title: `Đổi quyền ${input.roleCode}`, roleCode: input.roleCode, add: input.add, remove: input.remove },
      }))!;
      await repos.audit.record(
        accAudit('role_permission.change_requested', actor.id, { resourceType: 'role', resourceId: input.roleCode, metadata: { changeId } }),
      );
      return { changeId, approvalRequestId: approval.id };
    });
  }

  /**
   * BR-ACC-023/024: role đặc quyền cần `role_assignment.request.privileged`, role nền tảng khác `role_assignment.manage.platform`,
   * role tổ chức `role_assignment.manage.organization` trên chính tổ chức đó.
   */
  private async authorizeFor(actor: Actor, role: string, scopeType: string, scopeId: string | null, action: 'assign' | 'revoke'): Promise<Scope> {
    let permission: string;
    let scope: Scope;
    if (PRIVILEGED_ROLES.includes(role) || (PLATFORM_ROLES.includes(role) && scopeType === 'PLATFORM')) {
      if (scopeType !== 'PLATFORM') throw scopeViolation(`${role} chỉ gán ở scope PLATFORM`);
      permission = PRIVILEGED_ROLES.includes(role) ? 'role_assignment.request.privileged' : 'role_assignment.manage.platform';
      scope = { type: 'PLATFORM' };
    } else if (ORGANIZATION_ROLES.includes(role) && scopeType === 'ORGANIZATION' && scopeId) {
      if (role === 'STAFF') throw scopeViolation('STAFF chỉ gán ở scope sự kiện/suất diễn');
      permission = 'role_assignment.manage.organization';
      scope = { type: 'ORGANIZATION', id: scopeId };
    } else if (action === 'revoke' && role === 'CUSTOMER') {
      throw scopeViolation('Không thu hồi role CUSTOMER');
    } else {
      // shortcut: scope VENUE/EVENT/PERFORMANCE chờ bảng VEN/EVT (kế thừa scope tổ chức → venue/sự kiện đang bị chặn).
      throw scopeViolation(`Không gán được ${role} ở scope ${scopeType}`);
    }
    const decision = await this.authentication.authorize(actor, permission, scope);
    if (decision === 'NOT_FOUND') throw new DomainError('ACC_NOT_FOUND', 404, 'Không tìm thấy');
    if (decision === 'FORBIDDEN') throw new DomainError('GEN_FORBIDDEN', 403, 'Bạn không có quyền thực hiện thao tác này');
    return scope;
  }

  private async assertKeepsOrganizer(repos: IdentityRepositories, a: Assignment) {
    const org = await repos.organizations.getForUpdate(a.scopeId!);
    if (org?.ownerUserId === a.userId) {
      throw new DomainError('ACC_OWNER_ACTION_FORBIDDEN', 403, 'Không thu hồi ORGANIZER của chủ sở hữu tổ chức');
    }
    if (org?.status === 'ACTIVE' && (await repos.organizations.countActiveOrganizers(org.id, a.userId)) === 0) {
      throw new DomainError('ACC_LAST_ORGANIZER', 409, 'Tổ chức phải còn ít nhất một Organizer hoạt động');
    }
  }
}

/** Đóng grant break-glass quá hạn (mọi user hoặc một user) và audit từng grant. */
async function endDue(repos: IdentityRepositories, userId?: string) {
  const ended = await repos.roles.endDueBreakGlass(userId);
  for (const g of ended) {
    await repos.audit.record(
      accAudit('break_glass.end', g.userId, { actor: { type: 'SYSTEM' }, resourceType: 'break_glass_grant', resourceId: g.id }),
    );
  }
  return ended.length;
}

const exists = () => new DomainError('ACC_ASSIGNMENT_EXISTS', 409, 'User đã có role này ở scope này');

const roleAudit = (action: string, actorId: string, targetId: string, metadata: Record<string, unknown>) =>
  accAudit(action, actorId, { resourceId: targetId, metadata });

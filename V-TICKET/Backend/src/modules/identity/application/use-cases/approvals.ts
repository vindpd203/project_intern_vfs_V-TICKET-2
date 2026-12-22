import { DomainError } from '../../../../shared/domain/domain-error';
import { POLICY } from '../../domain/identity-policy';
import { PRIVILEGED_ROLES, type User } from '../../domain/user';
import { accAudit } from '../acc-audit';
import type {
  ApprovalPolicy,
  ApprovalRequest,
  ApprovalStatus,
  ApprovalSubjectPort,
  ApprovalView,
  IdentityDeps,
  IdentityRepositories,
  NewApproval,
  PolicyChange,
} from '../ports';
import { sha256 } from '../secure-token';
import type { AuthenticationUseCases } from './authentication';
import { decodeCursor, keysetPage } from './history';
import { requireStepUp } from './otp';

const notFound = () => new DomainError('ACC_NOT_FOUND', 404, 'Không tìm thấy yêu cầu phê duyệt');
const notPending = () => new DomainError('ACC_APPROVAL_NOT_PENDING', 409, 'Yêu cầu không còn chờ duyệt');
const forbidden = (code: string, message: string) => new DomainError(code, 403, message);

/** Policy cần step-up khi quyết định (RO 174..176). */
const STEP_UP_SUBJECTS = new Set(['ROLE_ASSIGNMENT', 'ROLE_PERMISSION_CHANGE']);
const PRIVILEGED_APPROVAL = 'role_assignment.approve.privileged'; // PERM-ACC-024

export interface DecisionInput {
  level: number;
  decision: 'APPROVE' | 'REJECT';
  reason?: string;
  stepUpToken?: string;
}

type Actor = Pick<User, 'id' | 'status'>;

export interface ApprovalSubmission {
  subjectType: string;
  subjectId: string;
  reason?: string;
}

export interface PolicyInput {
  levelCount: number;
  level1ApproverPermission: string;
  level2ApproverPermission?: string;
  twoLevelThresholdVnd?: number;
  ttlHours: number;
  stepUpToken: string;
}

const policyNotFound = (subjectType: string) =>
  new DomainError('ACC_APPROVAL_POLICY_NOT_FOUND', 422, `Chưa có policy phê duyệt cho ${subjectType}`);

/** BR-ACC-054: policy 1 cấp lên 2 cấp khi số tiền ≥ ngưỡng. */
const levelsOf = (p: ApprovalPolicy, amountVnd?: number | null) =>
  p.levelCount === 2 || (p.twoLevelThresholdVnd !== null && (amountVnd ?? 0) >= p.twoLevelThresholdVnd)
    ? [p.level1Permission, p.level2Permission!]
    : [p.level1Permission];

/** FEAT-ACC-028/029: engine phê duyệt một hoặc hai cấp (BR-ACC-052..056). */
export class ApprovalUseCases {
  /** Registry `ApprovalSubjectPort` của module khác (BR-ACC-052); đối tượng của ACC xử lý trực tiếp trong `applySubject`. */
  private readonly subjects = new Map<string, ApprovalSubjectPort>();

  constructor(
    private readonly deps: IdentityDeps,
    private readonly authentication: AuthenticationUseCases,
  ) {}

  register(port: ApprovalSubjectPort) {
    this.subjects.set(port.subjectType, port);
  }

  /** Tạo request trong transaction của module sở hữu đối tượng (BR-ACC-052). `ifAbsent`: đã có request PENDING thì bỏ qua. */
  async open(repos: IdentityRepositories, a: NewApproval, ifAbsent = false): Promise<{ id: string; expiresAt: Date; levelCount: number } | null> {
    const policy = await repos.approvals.activePolicy(a.subjectType);
    if (!policy) throw policyNotFound(a.subjectType);
    const levels = levelsOf(policy, a.amountVnd);
    const created = await repos.approvals.create(a, policy, levels);
    if (!created) {
      if (ifAbsent) return null;
      throw new DomainError('ACC_APPROVAL_ALREADY_PENDING', 409, 'Đối tượng đã có yêu cầu đang chờ duyệt');
    }
    await repos.events.publish({
      eventType: 'identity.approval.requested',
      aggregateType: 'approval_request',
      aggregateId: created.id,
      aggregateVersion: 1,
      actor: { type: 'USER', userId: a.requestedBy },
      payload: {
        approvalRequestId: created.id,
        subjectType: a.subjectType,
        subjectId: a.subjectId,
        subjectModule: a.subjectModule,
        organizationId: a.organizationId,
        levelCount: levels.length,
        currentLevel: 1,
        requestedBy: a.requestedBy,
        expiresAt: created.expiresAt.toISOString(),
      },
    });
    return { ...created, levelCount: levels.length };
  }

  /** API-ACC-074: đối tượng của module khác qua `ApprovalSubjectPort`, idempotent theo `Idempotency-Key`. */
  submit(user: Actor, input: ApprovalSubmission, idempotencyKey: string) {
    const hash = sha256(JSON.stringify([input.subjectType, input.subjectId, input.reason ?? null])).toString('hex');
    const body = (r: { id: string; levelCount: number; expiresAt: Date }) => ({
      approvalRequestId: r.id,
      status: 'PENDING' as const,
      levelCount: r.levelCount,
      expiresAt: r.expiresAt,
    });
    return this.deps.uow.transaction(async (repos) => {
      const replay = await repos.approvals.byIdempotencyKey(user.id, idempotencyKey);
      if (replay) {
        if (replay.hash !== hash) {
          throw new DomainError('GEN_IDEMPOTENCY_KEY_REUSED', 422, 'Idempotency-Key đã dùng cho yêu cầu khác');
        }
        return body(replay.request);
      }
      const port = this.subjects.get(input.subjectType);
      if (!port) throw policyNotFound(input.subjectType);
      // Kiểm quyền trước khi đọc trạng thái/khóa đối tượng: ngoài scope luôn 404, không lộ đối tượng tồn tại hay đang ở trạng thái nào.
      const subjectNotFound = () => new DomainError('ACC_NOT_FOUND', 404, 'Không tìm thấy đối tượng');
      const located = await port.locate(repos.tx, input.subjectId);
      if (!located) throw subjectNotFound();
      const scope = located.organizationId ? { type: 'ORGANIZATION' as const, id: located.organizationId } : { type: 'PLATFORM' as const };
      if ((await this.authentication.authorize(user, 'approval.request', scope)) !== 'ALLOW') throw subjectNotFound();
      const snap = await port.submit(repos.tx, input.subjectId, user.id);
      if (snap === 'NOT_FOUND') throw subjectNotFound();
      if (snap === 'INVALID_STATE') {
        throw new DomainError('ACC_APPROVAL_SUBJECT_INVALID_STATE', 409, 'Đối tượng không ở trạng thái gửi duyệt được');
      }
      // shortcut: hai lần gọi đồng thời cùng key → lần sau vướng UNIQUE (500/409) thay vì trả lại body; đủ cho luồng tuần tự.
      const created = (await this.open(repos, {
        subjectType: input.subjectType,
        subjectId: input.subjectId,
        subjectModule: port.module,
        organizationId: snap.organizationId,
        requestedBy: user.id,
        reason: input.reason ?? null,
        summary: { title: snap.title, ...snap.summary },
        subjectVersion: snap.subjectVersion,
        amountVnd: snap.amountVnd,
        idempotency: { key: idempotencyKey, hash },
      }))!;
      await repos.audit.record(
        accAudit('approval.request', user.id, {
          resourceType: 'approval_request',
          resourceId: created.id,
          reason: input.reason,
          metadata: { subjectType: input.subjectType, subjectId: input.subjectId },
        }),
      );
      return body(created);
    });
  }

  /** Module sở hữu đổi đối tượng (phiên bản mới) → hủy request PENDING trong transaction của nó (TC-ACC-097). */
  async cancelForSubject(repos: IdentityRepositories, subjectType: string, subjectId: string, actorId: string, reason: string) {
    const request = await repos.approvals.pendingFor(subjectType, subjectId);
    if (!request) return false;
    await this.close(repos, actorId, request, 'CANCELLED', reason);
    return true;
  }

  /** Job: request PENDING quá hạn → EXPIRED + outbox (BR-ACC-055). */
  async expireDue(limit = 100) {
    return this.deps.uow.transaction(async (repos) => {
      const due = await repos.approvals.dueForExpiry(limit);
      for (const request of due) await this.close(repos, request.requestedBy, request, 'EXPIRED');
      return due.length;
    });
  }

  /** API-ACC-079. */
  policies() {
    return this.deps.uow.repos.approvals.policies();
  }

  /** API-ACC-080 (BR-ACC-054): tạo phiên bản mới; request PENDING giữ phiên bản cũ. */
  updatePolicy(user: Actor, subjectType: string, expectedVersion: number, input: PolicyInput) {
    return this.deps.uow.transaction(async (repos) => {
      const current = await repos.approvals.activePolicy(subjectType);
      if (!current) throw new DomainError('ACC_NOT_FOUND', 404, 'Không tìm thấy policy');
      if (current.version !== expectedVersion) {
        throw new DomainError('ACC_VERSION_CONFLICT', 409, 'Policy đã được thay đổi, tải lại rồi thử lại');
      }
      const change: PolicyChange = {
        levelCount: input.levelCount,
        level1Permission: input.level1ApproverPermission,
        level2Permission: input.level2ApproverPermission ?? null,
        twoLevelThresholdVnd: input.twoLevelThresholdVnd ?? null,
        ttlHours: input.ttlHours,
      };
      const invalid = (message: string) => new DomainError('ACC_APPROVAL_POLICY_INVALID', 422, message);
      if (
        subjectType === 'ROLE_ASSIGNMENT' &&
        (change.levelCount !== 1 || change.level1Permission !== PRIVILEGED_APPROVAL || change.twoLevelThresholdVnd !== null)
      ) {
        throw invalid('ROLE_ASSIGNMENT cần đúng một cấp duyệt với quyền PERM-ACC-024');
      }
      if (current.highRisk && change.levelCount !== 2) throw invalid('Loại rủi ro cao không được hạ xuống một cấp');
      if (change.levelCount === 2 && !change.level2Permission) throw invalid('Policy hai cấp cần quyền người duyệt cấp 2');
      if (change.twoLevelThresholdVnd !== null && (change.levelCount !== 1 || !change.level2Permission)) {
        throw invalid('Ngưỡng hai cấp chỉ dùng cho policy một cấp có quyền người duyệt cấp 2');
      }
      if (change.levelCount === 1 && change.twoLevelThresholdVnd === null && change.level2Permission) {
        throw invalid('Policy một cấp không có ngưỡng thì không có cấp 2');
      }
      if (change.level1Permission === change.level2Permission) throw invalid('Hai cấp phải khác quyền người duyệt');
      const approvers = [change.level1Permission, ...(change.level2Permission ? [change.level2Permission] : [])];
      if ((await repos.roles.unknownPermissions(approvers)).length) throw invalid('Quyền người duyệt không tồn tại');
      await requireStepUp(repos, user.id, input.stepUpToken);
      const saved = await repos.approvals.replacePolicy(current, change, user.id);
      if (!saved) throw new DomainError('ACC_VERSION_CONFLICT', 409, 'Policy đã được thay đổi, tải lại rồi thử lại');
      await repos.audit.record(
        accAudit('approval_policy.update', user.id, {
          resourceType: 'approval_policy',
          metadata: { subjectType, fromVersion: current.version, toVersion: saved.version, ...change },
        }),
      );
      return saved;
    });
  }

  /** API-ACC-075. Quyền người duyệt: `code` (PLATFORM) hoặc `orgId:code` (ORGANIZATION) khớp bước hiện tại. */
  async list(user: Actor, q: { view: ApprovalView; status?: ApprovalStatus; subjectType?: string; cursor?: string; limit: number }) {
    const { users, approvals } = this.deps.uow.repos;
    const held = (await users.listPermissions(user.id))
      .filter((p) => p.scopeType === 'PLATFORM' || p.scopeType === 'ORGANIZATION')
      .map((p) => (p.scopeType === 'PLATFORM' ? p.code : `${p.scopeId}:${p.code}`));
    const [rows, pendingCount] = await Promise.all([
      approvals.list(q.view, user.id, held, { ...q, after: q.cursor ? decodeCursor(q.cursor) : undefined }),
      approvals.countToDecide(user.id, held),
    ]);
    const { items, nextCursor } = keysetPage(rows, q.limit);
    return { items: items.map(view), nextCursor, pendingCount };
  }

  /** API-ACC-076: người yêu cầu, người đã quyết định hoặc người có quyền duyệt bước hiện tại; còn lại 404. */
  async get(user: Actor, id: string) {
    const { approvals } = this.deps.uow.repos;
    const request = await approvals.get(id);
    if (!request) throw notFound();
    const steps = await approvals.steps(id);
    if (!(await this.canSee(user, request, steps))) throw notFound();
    return { request: view(request), summary: request.summary, steps, policyVersion: request.policyVersion };
  }

  /** API-ACC-077 (BR-ACC-053): áp dụng đối tượng của ACC trong cùng transaction (BR-ACC-056). */
  async decide(user: Actor, id: string, input: DecisionInput) {
    const outcome = await this.deps.uow.transaction(async (repos) => {
      const request = await repos.approvals.get(id, true);
      if (!request) throw notFound();
      const steps = await repos.approvals.steps(id);
      if (!(await this.canSee(user, request, steps))) throw notFound();
      if (request.status !== 'PENDING') throw notPending();
      if (request.expired) {
        // Hết hạn: ghi EXPIRED rồi mới báo lỗi (commit trước khi ném).
        await this.close(repos, user.id, request, 'EXPIRED');
        return 'expired' as const;
      }
      if (input.level !== request.currentLevel) {
        throw new DomainError('ACC_VALIDATION_FAILED', 422, `Bước đang chờ là cấp ${request.currentLevel}`);
      }
      if (request.requestedBy === user.id) throw forbidden('ACC_APPROVAL_SELF_DECISION', 'Không được tự duyệt yêu cầu của mình');
      if (steps.some((s) => s.decidedBy === user.id)) {
        throw forbidden('ACC_APPROVAL_DUPLICATE_APPROVER', 'Một người chỉ quyết định một bước của cùng yêu cầu');
      }
      const step = steps[input.level - 1];
      if ((await this.authentication.authorize(user, step.approverPermission, scopeOf(request))) !== 'ALLOW') {
        throw forbidden('ACC_APPROVAL_LEVEL_NOT_AUTHORIZED', 'Không có quyền duyệt bước này');
      }
      // SOD-03 mở rộng (BR-ACC-053 (4)): Admin/Super Admin là thành viên tổ chức của đối tượng không được duyệt.
      if (
        request.organizationId &&
        (await repos.users.getUser(user.id))?.roles.some((r) => PRIVILEGED_ROLES.includes(r)) &&
        (await repos.organizations.isMember(request.organizationId, user.id))
      ) {
        throw forbidden('ACC_CONFLICT_OF_INTEREST', 'Thành viên tổ chức không được duyệt yêu cầu của tổ chức đó');
      }
      if (request.subjectType === 'ROLE_ASSIGNMENT') {
        // BR-ACC-024 áp dụng cả cho bước đã tạo từ phiên bản policy cũ.
        if (
          request.levelCount !== 1 ||
          step.approverPermission !== PRIVILEGED_APPROVAL ||
          !(await repos.roles.findPlatform(user.id, 'SUPER_ADMIN'))
        ) {
          throw forbidden('ACC_APPROVAL_LEVEL_NOT_AUTHORIZED', 'Chỉ Super Admin có quyền PERM-ACC-024 được duyệt');
        }
        const r = await repos.roles.getAssignmentRequest(request.subjectId);
        if (r?.targetUserId === user.id) throw forbidden('ACC_APPROVAL_SELF_DECISION', 'Không được duyệt role cho chính mình');
      }
      if (input.decision === 'REJECT' && (input.reason?.trim().length ?? 0) < 10) {
        throw new DomainError('ACC_VALIDATION_FAILED', 422, 'Từ chối cần lý do ít nhất 10 ký tự');
      }
      if (STEP_UP_SUBJECTS.has(request.subjectType)) await requireStepUp(repos, user.id, input.stepUpToken);

      const decision = input.decision === 'APPROVE' ? 'APPROVED' : 'REJECTED';
      await repos.approvals.decideStep(id, input.level, user.id, decision, input.reason ?? null);
      if (decision === 'APPROVED' && request.currentLevel < request.levelCount) {
        const version = await repos.approvals.advance(id);
        await repos.events.publish({
          eventType: 'identity.approval.step_approved',
          aggregateType: 'approval_request',
          aggregateId: id,
          aggregateVersion: version,
          actor: { type: 'USER', userId: user.id },
          payload: { approvalRequestId: id, subjectType: request.subjectType, subjectId: request.subjectId, level: input.level, approvedBy: user.id },
        });
        await repos.audit.record(
          accAudit('approval.approve', user.id, {
            resourceType: 'approval_request',
            resourceId: id,
            reason: input.reason,
            metadata: { subjectType: request.subjectType, subjectId: request.subjectId, level: input.level },
          }),
        );
        return { status: 'PENDING' as const, currentLevel: request.currentLevel + 1, steps: await repos.approvals.steps(id) };
      }
      const version = await repos.approvals.finish(id, decision);
      await this.applySubject(repos, user.id, request, decision, input.reason ?? null);
      const decidedAt = new Date().toISOString();
      await repos.events.publish({
        eventType: decision === 'APPROVED' ? 'identity.approval.approved' : 'identity.approval.rejected',
        aggregateType: 'approval_request',
        aggregateId: id,
        aggregateVersion: version,
        actor: { type: 'USER', userId: user.id },
        payload:
          decision === 'APPROVED'
            ? {
                approvalRequestId: id,
                subjectType: request.subjectType,
                subjectId: request.subjectId,
                subjectVersion: request.subjectVersion,
                approvedBy: [...steps.flatMap((s) => (s.decidedBy ? [s.decidedBy] : [])), user.id],
                decidedAt,
              }
            : { approvalRequestId: id, subjectType: request.subjectType, subjectId: request.subjectId, rejectedBy: user.id, level: input.level, reason: input.reason, decidedAt },
      });
      await repos.audit.record(
        accAudit(`approval.${input.decision.toLowerCase()}`, user.id, {
          resourceType: 'approval_request',
          resourceId: id,
          reason: input.reason,
          metadata: { subjectType: request.subjectType, subjectId: request.subjectId },
        }),
      );
      return { status: decision as ApprovalStatus, currentLevel: request.currentLevel, steps: await repos.approvals.steps(id) };
    });
    if (outcome === 'expired') throw new DomainError('ACC_APPROVAL_EXPIRED', 410, 'Yêu cầu phê duyệt đã hết hạn');
    return outcome;
  }

  /** API-ACC-078: chỉ người yêu cầu. */
  cancel(user: Actor, id: string, reason?: string) {
    return this.deps.uow.transaction(async (repos) => {
      const request = await repos.approvals.get(id, true);
      if (!request || request.requestedBy !== user.id) throw notFound();
      if (request.status !== 'PENDING') throw notPending();
      await this.close(repos, user.id, request, 'CANCELLED', reason);
      return { status: 'CANCELLED' as const };
    });
  }

  private async close(repos: IdentityRepositories, actorId: string, request: ApprovalRequest, status: 'CANCELLED' | 'EXPIRED', reason?: string) {
    const version = await repos.approvals.finish(request.id, status);
    if (request.subjectType === 'ROLE_ASSIGNMENT') await repos.roles.setAssignmentRequestStatus(request.subjectId, status, null);
    if (request.subjectType === 'ROLE_PERMISSION_CHANGE') await repos.roles.setPermissionChangeStatus(request.subjectId, status);
    // ORGANIZATION_VERIFICATION: tổ chức giữ PENDING_VERIFICATION; Organizer sửa hồ sơ (API-ACC-024) để gửi lại.
    await repos.events.publish({
      eventType: `identity.approval.${status.toLowerCase()}`,
      aggregateType: 'approval_request',
      aggregateId: request.id,
      aggregateVersion: version,
      actor: status === 'EXPIRED' ? { type: 'SYSTEM' } : { type: 'USER', userId: actorId },
      payload: { approvalRequestId: request.id, subjectType: request.subjectType, subjectId: request.subjectId },
    });
    await repos.audit.record(
      accAudit(`approval.${status.toLowerCase()}`, actorId, {
        resourceType: 'approval_request',
        resourceId: request.id,
        reason,
        ...(status === 'EXPIRED' && { actor: { type: 'SYSTEM' as const } }),
      }),
    );
  }

  /** BR-ACC-056 Exception: đối tượng của ACC đổi trạng thái ngay trong transaction quyết định. */
  private async applySubject(
    repos: IdentityRepositories,
    actorId: string,
    request: ApprovalRequest,
    decision: 'APPROVED' | 'REJECTED',
    reason: string | null,
  ) {
    const approved = decision === 'APPROVED';
    switch (request.subjectType) {
      case 'ORGANIZATION_VERIFICATION': {
        const org = (await repos.organizations.getForUpdate(request.subjectId))!;
        if (!approved) {
          await repos.organizations.setStatus(org.id, 'REJECTED', reason);
          return;
        }
        if (await repos.organizations.taxCodeTaken(org.taxCode, org.id)) {
          throw new DomainError('ACC_ORGANIZATION_DUPLICATE', 409, 'Mã số thuế đã thuộc tổ chức khác đang hoạt động');
        }
        const version = await repos.organizations.setStatus(org.id, 'ACTIVE', null, request.id);
        await repos.events.publish({
          eventType: 'identity.organization.verified',
          aggregateType: 'organization',
          aggregateId: org.id,
          aggregateVersion: version,
          actor: { type: 'USER', userId: actorId },
          payload: { organizationId: org.id, approvalRequestId: request.id, verifiedAt: new Date().toISOString() },
        });
        return;
      }
      case 'ROLE_ASSIGNMENT': {
        const r = (await repos.roles.getAssignmentRequest(request.subjectId))!;
        if (approved && r.action === 'ASSIGN') {
          const a = await repos.roles.assign({
            userId: r.targetUserId,
            roleCode: r.roleCode,
            scopeType: 'PLATFORM',
            scopeId: null,
            grantedBy: actorId,
            requestId: r.id,
          });
          if (a) await publishRole(repos, 'assigned', actorId, a);
        }
        if (approved && r.action === 'REVOKE' && r.assignmentId) {
          if (r.roleCode === 'SUPER_ADMIN') {
            // Khóa mọi SUPER_ADMIN (cùng thứ tự với lockIn) trước khi đếm để hai lần thu hồi đồng thời không còn lại < 2.
            const active = await repos.users.lockSuperAdmins();
            const targetActive = (await repos.users.getUser(r.targetUserId))?.status === 'ACTIVE';
            if (targetActive && active - 1 < POLICY.minSuperAdmins) {
              throw new DomainError('ACC_MIN_SUPER_ADMIN', 409, `Phải còn ít nhất ${POLICY.minSuperAdmins} Super Admin hoạt động`);
            }
          }
          const a = await repos.roles.getAssignment(r.assignmentId);
          if (a && (await repos.roles.revoke(a.id, actorId, request.reason))) await publishRole(repos, 'revoked', actorId, a);
        }
        await repos.roles.setAssignmentRequestStatus(r.id, decision, actorId, request.id);
        return;
      }
      case 'ROLE_PERMISSION_CHANGE': {
        const c = (await repos.roles.getPermissionChange(request.subjectId))!;
        if (approved) {
          await repos.roles.applyPermissionChange(c);
          await repos.events.publish({
            eventType: 'identity.role_permission.changed',
            aggregateType: 'role_permission_change',
            aggregateId: c.id,
            aggregateVersion: 1,
            actor: { type: 'USER', userId: actorId },
            payload: { changeId: c.id, roleCode: c.roleCode, add: c.add, remove: c.remove },
          });
        }
        await repos.roles.setPermissionChangeStatus(c.id, approved ? 'APPLIED' : 'REJECTED', request.id);
        return;
      }
    }
  }

  private async canSee(user: Actor, request: ApprovalRequest, steps: { approverPermission: string; decidedBy: string | null }[]) {
    if (request.requestedBy === user.id || steps.some((s) => s.decidedBy === user.id)) return true;
    const current = steps[request.currentLevel - 1];
    return (await this.authentication.authorize(user, current.approverPermission, scopeOf(request))) === 'ALLOW';
  }
}

/** Scope kiểm quyền người duyệt: tổ chức của đối tượng, không có thì PLATFORM (role nền tảng phủ mọi tổ chức). */
const scopeOf = (r: ApprovalRequest) =>
  r.organizationId ? { type: 'ORGANIZATION' as const, id: r.organizationId } : { type: 'PLATFORM' as const };

const view = (r: ApprovalRequest) => ({
  id: r.id,
  subjectType: r.subjectType,
  subjectId: r.subjectId,
  title: r.summary.title ?? r.subjectType,
  requestedBy: r.requestedBy,
  currentLevel: r.currentLevel,
  levelCount: r.levelCount,
  status: r.status === 'PENDING' && r.expired ? 'EXPIRED' : r.status,
  expiresAt: r.expiresAt,
});

/** identity.role.assigned (EV-003) / identity.role.revoked; version 1 = cấp, 2 = thu hồi. */
export function publishRole(
  repos: IdentityRepositories,
  kind: 'assigned' | 'revoked',
  actorId: string,
  a: { id: string; userId: string; roleCode: string; scopeType: string; scopeId: string | null; expiresAt?: Date | null },
) {
  return repos.events.publish({
    eventType: `identity.role.${kind}`,
    aggregateType: 'role_assignment',
    aggregateId: a.id,
    aggregateVersion: kind === 'assigned' ? 1 : 2,
    actor: { type: 'USER', userId: actorId },
    payload: {
      assignmentId: a.id,
      userId: a.userId,
      role: a.roleCode,
      scopeType: a.scopeType,
      scopeId: a.scopeId,
      ...(kind === 'assigned' && { expiresAt: a.expiresAt ?? null }),
    },
  });
}

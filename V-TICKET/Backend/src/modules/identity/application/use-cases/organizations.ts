import { DomainError } from '../../../../shared/domain/domain-error';
import { DAY, HOUR } from '../../domain/identity-policy';
import { normalizeEmail, type User } from '../../domain/user';
import { accAudit } from '../acc-audit';
import type { IdentityDeps, IdentityRepositories, MemberStatus, Organization, OrganizationProfile } from '../ports';
import { opaqueToken, sha256 } from '../secure-token';
import { publishRole, type ApprovalUseCases } from './approvals';
import { requireStepUp } from './otp';

/** BR-ACC-018 */
const MAX_PENDING_ORGANIZATIONS = 3;
/** BR-ACC-021 */
const INVITATION_TTL = 7 * DAY;
/** BR-ACC-046: `org.ownership_transfer_ttl_hours`. */
const TRANSFER_TTL = 72 * HOUR;
/** Role gán trong tổ chức (BR-ACC-023). */
export const ORGANIZATION_ROLES = ['ORGANIZER', 'VENUE_MANAGER', 'STAFF', 'ACCOUNTANT', 'ANALYST'];
/** BR-ACC-019: tài khoản giữ các role này ở PLATFORM không tạo/tham gia tổ chức. */
const PLATFORM_ONLY_ROLES = ['OPERATOR', 'ADMIN', 'SUPER_ADMIN', 'ACCOUNTANT', 'ANALYST'];

const notFound = () => new DomainError('ACC_NOT_FOUND', 404, 'Không tìm thấy');
const invalidState = (message: string) => new DomainError('ACC_INVALID_STATE_TRANSITION', 409, message);
const scopeViolation = (message: string) => new DomainError('ACC_SCOPE_VIOLATION', 403, message);
const lastOrganizer = () => new DomainError('ACC_LAST_ORGANIZER', 409, 'Tổ chức phải còn ít nhất một Organizer hoạt động');
const ownerForbidden = () => new DomainError('ACC_OWNER_ACTION_FORBIDDEN', 403, 'Không thao tác được trên chủ sở hữu tổ chức');
const LEGAL_FIELDS: (keyof OrganizationProfile)[] = ['legalName', 'taxCode', 'type'];

export const maskEmail = (email: string) => email.replace(/^(.)[^@]*@/, '$1***@');

export interface InvitationInput {
  email: string;
  role: string;
  scopeType: string;
  scopeId?: string;
}

/** FEAT-ACC-012 tổ chức (API-ACC-022..024, 026) và FEAT-ACC-013 thành viên (API-ACC-027..030, 066). */
export class OrganizationUseCases {
  constructor(
    private readonly deps: IdentityDeps,
    private readonly approvals: ApprovalUseCases,
  ) {}

  /** API-ACC-022: PENDING_VERIFICATION, người tạo là chủ sở hữu + ORGANIZER, mở yêu cầu ORGANIZATION_VERIFICATION. */
  async create(user: User, profile: OrganizationProfile) {
    await this.assertNotPlatformAccount(user.id);
    return this.deps.uow.transaction(async (repos) => {
      await repos.users.getUserForUpdate(user.id); // tuần tự hóa đếm giới hạn 3 tổ chức chờ duyệt
      if ((await repos.organizations.countPendingOwnedBy(user.id)) >= MAX_PENDING_ORGANIZATIONS) {
        throw new DomainError('ACC_PENDING_LIMIT', 409, `Tối đa ${MAX_PENDING_ORGANIZATIONS} tổ chức đang chờ duyệt`);
      }
      if (await repos.organizations.taxCodeTaken(profile.taxCode)) throw duplicate();
      const org = await repos.organizations.create(profile, user.id);
      await repos.organizations.addMember(org.id, user.id);
      const organizer = (await repos.roles.assign({
        userId: user.id,
        roleCode: 'ORGANIZER',
        scopeType: 'ORGANIZATION',
        scopeId: org.id,
        grantedBy: null,
      }))!;
      await repos.events.publish({
        eventType: 'identity.organization.created',
        aggregateType: 'organization',
        aggregateId: org.id,
        aggregateVersion: org.version,
        actor: { type: 'USER', userId: user.id },
        payload: { organizationId: org.id, type: org.type },
      });
      await publishRole(repos, 'assigned', user.id, organizer);
      await this.openVerification(repos, user.id, org);
      await repos.audit.record(orgAudit('organization.create', user.id, org.id));
      return { id: org.id, status: org.status };
    });
  }

  /** API-ACC-023 (scope đã kiểm ở route). */
  async get(orgId: string) {
    const org = await this.deps.uow.repos.organizations.get(orgId);
    if (!org) throw notFound();
    return org;
  }

  /** API-ACC-024: sửa thông tin pháp lý khi ACTIVE, hoặc sửa hồ sơ REJECTED → PENDING_VERIFICATION + yêu cầu duyệt mới. */
  update(user: User, orgId: string, patch: Partial<OrganizationProfile>, expectedVersion: number) {
    return this.deps.uow.transaction(async (repos) => {
      const org = await repos.organizations.getForUpdate(orgId);
      if (!org) throw notFound();
      if (org.status === 'SUSPENDED') throw invalidState('Tổ chức đang bị đình chỉ');
      const legalChanged = LEGAL_FIELDS.some((f) => patch[f] !== undefined && patch[f] !== org[f]);
      if (patch.taxCode && (await repos.organizations.taxCodeTaken(patch.taxCode, orgId))) throw duplicate();
      const resubmit = org.status === 'REJECTED' || (org.status === 'ACTIVE' && legalChanged);
      const updated = await repos.organizations.update(orgId, patch, expectedVersion, resubmit ? 'PENDING_VERIFICATION' : undefined);
      if (!updated) throw new DomainError('ACC_VERSION_CONFLICT', 409, 'Tổ chức đã bị sửa ở nơi khác, tải lại rồi thử lại');
      if (updated.status === 'PENDING_VERIFICATION') await this.openVerification(repos, user.id, updated, !resubmit);
      await repos.audit.record(orgAudit('organization.update', user.id, orgId, { fields: Object.keys(patch), resubmit }));
      return updated;
    });
  }

  /** API-ACC-026 (BR-ACC-033): người thao tác không được là thành viên tổ chức. */
  changeStatus(actorId: string, orgId: string, action: 'SUSPEND' | 'REACTIVATE', reason: string) {
    return this.deps.uow.transaction(async (repos) => {
      const org = await repos.organizations.getForUpdate(orgId);
      if (!org) throw notFound();
      if (await repos.organizations.isMember(orgId, actorId)) {
        throw new DomainError('ACC_CONFLICT_OF_INTEREST', 403, 'Thành viên tổ chức không được đình chỉ/mở lại tổ chức đó');
      }
      const [from, to] = action === 'SUSPEND' ? (['ACTIVE', 'SUSPENDED'] as const) : (['SUSPENDED', 'ACTIVE'] as const);
      if (org.status !== from) throw invalidState(`Chỉ ${action === 'SUSPEND' ? 'đình chỉ' : 'mở lại'} được tổ chức ${from}`);
      const version = await repos.organizations.setStatus(orgId, to, action === 'SUSPEND' ? reason : null);
      await repos.events.publish({
        eventType: action === 'SUSPEND' ? 'identity.organization.suspended' : 'identity.organization.reactivated',
        aggregateType: 'organization',
        aggregateId: orgId,
        aggregateVersion: version,
        actor: { type: 'USER', userId: actorId },
        payload: { organizationId: orgId, reason },
      });
      await repos.audit.record(orgAudit(`organization.${action.toLowerCase()}`, actorId, orgId, { reason }));
      return { status: to };
    });
  }

  /** API-ACC-027. */
  async listMembers(orgId: string, q: { cursor?: string; limit: number; role?: string }) {
    const rows = await this.deps.uow.repos.organizations.listMembers(orgId, q);
    const items = rows.slice(0, q.limit).map(({ email, ...m }) => ({ ...m, emailMasked: maskEmail(email) }));
    return { items, nextCursor: rows.length > q.limit ? items.at(-1)!.userId : null };
  }

  /**
   * API-ACC-028 (BR-ACC-021, 023).
   * shortcut: chỉ scope ORGANIZATION; VENUE/EVENT/PERFORMANCE chờ bảng của VEN/EVT (kế thừa scope đang bị chặn).
   */
  async invite(actorId: string, orgId: string, input: InvitationInput) {
    if (!ORGANIZATION_ROLES.includes(input.role)) throw scopeViolation('Role không gán được trong tổ chức');
    if (input.role === 'STAFF') throw scopeViolation('STAFF chỉ gán ở scope sự kiện/suất diễn');
    if (input.scopeType !== 'ORGANIZATION' || (input.scopeId && input.scopeId !== orgId)) {
      throw scopeViolation('Hiện chỉ mời được ở scope tổ chức');
    }
    // BR-ACC-019 chặn ở bước chấp nhận, không chặn ở đây: 403 khi mời sẽ cho người mời biết email nào là tài khoản nền tảng.
    const email = normalizeEmail(input.email);
    const token = opaqueToken();
    return this.deps.uow.transaction(async (repos) => {
      const org = await repos.organizations.getForUpdate(orgId);
      if (!org) throw notFound();
      if (org.status === 'SUSPENDED' || org.status === 'REJECTED') throw invalidState('Tổ chức không nhận thành viên mới');
      const created = await repos.organizations.createInvitation(
        { organizationId: orgId, email, roleCode: input.role, scopeType: 'ORGANIZATION', scopeId: orgId },
        token.hash,
        actorId,
        INVITATION_TTL,
      );
      if (!created) throw new DomainError('ACC_INVITATION_EXISTS', 409, 'Email này đã có lời mời đang chờ');
      await repos.mail.enqueue({
        to: email,
        subject: `Lời mời tham gia ${org.name} trên V-TICKET`,
        text: `Bạn được mời làm ${input.role}. Đăng nhập bằng email này rồi mở trong 7 ngày: ${this.deps.appUrl}/invitations?token=${token.token}`,
      });
      await repos.audit.record(orgAudit('member.invite', actorId, orgId, { invitationId: created.id, role: input.role }));
      return { id: created.id, status: 'PENDING' as const, expiresAt: created.expiresAt };
    });
  }

  /** API-ACC-029: người nhận đăng nhập bằng đúng email được mời. */
  async respondInvitation(user: User, token: string, accept: boolean) {
    if (accept) await this.assertNotPlatformAccount(user.id);
    return this.deps.uow.transaction(async (repos) => {
      const inv = await repos.organizations.findInvitationForUpdate(sha256(token));
      if (!inv || inv.status !== 'PENDING') throw new DomainError('ACC_NOT_FOUND', 404, 'Không tìm thấy lời mời');
      if (inv.expired) throw new DomainError('ACC_INVITATION_EXPIRED', 410, 'Lời mời đã hết hạn');
      if (inv.email !== user.email) throw new DomainError('ACC_INVITATION_EMAIL_MISMATCH', 403, 'Lời mời gửi cho email khác');
      if (!accept) {
        await repos.organizations.respondInvitation(inv.id, 'DECLINED');
        return { organizationId: inv.organizationId, roles: [] as string[] };
      }
      const org = (await repos.organizations.getForUpdate(inv.organizationId))!;
      if (org.status === 'SUSPENDED' || org.status === 'REJECTED') throw invalidState('Tổ chức không nhận thành viên mới');
      await repos.organizations.addMember(org.id, user.id);
      const assignment = await repos.roles.assign({
        userId: user.id,
        roleCode: inv.roleCode,
        scopeType: 'ORGANIZATION',
        scopeId: org.id,
        grantedBy: null,
      });
      if (assignment) await publishRole(repos, 'assigned', user.id, assignment);
      await repos.organizations.respondInvitation(inv.id, 'ACCEPTED');
      await repos.audit.record(orgAudit('invitation.accept', user.id, org.id, { invitationId: inv.id }));
      return { organizationId: org.id, roles: [inv.roleCode] };
    });
  }

  /** API-ACC-030 (BR-ACC-020): thu hồi mọi role trong tổ chức; tự rời thì LEFT. */
  removeMember(actorId: string, orgId: string, userId: string) {
    return this.deps.uow.transaction(async (repos) => {
      const org = await this.memberContext(repos, orgId, userId);
      await this.assertKeepsOrganizer(repos, org, userId);
      await repos.organizations.setMemberStatus(orgId, userId, actorId === userId ? 'LEFT' : 'REMOVED');
      await repos.organizations.cancelTransfersOf(userId, orgId); // EC-ACC-024
      for (const a of await repos.roles.revokeInScope(userId, 'ORGANIZATION', orgId, actorId, 'MEMBER_REMOVED')) {
        await publishRole(repos, 'revoked', actorId, a);
      }
      await repos.audit.record(orgAudit('member.remove', actorId, orgId, { userId }));
    });
  }

  /** API-ACC-066 (BR-ACC-047): SUSPENDED giữ assignment nhưng bỏ qua khi kiểm quyền tổ chức. */
  setMemberStatus(actorId: string, orgId: string, userId: string, status: 'SUSPENDED' | 'ACTIVE', reason: string) {
    if (actorId === userId) throw new DomainError('ACC_SELF_ACTION_FORBIDDEN', 403, 'Không thao tác trên chính mình');
    return this.deps.uow.transaction(async (repos) => {
      const org = await this.memberContext(repos, orgId, userId);
      const current = (await repos.organizations.memberStatus(orgId, userId)) as MemberStatus;
      if (current === status) throw invalidState(`Thành viên đã ở trạng thái ${status}`);
      if (status === 'SUSPENDED') await this.assertKeepsOrganizer(repos, org, userId);
      const member = (await repos.organizations.setMemberStatus(orgId, userId, status, reason))!;
      if (status === 'SUSPENDED') await repos.organizations.cancelTransfersOf(userId, orgId);
      // BR-ACC-047: event nội bộ để xóa cache quyền.
      await repos.events.publish({
        eventType: status === 'SUSPENDED' ? 'identity.member.suspended' : 'identity.member.reactivated',
        aggregateType: 'organization_member',
        aggregateId: member.id,
        aggregateVersion: member.version,
        organizationId: orgId,
        actor: { type: 'USER', userId: actorId },
        payload: { organizationId: orgId, userId, reason },
      });
      await repos.audit.record(orgAudit(`member.${status === 'SUSPENDED' ? 'suspend' : 'reactivate'}`, actorId, orgId, { userId, reason }));
      return { status };
    });
  }

  /**
   * API-ACC-063 (BR-ACC-046): chỉ chủ sở hữu, xác nhận step-up OTP; người nhận là Organizer ACTIVE của tổ chức.
   * shortcut: chưa kiểm "đã bật 2FA" vì MFA (FEAT-ACC-008) chưa làm; thêm khi có TOTP.
   */
  initiateTransfer(user: User, orgId: string, input: { toUserId: string; stepUpToken: string; message?: string }) {
    return this.deps.uow.transaction(async (repos) => {
      const org = await repos.organizations.getForUpdate(orgId);
      if (!org) throw notFound();
      if (org.ownerUserId !== user.id) throw new DomainError('ACC_OWNER_ACTION_FORBIDDEN', 403, 'Chỉ chủ sở hữu được chuyển quyền');
      if (org.status !== 'ACTIVE') throw invalidState('Chỉ chuyển quyền khi tổ chức đang hoạt động');
      await requireStepUp(repos, user.id, input.stepUpToken);
      if (input.toUserId === user.id || !(await this.isActiveOrganizer(repos, orgId, input.toUserId))) {
        throw new DomainError('ACC_TRANSFER_TARGET_INVALID', 422, 'Người nhận phải là Organizer đang hoạt động của tổ chức');
      }
      const created = await repos.organizations.createTransfer(orgId, user.id, input.toUserId, input.message ?? null, TRANSFER_TTL);
      if (!created) throw new DomainError('ACC_TRANSFER_PENDING_EXISTS', 409, 'Tổ chức đã có yêu cầu chuyển quyền đang chờ');
      const target = (await repos.users.getUser(input.toUserId))!;
      await repos.mail.enqueue({
        to: target.email,
        subject: `Đề nghị nhận quyền sở hữu ${org.name}`,
        text: `Bạn được đề nghị làm chủ sở hữu ${org.name}. Mở V-TICKET để chấp nhận hoặc từ chối trong 72 giờ (mã yêu cầu ${created.id}).`,
      });
      await repos.audit.record(orgAudit('organization.ownership_transfer.create', user.id, orgId, { transferId: created.id, toUserId: input.toUserId }));
      return { transferId: created.id, status: 'PENDING' as const, expiresAt: created.expiresAt };
    });
  }

  /** API-ACC-064: chỉ người nhận; quá hạn → EXPIRED rồi 410. */
  async respondTransfer(user: User, transferId: string, decision: 'ACCEPT' | 'DECLINE') {
    const outcome = await this.deps.uow.transaction(async (repos) => {
      const peek = await repos.organizations.getTransferForUpdate(transferId);
      if (!peek || peek.toUserId !== user.id) throw notFound();
      // Thứ tự khóa: organizations rồi transfer (như khi khởi tạo) để không deadlock.
      await repos.organizations.getForUpdate(peek.organizationId);
      const t = (await repos.organizations.getTransferForUpdate(transferId))!;
      if (t.status !== 'PENDING') throw invalidState('Yêu cầu chuyển quyền không còn chờ phản hồi');
      if (t.expired) {
        await repos.organizations.setTransferStatus(t.id, 'EXPIRED');
        return 'expired' as const;
      }
      if (decision === 'DECLINE') {
        await repos.organizations.setTransferStatus(t.id, 'DECLINED');
        await repos.audit.record(orgAudit('organization.ownership_transfer.decline', user.id, t.organizationId, { transferId }));
        return { status: 'DECLINED' as const };
      }
      if (!(await this.isActiveOrganizer(repos, t.organizationId, user.id))) {
        throw new DomainError('ACC_TRANSFER_TARGET_INVALID', 422, 'Bạn không còn là Organizer đang hoạt động của tổ chức');
      }
      await repos.organizations.setTransferStatus(t.id, 'ACCEPTED');
      const version = await repos.organizations.setOwner(t.organizationId, user.id);
      await repos.events.publish({
        eventType: 'identity.organization.ownership_transferred',
        aggregateType: 'organization',
        aggregateId: t.organizationId,
        aggregateVersion: version,
        organizationId: t.organizationId,
        actor: { type: 'USER', userId: user.id },
        payload: { organizationId: t.organizationId, transferId, fromUserId: t.fromUserId, toUserId: user.id },
      });
      await repos.audit.record(orgAudit('organization.ownership_transfer.accept', user.id, t.organizationId, { transferId, fromUserId: t.fromUserId }));
      return { status: 'ACCEPTED' as const };
    });
    if (outcome === 'expired') throw new DomainError('ACC_REQUEST_EXPIRED', 410, 'Yêu cầu chuyển quyền đã hết hạn');
    return outcome;
  }

  /** API-ACC-065: chủ sở hữu hủy khi còn PENDING. */
  /** Job: yêu cầu chuyển quyền quá 72 giờ → EXPIRED (BR-ACC-046). */
  expireTransfers() {
    return this.deps.uow.transaction((repos) => repos.organizations.expireTransfers());
  }

  cancelTransfer(user: User, orgId: string, transferId: string) {
    return this.deps.uow.transaction(async (repos) => {
      await repos.organizations.getForUpdate(orgId);
      const t = await repos.organizations.getTransferForUpdate(transferId);
      if (!t || t.organizationId !== orgId || t.fromUserId !== user.id) throw notFound();
      if (t.status !== 'PENDING') throw invalidState('Yêu cầu chuyển quyền không còn chờ phản hồi');
      await repos.organizations.setTransferStatus(t.id, 'CANCELLED');
      await repos.audit.record(orgAudit('organization.ownership_transfer.cancel', user.id, orgId, { transferId }));
      return { status: 'CANCELLED' as const };
    });
  }

  private async isActiveOrganizer(repos: IdentityRepositories, orgId: string, userId: string) {
    const u = await repos.users.getUser(userId);
    if (u?.status !== 'ACTIVE') return false;
    return (await repos.organizations.countActiveOrganizers(orgId)) > (await repos.organizations.countActiveOrganizers(orgId, userId));
  }

  /** Khóa tổ chức (FOR UPDATE), kiểm thành viên tồn tại và không phải chủ sở hữu. */
  private async memberContext(repos: IdentityRepositories, orgId: string, userId: string): Promise<Organization> {
    const org = await repos.organizations.getForUpdate(orgId);
    if (!org || !(await repos.organizations.memberStatus(orgId, userId))) throw notFound();
    if (org.ownerUserId === userId) throw ownerForbidden();
    return org;
  }

  private async assertKeepsOrganizer(repos: IdentityRepositories, org: Organization, userId: string) {
    if (org.status === 'ACTIVE' && (await repos.organizations.countActiveOrganizers(org.id, userId)) === 0) throw lastOrganizer();
  }

  /** `ifAbsent`: tổ chức đang chờ duyệt mà sửa hồ sơ → giữ request đang mở nhưng cập nhật tóm tắt cho người duyệt. */
  private async openVerification(repos: IdentityRepositories, userId: string, org: Organization, ifAbsent = false) {
    const summary = { title: `Xác minh tổ chức ${org.name}`, name: org.name, legalName: org.legalName, taxCode: org.taxCode, type: org.type };
    const opened = await this.approvals.open(
      repos,
      {
        subjectType: 'ORGANIZATION_VERIFICATION',
        subjectId: org.id,
        subjectModule: 'ACC',
        organizationId: org.id,
        requestedBy: userId,
        reason: null,
        summary,
      },
      ifAbsent,
    );
    if (!opened) await repos.approvals.refreshPendingSummary('ORGANIZATION_VERIFICATION', org.id, summary);
  }

  private async assertNotPlatformAccount(userId: string) {
    const roles = await this.deps.uow.repos.roles.platformRoles(userId);
    if (roles.some((r) => PLATFORM_ONLY_ROLES.includes(r))) {
      throw new DomainError('ACC_PLATFORM_ACCOUNT_NOT_ALLOWED', 403, 'Tài khoản nền tảng không tạo hoặc tham gia tổ chức');
    }
  }
}

const duplicate = () => new DomainError('ACC_ORGANIZATION_DUPLICATE', 409, 'Mã số thuế đã thuộc tổ chức khác đang hoạt động');

const orgAudit = (action: string, actorId: string, orgId: string, metadata?: Record<string, unknown>) =>
  accAudit(action, actorId, { resourceType: 'organization', resourceId: orgId, metadata });

export type OrganizationStatus = 'PENDING_VERIFICATION' | 'ACTIVE' | 'REJECTED' | 'SUSPENDED';
export type MemberStatus = 'ACTIVE' | 'SUSPENDED' | 'REMOVED' | 'LEFT';

export interface OrganizationProfile {
  name: string;
  legalName: string;
  taxCode: string;
  type: 'COMPANY' | 'INDIVIDUAL' | 'NON_PROFIT';
  contactEmail: string;
  contactPhone?: string | null;
  address?: string | null;
}

export interface Organization extends OrganizationProfile {
  id: string;
  status: OrganizationStatus;
  statusReason: string | null;
  ownerUserId: string;
  needsOwner: boolean;
  version: number;
  createdAt: Date;
}

export interface MemberView {
  userId: string;
  fullName: string;
  email: string;
  status: MemberStatus;
  roles: string[];
  joinedAt: Date;
}

export interface Invitation {
  id: string;
  organizationId: string;
  email: string;
  roleCode: string;
  scopeType: string;
  scopeId: string;
  status: 'PENDING' | 'ACCEPTED' | 'DECLINED' | 'REVOKED' | 'EXPIRED';
  expired: boolean;
}

export type TransferStatus = 'PENDING' | 'ACCEPTED' | 'DECLINED' | 'CANCELLED' | 'EXPIRED';
export interface OwnershipTransfer {
  id: string;
  organizationId: string;
  fromUserId: string;
  toUserId: string;
  status: TransferStatus;
  expired: boolean;
  expiresAt: Date;
}

/** Aggregate Organization: organizations, organization_members, organization_invitations. */
export interface OrganizationRepository {
  create(profile: OrganizationProfile, ownerUserId: string): Promise<Organization>;
  get(id: string): Promise<Organization | null>;
  getForUpdate(id: string): Promise<Organization | null>;
  countPendingOwnedBy(userId: string): Promise<number>;
  /** Mã số thuế đã thuộc tổ chức ACTIVE/SUSPENDED khác (BR-ACC-018). */
  taxCodeTaken(taxCode: string, exceptId?: string): Promise<boolean>;
  /** null nếu version lệch. `status` đổi kèm khi sửa thông tin pháp lý. */
  update(id: string, profile: Partial<OrganizationProfile>, expectedVersion: number, status?: OrganizationStatus): Promise<Organization | null>;
  setStatus(id: string, status: OrganizationStatus, reason: string | null, verificationApprovalId?: string): Promise<number>;
  addMember(organizationId: string, userId: string): Promise<void>;
  memberStatus(organizationId: string, userId: string): Promise<MemberStatus | null>;
  /** Trả id + version mới của dòng thành viên (khóa event identity.member.*), null nếu không còn là thành viên. */
  setMemberStatus(organizationId: string, userId: string, status: MemberStatus, reason?: string): Promise<{ id: string; version: number } | null>;
  listMembers(organizationId: string, q: { cursor?: string; limit: number; role?: string }): Promise<MemberView[]>;
  /** Số Organizer ACTIVE (assignment ACTIVE + thành viên ACTIVE), trừ `exceptUserId` (BR-ACC-020). */
  countActiveOrganizers(organizationId: string, exceptUserId?: string): Promise<number>;
  /** Người duyệt/Admin là thành viên tổ chức (xung đột lợi ích, BR-ACC-053). */
  isMember(organizationId: string, userId: string): Promise<boolean>;
  createInvitation(i: Omit<Invitation, 'id' | 'status' | 'expired'>, tokenHash: Buffer, invitedBy: string, ttlSeconds: number): Promise<{ id: string; expiresAt: Date } | null>;
  findInvitationForUpdate(tokenHash: Buffer): Promise<Invitation | null>;
  respondInvitation(id: string, status: 'ACCEPTED' | 'DECLINED'): Promise<void>;
  /** BR-ACC-046: null khi tổ chức đã có yêu cầu PENDING. */
  createTransfer(orgId: string, fromUserId: string, toUserId: string, message: string | null, ttlSeconds: number): Promise<{ id: string; expiresAt: Date } | null>;
  getTransferForUpdate(id: string): Promise<OwnershipTransfer | null>;
  setTransferStatus(id: string, status: Exclude<TransferStatus, 'PENDING'>): Promise<void>;
  /** EC-ACC-024: hủy yêu cầu PENDING liên quan tới user (bị khóa/rời tổ chức); `orgId` giới hạn trong một tổ chức. */
  cancelTransfersOf(userId: string, orgId?: string): Promise<number>;
  /** Job: PENDING quá hạn → EXPIRED. */
  expireTransfers(): Promise<number>;
  /** Đổi chủ sở hữu, bỏ cờ needs_owner; trả version tổ chức. */
  setOwner(orgId: string, userId: string): Promise<number>;
  /** BR-ACC-020/046: tổ chức mất người quản lý khi user bị khóa (là chủ sở hữu hoặc Organizer cuối). */
  flagNeedsOwner(userId: string): Promise<string[]>;
}

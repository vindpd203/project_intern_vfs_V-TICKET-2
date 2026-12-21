import { queryOne, seconds, type Queryable } from '../../../../shared/infrastructure/database/postgres';
import type {
  Invitation,
  MemberStatus,
  MemberView,
  Organization,
  OrganizationProfile,
  OrganizationRepository,
  OrganizationStatus,
  OwnershipTransfer,
  TransferStatus,
} from '../../application/ports';

const ORG = `id, name, legal_name AS "legalName", tax_code AS "taxCode", type, contact_email AS "contactEmail",
  contact_phone AS "contactPhone", address, status, status_reason AS "statusReason", owner_user_id AS "ownerUserId",
  needs_owner AS "needsOwner", version, created_at AS "createdAt"`;

const COLUMN: Record<keyof OrganizationProfile, string> = {
  name: 'name',
  legalName: 'legal_name',
  taxCode: 'tax_code',
  type: 'type',
  contactEmail: 'contact_email',
  contactPhone: 'contact_phone',
  address: 'address',
};

/** Organizer ACTIVE: assignment ACTIVE + thành viên ACTIVE. */
const ACTIVE_ORGANIZERS = `SELECT DISTINCT r.user_id FROM role_assignments r
  JOIN organization_members m ON m.organization_id = r.scope_id AND m.user_id = r.user_id AND m.status = 'ACTIVE'
 WHERE r.scope_type = 'ORGANIZATION' AND r.scope_id = $1 AND r.role_code = 'ORGANIZER' AND r.status = 'ACTIVE'`;

export class PgOrganizationRepository implements OrganizationRepository {
  constructor(private readonly db: Queryable) {}

  async create(p: OrganizationProfile, ownerUserId: string): Promise<Organization> {
    return (await queryOne<Organization>(
      this.db,
      `INSERT INTO organizations (name, legal_name, tax_code, type, contact_email, contact_phone, address, owner_user_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING ${ORG}`,
      [p.name, p.legalName, p.taxCode, p.type, p.contactEmail, p.contactPhone ?? null, p.address ?? null, ownerUserId],
    ))!;
  }

  get(id: string) {
    return queryOne<Organization>(this.db, `SELECT ${ORG} FROM organizations WHERE id = $1`, [id]);
  }

  getForUpdate(id: string) {
    return queryOne<Organization>(this.db, `SELECT ${ORG} FROM organizations WHERE id = $1 FOR UPDATE`, [id]);
  }

  async countPendingOwnedBy(userId: string): Promise<number> {
    const row = await queryOne<{ n: number }>(
      this.db,
      `SELECT count(*)::int AS n FROM organizations WHERE owner_user_id = $1 AND status = 'PENDING_VERIFICATION'`,
      [userId],
    );
    return row!.n;
  }

  async taxCodeTaken(taxCode: string, exceptId?: string): Promise<boolean> {
    const row = await queryOne(
      this.db,
      `SELECT 1 FROM organizations WHERE tax_code = $1 AND status IN ('ACTIVE', 'SUSPENDED') AND id IS DISTINCT FROM $2::uuid`,
      [taxCode, exceptId ?? null],
    );
    return !!row;
  }

  update(id: string, profile: Partial<OrganizationProfile>, expectedVersion: number, status?: OrganizationStatus) {
    const entries = Object.entries(profile).filter(([, v]) => v !== undefined) as [keyof OrganizationProfile, unknown][];
    const sets = entries.map(([k], i) => `${COLUMN[k]} = $${i + 4}`);
    return queryOne<Organization>(
      this.db,
      `UPDATE organizations SET ${[...sets, 'status = coalesce($3, status)', 'version = version + 1', 'updated_at = now()'].join(', ')}
        WHERE id = $1 AND version = $2 RETURNING ${ORG}`,
      [id, expectedVersion, status ?? null, ...entries.map(([, v]) => v)],
    );
  }

  async setStatus(id: string, status: OrganizationStatus, reason: string | null, verificationApprovalId?: string) {
    const row = await queryOne<{ version: number }>(
      this.db,
      `UPDATE organizations SET status = $2, status_reason = $3,
              verification_approval_id = coalesce($4, verification_approval_id), version = version + 1, updated_at = now()
        WHERE id = $1 RETURNING version`,
      [id, status, reason, verificationApprovalId ?? null],
    );
    return row!.version;
  }

  async addMember(organizationId: string, userId: string): Promise<void> {
    await this.db.query(
      `INSERT INTO organization_members (organization_id, user_id) VALUES ($1, $2)
       ON CONFLICT (organization_id, user_id) WHERE status IN ('ACTIVE', 'SUSPENDED') DO NOTHING`,
      [organizationId, userId],
    );
  }

  async memberStatus(organizationId: string, userId: string): Promise<MemberStatus | null> {
    const row = await queryOne<{ status: MemberStatus }>(
      this.db,
      `SELECT status FROM organization_members WHERE organization_id = $1 AND user_id = $2 AND status IN ('ACTIVE', 'SUSPENDED')`,
      [organizationId, userId],
    );
    return row?.status ?? null;
  }

  setMemberStatus(organizationId: string, userId: string, status: MemberStatus, reason?: string) {
    return queryOne<{ id: string; version: number }>(
      this.db,
      `UPDATE organization_members SET status = $3, suspended_reason = CASE WHEN $3 = 'SUSPENDED' THEN $4 END,
              left_at = CASE WHEN $3 IN ('REMOVED', 'LEFT') THEN now() END, version = version + 1
        WHERE organization_id = $1 AND user_id = $2 AND status IN ('ACTIVE', 'SUSPENDED') RETURNING id, version`,
      [organizationId, userId, status, reason ?? null],
    );
  }

  async listMembers(organizationId: string, q: { cursor?: string; limit: number; role?: string }): Promise<MemberView[]> {
    const { rows } = await this.db.query<MemberView>(
      `SELECT m.user_id AS "userId", u.full_name AS "fullName", u.email_normalized AS email, m.status, m.joined_at AS "joinedAt",
              COALESCE(array_agg(r.role_code ORDER BY r.role_code) FILTER (WHERE r.role_code IS NOT NULL), '{}') AS roles
         FROM organization_members m
         JOIN users u ON u.id = m.user_id
         LEFT JOIN role_assignments r ON r.user_id = m.user_id AND r.scope_type = 'ORGANIZATION'
                                      AND r.scope_id = m.organization_id AND r.status = 'ACTIVE'
        WHERE m.organization_id = $1 AND m.status IN ('ACTIVE', 'SUSPENDED') AND ($2::uuid IS NULL OR m.user_id > $2::uuid)
        GROUP BY m.user_id, u.full_name, u.email_normalized, m.status, m.joined_at
       HAVING $3::text IS NULL OR $3 = ANY(array_agg(r.role_code))
        ORDER BY m.user_id LIMIT $4`,
      [organizationId, q.cursor ?? null, q.role ?? null, q.limit + 1],
    );
    return rows;
  }

  async countActiveOrganizers(organizationId: string, exceptUserId?: string): Promise<number> {
    const row = await queryOne<{ n: number }>(
      this.db,
      `SELECT count(*)::int AS n FROM (${ACTIVE_ORGANIZERS}) o WHERE o.user_id IS DISTINCT FROM $2::uuid`,
      [organizationId, exceptUserId ?? null],
    );
    return row!.n;
  }

  async isMember(organizationId: string, userId: string): Promise<boolean> {
    return (await this.memberStatus(organizationId, userId)) !== null;
  }

  createInvitation(i: Omit<Invitation, 'id' | 'status' | 'expired'>, tokenHash: Buffer, invitedBy: string, ttl: number) {
    return queryOne<{ id: string; expiresAt: Date }>(
      this.db,
      `INSERT INTO organization_invitations (organization_id, email, role_code, scope_type, scope_id, token_hash, invited_by, expires_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, now() + ${seconds('$8')})
       ON CONFLICT (organization_id, email) WHERE status = 'PENDING' DO NOTHING
       RETURNING id, expires_at AS "expiresAt"`,
      [i.organizationId, i.email, i.roleCode, i.scopeType, i.scopeId, tokenHash, invitedBy, ttl],
    );
  }

  findInvitationForUpdate(tokenHash: Buffer) {
    return queryOne<Invitation>(
      this.db,
      `SELECT id, organization_id AS "organizationId", email, role_code AS "roleCode", scope_type AS "scopeType",
              scope_id AS "scopeId", status, expires_at <= now() AS expired
         FROM organization_invitations WHERE token_hash = $1 FOR UPDATE`,
      [tokenHash],
    );
  }

  async respondInvitation(id: string, status: 'ACCEPTED' | 'DECLINED'): Promise<void> {
    await this.db.query(`UPDATE organization_invitations SET status = $2, responded_at = now() WHERE id = $1`, [id, status]);
  }

  createTransfer(orgId: string, fromUserId: string, toUserId: string, message: string | null, ttl: number) {
    return queryOne<{ id: string; expiresAt: Date }>(
      this.db,
      `INSERT INTO organization_ownership_transfers (organization_id, from_user_id, to_user_id, message, expires_at)
       VALUES ($1, $2, $3, $4, now() + ${seconds('$5')})
       ON CONFLICT (organization_id) WHERE status = 'PENDING' DO NOTHING
       RETURNING id, expires_at AS "expiresAt"`,
      [orgId, fromUserId, toUserId, message, ttl],
    );
  }

  getTransferForUpdate(id: string) {
    return queryOne<OwnershipTransfer>(
      this.db,
      `SELECT id, organization_id AS "organizationId", from_user_id AS "fromUserId", to_user_id AS "toUserId", status,
              expires_at AS "expiresAt", expires_at <= now() AS expired
         FROM organization_ownership_transfers WHERE id = $1 FOR UPDATE`,
      [id],
    );
  }

  async setTransferStatus(id: string, status: Exclude<TransferStatus, 'PENDING'>): Promise<void> {
    await this.db.query('UPDATE organization_ownership_transfers SET status = $2, responded_at = now() WHERE id = $1', [id, status]);
  }

  async cancelTransfersOf(userId: string, orgId?: string): Promise<number> {
    const { rowCount } = await this.db.query(
      `UPDATE organization_ownership_transfers SET status = 'CANCELLED', responded_at = now()
        WHERE status = 'PENDING' AND (to_user_id = $1 OR from_user_id = $1) AND ($2::uuid IS NULL OR organization_id = $2)`,
      [userId, orgId ?? null],
    );
    return rowCount ?? 0;
  }

  async expireTransfers(): Promise<number> {
    const { rowCount } = await this.db.query(
      `UPDATE organization_ownership_transfers SET status = 'EXPIRED', responded_at = now() WHERE status = 'PENDING' AND expires_at <= now()`,
    );
    return rowCount ?? 0;
  }

  async setOwner(orgId: string, userId: string): Promise<number> {
    const row = await queryOne<{ version: number }>(
      this.db,
      `UPDATE organizations SET owner_user_id = $2, needs_owner = false, version = version + 1, updated_at = now()
        WHERE id = $1 RETURNING version`,
      [orgId, userId],
    );
    return row!.version;
  }

  async flagNeedsOwner(userId: string): Promise<string[]> {
    // Organizer khác còn ACTIVE (assignment + thành viên + tài khoản) thì tổ chức vẫn có người quản lý.
    const { rows } = await this.db.query<{ id: string }>(
      `UPDATE organizations o SET needs_owner = true, version = version + 1, updated_at = now()
        WHERE o.status <> 'REJECTED' AND NOT o.needs_owner
          AND (o.owner_user_id = $1 OR (
               EXISTS (SELECT 1 FROM role_assignments r WHERE r.user_id = $1 AND r.scope_type = 'ORGANIZATION'
                        AND r.scope_id = o.id AND r.role_code = 'ORGANIZER' AND r.status = 'ACTIVE')
               AND NOT EXISTS (SELECT 1 FROM role_assignments r
                                 JOIN organization_members m ON m.organization_id = r.scope_id AND m.user_id = r.user_id AND m.status = 'ACTIVE'
                                 JOIN users u ON u.id = r.user_id AND u.status = 'ACTIVE'
                                WHERE r.scope_type = 'ORGANIZATION' AND r.scope_id = o.id AND r.role_code = 'ORGANIZER'
                                  AND r.status = 'ACTIVE' AND r.user_id <> $1)))
        RETURNING o.id`,
      [userId],
    );
    return rows.map((r) => r.id);
  }
}

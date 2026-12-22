-- FEAT-ACC-012/013 tổ chức + thành viên, FEAT-ACC-014 gán role, FEAT-ACC-025 role-permission, FEAT-ACC-028/029 phê duyệt.
-- Cột theo data-model §2 (DM 103..388). Chỉ seed policy của MOD-01; module khác thêm policy khi có ApprovalSubjectPort.

CREATE TABLE roles (
    code                 TEXT PRIMARY KEY,
    name                 TEXT NOT NULL,
    allowed_scope_types  TEXT[] NOT NULL,
    max_active_sessions  INT NOT NULL DEFAULT 10 CHECK (max_active_sessions BETWEEN 1 AND 20),
    session_limit_action TEXT NOT NULL DEFAULT 'REVOKE_OLDEST' CHECK (session_limit_action IN ('REVOKE_OLDEST', 'DENY_NEW'))
);
INSERT INTO roles (code, name, allowed_scope_types) VALUES
    ('CUSTOMER', 'Khách hàng', '{PLATFORM}'),
    ('ORGANIZER', 'Nhà tổ chức', '{ORGANIZATION}'),
    ('VENUE_MANAGER', 'Quản lý địa điểm', '{ORGANIZATION,VENUE}'),
    ('STAFF', 'Nhân viên soát vé', '{EVENT,PERFORMANCE}'),
    ('ACCOUNTANT', 'Kế toán', '{PLATFORM,ORGANIZATION}'),
    ('OPERATOR', 'Vận hành', '{PLATFORM}'),
    ('ANALYST', 'Phân tích', '{PLATFORM,ORGANIZATION}'),
    ('ADMIN', 'Quản trị', '{PLATFORM}'),
    ('SUPER_ADMIN', 'Quản trị cấp cao', '{PLATFORM}');

CREATE TABLE organizations (
    id                       UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name                     TEXT NOT NULL CHECK (char_length(name) BETWEEN 1 AND 200),
    legal_name               TEXT NOT NULL CHECK (char_length(legal_name) BETWEEN 1 AND 200),
    tax_code                 TEXT NOT NULL CHECK (tax_code ~ '^[0-9]{10}([0-9]{3})?$'),
    type                     TEXT NOT NULL CHECK (type IN ('COMPANY', 'INDIVIDUAL', 'NON_PROFIT')),
    contact_email            TEXT NOT NULL,
    contact_phone            TEXT,
    address                  TEXT CHECK (char_length(address) <= 500),
    status                   TEXT NOT NULL DEFAULT 'PENDING_VERIFICATION'
                             CHECK (status IN ('PENDING_VERIFICATION', 'ACTIVE', 'REJECTED', 'SUSPENDED')),
    status_reason            TEXT,
    needs_owner              BOOLEAN NOT NULL DEFAULT false,
    owner_user_id            UUID NOT NULL REFERENCES users (id),
    verification_approval_id UUID,
    version                  INT NOT NULL DEFAULT 1,
    created_at               TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at               TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX organizations_tax_code_active ON organizations (tax_code) WHERE status IN ('ACTIVE', 'SUSPENDED');
CREATE INDEX organizations_by_owner ON organizations (owner_user_id);

CREATE TABLE organization_members (
    id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id  UUID NOT NULL REFERENCES organizations (id),
    user_id          UUID NOT NULL REFERENCES users (id),
    status           TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'SUSPENDED', 'REMOVED', 'LEFT')),
    suspended_reason TEXT,
    joined_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
    left_at          TIMESTAMPTZ,
    CHECK (status <> 'SUSPENDED' OR suspended_reason IS NOT NULL)
);
CREATE UNIQUE INDEX organization_members_current ON organization_members (organization_id, user_id)
    WHERE status IN ('ACTIVE', 'SUSPENDED');
CREATE INDEX organization_members_by_user ON organization_members (user_id) WHERE status IN ('ACTIVE', 'SUSPENDED');

CREATE TABLE organization_invitations (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations (id),
    email           TEXT NOT NULL,
    role_code       TEXT NOT NULL REFERENCES roles (code),
    scope_type      TEXT NOT NULL CHECK (scope_type IN ('ORGANIZATION', 'VENUE', 'EVENT', 'PERFORMANCE')),
    scope_id        UUID NOT NULL,
    token_hash      BYTEA NOT NULL UNIQUE,
    status          TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'ACCEPTED', 'DECLINED', 'REVOKED', 'EXPIRED')),
    invited_by      UUID NOT NULL REFERENCES users (id),
    expires_at      TIMESTAMPTZ NOT NULL,
    responded_at    TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX organization_invitations_one_pending ON organization_invitations (organization_id, email) WHERE status = 'PENDING';

ALTER TABLE role_assignments
    ADD COLUMN request_id    UUID,
    ADD COLUMN revoked_by    UUID REFERENCES users (id),
    ADD COLUMN revoked_at    TIMESTAMPTZ,
    ADD COLUMN revoke_reason TEXT;
CREATE INDEX role_assignments_by_scope ON role_assignments (scope_type, scope_id) WHERE status = 'ACTIVE';

CREATE TABLE approval_policies (
    subject_type               TEXT NOT NULL,
    version                    INT NOT NULL,
    owning_module              TEXT NOT NULL,
    scope_type                 TEXT NOT NULL,
    level_count                INT NOT NULL CHECK (level_count IN (1, 2)),
    level1_approver_permission TEXT NOT NULL REFERENCES permissions (code),
    level2_approver_permission TEXT REFERENCES permissions (code),
    two_level_threshold_vnd    BIGINT,
    ttl_hours                  INT NOT NULL DEFAULT 72 CHECK (ttl_hours BETWEEN 1 AND 720),
    high_risk                  BOOLEAN NOT NULL DEFAULT false,
    status                     TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'RETIRED')),
    PRIMARY KEY (subject_type, version),
    CHECK (level_count = 1 OR level2_approver_permission IS NOT NULL),
    CHECK (two_level_threshold_vnd IS NULL OR level2_approver_permission IS NOT NULL),
    CHECK (NOT high_risk OR level_count = 2)
);
CREATE UNIQUE INDEX approval_policies_active ON approval_policies (subject_type) WHERE status = 'ACTIVE';

CREATE TABLE approval_requests (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    subject_type    TEXT NOT NULL,
    subject_id      UUID NOT NULL,
    subject_version INT NOT NULL DEFAULT 1,
    subject_module  TEXT NOT NULL,
    policy_version  INT NOT NULL,
    organization_id UUID REFERENCES organizations (id),
    requested_by    UUID NOT NULL REFERENCES users (id),
    reason          TEXT CHECK (char_length(reason) <= 1000),
    summary         JSONB NOT NULL DEFAULT '{}',
    level_count     INT NOT NULL,
    current_level   INT NOT NULL DEFAULT 1,
    status          TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED', 'CANCELLED', 'EXPIRED')),
    expires_at      TIMESTAMPTZ NOT NULL,
    decided_at      TIMESTAMPTZ,
    version         INT NOT NULL DEFAULT 1,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    CHECK (current_level BETWEEN 1 AND level_count),
    FOREIGN KEY (subject_type, policy_version) REFERENCES approval_policies (subject_type, version)
);
CREATE UNIQUE INDEX approval_requests_one_pending ON approval_requests (subject_type, subject_id) WHERE status = 'PENDING';
CREATE INDEX approval_requests_by_status ON approval_requests (status, created_at DESC);

CREATE TABLE approval_steps (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    request_id          UUID NOT NULL REFERENCES approval_requests (id),
    level               INT NOT NULL,
    approver_permission TEXT NOT NULL,
    requested_by        UUID NOT NULL,
    decided_by          UUID REFERENCES users (id),
    decision            TEXT CHECK (decision IN ('APPROVED', 'REJECTED')),
    reason              TEXT,
    decided_at          TIMESTAMPTZ,
    UNIQUE (request_id, level),
    CHECK (decided_by IS NULL OR decided_by <> requested_by),
    CHECK (decision IS DISTINCT FROM 'REJECTED' OR char_length(reason) >= 10)
);
CREATE UNIQUE INDEX approval_steps_one_per_approver ON approval_steps (request_id, decided_by) WHERE decided_by IS NOT NULL;

CREATE TABLE role_assignment_requests (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    action              TEXT NOT NULL CHECK (action IN ('ASSIGN', 'REVOKE')),
    target_user_id      UUID NOT NULL REFERENCES users (id),
    role_code           TEXT NOT NULL CHECK (role_code IN ('ADMIN', 'SUPER_ADMIN')),
    assignment_id       UUID REFERENCES role_assignments (id),
    requested_by        UUID NOT NULL REFERENCES users (id),
    decided_by          UUID REFERENCES users (id),
    status              TEXT NOT NULL DEFAULT 'PENDING_APPROVAL'
                        CHECK (status IN ('PENDING_APPROVAL', 'APPROVED', 'REJECTED', 'EXPIRED', 'CANCELLED')),
    reason              TEXT,
    expires_at          TIMESTAMPTZ NOT NULL,
    approval_request_id UUID REFERENCES approval_requests (id),
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    CHECK (requested_by <> target_user_id),
    CHECK (decided_by IS NULL OR (decided_by <> requested_by AND decided_by <> target_user_id))
);

CREATE TABLE role_permission_changes (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    role_code           TEXT NOT NULL REFERENCES roles (code),
    add_permissions     TEXT[] NOT NULL DEFAULT '{}',
    remove_permissions  TEXT[] NOT NULL DEFAULT '{}',
    reason              TEXT NOT NULL CHECK (char_length(reason) BETWEEN 10 AND 1000),
    status              TEXT NOT NULL DEFAULT 'PENDING_APPROVAL'
                        CHECK (status IN ('PENDING_APPROVAL', 'APPLIED', 'REJECTED', 'CANCELLED', 'EXPIRED')),
    requested_by        UUID NOT NULL REFERENCES users (id),
    approval_request_id UUID REFERENCES approval_requests (id),
    applied_at          TIMESTAMPTZ,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX role_permission_changes_one_pending ON role_permission_changes (role_code) WHERE status = 'PENDING_APPROVAL';

-- BR-ACC-049: app vẫn không ghi thẳng role_permissions (T4c); chỉ áp dụng thay đổi đã được người khác duyệt qua hàm này.
CREATE FUNCTION apply_role_permission_change(p_change UUID) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
    c role_permission_changes%ROWTYPE;
BEGIN
    SELECT * INTO c FROM role_permission_changes WHERE id = p_change AND status = 'PENDING_APPROVAL' FOR UPDATE;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'role_permission_change % không ở trạng thái chờ duyệt', p_change;
    END IF;
    IF NOT EXISTS (
        SELECT 1 FROM approval_requests a JOIN approval_steps s ON s.request_id = a.id
         WHERE a.subject_type = 'ROLE_PERMISSION_CHANGE' AND a.subject_id = p_change AND a.status = 'APPROVED'
           AND s.decision = 'APPROVED' AND s.decided_by <> c.requested_by) THEN
        RAISE EXCEPTION 'role_permission_change % chưa được người khác duyệt', p_change;
    END IF;
    INSERT INTO role_permissions (role_code, permission_code)
    SELECT c.role_code, unnest(c.add_permissions) ON CONFLICT DO NOTHING;
    DELETE FROM role_permissions WHERE role_code = c.role_code AND permission_code = ANY (c.remove_permissions);
END $$;
REVOKE ALL ON FUNCTION apply_role_permission_change(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION apply_role_permission_change(UUID) TO vticket_app;

INSERT INTO permissions (code, perm_id, owning_module) VALUES
    ('organization.create', 'PERM-ACC-013', 'ACC'),
    ('organization.read', 'PERM-ACC-014', 'ACC'),
    ('organization.update.organization', 'PERM-ACC-015', 'ACC'),
    ('organization.verify', 'PERM-ACC-016', 'ACC'),
    ('organization.suspend', 'PERM-ACC-017', 'ACC'),
    ('member.read.organization', 'PERM-ACC-018', 'ACC'),
    ('member.invite.organization', 'PERM-ACC-019', 'ACC'),
    ('member.remove.organization', 'PERM-ACC-020', 'ACC'),
    ('role_assignment.manage.organization', 'PERM-ACC-021', 'ACC'),
    ('role_assignment.manage.platform', 'PERM-ACC-022', 'ACC'),
    ('role_assignment.request.privileged', 'PERM-ACC-023', 'ACC'),
    ('role_assignment.approve.privileged', 'PERM-ACC-024', 'ACC'),
    ('role.configure', 'PERM-ACC-032', 'ACC'),
    ('member.suspend.organization', 'PERM-ACC-044', 'ACC'),
    ('role.read', 'PERM-ACC-045', 'ACC'),
    ('approval.read', 'PERM-ACC-051', 'ACC'),
    ('approval.decide', 'PERM-ACC-052', 'ACC'),
    ('approval.cancel.own', 'PERM-ACC-054', 'ACC'),
    ('invitation.respond.own', 'PERM-ACC-057', 'ACC');

INSERT INTO role_permissions (role_code, permission_code) VALUES
    ('CUSTOMER', 'organization.create'), ('ORGANIZER', 'organization.create'), ('VENUE_MANAGER', 'organization.create'),
    ('STAFF', 'organization.create'), ('ACCOUNTANT', 'organization.create'), ('ANALYST', 'organization.create'),
    ('ORGANIZER', 'organization.read'), ('VENUE_MANAGER', 'organization.read'), ('ACCOUNTANT', 'organization.read'),
    ('ANALYST', 'organization.read'), ('OPERATOR', 'organization.read'), ('ADMIN', 'organization.read'),
    ('SUPER_ADMIN', 'organization.read'),
    ('ORGANIZER', 'organization.update.organization'),
    ('ADMIN', 'organization.verify'), ('SUPER_ADMIN', 'organization.verify'),
    ('ADMIN', 'organization.suspend'), ('SUPER_ADMIN', 'organization.suspend'),
    ('ORGANIZER', 'member.read.organization'), ('VENUE_MANAGER', 'member.read.organization'),
    ('ACCOUNTANT', 'member.read.organization'), ('ANALYST', 'member.read.organization'),
    ('ADMIN', 'member.read.organization'), ('SUPER_ADMIN', 'member.read.organization'),
    ('ORGANIZER', 'member.invite.organization'),
    ('ORGANIZER', 'member.remove.organization'),
    ('ORGANIZER', 'role_assignment.manage.organization'),
    ('SUPER_ADMIN', 'role_assignment.manage.platform'),
    ('SUPER_ADMIN', 'role_assignment.request.privileged'),
    ('SUPER_ADMIN', 'role_assignment.approve.privileged'),
    ('SUPER_ADMIN', 'role.configure'),
    ('ORGANIZER', 'member.suspend.organization'),
    ('ORGANIZER', 'role.read'), ('OPERATOR', 'role.read'), ('ADMIN', 'role.read'), ('SUPER_ADMIN', 'role.read'),
    ('ORGANIZER', 'approval.read'), ('VENUE_MANAGER', 'approval.read'), ('ACCOUNTANT', 'approval.read'),
    ('OPERATOR', 'approval.read'), ('ADMIN', 'approval.read'), ('SUPER_ADMIN', 'approval.read'),
    ('ORGANIZER', 'approval.decide'), ('ACCOUNTANT', 'approval.decide'), ('OPERATOR', 'approval.decide'),
    ('ADMIN', 'approval.decide'), ('SUPER_ADMIN', 'approval.decide'),
    ('ORGANIZER', 'approval.cancel.own'), ('VENUE_MANAGER', 'approval.cancel.own'), ('ACCOUNTANT', 'approval.cancel.own'),
    ('OPERATOR', 'approval.cancel.own'), ('ADMIN', 'approval.cancel.own'), ('SUPER_ADMIN', 'approval.cancel.own'),
    ('AUTHENTICATED', 'invitation.respond.own');

-- RO 172..176: policy một cấp của MOD-01.
INSERT INTO approval_policies (subject_type, version, owning_module, scope_type, level_count, level1_approver_permission) VALUES
    ('ORGANIZATION_VERIFICATION', 1, 'ACC', 'PLATFORM', 1, 'organization.verify'),
    ('ROLE_ASSIGNMENT', 1, 'ACC', 'PLATFORM', 1, 'role_assignment.approve.privileged'),
    ('ROLE_PERMISSION_CHANGE', 1, 'ACC', 'PLATFORM', 1, 'role.configure');

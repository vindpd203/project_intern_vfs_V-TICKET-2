-- FEAT-ACC-024: chuyển quyền sở hữu tổ chức (BR-ACC-046); version thành viên làm khóa event identity.member.*.
CREATE TABLE organization_ownership_transfers (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations (id),
    from_user_id    UUID NOT NULL REFERENCES users (id),
    to_user_id      UUID NOT NULL REFERENCES users (id),
    message         TEXT CHECK (char_length(message) <= 500),
    status          TEXT NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'ACCEPTED', 'DECLINED', 'CANCELLED', 'EXPIRED')),
    expires_at      TIMESTAMPTZ NOT NULL,
    responded_at    TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    CHECK (from_user_id <> to_user_id)
);
CREATE UNIQUE INDEX ownership_transfers_one_pending ON organization_ownership_transfers (organization_id) WHERE status = 'PENDING';
CREATE INDEX ownership_transfers_due ON organization_ownership_transfers (expires_at) WHERE status = 'PENDING';

ALTER TABLE organization_members ADD COLUMN version INT NOT NULL DEFAULT 1;

INSERT INTO permissions (code, perm_id, owning_module) VALUES
    ('organization.transfer_ownership.organization', 'PERM-ACC-042', 'ACC'),
    ('organization.ownership.accept.own', 'PERM-ACC-043', 'ACC');
-- Người nhận kiểm ở use case (đúng to_user_id, còn là Organizer ACTIVE) nên quyền Own cấp cho mọi người đã đăng nhập.
INSERT INTO role_permissions (role_code, permission_code) VALUES
    ('ORGANIZER', 'organization.transfer_ownership.organization'),
    ('AUTHENTICATED', 'organization.ownership.accept.own');

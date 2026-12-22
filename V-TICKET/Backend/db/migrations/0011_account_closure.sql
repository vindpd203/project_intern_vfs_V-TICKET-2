-- FEAT-ACC-015 khóa/mở khóa (BR-ACC-025, 027) và FEAT-ACC-021 tự khóa/xóa tài khoản (BR-ACC-041, 042).
ALTER TABLE users
    ADD COLUMN lock_reason_code TEXT CHECK (lock_reason_code IN ('FRAUD', 'BOT', 'ABUSE', 'SECURITY', 'USER_REQUEST', 'OTHER')),
    ADD COLUMN locked_by        UUID REFERENCES users (id),
    ADD COLUMN locked_at        TIMESTAMPTZ;

CREATE TABLE account_closure_requests (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id      UUID NOT NULL REFERENCES users (id),
    type         TEXT NOT NULL CHECK (type IN ('LOCK', 'DELETE')),
    status       TEXT NOT NULL CHECK (status IN ('PENDING', 'COMPLETED', 'CANCELLED')),
    reason       TEXT CHECK (char_length(reason) <= 500),
    scheduled_at TIMESTAMPTZ,
    created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
    decided_at   TIMESTAMPTZ,
    CHECK (status <> 'PENDING' OR (type = 'DELETE' AND scheduled_at IS NOT NULL))
);
CREATE UNIQUE INDEX account_closure_one_pending ON account_closure_requests (user_id) WHERE status = 'PENDING';
CREATE INDEX account_closure_due ON account_closure_requests (scheduled_at) WHERE status = 'PENDING';

INSERT INTO permissions (code, perm_id, owning_module) VALUES
    ('user.lock', 'PERM-ACC-027', 'ACC'),
    ('user.unlock', 'PERM-ACC-028', 'ACC'),
    ('account.close.own', 'PERM-ACC-038', 'ACC');
INSERT INTO role_permissions (role_code, permission_code) VALUES
    ('ADMIN', 'user.lock'), ('SUPER_ADMIN', 'user.lock'),
    ('ADMIN', 'user.unlock'), ('SUPER_ADMIN', 'user.unlock'),
    ('AUTHENTICATED', 'account.close.own');

-- FEAT-ACC-011 đổi email (BR-ACC-017) + locale, FEAT-ACC-014 break-glass (BR-ACC-031),
-- FEAT-ACC-025 giới hạn phiên theo role (BR-ACC-045), FEAT-ACC-015 tìm kiếm tài khoản (BR-ACC-058).

ALTER TABLE users
    ADD COLUMN pending_email TEXT CHECK (pending_email = lower(pending_email)),
    ADD COLUMN locale        TEXT NOT NULL DEFAULT 'vi' CHECK (locale IN ('vi', 'en'));

-- BR-ACC-045 mặc định đề xuất; không thu hồi hồi tố phiên đang có.
UPDATE roles SET max_active_sessions = 5 WHERE code IN ('ORGANIZER', 'VENUE_MANAGER', 'ACCOUNTANT', 'ANALYST');
UPDATE roles SET max_active_sessions = 2 WHERE code = 'STAFF';
UPDATE roles SET max_active_sessions = 3, session_limit_action = 'DENY_NEW' WHERE code IN ('OPERATOR', 'ADMIN', 'SUPER_ADMIN');

CREATE TABLE break_glass_grants (
    id        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id   UUID NOT NULL REFERENCES users (id),
    reason    TEXT NOT NULL CHECK (char_length(reason) BETWEEN 10 AND 1000),
    starts_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    ends_at   TIMESTAMPTZ NOT NULL,
    ended_at  TIMESTAMPTZ,
    CHECK (ends_at > starts_at AND ends_at <= starts_at + interval '60 minutes'),
    CHECK (ended_at IS NULL OR ended_at >= starts_at)
);
CREATE UNIQUE INDEX break_glass_active ON break_glass_grants (user_id) WHERE ended_at IS NULL;
CREATE INDEX break_glass_due ON break_glass_grants (ends_at) WHERE ended_at IS NULL;
REVOKE DELETE ON break_glass_grants FROM vticket_app;

INSERT INTO permissions (code, perm_id, owning_module) VALUES
    ('user.list.platform', 'PERM-ACC-026', 'ACC'),
    ('break_glass.activate', 'PERM-ACC-031', 'ACC'),
    ('session_policy.configure', 'PERM-ACC-041', 'ACC');

-- PERM-ACC-026: OPERATOR Conditional (incidentId/supportCaseId bắt buộc, kiểm ở use case).
INSERT INTO role_permissions (role_code, permission_code) VALUES
    ('ADMIN', 'user.list.platform'), ('SUPER_ADMIN', 'user.list.platform'), ('OPERATOR', 'user.list.platform'),
    ('SUPER_ADMIN', 'break_glass.activate'),
    ('SUPER_ADMIN', 'session_policy.configure');

-- Baseline từ db/schema.sql cũ (ADR-022). Giữ IF NOT EXISTS để DB đã tạo bảng lúc khởi động vẫn áp được.
-- File đã merge là bất biến (BR-OPS-006): thay đổi tiếp theo viết thành file mới.
-- Bảng MOD-01 theo docs/06-modules/01-account-identity/data-model.md; chỉ gồm cột mà các API đã làm cần dùng.

CREATE TABLE IF NOT EXISTS users (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email_normalized    TEXT NOT NULL UNIQUE,
    full_name           TEXT NOT NULL,
    status              TEXT NOT NULL DEFAULT 'PENDING_VERIFICATION' CHECK (status IN (
        'PENDING_VERIFICATION', 'ACTIVE', 'LOCKED', 'PENDING_DELETION', 'DELETED'
    )),
    email_verified_at   TIMESTAMPTZ,
    failed_login_count  INT NOT NULL DEFAULT 0,
    locked_until        TIMESTAMPTZ,
    lock_reason         TEXT,
    must_reset_password BOOLEAN NOT NULL DEFAULT false,
    version             INT NOT NULL DEFAULT 1,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    CHECK (status <> 'LOCKED' OR lock_reason IS NOT NULL)
);

-- Tách bảng để giới hạn quyền SELECT hash. credential_version là claim `ver` của JWT,
-- tăng khi đổi/đặt lại mật khẩu để access token cũ hết hiệu lực.
CREATE TABLE IF NOT EXISTS user_credentials (
    user_id             UUID PRIMARY KEY REFERENCES users (id),
    password_hash       TEXT NOT NULL,
    password_changed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    credential_version  INT NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS verification_tokens (
    id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id        UUID NOT NULL REFERENCES users (id),
    purpose        TEXT NOT NULL CHECK (purpose IN ('EMAIL_VERIFY', 'PASSWORD_RESET', 'EMAIL_CHANGE', 'ACCOUNT_REACTIVATE')),
    token_hash     BYTEA NOT NULL UNIQUE,
    target_email   TEXT,
    expires_at     TIMESTAMPTZ NOT NULL,
    consumed_at    TIMESTAMPTZ,
    invalidated_at TIMESTAMPTZ,
    created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);
-- Mỗi user chỉ có 1 token còn dùng được cho mỗi mục đích (BR-ACC-005, BR-ACC-010).
CREATE UNIQUE INDEX IF NOT EXISTS verification_tokens_one_open
    ON verification_tokens (user_id, purpose) WHERE consumed_at IS NULL AND invalidated_at IS NULL;

-- RBAC có phạm vi; scope PLATFORM thì scope_id NULL. granted_by NULL = hệ thống cấp.
CREATE TABLE IF NOT EXISTS role_assignments (
    id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id    UUID NOT NULL REFERENCES users (id),
    role_code  TEXT NOT NULL CHECK (role_code IN (
        'CUSTOMER', 'ORGANIZER', 'VENUE_MANAGER', 'STAFF', 'ACCOUNTANT',
        'OPERATOR', 'ANALYST', 'ADMIN', 'SUPER_ADMIN'
    )),
    scope_type TEXT NOT NULL CHECK (scope_type IN ('PLATFORM', 'ORGANIZATION', 'VENUE', 'EVENT', 'PERFORMANCE')),
    scope_id   UUID,
    status     TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'REVOKED', 'EXPIRED')),
    granted_by UUID REFERENCES users (id),
    granted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    expires_at TIMESTAMPTZ,
    CHECK ((scope_type = 'PLATFORM') = (scope_id IS NULL)),
    CHECK (granted_by IS NULL OR granted_by <> user_id)
);
CREATE UNIQUE INDEX IF NOT EXISTS role_assignments_one_active
    ON role_assignments (user_id, role_code, scope_type, scope_id) NULLS NOT DISTINCT WHERE status = 'ACTIVE';

-- device_id chưa có FK vì bảng devices chưa làm.
CREATE TABLE IF NOT EXISTS sessions (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id             UUID NOT NULL REFERENCES users (id),
    device_id           UUID,
    status              TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'REVOKED', 'EXPIRED')),
    auth_method         TEXT NOT NULL DEFAULT 'PASSWORD' CHECK (auth_method IN ('PASSWORD', 'PHONE_OTP', 'GOOGLE')),
    risk_level          TEXT NOT NULL DEFAULT 'LOW' CHECK (risk_level IN ('LOW', 'MEDIUM', 'HIGH')),
    ip_prefix           INET,
    user_agent          TEXT,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    last_used_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
    absolute_expires_at TIMESTAMPTZ NOT NULL,
    revoked_at          TIMESTAMPTZ,
    revoked_reason      TEXT
);
CREATE INDEX IF NOT EXISTS sessions_active_by_user ON sessions (user_id) WHERE status = 'ACTIVE';

-- replaced_by_id không có FK: token cũ được đánh dấu ROTATED trước khi chèn token mới
-- (partial UNIQUE bên dưới chỉ cho 1 token ACTIVE mỗi family).
CREATE TABLE IF NOT EXISTS refresh_tokens (
    id             UUID PRIMARY KEY,
    session_id     UUID NOT NULL REFERENCES sessions (id),
    family_id      UUID NOT NULL,
    token_hash     BYTEA NOT NULL UNIQUE,
    status         TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'ROTATED', 'REVOKED', 'EXPIRED')),
    replaced_by_id UUID,
    rotated_at     TIMESTAMPTZ,
    expires_at     TIMESTAMPTZ NOT NULL,
    created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS refresh_tokens_one_active ON refresh_tokens (family_id) WHERE status = 'ACTIVE';
CREATE INDEX IF NOT EXISTS refresh_tokens_by_session ON refresh_tokens (session_id);

-- Append-only; dùng để đếm số lần sai trong 15 phút (BR-ACC-006).
CREATE TABLE IF NOT EXISTS login_history (
    id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id     UUID REFERENCES users (id),
    method      TEXT NOT NULL CHECK (method IN ('PASSWORD', 'PHONE_OTP', 'GOOGLE', 'MFA', 'STEP_UP')),
    result      TEXT NOT NULL CHECK (result IN ('SUCCESS', 'FAILED', 'CHALLENGED', 'BLOCKED')),
    ip_prefix   INET,
    user_agent  TEXT,
    occurred_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS login_history_by_user ON login_history (user_id, occurred_at DESC);

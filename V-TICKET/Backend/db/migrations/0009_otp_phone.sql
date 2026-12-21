-- TASK-092: OTP (FEAT-ACC-018, BR-ACC-035) và đăng nhập bằng SĐT đã xác minh (BR-ACC-034).
ALTER TABLE users
    ADD COLUMN phone_normalized  TEXT CHECK (phone_normalized ~ '^\+[1-9][0-9]{7,14}$'),
    ADD COLUMN phone_verified_at TIMESTAMPTZ,
    ADD CHECK (phone_verified_at IS NULL OR phone_normalized IS NOT NULL);
-- SĐT chỉ là định danh đăng nhập khi đã xác minh; xác minh mới thắng (EC-ACC-030).
CREATE UNIQUE INDEX users_verified_phone ON users (phone_normalized) WHERE phone_verified_at IS NOT NULL;

-- Mã lưu HMAC-SHA-256(khóa bí mật, id:mã); đích chỉ lưu băm, trừ SĐT đang chờ xác minh (cần để ghi vào users).
-- step_up_*: token bước-tăng cấp sau khi xác minh STEP_UP, dùng một lần trong 5 phút.
CREATE TABLE otp_challenges (
    id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id            UUID NOT NULL REFERENCES users (id),
    purpose            TEXT NOT NULL CHECK (purpose IN ('PHONE_VERIFY', 'LOGIN', 'STEP_UP', 'SESSION_RESCUE')),
    channel            TEXT NOT NULL CHECK (channel IN ('SMS', 'EMAIL')),
    destination_hash   BYTEA NOT NULL,
    pending_phone      TEXT CHECK (pending_phone ~ '^\+[1-9][0-9]{7,14}$'),
    code_hash          BYTEA NOT NULL,
    attempt_count      SMALLINT NOT NULL DEFAULT 0 CHECK (attempt_count BETWEEN 0 AND 5),
    expires_at         TIMESTAMPTZ NOT NULL,
    consumed_at        TIMESTAMPTZ,
    invalidated_at     TIMESTAMPTZ,
    step_up_hash       BYTEA UNIQUE,
    step_up_expires_at TIMESTAMPTZ,
    created_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
    CHECK ((purpose = 'PHONE_VERIFY') = (pending_phone IS NOT NULL))
);
CREATE UNIQUE INDEX otp_challenges_one_open
    ON otp_challenges (user_id, purpose) WHERE consumed_at IS NULL AND invalidated_at IS NULL;
CREATE INDEX otp_challenges_by_destination ON otp_challenges (destination_hash, created_at);
CREATE INDEX otp_challenges_expiry ON otp_challenges (expires_at);

INSERT INTO permissions (code, perm_id, owning_module) VALUES ('otp.send', 'PERM-ACC-033', 'ACC');
INSERT INTO role_permissions (role_code, permission_code) VALUES ('AUTHENTICATED', 'otp.send');

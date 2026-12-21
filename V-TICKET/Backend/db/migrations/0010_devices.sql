-- TASK-093: thiết bị (FEAT-ACC-010, BR-ACC-016) và chấm rủi ro đăng nhập (FEAT-ACC-023, BR-ACC-044).
-- Thiết bị nhận diện bằng khóa ngẫu nhiên trong cookie `vt_device`/header `X-Device-Key`; DB chỉ lưu SHA-256.
CREATE TABLE devices (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id         UUID NOT NULL REFERENCES users (id),
    device_key_hash BYTEA NOT NULL UNIQUE,
    name            TEXT NOT NULL CHECK (char_length(name) BETWEEN 1 AND 100),
    platform        TEXT,
    first_seen_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
    last_seen_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
    removed_at      TIMESTAMPTZ
);
CREATE INDEX devices_by_user ON devices (user_id, last_seen_at) WHERE removed_at IS NULL;

ALTER TABLE sessions ADD FOREIGN KEY (device_id) REFERENCES devices (id);
CREATE INDEX sessions_by_device ON sessions (device_id) WHERE status = 'ACTIVE';
ALTER TABLE login_history ADD FOREIGN KEY (device_id) REFERENCES devices (id);

INSERT INTO permissions (code, perm_id, owning_module) VALUES ('device.manage.own', 'PERM-ACC-011', 'ACC');
INSERT INTO role_permissions (role_code, permission_code) VALUES ('AUTHENTICATED', 'device.manage.own');

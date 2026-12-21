-- TASK-093: lịch sử hoạt động (FEAT-ACC-016, API-ACC-040/041) và lịch sử đăng nhập (FEAT-ACC-022, API-ACC-059/060).
INSERT INTO permissions (code, perm_id, owning_module) VALUES
    ('activity.read.own', 'PERM-ACC-012', 'ACC'),
    ('login_history.read.own', 'PERM-ACC-039', 'ACC'),
    ('activity.read.platform', 'PERM-ACC-030', 'ACC'),
    ('login_history.read.platform', 'PERM-ACC-040', 'ACC');

INSERT INTO role_permissions (role_code, permission_code) VALUES
    ('AUTHENTICATED', 'activity.read.own'),
    ('AUTHENTICATED', 'login_history.read.own');
INSERT INTO role_permissions (role_code, permission_code)
SELECT r, p FROM unnest(ARRAY['OPERATOR', 'ADMIN', 'SUPER_ADMIN']) r,
                 unnest(ARRAY['activity.read.platform', 'login_history.read.platform']) p;

-- Nhật ký hoạt động = bộ lọc audit_logs theo người làm hoặc user bị tác động (BR-ACC-057).
CREATE INDEX audit_logs_by_subject_user ON audit_logs (resource_id, occurred_at) WHERE resource_type = 'user';

-- Cột login_history theo data-model §2 (BR-ACC-043/044); device_id gắn FK khi có bảng devices.
ALTER TABLE login_history
    ADD COLUMN failure_reason    TEXT,
    ADD COLUMN device_id         UUID,
    ADD COLUMN session_id        UUID,
    ADD COLUMN identifier_hash   BYTEA,
    ADD COLUMN risk_level        TEXT CHECK (risk_level IN ('LOW', 'MEDIUM', 'HIGH')),
    ADD COLUMN risk_signals      TEXT[],
    ADD COLUMN user_confirmation TEXT CHECK (user_confirmation IN ('CONFIRMED', 'DENIED'));

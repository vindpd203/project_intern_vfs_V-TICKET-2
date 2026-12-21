-- FEAT-ACC-027: hồ sơ vi phạm (BR-ACC-051).
CREATE TABLE account_violations (
    id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id           UUID NOT NULL REFERENCES users (id),
    source            TEXT NOT NULL CHECK (source IN ('MANUAL_REPORT', 'FAE_RISK', 'AIM_ANOMALY', 'SUPPORT_CASE')),
    category          TEXT NOT NULL CHECK (category IN ('BOT', 'SCALPING', 'FRAUD', 'ABUSE', 'ACCOUNT_SHARING', 'OTHER')),
    severity          TEXT NOT NULL CHECK (severity IN ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')),
    description       TEXT NOT NULL CHECK (char_length(description) <= 2000),
    status            TEXT NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'ACTIONED', 'DISMISSED')),
    evidence_refs     TEXT[] NOT NULL DEFAULT '{}',
    source_event_ids  UUID[] NOT NULL DEFAULT '{}',
    signal_count      INT NOT NULL DEFAULT 1,
    event_id          UUID,
    reported_by       UUID REFERENCES users (id),
    resolved_by       UUID REFERENCES users (id),
    resolution_action TEXT CHECK (resolution_action IN ('DISMISS', 'WARN', 'LOCK')),
    resolution_reason TEXT,
    resolved_at       TIMESTAMPTZ,
    version           INT NOT NULL DEFAULT 1,
    created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
    CHECK (resolved_by IS NULL OR reported_by IS NULL OR resolved_by <> reported_by),
    CHECK ((status = 'OPEN') = (resolution_action IS NULL))
);
-- Gộp tín hiệu: mỗi (user, nguồn, loại) tối đa một vi phạm OPEN (EC-ACC-031). Khác data-model (user, loại):
-- tách theo nguồn để tín hiệu FAE và AIM không trộn (TC-ACC-095).
CREATE UNIQUE INDEX account_violations_one_open ON account_violations (user_id, source, category) WHERE status = 'OPEN';
CREATE INDEX account_violations_by_status ON account_violations (status, severity, created_at DESC);

-- BR-ACC-050: lịch sử quyền bất biến. App không DELETE, chỉ UPDATE các cột thu hồi.
REVOKE DELETE ON role_assignments, role_permission_changes FROM vticket_app;
REVOKE UPDATE ON role_assignments FROM vticket_app;
GRANT UPDATE (status, revoked_by, revoked_at, revoke_reason) ON role_assignments TO vticket_app;

INSERT INTO permissions (code, perm_id, owning_module) VALUES
    ('permission_history.read.organization', 'PERM-ACC-046', 'ACC'),
    ('permission_history.read.platform', 'PERM-ACC-047', 'ACC'),
    ('violation.read.platform', 'PERM-ACC-048', 'ACC'),
    ('violation.report', 'PERM-ACC-049', 'ACC'),
    ('violation.resolve.platform', 'PERM-ACC-050', 'ACC');
-- shortcut: OPERATOR (048, chỉ vi phạm gắn incidentId) và ORGANIZER (049, user có đơn/vé của tổ chức) là Conditional,
-- cần dữ liệu sự cố/đơn của MOD-15/MOD-08 chưa có → chưa cấp; cấp khi có service kiểm điều kiện.
INSERT INTO role_permissions (role_code, permission_code) VALUES
    ('ORGANIZER', 'permission_history.read.organization'),
    ('ADMIN', 'permission_history.read.platform'), ('SUPER_ADMIN', 'permission_history.read.platform'),
    ('ADMIN', 'violation.read.platform'), ('SUPER_ADMIN', 'violation.read.platform'),
    ('OPERATOR', 'violation.report'), ('ADMIN', 'violation.report'), ('SUPER_ADMIN', 'violation.report'),
    ('ADMIN', 'violation.resolve.platform'), ('SUPER_ADMIN', 'violation.resolve.platform');

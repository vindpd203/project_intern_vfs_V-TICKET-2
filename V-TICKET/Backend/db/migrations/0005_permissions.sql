-- TASK-036a: danh mục permission và ánh xạ role → permission (MOD-01 data-model §3; ADR-020 O2).
-- `AUTHENTICATED` là role ngầm định của mọi người đã đăng nhập (kể cả chưa xác thực email), mang các quyền Own
-- (roles-permissions MOD-01: "các quyền tài khoản cá nhân (Own) áp dụng cho mọi role đã đăng nhập"). Không gán qua role_assignments.
CREATE TABLE permissions (
    code          TEXT PRIMARY KEY CHECK (code ~ '^[a-z_]+(\.[a-z_]+)+$'),
    perm_id       TEXT NOT NULL UNIQUE CHECK (perm_id ~ '^PERM-[A-Z]{3}-[0-9]{3}$'),
    owning_module TEXT NOT NULL,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE role_permissions (
    role_code       TEXT NOT NULL CHECK (role_code IN (
        'AUTHENTICATED', 'CUSTOMER', 'ORGANIZER', 'VENUE_MANAGER', 'STAFF', 'ACCOUNTANT',
        'OPERATOR', 'ANALYST', 'ADMIN', 'SUPER_ADMIN'
    )),
    permission_code TEXT NOT NULL REFERENCES permissions (code),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (role_code, permission_code)
);

-- Chỉ seed permission đang có route dùng; module khác seed khi thêm route (test T4b đối chiếu).
INSERT INTO permissions (code, perm_id, owning_module) VALUES
    ('password.change.own', 'PERM-ACC-006', 'ACC'),
    ('profile.read.own', 'PERM-ACC-007', 'ACC'),
    ('profile.update.own', 'PERM-ACC-008', 'ACC'),
    ('session.manage.own', 'PERM-ACC-010', 'ACC'),
    ('auth.logout_all.own', 'PERM-ACC-035', 'ACC');

INSERT INTO role_permissions (role_code, permission_code)
SELECT 'AUTHENTICATED', code FROM permissions;

-- Danh mục quyền chỉ đổi qua migration (sau này qua role_permission_changes đã duyệt, BR-ACC-049): app chỉ đọc.
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON permissions, role_permissions FROM vticket_app;

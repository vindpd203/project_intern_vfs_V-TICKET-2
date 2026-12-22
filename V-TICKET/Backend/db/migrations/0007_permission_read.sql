-- TASK-036b: API-ACC-042 `GET /me/permissions` cần PERM-ACC-025 (Own cho mọi role đã đăng nhập).
INSERT INTO permissions (code, perm_id, owning_module) VALUES ('role_assignment.read', 'PERM-ACC-025', 'ACC');
INSERT INTO role_permissions (role_code, permission_code) VALUES ('AUTHENTICATED', 'role_assignment.read');

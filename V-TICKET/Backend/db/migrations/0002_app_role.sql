-- Role nhóm cho process `api` (data-model MOD-14 §5): chỉ DML, không DDL.
-- Role đăng nhập (APP_DB_USER) do `dist/migrate.js` tạo và gán vào nhóm này, vì mật khẩu không được nằm trong file.
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'vticket_app') THEN
        CREATE ROLE vticket_app NOLOGIN;
    END IF;
END
$$;

GRANT USAGE ON SCHEMA public TO vticket_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO vticket_app;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO vticket_app;
-- Bảng tạo bởi migration sau (cùng role migrator) tự có quyền DML.
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO vticket_app;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT USAGE, SELECT ON SEQUENCES TO vticket_app;

-- App chỉ đọc lịch sử migration (readiness), không sửa.
REVOKE INSERT, UPDATE, DELETE ON schema_migrations FROM vticket_app;

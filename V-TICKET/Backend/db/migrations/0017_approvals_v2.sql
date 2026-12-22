-- FEAT-ACC-028/029 spec v2: API-ACC-074 (Idempotency-Key + snapshot), policy nhiều phiên bản (API-ACC-079/080),
-- lịch sử phê duyệt bất biến (BR-ACC-055), buộc đặt lại mật khẩu (API-ACC-039).

ALTER TABLE approval_requests
    ADD COLUMN idempotency_key TEXT CHECK (char_length(idempotency_key) BETWEEN 8 AND 128),
    ADD COLUMN request_hash    TEXT,
    ADD COLUMN amount_vnd      BIGINT CHECK (amount_vnd >= 0),
    ADD CHECK ((idempotency_key IS NULL) = (request_hash IS NULL));
CREATE UNIQUE INDEX approval_requests_idempotency ON approval_requests (requested_by, idempotency_key)
    WHERE idempotency_key IS NOT NULL;
CREATE INDEX approval_requests_due ON approval_requests (expires_at) WHERE status = 'PENDING';

-- Không FK tới users: clearDatabase của test TRUNCATE users CASCADE sẽ xóa luôn policy seed.
ALTER TABLE approval_policies
    ADD COLUMN created_by UUID,
    ADD COLUMN created_at TIMESTAMPTZ NOT NULL DEFAULT now();

-- BR-ACC-055: bước đã quyết định không sửa được; request/bước không bị xóa.
CREATE FUNCTION approval_steps_immutable() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    IF OLD.decision IS NOT NULL THEN
        RAISE EXCEPTION 'approval_step % đã quyết định, không sửa được', OLD.id USING ERRCODE = '42501';
    END IF;
    RETURN NEW;
END $$;
CREATE TRIGGER approval_steps_immutable BEFORE UPDATE ON approval_steps
    FOR EACH ROW EXECUTE FUNCTION approval_steps_immutable();
REVOKE DELETE ON approval_steps, approval_requests, approval_policies FROM vticket_app;

INSERT INTO permissions (code, perm_id, owning_module) VALUES
    ('user.force_credential_reset', 'PERM-ACC-029', 'ACC'),
    ('approval.request', 'PERM-ACC-053', 'ACC'),
    ('approval_policy.read', 'PERM-ACC-055', 'ACC'),
    ('approval_policy.configure', 'PERM-ACC-056', 'ACC');

-- PERM-ACC-053 Conditional: ApprovalSubjectPort của module sở hữu xác nhận người yêu cầu được thao tác đối tượng.
INSERT INTO role_permissions (role_code, permission_code) VALUES
    ('ADMIN', 'user.force_credential_reset'), ('SUPER_ADMIN', 'user.force_credential_reset'),
    ('ORGANIZER', 'approval.request'), ('VENUE_MANAGER', 'approval.request'), ('ACCOUNTANT', 'approval.request'),
    ('OPERATOR', 'approval.request'), ('ADMIN', 'approval.request'), ('SUPER_ADMIN', 'approval.request'),
    ('ADMIN', 'approval_policy.read'), ('SUPER_ADMIN', 'approval_policy.read'),
    ('SUPER_ADMIN', 'approval_policy.configure'),
    -- PERM-ACC-025: AUTHENTICATED chỉ Own (0007); Organizer xem trong tổ chức, Admin/SA toàn nền tảng (API-ACC-031).
    ('ORGANIZER', 'role_assignment.read'), ('ADMIN', 'role_assignment.read'), ('SUPER_ADMIN', 'role_assignment.read');

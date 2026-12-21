# Data Model — MOD-01 ACC

> Trạng thái: **Đề xuất** — [migration hiện tại](../../../Backend/db/migrations/) (versioned `0001`–`0018`, chưa commit, 21/12/2026) đã tạo: `users`, `user_credentials`, `verification_tokens`, `sessions`, `refresh_tokens`, `login_history`, `otp_challenges`, `devices`, `account_closure_requests`, `roles`, `role_assignments`, `organizations`, `organization_members`, `organization_invitations`, `approval_policies`, `approval_requests`, `approval_steps`, `role_assignment_requests`, `role_permission_changes`, `external_identities`, `permissions`, `role_permissions`, `user_profiles`, `notification_preferences`, `organization_ownership_transfers`, `account_violations`, `break_glass_grants`. Khác thiết kế: `vticket_app` không ghi thẳng `role_permissions`, chỉ qua hàm `SECURITY DEFINER apply_role_permission_change()` (chỉ áp khi yêu cầu đã APPROVED bởi người khác người tạo); `vticket_app` không DELETE `role_assignments`/`role_permission_changes`/`approval_*`/`break_glass_grants` và chỉ UPDATE cột thu hồi của `role_assignments`; trigger chặn sửa `approval_steps` đã quyết định; `approval_requests` thêm `idempotency_key`, `request_hash`, `amount_vnd` (API-ACC-074); `approval_policies` thêm `created_by`, `created_at` (không FK); `users.locale` CHECK `vi`/`en`; `user_profiles` thêm `version`, `notification_version`; `organization_members` thêm `version`; partial UNIQUE vi phạm OPEN theo `(user_id, source, category)` thay vì `(user_id, category)` để tín hiệu FAE/AIM và báo cáo tay không gộp lẫn. Bảng chính theo [domain-model.md §2](../../08-system-design/domain-model.md) — spec v2 bổ sung cho ACC: `user_profiles`, `notification_preferences`, `login_history`, `organization_invitations`, `approval_policies`, `approval_requests`, `approval_steps`. Bảng **bổ trợ nội bộ module** (không có trong domain-model, chỉ ACC đọc/ghi): `verification_tokens`, `role_assignment_requests`, `break_glass_grants`, và (spec v2) `otp_challenges`, `external_identities`, `account_closure_requests`, `organization_ownership_transfers`, `account_violations`, `role_permission_changes`.
> Quy ước: UUID PK (UUIDv7), `timestamptz` UTC, audit fields `created_at, created_by, updated_at, updated_by`; `version` cho optimistic lock khi có sửa đồng thời.

## 1. ER Diagram

```mermaid
erDiagram
    USERS ||--|| USER_CREDENTIALS : has
    USERS ||--o{ VERIFICATION_TOKENS : receives
    USERS ||--o{ MFA_FACTORS : enrolls
    USERS ||--o{ DEVICES : uses
    USERS ||--o{ SESSIONS : opens
    SESSIONS ||--o{ REFRESH_TOKENS : rotates
    DEVICES ||--o{ SESSIONS : hosts
    ORGANIZATIONS ||--o{ ORGANIZATION_MEMBERS : has
    USERS ||--o{ ORGANIZATION_MEMBERS : joins
    ORGANIZATIONS ||--o{ ORGANIZATION_INVITATIONS : sends
    ROLES ||--o{ ROLE_PERMISSIONS : grants
    PERMISSIONS ||--o{ ROLE_PERMISSIONS : included_in
    USERS ||--o{ ROLE_ASSIGNMENTS : holds
    ROLES ||--o{ ROLE_ASSIGNMENTS : assigned_as
    USERS ||--o{ ROLE_ASSIGNMENT_REQUESTS : targets
    USERS ||--o{ BREAK_GLASS_GRANTS : activates

    USERS {
        uuid id PK
        citext email_normalized UK
        citext pending_email
        text full_name
        text phone
        text phone_normalized UK
        timestamptz phone_verified_at
        text locale
        text_array accessibility_needs "Deprecated (ADR-014) - chuyen sang user_profiles"
        text status
        timestamptz email_verified_at
        int failed_login_count
        timestamptz locked_until
        text lock_reason
        text lock_reason_code
        uuid locked_by
        boolean must_reset_password
        int version
    }
    USER_CREDENTIALS {
        uuid user_id PK
        text password_hash
        timestamptz password_changed_at
    }
    VERIFICATION_TOKENS {
        uuid id PK
        uuid user_id FK
        text purpose
        bytea token_hash UK
        citext target_email
        timestamptz expires_at
        timestamptz consumed_at
    }
    MFA_FACTORS {
        uuid id PK
        uuid user_id FK
        text type
        bytea secret_encrypted
        bigint last_used_step
        text_array recovery_code_hashes
        timestamptz confirmed_at
    }
    DEVICES {
        uuid id PK
        uuid user_id FK
        bytea device_key_hash UK
        text name
        text platform
        timestamptz first_seen_at
        timestamptz last_seen_at
        timestamptz removed_at
    }
    SESSIONS {
        uuid id PK
        uuid user_id FK
        uuid device_id FK
        text status
        text auth_method
        text risk_level
        inet ip_prefix
        text user_agent
        timestamptz last_used_at
        timestamptz absolute_expires_at
        text revoked_reason
    }
    REFRESH_TOKENS {
        uuid id PK
        uuid session_id FK
        uuid family_id
        bytea token_hash UK
        text status
        uuid replaced_by_id
        timestamptz rotated_at
        timestamptz expires_at
    }
    ORGANIZATIONS {
        uuid id PK
        text name
        text legal_name
        text tax_code
        text type
        text status
        text status_reason
        boolean needs_owner
        uuid owner_user_id
        uuid verification_approval_id
        int version
    }
    ORGANIZATION_MEMBERS {
        uuid id PK
        uuid organization_id FK
        uuid user_id FK
        text status
        text suspended_reason
        timestamptz joined_at
        timestamptz left_at
    }
    ORGANIZATION_INVITATIONS {
        uuid id PK
        uuid organization_id FK
        citext email
        text role_code
        text scope_type
        uuid scope_id
        bytea token_hash UK
        text status
        timestamptz expires_at
    }
    ROLES {
        text code PK
        text name
        text allowed_scope_types
        int max_active_sessions
        text session_limit_action
    }
    PERMISSIONS {
        text code PK
        text perm_id UK
        text owning_module
    }
    ROLE_PERMISSIONS {
        text role_code PK
        text permission_code PK
    }
    ROLE_ASSIGNMENTS {
        uuid id PK
        uuid user_id FK
        text role_code FK
        text scope_type
        uuid scope_id
        text status
        uuid granted_by
        timestamptz granted_at
        timestamptz expires_at
        uuid request_id FK
        text resource_type
        uuid_array resource_ids
        uuid revoked_by
        timestamptz revoked_at
        text revoke_reason
    }
    ROLE_ASSIGNMENT_REQUESTS {
        uuid id PK
        text action
        uuid target_user_id FK
        text role_code
        uuid requested_by
        uuid decided_by
        text status
        text reason
        timestamptz expires_at
        uuid approval_request_id
    }
    BREAK_GLASS_GRANTS {
        uuid id PK
        uuid user_id FK
        text reason
        timestamptz starts_at
        timestamptz ends_at
        timestamptz ended_at
    }
```

### 1.1 ER bổ sung theo đặc tả v2

```mermaid
erDiagram
    USERS ||--o| USER_PROFILES : personalizes
    USERS ||--o{ NOTIFICATION_PREFERENCES : configures
    USERS ||--o{ LOGIN_HISTORY : records
    USERS ||--o{ OTP_CHALLENGES : receives
    USERS ||--o{ EXTERNAL_IDENTITIES : links
    USERS ||--o{ ACCOUNT_CLOSURE_REQUESTS : requests
    USERS ||--o{ ACCOUNT_VIOLATIONS : flagged_in
    ORGANIZATIONS ||--o{ ORGANIZATION_OWNERSHIP_TRANSFERS : transfers
    ROLES ||--o{ ROLE_PERMISSION_CHANGES : changes
    APPROVAL_POLICIES ||--o{ APPROVAL_REQUESTS : governs
    APPROVAL_REQUESTS ||--|{ APPROVAL_STEPS : contains
    USERS ||--o{ APPROVAL_REQUESTS : submits

    USER_PROFILES {
        uuid user_id PK
        text_array preferred_categories
        text_array preferred_cities
        uuid_array preferred_venue_ids
        bigint price_min_vnd
        bigint price_max_vnd
        text preferred_zone
        boolean prefer_aisle
        smallint default_party_size
        text_array accessibility_needs
        timestamptz accessibility_consent_at
        timestamptz personalization_consent_at
        int version
    }
    NOTIFICATION_PREFERENCES {
        uuid user_id PK
        text category PK
        text channel PK
        boolean enabled
        timestamptz updated_at
    }
    LOGIN_HISTORY {
        uuid id PK
        uuid user_id FK
        timestamptz occurred_at
        text method
        text result
        text failure_reason
        uuid device_id
        uuid session_id
        inet ip_prefix
        text country_code
        text risk_level
        text_array risk_signals
        text user_confirmation
    }
    OTP_CHALLENGES {
        uuid id PK
        uuid user_id FK
        text purpose
        text channel
        text destination_hash
        bytea code_hash
        smallint attempt_count
        timestamptz expires_at
        timestamptz consumed_at
        timestamptz invalidated_at
    }
    EXTERNAL_IDENTITIES {
        uuid id PK
        uuid user_id FK
        text provider
        text subject
        citext email_at_link
        timestamptz linked_at
    }
    ACCOUNT_CLOSURE_REQUESTS {
        uuid id PK
        uuid user_id FK
        text type
        text status
        text reason
        timestamptz scheduled_for
        timestamptz completed_at
        timestamptz cancelled_at
    }
    ORGANIZATION_OWNERSHIP_TRANSFERS {
        uuid id PK
        uuid organization_id FK
        uuid from_user_id
        uuid to_user_id
        text status
        timestamptz expires_at
        timestamptz responded_at
    }
    ACCOUNT_VIOLATIONS {
        uuid id PK
        uuid user_id FK
        text source
        text category
        text severity
        text status
        jsonb evidence_refs
        uuid_array source_event_ids
        uuid reported_by
        uuid resolved_by
        text resolution_action
        text resolution_reason
        timestamptz resolved_at
    }
    ROLE_PERMISSION_CHANGES {
        uuid id PK
        text role_code FK
        text_array add_permissions
        text_array remove_permissions
        text reason
        text status
        uuid requested_by
        uuid approval_request_id
        timestamptz applied_at
    }
    APPROVAL_POLICIES {
        text subject_type PK
        int version PK
        text owning_module
        text scope_type
        smallint level_count
        text level1_approver_permission
        text level2_approver_permission
        bigint two_level_threshold_vnd
        int ttl_hours
        boolean high_risk
        text status
    }
    APPROVAL_REQUESTS {
        uuid id PK
        text subject_type
        uuid subject_id
        int subject_version
        text subject_module
        int policy_version
        uuid organization_id
        uuid event_id
        uuid requested_by
        text reason
        jsonb summary
        bigint amount_vnd
        smallint level_count
        smallint current_level
        text status
        timestamptz expires_at
        timestamptz decided_at
        text idempotency_key
        int version
    }
    APPROVAL_STEPS {
        uuid id PK
        uuid request_id FK
        smallint level
        text approver_permission
        uuid requested_by
        uuid decided_by
        text decision
        text reason
        timestamptz decided_at
    }
```

## 2. Chi tiết bảng

| Bảng | Mục đích | Ràng buộc chính (PK/FK/UNIQUE/CHECK) | Index | Lifecycle |
|---|---|---|---|---|
| `users` | Danh tính | UNIQUE `email_normalized`; CHECK `status IN ('PENDING_VERIFICATION','ACTIVE','LOCKED','PENDING_DELETION','DELETED')` (spec v2 thêm 2 trạng thái cuối, FEAT-ACC-021); CHECK `status<>'LOCKED' OR lock_reason IS NOT NULL`; partial UNIQUE `phone_normalized WHERE phone_verified_at IS NOT NULL` (BR-ACC-034); `lock_reason_code` ∈ {`USER_REQUEST`, `ADMIN`, `VIOLATION`, …}; `accessibility_needs` Deprecated (ADR-014) → `user_profiles.accessibility_needs` | `(status)`; trigram trên `email_normalized` cho tra cứu Admin | Không xóa cứng; ẩn danh hóa theo FEAT-ACC-021 (`DELETED`) |
| `user_credentials` | Hash mật khẩu (tách bảng để giới hạn quyền SELECT); cột `credential_version` (bổ sung khi cài đặt 20/12/2026) là claim `ver` của JWT, tăng khi đổi/đặt lại mật khẩu | PK=FK `user_id` | — | Theo user |
| `verification_tokens` | Token EMAIL_VERIFY, PASSWORD_RESET, EMAIL_CHANGE, ACCOUNT_REACTIVATE (spec v2, mở lại tài khoản tự khóa) | UNIQUE `token_hash`; CHECK `purpose IN (...)`; partial UNIQUE `(user_id, purpose) WHERE consumed_at IS NULL AND invalidated_at IS NULL` | `(expires_at)` cho job dọn | Xóa sau 30 ngày |
| `mfa_factors` | TOTP | UNIQUE `(user_id, type) WHERE confirmed_at IS NOT NULL` | — | Xóa khi tắt 2FA (có audit) |
| `devices` | Thiết bị | UNIQUE `device_key_hash`; FK `user_id` | `(user_id, last_seen_at)` | `removed_at` mềm |
| `sessions` | Phiên | CHECK `status IN ('ACTIVE','REVOKED','EXPIRED')`; spec v2: `auth_method` ∈ {`PASSWORD`, `PHONE_OTP`, `GOOGLE`}, `risk_level` ∈ {`LOW`, `MEDIUM`, `HIGH`} | `(user_id) WHERE status='ACTIVE'` | Xóa 90 ngày sau khi kết thúc |
| `refresh_tokens` | Token xoay vòng | UNIQUE `token_hash`; CHECK `status IN ('ACTIVE','ROTATED','REVOKED','EXPIRED')`; partial UNIQUE `(family_id) WHERE status='ACTIVE'` (mỗi family 1 token ACTIVE) | `(session_id)` | Xóa 30 ngày sau khi hết hạn |
| `organizations` | Tổ chức | CHECK status ∈ {PENDING_VERIFICATION, ACTIVE, REJECTED, SUSPENDED}; partial UNIQUE `tax_code WHERE status IN ('ACTIVE','SUSPENDED')`; spec v2: `owner_user_id` (chủ sở hữu, phải là Organizer ACTIVE của tổ chức — kiểm tra ở domain), `verification_approval_id` (tham chiếu `approval_requests`) | `(status, created_at)` | Không xóa |
| `organization_members` | Thành viên | partial UNIQUE `(organization_id, user_id) WHERE status IN ('ACTIVE','SUSPENDED')`; spec v2: status thêm `SUSPENDED` + CHECK `status<>'SUSPENDED' OR suspended_reason IS NOT NULL` (BR-ACC-047) | `(user_id)` | Giữ lịch sử |
| `organization_invitations` | Lời mời | partial UNIQUE `(organization_id, email) WHERE status='PENDING'`; UNIQUE `token_hash` | `(expires_at) WHERE status='PENDING'` | Giữ 1 năm |
| `roles` | 10 role cố định (seed) | PK `code` ∈ {GUEST…SUPER_ADMIN}; spec v2: CHECK `max_active_sessions BETWEEN 1 AND 20`, `session_limit_action IN ('REVOKE_OLDEST','DENY_NEW')` (BR-ACC-045) | — | Seed, không xóa |
| `permissions` | Danh mục permission (seed từ các file roles-permissions) | PK `code`; UNIQUE `perm_id` (PERM-<CODE>-NNN) | — | Seed theo migration |
| `role_permissions` | Ánh xạ role → permission; `role_code` thêm giá trị ngầm định `AUTHENTICATED` mang quyền Own ([roles-permissions](roles-permissions.md)) | PK `(role_code, permission_code)` | — | Thay đổi qua PERM-ACC-032 và `role_permission_changes` đã duyệt (BR-ACC-049) |
| `role_assignments` | Scoped RBAC | CHECK `scope_type IN ('PLATFORM','ORGANIZATION','VENUE','EVENT','PERFORMANCE')`; CHECK `(scope_type='PLATFORM') = (scope_id IS NULL)`; CHECK `granted_by <> user_id`; partial UNIQUE `(user_id, role_code, scope_type, scope_id) WHERE status='ACTIVE'`; spec v2: CHECK `resource_type IS NULL OR resource_type IN ('GATE','SEAT_MAP')`, CHECK `(resource_type IS NULL) = (resource_ids IS NULL)`, CHECK `cardinality(resource_ids) <= 50`; `revoked_by/revoked_at/revoke_reason` cho lịch sử quyền (BR-ACC-048, BR-ACC-050) | `(user_id) WHERE status='ACTIVE'`; `(scope_type, scope_id)`; `(expires_at) WHERE status='ACTIVE'` | REVOKED/EXPIRED giữ lịch sử |
| `role_assignment_requests` | SOD-04 (spec v2: quyết định qua engine phê duyệt, `approval_request_id` tham chiếu `approval_requests`, loại `ROLE_ASSIGNMENT`) | CHECK `role_code IN ('ADMIN','SUPER_ADMIN')`; CHECK `decided_by IS NULL OR (decided_by <> requested_by AND decided_by <> target_user_id)`; CHECK `requested_by <> target_user_id` | `(status, expires_at)` | Giữ vĩnh viễn |
| `break_glass_grants` | Break-glass | CHECK `ends_at <= starts_at + interval '60 minutes'` | `(user_id) WHERE ended_at IS NULL` | Giữ vĩnh viễn |
| `user_profiles` | Hồ sơ cá nhân hóa: sở thích sự kiện, vị trí ghế yêu thích, nhu cầu tiếp cận (FEAT-ACC-019) | PK=FK `user_id`; CHECK `default_party_size BETWEEN 1 AND 6`; CHECK `accessibility_needs = '{}' OR accessibility_consent_at IS NOT NULL` (BR-ACC-039); CHECK `price_min_vnd <= price_max_vnd` | — | Xóa khi ẩn danh hóa user |
| `notification_preferences` | Ma trận loại × kênh (FEAT-ACC-020); MOD-14 đọc qua `IdentityQueryService` | PK `(user_id, category, channel)`; CHECK `channel IN ('IN_APP','EMAIL','SMS','PUSH')`; ràng buộc "loại bắt buộc còn ≥ 1 kênh" kiểm ở domain (BR-ACC-040) | — | Dòng không tồn tại = mặc định; xóa khi ẩn danh hóa |
| `login_history` | Mọi lần thử đăng nhập (FEAT-ACC-022, FEAT-ACC-023) | FK `user_id` (nullable khi định danh không tồn tại — chỉ lưu hash định danh); CHECK `method IN ('PASSWORD','PHONE_OTP','GOOGLE','MFA','STEP_UP')`; CHECK `result IN ('SUCCESS','FAILED','CHALLENGED','BLOCKED')`; CHECK `user_confirmation IS NULL OR user_confirmation IN ('CONFIRMED','DENIED')` | `(user_id, occurred_at DESC)` | Append-only; xóa sau 180 ngày (BR-ACC-043) |
| `otp_challenges` | Mã OTP (FEAT-ACC-018) | CHECK `purpose IN ('PHONE_VERIFY','LOGIN','STEP_UP','SESSION_RESCUE')`; CHECK `attempt_count <= 5`; partial UNIQUE `(user_id, purpose) WHERE consumed_at IS NULL AND invalidated_at IS NULL` | `(expires_at)` | Xóa sau 7 ngày |
| `external_identities` | Liên kết IdP (FEAT-ACC-017) | UNIQUE `(provider, subject)`; UNIQUE `(user_id, provider)`; CHECK `provider IN ('GOOGLE')` | — | Xóa khi hủy liên kết/ẩn danh hóa |
| `account_closure_requests` | Tự khóa/xóa tài khoản (FEAT-ACC-021) | CHECK `type IN ('LOCK','DELETE')`; CHECK `status IN ('PENDING','COMPLETED','CANCELLED')`; partial UNIQUE `(user_id) WHERE status='PENDING'` | `(scheduled_for) WHERE status='PENDING'` | Giữ vĩnh viễn (đã ẩn danh) |
| `organization_ownership_transfers` | Chuyển quyền sở hữu (FEAT-ACC-024) | CHECK `from_user_id <> to_user_id`; CHECK `status IN ('PENDING','ACCEPTED','DECLINED','CANCELLED','EXPIRED')`; partial UNIQUE `(organization_id) WHERE status='PENDING'` | `(expires_at) WHERE status='PENDING'` | Giữ vĩnh viễn |
| `account_violations` | Hồ sơ vi phạm (FEAT-ACC-027) | CHECK `status IN ('OPEN','ACTIONED','DISMISSED')`; CHECK `resolution_action IS NULL OR resolution_action IN ('DISMISS','WARN','LOCK')`; CHECK `resolved_by IS NULL OR reported_by IS NULL OR resolved_by <> reported_by`; partial UNIQUE `(user_id, category) WHERE status='OPEN'` (gộp tín hiệu, BR-ACC-051) | `(status, severity, created_at)` | Giữ vĩnh viễn |
| `role_permission_changes` | Yêu cầu thay đổi role → permission (FEAT-ACC-025) | CHECK `status IN ('PENDING_APPROVAL','APPLIED','REJECTED','CANCELLED','EXPIRED')`; partial UNIQUE `(role_code) WHERE status='PENDING_APPROVAL'` | — | Giữ vĩnh viễn (nguồn lịch sử quyền) |
| `approval_policies` | Chính sách phê duyệt theo loại đối tượng (FEAT-ACC-028); `subject_type` thuộc registry BR-ACC-052 (D9): `ORGANIZATION_VERIFICATION`, `ROLE_ASSIGNMENT`, `ROLE_PERMISSION_CHANGE`, `EVENT_REVIEW`, `EVENT_CANCELLATION`, `PROMOTION_BUDGET`, `SEAT_MAP_CHANGE`, `INVITATION_ISSUANCE`, `PRICE_TABLE`, `PRICING_POLICY`, `REFUND`, `REFUND_BATCH`, `SETTLEMENT`, `CHECKIN_EXCEPTION`, `RESALE_DISPUTE_REFUND`, `ML_MODEL_VERSION`, `RECOVERY_PLAN`, `LAB_RUN`, `RECOMMENDATION_PRESET`, `TWIN_CONFIG_PROMOTION`, `TTM_COMPENSATION` (seed policy; thêm loại mới bằng migration seed) | PK `(subject_type, version)`; partial UNIQUE `(subject_type) WHERE status='ACTIVE'`; CHECK `level_count IN (1,2)`; CHECK `level_count = 1 OR level2_approver_permission IS NOT NULL`; CHECK `two_level_threshold_vnd IS NULL OR level2_approver_permission IS NOT NULL` (1 cấp nâng thành 2 cấp khi `amount_vnd ≥ two_level_threshold_vnd`); CHECK `NOT high_risk OR level_count = 2` (BR-ACC-054); CHECK `ttl_hours BETWEEN 1 AND 720` | — | Phiên bản cũ giữ lại (request tham chiếu `policy_version`) |
| `approval_requests` | Yêu cầu phê duyệt (FEAT-ACC-028) | CHECK `status IN ('PENDING','APPROVED','REJECTED','CANCELLED','EXPIRED')`; CHECK `current_level BETWEEN 1 AND level_count`; partial UNIQUE `(subject_type, subject_id) WHERE status='PENDING'` (BR-ACC-052); UNIQUE `(requested_by, idempotency_key)` | `(status, expires_at)`; `(organization_id, status)`; `(subject_type, subject_id, created_at DESC)` | Append-only về nghiệp vụ; giữ vĩnh viễn |
| `approval_steps` | Bước duyệt (FEAT-ACC-029) | UNIQUE `(request_id, level)`; partial UNIQUE `(request_id, decided_by) WHERE decided_by IS NOT NULL` (hai cấp hai người khác nhau); CHECK `decided_by IS NULL OR decided_by <> requested_by` (`requested_by` sao chép từ request để CHECK cục bộ — BR-ACC-053); CHECK `decision IS NULL OR decision IN ('APPROVED','REJECTED')`; CHECK `decision <> 'REJECTED' OR char_length(reason) >= 10` | `(approver_permission) WHERE decision IS NULL` | Không sửa sau khi có `decision` |

`scope_id` không có FK vật lý tới `organizations`/`venues`/`events`/`performances` (khác module sở hữu); toàn vẹn kiểm tra ở domain qua service interface của EVT.

## 3. Ownership & quyền DB

| Đối tượng | Ghi | Đọc |
|---|---|---|
| Mọi bảng trên | Chỉ ACC | Module khác **không** đọc trực tiếp; dùng `IdentityQueryService` (effective permissions, thông tin user che PII) |
| `user_credentials`, `mfa_factors` | ACC (DB role riêng `acc_secrets` nếu khả thi) | Chỉ luồng xác thực |
| `audit_logs`, `outbox_messages` | Shared kernel (INSERT) | TTM, audit viewer; nhật ký hoạt động người dùng (FEAT-ACC-016) là bộ lọc theo `actor_user_id`, tìm kiếm/xuất do MOD-20 sở hữu |
| `user_profiles`, `notification_preferences` | Chỉ ACC | Module gợi ý ghế/phục hồi (MOD-06, MOD-18, MOD-11, MOD-12) và Notification Center MOD-14 qua `IdentityQueryService` |
| `approval_*` | Chỉ ACC (`ApprovalService`) | Module sở hữu đối tượng qua `ApprovalService`/sự kiện `identity.approval.*`; không đọc bảng trực tiếp |

## 4. Transaction boundaries

| Thao tác | Trong 1 transaction | Khóa |
|---|---|---|
| Đăng ký | `users` + `user_credentials` + `verification_tokens` + outbox | Unique constraint |
| Đăng nhập | UPDATE bộ đếm + INSERT session/refresh + revoke phiên vượt giới hạn | Row lock `users` |
| Refresh | Rotate token + insert token mới (hoặc revoke family) | `SELECT … FOR UPDATE` `refresh_tokens` |
| Đặt lại mật khẩu | Credential + consume token + revoke sessions | Row lock `users` |
| Gỡ thành viên / thu hồi ORGANIZER | Đếm Organizer + update member + revoke assignments + outbox | `SELECT … FOR UPDATE` `organizations` |
| Duyệt role đặc quyền | Request APPROVED + assignment + outbox | Row lock request; với SUPER_ADMIN: advisory lock `platform_super_admins` khi đếm min 2 |
| Khóa tài khoản | Status + revoke sessions + outbox + audit | Row lock `users` |
| Đăng nhập SĐT/OTP, Google (spec v2) | Consume OTP / upsert `external_identities` + kiểm giới hạn phiên + INSERT session + `login_history` + outbox (nếu rủi ro MEDIUM/HIGH) | Row lock `users`; `SELECT … FOR UPDATE` `otp_challenges` |
| Hoàn tất xóa tài khoản | Kiểm lại điều kiện chặn + ẩn danh `users`/xóa `user_profiles`, `notification_preferences`, `external_identities` + `account_closure_requests` COMPLETED + outbox `identity.user.deleted` | Row lock `users` |
| Chấp nhận chuyển quyền sở hữu | Transfer ACCEPTED + `organizations.owner_user_id` + outbox + audit | `SELECT … FOR UPDATE` `organizations` rồi transfer |
| Gửi yêu cầu phê duyệt | (Transaction của module sở hữu) đối tượng → `PENDING_APPROVAL` + `approval_requests` + `approval_steps` cấp 1 + outbox `identity.approval.requested` | Partial unique `(subject_type, subject_id)` |
| Quyết định bước phê duyệt | Step decision + request status/current_level + outbox (`step_approved`/`approved`/`rejected`) + audit; đối tượng của ACC cập nhật cùng transaction | `SELECT … FOR UPDATE` `approval_requests` (người sau nhận 409) |
| Áp dụng thay đổi role-permission | `role_permissions` + `role_permission_changes` APPLIED + outbox `identity.role_permission.changed` | Row lock change |
| Xử lý vi phạm `LOCK` | Violation ACTIONED + luồng khóa tài khoản (status + revoke sessions) + outbox | Row lock violation rồi `users` |

## 5. Audit fields

Mọi bảng có `created_at, created_by, updated_at, updated_by`; `users` và `organizations` có `version`. Hành động nhạy cảm còn ghi `audit_logs` (BR-ACC-028). Chi tiết data dictionary: [data-dictionary.md](../../09-database/data-dictionary.md).

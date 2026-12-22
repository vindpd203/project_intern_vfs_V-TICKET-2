# API Specification — MOD-01 ACC

> Base `/api/v1`, JSON camelCase, lỗi RFC 9457 `application/problem+json` với `code` `ACC_*`. API chưa ghi khác là **⬜ Planned**. 72 API đã có code trong `Backend/src/modules/identity` và test tích hợp trên PostgreSQL (Jest cục bộ 196/196, 33 suite, ngày 22/12/2026; chưa làm: MFA API-ACC-005/013/014/015 theo quyết định PO, avatar API-ACC-050/051 chờ MOD-14 lưu trữ; `e10ad6c`, nhánh `feature/01-account-identity`), [hợp đồng đang chạy](../../10-api/openapi.json), bản sửa BR-ACC-024/025 đang chờ CI, nên trạng thái là 🔍 In Review / 🔄 In Progress, chưa phải Completed. API-ACC-018/049: bản cài đặt trả 204 không có body.
> Auth: `Bearer` = JWT access token (ES256, 15 phút, claim `sub`, `sid`, `ver`); `Cookie` = `vt_refresh` (httpOnly, Secure, SameSite=Strict, Path=`/api/v1/auth`); `None` = công khai.
> `Idempotency-Key` theo quy ước chung chỉ bắt buộc cho hold/đơn/thanh toán/hoàn tiền — ACC không tạo các đối tượng đó; các API ACC được thiết kế idempotent tự nhiên hoặc có unique constraint. Ngoại lệ (spec v2): API-ACC-074 tạo yêu cầu phê duyệt **bắt buộc** `Idempotency-Key` vì thường được gọi từ luồng hoàn tiền hàng loạt/thanh quyết toán.
> API-ACC-044..080 bổ sung theo đặc tả v2; API-ACC-081 bổ sung 21/12/2026 (gửi lại link mở lại tài khoản). API-ACC-025, API-ACC-034, API-ACC-035 **Deprecated (ADR-014) → API-ACC-077** (quyết định qua engine phê duyệt chung).

## 1. Danh mục API

### 1.1. Xác thực & phiên

| API | Method & Path | Auth | Permission | Request | Response | BR | Lỗi chính | Transaction | Status |
|---|---|---|---|---|---|---|---|---|---|
| API-ACC-001 | `POST /auth/register` | None | PERM-ACC-001 | body `{email, password, fullName, phone?, acceptTerms}` | 202 `{message}` | BR-ACC-001, 002, 003, 007, 029 | 422 `ACC_VALIDATION_FAILED`, 422 `ACC_WEAK_PASSWORD`, 429 `ACC_RATE_LIMITED` | 1 TX + outbox | 🔍 In Review (`Backend/test/identity/account-extras.spec.ts`; nhận `phone?` lưu chưa xác minh; lỗi validation vẫn trả 400 `GEN_VALIDATION_FAILED`) |
| API-ACC-002 | `POST /auth/verify-email` | None | PERM-ACC-004 | body `{token}` | 200 `{status:"ACTIVE"}` | BR-ACC-004, 005 | 400 `ACC_TOKEN_INVALID`, 410 `ACC_TOKEN_EXPIRED` | 1 TX + outbox; token EMAIL_CHANGE (đổi email, API-ACC-012) → outbox `identity.user.email_changed` | 🔍 In Review (`Backend/test/identity/`) |
| API-ACC-003 | `POST /auth/verify-email/resend` | None | PERM-ACC-004 | body `{email}` | 202 kể cả hết quota, email lạ hoặc không chờ xác minh | BR-ACC-005, 007 | 400 nếu body sai, không trả 429 cho quota email | 1 TX | 🔍 In Review (`Backend/test/identity/`) |
| API-ACC-004 | `POST /auth/login` | None | PERM-ACC-002 | body `{identifier, password}` — `identifier` là email hoặc SĐT E.164 đã xác minh (spec v2; trường `email` cũ vẫn nhận); header `X-Device-Key?`; phản hồi có thể là `{challengeRequired:true, otpId}` khi rủi ro `HIGH` (BR-ACC-044) | 200 `{accessToken, expiresIn, user}` + cookie, hoặc 200 `{mfaRequired:true, mfaToken}` | BR-ACC-006, 007, 008, 013, 015, 029 | 401 `ACC_INVALID_CREDENTIALS`, 423 `ACC_TEMPORARILY_LOCKED`, 423 `ACC_ACCOUNT_LOCKED`, 403 `ACC_MFA_ENROLLMENT_REQUIRED`, 429 | 1 TX | 🔍 In Review (`Backend/test/identity/otp.spec.ts`, `Backend/test/identity/account-extras.spec.ts`; `identifier` email/SĐT đã xác minh, giới hạn phiên theo role 409 `ACC_SESSION_LIMIT_REACHED`, 403 `ACC_PASSWORD_RESET_REQUIRED` sau API-ACC-039; chưa MFA) |
| API-ACC-005 | `POST /auth/mfa/verify` | None (mfaToken) | PERM-ACC-002 | body `{mfaToken, code?, recoveryCode?}` | 200 như API-ACC-004 | BR-ACC-014 | 401 `ACC_MFA_INVALID_CODE`, 410 `ACC_TOKEN_EXPIRED` | 1 TX | ⬜ Planned |
| API-ACC-006 | `POST /auth/refresh` | Cookie | — | header `X-Requested-With: vticket` | 200 `{accessToken, expiresIn}` + cookie mới | BR-ACC-008, 009, 012 | 401 `ACC_SESSION_EXPIRED`, 401 `ACC_REFRESH_REUSED`, 409 `ACC_REFRESH_CONFLICT`, 423 `ACC_ACCOUNT_LOCKED` | 1 TX, `FOR UPDATE` | 🔍 In Review (`Backend/test/identity/`) |
| API-ACC-007 | `POST /auth/logout` | Cookie hoặc Bearer | PERM-ACC-003 | — | 204 | BR-ACC-011 | — (idempotent) | 1 TX | 🔍 In Review (`Backend/test/identity/`) |
| API-ACC-008 | `POST /auth/password/forgot` | None | PERM-ACC-005 | body `{email}` | 202 | BR-ACC-007, 010, 029 | — (luôn 202) | 1 TX | 🔍 In Review (`Backend/test/identity/`) |
| API-ACC-009 | `POST /auth/password/reset` | None | PERM-ACC-005 | body `{token, newPassword}` | 204 | BR-ACC-002, 010 | 400 `ACC_TOKEN_INVALID`, 410 `ACC_TOKEN_EXPIRED`, 422 `ACC_WEAK_PASSWORD` | 1 TX | 🔍 In Review (`Backend/test/identity/`) |
| API-ACC-010 | `PUT /me/password` | Bearer | PERM-ACC-006 | body `{currentPassword, newPassword}` | 204 | BR-ACC-002, 006, 010 | 401 `ACC_INVALID_CREDENTIALS`, 422 `ACC_WEAK_PASSWORD`, 423 `ACC_TEMPORARILY_LOCKED` (sai mật khẩu hiện tại tính chung bộ đếm đăng nhập) | 1 TX | 🔍 In Review (`Backend/test/identity/`) |

### 1.2. Tài khoản cá nhân

| API | Method & Path | Auth | Permission | Request | Response | BR | Lỗi chính | Transaction | Status |
|---|---|---|---|---|---|---|---|---|---|
| API-ACC-011 | `GET /me` | Bearer | PERM-ACC-007 | — | 200 hồ sơ (+ `ETag: "<version>"`) | BR-ACC-030 | 401 `ACC_UNAUTHENTICATED` | Read | 🔍 In Review (`Backend/test/identity/`) |
| API-ACC-012 | `PATCH /me` | Bearer | PERM-ACC-008 | header `If-Match`; body `{fullName?, phone?, locale?, accessibilityNeeds?, email?, currentPassword?}` | 200 hồ sơ | BR-ACC-001, 017 | 409 `ACC_VERSION_CONFLICT`, 428 `ACC_PRECONDITION_REQUIRED`, 422, 423 `ACC_TEMPORARILY_LOCKED` (đổi email: sai `currentPassword` tính chung bộ đếm đăng nhập) | 1 TX | 🔍 In Review (`Backend/test/identity/account-extras.spec.ts`; `fullName`, `phone` (đổi → bỏ xác minh), `locale`, `email` + `currentPassword` → 202, xác nhận qua token EMAIL_CHANGE ở API-ACC-002; `accessibilityNeeds` chuyển sang API-ACC-053) |
| API-ACC-013 | `POST /me/mfa/totp` | Bearer | PERM-ACC-009 | — | 201 `{factorId, otpauthUri}` | BR-ACC-014 | 409 `ACC_MFA_ALREADY_ENABLED` | 1 TX | ⬜ Planned |
| API-ACC-014 | `POST /me/mfa/totp/confirm` | Bearer | PERM-ACC-009 | body `{factorId, code}` | 200 `{recoveryCodes[10]}` | BR-ACC-014 | 401 `ACC_MFA_INVALID_CODE` | 1 TX | ⬜ Planned |
| API-ACC-015 | `DELETE /me/mfa/totp` | Bearer | PERM-ACC-009 | body `{password, code}` | 204 | BR-ACC-013 | 403 `ACC_MFA_REQUIRED_FOR_ROLE`, 401 | 1 TX | ⬜ Planned |
| API-ACC-016 | `GET /me/sessions` | Bearer | PERM-ACC-010 | — | 200 `[{id, deviceName, ipPrefix, createdAt, lastUsedAt, current}]` | BR-ACC-015 | — | Read | 🔍 In Review (`Backend/test/identity/`) |
| API-ACC-017 | `DELETE /me/sessions/{sessionId}` | Bearer | PERM-ACC-010 | path `sessionId` | 204 | — | 404 `ACC_SESSION_NOT_FOUND` | 1 TX | 🔍 In Review (`Backend/test/identity/`) |
| API-ACC-018 | `DELETE /me/sessions?scope=others` | Bearer | PERM-ACC-010 | query `scope=others` | 204 | — | — | 1 TX | 🔍 In Review (`Backend/test/identity/`) |
| API-ACC-019 | `GET /me/devices` | Bearer | PERM-ACC-011 | — | 200 danh sách thiết bị | BR-ACC-016 | — | Read | 🔍 In Review (`Backend/test/identity/devices-risk.spec.ts`) |
| API-ACC-020 | `PATCH /me/devices/{deviceId}` | Bearer | PERM-ACC-011 | body `{name}` | 200 | — | 404 `ACC_DEVICE_NOT_FOUND` | 1 TX | 🔍 In Review (`Backend/test/identity/devices-risk.spec.ts`) |
| API-ACC-021 | `DELETE /me/devices/{deviceId}` | Bearer | PERM-ACC-011 | — | 204 (revoke mọi phiên của thiết bị) | — | 404 | 1 TX | 🔍 In Review (`Backend/test/identity/devices-risk.spec.ts`) |

### 1.3. Tổ chức & thành viên

| API | Method & Path | Auth | Permission | Request | Response | BR | Lỗi chính | Transaction | Status |
|---|---|---|---|---|---|---|---|---|---|
| API-ACC-022 | `POST /organizations` | Bearer | PERM-ACC-013 | body `{name, legalName, taxCode, type, contactEmail, contactPhone, address}` | 201 `{id, status:"PENDING_VERIFICATION"}` | BR-ACC-018, 019 | 403 `ACC_PLATFORM_ACCOUNT_NOT_ALLOWED`, 409 `ACC_ORGANIZATION_DUPLICATE`, 409 `ACC_PENDING_LIMIT` | 1 TX + outbox | 🔍 In Review (`Backend/test/identity/organizations.spec.ts`) |
| API-ACC-023 | `GET /organizations/{orgId}` | Bearer | PERM-ACC-014 | — | 200 tổ chức | BR-ACC-030 | 404 `ACC_NOT_FOUND` (cả khi ngoài scope) | Read | 🔍 In Review (`Backend/test/identity/organizations.spec.ts`) |
| API-ACC-024 | `PATCH /organizations/{orgId}` | Bearer | PERM-ACC-015 | `If-Match`; body các trường hồ sơ | 200 | BR-ACC-018 | 409 `ACC_VERSION_CONFLICT`, 409 `ACC_INVALID_STATE_TRANSITION` | 1 TX | 🔍 In Review (`Backend/test/identity/organizations.spec.ts`) |
| API-ACC-025 | **Deprecated (ADR-014) → API-ACC-077** · `POST /admin/organizations/{orgId}/decision` | Bearer | PERM-ACC-016 | body `{decision:"APPROVE"\|"REJECT", reason?}` | 200 `{status}` | BR-ACC-018 | 403 `ACC_CONFLICT_OF_INTEREST`, 409 `ACC_INVALID_STATE_TRANSITION`, 422 (thiếu lý do) | 1 TX + outbox | ⬜ Planned |
| API-ACC-026 | `POST /admin/organizations/{orgId}/status` | Bearer | PERM-ACC-017 | body `{action:"SUSPEND"\|"REACTIVATE", reason}` | 200 `{status}` | BR-ACC-033 | 403 `ACC_CONFLICT_OF_INTEREST`, 409 | 1 TX + outbox | 🔍 In Review (`Backend/test/identity/organizations.spec.ts`) |
| API-ACC-027 | `GET /organizations/{orgId}/members` | Bearer | PERM-ACC-018 | query `cursor, limit, role?` | 200 `{items:[{userId, fullName, emailMasked, roles[], status}], nextCursor}` | BR-ACC-030 | 404 | Read | 🔍 In Review (`Backend/test/identity/organizations.spec.ts`) |
| API-ACC-028 | `POST /organizations/{orgId}/invitations` | Bearer | PERM-ACC-019 | body `{email, role, scopeType, scopeId?}` | 201 `{id, status, expiresAt}` | BR-ACC-019, 021, 023 | 409 `ACC_INVITATION_EXISTS`, 403 `ACC_SCOPE_VIOLATION` | 1 TX | 🔍 In Review (`Backend/test/identity/organizations.spec.ts`) |
| API-ACC-029 | `POST /invitations/{token}/accept` (`/decline`) | Bearer | (người nhận) | path `token` | 200 `{organizationId, roles[]}` | BR-ACC-019, 021 | 403 `ACC_INVITATION_EMAIL_MISMATCH`, 403 `ACC_PLATFORM_ACCOUNT_NOT_ALLOWED` (chấp nhận bằng tài khoản nền tảng; bước mời không chặn để không lộ tài khoản), 410 `ACC_INVITATION_EXPIRED` | 1 TX + outbox | 🔍 In Review (`Backend/test/identity/organizations.spec.ts`; từ chối lời mời: `POST /invitations/{token}/decline`) |
| API-ACC-030 | `DELETE /organizations/{orgId}/members/{userId}` | Bearer | PERM-ACC-020 | — | 204 | BR-ACC-020 | 409 `ACC_LAST_ORGANIZER` | 1 TX + outbox, `FOR UPDATE` org | 🔍 In Review (`Backend/test/identity/organizations.spec.ts`) |

### 1.4. Phân quyền

| API | Method & Path | Auth | Permission | Request | Response | BR | Lỗi chính | Transaction | Status |
|---|---|---|---|---|---|---|---|---|---|
| API-ACC-031 | `GET /role-assignments` | Bearer | PERM-ACC-025 | query `userId?, organizationId?, status?, cursor, limit` | 200 danh sách | — | 403 | Read | 🔍 In Review (`Backend/test/identity/admin-credentials.spec.ts`; Own / tổ chức / nền tảng theo bộ lọc, cursor = id) |
| API-ACC-032 | `POST /role-assignments` | Bearer | PERM-ACC-021 / 022 / 023 | body `{userId, role, scopeType, scopeId?, expiresAt?, reason?, resourceType?, resourceIds[]?}` (ràng buộc tài nguyên — BR-ACC-048); role đặc quyền → 202 kèm `approvalRequestId` | 201 `{assignmentId, status:"ACTIVE"}` hoặc 202 `{requestId, status:"PENDING_APPROVAL"}` (ADMIN/SUPER_ADMIN) | BR-ACC-022, 023, 024, 026 | 403 `ACC_SELF_ESCALATION_FORBIDDEN`, 403 `ACC_SCOPE_VIOLATION`, 409 `ACC_ASSIGNMENT_EXISTS` | 1 TX + outbox | 🔍 In Review (`Backend/test/identity/organizations.spec.ts`) |
| API-ACC-033 | `DELETE /role-assignments/{assignmentId}` | Bearer | PERM-ACC-021 / 022 / 023 | body `{reason?}` | 204 hoặc 202 (role đặc quyền → request) | BR-ACC-020, 022, 025 | 409 `ACC_LAST_ORGANIZER`, 409 `ACC_MIN_SUPER_ADMIN` | 1 TX + outbox | 🔍 In Review (`Backend/test/identity/organizations.spec.ts`) |
| API-ACC-034 | **Deprecated (ADR-014) → API-ACC-077** · `POST /role-assignment-requests/{requestId}/approve` | Bearer | PERM-ACC-024 | body `{comment?}` | 200 `{status:"APPROVED", assignmentId}` | BR-ACC-022, 024, 025 | 403 `ACC_SELF_ESCALATION_FORBIDDEN`, 410 `ACC_REQUEST_EXPIRED`, 409 `ACC_MIN_SUPER_ADMIN` | 1 TX, `FOR UPDATE` request | ⬜ Planned |
| API-ACC-035 | **Deprecated (ADR-014) → API-ACC-077** · `POST /role-assignment-requests/{requestId}/reject` | Bearer | PERM-ACC-024 | body `{reason}` | 200 `{status:"REJECTED"}` | BR-ACC-024 | 403, 410 | 1 TX | ⬜ Planned |
| API-ACC-042 | `GET /me/permissions` | Bearer | PERM-ACC-025 | — | 200 `{permissions:[{code, scopeType, scopeId}], computedAt}` | BR-ACC-004, 012 | 401 | Read (cache ≤ 60s) | ✅ Implemented cục bộ (TASK-036b, `test/shared/authorization.spec.ts` TC-ACC-055; chưa cache 60 s, [backend CI](https://github.com/vindpd203/project_intern_vfs_V-TICKET-2/actions/runs/50959158290/job/157317106321) đạt) |
| API-ACC-043 | `POST /admin/break-glass` | Bearer | PERM-ACC-031 | body `{reason, durationMinutes≤60}` | 201 `{grantId, endsAt}` | BR-ACC-031 | 422, 409 `ACC_BREAK_GLASS_ACTIVE` | 1 TX + outbox `identity.break_glass.activated` | 🔍 In Review (`Backend/test/identity/account-extras.spec.ts`; >60 phút trả 400 theo quy ước validation; chưa gắn cờ `breakGlass` vào từng audit) |

### 1.5. Quản trị người dùng & lịch sử

| API | Method & Path | Auth | Permission | Request | Response | BR | Lỗi chính | Transaction | Status |
|---|---|---|---|---|---|---|---|---|---|
| API-ACC-036 | `GET /admin/users` | Bearer | PERM-ACC-026 | query `q, status, role?, organizationId?, emailVerified?, phoneVerified?, hasOpenViolation?, createdFrom?, createdTo?, lastLoginFrom?, lastLoginTo?, sort?, cursor, limit≤50, supportCaseId?` (BR-ACC-058) | 200 `{items:[{id, emailMasked, fullName, status, roles[]}], nextCursor}` | BR-ACC-030 | 403 | Read + audit | 🔍 In Review (`Backend/test/identity/account-extras.spec.ts`; tên dùng ILIKE chưa trigram, `lastLogin*` = có đăng nhập thành công trong khoảng, chưa `sort`) |
| API-ACC-037 | `POST /admin/users/{userId}/lock` | Bearer | PERM-ACC-027 | body `{reasonCode, reason, supportCaseId?}` | 200 `{status:"LOCKED", lockedAt}` | BR-ACC-025, 027 | 403 `ACC_SELF_ACTION_FORBIDDEN`, 403 `ACC_INSUFFICIENT_AUTHORITY`, 409 `ACC_MIN_SUPER_ADMIN` | 1 TX + outbox | 🔍 In Review (`Backend/test/identity/account-status.spec.ts`) |
| API-ACC-038 | `POST /admin/users/{userId}/unlock` | Bearer | PERM-ACC-028 | body `{reason}` | 200 `{status}` | BR-ACC-027 | 403, 409 `ACC_INVALID_STATE_TRANSITION` | 1 TX + outbox | 🔍 In Review (`Backend/test/identity/account-status.spec.ts`) |
| API-ACC-039 | `POST /admin/users/{userId}/force-credential-reset` | Bearer | PERM-ACC-029 | body `{password:boolean, mfa:boolean, supportCaseId}` | 200 | BR-ACC-027 | 403, 422 | 1 TX | 🔍 In Review (`Backend/test/identity/admin-credentials.spec.ts`; `mfa` chưa có tác dụng tới khi làm FEAT-ACC-008) |
| API-ACC-040 | `GET /me/activity` | Bearer | PERM-ACC-012 | query `cursor, limit≤50, type?, from?, to?` | 200 `{items, nextCursor}`: việc user làm và việc tác động lên user; không gồm hồ sơ vi phạm (`account_violation`) | BR-ACC-032 | 422 `ACC_RANGE_TOO_LARGE` | Read | 🔍 In Review (`Backend/test/identity/history.spec.ts`, `violations.spec.ts`) |
| API-ACC-041 | `GET /admin/users/{userId}/activity` | Bearer | PERM-ACC-030 | query như API-ACC-040 + `supportCaseId` (bắt buộc) | 200 | BR-ACC-028, 030 | 403, 422 | Read + audit | 🔍 In Review (`Backend/test/identity/history.spec.ts`) |


### 1.6. Bổ sung spec v2 — Xác thực mở rộng (OTP, Google, đăng xuất mọi nơi)

| API | Method & Path | Auth | Permission | Request | Response | BR | Lỗi chính | Transaction | Status |
|---|---|---|---|---|---|---|---|---|---|
| API-ACC-044 | `POST /auth/otp/send` | None (`LOGIN`, `SESSION_RESCUE`) / Bearer (`PHONE_VERIFY`, `STEP_UP`) | PERM-ACC-033 | body `{purpose, channel, phone?, email?}` | 202 `{otpId, expiresIn, resendAfter}` | BR-ACC-034, 035, 007 | 429 `ACC_OTP_RESEND_TOO_SOON`, 429 `ACC_RATE_LIMITED`, 422 | 1 TX + outbox (yêu cầu gửi qua Notification Center) | 🔍 In Review (`Backend/test/identity/otp.spec.ts`) |
| API-ACC-045 | `POST /auth/otp/verify` | Như API-ACC-044 | PERM-ACC-033 | body `{otpId, code}` | `LOGIN`/thử thách: 200 như API-ACC-004; `PHONE_VERIFY`: 200 `{phoneVerified:true}`; `STEP_UP`: 200 `{stepUpToken, expiresIn:300}`; `SESSION_RESCUE`: 200 `{revokedCount}` | BR-ACC-034, 035, 044, 045 | 401 `ACC_OTP_INVALID`, 410 `ACC_OTP_EXPIRED`, 429 `ACC_OTP_TOO_MANY_ATTEMPTS` | 1 TX | 🔍 In Review (`Backend/test/identity/otp.spec.ts`) |
| API-ACC-046 | `GET /auth/oauth/google/start` | None | PERM-ACC-034 | query `returnUrl?` | 302 tới IdP (cookie `vt_oauth` chứa `state`, PKCE verifier, `nonce`, TTL 10 phút) | BR-ACC-036 | 404 khi `auth.google.enabled=false` | — | 🔍 In Review (`Backend/test/identity/google.spec.ts`; IdP giả lập trong test, adapter Google thật chỉ bật khi có `GOOGLE_CLIENT_ID`/`SECRET`, chưa nhận `returnUrl`) |
| API-ACC-047 | `POST /auth/oauth/google/callback` | None (cookie `vt_oauth`) | PERM-ACC-034 | body `{code, state}` | 200 như API-ACC-004; 409 `{linkRequired:true, linkToken}` | BR-ACC-036, 007 | 400 `ACC_OAUTH_STATE_INVALID`, 403 `ACC_OAUTH_EMAIL_UNVERIFIED`, 409 `ACC_OAUTH_LINK_REQUIRED`, 502 `ACC_OAUTH_PROVIDER_ERROR`, 423 `ACC_ACCOUNT_LOCKED` | 1 TX + outbox (user mới) | 🔍 In Review (`Backend/test/identity/google.spec.ts`; IdP giả lập, chưa áp 2FA (FEAT-ACC-008)) |
| API-ACC-048 | `POST /auth/oauth/google/link` | None (`linkToken`) | PERM-ACC-034 | body `{linkToken, password}` | 200 như API-ACC-004 | BR-ACC-036, 006 | 401 `ACC_INVALID_CREDENTIALS`, 410 `ACC_TOKEN_EXPIRED` | 1 TX | 🔍 In Review (`Backend/test/identity/google.spec.ts`; IdP giả lập) |
| API-ACC-049 | `POST /auth/logout-all` | Bearer | PERM-ACC-035 | — | 204 + xóa cookie | BR-ACC-037 | 401 | 1 TX + outbox `identity.session.revoked` × n | 🔍 In Review (`Backend/test/identity/`) |

### 1.7. Bổ sung spec v2 — Hồ sơ mở rộng, tùy chọn, đóng tài khoản, lịch sử đăng nhập, phiên

| API | Method & Path | Auth | Permission | Request | Response | BR | Lỗi chính | Transaction | Status |
|---|---|---|---|---|---|---|---|---|---|
| API-ACC-050 | `PUT /me/avatar` | Bearer | PERM-ACC-008 | body `{fileId}` (tệp đã tải lên dịch vụ lưu trữ MOD-14) | 200 `{avatarUrl}` | BR-ACC-038 | 422 `ACC_AVATAR_INVALID` | 1 TX | ⬜ Planned |
| API-ACC-051 | `DELETE /me/avatar` | Bearer | PERM-ACC-008 | — | 204 | BR-ACC-038 | — (idempotent) | 1 TX | ⬜ Planned |
| API-ACC-052 | `GET /me/preferences` | Bearer | PERM-ACC-036 | — | 200 hồ sơ cá nhân hóa + `ETag` | BR-ACC-039 | 401 | Read | 🔍 In Review (`Backend/test/identity/preferences.spec.ts`) |
| API-ACC-053 | `PUT /me/preferences` | Bearer | PERM-ACC-036 | header `If-Match`; body `{preferredCategories[], preferredProvinces[], preferredVenueIds[], priceRange, seatPreference, accessibilityNeeds[], accessibilityConsent, personalizationConsent}` | 200 | BR-ACC-039 | 409 `ACC_VERSION_CONFLICT`, 422 `ACC_CONSENT_REQUIRED`, 422 | 1 TX + outbox nội bộ | 🔍 In Review (`Backend/test/identity/preferences.spec.ts`; tỉnh/venue chưa đối chiếu danh mục MOD-02) |
| API-ACC-054 | `GET /me/notification-preferences` | Bearer | PERM-ACC-037 | — | 200 `{items:[{category, channel, enabled, locked}]}` | BR-ACC-040 | 401 | Read | 🔍 In Review (`Backend/test/identity/preferences.spec.ts`) |
| API-ACC-055 | `PUT /me/notification-preferences` | Bearer | PERM-ACC-037 | body `{items:[{category, channel, enabled}]}` | 200 ma trận | BR-ACC-040 | 422 `ACC_NOTIFICATION_CHANNEL_REQUIRED`, 422 `ACC_PHONE_NOT_VERIFIED` | 1 TX + outbox nội bộ | 🔍 In Review (`Backend/test/identity/preferences.spec.ts`) |
| API-ACC-056 | `POST /me/account-closure` | Bearer | PERM-ACC-038 | body `{type:"LOCK"\|"DELETE", reason?, password?, stepUpToken?}` | 202 `{requestId, type, scheduledAt?}` | BR-ACC-041, 042 | 403 `ACC_STEP_UP_REQUIRED`, 409 `ACC_ACCOUNT_DELETION_BLOCKED` (+`blockers[]`), 409 `ACC_ACCOUNT_REQUEST_EXISTS`, 423 `ACC_TEMPORARILY_LOCKED` (sai `password` tính chung bộ đếm đăng nhập) | 1 TX + outbox | 🔍 In Review (`Backend/test/identity/account-status.spec.ts`) |
| API-ACC-057 | `POST /me/account-closure/{requestId}/cancel` | Bearer | PERM-ACC-038 | — | 200 `{status:"CANCELLED"}` | BR-ACC-042 | 404, 409 `ACC_INVALID_STATE_TRANSITION` | 1 TX | 🔍 In Review (`Backend/test/identity/account-status.spec.ts`) |
| API-ACC-058 | `POST /auth/account/reactivate` | None (token) | PERM-ACC-038 | body `{token, password?, otpId?, code?}`: `password` bắt buộc nếu tài khoản có mật khẩu; tài khoản tạo qua Google chưa có mật khẩu chỉ cần token | 200 `{status:"ACTIVE"}` | BR-ACC-041 | 400 `ACC_TOKEN_INVALID`, 401 `ACC_INVALID_CREDENTIALS`, 410 `ACC_TOKEN_EXPIRED`, 423 `ACC_ACCOUNT_LOCKED` (khóa bởi Admin), 423 `ACC_TEMPORARILY_LOCKED` | 1 TX + outbox `identity.user.unlocked` | 🔍 In Review (`Backend/test/identity/account-status.spec.ts`; gửi lại link: API-ACC-081) |
| API-ACC-081 | `POST /auth/account/reactivation-link` | None | PERM-ACC-038 | body `{email}` | 202 `{message}` (luôn như nhau, BR-ACC-007) | BR-ACC-041 | 400, 429 | 1 TX | 🔍 In Review (`Backend/test/identity/account-extras.spec.ts`; tối đa 3 link/ngày, bổ sung 21/12/2026 thay shortcut "chưa có API gửi lại") |
| API-ACC-059 | `GET /me/login-history` | Bearer | PERM-ACC-039 | query `cursor, limit≤50, result?, from?, to?` | 200 `{items, nextCursor}` | BR-ACC-043 | 422 `ACC_RANGE_TOO_LARGE` | Read | 🔍 In Review (`Backend/test/identity/history.spec.ts`) |
| API-ACC-060 | `GET /admin/users/{userId}/login-history` | Bearer | PERM-ACC-040 | như API-ACC-059 + `supportCaseId`/`incidentId` | 200 | BR-ACC-030, 043 | 403, 422 | Read + audit | 🔍 In Review (`Backend/test/identity/history.spec.ts`) |
| API-ACC-061 | `POST /me/login-history/{entryId}/confirm` | Bearer | PERM-ACC-010 | body `{result:"CONFIRMED"\|"DENIED"}` | 200; `DENIED` thu hồi session liên quan | BR-ACC-044 | 404, 409 (đã phản hồi) | 1 TX + outbox `identity.session.revoked` | 🔍 In Review (`Backend/test/identity/devices-risk.spec.ts`) |
| API-ACC-062 | `PUT /admin/roles/{roleCode}/session-policy` | Bearer | PERM-ACC-041 | body `{maxActiveSessions, onLimit}` | 200 | BR-ACC-045 | 422 | 1 TX + audit | 🔍 In Review (`Backend/test/identity/account-extras.spec.ts`) |

### 1.8. Bổ sung spec v2 — Tổ chức, role & permission, vi phạm

| API | Method & Path | Auth | Permission | Request | Response | BR | Lỗi chính | Transaction | Status |
|---|---|---|---|---|---|---|---|---|---|
| API-ACC-063 | `POST /organizations/{orgId}/ownership-transfers` | Bearer | PERM-ACC-042 | body `{toUserId, stepUpToken, message?}` | 201 `{transferId, status:"PENDING", expiresAt}` | BR-ACC-046 | 403 `ACC_STEP_UP_REQUIRED`, 422 `ACC_TRANSFER_TARGET_INVALID`, 409 `ACC_TRANSFER_PENDING_EXISTS` | 1 TX + outbox nội bộ | 🔍 In Review (`Backend/test/identity/ownership.spec.ts`; chưa kiểm 2FA người nhận vì MFA ngoài phạm vi) |
| API-ACC-064 | `POST /ownership-transfers/{transferId}/respond` | Bearer | PERM-ACC-043 | body `{decision:"ACCEPT"\|"DECLINE"}` | 200 `{status}` | BR-ACC-046 | 404, 409 `ACC_INVALID_STATE_TRANSITION`, 410 `ACC_REQUEST_EXPIRED` | 1 TX, `FOR UPDATE` org + outbox | 🔍 In Review (`Backend/test/identity/ownership.spec.ts`) |
| API-ACC-065 | `POST /organizations/{orgId}/ownership-transfers/{transferId}/cancel` | Bearer | PERM-ACC-042 | — | 200 `{status:"CANCELLED"}` | BR-ACC-046 | 409 | 1 TX | 🔍 In Review (`Backend/test/identity/ownership.spec.ts`) |
| API-ACC-066 | `PATCH /organizations/{orgId}/members/{userId}` | Bearer | PERM-ACC-044 | body `{status:"SUSPENDED"\|"ACTIVE", reason}` | 200 `{status}` | BR-ACC-047 | 409 `ACC_LAST_ORGANIZER`, 403 `ACC_OWNER_ACTION_FORBIDDEN`, 403 `ACC_SELF_ACTION_FORBIDDEN` | 1 TX + outbox nội bộ | 🔍 In Review (`Backend/test/identity/organizations.spec.ts`) |
| API-ACC-067 | `GET /roles` | Bearer | PERM-ACC-045 | query `includePermissions?` | 200 `[{code, name, allowedScopeTypes, maxActiveSessions, sessionLimitAction, permissions[]}]` | BR-ACC-045 | 403 | Read | 🔍 In Review (`Backend/test/identity/organizations.spec.ts`) |
| API-ACC-068 | `GET /permissions` | Bearer | PERM-ACC-045 | query `module?, q?` | 200 `[{permId, code, owningModule, roles[]}]` | — | 403 | Read | 🔍 In Review (`Backend/test/identity/organizations.spec.ts`) |
| API-ACC-069 | `POST /admin/role-permission-changes` | Bearer | PERM-ACC-032 | body `{roleCode, add[], remove[], reason}` | 202 `{changeId, approvalRequestId}` | BR-ACC-049 | 409 `ACC_PERMISSION_REQUIRED_BY_SOD`, 422 | 1 TX + engine phê duyệt | 🔍 In Review (`Backend/test/identity/organizations.spec.ts`) |
| API-ACC-070 | `GET /permission-history` | Bearer | PERM-ACC-046 / 047 | query `organizationId?, userId?, roleCode?, from, to, cursor, limit≤50` | 200 `{items, nextCursor}` | BR-ACC-050 | 404 (ngoài scope), 422 `ACC_RANGE_TOO_LARGE` | Read (+ audit với Admin) | 🔍 In Review (`Backend/test/identity/permission-history.spec.ts`, `Backend/test/identity/account-extras.spec.ts`; gồm break-glass) |
| API-ACC-071 | `GET /admin/violations` | Bearer | PERM-ACC-048 | query `status?, category?, severity?, source?, userId?, cursor, limit≤50` | 200 `{items, nextCursor}` | BR-ACC-030, 051 | 403 | Read + audit | 🔍 In Review (`Backend/test/identity/violations.spec.ts`) |
| API-ACC-072 | `POST /violations` | Bearer | PERM-ACC-049 | body `{userId, category, description, evidenceRefs[], eventId?}` | 201 `{violationId, status:"OPEN"}` (hoặc 200 khi gộp vào violation đang mở) | BR-ACC-051 | 404, 403 `ACC_SCOPE_VIOLATION` | 1 TX | 🔍 In Review (`Backend/test/identity/violations.spec.ts`; gộp → 200) |
| API-ACC-073 | `POST /admin/violations/{violationId}/resolve` | Bearer | PERM-ACC-050 | body `{action:"DISMISS"\|"WARN"\|"LOCK", reason, supportCaseId?}` | 200 `{status, actionTaken}` | BR-ACC-051, 027 | 409 `ACC_VIOLATION_ALREADY_RESOLVED`, 403 `ACC_SELF_ACTION_FORBIDDEN`, 403 `ACC_INSUFFICIENT_AUTHORITY` | 1 TX + outbox | 🔍 In Review (`Backend/test/identity/violations.spec.ts`; WARN mới gửi email) |

### 1.9. Bổ sung spec v2 — Engine phê duyệt chung

| API | Method & Path | Auth | Permission | Request | Response | BR | Lỗi chính | Transaction | Status |
|---|---|---|---|---|---|---|---|---|---|
| API-ACC-074 | `POST /approvals` | Bearer; header **`Idempotency-Key`** bắt buộc | PERM-ACC-053 | body `{subjectType, subjectId, reason}` | 201 `{approvalRequestId, status:"PENDING", levelCount, expiresAt}`; lặp lại cùng key → 201 cùng body | BR-ACC-052, 054 | 422 `ACC_APPROVAL_POLICY_NOT_FOUND`, 409 `ACC_APPROVAL_SUBJECT_INVALID_STATE`, 409 `ACC_APPROVAL_ALREADY_PENDING`, 422 `GEN_IDEMPOTENCY_KEY_REUSED` | 1 TX (gồm cập nhật đối tượng qua `ApprovalSubjectPort`) + outbox `identity.approval.requested` | 🔍 In Review (`Backend/test/identity/approvals-v2.spec.ts`; đối tượng giả lập `TEST_SUBJECT`, chưa có module thật đăng ký `ApprovalSubjectPort`) |
| API-ACC-075 | `GET /approvals` | Bearer | PERM-ACC-051 | query `view=TO_DECIDE\|MINE\|HISTORY, portal?, subjectType?, status?, organizationId?, eventId?, from?, to?, cursor, limit≤50` | 200 `{items:[{id, subjectType, title, requestedBy, currentLevel, levelCount, status, expiresAt}], nextCursor, pendingCount}` | BR-ACC-053, 055 | 403 | Read | 🔍 In Review (`Backend/test/identity/organizations.spec.ts`, `Backend/test/identity/approvals-v2.spec.ts`; có `pendingCount`, người duyệt theo scope tổ chức) |
| API-ACC-076 | `GET /approvals/{approvalRequestId}` | Bearer | PERM-ACC-051 | — | 200 `{request, summary, steps:[{level, status, decidedBy, decidedAt, reason}], policyVersion}` | BR-ACC-055 | 404 (ngoài scope) | Read | 🔍 In Review (`Backend/test/identity/organizations.spec.ts`) |
| API-ACC-077 | `POST /approvals/{approvalRequestId}/decisions` | Bearer | PERM-ACC-052 | body `{level, decision:"APPROVE"\|"REJECT", reason?, stepUpToken?}` | 200 `{status, currentLevel, steps[]}` | BR-ACC-024, 025, 053, 055, 056 | 409 `ACC_MIN_SUPER_ADMIN`, 403 `ACC_APPROVAL_SELF_DECISION`, 403 `ACC_APPROVAL_DUPLICATE_APPROVER`, 403 `ACC_APPROVAL_LEVEL_NOT_AUTHORIZED`, 403 `ACC_CONFLICT_OF_INTEREST`, 409 `ACC_APPROVAL_NOT_PENDING`, 410 `ACC_APPROVAL_EXPIRED`, 422 | 1 TX, `FOR UPDATE` request + outbox (`identity.approval.approved`/`rejected` hoặc `step_approved`) | 🔍 In Review (`Backend/test/identity/organizations.spec.ts`, `Backend/test/identity/approvals-v2.spec.ts`; hai cấp, SOD người yêu cầu/trùng người duyệt/SOD-03; chưa mã hóa toàn bộ SOD-01..07) |
| API-ACC-078 | `POST /approvals/{approvalRequestId}/cancel` | Bearer | PERM-ACC-054 | body `{reason?}` | 200 `{status:"CANCELLED"}` | BR-ACC-055 | 403, 409 `ACC_APPROVAL_NOT_PENDING` | 1 TX + outbox `identity.approval.cancelled` | 🔍 In Review (`Backend/test/identity/organizations.spec.ts`) |
| API-ACC-079 | `GET /admin/approval-policies` | Bearer | PERM-ACC-055 | — | 200 `[{subjectType, owningModule, levelCount, approverPermissions, twoLevelThresholdVnd, ttlHours, highRisk, version, status}]` | BR-ACC-054 | 403 | Read | 🔍 In Review (`Backend/test/identity/approvals-v2.spec.ts`) |
| API-ACC-080 | `PUT /admin/approval-policies/{subjectType}` | Bearer | PERM-ACC-056 | header `If-Match`; body `{levelCount, level1ApproverPermission, level2ApproverPermission?, twoLevelThresholdVnd?, ttlHours, stepUpToken}` | 200 phiên bản policy mới | BR-ACC-024, 054 (ROLE_ASSIGNMENT cố định một cấp, PERM-ACC-024) | 422 `ACC_APPROVAL_POLICY_INVALID`, 409 `ACC_VERSION_CONFLICT`, 403 `ACC_STEP_UP_REQUIRED` | 1 TX + audit | 🔍 In Review (`Backend/test/identity/approvals-v2.spec.ts`) |

**Giao diện in-process (không phải REST):** `ApprovalService.requestApproval({subjectType, subjectId, requestedBy, reason, idempotencyKey}, tx)` — module sở hữu gọi trong transaction của chính nó (Modular Monolith, cùng PostgreSQL); `ApprovalService.cancelForSubject(subjectType, subjectId, reason)`; module sở hữu hiện thực `ApprovalSubjectPort { validateRequest(), snapshot(), onDecided() }` (`onDecided` chỉ dùng cho đối tượng của ACC — module khác phản ứng qua domain event, BR-ACC-056). Tra cứu audit/nhật ký hoạt động toàn hệ thống không có API ở ACC: dùng API tra cứu audit của MOD-20 (`GET /ttm/audit-trail`).

> Ghi chú: cột BR dùng số rút gọn trong cùng module — `BR-ACC-001, 002` nghĩa là BR-ACC-001, BR-ACC-002.

## 2. Ví dụ

### API-ACC-004 — Đăng nhập thành công

```http
POST /api/v1/auth/login
Content-Type: application/json

{"email":"lan.nguyen@example.com","password":"S0ng-Hong-2026!"}
```

```http
HTTP/1.1 200 OK
Set-Cookie: vt_refresh=<opaque>; HttpOnly; Secure; SameSite=Strict; Path=/api/v1/auth; Max-Age=1209600

{"accessToken":"eyJhbGciOiJFUzI1NiIsImtpZCI6IjIwMjYtMTIifQ...","expiresIn":900,
 "user":{"id":"0190f3a2-...","fullName":"Nguyễn Lan","status":"ACTIVE","emailVerified":true}}
```

### API-ACC-006 — Refresh bị tái sử dụng

```http
HTTP/1.1 401 Unauthorized
Content-Type: application/problem+json

{"type":"https://docs.vticket.local/errors/ACC_REFRESH_REUSED","title":"Phiên đăng nhập đã bị thu hồi",
 "status":401,"code":"ACC_REFRESH_REUSED","detail":"Phát hiện refresh token bị sử dụng lại. Vui lòng đăng nhập lại.",
 "instance":"/api/v1/auth/refresh","traceId":"7f3c..."}
```

### API-ACC-032 — Gán STAFF cho một suất diễn

`POST /api/v1/role-assignments`

```json
{"userId":"0190f3b1-...","role":"STAFF","scopeType":"PERFORMANCE","scopeId":"0190e7c4-..."}
```

`201 Created`

```json
{"assignmentId":"0190f3c9-...","status":"ACTIVE","expiresAt":"2026-12-31T17:00:00Z"}
```

### API-ACC-077 — Duyệt cấp 2 một đợt hoàn tiền hàng loạt (spec v2)

`POST /api/v1/approvals/0191a7e2-.../decisions`

```json
{"level":2,"decision":"APPROVE","reason":"Đã đối chiếu 1.240 giao dịch với báo cáo hủy suất 31/12"}
```

`200 OK`

```json
{"status":"APPROVED","currentLevel":2,
 "steps":[{"level":1,"status":"APPROVED","decidedBy":"0190f3c1-...","decidedAt":"2026-12-28T03:10:00Z"},
          {"level":2,"status":"APPROVED","decidedBy":"0190f3d7-...","decidedAt":"2026-12-28T04:02:00Z"}]}
```

Người quyết định cấp 2 (Accountant) khác người quyết định cấp 1 (Organizer) và khác người tạo đợt hoàn tiền; sau commit, outbox phát `identity.approval.approved` — MOD-08 tiêu thụ để chuyển đợt hoàn tiền sang xử lý.

## 3. Mã lỗi của module

| Code | HTTP | Ý nghĩa |
|---|---|---|
| `ACC_VALIDATION_FAILED` | 422 | Validation nghiệp vụ (SĐT không chuẩn E.164, permission không tồn tại, từ chối thiếu lý do…); sai định dạng/schema trả 400 `GEN_VALIDATION_FAILED` kèm `errors[]` |
| `ACC_WEAK_PASSWORD` | 422 | Vi phạm BR-ACC-002 |
| `ACC_RATE_LIMITED` | 429 | Vượt BR-ACC-029 |
| `ACC_INVALID_CREDENTIALS` | 401 | Sai email/mật khẩu (thông điệp chung) |
| `ACC_TEMPORARILY_LOCKED` | 423 | Khóa tạm BR-ACC-006 |
| `ACC_ACCOUNT_LOCKED` | 423 | Tài khoản LOCKED |
| `ACC_UNAUTHENTICATED` / `ACC_ACCESS_TOKEN_EXPIRED` | 401 | Thiếu / hết hạn access token (FE gọi refresh một lần). `ACC_TOKEN_EXPIRED` 410 chỉ dùng cho token một lần (email, reset, mfaToken) |
| `ACC_EMAIL_NOT_VERIFIED` | 403 | BR-ACC-004 (trả bởi guard dùng chung ở mọi module) |
| `ACC_FORBIDDEN` | 403 | Thiếu permission hành động trên đối tượng trong scope (ngoài scope trả 404) |
| `ACC_TOKEN_INVALID` / `ACC_TOKEN_EXPIRED` | 400 / 410 | Token một lần không hợp lệ/hết hạn |
| `ACC_SESSION_EXPIRED` / `ACC_REFRESH_REUSED` / `ACC_REFRESH_CONFLICT` | 401 / 401 / 409 | Refresh |
| `ACC_MFA_ENROLLMENT_REQUIRED` / `ACC_MFA_INVALID_CODE` / `ACC_MFA_REQUIRED_FOR_ROLE` / `ACC_MFA_ALREADY_ENABLED` | 403 / 401 / 403 / 409 | 2FA |
| `ACC_VERSION_CONFLICT` / `ACC_PRECONDITION_REQUIRED` | 409 / 428 | Optimistic lock |
| `ACC_NOT_FOUND` / `ACC_SESSION_NOT_FOUND` / `ACC_DEVICE_NOT_FOUND` | 404 | Không tồn tại hoặc ngoài scope (không phân biệt) |
| `ACC_ORGANIZATION_DUPLICATE` / `ACC_PENDING_LIMIT` | 409 | Tổ chức |
| `ACC_CONFLICT_OF_INTEREST` | 403 | SOD-03 mở rộng |
| `ACC_PLATFORM_ACCOUNT_NOT_ALLOWED` | 403 | BR-ACC-019 |
| `ACC_INVITATION_EXISTS` / `ACC_INVITATION_EMAIL_MISMATCH` / `ACC_INVITATION_EXPIRED` | 409 / 403 / 410 | Lời mời |
| `ACC_LAST_ORGANIZER` | 409 | BR-ACC-020 |
| `ACC_SELF_ESCALATION_FORBIDDEN` / `ACC_SCOPE_VIOLATION` / `ACC_ASSIGNMENT_EXISTS` | 403 / 403 / 409 | Phân quyền |
| `ACC_REQUEST_EXPIRED` | 410 | Yêu cầu SOD-04 hết hạn |
| `ACC_MIN_SUPER_ADMIN` | 409 | BR-ACC-025 |
| `ACC_SELF_ACTION_FORBIDDEN` / `ACC_INSUFFICIENT_AUTHORITY` | 403 | Khóa tài khoản |
| `ACC_INVALID_STATE_TRANSITION` | 409 | Sai state machine |
| `ACC_RANGE_TOO_LARGE` | 422 | Lịch sử > 180 ngày |
| `ACC_PASSWORD_RESET_REQUIRED` | 403 | Mọi cách đăng nhập (mật khẩu, OTP SMS, Google) sau khi Admin buộc đặt lại (API-ACC-039); đặt lại qua link email (bổ sung 21/12/2026) |
| `ACC_EMAIL_UNAVAILABLE` | 409 | Xác nhận đổi email nhưng email mới đã có chủ (BR-ACC-017, kiểm lại lúc xác thực; bổ sung 21/12/2026) |
| `ACC_BREAK_GLASS_ACTIVE` | 409 | Đã có phiên break-glass |
| `ACC_SERVICE_UNAVAILABLE` | 503 | DB/hạ tầng tạm thời lỗi |
| `ACC_OTP_INVALID` / `ACC_OTP_EXPIRED` / `ACC_OTP_TOO_MANY_ATTEMPTS` / `ACC_OTP_RESEND_TOO_SOON` | 401 / 410 / 429 / 429 | OTP (BR-ACC-035) — spec v2 |
| `ACC_OAUTH_STATE_INVALID` / `ACC_OAUTH_EMAIL_UNVERIFIED` / `ACC_OAUTH_LINK_REQUIRED` / `ACC_OAUTH_PROVIDER_ERROR` | 400 / 403 / 409 / 502 | Đăng nhập Google (BR-ACC-036) |
| `ACC_SESSION_LIMIT_REACHED` | 409 | Giới hạn phiên `DENY_NEW` (BR-ACC-045) |
| `ACC_AVATAR_INVALID` | 422 | Ảnh đại diện (BR-ACC-038) |
| `ACC_CONSENT_REQUIRED` | 422 | Thiếu đồng ý dữ liệu tiếp cận (BR-ACC-039) |
| `ACC_NOTIFICATION_CHANNEL_REQUIRED` / `ACC_PHONE_NOT_VERIFIED` | 422 | Tùy chọn thông báo (BR-ACC-040) |
| `ACC_STEP_UP_REQUIRED` | 403 | Thiếu/hết hạn `stepUpToken` |
| `ACC_ACCOUNT_DELETION_BLOCKED` / `ACC_ACCOUNT_REQUEST_EXISTS` | 409 | Đóng tài khoản (BR-ACC-042) |
| `ACC_TRANSFER_TARGET_INVALID` / `ACC_TRANSFER_PENDING_EXISTS` / `ACC_OWNER_ACTION_FORBIDDEN` | 422 / 409 / 403 | Chuyển quyền sở hữu, thao tác lên owner (BR-ACC-046, BR-ACC-047) |
| `ACC_PERMISSION_REQUIRED_BY_SOD` | 409 | Gỡ permission bắt buộc cho SoD (BR-ACC-049) |
| `ACC_VIOLATION_ALREADY_RESOLVED` | 409 | Vi phạm đã xử lý |
| `ACC_APPROVAL_POLICY_NOT_FOUND` / `ACC_APPROVAL_POLICY_INVALID` | 422 | Policy phê duyệt (BR-ACC-052, BR-ACC-054) |
| `ACC_APPROVAL_SUBJECT_INVALID_STATE` / `ACC_APPROVAL_ALREADY_PENDING` / `ACC_APPROVAL_NOT_PENDING` | 409 | Trạng thái request/đối tượng |
| `ACC_APPROVAL_SELF_DECISION` / `ACC_APPROVAL_DUPLICATE_APPROVER` / `ACC_APPROVAL_LEVEL_NOT_AUTHORIZED` | 403 | SoD phê duyệt (BR-ACC-053) |
| `ACC_APPROVAL_EXPIRED` | 410 | Request quá hạn (BR-ACC-055) |

Danh mục tổng hợp: [error-codes.md](../../10-api/error-codes.md).

## 4. WebSocket & Domain events

| Loại | Tên | Payload chính | Ghi chú |
|---|---|---|---|
| Domain event (publish, canonical) | `identity.user.registered` | `{userId, occurredAt}` (không chứa email) | MOD-11 thống kê ẩn danh |
| Domain event (publish, canonical) | `identity.user.locked` | `{userId, reasonCode, lockedBy}` | WRM, BKG, WebSocket gateway tiêu thụ |
| Domain event (publish, canonical) | `identity.role.assigned` | `{assignmentId, userId, role, scopeType, scopeId, expiresAt}` | TKT (STAFF), cache quyền |
| Domain event (publish, canonical) | `identity.organization.created` | `{organizationId, type}` | — |
| Domain event (publish, canonical spec v2) | `identity.user.deleted` | `{userId, anonymizedAt}` (không chứa PII) | Phát khi job ẩn danh hóa tài khoản theo yêu cầu hoàn tất (FEAT-ACC-021, Phase 1; quy trình: [data-lifecycle §3](../../09-database/data-lifecycle.md#3-ẩn-danh-hóa-pii)). Consumer: REC xóa `recommendation_profiles`, AIM loại khỏi dataset tương lai |
| Domain event (publish, canonical spec v2) | `identity.organization.verified` | `{organizationId, approvalRequestId, verifiedAt}` | Trước là event nội bộ; EVT tiêu thụ để mở quyền tạo sự kiện |
| Domain event (publish, canonical spec v2) | `identity.approval.requested` | `{approvalRequestId, subjectType, subjectId, subjectModule, organizationId?, eventId?, levelCount, currentLevel, requestedBy, expiresAt}` | Notification Center MOD-14 (báo người duyệt); MOD-20 (timeline) |
| Domain event (publish, canonical spec v2) | `identity.approval.approved` | `{approvalRequestId, subjectType, subjectId, subjectVersion, approvedBy[], decidedAt}` | Module sở hữu đối tượng (MOD-02, MOD-03, MOD-07, MOD-08, MOD-12…) chuyển trạng thái; idempotent theo `eventId` |
| Domain event (publish, canonical spec v2) | `identity.approval.rejected` | `{approvalRequestId, subjectType, subjectId, rejectedBy, level, reason, decidedAt}` | Như trên |
| Domain event (publish, canonical spec v2) | `identity.session.suspicious_login_detected` | `{userId, loginHistoryId, sessionId?, riskLevel, signals[], occurredAt}` (không chứa IP đầy đủ) | Notification Center MOD-14; MOD-16 FAE, MOD-11 AIM (Phase 4/5) |
| Domain event (nội bộ module) | `identity.user.email_verified`, `identity.user.unlocked`, `identity.role.revoked`, `identity.organization.suspended`, `identity.organization.reactivated`, `identity.session.revoked`; spec v2: `identity.approval.step_approved`, `identity.approval.cancelled`, `identity.approval.expired`, `identity.organization.ownership_transferred`, `identity.member.suspended`, `identity.member.reactivated`, `identity.profile.preferences_updated`, `identity.notification_preferences.updated`, `identity.role_permission.changed`, `identity.violation.resolved` | id liên quan | EVT tiêu thụ `organization.*`; TKT tiêu thụ `role.revoked`; module sở hữu đối tượng phê duyệt tiêu thụ `approval.cancelled`/`expired`; MOD-14 tiêu thụ `notification_preferences.updated` |
| Domain event (consume) | `catalog.event.postponed`, `catalog.performance.cancelled`, `catalog.event.completed` | — | Tính lại `expires_at` assignment STAFF (BR-ACC-026) |
| Domain event (consume, spec v2) | `access.risk.flagged` (MOD-16), `ml.anomaly.detected` (MOD-11, đối tượng là user) | — | Tạo/gộp hồ sơ vi phạm (BR-ACC-051) |
| WebSocket (server → client, spec v2) | `approval.inbox_updated` | `{approvalRequestId, status, pendingCount}` | Gửi tới người có quyền duyệt bước hiện tại và người yêu cầu; FE cập nhật badge hộp phê duyệt |
| WebSocket (server → client) | `session.revoked` | `{reason}` | Gửi trước khi đóng socket để FE chuyển trang đăng nhập |

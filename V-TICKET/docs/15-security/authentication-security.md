# Authentication Security — V-TICKET 2.0

> Bảo mật xác thực cho MOD-01 Account & Identity. Đã triển khai một phần [xác thực và phiên](../06-modules/01-account-identity/api-specification.md), chưa nghiệm thu toàn bộ kiểm soát. Quyết định token: [ADR-011](../18-decisions/ADR-011-jwt-refresh-rotation.md) (Proposed).
> Luồng nghiệp vụ: [WF01 — đăng ký tài khoản (WF-GEN-001)](../07-workflows/wf01-account-registration.md). Toàn bộ thuộc **Phase 1** (FEAT-ACC-001..029). API: [10-api/authentication.md](../10-api/authentication.md).

## 1. Mật khẩu

| Hạng mục | Đề xuất | SEC |
|---|---|---|
| Thuật toán hash | **Argon2id**, salt ngẫu nhiên mỗi mật khẩu; tham số khởi điểm theo OWASP Password Storage Cheat Sheet (tối thiểu m = 19 MiB, t = 2, p = 1), tinh chỉnh để hash mất khoảng vài trăm ms trên máy chủ thật | SEC-001 |
| Lưu trữ | `user_credentials.password_hash` (chuỗi PHC chứa tham số) — tách khỏi `users` để giới hạn truy vấn chạm tới | SEC-001 |
| Nâng tham số | Khi đăng nhập thành công với tham số cũ → rehash bằng tham số mới | SEC-001 |
| Chính sách | Tối thiểu 8 ký tự, cho phép ≥ 64 ký tự và mọi ký tự Unicode; từ chối mật khẩu phổ biến/đã lộ; không bắt buộc quy tắc ký tự đặc biệt, không bắt đổi định kỳ | SEC-002 |
| Quên mật khẩu | Token một lần, hết hạn 15–30 phút, lưu dạng hash; đổi mật khẩu → thu hồi mọi refresh token | SEC-004, SEC-007 |
| Không bao giờ | Log mật khẩu, trả hash ra API, cho Admin/Super Admin xem mật khẩu ([role-overview §5](../05-roles-permissions/role-overview.md)) | SEC-022 |

## 2. Token (ADR-011)

| Thành phần | Đề xuất |
|---|---|
| Access token | JWT, TTL ~15 phút; claim `sub` (user id), `sid` (session id), `ver`, `amr`, `iss`, `aud`, `iat`, `exp`, `jti`. **Không** nhúng danh sách permission: guard nạp role assignment theo `sub` (cache ngắn, xóa cache khi `identity.role.assigned`) theo [cơ chế vô hiệu và cửa sổ cache](../05-roles-permissions/access-control.md) |
| Ký | Thuật toán cố định trong cấu hình server (whitelist), từ chối `alg: none` và thuật toán khác; khóa ký trong secret store, hỗ trợ xoay khóa bằng `kid` |
| Lưu ở FE | Access token chỉ trong bộ nhớ (không `localStorage`) |
| Refresh token | Chuỗi opaque ngẫu nhiên ≥ 256 bit; lưu **hash** trong `refresh_tokens` kèm `family_id`, `session_id`, `device_id`, `expires_at`, `rotated_at`, `revoked_at` |
| Cookie refresh | `HttpOnly; Secure; SameSite=Strict; Path=/api/v1/auth` |
| Thời hạn | Refresh 7–30 ngày (đề xuất 14 ngày, quyết định mở); idle timeout phiên đề xuất 7 ngày |
| Claim `amr` | Ghi phương thức xác thực của phiên (`pwd`, `otp`, `google`, `mfa` khi đã qua bước 2FA). Guard API `/api/v1/admin/*`, `/api/v1/ops/*` của MOD-14 yêu cầu `amr` chứa `mfa` cho ROLE-09/ROLE-10 (mọi thao tác) và ROLE-07 (thao tác ghi) — BR-OPS-028, lỗi `OPS_ADMIN_MFA_REQUIRED` |
| Giới hạn phiên đồng thời | Theo role (`roles.max_active_sessions`, `REVOKE_OLDEST`/`DENY_NEW`) — BR-ACC-045; vượt với `DENY_NEW` → 409 `ACC_SESSION_LIMIT_REACHED` |
| Đăng xuất | Thu hồi family của phiên hiện tại; "đăng xuất mọi thiết bị" thu hồi mọi family của user |

### 2.1. Xoay vòng và phát hiện tái sử dụng

```mermaid
sequenceDiagram
    participant C as Client
    participant A as Auth API
    participant DB as refresh_tokens
    C->>A: POST /api/v1/auth/refresh (cookie RT1)
    A->>DB: Tìm hash(RT1)
    alt RT1 còn hiệu lực, chưa xoay
        A->>DB: Đánh dấu RT1 rotated, tạo RT2 cùng family
        A-->>C: Access token mới + cookie RT2
    else RT1 đã xoay trước đó (tái sử dụng)
        A->>DB: Thu hồi toàn bộ family
        A-->>C: 401 ACC_REFRESH_REUSED
        Note over A: Audit + cảnh báo bảo mật cho người dùng
    end
```

Quyết định mở (ghi trong ADR-011): cửa sổ ân hạn ngắn cho hai tab refresh đồng thời (tránh tự khóa nhầm) — có/không, bao nhiêu giây.

## 3. 2FA (TOTP)

| Role | Yêu cầu 2FA (đề xuất) |
|---|---|
| SUPER_ADMIN, ADMIN, OPERATOR, ACCOUNTANT | **Bắt buộc** trước khi dùng quyền của role |
| ORGANIZER, VENUE_MANAGER, ANALYST | Khuyến nghị; tổ chức có thể bắt buộc |
| STAFF | Không bắt buộc (thiết bị soát vé dùng chung); bù bằng assignment có thời hạn theo suất diễn + cổng |
| CUSTOMER | Tùy chọn |

- TOTP theo RFC 6238 (30 giây, 6 chữ số); secret mã hóa khi lưu (`mfa_factors`), không hiển thị lại sau khi đăng ký.
- 10 recovery code dùng một lần, lưu hash.
- Chặn dùng lại mã TOTP trong cùng cửa sổ thời gian; giới hạn số lần nhập sai.
- Step-up: yêu cầu nhập lại TOTP cho hành động nhạy cảm — duyệt hoàn tiền vượt ngưỡng, phê duyệt/thực thi phương án Recovery, gán role nền tảng, break-glass.

## 4. Rate limit và lockout

Ngưỡng số **chỉ định nghĩa một lần** tại MOD-01: [BR-ACC-006](../06-modules/01-account-identity/business-rules.md#br-acc-006--khóa-tạm-khi-đăng-nhập-sai) (lockout) và [BR-ACC-029](../06-modules/01-account-identity/business-rules.md#br-acc-029--rate-limit) (rate limit, chọn mức chặt hơn khi hợp nhất). Bảng dưới chỉ tóm tắt để tra cứu; khi đổi ngưỡng sửa ở BR của MOD-01.

| Điểm | Nguồn ngưỡng (đề xuất, chốt sau đo tải) | Khi vượt |
|---|---|---|
| Đăng nhập sai theo tài khoản | BR-ACC-006 | 423 `ACC_TEMPORARILY_LOCKED`, khóa tạm, tăng dần; email thông báo; **không** khóa vĩnh viễn (tránh bị lợi dụng khóa tài khoản người khác) |
| Đăng nhập theo IP và theo email | BR-ACC-029 | 429 `ACC_RATE_LIMITED` + `Retry-After`; bot challenge (Phase 4, cùng MOD-16 FAE) |
| Quên mật khẩu, đăng ký, refresh | BR-ACC-029 | 429 `ACC_RATE_LIMITED` (quên mật khẩu vẫn trả 202 giống thành công) |
| Nhập TOTP | 5 lần sai / 5 phút (chỉ áp cho bước 2FA, chưa có BR riêng ở MOD-01) | Khóa bước 2FA tạm thời |
| Gửi/nhập OTP | BR-ACC-035 | `ACC_OTP_*` (§6.1) |
| Rate limit tầng proxy/ứng dụng chung | BR-OPS-027 (MOD-14) | 429 `OPS_RATE_LIMITED` |

- Thông điệp đăng nhập sai luôn là "Email hoặc mật khẩu không đúng." (`ACC_INVALID_CREDENTIALS`) — không phân biệt email không tồn tại (SEC-007).
- Khóa tài khoản do Admin thực hiện phát `identity.user.locked` và thu hồi mọi refresh token.
- Rate limit phải dùng được khi chưa có Redis (bộ đếm PostgreSQL hoặc bộ nhớ một instance) — phụ thuộc ADR-008.

## 5. Kiểm thử bảo mật xác thực (dự kiến)

| Kịch bản | Kỳ vọng |
|---|---|
| JWT `alg: none`, chữ ký sai, `aud` sai, hết hạn | 401 |
| Dùng lại refresh token đã xoay | 401, family bị thu hồi, audit |
| Brute force 6 lần sai | Khóa tạm, không tiết lộ tài khoản tồn tại |
| Role bị thu hồi khi access token còn hạn | Request tiếp theo bị 403 |
| Mã TOTP dùng lại | Từ chối |
| OTP sai quá số lần / dùng lại challenge đã tiêu thụ | `ACC_OTP_TOO_MANY_ATTEMPTS` / `ACC_OTP_INVALID` |
| Callback Google sai `state`, `email_verified=false`, email trùng chưa nhập mật khẩu | `ACC_OAUTH_STATE_INVALID` / `ACC_OAUTH_EMAIL_UNVERIFIED` / `ACC_OAUTH_LINK_REQUIRED` |
| Admin gọi API `/api/v1/admin/*` không có `mfa` trong `amr` | 403 `OPS_ADMIN_MFA_REQUIRED` |

Test case chính thức: `TC-ACC-NNN` trong [MOD-01 test-cases](../06-modules/01-account-identity/test-cases.md).

## 6. Phương thức đăng nhập bổ sung (spec v2)

### 6.1. OTP (SMS mô phỏng / email) — FEAT-ACC-018

| Hạng mục | Quy định (nguồn: BR-ACC-034, BR-ACC-035) |
|---|---|
| Mã | 6 chữ số ngẫu nhiên an toàn, lưu **băm** HMAC-SHA-256 trong `otp_challenges`; dùng một lần; challenge mới vô hiệu challenge cũ cùng (đích, mục đích) |
| Mục đích | `PHONE_VERIFY`, `LOGIN`, `STEP_UP`, `SESSION_RESCUE` |
| Giới hạn | TTL `auth.otp_ttl_seconds`, số lần thử `auth.otp_max_attempts`, gửi lại sau `auth.otp_resend_seconds`, hạn mức theo đích và theo IP — giá trị đề xuất tại BR-ACC-035 |
| Định danh SĐT | Chỉ SĐT đã xác minh (`phone_verified_at`) dùng để đăng nhập; SĐT chưa xác minh trả cùng phản hồi như sai thông tin (không lộ tài khoản) |
| Kênh | SMS là **kênh mô phỏng** qua Notification Center MOD-14 — không gửi thật; mã OTP không bao giờ ghi vào log hay `audit_logs` |
| Lỗi | `ACC_OTP_INVALID`, `ACC_OTP_TOO_MANY_ATTEMPTS`, `ACC_OTP_EXPIRED`, `ACC_OTP_RESEND_TOO_SOON`; mục đích `LOGIN` vượt hạn mức vẫn trả 202 (không lộ thông tin) |

### 6.2. Đăng nhập Google (OIDC) — FEAT-ACC-017

| Hạng mục | Quy định (nguồn: BR-ACC-036) |
|---|---|
| Luồng | Authorization Code + PKCE (S256), `state` và `nonce` một lần, TTL 10 phút (API-ACC-046..048) |
| Xác minh ID token | Chữ ký theo JWKS, `iss`, `aud`, `exp`; chỉ chấp nhận `email_verified=true` |
| Liên kết | Định danh là `sub` (bảng `external_identities`, UNIQUE `(provider, subject)`), không phải email; email trùng tài khoản có mật khẩu → chỉ liên kết sau khi nhập đúng mật khẩu (chống chiếm tài khoản) |
| 2FA | 2FA của V-TICKET vẫn áp dụng sau khi Google xác thực |
| IdP | Phase 1 dùng **IdP giả lập**; tích hợp Google thật là **quyết định mở** (chờ người dùng/PO) |

### 6.3. Lịch sử đăng nhập và đăng nhập bất thường — FEAT-ACC-022, FEAT-ACC-023

- Mọi lần thử đăng nhập ghi `login_history` (kể cả định danh không tồn tại, lưu `identifier_hash`), IP rút gọn /24, /48 (BR-ACC-043).
- `LoginRiskEvaluator` chấm điểm bằng luật minh bạch (thiết bị mới, quốc gia khác, di chuyển bất khả, sai nhiều lần, IP bị chặn — BR-ACC-044, ngưỡng là đề xuất): `MEDIUM` → phát `identity.session.suspicious_login_detected` + thông báo; `HIGH` → bắt buộc OTP email trước khi cấp phiên. Nguồn GeoIP là **quyết định mở**.
- "Đăng xuất mọi thiết bị" (BR-ACC-037) thu hồi mọi session và refresh family, phát `identity.session.revoked` để WebSocket gateway ngắt kết nối.

## 7. Liên kết

[security-requirements](security-requirements.md) · [authorization-security](authorization-security.md) · [audit-logging](audit-logging.md)

# Authentication — V-TICKET 2.0 API

> Cách client chứng minh danh tính khi gọi REST, WebSocket và callback cho 6 portal của đặc tả v2. [OpenAPI](openapi.json) phản ánh phần đã có. OTP, MFA, đăng nhập Google và WebSocket vẫn là đề xuất.
> Quyết định nền: [ADR-011 JWT + rotating refresh token](../18-decisions/ADR-011-jwt-refresh-rotation.md) (Proposed). Chi tiết bảo mật (hash mật khẩu, lockout, kiểm thử): [authentication-security](../15-security/authentication-security.md). Endpoint gốc: [MOD-01 api-specification](../06-modules/01-account-identity/api-specification.md); quy tắc: [MOD-01 business-rules](../06-modules/01-account-identity/business-rules.md) (BR-ACC-034..037, 043..045 bổ sung theo đặc tả v2). Mọi phương thức đăng nhập thuộc **Phase 1** (FEAT-ACC-001..018).

## 1. Các loại chủ thể và cơ chế xác thực

| Chủ thể | Cơ chế | Dùng ở | Ghi chú |
|---|---|---|---|
| Người dùng (CUSTOMER, ORGANIZER, VENUE_MANAGER, STAFF, ACCOUNTANT, OPERATOR, ANALYST, ADMIN, SUPER_ADMIN) | `Authorization: Bearer <access JWT>` | Mọi route không công khai (Current: route có `requireUser`) | Một tài khoản có thể giữ nhiều role; quyền tính theo `role_assignments`, không theo token |
| GUEST (chưa đăng nhập) | Không token | Route công khai: danh mục sự kiện, sơ đồ ghế đã publish, đăng ký/đăng nhập, WS room `performance:{id}` | Không có assignment |
| Phiên làm mới | Cookie `vt_refresh` (opaque, httpOnly) | Chỉ `/api/v1/auth/refresh`, `/api/v1/auth/logout` | `Path=/api/v1/auth` nên trình duyệt không gửi cookie ở route khác |
| Bước 2FA | `mfaToken` ngắn hạn trong body | API-ACC-005 | Chỉ đổi được lấy access token, không gọi API khác |
| Thử thách OTP / step-up | `otpId` + mã 6 số (API-ACC-045); kết quả `STEP_UP` là `stepUpToken` hiệu lực 300 giây | Đăng nhập rủi ro `HIGH`, thao tác nhạy cảm, quyết định phê duyệt (API-ACC-077 nhận `stepUpToken`) | Không phải access token; chỉ chứng minh vừa xác thực lại |
| Đăng nhập Google | OIDC Authorization Code + PKCE, cookie tạm `vt_oauth` (state, verifier, nonce — TTL 10 phút) | API-ACC-046..048 | Phase 1 dùng **IdP giả lập**; dùng Google thật là quyết định mở (§8 AUTH-06) |
| Người mua đã qua phòng chờ | `X-Admission-Token` **cộng thêm** Bearer | Route mua vé khi suất diễn bật phòng chờ (MOD-04 BKG, MOD-06 SSA, MOD-15 GSO, MOD-18 REC); MOD-04 xác minh qua `AdmissionTokenVerifier` (API-WRM-014) | Không thay thế xác thực người dùng; thiếu/sai → 403 `BKG_ADMISSION_REQUIRED` / `SSA_ADMISSION_REQUIRED` / `GSO_ADMISSION_REQUIRED` / `REC_ADMISSION_REQUIRED` |
| Pipeline ML Python (offline) | Token service account `svc-ml-pipeline` (PERM-AIM-017) | `/internal/ml/*` (API-AIM-009, 010, 015) | Chỉ trong mạng nội bộ Docker, không ra Internet |
| Payment provider mô phỏng (sandbox) | HMAC `X-Sim-Signature` + `X-Sim-Timestamp` | `POST /payments/simulator/callbacks` (API-PAY-006) | Không có JWT — [integration-events §2](integration-events.md#2-cổng-thanh-toán-mô-phỏng-adr-013) |
| Thiết bị soát vé | Bearer của tài khoản STAFF + `deviceId` trong body quét | `/staff/checkins*` | Quyền theo `staff_assignments` còn hiệu lực (performance + gate) |

## 2. Endpoint xác thực (MOD-01)

| API | Endpoint | Auth | Kết quả | Lỗi chính |
|---|---|---|---|---|
| API-ACC-001 | `POST /auth/register` | None | 202 (gửi email xác minh qua outbox) | 422 `ACC_VALIDATION_FAILED`, `ACC_WEAK_PASSWORD`; 429 `ACC_RATE_LIMITED` |
| API-ACC-002 | `POST /auth/verify-email` | None | 200 `{status:"ACTIVE"}` | 400 `ACC_TOKEN_INVALID` với token đã dùng, đã thay hoặc lạ. 410 `ACC_TOKEN_EXPIRED` với token còn mở hết hạn |
| API-ACC-003 | `POST /auth/verify-email/resend` | None | 202 với email đúng định dạng, kể cả email lạ, không chờ xác minh hoặc đủ 5 lần cấp/24h gồm lần đầu | 400 nếu body sai. Không dùng 429 cho quota này |
| API-ACC-004 | `POST /auth/login` | None | `identifier` = email **hoặc** SĐT E.164 đã xác minh + mật khẩu. 200 `{accessToken, expiresIn, user}` + cookie **hoặc** 200 `{mfaRequired:true, mfaToken}` **hoặc** 200 `{challengeRequired:true, otpId}` khi rủi ro `HIGH` (BR-ACC-044) | 401 `ACC_INVALID_CREDENTIALS`; 423 `ACC_TEMPORARILY_LOCKED`, `ACC_ACCOUNT_LOCKED`; 403 `ACC_MFA_ENROLLMENT_REQUIRED`; 429 |
| API-ACC-005 | `POST /auth/mfa/verify` | `mfaToken` | 200 như login | 401 `ACC_MFA_INVALID_CODE`; 410 `ACC_TOKEN_EXPIRED` |
| API-ACC-006 | `POST /auth/refresh` | Cookie + header `X-Requested-With: vticket` | 200 `{accessToken, expiresIn}` + cookie mới | 401 `ACC_SESSION_EXPIRED`, `ACC_REFRESH_REUSED`; 409 `ACC_REFRESH_CONFLICT`; 423 |
| API-ACC-007 | `POST /auth/logout` | Cookie hoặc Bearer | 204 (idempotent) | — |
| API-ACC-008 | `POST /auth/password/forgot` | None | Luôn 202 (không lộ email tồn tại) | — |
| API-ACC-009 | `POST /auth/password/reset` | None | 204, thu hồi mọi refresh token | 400, 410, 422 |
| API-ACC-010 | `PUT /me/password` | Bearer | 204 | 401, 422 |
| API-ACC-013..015 | `/me/mfa/totp` (đăng ký, xác nhận, tắt) | Bearer | — | 409 `ACC_MFA_ALREADY_ENABLED`; 403 `ACC_MFA_REQUIRED_FOR_ROLE` |
| API-ACC-016..018 | `/me/sessions` (liệt kê, thu hồi một, thu hồi các phiên khác) | Bearer | — | 404 `ACC_SESSION_NOT_FOUND` |
| API-ACC-042 | `GET /me/permissions` | Bearer | Danh sách `{code, scopeType, scopeId}` để FE ẩn/hiện chức năng | 401 |
| API-ACC-044 | `POST /auth/otp/send` | None (`LOGIN`, `SESSION_RESCUE`) / Bearer (`PHONE_VERIFY`, `STEP_UP`) | 202 `{otpId, expiresIn, resendAfter}`; gửi qua Notification Center (SMS **mô phỏng** hoặc email) | 429 `ACC_OTP_RESEND_TOO_SOON`, `ACC_RATE_LIMITED`; 422 |
| API-ACC-045 | `POST /auth/otp/verify` | Như API-ACC-044 | `LOGIN`/thử thách → như API-ACC-004; `PHONE_VERIFY` → `{phoneVerified:true}`; `STEP_UP` → `{stepUpToken, expiresIn:300}`; `SESSION_RESCUE` → `{revokedCount}` | 401 `ACC_OTP_INVALID`; 410 `ACC_OTP_EXPIRED`; 429 `ACC_OTP_TOO_MANY_ATTEMPTS` |
| API-ACC-046 | `GET /auth/oauth/google/start` | None | 302 tới IdP | 404 khi `auth.google.enabled=false` |
| API-ACC-047 | `POST /auth/oauth/google/callback` | Cookie `vt_oauth` | 200 như API-ACC-004; 409 `{linkRequired:true, linkToken}` khi email trùng tài khoản có mật khẩu | 400 `ACC_OAUTH_STATE_INVALID`; 403 `ACC_OAUTH_EMAIL_UNVERIFIED`; 409 `ACC_OAUTH_LINK_REQUIRED`; 502 `ACC_OAUTH_PROVIDER_ERROR`; 423 `ACC_ACCOUNT_LOCKED` |
| API-ACC-048 | `POST /auth/oauth/google/link` | `linkToken` | 200 như API-ACC-004 sau khi nhập đúng mật khẩu tài khoản có sẵn | 401 `ACC_INVALID_CREDENTIALS`; 410 `ACC_TOKEN_EXPIRED` |
| API-ACC-049 | `POST /auth/logout-all` | Bearer | 204, thu hồi mọi phiên + refresh family, phát `identity.session.revoked` từng phiên (BR-ACC-037) | 401 |
| API-ACC-059 / 060 / 061 | `/me/login-history`, `/admin/users/{userId}/login-history`, `POST /me/login-history/{entryId}/confirm` | Bearer | Lịch sử đăng nhập 180 ngày (BR-ACC-043); khách xác nhận/từ chối đăng nhập lạ — `DENIED` thu hồi phiên | 404, 409 |
| API-ACC-062 | `PUT /admin/roles/{roleCode}/session-policy` | Bearer (PERM-ACC-041) | Giới hạn phiên đồng thời theo role (BR-ACC-045) | 422 |

### 2.1. Phương thức đăng nhập (đặc tả v2)

| Phương thức | Luồng | Quy tắc |
|---|---|---|
| Email + mật khẩu | API-ACC-004 | BR-ACC-002, 006 (lockout), 029 (rate limit) |
| Số điện thoại + mật khẩu | API-ACC-004 với `identifier` là SĐT | Chỉ SĐT đã xác minh (`phone_verified_at`), lưu E.164, partial UNIQUE (BR-ACC-034) |
| Số điện thoại/email + OTP | API-ACC-044 (`purpose=LOGIN`) → API-ACC-045 | OTP 6 số, TTL 300 giây, tối đa 5 lần nhập/challenge, gửi lại sau 60 giây, ≤ 5 OTP/giờ/đích và 10/giờ/IP, lưu băm HMAC; SMS là kênh **mô phỏng** (BR-ACC-035) |
| Google | API-ACC-046 → 047 (→ 048 khi cần liên kết) | Định danh liên kết là `sub` của IdP (bảng `external_identities`), chỉ nhận `email_verified=true`; 2FA của V-TICKET vẫn áp dụng (BR-ACC-036) |
| Thử thách rủi ro | Login trả `challengeRequired` → OTP email | Điểm rủi ro: thiết bị mới, quốc gia khác, di chuyển bất khả (> 900 km/h), sai nhiều lần, IP chặn; `MEDIUM` → `identity.session.suspicious_login_detected` + thông báo; `HIGH` → OTP bắt buộc (BR-ACC-044, ngưỡng **đề xuất**, nguồn GeoIP là quyết định mở) |

## 3. Access token (JWT)

**Mục tiêu SEC-003 và BR-ACC-008.** Khi đăng nhập và refresh, server dùng issuer và audience cố định theo cấu hình môi trường, không lấy từ request. Trên API Bearer, kiểm cả hai giá trị kể cả khi chữ ký hợp lệ. Thiếu hoặc sai một trong hai → 401 trước xử lý nghiệp vụ. Giá trị trong ví dụ chỉ để minh họa. Không dùng ID token của Google làm access token nội bộ.

**Khoảng cách hiện tại.** [Adapter JWT](../../Backend/src/modules/identity/infrastructure/security/jwt-access-token.service.ts) đã giới hạn ES256 và kiểm exp, sub, sid, ver nhưng chưa phát hoặc kiểm iss/aud, chưa phát jti hay amr. [Use case](../../Backend/src/modules/identity/application/use-cases/authentication.ts) kiểm sessionActive và ver. TC-GEN-015 còn Planned. Khi chuyển sang hợp đồng đầy đủ, kiểm thử cả phiên có token cũ thiếu claim và đường đăng nhập lại.

| Thuộc tính | Đề xuất |
|---|---|
| TTL | ~15 phút |
| Thuật toán | Cố định whitelist phía server (MOD-01 ghi ES256); từ chối `alg: none` và thuật toán khác; xoay khóa bằng `kid` |
| Claim | `sub` (userId), `sid` (sessionId), `ver` (phiên bản thông tin xác thực), `amr` (phương thức xác thực), `iss`, `aud`, `iat`, `exp`, `jti` |
| Không chứa | Danh sách role/permission, email, PII — guard nạp `role_assignments` theo `sub` (cache ngắn, xóa khi `identity.role.assigned`/`identity.role.revoked`) theo [cửa sổ cache](../05-roles-permissions/access-control.md) |
| Lưu ở FE | Chỉ trong bộ nhớ (không `localStorage`/`sessionStorage`) |
| Kiểm tra | Chữ ký, `exp`, `aud`, `iss`; phiên `sid` chưa bị thu hồi; user không ở trạng thái `LOCKED` |

Ví dụ payload:

```json
{
  "sub": "0190f1c2-7a3e-7c11-9d2a-5b8e3f0a1c44",
  "sid": "0190f1c2-8b10-7e22-a1f3-2c9d4e5f6a70",
  "ver": 1,
  "amr": ["pwd"],
  "iss": "https://api.v-ticket.local",
  "aud": "v-ticket-web",
  "iat": 1797760800,
  "exp": 1797761700,
  "jti": "0190f1c2-8b11-7a00-b2c4-9e8f7d6c5b4a"
}
```

## 4. Refresh token xoay vòng

```mermaid
sequenceDiagram
    participant FE as Frontend
    participant API as Auth API (MOD-01)
    participant DB as refresh_tokens
    FE->>API: POST /api/v1/auth/login
    API->>DB: Tạo session + RT1 (lưu hash, family F)
    API-->>FE: 200 accessToken + Set-Cookie vt_refresh=RT1
    Note over FE: Access token hết hạn sau ~15 phút
    FE->>API: POST /api/v1/auth/refresh (cookie RT1)
    API->>DB: SELECT ... FOR UPDATE theo hash(RT1)
    alt RT1 hợp lệ, chưa xoay
        API->>DB: RT1 rotated, tạo RT2 cùng family F
        API-->>FE: 200 accessToken mới + cookie RT2
    else RT1 đã xoay (bị dùng lại)
        API->>DB: Thu hồi toàn bộ family F
        API-->>FE: 401 ACC_REFRESH_REUSED
    end
```

| Quy tắc | Nội dung |
|---|---|
| Định dạng | Chuỗi opaque ngẫu nhiên ≥ 256 bit; DB chỉ lưu hash (`refresh_tokens`) kèm `family_id`, `session_id`, `device_id`, `expires_at`, `rotated_at`, `revoked_at` |
| Cookie | `vt_refresh`; `HttpOnly; Secure; SameSite=Strict; Path=/api/v1/auth` |
| Chống CSRF | SameSite=Strict + bắt buộc header `X-Requested-With: vticket` ở `/auth/refresh` |
| Thời hạn | 7–30 ngày (đề xuất 14), idle timeout phiên đề xuất 7 ngày — quyết định mở |
| Hai tab refresh cùng lúc | 409 `ACC_REFRESH_CONFLICT`; cửa sổ ân hạn có/không là quyết định mở trong ADR-011 |
| Sự kiện thu hồi toàn bộ | Đổi/đặt lại mật khẩu, Admin khóa tài khoản (`identity.user.locked`), "đăng xuất mọi thiết bị" (API-ACC-049), xóa tài khoản (`identity.user.deleted`), phát hiện dùng lại token |
| Giới hạn phiên | Theo role (BR-ACC-045, đề xuất): CUSTOMER 10, ORGANIZER/VENUE_MANAGER/ACCOUNTANT/ANALYST 5, STAFF 2 — vượt thì thu hồi phiên cũ nhất; OPERATOR/ADMIN/SUPER_ADMIN 3 — vượt thì từ chối phiên mới (`ACC_SESSION_LIMIT_REACHED`) |

FE xử lý 401: gọi refresh **một lần** → thất bại thì về trang đăng nhập, giữ `returnUrl` ([error-handling §6](../13-engineering/error-handling.md#6-frontend)). Hold ghế đang giữ không bị mất khi refresh vì hold gắn `userId`, không gắn token.

## 5. 2FA và step-up

2FA dùng TOTP (RFC 6238, 6 chữ số, bước 30 giây, ±1 bước, chống replay, 10 recovery code — BR-ACC-014), đăng ký qua API-ACC-013..015, thuộc Phase 1 (FEAT-ACC-008).

| Role | 2FA |
|---|---|
| SUPER_ADMIN, ADMIN, OPERATOR, ACCOUNTANT | Bắt buộc trước khi dùng quyền của role (BR-ACC-013; login trả 403 `ACC_MFA_ENROLLMENT_REQUIRED` nếu chưa đăng ký); API quản trị của MOD-14 yêu cầu token có `amr` chứa MFA (403 `OPS_ADMIN_MFA_REQUIRED`) |
| ORGANIZER, VENUE_MANAGER, ANALYST | Khuyến nghị; tổ chức có thể bắt buộc |
| STAFF | Không bắt buộc; bù bằng assignment có thời hạn theo suất diễn + cổng |
| CUSTOMER | Tùy chọn |

Step-up (nhập lại TOTP hoặc OTP `STEP_UP` → `stepUpToken` 300 giây; thiếu → 403 `ACC_STEP_UP_REQUIRED`) cho: quyết định bước phê duyệt của engine MOD-01 khi policy yêu cầu (API-ACC-077 — hoàn tiền vượt ngưỡng, recovery plan, quyết toán, compensation), thực thi recovery plan (MOD-12), gán role nền tảng (MOD-01), break-glass (API-ACC-043).

## 6. Xác thực WebSocket

| Quy tắc | Nội dung |
|---|---|
| Handshake | Namespace `/ws`; JWT gửi trong payload handshake (`auth.token`), **không** đặt trong query string (tránh lộ qua log) |
| Guest | Kết nối không token, chỉ được subscribe room `performance:{id}` của suất diễn công khai |
| Token hết hạn | Kết nối đang mở được giữ tới khi server phát hiện phiên bị thu hồi; FE refresh rồi gửi lại token; server gửi `session.revoked` và đóng kết nối khi phiên bị thu hồi |
| Quyền theo room | Kiểm lúc subscribe — [authorization §5](authorization.md#5-websocket) |

## 7. Rate limit và lockout

Ngưỡng định nghĩa một lần tại MOD-01 (BR-ACC-006 lockout, BR-ACC-029 rate limit) — tóm tắt ở [authentication-security §4](../15-security/authentication-security.md#4-rate-limit-và-lockout).

| Điểm | Nguồn ngưỡng | Khi vượt |
|---|---|---|
| Sai mật khẩu theo tài khoản | BR-ACC-006 | 423 `ACC_TEMPORARILY_LOCKED`, tăng dần, không khóa vĩnh viễn |
| Đăng nhập theo IP / theo email, đăng ký, refresh | BR-ACC-029 | 429 `ACC_RATE_LIMITED` + `Retry-After` |
| Gửi/nhập OTP | BR-ACC-035 | 429 `ACC_OTP_RESEND_TOO_SOON` / `ACC_OTP_TOO_MANY_ATTEMPTS`; 410 `ACC_OTP_EXPIRED` |
| Quên mật khẩu | BR-ACC-029 | Vẫn trả 202 |
| Nhập TOTP sai | 5 lần sai / 5 phút ([authentication-security §4](../15-security/authentication-security.md#4-rate-limit-và-lockout)) | Khóa bước 2FA tạm thời |

## 8. Điểm chưa thống nhất

| # | Vấn đề | Nguồn A | Nguồn B | Đề xuất |
|---|---|---|---|---|
| AUTH-01 | Mã lỗi dùng lại refresh token | `ACC_REFRESH_REUSED` (MOD-01) | Tên cũ ở 15-security | **Đã xử lý:** thống nhất `ACC_REFRESH_REUSED` 401 ở mọi tài liệu |
| AUTH-02 | Claim JWT | MOD-01 ghi `sub`, `sid`, `ver` | 15-security ghi `sub`, `sid`, `iss`, `aud`, `iat`, `exp`, `jti` | Đã đồng bộ hợp đồng đích §3, còn thiếu claim trong adapter hiện tại |
| AUTH-03 | Ngưỡng rate limit đăng nhập và mã lỗi | MOD-01 BR-ACC-029 | 15-security (số cũ lỏng hơn) | **Đã xử lý:** giữ mức chặt hơn của BR-ACC-029, mã `ACC_RATE_LIMITED`; 15-security và tài liệu này chỉ tham chiếu |
| AUTH-04 | Ưu tiên 2FA | API MFA (API-ACC-005, 013–015) | 15-security bắt buộc 2FA cho 4 role nền tảng | **Đã xử lý theo đặc tả v2:** FEAT-ACC-008 (TOTP) thuộc Phase 1 cùng mọi role nền tảng |
| AUTH-05 | `ACC_TOKEN_EXPIRED` dùng cho hai nghĩa | 410 token một lần | 401 access token | **Đã xử lý:** `ACC_TOKEN_EXPIRED` 410 chỉ cho token một lần (email, reset, `mfaToken`, `linkToken`); access token hết hạn dùng `ACC_ACCESS_TOKEN_EXPIRED` 401 |
| AUTH-06 | Google thật hay IdP giả lập | BR-ACC-036, README MOD-01: Phase 1 dùng IdP giả lập | Đặc tả v2 liệt kê "đăng nhập Google" | **Mở (D17, chờ PO):** API giữ nguyên hợp đồng OIDC cho cả hai; cờ `auth.google.enabled` tắt endpoint khi không cấu hình |
| AUTH-07 | Nguồn GeoIP cho chấm rủi ro đăng nhập | BR-ACC-044 cần quốc gia/khoảng cách | Chưa chọn nguồn dữ liệu | **Mở (D17):** khi chưa có, bỏ tín hiệu quốc gia/di chuyển bất khả, chỉ dùng thiết bị mới, sai nhiều lần, IP chặn |
| AUTH-08 | Hai mã cho tài khoản bị khóa | `ACC_ACCOUNT_LOCKED` 423 ở login/refresh/Google | API-ACC-058 ghi 403 | Thống nhất 423 ([error-codes §4.7](error-codes.md#47-mã-có-nhiều-http-status)) |

## 9. Liên kết

[api-conventions](api-conventions.md) · [authorization](authorization.md) · [error-codes](error-codes.md) · [websocket-events](websocket-events.md) · [integration-events](integration-events.md) · [authentication-security](../15-security/authentication-security.md)

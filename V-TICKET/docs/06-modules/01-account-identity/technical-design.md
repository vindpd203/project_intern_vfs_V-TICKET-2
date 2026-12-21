# Technical Design — MOD-01 ACC

> Phân biệt: **[Đã chốt]** = quyết định đã có ADR Accepted hoặc từ mindmap gốc; **[Đề xuất]** = cần ADR/PoC trước khi triển khai. [Identity hiện tại](../../../Backend/src/modules/identity/index.ts) dùng Express, Zod và pg. Các thành phần mở rộng là đề xuất.

## 1. Problem

| # | Vấn đề | Ràng buộc V-TICKET |
|---|---|---|
| 1 | Xác thực mọi request ở tải mở bán mà không biến DB thành nút cổ chai | Mục tiêu nghiên cứu 50.000 người dùng đồng thời (chưa kiểm chứng) |
| 2 | Phiên phải sống qua hold 5 phút + thanh toán nhưng token lộ thì thiệt hại nhỏ | Access ngắn, refresh xoay vòng |
| 3 | Phân quyền nhiều tầng scope (platform/org/venue/event/performance) dùng chung cho 20 module | Một guard, một nguồn permission |
| 4 | Chống leo thang đặc quyền | SOD-04, không tự nâng quyền |
| 5 | (Spec v2) Một cơ chế phê duyệt 1–2 cấp cho nhiều module mà không để ACC ghi trạng thái của module khác | §V.4, BR-ACC-052..056 |
| 6 | (Spec v2) Đăng nhập SĐT/OTP, Google và phát hiện đăng nhập bất thường không làm lộ việc tài khoản có tồn tại | BR-ACC-007, BR-ACC-034..036, BR-ACC-044 |

## 2. Proposed solution

| Thành phần | Giải pháp | Trạng thái |
|---|---|---|
| Kiến trúc | Module `identity` trong Modular Monolith. Chỉ import qua `index.ts`, xác thực bằng `requireUser`. Scoped RBAC còn dự kiến. | ADR-001, ADR-015/016 (Accepted 21/12/2026) |
| Access token | JWT ES256, 15 phút, header `kid`, payload đích `sub, sid, ver, amr, iss, aud, iat, exp, jti` theo [SEC-003 và trạng thái adapter](../../10-api/authentication.md#3-access-token-jwt); **không** nhúng permission (tránh token phình và quyền cũ) | [Đề xuất] ADR-011 |
| Refresh token | Opaque 256-bit, lưu SHA-256, xoay vòng theo family, reuse detection, cookie httpOnly | [Đề xuất] ADR-011 |
| Mật khẩu | Argon2id (thư viện `argon2` native) | [Đề xuất] |
| Phân quyền | Scoped RBAC: `PermissionResolver` tính `Set<{code, scopeType, scopeId}>` từ `role_assignments ⋈ role_permissions`; decorator `@RequirePermission('event.update.organization', {scopeFrom: 'params.eventId'})` + `ScopeResolver` hỏi module sở hữu tài nguyên "tài nguyên này thuộc org/venue/event nào" | [Đề xuất] |
| Cache quyền | In-process LRU TTL 60s, invalidate qua domain event; Redis nếu ADR-008 chấp thuận | [Đề xuất], phụ thuộc PoC-01 |
| Sự kiện | Transactional Outbox (`outbox_messages`) | [Đề xuất] ADR-007 |
| MFA | TOTP RFC 6238 (thư viện `otplib`), secret AES-256-GCM | [Đề xuất] |
| OTP (spec v2) | `OtpService`: mã 6 số từ CSPRNG, lưu HMAC-SHA-256, so khớp hằng thời gian, `SELECT … FOR UPDATE` khi xác minh; chuyển phát qua Notification Center MOD-14 (SMS mô phỏng/email) | [Đề xuất] |
| Google (spec v2) | `OAuthService` OIDC authorization code + PKCE, `state` + `nonce` trong cookie `vt_oauth` ngắn hạn; Phase 1 dùng IdP giả lập cùng giao thức | [Đề xuất] |
| Rủi ro đăng nhập (spec v2) | `LoginRiskEvaluator` hàm thuần theo luật (thiết bị mới, quốc gia mới, di chuyển bất khả, chuỗi sai, IP bị chặn) → `LOW/MEDIUM/HIGH`; không ML ở Phase 1 | [Đề xuất] |
| Engine phê duyệt (spec v2) | `ApprovalService` (in-process, cùng transaction với module gọi) + `ApprovalPolicyRegistry` + `ApprovalSubjectPort` do module sở hữu hiện thực; sự kiện quyết định qua outbox | [Đề xuất] |

## 3. Alternatives & trade-offs

| Phương án | Ưu | Nhược | Kết luận |
|---|---|---|---|
| Session cookie phía server (stateful) | Thu hồi tức thì | Tra DB/Redis mọi request; khó cho WebSocket đa instance | Không chọn cho mọi request; dùng kiểm tra session chỉ với API nhạy cảm (BR-ACC-012) |
| JWT dài hạn không refresh | Đơn giản | Không thu hồi được | Loại |
| Nhúng permission vào JWT | Không cần tra quyền | Token lớn (Organizer nhiều scope), quyền cũ tới 15 phút | Loại; dùng cache 60s có invalidation |
| Dịch vụ IdP ngoài (Keycloak, Auth0) | Tính năng đầy đủ | Thêm hạ tầng, khó mô phỏng/benchmark, scope RBAC theo performance vẫn phải tự làm | Không chọn; chỉ tích hợp Google làm IdP ngoài cho đăng nhập (FEAT-ACC-017, sandbox) |
| ABAC/Policy engine (OPA, Casbin) | Linh hoạt | Học thêm, khó audit cho dự án học thuật | Không chọn; RBAC + state guard trong domain đủ |

## 4. Components

```mermaid
flowchart TB
    subgraph identity["Module identity (ACC)"]
        AC["AuthController"] --> AS["AuthService"]
        AS --> PH["PasswordHasher (Argon2id)"]
        AS --> TS["TokenService (JWT ES256, refresh rotation)"]
        AS --> MS["MfaService"]
        PC["ProfileController"] --> US["UserService"]
        OC["OrganizationController"] --> OS["OrganizationService"]
        RC["RoleAssignmentController"] --> RS["RoleAssignmentService"]
        RS --> SOD["SodPolicy (self-escalation, two-person, min SA)"]
        PR["PermissionResolver + Cache"]
        OTP["OtpService"]
        OA["OAuthService (Google OIDC)"]
        LR["LoginRiskEvaluator"]
        APS["ApprovalService + ApprovalPolicyRegistry"]
        VS["ViolationService (consumer access.risk.flagged, ml.anomaly.detected)"]
        AG["AuthGuard / PermissionGuard (export)"] --> PR
        REPO["Repository pg"]
        OB["OutboxWriter"]
    end
    AS --> REPO
    US --> REPO
    OS --> REPO
    RS --> REPO
    AS --> OB
    OS --> OB
    RS --> OB
    AG --> SR["ScopeResolver của module sở hữu tài nguyên (EVT, BKG, TKT...)"]
    AS --> OTP
    AS --> OA
    AS --> LR
    APS --> REPO
    APS --> OB
    VS --> REPO
    APS --> PORT["ApprovalSubjectPort của module sở hữu đối tượng (EVT, MAP, PRICING, PAY, RCV)"]
```

## 5. Data flow chính

1. **Request có Bearer**: `AuthGuard` xác minh chữ ký bằng public key trong bộ nhớ (không I/O) → nếu route nhạy cảm: kiểm tra `sid` trong cache session-status (≤ 30s) → `PermissionGuard` lấy permission set (cache ≤ 60s) → `ScopeResolver` → handler → domain kiểm tra state/invariant.
2. **Refresh**: transaction ngắn, khóa 1 dòng `refresh_tokens` → không tranh chấp giữa user khác nhau.
3. **Thay đổi quyền**: transaction ghi assignment + outbox → relay phát `identity.role.*` → consumer trong cùng process xóa cache.
4. **Phê duyệt (spec v2)**: module sở hữu mở transaction → đưa đối tượng sang chờ duyệt → `ApprovalService.requestApproval(…, tx)` ghi request/step/outbox trong cùng transaction → commit. Quyết định: `ApprovalService` khóa dòng request, kiểm SoD, ghi step + outbox → module sở hữu tiêu thụ `identity.approval.approved/rejected` (idempotent) và đổi trạng thái đối tượng.
5. **Nhật ký hoạt động người dùng (spec v2)**: ACC không có bảng riêng; màn hình SCR-ACC-032 gọi API tra cứu audit do MOD-20 sở hữu (`GET /ttm/audit-trail`, lọc theo `actor_user_id`).

## 6. Concurrency & transaction

| Tình huống | Cơ chế |
|---|---|
| Đăng ký trùng email | Unique index, bắt lỗi `23505` → nhánh "đã tồn tại" |
| Refresh đồng thời | `SELECT … FOR UPDATE` + grace 10s |
| Bộ đếm đăng nhập sai | `UPDATE users SET failed_login_count = failed_login_count + 1 … RETURNING` (atomic) |
| Organizer cuối / min Super Admin | Khóa dòng `organizations`; advisory lock `pg_advisory_xact_lock(hashtext('platform_super_admins'))` |
| Sửa hồ sơ/tổ chức | Optimistic lock `version` + `If-Match` |
| (Spec v2) Hai người duyệt cùng một bước | `SELECT … FOR UPDATE` `approval_requests`; UNIQUE `(request_id, level)` và `(request_id, decided_by)` |
| (Spec v2) Gửi trùng yêu cầu phê duyệt | Partial UNIQUE `(subject_type, subject_id) WHERE status='PENDING'` + `Idempotency-Key` |
| (Spec v2) Giới hạn phiên đồng thời | Đếm phiên ACTIVE trong transaction tạo phiên, khóa dòng `users` |
| (Spec v2) Chuyển quyền sở hữu | Khóa dòng `organizations` rồi transfer |

Isolation mặc định READ COMMITTED; các thao tác trên dựa vào khóa tường minh, không cần SERIALIZABLE.

## 7. Error handling

RFC 9457 qua `ProblemDetailsFilter` toàn cục; mapping lỗi domain → `ACC_*`. Không bao giờ trả stack trace. Lỗi xác thực trả thông điệp chung (BR-ACC-007). Lỗi hạ tầng → 503 `ACC_SERVICE_UNAVAILABLE` kèm `Retry-After`.

## 8. Security

| Mối đe dọa | Biện pháp |
|---|---|
| Brute-force / credential stuffing | BR-ACC-006, BR-ACC-029; theo dõi tỷ lệ đăng nhập thất bại theo IP |
| XSS đánh cắp token | Access token chỉ trong bộ nhớ; refresh httpOnly; CSP chặt ([authentication-security.md](../../15-security/authentication-security.md)) |
| CSRF trên refresh/logout | SameSite=Strict + header `X-Requested-With` + Path giới hạn |
| Token theft | Rotation + reuse detection; xoay `kid` định kỳ 90 ngày |
| Leo thang đặc quyền | BR-ACC-022 (domain + DB CHECK), SOD-04, audit |
| Lộ PII qua role nền tảng | Serializer che theo role (BR-ACC-030) |
| Open redirect qua `returnUrl` | Chỉ chấp nhận path nội bộ |
| (Spec v2) Dò tài khoản qua SĐT/OTP | Phản hồi 202 giống nhau, không gửi SMS cho SĐT không tồn tại; rate limit theo SĐT và IP (BR-ACC-035) |
| (Spec v2) CSRF/replay luồng Google | `state` + PKCE + `nonce`; liên kết tài khoản có sẵn bắt buộc nhập mật khẩu (BR-ACC-036) |
| (Spec v2) Tự duyệt / thông đồng | BR-ACC-053 ở domain + DB CHECK/UNIQUE; chính sách rủi ro cao không hạ xuống 1 cấp (BR-ACC-054) |

## 9. Performance, scalability, caching

- Xác minh JWT là CPU-bound, không I/O → mở rộng ngang theo instance.
- Endpoint nóng khi mở bán: refresh và `/me/permissions`; cả hai đều 1 truy vấn theo index + cache.
- Argon2id tốn CPU có chủ đích → đăng nhập hàng loạt có thể bão hòa CPU; giảm thiểu bằng rate limit và khuyến khích đăng nhập trước giờ mở bán (UX của WRM). Cần đo trong MOD-13 — **chưa có số liệu**.
- Cache: public key JWT (bộ nhớ), session-status 30s, permission set 60s.

## 10. Observability

| Loại | Tín hiệu |
|---|---|
| Metrics | `auth_login_total{result,method}`, `auth_otp_sent_total{purpose}`, `auth_suspicious_login_total{risk}`, `approval_pending_total{subject_type}`, `approval_decision_latency_seconds{subject_type}`, `auth_refresh_total{result}`, `auth_refresh_reuse_detected_total`, `auth_rate_limited_total{endpoint}`, `permission_cache_hit_ratio`, độ trễ p95 login/refresh |
| Logs | JSON có `traceId`, `userId` (không email), không token/hash |
| Alerts | Reuse detected tăng đột biến; tỷ lệ login thất bại > ngưỡng; break-glass kích hoạt; outbox lag ACC > 60s |
| Tracing | OpenTelemetry span cho guard và handler |

## 11. Patterns & SOLID

| Pattern / Nguyên tắc | Áp dụng |
|---|---|
| Strategy | `PasswordHasher`, `MfaVerifier` (TOTP, OTP SMS mô phỏng/email; WebAuthn ngoài phạm vi) có thể thay thế |
| Policy object | `SodPolicy` gom mọi quy tắc SoD, test độc lập |
| Repository | Truy cập pg tách khỏi domain service |
| Transactional Outbox | Sự kiện `identity.*` |
| Guard/Decorator | `@RequirePermission` khai báo quyền tại controller |
| SRP | Tách `TokenService` (cấp/xoay token) khỏi `AuthService` (luồng nghiệp vụ) |
| OCP | Thêm permission mới = seed dữ liệu, không sửa guard |
| DIP | Module khác phụ thuộc interface `IdentityQueryService`, không phụ thuộc mô hình dữ liệu của ACC |
| ISP | `ScopeResolver` là interface nhỏ mỗi module tự hiện thực cho tài nguyên của mình |

## 12. Quyết định mở

| # | Câu hỏi | Đề xuất |
|---|---|---|
| 1 | Khởi tạo 2 Super Admin đầu tiên | Seed script chạy một lần, ngoài API, có audit (MOD-14) |
| 2 | Không có module Notification riêng trong 20 module | Email adapter thuộc MOD-14; nội dung email do module nghiệp vụ sở hữu |
| 3 | Redis cho rate limit/cache | Chờ PoC-01 / ADR-008 |
| 4 | ~~2FA bắt buộc chỉ từ P1 → MVP có rủi ro tài khoản Admin~~ | **Đã đóng** theo spec v2: ACC (gồm 2FA) thuộc Phase 1 |
| 5 | Lưu trữ audit bao lâu | Theo [data-lifecycle](../../09-database/data-lifecycle.md) |
| 6 | (Spec v2) Tích hợp Google thật hay chỉ IdP giả lập | Phase 1 dùng IdP giả lập cùng giao thức OIDC; tích hợp thật cần client secret (MOD-14) và quyết định của người dùng |
| 7 | (Spec v2) Nguồn ước lượng quốc gia từ IP (GeoIP) | Cơ sở dữ liệu GeoIP offline; chưa chọn nguồn — khi thiếu thì bỏ tín hiệu quốc gia (không chặn đăng nhập) |
| 8 | (Spec v2) Chủ sở hữu tổ chức bị khóa/xóa | Đề xuất: Admin chỉ định Organizer khác làm chủ sở hữu qua engine phê duyệt (cần xác nhận) |
| 9 | (Spec v2) Giá trị mặc định của approval policy (số cấp, ngưỡng, hạn) | BR-ACC-054 chỉ là đề xuất; module sở hữu đối tượng (MOD-02, 03, 07, 08, 12) chốt khi cập nhật tài liệu của mình |

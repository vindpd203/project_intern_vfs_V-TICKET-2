# WF-GEN-001 — Đăng ký và xác thực tài khoản (spec WF01)

> Nguồn yêu cầu: [đặc tả v2 §VI, §IV M01 1.1](../04-requirements/product-specification-v2.md) (WF01) · ánh xạ mã: [spec-v2-mapping.md §6](../04-requirements/spec-v2-mapping.md) · bảng và trạng thái: [domain-model.md](../08-system-design/domain-model.md) · danh mục workflow: [README.md](README.md).
> Luồng nội bộ chi tiết nằm ở [MOD-01 workflows](../06-modules/01-account-identity/workflows.md); file này mô tả phối hợp giữa MOD-01 và Notification Center (MOD-14).
>
> In Progress — [Identity](../06-modules/01-account-identity/README.md) đã có backend đăng ký và xác minh. Outbox, giao diện và nghiệm thu toàn luồng còn thiếu.

## 1. Tổng quan

| Mục | Nội dung |
|---|---|
| ID | WF-GEN-001 = spec **WF01** |
| Module | MOD-01 ACC (chính) · MOD-14 OPS (Notification Center: gửi email, SMS mô phỏng) |
| Phase | Phase 1 — Nền tảng quản lý (đăng ký email + xác thực email + JWT/refresh). Đăng nhập Google (FEAT-ACC-017, IdP giả lập) và OTP (FEAT-ACC-018) cũng thuộc Phase 1, ưu tiên sau luồng email |
| Actor | ROLE-01 Guest (đăng ký, xác thực); ROLE-02 Customer (sau xác thực: đăng nhập, bật 2FA); hệ thống: outbox relay, Notification Service |
| Trigger | Guest gửi form đăng ký tại Customer Portal (`/register`), thường do bị chuyển hướng khi bấm "Mua vé", nhận quyền vào bán từ phòng chờ hoặc giữ ghế (các thao tác này yêu cầu tài khoản đã xác thực) |
| Input | `email`, `password`, `fullName`, `phone` (tùy chọn), `acceptTerms`; nhánh Google: ID token OIDC do Google cấp; nhánh OTP: mã 6 số gửi tới số điện thoại |
| Preconditions | Guest chưa đăng nhập; endpoint xác thực chưa vượt rate limit; template "xác thực email" của MOD-01 đã đăng ký trong Notification Center |
| Output / Postconditions | `users.status = ACTIVE`, `email_verified_at` khác null; ROLE-02 Customer được gán ngầm; khi đăng nhập: `sessions`, `refresh_tokens`, `devices` được tạo, client nhận access token (~15 phút) + refresh token trong cookie httpOnly ([ADR-011](../18-decisions/ADR-011-jwt-refresh-rotation.md)) |
| Portal | Customer Portal: SCR-ACC-001 (đăng ký), SCR-ACC-003 (xác thực email), SCR-ACC-002 (đăng nhập, nút "Tiếp tục với Google"), SCR-ACC-022 (callback Google), SCR-ACC-006 (hồ sơ, xác minh SĐT bằng OTP), SCR-ACC-007 (bảo mật, 2FA) |

## 2. Các bước chính

1. **Gửi form.** Guest nhập thông tin tại SCR-ACC-001 → API-ACC-001. MOD-01 kiểm tra rate limit (BR-ACC-029), chính sách mật khẩu (BR-ACC-002), chuẩn hóa email về chữ thường để kiểm tra trùng (BR-ACC-001).
2. **Email đã tồn tại.** Không báo lỗi trùng (chống dò tài khoản, BR-ACC-007): trả cùng phản hồi `202` như nhánh mới và gửi email "tài khoản đã tồn tại, đăng nhập hoặc đặt lại mật khẩu" tới chủ email.
3. **Tạo tài khoản** (một transaction): INSERT `users` (`PENDING_VERIFICATION`), `user_credentials` (hash Argon2id, BR-ACC-003), `verification_tokens` (mục đích `EMAIL_VERIFY`, hạn 24 giờ, dùng một lần — BR-ACC-005), `outbox_messages` (`identity.user.registered`), `audit_logs`.
4. **Gửi email xác thực.** Outbox relay phát `identity.user.registered`. Notification Service (MOD-14) tiêu thụ, lấy địa chỉ email qua service interface của MOD-01 (payload event chỉ có `userId`, không chứa email), render template của MOD-01, ghi `notifications` + `notification_deliveries`, gửi qua email adapter mô phỏng.
5. **Xác thực.** Guest mở link → SCR-ACC-003 → API-ACC-002. Token hợp lệ → `users.status = ACTIVE`, `email_verified_at = now`, token `consumed_at` được ghi; từ lúc này tài khoản có ROLE-02 Customer (gán ngầm, không lưu `role_assignments` — [role-overview §2.1](../05-roles-permissions/role-overview.md)).
6. **Đăng nhập lần đầu.** API-ACC-004 → INSERT `sessions`, `refresh_tokens`; UPSERT `devices`; ghi `login_history`. Nếu người dùng đến từ luồng mua vé, client quay lại đúng trang trước đó (sơ đồ ghế hoặc phòng chờ).
7. **(Tùy chọn) Bật 2FA.** Customer bật TOTP tại SCR-ACC-007 (API-ACC-013 → API-ACC-014), nhận recovery code. Với role nền tảng và Accountant, 2FA là bắt buộc trước khi dùng portal nghiệp vụ (BR-ACC-013).
8. **(Tùy chọn) Xác thực số điện thoại bằng OTP.** Customer nhập số điện thoại tại SCR-ACC-006 → API-ACC-044 (mục đích `PHONE_VERIFY`) → MOD-01 ghi `otp_challenges` (6 số, hạn 5 phút, tối đa 5 lần thử, gửi lại sau 60 s — BR-ACC-035) → Notification Center gửi SMS mô phỏng → Customer nhập mã → API-ACC-045 → số điện thoại được đánh dấu đã xác thực, dùng cho đăng nhập bằng SĐT/OTP (mục đích `LOGIN`, [WF-ACC-009](../06-modules/01-account-identity/workflows.md)).

## 3. Sơ đồ tuần tự

```mermaid
sequenceDiagram
    autonumber
    actor G as Guest
    participant FE as Customer Portal
    participant ACC as MOD-01 ACC
    participant OB as Outbox relay
    participant NOTI as MOD-14 Notification Center
    G->>FE: Điền form đăng ký
    FE->>ACC: API-ACC-001 register
    ACC->>ACC: Rate limit, policy mật khẩu, chuẩn hóa email
    alt Email mới
        ACC->>ACC: TX users PENDING_VERIFICATION, credentials, token, outbox
        ACC-->>FE: 202 thông điệp chung
        OB->>NOTI: identity.user.registered
        NOTI->>ACC: Lấy email liên hệ qua service interface
        NOTI->>NOTI: Render template, ghi notifications và deliveries
        NOTI-->>G: Email chứa link xác thực 24 giờ
    else Email đã tồn tại
        ACC-->>FE: 202 thông điệp chung giống hệt
        ACC->>NOTI: Yêu cầu gửi email tài khoản đã tồn tại
    end
    G->>FE: Mở link xác thực
    FE->>ACC: POST verify-email (API-ACC-002)
    alt Token hợp lệ
        ACC->>ACC: TX users ACTIVE, token consumed, audit
        ACC-->>FE: 200 ACTIVE
    else Token còn mở nhưng hết hạn
        ACC-->>FE: 410 ACC_TOKEN_EXPIRED
    else Token sai, đã dùng hoặc đã bị thay thế
        ACC-->>FE: 400 ACC_TOKEN_INVALID
        FE->>ACC: API-ACC-003 gửi lại link
    end
    G->>FE: Đăng nhập
    FE->>ACC: API-ACC-004 login
    ACC-->>FE: Access token và cookie refresh token
```

## 4. Điểm quyết định

```mermaid
flowchart TD
    A["Guest chọn cách đăng ký"] --> B{"Phương thức"}
    B -- "Email và mật khẩu" --> C{"Rate limit và policy mật khẩu đạt?"}
    C -- "Không" --> C1["429 ACC_RATE_LIMITED hoặc 422 ACC_WEAK_PASSWORD"]
    C -- "Có" --> D{"Email đã tồn tại?"}
    D -- "Có" --> D1["202 chung, email báo tài khoản đã tồn tại"]
    D -- "Không" --> E["users PENDING_VERIFICATION, gửi link"]
    E --> F{"Token còn mở và trong hạn?"}
    F -- "Hết hạn" --> F1["410, yêu cầu gửi lại"]
    F -- "Đã dùng, bị thay thế hoặc sai" --> F2["400 ACC_TOKEN_INVALID"]
    F1 --> F
    F -- "Có" --> G["users ACTIVE, có ROLE-02 Customer"]
    B -- "Google" --> H{"ID token hợp lệ và email đã được Google xác minh?"}
    H -- "Không" --> H1["401, quay lại form"]
    H -- "Có" --> I{"Email đã thuộc tài khoản mật khẩu?"}
    I -- "Có" --> I1["Không tự gộp: đăng nhập bằng mật khẩu rồi liên kết"]
    I -- "Không" --> G
    G --> J{"Role yêu cầu 2FA?"}
    J -- "Có" --> K["Bắt buộc bật TOTP trước khi vào portal nghiệp vụ"]
    J -- "Không" --> L["Được giữ ghế, mua vé"]
```

## 5. Rẽ nhánh

| Nhánh | Điều kiện | Xử lý | Kết quả |
|---|---|---|---|
| Success | Form hợp lệ, email mới, mở link trong hạn | Bước 1–6 | `users ACTIVE`, đăng nhập được |
| Alternative — Google | Guest chọn đăng nhập Google (API-ACC-046 → IdP → SCR-ACC-022 → API-ACC-047), OIDC + PKCE hợp lệ, `email_verified=true` (BR-ACC-036) | Chưa có `external_identities` theo `sub` và email chưa có chủ → tạo `users` ở `ACTIVE` ngay + `external_identities`, không tạo `user_credentials` mật khẩu | Tài khoản ACTIVE không cần link xác thực |
| Alternative — Google trùng email | Email Google đã thuộc tài khoản đăng ký bằng mật khẩu | Không tự gộp (tránh chiếm tài khoản qua IdP): `ACC_OAUTH_LINK_REQUIRED`, người dùng nhập đúng mật khẩu tài khoản đó rồi liên kết qua API-ACC-048 (BR-ACC-036) | Không tạo tài khoản mới |
| Alternative — email trùng | Email đã có tài khoản | Phản hồi `202` giống nhánh mới (BR-ACC-007) | Không lộ việc email đã đăng ký |
| Failure — mật khẩu yếu | Không đạt BR-ACC-002 | `422 ACC_WEAK_PASSWORD`, không ghi DB | Form giữ dữ liệu, trừ mật khẩu |
| Failure — rate limit | Vượt ngưỡng BR-ACC-029 | `429 ACC_RATE_LIMITED` | Không ghi DB |
| Failure — token sai | Token không tồn tại/đã dùng/đã bị thay thế | `400 ACC_TOKEN_INVALID` | Trạng thái user không đổi |
| Expiry | Token còn mở đã hết hạn 24 giờ | `410 ACC_TOKEN_EXPIRED`; gửi lại qua API-ACC-003 (202 với yêu cầu hợp lệ kể cả khi hết quota, chỉ vô hiệu token cũ nếu cấp token mới. 429 chỉ do giới hạn chung độc lập nếu bật) | User vẫn `PENDING_VERIFICATION` |
| Cancellation | Guest không xác thực | Tài khoản ở `PENDING_VERIFICATION`: được xem sự kiện nhưng không được claim quyền vào bán, giữ ghế, đặt vé (BR-ACC-004) | Không ảnh hưởng tồn kho |
| Recovery — email lỗi | Email adapter lỗi | Notification Center ghi `notification_deliveries` thất bại, retry có backoff; hết lượt → `notification.delivery.failed` + cảnh báo OPS; Guest bấm "Gửi lại" | Tài khoản không bị hủy |
| Recovery — lỗi DB khi tạo | Transaction rollback | Không có user dở dang, không có event (outbox cùng transaction) | Guest gửi lại an toàn |

## 6. Thay đổi dữ liệu

| Bước | Bảng (module sở hữu) | Thay đổi |
|---|---|---|
| 3 | `users` (ACC) | INSERT `status = PENDING_VERIFICATION` |
| 3 | `user_credentials` (ACC) | INSERT hash mật khẩu (không lưu bản rõ) |
| 3 | `verification_tokens` (ACC, bảng nội bộ module) | INSERT `EMAIL_VERIFY`, `expires_at = now + 24h` |
| 3 | `outbox_messages`, `audit_logs` (Shared kernel) | INSERT cùng transaction |
| 4 | `notifications`, `notification_deliveries` (OPS) | INSERT bản ghi thông báo và lần gửi |
| 5 | `users` (ACC) | UPDATE `PENDING_VERIFICATION → ACTIVE`, `email_verified_at` |
| 5 | `verification_tokens` (ACC) | UPDATE `consumed_at` |
| 6 | `sessions`, `refresh_tokens`, `devices`, `login_history` (ACC) | INSERT/UPSERT |
| 7 | `mfa_factors` (ACC) | INSERT yếu tố TOTP sau khi xác nhận mã |
| 8 | `otp_challenges` (ACC, bảng nội bộ module) | INSERT thử thách OTP, UPDATE số lần thử/đã dùng |
| 8 | `user_profiles` (ACC) | UPDATE số điện thoại đã xác thực |
| Nhánh Google | `users`, `external_identities` (ACC, bảng nội bộ module) | INSERT user `ACTIVE` + liên kết theo `sub` |

Không có thay đổi trên `performance_seats` hay bất kỳ bảng giao dịch nào.

## 7. Domain events

| Event | Phát bởi | Tiêu thụ | Khi |
|---|---|---|---|
| `identity.user.registered` | MOD-01 ACC | MOD-14 OPS (gửi email xác thực), MOD-11 AIM (đếm đăng ký ẩn danh) | Bước 3 |
| `identity.session.suspicious_login_detected` | MOD-01 ACC | MOD-14 OPS (cảnh báo cho người dùng) | Đăng nhập từ thiết bị/vị trí bất thường ở bước 6 |
| `notification.delivery.failed` | MOD-14 OPS | MOD-14 OPS (cảnh báo vận hành) | Hết số lần gửi lại |

## 8. Xử lý lỗi và bù trừ

- Mỗi bước 3 và 5 dùng **một transaction riêng** kèm outbox ([ADR-007](../18-decisions/ADR-007-transactional-outbox-event-log.md)): không có trường hợp user đã tạo mà không có event, hay event phát cho user không tồn tại.
- Notification Service tiêu thụ idempotent theo `event_id` (bảng inbox `processed_events`), nên outbox relay gửi lại không sinh email trùng.
- Gửi email thất bại **không** rollback tài khoản; người dùng tự yêu cầu gửi lại (API-ACC-003), token cũ bị vô hiệu khi token mới được tạo.
- Không có giao dịch bù trừ tài chính trong luồng này.

## 9. Ràng buộc liên quan

| Loại | ID | Áp dụng |
|---|---|---|
| Invariant | INV-013 | `audit_logs`, `domain_events` append-only |
| Business rule | BR-ACC-001, BR-ACC-002, BR-ACC-003 | Email duy nhất, chính sách mật khẩu, hash Argon2id |
| Business rule | BR-ACC-004, BR-ACC-005 | Tài khoản chưa xác thực bị giới hạn; token 24 giờ, tối đa 5 token trong 24 giờ trượt, tính cả token đầu tiên |
| Business rule | BR-ACC-007, BR-ACC-029 | Chống dò tài khoản; rate limit endpoint xác thực |
| Business rule | BR-ACC-008, BR-ACC-013, BR-ACC-016 | Thời hạn token và phiên; 2FA bắt buộc với role nền tảng và Accountant; cảnh báo thiết bị mới |
| Business rule | BR-ACC-035, BR-ACC-036 | Tham số OTP; đăng nhập Google (OIDC + PKCE, liên kết theo `sub`, email trùng phải xác nhận mật khẩu) |

## 10. Truy vết

| Loại | ID |
|---|---|
| Workflow nội bộ | WF-ACC-001 (đăng ký và xác thực email), WF-ACC-002 (đăng nhập, khóa tạm, MFA), WF-ACC-003 (xoay vòng refresh token), WF-ACC-009 (đăng nhập SĐT/OTP và Google) |
| Feature | FEAT-ACC-001 Đăng ký, FEAT-ACC-004 Xác thực email, FEAT-ACC-002 Đăng nhập, FEAT-ACC-007 Refresh Token, FEAT-ACC-008 Xác thực hai lớp, FEAT-ACC-017 Đăng nhập Google, FEAT-ACC-018 Xác thực OTP; MOD-14: FEAT-OPS-026 (kênh gửi, gửi lại), FEAT-OPS-027 (gửi theo domain event), FEAT-OPS-028 (template) |
| API | API-ACC-001, API-ACC-002, API-ACC-003, API-ACC-004, API-ACC-005, API-ACC-006, API-ACC-013, API-ACC-014, API-ACC-044, API-ACC-045, API-ACC-046, API-ACC-047, API-ACC-048; API-OPS-028 (Operator gửi lại thông báo lỗi) |
| Screen | SCR-ACC-001, SCR-ACC-002, SCR-ACC-003, SCR-ACC-006, SCR-ACC-007, SCR-ACC-022 |

## 11. Ghi chú và quyết định mở

- Dùng Google thật hay chỉ IdP giả lập (mock OIDC) — **còn mở (D17)**; Phase 1 dùng IdP giả lập (FEAT-ACC-017, BR-ACC-036).
- Đăng nhập Google chỉ là **liên kết danh tính**; quyền vẫn theo role assignment của V-TICKET, không lấy role từ Google.
- Tài khoản `PENDING_VERIFICATION` lâu ngày: chính sách dọn dẹp chưa chốt (đề xuất giữ, không xóa tự động, vì email có thể đã gắn với hàng đợi/khuyến mãi).

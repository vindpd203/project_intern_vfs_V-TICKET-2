# MOD-01 — Account & Identity Management (ACC)

> Quản lý tài khoản, tổ chức và phân quyền · Bounded Context: **Identity** · Nhóm A. Nền tảng & sự kiện · Ưu tiên: **Phase 1 — Nền tảng quản lý**
> Người dùng: **tất cả người dùng** (ROLE-01..10) · Nguồn đặc tả: [product-specification-v2.md](../../04-requirements/product-specification-v2.md) §IV M01 (mục 1.1–1.6) và §V.4 (Phê duyệt dùng chung) · Mindmap gốc (đánh số cũ): [v-ticket.md](../../mindmap/v-ticket.md)
> Đang triển khai. [15 route](../../10-api/openapi.json) tại `a73d047`, [7 bộ test](../../../Backend/test/identity/). Chưa nghiệm thu toàn bộ feature.

| Phạm vi | Đã có | Còn thiếu so với đặc tả |
|---|---|---|
| ACC-001, 004–006 | Đăng ký, xác minh và đặt lại mật khẩu qua email | Mailer console sau commit, chưa có outbox theo TC-ACC-001, chưa kiểm danh sách mật khẩu phổ biến và chưa gửi cảnh báo cho email trùng theo TC-ACC-004 |
| ACC-002, 003, 007, 009 | Login bằng email, refresh xoay vòng, logout, quản lý phiên | MFA, thiết bị và giới hạn theo IP |
| ACC-011 | Đọc hồ sơ, sửa fullName với If-Match | Các trường mở rộng |

## 1. Mô tả

ACC là module "cửa vào" của V-TICKET: xác thực người dùng, cấp và thu hồi phiên (JWT access token + refresh token xoay vòng — ADR-011), quản lý tổ chức (ban tổ chức/chủ địa điểm), thành viên tổ chức và **RBAC có phạm vi** (scoped RBAC) theo [role-overview.md](../../05-roles-permissions/role-overview.md). Mọi module khác dựa vào ACC để trả lời câu hỏi "ai đang gọi, thuộc tổ chức nào, có quyền gì trên tài nguyên nào".

Theo đặc tả v2, ACC còn sở hữu **engine phê duyệt dùng chung** (`approval_policies`, `approval_requests`, `approval_steps`; 1 hoặc 2 cấp, SoD người yêu cầu ≠ người duyệt) phục vụ hộp phê duyệt ở Admin, Finance, Organizer Portal và Operations Center; hồ sơ cá nhân hóa (`user_profiles`), tùy chọn thông báo (`notification_preferences`, MOD-14 Notification Center đọc), lịch sử đăng nhập và cảnh báo đăng nhập bất thường.

## 2. Mục tiêu nghiệp vụ

| # | Mục tiêu | Liên quan V-TICKET |
|---|---|---|
| 1 | Chỉ tài khoản đã xác thực email mới được giữ ghế/đặt vé | Giảm bot/tài khoản rác tranh ghế khi mở bán (mục tiêu nghiên cứu 200.000 người truy cập) |
| 2 | Phiên đăng nhập an toàn, chịu được tải refresh khi mở bán | 50.000 người dùng đồng thời (mục tiêu benchmark, **chưa đạt**) giữ phiên trong 5 phút giữ ghế |
| 3 | Tách quyền theo tổ chức/địa điểm/suất diễn | Organizer A không xem được đơn của Organizer B; Staff chỉ soát vé ở suất được phân công |
| 4 | Chống leo thang đặc quyền | SOD-04 two-person rule, cấm tự nâng quyền |
| 5 | Truy vết mọi hành động nhạy cảm | Audit append-only (INV-013) phục vụ Recovery & tranh chấp |
| 6 | Một cơ chế phê duyệt thống nhất cho các thao tác rủi ro cao (spec v2 §V.4) | Hoàn tiền hàng loạt, đổi sơ đồ sau mở bán, thanh quyết toán: 2 cấp, hai người khác nhau |

## 3. Vấn đề cần giải quyết

- Tài khoản ảo/bot tranh ghế khi mở bán → bắt buộc xác thực email, giới hạn tốc độ đăng nhập/đăng ký.
- Refresh token bị đánh cắp → xoay vòng + phát hiện tái sử dụng (reuse detection) thu hồi cả phiên.
- Nhân sự nền tảng có quyền lớn → MFA bắt buộc, two-person rule, không bypass invariant.
- Nhiều tổ chức trên một nền tảng → scope `ORGANIZATION`/`VENUE`/`EVENT`/`PERFORMANCE` trong `role_assignments`.

## 4. Giá trị mang lại

| Đối tượng | Giá trị |
|---|---|
| Customer | Đăng ký nhanh, đăng nhập an toàn, tự quản lý phiên/thiết bị, xem lịch sử bảo mật |
| Organizer | Tự tạo tổ chức, mời thành viên, phân công Staff theo suất diễn |
| Admin / Super Admin | Duyệt tổ chức, khóa tài khoản vi phạm, cấp role nền tảng có kiểm soát, quản lý danh mục role-permission, hàng chờ vi phạm |
| Người duyệt (Organizer, Accountant, Operator, Admin) | Một hộp phê duyệt theo portal cho mọi loại yêu cầu |
| Các module khác | Một nguồn duy nhất cho identity, effective permissions, sự kiện `identity.*` |

## 5. Đối tượng sử dụng

Tất cả người dùng. Chính: ROLE-01 Guest, ROLE-02 Customer, ROLE-03 Organizer, ROLE-09 Admin, ROLE-10 Super Admin. Các role ROLE-04..08 dùng chức năng tài khoản cá nhân (đăng nhập, hồ sơ, phiên, 2FA) theo quyền được cấp; Accountant (ROLE-06) và Operator (ROLE-07) dùng hộp phê duyệt theo portal (`/finance/approvals`, `/ops/approvals`). Chi tiết: [roles-permissions.md](roles-permissions.md).

## 6. Chức năng chính

| FEAT | Chức năng | Priority |
|---|---|---|
| FEAT-ACC-001 | Đăng ký | Phase 1 |
| FEAT-ACC-002 | Đăng nhập | Phase 1 |
| FEAT-ACC-003 | Đăng xuất | Phase 1 |
| FEAT-ACC-004 | Xác thực email | Phase 1 |
| FEAT-ACC-005 | Quên mật khẩu | Phase 1 |
| FEAT-ACC-006 | Đặt lại mật khẩu | Phase 1 |
| FEAT-ACC-007 | Refresh Token | Phase 1 |
| FEAT-ACC-008 | Xác thực hai lớp (TOTP) | Phase 1 |
| FEAT-ACC-009 | Quản lý phiên đăng nhập | Phase 1 |
| FEAT-ACC-010 | Quản lý thiết bị | Phase 1 |
| FEAT-ACC-011 | Quản lý hồ sơ | Phase 1 |
| FEAT-ACC-012 | Quản lý tổ chức | Phase 1 |
| FEAT-ACC-013 | Quản lý thành viên | Phase 1 |
| FEAT-ACC-014 | Phân quyền (scoped RBAC, SOD-04) | Phase 1 |
| FEAT-ACC-015 | Khóa và mở khóa tài khoản | Phase 1 |
| FEAT-ACC-016 | Lịch sử hoạt động (mở rộng: nhật ký hoạt động người dùng cho Admin) | Phase 1 |
| FEAT-ACC-017 | Đăng nhập Google (IdP giả lập ở Phase 1) | Phase 1 |
| FEAT-ACC-018 | Xác thực OTP | Phase 1 |
| FEAT-ACC-019 | Sở thích sự kiện, vị trí ghế yêu thích, nhu cầu tiếp cận | Phase 1 |
| FEAT-ACC-020 | Tùy chọn thông báo | Phase 1 |
| FEAT-ACC-021 | Yêu cầu khóa hoặc xóa tài khoản | Phase 1 |
| FEAT-ACC-022 | Lịch sử đăng nhập | Phase 1 |
| FEAT-ACC-023 | Cảnh báo đăng nhập bất thường | Phase 1 |
| FEAT-ACC-024 | Chuyển quyền quản lý tổ chức | Phase 1 |
| FEAT-ACC-025 | Quản lý role & permission | Phase 1 |
| FEAT-ACC-026 | Lịch sử thay đổi quyền | Phase 1 |
| FEAT-ACC-027 | Quản lý tài khoản vi phạm | Phase 1 |
| FEAT-ACC-028 | Engine phê duyệt chung (Approval Workflow) | Phase 1 |
| FEAT-ACC-029 | Hộp phê duyệt theo portal & lịch sử phê duyệt | Phase 1 |

Đặc tả đầy đủ và bảng ánh xạ từng gạch đầu dòng của đặc tả v2: [features.md](features.md) (§"Ánh xạ đặc tả v2").

## 7. Phạm vi

| Trong phạm vi | Ngoài phạm vi |
|---|---|
| Đăng ký/đăng nhập email, số điện thoại (mật khẩu hoặc OTP), Google (OIDC, IdP giả lập ở Phase 1) | SSO doanh nghiệp (SAML) và mạng xã hội khác ngoài Google |
| JWT access + refresh token xoay vòng (cookie httpOnly); giới hạn phiên theo role; đăng xuất mọi thiết bị | Gửi SMS thật qua nhà mạng (SMS là kênh mô phỏng của Notification Center) |
| TOTP 2FA + recovery codes; OTP (SMS mô phỏng/email); cảnh báo đăng nhập bất thường bằng luật | WebAuthn/Passkey; chấm rủi ro bằng ML |
| Tổ chức, thành viên, lời mời | KYC/xác minh pháp nhân tự động (Admin duyệt thủ công) |
| 10 role cố định + scoped assignment | Role tùy biến do tổ chức tự định nghĩa |
| Khóa/mở khóa, buộc đặt lại thông tin xác thực; tự khóa; xóa tài khoản có thời gian chờ + ẩn danh hóa ([data-lifecycle](../../09-database/data-lifecycle.md)) | Hạn chế mua vé theo chính sách chống gian lận (thuộc MOD-16) |
| Engine phê duyệt 1–2 cấp + hộp phê duyệt 4 portal; tùy chọn thông báo; hồ sơ cá nhân hóa; hồ sơ vi phạm; chuyển quyền sở hữu tổ chức | Trạng thái nghiệp vụ của đối tượng được duyệt (sự kiện, đợt hoàn tiền, phương án phục hồi… do module sở hữu quản lý); gửi thông báo (MOD-14 Notification Center); tra cứu/xuất audit toàn hệ thống (MOD-20) |
| Lịch sử hoạt động bảo mật (đọc từ `audit_logs`) | Gửi email thực tế: dùng adapter email của hạ tầng (MOD-14) |

## 8. Input / Output

| Input | Output |
|---|---|
| Thông tin đăng ký, credentials, mã TOTP, refresh cookie | JWT access token, refresh cookie, hồ sơ người dùng |
| Yêu cầu tạo tổ chức, lời mời, yêu cầu gán role | `organizations`, `organization_members`, `role_assignments` |
| Lệnh khóa/mở khóa của Admin | Phiên bị thu hồi, sự kiện `identity.user.locked` |
| Yêu cầu phê duyệt từ module nghiệp vụ, quyết định của người duyệt | `approval_requests`/`approval_steps`, sự kiện `identity.approval.requested/approved/rejected` |
| Tín hiệu `access.risk.flagged`, `ml.anomaly.detected` | Hồ sơ vi phạm, khóa tài khoản |
| Sự kiện `catalog.*` (lịch suất diễn) | Cập nhật hạn assignment của STAFF |

## 9. Dependencies (tóm tắt)

Upstream: MOD-14 OPS (email adapter, secrets, Redis nếu PoC-01 chấp thuận), Shared kernel (`audit_logs`, `outbox_messages`), MOD-02 EVT (thời gian suất diễn cho hạn assignment STAFF). Downstream: **tất cả module** (authentication guard, effective permissions); module có đối tượng phê duyệt (MOD-02, 03, 07, 08, 12) dùng engine phê duyệt; MOD-14 Notification Center đọc tùy chọn thông báo; MOD-08/09/10 cung cấp điều kiện chặn xóa tài khoản; MOD-16/MOD-11 cung cấp tín hiệu vi phạm. Chi tiết: [dependencies.md](dependencies.md).

## 10. Liên kết file con

| File | Nội dung |
|---|---|
| [features.md](features.md) | 29 feature (FEAT-ACC-001..029) + ánh xạ đặc tả v2 |
| [roles-permissions.md](roles-permissions.md) | Ma trận 56 permission × 10 role |
| [business-rules.md](business-rules.md) | BR-ACC-001..058 |
| [use-cases.md](use-cases.md) | UC-ACC-001..023 |
| [user-stories.md](user-stories.md) | US-ACC-001..043 |
| [workflows.md](workflows.md) | WF-ACC-001..014 + liên kết WF01, WF02, WF03, WF21–WF26 |
| [state-machine.md](state-machine.md) | User (gồm PENDING_DELETION/DELETED), Session/Refresh token, Organization, Invitation, Member (SUSPENDED), Role assignment request, Approval request/step, Ownership transfer, Violation, Account closure request |
| [data-model.md](data-model.md) | 28 bảng (16 + 12 spec v2), ER, index, transaction boundary |
| [api-specification.md](api-specification.md) | API-ACC-001..080 |
| [ui-ux.md](ui-ux.md) | SCR-ACC-001..032 (6 portal) |
| [validations.md](validations.md) | Quy tắc kiểm tra theo tầng |
| [edge-cases.md](edge-cases.md) | EC-ACC-001..032 |
| [dependencies.md](dependencies.md) | Phụ thuộc, events |
| [test-cases.md](test-cases.md) | TC-ACC-001..105 (dự kiến) |
| [acceptance-criteria.md](acceptance-criteria.md) | AC-ACC-001..056 |
| [technical-design.md](technical-design.md) | Thiết kế kỹ thuật đề xuất |

File thuật toán (`algorithms.md`, `complexity-analysis.md`, `benchmark-plan.md`) **không áp dụng**: ACC không có thuật toán chuyên biệt (theo [06-modules/README.md](../README.md)). Đo tải đăng nhập/refresh nằm trong kế hoạch của MOD-13 LAB.

## 11. Nguồn tham chiếu

[docs/README.md](../../README.md) · [domain-model.md](../../08-system-design/domain-model.md) · [business-invariants.md](../../03-business-analysis/business-invariants.md) · [role-overview.md](../../05-roles-permissions/role-overview.md) · [product-specification-v2.md](../../04-requirements/product-specification-v2.md) · WF01 ([WF-GEN-001](../../07-workflows/wf01-account-registration.md)) · WF02 ([WF-GEN-002](../../07-workflows/wf02-organization-onboarding.md)) · [ADR-011](../../18-decisions/ADR-011-jwt-refresh-rotation.md)

## 12. Thứ tự tích hợp và điều kiện nghiệm thu

1. Kiểm [API-ACC-001..003](api-specification.md) với [registration.spec.ts](../../../Backend/test/identity/registration.spec.ts), [use case](../../../Backend/src/modules/identity/application/use-cases/registration.ts) và [countSince](../../../Backend/src/modules/identity/infrastructure/persistence/pg-verification-token.repository.ts). TC-ACC-017/018 bám theo hành vi hiện có. 202 chỉ xác nhận tiếp nhận. Không dựa vào phản hồi để suy ra có tài khoản hoặc có thư mới. Đếm token theo BR-ACC-005, thử thêm hai yêu cầu đồng thời khi chỉ còn một lượt. Chưa có bằng chứng quota được tuần tự hóa ở biên này.
2. So sánh JWT theo [hợp đồng đích §3](../../10-api/authentication.md) trước khi dùng guard cho module khác. Chạy kiểm thử đăng nhập, đổi mật khẩu, refresh, thu hồi và cách ly tổ chức. Ghi riêng phần có Jest và phần còn Planned.
3. Trước khi mở phê duyệt, kiểm [MT-19](../../05-roles-permissions/role-overview.md#7-engine-phê-duyệt-và-registry-đối-tượng). Chỉ nghiệm thu sau khi scope, SoD, lỗi, audit và ca đồng thời có bằng chứng cho từng bước. Không dùng trạng thái đăng nhập thành công để đánh dấu RBAC đã đạt.

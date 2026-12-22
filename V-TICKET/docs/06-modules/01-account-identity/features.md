# Features — MOD-01 ACC

> 29 feature (FEAT-ACC-001..016 từ round 1; FEAT-ACC-017..029 bổ sung theo đặc tả v2). FEAT-ACC-NNN ↔ FR-ACC-NNN cùng số (liệt kê tập trung tại [functional-requirements.md](../../04-requirements/functional-requirements.md)).
> Trạng thái theo từng mục, xem [API](api-specification.md) và [test](../../../Backend/test/identity/) trên nhánh `feature/01-account-identity` (cập nhật 21/12/2026: 28/29 feature đã có code, FEAT-ACC-008 MFA hoãn theo PO). Ưu tiên: toàn bộ module thuộc **Phase 1 — Nền tảng quản lý** ([spec-v2-mapping.md §2](../../04-requirements/spec-v2-mapping.md#2-ưu-tiên-5-phase-thay-cho-mvpp1p2)); ghi chú phụ thuộc phase sau nằm trong từng feature.

## Ánh xạ đặc tả v2

Nguồn: [product-specification-v2.md](../../04-requirements/product-specification-v2.md) mục M01 (1.1–1.6) và mục V.4 Approval Workflow (ACC sở hữu engine phê duyệt chung — [spec-v2-mapping.md §4](../../04-requirements/spec-v2-mapping.md#4-chức-năng-dùng-chung-mục-v-của-đặc-tả)). Mỗi gạch đầu dòng của đặc tả xuất hiện đúng một lần.

| # | Mục | Gạch đầu dòng đặc tả | FEAT | Độ phủ |
|---|---|---|---|---|
| 1 | 1.1 | Đăng ký tài khoản | FEAT-ACC-001 | Đã có |
| 2 | 1.1 | Đăng nhập bằng email, số điện thoại | FEAT-ACC-002 (định danh email hoặc SĐT đã xác minh), FEAT-ACC-018 (SĐT + OTP) | Mở rộng |
| 3 | 1.1 | Đăng nhập Google | FEAT-ACC-017 | Mới |
| 4 | 1.1 | Xác thực email | FEAT-ACC-004 | Đã có |
| 5 | 1.1 | Xác thực OTP | FEAT-ACC-018 | Mới |
| 6 | 1.1 | Quên mật khẩu | FEAT-ACC-005 | Đã có |
| 7 | 1.1 | Đặt lại mật khẩu | FEAT-ACC-006 (a) | Đã có |
| 8 | 1.1 | Đổi mật khẩu | FEAT-ACC-006 (b) | Đã có |
| 9 | 1.1 | Xác thực hai lớp | FEAT-ACC-008 | Đã có |
| 10 | 1.1 | JWT và Refresh Token | FEAT-ACC-007 | Đã có |
| 11 | 1.1 | Đăng xuất | FEAT-ACC-003 | Đã có |
| 12 | 1.1 | Đăng xuất khỏi tất cả thiết bị | FEAT-ACC-003 | Mở rộng |
| 13 | 1.2 | Xem và cập nhật thông tin | FEAT-ACC-011 | Đã có |
| 14 | 1.2 | Quản lý ảnh đại diện | FEAT-ACC-011 | Mở rộng |
| 15 | 1.2 | Quản lý thông tin liên hệ | FEAT-ACC-011 (SĐT, địa chỉ liên hệ), FEAT-ACC-018 (xác minh SĐT) | Mở rộng |
| 16 | 1.2 | Quản lý sở thích sự kiện | FEAT-ACC-019 | Mới |
| 17 | 1.2 | Cấu hình vị trí ghế yêu thích | FEAT-ACC-019 | Mới |
| 18 | 1.2 | Cấu hình nhu cầu hỗ trợ tiếp cận | FEAT-ACC-019 (chuyển `accessibilityNeeds` từ FEAT-ACC-011 sang `user_profiles`) | Mở rộng |
| 19 | 1.2 | Quản lý tùy chọn thông báo | FEAT-ACC-020 | Mới |
| 20 | 1.2 | Yêu cầu khóa hoặc xóa tài khoản | FEAT-ACC-021 | Mới |
| 21 | 1.3 | Quản lý phiên đăng nhập | FEAT-ACC-009 | Đã có |
| 22 | 1.3 | Danh sách thiết bị đăng nhập | FEAT-ACC-010 | Đã có |
| 23 | 1.3 | Thu hồi phiên đăng nhập | FEAT-ACC-009 | Đã có |
| 24 | 1.3 | Lịch sử đăng nhập | FEAT-ACC-022 | Mới |
| 25 | 1.3 | Cảnh báo đăng nhập bất thường | FEAT-ACC-023 | Mới |
| 26 | 1.3 | Kiểm soát phiên đồng thời | FEAT-ACC-009 (giới hạn phiên theo role, `DENY_NEW`/`REVOKE_OLDEST`) | Mở rộng |
| 27 | 1.4 | Đăng ký tổ chức | FEAT-ACC-012 | Đã có |
| 28 | 1.4 | Xác minh tổ chức | FEAT-ACC-012 (qua engine phê duyệt FEAT-ACC-028, `identity.organization.verified`) | Mở rộng |
| 29 | 1.4 | Quản lý thông tin doanh nghiệp | FEAT-ACC-012 | Đã có |
| 30 | 1.4 | Mời thành viên | FEAT-ACC-013 | Đã có |
| 31 | 1.4 | Phân công nhân sự | FEAT-ACC-014 (role theo tổ chức/địa điểm) | Đã có |
| 32 | 1.4 | Phân công theo sự kiện | FEAT-ACC-014 (STAFF scope EVENT/PERFORMANCE) | Đã có |
| 33 | 1.4 | Quản lý thành viên và trạng thái hoạt động | FEAT-ACC-013 (thêm trạng thái `SUSPENDED`) | Mở rộng |
| 34 | 1.4 | Chuyển quyền quản lý tổ chức | FEAT-ACC-024 | Mới |
| 35 | 1.5 | Quản lý role | FEAT-ACC-025 | Mới |
| 36 | 1.5 | Quản lý permission | FEAT-ACC-025 | Mới |
| 37 | 1.5 | Gán và thu hồi quyền | FEAT-ACC-014 | Đã có |
| 38 | 1.5 | Phân quyền theo tổ chức | FEAT-ACC-014 (scope `ORGANIZATION`) | Đã có |
| 39 | 1.5 | Phân quyền theo địa điểm | FEAT-ACC-014 (scope `VENUE`) | Đã có |
| 40 | 1.5 | Phân quyền theo sự kiện | FEAT-ACC-014 (scope `EVENT`/`PERFORMANCE`) | Đã có |
| 41 | 1.5 | Phân quyền theo tài nguyên | FEAT-ACC-014 (ràng buộc tài nguyên `resource_type`/`resource_ids`, ví dụ cổng soát vé) | Mở rộng |
| 42 | 1.5 | Lịch sử thay đổi quyền | FEAT-ACC-026 | Mới |
| 43 | 1.6 | Danh sách người dùng | FEAT-ACC-015 | Đã có |
| 44 | 1.6 | Tìm kiếm và lọc tài khoản | FEAT-ACC-015 (bộ lọc role, tổ chức, trạng thái, xác minh, vi phạm) | Mở rộng |
| 45 | 1.6 | Khóa và mở khóa tài khoản | FEAT-ACC-015 | Đã có |
| 46 | 1.6 | Quản lý yêu cầu xác minh | FEAT-ACC-029 (hộp phê duyệt Admin, loại `ORGANIZATION_VERIFICATION`) | Mới |
| 47 | 1.6 | Quản lý tài khoản vi phạm | FEAT-ACC-027 | Mới |
| 48 | 1.6 | Nhật ký hoạt động người dùng | FEAT-ACC-016 (bộ lọc trên `audit_logs`; tra cứu/xuất toàn hệ thống ở MOD-20) | Mở rộng |
| 49 | V.4 | Phê duyệt tổ chức | FEAT-ACC-012, FEAT-ACC-028 | Mở rộng |
| 50 | V.4 | Phê duyệt sự kiện | FEAT-ACC-028 (engine) | Thuộc module khác → MOD-02 (trạng thái `PENDING_REVIEW`/`APPROVED`/`REJECTED` của sự kiện) |
| 51 | V.4 | Phê duyệt thay đổi sơ đồ đã mở bán | FEAT-ACC-028 (engine) | Thuộc module khác → MOD-03 (`venue.seat_map_version.change_requested`) |
| 52 | V.4 | Phê duyệt thay đổi chính sách giá | FEAT-ACC-028 (engine) | Thuộc module khác → MOD-07 (`pricing.policy.approved`) |
| 53 | V.4 | Phê duyệt hoàn tiền hàng loạt | FEAT-ACC-028 (engine) | Thuộc module khác → MOD-08 |
| 54 | V.4 | Phê duyệt nâng hạng miễn phí | FEAT-ACC-028 (engine) | Thuộc module khác → MOD-12 (đề xuất nâng hạng trong phương án phục hồi) |
| 55 | V.4 | Phê duyệt thanh quyết toán | FEAT-ACC-028 (engine) | Thuộc module khác → MOD-08 |
| 56 | V.4 | Lưu lý do từ chối | FEAT-ACC-028, FEAT-ACC-029 | Mới |
| 57 | V.4 | Quản lý lịch sử phê duyệt | FEAT-ACC-029 | Mới |

**Tổng hợp:** 57 gạch đầu dòng (48 của M01 + 9 của V.4) — Đã có 23 · Mở rộng 12 · Mới 16 · Thuộc module khác 6. Ở các dòng "Thuộc module khác", ACC cung cấp engine (FEAT-ACC-028/029); module sở hữu giữ trạng thái `PENDING_APPROVAL` (hoặc tương đương) của đối tượng và phản ứng với `identity.approval.approved`/`rejected`.

## Tổng quan

| FEAT | Tên | Actor chính | Priority | UC | US |
|---|---|---|---|---|---|
| FEAT-ACC-001 | Đăng ký | Guest | Phase 1 | UC-ACC-001 | US-ACC-001 |
| FEAT-ACC-002 | Đăng nhập | Guest | Phase 1 | UC-ACC-002 | US-ACC-002 |
| FEAT-ACC-003 | Đăng xuất | Mọi user đã đăng nhập | Phase 1 | UC-ACC-003 | US-ACC-003 |
| FEAT-ACC-004 | Xác thực email | Guest / user chưa xác thực | Phase 1 | UC-ACC-001 | US-ACC-004 |
| FEAT-ACC-005 | Quên mật khẩu | Guest | Phase 1 | UC-ACC-004 | US-ACC-005 |
| FEAT-ACC-006 | Đặt lại mật khẩu | Guest (qua token) / user đã đăng nhập | Phase 1 | UC-ACC-004 | US-ACC-006 |
| FEAT-ACC-007 | Refresh Token | Client (thay mặt user) | Phase 1 | UC-ACC-005 | US-ACC-007 |
| FEAT-ACC-008 | Xác thực hai lớp | Mọi user; bắt buộc role nền tảng | Phase 1 | UC-ACC-006 | US-ACC-008 |
| FEAT-ACC-009 | Quản lý phiên đăng nhập | Mọi user đã đăng nhập | Phase 1 | UC-ACC-007 | US-ACC-009 |
| FEAT-ACC-010 | Quản lý thiết bị | Mọi user đã đăng nhập | Phase 1 | UC-ACC-007 | US-ACC-010 |
| FEAT-ACC-011 | Quản lý hồ sơ | Mọi user đã đăng nhập | Phase 1 | UC-ACC-008 | US-ACC-011 |
| FEAT-ACC-012 | Quản lý tổ chức | Customer → Organizer, Admin | Phase 1 | UC-ACC-009 | US-ACC-012, US-ACC-017 |
| FEAT-ACC-013 | Quản lý thành viên | Organizer | Phase 1 | UC-ACC-010 | US-ACC-013 |
| FEAT-ACC-014 | Phân quyền | Organizer, Super Admin | Phase 1 | UC-ACC-011, UC-ACC-012 | US-ACC-014, US-ACC-018 |
| FEAT-ACC-015 | Khóa và mở khóa tài khoản | Admin, Super Admin | Phase 1 | UC-ACC-013 | US-ACC-015 |
| FEAT-ACC-016 | Lịch sử hoạt động | Mọi user; Admin (tra cứu hỗ trợ) | Phase 1 | UC-ACC-014 | US-ACC-016, US-ACC-019, US-ACC-043 |
| FEAT-ACC-017 | Đăng nhập Google (OIDC, sandbox) | Guest | Phase 1 | UC-ACC-016 | US-ACC-021 |
| FEAT-ACC-018 | Xác thực OTP (SMS mô phỏng / email) | Guest, mọi user đã đăng nhập | Phase 1 | UC-ACC-015 | US-ACC-020, US-ACC-022 |
| FEAT-ACC-019 | Sở thích sự kiện, vị trí ghế yêu thích, nhu cầu tiếp cận | Mọi user đã đăng nhập | Phase 1 | UC-ACC-017 | US-ACC-025 |
| FEAT-ACC-020 | Tùy chọn thông báo | Mọi user đã đăng nhập | Phase 1 | UC-ACC-017 | US-ACC-026 |
| FEAT-ACC-021 | Yêu cầu khóa hoặc xóa tài khoản | Mọi user đã đăng nhập | Phase 1 (điều kiện chặn từ PAY/TKT/RSL áp dụng khi các module đó có ở Phase 2/4) | UC-ACC-018 | US-ACC-027, US-ACC-028 |
| FEAT-ACC-022 | Lịch sử đăng nhập | Mọi user; Admin, Super Admin (hỗ trợ) | Phase 1 | UC-ACC-019 | US-ACC-029 |
| FEAT-ACC-023 | Cảnh báo đăng nhập bất thường | Hệ thống; mọi user | Phase 1 | UC-ACC-019 | US-ACC-030 |
| FEAT-ACC-024 | Chuyển quyền quản lý tổ chức | Organizer (chủ sở hữu) | Phase 1 | UC-ACC-020 | US-ACC-032 |
| FEAT-ACC-025 | Quản lý role & permission | Super Admin; Organizer, Operator, Admin (xem) | Phase 1 | UC-ACC-021 | US-ACC-035 |
| FEAT-ACC-026 | Lịch sử thay đổi quyền | Organizer, Admin, Super Admin | Phase 1 | UC-ACC-021 | US-ACC-036 |
| FEAT-ACC-027 | Quản lý tài khoản vi phạm | Admin, Super Admin; Operator, Organizer (báo cáo) | Phase 1 (nguồn tự động từ MOD-16/MOD-11 khi có ở Phase 4/5) | UC-ACC-022 | US-ACC-037 |
| FEAT-ACC-028 | Engine phê duyệt chung (Approval Workflow) | Module nghiệp vụ, người yêu cầu | Phase 1 | UC-ACC-023 | US-ACC-039, US-ACC-042 |
| FEAT-ACC-029 | Hộp phê duyệt theo portal & lịch sử phê duyệt | Organizer, Accountant, Operator, Admin, Super Admin | Phase 1 | UC-ACC-023 | US-ACC-040, US-ACC-041 |

Feature round 1 được mở rộng theo đặc tả v2 (mục "Mở rộng (spec v2)" trong từng feature): FEAT-ACC-002 (US-ACC-020), FEAT-ACC-003 (US-ACC-023), FEAT-ACC-009 (US-ACC-031), FEAT-ACC-011 (US-ACC-024), FEAT-ACC-012 (US-ACC-042), FEAT-ACC-013 (US-ACC-033), FEAT-ACC-014 (US-ACC-034), FEAT-ACC-015 (US-ACC-038), FEAT-ACC-016 (US-ACC-043).

---

## FEAT-ACC-001 — Đăng ký

| Mục | Nội dung |
|---|---|
| Mô tả | Guest tạo tài khoản bằng email + mật khẩu + họ tên; tài khoản ở trạng thái `PENDING_VERIFICATION` và nhận email xác thực |
| Mục đích | Tạo danh tính để giữ ghế, đặt vé, nhận vé; chặn tài khoản rác trước giờ mở bán |
| Actor | ROLE-01 Guest |
| Điều kiện trước | Chưa đăng nhập; không bị rate limit (BR-ACC-029) |
| Điều kiện sau | `users` (PENDING_VERIFICATION) + `user_credentials` được tạo; token xác thực email được gửi; outbox `identity.user.registered` |
| Input | `email`, `password`, `fullName`, `phone` (tùy chọn), `acceptTerms=true` |
| Output | `202 Accepted` với thông điệp chung "Vui lòng kiểm tra email" (không tiết lộ email đã tồn tại) |
| Business Rules | BR-ACC-001, BR-ACC-002, BR-ACC-003, BR-ACC-007, BR-ACC-029 |
| Main Flow | 1. Guest mở SCR-ACC-001, nhập thông tin → 2. FE validate (Zod) → 3. BE chuẩn hóa email (lowercase, trim) → 4. Kiểm tra policy mật khẩu → 5. Hash Argon2id → 6. Trong 1 transaction: insert `users`, `user_credentials`, `verification_tokens` (EMAIL_VERIFY) + outbox → 7. Gửi email → 8. Trả 202 |
| Alternative Flow | A1. Email đã tồn tại → vẫn trả 202, gửi email "tài khoản đã tồn tại, đăng nhập hoặc đặt lại mật khẩu" tới chủ email (EC-ACC-001) |
| Exception Flow | E1. Mật khẩu yếu → 422 `ACC_WEAK_PASSWORD`; E2. Vượt rate limit → 429 `ACC_RATE_LIMITED`; E3. Email adapter lỗi → tài khoản vẫn tạo, outbox retry gửi email; user có thể "gửi lại" (FEAT-ACC-004) |
| Validation | Xem [validations.md §1](validations.md#1-đăng-ký--hồ-sơ) |
| Permissions | PERM-ACC-001 `account.register` |
| Màn hình | SCR-ACC-001 |
| API dự kiến | API-ACC-001 |
| Dependencies | Email adapter (MOD-14), Shared kernel outbox |
| Priority | Phase 1 |
| Acceptance Criteria | AC-ACC-001, AC-ACC-002 |
| Implementation Status | 🔍 In Review (nhánh `feature/01-account-identity`, `e10ad6c`, Jest CI đạt 22/12/2026, chưa nghiệm thu) |

## FEAT-ACC-002 — Đăng nhập

| Mục | Nội dung |
|---|---|
| Mô tả | Xác thực email + mật khẩu (+ TOTP nếu bật 2FA), tạo `session`, cấp access token (JWT 15 phút) và refresh token (cookie httpOnly) |
| Mục đích | Cho phép người dùng thao tác giữ ghế/đặt vé/vận hành trong phiên an toàn |
| Actor | ROLE-01 Guest (người có tài khoản) |
| Điều kiện trước | User tồn tại, `status ≠ LOCKED`, `locked_until` null hoặc đã qua |
| Điều kiện sau | `sessions` ACTIVE + `refresh_tokens` ACTIVE; `devices.last_seen_at` cập nhật; audit `auth.login.succeeded` |
| Input | `email`, `password`; bước 2 (nếu MFA): `mfaToken`, `code` |
| Output | `200` `{ accessToken, expiresIn, user: {id, fullName, status, emailVerified}, mfaRequired? }` + `Set-Cookie: vt_refresh` |
| Business Rules | BR-ACC-006, BR-ACC-007, BR-ACC-008, BR-ACC-012, BR-ACC-013, BR-ACC-015, BR-ACC-029 |
| Main Flow | 1. Nhập credentials (SCR-ACC-002) → 2. BE tìm user theo email chuẩn hóa → 3. Verify Argon2id (luôn chạy hash giả khi user không tồn tại để cân bằng thời gian) → 4. Kiểm tra status/lockout → 5. Nếu không MFA: tạo session + refresh token, reset `failed_login_count` → 6. Trả access token |
| Alternative Flow | A1. Có MFA → trả `200 {mfaRequired:true, mfaToken}` (TTL 5 phút) → client gọi API-ACC-005 với TOTP/recovery code → cấp token. A2. Tài khoản `PENDING_VERIFICATION` → đăng nhập được nhưng chỉ có quyền hồ sơ + gửi lại email (BR-ACC-004). A3. Vượt 10 phiên → thu hồi phiên cũ nhất (BR-ACC-015) |
| Exception Flow | E1. Sai credentials → 401 `ACC_INVALID_CREDENTIALS`, tăng `failed_login_count`; E2. Lần sai thứ 5 trong 15 phút → set `locked_until` +15 phút, 423 `ACC_TEMPORARILY_LOCKED`; E3. `status=LOCKED` → 423 `ACC_ACCOUNT_LOCKED`; E4. Role nền tảng chưa bật MFA → 403 `ACC_MFA_ENROLLMENT_REQUIRED` kèm token giới hạn chỉ để enroll |
| Validation | Email định dạng, password 1..128 ký tự (không áp policy khi đăng nhập) |
| Permissions | PERM-ACC-002 `auth.login` |
| Màn hình | SCR-ACC-002 |
| API dự kiến | API-ACC-004, API-ACC-005 |
| Dependencies | MFA (FEAT-ACC-008), Device (FEAT-ACC-010) |
| Priority | Phase 1 |
| Mở rộng (spec v2) | **Đăng nhập bằng email hoặc số điện thoại** (mục 1.1): API-ACC-004 nhận `identifier` là email hoặc SĐT E.164; SĐT chỉ dùng làm định danh khi đã xác minh bằng OTP (BR-ACC-034); SĐT chưa xác minh/không tồn tại trả cùng 401 `ACC_INVALID_CREDENTIALS` (BR-ACC-007). Đăng nhập SĐT + OTP không mật khẩu: FEAT-ACC-018. Mỗi lần thử ghi `login_history` (FEAT-ACC-022) và được chấm rủi ro (FEAT-ACC-023). Liên quan: US-ACC-020, UC-ACC-015, TC-ACC-064, TC-ACC-065 |
| Acceptance Criteria | AC-ACC-003, AC-ACC-004, AC-ACC-029 |
| Implementation Status | 🔍 In Review (nhánh `feature/01-account-identity`, `e10ad6c`, Jest CI đạt 22/12/2026, chưa nghiệm thu) |

## FEAT-ACC-003 — Đăng xuất

| Mục | Nội dung |
|---|---|
| Mô tả | Thu hồi session hiện tại và refresh token; xóa cookie |
| Mục đích | Kết thúc phiên trên máy dùng chung (quầy, máy soát vé của Staff) |
| Actor | Mọi user đã đăng nhập (ROLE-02..10) |
| Điều kiện trước | Có refresh cookie hoặc access token hợp lệ |
| Điều kiện sau | `sessions.status=REVOKED (reason=LOGOUT)`, refresh token REVOKED; access token còn hạn tối đa 15 phút (BR-ACC-011) |
| Input | Cookie `vt_refresh`; access token |
| Output | `204 No Content`, `Set-Cookie: vt_refresh=; Max-Age=0` |
| Business Rules | BR-ACC-011 |
| Main Flow | 1. User bấm "Đăng xuất" → 2. BE xác định session từ refresh token → 3. Revoke session + token family → 4. Ghi audit → 5. FE xóa access token trong bộ nhớ, xóa cache TanStack Query, đóng WebSocket |
| Alternative Flow | A1. Cookie đã hết hạn/không có → vẫn trả 204 (idempotent) |
| Exception Flow | E1. Lỗi DB → 503; FE vẫn xóa token cục bộ và chuyển về `/login` |
| Validation | Không có body |
| Permissions | PERM-ACC-003 `auth.logout.own` |
| Màn hình | Menu tài khoản trên thanh điều hướng mọi portal; SCR-ACC-008 (đăng xuất từ xa) |
| API dự kiến | API-ACC-007 |
| Dependencies | WebSocket gateway (đóng kết nối `/ws` của session) |
| Priority | Phase 1 |
| Mở rộng (spec v2) | **Đăng xuất khỏi tất cả thiết bị** (mục 1.1): API-ACC-049 thu hồi **mọi** session ACTIVE của user kể cả phiên hiện tại (`revoked_reason=LOGOUT_ALL`), ngắt mọi WebSocket, xóa cookie; khác API-ACC-018 (chỉ "các phiên khác"). BR-ACC-037, PERM-ACC-035, US-ACC-023, TC-ACC-066 |
| Acceptance Criteria | AC-ACC-005, AC-ACC-030 |
| Implementation Status | 🔍 In Review (nhánh `feature/01-account-identity`, `e10ad6c`, Jest CI đạt 22/12/2026, chưa nghiệm thu) |

## FEAT-ACC-004 — Xác thực email

| Mục | Nội dung |
|---|---|
| Mô tả | Người dùng bấm link chứa token một lần để xác thực email; được gán ngầm role CUSTOMER |
| Mục đích | Đảm bảo email thật (nhận vé, thông báo phục hồi/hoàn tiền), hạn chế bot |
| Actor | Guest hoặc user `PENDING_VERIFICATION` |
| Điều kiện trước | Token `EMAIL_VERIFY` chưa dùng, chưa hết hạn 24h (BR-ACC-005) |
| Điều kiện sau | `users.status=ACTIVE`, `email_verified_at` set; token `consumed_at` set; outbox `identity.user.email_verified` |
| Input | `token` (từ URL); gửi lại: `email` |
| Output | `200 {status:"ACTIVE"}`; gửi lại: `202` chung |
| Business Rules | BR-ACC-004, BR-ACC-005, BR-ACC-007 |
| Main Flow | 1. Mở link `/verify-email?token=` (SCR-ACC-003) → 2. BE băm token, tìm bản ghi → 3. Kiểm tra hạn/đã dùng → 4. Cập nhật user + token trong 1 transaction → 5. Hiển thị thành công, nút "Khám phá sự kiện" |
| Alternative Flow | A1. Token đã dùng → 400 `ACC_TOKEN_INVALID`, kể cả tài khoản ACTIVE. A2. Gửi lại → 202, chỉ vô hiệu token cũ khi cấp token mới (BR-ACC-005) |
| Exception Flow | E1. Token hết hạn → 410 `ACC_TOKEN_EXPIRED` + nút gửi lại; E2. Token không tồn tại/đã dùng → 400 `ACC_TOKEN_INVALID` |
| Validation | Token 43 ký tự base64url (32 byte ngẫu nhiên) |
| Permissions | PERM-ACC-004 `email.verify.own` |
| Màn hình | SCR-ACC-003 |
| API dự kiến | API-ACC-002, API-ACC-003 |
| Dependencies | Email adapter (MOD-14) |
| Priority | Phase 1 |
| Acceptance Criteria | AC-ACC-006, AC-ACC-007 |
| Implementation Status | 🔍 In Review (nhánh `feature/01-account-identity`, `e10ad6c`, Jest CI đạt 22/12/2026, chưa nghiệm thu) |

## FEAT-ACC-005 — Quên mật khẩu

| Mục | Nội dung |
|---|---|
| Mô tả | Guest nhập email để nhận link đặt lại mật khẩu (token 30 phút) |
| Mục đích | Tự phục hồi truy cập mà không cần hỗ trợ viên |
| Actor | ROLE-01 Guest |
| Điều kiện trước | Không vượt 3 yêu cầu/giờ/email (BR-ACC-029) |
| Điều kiện sau | Token `PASSWORD_RESET` mới, token cũ cùng mục đích bị vô hiệu |
| Input | `email` |
| Output | `202` thông điệp chung, không tiết lộ email có tồn tại (BR-ACC-007) |
| Business Rules | BR-ACC-007, BR-ACC-010, BR-ACC-029 |
| Main Flow | 1. SCR-ACC-004 nhập email → 2. Nếu user tồn tại và không LOCKED: tạo token, gửi email → 3. Luôn trả 202 |
| Alternative Flow | A1. User `LOCKED` → không gửi link; gửi email hướng dẫn liên hệ hỗ trợ |
| Exception Flow | E1. Vượt rate limit → vẫn 202 (không lộ thông tin) nhưng không gửi email; ghi metric |
| Validation | Email hợp lệ |
| Permissions | PERM-ACC-005 `password.reset` |
| Màn hình | SCR-ACC-004 |
| API dự kiến | API-ACC-008 |
| Dependencies | Email adapter |
| Priority | Phase 1 |
| Acceptance Criteria | AC-ACC-008 |
| Implementation Status | 🔍 In Review (nhánh `feature/01-account-identity`, `e10ad6c`, Jest CI đạt 22/12/2026, chưa nghiệm thu) |

## FEAT-ACC-006 — Đặt lại mật khẩu

| Mục | Nội dung |
|---|---|
| Mô tả | (a) Đặt mật khẩu mới bằng token reset; (b) đổi mật khẩu khi đang đăng nhập (cần mật khẩu hiện tại) |
| Mục đích | Phục hồi/thay đổi thông tin xác thực, đá văng mọi phiên có thể đã bị chiếm |
| Actor | Guest (có token) ; user đã đăng nhập (đổi mật khẩu) |
| Điều kiện trước | (a) Token hợp lệ; (b) access token hợp lệ + mật khẩu hiện tại đúng |
| Điều kiện sau | `user_credentials.password_hash` mới, `password_changed_at`; **mọi session bị REVOKED** (case b: trừ session hiện tại); `locked_until` xóa; audit |
| Input | (a) `token`, `newPassword`; (b) `currentPassword`, `newPassword` |
| Output | `204` |
| Business Rules | BR-ACC-002, BR-ACC-003, BR-ACC-010 |
| Main Flow | 1. Nhập mật khẩu mới (SCR-ACC-005 hoặc SCR-ACC-007) → 2. Kiểm tra policy, không trùng mật khẩu hiện tại → 3. Transaction: update credential, consume token, revoke sessions → 4. Gửi email thông báo "mật khẩu đã đổi" |
| Alternative Flow | A1. Bị Admin buộc đặt lại (`must_reset_password=true`) → sau đăng nhập chỉ được gọi API-ACC-010 |
| Exception Flow | E1. Token hết hạn → 410 `ACC_TOKEN_EXPIRED`; E2. Mật khẩu hiện tại sai → 401 `ACC_INVALID_CREDENTIALS` (tính vào lockout); E3. Policy → 422 `ACC_WEAK_PASSWORD` |
| Validation | [validations.md §2](validations.md#2-mật-khẩu--token) |
| Permissions | PERM-ACC-005 `password.reset`, PERM-ACC-006 `password.change.own` |
| Màn hình | SCR-ACC-005, SCR-ACC-007 |
| API dự kiến | API-ACC-009, API-ACC-010 |
| Dependencies | FEAT-ACC-009 (thu hồi phiên) |
| Priority | Phase 1 |
| Acceptance Criteria | AC-ACC-009, AC-ACC-010 |
| Implementation Status | 🔍 In Review (nhánh `feature/01-account-identity`, `e10ad6c`, Jest CI đạt 22/12/2026, chưa nghiệm thu) |

## FEAT-ACC-007 — Refresh Token

| Mục | Nội dung |
|---|---|
| Mô tả | Đổi refresh token (cookie) lấy access token mới; refresh token **xoay vòng** mỗi lần dùng, phát hiện tái sử dụng |
| Mục đích | Giữ người dùng đăng nhập liên tục qua 5 phút giữ ghế + thanh toán mà access token chỉ sống 15 phút |
| Actor | Client FE (thay mặt user) |
| Điều kiện trước | Cookie `vt_refresh` ACTIVE, session ACTIVE, user không LOCKED |
| Điều kiện sau | Token cũ → `ROTATED` (`replaced_by_id`), token mới ACTIVE cùng `family_id`; `sessions.last_used_at` |
| Input | Cookie `vt_refresh` (httpOnly, Secure, SameSite=Strict, Path=/api/v1/auth) |
| Output | `200 {accessToken, expiresIn}` + Set-Cookie mới |
| Business Rules | BR-ACC-008, BR-ACC-009, BR-ACC-012 |
| Main Flow | 1. FE nhận 401 `ACC_ACCESS_TOKEN_EXPIRED` hoặc chủ động trước hạn 60s → 2. Single-flight refresh (khóa giữa các tab) → 3. BE `SELECT … FOR UPDATE` token theo hash → 4. Kiểm tra ACTIVE, session ACTIVE, user ACTIVE → 5. Đánh dấu ROTATED, tạo token mới → 6. Ký JWT mới |
| Alternative Flow | A1. Token đã ROTATED < 10 giây trước trong cùng session (2 tab đua) → 409 `ACC_REFRESH_CONFLICT`, không thu hồi (EC-ACC-004) |
| Exception Flow | E1. Token ROTATED ≥ 10 giây → **reuse detected**: revoke toàn bộ family + session, 401 `ACC_REFRESH_REUSED`, audit mức cao (EC-ACC-003); E2. Hết hạn → 401 `ACC_SESSION_EXPIRED`; E3. User LOCKED → 423 |
| Validation | Cookie bắt buộc; header `X-Requested-With` (chống CSRF bổ sung) |
| Permissions | Không cần permission (xác thực bằng chính refresh token) |
| Màn hình | Không có (chạy ngầm); khi thất bại chuyển SCR-ACC-002 kèm `returnUrl` |
| API dự kiến | API-ACC-006 |
| Dependencies | ADR-011 |
| Priority | Phase 1 |
| Acceptance Criteria | AC-ACC-011, AC-ACC-012 |
| Implementation Status | 🔍 In Review (nhánh `feature/01-account-identity`, `e10ad6c`, Jest CI đạt 22/12/2026, chưa nghiệm thu) |

## FEAT-ACC-008 — Xác thực hai lớp (TOTP)

| Mục | Nội dung |
|---|---|
| Mô tả | Đăng ký TOTP (RFC 6238) bằng QR, xác nhận bằng mã, cấp 10 recovery code; dùng khi đăng nhập; tắt 2FA cần mật khẩu + mã |
| Mục đích | Bảo vệ tài khoản có quyền lớn (Admin, Super Admin, Operator, Accountant) và khách muốn bảo vệ vé |
| Actor | Mọi user đã đăng nhập; bắt buộc với role nền tảng & ACCOUNTANT (BR-ACC-013) |
| Điều kiện trước | Đã đăng nhập; email đã xác thực |
| Điều kiện sau | `mfa_factors` (TOTP, `confirmed_at`), recovery code hash; audit; email thông báo |
| Input | Enroll: — ; Confirm: `code`; Disable: `password`, `code`; Login: `mfaToken`, `code` hoặc `recoveryCode` |
| Output | Enroll: `{otpauthUri, secretMasked}`; Confirm: `{recoveryCodes[10]}` (hiển thị **một lần**) |
| Business Rules | BR-ACC-013, BR-ACC-014 |
| Main Flow | 1. SCR-ACC-007 "Bật 2FA" → 2. BE tạo secret (mã hóa AES-GCM bằng key từ secret manager), trả QR → 3. User nhập mã 6 số → 4. Xác nhận, sinh recovery codes |
| Alternative Flow | A1. Đăng nhập bằng recovery code → code bị đánh dấu đã dùng; còn ≤ 2 code → nhắc tạo bộ mới |
| Exception Flow | E1. Mã sai → 401 `ACC_MFA_INVALID_CODE` (5 lần sai/`mfaToken` → hủy mfaToken); E2. Role nền tảng cố tắt 2FA → 403 `ACC_MFA_REQUIRED_FOR_ROLE`; E3. Mất thiết bị + mất recovery code → Admin reset qua PERM-ACC-029 (EC-ACC-008) |
| Validation | `code` đúng 6 chữ số; recovery code 10 ký tự |
| Permissions | PERM-ACC-009 `mfa.manage.own` |
| Màn hình | SCR-ACC-007, SCR-ACC-002 (bước 2) |
| API dự kiến | API-ACC-005, API-ACC-013, API-ACC-014, API-ACC-015 |
| Dependencies | Secret manager/KMS (MOD-14) |
| Priority | Phase 1 |
| Acceptance Criteria | AC-ACC-013, AC-ACC-014 |
| Implementation Status | ⬜ Not Started — PO quyết định chưa làm MFA (21/12/2026) |

## FEAT-ACC-009 — Quản lý phiên đăng nhập

| Mục | Nội dung |
|---|---|
| Mô tả | Xem danh sách phiên ACTIVE (thiết bị, IP rút gọn, thời gian), thu hồi một phiên hoặc tất cả phiên khác |
| Mục đích | Người dùng tự xử lý khi nghi ngờ bị chiếm tài khoản (vé là tài sản có giá trị) |
| Actor | Mọi user đã đăng nhập |
| Điều kiện trước | Đã đăng nhập |
| Điều kiện sau | Session được chọn REVOKED (reason=USER_REVOKED), refresh family REVOKED, WebSocket của session bị ngắt |
| Input | `sessionId` hoặc "all except current" |
| Output | Danh sách phiên `{id, deviceName, ipPrefix, createdAt, lastUsedAt, current}`; `204` khi thu hồi |
| Business Rules | BR-ACC-015 |
| Main Flow | 1. SCR-ACC-008 → 2. GET danh sách → 3. Bấm "Đăng xuất" ở phiên → 4. Xác nhận → 5. DELETE |
| Alternative Flow | A1. Thu hồi phiên hiện tại → tương đương đăng xuất |
| Exception Flow | E1. `sessionId` không thuộc user → 404 `ACC_SESSION_NOT_FOUND` (không lộ tồn tại) |
| Validation | `sessionId` UUID |
| Permissions | PERM-ACC-010 `session.manage.own` |
| Màn hình | SCR-ACC-008 |
| API dự kiến | API-ACC-016, API-ACC-017, API-ACC-018 |
| Dependencies | WebSocket gateway |
| Priority | Phase 1 |
| Mở rộng (spec v2) | **Kiểm soát phiên đồng thời** (mục 1.3): giới hạn phiên theo role (`roles.max_active_sessions`, `roles.session_limit_action` ∈ {`REVOKE_OLDEST`, `DENY_NEW`}); user giữ nhiều role áp dụng giới hạn chặt nhất; vượt giới hạn với `DENY_NEW` → 409 `ACC_SESSION_LIMIT_REACHED` kèm gợi ý đăng xuất phiên khác bằng OTP email. Super Admin cấu hình qua API-ACC-062 (PERM-ACC-041). BR-ACC-045 (thay thế giá trị cố định của BR-ACC-015 bằng mặc định theo role), US-ACC-031, TC-ACC-067, TC-ACC-068, EC-ACC-032 |
| Acceptance Criteria | AC-ACC-015, AC-ACC-031 |
| Implementation Status | 🔍 In Review (nhánh `feature/01-account-identity`, `e10ad6c`, Jest CI đạt 22/12/2026, chưa nghiệm thu) |

## FEAT-ACC-010 — Quản lý thiết bị

| Mục | Nội dung |
|---|---|
| Mô tả | Ghi nhận thiết bị (fingerprint = hash user-agent + device cookie `vt_device`), đặt tên, gỡ thiết bị (thu hồi mọi phiên của thiết bị), cảnh báo đăng nhập từ thiết bị mới |
| Mục đích | Phát hiện truy cập lạ; Staff gắn máy soát vé với tài khoản |
| Actor | Mọi user đã đăng nhập |
| Điều kiện trước | Đã đăng nhập |
| Điều kiện sau | `devices` cập nhật; gỡ thiết bị → `devices.removed_at` + sessions REVOKED |
| Input | `deviceId`, `name` (≤ 50 ký tự) |
| Output | Danh sách `{id, name, platform, firstSeenAt, lastSeenAt, sessionCount}` |
| Business Rules | BR-ACC-016 |
| Main Flow | 1. Đăng nhập từ thiết bị chưa có cookie `vt_device` → tạo device → email cảnh báo → 2. SCR-ACC-008 tab "Thiết bị" → đổi tên/gỡ |
| Alternative Flow | A1. Người dùng xóa cookie → được coi là thiết bị mới (chấp nhận, ghi rõ trên UI) |
| Exception Flow | E1. Device không thuộc user → 404 `ACC_DEVICE_NOT_FOUND` |
| Validation | `name` 1..50 ký tự, không chứa HTML |
| Permissions | PERM-ACC-011 `device.manage.own` |
| Màn hình | SCR-ACC-008 |
| API dự kiến | API-ACC-019, API-ACC-020, API-ACC-021 |
| Dependencies | FEAT-ACC-009 |
| Priority | Phase 1 |
| Acceptance Criteria | AC-ACC-016 |
| Implementation Status | 🔍 In Review (nhánh `feature/01-account-identity`, `e10ad6c`, Jest CI đạt 22/12/2026, chưa nghiệm thu) |

## FEAT-ACC-011 — Quản lý hồ sơ

| Mục | Nội dung |
|---|---|
| Mô tả | Xem/sửa họ tên, số điện thoại, ngôn ngữ, nhu cầu hỗ trợ tiếp cận (accessibility — dùng cho gợi ý ghế MOD-06/15); đổi email cần xác thực email mới |
| Mục đích | Thông tin liên hệ đúng để gửi vé, thông báo hoãn/hủy, đề nghị phục hồi |
| Actor | Mọi user đã đăng nhập |
| Điều kiện trước | Đã đăng nhập |
| Điều kiện sau | `users` cập nhật, `version` tăng; đổi email: `pending_email` + token EMAIL_VERIFY gửi tới email mới, thông báo tới email cũ |
| Input | `fullName`, `phone`, `locale`, `accessibilityNeeds[]` (`WHEELCHAIR`, `LIMITED_MOBILITY`, `HEARING`, `VISION`), `email` |
| Output | Hồ sơ `{id, email, pendingEmail, fullName, phoneMasked, locale, accessibilityNeeds, emailVerified, version}` |
| Business Rules | BR-ACC-001, BR-ACC-017, BR-ACC-030 |
| Main Flow | 1. SCR-ACC-006 → 2. GET /me → 3. Sửa → PATCH với `If-Match: version` → 4. Lưu |
| Alternative Flow | A1. Đổi email → yêu cầu nhập lại mật khẩu → email mới nhận link; email cũ vẫn là email đăng nhập đến khi xác thực |
| Exception Flow | E1. Version lệch → 409 `ACC_VERSION_CONFLICT`; E2. Email mới đã thuộc tài khoản khác → 202 chung (không lộ) và gửi thông báo tới email đó (EC-ACC-015) |
| Validation | [validations.md §1](validations.md#1-đăng-ký--hồ-sơ) |
| Permissions | PERM-ACC-007 `profile.read.own`, PERM-ACC-008 `profile.update.own` |
| Màn hình | SCR-ACC-006 |
| API dự kiến | API-ACC-011, API-ACC-012 |
| Dependencies | MOD-06 SSA / MOD-18 REC đọc `accessibilityNeeds` (với sự đồng ý của user) |
| Priority | Phase 1 |
| Mở rộng (spec v2) | **Ảnh đại diện** (API-ACC-050/051, BR-ACC-038) và **thông tin liên hệ**: SĐT liên hệ (đổi SĐT phải xác minh OTP — FEAT-ACC-018), địa chỉ liên hệ `{province, district?}` dùng cho gợi ý sự kiện gần. `accessibilityNeeds` chuyển sang `user_profiles` (FEAT-ACC-019); trường trong `PATCH /me` giữ tương thích nhưng **Deprecated (ADR-014) → API-ACC-053**. US-ACC-024, TC-ACC-069 |
| Acceptance Criteria | AC-ACC-017, AC-ACC-018, AC-ACC-032 |
| Implementation Status | 🔍 In Review (nhánh `feature/01-account-identity`, `e10ad6c`, Jest CI đạt 22/12/2026, chưa nghiệm thu); thiếu avatar API-ACC-050/051 (chờ lưu trữ MOD-14) |

## FEAT-ACC-012 — Quản lý tổ chức

| Mục | Nội dung |
|---|---|
| Mô tả | User đã xác thực đăng ký tổ chức (ban tổ chức/chủ địa điểm) → `PENDING_VERIFICATION`; Admin duyệt → `ACTIVE`, hoặc từ chối/đình chỉ; Organizer sửa hồ sơ tổ chức |
| Mục đích | Mọi event, venue, doanh thu, quyền đều gắn với một tổ chức → cô lập dữ liệu giữa các ban tổ chức |
| Actor | ROLE-02 Customer (người đăng ký), ROLE-03 Organizer, ROLE-09 Admin, ROLE-10 Super Admin |
| Điều kiện trước | Người đăng ký ACTIVE, không giữ role nền tảng (BR-ACC-019) |
| Điều kiện sau | `organizations` + `organization_members` (người tạo) + `role_assignments` ORGANIZER scope ORGANIZATION; outbox `identity.organization.created`; khi duyệt: `identity.organization.verified` |
| Input | `name`, `legalName`, `taxCode`, `type` (`ORGANIZER` \| `VENUE_OPERATOR` \| `BOTH`), `contactEmail`, `contactPhone`, `address`; Admin: `decision`, `reason` |
| Output | `{id, name, status, createdAt}` |
| Business Rules | BR-ACC-018, BR-ACC-019, BR-ACC-033 |
| Main Flow | 1. SCR-ACC-010 điền form → 2. Tạo org PENDING_VERIFICATION → 3. Admin mở SCR-ACC-016, xem hồ sơ → 4. Duyệt → ACTIVE, email cho Organizer |
| Alternative Flow | A1. Từ chối (lý do bắt buộc) → REJECTED; Organizer sửa và nộp lại → PENDING_VERIFICATION. A2. Đình chỉ ACTIVE → SUSPENDED (lý do) → mở lại → ACTIVE |
| Exception Flow | E1. `taxCode` trùng tổ chức ACTIVE khác → 409 `ACC_ORGANIZATION_DUPLICATE`; E2. Admin là thành viên tổ chức → 403 `ACC_CONFLICT_OF_INTEREST`; E3. Trạng thái không hợp lệ → 409 `ACC_INVALID_STATE_TRANSITION` |
| Validation | [validations.md §3](validations.md#3-tổ-chức--thành-viên) |
| Permissions | PERM-ACC-013..017 |
| Màn hình | SCR-ACC-010, SCR-ACC-011, SCR-ACC-016 |
| API dự kiến | API-ACC-022, API-ACC-023, API-ACC-024, API-ACC-025, API-ACC-026 |
| Dependencies | MOD-02 EVT tiêu thụ `identity.organization.suspended` |
| Priority | Phase 1 |
| Mở rộng (spec v2) | **Xác minh tổ chức qua engine phê duyệt** (mục 1.4, V.4): tạo/nộp lại tổ chức sinh `approval_requests` loại `ORGANIZATION_VERIFICATION` (FEAT-ACC-028) kèm `documentRefs[]` (giấy phép kinh doanh, ủy quyền — tệp lưu qua dịch vụ lưu trữ MOD-14); Admin xử lý trong hộp phê duyệt `/admin/approvals` (FEAT-ACC-029). Duyệt → `ACTIVE` + **`identity.organization.verified`** (canonical spec v2); từ chối → `REJECTED` + lý do. API-ACC-025 **Deprecated (ADR-014) → API-ACC-077**. Thêm `organizations.owner_user_id` (FEAT-ACC-024). US-ACC-042, TC-ACC-070, TC-ACC-071, WF02 ([WF-GEN-002](../../07-workflows/wf02-organization-onboarding.md)) |
| Acceptance Criteria | AC-ACC-019, AC-ACC-020, AC-ACC-033 |
| Implementation Status | 🔍 In Review (nhánh `feature/01-account-identity`, `e10ad6c`, Jest CI đạt 22/12/2026, chưa nghiệm thu) |

## FEAT-ACC-013 — Quản lý thành viên

| Mục | Nội dung |
|---|---|
| Mô tả | Organizer mời thành viên qua email kèm role dự kiến; người được mời chấp nhận bằng tài khoản có cùng email; Organizer gỡ thành viên; thành viên tự rời tổ chức |
| Mục đích | Xây đội vận hành sự kiện (Venue Manager, Staff, Accountant, Analyst) trong phạm vi tổ chức |
| Actor | ROLE-03 Organizer; người được mời (mọi user đã xác thực) |
| Điều kiện trước | Tổ chức ACTIVE; người mời có PERM-ACC-019 |
| Điều kiện sau | `organization_invitations` PENDING → ACCEPTED; `organization_members` ACTIVE + `role_assignments` theo role trong lời mời; gỡ thành viên → member REMOVED + mọi assignment của tổ chức bị REVOKED |
| Input | `email`, `role` (`ORGANIZER`, `VENUE_MANAGER`, `STAFF`, `ACCOUNTANT`, `ANALYST`), `scopeType`, `scopeId` |
| Output | Lời mời `{id, email, role, status, expiresAt}`; danh sách thành viên (email che một phần với role không phải Organizer) |
| Business Rules | BR-ACC-019, BR-ACC-020, BR-ACC-021, BR-ACC-023 |
| Main Flow | 1. SCR-ACC-012 "Mời" → 2. Tạo invitation (token, 7 ngày) → 3. Email → 4. Người nhận mở SCR-ACC-013, đăng nhập đúng email → 5. Chấp nhận → member + assignment |
| Alternative Flow | A1. Người nhận chưa có tài khoản → đăng ký trước (FEAT-ACC-001) rồi quay lại link. A2. Từ chối → DECLINED. A3. Organizer thu hồi lời mời → REVOKED |
| Exception Flow | E1. Email đăng nhập khác email mời → 403 `ACC_INVITATION_EMAIL_MISMATCH` (EC-ACC-010); E2. Gỡ Organizer cuối cùng → 409 `ACC_LAST_ORGANIZER` (EC-ACC-009); E3. Tài khoản giữ role nền tảng chấp nhận lời mời → 403 `ACC_PLATFORM_ACCOUNT_NOT_ALLOWED` (lời mời vẫn gửi bình thường để không lộ tài khoản nền tảng, BR-ACC-019) |
| Validation | [validations.md §3](validations.md#3-tổ-chức--thành-viên) |
| Permissions | PERM-ACC-018, PERM-ACC-019, PERM-ACC-020 |
| Màn hình | SCR-ACC-012, SCR-ACC-013 |
| API dự kiến | API-ACC-027, API-ACC-028, API-ACC-029, API-ACC-030 |
| Dependencies | FEAT-ACC-014 (tạo assignment) |
| Priority | Phase 1 |
| Mở rộng (spec v2) | **Trạng thái hoạt động của thành viên** (mục 1.4): Organizer tạm ngưng (`SUSPENDED`, lý do bắt buộc) / kích hoạt lại thành viên (API-ACC-066, PERM-ACC-044); khi `SUSPENDED` mọi assignment scope tổ chức của thành viên **không có hiệu lực** (không thu hồi, để kích hoạt lại không mất phân công); không tạm ngưng chủ sở hữu hoặc Organizer cuối (BR-ACC-047). Danh sách thành viên hiển thị trạng thái, lần hoạt động cuối (`last_seen_at` của phiên gần nhất). US-ACC-033, TC-ACC-072 |
| Acceptance Criteria | AC-ACC-021, AC-ACC-022, AC-ACC-034 |
| Implementation Status | 🔍 In Review (nhánh `feature/01-account-identity`, `e10ad6c`, Jest CI đạt 22/12/2026, chưa nghiệm thu) |

## FEAT-ACC-014 — Phân quyền

| Mục | Nội dung |
|---|---|
| Mô tả | Gán/thu hồi `role_assignments` có scope; role đặc quyền (ADMIN, SUPER_ADMIN) đi qua yêu cầu phê duyệt bởi Super Admin thứ hai (SOD-04); cung cấp effective permissions cho guard của mọi module; break-glass; cấu hình ánh xạ role → permission |
| Mục đích | Hiện thực scoped RBAC của [role-overview.md](../../05-roles-permissions/role-overview.md): least privilege + SoD + không tự nâng quyền |
| Actor | ROLE-03 Organizer (scope tổ chức), ROLE-10 Super Admin (scope nền tảng) |
| Điều kiện trước | Người gán có permission phù hợp với role/scope đích; người nhận ACTIVE và là thành viên tổ chức (nếu scope tổ chức) |
| Điều kiện sau | `role_assignments` ACTIVE (hoặc `role_assignment_requests` PENDING_APPROVAL); outbox `identity.role.assigned` / `identity.role.revoked`; cache permission của user bị vô hiệu |
| Input | `userId`, `role`, `scopeType`, `scopeId`, `expiresAt?`, `reason` (bắt buộc với role nền tảng) |
| Output | `{assignmentId \| requestId, status}` ; `GET /me/permissions` → `[{code, scopeType, scopeId}]` |
| Business Rules | BR-ACC-022, BR-ACC-023, BR-ACC-024, BR-ACC-025, BR-ACC-026, BR-ACC-031 |
| Main Flow | **Scope tổ chức:** 1. Organizer mở SCR-ACC-012 → 2. Chọn thành viên, role, scope (ví dụ STAFF @ performance X) → 3. BE kiểm tra BR-ACC-022/023 → 4. Tạo assignment (STAFF: `expires_at` = giờ kết thúc suất + 24h) → 5. Outbox event. **Role đặc quyền:** 1. Super Admin A tạo yêu cầu (SCR-ACC-017) → 2. Super Admin B (≠ A, ≠ người nhận) duyệt → 3. Assignment ACTIVE |
| Alternative Flow | A1. Role nền tảng không đặc quyền (OPERATOR, ACCOUNTANT/ANALYST platform) → Super Admin gán trực tiếp, MFA bắt buộc. A2. Thu hồi ADMIN/SUPER_ADMIN cũng cần phê duyệt. A3. Break-glass: Super Admin kích hoạt quyền khẩn cấp ≤ 60 phút, cảnh báo Super Admin khác |
| Exception Flow | E1. Tự gán/tự duyệt → 403 `ACC_SELF_ESCALATION_FORBIDDEN`; E2. Gán ngoài scope → 403 `ACC_SCOPE_VIOLATION`; E3. Làm số SUPER_ADMIN ACTIVE < 2 → 409 `ACC_MIN_SUPER_ADMIN`; E4. Yêu cầu quá 72h → EXPIRED |
| Validation | [validations.md §4](validations.md#4-phân-quyền--khóa-tài-khoản) |
| Permissions | PERM-ACC-021..025, PERM-ACC-031, PERM-ACC-032 |
| Màn hình | SCR-ACC-012, SCR-ACC-017 |
| API dự kiến | API-ACC-031, API-ACC-032, API-ACC-033, API-ACC-034, API-ACC-035, API-ACC-042, API-ACC-043 |
| Dependencies | MOD-02 EVT (thời gian suất diễn), mọi module (tiêu thụ effective permissions) |
| Priority | Phase 1 |
| Mở rộng (spec v2) | (1) **Phân quyền theo tài nguyên** (mục 1.5): assignment có thể thu hẹp trong scope bằng `resourceType` + `resourceIds[]` (ví dụ STAFF @ PERFORMANCE P chỉ ở cổng G1, G2; VENUE_MANAGER @ VENUE V chỉ với sơ đồ M) — module sở hữu tài nguyên kiểm tra qua `ScopeResolver` (BR-ACC-048). (2) Yêu cầu gán/thu hồi ADMIN, SUPER_ADMIN vẫn tạo `role_assignment_requests` nhưng **quyết định đi qua engine phê duyệt** (loại `ROLE_ASSIGNMENT`, FEAT-ACC-028); API-ACC-034/035 **Deprecated (ADR-014) → API-ACC-077**. (3) Cấu hình ánh xạ role → permission chuyển sang FEAT-ACC-025. US-ACC-034, TC-ACC-073 |
| Acceptance Criteria | AC-ACC-023, AC-ACC-024, AC-ACC-025, AC-ACC-035 |
| Implementation Status | 🔍 In Review (nhánh `feature/01-account-identity`, `e10ad6c`, Jest CI đạt 22/12/2026, chưa nghiệm thu); chưa kế thừa scope EVENT/VENUE (chờ bảng MOD-02/03); break-glass chưa gắn cờ vào từng audit |

## FEAT-ACC-015 — Khóa và mở khóa tài khoản

| Mục | Nội dung |
|---|---|
| Mô tả | Admin/Super Admin khóa tài khoản vi phạm (bot, gian lận, tranh chấp) với lý do; khóa thu hồi mọi phiên ngay; mở khóa có lý do; buộc đặt lại mật khẩu/2FA |
| Mục đích | Ngăn tài khoản gian lận tiếp tục giữ ghế/mua vé mà **không** làm mất vé hợp lệ đã mua |
| Actor | ROLE-09 Admin, ROLE-10 Super Admin |
| Điều kiện trước | Người thực hiện ≠ người bị khóa; Admin chỉ khóa user không giữ ADMIN/SUPER_ADMIN |
| Điều kiện sau | `users.status=LOCKED`, `lock_reason`, `locked_by`; mọi session/refresh REVOKED; outbox `identity.user.locked`; vé/đơn đã PAID giữ nguyên (INV-007) |
| Input | `reason` (10..500 ký tự), `reasonCode` (`FRAUD`, `BOT`, `ABUSE`, `SECURITY`, `USER_REQUEST`, `OTHER`), `supportCaseId?` |
| Output | `{userId, status, lockedAt}` |
| Business Rules | BR-ACC-025, BR-ACC-027, BR-ACC-028, BR-ACC-030 |
| Main Flow | 1. Admin tìm user (SCR-ACC-014, email che) → 2. Chi tiết (SCR-ACC-015) → 3. "Khóa", nhập lý do → 4. Transaction: update status + revoke sessions + outbox → 5. WebSocket của user bị ngắt |
| Alternative Flow | A1. Mở khóa → ACTIVE, outbox `identity.user.unlocked`. A2. Buộc đặt lại thông tin xác thực → `must_reset_password=true` và/hoặc xóa `mfa_factors`, revoke sessions |
| Exception Flow | E1. Tự khóa → 403 `ACC_SELF_ACTION_FORBIDDEN`; E2. Admin khóa Admin/Super Admin → 403 `ACC_INSUFFICIENT_AUTHORITY`; E3. Khóa SUPER_ADMIN làm còn < 2 → 409 `ACC_MIN_SUPER_ADMIN` |
| Validation | [validations.md §4](validations.md#4-phân-quyền--khóa-tài-khoản) |
| Permissions | PERM-ACC-026, PERM-ACC-027, PERM-ACC-028, PERM-ACC-029 |
| Màn hình | SCR-ACC-014, SCR-ACC-015 |
| API dự kiến | API-ACC-036, API-ACC-037, API-ACC-038, API-ACC-039 |
| Dependencies | MOD-04 BKG (hold đang có hết hạn tự nhiên), MOD-09 TKT (vé giữ nguyên) |
| Priority | Phase 1 |
| Mở rộng (spec v2) | **Danh sách, tìm kiếm và lọc tài khoản** (mục 1.6): API-ACC-036 bổ sung bộ lọc `role`, `organizationId`, `emailVerified`, `phoneVerified`, `hasOpenViolation`, `createdFrom/To`, `lastLoginFrom/To`, sắp xếp `createdAt|lastLoginAt`; tìm chính xác theo email/SĐT đầy đủ, tìm gần đúng theo họ tên (BR-ACC-058). Kết quả che PII (BR-ACC-030). Từ chi tiết user mở được hồ sơ vi phạm (FEAT-ACC-027). US-ACC-038, TC-ACC-074 |
| Acceptance Criteria | AC-ACC-026, AC-ACC-027, AC-ACC-036 |
| Implementation Status | 🔍 In Review (nhánh `feature/01-account-identity`, `e10ad6c`, Jest CI đạt 22/12/2026, chưa nghiệm thu) |

## FEAT-ACC-016 — Lịch sử hoạt động

| Mục | Nội dung |
|---|---|
| Mô tả | User xem nhật ký bảo mật của chính mình (đăng nhập, đổi mật khẩu, bật/tắt 2FA, thu hồi phiên, thay đổi role) trong 180 ngày; Admin tra cứu của user khác phục vụ hỗ trợ (PII che) |
| Mục đích | Minh bạch, giúp user và hỗ trợ viên phát hiện truy cập trái phép |
| Actor | Mọi user đã đăng nhập; ROLE-09 Admin, ROLE-10 Super Admin; ROLE-07 Operator (Conditional) |
| Điều kiện trước | Đã đăng nhập |
| Điều kiện sau | Không đổi dữ liệu (chỉ đọc); truy cập của Admin tới lịch sử người khác **cũng được audit** |
| Input | `cursor`, `limit` (≤ 50), `type?`, `from?`, `to?` |
| Output | `[{id, action, occurredAt, ipPrefix, deviceName, result}]` + `nextCursor` |
| Business Rules | BR-ACC-028, BR-ACC-030, BR-ACC-032 |
| Main Flow | 1. SCR-ACC-009 → 2. GET /me/activity → 3. Lọc theo loại |
| Alternative Flow | A1. Admin: SCR-ACC-015 tab "Hoạt động" → API-ACC-041 với `supportCaseId` bắt buộc |
| Exception Flow | E1. Khoảng thời gian > 180 ngày → 422 `ACC_RANGE_TOO_LARGE` |
| Validation | `limit` 1..50; `from ≤ to` |
| Permissions | PERM-ACC-012, PERM-ACC-030 |
| Màn hình | SCR-ACC-009, SCR-ACC-015 |
| API dự kiến | API-ACC-040, API-ACC-041 |
| Dependencies | Shared kernel `audit_logs` ([audit-logging.md](../../15-security/audit-logging.md)) |
| Priority | Phase 1 |
| Mở rộng (spec v2) | **Nhật ký hoạt động người dùng** (mục 1.6, V.5): là **bộ lọc** trên `audit_logs` của shared kernel (ghi qua `AuditService` ở mọi module, không chỉ ACC) theo `actorId`/`subjectUserId`. Admin xem toàn bộ hoạt động của một user (đặt chỗ, thanh toán, chuyển nhượng, thay đổi quyền…) tại SCR-ACC-032 — màn hình gọi API tra cứu audit của MOD-20 TTM (`GET /ttm/audit-trail`); xuất nhật ký cũng thuộc MOD-20. API-ACC-040/041 giữ phạm vi lịch sử bảo mật của ACC. BR-ACC-057, US-ACC-043, TC-ACC-075 |
| Acceptance Criteria | AC-ACC-028, AC-ACC-037 |
| Implementation Status | 🔍 In Review (nhánh `feature/01-account-identity`, `e10ad6c`, Jest CI đạt 22/12/2026, chưa nghiệm thu) |

---

# Feature bổ sung theo đặc tả v2

## FEAT-ACC-017 — Đăng nhập Google

| Mục | Nội dung |
|---|---|
| Mô tả | Đăng nhập/đăng ký bằng tài khoản Google theo OpenID Connect (Authorization Code + PKCE). Tích hợp IdP bên ngoài là **planned/sandbox**: môi trường dev/test dùng IdP giả lập (mock OIDC); dùng Google thật là quyết định mở (cần OAuth client, chính sách quyền riêng tư) |
| Mục đích | Giảm ma sát đăng ký ngay trước giờ mở bán; email do Google xác minh được coi là đã xác thực |
| Actor | ROLE-01 Guest; user đã có tài khoản (liên kết) |
| Điều kiện trước | Cấu hình `auth.google.enabled=true`; không bị rate limit |
| Điều kiện sau | `external_identities(provider=GOOGLE, subject)` liên kết với `users`; session + refresh token như FEAT-ACC-002; tài khoản mới: `users.status=ACTIVE` (email đã xác minh bởi IdP), outbox `identity.user.registered` |
| Input | Bắt đầu: `returnUrl`; callback: `code`, `state`; liên kết: `linkToken`, `password` |
| Output | Như API-ACC-004; hoặc `409 {linkRequired:true, linkToken}` khi email đã thuộc tài khoản có mật khẩu |
| Business Rules | BR-ACC-036, BR-ACC-007, BR-ACC-045 |
| Main Flow | 1. Guest bấm "Tiếp tục với Google" (SCR-ACC-002) → 2. API-ACC-046 tạo `state`, `nonce`, PKCE verifier (cookie ngắn hạn), chuyển hướng tới IdP → 3. IdP trả về SCR-ACC-022 với `code`, `state` → 4. API-ACC-047 đổi code lấy ID token, kiểm tra chữ ký, `aud`, `nonce`, `email_verified` → 5. Tìm `external_identities` theo `sub`: có → tạo phiên; chưa có và email chưa có chủ → tạo user ACTIVE + liên kết → 6. Trả token, về `returnUrl` |
| Alternative Flow | A1. Email Google trùng tài khoản đã có mật khẩu → 409 `ACC_OAUTH_LINK_REQUIRED` + `linkToken` (10 phút); user nhập mật khẩu tài khoản cũ (API-ACC-048) → liên kết rồi đăng nhập (EC-ACC-020). A2. User đã bật 2FA → vẫn qua bước TOTP như FEAT-ACC-002 A1 (Google không thay 2FA của V-TICKET). A3. Tài khoản tạo qua Google chưa có mật khẩu → đặt mật khẩu qua "Quên mật khẩu" |
| Exception Flow | E1. `state` không khớp/hết hạn → 400 `ACC_OAUTH_STATE_INVALID`; E2. `email_verified=false` → 403 `ACC_OAUTH_EMAIL_UNVERIFIED`; E3. IdP lỗi/timeout → 502 `ACC_OAUTH_PROVIDER_ERROR`, gợi ý đăng nhập email (EC-ACC-021); E4. User LOCKED → 423 `ACC_ACCOUNT_LOCKED` |
| Validation | [validations.md §5](validations.md#5-bổ-sung-spec-v2--otp-google-hồ-sơ-mở-rộng) |
| Permissions | PERM-ACC-034 `auth.oauth.login` |
| Màn hình | SCR-ACC-002, SCR-ACC-022 |
| API dự kiến | API-ACC-046, API-ACC-047, API-ACC-048 |
| Dependencies | IdP Google (bên ngoài, sandbox/mock), secret OAuth client (MOD-14) |
| Priority | Phase 1 |
| Acceptance Criteria | AC-ACC-038, AC-ACC-039 |
| Implementation Status | 🔍 In Review (nhánh `feature/01-account-identity`, `e10ad6c`, Jest CI đạt 22/12/2026, chưa nghiệm thu); IdP giả lập trong test; adapter Google thật chưa thử |

## FEAT-ACC-018 — Xác thực OTP

| Mục | Nội dung |
|---|---|
| Mô tả | Mã một lần 6 chữ số gửi qua **SMS mô phỏng** hoặc email (Notification Center MOD-14 chuyển phát) cho các mục đích: `PHONE_VERIFY` (xác minh SĐT), `LOGIN` (đăng nhập SĐT không mật khẩu), `STEP_UP` (xác nhận lại trước thao tác nhạy cảm: xóa tài khoản, chuyển quyền tổ chức, đăng nhập rủi ro cao), `SESSION_RESCUE` (đăng xuất phiên khác khi bị chặn bởi giới hạn phiên) |
| Mục đích | Đăng nhập bằng SĐT (mục 1.1), xác minh thông tin liên hệ (mục 1.2), thêm lớp xác nhận cho thao tác rủi ro |
| Actor | ROLE-01 Guest (`LOGIN`, `SESSION_RESCUE`); ROLE-02..10 (`PHONE_VERIFY`, `STEP_UP`) |
| Điều kiện trước | Đích (SĐT/email) hợp lệ; chưa vượt hạn mức gửi (BR-ACC-035) |
| Điều kiện sau | `otp_challenges` (mã băm, hạn 5 phút); khi xác minh đúng: `consumed_at`; `PHONE_VERIFY` → `users.phone_verified_at`; `LOGIN` → session; `STEP_UP` → `stepUpToken` (JWT nội bộ `aud=step_up`, 5 phút, gắn `sid` và mục đích) |
| Input | Gửi: `purpose`, `channel` (`SMS`\|`EMAIL`), `phone`/`email`; xác minh: `otpId`, `code` |
| Output | Gửi: `202 {otpId, expiresIn:300, resendAfter:60}` (với `LOGIN` luôn 202 — không lộ SĐT tồn tại); xác minh: theo mục đích |
| Business Rules | BR-ACC-034, BR-ACC-035, BR-ACC-007, BR-ACC-029 |
| Main Flow | 1. User nhập SĐT (SCR-ACC-002 tab "Số điện thoại" hoặc dialog SCR-ACC-006) → 2. API-ACC-044 tạo challenge, yêu cầu gửi qua Notification Center (category `SECURITY`, không bị tắt bởi tùy chọn thông báo) → 3. User nhập mã → 4. API-ACC-045 so khớp hằng thời gian, kiểm tra hạn và số lần thử → 5. Thực hiện hành động theo mục đích |
| Alternative Flow | A1. Gửi lại sau ≥ 60 giây → challenge mới, challenge cũ vô hiệu. A2. `LOGIN` với SĐT chưa xác minh/không tồn tại → vẫn 202, không gửi SMS. A3. SĐT đang là SĐT đã xác minh của tài khoản khác → xác minh mới thắng, tài khoản cũ mất cờ xác minh và nhận email thông báo (EC-ACC-030) |
| Exception Flow | E1. Sai mã → 401 `ACC_OTP_INVALID`; lần sai thứ 5 → challenge bị hủy, 429 `ACC_OTP_TOO_MANY_ATTEMPTS`; E2. Hết hạn → 410 `ACC_OTP_EXPIRED`; E3. Gửi lại quá sớm → 429 `ACC_OTP_RESEND_TOO_SOON`; E4. Kênh SMS mô phỏng lỗi → outbox retry, cho phép chọn email (EC-ACC-019) |
| Validation | [validations.md §5](validations.md#5-bổ-sung-spec-v2--otp-google-hồ-sơ-mở-rộng) |
| Permissions | PERM-ACC-033 `otp.send` |
| Màn hình | SCR-ACC-002, SCR-ACC-006, SCR-ACC-020 |
| API dự kiến | API-ACC-044, API-ACC-045 |
| Dependencies | Notification Center MOD-14 (kênh SMS mô phỏng, email) |
| Priority | Phase 1 |
| Acceptance Criteria | AC-ACC-040, AC-ACC-041 |
| Implementation Status | 🔍 In Review (nhánh `feature/01-account-identity`, `e10ad6c`, Jest CI đạt 22/12/2026, chưa nghiệm thu) |

## FEAT-ACC-019 — Sở thích sự kiện, vị trí ghế yêu thích, nhu cầu tiếp cận

| Mục | Nội dung |
|---|---|
| Mô tả | Hồ sơ cá nhân hóa trong `user_profiles`: thể loại sự kiện ưa thích (concert, thể thao, rạp chiếu, nhà hát, hội nghị, triển lãm…), tỉnh/thành và địa điểm ưa thích, khoảng giá mong muốn, **vị trí ghế yêu thích** (khu: gần sân khấu/giữa/cạnh/sau/ban công; ưu tiên ghế cạnh lối đi; số ghế liền nhau mặc định 1..6), **nhu cầu tiếp cận** (`WHEELCHAIR`, `LIMITED_MOBILITY`, `HEARING`, `VISION`, `COMPANION_SEAT`) |
| Mục đích | Đầu vào cho đề xuất ghế (MOD-06 SSA, MOD-18 REC), gợi ý sự kiện (MOD-11 AIM), ưu tiên ghế tiếp cận khi tái phân bổ (MOD-12 RCV) |
| Actor | Mọi user đã đăng nhập (ROLE-02..10) |
| Điều kiện trước | Đã đăng nhập; dữ liệu tiếp cận chỉ lưu khi `accessibilityConsent=true` (BR-ACC-039) |
| Điều kiện sau | `user_profiles` cập nhật, `version` tăng; outbox nội bộ `identity.profile.preferences_updated` (chỉ `userId`, không chứa dữ liệu tiếp cận) để REC/AIM làm mới cache |
| Input | `preferredCategories[]`, `preferredProvinces[]`, `preferredVenueIds[]`, `priceRange{minVnd,maxVnd}`, `seatPreference{zone, aisle, defaultPartySize}`, `accessibilityNeeds[]`, `accessibilityConsent`, `personalizationConsent` |
| Output | `200` hồ sơ cá nhân hóa + `ETag` |
| Business Rules | BR-ACC-039, BR-ACC-030 |
| Main Flow | 1. SCR-ACC-018 → 2. API-ACC-052 → 3. Chỉnh sửa, đọc giải thích mục đích sử dụng dữ liệu → 4. API-ACC-053 với `If-Match` |
| Alternative Flow | A1. Rút đồng ý tiếp cận → `accessibility_needs` bị xóa ngay, module allocation không còn nhận dữ liệu. A2. Rút đồng ý cá nhân hóa → sở thích vẫn lưu nhưng `IdentityQueryService` trả rỗng cho AIM/REC |
| Exception Flow | E1. Version lệch → 409 `ACC_VERSION_CONFLICT`; E2. `priceRange.minVnd > maxVnd` → 422 `ACC_VALIDATION_FAILED` |
| Validation | [validations.md §5](validations.md#5-bổ-sung-spec-v2--otp-google-hồ-sơ-mở-rộng) |
| Permissions | PERM-ACC-036 `profile_preference.manage.own` |
| Màn hình | SCR-ACC-018 |
| API dự kiến | API-ACC-052, API-ACC-053 |
| Dependencies | Đọc bởi MOD-06 SSA, MOD-18 REC, MOD-11 AIM, MOD-12 RCV qua `IdentityQueryService` (không đọc bảng trực tiếp) |
| Priority | Phase 1 (bên tiêu thụ có từ Phase 3–5) |
| Acceptance Criteria | AC-ACC-042 |
| Implementation Status | 🔍 In Review (nhánh `feature/01-account-identity`, `e10ad6c`, Jest CI đạt 22/12/2026, chưa nghiệm thu); tỉnh/venue chưa đối chiếu danh mục MOD-02 |

## FEAT-ACC-020 — Tùy chọn thông báo

| Mục | Nội dung |
|---|---|
| Mô tả | Ma trận bật/tắt theo **loại thông báo × kênh** trong `notification_preferences`. Loại (theo mục V.1 của đặc tả): `SALES_OPENING` (mở bán), `QUEUE_TURN` (đến lượt), `HOLD_EXPIRING` (sắp hết hạn giữ ghế), `PAYMENT` (thanh toán thành công), `TICKET` (phát hành vé), `EVENT_CHANGE` (thay đổi/hoãn/hủy sự kiện), `REFUND`, `TICKET_TRANSFER`, `PROMOTION`, `SECURITY`. Kênh: `IN_APP`, `EMAIL`, `SMS` (mô phỏng), `PUSH` |
| Mục đích | Người dùng kiểm soát kênh nhận; Notification Center MOD-14 tra tùy chọn trước khi gửi |
| Actor | Mọi user đã đăng nhập |
| Điều kiện trước | Kênh `SMS` chỉ bật được khi SĐT đã xác minh; `PUSH` khi thiết bị đã đăng ký push (MOD-14) |
| Điều kiện sau | `notification_preferences` cập nhật; outbox nội bộ `identity.notification_preferences.updated` để MOD-14 xóa cache |
| Input | `[{category, channel, enabled}]` |
| Output | Ma trận đầy đủ (ô chưa cấu hình lấy giá trị mặc định) |
| Business Rules | BR-ACC-040 |
| Main Flow | 1. SCR-ACC-019 → 2. API-ACC-054 → 3. Bật/tắt → 4. API-ACC-055 (thay toàn bộ ma trận, idempotent) |
| Alternative Flow | A1. "Tắt mọi khuyến mãi" một chạm → `PROMOTION` mọi kênh = false |
| Exception Flow | E1. Tắt hết kênh của loại bắt buộc (`SECURITY`, `PAYMENT`, `TICKET`, `EVENT_CHANGE`, `REFUND`, `TICKET_TRANSFER`) → 422 `ACC_NOTIFICATION_CHANNEL_REQUIRED` (`IN_APP` luôn bật); E2. Bật `SMS` khi SĐT chưa xác minh → 422 `ACC_PHONE_NOT_VERIFIED` |
| Validation | [validations.md §5](validations.md#5-bổ-sung-spec-v2--otp-google-hồ-sơ-mở-rộng) |
| Permissions | PERM-ACC-037 `notification_preference.manage.own` |
| Màn hình | SCR-ACC-019 |
| API dự kiến | API-ACC-054, API-ACC-055 |
| Dependencies | Notification Center MOD-14 đọc qua `IdentityQueryService.getNotificationPreferences` |
| Priority | Phase 1 |
| Acceptance Criteria | AC-ACC-043 |
| Implementation Status | 🔍 In Review (nhánh `feature/01-account-identity`, `e10ad6c`, Jest CI đạt 22/12/2026, chưa nghiệm thu) |

## FEAT-ACC-021 — Yêu cầu khóa hoặc xóa tài khoản

| Mục | Nội dung |
|---|---|
| Mô tả | (a) **Tự khóa** tài khoản (nghi bị chiếm, tạm ngưng sử dụng): hiệu lực ngay, mở lại bằng link email + mật khẩu/OTP. (b) **Yêu cầu xóa**: thời gian chờ 14 ngày (`PENDING_DELETION`), hủy được; hết hạn → ẩn danh hóa PII (`DELETED`), phát `identity.user.deleted`; dữ liệu tài chính/vé được giữ ở dạng ẩn danh theo [data-lifecycle §3](../../09-database/data-lifecycle.md#3-ẩn-danh-hóa-pii) |
| Mục đích | Quyền kiểm soát dữ liệu cá nhân; giảm thiệt hại khi bị chiếm tài khoản |
| Actor | Mọi user đã đăng nhập (ROLE-02..10) |
| Điều kiện trước | Xác nhận lại bằng mật khẩu hoặc `stepUpToken` (OTP); xóa: không có điều kiện chặn (BR-ACC-042) |
| Điều kiện sau | (a) `users.status=LOCKED`, `lock_reason_code=USER_REQUEST`, `locked_by`=chính user, mọi phiên REVOKED, outbox `identity.user.locked`. (b) `account_closure_requests` PENDING, `users.status=PENDING_DELETION`, phiên khác REVOKED; khi hoàn tất: `DELETED`, PII ẩn danh, outbox `identity.user.deleted` |
| Input | `type` (`LOCK`\|`DELETE`), `reason?`, `password` hoặc `stepUpToken` |
| Output | `202 {requestId, type, scheduledAt?}` |
| Business Rules | BR-ACC-041, BR-ACC-042, BR-ACC-027, BR-ACC-020 |
| Main Flow | **Xóa:** 1. SCR-ACC-020 → 2. Kiểm tra điều kiện chặn qua service interface: vé `ISSUED`/`LOCKED` của suất chưa diễn ra (MOD-09), listing bán lại đang mở (MOD-10), hoàn tiền đang xử lý hoặc số dư ví > 0 (MOD-08), là chủ sở hữu/Organizer cuối của tổ chức ACTIVE, đang giữ role nền tảng → 3. Không có → tạo yêu cầu, gửi email xác nhận kèm link hủy → 4. Job sau 14 ngày kiểm tra lại điều kiện chặn → ẩn danh hóa trong 1 transaction + outbox |
| Alternative Flow | A1. Hủy yêu cầu trong 14 ngày (API-ACC-057 hoặc đăng nhập rồi bấm "Giữ tài khoản") → `ACTIVE`. A2. Tự khóa → mở lại qua SCR-ACC-021 (token `ACCOUNT_REACTIVATE` 24h + mật khẩu hoặc OTP email) → `ACTIVE` (EC-ACC-023). A3. Điều kiện chặn phát sinh trong thời gian chờ (ví dụ được tặng vé) → job hoãn và thông báo |
| Exception Flow | E1. Có điều kiện chặn → 409 `ACC_ACCOUNT_DELETION_BLOCKED` kèm `blockers[]` (EC-ACC-022); E2. Đã có yêu cầu PENDING → 409 `ACC_ACCOUNT_REQUEST_EXISTS`; E3. Thiếu xác nhận lại → 403 `ACC_STEP_UP_REQUIRED` |
| Validation | [validations.md §5](validations.md#5-bổ-sung-spec-v2--otp-google-hồ-sơ-mở-rộng) |
| Permissions | PERM-ACC-038 `account.close.own` |
| Màn hình | SCR-ACC-020, SCR-ACC-021 |
| API dự kiến | API-ACC-056, API-ACC-057, API-ACC-058 |
| Dependencies | MOD-08 PAY, MOD-09 TKT, MOD-10 RSL (kiểm tra điều kiện chặn — có từ Phase 2/4; ở Phase 1 các kiểm tra này chưa có dữ liệu); tiêu thụ `identity.user.deleted`: MOD-18 REC, MOD-11 AIM, Notification Center MOD-14 |
| Priority | Phase 1 |
| Acceptance Criteria | AC-ACC-044, AC-ACC-045 |
| Implementation Status | 🔍 In Review (nhánh `feature/01-account-identity`, `e10ad6c`, Jest CI đạt 22/12/2026, chưa nghiệm thu); điều kiện chặn xóa từ MOD-08/09/10 còn stub |

## FEAT-ACC-022 — Lịch sử đăng nhập

| Mục | Nội dung |
|---|---|
| Mô tả | Mọi lần thử đăng nhập (mật khẩu, SĐT + OTP, Google, bước 2FA, thử thách rủi ro) được ghi vào `login_history`: thời điểm, phương thức, kết quả, lý do thất bại, thiết bị, IP rút gọn (/24 IPv4, /48 IPv6), quốc gia ước lượng, mức rủi ro. User xem 180 ngày gần nhất; Admin xem để hỗ trợ (cần `supportCaseId`) |
| Mục đích | Người dùng nhận ra đăng nhập lạ; dữ liệu đầu vào cho cảnh báo bất thường (FEAT-ACC-023) |
| Actor | Mọi user đã đăng nhập; ROLE-09 Admin, ROLE-10 Super Admin; ROLE-07 Operator (Conditional) |
| Điều kiện trước | Đã đăng nhập |
| Điều kiện sau | Chỉ đọc; Admin/Operator xem lịch sử người khác được ghi audit |
| Input | `cursor`, `limit ≤ 50`, `result?`, `from?`, `to?` |
| Output | `[{id, occurredAt, method, result, deviceName, ipPrefix, country, riskLevel, userConfirmation}]` |
| Business Rules | BR-ACC-043, BR-ACC-030 |
| Main Flow | 1. SCR-ACC-008 tab "Lịch sử đăng nhập" → 2. API-ACC-059 → 3. Bấm "Không phải tôi" trên dòng nghi ngờ → API-ACC-061 (FEAT-ACC-023) |
| Alternative Flow | A1. Admin: SCR-ACC-015 tab "Đăng nhập" → API-ACC-060 với `supportCaseId` |
| Exception Flow | E1. Khoảng thời gian > 180 ngày → 422 `ACC_RANGE_TOO_LARGE` |
| Validation | Như FEAT-ACC-016 ([validations.md §4](validations.md#4-phân-quyền--khóa-tài-khoản)) |
| Permissions | PERM-ACC-039 `login_history.read.own`, PERM-ACC-040 `login_history.read.platform` |
| Màn hình | SCR-ACC-008, SCR-ACC-015 |
| API dự kiến | API-ACC-059, API-ACC-060 |
| Dependencies | FEAT-ACC-002, FEAT-ACC-017, FEAT-ACC-018 (nguồn ghi) |
| Priority | Phase 1 |
| Acceptance Criteria | AC-ACC-046 |
| Implementation Status | 🔍 In Review (nhánh `feature/01-account-identity`, `e10ad6c`, Jest CI đạt 22/12/2026, chưa nghiệm thu) |

## FEAT-ACC-023 — Cảnh báo đăng nhập bất thường

| Mục | Nội dung |
|---|---|
| Mô tả | Mỗi lần đăng nhập đúng credential được chấm rủi ro bằng **luật** (Phase 1 không dùng ML): thiết bị mới (BR-ACC-016), quốc gia khác với 30 ngày gần nhất, "di chuyển bất khả" (hai lần đăng nhập cách xa về địa lý trong thời gian ngắn), ≥ 3 lần sai mật khẩu trong 15 phút trước khi thành công, IP nằm trong danh sách chặn do Operator cấu hình. `MEDIUM` → cảnh báo; `HIGH` → bắt buộc OTP email (`STEP_UP`) trước khi cấp phiên + cảnh báo |
| Mục đích | Phát hiện chiếm tài khoản trước khi kẻ gian chuyển nhượng/bán lại vé của nạn nhân |
| Actor | Hệ thống (tự động); user (phản hồi "Đây là tôi"/"Không phải tôi") |
| Điều kiện trước | Có `login_history` của user |
| Điều kiện sau | `login_history.risk_level`, `risk_signals[]`; với `MEDIUM`/`HIGH`: outbox **`identity.session.suspicious_login_detected`** `{userId, loginHistoryId, sessionId?, riskLevel, signals[]}` → Notification Center MOD-14 gửi in-app + email (category `SECURITY`); "Không phải tôi" → session REVOKED (`USER_REVOKED`), gợi ý đổi mật khẩu |
| Input | Tín hiệu của request đăng nhập; phản hồi `{result: CONFIRMED\|DENIED}` |
| Output | Phản hồi đăng nhập bình thường, hoặc `200 {challengeRequired:true, otpId}` với `HIGH` |
| Business Rules | BR-ACC-044, BR-ACC-016 |
| Main Flow | 1. Đăng nhập đúng credential → 2. `LoginRiskEvaluator` tính mức → 3. `LOW`: cấp phiên. `MEDIUM`: cấp phiên + outbox event. `HIGH`: tạo OTP `STEP_UP` tới email → user nhập mã → cấp phiên + outbox event |
| Alternative Flow | A1. "Đây là tôi" → `user_confirmation=CONFIRMED`, thiết bị/quốc gia được ghi nhận là quen thuộc (giảm cảnh báo lặp — EC-ACC-029). A2. "Không phải tôi" → thu hồi phiên đó, chuyển SCR-ACC-007 đổi mật khẩu |
| Exception Flow | E1. OTP thử thách sai 5 lần → không cấp phiên, `login_history.result=CHALLENGE_FAILED`, tính vào khóa tạm BR-ACC-006; E2. Tra quốc gia theo IP không khả dụng → bỏ tín hiệu địa lý, ghi metric (không chặn đăng nhập) |
| Validation | `result` ∈ {CONFIRMED, DENIED}; chỉ phản hồi được dòng `login_history` của chính mình trong 30 ngày |
| Permissions | PERM-ACC-010 `session.manage.own` (phản hồi cảnh báo) |
| Màn hình | SCR-ACC-002 (bước thử thách), SCR-ACC-008 |
| API dự kiến | API-ACC-004 (chấm rủi ro), API-ACC-045 (OTP thử thách), API-ACC-061 |
| Dependencies | Notification Center MOD-14; MOD-16 FAE và MOD-11 AIM có thể tiêu thụ event (Phase 4/5) |
| Priority | Phase 1 |
| Acceptance Criteria | AC-ACC-047 |
| Implementation Status | 🔍 In Review (nhánh `feature/01-account-identity`, `e10ad6c`, Jest CI đạt 22/12/2026, chưa nghiệm thu) |

## FEAT-ACC-024 — Chuyển quyền quản lý tổ chức

| Mục | Nội dung |
|---|---|
| Mô tả | Chủ sở hữu tổ chức (`organizations.owner_user_id`) chuyển quyền sở hữu cho một Organizer khác của cùng tổ chức; người nhận phải chấp nhận trong 72 giờ |
| Mục đích | Bàn giao khi nhân sự nghỉ việc mà không mất quyền kiểm soát tổ chức, sự kiện, doanh thu |
| Actor | ROLE-03 Organizer là chủ sở hữu (khởi tạo); ROLE-03 Organizer được chọn (chấp nhận) |
| Điều kiện trước | Tổ chức ACTIVE; người nhận là member ACTIVE có ORGANIZER scope tổ chức, tài khoản ACTIVE, đã bật 2FA; người khởi tạo xác nhận bằng `stepUpToken`; không có yêu cầu PENDING khác |
| Điều kiện sau | `organization_ownership_transfers` ACCEPTED; `owner_user_id` = người nhận; người chuyển vẫn là Organizer (có thể tự rời sau); outbox nội bộ `identity.organization.ownership_transferred`; audit |
| Input | `toUserId`, `stepUpToken`, `message?`; phản hồi: `decision` (`ACCEPT`\|`DECLINE`) |
| Output | `{transferId, status, expiresAt}` |
| Business Rules | BR-ACC-046, BR-ACC-020 |
| Main Flow | 1. SCR-ACC-011 "Chuyển quyền quản lý" → 2. Chọn Organizer, xác nhận OTP → 3. API-ACC-063 → 4. Người nhận được thông báo, mở SCR-ACC-023 → 5. API-ACC-064 `ACCEPT` → 6. Đổi chủ sở hữu trong 1 transaction (khóa dòng `organizations`) |
| Alternative Flow | A1. Người nhận từ chối → DECLINED. A2. Chủ sở hữu hủy trước khi chấp nhận (API-ACC-065) → CANCELLED. A3. Quá 72h → EXPIRED (job) |
| Exception Flow | E1. Người nhận không phải Organizer ACTIVE của tổ chức → 422 `ACC_TRANSFER_TARGET_INVALID`; E2. Đã có yêu cầu PENDING → 409 `ACC_TRANSFER_PENDING_EXISTS`; E3. Người nhận bị khóa/rời tổ chức trước khi chấp nhận → yêu cầu tự CANCELLED (EC-ACC-024); E4. Tổ chức SUSPENDED → 409 `ACC_INVALID_STATE_TRANSITION` |
| Validation | [validations.md §6](validations.md#6-bổ-sung-spec-v2--tổ-chức-quyền-vi-phạm-phê-duyệt) |
| Permissions | PERM-ACC-042 `organization.transfer_ownership.organization`, PERM-ACC-043 `organization.ownership.accept.own` |
| Màn hình | SCR-ACC-011, SCR-ACC-023 |
| API dự kiến | API-ACC-063, API-ACC-064, API-ACC-065 |
| Dependencies | FEAT-ACC-018 (step-up OTP), Notification Center MOD-14 |
| Priority | Phase 1 |
| Acceptance Criteria | AC-ACC-048 |
| Implementation Status | 🔍 In Review (nhánh `feature/01-account-identity`, `e10ad6c`, Jest CI đạt 22/12/2026, chưa nghiệm thu); chưa kiểm 2FA người nhận (MFA ngoài phạm vi) |

## FEAT-ACC-025 — Quản lý role & permission

| Mục | Nội dung |
|---|---|
| Mô tả | (a) Danh mục **10 role cố định** (mô tả, scope cho phép, giới hạn phiên) và **danh mục permission** (seed từ `roles-permissions.md` của 20 module: `PERM-<CODE>-NNN`, code, module sở hữu). (b) Thay đổi ánh xạ role → permission bằng **yêu cầu thay đổi** (`role_permission_changes`) do một Super Admin khác phê duyệt qua engine (loại `ROLE_PERMISSION_CHANGE`). (c) Cấu hình giới hạn phiên theo role (phần mở rộng của FEAT-ACC-009) |
| Mục đích | "Quản lý role", "Quản lý permission" (mục 1.5) mà vẫn giữ least privilege và two-person rule; không sửa trực tiếp DB |
| Actor | ROLE-10 Super Admin (thay đổi); ROLE-03 Organizer, ROLE-07 Operator, ROLE-09 Admin (xem danh mục) |
| Điều kiện trước | Không tạo/xóa role; không gỡ permission khiến một quy tắc SoD không còn người thực hiện (ví dụ gỡ `approval.decide` khỏi mọi role được policy giao duyệt hoàn tiền) |
| Điều kiện sau | Khi APPROVED: `role_permissions` cập nhật, `role_permission_changes.status=APPLIED`, cache quyền toàn hệ thống bị xóa (outbox nội bộ `identity.role_permission.changed`), audit |
| Input | `roleCode`, `add[]`, `remove[]` (permission code), `reason` |
| Output | Danh mục role/permission; `202 {changeId, approvalRequestId}` |
| Business Rules | BR-ACC-049, BR-ACC-053, BR-ACC-022 |
| Main Flow | 1. SA-A mở SCR-ACC-024 → 2. Chọn role, thêm/bớt permission, nhập lý do → 3. API-ACC-069 tạo change + approval request → 4. SA-B duyệt trong `/admin/approvals` → 5. Áp dụng trong 1 transaction |
| Alternative Flow | A1. SA-B từ chối (lý do) → change REJECTED. A2. Hết hạn 72h → EXPIRED |
| Exception Flow | E1. Permission code không tồn tại → 422 `ACC_VALIDATION_FAILED`; E2. Gỡ permission bắt buộc cho SoD → 409 `ACC_PERMISSION_REQUIRED_BY_SOD`; E3. SA-A tự duyệt → 403 `ACC_APPROVAL_SELF_DECISION` |
| Validation | [validations.md §6](validations.md#6-bổ-sung-spec-v2--tổ-chức-quyền-vi-phạm-phê-duyệt) |
| Permissions | PERM-ACC-045 `role.read`, PERM-ACC-032 `role.configure` (Approval Required), PERM-ACC-041 `session_policy.configure` |
| Màn hình | SCR-ACC-024, SCR-ACC-017 |
| API dự kiến | API-ACC-067, API-ACC-068, API-ACC-069, API-ACC-062 |
| Dependencies | FEAT-ACC-028 (engine phê duyệt); mọi module (danh mục permission) |
| Priority | Phase 1 |
| Acceptance Criteria | AC-ACC-049 |
| Implementation Status | 🔍 In Review (nhánh `feature/01-account-identity`, `e10ad6c`, Jest CI đạt 22/12/2026, chưa nghiệm thu) |

## FEAT-ACC-026 — Lịch sử thay đổi quyền

| Mục | Nội dung |
|---|---|
| Mô tả | Dòng thời gian thay đổi quyền: gán/thu hồi/hết hạn/tạm ngưng assignment (ai, cho ai, role@scope, ràng buộc tài nguyên, lý do, yêu cầu phê duyệt liên quan), thay đổi ánh xạ role → permission, break-glass. Organizer xem trong tổ chức; Admin/Super Admin xem toàn nền tảng |
| Mục đích | Trả lời "vì sao người này có quyền X lúc T" khi điều tra sự cố/tranh chấp (kết hợp MOD-20 TTM) |
| Actor | ROLE-03 Organizer (scope tổ chức), ROLE-09 Admin, ROLE-10 Super Admin |
| Điều kiện trước | Đã đăng nhập, có permission tương ứng |
| Điều kiện sau | Chỉ đọc; truy vấn của Admin/Super Admin được audit |
| Input | `organizationId?`, `userId?`, `roleCode?`, `from`, `to` (≤ 366 ngày), `cursor`, `limit ≤ 50` |
| Output | `[{occurredAt, changeType, actorId, targetUserId, role, scopeType, scopeId, resourceConstraint, reason, approvalRequestId}]` |
| Business Rules | BR-ACC-050, BR-ACC-030 |
| Main Flow | 1. SCR-ACC-012 tab "Lịch sử phân quyền" (Organizer) hoặc SCR-ACC-025 (Admin) → 2. API-ACC-070 → 3. Lọc theo người/role |
| Alternative Flow | A1. Mở yêu cầu phê duyệt liên quan (FEAT-ACC-029) |
| Exception Flow | E1. Organizer lọc `organizationId` của tổ chức khác → 404 `ACC_NOT_FOUND`; E2. Khoảng > 366 ngày → 422 `ACC_RANGE_TOO_LARGE` |
| Validation | [validations.md §6](validations.md#6-bổ-sung-spec-v2--tổ-chức-quyền-vi-phạm-phê-duyệt) |
| Permissions | PERM-ACC-046 `permission_history.read.organization`, PERM-ACC-047 `permission_history.read.platform` |
| Màn hình | SCR-ACC-012, SCR-ACC-025 |
| API dự kiến | API-ACC-070 |
| Dependencies | FEAT-ACC-014, FEAT-ACC-025 (nguồn dữ liệu) |
| Priority | Phase 1 |
| Acceptance Criteria | AC-ACC-050 |
| Implementation Status | 🔍 In Review (nhánh `feature/01-account-identity`, `e10ad6c`, Jest CI đạt 22/12/2026, chưa nghiệm thu) |

## FEAT-ACC-027 — Quản lý tài khoản vi phạm

| Mục | Nội dung |
|---|---|
| Mô tả | Hồ sơ vi phạm (`account_violations`) gắn với user: nguồn (`MANUAL_REPORT`, `FAE_RISK` từ `access.risk.flagged`, `AIM_ANOMALY` từ `ml.anomaly.detected`, `SUPPORT_CASE`), loại (`BOT`, `SCALPING`, `FRAUD`, `ABUSE`, `ACCOUNT_SHARING`, `OTHER`), mức độ, bằng chứng (tham chiếu), người xử lý. Xử lý: `DISMISS`, `WARN` (cảnh báo qua Notification Center), `LOCK` (gọi FEAT-ACC-015). Hạn chế mua vé theo chính sách thuộc MOD-16 FAE |
| Mục đích | Tập trung xử lý bot giữ ghế, đầu cơ vé, gian lận thanh toán thay vì khóa rời rạc |
| Actor | ROLE-09 Admin, ROLE-10 Super Admin (xử lý); ROLE-07 Operator, ROLE-03 Organizer (báo cáo — Organizer chỉ với khách liên quan sự kiện của tổ chức) |
| Điều kiện trước | User mục tiêu tồn tại; người xử lý ≠ người báo cáo |
| Điều kiện sau | Violation `OPEN` → `ACTIONED`/`DISMISSED`; `LOCK` → `users.status=LOCKED` (`reasonCode` suy từ loại vi phạm); outbox nội bộ `identity.violation.resolved`; audit |
| Input | Báo cáo: `userId`, `category`, `description`, `evidenceRefs[]`, `eventId?`; xử lý: `action`, `reason`, `supportCaseId?` |
| Output | Danh sách/chi tiết vi phạm (PII che) |
| Business Rules | BR-ACC-051, BR-ACC-027, BR-ACC-030 |
| Main Flow | 1. Vi phạm được tạo (báo cáo tay qua API-ACC-072 hoặc consumer event) → 2. Admin mở SCR-ACC-026, lọc `OPEN` theo mức độ → 3. Xem bằng chứng, lịch sử đăng nhập, vi phạm trước → 4. API-ACC-073 chọn hành động |
| Alternative Flow | A1. Nhiều tín hiệu cùng user, cùng nguồn trong 24h → gộp vào một violation (tăng `signal_count`, EC-ACC-031). A2. User đã LOCKED → chỉ `DISMISS` hoặc ghi chú |
| Exception Flow | E1. Violation đã xử lý → 409 `ACC_VIOLATION_ALREADY_RESOLVED`; E2. Người xử lý = người báo cáo → 403 `ACC_SELF_ACTION_FORBIDDEN`; E3. `LOCK` vượt thẩm quyền khóa (Admin khóa Admin) → 403 `ACC_INSUFFICIENT_AUTHORITY` |
| Validation | [validations.md §6](validations.md#6-bổ-sung-spec-v2--tổ-chức-quyền-vi-phạm-phê-duyệt) |
| Permissions | PERM-ACC-048 `violation.read.platform`, PERM-ACC-049 `violation.report`, PERM-ACC-050 `violation.resolve.platform` |
| Màn hình | SCR-ACC-026, SCR-ACC-015 |
| API dự kiến | API-ACC-071, API-ACC-072, API-ACC-073 |
| Dependencies | MOD-16 FAE (`access.risk.flagged`), MOD-11 AIM (`ml.anomaly.detected`), Customer Support MOD-09 (`supportCaseId`), Notification Center MOD-14; WF26 ([WF-GEN-026](../../07-workflows/wf26-anomaly-detection.md)) |
| Priority | Phase 1 (nguồn tự động có khi MOD-16 ở Phase 4, MOD-11 ở Phase 5) |
| Acceptance Criteria | AC-ACC-051 |
| Implementation Status | 🔍 In Review (nhánh `feature/01-account-identity`, `e10ad6c`, Jest CI đạt 22/12/2026, chưa nghiệm thu); tín hiệu FAE/AIM gán loại OTHER, mức MEDIUM cho báo cáo tay; WARN mới gửi email |

## FEAT-ACC-028 — Engine phê duyệt chung (Approval Workflow)

| Mục | Nội dung |
|---|---|
| Mô tả | Dịch vụ phê duyệt dùng chung cho mọi module (đặc tả mục V.4): `approval_policies` (loại đối tượng → số cấp 1/2, permission người duyệt từng cấp, ngưỡng tiền chuyển sang 2 cấp, hạn), `approval_requests` (`subject_type`/`subject_id`, `requested_by`, snapshot tóm tắt, `level_count`, `current_level`, trạng thái `PENDING`/`APPROVED`/`REJECTED`/`CANCELLED`/`EXPIRED`), `approval_steps` (mỗi cấp một bước: người duyệt, quyết định, lý do). Module sở hữu đối tượng tạo yêu cầu, giữ trạng thái `PENDING_APPROVAL` (hoặc tương đương) của mình và phản ứng với `identity.approval.approved`/`rejected`. Danh sách `subject_type` chuẩn (registry D9, module sở hữu xem BR-ACC-052): `ORGANIZATION_VERIFICATION`, `ROLE_ASSIGNMENT`, `ROLE_PERMISSION_CHANGE`, `EVENT_REVIEW`, `EVENT_CANCELLATION`, `PROMOTION_BUDGET`, `SEAT_MAP_CHANGE`, `INVITATION_ISSUANCE`, `PRICE_TABLE`, `PRICING_POLICY`, `REFUND`, `REFUND_BATCH`, `SETTLEMENT`, `CHECKIN_EXCEPTION`, `RESALE_DISPUTE_REFUND`, `ML_MODEL_VERSION`, `RECOVERY_PLAN`, `LAB_RUN`, `RECOMMENDATION_PRESET`, `TWIN_CONFIG_PROMOTION`, `TTM_COMPENSATION` |
| Mục đích | Một cơ chế phê duyệt thống nhất, có SoD và lịch sử, thay cho bảng phê duyệt riêng từng module (ví dụ `plan_approvals` của MOD-12) |
| Actor | Module nghiệp vụ (qua `ApprovalService` in-process hoặc API-ACC-074); người yêu cầu (Organizer, Venue Manager, Accountant, Operator, Admin, Super Admin tùy loại) |
| Điều kiện trước | Có policy ACTIVE cho `subject_type`; module sở hữu đã đăng ký `ApprovalSubjectPort` (kiểm tra người yêu cầu có quyền, đối tượng ở trạng thái cho phép, trả snapshot `{title, organizationId?, eventId?, amountVnd?, itemCount?, subjectVersion}`); chưa có request `PENDING` cho cùng đối tượng |
| Điều kiện sau | `approval_requests` PENDING + `approval_steps` (cấp 1 PENDING); outbox **`identity.approval.requested`**; khi quyết định cuối: **`identity.approval.approved`** hoặc **`identity.approval.rejected`**; hết hạn/hủy: `identity.approval.expired`/`identity.approval.cancelled` (event nội bộ module, module sở hữu đối tượng tiêu thụ) |
| Input | `subjectType`, `subjectId`, `reason`; header `Idempotency-Key` |
| Output | `201 {approvalRequestId, status:"PENDING", levelCount, expiresAt}` |
| Business Rules | BR-ACC-052, BR-ACC-053, BR-ACC-054, BR-ACC-055, BR-ACC-056 |
| Main Flow | 1. Module (ví dụ MOD-08 khi Accountant tạo đợt hoàn tiền hàng loạt) gọi `ApprovalService.requestApproval` trong transaction đưa đối tượng sang `PENDING_APPROVAL` → 2. Engine tra policy (2 cấp nếu loại luôn 2 cấp hoặc `amountVnd ≥ two_level_threshold_vnd`) → 3. Ghi request + step + outbox → 4. Notification Center báo người có quyền duyệt cấp 1 trong scope |
| Alternative Flow | A1. Gọi lại cùng `Idempotency-Key` hoặc cùng `(subjectType, subjectId, subjectVersion)` → trả request đã có. A2. Đối tượng thay đổi sau khi gửi duyệt (`subjectVersion` mới) → module sở hữu gọi hủy, request `CANCELLED` (EC-ACC-026) |
| Exception Flow | E1. Không có policy → 422 `ACC_APPROVAL_POLICY_NOT_FOUND`; E2. Đối tượng không ở trạng thái gửi duyệt → 409 `ACC_APPROVAL_SUBJECT_INVALID_STATE`; E3. Đã có request PENDING → 409 `ACC_APPROVAL_ALREADY_PENDING` |
| Validation | [validations.md §6](validations.md#6-bổ-sung-spec-v2--tổ-chức-quyền-vi-phạm-phê-duyệt) |
| Permissions | PERM-ACC-053 `approval.request`, PERM-ACC-055 `approval_policy.read`, PERM-ACC-056 `approval_policy.configure` |
| Màn hình | SCR-ACC-031 (cấu hình policy); hộp phê duyệt: FEAT-ACC-029 |
| API dự kiến | API-ACC-074, API-ACC-079, API-ACC-080 (+ interface in-process `ApprovalService`) |
| Dependencies | Module tạo yêu cầu: MOD-01 (tổ chức, role đặc quyền, role-permission), MOD-02 (sự kiện), MOD-03 (đổi sơ đồ sau mở bán), MOD-07 (chính sách giá), MOD-08 (hoàn tiền hàng loạt, thanh quyết toán), MOD-12 (phương án phục hồi, nâng hạng miễn phí); các loại khác (ví dụ đẩy cấu hình twin MOD-19, giao dịch bù trừ MOD-20) do module đó đăng ký policy; Notification Center MOD-14 |
| Priority | Phase 1 |
| Acceptance Criteria | AC-ACC-052, AC-ACC-053, AC-ACC-056 |
| Implementation Status | 🔍 In Review (nhánh `feature/01-account-identity`, `e10ad6c`, Jest CI đạt 22/12/2026, chưa nghiệm thu); chưa có module thật đăng ký `ApprovalSubjectPort`; test dùng đối tượng giả lập |

## FEAT-ACC-029 — Hộp phê duyệt theo portal & lịch sử phê duyệt

| Mục | Nội dung |
|---|---|
| Mô tả | Hộp phê duyệt ở 4 portal: Admin Portal `/admin/approvals` (tổ chức, sự kiện, role đặc quyền, role-permission), Finance Portal `/finance/approvals` (hoàn tiền hàng loạt, thanh quyết toán, phần tài chính của phục hồi), Organizer Portal `/organizer/approvals` (chính sách giá, đổi sơ đồ sau mở bán, phương án phục hồi, nâng hạng miễn phí của sự kiện mình), Operations Center `/ops/approvals` (bước do policy giao cho Operator). Mỗi request hiển thị snapshot, các bước, người yêu cầu, hạn; quyết định duyệt/từ chối (lý do bắt buộc khi từ chối); người yêu cầu theo dõi "Yêu cầu của tôi" và hủy khi còn PENDING |
| Mục đích | "Lưu lý do từ chối", "Quản lý lịch sử phê duyệt" (mục V.4), "Quản lý yêu cầu xác minh" (mục 1.6) |
| Actor | ROLE-03 Organizer, ROLE-06 Accountant, ROLE-07 Operator, ROLE-09 Admin, ROLE-10 Super Admin (người duyệt theo policy); người yêu cầu |
| Điều kiện trước | Người duyệt có permission của bước hiện tại trong scope của đối tượng; ≠ người yêu cầu; chưa duyệt bước khác của cùng request |
| Điều kiện sau | Bước `APPROVED`/`REJECTED`; còn cấp 2 → `current_level=2`, outbox nội bộ `identity.approval.step_approved`; quyết định cuối → outbox `identity.approval.approved`/`rejected`; lịch sử bất biến |
| Input | `decision` (`APPROVE`\|`REJECT`), `reason` (bắt buộc khi REJECT, 10..1000 ký tự), `stepUpToken` (khi policy yêu cầu, ví dụ `ROLE_ASSIGNMENT`) |
| Output | `200 {status, currentLevel, steps[]}` |
| Business Rules | BR-ACC-053, BR-ACC-054, BR-ACC-055, BR-ACC-022 |
| Main Flow | 1. Người duyệt mở hộp phê duyệt portal (SCR-ACC-027..030), badge số chờ cập nhật qua WebSocket `approval.inbox_updated` → 2. API-ACC-075 lọc `view=TO_DECIDE` → 3. Mở chi tiết API-ACC-076 → 4. API-ACC-077 ra quyết định (khóa dòng request) |
| Alternative Flow | A1. Người yêu cầu hủy (API-ACC-078) → CANCELLED, outbox `identity.approval.cancelled`. A2. Lịch sử: lọc `status ∈ {APPROVED, REJECTED, CANCELLED, EXPIRED}`, theo loại, theo khoảng thời gian; tra cứu/xuất audit toàn hệ thống ở MOD-20 |
| Exception Flow | E1. Người duyệt = người yêu cầu → 403 `ACC_APPROVAL_SELF_DECISION`; E2. Đã duyệt cấp 1 rồi duyệt tiếp cấp 2 → 403 `ACC_APPROVAL_DUPLICATE_APPROVER` (EC-ACC-027); E3. Thiếu quyền bước hiện tại → 403 `ACC_APPROVAL_LEVEL_NOT_AUTHORIZED`; E4. Request không còn PENDING (người khác vừa quyết định) → 409 `ACC_APPROVAL_NOT_PENDING` (EC-ACC-025); E5. Quá hạn → 410 `ACC_APPROVAL_EXPIRED`; E6. Từ chối thiếu lý do → 422 `ACC_VALIDATION_FAILED` |
| Validation | [validations.md §6](validations.md#6-bổ-sung-spec-v2--tổ-chức-quyền-vi-phạm-phê-duyệt) |
| Permissions | PERM-ACC-051 `approval.read`, PERM-ACC-052 `approval.decide`, PERM-ACC-054 `approval.cancel.own` |
| Màn hình | SCR-ACC-027, SCR-ACC-028, SCR-ACC-029, SCR-ACC-030 |
| API dự kiến | API-ACC-075, API-ACC-076, API-ACC-077, API-ACC-078 |
| Dependencies | FEAT-ACC-028; ScopeResolver của module sở hữu đối tượng (xác định Organizer/Accountant đúng scope); WebSocket gateway |
| Priority | Phase 1 |
| Acceptance Criteria | AC-ACC-054, AC-ACC-055 |
| Implementation Status | 🔍 In Review (nhánh `feature/01-account-identity`, `e10ad6c`, Jest CI đạt 22/12/2026, chưa nghiệm thu) |

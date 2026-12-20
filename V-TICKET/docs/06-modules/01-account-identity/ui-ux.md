# UI/UX Specification — MOD-01 ACC

> 32 màn hình dự kiến (**⬜ Planned**, chưa có wireframe): SCR-ACC-001..017 từ round 1, SCR-ACC-018..032 bổ sung theo đặc tả v2. Cột **Portal** theo 6 portal của đặc tả v2 ([spec-v2-mapping.md §7](../../04-requirements/spec-v2-mapping.md#7-sáu-portal-mục-viii)); route dùng đúng tiền tố portal. Stack: React + TypeScript, TanStack Query (server state), Zustand (auth state: access token chỉ trong bộ nhớ), Zod (validate form). Design system: [design-system.md](../../12-ui-ux/design-system.md). Danh mục toàn hệ thống: [screen-inventory.md](../../12-ui-ux/screen-inventory.md).

## 1. Danh mục màn hình

| SCR | Route | Portal | Mục đích | Roles | Entry points | APIs |
|---|---|---|---|---|---|---|
| SCR-ACC-001 | `/register` | Customer Portal | Đăng ký | Guest | Nút "Đăng ký" header; chặn khi chọn ghế lúc chưa đăng nhập | API-ACC-001 |
| SCR-ACC-002 | `/login` | Customer Portal (trang đăng nhập dùng chung cho cả 6 portal, sau đăng nhập chuyển về `returnUrl` của portal) | Đăng nhập email/SĐT + mật khẩu, SĐT + OTP, Google; bước 2FA; thử thách OTP khi rủi ro cao | Guest | Header; redirect 401 kèm `returnUrl` | API-ACC-004, API-ACC-005, API-ACC-044, API-ACC-045, API-ACC-046 |
| SCR-ACC-003 | `/verify-email` | Customer Portal | Kết quả xác thực, gửi lại | Guest, user chưa xác thực | Link email; banner "chưa xác thực" | API-ACC-002, API-ACC-003 |
| SCR-ACC-004 | `/forgot-password` | Customer Portal | Yêu cầu link đặt lại | Guest | Link trên SCR-ACC-002 | API-ACC-008 |
| SCR-ACC-005 | `/reset-password` | Customer Portal | Đặt mật khẩu mới | Guest (token) | Link email | API-ACC-009 |
| SCR-ACC-006 | `/me/profile` | Customer Portal | Hồ sơ, ảnh đại diện, thông tin liên hệ (xác minh SĐT bằng OTP), đổi email | ROLE-02..10 | Menu tài khoản | API-ACC-011, API-ACC-012, API-ACC-044, API-ACC-045, API-ACC-050, API-ACC-051 |
| SCR-ACC-007 | `/me/security` | Customer Portal | Đổi mật khẩu, 2FA, recovery codes | ROLE-02..10 | Menu tài khoản; buộc vào khi `mustResetPassword`/thiếu 2FA | API-ACC-010, API-ACC-013, API-ACC-014, API-ACC-015 |
| SCR-ACC-008 | `/me/sessions` | Customer Portal | Phiên, thiết bị, lịch sử đăng nhập, đăng xuất mọi nơi | ROLE-02..10 | SCR-ACC-007; link email "thiết bị mới" | API-ACC-016..021, API-ACC-049, API-ACC-059, API-ACC-061 |
| SCR-ACC-009 | `/me/activity` | Customer Portal | Lịch sử hoạt động | ROLE-02..10 | SCR-ACC-007 | API-ACC-040 |
| SCR-ACC-010 | `/organizer/organization/new` | Organizer Portal | Đăng ký tổ chức | Customer | "Trở thành nhà tổ chức" trên footer, `/me` | API-ACC-022 |
| SCR-ACC-011 | `/organizer/organization` | Organizer Portal | Hồ sơ & trạng thái tổ chức, chủ sở hữu, chuyển quyền quản lý | Organizer, VM, Accountant, Analyst (xem) | Menu Organizer portal | API-ACC-023, API-ACC-024, API-ACC-063, API-ACC-065 |
| SCR-ACC-012 | `/organizer/members` | Organizer Portal | Thành viên & trạng thái hoạt động, lời mời, role & scope (kèm ràng buộc tài nguyên), lịch sử phân quyền | Organizer (sửa); VM/Accountant/Analyst (xem) | Menu Organizer portal | API-ACC-027, API-ACC-028, API-ACC-030, API-ACC-031, API-ACC-032, API-ACC-033, API-ACC-066, API-ACC-070 |
| SCR-ACC-013 | `/invitations/:token` | Customer Portal | Chấp nhận/từ chối lời mời | User đã đăng nhập | Link email | API-ACC-029 |
| SCR-ACC-014 | `/admin/users` | Admin Portal | Danh sách, tìm kiếm & lọc người dùng (PII che) | Admin, Super Admin; Operator (có mã sự cố) | Menu Admin | API-ACC-036 |
| SCR-ACC-015 | `/admin/users/:id` | Admin Portal | Chi tiết, khóa/mở khóa, buộc reset, lịch sử hoạt động, lịch sử đăng nhập, vi phạm | Admin, Super Admin | Từ SCR-ACC-014 | API-ACC-037, API-ACC-038, API-ACC-039, API-ACC-041, API-ACC-060, API-ACC-071 |
| SCR-ACC-016 | `/admin/organizations` | Admin Portal | Danh sách tổ chức, đình chỉ/mở lại (quyết định xác minh chuyển sang SCR-ACC-027) | Admin, Super Admin | Menu Admin; badge số chờ duyệt | API-ACC-023, API-ACC-025, API-ACC-026 |
| SCR-ACC-017 | `/admin/roles` | Admin Portal | Role nền tảng, tạo yêu cầu SOD-04 (quyết định ở SCR-ACC-027), break-glass | Super Admin | Menu Admin (ẩn với Admin) | API-ACC-031..035, API-ACC-043 |
| SCR-ACC-018 | `/me/preferences` | Customer Portal | Sở thích sự kiện, vị trí ghế yêu thích, nhu cầu tiếp cận | ROLE-02..10 | Menu tài khoản; gợi ý sau lần mua vé đầu | API-ACC-052, API-ACC-053 |
| SCR-ACC-019 | `/me/notification-settings` | Customer Portal | Tùy chọn thông báo (loại × kênh) | ROLE-02..10 | Menu tài khoản; link "Quản lý thông báo" trong email | API-ACC-054, API-ACC-055 |
| SCR-ACC-020 | `/me/account/close` | Customer Portal | Tự khóa hoặc yêu cầu xóa tài khoản, hủy yêu cầu | ROLE-02..10 | SCR-ACC-007 mục "Vùng nguy hiểm" | API-ACC-044, API-ACC-045, API-ACC-056, API-ACC-057 |
| SCR-ACC-021 | `/account/reactivate` | Customer Portal | Mở lại tài khoản đã tự khóa | Guest (token) | Link email | API-ACC-058 |
| SCR-ACC-022 | `/auth/callback/google` | Customer Portal | Xử lý callback Google, liên kết tài khoản | Guest | Chuyển hướng từ IdP | API-ACC-047, API-ACC-048 |
| SCR-ACC-023 | `/organizer/ownership-transfers/:id` | Organizer Portal | Chấp nhận/từ chối nhận quyền sở hữu tổ chức | Organizer (người nhận) | Thông báo/email | API-ACC-064 |
| SCR-ACC-024 | `/admin/roles/catalog` | Admin Portal | Danh mục role & permission, yêu cầu thay đổi ánh xạ, giới hạn phiên theo role | Super Admin (sửa); Admin (xem) | Menu Admin | API-ACC-062, API-ACC-067, API-ACC-068, API-ACC-069 |
| SCR-ACC-025 | `/admin/permission-history` | Admin Portal | Lịch sử thay đổi quyền toàn nền tảng | Admin, Super Admin | Menu Admin; từ SCR-ACC-015 | API-ACC-070 |
| SCR-ACC-026 | `/admin/violations` | Admin Portal | Hàng chờ và xử lý tài khoản vi phạm | Admin, Super Admin; Operator (xem có điều kiện) | Menu Admin; badge số `OPEN` | API-ACC-071, API-ACC-072, API-ACC-073 |
| SCR-ACC-027 | `/admin/approvals` | Admin Portal | Hộp phê duyệt: xác minh tổ chức, duyệt sự kiện, role đặc quyền, role-permission, bước cấp 2 do policy giao Admin | Admin, Super Admin | Menu Admin; badge `pendingCount` | API-ACC-075..078 |
| SCR-ACC-028 | `/finance/approvals` | Finance Portal | Hộp phê duyệt tài chính: hoàn tiền hàng loạt, thanh quyết toán, phần tài chính của phục hồi/nâng hạng | Accountant | Menu Finance; badge | API-ACC-075..078 |
| SCR-ACC-029 | `/organizer/approvals` | Organizer Portal | Hộp phê duyệt của tổ chức: chính sách giá, đổi sơ đồ sau mở bán, phương án phục hồi, nâng hạng miễn phí, hoàn tiền hàng loạt (cấp 1); "Yêu cầu của tôi" | Organizer (duyệt); Venue Manager (theo dõi yêu cầu của mình) | Menu Organizer; badge | API-ACC-075..078 |
| SCR-ACC-030 | `/ops/approvals` | Operations Center | Hộp phê duyệt vận hành: bước đánh giá tác động do policy giao Operator (ví dụ đổi sơ đồ sau mở bán), yêu cầu do Operator tạo | Operator | Menu Ops; badge | API-ACC-075..078 |
| SCR-ACC-031 | `/admin/approval-policies` | Admin Portal | Cấu hình chính sách phê duyệt theo loại | Super Admin (sửa); Admin (xem) | Menu Admin | API-ACC-079, API-ACC-080 |
| SCR-ACC-032 | `/admin/user-activity` | Admin Portal | Nhật ký hoạt động người dùng (bộ lọc trên `audit_logs`) | Admin, Super Admin | Menu Admin; từ SCR-ACC-015 | API tra cứu audit của MOD-20 (`GET /ttm/audit-trail`) |

## 2. Layout, components, inputs & actions

| SCR | Layout | Components chính | Inputs | Actions |
|---|---|---|---|---|
| SCR-ACC-001 | Card giữa màn hình, 1 cột | `TextField`, `PasswordField` (thanh độ mạnh), `Checkbox` điều khoản, `SubmitButton` | email, password, fullName, phone, acceptTerms | Đăng ký; chuyển Đăng nhập |
| SCR-ACC-002 | Card, tab "Email" / "Số điện thoại", nút "Tiếp tục với Google"; bước 2 `OtpInput` 6 ô (TOTP, OTP SMS mô phỏng, thử thách rủi ro) | `PasswordField` (hiện/ẩn), link quên mật khẩu, `OtpInput`, link "Dùng recovery code" | email, password, code | Đăng nhập; xác minh mã |
| SCR-ACC-003 | Trang trạng thái | `StatusIllustration`, `ResendButton` (đếm ngược 60s) | email (khi gửi lại) | Gửi lại; "Khám phá sự kiện" |
| SCR-ACC-004 | Card | `TextField` | email | Gửi link |
| SCR-ACC-005 | Card | `PasswordField` ×2 | newPassword, confirm | Lưu mật khẩu |
| SCR-ACC-006 | Form 2 cột desktop | `AvatarUploader` (cắt ảnh, xem trước), `TextField`, `PhoneField` + `PhoneVerifyDialog` (OTP), `ProvinceSelect` địa chỉ liên hệ, `EmailChangeDialog`; nhu cầu tiếp cận chuyển sang SCR-ACC-018 | fullName, phone, locale, accessibilityNeeds, email | Lưu; đổi email |
| SCR-ACC-007 | Các section: Mật khẩu / 2FA / Recovery codes | `QrCode`, `OtpInput`, `RecoveryCodeList` (copy/tải) | currentPassword, newPassword, code | Đổi mật khẩu; bật/tắt 2FA; tạo lại recovery codes |
| SCR-ACC-008 | Tabs "Phiên" / "Thiết bị" / "Lịch sử đăng nhập"; nút "Đăng xuất khỏi tất cả thiết bị" | `DataTable`, badge "Thiết bị này", `ConfirmDialog` | name thiết bị | Thu hồi phiên; đăng xuất tất cả nơi khác; đổi tên/gỡ thiết bị |
| SCR-ACC-009 | Timeline | `ActivityTimeline`, `FilterBar` (loại, khoảng ngày) | type, from, to | Lọc; "Không phải tôi" → SCR-ACC-008 |
| SCR-ACC-010 | Wizard 2 bước (thông tin pháp lý → liên hệ) | `Stepper`, `TextField`, `Select` loại tổ chức | name, legalName, taxCode, type, contact | Nộp hồ sơ |
| SCR-ACC-011 | Header trạng thái + chủ sở hữu + form; mục "Chuyển quyền quản lý" (chỉ owner) | `StatusBadge` (PENDING/ACTIVE/REJECTED/SUSPENDED + lý do) | các trường hồ sơ | Lưu; nộp lại khi REJECTED |
| SCR-ACC-012 | Tabs "Thành viên" / "Lời mời" / "Lịch sử phân quyền"; `MemberStatusBadge` (ACTIVE/SUSPENDED), `ResourceConstraintPicker` (cổng/sơ đồ) | `DataTable`, `InviteDialog` (email, role, scope picker: tổ chức/venue/sự kiện/suất), `AssignmentChip` (role@scope, hạn) | email, role, scopeType, scopeId | Mời; thu hồi lời mời; gán/thu hồi role; gỡ thành viên |
| SCR-ACC-013 | Card | Thông tin tổ chức, role được mời | — | Chấp nhận; từ chối |
| SCR-ACC-014 | Bảng + thanh tìm kiếm + `FilterPanel` (role, tổ chức, trạng thái, xác minh, vi phạm, khoảng ngày) | `SearchInput`, `DataTable` (email che), `StatusFilter`, ô `supportCaseId` | q, status | Mở chi tiết |
| SCR-ACC-015 | 2 cột: thông tin + tabs (Role, Phiên, Đăng nhập, Hoạt động, Vi phạm) | `LockDialog` (reasonCode, reason), `ForceResetDialog`, `ActivityTimeline` | reason, supportCaseId | Khóa; mở khóa; buộc reset |
| SCR-ACC-016 | Hàng chờ + panel chi tiết | `ReviewQueue`, `DecisionDialog` | decision, reason | Duyệt; từ chối; đình chỉ; mở lại |
| SCR-ACC-017 | Tabs "Assignment nền tảng" / "Yêu cầu chờ duyệt" / "Break-glass" | `RequestCard` (người yêu cầu, người nhận, lý do, hạn), `ApproveDialog` | role, userId, reason | Tạo yêu cầu; duyệt; từ chối; kích hoạt break-glass |
| SCR-ACC-018 | Form theo nhóm: Sự kiện / Ghế / Tiếp cận | `ChipSelect` thể loại, `ProvinceSelect`, `PriceRangeSlider` (VND), `SeatZonePicker` (sơ đồ minh họa khu gần sân khấu/giữa/cạnh/sau/ban công), `Toggle` lối đi, `Stepper` số ghế liền nhau 1..6, `ConsentCheckbox` | categories, provinces, priceRange, seatPreference, accessibilityNeeds, consents | Lưu; rút đồng ý |
| SCR-ACC-019 | Bảng loại × kênh | `PreferenceMatrix` (ô khóa có biểu tượng và tooltip lý do), nút "Tắt mọi khuyến mãi" | enabled theo ô | Lưu |
| SCR-ACC-020 | 2 thẻ: "Tạm khóa tài khoản" / "Xóa tài khoản" | `BlockerList` (vé sắp diễn ra, số dư ví, listing…), `ReauthDialog` (mật khẩu hoặc OTP), `CountdownBanner` 14 ngày | type, reason, password/OTP | Tự khóa; yêu cầu xóa; hủy yêu cầu |
| SCR-ACC-021 | Card | `PasswordField` hoặc `OtpInput` | password/code | Mở lại tài khoản |
| SCR-ACC-022 | Trang trung gian | `Spinner`, `LinkAccountDialog` (nhập mật khẩu tài khoản cũ) | password | Liên kết; hủy |
| SCR-ACC-023 | Card | Thông tin tổ chức, người chuyển, hạn | — | Chấp nhận; từ chối |
| SCR-ACC-024 | Tabs "Role" / "Permission" / "Yêu cầu thay đổi" | `RolePermissionMatrix` (chỉ đọc), `ChangeRequestForm` (role, thêm/bớt, lý do), `SessionPolicyForm` | roleCode, add, remove, reason, maxActiveSessions, onLimit | Gửi yêu cầu thay đổi; lưu giới hạn phiên |
| SCR-ACC-025 | Timeline + bộ lọc | `ActivityTimeline` (changeType, actor, target, role@scope), `FilterBar` | organizationId, userId, roleCode, from, to | Lọc; mở yêu cầu phê duyệt liên quan |
| SCR-ACC-026 | Hàng chờ + panel chi tiết | `ViolationQueue` (mức độ, nguồn, số tín hiệu), `EvidenceList`, `ResolveDialog` (DISMISS/WARN/LOCK, lý do) | action, reason, supportCaseId | Bỏ qua; cảnh báo; khóa |
| SCR-ACC-027..030 | Danh sách + panel chi tiết (cùng component `ApprovalInbox`, cấu hình theo portal) | Tabs "Chờ tôi duyệt" / "Yêu cầu của tôi" / "Lịch sử"; `ApprovalCard` (loại, tiêu đề, số tiền/số khách bị ảnh hưởng, hạn), `StepTimeline` (cấp 1, cấp 2, người quyết định, lý do), `DecisionDialog` (lý do bắt buộc khi từ chối, OTP khi policy yêu cầu), link "Mở đối tượng" tới màn hình của module sở hữu | decision, reason, stepUpToken | Duyệt; từ chối; hủy yêu cầu của mình |
| SCR-ACC-031 | Bảng policy + form chỉnh sửa | `PolicyTable` (loại, module, số cấp, người duyệt, ngưỡng, hạn, phiên bản, cờ rủi ro cao) | levelCount, approver permissions, threshold, ttlHours | Lưu phiên bản mới (OTP) |
| SCR-ACC-032 | Bảng nhật ký + bộ lọc | `AuditLogTable` (ai, lúc nào, tài nguyên, trước/sau đã che PII, lý do, kết quả), ô `supportCaseId`/`incidentId` bắt buộc | actorId, resourceType, from, to | Lọc; xuất (chuyển sang chức năng xuất của MOD-20) |

## 3. Trạng thái màn hình

| SCR | Loading | Empty | Error | Success | Disabled | Permission |
|---|---|---|---|---|---|---|
| SCR-ACC-001 | Nút có spinner, khóa form | — | Lỗi inline theo field; 429 hiển thị thời gian chờ | "Kiểm tra hộp thư của bạn" (chung cho mọi trường hợp) | Nút tắt khi chưa tick điều khoản | Đã đăng nhập → chuyển `/` |
| SCR-ACC-002 | Spinner nút | — | "Email hoặc mật khẩu không đúng" (chung); 423 hiển thị đếm ngược | Chuyển `returnUrl` | Nút tắt khi bị khóa tạm | Đã đăng nhập → chuyển `/` |
| SCR-ACC-003 | Skeleton | — | 410 "Link đã hết hạn" + gửi lại; 400 "Link không hợp lệ" | "Email đã xác thực" | Nút gửi lại tắt 60s | — |
| SCR-ACC-004 | Spinner | — | Lỗi định dạng email | Thông điệp chung | — | — |
| SCR-ACC-005 | Spinner | — | 410 + link yêu cầu lại; 422 danh sách lý do | "Đã đổi mật khẩu, đăng nhập lại" | Nút tắt khi 2 ô không khớp | Thiếu token → SCR-ACC-004 |
| SCR-ACC-006 | Skeleton form | — | 409 "Hồ sơ đã thay đổi ở nơi khác — tải lại" | Toast "Đã lưu" | Nút Lưu tắt khi không có thay đổi | 401 → SCR-ACC-002 |
| SCR-ACC-007 | Skeleton | Chưa bật 2FA: CTA "Bật 2FA" | Mã sai; 403 "Role của bạn bắt buộc 2FA" | Hiển thị recovery codes một lần | Nút tắt 2FA ẩn với role bắt buộc | 401 → đăng nhập |
| SCR-ACC-008 | Skeleton bảng | "Chỉ có phiên hiện tại" | 404 phiên đã bị thu hồi → tải lại | Toast "Đã đăng xuất thiết bị" | Không cho thu hồi khi đang xử lý | 401 |
| SCR-ACC-009 | Skeleton timeline | "Chưa có hoạt động trong khoảng này" | 422 khoảng > 180 ngày | — | — | 401 |
| SCR-ACC-010 | Spinner | — | 409 trùng mã số thuế; 403 tài khoản nền tảng | "Đã nộp, chờ duyệt" | Nút tắt khi chưa xác thực email | Chưa xác thực email → banner |
| SCR-ACC-011 | Skeleton | — | 409 version | Toast | Form khóa khi SUSPENDED | Không thuộc tổ chức → 404 |
| SCR-ACC-012 | Skeleton bảng | "Chưa có thành viên khác — mời ngay" | 409 Organizer cuối; 403 scope | Toast | Nút gỡ tắt với Organizer cuối (tooltip lý do) | VM/Accountant/Analyst: chỉ xem |
| SCR-ACC-013 | Skeleton | — | 403 sai email (hiển thị email đang đăng nhập, gợi ý đổi tài khoản); 410 hết hạn | Chuyển `/organizer` | — | Chưa đăng nhập → SCR-ACC-002 `returnUrl` |
| SCR-ACC-014 | Skeleton bảng | "Không tìm thấy người dùng" | 403 | — | Operator: ô tìm kiếm tắt tới khi nhập mã sự cố | Role khác → 403 page |
| SCR-ACC-015 | Skeleton | — | 403 thiếu thẩm quyền; 409 min Super Admin | Toast + badge LOCKED | Nút Khóa ẩn khi xem chính mình hoặc mục tiêu là Admin (với Admin) | 403 page |
| SCR-ACC-016 | Skeleton | "Không có hồ sơ chờ duyệt" | 403 xung đột lợi ích (hiển thị lý do) | Toast | Nút Duyệt tắt với tổ chức mình là thành viên | 403 page |
| SCR-ACC-017 | Skeleton | "Không có yêu cầu chờ duyệt" | 403 tự duyệt; 410 hết hạn | Toast | Nút Duyệt tắt trên yêu cầu do chính mình tạo/dành cho mình | Chỉ Super Admin |
| SCR-ACC-018 | Skeleton form | Chưa có sở thích: gợi ý chọn 3 thể loại | 409 version; 422 thiếu đồng ý | Toast "Đã lưu" | Khu nhu cầu tiếp cận khóa tới khi tích đồng ý | 401 → SCR-ACC-002 |
| SCR-ACC-019 | Skeleton bảng | — | 422 loại bắt buộc / SĐT chưa xác minh (link sang SCR-ACC-006) | Toast | Ô `IN_APP` của loại bắt buộc luôn bật, không bấm được; ô `SMS` tắt khi chưa xác minh SĐT | 401 |
| SCR-ACC-020 | Skeleton | — | 409 danh sách điều kiện chặn kèm link xử lý; 403 cần xác nhận lại | Banner "Tài khoản sẽ bị xóa vào {ngày}" + nút hủy | Nút Xóa tắt khi còn điều kiện chặn | 401 |
| SCR-ACC-021 | Spinner | — | 410 link hết hạn; 403 tài khoản bị Admin khóa (hướng dẫn liên hệ hỗ trợ) | Chuyển SCR-ACC-002 | — | — |
| SCR-ACC-022 | Spinner toàn trang | — | 400 phiên đăng nhập Google hết hạn → thử lại; 403 email chưa xác minh; 502 Google lỗi → gợi ý đăng nhập email | Chuyển `returnUrl` | — | — |
| SCR-ACC-023 | Skeleton | — | 410 hết hạn; 409 đã xử lý | Toast + chuyển SCR-ACC-011 | Nút Chấp nhận tắt khi chưa bật 2FA (link SCR-ACC-007) | Không phải người nhận → 404 |
| SCR-ACC-024 | Skeleton | — | 409 permission bắt buộc cho SoD | Toast "Đã gửi duyệt" | Admin chỉ xem | Role khác → 403 page |
| SCR-ACC-025 | Skeleton timeline | "Không có thay đổi trong khoảng này" | 422 khoảng > 366 ngày | — | — | 403 page |
| SCR-ACC-026 | Skeleton | "Không có vi phạm đang mở" | 409 đã xử lý; 403 tự xử lý báo cáo của mình | Toast | Nút "Khóa" ẩn khi vượt thẩm quyền | 403 page |
| SCR-ACC-027..030 | Skeleton danh sách | "Không có yêu cầu chờ bạn duyệt" | 403 tự duyệt/đã duyệt cấp trước/không đủ quyền; 409 người khác vừa quyết định → tải lại; 410 hết hạn | Toast + chuyển yêu cầu kế tiếp | Nút Duyệt/Từ chối tắt trên yêu cầu do mình tạo hoặc bước mình đã quyết định (tooltip lý do) | Portal không có quyền → 403 page |
| SCR-ACC-031 | Skeleton | — | 422 policy không hợp lệ (không hạ loại rủi ro cao xuống 1 cấp) | Toast "Đã tạo phiên bản {n}" | Admin chỉ xem | 403 page |
| SCR-ACC-032 | Skeleton bảng | "Không có hoạt động" | 403 thiếu `supportCaseId`; lỗi từ MOD-20 → thông báo thử lại | — | Bảng khóa tới khi nhập mã hồ sơ hỗ trợ/sự cố | 403 page |

## 4. Quy tắc chung

| Chủ đề | Quy tắc |
|---|---|
| Validation | Zod schema dùng chung FE/BE contract ([validations.md](validations.md)); lỗi hiển thị sau blur hoặc submit, không trong lúc gõ |
| Bảo mật UI | Access token chỉ trong bộ nhớ (Zustand, không localStorage); refresh single-flight + `BroadcastChannel('vt-auth')` đồng bộ tab; đăng xuất xóa cache TanStack Query |
| Responsive | Mobile-first: form 1 cột ≤ 640px; bảng Admin chuyển dạng card ≤ 768px; `OtpInput` hỗ trợ `autocomplete="one-time-code"` |
| Accessibility | Label cho mọi field, lỗi liên kết `aria-describedby`, focus vào lỗi đầu tiên, đếm ngược đọc qua `aria-live="polite"` |
| Navigation | Sau đăng nhập về `returnUrl` (chỉ chấp nhận đường dẫn nội bộ bắt đầu bằng `/`, chống open redirect); user nhiều role thấy bộ chuyển portal (Customer/Organizer/Staff/Finance/Ops/Admin) theo permission thực tế |
| Realtime | Badge hộp phê duyệt cập nhật qua WebSocket `/ws` sự kiện `approval.inbox_updated`; mất kết nối → TanStack Query refetch 60 giây |
| Ngôn ngữ | Thông điệp lỗi tiếng Việt, không tiết lộ email có tồn tại |

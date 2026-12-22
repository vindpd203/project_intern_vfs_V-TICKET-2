# ROLE-05 STAFF — Nhân viên soát vé

> Đặc tả role **STAFF**. Định nghĩa chung, nguyên tắc và SoD: [role-overview.md](role-overview.md). Ma trận đầy đủ: [permission-matrix.md](permission-matrix.md). Cơ chế kiểm tra quyền: [access-control.md](access-control.md).
> Quyền dưới đây là thiết kế dự kiến. Xác thực MOD-01 mới có một phần, mọi số liệu dưới đây được thống kê từ tài liệu module, không phải từ hệ thống chạy thật.

## 1. Định danh

| Thuộc tính | Giá trị |
|---|---|
| Role ID | ROLE-05 |
| Mã role | `STAFF` |
| Tên tiếng Việt | Nhân viên soát vé |
| Alias đặc tả v2 | R05 Staff — Nhân viên ([đặc tả §III](../04-requirements/product-specification-v2.md#iii-vai-trò-người-dùng--roles--permissions)) |
| Portal chính | Staff Portal — `/staff/...`; dùng thêm Customer Portal `/me/...` qua role `CUSTOMER` gán ngầm |
| Loại | Thành viên tổ chức (thời hạn ngắn) |
| Scope gán | Assigned — EVENT hoặc PERFORMANCE (+ cổng qua `staff_assignments`), tự hết hạn `end_at` + 24 giờ (BR-ACC-026) |
| Phạm vi phát hành | Phase 2 — check-in MOD-09; DM-OPEN-03 đề xuất có role từ Phase 2 (chưa chốt) |
| Thống kê | 11 module · 52 feature · 27 màn hình · 20 use case · 53 permission không-Deny còn hiệu lực · 27 permission bắt buộc audit |

## 2. Mục đích

> **Đặc tả v2 (R05):** quyền hạn chính — Kiểm tra vé và hỗ trợ tại sự kiện. Nguyên tắc chung của đặc tả §III.2 (RBAC + phạm vi tài nguyên, nhiều role/nhiều tổ chức, thao tác nhạy cảm ghi nhật ký, phê duyệt hai cấp cho nghiệp vụ rủi ro cao) được cụ thể hóa ở [role-overview.md](role-overview.md).

Xác minh và check-in vé tại cổng được phân công trong thời gian suất diễn; báo cáo sự cố tại hiện trường (ghế hỏng, khu vực mất an toàn) để Operator xử lý.

## 3. Trách nhiệm

- Quét QR động, xác nhận vé hợp lệ, check-in đúng một lần (INV-006).
- Chỉ dùng tài khoản của mình trên thiết bị soát vé; không chia sẻ phiên.
- Báo cáo sự cố tại suất được phân công (PERM-RCV-001 Assigned).
- Không xử lý khiếu nại tài chính tại cổng — chuyển khách tới kênh hỗ trợ.
- **Bổ sung theo đặc tả v2:** Check-in thủ công và gửi yêu cầu ngoại lệ check-in tại cổng được phân công (PERM-TKT-022, PERM-TKT-023 — Organizer/Operator duyệt PERM-TKT-024); xử lý và chuyển cấp yêu cầu hỗ trợ của sự kiện được giao (PERM-TKT-028, 029, 031 — Customer Support §V.2 đặc tả); assignment có thể bị giới hạn theo `resource_type=GATE` (BR-ACC-048).

## 4. Phạm vi dữ liệu

| Dữ liệu | Phạm vi truy cập |
|---|---|
| Vé đang quét: trạng thái, hạng vé, section, tên khách che một phần (`Nguyễn V. A.`) | Assigned (PERM-TKT-011) |
| Bản ghi check-in và thống kê của suất/cổng được phân công | Assigned (PERM-TKT-013, PERM-TKT-018) |
| Sơ đồ version `PUBLISHED` của suất được phân công | Assigned (PERM-MAP-002) |
| Thông tin venue, suất diễn được phân công | Assigned (PERM-EVT-015, PERM-EVT-017) |
| Email, SĐT, đơn hàng, thanh toán của khách | Không |

Quy tắc sở hữu và mức PII từng bảng: [data-ownership.md](data-ownership.md).

## 5. Module được sử dụng

Role có ít nhất một permission không-Deny còn hiệu lực ở **11/20 module**. Cột "Đặc thù" loại các permission dùng chung (cấp cho mọi tài khoản). Cột "Module-Role Matrix" là giá trị tổng hợp ở [module-role-matrix.md](../06-modules/module-role-matrix.md) (`Public` = chỉ có quyền dùng chung).

| MOD | Module | Phase | Số PERM không-Deny | Trong đó đặc thù | Module-Role Matrix | File quyền |
|---|---|---|---|---|---|---|
| MOD-01 ACC | Account & Identity Management | Phase 1 | 22 | 3 | Assigned | [roles-permissions](../06-modules/01-account-identity/roles-permissions.md) |
| MOD-02 EVT | Event Management | Phase 1 | 6 | 2 | Assigned | [roles-permissions](../06-modules/02-event-management/roles-permissions.md) |
| MOD-03 MAP | Seat Map Engine | Phase 1 | 2 | 1 | Assigned | [roles-permissions](../06-modules/03-seat-map-engine/roles-permissions.md) |
| MOD-04 BKG | Real-time Booking Engine | Phase 2 | 1 | 0 | Public | [roles-permissions](../06-modules/04-booking-engine/roles-permissions.md) |
| MOD-07 PRC | Dynamic Pricing Engine | Phase 4 | 3 | 1 | Cond | [roles-permissions](../06-modules/07-dynamic-pricing/roles-permissions.md) |
| MOD-09 TKT | Ticket Issuance & Check-in | Phase 2 | 9 | 9 | Assigned | [roles-permissions](../06-modules/09-ticket-checkin/roles-permissions.md) |
| MOD-10 RSL | Ticket Resale Marketplace | Phase 4 | 1 | 0 | Public | [roles-permissions](../06-modules/10-resale-marketplace/roles-permissions.md) |
| MOD-11 AIM | AI & Machine Learning | Phase 5 | 2 | 0 | Public | [roles-permissions](../06-modules/11-ai-machine-learning/roles-permissions.md) |
| MOD-12 RCV | Adaptive Recovery Engine | Phase 4 | 3 | 3 | Assigned | [roles-permissions](../06-modules/12-adaptive-recovery/roles-permissions.md) |
| MOD-14 OPS | Infrastructure & DevOps | Phase 1 (cơ bản) → Phase 5 (hoàn thiện) | 2 | 0 | Public | [roles-permissions](../06-modules/14-infrastructure-devops/roles-permissions.md) |
| MOD-16 FAE | Fair Access Engine | Phase 4 | 2 | 0 | Public | [roles-permissions](../06-modules/16-fair-access-engine/roles-permissions.md) |

## 6. Chức năng

Tổng: **52 feature** (cột "Nguồn": `Actor` = role được nêu là actor trong `features.md`; `Permission` = role có quyền đặc thù không-Deny trong danh sách permission của feature — `Deny¹` tính là Deny). Cột Phase lấy nguyên văn `features.md` của module ([lộ trình 5 phase](../04-requirements/spec-v2-mapping.md#2-ưu-tiên-5-phase-thay-cho-mvpp1p2)). Trạng thái theo [tiến độ](../../../PROGRESS.md) và từng module.

| FEAT | Tên | Phase | Nguồn |
|---|---|---|---|
| FEAT-ACC-003 | Đăng xuất | Phase 1 | Actor |
| FEAT-ACC-006 | Đặt lại mật khẩu | Phase 1 | Actor |
| FEAT-ACC-007 | Refresh Token | Phase 1 | Actor |
| FEAT-ACC-008 | Xác thực hai lớp | Phase 1 | Actor |
| FEAT-ACC-009 | Quản lý phiên đăng nhập | Phase 1 | Actor |
| FEAT-ACC-010 | Quản lý thiết bị | Phase 1 | Actor |
| FEAT-ACC-011 | Quản lý hồ sơ | Phase 1 | Actor |
| FEAT-ACC-012 | Quản lý tổ chức | Phase 1 | Permission |
| FEAT-ACC-013 | Quản lý thành viên | Phase 1 | Actor, Permission |
| FEAT-ACC-016 | Lịch sử hoạt động | Phase 1 | Actor |
| FEAT-ACC-018 | Xác thực OTP (SMS mô phỏng / email) | Phase 1 | Actor |
| FEAT-ACC-019 | Sở thích sự kiện, vị trí ghế yêu thích, nhu cầu tiếp cận | Phase 1 | Actor |
| FEAT-ACC-020 | Tùy chọn thông báo | Phase 1 | Actor |
| FEAT-ACC-021 | Yêu cầu khóa hoặc xóa tài khoản | Phase 1 (điều kiện chặn từ PAY/TKT/RSL áp dụng khi các module đó có ở Phase 2/4) | Actor |
| FEAT-ACC-022 | Lịch sử đăng nhập | Phase 1 | Actor |
| FEAT-EVT-004 | Quản lý địa điểm | Phase 1 | Permission |
| FEAT-EVT-005 | Quản lý suất diễn (kèm tạo nhiều suất) | Phase 1 | Permission |
| FEAT-EVT-024 | Điều khoản tham gia và giới hạn độ tuổi | Phase 1 | Actor |
| FEAT-EVT-025 | Khu vực, cổng vào, tiện ích và hỗ trợ tiếp cận của địa điểm | Phase 1 | Permission |
| FEAT-EVT-026 | Lịch sử dụng địa điểm, kiểm tra trùng lịch và bảo trì | Phase 1 | Permission |
| FEAT-MAP-013 | Zoom và Pan | Phase 1 | Permission |
| FEAT-MAP-015 | Multi-select | Phase 1 | Permission |
| FEAT-MAP-018 | Collision Detection | Phase 1 | Permission |
| FEAT-MAP-019 | Version History | Phase 1 | Permission |
| FEAT-MAP-021 | Preview | Phase 1 | Permission |
| FEAT-MAP-033 | Kiểm tra sức chứa và cấu hình giá | Phase 1 (sức chứa) · Phase 2 (giá, lát cắt bảng giá tĩnh MOD-07) | Permission |
| FEAT-MAP-036 | Trạng thái ghế thời gian thực và chọn/bỏ chọn ghế | Phase 2 (cần MOD-04) | Actor |
| FEAT-MAP-038 | Tìm ghế theo mã, khoảng cách tới sân khấu, góc nhìn ước tính | Phase 1 (tính khi publish) · Phase 2 (hiển thị cho khách) | Actor |
| FEAT-PRC-020 | Ảnh chụp giá và bảo vệ giá đơn đã xác nhận | Phase 4 (lát cắt Phase 2) | Permission |
| FEAT-TKT-005 | Kiểm tra vé | Phase 2 | Actor, Permission |
| FEAT-TKT-006 | Check-in | Phase 2 | Actor, Permission |
| FEAT-TKT-007 | Chống sử dụng vé nhiều lần | Phase 2 (online) / Phase 2 mở rộng (offline) | Actor, Permission |
| FEAT-TKT-011 | Thống kê check-in và tốc độ vào cửa | Phase 2 | Actor, Permission |
| FEAT-TKT-018 | Check-in bằng mã vé thủ công | Phase 2 | Actor, Permission |
| FEAT-TKT-019 | Ngoại lệ check-in có phê duyệt | Phase 2 | Actor, Permission |
| FEAT-TKT-020 | Phát hiện cổng quá tải và điều phối khách | Phase 2 (mở rộng) | Actor, Permission |
| FEAT-TKT-021 | Lịch sử xác thực vé và quét bất thường | Phase 2 | Permission |
| FEAT-TKT-022 | Tạo và phân loại yêu cầu hỗ trợ | Phase 2 | Actor, Permission |
| FEAT-TKT-023 | Phân công người xử lý hỗ trợ | Phase 2 | Actor, Permission |
| FEAT-TKT-024 | Trao đổi và đính kèm bằng chứng | Phase 2 | Actor, Permission |
| FEAT-TKT-025 | Khiếu nại thanh toán, vé, chuyển nhượng | Phase 2 | Actor, Permission |
| FEAT-TKT-026 | Theo dõi tiến độ và chuyển cấp xử lý | Phase 2 | Actor, Permission |
| FEAT-TKT-027 | Đóng yêu cầu và đánh giá chất lượng hỗ trợ | Phase 2 | Actor, Permission |
| FEAT-RCV-001 | Phát hiện sự cố | Phase 4 | Actor, Permission |
| FEAT-RCV-002 | Phân tích phạm vi ảnh hưởng | Phase 4 | Permission |
| FEAT-RCV-020 | Phân công, theo dõi tiến độ và dashboard sự cố | Phase 4 | Actor, Permission |
| FEAT-RCV-022 | Sự cố ghế hỏng và chuyển bảo trì | Phase 4 | Actor, Permission |
| FEAT-RCV-023 | Thay đổi vị trí sân khấu và giảm sức chứa | Phase 4 | Permission |
| FEAT-RCV-025 | Thay đổi địa điểm | Phase 4 | Permission |
| FEAT-RCV-027 | Thanh toán thành công nhưng chưa có vé | Phase 4 | Permission |
| FEAT-OPS-023 | Maintenance Mode | Phase 2 | Actor |
| FEAT-OPS-029 | Notification Inbox (đánh dấu đã đọc) | Phase 1 → Phase 2 (Customer Portal) | Actor |

## 7. Màn hình theo portal

Tổng: **27 màn hình** còn hiệu lực (theo cột Roles của `ui-ux.md` từng module; màn hình Deprecated không tính). Portal chính của role: **Staff Portal** (`/staff/...`); màn hình xuất hiện ở nhiều portal được xếp vào portal của role nếu có. Danh mục portal: [spec-v2-mapping §7](../04-requirements/spec-v2-mapping.md#7-sáu-portal-mục-viii). Mọi màn hình: Planned.

### Staff Portal (7)

| SCR | Route | Tên / mục đích | Portal (nguyên văn module) | Ghi chú role (nguyên văn module) |
|---|---|---|---|---|
| SCR-MAP-007 | `/organizer/studio/seat-maps/:seatMapId/versions/:versionId/preview`; `/ops/seat-maps/:seatMapId/versions/:versionId/preview`; `/staff/performances/:performanceId/seat-map` (Staff, version của suất được phân công) | Preview | Organizer Portal; Operations Center; Staff Portal | Organizer, Venue Manager, Operator, Staff (assigned) |
| SCR-TKT-004 | `/staff` | — | Staff Portal | Staff |
| SCR-TKT-005 | `/staff/scan` | — | Staff Portal | Staff |
| SCR-TKT-015 | `/staff/scan/manual` | — | Staff Portal | Staff |
| SCR-TKT-016 | `/staff/exceptions` | — | Staff Portal | Staff |
| SCR-TKT-022 | `/staff/support` | — | Staff Portal | Staff |
| SCR-RCV-002 | `/ops/incidents/new`, `/staff/incidents/new`, `/organizer/incidents/new` | — | Operations Center, Staff Portal, Organizer Portal | Operator, Staff, Venue Manager, Organizer |

### Customer Portal (19)

| SCR | Route | Tên / mục đích | Portal (nguyên văn module) | Ghi chú role (nguyên văn module) |
|---|---|---|---|---|
| SCR-ACC-006 | `/me/profile` | Hồ sơ, ảnh đại diện, thông tin liên hệ (xác minh SĐT bằng OTP), đổi email | Customer Portal | ROLE-02..10 |
| SCR-ACC-007 | `/me/security` | Đổi mật khẩu, 2FA, recovery codes | Customer Portal | ROLE-02..10 |
| SCR-ACC-008 | `/me/sessions` | Phiên, thiết bị, lịch sử đăng nhập, đăng xuất mọi nơi | Customer Portal | ROLE-02..10 |
| SCR-ACC-009 | `/me/activity` | Lịch sử hoạt động | Customer Portal | ROLE-02..10 |
| SCR-ACC-013 | `/invitations/:token` | Chấp nhận/từ chối lời mời | Customer Portal | User đã đăng nhập |
| SCR-ACC-018 | `/me/preferences` | Sở thích sự kiện, vị trí ghế yêu thích, nhu cầu tiếp cận | Customer Portal | ROLE-02..10 |
| SCR-ACC-019 | `/me/notification-settings` | Tùy chọn thông báo (loại × kênh) | Customer Portal | ROLE-02..10 |
| SCR-ACC-020 | `/me/account/close` | Tự khóa hoặc yêu cầu xóa tài khoản, hủy yêu cầu | Customer Portal | ROLE-02..10 |
| SCR-EVT-001 | `/events` | Danh mục sự kiện công khai, tìm kiếm, lọc, sắp xếp | Customer Portal | Mọi role |
| SCR-EVT-002 | `/events/:eventSlug` | Chi tiết sự kiện, suất, giá, chính sách hoàn tiền, trạng thái bán, media, nghệ sĩ, nhà tài trợ, điều khoản, cơ sở vật chất, chia sẻ | Customer Portal | Mọi role |
| SCR-EVT-016 | `/` | Trang chủ: nổi bật, đang mở bán, sắp mở bán, sắp diễn ra, theo địa điểm | Customer Portal | Mọi role |
| SCR-EVT-017 | `/me/events` | Sự kiện yêu thích, BTC đang theo dõi, đăng ký thông báo mở bán | Customer Portal | Mọi role đã đăng nhập |
| SCR-MAP-009 | Không có route riêng | Seat Map Viewer / Customer Seat Viewer (component dùng chung) | Customer Portal (nhúng trong SCR-BKG-001 `/events/:eventSlug/performances/:performanceId/seats`); nhúng ở SCR-MAP-007, SCR-MAP-008, SCR-MAP-010 | Mọi role |
| SCR-MAP-017 | Không có route riêng (`/events/:eventSlug/performances/:performanceId/seats`, query `?seat=B-12&budgetMax=&tiers=`) | Thanh lọc, tìm ghế và thẻ thông tin ghế | Customer Portal (nhúng trong SCR-BKG-001 cùng SCR-MAP-009) | Guest, Customer; Staff (tìm ghế ở SCR-MAP-007) |
| SCR-PRC-008 | `/events/:eventSlug/performances/:performanceId/prices` | — | Customer Portal (công khai) | Tất cả |
| SCR-OPS-012 | `/me/notifications` | Notification Inbox | Customer Portal | Mọi người dùng đã đăng nhập |
| SCR-OPS-013 | `/maintenance` | Maintenance Page | Customer Portal (hiển thị trên cả 6 portal) | Mọi người dùng, kể cả Guest |
| SCR-FAE-005 | `/lotteries/:drawId/verify` | — | Customer Portal (public) | Tất cả |
| SCR-FAE-018 | `/events/:eventSlug/fair-access-rules` | — | Customer Portal (public) | Tất cả |

### Organizer Portal (1)

| SCR | Route | Tên / mục đích | Portal (nguyên văn module) | Ghi chú role (nguyên văn module) |
|---|---|---|---|---|
| SCR-MAP-002 | `/organizer/studio/seat-maps/:seatMapId/versions/:versionId/edit` | Seat Map Editor | Organizer Portal | Organizer, Venue Manager (ghi); role có PERM-MAP-002 (chỉ đọc) |

## 8. Use Cases

Tổng: **20 use case** có role này là actor (chính hoặc phụ, theo `use-cases.md` của module).

| UC | Tên | Actor (nguyên văn module) |
|---|---|---|
| UC-ACC-003 | Đăng xuất | User đã đăng nhập |
| UC-ACC-006 | Bật/tắt xác thực hai lớp | User đã đăng nhập |
| UC-ACC-007 | Quản lý phiên và thiết bị | User đã đăng nhập |
| UC-ACC-008 | Cập nhật hồ sơ | User đã đăng nhập |
| UC-ACC-014 | Xem lịch sử hoạt động | User đã đăng nhập; Admin (hỗ trợ) |
| UC-ACC-015 | Đăng nhập bằng SĐT/OTP và xác minh SĐT | Guest (đăng nhập); User đã đăng nhập (xác minh SĐT) |
| UC-ACC-017 | Hồ sơ mở rộng, sở thích và tùy chọn thông báo | User đã đăng nhập; module gợi ý ghế (đọc qua service interface); MOD-14 Notification Center (đọc tùy chọn) |
| UC-ACC-019 | Xem lịch sử đăng nhập và phản hồi cảnh báo bất thường | User đã đăng nhập; Admin (hỗ trợ, có `supportCaseId`) |
| UC-TKT-004 | Soát vé và check-in tại cổng | Staff |
| UC-TKT-010 | Theo dõi thống kê check-in | Organizer, Operator, Analyst, Venue Manager, Staff (cổng mình) |
| UC-TKT-011 | Check-in offline và đồng bộ (Phase 2 mở rộng) | Staff, Operator |
| UC-TKT-015 | Check-in bằng mã vé thủ công | Staff |
| UC-TKT-016 | Ngoại lệ check-in có phê duyệt | Staff (yêu cầu), Organizer của sự kiện / Operator (duyệt), MOD-01 engine phê duyệt |
| UC-TKT-017 | Giám sát cổng, điều phối khách và quét bất thường | Organizer, Operator, Staff (báo quá tải), Venue Manager (theo scope) |
| UC-TKT-018 | Tạo yêu cầu hỗ trợ / khiếu nại | Customer; Staff (tạo hộ tại quầy) |
| UC-TKT-019 | Xử lý, chuyển cấp, đóng và đánh giá yêu cầu hỗ trợ | Staff (scope suất), Accountant (khiếu nại thanh toán), Operator, Admin (cấp 3), Customer |
| UC-RSL-013 | Chuyển khiếu nại thành tranh chấp và duyệt hoàn tiền qua engine phê duyệt | Customer; Staff/Operator xử lý yêu cầu hỗ trợ (MOD-09); Admin; Accountant (engine phê duyệt MOD-01) |
| UC-RCV-001 | Báo cáo & xác nhận sự cố | Primary: Operator; Secondary: Organizer, Venue Manager, Staff (báo cáo) |
| UC-RCV-014 | Phân loại, phân công và theo dõi sự cố | Primary: Operator; Secondary: Organizer, Venue Manager, Staff (người phối hợp), Admin/Analyst (xem dashboard) |
| UC-OPS-015 | Xem hộp thông báo và đánh dấu đã đọc | ROLE-02 Customer (mọi người dùng đã đăng nhập) |

## 9. Permissions

Tổng: **53 permission không-Deny** / 473 (còn hiệu lực: 53; Deprecated: 0; đặc thù còn hiệu lực: 19). Phân bố sau chuẩn hóa: Allow 10, Own 25, Assigned 15, Conditional 3; Deny: 420. Giá trị giữ **nguyên văn** file module (chú thích `¹` là quy ước chung ở [permission-matrix §1](permission-matrix.md#1-cách-đọc); nhãn `TWN-Cn`, `LAB-Cn` và chỉ số trên khác tra tại file module).

**MOD-01 ACC — Account & Identity Management** ([nguồn](../06-modules/01-account-identity/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-ACC-002 | `auth.login` | Đăng nhập | Own | Có |
| PERM-ACC-003 | `auth.logout.own` | Đăng xuất | Own | Có |
| PERM-ACC-004 | `email.verify.own` | Xác thực email | Own | Có |
| PERM-ACC-005 | `password.reset` | Quên/đặt lại mật khẩu bằng token | Own | Có |
| PERM-ACC-006 | `password.change.own` | Đổi mật khẩu | Own | Có |
| PERM-ACC-007 | `profile.read.own` | Xem hồ sơ | Own | Không |
| PERM-ACC-008 | `profile.update.own` | Sửa hồ sơ | Own | Có |
| PERM-ACC-009 | `mfa.manage.own` | Quản lý 2FA | Own | Có |
| PERM-ACC-010 | `session.manage.own` | Quản lý phiên | Own | Có |
| PERM-ACC-011 | `device.manage.own` | Quản lý thiết bị | Own | Có |
| PERM-ACC-012 | `activity.read.own` | Xem lịch sử hoạt động của mình | Own | Không |
| PERM-ACC-013 | `organization.create` | Đăng ký tổ chức | Conditional | Có |
| PERM-ACC-014 | `organization.read` | Xem tổ chức | Assigned | Không |
| PERM-ACC-020 | `member.remove.organization` | Gỡ thành viên / tự rời | Own | Có |
| PERM-ACC-025 | `role_assignment.read` | Xem role assignment | Own | Không |
| PERM-ACC-033 | `otp.send` | Gửi/xác minh OTP | Own | Có |
| PERM-ACC-034 | `auth.oauth.login` | Đăng nhập/liên kết Google | Own | Có |
| PERM-ACC-035 | `auth.logout_all.own` | Đăng xuất khỏi tất cả thiết bị | Own | Có |
| PERM-ACC-036 | `profile_preference.manage.own` | Quản lý sở thích, ghế yêu thích, nhu cầu tiếp cận | Own | Có |
| PERM-ACC-037 | `notification_preference.manage.own` | Quản lý tùy chọn thông báo | Own | Không |
| PERM-ACC-038 | `account.close.own` | Tự khóa / yêu cầu xóa tài khoản | Own | Có |
| PERM-ACC-039 | `login_history.read.own` | Xem lịch sử đăng nhập của mình | Own | Không |
| PERM-ACC-057 | `invitation.respond.own` | Nhận / từ chối lời mời vào tổ chức | Own | Có |

**MOD-02 EVT — Event Management** ([nguồn](../06-modules/02-event-management/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-EVT-001 | `event.read.public` | Xem sự kiện công khai | Allow | Không |
| PERM-EVT-015 | `venue.read.organization` | Xem địa điểm | Assigned | Không |
| PERM-EVT-017 | `performance.read.assigned` | Xem suất được phân công | Assigned | Không |
| PERM-EVT-028 | `event_favorite.manage.own` | Yêu thích sự kiện | Own | Không |
| PERM-EVT-029 | `organizer_follow.manage.own` | Theo dõi Ban tổ chức | Own | Không |
| PERM-EVT-030 | `sale_subscription.manage.own` | Đăng ký thông báo mở bán | Own | Không |

**MOD-03 MAP — Seat Map Engine** ([nguồn](../06-modules/03-seat-map-engine/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-MAP-002 | `seat_map.read` | Đọc sơ đồ/version (kể cả draft) | Assigned | Không |
| PERM-MAP-009 | `seat_map.read.public` | Xem sơ đồ đã publish của suất diễn công khai | Allow | Không |

**MOD-04 BKG — Real-time Booking Engine** ([nguồn](../06-modules/04-booking-engine/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-BKG-001 | `seat.read` | Xem trạng thái ghế (snapshot/delta) | Allow | Không |

**MOD-07 PRC — Dynamic Pricing Engine** ([nguồn](../06-modules/07-dynamic-pricing/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-PRC-001 | `price.read.public` | Xem giá hiện hành công khai | Allow | Không |
| PERM-PRC-009 | `price_history.read.public` | Xem lịch sử giá công khai | Allow | Không |
| PERM-PRC-030 | `price_snapshot.read` | Xem ảnh chụp giá của đơn | Conditional | Có |

**MOD-09 TKT — Ticket Issuance & Check-in** ([nguồn](../06-modules/09-ticket-checkin/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-TKT-011 | `ticket.verify.assigned` | ticket · verify | Assigned | Có |
| PERM-TKT-012 | `ticket.checkin.assigned` | ticket · checkin | Assigned | Có |
| PERM-TKT-013 | `checkin_stats.read` | checkin_stats · read | Assigned | Không |
| PERM-TKT-018 | `checkin.read` | checkin · read | Assigned | Có |
| PERM-TKT-022 | `ticket.checkin_manual.assigned` | ticket · checkin_manual | Assigned | Có |
| PERM-TKT-023 | `checkin_exception.request.assigned` | checkin_exception · request | Assigned | Có |
| PERM-TKT-028 | `support_case.read` | support_case · read | Assigned | Có |
| PERM-TKT-029 | `support_case.handle` | support_case · self_assign/reply/attach/transition/resolve | Assigned | Có |
| PERM-TKT-031 | `support_case.escalate` | support_case · escalate | Assigned | Có |

**MOD-10 RSL — Ticket Resale Marketplace** ([nguồn](../06-modules/10-resale-marketplace/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-RSL-004 | `resale_listing.list` | Tìm kiếm listing | Allow | Không |

**MOD-11 AIM — AI & Machine Learning** ([nguồn](../06-modules/11-ai-machine-learning/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-AIM-013 | `event_recommendation.read.public` | Gợi ý phổ biến | Allow | Không |
| PERM-AIM-018 | `zone_recommendation.read` | Gợi ý khu vực ngồi | Allow | Không |

**MOD-12 RCV — Adaptive Recovery Engine** ([nguồn](../06-modules/12-adaptive-recovery/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-RCV-001 | `incident.report` | Báo cáo sự cố | Assigned | Có |
| PERM-RCV-002 | `incident.read` | Xem sự cố | Conditional | Không |
| PERM-RCV-025 | `incident.activity.create` | Ghi tiến độ sự cố | Assigned | Có |

**MOD-14 OPS — Infrastructure & DevOps** ([nguồn](../06-modules/14-infrastructure-devops/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-OPS-010 | `notification.read.own` | Xem hộp thông báo của mình (API-OPS-024; SCR-OPS-012) | Own | Không |
| PERM-OPS-011 | `notification.update.own` | Đánh dấu đã đọc thông báo của mình (API-OPS-025, API-OPS-026) | Own | Không |

**MOD-16 FAE — Fair Access Engine** ([nguồn](../06-modules/16-fair-access-engine/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-FAE-001 | `access_policy.read.public` | Xem tóm tắt chính sách công khai | Allow | Không |
| PERM-FAE-011 | `lottery_draw.verify` | Kiểm chứng kết quả công khai | Allow | Không |

## 10. Hành động không được phép

Role có **420 ô Deny** trong 473 permission. Các hành động cấm quan trọng:

- Sửa đơn, hủy đơn, hoàn tiền, đổi ghế (SOD-05) — không có quyền không-Deny nào trên `booking`/`order`/`refund`/`seat` ngoài xem trạng thái ghế công khai (PERM-BKG-001) ; xem đơn của chính mình (PERM-BKG-006) chỉ có được qua role CUSTOMER gán ngầm, không phải quyền của STAFF.
- Check-in ngoài suất/cổng được phân công hoặc sau khi assignment hết hạn (403 `TKT_ASSIGNMENT_INACTIVE`, BR-TKT-011).
- Check-in lần hai cùng vé khi chưa bật re-entry (INV-006).
- Phát hành lại/thu hồi vé (PERM-TKT-008/009 Deny), cấu hình offline (PERM-TKT-016 Deny).
- Xác nhận hoặc hủy bỏ sự cố (PERM-RCV-003/004 Deny) — chỉ báo cáo.

Ngoài ra áp dụng các hành động **không role nào** được làm (role-overview §5) và nguyên tắc deny-by-default ([access-control.md](access-control.md)).

## 11. Điều kiện cần phê duyệt

Staff chỉ khởi tạo một loại phê duyệt: **ngoại lệ check-in** (PERM-TKT-023, loại `CHECKIN_EXCEPTION`, Organizer/Operator duyệt — người duyệt ≠ Staff gửi). Assignment của Staff do Organizer tạo và tự hết hạn — không cần duyệt nhưng bắt buộc có thời hạn.

Permission còn hiệu lực của role có giá trị `Approval Required` hoặc cột Phê duyệt khác "Không" ở file module (2). Từ đặc tả v2, mọi quyết định duyệt đi qua engine phê duyệt chung MOD-01 (`approval_requests`, loại đối tượng theo registry D9 — [role-overview §7](role-overview.md#7-engine-phê-duyệt-và-registry-đối-tượng)):

| PERM | Code | Giá trị của role | Phê duyệt (nguyên văn module) |
|---|---|---|---|
| PERM-ACC-013 | `organization.create` | Conditional | Admin duyệt (PERM-ACC-016) |
| PERM-TKT-023 | `checkin_exception.request.assigned` | Assigned | — (tạo approval request) |

## 12. Quan hệ với role khác

| Role | Quan hệ |
|---|---|
| ROLE-03 ORGANIZER | Mời Staff và phân công suất/cổng (PERM-TKT-015, PERM-ACC-021) |
| ROLE-04 VENUE_MANAGER | Cấu hình cổng Staff làm việc |
| ROLE-07 OPERATOR | Nhận báo cáo sự cố từ Staff; cấu hình check-in offline (P1) |
| ROLE-02 CUSTOMER | Người được quét vé |

```mermaid
flowchart LR
    ORG["ROLE-03 Organizer"] -->|"phân công suất, cổng"| ST["ROLE-05 Staff"]
    VM["ROLE-04 Venue Manager"] -->|"cấu hình cổng"| ST
    ST -->|"check-in vé"| CU["ROLE-02 Customer"]
    ST -->|"báo cáo sự cố"| OP["ROLE-07 Operator"]
```

## 13. User Journey

```mermaid
journey
    title Staff trong một ca soát vé
    section Trước giờ mở cửa
      Nhận lời mời và chấp nhận: 4: Staff
      Đăng nhập trang staff và chọn cổng: 4: Staff
    section Mở cửa
      Quét QR và xem kết quả hợp lệ: 5: Staff
      Từ chối vé đã check-in hoặc bị khóa: 3: Staff
      Theo dõi thống kê check-in của cổng: 4: Staff
    section Sự cố
      Báo cáo ghế hỏng tại khu vực: 3: Staff, Operator
    section Sau suất diễn
      Assignment tự hết hạn sau 24 giờ: 5: Staff
```

## 14. Tình huống ngoại lệ

| Tình huống | Xử lý mong đợi | Nguồn |
|---|---|---|
| Hai cổng quét cùng một vé đồng thời | Unique check-in `ACCEPTED` (INV-006), cổng thứ hai nhận "đã check-in" | EC-TKT-001 |
| Khách đưa ảnh chụp QR động | QR hết hiệu lực theo phiên bản/thời gian, từ chối | EC-TKT-002 |
| Assignment hết hạn giữa ca | Organizer gia hạn; suất hoãn được tính lại hạn tự động | EC-TKT-006, EC-ACC-016 |
| Quét vé `LOCKED` (đang chờ phục hồi hoặc niêm yết) | Từ chối, hướng dẫn khách tới quầy hỗ trợ | EC-TKT-014 |
| Mất mạng tại cổng khi offline chưa bật | Không chấp nhận vé khi không xác minh được | EC-TKT-011 |
| Staff bị gỡ giữa ca | Quyền mất trong ≤ 60 giây sau khi thu hồi | EC-ACC-017 |

## 15. Yêu cầu Audit Log

Mỗi lần check-in ghi bản ghi `checkins` (kèm `staff_user_id`, cổng, kết quả); chấp nhận thủ công (`checkin.override`) và báo cáo sự cố ghi `audit_logs`. Staff không đọc audit log.

Permission còn hiệu lực của role có cột Audit = "Có"/"Bắt buộc" ở file module: **27**.

| Module | PERM phải ghi `audit_logs` |
|---|---|
| MOD-01 ACC | PERM-ACC-002 `auth.login`, PERM-ACC-003 `auth.logout.own`, PERM-ACC-004 `email.verify.own`, PERM-ACC-005 `password.reset`, PERM-ACC-006 `password.change.own`, PERM-ACC-008 `profile.update.own`, PERM-ACC-009 `mfa.manage.own`, PERM-ACC-010 `session.manage.own`, PERM-ACC-011 `device.manage.own`, PERM-ACC-013 `organization.create`, PERM-ACC-020 `member.remove.organization`, PERM-ACC-033 `otp.send`, PERM-ACC-034 `auth.oauth.login`, PERM-ACC-035 `auth.logout_all.own`, PERM-ACC-036 `profile_preference.manage.own`, PERM-ACC-038 `account.close.own` |
| MOD-07 PRC | PERM-PRC-030 `price_snapshot.read` |
| MOD-09 TKT | PERM-TKT-011 `ticket.verify.assigned`, PERM-TKT-012 `ticket.checkin.assigned`, PERM-TKT-018 `checkin.read`, PERM-TKT-022 `ticket.checkin_manual.assigned`, PERM-TKT-023 `checkin_exception.request.assigned`, PERM-TKT-028 `support_case.read`, PERM-TKT-029 `support_case.handle`, PERM-TKT-031 `support_case.escalate` |
| MOD-12 RCV | PERM-RCV-001 `incident.report`, PERM-RCV-025 `incident.activity.create` |

Định dạng bản ghi, retention và quyền đọc audit: [audit-logging.md](../15-security/audit-logging.md).

## 16. Least Privilege và Separation of Duties

- Role hẹp nhất trong các role nội bộ: 14 quyền đặc thù, đều Assigned hoặc đọc.
- Quyền có thời hạn tự động (BR-ACC-026) — không phụ thuộc việc nhớ thu hồi sau sự kiện.
- SOD-05 được thực thi bằng ma trận (không có permission ghi đơn/hoàn tiền/ghế) và test quét ma trận ([authorization-security §3](../15-security/authorization-security.md#3-separation-of-duties--điểm-thực-thi)).
- PII tối thiểu: tên che một phần, không email/SĐT (data-protection §3).

- Phạm vi phát hành: Phase 2 — check-in MOD-09; DM-OPEN-03 đề xuất có role từ Phase 2 (chưa chốt). Câu hỏi thời điểm có role Staff, Accountant, Venue Manager, Super Admin theo lộ trình 5 phase được theo dõi tại DM-OPEN-03 ([domain-model.md](../08-system-design/domain-model.md)) và [README.md](README.md) §5.

## 17. Liên kết

- [role-overview.md](role-overview.md) — tổng quan 10 role, SoD SOD-01..07
- [permission-matrix.md](permission-matrix.md) — ma trận 473 permission
- [access-control.md](access-control.md) · [data-ownership.md](data-ownership.md) · [organization-access.md](organization-access.md)
- [authorization-security.md](../15-security/authorization-security.md) · [data-protection.md](../15-security/data-protection.md)

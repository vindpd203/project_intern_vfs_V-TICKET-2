# Data Dictionary — V-TICKET 2.0

> Danh mục bảng theo thiết kế module. Đối chiếu dữ liệu đang triển khai với [migration Identity](../../Backend/db/migrations/).
> Bảng được **trích tự động** bằng script từ khối Mermaid `erDiagram` của từng module (đồng bộ đặc tả v2, 20/12/2026); cột "Cột khóa / trạng thái" chỉ hiển thị cột PK/FK/UK và cột trạng thái/loại theo thứ tự module khai báo (tối đa 8), `+N cột` = số cột còn lại. Định nghĩa đầy đủ (null, default, CHECK, index) nằm ở file module được liên kết — file này **không** định nghĩa lại (trừ bảng Shared Kernel ở §3).
> Schema PostgreSQL đề xuất theo bounded context: [database-overview.md §3](database-overview.md#3-schema-theo-bounded-context). Ràng buộc: [constraints.md](constraints.md). Quan hệ: [relationships.md](relationships.md). Owner: [domain-model §2](../08-system-design/domain-model.md#2-thực-thể-chính-và-module-sở-hữu).

## 1. Thống kê

| Module | Tên | Schema | Số bảng sở hữu |
|---|---|---|---|
| MOD-01 | ACC Account & Identity | `identity` | 28 |
| MOD-02 | EVT Event Management | `catalog` | 26 |
| MOD-03 | MAP Seat Map Engine | `layout` | 9 |
| MOD-04 | BKG Booking Engine | `booking` | 7 |
| MOD-05 | WRM Virtual Waiting Room | `booking` | 4 |
| MOD-06 | SSA Smart Seat Allocation | `allocation` | 4 |
| MOD-07 | PRC Dynamic Pricing | `pricing` | 8 |
| MOD-08 | PAY Wallet & Payment | `payment` | 19 |
| MOD-09 | TKT Ticket & Check-in | `ticketing` | 13 |
| MOD-10 | RSL Resale Marketplace | `ticketing` | 4 |
| MOD-11 | AIM AI & Machine Learning | `intelligence` | 9 |
| MOD-12 | RCV Adaptive Recovery | `recovery` | 8 |
| MOD-13 | LAB Performance Laboratory | `lab` | 4 |
| MOD-14 | OPS Infrastructure & DevOps | `ops` | 9 |
| MOD-15 | GSO Global Seat Optimization | `allocation` | 5 |
| MOD-16 | FAE Fair Access Engine | `booking` | 13 |
| MOD-17 | FRG Predictive Seat Fragmentation | `allocation` | 4 |
| MOD-18 | REC Explainable Recommendation | `allocation` | 3 |
| MOD-19 | TWN Event Digital Twin | `sim` | 5 |
| MOD-20 | TTM Transaction Time Machine | `recovery` | 5 |
| — | Shared Kernel | `kernel` | 5 |
| **Tổng** | | | **187 bảng module + 5 bảng kernel = 192** |

Kiểm tra độ phủ: script đối chiếu danh sách bảng trích từ 20 file `data-model.md` với các dòng của §2 — **187/187 bảng module (100%)** có mặt; 5 bảng kernel ở §3. Bảng Deprecated vẫn được liệt kê và đánh dấu: `plan_approvals` (MOD-12, **Deprecated (ADR-014)** → `approval_requests`/`approval_steps`).

Ngoài ra có **5 bảng "bản sao cấu trúc"** trong schema cô lập (không tính vào tổng vì cùng định nghĩa với bảng gốc): `sim.allocation_requests` (SSA), `sim.fragmentation_snapshots` (FRG), `lab.allocation_batches`, `lab.allocation_batch_items`, `lab.allocation_batch_runs` (GSO dry-run) — xem §4. Schema sandbox tạm `ttm_sandbox_<sessionId>` của MOD-20 bị drop sau 7 ngày.

## 2. Danh mục bảng theo module

### 2.1. MOD-01 ACC Account & Identity — schema `identity` (28 bảng)

| Bảng | Mục đích | Cột khóa / trạng thái | Nguồn |
|---|---|---|---|
| `users` | Tài khoản người dùng (email chuẩn hóa, trạng thái, lý do khóa, ẩn danh khi xóa) | `id` uuid PK, `email_normalized` citext UK, `phone_normalized` text UK, `status` text (+14 cột) | [data-model](../06-modules/01-account-identity/data-model.md) |
| `user_credentials` | Hash mật khẩu Argon2id, tách bảng để giới hạn quyền SELECT | `user_id` uuid PK (+2 cột) | [data-model](../06-modules/01-account-identity/data-model.md) |
| `verification_tokens` | Token một lần: xác minh email, đặt lại mật khẩu, đổi email, mở lại tài khoản tự khóa | `id` uuid PK, `user_id` uuid FK, `token_hash` bytea UK, `purpose` text (+3 cột) | [data-model](../06-modules/01-account-identity/data-model.md) |
| `mfa_factors` | Yếu tố TOTP, secret mã hóa, recovery code | `id` uuid PK, `user_id` uuid FK, `type` text (+4 cột) | [data-model](../06-modules/01-account-identity/data-model.md) |
| `devices` | Thiết bị đã đăng nhập | `id` uuid PK, `user_id` uuid FK, `device_key_hash` bytea UK (+5 cột) | [data-model](../06-modules/01-account-identity/data-model.md) |
| `sessions` | Phiên đăng nhập (phương thức, mức rủi ro) | `id` uuid PK, `user_id` uuid FK, `device_id` uuid FK, `status` text (+7 cột) | [data-model](../06-modules/01-account-identity/data-model.md) |
| `refresh_tokens` | Refresh token xoay vòng theo family (ADR-011) | `id` uuid PK, `session_id` uuid FK, `token_hash` bytea UK, `status` text (+4 cột) | [data-model](../06-modules/01-account-identity/data-model.md) |
| `organizations` | Tổ chức (ban tổ chức/địa điểm), chủ sở hữu, xác minh qua engine phê duyệt | `id` uuid PK, `type` text, `status` text (+8 cột) | [data-model](../06-modules/01-account-identity/data-model.md) |
| `organization_members` | Thành viên tổ chức (ACTIVE/SUSPENDED) | `id` uuid PK, `organization_id` uuid FK, `user_id` uuid FK, `status` text (+3 cột) | [data-model](../06-modules/01-account-identity/data-model.md) |
| `organization_invitations` | Lời mời tham gia tổ chức | `id` uuid PK, `organization_id` uuid FK, `token_hash` bytea UK, `status` text (+5 cột) | [data-model](../06-modules/01-account-identity/data-model.md) |
| `roles` | 10 role cố định (seed), giới hạn phiên theo role | `code` text PK (+4 cột) | [data-model](../06-modules/01-account-identity/data-model.md) |
| `permissions` | Danh mục permission `PERM-<CODE>-NNN` (seed) | `code` text PK, `perm_id` text UK (+1 cột) | [data-model](../06-modules/01-account-identity/data-model.md) |
| `role_permissions` | Ánh xạ role → permission | `role_code` text PK, `permission_code` text PK | [data-model](../06-modules/01-account-identity/data-model.md) |
| `role_assignments` | Scoped RBAC: role + scope + tài nguyên (GATE/SEAT_MAP) + thời hạn | `id` uuid PK, `user_id` uuid FK, `role_code` text FK, `request_id` uuid FK, `status` text (+10 cột) | [data-model](../06-modules/01-account-identity/data-model.md) |
| `role_assignment_requests` | Yêu cầu gán ADMIN/SUPER_ADMIN chờ người thứ hai duyệt (SOD-04) | `id` uuid PK, `target_user_id` uuid FK, `status` text (+7 cột) | [data-model](../06-modules/01-account-identity/data-model.md) |
| `break_glass_grants` | Phiên truy cập khẩn cấp ≤ 60 phút | `id` uuid PK, `user_id` uuid FK (+4 cột) | [data-model](../06-modules/01-account-identity/data-model.md) |
| `user_profiles` | Hồ sơ cá nhân hóa: sở thích sự kiện, vị trí ghế, nhu cầu tiếp cận (có đồng ý) | `user_id` uuid PK (+12 cột) | [data-model](../06-modules/01-account-identity/data-model.md) |
| `notification_preferences` | Ma trận loại thông báo × kênh; MOD-14 đọc qua `IdentityQueryService` | `user_id` uuid PK, `category` text PK, `channel` text PK (+2 cột) | [data-model](../06-modules/01-account-identity/data-model.md) |
| `login_history` | Mọi lần thử đăng nhập, tín hiệu rủi ro (append-only, 180 ngày) | `id` uuid PK, `user_id` uuid FK (+11 cột) | [data-model](../06-modules/01-account-identity/data-model.md) |
| `otp_challenges` | Mã OTP SĐT/đăng nhập/step-up (lưu hash, tối đa 5 lần thử) | `id` uuid PK, `user_id` uuid FK, `purpose` text (+7 cột) | [data-model](../06-modules/01-account-identity/data-model.md) |
| `external_identities` | Liên kết danh tính ngoài (Google) | `id` uuid PK, `user_id` uuid FK (+4 cột) | [data-model](../06-modules/01-account-identity/data-model.md) |
| `account_closure_requests` | Yêu cầu tự khóa/xóa tài khoản | `id` uuid PK, `user_id` uuid FK, `type` text, `status` text (+4 cột) | [data-model](../06-modules/01-account-identity/data-model.md) |
| `organization_ownership_transfers` | Chuyển quyền sở hữu tổ chức | `id` uuid PK, `organization_id` uuid FK, `status` text (+4 cột) | [data-model](../06-modules/01-account-identity/data-model.md) |
| `account_violations` | Hồ sơ vi phạm tài khoản và xử lý (cảnh báo/khóa) | `id` uuid PK, `user_id` uuid FK, `status` text (+10 cột) | [data-model](../06-modules/01-account-identity/data-model.md) |
| `role_permission_changes` | Yêu cầu thay đổi ánh xạ role → permission (qua phê duyệt) | `id` uuid PK, `role_code` text FK, `status` text (+6 cột) | [data-model](../06-modules/01-account-identity/data-model.md) |
| `approval_policies` | Chính sách phê duyệt theo loại đối tượng (1–2 cấp, ngưỡng tiền, TTL) | `subject_type` text PK, `version` int PK, `status` text (+8 cột) | [data-model](../06-modules/01-account-identity/data-model.md) |
| `approval_requests` | Yêu cầu phê duyệt chung cho mọi module (engine phê duyệt) | `id` uuid PK, `status` text (+17 cột) | [data-model](../06-modules/01-account-identity/data-model.md) |
| `approval_steps` | Bước duyệt từng cấp; người duyệt ≠ người yêu cầu | `id` uuid PK, `request_id` uuid FK, `decision` text (+6 cột) | [data-model](../06-modules/01-account-identity/data-model.md) |

### 2.2. MOD-02 EVT Event Management — schema `catalog` (26 bảng)

| Bảng | Mục đích | Cột khóa / trạng thái | Nguồn |
|---|---|---|---|
| `venues` | Địa điểm tổ chức thuộc một organization | `id` uuid PK, `status` text (+10 cột) | [data-model](../06-modules/02-event-management/data-model.md) |
| `events` | Sự kiện, 14 trạng thái (domain-model §3.1) | `id` uuid PK, `venue_id` uuid FK, `slug` text UK, `primary_category_id` uuid FK, `status` text (+19 cột) | [data-model](../06-modules/02-event-management/data-model.md) |
| `performances` | Suất diễn gắn một `seat_map_version` | `id` uuid PK, `event_id` uuid FK, `venue_id` uuid FK, `status` text (+15 cột) | [data-model](../06-modules/02-event-management/data-model.md) |
| `ticket_tiers` | Hạng vé (STANDARD, FREE, GROUP, MEMBER, EARLY_BIRD, INVITATION) và giá niêm yết | `id` uuid PK, `event_id` uuid FK, `kind` text, `status` text (+20 cột) | [data-model](../06-modules/02-event-management/data-model.md) |
| `tier_allocations` | Gán hạng vé cho section/row/seat/khu đứng theo suất | `id` uuid PK, `performance_id` uuid FK, `ticket_tier_id` uuid FK (+3 cột) | [data-model](../06-modules/02-event-management/data-model.md) |
| `tier_quotas` | Hạn mức bán, holdback, quota vé mời theo suất × hạng vé | `performance_id` uuid PK, `ticket_tier_id` uuid PK (+4 cột) | [data-model](../06-modules/02-event-management/data-model.md) |
| `sales_phases` | Đợt mở bán (PRESALE, PUBLIC, MEMBER, INVITE_CODE) không chồng lấn | `id` uuid PK, `performance_id` uuid FK, `status` text (+16 cột) | [data-model](../06-modules/02-event-management/data-model.md) |
| `event_policies` | Chính sách SALES/REFUND/TERMS bất biến theo version | `id` uuid PK, `event_id` uuid FK, `kind` text (+4 cột) | [data-model](../06-modules/02-event-management/data-model.md) |
| `event_reviews` | Kết quả duyệt sự kiện (tham chiếu `approval_request_id`) | `id` uuid PK, `event_id` uuid FK, `decision` text (+5 cột) | [data-model](../06-modules/02-event-management/data-model.md) |
| `event_cancellation_requests` | Yêu cầu hủy sự kiện chờ duyệt (EVENT_CANCELLATION) | `id` uuid PK, `event_id` uuid FK, `idempotency_key` text UK, `status` text (+7 cột) | [data-model](../06-modules/02-event-management/data-model.md) |
| `performance_sales_stats` | Projection doanh số theo suất × hạng vé | `performance_id` uuid PK, `ticket_tier_id` uuid PK (+8 cột) | [data-model](../06-modules/02-event-management/data-model.md) |
| `event_categories` | Danh mục sự kiện (tối đa 2 cấp) | `id` uuid PK, `code` text UK, `parent_id` uuid FK, `status` text (+2 cột) | [data-model](../06-modules/02-event-management/data-model.md) |
| `event_media` | Banner, poster, video, gallery của sự kiện | `id` uuid PK, `event_id` uuid FK, `type` text (+4 cột) | [data-model](../06-modules/02-event-management/data-model.md) |
| `event_artists` | Nghệ sĩ/diễn giả/khách mời | `id` uuid PK, `event_id` uuid FK (+6 cột) | [data-model](../06-modules/02-event-management/data-model.md) |
| `event_sponsors` | Nhà tài trợ theo hạng | `id` uuid PK, `event_id` uuid FK (+5 cột) | [data-model](../06-modules/02-event-management/data-model.md) |
| `event_follows` | Khách theo dõi ban tổ chức | `user_id` uuid PK, `organization_id` uuid PK (+1 cột) | [data-model](../06-modules/02-event-management/data-model.md) |
| `event_favorites` | Sự kiện yêu thích của khách | `user_id` uuid PK, `event_id` uuid PK (+1 cột) | [data-model](../06-modules/02-event-management/data-model.md) |
| `sale_subscriptions` | Đăng ký nhận thông báo mở bán | `id` uuid PK, `event_id` uuid FK, `status` text (+4 cột) | [data-model](../06-modules/02-event-management/data-model.md) |
| `venue_zones` | Khu của địa điểm (sức chứa, chỗ tiếp cận) | `id` uuid PK, `venue_id` uuid FK, `status` text (+4 cột) | [data-model](../06-modules/02-event-management/data-model.md) |
| `venue_gates` | Cổng vật lý của địa điểm (nguồn sinh `gates` theo suất) | `id` uuid PK, `venue_id` uuid FK, `type` text, `status` text (+4 cột) | [data-model](../06-modules/02-event-management/data-model.md) |
| `venue_amenities` | Tiện ích của địa điểm | `id` uuid PK, `venue_id` uuid FK, `type` text (+3 cột) | [data-model](../06-modules/02-event-management/data-model.md) |
| `venue_schedules` | Lịch sử dụng/bảo trì/giữ chỗ địa điểm | `id` uuid PK, `venue_id` uuid FK, `type` text, `status` text (+5 cột) | [data-model](../06-modules/02-event-management/data-model.md) |
| `event_invitations` | Vé mời phát hành từ ghế `RESERVED` (đơn 0 đồng) | `id` uuid PK, `performance_id` uuid FK, `ticket_tier_id` uuid FK, `status` text (+8 cột) | [data-model](../06-modules/02-event-management/data-model.md) |
| `promotions` | Cấu hình chương trình khuyến mãi (không chứa bộ đếm — D18) | `id` uuid PK, `event_id` uuid FK, `status` text (+16 cột) | [data-model](../06-modules/02-event-management/data-model.md) |
| `vouchers` | Mã voucher thuộc một promotion (cấu hình) | `id` uuid PK, `promotion_id` uuid FK, `code` text UK, `status` text (+1 cột) | [data-model](../06-modules/02-event-management/data-model.md) |
| `promotion_stats` | Projection thống kê khuyến mãi theo ngày (dựng từ `voucher_redemptions`) | `promotion_id` uuid PK, `stat_date` date PK (+5 cột) | [data-model](../06-modules/02-event-management/data-model.md) |

### 2.3. MOD-03 MAP Seat Map Engine — schema `layout` (9 bảng)

| Bảng | Mục đích | Cột khóa / trạng thái | Nguồn |
|---|---|---|---|
| `seat_maps` | Sơ đồ ghế của venue | `id` uuid PK, `venue_id` uuid FK (+7 cột) | [data-model](../06-modules/03-seat-map-engine/data-model.md) |
| `seat_map_versions` | Phiên bản sơ đồ; `PUBLISHED` bất biến (INV-008) | `id` uuid PK, `seat_map_id` uuid FK, `status` string (+15 cột) | [data-model](../06-modules/03-seat-map-engine/data-model.md) |
| `map_sections` | Khu SEATED/STANDING, `price_zone` | `id` uuid PK, `version_id` uuid FK, `layer_id` uuid FK, `kind` string (+12 cột) | [data-model](../06-modules/03-seat-map-engine/data-model.md) |
| `map_rows` | Hàng ghế | `id` uuid PK, `version_id` uuid FK, `section_id` uuid FK (+4 cột) | [data-model](../06-modules/03-seat-map-engine/data-model.md) |
| `map_seats` | Ghế vật lý (tọa độ, loại, nhãn, `view_restriction`) | `id` uuid PK, `version_id` uuid FK, `section_id` uuid FK, `row_id` uuid FK (+14 cột) | [data-model](../06-modules/03-seat-map-engine/data-model.md) |
| `map_elements` | Sân khấu, lối đi, vật cản | `id` uuid PK, `version_id` uuid FK, `layer_id` uuid FK (+6 cột) | [data-model](../06-modules/03-seat-map-engine/data-model.md) |
| `map_layers` | Lớp hiển thị trong Seat Map Studio | `id` uuid PK, `version_id` uuid FK (+3 cột) | [data-model](../06-modules/03-seat-map-engine/data-model.md) |
| `seat_map_revisions` | Lịch sử thao tác chỉnh sửa bản nháp (undo/restore) | `id` uuid PK, `version_id` uuid FK (+3 cột) | [data-model](../06-modules/03-seat-map-engine/data-model.md) |
| `seat_map_change_requests` | Yêu cầu đổi sơ đồ đang bán (SEAT_MAP_CHANGE, WF-GEN-021) | `id` uuid PK, `seat_map_id` uuid FK, `status` string, `decision` string (+3 cột) | [data-model](../06-modules/03-seat-map-engine/data-model.md) |

### 2.4. MOD-04 BKG Booking Engine — schema `booking` (7 bảng)

| Bảng | Mục đích | Cột khóa / trạng thái | Nguồn |
|---|---|---|---|
| `performance_seats` | Tồn kho ghế theo suất — nguồn sự thật 8 trạng thái ghế (ADR-002) | `id` uuid PK, `performance_id` uuid FK, `map_seat_id` uuid FK, `ticket_tier_id` uuid FK, `hold_id` uuid FK, `order_item_id` uuid FK, `status` varchar, `block_reason` varchar (+9 cột) | [data-model](../06-modules/04-booking-engine/data-model.md) |
| `seat_holds` | Lượt giữ ghế có TTL (CUSTOMER/RECOVERY/ALLOCATION) | `id` uuid PK, `performance_id` uuid FK, `user_id` uuid FK, `hold_type` varchar, `status` varchar (+13 cột) | [data-model](../06-modules/04-booking-engine/data-model.md) |
| `seat_hold_items` | Ghế trong một hold | `id` uuid PK, `hold_id` uuid FK, `performance_id` uuid FK, `performance_seat_id` uuid FK, `zone_inventory_id` uuid FK (+4 cột) | [data-model](../06-modules/04-booking-engine/data-model.md) |
| `orders` | Đơn hàng một suất diễn (INV-014); đơn 0 đồng `PAID` không cần payment (D7) | `id` uuid PK, `user_id` uuid FK, `performance_id` uuid FK, `hold_id` uuid FK, `status` varchar (+19 cột) | [data-model](../06-modules/04-booking-engine/data-model.md) |
| `order_items` | Dòng vé của đơn, giá đã tính lại phía server | `id` uuid PK, `order_id` uuid FK, `performance_id` uuid FK, `performance_seat_id` uuid FK, `zone_inventory_id` uuid FK, `ticket_tier_id` uuid FK, `replaces_item_id` uuid FK, `status` varchar (+6 cột) | [data-model](../06-modules/04-booking-engine/data-model.md) |
| `performance_zone_inventories` | Bộ đếm tồn kho theo khu × hạng vé (held/sold/blocked/reserved) | `id` uuid PK, `performance_id` uuid FK, `map_section_id` uuid FK, `ticket_tier_id` uuid FK (+7 cột) | [data-model](../06-modules/04-booking-engine/data-model.md) |
| `order_anomalies` | Đơn bất thường (đã trả tiền chưa có vé, lệch trạng thái) chờ xử lý | `id` uuid PK, `order_id` uuid FK, `status` varchar (+10 cột) | [data-model](../06-modules/04-booking-engine/data-model.md) |

### 2.5. MOD-05 WRM Virtual Waiting Room — schema `booking` (4 bảng)

| Bảng | Mục đích | Cột khóa / trạng thái | Nguồn |
|---|---|---|---|
| `queue_rooms` | Phòng chờ theo suất diễn | `id` uuid PK, `performance_id` uuid FK, `sales_phase_id` uuid FK, `status` text (+10 cột) | [data-model](../06-modules/05-virtual-waiting-room/data-model.md) |
| `queue_entries` | Lượt xếp hàng của khách (7 trạng thái, gồm `SKIPPED`) | `id` uuid PK, `room_id` uuid FK, `user_id` uuid FK, `status` text (+9 cột) | [data-model](../06-modules/05-virtual-waiting-room/data-model.md) |
| `admission_tokens` | Token vào trang chọn ghế (TTL 600 s) | `id` uuid PK, `entry_id` uuid FK, `user_id` uuid FK (+3 cột) | [data-model](../06-modules/05-virtual-waiting-room/data-model.md) |
| `queue_room_metrics` | Chuỗi số liệu tổng hợp của phòng chờ (không PII) | `room_id` uuid FK (+6 cột) | [data-model](../06-modules/05-virtual-waiting-room/data-model.md) |

### 2.6. MOD-06 SSA Smart Seat Allocation — schema `allocation` (4 bảng)

| Bảng | Mục đích | Cột khóa / trạng thái | Nguồn |
|---|---|---|---|
| `allocation_requests` | Log yêu cầu gợi ý/phân bổ ghế (selection mode) | `id` uuid PK, `performance_id` uuid FK, `user_id` uuid FK, `batch_id` uuid FK, `retry_of_request_id` uuid FK, `alternative_of_request_id` uuid FK, `selected_result_id` uuid FK, `status` varchar (+8 cột) | [data-model](../06-modules/06-smart-seat-allocation/data-model.md) |
| `allocation_results` | Tối đa 5 phương án của một request (bất biến) | `id` uuid PK, `request_id` uuid FK (+11 cột) | [data-model](../06-modules/06-smart-seat-allocation/data-model.md) |
| `allocation_policies` | Trọng số chấm điểm, mode bật theo sự kiện/nền tảng | `id` uuid PK, `event_id` uuid FK (+5 cột) | [data-model](../06-modules/06-smart-seat-allocation/data-model.md) |
| `allocation_suspensions` | Tạm dừng gợi ý theo suất | `id` uuid PK, `performance_id` uuid FK, `status` varchar (+2 cột) | [data-model](../06-modules/06-smart-seat-allocation/data-model.md) |

### 2.7. MOD-07 PRC Dynamic Pricing — schema `pricing` (8 bảng)

| Bảng | Mục đích | Cột khóa / trạng thái | Nguồn |
|---|---|---|---|
| `price_tables` | Phiên bản bảng giá theo tier/suất | `id` uuid PK, `performance_id` uuid FK, `ticket_tier_id` uuid FK, `status` varchar (+9 cột) | [data-model](../06-modules/07-dynamic-pricing/data-model.md) |
| `price_rules` | Quy tắc giá theo khu/hàng/ghế/đợt/hạng thành viên | `id` uuid PK, `price_table_id` uuid FK (+3 cột) | [data-model](../06-modules/07-dynamic-pricing/data-model.md) |
| `price_history` | Lịch sử giá (append-only) | `id` uuid PK, `price_table_id` uuid FK, `performance_id` uuid FK, `ticket_tier_id` uuid FK, `price_adjustment_id` uuid FK (+8 cột) | [data-model](../06-modules/07-dynamic-pricing/data-model.md) |
| `price_locks` | Khóa theo (seat_hold_item_id, unit_index), một đơn vị vé | `id` uuid PK, `seat_hold_id` uuid FK, `seat_hold_item_id` uuid FK, `price_history_id` uuid FK, `status` varchar (+8 cột) | [data-model](../06-modules/07-dynamic-pricing/data-model.md) |
| `pricing_policies` | Chính sách định giá động (cần phê duyệt PRICING_POLICY) | `id` uuid PK, `event_id` uuid FK, `performance_id` uuid FK, `status` varchar (+8 cột) | [data-model](../06-modules/07-dynamic-pricing/data-model.md) |
| `price_adjustments` | Lịch sử đề xuất/áp dụng điều chỉnh giá động (append-only) | `id` uuid PK, `pricing_policy_id` uuid FK, `performance_id` uuid FK, `outcome` varchar (+8 cột) | [data-model](../06-modules/07-dynamic-pricing/data-model.md) |
| `pricing_usage_counters` | Bộ đếm lượt/ngân sách đã dùng của promotion/voucher (D18) | `subject_type` varchar PK, `subject_id` uuid PK (+4 cột) | [data-model](../06-modules/07-dynamic-pricing/data-model.md) |
| `voucher_redemptions` | Lượt dùng khuyến mãi theo đơn | `id` uuid PK, `promotion_id` uuid FK, `voucher_id` uuid FK, `order_id` uuid FK, `user_id` uuid FK, `status` varchar (+3 cột) | [data-model](../06-modules/07-dynamic-pricing/data-model.md) |

### 2.8. MOD-08 PAY Wallet & Payment — schema `payment` (19 bảng)

| Bảng | Mục đích | Cột khóa / trạng thái | Nguồn |
|---|---|---|---|
| `wallets` | Ví mô phỏng 1:1 với tài khoản sổ cái 2010 | `id` uuid PK, `ledger_account_id` uuid FK, `status` string (+2 cột) | [data-model](../06-modules/08-wallet-payment/data-model.md) |
| `ledger_accounts` | Hệ thống tài khoản sổ cái kép (gồm escrow theo suất) | `id` uuid PK, `purpose` string, `status` string (+5 cột) | [data-model](../06-modules/08-wallet-payment/data-model.md) |
| `journal_entries` | Bút toán (append-only) | `id` uuid PK, `reverses_entry_id` uuid FK (+4 cột) | [data-model](../06-modules/08-wallet-payment/data-model.md) |
| `ledger_postings` | Dòng Nợ/Có (append-only) | `id` uuid PK, `journal_entry_id` uuid FK, `ledger_account_id` uuid FK (+2 cột) | [data-model](../06-modules/08-wallet-payment/data-model.md) |
| `payments` | Thanh toán đơn / nạp ví | `id` uuid PK, `status` string (+5 cột) | [data-model](../06-modules/08-wallet-payment/data-model.md) |
| `payment_attempts` | Lượt gọi provider mô phỏng | `id` uuid PK, `payment_id` uuid FK, `status` string (+1 cột) | [data-model](../06-modules/08-wallet-payment/data-model.md) |
| `refunds` | Yêu cầu hoàn tiền, surplus_attempt_id chỉ khi DUPLICATE_CHARGE | `id` uuid PK, `payment_id` uuid FK, `batch_id` uuid FK, `status` string (+2 cột) | [data-model](../06-modules/08-wallet-payment/data-model.md) |
| `refund_items` | Vé thuộc refund một phần | `id` uuid PK, `refund_id` uuid FK (+2 cột) | [data-model](../06-modules/08-wallet-payment/data-model.md) |
| `refund_batches` | Lô hoàn tiền hàng loạt (REFUND_BATCH qua engine phê duyệt) | `id` uuid PK, `status` string (+3 cột) | [data-model](../06-modules/08-wallet-payment/data-model.md) |
| `reconciliation_runs` | Lượt đối soát | `id` uuid PK, `status` string (+1 cột) | [data-model](../06-modules/08-wallet-payment/data-model.md) |
| `reconciliation_items` | Chênh lệch phát hiện khi đối soát | `id` uuid PK, `run_id` uuid FK, `status` string (+1 cột) | [data-model](../06-modules/08-wallet-payment/data-model.md) |
| `wallet_holds` | Tạm giữ số dư ví (ví dụ phí chuyển nhượng — D6) | `id` uuid PK, `wallet_id` uuid FK, `purpose` string, `status` string (+3 cột) | [data-model](../06-modules/08-wallet-payment/data-model.md) |
| `payment_receipts` | Biên nhận thanh toán/hoàn tiền (append-only) | `id` uuid PK, `kind` string (+4 cột) | [data-model](../06-modules/08-wallet-payment/data-model.md) |
| `provider_webhook_events` | Webhook từ provider mô phỏng (chống trùng) | `id` uuid PK, `status` string (+2 cột) | [data-model](../06-modules/08-wallet-payment/data-model.md) |
| `settlements` | Quyết toán cho ban tổ chức (SETTLEMENT qua phê duyệt) | `id` uuid PK, `payout_entry_id` uuid FK, `status` string (+3 cột) | [data-model](../06-modules/08-wallet-payment/data-model.md) |
| `settlement_lines` | Dòng chi tiết quyết toán | `id` uuid PK, `settlement_id` uuid FK (+2 cột) | [data-model](../06-modules/08-wallet-payment/data-model.md) |
| `ledger_rebuild_runs` | Lượt dựng lại số dư từ sổ cái | `id` uuid PK, `status` string (+2 cột) | [data-model](../06-modules/08-wallet-payment/data-model.md) |
| `finance_exports` | File xuất dữ liệu tài chính | `id` uuid PK, `status` string (+3 cột) | [data-model](../06-modules/08-wallet-payment/data-model.md) |
| `fee_policies` | Phiên bản chính sách phí nền tảng/chuyển nhượng | `id` uuid PK (+7 cột) | [data-model](../06-modules/08-wallet-payment/data-model.md) |

### 2.9. MOD-09 TKT Ticket & Check-in — schema `ticketing` (13 bảng)

| Bảng | Mục đích | Cột khóa / trạng thái | Nguồn |
|---|---|---|---|
| `tickets` | Một phiên bản vé theo order_item_id, ghế hoặc khu đứng | `id` uuid PK, `performance_seat_id` XOR `zone_inventory_id`, `status`, `replaces_ticket_id` | [data-model](../06-modules/09-ticket-checkin/data-model.md) |
| `ticket_ownerships` | Lịch sử chủ sở hữu (append-only) | `id` uuid PK, `ticket_id` uuid FK (+4 cột) | [data-model](../06-modules/09-ticket-checkin/data-model.md) |
| `checkins` | Log quét VERIFY/CHECKIN (append-only) | `id` uuid PK, `ticket_id` uuid FK, `gate_id` uuid FK, `kid` string FK (+4 cột) | [data-model](../06-modules/09-ticket-checkin/data-model.md) |
| `gates` | Cổng vận hành theo suất (sinh từ `venue_gates`) | `id` uuid PK, `status` string (+6 cột) | [data-model](../06-modules/09-ticket-checkin/data-model.md) |
| `staff_assignments` | Phân công Staff theo suất/cổng | `id` uuid PK, `gate_id` uuid FK, `status` string (+3 cột) | [data-model](../06-modules/09-ticket-checkin/data-model.md) |
| `ticket_signing_keys` | Metadata khóa ký QR (`kid`) | `kid` string PK, `status` string (+1 cột) | [data-model](../06-modules/09-ticket-checkin/data-model.md) |
| `ticket_transfers` | Yêu cầu chuyển nhượng/tặng vé chờ người nhận chấp nhận | `id` uuid PK, `ticket_id` uuid FK, `status` string (+3 cột) | [data-model](../06-modules/09-ticket-checkin/data-model.md) |
| `checkin_exceptions` | Ngoại lệ check-in cần duyệt (CHECKIN_EXCEPTION) | `id` uuid PK, `origin_checkin_id` uuid FK, `status` string (+3 cột) | [data-model](../06-modules/09-ticket-checkin/data-model.md) |
| `gate_dispatches` | Điều phối khách giữa các cổng khi quá tải | `id` uuid PK, `from_gate_id` uuid FK, `to_gate_id` uuid FK, `status` string (+1 cột) | [data-model](../06-modules/09-ticket-checkin/data-model.md) |
| `scan_anomalies` | Bất thường khi quét vé (quét trùng, sai cổng…) | `id` uuid PK, `gate_id` uuid FK, `type` string, `status` string (+1 cột) | [data-model](../06-modules/09-ticket-checkin/data-model.md) |
| `support_cases` | Yêu cầu hỗ trợ khách hàng (chức năng dùng chung) | `id` uuid PK, `status` string (+5 cột) | [data-model](../06-modules/09-ticket-checkin/data-model.md) |
| `support_messages` | Tin nhắn trong yêu cầu hỗ trợ (append-only) | `id` uuid PK, `case_id` uuid FK (+1 cột) | [data-model](../06-modules/09-ticket-checkin/data-model.md) |
| `support_attachments` | Tệp đính kèm hỗ trợ (quét an toàn) | `id` uuid PK, `case_id` uuid FK, `message_id` uuid FK (+1 cột) | [data-model](../06-modules/09-ticket-checkin/data-model.md) |

### 2.10. MOD-10 RSL Resale Marketplace — schema `ticketing` (4 bảng)

| Bảng | Mục đích | Cột khóa / trạng thái | Nguồn |
|---|---|---|---|
| `resale_listings` | Tin bán lại vé | `id` uuid PK, `ticket_id` uuid FK, `performance_id` uuid FK, `seller_user_id` uuid FK, `status` varchar (+6 cột) | [data-model](../06-modules/10-resale-marketplace/data-model.md) |
| `resale_transactions` | Giao dịch bán lại (saga escrow) | `id` uuid PK, `listing_id` uuid FK, `buyer_user_id` uuid FK, `seller_user_id` uuid FK, `risk_case_id` uuid FK, `status` varchar (+9 cột) | [data-model](../06-modules/10-resale-marketplace/data-model.md) |
| `disputes` | Tranh chấp sau bán lại | `id` uuid PK, `resale_transaction_id` uuid FK, `opened_by` uuid FK, `resolved_by` uuid FK, `approved_by` uuid FK, `status` varchar, `outcome` varchar (+4 cột) | [data-model](../06-modules/10-resale-marketplace/data-model.md) |
| `resale_risk_cases` | Hồ sơ rủi ro người bán/mua trên thị trường bán lại | `id` uuid PK, `subject_user_id` uuid FK, `status` varchar (+5 cột) | [data-model](../06-modules/10-resale-marketplace/data-model.md) |

### 2.11. MOD-11 AIM AI & Machine Learning — schema `intelligence` (9 bảng)

| Bảng | Mục đích | Cột khóa / trạng thái | Nguồn |
|---|---|---|---|
| `ml_datasets` | Dataset RAW/CLEANED/FEATURES | `id` uuid PK, `parent_dataset_id` uuid FK, `kind` varchar, `status` varchar (+4 cột) | [data-model](../06-modules/11-ai-machine-learning/data-model.md) |
| `ml_models` | Mô hình theo bài toán | `id` uuid PK (+5 cột) | [data-model](../06-modules/11-ai-machine-learning/data-model.md) |
| `ml_model_versions` | Phiên bản mô hình, promote qua ML_MODEL_VERSION | `id` uuid PK, `model_id` uuid FK, `dataset_id` uuid FK, `status` varchar (+4 cột) | [data-model](../06-modules/11-ai-machine-learning/data-model.md) |
| `predictions` | Kết quả dự báo (partition, giữ 90 ngày) | `id` uuid PK, `model_version_id` uuid FK (+6 cột) | [data-model](../06-modules/11-ai-machine-learning/data-model.md) |
| `anomaly_alerts` | Cảnh báo hành vi bất thường (FAE tiêu thụ) | `id` uuid PK, `status` varchar (+7 cột) | [data-model](../06-modules/11-ai-machine-learning/data-model.md) |
| `report_definitions` | Định nghĩa báo cáo (khung báo cáo dùng chung) | `id` uuid PK, `status` varchar (+4 cột) | [data-model](../06-modules/11-ai-machine-learning/data-model.md) |
| `report_runs` | Lượt chạy báo cáo theo kỳ | `id` uuid PK, `definition_id` uuid FK, `status` varchar (+4 cột) | [data-model](../06-modules/11-ai-machine-learning/data-model.md) |
| `report_exports` | File xuất báo cáo có hạn | `id` uuid PK, `run_id` uuid FK, `status` varchar (+2 cột) | [data-model](../06-modules/11-ai-machine-learning/data-model.md) |
| `analytics_daily_facts` | Read model doanh số theo ngày × suất × khu × hạng (không PII) | `fact_date` date PK, `performance_id` uuid PK, `zone_id` uuid PK, `tier_id` uuid PK (+2 cột) | [data-model](../06-modules/11-ai-machine-learning/data-model.md) |

### 2.12. MOD-12 RCV Adaptive Recovery — schema `recovery` (8 bảng)

| Bảng | Mục đích | Cột khóa / trạng thái | Nguồn |
|---|---|---|---|
| `incidents` | Sự cố vận hành | `id` uuid PK, `reference_code` varchar UK, `type` varchar, `status` varchar (+6 cột) | [data-model](../06-modules/12-adaptive-recovery/data-model.md) |
| `incident_activities` | Dòng thời gian hoạt động của sự cố (append-only) | `id` uuid PK, `incident_id` uuid FK (+3 cột) | [data-model](../06-modules/12-adaptive-recovery/data-model.md) |
| `impact_assessments` | Đánh giá tác động | `id` uuid PK, `incident_id` uuid FK (+2 cột) | [data-model](../06-modules/12-adaptive-recovery/data-model.md) |
| `affected_bookings` | Booking bị ảnh hưởng và cách xử lý | `id` uuid PK, `incident_id` uuid FK (+3 cột) | [data-model](../06-modules/12-adaptive-recovery/data-model.md) |
| `recovery_plans` | Phương án phục hồi (RECOVERY_PLAN qua engine phê duyệt) | `id` uuid PK, `incident_id` uuid FK, `parent_plan_id` uuid FK, `status` varchar (+3 cột) | [data-model](../06-modules/12-adaptive-recovery/data-model.md) |
| `recovery_options` | Phương án con theo chiến lược (bất biến) | `id` uuid PK, `plan_id` uuid FK (+3 cột) | [data-model](../06-modules/12-adaptive-recovery/data-model.md) |
| `recovery_offers` | Đề nghị gửi từng khách | `id` uuid PK, `plan_id` uuid FK, `affected_booking_id` uuid FK, `status` varchar (+1 cột) | [data-model](../06-modules/12-adaptive-recovery/data-model.md) |
| `plan_approvals` | Chữ ký phê duyệt phương án — **Deprecated (ADR-014)** → `approval_requests`/`approval_steps` | `id` uuid PK, `plan_id` uuid FK, `decision` varchar (+2 cột) | [data-model](../06-modules/12-adaptive-recovery/data-model.md) |

### 2.13. MOD-13 LAB Performance Laboratory — schema `lab` (4 bảng)

| Bảng | Mục đích | Cột khóa / trạng thái | Nguồn |
|---|---|---|---|
| `lab.test_scenarios` | Kịch bản benchmark/kiểm thử tải | `id` uuid PK, `type` text, `status` text (+10 cột) | [data-model](../06-modules/13-performance-laboratory/data-model.md) |
| `lab.datasets` | Dataset tổng hợp cho benchmark | `id` uuid PK, `status` text (+5 cột) | [data-model](../06-modules/13-performance-laboratory/data-model.md) |
| `lab.test_runs` | Lượt chạy benchmark (LAB_RUN qua phê duyệt khi phá hủy) | `id` uuid PK, `scenario_id` uuid FK, `dataset_id` uuid FK, `status` text (+8 cột) | [data-model](../06-modules/13-performance-laboratory/data-model.md) |
| `lab.benchmark_results` | Kết quả đo (chỉ số + cấu hình máy) — chưa có số liệu | `id` uuid PK, `run_id` uuid FK (+6 cột) | [data-model](../06-modules/13-performance-laboratory/data-model.md) |

### 2.14. MOD-14 OPS Infrastructure & DevOps — schema `ops` (9 bảng)

| Bảng | Mục đích | Cột khóa / trạng thái | Nguồn |
|---|---|---|---|
| `ops.job_schedules` | Lịch cron theo queue | `id` uuid PK (+9 cột) | [data-model](../06-modules/14-infrastructure-devops/data-model.md) |
| `ops.jobs` | Background job (logic; vật lý theo ADR-008) | `id` uuid PK, `schedule_id` uuid FK, `state` text (+16 cột) | [data-model](../06-modules/14-infrastructure-devops/data-model.md) |
| `ops.notification_templates` | Template thông báo theo loại × kênh × ngôn ngữ, có version | `id` uuid PK, `status` text (+14 cột) | [data-model](../06-modules/14-infrastructure-devops/data-model.md) |
| `ops.notifications` | Thông báo in-app của người nhận (Notification Center) | `id` uuid PK, `template_id` uuid FK (+14 cột) | [data-model](../06-modules/14-infrastructure-devops/data-model.md) |
| `ops.notification_deliveries` | Lượt gửi theo kênh (email/SMS/push), retry | `id` uuid PK, `notification_id` uuid FK, `status` text (+13 cột) | [data-model](../06-modules/14-infrastructure-devops/data-model.md) |
| `ops.feature_flags` | Feature flag nền tảng | `key` text PK (+9 cột) | [data-model](../06-modules/14-infrastructure-devops/data-model.md) |
| `ops.system_limits` | Giới hạn hệ thống cấu hình được (rate limit, trần nền tảng) | `key` text PK (+9 cột) | [data-model](../06-modules/14-infrastructure-devops/data-model.md) |
| `ops.maintenance_windows` | Cửa sổ bảo trì (READ_ONLY/toàn hệ thống) | `id` uuid PK, `status` text (+14 cột) | [data-model](../06-modules/14-infrastructure-devops/data-model.md) |
| `ops.recovery_runs` | Lượt diễn tập/khôi phục từ backup (RTO/RPO) | `id` uuid PK, `status` text (+17 cột) | [data-model](../06-modules/14-infrastructure-devops/data-model.md) |

### 2.15. MOD-15 GSO Global Seat Optimization — schema `allocation` (5 bảng)

| Bảng | Mục đích | Cột khóa / trạng thái | Nguồn |
|---|---|---|---|
| `allocation_batches` | Lô phân bổ nhiều nhóm (OPEN→FINALIZED) | `id` uuid PK, `performance_id` uuid FK, `organization_id` uuid FK, `seat_map_version_id` uuid FK, `objective_profile_id` uuid FK, `selected_run_id` uuid FK, `type` varchar, `status` varchar (+23 cột) | [data-model](../06-modules/15-global-seat-optimization/data-model.md) |
| `allocation_batch_items` | Nhóm khách trong lô | `id` uuid PK, `batch_id` uuid FK, `request_id` uuid FK, `user_id` uuid FK, `assigned_result_id` uuid FK, `status` varchar (+10 cột) | [data-model](../06-modules/15-global-seat-optimization/data-model.md) |
| `allocation_batch_runs` | Lượt chạy solver của lô | `id` uuid PK, `batch_id` uuid FK, `status` varchar (+16 cột) | [data-model](../06-modules/15-global-seat-optimization/data-model.md) |
| `allocation_objective_profiles` | Hồ sơ mục tiêu tối ưu (trọng số, thứ tự ưu tiên, mục tiêu theo khu) | `id` uuid PK, `organization_id` uuid FK, `event_id` uuid FK, `status` varchar (+9 cột) | [data-model](../06-modules/15-global-seat-optimization/data-model.md) |
| `allocation_solver_limits` | Giới hạn solver do Super Admin cấu hình | `id` uuid PK (+6 cột) | [data-model](../06-modules/15-global-seat-optimization/data-model.md) |

### 2.16. MOD-16 FAE Fair Access Engine — schema `booking` (13 bảng)

| Bảng | Mục đích | Cột khóa / trạng thái | Nguồn |
|---|---|---|---|
| `access_policies` | Chính sách phân phối công bằng (FIFO, lottery…) | `id` uuid PK, `sales_phase_id` uuid FK, `performance_id` uuid FK, `organization_id` uuid FK, `status` varchar (+8 cột) | [data-model](../06-modules/16-fair-access-engine/data-model.md) |
| `lottery_draws` | Lượt bốc thăm có seed công bố | `id` uuid PK, `access_policy_id` uuid FK, `status` varchar (+13 cột) | [data-model](../06-modules/16-fair-access-engine/data-model.md) |
| `draw_entries` | Người tham gia bốc thăm | `id` uuid PK, `draw_id` uuid FK, `user_id` uuid FK, `status` varchar (+7 cột) | [data-model](../06-modules/16-fair-access-engine/data-model.md) |
| `quota_buckets` | Hạn ngạch theo nhóm/hạng vé | `id` uuid PK, `access_policy_id` uuid FK, `ticket_tier_id` uuid FK, `status` varchar (+7 cột) | [data-model](../06-modules/16-fair-access-engine/data-model.md) |
| `purchase_limit_policies` | Giới hạn mua theo suất/sự kiện/đơn/hold | `id` uuid PK, `event_id` uuid FK, `organization_id` uuid FK, `status` varchar (+10 cột) | [data-model](../06-modules/16-fair-access-engine/data-model.md) |
| `purchase_allowance_usages` | Bộ đếm hạn mức đã dùng theo người dùng | `limit_policy_id` uuid PK, `user_id` uuid PK, `scope_key` varchar PK (+5 cột) | [data-model](../06-modules/16-fair-access-engine/data-model.md) |
| `purchase_entitlements` | Quyền mua theo đợt (cohort thành viên, presale…) | `id` uuid PK, `sales_phase_id` uuid FK, `user_id` uuid FK, `status` varchar (+4 cột) | [data-model](../06-modules/16-fair-access-engine/data-model.md) |
| `access_positions` | Vị trí truy cập theo đợt (gắn queue entry, cụm thiết bị) | `id` uuid PK, `sales_phase_id` uuid FK, `user_id` uuid FK, `status` varchar (+3 cột) | [data-model](../06-modules/16-fair-access-engine/data-model.md) |
| `risk_rule_sets` | Bộ luật chấm điểm rủi ro có version | `id` uuid PK, `status` varchar (+5 cột) | [data-model](../06-modules/16-fair-access-engine/data-model.md) |
| `risk_signals` | Tín hiệu rủi ro (append-only) | `id` uuid PK, `user_id` uuid FK, `event_id` uuid FK, `rule_set_id` uuid FK (+5 cột) | [data-model](../06-modules/16-fair-access-engine/data-model.md) |
| `risk_assessments` | Điểm rủi ro theo người dùng × sự kiện | `id` uuid PK, `user_id` uuid FK, `event_id` uuid FK, `status` varchar (+4 cột) | [data-model](../06-modules/16-fair-access-engine/data-model.md) |
| `access_restrictions` | Hạn chế truy cập/mua áp cho người dùng | `id` uuid PK, `user_id` uuid FK, `assessment_id` uuid FK, `event_id` uuid FK, `type` varchar, `status` varchar, `outcome` varchar (+2 cột) | [data-model](../06-modules/16-fair-access-engine/data-model.md) |
| `access_appeals` | Khiếu nại hạn chế truy cập | `id` uuid PK, `user_id` uuid FK, `status` varchar (+5 cột) | [data-model](../06-modules/16-fair-access-engine/data-model.md) |

### 2.17. MOD-17 FRG Predictive Seat Fragmentation — schema `allocation` (4 bảng)

| Bảng | Mục đích | Cột khóa / trạng thái | Nguồn |
|---|---|---|---|
| `fragmentation_snapshots` | Ảnh chụp chỉ số ghế lẻ theo suất (PRE/POST_CHANGE) | `id` uuid PK, `performance_id` uuid FK, `seat_map_version_id` uuid FK, `policy_id` uuid FK, `status` text (+16 cột) | [data-model](../06-modules/17-predictive-seat-fragmentation/data-model.md) |
| `fragmentation_recommendations` | Đề xuất giảm ghế lẻ chờ Organizer quyết định | `id` uuid PK, `snapshot_id` uuid FK, `performance_id` uuid FK, `type` text, `status` text (+6 cột) | [data-model](../06-modules/17-predictive-seat-fragmentation/data-model.md) |
| `fragmentation_policies` | Ngưỡng/cấu hình phân tích phân mảnh | `id` uuid PK (+4 cột) | [data-model](../06-modules/17-predictive-seat-fragmentation/data-model.md) |
| `fragmentation_alerts` | Cảnh báo phân mảnh theo khu | `id` uuid PK, `performance_id` uuid FK, `first_snapshot_id` uuid FK, `last_snapshot_id` uuid FK, `status` text (+10 cột) | [data-model](../06-modules/17-predictive-seat-fragmentation/data-model.md) |

### 2.18. MOD-18 REC Explainable Recommendation — schema `allocation` (3 bảng)

| Bảng | Mục đích | Cột khóa / trạng thái | Nguồn |
|---|---|---|---|
| `recommendation_profiles` | Hồ sơ sở thích/preset trọng số (RECOMMENDATION_PRESET) | `id` uuid PK, `preferred_preset_id` uuid FK, `status` text (+11 cột) | [data-model](../06-modules/18-explainable-recommendation/data-model.md) |
| `recommendation_logs` | Log giải thích gợi ý (append-only, `reason_codes`) | `id` uuid PK, `performance_id` uuid FK (+13 cột) | [data-model](../06-modules/18-explainable-recommendation/data-model.md) |
| `recommendation_settings` | Kill switch/cấu hình gợi ý theo suất | `performance_id` uuid PK (+3 cột) | [data-model](../06-modules/18-explainable-recommendation/data-model.md) |

### 2.19. MOD-19 TWN Event Digital Twin — schema `sim` (5 bảng)

| Bảng | Mục đích | Cột khóa / trạng thái | Nguồn |
|---|---|---|---|
| `sim.scenarios` | Kịch bản mô phỏng (DRAFT→LOCKED→ARCHIVED) | `id` uuid PK, `parent_scenario_id` uuid FK, `status` text, `purpose` text (+22 cột) | [data-model](../06-modules/19-event-digital-twin/data-model.md) |
| `sim.runs` | Lượt chạy mô phỏng có seed | `id` uuid PK, `scenario_id` uuid FK, `baseline_run_id` uuid FK, `status` text (+10 cột) | [data-model](../06-modules/19-event-digital-twin/data-model.md) |
| `sim.run_events` | Event mô phỏng theo lô (xóa sau 30 ngày) | `run_id` uuid PK, `seq` bigint PK (+4 cột) | [data-model](../06-modules/19-event-digital-twin/data-model.md) |
| `sim.decision_analyses` | Phân tích quyết định so sánh nhiều kịch bản | `id` uuid PK (+11 cột) | [data-model](../06-modules/19-event-digital-twin/data-model.md) |
| `sim.config_promotions` | Đẩy cấu hình kịch bản sang sự kiện thật (TWIN_CONFIG_PROMOTION) | `id` uuid PK, `run_id` uuid FK, `decision_analysis_id` uuid FK, `status` text (+9 cột) | [data-model](../06-modules/19-event-digital-twin/data-model.md) |

### 2.20. MOD-20 TTM Transaction Time Machine — schema `recovery` (5 bảng)

| Bảng | Mục đích | Cột khóa / trạng thái | Nguồn |
|---|---|---|---|
| `state_snapshots` | Cache trạng thái aggregate tại một sequence | `id` uuid PK, `status` varchar (+4 cột) | [data-model](../06-modules/20-transaction-time-machine/data-model.md) |
| `replay_sessions` | Phiên replay/what-if/tái mô phỏng trong sandbox | `id` uuid PK, `status` varchar, `purpose` varchar (+3 cột) | [data-model](../06-modules/20-transaction-time-machine/data-model.md) |
| `compensations` | Giao dịch bù trừ (TTM_COMPENSATION qua phê duyệt) | `id` uuid PK, `type` varchar, `status` varchar (+5 cột) | [data-model](../06-modules/20-transaction-time-machine/data-model.md) |
| `investigations` | Hồ sơ điều tra giao dịch/khiếu nại (RCA) | `id` uuid PK, `code` varchar UK, `status` varchar (+5 cột) | [data-model](../06-modules/20-transaction-time-machine/data-model.md) |
| `consistency_checks` | Lượt kiểm tra nhất quán chéo module | `id` uuid PK, `status` varchar (+4 cột) | [data-model](../06-modules/20-transaction-time-machine/data-model.md) |

## 3. Shared Kernel (schema `kernel`)

> DB-OPEN-01 (21/12/2026): giai đoạn hiện tại các bảng này nằm ở schema `public` ([database-overview](database-overview.md)); tên "schema `kernel`" là thiết kế đích.
>
> Đã có migration (21/12/2026, chưa commit): `domain_events`, `outbox_messages`, `audit_logs` (`0003_event_log.sql`; `vticket_app` bị REVOKE UPDATE/DELETE/TRUNCATE trên `domain_events`, `audit_logs`; `audit_logs` chưa có `prev_hash`/`hash`); `jobs` của OPS (`0004_jobs.sql`); `permissions`, `role_permissions` của ACC (`0005_permissions.sql`, `0007_permission_read.sql`; `vticket_app` chỉ đọc, thay đổi chỉ qua hàm `SECURITY DEFINER apply_role_permission_change()` ở `0012`); bảng ACC khác ở `0008`–`0018` (danh sách tại [MOD-01 data-model](../06-modules/01-account-identity/data-model.md)); `processed_events` (`0006_processed_events.sql`, app không UPDATE/DELETE). `idempotency_records` chưa làm (API-ACC-074 lưu `Idempotency-Key` ngay trên `approval_requests`).

Không thuộc module nghiệp vụ nào; mọi module **chỉ INSERT** trong transaction của chính mình (INV-013). Nguồn định nghĩa gốc ghi ở cột cuối.

| Bảng | Mục đích | Cột chính | Nguồn định nghĩa |
|---|---|---|---|
| `domain_events` | Event store append-only, replay của MOD-20 | `sequence` bigint PK (đơn điệu toàn cục), `event_id` uuid UK, `event_type` varchar, `schema_version` int, `aggregate_type` varchar, `aggregate_id` uuid, `aggregate_version` int, `occurred_at`/`recorded_at` timestamptz, `correlation_id`/`causation_id` uuid, `trace_id` text, `actor_user_id` uuid, `organization_id` uuid, `environment` varchar (`LIVE`), `payload` jsonb | [event-driven-design §4](../08-system-design/event-driven-design.md#4-event-envelope-schema), yêu cầu cột tại [MOD-20 data-model §2](../06-modules/20-transaction-time-machine/data-model.md) |
| `outbox_messages` | Transactional Outbox cho relay (ADR-007) | `id` bigint PK (identity, relay đọc theo `id` tăng), `event_id` uuid UK, `event_type` varchar, `partition_key` varchar, `payload` jsonb (envelope đã lọc PII), `created_at` timestamptz, `published_at` timestamptz NULL, `attempts` int, `last_error` text, `dead_lettered_at` timestamptz NULL, `next_attempt_at` timestamptz NULL (lần giao lỗi kế tiếp sớm nhất theo backoff BR-OPS-013, migration 0020) | Đề xuất tại file này theo [event-driven-design §2–3](../08-system-design/event-driven-design.md#2-transactional-outbox) |
| `processed_events` | Inbox cho consumer idempotent (OPS dispatcher, projection EVT/AIM, consumer `identity.approval.*` của REC/TTM/AIM…) | PK `(consumer, event_id)`; `processed_at` timestamptz | [event-driven-design §3](../08-system-design/event-driven-design.md#3-delivery-semantics-at-least-once--idempotent-consumer) |
| `audit_logs` | Nhật ký kiểm toán append-only | `id` uuid PK, `occurred_at` timestamptz, `actor_type`, `actor_user_id` uuid, `actor_role`, `action`, `module`, `resource_type`, `resource_id` text, `organization_id` uuid, `result`, `reason`, `before_state`/`after_state` jsonb (đã che PII), `trace_id`, **`correlation_id` uuid** (D12 — nối audit với chuỗi `domain_events` cho tra cứu MOD-20), `ip_address` inet, `prev_hash`/`hash` bytea | [audit-logging §1](../15-security/audit-logging.md#1-cấu-trúc-bảng); `correlation_id` theo yêu cầu [MOD-20 data-model §2](../06-modules/20-transaction-time-machine/data-model.md) |
| `idempotency_records` | Kết quả request theo `Idempotency-Key` cho mọi module (ngoại lệ quy tắc "chỉ INSERT": `IdempotencyService` dùng chung được UPDATE `status`/`response_*` của chính bản ghi và job dọn dẹp `ops.prune-kernel` được DELETE bản ghi quá `expires_at`) | `id` uuid PK, `scope` varchar(8) (mã module: `BKG`, `PAY`, `RSL`, `GSO`…), `user_id` uuid NULL (service account dùng `client_id`), `endpoint` varchar(64), `idempotency_key` varchar(64), `request_hash` char(64), `status` varchar(16) (`IN_PROGRESS`/`COMPLETED`), `response_status` int, `response_body` jsonb, `resource_type` varchar, `resource_id` uuid, `locked_until` timestamptz, `created_at`, `expires_at` timestamptz (= `created_at` + 24h); UNIQUE `(scope, user_id, endpoint, idempotency_key)`, index `(expires_at)` | Định nghĩa duy nhất tại file này (DD-05); hành vi: [api-conventions §6](../10-api/api-conventions.md#6-idempotency) |

## 4. Bảng trong schema cô lập `sim` / `lab` (INV-012)

| Bảng | Bảng gốc | Ai ghi | Ghi chú |
|---|---|---|---|
| `sim.scenarios`, `sim.runs`, `sim.run_events`, `sim.decision_analyses`, `sim.config_promotions` | — (sở hữu gốc MOD-19) | DB role `vticket_sim` | Đã liệt kê ở §2.19; `sim.config_promotions` chỉ lưu yêu cầu — áp cấu hình vào sự kiện thật do module đích thực hiện sau phê duyệt `TWIN_CONFIG_PROMOTION` |
| `sim.allocation_requests` | `allocation_requests` (SSA) | MOD-19 khi chạy mô phỏng (source `SIM`) | [SSA data-model §5](../06-modules/06-smart-seat-allocation/data-model.md) |
| `sim.fragmentation_snapshots` | `fragmentation_snapshots` (FRG) | MOD-17 khi chạy trong mô phỏng | [FRG data-model §6](../06-modules/17-predictive-seat-fragmentation/data-model.md) |
| `lab.allocation_batches`, `lab.allocation_batch_items`, `lab.allocation_batch_runs` | Bảng GSO cùng tên | Worker dry-run GSO (chỉ có quyền ghi `lab`) | [GSO data-model §2.6](../06-modules/15-global-seat-optimization/data-model.md); dữ liệu người dùng thay bằng hash ẩn danh |
| `lab.test_scenarios`, `lab.datasets`, `lab.test_runs`, `lab.benchmark_results` | — (sở hữu gốc MOD-13) | DB role `vticket_lab` | Đã liệt kê ở §2.13 |
| `ttm_sandbox_<sessionId>.*` | Read model của bảng module | Role `vticket_replay` | Schema tạm, không FK sang schema vận hành, drop sau 7 ngày |

## 5. Phát hiện khi đối chiếu (bảng ↔ domain model)

### 5.1. Bảng có trong module nhưng chưa có trong domain-model §2

Không còn: domain-model §2 đã được cập nhật (lần 3, 20/12/2026) để liệt kê đủ 187 bảng module + 5 bảng kernel. Danh sách bảng ở §5.1 bản trước (`verification_tokens`, `tier_allocations`, `ops.job_schedules`…) đã được đưa vào §2.

### 5.2. Xung đột tên / định nghĩa giữa các nguồn

| # | Đối tượng | Nguồn A | Nguồn B | Trạng thái / đề xuất |
|---|---|---|---|---|
| DD-01 | `order_items` | BKG ghi unit_price, discount_amount, fee_amount, final_amount | PRC cung cấp listPriceVnd, discountVnd trước phí | **Đã ánh xạ.** unit_price = listPriceVnd, discount_amount = discountVnd. final_amount = unit_price − discount_amount + fee_amount. Không dùng paid_amount làm cột hoặc cộng phí lần nữa |
| DD-02 | `seat_holds.quota_bucket_id`, `quota_quantity`; `orders.fee_policy_version` | domain-model vòng 1 | MOD-04 | **Đã xử lý:** MOD-04 data-model đã có các cột |
| DD-03 | `tickets` — cột cho bán lại | domain-model vòng 1: `lock_reason`, `lock_ref`, `origin_ticket_id`, `resale_transaction_id` | MOD-09 | **Đã xử lý:** MOD-09 có `lock_ref`, `resale_transaction_id`; `replaces_ticket_id` đóng vai trò `origin_ticket_id`. MOD-10 còn đọc `issue_reason`, `issue_source` — MOD-09 cần xác nhận tên cột |
| DD-04 | `jobs` | domain-model cũ: `jobs` | MOD-14: `ops.jobs` + `ops.job_schedules` | **Đã xử lý:** domain-model §2 dùng `ops.jobs` |
| DD-05 | `idempotency_records` | domain-model cũ: owner "BKG/PAY" | MOD-04 định nghĩa, nhiều module ghi | **Đã xử lý:** Shared Kernel `kernel.idempotency_records` (§3) |
| DD-06 | `allocation_requests`, `allocation_results` | SSA | GSO, REC, RCV gửi source và snapshot | **Một owner.** Adapter SSA ghi qua AllocationHistoryPort. Lõi tính toán không ghi DB. Mô phỏng lưu riêng |
| DD-07 | Bảng append-only có audit fields | Quy ước chung: mọi bảng có `created_at, created_by, updated_at, updated_by` | `journal_entries`, `ledger_postings`, `checkins`, `price_history`, `price_adjustments`, `recommendation_logs`, `incident_activities`, `support_messages`, `risk_signals`, `payment_receipts`, `login_history`, `audit_logs` không có `updated_*` | Ngoại lệ hợp lệ cho bảng append-only — [database-overview §6](database-overview.md#6-quy-ước-đặt-tên-và-kiểu-dữ-liệu) |
| DD-08 | Hậu tố cột tiền | MOD-04/MOD-08: `total_amount`, `amount` (không hậu tố) | MOD-02/07/09/12/17/18: `price_vnd`, `amount_vnd`, `budget_vnd` | Không đổi tên trong module; quy ước cho cột mới tại [database-overview §6](database-overview.md#6-quy-ước-đặt-tên-và-kiểu-dữ-liệu) |
| DD-09 | DB role cho `sim`/`lab` | MOD-14: `vticket_sim`, `vticket_lab` | MOD-19: `sim_writer`; MOD-13: `lab_writer`; MOD-20: `ttm_replay`; MOD-01: `acc_secrets` | Danh sách duy nhất tại [database-overview §7](database-overview.md#7-db-role-và-quyền) |
| DD-10 | Bảng đếm khu đứng (INV-009) | Vòng 1 đề xuất `performance_ga_counters` | MOD-04 v2 định nghĩa `performance_zone_inventories` (held/sold/blocked/reserved) | **Đã xử lý:** dùng `performance_zone_inventories`; bỏ đề xuất `performance_ga_counters` |
| DD-11 | Thuộc tính che khuất tầm nhìn | MOD-03: `map_seats.view_restriction` (`is_obstructed_view` Deprecated) | MOD-04: `performance_seats.view_restricted` | **Đã xử lý (D3):** `view_restricted` là bản chụp boolean khi sinh tồn kho; không phải trạng thái |
| DD-12 | Bảng phê duyệt riêng của module | Vòng 1: `plan_approvals` (RCV), quyết định trong `event_reviews` (EVT), phê duyệt lô hoàn tiền (PAY) | Engine chung `approval_requests` (ACC) | **Đã xử lý (D10):** module chỉ giữ `approval_request_id` ([domain-model §2.1](../08-system-design/domain-model.md#21-tham-chiếu-phê-duyệt-approval_request_id)); `plan_approvals` Deprecated |
| DD-13 | Bộ đếm khuyến mãi | Vòng 1: cột đếm trên `promotions`/`vouchers` | MOD-07: `pricing_usage_counters` | **Đã xử lý (D18):** `promotions`, `vouchers` thuộc EVT, chỉ là cấu hình |
| DD-14 | Loại đối tượng phê duyệt cho thay đổi quyền | Đã chốt trong registry D9 (BR-ACC-052): `ROLE_ASSIGNMENT` cho `role_assignment_requests`, `ROLE_PERMISSION_CHANGE` cho thay đổi quyền của role (BR-ACC-054); `PRIVILEGED_ROLE_CHANGE` Deprecated | Registry D9 | **Đã đóng** (vòng 2) |
| DD-15 | Kiểu dữ liệu xuyên module (rà soát Phase 3, 21/12/2026, bằng grep khối `erDiagram` của 20 `data-model.md`) | Tiền: 60/60 cột tiền là `bigint` (`fee_policy_version int` là số phiên bản, không phải tiền); thời điểm: 158 cột `*_at/until/deadline` đều `timestamptz`, 0 cột `timestamp` không múi giờ | Soft delete: không module nào dùng `deleted_at`/`is_deleted`; dùng trạng thái + `archived_at` | **Nhất quán** với [database-overview §6](database-overview.md#6-quy-ước-đặt-tên-và-kiểu-dữ-liệu). Chưa kiểm được trên DDL thật (chưa có migration ngoài Identity) |

### 5.3. Tên trong domain-model §2 không có định nghĩa bảng ở module

| Tên | Ghi chú |
|---|---|
| `audit_logs`, `domain_events`, `outbox_messages`, `processed_events`, `idempotency_records` | Shared kernel — §3 file này |

## 6. Quy tắc cập nhật

- Đổi cột/bảng: sửa `data-model.md` của module sở hữu trước, sau đó chạy lại script trích xuất để cập nhật file này và [ERD.md](ERD.md) (quy tắc đồng bộ tại [docs/README §9](../README.md#9-quy-tắc-đồng-bộ-tài-liệu)).
- Bảng mới phải có: owner duy nhất (ghi vào [domain-model §2](../08-system-design/domain-model.md#2-thực-thể-chính-và-module-sở-hữu)), schema, PK UUID (trừ bảng log có khóa tự nhiên/bigint), audit fields hoặc lý do append-only, retention tại [data-lifecycle.md](data-lifecycle.md).

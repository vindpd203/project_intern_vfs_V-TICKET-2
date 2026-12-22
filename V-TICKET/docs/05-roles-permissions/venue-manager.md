# ROLE-04 VENUE_MANAGER — Quản lý địa điểm

> Đặc tả role **VENUE_MANAGER**. Định nghĩa chung, nguyên tắc và SoD: [role-overview.md](role-overview.md). Ma trận đầy đủ: [permission-matrix.md](permission-matrix.md). Cơ chế kiểm tra quyền: [access-control.md](access-control.md).
> Quyền dưới đây là thiết kế dự kiến. Xác thực MOD-01 mới có một phần, mọi số liệu dưới đây được thống kê từ tài liệu module, không phải từ hệ thống chạy thật.

## 1. Định danh

| Thuộc tính | Giá trị |
|---|---|
| Role ID | ROLE-04 |
| Mã role | `VENUE_MANAGER` |
| Tên tiếng Việt | Quản lý địa điểm |
| Alias đặc tả v2 | R04 Venue Manager — Quản lý địa điểm ([đặc tả §III](../04-requirements/product-specification-v2.md#iii-vai-trò-người-dùng--roles--permissions)) |
| Portal chính | Organizer Portal — `/organizer/...` (Seat Map Studio `/organizer/studio/...`, Digital Twin `/organizer/twin/...`); dùng thêm Customer Portal `/me/...` qua role `CUSTOMER` gán ngầm |
| Loại | Thành viên tổ chức |
| Scope gán | ORGANIZATION hoặc VENUE (một địa điểm) |
| Phạm vi phát hành | Phase 1 — đặc tả v2 giao R04 quản lý địa điểm, sơ đồ và tình trạng ghế; DM-OPEN-03 đề xuất có role từ Phase 1–2 (chưa chốt) |
| Thống kê | 14 module · 107 feature · 65 màn hình · 42 use case · 92 permission không-Deny còn hiệu lực · 47 permission bắt buộc audit |

## 2. Mục đích

> **Đặc tả v2 (R04):** quyền hạn chính — Quản lý địa điểm, sơ đồ và tình trạng ghế. Nguyên tắc chung của đặc tả §III.2 (RBAC + phạm vi tài nguyên, nhiều role/nhiều tổ chức, thao tác nhạy cảm ghi nhật ký, phê duyệt hai cấp cho nghiệp vụ rủi ro cao) được cụ thể hóa ở [role-overview.md](role-overview.md).

Quản lý địa điểm và sơ đồ ghế: thiết kế sân khấu, khán đài, hàng ghế (tới 50.000 ghế/sự kiện — mục tiêu nghiên cứu), lối đi, vật cản, chỗ accessibility; publish version; cấu hình cổng soát vé; khóa ghế bị che khuất; đánh giá tác động đổi bố cục khi đang bán.

## 3. Trách nhiệm

- Bảo đảm sơ đồ hợp lệ (không va chạm, nhãn ghế duy nhất) trước khi publish (PERM-MAP-005).
- Đánh dấu ghế `PRODUCTION`/`NOT_FOR_SALE` (PERM-BKG-009/010) và `MAINTENANCE` (PERM-BKG-017) đúng thực tế; ghế che khuất tầm nhìn khai báo bằng thuộc tính `view_restriction` trên sơ đồ (MOD-03), không phải trạng thái ghế.
- Cấu hình cổng và section được vào (PERM-TKT-014).
- Báo cáo sự cố cơ sở vật chất (PERM-RCV-001) để Operator xác nhận.
- **Bổ sung theo đặc tả v2:** Quản lý lịch địa điểm (PERM-EVT-033, scope `Venue`), đặt/gỡ `MAINTENANCE` cho ghế (PERM-BKG-017), tạo yêu cầu đổi sơ đồ đã mở bán (PERM-MAP-015); có thể bị giới hạn theo `resource_type=SEAT_MAP` trong assignment (BR-ACC-048).

## 4. Phạm vi dữ liệu

| Dữ liệu | Phạm vi truy cập |
|---|---|
| Venue, seat map, version (kể cả draft) trong scope | Organization/VENUE — đọc/ghi |
| Tồn kho tổng hợp theo trạng thái/hạng vé của suất tại venue | Organization — đọc (PERM-BKG-016), không có PII |
| Heatmap, phân mảnh ghế, mô phỏng đánh giá sơ đồ | Organization/Conditional (PERM-MAP-010, PERM-FRG-001/003, `TWN-C1`) |
| Thống kê check-in theo cổng của venue | Conditional (PERM-TKT-013) |
| Đơn, thanh toán, thông tin người mua | Không (PERM-BKG-007 Deny) |
| Tạo/sửa sự kiện, giá, khuyến mãi | Không |

Quy tắc sở hữu và mức PII từng bảng: [data-ownership.md](data-ownership.md).

## 5. Module được sử dụng

Role có ít nhất một permission không-Deny còn hiệu lực ở **14/20 module**. Cột "Đặc thù" loại các permission dùng chung (cấp cho mọi tài khoản). Cột "Module-Role Matrix" là giá trị tổng hợp ở [module-role-matrix.md](../06-modules/module-role-matrix.md) (`Public` = chỉ có quyền dùng chung).

| MOD | Module | Phase | Số PERM không-Deny | Trong đó đặc thù | Module-Role Matrix | File quyền |
|---|---|---|---|---|---|---|
| MOD-01 ACC | Account & Identity Management | Phase 1 | 26 | 7 | Org | [roles-permissions](../06-modules/01-account-identity/roles-permissions.md) |
| MOD-02 EVT | Event Management | Phase 1 | 12 | 8 | Org | [roles-permissions](../06-modules/02-event-management/roles-permissions.md) |
| MOD-03 MAP | Seat Map Engine | Phase 1 | 15 | 14 | Org | [roles-permissions](../06-modules/03-seat-map-engine/roles-permissions.md) |
| MOD-04 BKG | Real-time Booking Engine | Phase 2 | 5 | 4 | Org | [roles-permissions](../06-modules/04-booking-engine/roles-permissions.md) |
| MOD-06 SSA | Smart Seat Allocation | Phase 3 | 1 | 1 | Org | [roles-permissions](../06-modules/06-smart-seat-allocation/roles-permissions.md) |
| MOD-07 PRC | Dynamic Pricing Engine | Phase 4 | 2 | 0 | Public | [roles-permissions](../06-modules/07-dynamic-pricing/roles-permissions.md) |
| MOD-09 TKT | Ticket Issuance & Check-in | Phase 2 | 3 | 3 | Org | [roles-permissions](../06-modules/09-ticket-checkin/roles-permissions.md) |
| MOD-10 RSL | Ticket Resale Marketplace | Phase 4 | 1 | 0 | Public | [roles-permissions](../06-modules/10-resale-marketplace/roles-permissions.md) |
| MOD-11 AIM | AI & Machine Learning | Phase 5 | 2 | 0 | Public | [roles-permissions](../06-modules/11-ai-machine-learning/roles-permissions.md) |
| MOD-12 RCV | Adaptive Recovery Engine | Phase 4 | 7 | 7 | Org | [roles-permissions](../06-modules/12-adaptive-recovery/roles-permissions.md) |
| MOD-14 OPS | Infrastructure & DevOps | Phase 1 (cơ bản) → Phase 5 (hoàn thiện) | 2 | 0 | Public | [roles-permissions](../06-modules/14-infrastructure-devops/roles-permissions.md) |
| MOD-16 FAE | Fair Access Engine | Phase 4 | 2 | 0 | Public | [roles-permissions](../06-modules/16-fair-access-engine/roles-permissions.md) |
| MOD-17 FRG | Predictive Seat Fragmentation | Phase 3 | 3 | 3 | Cond | [roles-permissions](../06-modules/17-predictive-seat-fragmentation/roles-permissions.md) |
| MOD-19 TWN | Event Digital Twin | Phase 5 | 11 | 11 | Cond | [roles-permissions](../06-modules/19-event-digital-twin/roles-permissions.md) |

## 6. Chức năng

Tổng: **107 feature** (cột "Nguồn": `Actor` = role được nêu là actor trong `features.md`; `Permission` = role có quyền đặc thù không-Deny trong danh sách permission của feature — `Deny¹` tính là Deny). Cột Phase lấy nguyên văn `features.md` của module ([lộ trình 5 phase](../04-requirements/spec-v2-mapping.md#2-ưu-tiên-5-phase-thay-cho-mvpp1p2)). Trạng thái theo [tiến độ](../../../PROGRESS.md) và từng module.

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
| FEAT-ACC-028 | Engine phê duyệt chung (Approval Workflow) | Phase 1 | Actor, Permission |
| FEAT-ACC-029 | Hộp phê duyệt theo portal & lịch sử phê duyệt | Phase 1 | Permission |
| FEAT-EVT-004 | Quản lý địa điểm | Phase 1 | Actor, Permission |
| FEAT-EVT-005 | Quản lý suất diễn (kèm tạo nhiều suất) | Phase 1 | Permission |
| FEAT-EVT-007 | Quản lý số lượng vé | Phase 1 | Actor, Permission |
| FEAT-EVT-008 | Thiết lập chính sách bán vé (kèm giới hạn vé mỗi người) | Phase 1 | Permission |
| FEAT-EVT-009 | Thiết lập chính sách hoàn tiền | Phase 1 | Permission |
| FEAT-EVT-016 | Báo cáo sự kiện | Phase 1 | Actor, Permission |
| FEAT-EVT-024 | Điều khoản tham gia và giới hạn độ tuổi | Phase 1 | Permission |
| FEAT-EVT-025 | Khu vực, cổng vào, tiện ích và hỗ trợ tiếp cận của địa điểm | Phase 1 | Actor, Permission |
| FEAT-EVT-026 | Lịch sử dụng địa điểm, kiểm tra trùng lịch và bảo trì | Phase 1 | Actor, Permission |
| FEAT-EVT-027 | Xử lý khách hàng bị ảnh hưởng khi đổi lịch/hủy suất | Phase 1 | Permission |
| FEAT-MAP-001 | Thiết kế sân khấu | Phase 1 | Actor, Permission |
| FEAT-MAP-002 | Thiết kế khán đài | Phase 1 | Actor, Permission |
| FEAT-MAP-003 | Tạo hàng ghế | Phase 1 | Actor, Permission |
| FEAT-MAP-004 | Tự động sinh ghế | Phase 1 | Actor, Permission |
| FEAT-MAP-005 | Đánh số ghế | Phase 1 | Actor, Permission |
| FEAT-MAP-006 | Sinh ghế vòng cung | Phase 1 | Actor, Permission |
| FEAT-MAP-007 | Khu vực VIP | Phase 1 | Actor, Permission |
| FEAT-MAP-008 | Khu vực đứng | Phase 1 | Actor, Permission |
| FEAT-MAP-009 | Lối đi | Phase 1 | Actor, Permission |
| FEAT-MAP-010 | Vật cản | Phase 1 | Actor, Permission |
| FEAT-MAP-011 | Khu vực hỗ trợ tiếp cận | Phase 1 | Actor, Permission |
| FEAT-MAP-012 | Drag and Drop | Phase 1 | Actor, Permission |
| FEAT-MAP-013 | Zoom và Pan | Phase 1 | Actor, Permission |
| FEAT-MAP-014 | Rotate và Resize | Phase 1 | Actor, Permission |
| FEAT-MAP-015 | Multi-select | Phase 1 | Actor, Permission |
| FEAT-MAP-016 | Copy/Paste | Phase 1 | Actor, Permission |
| FEAT-MAP-017 | Undo/Redo | Phase 1 | Actor, Permission |
| FEAT-MAP-018 | Collision Detection | Phase 1 | Actor, Permission |
| FEAT-MAP-019 | Version History | Phase 1 | Actor, Permission |
| FEAT-MAP-020 | Import/Export JSON | Phase 1 | Actor, Permission |
| FEAT-MAP-021 | Preview | Phase 1 | Actor, Permission |
| FEAT-MAP-022 | Heatmap | Phase 2 (cần MOD-04) | Permission |
| FEAT-MAP-023 | Publish phiên bản sơ đồ | Phase 1 | Actor, Permission |
| FEAT-MAP-025 | Thay đổi bố cục khi đang bán | Phase 2 (đánh giá) · Phase 4 (luồng MOD-12) | Actor, Permission |
| FEAT-MAP-026 | Khởi tạo sơ đồ: trống, từ mẫu, nhân bản; kích thước bản vẽ | Phase 1 | Actor, Permission |
| FEAT-MAP-027 | Khu vực theo hình dạng (chữ nhật, tròn, vòng cung) | Phase 1 | Actor, Permission |
| FEAT-MAP-028 | Cổng ra vào | Phase 1 | Actor, Permission |
| FEAT-MAP-029 | Group/Ungroup và căn chỉnh đối tượng | Phase 1 | Actor, Permission |
| FEAT-MAP-030 | Khóa đối tượng và quản lý layer | Phase 1 | Actor, Permission |
| FEAT-MAP-031 | Vùng giá (price zone) | Phase 1 | Actor, Permission |
| FEAT-MAP-032 | Trạng thái mặc định của ghế (hỏng/bảo trì, dành riêng, không bán) | Phase 1 | Actor, Permission |
| FEAT-MAP-033 | Kiểm tra sức chứa và cấu hình giá | Phase 1 (sức chứa) · Phase 2 (giá, lát cắt bảng giá tĩnh MOD-07) | Actor, Permission |
| FEAT-MAP-034 | Khôi phục phiên bản an toàn | Phase 1 | Actor, Permission |
| FEAT-MAP-035 | Lịch sử chỉnh sửa | Phase 1 | Actor, Permission |
| FEAT-MAP-036 | Trạng thái ghế thời gian thực và chọn/bỏ chọn ghế | Phase 2 (cần MOD-04) | Actor |
| FEAT-BKG-009 | Kiểm tra trạng thái | Phase 2 | Permission |
| FEAT-BKG-016 | Khóa / mở khóa ghế suất diễn | Phase 2 | Actor, Permission |
| FEAT-BKG-019 | Vé không phân ghế (khu đứng) | Phase 2 | Actor, Permission |
| FEAT-BKG-021 | Phân bổ ghế theo đợt mở bán | Phase 2 | Permission |
| FEAT-SSA-011 | Cấu hình chính sách phân bổ | Phase 3 | Permission |
| FEAT-TKT-011 | Thống kê check-in và tốc độ vào cửa | Phase 2 | Actor, Permission |
| FEAT-TKT-012 | Cổng theo suất diễn & phân công Staff | Phase 2 | Actor, Permission |
| FEAT-TKT-020 | Phát hiện cổng quá tải và điều phối khách | Phase 2 (mở rộng) | Actor, Permission |
| FEAT-RCV-001 | Phát hiện sự cố | Phase 4 | Actor, Permission |
| FEAT-RCV-002 | Phân tích phạm vi ảnh hưởng | Phase 4 | Permission |
| FEAT-RCV-018 | Báo cáo sau sự cố | Phase 4 | Permission |
| FEAT-RCV-020 | Phân công, theo dõi tiến độ và dashboard sự cố | Phase 4 | Actor, Permission |
| FEAT-RCV-022 | Sự cố ghế hỏng và chuyển bảo trì | Phase 4 | Actor, Permission |
| FEAT-RCV-023 | Thay đổi vị trí sân khấu và giảm sức chứa | Phase 4 | Actor, Permission |
| FEAT-RCV-024 | Đánh giá và xử lý thay đổi sơ đồ sau mở bán | Phase 4 | Actor, Permission |
| FEAT-RCV-025 | Thay đổi địa điểm | Phase 4 | Permission |
| FEAT-RCV-027 | Thanh toán thành công nhưng chưa có vé | Phase 4 | Permission |
| FEAT-OPS-023 | Maintenance Mode | Phase 2 | Actor |
| FEAT-OPS-029 | Notification Inbox (đánh dấu đã đọc) | Phase 1 → Phase 2 (Customer Portal) | Actor |
| FEAT-FRG-001 | Phát hiện cụm ghế trống, hàng bị chia, phân mảnh theo khu vực | Phase 3 | Permission |
| FEAT-FRG-002 | Phát hiện ghế lẻ, tỷ lệ ghế đơn | Phase 3 | Permission |
| FEAT-FRG-007 | Bản đồ nhiệt phân mảnh | Phase 3 | Actor, Permission |
| FEAT-FRG-009 | Năng lực phục vụ nhóm 2–6 người | Phase 3 | Permission |
| FEAT-FRG-010 | Cảnh báo khu vực có nguy cơ phân mảnh cao | Phase 3 | Actor, Permission |
| FEAT-FRG-012 | So sánh hiệu quả trước và sau tối ưu | Phase 3 (dữ liệu từ RCV: Phase 4; TWN: Phase 5) | Permission |
| FEAT-TWN-001 | Tạo kịch bản mô phỏng | Phase 5 | Permission |
| FEAT-TWN-002 | Cấu hình hành vi người dùng | Phase 5 | Permission |
| FEAT-TWN-003 | Mô phỏng bán vé | Phase 5 | Permission |
| FEAT-TWN-004 | Mô phỏng hàng đợi | Phase 5 | Permission |
| FEAT-TWN-005 | Mô phỏng doanh thu | Phase 5 | Permission |
| FEAT-TWN-006 | Mô phỏng thay đổi giá | Phase 5 | Permission |
| FEAT-TWN-008 | Mô phỏng thay đổi sơ đồ | Phase 5 | Actor, Permission |
| FEAT-TWN-009 | Điều chỉnh tốc độ mô phỏng | Phase 5 | Actor, Permission |
| FEAT-TWN-010 | Pause/Resume | Phase 5 | Actor, Permission |
| FEAT-TWN-011 | Random Seed | Phase 5 | Actor, Permission |
| FEAT-TWN-012 | So sánh kịch bản | Phase 5 | Permission |
| FEAT-TWN-013 | What-if Analysis | Phase 5 | Permission |
| FEAT-TWN-014 | Xuất báo cáo | Phase 5 | Permission |
| FEAT-TWN-015 | Tập khách hàng giả lập | Phase 5 | Actor, Permission |
| FEAT-TWN-016 | Mô phỏng thay đổi sức chứa (tăng/giảm) | Phase 5 | Actor, Permission |
| FEAT-TWN-017 | Mô phỏng chiến lược tối ưu ghế | Phase 5 | Permission |
| FEAT-TWN-018 | Đánh giá chi phí – lợi ích và tác động khách hàng | Phase 5 | Permission |
| FEAT-TWN-019 | Dự báo rủi ro (chạy lặp nhiều seed) | Phase 5 | Permission |
| FEAT-TWN-020 | Đề xuất cấu hình phù hợp | Phase 5 | Permission |
| FEAT-TWN-021 | Lịch sử mô phỏng | Phase 5 | Permission |

## 7. Màn hình theo portal

Tổng: **65 màn hình** còn hiệu lực (theo cột Roles của `ui-ux.md` từng module; màn hình Deprecated không tính). Portal chính của role: **Organizer Portal** (`/organizer/...` (Seat Map Studio `/organizer/studio/...`, Digital Twin `/organizer/twin/...`)); màn hình xuất hiện ở nhiều portal được xếp vào portal của role nếu có. Danh mục portal: [spec-v2-mapping §7](../04-requirements/spec-v2-mapping.md#7-sáu-portal-mục-viii). Mọi màn hình: Planned.

### Organizer Portal (46)

| SCR | Route | Tên / mục đích | Portal (nguyên văn module) | Ghi chú role (nguyên văn module) |
|---|---|---|---|---|
| SCR-ACC-011 | `/organizer/organization` | Hồ sơ & trạng thái tổ chức, chủ sở hữu, chuyển quyền quản lý | Organizer Portal | Organizer, VM, Accountant, Analyst (xem) |
| SCR-ACC-012 | `/organizer/members` | Thành viên & trạng thái hoạt động, lời mời, role & scope (kèm ràng buộc tài nguyên), lịch sử phân quyền | Organizer Portal | Organizer (sửa); VM/Accountant/Analyst (xem) |
| SCR-ACC-029 | `/organizer/approvals` | Hộp phê duyệt của tổ chức: chính sách giá, đổi sơ đồ sau mở bán, phương án phục hồi, nâng hạng miễn phí, hoàn tiền hàng loạt (cấp 1); "Yêu cầu của tôi" | Organizer Portal | Organizer (duyệt); Venue Manager (theo dõi yêu cầu của mình) |
| SCR-EVT-003 | `/organizer/events` | Danh sách sự kiện của tổ chức | Organizer Portal | OR, VM, AC, AN |
| SCR-EVT-004 | `/organizer/events/:id` | Trình tạo/sửa sự kiện (tab Thông tin) + checklist + nộp duyệt/công khai | Organizer Portal | OR (sửa); VM/AC/AN (xem) |
| SCR-EVT-006 | `/organizer/events/:id/tiers` | Hạng vé, phân bổ trên sơ đồ, số lượng, holdback | Organizer Portal | OR; VM (holdback PRODUCTION) |
| SCR-EVT-007 | `/organizer/events/:id/policies` | Chính sách bán & hoàn tiền, lịch sử phiên bản | Organizer Portal | OR (sửa); AC/AN/VM (xem) |
| SCR-EVT-009 | `/organizer/venues` | Danh sách & form địa điểm | Organizer Portal | OR, VM |
| SCR-EVT-013 | `/organizer/events/:id/report` | Báo cáo sự kiện | Organizer Portal | OR, AC, AN, VM (giới hạn) |
| SCR-EVT-018 | `/organizer/events/:id/content` | Media, nội dung chi tiết, nghệ sĩ/diễn giả, nhà tài trợ, danh mục | Organizer Portal | OR (sửa); VM/AC/AN (xem) |
| SCR-EVT-020 | `/organizer/venues/:id` | Chi tiết địa điểm: khu, cổng, tiện ích, hỗ trợ tiếp cận | Organizer Portal | OR, VM |
| SCR-EVT-021 | `/organizer/venues/:id/schedule` | Lịch địa điểm, trùng lịch, bảo trì, giữ chỗ | Organizer Portal | OR, VM |
| SCR-MAP-001 | `/organizer/studio/venues/:venueId/seat-maps`; `/ops/seat-maps?venueId=` | Danh sách sơ đồ của địa điểm | Organizer Portal; Operations Center (chỉ đọc) | Organizer, Venue Manager; Operator, Admin (đọc) |
| SCR-MAP-002 | `/organizer/studio/seat-maps/:seatMapId/versions/:versionId/edit` | Seat Map Editor | Organizer Portal | Organizer, Venue Manager (ghi); role có PERM-MAP-002 (chỉ đọc) |
| SCR-MAP-003 | Modal trong SCR-MAP-002 | Hộp thoại sinh hàng ghế | Organizer Portal (modal trong SCR-MAP-002) | Organizer, Venue Manager |
| SCR-MAP-004 | Drawer trong SCR-MAP-002 | Panel kiểm tra & publish | Organizer Portal (drawer trong SCR-MAP-002) | Organizer, Venue Manager |
| SCR-MAP-005 | `/organizer/studio/seat-maps/:seatMapId/versions`; `/ops/seat-maps/:seatMapId/versions` | Lịch sử phiên bản & so sánh | Organizer Portal; Operations Center (chỉ đọc) | Organizer, Venue Manager; Operator, Admin (đọc) |
| SCR-MAP-006 | `/organizer/studio/seat-maps/:seatMapId/import` | Import/Export | Organizer Portal | Organizer, Venue Manager |
| SCR-MAP-007 | `/organizer/studio/seat-maps/:seatMapId/versions/:versionId/preview`; `/ops/seat-maps/:seatMapId/versions/:versionId/preview`; `/staff/performances/:performanceId/seat-map` (Staff, version của suất được phân công) | Preview | Organizer Portal; Operations Center; Staff Portal | Organizer, Venue Manager, Operator, Staff (assigned) |
| SCR-MAP-010 | `/organizer/studio/seat-maps/:seatMapId/versions/:versionId/impact`; `/ops/seat-maps/:seatMapId/versions/:versionId/impact` | Đánh giá tác động đổi bố cục | Organizer Portal; Operations Center | Organizer, Venue Manager, Operator |
| SCR-MAP-012 | `/organizer/studio/venues/:venueId/seat-maps/new` | Tạo sơ đồ (trống / từ mẫu / nhân bản) | Organizer Portal | Organizer, Venue Manager |
| SCR-MAP-013 | Drawer trong SCR-MAP-002 (`?panel=layers`) | Panel layer & đối tượng | Organizer Portal (drawer trái trong SCR-MAP-002) | Organizer, Venue Manager |
| SCR-MAP-014 | Drawer trong SCR-MAP-002 (`?panel=seat-config`) | Panel cấu hình ghế | Organizer Portal (drawer phải trong SCR-MAP-002) | Organizer, Venue Manager |
| SCR-MAP-015 | `/organizer/studio/seat-maps/:seatMapId/versions/:versionId/history`; `/ops/seat-maps/:seatMapId/versions/:versionId/history` | Lịch sử chỉnh sửa | Organizer Portal; Operations Center (chỉ đọc) | Organizer, Venue Manager; Operator, Admin (đọc) |
| SCR-MAP-016 | `/organizer/studio/seat-maps/:seatMapId/change-requests/:changeRequestId`; `/ops/seat-maps/:seatMapId/change-requests/:changeRequestId` | Yêu cầu thay đổi sơ đồ đã mở bán | Organizer Portal; Operations Center | Organizer, Venue Manager, Operator |
| SCR-BKG-006 | `/organizer/events/{eventId}/performances/{performanceId}/inventory` | Tồn kho & đơn suất diễn | Organizer Portal | Organizer, Venue Manager (chỉ tồn kho), Accountant |
| SCR-BKG-007 | `/organizer/events/{eventId}/performances/{performanceId}/seat-blocks` | Khóa / bảo trì / để dành ghế | Organizer Portal | Organizer, Venue Manager |
| SCR-SSA-004 | `/organizer/events/{eventId}/allocation-policy` | Chính sách phân bổ sự kiện | Organizer Portal | Organizer (sửa); Venue Manager, Analyst, Operator (xem) |
| SCR-TKT-006 | `/organizer/performances/:performanceId/checkin` | — | Organizer Portal | Organizer, Venue Manager, Analyst |
| SCR-TKT-008 | `/organizer/performances/:performanceId/gates` (đổi từ `/organizer/venues/:venueId/gates` — cổng theo suất, ADR-014) | — | Organizer Portal | Organizer, Venue Manager |
| SCR-TKT-018 | `/organizer/performances/:performanceId/gates/live` | — | Organizer Portal | Organizer, Venue Manager |
| SCR-AIM-014 | `/organizer/reports/events/{eventId}` | Báo cáo sự kiện & sau sự kiện | Organizer Portal | Organizer, Analyst, Venue Manager (chỉ khối lấp đầy) |
| SCR-RCV-002 | `/ops/incidents/new`, `/staff/incidents/new`, `/organizer/incidents/new` | — | Operations Center, Staff Portal, Organizer Portal | Operator, Staff, Venue Manager, Organizer |
| SCR-RCV-012 | `/organizer/incidents`, `/organizer/incidents/:incidentId` | — | Organizer Portal | Organizer, Venue Manager (đọc, scope tổ chức/venue) |
| SCR-FRG-001 | `/ops/optimization/fragmentation/:performanceId` · `/organizer/events/:eventId/performances/:performanceId/fragmentation` | Fragmentation Dashboard (tab Tổng quan, Khu vực & nhóm) | Operations Center · Organizer Portal | Operator, Analyst · Organizer, Venue Manager¹ (Admin, Super Admin đọc qua Admin Portal liên kết sang Ops) |
| SCR-FRG-002 | `/ops/optimization/fragmentation/:performanceId/heatmap` (lớp nhúng tại `/ops/performances/:performanceId/seat-map`) · `/organizer/events/:eventId/performances/:performanceId/fragmentation/heatmap` | Fragmentation Heatmap | Operations Center · Organizer Portal | Operator, Analyst · Organizer, Venue Manager¹ |
| SCR-FRG-008 | `/ops/optimization/fragmentation/alerts` · `/organizer/events/:eventId/fragmentation/alerts` | Fragmentation Alerts | Operations Center · Organizer Portal | Operator, Analyst (chỉ xem) · Organizer, Venue Manager¹ (chỉ xem) |
| SCR-TWN-001 | `/organizer/twin` · `/ops/simulation` · `/admin/simulation` · `/finance/simulation` | Simulation Dashboard | Organizer Portal · Operations Center · Admin Portal (chỉ đọc) · Finance Portal (chỉ doanh thu) | Organizer, Venue Manager (TWN-C1), Operator, Analyst, Admin/Super Admin (chỉ đọc), Accountant (TWN-C2) |
| SCR-TWN-002 | `/organizer/twin/scenarios/new`, `/organizer/twin/scenarios/:scenarioId/edit` · `/ops/simulation/scenarios/new`, `/ops/simulation/scenarios/:scenarioId/edit` | Digital Twin Builder (wizard) | Organizer Portal · Operations Center | Organizer, Venue Manager (TWN-C1), Operator, Analyst |
| SCR-TWN-003 | `/organizer/twin/scenarios/:scenarioId` · `/ops/simulation/scenarios/:scenarioId` · `/admin/simulation/scenarios/:scenarioId` | Scenario Detail | Organizer Portal · Operations Center · Admin Portal (chỉ đọc) | Như PERM-TWN-002 |
| SCR-TWN-004 | `/organizer/twin/runs/:runId` · `/ops/simulation/runs/:runId` | Run Monitor (live) | Organizer Portal · Operations Center | Như PERM-TWN-007 (điều khiển cần PERM-TWN-006) |
| SCR-TWN-005 | `/organizer/twin/runs/:runId/results` · `/ops/simulation/runs/:runId/results` · `/admin/simulation/runs/:runId` · `/finance/simulation/runs/:runId` | Run Results & Event Log | Organizer Portal · Operations Center · Admin Portal (chỉ đọc) · Finance Portal (chỉ tab Doanh thu) | Như PERM-TWN-007 |
| SCR-TWN-006 | `/organizer/twin/compare?runIds=…&baseline=…` · `/ops/simulation/compare?…` | Scenario Comparison | Organizer Portal · Operations Center | Như PERM-TWN-008 |
| SCR-TWN-009 | `/organizer/twin/replications/:groupId` · `/ops/simulation/replications/:groupId` | Risk Forecast (chạy lặp) | Organizer Portal · Operations Center | Như PERM-TWN-007 |
| SCR-TWN-010 | `/organizer/twin/decisions/new`, `/organizer/twin/decisions/:analysisId` · `/ops/simulation/decisions/…` · `/finance/simulation/decisions/:analysisId` | Decision Support (chi phí – lợi ích, tác động khách, rủi ro, đề xuất) | Organizer Portal · Operations Center · Finance Portal (chỉ chi phí – lợi ích) | Tạo: PERM-TWN-012; xem: PERM-TWN-013 |
| SCR-TWN-011 | `/organizer/twin/history?eventId=…` · `/ops/simulation/history?…` · `/admin/simulation/history?…` | Simulation History | Organizer Portal · Operations Center · Admin Portal (chỉ đọc) | Như PERM-TWN-013 |

### Customer Portal (18)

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
| SCR-PRC-008 | `/events/:eventSlug/performances/:performanceId/prices` | — | Customer Portal (công khai) | Tất cả |
| SCR-OPS-012 | `/me/notifications` | Notification Inbox | Customer Portal | Mọi người dùng đã đăng nhập |
| SCR-OPS-013 | `/maintenance` | Maintenance Page | Customer Portal (hiển thị trên cả 6 portal) | Mọi người dùng, kể cả Guest |
| SCR-FAE-005 | `/lotteries/:drawId/verify` | — | Customer Portal (public) | Tất cả |
| SCR-FAE-018 | `/events/:eventSlug/fair-access-rules` | — | Customer Portal (public) | Tất cả |

### Thành phần dùng chung / nhúng (1)

| SCR | Route | Tên / mục đích | Portal (nguyên văn module) | Ghi chú role (nguyên văn module) |
|---|---|---|---|---|
| SCR-TWN-008 | Modal trên SCR-TWN-004/005/006/010 | Export Report Dialog | (modal, theo portal của màn hình gốc) | Như PERM-TWN-009 |

## 8. Use Cases

Tổng: **42 use case** có role này là actor (chính hoặc phụ, theo `use-cases.md` của module).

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
| UC-EVT-006 | Quản lý địa điểm | Venue Manager, Organizer |
| UC-EVT-011 | Xem báo cáo sự kiện | Organizer, Accountant, Analyst, Venue Manager, Operator, Admin |
| UC-EVT-016 | Quản lý cơ sở vật chất và lịch địa điểm | Venue Manager, Organizer |
| UC-MAP-001 | Tạo sơ đồ, sân khấu và khán đài | Venue Manager, Organizer |
| UC-MAP-002 | Sinh hàng ghế và đánh số | Venue Manager, Organizer |
| UC-MAP-003 | Khai báo lối đi, vật cản, chỗ tiếp cận | Venue Manager, Organizer |
| UC-MAP-004 | Chỉnh sửa bố cục trên canvas | Venue Manager, Organizer |
| UC-MAP-005 | Kiểm tra va chạm và hợp lệ | Venue Manager, Organizer; System (khi publish) |
| UC-MAP-006 | Publish phiên bản | Venue Manager, Organizer |
| UC-MAP-007 | Quản lý lịch sử phiên bản | Venue Manager, Organizer (ghi); Operator, Admin (đọc) |
| UC-MAP-008 | Import/Export JSON | Venue Manager, Organizer |
| UC-MAP-009 | Xem trước sơ đồ | Venue Manager, Organizer, Operator |
| UC-MAP-012 | Đổi bố cục khi đang bán | Venue Manager, Organizer, Operator |
| UC-MAP-013 | Khởi tạo sơ đồ từ mẫu hoặc nhân bản | Venue Manager, Organizer |
| UC-MAP-014 | Nhóm, căn chỉnh, khóa đối tượng và quản lý layer | Venue Manager, Organizer |
| UC-MAP-015 | Cấu hình thuộc tính ghế | Venue Manager, Organizer |
| UC-MAP-016 | Kiểm tra sức chứa và sẵn sàng bán | Venue Manager, Organizer; System (MOD-02 trước khi mở bán) |
| UC-MAP-017 | Khôi phục phiên bản và xem lịch sử chỉnh sửa | Venue Manager, Organizer; Operator (chỉ xem lịch sử) |
| UC-MAP-018 | Yêu cầu thay đổi sơ đồ đã mở bán | Venue Manager, Organizer, Operator (conditional) — người tạo; người duyệt theo approval policy của MOD-01; System (MOD-02, MOD-04, MOD-12, MOD-14) |
| UC-BKG-010 | Khóa / mở khóa ghế | Organizer, Venue Manager, Operator |
| UC-TKT-009 | Thiết lập cổng và phân công Staff | Organizer, Venue Manager |
| UC-TKT-010 | Theo dõi thống kê check-in | Organizer, Operator, Analyst, Venue Manager, Staff (cổng mình) |
| UC-TKT-017 | Giám sát cổng, điều phối khách và quét bất thường | Organizer, Operator, Staff (báo quá tải), Venue Manager (theo scope) |
| UC-RCV-001 | Báo cáo & xác nhận sự cố | Primary: Operator; Secondary: Organizer, Venue Manager, Staff (báo cáo) |
| UC-RCV-014 | Phân loại, phân công và theo dõi sự cố | Primary: Operator; Secondary: Organizer, Venue Manager, Staff (người phối hợp), Admin/Analyst (xem dashboard) |
| UC-RCV-016 | Xử lý ghế hỏng và bàn giao bảo trì | Primary: Venue Manager (báo cáo, bàn giao), Operator; Secondary: MOD-04 BKG |
| UC-RCV-018 | Đánh giá thay đổi sơ đồ sau mở bán | Primary: System; Secondary: Organizer/Venue Manager (người yêu cầu), người duyệt thay đổi sơ đồ, Operator, MOD-03 MAP, MOD-01 |
| UC-OPS-015 | Xem hộp thông báo và đánh dấu đã đọc | ROLE-02 Customer (mọi người dùng đã đăng nhập) |
| UC-FRG-002 | Xem ghế lẻ và cụm ghế trống | Organizer, Analyst, Operator, Venue Manager (theo venue), Admin/Super Admin (đọc) |
| UC-FRG-006 | Xem heatmap rủi ro trên sơ đồ ghế | Operator, Organizer, Venue Manager, Analyst |
| UC-FRG-010 | Xử lý cảnh báo khu vực phân mảnh cao | Operator, Organizer (xác nhận); Analyst, Venue Manager (xem); System (sinh, tự đóng) |
| UC-FRG-012 | Xem phân mảnh theo khu vực, năng lực phục vụ nhóm và nhu cầu theo nhóm | Organizer, Operator, Analyst; Venue Manager (theo venue, chỉ phần không có dự báo tiền) |
| UC-TWN-001 | Tạo và cấu hình kịch bản (Digital Twin Builder) | Organizer, Analyst, Operator; Venue Manager (chỉ đánh giá sơ đồ) |
| UC-TWN-003 | Điều khiển run | Người khởi chạy run, Operator, người có PERM-TWN-006 trong scope |

## 9. Permissions

Tổng: **92 permission không-Deny** / 473 (còn hiệu lực: 92; Deprecated: 0; đặc thù còn hiệu lực: 58). Phân bố sau chuẩn hóa: Allow 10, Own 26, Organization 32, Conditional 24; Deny: 381. Giá trị giữ **nguyên văn** file module (chú thích `¹` là quy ước chung ở [permission-matrix §1](permission-matrix.md#1-cách-đọc); nhãn `TWN-Cn`, `LAB-Cn` và chỉ số trên khác tra tại file module).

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
| PERM-ACC-014 | `organization.read` | Xem tổ chức | Organization | Không |
| PERM-ACC-018 | `member.read.organization` | Xem thành viên tổ chức | Organization | Không |
| PERM-ACC-020 | `member.remove.organization` | Gỡ thành viên / tự rời | Own | Có |
| PERM-ACC-025 | `role_assignment.read` | Xem role assignment | Own | Không |
| PERM-ACC-033 | `otp.send` | Gửi/xác minh OTP | Own | Có |
| PERM-ACC-034 | `auth.oauth.login` | Đăng nhập/liên kết Google | Own | Có |
| PERM-ACC-035 | `auth.logout_all.own` | Đăng xuất khỏi tất cả thiết bị | Own | Có |
| PERM-ACC-036 | `profile_preference.manage.own` | Quản lý sở thích, ghế yêu thích, nhu cầu tiếp cận | Own | Có |
| PERM-ACC-037 | `notification_preference.manage.own` | Quản lý tùy chọn thông báo | Own | Không |
| PERM-ACC-038 | `account.close.own` | Tự khóa / yêu cầu xóa tài khoản | Conditional | Có |
| PERM-ACC-039 | `login_history.read.own` | Xem lịch sử đăng nhập của mình | Own | Không |
| PERM-ACC-051 | `approval.read` | Xem hộp phê duyệt & lịch sử phê duyệt | Organization | Không |
| PERM-ACC-053 | `approval.request` | Gửi yêu cầu phê duyệt | Conditional | Có |
| PERM-ACC-054 | `approval.cancel.own` | Hủy yêu cầu phê duyệt của mình | Own | Có |
| PERM-ACC-057 | `invitation.respond.own` | Nhận / từ chối lời mời vào tổ chức | Own | Có |

**MOD-02 EVT — Event Management** ([nguồn](../06-modules/02-event-management/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-EVT-001 | `event.read.public` | Xem sự kiện công khai | Allow | Không |
| PERM-EVT-012 | `event.read.organization` | Xem sự kiện nội bộ (mọi trạng thái) | Organization | Không |
| PERM-EVT-014 | `venue.manage.organization` | Quản lý địa điểm | Organization | Có |
| PERM-EVT-015 | `venue.read.organization` | Xem địa điểm | Organization | Không |
| PERM-EVT-017 | `performance.read.assigned` | Xem suất được phân công | Organization | Không |
| PERM-EVT-021 | `inventory_quota.manage.organization` | Quản lý số lượng & holdback | Conditional | Có |
| PERM-EVT-023 | `event_policy.read.organization` | Xem chính sách (nội bộ, mọi phiên bản) | Organization | Không |
| PERM-EVT-025 | `event_report.read.organization` | Xem báo cáo sự kiện của tổ chức | Conditional | Có |
| PERM-EVT-028 | `event_favorite.manage.own` | Yêu thích sự kiện | Own | Không |
| PERM-EVT-029 | `organizer_follow.manage.own` | Theo dõi Ban tổ chức | Own | Không |
| PERM-EVT-030 | `sale_subscription.manage.own` | Đăng ký thông báo mở bán | Own | Không |
| PERM-EVT-033 | `venue_schedule.manage.venue` | Quản lý lịch địa điểm (thiết lập, bảo trì, giữ chỗ) | Venue | Có |

**MOD-03 MAP — Seat Map Engine** ([nguồn](../06-modules/03-seat-map-engine/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-MAP-001 | `seat_map.create` | Tạo sơ đồ | Organization | Có |
| PERM-MAP-002 | `seat_map.read` | Đọc sơ đồ/version (kể cả draft) | Organization | Không |
| PERM-MAP-003 | `seat_map.update` | Sửa draft (mọi thao tác thiết kế) | Organization | Không |
| PERM-MAP-004 | `seat_map.delete` | Xóa draft / sơ đồ chưa từng publish | Organization | Có |
| PERM-MAP-005 | `seat_map.publish` | Publish version | Organization | Có |
| PERM-MAP-006 | `seat_map.archive` | Archive version | Organization | Có |
| PERM-MAP-007 | `seat_map.import` | Import JSON | Organization | Có |
| PERM-MAP-008 | `seat_map.export` | Export JSON | Organization | Có |
| PERM-MAP-009 | `seat_map.read.public` | Xem sơ đồ đã publish của suất diễn công khai | Allow | Không |
| PERM-MAP-010 | `seat_map.heatmap.read` | Xem heatmap | Organization | Không |
| PERM-MAP-011 | `seat_map.layout_change.request` | Đánh giá tác động đổi bố cục khi đang bán | Organization | Có |
| PERM-MAP-013 | `seat_map.manage` | Sửa thông tin sơ đồ, đánh dấu/bỏ đánh dấu mẫu | Organization | Có |
| PERM-MAP-014 | `seat_map.revision.read` | Xem lịch sử chỉnh sửa (revision) | Organization | Không |
| PERM-MAP-015 | `seat_map.change_request.create` | Tạo yêu cầu thay đổi sơ đồ đã mở bán | Organization | Có |
| PERM-MAP-016 | `seat_map.change_request.cancel.own` | Hủy yêu cầu thay đổi đang chờ | Own | Có |

**MOD-04 BKG — Real-time Booking Engine** ([nguồn](../06-modules/04-booking-engine/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-BKG-001 | `seat.read` | Xem trạng thái ghế (snapshot/delta) | Allow | Không |
| PERM-BKG-009 | `seat.block` | Khóa ghế AVAILABLE → BLOCKED | Conditional | Có |
| PERM-BKG-010 | `seat.unblock` | Mở khóa ghế BLOCKED/MAINTENANCE/RESERVED → AVAILABLE | Conditional | Có |
| PERM-BKG-016 | `booking.inventory.read` | Xem tổng hợp tồn kho (đếm theo trạng thái/hạng vé) | Organization | Không |
| PERM-BKG-017 | `seat.maintenance` | Đặt / gỡ trạng thái MAINTENANCE | Conditional | Có |

**MOD-06 SSA — Smart Seat Allocation** ([nguồn](../06-modules/06-smart-seat-allocation/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-SSA-004 | `allocation_policy.read` | Xem chính sách phân bổ sự kiện | Organization | Không |

**MOD-07 PRC — Dynamic Pricing Engine** ([nguồn](../06-modules/07-dynamic-pricing/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-PRC-001 | `price.read.public` | Xem giá hiện hành công khai | Allow | Không |
| PERM-PRC-009 | `price_history.read.public` | Xem lịch sử giá công khai | Allow | Không |

**MOD-09 TKT — Ticket Issuance & Check-in** ([nguồn](../06-modules/09-ticket-checkin/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-TKT-013 | `checkin_stats.read` | checkin_stats · read | Conditional | Không |
| PERM-TKT-014 | `gate.manage` | gate · sync/update | Organization | Có |
| PERM-TKT-025 | `gate_dispatch.manage` | gate_dispatch · create/cancel | Conditional | Có |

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
| PERM-RCV-001 | `incident.report` | Báo cáo sự cố | Organization | Có |
| PERM-RCV-002 | `incident.read` | Xem sự cố | Organization | Không |
| PERM-RCV-020 | `recovery_report.read` | Xem báo cáo sau sự cố | Organization | Không |
| PERM-RCV-025 | `incident.activity.create` | Ghi tiến độ sự cố | Organization | Có |
| PERM-RCV-026 | `incident.dashboard.read` | Xem dashboard sự cố | Organization | Không |
| PERM-RCV-028 | `incident.maintenance_handover` | Bàn giao ghế hỏng sang bảo trì | Organization | Có |
| PERM-RCV-029 | `seat_map_change_impact.read` | Xem tác động thay đổi sơ đồ | Organization | Không |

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

**MOD-17 FRG — Predictive Seat Fragmentation** ([nguồn](../06-modules/17-predictive-seat-fragmentation/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-FRG-001 | `fragmentation_snapshot.read` | Xem snapshot, segment, orphan, policy | Conditional¹ | Không |
| PERM-FRG-003 | `fragmentation_heatmap.read` | Xem heatmap rủi ro | Conditional¹ | Không |
| PERM-FRG-010 | `fragmentation_alert.read` | Xem cảnh báo khu vực phân mảnh cao | Conditional¹ | Không |

**MOD-19 TWN — Event Digital Twin** ([nguồn](../06-modules/19-event-digital-twin/roles-permissions.md))

| PERM | Code | Hành động | Giá trị | Audit |
|---|---|---|---|---|
| PERM-TWN-001 | `simulation_scenario.create` | Tạo scenario | TWN-C1 | Có |
| PERM-TWN-002 | `simulation_scenario.read` | Xem scenario | TWN-C1 | Không |
| PERM-TWN-003 | `simulation_scenario.update` | Sửa scenario `DRAFT` | TWN-C1 | Có |
| PERM-TWN-004 | `simulation_scenario.archive` | Lưu trữ (archive) scenario | TWN-C1 | Có |
| PERM-TWN-005 | `simulation_run.start` | Khởi chạy run | TWN-C1 | Có |
| PERM-TWN-006 | `simulation_run.control` | Điều khiển run (tốc độ, pause, resume, cancel) | TWN-C1 | Có |
| PERM-TWN-007 | `simulation_run.read` | Xem run, KPI, event log | TWN-C1 | Không |
| PERM-TWN-008 | `simulation_run.compare` | So sánh run, what-if | TWN-C1 | Không |
| PERM-TWN-009 | `simulation_report.export` | Xuất báo cáo | TWN-C1 | Có |
| PERM-TWN-012 | `simulation_decision.create` | Tạo phân tích quyết định (chi phí – lợi ích, rủi ro, đề xuất) | TWN-C1 | Có |
| PERM-TWN-013 | `simulation_decision.read` | Xem phân tích quyết định và lịch sử mô phỏng | TWN-C1 | Không |

## 10. Hành động không được phép

Role có **381 ô Deny** trong 473 permission. Các hành động cấm quan trọng:

- Sửa version `PUBLISHED` (INV-008); xóa sơ đồ đã từng publish (PERM-MAP-004 chỉ draft chưa publish).
- Khóa ghế lý do `INCIDENT`/`QUOTA` hoặc đặt ghế `RECOVERY_HOLD`/`RESERVED`, khóa ghế đang `HELD`/`PAYMENT_PENDING`/`SOLD` (PERM-BKG-009 chỉ `PRODUCTION`, `NOT_FOR_SALE` với ghế `AVAILABLE`).
- Tạo/sửa sự kiện, suất diễn, bảng giá (PERM-EVT-002, PERM-EVT-016, PERM-PRC-002 Deny).
- Phân công Staff (PERM-TKT-015 Deny).
- Xem đơn/người mua (PERM-BKG-007 Deny) và mọi quyền tài chính.
- Mời thành viên (PERM-ACC-019 Deny); chỉ tự rời tổ chức (PERM-ACC-020 Own).

Ngoài ra áp dụng các hành động **không role nào** được làm (role-overview §5) và nguyên tắc deny-by-default ([access-control.md](access-control.md)).

## 11. Điều kiện cần phê duyệt

Venue Manager không có ô Approval Required. Đổi bố cục khi suất đang bán (PERM-MAP-011) chỉ tạo **đánh giá tác động**; gắn version mới vào suất diễn do MOD-02 thực hiện theo quyết định của Organizer.

Permission còn hiệu lực của role có giá trị `Approval Required` hoặc cột Phê duyệt khác "Không" ở file module (4). Từ đặc tả v2, mọi quyết định duyệt đi qua engine phê duyệt chung MOD-01 (`approval_requests`, loại đối tượng theo registry D9 — [role-overview §7](role-overview.md#7-engine-phê-duyệt-và-registry-đối-tượng)):

| PERM | Code | Giá trị của role | Phê duyệt (nguyên văn module) |
|---|---|---|---|
| PERM-ACC-013 | `organization.create` | Conditional | Admin duyệt (PERM-ACC-016) |
| PERM-ACC-053 | `approval.request` | Conditional | Đối tượng chỉ có hiệu lực sau phê duyệt |
| PERM-MAP-011 | `seat_map.layout_change.request` | Organization | Áp version cho suất đang bán cần yêu cầu thay đổi `APPROVED` (PERM-MAP-015, BR-MAP-038); `RECOVERY_REQUIRED` thêm phê duyệt phương án MOD-12 (SOD-02) |
| PERM-MAP-015 | `seat_map.change_request.create` | Organization | Có — approval request MOD-01 |

## 12. Quan hệ với role khác

| Role | Quan hệ |
|---|---|
| ROLE-03 ORGANIZER | Mời và cấp role (scope ORGANIZATION hoặc VENUE); dùng sơ đồ đã publish để tạo suất diễn |
| ROLE-05 STAFF | Làm việc tại cổng do Venue Manager cấu hình |
| ROLE-07 OPERATOR | Nhận báo cáo sự cố cơ sở vật chất và xác nhận (PERM-RCV-003) |
| ROLE-08 ANALYST | Cung cấp heatmap/phân mảnh giúp cải thiện bố trí ở version sau |

```mermaid
flowchart LR
    ORG["ROLE-03 Organizer"] -->|"mời, cấp scope VENUE"| VM["ROLE-04 Venue Manager"]
    VM -->|"publish sơ đồ"| ORG
    VM -->|"cấu hình cổng"| ST["ROLE-05 Staff"]
    VM -->|"báo cáo sự cố"| OP["ROLE-07 Operator"]
    AN["ROLE-08 Analyst"] -->|"heatmap phân mảnh"| VM
```

## 13. User Journey

```mermaid
flowchart TD
    A["Nhận lời mời, scope VENUE"] --> B["Tạo sơ đồ, sân khấu, khán đài"]
    B --> C["Sinh hàng ghế, đánh số, khai báo lối đi"]
    C --> D["Kiểm tra va chạm và hợp lệ"]
    D --> E{"Hợp lệ?"}
    E -- "Không" --> C
    E -- "Có" --> F["Publish version"]
    F --> G["Cấu hình cổng soát vé"]
    G --> H["Đặt ghế MAINTENANCE trước mở bán"]
    H --> I["Xem heatmap, phân mảnh sau đợt bán"]
    I --> J["Tạo version mới cho mùa sau"]
```

## 14. Tình huống ngoại lệ

| Tình huống | Xử lý mong đợi | Nguồn |
|---|---|---|
| Hai editor cùng sửa một draft | Optimistic lock, người sau nhận 409 | EC-MAP-001 |
| Double-click Publish | Idempotent, chỉ một version `PUBLISHED` | EC-MAP-003 |
| Đổi bố cục xóa ghế đang `HELD` | Đánh giá tác động báo xung đột, không rebind khi hold còn hiệu lực | EC-MAP-012 |
| File import chứa nhãn có ký tự HTML/script | Escape/từ chối khi import | EC-MAP-017 |
| Thiết bị yếu mở sơ đồ 50.000 ghế | Canvas 2D (ADR-006); hiệu năng render là mục tiêu PoC-03, chưa đo | EC-MAP-015 |

## 15. Yêu cầu Audit Log

Ghi audit: publish/archive version, khóa/mở khóa ghế (kèm lý do), cấu hình cổng, báo cáo sự cố. Venue Manager **không** đọc trực tiếp `audit_logs` (PERM-TTM-017 Deny); lịch sử thay đổi của venue xem qua lịch sử nghiệp vụ của module ([audit-logging §5](../15-security/audit-logging.md#5-lưu-giữ-và-truy-cập), đã xử lý MT-04).

Permission còn hiệu lực của role có cột Audit = "Có"/"Bắt buộc" ở file module: **47**.

| Module | PERM phải ghi `audit_logs` |
|---|---|
| MOD-01 ACC | PERM-ACC-002 `auth.login`, PERM-ACC-003 `auth.logout.own`, PERM-ACC-004 `email.verify.own`, PERM-ACC-005 `password.reset`, PERM-ACC-006 `password.change.own`, PERM-ACC-008 `profile.update.own`, PERM-ACC-009 `mfa.manage.own`, PERM-ACC-010 `session.manage.own`, PERM-ACC-011 `device.manage.own`, PERM-ACC-013 `organization.create`, PERM-ACC-020 `member.remove.organization`, PERM-ACC-033 `otp.send`, PERM-ACC-034 `auth.oauth.login`, PERM-ACC-035 `auth.logout_all.own`, PERM-ACC-036 `profile_preference.manage.own`, PERM-ACC-038 `account.close.own`, PERM-ACC-053 `approval.request`, PERM-ACC-054 `approval.cancel.own` |
| MOD-02 EVT | PERM-EVT-014 `venue.manage.organization`, PERM-EVT-021 `inventory_quota.manage.organization`, PERM-EVT-025 `event_report.read.organization`, PERM-EVT-033 `venue_schedule.manage.venue` |
| MOD-03 MAP | PERM-MAP-001 `seat_map.create`, PERM-MAP-004 `seat_map.delete`, PERM-MAP-005 `seat_map.publish`, PERM-MAP-006 `seat_map.archive`, PERM-MAP-007 `seat_map.import`, PERM-MAP-008 `seat_map.export`, PERM-MAP-011 `seat_map.layout_change.request`, PERM-MAP-013 `seat_map.manage`, PERM-MAP-015 `seat_map.change_request.create`, PERM-MAP-016 `seat_map.change_request.cancel.own` |
| MOD-04 BKG | PERM-BKG-009 `seat.block`, PERM-BKG-010 `seat.unblock`, PERM-BKG-017 `seat.maintenance` |
| MOD-09 TKT | PERM-TKT-014 `gate.manage`, PERM-TKT-025 `gate_dispatch.manage` |
| MOD-12 RCV | PERM-RCV-001 `incident.report`, PERM-RCV-025 `incident.activity.create`, PERM-RCV-028 `incident.maintenance_handover` |
| MOD-19 TWN | PERM-TWN-001 `simulation_scenario.create`, PERM-TWN-003 `simulation_scenario.update`, PERM-TWN-004 `simulation_scenario.archive`, PERM-TWN-005 `simulation_run.start`, PERM-TWN-006 `simulation_run.control`, PERM-TWN-009 `simulation_report.export`, PERM-TWN-012 `simulation_decision.create` |

Định dạng bản ghi, retention và quyền đọc audit: [audit-logging.md](../15-security/audit-logging.md).

## 16. Least Privilege và Separation of Duties

- Scope VENUE giới hạn một người vào đúng một địa điểm — hẹp hơn ORGANIZATION.
- Không có quyền tài chính hay dữ liệu người mua; tồn kho chỉ ở dạng đếm.
- SoD: Venue Manager publish sơ đồ, Organizer quyết định gắn sơ đồ vào suất diễn và mở bán.
- DM-OPEN-03: nếu role chưa được seed ở Phase 1, Seat Map Studio `/organizer/studio/...` vẫn dùng được bởi Organizer.

- Phạm vi phát hành: Phase 1 — đặc tả v2 giao R04 quản lý địa điểm, sơ đồ và tình trạng ghế; DM-OPEN-03 đề xuất có role từ Phase 1–2 (chưa chốt). Câu hỏi thời điểm có role Staff, Accountant, Venue Manager, Super Admin theo lộ trình 5 phase được theo dõi tại DM-OPEN-03 ([domain-model.md](../08-system-design/domain-model.md)) và [README.md](README.md) §5.

## 17. Liên kết

- [role-overview.md](role-overview.md) — tổng quan 10 role, SoD SOD-01..07
- [permission-matrix.md](permission-matrix.md) — ma trận 473 permission
- [access-control.md](access-control.md) · [data-ownership.md](data-ownership.md) · [organization-access.md](organization-access.md)
- [authorization-security.md](../15-security/authorization-security.md) · [data-protection.md](../15-security/data-protection.md)

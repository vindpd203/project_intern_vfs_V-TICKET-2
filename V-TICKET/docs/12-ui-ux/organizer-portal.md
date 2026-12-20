# Organizer Portal — V-TICKET 2.0

> Backoffice của tổ chức (đặc tả v2 mục VIII: "Quản lý sự kiện, địa điểm, sơ đồ"): tạo và vận hành sự kiện, suất diễn, hạng vé, chính sách, đợt mở bán, khuyến mãi, tồn kho ghế, phân bổ/tối ưu, giá, check-in, phê duyệt của tổ chức, báo cáo.
> Màn hình chỉ **tham chiếu** bằng mã SCR. Tất cả: **⬜ Not Started (Planned)**. Prefix `/organizer`; khu vực con: **Seat Map Studio** `/organizer/studio/...` ([seat-map-studio.md](seat-map-studio.md)) và **Digital Twin** `/organizer/twin/...` ([simulation-studio.md](simulation-studio.md)). Cây route: [sitemap §3.2](sitemap.md#32-organizer-portal--organizer).

## 1. Mục đích

- Cho Organizer đi từ **bản nháp sự kiện → kiểm duyệt → công bố → mở bán → kết thúc** mà không cần hỗ trợ kỹ thuật (Phase 1 cho cấu hình, Phase 2 cho bán vé).
- Cấu hình những tham số quyết định trải nghiệm mở bán: hold TTL, tối đa vé/đơn, phòng chờ, đợt mở bán, khuyến mãi (MOD-02), chính sách mua công bằng (Phase 4), bảng giá và giá động (Phase 4), chính sách phân bổ/tối ưu (Phase 3).
- Theo dõi bán vé, tồn kho, check-in theo thời gian thực; duyệt các yêu cầu cấp tổ chức (giá, đổi sơ đồ sau mở bán, phương án phục hồi, hoàn tiền hàng loạt cấp 1).
- Desktop-first (≥ 1280 px); bảng dữ liệu dày nhưng vẫn WCAG 2.1 AA.

## 2. Người dùng

Mọi quyền ở portal này giới hạn trong **tổ chức hoạt động** ([navigation.md §5](navigation.md#5-người-dùng-nhiều-role--chuyển-portal-và-ngữ-cảnh)).

| Role | Phạm vi trong portal | Ghi chú |
|---|---|---|
| ROLE-03 ORGANIZER | Toàn bộ portal (ghi), duyệt trong hộp SCR-ACC-029 | Không duyệt yêu cầu do chính mình tạo (BR-ACC-053) |
| ROLE-04 VENUE_MANAGER | Địa điểm, lịch địa điểm, cổng, holdback `PRODUCTION`, khóa/bảo trì ghế, tồn kho và check-in của venue trong scope, Seat Map Studio, báo sự cố | Theo dõi yêu cầu của mình ở SCR-ACC-029 (không duyệt) |
| ROLE-06 ACCOUNTANT (cấp tổ chức) | Đọc sự kiện, chính sách, báo cáo, tồn kho/đơn (PII che), giá, khuyến mãi, dự báo doanh thu | Portal nhà là [Finance Portal](finance-portal.md) |
| ROLE-08 ANALYST (cấp tổ chức) | Đọc báo cáo `/organizer/reports`, insight phân bổ/gợi ý/phân mảnh, check-in | Chỉ dữ liệu tổng hợp/ẩn danh |
| ROLE-02 CUSTOMER | Chỉ SCR-ACC-010 (đăng ký tổ chức) | Sau khi tổ chức được xác minh (`ORGANIZATION_VERIFICATION`, WF-GEN-002) thì nhận ORGANIZER |

## 3. Cây điều hướng

Sidebar (nhóm theo nghiệp vụ; mục ẩn khi module chưa bật theo phase):

- **Sự kiện** `/organizer/events` — SCR-EVT-003 (Phase 1)
  - Sự kiện `/organizer/events/:id` — tab: Thông tin SCR-EVT-004 · Nội dung SCR-EVT-018 · Suất diễn SCR-EVT-005 · Hạng vé SCR-EVT-006 · Chính sách SCR-EVT-007 · Đợt mở bán SCR-EVT-008 · Khuyến mãi SCR-EVT-024/025 · Vé mời SCR-EVT-023 · Vòng đời (hoãn/hủy) SCR-EVT-012 · Báo cáo SCR-EVT-013
  - Mua công bằng (Phase 4): chính sách đợt SCR-FAE-001, quyền mua SCR-FAE-011, giới hạn mua SCR-FAE-010
  - Phân bổ & tối ưu (Phase 3): chính sách SCR-SSA-004, insight SCR-SSA-005, batch SCR-GSO-003/004/005, hồ sơ tối ưu SCR-GSO-010/011, phân mảnh SCR-FRG-006/008, gợi ý SCR-REC-006/009
  - Khác: bán lại SCR-RSL-007 (Phase 4), phí hủy SCR-PAY-026, chính sách phục hồi SCR-RCV-010 (Phase 4)
  - **Suất diễn** `…/performances/:performanceId/…` — Tồn kho SCR-BKG-006 · Khóa/bảo trì/để dành ghế SCR-BKG-007 · Vé mời SCR-BKG-011 · Phòng chờ SCR-WRM-003/007 · Giá SCR-PRC-001..003 · Ảnh hưởng SCR-EVT-022 · Phân mảnh SCR-FRG-001..005, 007, 009 · Cài đặt gợi ý SCR-REC-007
  - **Vận hành suất** `/organizer/performances/:performanceId/…` — Check-in SCR-TKT-006 · Cổng SCR-TKT-008 / trực tiếp SCR-TKT-018 · Phân công Staff SCR-TKT-009 · Vé SCR-TKT-010 · Ngoại lệ check-in SCR-TKT-017 · Heatmap SCR-MAP-008
- **Địa điểm** `/organizer/venues` — SCR-EVT-009 → SCR-EVT-020, lịch SCR-EVT-021
  - **Seat Map Studio** `/organizer/studio/venues/:venueId/seat-maps` — SCR-MAP-001, 002, 005..007, 010, 012, 015, 016 ([seat-map-studio.md](seat-map-studio.md))
- **Giá** `/organizer/pricing` (Phase 4) — chính sách SCR-PRC-012/013, giá theo ghế SCR-PRC-014, phân tích SCR-PRC-015
- **Mô phỏng** `/organizer/twin` (Phase 5) — SCR-TWN-001..012 ([simulation-studio.md](simulation-studio.md))
- **Báo cáo** `/organizer/reports` (Phase 5) — SCR-AIM-013, 014, 007, 019, 009, thư viện SCR-AIM-017
- **Phê duyệt** `/organizer/approvals` — SCR-ACC-029 (badge)
- **Sự cố & phục hồi** `/organizer/incidents` — SCR-RCV-012, báo sự cố SCR-RCV-002, duyệt phương án SCR-RCV-005, lịch sử SCR-TTM-008 (Phase 4–5)
- **Tài chính tổ chức** `/organizer/finance` — SCR-PAY-013; hoàn tiền (alias) `/organizer/refunds` SCR-PAY-005, `/organizer/refunds/dashboard` SCR-PAY-020
- **Tổ chức** `/organizer/organization` — SCR-ACC-011 (tạo mới SCR-ACC-010), thành viên SCR-ACC-012, chuyển quyền sở hữu SCR-ACC-023, preset gợi ý SCR-REC-005

## 4. Màn hình (theo ID)

<!-- GEN:screens-Organizer:start -->
**103 màn hình đang hiệu lực** (+2 Deprecated) có mặt ở portal này — sinh bằng script từ `06-modules/*/ui-ux.md`, chỉ liệt kê route thuộc prefix của portal.

| SCR | Tên | Route | Roles | Module | Phase | Trạng thái |
|---|---|---|---|---|---|---|
| SCR-ACC-010 | Đăng ký tổ chức | `/organizer/organization/new` | CU | [MOD-01](../06-modules/01-account-identity/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-ACC-011 | Hồ sơ & trạng thái tổ chức, chủ sở hữu, chuyển quyền quản lý | `/organizer/organization` | OR, VM, AC, AN | [MOD-01](../06-modules/01-account-identity/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-ACC-012 | Thành viên & trạng thái hoạt động, lời mời, role & scope | `/organizer/members` | OR, VM, AC, AN | [MOD-01](../06-modules/01-account-identity/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-ACC-023 | Chấp nhận/từ chối nhận quyền sở hữu tổ chức | `/organizer/ownership-transfers/:id` | OR | [MOD-01](../06-modules/01-account-identity/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-ACC-029 | Hộp phê duyệt của tổ chức | `/organizer/approvals` | OR, VM | [MOD-01](../06-modules/01-account-identity/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-EVT-003 | Danh sách sự kiện của tổ chức | `/organizer/events` | OR, VM, AC, AN | [MOD-02](../06-modules/02-event-management/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-EVT-004 | Trình tạo/sửa sự kiện | `/organizer/events/:id` | OR, VM, AC, AN | [MOD-02](../06-modules/02-event-management/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-EVT-005 | Quản lý suất diễn, lịch venue | `/organizer/events/:id/performances` | OR | [MOD-02](../06-modules/02-event-management/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-EVT-006 | Hạng vé, phân bổ trên sơ đồ, số lượng, holdback | `/organizer/events/:id/tiers` | OR, VM | [MOD-02](../06-modules/02-event-management/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-EVT-007 | Chính sách bán & hoàn tiền, lịch sử phiên bản | `/organizer/events/:id/policies` | OR, VM, AC, AN | [MOD-02](../06-modules/02-event-management/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-EVT-008 | Đợt mở bán, điều khiển mở/tạm dừng/đóng | `/organizer/events/:id/sales-phases` | OR | [MOD-02](../06-modules/02-event-management/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-EVT-009 | Danh sách & form địa điểm | `/organizer/venues` | OR, VM | [MOD-02](../06-modules/02-event-management/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-EVT-012 | Hoãn, dời lịch, hủy, kết thúc thủ công | `/organizer/events/:id/lifecycle` | OR | [MOD-02](../06-modules/02-event-management/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-EVT-013 | Báo cáo sự kiện | `/organizer/events/:id/report` | OR, VM, AC, AN | [MOD-02](../06-modules/02-event-management/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-EVT-018 | Media, nội dung chi tiết, nghệ sĩ/diễn giả, nhà tài trợ, danh mục | `/organizer/events/:id/content` | OR, VM, AC, AN | [MOD-02](../06-modules/02-event-management/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-EVT-020 | Chi tiết địa điểm: khu, cổng, tiện ích, hỗ trợ tiếp cận | `/organizer/venues/:id` | OR, VM | [MOD-02](../06-modules/02-event-management/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-EVT-021 | Lịch địa điểm, trùng lịch, bảo trì, giữ chỗ | `/organizer/venues/:id/schedule` | OR, VM | [MOD-02](../06-modules/02-event-management/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-EVT-022 | Khách hàng bị ảnh hưởng và lựa chọn giữ vé/hoàn tiền/đổi suất | `/organizer/events/:id/performances/:performanceId/impact` | OR, AC, AN | [MOD-02](../06-modules/02-event-management/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-EVT-023 | Kho vé mời theo suất, phát hành, thu hồi | `/organizer/events/:id/invitations` | OR | [MOD-02](../06-modules/02-event-management/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-EVT-024 | Danh sách chương trình khuyến mãi + tổng quan hiệu quả | `/organizer/events/:id/promotions` | OR, AC, AN | [MOD-02](../06-modules/02-event-management/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-EVT-025 | Tạo/sửa chương trình, ưu đãi, đối tượng, giới hạn, mã voucher,… | `/organizer/events/:id/promotions/:promotionId` | OR, AC, AN | [MOD-02](../06-modules/02-event-management/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-MAP-001 | Danh sách sơ đồ của địa điểm | `/organizer/studio/venues/:venueId/seat-maps` | OR, VM, OP, AD | [MOD-03](../06-modules/03-seat-map-engine/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-MAP-002 | Seat Map Editor | `/organizer/studio/seat-maps/:seatMapId/versions/:versionId/edit` | OR, VM, ST, OP, AN, AD, SA | [MOD-03](../06-modules/03-seat-map-engine/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-MAP-003 | Hộp thoại sinh hàng ghế | nhúng | OR, VM | [MOD-03](../06-modules/03-seat-map-engine/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-MAP-004 | Panel kiểm tra & publish | nhúng | OR, VM | [MOD-03](../06-modules/03-seat-map-engine/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-MAP-005 | Lịch sử phiên bản & so sánh | `/organizer/studio/seat-maps/:seatMapId/versions` | OR, VM, OP, AD | [MOD-03](../06-modules/03-seat-map-engine/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-MAP-006 | Import/Export | `/organizer/studio/seat-maps/:seatMapId/import` | OR, VM | [MOD-03](../06-modules/03-seat-map-engine/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-MAP-007 | Preview | `/organizer/studio/seat-maps/:seatMapId/versions/:versionId/preview` | OR, VM, ST, OP | [MOD-03](../06-modules/03-seat-map-engine/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-MAP-008 | Heatmap & dashboard sơ đồ ghế | `/organizer/performances/:performanceId/heatmap` | OR, OP, AN, AD | [MOD-03](../06-modules/03-seat-map-engine/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-MAP-010 | Đánh giá tác động đổi bố cục | `/organizer/studio/seat-maps/:seatMapId/versions/:versionId/impact` | OR, VM, OP | [MOD-03](../06-modules/03-seat-map-engine/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-MAP-012 | Tạo sơ đồ (trống / từ mẫu / nhân bản) | `/organizer/studio/venues/:venueId/seat-maps/new` | OR, VM | [MOD-03](../06-modules/03-seat-map-engine/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-MAP-013 | Panel layer & đối tượng | nhúng | OR, VM | [MOD-03](../06-modules/03-seat-map-engine/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-MAP-014 | Panel cấu hình ghế | nhúng | OR, VM | [MOD-03](../06-modules/03-seat-map-engine/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-MAP-015 | Lịch sử chỉnh sửa | `/organizer/studio/seat-maps/:seatMapId/versions/:versionId/history` | OR, VM, OP, AD | [MOD-03](../06-modules/03-seat-map-engine/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-MAP-016 | Yêu cầu thay đổi sơ đồ đã mở bán | `/organizer/studio/seat-maps/:seatMapId/change-requests/:changeRequestId` | OR, VM, OP | [MOD-03](../06-modules/03-seat-map-engine/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-BKG-006 | Tồn kho & đơn suất diễn | `/organizer/events/:eventId/performances/:performanceId/inventory` | OR, VM, AC | [MOD-04](../06-modules/04-booking-engine/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-BKG-007 | Khóa / bảo trì / để dành ghế | `/organizer/events/:eventId/performances/:performanceId/seat-blocks` | OR, VM | [MOD-04](../06-modules/04-booking-engine/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-BKG-011 | Phát hành vé mời | `/organizer/events/:eventId/performances/:performanceId/invitations` | OR | [MOD-04](../06-modules/04-booking-engine/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-WRM-003 | Cấu hình phòng chờ | `/organizer/events/:eventId/performances/:performanceId/queue` | OR, OP | [MOD-05](../06-modules/05-virtual-waiting-room/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-WRM-007 | Dashboard hàng đợi của suất diễn (chỉ đọc) | `/organizer/events/:eventId/performances/:performanceId/queue/dashboard` | OR | [MOD-05](../06-modules/05-virtual-waiting-room/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-SSA-004 | Chính sách phân bổ sự kiện | `/organizer/events/:eventId/allocation-policy` | OR, VM, OP, AN | [MOD-06](../06-modules/06-smart-seat-allocation/ui-ux.md) | Phase 3 | ⬜ Planned |
| SCR-SSA-005 | Nhật ký & chỉ số gợi ý | `/organizer/events/:eventId/allocation-insights` | OR, OP, AN | [MOD-06](../06-modules/06-smart-seat-allocation/ui-ux.md) | Phase 3 | ⬜ Planned |
| SCR-PRC-001 | Bảng giá | `/organizer/events/:eventId/performances/:performanceId/pricing` | OR, AC, AN, AD | [MOD-07](../06-modules/07-dynamic-pricing/ui-ux.md) | Phase 4 | ⬜ Planned |
| SCR-PRC-002 | Quy tắc giá động | `/organizer/events/:eventId/performances/:performanceId/pricing/rules` | OR | [MOD-07](../06-modules/07-dynamic-pricing/ui-ux.md) | Phase 4 | ⬜ Planned |
| SCR-PRC-003 | Lịch sử giá (nội bộ) | `/organizer/events/:eventId/performances/:performanceId/pricing/history` | OR, AC | [MOD-07](../06-modules/07-dynamic-pricing/ui-ux.md) | Phase 4 | ⬜ Planned |
| SCR-PRC-004 | Danh sách khuyến mãi | `/organizer/events/:eventId/promotions` | — | [MOD-07](../06-modules/07-dynamic-pricing/ui-ux.md) | Phase 4 | ⚠️ Deprecated (ADR-014) |
| SCR-PRC-005 | Trình soạn khuyến mãi | `/organizer/events/:eventId/promotions/:promotionId` | — | [MOD-07](../06-modules/07-dynamic-pricing/ui-ux.md) | Phase 4 | ⚠️ Deprecated (ADR-014) |
| SCR-PRC-012 | Danh sách chính sách định giá | `/organizer/pricing/policies` | OR, AC | [MOD-07](../06-modules/07-dynamic-pricing/ui-ux.md) | Phase 4 | ⬜ Planned |
| SCR-PRC-013 | Trình soạn chính sách định giá | `/organizer/pricing/policies/:policyId` | OR | [MOD-07](../06-modules/07-dynamic-pricing/ui-ux.md) | Phase 4 | ⬜ Planned |
| SCR-PRC-014 | Trình tô giá trên sơ đồ ghế | `/organizer/pricing/performances/:performanceId/seat-prices` | OR | [MOD-07](../06-modules/07-dynamic-pricing/ui-ux.md) | Phase 4 | ⬜ Planned |
| SCR-PRC-015 | Phân tích giá (Organizer) | `/organizer/pricing/analytics` | OR, AC | [MOD-07](../06-modules/07-dynamic-pricing/ui-ux.md) | Phase 4 | ⬜ Planned |
| SCR-PAY-005 | Hàng đợi hoàn tiền | `/organizer/refunds` (alias) | OR, AC, OP, AD | [MOD-08](../06-modules/08-wallet-payment/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-PAY-013 | Escrow | `/organizer/finance` | OR | [MOD-08](../06-modules/08-wallet-payment/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-PAY-020 | Dashboard hoàn tiền | `/organizer/refunds/dashboard` (alias) | OR, AC, OP | [MOD-08](../06-modules/08-wallet-payment/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-PAY-026 | Chính sách phí hủy của sự kiện | `/organizer/events/:eventId/cancellation-fee` | OR | [MOD-08](../06-modules/08-wallet-payment/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-TKT-006 | Dashboard check-in | `/organizer/performances/:performanceId/checkin` | OR, VM, AN | [MOD-09](../06-modules/09-ticket-checkin/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-TKT-008 | Cổng và phân công | `/organizer/performances/:performanceId/gates` | OR, VM | [MOD-09](../06-modules/09-ticket-checkin/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-TKT-009 | Cổng và phân công | `/organizer/performances/:performanceId/staff` | OR | [MOD-09](../06-modules/09-ticket-checkin/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-TKT-010 | Danh sách vé suất diễn (Organizer) | `/organizer/performances/:performanceId/tickets` | OR | [MOD-09](../06-modules/09-ticket-checkin/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-TKT-017 | Duyệt ngoại lệ check-in (Organizer) | `/organizer/performances/:performanceId/checkin-exceptions` | OR | [MOD-09](../06-modules/09-ticket-checkin/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-TKT-018 | Tải cổng & điều phối (Organizer) | `/organizer/performances/:performanceId/gates/live` | OR, VM | [MOD-09](../06-modules/09-ticket-checkin/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-RSL-007 | Cấu hình resale & chuyển nhượng sự kiện | `/organizer/events/:eventId/resale` | OR | [MOD-10](../06-modules/10-resale-marketplace/ui-ux.md) | Phase 4 | ⬜ Planned |
| SCR-AIM-007 | Dashboard dự báo sự kiện | `/organizer/reports/events/:eventId/forecasts` | OR, AC, AN | [MOD-11](../06-modules/11-ai-machine-learning/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-AIM-009 | Phân nhóm khách | `/organizer/reports/segments` | OR, AN | [MOD-11](../06-modules/11-ai-machine-learning/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-AIM-013 | Trung tâm báo cáo nhà tổ chức | `/organizer/reports` | OR, AN | [MOD-11](../06-modules/11-ai-machine-learning/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-AIM-014 | Báo cáo sự kiện & sau sự kiện | `/organizer/reports/events/:eventId` | OR, VM, AN | [MOD-11](../06-modules/11-ai-machine-learning/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-AIM-017 | Thư viện báo cáo & lịch gửi | `/organizer/reports/library` | OR, AC, OP, AN | [MOD-11](../06-modules/11-ai-machine-learning/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-AIM-019 | Phân tích giá & khuyến mãi | `/organizer/reports/events/:eventId/pricing` | OR, AC, AN | [MOD-11](../06-modules/11-ai-machine-learning/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-RCV-002 | Báo cáo sự cố | `/organizer/incidents/new` | OR, VM, ST, OP | [MOD-12](../06-modules/12-adaptive-recovery/ui-ux.md) | Phase 4 | ⬜ Planned |
| SCR-RCV-005 | Phê duyệt nghiệp vụ (Organizer) | `/organizer/recovery/plans/:planId` | OR | [MOD-12](../06-modules/12-adaptive-recovery/ui-ux.md) | Phase 4 | ⬜ Planned |
| SCR-RCV-010 | Chính sách phục hồi | `/organizer/events/:eventId/recovery-policy` | OR, SA | [MOD-12](../06-modules/12-adaptive-recovery/ui-ux.md) | Phase 4 | ⬜ Planned |
| SCR-RCV-012 | Sự cố của sự kiện (Organizer Portal) | `/organizer/incidents`<br>`/organizer/incidents/:incidentId` | OR, VM | [MOD-12](../06-modules/12-adaptive-recovery/ui-ux.md) | Phase 4 | ⬜ Planned |
| SCR-GSO-003 | Danh sách batch phân bổ | `/organizer/events/:eventId/allocation-batches` | OR | [MOD-15](../06-modules/15-global-seat-optimization/ui-ux.md) | Phase 3 | ⬜ Planned |
| SCR-GSO-004 | Cấu hình batch | `/organizer/events/:eventId/allocation-batches/:batchId/settings` | OR | [MOD-15](../06-modules/15-global-seat-optimization/ui-ux.md) | Phase 3 | ⬜ Planned |
| SCR-GSO-005 | Kết quả và duyệt batch | `/organizer/events/:eventId/allocation-batches/:batchId` | OR | [MOD-15](../06-modules/15-global-seat-optimization/ui-ux.md) | Phase 3 | ⬜ Planned |
| SCR-GSO-010 | Hồ sơ trọng số mục tiêu | `/organizer/events/:eventId/optimization/profiles` | OR | [MOD-15](../06-modules/15-global-seat-optimization/ui-ux.md) | Phase 3 | ⬜ Planned |
| SCR-GSO-011 | Không gian tối ưu của sự kiện | `/organizer/events/:eventId/optimization` | OR | [MOD-15](../06-modules/15-global-seat-optimization/ui-ux.md) | Phase 3 | ⬜ Planned |
| SCR-FAE-001 | Trình cấu hình chính sách | `/organizer/events/:eventId/sales-phases/:phaseId/access-policy` | OR, OP, AD | [MOD-16](../06-modules/16-fair-access-engine/ui-ux.md) | Phase 4 | ⬜ Planned |
| SCR-FAE-010 | Giới hạn mua của sự kiện | `/organizer/events/:eventId/purchase-limits` | OR, OP, AD | [MOD-16](../06-modules/16-fair-access-engine/ui-ux.md) | Phase 4 | ⬜ Planned |
| SCR-FAE-011 | Quyền mua thành viên và nhóm khách | `/organizer/events/:eventId/sales-phases/:phaseId/entitlements` | OR | [MOD-16](../06-modules/16-fair-access-engine/ui-ux.md) | Phase 4 | ⬜ Planned |
| SCR-FRG-001 | Fragmentation Dashboard (tab Tổng quan, Khu vực & nhóm) | `/organizer/events/:eventId/performances/:performanceId/fragmentation` | OR, VM, OP, AN, AD, SA | [MOD-17](../06-modules/17-predictive-seat-fragmentation/ui-ux.md) | Phase 3 | ⬜ Planned |
| SCR-FRG-002 | Fragmentation Heatmap | `/organizer/events/:eventId/performances/:performanceId/fragmentation/heatmap` (nhúng) | OR, VM, OP, AN | [MOD-17](../06-modules/17-predictive-seat-fragmentation/ui-ux.md) | Phase 3 | ⬜ Planned |
| SCR-FRG-003 | Group Size, Group Demand & Forecast | `/organizer/events/:eventId/performances/:performanceId/fragmentation/forecast` | OR, AC, OP, AN | [MOD-17](../06-modules/17-predictive-seat-fragmentation/ui-ux.md) | Phase 3 | ⬜ Planned |
| SCR-FRG-004 | Recommendations | `/organizer/events/:eventId/performances/:performanceId/fragmentation/recommendations` | OR, OP | [MOD-17](../06-modules/17-predictive-seat-fragmentation/ui-ux.md) | Phase 3 | ⬜ Planned |
| SCR-FRG-005 | Impact What-if, Option Comparison & Alternatives | `/organizer/events/:eventId/performances/:performanceId/fragmentation/what-if` | OR, OP, AN | [MOD-17](../06-modules/17-predictive-seat-fragmentation/ui-ux.md) | Phase 3 | ⬜ Planned |
| SCR-FRG-006 | Fragmentation Policy | `/organizer/events/:eventId/settings/fragmentation` | OR, SA | [MOD-17](../06-modules/17-predictive-seat-fragmentation/ui-ux.md) | Phase 3 | ⬜ Planned |
| SCR-FRG-007 | Snapshot History | `/organizer/events/:eventId/performances/:performanceId/fragmentation/snapshots` | OR, OP, AN | [MOD-17](../06-modules/17-predictive-seat-fragmentation/ui-ux.md) | Phase 3 | ⬜ Planned |
| SCR-FRG-008 | Fragmentation Alerts | `/organizer/events/:eventId/fragmentation/alerts` | OR, VM, OP, AN | [MOD-17](../06-modules/17-predictive-seat-fragmentation/ui-ux.md) | Phase 3 | ⬜ Planned |
| SCR-FRG-009 | Before/After Comparison | `/organizer/events/:eventId/performances/:performanceId/fragmentation/comparisons` | OR, OP, AN | [MOD-17](../06-modules/17-predictive-seat-fragmentation/ui-ux.md) | Phase 3 | ⬜ Planned |
| SCR-REC-005 | Preset trọng số | `/organizer/settings/recommendation-presets` | OR, AN, SA | [MOD-18](../06-modules/18-explainable-recommendation/ui-ux.md) | Phase 3 | ⬜ Planned |
| SCR-REC-006 | Hiệu quả gợi ý | `/organizer/events/:eventId/recommendations/insights` | OR, OP, AN | [MOD-18](../06-modules/18-explainable-recommendation/ui-ux.md) | Phase 3 | ⬜ Planned |
| SCR-REC-007 | Điều khiển gợi ý | `/organizer/events/:eventId/performances/:performanceId/settings` | OR, OP, SA | [MOD-18](../06-modules/18-explainable-recommendation/ui-ux.md) | Phase 3 | ⬜ Planned |
| SCR-REC-009 | Nhật ký giải thích | `/organizer/events/:eventId/recommendations/explanation-logs` | OR, AN | [MOD-18](../06-modules/18-explainable-recommendation/ui-ux.md) | Phase 3 | ⬜ Planned |
| SCR-TWN-001 | Simulation Dashboard | `/organizer/twin` | OR, VM, AC, OP, AN, AD, SA | [MOD-19](../06-modules/19-event-digital-twin/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-TWN-002 | Digital Twin Builder (wizard) | `/organizer/twin/scenarios/new`<br>`/organizer/twin/scenarios/:scenarioId/edit` | OR, VM, OP, AN | [MOD-19](../06-modules/19-event-digital-twin/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-TWN-003 | Scenario Detail | `/organizer/twin/scenarios/:scenarioId` | OR, VM, OP, AN, AD, SA | [MOD-19](../06-modules/19-event-digital-twin/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-TWN-004 | Run Monitor (live) | `/organizer/twin/runs/:runId` | OR, VM, AC, OP, AN, AD, SA | [MOD-19](../06-modules/19-event-digital-twin/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-TWN-005 | Run Results & Event Log | `/organizer/twin/runs/:runId/results` | OR, VM, AC, OP, AN, AD, SA | [MOD-19](../06-modules/19-event-digital-twin/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-TWN-006 | Scenario Comparison | `/organizer/twin/compare` | OR, VM, OP, AN | [MOD-19](../06-modules/19-event-digital-twin/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-TWN-007 | What-if Analysis | `/organizer/twin/what-if` | OR, OP, AN | [MOD-19](../06-modules/19-event-digital-twin/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-TWN-009 | Risk Forecast (chạy lặp) | `/organizer/twin/replications/:groupId` | OR, VM, AC, OP, AN, AD, SA | [MOD-19](../06-modules/19-event-digital-twin/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-TWN-010 | Decision Support | `/organizer/twin/decisions/new`<br>`/organizer/twin/decisions/:analysisId` | OR, VM, AC, OP, AN, AD, SA | [MOD-19](../06-modules/19-event-digital-twin/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-TWN-011 | Simulation History | `/organizer/twin/history` | OR, VM, AC, OP, AN, AD, SA | [MOD-19](../06-modules/19-event-digital-twin/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-TWN-012 | Config Promotion (yêu cầu & trạng thái chuyển cấu hình) | `/organizer/twin/promotions/:promotionId` (nhúng) | OR, OP, AN, AD, SA | [MOD-19](../06-modules/19-event-digital-twin/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-TTM-008 | Lịch sử phục hồi | `/organizer/recovery/history` | OR, AC, OP, AN, AD, SA | [MOD-20](../06-modules/20-transaction-time-machine/ui-ux.md) | Phase 5 | ⬜ Planned |
<!-- GEN:screens-Organizer:end -->

## 5. Hành trình chính

| Hành trình | Luồng | Màn hình | Phase |
|---|---|---|---|
| Đăng ký tổ chức, chờ xác minh | [WF-GEN-002](../07-workflows/wf02-organization-onboarding.md) | SCR-ACC-010 → SCR-ACC-011 (trạng thái) → thành viên SCR-ACC-012 | 1 |
| Tạo sự kiện, nộp kiểm duyệt | [WF-GEN-003](../07-workflows/wf03-event-creation-review.md) | SCR-EVT-004 → 018 → 005 → 006 → 007 → nộp duyệt (`EVENT_REVIEW` ở hộp Admin) | 1 |
| Địa điểm và sơ đồ ghế | [WF-GEN-004](../07-workflows/wf04-venue-seat-map-design.md) | SCR-EVT-009 → SCR-EVT-020 → SCR-MAP-012 → SCR-MAP-002 → publish | 1 |
| Cấu hình và mở bán | [WF-GEN-005](../07-workflows/wf05-sales-configuration.md) | SCR-EVT-008 → SCR-WRM-003 → SCR-EVT-024/025 → (Phase 4: SCR-FAE-001, SCR-PRC-001) | 1–2 |
| Tối ưu phân bổ theo batch | [WF-GEN-010](../07-workflows/wf10-global-seat-optimization.md) | SCR-GSO-011 → SCR-GSO-003 → SCR-GSO-004 → SCR-GSO-005 | 3 |
| Đổi sơ đồ sau khi đã bán | [WF-GEN-021](../07-workflows/wf21-seat-map-change-after-sale.md) | SCR-MAP-010 (đánh giá) → SCR-MAP-016 (change request, `SEAT_MAP_CHANGE` 2 cấp: Organizer → Operator) → SCR-ACC-029 | 1 (đánh giá) / 4 (phục hồi) |
| Duyệt phương án phục hồi | [WF-GEN-022](../07-workflows/wf22-bulk-reallocation.md) | Thông báo → SCR-ACC-029 → SCR-RCV-005 → (vượt ngưỡng: Accountant SCR-ACC-028) | 4 |
| Hoãn / hủy sự kiện | [WF-GEN-023](../07-workflows/wf23-event-postpone-cancel.md) | SCR-EVT-012 → SCR-EVT-022 (khách bị ảnh hưởng) → `EVENT_CANCELLATION` (Admin) → `REFUND_BATCH` cấp 1 ở SCR-ACC-029 | 1–2 |
| Hoàn tiền hàng loạt | [WF-GEN-024](../07-workflows/wf24-bulk-refund.md) | SCR-ACC-029 (cấp 1) → theo dõi alias SCR-PAY-020 | 2 |
| Mô phỏng chiến lược bán | [WF-GEN-027](../07-workflows/wf27-sales-strategy-simulation.md) | SCR-TWN-002 → 004 → 005 → 006 → đề xuất áp dụng SCR-TWN-012 | 5 |
| Tổng kết sau sự kiện | [WF-GEN-030](../07-workflows/wf30-post-event-analysis.md) | SCR-EVT-013 → SCR-AIM-014 → SCR-AIM-017 (xuất/lên lịch) | 1 / 5 |
| Chuẩn bị hiện trường | [WF-GEN-019](../07-workflows/wf19-checkin.md) | SCR-TKT-008 → SCR-TKT-009 (assignment hết hạn sau suất + 24 giờ) → ngày diễn SCR-TKT-006/018, ngoại lệ SCR-TKT-017 | 2 |

```mermaid
flowchart LR
    A["SCR-EVT-004 Tạo sự kiện DRAFT"] --> B["SCR-EVT-005 Suất diễn + sơ đồ PUBLISHED"]
    B --> C["SCR-EVT-006 Hạng vé"]
    C --> D["SCR-EVT-007 Chính sách"]
    D --> E["SCR-EVT-008 Đợt mở bán"]
    E --> F["SCR-WRM-003 Phòng chờ"]
    F --> G["Nộp duyệt: PENDING_REVIEW"]
    G --> H["Admin quyết định ở SCR-ACC-027 (EVENT_REVIEW)"]
    H -->|"APPROVED"| I["Công bố → ON_SALE theo đợt"]
    H -->|"REJECTED"| A
    I -.->|"Rút về sửa trước khi công bố (D20)"| A
```

## 6. Hộp phê duyệt

SCR-ACC-029 `/organizer/approvals` (component `ApprovalInbox`, [design-system §6.4](design-system.md#64-component-chức-năng-dùng-chung-đặc-tả-v2-mục-v)). Loại yêu cầu mà policy mặc định (đề xuất, BR-ACC-054) giao cho Organizer:

| `subject_type` | Cấp | Trang đối tượng (mở từ hộp) |
|---|---|---|
| `PRICE_TABLE`, `PRICING_POLICY` | Cấp 1 (Organizer khác người tạo); `PRICING_POLICY` thêm cấp 2 Admin khi trần điều chỉnh > 2000 bp | SCR-PRC-001, SCR-PRC-013 |
| `SEAT_MAP_CHANGE` | Cấp 1 (cấp 2 Operator đánh giá tác động) | SCR-MAP-016 |
| `RECOVERY_PLAN` (gồm nâng hạng miễn phí) | Cấp 1 (+ Accountant khi vượt ngưỡng bồi hoàn) | SCR-RCV-005 |
| `REFUND_BATCH` | Cấp 1 (cấp 2 Accountant) | Alias SCR-PAY-005/020 |
| `CHECKIN_EXCEPTION` | Organizer của sự kiện hoặc Operator | SCR-TKT-017 |
| `TWIN_CONFIG_PROMOTION`, `RECOMMENDATION_PRESET`, `INVITATION_ISSUANCE` | Theo policy do module sở hữu đặc tả (MOD-19, MOD-18, MOD-04) | SCR-TWN-012, SCR-REC-005, SCR-BKG-011 |

Tab "Yêu cầu của tôi" cho Venue Manager theo dõi yêu cầu mình tạo (ví dụ đổi sơ đồ). `EVENT_REVIEW`, `EVENT_CANCELLATION` của sự kiện do Organizer **gửi**, Admin **duyệt** — Organizer chỉ thấy trạng thái ở SCR-EVT-004/012.

## 7. Hộp thông báo và hỗ trợ

| Thành phần | Màn hình | Ghi chú |
|---|---|---|
| Chuông thông báo | SCR-OPS-012 (dropdown trên header; danh sách đầy đủ mở dạng panel) | Loại thường gặp: yêu cầu chờ duyệt, kết quả kiểm duyệt sự kiện, cảnh báo phân mảnh (`fragmentation.alert.raised`), cổng quá tải, sự cố |
| Hỗ trợ | **Chưa có màn hình** cho Organizer trong MOD-09 (case khách chuyển Staff/Operator/Accountant) | Quyết định mở **UI-OD-31**: Organizer có cần xem case khách của sự kiện mình (chỉ đọc) không |

## 8. Trạng thái empty / error / permission

| Trạng thái | Quy ước |
|---|---|
| Empty | Hướng dẫn bước tiếp theo theo checklist ("Chưa có suất diễn — thêm suất và gắn sơ đồ đã publish") |
| Error | Thông điệp tiếng Việt + `code` problem+json + `traceId` (portal nội bộ được xem mã) |
| Conflict (409 `<CODE>_VERSION_CONFLICT`) | "Dữ liệu đã được người khác cập nhật" + so sánh/tải lại — không ghi đè im lặng |
| Loading | Skeleton bảng; biểu đồ giữ khung để không nhảy layout |
| Chỉ đọc | Banner lý do: trạng thái sự kiện (`PENDING_REVIEW`, trường bị khóa sau `PUBLISHED`), role chỉ đọc (Accountant/Analyst), SOD-07 (chính sách phân phối khóa khi đợt mở bán đang diễn ra) |
| Permission | Tài nguyên ngoài tổ chức hoạt động → 404 (G4); mục menu ngoài quyền bị ẩn |
| Trạng thái ghế | Đủ 8 trạng thái ([design-system §2.2.1](design-system.md#221-chế-độ-nội-bộ--đủ-8-trạng-thái)) |

## 9. Chuyển đổi giữa các portal

- Organizer thường có thêm Operations Center trong `PortalSwitcher` (đọc sự cố, so sánh tối ưu/phân mảnh, mô phỏng). Phần lớn màn hình đa portal (SCR-FRG-*, SCR-REC-006/009, SCR-TWN-*) có route `/organizer/...` riêng nên Organizer không phải sang Ops.
- Người giữ ORGANIZER ở tổ chức A và ANALYST ở tổ chức B: `ContextSwitcher` đổi tổ chức hoạt động; menu đổi theo role của tổ chức đang chọn.
- Venue Manager kiêm Staff: Staff Portal xuất hiện trong ca được phân công; báo sự cố có thể làm ở `/organizer/incidents/new` hoặc `/staff/incidents/new` (cùng SCR-RCV-002).

## 10. Quyết định mở

| ID | Nội dung |
|---|---|
| UI-OD-02 | Chuẩn hóa route suất diễn (`/organizer/performances/...` vs lồng dưới sự kiện) |
| UI-OD-09 | Tổ chức hoạt động trong URL hay client state |
| UI-OD-13 | Có trang tổng quan `/organizer` (dashboard sự kiện sắp diễn) không — hiện không có SCR (GAP-2) |
| UI-OD-26 | Tên tham số `:id` vs `:eventId`/`:venueId` ([screen-inventory §6.3](screen-inventory.md#63-quyết-định-ui-còn-mở-từ-va-chạm)) |
| UI-OD-31 | Organizer có màn hình xem case hỗ trợ của sự kiện mình hay không (MOD-09 chưa định nghĩa) |

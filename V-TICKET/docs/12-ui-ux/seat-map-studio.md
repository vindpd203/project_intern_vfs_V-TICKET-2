# Seat Map Studio — V-TICKET 2.0 (khu vực của Organizer Portal)

> Công cụ thiết kế sơ đồ chỗ ngồi của địa điểm trên **Canvas 2D** ([ADR-006](../18-decisions/ADR-006-canvas-2d-seat-map.md)), quản lý phiên bản, publish và yêu cầu thay đổi sau mở bán. Module sở hữu: [MOD-03 Seat Map Engine](../06-modules/03-seat-map-engine/ui-ux.md) (Phase 1).
> Theo đặc tả v2, Studio là **một khu vực của [Organizer Portal](organizer-portal.md)** với prefix `/organizer/studio/...` (prefix `/studio` cũ đã bỏ — D14). Operations Center đọc cùng màn hình qua route `/ops/seat-maps/...`; Staff xem preview qua `/staff/performances/:performanceId/seat-map`. Tất cả: **⬜ Not Started (Planned)**.

## 1. Mục đích

- Cho Venue Manager/Organizer dựng sơ đồ tới mục tiêu nghiên cứu **50.000 ghế/sơ đồ** (giới hạn hiển thị "Tổng sau sinh: N / 50.000" ở SCR-MAP-003; khả năng render chưa kiểm chứng — PoC-03). Đặc tả v2 xếp Seat Map Engine thứ 4 trong 8 module điểm nhấn (đề xuất, chưa kiểm chứng tính độc quyền).
- Hỗ trợ cả **ghế có số và khu đứng/không số** (lĩnh vực áp dụng — [spec-v2-mapping §9](../04-requirements/spec-v2-mapping.md#9-lĩnh-vực-áp-dụng)).
- Đảm bảo phiên bản `PUBLISHED` **bất biến** (INV-008): mọi thay đổi tạo bản nháp mới; vé đã bán luôn tham chiếu đúng ghế. Đổi sơ đồ của suất đang bán phải qua change request được duyệt (WF-GEN-021, D13).
- Khai báo đủ thuộc tính phục vụ thuật toán và tiếp cận: loại ghế `WHEELCHAIR`, `COMPANION`, `EASY_ACCESS`, thuộc tính tầm nhìn `view_restriction` (`NONE`/`PARTIAL`/`OBSTRUCTED` — thuộc tính, không phải trạng thái; D3), lối đi, vật cản.

## 2. Người dùng

| Role | Quyền trong Studio | Màn hình |
|---|---|---|
| ROLE-04 VENUE_MANAGER | Thiết kế, sinh ghế, kiểm tra, publish sơ đồ của venue trong scope; tạo change request | SCR-MAP-001..007, 010, 012..016 |
| ROLE-03 ORGANIZER | Như Venue Manager trong tổ chức; **duyệt cấp 1** `SEAT_MAP_CHANGE` ở SCR-ACC-029 | như trên |
| ROLE-07 OPERATOR | Đọc mọi sơ đồ (route `/ops/seat-maps/...`), đánh giá tác động, **duyệt cấp 2** `SEAT_MAP_CHANGE` ở SCR-ACC-030 | SCR-MAP-001, 005, 007, 010, 015, 016 |
| ROLE-05 STAFF | Xem preview version PUBLISHED của suất được phân công | SCR-MAP-007 (`/staff/...`) |
| ROLE-09 ADMIN | Chỉ đọc | SCR-MAP-001, 005, 015 (`/ops/...`) |
| ROLE-10 SUPER_ADMIN | Chính sách sơ đồ nền tảng (Admin Portal) | SCR-MAP-011 `/admin/settings/seat-maps` |

## 3. Cây điều hướng

Studio không có trang gốc `/organizer/studio`; điểm vào là **Địa điểm** SCR-EVT-009 → chọn địa điểm ([navigation.md §3](navigation.md#3-trang-mặc-định-và-redirect-gốc)).

```mermaid
flowchart LR
    V["SCR-EVT-009 Địa điểm"] --> L["SCR-MAP-001 Sơ đồ của địa điểm"]
    L --> N["SCR-MAP-012 Tạo sơ đồ (trống, mẫu, nhân bản)"]
    L --> H["SCR-MAP-005 Lịch sử phiên bản"]
    L --> X["SCR-MAP-006 Import/Export"]
    N --> E["SCR-MAP-002 Editor (DRAFT)"]
    H --> E
    E -.-> G["SCR-MAP-003 Sinh hàng ghế (modal)"]
    E -.-> C["SCR-MAP-004 Kiểm tra và publish (drawer)"]
    E -.-> LY["SCR-MAP-013 Layer (drawer trái)"]
    E -.-> SC["SCR-MAP-014 Cấu hình ghế (drawer phải)"]
    E --> P["SCR-MAP-007 Preview"]
    E --> HI["SCR-MAP-015 Lịch sử chỉnh sửa"]
    P --> I["SCR-MAP-010 Đánh giá tác động (Phase 2)"]
    I --> CR["SCR-MAP-016 Change request (Phase 2)"]
```

## 4. Màn hình (theo ID)

<!-- GEN:screens-studio:start -->
**13 màn hình** (+0 Deprecated) — sinh bằng script; cột Route liệt kê mọi route của màn hình (kể cả portal khác).

| SCR | Tên | Route | Roles | Module | Phase | Trạng thái |
|---|---|---|---|---|---|---|
| SCR-MAP-001 | Danh sách sơ đồ của địa điểm | `/organizer/studio/venues/:venueId/seat-maps`<br>`/ops/seat-maps` | OR, VM, OP, AD | [MOD-03](../06-modules/03-seat-map-engine/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-MAP-002 | Seat Map Editor | `/organizer/studio/seat-maps/:seatMapId/versions/:versionId/edit` | OR, VM, ST, OP, AN, AD, SA | [MOD-03](../06-modules/03-seat-map-engine/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-MAP-003 | Hộp thoại sinh hàng ghế | nhúng | OR, VM | [MOD-03](../06-modules/03-seat-map-engine/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-MAP-004 | Panel kiểm tra & publish | nhúng | OR, VM | [MOD-03](../06-modules/03-seat-map-engine/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-MAP-005 | Lịch sử phiên bản & so sánh | `/organizer/studio/seat-maps/:seatMapId/versions`<br>`/ops/seat-maps/:seatMapId/versions` | OR, VM, OP, AD | [MOD-03](../06-modules/03-seat-map-engine/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-MAP-006 | Import/Export | `/organizer/studio/seat-maps/:seatMapId/import` | OR, VM | [MOD-03](../06-modules/03-seat-map-engine/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-MAP-007 | Preview | `/organizer/studio/seat-maps/:seatMapId/versions/:versionId/preview`<br>`/ops/seat-maps/:seatMapId/versions/:versionId/preview`<br>`/staff/performances/:performanceId/seat-map` | OR, VM, ST, OP | [MOD-03](../06-modules/03-seat-map-engine/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-MAP-010 | Đánh giá tác động đổi bố cục | `/organizer/studio/seat-maps/:seatMapId/versions/:versionId/impact`<br>`/ops/seat-maps/:seatMapId/versions/:versionId/impact` | OR, VM, OP | [MOD-03](../06-modules/03-seat-map-engine/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-MAP-012 | Tạo sơ đồ (trống / từ mẫu / nhân bản) | `/organizer/studio/venues/:venueId/seat-maps/new` | OR, VM | [MOD-03](../06-modules/03-seat-map-engine/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-MAP-013 | Panel layer & đối tượng | nhúng | OR, VM | [MOD-03](../06-modules/03-seat-map-engine/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-MAP-014 | Panel cấu hình ghế | nhúng | OR, VM | [MOD-03](../06-modules/03-seat-map-engine/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-MAP-015 | Lịch sử chỉnh sửa | `/organizer/studio/seat-maps/:seatMapId/versions/:versionId/history`<br>`/ops/seat-maps/:seatMapId/versions/:versionId/history` | OR, VM, OP, AD | [MOD-03](../06-modules/03-seat-map-engine/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-MAP-016 | Yêu cầu thay đổi sơ đồ đã mở bán | `/organizer/studio/seat-maps/:seatMapId/change-requests/:changeRequestId`<br>`/ops/seat-maps/:seatMapId/change-requests/:changeRequestId` | OR, VM, OP | [MOD-03](../06-modules/03-seat-map-engine/ui-ux.md) | Phase 2 | ⬜ Planned |
<!-- GEN:screens-studio:end -->

Liên quan ngoài Studio: viewer dùng chung SCR-MAP-009 và thanh tìm ghế SCR-MAP-017 (Customer Portal, nhúng trong SCR-BKG-001), heatmap SCR-MAP-008 (Organizer/Ops), chính sách nền tảng SCR-MAP-011 (Admin).

| Màn hình | Điểm thiết kế cần giữ |
|---|---|
| SCR-MAP-002 | Chỉ chỉnh được version `DRAFT`; tối thiểu 1280×720, nhỏ hơn → chế độ chỉ xem; cây đối tượng SCR-MAP-013 là **thay thế bàn phím** cho Canvas |
| SCR-MAP-003 | Preview phía client bằng cùng thuật toán tất định; nút "Sinh" disabled khi vượt giới hạn |
| SCR-MAP-004 | Lỗi chặn publish, cảnh báo cần xác nhận; modal "Sau khi publish, phiên bản không thể sửa" |
| SCR-MAP-005 | Diff thêm/xóa/di chuyển kèm ký hiệu (+, −, ↔) bên cạnh màu (DP-05) |
| SCR-MAP-007 | Preview ở chế độ khách (4 nhóm) và nội bộ (8 trạng thái) — [design-system §2.2](design-system.md#22-bảng-màu-trạng-thái-ghế-seat-status-palette) |
| SCR-MAP-016 | Hiển thị số ghế bị ảnh hưởng theo 8 trạng thái, trạng thái phê duyệt 2 cấp (`StepTimeline`), link sang sự cố phục hồi khi `RECOVERY_REQUIRED` |

## 5. Hành trình chính

| Hành trình | Luồng | Màn hình | Phase |
|---|---|---|---|
| Tạo sơ đồ mới và publish | [WF-GEN-004](../07-workflows/wf04-venue-seat-map-design.md) | SCR-MAP-001 → SCR-MAP-012 → SCR-MAP-002 (+ 003, 013, 014) → SCR-MAP-004 → gắn vào suất ở SCR-EVT-005 | 1 |
| Sửa sơ đồ chưa dùng cho suất đang bán | [WF-GEN-004](../07-workflows/wf04-venue-seat-map-design.md) | SCR-MAP-005 "Tạo bản nháp từ đây" → SCR-MAP-002 → publish version mới | 1 |
| Đổi sơ đồ sau khi đã bán vé | [WF-GEN-021](../07-workflows/wf21-seat-map-change-after-sale.md) | SCR-MAP-010 → SCR-MAP-016 (`venue.seat_map_version.change_requested`) → duyệt Organizer (SCR-ACC-029) → Operator (SCR-ACC-030) → MOD-02 gắn lại suất với version mới khi `ON_SALE`/`SALES_PAUSED` (D13); ghế bị ảnh hưởng → sự cố MOD-12 | 2 / 4 |
| Import/Export | Luồng module MOD-03 | SCR-MAP-006: kéo-thả `.json` ≤ 20 MB → dry-run báo lỗi theo JSON Pointer → import tạo bản nháp mới | 1 |

## 6. Hộp phê duyệt

Studio không có hộp riêng. `SEAT_MAP_CHANGE` (loại `high_risk`, 2 cấp, không cấu hình xuống 1 cấp — BR-ACC-054) xuất hiện trong hộp của Organizer (SCR-ACC-029, cấp 1) và Operator (SCR-ACC-030, cấp 2); SCR-MAP-016 là trang đối tượng mở từ hộp, có `ApprovalPanel` hiển thị cấp hiện tại.

## 7. Hộp thông báo và hỗ trợ

Dùng chuông chung của Organizer Portal (SCR-OPS-012). Thông báo liên quan Studio: change request được duyệt/từ chối, publish thành công, import thất bại. Không có màn hình hỗ trợ riêng.

## 8. Trạng thái empty / error / permission

| Trạng thái | Quy ước |
|---|---|
| Loading | Canvas skeleton + tiến độ tải (sơ đồ lớn tải theo lô) |
| Empty | Hướng dẫn 3 bước (sân khấu → khu → sinh ghế); danh sách sơ đồ trống → "Tạo sơ đồ" và "Import" |
| Đang lưu / đã lưu | "Đang lưu" → "Đã lưu rev N"; xung đột revision → modal "Bản nháp đã được cập nhật bởi X" + Tải lại (không có chỉnh sửa đồng thời nhiều người) |
| Offline | Banner; cho phép tối đa 20 lệnh chờ rồi khóa chỉnh sửa |
| Lỗi kiểm tra | Danh sách lỗi / cảnh báo **kèm biểu tượng** (✕ / !), click → zoom tới vị trí |
| Chỉ đọc | Version `PUBLISHED`/`ARCHIVED`, role chỉ đọc (Operator, Admin, Staff) hoặc route `/ops/...`: ẩn toolbar chỉnh sửa, banner lý do |
| Permission | Venue ngoài scope → 404 |

## 9. Chuyển đổi giữa các portal

Cùng một màn hình MOD-03 mở ở ba portal với route khác nhau: Organizer (`/organizer/studio/...`, ghi), Operations Center (`/ops/seat-maps/...`, đọc + đánh giá tác động), Staff (`/staff/performances/:performanceId/seat-map`, preview). Breadcrumb và sidebar theo portal hiện tại; deep link trong thông báo change request trỏ tới route thuộc portal của người nhận.

## 10. Quyết định mở

| ID | Nội dung |
|---|---|
| UI-OD-14 | Ngưỡng zoom hiển thị số ghế/chữ cái hạng để vẫn đạt hiệu năng với 50.000 ghế (phụ thuộc PoC-03). Studio dùng chung `SeatMapEngine` với viewer ([frontend-architecture §7](frontend-architecture.md#7-seat-map)) nhưng chỉ mục có cập nhật (grid cập nhật ô hoặc quadtree — [spatial-indexing §4.4](../11-algorithms/spatial-indexing.md#44-kết-hợp-đề-xuất)) vì ghế bị sửa liên tục |
| UI-OD-15 | Editor có hỗ trợ tablet (touch) không — hiện yêu cầu ≥ 1280 px |

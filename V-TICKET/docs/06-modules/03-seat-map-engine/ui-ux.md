# UI/UX Specification — MOD-03 Seat Map Engine (MAP)

> Trạng thái: Tài liệu dự kiến (Planned) — chưa có màn hình. Module: [README](README.md).
> Tổng quan Studio: [seat-map-studio.md](../../12-ui-ux/seat-map-studio.md) · Design system: [design-system.md](../../12-ui-ux/design-system.md) · Danh mục màn hình: [screen-inventory.md](../../12-ui-ux/screen-inventory.md).

## 1. Danh mục màn hình

Route theo 6 portal của đặc tả v2 ([spec-v2-mapping §7](../../04-requirements/spec-v2-mapping.md#7-sáu-portal-mục-viii)): Seat Map Studio thuộc **Organizer Portal** (`/organizer/studio/...`, thay tiền tố cũ `/studio` đã bỏ); Operator xem cùng màn hình ở **Operations Center** (`/ops/seat-maps/...`, chỉ đọc); Customer Seat Viewer nhúng trong trang chọn ghế SCR-BKG-001 của **Customer Portal**. Priority = Phase.

| SCR | Tên | Portal | Route | Roles | Priority |
|---|---|---|---|---|---|
| SCR-MAP-001 | Danh sách sơ đồ của địa điểm | Organizer Portal; Operations Center (chỉ đọc) | `/organizer/studio/venues/:venueId/seat-maps`; `/ops/seat-maps?venueId=` | Organizer, Venue Manager; Operator, Admin (đọc) | Phase 1 |
| SCR-MAP-002 | Seat Map Editor | Organizer Portal | `/organizer/studio/seat-maps/:seatMapId/versions/:versionId/edit` | Organizer, Venue Manager (ghi); role có PERM-MAP-002 (chỉ đọc) | Phase 1 |
| SCR-MAP-003 | Hộp thoại sinh hàng ghế | Organizer Portal (modal trong SCR-MAP-002) | Modal trong SCR-MAP-002 | Organizer, Venue Manager | Phase 1 |
| SCR-MAP-004 | Panel kiểm tra & publish | Organizer Portal (drawer trong SCR-MAP-002) | Drawer trong SCR-MAP-002 | Organizer, Venue Manager | Phase 1 |
| SCR-MAP-005 | Lịch sử phiên bản & so sánh | Organizer Portal; Operations Center (chỉ đọc) | `/organizer/studio/seat-maps/:seatMapId/versions`; `/ops/seat-maps/:seatMapId/versions` | Organizer, Venue Manager; Operator, Admin (đọc) | Phase 1 |
| SCR-MAP-006 | Import/Export | Organizer Portal | `/organizer/studio/seat-maps/:seatMapId/import` | Organizer, Venue Manager | Phase 1 |
| SCR-MAP-007 | Preview | Organizer Portal; Operations Center; Staff Portal | `/organizer/studio/seat-maps/:seatMapId/versions/:versionId/preview`; `/ops/seat-maps/:seatMapId/versions/:versionId/preview`; `/staff/performances/:performanceId/seat-map` (Staff, version của suất được phân công) | Organizer, Venue Manager, Operator, Staff (assigned) | Phase 1 (Staff: Phase 2) |
| SCR-MAP-008 | Heatmap & dashboard sơ đồ ghế | Organizer Portal; Operations Center | `/organizer/performances/:performanceId/heatmap` (chờ chuẩn hóa UI-OD-02 sang dạng lồng `/organizer/events/:eventId/performances/:performanceId/heatmap`), `/ops/performances/:performanceId/heatmap` | Organizer, Operator, Analyst, Admin | Phase 2 |
| SCR-MAP-009 | Seat Map Viewer / Customer Seat Viewer (component dùng chung) | Customer Portal (nhúng trong SCR-BKG-001 `/events/:eventSlug/performances/:performanceId/seats`); nhúng ở SCR-MAP-007, SCR-MAP-008, SCR-MAP-010 | Không có route riêng | Mọi role | Phase 1 (layout) · Phase 2 (trạng thái realtime, chọn ghế) |
| SCR-MAP-010 | Đánh giá tác động đổi bố cục | Organizer Portal; Operations Center | `/organizer/studio/seat-maps/:seatMapId/versions/:versionId/impact`; `/ops/seat-maps/:seatMapId/versions/:versionId/impact` | Organizer, Venue Manager, Operator | Phase 2 |
| SCR-MAP-011 | Cấu hình chính sách sơ đồ | Admin Portal | `/admin/settings/seat-maps` | Super Admin | Phase 1 |
| SCR-MAP-012 | Tạo sơ đồ (trống / từ mẫu / nhân bản) | Organizer Portal | `/organizer/studio/venues/:venueId/seat-maps/new` | Organizer, Venue Manager | Phase 1 |
| SCR-MAP-013 | Panel layer & đối tượng | Organizer Portal (drawer trái trong SCR-MAP-002) | Drawer trong SCR-MAP-002 (`?panel=layers`) | Organizer, Venue Manager | Phase 1 |
| SCR-MAP-014 | Panel cấu hình ghế | Organizer Portal (drawer phải trong SCR-MAP-002) | Drawer trong SCR-MAP-002 (`?panel=seat-config`) | Organizer, Venue Manager | Phase 1 |
| SCR-MAP-015 | Lịch sử chỉnh sửa | Organizer Portal; Operations Center (chỉ đọc) | `/organizer/studio/seat-maps/:seatMapId/versions/:versionId/history`; `/ops/seat-maps/:seatMapId/versions/:versionId/history` | Organizer, Venue Manager; Operator, Admin (đọc) | Phase 1 |
| SCR-MAP-016 | Yêu cầu thay đổi sơ đồ đã mở bán | Organizer Portal; Operations Center | `/organizer/studio/seat-maps/:seatMapId/change-requests/:changeRequestId`; `/ops/seat-maps/:seatMapId/change-requests/:changeRequestId` | Organizer, Venue Manager, Operator | Phase 2 · Phase 4 |
| SCR-MAP-017 | Thanh lọc, tìm ghế và thẻ thông tin ghế | Customer Portal (nhúng trong SCR-BKG-001 cùng SCR-MAP-009) | Không có route riêng (`/events/:eventSlug/performances/:performanceId/seats`, query `?seat=B-12&budgetMax=&tiers=`) | Guest, Customer; Staff (tìm ghế ở SCR-MAP-007) | Phase 2 |

## 2. Đặc tả màn hình

### SCR-MAP-001 — Danh sách sơ đồ

| Mục | Nội dung |
|---|---|
| Portal | Organizer Portal (Seat Map Studio); Operations Center chế độ chỉ đọc |
| Mục đích | Tìm, tạo sơ đồ; thấy version mới nhất, có draft hay không |
| Entry points | Trang venue (Organizer Portal), menu Studio; Operations Center → Sơ đồ ghế (chỉ đọc) |
| Layout | Header (tên venue, nút "Tạo sơ đồ", "Import") + bảng: Tên · Version publish mới nhất · Draft · Số ghế · Đang dùng bởi N suất diễn · Cập nhật |
| Data | API-MAP-002 |
| Actions | Tạo (mở SCR-MAP-012), mở editor, mở lịch sử, import, đánh dấu/bỏ đánh dấu mẫu (API-MAP-022) |
| States | Loading: skeleton 5 dòng · Empty: "Chưa có sơ đồ — tạo mới hoặc import JSON" · Error: banner + thử lại · Permission: ẩn nút tạo nếu thiếu PERM-MAP-001 |
| Responsive | ≥ 1024px bảng; < 1024px card list; Studio không hỗ trợ chỉnh sửa trên mobile (chỉ xem) |
| APIs | API-MAP-001, API-MAP-002, API-MAP-022 |

### SCR-MAP-002 — Seat Map Editor

| Mục | Nội dung |
|---|---|
| Portal | Organizer Portal (Seat Map Studio) |
| Mục đích | Thiết kế bố cục trên Canvas 2D |
| Layout | Toolbar trái (Select, Pan, Stage, Section đa giác, Rect, Circle, Arc, Row generator, Aisle, Entrance, Obstacle, Restricted view zone, Accessible, Tô hạng, Tô vùng giá) · Thanh căn chỉnh trên (Align, Distribute, Group, Lock) · Canvas giữa · Panel thuộc tính / cấu hình ghế phải (SCR-MAP-014) · Panel layer trái (SCR-MAP-013) · Thanh trạng thái dưới (zoom %, tọa độ con trỏ, số ghế/giới hạn, revision, trạng thái lưu) · Minimap góc dưới phải |
| Components | `SeatMapCanvas` (layers: background, sections, seats, elements, selection/overlay), `PropertyPanel`, `Toolbar`, `Minimap`, `SaveIndicator` |
| Data | API-MAP-005 (tải), Zustand store (layout + selection + command stacks), TanStack Query (đồng bộ) |
| Inputs | Chuột/bàn phím/touchpad; panel số (x, y, rotation, code, category, seatType) |
| Actions | Mọi lệnh FEAT-MAP-001..017, 026..032 qua API-MAP-006/007/008; Validate (mở SCR-MAP-004); Preview; Export; Lịch sử chỉnh sửa (SCR-MAP-015) |
| Phím tắt | V select, H pan, Space giữ để pan, Ctrl+Z/Ctrl+Shift+Z, Ctrl+C/V/D, Ctrl+G / Ctrl+Shift+G (group/ungroup), Ctrl+L (khóa/mở khóa), Delete, mũi tên (Shift ×10), `+`/`-`, `0` fit |
| Validation | Zod cho panel số; collision live tô đỏ đối tượng chồng lấn; đối tượng khóa có biểu tượng ổ khóa, không kéo được |
| States | Loading: canvas skeleton + tiến độ tải · Empty: hướng dẫn 3 bước (vẽ sân khấu → khu → sinh ghế) · Saving: chấm vàng "Đang lưu" · Saved: "Đã lưu rev N" · Conflict: modal "Bản nháp đã được cập nhật bởi X" + nút Tải lại · Offline: banner, khóa sau 20 lệnh chờ · ReadOnly (PUBLISHED/ARCHIVED hoặc không có quyền): ẩn toolbar ghi, banner "Phiên bản đã publish — tạo bản nháp mới để sửa" + nút clone · Error: toast theo `code` |
| Accessibility | Toolbar có `aria-label`; danh sách đối tượng dạng tree bên phải điều hướng được bằng bàn phím (thay thế cho canvas với screen reader) |
| Responsive | Tối thiểu 1280×720; < 1280 → thông báo dùng màn hình lớn hơn, chế độ chỉ xem |
| Navigation | ← SCR-MAP-001; → SCR-MAP-004, SCR-MAP-005, SCR-MAP-007 |
| APIs | API-MAP-005, 006, 007, 008, 009, 014 |

### SCR-MAP-003 — Hộp thoại sinh hàng ghế

| Mục | Nội dung |
|---|---|
| Portal | Organizer Portal (modal) |
| Mục đích | Sinh hàng + ghế + đánh số trong một bước |
| Layout | Tab "Hàng thẳng" / "Vòng cung" / "Khu xe lăn" (preset `WHEELCHAIR_BAY`: số chỗ, ghế đi kèm/chỗ, bề rộng chỗ); nhóm trường: Nhãn hàng (pattern, start, count, skip) · Hình học (origin/direction hoặc center/radius/angles, rowSpacing) · Ghế (seatsPerRowStart, increment, seatSpacing, seatWidth, alignment, aisleEvery) · Đánh số (scheme, startNumber, skipNumbers, prefix) |
| Data | Preview client chạy cùng thuật toán tất định (không gọi API) |
| Validation | BR-MAP-024 qua Zod; hiển thị "Tổng sau sinh: N / 50.000" đỏ khi vượt |
| States | Disabled nút "Sinh" khi form lỗi hoặc vượt giới hạn · Success: đóng modal, toast "Đã tạo X hàng, Y ghế" + cảnh báo |
| APIs | API-MAP-007 |

### SCR-MAP-004 — Panel kiểm tra & publish

| Mục | Nội dung |
|---|---|
| Portal | Organizer Portal (drawer) |
| Mục đích | Xem lỗi/cảnh báo, publish |
| Layout | Tab "Kiểm tra": tóm tắt (số ghế, khu đứng, tiếp cận, hạn chế tầm nhìn, trạng thái mặc định) · Danh sách lỗi (đỏ) / cảnh báo (vàng), click → zoom tới vị trí · Checkbox "Tôi đã xem cảnh báo" · Ô ghi chú · Nút Publish. Tab "Sức chứa & giá" (FEAT-MAP-033): sức chứa theo category/vùng giá/section so với sức chứa venue; chọn suất diễn đang dùng version → kết quả `READY`/`NOT_READY` (API-MAP-023) kèm danh sách thiếu |
| States | Validating: spinner + thời gian · Valid: nút Publish bật · Có lỗi: Publish disabled kèm tooltip "Còn N lỗi" · Timeout: nút thử lại · Permission: thiếu PERM-MAP-005 → ẩn Publish, chỉ xem báo cáo |
| Confirm | Modal: "Sau khi publish, phiên bản không thể sửa. Tiếp tục?" |
| APIs | API-MAP-009, API-MAP-010, API-MAP-023 |

### SCR-MAP-005 — Lịch sử phiên bản & so sánh

| Mục | Nội dung |
|---|---|
| Portal | Organizer Portal; Operations Center chế độ chỉ đọc |
| Layout | Timeline version (badge trạng thái, người publish, số ghế, số suất diễn đang dùng, nhãn "khôi phục từ vN") · Hành động: Mở, Tạo bản nháp từ đây, Khôi phục (FEAT-MAP-034: hiển thị diff với bản mới nhất + danh sách suất đang dùng, nhập lý do), So sánh với…, Lịch sử chỉnh sửa, Yêu cầu thay đổi (nếu version mới cho seat map đang bán), Archive, Xóa draft · Chế độ so sánh: canvas tô màu xanh (added), đỏ (removed), cam (moved/relabeled) + bảng tổng hợp |
| States | Empty draft: nút "Tạo bản nháp" · 409 draft tồn tại: link tới draft · 409 in use: danh sách performance |
| APIs | API-MAP-003, 004, 011, 012, 015, 026 |

### SCR-MAP-006 — Import/Export

| Mục | Nội dung |
|---|---|
| Portal | Organizer Portal |
| Layout | Vùng kéo-thả file (`.json`, ≤ 20 MB) · Tùy chọn `preserveSeatKeys` · Nút "Kiểm tra" (dry-run) · Báo cáo (counts, lỗi theo JSON Pointer) · Nút "Import" · Tab Export: chọn version → tải file |
| States | Uploading: progress · Schema error: danh sách lỗi có thể copy · Success: chuyển tới editor của draft mới |
| APIs | API-MAP-013, API-MAP-014 |

### SCR-MAP-007 — Preview

| Mục | Nội dung |
|---|---|
| Portal | Organizer Portal; Operations Center; Staff Portal |
| Layout | SCR-MAP-009 toàn màn hình + thanh trên: chọn khung Desktop/Mobile (390×844), bật "Giả lập trạng thái ghế (seed)", legend category |
| States | ReadOnly luôn; Error 404 |
| APIs | API-MAP-005 |

### SCR-MAP-008 — Heatmap & dashboard sơ đồ ghế

| Mục | Nội dung |
|---|---|
| Portal | Organizer Portal; Operations Center |
| Layout | Bộ chọn metric (gồm `STATUS_BREAKDOWN` — dashboard sơ đồ ghế) + khoảng thời gian + granularity · SCR-MAP-009 với overlay màu tuần tự (sequential palette, có legend số) · Thẻ tổng số ghế theo 8 trạng thái · Bảng top 10 section theo tỷ lệ lấp đầy |
| States | Stale: nhãn "Cập nhật lúc hh:mm:ss" khi nguồn lỗi · Analyst: granularity SEAT bị disabled |
| Accessibility | Không dùng màu duy nhất — tooltip giá trị số; palette an toàn mù màu |
| APIs | API-MAP-017 |

### SCR-MAP-009 — Seat Map Viewer (component)

| Mục | Nội dung |
|---|---|
| Portal | Customer Portal (nhúng SCR-BKG-001) và mọi portal dùng viewer |
| Mục đích | Render dùng chung cho khách (Customer Seat Viewer trong trang chọn ghế SCR-BKG-001 của MOD-04), preview, heatmap, Staff; ở chế độ khách là **Customer Seat Viewer** của đặc tả v2 §3.6 |
| Props | `layout`, `seatStatus?` (snapshot + delta từ MOD-04), `audience` (`CUSTOMER` \| `INTERNAL`), `priceTable?` (MOD-07), `filters?` (ngân sách, hạng), `overlay?`, `selectable`, `maxSelectable` (`order.max_tickets`), `selectedSeatKeys`, `onSelectionChange`, `highlightSeatKeys?` / `recommendedOptions?` (MOD-06/MOD-18), `focusSeatKey?` |
| Render | Canvas 2D, LOD 3 mức (section polygon → chấm ghế → ghế + nhãn), viewport culling, offscreen cache layer tĩnh |
| Interaction | Zoom/pan (FEAT-MAP-013); tap ghế → thẻ ghế SCR-MAP-017 (nhãn, hạng, giá tham khảo, khoảng cách, góc nhìn, hạn chế tầm nhìn, tiếp cận); click ghế `AVAILABLE` → chọn/bỏ chọn (FEAT-MAP-036); click phương án đề xuất → chọn sẵn ghế (FEAT-MAP-039) |
| Bảng màu trạng thái | 8 trạng thái, mỗi trạng thái có màu + hoa văn/biểu tượng (không chỉ dựa vào màu): `AVAILABLE` (màu hạng, nền đặc) · `HELD` (xám ấm, chấm) · `PAYMENT_PENDING` (xám ấm, đồng hồ) · `SOLD` (xám đậm, đặc) · `BLOCKED` (xám, gạch chéo) · `MAINTENANCE` (xám, cờ lê) · `RESERVED` (viền, ngôi sao) · `RECOVERY_HOLD` (viền đứt, khiên). Chế độ `CUSTOMER` gộp 4 nhóm theo BR-MAP-039; ghế của chính khách đang giữ có viền nổi "Ghế của bạn" |
| Lớp vẽ | tĩnh (section, ghế theo màu hạng, phần tử) → trạng thái → lọc (làm mờ) → đề xuất → chọn/hover |
| Accessibility | Biểu tượng xe lăn/đi kèm rõ ràng (US-MAP-027); chế độ danh sách thay thế: chọn section → hàng → ghế bằng bàn phím/screen reader |
| States | Loading skeleton; Error + thử lại; layout OK nhưng trạng thái ghế lỗi → hiển thị layout xám, khóa chọn; Stale (mất WS/lệch `seq`) → nhãn "Dữ liệu có thể đã cũ", khóa "Giữ ghế" tới khi đồng bộ lại; Ghế đã chọn bị giữ bởi người khác → toast "Ghế A-12 vừa được người khác giữ"; Đạt giới hạn chọn → thông báo "Tối đa 6 vé mỗi đơn" |
| Responsive | Mobile: pinch zoom, nút fit; Desktop: wheel zoom |
| APIs | API-MAP-016 (khách) hoặc API-MAP-005; trạng thái ghế và giữ ghế: API + WS `seat.status_changed` của MOD-04; bảng giá: MOD-07; phương án đề xuất: MOD-06/MOD-18 |

### SCR-MAP-010 — Đánh giá tác động

| Mục | Nội dung |
|---|---|
| Portal | Organizer Portal; Operations Center |
| Layout | Chọn performance đang dùng version cũ · Nút "Đánh giá" · Kết quả: bảng `affected` theo 8 trạng thái, canvas tô ghế HELD/PAYMENT_PENDING/SOLD/RECOVERY_HOLD bị ảnh hưởng · Quyết định (badge) · Nút "Gửi yêu cầu thay đổi" (API-MAP-025 → SCR-MAP-016) — bắt buộc với suất đang bán; nếu `RECOVERY_REQUIRED` thêm "Tạo sự cố (MOD-12)" |
| Validation | `reason` 10–500 ký tự |
| States | Dependency 503: "Không lấy được trạng thái ghế — chưa thể quyết định" |
| APIs | API-MAP-018, API-MAP-025 |

### SCR-MAP-011 — Cấu hình chính sách sơ đồ

| Mục | Nội dung |
|---|---|
| Portal | Admin Portal |
| Layout | Form các key ở [business-rules.md §3](business-rules.md#3-bảng-configurable-policy-của-module) + lý do bắt buộc + lịch sử thay đổi |
| States | Out of range → lỗi inline; Permission: chỉ Super Admin thấy menu |
| APIs | API-MAP-020 |

### SCR-MAP-012 — Tạo sơ đồ (trống / từ mẫu / nhân bản)

| Mục | Nội dung |
|---|---|
| Portal | Organizer Portal (Seat Map Studio) |
| Mục đích | Khởi tạo sơ đồ cho venue (FEAT-MAP-026) |
| Entry points | SCR-MAP-001 nút "Tạo sơ đồ"; trang venue |
| Layout | Bước 1 chọn nguồn (3 thẻ: Trống · Từ mẫu · Nhân bản) → Bước 2: Trống: tên, kích thước bản vẽ (rộng × cao, cm) với gợi ý theo loại địa điểm; Từ mẫu: lưới thẻ mẫu (ảnh thu nhỏ, số ghế, nhãn "Mẫu tổ chức"/"Mẫu nền tảng"); Nhân bản: chọn venue → sơ đồ → version → Bước 3 xác nhận (số section/hàng/ghế sẽ sao chép, ghi chú "mã ghế sẽ được cấp mới") |
| Data | API-MAP-021 (mẫu), API-MAP-002/003 (nguồn nhân bản) |
| Inputs | Tên (1–100), kích thước (1..`max_canvas_units`), nguồn |
| Actions | Tạo (API-MAP-001) → chuyển SCR-MAP-002 |
| Validation | Zod: tên, kích thước; mẫu phải có version PUBLISHED |
| States | Loading thư viện: skeleton thẻ · Empty mẫu tổ chức: "Chưa có mẫu — đánh dấu một sơ đồ đã publish làm mẫu ở danh sách sơ đồ" · Error 404 nguồn · Success: toast + mở editor · Permission: thiếu PERM-MAP-001 → không thấy lối vào |
| Responsive | ≥ 1024px; nhỏ hơn: một cột, vẫn tạo được (editor yêu cầu màn hình lớn) |
| APIs | API-MAP-001, API-MAP-021, API-MAP-002, API-MAP-003 |

### SCR-MAP-013 — Panel layer & đối tượng

| Mục | Nội dung |
|---|---|
| Portal | Organizer Portal (drawer trong SCR-MAP-002) |
| Mục đích | Quản lý layer, nhóm, khóa (FEAT-MAP-029, FEAT-MAP-030); cây đối tượng thay thế cho canvas khi dùng bàn phím/screen reader |
| Layout | Danh sách layer (kéo để đổi thứ tự, biểu tượng mắt = ẩn/hiện, ổ khóa = khóa layer, đổi tên, xóa) · Cây đối tượng theo layer → nhóm → section → hàng (click = chọn trên canvas) · Nút Group/Ungroup, Lock/Unlock cho tập chọn |
| Actions | `layer.create/update/delete/reorder`, `setLayer`, `group`, `ungroup`, `lock`, `unlock` (API-MAP-006); ẩn/hiện chỉ client |
| Validation | Tên layer 1–50, duy nhất; ≤ 20 layer; không xóa `Default` |
| States | Xóa layer có đối tượng → hộp xác nhận "N đối tượng sẽ chuyển về Default" · Lỗi `MAP_OBJECT_LOCKED` → highlight đối tượng khóa trong cây · ReadOnly: chỉ xem cây, ẩn/hiện layer |
| Accessibility | Cây điều hướng bằng mũi tên, `aria-expanded`, `aria-selected`; trạng thái khóa đọc được bằng screen reader |
| APIs | API-MAP-006 |

### SCR-MAP-014 — Panel cấu hình ghế

| Mục | Nội dung |
|---|---|
| Portal | Organizer Portal (drawer trong SCR-MAP-002) |
| Mục đích | Cấu hình thuộc tính ghế của đặc tả v2 §3.3 cho tập chọn |
| Layout | Đầu panel: "N ghế đang chọn" · Mục Hạng (chọn category + bảng màu `category_palette`, chế độ "tô hạng" bằng click/marquee) · Mục Vùng giá (danh mục vùng, chế độ "tô vùng") · Mục Loại ghế (STANDARD, WHEELCHAIR, COMPANION, EASY_ACCESS; nút "Tạo nhóm đi kèm") · Mục Trạng thái mặc định (Bán được / Hỏng / Bảo trì / Dành riêng + "dành cho" / Không bán + ghi chú) · Mục Tầm nhìn (Không hạn chế / Một phần / Bị che khuất + ghi chú; hiển thị nguồn COMPUTED/MANUAL) |
| Data | Store layout (Zustand) |
| Actions | `setCategory`, `setCategoryPalette`, `setPriceZones`, `setPriceZone`, `setSeatType`, `setCompanionGroup`, `setDefaultStatus`, `setViewRestriction` (API-MAP-006) — mỗi thao tác một lệnh composite cho cả tập chọn |
| Validation | Zod: mã category/vùng theo regex; "dành cho" bắt buộc với Dành riêng; ≤ 20 category, ≤ 30 vùng |
| States | Tập chọn trộn giá trị → hiển thị "Nhiều giá trị" · Lỗi 422 → inline theo mục · Tập chọn có ghế khóa → nút áp dụng disabled kèm tooltip · ReadOnly: chỉ xem giá trị |
| Accessibility | Không chỉ dùng màu: mỗi category có tên + mẫu màu; biểu tượng trạng thái mặc định có nhãn văn bản |
| APIs | API-MAP-006 |

### SCR-MAP-015 — Lịch sử chỉnh sửa

| Mục | Nội dung |
|---|---|
| Portal | Organizer Portal; Operations Center (chỉ đọc) |
| Mục đích | Xem ai đổi gì theo revision (FEAT-MAP-035) |
| Entry points | SCR-MAP-002 thanh trạng thái (click "rev N"); SCR-MAP-005 |
| Layout | Bộ lọc (người sửa, loại lệnh, khoảng thời gian) · Dòng thời gian: rev, thời điểm, người, tóm tắt `op` × số đối tượng, nhãn "Hoàn tác rev K" · Click dòng → mở editor/preview highlight đối tượng còn tồn tại |
| States | Loading: skeleton · Empty: "Chưa có chỉnh sửa" · Permission: thiếu PERM-MAP-014 → 403 trang |
| APIs | API-MAP-024 |

### SCR-MAP-016 — Yêu cầu thay đổi sơ đồ đã mở bán

| Mục | Nội dung |
|---|---|
| Portal | Organizer Portal; Operations Center |
| Mục đích | Theo dõi yêu cầu thay đổi và phê duyệt (FEAT-MAP-025, WF21) |
| Entry points | SCR-MAP-010 "Gửi yêu cầu thay đổi"; SCR-MAP-005; thông báo của Notification Center MOD-14 |
| Layout | Header: trạng thái (badge `PENDING_APPROVAL`/`APPROVED`/`REJECTED`/`CANCELLED`/`APPLIED`), version cũ → mới, suất diễn ảnh hưởng · Kết quả tác động (bảng 8 trạng thái, quyết định) + canvas so sánh · Phê duyệt: người duyệt, bước, lý do từ chối (từ engine MOD-01; người duyệt thao tác ở màn hình phê duyệt của MOD-01) · Phục hồi: link sự cố MOD-12 khi `RECOVERY_REQUIRED` · Nút "Hủy yêu cầu" (người tạo, khi `PENDING_APPROVAL`) |
| Validation | Lý do hủy 10–500 ký tự |
| States | Loading · 404 · Dependency 503 (MOD-01/MOD-12) → hiển thị dữ liệu MAP, khối phê duyệt "Không tải được" · Permission: không phải người tạo → ẩn nút hủy |
| APIs | API-MAP-026, API-MAP-027 |

### SCR-MAP-017 — Thanh lọc, tìm ghế và thẻ thông tin ghế

| Mục | Nội dung |
|---|---|
| Portal | Customer Portal (nhúng trong SCR-BKG-001 cùng SCR-MAP-009) |
| Mục đích | Customer Seat Viewer: giá từng ghế, lọc ngân sách/hạng, tìm ghế theo mã, khoảng cách và góc nhìn (FEAT-MAP-037, FEAT-MAP-038) |
| Layout | Thanh trên canvas: ô tìm "Nhập mã ghế (vd B-12)" với gợi ý · Thanh trượt ngân sách (min–max VND, bước 50.000) · Chip hạng (màu palette + tên + giá từ) · Nút "Chỉ ghế còn trống" · Bộ đếm "N ghế phù hợp". Thẻ ghế (popover khi tap/hover, bottom sheet trên mobile): nhãn, hạng, giá tham khảo + "cập nhật lúc", khoảng cách tới sân khấu (m), góc nhìn ước tính (°) + chú thích "ước tính theo sơ đồ", cảnh báo hạn chế tầm nhìn, biểu tượng tiếp cận/nhóm đi kèm, nút Chọn/Bỏ chọn |
| Data | Layout (API-MAP-016), bảng giá (MOD-07), trạng thái (MOD-04) |
| Inputs | Chuỗi tìm 1–24 ký tự; ngân sách ≥ 0, min ≤ max |
| States | Không khớp: "Không tìm thấy ghế" + gợi ý gần đúng · Bảng giá lỗi: ẩn giá, thanh ngân sách disabled kèm tooltip · Không STAGE: ẩn khoảng cách/góc · Ghế "Chưa có giá": nút Chọn disabled |
| Accessibility | Ô tìm có `aria-autocomplete`; kết quả tìm đọc được; thẻ ghế là dialog có focus trap; thanh trượt điều khiển bằng bàn phím |
| Responsive | Mobile: bộ lọc thu gọn thành nút "Lọc" mở bottom sheet; thẻ ghế dạng bottom sheet |
| APIs | API-MAP-016; bảng giá MOD-07 |

**Bản mẫu luồng liên module.** [Thử trên trình duyệt](../../12-ui-ux/prototype.html) · [Các bước và giới hạn](../../12-ui-ux/screen-inventory.md#cách-thử-bản-mẫu). Các màn hình nghiệp vụ vẫn ở trạng thái Planned.

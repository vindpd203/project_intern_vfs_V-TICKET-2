# Danh sách chức năng — MOD-03 Seat Map Engine (MAP)

> Trạng thái: Tài liệu dự kiến (Planned) — chưa triển khai. Module: [README](README.md).

Mỗi `FEAT-MAP-NNN` có requirement tương ứng `FR-MAP-NNN` cùng số (tổng hợp tại [functional-requirements.md](../../04-requirements/functional-requirements.md)).
Mọi chức năng: **Implementation Status = ⬜ Not Started (Planned)**.
Quy ước chung: mọi thao tác ghi chỉ áp dụng cho version `DRAFT` (BR-MAP-001); mọi lệnh ghi mang `baseRevision` (BR-MAP-017). "Editor" = SCR-MAP-002.

Priority dùng **Phase** của lộ trình 5 phase ([spec-v2-mapping.md §2](../../04-requirements/spec-v2-mapping.md#2-ưu-tiên-5-phase-thay-cho-mvpp1p2)); MOD-03 thuộc **Phase 1**. Chức năng cần dữ liệu của module phase sau ghi rõ phase kích hoạt (ví dụ trạng thái ghế của MOD-04 → Phase 2).

## Ánh xạ đặc tả v2

Nguồn: [product-specification-v2.md](../../04-requirements/product-specification-v2.md) mục "M03. Seat Map Engine" (3.1–3.6) và mục IX (bài toán kỹ thuật). Mỗi gạch đầu dòng của đặc tả xuất hiện đúng một lần. Coverage: `Đã có` = FEAT round 1 đã bao phủ; `Mở rộng` = FEAT cũ được bổ sung trong đợt này; `Mới` = FEAT mới.

| Mục | Gạch đầu dòng đặc tả | FEAT | Coverage |
|---|---|---|---|
| 3.1 | Tạo sơ đồ mới | FEAT-MAP-026 | Mới |
| 3.1 | Sử dụng sơ đồ mẫu | FEAT-MAP-026 | Mới |
| 3.1 | Thiết lập kích thước bản vẽ | FEAT-MAP-026 | Mới |
| 3.1 | Tạo sân khấu | FEAT-MAP-001 | Đã có |
| 3.1 | Tạo khán đài | FEAT-MAP-002 | Đã có |
| 3.1 | Tạo khu vực hình chữ nhật | FEAT-MAP-027 | Mới |
| 3.1 | Tạo khu vực hình tròn | FEAT-MAP-027 | Mới |
| 3.1 | Tạo khu vực hình vòng cung | FEAT-MAP-027 | Mới |
| 3.1 | Tạo khu vực đa giác | FEAT-MAP-002 | Đã có |
| 3.1 | Tạo hàng ghế | FEAT-MAP-003 | Đã có |
| 3.1 | Tự động sinh hàng nghìn ghế | FEAT-MAP-004, FEAT-MAP-006 | Đã có |
| 3.1 | Đánh số ghế tự động | FEAT-MAP-005 | Đã có |
| 3.1 | Đặt tên hàng ghế | FEAT-MAP-003 | Đã có |
| 3.1 | Thiết lập khoảng cách giữa ghế | FEAT-MAP-004 | Mở rộng (chỉnh lại khoảng cách sau khi sinh, lệnh `row.respace`) |
| 3.1 | Thiết lập khoảng cách giữa các hàng | FEAT-MAP-003 | Mở rộng (lệnh `row.respace` cho nhiều hàng) |
| 3.1 | Tạo lối đi | FEAT-MAP-009 | Đã có |
| 3.1 | Tạo cổng ra vào | FEAT-MAP-028 | Mới |
| 3.1 | Tạo khu vực đứng | FEAT-MAP-008 | Đã có |
| 3.1 | Tạo khu vực dành cho xe lăn | FEAT-MAP-011 | Mở rộng (preset `WHEELCHAIR_BAY`, cờ khu tiếp cận) |
| 3.1 | Đánh dấu vật cản và vùng hạn chế tầm nhìn | FEAT-MAP-010 | Mở rộng (phần tử `RESTRICTED_VIEW_ZONE`) |
| 3.2 | Drag & Drop | FEAT-MAP-012 | Đã có |
| 3.2 | Zoom In/Zoom Out | FEAT-MAP-013 | Đã có |
| 3.2 | Pan | FEAT-MAP-013 | Đã có |
| 3.2 | Rotate | FEAT-MAP-014 | Đã có |
| 3.2 | Resize | FEAT-MAP-014 | Đã có |
| 3.2 | Multi-select | FEAT-MAP-015 | Đã có |
| 3.2 | Copy/Paste | FEAT-MAP-016 | Đã có |
| 3.2 | Duplicate | FEAT-MAP-016 | Đã có (Ctrl+D = copy + paste lệch) |
| 3.2 | Undo/Redo | FEAT-MAP-017 | Đã có |
| 3.2 | Group/Ungroup | FEAT-MAP-029 | Mới |
| 3.2 | Căn chỉnh đối tượng | FEAT-MAP-029 | Mới |
| 3.2 | Snap to Grid | FEAT-MAP-012 | Đã có |
| 3.2 | Khóa đối tượng | FEAT-MAP-030 | Mới |
| 3.2 | Quản lý layer | FEAT-MAP-030 | Mới |
| 3.2 | Xóa hàng loạt | FEAT-MAP-015 | Đã có (thao tác hàng loạt `delete`) |
| 3.3 | Gán hạng vé theo ghế | FEAT-MAP-007 | Mở rộng (công cụ "tô hạng" theo ghế; hạng vé của sự kiện do MOD-02 ánh xạ) |
| 3.3 | Gán giá theo khu vực | FEAT-MAP-031 | Mới (vùng giá; giá thật thuộc MOD-07) |
| 3.3 | Gán màu sắc | FEAT-MAP-007 | Mở rộng (bảng màu hạng `category_palette`) |
| 3.3 | Đánh dấu ghế VIP | FEAT-MAP-007 | Đã có |
| 3.3 | Đánh dấu ghế bị hỏng | FEAT-MAP-032 | Mới (`default_status=MAINTENANCE`, lý do `BROKEN`) |
| 3.3 | Đánh dấu ghế bảo trì | FEAT-MAP-032 | Mới (`default_status=MAINTENANCE`, lý do `MAINTENANCE`) |
| 3.3 | Đánh dấu ghế bị che khuất | FEAT-MAP-010 | Mở rộng (thuộc tính `view_restriction`, không phải trạng thái) |
| 3.3 | Đánh dấu ghế dành riêng | FEAT-MAP-032 | Mới (`default_status=RESERVED`) |
| 3.3 | Cấu hình ghế đi kèm | FEAT-MAP-011 | Mở rộng (`companion_group_key`) |
| 3.3 | Cấu hình ghế không được bán | FEAT-MAP-032 | Mới (`default_status=NOT_FOR_SALE` → `BLOCKED/NOT_FOR_SALE`) |
| 3.4 | Kiểm tra ghế chồng lên nhau | FEAT-MAP-018 | Đã có |
| 3.4 | Kiểm tra trùng mã ghế | FEAT-MAP-018 | Đã có |
| 3.4 | Kiểm tra ghế nằm ngoài khu vực | FEAT-MAP-018 | Đã có |
| 3.4 | Kiểm tra ghế chưa được gán hạng vé | FEAT-MAP-018 | Đã có (`SEAT_WITHOUT_CATEGORY`) |
| 3.4 | Kiểm tra sức chứa | FEAT-MAP-033 | Mới |
| 3.4 | Kiểm tra cấu hình giá | FEAT-MAP-033 | Mới |
| 3.4 | Kiểm tra tính hợp lệ của sơ đồ | FEAT-MAP-018 | Mở rộng (luật cho thuộc tính mới: vùng giá, ghế đi kèm, dành riêng, cổng) |
| 3.4 | Phát hiện thay đổi ảnh hưởng tới vé đã bán | FEAT-MAP-025 | Mở rộng (yêu cầu thay đổi + phê duyệt MOD-01 + phân tích MOD-12, WF21) |
| 3.5 | Lưu phiên bản sơ đồ | FEAT-MAP-019, FEAT-MAP-023 | Đã có |
| 3.5 | So sánh hai phiên bản | FEAT-MAP-019 | Đã có |
| 3.5 | Khôi phục phiên bản cũ trong phạm vi an toàn | FEAT-MAP-034 | Mới |
| 3.5 | Nhân bản sơ đồ | FEAT-MAP-026 | Mới |
| 3.5 | Import/Export JSON | FEAT-MAP-020 | Đã có |
| 3.5 | Xem trước sơ đồ | FEAT-MAP-021 | Đã có |
| 3.5 | Xuất bản sơ đồ | FEAT-MAP-023 | Đã có |
| 3.5 | Quản lý lịch sử chỉnh sửa | FEAT-MAP-035 | Mới |
| 3.6 | Xem sơ đồ tương tác | FEAT-MAP-024, FEAT-MAP-013 | Đã có |
| 3.6 | Xem trạng thái ghế thời gian thực | FEAT-MAP-036 | Mới |
| 3.6 | Xem giá từng ghế | FEAT-MAP-037 | Mới |
| 3.6 | Lọc ghế theo ngân sách | FEAT-MAP-037 | Mới |
| 3.6 | Lọc ghế theo hạng | FEAT-MAP-037 | Mới |
| 3.6 | Tìm ghế theo mã | FEAT-MAP-038 | Mới |
| 3.6 | Xem khoảng cách tới sân khấu | FEAT-MAP-038 | Mới |
| 3.6 | Xem thông tin góc nhìn ước tính | FEAT-MAP-038 | Mới |
| 3.6 | Chọn và bỏ chọn ghế | FEAT-MAP-036 | Mới (chọn ở viewer; tạo hold thuộc MOD-04) |
| 3.6 | Hiển thị ghế được đề xuất | FEAT-MAP-039 | Mới (danh sách ghế do MOD-06/MOD-18 cung cấp) |

Tổng: **71** gạch đầu dòng — Đã có 31 · Mở rộng 10 · Mới 30 · Thuộc module khác 0.

Mục IX của đặc tả (bài toán kỹ thuật của module): "Vẽ 50.000 ghế — Canvas, WebGL, Viewport Culling" → FEAT-MAP-013 + [algorithms.md §5, §9](algorithms.md#5-spatial-index); "Xác định ghế khi click — Quadtree, Spatial Index" → [algorithms.md §5](algorithms.md#5-spatial-index); "Sinh hàng ghế vòng cung — Geometry, Trigonometry" → FEAT-MAP-006, FEAT-MAP-027 + [algorithms.md §3, §11](algorithms.md#11-hình-khu-vực-tham-số-chữ-nhật-tròn-vòng-cung); "Undo/Redo sơ đồ ghế — Command Pattern" → FEAT-MAP-017 + [algorithms.md §6](algorithms.md#6-undoredo-command-stack).

Chức năng dùng chung (mục V của đặc tả) có liên quan tới module — chủ sở hữu theo [spec-v2-mapping.md §4](../../04-requirements/spec-v2-mapping.md#4-chức-năng-dùng-chung-mục-v-của-đặc-tả):

| Mục V | Gạch đầu dòng | Xử lý ở MOD-03 |
|---|---|---|
| 3. Dashboard & Reporting | Dashboard sơ đồ ghế | FEAT-MAP-022 mở rộng (chỉ số `STATUS_BREAKDOWN` theo 8 trạng thái); khung báo cáo/xuất file thuộc MOD-11 |
| 4. Approval Workflow | Phê duyệt thay đổi sơ đồ đã mở bán | FEAT-MAP-025 mở rộng: MAP tạo yêu cầu qua engine phê duyệt của MOD-01, giữ trạng thái `PENDING_APPROVAL` của `seat_map_change_requests` |
| 5. Audit & Activity Log | Ai/khi nào/trước–sau/lý do | BR-MAP-022 ghi qua `AuditService` (kernel `audit_logs`); lịch sử chỉnh sửa chi tiết theo revision ở FEAT-MAP-035; tra cứu/xuất nhật ký thuộc MOD-20 |
| 1. Notification Center | Thông báo thay đổi sự kiện (khi đổi sơ đồ ảnh hưởng vé) | MAP chỉ phát domain event; gửi thông báo thuộc Notification Center MOD-14 |

| FEAT | Tên | Priority | Actor chính |
|---|---|---|---|
| FEAT-MAP-001 | Thiết kế sân khấu | Phase 1 | Venue Manager, Organizer |
| FEAT-MAP-002 | Thiết kế khán đài | Phase 1 | Venue Manager, Organizer |
| FEAT-MAP-003 | Tạo hàng ghế | Phase 1 | Venue Manager, Organizer |
| FEAT-MAP-004 | Tự động sinh ghế | Phase 1 | Venue Manager, Organizer |
| FEAT-MAP-005 | Đánh số ghế | Phase 1 | Venue Manager, Organizer |
| FEAT-MAP-006 | Sinh ghế vòng cung | Phase 1 | Venue Manager, Organizer |
| FEAT-MAP-007 | Khu vực VIP | Phase 1 | Venue Manager, Organizer |
| FEAT-MAP-008 | Khu vực đứng | Phase 1 | Venue Manager, Organizer |
| FEAT-MAP-009 | Lối đi | Phase 1 | Venue Manager, Organizer |
| FEAT-MAP-010 | Vật cản | Phase 1 | Venue Manager, Organizer |
| FEAT-MAP-011 | Khu vực hỗ trợ tiếp cận | Phase 1 | Venue Manager, Organizer |
| FEAT-MAP-012 | Drag and Drop | Phase 1 | Venue Manager, Organizer |
| FEAT-MAP-013 | Zoom và Pan | Phase 1 | Mọi người xem sơ đồ |
| FEAT-MAP-014 | Rotate và Resize | Phase 1 | Venue Manager, Organizer |
| FEAT-MAP-015 | Multi-select | Phase 1 | Venue Manager, Organizer |
| FEAT-MAP-016 | Copy/Paste | Phase 1 | Venue Manager, Organizer |
| FEAT-MAP-017 | Undo/Redo | Phase 1 | Venue Manager, Organizer |
| FEAT-MAP-018 | Collision Detection | Phase 1 | System, Venue Manager, Organizer |
| FEAT-MAP-019 | Version History | Phase 1 | Venue Manager, Organizer, Operator |
| FEAT-MAP-020 | Import/Export JSON | Phase 1 | Venue Manager, Organizer |
| FEAT-MAP-021 | Preview | Phase 1 | Venue Manager, Organizer, Operator |
| FEAT-MAP-022 | Heatmap | Phase 2 (cần MOD-04) | Organizer, Operator, Analyst |
| FEAT-MAP-023 | Publish phiên bản sơ đồ | Phase 1 | Venue Manager, Organizer |
| FEAT-MAP-024 | Cung cấp dữ liệu sơ đồ cho suất diễn | Phase 1 | System (MOD-02, MOD-04), Guest, Customer |
| FEAT-MAP-025 | Thay đổi bố cục khi đang bán | Phase 2 (đánh giá) · Phase 4 (luồng MOD-12) | Venue Manager, Organizer, Operator |
| FEAT-MAP-026 | Khởi tạo sơ đồ: trống, từ mẫu, nhân bản; kích thước bản vẽ | Phase 1 | Venue Manager, Organizer |
| FEAT-MAP-027 | Khu vực theo hình dạng (chữ nhật, tròn, vòng cung) | Phase 1 | Venue Manager, Organizer |
| FEAT-MAP-028 | Cổng ra vào | Phase 1 | Venue Manager, Organizer |
| FEAT-MAP-029 | Group/Ungroup và căn chỉnh đối tượng | Phase 1 | Venue Manager, Organizer |
| FEAT-MAP-030 | Khóa đối tượng và quản lý layer | Phase 1 | Venue Manager, Organizer |
| FEAT-MAP-031 | Vùng giá (price zone) | Phase 1 | Organizer, Venue Manager |
| FEAT-MAP-032 | Trạng thái mặc định của ghế (hỏng/bảo trì, dành riêng, không bán) | Phase 1 | Venue Manager, Organizer |
| FEAT-MAP-033 | Kiểm tra sức chứa và cấu hình giá | Phase 1 (sức chứa) · Phase 2 (giá, lát cắt bảng giá tĩnh MOD-07) | Organizer, Venue Manager, System (MOD-02) |
| FEAT-MAP-034 | Khôi phục phiên bản an toàn | Phase 1 | Venue Manager, Organizer |
| FEAT-MAP-035 | Lịch sử chỉnh sửa | Phase 1 | Venue Manager, Organizer, Operator |
| FEAT-MAP-036 | Trạng thái ghế thời gian thực và chọn/bỏ chọn ghế | Phase 2 (cần MOD-04) | Guest, Customer; Organizer, Operator, Staff (chế độ nội bộ) |
| FEAT-MAP-037 | Giá từng ghế và lọc theo ngân sách/hạng | Phase 2 (bảng giá tĩnh) · Phase 4 (giá động MOD-07) | Guest, Customer |
| FEAT-MAP-038 | Tìm ghế theo mã, khoảng cách tới sân khấu, góc nhìn ước tính | Phase 1 (tính khi publish) · Phase 2 (hiển thị cho khách) | Guest, Customer, Staff |
| FEAT-MAP-039 | Hiển thị ghế được đề xuất | Phase 3 (cần MOD-06/MOD-18) | Customer, Guest |

---

## FEAT-MAP-001 — Thiết kế sân khấu

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Thiết kế sân khấu (Stage Design) |
| Mô tả | Tạo/sửa/xóa phần tử `map_elements` loại `STAGE` (hình chữ nhật hoặc polygon) làm mốc hướng nhìn của sơ đồ. |
| Mục đích | Cung cấp điểm tham chiếu để tính khoảng cách/góc nhìn cho MOD-06/15 và giúp khách định hướng. |
| Actor | Venue Manager, Organizer |
| Điều kiện trước | Đã đăng nhập, có PERM-MAP-003 trong scope venue/tổ chức; version `DRAFT` |
| Điều kiện sau | Có ≥ 0 phần tử `STAGE`; `revision` của draft tăng 1 |
| Input | `polygon` (≥ 3 điểm) hoặc `x, y, width, height, rotation`; `label` |
| Output | `elementId`, `revision` mới |
| Business Rules | BR-MAP-001, BR-MAP-006, BR-MAP-017, BR-MAP-021 |
| Main Flow | 1. Chọn công cụ Stage → 2. Vẽ trên canvas hoặc nhập kích thước → 3. Client gửi lệnh `element.create` (API-MAP-006) → 4. Server kiểm tra draft + revision + bounds → 5. Lưu, trả revision |
| Alternative Flow | A1. Sơ đồ nhiều sân khấu (sân khấu phụ/catwalk) → tạo nhiều STAGE, đánh dấu `isPrimary` cho một cái. A2. Không vẽ sân khấu → validate cảnh báo (không chặn publish) |
| Exception Flow | Version không phải DRAFT → 409 `MAP_VERSION_IMMUTABLE`; revision lệch → 409 `MAP_REVISION_CONFLICT`; ngoài biên canvas → 422 `MAP_OUT_OF_BOUNDS` |
| Validation | Polygon không tự cắt, 3–64 đỉnh; width/height > 0; tối đa 1 `isPrimary` |
| Permissions | PERM-MAP-003 |
| Màn hình liên quan | SCR-MAP-002 |
| API dự kiến | API-MAP-006 |
| Dependencies | Không (nội bộ module) |
| Priority | Phase 1 |
| Acceptance Criteria | AC-MAP-001 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-MAP-002 — Thiết kế khán đài

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Thiết kế khán đài (Section Design) |
| Mô tả | Tạo/sửa/xóa `map_sections` (polygon, mã khu `code`, tên, `kind` = `SEATED`/`STANDING`, `category`, màu). Xóa section xóa hàng/ghế bên trong (trong draft). |
| Mục đích | Chia sơ đồ thành khu để gán hạng vé (MOD-02) và tính sức chứa. |
| Actor | Venue Manager, Organizer |
| Điều kiện trước | Version `DRAFT`; PERM-MAP-003 |
| Điều kiện sau | Section mới có `section_key` duy nhất; revision tăng |
| Input | `code` (vd `A`, `B1`), `name`, `kind`, `category`, `polygon`, `color` |
| Output | `sectionId`, `sectionKey`, `revision` |
| Business Rules | BR-MAP-001, BR-MAP-006, BR-MAP-007, BR-MAP-010, BR-MAP-017 |
| Main Flow | 1. Vẽ polygon khu → 2. Nhập mã/tên/kind/category → 3. `section.create` (API-MAP-006) → 4. Kiểm tra `code` duy nhất trong version → 5. Lưu |
| Alternative Flow | A1. Sửa polygon làm ghế nằm ngoài khu → lưu được, validate báo lỗi `SEAT_OUTSIDE_SECTION`. A2. Xóa section có ghế → xác nhận số ghế bị xóa |
| Exception Flow | `code` trùng → 409 `MAP_SECTION_CODE_DUPLICATE`; immutable/conflict như FEAT-MAP-001 |
| Validation | `code` 1–10 ký tự `[A-Z0-9-]`; `name` ≤ 100; polygon hợp lệ |
| Permissions | PERM-MAP-003 |
| Màn hình liên quan | SCR-MAP-002 |
| API dự kiến | API-MAP-006 |
| Dependencies | MOD-02 (dùng `code`, `category` khi ánh xạ `ticket_tiers`) |
| Priority | Phase 1 |
| Acceptance Criteria | AC-MAP-002 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-MAP-003 — Tạo hàng ghế

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Tạo hàng ghế (Row Creation) |
| Mô tả | Tạo `map_rows` trong một section `SEATED`: nhãn hàng (`A`, `B`… hoặc `1`, `2`…), hình dạng `STRAIGHT` hoặc `ARC` (FEAT-MAP-006), điểm đầu/cuối, thứ tự. Có thể tạo một hàng hoặc nhiều hàng song song với khoảng cách hàng `rowSpacing`. |
| Mục đích | Hàng là đơn vị liền kề (adjacency) cho chọn ghế nhóm (MOD-06). |
| Actor | Venue Manager, Organizer |
| Điều kiện trước | Section `SEATED` tồn tại trong draft |
| Điều kiện sau | Hàng mới có `row_label` duy nhất trong section |
| Input | `sectionId`, `rowLabels` (danh sách hoặc mẫu `A..Z`, skip `I,O`), `origin`, `direction`, `rowSpacing`, `rowCount` |
| Output | Danh sách `rowId` |
| Business Rules | BR-MAP-001, BR-MAP-007, BR-MAP-011, BR-MAP-017 |
| Main Flow | 1. Chọn section → 2. Mở SCR-MAP-003 → 3. Nhập mẫu nhãn, số hàng, khoảng cách → 4. Preview hàng trên canvas → 5. Gửi API-MAP-007 (`seatsPerRow=0` nếu chỉ tạo hàng) hoặc lệnh `row.create` (API-MAP-006) |
| Alternative Flow | A1. Tạo hàng cùng lúc sinh ghế → chuyển FEAT-MAP-004. A2. Hàng trong section `STANDING` → bị chặn ở UI |
| Exception Flow | Nhãn trùng → 409 `MAP_ROW_LABEL_DUPLICATE`; section là STANDING → 422 `MAP_SECTION_KIND_MISMATCH` |
| Validation | `rowCount` 1–200; `rowSpacing` > 0; nhãn 1–5 ký tự |
| Permissions | PERM-MAP-003 |
| Màn hình liên quan | SCR-MAP-002, SCR-MAP-003 |
| API dự kiến | API-MAP-006, API-MAP-007 |
| Dependencies | MOD-06 (đọc hàng làm đơn vị liền kề) |
| Priority | Phase 1 |
| Acceptance Criteria | AC-MAP-003, AC-MAP-046 |
| Mở rộng (đặc tả v2) | Lệnh `row.respace` (API-MAP-006) đổi khoảng cách giữa các hàng đã có (`rowSpacing`) cho một tập hàng của section: tịnh tiến hàng theo pháp tuyến, giữ `seat_key`, nhãn, thứ tự; chạy collision cục bộ. Bao phủ đặc tả 3.1 "Thiết lập khoảng cách giữa các hàng". BR-MAP-024. AC-MAP-046. |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-MAP-004 — Tự động sinh ghế

Cấu hình giới hạn sinh ghế dùng SCR-MAP-011 và API-MAP-020 (PERM-MAP-012, chỉ Super Admin). Quyền sử dụng công cụ sinh ghế không bao gồm quyền sửa giới hạn BR-MAP-005.

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Tự động sinh ghế (Auto Seat Generation) |
| Mô tả | Sinh hàng loạt `map_seats` theo hàng thẳng: số ghế/hàng (cố định hoặc tăng dần mỗi hàng), khoảng cách ghế, kích thước ghế, căn trái/giữa/phải. Thuật toán: [algorithms.md §2](algorithms.md#2-sinh-ghế-hàng-thẳng). |
| Mục đích | Tạo sơ đồ hàng nghìn ghế trong vài thao tác thay vì đặt tay. |
| Actor | Venue Manager, Organizer |
| Điều kiện trước | Draft; section `SEATED`; tổng ghế sau sinh ≤ `seat_map.max_seats_per_version` |
| Điều kiện sau | Ghế mới có `seat_key` UUID mới, `seat_number` theo FEAT-MAP-005; version `seat_count` cập nhật |
| Input | `seatsPerRow` hoặc `seatsPerRowStart` + `seatsPerRowIncrement`, `seatSpacing`, `seatWidth`, `alignment`, `numbering` |
| Output | Số ghế sinh ra, `revision`, cảnh báo va chạm (nếu có) |
| Business Rules | BR-MAP-004, BR-MAP-005, BR-MAP-006, BR-MAP-007, BR-MAP-024 |
| Main Flow | 1. Nhập tham số ở SCR-MAP-003 → 2. Client tính preview (không lưu) → 3. Xác nhận → 4. API-MAP-007 sinh phía server (tất định, cùng thuật toán) → 5. Chạy collision cục bộ trong section → 6. Trả kết quả + cảnh báo |
| Alternative Flow | A1. Sinh lại cho hàng đã có ghế → chế độ `replace` xóa ghế cũ của hàng (chỉ draft). A2. Thiếu chỗ trong polygon → sinh vẫn thành công, ghế ngoài polygon được đánh dấu cảnh báo |
| Exception Flow | Vượt giới hạn ghế → 422 `MAP_SEAT_LIMIT_EXCEEDED`; spacing < seatWidth → 422 `MAP_INVALID_GEOMETRY` |
| Validation | `seatsPerRow` 1–500; `seatSpacing` ≥ `seatWidth`; tổng ghế ≤ giới hạn |
| Permissions | PERM-MAP-003 |
| Màn hình liên quan | SCR-MAP-003 |
| API dự kiến | API-MAP-007 |
| Dependencies | [seat-generation.md](../../11-algorithms/seat-generation.md) |
| Priority | Phase 1 |
| Acceptance Criteria | AC-MAP-004, AC-MAP-046 |
| Mở rộng (đặc tả v2) | Lệnh `row.respace` với `seatSpacing` dựng lại vị trí ghế của hàng đã sinh (hàng thẳng: công thức A1; hàng cung: A2) giữ `seat_key`, nhãn, `sort_index`; ghế vượt biên → 422 `MAP_OUT_OF_BOUNDS`, không ghi gì. Bao phủ đặc tả 3.1 "Thiết lập khoảng cách giữa ghế". BR-MAP-024. AC-MAP-046. |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-MAP-005 — Đánh số ghế

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Đánh số ghế (Seat Numbering) |
| Mô tả | Gán `seat_number` và `display_label` (vd `A-12`) theo sơ đồ đánh số: `ASC_LTR` (trái→phải tăng), `ASC_RTL`, `ODD_EVEN_CENTER` (lẻ một bên, chẵn bên kia, tính từ giữa), `CONTINUOUS` (liên tục qua các hàng/section), kèm `startNumber`, `skipNumbers`, `prefix`. Đánh số lại cho hàng/section đã có ghế. |
| Mục đích | Nhãn ghế khớp biển số thực tế tại địa điểm, in trên vé (MOD-09). |
| Actor | Venue Manager, Organizer |
| Điều kiện trước | Draft; ghế đã tồn tại hoặc đang sinh |
| Điều kiện sau | Nhãn duy nhất trong hàng; `seat_key` **không đổi** khi đánh số lại |
| Input | `scope` (row/section/selection), `scheme`, `startNumber`, `skipNumbers[]`, `prefix` |
| Output | Số ghế được đổi nhãn, danh sách nhãn trùng (nếu có) |
| Business Rules | BR-MAP-001, BR-MAP-004, BR-MAP-011, BR-MAP-012 |
| Main Flow | 1. Chọn phạm vi → 2. Chọn scheme → 3. Preview nhãn trên canvas → 4. API-MAP-008 → 5. Server kiểm tra duy nhất, lưu |
| Alternative Flow | A1. Sửa nhãn một ghế thủ công qua lệnh `seat.update` (API-MAP-006) |
| Exception Flow | Nhãn trùng → 409 `MAP_SEAT_LABEL_DUPLICATE` (trả danh sách); version không DRAFT → 409 `MAP_VERSION_IMMUTABLE` |
| Validation | `startNumber` 0–9999; `prefix` ≤ 3 ký tự; nhãn ≤ 10 ký tự |
| Permissions | PERM-MAP-003 |
| Màn hình liên quan | SCR-MAP-002, SCR-MAP-003 |
| API dự kiến | API-MAP-008, API-MAP-006 |
| Dependencies | MOD-09 (nhãn in trên vé) |
| Priority | Phase 1 |
| Acceptance Criteria | AC-MAP-005 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-MAP-006 — Sinh ghế vòng cung

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Sinh ghế vòng cung (Arc / Curved Row Generation) |
| Mô tả | Sinh hàng `ARC` quanh tâm `center` với bán kính `r0 + j·Δr`, góc `[θstart, θend]`; số ghế mỗi hàng tính theo chiều dài cung; ghế xoay hướng về tâm (sân khấu). Thuật toán: [algorithms.md §3](algorithms.md#3-sinh-ghế-vòng-cung). |
| Mục đích | Mô tả đúng nhà hát, sân vận động có khán đài cong. |
| Actor | Venue Manager, Organizer |
| Điều kiện trước | Draft; section `SEATED` |
| Điều kiện sau | Hàng `shape=ARC`, `geometry` lưu tham số cung; ghế có `rotation` |
| Input | `center`, `radiusStart`, `radiusStep`, `startAngleDeg`, `endAngleDeg`, `seatSpacing`, `rowCount`, `numbering` |
| Output | Như FEAT-MAP-004 |
| Business Rules | BR-MAP-005, BR-MAP-006, BR-MAP-024 |
| Main Flow | Như FEAT-MAP-004 với `shape=ARC` |
| Alternative Flow | A1. Giữ số ghế cố định mỗi hàng → spacing thực tế giãn theo bán kính (`mode=FIXED_COUNT`) |
| Exception Flow | Bán kính ≤ 0 hoặc span > 360° → 422 `MAP_INVALID_GEOMETRY` |
| Validation | `radiusStart` > 0; `0 < span ≤ 360`; `seatSpacing ≥ seatWidth` |
| Permissions | PERM-MAP-003 |
| Màn hình liên quan | SCR-MAP-003 |
| API dự kiến | API-MAP-007 |
| Dependencies | [seat-generation.md](../../11-algorithms/seat-generation.md) |
| Priority | Phase 1 |
| Acceptance Criteria | AC-MAP-006 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-MAP-007 — Khu vực VIP

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Khu vực VIP (Category Zone) |
| Mô tả | Gán `category` (`VIP`, `STANDARD`, `ECONOMY` hoặc nhãn tùy chỉnh) cho section hoặc nhóm ghế (`map_seats.category_override`). MAP chỉ lưu **nhãn khu**; hạng vé & giá do MOD-02/MOD-07 ánh xạ. |
| Mục đích | Cho phép Organizer ánh xạ `ticket_tiers` theo khu, hiển thị màu khu cho khách. |
| Actor | Venue Manager, Organizer |
| Điều kiện trước | Draft |
| Điều kiện sau | Mỗi ghế có category hiệu lực = override ?? section.category |
| Input | `sectionId` hoặc `seatIds[]`, `category`, `color` |
| Output | Số ghế bị ảnh hưởng |
| Business Rules | BR-MAP-010 |
| Main Flow | 1. Chọn khu/ghế → 2. Chọn category → 3. Lệnh `section.update`/`seat.update` (API-MAP-006) |
| Alternative Flow | A1. Ghế VIP rải rác trong section thường → dùng override ở cấp ghế |
| Exception Flow | Category ngoài danh mục cho phép → 422 `MAP_INVALID_CATEGORY` |
| Validation | `category` `[A-Z_]{2,20}`; tối đa 20 category/version |
| Permissions | PERM-MAP-003 |
| Màn hình liên quan | SCR-MAP-002 |
| API dự kiến | API-MAP-006 |
| Dependencies | [MOD-02 EVT](../02-event-management/README.md) ánh xạ category → `ticket_tiers` |
| Priority | Phase 1 |
| Acceptance Criteria | AC-MAP-007, AC-MAP-050 |
| Mở rộng (đặc tả v2) | (a) Công cụ **tô hạng** trong panel cấu hình ghế (SCR-MAP-014): chọn hạng rồi click/marquee ghế → lệnh `setCategory` theo ghế (`category_override`), bao phủ 3.3 "Gán hạng vé theo ghế" — `ticket_tiers` của từng sự kiện vẫn do MOD-02 ánh xạ từ `category`. (b) **Bảng màu hạng** `seat_map_versions.category_palette` (`code`, `name`, `color`) — màu dùng thống nhất ở editor, preview, viewer khách; bao phủ 3.3 "Gán màu sắc". BR-MAP-010. AC-MAP-050. US-MAP-048. |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-MAP-008 — Khu vực đứng

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Khu vực đứng (Standing / General Admission Zone) |
| Mô tả | Section `kind=STANDING` không có ghế, có `capacity` (số người tối đa). MOD-04 dùng bộ đếm có điều kiện cho khu này (INV-009). |
| Mục đích | Hỗ trợ concert có khu fanzone/đứng. |
| Actor | Venue Manager, Organizer |
| Điều kiện trước | Draft |
| Điều kiện sau | `seat_map_versions.standing_capacity` = Σ capacity khu đứng |
| Input | `polygon`, `capacity`, `category` |
| Output | `sectionId` |
| Business Rules | BR-MAP-005, BR-MAP-008 |
| Main Flow | 1. Tạo section, chọn kind STANDING → 2. Nhập capacity → 3. API-MAP-006 |
| Alternative Flow | A1. Đổi SEATED → STANDING khi section còn ghế → bắt buộc xóa ghế trước (UI xác nhận) |
| Exception Flow | capacity ≤ 0 hoặc vượt giới hạn → 422 `MAP_INVALID_CAPACITY` |
| Validation | `capacity` nguyên 1–`seat_map.max_standing_capacity` |
| Permissions | PERM-MAP-003 |
| Màn hình liên quan | SCR-MAP-002 |
| API dự kiến | API-MAP-006 |
| Dependencies | [MOD-04 BKG](../04-booking-engine/README.md) (tồn kho khu đứng) |
| Priority | Phase 1 |
| Acceptance Criteria | AC-MAP-008 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-MAP-009 — Lối đi

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Lối đi (Aisle) |
| Mô tả | Tạo `map_elements` loại `AISLE` (polyline có độ rộng) hoặc đánh dấu "ngắt hàng" giữa hai ghế (`row.breaks`). Ghế kề lối đi được gán `is_aisle=true` khi validate. |
| Mục đích | Hai ghế hai bên lối đi **không** được coi là liền kề khi chọn ghế nhóm (MOD-06); khách thích ghế cạnh lối đi (MOD-18). |
| Actor | Venue Manager, Organizer |
| Điều kiện trước | Draft |
| Điều kiện sau | Adjacency tính lại khi validate |
| Input | `polyline`, `width` hoặc `rowId` + `afterSeatKey` |
| Output | `elementId` |
| Business Rules | BR-MAP-006, BR-MAP-017 |
| Main Flow | 1. Vẽ lối đi cắt qua các hàng → 2. API-MAP-006 → 3. Ghế chồng lên lối đi bị báo collision khi validate |
| Alternative Flow | A1. Sinh ghế với tham số `aisleEvery=N` tự chèn ngắt hàng |
| Exception Flow | Độ rộng ≤ 0 → 422 `MAP_INVALID_GEOMETRY` |
| Validation | `width` > 0; polyline ≥ 2 điểm |
| Permissions | PERM-MAP-003 |
| Màn hình liên quan | SCR-MAP-002 |
| API dự kiến | API-MAP-006 |
| Dependencies | [MOD-06 SSA](../06-smart-seat-allocation/README.md), [MOD-18 REC](../18-explainable-recommendation/README.md) |
| Priority | Phase 1 |
| Acceptance Criteria | AC-MAP-009 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-MAP-010 — Vật cản

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Vật cản (Obstacle) |
| Mô tả | Tạo `map_elements` loại `OBSTACLE` (cột, cabin âm thanh, camera) với `blocks_view`. Khi validate, ghế nằm trong "bóng khuất" (đoạn thẳng ghế → tâm sân khấu chính cắt vật cản) được gắn thuộc tính `view_restriction=OBSTRUCTED` (cảnh báo). |
| Mục đích | Minh bạch ghế khuất tầm nhìn; ghế vẫn bán được kèm cảnh báo, Organizer có thể đặt vùng giá riêng (FEAT-MAP-031) hoặc cấu hình không bán (FEAT-MAP-032). Khuất tầm nhìn **không** phải trạng thái ghế ([spec-v2-mapping §3.1](../../04-requirements/spec-v2-mapping.md#31-ghế-theo-suất-diễn-performance_seatsstatus--8-trạng-thái)). |
| Actor | Venue Manager, Organizer |
| Điều kiện trước | Draft |
| Điều kiện sau | `view_restriction` (nguồn `COMPUTED`) cập nhật ở lần validate kế tiếp |
| Input | `polygon`, `label`, `blocksView` |
| Output | `elementId`, số ghế bị khuất (sau validate) |
| Business Rules | BR-MAP-006, BR-MAP-025 |
| Main Flow | 1. Vẽ vật cản → 2. API-MAP-006 → 3. Validate (API-MAP-009) tính ghế khuất |
| Alternative Flow | A1. Không có STAGE → bỏ qua tính bóng khuất, báo cảnh báo |
| Exception Flow | Polygon không hợp lệ → 422 `MAP_INVALID_GEOMETRY` |
| Validation | Polygon 3–64 đỉnh, không tự cắt |
| Permissions | PERM-MAP-003 |
| Màn hình liên quan | SCR-MAP-002, SCR-MAP-004 |
| API dự kiến | API-MAP-006, API-MAP-009 |
| Dependencies | [MOD-18 REC](../18-explainable-recommendation/README.md) (trừ điểm ghế khuất), [MOD-07 PRC](../07-dynamic-pricing/README.md) (giá theo vùng giá) |
| Priority | Phase 1 |
| Acceptance Criteria | AC-MAP-010, AC-MAP-047 |
| Mở rộng (đặc tả v2) | (a) Phần tử `RESTRICTED_VIEW_ZONE` (polygon): ghế có tâm trong vùng nhận `view_restriction=PARTIAL` (nguồn `COMPUTED`) — bao phủ 3.1 "vùng hạn chế tầm nhìn". (b) Đánh dấu thủ công `view_restriction` ∈ {`NONE`, `PARTIAL`, `OBSTRUCTED`} kèm `view_note` (nguồn `MANUAL`, ghi đè kết quả tính) qua lệnh `setViewRestriction` — bao phủ 3.3 "Đánh dấu ghế bị che khuất". Thay cho cờ `is_obstructed_view` (Deprecated (ADR-014) → `view_restriction`). BR-MAP-025, BR-MAP-032. AC-MAP-047. US-MAP-045. |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-MAP-011 — Khu vực hỗ trợ tiếp cận

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Khu vực hỗ trợ tiếp cận (Accessibility Seating) |
| Mô tả | Đánh dấu ghế `seat_type` = `WHEELCHAIR` (chỗ xe lăn), `COMPANION` (ghế người đi kèm), `EASY_ACCESS` (ít bậc thang). Validate kiểm tra mỗi chỗ xe lăn có ghế đi kèm liền kề. |
| Mục đích | Phục vụ "khách cần hỗ trợ tiếp cận" (mindmap gốc (đánh số cũ)); là hard constraint cho MOD-06. |
| Actor | Venue Manager, Organizer |
| Điều kiện trước | Draft |
| Điều kiện sau | Ghế có `seat_type` mới; số lượng hiển thị trong validation report |
| Input | `seatIds[]`, `seatType` |
| Output | Số ghế cập nhật, cảnh báo thiếu ghế đi kèm |
| Business Rules | BR-MAP-009 |
| Main Flow | 1. Chọn ghế → 2. Chọn loại tiếp cận → 3. API-MAP-006 → 4. Validate kiểm tra ghép cặp |
| Alternative Flow | A1. Chỗ xe lăn không phải ghế (khoảng trống) → dùng ghế `WHEELCHAIR` kích thước lớn hơn |
| Exception Flow | `seatType` không hợp lệ → 422 `MAP_INVALID_SEAT_TYPE`; thiếu ghế đi kèm khi chính sách bật → lỗi validate `ACCESSIBLE_COMPANION_MISSING` chặn publish |
| Validation | `seatType` ∈ {STANDARD, WHEELCHAIR, COMPANION, EASY_ACCESS} |
| Permissions | PERM-MAP-003 |
| Màn hình liên quan | SCR-MAP-002, SCR-MAP-009 (biểu tượng tiếp cận) |
| API dự kiến | API-MAP-006 |
| Dependencies | [MOD-06 SSA](../06-smart-seat-allocation/README.md), [MOD-12 RCV](../12-adaptive-recovery/README.md) (ràng buộc khi tìm ghế thay thế) |
| Priority | Phase 1 |
| Acceptance Criteria | AC-MAP-011, AC-MAP-048 |
| Mở rộng (đặc tả v2) | (a) Preset sinh `WHEELCHAIR_BAY` (API-MAP-007): sinh N chỗ xe lăn (bề rộng riêng) xen ghế `COMPANION`, cùng `companion_group_key`, đánh dấu section `is_accessible_area=true` — bao phủ 3.1 "Tạo khu vực dành cho xe lăn". (b) Lệnh `setCompanionGroup` gom 1 chỗ `WHEELCHAIR` + 1–2 ghế `COMPANION` liền kề thành nhóm (MOD-04/MOD-06 giữ/bán theo nhóm) — bao phủ 3.3 "Cấu hình ghế đi kèm". BR-MAP-009, BR-MAP-033. AC-MAP-048. US-MAP-046. |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-MAP-012 — Drag and Drop

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Kéo thả (Drag and Drop) |
| Mô tả | Kéo section/hàng/ghế/phần tử trên canvas; snap theo lưới (`gridSize`) và căn chỉnh theo đối tượng gần. Trong lúc kéo chỉ cập nhật client; thả chuột → một lệnh `move` (gộp) gửi server. |
| Mục đích | Điều chỉnh bố cục trực quan. |
| Actor | Venue Manager, Organizer |
| Điều kiện trước | Draft, đối tượng được chọn |
| Điều kiện sau | Tọa độ mới lưu; lệnh vào undo stack |
| Input | `ids[]`, `dx`, `dy` |
| Output | `revision` |
| Business Rules | BR-MAP-006, BR-MAP-016, BR-MAP-017, BR-MAP-021 |
| Main Flow | 1. Pointer down trên đối tượng (hit-test qua spatial index) → 2. Pointer move: render ghost + collision cảnh báo trực tiếp → 3. Pointer up → lệnh `move` (API-MAP-006) |
| Alternative Flow | A1. Giữ Shift → khóa trục. A2. Phím mũi tên → dịch 1 unit (Shift: 10) |
| Exception Flow | Ra ngoài biên → kẹp (clamp) tại biên; 409 conflict → rollback client, tải lại |
| Validation | Tọa độ trong biên canvas |
| Permissions | PERM-MAP-003 |
| Màn hình liên quan | SCR-MAP-002 |
| API dự kiến | API-MAP-006 |
| Dependencies | Spatial index ([algorithms.md §5](algorithms.md#5-spatial-index)) |
| Priority | Phase 1 |
| Acceptance Criteria | AC-MAP-012 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-MAP-013 — Zoom và Pan

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Phóng to/thu nhỏ và di chuyển khung nhìn (Zoom & Pan) |
| Mô tả | Zoom bằng wheel/pinch (neo tại con trỏ), pan bằng kéo nền/2 ngón; "fit to screen", zoom tới section. Level-of-detail: zoom xa vẽ polygon section, zoom gần vẽ ghế + nhãn. Viewport culling qua spatial index. |
| Mục đích | Duyệt sơ đồ ≤ 50.000 ghế mượt (mục tiêu PoC-03, chưa đo). |
| Actor | Venue Manager, Organizer, Operator, Customer, Guest |
| Điều kiện trước | Sơ đồ đã tải |
| Điều kiện sau | Không thay đổi dữ liệu (thuần client) |
| Input | Wheel delta, pinch scale, drag vector |
| Output | Khung nhìn mới |
| Business Rules | BR-MAP-021 |
| Main Flow | 1. Sự kiện input → 2. Cập nhật ma trận view (scale ∈ [minZoom, maxZoom]) → 3. Truy vấn ghế trong viewport → 4. Vẽ lại trong `requestAnimationFrame` |
| Alternative Flow | A1. Bàn phím `+`/`-`/mũi tên (accessibility). A2. Thiết bị yếu → giảm LOD sớm hơn |
| Exception Flow | Canvas context lost → tạo lại canvas, vẽ lại từ dữ liệu trong bộ nhớ |
| Validation | Zoom bị kẹp trong [0.05, 8] (đề xuất) |
| Permissions | Theo quyền đọc: PERM-MAP-002 hoặc PERM-MAP-009 |
| Màn hình liên quan | SCR-MAP-002, SCR-MAP-007, SCR-MAP-008, SCR-MAP-009 |
| API dự kiến | Không (client) |
| Dependencies | [ADR-006](../../18-decisions/ADR-006-canvas-2d-seat-map.md), [spatial-indexing.md](../../11-algorithms/spatial-indexing.md) |
| Priority | Phase 1 |
| Acceptance Criteria | AC-MAP-013 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-MAP-014 — Rotate và Resize

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Xoay và thay đổi kích thước (Rotate & Resize) |
| Mô tả | Xoay section/nhóm ghế/phần tử quanh tâm (snap 15°, Shift tự do); resize phần tử (stage, obstacle, section polygon) bằng handle. Resize **không** co giãn ghế — chỉ thay hình bao. |
| Mục đích | Mô tả khán đài xiên, sân khấu lệch. |
| Actor | Venue Manager, Organizer |
| Điều kiện trước | Draft, có đối tượng được chọn |
| Điều kiện sau | `rotation`/`polygon` mới; ghế xoay cùng nhóm giữ khoảng cách tương đối |
| Input | `ids[]`, `angleDeg`, `pivot` hoặc `bounds` mới |
| Output | `revision` |
| Business Rules | BR-MAP-006, BR-MAP-016, BR-MAP-017 |
| Main Flow | 1. Kéo handle → 2. Preview client → 3. Thả → lệnh `rotate`/`resize` (API-MAP-006) |
| Alternative Flow | A1. Nhập góc chính xác ở panel thuộc tính |
| Exception Flow | Kích thước ≤ 0 → chặn ở client; 409 conflict như FEAT-MAP-012 |
| Validation | `angleDeg` ∈ [-360, 360]; width/height > 0 |
| Permissions | PERM-MAP-003 |
| Màn hình liên quan | SCR-MAP-002 |
| API dự kiến | API-MAP-006 |
| Dependencies | Không |
| Priority | Phase 1 |
| Acceptance Criteria | AC-MAP-014 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-MAP-015 — Multi-select

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Chọn nhiều đối tượng (Multi-select) |
| Mô tả | Chọn bằng khung (marquee), Ctrl/Cmd+click, chọn cả hàng/section, "chọn theo thuộc tính" (vd mọi ghế `WHEELCHAIR`). Thao tác hàng loạt: move, rotate, delete, đổi category/seat type. |
| Mục đích | Chỉnh sửa hàng nghìn ghế hiệu quả. |
| Actor | Venue Manager, Organizer |
| Điều kiện trước | Sơ đồ đã tải (chọn được cả ở chế độ chỉ đọc để xem thông tin) |
| Điều kiện sau | Tập chọn trong state client (Zustand) |
| Input | Rect marquee, modifier keys |
| Output | Danh sách id được chọn, tổng số |
| Business Rules | BR-MAP-016 |
| Main Flow | 1. Kéo marquee → 2. Truy vấn spatial index theo rect → 3. Highlight → 4. Thao tác hàng loạt → 1 lệnh composite (API-MAP-006) |
| Alternative Flow | A1. Shift+marquee thêm vào tập chọn |
| Exception Flow | Tập chọn > `studio.max_batch_ops` (đề xuất 10.000) → yêu cầu thao tác theo section |
| Validation | Không có |
| Permissions | PERM-MAP-002 (chọn), PERM-MAP-003 (thao tác ghi) |
| Màn hình liên quan | SCR-MAP-002 |
| API dự kiến | API-MAP-006 |
| Dependencies | Spatial index |
| Priority | Phase 1 |
| Acceptance Criteria | AC-MAP-015 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-MAP-016 — Copy/Paste

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Sao chép/Dán (Copy/Paste) |
| Mô tả | Copy tập chọn vào clipboard nội bộ (JSON fragment), paste lệch offset hoặc tại con trỏ; hỗ trợ "nhân bản section" (duplicate). Đối tượng dán nhận `id`, `seat_key`, `section code` mới. |
| Mục đích | Tạo khán đài đối xứng nhanh. |
| Actor | Venue Manager, Organizer |
| Điều kiện trước | Draft đích; nguồn thuộc cùng tổ chức |
| Điều kiện sau | Đối tượng mới; nhãn có thể trùng → báo để đánh số lại |
| Input | Fragment JSON, vị trí đích |
| Output | Danh sách id mới |
| Business Rules | BR-MAP-005, BR-MAP-012, BR-MAP-023 |
| Main Flow | 1. Ctrl+C → 2. Ctrl+V → 3. Client tạo id tạm → 4. Lệnh `paste` (API-MAP-006) → server cấp id/seat_key mới |
| Alternative Flow | A1. Paste sang draft khác cùng tổ chức (tab khác) qua clipboard hệ thống dạng JSON có `organizationId` |
| Exception Flow | Khác tổ chức → 403 `MAP_CROSS_ORGANIZATION_PASTE`; vượt giới hạn ghế → 422 `MAP_SEAT_LIMIT_EXCEEDED` |
| Validation | Fragment đúng schema như import (BR-MAP-015) |
| Permissions | PERM-MAP-003 |
| Màn hình liên quan | SCR-MAP-002 |
| API dự kiến | API-MAP-006 |
| Dependencies | Không |
| Priority | Phase 1 |
| Acceptance Criteria | AC-MAP-016 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-MAP-017 — Undo/Redo

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Hoàn tác/Làm lại (Undo/Redo) |
| Mô tả | Command stack phía client: mỗi lệnh có `apply`/`invert`; undo gửi **lệnh nghịch đảo** lên server như một lệnh mới (server không có "undo" riêng). Gộp lệnh liên tiếp cùng loại (drag). Giới hạn `studio.undo_limit`. Thuật toán: [algorithms.md §6](algorithms.md#6-undoredo-command-stack). |
| Mục đích | Cho phép thử nghiệm bố cục an toàn. |
| Actor | Venue Manager, Organizer |
| Điều kiện trước | Draft; stack không rỗng |
| Điều kiện sau | Trạng thái draft = trạng thái trước lệnh bị undo; revision vẫn **tăng** |
| Input | Ctrl+Z / Ctrl+Shift+Z |
| Output | `revision` mới |
| Business Rules | BR-MAP-016, BR-MAP-017 |
| Main Flow | 1. Undo → 2. Lấy lệnh đỉnh undo stack → 3. Gửi `invert(cmd)` (API-MAP-006) → 4. Thành công: đẩy vào redo stack |
| Alternative Flow | A1. Lệnh mới sau undo → xóa redo stack |
| Exception Flow | Server 409 (người khác đã sửa) → xóa cả hai stack, tải lại draft, thông báo |
| Validation | Không có |
| Permissions | PERM-MAP-003 |
| Màn hình liên quan | SCR-MAP-002 |
| API dự kiến | API-MAP-006 |
| Dependencies | Không |
| Priority | Phase 1 |
| Acceptance Criteria | AC-MAP-017 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-MAP-018 — Collision Detection

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Phát hiện va chạm (Collision Detection) |
| Mô tả | Phát hiện chồng lấn ghế–ghế, ghế–lối đi/vật cản/sân khấu, ghế ngoài section, section chồng section. Broad-phase lưới đều + narrow-phase SAT ([algorithms.md §4](algorithms.md#4-collision-detection)). Chạy khi validate/publish phía server (nguồn sự thật) và chạy trực tiếp khi kéo trên client (phản hồi tức thì). |
| Mục đích | Không publish sơ đồ có ghế không thể tồn tại vật lý. |
| Actor | System; Venue Manager, Organizer (xem báo cáo) |
| Điều kiện trước | Draft |
| Điều kiện sau | Báo cáo `errors[]`, `warnings[]` (không đổi dữ liệu trừ thuộc tính dẫn xuất `is_aisle`, `view_restriction` nguồn `COMPUTED`, `distance_to_stage`, `view_angle_deg`) |
| Input | `versionId` |
| Output | Danh sách vi phạm (`code`, `objectIds`, `location`) |
| Business Rules | BR-MAP-006, BR-MAP-007, BR-MAP-009, BR-MAP-018, BR-MAP-025 |
| Main Flow | 1. API-MAP-009 → 2. Tải toàn bộ hình học → 3. Dựng lưới → 4. Kiểm tra cặp ứng viên → 5. Kiểm tra quy tắc khác (nhãn, tiếp cận) → 6. Trả báo cáo, click lỗi zoom tới vị trí |
| Alternative Flow | A1. Validate cục bộ một section khi sinh ghế (FEAT-MAP-004) |
| Exception Flow | Vượt thời gian `seat_map.validate_timeout_ms` → 503 `MAP_VALIDATION_TIMEOUT`, cho phép thử lại |
| Validation | — |
| Permissions | PERM-MAP-002 |
| Màn hình liên quan | SCR-MAP-004 |
| API dự kiến | API-MAP-009 |
| Dependencies | [spatial-indexing.md](../../11-algorithms/spatial-indexing.md) |
| Priority | Phase 1 (server khi validate; kiểm tra trực tiếp khi kéo) |
| Acceptance Criteria | AC-MAP-018, AC-MAP-052 |
| Mở rộng (đặc tả v2) | Luật validate bổ sung cho thuộc tính đặc tả v2 (bao phủ 3.4 "Kiểm tra tính hợp lệ của sơ đồ"): `SEAT_WITHOUT_PRICE_ZONE` (lỗi), `COMPANION_GROUP_INVALID` (lỗi), `RESERVED_WITHOUT_TARGET` (lỗi), `CAPACITY_EXCEEDS_VENUE` (lỗi, FEAT-MAP-033), `ENTRANCE_MISSING` / `GATE_CODE_UNKNOWN` (cảnh báo), `MANUAL_VIEW_OVERRIDE` (thông tin). Đồng thời tính `distance_to_stage`, `view_angle_deg` (FEAT-MAP-038). Danh sách đầy đủ: [validations.md §4](validations.md#4-quy-tắc-chặn-publish). AC-MAP-052. |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-MAP-019 — Version History

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Lịch sử phiên bản (Version History) |
| Mô tả | Liệt kê version (`version_no`, trạng thái, người publish, số ghế, performance đang dùng); tạo DRAFT mới từ một version (clone, giữ `seat_key`); so sánh hai version (diff theo `seat_key`); xóa DRAFT; archive version không còn dùng. |
| Mục đích | Truy vết thay đổi; cơ sở đổi bố cục an toàn. |
| Actor | Venue Manager, Organizer (ghi); Operator, Admin (đọc) |
| Điều kiện trước | Seat map tồn tại |
| Điều kiện sau | Clone: draft mới `based_on_version_id`; archive: `ARCHIVED` |
| Input | `seatMapId`, `basedOnVersionId`, `baseVersionId` (diff) |
| Output | Danh sách version; diff `{added, removed, moved, relabeled, attributeChanged}` |
| Business Rules | BR-MAP-002, BR-MAP-012, BR-MAP-014, BR-MAP-022 |
| Main Flow | 1. Mở SCR-MAP-005 → 2. Chọn "Tạo bản nháp từ v3" → 3. API-MAP-004 → 4. Server copy toàn bộ con trong 1 transaction |
| Alternative Flow | A1. So sánh → API-MAP-015, tô màu khác biệt trên canvas. A2. Xóa draft → API-MAP-012. A3. Archive → API-MAP-011 |
| Exception Flow | Đã có draft → 409 `MAP_DRAFT_ALREADY_EXISTS` (kèm id draft); archive version còn dùng → 409 `MAP_VERSION_IN_USE` |
| Validation | `basedOnVersionId` thuộc cùng seat map |
| Permissions | PERM-MAP-002, PERM-MAP-003, PERM-MAP-004, PERM-MAP-006 |
| Màn hình liên quan | SCR-MAP-005 |
| API dự kiến | API-MAP-003, API-MAP-004, API-MAP-011, API-MAP-012, API-MAP-015 |
| Dependencies | MOD-02 (tra performance đang dùng version) |
| Priority | Phase 1 |
| Acceptance Criteria | AC-MAP-019 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-MAP-020 — Import/Export JSON

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Nhập/Xuất JSON (Import/Export JSON) |
| Mô tả | Export version (mọi trạng thái) ra JSON có `schemaVersion`, `checksum`. Import JSON tạo **draft mới** (không ghi đè version có sẵn) sau khi validate schema; id được cấp mới, `seat_key` giữ nếu `preserveSeatKeys=true` và import vào cùng seat map. |
| Mục đích | Con đường nhanh nhất để có sơ đồ lớn (sinh bằng script/tool ngoài), sao lưu, chia sẻ giữa môi trường; dataset cho MOD-19/MOD-13. |
| Actor | Venue Manager, Organizer |
| Điều kiện trước | Không có draft khác trong seat map (BR-MAP-002) |
| Điều kiện sau | Draft mới; audit `seat_map.imported` |
| Input | File `.json` ≤ `seat_map.import_max_bytes` |
| Output | `versionId`, số section/hàng/ghế, báo cáo validate |
| Business Rules | BR-MAP-002, BR-MAP-005, BR-MAP-012, BR-MAP-015, BR-MAP-022 |
| Main Flow | 1. Chọn file (SCR-MAP-006) → 2. Client kiểm tra Zod schema sơ bộ → 3. Upload API-MAP-013 → 4. Server kiểm tra schema, giới hạn → 5. Insert hàng loạt (COPY/batch) trong 1 transaction → 6. Trả báo cáo |
| Alternative Flow | A1. Export: API-MAP-014 → tải file `<map>-v<no>.json`. A2. Import với `dryRun=true` → chỉ trả báo cáo |
| Exception Flow | Sai schema → 422 `MAP_IMPORT_SCHEMA_INVALID` (đường dẫn lỗi); quá lớn → 413 `MAP_IMPORT_TOO_LARGE`; schemaVersion không hỗ trợ → 422 `MAP_IMPORT_UNSUPPORTED_VERSION` |
| Validation | Xem [validations.md §3](validations.md#3-import-json) |
| Permissions | PERM-MAP-007 (import), PERM-MAP-008 (export) |
| Màn hình liên quan | SCR-MAP-006 |
| API dự kiến | API-MAP-013, API-MAP-014 |
| Dependencies | [MOD-19 TWN](../19-event-digital-twin/README.md), [MOD-13 LAB](../13-performance-laboratory/README.md) (dùng JSON làm dataset) |
| Priority | Phase 1 |
| Acceptance Criteria | AC-MAP-020 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-MAP-021 — Preview

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Xem trước (Preview) |
| Mô tả | Render version ở chế độ chỉ đọc **giống giao diện khách**: màu theo category, biểu tượng tiếp cận/khuất, tooltip nhãn ghế; giả lập trạng thái ghế ngẫu nhiên (seed) để kiểm tra độ dễ đọc; chuyển desktop/mobile. |
| Mục đích | Kiểm tra trải nghiệm khách trước publish. |
| Actor | Venue Manager, Organizer, Operator |
| Điều kiện trước | Version tồn tại, có PERM-MAP-002 |
| Điều kiện sau | Không đổi dữ liệu |
| Input | `versionId`, `viewport` (desktop/mobile), `simulateStatusSeed` (tùy chọn) |
| Output | Canvas render |
| Business Rules | BR-MAP-020 |
| Main Flow | 1. Mở SCR-MAP-007 → 2. API-MAP-005 → 3. Render bằng cùng viewer component SCR-MAP-009 |
| Alternative Flow | A1. Preview từ editor (dữ liệu trong bộ nhớ, không gọi API) |
| Exception Flow | Version không tồn tại/không có quyền → 404 `MAP_VERSION_NOT_FOUND` |
| Validation | — |
| Permissions | PERM-MAP-002 |
| Màn hình liên quan | SCR-MAP-007, SCR-MAP-009 |
| API dự kiến | API-MAP-005 |
| Dependencies | Không |
| Priority | Phase 1 |
| Acceptance Criteria | AC-MAP-021 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-MAP-022 — Heatmap

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Bản đồ nhiệt (Heatmap) |
| Mô tả | Overlay màu theo chỉ số trên sơ đồ của một performance: `OCCUPANCY` (8 trạng thái ghế `AVAILABLE`, `HELD`, `PAYMENT_PENDING`, `SOLD`, `BLOCKED`, `MAINTENANCE`, `RESERVED`, `RECOVERY_HOLD`), `HOLD_CONTENTION` (số lần giữ/tranh chấp mỗi ghế), `SALES_VELOCITY` (thời điểm bán), `ORPHAN` (ghế lẻ). Dữ liệu tổng hợp lấy từ MOD-04; MAP ghép với hình học. |
| Mục đích | Organizer/Operator nhận diện khu ế, ghế lẻ, điểm nóng khi mở bán. |
| Actor | Organizer, Operator, Analyst |
| Điều kiện trước | Performance gắn version `PUBLISHED` |
| Điều kiện sau | Không đổi dữ liệu |
| Input | `performanceId`, `metric`, `from`, `to` |
| Output | Mảng `{seatKey, value}` hoặc theo section khi zoom xa; legend |
| Business Rules | BR-MAP-020 |
| Main Flow | 1. Mở SCR-MAP-008 → 2. API-MAP-017 → 3. MAP gọi read port MOD-04 → 4. Render overlay; làm mới mỗi 10 giây hoặc theo WS `seat.status_changed` |
| Alternative Flow | A1. Analyst → chỉ chỉ số tổng hợp theo section (không theo ghế nếu < ngưỡng k-anonymity, đề xuất k=5) |
| Exception Flow | MOD-04 không phản hồi → 503 `MAP_HEATMAP_SOURCE_UNAVAILABLE`, UI giữ dữ liệu cũ kèm thời điểm |
| Validation | `metric` ∈ danh mục; khoảng thời gian ≤ 90 ngày |
| Permissions | PERM-MAP-010 |
| Màn hình liên quan | SCR-MAP-008 |
| API dự kiến | API-MAP-017 |
| Dependencies | [MOD-04 BKG](../04-booking-engine/README.md), [MOD-17 FRG](../17-predictive-seat-fragmentation/README.md) (chỉ số ghế lẻ) |
| Priority | Phase 2 (cần trạng thái ghế MOD-04) |
| Acceptance Criteria | AC-MAP-022, AC-MAP-051 |
| Mở rộng (đặc tả v2) | Bao phủ "Dashboard sơ đồ ghế" (mục V.3 đặc tả): chỉ số `STATUS_BREAKDOWN` (API-MAP-017) trả số ghế theo 8 trạng thái × section, kèm tỷ lệ lấp đầy; dùng làm dashboard sơ đồ của Organizer/Operator. Khung báo cáo ngày/tuần/tháng và xuất CSV/Excel/PDF thuộc MOD-11. AC-MAP-051. US-MAP-049. |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-MAP-023 — Publish phiên bản sơ đồ

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Publish phiên bản sơ đồ (Publish Version) |
| Mô tả | Chuyển `DRAFT → PUBLISHED`: chạy validate đầy đủ, tính `checksum` (SHA-256 của JSON chuẩn hóa), đóng băng (trigger chặn UPDATE/DELETE), ghi outbox `venue.seat_map_version.published`. |
| Mục đích | Tạo bố cục bất biến để gắn suất diễn (INV-008). |
| Actor | Venue Manager, Organizer |
| Điều kiện trước | Draft, `revision` khớp, validate 0 lỗi |
| Điều kiện sau | Version `PUBLISHED`, `published_at/by`, `checksum`; `seat_maps.latest_published_version_id` cập nhật |
| Input | `versionId`, `baseRevision`, `notes` |
| Output | Version đã publish, `checksum` |
| Business Rules | BR-MAP-001, BR-MAP-018, BR-MAP-019, BR-MAP-022 |
| Main Flow | 1. SCR-MAP-004 → 2. API-MAP-010 → 3. Transaction: `SELECT … FOR UPDATE` version → validate → update status → outbox → audit → 4. 200 |
| Alternative Flow | A1. Có cảnh báo (không lỗi) → yêu cầu `acknowledgeWarnings=true` |
| Exception Flow | Có lỗi → 422 `MAP_VALIDATION_FAILED` (kèm báo cáo); đã publish → 409 `MAP_VERSION_IMMUTABLE`; revision lệch → 409 `MAP_REVISION_CONFLICT` |
| Validation | Toàn bộ quy tắc ở [validations.md §4](validations.md#4-quy-tắc-chặn-publish) |
| Permissions | PERM-MAP-005 |
| Màn hình liên quan | SCR-MAP-004 |
| API dự kiến | API-MAP-010 |
| Dependencies | Outbox ([ADR-007](../../18-decisions/ADR-007-transactional-outbox-event-log.md)); MOD-02 nhận event |
| Priority | Phase 1 |
| Acceptance Criteria | AC-MAP-023 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-MAP-024 — Cung cấp dữ liệu sơ đồ cho suất diễn

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Cung cấp dữ liệu sơ đồ cho suất diễn (Layout Read Model) |
| Mô tả | (a) Port nội bộ cho MOD-02 kiểm tra version `PUBLISHED` khi gắn performance và cho MOD-04 đọc danh sách ghế để sinh `performance_seats`; (b) API công khai trả hình học sơ đồ của performance đang mở (khách xem, trạng thái ghế lấy riêng từ MOD-04). Payload nén, cache bất biến theo `checksum`. |
| Mục đích | Một nguồn hình học duy nhất cho bán vé, thuật toán và render. |
| Actor | System (MOD-02, MOD-04, MOD-06/07/15/17), Guest, Customer |
| Điều kiện trước | Version `PUBLISHED`; với API công khai: event `PUBLISHED`, performance chưa `CANCELLED` |
| Điều kiện sau | Không đổi dữ liệu |
| Input | `performanceId` (công khai) hoặc `versionId` (nội bộ) |
| Output | `{versionId, checksum, bounds, sections[], rows[], seats[] (dạng cột nén), elements[]}` |
| Business Rules | BR-MAP-001, BR-MAP-003 |
| Main Flow | 1. Client gọi API-MAP-016 → 2. Tra performance → version → 3. Trả từ cache (key = checksum) hoặc dựng từ DB → 4. `ETag = checksum`, `Cache-Control: public, max-age=60`; client cache bất biến theo `checksum` (IndexedDB) |
| Alternative Flow | A1. `If-None-Match` khớp → 304. A2. Nội bộ: API-MAP-019 (in-process) |
| Exception Flow | Performance không công khai → 404 `MAP_PERFORMANCE_NOT_FOUND`; version không PUBLISHED (lỗi dữ liệu) → 500 + cảnh báo vận hành |
| Validation | `performanceId` UUID |
| Permissions | PERM-MAP-009 (công khai), nội bộ không qua RBAC (in-process) |
| Màn hình liên quan | SCR-MAP-009 |
| API dự kiến | API-MAP-016, API-MAP-019 |
| Dependencies | [MOD-02 EVT](../02-event-management/README.md), [MOD-04 BKG](../04-booking-engine/README.md) |
| Priority | Phase 1 |
| Acceptance Criteria | AC-MAP-024, AC-MAP-044 |
| Mở rộng (đặc tả v2) | Payload công khai (API-MAP-016) bổ sung cột `priceZone`, `categoryCode`, `viewRestriction`, `distanceToStage`, `viewAngleDeg`, `companionGroup`, `isAccessibleArea`; phần tử `ENTRANCE` kèm `gateCode`; `categoryPalette`. **Không** trả `default_status`/`reserved_for` (trạng thái thực tế lấy từ MOD-04). Port `listSeats` (API-MAP-019) trả thêm `defaultStatus`, `maintenanceReason`, `reservedFor`, `priceZone` cho MOD-04 khởi tạo `performance_seats` (BR-MAP-031). |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-MAP-025 — Thay đổi bố cục khi đang bán

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Thay đổi bố cục khi đang bán (Layout Change for On-sale Performance) |
| Mô tả | Khi performance đang `ON_SALE`/`SALES_PAUSED` cần bố cục khác: tạo draft mới từ version đang dùng → publish → chạy **đánh giá tác động** (diff theo `seat_key` × trạng thái `performance_seats`). Nếu chỉ ảnh hưởng ghế `AVAILABLE`/`BLOCKED`/`MAINTENANCE`/`RESERVED` → `REBIND_ALLOWED`. Nếu ảnh hưởng ghế `HELD`/`PAYMENT_PENDING`/`SOLD`/`RECOVERY_HOLD` → `RECOVERY_REQUIRED`, **không gắn lại trực tiếp**, tạo sự cố cho MOD-12. Mọi trường hợp đều phải qua yêu cầu thay đổi có phê duyệt (mục Mở rộng). |
| Mục đích | Đổi bố cục không phá vé đã bán (INV-008, INV-011). |
| Actor | Venue Manager, Organizer (tạo); Operator (tạo khi sự cố hiện trường) |
| Điều kiện trước | Version mới `PUBLISHED` cùng seat map; performance đang dùng version cũ |
| Điều kiện sau | Báo cáo tác động lưu (audit); hoặc được phép rebind, hoặc có incident `REPORTED` ở MOD-12 |
| Input | `newVersionId`, `performanceId`, `reason` |
| Output | `{removedSeatKeys, movedSeatKeys, affected: {<8 trạng thái>: số ghế}, decision: REBIND_ALLOWED / RECOVERY_REQUIRED}` |
| Business Rules | BR-MAP-001, BR-MAP-003, BR-MAP-012, BR-MAP-013, BR-MAP-022 |
| Main Flow | 1. SCR-MAP-010 → 2. API-MAP-018 → 3. Diff (API-MAP-015 logic) → 4. Lấy trạng thái ghế bị ảnh hưởng từ MOD-04 → 5. Quyết định → 6. Audit + event nội bộ `venue.seat_map_version.impact_assessed` |
| Alternative Flow | A1. `decision=RECOVERY_REQUIRED` và `createIncident=true` → gọi port MOD-12 tạo incident (MOD-12 sở hữu) |
| Exception Flow | Version khác seat map → 422 `MAP_VERSION_MISMATCH`; performance đã `COMPLETED`/`CANCELLED` → 409 `MAP_PERFORMANCE_NOT_ACTIVE` |
| Validation | `reason` 10–500 ký tự |
| Permissions | PERM-MAP-011 |
| Màn hình liên quan | SCR-MAP-010 |
| API dự kiến | API-MAP-018 |
| Dependencies | [MOD-02](../02-event-management/README.md), [MOD-04](../04-booking-engine/README.md), [MOD-12](../12-adaptive-recovery/README.md) |
| Priority | Phase 2 (đánh giá tác động) · Phase 4 (luồng phục hồi MOD-12, WF21) |
| Acceptance Criteria | AC-MAP-025, AC-MAP-049 |
| Mở rộng (đặc tả v2) | **Yêu cầu thay đổi có phê duyệt** (bao phủ 3.4 "Phát hiện thay đổi ảnh hưởng tới vé đã bán" và V.4 "Phê duyệt thay đổi sơ đồ đã mở bán"): version mới của seat map đang được performance `ON_SALE`/`SALES_PAUSED`/`SALES_CLOSED` dùng → API-MAP-025 tạo `seat_map_change_requests` (`PENDING_APPROVAL`) kèm kết quả đánh giá tác động, tạo approval request ở engine phê duyệt của MOD-01 (`subject_type=SEAT_MAP_CHANGE`), phát `venue.seat_map_version.change_requested` để MOD-12 phân tích tác động và lập phương án khi `RECOVERY_REQUIRED`. MAP phản ứng `identity.approval.approved` → `APPROVED`; `identity.approval.rejected` → `REJECTED`. MOD-02 chỉ gắn lại version khi yêu cầu `APPROVED` (và, nếu `RECOVERY_REQUIRED`, phương án MOD-12 đã thực thi) rồi gọi port xác nhận → `APPLIED`. Luồng liên module: WF21 (WF-GEN-021). BR-MAP-038. API-MAP-025..027. SCR-MAP-016. PERM-MAP-015, PERM-MAP-016. AC-MAP-049. US-MAP-047. |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-MAP-026 — Khởi tạo sơ đồ: trống, từ mẫu, nhân bản; kích thước bản vẽ

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Khởi tạo sơ đồ (Seat Map Creation, Templates & Duplication) |
| Đặc tả v2 | 3.1 Tạo sơ đồ mới, Sử dụng sơ đồ mẫu, Thiết lập kích thước bản vẽ; 3.5 Nhân bản sơ đồ |
| Mô tả | Tạo `seat_maps` mới cho một venue theo 3 nguồn: `BLANK` (canvas trống, nhập `canvasWidth/Height`, đơn vị cm), `TEMPLATE` (sao chép một version `PUBLISHED` của sơ đồ được đánh dấu mẫu trong tổ chức, hoặc mẫu mẫu của nền tảng phát hành kèm ứng dụng dạng JSON v1 — nhà hát 500 ghế, rạp chiếu 8×12, sân vận động 4 khán đài, hội trường hội nghị), `DUPLICATE` (sao chép một version bất kỳ của sơ đồ khác cùng tổ chức, có thể sang venue khác). Kết quả luôn là sơ đồ mới với `v1 DRAFT`, id và `seat_key`/`section_key` **mới**, ghi `source_seat_map_id`, `source_version_id`. Kích thước bản vẽ đổi được sau khi tạo bằng lệnh `canvas.update`. Đánh dấu/bỏ đánh dấu sơ đồ là mẫu bằng API-MAP-022. |
| Mục đích | Không phải vẽ lại bố cục đã có; tái dùng bố cục chuẩn cho nhiều địa điểm cùng dạng (chuỗi rạp chiếu, hội trường). |
| Actor | Venue Manager, Organizer |
| Điều kiện trước | PERM-MAP-001 trong scope venue; nguồn (TEMPLATE/DUPLICATE) thuộc cùng tổ chức hoặc là mẫu nền tảng; version nguồn có tổng ghế ≤ giới hạn hiện hành |
| Điều kiện sau | Sơ đồ mới + `v1 DRAFT`, `revision=0`; audit `seat_map.created` (kèm nguồn) |
| Input | `name`, `description`, `canvasWidth`, `canvasHeight` (BLANK); `source: { type, seatMapId?, versionId?, sampleCode? }` |
| Output | `seatMapId`, `draftVersionId`, số section/hàng/ghế đã sao chép |
| Business Rules | BR-MAP-002, BR-MAP-005, BR-MAP-012, BR-MAP-021, BR-MAP-022, BR-MAP-026 |
| Main Flow | 1. SCR-MAP-012 chọn nguồn (Trống / Mẫu / Nhân bản) → 2. Chọn mẫu từ thư viện (API-MAP-021) hoặc sơ đồ nguồn → 3. Nhập tên, kiểm tra kích thước → 4. API-MAP-001 → 5. Server sao chép `INSERT … SELECT` trong 1 transaction, cấp `seat_key` mới → 6. Mở editor |
| Alternative Flow | A1. BLANK → chỉ tạo canvas trống. A2. Đổi kích thước bản vẽ trong editor: lệnh `canvas.update` (API-MAP-006). A3. Đánh dấu sơ đồ là mẫu: API-MAP-022 `isTemplate=true` (yêu cầu có ≥ 1 version PUBLISHED) |
| Exception Flow | Nguồn khác tổ chức → 404 `MAP_SEAT_MAP_NOT_FOUND`; mẫu chưa có version PUBLISHED → 409 `MAP_INVALID_STATE`; mẫu nền tảng không tồn tại → 404 `MAP_TEMPLATE_NOT_FOUND`; thu nhỏ canvas làm đối tượng nằm ngoài → 422 `MAP_OUT_OF_BOUNDS` (trả danh sách id); tên trùng → 409 `MAP_NAME_DUPLICATE` |
| Validation | `name` 1–100, duy nhất trong venue; canvas 1..`seat_map.max_canvas_units`; `source.type` ∈ {BLANK, TEMPLATE, DUPLICATE} |
| Permissions | PERM-MAP-001 (tạo), PERM-MAP-003 (`canvas.update`), PERM-MAP-013 (đánh dấu mẫu) |
| Màn hình liên quan | SCR-MAP-012, SCR-MAP-001, SCR-MAP-002 |
| API dự kiến | API-MAP-001 (mở rộng `source`), API-MAP-006 (`canvas.update`), API-MAP-021, API-MAP-022 |
| Dependencies | [MOD-02 EVT](../02-event-management/README.md) (venue thuộc tổ chức) |
| Priority | Phase 1 |
| Acceptance Criteria | AC-MAP-031, AC-MAP-032 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-MAP-027 — Khu vực theo hình dạng (chữ nhật, tròn, vòng cung)

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Khu vực theo hình dạng (Shaped Sections) |
| Đặc tả v2 | 3.1 Tạo khu vực hình chữ nhật, hình tròn, hình vòng cung (đa giác: FEAT-MAP-002) |
| Mô tả | Section có `shape` ∈ {`RECT`, `CIRCLE`, `ARC`, `POLYGON`} với `shape_params` là nguồn sự thật: RECT `{x, y, width, height, rotation}`; CIRCLE `{cx, cy, r}`; ARC (hình quạt vành khăn) `{cx, cy, rInner, rOuter, startAngleDeg, endAngleDeg}`. Server sinh `polygon` xấp xỉ (tối đa 64 đỉnh, [algorithms.md §11](algorithms.md#11-hình-khu-vực-tham-số-chữ-nhật-tròn-vòng-cung)) dùng cho va chạm, point-in-polygon, render ở LOD xa. Section ARC đề xuất sẵn tham số cho hàng cung (FEAT-MAP-006) cùng tâm. |
| Mục đích | Vẽ nhanh khán đài sân vận động (vòng cung), khu tròn quanh sân khấu giữa, khu chữ nhật rạp chiếu mà không phải đặt từng đỉnh. |
| Actor | Venue Manager, Organizer |
| Điều kiện trước | Draft; PERM-MAP-003 |
| Điều kiện sau | Section có `shape`, `shape_params`, `polygon` dẫn xuất; revision +1 |
| Input | `shape`, `shape_params`, `code`, `name`, `kind`, `category` |
| Output | `sectionId`, `polygon` dẫn xuất |
| Business Rules | BR-MAP-006, BR-MAP-007, BR-MAP-021, BR-MAP-027 |
| Main Flow | 1. Chọn công cụ Rect/Circle/Arc trên toolbar → 2. Kéo trên canvas (hoặc nhập số ở panel) → 3. Lệnh `section.create` có `shape` (API-MAP-006) → 4. Server kiểm tra tham số, sinh polygon, kiểm tra biên → 5. Lưu |
| Alternative Flow | A1. Resize/rotate section có shape → cập nhật `shape_params`, polygon sinh lại. A2. Chuyển section sang `POLYGON` để chỉnh từng đỉnh (một chiều, không chuyển ngược). A3. Sinh hàng cung trong section ARC với tâm/bán kính gợi ý (SCR-MAP-003) |
| Exception Flow | `r ≤ 0`, `rInner ≥ rOuter`, span ∉ (0, 360] → 422 `MAP_INVALID_GEOMETRY`; polygon dẫn xuất ra ngoài canvas → 422 `MAP_OUT_OF_BOUNDS` |
| Validation | Xem [validations.md §2](validations.md#2-trường-dữ-liệu) (`shape`, `shapeParams`) |
| Permissions | PERM-MAP-003 |
| Màn hình liên quan | SCR-MAP-002 |
| API dự kiến | API-MAP-006 |
| Dependencies | Không |
| Priority | Phase 1 |
| Acceptance Criteria | AC-MAP-033 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-MAP-028 — Cổng ra vào

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Cổng ra vào (Entrances / Gates) |
| Đặc tả v2 | 3.1 Tạo cổng ra vào |
| Mô tả | Phần tử `map_elements` loại `ENTRANCE` (điểm hoặc đoạn trên biên) kèm `gate_code` tham chiếu `venue_gates.code` của venue (MOD-02). Section có thể khai báo `preferred_gate_code`. Dùng để hiển thị lối vào cho khách, tính khoảng cách cổng → khu (MOD-18 gợi ý), và gợi ý phân công cổng check-in (MOD-09 sinh `gates` theo suất diễn từ `venue_gates`). |
| Mục đích | Khách biết vào cổng nào; nhân viên hướng dẫn đúng lối; dữ liệu đầu vào cho gợi ý ghế gần cổng. |
| Actor | Venue Manager, Organizer |
| Điều kiện trước | Draft; PERM-MAP-003; venue có `venue_gates` (khuyến nghị) |
| Điều kiện sau | Phần tử ENTRANCE lưu; revision +1 |
| Input | `geometry` (điểm/đoạn), `label`, `gateCode` |
| Output | `elementId` |
| Business Rules | BR-MAP-006, BR-MAP-021, BR-MAP-028 |
| Main Flow | 1. Công cụ Entrance → 2. Đặt trên canvas → 3. Chọn `gateCode` từ danh sách cổng của venue (đọc qua port MOD-02) → 4. Lệnh `element.create` (API-MAP-006) |
| Alternative Flow | A1. Venue chưa khai báo cổng → lưu ENTRANCE không `gateCode`, validate cảnh báo `GATE_CODE_UNKNOWN`. A2. Gán `preferredGateCode` cho section qua `section.update` |
| Exception Flow | `gateCode` không thuộc venue → 422 `MAP_GATE_NOT_FOUND`; port MOD-02 lỗi → lưu không kiểm tra, đánh dấu cần kiểm tra lại khi validate |
| Validation | `gateCode` `^[A-Z0-9-]{1,20}$`; sơ đồ không có ENTRANCE → cảnh báo `ENTRANCE_MISSING` |
| Permissions | PERM-MAP-003 |
| Màn hình liên quan | SCR-MAP-002 |
| API dự kiến | API-MAP-006 |
| Dependencies | [MOD-02 EVT](../02-event-management/README.md) (`venue_gates`), [MOD-09 TKT](../09-ticket-checkin/README.md), [MOD-18 REC](../18-explainable-recommendation/README.md) |
| Priority | Phase 1 |
| Acceptance Criteria | AC-MAP-034 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-MAP-029 — Group/Ungroup và căn chỉnh đối tượng

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Nhóm và căn chỉnh (Group/Ungroup, Align & Distribute) |
| Đặc tả v2 | 3.2 Group/Ungroup, Căn chỉnh đối tượng |
| Mô tả | Group: gán chung `group_key` cho tập section/element đã chọn (nhóm phẳng, không lồng) để chọn/di chuyển/xoay/khóa như một khối; Ungroup xóa `group_key`. Căn chỉnh: `align` (trái/giữa/phải/trên/giữa dọc/dưới theo hộp bao của tập chọn hoặc của đối tượng neo) và `distribute` (chia đều khoảng cách ngang/dọc) — tính tịnh tiến ở client, gửi một lệnh composite `move` để server áp dụng tất định. |
| Mục đích | Dựng khán đài đối xứng, thẳng hàng nhanh; thao tác khối lớn như một đơn vị. |
| Actor | Venue Manager, Organizer |
| Điều kiện trước | Draft; ≥ 2 đối tượng được chọn; không đối tượng nào bị khóa |
| Điều kiện sau | `group_key` cập nhật hoặc vị trí mới; một lệnh vào undo stack; revision +1 |
| Input | `ids[]`, `op` ∈ {`group`, `ungroup`, `align`, `distribute`}, `mode` (LEFT…BOTTOM, HORIZONTAL/VERTICAL), `anchorId?` |
| Output | `groupKey` hoặc danh sách dịch chuyển |
| Business Rules | BR-MAP-016, BR-MAP-017, BR-MAP-029 |
| Main Flow | 1. Multi-select (FEAT-MAP-015) → 2. Ctrl+G / nút Align trên thanh công cụ → 3. Client tính → 4. Lệnh `group`/`move` composite (API-MAP-006) |
| Alternative Flow | A1. Click một phần tử trong nhóm → chọn cả nhóm; Ctrl+click → chọn riêng phần tử. A2. Căn chỉnh theo đối tượng neo (`anchorId`) |
| Exception Flow | Tập chọn chứa đối tượng khóa → 409 `MAP_OBJECT_LOCKED`; nhóm chứa đối tượng khác layer → 422 `MAP_GROUP_INVALID`; vượt `studio.max_batch_ops` → 422 `MAP_BATCH_TOO_LARGE` |
| Validation | Nhóm chỉ gồm section và element (ghế đi theo section); 2..`studio.max_batch_ops` đối tượng |
| Permissions | PERM-MAP-003 |
| Màn hình liên quan | SCR-MAP-002, SCR-MAP-013 |
| API dự kiến | API-MAP-006 |
| Dependencies | Không |
| Priority | Phase 1 |
| Acceptance Criteria | AC-MAP-035 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-MAP-030 — Khóa đối tượng và quản lý layer

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Khóa đối tượng và quản lý layer (Lock & Layers) |
| Đặc tả v2 | 3.2 Khóa đối tượng, Quản lý layer |
| Mô tả | Layer (`map_layers`) theo version: tên, thứ tự vẽ `z_order`, `is_locked`, `is_visible_default`; mỗi section/element thuộc đúng một layer (mặc định `Default`), ghế đi theo section. Khóa: `is_locked` trên section/element hoặc khóa cả layer — lệnh ghi lên đối tượng khóa bị từ chối cho tới khi mở khóa. Ẩn/hiện layer là trạng thái client (không tăng revision). Khóa là **công cụ hỗ trợ biên tập**, không phải cơ chế bảo mật. |
| Mục đích | Tránh kéo nhầm sân khấu/khán đài đã căn chỉnh; tách lớp nền (sân khấu, lối đi), lớp khu ghế, lớp chú thích để chỉnh sửa sơ đồ hàng nghìn đối tượng. |
| Actor | Venue Manager, Organizer |
| Điều kiện trước | Draft; PERM-MAP-003 |
| Điều kiện sau | Layer/khóa lưu trong draft, đóng băng cùng version khi publish |
| Input | `layer.create/update/delete/reorder` (`name`, `zOrder`, `isLocked`, `isVisibleDefault`), `setLayer(ids, layerId)`, `lock(ids)`, `unlock(ids)` |
| Output | `layerId`, revision |
| Business Rules | BR-MAP-017, BR-MAP-029 |
| Main Flow | 1. Mở panel Layer (SCR-MAP-013) → 2. Tạo layer, kéo đối tượng vào layer, khóa/ẩn → 3. Lệnh tương ứng (API-MAP-006) |
| Alternative Flow | A1. Xóa layer còn đối tượng → đối tượng chuyển về layer `Default` (UI xác nhận số lượng). A2. Khóa từ menu chuột phải trên canvas |
| Exception Flow | Ghi lên đối tượng khóa (move/rotate/resize/delete/update) → 409 `MAP_OBJECT_LOCKED` (`lockedIds[]`); xóa layer `Default` → 422 `MAP_INVALID_STATE` |
| Validation | Tên layer 1–50, duy nhất trong version; ≤ 20 layer/version |
| Permissions | PERM-MAP-003 |
| Màn hình liên quan | SCR-MAP-013, SCR-MAP-002 |
| API dự kiến | API-MAP-006 |
| Dependencies | Không |
| Priority | Phase 1 |
| Acceptance Criteria | AC-MAP-036 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-MAP-031 — Vùng giá (price zone)

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Vùng giá (Price Zone Mapping) |
| Đặc tả v2 | 3.3 Gán giá theo khu vực |
| Mô tả | MAP lưu **nhãn vùng giá** (`price_zone`) cho section (`map_sections.price_zone`) và ghi đè theo ghế (`map_seats.price_zone_override`), cùng danh mục vùng giá của version (`seat_map_versions.price_zones`: `code`, `name`, `color`). Giá tiền **không** lưu ở MAP: bảng giá của MOD-07 PRC định giá theo (`ticket_tier`, `price_zone`) cho từng suất diễn. Vùng giá cho phép cùng một hạng VIP có hai mức (gần/xa sân khấu) hoặc ghế khuất tầm nhìn có giá riêng. |
| Mục đích | Tách "bố cục chỗ ngồi" khỏi "giá" (bounded context), để một sơ đồ dùng cho nhiều sự kiện với bảng giá khác nhau. |
| Actor | Organizer, Venue Manager |
| Điều kiện trước | Draft; PERM-MAP-003 |
| Điều kiện sau | Mọi ghế bán được có vùng giá hiệu lực = `price_zone_override ?? section.price_zone` |
| Input | `priceZones[]` (danh mục), `setPriceZone(sectionIds\|seatIds, zoneCode)` |
| Output | Số ghế được gán |
| Business Rules | BR-MAP-010, BR-MAP-030 |
| Main Flow | 1. Panel cấu hình ghế (SCR-MAP-014) → tab Vùng giá → 2. Tạo vùng (mặc định tạo sẵn một vùng trùng mã mỗi category) → 3. Tô vùng cho section/ghế → 4. Lệnh `setPriceZone` (API-MAP-006) |
| Alternative Flow | A1. Ghế khuất tầm nhìn → gợi ý tạo vùng giá riêng. A2. Xem trước giá theo vùng khi sơ đồ đã gắn suất diễn (đọc bảng giá MOD-07, chỉ đọc) |
| Exception Flow | Mã vùng không có trong danh mục → 422 `MAP_INVALID_PRICE_ZONE`; ghế bán được không có vùng → lỗi validate `SEAT_WITHOUT_PRICE_ZONE` |
| Validation | `code` `^[A-Z0-9_]{1,20}$`; ≤ 30 vùng/version |
| Permissions | PERM-MAP-003 |
| Màn hình liên quan | SCR-MAP-014 |
| API dự kiến | API-MAP-006, API-MAP-019 (`getPriceZones`) |
| Dependencies | [MOD-07 PRC](../07-dynamic-pricing/README.md) (bảng giá theo hạng × vùng), [MOD-02 EVT](../02-event-management/README.md) |
| Priority | Phase 1 |
| Acceptance Criteria | AC-MAP-037 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-MAP-032 — Trạng thái mặc định của ghế (hỏng/bảo trì, dành riêng, không bán)

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Trạng thái mặc định của ghế (Default Seat Availability) |
| Đặc tả v2 | 3.3 Đánh dấu ghế bị hỏng, Đánh dấu ghế bảo trì, Đánh dấu ghế dành riêng, Cấu hình ghế không được bán |
| Mô tả | Thuộc tính `map_seats.default_status` ∈ {`SELLABLE`, `MAINTENANCE`, `RESERVED`, `NOT_FOR_SALE`} kèm `maintenance_reason` ∈ {`BROKEN`, `MAINTENANCE`} và `reserved_for` (vé mời, nhà tài trợ, nội bộ, kỹ thuật…). Đây là **trạng thái khởi tạo** khi MOD-04 sinh `performance_seats`: `MAINTENANCE` → `MAINTENANCE` (`block_reason=MAINTENANCE`); `RESERVED` → `RESERVED` (`reserved_for`); `NOT_FOR_SALE` → `BLOCKED` (`block_reason=NOT_FOR_SALE`); `SELLABLE` → `AVAILABLE` (domain-model §3.4). Đổi trạng thái ghế của một suất **đang bán** là thao tác của MOD-04, không sửa sơ đồ. |
| Mục đích | Ghế hỏng, ghế để dành cho khách mời/tài trợ, ghế kỹ thuật (bàn điều khiển, camera) không bao giờ lọt vào tồn kho bán công khai. |
| Actor | Venue Manager, Organizer |
| Điều kiện trước | Draft; PERM-MAP-003 |
| Điều kiện sau | Ghế có `default_status`; cột `sellable` (dẫn xuất) = `default_status='SELLABLE'` |
| Input | `seatIds[]`, `defaultStatus`, `maintenanceReason?`, `reservedFor?`, `note?` |
| Output | Số ghế cập nhật |
| Business Rules | BR-MAP-031 |
| Main Flow | 1. Chọn ghế → 2. Panel cấu hình ghế (SCR-MAP-014) → mục Trạng thái mặc định → 3. Lệnh `setDefaultStatus` (API-MAP-006) → 4. Canvas hiển thị biểu tượng (cờ lê, ngôi sao dành riêng, gạch chéo không bán) |
| Alternative Flow | A1. Ghế hỏng phát hiện sau khi đã mở bán → hướng dẫn chuyển sang thao tác chuyển `AVAILABLE → MAINTENANCE` của MOD-04 cho suất đó, cập nhật sơ đồ ở version sau. A2. Thống kê theo loại trong báo cáo validate |
| Exception Flow | `RESERVED` thiếu `reservedFor` → 422 `MAP_INVALID_DEFAULT_STATUS`; `maintenanceReason` khi không phải `MAINTENANCE` → 422 `MAP_INVALID_DEFAULT_STATUS`; ghế `WHEELCHAIR` của nhóm đi kèm bị đặt `NOT_FOR_SALE` một mình → cảnh báo `COMPANION_GROUP_PARTIAL` |
| Validation | `reservedFor` 1–100 ký tự; `note` ≤ 200 |
| Permissions | PERM-MAP-003 |
| Màn hình liên quan | SCR-MAP-014, SCR-MAP-002 |
| API dự kiến | API-MAP-006, API-MAP-019 (`listSeats` trả `defaultStatus`) |
| Dependencies | [MOD-04 BKG](../04-booking-engine/README.md) (khởi tạo `performance_seats`) |
| Priority | Phase 1 |
| Acceptance Criteria | AC-MAP-038 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-MAP-033 — Kiểm tra sức chứa và cấu hình giá

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Kiểm tra sức chứa và cấu hình giá (Capacity & Pricing Readiness) |
| Đặc tả v2 | 3.4 Kiểm tra sức chứa, Kiểm tra cấu hình giá |
| Mô tả | (a) Cấp **sơ đồ** (trong API-MAP-009): tổng sức chứa = ghế + Σ khu đứng; so với `venues.capacity` của MOD-02 nếu có → lỗi `CAPACITY_EXCEEDS_VENUE`; thống kê sức chứa bán được (trừ `MAINTENANCE`/`RESERVED`/`NOT_FOR_SALE`) theo category, vùng giá, section; kiểm tra mỗi ghế bán được có category và vùng giá. (b) Cấp **suất diễn** (API-MAP-023, chỉ đọc): với version gắn vào performance, kiểm tra mọi `category` đã được MOD-02 ánh xạ sang `ticket_tiers`, tổng sức chứa hạng khớp số ghế/khu đứng của category, và mọi cặp (hạng, vùng giá) có giá trong bảng giá MOD-07 → `READY` / `NOT_READY` kèm danh sách thiếu. MOD-02 gọi trước khi mở bán. |
| Mục đích | Không mở bán khi còn ghế không có hạng/giá hoặc sức chứa vượt địa điểm. |
| Actor | Organizer, Venue Manager; System (MOD-02 trước khi mở bán) |
| Điều kiện trước | (a) Draft hoặc version bất kỳ; (b) performance gắn version PUBLISHED |
| Điều kiện sau | Báo cáo; không đổi dữ liệu |
| Input | (a) `versionId`; (b) `performanceId` |
| Output | (a) mục `capacity` trong báo cáo validate; (b) `{ status, checks: [{ code, count, items[] }], capacityByTier[] }` |
| Business Rules | BR-MAP-034, BR-MAP-035 |
| Main Flow | 1. SCR-MAP-004 tab "Sức chứa & giá" → 2. API-MAP-009 (cấp sơ đồ) hoặc chọn suất diễn → API-MAP-023 → 3. MAP đọc ánh xạ hạng (port MOD-02) và bảng giá (port MOD-07) → 4. Hiển thị danh sách thiếu, click → zoom tới ghế |
| Alternative Flow | A1. MOD-02 gọi API-MAP-023 (in-process) khi chuyển suất sang mở bán; `NOT_READY` → MOD-02 từ chối mở bán (MOD-02 thực thi). A2. Venue chưa khai báo sức chứa → chỉ cảnh báo `VENUE_CAPACITY_UNKNOWN` |
| Exception Flow | MOD-02/MOD-07 không phản hồi → 503 `MAP_DEPENDENCY_UNAVAILABLE` (fail-closed: không trả `READY`); performance không tồn tại/ngoài scope → 404 `MAP_PERFORMANCE_NOT_FOUND` |
| Validation | — |
| Permissions | PERM-MAP-002 |
| Màn hình liên quan | SCR-MAP-004 |
| API dự kiến | API-MAP-009, API-MAP-023 |
| Dependencies | [MOD-02 EVT](../02-event-management/README.md) (`venues.capacity`, `ticket_tiers`), [MOD-07 PRC](../07-dynamic-pricing/README.md) (bảng giá); WF05 (WF-GEN-005) |
| Priority | Phase 1 (sức chứa) · Phase 2 (giá, lát cắt bảng giá tĩnh MOD-07) |
| Acceptance Criteria | AC-MAP-039 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-MAP-034 — Khôi phục phiên bản an toàn

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Khôi phục phiên bản cũ trong phạm vi an toàn (Safe Restore) |
| Đặc tả v2 | 3.5 Khôi phục phiên bản cũ trong phạm vi an toàn |
| Mô tả | Khôi phục = tạo **DRAFT mới** (version_no mới) có nội dung của một version cũ (`PUBLISHED` hoặc `ARCHIVED`), giữ `seat_key`, ghi `restored_from_version_id`. Không sửa version cũ, không đổi version đang gắn suất diễn. Trước khi tạo, hiển thị diff giữa version cũ và version PUBLISHED mới nhất cùng danh sách suất diễn đang dùng; nếu sau đó publish bản khôi phục để áp vào suất **đang bán**, bắt buộc qua FEAT-MAP-025 (đánh giá tác động + phê duyệt). |
| Mục đích | Quay lại bố cục đã kiểm chứng sau một thay đổi sai mà không phá vé đã bán (INV-008, INV-011). |
| Actor | Venue Manager, Organizer |
| Điều kiện trước | PERM-MAP-003; seat map chưa có DRAFT (BR-MAP-002); version nguồn thuộc cùng seat map |
| Điều kiện sau | DRAFT mới `restored_from_version_id` = nguồn; audit `seat_map.version_restored` |
| Input | `basedOnVersionId`, `purpose=RESTORE`, `reason` |
| Output | `versionId`, `versionNo`, `diffSummary` so với PUBLISHED mới nhất, `inUseBy[]` |
| Business Rules | BR-MAP-002, BR-MAP-012, BR-MAP-022, BR-MAP-036 |
| Main Flow | 1. SCR-MAP-005 chọn version → "Khôi phục" → 2. UI gọi API-MAP-015 (diff với bản mới nhất) → 3. Xác nhận + lý do → 4. API-MAP-004 `purpose=RESTORE` → 5. Mở editor draft mới |
| Alternative Flow | A1. Version nguồn `ARCHIVED` → cho phép (khôi phục không un-archive). A2. Đã có draft → UI đề nghị mở/xóa draft hiện có |
| Exception Flow | Đã có draft → 409 `MAP_DRAFT_ALREADY_EXISTS`; nguồn khác seat map → 422 `MAP_VERSION_MISMATCH`; nguồn là DRAFT → 409 `MAP_INVALID_STATE` |
| Validation | `reason` 10–500 ký tự |
| Permissions | PERM-MAP-003 |
| Màn hình liên quan | SCR-MAP-005 |
| API dự kiến | API-MAP-004 (mở rộng `purpose`), API-MAP-015 |
| Dependencies | Không (áp dụng cho suất đang bán đi qua FEAT-MAP-025) |
| Priority | Phase 1 |
| Acceptance Criteria | AC-MAP-040 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-MAP-035 — Lịch sử chỉnh sửa

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Lịch sử chỉnh sửa (Edit History) |
| Đặc tả v2 | 3.5 Quản lý lịch sử chỉnh sửa |
| Mô tả | Mỗi lần revision của DRAFT tăng (lệnh API-MAP-006/007/008, khôi phục, import) ghi **một dòng** `seat_map_revisions` trong cùng transaction: `revision`, người thực hiện, thời điểm, danh sách `op` và số đối tượng bị ảnh hưởng, `undo_of_revision` (nếu lệnh là nghịch đảo do undo). Không lưu snapshot toàn bộ. Xem theo version (dòng thời gian revision) và theo seat map (chuỗi version + người publish, từ API-MAP-003). Thao tác quan trọng (publish, archive, import, khôi phục…) vẫn ghi `audit_logs` qua `AuditService` (BR-MAP-022). |
| Mục đích | Biết ai đã đổi gì trên bản nháp nhiều người cùng sửa; hỗ trợ giải trình khi sơ đồ sai. |
| Actor | Venue Manager, Organizer (tổ chức); Operator, Admin, Super Admin (hỗ trợ) |
| Điều kiện trước | PERM-MAP-014 |
| Điều kiện sau | Không đổi dữ liệu |
| Input | `versionId`, `cursor`, `limit`, `actorId?`, `op?` |
| Output | `items: [{ revision, actor, at, ops: [{ op, count }], undoOfRevision }]`, `nextCursor` |
| Business Rules | BR-MAP-037 |
| Main Flow | 1. SCR-MAP-015 → 2. API-MAP-024 → 3. Dòng thời gian; click một revision → highlight đối tượng bị ảnh hưởng (nếu còn tồn tại) |
| Alternative Flow | A1. Lọc theo người sửa hoặc loại lệnh. A2. Version PUBLISHED → xem lịch sử của draft đã sinh ra nó (giữ nguyên sau publish) |
| Exception Flow | Ngoài scope → 404 `MAP_VERSION_NOT_FOUND`; thiếu quyền → 403 `MAP_FORBIDDEN` |
| Validation | `limit` 1–100 |
| Permissions | PERM-MAP-014 |
| Màn hình liên quan | SCR-MAP-015 |
| API dự kiến | API-MAP-024 |
| Dependencies | Không |
| Priority | Phase 1 |
| Acceptance Criteria | AC-MAP-041 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-MAP-036 — Trạng thái ghế thời gian thực và chọn/bỏ chọn ghế

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Trạng thái ghế thời gian thực & chọn ghế (Customer Seat Viewer — realtime) |
| Đặc tả v2 | 3.6 Xem trạng thái ghế thời gian thực, Chọn và bỏ chọn ghế |
| Mô tả | Viewer (SCR-MAP-009) tô ghế theo **8 trạng thái** của `performance_seats` (MOD-04): tải snapshot trạng thái từ MOD-04 rồi áp delta qua WebSocket `seat.status_changed` (MOD-04 phát, có số thứ tự). Bảng màu 8 trạng thái định nghĩa một lần ([ui-ux.md](ui-ux.md#scr-map-009--seat-map-viewer-component)); chế độ **khách** gộp hiển thị thành 4 nhóm (Còn trống · Đang được giữ · Đã bán · Không mở bán) để không lộ lý do nội bộ; chế độ **nội bộ** (Organizer, Venue Manager, Operator, Staff) hiển thị đủ 8. Chọn/bỏ chọn: chỉ ghế `AVAILABLE`, tối đa `order.max_tickets` (MOD-02, mặc định 6), danh sách chọn ở client; nút "Giữ ghế" chuyển danh sách sang API giữ ghế của MOD-04 (MAP không tạo hold). |
| Mục đích | Khách thấy ngay ghế vừa bị người khác giữ, không chọn ghế không khả dụng; giảm lỗi "ghế đã có người giữ" khi bấm giữ. |
| Actor | Guest, Customer; Organizer, Venue Manager, Operator, Staff (chế độ nội bộ, chỉ xem) |
| Điều kiện trước | Performance công khai (PERM-MAP-009); layout đã tải (FEAT-MAP-024) |
| Điều kiện sau | Không đổi dữ liệu MAP; danh sách chọn ở client |
| Input | Snapshot trạng thái (MOD-04), sự kiện WS, thao tác click/tap/bàn phím |
| Output | Canvas cập nhật, danh sách ghế đã chọn (nhãn, hạng, giá tham khảo) |
| Business Rules | BR-MAP-039, BR-MAP-040 |
| Main Flow | 1. Viewer tải layout (API-MAP-016) + snapshot trạng thái (MOD-04) → 2. Subscribe WS phòng của performance → 3. Áp delta theo `seq` → 4. Click ghế `AVAILABLE` → thêm vào danh sách chọn; click lần nữa → bỏ chọn → 5. "Giữ ghế" → MOD-04 tạo hold |
| Alternative Flow | A1. Ghế đang chọn chuyển khác `AVAILABLE` (WS) → tự bỏ chọn + thông báo. A2. Ghế của nhóm đi kèm (xe lăn) → gợi ý chọn cả nhóm. A3. Chế độ danh sách (screen reader): chọn section → hàng → ghế |
| Exception Flow | Mất WS hoặc lệch `seq` → đánh dấu dữ liệu cũ, khóa "Giữ ghế", tải lại snapshot; vượt số ghế tối đa → thông báo, không thêm; MOD-04 lỗi snapshot → hiện layout xám, khóa chọn |
| Validation | Số ghế chọn ≤ `order.max_tickets` |
| Permissions | PERM-MAP-009 (xem); giữ ghế theo quyền MOD-04 |
| Màn hình liên quan | SCR-MAP-009, SCR-MAP-017 |
| API dự kiến | API-MAP-016; API trạng thái ghế và giữ ghế của [MOD-04](../04-booking-engine/README.md); WS `seat.status_changed` |
| Dependencies | [MOD-04 BKG](../04-booking-engine/README.md), [MOD-02 EVT](../02-event-management/README.md) (`order.max_tickets`); WF08 (WF-GEN-008), WF11 (WF-GEN-011) |
| Priority | Phase 2 (cần MOD-04) |
| Acceptance Criteria | AC-MAP-042 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-MAP-037 — Giá từng ghế và lọc theo ngân sách/hạng

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Giá từng ghế, lọc ngân sách và hạng (Price & Filters) |
| Đặc tả v2 | 3.6 Xem giá từng ghế, Lọc ghế theo ngân sách, Lọc ghế theo hạng |
| Mô tả | Viewer ghép layout (mỗi ghế có `categoryCode`, `priceZone`) với bảng giá công khai của suất diễn do MOD-07 cung cấp (giá theo hạng × vùng giá) để hiển thị **giá tham khảo** từng ghế trong tooltip/thẻ ghế. Bộ lọc client: khoảng ngân sách (min–max VND) và tập hạng; ghế không thỏa bị làm mờ (không ẩn — giữ ngữ cảnh), có bộ đếm "N ghế phù hợp". Giá cuối cùng chốt khi MOD-04/MOD-07 tạo hold (khóa giá). |
| Mục đích | Khách tìm ghế trong khả năng chi trả nhanh, không phải click từng ghế. |
| Actor | Guest, Customer |
| Điều kiện trước | Layout đã tải; bảng giá suất diễn có (MOD-07) |
| Điều kiện sau | Không đổi dữ liệu |
| Input | `budgetMin`, `budgetMax`, `categoryCodes[]` |
| Output | Ghế được làm nổi/làm mờ, số ghế phù hợp, giá trên thẻ ghế |
| Business Rules | BR-MAP-042 |
| Main Flow | 1. Viewer tải bảng giá (MOD-07) → 2. Ánh xạ giá theo (hạng, vùng) → 3. Người dùng kéo thanh ngân sách / chọn hạng → 4. Lọc O(n) trên mảng cột, vẽ lại lớp trạng thái |
| Alternative Flow | A1. Kết hợp lọc với trạng thái: tùy chọn "chỉ ghế còn trống". A2. Giá đổi (giá động MOD-07) → làm mới bảng giá, ghi "cập nhật lúc …" |
| Exception Flow | Bảng giá không tải được → ẩn giá, tắt lọc ngân sách, vẫn lọc theo hạng; ghế có hạng/vùng chưa có giá → hiển thị "Chưa có giá", không cho vào danh sách chọn |
| Validation | `budgetMin ≤ budgetMax`, ≥ 0 |
| Permissions | PERM-MAP-009 |
| Màn hình liên quan | SCR-MAP-017, SCR-MAP-009 |
| API dự kiến | API-MAP-016; API bảng giá công khai của [MOD-07](../07-dynamic-pricing/README.md) |
| Dependencies | [MOD-07 PRC](../07-dynamic-pricing/README.md) |
| Priority | Phase 2 (bảng giá tĩnh) · Phase 4 (giá động MOD-07) |
| Acceptance Criteria | AC-MAP-043 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-MAP-038 — Tìm ghế theo mã, khoảng cách tới sân khấu, góc nhìn ước tính

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Tìm ghế, khoảng cách và góc nhìn (Seat Search & View Info) |
| Đặc tả v2 | 3.6 Tìm ghế theo mã, Xem khoảng cách tới sân khấu, Xem thông tin góc nhìn ước tính |
| Mô tả | Tìm ghế theo `display_label` (vd `B-12`, `VIP-A-5`) hoặc theo section/hàng: chỉ mục HashMap nhãn → ghế dựng ở client, khớp chính xác trước rồi tiền tố; kết quả zoom tới ghế và nhấp nháy. Khoảng cách tới sân khấu `distance_to_stage` (mét, khoảng cách Euclid tâm ghế → điểm gần nhất của polygon STAGE primary) và góc nhìn ước tính `view_angle_deg` (độ lệch giữa hướng ghế → tâm sân khấu và trục chính của sân khấu) được **tính khi validate, đóng băng khi publish** ([algorithms.md §12](algorithms.md#12-khoảng-cách-tới-sân-khấu-và-góc-nhìn-ước-tính)); hiển thị trên thẻ ghế cùng `view_restriction`. Là ước lượng hình học 2D, không cam kết tầm nhìn thực tế. |
| Mục đích | Khách đã biết mã ghế (vé mời, ghế yêu thích) tìm ngay; so sánh ghế theo vị trí; MOD-18 dùng cùng số liệu để giải thích gợi ý. |
| Actor | Guest, Customer, Staff |
| Điều kiện trước | Layout đã tải; có STAGE primary (để có khoảng cách/góc) |
| Điều kiện sau | Không đổi dữ liệu |
| Input | Chuỗi tìm kiếm; ghế được chọn/hover |
| Output | Danh sách khớp; thẻ ghế: nhãn, hạng, giá tham khảo, khoảng cách (m), góc nhìn (°), hạn chế tầm nhìn |
| Business Rules | BR-MAP-041 |
| Main Flow | 1. Gõ mã ghế ở ô tìm (SCR-MAP-017) → 2. Gợi ý khớp → 3. Chọn → zoom + highlight → 4. Thẻ ghế hiện khoảng cách, góc nhìn |
| Alternative Flow | A1. Nhập số ghế không kèm hàng (vd "12") → liệt kê mọi ghế số 12 theo section/hàng. A2. Staff dùng tìm ghế để hướng dẫn khách tại chỗ |
| Exception Flow | Không khớp → "Không tìm thấy ghế" + gợi ý gần đúng; sơ đồ không có STAGE primary → ẩn khoảng cách/góc (giá trị null) |
| Validation | Chuỗi tìm 1–24 ký tự, chuẩn hóa hoa/thường, bỏ khoảng trắng |
| Permissions | PERM-MAP-009 |
| Màn hình liên quan | SCR-MAP-017, SCR-MAP-009 |
| API dự kiến | API-MAP-016 (cột `displayLabel`, `distanceToStage`, `viewAngleDeg`) |
| Dependencies | [MOD-18 REC](../18-explainable-recommendation/README.md) (dùng cùng thuộc tính) |
| Priority | Phase 1 (tính khi publish) · Phase 2 (hiển thị cho khách) |
| Acceptance Criteria | AC-MAP-044 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-MAP-039 — Hiển thị ghế được đề xuất

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Hiển thị ghế được đề xuất (Recommended Seats Overlay) |
| Đặc tả v2 | 3.6 Hiển thị ghế được đề xuất |
| Mô tả | Viewer nhận danh sách `seatKey` (một hoặc nhiều phương án) do MOD-06 SSA (phương án ghế) / MOD-18 REC (lời giải thích) trả về và vẽ lớp **đề xuất** (viền nổi, số thứ tự phương án), chỉ cho ghế còn `AVAILABLE` theo trạng thái mới nhất; click phương án → chọn sẵn các ghế đó (FEAT-MAP-036) để khách bấm "Giữ ghế". MAP không tính đề xuất và không tự giữ ghế. |
| Mục đích | Kết nối trực quan gợi ý thông minh với sơ đồ, khách xác nhận bằng mắt trước khi giữ. |
| Actor | Customer, Guest |
| Điều kiện trước | Layout đã tải; panel gợi ý của MOD-06/MOD-18 trả kết quả |
| Điều kiện sau | Không đổi dữ liệu |
| Input | `options: [{ optionId, seatKeys[], label }]` |
| Output | Lớp đề xuất trên canvas; tự zoom vừa khung phương án |
| Business Rules | BR-MAP-043 |
| Main Flow | 1. Panel gợi ý (SCR-SSA-001 / SCR-REC-001) trả phương án → 2. Viewer nhận `highlightSeatKeys` → 3. Vẽ lớp đề xuất → 4. Chọn phương án → điền danh sách chọn |
| Alternative Flow | A1. Nhiều phương án → màu/số thứ tự khác nhau, legend. A2. Ghế đề xuất bị người khác giữ (WS) → phương án gắn nhãn "không còn đủ ghế", đề nghị làm mới gợi ý |
| Exception Flow | Danh sách chứa `seatKey` không thuộc layout → bỏ qua, ghi log client; MOD-06/18 lỗi → không có lớp đề xuất, viewer vẫn dùng được |
| Validation | ≤ 5 phương án × `order.max_tickets` ghế |
| Permissions | PERM-MAP-009 |
| Màn hình liên quan | SCR-MAP-009 |
| API dự kiến | Không có API MAP mới — nhận dữ liệu từ API của [MOD-06](../06-smart-seat-allocation/README.md) / [MOD-18](../18-explainable-recommendation/README.md) |
| Dependencies | [MOD-06 SSA](../06-smart-seat-allocation/README.md), [MOD-18 REC](../18-explainable-recommendation/README.md); WF09 (WF-GEN-009) |
| Priority | Phase 3 (cần MOD-06/MOD-18) |
| Acceptance Criteria | AC-MAP-045 |
| Implementation Status | ⬜ Not Started (Planned) |

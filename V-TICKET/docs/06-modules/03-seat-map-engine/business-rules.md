# Business Rules — MOD-03 Seat Map Engine (MAP)

> Trạng thái: Tài liệu dự kiến (Planned) — chưa triển khai. Module: [README](README.md).
> Phân loại theo [business-invariants.md §1](../../03-business-analysis/business-invariants.md): **Business Rule**, **Invariant ref** (tham chiếu INV, không định nghĩa lại), **Technical Constraint**, **Configurable Policy**.

## 1. Tổng hợp

| BR | Tên ngắn | Loại | Enforcement |
|---|---|---|---|
| BR-MAP-001 | Version PUBLISHED bất biến | Invariant ref (INV-008) | DB trigger + Domain |
| BR-MAP-002 | Tối đa một DRAFT mỗi sơ đồ | Business Rule | DB partial unique + Domain |
| BR-MAP-003 | Suất diễn chỉ gắn version PUBLISHED | Business Rule | Domain (port MAP) + MOD-02 |
| BR-MAP-004 | Danh tính ghế duy nhất trong version | Business Rule | DB unique |
| BR-MAP-005 | Giới hạn số ghế mỗi version | Configurable Policy | Domain |
| BR-MAP-006 | Không va chạm hình học | Business Rule | Domain (validate) |
| BR-MAP-007 | Ghế thuộc đúng một section và một hàng | Business Rule | DB FK + Domain |
| BR-MAP-008 | Sức chứa khu đứng | Configurable Policy | Domain + DB check |
| BR-MAP-009 | Chỗ xe lăn cần ghế đi kèm | Configurable Policy | Domain (validate) |
| BR-MAP-010 | Category là nhãn khu, không phải giá | Business Rule | Domain |
| BR-MAP-011 | Quy tắc nhãn hàng/ghế | Business Rule | Domain + DB unique |
| BR-MAP-012 | `seat_key` ổn định qua các version | Technical Constraint | Domain |
| BR-MAP-013 | Đổi bố cục khi đang bán | Business Rule | Domain + MOD-12 |
| BR-MAP-014 | Điều kiện archive | Business Rule | Domain |
| BR-MAP-015 | Giới hạn & schema import JSON | Technical Constraint | API + Domain |
| BR-MAP-016 | Giới hạn undo/redo & batch | Technical Constraint | Frontend |
| BR-MAP-017 | Optimistic concurrency trên draft | Technical Constraint | Domain + DB |
| BR-MAP-018 | Publish yêu cầu validate 0 lỗi | Business Rule | Domain |
| BR-MAP-019 | Admin/Super Admin không vượt invariant | Invariant ref (INV-008, role-overview §5) | Authorization + Domain |
| BR-MAP-020 | Heatmap không lộ PII | Business Rule | Application |
| BR-MAP-021 | Biên canvas & đơn vị tọa độ | Technical Constraint | Frontend + Backend |
| BR-MAP-022 | Audit thao tác quan trọng | Business Rule | Application |
| BR-MAP-023 | Copy/Paste chỉ trong cùng tổ chức | Business Rule | Domain |
| BR-MAP-024 | Ràng buộc tham số sinh ghế | Technical Constraint | Frontend + Backend |
| BR-MAP-025 | Ghế khuất tầm nhìn | Business Rule | Domain (validate) |
| BR-MAP-026 | Sơ đồ mẫu và nhân bản | Business Rule | Domain |
| BR-MAP-027 | Hình dạng khu vực tham số | Technical Constraint | Domain |
| BR-MAP-028 | Cổng ra vào gắn cổng của địa điểm | Business Rule | Domain (validate) |
| BR-MAP-029 | Nhóm, khóa, layer | Business Rule | Domain + Frontend |
| BR-MAP-030 | Vùng giá là nhãn, giá thuộc MOD-07 | Business Rule | Domain |
| BR-MAP-031 | Trạng thái mặc định của ghế khi khởi tạo tồn kho | Business Rule | Domain + MOD-04 |
| BR-MAP-032 | Hạn chế tầm nhìn là thuộc tính, không phải trạng thái | Business Rule | Domain |
| BR-MAP-033 | Nhóm ghế đi kèm | Business Rule | Domain (validate) |
| BR-MAP-034 | Kiểm tra sức chứa | Business Rule | Domain (validate) |
| BR-MAP-035 | Sẵn sàng giá theo suất diễn | Business Rule | Domain MAP (tính) + MOD-02 (chặn mở bán) |
| BR-MAP-036 | Khôi phục phiên bản an toàn | Business Rule | Domain |
| BR-MAP-037 | Lịch sử chỉnh sửa theo revision | Technical Constraint | Domain + DB |
| BR-MAP-038 | Thay đổi sơ đồ đã mở bán cần phê duyệt | Business Rule | Domain MAP + engine phê duyệt MOD-01 + MOD-02 + MOD-12 |
| BR-MAP-039 | Hiển thị trạng thái ghế theo đối tượng xem | Business Rule | Frontend + API MOD-04 |
| BR-MAP-040 | Chọn ghế trên viewer | Business Rule | Frontend (MOD-04 kiểm tra lại khi giữ) |
| BR-MAP-041 | Khoảng cách và góc nhìn là ước lượng | Business Rule | Domain (validate/publish) |
| BR-MAP-042 | Giá trên sơ đồ là giá tham khảo | Business Rule | Frontend + MOD-07 |
| BR-MAP-043 | Ghế đề xuất chỉ là lớp hiển thị | Business Rule | Frontend |

## 2. Chi tiết

### BR-MAP-001 — Version PUBLISHED bất biến

| Thuộc tính | Nội dung |
|---|---|
| Loại | Invariant ref — INV-008 |
| Description | Không UPDATE/DELETE `seat_map_versions` `PUBLISHED`/`ARCHIVED` và mọi dòng con (`map_sections/rows/seats/elements`). Ngoại lệ duy nhất: `PUBLISHED → ARCHIVED` (`status`, `archived_at`, `archived_by`). |
| Reason | `performance_seats`, vé, đơn tham chiếu ghế cụ thể |
| Trigger | Mọi lệnh ghi lên version/con |
| Conditions | `status <> 'DRAFT'` |
| Expected result | Từ chối 409 `MAP_VERSION_IMMUTABLE`; ở DB trigger raise exception |
| Exception | Không có |
| Enforcement layer | Domain guard + DB trigger `BEFORE UPDATE OR DELETE` trên 5 bảng |
| Related features | FEAT-MAP-001..018, FEAT-MAP-023 |
| Related TC | TC-MAP-031, TC-MAP-032, TC-MAP-033 |

### BR-MAP-002 — Tối đa một DRAFT mỗi sơ đồ

| Thuộc tính | Nội dung |
|---|---|
| Loại | Business Rule |
| Description | Mỗi `seat_maps` có tối đa 1 version `DRAFT` tại một thời điểm |
| Reason | Tránh nhánh song song khó hợp nhất; `version_no` tuyến tính |
| Trigger | Tạo draft (clone, import, tạo sơ đồ) |
| Conditions | Đã tồn tại draft |
| Expected result | 409 `MAP_DRAFT_ALREADY_EXISTS` kèm `draftVersionId` |
| Exception | Không |
| Enforcement layer | DB `UNIQUE (seat_map_id) WHERE status='DRAFT'` + Domain |
| Related features | FEAT-MAP-019, FEAT-MAP-020 |
| Related TC | TC-MAP-024, TC-MAP-046 |

### BR-MAP-003 — Suất diễn chỉ gắn version PUBLISHED

| Thuộc tính | Nội dung |
|---|---|
| Loại | Business Rule |
| Description | `performances.seat_map_version_id` (MOD-02) chỉ trỏ tới version `PUBLISHED` của seat map thuộc venue của event |
| Reason | Tồn kho bán vé phải dựa trên bố cục bất biến |
| Trigger | MOD-02 tạo/sửa performance |
| Conditions | Version `DRAFT`/`ARCHIVED` hoặc khác venue |
| Expected result | Port API-MAP-019 trả `NOT_BINDABLE`; MOD-02 từ chối |
| Exception | Không |
| Enforcement layer | Domain (MAP port) + MOD-02 |
| Related features | FEAT-MAP-024, FEAT-MAP-025 |
| Related TC | TC-MAP-040 |

### BR-MAP-004 — Danh tính ghế duy nhất trong version

| Thuộc tính | Nội dung |
|---|---|
| Loại | Business Rule |
| Description | Trong một version: `(row_id, seat_number)` duy nhất; `seat_key` duy nhất; `display_label` duy nhất trong section |
| Reason | Vé in nhãn ghế; MOD-04 ánh xạ 1-1 `map_seat` → `performance_seat` |
| Trigger | Sinh/sửa/đánh số/paste/import ghế |
| Conditions | Trùng khóa |
| Expected result | 409 `MAP_SEAT_LABEL_DUPLICATE` kèm danh sách |
| Exception | Không |
| Enforcement layer | DB unique index + Domain (trả danh sách thân thiện) |
| Related features | FEAT-MAP-004, FEAT-MAP-005, FEAT-MAP-016, FEAT-MAP-020 |
| Related TC | TC-MAP-007, TC-MAP-008 |

### BR-MAP-005 — Giới hạn số ghế mỗi version

| Thuộc tính | Nội dung |
|---|---|
| Loại | Configurable Policy — `seat_map.max_seats_per_version` = 50.000 (mục tiêu nghiên cứu, chưa kiểm chứng) |
| Description | Tổng `map_seats` trong một version ≤ giới hạn |
| Reason | Giới hạn tải render/sinh tồn kho đã được lên kế hoạch đo (PoC-03) |
| Trigger | Sinh ghế, paste, import |
| Conditions | `seat_count + new > limit` |
| Expected result | 422 `MAP_SEAT_LIMIT_EXCEEDED` (không ghi gì — all-or-nothing) |
| Exception | Super Admin nâng giới hạn qua PERM-MAP-012 sau khi có kết quả benchmark |
| Enforcement layer | Domain |
| Related features | FEAT-MAP-004, FEAT-MAP-006, FEAT-MAP-016, FEAT-MAP-020 |
| Related TC | TC-MAP-005, TC-MAP-006 |

### BR-MAP-006 — Không va chạm hình học

| Thuộc tính | Nội dung |
|---|---|
| Loại | Business Rule |
| Description | Không có cặp ghế chồng lấn (khoảng cách tâm < `seatWidth` + `seat_map.min_seat_gap`); ghế không chồng `STAGE`/`OBSTACLE`/`AISLE`; section `SEATED` không chồng nhau |
| Reason | Ghế không tồn tại vật lý gây sai sót bán vé, check-in |
| Trigger | Validate (API-MAP-009), publish, sinh ghế (cục bộ), kéo thả (kiểm tra trực tiếp phía client) |
| Conditions | Phát hiện cặp chồng lấn |
| Expected result | Lỗi `SEAT_OVERLAP`, `SEAT_ON_ELEMENT`, `SECTION_OVERLAP` trong báo cáo; chặn publish |
| Exception | Section `STANDING` được phép chồng `AISLE` (fanzone có lối) — cảnh báo |
| Enforcement layer | Domain (validate service) |
| Related features | FEAT-MAP-001, 002, 004, 009, 010, 012, 014, 018 |
| Related TC | TC-MAP-020, TC-MAP-021, TC-MAP-022 |

### BR-MAP-007 — Ghế thuộc đúng một section và một hàng

| Thuộc tính | Nội dung |
|---|---|
| Loại | Business Rule |
| Description | Mỗi `map_seats` có `section_id`, `row_id` không null, cùng version; tâm ghế nằm trong polygon section; section `STANDING` không có hàng/ghế |
| Reason | MOD-06 cần quan hệ hàng để tìm ghế liền kề |
| Trigger | Ghi ghế, sửa polygon section, validate |
| Conditions | Ghế mồ côi hoặc nằm ngoài polygon |
| Expected result | FK chặn ghế mồ côi; validate lỗi `SEAT_OUTSIDE_SECTION` |
| Exception | Không |
| Enforcement layer | DB FK + check + Domain |
| Related features | FEAT-MAP-002, 003, 004 |
| Related TC | TC-MAP-023 |

### BR-MAP-008 — Sức chứa khu đứng

| Thuộc tính | Nội dung |
|---|---|
| Loại | Configurable Policy — `seat_map.max_standing_capacity` = 50.000 |
| Description | Section `STANDING` có `capacity` nguyên 1..giới hạn; `SEATED` có `capacity` null |
| Reason | MOD-04 dùng bộ đếm có điều kiện cho khu đứng (INV-009) |
| Trigger | Tạo/sửa section |
| Conditions | capacity ngoài khoảng |
| Expected result | 422 `MAP_INVALID_CAPACITY` |
| Exception | Không |
| Enforcement layer | Domain + DB `CHECK` |
| Related features | FEAT-MAP-008 |
| Related TC | TC-MAP-013 |

### BR-MAP-009 — Chỗ xe lăn cần ghế đi kèm

| Thuộc tính | Nội dung |
|---|---|
| Loại | Configurable Policy — `seat_map.accessible_companion_required` = true |
| Description | Mỗi ghế `WHEELCHAIR` có ≥ 1 ghế `COMPANION` liền kề cùng hàng (không qua lối đi) |
| Reason | Người dùng xe lăn thường đi kèm người hỗ trợ (persona trong mindmap gốc (đánh số cũ)) |
| Trigger | Validate |
| Conditions | Policy bật, thiếu ghế đi kèm |
| Expected result | Lỗi `ACCESSIBLE_COMPANION_MISSING` (chặn publish); policy tắt → cảnh báo |
| Exception | Policy tắt ở cấp nền tảng |
| Enforcement layer | Domain (validate) |
| Related features | FEAT-MAP-011 |
| Related TC | TC-MAP-015, TC-MAP-016 |

### BR-MAP-010 — Category là nhãn khu, không phải giá

| Thuộc tính | Nội dung |
|---|---|
| Loại | Business Rule |
| Description | MAP lưu `category` (VIP…) cho section/ghế (tô theo từng ghế bằng `category_override`) và bảng màu `category_palette`; không lưu giá (vùng giá: BR-MAP-030). MOD-02 ánh xạ category → `ticket_tiers` của từng sự kiện; mọi ghế bán được phải có category hiệu lực; tối đa 20 category/version |
| Reason | Tách Venue & Layout khỏi Catalog/Pricing (bounded context) |
| Trigger | Tạo section, gán category, validate |
| Conditions | Ghế không có category hiệu lực |
| Expected result | Validate lỗi `SEAT_WITHOUT_CATEGORY` |
| Exception | Không |
| Enforcement layer | Domain |
| Related features | FEAT-MAP-002, FEAT-MAP-007 |
| Related TC | TC-MAP-012 |

### BR-MAP-011 — Quy tắc nhãn hàng/ghế

| Thuộc tính | Nội dung |
|---|---|
| Loại | Business Rule |
| Description | `row_label` duy nhất trong section (1–5 ký tự); `seat_number` 1–10 ký tự `[A-Za-z0-9-]`; mặc định bỏ chữ `I`, `O` khỏi nhãn hàng chữ cái (dễ nhầm với 1, 0) — có thể tắt |
| Reason | Nhãn in trên vé và biển hiệu thực tế |
| Trigger | Tạo hàng, đánh số |
| Conditions | Trùng/sai định dạng |
| Expected result | 409 `MAP_ROW_LABEL_DUPLICATE` / 422 `MAP_INVALID_LABEL` |
| Exception | Không |
| Enforcement layer | Domain + DB unique |
| Related features | FEAT-MAP-003, FEAT-MAP-005 |
| Related TC | TC-MAP-003, TC-MAP-009 |

### BR-MAP-012 — `seat_key` ổn định qua các version

| Thuộc tính | Nội dung |
|---|---|
| Loại | Technical Constraint |
| Description | Clone version giữ nguyên `seat_key`, `section_key`; ghế mới sinh/paste nhận `seat_key` mới; đánh số lại **không** đổi `seat_key` |
| Reason | Diff giữa version và đánh giá tác động lên ghế đã bán dựa trên `seat_key` |
| Trigger | Clone, import (`preserveSeatKeys`), paste, đánh số |
| Conditions | — |
| Expected result | Diff chính xác: `moved`, `relabeled` thay vì `removed+added` |
| Exception | Import sang seat map khác → luôn cấp `seat_key` mới |
| Enforcement layer | Domain |
| Related features | FEAT-MAP-005, 016, 019, 020, 025 |
| Related TC | TC-MAP-010, TC-MAP-026 |

### BR-MAP-013 — Đổi bố cục khi đang bán

| Thuộc tính | Nội dung |
|---|---|
| Loại | Business Rule |
| Description | Performance `ON_SALE`/`SALES_PAUSED`/`SALES_CLOSED` chỉ đổi sang version mới sau đánh giá tác động **và** yêu cầu thay đổi được phê duyệt (BR-MAP-038): ghế `HELD`/`PAYMENT_PENDING`/`SOLD`/`RECOVERY_HOLD` bị xóa/di chuyển/đổi nhãn/đổi category/đổi vùng giá → `RECOVERY_REQUIRED` (đi qua MOD-12); chỉ ghế `AVAILABLE`/`BLOCKED`/`MAINTENANCE`/`RESERVED` bị ảnh hưởng → `REBIND_ALLOWED` (ghế `RESERVED` kèm cảnh báo để Organizer xử lý vé mời chưa phát hành; MOD-02 tạm dừng bán khi rebind, MOD-04 đồng bộ tồn kho) |
| Reason | INV-008, INV-011 — không đổi ghế khách đã mua khi chưa có chấp thuận |
| Trigger | API-MAP-018 |
| Conditions | Có performance đang dùng version cũ |
| Expected result | Báo cáo + quyết định; không tự động rebind |
| Exception | Không |
| Enforcement layer | Domain MAP (tính quyết định) + MOD-02 (kiểm tra quyết định trước rebind) + MOD-12 |
| Related features | FEAT-MAP-025 |
| Related TC | TC-MAP-041, TC-MAP-042, TC-MAP-043, TC-MAP-088 |

### BR-MAP-014 — Điều kiện archive

| Thuộc tính | Nội dung |
|---|---|
| Loại | Business Rule |
| Description | Chỉ archive version `PUBLISHED` không còn performance ở trạng thái chưa kết thúc (`SCHEDULED`, `ON_SALE`, `SALES_PAUSED`, `SALES_CLOSED`, `POSTPONED`) dùng nó |
| Reason | Version archive bị ẩn khỏi danh sách chọn khi tạo performance mới |
| Trigger | API-MAP-011 |
| Conditions | Còn performance active |
| Expected result | 409 `MAP_VERSION_IN_USE` + danh sách performance |
| Exception | Không |
| Enforcement layer | Domain (truy vấn port MOD-02) |
| Related features | FEAT-MAP-019 |
| Related TC | TC-MAP-027, TC-MAP-028 |

### BR-MAP-015 — Giới hạn & schema import JSON

| Thuộc tính | Nội dung |
|---|---|
| Loại | Technical Constraint — `seat_map.import_max_bytes` = 20 MB (đề xuất) |
| Description | File JSON UTF-8, `schemaVersion` ∈ danh sách hỗ trợ (`1.x`), đúng JSON Schema; import luôn tạo draft mới, all-or-nothing |
| Reason | Chống file độc hại/quá lớn; bảo toàn toàn vẹn |
| Trigger | API-MAP-013, paste fragment |
| Conditions | Vi phạm kích thước/schema |
| Expected result | 413 `MAP_IMPORT_TOO_LARGE` / 422 `MAP_IMPORT_SCHEMA_INVALID` / 422 `MAP_IMPORT_UNSUPPORTED_VERSION` |
| Exception | Không |
| Enforcement layer | API gateway (body limit) + Domain |
| Related features | FEAT-MAP-016, FEAT-MAP-020 |
| Related TC | TC-MAP-034, TC-MAP-035, TC-MAP-036 |

### BR-MAP-016 — Giới hạn undo/redo & batch

| Thuộc tính | Nội dung |
|---|---|
| Loại | Technical Constraint — `studio.undo_limit` = 100, `studio.max_batch_ops` = 10.000 |
| Description | Undo stack tối đa 100 lệnh (bỏ lệnh cũ nhất); mất khi tải lại trang; một lệnh batch ≤ 10.000 đối tượng |
| Reason | Giới hạn bộ nhớ trình duyệt và kích thước request |
| Trigger | Thao tác editor |
| Conditions | Vượt giới hạn |
| Expected result | Lệnh cũ nhất bị loại; batch quá lớn → yêu cầu thao tác theo section; server 422 `MAP_BATCH_TOO_LARGE` |
| Exception | Không |
| Enforcement layer | Frontend + Backend (batch) |
| Related features | FEAT-MAP-012, 014, 015, 017 |
| Related TC | TC-MAP-019, TC-MAP-018 |

### BR-MAP-017 — Optimistic concurrency trên draft

| Thuộc tính | Nội dung |
|---|---|
| Loại | Technical Constraint |
| Description | Mỗi lệnh ghi gửi `baseRevision`; server chỉ áp dụng nếu `= seat_map_versions.revision`, sau đó `revision+1` trong cùng transaction |
| Reason | Hai người cùng sửa một draft không ghi đè nhau âm thầm |
| Trigger | Mọi lệnh ghi lên draft, publish |
| Conditions | Revision lệch |
| Expected result | 409 `MAP_REVISION_CONFLICT` kèm `currentRevision` |
| Exception | Không |
| Enforcement layer | Domain + DB `UPDATE … WHERE revision = :base` |
| Related features | Mọi feature ghi draft, FEAT-MAP-023 |
| Related TC | TC-MAP-044, TC-MAP-045 |

### BR-MAP-018 — Publish yêu cầu validate 0 lỗi

| Thuộc tính | Nội dung |
|---|---|
| Loại | Business Rule |
| Description | Publish chạy lại toàn bộ validate trong transaction; mọi lỗi (`severity=ERROR`) chặn; cảnh báo cần `acknowledgeWarnings=true`; version phải có ≥ 1 ghế hoặc khu đứng capacity > 0 |
| Reason | Không bao giờ đóng băng bố cục sai |
| Trigger | API-MAP-010 |
| Conditions | Có lỗi |
| Expected result | 422 `MAP_VALIDATION_FAILED` + báo cáo |
| Exception | Không có cờ bỏ qua cho bất kỳ role nào |
| Enforcement layer | Domain |
| Related features | FEAT-MAP-018, FEAT-MAP-023 |
| Related TC | TC-MAP-029, TC-MAP-030 |

### BR-MAP-019 — Admin/Super Admin không vượt invariant

| Thuộc tính | Nội dung |
|---|---|
| Loại | Invariant ref — INV-008; [role-overview §5](../../05-roles-permissions/role-overview.md) |
| Description | ADMIN, SUPER_ADMIN (kể cả break-glass) không có quyền sửa version PUBLISHED, bỏ qua validate, hay gắn DRAFT vào performance |
| Reason | Toàn vẹn vé–ghế |
| Trigger | Mọi request ghi từ role nền tảng |
| Conditions | — |
| Expected result | 403 (thiếu permission) hoặc 409 (trigger DB nếu đi đường khác) |
| Exception | Không |
| Enforcement layer | Authorization + Domain + DB trigger |
| Related features | FEAT-MAP-023 |
| Related TC | TC-MAP-033 |

### BR-MAP-020 — Heatmap không lộ PII

| Thuộc tính | Nội dung |
|---|---|
| Loại | Business Rule — ngưỡng `seat_map.heatmap_k_anonymity` = 5 (Configurable) |
| Description | Heatmap chỉ chứa số liệu theo ghế/section, không chứa user/order id; Analyst chỉ thấy tổng hợp theo section và ẩn ô có < k giao dịch |
| Reason | Least privilege ([role-overview §3](../../05-roles-permissions/role-overview.md)) |
| Trigger | API-MAP-017, Preview |
| Conditions | — |
| Expected result | Payload chỉ `{seatKey\|sectionKey, value}` |
| Exception | Không |
| Enforcement layer | Application (query) |
| Related features | FEAT-MAP-021, FEAT-MAP-022 |
| Related TC | TC-MAP-038, TC-MAP-039 |

### BR-MAP-021 — Biên canvas & đơn vị tọa độ

| Thuộc tính | Nội dung |
|---|---|
| Loại | Technical Constraint — `seat_map.max_canvas_units` = 20.000 |
| Description | Tọa độ là số thực (đơn vị 1 unit = 1 cm thực tế, đề xuất) trong `[0, width] × [0, height]`, `width,height ≤ 20.000`; làm tròn 2 chữ số thập phân khi lưu |
| Reason | Tọa độ ổn định, checksum tất định, tránh sai số float |
| Trigger | Mọi ghi hình học |
| Conditions | Ngoài biên |
| Expected result | 422 `MAP_OUT_OF_BOUNDS`; editor clamp tại biên |
| Exception | Không |
| Enforcement layer | Frontend + Backend |
| Related features | FEAT-MAP-001, 012, 013 |
| Related TC | TC-MAP-002 |

### BR-MAP-022 — Audit thao tác quan trọng

| Thuộc tính | Nội dung |
|---|---|
| Loại | Business Rule |
| Description | Ghi `audit_logs` qua `AuditService` (kernel) cho: tạo/xóa sơ đồ (kèm nguồn mẫu/nhân bản), đánh dấu mẫu, clone, khôi phục, import, export, publish, archive, xóa draft, đánh giá tác động, tạo/hủy yêu cầu thay đổi và kết quả phê duyệt, đổi policy. Tra cứu/xuất nhật ký thuộc MOD-20 |
| Reason | Truy vết ai đổi bố cục (INV-013 append-only) |
| Trigger | Các API tương ứng |
| Conditions | Thành công hoặc bị từ chối vì quyền |
| Expected result | Audit `action`, `actor`, `versionId`, `checksum`, `reason` |
| Exception | Lệnh chỉnh sửa draft chi tiết không audit từng lệnh (chỉ `revision`, `updated_by`) |
| Enforcement layer | Application (cùng transaction) |
| Related features | FEAT-MAP-019, 020, 023, 025 |
| Related TC | TC-MAP-047 |

### BR-MAP-023 — Copy/Paste chỉ trong cùng tổ chức

| Thuộc tính | Nội dung |
|---|---|
| Loại | Business Rule |
| Description | Fragment mang `organizationId`; chỉ paste vào draft cùng tổ chức; đối tượng dán nhận id và `seat_key` mới |
| Reason | Bố cục là tài sản của tổ chức; tránh trùng `seat_key` |
| Trigger | Lệnh `paste` |
| Conditions | Khác tổ chức |
| Expected result | 403 `MAP_CROSS_ORGANIZATION_PASTE` |
| Exception | Không (muốn chia sẻ → export/import có kiểm soát) |
| Enforcement layer | Domain |
| Related features | FEAT-MAP-016 |
| Related TC | TC-MAP-017 |

### BR-MAP-024 — Ràng buộc tham số sinh ghế

| Thuộc tính | Nội dung |
|---|---|
| Loại | Technical Constraint |
| Description | `seatSpacing ≥ seatWidth > 0`; hàng thẳng 1–500 ghế; hàng cung `radius > 0`, `0 < span ≤ 360°`, ghế/hàng ≥ 1; `rowCount` 1–200 |
| Reason | Tránh sinh ghế chồng nhau ngay từ đầu, giới hạn kích thước request |
| Trigger | API-MAP-007 |
| Conditions | Vi phạm |
| Expected result | 422 `MAP_INVALID_GEOMETRY` |
| Exception | Không |
| Enforcement layer | Frontend (Zod) + Backend |
| Related features | FEAT-MAP-004, FEAT-MAP-006 |
| Related TC | TC-MAP-004, TC-MAP-011 |

### BR-MAP-025 — Ghế khuất tầm nhìn

| Thuộc tính | Nội dung |
|---|---|
| Loại | Business Rule |
| Description | Ghế có đoạn thẳng tâm ghế → tâm STAGE chính cắt `OBSTACLE.blocks_view=true` được gắn `view_restriction=OBSTRUCTED` (nguồn `COMPUTED`, cảnh báo); ghế có tâm trong `RESTRICTED_VIEW_ZONE` → `PARTIAL`. Giá trị `MANUAL` (BR-MAP-032) không bị ghi đè. Organizer quyết định bán/không bán (FEAT-MAP-032); nếu bán, mô tả "khuất tầm nhìn" hiển thị cho khách |
| Reason | Minh bạch với khách |
| Trigger | Validate |
| Conditions | Có STAGE chính và OBSTACLE chặn tầm nhìn |
| Expected result | Thuộc tính dẫn xuất cập nhật trên draft; cảnh báo `SEAT_OBSTRUCTED` |
| Exception | Không có STAGE → không tính, cảnh báo `STAGE_MISSING` |
| Enforcement layer | Domain (validate) |
| Related features | FEAT-MAP-010, FEAT-MAP-018 |
| Related TC | TC-MAP-014, TC-MAP-086 |

### BR-MAP-026 — Sơ đồ mẫu và nhân bản

| Thuộc tính | Nội dung |
|---|---|
| Loại | Business Rule |
| Description | Tạo sơ đồ từ mẫu/nhân bản luôn sinh sơ đồ **mới** với `v1 DRAFT`, id, `seat_key`, `section_key` mới; nguồn phải là version `PUBLISHED` (mẫu) hoặc version bất kỳ cùng tổ chức (nhân bản); mẫu tổ chức chỉ dùng trong tổ chức; mẫu nền tảng là file JSON v1 phát hành kèm ứng dụng, đi qua cùng pipeline import (BR-MAP-015). Sơ đồ chỉ đánh dấu `is_template=true` khi có ≥ 1 version PUBLISHED; version mẫu sau này đổi không ảnh hưởng sơ đồ đã tạo |
| Reason | `seat_key` là danh tính trong phạm vi một seat map (BR-MAP-012); bố cục là tài sản của tổ chức |
| Trigger | API-MAP-001 với `source`, API-MAP-022 |
| Conditions | Nguồn khác tổ chức, nguồn chưa publish (mẫu) |
| Expected result | 404 `MAP_SEAT_MAP_NOT_FOUND` / 409 `MAP_INVALID_STATE`; thành công → audit kèm `source_*` |
| Exception | Không |
| Enforcement layer | Domain |
| Related features | FEAT-MAP-026 |
| Related TC | TC-MAP-065, TC-MAP-066 |

### BR-MAP-027 — Hình dạng khu vực tham số

| Thuộc tính | Nội dung |
|---|---|
| Loại | Technical Constraint |
| Description | Section `RECT`/`CIRCLE`/`ARC` lưu `shape_params` là nguồn sự thật; `polygon` dẫn xuất được sinh lại sau mỗi thay đổi tham số, tối đa 64 đỉnh với sai số dây cung ≤ 1 unit (đề xuất); `CIRCLE r > 0`; `ARC 0 ≤ rInner < rOuter`, `0 < span ≤ 360°`; chuyển sang `POLYGON` là một chiều |
| Reason | Va chạm, point-in-polygon và render LOD xa chỉ làm việc với polygon; tham số giữ để resize/rotate chính xác |
| Trigger | `section.create/update` có `shape` |
| Conditions | Tham số sai hoặc polygon ra ngoài biên |
| Expected result | 422 `MAP_INVALID_GEOMETRY` / `MAP_OUT_OF_BOUNDS` |
| Exception | Không |
| Enforcement layer | Domain (cùng thư viện hình học FE/BE) |
| Related features | FEAT-MAP-027 |
| Related TC | TC-MAP-067, TC-MAP-068 |

### BR-MAP-028 — Cổng ra vào gắn cổng của địa điểm

| Thuộc tính | Nội dung |
|---|---|
| Loại | Business Rule |
| Description | `ENTRANCE.gate_code` (nếu có) phải là `venue_gates.code` của venue của sơ đồ tại thời điểm ghi; validate cảnh báo `ENTRANCE_MISSING` khi không có ENTRANCE và `GATE_CODE_UNKNOWN` khi mã không còn trong venue; không chặn publish |
| Reason | Khách và Staff cần lối vào đúng; MOD-09 sinh cổng check-in từ `venue_gates` |
| Trigger | Lệnh `element.create/update` loại ENTRANCE; validate |
| Conditions | Mã cổng không thuộc venue |
| Expected result | 422 `MAP_GATE_NOT_FOUND` khi ghi; cảnh báo khi validate |
| Exception | Port MOD-02 lỗi khi ghi → lưu, kiểm tra lại ở validate |
| Enforcement layer | Domain (validate) qua port đọc MOD-02 |
| Related features | FEAT-MAP-028 |
| Related TC | TC-MAP-069 |

### BR-MAP-029 — Nhóm, khóa, layer

| Thuộc tính | Nội dung |
|---|---|
| Loại | Business Rule |
| Description | Nhóm phẳng (không lồng), chỉ gồm section/element cùng layer. Lệnh ghi (move/rotate/resize/delete/update/setX) lên đối tượng `is_locked` hoặc thuộc layer `is_locked` bị từ chối **toàn bộ batch**. Mỗi section/element thuộc đúng một layer; layer `Default` không xóa được; xóa layer khác chuyển đối tượng về `Default`; ≤ 20 layer/version. Ẩn/hiện layer chỉ là trạng thái client. Khóa là công cụ biên tập: mọi người có PERM-MAP-003 mở khóa được |
| Reason | Tránh sửa nhầm khi chỉnh sơ đồ lớn; không tạo cảm giác sai về bảo mật |
| Trigger | Lệnh API-MAP-006 |
| Conditions | Đối tượng bị khóa trong batch; nhóm khác layer |
| Expected result | 409 `MAP_OBJECT_LOCKED` (`lockedIds`); 422 `MAP_GROUP_INVALID` |
| Exception | Không |
| Enforcement layer | Domain + Frontend (lọc trước) |
| Related features | FEAT-MAP-029, FEAT-MAP-030 |
| Related TC | TC-MAP-070, TC-MAP-071 |

### BR-MAP-030 — Vùng giá là nhãn, giá thuộc MOD-07

| Thuộc tính | Nội dung |
|---|---|
| Loại | Business Rule |
| Description | MAP chỉ lưu mã vùng giá (danh mục `price_zones` của version, ≤ 30 vùng) và gán cho section/ghế; vùng hiệu lực = `price_zone_override ?? section.price_zone`; mọi ghế bán được phải có vùng hiệu lực; MAP không lưu, không tính tiền. MOD-07 định giá theo (`ticket_tier`, `price_zone`) cho từng suất diễn |
| Reason | Một sơ đồ dùng cho nhiều sự kiện/bảng giá; tách bounded context Venue & Layout khỏi Pricing |
| Trigger | `setPriceZone`, validate |
| Conditions | Mã vùng không có trong danh mục; ghế thiếu vùng |
| Expected result | 422 `MAP_INVALID_PRICE_ZONE`; lỗi validate `SEAT_WITHOUT_PRICE_ZONE` |
| Exception | Không |
| Enforcement layer | Domain |
| Related features | FEAT-MAP-031 |
| Related TC | TC-MAP-072 |

### BR-MAP-031 — Trạng thái mặc định của ghế khi khởi tạo tồn kho

| Thuộc tính | Nội dung |
|---|---|
| Loại | Business Rule |
| Description | `default_status` chỉ quyết định trạng thái **khởi tạo** của `performance_seats` (MOD-04): `SELLABLE`→`AVAILABLE`; `MAINTENANCE`→`MAINTENANCE` (`block_reason=MAINTENANCE`, ghi `maintenance_reason` BROKEN/MAINTENANCE); `RESERVED`→`RESERVED` (`reserved_for` bắt buộc); `NOT_FOR_SALE`→`BLOCKED` (`block_reason=NOT_FOR_SALE`). Sau khởi tạo, mọi đổi trạng thái của suất diễn là thao tác MOD-04 theo domain-model §3.4, không sửa sơ đồ (version PUBLISHED bất biến) |
| Reason | Ghế hỏng/để dành/kỹ thuật không lọt vào bán công khai; tách cấu hình địa điểm khỏi vận hành từng suất |
| Trigger | `setDefaultStatus`; MOD-04 gọi `listSeats` khi khởi tạo tồn kho |
| Conditions | RESERVED thiếu đối tượng; lý do bảo trì sai loại |
| Expected result | 422 `MAP_INVALID_DEFAULT_STATUS`; validate lỗi `RESERVED_WITHOUT_TARGET` (dữ liệu import) |
| Exception | Không |
| Enforcement layer | Domain MAP (dữ liệu) + MOD-04 (ánh xạ khi khởi tạo) |
| Related features | FEAT-MAP-032, FEAT-MAP-024 |
| Related TC | TC-MAP-073, TC-MAP-093 |

### BR-MAP-032 — Hạn chế tầm nhìn là thuộc tính, không phải trạng thái

| Thuộc tính | Nội dung |
|---|---|
| Loại | Business Rule |
| Description | `view_restriction` ∈ {`NONE`, `PARTIAL`, `OBSTRUCTED`} kèm `view_restriction_source` ∈ {`COMPUTED`, `MANUAL`} và `view_note`; validate chỉ cập nhật giá trị `COMPUTED`; ghế có hạn chế tầm nhìn **vẫn bán được** và được MOD-04 khởi tạo `AVAILABLE` (nếu `default_status=SELLABLE`); viewer hiển thị cảnh báo; Organizer có thể đặt vùng giá riêng |
| Reason | Quyết định đặc tả v2 (spec-v2-mapping §3.1): khuất tầm nhìn không phải trạng thái ghế |
| Trigger | Validate; `setViewRestriction` |
| Conditions | — |
| Expected result | Thuộc tính đúng nguồn; không có trạng thái ghế mới |
| Exception | Không |
| Enforcement layer | Domain |
| Related features | FEAT-MAP-010 |
| Related TC | TC-MAP-086 |

### BR-MAP-033 — Nhóm ghế đi kèm

| Thuộc tính | Nội dung |
|---|---|
| Loại | Business Rule |
| Description | Mỗi `companion_group_key` gồm đúng 1 ghế `WHEELCHAIR` và 1–2 ghế `COMPANION`, cùng hàng, liền kề theo `sort_index`, không qua lối đi; ghế trong nhóm cùng category và vùng giá. MOD-04/MOD-06 dùng nhóm để giữ/gợi ý cùng nhau |
| Reason | Người dùng xe lăn luôn đặt được chỗ cạnh người hỗ trợ |
| Trigger | Preset `WHEELCHAIR_BAY`, `setCompanionGroup`, validate |
| Conditions | Nhóm sai cấu trúc, bị tách, khác category/vùng |
| Expected result | Lỗi validate `COMPANION_GROUP_INVALID` (chặn publish); đặt một ghế trong nhóm `NOT_FOR_SALE` → cảnh báo `COMPANION_GROUP_PARTIAL` |
| Exception | Không |
| Enforcement layer | Domain (validate) |
| Related features | FEAT-MAP-011 |
| Related TC | TC-MAP-087, TC-MAP-093 |

### BR-MAP-034 — Kiểm tra sức chứa

| Thuộc tính | Nội dung |
|---|---|
| Loại | Business Rule |
| Description | Sức chứa version = số ghế + Σ `capacity` khu đứng; nếu venue (MOD-02) khai báo sức chứa tối đa thì sức chứa version không được vượt → lỗi `CAPACITY_EXCEEDS_VENUE`; venue chưa khai báo → cảnh báo `VENUE_CAPACITY_UNKNOWN`. Báo cáo kèm sức chứa bán được (trừ `MAINTENANCE`, `RESERVED`, `NOT_FOR_SALE`) theo category, vùng giá, section |
| Reason | Không bán vượt sức chứa an toàn của địa điểm |
| Trigger | Validate, publish |
| Conditions | Vượt sức chứa venue |
| Expected result | Lỗi chặn publish |
| Exception | Không |
| Enforcement layer | Domain (validate) qua port đọc MOD-02 |
| Related features | FEAT-MAP-033 |
| Related TC | TC-MAP-074 |

### BR-MAP-035 — Sẵn sàng giá theo suất diễn

| Thuộc tính | Nội dung |
|---|---|
| Loại | Business Rule |
| Description | Với performance gắn version PUBLISHED: (1) mọi category có ghế bán được đã được ánh xạ sang `ticket_tiers` (MOD-02); (2) sức chứa của mỗi hạng khớp số ghế/khu đứng của category; (3) mọi cặp (hạng, vùng giá) có ghế bán được đều có giá trong bảng giá MOD-07. Thiếu bất kỳ → `NOT_READY` kèm danh sách. MAP chỉ tính; MOD-02 từ chối mở bán khi `NOT_READY`. Phụ thuộc lỗi → 503, không bao giờ trả `READY` (fail-closed) |
| Reason | Không bán ghế không có hạng hoặc không có giá |
| Trigger | API-MAP-023 (Organizer hoặc MOD-02 trước khi mở bán) |
| Conditions | Thiếu ánh xạ/giá; phụ thuộc lỗi |
| Expected result | `NOT_READY` hoặc 503 `MAP_DEPENDENCY_UNAVAILABLE` |
| Exception | Không |
| Enforcement layer | Domain MAP + MOD-02 |
| Related features | FEAT-MAP-033 |
| Related TC | TC-MAP-074, TC-MAP-075 |

### BR-MAP-036 — Khôi phục phiên bản an toàn

| Thuộc tính | Nội dung |
|---|---|
| Loại | Business Rule |
| Description | Khôi phục luôn tạo DRAFT mới từ version `PUBLISHED`/`ARCHIVED` cùng seat map, giữ `seat_key`, ghi `restored_from_version_id`; không bao giờ đổi trạng thái/nội dung version nguồn hay version đang gắn suất diễn; áp bản khôi phục cho suất đang bán bắt buộc qua BR-MAP-038; bắt buộc `reason` |
| Reason | INV-008, INV-011; quay lui có kiểm soát |
| Trigger | API-MAP-004 `purpose=RESTORE` |
| Conditions | Đã có draft; nguồn là DRAFT hoặc khác seat map |
| Expected result | 409 `MAP_DRAFT_ALREADY_EXISTS` / `MAP_INVALID_STATE`; 422 `MAP_VERSION_MISMATCH` |
| Exception | Không |
| Enforcement layer | Domain |
| Related features | FEAT-MAP-034 |
| Related TC | TC-MAP-076, TC-MAP-077 |

### BR-MAP-037 — Lịch sử chỉnh sửa theo revision

| Thuộc tính | Nội dung |
|---|---|
| Loại | Technical Constraint |
| Description | Mỗi lần `revision` tăng ghi đúng một dòng `seat_map_revisions` trong **cùng transaction** (append-only: không UPDATE/DELETE trừ khi xóa draft chưa từng publish cùng nội dung của nó); lưu `ops` và số đối tượng, không lưu snapshot; dòng của draft đã publish giữ vĩnh viễn cùng version |
| Reason | Truy vết người sửa khi nhiều editor; không phình dữ liệu |
| Trigger | Mọi lệnh ghi lên draft |
| Conditions | — |
| Expected result | Dòng revision tồn tại cho mọi revision > 0 |
| Exception | Xóa draft chưa publish → xóa revision cùng draft (hành động xóa vẫn có audit) |
| Enforcement layer | Domain + DB (quyền chỉ INSERT/SELECT cho role ứng dụng, trừ cascade khi xóa draft) |
| Related features | FEAT-MAP-035 |
| Related TC | TC-MAP-078 |

### BR-MAP-038 — Thay đổi sơ đồ đã mở bán cần phê duyệt

| Thuộc tính | Nội dung |
|---|---|
| Loại | Business Rule |
| Description | Áp version mới cho performance `ON_SALE`/`SALES_PAUSED`/`SALES_CLOSED` phải có `seat_map_change_requests` ở trạng thái `APPROVED`: tạo yêu cầu (kèm kết quả đánh giá tác động BR-MAP-013) → approval request ở engine phê duyệt MOD-01 (`subject_type=SEAT_MAP_CHANGE`; người tạo không tự duyệt; người duyệt là Organizer khác hoặc Operator theo approval policy) → event `venue.seat_map_version.change_requested` (MOD-12 phân tích tác động, lập phương án khi `RECOVERY_REQUIRED`). Tối đa **một** yêu cầu mở (`PENDING_APPROVAL`/`APPROVED` chưa áp dụng) mỗi seat map. Khi `RECOVERY_REQUIRED`, MOD-02 chỉ rebind sau khi phương án MOD-12 đã thực thi (SOD-02). Performance đã `IN_PROGRESS`/`COMPLETED`/`CANCELLED` trước khi áp dụng → yêu cầu `CANCELLED` |
| Reason | INV-011 và mục V.4 đặc tả "Phê duyệt thay đổi sơ đồ đã mở bán" |
| Trigger | API-MAP-025; `identity.approval.approved/rejected` |
| Conditions | Có suất đang bán dùng version cũ |
| Expected result | Không rebind khi chưa `APPROVED`; 409 `MAP_CHANGE_REQUEST_EXISTS` khi đã có yêu cầu mở |
| Exception | Không |
| Enforcement layer | Domain MAP + engine phê duyệt MOD-01 + MOD-02 (kiểm tra trước rebind) + MOD-12 |
| Related features | FEAT-MAP-025 |
| Related TC | TC-MAP-088, TC-MAP-089, TC-MAP-090, TC-MAP-096 |

### BR-MAP-039 — Hiển thị trạng thái ghế theo đối tượng xem

| Thuộc tính | Nội dung |
|---|---|
| Loại | Business Rule |
| Description | Viewer dùng một bảng màu 8 trạng thái; chế độ **khách** (Guest/Customer) gộp: `AVAILABLE` → Còn trống; `HELD`, `PAYMENT_PENDING` → Đang được giữ (ghế của chính khách được đánh dấu riêng); `SOLD` → Đã bán; `BLOCKED`, `MAINTENANCE`, `RESERVED`, `RECOVERY_HOLD` → Không mở bán. Chế độ **nội bộ** (Organizer, Venue Manager, Operator, Staff theo scope) hiển thị đủ 8. Trạng thái chỉ đến từ MOD-04 (snapshot + WS có `seq`); lệch/mất `seq` → đánh dấu cũ, tải lại snapshot. Màu không là kênh duy nhất (có hoa văn/biểu tượng) |
| Reason | Least privilege — không lộ ghế dành cho nhà tài trợ hay ghế giữ cho phục hồi; nhất quán với D-002 (PostgreSQL là nguồn sự thật) |
| Trigger | Tải viewer; WS `seat.status_changed` |
| Conditions | — |
| Expected result | Đúng nhóm hiển thị theo role |
| Exception | Không |
| Enforcement layer | Frontend + API trạng thái của MOD-04 (MOD-04 không trả lý do nội bộ cho khách) |
| Related features | FEAT-MAP-036 |
| Related TC | TC-MAP-079, TC-MAP-081 |

### BR-MAP-040 — Chọn ghế trên viewer

| Thuộc tính | Nội dung |
|---|---|
| Loại | Business Rule |
| Description | Chỉ chọn ghế `AVAILABLE`; tối đa `order.max_tickets` (MOD-02, mặc định 6); mọi ghế chọn thuộc **một** suất diễn (INV-014); danh sách chọn chỉ ở client, không giữ chỗ cho tới khi MOD-04 tạo hold; ghế chọn chuyển khác `AVAILABLE` → tự bỏ chọn; MOD-04 luôn kiểm tra lại khi giữ (viewer không phải nguồn sự thật) |
| Reason | Tránh hiểu nhầm "đã chọn = đã giữ"; chống bán trùng ở tầng MOD-04 (INV-001) |
| Trigger | Click/tap/bàn phím trên viewer |
| Conditions | Ghế không AVAILABLE; vượt số lượng |
| Expected result | Không thêm vào danh sách, thông báo |
| Exception | Không |
| Enforcement layer | Frontend; MOD-04 kiểm tra cuối |
| Related features | FEAT-MAP-036, FEAT-MAP-039 |
| Related TC | TC-MAP-080 |

### BR-MAP-041 — Khoảng cách và góc nhìn là ước lượng

| Thuộc tính | Nội dung |
|---|---|
| Loại | Business Rule |
| Description | `distance_to_stage` (đơn vị tọa độ → mét) và `view_angle_deg` tính từ STAGE primary khi validate, đóng băng khi publish; không có STAGE primary → null; hiển thị kèm chú thích "ước tính theo sơ đồ 2D"; không dùng làm cam kết hoàn tiền |
| Reason | Tránh tranh chấp về tầm nhìn thực tế; dữ liệu nhất quán cho MOD-18 |
| Trigger | Validate/publish; viewer |
| Conditions | Không có STAGE primary |
| Expected result | Giá trị null, ẩn trên UI |
| Exception | Không |
| Enforcement layer | Domain (validate) |
| Related features | FEAT-MAP-038 |
| Related TC | TC-MAP-083 |

### BR-MAP-042 — Giá trên sơ đồ là giá tham khảo

| Thuộc tính | Nội dung |
|---|---|
| Loại | Business Rule |
| Description | Giá hiển thị trên viewer lấy từ bảng giá công khai MOD-07 tại thời điểm tải, ghi nhãn "giá tham khảo" và thời điểm cập nhật; giá áp dụng là giá MOD-07 khóa khi tạo hold; ghế có (hạng, vùng) chưa có giá → "Chưa có giá", không chọn được; lọc ngân sách so với giá tham khảo |
| Reason | Giá động có thể đổi giữa lúc xem và lúc giữ (MOD-07) |
| Trigger | Tải bảng giá; lọc |
| Conditions | Bảng giá lỗi/thiếu |
| Expected result | Ẩn giá, tắt lọc ngân sách |
| Exception | Không |
| Enforcement layer | Frontend + MOD-07 |
| Related features | FEAT-MAP-037 |
| Related TC | TC-MAP-082 |

### BR-MAP-043 — Ghế đề xuất chỉ là lớp hiển thị

| Thuộc tính | Nội dung |
|---|---|
| Loại | Business Rule |
| Description | Viewer chỉ vẽ `seatKey` thuộc layout và đang `AVAILABLE` theo trạng thái mới nhất; không tự tạo hold; phương án mất ghế được gắn nhãn "không còn đủ ghế"; logic đề xuất và giải thích thuộc MOD-06/MOD-18 |
| Reason | Tách trách nhiệm; tránh giữ ghế ngoài ý muốn |
| Trigger | Nhận phương án từ MOD-06/MOD-18; WS |
| Conditions | Ghế đề xuất không còn khả dụng |
| Expected result | Phương án gắn nhãn, đề nghị làm mới |
| Exception | Không |
| Enforcement layer | Frontend |
| Related features | FEAT-MAP-039 |
| Related TC | TC-MAP-084 |

## 3. Bảng Configurable Policy của module

| Key | Mặc định | Phạm vi | Ai đổi | BR |
|---|---|---|---|---|
| `seat_map.max_seats_per_version` | 50.000 | Platform | SUPER_ADMIN | BR-MAP-005 |
| `seat_map.max_standing_capacity` | 50.000 | Platform | SUPER_ADMIN | BR-MAP-008 |
| `seat_map.accessible_companion_required` | true | Platform | SUPER_ADMIN | BR-MAP-009 |
| `seat_map.import_max_bytes` | 20 MB | Platform | SUPER_ADMIN | BR-MAP-015 |
| `seat_map.max_canvas_units` | 20.000 | Platform | SUPER_ADMIN | BR-MAP-021 |
| `seat_map.min_seat_gap` | 0 (cm) | Platform | SUPER_ADMIN | BR-MAP-006 |
| `seat_map.heatmap_k_anonymity` | 5 | Platform | SUPER_ADMIN | BR-MAP-020 |
| `seat_map.validate_timeout_ms` | 10.000 | Platform | SUPER_ADMIN | BR-MAP-018 |
| `studio.undo_limit` | 100 | Client build | Dev team | BR-MAP-016 |
| `studio.max_batch_ops` | 10.000 | Platform | SUPER_ADMIN | BR-MAP-016 |

Mọi giá trị mặc định là **đề xuất**, cần xác nhận bằng benchmark (PoC-03) — xem [technical-design.md §10](technical-design.md#10-quyết-định-mở).

# Validations — MOD-03 Seat Map Engine (MAP)

> Trạng thái: Tài liệu dự kiến (Planned) — chưa triển khai. Module: [README](README.md).

## 1. Phân tầng

| Tầng | Công cụ | Trách nhiệm |
|---|---|---|
| Frontend | Zod schema dùng chung (form, import pre-check), clamp trên canvas | Phản hồi tức thì; **không** được tin cậy |
| Backend (DTO) | middleware Express + cùng Zod/JSON Schema | Kiểu, độ dài, khoảng giá trị, body limit |
| Business (Domain) | Validate service, guard trạng thái | BR-MAP-001..043, va chạm, giới hạn, scope, khóa đối tượng |
| Database | CHECK, UNIQUE, FK, trigger | Lưới an toàn cuối (INV-008, duy nhất nhãn, enum) |

## 2. Trường dữ liệu

| Field | Type | Required | Min | Max | Rule | Error Message (code) |
|---|---|---|---|---|---|---|
| seatMap.name | string | Có | 1 | 100 | Trim; duy nhất trong venue (không phân biệt hoa thường) | "Tên sơ đồ đã tồn tại" (`MAP_NAME_DUPLICATE`) |
| canvasWidth / canvasHeight | int | Có | 1 | 20.000 | ≤ `seat_map.max_canvas_units` | "Kích thước vượt giới hạn" (`MAP_OUT_OF_BOUNDS`) |
| baseRevision | int | Có (lệnh ghi) | 0 | — | = revision hiện tại | "Bản nháp đã thay đổi" (`MAP_REVISION_CONFLICT`) |
| section.code | string | Có | 1 | 10 | `^[A-Z0-9-]+$`, duy nhất/version | "Mã khu đã tồn tại" (`MAP_SECTION_CODE_DUPLICATE`) |
| section.name | string | Có | 1 | 100 | | "Tên khu không hợp lệ" (`MAP_INVALID_LABEL`) |
| section.kind | enum | Có | — | — | `SEATED`, `STANDING` | (`MAP_INVALID_GEOMETRY`) |
| section.category | string | Có | 2 | 20 | `^[A-Z_]+$`; ≤ 20 category/version | "Hạng khu không hợp lệ" (`MAP_INVALID_CATEGORY`) |
| section.capacity | int | Khi STANDING | 1 | 50.000 | Null khi SEATED | "Sức chứa không hợp lệ" (`MAP_INVALID_CAPACITY`) |
| seatMap.source | enum | Không | — | — | `BLANK` (mặc định), `TEMPLATE`, `DUPLICATE`; TEMPLATE/DUPLICATE cần `sourceVersionId` cùng tổ chức hoặc mẫu nền tảng (BR-MAP-026) | "Không tìm thấy mẫu" (`MAP_TEMPLATE_NOT_FOUND`) / (`MAP_SEAT_MAP_NOT_FOUND`) |
| seatMap.isTemplate | boolean | Không | — | — | Chỉ đặt `true` khi seat map có version PUBLISHED | (`MAP_INVALID_STATE`) |
| section.shape | enum | Không | — | — | `POLYGON` (mặc định), `RECT`, `CIRCLE`, `ARC`; chuyển về `POLYGON` là một chiều (BR-MAP-027) | "Hình khu không hợp lệ" (`MAP_INVALID_GEOMETRY`) |
| shapeParams (RECT) | object | Khi RECT | width, height > 0 | ≤ canvas | `{x, y, width, height, rotation}`; hình sau xoay nằm trong biên | (`MAP_INVALID_GEOMETRY`) |
| shapeParams (CIRCLE) | object | Khi CIRCLE | r > 0 | 20.000 | `{cx, cy, r}`; hình nằm trong biên | "Bán kính phải lớn hơn 0" (`MAP_INVALID_GEOMETRY`) |
| shapeParams (ARC) | object | Khi ARC | 0 ≤ innerR | outerR ≤ 20.000 | `innerR < outerR`; `0 < endAngle − startAngle ≤ 360` | (`MAP_INVALID_GEOMETRY`) |
| element.gateCode / section.preferredGateCode | string | Khi gắn cổng | 1 | 20 | `^[A-Z0-9_-]+$`; tồn tại trong `venue_gates` của venue (MOD-02); mỗi mã một ENTRANCE/version (BR-MAP-028) | "Cổng không tồn tại ở địa điểm" (`MAP_GATE_NOT_FOUND`) |
| section.isAccessibleArea | boolean | Không | — | — | | — |
| layer.name | string | Có | 1 | 50 | Trim; duy nhất/version (không phân biệt hoa thường); ≤ 20 layer; không xóa/đổi tên `Default` (BR-MAP-029) | "Tên layer đã tồn tại" (`MAP_INVALID_LABEL`) / (`MAP_INVALID_STATE`) |
| group (ids) | uuid[] | Có (group) | 2 | `studio.max_batch_ops` | Chỉ section/element cùng version; không lồng nhóm; không chứa đối tượng khóa | "Nhóm không hợp lệ" (`MAP_GROUP_INVALID`) / (`MAP_OBJECT_LOCKED`) |
| align.mode / distribute.axis | enum | Có | — | — | `LEFT`, `CENTER_H`, `RIGHT`, `TOP`, `CENTER_V`, `BOTTOM` / `HORIZONTAL`, `VERTICAL`; distribute cần ≥ 3 đối tượng | (`MAP_GROUP_INVALID`) |
| categoryPalette[] | object[] | Không | 0 | 20 phần tử | `code` `^[A-Z_]{2,20}$` duy nhất; `name` 1–50; `color` `^#[0-9A-Fa-f]{6}$` (BR-MAP-010) | "Hạng không hợp lệ" (`MAP_INVALID_CATEGORY`) |
| priceZones[] | object[] | Không | 0 | 30 phần tử | `code` `^[A-Z0-9_]{1,20}$` duy nhất; `name` 1–50; `color` hex; không chứa giá (BR-MAP-030) | "Vùng giá không hợp lệ" (`MAP_INVALID_PRICE_ZONE`) |
| section.priceZone / seat.priceZoneOverride | string | Không | 1 | 20 | Thuộc `priceZones` của version | (`MAP_INVALID_PRICE_ZONE`) |
| seat.defaultStatus | enum | Không | — | — | `SELLABLE` (mặc định), `MAINTENANCE`, `RESERVED`, `NOT_FOR_SALE` (BR-MAP-031) | "Trạng thái mặc định không hợp lệ" (`MAP_INVALID_DEFAULT_STATUS`) |
| seat.maintenanceReason | enum | Khi MAINTENANCE | — | — | `BROKEN`, `MAINTENANCE`; null với trạng thái khác | (`MAP_INVALID_DEFAULT_STATUS`) |
| seat.reservedFor | enum | Khi RESERVED | — | — | `INVITATION`, `SPONSOR`, `INTERNAL`, `TECHNICAL`, `OTHER`; null với trạng thái khác | "Cần chọn đối tượng dành riêng" (`MAP_INVALID_DEFAULT_STATUS`) |
| seat.statusNote | string | Không | 0 | 200 | Không ký tự điều khiển | (`MAP_INVALID_LABEL`) |
| seat.viewRestriction | enum | Không | — | — | `NONE`, `PARTIAL`, `OBSTRUCTED`; đặt tay → `source=MANUAL`; `reset` → về `COMPUTED` (BR-MAP-032) | (`MAP_INVALID_GEOMETRY`) |
| seat.viewNote | string | Không | 0 | 200 | Hiển thị cho khách; escape khi render | (`MAP_INVALID_LABEL`) |
| companionGroup (seatIds) | uuid[] | Có (setCompanionGroup) | 2 | 6 | Cùng section; ≥ 1 `WHEELCHAIR` và ≥ 1 `COMPANION` (BR-MAP-033) | "Nhóm ghế đi kèm không hợp lệ" (`MAP_GROUP_INVALID`) |
| restore.reason | string | Có (`purpose=RESTORE`) | 10 | 500 | Version nguồn PUBLISHED/ARCHIVED cùng seat map (BR-MAP-036) | (`MAP_INVALID_LABEL`) / (`MAP_INVALID_STATE`) |
| changeRequest.reason | string | Có | 10 | 500 | | (`MAP_INVALID_LABEL`) |
| changeRequest.performanceIds | uuid[] | Không | 1 | 100 | Performance chưa kết thúc, đang dùng version cũ của cùng seat map | (`MAP_PERFORMANCE_NOT_ACTIVE`) / (`MAP_VERSION_MISMATCH`) |
| changeRequest.cancelReason | string | Có (API-MAP-027) | 10 | 500 | Chỉ người tạo, khi `PENDING_APPROVAL` | (`MAP_INVALID_STATE`) / (`MAP_FORBIDDEN`) |
| revisions.limit | int | Không | 1 | 100 | Mặc định 50; `cursor` mờ | (`MAP_INVALID_LABEL`) |
| viewer.budgetMin / budgetMax | number | Không | 0 | 1.000.000.000 | `budgetMin ≤ budgetMax`; chỉ ở client (query string `budgetMax`), không gửi tới MAP | Thông báo inline "Khoảng giá không hợp lệ" |
| viewer.tiers | string[] | Không | 0 | 20 | Thuộc `categoryPalette` | — (bỏ qua mã lạ) |
| viewer.searchQuery | string | Không | 1 | 24 | Trim; chuẩn hóa hoa thường, bỏ khoảng trắng; chỉ `^[A-Za-z0-9 _-]+$`; xử lý ở client | "Không tìm thấy ghế" |
| viewer.selection | seat_key[] | — | 0 | `order.max_tickets` (6) | Chỉ ghế `AVAILABLE` có giá; MOD-04 kiểm tra lại khi giữ (BR-MAP-040) | "Tối đa 6 vé mỗi đơn" |
| polygon | [x,y][] | Có | 3 điểm | 64 điểm | Trong biên; không tự cắt; diện tích > 0 | "Hình khu không hợp lệ" (`MAP_INVALID_GEOMETRY`) |
| color | string | Không | 7 | 7 | `^#[0-9A-Fa-f]{6}$` | (`MAP_INVALID_GEOMETRY`) |
| row.label | string | Có | 1 | 5 | `^[A-Za-z0-9]+$`; duy nhất/section | "Nhãn hàng trùng" (`MAP_ROW_LABEL_DUPLICATE`) |
| rowCount | int | Có | 1 | 200 | | (`MAP_INVALID_GEOMETRY`) |
| rowSpacing | number | Có | > 0 | 1.000 | ≥ seatWidth | (`MAP_INVALID_GEOMETRY`) |
| seatsPerRowStart | int | Có | 1 | 500 | Tổng ghế ≤ giới hạn | "Vượt số ghế tối đa" (`MAP_SEAT_LIMIT_EXCEEDED`) |
| seatsPerRowIncrement | int | Không | -50 | 50 | Số ghế mọi hàng ≥ 1 | (`MAP_INVALID_GEOMETRY`) |
| seatSpacing | number | Có | > 0 | 500 | ≥ seatWidth (BR-MAP-024) | "Khoảng cách ghế nhỏ hơn bề rộng ghế" (`MAP_INVALID_GEOMETRY`) |
| seatWidth | number | Có | 20 | 200 | cm | (`MAP_INVALID_GEOMETRY`) |
| radiusStart | number | Có (ARC) | > 0 | 20.000 | | (`MAP_INVALID_GEOMETRY`) |
| startAngleDeg / endAngleDeg | number | Có (ARC) | -360 | 360 | `0 < end - start ≤ 360` | (`MAP_INVALID_GEOMETRY`) |
| numbering.scheme | enum | Có | — | — | `ASC_LTR`, `ASC_RTL`, `ODD_EVEN_CENTER`, `CONTINUOUS`, `CUSTOM` | (`MAP_INVALID_LABEL`) |
| numbering.startNumber | int | Không | 0 | 9.999 | | (`MAP_INVALID_LABEL`) |
| numbering.skipNumbers | int[] | Không | 0 | 100 phần tử | | (`MAP_INVALID_LABEL`) |
| numbering.prefix | string | Không | 0 | 3 | `^[A-Za-z0-9-]*$` | (`MAP_INVALID_LABEL`) |
| seat.seatNumber | string | Có | 1 | 10 | `^[A-Za-z0-9-]+$`; duy nhất/hàng | "Số ghế trùng" (`MAP_SEAT_LABEL_DUPLICATE`) |
| seat.x / seat.y | number | Có | 0 | canvas | 2 chữ số thập phân | (`MAP_OUT_OF_BOUNDS`) |
| seat.rotation | number | Không | -360 | 360 | Chuẩn hóa về [0, 360) | (`MAP_INVALID_GEOMETRY`) |
| seat.seatType | enum | Có | — | — | `STANDARD`, `WHEELCHAIR`, `COMPANION`, `EASY_ACCESS` | (`MAP_INVALID_SEAT_TYPE`) |
| element.type | enum | Có | — | — | `STAGE`, `AISLE`, `OBSTACLE`, `ENTRANCE`, `LABEL`, `RESTRICTED_VIEW_ZONE` | (`MAP_INVALID_GEOMETRY`) |
| aisle.width | number | Có (AISLE) | > 0 | 2.000 | | (`MAP_INVALID_GEOMETRY`) |
| commands | array | Có | 1 | — | Tổng đối tượng ≤ `studio.max_batch_ops` | (`MAP_BATCH_TOO_LARGE`) |
| publish.notes | string | Không | 0 | 1.000 | | — |
| impact.reason | string | Có | 10 | 500 | | (`MAP_INVALID_LABEL`) |

## 3. Import JSON

| Kiểm tra | Tầng | Lỗi |
|---|---|---|
| Body ≤ `seat_map.import_max_bytes` | Hạ tầng + Backend | `MAP_IMPORT_TOO_LARGE` |
| JSON hợp lệ UTF-8, độ sâu ≤ 10 | Backend | `MAP_IMPORT_SCHEMA_INVALID` |
| `schemaVersion` khớp `^1\.\d+$` | Backend | `MAP_IMPORT_UNSUPPORTED_VERSION` |
| Đúng JSON Schema (trường, kiểu, enum như §2) | Backend | `MAP_IMPORT_SCHEMA_INVALID` + JSON Pointer |
| Tham chiếu nội bộ (seat → row → section) đóng | Business | `MAP_IMPORT_SCHEMA_INVALID` |
| Tổng ghế ≤ giới hạn | Business | `MAP_SEAT_LIMIT_EXCEEDED` |
| Không có trường lạ ngoài schema (`additionalProperties: false`) | Backend | `MAP_IMPORT_SCHEMA_INVALID` |
| Chuỗi không chứa ký tự điều khiển; nhãn được escape khi render (chống XSS qua tooltip) | Backend + Frontend | `MAP_IMPORT_SCHEMA_INVALID` |

## 4. Quy tắc chặn publish

| Kiểm tra | Mức | BR |
|---|---|---|
| Version DRAFT, revision khớp | Error | BR-MAP-001, 017 |
| Có ≥ 1 ghế `default_status=SELLABLE` hoặc khu đứng capacity > 0 | Error (`EMPTY_LAYOUT`) | BR-MAP-018, BR-MAP-031 |
| Không `SEAT_OVERLAP`, `SEAT_ON_ELEMENT`, `SECTION_OVERLAP` | Error | BR-MAP-006 |
| Không `SEAT_OUTSIDE_SECTION` | Error | BR-MAP-007 |
| Không `DUPLICATE_LABEL` | Error | BR-MAP-004 |
| Mọi ghế `SELLABLE` có category hiệu lực (`SEAT_WITHOUT_CATEGORY`) | Error | BR-MAP-010 |
| Mọi ghế `SELLABLE` có vùng giá hiệu lực khi version có `price_zones` (`SEAT_WITHOUT_PRICE_ZONE`) | Error | BR-MAP-030 |
| Ghế `RESERVED` có `reserved_for` (`RESERVED_WITHOUT_TARGET`) | Error | BR-MAP-031 |
| Nhóm ghế đi kèm hợp lệ (`COMPANION_GROUP_INVALID`) / thiếu một phần (`COMPANION_GROUP_PARTIAL`) | Error / Warning | BR-MAP-033 |
| Sức chứa version ≤ sức chứa venue (`CAPACITY_EXCEEDS_VENUE`); venue chưa khai báo (`VENUE_CAPACITY_UNKNOWN`) | Error / Warning | BR-MAP-034 |
| Có ENTRANCE (`ENTRANCE_MISSING`); mã cổng còn tồn tại (`GATE_CODE_UNKNOWN`) | Warning | BR-MAP-028 |
| Đa giác khu tham số phải giảm đỉnh (`SHAPE_APPROXIMATED`) | Warning | BR-MAP-027 |
| Chỗ xe lăn có ghế đi kèm | Error (policy bật) / Warning | BR-MAP-009 |
| Có STAGE primary | Warning | BR-MAP-025 |
| Ghế có `view_restriction` ≠ `NONE` (`SEAT_OBSTRUCTED`) | Warning | BR-MAP-025, BR-MAP-032 |
| Tổng ghế ≤ giới hạn | Error | BR-MAP-005 |

## 5. Cấu hình chính sách

| Key | Min | Max | Ghi chú |
|---|---|---|---|
| `maxSeatsPerVersion` | 100 | 200.000 | Nâng trên 50.000 chỉ khi có kết quả benchmark |
| `maxStandingCapacity` | 1 | 200.000 | |
| `importMaxBytes` | 1 MB | 100 MB | |
| `maxCanvasUnits` | 1.000 | 100.000 | |
| `minSeatGap` | 0 | 50 | cm |
| `heatmapKAnonymity` | 2 | 100 | |
| `validateTimeoutMs` | 1.000 | 60.000 | |
| `maxBatchOps` | 100 | 50.000 | |

Ngoài khoảng → 422 `MAP_POLICY_OUT_OF_RANGE`.

## 6. Kiểm tra sẵn sàng bán (không chặn publish)

API-MAP-023 (FEAT-MAP-033, BR-MAP-035) chạy trên version PUBLISHED cho từng performance; kết quả `READY`/`NOT_READY` dùng bởi MOD-02 trước khi mở bán, không thay đổi dữ liệu MAP.

| Kiểm tra | Kết quả khi không đạt |
|---|---|
| Mọi category của ghế `SELLABLE` ánh xạ được `ticket_tiers` của performance (MOD-02) | `NOT_READY` — `CATEGORY_WITHOUT_TIER` |
| Sức chứa từng tier khớp số ghế/khu đứng của category tương ứng | `NOT_READY` — `CAPACITY_TIER_MISMATCH` |
| Mọi cặp (hạng, vùng giá) đang dùng có giá trong bảng giá của performance (MOD-07) | `NOT_READY` — `ZONE_WITHOUT_PRICE` |
| MOD-02 hoặc MOD-07 không truy cập được | 503 `MAP_DEPENDENCY_UNAVAILABLE` (fail-closed, không bao giờ trả `READY`) |
| Mã cổng còn tồn tại ở venue | Cảnh báo `GATE_CODE_UNKNOWN` |

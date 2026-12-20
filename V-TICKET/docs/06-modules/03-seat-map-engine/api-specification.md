# API Specification — MOD-03 Seat Map Engine (MAP)

> Trạng thái: Tài liệu dự kiến (Planned) — mọi API **Planned**, chưa Implemented. Module: [README](README.md).
> Quy ước chung: [api-conventions.md](../../10-api/api-conventions.md), [error-codes.md](../../10-api/error-codes.md). Base `/api/v1`, JSON camelCase, lỗi RFC 9457 `application/problem+json` với `code`.

## 1. Danh mục

| API | Method | Endpoint | Permission | Feature | Trạng thái |
|---|---|---|---|---|---|
| API-MAP-001 | POST | `/venues/{venueId}/seat-maps` (trống / từ mẫu / nhân bản) | PERM-MAP-001 | FEAT-MAP-001, 002, 026 | Planned |
| API-MAP-002 | GET | `/venues/{venueId}/seat-maps` | PERM-MAP-002 | FEAT-MAP-019 | Planned |
| API-MAP-003 | GET | `/seat-maps/{seatMapId}` (kèm lịch sử version) | PERM-MAP-002 | FEAT-MAP-019 | Planned |
| API-MAP-004 | POST | `/seat-maps/{seatMapId}/versions` (clone hoặc khôi phục thành draft) | PERM-MAP-003 | FEAT-MAP-019, 034 | Planned |
| API-MAP-005 | GET | `/seat-map-versions/{versionId}` (layout đầy đủ) | PERM-MAP-002 | FEAT-MAP-021 | Planned |
| API-MAP-006 | POST | `/seat-map-versions/{versionId}/commands` | PERM-MAP-003 | FEAT-MAP-001..005, 007..012, 014..017, 026..032 | Planned |
| API-MAP-007 | POST | `/seat-map-versions/{versionId}/rows:generate` | PERM-MAP-003 | FEAT-MAP-003, 004, 006, 011 | Planned |
| API-MAP-008 | POST | `/seat-map-versions/{versionId}/renumber` | PERM-MAP-003 | FEAT-MAP-005 | Planned |
| API-MAP-009 | POST | `/seat-map-versions/{versionId}/validate` | PERM-MAP-002 | FEAT-MAP-018, 033, 038 | Planned |
| API-MAP-010 | POST | `/seat-map-versions/{versionId}/publish` | PERM-MAP-005 | FEAT-MAP-023 | Planned |
| API-MAP-011 | POST | `/seat-map-versions/{versionId}/archive` | PERM-MAP-006 | FEAT-MAP-019 | Planned |
| API-MAP-012 | DELETE | `/seat-map-versions/{versionId}` | PERM-MAP-004 | FEAT-MAP-019 | Planned |
| API-MAP-013 | POST | `/seat-maps/{seatMapId}/imports` | PERM-MAP-007 | FEAT-MAP-020 | Planned |
| API-MAP-014 | GET | `/seat-map-versions/{versionId}/export` | PERM-MAP-008 | FEAT-MAP-020 | Planned |
| API-MAP-015 | GET | `/seat-map-versions/{versionId}/diff?baseVersionId=` | PERM-MAP-002 | FEAT-MAP-019 | Planned |
| API-MAP-016 | GET | `/performances/{performanceId}/seat-map` | PERM-MAP-009 (public) | FEAT-MAP-024, 036..039 | Planned |
| API-MAP-017 | GET | `/performances/{performanceId}/seat-map/heatmap?metric=` | PERM-MAP-010 | FEAT-MAP-022 (gồm dashboard sơ đồ ghế) | Planned |
| API-MAP-018 | POST | `/seat-map-versions/{versionId}/impact-assessments` | PERM-MAP-011 | FEAT-MAP-025 | Planned |
| API-MAP-019 | — | Port nội bộ `SeatMapQueryPort` (in-process) | Không qua RBAC | FEAT-MAP-024, 025, 031, 032, 033 | Planned |
| API-MAP-020 | GET/PUT | `/admin/seat-map-policies` | PERM-MAP-012 | Cấu hình BR-MAP-005/008/009/015/020/021 | Planned |
| API-MAP-021 | GET | `/seat-map-templates?venueId=` | PERM-MAP-001 | FEAT-MAP-026 | Planned |
| API-MAP-022 | PATCH | `/seat-maps/{seatMapId}` (tên, mô tả, `isTemplate`) | PERM-MAP-013 | FEAT-MAP-026 | Planned |
| API-MAP-023 | GET | `/performances/{performanceId}/seat-map/readiness` | PERM-MAP-002 | FEAT-MAP-033 | Planned |
| API-MAP-024 | GET | `/seat-map-versions/{versionId}/revisions` | PERM-MAP-014 | FEAT-MAP-035 | Planned |
| API-MAP-025 | POST | `/seat-map-versions/{versionId}/change-requests` | PERM-MAP-015 | FEAT-MAP-025 | Planned |
| API-MAP-026 | GET | `/seat-map-change-requests/{changeRequestId}`, `/seat-maps/{seatMapId}/change-requests` | PERM-MAP-002 | FEAT-MAP-025 | Planned |
| API-MAP-027 | POST | `/seat-map-change-requests/{changeRequestId}/cancel` | PERM-MAP-016 | FEAT-MAP-025 | Planned |

Auth: mọi API trừ API-MAP-016 yêu cầu JWT access token ([ADR-011](../../18-decisions/ADR-011-jwt-refresh-rotation.md)). Không API nào của module dùng `Idempotency-Key` bắt buộc (không phải hold/đơn/thanh toán/hoàn tiền); API ghi draft được bảo vệ bằng `baseRevision`; import (API-MAP-013), tạo sơ đồ từ mẫu/nhân bản (API-MAP-001) và tạo yêu cầu thay đổi (API-MAP-025) chấp nhận `Idempotency-Key` tùy chọn (bấm lại không tạo bản thứ hai). Chọn/giữ ghế trên Customer Seat Viewer dùng API của MOD-04 (có `Idempotency-Key` bắt buộc theo quy ước).

## 2. Chi tiết

### API-MAP-001 — Tạo sơ đồ

| Mục | Nội dung |
|---|---|
| Body | `{ "name": "Concert layout", "description": "...", "canvasWidth": 12000, "canvasHeight": 9000, "source": { "type": "BLANK" } }`; từ mẫu: `"source": { "type": "TEMPLATE", "seatMapId": "uuid", "versionId": "uuid" }` hoặc `{ "type": "TEMPLATE", "sampleCode": "THEATRE_500" }`; nhân bản: `{ "type": "DUPLICATE", "versionId": "uuid" }` (canvas lấy theo nguồn nếu không truyền) |
| Response 201 | `{ "seatMapId", "draftVersionId", "versionNo": 1, "revision": 0, "copied": { "sections", "rows", "seats", "elements" } }` |
| Validation | name 1–100, duy nhất trong venue; canvas 1..`max_canvas_units` |
| BR | BR-MAP-002, BR-MAP-005, BR-MAP-012, BR-MAP-021, BR-MAP-022, BR-MAP-026 |
| Errors | 404 `MAP_VENUE_NOT_FOUND`, `MAP_SEAT_MAP_NOT_FOUND` (nguồn ngoài scope), `MAP_TEMPLATE_NOT_FOUND`; 409 `MAP_NAME_DUPLICATE`, `MAP_INVALID_STATE` (mẫu chưa PUBLISHED); 422 `MAP_OUT_OF_BOUNDS`, `MAP_SEAT_LIMIT_EXCEEDED`; 403 `MAP_FORBIDDEN` |
| Transaction | INSERT `seat_maps` + version DRAFT (+ `INSERT … SELECT` toàn bộ con với `seat_key`/`section_key` mới khi TEMPLATE/DUPLICATE) + `seat_map_revisions` + audit, 1 transaction |

### API-MAP-002 / API-MAP-003 — Liệt kê sơ đồ / chi tiết + lịch sử

| Mục | Nội dung |
|---|---|
| Params | API-MAP-002: `?cursor=&limit=` (≤ 100), `?q=`; API-MAP-003: không |
| Response 200 | 002: `{ items: [{ seatMapId, name, latestPublishedVersionNo, hasDraft }], nextCursor }`; 003: `{ seatMapId, name, versions: [{ versionId, versionNo, status, seatCount, standingCapacity, publishedAt, publishedBy, usedByPerformanceCount }] }` |
| Errors | 404 `MAP_SEAT_MAP_NOT_FOUND` (cũng trả 404 khi ngoài scope để không lộ tồn tại) |

### API-MAP-004 — Clone version thành draft

| Mục | Nội dung |
|---|---|
| Body | `{ "basedOnVersionId": "uuid", "purpose": "CLONE" }` hoặc `{ "basedOnVersionId": "uuid", "purpose": "RESTORE", "reason": "Quay lại bố cục mùa 2026" }` |
| Response 201 | `{ "versionId", "versionNo", "revision": 0, "restoredFromVersionId"?, "diffSummary"? (RESTORE: so với PUBLISHED mới nhất), "inUseBy": [performanceId] }` |
| BR | BR-MAP-002, BR-MAP-012, BR-MAP-022, BR-MAP-036 |
| Errors | 409 `MAP_DRAFT_ALREADY_EXISTS` (`draftVersionId`); 409 `MAP_INVALID_STATE` (nguồn là DRAFT); 422 `MAP_VERSION_MISMATCH` (khác seat map); 422 `MAP_INVALID_LABEL` (`reason` sai độ dài) |
| Transaction | INSERT version + `INSERT … SELECT` toàn bộ con, giữ `seat_key`/`section_key`, id mới |

### API-MAP-005 — Lấy layout version

| Mục | Nội dung |
|---|---|
| Params | `?include=seats,elements` (mặc định tất cả) |
| Response 200 | `{ versionId, status, revision, checksum, bounds, sections[], rows[], seats: { ids[], seatKeys[], sectionIdx[], rowIdx[], labels[], x[], y[], rotation[], seatType[], flags[] }, elements[] }` — ghế dạng **cột** (structure-of-arrays) để giảm kích thước và parse nhanh |
| Headers | `ETag` = `checksum` (PUBLISHED) hoặc `W/"rev-<revision>"` (DRAFT) |
| Errors | 404 `MAP_VERSION_NOT_FOUND` |

### API-MAP-006 — Áp dụng lệnh chỉnh sửa (batch)

| Mục | Nội dung |
|---|---|
| Body | `{ "baseRevision": 7, "commands": [ { "op": "section.create", "data": {...} }, { "op": "move", "ids": ["..."], "dx": 120, "dy": 0 } ] }` |
| `op` hỗ trợ | `element.create/update/delete` (gồm `ENTRANCE` + `gateCode`, `RESTRICTED_VIEW_ZONE`), `section.create/update/delete` (gồm `shape` + `shapeParams`, `priceZone`, `preferredGateCode`), `row.create/update/delete`, `row.respace`, `seat.update/delete`, `move`, `rotate`, `resize`, `paste`, `canvas.update`, `group`, `ungroup`, `lock`, `unlock`, `layer.create/update/delete/reorder`, `setLayer`, `setCategory`, `setCategoryPalette`, `setPriceZones` (danh mục), `setPriceZone`, `setSeatType`, `setDefaultStatus`, `setViewRestriction`, `setCompanionGroup` (căn chỉnh/distribute gửi dưới dạng `move` composite) |
| Response 200 | `{ "revision": 8, "created": { "<tempId>": "<id>" }, "warnings": [] }` |
| Validation | Mỗi lệnh kiểm tra theo [validations.md](validations.md); tổng đối tượng ≤ `studio.max_batch_ops` |
| BR | BR-MAP-001, 004, 005, 006 (cảnh báo), 007, 010, 016, 017, 021, 023, 024, 027..033, 037 |
| Errors | 409 `MAP_VERSION_IMMUTABLE`; 409 `MAP_REVISION_CONFLICT` (`currentRevision`); 409 `MAP_SECTION_CODE_DUPLICATE` / `MAP_ROW_LABEL_DUPLICATE` / `MAP_SEAT_LABEL_DUPLICATE`; 422 `MAP_OUT_OF_BOUNDS` / `MAP_INVALID_GEOMETRY` / `MAP_INVALID_CATEGORY` / `MAP_INVALID_SEAT_TYPE` / `MAP_INVALID_CAPACITY` / `MAP_SECTION_KIND_MISMATCH` / `MAP_BATCH_TOO_LARGE` / `MAP_SEAT_LIMIT_EXCEEDED` / `MAP_GATE_NOT_FOUND` / `MAP_INVALID_PRICE_ZONE` / `MAP_INVALID_DEFAULT_STATUS` / `MAP_GROUP_INVALID`; 409 `MAP_OBJECT_LOCKED` (`lockedIds`); 403 `MAP_CROSS_ORGANIZATION_PASTE` |
| Transaction | Toàn bộ batch atomic; `UPDATE seat_map_versions SET revision = revision + 1 WHERE id=? AND revision=? AND status='DRAFT'` → 0 dòng = 409; INSERT 1 dòng `seat_map_revisions` (BR-MAP-037) |
| Ví dụ lỗi | `{ "type": "https://vticket.dev/problems/map-revision-conflict", "title": "Revision conflict", "status": 409, "code": "MAP_REVISION_CONFLICT", "currentRevision": 8 }` |

### API-MAP-007 — Sinh hàng/ghế

| Mục | Nội dung |
|---|---|
| Body | `{ "baseRevision": 8, "sectionId": "uuid", "shape": "STRAIGHT", "rowLabels": { "pattern": "ALPHA", "start": "A", "count": 20, "skip": ["I","O"] }, "origin": [1000, 2000], "direction": [1, 0], "rowSpacing": 90, "seatsPerRowStart": 25, "seatsPerRowIncrement": 0, "seatSpacing": 50, "seatWidth": 45, "alignment": "CENTER", "aisleEvery": 0, "numbering": { "scheme": "ASC_LTR", "startNumber": 1, "skipNumbers": [] }, "mode": "APPEND" }`; ARC: thay `origin/direction` bằng `center, radiusStart, radiusStep, startAngleDeg, endAngleDeg, arcMode`; khu xe lăn: `"preset": "WHEELCHAIR_BAY", "wheelchairCount": 4, "companionsPerSpace": 1, "spaceWidth": 90` (sinh `companion_group_key`, đặt `is_accessible_area`) |
| Response 201 | `{ "revision", "rowsCreated", "seatsCreated", "warnings": [{ "code": "SEAT_OUTSIDE_SECTION", "count": 3 }] }` |
| BR | BR-MAP-004, 005, 011, 012, 024 |
| Errors | 422 `MAP_INVALID_GEOMETRY`, `MAP_SEAT_LIMIT_EXCEEDED`, `MAP_SECTION_KIND_MISMATCH`; 409 như API-MAP-006 |
| Ghi chú | Thuật toán tất định (cùng input → cùng tọa độ, nhãn) để preview client khớp kết quả server |

### API-MAP-008 — Đánh số lại

| Mục | Nội dung |
|---|---|
| Body | `{ "baseRevision", "scope": { "type": "ROW\|SECTION\|SEATS", "ids": [] }, "scheme": "ODD_EVEN_CENTER", "startNumber": 1, "skipNumbers": [13], "prefix": "" }` |
| Response 200 | `{ "revision", "relabeled": 250 }` |
| BR | BR-MAP-004, 011, 012 |
| Errors | 409 `MAP_SEAT_LABEL_DUPLICATE` (`duplicates[]`), 409 `MAP_VERSION_IMMUTABLE` |

### API-MAP-009 — Validate

| Mục | Nội dung |
|---|---|
| Body | `{ "scope": "FULL" }` hoặc `{ "scope": "SECTION", "sectionId" }` |
| Response 200 | `{ "valid": false, "errors": [{ "code": "SEAT_OVERLAP", "objectIds": ["s1","s2"], "location": [x,y] }], "warnings": [...], "stats": { "seatCount", "accessibleCount", "obstructedCount", "durationMs" }, "capacity": { "total", "sellable", "venueCapacity", "byCategory": [], "byPriceZone": [], "byDefaultStatus": {} } }` |
| Mã vi phạm | Lỗi: `SEAT_OVERLAP`, `SEAT_ON_ELEMENT`, `SECTION_OVERLAP`, `SEAT_OUTSIDE_SECTION`, `SEAT_WITHOUT_CATEGORY`, `SEAT_WITHOUT_PRICE_ZONE`, `ACCESSIBLE_COMPANION_MISSING` (khi policy bật), `COMPANION_GROUP_INVALID`, `RESERVED_WITHOUT_TARGET`, `CAPACITY_EXCEEDS_VENUE`, `EMPTY_LAYOUT`, `DUPLICATE_LABEL`. Cảnh báo: `STAGE_MISSING`, `SEAT_OBSTRUCTED`, `STANDING_OVER_AISLE`, `ACCESSIBLE_COMPANION_MISSING` (policy tắt), `ENTRANCE_MISSING`, `GATE_CODE_UNKNOWN`, `VENUE_CAPACITY_UNKNOWN`, `COMPANION_GROUP_PARTIAL`, `SHAPE_APPROXIMATED`. Thông tin: `MANUAL_VIEW_OVERRIDE` |
| Side effect | Trên DRAFT: cập nhật thuộc tính dẫn xuất `is_aisle`, `view_restriction` (chỉ nguồn `COMPUTED`), `distance_to_stage`, `view_angle_deg` (không tăng revision vì không đổi bố cục) |
| Errors | 503 `MAP_VALIDATION_TIMEOUT`; venue capacity không đọc được → cảnh báo `VENUE_CAPACITY_UNKNOWN` (không 503) |

### API-MAP-010 — Publish

| Mục | Nội dung |
|---|---|
| Body | `{ "baseRevision": 42, "acknowledgeWarnings": true, "notes": "Mùa 2027" }` |
| Response 200 | `{ "versionId", "status": "PUBLISHED", "checksum", "publishedAt" }` |
| BR | BR-MAP-001, 017, 018, 019, 022 |
| Errors | 422 `MAP_VALIDATION_FAILED` (kèm báo cáo); 422 `MAP_WARNINGS_NOT_ACKNOWLEDGED`; 409 `MAP_REVISION_CONFLICT`; 409 `MAP_VERSION_IMMUTABLE` |
| Transaction | Xem [data-model.md §5](data-model.md#5-ownership-lifecycle-transaction-boundary) |
| Event | Outbox `venue.seat_map_version.published` |

### API-MAP-011 / API-MAP-012 — Archive / Xóa draft

| Mục | Nội dung |
|---|---|
| Body | 011: `{ "reason": "..." }` (bắt buộc với Operator) |
| Response | 011: 200 `{ status: "ARCHIVED" }`; 012: 204 |
| BR | BR-MAP-001, BR-MAP-014, BR-MAP-022 |
| Errors | 011: 409 `MAP_VERSION_IN_USE` (`performances[]`), 409 `MAP_INVALID_STATE`, 503 `MAP_DEPENDENCY_UNAVAILABLE`; 012: 409 `MAP_VERSION_IMMUTABLE` |

### API-MAP-013 — Import JSON

| Mục | Nội dung |
|---|---|
| Request | `multipart/form-data` (`file`) hoặc `application/json`; query `?dryRun=true&preserveSeatKeys=true` |
| Response | dryRun: 200 `{ report }`; thật: 201 `{ versionId, versionNo, counts: { sections, rows, seats, elements }, report }` |
| BR | BR-MAP-002, 005, 012, 015, 022 |
| Errors | 413 `MAP_IMPORT_TOO_LARGE`; 422 `MAP_IMPORT_SCHEMA_INVALID` (`errors[]` dạng JSON Pointer); 422 `MAP_IMPORT_UNSUPPORTED_VERSION`; 422 `MAP_SEAT_LIMIT_EXCEEDED`; 409 `MAP_DRAFT_ALREADY_EXISTS` |
| Idempotency | `Idempotency-Key` tùy chọn — trùng key trả lại kết quả cũ (tránh tạo 2 draft khi người dùng bấm lại) |

### API-MAP-014 — Export JSON

| Mục | Nội dung |
|---|---|
| Response 200 | `application/json` + `Content-Disposition: attachment; filename="<map>-v<no>.json"`; nội dung `{ schemaVersion, exportedAt, source: { seatMapId, versionNo, checksum }, canvas, sections, rows, seats, elements }` — không có `created_by`/PII |
| Errors | 404 `MAP_VERSION_NOT_FOUND` |

### API-MAP-015 — Diff hai version

| Mục | Nội dung |
|---|---|
| Params | `baseVersionId` (cùng seat map) |
| Response 200 | `{ added: [seatKey], removed: [seatKey], moved: [{ seatKey, from, to }], relabeled: [{ seatKey, from, to }], attributeChanged: [{ seatKey, fields }], sections: {...} }` |
| Errors | 422 `MAP_VERSION_MISMATCH` |

### API-MAP-016 — Sơ đồ công khai của suất diễn

| Mục | Nội dung |
|---|---|
| Auth | Không bắt buộc (rate limit theo IP ở tầng hạ tầng) |
| Response 200 | Như API-MAP-005 nhưng chỉ PUBLISHED, bỏ `revision`, thêm `performanceId`; `categoryPalette[]`, `priceZones[]` (mã, tên — không có tiền); cột ghế bổ sung `displayLabel[]`, `categoryCode[]`, `priceZone[]`, `viewRestriction[]`, `distanceToStage[]`, `viewAngleDeg[]`, `companionGroup[]`; phần tử `ENTRANCE` có `gateCode`. **Không** có `defaultStatus`/`reservedFor` |
| Headers | `ETag: "<checksum>"`, `Cache-Control: public, max-age=60` (URL theo performance — version có thể đổi khi rebind sau yêu cầu thay đổi được duyệt); client cache bất biến trong IndexedDB với key = `checksum` |
| Errors | 404 `MAP_PERFORMANCE_NOT_FOUND`; 304 khi `If-None-Match` khớp |
| Ghi chú | Trạng thái ghế (8 trạng thái `performance_seats`) **không** có ở đây — snapshot + WS `seat.status_changed` lấy từ MOD-04; bảng giá lấy từ MOD-07; phương án đề xuất từ MOD-06/MOD-18 (FEAT-MAP-036..039 ghép ở client) |

### API-MAP-017 — Heatmap và dashboard sơ đồ ghế

| Mục | Nội dung |
|---|---|
| Params | `metric` ∈ `OCCUPANCY`,`STATUS_BREAKDOWN`,`HOLD_CONTENTION`,`SALES_VELOCITY`,`ORPHAN`; `granularity` ∈ `SEAT`,`SECTION`; `from`,`to` (≤ 90 ngày) |
| Response 200 | `{ metric, generatedAt, legend: { min, max }, values: [{ key, value }] }`; `STATUS_BREAKDOWN`: `{ metric, generatedAt, sections: [{ sectionKey, counts: { AVAILABLE, HELD, PAYMENT_PENDING, SOLD, BLOCKED, MAINTENANCE, RESERVED, RECOVERY_HOLD }, occupancyRatio }], totals }` |
| BR | BR-MAP-020 |
| Errors | 403 khi Analyst yêu cầu `SEAT`; 503 `MAP_HEATMAP_SOURCE_UNAVAILABLE` |

### API-MAP-018 — Đánh giá tác động đổi bố cục

| Mục | Nội dung |
|---|---|
| Body | `{ "performanceId": "uuid", "reason": "Mở rộng sân khấu 2m", "createIncident": false }` |
| Response 200 | `{ "currentVersionId", "newVersionId", "diffSummary": { removed, moved, relabeled, categoryChanged, added }, "affected": { "AVAILABLE": 120, "HELD": 0, "PAYMENT_PENDING": 0, "SOLD": 3, "BLOCKED": 4, "MAINTENANCE": 1, "RESERVED": 2, "RECOVERY_HOLD": 0 }, "affectedSeatKeys": { "SOLD": [...], "RESERVED": [...] }, "decision": "RECOVERY_REQUIRED", "incidentId": null }` |
| BR | BR-MAP-003, 012, 013, 022 |
| Errors | 422 `MAP_VERSION_MISMATCH`; 409 `MAP_PERFORMANCE_NOT_ACTIVE`; 409 `MAP_INVALID_STATE` (version mới chưa PUBLISHED); 503 `MAP_DEPENDENCY_UNAVAILABLE` (MOD-04/MOD-12) |
| Event | Outbox `venue.seat_map_version.impact_assessed` |

### API-MAP-019 — Port nội bộ `SeatMapQueryPort`

| Hàm | Mô tả | Gọi bởi |
|---|---|---|
| `checkBindable(versionId, venueId)` → `BINDABLE` / `NOT_BINDABLE(reason)`; khóa `FOR SHARE` trong transaction của caller | BR-MAP-003 | MOD-02 |
| `listSeats(versionId)` → stream `{ mapSeatId, seatKey, sectionKey, category, priceZone, sellable, defaultStatus, maintenanceReason, reservedFor, seatType, companionGroupKey }` | Sinh `performance_seats` với trạng thái khởi tạo theo BR-MAP-031 | MOD-04 |
| `getPriceZones(versionId)` → `[{ code, name }]` + số ghế bán được theo (category, zone) | Lập bảng giá theo hạng × vùng | MOD-07 |
| `checkReadiness(performanceId)` → như API-MAP-023 | Chặn mở bán khi `NOT_READY` | MOD-02 |
| `getApprovedChangeRequest(seatMapId, performanceId)` → yêu cầu `APPROVED` (kèm `decision`, `newVersionId`) hoặc null; `confirmChangeApplied(changeRequestId, performanceId)` → `APPLIED` | Kiểm tra trước rebind và xác nhận sau rebind (BR-MAP-038) | MOD-02 |
| `getLayout(versionId)` → hình học đầy đủ | Thuật toán | MOD-06, 07, 14, 15, 16, 17 |
| `mapSeatKeys(fromVersionId, toVersionId)` → ánh xạ `seat_key` → `mapSeatId` mới | Rebind tồn kho | MOD-04 |

Chỉ trả version PUBLISHED (trừ `getLayout` cho MOD-19 khi mô phỏng draft — quyết định mở).

### API-MAP-020 — Chính sách sơ đồ

| Mục | Nội dung |
|---|---|
| Body (PUT) | `{ "maxSeatsPerVersion": 50000, "maxStandingCapacity": 50000, "accessibleCompanionRequired": true, "importMaxBytes": 20971520, "maxCanvasUnits": 20000, "minSeatGap": 0, "heatmapKAnonymity": 5, "validateTimeoutMs": 10000, "maxBatchOps": 10000, "reason": "..." }` |
| Validation | Khoảng an toàn ở [validations.md §5](validations.md#5-cấu-hình-chính-sách) |
| Errors | 422 `MAP_POLICY_OUT_OF_RANGE`; 403 |
| Audit | Có (giá trị cũ/mới, lý do) |

### API-MAP-021 — Thư viện sơ đồ mẫu

| Mục | Nội dung |
|---|---|
| Params | `venueId` (để lọc theo tổ chức của venue), `?q=`, `?cursor=&limit=` (≤ 50) |
| Response 200 | `{ items: [{ kind: "ORGANIZATION" \| "PLATFORM_SAMPLE", seatMapId?, versionId?, sampleCode?, name, seatCount, standingCapacity, shapeSummary, thumbnailUrl? }], nextCursor }` |
| BR | BR-MAP-026 |
| Errors | 404 `MAP_VENUE_NOT_FOUND` |

### API-MAP-022 — Sửa thông tin sơ đồ / đánh dấu mẫu

| Mục | Nội dung |
|---|---|
| Body | `{ "name"?: "...", "description"?: "...", "isTemplate"?: true, "version": 3 }` (`version` = optimistic lock của `seat_maps`) |
| Response 200 | `{ seatMapId, name, isTemplate, version }` |
| BR | BR-MAP-022, BR-MAP-026 |
| Errors | 409 `MAP_NAME_DUPLICATE`; 409 `MAP_INVALID_STATE` (đánh dấu mẫu khi chưa có version PUBLISHED); 409 `MAP_REVISION_CONFLICT` (`version` lệch); 403 `MAP_FORBIDDEN` |
| Audit | Có (giá trị cũ/mới) |

### API-MAP-023 — Kiểm tra sẵn sàng sức chứa và giá theo suất diễn

| Mục | Nội dung |
|---|---|
| Response 200 | `{ performanceId, versionId, status: "READY" \| "NOT_READY", checks: [{ code: "CATEGORY_WITHOUT_TIER" \| "CAPACITY_TIER_MISMATCH" \| "ZONE_WITHOUT_PRICE" \| "GATE_CODE_UNKNOWN", severity, count, items: [{ categoryCode?, priceZone?, tierId?, seatKeys? }] }], capacityByTier: [{ tierId, mapCapacity, tierCapacity }], checkedAt }` |
| BR | BR-MAP-034, BR-MAP-035 |
| Errors | 404 `MAP_PERFORMANCE_NOT_FOUND`; 503 `MAP_DEPENDENCY_UNAVAILABLE` (MOD-02/MOD-07 — fail-closed, không bao giờ trả READY) |
| Ghi chú | Chỉ đọc; MOD-02 gọi bản in-process `checkReadiness` (API-MAP-019) trước khi mở bán |

### API-MAP-024 — Lịch sử chỉnh sửa

| Mục | Nội dung |
|---|---|
| Params | `?cursor=&limit=` (≤ 100), `?actorId=`, `?op=` |
| Response 200 | `{ items: [{ revision, actor: { userId, displayName }, at, ops: [{ op, count }], undoOfRevision }], nextCursor }` |
| BR | BR-MAP-037 |
| Errors | 404 `MAP_VERSION_NOT_FOUND`; 403 `MAP_FORBIDDEN` |

### API-MAP-025 — Tạo yêu cầu thay đổi sơ đồ đã mở bán

| Mục | Nội dung |
|---|---|
| Path | `versionId` = version mới (PUBLISHED) |
| Body | `{ "performanceIds": ["uuid"], "reason": "Mở rộng sân khấu 2m theo yêu cầu nghệ sĩ", "incidentId"?: "uuid" }` (mặc định: mọi performance chưa kết thúc đang dùng version cũ của seat map) |
| Response 201 | `{ changeRequestId, status: "PENDING_APPROVAL", decision: "REBIND_ALLOWED" \| "RECOVERY_REQUIRED", impact: { <như API-MAP-018> }, approvalRequestId }` |
| BR | BR-MAP-013, BR-MAP-022, BR-MAP-038 |
| Errors | 409 `MAP_CHANGE_REQUEST_EXISTS` (`changeRequestId` đang mở); 409 `MAP_INVALID_STATE` (version mới chưa PUBLISHED); 409 `MAP_PERFORMANCE_NOT_ACTIVE`; 422 `MAP_VERSION_MISMATCH`; 503 `MAP_DEPENDENCY_UNAVAILABLE` (MOD-04 hoặc engine phê duyệt MOD-01) |
| Transaction | 1 transaction: tính impact (đọc MOD-04) → INSERT `seat_map_change_requests` (partial unique một yêu cầu mở/seat map) → tạo approval request qua service MOD-01 (cùng transaction in-process) → outbox `venue.seat_map_version.change_requested` → audit |
| Idempotency | `Idempotency-Key` tùy chọn |
| Event | `venue.seat_map_version.change_requested` |

### API-MAP-026 — Xem yêu cầu thay đổi

| Mục | Nội dung |
|---|---|
| Response 200 | Chi tiết: `{ changeRequestId, seatMapId, oldVersionId, newVersionId, performanceIds, status, decision, impact, approvalRequestId, recoveryIncidentId?, requestedBy, requestedAt, decidedAt?, rejectionReason?, appliedAt? }`; danh sách theo seat map có `?status=&cursor=&limit=` |
| Errors | 404 `MAP_CHANGE_REQUEST_NOT_FOUND` |

### API-MAP-027 — Hủy yêu cầu thay đổi

| Mục | Nội dung |
|---|---|
| Body | `{ "reason": "..." }` |
| Response 200 | `{ changeRequestId, status: "CANCELLED" }` |
| BR | BR-MAP-038 |
| Errors | 409 `MAP_INVALID_STATE` (không còn `PENDING_APPROVAL`); 403 `MAP_FORBIDDEN` (không phải người tạo); 404 `MAP_CHANGE_REQUEST_NOT_FOUND` |
| Side effect | Hủy approval request tương ứng ở MOD-01; event nội bộ `venue.seat_map_change_request.cancelled`; audit |

## 3. WebSocket (namespace `/ws`)

| Event | Hướng | Payload | Ghi chú |
|---|---|---|---|
| `seat_map.revision_changed` | Server → editor đang mở draft | `{ versionId, revision, updatedBy }` | Room `seat_map_version:<id>`; chỉ user có PERM-MAP-002 |
| `seat_map.version_published` | Server → editor đang mở draft | `{ versionId }` | Chuyển editor sang ReadOnly |
| `seat.status_changed` | Do MOD-04 phát | `{ performanceId, seatKey/performanceSeatId, status (8 trạng thái), seq }` (theo MOD-04) | MAP tiêu thụ ở viewer (FEAT-MAP-036), heatmap; chế độ khách gộp nhóm theo BR-MAP-039. Không có WebSocket event MAP mới trong đợt đặc tả v2 |

## 4. Domain events

| Event | Loại | Payload | Consumer |
|---|---|---|---|
| `venue.seat_map_version.published` | Canonical, publish | `{ eventId, seatMapId, versionId, versionNo, venueId, organizationId, checksum, seatCount, standingCapacity, occurredAt }` | MOD-02 (danh sách version chọn được), MOD-11/16 (dataset), MOD-20 (event log) |
| `venue.seat_map.created` | Nội bộ | `{ seatMapId, venueId }` | Audit/analytics |
| `venue.seat_map_version.archived` | Nội bộ | `{ versionId }` | MOD-02 (ẩn version) |
| `venue.seat_map_version.impact_assessed` | Nội bộ | `{ versionId, performanceId, decision, affectedCounts }` | MOD-02 (cho phép rebind), MOD-12 (ngữ cảnh incident) |
| `venue.seat_map_version.change_requested` | Canonical (đặc tả v2), publish | `{ eventId, changeRequestId, seatMapId, oldVersionId, newVersionId, performanceIds, decision, affectedCounts, affectedSeatKeys: { SOLD, HELD, PAYMENT_PENDING, RECOVERY_HOLD }, approvalRequestId, requestedBy, occurredAt }` | MOD-12 (phân tích tác động, phương án), MOD-02 (khóa rebind), MOD-15 (tái phân bổ khi cần, WF21), MOD-14 (thông báo người duyệt), MOD-20 |
| `venue.seat_map_change_request.approved` / `.rejected` / `.cancelled` / `.applied` | Nội bộ | `{ changeRequestId, seatMapId, newVersionId, performanceIds, decision, reason? }` | MOD-02 (rebind khi approved), MOD-12, MOD-14 (thông báo người yêu cầu) |
| `venue.seat_map_version.restored` | Nội bộ | `{ seatMapId, versionId, restoredFromVersionId }` | Audit/MOD-20 |

Consumed: `catalog.performance.cancelled`, `catalog.event.completed` — làm mới bộ đếm `usedByPerformanceCount` (cache), và cùng `catalog.performance.started` hủy yêu cầu thay đổi còn mở của suất đó (BR-MAP-038); `identity.approval.approved` / `identity.approval.rejected` với `subject_type=SEAT_MAP_CHANGE` → chuyển yêu cầu `APPROVED`/`REJECTED`; `identity.approval.expired` → `CANCELLED` (idempotent theo `eventId`). Mọi event đi qua Transactional Outbox ([ADR-007](../../18-decisions/ADR-007-transactional-outbox-event-log.md)).

## 5. Bảng mã lỗi của module

| Code | HTTP | Nghĩa |
|---|---|---|
| `MAP_FORBIDDEN` | 403 | Đối tượng trong scope nhưng thiếu permission hành động; ngoài scope trả 404 (`MAP_*_NOT_FOUND`) |
| `MAP_VENUE_NOT_FOUND`, `MAP_SEAT_MAP_NOT_FOUND`, `MAP_VERSION_NOT_FOUND`, `MAP_PERFORMANCE_NOT_FOUND` | 404 | Không tồn tại hoặc ngoài scope |
| `MAP_NAME_DUPLICATE`, `MAP_SECTION_CODE_DUPLICATE`, `MAP_ROW_LABEL_DUPLICATE`, `MAP_SEAT_LABEL_DUPLICATE` | 409 | Trùng định danh |
| `MAP_DRAFT_ALREADY_EXISTS` | 409 | BR-MAP-002 |
| `MAP_VERSION_IMMUTABLE` | 409 | BR-MAP-001 |
| `MAP_REVISION_CONFLICT` | 409 | BR-MAP-017 |
| `MAP_INVALID_STATE` | 409 | Chuyển trạng thái không hợp lệ |
| `MAP_VERSION_IN_USE` | 409 | BR-MAP-014 |
| `MAP_PERFORMANCE_NOT_ACTIVE` | 409 | Performance đã kết thúc |
| `MAP_CROSS_ORGANIZATION_PASTE` | 403 | BR-MAP-023 |
| `MAP_OUT_OF_BOUNDS`, `MAP_INVALID_GEOMETRY`, `MAP_INVALID_LABEL`, `MAP_INVALID_CATEGORY`, `MAP_INVALID_SEAT_TYPE`, `MAP_INVALID_CAPACITY`, `MAP_SECTION_KIND_MISMATCH` | 422 | Dữ liệu sai |
| `MAP_SEAT_LIMIT_EXCEEDED`, `MAP_BATCH_TOO_LARGE` | 422 | BR-MAP-005, BR-MAP-016 |
| `MAP_VALIDATION_FAILED`, `MAP_WARNINGS_NOT_ACKNOWLEDGED` | 422 | BR-MAP-018 |
| `MAP_VERSION_MISMATCH` | 422 | Hai version khác seat map |
| `MAP_IMPORT_TOO_LARGE` | 413 | BR-MAP-015 |
| `MAP_IMPORT_SCHEMA_INVALID`, `MAP_IMPORT_UNSUPPORTED_VERSION` | 422 | BR-MAP-015 |
| `MAP_POLICY_OUT_OF_RANGE` | 422 | API-MAP-020 |
| `MAP_OBJECT_LOCKED` | 409 | BR-MAP-029 — batch chứa đối tượng/layer bị khóa |
| `MAP_GROUP_INVALID` | 422 | BR-MAP-029 |
| `MAP_GATE_NOT_FOUND` | 422 | BR-MAP-028 |
| `MAP_INVALID_PRICE_ZONE` | 422 | BR-MAP-030 |
| `MAP_INVALID_DEFAULT_STATUS` | 422 | BR-MAP-031 |
| `MAP_TEMPLATE_NOT_FOUND` | 404 | Mẫu nền tảng không tồn tại |
| `MAP_CHANGE_REQUEST_NOT_FOUND` | 404 | Yêu cầu thay đổi không tồn tại/ngoài scope |
| `MAP_CHANGE_REQUEST_EXISTS` | 409 | BR-MAP-038 — đã có yêu cầu mở |
| `MAP_VALIDATION_TIMEOUT`, `MAP_HEATMAP_SOURCE_UNAVAILABLE`, `MAP_DEPENDENCY_UNAVAILABLE` | 503 | Thử lại sau |

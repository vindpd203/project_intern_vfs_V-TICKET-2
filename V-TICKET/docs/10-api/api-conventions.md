# API Conventions — V-TICKET 2.0

> Quy ước đích cho REST API, WebSocket và callback. Xem [OpenAPI Identity](openapi.json) để biết các trường đang được hỗ trợ.
> Nguồn gốc: [docs/README §7](../README.md#7-quy-ước-kỹ-thuật-dùng-chung-trong-tài-liệu), [coding-conventions §5](../13-engineering/coding-conventions.md), [error-handling](../13-engineering/error-handling.md), [concurrency-strategy](../08-system-design/concurrency-strategy.md), [authentication-security](../15-security/authentication-security.md). Khi `api-specification.md` của module mâu thuẫn với tài liệu này, ghi nhận tại [§14](#14-điểm-chưa-thống-nhất-giữa-module-và-quy-ước) và sửa module theo quy ước (không tự ý đổi quy ước).

## 1. Phạm vi

| Loại giao diện | Quy ước tại | Số lượng dự kiến |
|---|---|---|
| REST `/api/v1` (phục vụ 6 portal: Customer, Organizer, Staff, Finance, Operations Center, Admin) | Tài liệu này | 752 API REST (+ 22 service interface; 28 mã API Deprecated — [api-overview](api-overview.md)) |
| Service interface nội bộ giữa module (gọi hàm trong cùng process, ADR-001) | §12 | 22 interface có ID `API-*` |
| WebSocket namespace `/ws` | [websocket-events.md](websocket-events.md) | — |
| Callback từ hệ thống ngoài (payment simulator, pipeline ML) | [integration-events.md](integration-events.md) | — |

## 2. REST và đặt tên tài nguyên

| Quy tắc | Đúng | Sai |
|---|---|---|
| Danh từ số nhiều, `kebab-case` cho đường dẫn | `/ticket-tiers/{tierId}`, `/recovery-plans` | `/getTicketTier`, `/ticketTier` |
| Tham số đường dẫn `camelCase` + hậu tố `Id` | `/performances/{performanceId}/seats` | `/performances/:id/seats` |
| Tài nguyên con tối đa 2 cấp | `/orders/{orderId}/items` | `/events/{e}/performances/{p}/seats/{s}/history` |
| Hành động nghiệp vụ không phải CRUD → sub-resource động từ `POST` | `POST /orders/{orderId}/cancel` (API-BKG-011), `POST /orders/{orderId}/checkout` (API-BKG-029) | `PATCH /orders/{id}` với `{status:"CANCELLED"}` |
| Tiền tố nhóm quyền ở API (độc lập với route UI của 6 portal — D14) | `/organizer/...`, `/staff/...`, `/finance/...`, `/ops/...`, `/admin/...`, `/me/...`; một số API phân tích còn dùng `/analytics/...` (MOD-11) — chỉ là đường dẫn API, **không** phải route UI | Trộn route Admin vào route Customer |
| Route nội bộ cho máy | `/internal/ml/*` (chỉ mạng nội bộ, token service account) | Mở `/internal/*` ra Internet |

| Method | Ngữ nghĩa | Idempotent theo HTTP | Response thành công |
|---|---|---|---|
| `GET` | Đọc, không đổi trạng thái | Có | `200` |
| `POST` | Tạo tài nguyên hoặc hành động nghiệp vụ | Không (cần `Idempotency-Key` khi tạo tác dụng tiền/ghế — §6) | `201` + header `Location` khi tạo; `200` cho hành động; `202` cho job bất đồng bộ (§11) |
| `PUT` | Thay thế toàn bộ cấu hình (ví dụ `PUT /performances/{id}/tier-allocations`) | Có | `200` |
| `PATCH` | Sửa một phần, bắt buộc `If-Match` (§7) | Có điều kiện | `200` |
| `DELETE` | Xóa mềm hoặc thu hồi | Có (lần 2 trả `204` hoặc `404` theo module) | `204` |

Phân bố method thực tế (trích từ 20 file `api-specification.md`): GET 174, POST 212, PUT 21, PATCH 20, DELETE 18 — xem [api-overview §2](api-overview.md).

## 3. Versioning

| Quy tắc | Nội dung |
|---|---|
| Vị trí phiên bản | Đường dẫn: base `/api/v1`. Module ghi endpoint dạng tương đối (`/holds`); OpenAPI khai báo `servers: [{url: /api/v1}]` |
| Thay đổi tương thích (không tăng version) | Thêm field response, thêm endpoint, thêm giá trị enum **chỉ khi** client đã được yêu cầu bỏ qua giá trị lạ, thêm query param tùy chọn |
| Thay đổi phá vỡ (tăng `/api/v2` cho nhóm route liên quan) | Đổi tên/xóa field, đổi kiểu, đổi HTTP status hoặc `code` lỗi, đổi ngữ nghĩa trạng thái |
| Ngừng hỗ trợ | Header `Deprecation` + `Sunset` (RFC 8594) tối thiểu 1 bản phát hành trước khi xóa — đề xuất |
| Domain event / WS payload | Version riêng bằng `schemaVersion` trong envelope ([domain-events §2](domain-events.md#2-envelope-chuẩn)); không gắn với `/api/v1` |

Vì V-TICKET là Modular Monolith một FE một BE cùng repo, `/api/v2` chỉ dự kiến khi có client bên thứ ba; trước đó ưu tiên thay đổi tương thích.

## 4. Định dạng dữ liệu

| Chủ đề | Quy ước | Ví dụ |
|---|---|---|
| Content-Type | `application/json; charset=utf-8`; lỗi `application/problem+json` | — |
| Tên field | `camelCase`; không lộ tên cột DB (`created_by`, `version` nội bộ) — map qua DTO | `performanceSeatId`, `expiresAt` |
| Khóa định danh | UUID (ưu tiên UUIDv7) dạng chuỗi chữ thường; mã hiển thị cho người dùng là field riêng | `"orderId": "0190f1c2-…"`, `"orderCode": "VT-24A7K"` |
| Thời gian | ISO-8601 UTC có hậu tố `Z`, độ chính xác mili giây; FE tự đổi sang `Asia/Ho_Chi_Minh` | `"expiresAt": "2026-12-20T12:05:00.000Z"` |
| Thời hạn / đếm ngược | Trả kèm `serverNow` để client bù lệch đồng hồ (hold 5 phút, hạn thanh toán, claim lottery) | `{ "expiresAt": "…", "serverNow": "…" }` |
| Ngày không giờ | `YYYY-MM-DD` | `"reportDate": "2026-12-20"` |
| Khoảng thời gian | Số giây nguyên với hậu tố `Seconds`/`Ms` trong tên field | `holdTtlSeconds: 300`, `simClockMs` |
| Tiền | Số nguyên VND (JSON number, kiểm `Number.isSafeInteger` tại biên), hậu tố `Vnd`; không số thực, không chuỗi định dạng | `"priceVnd": 1500000` |
| Tỷ lệ | Số thực 0..1 với hậu tố `Rate`/`Pct` rõ nghĩa (`Pct` = 0..100) | `orphanRate: 0.031`, `progressPct: 42.5` |
| Enum | `UPPER_SNAKE` khớp giá trị trạng thái trong state machine | `"status": "ON_SALE"`, `"AVAILABLE"` |
| Giá trị rỗng | Bỏ field tùy chọn hoặc `null` — mỗi DTO chọn một cách và ghi trong OpenAPI; mảng rỗng là `[]`, không `null` | — |
| PII | Che theo role (Staff không thấy email/điện thoại khách — [data-protection](../15-security/data-protection.md)) | `"email": "n***@gmail.com"` |

## 5. Định dạng lỗi (RFC 9457)

Mọi lỗi trả `application/problem+json` do **một** error middleware Express sinh ra ([error-handling §2](../13-engineering/error-handling.md#2-ánh-xạ-sang-problemjson-rfc-9457)). **Current:** `problemHandler` đã sinh `type`, `title`, `status`, `detail`, `instance`, `code`, `traceId` (= `X-Request-Id`, TASK-089b), extension. Định dạng đích:

```json
{
  "type": "https://docs.v-ticket.local/errors/BKG_SEAT_UNAVAILABLE",
  "title": "Ghế không còn trống",
  "status": 409,
  "detail": "Một hoặc nhiều ghế bạn chọn vừa được người khác giữ. Vui lòng chọn ghế khác.",
  "instance": "/api/v1/holds",
  "code": "BKG_SEAT_UNAVAILABLE",
  "traceId": "4bf92f3577b34da6a3ce929d0e0e4736",
  "unavailableSeatIds": ["0190f1c2-…"]
}
```

| Field | Bắt buộc | Quy ước |
|---|---|---|
| `type`, `title`, `status`, `instance` | Có | Theo RFC 9457; `type` là URL tài liệu của `code` |
| `code` | Có | `<CODE>_<UPPER_SNAKE>`; `CODE` = mã module sở hữu (ACC…OPS) hoặc `GEN` cho lỗi chung — danh mục đầy đủ: [error-codes.md](error-codes.md) |
| `detail` | Có | Tiếng Việt, hiển thị được cho người dùng, không lộ stack trace/SQL/tên bảng |
| `traceId` | Có | Trace OpenTelemetry để tra log; người dùng chỉ thấy "Mã tra cứu" |
| `errors[]` | Khi validation | `[{ "field": "seatIds[2]", "code": "…", "message": "…" }]` |
| Extension theo lỗi | Tùy | `unavailableSeatIds`, `holdId`, `conflictingSeatIds`, `retryAfterSeconds` — khai báo trong api-specification của module |

Bảng chọn HTTP status (áp dụng khi thiết kế mã mới):

| Status | Khi nào | Ví dụ |
|---|---|---|
| 400 | Sai định dạng/thiếu header bắt buộc (lỗi tích hợp) | `GEN_VALIDATION_FAILED`, `GEN_IDEMPOTENCY_KEY_REQUIRED` |
| 401 | Chưa xác thực, token sai/hết hạn | `ACC_INVALID_CREDENTIALS` |
| 403 | Đã xác thực nhưng thiếu permission, vi phạm SoD | `GEN_FORBIDDEN` |
| 404 | Không tồn tại **hoặc** ngoài scope (chống IDOR) | `GEN_NOT_FOUND` |
| 409 | Xung đột trạng thái/đồng thời, optimistic lock | `BKG_SEAT_UNAVAILABLE`, `<CODE>_VERSION_CONFLICT` |
| 410 | Tài nguyên/link đã hết hiệu lực vĩnh viễn | Token xác minh email hết hạn |
| 412 | **Không dùng** cho nghiệp vụ — xem [§7](#7-đồng-thời-optimistic-lock-etag--if-match) và [§14](#14-điểm-chưa-thống-nhất-giữa-module-và-quy-ước) | — |
| 422 | Dữ liệu hợp lệ định dạng nhưng vi phạm business rule | `BKG_MAX_TICKETS_EXCEEDED` |
| 423 | Tài khoản bị khóa | `ACC_ACCOUNT_LOCKED` |
| 428 | Thiếu `If-Match` trên endpoint yêu cầu | `ACC_PRECONDITION_REQUIRED` |
| 429 | Vượt rate limit, luôn kèm `Retry-After` | `GEN_RATE_LIMITED` |
| 500 | Lỗi không lường trước | `GEN_INTERNAL_ERROR` |
| 503 | DB/hạ tầng quá tải tạm thời, kèm `Retry-After` | `GEN_SERVICE_UNAVAILABLE` |

## 6. Idempotency

### 6.1. Endpoint bắt buộc `Idempotency-Key`

Bắt buộc với mọi thao tác **tạo tác dụng lên ghế hoặc tiền**: tạo hold, tạo đơn, thanh toán, hoàn tiền ([docs/README §7](../README.md)), và các thao tác v2 dễ bị gửi lại (phê duyệt, phát hành vé mời, khiếu nại…). Danh sách trích từ `api-specification.md` của 20 module (ghi `Idempotency-Key` bắt buộc; bỏ API Deprecated) — là cận dưới, module có thể bảo đảm idempotency bằng cách khác như "tự nhiên theo trạng thái" hoặc khóa nghiệp vụ:

| Module | API bắt buộc `Idempotency-Key` |
|---|---|
| MOD-01 ACC | API-ACC-074 (tạo yêu cầu phê duyệt) |
| MOD-02 EVT | API-EVT-011 (khởi tạo hủy sự kiện → hoàn tiền hàng loạt), API-EVT-024, API-EVT-073 (vé mời), API-EVT-085 (voucher) |
| MOD-04 BKG | API-BKG-003 (tạo hold), API-BKG-006 (thêm ghế), API-BKG-009 (tạo đơn), API-BKG-018 (reconcile), API-BKG-025, 027, 029, 031, 032 |
| MOD-05 WRM | API-WRM-001 (vào phòng chờ) |
| MOD-06 SSA | — (API-SSA-001 **không** bắt buộc: không đổi tồn kho, theo [MOD-06 api-specification](../06-modules/06-smart-seat-allocation/api-specification.md); sửa 21/12/2026) |
| MOD-07 PRC | API-PRC-020 |
| MOD-08 PAY | API-PAY-002, 004, 008, 009, 014, 041, 054, 058, 062 (BR-PAY-006) |
| MOD-09 TKT | API-TKT-005, 006, 007, 030, 034, 040, 045 |
| MOD-10 RSL | API-RSL-001, 010, 011, 016, 019, 022, 029 |
| MOD-11 AIM | API-AIM-001, 004, 006, 011, 014 |
| MOD-12 RCV | API-RCV-001 |
| MOD-13 LAB | API-LAB-009 |
| MOD-14 OPS | API-OPS-007 |
| MOD-15 GSO | API-GSO-001, 004, 013, 026 |
| MOD-16 FAE | API-FAE-009, 029, 039 |
| MOD-17 FRG | API-FRG-001 (khuyến nghị) |
| MOD-19 TWN | API-TWN-009, 019, 024, 029 |
| MOD-20 TTM | API-TTM-013 |

`Idempotency-Key` **tùy chọn/khuyến nghị**: API-MAP-025, API-BKG-024, API-GSO-024, dự đoán và xuất báo cáo của MOD-11. API-RSL-020 và API-AIM-013 đã Deprecated nên bỏ khỏi bảng ([api-overview](api-overview.md)).

Endpoint ingest dùng khóa nghiệp vụ thay cho header: `POST /payments/simulator/callbacks` theo `eventId` của provider ([integration-events §2](integration-events.md#2-cổng-thanh-toán-mô-phỏng-adr-013)), `/internal/ml/predictions/batch` theo (`jobId`, `batchNo`), `POST /staff/checkins/offline-sync` theo `scanId` từng dòng.

### 6.2. Định dạng và phạm vi khóa

| Quy tắc | Nội dung |
|---|---|
| Giá trị | UUID (v4 hoặc v7) do client sinh **một lần cho một ý định** người dùng (một lần bấm "Giữ ghế"); retry do mạng dùng lại cùng key |
| Phạm vi unique | (`scope` module, `userId`, `endpoint`, `idempotencyKey`) — cùng key ở endpoint khác là request khác |
| Hash payload | SHA-256 của body đã chuẩn hóa (sắp key) + path params; dùng để phát hiện dùng lại key với payload khác |
| Lưu trữ | Bảng Shared Kernel `kernel.idempotency_records` (cột `scope` = mã module), ghi qua `IdempotencyService` dùng chung trong transaction nghiệp vụ của module — định nghĩa tại [data-dictionary §3](../09-database/data-dictionary.md#3-shared-kernel-schema-kernel) |
| Thời hạn | Đề xuất 24 giờ, quyết định mở ([transaction-strategy §5.1](../09-database/transaction-strategy.md)) |

### 6.3. Hành vi

| Trạng thái bản ghi | Hành vi | Mã |
|---|---|---|
| Không tồn tại | Tạo bản ghi `IN_PROGRESS` (unique), thực hiện nghiệp vụ, lưu status + body | — |
| `IN_PROGRESS` | Từ chối, client đợi rồi thử lại | 409 `GEN_IDEMPOTENCY_IN_PROGRESS` |
| `COMPLETED`, cùng hash | Trả lại **đúng** response đã lưu (kể cả lỗi 4xx nghiệp vụ), thêm header `Idempotent-Replayed: true` | Status gốc |
| `COMPLETED`, khác hash | Từ chối | 422 `GEN_IDEMPOTENCY_KEY_REUSED` |
| Lỗi 5xx giữa chừng | Bản ghi rollback cùng transaction → request sau được xử lý lại | — |
| Lỗi giữa chừng ở use case nhiều TX / có gọi provider (API-PAY-002, 004) | Bản ghi `IN_PROGRESS` đã commit; sau `locked_until` request lặp lại **tiếp tục** từ bản ghi nghiệp vụ có unique (payment/attempt), không tạo mới — [error-handling §5](../13-engineering/error-handling.md#5-idempotent-retry--luồng-xử-lý-idempotency-key) | — |
| Thiếu header | Từ chối | 400 `GEN_IDEMPOTENCY_KEY_REQUIRED` |

Ví dụ tạo hold an toàn khi retry:

```http
POST /api/v1/holds
Authorization: Bearer eyJ…
Idempotency-Key: 6f1c2a9e-3b7d-4c1e-9a55-0d2f8e4b7c10
X-Admission-Token: wrm_…
Content-Type: application/json

{ "performanceId": "0190f1c2-…", "performanceSeatIds": ["…", "…"] }
```

Mạng đứt sau khi server đã commit → client gửi lại cùng key → nhận lại `201` cùng `holdId`, không tạo hold thứ hai, không chiếm thêm ghế (INV-001, INV-002).

## 7. Đồng thời: optimistic lock (ETag / If-Match)

| Quy tắc | Nội dung |
|---|---|
| Nguồn version | Cột `version` (integer tăng mỗi lần ghi) của aggregate; trả ra ngoài qua header `ETag: "<version>"` và field `version` trong DTO chi tiết |
| Gửi lại | `PATCH`/`PUT` cấu hình gửi `If-Match: "<version>"` |
| Thiếu `If-Match` trên endpoint yêu cầu | 428 `<CODE>_PRECONDITION_REQUIRED` |
| Version lệch | **409** `<CODE>_VERSION_CONFLICT` kèm `currentVersion` — thống nhất theo [concurrency-strategy](../08-system-design/concurrency-strategy.md) |
| Không áp dụng | Hot path ghế (`performance_seats`) dùng conditional `UPDATE … WHERE status='AVAILABLE'` (ADR-012), không bắt client gửi version ghế |
| Bản nháp sơ đồ ghế (MOD-03) | Dùng `revision` cho bản nháp nhiều người sửa; lỗi `MAP_REVISION_CONFLICT` (409) |
| Cache tĩnh | `ETag` + `Cache-Control: public, max-age=31536000, immutable` cho hình học sơ đồ ghế đã publish (INV-008) — ETag ở đây là hash nội dung, không phải version ghi |

Hiện trạng module: mọi module dùng **409** `<CODE>_VERSION_CONFLICT` (chuẩn hóa 20/12/2026, xem [§14 API-CONV-01](#14-điểm-chưa-thống-nhất-giữa-module-và-quy-ước) và [error-codes §4.1](error-codes.md#41-optimistic-lock-version_conflict)).

## 8. Phân trang

| Quy tắc | Nội dung |
|---|---|
| Kiểu | Cursor (keyset) mặc định: `?cursor=<opaque>&limit=<n>` |
| `limit` | Mặc định 20, tối đa 100 ([coding-conventions §5](../13-engineering/coding-conventions.md)); vượt → 400 `GEN_VALIDATION_FAILED` |
| Cursor | Chuỗi opaque base64url mã hóa (khóa sắp xếp + `id`); client không tự tạo |
| Response | `{ "items": [...], "nextCursor": "…" \| null }`; `nextCursor = null` khi hết dữ liệu |
| Tổng số | Không trả `totalCount` mặc định (đắt trên bảng lớn như `performance_seats` 50.000 dòng, `domain_events`); endpoint báo cáo cần tổng thì trả trong tài nguyên tổng hợp riêng |
| Ổn định | Sắp xếp luôn kết thúc bằng `id` để không trùng/sót khi dữ liệu thay đổi |
| Ngoại lệ | Snapshot trạng thái ghế `GET /performances/{id}/seats` trả **toàn bộ** (nén, có `seq`) + delta `…/seats/changes?fromSeq=` — không phân trang |

## 9. Lọc, sắp xếp, tìm kiếm

| Quy tắc | Ví dụ |
|---|---|
| Lọc bằng query param cùng tên field DTO | `GET /organizer/performances/{id}/orders?status=PAID&cursor=&limit=50` |
| Nhiều giá trị: lặp tham số hoặc phân tách dấu phẩy — chọn **phân tách dấu phẩy** | `?status=PAID,CANCELLED` |
| Khoảng thời gian: hậu tố `From`/`To`, nửa mở `[from, to)` | `?createdFrom=2026-12-01T00:00:00Z&createdTo=2026-12-02T00:00:00Z` |
| Sắp xếp: `sort=<field>` tăng, `sort=-<field>` giảm; chỉ các field có index ([indexing-strategy](../09-database/indexing-strategy.md)) | `?sort=-createdAt` |
| Tìm kiếm văn bản: `q` | `GET /events?q=hòa nhạc` |
| Field không hỗ trợ | 400 `GEN_VALIDATION_FAILED` (không âm thầm bỏ qua) |

## 10. Rate limit

| Điểm | Ngưỡng đề xuất (chốt sau đo tải — mục tiêu nghiên cứu, chưa đo) | Nguồn |
|---|---|---|
| Đăng nhập sai theo tài khoản | Khóa tạm (423 `ACC_TEMPORARILY_LOCKED`) | BR-ACC-006 (MOD-01) |
| Đăng nhập theo IP/email, đăng ký, refresh, quên mật khẩu | 429 `ACC_RATE_LIMITED` (quên mật khẩu vẫn trả 202) | BR-ACC-029 (MOD-01) — nguồn duy nhất của ngưỡng; tóm tắt tại [authentication-security §4](../15-security/authentication-security.md#4-rate-limit-và-lockout) |
| Vào phòng chờ | 5 / phút / visitor, 30 / phút / ipHash; poll theo `pollAfterSeconds` 5–30 s | BR-WRM-012 |
| Tạo/giải phóng hold | Theo BR-BKG-024 → 429 `BKG_RATE_LIMITED` | MOD-04 |
| Quét check-in | 120 / phút / thiết bị; token QR 30 / giờ / vé | BR-TKT-026 |
| Callback simulator | 60 / phút / IP | MOD-08 |
| Gợi ý ghế, phân mảnh | 60 / phút | MOD-17, MOD-18 |
| Xuất báo cáo | ≤ 5 export / giờ | API-EVT-040 |

Response 429 luôn có `Retry-After` (giây) và problem+json; header thông tin `RateLimit-Limit`, `RateLimit-Remaining`, `RateLimit-Reset` (draft IETF) — đề xuất, không bắt buộc ở Phase 1–2. Bộ đếm phải chạy được khi chưa có Redis (PostgreSQL hoặc bộ nhớ 1 instance — ADR-008).

## 11. Tác vụ bất đồng bộ (job)

Thao tác chạy lâu (hoàn tiền hàng loạt 10.000 giao dịch — mục tiêu nghiên cứu, tối ưu toàn cục GSO, chạy mô phỏng TWN, load test LAB, replay TTM, xuất báo cáo) theo mẫu:

1. `POST` tạo job → `202 Accepted` + `Location: /…/{jobId}` + body `{ "id": "…", "status": "QUEUED" }`.
2. Client theo dõi qua `GET /…/{jobId}` **hoặc** WebSocket (`refund_batch.progress`, `simulation.run_progress`, `lab.run_metrics`, `ttm.replay_progress`) — [websocket-events](websocket-events.md).
3. Hủy: `POST /…/{jobId}/cancel` khi trạng thái cho phép.
4. Kết quả lớn (CSV, Parquet) qua link ký hạn (đề xuất 24 giờ), không nhúng trong JSON.

## 12. Service interface nội bộ

Gọi đồng bộ giữa module trong cùng process (ADR-001) qua `index.ts` public API của context, ví dụ API-BKG-020 `createSystemHold`, API-BKG-021 `prepareInventory(performanceId)`. Quy ước:

- Tham số/giá trị trả về là kiểu TypeScript, không HTTP; lỗi là domain error có `code` cùng danh mục [error-codes](error-codes.md).
- Không mở transaction thay module khác, trừ ngoại lệ đã ghi trong [transaction-strategy §4](../09-database/transaction-strategy.md).
- Phản ứng sau commit dùng domain event qua outbox, không gọi đồng bộ ([domain-events](domain-events.md)).

## 13. Header chuẩn

| Header | Hướng | Dùng cho |
|---|---|---|
| `Authorization: Bearer <JWT>` | Request | Mọi route không công khai (Current: route có middleware `requireUser`) — [authentication.md](authentication.md) |
| Cookie refresh (`HttpOnly; Secure; SameSite=Strict; Path=/api/v1/auth`) | Cả hai | Chỉ `/auth/refresh`, `/auth/logout` |
| `Idempotency-Key` | Request | §6 |
| `If-Match` / `ETag` | Cả hai | §7 |
| `X-Admission-Token` | Request | Route mua vé khi suất diễn bật phòng chờ (MOD-05 cấp → MOD-04/06/15/18 kiểm) |
| `X-Device-Key` | Request | Thiết bị tin cậy khi đăng nhập (API-ACC-004) |
| `X-Sim-Signature`, `X-Sim-Timestamp` | Request | Callback payment simulator (ADR-013) |
| `traceparent` | Cả hai | W3C Trace Context (OpenTelemetry) |
| `X-Request-Id` | Cả hai | Client gửi hoặc server sinh; ghi vào log JSON (MOD-14) |
| `Retry-After` | Response | 429, 503 |
| `Location` | Response | 201, 202 |
| `Idempotent-Replayed: true` | Response | Response trả lại từ bản ghi idempotency |
| `Accept-Language` | Request | Mặc định `vi`; giai đoạn đầu chỉ có thông điệp tiếng Việt |

## 14. Điểm chưa thống nhất giữa module và quy ước

| # | Vấn đề | Hiện trạng | Đề xuất |
|---|---|---|---|
| API-CONV-01 | HTTP status cho version lệch | **Đã xử lý (20/12/2026):** mọi module trả 409 `<CODE>_VERSION_CONFLICT` (FAE, LAB, PAY, PRC, SSA, TKT, TWN chuyển từ 412; GSO, RCV, TTM bổ sung mã; biến thể `SSA_POLICY_…`, `TWN_RUN_…`, `TWN_SCENARIO_…`, `FRG_POLICY_…`, `WRM_CONCURRENT_UPDATE` gộp về `<CODE>_VERSION_CONFLICT`) | Ngoại lệ có chủ đích: MOD-03 `MAP_REVISION_CONFLICT` 409 cho revision bản nháp (§7) |
| API-CONV-02 | Tên mã dùng lại Idempotency-Key | **Đã xử lý:** một mã `GEN_IDEMPOTENCY_KEY_REUSED` 422 (cùng key, payload khác) thay cho `GEN_IDEMPOTENCY_KEY_MISMATCH` và các mã module `BKG_/GSO_/PAY_/LAB_/TWN_IDEMPOTENCY_KEY_REUSED`, `RCV_IDEMPOTENCY_MISMATCH`, `RSL_IDEMPOTENCY_CONFLICT` (LAB/TWN đổi 409 → 422) | Middleware idempotency dùng chung sinh mã |
| API-CONV-03 | Mã idempotency theo module | **Đã xử lý:** `BKG_IDEMPOTENCY_IN_PROGRESS`, `PAY_REQUEST_IN_PROGRESS` → `GEN_IDEMPOTENCY_IN_PROGRESS` 409; `AIM_/BKG_/FAE_/RSL_IDEMPOTENCY_KEY_REQUIRED` → `GEN_IDEMPOTENCY_KEY_REQUIRED` 400 | — |
| API-CONV-04 | Rate limit đăng nhập | **Đã xử lý:** ngưỡng chỉ định nghĩa ở MOD-01 BR-ACC-006 (lockout) và BR-ACC-029 (rate limit, mức chặt hơn), mã `ACC_RATE_LIMITED` cho route `/auth/*`; 15-security, [authentication §7](authentication.md#7-rate-limit-và-lockout) và §10 chỉ tham chiếu | — |
| API-CONV-05 | Validation 400 vs 422 | **Đã xử lý một phần:** BKG/PAY/TKT `*_VALIDATION_FAILED` thống nhất 400. `ACC_/EVT_/MAP_VALIDATION_FAILED` giữ 422 vì là validation nghiệp vụ của module (khác `GEN_VALIDATION_FAILED` 400 sai định dạng) — mỗi mã chỉ có một status | Quy ước: sai định dạng 400, vi phạm nghiệp vụ 422 với mã nghiệp vụ riêng |
| API-CONV-06 | Tiền tố `/api/v1` trong bảng endpoint | Chỉ MOD-06 ghi `/api/v1/...`, module khác ghi tương đối | Ghi tương đối khi viết OpenAPI |

Danh mục chi tiết: [error-codes §4](error-codes.md#4-quy-tắc-chuẩn-hóa-mâu-thuẫn-và-trùng-lặp).

## 15. Liên kết

[api-overview](api-overview.md) · [authentication](authentication.md) · [authorization](authorization.md) · [error-codes](error-codes.md) · [websocket-events](websocket-events.md) · [domain-events](domain-events.md) · [integration-events](integration-events.md) · [transaction-strategy](../09-database/transaction-strategy.md)

## Kiểm tra contract theo từng API

Nối API ID với features, validations, roles-permissions, business-rules, data-model và test-cases của module. Trước khi chuyển In Review, ghi rõ method, đường dẫn, scope theo tài nguyên thực, header, path/query/body (hoặc không áp dụng), ràng buộc và ví dụ request/response của từng nhánh thay đổi trạng thái. Kiểm tra status, mã lỗi, ghi DB, outbox và kết quả retry. Không suy quyền từ màn hình. [OpenAPI](openapi.json) mô tả phần Identity hiện có. Các route Planned khác dùng đặc tả module, chưa coi là đã có schema chạy được.

Ví dụ API-BKG-003, Customer có PERM-BKG-002, phòng chờ tắt, POST /api/v1/holds với Bearer và Idempotency-Key mới, không có query.

```json
{
  "performanceId": "01950000-0000-7000-8000-000000000001",
  "performanceSeatIds": [],
  "zoneItems": [{"zoneInventoryId": "01950000-0000-7000-8000-000000000002", "quantity": 2}]
}
```

Khi tạo thành công, HTTP 201. Dữ liệu minh họa cho một khu giá 100.000 VND mỗi vé.

```json
{
  "holdId": "01950000-0000-7000-8000-000000000003",
  "status": "ACTIVE",
  "holdType": "CUSTOMER",
  "performanceId": "01950000-0000-7000-8000-000000000001",
  "salesPhaseId": "01950000-0000-7000-8000-000000000004",
  "expiresAt": "2026-12-21T03:05:00Z",
  "serverNow": "2026-12-21T03:00:00Z",
  "seats": [],
  "zoneItems": [{"zoneInventoryId": "01950000-0000-7000-8000-000000000002", "quantity": 2, "indicativePrice": 100000}],
  "indicativeTotal": 200000
}
```

Kiểm tra một dòng giữ khu, hai khóa giá, một outbox tạo hold. Gửi lại cùng key không tăng số lượng. Cùng key đổi quantity phải bị từ chối 422 GEN_IDEMPOTENCY_KEY_REUSED. Nếu chỉ còn một suất và gửi yêu cầu mới hợp lệ từ khách khác, trả 409 BKG_ZONE_SOLD_OUT, không giữ một phần. Đối chiếu [hợp đồng BKG](../06-modules/04-booking-engine/api-specification.md).

## 16. Timeout, correlation và trạng thái thực thi (Phase 3, 21/12/2026)

| Chủ đề | Đích | Current (Backend) | Trạng thái |
|---|---|---|---|
| Correlation | `X-Request-Id` nhận hoặc sinh ở middleware đầu tiên, gắn vào log, problem+json (`traceId`) và envelope outbox (`correlationId`) | Đã có cho log và problem+json ([request-id.ts](../../Backend/src/shared/presentation/http/request-id.ts)); outbox chưa có | Middleware đầu tiên trong `shared/presentation/http` |
| Timeout DB | `SET LOCAL lock_timeout` / `statement_timeout` trong TX hot path (BKG T1 2 s / 5 s) | Chưa đặt | Proposed |
| Timeout provider | `payment.provider_timeout_seconds` 30 s (BR-PAY-024); hết giờ → attempt `TIMED_OUT`, HTTP trả 202 `PENDING`, không lỗi 5xx | Chưa có MOD-08 | Approved (BR) |
| Timeout HTTP server | Mặc định Node (`requestTimeout` 300 s); không dựa vào nó cho nghiệp vụ | Mặc định | Current |
| Rate limit | §10 | Chưa có bộ đếm nào (kể cả BR-ACC-029 của `/auth/*`) | Proposed — nợ của MOD-01 |
| Versioning | §3, `/api/v1` | `app.use('/api/v1', router)` | Current |

## 17. API nghiệp vụ chính — actor, transaction, idempotency, retry

Chỉ dùng ID có sẵn trong `api-specification.md` của module; mọi dòng **Planned** trừ khi ghi khác. Internal = port in-process, không có HTTP.

| Bước | API (ID — endpoint) | Actor / permission | Ranh giới transaction | Idempotency | Retry của client |
|---|---|---|---|---|---|
| Suất diễn của sự kiện | API-EVT-015 `GET /catalog/events/{slug}` | Guest, PERM-EVT-001 | Đọc (cache 10 s) | — | An toàn |
| Hình học sơ đồ | API-MAP-016 `GET /performances/{performanceId}/seat-map` | Guest, PERM-MAP-009 | Đọc, cache immutable (INV-008) | — | An toàn |
| Trạng thái ghế | API-BKG-001 snapshot, API-BKG-002 delta + WS `seat.status_changed` | Guest, PERM-BKG-001 | Đọc, không khóa | — | An toàn |
| Gợi ý ghế | API-SSA-001 `POST /performances/{performanceId}/seat-suggestions` | Customer, PERM-SSA-001 | T1 của SSA, không đổi tồn kho | Không cần | Gửi lại = request mới, tính rate limit |
| Giữ ghế | API-BKG-003 `POST /holds` | Customer, PERM-BKG-002 (+ `X-Admission-Token`) | BKG T1, all-or-nothing | Bắt buộc | Cùng key khi lỗi mạng/5xx; **không** retry 409 `BKG_SEAT_UNAVAILABLE` |
| Nhả ghế | API-BKG-008 `DELETE /holds/{holdId}`, API-BKG-007 một ghế | Customer, PERM-BKG-003 | BKG T6 / T2 | Tự nhiên (state guard) | An toàn; bị chặn khi hold `PAYMENT_PENDING` |
| Tạo đơn | API-BKG-009 `POST /orders` | Customer, PERM-BKG-004 | BKG T3 | Bắt buộc + unique `orders.hold_id` | Cùng key |
| Xác nhận checkout | API-BKG-029 `POST /orders/{orderId}/checkout` | Customer, PERM-BKG-021 | BKG T11 | Bắt buộc | Cùng key; 409 `BKG_PRICE_CHANGED` cần người dùng xác nhận lại (key mới) |
| Bắt đầu thanh toán | API-PAY-004 `POST /orders/{orderId}/payments` → Internal API-BKG-022 `beginPayment` | Customer, PERM-PAY-003 | Nhiều TX: BKG T4 → PAY ghi payment/attempt → gọi provider **ngoài TX** → (ví) TX-1 | Bắt buộc + partial unique `payments` (`PENDING`, `SUCCEEDED`) | Cùng key; timeout → đọc API-PAY-005, không tạo key mới |
| Webhook provider | API-PAY-006 `POST /payments/simulator/callbacks` | Provider, HMAC (không JWT) | PAY TX-2 | `(provider, eventId)` trong `provider_webhook_events` + `UPDATE … WHERE status='PENDING'` | Provider gửi lại tự do; trùng → 204 |
| Trạng thái thanh toán | API-PAY-005 `GET /payments/{paymentId}` (`refresh=true` gọi `getStatus` ≤ 1 lần/10 s) | Owner PERM-PAY-004; Accountant/Operator 005/006 | Đọc; `refresh` áp kết quả qua đúng đường TX-2 | — | An toàn |
| Vé | API-TKT-001 `GET /me/tickets`, API-TKT-002 | Customer, PERM-TKT-001 | Đọc | — | An toàn |
| Kiểm vé / check-in | API-TKT-011 `POST /staff/scans/verify` (đọc), API-TKT-012 `POST /staff/checkins` | Staff, PERM-TKT-011/012 + assignment còn hiệu lực | Một TX, `UPDATE … WHERE status` (INV-006) | `scanId` | Cùng `scanId` |
| Hoàn tiền | API-PAY-008 `POST /orders/{orderId}/refund-requests` (Customer), API-PAY-009 `POST /refunds` (nghiệp vụ) | PERM-PAY-008 / PERM-PAY-009 | TX tạo refund; duyệt qua engine MOD-01; chi tiền bởi worker sau bằng chứng TKT (BR-PAY-014) | Bắt buộc | Cùng key |

Port nội bộ liên quan (không public): API-BKG-020, 021, 022; API-PAY-021, 052; phản ứng sau commit đi bằng domain event qua outbox (`payment.payment.succeeded/failed`, `booking.order.paid`, `payment.refund.approved/succeeded`). Tên `BookingPort.getPayableOrder / markPaymentPending / releasePaymentPending` trong tài liệu PAY cũ đã quy về API-BKG-022 + event ([PAY state-machine §11](../06-modules/08-wallet-payment/state-machine.md#11-trạng-thái-ghế-liên-quan-thanh-toán-tham-chiếu-mod-04-sở-hữu)).

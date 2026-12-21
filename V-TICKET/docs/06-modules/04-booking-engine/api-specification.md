# API Specification — MOD-04 Booking Engine

> **Tất cả: Planned** (chưa có endpoint chạy thật). Quy ước: [api-conventions.md](../../10-api/api-conventions.md), lỗi RFC 9457 + `code` ([error-codes.md](../../10-api/error-codes.md)), WebSocket ([websocket-events.md](../../10-api/websocket-events.md)), domain events ([domain-events.md](../../10-api/domain-events.md)).
> Base `/api/v1`, JSON camelCase, tiền VND số nguyên, thời gian ISO-8601 UTC. Auth: JWT Bearer (ADR-011). Mọi response kèm `serverNow` khi liên quan tới thời hạn.

## 1. Danh mục

| API | Method | Endpoint | Permission | Idempotency | Status |
|---|---|---|---|---|---|
| API-BKG-001 | GET | `/performances/{performanceId}/seats` | PERM-BKG-001 | — | Planned |
| API-BKG-002 | GET | `/performances/{performanceId}/seats/changes` | PERM-BKG-001 | — | Planned |
| API-BKG-003 | POST | `/holds` | PERM-BKG-002 | **Bắt buộc** | Planned |
| API-BKG-004 | GET | `/holds/{holdId}` | PERM-BKG-006 | — | Planned |
| API-BKG-005 | GET | `/me/holds/active` | PERM-BKG-006 | — | Planned |
| API-BKG-006 | POST | `/holds/{holdId}/items` | PERM-BKG-002 | **Bắt buộc** | Planned |
| API-BKG-007 | DELETE | `/holds/{holdId}/items/{performanceSeatId}` | PERM-BKG-003 | Tự nhiên (DELETE) | Planned |
| API-BKG-008 | DELETE | `/holds/{holdId}` | PERM-BKG-003 | Tự nhiên | Planned |
| API-BKG-009 | POST | `/orders` | PERM-BKG-004 | **Bắt buộc** | Planned |
| API-BKG-010 | GET | `/orders/{orderId}` | PERM-BKG-006 / 007 / 008 | — | Planned |
| API-BKG-011 | POST | `/orders/{orderId}/cancel` | PERM-BKG-005 | Tự nhiên (state guard) | Planned |
| API-BKG-012 | GET | `/me/orders` | PERM-BKG-006 | — | Planned |
| API-BKG-013 | GET | `/organizer/performances/{performanceId}/orders` | PERM-BKG-007 | — | Planned |
| API-BKG-014 | GET | `/performances/{performanceId}/inventory-summary` | PERM-BKG-016 | — | Planned |
| API-BKG-015 | POST | `/performances/{performanceId}/seat-blocks` | PERM-BKG-009 | Khuyến nghị | Planned |
| API-BKG-016 | POST | `/performances/{performanceId}/seat-blocks/release` | PERM-BKG-010 | Khuyến nghị | Planned |
| API-BKG-017 | GET | `/ops/booking/anomalies` | PERM-BKG-008 | — | Planned |
| API-BKG-018 | POST | `/ops/booking/reconciliations` | PERM-BKG-012 | **Bắt buộc** | Planned |
| API-BKG-019 | POST | `/ops/holds/{holdId}/force-release` | PERM-BKG-011 | Tự nhiên | Planned |
| API-BKG-020 | Internal | `SeatHoldService.createSystemHold / convertRecoveryHold / handoverAllocationHold / releaseSystemHold` | PERM-BKG-013 | `requestId` | Planned |
| API-BKG-021 | Internal | `InventoryService.prepareInventory(performanceId)` | PERM-BKG-015 | Tự nhiên | Planned |
| API-BKG-022 | Internal | `BookingPaymentPort.beginPayment(orderId, paymentId)` | Service MOD-08 | Tự nhiên theo `paymentId` | Planned |
| API-BKG-023 | GET | `/performances/{performanceId}/zones` | PERM-BKG-001 | — | Planned |
| API-BKG-024 | PUT | `/holds/{holdId}/zone-items/{zoneInventoryId}` | PERM-BKG-002 | Tự nhiên (PUT giá trị tuyệt đối); `Idempotency-Key` khuyến nghị | Planned |
| API-BKG-025 | POST | `/holds/{holdId}/swap` | PERM-BKG-002 | **Bắt buộc** | Planned |
| API-BKG-026 | PUT | `/orders/{orderId}/attendees` | PERM-BKG-021 | `If-Match` (version) | Planned |
| API-BKG-027 | POST | `/orders/{orderId}/vouchers` | PERM-BKG-021 | **Bắt buộc** | Planned |
| API-BKG-028 | DELETE | `/orders/{orderId}/vouchers/{code}` | PERM-BKG-021 | Tự nhiên (state guard) | Planned |
| API-BKG-029 | POST | `/orders/{orderId}/checkout` | PERM-BKG-021 | **Bắt buộc** | Planned |
| API-BKG-030 | GET | `/ops/orders` | PERM-BKG-008 | — | Planned |
| API-BKG-031 | POST | `/ops/booking/anomalies/{anomalyId}/actions` | PERM-BKG-020 | **Bắt buộc** | Planned |
| API-BKG-032 | POST | `/organizer/performances/{performanceId}/invitations` | PERM-BKG-019 | **Bắt buộc** | Planned |

Internal = service interface trong Modular Monolith (ADR-001), không public qua HTTP.
API-BKG-023..032 bổ sung theo đặc tả v2 (FEAT-BKG-019..029). Endpoint API-BKG-001, 002, 003, 009, 012, 013, 014, 015, 016, 017, 018, 020, 021, 022 được mở rộng tại chỗ (ghi "Đặc tả v2").

## 2. Đặc tả chi tiết

### API-BKG-001 — Snapshot trạng thái ghế

| Mục | Nội dung |
|---|---|
| Auth | Không bắt buộc (Guest được phép) |
| Params | `performanceId` (uuid, path); `sectionCode` (query, tùy chọn — tải theo khu) |
| Response 200 | `{ performanceId, epoch, asOfSeq, serverNow, seats: [{ id, status, version, ticketTierId, viewRestricted }], zones: [{ zoneInventoryId, sectionCode, ticketTierId, available }], activePhase: { salesPhaseId, name, tierIds, requiresCode, endsAt } }` — `status` là trạng thái **hiệu lực** (HELD của hold đã quá hạn trả `AVAILABLE`), một trong 8 giá trị chuẩn. Đặc tả v2: Guest/Customer nhận đủ 8 giá trị nhưng không có `blockReason`/`reservedFor`; role vận hành trong scope thêm `?detail=ops` để nhận các trường này |
| Validation | Performance tồn tại, trạng thái `ON_SALE`/`SALES_PAUSED`/`SALES_CLOSED` |
| BR | BR-BKG-017, BR-BKG-018 |
| Errors | 404 `BKG_PERFORMANCE_NOT_FOUND`; 409 `BKG_INVENTORY_NOT_READY` |
| Cache | `Cache-Control: no-store`; nén gzip/br; 50.000 ghế ≈ payload nén mục tiêu ≤ 1 MB (mục tiêu, chưa đo) |
| Transaction | Đọc, không khóa |

### API-BKG-002 — Delta bù

| Mục | Nội dung |
|---|---|
| Params | `afterSeq` (int ≥ 0, bắt buộc), `epoch` (bắt buộc từ đặc tả v2), `limit` (1..1000, mặc định 500) |
| Response 200 | `{ epoch, fromSeq, toSeq, changes: [{ seq, seatId, status, version }], zoneChanges: [{ seq, zoneInventoryId, available }] }` |
| Errors | 410 `BKG_SEQUENCE_TOO_OLD` (client tải lại API-BKG-001); 410 `BKG_EPOCH_CHANGED` (máy chủ khởi động lại — BR-BKG-045) |
| BR | BR-BKG-018 |

### API-BKG-003 — Tạo hold

| Mục | Nội dung |
|---|---|
| Headers | `Authorization`, `Idempotency-Key` (bắt buộc), `X-Admission-Token` (khi phòng chờ bật) |
| Body | `{ "performanceId": "uuid", "performanceSeatIds": ["uuid", ...], "zoneItems": [{ "zoneInventoryId": "uuid", "quantity": 2 }], "seatGroups": [{ "groupKey": "g1", "seatIds": ["uuid"], "keepTogether": true, "requireAdjacent": true }], "presaleCode": "FANCLUB24", "allocationRequestId": "uuid?", "optionId": "string?" }` — cần ít nhất một ghế hoặc một `zoneItems`; ghế trong `seatGroups` phải có trong `performanceSeatIds` |
| Response 201 | `{ holdId, status: "ACTIVE", holdType: "CUSTOMER", performanceId, salesPhaseId, expiresAt, serverNow, seats: [{ id, sectionCode, rowLabel, seatNumber, ticketTierId, indicativePrice, groupKey, viewRestricted }], zoneItems: [{ zoneInventoryId, quantity, indicativePrice }], indicativeTotal }` |
| Validation | 1..`order.max_tickets` ghế, không trùng, UUID hợp lệ — [validations.md](validations.md) |
| BR | BR-BKG-001..005, 007..011, 024, 032..035 |
| Errors | 400 `BKG_VALIDATION_FAILED`, 400 `GEN_IDEMPOTENCY_KEY_REQUIRED`, 401, 403 `BKG_ADMISSION_REQUIRED`, 409 `BKG_SEAT_UNAVAILABLE` (`unavailableSeatIds`), 409 `BKG_ACTIVE_HOLD_EXISTS` (`holdId`), 409 `BKG_SALES_NOT_OPEN`, 409 `GEN_IDEMPOTENCY_IN_PROGRESS`, 422 `BKG_MAX_TICKETS_EXCEEDED`, 422 `BKG_MIXED_PERFORMANCE`, 422 `BKG_SEAT_NOT_FOUND`, 422 `GEN_IDEMPOTENCY_KEY_REUSED`, 429 `BKG_RATE_LIMITED`, 503 `BKG_TEMPORARILY_UNAVAILABLE`; đặc tả v2: 409 `BKG_ZONE_SOLD_OUT` (`available`), 422 `BKG_ZONE_NOT_FOUND`, 422 `BKG_SALES_PHASE_NOT_ELIGIBLE`, 422 `BKG_PHASE_LIMIT_EXCEEDED`, 403 `BKG_PRESALE_CODE_INVALID`, 409 `BKG_QUOTA_EXCEEDED`, 422 `BKG_GROUP_NOT_ADJACENT` |
| Transaction | T1 ([data-model.md §4](data-model.md)) |

Ví dụ lỗi:

```json
{
  "type": "https://docs.v-ticket.local/errors/BKG_SEAT_UNAVAILABLE",
  "title": "Ghế không còn trống",
  "status": 409,
  "code": "BKG_SEAT_UNAVAILABLE",
  "detail": "1 trong 3 ghế đã được người khác giữ. Không ghế nào được giữ.",
  "unavailableSeatIds": ["0193f1c2-7a10-7c3e-9d2a-5b1e0f4a9c01"],
  "traceId": "4bf92f3577b34da6"
}
```

### API-BKG-004 — Chi tiết hold

| Mục | Nội dung |
|---|---|
| Response 200 | `{ holdId, status, holdType, expiresAt, paymentDeadlineAt, serverNow, seats[], orderId? }` (lazy expiry) |
| Errors | 404 `BKG_HOLD_NOT_FOUND` (không thuộc user) |

### API-BKG-005 — Hold đang hiệu lực của tôi

| Mục | Nội dung |
|---|---|
| Params | `performanceId` (bắt buộc) |
| Response | 200 như API-BKG-004; 204 nếu không có |
| Dùng cho | Đa tab (FEAT-BKG-010), reconnect (FEAT-BKG-013) |

### API-BKG-006 — Thêm ghế vào hold

| Mục | Nội dung |
|---|---|
| Headers | `Idempotency-Key` |
| Body | `{ "performanceSeatIds": ["uuid"] }` |
| Response 200 | Hold sau cập nhật; `expiresAt` **không đổi** |
| Errors | Như API-BKG-003 + 409 `BKG_HOLD_NOT_ACTIVE`, 409 `BKG_HOLD_HAS_ORDER` |
| Transaction | T2 |

### API-BKG-007 — Bỏ một ghế khỏi hold

| Mục | Nội dung |
|---|---|
| Response 200 | Hold sau cập nhật (nếu hết ghế → `status: RELEASED`) |
| Errors | 404 `BKG_HOLD_NOT_FOUND`, 409 `BKG_HOLD_PAYMENT_IN_PROGRESS`, 409 `BKG_HOLD_HAS_ORDER`, 409 `BKG_HOLD_NOT_ACTIVE`, 409 `BKG_GROUP_SPLIT_NOT_ALLOWED` (ghế thuộc nhóm `keepTogether`) |
| BR | BR-BKG-026, BR-BKG-034, BR-BKG-042 |

### API-BKG-008 — Giải phóng toàn bộ hold

| Mục | Nội dung |
|---|---|
| Response 200 | `{ holdId, status: "RELEASED", cancelledOrderId? }`; gọi lại trên hold đã RELEASED → 200 trạng thái hiện tại |
| Errors | 404, 409 `BKG_HOLD_PAYMENT_IN_PROGRESS` |
| Transaction | T6 |

### API-BKG-009 — Tạo đơn

| Mục | Nội dung |
|---|---|
| Headers | `Idempotency-Key` (bắt buộc) |
| Body | `{ "holdId": "uuid", "buyer": { "fullName": "Nguyễn Văn A", "email": "a@example.com", "phone": "+84901234567" } }` — mọi trường giá trong body bị **bỏ qua** |
| Response 201 | `{ orderId, orderCode, orderType: "STANDARD", status: "PENDING_PAYMENT", version, pricingVersion, items: [{ orderItemId, performanceSeatId?, zoneInventoryId?, ticketTierId, unitPrice, discountAmount, feeAmount, finalAmount }], subtotalAmount, discountAmount, feeAmount, feePolicyVersion, totalAmount, currency: "VND", attendeeInfoMode, expiresAt, serverNow }` — một item cho mỗi vé (ghế hoặc một đơn vị khu đứng) |
| BR | BR-BKG-003, 006, 007, 011, 012, 013, 039 |
| Errors | 404 `BKG_HOLD_NOT_FOUND`, 409 `BKG_HOLD_EXPIRED`, 409 `BKG_HOLD_TOO_CLOSE_TO_EXPIRY`, 409 `BKG_ORDER_ALREADY_EXISTS` (`orderId`), 409 `GEN_IDEMPOTENCY_IN_PROGRESS`, 422 `GEN_IDEMPOTENCY_KEY_REUSED`, 400 `BKG_VALIDATION_FAILED`, 503 `BKG_PRICING_UNAVAILABLE` |
| Transaction | T3 |

### API-BKG-010 — Chi tiết đơn

| Mục | Nội dung |
|---|---|
| Response 200 | Đơn + items (kèm `attendee*` theo quy tắc che PII) + `holdStatus` + `paymentStatus` (tóm tắt từ MOD-08) + `confirmedAt`, `appliedVoucherCode`, `orderType`, `refundableItemIds` (tóm tắt từ MOD-08, dùng cho nút "Yêu cầu hoàn vé" → SCR-PAY-004) |
| Scope | Customer: own; Organizer/Accountant: organization; ngoài scope → 404 (không lộ tồn tại); Operator/Admin: platform, PII che |

### API-BKG-011 — Hủy đơn

| Mục | Nội dung |
|---|---|
| Body | `{ "reason": "string ≤ 200" }` (tùy chọn) |
| Response 200 | `{ orderId, status: "CANCELLED" }` |
| Errors | 404, 409 `BKG_ORDER_NOT_CANCELLABLE`, 409 `BKG_HOLD_PAYMENT_IN_PROGRESS` |
| BR | BR-BKG-016, 026 |

### API-BKG-012 — Danh sách đơn của tôi

| Mục | Nội dung |
|---|---|
| Params | `status`, `period` (`UPCOMING`/`PAST`), `eventId`, `from`, `to`, `q` (mã đơn hoặc tên sự kiện, 2..64 ký tự), `cursor`, `limit` (1..100, mặc định 20) — đặc tả v2 (FEAT-BKG-027) |
| Response 200 | `{ items: [{ orderId, orderCode, eventName, performanceStartsAt, ticketCount, totalAmount, status, hasTickets }], nextCursor }` sắp xếp `createdAt DESC` (`UPCOMING`: `performanceStartsAt ASC`) |
| Errors | 422 `BKG_SEARCH_CRITERIA_INVALID` |

### API-BKG-013 — Đơn theo suất diễn (Organizer)

| Mục | Nội dung |
|---|---|
| Params | `status`, `q` (orderCode), `buyerEmail` (khớp chính xác), `seatLabel` (ví dụ `A-12-5`), `orderType`, `cursor`, `limit`; `format=csv` (xuất, audit) |
| Response 200 | Danh sách đơn, buyer theo quy tắc che PII của role |
| Errors | 404 `BKG_PERFORMANCE_NOT_FOUND` (suất diễn ngoài scope tổ chức — không lộ tồn tại); 403 `BKG_FORBIDDEN_SCOPE` (suất diễn trong scope nhưng role thiếu quyền, ví dụ Venue Manager mở tab đơn) |

### API-BKG-014 — Tổng hợp tồn kho

| Mục | Nội dung |
|---|---|
| Response 200 | `{ performanceId, totals: { available, held, paymentPending, sold, blocked, maintenance, reserved, recoveryHold }, byTier: [{ ticketTierId, ...8 bộ đếm }], blockedByReason: {...}, zones: [{ zoneInventoryId, capacity, held, sold, blocked, reserved, available }], byPhase: [{ salesPhaseId, held, sold }], lastInventorySyncAt, asOf }` |
| Ghi chú | Đếm bằng `GROUP BY` trên index; cache 2 giây (đọc nhiều lúc mở bán) |

### API-BKG-015 — Khóa ghế

| Mục | Nội dung |
|---|---|
| Body | `{ "performanceSeatIds": ["uuid"], "zoneItems": [{ "zoneInventoryId": "uuid", "quantity": 10 }], "targetStatus": "BLOCKED", "reason": "PRODUCTION", "reservedFor": null, "allocatedPhaseId": null, "note": "Vị trí đặt camera", "mode": "ALL_OR_NOTHING" }` — đặc tả v2: `targetStatus` ∈ `BLOCKED` (cần `reason`), `MAINTENANCE`, `RESERVED` (cần `reservedFor`); `zoneItems` khóa/để dành số lượng khu đứng (`blocked_qty`/`reserved_qty`); `allocatedPhaseId` chỉ service MOD-02 dùng (FEAT-BKG-021) |
| Response 200 | `{ changedCount, targetStatus, skipped: [{ seatId, currentStatus }] }` |
| Errors | 400 `BKG_REASON_REQUIRED`, 404 `BKG_PERFORMANCE_NOT_FOUND` (suất diễn/ghế ngoài scope), 403 `BKG_FORBIDDEN_SCOPE` (trong scope nhưng thiếu quyền khóa ghế), 403 `BKG_BLOCK_REASON_NOT_ALLOWED`, 409 `BKG_SEAT_NOT_BLOCKABLE`, 400 `BKG_RESERVED_FOR_REQUIRED`, 409 `BKG_ZONE_SOLD_OUT` (không đủ số lượng khu đứng), 422 (> 5.000 ghế) |
| BR | BR-BKG-022, 027, 030, 031 |
| Transaction | T7 |

### API-BKG-016 — Mở khóa ghế

| Mục | Nội dung |
|---|---|
| Body | `{ "performanceSeatIds": ["uuid"], "zoneItems": [], "fromStatus": "MAINTENANCE", "note": "..." }` — ghế về `AVAILABLE` từ `BLOCKED`/`MAINTENANCE`/`RESERVED` theo quyền của role |
| Response 200 | `{ unblockedCount, skipped[] }` |
| Errors | 403, 409 `BKG_SEAT_NOT_BLOCKED`, 409 `BKG_INCIDENT_NOT_RESOLVED` |

### API-BKG-017 — Danh sách anomaly

| Mục | Nội dung |
|---|---|
| Params | `type` (R1..R8, I1..I4), `category` (`LATE_PAYMENT`, `PAID_WITHOUT_TICKET`, `PAYMENT_STUCK`, `AMOUNT_MISMATCH`, `DUPLICATE_PAYMENT`, `INVARIANT_VIOLATION`), `status` (`OPEN`, `IN_REVIEW`, `RESOLVED`, `ESCALATED`), `performanceId`, `from`, `to`, `cursor` |
| Response 200 | `{ items: [{ anomalyId, category, ruleCode, status, holdId, orderId, orderCode, paymentId, detectedAt, assignee, allowedActions[], suggestedAction }], nextCursor }` — đặc tả v2: đọc từ bảng `order_anomalies` (FEAT-BKG-028) |

### API-BKG-018 — Chạy reconcile

| Mục | Nội dung |
|---|---|
| Headers | `Idempotency-Key` |
| Body | `{ "performanceId": "uuid?", "from": "...", "to": "...", "checks": ["ORDERS", "INVENTORY"], "orderId": "uuid?", "dryRun": true, "reason": "..." }` — `INVENTORY` chạy I1..I4 (FEAT-BKG-020); `orderId` giới hạn cho một đơn (hành động `RECONCILE` của FEAT-BKG-028) |
| Response 202 | `{ runId, status: "RUNNING" }`; kết quả xem qua API-BKG-017 + audit |
| Errors | 409 `BKG_RECONCILIATION_RUNNING`, 400 `BKG_REASON_REQUIRED` |

### API-BKG-019 — Force-release hold

| Mục | Nội dung |
|---|---|
| Body | `{ "reason": "10..500 ký tự", "incidentId": "uuid?" }` |
| Response 200 | `{ holdId, status: "RELEASED", endReason: "FORCE_RELEASED" }` |
| Errors | 400 `BKG_REASON_REQUIRED`, 409 `BKG_HOLD_PAYMENT_IN_PROGRESS` (payment PENDING ở MOD-08), 409 `BKG_HOLD_NOT_ACTIVE` |
| BR | BR-BKG-027; audit bắt buộc |

### API-BKG-020 — Internal: hold hệ thống

| Hàm | Input | Output / lỗi |
|---|---|---|
| `createSystemHold` | `performanceId, seatIds[], holdType (RECOVERY/ALLOCATION), ttlSeconds, sourceRef, requestId` | `holdId`; ghế `AVAILABLE → RECOVERY_HOLD` (RECOVERY) hoặc `AVAILABLE → HELD` (ALLOCATION) / `BKG_SEAT_UNAVAILABLE`, `BKG_TTL_OUT_OF_RANGE` |
| `convertRecoveryHold` | `holdId, originalOrderItemId` | Order item mới `CONFIRMED` (`replaces_item_id`), item cũ `REPLACED`, ghế mới `RECOVERY_HOLD → SOLD`; MOD-09 phát hành lại vé |
| `handoverAllocationHold` | `holdId, userId, seatIds[]` | Hold CUSTOMER mới (TTL chuẩn), hold cũ RELEASED (`HANDOVER`) cùng transaction |
| `releaseSystemHold` | `holdId, reason` | Hold RELEASED; ghế `RECOVERY_HOLD`/`HELD` → `AVAILABLE` |

### API-BKG-021 — Internal: khởi tạo tồn kho

`prepareInventory(performanceId)` → `{ totalSeats, available, blocked, zones: [{ zoneInventoryId, sectionCode, capacity }] }`; lỗi `BKG_SEAT_MAP_NOT_PUBLISHED`. Idempotent (`ON CONFLICT DO NOTHING`). Đặc tả v2: ghế `sellable = false` → `BLOCKED/NOT_FOR_SALE`; ghế che khuất → `AVAILABLE` + `view_restricted = true`; khu `STANDING` → `performance_zone_inventories`.

### API-BKG-022 — Internal: bắt đầu thanh toán

`beginPayment(orderId, paymentId)` → `{ paymentDeadlineAt }`; hold `ACTIVE → PAYMENT_PENDING`, ghế `HELD → PAYMENT_PENDING`, outbox `booking.hold.payment_started`; lỗi `BKG_HOLD_EXPIRED`, `BKG_ORDER_NOT_PAYABLE`, `BKG_ORDER_NOT_CONFIRMED` (đơn chưa qua API-BKG-029). Gọi lại cùng `paymentId` trả cùng kết quả.

### API-BKG-023 — Tồn kho khu đứng

| Mục | Nội dung |
|---|---|
| Auth | Không bắt buộc (Guest được phép) |
| Params | `performanceId` (path) |
| Response 200 | `{ performanceId, epoch, asOfSeq, zones: [{ zoneInventoryId, sectionCode, name, ticketTierId, capacity, available, indicativePrice }] }` — không trả `held`/`sold` chi tiết cho Guest/Customer |
| Errors | 404 `BKG_PERFORMANCE_NOT_FOUND`; 409 `BKG_INVENTORY_NOT_READY` |
| BR | BR-BKG-032 |
| Transaction | Đọc, không khóa; cache 1 giây |

### API-BKG-024 — Đặt số lượng vé khu đứng trong giỏ

| Mục | Nội dung |
|---|---|
| Headers | `Authorization`, `Idempotency-Key` (khuyến nghị), `If-Match` không cần (PUT đặt giá trị tuyệt đối) |
| Body | `{ "quantity": 3 }` — `0` = xóa khu khỏi giỏ |
| Response 200 | Hold sau cập nhật (`zoneItems`, `indicativeTotal`, `expiresAt` **không đổi**) |
| Validation | `quantity` 0..`order.max_tickets`; tổng vé giỏ ≤ max |
| BR | BR-BKG-032, BR-BKG-035, BR-BKG-042 |
| Errors | 404 `BKG_HOLD_NOT_FOUND`, 409 `BKG_HOLD_NOT_ACTIVE`, 409 `BKG_HOLD_HAS_ORDER`, 409 `BKG_ZONE_SOLD_OUT`, 422 `BKG_ZONE_NOT_FOUND`, 422 `BKG_MAX_TICKETS_EXCEEDED`, 422 `BKG_PHASE_LIMIT_EXCEEDED` |
| Transaction | T2 (khóa hold → dòng khu đứng) |

### API-BKG-025 — Đổi ghế trong giỏ

| Mục | Nội dung |
|---|---|
| Headers | `Idempotency-Key` (bắt buộc) |
| Body | `{ "releaseSeatIds": ["uuid"], "addSeatIds": ["uuid"], "groupKey": "g1?" }` |
| Response 200 | `{ holdId, swapCount, expiresAt, seats[], indicativeTotal, order?: { orderId, totalAmount, pricingVersion } }` |
| Validation | Hai danh sách 1..max, không giao nhau; `releaseSeatIds` thuộc hold |
| BR | BR-BKG-034, 035, 036 |
| Errors | 409 `BKG_SEAT_UNAVAILABLE` (giỏ không đổi), 409 `BKG_SWAP_LIMIT_EXCEEDED`, 409 `BKG_ORDER_CONFIRMED`, 409 `BKG_HOLD_PAYMENT_IN_PROGRESS`, 409 `BKG_GROUP_SPLIT_NOT_ALLOWED`, 422 `BKG_SEAT_NOT_IN_HOLD`, 404 `BKG_HOLD_NOT_FOUND` |
| Transaction | T9 ([data-model.md §4](data-model.md)) |

### API-BKG-026 — Cập nhật người tham dự

| Mục | Nội dung |
|---|---|
| Headers | `If-Match: "<orders.version>"` (bắt buộc) |
| Body | `{ "items": [{ "orderItemId": "uuid", "attendeeName": "Trần Thị B", "attendeeEmail": "b@example.com", "attendeePhone": "+84912345678" }] }` |
| Response 200 | Đơn sau cập nhật + `attendeeInfoComplete`, header `ETag` mới |
| BR | BR-BKG-037, 042, 044 |
| Errors | 404 `BKG_ORDER_NOT_FOUND`, 409 `BKG_ORDER_VERSION_CONFLICT`, 409 `BKG_ORDER_CONFIRMED`, 409 `BKG_HOLD_EXPIRED`, 428 `BKG_PRECONDITION_REQUIRED` (thiếu `If-Match`), 400 `BKG_VALIDATION_FAILED` |
| Transaction | T10 |

### API-BKG-027 — Áp voucher

| Mục | Nội dung |
|---|---|
| Headers | `Idempotency-Key` (bắt buộc), `If-Match` |
| Body | `{ "code": "SUMMER24" }` |
| Response 200 | `{ orderId, version, pricingVersion, appliedVoucherCode, items[], subtotalAmount, discountAmount, feeAmount, totalAmount }` |
| BR | BR-BKG-006, 038, 039, 044 |
| Errors | 422 `BKG_VOUCHER_REJECTED` (`reason` của MOD-07: `EXPIRED`, `USAGE_LIMIT_REACHED`, `BUDGET_EXHAUSTED`, `NOT_APPLICABLE`, `NOT_ELIGIBLE_USER`), 409 `BKG_VOUCHER_LIMIT_EXCEEDED`, 409 `BKG_ORDER_CONFIRMED`, 409 `BKG_ORDER_VERSION_CONFLICT`, 429 `BKG_RATE_LIMITED`, 503 `BKG_PRICING_UNAVAILABLE` |
| Transaction | T10 + `applyOffers(tx, …)` của MOD-07 (API-PRC-024) trong cùng transaction |

### API-BKG-028 — Gỡ voucher

| Mục | Nội dung |
|---|---|
| Response 200 | Như API-BKG-027 với `appliedVoucherCode = null`; gọi lại khi đã gỡ → 200 trạng thái hiện tại |
| Errors | 404 `BKG_ORDER_NOT_FOUND`, 409 `BKG_ORDER_CONFIRMED` |
| Transaction | T10 + MOD-07 giải phóng lượt dùng trong cùng transaction |

### API-BKG-029 — Xác nhận checkout

| Mục | Nội dung |
|---|---|
| Headers | `Idempotency-Key` (bắt buộc) |
| Body | `{ "pricingVersion": 3, "acceptTerms": true }` |
| Response 200 | `{ orderId, status, confirmedAt, totalAmount, nextAction: { "type": "PAYMENT", "paymentUrl": "/checkout/{orderId}/payment" } }`; đơn 0 đồng: `{ status: "PAID", nextAction: { "type": "COMPLETED", "orderUrl": "/me/orders/{orderId}" } }` |
| BR | BR-BKG-012, 037, 038, 039, 040, 043, 044 |
| Errors | 409 `BKG_PRICE_CHANGED` (body có bảng giá mới + `pricingVersion` mới), 422 `BKG_ATTENDEE_INFO_REQUIRED` (`missingItemIds`), 409 `BKG_HOLD_EXPIRED`, 409 `BKG_HOLD_TOO_CLOSE_TO_EXPIRY`, 409 `BKG_ORDER_NOT_CANCELLABLE` (đơn đã hủy/hết hạn), 400 `BKG_VALIDATION_FAILED` |
| Transaction | T11 (đơn 0 đồng: T11 + chuyển đổi như T5) |

Ví dụ lỗi:

```json
{
  "type": "https://docs.v-ticket.local/errors/BKG_PRICE_CHANGED",
  "title": "Giá vé đã thay đổi",
  "status": 409,
  "code": "BKG_PRICE_CHANGED",
  "detail": "Tổng thanh toán đổi từ 2.400.000đ thành 2.640.000đ. Vui lòng xem lại trước khi xác nhận.",
  "pricingVersion": 4,
  "totalAmount": 2640000,
  "traceId": "7ad1c03e9b2f4410"
}
```

### API-BKG-030 — Tìm kiếm đơn (Operations Center)

| Mục | Nội dung |
|---|---|
| Params | `orderCode`, `buyerEmail` (khớp chính xác), `buyerPhone` (E.164, khớp chính xác), `paymentId`, `performanceId`, `seatLabel`, `status`, `orderType`, `from`, `to`, `cursor`, `limit` (1..100) — cần ít nhất một tiêu chí định danh hoặc `performanceId` |
| Response 200 | `{ items: [{ orderId, orderCode, buyerEmailMasked, performanceId, eventName, status, totalAmount, createdAt, openAnomalyCount }], nextCursor }` |
| BR | BR-BKG-047 |
| Errors | 422 `BKG_SEARCH_CRITERIA_INVALID`, 403 (ADMIN thiếu `supportCaseId`) |
| Audit | Mọi lần gọi có tiêu chí PII ghi `audit_logs` (`action = booking.order.search`) |

### API-BKG-031 — Hành động trên đơn bất thường

| Mục | Nội dung |
|---|---|
| Headers | `Idempotency-Key` (bắt buộc) |
| Body | `{ "action": "REQUEST_REFUND", "reason": "Khách thanh toán sau khi hết hạn giữ ghế, xác nhận với MOD-08", "refundItemIds": ["uuid"], "supportCaseId": null }` |
| Response 200 | `{ anomalyId, status, resolution, result: { refundRequestId? , reconcileRunId?, investigationRef? } }` |
| BR | BR-BKG-027, 048 |
| Errors | 400 `BKG_REASON_REQUIRED`, 404 `BKG_ANOMALY_NOT_FOUND`, 409 `BKG_ANOMALY_ACTION_NOT_ALLOWED`, 409 `BKG_ANOMALY_CLOSED`, 502 `BKG_DOWNSTREAM_REJECTED` (MOD-08 từ chối, kèm `code` gốc) |
| Transaction | Cập nhật `order_anomalies` + audit + outbox trong một transaction; lời gọi MOD-08/MOD-09/MOD-20 qua port **trước** transaction, kết quả lưu sau (idempotent theo `Idempotency-Key`) |

### API-BKG-032 — Phát hành vé mời

| Mục | Nội dung |
|---|---|
| Headers | `Idempotency-Key` (bắt buộc) |
| Body | `{ "performanceSeatIds": ["uuid"], "zoneItems": [], "recipientEmail": "khachmoi@example.com", "orderType": "COMPLIMENTARY", "note": "Nhà tài trợ X" }` |
| Response 201 | `{ orderId, orderCode, orderType, status: "PAID", totalAmount: 0, seats[] }` |
| Response 202 | `{ orderId, status: "PENDING_PAYMENT", approvalRequired: true, approvalRequestId, expiresAt }` (vượt `invitation.approval_threshold_seats`) |
| BR | BR-BKG-030, 031, 041 |
| Errors | 404 `BKG_PERFORMANCE_NOT_FOUND` (ngoài scope), 403 `BKG_FORBIDDEN_SCOPE`, 409 `BKG_SEAT_NOT_RESERVED` (`seatIds`), 422 `BKG_RECIPIENT_NOT_FOUND`, 422 `BKG_MAX_TICKETS_EXCEEDED` (> `invitation.max_seats_per_order`) |
| Transaction | T12 |

## 3. WebSocket (namespace `/ws`)

| Event | Hướng | Room | Payload | Ghi chú |
|---|---|---|---|---|
| `seat.subscribe` | Client → Server | — | `{ performanceId, epoch?, lastSeq?, ops?: true }` | Server trả delta bù hoặc `seat.snapshot_required`; `ops: true` chỉ chấp nhận khi role có scope (Organizer/Venue Manager/Operator) → vào room `performance-ops:{id}` |
| `seat.status_changed` | Server → Client | `performance:{id}` | `{ performanceId, epoch, fromSeq, toSeq, changes: [{ seq, seatId, status, version }] }` — `status` ∈ `AVAILABLE, HELD, PAYMENT_PENDING, SOLD, BLOCKED, MAINTENANCE, RESERVED, RECOVERY_HOLD` | Gom 100 ms; ≤ 64 KB/message. Client Customer hiển thị theo nhóm: trống / đang giữ (`HELD`, `PAYMENT_PENDING`, `RECOVERY_HOLD`) / đã bán / không mở bán (`BLOCKED`, `MAINTENANCE`, `RESERVED`) |
| `seat.status_changed` (ops) | Server → Client | `performance-ops:{id}` | Như trên + `changes[].reason`, `changes[].reservedFor`, `changes[].holdType` | Không có `userId`/PII |
| `zone.availability_changed` | Server → Client | `performance:{id}` | `{ performanceId, epoch, seq, zones: [{ zoneInventoryId, available }] }` | Dùng chung chuỗi `seq` với ghế |
| `seat.snapshot_required` | Server → Client | `performance:{id}` | `{ performanceId, reason }` — `reason` ∈ `SEQUENCE_TOO_OLD`, `EPOCH_CHANGED` (máy chủ khởi động lại), `INVENTORY_RESYNCED` | Client gọi API-BKG-001 |
| `hold.status_changed` | Server → Client | `user:{userId}` | `{ holdId, status, expiresAt, paymentDeadlineAt, seatIds, zoneItems, swapCount }` | Đa tab/thiết bị, khôi phục sau tải lại |
| `hold.expiring` | Server → Client | `user:{userId}` | `{ holdId, expiresAt, secondsLeft: 60 }` | |
| `order.status_changed` | Server → Client | `user:{userId}` | `{ orderId, status, version, confirmedAt? }` | Cả thay đổi giá/voucher (version tăng) để tab khác tải lại |

Auth WS: JWT trong handshake; Guest chỉ subscribe room performance.

## 4. Domain events

| Event | Hướng | Payload chính | Consumer |
|---|---|---|---|
| `booking.hold.created` | Publish | `holdId, performanceId, userId?, holdType, seatIds, expiresAt` | MOD-05 (đánh dấu token), MOD-20, MOD-11 |
| `booking.hold.released` | Publish | `holdId, endReason, seatIds` | MOD-20, MOD-15, MOD-12 |
| `booking.hold.expired` | Publish | `holdId, endReason, seatIds` | MOD-20, MOD-11 |
| `booking.hold.converted` | Publish | `holdId, orderId` | MOD-20 |
| `booking.hold.payment_started` | Publish (canonical, đặc tả v2) | `holdId, orderId, paymentId, seatIds, zoneItems, paymentDeadlineAt` | MOD-20, MOD-11 |
| `booking.hold.expiring` | Publish (nội bộ module) | `holdId, userId, performanceId, expiresAt` | MOD-14 Notification Center (thông báo "sắp hết hạn giữ ghế" — template do BKG cung cấp) |
| `booking.hold.items_swapped` | Publish (nội bộ module) | `holdId, releasedSeatIds, addedSeatIds, swapCount` | MOD-20, MOD-17 |
| `booking.seat.status_changed` | Publish (canonical, đặc tả v2) | `performanceId, seatIds, fromStatus, toStatus, reason?, reservedFor?, actorId?, sourceRef?` — phát cho chuyển đổi khóa/bảo trì/để dành/phục hồi (`BLOCKED`, `MAINTENANCE`, `RESERVED`, `RECOVERY_HOLD`) | MOD-12, MOD-15, MOD-17, MOD-20 |
| `booking.order.created` | Publish | `orderId, userId, performanceId, orderType, totalAmount, expiresAt` | MOD-08 |
| `booking.order.checkout_confirmed` | Publish (nội bộ module) | `orderId, totalAmount, feePolicyVersion, pricingVersion, confirmedAt` | MOD-08 (chỉ tạo payment cho đơn đã xác nhận) |
| `booking.order.paid` | Publish | `orderId, orderType, userId, performanceId, paymentId?` (null với đơn 0 đồng), `items[{orderItemId, performanceSeatId?, zoneInventoryId?, attendeeName?}]` | MOD-09 (phát hành vé), MOD-07 (xác nhận lượt dùng voucher), MOD-14 (thông báo), MOD-05 (đóng lượt hàng chờ — cần `userId`, `performanceId`) |
| `booking.order.cancelled` | Publish | `orderId, reason` | MOD-08 (hủy payment PENDING) |
| `booking.order.expired` | Publish | `orderId` | MOD-08 |
| `booking.seat.blocked` / `booking.seat.unblocked` | Publish | `performanceId, seatIds, reason, actorId` | MOD-12, MOD-17, MOD-20 |
| `booking.inventory.materialized` | Publish (nội bộ module) | `performanceId, totalSeats, zoneCount` | MOD-02 |
| `booking.order.anomaly_detected` / `booking.order.anomaly_resolved` | Publish (nội bộ module) | `anomalyId, orderId, category, status` | MOD-14 (thông báo Operator), MOD-20 |
| `catalog.sales_phase.opened` / `catalog.sales_phase.closed` | Consume | | Mở ghế dành cho đợt; đóng đợt (FEAT-BKG-021) |
| `identity.approval.approved` / `identity.approval.rejected` | Consume | | Vé mời vượt ngưỡng, override đơn đoàn |
| `catalog.performance.sales_opened` | Consume | | Lưới an toàn khởi tạo tồn kho |
| `catalog.performance.sales_paused` / `sales_closed` | Consume | | Chặn hold mới |
| `catalog.performance.cancelled` | Consume | | Release hold, hủy đơn chờ |
| `payment.payment.succeeded` / `payment.payment.failed` / `payment.payment.cancelled` | Consume | | Chuyển đổi / trả hold (H4/H5; `cancelled` — Proposed, ADR-017; chỉ áp dụng khi `seat_holds.payment_id = paymentId`) |
| `payment.refund.succeeded` | Consume | | Đơn REFUNDED/PARTIALLY_REFUNDED, ghế theo BR-BKG-029 |
| `identity.user.locked` | Consume | | Release hold CUSTOMER của user |
| `recovery.offer.accepted` / `recovery.offer.declined` / `recovery.offer.expired` | Consume | | Convert / release hold RECOVERY (qua MOD-12 gọi API-BKG-020) |

## 5. Mã lỗi bổ sung theo đặc tả v2

| Code | HTTP | Ý nghĩa | API |
|---|---|---|---|
| `BKG_ZONE_SOLD_OUT` | 409 | Khu đứng không đủ chỗ | 003, 015, 024 |
| `BKG_ZONE_NOT_FOUND` | 422 | Khu không thuộc suất diễn | 003, 024 |
| `BKG_SALES_PHASE_NOT_ELIGIBLE` | 422 | Hạng vé/người dùng không thuộc đợt bán hiện hành | 003, 006, 024 |
| `BKG_PHASE_LIMIT_EXCEEDED` | 422 | Vượt `per_user_limit` của đợt | 003, 006, 024 |
| `BKG_PRESALE_CODE_INVALID` | 403 | Sai/thiếu mã presale | 003 |
| `BKG_QUOTA_EXCEEDED` | 409 | Bucket quota MOD-16 hết suất | 003, 006 |
| `BKG_GROUP_NOT_ADJACENT` | 422 | Nhóm yêu cầu liền kề nhưng không liền kề | 003, 025 |
| `BKG_GROUP_SPLIT_NOT_ALLOWED` | 409 | Bỏ/đổi lẻ ghế trong nhóm `keepTogether` | 007, 025 |
| `BKG_SWAP_LIMIT_EXCEEDED` | 409 | Vượt `hold.max_swaps` | 025 |
| `BKG_SEAT_NOT_IN_HOLD` | 422 | Ghế trả không thuộc hold | 025 |
| `BKG_ORDER_CONFIRMED` | 409 | Đơn đã xác nhận, không sửa được | 025, 026, 027, 028 |
| `BKG_ORDER_VERSION_CONFLICT` | 409 | `If-Match` lệch version | 026, 027 |
| `BKG_PRECONDITION_REQUIRED` | 428 | Thiếu `If-Match` | 026 |
| `BKG_ATTENDEE_INFO_REQUIRED` | 422 | Thiếu thông tin người tham dự | 029 |
| `BKG_VOUCHER_REJECTED` | 422 | MOD-07 từ chối voucher | 027 |
| `BKG_VOUCHER_LIMIT_EXCEEDED` | 409 | Vượt `order.max_vouchers` | 027 |
| `BKG_PRICE_CHANGED` | 409 | Giá đổi so với `pricingVersion` khách đã xem | 029 |
| `BKG_ORDER_NOT_CONFIRMED` | 409 | `beginPayment` cho đơn chưa xác nhận | 022 |
| `BKG_RESERVED_FOR_REQUIRED` | 400 | Để dành ghế thiếu `reservedFor` | 015 |
| `BKG_INVALID_SEAT_TRANSITION` | 409 | Chuyển trạng thái ghế ngoài bảng hợp lệ | 015, 016, 020 |
| `BKG_SEAT_NOT_RESERVED` | 409 | Phát hành vé mời từ ghế không `RESERVED` | 032 |
| `BKG_RECIPIENT_NOT_FOUND` | 422 | Người nhận vé mời không có tài khoản hợp lệ | 032 |
| `BKG_SEARCH_CRITERIA_INVALID` | 422 | Tiêu chí tìm kiếm không hợp lệ (mẫu PII, khoảng ngày quá dài) | 012, 013, 030 |
| `BKG_ANOMALY_NOT_FOUND` | 404 | Anomaly không tồn tại | 031 |
| `BKG_ANOMALY_ACTION_NOT_ALLOWED` | 409 | Hành động không hợp lệ với loại anomaly | 031 |
| `BKG_ANOMALY_CLOSED` | 409 | Anomaly đã `RESOLVED`/`ESCALATED` | 031 |
| `BKG_DOWNSTREAM_REJECTED` | 502 | Module đích (MOD-08/09/20) từ chối hành động | 031 |
| `BKG_EPOCH_CHANGED` | 410 | Luồng delta đã khởi động lại | 002 |

Danh mục lỗi toàn hệ thống: [error-codes.md](../../10-api/error-codes.md) (cần bổ sung các mã trên).

### Hợp đồng booking.order.paid cho vé ngồi và vé đứng

BKG gửi mỗi quyền vào cửa thành một item có `orderItemId` riêng. Đúng một trong `performanceSeatId` XOR `zoneInventoryId` có giá trị, cùng suất và đúng hạng của item. Zone giữ theo số lượng q phải chuyển q đơn vị từ held sang sold trong TX xác nhận, xuất q item khác ID. TKT kiểm tra scope, phát theo item, unique vé hợp lệ theo item và thêm unique theo ghế có số. Không unique theo zone. Thiếu cả hai, có cả hai hoặc sai suất thì dừng, đối soát, không đánh dấu xử lý thành công.

**Kiểm thử INV-002/009/014** — một ghế và hai vé cùng zone, giao lại event sau commit. Kỳ vọng ba vé hợp lệ, sold_qty của zone chỉ tăng hai, không có ghế giả.

## 6. Pseudocode backend cho API nóng — Proposed (Phase 3, 21/12/2026)

Không lặp lại SQL/khóa đã có: câu `UPDATE` có điều kiện ở [technical-design §3](technical-design.md#3-concurrency-control-p1-p2), bảng TX ở [data-model §4](data-model.md#4-transaction-boundaries), thứ tự khóa `orders → seat_holds → performance_seats`. Khung request (auth → Zod → use case → UoW → `problemHandler`) theo [coding-conventions §2.1](../../13-engineering/coding-conventions.md#21-vòng-đời-một-request--current-đọc-từ-code-mod-01-21122026).

### 6.1. HoldSeats — API-BKG-003, T1

| Mục | Nội dung |
|---|---|
| Input | `actor`, `Idempotency-Key`, `X-Admission-Token?`, body API-BKG-003 |
| Output | 201 hold (`holdId`, `expiresAt`, `serverNow`, ghế, khu) |
| Dependencies | `BookingUnitOfWork` (holds, seats, zones, idempotency, outbox), `CatalogPort` (policy, phase — cache 60 s), `AdmissionPort` (API-WRM-014), `PricingPort.lockPrices` (API-PRC-023, chạy trong T1 — ngoại lệ transaction-strategy §4), `RateLimiter` |
| Authz | `requireUser` + PERM-BKG-002; hold luôn thuộc `actor` |
| Rules | BR-BKG-001..011, 024, 032..035; INV-001, INV-014 |
| Tx boundary | Một TX T1; `SET LOCAL lock_timeout='2s', statement_timeout='5s'`; rate limit, Zod, policy, admission **trước** BEGIN |
| Complexity | k ≤ `order.max_tickets` (6): sort O(k log k) + k lần tra index PK; chỉ khóa k dòng ghế. 10.000 người một ghế: 1 bên thắng, còn lại 409 sau tối đa `lock_timeout` |

```text
holdSeats(actor, key, token, body):
  rateLimiter.consume(actor, body.performanceId)            # 429 BKG_RATE_LIMITED
  cmd = schema.parse(body)                                   # 400; 1..max, không trùng
  policy = catalog.salesPolicy(cmd.performanceId)            # 409 BKG_SALES_NOT_OPEN, phase/presale
  if policy.queueEnabled: admission.verify(token, actor, cmd.performanceId)   # 403
  return uow.transaction(tx =>
    rec = tx.idempotency.begin('BKG', actor, 'POST /holds', key, hash(cmd))
    if rec.replay: return rec.response                       # 409 IN_PROGRESS / 422 REUSED
    tx.holds.assertNoActive(actor, cmd.performanceId)        # 409 BKG_ACTIVE_HOLD_EXISTS (+ partial unique)
    hold = tx.holds.insert(ACTIVE, expiresAt = db_now() + policy.holdTtl)
    won = tx.seats.holdIfAvailable(cmd.performanceId, sort(cmd.seatIds), hold.id)   # technical-design §3
    if won.size < cmd.seatIds.size:
      throw 409 BKG_SEAT_UNAVAILABLE(unavailableSeatIds = cmd.seatIds − won)        # rollback toàn bộ
    tx.zones.reserve(cmd.zoneItems)                          # UPDATE … WHERE available >= q; thiếu → 409 BKG_ZONE_SOLD_OUT
    pricing.lockPrices(tx, hold)
    tx.outbox.add('booking.hold.created', …); tx.outbox.add('booking.seat.status_changed', …)
    return tx.idempotency.complete(rec, 201, view(hold)))
```

| Lỗi / recovery | Xử lý |
|---|---|
| Deadlock/serialization | Retry cả TX ≤ 3 lần trong `withTransaction` dùng chung ([error-handling §4](../../13-engineering/error-handling.md#4-retry)) |
| `lock_timeout` | 503 `BKG_TEMPORARILY_UNAVAILABLE` + `Retry-After`; client retry **cùng** key |
| Crash trước commit | Không còn gì; crash sau commit → client retry cùng key nhận lại 201 |
| Hold quá hạn | Sweeper T6 + kiểm lười khi đọc (technical-design §6) |

Test: integration PostgreSQL thật — N request song song cùng ghế → đúng 1 hold, 0 ghế có 2 hold (INV-001); hai yêu cầu chồng một phần → all-or-nothing; replay cùng key → cùng `holdId`; cùng key khác payload → 422; vượt rate limit → 429. Unit: giới hạn số vé, nhóm ghế liền kề.

### 6.2. CreateOrder + ConfirmCheckout — API-BKG-009 (T3), API-BKG-029 (T11)

| Mục | Nội dung |
|---|---|
| Input | T3: `holdId`, `buyer`; T11: `orderId`, `pricingVersion`, `acceptTerms`; cả hai có `Idempotency-Key` |
| Output | T3: 201 đơn `PENDING_PAYMENT` (`items[].finalAmount`, `totalAmount`); T11: 200 `nextAction` `PAYMENT` hoặc `COMPLETED` (đơn 0 đồng) |
| Dependencies | `BookingUnitOfWork`, `PricingPort` (giá từ `price_locks`, voucher kiểm lại **trước** BEGIN), `FeePolicyPort` (MOD-08) |
| Authz | `requireUser` + PERM-BKG-004 (T3) / PERM-BKG-021 (T11); hold/đơn khác chủ → 404 |
| Rules | BR-BKG-003, 006, 007, 011, 012, 013, 037..040, 043, 044; INV-010; số tiền mỗi item = `order_items.final_amount` (DD-01) là nguồn cho PAY và hoàn tiền |
| Tx boundary | Hai TX riêng (hai request). **Không** gọi PAY trong T11: thanh toán bắt đầu ở API-PAY-004 → API-BKG-022 |
| Complexity | O(k) item; khóa 1 đơn + 1 hold (+ k ghế khi đơn 0 đồng) |

```text
createOrder(actor, key, {holdId, buyer}):                      # T3
  uow.transaction(tx =>
    rec = tx.idempotency.begin(...); if rec.replay: return rec.response
    hold = tx.holds.lockForUpdate(holdId)                      # 404 nếu không thuộc actor
    require hold.status == ACTIVE and hold.expiresAt - db_now() >= 15s   # 409 HOLD_EXPIRED / TOO_CLOSE
    items = pricing.priceFromLocks(tx, hold)                   # bỏ mọi giá client gửi
    order = tx.orders.insert(PENDING_PAYMENT, expiresAt = hold.expiresAt, items)   # unique hold_id → 409 ORDER_ALREADY_EXISTS
    tx.outbox.add('booking.order.created', …)
    return tx.idempotency.complete(rec, 201, view(order)))

confirmCheckout(actor, key, orderId, {pricingVersion, acceptTerms}):   # T11
  pricing.revalidateVouchers(orderId)                          # ngoài TX (technical-design §17)
  uow.transaction(tx =>
    rec = ...; order = tx.orders.lockForUpdate(orderId); hold = tx.holds.lockForUpdate(order.holdId)
    if order.confirmedAt: return current state                 # key khác trên đơn đã xác nhận
    require order.status == PENDING_PAYMENT and not expired    # 409
    if pricingVersion != order.pricingVersion: throw 409 BKG_PRICE_CHANGED(new prices)
    require attendees complete                                 # 422 BKG_ATTENDEE_INFO_REQUIRED
    tx.orders.confirm(order)                                   # confirmed_at
    if order.totalAmount == 0: convertPaid(tx, order, hold)    # như T5: PAID, ghế SOLD, outbox booking.order.paid
    tx.outbox.add('booking.order.checkout_confirmed', …)
    return tx.idempotency.complete(rec, 200, nextAction(order)))
```

| Lỗi / recovery | Xử lý |
|---|---|
| Hold hết hạn giữa T3 và T11 | T11 trả 409 `BKG_HOLD_EXPIRED`; sweeper T6 đã chuyển đơn `EXPIRED` cùng TX với hold |
| Giá đổi | 409 + bảng giá mới; người dùng xác nhận lại với `pricingVersion` mới (key mới — ý định mới) |
| Crash giữa hai request | Không có trạng thái treo: đơn chưa `confirmed_at` không thể thanh toán (`BKG_ORDER_NOT_CONFIRMED`) |

Test: integration — tạo đơn hai lần cùng hold khác key → 1 đơn; T11 song song với sửa người tham dự (`If-Match`) → một bên 409; đơn 0 đồng → vé phát qua `booking.order.paid` đúng một lần; tổng `final_amount` = `totalAmount`.

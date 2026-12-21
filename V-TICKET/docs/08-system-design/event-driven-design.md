# Event-Driven Design — V-TICKET 2.0

> Cách các module giao tiếp bất đồng bộ trong Modular Monolith. Danh mục event chi tiết theo module:
> [domain-events.md](../10-api/domain-events.md), [integration-events.md](../10-api/integration-events.md),
> [websocket-events.md](../10-api/websocket-events.md). Quyết định liên quan: [ADR-007](../18-decisions/ADR-007-transactional-outbox-event-log.md) (**Proposed**).

## 1. Domain event và integration event

| Tiêu chí | Domain event | Integration event |
|---|---|---|
| Định nghĩa | Sự việc nghiệp vụ đã xảy ra **trong** một aggregate, ghi vào `domain_events` | Event được **công bố** cho context khác hoặc client/hệ thống ngoài |
| Tên | `<context>.<aggregate>.<past_verb>` (ví dụ `booking.hold.created`) | Cùng tên canonical khi công bố nội bộ; WS dùng `<context>.<topic>` (ví dụ `seat.status_changed`) |
| Payload | Đầy đủ để replay (MOD-20 Time Machine) | Tối thiểu, ổn định, đã lọc PII |
| Tương thích | Có thể đổi theo version nội bộ | Phải tương thích ngược theo §6 |
| Người tiêu thụ | Chính module, Time Machine, audit | Module khác, WebSocket, Notification Center (MOD-14) |
| Ví dụ V-TICKET | `booking.seat.blocked` với lý do `INCIDENT` và danh sách `performanceSeatId` | `seat.status_changed` gửi tới room của performance chỉ gồm `epoch`, `fromSeq`/`toSeq`, `changes[{seq, seatId, status, version}]` ([websocket-events §3.4](../10-api/websocket-events.md#34-mod-04-bkg--booking-engine)) |

Từ Phase 1 (nền tảng dùng chung) cả hai cùng đi qua một bảng `outbox_messages`; khác nhau ở **người tiêu thụ** và **cam kết hợp đồng**, chưa cần message broker.

## 2. Transactional Outbox

**Problem.** Sau khi giữ ghế thành công phải (1) đẩy `seat.status_changed` tới hàng nghìn client, (2) ghi lịch sử cho Time Machine.
Nếu commit DB xong rồi mới publish, crash giữa chừng làm client thấy ghế còn trống dù đã `HELD`; nếu publish trước commit, client thấy ghế đã giữ dù transaction rollback.

**Context.** Modular Monolith, PostgreSQL là nguồn sự thật, chưa có broker. Redis chưa được chấp nhận (ADR-008).

| Option | Advantages | Disadvantages |
|---|---|---|
| O1. Publish trực tiếp sau commit (in-memory EventEmitter) | Đơn giản nhất, độ trễ thấp | Mất event khi crash; không replay được |
| O2. Transactional Outbox trong PostgreSQL + relay polling | Atomic với dữ liệu nghiệp vụ; replay được; không thêm hạ tầng | Độ trễ polling (đề xuất 100–500 ms, cần đo); bảng outbox phình to |
| O3. Outbox + `LISTEN/NOTIFY` đánh thức relay | Như O2, giảm độ trễ | `NOTIFY` không bền — vẫn phải polling dự phòng |
| O4. Message broker (Kafka/RabbitMQ) | Scale lớn, fan-out tốt | Thêm hạ tầng, vẫn cần outbox để atomic; vượt phạm vi dự án thực tập (R01) |

**Trade-offs.** O2/O3 đổi một ít độ trễ lấy tính đúng đắn; O4 chỉ đáng khi có nhiều consumer ngoài tiến trình.

**Proposed Decision.** O2 + O3: ghi `domain_events` và `outbox_messages` trong **cùng** transaction nghiệp vụ; worker relay
dùng `SELECT … FOR UPDATE SKIP LOCKED` lấy lô theo `id` tăng dần, `NOTIFY` để đánh thức sớm. Trạng thái: **Proposed** (ADR-007).

**Consequences.** Mọi consumer phải idempotent (§3). Cần job dọn outbox đã gửi (giữ ≥ 7 ngày — đề xuất) và cảnh báo **outbox lag** ([failure-handling.md](failure-handling.md)). `domain_events` giữ vĩnh viễn (INV-013).

## 3. Delivery semantics: at-least-once + idempotent consumer

- Relay có thể gửi lại một message (crash sau khi gọi handler, trước khi đánh dấu `published_at`) → **at-least-once**.
- Mỗi consumer ghi `processed_events(consumer, event_id)` (đề xuất) trong **cùng** transaction với tác động nghiệp vụ; trùng khóa → bỏ qua.
- Ví dụ: `booking.order.paid` giao hai lần → TKT chỉ phát hành vé một lần nhờ `processed_events` + partial unique index của INV-002.
- WebSocket là best-effort: client tự sửa bằng snapshot khi hở `seq` (không cần idempotency phía server).

## 4. Event envelope schema

```json
{
  "eventId": "0193f0a2-7c1e-7b3a-9a51-2f4d8e0c1a77",
  "eventType": "booking.hold.created",
  "schemaVersion": 1,
  "aggregateType": "seat_hold",
  "aggregateId": "0193f0a2-7c1d-7000-8000-000000000001",
  "aggregateVersion": 1,
  "partitionKey": "performance:0193f0a1-0000-7000-8000-00000000abcd",
  "occurredAt": "2026-12-20T12:00:00.000Z",
  "correlationId": "req-...",
  "causationId": null,
  "actor": { "userId": "…", "role": "CUSTOMER" },
  "environment": "LIVE",
  "payload": { "holdId": "…", "performanceId": "…", "seatIds": ["…"], "expiresAt": "2026-12-20T12:05:00.000Z" }
}
```

| Field | Bắt buộc | Ý nghĩa |
|---|---|---|
| `eventId` | Có | UUID, khóa idempotency của consumer |
| `eventType`, `schemaVersion` | Có | Tên canonical + version payload |
| `aggregateType`, `aggregateId`, `aggregateVersion` | Có | Thứ tự theo aggregate (§5) |
| `partitionKey` | Có | Thường là `performance:<id>` cho booking/ticket để giữ thứ tự theo suất diễn |
| `correlationId`, `causationId` | Có / Không | Truy vết saga (checkout, recovery) |
| `actor` | Có | Ai gây ra (hoặc `SYSTEM` cho scheduler) |
| `environment` | Có | `LIVE` hoặc `SIMULATION` — event mô phỏng không bao giờ vào outbox vận hành (INV-012) |
| `payload` | Có | Không chứa mật khẩu, token; PII tối thiểu |

## 5. Thứ tự

- **Bảo đảm:** thứ tự trong **một aggregate** theo `aggregateVersion` (tăng trong cùng transaction với `version` của aggregate).
- **Không bảo đảm:** thứ tự toàn cục giữa aggregate khác nhau. Ví dụ `payment.payment.succeeded` có thể tới BKG sau `booking.hold.expired` → BKG xử lý theo trạng thái hiện tại (xem saga checkout tại [consistency-strategy.md](consistency-strategy.md)).
- Relay (một relay chủ động nhờ advisory lock, ADR-018 Proposed) chọn `WHERE published_at IS NULL ORDER BY id` — **không** dùng `id > cursor`, vì transaction lấy `id` nhỏ hơn có thể commit muộn hơn và bị bỏ sót. Vì vậy **không** có thứ tự toàn cục, kể cả khi chỉ một relay: thứ tự `id` khác thứ tự commit. Thứ tự chỉ bảo đảm theo aggregate qua `seq`/`aggregateVersion`; consumer phải idempotent và chịu được đảo thứ tự. Khi nhiều relay, chia theo `partitionKey`.
- Consumer gặp `aggregateVersion` nhảy cóc → không xử lý, để retry (đề xuất tối đa 10 lần với backoff, sau đó chuyển `dead_letter` và cảnh báo Operator).

## 6. Versioning

| Thay đổi | Cho phép trong cùng `schemaVersion`? | Cách làm |
|---|---|---|
| Thêm field tùy chọn | Có | Consumer bỏ qua field lạ |
| Đổi tên / xóa field, đổi kiểu, đổi nghĩa | Không | Tăng `schemaVersion`; relay phát cả hai version trong giai đoạn chuyển tiếp |
| Đổi tên event | Không | Tạo event mới, đánh dấu event cũ `Deprecated` trong [domain-events.md](../10-api/domain-events.md) |

Replay của Time Machine (MOD-20) phải đọc được mọi `schemaVersion` cũ → cần upcaster theo từng version (Proposed). Ví dụ cụ thể: event ghế ghi trước ADR-014 mang `BLOCKED` + `block_reason` `RECOVERY_RESERVED`/`OBSTRUCTED` (đã bỏ, D16) → upcaster của BKG ánh xạ sang `RECOVERY_HOLD` / thuộc tính `view_restriction` (yêu cầu của MOD-20).

`correlationId` của envelope được ghi cùng vào `audit_logs.correlation_id` (D12) để MOD-20 ghép audit và event trên một dòng thời gian.

## 7. Event chính theo luồng

| Luồng | Chuỗi event (canonical) |
|---|---|
| Giữ ghế → mua | `booking.hold.created` → `booking.order.created` → `payment.payment.succeeded` → `booking.order.paid` → `booking.hold.converted` → `ticket.ticket.issued` |
| Hết hạn | `booking.hold.expired` → (nếu có đơn) `booking.order.expired` |
| Phòng chờ | `queue.entry.joined` → `queue.entry.admitted` → (`queue.entry.expired`) |
| Hoàn tiền | `payment.refund.requested` → `payment.refund.approved` → `payment.refund.succeeded` → `ticket.ticket.revoked` |
| Phục hồi | `recovery.incident.reported` → `booking.seat.blocked` → `recovery.plan.submitted` → `recovery.plan.approved` → `recovery.plan.executed` → `recovery.offer.sent` → `recovery.offer.accepted` / `declined` / `expired` → `ticket.ticket.voided` + `ticket.ticket.issued` hoặc `payment.refund.requested` |
| Bán lại | `resale.listing.created` → `ticket.ticket.locked` → `resale.listing.sold` → `ticket.ticket.voided` (vé cũ) + `ticket.ticket.issued` (vé mới cho người mua) |
| Mô phỏng | `simulation.run.completed`, `lab.run.completed` (chỉ metadata, dữ liệu nằm trong `sim`/`lab`) |
| Bắt đầu thanh toán (đặc tả v2) | `booking.hold.payment_started` (hold/ghế `PAYMENT_PENDING`) → `payment.payment.succeeded` / `payment.payment.failed` (ghế về `HELD` nếu còn TTL) |
| Thanh toán muộn (WF-GEN-014) | `payment.payment.succeeded` (đơn đã `EXPIRED`) → BKG từ chối chuyển đổi → `payment.refund.requested` → `payment.refund.approved` → `payment.refund.succeeded` |
| Đã thu tiền chưa có vé (WF-GEN-015) | `booking.order.paid` → (không có `ticket.ticket.issued` sau ngưỡng) `payment.payment.orphaned` → `ticket.ticket.reissued`/`ticket.ticket.issued` hoặc `payment.refund.requested` (`TICKET_NOT_ISSUED`) |
| Trạng thái ghế khác | `booking.seat.status_changed` (mang `fromStatus`/`toStatus`/`reason` cho `MAINTENANCE`, `RESERVED`, `RECOVERY_HOLD`); `booking.seat.blocked`/`unblocked` giữ cho `BLOCKED` |
| Phê duyệt (MOD-01) | `identity.approval.requested` → `identity.approval.approved` / `identity.approval.rejected` → module sở hữu đổi trạng thái đối tượng (ví dụ `recovery.plan.approved`, `pricing.policy.approved`, `catalog.event.approved`) |
| Đổi sơ đồ sau mở bán (WF-GEN-021) | `venue.seat_map_version.change_requested` → `identity.approval.approved` → `venue.seat_map_version.published` → re-binding suất diễn ở EVT (D13) → `recovery.incident.reported` nếu có vé bị ảnh hưởng |
| Hoãn / hủy (WF-GEN-023, 024) | `catalog.performance.postponed` / `catalog.event.cancelled` → `catalog.event.refund_processing_started` → `payment.refund.*` hàng loạt → `catalog.event.archived` |
| Chuyển nhượng / tặng | `ticket.transfer.requested` (giữ phí bằng wallet hold, D6) → `ticket.transfer.accepted` → `ticket.ticket.transferred` (+ `ticket.ticket.voided` vé cũ, `ticket.ticket.issued` vé mới) |
| Đối soát / quyết toán | `payment.reconciliation.completed` / `payment.reconciliation.discrepancy_found` → `payment.settlement.completed` |
| Bất thường / công bằng | `ml.anomaly.detected` → `access.risk.flagged` → `access.restriction.applied` |
| Bồi thường (MOD-20) | `ttm.investigation.completed` → `ttm.compensation.proposed` → phê duyệt `TTM_COMPENSATION` |
| Thông báo | Mọi event trên → Notification Center (MOD-14) → khi gửi thất bại cuối cùng `notification.delivery.failed` |
| Hỗ trợ khách | `support.case.created` → `support.case.resolved` |
| Digital Twin (Phase 5) | `twin.config.promotion_requested` → phê duyệt `TWIN_CONFIG_PROMOTION` → module đích áp cấu hình |

Danh mục đầy đủ (publisher/consumer, payload): [domain-events.md](../10-api/domain-events.md).

## 8. Tên event đã thay (Deprecated — ADR-014)

| Tên cũ | Tên canonical | Quyết định |
|---|---|---|
| `recovery.compensation.*` (ví dụ `recovery.compensation.requested`) | `ttm.compensation.proposed` (MOD-20) | D1 |
| `payment.reconciliation.mismatch_detected` | `payment.reconciliation.discrepancy_found` | D2 |
| `payment.settlement.posted` | `payment.settlement.completed` | D2 |
| `pricing.promotion.activated/ended/suspended` | `catalog.promotion.*` (MOD-02) | ADR-014 |

Theo §6, tên cũ không được phát mới; replay của MOD-20 vẫn đọc được event cũ đã lưu. Đã thống nhất (vòng 2): thanh toán muộn ghi lệnh RefundLatePayment qua outbox cho PAY sau commit (WF-GEN-014); event `booking.order.late_payment_detected` bị loại bỏ.

## 9. Từ outbox tới giao diện (rà soát Phase 3 — Proposed)

| Chủ đề | Thiết kế |
|---|---|
| Ai gán `seq` | Broadcaster của BKG khi tiêu thụ outbox (theo performance, trong một `epoch`) — **không** phải `domain_events.id`, vì client chỉ cần thứ tự trong một performance ([MOD-04 technical-design](../06-modules/04-booking-engine/technical-design.md)) |
| Job nền tạo thay đổi ghế | Hết hạn hold, recovery, khóa ghế hàng loạt đều ghi `performance_seats` + outbox trong cùng transaction → đi chung đường tới WS; UI không cần kênh riêng cho job |
| Job dài (refund batch, dry-run, simulation, export) | WS chỉ đẩy tiến độ có trần tần suất (1 message / 2–10 giây, [websocket-events §3](../10-api/websocket-events.md#3-danh-mục-event-theo-module)); UI luôn có `GET` trạng thái để refetch khi mở lại trang hoặc mất WS — WS không phải nơi duy nhất chứa kết quả |
| Thứ tự tới client | Best-effort; client sửa bằng `seq`/`version` và snapshot ([websocket-events §2.1](../10-api/websocket-events.md#21-thuật-toán-đồng-bộ-phía-client)) |
| Độ trễ đầu-cuối | Commit → relay (polling mặc định 200 ms, cấu hình được, hoặc `NOTIFY`) → gom 100 ms → client: mục tiêu đề xuất p95 < 1 giây, **chưa đo** (đo cùng PoC-01/k6) |

# ADR-007 — Transactional Outbox và domain event log append-only

| Trường | Giá trị |
|---|---|
| Status | Proposed |
| Date | 20/12/2026 |
| Nguồn | Mindmap mục "5. How — Kiến trúc": "Domain event log append-only", "Transactional Outbox" |
| Modules ảnh hưởng | Mọi module phát event; MOD-20 (Time Machine) đọc chính; MOD-14 (relay, giám sát) |
| Invariants liên quan | INV-013 |

## Context

Sau khi giữ ghế, thanh toán, phát hành vé, hệ thống phải (1) báo cho module khác, (2) đẩy `seat.status_changed` tới client,
(3) lưu lịch sử để replay/truy vết (MOD-20) và hỗ trợ phục hồi giao dịch dở dang ("Giao dịch dở dang khó truy vết" — mindmap).
Publish ngoài transaction có thể mất event hoặc phát event của transaction đã rollback.

## Options

| Option | Advantages | Disadvantages |
|---|---|---|
| O1. EventEmitter in-process sau commit | Đơn giản | Mất event khi crash, không replay |
| O2. `domain_events` + `outbox_messages` trong cùng transaction, relay polling (+ `LISTEN/NOTIFY` đánh thức) | Atomic, replay được, không thêm hạ tầng | Độ trễ polling; bảng outbox cần dọn |
| O3. Message broker (Kafka/RabbitMQ) | Scale, fan-out | Thêm hạ tầng; vẫn cần outbox để atomic |

## Decision (proposed)

O2. Envelope, thứ tự theo aggregate, versioning: [event-driven-design.md](../08-system-design/event-driven-design.md).
Delivery at-least-once; consumer idempotent qua `processed_events(consumer, event_id)` (đề xuất).

## Consequences

- Mọi consumer phải idempotent; cần job dọn outbox và metric "outbox lag" ([failure-handling.md](../08-system-design/failure-handling.md) FM-06).
- `domain_events` tăng vô hạn → partition theo thời gian.
- Có thể thay relay bằng broker sau này mà không đổi code phát event.

## Validation needed

| Bằng chứng | Cách đo | Tiêu chí |
|---|---|---|
| Độ trễ commit → WS | Đo trong PoC-01 | Ghi p50/p95 thực tế; ngưỡng chấp nhận do Product Owner chốt |
| Không mất event khi crash | Kill relay/API giữa chừng (PostgreSQL service container theo D-VS-12) | 0 event mất, trùng được consumer loại bỏ |
| Replay | Dựng lại trạng thái `seat_holds` một performance từ `domain_events` | Khớp với bảng hiện tại |

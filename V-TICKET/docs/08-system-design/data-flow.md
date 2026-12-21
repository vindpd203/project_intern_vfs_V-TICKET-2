# Data Flow — V-TICKET 2.0

> Luồng dữ liệu kỹ thuật giữa container/module cho các tình huống trọng yếu. Luồng nghiệp vụ end-to-end
> (actor, rẽ nhánh nghiệp vụ) nằm ở [07-workflows](../07-workflows/). Trạng thái: **Planned**.

## 1. Phân loại dữ liệu theo tính chất

| Loại dữ liệu | Ví dụ | Nguồn sự thật | Tần suất đổi | Cách phân phối tới client |
|---|---|---|---|---|
| Hình học sơ đồ ghế | `map_seats` (tọa độ, hàng, số), `map_elements` | `seat_map_versions` PUBLISHED (bất biến, INV-008) | Không đổi sau publish | File tĩnh cache lâu theo version |
| Tồn kho ghế theo suất diễn | `performance_seats.status` | PostgreSQL (ADR-002) | Rất cao khi mở bán | Snapshot REST + delta WebSocket |
| Hold / đơn | `seat_holds`, `orders` | PostgreSQL | Cao | REST, `hold.expiring` qua WS |
| Vị trí hàng đợi | `queue_entries` | PostgreSQL (Redis là ứng viên — ADR-008) | Cao | `queue.position_updated` |
| Tiền | `payments`, `journal_entries` | PostgreSQL, append-only | Trung bình | REST |
| Event log | `domain_events` | PostgreSQL append-only | Mỗi thay đổi nghiệp vụ | Nội bộ, Time Machine |
| Tồn kho khu đứng / không số | `performance_zone_inventories` (bộ đếm theo khu) | PostgreSQL (MOD-04) | Rất cao khi mở bán | Snapshot + WS `zone.availability_changed` |
| Thông báo | `notifications`, `notification_deliveries` | PostgreSQL (MOD-14, schema `ops`) | Theo domain event | WS `notification.created` (room riêng của người dùng), email/SMS/push mô phỏng |
| Phê duyệt | `approval_requests`, `approval_steps` | PostgreSQL (MOD-01) | Thấp | REST hộp phê duyệt + WS `approval.inbox_updated` |
| Tệp (ảnh, đính kèm hỗ trợ, file xuất, vé PDF) | Object storage, metadata trong bảng của module sở hữu | Object storage S3-compatible | Thấp | Presigned URL (bucket `private`) hoặc proxy (bucket `media`) |
| Dữ liệu mô phỏng / benchmark | `sim.*`, `lab.*` | Schema riêng | Theo lượt chạy | REST `/api/v1/...` của MOD-19/MOD-13; UI `/ops/simulation`, `/ops/lab`, `/organizer/twin` |

## 2. DF-01 — Tải sơ đồ ghế khi mở trang suất diễn

```mermaid
sequenceDiagram
    participant C as SPA
    participant CDN as CDN
    participant API as API
    participant DB as PostgreSQL
    participant WS as WS Gateway
    C->>CDN: GET hình học theo seatMapVersionId
    CDN-->>C: geometry (cache dài hạn, bất biến)
    C->>API: GET availability snapshot của performance
    API->>DB: SELECT status, version theo performance_id
    DB-->>API: rows
    API-->>C: snapshot + snapshotSeq
    C->>WS: subscribe room theo performanceId kèm snapshotSeq
    WS-->>C: seat.status_changed (các delta sau snapshotSeq)
```

- Client áp delta có `seq` > `snapshotSeq`; nếu phát hiện hở `seq` → tải lại snapshot (xem [failure-handling.md](failure-handling.md)).
- `seq` tăng đơn điệu theo performance (đề xuất lấy từ thứ tự outbox của aggregate performance — quyết định mở).
- Snapshot cho khách chỉ trả 4 nhóm trạng thái (Còn trống / Đang được giữ / Đã bán / Không bán); role nội bộ nhận đủ 8 trạng thái (D15). `view_restricted` (snapshot của `map_seats.view_restriction`, D3) đi kèm ghế như thuộc tính, không phải trạng thái.

## 3. DF-02 — Giữ ghế (hot path)

```mermaid
sequenceDiagram
    participant C as SPA
    participant API as BookingModule
    participant DB as PostgreSQL
    participant R as Outbox Relay
    participant WS as WS Gateway
    C->>API: POST hold + Idempotency-Key + admission token
    API->>DB: BEGIN
    API->>DB: kiểm tra idempotency_records
    API->>DB: FAE reservePurchaseAllowance (giới hạn mua, cùng TX)
    API->>DB: UPDATE performance_seats SET status HELD WHERE status AVAILABLE
    Note over API,DB: Khu đứng - UPDATE có điều kiện performance_zone_inventories, tổng held_qty, sold_qty, blocked_qty, reserved_qty không vượt capacity
    alt đủ số dòng cập nhật
        API->>DB: INSERT seat_holds, seat_hold_items, domain_events, outbox_messages
        API->>DB: COMMIT
        API-->>C: 201 hold + expiresAt
    else thiếu dòng
        API->>DB: ROLLBACK
        API-->>C: 409 BKG_SEAT_UNAVAILABLE
    end
    R->>DB: đọc outbox chưa gửi
    R->>WS: seat.status_changed
```

Chi tiết lựa chọn cơ chế khóa: [concurrency-strategy.md](concurrency-strategy.md), [ADR-012](../18-decisions/ADR-012-seat-hold-concurrency-control.md). Bước FAE chỉ có từ Phase 4; trước đó BKG kiểm `order.max_tickets` và `hold.max_active_per_user_per_performance`.

## 4. DF-03 — Thanh toán → phát hành vé

```mermaid
flowchart LR
    A["BKG: order PENDING_PAYMENT, hold PAYMENT_PENDING, ghế PAYMENT_PENDING"] --> B["PAY: tạo payment + attempt"]
    B --> C["Simulated Provider"]
    C -->|"callback có chữ ký"| D["PAY: payment SUCCEEDED + journal_entries"]
    D -->|"outbox: payment.payment.succeeded"| E["BKG: order PAID, seat SOLD, hold CONVERTED"]
    E -->|"outbox: booking.order.paid"| F["TKT: tickets ISSUED"]
    F -->|"outbox: ticket.ticket.issued"| G["MOD-14 Notification Center: in-app + email"]
    A -->|"tổng tiền = 0 (vé mời, giảm 100%)"| E
```

Đơn tổng tiền 0 đi thẳng `PENDING_PAYMENT → PAID` không có payment (D7; INV-004 "≤ 1 payment `SUCCEEDED`" vẫn đúng).

Mỗi mũi tên qua outbox là một transaction riêng của module đích; consumer idempotent theo `eventId`
([event-driven-design.md](event-driven-design.md)). Bù trừ khi lỗi: [consistency-strategy.md §4](consistency-strategy.md#4-saga).

## 5. DF-04 — Hold hết hạn

Scheduler (worker) chọn lô `seat_holds` `ACTIVE` có `expires_at < now()` bằng `SELECT … FOR UPDATE SKIP LOCKED`, chuyển `EXPIRED`,
trả `performance_seats` về `AVAILABLE` có điều kiện `hold_id = :holdId`, ghi `booking.hold.expired` vào outbox → WS
đẩy `seat.status_changed`. Hold `PAYMENT_PENDING` không bị thu hồi trong `payment.grace_seconds` (mặc định đề xuất 120 giây — domain-model §5);
hết `expires_at + payment.grace_seconds` mà chưa có kết quả thì hold `EXPIRED`, ghế `PAYMENT_PENDING → AVAILABLE`, đơn `EXPIRED`.
Trước khi hết hạn, worker phát `booking.hold.expiring` → WS `hold.expiring` và thông báo qua MOD-14.

## 6. DF-05 — Recovery (đóng một khu ghế)

```mermaid
flowchart TB
    I["RCV: incident REPORTED"] --> S["BKG: block seats AVAILABLE trong khu, reason INCIDENT"]
    S --> IA["RCV: impact_assessments, affected_bookings - đọc qua ACL"]
    IA --> AL["Allocation library: matching ghế thay thế"]
    AL --> DR["Dry-run nội bộ RCV hoặc GSO, TWN tùy chọn từ Phase 5 (D4)"]
    DR --> AP["MOD-01 approval_requests RECOVERY_PLAN - SOD-02"]
    AP --> EX["RCV: thực thi - hold RECOVERY, ghế RECOVERY_HOLD, offers"]
    EX --> OF["Customer chấp nhận / từ chối / hết hạn"]
    OF --> RI["TKT: void vé cũ, issue vé mới"]
    OF --> RF["PAY: refund mặc định"]
    OF --> CL["Hết hạn/từ chối: RECOVERY_HOLD trở về AVAILABLE"]
```

## 7. DF-06 — Simulation và Performance Lab

- Worker tạo snapshot ẩn danh (seat map, phân bố tồn kho) từ schema vận hành → ghi `sim.scenarios`.
- Simulator tất định (PoC-07) dùng PRNG có seed + Allocation library, ghi `sim.run_events`, kết thúc phát `simulation.run.completed`.
- Python OR-Tools đọc bộ dữ liệu export, ghi lời giải tham chiếu vào `lab.benchmark_results` để so với kết quả thư viện TypeScript.
- Không luồng nào ghi ngược vào schema vận hành (INV-012, [ADR-010](../18-decisions/ADR-010-simulation-data-isolation.md)).

## 8. DF-07 — Thanh toán muộn sau khi hết hạn giữ ghế (WF-GEN-014)

```mermaid
flowchart LR
    P["Provider báo SUCCEEDED sau expires_at + grace"] --> PS["PAY: payment SUCCEEDED, bút toán Nợ clearing / Có escrow"]
    PS -->|"outbox: payment.payment.succeeded"| B["BKG: đơn EXPIRED/CANCELLED - không PAID, không đụng performance_seats"]
    B -->|"outbox RefundLatePayment"| R["PAY: refund LATE_PAYMENT tự duyệt"]
    R -->|"payment.refund.succeeded"| N["MOD-14: thông báo khách"]
```

Ghế đã trả về `AVAILABLE` có thể thuộc khách khác — **không bao giờ giành lại** (INV-001). Chi tiết: [wf14-late-payment-after-hold-expiry.md](../07-workflows/wf14-late-payment-after-hold-expiry.md).

## 9. DF-08 — Đã thanh toán nhưng chưa có vé (WF-GEN-015)

- Job orphan detector của PAY (mỗi 60 giây) tìm đơn `PAID` có item chưa có `ticket.ticket.issued` sau `payment.orphan_detect_minutes` (đề xuất 10) → `orphan_status = DETECTED`, outbox `payment.payment.orphaned` (BR-PAY-036).
- MOD-09 tiêu thụ event, phát hành lại vé theo lệnh idempotent; MOD-20 ghi nhận vào điều tra/timeline (Phase 5).
- Quá `payment.orphan_resolution_minutes` (đề xuất 60) vẫn thiếu vé → refund `TICKET_NOT_ISSUED` cho item thiếu; refund `APPROVED` thắng vé phát hành muộn. Chi tiết: [wf15-paid-without-ticket.md](../07-workflows/wf15-paid-without-ticket.md).

## 10. DF-09 — Phê duyệt và thông báo (chức năng dùng chung)

```mermaid
sequenceDiagram
    participant M as Module sở hữu đối tượng
    participant A as MOD-01 ApprovalService
    participant DB as PostgreSQL
    participant R as Outbox Relay
    participant N as MOD-14 Notification
    M->>DB: BEGIN, đối tượng sang PENDING_APPROVAL
    M->>A: requestApproval subjectType, subjectId, tx
    A->>DB: INSERT approval_requests, approval_steps, outbox identity.approval.requested
    M->>DB: COMMIT
    R->>N: identity.approval.requested - thông báo người duyệt
    Note over A: Người duyệt khác người yêu cầu (SoD)
    A->>DB: TX khóa request, ghi step, outbox identity.approval.approved
    R->>M: identity.approval.approved - consumer idempotent đổi trạng thái đối tượng
    R->>N: thông báo người yêu cầu
```

Notification Service ghi `notifications` + `notification_deliveries` theo kênh; lỗi gửi được retry theo backoff, thất bại cuối phát `notification.delivery.failed` để Operator gửi lại (MOD-14).

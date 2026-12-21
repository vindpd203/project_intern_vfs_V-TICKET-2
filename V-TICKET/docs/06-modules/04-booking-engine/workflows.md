# Workflows — MOD-04 Booking Engine

> 15 workflow nội bộ module (WF-BKG-011..015 bổ sung theo đặc tả v2, ADR-014). Luồng liên module end-to-end (đánh số đặc tả v2): WF08 ([WF-GEN-008](../../07-workflows/wf08-manual-seat-selection.md)) chọn ghế thủ công, WF11 ([WF-GEN-011](../../07-workflows/wf11-seat-hold-release.md)) giữ và nhả ghế, WF12 ([WF-GEN-012](../../07-workflows/wf12-order-voucher.md)) tạo đơn và áp voucher, WF13 ([WF-GEN-013](../../07-workflows/wf13-payment-ticket-issuance.md)) thanh toán và phát hành vé, WF14 ([WF-GEN-014](../../07-workflows/wf14-late-payment-after-hold-expiry.md)) thanh toán sau khi hết hạn giữ ghế, WF15 ([WF-GEN-015](../../07-workflows/wf15-paid-without-ticket.md)) đã thanh toán nhưng chưa có vé, WF16 ([WF-GEN-016](../../07-workflows/wf16-order-cancellation-refund.md)) hủy đơn và hoàn tiền, WF26 ([WF-GEN-026](../../07-workflows/wf26-anomaly-detection.md)) phát hiện bất thường, WF28 ([WF-GEN-028](../../07-workflows/wf28-load-test-failure-recovery.md)) kiểm thử tải và phục hồi sự cố.
> Mọi thay đổi DB của một bước nằm trong **một transaction** cùng bản ghi `outbox_messages` (ADR-007).

| WF | Tên | Loại luồng |
|---|---|---|
| WF-BKG-001 | Hold → Order → Payment → Ticket | Thành công, liên module |
| WF-BKG-002 | Tranh chấp giữ cùng ghế (race) | Đồng thời |
| WF-BKG-003 | Hết hạn hold (sweeper + lazy) | Hết hạn |
| WF-BKG-004 | Thanh toán sát hạn và thanh toán muộn | Thất bại / phục hồi |
| WF-BKG-005 | Đồng bộ snapshot + delta | Thời gian thực |
| WF-BKG-006 | Nhiều tab và mất kết nối | Thay thế |
| WF-BKG-007 | Giải phóng ghế và hủy đơn | Hủy |
| WF-BKG-008 | Phục hồi giao dịch (reconcile) | Phục hồi |
| WF-BKG-009 | Khóa / mở khóa ghế | Vận hành |
| WF-BKG-010 | Khởi tạo tồn kho và hủy suất diễn | Liên module |
| WF-BKG-011 | Checkout: giỏ → người tham dự → voucher → xác nhận → thanh toán / đơn 0 đồng | Thành công, liên module |
| WF-BKG-012 | Giữ vé khu đứng (GA) | Đồng thời |
| WF-BKG-013 | Phát hành vé mời từ ghế RESERVED | Vận hành, liên module |
| WF-BKG-014 | Xử lý đơn hàng bất thường | Phục hồi, vận hành |
| WF-BKG-015 | Phục hồi khi máy chủ khởi động lại | Phục hồi |

---

## WF-BKG-001 — Hold → Order → Payment → Ticket

| Mục | Nội dung |
|---|---|
| Actor | Customer; MOD-05, MOD-08, MOD-09 |
| Trigger | Khách bấm "Giữ ghế" |
| Input | `performanceId`, `performanceSeatIds[]`, `Idempotency-Key`, admission token |
| Output | Đơn `PAID`, vé `ISSUED` |
| DB changes | `seat_holds` INSERT → UPDATE (PAYMENT_PENDING → CONVERTED); `performance_seats` AVAILABLE → HELD → PAYMENT_PENDING → SOLD; `seat_hold_items` INSERT → `is_active=false`; `orders` INSERT → PAID; `order_items` RESERVED → CONFIRMED; `idempotency_records` |
| Events | `booking.hold.created`, `booking.order.created`, `booking.order.checkout_confirmed`, `booking.hold.payment_started`, `booking.seat.status_changed`, `booking.order.paid`, `booking.hold.converted`; tiêu thụ `payment.payment.succeeded`; MOD-09 phát `ticket.ticket.issued` |
| Failure handling | Mỗi bước idempotent; event không ack khi transaction lỗi → redelivery; lệch còn lại do WF-BKG-008 xử lý |

```mermaid
sequenceDiagram
    autonumber
    actor C as Customer
    participant FE as Frontend
    participant BKG as BKG API
    participant WRM as MOD-05 WRM
    participant DB as PostgreSQL
    participant OB as Outbox Relay
    participant PAY as MOD-08 PAY
    participant TKT as MOD-09 TKT
    C->>FE: Chọn 2 ghế, bấm Giữ ghế
    FE->>BKG: POST /api/v1/holds (Idempotency-Key, X-Admission-Token)
    BKG->>WRM: verifyAdmission(token, userId, performanceId)
    WRM-->>BKG: valid
    BKG->>DB: BEGIN, INSERT seat_holds ACTIVE
    BKG->>DB: UPDATE performance_seats SET HELD WHERE status = AVAILABLE
    DB-->>BKG: 2 rows
    BKG->>DB: INSERT seat_hold_items, outbox booking.hold.created, COMMIT
    BKG-->>FE: 201 holdId, expiresAt, serverNow
    OB-->>FE: WS seat.status_changed (room performance)
    C->>FE: Điền thông tin, Xác nhận đặt vé
    FE->>BKG: POST /api/v1/orders (Idempotency-Key, holdId)
    BKG->>DB: Khóa hold, tính giá server, INSERT orders PENDING_PAYMENT + order_items, outbox
    BKG-->>FE: 201 orderId, totalAmount
    FE->>BKG: POST /api/v1/orders/orderId/checkout (pricingVersion), chi tiết ở WF-BKG-011
    BKG->>DB: confirmed_at, outbox booking.order.checkout_confirmed
    FE->>PAY: POST thanh toán (MOD-08)
    PAY->>BKG: beginPayment(orderId, paymentId)
    BKG->>DB: hold và ghế PAYMENT_PENDING, payment_deadline_at = expires_at + grace, outbox booking.hold.payment_started
    BKG-->>PAY: paymentDeadlineAt
    PAY-->>OB: payment.payment.succeeded
    OB->>BKG: consume payment.payment.succeeded
    BKG->>DB: BEGIN, order PAID, hold CONVERTED, items CONFIRMED, seats SOLD, outbox booking.order.paid, COMMIT
    OB-->>FE: WS order.status_changed PAID, seat.status_changed SOLD
    OB->>TKT: booking.order.paid
    TKT->>TKT: Phát hành vé ISSUED, phát ticket.ticket.issued
```

## WF-BKG-002 — Tranh chấp giữ cùng ghế (race)

| Mục | Nội dung |
|---|---|
| Actor | N Customer đồng thời (mục tiêu nghiên cứu: 10.000 người cùng ghế — chưa đạt, chưa đo) |
| Trigger | Nhiều POST /holds chứa cùng `performanceSeatId` |
| Input | Các request độc lập, key khác nhau |
| Output | Đúng 1 × 201; (N−1) × 409 `BKG_SEAT_UNAVAILABLE` |
| DB changes | Chỉ transaction thắng commit; các transaction thua rollback (`seat_holds` INSERT bị hủy) |
| Events | 1 × `booking.hold.created` |
| Failure handling | Bên thua không retry tự động phía server; client làm mới ghế đó. Deadlock 40P01 → rollback + 409. Vi phạm unique index 23505 → 409 + alert |

```mermaid
sequenceDiagram
    autonumber
    participant A as Customer A
    participant B as Customer B
    participant API as BKG API
    participant DB as PostgreSQL
    par Request A
        A->>API: POST /holds seat S1 (key KA)
        API->>DB: BEGIN, INSERT hold HA
        API->>DB: UPDATE seat S1 SET HELD, hold_id HA WHERE status = AVAILABLE
        Note over DB: A lấy row lock S1 trước
    and Request B
        B->>API: POST /holds seat S1 (key KB)
        API->>DB: BEGIN, INSERT hold HB
        API->>DB: UPDATE seat S1 SET HELD, hold_id HB WHERE status = AVAILABLE
        Note over DB: B chờ row lock S1
    end
    DB-->>API: A cập nhật 1 row
    API->>DB: A INSERT items, outbox, COMMIT
    Note over DB: Lock S1 nhả, B đánh giá lại WHERE với bản mới status = HELD
    DB-->>API: B cập nhật 0 row
    API->>DB: B ROLLBACK
    API-->>A: 201 Created holdId HA
    API-->>B: 409 BKG_SEAT_UNAVAILABLE seatIds S1
```

Cơ chế PostgreSQL (READ COMMITTED): transaction chờ khóa dòng sẽ **đánh giá lại** điều kiện `WHERE` trên phiên bản dòng mới nhất sau khi transaction trước commit, nên chỉ một transaction thấy `status = 'AVAILABLE'`. Chi tiết và phương án so sánh: [technical-design.md §3](technical-design.md).

## WF-BKG-003 — Hết hạn hold (sweeper + lazy)

| Mục | Nội dung |
|---|---|
| Actor | System (sweeper mỗi 5 giây); Customer (lazy) |
| Trigger | `expires_at ≤ now()` (ACTIVE) hoặc `payment_deadline_at ≤ now()` (PAYMENT_PENDING) |
| Input | Batch 500 hold |
| Output | Hold EXPIRED, ghế AVAILABLE, đơn EXPIRED |
| DB changes | `seat_holds.status=EXPIRED, end_reason`; `seat_hold_items.is_active=false`; `performance_seats` HELD → AVAILABLE (`WHERE hold_id=:id AND status='HELD'`); `orders` → EXPIRED; `order_items` → VOID |
| Events | `booking.hold.expired`, `booking.order.expired`; WS `hold.status_changed`, `seat.status_changed` |
| Failure handling | `FOR UPDATE SKIP LOCKED` cho phép nhiều worker; transaction từng hold; lỗi → hold đó được batch sau xử lý; độ trễ > 30 giây → alert |

```mermaid
flowchart TD
    A["Sweeper tick 5 giây"] --> B["SELECT holds quá hạn ORDER BY expires_at LIMIT 500 FOR UPDATE SKIP LOCKED"]
    B --> C{"Loại trạng thái?"}
    C -->|ACTIVE| E["Expire: hold EXPIRED, ghế AVAILABLE, đơn EXPIRED, outbox"]
    C -->|PAYMENT_PENDING| D["Hỏi MOD-08 trạng thái payment"]
    D -->|SUCCEEDED| F["Chuyển đổi: WF-BKG-004 nhánh thành công"]
    D -->|"FAILED / PENDING / timeout"| G["Yêu cầu MOD-08 hủy payment"] --> E
    E --> H{"Còn hold quá hạn?"}
    H -->|Có| B
    H -->|Không| I["Kết thúc, ghi metric"]
    L["Request khách: tạo đơn / thêm ghế"] --> M{"expires_at ≤ now()?"}
    M -->|Có| N["Expire inline cùng transaction, trả 409 BKG_HOLD_EXPIRED"]
    M -->|Không| O["Xử lý bình thường"]
```

## WF-BKG-004 — Thanh toán sát hạn và thanh toán muộn

| Mục | Nội dung |
|---|---|
| Actor | Customer, MOD-08 |
| Trigger | `beginPayment` (API-BKG-022); `payment.payment.succeeded` / `payment.payment.failed` |
| Input | `orderId`, `paymentId`, `amount` |
| Output | Đơn PAID; hoặc hold ACTIVE lại; hoặc EXPIRED + hoàn tiền |
| DB changes | Như WF-BKG-001 (thành công) / WF-BKG-003 (hết hạn) |
| Events | `booking.order.paid`, `booking.hold.converted` / `booking.order.expired`; thanh toán muộn → ghi outbox, sau commit giao command `RefundLatePayment(paymentId)` cho PAY → `payment.refund.requested` |
| Failure handling | Consumer idempotent theo `paymentId`; amount lệch `total_amount` → không chuyển đổi, alert, coi như late payment |

```mermaid
flowchart TD
    S["MOD-08 gọi beginPayment"] --> T{"now trước expires_at?"}
    T -->|Không| X["409 BKG_HOLD_EXPIRED, MOD-08 không charge"]
    T -->|Có| P["Hold PAYMENT_PENDING, deadline = expires_at + 120 giây"]
    P --> R{"Kết quả payment"}
    R -->|"SUCCEEDED trước deadline"| OK["Chuyển đổi nguyên tử: đơn PAID, ghế SOLD"]
    R -->|"FAILED, còn TTL"| BACK["Hold về ACTIVE, khách thử lại"]
    R -->|"FAILED, hết TTL"| EXP["Hold EXPIRED, đơn EXPIRED"]
    R -->|"Không phản hồi tới deadline"| SW["Sweeper: WF-BKG-003"]
    SW --> LATE{"SUCCEEDED đến sau khi EXPIRED?"}
    LATE -->|Có| REF["ghi outbox, sau commit giao command RefundLatePayment cho PAY, hoàn tiền tự động, thông báo khách"]
    LATE -->|Không| END1["Kết thúc"]
```

## WF-BKG-005 — Đồng bộ snapshot + delta

| Mục | Nội dung |
|---|---|
| Actor | Customer/Guest client, Broadcaster |
| Trigger | Mở trang chọn ghế; mỗi thay đổi `performance_seats` |
| Input | `performanceId`, `lastSeq` |
| Output | Trạng thái ghế client khớp server |
| DB changes | Không (đọc) |
| Events | WS `seat.status_changed`, `seat.snapshot_required` |
| Failure handling | Gap → API-BKG-002; ngoài buffer → 410 → snapshot; WS hỏng → polling |

```mermaid
sequenceDiagram
    participant FE as Client
    participant WS as WS Gateway
    participant BC as Broadcaster
    participant API as BKG API
    participant DB as PostgreSQL
    FE->>WS: subscribe performance P
    WS->>BC: đăng ký room P
    FE->>API: GET /performances/P/seats
    API->>BC: currentSeq(P) = 120
    API->>DB: SELECT trạng thái hiệu lực, version
    API-->>FE: snapshot asOfSeq 120
    BC-->>FE: delta seq 121 (đã buffer trong lúc tải snapshot)
    FE->>FE: Áp delta nếu version mới hơn
    BC-->>FE: delta seq 123
    FE->>FE: Phát hiện thiếu seq 122
    FE->>API: GET /performances/P/seats/changes?afterSeq=121
    API-->>FE: delta 122, 123
```

## WF-BKG-006 — Nhiều tab và mất kết nối

| Mục | Nội dung |
|---|---|
| Actor | Customer (tab A, tab B, thiết bị 2) |
| Trigger | Mở tab mới; thay đổi hold; WS mất heartbeat |
| Input | `holdId`, `lastSeq` |
| Output | Mọi tab hiển thị cùng hold; UI đúng sau reconnect |
| DB changes | Không (trừ thao tác khách thực hiện) |
| Events | WS `hold.status_changed` (kênh `user:{userId}`), BroadcastChannel `vticket-hold` |
| Failure handling | Server là nguồn sự thật; mọi message cục bộ chỉ kích hoạt refetch |

```mermaid
sequenceDiagram
    participant TA as Tab A
    participant TB as Tab B
    participant BCH as BroadcastChannel
    participant API as BKG API
    participant WS as WS user channel
    TB->>API: GET /me/holds/active?performanceId=P
    API-->>TB: hold H, expiresAt
    TA->>API: DELETE /holds/H/items/S2
    API-->>TA: 200 hold H còn S1
    TA->>BCH: hold-changed H
    WS-->>TB: hold.status_changed H
    TB->>API: GET /holds/H
    API-->>TB: hold H còn S1
    Note over TA: Mất kết nối 60 giây, hold vẫn ACTIVE
    TA->>WS: reconnect, resubscribe lastSeq
    TA->>API: GET /me/holds/active?performanceId=P
    API-->>TA: hold H còn 2 phút
```

## WF-BKG-007 — Giải phóng ghế và hủy đơn

| Mục | Nội dung |
|---|---|
| Actor | Customer |
| Trigger | API-BKG-007, 008, 011 |
| Input | `holdId` / `orderId`, `performanceSeatId`, `reason` |
| Output | Hold RELEASED / item inactive; đơn CANCELLED |
| DB changes | `seat_hold_items.is_active=false`; ghế → AVAILABLE; `seat_holds` → RELEASED; `orders` → CANCELLED; `order_items` → VOID |
| Events | `booking.hold.released`, `booking.order.cancelled` |
| Failure handling | State guard; release lặp trả trạng thái hiện tại; nếu MOD-08 có payment `PENDING` → gọi hủy trước, lỗi → 409 |

```mermaid
flowchart TD
    A["Khách: bỏ ghế / bỏ hết / hủy đơn"] --> B{"Hold status"}
    B -->|PAYMENT_PENDING| X["409 BKG_HOLD_PAYMENT_IN_PROGRESS"]
    B -->|"EXPIRED / RELEASED / CONVERTED"| Y["Trả trạng thái hiện tại"]
    B -->|ACTIVE| C{"Thao tác"}
    C -->|"Bỏ 1 ghế, chưa có đơn"| D["Item inactive, ghế AVAILABLE"]
    C -->|"Bỏ 1 ghế, đã có đơn"| Z["409 BKG_HOLD_HAS_ORDER"]
    C -->|"Bỏ hết / hủy đơn"| E["Hold RELEASED, ghế AVAILABLE, đơn CANCELLED nếu có"]
    D --> F["Outbox + delta WS"]
    E --> F
```

## WF-BKG-008 — Phục hồi giao dịch (reconcile)

| Mục | Nội dung |
|---|---|
| Actor | Reconciler (60 giây), Operator |
| Trigger | Lịch; API-BKG-018; alert |
| Input | Cửa sổ thời gian, `performanceId?`, `dryRun` |
| Output | Báo cáo run: anomaly, hành động, kết quả |
| DB changes | Theo bảng quy tắc [technical-design.md §8](technical-design.md); `order_anomalies` cho trường hợp chưa tự sửa được; `audit_logs` |
| Events | Như hành động tương ứng (`booking.order.paid`, `booking.hold.expired`…) |
| Failure handling | Mỗi anomaly một transaction; nguồn sự thật không phản hồi → bỏ qua lần này; vi phạm invariant → không tự sửa, alert P1 |

```mermaid
flowchart TD
    A["Reconciler run"] --> B["Quét anomaly R1..R6"]
    B --> C{"Loại anomaly"}
    C -->|"R1 payment SUCCEEDED, đơn PENDING_PAYMENT, hold còn hiệu lực"| D["Chuyển đổi như WF-BKG-001"]
    C -->|"R2 payment SUCCEEDED, hold hết hiệu lực"| E["Late payment, yêu cầu hoàn tiền"]
    C -->|"R3 PAYMENT_PENDING quá deadline, payment FAILED/CANCELLED"| F["Expire hold + đơn"]
    C -->|"R4 ghế HELD nhưng hold đã kết thúc"| G["Trả ghế AVAILABLE"]
    C -->|"R5 ghế SOLD quá 10 phút chưa có vé"| H["Phát lại booking.order.paid qua outbox"]
    C -->|"R6 outbox chưa publish quá 60 giây"| I["Đánh thức relay, alert"]
    C -->|"R7 ghế và hold lệch HELD / PAYMENT_PENDING"| L["Căn trạng thái ghế theo hold"]
    C -->|"R8 hold RECOVERY quá hạn 15 phút"| M["Không tự trả ghế, cảnh báo Operator"]
    C -->|"Vi phạm invariant"| J["Không sửa, ghi order_anomalies INVARIANT_VIOLATION, alert P1"]
    D & E & F & G & H & I & L --> K["Ghi audit + báo cáo run"]
    M & J --> N["Anomaly hiển thị ở SCR-BKG-010 (WF-BKG-014)"]
```

## WF-BKG-009 — Khóa / bảo trì / để dành / mở khóa ghế

| Mục | Nội dung |
|---|---|
| Actor | Organizer, Venue Manager, Operator |
| Trigger | API-BKG-015 / 016 |
| Input | `performanceSeatIds[]` (≤ 5.000), `zoneItems[]`, `targetStatus` (`BLOCKED` / `MAINTENANCE` / `RESERVED`), `reason`, `reservedFor`, `note`, `mode` |
| Output | Số ghế đổi trạng thái, ghế bị bỏ qua |
| DB changes | `performance_seats.status`, `block_reason`, `reserved_for`, `blocked_by`, `version+1`; khu đứng: `blocked_qty`/`reserved_qty`; `audit_logs` |
| Events | `booking.seat.blocked` / `booking.seat.unblocked` + `booking.seat.status_changed`; WS `seat.status_changed`, `zone.availability_changed` |
| Failure handling | `ALL_OR_NOTHING` rollback khi có ghế không hợp lệ; chia lô 1.000 ghế/transaction cho yêu cầu lớn ở chế độ PARTIAL |

Các bước: 1) xác thực + scope; 2) kiểm tra trạng thái đích và lý do thuộc role (BR-BKG-031: PERM-BKG-009 khóa, PERM-BKG-017 bảo trì, PERM-BKG-018 để dành); 3) `UPDATE … SET status = :target, block_reason = …, reserved_for = … WHERE id = ANY(:ids) AND status = 'AVAILABLE'`; 4) so sánh số dòng với chế độ; 5) outbox + audit; 6) trả kết quả. Mở khóa: `WHERE status = :fromStatus` → `AVAILABLE`.

```mermaid
flowchart TD
    A["API-BKG-015 targetStatus"] --> B{"Role được phép trạng thái đích?"}
    B -->|"Không"| X["403 BKG_BLOCK_REASON_NOT_ALLOWED"]
    B -->|"BLOCKED + reason"| C["AVAILABLE → BLOCKED"]
    B -->|"MAINTENANCE"| D["AVAILABLE → MAINTENANCE, block_reason = MAINTENANCE"]
    B -->|"RESERVED + reservedFor"| E["AVAILABLE → RESERVED, reserved_for"]
    C & D & E --> F{"Số dòng khớp chế độ?"}
    F -->|"Không, ALL_OR_NOTHING"| Y["Rollback, 409 BKG_SEAT_NOT_BLOCKABLE"]
    F -->|"Có"| G["Outbox booking.seat.status_changed + audit"]
    G --> H["WS seat.status_changed"]
    E -.-> I["Phát hành vé mời (WF-BKG-013)"]
```

## WF-BKG-010 — Khởi tạo tồn kho và hủy suất diễn

| Mục | Nội dung |
|---|---|
| Actor | MOD-02 |
| Trigger | Chuẩn bị mở bán (API-BKG-021); `catalog.performance.cancelled` |
| Input | `performanceId` |
| Output | Tồn kho sẵn sàng / mọi hold bị giải phóng |
| DB changes | INSERT `performance_seats` theo lô; khi hủy: hold → RELEASED (`end_reason=PERFORMANCE_CANCELLED`), đơn chờ → CANCELLED |
| Events | `booking.inventory.materialized`; `booking.hold.released`, `booking.order.cancelled` (đơn PAID do MOD-08 hoàn tiền theo `catalog.performance.cancelled`) |
| Failure handling | `ON CONFLICT DO NOTHING` → idempotent; lỗi giữa chừng → gọi lại tiếp tục |

```mermaid
flowchart LR
    A["MOD-02 chuẩn bị mở bán"] --> B["API-BKG-021 prepareInventory"]
    B --> C{"Seat map version PUBLISHED?"}
    C -->|Không| D["Lỗi BKG_SEAT_MAP_NOT_PUBLISHED"]
    C -->|Có| E["INSERT performance_seats lô 5.000, ON CONFLICT DO NOTHING"]
    E --> F["Trả thống kê, MOD-02 chuyển ON_SALE"]
    G["catalog.performance.cancelled"] --> H["Release mọi hold, hủy đơn PENDING_PAYMENT"]
    H --> I["Đơn PAID: MOD-08 hoàn tiền, BKG nhận payment.refund.succeeded"]
```

## WF-BKG-011 — Checkout: giỏ → người tham dự → voucher → xác nhận → thanh toán

Liên kết: WF11 (WF-GEN-011), WF12 (WF-GEN-012), WF13 (WF-GEN-013).

| Mục | Nội dung |
|---|---|
| Actor | Customer; MOD-07 (giá, voucher); MOD-08 (fee policy, thanh toán) |
| Trigger | Khách bấm "Tiếp tục" từ giỏ (SCR-BKG-002) |
| Input | `holdId`, `buyer`, người tham dự, `code` voucher, `pricingVersion`, `acceptTerms` |
| Output | Đơn đã xác nhận + `nextAction` (`PAYMENT` hoặc `DONE` cho đơn 0 đồng) |
| DB changes | `orders` (tạo, `version+1` mỗi lần sửa, `confirmed_at`), `order_items` (người tham dự); đơn 0 đồng: `orders.status = PAID`, `seat_holds.status = CONVERTED`, `performance_seats HELD → SOLD`, `sold_qty` |
| Events | `booking.order.created`, `booking.order.checkout_confirmed`; đơn 0 đồng: `booking.order.paid`, `booking.seat.status_changed` |
| Failure handling | Mỗi bước một transaction + `Idempotency-Key`/`If-Match`; giá đổi → 409 `BKG_PRICE_CHANGED`, khách xác nhận lại; hold hết hạn → về sơ đồ ghế |

```mermaid
sequenceDiagram
    actor C as Customer
    participant B as BKG API
    participant P as MOD-07 PRC
    participant F as MOD-08 PAY
    C->>B: POST /orders (API-BKG-009)
    B->>P: Tính giá (API-PRC-010)
    B->>F: Đọc fee policy hiện hành
    B-->>C: 201 PENDING_PAYMENT, pricingVersion 1
    C->>B: PUT attendees, If-Match (API-BKG-026)
    B-->>C: 200 version + 1
    C->>B: POST vouchers (API-BKG-027)
    B->>P: applyOffers (API-PRC-024) trong tx BKG
    B-->>C: 200 discount, pricingVersion 2
    C->>B: POST checkout pricingVersion 2 (API-BKG-029)
    alt Giá hoặc voucher đổi
        B-->>C: 409 BKG_PRICE_CHANGED kèm giá mới
    else Tổng bằng 0
        B->>B: Đơn PAID, hold CONVERTED, ghế SOLD, outbox booking.order.paid
        B-->>C: 200 nextAction DONE
    else Tổng lớn hơn 0
        B->>B: confirmed_at, outbox booking.order.checkout_confirmed
        B-->>C: 200 nextAction PAYMENT /checkout/orderId/payment
        C->>F: Thanh toán (SCR-PAY-002)
        F->>B: beginPayment: hold và ghế PAYMENT_PENDING
    end
```

## WF-BKG-012 — Giữ vé khu đứng (GA)

Liên kết: WF11 (WF-GEN-011).

| Mục | Nội dung |
|---|---|
| Actor | Customer |
| Trigger | API-BKG-003 (`zoneItems`) hoặc API-BKG-024 |
| Input | `zoneInventoryId`, `quantity` |
| Output | Hold có item khu đứng; số chỗ còn |
| DB changes | `performance_zone_inventories.held_qty`, `version+1`; `seat_hold_items` (`zone_inventory_id`, `quantity`) |
| Events | `booking.hold.created` (khi tạo hold mới); WS `hold.status_changed` (room `user:{userId}`), `zone.availability_changed` |
| Failure handling | UPDATE có điều kiện sức chứa → 0 dòng = hết chỗ, rollback toàn bộ request |

```mermaid
flowchart TD
    A["PUT zone-items quantity n"] --> B["Khóa hold FOR UPDATE, tính delta = n − hiện tại"]
    B --> C{"Tổng vé ≤ order.max_tickets?"}
    C -->|"Không"| X["422 BKG_MAX_TICKETS_EXCEEDED"]
    C -->|"Có"| D["UPDATE zone SET held_qty = held_qty + delta WHERE held + sold + blocked + reserved + delta ≤ capacity"]
    D --> E{"1 dòng?"}
    E -->|"0 dòng"| Y["409 BKG_ZONE_SOLD_OUT, available"]
    E -->|"1 dòng"| F["Cập nhật seat_hold_items, outbox"]
    F --> G["WS zone.availability_changed"]
```

## WF-BKG-013 — Phát hành vé mời từ ghế RESERVED

Liên kết: WF13 (WF-GEN-013) cho phần phát hành vé.

| Mục | Nội dung |
|---|---|
| Actor | Organizer; MOD-01 (phê duyệt); MOD-09 (phát vé); MOD-14 (gửi vé) |
| Trigger | API-BKG-032 |
| Input | `performanceSeatIds[]`/`zoneItems[]` ở `RESERVED`, `recipientEmail`, `orderType`, `note` |
| Output | Đơn `COMPLIMENTARY`/`INTERNAL` 0 đồng `PAID`, hoặc đơn chờ phê duyệt |
| DB changes | `orders` (`hold_id` null, `approval_request_id`), `order_items`; `performance_seats RESERVED → SOLD`; khu đứng `reserved_qty → sold_qty` |
| Events | `booking.order.paid` (MOD-09 phát vé); nhận `identity.approval.approved` / `identity.approval.rejected` |
| Failure handling | All-or-nothing; ghế không `RESERVED` → 409; phê duyệt quá `invitation.approval_ttl_hours` → đơn `EXPIRED`, ghế vẫn `RESERVED` |

```mermaid
flowchart TD
    A["POST invitations"] --> B{"Ghế đều RESERVED, người nhận hợp lệ?"}
    B -->|"Không"| X["409 BKG_SEAT_NOT_RESERVED / 422 BKG_RECIPIENT_NOT_FOUND"]
    B -->|"Có"| C{"Số ghế vượt ngưỡng phê duyệt?"}
    C -->|"Không"| D["Một tx: đơn PAID 0 đồng, ghế RESERVED → SOLD, outbox booking.order.paid"]
    C -->|"Có"| E["Đơn PENDING_PAYMENT + approval_request_id, 202"]
    E --> F{"Kết quả MOD-01"}
    F -->|"identity.approval.approved"| D
    F -->|"rejected"| G["Đơn CANCELLED, ghế vẫn RESERVED"]
    F -->|"Quá hạn"| H["Đơn EXPIRED, ghế vẫn RESERVED"]
    D --> I["MOD-09 phát vé, MOD-14 gửi người nhận"]
```

## WF-BKG-014 — Xử lý đơn hàng bất thường

Liên kết: WF14 (WF-GEN-014), WF15 (WF-GEN-015), WF26 (WF-GEN-026).

| Mục | Nội dung |
|---|---|
| Actor | Reconciler, Operator; MOD-08 (hoàn tiền); MOD-09 (support case) |
| Trigger | Reconciler ghi `order_anomalies`; Operator mở SCR-BKG-010 |
| Input | `anomalyId`, `action`, `reason`, `refundItemIds?`, `supportCaseId?` |
| Output | Anomaly `RESOLVED` / `ESCALATED` |
| DB changes | `order_anomalies` (`status`, `resolution`, `resolved_by`, `version+1`); `audit_logs` |
| Events | `booking.order.anomaly_detected`, `booking.order.anomaly_resolved`; theo hành động: yêu cầu hoàn tiền MOD-08, `booking.order.paid` (RECONCILE) |
| Failure handling | Hành động idempotent; MOD-08/MOD-09 lỗi → anomaly giữ `IN_REVIEW`, thử lại; không có hành động đặt trực tiếp `PAID`/`SOLD` |

```mermaid
flowchart TD
    A["Reconciler phát hiện"] --> B["INSERT order_anomalies OPEN (partial unique đơn, loại)"]
    B --> C["Operator mở SCR-BKG-010, anomaly IN_REVIEW"]
    C --> D{"Hành động hợp lệ cho loại?"}
    D -->|"Không"| X["422 BKG_ANOMALY_ACTION_NOT_ALLOWED"]
    D -->|"RECONCILE"| E["Chạy reconcile cho một đơn (API-BKG-018 orderId)"]
    D -->|"REQUEST_REFUND"| F["Yêu cầu hoàn tiền MOD-08"]
    D -->|"LINK_SUPPORT_CASE"| G["Gắn support case MOD-09"]
    D -->|"ESCALATE_TTM"| H["Anomaly ESCALATED, chuyển MOD-20"]
    D -->|"MARK_RESOLVED"| I["Ghi nhận đã xử lý ngoài hệ thống"]
    E & F & G & I --> J["Anomaly RESOLVED + audit"]
```

## WF-BKG-015 — Phục hồi khi máy chủ khởi động lại

Liên kết: WF28 (WF-GEN-028).

| Mục | Nội dung |
|---|---|
| Actor | System |
| Trigger | Instance khởi động (sau crash/deploy) |
| Input | `recovery.startup_window_minutes` (30) |
| Output | Trạng thái nhất quán; `epoch` mới; readiness = sẵn sàng |
| DB changes | Như reconcile R1..R8 trong cửa sổ; `idempotency_records` `IN_PROGRESS` quá `locked_until` được chiếm lại |
| Events | Như hành động reconcile; outbox relay phát lại event chưa publish |
| Failure handling | Lượt phục hồi lỗi → readiness vẫn chưa sẵn sàng, thử lại có backoff; alert khi quá 2 phút |

```mermaid
flowchart TD
    A["Instance khởi động"] --> B["Readiness = chưa sẵn sàng"]
    B --> C["Chiếm lại idempotency IN_PROGRESS quá hạn"]
    C --> D["Reconcile giới hạn cửa sổ 30 phút: R1..R8"]
    D --> E["Outbox relay phát lại event chưa publish"]
    E --> F["Tăng epoch của broadcaster"]
    F --> G["Readiness = sẵn sàng, nhận request ghi"]
    G --> H["Client cũ subscribe với epoch cũ"]
    H --> I["seat.snapshot_required EPOCH_CHANGED, tải snapshot"]
```

**Ngoại lệ WF-BKG-008 và WF-BKG-014.** R5 áp dụng cả đơn không có payment hợp lệ do tổng bằng 0. Áp dụng [nhánh A của WF15](../../07-workflows/wf15-paid-without-ticket.md), bỏ qua refund và đối soát payment.

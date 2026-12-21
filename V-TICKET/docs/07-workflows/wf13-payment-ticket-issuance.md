# WF-GEN-013 — Thanh toán và phát hành vé (đặc tả WF13)

> Từ đơn `PENDING_PAYMENT` đến vé `ISSUED`: bắt đầu thanh toán (ghế `HELD → PAYMENT_PENDING`), nhà cung cấp **mô phỏng** trả kết quả, chuyển đổi nguyên tử (ghế `PAYMENT_PENDING → SOLD`), phát hành vé bất đồng bộ qua Transactional Outbox.
> Thanh toán là **mô phỏng** ([ADR-013](../18-decisions/ADR-013-simulated-payment-provider.md)) — không xử lý tiền/thẻ thật.
> Trạng thái: **⬜ Not Started (Planned)**.

## 1. Tổng quan

| Mục | Nội dung |
|---|---|
| ID | `WF-GEN-013` (= WF13) |
| Module | MOD-08 PAY (payment, sổ cái, ví); MOD-04 BKG (hold, đơn, ghế); MOD-09 TKT (vé); MOD-07 PRC (tiêu thụ giá khóa, voucher); MOD-14 OPS (outbox relay, Notification Center) |
| Actor | ROLE-02 CUSTOMER; hệ thống: `SimulatedProvider` (callback ký HMAC), outbox relay, consumer BKG/TKT/PRC |
| Trigger | Customer bấm "Thanh toán" trên SCR-PAY-002 với đơn `PENDING_PAYMENT` đã xác nhận checkout (API-BKG-029, `booking.order.checkout_confirmed` — [WF-GEN-012](wf12-order-voucher.md)) |
| Input | `orderId`, `method` (`WALLET` ví mô phỏng / `SIM_CARD` cổng sandbox), header `Idempotency-Key` |
| Điều kiện trước | Đơn `PENDING_PAYMENT` của user; hold `ACTIVE` còn ≥ `payment.min_hold_remaining_seconds` (10 s, BR-PAY-008); không có payment `PENDING` khác cho đơn (BR-PAY-035); đơn chưa có payment `SUCCEEDED` (INV-004) |
| Kết quả / điều kiện sau | Payment `SUCCEEDED`; bút toán cân bằng (Nợ ví khách hoặc clearing / Có escrow của suất diễn — BR-PAY-012); đơn `PAID`; hold `CONVERTED`; ghế `PAYMENT_PENDING → SOLD`; mỗi `order_item` có đúng một vé `ISSUED` với QR ký số; khách nhận thông báo và xem vé tại SCR-TKT-001 |
| Phase | Phase 2 — Hoàn thiện hệ thống bán vé |

## 2. Các bước chính

1. **Tạo payment** API-PAY-004: PAY tra `idempotency_records`; lấy số tiền từ `orders.total_amount` do BKG tính (BR-PAY-007), bỏ qua `amount` từ client; INSERT `payments` `PENDING` trong TX riêng **trước** khi gọi BKG (Proposed, ADR-017) để `paymentId` luôn có dòng tương ứng.
2. **Bắt đầu thanh toán ở BKG** — PAY gọi port `beginPayment(orderId, paymentId)` (API-BKG-022). Sau khi khóa đủ, BKG lấy decision_at bằng clock_timestamp(), từ chối nếu decision_at ≥ expires_at. Không dùng giờ đầu TX. Trong một transaction BKG, **chỉ khi** `decision_at < expires_at`: hold `ACTIVE → PAYMENT_PENDING`, `payment_deadline_at = expires_at + payment.grace_seconds` (120 s), mọi ghế `HELD → PAYMENT_PENDING` (`version + 1`), đơn `expires_at = payment_deadline_at` (BR-BKG-013), outbox `booking.hold.payment_started`. Hold đã hết hạn → `BKG_HOLD_EXPIRED`, PAY trả `409 PAY_ORDER_NOT_PAYABLE`, payment `CANCELLED`; biên ≥ 15 s kiểm một lần ở checkout API-BKG-029 (Proposed, ADR-017), PAY không phát `PAY_HOLD_TOO_CLOSE_TO_EXPIRY` nữa.
3. **PAY** INSERT `payment_attempts` (payment đã có từ bước 1; nếu `beginPayment` từ chối → payment `CANCELLED`) (tối đa 3 attempt/payment, BR-PAY-030).
4. **Thu tiền:**
   - `WALLET`: một transaction PAY khóa dòng `wallets` (INV-015), entry Nợ ví khách / Có escrow suất diễn, payment `SUCCEEDED`, outbox `payment.payment.succeeded` → trả `200`.
   - `SIM_CARD`: `createCharge` tới provider → `202 PENDING`; provider gọi callback ký HMAC (API-PAY-006); dedupe theo `provider_reference`; transaction PAY: entry Nợ clearing / Có escrow, payment `SUCCEEDED`, outbox.
5. **Chuyển đổi ở BKG** (consumer `payment.payment.succeeded`, idempotent theo `paymentId`) — **một transaction** (BR-BKG-028): đơn `PAID`, hold `PAYMENT_PENDING → CONVERTED`, ghế `PAYMENT_PENDING → SOLD` (gán `order_item_id`), PRC `consumeLocks`, outbox `booking.hold.converted` + `booking.order.paid`. Guard: đơn còn `PENDING_PAYMENT` và `succeeded_at ≤ payment_deadline_at`, đúng tiền, hold PAYMENT_PENDING và đúng chủ. Event đã xử lý thì no-op; ngược lại → [WF-GEN-014](wf14-late-payment-after-hold-expiry.md).
6. **Phát hành vé ở TKT** (consumer `booking.order.paid`, inbox `processed_events`): một transaction INSERT `tickets` `ISSUED` cho từng item (`owner_user_id` = người mua, QR `VT1.<payload>.<sig>` Ed25519 không chứa PII — BR-TKT-006), INSERT `ticket_ownerships` (`PURCHASE`), outbox `ticket.ticket.issued`. Partial unique index `tickets(performance_seat_id)` với trạng thái hợp lệ chặn vé thứ hai (INV-002).
7. **Hậu xử lý song song:** PRC chuyển redemption `RESERVED → COMMITTED` và phát `pricing.voucher.redeemed`; PAY lập biên nhận `payment_receipts` (FEAT-PAY-019, SCR-PAY-018); Notification Center (MOD-14, FEAT-OPS-026, FEAT-OPS-027) gửi email/in-app "Vé đã sẵn sàng" kèm vé (FEAT-TKT-014) và biên nhận; WS `payment.status_changed`, `ticket.status_changed` tới Customer Portal.

## 3. Sơ đồ tuần tự

```mermaid
sequenceDiagram
    autonumber
    actor C as Customer
    participant PAY as MOD-08 PAY
    participant BKG as MOD-04 BKG
    participant PSP as SimulatedProvider
    participant OB as Outbox relay
    participant TKT as MOD-09 TKT
    participant PRC as MOD-07 PRC
    participant NTF as MOD-14 Notification
    C->>PAY: POST /orders/orderId/payments, Idempotency-Key K, SIM_CARD
    PAY->>PAY: Tra idempotency_records theo K
    PAY->>PAY: TX riêng INSERT payments PENDING
    PAY->>BKG: beginPayment orderId, paymentId
    BKG->>BKG: hold PAYMENT_PENDING, ghế HELD sang PAYMENT_PENDING, deadline = expires_at + 120s
    BKG-->>PAY: OK, totalAmount
    PAY->>PAY: INSERT attempt 1
    PAY->>PSP: createCharge amount, attemptRef
    PSP-->>PAY: PROCESSING, providerRef
    PAY-->>C: 202 PENDING
    PSP->>PAY: Callback ký HMAC, SUCCEEDED
    PAY->>PAY: TX payment SUCCEEDED, entry Nợ clearing Có escrow, outbox
    OB->>BKG: payment.payment.succeeded
    BKG->>BKG: TX đơn PAID, hold CONVERTED, ghế PAYMENT_PENDING sang SOLD
    BKG->>OB: booking.hold.converted, booking.order.paid
    par Phát hành vé
        OB->>TKT: booking.order.paid
        TKT->>TKT: Dedupe eventId, INSERT tickets ISSUED, ticket_ownerships
        TKT->>OB: ticket.ticket.issued
    and Ghi nhận voucher
        OB->>PRC: booking.order.paid
        PRC->>PRC: Redemption COMMITTED, pricing.voucher.redeemed
    end
    OB->>NTF: ticket.ticket.issued
    NTF-->>C: Email và thông báo vé, biên nhận
```

## 4. Sơ đồ quyết định

```mermaid
flowchart TD
    A["POST payment"] --> B{"Idempotency-Key đã có?"}
    B -->|"Có"| B1["Trả response đã lưu"]
    B -->|"Không"| C{"Đơn PENDING_PAYMENT, chưa có payment PENDING?"}
    C -->|"Không"| C1["409 PAY_ORDER_NOT_PAYABLE hoặc PAY_PAYMENT_IN_PROGRESS"]
    C -->|"Có"| D{"beginPayment: decision_at < expires_at?"}
    D -->|"Không"| D1["409 PAY_ORDER_NOT_PAYABLE (BKG_HOLD_EXPIRED), payment CANCELLED"]
    D -->|"Có"| E["Hold và ghế sang PAYMENT_PENDING"]
    E --> F{"Kết quả provider"}
    F -->|"SUCCEEDED trước deadline"| G["Đơn PAID, ghế SOLD"]
    G --> H{"TKT phát hành vé thành công?"}
    H -->|"Có"| H1["Vé ISSUED, thông báo khách"]
    H -->|"Không, hết lượt retry"| H2["WF-GEN-015: đã thanh toán nhưng chưa có vé"]
    F -->|"FAILED, còn TTL, còn attempt"| I["Hold về ACTIVE, ghế về HELD, khách thử lại"]
    I --> A
    F -->|"FAILED, hết TTL"| J["Hold EXPIRED, ghế AVAILABLE, đơn EXPIRED"]
    F -->|"Chưa có kết quả"| K{"Quá deadline expires_at + 120s?"}
    K -->|"Chưa"| F
    K -->|"Rồi"| L["Hold EXPIRED, ghế AVAILABLE, yêu cầu provider hủy attempt"]
    L --> M{"Provider vẫn báo SUCCEEDED về sau?"}
    M -->|"Có"| N["WF-GEN-014: hoàn tiền thanh toán muộn"]
    M -->|"Không"| O["Payment CANCELLED"]
```

## 5. Nhánh xử lý

| Nhánh | Điều kiện | Xử lý |
|---|---|---|
| Success — ví | Số dư đủ | Payment `SUCCEEDED` đồng bộ trong request, vé phát hành trong vài giây (mục tiêu, chưa đo) |
| Success — cổng sandbox | Callback `SUCCEEDED` trước `payment_deadline_at` | Như bước 4–6; callback trong grace 120 s vẫn hợp lệ (BR-PAY-009) |
| Alternative — retry cùng key | Client timeout, double-click | Trả response đã lưu, không gọi provider lần hai |
| Alternative — đơn 0 đồng | `total_amount = 0` (vé miễn phí, giảm 100%, vé mời từ ghế `RESERVED` — FEAT-BKG-029) | Quyết định D7: không tạo payment; BKG xác nhận trực tiếp khi checkout: đơn `PENDING_PAYMENT → PAID`, hold `CONVERTED`, ghế `HELD → SOLD`, `booking.order.paid` → TKT phát hành như bước 6. INV-004 (≤ 1 payment `SUCCEEDED`/đơn) không bị vi phạm vì đơn không có payment |
| Failure — thẻ bị từ chối / ví thiếu | `PAY_PROVIDER_DECLINED`, `PAY_INSUFFICIENT_FUNDS` | Attempt `FAILED`; còn TTL và còn attempt → hold `PAYMENT_PENDING → ACTIVE`, ghế `PAYMENT_PENDING → HELD`, khách thử lại; hết 3 attempt → payment `FAILED`, `payment.payment.failed` |
| Failure — callback trùng / chữ ký sai | Provider gửi lại; HMAC không khớp | Dedupe theo `provider_reference` → no-op; chữ ký sai → `401 PAY_INVALID_SIGNATURE`, không đổi trạng thái |
| Failure — phát hành vé lỗi | Consumer TKT lỗi DB, hết retry → dead-letter | [WF-GEN-015](wf15-paid-without-ticket.md) |
| Cancellation | Khách hủy trên trang provider / hủy đơn khi payment `PENDING` | PAY gọi `adapter.cancel`; chỉ `CANCELLED` khi provider xác nhận; hold về `ACTIVE` nếu còn TTL. BKG không cho khách release hold `PAYMENT_PENDING` (`409 BKG_HOLD_PAYMENT_IN_PROGRESS`) |
| Expiry | Không có kết quả tới `payment_deadline_at` | Sweeper BKG hỏi PAY: `SUCCEEDED` → chuyển đổi; khác → hold `EXPIRED`, ghế `PAYMENT_PENDING → AVAILABLE`, đơn `EXPIRED`, PAY hủy attempt ([WF-BKG-003](../06-modules/04-booking-engine/workflows.md)) |
| Recovery — kết quả muộn | Provider báo thành công sau khi hold đã `EXPIRED` | [WF-GEN-014](wf14-late-payment-after-hold-expiry.md) |
| Recovery — payment treo | Payment `PENDING` quá timeout + 5 phút | Job mỗi 60 s hỏi `getStatus` ([WF-PAY-008](../06-modules/08-wallet-payment/workflows.md)) |

## 6. Thay đổi dữ liệu

| Bước | Bảng (module sở hữu) | Chuyển trạng thái / thay đổi |
|---|---|---|
| 1 | `idempotency_records` (Shared Kernel, `scope = PAY`) | INSERT key + hash + response |
| 2 | `seat_holds` (BKG) | `ACTIVE → PAYMENT_PENDING`, `payment_deadline_at` |
| 2 | `performance_seats` (BKG) | `HELD → PAYMENT_PENDING`, `version + 1` |
| 2 | `orders` (BKG) | `expires_at = payment_deadline_at` (trạng thái giữ `PENDING_PAYMENT`) |
| 3–4 | `payments`, `payment_attempts` (PAY) | `PENDING → SUCCEEDED` (partial unique `payments(order_id) WHERE status='SUCCEEDED'`) |
| 4 | `wallets`, `journal_entries`, `ledger_postings`, `ledger_accounts` (PAY) | Trừ ví / ghi clearing; Có escrow suất diễn; Σ Nợ = Σ Có (INV-003) |
| 5 | `orders`, `order_items`, `seat_holds`, `performance_seats` (BKG) | Đơn `PAID`; item `CONFIRMED`; hold `CONVERTED`; ghế `PAYMENT_PENDING → SOLD`, gán `order_item_id` |
| 5 | `price_locks` (PRC) | `consumeLocks` |
| 6 | `tickets`, `ticket_ownerships`, `processed_events` (TKT / Shared Kernel) | INSERT vé `ISSUED`, ownership `PURCHASE`, inbox event id |
| 7 | `voucher_redemptions` (PRC); `payment_receipts` (PAY); `notifications`, `notification_deliveries` (OPS) | `RESERVED → COMMITTED`; biên nhận; bản ghi gửi thông báo |
| Mọi bước | `outbox_messages`, `domain_events`, `audit_logs` | Append-only (INV-013) |

## 7. Domain events

| Event | Publisher | Consumer |
|---|---|---|
| `booking.hold.payment_started` | BKG | WS broadcaster (ghế hiển thị "đang thanh toán"), MOD-20 (timeline) |
| `payment.payment.succeeded` | PAY | BKG (chuyển đổi), MOD-11 (doanh thu) |
| `payment.payment.failed` | PAY | BKG (hold về `ACTIVE` nếu còn TTL), Notification |
| `booking.hold.converted`, `booking.order.paid` | BKG | TKT (phát hành), PRC (commit voucher, consume lock), MOD-05 WRM (thống kê bán) |
| `ticket.ticket.issued` | TKT | Notification Center (MOD-14), MOD-11 |
| `pricing.voucher.redeemed` | PRC | MOD-02 (thống kê khuyến mãi) |
| `booking.hold.expired`, `booking.order.expired` | BKG | PAY (hủy attempt), PRC (nhả voucher) |

## 8. Điểm idempotency

| Điểm | Cơ chế |
|---|---|
| POST payment | `Idempotency-Key` (BR-PAY-006) |
| Callback provider | Dedupe theo `provider_reference`; chuyển `PENDING → SUCCEEDED` có điều kiện |
| `beginPayment` | Guard trạng thái hold; gọi lặp cùng `paymentId` trả kết quả cũ |
| Consumer BKG | Idempotent theo `paymentId`; đơn đã `PAID` → no-op |
| Consumer TKT | Inbox `processed_events(consumer, event_id)` + unique `order_item_id` trên vé hợp lệ (BR-TKT-005) |
| Consumer PRC | `UPDATE … WHERE status='RESERVED'` |

## 9. Xử lý lỗi và bù trừ (saga choreography qua outbox)

| Bước lỗi | Bù trừ / phục hồi |
|---|---|
| PAY commit `SUCCEEDED` nhưng relay chưa giao | Outbox giao lại (at-least-once); reconciler BKG R1 chuyển đổi nếu hold còn hiệu lực ([WF-BKG-008](../06-modules/04-booking-engine/workflows.md)) |
| BKG không thể chuyển đổi vì hold đã hết hiệu lực | Không bán ghế; PAY hoàn tiền `LATE_PAYMENT` — [WF-GEN-014](wf14-late-payment-after-hold-expiry.md) |
| Số tiền callback ≠ `total_amount` | `PAY_AMOUNT_MISMATCH`; BKG không chuyển đổi, cảnh báo, xử lý như thanh toán muộn |
| TKT lỗi sau khi đơn `PAID` | Retry backoff → dead-letter + cảnh báo Operator; reconciler R5 (ghế `SOLD` > 10 phút chưa có vé) phát lại `booking.order.paid` — [WF-GEN-015](wf15-paid-without-ticket.md) |
| Vi phạm unique vé–ghế | Dừng, cảnh báo nghiêm trọng (dấu hiệu bán trùng), không tự sửa |

Không có bước "hủy thanh toán" tự động sau khi đơn `PAID`: mọi điều chỉnh tiền sau đó đi qua hoàn tiền ([WF-GEN-016](wf16-order-cancellation-refund.md)) hoặc giao dịch bù trừ MOD-20.

## 10. Invariant và business rule

- **INV-001** ghế ở `PAYMENT_PENDING` vẫn thuộc đúng một hold; chỉ chuyển `SOLD` cho đơn `PAID`.
- **INV-002** ghế `SOLD` ⇒ đúng một vé hợp lệ khi phát hành hoàn tất — đạt nhất quán sau (eventual) qua outbox + reconciler (domain-model §3.4, DM-OPEN-01).
- **INV-003** bút toán cân bằng; **INV-004** tối đa một payment `SUCCEEDED`/đơn; **INV-007** vé có đúng một chủ; **INV-015** ví không âm; **INV-010** số tiền lấy từ server.
- BR-BKG-013, 014, 025, 028; BR-PAY-003, 005, 006, 007, 008, 009, 012, 029, 030, 035; BR-TKT-001, 002, 003, 005, 006.

## 11. Liên kết

| Loại | ID |
|---|---|
| Workflow nội bộ | WF-PAY-002, WF-PAY-008, WF-BKG-001, WF-BKG-003, WF-BKG-004, WF-BKG-008, WF-BKG-011, WF-TKT-001, WF-PRC-003, WF-PRC-004, WF-OPS-004 |
| Feature | FEAT-PAY-002, FEAT-PAY-008, FEAT-PAY-010, FEAT-PAY-017, FEAT-PAY-019; FEAT-BKG-009, FEAT-BKG-014, FEAT-BKG-015, FEAT-BKG-026; FEAT-TKT-001, FEAT-TKT-002, FEAT-TKT-003, FEAT-TKT-004, FEAT-TKT-014; FEAT-OPS-026, FEAT-OPS-027 |
| API | API-PAY-004, 005, 006, 041, 042, 044; API-BKG-010, 022, 029; API-TKT-001, 002, 003, 004 |
| Màn hình | SCR-PAY-002 (thanh toán), SCR-PAY-017 (trạng thái payment), SCR-PAY-018 (biên nhận), SCR-BKG-003 (chi tiết đơn), SCR-TKT-001, SCR-TKT-002 (vé của tôi), SCR-PAY-015 (giám sát thanh toán, Operations Center) |
| Permission | PERM-PAY-003 `payment.create.own`, PERM-PAY-004 `payment.read.own`, PERM-TKT-001 `ticket.read.own`, PERM-TKT-004 `ticket.qr.own` |
| Tài liệu | [domain-model.md §3.4–3.9](../08-system-design/domain-model.md), [consistency-strategy.md](../08-system-design/consistency-strategy.md), [ADR-007](../18-decisions/ADR-007-transactional-outbox-event-log.md) |

### Hợp đồng booking.order.paid cho vé ngồi và vé đứng

BKG gửi mỗi quyền vào cửa thành một item có `orderItemId` riêng. Đúng một trong `performanceSeatId` XOR `zoneInventoryId` có giá trị, cùng suất và đúng hạng của item. Zone giữ theo số lượng q phải chuyển q đơn vị từ held sang sold trong TX xác nhận, xuất q item khác ID. TKT kiểm tra scope, phát theo item, unique vé hợp lệ theo item và thêm unique theo ghế có số. Không unique theo zone. Thiếu cả hai, có cả hai hoặc sai suất thì dừng, đối soát, không đánh dấu xử lý thành công.

**Kiểm thử INV-002/009/014** — một ghế và hai vé cùng zone, giao lại event sau commit. Kỳ vọng ba vé hợp lệ, sold_qty của zone chỉ tăng hai, không có ghế giả.

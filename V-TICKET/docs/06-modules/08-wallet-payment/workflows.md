# Workflows — MOD-08 Wallet & Payment (PAY)

> 15 workflow nội bộ module (WF-PAY-001..015). Luồng end-to-end liên module theo đặc tả v2 (§9 [product-specification-v2.md](../../04-requirements/product-specification-v2.md)):
> [WF12 (WF-GEN-012)](../../07-workflows/wf12-order-voucher.md) · [WF13 (WF-GEN-013)](../../07-workflows/wf13-payment-ticket-issuance.md) · [WF14 (WF-GEN-014)](../../07-workflows/wf14-late-payment-after-hold-expiry.md) · [WF15 (WF-GEN-015)](../../07-workflows/wf15-paid-without-ticket.md) · [WF16 (WF-GEN-016)](../../07-workflows/wf16-order-cancellation-refund.md) · [WF17 (WF-GEN-017)](../../07-workflows/wf17-ticket-transfer.md) · [WF23 (WF-GEN-023)](../../07-workflows/wf23-event-postpone-cancel.md) · [WF24 (WF-GEN-024)](../../07-workflows/wf24-bulk-refund.md) · [WF25 (WF-GEN-025)](../../07-workflows/wf25-reconciliation-settlement.md) · [WF29 (WF-GEN-029)](../../07-workflows/wf29-transaction-trace-complaint.md) · [WF30 (WF-GEN-030)](../../07-workflows/wf30-post-event-analysis.md).
> Trạng thái ghế (`HELD`, `PAYMENT_PENDING`, `SOLD`…) do MOD-04 sở hữu; PAY chỉ gọi port của MOD-04 ([state-machine.md](state-machine.md) §11).
> Ký hiệu tài khoản: 1010 PROVIDER_CLEARING, 1020 PAYOUT_CLEARING, 2010 CUSTOMER_WALLET, 2011 CUSTOMER_WALLET_HELD, 2020 ESCROW, 2030 ORGANIZER_PAYABLE, 2040 REFUND_CLEARING, 4010 PLATFORM_FEE_REVENUE, 4020 TRANSFER_FEE_REVENUE, 5010 REFUND_EXPENSE ([data-model.md](data-model.md) §3).

## Danh sách

| WF | Tên | Trigger | Loại nhánh bao phủ |
|---|---|---|---|
| WF-PAY-001 | Nạp tiền giả lập | Customer | thành công, thất bại, timeout, retry |
| WF-PAY-002 | Thanh toán đơn (ví / thẻ giả lập, sát hạn) | Customer | thành công, thay thế, thất bại, hết hạn, liên module |
| WF-PAY-003 | Bù trừ thanh toán thành công muộn | Provider / job | phục hồi, liên module |
| WF-PAY-004 | Hoàn tiền lẻ (toàn phần / một phần) | Customer / Operator / MOD-12 | thành công, từ chối, thất bại, retry |
| WF-PAY-005 | Hoàn tiền hàng loạt | `catalog.performance.cancelled` | thành công, tạm dừng, crash-resume, lỗi một phần |
| WF-PAY-006 | Escrow và settlement | Payment / job | thành công, freeze, refund sau settlement |
| WF-PAY-007 | Đối soát và xử lý chênh lệch | Lịch / Accountant | sạch, chênh lệch, tự xử lý, duyệt hai người |
| WF-PAY-008 | Phục hồi payment/refund treo | Job 60 s / Operator | phục hồi, hết lượt |
| WF-PAY-009 | Giữ / chốt / nhả phí chuyển nhượng | MOD-09 | thành công, thiếu số dư, từ chối/hết hạn, bù trừ |
| WF-PAY-010 | Yêu cầu thanh toán hai bước (tạo → xác nhận / hủy / hết hạn) — đặc tả v2 | Customer / job | xác nhận, hủy, hết hạn, ví bị khóa |
| WF-PAY-011 | Thanh toán thành công nhưng chưa có vé (orphan) — đặc tả v2 | Job orphan detector | tự phục hồi, bù đắp, thủ công |
| WF-PAY-012 | Thanh quyết toán với Organizer — đặc tả v2 | Accountant | duyệt, từ chối, vô hiệu, chi trả |
| WF-PAY-013 | Đối soát cuối ngày, giao dịch thiếu và ghi nhận trùng — đặc tả v2 | Lịch hằng ngày | sạch, thiếu, trùng, đã khóa ngày |
| WF-PAY-014 | Tái dựng số dư từ bút toán — đặc tả v2 | Accountant | DRY_RUN, APPLY, đang chạy |
| WF-PAY-015 | Hủy đơn có phí hủy và hoàn tiền theo vé — đặc tả v2 | Customer / Operator | đủ điều kiện, phí hủy, vượt ngưỡng cần duyệt, không đủ điều kiện |

---

## WF-PAY-001 — Nạp tiền giả lập

| Mục | Nội dung |
|---|---|
| Actor | Customer |
| Input | `amount`, `scenario`, `Idempotency-Key` |
| Bước | 1. Kiểm tra idempotency → 2. Kiểm tra hạn mức (BR-PAY-011) → 3. Tạo payment `purpose=TOPUP` `PENDING` → 4. `adapter.createCharge` → 5. `SUCCEEDED`: TX {khóa `wallets`, entry TOPUP Nợ 1010 / Có 2010, payment `SUCCEEDED`, outbox `payment.wallet.topped_up`} |
| Rẽ nhánh | `DECLINE` → payment `FAILED`, không ghi sổ; `TIMEOUT` → `PENDING`, WF-PAY-008 xử lý |
| DB changes | `payments`, `payment_attempts`, `journal_entries`, `ledger_postings`, `wallets.balance_cached`, `idempotency_records`, `outbox_messages` |
| Events | `payment.wallet.topped_up` (module-internal) |
| Output | `balanceAfter` |
| Failure handling | Rollback toàn bộ TX nếu lỗi sau khi provider thành công → payment vẫn `PENDING` có `providerRef` → WF-PAY-008 chốt lại |

## WF-PAY-002 — Thanh toán đơn hàng

| Mục | Nội dung |
|---|---|
| Actor | Customer; MOD-04; `SimulatedProvider` |
| Trigger | `POST /orders/{orderId}/payments` (API-PAY-004) |
| Input | `orderId`, `method`, `Idempotency-Key` |
| DB changes | `payments`, `payment_attempts`, `journal_entries`, `ledger_postings`, `wallets`, `ledger_accounts` (escrow), `outbox_messages`; MOD-04 ghi `seat_holds.status` qua service interface của MOD-04 |
| Events | `payment.payment.succeeded` / `payment.payment.failed` |
| Output | Payment `SUCCEEDED` → đơn `PAID` (MOD-04) → vé `ISSUED` (MOD-09) |
| Mở rộng (đặc tả v2) | Ghế chuyển `HELD → PAYMENT_PENDING` khi PAY gọi `beginPayment` (API-BKG-022), `PAYMENT_PENDING → SOLD` khi MOD-04 nhận `payment.payment.succeeded`, `PAYMENT_PENDING → HELD` qua event `payment.payment.cancelled`/`failed` (BKG trả hold) khi thất bại còn TTL. Đơn tổng 0 ₫ không đi qua PAY — MOD-04 chuyển `PAID` không có payment (D7; `VOUCHER_ONLY` — Deprecated (ADR-014)). Callback trùng bị chặn bởi `provider_webhook_events` (BR-PAY-055). Liên module: [WF13 (WF-GEN-013)](../../07-workflows/wf13-payment-ticket-issuance.md), [WF14 (WF-GEN-014)](../../07-workflows/wf14-late-payment-after-hold-expiry.md). |

```mermaid
sequenceDiagram
    autonumber
    participant C as Customer
    participant P as PAY API
    participant B as MOD-04 Booking
    participant S as SimulatedProvider
    participant DB as PostgreSQL
    C->>P: POST payments (Idempotency-Key)
    P->>DB: kiểm tra idempotency_records
    P->>B: đọc đơn qua query port BKG
    B-->>P: totalAmount, holdExpiresAt
    P->>DB: TX riêng INSERT payment PENDING (paymentId)
    P->>B: beginPayment(orderId, paymentId) - BKG khóa rồi kiểm decision_at < expires_at
    B-->>P: OK hold PAYMENT_PENDING
    P->>DB: INSERT attempt 1
    alt method WALLET
        P->>DB: TX khóa wallet, entry Nợ 2010 Có 2020, payment SUCCEEDED, outbox
        P-->>C: 200 SUCCEEDED
    else method SIM_CARD
        P->>S: createCharge(amount, attemptRef) - ngoài mọi TX DB
        S-->>P: PROCESSING providerRef
        P-->>C: 202 PENDING
        S->>P: callback ký HMAC SUCCEEDED
        P->>DB: TX entry Nợ 1010 Có 2020, payment SUCCEEDED, outbox
    end
    DB-->>B: outbox relay payment.payment.succeeded
    B->>B: order PAID, hold CONVERTED, publish booking.order.paid
    P-->>C: WS payment.status_changed
```

| Nhánh | Xử lý |
|---|---|
| Thay thế — retry cùng key | Trả response đã lưu (không gọi provider lần 2) |
| Thất bại — attempt `FAILED` còn TTL | **Proposed (ADR-017):** hold giữ `PAYMENT_PENDING` qua mọi attempt của cùng payment; khách thử lại (≤ 3 attempt) không gọi lại `beginPayment`. Chỉ khi hết attempt PAY phát `payment.payment.failed` → BKG trả hold (H4: về `ACTIVE` nếu còn TTL, không thì hết hạn) |
| Thất bại — ví thiếu | 402; **Proposed (ADR-017):** attempt `FAILED`, hold vẫn `PAYMENT_PENDING` (khách nạp ví rồi thử lại, hoặc hủy). Nếu payment kết thúc `FAILED` (hết attempt) hoặc `CANCELLED` thì phát `payment.payment.failed`/`cancelled` → BKG trả hold |
| Hết hạn — hold sát hạn | Biên thời gian kiểm ở checkout của MOD-04 (còn ≥ 15 s, `order.min_remaining_seconds`, [BKG validations](../04-booking-engine/validations.md)); `beginPayment` chỉ kiểm `decision_at < expires_at` sau khi khóa → nếu sai (`BKG_HOLD_EXPIRED`) PAY trả 409 `PAY_ORDER_NOT_PAYABLE`, payment `PENDING` vừa tạo chuyển `CANCELLED` (reconciler BKG cũng dọn nếu sót) |
| Sát hạn — callback trong grace 120 s | Hợp lệ, MOD-04 chuyển `PAID` |
| Sau grace | WF-PAY-003 |
| Hủy — khách hủy đơn khi `PENDING` | `booking.order.cancelled` → PAY gọi `adapter.cancel`; chỉ `CANCELLED` khi provider xác nhận |

## WF-PAY-003 — Bù trừ thanh toán thành công muộn

```mermaid
sequenceDiagram
    autonumber
    participant S as SimulatedProvider
    participant P as PAY
    participant B as MOD-04 Booking
    participant C as Customer
    Note over B: Hold hết hạn sau grace, order EXPIRED, ghế đã trả về AVAILABLE
    S->>P: callback SUCCEEDED (muộn)
    P->>P: TX payment SUCCEEDED, entry Nợ 1010 Có 2020, outbox
    P-->>B: payment.payment.succeeded
    B->>B: Đơn EXPIRED, ghi inbox và command vào outbox cùng TX
    B-->>P: Relay sau commit giao RefundLatePayment theo paymentId
    P->>P: refund LATE_PAYMENT REQUESTED rồi APPROVED, entry Nợ 2020 Có 2040
    P->>S: refund(providerRef)
    S-->>P: SUCCEEDED
    P->>P: entry Nợ 2040 Có 1010, refund SUCCEEDED
    P-->>C: thông báo đã hoàn tiền
```

| Mục | Nội dung |
|---|---|
| Recovery | Nếu relay chậm, sau 15 phút PAY đối soát ORPHAN_PAYMENT, xác nhận đơn EXPIRED/CANCELLED trước khi tạo refund theo cùng khóa (BR-PAY-010) |
| Idempotency | `RefundLatePayment` idempotent theo `paymentId` (unique `refunds(payment_id) WHERE reason='LATE_PAYMENT'`) |

## WF-PAY-004 — Hoàn tiền lẻ

```mermaid
flowchart TD
    A["Tạo refund REQUESTED"] --> B{"Kiểm tra INV-005 và vé chưa check-in"}
    B -- "Không đạt" --> X["Từ chối 422"]
    B -- "Đạt" --> C{"Nguồn tự động hoặc amount không vượt ngưỡng"}
    C -- "Có" --> D["APPROVED"]
    C -- "Không" --> E["PENDING_APPROVAL"]
    E --> F{"Accountant khác người tạo duyệt?"}
    F -- "Từ chối" --> R["REJECTED"]
    F -- "Duyệt" --> D
    D --> G["Entry Nợ 2020 Có 2040 và event payment.refund.approved"]
    G --> H{"Đủ xác nhận TKT từng item theo WF16 hoặc hoàn không gắn quyền vé?"}
    H -- "Không" --> X["Chặn chi và đối soát"]
    H -- "Có" --> I["PROCESSING"]
    M --> Y["BKG cập nhật đơn và tồn đúng item sau thành công"]
    I --> J{"Phương thức gốc"}
    J -- "WALLET" --> K["Entry Nợ 2040 Có 2010"]
    J -- "SIM_CARD" --> L["adapter.refund rồi Nợ 2040 Có 1010"]
    K --> M["SUCCEEDED"]
    L --> M
    L -- "Lỗi" --> N["FAILED, retry tối đa 5 lần"]
    N --> I
```

| Mục | Nội dung |
|---|---|
| Actor | Customer / Operator / Admin / Organizer / MOD-12; Accountant |
| DB changes | `refunds`, `payments.refunded_amount`, entries, `outbox_messages` |
| Events | `payment.refund.requested` → `approved` / `payment.refund.rejected` → `succeeded` / `failed` |
| Failure handling | Duyệt và ghi entry trong một TX có khóa `payments` (INV-005); provider lỗi → retry; hết lượt → alert, Accountant đề xuất hoàn về ví qua đối soát |
| Liên module | MOD-04 (`PARTIALLY_REFUNDED`/`REFUNDED`, trả ghế theo `refund_returns_inventory`), MOD-09 (`REVOKED`) |

## WF-PAY-005 — Hoàn tiền hàng loạt

```mermaid
sequenceDiagram
    autonumber
    participant E as MOD-02 Catalog
    participant P as PAY
    participant A as Accountant
    participant J as Batch job
    participant DB as PostgreSQL
    E-->>P: catalog.performance.cancelled
    P->>DB: INSERT refund_batch PENDING_APPROVAL, snapshot đơn và tổng tiền
    A->>P: approve batch
    P->>DB: batch APPROVED
    loop mỗi chunk 200 đơn theo order_id lớn hơn checkpoint
        J->>DB: TX tạo refund APPROVED unique batch_id order_id, entries, cập nhật checkpoint và counters, outbox
        J-->>A: WS refund_batch.progress
    end
    J->>DB: batch COMPLETED hoặc COMPLETED_WITH_ERRORS
    P-->>A: payment.refund_batch.completed
```

| Nhánh | Xử lý |
|---|---|
| Tạm dừng | Operator `pause` → cờ `PAUSED`, job dừng sau chunk hiện tại |
| Crash giữa chunk | TX chunk rollback; job khởi động lại đọc checkpoint; unique `(batch_id, order_id)` chặn refund trùng |
| Đơn đã hoàn lẻ | Tính amount còn lại; = 0 → `skipped` lý do `ALREADY_REFUNDED` |
| Refund lỗi quá lượt | `failed` +1; batch `COMPLETED_WITH_ERRORS`; Operator retry danh sách lỗi |
| Liên module | MOD-09 thu hồi vé theo từng `payment.refund.approved`; MOD-04 cập nhật đơn |
| Mục tiêu | 10.000 refund/batch — **TARGET** (mục tiêu nghiên cứu, chưa đo), đo bằng TC-PAY-053 trong MOD-13 |
| Mở rộng (đặc tả v2) | Bước duyệt batch đi qua engine phê duyệt MOD-01 (`approval_request` `REFUND_BATCH`; batch chuyển `APPROVED` khi nhận `identity.approval.approved`) thay cho API-PAY-015 (Deprecated). Trigger bổ sung: `catalog.event.refund_processing_started` (sự kiện `REFUND_PROCESSING`, BR-PAY-054). Kết thúc phát `payment.refund_batch.completed` kèm `eventId` để MOD-02 chuyển sự kiện sang `ARCHIVED`. Liên module: [WF23 (WF-GEN-023)](../../07-workflows/wf23-event-postpone-cancel.md), [WF24 (WF-GEN-024)](../../07-workflows/wf24-bulk-refund.md). |

## WF-PAY-006 — Escrow và settlement

```mermaid
flowchart TD
    P1["Payment SUCCEEDED"] --> E1["Có 2020 escrow suất diễn"]
    I1["recovery.incident.reported"] --> F1["Operator freeze escrow"]
    J1["Job settlement hằng giờ"] --> C1{"Performance COMPLETED quá 72 giờ?"}
    C1 -- "Chưa" --> W1["Chờ lần sau"]
    C1 -- "Rồi" --> C2{"Escrow ACTIVE và không refund mở?"}
    C2 -- "Không" --> W1
    C2 -- "Có" --> S1["Entry SETTLEMENT Nợ 2020, Có 2030 net, Có 4010 phí"]
    S1 --> S2["Escrow CLOSED và payment.escrow.settled"]
    S2 --> R1["Refund phát sinh sau đó: Nợ 2030 và 5010, Có 2040"]
```

| Mục | Nội dung |
|---|---|
| Failure handling | Settlement idempotent theo `performance_id` (unique `journal_entries(source_type='SETTLEMENT', source_id)`) |
| Events | `payment.escrow.settled` (module-internal) |
| Mở rộng (đặc tả v2) | Đây là kết chuyển escrow theo suất diễn; thanh quyết toán theo sự kiện với Organizer (có duyệt và chi trả) là WF-PAY-012. Phí hủy giữ lại trong escrow được kết chuyển vào phần net của Organizer (BR-PAY-043). |

## WF-PAY-007 — Đối soát và xử lý chênh lệch

```mermaid
flowchart TD
    A["Run RUNNING"] --> B["Check PAYMENT_LEDGER"]
    A --> C["Check ORDER_PAYMENT"]
    A --> D["Check PROVIDER"]
    A --> E["Check BALANCE"]
    B --> F{"Có chênh lệch?"}
    C --> F
    D --> F
    E --> F
    F -- "Không" --> G["Run COMPLETED sạch"]
    F -- "Có" --> H["reconciliation_items OPEN"]
    H --> I{"Loại item"}
    I -- "ORPHAN_PAYMENT" --> J["Tự tạo refund LATE_PAYMENT, RESOLVED"]
    I -- "BALANCE_DRIFT" --> K["Đề xuất REBUILD_BALANCE_CACHE"]
    I -- "Khác" --> L["Accountant A đề xuất, PROPOSED"]
    K --> M{"Accountant B khác A duyệt?"}
    L --> M
    M -- "Duyệt" --> N["Thực thi: entry REVERSAL hoặc refund hoặc recover, RESOLVED"]
    M -- "Từ chối" --> H
```

| Mục | Nội dung |
|---|---|
| Events | `payment.reconciliation.discrepancy_found` khi có item `CRITICAL` (`PAID_ORDER_WITHOUT_PAYMENT`, `MISSING_LEDGER_ENTRY`); `payment.reconciliation.completed` khi run kết thúc. `payment.reconciliation.mismatch_detected` — Deprecated (ADR-014) → `payment.reconciliation.discrepancy_found` |
| Mở rộng (đặc tả v2) | Đối soát cuối ngày và loại item `MISSING_IN_SYSTEM`, `DUPLICATE_RECORDING`: WF-PAY-013. Liên module: [WF25 (WF-GEN-025)](../../07-workflows/wf25-reconciliation-settlement.md). |
| Failure handling | Run lỗi → `FAILED`, có thể chạy lại; check là read-only nên chạy lại an toàn |

## WF-PAY-008 — Phục hồi payment/refund treo

| Bước | Hành động |
|---|---|
| 1 | Job mỗi 60 s: `SELECT … FROM payments WHERE status='PENDING' AND updated_at < now() - (timeout + 5 phút) FOR UPDATE SKIP LOCKED LIMIT 100` |
| 2 | `adapter.getStatus(providerRef)` |
| 3a | `SUCCEEDED` → áp dụng như callback (WF-PAY-002 bước ghi sổ) — có thể dẫn tới WF-PAY-003 |
| 3b | `FAILED`/`CANCELLED` → cập nhật trạng thái, event `payment.payment.failed` |
| 3c | `PROCESSING` → `next_check_at` theo backoff |
| 4 | Refund `FAILED` có `next_retry_at ≤ now` → `PROCESSING` → gọi lại provider/ghi ví |
| 5 | Hết 5 lượt / > 24 h → alert Operator (MOD-14), item đối soát |
| Thủ công | Operator API-PAY-033/034 kèm `reason`; audit |
| Mở rộng (đặc tả v2) | Retry refund luôn gọi `getStatus` trước khi gọi lại provider (BR-PAY-045); refund đã `SUCCEEDED` phía provider chỉ được chốt trạng thái, không chi lần hai. |

## WF-PAY-009 — Giữ / chốt / nhả phí chuyển nhượng

```mermaid
sequenceDiagram
    autonumber
    participant T as MOD-09 Ticket
    participant P as PAY
    T->>P: holdTransferFee(transferId, payerUserId, ticketCount)
    alt ví đủ số dư khả dụng
        P->>P: TX entry WALLET_HOLD Nợ 2010 Có 2011, wallet_holds ACTIVE
        P-->>T: HELD walletHoldId
        alt người nhận chấp nhận
            T->>T: VOID vé cũ, ISSUE vé mới cho người nhận
            T->>P: captureTransferFee(transferId)
            P->>P: entry TRANSFER_FEE Nợ 2011 Có 4020, hold CAPTURED
        else từ chối, hủy, hết hạn hoặc lỗi
            T->>P: releaseTransferFee(transferId)
            P->>P: entry WALLET_HOLD_RELEASE Nợ 2011 Có 2010, hold RELEASED
        end
    else thiếu số dư
        P-->>T: PAY_INSUFFICIENT_FUNDS
    end
```

| Mục | Nội dung |
|---|---|
| Mở rộng (đặc tả v2) | Thời điểm phí theo quyết định D6 (giữ khi yêu cầu, chốt khi chấp nhận, nhả khi không thành); lỗi sau khi đã chốt → `refundTransferFee` (entry Nợ 4020 Có 2010). Liên module: [WF17 (WF-GEN-017)](../../07-workflows/wf17-ticket-transfer.md). Ví bị khóa → `PAY_WALLET_LOCKED`, MOD-09 không thực hiện chuyển nhượng. |

---

## WF-PAY-010 — Yêu cầu thanh toán hai bước (đặc tả v2)

| Mục | Nội dung |
|---|---|
| Actor | Customer; job hết hạn; MOD-04 |
| Trigger | API-PAY-004 với `confirm=false` → API-PAY-041 (xác nhận) / API-PAY-042 (hủy) / job |
| Feature / BR | FEAT-PAY-014, FEAT-PAY-017; BR-PAY-037, BR-PAY-038, BR-PAY-039 |
| DB changes | `payments` (`confirmed_at`, `expires_at`, `cancel_reason`), `wallet_holds`, `journal_entries`, `ledger_postings`, `payment_receipts`, `outbox_messages` |
| Events | `payment.payment.succeeded`, `payment.payment.cancelled` (MOD-04 tiêu thụ để trả hold — Proposed, ADR-017), `payment.receipt.issued` (module-internal) |

```mermaid
sequenceDiagram
    autonumber
    participant C as Customer
    participant P as PAY
    participant B as MOD-04 Booking
    participant DB as PostgreSQL
    C->>P: POST payments confirm=false
    P->>DB: TX riêng INSERT payment PENDING (paymentId)
    P->>B: beginPayment(orderId, paymentId)
    B-->>P: ghế PAYMENT_PENDING
    P->>DB: TX wallet_hold ACTIVE, entry WALLET_HOLD Nợ 2010 Có 2011
    P-->>C: paymentId, expiresAt
    alt khách xác nhận trước expiresAt
        C->>P: POST confirm
        P->>DB: TX capture Nợ 2011 Có 2020, hold CAPTURED, payment SUCCEEDED, biên nhận, outbox
        P-->>B: payment.payment.succeeded
    else khách hủy hoặc job hết hạn
        P->>DB: TX hold RELEASED hoặc EXPIRED, entry WALLET_HOLD_RELEASE, payment CANCELLED
        P-->>B: event payment.payment.cancelled hoặc failed, BKG trả hold
    end
```

| Nhánh | Xử lý |
|---|---|
| Ví bị khóa giữa chừng | Xác nhận trả `PAY_WALLET_LOCKED`; khoản giữ vẫn `ACTIVE` đến khi hủy/hết hạn rồi được nhả |
| Xác nhận sau `expires_at` | `PAY_PAYMENT_REQUEST_EXPIRED`; job nhả khoản giữ nếu chưa nhả |
| Xác nhận đồng thời hai lần | `UPDATE wallet_holds … WHERE status='ACTIVE'` chỉ thành công một lần; lần sau trả kết quả idempotent |

## WF-PAY-011 — Thanh toán thành công nhưng chưa có vé (đặc tả v2)

| Mục | Nội dung |
|---|---|
| Actor | Job orphan detector; Operator/Accountant; MOD-09, MOD-12 |
| Feature / BR | FEAT-PAY-018; BR-PAY-036 |
| Liên module | [WF15 (WF-GEN-015)](../../07-workflows/wf15-paid-without-ticket.md); MOD-12 tạo sự cố; MOD-20 truy vết (Phase 5) |
| Events | Phát `payment.payment.orphaned`, `payment.payment.orphan_resolved` (module-internal); tiêu thụ `ticket.ticket.issued` |

```mermaid
flowchart TD
    A["Job quét đơn PAID quá payment.orphan_detect_minutes"] --> B{"Mọi item đã có vé?"}
    B -- "Có" --> Z["Bỏ qua"]
    B -- "Không" --> C["orphan_status DETECTED và outbox payment.payment.orphaned"]
    C --> D{"Khóa theo item và kiểm TKT, đã đủ vé hợp lệ?"}
    D -- "Có" --> E["RESOLVED_TICKETED"]
    D -- "Chưa, đến hạn hoặc xử lý sớm hợp lệ" --> F["Duyệt hoàn TICKET_NOT_ISSUED cho item còn thiếu, chặn phát"]
    C --> G["Operator hoặc Accountant chọn REFUND"]
    G --> D
    F --> H["Chỉ khi hoàn thành công và đủ kết quả mọi item, RESOLVED_COMPENSATED và thông báo"]
```

| Nhánh | Xử lý |
|---|---|
| Tranh chấp phát và hoàn | Kiểm lại theo item trong TX. Vé hợp lệ đã commit thì không duyệt hoàn thiếu vé. Nếu APPROVED commit trước thì chặn phát. Dữ liệu cũ vi phạm phải chuyển đối soát. |
| Một phần item thiếu vé | Refund chỉ cho item thiếu |

## WF-PAY-012 — Thanh quyết toán với Organizer (đặc tả v2)

| Mục | Nội dung |
|---|---|
| Actor | Accountant (lập, chi trả); người duyệt qua engine MOD-01 |
| Feature / BR | FEAT-PAY-024; BR-PAY-050, BR-PAY-044 |
| Liên module | [WF25 (WF-GEN-025)](../../07-workflows/wf25-reconciliation-settlement.md), [WF30 (WF-GEN-030)](../../07-workflows/wf30-post-event-analysis.md) |
| Events | Phát `payment.settlement.completed`; tiêu thụ `identity.approval.approved/rejected`, `catalog.performance.completed` |

```mermaid
sequenceDiagram
    autonumber
    participant A as Accountant
    participant P as PAY
    participant I as MOD-01 Approval
    participant DB as PostgreSQL
    A->>P: POST settlements eventId
    P->>DB: kiểm tra BR-PAY-050, tính settlement_lines và figures_hash, DRAFT
    A->>P: submit
    P->>I: tạo approval_request SETTLEMENT
    I-->>P: identity.approval.approved
    P->>DB: settlement APPROVED
    A->>P: payout
    P->>DB: so figures_hash, TX entry PAYOUT Nợ 2030 Có 1020, COMPLETED, outbox
    P-->>A: payment.settlement.completed
```

| Nhánh | Xử lý |
|---|---|
| Từ chối | `identity.approval.rejected` → `REJECTED`; Accountant lập settlement mới |
| Số liệu thay đổi trước chi trả | Refund/điều chỉnh mới → `figures_hash` lệch → `VOIDED`, `PAY_SETTLEMENT_STALE` |
| Sự kiện chưa đủ điều kiện | `PAY_SETTLEMENT_NOT_READY` |
| Đã có settlement hiệu lực | `PAY_SETTLEMENT_ALREADY_EXISTS` |

## WF-PAY-013 — Đối soát cuối ngày, giao dịch thiếu và ghi nhận trùng (đặc tả v2)

| Mục | Nội dung |
|---|---|
| Actor | Lịch hằng ngày; Accountant |
| Feature / BR | FEAT-PAY-011 (mở rộng); BR-PAY-048, BR-PAY-049 |
| Events | `payment.reconciliation.completed`, `payment.reconciliation.discrepancy_found` |

```mermaid
flowchart TD
    A["Lịch hằng ngày tạo run DAILY_CLOSE cho business_date"] --> B{"business_date đã có run COMPLETED?"}
    B -- "Có" --> X["PAY_RECONCILIATION_ALREADY_CLOSED"]
    B -- "Không" --> C["So khớp báo cáo provider giả lập với payments và ledger"]
    C --> D{"Kết quả"}
    D -- "Khớp" --> E["Run COMPLETED sạch"]
    D -- "Provider có, hệ thống thiếu" --> F["Item MISSING_IN_SYSTEM, hành động RECOVER_PAYMENT"]
    D -- "Ghi nhận hai lần" --> G["Item DUPLICATE_RECORDING, hành động REFUND_DUPLICATE"]
    F --> H["Run COMPLETED, discrepancy_found nếu CRITICAL"]
    G --> H
    E --> I["payment.reconciliation.completed"]
    H --> I
```

## WF-PAY-014 — Tái dựng số dư từ bút toán (đặc tả v2)

| Bước | Hành động |
|---|---|
| 1 | Accountant tạo run (API-PAY-049) với `mode` = `DRY_RUN` hoặc `APPLY`; đã có run `RUNNING` → `PAY_REBUILD_RUNNING` |
| 2 | Job duyệt `ledger_accounts` theo lô, tính lại số dư từ `ledger_postings` |
| 3 | `DRY_RUN`: chỉ ghi số tài khoản lệch vào run; `APPLY`: cập nhật `balance_cached` (chỉ cache, không sinh entry — BR-PAY-046) |
| 4 | Kết thúc `COMPLETED` (hoặc `FAILED`, chạy lại an toàn); lệch lớn hơn 0 → tạo item đối soát `BALANCE_DRIFT` |
| Feature / BR | FEAT-PAY-022; BR-PAY-046 |

## WF-PAY-015 — Hủy đơn có phí hủy và hoàn tiền theo vé (đặc tả v2)

| Mục | Nội dung |
|---|---|
| Actor | Customer; Operator; người duyệt qua engine MOD-01 |
| Feature / BR | FEAT-PAY-020, FEAT-PAY-005 (mở rộng); BR-PAY-043, BR-PAY-044 |
| Liên module | [WF16 (WF-GEN-016)](../../07-workflows/wf16-order-cancellation-refund.md), [WF29 (WF-GEN-029)](../../07-workflows/wf29-transaction-trace-complaint.md) |

```mermaid
flowchart TD
    A["Customer xem điều kiện hoàn API-PAY-045"] --> B{"Đủ điều kiện?"}
    B -- "Không" --> X["Hiển thị lý do, không tạo refund"]
    B -- "Có" --> C["Tính phí hủy theo bậc thời gian còn lại, trần fee.cancellation_max_bps"]
    C --> D["Tạo refund REQUESTED theo vé được chọn"]
    D --> E{"Vượt ngưỡng refund.approval_threshold_vnd?"}
    E -- "Không" --> F["APPROVED, entry hoàn tiền trừ phí"]
    E -- "Có" --> G["PENDING_APPROVAL, approval_request REFUND"]
    G --> H{"Kết quả identity.approval"}
    H -- "approved" --> F
    H -- "rejected" --> R["REJECTED, thông báo"]
    F --> V{"TKT đã xác nhận thu hồi đủ item?"}
    V -- "Không" --> W["Chặn chi, đối soát"]
    V -- "Có" --> P["Chi theo refundId"]
    P -- "SUCCEEDED" --> S["BKG cập nhật tồn theo policy WF16"]
    P -- "Timeout" --> Q["Tra provider trước retry"]
```

# Technical Design — MOD-08 Wallet & Payment (PAY)

> Phân biệt rõ: **[Đã chốt]** = quyết định có ADR Accepted hoặc yêu cầu bắt buộc từ master prompt/invariant; **[Đề xuất]** = chờ PoC/ADR. Chưa có code.

## 1. Problem

| Vấn đề | Hệ quả nếu sai |
|---|---|
| Thanh toán trùng khi khách bấm nhiều lần/retry mạng (R03) | Thu tiền hai lần, vi phạm INV-004 |
| Thanh toán sát hạn hold, provider trả lời muộn | Khách mất tiền mà không có vé |
| Hoàn tiền song song, hoàn hàng loạt 10.000 đơn (TARGET) | Hoàn vượt (INV-005), hoàn trùng, sót đơn sau crash |
| Sửa sai số liệu tài chính | Mất truy vết nếu UPDATE trực tiếp |
| Khách đã trả tiền nhưng không có vé (đặc tả v2, WF15) | Khách mất tiền; khiếu nại |
| Thanh quyết toán với Organizer khi số liệu còn thay đổi (đặc tả v2) | Chi trả sai, phải thu hồi |
| Số dư khả dụng vs bị giữ (đặc tả v2) | Chi tiêu hai lần cùng một khoản tiền đang chờ xác nhận |
| Chưa có gateway thật | Cần mô phỏng đủ thực tế (timeout, callback trễ, trùng) để kiểm thử R03 |

## 2. Proposed solution

| Thành phần | Mô tả | Trạng thái |
|---|---|---|
| Modular Monolith, module `payment` | Module TypeScript riêng, chỉ public service interface + event | [Đã chốt] ADR-001 |
| PostgreSQL là nguồn sự thật cho ledger/payment | Transaction ACID, constraint | [Đã chốt] (theo ADR-002 cho dữ liệu giao dịch) |
| `PaymentProviderAdapter` + `SimulatedProvider` | Interface `createCharge`, `refund`, `getStatus`, `cancel`, `verifyCallback`; bản giả lập có kịch bản `SUCCESS/DECLINE/TIMEOUT/DELAYED_SUCCESS/DUPLICATE_CALLBACK` | [Đề xuất] ADR-013 |
| `LedgerService.post()` duy nhất | Template entry; kiểm tra cân bằng + số dư; INSERT-only | [Đã chốt] INV-003 |
| Idempotency 3 tầng | Header `Idempotency-Key` (`idempotency_records`) → unique nghiệp vụ (`payments` partial unique, `refunds(batch_id, order_id)`) → unique `journal_entries(entry_type, source_type, source_id)` | [Đã chốt] master prompt; chi tiết [Đề xuất] PoC-02 |
| Transactional Outbox | Event ghi cùng TX với trạng thái | [Đề xuất] ADR-007 |
| Job runner | Recovery 60 s, batch, settlement hằng giờ, đối soát 02:00 | [Đề xuất] thư viện queue do MOD-14 chọn |
| Số dư bị giữ bằng tài khoản 2011 + `wallet_holds` (đặc tả v2) | Giữ/chốt/nhả tiền bằng entry kép, không cột số dư riêng | [Đề xuất] — cần cập nhật domain-model §7 |
| Phê duyệt qua engine MOD-01 (đặc tả v2) | Refund vượt ngưỡng, batch, settlement tạo `approval_request`; PAY tiêu thụ `identity.approval.approved/rejected` | [Đề xuất] ADR-014 (API-PAY-010/011/015 Deprecated) |
| Audit qua shared kernel (đặc tả v2) | `AuditService` của shared kernel ghi `audit_logs`; tra cứu ở MOD-20 (Phase 5) | [Đề xuất] |
| Thông báo qua Notification Center MOD-14 (đặc tả v2) | PAY phát yêu cầu gửi theo template, không tự gửi email/SMS | [Đề xuất] |

## 3. Alternatives & trade-offs

| Chủ đề | Phương án chọn | Phương án khác | Lý do |
|---|---|---|---|
| Lưu số dư | Postings là nguồn sự thật + `balance_cached` cập nhật cùng TX | Chỉ tính SUM khi đọc | SUM chậm khi nhiều posting; cache được kiểm bằng đối soát `BALANCE` |
| Kiểm tra cân bằng | Deferred constraint trigger | Chỉ kiểm ở app | Lưới an toàn DB cho INV-003 |
| Chống thu trùng | Partial unique index + Idempotency-Key | Distributed lock Redis | Không phụ thuộc Redis (đang chờ PoC-01, ADR-008) |
| Hoàn hàng loạt | Chunk 200/TX + checkpoint | 1 TX cho cả batch; 1 TX/refund | Một TX lớn khóa lâu, rollback toàn bộ; 1 TX/refund tăng overhead commit. Chunk là cân bằng — kích thước chốt bằng TC-PAY-053 |
| Thanh toán muộn | Hoàn tiền tự động | Thử giữ lại ghế nếu còn AVAILABLE | Đơn giản, không đụng tồn kho đã trả về bán (OD-PAY-8) |
| Escrow | Tài khoản escrow theo performance | Một escrow chung | Đối soát và settlement theo suất diễn rõ ràng; đổi lại nhiều tài khoản hơn (≈ số performance) |
| Số dư bị giữ (đặc tả v2) | Tài khoản 2011 + `wallet_holds` | Cột `held_amount` trên `wallets` | Mọi biến động tiền đi qua ledger (INV-003); rebuild tính lại được từ postings |
| Thanh quyết toán (đặc tả v2) | Settlement theo sự kiện có `figures_hash` + duyệt + chi trả | Chi trả tự động khi escrow `CLOSED` | Đặc tả yêu cầu phê duyệt; `figures_hash` phát hiện số liệu đổi giữa duyệt và chi trả |
| Orphan payment (đặc tả v2) | Job phát hiện + chờ phát hành lại, quá hạn thì bồi hoàn | Bồi hoàn ngay | Cho MOD-09 cơ hội tự phục hồi; giới hạn thời gian chờ bằng cấu hình |

## 4. Architecture & components

```mermaid
flowchart TB
    subgraph API["payment API layer (Express controllers)"]
        WC["WalletController"]
        PC["PaymentController"]
        RC["RefundController"]
        FC["FinanceController ledger, recon, escrow"]
        CB["SimulatorCallbackController"]
        SC["SettlementController, ExportController, ReceiptController"]
    end
    subgraph APP["Application services"]
        PS["PaymentService"]
        RS["RefundService"]
        BS["RefundBatchRunner"]
        SS["SettlementJob"]
        RR["PaymentRecoveryJob"]
        RE["ReconciliationService"]
        FS["FeeService"]
        TS["TransferFeeService"]
        WH["WalletHoldService"]
        PX["PaymentRequestExpiryJob"]
        OD["OrphanDetectorJob"]
        RCP["ReceiptService"]
        ST["SettlementService"]
        RB["RebuildRunner"]
        EX["ExportService"]
        CS["CompensationService"]
        AEC["ApprovalEventConsumer"]
    end
    subgraph DOM["Domain"]
        LS["LedgerService"]
        POL["Policies: threshold, window, fee"]
    end
    subgraph INF["Infrastructure"]
        AD["PaymentProviderAdapter"]
        SIM["SimulatedProvider"]
        REPO["Repositories pg"]
        OB["Outbox writer"]
    end
    WC --> PS
    PC --> PS
    CB --> PS
    RC --> RS
    FC --> RE
    PS --> LS
    RS --> LS
    BS --> RS
    SS --> LS
    RR --> PS
    RR --> RS
    TS --> LS
    PS --> AD
    RS --> AD
    AD --> SIM
    LS --> REPO
    PS --> OB
    RS --> OB
    PS --> WH
    PX --> WH
    WH --> LS
    OD --> RS
    PS --> RCP
    RS --> RCP
    SC --> ST
    SC --> EX
    ST --> LS
    CS --> LS
    RB --> REPO
    AEC --> RS
    AEC --> ST
```

Port nội bộ do module khác cung cấp: `BookingPaymentPort` (MOD-04: API-BKG-022 `beginPayment(orderId, paymentId)` trả số tiền + hạn; đọc đơn qua query port của BKG. Tên cũ `getPayableOrder`/`markPaymentPending`/`releasePaymentPending` không có trong catalog BKG — trả hold đi bằng event `payment.payment.failed`, xem [state-machine §11](state-machine.md#11-trạng-thái-ghế-liên-quan-thanh-toán-tham-chiếu-mod-04-sở-hữu)), `TicketPort` (MOD-09: `getTicketStatuses(orderItemIds)`), `CatalogPort` (MOD-02: policy, performance status), `ApprovalPort` (MOD-01: tạo/hủy `approval_request` — đặc tả v2).

Port PAY cung cấp (đặc tả v2): `WalletHoldPort` (giữ / chốt / nhả tiền — MOD-10 dùng từ Phase 4), `CompensationService.post` (API-PAY-052 nội bộ — MOD-20 dùng từ Phase 5).

| Thành phần mới (đặc tả v2) | Trách nhiệm | Feature |
|---|---|---|
| `WalletHoldService` | Tạo/chốt/nhả khoản giữ bằng entry `WALLET_HOLD`, `PAYMENT_WALLET_CAPTURE`, `WALLET_HOLD_RELEASE` | FEAT-PAY-014, 017 |
| `PaymentRequestExpiryJob` | Mỗi 30 s hủy yêu cầu thanh toán quá `expires_at`, nhả khoản giữ, phát `payment.payment.cancelled` qua outbox (BKG trả hold) | FEAT-PAY-017 |
| `OrphanDetectorJob` | Mỗi 60 s so `booking.order.paid` với `ticket.ticket.issued`; đánh dấu và bồi hoàn | FEAT-PAY-018 |
| `ReceiptService` | Cấp số biên nhận `RC-YYYY-NNNNNNN` trong cùng TX với thanh toán/hoàn tiền | FEAT-PAY-019 |
| `SettlementService` | Lập settlement, `figures_hash`, gửi duyệt, chi trả | FEAT-PAY-024 |
| `RebuildRunner` | Tái dựng `balance_cached` từ `ledger_postings` (DRY_RUN/APPLY) | FEAT-PAY-022 |
| `ExportService` | Xuất CSV/Excel bất đồng bộ, link ký 15 phút, file giữ 7 ngày | FEAT-PAY-025 |
| `CompensationService` | Entry `COMPENSATION` chỉ khi có approval hợp lệ | FEAT-PAY-010 (mở rộng) |
| `ApprovalEventConsumer` | Tiêu thụ `identity.approval.approved/rejected` (inbox idempotent), áp dụng cho refund/batch/settlement | FEAT-PAY-005, 006, 007, 024 |

**Thông báo (Notification Center MOD-14):** template do PAY định nghĩa nội dung, MOD-14 gửi — thanh toán thành công/thất bại, yêu cầu thanh toán sắp hết hạn, hoàn tiền (đã nhận, duyệt, từ chối, thành công, thất bại), biên nhận, ví bị khóa/mở khóa, settlement cần duyệt/đã chi trả, export sẵn sàng, orphan đã bồi hoàn.

## 5. Data flow & transaction

| Luồng | Transaction | Concurrency control |
|---|---|---|
| Thanh toán ví | TX-1: lock `wallets` → `ledger_accounts` (id tăng dần) → entry → payment → outbox | `SELECT … FOR UPDATE`; partial unique `payments(order_id)` |
| Callback | TX-2 | `UPDATE payments SET status='SUCCEEDED' WHERE id=? AND status='PENDING'` (0 dòng → callback trùng, trả 204) |
| Duyệt refund | TX-3 | Lock `payments` row; kiểm `refunded_amount + amount <= amount` |
| Batch chunk | TX-4 (≤ 200 refund) | Một worker/batch: `SELECT … FROM refund_batches WHERE id=? FOR UPDATE SKIP LOCKED` |
| Job phục hồi | Mỗi payment một TX | `FOR UPDATE SKIP LOCKED LIMIT 100` cho phép nhiều worker |
| Xác nhận yêu cầu thanh toán (đặc tả v2) | TX-6 | `UPDATE wallet_holds … WHERE status='ACTIVE'` — một khoản giữ chỉ chốt một lần |
| Chi trả settlement (đặc tả v2) | TX-7 | Lock `settlements` row; so `figures_hash` trước khi ghi `PAYOUT` |
| Hết hạn yêu cầu thanh toán (đặc tả v2) | TX-8 | `FOR UPDATE SKIP LOCKED` trên `payments` `PENDING` quá `expires_at` |

Gọi provider **không** nằm trong transaction DB (tránh giữ khóa khi chờ mạng): ghi attempt `PENDING` (TX ngắn) → gọi provider → TX mới ghi kết quả. Nếu crash giữa hai bước, attempt `PENDING` có `providerRef` được job phục hồi xử lý.

Phối hợp sát hạn với MOD-04 (FEAT-BKG-014): biên thời gian kiểm một lần ở checkout của MOD-04 (hold còn ≥ 15 s, `order.min_remaining_seconds` — [BKG validations](../04-booking-engine/validations.md)); `beginPayment(orderId, paymentId)` (API-BKG-022) chỉ kiểm hold `ACTIVE` và `decision_at < expires_at` (`clock_timestamp()` sau khóa), không áp thêm biên 10 s; khi `PAYMENT_PENDING`, sweeper của MOD-04 chỉ expire sau `expires_at + payment.grace_seconds`. Callback trong grace → `PAID`; sau grace → WF-PAY-003.

## 6. Đối soát — các check

| Check | Truy vấn (mô tả) | Item |
|---|---|---|
| `PAYMENT_LEDGER` | Mỗi payment `SUCCEEDED` có đúng 1 entry `PAYMENT_*`/`TOPUP` cùng amount; mỗi refund `SUCCEEDED` có entry APPROVE + SETTLE | `MISSING_LEDGER_ENTRY`, `AMOUNT_MISMATCH` |
| `ORDER_PAYMENT` | Đơn `PAID` ↔ payment `SUCCEEDED`; payment `SUCCEEDED` mà đơn không `PAID/PARTIALLY_REFUNDED/REFUNDED` > 15 phút | `PAID_ORDER_WITHOUT_PAYMENT`, `ORPHAN_PAYMENT` |
| `PROVIDER` | Báo cáo giao dịch của `SimulatedProvider` ↔ `payments`/`refunds` theo `providerRef` | `PROVIDER_STATUS_MISMATCH` |
| `BALANCE` | `balance_cached` ↔ Σ postings; trial balance = 0 | `BALANCE_DRIFT` |
| `DAILY_CLOSE` (đặc tả v2) | Báo cáo provider giả lập theo `business_date` ↔ `payments`/`refunds`; một run `COMPLETED` mỗi ngày | `MISSING_IN_SYSTEM`, `DUPLICATE_RECORDING` |

## 7. Caching

Không cache số dư/trạng thái payment (luôn đọc DB). Chỉ cache: fee policy hiện hành (60 s, invalidate khi có phiên bản mới), `event_policies` đọc từ MOD-02 (60 s). Không dùng Redis cho PAY trong Phase 2.

## 8. Error handling

| Lỗi | Xử lý |
|---|---|
| Domain (vi phạm rule) | Exception có `code` `PAY_*` → problem+json 409/422 |
| Provider timeout/5xx | Attempt `TIMED_OUT`, payment giữ `PENDING`, job phục hồi |
| DB serialization/deadlock | Retry tối đa 3 lần với jitter (thứ tự khóa cố định giảm deadlock) |
| Vi phạm constraint invariant (cân bằng, âm ví) | Lỗi 500 `PAY_INTERNAL_INVARIANT_VIOLATION` + alert ngay — là bug, không phải lỗi người dùng |

## 9. Security

| Chủ đề | Biện pháp |
|---|---|
| Callback | HMAC-SHA256, timestamp ≤ 300 s, dedupe `eventId`, secret trong secret store (MOD-14) — chi tiết §9.1 |
| Dữ liệu thẻ | Không nhận, không lưu (strict schema) — BR-PAY-029 |
| Phân quyền | Guard permission + scope; SoD ở domain + DB CHECK |
| DB | Role ứng dụng INSERT/SELECT-only trên ledger; role mô phỏng chỉ ghi `sim`/`lab` (INV-012) |
| Audit | Nạp, thanh toán, mọi thao tác refund/batch/escrow/fee/đối soát, khóa/mở ví, settlement, rebuild, export, compensation → `audit_logs` qua `AuditService` (shared kernel); tra cứu ở MOD-20 (Phase 5) |
| PII | Operator/Admin/Organizer thấy dữ liệu che; truy cập chi tiết ghi lý do |

### 9.1. HMAC và raw body (Current: chưa có)

| Việc | Quy tắc |
|---|---|
| Raw body | `src/app.ts` gắn `express.json()` toàn cục nên body gốc mất trước router PAY. Giữ byte gốc bằng tùy chọn `verify` của `express.json` (lưu `rawBody` khi path là callback) — không thêm parser thứ hai |
| So chữ ký | API-PAY-006 hiện ký `HMAC(secret, rawBody)` nên `X-Sim-Timestamp` không được bảo vệ (dedupe `eventId` vẫn chặn replay). Đề xuất ký `timestamp + "." + rawBody` — chờ cập nhật api-specification. So bằng `crypto.timingSafeEqual`; lệch giờ > 300 s → 401 `PAY_INVALID_SIGNATURE`; hỗ trợ 2 secret khi xoay khóa |
| Thứ tự | Xác thực chữ ký **trước** khi parse Zod; payload sai chữ ký không được lưu vào `provider_webhook_events` (chỉ log + metric) |
| Phạm vi | Route không qua `requireUser`; rate limit 60/phút/IP (api-conventions §10) |

## 10. Performance & scalability (TARGET — chưa đo)

| Chỉ số | Mục tiêu nghiên cứu | Cách đo |
|---|---|---|
| Batch 10.000 refund | Hoàn tất không trùng/không sót; thời gian ghi nhận theo cấu hình máy | TC-PAY-053 (MOD-13) |
| Thanh toán ví đồng thời | 0 vi phạm INV-004/015 dưới tải mở bán | TC-PAY-054 |
| Contention escrow | Mọi payment của một suất diễn cùng ghi Có một tài khoản escrow → điểm nóng khóa dòng | Đo trong PoC-01; phương án dự phòng: không khóa escrow khi ghi Có (escrow không có ràng buộc âm khi tăng), cập nhật `balance_cached` bằng `UPDATE … SET balance = balance + x` nguyên tử |

## 11. Observability

| Loại | Chỉ số / log |
|---|---|
| Metrics | `payment_attempts_total{status}`, `payment_pending_age_seconds`, `late_payment_refunds_total`, `refund_batch_progress`, `refund_failed_total`, `reconciliation_items_total{type,severity}`, `trial_balance_difference` (phải = 0) |
| Alert | `trial_balance_difference ≠ 0`; payment `PENDING` > 24 h; refund `FAILED` hết lượt; item CRITICAL; orphan `DETECTED` quá `payment.orphan_resolution_minutes` (đặc tả v2); approval chờ quá lâu (đặc tả v2) |
| Tracing | `orderId`, `paymentId`, `refundId`, `Idempotency-Key` gắn vào span và log |

## 12. Patterns & SOLID

| Pattern / nguyên tắc | Áp dụng |
|---|---|
| Adapter / Strategy | `PaymentProviderAdapter` — thêm gateway thật = thêm class, không sửa `PaymentService` (Open/Closed) |
| Template Method | Template entry theo `entry_type` trong `LedgerService` |
| Unit of Work | Một TX cho trạng thái + ledger + outbox |
| Outbox | Phát event tin cậy |
| Saga (choreography) | Payment → Booking → Ticket; bù trừ bằng refund `LATE_PAYMENT` |
| Single Responsibility | `LedgerService` chỉ ghi sổ; chính sách (ngưỡng, window, phí) tách thành policy objects |
| Dependency Inversion | Service phụ thuộc `BookingPort`/`TicketPort`, không import trực tiếp module khác |

## 13. Pseudocode — HandlePaymentWebhook (API-PAY-006, TX-2) — Proposed

| Mục | Nội dung |
|---|---|
| Input | Header `X-Sim-Signature`, `X-Sim-Timestamp`; raw body `{ eventId, providerRef, status, amount, occurredAt }` |
| Output | 204 (cả khi trùng/đã xử lý); 401 sai chữ ký |
| Dependencies | `WebhookVerifier` (adapter), `PaymentUnitOfWork` (payments, attempts, webhook events, ledger, outbox), `LedgerService`, `Clock` |
| Authz | Không JWT; chữ ký HMAC là xác thực duy nhất (§9.1) |
| Rules | BR-PAY-003 (INV-004), 009, 010, 029, 055; chuyển chỉ từ `PENDING` (state-machine §1) |
| Tx boundary | Một TX ngắn; không gọi provider, không gọi BKG đồng bộ — BKG phản ứng qua outbox |
| Complexity | O(1) câu lệnh/khóa một dòng `payments`; không phụ thuộc số ghế |

```text
handlePaymentWebhook(headers, rawBody):
  verifier.verify(headers, rawBody, now) or throw 401 PAY_INVALID_SIGNATURE
  evt = parse(rawBody)                                   # Zod strict sau khi chữ ký đúng
  uow.transaction(tx =>
    if !tx.webhooks.insertIfAbsent(provider, evt.eventId, rawBody): return   # trùng → 204
    attempt = tx.attempts.findByProviderRefForUpdate(evt.providerRef)
    if !attempt: tx.recon.open('MISSING_IN_SYSTEM', evt); tx.webhooks.mark(evt, PROCESSED); return
    payment = tx.payments.lockById(attempt.paymentId)    # FOR UPDATE, thứ tự: payments → attempts
    if evt.amount != payment.amount:
      tx.recon.open('AMOUNT_MISMATCH', evt); tx.webhooks.mark(evt, FAILED); return   # 204, không đổi trạng thái
    tx.attempts.settle(attempt, evt.status)              # PENDING|TIMED_OUT → kết quả; terminal: no-op
    switch evt.status:
      SUCCEEDED:
        if payment.status == PENDING:
          tx.payments.markSucceeded(payment, evt.occurredAt)     # UPDATE … WHERE status='PENDING'
          ledger.post(tx, PAYMENT_PROVIDER, payment)             # Nợ 1010 / Có 2020, unique theo source
          tx.outbox.add('payment.payment.succeeded', {paymentId, orderId, amount, succeededAt})
        elif payment.status == SUCCEEDED and attempt không phải attempt đã chốt thành công:
          tx.refunds.requestDuplicateCharge(payment, attempt)    # tiền thu thừa
        else: tx.recon.open('PROVIDER_STATUS_MISMATCH', evt)     # FAILED/CANCELLED rồi mới thành công
      FAILED:
        if payment.status == PENDING and tx.attempts.countTerminal(payment) >= maxAttempts:
          tx.payments.markFailed(payment); tx.outbox.add('payment.payment.failed', …)
      CANCELLED: tương tự, chỉ khi đơn đã hủy/hết hạn (state-machine §1)
    tx.webhooks.mark(evt, PROCESSED))
  return 204
```

| Lỗi / recovery | Xử lý |
|---|---|
| DB lỗi giữa TX | Rollback cả bản ghi webhook → trả 5xx → provider gửi lại, xử lý lại từ đầu |
| Không bao giờ nhận callback | WF-PAY-008 gọi `getStatus` và đi cùng nhánh `switch` (tách hàm `applyProviderResult(tx, attempt, status)` dùng chung) |
| Late payment | Nhánh `SUCCEEDED` không kiểm hold; BKG từ chối chuyển đổi và phát lệnh RefundLatePayment (WF14) |

Test: unit cho `applyProviderResult` theo bảng §12 state-machine (15 tình huống); integration trên PostgreSQL thật: callback trùng song song (2 request cùng `eventId` → 1 entry sổ cái), callback sai thứ tự, sai chữ ký, sai số tiền, `TIMED_OUT → SUCCEEDED`; assert trạng thái DB cuối (số `journal_entries`, số outbox), không chỉ HTTP status.

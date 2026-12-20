# WF-GEN-017 — Chuyển nhượng vé (đặc tả WF17)

> Chuyển nhượng **có thanh toán** qua thị trường bán lại chính thức: người bán khóa vé và niêm yết → người mua giữ listing và thanh toán vào **escrow mô phỏng** → **swap vé** (vé cũ `VOIDED`, vé mới `ISSUED` cho người mua) → giải ngân cho người bán sau khi trừ phí.
> Chuyển quyền sở hữu **không kèm giá bán** (tặng, hoặc chuyển cho người quen khi chính sách phí MOD-08 > 0) đi qua `ticket_transfers` của MOD-09 và cần người nhận chấp nhận — [WF-GEN-018](wf18-ticket-gift.md); phí (nếu có) được giữ trên ví lúc gửi, chốt khi chấp nhận, nhả khi không thành (quyết định D6). Mọi thao tác đổi chủ (bán lại, chuyển nhượng, tặng) cùng được đánh giá bởi `TransferPolicyService` của MOD-10 (quyết định D5).
> Trạng thái: **⬜ Not Started (Planned)**. Escrow và thanh toán đều mô phỏng ([ADR-013](../18-decisions/ADR-013-simulated-payment-provider.md)).

## 1. Tổng quan

| Mục | Nội dung |
|---|---|
| ID | `WF-GEN-017` (= WF17) |
| Module | MOD-10 RSL (listing, giao dịch, saga orchestrator); MOD-09 TKT (khóa vé `LOCKED`/`RESALE`, swap vé); MOD-08 PAY (thu tiền người mua, escrow, phí chuyển nhượng, giải ngân); hỗ trợ: MOD-02 EVT (sự kiện cho phép bán lại, giờ diễn), MOD-14 OPS (job reservation, payout) |
| Actor | ROLE-02 CUSTOMER người bán (chủ vé hiện tại); ROLE-02 CUSTOMER người mua; ROLE-03 ORGANIZER (cấu hình resale policy sự kiện); ROLE-10 SUPER_ADMIN (policy nền tảng, trần giá `resale.platform_max_price_ratio`); ROLE-09 ADMIN (tranh chấp); ROLE-06 ACCOUNTANT (escrow, duyệt hoàn tiền tranh chấp); ROLE-07 OPERATOR (phục hồi saga) |
| Trigger | Người bán chọn "Bán lại" trên SCR-RSL-003; người mua bấm "Mua" trên SCR-RSL-002 |
| Input | Niêm yết: `ticketId`, `priceVnd` (BIGINT), `Idempotency-Key`. Mua: `listingId`, phương thức thanh toán, `Idempotency-Key` |
| Điều kiện trước | Vé `ISSUED`, thuộc người bán (INV-007), đơn gốc `PAID`; `TransferPolicyService.evaluate(ticketId, RESALE, userId)` đạt (API-RSL-026, FEAT-RSL-013): sự kiện bật resale, còn trước cutoff, `transfer_count` của chuỗi vé < `transfer.max_count` (BR-RSL-037), hạng vé không bị cấm (BR-RSL-039); giá ≤ `resale.max_price_ratio × giá gốc` (1,10 đề xuất) và ≤ trần nền tảng (1,20); người bán/người mua không bị tạm ngừng do rủi ro (FEAT-RSL-017); người mua ≠ người bán |
| Kết quả / điều kiện sau | Listing `SOLD`; vé cũ `LOCKED → VOIDED`; vé mới `ISSUED` thuộc người mua, cùng `performance_seat_id`, `origin_ticket_id` trỏ vé cũ; `ticket_ownerships` thêm dòng; tiền người mua nằm trong escrow rồi được giải ngân (người bán nhận giá − phí); `performance_seats` **không đổi** (ghế vẫn `SOLD`) |
| Phase | Phase 4 — Nghiệp vụ nâng cao (MOD-10) |

## 2. Các bước chính

### Niêm yết (người bán)

1. API-RSL-001 với `Idempotency-Key`. RSL kiểm tra điều kiện (bảng trên), báo phí bán lại dự kiến `F = floor(P × resale.transfer_fee_bps / 10000)` (BR-RSL-013) và số tiền thực nhận.
2. Một transaction: INSERT `resale_listings` `ACTIVE`; TKT khóa vé có điều kiện `ISSUED → LOCKED`, `lock_reason = RESALE`, `lock_ref = listingId` — QR không dùng check-in được nữa (BR-TKT-028); outbox `resale.listing.created`, `ticket.ticket.locked`. Khóa thất bại (vé vừa đổi trạng thái) → ROLLBACK, `409 RSL_TICKET_ALREADY_LISTED`/`RSL_TICKET_NOT_ELIGIBLE`.

### Mua và swap (saga do RSL điều phối)

| Bước saga | Hành động | Bù trừ nếu bước sau lỗi |
|---|---|---|
| S1 `RESERVE` | API-RSL-010: listing `ACTIVE → RESERVED` bằng UPDATE có điều kiện (chỉ một người mua thắng), tạo `resale_transactions` `PAYMENT_PENDING`, TTL 300 s; `resale.listing.reserved` | Listing `RESERVED → ACTIVE` |
| S2 `PAY` | API-RSL-011 → PAY tạo payment tham chiếu `resale_transaction_id`; thành công → `payment.payment.succeeded` | Hoàn tiền người mua (refund `RESALE` tự duyệt) |
| S3 `CAPTURE_ESCROW` | PAY ghi entry Nợ clearing/ví người mua / Có escrow resale | Entry đảo Nợ escrow / Có người mua |
| S4 `SWAP` | TKT một transaction: vé cũ `LOCKED → VOIDED`, INSERT vé mới `ISSUED` cho người mua, `ticket_ownerships` (`RESALE`); `ticket.ticket.voided`, `ticket.ticket.issued`, `ticket.ticket.transferred` | **Từ đây chỉ tiến**, không đảo swap |
| S5 `MARK_SOLD` | Listing `RESERVED → SOLD`, giao dịch `TRANSFERRED`; `resale.listing.sold`, `resale.transaction.completed` | Retry |
| S6 `SETTLE` | Job payout khi tới thời điểm giải ngân, không có tranh chấp và không có `review_hold` rủi ro: entry Nợ escrow / Có ví người bán `P_net − F` + Có doanh thu phí `F` (BR-RSL-013) | Retry idempotent; tranh chấp mở hoặc `review_hold` → giữ tiền |

3. Notification Center thông báo: người mua nhận vé mới (SCR-TKT-001), người bán nhận xác nhận bán và thời điểm nhận tiền (SCR-RSL-004).

## 3. Sơ đồ tuần tự

```mermaid
sequenceDiagram
    autonumber
    actor S as Người bán
    actor B as Người mua
    participant RSL as MOD-10 RSL
    participant TKT as MOD-09 TKT
    participant PAY as MOD-08 PAY
    participant JOB as MOD-14 Job
    S->>RSL: POST /resale/listings, Idempotency-Key, ticketId, price
    RSL->>TKT: Khóa vé ISSUED sang LOCKED, lock_reason RESALE
    TKT-->>RSL: OK
    RSL->>RSL: listing ACTIVE, resale.listing.created
    B->>RSL: POST /resale/listings/listingId/purchase
    RSL->>RSL: S1 listing RESERVED nếu đang ACTIVE, TTL 300s
    B->>RSL: POST /resale/transactions/txId/payment, Idempotency-Key
    RSL->>PAY: S2 tạo payment tham chiếu resale_transaction_id
    alt Thanh toán thành công
        PAY-->>RSL: payment.payment.succeeded
        RSL->>PAY: S3 ghi escrow, khóa idempotent rsl tx capture
        RSL->>TKT: S4 swap vé, khóa idempotent rsl tx swap
        TKT->>TKT: Vé cũ VOIDED, vé mới ISSUED cho người mua, ownership
        TKT-->>RSL: newTicketId, ticket.ticket.transferred
        RSL->>RSL: S5 listing SOLD, resale.transaction.completed
        RSL-->>B: Vé mới đã sẵn sàng
        JOB->>RSL: Tới thời điểm giải ngân, không tranh chấp
        RSL->>PAY: S6 giải ngân escrow cho người bán trừ phí
        PAY-->>S: Tiền vào ví mô phỏng
    else Thất bại hoặc hết TTL
        RSL->>RSL: Giao dịch FAILED hoặc EXPIRED, listing về ACTIVE
        RSL-->>B: 409 RSL_RESERVATION_EXPIRED hoặc RSL_PAYMENT_FAILED
    end
```

## 4. Sơ đồ quyết định

```mermaid
flowchart TD
    A["Người bán tạo listing"] --> B{"Vé ISSUED, đúng chủ, resale bật, trước cutoff?"}
    B -->|"Không"| B1["409 RSL_TICKET_NOT_ELIGIBLE hoặc RSL_LISTING_CUTOFF_PASSED"]
    B -->|"Có"| C{"Giá trong khoảng tối thiểu và trần?"}
    C -->|"Không"| C1["422 RSL_PRICE_ABOVE_CAP hoặc RSL_PRICE_BELOW_MIN"]
    C -->|"Có"| D["Vé LOCKED RESALE, listing ACTIVE"]
    D --> E{"Có người mua giữ listing?"}
    E -->|"Người bán hủy"| E1["Listing CANCELLED, vé LOCKED về ISSUED"]
    E -->|"Quá cutoff"| E2["Listing EXPIRED, vé về ISSUED"]
    E -->|"Có"| F["Listing RESERVED, TTL 300s"]
    F --> G{"Thanh toán vào escrow?"}
    G -->|"Thất bại hoặc hết TTL"| G1["Giao dịch FAILED hoặc EXPIRED, listing ACTIVE"]
    G1 --> E
    G -->|"Thành công"| H{"Swap vé thành công?"}
    H -->|"Lỗi tạm thời"| H1["Retry cùng khóa, tối đa 5 lần"]
    H1 --> H
    H -->|"Vé không còn hợp lệ, ví dụ suất bị hủy"| H2["Bù trừ: hoàn escrow cho người mua, listing CANCELLED"]
    H -->|"Thành công"| I["Listing SOLD, vé mới ISSUED"]
    I --> J{"Có tranh chấp trước thời điểm giải ngân?"}
    J -->|"Có"| J1["Giữ payout, WF-RSL-006"]
    J -->|"Không"| J2["Giải ngân cho người bán trừ phí"]
```

## 5. Nhánh xử lý

| Nhánh | Điều kiện | Xử lý |
|---|---|---|
| Success | S1–S6 thành công | Người mua có vé mới, người bán nhận tiền sau giải ngân |
| Alternative — hai người mua cùng lúc | Tranh chấp S1 | UPDATE có điều kiện: một thắng, người còn lại `409 RSL_LISTING_NOT_AVAILABLE` |
| Alternative — sửa giá | Listing `ACTIVE` | API-RSL-004 trong giới hạn giá; listing `RESERVED` không sửa được |
| Failure — thanh toán lỗi/hết TTL | S2 thất bại hoặc quá 300 s | Giao dịch `FAILED`/`EXPIRED`, listing `RESERVED → ACTIVE` (hoặc `EXPIRED` nếu đã qua cutoff, vé mở khóa) |
| Failure — thanh toán thành công muộn | `SUCCEEDED` đến sau khi giao dịch `EXPIRED` | Không swap; PAY hoàn ngay với khóa `rsl:{txId}:late-refund` (tương tự [WF-GEN-014](wf14-late-payment-after-hold-expiry.md)) |
| Failure — swap lỗi | S4 lỗi do vé vừa `REVOKED` (hủy suất) hoặc lỗi dữ liệu | Trước swap được bù trừ: hoàn escrow cho người mua, listing `CANCELLED` nếu vé không còn đủ điều kiện, ngược lại `ACTIVE` |
| Cancellation | Người bán hủy khi `ACTIVE`; người mua hủy giao dịch trước thanh toán (API-RSL-014) | Listing `CANCELLED` và vé `LOCKED → ISSUED`; hoặc listing về `ACTIVE` |
| Cancellation — sự kiện | `catalog.performance.cancelled` / `catalog.event.postponed` | Hủy listing; giao dịch chưa giải ngân → hoàn escrow; vé xử lý theo [WF-GEN-023](wf23-event-postpone-cancel.md) |
| Expiry | Cutoff trước giờ diễn | Job mỗi phút: listing `ACTIVE → EXPIRED`, vé mở khóa |
| Recovery — orchestrator crash | Giữa các bước | Trạng thái saga lưu trong `resale_transactions` (`saga_step`, `retry_count`); worker tiếp tục từ bước cuối đã ghi; kẹt → Operator API-RSL-022 |
| Recovery — sự cố ghế | MOD-12 cần khóa vé cho phục hồi | Listing hủy, `lock_reason` chuyển `RECOVERY`; giao dịch chưa swap → bù trừ |
| Alternative — giao dịch bất thường | MOD-10 mở hồ sơ rủi ro `resale_risk_cases` (điểm đầu cơ BR-RSL-041, tín hiệu MOD-11/MOD-16) | Admin `SUSPEND`/`CLEAR`/`CONFIRM` (API-RSL-029): listing `ACTIVE` → `CANCELLED` (`SUSPENDED`), giao dịch giữ `review_hold`, payout bị giữ; quá cutoff chưa quyết định → hoàn 100% cho người mua (BR-RSL-042..044) |
| Alternative — tranh chấp | Người mua khiếu nại qua support case MOD-09 (BR-RSL-045), chuyển cấp thành `disputes` | Payout giữ; hoàn tiền tranh chấp duyệt qua engine MOD-01 `RESALE_DISPUTE_REFUND` (BR-RSL-046, API-ACC-077) — [WF-GEN-029](wf29-transaction-trace-complaint.md) |

## 6. Thay đổi dữ liệu

| Bảng (module sở hữu) | Thay đổi |
|---|---|
| `resale_listings` (RSL) | `ACTIVE → RESERVED → SOLD`; `RESERVED → ACTIVE`; `ACTIVE/RESERVED → CANCELLED/EXPIRED` |
| `resale_transactions` (RSL) | `PAYMENT_PENDING → ESCROWED → TRANSFERRED → SETTLED`; nhánh lỗi `FAILED`/`EXPIRED`/`REFUNDED` (theo MOD-10) |
| `tickets` (TKT) | Vé cũ `ISSUED → LOCKED` (`lock_reason = RESALE`, `lock_ref`) → `VOIDED`; vé mới INSERT `ISSUED` (`origin_ticket_id`, `resale_transaction_id`, `transfer_count + 1`) |
| `ticket_ownerships` (TKT) | INSERT dòng chuyển chủ |
| `payments`, `payment_attempts` (PAY) | Payment tham chiếu `resale_transaction_id` `PENDING → SUCCEEDED` |
| `journal_entries`, `ledger_postings`, `ledger_accounts`, `wallets` (PAY) | Capture vào escrow resale; giải ngân Nợ escrow / Có ví người bán + Có doanh thu phí; bút toán đảo khi bù trừ |
| `performance_seats` (BKG) | **Không đổi** (ghế `SOLD`) |
| `disputes` (RSL) | Khi có tranh chấp (`support_case_id`, `approval_request_id`) |
| `resale_risk_cases` (RSL) | Khi phát hiện bất thường: `OPEN → SUSPENDED/CLEARED/CONFIRMED`; `resale_transactions.review_hold`, `risk_case_id` |
| `idempotency_records`, `outbox_messages`, `domain_events`, `audit_logs` | Append |

## 7. Domain events

| Event | Publisher | Consumer |
|---|---|---|
| `resale.listing.created`, `resale.listing.reserved`, `resale.listing.sold`, `resale.listing.cancelled` | RSL | Customer Portal (marketplace), MOD-11 (phát hiện đầu cơ), MOD-20 |
| `ticket.ticket.locked` | TKT | MOD-20, Staff Portal (manifest cổng) |
| `payment.payment.succeeded` | PAY | RSL (tiếp saga) |
| `ticket.ticket.voided`, `ticket.ticket.issued`, `ticket.ticket.transferred` | TKT | RSL, Notification Center, Staff Portal (delta manifest offline) |
| `resale.transaction.completed` | RSL | PAY (lịch giải ngân), MOD-11, MOD-02 (báo cáo sự kiện) |
| `payment.refund.requested`, `payment.refund.succeeded` | PAY | RSL (bù trừ hoàn tất) |

## 8. Điểm idempotency

- Tạo listing, mua, thanh toán: `Idempotency-Key`.
- Mỗi bước saga có khóa riêng dạng `rsl:{txId}:{step}` (capture, swap, settle, late-refund) — chạy lại an toàn.
- Swap ở TKT: kiểm tra vé cũ còn `LOCKED` với đúng `lock_ref`; đã `VOIDED` bởi cùng giao dịch → trả `newTicketId` cũ.

## 9. Xử lý lỗi và bù trừ

- **Ranh giới bù trừ:** trước S4 được đảo (hoàn escrow, mở lại listing); từ S4 chỉ tiến (retry, cảnh báo Operator nếu kẹt) — vì người mua đã giữ vé hợp lệ.
- INV-002 giữ trong suốt luồng vì void vé cũ và phát hành vé mới nằm trong **một** transaction TKT.
- Retry theo BR-RSL-034 (backoff 2^n × 10 s, tối đa 5 lần); kẹt → `stuck`, Operations Center SCR-RSL-012.

## 10. Invariant và business rule

- **INV-007** đúng một chủ tại mọi thời điểm; **INV-002** đúng một vé hợp lệ cho ghế; **INV-003** escrow ghi sổ kép; **INV-004** áp dụng theo tham chiếu giao dịch bán lại — **còn mở**: domain-model §7 ghi "cần PAY xác nhận"; MOD-08 mới có `wallet_holds.ref_type/ref_id` (`purpose = RESALE`) nhưng chưa đặc tả ràng buộc ≤ 1 payment `SUCCEEDED` theo `resale_transaction_id`; **INV-005** hoàn không vượt số đã thu (BR-RSL-023); **INV-006** vé `LOCKED`/`VOIDED` không check-in được.
- BR-RSL-001, 005, 013, 014, 017, 018, 023, 029, 034, 036, 037, 039, 041..046; BR-TKT-003, 028; BR-PAY-012.

## 11. Liên kết

| Loại | ID |
|---|---|
| Workflow nội bộ | WF-RSL-001, WF-RSL-002, WF-RSL-003, WF-RSL-004, WF-RSL-005, WF-RSL-006, WF-PAY-006, WF-PAY-009, WF-TKT-004 |
| Feature | FEAT-RSL-001 … 018; FEAT-PAY-003 (escrow), FEAT-PAY-004 (settlement); FEAT-TKT-004; chuyển nhượng không qua bán: FEAT-TKT-010 ([WF-GEN-018](wf18-ticket-gift.md)) |
| API | API-RSL-001, 002, 003, 004, 005, 010, 011, 012, 013, 014, 016, 022, 026, 029, 031; API-PAY-029; API-TKT-009; API-ACC-077 (duyệt hoàn tiền tranh chấp, thay API-RSL-020 đã Deprecated) |
| Màn hình | SCR-RSL-001, 002, 003, 004, 005, 006, 007, 011, 012, 013, 014, 015, 016; SCR-TKT-001, SCR-TKT-002 |
| Permission | PERM-RSL-001 `resale_listing.create.own`, PERM-RSL-002 `resale_listing.cancel.own`, PERM-RSL-009 `resale_listing.purchase`, PERM-RSL-010 `resale_transaction.read.own`, PERM-RSL-019 `resale_saga.recover`, PERM-RSL-021 `transfer_eligibility.read.own`, PERM-RSL-023 `resale_risk_case.manage` |

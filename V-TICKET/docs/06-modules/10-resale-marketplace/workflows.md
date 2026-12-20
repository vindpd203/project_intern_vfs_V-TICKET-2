# Workflows — MOD-10 Resale Marketplace (RSL)

> File này mô tả chi tiết luồng trong phạm vi RSL. Luồng end-to-end liên module theo đặc tả v2 (mục VI):
>
> | Luồng đặc tả | Mã | RSL tham gia | WF nội bộ |
> |---|---|---|---|
> | WF17 Chuyển nhượng vé | WF-GEN-017 — [wf17-ticket-transfer.md](../../07-workflows/wf17-ticket-transfer.md) | Chủ sở hữu chính sách chuyển nhượng; marketplace bán lại có thanh toán (M08, M09, M10) | WF-RSL-001..006, WF-RSL-007 |
> | WF18 Tặng vé | WF-GEN-018 — [wf18-ticket-gift.md](../../07-workflows/wf18-ticket-gift.md) | Đánh giá chính sách trước khi MOD-09 tặng vé | WF-RSL-007 |
> | WF23 Hoãn hoặc hủy sự kiện | WF-GEN-023 — [wf23-event-postpone-cancel.md](../../07-workflows/wf23-event-postpone-cancel.md) | Hủy listing, hoàn escrow | WF-RSL-005 |
> | WF26 Phát hiện hành vi bất thường | WF-GEN-026 — [wf26-anomaly-detection.md](../../07-workflows/wf26-anomaly-detection.md) | Tiêu thụ `ml.anomaly.detected`, `access.risk.flagged` để chấm điểm đầu cơ | WF-RSL-008 |
> | WF29 Truy vết giao dịch và xử lý khiếu nại | WF-GEN-029 — [wf29-transaction-trace-complaint.md](../../07-workflows/wf29-transaction-trace-complaint.md) | Khiếu nại chuyển nhượng → tranh chấp; timeline giao dịch cho truy vết | WF-RSL-006, WF-RSL-009 |
>
> Bản trước liên kết `07-workflows/wf17-ticket-transfer.md` (luồng theo chủ đề, đang được thay bằng WF01–WF30).

| WF | Tên | Loại | Trigger |
|---|---|---|---|
| WF-RSL-001 | Đăng bán vé | Thành công + thất bại | Seller tạo listing |
| WF-RSL-002 | Mua lại thành công (saga) | Thành công, liên module | Buyer mua |
| WF-RSL-003 | Thanh toán thất bại / hết hạn reservation | Thất bại, hết hạn | Payment failed, TTL |
| WF-RSL-004 | Bù trừ và phục hồi saga | Phục hồi | Bước saga lỗi, worker crash |
| WF-RSL-005 | Hủy listing, cutoff, hủy/hoãn suất diễn | Hủy, hết hạn | Seller, job, event EVT/ACC |
| WF-RSL-006 | Tranh chấp và giải ngân | Thay thế, tài chính | Tranh chấp, job giải ngân |
| WF-RSL-007 | Đánh giá chính sách chuyển nhượng (bán lại, chuyển nhượng, tặng) | Thành công + từ chối, liên module | Khách thao tác trên vé; MOD-09 gọi `evaluate` |
| WF-RSL-008 | Phát hiện đầu cơ và tạm ngừng giao dịch | Thay thế, phục hồi | Job quét, event AIM/FAE, Admin |
| WF-RSL-009 | Khiếu nại → tranh chấp → phê duyệt hoàn tiền | Liên module, tài chính | Yêu cầu hỗ trợ MOD-09, engine phê duyệt MOD-01 |

---

## WF-RSL-001 — Đăng bán vé

| Mục | Nội dung |
|---|---|
| Actor | Customer (seller), RSL, TKT, EVT |
| Input | `ticketId`, `priceVnd`, `Idempotency-Key` |
| DB changes | INSERT `resale_listings` (`ACTIVE`); UPDATE `tickets` (`ISSUED→LOCKED`, TKT); INSERT `outbox_messages`; INSERT `idempotency_records` |
| Events | `resale.listing.created` (RSL), `ticket.ticket.locked` (TKT) |
| Output | Listing `ACTIVE` |
| Failure handling | Mọi lỗi trong transaction → rollback cả listing và lock; trả mã lỗi cụ thể |

```mermaid
flowchart TD
    A["Seller gửi tạo listing"] --> B{"Idempotency-Key đã có?"}
    B -- "Có" --> B1["Trả kết quả đã lưu"]
    B -- "Không" --> C{"Vé ISSUED, thuộc seller, đơn PAID?"}
    C -- "Không" --> X1["409 RSL_TICKET_NOT_ELIGIBLE"]
    C -- "Có" --> D{"Resale bật, trước cutoff, dưới 20 listing?"}
    D -- "Không" --> X2["409/422 theo lý do"]
    D -- "Có" --> E{"Giá trong khoảng min..trần?"}
    E -- "Không" --> X3["422 RSL_PRICE_ABOVE_CAP / BELOW_MIN"]
    E -- "Có" --> F["BEGIN: INSERT listing, TKT lock có điều kiện, outbox"]
    F --> G{"Lock thành công?"}
    G -- "Không" --> X4["ROLLBACK, 409 RSL_TICKET_ALREADY_LISTED"]
    G -- "Có" --> H["COMMIT, 201 listing ACTIVE"]
```

## WF-RSL-002 — Mua lại thành công (saga orchestration)

| Mục | Nội dung |
|---|---|
| Actor | Buyer, RSL (orchestrator), PAY, TKT |
| Input | `listingId`, phương thức thanh toán |
| Bước saga | `RESERVE` → `PAY` → `CAPTURE_ESCROW` → `SWAP` → `MARK_SOLD` → (chờ) `SETTLE` |
| DB changes | listing `ACTIVE→RESERVED→SOLD`; transaction `PAYMENT_PENDING→ESCROWED→TRANSFERRED→SETTLED`; PAY: `payments`, `journal_entries` (capture, settle); TKT: vé cũ `VOIDED`, vé mới `ISSUED`, `ticket_ownerships` |
| Events | `resale.listing.reserved` (canonical), `payment.payment.succeeded`, `resale.transaction.escrowed`, `ticket.ticket.voided`, `ticket.ticket.issued`, `ticket.ticket.transferred`, `resale.listing.sold`, `resale.transaction.completed` (canonical, khi `TRANSFERRED`), `resale.transaction.settled` |
| Output | Buyer có vé mới; seller nhận payout sau thời điểm giải ngân |
| Failure handling | Xem WF-RSL-003, WF-RSL-004 |

```mermaid
sequenceDiagram
    actor B as Buyer
    participant R as RSL Orchestrator
    participant P as PAY
    participant T as TKT
    participant J as OPS Job
    B->>R: purchase(listingId)
    R->>R: RESERVE (conditional UPDATE, TTL 300s)
    B->>R: pay(method)
    R->>P: createPayment(ref=tx, amount=P)
    P-->>R: payment.payment.succeeded
    R->>P: postEntry key=rsl:tx:capture (Dr CLEARING, Cr ESCROW)
    R->>R: tx ESCROWED, saga_step=SWAP
    R->>T: reissueForResale key=rsl:tx:swap
    T->>T: VOID old, ISSUE new, ownership (1 transaction)
    T-->>R: newTicketId
    R->>R: tx TRANSFERRED, listing SOLD, outbox resale.listing.sold + resale.transaction.completed
    J->>R: payout job (release time reached, no hold)
    R->>P: postEntry key=rsl:tx:settle (Dr ESCROW, Cr SELLER, Cr FEE)
    R->>R: tx SETTLED
```

## WF-RSL-003 — Thanh toán thất bại / hết hạn reservation

| Mục | Nội dung |
|---|---|
| Actor | Buyer, PAY, job OPS |
| Trigger | `payment.payment.failed`; job reservation mỗi 15 s; thanh toán đến muộn |
| DB changes | transaction → `FAILED`/`EXPIRED`; listing `RESERVED → ACTIVE` (hoặc `EXPIRED` nếu quá cutoff) |
| Events | `resale.transaction.failed`, `resale.transaction.expired` (nội bộ) |
| Failure handling | Thanh toán `SUCCEEDED` đến sau khi giao dịch `EXPIRED` → RSL yêu cầu PAY hoàn ngay (key `rsl:{txId}:late-refund`), không SWAP |

```mermaid
flowchart TD
    A["Giao dịch PAYMENT_PENDING"] --> B{"Sự kiện nào?"}
    B -- "payment failed" --> C["tx FAILED"]
    B -- "TTL hết, PAY không PENDING" --> D["tx EXPIRED"]
    B -- "TTL hết, PAY đang PENDING" --> E["Chờ grace 120s"]
    E --> B
    C --> F{"Đã qua cutoff?"}
    D --> F
    F -- "Chưa" --> G["listing ACTIVE"]
    F -- "Rồi" --> H["listing EXPIRED, mở khóa vé"]
    D --> I{"Payment SUCCEEDED đến muộn?"}
    I -- "Có" --> J["PAY hoàn tiền tự động"]
```

## WF-RSL-004 — Bù trừ và phục hồi saga

| Mục | Nội dung |
|---|---|
| Actor | Job `resale.saga.resume`, Operator |
| Trigger | Bước saga lỗi; worker khởi động lại; `stuck=true` |
| Nguyên tắc | Trước `SWAP`: được bù trừ ngược. Từ `SWAP`: chỉ tiến. Mỗi bước có idempotency key riêng → chạy lại an toàn |
| DB changes | `retry_count`, `next_retry_at`, `last_error`, `stuck`; bù trừ: tx `COMPENSATING → REFUNDED`, PAY entry đảo (Dr ESCROW, Cr BUYER), listing `ACTIVE` hoặc `CANCELLED` |
| Events | `resale.transaction.compensated`, `resale.saga.stuck` (nội bộ, Operations Center) |
| Failure handling | Bù trừ cũng retry theo BR-RSL-034; bù trừ kẹt → Operator `RETRY_STEP` |

```mermaid
flowchart TD
    S["Bước saga lỗi"] --> R{"retry_count < 5?"}
    R -- "Có" --> W["Backoff 2^n x 10s, chạy lại cùng key"]
    W --> OK{"Thành công?"}
    OK -- "Có" --> N["Bước kế tiếp"]
    OK -- "Không" --> R
    R -- "Không" --> P{"Bước trước SWAP?"}
    P -- "Có" --> C["COMPENSATING: hoàn escrow cho buyer"]
    C --> L{"Vé còn eligible?"}
    L -- "Có" --> L1["listing ACTIVE"]
    L -- "Không" --> L2["listing CANCELLED"]
    P -- "Không" --> K["stuck=true, cảnh báo Operator"]
    K --> O["Operator RETRY_STEP hoặc MARK_REVIEWED"]
```

## WF-RSL-005 — Hủy listing, cutoff, hủy/hoãn suất diễn

| Nhánh | Trigger | Hành động | DB | Event |
|---|---|---|---|---|
| Seller hủy | API-RSL-005 | UPDATE `ACTIVE→CANCELLED`, unlock vé | listings, tickets | `resale.listing.cancelled` |
| Cutoff | Job mỗi phút | `ACTIVE→EXPIRED`, unlock vé | listings, tickets | `resale.listing.expired` |
| Hủy suất diễn | `catalog.performance.cancelled` / `catalog.event.cancelled` | Hủy listing; giao dịch chưa giải ngân → hoàn escrow | listings, transactions, PAY | `resale.listing.cancelled`, `resale.transaction.refunded` |
| Hoãn | `catalog.event.postponed` | Hủy listing `ACTIVE`, chặn tạo mới | listings | `resale.listing.cancelled` |
| Khóa người bán | `identity.user.locked` | Hủy listing `ACTIVE`, `payout_hold=true` | listings, transactions | `resale.listing.cancelled` |
| Sự cố | RCV `suspendForIncident` | Hủy listing, chuyển khóa sang RECOVERY; giao dịch chưa SWAP → bù trừ | listings, tickets, transactions | `resale.listing.cancelled` |

Failure handling: handler lưu `domain_event_id` đã xử lý (inbox) để idempotent; xử lý theo lô 500, lỗi giữa chừng tiếp tục từ bản ghi chưa xử lý.

## WF-RSL-006 — Tranh chấp và giải ngân

```mermaid
sequenceDiagram
    actor C as Customer
    actor A as Admin
    actor K as Accountant
    participant R as RSL
    participant P as PAY
    C->>R: open dispute (before payout_release_at)
    R->>R: dispute OPEN, payout_hold=true
    A->>R: assign (SoD check)
    R->>R: UNDER_REVIEW
    A->>R: resolve(outcome, refund)
    alt refund lớn hơn hoặc bằng ngưỡng
        R->>R: PENDING_APPROVAL
        K->>R: approve (approver khác resolver)
    end
    R->>P: refund buyer from ESCROW (key rsl:tx:dispute:id)
    R->>R: RESOLVED, payout_hold=false
    R->>P: settle phần còn lại cho seller
```

| Mục | Nội dung |
|---|---|
| DB changes | `disputes` trạng thái; `resale_transactions.refunded_vnd`, `payout_hold`; PAY entries |
| Events | `resale.dispute.opened`, `resale.dispute.resolved`, `payment.refund.succeeded` |
| Failure handling | Hoàn tiền lỗi → retry như saga; tranh chấp giữ `RESOLVED` nhưng giao dịch `stuck` đến khi PAY thành công |

## WF-RSL-007 — Đánh giá chính sách chuyển nhượng

| Mục | Nội dung |
|---|---|
| Actor | Customer, RSL (`TransferPolicyService`), MOD-09 TKT, MOD-02 EVT |
| Trigger | Khách mở bán lại/chuyển nhượng/tặng (API-RSL-026); MOD-09 trước khi khóa vé `TRANSFER` (WF17, WF18); RSL khi tạo listing (WF-RSL-001) |
| Input | `ticketId`, `action`, `actorUserId` |
| Bước | 1. Đọc vé (trạng thái, `transfer_count`, hạng, nguồn phát hành) → 2. Đọc chính sách hiệu lực (event + platform) → 3. Đánh giá BR-RSL-036..039, 042 (+ BR-RSL-001..003, 027, 032 khi `RESALE`) → 4. Trả `eligible` + mọi lý do |
| DB changes | Không (chỉ đọc). Bộ đếm `transfer_count` do MOD-09 tăng khi chuyển/tặng/bán lại thành công |
| Events | Không |
| Output | Kết quả đánh giá |
| Failure handling | Không đọc được vé/chính sách → `RSL_POLICY_UNAVAILABLE`, bên gọi từ chối thao tác (fail-closed) |

```mermaid
flowchart TD
    A["Yêu cầu đánh giá (RESALE / TRANSFER / GIFT)"] --> B{"Đọc được vé và chính sách?"}
    B -- "Không" --> X["503 RSL_POLICY_UNAVAILABLE, bên gọi từ chối"]
    B -- "Có" --> C["Kiểm tra trạng thái vé, hoàn tiền đang mở, suất diễn"]
    C --> D["Kiểm tra bật/tắt, số lần đổi chủ, thời hạn"]
    D --> E["Kiểm tra loại vé bị cấm, hạn chế tài khoản"]
    E --> F{"action = RESALE?"}
    F -- "Có" --> G["Thêm kiểm tra resale: số listing, trần giá, phí"]
    F -- "Không" --> H{"Có lý do không đạt?"}
    G --> H
    H -- "Có" --> I["eligible=false + danh sách lý do"]
    H -- "Không" --> J["eligible=true + thông số chính sách"]
```

## WF-RSL-008 — Phát hiện đầu cơ và tạm ngừng giao dịch

| Mục | Nội dung |
|---|---|
| Actor | Job `resale.speculation.scan`, handler event, Admin |
| Trigger | Job 15 phút; `ml.anomaly.detected` (MOD-11); `access.risk.flagged` (MOD-16); Admin tạo hồ sơ |
| DB changes | INSERT/UPDATE `resale_risk_cases`; UPDATE `resale_listings` (`CANCELLED/SUSPENDED`), `resale_transactions` (`review_hold`, `payout_hold`, `CANCELLED`); TKT mở khóa vé |
| Events | `resale.risk_case.opened`, `resale.transaction.review_held`, `resale.listing.cancelled`, `resale.risk_case.resolved` (nội bộ/canonical theo api-specification §5) |
| Output | Hồ sơ kết thúc `CLEARED`/`CONFIRMED` |
| Failure handling | Áp dụng theo lô, chạy lại an toàn; giao dịch bị giữ đến cutoff → tự bù trừ (BR-RSL-044) |

```mermaid
flowchart TD
    S["Tín hiệu mới (job / AIM / FAE / Admin)"] --> P["Tính điểm trong cửa sổ 30 ngày"]
    P --> T{"Điểm lớn hơn hoặc bằng ngưỡng?"}
    T -- "Không" --> Z["Không mở hồ sơ"]
    T -- "Có" --> O{"Đã có hồ sơ chưa kết thúc?"}
    O -- "Có" --> O1["Cộng tín hiệu vào hồ sơ"]
    O -- "Không" --> A{"Tạm ngừng tự động bật và điểm đạt ngưỡng tự động?"}
    A -- "Có" --> SU["Hồ sơ SUSPENDED + áp dụng tạm ngừng"]
    A -- "Không" --> OP["Hồ sơ OPEN, thông báo Admin"]
    OP --> D{"Quyết định của Admin"}
    D -- "SUSPEND" --> SU
    D -- "CLEAR" --> CL["CLEARED"]
    D -- "CONFIRM" --> CF["CONFIRMED: hoàn tiền giao dịch chưa SWAP, giữ hạn chế"]
    SU --> D2{"Quyết định tiếp theo"}
    D2 -- "CLEAR" --> CL2["CLEARED: gỡ giữ, saga tiếp tục"]
    D2 -- "CONFIRM" --> CF
    SU --> CU{"Tới cutoff mà còn giao dịch bị giữ?"}
    CU -- "Có" --> RF["Tự bù trừ hoàn 100% cho người mua"]
```

## WF-RSL-009 — Khiếu nại → tranh chấp → phê duyệt hoàn tiền

```mermaid
sequenceDiagram
    actor C as Customer
    participant S as TKT Customer Support
    participant R as RSL
    participant A as ACC Approval Engine
    actor K as Accountant
    participant P as PAY
    C->>S: khiếu nại chuyển nhượng (support case)
    S->>R: openFromSupportCase(caseId, txId, side)
    R->>R: dispute OPEN, payout_hold=true
    Note over R: Admin nhận và quyết định (WF-RSL-006)
    R->>A: approval request RESALE_DISPUTE_REFUND
    R->>R: dispute PENDING_APPROVAL
    K->>A: duyệt
    A-->>R: identity.approval.approved
    R->>P: refund từ RESALE_ESCROW (key rsl:tx:dispute:id)
    R->>R: dispute RESOLVED
    R->>S: linkResolution(caseId, disputeId, outcome)
```

| Mục | Nội dung |
|---|---|
| DB changes | `disputes` (`support_case_id`, `approval_request_id`, trạng thái); `resale_transactions.refunded_vnd`, `payout_hold`; PAY entries; MOD-01 `approval_requests` (do MOD-01 ghi) |
| Events | `resale.dispute.opened`, `identity.approval.approved` / `identity.approval.rejected` (consume), `resale.dispute.resolved`, `payment.refund.succeeded` |
| Failure handling | Event phê duyệt lặp → inbox bỏ qua; MOD-09 không nhận `linkResolution` → retry qua outbox; khiếu nại ngoài cửa sổ → không tạo tranh chấp, theo WF29 |

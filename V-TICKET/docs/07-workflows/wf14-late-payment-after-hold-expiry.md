# WF-GEN-014 — Thanh toán thành công khi hết hạn giữ ghế (đặc tả WF14)

> Tình huống rủi ro R03 (mindmap gốc): nhà cung cấp mô phỏng xác nhận **thành công sau** khi hold đã `EXPIRED` (quá `expires_at + payment.grace_seconds`) và ghế đã trả về `AVAILABLE` — có thể đã thuộc khách khác.
> Nguyên tắc: **không bao giờ giành lại ghế** từ hold/đơn khác (INV-001); khách **không mất tiền** — hoàn tiền tự động, không qua ngưỡng duyệt (BR-PAY-010).
> Trạng thái: **⬜ Not Started (Planned)**.

## 1. Tổng quan

| Mục | Nội dung |
|---|---|
| ID | `WF-GEN-014` (= WF14) |
| Module | MOD-08 PAY (ghi nhận tiền, hoàn tiền `LATE_PAYMENT`); MOD-04 BKG (từ chối chuyển đổi, trạng thái đơn/ghế); MOD-12 RCV (khi số thanh toán muộn tăng đột biến do sự cố provider — mở incident xử lý theo lô, Phase 4); MOD-14 OPS (job, Notification Center) |
| Actor | Hệ thống: `SimulatedProvider`, consumer BKG, consumer PAY, job phục hồi payment; ROLE-02 CUSTOMER (nhận thông báo, có thể đặt lại); ROLE-07 OPERATOR (giám sát, mở incident); ROLE-06 ACCOUNTANT (đối soát, xử lý refund thất bại) |
| Trigger | Callback hoặc getStatus xác nhận đã thu cho đơn EXPIRED/CANCELLED. Nếu đơn PAID đã có khoản thu hợp lệ, tách riêng khoản thừa theo BR-PAY-049. |
| Input | `paymentId`, `providerRef`, `orderId`, `amount` |
| Điều kiện trước | Hold đã `PAYMENT_PENDING → EXPIRED` sau deadline (ghế `PAYMENT_PENDING → AVAILABLE`, đơn `EXPIRED`) theo [WF-GEN-013](wf13-payment-ticket-issuance.md) nhánh Expiry; PAY đã yêu cầu provider hủy attempt nhưng provider vẫn hoàn tất charge |
| Kết quả / điều kiện sau | LATE_PAYMENT hoàn đủ phí và tiền thu, không phát vé, đơn giữ EXPIRED/CANCELLED. DUPLICATE_CHARGE chỉ hoàn khoản thu thừa, giữ đơn PAID. Cả hai thông báo khách khi đã xác nhận kết quả. |
| Phase | Phase 2 (PAY + BKG, hoàn tiền tự động). Phần MOD-12 (incident theo lô) ở Phase 4 |

## 2. Các bước chính

1. **Provider báo thành công muộn** (callback API-PAY-006 hoặc job [WF-PAY-008](../06-modules/08-wallet-payment/workflows.md) hỏi `getStatus`).
2. **PAY ghi nhận tiền đã thu** trong một transaction: payment `PENDING → SUCCEEDED` (đơn chưa có payment `SUCCEEDED` nên INV-004 vẫn đúng), entry Nợ clearing / Có escrow, outbox `payment.payment.succeeded`.
   - **Nhánh riêng DUPLICATE_CHARGE** — Nếu đơn PAID, cùng reference là giao lặp thì chỉ trả kết quả cũ. Với reference khác đã xác nhận thu thừa, PAY khóa attempt thừa, ghi nhận tiền treo và DUPLICATE_RECORDING. Không ghi payment SUCCEEDED thứ hai. Tự duyệt hoàn đúng số thu thừa theo (paymentId, attemptId) của khoản thừa, gửi lại cùng refundId khi đã tra trạng thái. Không qua bước 3–4, không thu hồi vé, trả tồn hay phục hồi voucher. Chỉ kết thúc đối soát khi hoàn thành công.
3. BKG khóa đơn và hold theo thứ tự, đọc lại trạng thái. Nếu đã PAID bởi cùng payment thì bỏ qua bản giao lặp. Nếu EXPIRED/CANCELLED hoặc quá deadline, không chuyển PAID, không giành lại ghế. Ghi inbox, audit và command `RefundLatePayment` vào outbox trong cùng TX. Chỉ chuyển lệnh cho PAY sau commit.
4. **Chỉ với chuyển đổi thất bại do hết hạn hoặc hủy**, PAY tạo refund LATE_PAYMENT tự duyệt theo paymentId (BR-PAY-010), không áp dụng ngưỡng, ghi outbox `payment.refund.requested`, `payment.refund.approved`. Không có item vé phải thu hồi. Không phục hồi voucher qua refund, BKG và PRC nhả lượt giữ theo sự kiện hết hạn hoặc hủy đơn.
5. **Xử lý refund** `APPROVED → PROCESSING → SUCCEEDED` về phương thức gốc (BR-PAY-014), bút toán đảo (INV-003), `payment.refund.succeeded`; lỗi → retry tối đa 5 lần (BR-PAY-025).
6. **Thông báo khách** qua Notification Center (FEAT-OPS-027): "Đơn đã hết hạn giữ ghế, khoản thanh toán X VND được hoàn"; SCR-BKG-003 hiển thị đơn `EXPIRED`, SCR-PAY-019 hiển thị tiến độ hoàn tiền (FEAT-PAY-021).
7. **Theo dõi bất thường:** tỷ lệ thanh toán muộn vượt ngưỡng trong cửa sổ ngắn (dấu hiệu provider chậm) → cảnh báo Operator (MOD-14); Operator mở incident ở MOD-12 để xử lý theo lô và cân nhắc tạm dừng bán (Phase 4).

## 3. Sơ đồ tuần tự

```mermaid
sequenceDiagram
    autonumber
    participant PSP as SimulatedProvider
    participant PAY as MOD-08 PAY
    participant OB as Outbox relay
    participant BKG as MOD-04 BKG
    participant NTF as MOD-14 Notification
    actor C as Customer
    actor OP as Operator
    Note over BKG: Deadline expires_at + 120s đã qua, hold EXPIRED, đơn EXPIRED, ghế AVAILABLE
    PSP->>PAY: Callback SUCCEEDED muộn
    PAY->>PAY: TX payment SUCCEEDED, entry Nợ clearing Có escrow, outbox
    OB->>BKG: payment.payment.succeeded
    BKG->>BKG: Đơn EXPIRED nên không chuyển PAID, ghế không đổi
    BKG->>OB: TX ghi RefundLatePayment cùng inbox, commit
    OB-->>PAY: RefundLatePayment theo paymentId, PAY dedupe
    PAY->>PAY: refund LATE_PAYMENT REQUESTED sang APPROVED tự động
    PAY->>OB: payment.refund.requested, payment.refund.approved
    PAY->>PSP: refund providerRef, khóa idempotent refundId
    alt Hoàn thành công
        PSP-->>PAY: SUCCEEDED
        PAY->>PAY: refund SUCCEEDED, bút toán đảo
        PAY->>OB: payment.refund.succeeded
        OB->>NTF: payment.refund.succeeded
        NTF-->>C: Thông báo đơn hết hạn, tiền đã hoàn
    else Hoàn thất bại sau 5 lần
        PAY->>OB: payment.refund.failed
        OB->>NTF: Cảnh báo
        NTF-->>OP: Refund LATE_PAYMENT thất bại, chuyển Accountant
    end
```

## 4. Sơ đồ quyết định

```mermaid
flowchart TD
    A["Khoản thu đã xác minh, loại callback lặp"] --> B{"Đơn PENDING_PAYMENT, hold hợp lệ và thu không quá hạn?"}
    B -->|"Có"| B1["Luồng thường WF-GEN-013: đơn PAID, ghế SOLD"]
    B -->|"Không"| C{"Đơn PAID có khoản thu thừa riêng?"}
    C -->|"Có"| D["DUPLICATE_RECORDING và bút toán treo, giữ nguyên khoản thu gốc"]
    C -->|"Không, đơn EXPIRED hoặc CANCELLED"| E["payment SUCCEEDED, BKG từ chối chuyển đổi"]
    D --> DD["Hoàn DUPLICATE_CHARGE theo attempt thừa, giữ vé và voucher"]
    E --> F["Refund LATE_PAYMENT tự động APPROVED"]
    F --> G{"Hoàn tiền thành công?"}
    G -->|"Có"| H["Thông báo khách, đơn giữ nguyên trạng thái kết thúc"]
    G -->|"Lỗi tạm thời"| I{"Còn lượt retry?"}
    I -->|"Có"| F
    I -->|"Không"| J["payment.refund.failed, Accountant xử lý qua đối soát"]
    H --> K{"Tỷ lệ thanh toán muộn vượt ngưỡng?"}
    K -->|"Có"| L["Cảnh báo Operator, mở incident MOD-12"]
    K -->|"Không"| M["Kết thúc"]
```

## 5. Nhánh xử lý

| Nhánh | Điều kiện | Xử lý |
|---|---|---|
| Success (của luồng phục hồi) | Hoàn tiền `SUCCEEDED` | Khách nhận lại toàn bộ tiền gồm phí; không có vé; có thể đặt lại |
| Alternative — kết quả về **trong** grace | Callback trước `payment_deadline_at` | Không thuộc luồng này: chuyển đổi bình thường ([WF-GEN-013](wf13-payment-ticket-issuance.md)) |
| Alternative — khoản thu thừa | Provider xác nhận hai charge khác nhau dù BR-PAY-035 chặn hai payment PENDING | Áp dụng BR-PAY-049. Một payment SUCCEEDED và một refund DUPLICATE_CHARGE theo attempt thừa. Không thay đổi đơn PAID, vé, tồn hoặc voucher. |
| Alternative — đơn bị khách hủy | Đơn `CANCELLED` trong lúc attempt treo | Như đơn `EXPIRED` |
| Failure — mất lượt giao lệnh | Consumer BKG hoặc relay lỗi | Sau 15 phút đối soát ORPHAN_PAYMENT kiểm tra lại BKG. Chỉ tạo refund khi xác nhận thất bại chuyển đổi cuối cùng, dùng cùng khóa. Nếu chưa rõ thì đối soát tiếp, không phát payment.payment.orphaned cho đơn hết hạn. |
| Failure — hết lượt hoàn | Provider lỗi sau 5 lượt | Phát `payment.refund.failed`, chuyển Accountant đối soát. Điều chỉnh bằng bù trừ MOD-20 có duyệt (SOD-06). |
| Cancellation | Không áp dụng: khách không thể hủy hoàn tiền tự động | — |
| Recovery — sự cố provider diện rộng | Nhiều thanh toán muộn trong cùng suất diễn | Operator mở incident (MOD-12, loại "Thanh toán thành công nhưng chưa có vé" theo đặc tả §12.2); hoàn tiền theo lô qua [WF-GEN-024](wf24-bulk-refund.md); cân nhắc tạm dừng bán (`catalog.performance.sales_paused`) |
| Quyết định mở | Giữ lại đúng ghế cũ nếu vẫn `AVAILABLE` thay vì hoàn tiền | Mặc định **không**: đơn `EXPIRED` là trạng thái kết thúc, giữ lại ghế sẽ vượt qua hàng đợi/công bằng; nếu bật ở Phase 4 phải tạo hold và đơn **mới** cho khách, không hồi sinh đơn cũ |

## 6. Thay đổi dữ liệu

| Bảng (module sở hữu) | Thay đổi |
|---|---|
| `payments`, `payment_attempts` (PAY) | `PENDING → SUCCEEDED` (hoặc attempt thành công + bút toán treo khi đã có `SUCCEEDED`) |
| `journal_entries`, `ledger_postings` (PAY) | Entry ghi nhận thu; entry hoàn đảo chiều (INV-003, chỉ INSERT) |
| `refunds` (PAY) | REQUESTED → APPROVED → PROCESSING → SUCCEEDED hoặc FAILED và retry. LATE_PAYMENT unique payment_id. DUPLICATE_CHARGE unique payment_id và surplus_attempt_id, không có refund_items. |
| `orders`, `seat_holds`, `performance_seats` (BKG) | Không đổi. WF14 giữ EXPIRED/CANCELLED và chủ ghế hiện tại. Nhánh thu thừa giữ nguyên PAID và mọi quyền vé đã bán. |
| `notifications`, `notification_deliveries` (OPS) | Thông báo khách |
| `audit_logs`, `domain_events`, `outbox_messages` | Append |

## 7. Domain events

| Event | Publisher | Consumer |
|---|---|---|
| `payment.payment.succeeded` | PAY | BKG (đánh giá chuyển đổi và ghi outbox) |
| `payment.refund.requested`, `payment.refund.approved` | PAY | MOD-20 (timeline), MOD-11 |
| `payment.refund.succeeded` / `payment.refund.failed` | PAY | Notification Center, Accountant (ngoại lệ) |
| `RefundLatePayment` (command) | BKG | PAY, xử lý qua inbox sau commit |
| `recovery.incident.reported` | RCV | Operations Center (khi Operator mở incident theo lô) |

**Hợp đồng command** — BKG tạo messageId, correlationId, paymentId, orderId, lý do và thời điểm quan sát. Relay retry khi lỗi giao hoặc timeout, giữ messageId. PAY khóa payment, xác minh số tiền, người trả và trạng thái từ nguồn sở hữu, ghi inbox và refund cùng TX, retry lỗi tạm. Mất ACK sau commit thì trả kết quả cũ. Hết lượt chuyển đối soát PAY. Không ghi sổ hai lần khi R2 phát lại bằng messageId khác. Xem [WF-PAY-003](../06-modules/08-wallet-payment/workflows.md).

## 8. Điểm idempotency

- Callback provider: dedupe `provider_reference`.
- `RefundLatePayment`: idempotent theo `paymentId` (unique refund `LATE_PAYMENT` theo payment).
- Gọi provider hoàn tiền: khóa idempotent = `refunds.id`; timeout không rõ kết quả → **truy vấn trạng thái trước khi retry** (tránh hoàn hai lần).
- Consumer BKG: idempotent theo `paymentId`; lần giao lại thấy refund đã tồn tại → no-op.

## 9. Xử lý lỗi và bù trừ

| Lỗi | Xử lý |
|---|---|
| Crash giữa ghi nhận thu và tạo refund | Outbox giao lại `payment.payment.succeeded`; đối soát 15 phút là lưới thứ hai |
| Provider hoàn tiền lỗi | Retry backoff 1/2/4/8/16 phút; hết lượt → Accountant đề xuất hoàn về ví qua item đối soát (BR-PAY-026), có duyệt hai người khi tạo `REVERSAL` (BR-PAY-032) |
| Khách khiếu nại "đã trừ tiền nhưng không có vé" | Support case MOD-09 (`support_cases`, FEAT-TKT-022, FEAT-TKT-025, API-TKT-045) → Operator tra timeline MOD-20 theo `paymentId`/`correlationId` ([WF-GEN-029](wf29-transaction-trace-complaint.md)) |

## 10. Invariant và business rule

- **INV-001** — ghế đã trả về `AVAILABLE` (và có thể đã bán cho người khác) không bị giành lại.
- **INV-004** — tối đa một payment `SUCCEEDED`/đơn; **INV-005** — tổng hoàn ≤ tổng đã thu; **INV-003** — bút toán cân bằng.
- Đặc tả §8.5: "Một khoản thanh toán thành công phải được phát hành vé hoặc xử lý bồi hoàn phù hợp" — luồng này là nhánh "bồi hoàn".
- BR-BKG-014, BR-BKG-015, BR-BKG-025, BR-PAY-003, 009, 010, 014, 020, 025, 026.
- OD-PAY-8 còn chờ PO nếu muốn ưu tiên giữ lại ghế. Hành vi hiện hành BR-PAY-010 áp dụng cả khi có MOD-12. Không chuyển đơn EXPIRED/CANCELLED sang PAID hoặc tạo offer qua WF15. Chỉ dùng payment.payment.orphaned cho đơn PAID thiếu vé.

## 11. Liên kết

| Loại | ID |
|---|---|
| Workflow nội bộ | WF-PAY-003, WF-PAY-004, WF-PAY-007, WF-PAY-008, WF-BKG-003, WF-BKG-004, WF-BKG-008, WF-RCV-001 |
| Feature | FEAT-BKG-014 (thanh toán sát hạn), FEAT-BKG-015 (phục hồi giao dịch); FEAT-PAY-002, FEAT-PAY-005, FEAT-PAY-011, FEAT-PAY-013, FEAT-PAY-021; FEAT-RCV-001; FEAT-OPS-027 |
| API | API-PAY-005, 006, 013, 032, 033, 034; API-BKG-010, 017; API-RCV-001 |
| Màn hình | SCR-BKG-003 (chi tiết đơn), SCR-PAY-003 (lịch sử giao dịch), SCR-PAY-019 (tiến độ hoàn tiền), SCR-PAY-015 (thanh toán treo, Operations Center), SCR-PAY-010 (đối soát), SCR-RCV-001 |
| Luồng kề | [WF-GEN-013](wf13-payment-ticket-issuance.md), [WF-GEN-015](wf15-paid-without-ticket.md), [WF-GEN-025](wf25-reconciliation-settlement.md) |

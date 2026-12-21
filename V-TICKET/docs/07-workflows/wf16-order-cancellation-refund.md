# WF-GEN-016 — Hủy đơn và hoàn vé (đặc tả WF16)

> Hai nhánh tách bạch theo BR-BKG-016: **(A) hủy đơn chưa thanh toán** (`PENDING_PAYMENT`) do MOD-04 xử lý; **(B) hoàn vé đơn đã thanh toán** (`PAID`/`PARTIALLY_REFUNDED`) đi qua MOD-08 Refund, MOD-09 thu hồi vé, MOD-04 cập nhật đơn và ghế.
> Phạm vi: hoàn vé **đơn lẻ** theo chính sách sự kiện (lát cắt Phase 2, không có phương án đổi ghế). Hoàn tiền hàng loạt khi hủy/hoãn sự kiện: [WF-GEN-023](wf23-event-postpone-cancel.md), [WF-GEN-024](wf24-bulk-refund.md).
> Trạng thái: **⬜ Not Started (Planned)**. Tiền hoàn về ví/cổng **mô phỏng**.

## 1. Tổng quan

| Mục | Nội dung |
|---|---|
| ID | `WF-GEN-016` (= WF16) |
| Module | MOD-04 BKG (đơn, hold, ghế); MOD-08 PAY (refund, sổ cái, phí); MOD-09 TKT (thu hồi vé); hỗ trợ: MOD-02 EVT (`event_policies`: cho phép hoàn, hạn hoàn, phí hủy, `refund_returns_inventory`), MOD-07 PRC (nhả/đảo voucher), MOD-14 OPS (Notification Center) |
| Actor | ROLE-02 CUSTOMER (hủy đơn, yêu cầu hoàn); ROLE-06 ACCOUNTANT (duyệt refund vượt ngưỡng, xử lý refund lỗi); ROLE-03 ORGANIZER / ROLE-07 OPERATOR (tạo refund thủ công theo `refund.create` có lý do/support case); hệ thống: job xử lý refund |
| Trigger | (A) Customer bấm "Hủy đơn" trên SCR-BKG-003; (B) Customer bấm "Yêu cầu hoàn vé" trên SCR-PAY-004 hoặc từ "Vé của tôi" (FEAT-TKT-017, API-TKT-028), hoặc Organizer/Operator tạo refund thủ công |
| Input | (A) `orderId`; (B) `orderId`, `orderItemIds[]` (một phần hoặc toàn bộ), lý do, header `Idempotency-Key` |
| Điều kiện trước | (A) Đơn `PENDING_PAYMENT`, hold `ACTIVE` (không `PAYMENT_PENDING`). (B) Đơn `PAID`/`PARTIALLY_REFUNDED`; `customer_refund_enabled = true` và trước giờ diễn ≥ `refund.customer_cutoff_hours` (48 h đề xuất, BR-PAY-017); vé của item `ISSUED` (không `CHECKED_IN`, không `LOCKED`), chủ vé hiện tại là người mua (BR-PAY-031); item chưa được hoàn (BR-PAY-018) |
| Kết quả / điều kiện sau | (A) Đơn `CANCELLED`, hold `RELEASED`, ghế `HELD → AVAILABLE`, voucher `RELEASED`. (B) Refund `SUCCEEDED`; vé `REVOKED`; đơn `PARTIALLY_REFUNDED` hoặc `REFUNDED`; ghế `SOLD → AVAILABLE` (`refund_returns_inventory = true`) hoặc `SOLD → BLOCKED` lý do `WITHHELD_AFTER_REFUND`; bút toán đảo cân bằng. Hoặc refund `REJECTED` có lý do, vé giữ `ISSUED` |
| Phase | Phase 2 — Hoàn thiện hệ thống bán vé |

## 2. Các bước chính

### Nhánh A — Hủy đơn chưa thanh toán

1. Customer gọi API-BKG-011. Guard: hold `PAYMENT_PENDING` → `409 BKG_HOLD_PAYMENT_IN_PROGRESS` (đang chờ kết quả thanh toán, không cho hủy); đơn không phải `PENDING_PAYMENT` → `409 BKG_ORDER_NOT_CANCELLABLE`.
2. Một transaction BKG: đơn `PENDING_PAYMENT → CANCELLED`, `order_items` `VOID`, hold `ACTIVE → RELEASED` (`end_reason = USER_RELEASED`), ghế `HELD → AVAILABLE` với điều kiện `hold_id`, PRC `releaseLocks`, outbox `booking.order.cancelled` + `booking.hold.released`.
3. PRC tiêu thụ `booking.order.cancelled` → `voucher_redemptions` `RESERVED → RELEASED`. Broadcaster phát `seat.status_changed`. WRM nhận lại năng lực admit.

### Nhánh B — Hoàn vé đơn đã thanh toán

1. **Yêu cầu hoàn** — khách xem trước điều kiện và phí hủy (API-PAY-045, API-PAY-046, FEAT-PAY-020) rồi gửi API-PAY-008; thủ công: API-PAY-009 (bắt buộc lý do/`supportCaseId`). PAY khóa dòng payment `FOR UPDATE`, kiểm tra INV-005 (Σ refund đang mở + đã hoàn + mới ≤ số đã thu), hỏi MOD-09 trạng thái và chủ của vé từng item.
2. **Tính số tiền:** Σ `order_items.final_amount` của item hoàn − phí nền tảng không hoàn − phí hủy theo chính sách phí hủy của sự kiện (API-PAY-047, FEAT-PAY-020); phí nền tảng **không hoàn** khi lý do `CUSTOMER_REQUEST` (BR-PAY-020); giảm giá đã phân bổ theo item (BR-PRC-029). INSERT `refunds` `REQUESTED` → `payment.refund.requested`. Vé giữ `ISSUED` trong lúc chờ (domain-model §6).
3. **Duyệt:** khách yêu cầu và số tiền ≤ `refund.approval_threshold_vnd` của tổ chức → `APPROVED` ngay; vượt ngưỡng hoặc refund thủ công → `PENDING_APPROVAL` + `approval_request` loại `REFUND` trong engine MOD-01 (BR-PAY-044); Accountant scope Organization duyệt/từ chối qua hộp duyệt MOD-01 (API-ACC-077, liên kết từ SCR-PAY-006); PAY chuyển trạng thái khi nhận `identity.approval.approved`/`identity.approval.rejected` (người tạo không tự duyệt — SOD-01, BR-PAY-016).
4. **APPROVED:** entry Nợ escrow / Có phải trả hoàn tiền, outbox `payment.refund.approved` (kèm `orderItemIds`).
5. **Thu hồi vé (TKT):** tiêu thụ `payment.refund.approved` → vé `ISSUED → REVOKED` (`revoke_reason = REFUND`), outbox `ticket.ticket.revoked` (BR-TKT-019). Vé bị check-in trong khoảng giữa → không đổi, đưa refund vào đối soát.
6. **Chi tiền:** chỉ chuyển APPROVED → PROCESSING khi PAY xác nhận đủ bằng chứng từ TKT theo từng item (xem cổng kiểm tra dưới đây). Gọi provider/ghi ví với khóa `refunds.id` → SUCCEEDED, bút toán đảo và outbox `payment.refund.succeeded`.
7. **Cập nhật đơn và ghế (BKG):** tiêu thụ `payment.refund.succeeded` → đơn `PARTIALLY_REFUNDED`/`REFUNDED`; ghế của item hoàn `SOLD → AVAILABLE` hoặc `SOLD → BLOCKED` (`WITHHELD_AFTER_REFUND`) theo `refund_returns_inventory` (BR-BKG-029); `booking.seat.status_changed` khi sang `BLOCKED`; delta WS. Với zone, chỉ lần đầu chuyển item sang REFUNDED mới giảm sold_qty đúng một đơn vị. Nếu không trả kho thì tăng blocked_qty một đơn vị trong cùng TX, không tăng available. Cập nhật version và phát zone.availability_changed. Sự kiện trùng không thay đổi bộ đếm.
8. **Hậu xử lý:** PRC đảo redemption `COMMITTED → REVERSED` nếu `restore_on_refund` (cờ `restoreVoucher` trong `payment.refund.succeeded`); Notification Center gửi xác nhận hoàn tiền; khách theo dõi tiến độ tại SCR-PAY-019 (FEAT-PAY-021); SCR-TKT-001 chuyển vé sang mục "Vé đã hủy".

> **DM-OPEN-02 đã chốt 21/12/2026 — phương án A; DM-OPEN-01 vẫn chờ PO và PoC.** Không trả ghế khi refund mới APPROVED. Trước khi duyệt, khóa và kiểm lại quyền, chủ, trạng thái vé. Khi nhận lệnh thu hồi, TKT kiểm lại trong cùng TX với chuyển trạng thái, cạnh tranh với check-in. PAY phải thấy bằng chứng thu hồi đúng vé hiện hành của từng item hoặc xác nhận chưa phát và đã chặn phát theo WF15. Vé VOIDED có thể có vé kế nhiệm, không dùng làm bằng chứng. Thiếu xác nhận thì dừng chi, giữ tồn, chuyển Accountant đối soát. Sau SUCCEEDED, BKG kiểm đúng order_item_id và điều kiện trả kho, loại item đã hoàn trước khi cập nhật. R5 bỏ qua item đã duyệt hoàn, không cấp lại. Theo phương án A, khi chi thất bại thì ghế tiếp tục bị giữ ngoài bán đến khi Accountant đối soát xong; không tự mở bán hay kích hoạt lại vé.

## 3. Sơ đồ tuần tự (nhánh B)

```mermaid
sequenceDiagram
    autonumber
    actor C as Customer
    participant PAY as MOD-08 PAY
    participant TKT as MOD-09 TKT
    participant EVT as MOD-02 EVT
    actor AC as Accountant
    participant OB as Outbox relay
    participant BKG as MOD-04 BKG
    participant PRC as MOD-07 PRC
    C->>PAY: POST /orders/orderId/refund-requests, Idempotency-Key, orderItemIds
    PAY->>EVT: Đọc event_policies: cho phép hoàn, cutoff, phí hủy
    PAY->>TKT: Trạng thái và chủ của vé từng item
    TKT-->>PAY: ISSUED, chủ là người mua
    PAY->>PAY: Khóa payment, kiểm tra INV-005, refund REQUESTED
    alt Dưới ngưỡng
        PAY->>PAY: APPROVED tự động
    else Vượt ngưỡng
        PAY-->>AC: PENDING_APPROVAL, approval_request REFUND ở MOD-01
        AC->>PAY: Duyệt qua MOD-01, khác người tạo, identity.approval.approved
    end
    PAY->>OB: payment.refund.approved
    OB->>TKT: Thu hồi vé
    TKT->>TKT: Kiểm tra và thu hồi đúng item, ghi ticket.ticket.revoked
    TKT-->>PAY: Xác nhận sau commit theo item
    break Không đủ bằng chứng
        PAY->>PAY: Dừng chi, chuyển đối soát
    end
    PAY->>PAY: PROCESSING, chi tiền, SUCCEEDED, bút toán đảo
    PAY->>OB: payment.refund.succeeded
    OB->>BKG: Cập nhật đơn và ghế
    BKG->>BKG: Đơn REFUNDED hoặc PARTIALLY_REFUNDED, ghế SOLD sang AVAILABLE hoặc BLOCKED
    OB->>PRC: Đảo voucher nếu restore_on_refund
    PAY-->>C: Thông báo đã hoàn tiền
```

## 4. Sơ đồ quyết định

```mermaid
flowchart TD
    A["Khách muốn hủy hoặc hoàn"] --> B{"Trạng thái đơn"}
    B -->|"PENDING_PAYMENT"| C{"Hold đang PAYMENT_PENDING?"}
    C -->|"Có"| C1["409 BKG_HOLD_PAYMENT_IN_PROGRESS, chờ kết quả"]
    C -->|"Không"| C2["Nhánh A: đơn CANCELLED, hold RELEASED, ghế AVAILABLE"]
    B -->|"EXPIRED hoặc CANCELLED"| D1["Không còn gì để hủy"]
    B -->|"PAID hoặc PARTIALLY_REFUNDED"| E{"Sự kiện cho phép hoàn và còn trước cutoff?"}
    E -->|"Không"| E1["422 PAY_REFUND_WINDOW_CLOSED"]
    E -->|"Có"| F{"Vé của item"}
    F -->|"CHECKED_IN"| F1["422 PAY_TICKET_ALREADY_USED"]
    F -->|"LOCKED do bán lại hoặc tặng"| F2["Từ chối, hủy niêm yết hoặc lời tặng trước"]
    F -->|"Đã chuyển cho người khác"| F3["422 PAY_TICKET_TRANSFERRED"]
    F -->|"ISSUED, chủ là người mua"| G{"Số tiền vượt ngưỡng duyệt?"}
    G -->|"Không"| H["APPROVED tự động"]
    V -->|Không| W["Chặn chi, đối soát"]
    V -->|Có| J["Chi theo refundId"]
    G -->|"Có"| I{"Accountant quyết định"}
    I -->|"Từ chối"| I1["REJECTED, vé giữ ISSUED"]
    I -->|"Duyệt"| H
    H --> V{"Đủ bằng chứng thu hồi?"}
    J --> K{"Chi tiền thành công?"}
    K -->|"Có"| L{"refund_returns_inventory?"}
    L -->|"true"| L1["Ghế SOLD sang AVAILABLE"]
    L -->|"false"| L2["Ghế SOLD sang BLOCKED WITHHELD_AFTER_REFUND"]
    K -->|"Lỗi"| M["Retry tối đa 5 lần, hết lượt chuyển Accountant"]
```

## 5. Nhánh xử lý

| Nhánh | Điều kiện | Xử lý |
|---|---|---|
| Success A | Hủy khi hold ACTIVE | Đơn CANCELLED, trả ghế và nhả voucher như bước A2–A3 |
| Success B | Đủ điều kiện, duyệt, chi tiền thành công | Như bước B1–B8 |
| Alternative — hoàn một phần | Chọn một số item | Mỗi item hoàn tối đa 1 lần; đơn `PARTIALLY_REFUNDED`; vé các item còn lại giữ `ISSUED` |
| Alternative — refund thủ công | Organizer/Operator ngoài chính sách (ví dụ khiếu nại có `supportCaseId`) | Luôn `PENDING_APPROVAL`; SOD-01 |
| Alternative — vé đang niêm yết bán lại | Vé `LOCKED` (`RESALE`) | Khách hủy listing trước ([WF-GEN-017](wf17-ticket-transfer.md)); listing `RESERVED` (đang có người mua thanh toán) → không hủy được tới khi giao dịch kết thúc |
| Failure — ngoài hạn / vé đã dùng / đã chuyển | Guard bước B1 | Từ chối ngay, không tạo `refunds` |
| Failure — race với check-in | Vé CHECKED_IN trước thu hồi | Không thu hồi, không chi. Nếu còn chờ duyệt thì từ chối. Nếu đã APPROVED thì chuyển đối soát, xử lý khoản phải trả bằng entry bù có duyệt. Không tự chuyển APPROVED → REJECTED. |
| Failure — chi tiền lỗi | Provider lỗi | Retry 1/2/4/8/16 phút (BR-PAY-025); timeout không rõ → truy vấn trạng thái trước khi retry; hết lượt → `payment.refund.failed`, Accountant xử lý |
| Cancellation | Khách rút yêu cầu khi `PENDING_APPROVAL` | Refund `REJECTED` lý do "khách rút", vé không đổi |
| Expiry | `approval_request` chưa được quyết định tới hạn | Nhắc việc + chuyển cấp theo policy MOD-01; request `EXPIRED` → refund không được duyệt (không tự duyệt tiền khi quá hạn), khách được thông báo và có thể gửi lại |
| Recovery | Consumer BKG/TKT lỗi sau `APPROVED`/`SUCCEEDED` | Outbox giao lại; đối soát PAY so khớp refund `SUCCEEDED` ↔ đơn/vé ([WF-GEN-025](wf25-reconciliation-settlement.md)) |

## 6. Thay đổi dữ liệu

| Nhánh / bước | Bảng (module sở hữu) | Chuyển trạng thái |
|---|---|---|
| A2 | `orders`, `order_items` (BKG) | `PENDING_PAYMENT → CANCELLED`; item `VOID` |
| A2 | `seat_holds`, `seat_hold_items`, `performance_seats` (BKG) | Hold `ACTIVE → RELEASED`; ghế `HELD → AVAILABLE` |
| A2–A3 | `price_locks`, `voucher_redemptions` (PRC) | Lock `RELEASED`; redemption `RESERVED → RELEASED` |
| B3 | `approval_requests`, `approval_steps` (ACC) | Yêu cầu `REFUND` `PENDING → APPROVED/REJECTED/EXPIRED` (chỉ khi vượt ngưỡng/thủ công) |
| B1–B6 | `refunds`, `refund_items` (PAY) | `REQUESTED → (PENDING_APPROVAL) → APPROVED → PROCESSING → SUCCEEDED`; nhánh lỗi `PROCESSING → FAILED → PROCESSING`; từ chối `PENDING_APPROVAL → REJECTED` |
| B4, B6 | `journal_entries`, `ledger_postings`, `wallets` (PAY) | Bút toán đảo, chỉ INSERT (INV-003); cộng ví khi hoàn về ví |
| B5 | `tickets` (TKT) | `ISSUED → REVOKED`, `revoke_reason = REFUND` |
| B7 | `orders` (BKG) | `PAID → PARTIALLY_REFUNDED → REFUNDED` hoặc `PAID → REFUNDED` |
| B7 | `performance_seats` (BKG) | `SOLD → AVAILABLE` (`order_item_id = NULL`) hoặc `SOLD → BLOCKED` (`block_reason = WITHHELD_AFTER_REFUND`) |
| B7 | `zone_inventories` (BKG) | Mỗi item đứng đã xác minh, sold_qty −1 duy nhất một lần, blocked_qty +1 khi giữ lại, không đổi held_qty hay reserved_qty. |
| B8 | `voucher_redemptions` (PRC) | `COMMITTED → REVERSED` (chỉ khi `restore_on_refund`) |
| Mọi bước | `idempotency_records`, `outbox_messages`, `domain_events`, `audit_logs` | Append; audit cho duyệt/từ chối/thủ công |

## 7. Domain events

| Event | Publisher | Consumer |
|---|---|---|
| `booking.order.cancelled`, `booking.hold.released` | BKG | PRC, WRM, WS broadcaster, PAY (hủy payment `PENDING` nếu có) |
| `payment.refund.requested` | PAY | Finance Portal (hàng chờ duyệt), MOD-20 |
| `identity.approval.requested`, `identity.approval.approved` / `identity.approval.rejected` | ACC | PAY (refund vượt ngưỡng/thủ công) |
| `payment.refund.approved` | PAY | TKT (thu hồi vé) |
| `ticket.ticket.revoked` | TKT | Notification Center, MOD-10 (hủy listing nếu còn), MOD-20 |
| `payment.refund.succeeded` / `payment.refund.failed` | PAY | BKG (đơn, ghế), PRC (đảo voucher), Notification Center |
| `booking.seat.status_changed` | BKG | WS broadcaster, MOD-17 FRG (phân mảnh khi ghế trả lại) |

## 8. Điểm idempotency

| Điểm | Cơ chế |
|---|---|
| Hủy đơn (A) | Guard trạng thái; hủy lặp trả trạng thái hiện tại |
| Tạo refund | `Idempotency-Key` (BR-PAY-006); `409 PAY_REFUND_ALREADY_OPEN` khi item đã có refund mở; `PAY_ITEM_ALREADY_REFUNDED` |
| Thu hồi vé | REVOKED đúng vé và item thì dùng lại bằng chứng. VOIDED phải truy vé kế nhiệm trước quyết định. |
| Chi tiền | Khóa idempotent `refunds.id` gửi provider |
| Consumer BKG | Đơn/ghế chuyển có điều kiện theo trạng thái hiện tại; inbox `processed_events` |

## 9. Xử lý lỗi và bù trừ

- Refund chỉ hoàn **qua giao dịch bù trừ** (bút toán đảo), không sửa bút toán gốc (đặc tả §8.5, BR-PAY-002).
- Lỗi giữa `APPROVED` (vé đã `REVOKED`) và `SUCCEEDED`: tiền chưa về nhưng vé đã vô hiệu — khách thấy trạng thái "Đang hoàn tiền"; job retry đảm bảo tiến tới `SUCCEEDED` hoặc chuyển Accountant. Không mở khóa lại vé đã `REVOKED` (trạng thái kết thúc).
- Refund `REJECTED` sau khi khách thấy "đang xử lý": thông báo lý do; vé giữ `ISSUED`, không có thay đổi tồn kho.

## 10. Invariant và business rule

- **INV-005** tổng hoàn ≤ tổng đã thu (khóa dòng payment); **INV-003** sổ cái cân bằng; **INV-002** ghế chỉ rời `SOLD` khi vé không còn hợp lệ; **INV-001** ghế trả về `AVAILABLE` mới được giữ lại; **INV-004** không đổi.
- BR-BKG-016, 026, 029; BR-PAY-004, 014, 015, 016, 017, 018, 020, 025, 031, 044; BR-TKT-015, 019; BR-PRC-029. SoD: SOD-01, SOD-05 (Staff không hoàn tiền).

## 11. Liên kết

| Loại | ID |
|---|---|
| Workflow nội bộ | WF-BKG-007, WF-PAY-004, WF-PAY-008, WF-TKT-005, WF-PRC-004 |
| Feature | FEAT-BKG-008 (hủy đơn); FEAT-PAY-005, FEAT-PAY-006 (hoàn toàn phần/một phần), FEAT-PAY-010, FEAT-PAY-020 (điều kiện hoàn, phí hủy), FEAT-PAY-021 (tiến độ hoàn); FEAT-TKT-008 (thu hồi vé), FEAT-TKT-017 (yêu cầu hoàn từ Vé của tôi); FEAT-EVT-009 (chính sách hoàn tiền); FEAT-ACC-028 (engine phê duyệt) |
| API | API-BKG-011; API-PAY-008, 009, 012, 013, 034, 045, 046, 047; API-ACC-077 (quyết định duyệt; thay API-PAY-010/011 đã Deprecated); API-TKT-028; API-TKT-008 (thu hồi thủ công — không dùng cho hoàn tiền) |
| Màn hình | SCR-BKG-003, SCR-BKG-004, SCR-PAY-004 (yêu cầu hoàn), SCR-PAY-005, SCR-PAY-006 (Finance Portal), SCR-PAY-019 (tiến độ hoàn), SCR-PAY-026 (phí hủy), SCR-TKT-001, SCR-EVT-007 (chính sách) |
| Permission | PERM-BKG-005 `booking.cancel.own`, PERM-PAY-008 `refund.request.own`, PERM-PAY-009 `refund.create`, PERM-PAY-010 `refund.approve`, PERM-PAY-011 `refund.read.own` |

# WF-GEN-015 — Thanh toán thành công nhưng chưa có vé (đặc tả WF15)

> A. Đơn `PAID` còn thiếu vé sau bước phát hành bất đồng bộ, kể cả đơn miễn phí. B. Payment `SUCCEEDED` nhưng BKG chưa ghi nhận đơn `PAID`. Phải kiểm tra trạng thái thực trước khi phát lại. Vé trùng luôn vi phạm INV-002.
> Đặc tả §8.5: "Một khoản thanh toán thành công phải được phát hành vé hoặc xử lý bồi hoàn phù hợp". Ví dụ dòng thời gian lấy từ đặc tả §IV M20.
> Trạng thái: **⬜ Not Started (Planned)**.

## 1. Tổng quan

| Mục | Nội dung |
|---|---|
| ID | `WF-GEN-015` (= WF15) |
| Module | MOD-08 PAY (đối soát, `payment.payment.orphaned`, hoàn tiền); MOD-09 TKT (phát hành vé, Customer Support); MOD-12 RCV (incident "thanh toán thành công nhưng chưa có vé", phương án ghế thay thế); MOD-20 TTM (timeline, tái dựng trạng thái, giao dịch bù trừ); hỗ trợ: MOD-04 BKG (reconciler), MOD-14 OPS (cảnh báo, dead-letter) |
| Actor | Hệ thống: consumer TKT, reconciler BKG (60 s), đối soát PAY; ROLE-07 OPERATOR (điều tra, xử lý); ROLE-06 ACCOUNTANT (duyệt bù trừ tài chính); ROLE-02 CUSTOMER (khiếu nại, nhận vé/hoàn tiền); ROLE-05 STAFF (tiếp nhận khiếu nại tại sự kiện được phân công) |
| Trigger | (1) Consumer TKT đưa `booking.order.paid` vào dead-letter; (2) reconciler BKG R5: ghế `SOLD` > 10 phút chưa có vé; (3) job `orphan-detector` của PAY (FEAT-PAY-018): đơn `PAID` quá `payment.orphan_detect_minutes` (10 phút, đề xuất) còn item thiếu vé → payment `orphan_status = DETECTED`, `payment.payment.orphaned`; (4) khách mở support case "đã thanh toán nhưng không nhận được vé" (FEAT-TKT-025) |
| Input | `orderId` / `paymentId` / `correlationId`; với khiếu nại: mã đơn hoặc email khách |
| Điều kiện trước | Đơn có payment `SUCCEEDED` (INV-004) hoặc đơn 0 đồng do BKG xác nhận (chỉ dạng A, xem nhánh riêng bên dưới); dạng A: đơn `PAID`, hold `CONVERTED`, ghế `SOLD`, không có vé `ISSUED`/`LOCKED`/`CHECKED_IN` cho `order_item` |
| Kết quả / điều kiện sau | Đơn 0 đồng theo nhánh riêng. Với đơn có thu tiền, hoặc (1) vé `ISSUED` cho mọi item (INV-002 khôi phục); hoặc (2) khách nhận ghế thay thế có chấp nhận (INV-011) và vé mới; hoặc (3) hoàn tiền toàn bộ, ghế được giải phóng theo chính sách. Có RCA ghi trong MOD-20 và support case đóng |
| Phase | Phase 2: phát hiện + phát lại tự động (BKG reconciler, PAY `orphan-detector`, TKT retry) và hoàn tiền tự động `TICKET_NOT_ISSUED` (FEAT-PAY-018). Phase 4: incident `PAID_NO_TICKET` tự động ở MOD-12 (FEAT-RCV-027). Phase 5: hồ sơ điều tra/replay/bù trừ MOD-20. Bảng `domain_events` + outbox + `audit_logs` có từ Phase 1 để dữ liệu điều tra tồn tại ngay từ đầu ([spec-v2-mapping.md §2](../04-requirements/spec-v2-mapping.md)) |

## Nhánh A cho đơn 0 đồng

Áp dụng cho vé mời, vé miễn phí và đơn giảm 100% theo [WF13](wf13-payment-ticket-issuance.md). Bỏ qua mọi bước PAY và hoàn tiền bên dưới.

1. BKG xác nhận `total_amount = 0`, đơn `PAID` hợp lệ theo BR-BKG-040/041, kiểm tra chủ sở hữu ghế, item và vé hiện tại. Không suy ra đơn miễn phí chỉ vì thiếu payment. Nếu dữ liệu mâu thuẫn, mở bất thường và dừng.
2. Khi sự kiện vào dead-letter hoặc R5 phát hiện sau ngưỡng 10 phút theo [thiết kế BKG](../06-modules/04-booking-engine/technical-design.md), phát lại qua outbox. TKT kiểm tra inbox và item trong transaction, không phát thêm vé cho item đã có vé hợp lệ. Không hồi sinh vé bị thu hồi.
3. Khi đủ vé, đối soát từng item, đóng bất thường và thông báo. Nếu vượt ngưỡng R5 (quá 3 lần), giữ ghế gắn đơn, mở một bất thường cho Operator theo WF-BKG-014, ghi audit và báo khách đang xử lý. Trạng thái này chưa phải phục hồi thành công.
4. Trước khi thao tác thủ công, đọc lại vé để tránh đua với worker. Chỉ đóng khi đầy đủ bằng chứng. Không tạo payment, refund hoặc bút toán đảo. **Còn mở** — chính sách hủy quyền nhận vé, trả ghế hoặc khôi phục voucher cần được duyệt riêng. Không tự động thực hiện các hành động đó.

```mermaid
sequenceDiagram
    participant B as Booking
    participant T as Ticketing
    participant O as Operator
    B->>T: Phát lại booking.order.paid qua outbox
    T->>T: Kiểm tra inbox và từng item
    alt Đã đủ vé
        B->>B: Đối soát và đóng bất thường
    else Vượt ngưỡng R5
        B->>O: Một bất thường cho đơn, giữ ghế
        O->>B: Đọc lại trạng thái trước khi xử lý
    end
```

## 2. Ví dụ dòng thời gian (đặc tả §IV M20) ánh xạ sang dữ liệu V-TICKET

| Thời gian | Hoạt động (đặc tả) | Kết quả | Dữ liệu / event tương ứng |
|---|---|---|---|
| 20:00:01 | Chọn ghế A12 | Thành công | Đọc snapshot API-BKG-001 (không ghi) |
| 20:00:02 | Giữ ghế | Thành công | `seat_holds` `ACTIVE`; A12 `AVAILABLE → HELD`; `booking.hold.created` |
| 20:01:15 | Tạo đơn hàng | Thành công | `orders` `PENDING_PAYMENT`; `booking.order.created` |
| 20:02:30 | Thanh toán | Thành công | Hold `PAYMENT_PENDING`, A12 `HELD → PAYMENT_PENDING`; `booking.hold.payment_started`; payment `PENDING` |
| 20:02:31 | Nhận webhook | Thành công | Callback API-PAY-006; payment `SUCCEEDED`; `payment.payment.succeeded` → BKG: đơn `PAID`, A12 `PAYMENT_PENDING → SOLD`; `booking.order.paid` |
| 20:02:32 | Phát hành vé | **Thất bại** | Consumer TKT lỗi; không có `ticket.ticket.issued`; inbox chưa ghi event id |
| 20:02:35 | Worker thử lại | **Thất bại** | Relay giao lại (backoff); lỗi lặp → dead-letter |
| 20:03:00 | Cảnh báo vận hành | Thành công | Cảnh báo MOD-14 tới Operations Center kèm `orderId`, `correlationId` |

Mọi bước trên chung một `correlation_id` trong `domain_events`, nên Operator truy được cả chuỗi bằng API-TTM-002 (tìm theo `orderId`/`paymentId`/`correlationId`).

## 3. Các bước chính

1. **Phát hiện** (một trong bốn trigger). Cảnh báo dead-letter hoặc reconciler tạo bản ghi anomaly (`order_anomalies`, API-BKG-017, FEAT-BKG-028); job `orphan-detector` của PAY (mỗi 60 s) đánh dấu payment `DETECTED` và phát `payment.payment.orphaned` (BR-PAY-036).
2. **Tự phục hồi lần 1 (Phase 2).** TKT tiêu thụ `payment.payment.orphaned` và thử phát hành lại; reconciler BKG R5 phát lại `booking.order.paid` qua outbox cho đơn đó ([WF-BKG-008](../06-modules/04-booking-engine/workflows.md)); Operator có thể chọn `RETRY_ISSUANCE` hoặc `REFUND` sớm tại SCR-PAY-015 (API-PAY-061, API-PAY-062); dạng B: R1 chuyển đổi nếu hold còn hiệu lực, ngược lại đi [WF-GEN-014](wf14-late-payment-after-hold-expiry.md). Phát lại an toàn vì consumer TKT idempotent (inbox + unique `order_item_id`).
3. **Phát lại thành công** → vé `ISSUED`, `ticket.ticket.issued`, thông báo khách; PAY ghi `orphan_status = RESOLVED_TICKETED`. Kết thúc.
4. **Phát lại vẫn lỗi** (lỗi xác định, ví dụ vi phạm unique vé–ghế vì ghế đã có vé hợp lệ khác, dữ liệu item hỏng) → **không tự sửa**. Từ Phase 4, MOD-12 tiêu thụ `payment.payment.orphaned` và tự tạo/gộp incident `PAID_NO_TICKET` theo suất diễn (FEAT-RCV-027, BR-RCV-036; [WF-RCV-010](../06-modules/12-adaptive-recovery/workflows.md)) → `recovery.incident.reported`; Operator chỉ xử lý ngoại lệ. Operator xử lý tại SCR-PAY-015. Mọi phase áp dụng cùng quy tắc, khi đến `payment.orphan_resolution_minutes` (60 phút, đề xuất) mà chưa có vé → PAY tự hoàn tiền `TICKET_NOT_ISSUED` cho item thiếu (tự duyệt, hoàn cả phí) → `RESOLVED_COMPENSATED`. Trong lúc chờ: escrow suất diễn của khoản tiền không được settlement.
5. **Điều tra (MOD-20, Phase 5)** [WF-TTM-006](../06-modules/20-transaction-time-machine/workflows.md): mở hồ sơ điều tra `investigations` (API-TTM-028, nguồn `payment.payment.orphaned`/support case/incident); timeline theo `correlationId` (API-TTM-001/002), phân tích bước lỗi (API-TTM-031), ngữ cảnh/tái dựng trạng thái ghế A12 và đơn tại 20:02:31–20:02:35 (API-TTM-025, API-TTM-005), so sánh với hiện tại (API-TTM-006), xem trace (API-TTM-011), phạm vi ảnh hưởng (API-TTM-032); mô phỏng lại trong sandbox nếu cần ([WF-TTM-008](../06-modules/20-transaction-time-machine/workflows.md)) — **cô lập**, không phát sinh thanh toán/hoàn tiền/vé thật (INV-012). Ghi RCA (API-TTM-033) và kết luận (API-TTM-034) → `ttm.investigation.completed`.
6. **Chọn phương án xử lý** theo RCA:
   - **(a) Sửa nguyên nhân và phát lại** (lỗi hạ tầng/cấu hình đã khắc phục): phát lại `booking.order.paid` → vé `ISSUED`.
   - **(b) Ghế thay thế** (ghế gốc thực sự đã có vé của người khác — dấu hiệu vi phạm INV-001 cần xử lý như sự cố nghiêm trọng; BR-RCV-036 nhánh 3): MOD-12 lập phương án, giữ ghế mới bằng hold `RECOVERY` (ghế `AVAILABLE → RECOVERY_HOLD`), gửi offer; khách chấp nhận → hold `ACTIVE → CONVERTED`, ghế `RECOVERY_HOLD → SOLD` gắn vào đơn gốc, TKT phát hành vé ghế mới (INV-011: chỉ khi có chấp nhận).
   - **(c) Hoàn đủ phần của item thiếu** (khách từ chối, offer hết hạn — mặc định `REFUND` — hoặc không có ghế phù hợp): Phase 2/4 qua refund `TICKET_NOT_ISSUED` của PAY (FEAT-PAY-018) hoặc nhánh hoàn tiền của MOD-12 (FEAT-RCV-017); Phase 5 khi cần điều chỉnh ngoài các nhánh chuẩn: đề xuất giao dịch bù trừ MOD-20 (API-TTM-013, 014) → `ttm.compensation.proposed` → duyệt qua engine MOD-01 (`approval_requests`, `subject_type = TTM_COMPENSATION`, API-ACC-077; BR-TTM-028, SOD-06: người tạo không tự duyệt) → thực thi (API-TTM-016) qua PAY (API-PAY-052): refund `APPROVED → SUCCEEDED` (phí nền tảng được hoàn theo lý do sự cố), đơn `PARTIALLY_REFUNDED` hoặc `REFUNDED` theo số item, ghế `SOLD → AVAILABLE` hoặc `BLOCKED` (`WITHHELD_AFTER_REFUND`) theo `refund_returns_inventory`.
7. **Đóng vòng:** MOD-09 cập nhật support case (`support.case.resolved`) khi nhận `ttm.investigation.completed`/kết quả incident; đóng incident (`recovery.incident.closed`); PAY chuyển `orphan_status` sang `RESOLVED_TICKETED`/`RESOLVED_COMPENSATED` (`payment.payment.orphan_resolved`, nội bộ MOD-08).

## 4. Sơ đồ tuần tự

```mermaid
sequenceDiagram
    autonumber
    participant BKG as MOD-04 BKG
    participant OB as Outbox relay
    participant TKT as MOD-09 TKT
    participant OPS as MOD-14 Alerting
    participant PAY as MOD-08 PAY
    actor OP as Operator
    participant RCV as MOD-12 RCV
    participant TTM as MOD-20 TTM
    actor AC as Accountant
    actor C as Customer
    BKG->>OB: 20:02:31 booking.order.paid
    OB->>TKT: Giao event
    TKT-->>OB: 20:02:32 lỗi, không ack
    OB->>TKT: 20:02:35 retry
    TKT-->>OB: Lỗi, chuyển dead-letter
    OB->>OPS: Dead-letter booking.order.paid
    OPS-->>OP: 20:03:00 cảnh báo kèm orderId, correlationId
    C->>TKT: Mở support case: đã trả tiền chưa có vé
    TKT->>OB: support.case.created
    BKG->>BKG: Reconciler R5 phát lại booking.order.paid
    alt Phát lại thành công
        OB->>TKT: booking.order.paid
        TKT->>TKT: INSERT tickets ISSUED
        TKT-->>C: Vé đã sẵn sàng
    else Vẫn lỗi
        PAY->>PAY: Phát payment.payment.orphaned khi PAID thiếu vé đến mốc phát hiện
        OB->>RCV: payment.payment.orphaned, incident PAID_NO_TICKET
        OP->>TTM: Timeline, tái dựng trạng thái, trace
        TTM-->>OP: RCA, ttm.investigation.completed
        alt Phương án hoàn tiền
            OP->>TTM: Đề xuất bù trừ, ttm.compensation.proposed
            AC->>TTM: Duyệt qua MOD-01 TTM_COMPENSATION, người duyệt khác người tạo
            TTM->>PAY: Lệnh hoàn tiền, Idempotency-Key theo compensationId
            PAY->>OB: payment.refund.approved, payment.refund.succeeded
            OB->>BKG: Đơn REFUNDED, ghế giải phóng theo chính sách
        else Phương án ghế thay thế
            RCV->>BKG: Hold RECOVERY, ghế mới RECOVERY_HOLD
            RCV-->>C: recovery.offer.sent
            C->>RCV: Chấp nhận
            RCV->>BKG: Hold CONVERTED, ghế mới SOLD gắn đơn gốc
            BKG->>OB: booking.order.paid với eventId mới cho item thay thế mới
            OB->>TKT: Phát hành vé ghế mới
        end
        OP->>RCV: Đóng incident
        TKT->>OB: support.case.resolved
    end
```

## 5. Sơ đồ quyết định

```mermaid
flowchart TD
    A["Phát hiện: dead-letter, R5, đối soát PAY hoặc khiếu nại"] --> B{"Đơn đã PAID?"}
    B -->|"Chưa, dạng B"| C{"Hold còn hiệu lực?"}
    C -->|"Có"| C1["R1: chuyển đổi, đơn PAID, ghế SOLD"]
    C -->|"Không"| C2["WF-GEN-014: hoàn tiền thanh toán muộn"]
    C1 --> D
    B -->|"Rồi, dạng A"| D["Phát lại booking.order.paid"]
    D --> E{"TKT phát hành được vé?"}
    E -->|"Có"| E1["Vé ISSUED, thông báo khách, đóng case"]
    E -->|"Không"| F["Mở incident MOD-12, giữ escrow, điều tra MOD-20"]
    F --> G{"RCA: nguyên nhân?"}
    G -->|"Lỗi hạ tầng đã sửa"| D
    G -->|"Ghế gốc đã có vé hợp lệ khác"| H["Cảnh báo nghiêm trọng INV-001, không tự sửa"]
    H --> I{"Có ghế thay thế phù hợp và khách đồng ý?"}
    I -->|"Có"| J["Hold RECOVERY, ghế mới SOLD, vé mới"]
    I -->|"Không"| K["Bù trừ MOD-20: hoàn tiền toàn bộ"]
    G -->|"Dữ liệu đơn hỏng"| K
    J --> L["Đóng incident, đóng support case"]
    K --> L
```

## 6. Nhánh xử lý

| Nhánh | Điều kiện | Xử lý |
|---|---|---|
| Success — tự phục hồi | Lỗi tạm thời (DB timeout, deploy) | Retry relay hoặc reconciler R5 phát lại → vé `ISSUED`; khách có thể không nhận ra sự cố |
| Alternative — phát hiện qua khiếu nại | Khách liên hệ trước khi job chạy | Support case (MOD-09, API-TKT-045) gắn `orderId`; Staff/Operator thấy trạng thái đơn và nút "kiểm tra phát hành" (gọi reconcile API-BKG-018 với `performanceId`, có `reason`) |
| Alternative — dạng B | Payment `SUCCEEDED`, đơn `PENDING_PAYMENT` | R1 chuyển đổi nếu hold còn hiệu lực; ngược lại WF-GEN-014 |
| Failure — vi phạm unique vé–ghế | Ghế đã có vé hợp lệ khác | Cảnh báo P1, **không** tự void vé của người khác; xử lý qua (b) hoặc (c) |
| Failure — bù trừ bị từ chối | Người duyệt từ chối `approval_request` `TTM_COMPENSATION` | Compensation `REJECTED`; Operator điều chỉnh đề xuất, không thực thi tay |
| Alternative — PAY đã tự hoàn trước khi RCV xử lý | Quá `payment.orphan_resolution_minutes` | MOD-12 ghi `NO_ACTION`, không phát hành vé (một payment không vừa có vé vừa được hoàn toàn phần — BR-PAY-036, BR-RCV-036) |
| Cancellation | Khách rút khiếu nại trong khi hệ thống đã tự phát hành vé | Case đóng; không hành động tài chính |
| Expiry — sát giờ diễn | Chưa xử lý xong trước giờ mở cửa | Ưu tiên phương án (a)/(b); nếu không kịp → Staff ghi nhận tại cổng qua support case; quyết định cho vào thủ công là **ngoại lệ có phê duyệt** của MOD-09 (đặc tả §9.3), không tạo vé ngoài luồng |
| Recovery — suất diễn bị hủy trong lúc xử lý | `catalog.performance.cancelled` | Gộp vào hoàn tiền hàng loạt [WF-GEN-024](wf24-bulk-refund.md), đóng incident |

## 7. Thay đổi dữ liệu

| Bảng (module sở hữu) | Thay đổi |
|---|---|
| `outbox_messages`, `processed_events` (Shared Kernel) | Event phát lại; inbox ghi event id khi TKT xử lý thành công |
| `tickets`, `ticket_ownerships` (TKT) | INSERT vé `ISSUED` khi phát lại/phương án (b) |
| `payments` (PAY) | `orphan_status`: `NONE → DETECTED → RESOLVED_TICKETED` / `RESOLVED_COMPENSATED` |
| `support_cases`, `support_messages` (TKT) | Case `OPEN` → đã giải quyết |
| `incidents`, `affected_bookings`, `recovery_plans`, `recovery_offers` (RCV) | Incident theo vòng đời domain-model §3.12; offer `OFFERED → ACCEPTED/DECLINED/EXPIRED` |
| `seat_holds`, `performance_seats`, `orders` (BKG) | (b): hold `RECOVERY` `ACTIVE → CONVERTED`, ghế mới `AVAILABLE → RECOVERY_HOLD → SOLD`; (c): đơn `PAID → REFUNDED`, ghế `SOLD → AVAILABLE` hoặc `SOLD → BLOCKED` (`WITHHELD_AFTER_REFUND`) |
| `refunds`, `journal_entries`, `ledger_postings` (PAY) | (c): refund và bút toán đảo (INV-003) |
| `investigations`, `replay_sessions`, `compensations` (TTM) | Hồ sơ `OPEN → CONCLUDED → CLOSED`; phiên replay/mô phỏng lại (dữ liệu sandbox tách riêng); compensation `DRAFT → PENDING_APPROVAL → APPROVED → EXECUTING → COMPLETED` (`approval_request_id`) |
| `approval_requests`, `approval_steps` (ACC) | Yêu cầu `TTM_COMPENSATION` |
| `audit_logs` | Mọi thao tác Operator/Accountant |

## 8. Domain events

| Event | Publisher | Consumer |
|---|---|---|
| `booking.order.paid` (phát lại) | BKG | TKT |
| `ticket.ticket.issued` | TKT | Notification Center, MOD-20 |
| `payment.payment.orphaned` | PAY | TKT (phát hành lại), MOD-12 (incident `PAID_NO_TICKET`), MOD-20 (hồ sơ điều tra), Operations Center |
| `identity.approval.requested`, `identity.approval.approved` / `identity.approval.rejected` | ACC | TTM (compensation) |
| `support.case.created`, `support.case.resolved` | TKT | Notification Center, MOD-20 |
| `recovery.incident.reported`, `recovery.offer.sent`, `recovery.offer.accepted`, `recovery.incident.closed` | RCV | BKG, TKT, Notification Center |
| `ttm.investigation.completed`, `ttm.compensation.proposed` | TTM | Operations Center, Finance Portal |
| `payment.refund.approved`, `payment.refund.succeeded` | PAY | BKG, TKT |

## 9. Điểm idempotency

- Giao lại `booking.order.paid` cùng eventId chỉ để khôi phục lần xử lý chưa commit. Nếu inbox đã xử lý, không tạo eventId mới để vượt dedupe. Đối chiếu item hiện hành, quyền và vé với TKT. Nếu vẫn thiếu, chuyển Operator xử lý ngoại lệ theo WF15. Chỉ khi phát sinh item thay thế thực sự mới phát eventId mới kèm orderItemId mới và correlationId gốc. Unique theo item và ghế tiếp tục áp dụng.
- Reconcile API-BKG-018: một run tại một thời điểm (`409 BKG_RECONCILIATION_RUNNING`).
- Bù trừ MOD-20 → PAY: `Idempotency-Key` gắn `compensationId` + bước; `expectedVersion` chặn thực thi trên trạng thái đã đổi.

## 10. Xử lý lỗi và bù trừ

| Tình huống | Xử lý |
|---|---|
| INV-002 tạm vi phạm (ghế `SOLD`, chưa có vé) | Chấp nhận trong cửa sổ eventual consistency (DM-OPEN-01); quá 10 phút → anomaly R5; không bao giờ "sửa" bằng cách đổi ghế về `AVAILABLE` khi payment còn `SUCCEEDED` (BR-BKG-025) |
| Lỗi thực thi bù trừ giữa chừng | [WF-TTM-004](../06-modules/20-transaction-time-machine/workflows.md): chạy lại từng bước idempotent; không đảo bước đã hoàn tất |
| Replay vô tình chạm hệ thống thật | Bị chặn bởi thiết kế: replay chạy trên dữ liệu cô lập, adapter PAY/TKT trong sandbox là no-op |

## 11. Invariant và business rule

- **INV-002** (mục tiêu khôi phục), **INV-001** (không cấp ghế đã có vé người khác), **INV-004**, **INV-005**, **INV-003**, **INV-011** (đổi ghế chỉ khi khách chấp nhận), **INV-012** (replay cô lập), **INV-013**.
- BR-BKG-025, BR-BKG-028; BR-PAY-010, BR-PAY-026, BR-PAY-033 (escrow `FROZEN` chặn settlement), BR-PAY-036; BR-RCV-036; BR-TKT-001, BR-TKT-005; BR-TTM-004 (SOD-06), BR-TTM-006, BR-TTM-027, BR-TTM-028.
- **Hạn duy nhất cho đơn có payment** — PAY tính từ `orders.paid_at` và lưu mốc tuyệt đối theo chính sách lúc xác nhận. Đề xuất phát hiện phút 10, RCV báo Operator phút 30, PAY kiểm bồi hoàn tại `paid_at + payment.orphan_resolution_minutes` (60 phút). PO cần chốt các giá trị. Mở incident, giao lại và restart không đặt lại hạn. Tại hoặc sau hạn, khóa theo item và kiểm tra lại nguồn TKT trước khi duyệt hoàn. RCV không tự chi, không kéo dài hạn. Chỉ đóng sau bằng chứng vé hợp lệ hoặc hoàn thành công của từng item.

## 12. Liên kết

| Loại | ID |
|---|---|
| Workflow nội bộ | WF-TKT-001, WF-BKG-008, WF-PAY-007, WF-PAY-008, WF-RCV-001, WF-RCV-003, WF-RCV-010, WF-TTM-001, WF-TTM-003, WF-TTM-004, WF-TTM-006, WF-TTM-008, WF-OPS-004, WF-OPS-005 |
| Feature | FEAT-TKT-001, FEAT-TKT-022, FEAT-TKT-025; FEAT-BKG-015, FEAT-BKG-028; FEAT-PAY-011, FEAT-PAY-013, FEAT-PAY-018; FEAT-RCV-001, FEAT-RCV-016, FEAT-RCV-017, FEAT-RCV-027; FEAT-TTM-001, 002, 004, 006, 007, 010, 014, 016, 017, 018, 019 |
| API | API-BKG-017, 018; API-PAY-026, 027, 032, 033, 052, 061, 062; API-RCV-003, 019, 023; API-TTM-001, 002, 005, 006, 011, 013, 014, 016, 025, 028, 031, 032, 033, 034; API-TKT-045; API-ACC-077 |
| Màn hình | SCR-BKG-008, SCR-PAY-010, SCR-PAY-015, SCR-RCV-003, SCR-RCV-008, SCR-TTM-001, SCR-TTM-002, SCR-TTM-004, SCR-TTM-006, SCR-TTM-007, SCR-TTM-010, SCR-TTM-011, SCR-TKT-011, SCR-TKT-021, SCR-TKT-023 |
| Permission | PERM-BKG-012 `booking.reconcile`, PERM-TTM-002 `transaction.search`, PERM-TTM-012 `compensation.create`, PERM-TTM-013 `compensation.approve`, PERM-TTM-014 `compensation.execute`, PERM-TTM-023 `investigation.manage`, PERM-PAY-007 `payment.recover`, PERM-PAY-035 `payment.orphan.resolve` |
| Luồng kề | [WF-GEN-013](wf13-payment-ticket-issuance.md), [WF-GEN-014](wf14-late-payment-after-hold-expiry.md), [WF-GEN-029](wf29-transaction-trace-complaint.md) |

## Tiêu chí đóng sự cố

- Kiểm thử trước, đúng và sau hạn, cả khi worker dừng rồi chạy lại. Khóa điều phối theo item qua BKG, TKT và PAY cùng Unit of Work khi quyết định phát hoặc bồi hoàn. Kiểm quyền và trạng thái ngay trước commit, rollback lần phát đang dở nếu quyết định hoàn đã commit. Vé hợp lệ đã commit thắng yêu cầu bồi hoàn do thiếu vé. Quyết định hoàn đã commit chặn phát. Không gọi provider trong khóa. Với đơn hai item, một đã có vé, chỉ hoàn item còn thiếu. Đối soát lại trạng thái trước khi gửi thông báo.
- Đơn 0 đồng, có và không có voucher, thử cả vé mời. Sau khi hết lượt tự phục hồi, giữ quyền và chuyển Operator. Nếu vé tới muộn, kiểm đúng chủ và đủ item, đóng một lần, giữ nguyên redemption. Không tạo payment, refund hay bút toán. Nếu vẫn không thể phát, giữ case mở, báo Operator trước giờ diễn và tiếp tục đối soát sau suất.
- **Cần PO quyết định** thẩm quyền, hạn xử lý và quyền lợi khi không thể cấp vé miễn phí. Khuyến nghị giữ quyền đến khi có quyết định được duyệt. Nếu PO cho thu hồi, chỉ sau khi có quy tắc chuyển trạng thái và quyền hợp lệ mới cho phép vô hiệu quyền, trả đúng ghế và phục hồi lượt voucher đủ điều kiện một lần theo redemption. Thử thao tác lặp và vé tới đồng thời. Chưa cho phép tự động hủy quyền.

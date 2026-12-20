# WF-GEN-029 — Truy vết giao dịch và xử lý khiếu nại

> Đặc tả v2: **WF29** ([product-specification-v2.md §VI](../04-requirements/product-specification-v2.md), M20 §20.1–20.4, mục V.2 Customer Support, V.5 Audit). Module theo đặc tả: M12, M20; yêu cầu hỗ trợ thuộc MOD-09 theo [spec-v2-mapping.md §4](../04-requirements/spec-v2-mapping.md).
> Trạng thái: **⬜ Not Started (Planned)**. Replay luôn cô lập — không phát sinh thanh toán, hoàn tiền hay phát hành vé trên môi trường thật.

## 1. Tổng quan

| Mục | Nội dung |
|---|---|
| ID | WF-GEN-029 (spec WF29) |
| Module chính | MOD-20 TTM (tìm kiếm, timeline, tái dựng, hồ sơ điều tra FEAT-TTM-017..019, mô phỏng lại cô lập FEAT-TTM-016, RCA, giao dịch bù trừ, tra cứu audit), MOD-12 RCV (khi lỗi ảnh hưởng nhiều booking → sự cố "Sai lệch dữ liệu đặt vé"/"Thanh toán thành công nhưng chưa có vé") |
| Module liên quan | MOD-09 TKT (Customer Support FEAT-TKT-022..027: `support_cases`; phát hành lại vé), MOD-08 PAY (khiếu nại thanh toán, hoàn tiền), MOD-04 BKG (đơn, ghế), MOD-10 RSL (tranh chấp chuyển nhượng), MOD-16 FAE (khiếu nại hạn chế quyền mua), MOD-01 ACC (engine phê duyệt, loại `TTM_COMPENSATION`), MOD-14 OPS (Notification Center, trace) |
| Actor | ROLE-02 Customer (khiếu nại, đánh giá hỗ trợ); ROLE-05 Staff (tiếp nhận theo sự kiện/cổng được giao, không sửa đơn/hoàn tiền — SOD-05); ROLE-07 Operator (điều tra, đề xuất và thực thi bù trừ); ROLE-06 Accountant (khiếu nại thanh toán, duyệt bù trừ tài chính); ROLE-09 Admin (duyệt bù trừ phi tài chính); ROLE-10 Super Admin |
| Trigger | Khách tạo yêu cầu hỗ trợ (thanh toán, vé, chuyển nhượng); hoặc cảnh báo hệ thống "đã thanh toán nhưng chưa có vé" (`payment.payment.orphaned`, alert của job đối soát) |
| Input | Ít nhất một khóa tra cứu (đặc tả §20.2): User ID, Event ID, Session (performance) ID, Seat ID, Booking (hold) ID, Order ID, Payment ID, Ticket ID, Refund ID, Correlation ID; mô tả, bằng chứng đính kèm |
| Điều kiện trước | `domain_events` và `audit_logs` được ghi append-only từ Phase 1 (INV-013); khóa tìm đủ hẹp (BR-TTM-016) |
| Output | Kết luận điều tra (RCA) có bằng chứng; khách được phản hồi; nếu có lỗi: giao dịch bù trừ đã duyệt và thực thi, hoặc incident MOD-12; yêu cầu hỗ trợ đóng kèm đánh giá |
| Phase | **Phase 5** (MOD-20). Yêu cầu hỗ trợ cơ bản: Phase 2 (MOD-09); event log + audit: Phase 1. Trước Phase 5, điều tra bằng truy vấn `domain_events`/`audit_logs` có kiểm soát và sửa bằng luồng phục hồi của PAY/BKG (WF-PAY-008, WF-BKG-008) |
| Trạng thái | ⬜ Not Started (Planned) |

## 2. Ví dụ "đã thanh toán nhưng không nhận được vé" (diễn giải ví dụ §20.4 của đặc tả, thời gian giả định)

| Thời điểm | Bước | Kết quả | Event tương ứng |
|---|---|---|---|
| 20:00:01 | Chọn ghế A12 | Thành công | — |
| 20:00:02 | Giữ ghế | Thành công | `booking.hold.created` |
| 20:01:15 | Tạo đơn | Thành công | `booking.order.created` |
| 20:02:30 | Thanh toán | Thành công | `payment.payment.succeeded` |
| 20:02:31 | Nhận webhook | Thành công | — (callback provider mô phỏng) |
| 20:02:32 | Phát hành vé | Thất bại | Không có `ticket.ticket.issued` |
| 20:02:35 | Worker thử lại | Thất bại | — |
| 20:03:00 | Cảnh báo vận hành | Thành công | `payment.payment.orphaned` / alert đối soát |

Operator thấy chuỗi dừng ở bước phát hành vé, kiểm tra quyền sở hữu ghế tại thời điểm đó (ghế `SOLD` cho đơn này, không có vé hợp lệ — vi phạm INV-002 tạm thời) và chọn cách phục hồi.

## 3. Các bước

1. **Tiếp nhận** (FEAT-TKT-022, FEAT-TKT-025, WF-TKT-012): khách tạo yêu cầu hỗ trợ tại SCR-TKT-020 (`/me/support/new`, API-TKT-045; Staff tạo hộ tại SCR-TKT-022), chọn loại `PAYMENT_COMPLAINT` / `TICKET_COMPLAINT` / `TRANSFER_COMPLAINT` / khác, gắn 1–5 đối tượng liên quan (orderId, paymentId, ticketId — BR-TKT-040), đính kèm bằng chứng (API-TKT-049) → `support.case.created`.
2. **Phân loại và phân công** (FEAT-TKT-023, FEAT-TKT-026, API-TKT-051/052): Staff tiếp nhận tại hiện trường (chỉ xem, ghi nhận); Operator xử lý tại SCR-TKT-023; khiếu nại thanh toán chuyển Accountant tại SCR-TKT-024. Quá SLA → chuyển cấp (escalation). Khiếu nại về hạn chế quyền mua chuyển sang khiếu nại FAE (WF-FAE-009, [WF-GEN-026](wf26-anomaly-detection.md)).
3. **Mở hồ sơ điều tra và tìm kiếm** (API-TTM-028, SCR-TTM-010/011; API-TTM-002, SCR-TTM-001): khóa đủ hẹp → danh sách aggregate + cờ bất thường; PII che mặc định (BR-TTM-009). Liên kết timeline từ support case chỉ hiện từ Phase 5.
4. **Timeline** (API-TTM-001, SCR-TTM-002): event theo `sequence` toàn cục, kiểm tra liên tục `aggregate_version`; thiếu version → đánh dấu `INCOMPLETE` (BR-TTM-010).
5. **Tái dựng trạng thái** (API-TTM-005, §20.3): trạng thái ghế (8 trạng thái chuẩn, BR-TTM-021), ai giữ ghế, giá tại thời điểm đặt, seat map version và chính sách đang áp dụng tại thời điểm T (ngữ cảnh tại thời điểm — API-TTM-025, BR-TTM-022); so sánh trước/sau một thao tác và giữa các module (API-TTM-006, BR-TTM-030); xem trace kỹ thuật (API-TTM-011).
6. **Xác định bước lỗi và phạm vi** (WF-TTM-006): phân tích bước lỗi theo mẫu luồng (API-TTM-031, BR-TTM-025), phạm vi ảnh hưởng (API-TTM-032, BR-TTM-026). Tùy chọn: replay hoặc mô phỏng lại giao dịch cô lập (API-TTM-007, WF-TTM-002, WF-TTM-008) trong schema sandbox bằng DB role không có quyền ghi vận hành, mọi port ra ngoài bị chặn (BR-TTM-002, BR-TTM-024).
7. **Kết luận** RCA có bằng chứng (API-TTM-033, API-TTM-034, BR-TTM-005, BR-TTM-027) → hồ sơ `CONCLUDED`, `ttm.investigation.completed`; báo cáo điều tra (API-TTM-035).
8. **Xử lý theo kết luận:**
   - Không có lỗi dữ liệu → giải thích cho khách.
   - Lỗi đơn lẻ → giao dịch bù trừ (API-TTM-013, trình duyệt API-TTM-014 → `ttm.compensation.proposed`, quyết định D1) gồm các action trong danh mục: `TICKET_ISSUE`, `TICKET_REISSUE`, `REFUND_ISSUE`, `WALLET_CREDIT`, `PAYMENT_REVERSAL`, `HOLD_RELEASE`, … (BR-TTM-003) → phê duyệt `TTM_COMPENSATION` (§9) → thực thi (API-TTM-016) qua API của module sở hữu, idempotent (BR-TTM-008). Ví dụ trên: `TICKET_ISSUE` (TKT phát hành vé còn thiếu cho `order_item` `PAID` — `ticket.ticket.issued`) hoặc hoàn tiền nếu khách chọn.
   - Lỗi hệ thống ảnh hưởng nhiều khách → Operator tạo incident MOD-12 (`recovery.incident.reported`) loại `PAID_NO_TICKET` (FEAT-RCV-027) hoặc `BOOKING_DATA_MISMATCH` (FEAT-RCV-028, API-RCV-036, BR-RCV-037, WF-RCV-011) với danh sách booking bị ảnh hưởng; xử lý theo [WF-GEN-015](wf15-paid-without-ticket.md) hoặc [WF-GEN-022](wf22-bulk-reallocation.md) (sai lệch ghế).
   - Tranh chấp chuyển nhượng/bán lại → quy trình tranh chấp của MOD-10 ([WF-GEN-017](wf17-ticket-transfer.md)); hoàn tiền tranh chấp duyệt qua `RESALE_DISPUTE_REFUND`.
9. **Phản hồi và đóng** (FEAT-TKT-024, FEAT-TKT-027): trao đổi với khách qua `support_messages` (API-TKT-048); chuyển `RESOLVED` (API-TKT-053, `support.case.resolved`), tự `CLOSED` sau `support.auto_close_days` (BR-TKT-043); khách đánh giá 1–5 (API-TKT-054) hoặc mở lại trong thời hạn.

## 4. Sơ đồ tuần tự

```mermaid
sequenceDiagram
    autonumber
    actor C as Customer
    participant SUP as MOD-09 Support
    actor OP as Operator
    participant TTM as MOD-20 TTM
    participant SB as Sandbox schema
    participant ACC as MOD-01 Approval
    actor AC as Accountant
    participant TKT as MOD-09 TKT
    participant RCV as MOD-12 RCV
    C->>SUP: Khiếu nại đã thanh toán chưa có vé
    SUP-->>OP: support.case.created
    OP->>TTM: Mở hồ sơ điều tra, tìm theo orderId, paymentId
    TTM-->>OP: Timeline theo sequence, cờ bất thường
    OP->>TTM: Tái dựng trạng thái lúc phát hành vé lỗi
    opt Cần xác định bước lỗi
        OP->>TTM: Tạo phiên replay
        TTM->>SB: Replay cô lập
        SB-->>TTM: Bước lỗi
    end
    TTM-->>OP: ttm.investigation.completed
    alt Lỗi đơn lẻ
        OP->>TTM: Đề xuất bù trừ TICKET_ISSUE
        TTM->>ACC: Approval request TTM_COMPENSATION
        TTM-->>AC: ttm.compensation.proposed
        AC->>ACC: API-ACC-077 duyệt, khác người đề xuất
        ACC-->>TTM: identity.approval.approved
        OP->>TTM: Thực thi
        TTM->>TKT: Phát hành vé, Idempotency-Key theo bước
        TKT-->>C: ticket.ticket.issued
    else Ảnh hưởng nhiều khách
        OP->>RCV: Tạo incident
        RCV-->>OP: recovery.incident.reported
    end
    OP->>SUP: Phản hồi, đóng yêu cầu
    SUP-->>C: support.case.resolved
```

## 5. Điểm quyết định

```mermaid
flowchart TD
    A["Yêu cầu hỗ trợ hoặc cảnh báo"] --> B{"Khóa tìm đủ hẹp?"}
    B -- "Không" --> B1["Yêu cầu thêm thông tin"]
    B1 --> A
    B -- "Có" --> C["Timeline, tái dựng trạng thái"]
    C --> D{"Timeline đầy đủ?"}
    D -- "Thiếu version" --> E["Đánh dấu INCOMPLETE, điều tra event mất"]
    D -- "Đủ" --> F{"Có lệch dữ liệu?"}
    E --> F
    F -- "Không" --> G["Giải thích cho khách"]
    F -- "Có" --> H{"Phạm vi"}
    H -- "Một khách" --> I["Đề xuất bù trừ"]
    H -- "Nhiều khách" --> J["Incident MOD-12"]
    H -- "Tranh chấp chuyển nhượng" --> K["Tranh chấp MOD-10"]
    I --> L{"Duyệt, khác người đề xuất?"}
    L -- "Từ chối" --> M["Ghi lý do, đề xuất khác"]
    M --> I
    L -- "Duyệt" --> N["Thực thi qua module sở hữu"]
    N --> O{"Thực thi thành công?"}
    O -- "Không" --> P["Retry cùng khóa hoặc bù trừ mới"]
    O -- "Có" --> Q["Đóng yêu cầu, đánh giá"]
    G --> Q
    J --> Q
    K --> Q
```

## 6. Rẽ nhánh

| Nhánh | Điều kiện | Xử lý |
|---|---|---|
| Success | Lỗi xác định, bù trừ thực thi xong | Đóng yêu cầu |
| Alternative — không lỗi | Dữ liệu nhất quán | Giải thích, đóng |
| Alternative — khách chọn hoàn tiền thay vì nhận vé | Ví dụ ghế đã bị giải phóng | `REFUND_ISSUE` qua PAY |
| Failure — event thiếu | Gap `aggregate_version` | Kết luận ghi rõ `INCOMPLETE`; điều tra outbox |
| Failure — replay lỗi | Event không có upcaster, quá quota | Phiên `FAILED`, xóa sandbox, giữ log (BR-TTM-017) |
| Failure — bù trừ lỗi | Lỗi nghiệp vụ hoặc hết retry | Bù trừ `FAILED`; tạo bù trừ mới đảo các bước đã thành công, cần duyệt lại (WF-TTM-004) |
| Cancellation | Khách rút khiếu nại / người đề xuất hủy bù trừ trước khi thực thi | Đóng yêu cầu; bù trừ `CANCELLED` |
| Expiry | Sandbox quá 7 ngày; trace quá hạn lưu | Sandbox `EXPIRED` (giữ findings); chỉ còn event (BR-TTM-014, BR-TTM-019) |
| Recovery | Cần xem PII để liên hệ khách | Mở PII có lý do + mã yêu cầu, token 15 phút, audit (WF-TTM-005) |

## 7. Thay đổi dữ liệu

| Module | Bảng | Thay đổi |
|---|---|---|
| TKT | `support_cases`, `support_messages`, `support_attachments` | Tạo, phân công, trao đổi, đóng, đánh giá |
| TTM | `investigations`, `replay_sessions`, `state_snapshots`, `compensations` | Hồ sơ điều tra `OPEN → CONCLUDED → CLOSED`, replay/mô phỏng lại, bù trừ (`approval_request_id`, `investigation_id`) |
| ACC | `approval_requests`, `approval_steps` | `TTM_COMPENSATION` |
| TKT / PAY / BKG | `tickets`, `refunds`, `journal_entries`, `seat_holds`, `orders` | Thay đổi do module sở hữu thực hiện khi thực thi bù trừ |
| RCV | `incidents`, `affected_bookings` | Khi lỗi diện rộng |
| Shared kernel | `audit_logs`, `domain_events` | TTM chỉ đọc `domain_events`; mọi thao tác TTM ghi audit (BR-TTM-018) |

## 8. Domain events

`support.case.created`, `support.case.resolved` (TKT), `ttm.investigation.completed`, `ttm.compensation.proposed` (TTM; tên `recovery.compensation.*` Deprecated — ADR-014, quyết định D1), `identity.approval.requested` / `approved` / `rejected` (ACC), `ticket.ticket.issued`, `ticket.ticket.reissued` (TKT), `payment.refund.requested`, `payment.refund.succeeded` (PAY), `recovery.incident.reported` (RCV), `payment.payment.orphaned` (PAY, trigger).

## 9. Phê duyệt (MOD-01)

- Subject `TTM_COMPENSATION` (registry MOD-01, D9) qua engine chung (FEAT-ACC-028, API-ACC-077; BR-TTM-028); bảng `compensations` chỉ giữ `approval_request_id` (D10). Bù trừ tài chính → ROLE-06 Accountant (hộp SCR-ACC-028; chi tiết SCR-TTM-006/007); phi tài chính → ROLE-09 Admin; tổng tiền > `ttm.compensation_dual_approval_vnd` (50.000.000 VND, đề xuất) → thêm Super Admin (BR-TTM-007). API-TTM-015 Deprecated (ADR-014).
- SOD-06: người duyệt ∉ {người tạo, người thực thi}; người duyệt thứ hai ≠ người thứ nhất (BR-TTM-004).
- Staff không có quyền sửa đơn, hoàn tiền, đổi ghế (SOD-05) — chỉ tiếp nhận và chuyển tiếp.

## 10. Quy tắc và invariant liên quan

INV-002, INV-003, INV-005, INV-013 · SOD-05, SOD-06 · BR-TTM-001, BR-TTM-002, BR-TTM-003, BR-TTM-004, BR-TTM-005, BR-TTM-006, BR-TTM-007, BR-TTM-008, BR-TTM-009, BR-TTM-010, BR-TTM-011, BR-TTM-015, BR-TTM-016, BR-TTM-018, BR-TTM-021, BR-TTM-022, BR-TTM-024, BR-TTM-025, BR-TTM-026, BR-TTM-027, BR-TTM-028 · BR-TKT-040, BR-TKT-043 · BR-RCV-024, BR-RCV-037.

## 11. Truy vết

| Loại | ID |
|---|---|
| Workflow nội bộ | WF-TTM-001 → WF-TTM-008, WF-TKT-012, WF-TKT-004, WF-FAE-009, WF-ACC-013, WF-PAY-008, WF-BKG-008, WF-RCV-005, WF-RCV-011 |
| Feature | FEAT-TTM-001 → FEAT-TTM-019, FEAT-TKT-022 → FEAT-TKT-027, FEAT-TKT-009, FEAT-ACC-028, FEAT-PAY-013, FEAT-BKG-015, FEAT-RCV-001, FEAT-RCV-027, FEAT-RCV-028 |
| API | API-TTM-001, API-TTM-002, API-TTM-005, API-TTM-006, API-TTM-007, API-TTM-008, API-TTM-011, API-TTM-013, API-TTM-014, API-TTM-016, API-TTM-021, API-TTM-025, API-TTM-028 → API-TTM-036, API-TKT-045 → API-TKT-054, API-ACC-077, API-PAY-033, API-TKT-007, API-RCV-036 (API-TTM-015 Deprecated → API-ACC-077) |
| Màn hình | SCR-TTM-001 → SCR-TTM-014 (Operations Center `/ops/timeline/...`, Finance Portal `/finance/compensations`, `/finance/reconciliation/trace/...`, Admin Portal `/admin/audit`), SCR-TKT-019 → SCR-TKT-024, SCR-TKT-011, SCR-ACC-028 |
| Tài liệu | [audit-logging.md](../15-security/audit-logging.md) |

## 12. Quyết định mở

- MOD-01 chưa liệt kê `TTM_COMPENSATION` trong loại chuẩn và policy mặc định (BR-ACC-052, BR-ACC-054).

## Liên kết

[WF-GEN-015](wf15-paid-without-ticket.md) · [WF-GEN-020](wf20-used-ticket-handling.md) · [WF-GEN-025](wf25-reconciliation-settlement.md) · [MOD-20 workflows](../06-modules/20-transaction-time-machine/workflows.md) · [MOD-09 workflows](../06-modules/09-ticket-checkin/workflows.md)

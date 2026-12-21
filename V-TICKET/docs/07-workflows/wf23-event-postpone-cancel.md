# WF-GEN-023 — Hoãn hoặc hủy sự kiện

> Đặc tả v2: **WF23** ([product-specification-v2.md §VI](../04-requirements/product-specification-v2.md), M02 §2.2, §2.4; M12 §12.2). Module theo đặc tả: M02, M08, M09, M12.
> Trạng thái: **⬜ Not Started (Planned)**. Trạng thái sự kiện/suất diễn theo [domain-model.md §3.1–3.2](../08-system-design/domain-model.md).

## 1. Tổng quan

| Mục | Nội dung |
|---|---|
| ID | WF-GEN-023 (spec WF23) |
| Module chính | MOD-02 EVT (vòng đời sự kiện/suất diễn), MOD-08 PAY (hoàn tiền), MOD-09 TKT (vé), MOD-12 RCV (FEAT-RCV-026: điều phối phần khách hàng khi hoãn/hủy; FEAT-RCV-025: đổi địa điểm) |
| Module liên quan | MOD-01 ACC (engine phê duyệt FEAT-ACC-028: `EVENT_CANCELLATION`, `REFUND_BATCH`), MOD-04 BKG (hold, đơn, ghế), MOD-05 WRM (đóng phòng chờ), MOD-10 RSL (hủy niêm yết), MOD-15 GSO (hủy batch), MOD-07 PRC (dừng giá động), MOD-14 OPS (thông báo, job) |
| Actor | ROLE-03 Organizer (khởi tạo hoãn/hủy, dời lịch); ROLE-09 Admin (khởi tạo hủy do vi phạm chính sách; duyệt hủy có đơn đã thanh toán); ROLE-06 Accountant (duyệt lô hoàn tiền ở WF-GEN-024); ROLE-07 Operator (giám sát, xử lý phương án phục hồi); ROLE-02 Customer (giữ vé hoặc yêu cầu hoàn) |
| Trigger | Organizer chọn "Hoãn" hoặc "Hủy" trên SCR-EVT-012 cho sự kiện hoặc từng suất diễn; Admin hủy do vi phạm |
| Input | `eventId` hoặc `performanceId`, `reason`; với hoãn: lịch mới (tùy chọn); với hủy: `confirmationText`, `Idempotency-Key` |
| Điều kiện trước | Hoãn: sự kiện ở `PUBLISHED`, `ON_SALE`, `SALES_PAUSED`, `SALES_CLOSED`. Hủy: mọi trạng thái trước `IN_PROGRESS` (domain-model §3.1). Không hủy qua luồng thường khi `IN_PROGRESS` — sự cố khi đang diễn ra đi qua MOD-12 và hủy theo từng suất còn lại |
| Output | Hoãn: sự kiện `POSTPONED` → `PUBLISHED` khi có lịch mới, vé giữ nguyên hoặc được hoàn theo yêu cầu. Hủy: `CANCELLED → REFUND_PROCESSING → ARCHIVED` (hoặc `CANCELLED → ARCHIVED` khi không có đơn đã thanh toán), mọi vé hợp lệ `REVOKED`, mọi đơn `PAID` được hoàn |
| Phase | Phase 1 (chuyển trạng thái EVT khi chưa có vé bán) · **Phase 2** (hoàn tiền, thu hồi vé) · Phase 4 (MOD-12 khi hoãn kèm đổi địa điểm/sơ đồ) |
| Trạng thái | ⬜ Not Started (Planned) |

## 2. Vòng đời sự kiện trong luồng này

```mermaid
stateDiagram-v2
    PUBLISHED --> POSTPONED
    ON_SALE --> POSTPONED
    SALES_PAUSED --> POSTPONED
    SALES_CLOSED --> POSTPONED
    POSTPONED --> PUBLISHED
    PUBLISHED --> CANCELLED
    ON_SALE --> CANCELLED
    SALES_PAUSED --> CANCELLED
    SALES_CLOSED --> CANCELLED
    POSTPONED --> CANCELLED
    CANCELLED --> REFUND_PROCESSING
    CANCELLED --> ARCHIVED
    REFUND_PROCESSING --> ARCHIVED
    ARCHIVED --> [*]
```

Hủy trước khi công bố (`DRAFT`, `PENDING_REVIEW`, `APPROVED`, `REJECTED` → `CANCELLED`) cũng hợp lệ nhưng không phát sinh đơn/vé. `SALES_CLOSED` của sự kiện nghĩa là hiện không có suất `ON_SALE`/`SALES_PAUSED`; một đợt bán sau có thể mở lại (`SALES_CLOSED → ON_SALE`, quyết định D20).

## 3. Nhánh A — Hoãn sự kiện

1. Organizer gửi yêu cầu hoãn (API-EVT-009 cho sự kiện, API-EVT-023 cho suất diễn) kèm lý do.
2. EVT trong một transaction: sự kiện và các suất chưa kết thúc → `POSTPONED`, `sales_phases` đang hoạt động kết thúc; outbox `catalog.event.postponed` + `catalog.performance.postponed` cho từng suất (WF-EVT-005).
3. Lan truyền:
   - BKG nhả hold `ACTIVE` (`booking.hold.released`), chặn hold mới; hold `PAYMENT_PENDING` được chờ hết grace period — thành công thì vé phát hành bình thường, khách vẫn có quyền hoàn.
   - WRM đóng phòng chờ; GSO hủy batch phân bổ đang mở (WF-GSO-006); PRC dừng tính lại giá động (BR-PRC-008).
   - RCV (Phase 4): tạo incident `EVENT_POSTPONEMENT` (nguồn `SYSTEM`, FEAT-RCV-026, WF-RCV-009); plan non-terminal của sự cố chỗ ngồi trên suất bị supersede nếu không còn ý nghĩa (WF-RCV-006).
   - RSL: đề xuất hủy niêm yết `ACTIVE` (`resale.listing.cancelled`); giao dịch đang `RESERVED` hoàn tất theo luồng bán lại.
   - TKT: vé giữ `ISSUED`; MOD-14 gửi thông báo "thay đổi sự kiện".
4. **Dời lịch** (API-EVT-010): cùng venue và cùng seat map version, không trùng lịch → suất `SCHEDULED`, sự kiện `PUBLISHED` (`catalog.event.published`); `refundDeadline = min(now + 14 ngày, newStart − 48h)` (WF-EVT-005). Ghế của khách **không đổi** (INV-011). Organizer mở bán lại phần ghế còn lại theo [WF-GEN-005](wf05-sales-configuration.md).
5. **Khách chọn giữ vé hoặc hoàn tiền** (hoàn 100%, lý do `EVENT_POSTPONED`, trước `refundDeadline`): Phase 2 — khách tự yêu cầu hoàn theo [WF-GEN-016](wf16-order-cancellation-refund.md); Phase 4 — RCV gửi offer `POSTPONEMENT_CHOICE` (`KEEP_TICKET` mặc định khi hết hạn / `REFUND`, BR-RCV-034) qua SCR-RCV-008, API-RCV-019; khách đã tự hoàn trước → booking `NO_ACTION`. Không phản hồi → giữ vé.
6. **Đổi địa điểm hoặc sơ đồ**: EVT từ chối dời lịch thường (`EVT_RESCHEDULE_VENUE_CHANGE`); đổi địa điểm là sự cố MOD-12 (FEAT-RCV-025, BR-RCV-033: đơn thay thế ở suất đích, hết hạn → hoàn tiền) qua [WF-GEN-022](wf22-bulk-reallocation.md); đổi sơ đồ qua [WF-GEN-021](wf21-seat-map-change-after-sale.md).
7. **Quyết định hủy thay vì dời** → nhánh B.

## 4. Nhánh B — Hủy sự kiện

1. Organizer hoặc Admin tạo yêu cầu hủy (API-EVT-011 cho sự kiện, API-EVT-024 cho suất) với `confirmationText` và `Idempotency-Key`.
2. Không có đơn `PAID` và người khởi tạo là Organizer → hủy ngay (bước 4). Có đơn `PAID` → yêu cầu `PENDING_APPROVAL` qua engine phê duyệt MOD-01 (BR-EVT-018), các suất `ON_SALE` chuyển `SALES_PAUSED` ngay (`catalog.performance.sales_paused`).
3. Admin (≠ người khởi tạo, không thuộc tổ chức của sự kiện) duyệt qua engine MOD-01 (API-ACC-077, hộp SCR-ACC-027; chi tiết yêu cầu ở SCR-EVT-015; BR-EVT-035) → `identity.approval.approved`. Từ chối → bán vẫn tạm dừng, chờ Organizer quyết định tiếp. (API-EVT-012 Deprecated, ADR-014.)
4. EVT trong một transaction: sự kiện + suất + đợt mở bán → `CANCELLED`; outbox `catalog.event.cancelled` + `catalog.performance.cancelled` ×N. Không thể đảo ngược (BR-EVT-017).
5. Lan truyền (song song, mỗi consumer idempotent):
   - BKG hủy đơn `PENDING_PAYMENT` (`booking.order.cancelled`), nhả hold (`booking.hold.released`), gồm cả hold `RECOVERY`; ghế không còn bán được vì suất `CANCELLED` (WF-BKG-010).
   - TKT chuyển mọi vé `ISSUED`/`LOCKED` → `REVOKED` (`ticket.ticket.revoked`) để chặn check-in ngay (WF-TKT-005).
   - RSL hủy niêm yết `ACTIVE`/`RESERVED` (`resale.listing.cancelled`), người mua đang thanh toán được hoàn.
   - RCV (Phase 4): tạo incident `EVENT_CANCELLATION`/`PERFORMANCE_CANCELLATION`, liên kết lô hoàn tiền của PAY (không tạo refund lẻ hay lô trùng, BR-RCV-035); plan non-terminal `SUPERSEDED`, offer `OFFERED → EXPIRED` lý do `PERFORMANCE_CANCELLED` (WF-RCV-006); bồi hoàn thêm ngoài hoàn 100% chỉ qua plan `REFUND_ONLY` có duyệt.
   - WRM đóng phòng chờ; GSO hủy batch.
   - PAY tạo một lô hoàn tiền 100% nguồn `EVENT_CANCELLED` (gồm phí nền tảng — BR-EVT-012, BR-PAY-020, BR-PAY-054), duyệt `REFUND_BATCH` qua engine MOD-01 → [WF-GEN-024](wf24-bulk-refund.md).
6. EVT: có đơn `PAID` → sự kiện `CANCELLED → REFUND_PROCESSING` (`catalog.event.refund_processing_started`); không có → `CANCELLED → ARCHIVED` (`catalog.event.archived`).
7. Khi PAY phát `payment.refund_batch.completed` (mang `eventId`) và không còn refund chưa kết thúc (mọi refund `SUCCEEDED` hoặc đã xử lý thủ công, BR-PAY-054) → `REFUND_PROCESSING → ARCHIVED` (`catalog.event.archived`).
8. Thanh toán thành công đến **sau** khi hủy → PAY tự hoàn lý do `LATE_PAYMENT`, không phát hành vé ([WF-GEN-014](wf14-late-payment-after-hold-expiry.md)).
9. **Hủy một suất**: chỉ suất đó `CANCELLED`; trạng thái sự kiện tổng hợp lại từ các suất còn lại (BR-EVT-030).

## 5. Sơ đồ tuần tự (hủy có đơn đã thanh toán)

```mermaid
sequenceDiagram
    autonumber
    actor O as Organizer
    participant EVT as MOD-02 EVT
    participant ACC as MOD-01 Approval
    actor AD as Admin
    participant BKG as MOD-04 BKG
    participant TKT as MOD-09 TKT
    participant RSL as MOD-10 RSL
    participant RCV as MOD-12 RCV
    participant PAY as MOD-08 PAY
    O->>EVT: Yêu cầu hủy, confirmationText, Idempotency-Key
    EVT->>EVT: Suất ON_SALE sang SALES_PAUSED
    EVT->>ACC: Approval request EVENT_CANCELLATION
    ACC->>AD: identity.approval.requested
    AD->>ACC: Duyệt
    ACC-->>EVT: identity.approval.approved
    EVT->>EVT: Event và suất CANCELLED, outbox
    par Đóng bán
        EVT-->>BKG: catalog.performance.cancelled
        BKG->>BKG: Hủy đơn PENDING_PAYMENT, nhả hold
    and Thu hồi vé
        EVT-->>TKT: catalog.performance.cancelled
        TKT->>TKT: Vé ISSUED, LOCKED sang REVOKED
    and Hủy niêm yết
        EVT-->>RSL: catalog.performance.cancelled
        RSL->>RSL: Listing CANCELLED
    and Dừng phục hồi
        EVT-->>RCV: catalog.performance.cancelled
        RCV->>RCV: Plan SUPERSEDED, offer EXPIRED
    and Lô hoàn tiền
        EVT-->>PAY: catalog.performance.cancelled
        PAY->>PAY: refund_batches, xem WF-GEN-024
    end
    EVT->>EVT: Event REFUND_PROCESSING
    PAY-->>EVT: payment.refund_batch.completed
    EVT->>EVT: Event ARCHIVED, catalog.event.archived
```

## 6. Điểm quyết định

```mermaid
flowchart TD
    A["Organizer hoặc Admin chọn hành động"] --> B{"Hoãn hay hủy?"}
    B -- "Hoãn" --> C["Event, suất POSTPONED, nhả hold, đóng phòng chờ"]
    C --> D{"Có lịch mới?"}
    D -- "Chưa" --> D1["Chờ, khách có thể yêu cầu hoàn"]
    D -- "Có" --> E{"Cùng venue và seat map?"}
    E -- "Có" --> F["Suất SCHEDULED, event PUBLISHED, refundDeadline"]
    E -- "Không" --> G["Sự cố MOD-12, WF-GEN-021 hoặc WF-GEN-022"]
    D -- "Quyết định hủy" --> H
    B -- "Hủy" --> H{"Có đơn PAID?"}
    H -- "Không" --> I["CANCELLED rồi ARCHIVED"]
    H -- "Có" --> J{"Admin duyệt?"}
    J -- "Từ chối" --> K["Bán vẫn tạm dừng, chờ Organizer"]
    J -- "Duyệt" --> L["CANCELLED, thu hồi vé, lô hoàn tiền"]
    L --> M["REFUND_PROCESSING"]
    M --> N{"Mọi refund kết thúc?"}
    N -- "Chưa" --> M
    N -- "Rồi" --> O["ARCHIVED"]
```

## 7. Rẽ nhánh

| Nhánh | Điều kiện | Xử lý |
|---|---|---|
| Success — hoãn | Có lịch mới cùng venue/sơ đồ | Event `PUBLISHED`, mở bán lại phần còn lại |
| Success — hủy | Lô hoàn tất | Event `ARCHIVED` |
| Alternative — hủy một suất | Sự kiện còn suất khác | Chỉ suất đó `CANCELLED`; event tổng hợp lại trạng thái |
| Alternative — hoãn rồi hủy | Không tìm được lịch mới | Từ `POSTPONED` sang nhánh hủy |
| Alternative — đổi địa điểm | Lịch mới khác venue/sơ đồ | Sự cố MOD-12 (Phase 4); trước Phase 4 chỉ có hủy + hoàn tiền |
| Failure — consumer lỗi | BKG/TKT/RSL/PAY xử lý event lỗi | Outbox retry; consumer idempotent theo `event_id` (`processed_events`) |
| Failure — hoàn tiền lỗi một phần | Refund `FAILED` quá lượt | Event giữ `REFUND_PROCESSING`; Accountant xử lý ngoại lệ (WF-GEN-024) |
| Cancellation | Rút yêu cầu hủy khi còn chờ duyệt | Approval request hủy; Organizer mở lại bán (API-EVT-026) |
| Expiry — hết hạn hoàn khi hoãn | Quá `refundDeadline` | Không nhận yêu cầu hoàn lý do `EVENT_POSTPONED` nữa |
| Recovery | Sự cố khi suất `IN_PROGRESS` (vé đã check-in) | Không thuộc luồng thường; MOD-12 nhận incident ở chế độ tại chỗ, chỉ `REFUND_ONLY` hoặc bồi hoàn sau sự kiện (BR-RCV-044) |

## 8. Thay đổi dữ liệu

| Module | Bảng | Thay đổi |
|---|---|---|
| EVT | `events`, `performances`, `sales_phases`, `event_policies`, `event_cancellation_requests` | Trạng thái theo §2; `refund_deadline` khi dời lịch; yêu cầu hủy `PENDING_APPROVAL → APPROVED/REJECTED/WITHDRAWN` chỉ giữ `approval_request_id` |
| ACC | `approval_requests`, `approval_steps` | `EVENT_CANCELLATION` |
| BKG | `seat_holds`, `orders`, `performance_seats` | Hold `RELEASED`, đơn `CANCELLED`; sau hoàn: đơn `REFUNDED` |
| WRM | `queue_rooms`, `queue_entries` | Đóng phòng, entry `REJECTED` |
| TKT | `tickets` | `REVOKED` (hủy); giữ `ISSUED` (hoãn) |
| RSL | `resale_listings` | `CANCELLED` |
| RCV | `incidents`, `affected_bookings`, `recovery_plans`, `recovery_offers` | Incident hoãn/hủy (Phase 4); offer `POSTPONEMENT_CHOICE`; plan `SUPERSEDED`, offer `EXPIRED`; `incidents.refund_batch_id` |
| PAY | `refund_batches`, `refunds`, `journal_entries`, `ledger_postings` | Lô hoàn tiền (WF-GEN-024) |
| OPS | `notifications`, `jobs` | Thông báo, job lan truyền |

## 9. Domain events

`catalog.event.postponed`, `catalog.performance.postponed`, `catalog.event.published`, `catalog.performance.sales_paused`, `catalog.event.cancelled`, `catalog.performance.cancelled`, `catalog.event.refund_processing_started`, `catalog.event.archived`, `identity.approval.requested`, `identity.approval.approved`, `identity.approval.rejected`, `booking.hold.released`, `booking.order.cancelled`, `ticket.ticket.revoked`, `resale.listing.cancelled`, `recovery.incident.reported`, `recovery.offer.sent`, `recovery.offer.expired`, `payment.refund.approved`, `payment.refund.succeeded`, `payment.refund.failed`, `payment.refund_batch.completed` (MOD-08, nội bộ module).

## 10. Phê duyệt (MOD-01)

- `EVENT_CANCELLATION`: bắt buộc khi có đơn `PAID` (BR-EVT-018, BR-EVT-035). Người duyệt ROLE-09 Admin (hoặc ROLE-10 Super Admin), khác người khởi tạo và không thuộc tổ chức của sự kiện (BR-ACC-053, tương tự SOD-03); quyết định qua API-ACC-077.
- Lô hoàn tiền phát sinh được duyệt ở WF-GEN-024 (`REFUND_BATCH`, SOD-01, BR-PAY-044).
- Bồi hoàn thêm (Phase 4) qua `RECOVERY_PLAN` (BR-RCV-039).
- Hoãn không cần phê duyệt; mọi thao tác ghi `audit_logs`.

## 11. Xử lý lỗi và bù trừ

- Hủy là trạng thái kết thúc: sai sót sau khi hủy không đảo ngược sự kiện, mà tạo sự kiện mới.
- Thu hồi vé khi hủy diễn ra ngay khi nhận `catalog.performance.cancelled`; lệnh thu hồi khi `payment.refund.approved` đến sau là no-op (idempotent).
- Hoàn tiền sai/thiếu → bù trừ qua MOD-20 có duyệt (SOD-06).

## 12. Quy tắc và invariant liên quan

INV-002, INV-005, INV-011, INV-013 · BR-EVT-012, BR-EVT-016, BR-EVT-017, BR-EVT-018, BR-EVT-020, BR-EVT-025, BR-EVT-030, BR-EVT-035 · BR-PAY-020, BR-PAY-023, BR-PAY-044, BR-PAY-054 · BR-RCV-033, BR-RCV-034, BR-RCV-035, BR-RCV-044 · BR-PRC-008 · BR-GSO-028.

## 13. Truy vết

| Loại | ID |
|---|---|
| Workflow nội bộ | WF-EVT-005, WF-EVT-006, WF-ACC-013, WF-BKG-007, WF-BKG-010, WF-TKT-005, WF-PAY-005, WF-RCV-006, WF-RCV-009, WF-GSO-006 |
| Feature | FEAT-EVT-005, FEAT-EVT-013, FEAT-EVT-014, FEAT-ACC-028, FEAT-BKG-008, FEAT-TKT-008, FEAT-PAY-007, FEAT-RCV-025, FEAT-RCV-026 |
| API | API-EVT-009, API-EVT-010, API-EVT-011, API-EVT-023, API-EVT-024, API-EVT-025, API-EVT-026, API-ACC-077, API-RCV-019, API-RCV-034, API-RCV-035 (API-EVT-012 Deprecated → API-ACC-077) |
| Màn hình | SCR-EVT-012, SCR-EVT-015, SCR-ACC-027, SCR-PAY-007, SCR-RCV-008, SCR-RCV-013 |

## 14. Quyết định mở

- Thời điểm thu hồi vé so với thời điểm trả ghế (DM-OPEN-02, D8 — đã chốt phương án A: chỉ trả ghế sau `payment.refund.succeeded`) — với suất đã hủy, không ảnh hưởng vì không thể bán lại.

## Liên kết

[WF-GEN-024](wf24-bulk-refund.md) · [WF-GEN-016](wf16-order-cancellation-refund.md) · [WF-GEN-022](wf22-bulk-reallocation.md) · [MOD-02 workflows](../06-modules/02-event-management/workflows.md) · [domain-model.md](../08-system-design/domain-model.md)

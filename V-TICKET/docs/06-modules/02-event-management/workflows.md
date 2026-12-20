# Workflows — MOD-02 EVT

> 16 workflow (Phase 1). Luồng end-to-end liên module: [WF03 (WF-GEN-003)](../../07-workflows/wf03-event-creation-review.md), [WF04 (WF-GEN-004)](../../07-workflows/wf04-venue-seat-map-design.md), [WF05 (WF-GEN-005)](../../07-workflows/wf05-sales-configuration.md), [WF06 (WF-GEN-006)](../../07-workflows/wf06-event-discovery.md), [WF12 (WF-GEN-012)](../../07-workflows/wf12-order-voucher.md), [WF21 (WF-GEN-021)](../../07-workflows/wf21-seat-map-change-after-sale.md), [WF23 (WF-GEN-023)](../../07-workflows/wf23-event-postpone-cancel.md), [WF24 (WF-GEN-024)](../../07-workflows/wf24-bulk-refund.md), [WF30 (WF-GEN-030)](../../07-workflows/wf30-post-event-analysis.md). Mọi `catalog.*` ghi qua outbox cùng transaction (BR-EVT-028).

| WF | Tên | Feature | Nhánh có mô tả |
|---|---|---|---|
| WF-EVT-001 | Từ nháp đến mở bán | FEAT-EVT-001, 005..012 | thành công, checklist thiếu, từ chối |
| WF-EVT-002 | Duyệt sự kiện | FEAT-EVT-011 | duyệt, từ chối/nộp lại, xung đột lợi ích, đua quyết định |
| WF-EVT-003 | Chỉnh sửa & holdback khi đang bán | FEAT-EVT-002, FEAT-EVT-007 | được phép, bị khóa, holdback xung đột |
| WF-EVT-004 | Scheduler đợt mở bán | FEAT-EVT-010 | mở, giữa đợt, đóng, job trễ (phục hồi), tạm dừng khẩn cấp |
| WF-EVT-005 | Hoãn & dời lịch | FEAT-EVT-013 | hoãn, dời lịch, khách hoàn tiền, hết hạn lựa chọn |
| WF-EVT-006 | Hủy sự kiện có vé đã bán | FEAT-EVT-014 | hủy ngay, cần duyệt, từ chối, thanh toán muộn, hoàn tiền lỗi |
| WF-EVT-007 | Kết thúc sự kiện | FEAT-EVT-015 | tự động, thủ công, suất bị hoãn |
| WF-EVT-008 | Cập nhật báo cáo (projection) | FEAT-EVT-016 | cập nhật, trễ, dựng lại |
| WF-EVT-009 | Khám phá → theo dõi → thông báo mở bán | FEAT-EVT-017..020 | tìm, lưu, đăng ký, nhắc, mở bán, lỗi thông báo |
| WF-EVT-010 | Tổng hợp trạng thái và vòng đời đến lưu trữ | FEAT-EVT-010, 014, 015 | mở bán, đóng, đang diễn, hoàn thành, hoàn tiền, lưu trữ |
| WF-EVT-011 | Đợt mở bán theo quota và chuyển vé còn lại | FEAT-EVT-031 | hết giờ, đóng sớm, chuyển/không chuyển |
| WF-EVT-012 | Vé mời | FEAT-EVT-029 | đặt kho, xung đột ghế, phát hành, thu hồi |
| WF-EVT-013 | Khuyến mãi: cấu hình → duyệt → kích hoạt → thống kê | FEAT-EVT-032..035 | dưới/trên ngưỡng, duyệt/từ chối, kết thúc |
| WF-EVT-014 | Khách hàng bị ảnh hưởng khi đổi lịch/hủy suất | FEAT-EVT-027 | hoãn, hủy, lựa chọn không hợp lệ |
| WF-EVT-015 | Lịch địa điểm và bảo trì | FEAT-EVT-026 | không trùng, trùng toàn địa điểm, trùng theo khu |
| WF-EVT-016 | Gắn lại seat map version cho suất đã mở bán | FEAT-EVT-005 | chưa duyệt, chờ phục hồi, gắn lại |

---

## WF-EVT-001 — Từ nháp đến mở bán

| Mục | Nội dung |
|---|---|
| Actor / Trigger | Organizer → Admin → Scheduler |
| Input | Thông tin sự kiện, suất, hạng, chính sách, đợt |
| DB changes | INSERT `events`, `performances`, `ticket_tiers`, `tier_allocations`, `tier_quotas`, `event_policies`, `sales_phases`; UPDATE `events.status` qua các bước; INSERT `event_reviews` |
| Events | `catalog.event.submitted` → `catalog.event.approved` → `catalog.event.published` → `catalog.performance.sales_opened` |
| Output | Suất ON_SALE, BKG đã có `performance_seats` |
| Failure handling | Mỗi bước là transaction riêng; dừng ở bước nào thì trạng thái giữ nguyên ở bước đó |

```mermaid
flowchart TD
    A["Tạo sự kiện DRAFT"] --> B["Thêm suất + seat map version"]
    B --> C["Hạng vé + phân bổ + số lượng"]
    C --> D["Chính sách bán / hoàn tiền"]
    D --> E["Đợt mở bán"]
    E --> F{"Checklist BR-EVT-002 đạt?"}
    F -- Không --> F1["422 EVT_SUBMISSION_INCOMPLETE, quay lại bước thiếu"]
    F -- Có --> G["PENDING_REVIEW"]
    G --> H{"Admin quyết định"}
    H -- "Từ chối" --> I["REJECTED"] --> J["Sửa → DRAFT"] --> F
    H -- "Duyệt" --> K["APPROVED"]
    K --> L["Organizer công khai → PUBLISHED"]
    L --> M{"Tới startsAt của đợt?"}
    M -- Có --> N["Performance ON_SALE, BKG pre-materialize ghế"]
```

## WF-EVT-002 — Duyệt sự kiện

| Mục | Nội dung |
|---|---|
| Actor / Trigger | Admin quyết định trong hộp duyệt của engine phê duyệt MOD-01 (BR-EVT-035); EVT nhận `identity.approval.approved/rejected`. Luồng liên module: [WF03 (WF-GEN-003)](../../07-workflows/wf03-event-creation-review.md) |
| DB changes | `UPDATE events SET status=:to, version=version+1 WHERE id=:id AND status='PENDING_REVIEW' AND version=:subjectVersion`; INSERT `event_reviews` (kèm `approval_request_id`) |
| Events | Consume `identity.approval.approved`, `identity.approval.rejected`; publish `catalog.event.approved`, `catalog.event.rejected` (canonical từ đặc tả v2) |
| Failure handling | 0 dòng cập nhật → bỏ qua + audit (kết quả trùng hoặc version đổi); consumer idempotent theo `eventId` |

```mermaid
flowchart TD
    A["Admin mở hộp duyệt MOD-01 và chi tiết SCR-EVT-011"] --> B{"Engine: Admin thuộc tổ chức?"}
    B -- Có --> B1["Engine từ chối quyết định (SOD-03)"]
    B -- Không --> C{"Quyết định"}
    C -- "Từ chối" --> E{"Lý do ≥ 20 ký tự?"}
    E -- Không --> E1["Engine yêu cầu lý do"]
    E -- Có --> R["identity.approval.rejected"]
    C -- "Duyệt" --> P["identity.approval.approved"]
    P --> D["EVT: UPDATE có điều kiện status + version"]
    R --> D
    D --> F{"Số dòng cập nhật = 1?"}
    F -- Không --> F1["Bỏ qua + audit (đã xử lý hoặc version đổi)"]
    F -- Có --> G["event_reviews + outbox approved hoặc rejected"]
```

## WF-EVT-003 — Chỉnh sửa & holdback khi đang bán

| Mục | Nội dung |
|---|---|
| Actor / Trigger | Organizer / Venue Manager |
| DB changes | UPDATE `events`/`ticket_tiers`/`tier_quotas` (EVT); BKG UPDATE `performance_seats` (BLOCKED) trong transaction của BKG |
| Events | `catalog.event.updated`, `catalog.ticket_tier.changed` (nội bộ); BKG phát `booking.seat.blocked` |
| Failure handling | BKG timeout → 503, không lưu cấu hình EVT (gọi BKG trước, lưu EVT sau khi BKG thành công; nếu lưu EVT lỗi → gọi bù `unblockSeats` idempotent theo `requestId`) |

```mermaid
sequenceDiagram
    participant ORG as Organizer
    participant EVT as EVT service
    participant BKG as MOD-04 BKG
    ORG->>EVT: PUT /performances/{id}/tier-allocations (holdback 120 ghế)
    EVT->>EVT: Kiểm tra ma trận BR-EVT-004, quyền
    EVT->>BKG: blockSeats(requestId, seatIds, reason=PRODUCTION)
    alt mọi ghế AVAILABLE
        BKG-->>EVT: 120 ghế BLOCKED
        EVT->>EVT: TX lưu tier_quotas.holdback + outbox
        EVT-->>ORG: 200 inventory-summary
    else có ghế HELD/SOLD
        BKG-->>EVT: conflict [seatIds] (không ghế nào bị khóa)
        EVT-->>ORG: 409 EVT_CAPACITY_BELOW_COMMITTED
    end
```

## WF-EVT-004 — Scheduler đợt mở bán

| Mục | Nội dung |
|---|---|
| Actor / Trigger | Job mỗi 15 giây (đề xuất) + job đối soát khi khởi động |
| Input | `sales_phases` có `startsAt ≤ now` và SCHEDULED, hoặc `endsAt ≤ now` và ACTIVE |
| DB changes | UPDATE `sales_phases.status`, `performances.status` (+ `first_sales_opened_at`), `SELECT … FOR UPDATE SKIP LOCKED` để chạy song song an toàn |
| Events | `catalog.performance.sales_opened` / `sales_paused` / `sales_closed` |
| Recovery | Worker dừng 10 phút → lần chạy kế tiếp xử lý mọi phase quá hạn theo thứ tự thời gian; chuyển trạng thái idempotent (`WHERE status=:from`) nên không phát trùng event (EC-EVT-007) |

```mermaid
flowchart TD
    A["Job tick"] --> B["Lấy phase đến hạn FOR UPDATE SKIP LOCKED"]
    B --> C{"Event PUBLISHED?"}
    C -- Không --> C1["Bỏ qua, cảnh báo Organizer"]
    C -- Có --> D{"Phase bắt đầu hay kết thúc?"}
    D -- "Bắt đầu" --> E["Phase ACTIVE, performance → ON_SALE"] --> E1["outbox sales_opened"]
    D -- "Kết thúc" --> F{"Còn phase sau?"}
    F -- Có --> G["Performance → SALES_PAUSED (BETWEEN_PHASES)"]
    F -- Không --> H["Performance → SALES_CLOSED, outbox sales_closed"]
    I["Operator: tạm dừng khẩn cấp"] --> J["ON_SALE → SALES_PAUSED (EMERGENCY), outbox sales_paused, thông báo Organizer"]
```

## WF-EVT-005 — Hoãn & dời lịch

| Mục | Nội dung |
|---|---|
| Actor / Trigger | Organizer |
| DB changes | UPDATE `events` → POSTPONED, `performances` → POSTPONED (`postponed_from_status`), `sales_phases` ACTIVE → ENDED; khi dời lịch: UPDATE thời gian, `refund_deadline`, `performances` → SCHEDULED, `events` → PUBLISHED |
| Events | `catalog.event.postponed` (lần 1: `{performanceIds, reason}`; dời lịch: `{performanceIds, newSchedule, refundDeadline}`) + `catalog.performance.postponed` cho từng suất (TKT, RCV tiêu thụ) |
| Liên module | BKG: giải phóng hold ACTIVE, chặn hold mới; WRM: đóng phòng; PAY: chấp nhận refund lý do `EVENT_POSTPONED` tới `refundDeadline`; TKT: cập nhật thông tin vé; ACC: tính lại hạn Staff |

```mermaid
flowchart TD
    A["Organizer hoãn + lý do"] --> B["TX: event & suất POSTPONED, phase ACTIVE → ENDED, outbox"]
    B --> C["BKG giải phóng hold ACTIVE, WRM đóng phòng, khách được thông báo"]
    C --> D{"Có lịch mới?"}
    D -- "Không, quyết định hủy" --> E["WF-EVT-006"]
    D -- Có --> F{"Cùng venue & seat map, không trùng lịch?"}
    F -- Không --> F1["422 EVT_RESCHEDULE_VENUE_CHANGE / 409 EVT_VENUE_SCHEDULE_CONFLICT"]
    F -- Có --> G["Suất SCHEDULED, event PUBLISHED, refundDeadline = min(now+14d, newStart−48h)"]
    G --> H{"Khách phản hồi trước hạn?"}
    H -- "Yêu cầu hoàn" --> I["MOD-08 hoàn 100%, MOD-09 thu hồi vé"]
    H -- "Không phản hồi" --> J["Giữ vé, ghế không đổi (INV-011)"]
    G --> K["Organizer thêm đợt mở bán mới cho ghế còn lại"]
```

## WF-EVT-006 — Hủy sự kiện có vé đã bán

| Mục | Nội dung |
|---|---|
| Actor / Trigger | Organizer hoặc Admin khởi tạo; Admin/Super Admin phê duyệt qua engine MOD-01 (`EVENT_CANCELLATION`). Luồng liên module: [WF23 (WF-GEN-023)](../../07-workflows/wf23-event-postpone-cancel.md), [WF24 (WF-GEN-024)](../../07-workflows/wf24-bulk-refund.md) |
| Input | `reason`, `confirmationText`, `Idempotency-Key` |
| DB changes | INSERT `event_cancellation_requests`; performances ON_SALE → SALES_PAUSED; khi nhận `identity.approval.approved`: event + suất + phase → CANCELLED, event → REFUND_PROCESSING nếu có đơn PAID, request APPROVED; khuyến mãi → ENDED |
| Events | `catalog.event.cancelled`, `catalog.performance.cancelled` ×N, `catalog.event.refund_processing_started`; khi hoàn tất `catalog.event.archived` |
| Output | Lô hoàn tiền (PAY), vé REVOKED (TKT), tiến độ hiển thị ở báo cáo |
| Failure handling | Consumer lỗi → retry theo outbox; hoàn tiền lỗi từng giao dịch do PAY retry, EVT chỉ hiển thị `failedCount` (EC-EVT-017) |

```mermaid
flowchart TD
    A["Khởi tạo hủy"] --> B{"confirmationText khớp?"}
    B -- Không --> B1["422 EVT_CONFIRMATION_MISMATCH"]
    B -- Có --> C{"Đã có yêu cầu PENDING?"}
    C -- Có --> C1["409 EVT_CANCELLATION_PENDING"]
    C -- Không --> D{"Organizer và 0 đơn PAID?"}
    D -- Có --> H
    D -- Không --> E["Request PENDING_APPROVAL, tạm dừng bán"]
    E --> F{"Engine MOD-01: Admin ≠ người khởi tạo, không thuộc tổ chức?"}
    F -- Không --> F1["403"]
    F -- "Có, từ chối" --> G["REJECTED, bán vẫn tạm dừng chờ Organizer"]
    F -- "Có, duyệt" --> H["TX: CANCELLED, REFUND_PROCESSING nếu có đơn PAID + outbox"]
    H --> I["BKG: hủy đơn PENDING_PAYMENT, giải phóng hold"]
    H --> J["PAY: lô hoàn 100% đơn PAID"]
    H --> K["TKT: thu hồi vé"]
    H --> L["WRM: đóng phòng chờ"]
    J --> M{"Payment SUCCEEDED đến sau khi hủy?"}
    M -- Có --> N["PAY tự hoàn, không phát hành vé"]
    J --> O{"pending = 0?"}
    O -- Có --> P["Event ARCHIVED (BR-EVT-034)"]
```

## WF-EVT-007 — Kết thúc sự kiện

| Mục | Nội dung |
|---|---|
| Actor / Trigger | Job 5 phút; Organizer |
| DB changes | UPDATE `performances` IN_PROGRESS → COMPLETED; `events` IN_PROGRESS → COMPLETED nếu BR-EVT-030; sau 30 ngày → ARCHIVED (BR-EVT-033) |
| Events | `catalog.performance.completed`, `catalog.event.completed`, `catalog.event.archived` |
| Failure handling | Job idempotent; suất POSTPONED bị bỏ qua |

```mermaid
flowchart TD
    A["Job tick"] --> B["Suất IN_PROGRESS với endAt + 6h ≤ now"]
    B --> C["Suất → COMPLETED"]
    C --> D{"Mọi suất của event đã kết thúc và ≥1 COMPLETED?"}
    D -- Có --> E["Event → COMPLETED, outbox catalog.event.completed"]
    D -- Không --> F["Chờ suất khác"]
    G["Suất POSTPONED quá endAt cũ"] --> H["Không xử lý (EC-EVT-008)"]
```

## WF-EVT-008 — Cập nhật báo cáo (projection)

| Mục | Nội dung |
|---|---|
| Actor / Trigger | Consumer nội bộ EVT nhận events |
| Input | `booking.hold.created/released/expired/converted`, `booking.order.paid`, `booking.seat.blocked/unblocked`, `payment.refund.succeeded/failed`, `ticket.ticket.checked_in` |
| DB changes | UPSERT `performance_sales_stats` (tăng/giảm bộ đếm), `last_event_id`, `as_of`; bảng `processed_events` chống xử lý trùng |
| Recovery | Projection sai lệch → job dựng lại từ `InventoryQueryService` (BKG) và PAY (nguồn sự thật), so sánh và ghi đè; chạy hằng đêm + theo yêu cầu Operator |

```mermaid
flowchart LR
    BKG["booking.*"] --> C["EVT ReportProjector"]
    PAY["payment.refund.*"] --> C
    TKT["ticket.ticket.checked_in"] --> C
    C --> D{"eventId đã xử lý?"}
    D -- Có --> E["Bỏ qua"]
    D -- Không --> F["UPSERT performance_sales_stats + processed_events (1 TX)"]
    G["Job dựng lại"] --> F
```

## WF-EVT-009 — Khám phá → theo dõi → thông báo mở bán

Luồng liên module: [WF06 (WF-GEN-006)](../../07-workflows/wf06-event-discovery.md).

| Mục | Nội dung |
|---|---|
| Actor / Trigger | Guest/Customer mở trang chủ, tìm kiếm; Scheduler mở đợt |
| Input | Bộ lọc tìm kiếm; `eventId`, `performanceId?` khi đăng ký |
| DB changes | UPSERT `event_favorites` / `event_follows`; INSERT `sale_subscriptions`; khi đợt mở: `sale_subscriptions` → NOTIFIED |
| Events | Consume `catalog.sales_phase.opened` (nội bộ); yêu cầu gửi tới MOD-14 (template `SALE_REMINDER`, `SALE_OPENING`, `ORGANIZER_NEW_EVENT`) |
| Output | Kết quả tìm kiếm; thông báo đến khách |
| Failure handling | MOD-14 lỗi → retry theo outbox, khóa `subscriptionId + phaseId` chống trùng (EC-EVT-019); không chặn mở bán |

```mermaid
flowchart TD
    A["Khách mở trang chủ hoặc tìm kiếm"] --> B["API-EVT-042 / API-EVT-014 (cache 30s)"]
    B --> C["Mở chi tiết sự kiện"]
    C --> D{"Đã đăng nhập?"}
    D -- Không --> D1["Chuyển đăng nhập (MOD-01)"]
    D -- Có --> E["Yêu thích / theo dõi BTC / đăng ký mở bán"]
    E --> F{"Còn đợt tương lai?"}
    F -- Không --> F1["409 EVT_SUBSCRIPTION_NOT_ALLOWED"]
    F -- Có --> G["sale_subscriptions ACTIVE"]
    G --> H["Scheduler: 30 phút trước đợt"]
    H --> I["Yêu cầu MOD-14 gửi SALE_REMINDER"]
    I --> J["Đợt mở: catalog.sales_phase.opened"]
    J --> K["Yêu cầu MOD-14 gửi SALE_OPENING, đăng ký NOTIFIED"]
```

## WF-EVT-010 — Tổng hợp trạng thái và vòng đời đến lưu trữ

Luồng liên module: [WF23 (WF-GEN-023)](../../07-workflows/wf23-event-postpone-cancel.md), [WF24 (WF-GEN-024)](../../07-workflows/wf24-bulk-refund.md), [WF30 (WF-GEN-030)](../../07-workflows/wf30-post-event-analysis.md).

| Mục | Nội dung |
|---|---|
| Actor / Trigger | Mọi chuyển trạng thái suất; job bắt đầu/kết thúc/lưu trữ; `payment.refund.*` |
| DB changes | Update `performances` + tính lại `events.status` trong cùng transaction (BR-EVT-031); `started_at`, `archived_at`, `refund_processing_started_at` |
| Events | `catalog.performance.started`, `catalog.performance.completed`, `catalog.event.completed`, `catalog.event.refund_processing_started`, `catalog.event.archived`; WebSocket `catalog.sales_state_changed` (`level=EVENT`) |
| Failure handling | Job idempotent (update có điều kiện); projection hoàn tiền trễ → giữ REFUND_PROCESSING, không lưu trữ sớm |

```mermaid
flowchart TD
    A["Suất đổi trạng thái"] --> B["Khóa dòng events"]
    B --> C{"Có suất ON_SALE?"}
    C -- Có --> C1["Event ON_SALE (nếu không tạm dừng cấp sự kiện)"]
    C -- Không --> D{"Có suất IN_PROGRESS?"}
    D -- Có --> D1["Event IN_PROGRESS"]
    D -- Không --> E{"Mọi suất COMPLETED hoặc CANCELLED và đã từng diễn?"}
    E -- Có --> E1["Event COMPLETED"]
    E -- Không --> F{"Còn suất SCHEDULED có đợt tương lai?"}
    F -- Có --> F1["Giữ trạng thái hiện tại"]
    F -- Không --> F2["Event SALES_CLOSED"]
    E1 --> G["Sau 30 ngày: ARCHIVED"]
    H["Hủy có hiệu lực"] --> I{"Có đơn PAID?"}
    I -- Có --> J["REFUND_PROCESSING"]
    J --> K{"pending = 0?"}
    K -- Có --> L["ARCHIVED"]
    K -- Không --> J
    I -- Không --> M["CANCELLED, sau đó ARCHIVED"]
```

## WF-EVT-011 — Đợt mở bán theo quota và chuyển vé còn lại

Luồng liên module: [WF05 (WF-GEN-005)](../../07-workflows/wf05-sales-configuration.md).

| Mục | Nội dung |
|---|---|
| Actor / Trigger | Scheduler (`endsAt`), Organizer (đóng sớm API-EVT-078) |
| DB changes | `sales_phases` ENDED + `closed_reason`; đợt kế tiếp cộng `rolled_over_quantity` vào quota hiệu lực |
| Events | `catalog.sales_phase.closed`, `catalog.sales_phase.opened` |
| Failure handling | Rollover trong cùng transaction với kết thúc đợt; chạy lại không cộng lần hai (kiểm tra `status='ACTIVE'`) |

```mermaid
flowchart TD
    A["Đợt tới endsAt hoặc đóng sớm"] --> B["Đọc số đã cam kết theo hạng (BKG, theo sales_phase_id)"]
    B --> C["Còn lại = quota + phần nhận chuyển - đã cam kết"]
    C --> D{"rolloverPolicy = ROLL_TO_NEXT và có đợt kế tiếp?"}
    D -- Có --> E["Cộng vào quota đợt kế tiếp"]
    D -- Không --> F["Không chuyển"]
    E --> G["Đợt ENDED + outbox catalog.sales_phase.closed"]
    F --> G
    G --> H{"Còn đợt kế tiếp?"}
    H -- Có --> I["Suất SALES_PAUSED BETWEEN_PHASES chờ đợt sau"]
    H -- Không --> J["Suất SALES_CLOSED"]
```

## WF-EVT-012 — Vé mời

| Mục | Nội dung |
|---|---|
| Actor / Trigger | Organizer (SCR-EVT-023) |
| Input | Ghế/số lượng kho mời; danh sách khách; `Idempotency-Key` |
| DB changes | `tier_quotas.invitation_quota`; INSERT `event_invitations`; BKG: ghế AVAILABLE → RESERVED → SOLD (đơn 0 đồng) |
| Events | `catalog.invitation.requested`, `catalog.invitation.revoked`; consume `ticket.ticket.issued` |
| Failure handling | `reserveSeats` all-or-nothing; phát hành lỗi → FAILED, ghế trả về kho; gửi lại cùng key → kết quả cũ |

```mermaid
flowchart TD
    A["Chọn kho mời"] --> B{"≤ invitation.max_ratio?"}
    B -- Không --> B1["422 EVT_INVITATION_QUOTA_EXCEEDED"]
    B -- Có --> C["BKG reserveSeats (AVAILABLE sang RESERVED)"]
    C --> D{"Mọi ghế thành công?"}
    D -- Không --> D1["409 EVT_INVITATION_SEAT_UNAVAILABLE, không ghế nào đổi"]
    D -- Có --> E["Phát hành lời mời (Idempotency-Key)"]
    E --> F["PENDING_ISSUE + outbox"]
    F --> G["BKG đơn 0 đồng, ghế SOLD"]
    G --> H["TKT phát hành vé"]
    H --> I["ISSUED, MOD-14 gửi email"]
```

## WF-EVT-013 — Khuyến mãi: cấu hình → duyệt → kích hoạt → thống kê

Luồng liên module: [WF12 (WF-GEN-012)](../../07-workflows/wf12-order-voucher.md) (áp dụng mã khi đặt vé thuộc PRC).

| Mục | Nội dung |
|---|---|
| Actor / Trigger | Organizer tạo/gửi; Accountant duyệt (engine MOD-01); Scheduler kích hoạt/kết thúc |
| DB changes | `promotions`, `vouchers` (chỉ cấu hình); `promotion_stats` (projection) |
| Events | `catalog.promotion.activated` (canonical), `catalog.promotion.updated/suspended/ended`, `catalog.voucher.disabled`; consume `identity.approval.*`, `pricing.voucher.redeemed`, `booking.order.paid/cancelled` |
| Failure handling | PRC nạp cấu hình qua event idempotent theo `version`; projection lệch → đối soát hằng đêm với `voucher_redemptions` |

```mermaid
flowchart TD
    A["Organizer tạo chương trình DRAFT"] --> B["Phát mã (Idempotency-Key)"]
    B --> C["Gửi kích hoạt"]
    C --> D{"Ngân sách ≥ ngưỡng của tổ chức?"}
    D -- Có --> E["PENDING_APPROVAL, approval request PROMOTION_BUDGET"]
    E --> F{"Accountant khác người tạo duyệt?"}
    F -- "Từ chối" --> F1["DRAFT kèm lý do"]
    F -- "Duyệt" --> G["SCHEDULED"]
    D -- Không --> G
    G --> H["validFrom: ACTIVE, catalog.promotion.activated"]
    H --> I["PRC áp dụng mã, pricing.voucher.redeemed"]
    I --> J["Projection promotion_stats"]
    H --> K{"validUntil, hết ngân sách, sự kiện hủy?"}
    K -- Có --> L["ENDED"]
```

## WF-EVT-014 — Khách hàng bị ảnh hưởng khi đổi lịch/hủy suất

Luồng liên module: [WF23 (WF-GEN-023)](../../07-workflows/wf23-event-postpone-cancel.md).

| Mục | Nội dung |
|---|---|
| Actor / Trigger | Organizer hoãn/dời lịch/hủy suất |
| DB changes | `performances.change_options` |
| Events | `catalog.performance.postponed` (kèm lựa chọn), `catalog.performance.cancelled`; MOD-14 gửi `PERFORMANCE_RESCHEDULED`/`PERFORMANCE_CANCELLED` |
| Output | Thông báo cho chủ vé hiện tại; phản hồi của khách xử lý ở MOD-12 (đổi suất) và MOD-08 (hoàn tiền) |
| Failure handling | Thông báo lỗi → retry theo outbox; khách không phản hồi → giữ vé (hoãn) hoặc hoàn 100% (hủy) |

```mermaid
flowchart TD
    A["Organizer hoãn hoặc hủy suất"] --> B["API-EVT-070: tác động tổng hợp"]
    B --> C{"Hủy hay hoãn?"}
    C -- "Hủy" --> D["Lựa chọn duy nhất: hoàn 100%"]
    C -- "Hoãn" --> E["Chọn KEEP, REFUND, EXCHANGE + hạn phản hồi"]
    E --> F{"Hợp lệ (BR-EVT-047)?"}
    F -- Không --> F1["422 EVT_CHANGE_OPTION_INVALID"]
    F -- Có --> G["Lưu change_options + outbox"]
    D --> G
    G --> H["MOD-14 thông báo chủ vé hiện tại"]
    H --> I["Khách chọn: MOD-12 đổi suất / MOD-08 hoàn tiền"]
```

## WF-EVT-015 — Lịch địa điểm và bảo trì

Luồng liên module: [WF04 (WF-GEN-004)](../../07-workflows/wf04-venue-seat-map-design.md).

| Mục | Nội dung |
|---|---|
| Actor / Trigger | Venue Manager / Organizer thêm mục lịch |
| DB changes | INSERT `venue_schedules`; với bảo trì theo khu trùng suất đang bán: BKG chuyển ghế AVAILABLE → MAINTENANCE |
| Events | `catalog.venue.updated`; MOD-12 nhận danh sách ghế HELD/SOLD bị ảnh hưởng |
| Failure handling | Advisory lock theo venue chung với tạo suất; BKG lỗi → không lưu mục lịch (bù trừ theo `requestId`) |

```mermaid
flowchart TD
    A["Thêm mục lịch"] --> B["Advisory lock venue"]
    B --> C{"Trùng suất hoặc mục khác?"}
    C -- "Trùng, toàn địa điểm" --> C1["409 EVT_VENUE_MAINTENANCE_CONFLICT"]
    C -- "Trùng, theo khu" --> D{"acknowledgeImpact?"}
    D -- Không --> D1["409 kèm impact"]
    D -- Có --> E["BKG: ghế AVAILABLE của khu sang MAINTENANCE"]
    E --> F["Ghế đã cam kết chuyển MOD-12"]
    C -- Không --> G["Lưu mục lịch ACTIVE"]
    F --> G
```

## WF-EVT-016 — Gắn lại seat map version cho suất đã mở bán

Luồng liên module: [WF21 (WF-GEN-021)](../../07-workflows/wf21-seat-map-change-after-sale.md).

| Mục | Nội dung |
|---|---|
| Actor / Trigger | Organizer, sau khi yêu cầu thay đổi sơ đồ MOD-03 được duyệt qua engine MOD-01 |
| DB changes | `performances.seat_map_version_id`, `seat_map_change_request_id`, `seat_map_rebound_at`; suất SALES_PAUSED (`SEAT_MAP_CHANGE`) |
| Events | Consume `venue.seat_map_version.change_requested`; publish `catalog.performance.seat_map_rebound` (nội bộ) |
| Failure handling | Thiếu điều kiện → 409, giữ version cũ; `confirmChangeApplied` lỗi → retry idempotent |

```mermaid
flowchart TD
    A["venue.seat_map_version.change_requested"] --> B["Khóa đổi hạng/holdback các suất liên quan"]
    B --> C["Organizer gọi API-EVT-091"]
    C --> D{"Yêu cầu MOD-03 APPROVED?"}
    D -- Không --> D1["409 EVT_SEAT_MAP_LOCKED"]
    D -- Có --> E{"Cần phục hồi và MOD-12 chưa thực thi xong?"}
    E -- Có --> E1["409 EVT_SEAT_MAP_REBIND_NOT_READY"]
    E -- Không --> F["TX: suất SALES_PAUSED, version mới, outbox"]
    F --> G["BKG tái tạo performance_seats"]
    G --> H["MOD-03 confirmChangeApplied"]
    H --> I["Organizer tiếp tục bán"]
```

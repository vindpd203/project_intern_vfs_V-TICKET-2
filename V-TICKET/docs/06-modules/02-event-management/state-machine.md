# State Machines — MOD-02 EVT

> Event (14 trạng thái theo đặc tả v2) và Performance theo [domain-model.md §3.1–3.2](../../08-system-design/domain-model.md); trạng thái bán của Event **tổng hợp** từ Performance trong cùng transaction (BR-EVT-031), các quy tắc đồng bộ khác ở BR-EVT-030. Sales Phase, Cancellation Request, Promotion, Invitation, Sale Subscription, Venue Schedule Entry là state machine nội bộ module.
> Mọi chuyển không có trong bảng → `409 EVT_INVALID_STATE_TRANSITION` (BR-EVT-025). Cập nhật luôn có điều kiện `WHERE status=:from AND version=:v`.

## 1. Event (`events.status`) — 14 trạng thái (đặc tả v2)

| Trạng thái | Ý nghĩa | Loại |
|---|---|---|
| `DRAFT` | Đang cấu hình | Khởi tạo |
| `PENDING_REVIEW` | Chờ duyệt (approval request `EVENT_REVIEW` ở engine MOD-01), khóa sửa | — |
| `REJECTED` | Bị từ chối, có lý do | — |
| `APPROVED` | Đã duyệt, chưa công khai | — |
| `PUBLISHED` | Công khai; chưa có suất nào đang bán | — |
| `ON_SALE` | ≥ 1 suất đang bán (tổng hợp, BR-EVT-031) | — |
| `SALES_PAUSED` | Tạm dừng bán **cấp sự kiện** (BR-EVT-054) | — |
| `SALES_CLOSED` | Không còn suất đang/sắp bán | — |
| `IN_PROGRESS` | Suất đầu tiên đã bắt đầu (BR-EVT-032) | — |
| `COMPLETED` | Mọi suất COMPLETED/CANCELLED | — |
| `POSTPONED` | Tạm hoãn | — |
| `CANCELLED` | Đã hủy (không đảo ngược) | — |
| `REFUND_PROCESSING` | Đang hoàn tiền sau hủy (BR-EVT-034) | — |
| `ARCHIVED` | Lưu trữ, chỉ đọc, ẩn khỏi khám phá (BR-EVT-033) | Kết thúc |

```mermaid
stateDiagram-v2
    [*] --> DRAFT : create
    DRAFT --> PENDING_REVIEW : submit
    PENDING_REVIEW --> APPROVED : approval_approved
    PENDING_REVIEW --> REJECTED : approval_rejected
    REJECTED --> DRAFT : edit
    APPROVED --> DRAFT : material_change
    APPROVED --> PUBLISHED : publish
    PUBLISHED --> ON_SALE : first_performance_on_sale
    ON_SALE --> SALES_PAUSED : event_pause
    SALES_PAUSED --> ON_SALE : event_resume
    ON_SALE --> SALES_CLOSED : no_performance_selling
    SALES_PAUSED --> SALES_CLOSED : no_performance_selling
    ON_SALE --> IN_PROGRESS : first_performance_started
    SALES_PAUSED --> IN_PROGRESS : first_performance_started
    SALES_CLOSED --> IN_PROGRESS : first_performance_started
    IN_PROGRESS --> COMPLETED : all_performances_done
    COMPLETED --> ARCHIVED : archive
    PUBLISHED --> POSTPONED : postpone
    ON_SALE --> POSTPONED : postpone
    SALES_PAUSED --> POSTPONED : postpone
    SALES_CLOSED --> POSTPONED : postpone
    POSTPONED --> PUBLISHED : reschedule
    DRAFT --> CANCELLED : cancel
    PENDING_REVIEW --> CANCELLED : cancel
    APPROVED --> CANCELLED : cancel
    REJECTED --> CANCELLED : cancel
    PUBLISHED --> CANCELLED : cancel
    ON_SALE --> CANCELLED : cancel
    SALES_PAUSED --> CANCELLED : cancel
    SALES_CLOSED --> CANCELLED : cancel
    POSTPONED --> CANCELLED : cancel
    CANCELLED --> REFUND_PROCESSING : has_paid_orders
    REFUND_PROCESSING --> ARCHIVED : refunds_settled
    CANCELLED --> ARCHIVED : no_paid_orders
    ARCHIVED --> [*]
```

| Từ | Đến | Actor | Guard | Side effects |
|---|---|---|---|---|
| — | DRAFT | Organizer | BR-EVT-001 | Policy mặc định v1 |
| DRAFT | PENDING_REVIEW | Organizer | BR-EVT-002, BR-EVT-001 | `submitted_at`; approval request `EVENT_REVIEW` (BR-EVT-035); `catalog.event.submitted` |
| PENDING_REVIEW | APPROVED | Hệ thống (nhận `identity.approval.approved`) | `subjectVersion` = version; SOD-03 do engine MOD-01 kiểm tra | `event_reviews`; `catalog.event.approved` |
| PENDING_REVIEW | REJECTED | Hệ thống (nhận `identity.approval.rejected`) | Lý do ≥ 20 ký tự (BR-EVT-020) | `event_reviews`; `catalog.event.rejected` (canonical từ đặc tả v2) |
| REJECTED | DRAFT | Organizer | Lần sửa đầu tiên | — |
| APPROVED | DRAFT | Organizer | Thay đổi trọng yếu (BR-EVT-004) | Cảnh báo cần duyệt lại. **Tinh chỉnh của module**, chưa có trong domain-model §3.1 |
| APPROVED | PUBLISHED | Organizer / job hẹn giờ | BR-EVT-014 | `published_at`; `catalog.event.published` |
| PUBLISHED | ON_SALE | Hệ thống | ≥ 1 suất ON_SALE (BR-EVT-031) | `catalog.sales_state_changed` (`level=EVENT`) |
| ON_SALE | SALES_PAUSED | Organizer / Operator | BR-EVT-054; lý do | Suất ON_SALE → SALES_PAUSED (`EVENT_PAUSE`) |
| SALES_PAUSED | ON_SALE | Organizer / Operator | BR-EVT-054 | Chỉ suất `EVENT_PAUSE` mở lại |
| ON_SALE, SALES_PAUSED | SALES_CLOSED | Hệ thống | Không còn suất ON_SALE/SALES_PAUSED và không còn suất SCHEDULED có đợt tương lai (BR-EVT-031 — cách hiểu của module) | — |
| ON_SALE, SALES_PAUSED, SALES_CLOSED | IN_PROGRESS | Hệ thống | Suất đầu tiên IN_PROGRESS (BR-EVT-032) | — |
| IN_PROGRESS | COMPLETED | Job / Organizer | Mọi suất COMPLETED/CANCELLED (BR-EVT-030 (c)) | `catalog.event.completed` |
| COMPLETED | ARCHIVED | Job (sau `event.archive_after_days` = 30) / Organizer | BR-EVT-033 | `archived_at`; `catalog.event.archived` |
| PUBLISHED, ON_SALE, SALES_PAUSED, SALES_CLOSED | POSTPONED | Organizer | BR-EVT-016 | Suất chưa kết thúc → POSTPONED; khuyến mãi ACTIVE → SUSPENDED; `catalog.event.postponed` |
| POSTPONED | PUBLISHED | Organizer (dời lịch) | Không còn suất POSTPONED (BR-EVT-030) | `refund_deadline`; `catalog.event.postponed` (lịch mới); bán mở lại theo suất |
| DRAFT, PENDING_REVIEW, APPROVED, REJECTED, PUBLISHED, ON_SALE, SALES_PAUSED, SALES_CLOSED, POSTPONED | CANCELLED | Organizer / Admin (sau phê duyệt `EVENT_CANCELLATION` nếu có đơn PAID) | BR-EVT-017, BR-EVT-018 | Mọi suất chưa kết thúc → CANCELLED; khuyến mãi → ENDED; `cancelled_at`; `catalog.event.cancelled` |
| CANCELLED | REFUND_PROCESSING | Hệ thống (cùng transaction với hủy) | Đơn PAID > 0 (BR-EVT-034) | `refund_processing_started_at`; `catalog.event.refund_processing_started` |
| REFUND_PROCESSING | ARCHIVED | Job | `refundProgress.pending = 0`, refund lỗi đã xử lý thủ công | `catalog.event.archived` |
| CANCELLED | ARCHIVED | Job / Organizer | Không có đơn PAID (BR-EVT-033) | `catalog.event.archived` |

**Không hợp lệ (ví dụ):** IN_PROGRESS → CANCELLED (sự cố khi đang diễn ra đi qua MOD-12, hủy từng suất còn lại); PUBLISHED → APPROVED/DRAFT ("gỡ công khai" không hỗ trợ — dùng hoãn hoặc hủy); SALES_CLOSED → ON_SALE; COMPLETED → CANCELLED (hoàn tiền sau sự kiện thuộc tranh chấp MOD-08/12); ARCHIVED → bất kỳ.
**Recovery:** từ chối nhầm → Organizer nộp lại; hủy là không đảo ngược — sai sót xử lý bằng sự kiện mới + bồi hoàn theo quy trình MOD-08/MOD-12; tra cứu lịch sử qua MOD-20.

## 2. Performance (`performances.status`)

| Trạng thái | Ý nghĩa | Loại |
|---|---|---|
| `SCHEDULED` | Đã lên lịch, chưa/không trong đợt bán | Khởi tạo |
| `ON_SALE` | Đang trong đợt mở bán | — |
| `SALES_PAUSED` | Tạm dừng (`pause_reason`: BETWEEN_PHASES, MANUAL, EMERGENCY, CANCELLATION_PENDING, EVENT_PAUSE, SEAT_MAP_CHANGE) | — |
| `SALES_CLOSED` | Đóng bán | — |
| `IN_PROGRESS` | Đang diễn ra (BR-EVT-032) | — |
| `POSTPONED` | Tạm hoãn (`postponed_from_status` lưu trạng thái trước) | — |
| `COMPLETED` | Đã diễn | Kết thúc |
| `CANCELLED` | Đã hủy | Kết thúc |

"Sold out" là **thuộc tính dẫn xuất** (không còn ghế AVAILABLE trong BKG), không phải trạng thái.

```mermaid
stateDiagram-v2
    [*] --> SCHEDULED : create
    SCHEDULED --> ON_SALE : phase_started
    ON_SALE --> SALES_PAUSED : pause
    SALES_PAUSED --> ON_SALE : resume
    ON_SALE --> SALES_CLOSED : close
    SALES_PAUSED --> SALES_CLOSED : close
    SALES_CLOSED --> IN_PROGRESS : start_at_reached
    ON_SALE --> IN_PROGRESS : start_with_onsite_sales
    SALES_PAUSED --> IN_PROGRESS : start_with_onsite_sales
    IN_PROGRESS --> COMPLETED : end_plus_6h
    SCHEDULED --> POSTPONED : postpone
    ON_SALE --> POSTPONED : postpone
    SALES_PAUSED --> POSTPONED : postpone
    SALES_CLOSED --> POSTPONED : postpone
    POSTPONED --> SCHEDULED : reschedule
    SCHEDULED --> CANCELLED : cancel
    ON_SALE --> CANCELLED : cancel
    SALES_PAUSED --> CANCELLED : cancel
    SALES_CLOSED --> CANCELLED : cancel
    POSTPONED --> CANCELLED : cancel
    COMPLETED --> [*]
    CANCELLED --> [*]
```

| Từ | Đến | Actor | Guard | Side effects |
|---|---|---|---|---|
| — | SCHEDULED | Organizer | BR-EVT-006, 007, 008, 046 | — |
| SCHEDULED | ON_SALE | Scheduler | Event ∈ {PUBLISHED, ON_SALE}; phase bắt đầu (BR-EVT-014) | Lần đầu: `first_sales_opened_at`, BKG pre-materialize; `catalog.performance.sales_opened`, `catalog.sales_phase.opened`; tính lại event (BR-EVT-031) |
| ON_SALE | SALES_PAUSED | Scheduler (giữa đợt), Organizer, Operator (EMERGENCY), hệ thống (yêu cầu hủy chờ duyệt; tạm dừng cấp sự kiện; gắn lại sơ đồ BR-EVT-062) | Lý do bắt buộc với MANUAL/EMERGENCY/EVENT_PAUSE | `catalog.performance.sales_paused` |
| SALES_PAUSED | ON_SALE | Scheduler (đợt kế), Organizer, Operator (chỉ EMERGENCY do mình đặt) | Có phase ACTIVE; không có yêu cầu hủy PENDING; sự kiện không SALES_PAUSED trừ khi đang tiếp tục cấp sự kiện | `catalog.performance.sales_opened` |
| ON_SALE, SALES_PAUSED | SALES_CLOSED | Scheduler (hết đợt cuối / tới `startAt` khi không bán tại chỗ), Organizer | — | `catalog.performance.sales_closed`; BKG từ chối hold mới |
| SALES_CLOSED | IN_PROGRESS | Job (tới `startAt`) | Không còn yêu cầu hủy PENDING (EC-EVT-010) | `started_at`; `catalog.performance.started` |
| ON_SALE, SALES_PAUSED | IN_PROGRESS | Job (tới `startAt`) | `allow_onsite_sales = true` | Đợt ACTIVE tiếp tục tới `endsAt`; `catalog.performance.started` |
| IN_PROGRESS | COMPLETED | Job (`endAt + 6h`), Organizer (sau `endAt`) | BR-EVT-019 | `catalog.performance.completed`; có thể kéo event → COMPLETED |
| SCHEDULED, ON_SALE, SALES_PAUSED, SALES_CLOSED | POSTPONED | Organizer | BR-EVT-016 | Phase ACTIVE → ENDED; `catalog.performance.postponed` |
| POSTPONED | SCHEDULED | Organizer | Lịch mới hợp lệ, cùng venue/seat map | `refund_deadline`; `catalog.performance.postponed` (kèm `newStartAt`) |
| Mọi trạng thái trước IN_PROGRESS | CANCELLED | Organizer/Admin | BR-EVT-017, BR-EVT-018 | `catalog.performance.cancelled`; nếu là suất cuối → event CANCELLED |

Gắn lại seat map version (BR-EVT-062) **không** là chuyển trạng thái: suất ở SALES_PAUSED (`SEAT_MAP_CHANGE`) trong lúc gắn lại, phát `catalog.performance.seat_map_rebound`.

**Không hợp lệ:** SCHEDULED → SALES_CLOSED/IN_PROGRESS/COMPLETED (phải qua bán hoặc hủy — EC-EVT-032); SALES_CLOSED → ON_SALE; SALES_CLOSED → COMPLETED (phải qua IN_PROGRESS); POSTPONED → COMPLETED; IN_PROGRESS → CANCELLED (qua MOD-12).
**Recovery:** job trễ → chạy bù theo thứ tự (EC-EVT-007); tạm dừng khẩn cấp nhầm → resume.

## 3. Sales Phase (`sales_phases.status`) — nội bộ

```mermaid
stateDiagram-v2
    [*] --> SCHEDULED : create
    SCHEDULED --> ACTIVE : starts_at_reached
    ACTIVE --> ENDED : ends_at_or_closed_or_postponed
    SCHEDULED --> CANCELLED : delete_or_event_cancelled
    ACTIVE --> CANCELLED : event_cancelled
    ENDED --> [*]
    CANCELLED --> [*]
```

Guard: chỉ SCHEDULED được sửa tự do/xóa; ACTIVE chỉ được kéo dài `endsAt` hoặc đóng sớm (API-EVT-078); ENDED/CANCELLED bất biến. Phase chỉ ACTIVE khi event ∈ {PUBLISHED, ON_SALE}. Khi ENDED: ghi `closed_reason` (TIME_ENDED, MANUAL_CLOSE, POSTPONED, QUOTA_EXHAUSTED) và chuyển phần quota còn lại sang đợt kế tiếp nếu `ROLL_TO_NEXT` (BR-EVT-053), phát `catalog.sales_phase.closed`.

## 4. Event Cancellation Request (`event_cancellation_requests.status`) — nội bộ

```mermaid
stateDiagram-v2
    [*] --> PENDING_APPROVAL : request_with_paid_orders
    [*] --> APPROVED : organizer_no_paid_orders
    PENDING_APPROVAL --> APPROVED : approval_approved
    PENDING_APPROVAL --> REJECTED : approval_rejected
    PENDING_APPROVAL --> WITHDRAWN : requester_withdraw
    APPROVED --> [*]
    REJECTED --> [*]
    WITHDRAWN --> [*]
```

| Từ | Đến | Actor | Guard | Side effects |
|---|---|---|---|---|
| — | PENDING_APPROVAL | Organizer/Admin | BR-EVT-018 | Approval request `EVENT_CANCELLATION` ở engine MOD-01 (`approval_request_id`); suất ON_SALE → SALES_PAUSED (`CANCELLATION_PENDING`) |
| — | APPROVED | Organizer | 0 đơn PAID | Event CANCELLED ngay |
| PENDING_APPROVAL | APPROVED | Hệ thống (nhận `identity.approval.approved`) | Engine kiểm tra ≠ requester, SOD-03 (BR-EVT-003) | Event CANCELLED (→ REFUND_PROCESSING nếu có đơn PAID) + outbox |
| PENDING_APPROVAL | REJECTED | Hệ thống (nhận `identity.approval.rejected`) | Lý do | Thông báo (MOD-14); bán vẫn tạm dừng |
| PENDING_APPROVAL | WITHDRAWN | Requester | — | Bán vẫn tạm dừng, Organizer tự tiếp tục |

Không có hạn tự động: yêu cầu vẫn quyết định được sau giờ diễn (EC-EVT-010).

## 5. Promotion (`promotions.status`) — nội bộ (đặc tả v2, cấu hình chuyển từ PRC)

```mermaid
stateDiagram-v2
    [*] --> DRAFT : create
    DRAFT --> PENDING_APPROVAL : submit_over_threshold
    DRAFT --> SCHEDULED : submit
    PENDING_APPROVAL --> SCHEDULED : approval_approved
    PENDING_APPROVAL --> DRAFT : approval_rejected
    SCHEDULED --> ACTIVE : valid_from_reached
    ACTIVE --> SUSPENDED : suspend_or_event_postponed
    SUSPENDED --> ACTIVE : resume
    ACTIVE --> ENDED : valid_until_or_budget_or_end
    SUSPENDED --> ENDED : end
    DRAFT --> CANCELLED : cancel
    SCHEDULED --> CANCELLED : cancel
    ENDED --> [*]
    CANCELLED --> [*]
```

| Từ | Đến | Actor | Guard | Side effects |
|---|---|---|---|---|
| — | DRAFT | Organizer | BR-EVT-055 (≤ 15 chương trình chưa kết thúc) | — |
| DRAFT | PENDING_APPROVAL | Organizer | Ngân sách ≥ ngưỡng (BR-EVT-059) | Approval request `PROMOTION_BUDGET` |
| DRAFT | SCHEDULED | Organizer | Validation BR-EVT-056, 057 | — |
| PENDING_APPROVAL | SCHEDULED / DRAFT | Hệ thống (`identity.approval.*`) | Người duyệt ≠ người tạo | Lý do khi từ chối |
| SCHEDULED | ACTIVE | Scheduler | `validFrom` tới; sự kiện chưa CANCELLED/POSTPONED | `catalog.promotion.activated` |
| ACTIVE | SUSPENDED | Organizer / hệ thống (sự kiện hoãn) | Lý do | `catalog.promotion.suspended` |
| SUSPENDED | ACTIVE | Organizer / hệ thống (dời lịch) | Còn trong hiệu lực | `catalog.promotion.activated` |
| ACTIVE, SUSPENDED | ENDED | Scheduler (`validUntil`), PRC báo hết ngân sách/lượt, Organizer, hệ thống (sự kiện hủy) | — | `catalog.promotion.ended` |
| DRAFT, SCHEDULED | CANCELLED | Organizer | Chưa có lượt dùng | — |

Sau lượt dùng đầu tiên (`first_redeemed_at`), cấu hình ưu đãi bị khóa (BR-EVT-055). Bộ đếm lượt dùng thuộc PRC.

## 6. Event Invitation (`event_invitations.status`) — nội bộ

```mermaid
stateDiagram-v2
    [*] --> PENDING_ISSUE : issue_requested
    PENDING_ISSUE --> ISSUED : ticket_issued
    PENDING_ISSUE --> FAILED : issue_failed
    ISSUED --> REVOKED : revoke_before_start
    FAILED --> PENDING_ISSUE : retry
    ISSUED --> [*]
    REVOKED --> [*]
```

| Từ | Đến | Actor | Guard | Side effects |
|---|---|---|---|---|
| — | PENDING_ISSUE | Organizer | BR-EVT-049; `Idempotency-Key` | `catalog.invitation.requested` |
| PENDING_ISSUE | ISSUED | Hệ thống (`ticket.ticket.issued`) | — | Gửi email mời (MOD-14) |
| PENDING_ISSUE | FAILED | Hệ thống | BKG/TKT báo lỗi | Ghế trả về kho mời (RESERVED) |
| ISSUED | REVOKED | Organizer | Trước `startAt`; vé chưa check-in | `catalog.invitation.revoked`; TKT thu hồi vé, BKG trả ghế về kho mời |

## 7. Sale Subscription (`sale_subscriptions.status`) — nội bộ

```mermaid
stateDiagram-v2
    [*] --> ACTIVE : subscribe
    ACTIVE --> NOTIFIED : sale_opened_notified
    ACTIVE --> CANCELLED : unsubscribe_or_event_cancelled
    NOTIFIED --> [*]
    CANCELLED --> [*]
```

Guard: chỉ tạo khi còn đợt tương lai (BR-EVT-039); sự kiện hoãn/hủy → CANCELLED và khách nhận thông báo hoãn/hủy thay vì nhắc mở bán.

## 8. Venue Schedule Entry (`venue_schedules.status`) — nội bộ

```mermaid
stateDiagram-v2
    [*] --> ACTIVE : create
    ACTIVE --> CANCELLED : cancel
    ACTIVE --> EXPIRED : hold_expired
    CANCELLED --> [*]
    EXPIRED --> [*]
```

Guard: tạo khi không trùng (BR-EVT-045); `EXPIRED` chỉ áp dụng cho loại `HOLD` sau `venue.hold_expire_days`; mục đã kết thúc không hủy được.

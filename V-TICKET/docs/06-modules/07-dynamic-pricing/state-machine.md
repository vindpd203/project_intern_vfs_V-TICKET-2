# State Machines — MOD-07 Dynamic Pricing Engine (PRC)

> Domain model chung chưa định nghĩa trạng thái cho thực thể PRC; các trạng thái dưới đây là **đề xuất của module**, cần bổ sung vào [domain-model.md](../../08-system-design/domain-model.md) khi chấp thuận.
> Đặc tả v2 (ADR-014): phê duyệt bảng giá và chính sách giá đi qua **engine phê duyệt chung MOD-01** — PRC giữ trạng thái `PENDING_APPROVAL` của đối tượng mình và phản ứng với `identity.approval.approved`/`identity.approval.rejected`. Vòng đời Promotion chuyển sang MOD-02 (§3). PRC chỉ đọc trạng thái suất diễn `ON_SALE` (14 trạng thái sự kiện/vòng đời suất diễn: domain-model §3.1–3.2) để quyết định chạy giá động.

## 1. Price Table version (`price_tables`)

```mermaid
stateDiagram-v2
    [*] --> DRAFT
    DRAFT --> PENDING_APPROVAL: publish_needs_approval
    DRAFT --> PUBLISHED: publish
    PENDING_APPROVAL --> PUBLISHED: approve
    PENDING_APPROVAL --> DRAFT: reject
    PUBLISHED --> SUPERSEDED: newer_version_published
    PUBLISHED --> ARCHIVED: performance_ended
    DRAFT --> DISCARDED: discard
    SUPERSEDED --> [*]
    ARCHIVED --> [*]
    DISCARDED --> [*]
```

| Từ | Đến | Actor | Guard | Side effects |
|---|---|---|---|---|
| — | DRAFT | Organizer | PERM-PRC-002 | audit |
| DRAFT | PUBLISHED | Organizer | Không cần duyệt (STATIC hoặc DYNAMIC đã duyệt trước, trần/sàn không đổi); BR-PRC-003 | Bản cũ SUPERSEDED; `price_history`; `pricing.price.changed` nếu giá đổi |
| DRAFT | PENDING_APPROVAL | Organizer | BR-PRC-013; `changeReason` khi thay giá đang bán | Tạo approval request ở MOD-01 (subject `PRICE_TABLE`); MOD-01/MOD-14 thông báo Accountant |
| PENDING_APPROVAL | PUBLISHED | System (consumer `identity.approval.approved`) | `approval_request_id` khớp; người duyệt ≠ người gửi | Như DRAFT → PUBLISHED |
| PENDING_APPROVAL | DRAFT | System (`identity.approval.rejected`) hoặc Organizer (rút) | Lý do từ chối lưu `approval_comment` | Thông báo Organizer (MOD-14) |
| PUBLISHED | SUPERSEDED | System | Phiên bản mới PUBLISHED | — |
| PUBLISHED | ARCHIVED | System | Performance `COMPLETED`/`CANCELLED` (`catalog.performance.cancelled`, `catalog.event.completed`) | — |
| DRAFT | DISCARDED | Organizer | — | — |

**Không hợp lệ:** sửa nội dung khi ≠ DRAFT; PUBLISHED→DRAFT; SUPERSEDED→PUBLISHED (muốn quay lại giá cũ = tạo phiên bản mới).
**Cờ vận hành** `pricing_frozen` không phải trạng thái, đổi được trên PUBLISHED (BR-PRC-027).

## 2. Price Lock (`price_locks`)

```mermaid
stateDiagram-v2
    [*] --> ACTIVE
    ACTIVE --> CONSUMED: hold_converted
    ACTIVE --> RELEASED: hold_released_or_expired
    CONSUMED --> [*]
    RELEASED --> [*]
```

| Từ | Đến | Guard | Side effects |
|---|---|---|---|
| — | ACTIVE | Trong transaction tạo hold; phiên bản giá khớp | — |
| ACTIVE | ACTIVE (gắn đơn) | BKG tạo đơn từ hold — `attachOrderSnapshot(tx, holdId, orderId, breakdown)` cùng transaction | Ghi `order_id`, `order_item_id`, `snapshot` một lần (FEAT-PRC-020); giá không đổi |
| ACTIVE | CONSUMED | Hold `CONVERTED` (cùng transaction BKG) | Giá đi vào `order_items` (đã ghi từ lúc tạo đơn) |
| ACTIVE | RELEASED | Hold `RELEASED`/`EXPIRED` (kể cả khi đơn `EXPIRED`/`CANCELLED`) | Lock biến thể `EARLY_BIRD` trả suất ở `pricing_usage_counters`; `snapshot` (nếu có) giữ làm lịch sử |

**Không hợp lệ:** đổi `list_price_vnd`; ACTIVE→ACTIVE với giá khác; ghi đè `snapshot` đã có; CONSUMED→RELEASED. Hold `PAYMENT_PENDING` (ghế `PAYMENT_PENDING`) không đổi trạng thái lock; hold loại `RECOVERY` (ghế `RECOVERY_HOLD`) không khóa giá qua PRC — giá do phương án phục hồi MOD-12 quyết định.

## 3. Promotion (`promotions`) — Deprecated (ADR-014) → MOD-02 §2.7

> Vòng đời khuyến mãi thuộc MOD-02 EVT (bảng `promotions` thuộc EVT). Sơ đồ dưới là đề xuất bản trước, giữ làm đầu vào cho MOD-02. PRC chỉ đọc trạng thái: `ACTIVE` → là ứng viên; trạng thái khác → loại khỏi ứng viên đơn mới, redemption `RESERVED` hiện có vẫn hoàn tất.

```mermaid
stateDiagram-v2
    [*] --> DRAFT
    DRAFT --> PENDING_APPROVAL: submit_over_threshold
    DRAFT --> SCHEDULED: submit
    PENDING_APPROVAL --> SCHEDULED: approve
    PENDING_APPROVAL --> DRAFT: reject
    SCHEDULED --> ACTIVE: valid_from_reached
    ACTIVE --> SUSPENDED: suspend
    SUSPENDED --> ACTIVE: resume
    ACTIVE --> ENDED: valid_until_or_end_early
    SUSPENDED --> ENDED: valid_until_reached
    SCHEDULED --> CANCELLED: cancel
    DRAFT --> CANCELLED: cancel
    ENDED --> [*]
    CANCELLED --> [*]
```

| Từ | Đến | Actor | Guard | Side effects |
|---|---|---|---|---|
| DRAFT | SCHEDULED / PENDING_APPROVAL | Organizer | BR-PRC-026 | — |
| PENDING_APPROVAL | SCHEDULED | Accountant | Người duyệt ≠ người tạo/gửi | — |
| SCHEDULED | ACTIVE | System | `now ≥ valid_from` | `pricing.promotion.activated` |
| ACTIVE | SUSPENDED | Organizer / Operator / Admin | `reason` | Loại khỏi ứng viên; RESERVED giữ |
| SUSPENDED | ACTIVE | Người đã đình chỉ hoặc Organizer (nếu Admin đình chỉ thì chỉ Admin) | `now < valid_until` | — |
| ACTIVE/SUSPENDED | ENDED | System / Organizer | Hết hạn hoặc kết thúc sớm | — |

"Hết lượt/hết ngân sách" là **thuộc tính dẫn xuất** (`pricing_usage_counters.used_quantity = quantity_limit` hoặc `used_budget_vnd` không đủ — giới hạn đọc từ MOD-02), không phải trạng thái — có thể "mở lại" khi redemption RELEASED.

## 4. Voucher Redemption (`voucher_redemptions`)

```mermaid
stateDiagram-v2
    [*] --> RESERVED
    RESERVED --> COMMITTED: order_paid
    RESERVED --> RELEASED: order_cancelled_or_expired
    COMMITTED --> REVERSED: order_refunded_and_restore_enabled
    COMMITTED --> [*]
    RELEASED --> [*]
    REVERSED --> [*]
```

| Từ | Đến | Guard | Side effects |
|---|---|---|---|
| — | RESERVED | Bộ đếm reserve thành công (cùng transaction tạo đơn) | — |
| RESERVED | COMMITTED | `booking.order.paid`; `WHERE status='RESERVED'` | `pricing.voucher.redeemed` |
| RESERVED | RELEASED | `booking.order.cancelled/expired` | Trả `used_count`, `used_quantity`, `used_budget_vnd` ở `pricing_usage_counters` |
| COMMITTED | REVERSED | Đơn `REFUNDED` toàn bộ (`payment.refund.succeeded`) và `promotion_terms_snapshot.restoreOnRefund = true` | Trả lượt |

**Không hợp lệ:** RELEASED→COMMITTED (đơn hết hạn rồi mới nhận event thanh toán → xử lý bởi luồng thanh toán muộn của MOD-08, không khôi phục ưu đãi tự động — EC-PRC-007); COMMITTED→RELEASED.

## 5. Pricing Policy (`pricing_policies`) — mới ở đặc tả v2

```mermaid
stateDiagram-v2
    [*] --> DRAFT
    DRAFT --> PENDING_APPROVAL: submit
    PENDING_APPROVAL --> DRAFT: rejected_or_withdrawn
    PENDING_APPROVAL --> APPROVED: approved
    APPROVED --> ACTIVE: effective_from_reached
    APPROVED --> RETIRED: performance_ended
    ACTIVE --> SUPERSEDED: newer_policy_activated
    ACTIVE --> RETIRED: retire_or_performance_ended
    DRAFT --> DISCARDED: discard
    SUPERSEDED --> [*]
    RETIRED --> [*]
    DISCARDED --> [*]
```

| Từ | Đến | Actor | Guard | Side effects |
|---|---|---|---|---|
| — | DRAFT | Organizer | PERM-PRC-021; validation §7 | audit |
| DRAFT | PENDING_APPROVAL | Organizer | PERM-PRC-022; chính sách hợp lệ | Tạo approval request ở MOD-01 (subject `PRICING_POLICY`), lưu `approval_request_id`; outbox `pricing.policy.submitted` (nội bộ) |
| PENDING_APPROVAL | DRAFT | System (`identity.approval.rejected`) / Organizer (rút) | `approval_request_id` khớp | Lưu `rejection_reason`; hủy request khi rút; `pricing.policy.rejected` (nội bộ); thông báo qua MOD-14 |
| PENDING_APPROVAL | APPROVED | System (`identity.approval.approved`) | `approval_request_id` khớp; `approved_by ≠ submitted_by` | Outbox `pricing.policy.approved` (canonical); audit |
| APPROVED | ACTIVE | System (job kích hoạt) | `now ≥ effective_from`; suất `ON_SALE` | Chính sách `ACTIVE` cũ của suất → SUPERSEDED (cùng transaction); `pricing.policy.activated` (nội bộ) |
| ACTIVE | SUPERSEDED | System | Chính sách khác của cùng suất được kích hoạt | — |
| ACTIVE | RETIRED | Organizer (PERM-PRC-024, lý do) / System | Ngừng thủ công, `effective_until` qua, hoặc suất `IN_PROGRESS`/`COMPLETED`/`CANCELLED` | Giá giữ ở mức hiện hành; ghi `price_adjustments` lý do `RETIRE`; `pricing.policy.retired` (nội bộ) |
| APPROVED | RETIRED | System | Suất kết thúc/hủy trước khi kích hoạt (EC-PRC-019) | Thông báo Organizer |
| DRAFT | DISCARDED | Organizer | — | — |

**Không hợp lệ:** DRAFT→ACTIVE hoặc DRAFT→APPROVED (bỏ qua phê duyệt — `PRC_POLICY_NOT_APPROVED`); sửa nội dung khi ≠ DRAFT (`PRC_POLICY_NOT_EDITABLE`); SUPERSEDED/RETIRED→ACTIVE (muốn dùng lại = sao chép thành DRAFT mới và duyệt lại); hai chính sách `ACTIVE` cho cùng suất (unique partial index).
**Recovery:** kết quả phê duyệt trùng/sai thứ tự bị bỏ qua nhờ điều kiện `status = 'PENDING_APPROVAL' AND approval_request_id = $id` (EC-PRC-020). Đóng băng giá (`pricing_frozen`) không đổi trạng thái chính sách — job chỉ bỏ qua và ghi `SKIPPED_FROZEN`.

## 6. Price Adjustment (`price_adjustments`)

Không có vòng đời: mỗi dòng bất biến, `outcome` (`APPLIED`, `CAPPED`, `SKIPPED_INTERVAL`, `SKIPPED_FROZEN`, `SKIPPED_INSUFFICIENT_DATA`, `MANUAL`) là kết quả tại thời điểm ghi, không chuyển đổi về sau.

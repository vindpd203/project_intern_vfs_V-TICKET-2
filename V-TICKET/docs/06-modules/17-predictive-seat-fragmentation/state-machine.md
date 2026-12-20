# State Machine — MOD-17 FRG

> FRG không sở hữu aggregate giao dịch (ghế, hold, đơn thuộc BKG — xem [domain-model.md](../../08-system-design/domain-model.md) §3). Tài liệu này mô tả vòng đời của 3 thực thể FRG sở hữu: **Fragmentation Snapshot**, **Fragmentation Recommendation** và **Fragmentation Alert** (thêm theo đặc tả v2). Policy (`fragmentation_policies`) chỉ có phiên bản tăng dần, không có trạng thái.

## 0. Cách FRG đọc trạng thái ghế (không sở hữu)

FRG chỉ **phân loại** 8 trạng thái `performance_seats.status` của BKG ([domain-model.md §3.4](../../08-system-design/domain-model.md#34-performance-seat-performance_seats--mod-04)), không gây ra chuyển trạng thái nào (BR-FRG-001, BR-FRG-003):

| Trạng thái ghế | Lớp trong FRG | Ghi chú |
|---|---|---|
| `AVAILABLE` | Trống (thuộc cụm ghế trống) | Ghế che khuất tầm nhìn vẫn là trống (thuộc tính, không phải trạng thái) |
| `HELD` | Đã chiếm (mặc định) | Trống khi `held_as_taken = false` |
| `PAYMENT_PENDING`, `RECOVERY_HOLD`, `SOLD` | Đã chiếm | Luôn là biên |
| `BLOCKED`, `MAINTENANCE`, `RESERVED` | Không bán được | Biên, không tính vào `availableEligible`; `BLOCKED/QUOTA` và `RESERVED` có biến thể "nếu mở lại" |

Mọi chuyển trạng thái ghế (ví dụ `AVAILABLE → RECOVERY_HOLD` khi RCV giữ ghế thay thế) chỉ làm FRG đánh dấu performance "dirty" qua `booking.seat.status_changed`/`booking.hold.*`.

## 1. Fragmentation Snapshot (`fragmentation_snapshots.status`)

```mermaid
stateDiagram-v2
    [*] --> PENDING
    PENDING --> RUNNING
    PENDING --> FAILED
    RUNNING --> COMPLETED
    RUNNING --> FAILED
    COMPLETED --> SUPERSEDED
    COMPLETED --> PURGED
    SUPERSEDED --> PURGED
    FAILED --> PURGED
    PURGED --> [*]
```

| Trạng thái | Ý nghĩa | Khởi tạo / Kết thúc |
|---|---|---|
| `PENDING` | Đã nhận yêu cầu, chờ worker | Khởi tạo |
| `RUNNING` | Worker đang đọc tồn kho và tính | — |
| `COMPLETED` | Snapshot mới nhất hợp lệ của performance; nội dung bất biến | — |
| `SUPERSEDED` | Đã có snapshot `COMPLETED` mới hơn; vẫn đọc được (lịch sử) | — |
| `FAILED` | Lỗi, có `failure_reason` | Kết thúc logic (retry tạo bản ghi **mới**) |
| `PURGED` | Đã xóa nội dung theo retention; chỉ còn metadata tối thiểu (id, as_of, summary) | Kết thúc |

### Bảng chuyển trạng thái hợp lệ

| Từ → Đến | Actor | Guard | Side effects |
|---|---|---|---|
| (mới) → `PENDING` | Scheduler / user có PERM-FRG-002 / TWN / GSO, RCV qua `requestContextSnapshot` / consumer `allocation.batch.completed`, `recovery.plan.executed` | Performance phân tích được (BR-FRG-012); không có `PENDING`/`RUNNING` khác; throttling (BR-FRG-013, không áp cho `PRE_CHANGE`/`POST_CHANGE`) | Audit `FRG_SNAPSHOT_REQUESTED` (on-demand); `POST_CHANGE` khi đang `RUNNING` → ghi `followup_request` thay vì INSERT (BR-FRG-028) |
| `PENDING` → `RUNNING` | Worker | Lấy được job (SKIP LOCKED trên bảng jobs của OPS) | `started_at`, `attempt += 1` |
| `PENDING` → `FAILED` | Hệ thống | Performance bị hủy trước khi chạy | `failure_reason = PERFORMANCE_CANCELLED` |
| `RUNNING` → `COMPLETED` | Worker | Tính xong, validation nội bộ đạt (0 ≤ E(L) ≤ L, tổng đếm khớp, `servableGroups` không tăng theo k) | Snapshot trước → `SUPERSEDED`; outbox `fragmentation.snapshot.completed`; WS `fragmentation.heatmap_updated`; có `followup_request` → INSERT `PENDING` `POST_CHANGE`; đánh giá cảnh báo (WF-FRG-006) |
| `RUNNING` → `FAILED` | Worker / job giám sát | Exception, heartbeat timeout, performance cancelled | `failure_reason`; tạo `PENDING` mới nếu `attempt < 3` và lỗi có thể retry; `followup_request` vẫn được tạo thành `PENDING` riêng |
| `COMPLETED` → `SUPERSEDED` | Hệ thống | Snapshot mới cùng performance (cùng schema) `COMPLETED` | Đề xuất `PROPOSED` có ghế mục tiêu không còn `AVAILABLE` → `EXPIRED` |
| `COMPLETED`/`SUPERSEDED`/`FAILED` → `PURGED` | Job retention | Quá `retention_days` sau performance `COMPLETED`; **không** áp dụng cho trigger `SALES_CLOSED` | Xóa `segments`, `heatmap`, `forecast` JSONB |

### Chuyển trạng thái không hợp lệ

| Chuyển | Lý do bị chặn |
|---|---|
| `COMPLETED` → `RUNNING`/`PENDING` | Snapshot bất biến (BR-FRG-011); muốn tính lại = tạo snapshot mới |
| `FAILED` → `RUNNING` | Retry luôn tạo bản ghi mới để giữ lịch sử lỗi |
| `SUPERSEDED` → `COMPLETED` | Không "khôi phục" snapshot cũ thành mới nhất |
| Bất kỳ → sửa nội dung bởi Admin/Super Admin | BR-FRG-021 |

Recovery: WF-FRG-005 ([workflows.md](workflows.md#wf-frg-005--phục-hồi-job-lỗi-và-snapshot-cũ)).

## 2. Fragmentation Recommendation (`fragmentation_recommendations.status`)

```mermaid
stateDiagram-v2
    [*] --> PROPOSED
    PROPOSED --> ACCEPTED
    PROPOSED --> DISMISSED
    PROPOSED --> EXPIRED
    ACCEPTED --> APPLIED
    ACCEPTED --> EXPIRED
    DISMISSED --> [*]
    EXPIRED --> [*]
    APPLIED --> [*]
```

| Từ → Đến | Actor | Guard | Side effects |
|---|---|---|---|
| (mới) → `PROPOSED` | Hệ thống (WF-FRG-003) | Snapshot `COMPLETED`; ngoài cooldown của đề xuất bị bỏ qua cùng phạm vi | Event `fragmentation.recommendation.proposed`; thông báo Organizer |
| `PROPOSED` → `ACCEPTED` | Organizer; Operator (loại ALLOCATION_*) | Chưa hết hạn; PERM-FRG-007 trong scope | `decided_by`, `decided_at`; audit; trả `deepLink` |
| `PROPOSED` → `DISMISSED` | Như trên | `reason` 5–500 ký tự | Ghi cooldown |
| `PROPOSED`/`ACCEPTED` → `EXPIRED` | Hệ thống | `expires_at` < now hoặc ghế mục tiêu không còn `AVAILABLE` ở snapshot mới | — |
| `ACCEPTED` → `APPLIED` | Hệ thống (consumer) | Nhận sự kiện xác nhận từ module đích trước `expires_at` (bảng WF-FRG-003) | Ghi `applied_event_id` |

Không hợp lệ: `DISMISSED`/`EXPIRED`/`APPLIED` → bất kỳ (kết thúc); `PROPOSED` → `APPLIED` (bắt buộc có quyết định người dùng — BR-FRG-014).

## 3. Fragmentation Alert (`fragmentation_alerts.status`)

Thêm theo đặc tả v2 (FEAT-FRG-010, BR-FRG-026).

```mermaid
stateDiagram-v2
    [*] --> OPEN
    OPEN --> ACKNOWLEDGED
    OPEN --> RESOLVED
    OPEN --> EXPIRED
    ACKNOWLEDGED --> RESOLVED
    ACKNOWLEDGED --> EXPIRED
    RESOLVED --> [*]
    EXPIRED --> [*]
```

| Trạng thái | Ý nghĩa | Khởi tạo / Kết thúc |
|---|---|---|
| `OPEN` | Khu vực đang ở mức HIGH đủ số snapshot liên tiếp, chưa ai xác nhận | Khởi tạo |
| `ACKNOWLEDGED` | Operator/Organizer đã xem và ghi chú; điều kiện vẫn còn | — |
| `RESOLVED` | Chỉ số khu vực xuống dưới ngưỡng − biên trễ | Kết thúc |
| `EXPIRED` | Suất diễn rời `ON_SALE`/`SALES_PAUSED` (đóng bán, hoãn, hủy) khi cảnh báo còn mở | Kết thúc |

| Từ → Đến | Actor | Guard | Side effects |
|---|---|---|---|
| (mới) → `OPEN` | Hệ thống (WF-FRG-006) | Snapshot không phải `SIMULATION`; khu vực HIGH ở `alert_consecutive_snapshots` snapshot liên tiếp; còn ≥ `alert_min_free_seats` ghế trống; không có cảnh báo mở cùng khu vực (`ux_frg_alert_open`) | Outbox `fragmentation.alert.raised`; WS `fragmentation.alert_raised`; Notification Center (MOD-14) gửi thông báo |
| `OPEN` → `ACKNOWLEDGED` | Operator, Organizer (PERM-FRG-011) | `version` khớp | `acknowledged_by/at`, `ack_note`; audit `FRG_ALERT_ACKNOWLEDGED` |
| `OPEN`/`ACKNOWLEDGED` → `RESOLVED` | Hệ thống | Snapshot mới: `zoneFragmentationScore` và `FI_zone` đều < ngưỡng − `alert_resolve_margin` | `resolved_snapshot_id`, `close_reason = BELOW_THRESHOLD`; outbox `fragmentation.alert.resolved`; WS `fragmentation.alert_resolved` |
| `OPEN`/`ACKNOWLEDGED` → `EXPIRED` | Hệ thống (consumer) | `catalog.performance.sales_closed`/`postponed`/`cancelled` | `close_reason` tương ứng; outbox `fragmentation.alert.resolved` |
| Mở trong snapshot kế tiếp (vẫn HIGH) | Hệ thống | — | Không đổi trạng thái; cập nhật `last_snapshot_id`, `metrics`; không phát lại event |

Không hợp lệ: `RESOLVED`/`EXPIRED` → bất kỳ (khu vực xấu đi lần nữa → tạo cảnh báo **mới**); `ACKNOWLEDGED` → `OPEN`; người dùng chuyển sang `RESOLVED` (chỉ hệ thống đóng theo số liệu); Admin/Super Admin sửa `metrics` hay lịch sử (BR-FRG-021). Recovery: consumer xử lý trùng `fragmentation.snapshot.completed` là idempotent theo `snapshotId` (đã có `last_snapshot_id` ≥ snapshot đó → bỏ qua).

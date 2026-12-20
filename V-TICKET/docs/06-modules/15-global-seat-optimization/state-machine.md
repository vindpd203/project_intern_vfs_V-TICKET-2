# State Machine — MOD-15 GSO

> Thuật toán GSO là hàm thuần (ADR-009) nên **không có trạng thái**. File này mô tả vòng đời của hai thực thể
> điều phối do GSO sở hữu: `allocation_batches` và `allocation_batch_items`. Trạng thái ghế/hold thuộc MOD-04
> ([domain-model.md](../../08-system-design/domain-model.md) §3.4–3.5) — GSO chỉ phản ứng qua event.
> Hai bảng này đã được ghi trong domain-model.md (bảng bổ sung, trạng thái cuối `FINALIZED`). §3 thêm vòng đời hồ sơ trọng số (đặc tả v2).
> GSO chỉ đọc 8 trạng thái ghế; mọi chuyển trạng thái ghế (`AVAILABLE → HELD` khi tạo hold `ALLOCATION`, `HELD → PAYMENT_PENDING` khi bắt đầu thanh toán, `→ SOLD` khi đơn `PAID`) do MOD-04 thực hiện.

## 1. Allocation Batch (`allocation_batches.status`)

| Trạng thái | Ý nghĩa | Khởi tạo/Kết thúc |
|---|---|---|
| `DRAFT` | Đang cấu hình | Khởi tạo (BEST_AVAILABLE) |
| `OPEN` | Đang nhận yêu cầu | |
| `CLOSED` | Đã đóng, có snapshot, chờ solver | Khởi tạo (LOTTERY, DRY_RUN) |
| `SOLVING` | Worker đang tối ưu (có lease) | |
| `SOLVED` | Có lời giải hợp lệ | |
| `PENDING_APPROVAL` | Chờ Organizer duyệt (MANUAL_APPROVAL) | |
| `COMMITTING` | Đang tạo hold `ALLOCATION` qua MOD-04 | |
| `COMMITTED` | Đã tạo xong hold, chờ khách phản hồi | |
| `FINALIZED` | Mọi item ở trạng thái cuối (hoặc batch rỗng, hoặc DRY_RUN xong) | Kết thúc |
| `FAILED` | Không tạo được lời giải hợp lệ / snapshot lỗi | Kết thúc |
| `CANCELLED` | Bị hủy (người dùng, performance tạm dừng/hủy, quá hạn duyệt) | Kết thúc |

```mermaid
stateDiagram-v2
    [*] --> DRAFT
    [*] --> CLOSED: LOTTERY hoặc DRY_RUN
    DRAFT --> OPEN: open
    OPEN --> CLOSED: window hết hoặc đủ size hoặc close
    OPEN --> FINALIZED: đóng với 0 item
    CLOSED --> SOLVING: worker nhận job
    SOLVING --> SOLVING: lease hết hạn, chạy lại
    SOLVING --> SOLVED: lời giải hợp lệ
    SOLVING --> FAILED: không có lời giải hợp lệ
    SOLVED --> COMMITTING: AUTO
    SOLVED --> PENDING_APPROVAL: MANUAL_APPROVAL
    SOLVED --> FINALIZED: DRY_RUN
    PENDING_APPROVAL --> COMMITTING: approve
    COMMITTING --> COMMITTED: commit xong
    COMMITTED --> FINALIZED: mọi item ở trạng thái cuối
    DRAFT --> CANCELLED
    OPEN --> CANCELLED
    CLOSED --> CANCELLED
    SOLVING --> CANCELLED
    SOLVED --> CANCELLED
    PENDING_APPROVAL --> CANCELLED: reject hoặc quá hạn duyệt
    FINALIZED --> [*]
    FAILED --> [*]
    CANCELLED --> [*]
```

### 1.1. Bảng chuyển trạng thái hợp lệ

| Từ | Đến | Actor | Guard | Side effects |
|---|---|---|---|---|
| DRAFT | OPEN | Organizer (API-GSO-008) | performance `ON_SALE`; không có batch OPEN cùng performance/type | Đặt `window_opens_at/closes_at`; schedule job đóng; event `allocation.batch.opened` |
| OPEN | CLOSED | System timer / System (đủ size) / Organizer, Operator (API-GSO-009) | `now ≥ window_closes_at` hoặc count = max hoặc yêu cầu đóng có lý do | Chụp snapshot (BR-GSO-005); enqueue job tối ưu; event `allocation.batch.closed` |
| OPEN | FINALIZED | System | 0 item `QUEUED` khi đóng | Event `allocation.batch.finalized` |
| CLOSED | SOLVING | Worker | `UPDATE … WHERE status='CLOSED'` thành công (một worker thắng) | Đặt `lease_owner`, `lease_expires_at` |
| SOLVING | SOLVING | Worker khác | `lease_expires_at < now` | Tăng `attempt`; chạy lại từ snapshot |
| SOLVING | SOLVED | Worker | Validator pass ở ≥ 1 run | Ghi runs, `allocation_results`, cập nhật items; event `allocation.batch.completed` (outbox) |
| SOLVING | FAILED | Worker | Không run nào hợp lệ, greedy lỗi; hoặc `attempt > 3` | Items `UNASSIGNED/SOLVER_FAILED`; event `allocation.batch.failed`; thông báo khách |
| SOLVED | COMMITTING | System | `commit_mode=AUTO`, `type≠DRY_RUN` | Bắt đầu commit theo rank |
| SOLVED | PENDING_APPROVAL | System | `commit_mode=MANUAL_APPROVAL` | Đặt `approval_deadline`; thông báo Organizer |
| SOLVED | FINALIZED | System | `type=DRY_RUN` | — |
| PENDING_APPROVAL | COMMITTING | Organizer (API-GSO-013) | Trước `approval_deadline`; permission PERM-GSO-010 | `approved_by/at`; audit |
| COMMITTING | COMMITTED | Worker | Mọi item `ASSIGNED` đã thành `HELD` hoặc `UNASSIGNED` sau repair | Event `allocation.batch.committed`; WebSocket `allocation.result_ready` |
| COMMITTED | FINALIZED | System (consumer event MOD-04) | Mọi item ∈ {CONVERTED, DECLINED, EXPIRED, UNASSIGNED, WITHDRAWN, CANCELLED} | Tính `revenueRealizedVnd`; ghi `evaluation` một lần (BR-GSO-038); event `allocation.batch.finalized` |
| DRAFT…PENDING_APPROVAL | CANCELLED | Organizer/Operator (API-GSO-014), System (BR-GSO-020, 028) | Chưa `COMMITTING` | Items chưa cuối → `CANCELLED`; `cancel_reason`; event `allocation.batch.cancelled`; `allocation.item.resolved` cho item có chủ; audit |
| OPEN, CLOSED, SOLVING, SOLVED, PENDING_APPROVAL | CANCELLED | System (consumer `venue.seat_map_version.change_requested`, `catalog.performance.postponed`) | Sơ đồ của performance có yêu cầu thay đổi (WF21) hoặc suất bị hoãn | `cancel_reason = SEAT_MAP_CHANGE_PENDING` / `PERFORMANCE_SALES_STOPPED` (BR-GSO-028) |
| OPEN | CANCELLED | System (khi đóng) | `seat_map_version_id` hiện tại của performance ≠ phiên bản lúc OPEN | `cancel_reason = SEAT_MAP_CHANGED`; không chụp snapshot |

### 1.2. Chuyển trạng thái không hợp lệ (bị chặn)

| Chuyển | Lý do |
|---|---|
| OPEN → DRAFT | Cấu hình bất biến khi đã mở (BR-GSO-024) |
| COMMITTING/COMMITTED → CANCELLED | Hold đã tạo; xử lý qua MOD-04 (release/expire), không hủy batch |
| SOLVED → OPEN | Không nhận thêm yêu cầu sau snapshot |
| FAILED → SOLVING | Không thử lại batch thất bại; khách chuyển sang chọn thủ công |
| DRY_RUN → COMMITTING | INV-012 (BR-GSO-023) |
| Bất kỳ trạng thái kết thúc → khác | Kết thúc là cuối |

### 1.3. Recovery

| Tình huống | Xử lý |
|---|---|
| Worker chết khi SOLVING | Lease hết hạn (mặc định = timeout + 10 s) → worker khác chạy lại; tối đa 3 lần rồi `FAILED` |
| Worker chết khi COMMITTING | Job commit resume: bỏ qua item đã `HELD` (idempotency key), tiếp tục item còn lại |
| Timer đóng batch bị trễ | Job quét định kỳ đóng batch `OPEN` có `window_closes_at < now` |
| Mất event `booking.hold.*` | Job reconcile so `hold_id` với trạng thái hold của MOD-04 mỗi 5 phút cho batch `COMMITTED` |

## 2. Allocation Batch Item (`allocation_batch_items.status`)

```mermaid
stateDiagram-v2
    [*] --> QUEUED
    QUEUED --> WITHDRAWN: khách rút khi OPEN
    QUEUED --> ASSIGNED: solver gán khối
    QUEUED --> UNASSIGNED: không khả thi hoặc solver lỗi
    QUEUED --> CANCELLED: batch hủy hoặc tài khoản bị khóa
    ASSIGNED --> HELD: MOD-04 tạo hold ALLOCATION
    ASSIGNED --> CONFLICTED: ghế không còn hoặc giá vượt ngân sách
    ASSIGNED --> CANCELLED: batch hủy trước commit
    CONFLICTED --> ASSIGNED: repair tìm được khối mới
    CONFLICTED --> UNASSIGNED: hết vòng repair
    HELD --> ACCEPTED: khách chấp nhận, order tạo
    HELD --> DECLINED: khách từ chối
    HELD --> EXPIRED: hold hết hạn
    ACCEPTED --> CONVERTED: thanh toán thành công
    ACCEPTED --> EXPIRED: hold hết hạn khi chưa thanh toán
    WITHDRAWN --> [*]
    UNASSIGNED --> [*]
    CANCELLED --> [*]
    DECLINED --> [*]
    EXPIRED --> [*]
    CONVERTED --> [*]
```

| Từ | Đến | Actor | Guard | Side effects |
|---|---|---|---|---|
| QUEUED | WITHDRAWN | Customer | batch `OPEN` | `allocation_requests.status` cập nhật tương ứng |
| QUEUED | ASSIGNED / UNASSIGNED | Worker | batch SOLVING → SOLVED | `assigned_result_id`, `satisfaction` / `unassigned_reason` |
| ASSIGNED | HELD | Worker commit | MOD-04 trả `holdId` | `hold_id`, `hold_expires_at` |
| ASSIGNED | CONFLICTED | Worker commit | MOD-04 trả `BKG_SEAT_UNAVAILABLE` hoặc giá vượt ngân sách | `repair_round += 1` |
| CONFLICTED | ASSIGNED | Worker repair | `repair_round ≤ gso.max_repair_rounds`, có khối mới | Kết quả mới ghi `allocation_results` (rank tiếp theo) |
| HELD | ACCEPTED | Customer (API-GSO-004) | hold còn hạn | `order_id` |
| HELD | DECLINED | Customer (API-GSO-005) | hold còn hạn | MOD-04 release → `booking.hold.released` |
| HELD/ACCEPTED | EXPIRED | Consumer `booking.hold.expired` | — | — |
| ACCEPTED | CONVERTED | Consumer `booking.hold.converted` | — | Cộng `revenueRealizedVnd` |

Trong lúc item `ACCEPTED`, hold `ALLOCATION` có thể ở `ACTIVE` hoặc `PAYMENT_PENDING` (ghế `HELD` hoặc `PAYMENT_PENDING` — domain-model §3.4); GSO không theo dõi chi tiết này, chỉ phản ứng với `booking.hold.converted/expired/released`.

Không hợp lệ: `UNASSIGNED → ASSIGNED` sau khi batch `COMMITTED` (BR-GSO-022), `DECLINED/EXPIRED → HELD`, mọi chuyển từ trạng thái cuối.

## 3. Objective Profile (`allocation_objective_profiles.status`)

Hồ sơ trọng số (FEAT-GSO-017) có vòng đời đơn giản; hồ sơ mẫu (`is_preset = true`) luôn `ACTIVE`, không sửa được.

```mermaid
stateDiagram-v2
    [*] --> ACTIVE: tạo
    ACTIVE --> ACTIVE: sửa, version tăng
    ACTIVE --> ARCHIVED: lưu trữ
    ARCHIVED --> [*]
```

| Từ | Đến | Actor | Guard | Side effects |
|---|---|---|---|---|
| (mới) | ACTIVE | Organizer (API-GSO-024) | BR-GSO-036 | `version = 1`; audit |
| ACTIVE | ACTIVE | Organizer (API-GSO-025) | `If-Match` đúng version; không phải hồ sơ mẫu | `version + 1`; audit before/after; batch đã sao chép không đổi |
| ACTIVE | ARCHIVED | Organizer (API-GSO-025 `status = ARCHIVED`) | Không phải hồ sơ mẫu | Không chọn được cho batch/chạy thử mới; batch/dry-run đã tham chiếu giữ nguyên |

Không hợp lệ: `ARCHIVED → ACTIVE` (tạo hồ sơ mới bằng sao chép), xóa cứng hồ sơ, mọi thay đổi trên hồ sơ mẫu (409 `GSO_PROFILE_READ_ONLY`).

Dry-run nguồn `LIVE_INVENTORY` dùng vòng đời batch `DRY_RUN` ở §1 (`CLOSED → SOLVING → SOLVED → FINALIZED`); hết hạn là thuộc tính `expires_at` (không phải trạng thái) — chỉ ảnh hưởng việc áp dụng (BR-GSO-037).

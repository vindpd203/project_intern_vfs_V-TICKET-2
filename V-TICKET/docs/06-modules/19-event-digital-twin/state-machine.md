# State Machine — MOD-19 Event Digital Twin (TWN)

> Hai vòng đời độc lập: **Simulation Run** (chuẩn tại [domain-model §3.13](../../08-system-design/domain-model.md), dùng chung với MOD-13)
> và **Simulation Scenario** (nội bộ module, không xuất hiện ở module khác). Bổ sung theo đặc tả v2: **Config Promotion** (§4, nội bộ module, liên kết engine phê duyệt MOD-01).

## 1. Simulation Run (`sim.runs.status`)

| Thuộc tính | Giá trị |
|---|---|
| Trạng thái | `CREATED`, `RUNNING`, `PAUSED`, `COMPLETED`, `CANCELLED`, `FAILED` |
| Khởi tạo | `CREATED` |
| Kết thúc | `COMPLETED`, `CANCELLED`, `FAILED` (bất biến — BR-TWN-010) |

```mermaid
stateDiagram-v2
    [*] --> CREATED
    CREATED --> RUNNING
    RUNNING --> PAUSED
    PAUSED --> RUNNING
    RUNNING --> COMPLETED
    RUNNING --> CANCELLED
    PAUSED --> CANCELLED
    CREATED --> CANCELLED
    RUNNING --> FAILED
    PAUSED --> FAILED
    COMPLETED --> [*]
    CANCELLED --> [*]
    FAILED --> [*]
```

### 1.1. Chuyển hợp lệ

| # | Từ | Đến | Actor / Trigger | Guard | Side effects |
|---|---|---|---|---|---|
| T1 | `CREATED` | `RUNNING` | Worker nhận job | Seed, engine version, allocation lib version đã ghi | `started_at`; event `simulation.run.started`; scenario `LOCKED` (nếu chưa) |
| T2 | `RUNNING` | `PAUSED` | Người dùng (PERM-TWN-006) | `If-Match` khớp | Worker dừng tại ranh giới sự kiện; `paused_at`, `sim_clock_ms`; event `simulation.run.paused` |
| T3 | `PAUSED` | `RUNNING` | Người dùng (PERM-TWN-006) | Chưa quá `simulation.max_pause_hours` | Tiếp tục từ bộ nhớ hoặc fast-forward (WF-TWN-005); event `simulation.run.resumed` |
| T4 | `RUNNING` | `COMPLETED` | Worker | Hết horizon hoặc hết agent/ghế; không vi phạm invariant mô hình | `kpi_summary`, `result_hash`, `completed_at`; event `simulation.run.completed` |
| T5 | `RUNNING` / `PAUSED` | `CANCELLED` | Người dùng (PERM-TWN-006); job `PAUSE_EXPIRED`; Operator khi quá tải (có lý do) | — | `cancel_reason`; event log giữ nguyên; event `simulation.run.cancelled` |
| T6 | `RUNNING` / `PAUSED` | `FAILED` | Worker / job giám sát | `TIMEOUT`, `WORKER_ERROR`, `NON_DETERMINISM_DETECTED`, `MODEL_INVARIANT_VIOLATION`, `ARITHMETIC_OVERFLOW` | `failure_reason`; KPI tạm gắn nhãn "một phần"; event `simulation.run.failed` |
| T7 | `CREATED` | `CANCELLED` | Người dùng (PERM-TWN-006) qua API-TWN-015 trước khi worker nhận job; hủy nhóm chạy lặp | `If-Match` khớp | `cancel_reason`; job bị loại khỏi queue (worker kiểm tra trạng thái trước khi chạy); event `simulation.run.cancelled` |

### 1.2. Chuyển không hợp lệ (bị từ chối)

| Từ | Đến | Mã lỗi | Lý do |
|---|---|---|---|
| `CREATED` | `PAUSED` | 409 `TWN_RUN_INVALID_STATE` | Engine chưa chạy nên chưa có trạng thái để tạm dừng |
| `COMPLETED` / `CANCELLED` / `FAILED` | bất kỳ | 409 `TWN_RUN_INVALID_STATE` | Trạng thái kết thúc bất biến; muốn chạy lại → tạo run mới cùng seed |
| `PAUSED` | `COMPLETED` | — | Phải resume trước |

Ghi chú: chuyển `CREATED → CANCELLED` (T7) đã được bổ sung vào [domain-model §3.13](../../08-system-design/domain-model.md) ngày 20/12/2026 theo đề xuất vòng 1 của TWN/LAB; cách xử lý tạm "đợi tới `RUNNING` rồi hủy" bằng cờ `cancel_requested` được thay bằng T7. Cột `cancel_requested` giữ lại để worker dừng an toàn giữa lô khi hủy ở `RUNNING`. Nhóm chạy lặp (FEAT-TWN-019): hủy nhóm = hủy run đang chạy (T5) và mọi run `CREATED` còn lại của nhóm (T7).

### 1.3. Recovery

| Tình huống | Xử lý |
|---|---|
| Worker chết khi `RUNNING` | WF-TWN-005: fast-forward tất định từ seed, kiểm tra `prefix_hash` |
| Deploy khi `PAUSED` | Trạng thái trong bộ nhớ mất; resume dùng fast-forward |
| Job queue mất job `CREATED` | Job giám sát enqueue lại run `CREATED` quá 5 phút (đề xuất) |

## 2. Simulation Scenario (`sim.scenarios.status`) — nội bộ module

| Trạng thái | Ý nghĩa |
|---|---|
| `DRAFT` | Đang cấu hình, sửa được |
| `LOCKED` | Đã có ít nhất một run → bất biến (BR-TWN-004) |
| `ARCHIVED` | Ẩn khỏi danh sách, không chạy run mới; run cũ vẫn đọc được |

```mermaid
stateDiagram-v2
    [*] --> DRAFT
    DRAFT --> LOCKED
    DRAFT --> ARCHIVED
    LOCKED --> ARCHIVED
    ARCHIVED --> [*]
```

| Từ | Đến | Actor / Trigger | Guard | Side effects |
|---|---|---|---|---|
| `DRAFT` | `LOCKED` | Hệ thống khi tạo run đầu tiên | — | Không cho PATCH nữa |
| `DRAFT` / `LOCKED` | `ARCHIVED` | Người dùng (PERM-TWN-004) | Không có run `RUNNING`/`PAUSED` | `archived_at`; bắt đầu đếm thời hạn giữ KPI (BR-TWN-019) |
| `LOCKED` | `DRAFT` | — | **Không hợp lệ** (409 `TWN_SCENARIO_LOCKED`) | Thay vào đó tạo version mới (`DRAFT`, `version+1`) |
| `ARCHIVED` | khác | — | **Không hợp lệ** | Nhân bản thành version mới nếu cần dùng lại |

## 3. Trạng thái agent và ghế trong mô hình (không lưu thành bảng)

Mỗi agent trong engine đi qua: `ARRIVING → IN_QUEUE → ADMITTED → SELECTING → HOLDING → PAYING → PURCHASED`, với nhánh kết thúc `ABANDONED_QUEUE`, `ABANDONED_CART`, `PAYMENT_GAVE_UP`, `SOLD_OUT`; khi có sự cố hủy/hoãn (FEAT-TWN-007 v2) agent đã mua đi tiếp `PURCHASED → REFUND_REQUESTED → REFUNDED` hoặc `PURCHASED → ALTERNATIVE_ACCEPTED`. Chi tiết: [algorithms.md](algorithms.md).

Ghế trong mô hình dùng đúng **8 trạng thái** và các chuyển hợp lệ của [domain-model §3.4](../../08-system-design/domain-model.md); engine vi phạm bảng chuyển → run `FAILED` (`MODEL_INVARIANT_VIOLATION`). Ánh xạ khi nạp snapshot và cách engine dùng:

| Trạng thái trong snapshot | Trong mô hình | Ghi chú |
|---|---|---|
| `AVAILABLE` | Bán được | |
| `HELD` | Hold mô phỏng có TTL còn lại = `holdTtlSeconds` (không biết TTL thật đã trôi) → hết hạn hoặc chuyển `PAYMENT_PENDING`/`SOLD` theo xác suất của phân khúc mặc định | Ghi `snapshotHeldSeats` trong KPI |
| `PAYMENT_PENDING` | Hold mô phỏng đang thanh toán: `PAYMENT_PENDING → SOLD` (thành công) hoặc `→ HELD` (thất bại, còn TTL) hoặc `→ AVAILABLE` (hết TTL) | Mới so với vòng 1 (trước gộp vào `HELD`) |
| `SOLD` | Đã bán, tính vào lấp đầy; bị ảnh hưởng khi có `SECTION_CLOSURE`/hủy/hoãn | |
| `BLOCKED` | Không bán; `RELEASE_SEATS` chỉ mở được lý do `NOT_FOR_SALE`/`QUOTA` (BR-TWN-025); `SECTION_CLOSURE` chuyển ghế sang `BLOCKED` (`INCIDENT`) | |
| `MAINTENANCE` | Không bán, không mở được bằng thay đổi sức chứa | Ghế che khuất tầm nhìn **không** phải trạng thái: là thuộc tính `view_restriction`, ghế vẫn bán, utility bị trừ theo `locationSensitivity` |
| `RESERVED` | Không bán công khai; `RELEASE_SEATS` có thể mở ra bán | |
| `RECOVERY_HOLD` | Không bán; trong dry-run phục hồi, ghế thay thế được giữ ở trạng thái này rồi `→ SOLD` (khách chấp nhận) hoặc `→ AVAILABLE` (từ chối/hết hạn) | Thay cho lý do khóa `RECOVERY_RESERVED` — Deprecated (ADR-014) |

## 4. Config Promotion (`sim.config_promotions.status`) — nội bộ module

Yêu cầu chuyển cấu hình mô phỏng sang sự kiện thật (FEAT-TWN-022). Phê duyệt do engine chung MOD-01 thực hiện; TWN giữ trạng thái riêng và phản ứng với `identity.approval.approved`/`rejected` (spec-v2-mapping §4).

| Trạng thái | Ý nghĩa |
|---|---|
| `PENDING_APPROVAL` | Đã tạo approval request, chờ duyệt |
| `APPROVED` | Đã duyệt; module đích đang áp dụng |
| `APPLIED` | Module đích báo đã áp dụng (API-TWN-034) |
| `APPLY_FAILED` | Module đích từ chối áp dụng sau khi duyệt (ví dụ trạng thái suất diễn đã đổi, vi phạm quy tắc của module đích) |
| `REJECTED` | Bị từ chối, có lý do |
| `CANCELLED` | Người tạo rút yêu cầu |
| `EXPIRED` | Suất diễn/sự kiện rời trạng thái cho phép khi đang chờ duyệt (BR-TWN-034) |

```mermaid
stateDiagram-v2
    [*] --> PENDING_APPROVAL
    PENDING_APPROVAL --> APPROVED
    PENDING_APPROVAL --> REJECTED
    PENDING_APPROVAL --> CANCELLED
    PENDING_APPROVAL --> EXPIRED
    APPROVED --> APPLIED
    APPROVED --> APPLY_FAILED
    APPLIED --> [*]
    APPLY_FAILED --> [*]
    REJECTED --> [*]
    CANCELLED --> [*]
    EXPIRED --> [*]
```

| # | Từ | Đến | Actor / Trigger | Guard | Side effects |
|---|---|---|---|---|---|
| PR1 | — | `PENDING_APPROVAL` | Organizer / Operator (TWN-C6) qua API-TWN-029 | BR-TWN-031..034 | Approval request MOD-01; outbox `twin.config.promotion_requested`; audit |
| PR2 | `PENDING_APPROVAL` | `APPROVED` | Consume `identity.approval.approved` (`subjectType=TWIN_CONFIG_PROMOTION`) | `approval_request_id` khớp | `decided_by`, `decided_at`; WS `simulation.promotion_status_changed` |
| PR3 | `PENDING_APPROVAL` | `REJECTED` | Consume `identity.approval.rejected` | Như trên | `decision_reason`; outbox `twin.config.promotion_rejected` (Notification) |
| PR4 | `PENDING_APPROVAL` | `CANCELLED` | Người tạo (API-TWN-032) | `If-Match`; người gọi là `requested_by` | Yêu cầu MOD-01 hủy approval request; outbox `twin.config.promotion_cancelled` |
| PR5 | `PENDING_APPROVAL` | `EXPIRED` | Consume `catalog.performance.sales_closed` / `cancelled` / `postponed`, `catalog.event.cancelled` / `postponed`; `catalog.performance.sales_opened` với `QUEUE_POLICY` | — | Yêu cầu MOD-01 hủy approval request; outbox `twin.config.promotion_expired` |
| PR6 | `APPROVED` | `APPLIED` | Module đích gọi API-TWN-034 `result=APPLIED` | `target_module` khớp | `applied_at`, `apply_result`; outbox `twin.config.promotion_applied` |
| PR7 | `APPROVED` | `APPLY_FAILED` | Module đích gọi API-TWN-034 `result=REJECTED_BY_TARGET` | Như trên | `apply_result.detail`; outbox `twin.config.promotion_failed` |

Chuyển không hợp lệ: mọi trạng thái kết thúc (`APPLIED`, `APPLY_FAILED`, `REJECTED`, `CANCELLED`, `EXPIRED`) → bất kỳ (409 `TWN_PROMOTION_INVALID_STATE`); `APPROVED → CANCELLED` (đã duyệt thì không rút — muốn đảo ngược phải tạo cấu hình mới ở module đích theo quy trình của module đó); `PENDING_APPROVAL → APPLIED` (không bỏ qua phê duyệt — BR-TWN-031). Sự kiện approval/kết quả đến trùng (at-least-once) được bỏ qua khi trạng thái đã ở đích.

# State Machine — MOD-05 Virtual Waiting Room (WRM)

> Trạng thái: Tài liệu dự kiến (Planned) — chưa triển khai. Module: [README](README.md).

Hai aggregate có vòng đời độc lập: `queue_entries` (trạng thái chuẩn theo [domain-model §3.10](../../08-system-design/domain-model.md)) và `queue_rooms` (trạng thái nội bộ module). `admission_tokens` không có state machine riêng: hiệu lực = chữ ký hợp lệ ∧ `now < expires_at` ∧ `revoked_at IS NULL`.

## 1. Queue Entry (`queue_entries`)

| Thuộc tính | Giá trị |
|---|---|
| Khởi tạo | `WAITING` |
| Kết thúc | `USED`, `ABANDONED`, `REJECTED`, `EXPIRED` |
| Hiệu lực (chiếm chỗ) | `WAITING`, `ADMITTED`, `SKIPPED` (v2) |

```mermaid
stateDiagram-v2
    [*] --> WAITING
    WAITING --> ADMITTED
    WAITING --> ABANDONED
    WAITING --> REJECTED
    ADMITTED --> USED
    ADMITTED --> EXPIRED
    ADMITTED --> ABANDONED
    ADMITTED --> REJECTED
    WAITING --> SKIPPED
    ADMITTED --> SKIPPED
    SKIPPED --> WAITING
    SKIPPED --> ABANDONED
    SKIPPED --> REJECTED
    WAITING --> EXPIRED
    USED --> [*]
    ABANDONED --> [*]
    REJECTED --> [*]
    EXPIRED --> [*]
```

`ADMITTED → ABANDONED` (khách tự rời) và `ADMITTED → REJECTED` (gộp trùng, Operator loại) là chuyển bổ sung trong module, không mâu thuẫn domain model (domain model liệt kê luồng chính) — ghi nhận để đồng bộ lại [domain-model.md](../../08-system-design/domain-model.md).

**Bổ sung đặc tả v2 (cần đồng bộ domain-model §3.10):** trạng thái `SKIPPED` (bỏ lượt, FEAT-WRM-014) với các chuyển `WAITING/ADMITTED → SKIPPED → WAITING | ABANDONED | REJECTED`; chuyển `WAITING → EXPIRED` (hết thời gian chờ tối đa, FEAT-WRM-018); `WAITING → REJECTED` thêm lý do `PHASE_CLOSED`, `NOT_SELECTED`. `SKIPPED` không phải trạng thái kết thúc và vẫn chiếm chỗ của danh tính (BR-WRM-002).

### Bảng chuyển hợp lệ

| Từ | Sang | Actor | Guard | Side effects | `end_reason` |
|---|---|---|---|---|---|
| — | WAITING | Khách (API-WRM-001) | Room `OPEN/PAUSED`; không có entry hiệu lực (BR-WRM-002) | Cấp `queue_number`; `queue.entry.joined` | — |
| WAITING | ADMITTED | Admission Worker | Đến lượt (theo `queue_number` hoặc `ordering_key`/lớp); quota > 0; `now − last_seen_at ≤ grace`; không ở cửa sổ `ORDERING_PENDING` | INSERT `admission_tokens`; `queue.entry.admitted`; WS `queue.admitted` | — |
| WAITING | ABANDONED | Khách / Worker | Khách rời; hoặc đến lượt mà quá grace **và** `recall_count = max_recalls` | WS (nếu còn kết nối) | `LEFT` / `DISCONNECTED` |
| WAITING | REJECTED | System / Operator | Gộp trùng; vi phạm; room `CLOSED`; đợt bán đóng; không trúng lottery | `queue.entry.rejected` (nội bộ) | `DUPLICATE` / `ABUSE` / `SALES_CLOSED` / `PHASE_CLOSED` / `NOT_SELECTED` |
| ADMITTED | USED | System (consumer `booking.hold.created`) | Event có `admissionEntryId` = entry | `first_used_at` | — |
| ADMITTED | EXPIRED | Expiry job / room đóng | (`now ≥ expires_at` và (`claimed_at IS NOT NULL` hoặc `recall_count = max_recalls`)) hoặc room `CLOSED` | Token coi như thu hồi; `queue.entry.expired` | `TOKEN_EXPIRED` / `SALES_CLOSED` / `PHASE_CLOSED` |
| ADMITTED | ABANDONED | Khách | Khách rời | `revoked_at` token | `LEFT` |
| ADMITTED | REJECTED | System / Operator | Gộp trùng; vi phạm | `revoked_at` token | `DUPLICATE` / `ABUSE` |
| WAITING | SKIPPED | Admission Worker | Đến lượt mà `now − last_seen_at > grace`; `recall_count < max_recalls` | `skipped_at`, `recall_deadline`; không tiêu quota; `queue.entry.skipped`; WS `queue.turn_missed` | — |
| ADMITTED | SKIPPED | Expiry job | `now ≥ expires_at`, `claimed_at IS NULL`, `recall_count < max_recalls` | Token `revoke_reason=SKIPPED`; `queue.entry.skipped` | — |
| SKIPPED | WAITING | Khách (API-WRM-016) | `now < recall_deadline`; room `OPEN/PAUSED` | `recall_count + 1`; giữ `queue_number`/`ordering_key`; `queue.entry.recalled` | — |
| SKIPPED | ABANDONED | Expiry job / Khách | Quá `recall_deadline`; hoặc khách rời | — | `SKIP_TIMEOUT` / `LEFT` |
| SKIPPED | REJECTED | Consumer room đóng | Room `CLOSED` (bán đóng, suất hủy/hoãn, đợt đóng) | — | `SALES_CLOSED` / `PHASE_CLOSED` |
| WAITING | EXPIRED | Expiry job | `max_wait_minutes` khác null và thời gian chờ tính được ≥ max (BR-WRM-030) | `queue.entry.expired`; WS `queue.entry_expired` | `MAX_WAIT_EXCEEDED` |

### Chuyển không hợp lệ (bị chặn)

| Chuyển | Lý do | Xử lý |
|---|---|---|
| Bất kỳ trạng thái kết thúc → khác | Entry kết thúc là bất biến | 409 `WRM_ENTRY_ALREADY_TERMINAL` |
| ADMITTED → WAITING | Không "trả lại hàng" — sẽ làm sai thứ tự | Không có API |
| WAITING → USED | Phải qua tiếp nhận | Verifier từ chối (`WRM_ENTRY_NOT_ADMITTED`) |
| SKIPPED → ADMITTED | Phải quay lại `WAITING` và qua tick để tôn trọng quota | Tick chỉ chọn `WAITING` |
| SKIPPED → WAITING lần thứ hai | Vượt `max_recalls` | 409 `WRM_RECALL_NOT_ALLOWED` (`NO_RECALLS_LEFT`) |
| Đổi `ordering_key`/`access_class` sau khi ghi khóa chính thức | BR-WRM-026 | Không có API; repository không cập nhật cột |
| Đổi `queue_number` ở bất kỳ trạng thái | BR-WRM-003, BR-WRM-004 | Không có API; cột không có quyền UPDATE ở tầng ứng dụng |

### Recovery

| Tình huống | Phục hồi |
|---|---|
| Worker crash sau commit `ADMITTED` trước khi push WS | Client poll thấy `ADMITTED` (WF-WRM-008) |
| Event `booking.hold.created` đến trễ | Entry vẫn `ADMITTED`; nếu `exp` qua trước → `EXPIRED`, hold đã tạo vẫn hợp lệ ở MOD-04; consumer bỏ qua chuyển `EXPIRED → USED` và ghi log cảnh báo |
| Expiry job dừng | Verifier tự kiểm `exp` nên token hết hạn vẫn bị từ chối; entry `SKIPPED` quá hạn vẫn bị chặn recall nhờ guard `recall_deadline > now()`; job chạy lại xử lý tồn |
| Recall đồng thời với expiry job | UPDATE có guard trạng thái + thời hạn: một bên thắng (EC-WRM-019) |

## 2. Queue Room (`queue_rooms`)

| Thuộc tính | Giá trị |
|---|---|
| Khởi tạo | `DRAFT` |
| Kết thúc | `CLOSED` |
| Thuộc tính dẫn xuất | `admission_halted_reason ∈ {NOT_ON_SALE, SALES_PAUSED, SOLD_OUT, MANUAL, OVERLOAD, ORDERING_PENDING, POLICY_PAUSED, null}`, `overload_factor` — không phải trạng thái |

```mermaid
stateDiagram-v2
    [*] --> DRAFT
    DRAFT --> SCHEDULED
    SCHEDULED --> DRAFT
    SCHEDULED --> OPEN
    OPEN --> PAUSED
    PAUSED --> OPEN
    DRAFT --> CLOSED
    SCHEDULED --> CLOSED
    OPEN --> CLOSED
    PAUSED --> CLOSED
    CLOSED --> [*]
```

| Từ | Sang | Actor | Guard | Side effects |
|---|---|---|---|---|
| DRAFT | SCHEDULED | Organizer | Cấu hình hợp lệ, `opens_at < sales_open_at` (room theo đợt: `< phase.starts_at`); chế độ ngoài FIFO có `access_policy_id` | Tạo sequence của room; lịch mở |
| SCHEDULED | DRAFT | Organizer | `now < opens_at` | Hủy lịch |
| SCHEDULED | OPEN | Scheduler / Operator | `now ≥ opens_at`; performance không có room khác `OPEN/PAUSED` (BR-WRM-028) | Khóa tham số (BR-WRM-019); `queue.room.opened` |
| OPEN | PAUSED | Consumer `sales_paused` / Operator / Organizer ("tạm dừng cấp lượt") | — | Quota 0, vẫn nhận join; thời gian dừng cộng vào `halted_seconds_total`; WS `queue.room_status_changed` |
| PAUSED | OPEN | Consumer `sales_opened` / Operator / Organizer ("tiếp tục cấp lượt") | Performance không `CANCELLED/SALES_CLOSED/POSTPONED` | Bucket khởi động lại ở 0 |
| DRAFT, SCHEDULED, OPEN, PAUSED | CLOSED | Consumer `catalog.performance.sales_closed`/`cancelled`/`postponed`, `catalog.sales_phase.closed` (room theo đợt) / Operator / Organizer | — | WAITING, SKIPPED → REJECTED; ADMITTED → EXPIRED (BR-WRM-016, BR-WRM-028) |

Không hợp lệ: `CLOSED → *` (409 `WRM_INVALID_TRANSITION`; muốn bán lại → tạo room mới cho performance khi performance mở bán lại, quyết định mở), `DRAFT → OPEN` (phải qua `SCHEDULED`).

# Workflows — MOD-05 Virtual Waiting Room (WRM)

> Trạng thái: Tài liệu dự kiến (Planned) — chưa triển khai. Module: [README](README.md).

Luồng end-to-end liên module theo đặc tả v2 §VI (mã `WF-GEN-NNN` ↔ `WFNN`, [spec-v2-mapping.md §6](../../04-requirements/spec-v2-mapping.md)):

| Luồng đặc tả v2 | File | Vai trò của MOD-05 | WF nội bộ liên quan |
|---|---|---|---|
| WF07 (WF-GEN-007) Tham gia phòng chờ | [wf07-waiting-room.md](../../07-workflows/wf07-waiting-room.md) | Chủ luồng: join, chờ, bỏ lượt, tiếp nhận, thông báo (cùng MOD-16) | WF-WRM-001…005, WF-WRM-010, WF-WRM-013, WF-WRM-014 |
| WF05 (WF-GEN-005) Cấu hình và mở bán vé | [wf05-sales-configuration.md](../../07-workflows/wf05-sales-configuration.md) | Bật phòng chờ cho đợt bán, đồng bộ mở/đóng đợt | WF-WRM-006, WF-WRM-012 |
| WF08 (WF-GEN-008) Chọn ghế thủ công | [wf08-manual-seat-selection.md](../../07-workflows/wf08-manual-seat-selection.md) | Admission token được MOD-04 xác minh trước khi giữ ghế | WF-WRM-001 |
| WF23 (WF-GEN-023) Hoãn hoặc hủy sự kiện | [wf23-event-postpone-cancel.md](../../07-workflows/wf23-event-postpone-cancel.md) | Đóng phòng, kết thúc entry còn lại | WF-WRM-006 |
| WF26 (WF-GEN-026) Phát hiện hành vi bất thường | [wf26-anomaly-detection.md](../../07-workflows/wf26-anomaly-detection.md) | Cung cấp tín hiệu phiên bất thường (`risk_flags`, phiên trùng) | WF-WRM-004 |
| WF28 (WF-GEN-028) Kiểm thử tải và phục hồi sự cố | [wf28-load-test-failure-recovery.md](../../07-workflows/wf28-load-test-failure-recovery.md) | Đối tượng kiểm thử tải mở bán; bảo vệ quá tải | WF-WRM-008, WF-WRM-011 |

| WF | Tên | Loại |
|---|---|---|
| WF-WRM-001 | Join → chờ → tiếp nhận → chọn ghế | Thành công, liên module |
| WF-WRM-002 | Vòng tiếp nhận (admission tick) | Hệ thống |
| WF-WRM-003 | Mất kết nối và kết nối lại | Phục hồi |
| WF-WRM-004 | Phiên trùng và gộp entry khi đăng nhập | Thay thế |
| WF-WRM-005 | Hết hạn admission token | Hết hạn |
| WF-WRM-006 | Đồng bộ vòng đời phòng theo trạng thái bán | Liên module |
| WF-WRM-007 | Hết vé và ghế quay lại | Thay thế |
| WF-WRM-008 | Phục hồi worker tiếp nhận sau sự cố | Thất bại / phục hồi |
| WF-WRM-009 | Rời hàng đợi | Hủy |
| WF-WRM-010 | Bỏ lượt, thông báo và quay lại hàng | Thay thế / phục hồi |
| WF-WRM-011 | Tự động giảm lưu lượng khi quá tải | Thất bại / phục hồi |
| WF-WRM-012 | Phòng chờ theo đợt mở bán có kiểm tư cách | Liên module |
| WF-WRM-013 | Thứ tự ưu tiên / ngẫu nhiên trước giờ mở bán với MOD-16 | Liên module |
| WF-WRM-014 | Hết thời gian chờ tối đa | Hết hạn |

## WF-WRM-001 — Join → chờ → tiếp nhận → chọn ghế

| Mục | Nội dung |
|---|---|
| Actor | Customer/Guest, System, MOD-04 |
| Trigger | Bấm "Mua vé" ở performance có room |
| Input | `performanceId`, `clientSessionId`, JWT/cookie |
| Output | Hold `ACTIVE` ở MOD-04 hoặc khách rời/hết hạn |
| DB changes | INSERT `queue_entries` (`WAITING`) → UPDATE `ADMITTED` + INSERT `admission_tokens` → UPDATE `USED` |
| Events | `queue.entry.joined` → `queue.entry.admitted` (MOD-14 gửi thông báo đến lượt, FEAT-WRM-013) → (MOD-04) `booking.hold.created` → `queue.entry.used` (nội bộ) → (MOD-04) `booking.order.paid` → token thu hồi `ORDER_PAID` (BR-WRM-032) |
| Failure handling | Mất kết nối → WF-WRM-003; bỏ lượt → WF-WRM-010; token hết hạn → WF-WRM-005; room đóng → WF-WRM-006; quá tải → WF-WRM-011 |

```mermaid
sequenceDiagram
    actor K as Khách
    participant UI as SCR-WRM-001
    participant API as WRM API
    participant DB as PostgreSQL
    participant W as Admission Worker
    participant B as MOD-04 Booking
    K->>UI: Bấm Mua vé
    UI->>API: POST /performances/{id}/queue/entries
    API->>DB: nextval + INSERT WAITING + outbox queue.entry.joined
    API-->>UI: entryId, queueNumber, position, eta
    loop Mỗi tick 1 giây
        W->>DB: chọn WAITING kế tiếp, cập nhật ADMITTED
        W-->>UI: WS queue.position_updated
    end
    W-->>UI: WS queue.admitted
    UI->>API: POST /queue/entries/{id}/claim
    API-->>UI: admissionToken
    UI->>B: POST hold + X-Admission-Token
    B->>API: verify
    B-->>UI: hold ACTIVE
    B--)API: booking.hold.created
    API->>DB: entry USED
```

## WF-WRM-002 — Vòng tiếp nhận (admission tick)

| Mục | Nội dung |
|---|---|
| Actor | Admission Worker (1 instance giữ advisory lock / room) |
| Trigger | Timer `queue.tick_interval_ms` (1.000) |
| Input | Cấu hình room, `active_admitted`, tín hiệu MOD-04 (ghế còn, hold đang hoạt động) |
| Output | N entry `ADMITTED`; `head_queue_number`, số liệu tick |
| DB changes | UPDATE `queue_entries`, INSERT `admission_tokens`, UPDATE `queue_rooms.head_queue_number`, INSERT `outbox_messages` — **một transaction / tick / room** |
| Events | `queue.entry.admitted` (mỗi entry), `queue.entry.abandoned` (nội bộ) |
| Failure handling | Transaction rollback → tick sau làm lại (idempotent vì chỉ chọn `WAITING`); mất lock → worker khác nhận |

```mermaid
flowchart TD
    A["Tick (1 giây)"] --> B{"Giữ advisory lock của room?"}
    B -- Không --> Z["Bỏ qua tick"]
    B -- Có --> C{"Room OPEN và performance ON_SALE?"}
    C -- Không --> Z
    C -- Có --> D{"Hết vé (SOLD_OUT)?"}
    D -- Có --> E["Đặt admission_halted_reason = SOLD_OUT"] --> Z
    D -- Không --> F["quota = min(bucket x overload_factor, max_concurrent - active)"]
    F --> G{"quota > 0?"}
    G -- Không --> Z
    G -- Có --> H["SELECT WAITING ORDER BY queue_number LIMIT quota FOR UPDATE SKIP LOCKED"]
    H --> I{"last_seen_at quá grace?"}
    I -- Có --> J["SKIPPED (còn lượt quay lại) hoặc ABANDONED (DISCONNECTED), không trừ quota, lấy thêm"]
    J --> H
    I -- Không --> K["ADMITTED + INSERT admission_tokens + outbox"]
    K --> L["Cập nhật head_queue_number, metrics"]
    L --> M["Commit, push WS queue.admitted"]
```

## WF-WRM-003 — Mất kết nối và kết nối lại

| Mục | Nội dung |
|---|---|
| Actor | Khách, System |
| Trigger | WS đóng, không có heartbeat |
| Input | `entryId`, credential |
| Output | Trạng thái entry hiện tại |
| DB changes | UPDATE `last_seen_at`, `client_session_id` (gộp ghi ≤ 1 lần/30 giây) |
| Events | WS `queue.position_updated` hoặc `queue.admitted` khi kết nối lại |
| Failure handling | Quá grace lúc đến lượt → `ABANDONED`; client hiển thị "Xếp hàng lại" |

```mermaid
flowchart TD
    A["WS mất kết nối"] --> B["Client backoff 1, 2, 4 ... 30 giây"]
    B --> C["Kết nối lại hoặc GET entry"]
    C --> D{"Trạng thái entry"}
    D -- WAITING --> E["Tiếp tục chờ, cùng queue_number"]
    D -- ADMITTED --> F["Claim token, thời gian còn lại = exp - now"]
    D -- ABANDONED --> G["Thông báo bị bỏ qua, nút Xếp hàng lại"]
    D -- "EXPIRED / REJECTED" --> H["Thông báo lý do"]
```

## WF-WRM-004 — Phiên trùng và gộp entry khi đăng nhập

| Mục | Nội dung |
|---|---|
| Actor | System |
| Trigger | Join lặp; claim của guest vừa đăng nhập |
| Input | `userId`, `visitorId`, `clientSessionId` |
| Output | Một entry hiệu lực |
| DB changes | UPDATE `client_session_id`; hoặc UPDATE entry thua → `REJECTED`, gắn `user_id` cho entry thắng |
| Events | WS `queue.session_replaced`; `queue.entry.rejected` (nội bộ) |
| Failure handling | Unique violation khi race → đọc lại entry thắng, không lỗi cho người dùng |

```mermaid
flowchart TD
    A["Guest có entry G đăng nhập user U"] --> B{"U đã có entry hiệu lực E trong room?"}
    B -- Không --> C["Gắn user_id = U cho G"]
    B -- Có --> D{"G.queue_number < E.queue_number?"}
    D -- Có --> E1["E -> REJECTED (DUPLICATE), gắn U cho G"]
    D -- Không --> F["G -> REJECTED (DUPLICATE), tiếp tục với E"]
    E1 --> G["Push queue.session_replaced tới phiên của entry bị loại"]
    F --> G
```

## WF-WRM-005 — Hết hạn admission token

| Mục | Nội dung |
|---|---|
| Actor | Expiry job (mỗi 10 giây) |
| Trigger | `admission_tokens.expires_at < now` và entry `ADMITTED`; entry `SKIPPED` quá `recall_deadline`; entry `WAITING` quá thời gian chờ tối đa (WF-WRM-014) |
| Input | — |
| Output | Entry `EXPIRED` (đã claim hoặc hết lượt quay lại) hoặc `SKIPPED` (chưa claim, còn lượt — WF-WRM-010) |
| DB changes | UPDATE `queue_entries` (`EXPIRED`, `end_reason=TOKEN_EXPIRED` / `SKIPPED`) theo lô 1.000, `SKIP LOCKED` |
| Events | `queue.entry.expired`; WS `queue.entry_expired` |
| Failure handling | Job lỗi → lần chạy sau xử lý tiếp; verifier luôn tự kiểm `exp`, không phụ thuộc job |

Entry `USED` không chuyển `EXPIRED` (đã vào booking); token hết hạn chỉ chặn tạo hold mới.

## WF-WRM-006 — Đồng bộ vòng đời phòng theo trạng thái bán

| Mục | Nội dung |
|---|---|
| Actor | Event consumer, Scheduler |
| Trigger | `catalog.performance.sales_opened/sales_paused/sales_closed/cancelled/postponed`; `catalog.sales_phase.opened/closed` (room theo đợt — WF-WRM-012); `opens_at` |
| Input | Domain event từ MOD-02 |
| Output | Room đổi trạng thái |
| DB changes | UPDATE `queue_rooms.status`; lô UPDATE entry khi đóng |
| Events | `queue.room.opened/paused/closed` (nội bộ); WS `queue.room_status_changed` |
| Failure handling | Consumer idempotent theo `event_id` (inbox); event đến trễ/lặp không đổi kết quả |

```mermaid
sequenceDiagram
    participant EVT as MOD-02 Catalog
    participant WRM as WRM Consumer
    participant DB as PostgreSQL
    participant C as Clients
    EVT--)WRM: catalog.performance.sales_opened
    WRM->>DB: room OPEN, admission bắt đầu
    EVT--)WRM: catalog.performance.sales_paused
    WRM->>DB: room PAUSED, quota 0
    WRM-->>C: queue.room_status_changed PAUSED
    EVT--)WRM: catalog.performance.sales_closed
    WRM->>DB: room CLOSED, WAITING -> REJECTED, ADMITTED -> EXPIRED
    WRM-->>C: queue.room_status_changed CLOSED
```

## WF-WRM-007 — Hết vé và ghế quay lại

| Mục | Nội dung |
|---|---|
| Actor | Admission Worker |
| Trigger | Tín hiệu MOD-04: 0 ghế `AVAILABLE` và 0 hold hoạt động; sau đó `booking.hold.expired/released` |
| Input | Số ghế còn, số hold |
| Output | Dừng/tiếp tục tiếp nhận |
| DB changes | UPDATE `queue_rooms.admission_halted_reason` |
| Events | WS `queue.room_status_changed` (`SOLD_OUT` / `OPEN`) |
| Failure handling | Không đọc được tín hiệu MOD-04 → giữ trạng thái cũ, cảnh báo Operator |

## WF-WRM-008 — Phục hồi worker tiếp nhận sau sự cố

| Mục | Nội dung |
|---|---|
| Actor | Admission Worker, Operator |
| Trigger | Worker crash/restart, mất kết nối DB |
| Input | Trạng thái trong PostgreSQL |
| Output | Tiếp nhận tiếp tục, không cấp trùng |
| DB changes | Không có thay đổi đặc biệt — trạng thái entry là nguồn sự thật |
| Events | Outbox relay gửi lại event chưa phát |
| Failure handling | Advisory lock tự nhả khi session DB chết; worker khác nhận lock; token bucket khởi động lại ở 0 (không bùng nổ tiếp nhận); client không nhận WS sẽ thấy `ADMITTED` qua poll |

```mermaid
flowchart LR
    A["Worker A crash"] --> B["Session DB đóng, advisory lock nhả"]
    B --> C["Worker B lấy lock"]
    C --> D["Đọc cấu hình, bucket = 0"]
    D --> E["Tick tiếp: chỉ chọn WAITING"]
    E --> F["Outbox relay phát event còn tồn"]
```

## WF-WRM-009 — Rời hàng đợi

| Mục | Nội dung |
|---|---|
| Actor | Khách |
| Trigger | Bấm "Rời hàng đợi" và xác nhận |
| Input | `entryId`, credential |
| Output | Entry `ABANDONED` (`LEFT`) |
| DB changes | UPDATE entry; nếu `ADMITTED` → UPDATE `admission_tokens.revoked_at` |
| Events | `queue.entry.abandoned` (nội bộ) |
| Failure handling | Entry đã kết thúc → 409, UI coi như đã rời |

## WF-WRM-010 — Bỏ lượt, thông báo và quay lại hàng

| Mục | Nội dung |
|---|---|
| Actor | Admission Worker, Expiry job, Khách, MOD-14 Notification Center |
| Trigger | Đến lượt khi mất kết nối quá grace; hoặc token hết hạn mà chưa claim |
| Input | Entry, `recall_count`, `skip_recall_window_seconds` |
| Output | Entry quay lại `WAITING` rồi `ADMITTED`; hoặc `ABANDONED` (`SKIP_TIMEOUT`) |
| DB changes | UPDATE entry `SKIPPED` (+ `admission_tokens.revoked_at`, `revoke_reason=SKIPPED` nếu đã cấp) → UPDATE `WAITING`, `recall_count + 1` hoặc `ABANDONED` |
| Events | `queue.entry.skipped` → (MOD-14) thông báo `WRM_TURN_MISSED`; WS `queue.turn_missed`; `queue.entry.recalled`; `queue.entry.admitted` |
| Failure handling | Recall và job đóng cửa sổ đồng thời → guard `WHERE status='SKIPPED' AND recall_deadline > now()` (EC-WRM-019); thông báo trễ không gia hạn cửa sổ |

```mermaid
flowchart TD
    A["Đến lượt hoặc token hết hạn chưa claim"] --> B{"recall_count < max_recalls?"}
    B -- Không --> C["Kết thúc: ABANDONED (DISCONNECTED) hoặc EXPIRED (TOKEN_EXPIRED)"]
    B -- Có --> D["SKIPPED, recall_deadline = now + 300s, không trừ quota"]
    D --> E["Outbox queue.entry.skipped, WS queue.turn_missed"]
    E --> F["MOD-14 gửi WRM_TURN_MISSED"]
    F --> G{"Khách bấm Quay lại hàng trước hạn?"}
    G -- Có --> H["WAITING, recall_count + 1, giữ queue_number"]
    H --> I["Tick kế tiếp có quota: ADMITTED"]
    G -- Không --> J["Expiry job: ABANDONED (SKIP_TIMEOUT)"]
```

## WF-WRM-011 — Tự động giảm lưu lượng khi quá tải

| Mục | Nội dung |
|---|---|
| Actor | Overload Guard (job 10 giây), MOD-14 (metrics, cảnh báo), Operator |
| Trigger | Cửa sổ tín hiệu vượt ngưỡng `queue.overload.*` hoặc mất tín hiệu MOD-04 |
| Input | p95/tỉ lệ lỗi tạo hold (MOD-04), mức dùng pool DB, kết nối WS (MOD-14) |
| Output | `overload_factor` mới, tốc độ hiệu lực mới |
| DB changes | UPDATE `queue_rooms.overload_factor`, `overload_since`, `admission_halted_reason` (khi factor = 0) |
| Events | `queue.room.overload_changed` (nội bộ) → cảnh báo MOD-14; WS `queue.metrics_updated`; WS `queue.room_status_changed` khi factor về 0 hoặc rời 0 |
| Failure handling | Guard không chạy → tick giữ factor cuối, MOD-14 cảnh báo; tín hiệu sai → Operator tắt guard có lý do (audit) |

```mermaid
sequenceDiagram
    participant B as MOD-04 Booking
    participant O as MOD-14 Metrics
    participant G as Overload Guard
    participant DB as PostgreSQL
    participant W as Admission Worker
    participant OP as Operator
    loop Mỗi 10 giây
        G->>B: Đọc p95 và tỉ lệ lỗi tạo hold
        G->>O: Đọc pool DB và kết nối WS
        G->>G: So ngưỡng, tính factor
        G->>DB: UPDATE overload_factor + outbox
    end
    G--)OP: Cảnh báo quá tải qua MOD-14
    W->>DB: Tick dùng rate x overload_factor
    OP->>DB: (Tùy chọn) tắt guard có lý do, audit
```

## WF-WRM-012 — Phòng chờ theo đợt mở bán có kiểm tư cách

| Mục | Nội dung |
|---|---|
| Actor | Organizer, MOD-02 EVT, MOD-16 FAE, Customer, WRM |
| Trigger | Organizer tạo room cho đợt bán; `catalog.sales_phase.opened/closed`; khách join |
| Input | `salesPhaseId`, `eligibility` của đợt, `presaleCode?` |
| Output | Room của đợt mở/đóng đúng lịch; chỉ người đủ tư cách có entry |
| DB changes | INSERT `queue_rooms` (`sales_phase_id`, `eligibility`); INSERT entry khi đủ tư cách; khi đợt đóng: lô UPDATE entry `REJECTED/EXPIRED` (`PHASE_CLOSED`) |
| Events | Tiêu thụ `catalog.sales_phase.opened`, `catalog.sales_phase.closed`; phát `queue.entry.joined`, `queue.room.opened/closed`; WS `queue.room_status_changed` kèm `nextPhaseStartsAt` |
| Failure handling | Dịch vụ kiểm tư cách lỗi → 503 fail-closed; event lặp/trễ → consumer idempotent, scheduler đối chiếu trạng thái đợt 30 giây/lần |

```mermaid
sequenceDiagram
    actor K as Khách
    participant WRM as WRM API
    participant EVT as MOD-02 Event
    participant FAE as MOD-16 FAE
    participant DB as PostgreSQL
    EVT--)WRM: catalog.sales_phase.opened (đợt thành viên)
    WRM->>DB: room OPEN, bắt đầu tiếp nhận
    K->>WRM: POST queue/entries (JWT)
    alt eligibility = PRESALE_CODE
        WRM->>EVT: Đọc hash mã của đợt
    else eligibility = ACCESS_POLICY
        WRM->>FAE: checkEligibility (API-FAE-021)
    end
    alt Đủ tư cách
        WRM->>DB: INSERT entry WAITING + outbox
        WRM-->>K: 201 entry
    else Không đủ
        WRM-->>K: 403 WRM_NOT_ELIGIBLE
    end
    EVT--)WRM: catalog.sales_phase.closed
    WRM->>DB: room CLOSED, WAITING -> REJECTED (PHASE_CLOSED)
```

## WF-WRM-013 — Thứ tự ưu tiên / ngẫu nhiên trước giờ mở bán với MOD-16

| Mục | Nội dung |
|---|---|
| Actor | WRM (join, tick, publisher), MOD-16 FAE |
| Trigger | Join vào room `PRIORITY`/`RANDOMIZED_PRE_OPEN`; mỗi tick; cửa sổ ngẫu nhiên đóng |
| Input | `accessPolicyId`, `salesPhaseId`, danh tính, `joinedAt`; backlog từng lớp |
| Output | Entry có `ordering_key`/`access_class`; lô tiếp nhận theo lớp/khóa |
| DB changes | INSERT entry với khóa; UPDATE entry `ADMITTED` theo lớp; UPDATE `admission_halted_reason` (`ORDERING_PENDING`/`POLICY_PAUSED`) |
| Events | `queue.entry.joined`, `queue.entry.admitted`; WS `queue.position_updated` với `orderingPending` |
| Failure handling | API-FAE-020 timeout 50 ms → khóa FIFO + `ordering_fallback` + cảnh báo; API-FAE-022 lỗi → tick quota 0 cho tới khi FAE trả lời (không tự đổi luật giữa chừng) |

```mermaid
flowchart TD
    A["Join"] --> B["Gọi API-FAE-020 getOrderingKey"]
    B -- "OK" --> C["Lưu ordering_key, access_class"]
    B -- "Timeout/lỗi" --> D["Khóa FIFO, ordering_fallback = true, cảnh báo"]
    C --> E{"Chế độ?"}
    D --> E
    E -- PRIORITY --> F["Tick: API-FAE-022 trả số lượt từng lớp"]
    F --> G["Chọn WAITING theo ordering_key trong từng lớp"]
    E -- RANDOMIZED_PRE_OPEN --> H{"Cửa sổ đã đóng?"}
    H -- Chưa --> I["Quota 0, ORDERING_PENDING, ẩn vị trí"]
    H -- Rồi --> J["Xếp hạng theo khóa, đẩy vị trí, tiếp nhận theo khóa"]
```

## WF-WRM-014 — Hết thời gian chờ tối đa

| Mục | Nội dung |
|---|---|
| Actor | Expiry job, MOD-14 Notification Center, Khách |
| Trigger | Thời gian chờ tính được (đã trừ thời gian dừng tiếp nhận) chạm `max_wait_minutes − max_wait_warning_minutes` rồi `max_wait_minutes` |
| Input | `max_wait_minutes`, `joined_at`, `halted_seconds_at_join`, `room.halted_seconds_total` |
| Output | Cảnh báo một lần; entry `EXPIRED` (`MAX_WAIT_EXCEEDED`) |
| DB changes | UPDATE `max_wait_warned_at`; UPDATE entry `EXPIRED` theo lô, `SKIP LOCKED` |
| Events | `queue.entry.max_wait_warned` (MOD-14 gửi `WRM_MAX_WAIT_WARNING`), WS `queue.max_wait_warning`; `queue.entry.expired`, WS `queue.entry_expired` |
| Failure handling | Job dừng → entry chờ lâu hơn cấu hình nhưng không mất lượt; lần chạy sau xử lý tồn; Operator tăng giới hạn → áp dụng ngay |

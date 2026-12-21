# Data Model — MOD-15 GSO

> Trạng thái: **Đề xuất (Planned)** — chưa có migration có phiên bản.
> Quy ước: bảng `snake_case` số nhiều, PK UUID (UUIDv7), tiền `BIGINT` VND, `timestamptz` UTC, audit fields
> `created_at, created_by, updated_at, updated_by`, `version` cho optimistic locking.
> Bảng GSO sở hữu: `allocation_batches`, `allocation_batch_items`, `allocation_batch_runs`, `allocation_solver_limits`
> (đã ghi trong [domain-model.md](../../08-system-design/domain-model.md) — bảng bổ sung) và `allocation_objective_profiles` (mới theo đặc tả v2, FEAT-GSO-017 — **chưa có** trong domain-model, cần bổ sung).
> GSO chỉ **đọc** `performance_seats` (8 trạng thái, domain-model §3.4) qua service MOD-04; không ghi bảng ghế/hold/đơn.
> Bảng tham chiếu do MOD-06 SSA sở hữu: `allocation_requests`, `allocation_results`, `allocation_policies`
> ([data-model MOD-06](../06-smart-seat-allocation/data-model.md)). Bảng ghế/hold do MOD-04 sở hữu.

## 1. ER

```mermaid
erDiagram
    PERFORMANCES ||--o{ ALLOCATION_BATCHES : scopes
    ALLOCATION_BATCHES ||--o{ ALLOCATION_BATCH_ITEMS : contains
    ALLOCATION_BATCHES ||--o{ ALLOCATION_BATCH_RUNS : runs
    ALLOCATION_BATCH_RUNS |o--o| ALLOCATION_BATCHES : selected_by
    ALLOCATION_REQUESTS ||--|| ALLOCATION_BATCH_ITEMS : wraps
    ALLOCATION_REQUESTS ||--o{ ALLOCATION_RESULTS : produces
    ALLOCATION_RESULTS |o--o| ALLOCATION_BATCH_ITEMS : assigned_to
    SEAT_HOLDS |o--o| ALLOCATION_BATCH_ITEMS : holds
    ALLOCATION_OBJECTIVE_PROFILES |o--o{ ALLOCATION_BATCHES : configures

    ALLOCATION_BATCHES {
        uuid id PK
        uuid performance_id FK
        uuid organization_id FK
        varchar type
        varchar status
        uuid source_draw_id
        uuid_array tier_ids
        jsonb config
        varchar commit_mode
        timestamptz window_opens_at
        timestamptz window_closes_at
        timestamptz closed_at
        uuid seat_map_version_id FK
        uuid objective_profile_id FK
        int profile_version
        varchar source_kind
        uuid source_dry_run_id
        timestamptz expires_at
        jsonb evaluation
        bytea snapshot_payload
        varchar snapshot_hash
        uuid selected_run_id FK
        jsonb metrics
        timestamptz approval_deadline
        uuid approved_by
        varchar lease_owner
        timestamptz lease_expires_at
        int attempt
        varchar failure_reason
        varchar cancel_reason
        int version
    }
    ALLOCATION_BATCH_ITEMS {
        uuid id PK
        uuid batch_id FK
        uuid request_id FK
        uuid user_id FK
        int priority_rank
        timestamptz submitted_at
        varchar status
        varchar unassigned_reason
        uuid assigned_result_id FK
        numeric satisfaction
        uuid hold_id
        timestamptz hold_expires_at
        uuid order_id
        smallint repair_round
        varchar idempotency_key
        int version
    }
    ALLOCATION_BATCH_RUNS {
        uuid id PK
        uuid batch_id FK
        varchar algorithm
        varchar strategy_key
        varchar runner
        jsonb params
        bigint seed
        varchar status
        timestamptz started_at
        timestamptz finished_at
        int duration_ms
        int iterations
        boolean timed_out
        boolean validator_passed
        numeric objective_value
        numeric upper_bound
        jsonb metrics
        jsonb solution
        boolean is_selected
    }
    ALLOCATION_OBJECTIVE_PROFILES {
        uuid id PK
        uuid organization_id FK
        uuid event_id FK
        varchar name
        varchar scope
        boolean is_preset
        varchar status
        varchar objective_mode
        jsonb lexicographic_order
        jsonb weights
        jsonb zones
        jsonb zone_targets
        int version
    }
    ALLOCATION_SOLVER_LIMITS {
        uuid id PK
        int max_timeout_ms
        int max_batch_requests
        int max_candidates_per_group
        int max_dry_run_seats
        int max_dry_run_timeout_ms
        int version
    }
```

## 2. Bảng

### 2.1. `allocation_batches`

| Cột | Kiểu | Null | Ràng buộc / Ghi chú |
|---|---|---|---|
| id | uuid | N | PK |
| performance_id | uuid | N | FK `performances.id` (EVT) — 1 batch = 1 performance (INV-014) |
| organization_id | uuid | N | FK `organizations.id`; dẫn xuất từ event, dùng cho scope |
| type | varchar(20) | N | CHECK ∈ (`BEST_AVAILABLE`,`LOTTERY`,`DRY_RUN`) |
| status | varchar(20) | N | CHECK ∈ (DRAFT, OPEN, CLOSED, SOLVING, SOLVED, PENDING_APPROVAL, COMMITTING, COMMITTED, FINALIZED, FAILED, CANCELLED) |
| source_draw_id | uuid | Y | FK `lottery_draws.id` (FAE); UNIQUE khi khác null (chống event trùng) |
| source_batch_id | uuid | Y | DRY_RUN: batch nguồn |
| tier_ids | uuid[] | N | Tier áp dụng; rỗng = mọi tier |
| config | jsonb | N | Ảnh chụp policy `gso.*` tại thời điểm OPEN (bất biến sau OPEN) |
| commit_mode | varchar(20) | N | CHECK ∈ (`AUTO`,`MANUAL_APPROVAL`); LOTTERY ⇒ MANUAL_APPROVAL |
| window_opens_at, window_closes_at | timestamptz | Y | CHECK `window_closes_at > window_opens_at` |
| closed_at | timestamptz | Y | Thời điểm snapshot |
| seat_map_version_id | uuid | Y | Phiên bản sơ đồ lúc OPEN; so lại khi CLOSE (BR-GSO-028) (bất biến — INV-008) |
| objective_profile_id | uuid | Y | FK `allocation_objective_profiles.id`; hồ sơ nguồn của trọng số (giá trị đã sao chép vào `config`) |
| profile_version | int | Y | Version hồ sơ tại lúc sao chép (BR-GSO-036) |
| source_kind | varchar(20) | Y | Chỉ DRY_RUN: CHECK ∈ (`BATCH_SNAPSHOT`,`GENERATOR`,`LIVE_INVENTORY`) |
| source_dry_run_id | uuid | Y | Batch `BEST_AVAILABLE` tạo bằng áp dụng chạy thử: id dry-run (tham chiếu logic sang `lab.allocation_batches`, không FK chéo schema) |
| expires_at | timestamptz | Y | Chỉ DRY_RUN `LIVE_INVENTORY`: `created_at + gso.dry_run_ttl_hours` |
| evaluation | jsonb | Y | Báo cáo đánh giá ghi một lần khi `FINALIZED` (FEAT-GSO-019, BR-GSO-038); không UPDATE sau đó |
| snapshot_payload | bytea | Y | Nén: bitmap AVAILABLE + giá + cờ accessible theo `map_seat` index (≈ vài trăm KB với 50.000 ghế — ước lượng thiết kế, chưa đo) |
| snapshot_hash | varchar(64) | Y | SHA-256 của payload |
| selected_run_id | uuid | Y | FK `allocation_batch_runs.id` (deferrable) |
| metrics | jsonb | Y | occupancyRate, customersServed, groupsServed, groupsSeatedTogether, togetherRate, orphanSeats, orphanSeatsBefore, orphanSeatsAfter, orphanRate, splitRate, satisfactionRate, minSatisfaction, priorityInversions, balanceScore, zoneOccupancy, revenuePotentialVnd, revenueRealizedVnd, latencyMs, fallbackUsed |
| approval_deadline | timestamptz | Y | MANUAL_APPROVAL |
| approved_by, approved_at | uuid, timestamptz | Y | |
| lease_owner, lease_expires_at, attempt | varchar, timestamptz, int | Y/Y/N | Điều phối worker; `attempt` mặc định 0 |
| failure_reason, cancel_reason | varchar(200) | Y | `cancel_reason` có mã chuẩn ở đầu: `USER_REQUEST`, `PERFORMANCE_SALES_STOPPED`, `SEAT_MAP_CHANGE_PENDING`, `SEAT_MAP_CHANGED`, `APPROVAL_TIMEOUT` |
| created_at, created_by, updated_at, updated_by, version | — | N | Audit + optimistic lock |

Index / constraint:

| Tên | Định nghĩa | Mục đích |
|---|---|---|
| `uq_batches_one_open` | UNIQUE (performance_id, type) WHERE status = 'OPEN' | Một batch OPEN mỗi performance/type |
| `ix_batches_status_closes` | (status, window_closes_at) | Job đóng batch |
| `ix_batches_status_lease` | (status, lease_expires_at) WHERE status = 'SOLVING' | Phát hiện lease hết hạn |
| `ix_batches_org_perf` | (organization_id, performance_id, created_at DESC) | Danh sách cho Organizer |
| `uq_batches_draw` | UNIQUE (source_draw_id) WHERE source_draw_id IS NOT NULL | Idempotent khi nhận `access.draw.completed` |
| `ix_batches_profile` | (objective_profile_id) WHERE objective_profile_id IS NOT NULL | Tra batch dùng một hồ sơ |
| `ck_batches_live_source` | CHECK (source_kind IS NULL OR type = 'DRY_RUN') | `source_kind` chỉ cho dry-run |

### 2.2. `allocation_batch_items`

| Cột | Kiểu | Null | Ràng buộc / Ghi chú |
|---|---|---|---|
| id | uuid | N | PK |
| batch_id | uuid | N | FK `allocation_batches.id` |
| request_id | uuid | N | FK `allocation_requests.id` (SSA), UNIQUE |
| user_id | uuid | N | FK `users.id` |
| priority_rank | int | N | UNIQUE (batch_id, priority_rank); cấp bằng sequence trong transaction nhận item |
| submitted_at | timestamptz | N | Thời điểm server nhận hợp lệ |
| status | varchar(20) | N | CHECK ∈ (QUEUED, WITHDRAWN, ASSIGNED, UNASSIGNED, CONFLICTED, HELD, ACCEPTED, CONVERTED, DECLINED, EXPIRED, CANCELLED) |
| unassigned_reason | varchar(30) | Y | CHECK ∈ (NO_FEASIBLE_BLOCK, NO_CONTIGUOUS_BLOCK, BUDGET_TOO_LOW, ORPHAN_LIMIT, LOW_SATISFACTION, CONFLICT, SOLVER_FAILED, CANDIDATE_ERROR, INVALID_REQUEST); bắt buộc khi status = UNASSIGNED |
| assigned_result_id | uuid | Y | FK `allocation_results.id` (SSA) |
| satisfaction | numeric(5,4) | Y | CHECK 0..1 |
| hold_id | uuid | Y | Tham chiếu logic `seat_holds.id` (BKG, type ALLOCATION) — không FK chéo module ghi |
| hold_expires_at | timestamptz | Y | Sao chép từ BKG để hiển thị |
| order_id | uuid | Y | Tham chiếu logic `orders.id` |
| repair_round | smallint | N | Mặc định 0; CHECK ≤ 3 |
| idempotency_key | varchar(100) | N | Key client (submit); UNIQUE (user_id, idempotency_key) |
| created_at, created_by, updated_at, updated_by, version | — | N | |

Index / constraint:

| Tên | Định nghĩa | Mục đích |
|---|---|---|
| `uq_items_user_active` | UNIQUE (batch_id, user_id) WHERE status NOT IN ('WITHDRAWN','CANCELLED') | BR-GSO-002 |
| `uq_items_rank` | UNIQUE (batch_id, priority_rank) | Thứ tự ưu tiên duy nhất |
| `ix_items_hold` | (hold_id) WHERE hold_id IS NOT NULL | Consumer `booking.hold.*` |
| `ix_items_user` | (user_id, created_at DESC) | Trang "của tôi" |
| `ck_items_held_has_hold` | CHECK (status NOT IN ('HELD','ACCEPTED','CONVERTED') OR hold_id IS NOT NULL) | Toàn vẹn |

### 2.3. `allocation_batch_runs`

| Cột | Kiểu | Null | Ghi chú |
|---|---|---|---|
| id | uuid | N | PK |
| batch_id | uuid | N | FK |
| algorithm | varchar(30) | N | CHECK ∈ (`GREEDY`,`LOCAL_SEARCH`,`LARGEST_FIRST_GREEDY`,`DP_SEGMENT_MATCHING`,`MCMF_ZONE_BALANCE`,`ILP_CPSAT`,`CP_SAT_INTERVAL`,`PARETO_EPSILON`,`FALLBACK_GREEDY`,`REPAIR_GREEDY`) |
| strategy_key | varchar(100) | N | `<algorithm>#<profileId hoặc hash trọng số>` — khóa chiến lược để so sánh/áp dụng (FEAT-GSO-010, 018) |
| runner | varchar(10) | N | `TS` (thư viện TypeScript: greedy, LS, largest-first, DP + matching, MCMF) / `PYTHON` (OR-Tools: ILP, CP-SAT, Pareto ε-constraint) |
| params | jsonb | N | M, trọng số, timeout, iterations limit, neighborhood |
| seed | bigint | N | PRNG seed |
| status | varchar(20) | N | CHECK ∈ (RUNNING, SUCCEEDED, TIMED_OUT, FAILED) |
| started_at, finished_at, duration_ms | — | Y | |
| iterations | int | Y | Số vòng local search thực hiện (phục vụ tái lập) |
| timed_out, validator_passed | boolean | N | |
| objective_value | numeric(12,6) | Y | F |
| upper_bound | numeric(12,6) | Y | Cận trên (ILP/LP relaxation) |
| metrics | jsonb | Y | Như `allocation_batches.metrics` + `candidateCount`, `gapToIlpBound` |
| solution | jsonb | Y | `[{itemId, seatIds}]` — lời giải đầy đủ của run (để so sánh) |
| is_selected | boolean | N | Tối đa 1 run selected/batch: UNIQUE (batch_id) WHERE is_selected |

Append-only sau khi `finished_at` có giá trị (không UPDATE kết quả run).

### 2.4. `allocation_solver_limits`

Một dòng cấu hình nền tảng. Cột: `max_timeout_ms` (mặc định 30.000), `max_batch_requests` (5.000), `max_candidates_per_group` (50), `max_dry_run_seats` (100.000), `max_dry_run_timeout_ms` (600.000), audit + `version`. CHECK theo [validations.md](validations.md) §5. Mọi thay đổi ghi `audit_logs` before/after.

### 2.5. `allocation_objective_profiles`

| Cột | Kiểu | Null | Ràng buộc / Ghi chú |
|---|---|---|---|
| id | uuid | N | PK |
| organization_id | uuid | Y | FK `organizations.id`; null với hồ sơ mẫu |
| event_id | uuid | Y | FK `events.id`; bắt buộc khi `scope = EVENT` |
| name | varchar(80) | N | Tên hiển thị |
| scope | varchar(20) | N | CHECK ∈ (`PRESET`,`ORGANIZATION`,`EVENT`) |
| is_preset | boolean | N | true cho 5 hồ sơ mẫu (seed, chỉ đọc) |
| status | varchar(10) | N | CHECK ∈ (`ACTIVE`,`ARCHIVED`) |
| objective_mode | varchar(20) | N | CHECK ∈ (`WEIGHTED_SUM`,`LEXICOGRAPHIC`) |
| lexicographic_order | jsonb | Y | Thứ tự mục tiêu khi `LEXICOGRAPHIC` |
| weights | jsonb | N | 7 khóa; tổng = 1 và `revenue` ≤ trần kiểm tra ở Domain (BR-GSO-036) |
| zones | jsonb | Y | `[{zoneId, label, sectionIds[]}]`; null = mỗi section một khu |
| zone_targets | jsonb | Y | `{zoneId: 0..1}` |
| created_at, created_by, updated_at, updated_by, version | — | N | Audit + optimistic lock |

| Tên | Định nghĩa | Mục đích |
|---|---|---|
| `uq_profiles_name` | UNIQUE (organization_id, scope, event_id, lower(name)) WHERE status = 'ACTIVE' | Tên duy nhất trong phạm vi |
| `ck_profiles_event_scope` | CHECK ((scope = 'EVENT') = (event_id IS NOT NULL)) | Toàn vẹn phạm vi |
| `ix_profiles_org` | (organization_id, status) | Danh sách SCR-GSO-010 |

Hồ sơ không bao giờ bị xóa cứng (batch tham chiếu); lưu trữ bằng `status = ARCHIVED`. Thay đổi ghi `audit_logs` before/after qua `AuditService`.

### 2.6. Dữ liệu DRY_RUN

Batch `DRY_RUN` và runs của nó lưu ở schema `lab` với cùng cấu trúc (`lab.allocation_batches`, `lab.allocation_batch_items`, `lab.allocation_batch_runs`); DB role của worker dry-run chỉ có quyền ghi `lab` (INV-012, BR-GSO-023). Dữ liệu người dùng trong snapshot nguồn được thay bằng hash ẩn danh trước khi sao chép.

## 3. Ownership, lifecycle, transaction boundaries

| Bảng | Ghi bởi | Đọc bởi | Lifecycle / Retention (đề xuất) |
|---|---|---|---|
| allocation_batches | GSO | GSO, MOD-19, MOD-13, Analytics | Giữ 24 tháng; `snapshot_payload` xóa sau 90 ngày khi FINALIZED (giữ hash) |
| allocation_batch_items | GSO | GSO, Customer (own) | Theo vòng đời đơn hàng |
| allocation_batch_runs | GSO | GSO, LAB | 24 tháng |
| allocation_solver_limits | GSO (Super Admin) | GSO | Vĩnh viễn, audit |
| allocation_objective_profiles | GSO (Organizer; seed hồ sơ mẫu) | GSO, MOD-19 (WF27), MOD-13 | Vĩnh viễn (lưu trữ thay vì xóa) |
| lab.allocation_batches (`LIVE_INVENTORY`) | GSO worker dry-run | GSO | Xóa sau 30 ngày kể từ `expires_at` (đề xuất) |

| Transaction | Phạm vi |
|---|---|
| T1 Submit | AllocationHistoryPort tạo `allocation_requests` + `allocation_batch_items` (+ đóng batch nếu đủ size) — một transaction; `SELECT … FOR UPDATE` dòng batch để cấp rank |
| T2 Close | UPDATE batch `OPEN→CLOSED` + snapshot (read-only REPEATABLE READ trên `performance_seats`) + ghi payload |
| T3 Solve result | INSERT runs + AllocationHistoryPort lưu `allocation_results` + UPDATE items + UPDATE batch `SOLVED` + INSERT outbox — một transaction |
| T4 Commit từng item | Gọi MOD-04 (transaction của BKG cho hold) → sau khi thành công UPDATE item `HELD` (idempotency key `gso:{batchId}:{itemId}` đảm bảo gọi lại an toàn) |
| T5 Event consumer | UPDATE item theo `booking.hold.*` + kiểm tra FINALIZED (khi FINALIZED: tính và ghi `evaluation`) — một transaction, idempotent theo `event_id` |
| T6 Hồ sơ | INSERT/UPDATE `allocation_objective_profiles` với `version` (optimistic lock) + audit — một transaction |
| T7 Áp dụng chạy thử | Đọc `lab.allocation_batches` (read-only) → INSERT batch `DRAFT` (schema vận hành) với `source_dry_run_id` + bản ghi idempotency — một transaction ở schema vận hành; không ghi ngược vào `lab` |

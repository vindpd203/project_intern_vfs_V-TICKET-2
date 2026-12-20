# Data Model — MOD-19 Event Digital Twin (TWN)

> Trạng thái: **Đề xuất (Proposed)** — chưa có migration/bảng. Tên bảng theo [domain-model §2](../../08-system-design/domain-model.md).
> Toàn bộ nằm trong schema **`sim`** (INV-012, [ADR-010](../../18-decisions/ADR-010-simulation-data-isolation.md)).
> Tổng hợp toàn hệ thống: [ERD.md](../../09-database/ERD.md), [data-dictionary.md](../../09-database/data-dictionary.md).

## 1. ER

```mermaid
erDiagram
    SIM_SCENARIOS ||--o{ SIM_SCENARIOS : "parent_of"
    SIM_SCENARIOS ||--o{ SIM_RUNS : "executed_as"
    SIM_RUNS ||--o{ SIM_RUN_EVENTS : "records"
    SIM_RUNS ||--o{ SIM_RUNS : "baseline_of"
    SIM_RUNS ||--o{ SIM_CONFIG_PROMOTIONS : "promoted_from"
    SIM_DECISION_ANALYSES ||--o{ SIM_CONFIG_PROMOTIONS : "recommends"
    SIM_SCENARIOS {
        uuid id PK
        uuid organization_id
        uuid parent_scenario_id FK
        int version
        text status
        text purpose
        uuid source_performance_id
        uuid seat_map_version_id
        bytea inventory_snapshot
        char snapshot_hash
        jsonb policy_snapshot
        jsonb behavior_config
        jsonb queue_config
        jsonb pricing_config
        jsonb map_change_config
        jsonb incident_config
        uuid recovery_plan_id
        int horizon_minutes
        jsonb event_config_snapshot
        jsonb pricing_snapshot
        jsonb sales_config_snapshot
        jsonb source_versions
        jsonb population_config
        char population_hash
        jsonb capacity_change_config
        jsonb seat_strategy_config
    }
    SIM_RUNS {
        uuid id PK
        uuid scenario_id FK
        int scenario_version
        text status
        bigint seed
        text engine_version
        text allocation_lib_version
        char result_hash
        jsonb kpi_summary
        uuid baseline_run_id FK
        uuid replication_group_id
        int replication_index
        bigint replication_master_seed
        int version
    }
    SIM_RUN_EVENTS {
        uuid run_id PK
        bigint seq PK
        bigint sim_time_ms
        text event_type
        int agent_id
        jsonb payload
    }
    SIM_DECISION_ANALYSES {
        uuid id PK
        uuid organization_id
        uuid source_performance_id
        text name
        jsonb candidates
        text baseline_label
        jsonb cost_model
        jsonb weights
        jsonb constraints
        jsonb risk_thresholds
        jsonb results
        text analyzer_version
    }
    SIM_CONFIG_PROMOTIONS {
        uuid id PK
        uuid organization_id
        uuid event_id
        uuid performance_id
        uuid run_id FK
        uuid decision_analysis_id FK
        text category
        text target_module
        jsonb changes
        jsonb source_versions
        text status
        uuid approval_request_id
        int version
    }
```

## 2. `sim.scenarios`

| Cột | Kiểu | Null | Ràng buộc / Ghi chú |
|---|---|---|---|
| `id` | uuid | N | PK (UUIDv7) |
| `organization_id` | uuid | N | Scope; tham chiếu logic tới `organizations` (không FK chéo schema) |
| `name` | varchar(120) | N | |
| `description` | text | Y | ≤ 2.000 ký tự |
| `purpose` | text | N | CHECK IN (`SALES`, `POLICY`, `RECOVERY_DRY_RUN`, `WHAT_IF`, `MAP_EVALUATION`, `CAPACITY_EVALUATION`, `STRATEGY_EVALUATION`) |
| `status` | text | N | CHECK IN (`DRAFT`, `LOCKED`, `ARCHIVED`) |
| `version` | int | N | ≥ 1 |
| `parent_scenario_id` | uuid | Y | FK `sim.scenarios(id)`; lineage version |
| `lineage_id` | uuid | N | Id chung cho mọi version; UNIQUE (`lineage_id`, `version`) |
| `source_performance_id` | uuid | Y | Tham chiếu logic `performances` |
| `seat_map_version_id` | uuid | N | Tham chiếu logic `seat_map_versions` (bất biến khi `PUBLISHED`) |
| `inventory_snapshot` | bytea | N | Mảng trạng thái ghế nén (1 byte/ghế: 3 bit trạng thái theo 8 trạng thái `AVAILABLE, HELD, PAYMENT_PENDING, SOLD, BLOCKED, MAINTENANCE, RESERVED, RECOVERY_HOLD` + 3 bit `block_reason` + 1 bit `view_restriction`) theo thứ tự `map_seats` ổn định. Cách engine dùng từng trạng thái: [state-machine §3](state-machine.md#3-trạng-thái-agent-và-ghế-trong-mô-hình-không-lưu-thành-bảng) |
| `snapshot_taken_at` | timestamptz | N | |
| `snapshot_hash` | char(64) | N | SHA-256 của snapshot + seat map version id |
| `seat_count` | int | N | CHECK `seat_count BETWEEN 1 AND 50000` (BR-TWN-007, mục tiêu nghiên cứu) |
| `policy_snapshot` | jsonb | N | holdTtlSeconds, maxTicketsPerOrder, maxActiveHoldsPerUser, admissionTokenTtlSeconds, giá theo tier (giá trị **đang dùng** sau override) |
| `event_config_snapshot` | jsonb | Y | FEAT-TWN-001 (v2): sự kiện, trạng thái sự kiện/suất diễn, lịch suất, venue, hạng vé, chính sách hủy/hoàn. Null khi tạo từ seat map version |
| `pricing_snapshot` | jsonb | Y | Bảng giá theo hạng/khu, quy tắc dynamic pricing hiệu lực, trần/sàn, chương trình khuyến mãi đang hoạt động (không chứa mã voucher cá nhân) |
| `sales_config_snapshot` | jsonb | Y | Sales phases, giới hạn vé, cấu hình phòng chờ, chính sách truy cập (tham số MOD-16) |
| `source_versions` | jsonb | N | `{ "eventPolicy": {id, version}, "salesPhases": [...], "pricingPolicy": {...}, "accessPolicy": {...}, "seatMapVersionId": ... }` — mốc phát hiện drift (BR-TWN-032); `{}` khi tạo từ seat map version |
| `population_config` | jsonb | Y | FEAT-TWN-015 |
| `population_hash` | char(64) | Y | Có khi `populationSeed` được ghim |
| `capacity_change_config` | jsonb | Y | FEAT-TWN-016 |
| `seat_strategy_config` | jsonb | Y | FEAT-TWN-017; null → mặc định `SSA_RECOMMEND` |
| `arrival_config` | jsonb | N | Tổng agent (≤ 200.000), hàm cường độ đến |
| `behavior_config` | jsonb | N | Profiles (FEAT-TWN-002) |
| `queue_config` | jsonb | Y | FEAT-TWN-004 |
| `pricing_config` | jsonb | Y | FEAT-TWN-006 |
| `map_change_config` | jsonb | Y | FEAT-TWN-008 |
| `incident_config` | jsonb | Y | FEAT-TWN-007 (gồm `refundConfig` từ v2) |
| `recovery_plan_id` | uuid | Y | Bắt buộc khi `purpose=RECOVERY_DRY_RUN` (CHECK) |
| `horizon_minutes` | int | N | CHECK 1..10080 (7 ngày mô phỏng) |
| `archived_at` | timestamptz | Y | |
| `created_at`, `created_by`, `updated_at`, `updated_by` | timestamptz / uuid | N | Audit fields |
| `row_version` | int | N | Optimistic lock cho PATCH |

Index: (`organization_id`, `status`, `created_at` DESC); (`source_performance_id`); (`recovery_plan_id`) WHERE `recovery_plan_id IS NOT NULL`.
DB trigger: chặn UPDATE các cột cấu hình khi `status <> 'DRAFT'` (BR-TWN-004).

## 3. `sim.runs`

| Cột | Kiểu | Null | Ràng buộc / Ghi chú |
|---|---|---|---|
| `id` | uuid | N | PK |
| `scenario_id` | uuid | N | FK `sim.scenarios(id)` |
| `scenario_version` | int | N | Sao chép để truy vết |
| `organization_id` | uuid | N | Phi chuẩn hóa cho truy vấn scope |
| `purpose` | text | N | Như scenario |
| `status` | text | N | CHECK IN (`CREATED`, `RUNNING`, `PAUSED`, `COMPLETED`, `CANCELLED`, `FAILED`) |
| `seed` | bigint | N | ≥ 0 (BR-TWN-003) |
| `prng_algorithm` | text | N | Ví dụ `xoshiro256**` (đề xuất — [algorithms.md](algorithms.md)) |
| `engine_version` | text | N | SemVer của engine |
| `allocation_lib_version` | text | N | Version thư viện allocation (ADR-009) |
| `commit_sha` | char(40) | N | Commit build đang chạy |
| `speed_factor` | text | N | CHECK IN (`1`, `10`, `60`, `600`, `MAX`) |
| `log_level` | text | N | CHECK IN (`SUMMARY`, `FULL`) |
| `sim_clock_ms` | bigint | N | Đồng hồ mô phỏng hiện tại, mặc định 0 |
| `events_processed` | bigint | N | |
| `prefix_hash` | char(64) | Y | Hash tích lũy tại checkpoint gần nhất (WF-TWN-005) |
| `result_hash` | char(64) | Y | Bắt buộc khi `COMPLETED` (CHECK) |
| `kpi_summary` | jsonb | Y | KPI cuối/tạm (`partial: true` khi FAILED/CANCELLED) |
| `nondeterministic_metrics` | jsonb | Y | Đo wall-clock (thời gian gọi allocation…) — **không** tính vào hash |
| `baseline_run_id` | uuid | Y | FK `sim.runs(id)` (what-if) |
| `replication_group_id` | uuid | Y | FEAT-TWN-019; mọi run của nhóm cùng giá trị |
| `replication_index` | smallint | Y | 0..N−1; UNIQUE (`replication_group_id`, `replication_index`); CHECK cả ba cột replication cùng null hoặc cùng khác null |
| `replication_master_seed` | bigint | Y | `seed = splitmix64(replication_master_seed + replication_index)` (BR-TWN-029) |
| `worker_id`, `heartbeat_at` | text, timestamptz | Y | Giám sát worker |
| `recovery_count` | smallint | N | Số lần fast-forward |
| `failure_reason` | text | Y | `TIMEOUT`, `WORKER_ERROR`, `NON_DETERMINISM_DETECTED`, `MODEL_INVARIANT_VIOLATION`, `ARITHMETIC_OVERFLOW` |
| `cancel_reason` | text | Y | `USER`, `PAUSE_EXPIRED`, `OPERATOR_LOAD_SHED` |
| `cancel_requested` | boolean | N | Xem state-machine ghi chú |
| `stale` | boolean | N | Dry-run có plan đã rời `DRAFT` |
| `idempotency_key` | varchar(64) | N | UNIQUE (`requested_by`, `idempotency_key`) |
| `requested_by` | uuid | N | |
| `started_at`, `paused_at`, `completed_at` | timestamptz | Y | |
| `created_at`, `created_by`, `updated_at`, `updated_by` | | N | Audit fields |
| `version` | int | N | Optimistic lock (`If-Match`) |

Index: (`organization_id`, `status`); (`scenario_id`, `created_at` DESC); partial (`status`) WHERE `status IN ('CREATED','RUNNING','PAUSED')` cho kiểm tra quota và job giám sát; (`replication_group_id`) WHERE `replication_group_id IS NOT NULL`. Quota đếm `COUNT(DISTINCT COALESCE(replication_group_id, id))` trên run hoạt động (BR-TWN-029).

## 4. `sim.run_events`

| Cột | Kiểu | Null | Ràng buộc / Ghi chú |
|---|---|---|---|
| `run_id` | uuid | N | PK phần 1, FK `sim.runs(id)` |
| `seq` | bigint | N | PK phần 2, tăng liên tục từ 1 |
| `sim_time_ms` | bigint | N | Thời gian mô phỏng |
| `event_type` | text | N | Bổ sung v2: `CAPACITY_CHANGED`, `PERFORMANCE_CANCELLED`, `PERFORMANCE_POSTPONED`, `REFUND_REQUESTED`, `REFUND_COMPLETED`, `ALTERNATIVE_ACCEPTED`, `BATCH_ALLOCATED`, `ALLOCATION_FALLBACK`, `PAYMENT_STARTED`. Vòng 1: `AGENT_ARRIVED`, `QUEUE_JOINED`, `QUEUE_ADMITTED`, `QUEUE_ABANDONED`, `ADMISSION_EXPIRED`, `SEATS_ALLOCATED`, `HOLD_CREATED`, `HOLD_EXPIRED`, `HOLD_RELEASED`, `CART_ABANDONED`, `PAYMENT_FAILED`, `ORDER_PAID`, `PRICE_CHANGED`, `INCIDENT_STARTED`, `INCIDENT_ENDED`, `SECTION_CLOSED`, `RECOVERY_OFFERED`, `RECOVERY_ACCEPTED`, `RECOVERY_DECLINED`, `RECOVERY_EXPIRED`, `KPI_SNAPSHOT` |
| `agent_id` | int | Y | Id agent tổng hợp trong run (không phải user thật) |
| `payload` | jsonb | N | Ví dụ `{ "seatIdx": [1201,1202], "priceVnd": 1500000 }` |
| `created_at` | timestamptz | N | |

- Append-only (DB role chỉ INSERT/SELECT/DELETE theo retention). Không có `updated_*`.
- Partition: RANGE theo `created_at` (tháng) để xóa theo retention bằng DROP PARTITION (BR-TWN-019).
- Ghi theo lô (COPY hoặc multi-row INSERT, đề xuất 1.000–5.000 dòng/lô); `logLevel=SUMMARY` chỉ ghi `KPI_SNAPSHOT` + sự kiện sự cố.

## 5. `sim.decision_analyses` (mới — FEAT-TWN-018/019/020)

| Cột | Kiểu | Null | Ràng buộc / Ghi chú |
|---|---|---|---|
| `id` | uuid | N | PK |
| `organization_id` | uuid | N | Scope |
| `source_performance_id` | uuid | Y | Suất diễn chung của các ứng viên (null nếu khác nhau hoặc từ seat map version) |
| `name` | varchar(120) | N | |
| `candidates` | jsonb | N | 1–4 phần tử {`label`, `runId` \| `replicationGroupId`, `scenarioId`, `scenarioVersion`, `snapshotHash`} |
| `baseline_label` | varchar(20) | Y | Bắt buộc khi ≥ 2 ứng viên |
| `cost_model` | jsonb | N | Số tiền nguyên VND, phí theo basis point |
| `weights`, `constraints`, `risk_thresholds` | jsonb | Y | Đầu vào FEAT-TWN-019/020 |
| `results` | jsonb | N | `comparison`, `costBenefit`, `customerImpact`, `risk`, `recommendation`, `ranking`, `rejected`, `status`, `warnings`, `simulated: true` |
| `analyzer_version` | text | N | Version thuật toán phân tích (tái lập) |
| `created_at`, `created_by` | timestamptz, uuid | N | Bản ghi bất biến — không có `updated_*` |

Index: (`organization_id`, `created_at` DESC); (`source_performance_id`, `created_at` DESC). Bất biến: role `sim_writer` chỉ INSERT/SELECT trên bảng này (BR-TWN-028).

## 6. `sim.config_promotions` (mới — FEAT-TWN-022)

| Cột | Kiểu | Null | Ràng buộc / Ghi chú |
|---|---|---|---|
| `id` | uuid | N | PK |
| `organization_id`, `event_id`, `performance_id` | uuid | N | Tham chiếu logic (không FK chéo schema) |
| `scenario_id`, `scenario_version`, `run_id` | uuid, int, uuid | N | FK `sim.scenarios`, `sim.runs` |
| `decision_analysis_id` | uuid | Y | FK `sim.decision_analyses(id)` |
| `candidate_label` | varchar(20) | Y | Nhãn ứng viên khi tạo từ phân tích |
| `category` | text | N | CHECK IN (`SALES_POLICY`, `PRICING`, `QUEUE_POLICY`, `SEAT_STRATEGY`) |
| `target_module` | text | N | CHECK IN (`EVT`, `PRC`, `WRM`, `FAE`, `GSO`, `SSA`) |
| `changes` | jsonb | N | [{`field`, `currentValue`, `proposedValue`}], không rỗng |
| `source_versions` | jsonb | N | Version nguồn tại thời điểm tạo yêu cầu |
| `status` | text | N | CHECK IN (`PENDING_APPROVAL`, `APPROVED`, `APPLIED`, `APPLY_FAILED`, `REJECTED`, `CANCELLED`, `EXPIRED`) — [state-machine §4](state-machine.md#4-config-promotion-simconfig_promotionsstatus--nội-bộ-module) |
| `approval_request_id` | uuid | N | Tham chiếu logic `approval_requests` (MOD-01) |
| `reason` | text | N | Lý do của người tạo (10–1.000 ký tự) |
| `effective_from` | timestamptz | Y | |
| `decided_by`, `decided_at`, `decision_reason` | uuid, timestamptz, text | Y | Sao chép từ `identity.approval.*` |
| `applied_at`, `apply_result` | timestamptz, jsonb | Y | Từ API-TWN-034 |
| `idempotency_key` | varchar(64) | N | UNIQUE (`requested_by`, `idempotency_key`, `category`) |
| `requested_by` | uuid | N | |
| `created_at`, `created_by`, `updated_at`, `updated_by` | | N | Audit fields |
| `version` | int | N | Optimistic lock |

Index: partial UNIQUE (`performance_id`, `category`) WHERE `status IN ('PENDING_APPROVAL','APPROVED')` (BR-TWN-033); (`organization_id`, `status`); (`approval_request_id`) UNIQUE.

## 7. Ownership, lifecycle, transaction

| Chủ đề | Quy định |
|---|---|
| Ownership | Chỉ MOD-19 ghi schema `sim`. MOD-12 đọc kết quả qua event/API, không đọc bảng trực tiếp. Module đích của chuyển cấu hình nhận dữ liệu qua `twin.config.promotion_requested` và tự ghi bảng của mình (`event_policies`, `sales_phases`, `pricing_policies`, `access_policies`…) — TWN không ghi các bảng đó |
| DB role | `sim_writer`: CRUD trên `sim.*`, SELECT trên view snapshot chỉ-đọc; **không** INSERT/UPDATE/DELETE schema vận hành (INV-012) |
| Transaction: tạo scenario | Đọc snapshot trong một transaction `REPEATABLE READ READ ONLY` trên replica/primary → INSERT scenario trong transaction riêng ở schema `sim` |
| Transaction: tạo run | Một transaction: kiểm tra quota (`SELECT … FOR UPDATE` trên dòng đếm quota của tổ chức hoặc advisory lock theo `organization_id`), INSERT run, UPDATE scenario `LOCKED`, INSERT outbox |
| Transaction: tiến độ | Mỗi lô: INSERT `run_events` + UPDATE `sim_clock_ms`, `events_processed`, `prefix_hash`, `heartbeat_at` trong cùng transaction → checkpoint nhất quán |
| Transaction: tạo yêu cầu chuyển cấu hình | Một transaction: đọc version nguồn (chỉ-đọc) → INSERT `sim.config_promotions` → tạo approval request qua service của MOD-01 (bảng của MOD-01 do MOD-01 ghi) → INSERT outbox `twin.config.promotion_requested` |
| Lifecycle | Scenario: `DRAFT → LOCKED → ARCHIVED`; run events xóa sau 30 ngày; KPI giữ đến archive + 365 ngày (đề xuất); `sim.decision_analyses` và `sim.config_promotions` không xóa theo retention event log (BR-TWN-036) |
| Audit | Tạo/sửa/archive scenario, start/cancel run, cấu hình sự cố, dry-run, export, tạo phân tích quyết định, tạo/rút/kết quả yêu cầu chuyển cấu hình → `audit_logs` (shared kernel, qua `AuditService`); tra cứu/xuất nhật ký ở MOD-20 |

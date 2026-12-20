# Data Model — MOD-13 Simulation & Performance Laboratory (LAB)

> Trạng thái: **Đề xuất** — chưa có bảng. Schema **`lab`** chỉ tồn tại trong DB của môi trường test (INV-012, BR-LAB-001/002).
> Bốn bảng `lab.test_scenarios`, `lab.test_runs`, `lab.benchmark_results`, `lab.datasets` theo [domain-model §2](../../08-system-design/domain-model.md) (`lab.datasets` đã được domain model liệt kê).
> Môi trường đích **không** lưu DB: đọc từ file cấu hình triển khai (allowlist). Đặc tả v2 **không thêm bảng**: chỉ thêm cột/giá trị (tổng hợp ở §7).

## 1. ER

```mermaid
erDiagram
    LAB_TEST_SCENARIOS ||--o{ LAB_TEST_RUNS : "executed_as"
    LAB_DATASETS ||--o{ LAB_TEST_RUNS : "used_by"
    LAB_TEST_RUNS ||--o{ LAB_BENCHMARK_RESULTS : "produces"
    LAB_TEST_SCENARIOS {
        uuid id PK
        text code
        int version
        text type
        text status
        text script_ref
        char script_sha256
        jsonb load_profile
        jsonb thresholds
        jsonb fault_plan
        jsonb user_mix
        jsonb scale_plan
        boolean destructive
    }
    LAB_DATASETS {
        uuid id PK
        text environment_id
        text generator_version
        bigint seed
        jsonb params
        text status
        char checksum
    }
    LAB_TEST_RUNS {
        uuid id PK
        uuid scenario_id FK
        uuid dataset_id FK
        text environment_id
        text status
        text approval_status
        uuid approval_request_id
        text cancel_reason
        char commit_sha
        jsonb machine_config
        text verdict
        boolean is_baseline
    }
    LAB_BENCHMARK_RESULTS {
        uuid id PK
        uuid run_id FK
        text subject
        text metric
        numeric value
        text unit
        text scale_label
        boolean measured
    }
```

## 2. `lab.test_scenarios`

| Cột | Kiểu | Null | Ràng buộc / Ghi chú |
|---|---|---|---|
| `id` | uuid | N | PK |
| `code` | varchar(60) | N | Ví dụ `BKG-HOLD-SAME-SEAT-10K`; UNIQUE (`code`, `version`) |
| `name` | varchar(120) | N | |
| `version` | int | N | ≥ 1 |
| `type` | text | N | CHECK IN (`LOAD`, `STRESS`, `SPIKE`, `SOAK`, `CONCURRENCY`, `FAILURE`, `BENCHMARK`, `SCALABILITY`) — `SCALABILITY` thêm theo đặc tả v2 |
| `status` | text | N | CHECK IN (`DRAFT`, `LOCKED`, `ARCHIVED`) |
| `destructive` | boolean | N | = `type IN ('STRESS','SOAK','FAILURE') OR (type = 'SCALABILITY' AND scale_plan->>'dimension' = 'SUT_REPLICAS')` (generated column) |
| `script_ref` | varchar(300) | N | Đường dẫn script trong repo (vị trí thư mục test là quyết định mở) |
| `script_sha256` | char(64) | N | Hash nội dung script tại thời điểm đăng ký |
| `load_profile` | jsonb | N | executor k6, stages, VU, arrival rate, `durationMinutes`, `warmupSeconds` |
| `thresholds` | jsonb | N | `[{ metric, aggregation, op, value, scope }]` ví dụ p95 `http_req_duration{name:hold}` < giá trị đề xuất |
| `target_refs` | text[] | Y | Mục tiêu được kiểm chứng (ví dụ `CONCURRENT_USERS_50K`, `SAME_SEAT_10K`, `BATCH_REFUND_10K`) |
| `invariant_checks` | text[] | Y | `INV-001`, `INV-002`, `INV-004`, `INV-005`, `INV-006` |
| `fault_plan` | jsonb | Y | Bắt buộc khi `type=FAILURE` (CHECK); phần tử `{ fault, group, atSecond, durationSeconds, target, params }` — catalog ở [business-rules §3](business-rules.md#3-fault-catalog-và-kiểm-tra-phục-hồi) |
| `user_mix` | jsonb | Y | `[{ persona, pct, params }]` + `thinkTime` (FEAT-LAB-013, BR-LAB-021) |
| `scale_plan` | jsonb | Y | `{ dimension, points[], holdSecondsPerPoint, stopOnThresholdBreach }`; CHECK bắt buộc khi `type=SCALABILITY` (FEAT-LAB-014) |
| `default_dataset_id` | uuid | Y | FK `lab.datasets(id)` |
| `archived_at` | timestamptz | Y | |
| `created_at`, `created_by`, `updated_at`, `updated_by` | | N | Audit fields |
| `row_version` | int | N | Optimistic lock |

Trigger: chặn UPDATE `load_profile`, `thresholds`, `fault_plan`, `user_mix`, `scale_plan`, `script_*` khi `status <> 'DRAFT'` (BR-LAB-010).

## 3. `lab.datasets`

| Cột | Kiểu | Null | Ràng buộc / Ghi chú |
|---|---|---|---|
| `id` | uuid | N | PK |
| `name` | varchar(120) | N | |
| `kind` | text | N | CHECK IN (`DATABASE`, `ALGORITHM_FILE`) |
| `environment_id` | varchar(40) | N | Phải thuộc allowlist khi tạo (kiểm tra ở application) |
| `generator_version` | varchar(20) | N | |
| `seed` | bigint | N | |
| `params` | jsonb | N | `seats` (≤ 100.000), `sectionsPerVenue`, `users` (≤ 250.000), `paidOrders` (≤ 20.000), `walletBalanceVnd`, `performances`; v2: `events`, `performancesPerEvent`, `ticketTypes` (≤ 8), `eventStatusMix`, `seatStateMix` (chỉ `BLOCKED`/`MAINTENANCE`/`RESERVED`), `viewRestrictedPct`, `standingZones`, `orderMix`, `syntheticActors` ([validations §2](validations.md#2-dataset)) |
| `status` | text | N | CHECK IN (`GENERATING`, `READY`, `FAILED`, `PURGED`) |
| `checksum` | char(64) | Y | Bắt buộc khi `READY` |
| `row_counts` | jsonb | Y | Số dòng theo bảng nghiệp vụ được sinh |
| `artifact_uri` | varchar(500) | Y | File JSON (dataset thuật toán) |
| `purged_at` | timestamptz | Y | |
| `created_at`, `created_by`, `updated_at`, `updated_by` | | N | |

UNIQUE (`environment_id`, `generator_version`, `seed`, `params_hash`) — `params_hash` là cột generated SHA-256 của `params` chuẩn hóa → sinh lại cùng tham số trả về dataset có sẵn.

## 4. `lab.test_runs`

| Cột | Kiểu | Null | Ràng buộc / Ghi chú |
|---|---|---|---|
| `id` | uuid | N | PK |
| `scenario_id`, `scenario_version` | uuid, int | N | FK `lab.test_scenarios(id)` |
| `dataset_id` | uuid | Y | FK `lab.datasets(id)`; bắt buộc trừ benchmark tự sinh input |
| `environment_id` | varchar(40) | N | |
| `status` | text | N | CHECK IN (`CREATED`, `RUNNING`, `COMPLETED`, `CANCELLED`, `FAILED`) — không có `PAUSED` |
| `approval_status` | text | N | CHECK IN (`NOT_REQUIRED`, `PENDING`, `APPROVED`, `REJECTED`, `EXPIRED`) |
| `approval_request_id` | uuid | Y | Tham chiếu `approval_requests.id` của engine phê duyệt MOD-01 (không FK chéo module; cùng DB nhưng khác bounded context) — bắt buộc khi `approval_status <> 'NOT_REQUIRED'` |
| `approved_by`, `approved_at`, `approval_expires_at`, `approval_note` | | Y | Sao chép từ payload `identity.approval.approved`/`rejected`; CHECK `approved_by <> created_by` (giữ làm lớp phòng thủ thứ hai) |
| `closed_reason`, `closed_at` | text, timestamptz | Y | **Deprecated (ADR-014) → `cancel_reason` + `ended_at`** (domain model đã có `CREATED → CANCELLED`, [state-machine §1](state-machine.md#hủy-run-trước-khi-chạy)); không ghi mới |
| `commit_sha` | char(40) | N | |
| `dirty` | boolean | N | Working tree có thay đổi chưa commit |
| `seed` | bigint | Y | Seed của load script (nếu script dùng ngẫu nhiên) |
| `machine_config` | jsonb | Y | `{ sut: {...}, generator: {...}, db: {...} }`: CPU model, cores, RAM GB, disk, OS, container limits |
| `runtime_versions` | jsonb | Y | Node, PostgreSQL, k6, Redis |
| `colocated` | boolean | Y | BR-LAB-005 |
| `scaling` | jsonb | Y | `{ measuredScale, targetScale, method, assumptions }` (BR-LAB-004) |
| `metadata_complete` | boolean | N | Tính khi `FINISHED` (BR-LAB-003) |
| `runner_id`, `heartbeat_at`, `last_chunk_seq` | | Y | Giám sát + ingest idempotent |
| `generator_saturated` | boolean | N | BR-LAB-018 |
| `verdict` | text | Y | `PASS`, `FAIL`, `INCONCLUSIVE`; `NOT_VERIFIED` cho mục tiêu khi quy mô < mục tiêu (trong `verdict_details`) |
| `verdict_details` | jsonb | Y | Ngưỡng đạt/không đạt, `invariantViolations`, `recoveryChecks`, `breakingPoint`, `regressions`; v2: `correctness` (bộ đếm `FINAL`, giá trị `null` = không đo được, `evidence` ≤ 100 ID/bộ đếm, `observerOverhead`), `scalingCurve[]` (điểm, trạng thái §5 state-machine), `personaMetrics[]`, `refundBatch` (FEAT-LAB-015) |
| `fault_timeline` | jsonb | Y | `FAILURE` |
| `partial` | boolean | N | `CANCELLED`/`FAILED` |
| `failure_reason`, `cancel_reason` | text | Y | `cancel_reason` ∈ {`USER_ABORT`, `ABORTED_BEFORE_START`, `APPROVAL_REJECTED`, `APPROVAL_EXPIRED`}; `failure_reason` thêm `PROVIDER_CONTROL_UNAVAILABLE`, `BUSINESS_PRECONDITION_FAILED` (v2) |
| `teardown_status` | text | Y | `DONE`, `FAILED`, `PENDING_MANUAL` |
| `is_baseline` | boolean | N | Partial UNIQUE (`scenario_id`, `environment_id`) WHERE `is_baseline` |
| `artifacts` | jsonb | Y | URI k6 summary, chuỗi thời gian thô, log |
| `idempotency_key` | varchar(64) | N | UNIQUE (`created_by`, `idempotency_key`) |
| `started_at`, `ended_at` | timestamptz | Y | |
| `created_at`, `created_by`, `updated_at`, `updated_by`, `version` | | N | |

Index: partial UNIQUE (`environment_id`) WHERE `status='RUNNING' AND scenario_type <> 'BENCHMARK'` (khóa môi trường — cột `scenario_type` phi chuẩn hóa từ scenario, BR-LAB-008); (`scenario_id`, `created_at` DESC); (`status`, `heartbeat_at`) cho job giám sát.

## 5. `lab.benchmark_results`

| Cột | Kiểu | Null | Ràng buộc / Ghi chú |
|---|---|---|---|
| `id` | uuid | N | PK |
| `run_id` | uuid | N | FK `lab.test_runs(id)` |
| `subject` | varchar(120) | N | Endpoint (`POST /api/v1/holds`), luồng (`checkout_flow`) hoặc thuật toán (`gso.local_search`) |
| `subject_version` | varchar(40) | Y | Version thuật toán/thư viện |
| `metric` | varchar(60) | N | `latency_p50_ms`, `latency_p95_ms`, `latency_p99_ms`, `rps`, `error_rate`, `success_count`, `invariant_violations`, `occupancy_rate`, `orphan_rate`, `group_satisfaction_rate`, `optimality_gap`, `timeout_count`, `recovery_time_s`, `heap_mb_drift`, `events_per_s`; v2: `throughput_holds_per_s`, `throughput_orders_paid_per_s`, `throughput_payments_per_s`, `throughput_refunds_per_s`, `throughput_tickets_issued_per_s`, `throughput_checkins_per_s`, `cpu_pct`, `ram_mb`, `db_connections_max`, `double_sold_seats`, `duplicate_tickets`, `duplicate_payments`, `duplicate_refunds`, `duplicate_ledger_entries`, `duplicate_checkins`, `scaling_efficiency`, `backlog_peak`, `backlog_drain_s`, `refund_batch_completion_s`, `persona_conversion_rate`, `persona_abandoned_holds`, `persona_payment_failures` |
| `value` | numeric | N | |
| `unit` | varchar(20) | N | |
| `scale_label` | varchar(60) | N | Ví dụ `seats=10000;users=5000`; run `SCALABILITY`: `point=2;replicas=2`; bộ đếm tính đúng: `phase=FINAL` hoặc `phase=LIVE_MAX` |
| `measured` | boolean | N | `true` = đo thực; `false` = quy đổi (BR-LAB-004) |
| `sample_count` | int | Y | |
| `repetition` | int | Y | Lần lặp (benchmark) |
| `created_at` | timestamptz | N | |

UNIQUE (`run_id`, `subject`, `metric`, `scale_label`, `measured`, `repetition`) → ingest idempotent. Append-only.

## 6. Ownership, transaction, lifecycle

| Chủ đề | Quy định |
|---|---|
| Ownership | Chỉ MOD-13 ghi schema `lab`. Dữ liệu nghiệp vụ tổng hợp do dataset generator ghi vào bảng của module khác **trong DB môi trường test**, qua service của module đó hoặc seed script đã review |
| DB role | `lab_writer`: CRUD `lab.*`; không có quyền trên schema `sim` |
| Transaction: tạo run | INSERT run + scenario `LOCKED` + outbox trong một transaction |
| Transaction: runner nhận | UPDATE `status='RUNNING'` có điều kiện (`status='CREATED' AND approval_status IN ('NOT_REQUIRED','APPROVED') AND approval_expires_at > now()` khi cần duyệt); partial unique index đảm bảo một run/môi trường |
| Transaction: tạo run destructive | INSERT run + gọi service engine phê duyệt MOD-01 tạo `approval_requests` (MOD-01 ghi bảng của nó) + outbox, cùng transaction |
| Consumer `identity.approval.*` | UPDATE run có điều kiện `approval_request_id = :id AND approval_status = 'PENDING'` → idempotent khi event giao lại; rejected → `status='CANCELLED'`, `cancel_reason='APPROVAL_REJECTED'` |
| Transaction: ingest `FINISHED` | INSERT `benchmark_results` (ON CONFLICT DO NOTHING) + UPDATE verdict/status + outbox `lab.run.completed` |
| Lifecycle | Artifact thô 30 ngày; run + results đến archive + 365 ngày; baseline giữ vĩnh viễn (BR-LAB-015) |
| Audit | Tạo/sửa scenario, sinh/purge dataset, tạo/abort run, nhận kết quả phê duyệt, promote baseline, export (kể cả báo cáo trước/sau) → `audit_logs` qua `AuditService` (shared kernel); tra cứu/xuất audit thuộc MOD-20 |

## 7. Thay đổi theo đặc tả v2 (tổng hợp)

| Bảng | Thay đổi | Lý do |
|---|---|---|
| `lab.test_scenarios` | Giá trị `type` mới `SCALABILITY`; cột mới `user_mix`, `scale_plan`; công thức `destructive` mở rộng | FEAT-LAB-013, FEAT-LAB-014 |
| `lab.test_runs` | Cột mới `approval_request_id`; `closed_reason`/`closed_at` Deprecated → `cancel_reason`; giá trị `failure_reason` mới; cấu trúc `verdict_details` mở rộng | Engine phê duyệt MOD-01, domain-model §3.13, FEAT-LAB-014..016 |
| `lab.datasets` | Khóa `params` mới (sự kiện, hạng vé, `seatStateMix`, `orderMix`, `syntheticActors`) | FEAT-LAB-002 mở rộng |
| `lab.benchmark_results` | Tên metric mới (throughput nghiệp vụ, bộ đếm tính đúng, quy mô, backlog, hoàn tiền, persona) — không đổi cấu trúc | FEAT-LAB-010, 013..016 |

Dữ liệu nghiệp vụ tổng hợp mới (sự kiện ở nhiều trạng thái, ghế `BLOCKED`/`MAINTENANCE`/`RESERVED`, đơn nhiều trạng thái, tài khoản tổng hợp) nằm trong bảng của module sở hữu **trong DB môi trường test**, gắn `lab_dataset_id`, ghi qua service/seed script của module đó (BR-LAB-002, BR-LAB-026).

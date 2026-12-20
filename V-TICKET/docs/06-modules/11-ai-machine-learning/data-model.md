# Data Model — MOD-11 AI & Machine Learning (AIM)

> **Đề xuất (Proposed).** Bảng AIM đặt trong schema `ml` (OD-AIM-5). Quy ước UUID PK, `timestamptz` UTC, audit fields, `version` cho optimistic lock. File dữ liệu/artifact nằm ở lưu trữ ngoài DB (OD-AIM-2); DB chỉ giữ metadata + URI + checksum.
> AIM **không** lưu PII: mọi định danh người dùng là `user_pseudo_id` (HMAC). Ngoại lệ có kiểm soát theo đặc tả v2: xem §8.

## 1. ER

```mermaid
erDiagram
    ML_DATASETS ||--o{ ML_DATASETS : parent_of
    ML_MODELS ||--o{ ML_MODEL_VERSIONS : has
    ML_DATASETS ||--o{ ML_MODEL_VERSIONS : trains
    ML_MODEL_VERSIONS ||--o{ PREDICTIONS : produces
    ML_DATASETS {
        uuid id PK
        uuid parent_dataset_id FK
        varchar kind
        varchar source_type
        numeric synthetic_ratio
        varchar status
        bigint row_count
        char checksum_sha256
    }
    ML_MODELS {
        uuid id PK
        varchar family
        varchar scope_type
        uuid organization_id
        boolean enabled
        varchar primary_metric
    }
    ML_MODEL_VERSIONS {
        uuid id PK
        uuid model_id FK
        uuid dataset_id FK
        varchar status
        varchar algorithm
        int random_seed
        char artifact_sha256
        boolean was_production
    }
    PREDICTIONS {
        uuid id PK
        uuid model_version_id FK
        varchar family
        varchar target_type
        varchar target_id
        jsonb value
        timestamptz expires_at
        boolean is_alert
    }
```

## 2. `ml_datasets`

| Cột | Kiểu | Null | Ràng buộc / Ghi chú |
|---|---|---|---|
| id | uuid | N | PK |
| parent_dataset_id | uuid | Y | FK → `ml_datasets.id` (CLEANED ← RAW, FEATURES ← CLEANED) |
| kind | varchar(10) | N | `RAW`, `CLEANED`, `FEATURES` |
| source_type | varchar(10) | N | `REAL`, `SYNTHETIC`, `MIXED` |
| synthetic_ratio | numeric(4,3) | N | 0..1 |
| source_spec | jsonb | N | `{sourceType, from, to, eventTypes[], simRunIds[], seeds[]}` |
| organization_id | uuid | Y | Null = nền tảng |
| target_family | varchar(32) | Y | Bắt buộc với `FEATURES` |
| feature_spec_id, feature_spec_version, feature_spec_hash | varchar | Y | Bắt buộc với `FEATURES` |
| leakage_check | varchar(8) | Y | `PASSED`/`FAILED` (FEATURES) |
| salt_version | int | N | Phiên bản salt bút danh |
| schema_version | int | N | Schema event |
| status | varchar(10) | N | `BUILDING`, `READY`, `FAILED`, `ARCHIVED`, `PURGED` |
| row_count | bigint | Y | `CHECK (row_count >= 0)` |
| storage_uri | text | Y | Đường dẫn file Parquet |
| checksum_sha256 | char(64) | Y | Bắt buộc khi `READY` |
| quality_report | jsonb | Y | CLEANED: trùng, null rate, vi phạm schema |
| failure_reason | varchar(64) | Y | |
| created_at, created_by, updated_at, updated_by, version | | N | |

Ràng buộc: `CHECK (status <> 'READY' OR checksum_sha256 IS NOT NULL)`; `CHECK (kind <> 'FEATURES' OR feature_spec_hash IS NOT NULL)`. Index: `(kind, status, created_at)`, `(organization_id, created_at)`.

## 3. `ml_models`

| Cột | Kiểu | Null | Ghi chú |
|---|---|---|---|
| id | uuid | N | PK |
| family | varchar(32) | N | `DEMAND_FORECAST`, `REVENUE_FORECAST`, `SELLOUT_TIME`, `ANOMALY_DETECTION`, `EVENT_RECOMMENDATION`, `CUSTOMER_SEGMENTATION`, `QUEUE_ABANDONMENT` |
| scope_type | varchar(12) | N | `PLATFORM`/`ORGANIZATION` |
| organization_id | uuid | Y | Bắt buộc khi `ORGANIZATION` |
| name | varchar(100) | N | |
| primary_metric | varchar(32) | N | Ví dụ `WAPE`, `F1`, `SILHOUETTE`, `AUC_ROC`, `NDCG_AT_10` |
| customer_facing | boolean | N | true cho `EVENT_RECOMMENDATION` (BR-AIM-007) |
| enabled | boolean | N | Kill switch (BR-AIM-024) |
| version + audit fields | | N | |

Unique: `(family, scope_type, organization_id)`.

## 4. `ml_model_versions`

| Cột | Kiểu | Null | Ghi chú |
|---|---|---|---|
| id | uuid | N | PK |
| model_id | uuid | N | FK |
| version_no | int | N | Tăng dần theo model, unique `(model_id, version_no)` |
| dataset_id | uuid | N | FK → dataset `FEATURES` |
| algorithm | varchar(40) | N | Ví dụ `SEASONAL_NAIVE`, `HIST_GRADIENT_BOOSTING_QUANTILE`, `ISOLATION_FOREST`, `KMEANS`, `LOGISTIC_REGRESSION`, `ITEM_ITEM_COOCCURRENCE` |
| hyperparams | jsonb | N | |
| random_seed | int | N | |
| code_git_sha | char(40) | N | Commit của pipeline |
| synthetic_ratio | numeric(4,3) | N | Kế thừa dataset |
| status | varchar(20) | N | `QUEUED`, `TRAINING`, `TRAINED`, `FAILED`, `CANCELLED`, `EVALUATED`, `PENDING_APPROVAL`, `REJECTED`, `PRODUCTION`, `ARCHIVED` |
| artifact_uri | text | Y | |
| artifact_sha256 | char(64) | Y | Bắt buộc từ `TRAINED` |
| metrics | jsonb | Y | Validation metrics |
| evaluation_report | jsonb | Y | Từ `EVALUATED` |
| was_production | boolean | N | Cho rollback |
| requested_by, requested_at, justification | | Y | Promotion request |
| approved_by, approved_at, decision_note | | Y | `CHECK (approved_by IS NULL OR (approved_by <> created_by AND approved_by <> requested_by))` |
| promoted_at, archived_at | timestamptz | Y | |
| failure_reason | varchar(64) | Y | |
| version + audit fields | | N | `created_by` = người yêu cầu huấn luyện |

Unique/index: `UNIQUE (model_id) WHERE status = 'PRODUCTION'` (BR-AIM-012); `(model_id, status)`; `(status, created_at)`.

## 5. `predictions`

| Cột | Kiểu | Null | Ghi chú |
|---|---|---|---|
| id | uuid | N | PK |
| model_version_id | uuid | N | FK (lineage — BR-AIM-014) |
| family | varchar(32) | N | Denormalized |
| target_type | varchar(16) | N | `PERFORMANCE`, `TIER`, `EVENT`, `USER_PSEUDO`, `QUEUE_ROOM`, `ENTITY_WINDOW` |
| target_id | varchar(80) | N | UUID nghiệp vụ hoặc `user_pseudo_id` |
| organization_id | uuid | Y | Scope (BR-AIM-028) |
| horizon_start, horizon_end | timestamptz | Y | |
| value | jsonb | N | Ví dụ `{p10,p50,p90}`, `{score, topFeatures}`, `{items:[...]}`, `{segmentId}` |
| data_quality_flag | varchar(20) | N | `OK`, `INSUFFICIENT_DATA`, `SYNTHETIC_ONLY`, `SAMPLED` |
| job_id | uuid | N | |
| batch_no | int | N | Unique `(job_id, batch_no, target_type, target_id, horizon_start)` — idempotent ingest |
| generated_at | timestamptz | N | |
| expires_at | timestamptz | Y | Null với cảnh báo `OPEN` |
| is_alert | boolean | N | |
| alert_status | varchar(14) | Y | `OPEN`, `ACKNOWLEDGED`, `DISMISSED` |
| acknowledged_by, acknowledged_at, ack_note | | Y | |

Index: `(family, target_type, target_id, expires_at DESC)` — serving; `(organization_id, family, generated_at)`; `(is_alert, alert_status, generated_at) WHERE is_alert`. Đề xuất partition theo tháng `generated_at` (retention 90 ngày dễ drop partition).

## 6. Nguồn đọc (không sở hữu)

| Nguồn | Chủ sở hữu | Cách đọc |
|---|---|---|
| `domain_events` | Shared kernel | View `ml_src.v_events_pseudonymized` (payload đã bỏ PII, `user_pseudo_id`) |
| `sim.runs`, `sim.run_events` | MOD-19 TWN | GRANT SELECT cho role `ml_pipeline` |
| `events`, `performances`, `ticket_tiers` | MOD-02 EVT | View metadata (không PII) |
| `price_history` | MOD-07 PRC | View |
| Consent cá nhân hóa | MOD-01 ACC | Service interface khi phục vụ gợi ý (OD-AIM-4) |
| Sự kiện nghiệp vụ cho read model và bộ phát hiện (đặc tả v2) | MOD-04, 05, 07, 08, 09, 10, 02, 03, 12, 16 | Consumer domain event (danh sách ở [api-specification.md §5](api-specification.md)); không đọc trực tiếp bảng vận hành (BR-AIM-050) |
| Dữ liệu báo cáo chi tiết của module khác | Module sở hữu dữ liệu | Port `ReportDataProvider` (API-AIM-046) |
| `approval_requests` | MOD-01 ACC | Chỉ lưu `approval_request_id`; trạng thái nhận qua `identity.approval.approved/rejected` |

## 7. Transaction boundaries & lifecycle

| Thao tác | Transaction |
|---|---|
| Promote/rollback | 1 transaction: version cũ `ARCHIVED` + version mới `PRODUCTION` + outbox + audit |
| Ingest lô | 1 transaction/lô ≤ 10.000 dòng; unique key chống trùng |
| Ack alert | UPDATE có điều kiện `alert_status='OPEN'` + audit |
| Retention | Job hằng ngày: purge file dataset, drop partition predictions > 90 ngày |

## 8. Bổ sung theo đặc tả v2 (Phase 5)

> Bảng `anomaly_alerts`, `report_definitions`, `report_runs`, `report_exports` đã được [domain-model.md](../../08-system-design/domain-model.md) giao cho AIM. `analytics_daily_facts` là read model **đề xuất**, chưa có trong domain-model (đã gửi yêu cầu bổ sung). Tất cả đặt trong schema `ml` (OD-AIM-5), trạng thái **⬜ Not Started (Planned)**.
> Ngoại lệ có kiểm soát với nguyên tắc "không lưu PII": `anomaly_alerts.subject_user_id` (UUID nội bộ, không kèm tên/email/SĐT) để Operator và MOD-16 xử lý cảnh báo; API cho Analyst chỉ trả `subject_pseudo_id` (BR-AIM-043). `report_definitions.recipients` và `report_runs.requested_by` là UUID người dùng nội bộ phục vụ phân quyền.

### 8.1 ER bổ sung

```mermaid
erDiagram
    ML_MODELS ||--o{ ML_MODEL_VERSIONS : has
    ML_MODEL_VERSIONS ||--o{ ANOMALY_ALERTS : "scored_by (nullable)"
    REPORT_DEFINITIONS ||--o{ REPORT_RUNS : schedules
    REPORT_RUNS ||--o{ REPORT_EXPORTS : exports
    ANALYTICS_DAILY_FACTS }o--|| REPORT_RUNS : "read_by"
    ANOMALY_ALERTS {
        uuid id PK
        varchar anomaly_type
        varchar detector
        varchar severity
        varchar status
        uuid subject_user_id
        varchar subject_pseudo_id
        varchar dedupe_key
        int occurrence_count
    }
    REPORT_DEFINITIONS {
        uuid id PK
        varchar definition_type
        varchar template_code
        varchar schedule
        varchar status
        uuid organization_id
    }
    REPORT_RUNS {
        uuid id PK
        uuid definition_id FK
        varchar status
        date period_start
        date period_end
        timestamptz data_as_of
        boolean is_superseded
    }
    REPORT_EXPORTS {
        uuid id PK
        uuid run_id FK
        varchar format
        varchar status
        timestamptz expires_at
    }
    ANALYTICS_DAILY_FACTS {
        date fact_date PK
        uuid performance_id PK
        uuid zone_id PK
        uuid tier_id PK
        int tickets_sold
        bigint gross_revenue_vnd
    }
```

### 8.2 Cột mới trên bảng hiện có

| Bảng | Cột | Kiểu | Null | Ghi chú |
|---|---|---|---|---|
| `ml_models` | `family` | varchar(32) | N | Bổ sung giá trị `TRAFFIC_FORECAST`, `OCCUPANCY_FORECAST`, `SEAT_PREFERENCE`, `PROMOTION_IMPACT`, `PRICE_ELASTICITY` (12 họ) |
| `ml_models` | `serving_mode` | varchar(14) | N | `MODEL` (mặc định), `FALLBACK_ONLY` (BR-AIM-045) |
| `ml_models` | `health_status` | varchar(10) | N | `OK`, `DEGRADED`, `UNKNOWN` (mặc định) — BR-AIM-044 |
| `ml_models` | `fallback_rule_code` | varchar(40) | Y | Mã quy tắc dự phòng đăng ký trong code (FEAT-AIM-023) |
| `ml_model_versions` | `approval_request_id` | uuid | Y | Tham chiếu `approval_requests.id` của MOD-01 (không FK chéo schema); unique khi khác null |
| `ml_model_versions` | `live_metrics` | jsonb | Y | `{ primaryMetric, liveValue, baselineLiveValue, observations, excludedNoActual, psiByFeature{} }` |
| `ml_model_versions` | `live_metrics_updated_at` | timestamptz | Y | |
| `ml_model_versions` | `approved_by`, `approved_at`, `decision_note` | | Y | Từ đặc tả v2: sao chép từ event `identity.approval.approved/rejected` (người quyết định do engine MOD-01 kiểm SoD); CHECK SoD cũ giữ làm lớp phòng thủ thứ hai |
| `predictions` | `target_type` | varchar(16) | N | Thêm `ZONE`, `SALES_PHASE`, `PROMOTION_SET` |
| `predictions` | `performance_id`, `zone_id` | uuid | Y | Truy vấn theo suất/khu (FEAT-AIM-005, 006, 015, 019) |
| `predictions` | `actual_value` | jsonb | Y | Giá trị thực tế khi đã quan sát (FEAT-AIM-022) |
| `predictions` | `actual_observed_at` | timestamptz | Y | |
| `predictions` | `fallback_rule` | varchar(40) | Y | Khác null khi kết quả từ quy tắc dự phòng |
| `predictions` | `data_quality_flag` | varchar(20) | N | Thêm `RULE_BASED_FALLBACK` |
| `predictions` | `is_alert`, `alert_status`, `acknowledged_by`, `acknowledged_at`, `ack_note` | | | **Deprecated (ADR-014) → `anomaly_alerts`**. Giữ cột đến khi migration chuyển dữ liệu cũ; không ghi mới. Index `(is_alert, alert_status, generated_at)` bỏ cùng lúc |

Index mới: `predictions (performance_id, family, zone_id, expires_at DESC)`; `predictions (family, actual_observed_at) WHERE actual_value IS NOT NULL` (job giám sát).

### 8.3 `anomaly_alerts`

| Cột | Kiểu | Null | Ràng buộc / Ghi chú |
|---|---|---|---|
| id | uuid | N | PK |
| anomaly_type | varchar(24) | N | `ABNORMAL_PURCHASE`, `REPEATED_HOLD`, `ABNORMAL_TRANSACTION`, `ABNORMAL_TRANSFER`, `SYSTEM_WIDE` |
| detector | varchar(8) | N | `MODEL` (Isolation Forest), `RULE` |
| rule_code | varchar(40) | Y | Bắt buộc khi `detector = RULE` |
| model_version_id | uuid | Y | FK → `ml_model_versions.id`; bắt buộc khi `detector = MODEL` |
| severity | varchar(8) | N | `LOW`, `MEDIUM`, `HIGH`, `CRITICAL` |
| score | numeric(5,4) | N | 0..1 |
| subject_type | varchar(12) | N | `USER`, `PERFORMANCE`, `PAYMENT_FLOW`, `TICKET` |
| subject_user_id | uuid | Y | Nội bộ; NULL hóa khi `identity.user.deleted` (EC-AIM-023) |
| subject_pseudo_id | varchar(64) | N | HMAC theo `salt_version` |
| organization_id, event_id, performance_id | uuid | Y | Scope |
| window_start, window_end | timestamptz | N | `window_start < window_end` |
| evidence | jsonb | N | Top feature/quy tắc, số liệu tổng hợp, ≤ 100 `event_id` |
| dedupe_key | varchar(160) | N | `anomaly_type:subject:performance` |
| occurrence_count | int | N | ≥ 1 |
| first_detected_at, last_detected_at | timestamptz | N | |
| status | varchar(14) | N | `OPEN`, `ACKNOWLEDGED`, `RESOLVED`, `DISMISSED` (state-machine §3) |
| assignee_user_id | uuid | Y | |
| acknowledged_by, acknowledged_at | | Y | |
| resolved_by, resolved_at, outcome | | Y | `outcome` ∈ `CONFIRMED`, `NO_ACTION`, `FALSE_POSITIVE` (khi `DISMISSED`) |
| resolution_note | text | Y | ≥ 20 ký tự khi `RESOLVED`/`DISMISSED` |
| action_refs | jsonb | N | `[]` mặc định; `[{module, refType, refId}]` |
| escalated_at | timestamptz | Y | Ghi một lần khi leo thang SLA |
| linked_incident_id | uuid | Y | Tham chiếu sự cố MOD-12 (EC-AIM-022) |
| version + audit fields | | N | |

Ràng buộc: `UNIQUE (dedupe_key) WHERE status IN ('OPEN','ACKNOWLEDGED')` (BR-AIM-041); `CHECK (status <> 'RESOLVED' OR outcome IN ('CONFIRMED','NO_ACTION'))`; `CHECK (status <> 'DISMISSED' OR outcome = 'FALSE_POSITIVE')`; `CHECK ((detector='RULE') = (rule_code IS NOT NULL))`. Index: `(status, severity, last_detected_at DESC)`, `(performance_id, status)`, `(organization_id, first_detected_at)`. Retention: cảnh báo đóng giữ theo `ml.prediction_retention_days` × 4 (nhãn huấn luyện) — tham số đề xuất, chưa chốt (OD-AIM-9).

### 8.4 `report_definitions`

| Cột | Kiểu | Null | Ghi chú |
|---|---|---|---|
| id | uuid | N | PK |
| definition_type | varchar(16) | N | `SYSTEM_TEMPLATE` (seed, không sửa qua API), `SAVED` |
| template_code | varchar(40) | N | Ví dụ `SALES_SUMMARY`, `EVENT_POST_MORTEM`, `FIN_DAILY_REVENUE`, `FIN_REFUNDS`, `OPS_PLATFORM_OVERVIEW` |
| owner_module | varchar(6) | N | `MOD-NN` cung cấp `ReportDataProvider` (API-AIM-046) |
| name | varchar(120) | N | |
| parameters_schema | jsonb | Y | Chỉ `SYSTEM_TEMPLATE` |
| parameters | jsonb | Y | `SAVED`; khớp schema của mẫu |
| allowed_roles | varchar[] | Y | Chỉ `SYSTEM_TEMPLATE` |
| organization_id | uuid | Y | Scope; null = nền tảng |
| owner_user_id | uuid | Y | `SAVED` |
| schedule | varchar(8) | N | `NONE`, `DAILY`, `WEEKLY`, `MONTHLY` |
| next_run_at | timestamptz | Y | Khác null khi `schedule <> 'NONE'` và `ACTIVE` |
| recipients | uuid[] | N | ≤ 20 |
| formats | varchar[] | N | ⊆ {`CSV`, `XLSX`, `PDF`} |
| status | varchar(10) | N | `ACTIVE`, `PAUSED`, `ARCHIVED` |
| version + audit fields | | N | |

Index: `(status, next_run_at) WHERE schedule <> 'NONE'`; `(owner_user_id, status)`; unique `(template_code) WHERE definition_type = 'SYSTEM_TEMPLATE'`.

### 8.5 `report_runs`

| Cột | Kiểu | Null | Ghi chú |
|---|---|---|---|
| id | uuid | N | PK |
| definition_id | uuid | Y | FK; null với run ad-hoc theo mẫu |
| template_code, template_version | varchar / int | N | Snapshot |
| parameters | jsonb | N | Snapshot bất biến (BR-AIM-047) |
| organization_id | uuid | Y | |
| period_start, period_end | date | N | Giờ Việt Nam; `period_start ≤ period_end` |
| trigger | varchar(10) | N | `SCHEDULED`, `MANUAL`, `EVENT` (WF30) |
| status | varchar(10) | N | `QUEUED`, `RUNNING`, `SUCCEEDED`, `FAILED`, `CANCELLED` |
| data_as_of | timestamptz | Y | Mốc dữ liệu read model |
| row_count | bigint | Y | |
| result_uri, result_sha256 | text / char(64) | Y | Kết quả chuẩn hóa (Parquet/JSON) ở lưu trữ ngoài DB |
| summary | jsonb | Y | KPI tóm tắt cho thông báo |
| is_superseded | boolean | N | `false` mặc định |
| failure_reason | varchar(64) | Y | |
| requested_by | uuid | Y | Null với run theo lịch |
| started_at, finished_at | timestamptz | Y | |
| version + audit fields | | N | |

Ràng buộc: `UNIQUE (definition_id, period_start, period_end) WHERE trigger = 'SCHEDULED' AND NOT is_superseded` (chạy lịch idempotent). Index: `(status, created_at)`, `(requested_by, created_at)`.

### 8.6 `report_exports`

| Cột | Kiểu | Null | Ghi chú |
|---|---|---|---|
| id | uuid | N | PK |
| run_id | uuid | N | FK, run phải `SUCCEEDED` |
| format | varchar(4) | N | `CSV`, `XLSX`, `PDF` |
| status | varchar(10) | N | `QUEUED`, `GENERATING`, `READY`, `FAILED`, `EXPIRED` |
| file_uri, file_sha256, size_bytes | | Y | Bắt buộc khi `READY` |
| watermark | varchar(120) | Y | Người xuất + thời điểm (XLSX/PDF) |
| requested_by | uuid | N | |
| expires_at | timestamptz | Y | `READY` + `report.export_retention_days` |
| failure_reason | varchar(64) | Y | |
| version + audit fields | | N | |

Ràng buộc: `UNIQUE (run_id, format, requested_by) WHERE status IN ('QUEUED','GENERATING','READY')`; `CHECK (status <> 'READY' OR file_sha256 IS NOT NULL)`.

### 8.7 `analytics_daily_facts` (read model — đề xuất)

| Cột | Kiểu | Null | Ghi chú |
|---|---|---|---|
| fact_date | date | N | Giờ Việt Nam |
| organization_id, event_id, performance_id | uuid | N | |
| zone_id, tier_id | uuid | N | Dùng UUID rỗng quy ước cho "không xác định" |
| seat_map_version_id | uuid | Y | EC-AIM-017 |
| tickets_sold, tickets_refunded, tickets_transferred, resale_sold, checkins | int | N | ≥ 0 |
| gross_revenue_vnd, discount_vnd, fee_vnd, refunded_vnd | bigint | N | Định nghĩa BR-AIM-051 |
| holds_created, holds_expired, orders_paid | int | N | |
| queue_joined, queue_admitted | int | N | Từ `queue.entry.*` |
| sellable_seats_snapshot | int | Y | Mẫu số lấp đầy (BR-AIM-039) |
| last_event_id, updated_at | uuid / timestamptz | N | Theo dõi trễ projection |

PK `(fact_date, performance_id, zone_id, tier_id)`. Projection idempotent qua `processed_events` (BR-AIM-050); dựng lại bằng replay. Không chứa định danh người dùng.

### 8.8 Transaction boundaries bổ sung

| Thao tác | Transaction |
|---|---|
| Tạo cảnh báo | 1 transaction: INSERT `anomaly_alerts` (hoặc UPDATE `occurrence_count` nếu trùng `dedupe_key` — `ON CONFLICT`) + outbox `ml.anomaly.detected` (chỉ khi INSERT) |
| Chuyển trạng thái cảnh báo | UPDATE có điều kiện `status` + `version` + audit + outbox `ml.alert.status_changed` |
| Đề xuất promotion | 1 transaction: version `PENDING_APPROVAL` + `approval_request_id` (gọi MOD-01 in-process trước, cùng transaction nếu cùng DB) + audit |
| Áp kết quả phê duyệt | Consumer `identity.approval.approved/rejected`: inbox `processed_events` + chuyển trạng thái version + outbox `ml.model.promoted` |
| Chạy báo cáo | Claim `QUEUED → RUNNING` (`FOR UPDATE SKIP LOCKED`); ghi kết quả ngoài DB; 1 transaction `SUCCEEDED` + đánh dấu run cũ `is_superseded` + outbox `report.run.completed` |
| Projection read model | 1 transaction/event: inbox + UPSERT `analytics_daily_facts` |
| Retention | Job hằng ngày: `report_exports` `READY` quá hạn → xóa file, `EXPIRED` |

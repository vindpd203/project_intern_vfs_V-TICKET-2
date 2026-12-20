# State Machines — MOD-11 AI & Machine Learning (AIM)

> Domain-model chưa định nghĩa trạng thái cho aggregate AIM; các trạng thái dưới đây là **đề xuất nội bộ module**, cần bổ sung vào [domain-model.md](../../08-system-design/domain-model.md) khi review. `predictions` không có state machine (chỉ có `expires_at`). Theo đặc tả v2: cảnh báo bất thường chuyển sang bảng `anomaly_alerts` (§3, thay §3a), thêm Report Definition (§4), Report Run (§5), Report Export (§6); phê duyệt promotion đi qua engine phê duyệt MOD-01 (§2).

## 1. Dataset (`ml_datasets`)

Khởi tạo `BUILDING`; kết thúc `FAILED`, `PURGED`.

```mermaid
stateDiagram-v2
    [*] --> BUILDING
    BUILDING --> READY
    BUILDING --> FAILED
    READY --> ARCHIVED
    ARCHIVED --> PURGED
    FAILED --> [*]
    PURGED --> [*]
```

| Từ | Sang | Actor | Guard | Side effects |
|---|---|---|---|---|
| — | BUILDING | Analyst / Scheduler | PERM-AIM-001, cửa sổ hợp lệ | Job OPS |
| BUILDING | READY | Pipeline | File ghi xong, checksum, `row_count > 0` | `ml.dataset.built` |
| BUILDING | FAILED | Pipeline / Job timeout | Lỗi, rỗng, leakage | `failure_reason` |
| READY | ARCHIVED | Job retention | Quá `ml.dataset_retention_days`, không được version `PRODUCTION` tham chiếu | — |
| ARCHIVED | PURGED | Job retention | Sau 7 ngày ở ARCHIVED | Xóa file, giữ metadata |

**Không hợp lệ:** `READY → BUILDING` (dataset bất biến — BR-AIM-005); `PURGED → *`; `ARCHIVED → READY` khi file đã xóa.

## 2. Model Version (`ml_model_versions`)

Khởi tạo `QUEUED`; kết thúc `FAILED`, `CANCELLED`, `REJECTED` (có thể lưu trữ), `ARCHIVED`.

```mermaid
stateDiagram-v2
    [*] --> QUEUED
    QUEUED --> TRAINING
    QUEUED --> CANCELLED
    TRAINING --> TRAINED
    TRAINING --> FAILED
    TRAINED --> EVALUATED
    EVALUATED --> PENDING_APPROVAL
    PENDING_APPROVAL --> PRODUCTION
    PENDING_APPROVAL --> REJECTED
    PRODUCTION --> ARCHIVED
    ARCHIVED --> PRODUCTION
    TRAINED --> ARCHIVED
    EVALUATED --> ARCHIVED
    REJECTED --> ARCHIVED
    FAILED --> [*]
    CANCELLED --> [*]
    ARCHIVED --> [*]
```

| Từ | Sang | Actor | Guard | Side effects |
|---|---|---|---|---|
| — | QUEUED | Analyst | PERM-AIM-004, dataset FEATURES READY, đủ dòng, họ bật | Job `ml.train` |
| QUEUED | TRAINING | Pipeline | Claim job có lease | `started_at` |
| QUEUED | CANCELLED | Analyst | Chưa claim | — |
| TRAINING | TRAINED | Pipeline | Artifact + SHA-256 + metric | `ml.model_version.trained` |
| TRAINING | FAILED | Pipeline / Job | Lỗi, timeout 60 phút | `failure_reason` |
| TRAINED | EVALUATED | Pipeline | Báo cáo đánh giá hợp lệ, leakage pass | `evaluation_report` |
| EVALUATED | PENDING_APPROVAL | Analyst | BR-AIM-007, BR-AIM-010; engine MOD-01 nhận request (`subjectType=ML_MODEL_VERSION`, policy `ML_MODEL_VERSION`) — lỗi → 503 `AIM_APPROVAL_ENGINE_UNAVAILABLE`, không đổi trạng thái | `requested_by`, `approval_request_id`; thông báo người duyệt do MOD-01/MOD-14 gửi |
| PENDING_APPROVAL | PRODUCTION | Consumer `identity.approval.approved` (người quyết định: Admin qua engine MOD-01) | Event khớp `approval_request_id`; inbox `processed_events` (lặp event không đổi gì); BR-AIM-011 kiểm lại; transaction cùng với hạ version cũ | `approved_by/at` từ event, `was_production=true`, `promoted_at`, outbox `ml.model.promoted` |
| PENDING_APPROVAL | REJECTED | Consumer `identity.approval.rejected` (hoặc yêu cầu bị hủy/hết hạn ở MOD-01) | Event khớp `approval_request_id` | `decision_note` từ event |
| PRODUCTION | ARCHIVED | System | Version khác được promote/rollback | — |
| ARCHIVED | PRODUCTION | Admin / Operator / Super Admin | Rollback: `was_production=true` (BR-AIM-013) | outbox `ml.model.promoted` (`reason=ROLLBACK`) |
| TRAINED, EVALUATED, REJECTED | ARCHIVED | Analyst / Retention | — | — |

**Không hợp lệ:** `EVALUATED → PRODUCTION` (bỏ qua duyệt); `ARCHIVED → PRODUCTION` khi `was_production=false`; `FAILED → TRAINING` (huấn luyện lại = version mới); bất kỳ thay đổi `metrics`/`artifact_sha256` sau `TRAINED`.
**Recovery:** `TRAINING` quá lease → job claim lại cùng version (không tạo version mới). Kill switch không đổi trạng thái version, chỉ chặn serving/huấn luyện ở cấp `ml_models.enabled`.

## 3a. Anomaly Alert trên `predictions` (round 1) — Deprecated (ADR-014) → §3

```mermaid
stateDiagram-v2
    [*] --> OPEN
    OPEN --> ACKNOWLEDGED
    OPEN --> DISMISSED
    ACKNOWLEDGED --> [*]
    DISMISSED --> [*]
```

| Từ | Sang | Actor | Guard | Side effects |
|---|---|---|---|---|
| — | OPEN | Pipeline | Điểm ≥ ngưỡng, không trùng thực thể trong 30 phút | WebSocket `ml.anomaly_detected` |
| OPEN | ACKNOWLEDGED | Operator / Admin | Ghi chú ≥ 20 ký tự | Audit; nhãn `TRUE_POSITIVE` cho đánh giá |
| OPEN | DISMISSED | Operator / Admin | Ghi chú ≥ 20 ký tự | Audit; nhãn `FALSE_POSITIVE` |

**Không hợp lệ:** mọi chuyển từ trạng thái kết thúc; chuyển trạng thái bởi Analyst.

## 3. Anomaly Alert (`anomaly_alerts`) — theo đặc tả v2

> Thay thế §3 cũ (cảnh báo trên `predictions`, `ACKNOWLEDGED` là trạng thái kết thúc) — **Deprecated (ADR-014)**. Từ đặc tả v2, `ACKNOWLEDGED` nghĩa là "đã nhận xử lý"; trạng thái kết thúc là `RESOLVED` và `DISMISSED`. Khởi tạo `OPEN`.

```mermaid
stateDiagram-v2
    [*] --> OPEN
    OPEN --> OPEN : phát hiện lặp
    OPEN --> ACKNOWLEDGED
    OPEN --> DISMISSED
    ACKNOWLEDGED --> ACKNOWLEDGED : phát hiện lặp hoặc phân công lại
    ACKNOWLEDGED --> RESOLVED
    ACKNOWLEDGED --> DISMISSED
    RESOLVED --> [*]
    DISMISSED --> [*]
```

| Từ | Sang | Actor | Guard | Side effects |
|---|---|---|---|---|
| — | OPEN | `AnomalyScoringService` (MODEL hoặc RULE) | Điểm/quy tắc vượt ngưỡng; không có cảnh báo mở cùng `dedupe_key`; chưa vượt `ml.max_alerts_per_window` (vượt → gộp `SYSTEM_WIDE`) | Outbox `ml.anomaly.detected`; WebSocket `ml.anomaly_detected`; thông báo MOD-14 cho `HIGH`/`CRITICAL` |
| OPEN, ACKNOWLEDGED | (giữ nguyên) | `AnomalyScoringService` | Trùng `dedupe_key` (BR-AIM-041) | `occurrence_count + 1`, `last_detected_at`, nâng `severity`; WebSocket `ml.alert_updated`; không phát lại `ml.anomaly.detected` |
| OPEN | ACKNOWLEDGED | Operator / Admin | PERM-AIM-011 hoặc PERM-AIM-021; acknowledge hoặc assign | `acknowledged_by/at`, `assignee_user_id`; audit; `ml.alert.status_changed` |
| ACKNOWLEDGED | RESOLVED | Operator / Admin | PERM-AIM-021; `outcome` ∈ `CONFIRMED`/`NO_ACTION`; ghi chú ≥ 20 ký tự; `action_refs` ≥ 1 khi `CONFIRMED` | `resolved_by/at`; audit; nhãn `TRUE_POSITIVE` (CONFIRMED) cho đánh giá; `ml.alert.status_changed` |
| OPEN, ACKNOWLEDGED | DISMISSED | Operator / Admin | PERM-AIM-021 (hoặc PERM-AIM-011); ghi chú ≥ 20 ký tự | `outcome = FALSE_POSITIVE`; audit; nhãn `FALSE_POSITIVE` |
| OPEN | (giữ nguyên) | Job SLA | `severity` ∈ `HIGH`/`CRITICAL`, quá `ml.alert_ack_sla_minutes`, `escalated_at IS NULL` | Ghi `escalated_at`; thông báo Admin trực qua MOD-14 (một lần) |

**Không hợp lệ:** mọi chuyển từ `RESOLVED`/`DISMISSED` (409 `AIM_ALERT_ALREADY_CLOSED`); `OPEN → RESOLVED` trực tiếp (409 `AIM_ALERT_INVALID_STATE`); chuyển trạng thái bởi Analyst; AIM tự chuyển trạng thái do hành động ở module khác (chỉ con người đóng cảnh báo).
**Recovery:** hai worker cùng tạo cảnh báo trùng → partial unique `dedupe_key` + `ON CONFLICT` bảo đảm một bản ghi; outbox chỉ phát khi INSERT thành công.

## 4. Report Definition (`report_definitions`)

Khởi tạo `ACTIVE`; kết thúc `ARCHIVED`. `SYSTEM_TEMPLATE` luôn `ACTIVE` (chỉ đổi qua seed/migration).

```mermaid
stateDiagram-v2
    [*] --> ACTIVE
    ACTIVE --> PAUSED
    PAUSED --> ACTIVE
    ACTIVE --> ARCHIVED
    PAUSED --> ARCHIVED
    ARCHIVED --> [*]
```

| Từ | Sang | Actor | Guard | Side effects |
|---|---|---|---|---|
| — | ACTIVE | Người có PERM-AIM-023 | Tham số khớp schema mẫu; người nhận trong scope; ≤ `report.max_scheduled_definitions_per_user` | Tính `next_run_at`; audit |
| ACTIVE | PAUSED | Chủ định nghĩa / Admin | `If-Match` đúng `version` | `next_run_at = NULL` |
| PAUSED | ACTIVE | Chủ định nghĩa / Admin | Chủ vẫn còn quyền | Tính lại `next_run_at` |
| ACTIVE, PAUSED | ARCHIVED | Chủ định nghĩa / Admin / System (chủ mất quyền) | — | Hủy run `QUEUED` của định nghĩa |

**Không hợp lệ:** `ARCHIVED → *` (409 `AIM_REPORT_DEFINITION_ARCHIVED`); sửa `template_code` sau khi tạo.

## 5. Report Run (`report_runs`)

Khởi tạo `QUEUED`; kết thúc `SUCCEEDED`, `FAILED`, `CANCELLED`. `is_superseded` là cờ, không phải trạng thái.

```mermaid
stateDiagram-v2
    [*] --> QUEUED
    QUEUED --> RUNNING
    QUEUED --> CANCELLED
    RUNNING --> SUCCEEDED
    RUNNING --> FAILED
    SUCCEEDED --> [*]
    FAILED --> [*]
    CANCELLED --> [*]
```

| Từ | Sang | Actor | Guard | Side effects |
|---|---|---|---|---|
| — | QUEUED | Scheduler / người dùng (PERM-AIM-023) / consumer WF30 | Ước lượng dòng ≤ giới hạn; ≤ 5 run đang chạy/người; run lịch không trùng kỳ | — |
| QUEUED | RUNNING | Report worker | Claim `FOR UPDATE SKIP LOCKED`; read model trễ ≤ `report.data_lag_minutes` hoặc đã chờ đủ | `started_at`, `data_as_of` |
| QUEUED | CANCELLED | Người yêu cầu / System | Định nghĩa bị `ARCHIVED` | — |
| RUNNING | SUCCEEDED | Report worker | Ghi kết quả + SHA-256 | Run cũ cùng kỳ `is_superseded = true`; outbox `report.run.completed`; WebSocket `report.run_completed` |
| RUNNING | FAILED | Report worker / timeout | Lỗi provider, vượt giới hạn | `failure_reason`; outbox `report.run.completed` (`status=FAILED`) |

**Không hợp lệ:** sửa `parameters`/kết quả sau `SUCCEEDED` (BR-AIM-047); `FAILED → RUNNING` (chạy lại = run mới).
**Recovery:** worker chết khi `RUNNING` quá lease → trả về `QUEUED` một lần, lần hai → `FAILED`.

## 6. Report Export (`report_exports`)

Khởi tạo `QUEUED`; kết thúc `FAILED`, `EXPIRED`.

```mermaid
stateDiagram-v2
    [*] --> QUEUED
    QUEUED --> GENERATING
    GENERATING --> READY
    GENERATING --> FAILED
    READY --> EXPIRED
    FAILED --> [*]
    EXPIRED --> [*]
```

| Từ | Sang | Actor | Guard | Side effects |
|---|---|---|---|---|
| — | QUEUED | Người có PERM-AIM-024 | Run `SUCCEEDED`; định dạng mẫu hỗ trợ; số dòng ≤ `report.max_rows.<FORMAT>` | Audit |
| QUEUED | GENERATING | Report worker | Claim | — |
| GENERATING | READY | Report worker | File + SHA-256 + watermark | `expires_at`; outbox `report.export.ready`; WebSocket `report.export_ready` |
| GENERATING | FAILED | Report worker | Lỗi render | `failure_reason` |
| READY | EXPIRED | Job retention | Quá `expires_at` | Xóa file; `report.export.expired` |

**Không hợp lệ:** tải khi khác `READY` (409 `AIM_REPORT_RUN_NOT_READY`) hoặc `EXPIRED` (410 `AIM_EXPORT_EXPIRED`).

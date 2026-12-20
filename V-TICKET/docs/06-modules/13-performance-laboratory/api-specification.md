# API Specification — MOD-13 Simulation & Performance Laboratory (LAB)

> Trạng thái mọi API: **Planned**. Quy ước: [api-conventions.md](../../10-api/api-conventions.md); lỗi RFC 9457 có `code`; cursor pagination.
> **Chỉ đăng ký route khi `APP_ENV ≠ production`** (BR-LAB-001) — ở production mọi đường dẫn `/api/v1/lab/*` trả 404 như không tồn tại.
> Auth người dùng: JWT Bearer (ADR-011). Runner: token client-credentials của service account `lab-runner`, gắn `environmentId`.

## 1. Danh sách REST API

| API | Method | Endpoint | Permission | Idempotency | Thành công | Feature | Status |
|---|---|---|---|---|---|---|---|
| API-LAB-001 | POST | `/api/v1/lab/scenarios` | PERM-LAB-001 | Không | 201 | FEAT-LAB-001 | Planned |
| API-LAB-002 | GET | `/api/v1/lab/scenarios` | PERM-LAB-002 | — | 200 | FEAT-LAB-001 | Planned |
| API-LAB-003 | GET | `/api/v1/lab/scenarios/{scenarioId}` | PERM-LAB-002 | — | 200 | FEAT-LAB-001 | Planned |
| API-LAB-004 | PATCH | `/api/v1/lab/scenarios/{scenarioId}` | PERM-LAB-003 | `If-Match` | 200 | FEAT-LAB-001 | Planned |
| API-LAB-005 | POST | `/api/v1/lab/scenarios/{scenarioId}/archive` | PERM-LAB-004 | Tự nhiên | 200 | FEAT-LAB-001 | Planned |
| API-LAB-006 | POST | `/api/v1/lab/datasets` | PERM-LAB-005 | Tự nhiên theo (`environmentId`, `generatorVersion`, `seed`, `params`) | 202 | FEAT-LAB-002 | Planned |
| API-LAB-007 | GET | `/api/v1/lab/datasets`, `/api/v1/lab/datasets/{datasetId}` | PERM-LAB-002 | — | 200 | FEAT-LAB-002 | Planned |
| API-LAB-008 | POST | `/api/v1/lab/datasets/{datasetId}/purge` | PERM-LAB-006 | Tự nhiên | 202 | FEAT-LAB-002 | Planned |
| API-LAB-009 | POST | `/api/v1/lab/runs` | PERM-LAB-007 | **`Idempotency-Key` bắt buộc** | 202 | FEAT-LAB-003…009 | Planned |
| API-LAB-010 | GET | `/api/v1/lab/runs` | PERM-LAB-010 | — | 200 | FEAT-LAB-010 | Planned |
| API-LAB-011 | GET | `/api/v1/lab/runs/{runId}` | PERM-LAB-010 | — | 200 | FEAT-LAB-010 | Planned |
| API-LAB-012 | POST | `/api/v1/lab/runs/{runId}/abort` | PERM-LAB-009 | `If-Match` | 202 | FEAT-LAB-003 | Planned |
| API-LAB-013 | POST | `/api/v1/lab/runs/{runId}/approval` | PERM-LAB-008 | `If-Match` | 200 | FEAT-LAB-004, 006, 008 | **Deprecated (ADR-014) → engine phê duyệt MOD-01** (quyết định duyệt/từ chối thực hiện ở API của engine; LAB nhận `identity.approval.approved`/`rejected`) |
| API-LAB-014 | GET | `/api/v1/lab/runs/{runId}/metrics` | PERM-LAB-010 | — | 200 | FEAT-LAB-010 | Planned |
| API-LAB-015 | POST | `/api/v1/lab/runs/{runId}/runner-events` | PERM-LAB-015 (runner) | Theo `chunkSeq` | 200 | FEAT-LAB-010 | Planned |
| API-LAB-016 | POST | `/api/v1/lab/comparisons` | PERM-LAB-011 | Chỉ đọc | 200 | FEAT-LAB-011 | Planned |
| API-LAB-017 | GET | `/api/v1/lab/runs/{runId}/report?format=md\|json\|csv` | PERM-LAB-012 | — | 200 | FEAT-LAB-012 | Planned |
| API-LAB-018 | POST | `/api/v1/lab/runs/{runId}/baseline` | PERM-LAB-013 | Tự nhiên | 200 | FEAT-LAB-011 | Planned |
| API-LAB-019 | GET | `/api/v1/lab/environments` | PERM-LAB-002 | — | 200 | FEAT-LAB-003 | Planned |
| API-LAB-020 | GET | `/api/v1/lab/settings` | PERM-LAB-014 | — | 200 | FEAT-LAB-001 | Planned |
| API-LAB-021 | PUT | `/api/v1/lab/settings` | PERM-LAB-014 | `If-Match` | 200 | FEAT-LAB-001 | Planned |
| API-LAB-022 | GET | `/api/v1/lab/personas` | PERM-LAB-002 | — | 200 | FEAT-LAB-013 | Planned |
| API-LAB-023 | GET | `/api/v1/lab/runs/{runId}/correctness` | PERM-LAB-010 | — | 200 | FEAT-LAB-016 | Planned |
| API-LAB-024 | GET | `/api/v1/lab/correctness-summary` | PERM-LAB-010 | — | 200 | FEAT-LAB-016 | Planned |
| API-LAB-025 | GET | `/api/v1/lab/runs/{runId}/scalability` | PERM-LAB-010 | — | 200 | FEAT-LAB-014 | Planned |
| API-LAB-026 | POST | `/api/v1/lab/comparisons/export` | PERM-LAB-011 + PERM-LAB-012 | Chỉ đọc (sinh file) | 200 | FEAT-LAB-011 | Planned |
| API-LAB-027 | GET | `/api/v1/lab/faults` | PERM-LAB-002 | — | 200 | FEAT-LAB-008, FEAT-LAB-015 | Planned |

## 2. Chi tiết

| API | Params / Body | Response | Validation & BR | Lỗi (HTTP – code) | Transaction |
|---|---|---|---|---|---|
| API-LAB-001 | `code`, `name`, `type` (8 loại, gồm `SCALABILITY`), `scriptRef`, `scriptSha256`, `loadProfile`, `thresholds[]`, `targetRefs[]`, `invariantChecks[]`, `faultPlan?` (kèm `params` theo fault), `userMix?`, `scalePlan?` (bắt buộc khi `SCALABILITY`), `defaultDatasetId?` | Scenario (`DRAFT`, `destructive`) | BR-LAB-010, 013, 019, 021, 023; [validations §1](validations.md#1-test-scenario), [§6](validations.md#6-persona-quy-mô-fault-mở-rộng-tính-đúng-v2) | 400 `LAB_VALIDATION_FAILED`; 403 `LAB_SCENARIO_TYPE_FORBIDDEN`; 409 `LAB_SCENARIO_CODE_EXISTS`; 422 `LAB_DURATION_EXCEEDED`; 422 `LAB_FAULT_NOT_SUPPORTED`; 422 `LAB_PERSONA_MIX_INVALID`; 422 `LAB_GROUP_SIZE_EXCEEDED`; 422 `LAB_SCALE_POINTS_INVALID` | INSERT |
| API-LAB-002 | `type`, `status`, `cursor`, `limit` | `items[]`, `nextCursor` | — | 400 | — |
| API-LAB-003 | — | Scenario + versions + run gần nhất + baseline | — | 404 `LAB_SCENARIO_NOT_FOUND` | — |
| API-LAB-004 | Merge patch các trường của API-LAB-001 | Scenario | BR-LAB-010 | 409 `LAB_SCENARIO_LOCKED`; 409 `LAB_VERSION_CONFLICT` | UPDATE có điều kiện `DRAFT` |
| API-LAB-005 | — | `ARCHIVED` | Không có run hoạt động | 409 `LAB_SCENARIO_HAS_ACTIVE_RUN` | UPDATE |
| API-LAB-006 | `name`, `kind`, `environmentId`, `generatorVersion`, `seed`, `params` (gồm trường v2: `events`, `performancesPerEvent`, `ticketTypes`, `eventStatusMix`, `seatStateMix`, `viewRestrictedPct`, `standingZones`, `orderMix`, `syntheticActors`) | 202 `datasetId`, `status` (`GENERATING` hoặc dataset `READY` có sẵn) | BR-LAB-001, 002, 014, 026; [validations §2](validations.md#2-dataset) | 422 `LAB_TARGET_NOT_ALLOWED`; 422 `LAB_DATASET_PARAMS_INVALID`; 422 `LAB_SEAT_STATE_MIX_INVALID` | INSERT + enqueue job |
| API-LAB-007 | `environmentId`, `status`, `cursor` | Dataset(s) với `checksum`, `rowCounts` | — | 404 `LAB_DATASET_NOT_FOUND` | — |
| API-LAB-008 | `reason` | 202 → `PURGED` | Không có run `RUNNING` dùng dataset | 409 `LAB_DATASET_IN_USE` | Job xóa dữ liệu tổng hợp |
| API-LAB-009 | Header `Idempotency-Key`; `scenarioId`, `datasetId`, `environmentId`, `commitSha`, `dirty`, `notes?` | 202 `runId`, `status=CREATED`, `approvalStatus`, `approvalRequestId?` | BR-LAB-001, 008, 013, 014, 022, 024; [validations §3](validations.md#3-test-run) | 403 `LAB_SCENARIO_TYPE_FORBIDDEN` (Analyst); 409 `LAB_ENVIRONMENT_BUSY` (khi yêu cầu `failIfBusy=true`); 409 `LAB_DATASET_NOT_READY`; 422 `GEN_IDEMPOTENCY_KEY_REUSED`; 422 `LAB_TARGET_NOT_ALLOWED`; 422 `LAB_PROVIDER_CONTROL_UNAVAILABLE`; 422 `LAB_FAULT_TARGET_NOT_IN_DATASET` | INSERT run + scenario `LOCKED` + outbox; run destructive trên môi trường dùng chung: tạo approval request qua service của engine phê duyệt MOD-01 (`subject_type=LAB_RUN`) trong cùng transaction |
| API-LAB-010 | `scenarioId`, `status`, `environmentId`, `verdict`, `cursor` | `items[]` | — | 400 | — |
| API-LAB-011 | — | Run đầy đủ (metadata, verdict, flags, artifacts); `ETag` | — | 404 `LAB_RUN_NOT_FOUND` | — |
| API-LAB-012 | `If-Match`; `reason` | `RUNNING` → `CANCELLED` (khi runner xác nhận dừng); `CREATED` → `CANCELLED` với `cancel_reason=ABORTED_BEFORE_START` (domain-model §3.13); nếu còn approval request `PENDING` thì rút qua engine MOD-01 | BR-LAB-006, 020 | 409 `LAB_RUN_INVALID_STATE`; 409 `LAB_VERSION_CONFLICT` | UPDATE có điều kiện |
| API-LAB-013 | Deprecated (ADR-014) → engine phê duyệt MOD-01. Các mã `LAB_SELF_APPROVAL_FORBIDDEN`, `LAB_APPROVAL_NOT_PENDING` không còn phát sinh từ LAB; lỗi tương đương do engine trả | — | BR-LAB-013 | — | LAB chỉ cập nhật `approval_status` khi tiêu thụ `identity.approval.*` |
| API-LAB-014 | `from`, `to`, `metrics[]`, `step` | Chuỗi tóm tắt + link artifact thô | — | 404; 410 `LAB_ARTIFACT_EXPIRED` | — |
| API-LAB-015 | `type` (`STARTED`, `HEARTBEAT`, `METRICS_CHUNK`, `FINISHED`, `ERRORED`), `chunkSeq`, `payload` (metric, `machineConfig`, `runtimeVersions`, `colocated`, `scaling`, `invariantResults`, `recoveryChecks`, `faultTimeline`, `teardownStatus`, `results[]`; v2: `scaleLabel` (mỗi chunk của run `SCALABILITY`), `correctness{}` (mẫu `LIVE`), `correctnessFinal{}` + `correctnessEvidence{}` (với `FINISHED`), `personaMetrics[]`, `throughput{}`) | `accepted` (bool), `duplicate` (bool), `abortRequested` (bool) | BR-LAB-003, 005, 006, 007, 009, 017, 018; [validations §4](validations.md#4-runner-ingest) | 401; 403 `LAB_RUNNER_SCOPE_MISMATCH` (token khác environment); 409 `LAB_RUN_INVALID_STATE`; 413 `LAB_PAYLOAD_TOO_LARGE` | `FINISHED`: INSERT results ON CONFLICT DO NOTHING + UPDATE run + outbox, một transaction |
| API-LAB-016 | `runIds[]` (2–6), `baselineRunId` | `metrics[]` (Δ, Δ%), `comparable`, `diffs[]`, `regressions[]` | BR-LAB-012, 016 | 422 `LAB_COMPARE_RUN_NOT_COMPLETED`; 422 `LAB_COMPARE_RUN_COUNT_INVALID` | Chỉ đọc |
| API-LAB-017 | `format` | File | BR-LAB-003, 004, 005 | 409 `LAB_RUN_INVALID_STATE` (chưa kết thúc); 422 `LAB_REPORT_METADATA_INCOMPLETE` (`missingFields[]`) | Chỉ đọc + audit |
| API-LAB-018 | — | Run với `isBaseline=true`; baseline cũ bỏ cờ | BR-LAB-016 | 422 `LAB_BASELINE_NOT_ELIGIBLE` | Một transaction: bỏ cờ cũ + đặt cờ mới |
| API-LAB-019 | — | `[{ id, kind (EPHEMERAL/SHARED), description, busy, currentRunId }]` | Đọc từ cấu hình triển khai | — | — |
| API-LAB-020 | — | `lab.*` policy hiện hành | — | — | — |
| API-LAB-021 | `warmupSeconds`, `maxRunMinutes{type}`, `regressionThresholdPct`, `generatorCpuSaturationPct`, `rawArtifactRetentionDays`, `approvalTtlHours`, `correctnessSampleSeconds` | Policy mới | Không có trường môi trường/allowlist | 422 `LAB_SETTINGS_INVALID`; 409 `LAB_VERSION_CONFLICT` | UPDATE + audit (qua `AuditService`) |
| API-LAB-022 | — | `[{ persona, description, params: JSON Schema, requires: ["PROVIDER_CONTROL"]? }]` | Catalog cố định trong mã (BR-LAB-021) | — | — |
| API-LAB-023 | `phase` (`LIVE`/`FINAL`/`ALL`) | `counters[{ name, invariant, phase, value \| null, measured, sampledAt }]`, `evidence{ counter: [ids ≤ 100] }`, `observerOverhead` | BR-LAB-025 | 404 `LAB_RUN_NOT_FOUND` | Chỉ đọc |
| API-LAB-024 | `scenarioId?`, `environmentId?`, `from`, `to`, `cursor`, `limit` | `items[{ runId, scenarioCode, type, verdict, counters{name: value \| null} }]`, tổng số run có vi phạm | BR-LAB-025 | 400 | Chỉ đọc (đọc `benchmark_results` metric tính đúng phase `FINAL`) |
| API-LAB-025 | — | `points[{ scaleLabel, measured, throughput, p95Ms, errorRate, resources{}, status }]`, `scalingEfficiency[]`, `firstSaturatedResource` | BR-LAB-023 | 404 `LAB_RUN_NOT_FOUND`; 409 `LAB_RUN_INVALID_STATE` (run không phải `SCALABILITY`) | Chỉ đọc |
| API-LAB-026 | `beforeRunIds[]` (1–3), `afterRunIds[]` (1–3), `optimizationRef` (≤ 200 ký tự), `format` (`md`/`json`/`csv`) | File báo cáo trước/sau: metadata mọi run, trung vị mỗi nhóm, Δ/Δ%, bộ đếm tính đúng hai nhóm, `comparable` + `diffs[]` | BR-LAB-003, 004, 012, 025 | 422 `LAB_COMPARE_RUN_NOT_COMPLETED`; 422 `LAB_COMPARE_LABELS_INVALID`; 422 `LAB_REPORT_METADATA_INCOMPLETE` | Chỉ đọc + audit |
| API-LAB-027 | `environmentId?` | `[{ fault, group (INFRA/DEPENDENCY/BUSINESS), params: JSON Schema, capabilities[], supported (theo môi trường) }]` | BR-LAB-017, 022, 024; [business-rules §3](business-rules.md#3-fault-catalog-và-kiểm-tra-phục-hồi) | 422 `LAB_TARGET_NOT_ALLOWED` | Chỉ đọc |

Lỗi chung: 401 `ACC_UNAUTHENTICATED`; 403 `LAB_PERMISSION_DENIED`.

## 3. Ví dụ

### API-LAB-009 — Tạo run concurrency

```http
POST /api/v1/lab/runs
Authorization: Bearer <access-token>
Idempotency-Key: 3b0e7c55-2f9a-4c1e-8d77-5a6b9c0d1e2f
Content-Type: application/json

{ "scenarioId": "0193a1b2-...", "datasetId": "0193a1c4-...", "environmentId": "perf-lab", "commitSha": "<40-hex>", "dirty": false }
```

```json
{ "runId": "0193a1d0-...", "status": "CREATED", "approvalStatus": "NOT_REQUIRED", "environmentId": "perf-lab" }
```

### API-LAB-015 — Runner gửi `FINISHED` (cấu trúc; giá trị là placeholder, không phải kết quả đo)

```json
{
  "type": "FINISHED",
  "chunkSeq": 42,
  "payload": {
    "machineConfig": {
      "sut": { "cpuModel": "<model>", "cores": 0, "ramGb": 0, "disk": "<type>", "os": "<os>", "containerLimits": "<cpu/mem>" },
      "generator": { "cpuModel": "<model>", "cores": 0, "ramGb": 0 },
      "db": { "cpuModel": "<model>", "cores": 0, "ramGb": 0 }
    },
    "runtimeVersions": { "node": "<v>", "postgres": "<v>", "k6": "<v>" },
    "colocated": true,
    "scaling": { "measuredScale": "concurrency=<n>", "targetScale": "concurrency=10000", "method": "NONE" },
    "invariantResults": [ { "invariant": "INV-001", "violations": 0 } ],
    "teardownStatus": "DONE",
    "results": [ { "subject": "POST /api/v1/holds", "metric": "success_count", "value": 0, "unit": "count", "scaleLabel": "concurrency=<n>", "measured": true } ]
  }
}
```

## 4. WebSocket (namespace `/ws`)

| Event | Payload | Ghi chú |
|---|---|---|
| `lab.run_metrics` | `runId`, `ts`, `rps`, `p50Ms`, `p95Ms`, `p99Ms`, `errorRate`, `vus`, `generatorCpuPct`, `sut{cpuPct, ramMb, dbConnections, outboxLength}`, `throughput{holds, ordersPaid, payments, refunds, ticketsIssued, checkins}` (mỗi giây), `scaleLabel?`, `persona?` | ≤ 1 message / 10 s (theo chunk) |
| `lab.correctness_updated` | `runId`, `phase`, `counters{name: value \| null}`, `violation` (bool) | Mới (v2, FEAT-LAB-016); ≤ 1 message / 10 s |
| `lab.run_status_changed` | `runId`, `status`, `approvalStatus`, `verdict?`, `reason?` | |

## 5. Domain events

| Event | Loại | Payload | Consumer |
|---|---|---|---|
| `lab.run.completed` | Published (canonical) | `runId`, `scenarioCode`, `scenarioVersion`, `type`, `environmentId`, `commitSha`, `verdict`, `regressions[]`, `metadataComplete` | CI (bình luận PR, gate cảnh báo), MOD-14 |
| `lab.run.created`, `lab.run.approved`, `lab.run.rejected`, `lab.run.started`, `lab.run.cancelled`, `lab.run.failed` | Published (nội bộ module) | `runId`, `reason?` | Notification Center MOD-14 (thông báo Operator/người tạo run qua template của LAB), audit |
| `lab.run.correctness_violated` | Published (nội bộ module, mới v2) | `runId`, `counter`, `value`, `phase` | Notification Center MOD-14 (cảnh báo Operator) |
| `identity.approval.approved`, `identity.approval.rejected` | Consumed (MOD-01, `subject_type=LAB_RUN`) | `approvalRequestId`, `subjectId`, `decidedBy`, `reason?` | LAB cập nhật `approval_status`; rejected → run `CANCELLED` (`APPROVAL_REJECTED`) |
| `simulation.run.completed` | Consumed (tùy chọn) | `runId`, `resultHash`, `seed` | Kiểm tra tất định PoC-07 khi benchmark engine TWN chạy trong môi trường test |

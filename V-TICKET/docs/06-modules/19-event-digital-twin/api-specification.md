# API Specification — MOD-19 Event Digital Twin (TWN)

> Trạng thái mọi API: **Planned** (chưa implement). Quy ước: [api-conventions.md](../../10-api/api-conventions.md) —
> base `/api/v1`, JSON camelCase, lỗi RFC 9457 `application/problem+json` có `code`, cursor pagination `?cursor=&limit=`.
> Auth: JWT access token (Bearer) — [ADR-011](../../18-decisions/ADR-011-jwt-refresh-rotation.md). Mã lỗi tổng hợp: [error-codes.md](../../10-api/error-codes.md).

## 1. Danh sách REST API

| API | Method | Endpoint | Permission | Idempotency | Thành công | Feature | Status |
|---|---|---|---|---|---|---|---|
| API-TWN-001 | POST | `/api/v1/simulation/scenarios` | PERM-TWN-001 | Không (tạo DRAFT, trùng lặp vô hại) | 201 | FEAT-TWN-001 | Planned |
| API-TWN-002 | GET | `/api/v1/simulation/scenarios` | PERM-TWN-002 | — | 200 | FEAT-TWN-001 | Planned |
| API-TWN-003 | GET | `/api/v1/simulation/scenarios/{scenarioId}` | PERM-TWN-002 | — | 200 | FEAT-TWN-001 | Planned |
| API-TWN-004 | PATCH | `/api/v1/simulation/scenarios/{scenarioId}` | PERM-TWN-003 | `If-Match` | 200 | FEAT-TWN-001, 004, 006, 008, 015, 016, 017 | Planned |
| API-TWN-005 | POST | `/api/v1/simulation/scenarios/{scenarioId}/versions` | PERM-TWN-001 | Không | 201 | FEAT-TWN-001, 008 | Planned |
| API-TWN-006 | POST | `/api/v1/simulation/scenarios/{scenarioId}/archive` | PERM-TWN-004 | Tự nhiên (lặp lại → 200) | 200 | FEAT-TWN-001 | Planned |
| API-TWN-007 | PUT | `/api/v1/simulation/scenarios/{scenarioId}/behavior-profiles` | PERM-TWN-003 | PUT (thay toàn bộ) | 200 | FEAT-TWN-002 | Planned |
| API-TWN-008 | PUT | `/api/v1/simulation/scenarios/{scenarioId}/incidents` | PERM-TWN-010 | PUT | 200 | FEAT-TWN-007 | Planned |
| API-TWN-009 | POST | `/api/v1/simulation/runs` | PERM-TWN-005 | **`Idempotency-Key` bắt buộc** | 202 | FEAT-TWN-003, 004, 011 | Planned |
| API-TWN-010 | GET | `/api/v1/simulation/runs` | PERM-TWN-007 | — | 200 | FEAT-TWN-003 | Planned |
| API-TWN-011 | GET | `/api/v1/simulation/runs/{runId}` | PERM-TWN-007 | — | 200 | FEAT-TWN-003, 005, 011 | Planned |
| API-TWN-012 | POST | `/api/v1/simulation/runs/{runId}/pause` | PERM-TWN-006 | `If-Match` | 202 | FEAT-TWN-010 | Planned |
| API-TWN-013 | POST | `/api/v1/simulation/runs/{runId}/resume` | PERM-TWN-006 | `If-Match` | 202 | FEAT-TWN-010 | Planned |
| API-TWN-014 | PATCH | `/api/v1/simulation/runs/{runId}/speed` | PERM-TWN-006 | `If-Match` | 200 | FEAT-TWN-009 | Planned |
| API-TWN-015 | POST | `/api/v1/simulation/runs/{runId}/cancel` | PERM-TWN-006 | `If-Match` | 202 | FEAT-TWN-010 | Planned |
| API-TWN-016 | GET | `/api/v1/simulation/runs/{runId}/events` | PERM-TWN-007 | — | 200 | FEAT-TWN-003 | Planned |
| API-TWN-017 | GET | `/api/v1/simulation/runs/{runId}/metrics` | PERM-TWN-007 | — | 200 | FEAT-TWN-003, 005 | Planned |
| API-TWN-018 | POST | `/api/v1/simulation/comparisons` | PERM-TWN-008 | Không ghi dữ liệu | 200 | FEAT-TWN-012 | Planned |
| API-TWN-019 | POST | `/api/v1/simulation/what-if` | PERM-TWN-005 + PERM-TWN-008 | **`Idempotency-Key` bắt buộc** | 202 | FEAT-TWN-013 | Planned |
| API-TWN-020 | GET | `/api/v1/simulation/runs/{runId}/report?format=pdf\|csv\|json` | PERM-TWN-009 | — | 200 / 202 | FEAT-TWN-014 | Planned |
| API-TWN-021 | POST | `/api/v1/simulation/comparisons/report` | PERM-TWN-009 | — | 200 / 202 | FEAT-TWN-014 | Planned |
| API-TWN-022 | Internal | `SimulationFacade.requestRecoveryDryRun(cmd)` (service interface trong monolith, không public REST) | PERM-TWN-011 (của người tạo plan) | Theo `recoveryPlanId` + `planVersion` | trả `runId` | FEAT-TWN-007 | Planned |
| API-TWN-023 | GET | `/api/v1/simulation/scenarios/{scenarioId}/population-preview` | PERM-TWN-002 | — (chỉ đọc, tính lại tất định) | 200 | FEAT-TWN-015 | Planned |
| API-TWN-024 | POST | `/api/v1/simulation/replications` | PERM-TWN-005 | **`Idempotency-Key` bắt buộc** | 202 | FEAT-TWN-019 | Planned |
| API-TWN-025 | POST | `/api/v1/simulation/decision-analyses` | PERM-TWN-012 | Không (tạo bản ghi bất biến, trùng lặp vô hại) | 201 | FEAT-TWN-018, 019, 020 | Planned |
| API-TWN-026 | GET | `/api/v1/simulation/decision-analyses` | PERM-TWN-013 | — | 200 | FEAT-TWN-018, 021 | Planned |
| API-TWN-027 | GET | `/api/v1/simulation/decision-analyses/{analysisId}` | PERM-TWN-013 | — | 200 | FEAT-TWN-018, 019, 020 | Planned |
| API-TWN-028 | GET | `/api/v1/simulation/history` | PERM-TWN-013 | — | 200 | FEAT-TWN-021 | Planned |
| API-TWN-029 | POST | `/api/v1/simulation/config-promotions` | PERM-TWN-014 | **`Idempotency-Key` bắt buộc** | 202 | FEAT-TWN-022 | Planned |
| API-TWN-030 | GET | `/api/v1/simulation/config-promotions` | PERM-TWN-015 | — | 200 | FEAT-TWN-022 | Planned |
| API-TWN-031 | GET | `/api/v1/simulation/config-promotions/{promotionId}` | PERM-TWN-015 | — | 200 | FEAT-TWN-022 | Planned |
| API-TWN-032 | POST | `/api/v1/simulation/config-promotions/{promotionId}/cancel` | PERM-TWN-014 (người tạo) | `If-Match` | 200 | FEAT-TWN-022 | Planned |
| API-TWN-033 | GET | `/api/v1/simulation/decision-analyses/{analysisId}/report?format=pdf\|csv\|xlsx\|json` | PERM-TWN-009 + PERM-TWN-013 | — | 200 / 202 | FEAT-TWN-014, 018 | Planned |
| API-TWN-034 | Internal | `SimulationFacade.reportPromotionResult(cmd)` (module đích gọi sau khi áp dụng/từ chối) | Danh tính hệ thống của module đích | Theo `promotionId` + `result` (lặp lại cùng kết quả → bỏ qua) | — | FEAT-TWN-022 | Planned |

Ghi chú idempotency: convention bắt buộc `Idempotency-Key` cho hold/đơn/thanh toán/hoàn tiền; TWN **chủ động áp dụng** cho tạo run và what-if vì mỗi run tốn worker và tính vào quota. Lưu trong `sim.runs.idempotency_key` (không dùng `idempotency_records` của BKG/PAY để giữ cô lập schema). Tương tự cho nhóm chạy lặp (API-TWN-024, key lưu ở run đầu nhóm) và yêu cầu chuyển cấu hình (API-TWN-029, `sim.config_promotions.idempotency_key`) — yêu cầu chuyển cấu hình sinh approval request thật ở MOD-01 nên **không được** tạo trùng.

Route giao diện (6 portal) gọi cùng các endpoint `/api/v1/simulation/...`: Organizer Portal `/organizer/twin/...`, Operations Center `/ops/simulation/...` ([ui-ux.md](ui-ux.md)).

## 2. Chi tiết

| API | Params / Body chính | Response chính | Validation & BR | Lỗi (HTTP – code) | Transaction |
|---|---|---|---|---|---|
| API-TWN-001 | Body: `name`, `purpose`, `sourcePerformanceId` \| `seatMapVersionId`, `horizonMinutes`, `arrivalConfig`, `policyOverrides` | `scenarioId`, `version`, `status`, `seatCount`, `snapshotHash`, `snapshotTakenAt`, `snapshotParts` {`event`, `inventory`, `pricing`, `salesConfig`: `CAPTURED` \| `EMPTY`}, `seatStatusCounts` (8 trạng thái), `warnings[]` | BR-TWN-001, 007, 009, 015; [validations §1](validations.md#1-scenario) | 400 `TWN_VALIDATION_FAILED`; 404 `TWN_SCENARIO_SOURCE_NOT_FOUND`; 422 `TWN_SCENARIO_TOO_LARGE`; 503 `TWN_SNAPSHOT_UNAVAILABLE` | Đọc snapshot READ ONLY; INSERT `sim.scenarios` |
| API-TWN-002 | Query: `status`, `purpose`, `performanceId`, `cursor`, `limit` (≤ 100) | `items[]`, `nextCursor` | Scope tổ chức | 400 `TWN_VALIDATION_FAILED` | — |
| API-TWN-003 | Path `scenarioId` | Scenario đầy đủ (không gồm `inventorySnapshot` thô), danh sách version, run gần nhất; header `ETag` | Scope | 404 `TWN_SCENARIO_NOT_FOUND` | — |
| API-TWN-004 | Header `If-Match`; body JSON Merge Patch: `name`, `horizonMinutes`, `arrivalConfig`, `queueConfig` (gồm `policyType`), `pricingConfig`, `mapChangeConfig`, `policyOverrides`, `populationConfig`, `capacityChangeConfig`, `seatStrategyConfig` | Scenario | BR-TWN-004, 018, 020, 024, 025, 026 | 409 `TWN_SCENARIO_LOCKED`; 409 `TWN_VERSION_CONFLICT`; 422 `TWN_QUEUE_CONFIG_INVALID` / `TWN_PRICING_CONFIG_INVALID` / `TWN_MAP_VERSION_MISMATCH` / `TWN_MAP_CHANGE_INVALID` / `TWN_POPULATION_TOO_LARGE` / `TWN_POPULATION_CONFIG_INVALID` / `TWN_CAPACITY_CHANGE_INVALID` / `TWN_SEAT_STRATEGY_INVALID` | UPDATE có điều kiện `status='DRAFT' AND row_version=?` |
| API-TWN-005 | Body: `name?`, `refreshSnapshot` (bool, mặc định false) | Scenario mới `DRAFT`, `version+1` | BR-TWN-004 | 404; 422 `TWN_SCENARIO_TOO_LARGE` | INSERT |
| API-TWN-006 | — | `status=ARCHIVED` | Không có run đang chạy | 409 `TWN_SCENARIO_HAS_ACTIVE_RUN` | UPDATE |
| API-TWN-007 | Body: `profiles[]` (xem FEAT-TWN-002), `groupSplitPolicy` (`SPLIT_ORDERS`/`ABANDON`) | `behaviorConfig`, `warnings[]` | BR-TWN-008, 009 | 409 `TWN_SCENARIO_LOCKED`; 422 `TWN_BEHAVIOR_SHARE_INVALID` | UPDATE |
| API-TWN-008 | Body: `incidents[]`: `type`, `startAtSimMinute`, `durationMinutes`, `params`; `refundConfig` | `incidentConfig` | BR-TWN-017, 027; role theo TWN-C3/TWN-C4 | 403 `TWN_INCIDENT_TYPE_FORBIDDEN`; 409 `TWN_SCENARIO_LOCKED`; 422 `TWN_INCIDENT_OUT_OF_HORIZON`; 422 `TWN_REFUND_CONFIG_INVALID` | UPDATE |
| API-TWN-009 | Header `Idempotency-Key`; body: `scenarioId`, `seed?` (chuỗi số), `speedFactor`, `logLevel` | 202 `runId`, `status=CREATED`, `seed`, `engineVersion`, `allocationLibVersion` | BR-TWN-002, 003, 004, 005, 007 | 404 `TWN_SCENARIO_NOT_FOUND`; 409 `TWN_SCENARIO_ARCHIVED`; 422 `TWN_SEED_INVALID`; 429 `TWN_RUN_QUOTA_EXCEEDED`; 422 `GEN_IDEMPOTENCY_KEY_REUSED` (cùng key khác body) | Một transaction: quota lock + INSERT run + scenario `LOCKED` + outbox |
| API-TWN-010 | Query: `scenarioId`, `status`, `purpose`, `replicationGroupId`, `cursor`, `limit` | `items[]` (không gồm event log) | Scope | 400 | — |
| API-TWN-011 | Path `runId` | Run + `kpiSummary`, `progressPct`, `simClockMs`, `resultHash`, `nondeterministicMetrics`; `ETag` | Accountant: chỉ `kpiSummary.revenue` | 404 `TWN_RUN_NOT_FOUND` | — |
| API-TWN-012 | `If-Match` | `status=PAUSED` (khi worker xác nhận; 202 trước đó) | BR-TWN-010 | 409 `TWN_RUN_INVALID_STATE`; 409 `TWN_VERSION_CONFLICT` | UPDATE có điều kiện trạng thái + version |
| API-TWN-013 | `If-Match` | `status=RUNNING` | BR-TWN-010, 022 | 409 `TWN_RUN_INVALID_STATE`; 409 `TWN_VERSION_CONFLICT` | Như trên |
| API-TWN-014 | `If-Match`; body `speedFactor` | Run | BR-TWN-011 | 409 `TWN_RUN_INVALID_STATE`; 409 `TWN_VERSION_CONFLICT`; 422 `TWN_SPEED_INVALID` | UPDATE |
| API-TWN-015 | `If-Match`; body `reason?` (áp cho `CREATED`, `RUNNING`, `PAUSED` — T5/T7) | `status=CANCELLED` | BR-TWN-010 | 409 `TWN_RUN_INVALID_STATE`; 409 `TWN_VERSION_CONFLICT` | UPDATE |
| API-TWN-016 | Query: `fromSeq`, `types[]`, `agentId`, `cursor`, `limit` (≤ 1.000) | `items[]`: `seq`, `simTimeMs`, `eventType`, `agentId`, `payload` | Log đã hết hạn → 410 | 404; 410 `TWN_EVENTS_EXPIRED` | — |
| API-TWN-017 | Query: `bucket` (`1m`/`5m`/`15m` thời gian mô phỏng), `metrics[]` | Chuỗi thời gian KPI | — | 404 | — |
| API-TWN-018 | Body: `runIds[]` (2–4), `baselineRunId` | `metrics[]` {name, values{runId: value}, deltaAbs, deltaPct}, `configDiff`, `warnings[]` | BR-TWN-012 | 422 `TWN_COMPARE_RUN_NOT_COMPLETED` / `TWN_COMPARE_RUN_COUNT_INVALID`; 404 | Chỉ đọc |
| API-TWN-019 | Header `Idempotency-Key`; body: `baselineRunId`, `overrides` hoặc `sweep {field, values[≤4]}` | 202 `scenarioId`, `runIds[]` | BR-TWN-004, 007, 013 | 422 `TWN_WHATIF_FIELD_NOT_ALLOWED`; 422 `TWN_COMPARE_RUN_NOT_COMPLETED`; 429 `TWN_RUN_QUOTA_EXCEEDED` | Một transaction: INSERT scenario version + runs |
| API-TWN-020 | Query `format` (`pdf`, `csv`, `xlsx`, `json`), `sections[]` | CSV/JSON: file (200). PDF/XLSX: 202 + `Location` job, tải khi xong | BR-TWN-014, 015 | 409 `TWN_REPORT_RUN_NOT_FINISHED`; 422 `TWN_REPORT_FORMAT_INVALID` | Chỉ đọc + audit |
| API-TWN-021 | Body: `runIds[]`, `baselineRunId`, `format` | Như API-TWN-020 | BR-TWN-012, 014 | Như API-TWN-018 + 020 | Chỉ đọc + audit |
| API-TWN-022 | `cmd`: `recoveryPlanId`, `planVersion`, `incidentId`, `snapshotRef`, `strategies[]`, `customerResponseModel`, `requestedBy`, `seed?` | `runIds[]` (một run mỗi chiến lược, cùng seed) | BR-TWN-013, 016 | `TWN_RECOVERY_PLAN_NOT_DRAFT`; `TWN_RUN_QUOTA_EXCEEDED`; `TWN_PERMISSION_DENIED` | Như API-TWN-009 |
| API-TWN-023 | Path `scenarioId`; query `sampleSeed?` (khi scenario không ghim `populationSeed`) | `populationSize`, `populationHash?`, `histograms` {`groupSize`, `budgetVnd`, `preferredTier`}, `demandTickets` (tổng vé có nhu cầu), `sellableSeats`, `simulated: true` | BR-TWN-024 | 404 `TWN_SCENARIO_NOT_FOUND`; 422 `TWN_POPULATION_CONFIG_INVALID` | Chỉ đọc |
| API-TWN-024 | Header `Idempotency-Key`; body `scenarioId`, `replications` (2–30), `masterSeed?`, `speedFactor?` | 202 `replicationGroupId`, `masterSeed`, `runIds[]` (thứ tự `replicationIndex`) | BR-TWN-002, 007, 029 | 404; 409 `TWN_SCENARIO_ARCHIVED`; 422 `TWN_REPLICATION_COUNT_INVALID` / `TWN_SEED_INVALID`; 429 `TWN_RUN_QUOTA_EXCEEDED` | Một transaction: quota lock (1 suất cho cả nhóm) + INSERT N run + scenario `LOCKED` + outbox |
| API-TWN-025 | Body: `name`, `candidates[]` {`label`, `runId` \| `replicationGroupId`}, `baselineLabel`, `costModel`, `weights?`, `constraints[]?`, `riskThresholds[]?` | 201 `analysisId`, `results` {`comparison`, `costBenefit[]`, `customerImpact[]`, `risk[]` (theo ứng viên nhóm lặp), `recommendation` \| `null`, `ranking[]`, `rejected[]`, `status` (`RECOMMENDED` \| `NO_FEASIBLE_CANDIDATE` \| `NOT_APPLICABLE`), `warnings[]`}, `simulated: true` | BR-TWN-012, 028, 029, 030, 035 | 404; 422 `TWN_COMPARE_RUN_NOT_COMPLETED` / `TWN_DECISION_CANDIDATE_COUNT_INVALID` / `TWN_COST_MODEL_INVALID` / `TWN_DECISION_WEIGHTS_INVALID` | Đọc `sim.runs` + INSERT `sim.decision_analyses` + audit |
| API-TWN-026 | Query: `performanceId`, `eventId`, `createdBy`, `cursor`, `limit` (≤ 100) | `items[]` (tóm tắt, không gồm `results` đầy đủ) | Scope | 400 `TWN_VALIDATION_FAILED` | — |
| API-TWN-027 | Path `analysisId` | Phân tích đầy đủ; Accountant chỉ `costBenefit` | Scope, TWN-C2 | 404 `TWN_DECISION_ANALYSIS_NOT_FOUND` | — |
| API-TWN-028 | Query: `eventId` \| `performanceId` \| `seatMapVersionId` (bắt buộc một), `from`, `to`, `types[]` (`SCENARIO`, `RUN`, `REPLICATION_GROUP`, `DECISION_ANALYSIS`, `CONFIG_PROMOTION`), `createdBy`, `cursor`, `limit` (≤ 100) | `items[]` {`type`, `id`, `occurredAt`, `actor`, `summary`, `links`}, `nextCursor` | BR-TWN-015, 036 | 400 `TWN_VALIDATION_FAILED`; 404 (nguồn ngoài scope) | Chỉ đọc |
| API-TWN-029 | Header `Idempotency-Key`; body `runId` \| (`decisionAnalysisId`, `label`), `categories[]`, `reason`, `effectiveFrom?` | 202 `promotions[]` {`promotionId`, `category`, `targetModule`, `status=PENDING_APPROVAL`, `approvalRequestId`, `changes[]`} | BR-TWN-031..034 | 403 `TWN_PERMISSION_DENIED`; 409 `TWN_PROMOTION_SOURCE_DRIFTED` / `TWN_PROMOTION_TARGET_STATE_INVALID` / `TWN_PROMOTION_ALREADY_PENDING`; 422 `TWN_PROMOTION_RUN_INVALID` / `TWN_PROMOTION_FIELD_NOT_PROMOTABLE` / `TWN_PROMOTION_NO_CHANGES`; 422 `GEN_IDEMPOTENCY_KEY_REUSED` | Một transaction: kiểm tra drift (đọc chỉ-đọc nguồn) → INSERT `sim.config_promotions` (mỗi danh mục) → gọi engine phê duyệt MOD-01 tạo approval request (in-process, cùng transaction cơ sở dữ liệu của monolith) → outbox `twin.config.promotion_requested` |
| API-TWN-030 | Query: `performanceId`, `status`, `category`, `cursor`, `limit` | `items[]` | Scope | 400 | — |
| API-TWN-031 | Path `promotionId` | Yêu cầu + `changes[]`, `approvalRequestId`, `decisionReason?`, `applyResult?`; `ETag` | Scope | 404 `TWN_PROMOTION_NOT_FOUND` | — |
| API-TWN-032 | `If-Match`; body `reason?` | `status=CANCELLED` | Chỉ người tạo, chỉ `PENDING_APPROVAL` | 409 `TWN_PROMOTION_INVALID_STATE`; 409 `TWN_VERSION_CONFLICT`; 404 | UPDATE có điều kiện + yêu cầu MOD-01 hủy approval request + outbox `twin.config.promotion_cancelled` |
| API-TWN-033 | Path `analysisId`; query `format` | Như API-TWN-020; nội dung theo FEAT-TWN-014 mở rộng | BR-TWN-014, 035 | 404; 422 `TWN_REPORT_FORMAT_INVALID` | Chỉ đọc + audit |
| API-TWN-034 | `cmd`: `promotionId`, `targetModule`, `result` (`APPLIED` \| `REJECTED_BY_TARGET`), `detail`, `appliedAt?` | — | Promotion phải `APPROVED`; `targetModule` khớp | `TWN_PROMOTION_INVALID_STATE` | UPDATE `APPROVED → APPLIED`/`APPLY_FAILED` + outbox `twin.config.promotion_applied`/`twin.config.promotion_failed` |

Lỗi chung: 401 `ACC_UNAUTHENTICATED`, 403 `TWN_PERMISSION_DENIED`; tài nguyên ngoài scope trả **404** (không lộ sự tồn tại).

## 3. Ví dụ

### API-TWN-009 — Khởi chạy run

```http
POST /api/v1/simulation/runs
Authorization: Bearer <access-token>
Idempotency-Key: 6f1c2a9e-1b7d-4e43-9a51-0c9b2c1f7d10
Content-Type: application/json

{ "scenarioId": "01936f3e-7c1a-7b2e-9d4f-2a1b3c4d5e6f", "seed": "424242", "speedFactor": "MAX", "logLevel": "SUMMARY" }
```

```json
{
  "runId": "01936f40-0a11-7c3d-8e5f-6a7b8c9d0e1f",
  "status": "CREATED",
  "seed": "424242",
  "prngAlgorithm": "xoshiro256**",
  "engineVersion": "0.1.0",
  "allocationLibVersion": "0.1.0",
  "links": { "self": "/api/v1/simulation/runs/01936f40-0a11-7c3d-8e5f-6a7b8c9d0e1f" }
}
```

### Lỗi quota

```json
{
  "type": "https://docs.v-ticket.local/errors/TWN_RUN_QUOTA_EXCEEDED",
  "title": "Simulation run quota exceeded",
  "status": 429,
  "code": "TWN_RUN_QUOTA_EXCEEDED",
  "detail": "Tổ chức đang có 2/2 run đang chạy. Hãy đợi hoặc hủy một run.",
  "instance": "/api/v1/simulation/runs"
}
```

### API-TWN-011 — `kpiSummary` (cấu trúc, giá trị minh họa định dạng, không phải kết quả đo)

```json
{
  "partial": false,
  "seatsTotal": 0,
  "ticketsSold": 0,
  "occupancyRate": 0.0,
  "orphanSeatRate": 0.0,
  "conversionRate": 0.0,
  "groupSatisfactionRate": 0.0,
  "revenue": { "grossRevenueVnd": 0, "lostRevenueAbandonVnd": 0, "lostRevenuePaymentFailVnd": 0, "orphanSeatValueVnd": 0 },
  "queue": { "waitMeanSimSeconds": 0, "waitP50SimSeconds": 0, "waitP95SimSeconds": 0, "abandonRate": 0.0, "maxQueueLength": 0 },
  "incident": { "affectedAgents": 0, "affectedSeats": 0 },
  "recovery": { "reallocatedSeats": 0, "splitGroups": 0, "accepted": 0, "declined": 0, "expired": 0, "estimatedRefundVnd": 0 },
  "soldOutAtSimTime": null,
  "simulated": true,
  "orphanSeats": 0,
  "capacity": { "baseSellable": 0, "released": 0, "withheld": 0, "finalSellable": 0 },
  "strategy": { "name": "SSA_RECOMMEND", "libVersions": { "allocation": "0.1.0" }, "fallbackCount": 0 },
  "refund": { "refundCount": 0, "refundAmountVnd": 0, "refundCompletionP95SimMinutes": 0, "alternativesAccepted": 0, "revenueRetainedVnd": 0 }
}
```

## 4. WebSocket (namespace `/ws`)

| Event | Hướng | Payload | Ghi chú |
|---|---|---|---|
| `simulation.run_progress` | Server → client | `runId`, `simClockMs`, `progressPct`, `eventsProcessed`, `kpiSnapshot` (rút gọn), `seatStateDelta` (tùy chọn, cho heatmap) | Tối đa 2 message/giây/run; payload ≤ 64 KB (Technical Constraint chung) |
| `simulation.run_status_changed` | Server → client | `runId`, `status`, `reason?`, `version` | |
| `simulation.replication_progress` | Server → client | `replicationGroupId`, `completed`, `failed`, `total`, `currentRunId` | Tối đa 1 message/giây/nhóm |
| `simulation.promotion_status_changed` | Server → client | `promotionId`, `status`, `decisionReason?`, `version` | Gửi cho người tạo và người có PERM-TWN-015 trong scope |

Client subscribe theo `runId` / `replicationGroupId` / `promotionId`; server kiểm tra PERM-TWN-007 (run, nhóm) hoặc PERM-TWN-015 (promotion) và scope khi subscribe.

## 5. Domain events

| Event | Loại | Payload | Consumer |
|---|---|---|---|
| `simulation.run.completed` | Published (canonical) | `runId`, `scenarioId`, `organizationId`, `purpose`, `recoveryPlanId?`, `replicationGroupId?`, `stale`, `seed`, `resultHash`, `kpiSummary` | MOD-12 RCV (dry-run), MOD-16 FAE (chính sách), MOD-13 LAB (kiểm tra PoC-07), MOD-14 OPS (Notification Center: "Mô phỏng hoàn tất" cho người khởi chạy; nhóm lặp chỉ thông báo khi xong cả nhóm) |
| `twin.config.promotion_requested` | Published (canonical, mới vòng spec v2) | `promotionId`, `approvalRequestId`, `organizationId`, `eventId`, `performanceId`, `category`, `targetModule`, `changes[]` {`field`, `currentValue`, `proposedValue`}, `sourceVersions`, `runId`, `scenarioId`, `scenarioVersion`, `resultHash`, `requestedBy`, `reason`, `effectiveFrom?` | Module đích theo `targetModule` (MOD-02 EVT, MOD-07 PRC, MOD-05 WRM / MOD-16 FAE, MOD-15 GSO / MOD-06 SSA): xác thực và lưu thay đổi chờ duyệt (`PENDING_APPROVAL` của chính module); MOD-14 OPS (thông báo người duyệt nếu engine phê duyệt không tự gửi); MOD-20 TTM (timeline) |
| `twin.config.promotion_applied`, `twin.config.promotion_failed`, `twin.config.promotion_rejected`, `twin.config.promotion_cancelled`, `twin.config.promotion_expired` | Published (nội bộ module) | `promotionId`, `performanceId`, `category`, `status`, `reason?` | MOD-14 OPS (thông báo người tạo), MOD-20 TTM (timeline), module đích (`cancelled`/`expired`: hủy thay đổi đang chờ) |
| `identity.approval.approved`, `identity.approval.rejected` | Consumed | `approvalRequestId`, `subjectType = TWIN_CONFIG_PROMOTION`, `subjectId = promotionId`, `decidedBy`, `reason?` | `PENDING_APPROVAL → APPROVED` / `REJECTED` (lưu lý do từ chối) |
| `catalog.performance.sales_closed`, `catalog.performance.cancelled`, `catalog.performance.postponed`, `catalog.event.cancelled`, `catalog.event.postponed` | Consumed | `performanceId` / `eventId` | Yêu cầu `PENDING_APPROVAL` của suất diễn đó → `EXPIRED` (BR-TWN-034); MOD-01 được yêu cầu hủy approval request |
| `catalog.performance.sales_opened` | Consumed | `performanceId` | Yêu cầu `QUEUE_POLICY` đang `PENDING_APPROVAL` → `EXPIRED` (SOD-07) |
| `simulation.scenario.created`, `simulation.run.started`, `simulation.run.paused`, `simulation.run.resumed`, `simulation.run.cancelled`, `simulation.run.failed` | Published (nội bộ module) | `runId`/`scenarioId`, `reason?` | MOD-12 (chỉ `failed` cho dry-run), audit |
| `recovery.plan.submitted` | Consumed | `planId`, `version` | Đánh dấu run dry-run tương ứng `stale=true` nếu đang chạy |
| `venue.seat_map_version.published` | Consumed (tùy chọn) | `seatMapVersionId` | Cập nhật danh sách version chọn được trong SCR-TWN-002 |

Mọi event publish qua Transactional Outbox ([ADR-007](../../18-decisions/ADR-007-transactional-outbox-event-log.md)); bảng outbox thuộc shared kernel, không phải schema vận hành nghiệp vụ.

## 6. Mã lỗi của module

| Code | HTTP | Ý nghĩa |
|---|---|---|
| `TWN_VALIDATION_FAILED` | 400 | Lỗi định dạng chung |
| `TWN_PERMISSION_DENIED` | 403 | Thiếu quyền (ngoài scope trả 404) |
| `TWN_SCENARIO_NOT_FOUND`, `TWN_SCENARIO_SOURCE_NOT_FOUND`, `TWN_RUN_NOT_FOUND`, `TWN_DECISION_ANALYSIS_NOT_FOUND`, `TWN_PROMOTION_NOT_FOUND` | 404 | Không tồn tại hoặc ngoài scope |
| `TWN_EVENTS_EXPIRED` | 410 | Event log đã xóa theo retention |
| `TWN_SCENARIO_LOCKED`, `TWN_SCENARIO_ARCHIVED`, `TWN_SCENARIO_HAS_ACTIVE_RUN`, `TWN_RUN_INVALID_STATE`, `TWN_VERSION_CONFLICT`, `TWN_REPORT_RUN_NOT_FINISHED`, `TWN_RECOVERY_PLAN_NOT_DRAFT` | 409 | Xung đột trạng thái (vòng 1) |
| `TWN_PROMOTION_SOURCE_DRIFTED`, `TWN_PROMOTION_TARGET_STATE_INVALID`, `TWN_PROMOTION_ALREADY_PENDING`, `TWN_PROMOTION_INVALID_STATE` | 409 | Xung đột khi chuyển cấu hình (mới) |
| `TWN_SCENARIO_TOO_LARGE`, `TWN_BEHAVIOR_SHARE_INVALID`, `TWN_QUEUE_CONFIG_INVALID`, `TWN_PRICING_CONFIG_INVALID`, `TWN_MAP_VERSION_MISMATCH`, `TWN_MAP_CHANGE_INVALID`, `TWN_INCIDENT_OUT_OF_HORIZON`, `TWN_SEED_INVALID`, `TWN_SPEED_INVALID`, `TWN_COMPARE_RUN_NOT_COMPLETED`, `TWN_COMPARE_RUN_COUNT_INVALID`, `TWN_WHATIF_FIELD_NOT_ALLOWED`, `TWN_REPORT_FORMAT_INVALID` | 422 | Dữ liệu không hợp lệ (vòng 1) |
| `TWN_POPULATION_TOO_LARGE`, `TWN_POPULATION_CONFIG_INVALID`, `TWN_CAPACITY_CHANGE_INVALID`, `TWN_SEAT_STRATEGY_INVALID`, `TWN_REFUND_CONFIG_INVALID`, `TWN_REPLICATION_COUNT_INVALID`, `TWN_DECISION_CANDIDATE_COUNT_INVALID`, `TWN_COST_MODEL_INVALID`, `TWN_DECISION_WEIGHTS_INVALID`, `TWN_PROMOTION_RUN_INVALID`, `TWN_PROMOTION_FIELD_NOT_PROMOTABLE`, `TWN_PROMOTION_NO_CHANGES` | 422 | Dữ liệu không hợp lệ (mới) |
| `TWN_INCIDENT_TYPE_FORBIDDEN` | 403 | Loại sự cố không được phép với role |
| `TWN_RUN_QUOTA_EXCEEDED` | 429 | Vượt quota run đồng thời |
| `TWN_SNAPSHOT_UNAVAILABLE` | 503 | Không đọc được snapshot nguồn |

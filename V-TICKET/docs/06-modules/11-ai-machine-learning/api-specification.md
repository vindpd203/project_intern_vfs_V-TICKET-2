# API Specification — MOD-11 AI & Machine Learning (AIM)

> Base `/api/v1`, JSON camelCase, lỗi RFC 9457 với `code` `AIM_*`. Mọi API: **Status = Planned**. Đồng bộ đặc tả v2: API-AIM-025..046 mới; API-AIM-013 Deprecated (ADR-014); thay đổi API cũ ở §2 "Thay đổi theo đặc tả v2". Đường dẫn API độc lập với route màn hình (route portal ở [ui-ux.md](ui-ux.md)).
> `/internal/ml/*` chỉ nhận token service account `svc-ml-pipeline` (PERM-AIM-017), không mở ra internet công cộng (chỉ mạng nội bộ Docker).

## 1. Danh mục

| API | Method | Endpoint | Permission | Idempotency | FEAT |
|---|---|---|---|---|---|
| API-AIM-001 | POST | `/analytics/ml/datasets` | PERM-AIM-001 | Bắt buộc | 001, 002 |
| API-AIM-002 | GET | `/analytics/ml/datasets` | PERM-AIM-002 | — | 001 |
| API-AIM-003 | GET | `/analytics/ml/datasets/{datasetId}` | PERM-AIM-002 | — | 001, 002 |
| API-AIM-004 | POST | `/analytics/ml/datasets/{datasetId}/features` | PERM-AIM-003 | Bắt buộc | 003 |
| API-AIM-005 | GET | `/analytics/ml/feature-specs` | PERM-AIM-003 | — | 003 |
| API-AIM-006 | POST | `/analytics/ml/models/{modelId}/versions` | PERM-AIM-004 | Bắt buộc | 004 |
| API-AIM-007 | GET | `/analytics/ml/models` | PERM-AIM-016 | — | 013 |
| API-AIM-008 | GET | `/analytics/ml/models/{modelId}/versions/{versionId}` | PERM-AIM-016 | — | 012, 013 |
| API-AIM-009 | POST | `/internal/ml/jobs/claim` | PERM-AIM-017 | Lease | 001, 004 |
| API-AIM-010 | POST | `/internal/ml/jobs/{jobId}/result` | PERM-AIM-017 | Theo `jobId` | 001, 004, 012 |
| API-AIM-011 | POST | `/analytics/ml/models/{modelId}/versions/{versionId}/evaluations` | PERM-AIM-005 | Bắt buộc | 012 |
| API-AIM-012 | POST | `/analytics/ml/models/{modelId}/versions/{versionId}/promotion-request` | PERM-AIM-006 | Tự nhiên (trạng thái) | 013 |
| API-AIM-013 | POST | `/admin/ml/model-versions/{versionId}/decision` — **Deprecated (ADR-014) → engine phê duyệt MOD-01** | PERM-AIM-007 | Bắt buộc | 013 |
| API-AIM-014 | POST | `/admin/ml/models/{modelId}/rollback` | PERM-AIM-008 | Bắt buộc | 013 |
| API-AIM-015 | POST | `/internal/ml/predictions/batch` | PERM-AIM-017 | (`jobId`,`batchNo`) | 005–011 |
| API-AIM-016 | GET | `/organizer/events/{eventId}/forecasts` | PERM-AIM-009 | — | 005, 006, 007 |
| API-AIM-017 | GET | `/ops/anomalies` | PERM-AIM-020 (bản trước: PERM-AIM-010) | — | 008, 020, 021 |
| API-AIM-018 | POST | `/ops/anomalies/{alertId}/acknowledge` | PERM-AIM-011 | Tự nhiên | 008, 021 |
| API-AIM-019 | GET | `/me/recommendations/events` | PERM-AIM-012 | — | 009 |
| API-AIM-020 | GET | `/recommendations/events/popular` | PERM-AIM-013 | — | 009 |
| API-AIM-021 | GET | `/analytics/ml/segments` | PERM-AIM-014 | — | 010 |
| API-AIM-022 | GET | `/ops/queue-rooms/{roomId}/abandonment-forecast` | PERM-AIM-009 / 010 | — | 011 |
| API-AIM-023 | PUT | `/admin/ml/policy` | PERM-AIM-015 | `If-Match` | 013 |
| API-AIM-024 | GET | `/analytics/ml/predictions` | PERM-AIM-010 | — | 012 |
| API-AIM-025 | GET | `/ops/analytics/traffic-forecasts` | PERM-AIM-010 | — | 014 |
| API-AIM-026 | GET | `/events/{eventId}/similar` | PERM-AIM-013 (công khai) | — | 009 |
| API-AIM-027 | GET | `/performances/{performanceId}/zone-recommendations` | PERM-AIM-018 (token tùy chọn) | — | 015 |
| API-AIM-028 | Interface | `SeatPreferenceProvider.getSignal(userId, performanceId)` | Nội bộ (chỉ MOD-18, MOD-06) | — | 016 |
| API-AIM-029 | POST | `/organizer/events/{eventId}/promotion-impact` | PERM-AIM-019 | Tùy chọn (khuyến nghị) | 017 |
| API-AIM-030 | GET | `/organizer/events/{eventId}/price-effectiveness` | PERM-AIM-009 | — | 018 |
| API-AIM-031 | POST | `/ops/anomalies/{alertId}/resolve` | PERM-AIM-021 | Tự nhiên (trạng thái) | 021 |
| API-AIM-032 | POST | `/ops/anomalies/{alertId}/assign` | PERM-AIM-021 | Tự nhiên | 021 |
| API-AIM-033 | GET | `/analytics/ml/models/{modelId}/monitoring` | PERM-AIM-016 | — | 022 |
| API-AIM-034 | GET | `/analytics/ml/fallback-rules` | PERM-AIM-016 | — | 023 |
| API-AIM-035 | GET | `/reports/definitions` | PERM-AIM-022 | — | 024 |
| API-AIM-036 | POST | `/reports/definitions` | PERM-AIM-023 | Bắt buộc | 024 |
| API-AIM-037 | PATCH | `/reports/definitions/{definitionId}` | PERM-AIM-023 | `If-Match` | 024 |
| API-AIM-038 | POST | `/reports/runs` | PERM-AIM-023 | Bắt buộc | 024 |
| API-AIM-039 | GET | `/reports/runs`, `/reports/runs/{runId}` | PERM-AIM-022 | — | 024 |
| API-AIM-040 | POST | `/reports/runs/{runId}/exports` | PERM-AIM-024 | Bắt buộc | 025 |
| API-AIM-041 | GET | `/reports/exports/{exportId}/download` | PERM-AIM-024 | — | 025 |
| API-AIM-042 | GET | `/organizer/analytics/dashboard` | PERM-AIM-025 | — | 026 |
| API-AIM-043 | GET | `/organizer/analytics/events/{eventId}` | PERM-AIM-025 | — | 026 |
| API-AIM-044 | GET | `/finance/analytics/revenue` | PERM-AIM-025 | — | 026 |
| API-AIM-045 | GET | `/ops/analytics/overview` | PERM-AIM-025 | — | 026 |
| API-AIM-046 | Interface (port) | `ReportDataProvider.fetch(templateCode, params, period, dataAsOf)` | Nội bộ (module sở hữu dữ liệu triển khai) | — | 024 |

## 2. Chi tiết

### API-AIM-001 — Tạo dataset RAW/CLEANED
| Mục | Nội dung |
|---|---|
| Body | `{ "kind": "RAW", "sourceType": "EVENT_LOG", "from": "2026-11-01T00:00:00Z", "to": "2026-12-01T00:00:00Z", "eventTypes": ["booking.hold.created", "booking.order.paid"], "organizationId": null }` hoặc `{ "kind": "CLEANED", "parentDatasetId": "...", "cleaningProfile": "default" }` |
| Response 202 | `{ "datasetId", "status": "BUILDING", "jobId" }` |
| BR | BR-AIM-002, 003, 005, 006, 020, 028 |
| Errors | 400 `GEN_IDEMPOTENCY_KEY_REQUIRED`; 403 `AIM_FORBIDDEN`; 409 `AIM_DATASET_NOT_READY`, `AIM_SIM_RUN_NOT_COMPLETED`; 422 `AIM_INVALID_TIME_RANGE`, `AIM_UNKNOWN_EVENT_TYPE` |

### API-AIM-002 / 003 — Danh sách / chi tiết dataset
Lọc `kind`, `status`, `sourceType`, `cursor`, `limit`. Chi tiết: metadata, lineage cha/con, `qualityReport`, `syntheticRatio`. Admin/Super Admin chỉ thấy metadata (không có `storageUri`).

### API-AIM-004 — Tạo feature dataset
Body `{ "featureSpecId": "demand", "featureSpecVersion": "1.0.0", "targetFamily": "DEMAND_FORECAST", "asOfGrid": "HOURLY" }`. 202 `{ datasetId, status }`. Errors 422 `AIM_FEATURE_SPEC_INVALID`; 409 `AIM_DATASET_NOT_READY`.

### API-AIM-005 — Registry feature spec
Response `[{ id, version, family, features: [{name, description, window, source}], hash }]` (đọc từ registry trong repo pipeline, đồng bộ khi deploy).

### API-AIM-006 — Yêu cầu huấn luyện
| Mục | Nội dung |
|---|---|
| Body | `{ "datasetId", "algorithm": "HIST_GRADIENT_BOOSTING_QUANTILE", "hyperparams": {"maxDepth": 6, "learningRate": 0.05, "quantiles": [0.1,0.5,0.9]}, "randomSeed": 42 }` |
| Response 202 | `{ "versionId", "versionNo", "status": "QUEUED" }` |
| Errors | 409 `AIM_MODEL_DISABLED`, `AIM_DATASET_NOT_READY`; 422 `AIM_INSUFFICIENT_TRAINING_DATA`, `AIM_ALGORITHM_NOT_ALLOWED`, `AIM_INVALID_HYPERPARAMS`, `AIM_TEMPORAL_LEAKAGE`; 429 `AIM_TOO_MANY_JOBS` (> 3 job đồng thời) |

### API-AIM-007 / 008 — Registry
007: `[{ modelId, family, scopeType, enabled, productionVersion: {versionId, versionNo, promotedAt, syntheticRatio} }]`.
008: toàn bộ lineage (dataset, spec hash, git sha, seed, artifact sha256), metric, `evaluationReport`, lịch sử trạng thái — dùng làm **model card**.

### API-AIM-009 — Pipeline claim job
Body `{ "workerId", "jobTypes": ["ml.dataset.build","ml.train","ml.evaluate","ml.infer"] }`. 200 `{ jobId, type, payload, leaseExpiresAt }` hoặc 204 không có việc. Claim bằng `FOR UPDATE SKIP LOCKED` trên bảng job OPS. Gia hạn lease: gọi lại với `jobId` (heartbeat).

### API-AIM-010 — Pipeline báo kết quả
Body theo loại: dataset `{ status, rowCount, storageUri, checksumSha256, qualityReport }`; train `{ status, artifactUri, artifactSha256, metrics, codeGitSha }`; evaluate `{ evaluationReport }`; lỗi `{ status: "FAILED", failureReason }`. Gọi lại cùng `jobId` sau khi đã hoàn tất → 200 trả trạng thái hiện tại (idempotent). 409 `AIM_LEASE_EXPIRED` nếu lease đã chuyển cho worker khác.

### API-AIM-011 — Đánh giá
Body `{ "evaluationDatasetId", "folds": 4 }`. 202. Errors 422 `AIM_TEMPORAL_LEAKAGE`, `AIM_FEATURE_SPEC_MISMATCH`; 409 `AIM_INVALID_VERSION_STATE`.

### API-AIM-012 — Đề xuất promotion
Body `{ "justification" }` (≥ 20 ký tự). 200 `{ status: "PENDING_APPROVAL" }`. Errors 422 `AIM_BASELINE_NOT_BEATEN`, `AIM_SYNTHETIC_NOT_ALLOWED`, `AIM_LEAKAGE_CHECK_FAILED`; 409 `AIM_INVALID_VERSION_STATE`.

### API-AIM-013 — Quyết định promotion
Body `{ "decision": "APPROVE" | "REJECT", "note" }`. APPROVE: 200 `{ status: "PRODUCTION", previousVersionId }`. Errors 403 `AIM_SOD_VIOLATION`; 409 `AIM_VERSION_CONFLICT`, `AIM_INVALID_VERSION_STATE`.

### API-AIM-014 — Rollback
Body `{ "targetVersionId", "reason" }`. 200 `{ productionVersionId }`. Errors 409 `AIM_ROLLBACK_TARGET_INVALID`; 403 `AIM_FORBIDDEN` (Operator chọn version không phải liền trước).

### API-AIM-015 — Ingest predictions
Body `{ "jobId", "batchNo", "modelVersionId", "items": [{ "targetType", "targetId", "organizationId", "horizonStart", "horizonEnd", "value", "dataQualityFlag", "isAlert" }] }` (≤ 10.000). Kiểm: version là `PRODUCTION` (hoặc job đánh giá shadow — ngoài phạm vi), quantile đủ và đơn điệu (BR-AIM-016). 200 `{ accepted, duplicates }`. Errors 401/403 với JWT người dùng; 413 `AIM_BATCH_TOO_LARGE`; 422 `AIM_INVALID_PREDICTION`.

### API-AIM-016 — Dự báo cho Organizer
Query `performanceId?`, `families=DEMAND_FORECAST,REVENUE_FORECAST,SELLOUT_TIME`. Response:
```json
{ "eventId": "…", "performances": [{ "performanceId": "…",
  "demand": [{ "date": "2026-12-21", "tierId": "…", "p10": 120, "p50": 180, "p90": 260 }],
  "revenue": { "p10Vnd": 900000000, "p50Vnd": 1250000000, "p90Vnd": 1600000000, "realizedVnd": 400000000 },
  "sellOut": [{ "tierId": "…", "probSellOutBeforeShow": 0.62, "soldOutAtP50": "2026-12-27T10:00:00Z" }],
  "modelVersions": { "DEMAND_FORECAST": "…" }, "dataQualityFlag": "SYNTHETIC_ONLY", "generatedAt": "…", "reason": null }] }
```
Số liệu trong ví dụ là minh họa định dạng, không phải kết quả. Accountant chỉ nhận `revenue`. Errors 404 (ngoài scope).

### API-AIM-017 / 018 — Cảnh báo bất thường
017 lọc `status`, `from`, `minScore`. Item `{ alertId, entityType, entityPseudoId, score, topFeatures: [{name, value, contribution}], windowStart, windowEnd, status }`.
018 body `{ "resolution": "ACKNOWLEDGED" | "DISMISSED", "note" }`. Errors 403 (Analyst), 409 `AIM_ALERT_ALREADY_CLOSED`.

### API-AIM-019 / 020 — Gợi ý
019 query `limit` (1..20). 200 `{ items: [{eventId, title, startAt, city, reasonCode}], personalized, reason? }` (`reason`: `NO_CONSENT`, `MODEL_DISABLED`, `MODEL_UNAVAILABLE`, `COLD_START`).
020 query `city?`, `category?`, `limit`. Không cần auth.

### API-AIM-021 — Phân nhóm
Query `organizationId?`, `asOf?`. 200 `{ segments: [{segmentId, label, size, medianRecencyDays, medianOrders, medianSpendVnd, groupPurchaseRatio}], suppressedCount, modelVersionId }`. Không có endpoint tra nhóm của một người (BR-AIM-025).

### API-AIM-022 — Dự báo bỏ hàng đợi
200 `{ roomId, waitingCount, expectedAbandon10m: {p10,p50,p90}, calibratedEtaMinutes, dataQualityFlag, modelVersionId, generatedAt }`.

### API-AIM-023 — Chính sách ML
Body `{ "familyEnabled": {"EVENT_RECOMMENDATION": false}, "datasetRetentionDays", "predictionRetentionDays", "maxSyntheticRatioCustomerFacing", "minGroupSize" }`. Audit + cảnh báo Super Admin khác. Hiệu lực ≤ 60 s.

### API-AIM-024 — Truy vấn dự báo (Analyst)
Query `family`, `targetType`, `from`, `to`, `modelVersionId`, `cursor`. `targetId` loại USER luôn là bút danh. Kèm giá trị thực tế (nếu đã có) để theo dõi sai số dự báo đang phục vụ.

### Thay đổi theo đặc tả v2 cho API đã có

| API | Thay đổi |
|---|---|
| API-AIM-012 | Ngoài kiểm tra hiện có, tạo approval request ở engine phê duyệt MOD-01 (`subjectType=ML_MODEL_VERSION`, `subjectId=versionId`); response 200 `{ status: "PENDING_APPROVAL", approvalRequestId }`. Engine không khả dụng → 503 `AIM_APPROVAL_ENGINE_UNAVAILABLE`, version giữ `EVALUATED` (transaction rollback) |
| API-AIM-013 | **Deprecated (ADR-014) → API quyết định của engine phê duyệt MOD-01.** AIM áp kết quả khi tiêu thụ `identity.approval.approved`/`rejected` (consumer idempotent theo `event_id`) |
| API-AIM-015 | Trường `items[].isAlert` **Deprecated (ADR-014)** — cảnh báo được tạo trong module `ml` (FEAT-AIM-008/020) và lưu `anomaly_alerts`; item có `isAlert=true` bị từ chối 422 `AIM_INVALID_PREDICTION`. Nhận thêm họ `TRAFFIC_FORECAST`, `OCCUPANCY_FORECAST`, `SEAT_PREFERENCE`, `PROMOTION_IMPACT`, `PRICE_ELASTICITY`; item có thêm `performanceId?`, `zoneId?`, `fallbackRule?` |
| API-AIM-016 | Query thêm `groupBy=tier\|zone` và `families` mở rộng `TRAFFIC_FORECAST`, `OCCUPANCY_FORECAST`. Response mỗi phần tử `demand` có thêm `zoneId?`, `unconstrained{p10,p50,p90}`, `expectedSold{p10,p50,p90}`; thêm `cumulativeSoldAtShow`, `revenueByZone[]`, `traffic{…}` (FEAT-AIM-014), `occupancy{…}` (FEAT-AIM-019), `fallbackRule?` |
| API-AIM-017 | Đọc từ `anomaly_alerts`; permission **PERM-AIM-020** (thay PERM-AIM-010). Lọc thêm `anomalyType`, `severity`, `assigneeUserId`, `performanceId`. Item: `{ alertId, anomalyType, detector, ruleCode?, severity, score, subjectType, subjectUserId? (ẩn với Analyst), subjectPseudoId, performanceId?, evidence, occurrenceCount, status, assigneeUserId?, escalatedAt?, firstDetectedAt, lastDetectedAt }` |
| API-AIM-018 | `resolution` ∈ `ACKNOWLEDGED`, `DISMISSED`: `ACKNOWLEDGED` từ `OPEN` (không còn là trạng thái kết thúc); `DISMISSED` từ `OPEN`/`ACKNOWLEDGED`. Lỗi thêm 409 `AIM_ALERT_INVALID_STATE` |
| API-AIM-023 | Body thêm `servingMode: { "<FAMILY>": "MODEL" \| "FALLBACK_ONLY" }` và `anomalyThresholds: {...}` (khóa `ml.anomaly.*`); cảnh báo Super Admin khác khi đổi |

### API-AIM-025 — Dự báo lưu lượng các đợt mở bán sắp tới
Query `from` (mặc định now), `to` (≤ 30 ngày), `organizationId?`, `cursor`, `limit`. 200 `{ items: [{ performanceId, eventId, salesOpenAt, firstHourArrivals{p10,p50,p90}, peakArrivalsPerMinute{p10,p50,p90}, signalsUsed[], dataQualityFlag, fallbackRule?, modelVersionId?, generatedAt }], nextCursor }`. Lỗi 422 `AIM_INVALID_TIME_RANGE`. Chỉ đọc.

### API-AIM-026 — Sự kiện tương tự
Query `limit` (1..10, mặc định 6). Không cần auth. 200 `{ items: [{eventId, title, startAt, city, priceFromVnd, reasonCode}], source: "MODEL" | "RULE_BASED_FALLBACK" }`. Lọc thời gian thực theo BR-AIM-018. Sự kiện không tồn tại/chưa công bố → 404 `AIM_EVENT_NOT_FOUND`.

### API-AIM-027 — Gợi ý khu vực ngồi
| Mục | Nội dung |
|---|---|
| Auth | Token tùy chọn; có token `CUSTOMER` + consent → cá nhân hóa |
| Query | `quantity` (1..6, bắt buộc), `priceMaxVnd?` |
| Response 200 | `{ items: [{ zoneId, zoneName, availableSeats, hasContiguousBlock, priceFromVnd, priceToVnd, viewRestrictionShare, score, reasonCode }], personalized, reason?, inventoryAsOf }` — `reason` ∈ `NO_CONSENT`, `NO_ZONE_AVAILABLE`, `MODEL_DISABLED`, `INSUFFICIENT_DATA` |
| BR | BR-AIM-034, 035, 045 |
| Errors | 404 `AIM_PERFORMANCE_NOT_FOUND`; 409 `AIM_PERFORMANCE_NOT_ON_SALE`; 422 `AIM_INVALID_QUANTITY` |
| Transaction | Chỉ đọc; không gọi interface ghi của MOD-04 |

### API-AIM-028 — Interface tín hiệu sở thích ghế
`getSignal(userId: UUID, performanceId: UUID): Promise<SeatPreferenceSignal | null>` — `SeatPreferenceSignal = { weights: { stageDistance, centerOffset, aisle, rowDepth, priceBand, viewRestrictionTolerance }, preferredZoneTypes: string[], groupSizeTypical: number, confidence: number, basedOnOrders: number, modelVersionId?: UUID, dataQualityFlag }`. Trả `null` khi không consent, < `ml.seat_pref_min_orders`, họ tắt hoặc không có dự báo còn hạn. In-process, p95 mục tiêu đề xuất ≤ 20 ms (**chưa đo**). Chỉ MOD-18, MOD-06 được import (test kiến trúc).

### API-AIM-029 — What-if khuyến mãi
| Mục | Nội dung |
|---|---|
| Body | `{ "promotions": [{ "promotionId": "…" }, { "draft": { "type": "PERCENT", "value": 15, "tierIds": ["…"], "startAt": "2027-01-05T02:00:00Z", "endAt": "2027-01-20T16:59:59Z", "usageLimit": 500, "budgetVnd": 50000000, "combinable": false } }], "horizonEnd": "2027-01-25T12:00:00Z" }` |
| Response 200 | `{ predictionId, results: [{ ref, expectedRedemptions{p10,p50,p90}, incrementalTickets{…}, discountCostVnd{…}, netRevenueDeltaVnd{…}, budgetExhaustedAtP50?, cannibalizationRatio, assumptions[] }], combined{…}, dataQualityFlag, fallbackRule? }` — số liệu chỉ là định dạng, không phải kết quả |
| BR | BR-AIM-037, 045 |
| Idempotency | `Idempotency-Key` tùy chọn — gửi lại cùng key trả cùng `predictionId` (scope `AIM`, kernel `idempotency_records`) |
| Errors | 404 (ngoài scope); 422 `AIM_TOO_MANY_PROMOTIONS`, `AIM_PROMOTION_CONFIG_INVALID`; 429 `AIM_TOO_MANY_JOBS` (> 10 what-if/phút/người) |

### API-AIM-030 — Hiệu quả giá vé
Query `performanceId?`, `groupBy=tier|zone`. 200 `{ items: [{ tierId|zoneId, priceVnd, sellThroughPct, expectedSellThroughPct, elasticity{estimate, ci95Low, ci95High}|null, priceChanges[{changedAt, fromVnd, toVnd, actualSoldAfter, counterfactualP50, effectPct}], label, dataQualityFlag, assumptions[] }], dataAsOf }`. Lỗi 404 ngoài scope. Không có endpoint ghi.

### API-AIM-031 / 032 — Xử lý, phân công cảnh báo
031 body `{ "outcome": "CONFIRMED" | "NO_ACTION", "note", "actionRefs": [{ "module": "MOD-16", "refType": "ACCESS_RESTRICTION", "refId": "…" }] }` — chỉ từ `ACKNOWLEDGED`. 200 `{ status: "RESOLVED" }`.
032 body `{ "assigneeUserId", "note?" }` — từ `OPEN`/`ACKNOWLEDGED`; nếu `OPEN` thì chuyển `ACKNOWLEDGED`. 200 `{ status, assigneeUserId }`.
Lỗi chung: 403 (Analyst); 409 `AIM_ALERT_ALREADY_CLOSED`, `AIM_ALERT_INVALID_STATE`; 422 `AIM_ALERT_ASSIGNEE_INVALID`, `AIM_VALIDATION_FAILED` (ghi chú < 20 ký tự). Mỗi thao tác: UPDATE có điều kiện trạng thái + `version`, audit, WebSocket `ml.alert_updated`.

### API-AIM-033 — Giám sát mô hình
Query `from`, `to` (≤ 180 ngày), `versionId?`. 200 `{ modelId, family, healthStatus, servingMode, versions: [{ versionId, primaryMetric, liveValue, baselineLiveValue, degradationPct, observations, excludedNoActual, psiByFeature{} }], series[{date, liveValue, baselineLiveValue}] }`.

### API-AIM-034 — Registry fallback
200 `[{ family, ruleCode, version, description, inputs[], limitations, activeReason? }]` — `activeReason` ∈ `NO_PRODUCTION_VERSION`, `FAMILY_DISABLED`, `FALLBACK_ONLY`, `null`.

### API-AIM-035 — Danh mục mẫu & định nghĩa báo cáo
Query `scope=templates|mine|shared`, `portal=organizer|finance|ops`. 200 `{ items: [{ definitionId, definitionType, templateCode, name, ownerModule, schedule, formats[], status, parametersSchema? }] }` — chỉ mẫu có role người gọi trong `allowed_roles`.

### API-AIM-036 / 037 — Tạo, sửa định nghĩa
036 body `{ "templateCode": "SALES_SUMMARY", "name": "Doanh số tuần", "parameters": { "organizationId": "…", "eventId": null }, "schedule": "WEEKLY", "recipients": ["userId…"], "formats": ["XLSX"] }`. 201 `{ definitionId, status: "ACTIVE", nextRunAt }`.
037 body (một phần) `{ "status": "PAUSED" | "ACTIVE" | "ARCHIVED", "parameters"?, "schedule"?, "recipients"?, "formats"? }` + `If-Match` (`version`).
Lỗi: 404 mẫu/scope; 422 `AIM_REPORT_PARAMS_INVALID`, `AIM_SCHEDULE_LIMIT_EXCEEDED`, `AIM_EXPORT_FORMAT_NOT_SUPPORTED`, `AIM_REPORT_RECIPIENT_OUT_OF_SCOPE`; 409 `AIM_REPORT_DEFINITION_ARCHIVED`; 412 khi `If-Match` sai.

### API-AIM-038 / 039 — Chạy và xem kết quả
038 body `{ "definitionId" }` hoặc `{ "templateCode", "parameters", "periodStart", "periodEnd" }`. 202 `{ runId, status: "QUEUED" }`. Lỗi 422 `AIM_REPORT_PARAMS_INVALID`, `AIM_REPORT_TOO_LARGE`; 429 `AIM_TOO_MANY_REPORT_RUNS` (> 5 run đang chạy/người).
039 danh sách lọc `definitionId`, `status`, `from`, `to`, `cursor`; chi tiết `{ runId, status, periodStart, periodEnd, dataAsOf, parameters, templateVersion, rowCount, summary, columns[], rows[] (phân trang), isSuperseded, failureReason?, exports[] }`. Run chưa xong mà yêu cầu `rows` → 409 `AIM_REPORT_RUN_NOT_READY`.

### API-AIM-040 / 041 — Xuất và tải
040 body `{ "format": "CSV" | "XLSX" | "PDF" }`. 202 `{ exportId, status: "QUEUED" }`. Gửi lại cùng `Idempotency-Key` → cùng `exportId`. Lỗi 409 `AIM_REPORT_RUN_NOT_READY`; 422 `AIM_EXPORT_FORMAT_NOT_SUPPORTED`, `AIM_REPORT_TOO_LARGE`.
041: kiểm lại PERM-AIM-024 + scope; ghi `audit_logs` (`action=report.export.download`); 302 tới URL ký TTL 15 phút. Lỗi 409 export chưa `READY`; 410 `AIM_EXPORT_EXPIRED`; 404 ngoài scope.

### API-AIM-042 / 043 / 044 / 045 — Dashboard phân tích
Query chung `from`, `to` (≤ 366 ngày), `groupBy`. Response chung `{ kpis{ticketsSold, grossRevenueVnd, discountVnd, feeVnd, refundedVnd, netRevenueVnd, occupancyPct, checkinRate, transfers, resaleSold}, series[], breakdown[], dataAsOf, projectionLagSeconds }`.
042: KPI của tổ chức người gọi, `breakdown` theo sự kiện. 043: một sự kiện, thêm `postEvent{ forecastVsActual[], queueStats, incidents, anomalyAlerts, showUpRate }` khi sự kiện `COMPLETED`. 044: `organizationId?` (Accountant nền tảng), `breakdown` theo hạng/khu/kênh/phương thức, nhãn `reconciliationSource="MOD-08"`. 045: KPI nền tảng (sự kiện đang bán, vé bán, doanh thu, cảnh báo mở, đợt mở bán sắp tới). Lỗi 404 ngoài scope; 422 `AIM_INVALID_TIME_RANGE`.

### API-AIM-046 — Port `ReportDataProvider`
`fetch(templateCode, params, periodStart, periodEnd, dataAsOf): AsyncIterable<Row>` + `describe(): { templateCode, ownerModule, columns[], parametersSchema, allowedRoles[], formats[] }`. Module sở hữu dữ liệu (MOD-04, 05, 08, 09, 12) triển khai và đăng ký mẫu khi khởi động; AIM gọi in-process, áp scope người chạy trước khi gọi, giới hạn dòng theo BR-AIM-049. Provider chỉ đọc dữ liệu của chính module đó (BR-AIM-050).

## 3. Error codes

| Code | HTTP | Ý nghĩa |
|---|---|---|
| AIM_FORBIDDEN | 403 | Thiếu quyền hành động (tài nguyên ngoài scope trả 404) |
| AIM_SOD_VIOLATION | 403 | Người duyệt trùng người huấn luyện/đề xuất |
| GEN_IDEMPOTENCY_KEY_REQUIRED | 400 | |
| AIM_INVALID_TIME_RANGE / AIM_UNKNOWN_EVENT_TYPE | 422 | |
| AIM_DATASET_EMPTY | — (failure_reason) | Dataset rỗng |
| AIM_DATASET_NOT_READY / AIM_SIM_RUN_NOT_COMPLETED | 409 | |
| AIM_FEATURE_SPEC_INVALID / AIM_FEATURE_SPEC_MISMATCH | 422 | |
| AIM_TEMPORAL_LEAKAGE / AIM_LEAKAGE_CHECK_FAILED | 422 | |
| AIM_INSUFFICIENT_TRAINING_DATA | 422 | |
| AIM_ALGORITHM_NOT_ALLOWED / AIM_INVALID_HYPERPARAMS | 422 | |
| AIM_TOO_MANY_JOBS | 429 | |
| AIM_MODEL_DISABLED | 409 | Kill switch |
| AIM_INVALID_VERSION_STATE / AIM_VERSION_CONFLICT | 409 | |
| AIM_BASELINE_NOT_BEATEN | 422 | |
| AIM_SYNTHETIC_NOT_ALLOWED | 422 | BR-AIM-007 |
| AIM_ROLLBACK_TARGET_INVALID | 409 | |
| AIM_LEASE_EXPIRED | 409 | |
| AIM_BATCH_TOO_LARGE | 413 | |
| AIM_INVALID_PREDICTION | 422 | Thiếu quantile/không đơn điệu |
| AIM_ARTIFACT_INTEGRITY | — (failure_reason) | Sai SHA-256 |
| AIM_ALERT_ALREADY_CLOSED | 409 | |
| AIM_TRAINING_TIMEOUT | — (failure_reason) | |
| AIM_APPROVAL_ENGINE_UNAVAILABLE | 503 | Engine phê duyệt MOD-01 không nhận request (API-AIM-012) |
| AIM_EVENT_NOT_FOUND / AIM_PERFORMANCE_NOT_FOUND | 404 | |
| AIM_PERFORMANCE_NOT_ON_SALE | 409 | Gợi ý khu vực khi suất không `ON_SALE` |
| AIM_INVALID_QUANTITY | 422 | `quantity` ngoài 1..6 |
| AIM_TOO_MANY_PROMOTIONS | 422 | > 15 chương trình/what-if |
| AIM_PROMOTION_CONFIG_INVALID | 422 | |
| AIM_ALERT_INVALID_STATE | 409 | Chuyển trạng thái cảnh báo không hợp lệ |
| AIM_ALERT_ASSIGNEE_INVALID | 422 | Người được phân công thiếu PERM-AIM-021 |
| AIM_VALIDATION_FAILED | 422 | Lỗi field chung (chi tiết trong `errors[]`) |
| AIM_REPORT_PARAMS_INVALID | 422 | Tham số không khớp schema của mẫu |
| AIM_REPORT_RECIPIENT_OUT_OF_SCOPE | 422 | Người nhận khác scope |
| AIM_SCHEDULE_LIMIT_EXCEEDED | 422 | > 20 định nghĩa có lịch/người |
| AIM_REPORT_DEFINITION_ARCHIVED | 409 | |
| AIM_REPORT_TOO_LARGE | 422 | Vượt giới hạn dòng (BR-AIM-049) |
| AIM_TOO_MANY_REPORT_RUNS | 429 | > 5 run đang chạy/người |
| AIM_REPORT_RUN_NOT_READY | 409 | Run chưa `SUCCEEDED` |
| AIM_EXPORT_FORMAT_NOT_SUPPORTED | 422 | |
| AIM_EXPORT_EXPIRED | 410 | File quá `report.export_retention_days` |

## 4. WebSocket (`/ws`)

| Event | Kênh | Payload | Người nhận |
|---|---|---|---|
| `ml.anomaly_detected` | `ops:anomalies` | `{ alertId, anomalyType, severity, score, subjectType, performanceId?, windowEnd }` (mở rộng theo đặc tả v2; không có `subjectUserId`) | Operator, Admin |
| `ml.alert_updated` | `ops:anomalies` | `{ alertId, status, assigneeUserId?, occurrenceCount, severity, escalatedAt? }` | Operator, Admin |
| `report.run_completed` | `user:{userId}:reports` | `{ runId, definitionId?, templateCode, status, periodStart, periodEnd }` | Người tạo + người nhận |
| `report.export_ready` | `user:{userId}:reports` | `{ exportId, runId, format, status, expiresAt }` | Người yêu cầu xuất |
| `ml.forecast_updated` | `org:{orgId}:forecasts` | `{ eventId, performanceId, families[] }` | Organizer đang mở dashboard |

## 5. Domain events

| Event | Loại | Payload | Consumer |
|---|---|---|---|
| `ml.model.promoted` | Canonical, publish | `{ modelId, family, versionId, previousVersionId, reason: PROMOTION/ROLLBACK, syntheticRatio }` | Serving cache AIM, WRM panel (hệ số), dashboard EVT, PRC (hiển thị gợi ý) |
| `ml.dataset.built`, `ml.dataset.failed`, `ml.model_version.trained`, `ml.model_version.training_failed`, `ml.model_version.evaluated`, `ml.model_version.promotion_requested`, `ml.model_version.rejected`, `ml.model.disabled`, `ml.prediction.batch_completed` | Nội bộ | id, trạng thái | Thông báo Analyst/Admin, TTM |
| Consumed | `simulation.run.completed` (trigger dataset), `catalog.event.published` / `catalog.event.cancelled` / `catalog.performance.sales_opened` (lập lịch inference, lọc gợi ý), `pricing.price.changed` (đánh dấu dự báo doanh thu cũ), `lab.run.completed` (tùy chọn dataset tải) | | |
| `ml.anomaly.detected` | Canonical (mới, đặc tả v2), publish qua outbox khi **tạo** cảnh báo | `{ alertId, anomalyType, detector, ruleCode?, severity, score, subjectType, subjectUserId?, subjectPseudoId, organizationId?, eventId?, performanceId?, windowStart, windowEnd, detectedAt }` | MOD-16 FAE (tín hiệu điểm rủi ro — WF26), MOD-14 (Notification Center), MOD-20 TTM |
| `report.run.completed` | Canonical (mới, đặc tả v2), publish khi run `SUCCEEDED`/`FAILED` | `{ runId, definitionId?, templateCode, status, periodStart, periodEnd, dataAsOf, requestedBy, recipients[] }` | MOD-14 (gửi thông báo "Báo cáo sẵn sàng"/"Báo cáo lỗi"), MOD-20 TTM |
| `ml.alert.status_changed`, `ml.model.degraded`, `ml.model.serving_mode_changed`, `report.export.ready`, `report.export.expired` | Nội bộ | id, trạng thái | Thông báo, TTM |
| Consumed (mới, đặc tả v2) | `identity.approval.approved` / `identity.approval.rejected` (`subjectType=ML_MODEL_VERSION`); `identity.user.deleted`; `booking.hold.created` / `released` / `expired` / `converted`, `booking.order.paid` / `cancelled`, `booking.seat.status_changed`; `payment.payment.succeeded` / `failed` / `orphaned`, `payment.refund.requested` / `succeeded`, `payment.wallet.topped_up`; `ticket.ticket.issued` / `checked_in` / `transferred`, `ticket.transfer.requested` / `accepted`; `resale.listing.created` / `sold`, `resale.transaction.completed`; `pricing.voucher.redeemed`; `catalog.promotion.activated`, `catalog.event.postponed` / `completed`, `catalog.performance.postponed` / `cancelled` / `completed`, `catalog.sales_phase.opened`; `queue.entry.joined` / `admitted` / `expired`; `access.draw.completed`; `venue.seat_map_version.published`; `recovery.incident.reported` / `closed`; `payment.settlement.completed` (bỏ nhãn tạm tính báo cáo tổng kết — WF30) | Projection read model (FEAT-AIM-026), bộ phát hiện (FEAT-AIM-020), hết hạn dự báo, áp kết quả phê duyệt | |

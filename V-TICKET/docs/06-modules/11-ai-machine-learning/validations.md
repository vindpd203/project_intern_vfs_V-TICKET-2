# Validations — MOD-11 AI & Machine Learning (AIM)

## 1. Bảng field

| Field | Type | Required | Min | Max | Rule | Error Message (code) |
|---|---|---|---|---|---|---|
| `kind` | enum | Có | — | — | `RAW`, `CLEANED` (API-AIM-001) | "Loại dataset không hợp lệ" |
| `sourceType` | enum | Có (RAW) | — | — | `EVENT_LOG`, `SIMULATION` | — |
| `from`, `to` | ISO datetime UTC | Có (RAW) | — | `to − from ≤ 365 ngày` | `from < to ≤ now` | "Khoảng thời gian không hợp lệ" (`AIM_INVALID_TIME_RANGE`) |
| `eventTypes[]` | string[] | Có (EVENT_LOG) | 1 | 50 | Thuộc danh mục event canonical/nội bộ đã đăng ký | `AIM_UNKNOWN_EVENT_TYPE` |
| `simRunIds[]` | uuid[] | Có (SIMULATION) | 1 | 100 | Run `COMPLETED` | `AIM_SIM_RUN_NOT_COMPLETED` |
| `parentDatasetId` | uuid | Có (CLEANED/FEATURES) | — | — | Dataset `READY` đúng kind cha | `AIM_DATASET_NOT_READY` |
| `cleaningProfile` | enum | Không | — | — | `default`, `strict` | — |
| `featureSpecId` / `featureSpecVersion` | string / semver | Có | — | — | Có trong registry | `AIM_FEATURE_SPEC_INVALID` |
| `targetFamily` | enum | Có | — | — | 12 họ mô hình (7 họ round 1 + `TRAFFIC_FORECAST`, `OCCUPANCY_FORECAST`, `SEAT_PREFERENCE`, `PROMOTION_IMPACT`, `PRICE_ELASTICITY`) | — |
| `algorithm` | enum | Có | — | — | Danh sách cho phép theo họ (algorithms.md) | `AIM_ALGORITHM_NOT_ALLOWED` |
| `hyperparams` | object | Có | — | 4 KB | JSON Schema theo thuật toán (ví dụ `nClusters` 2..20; `contamination` 0.001..0.1; `maxDepth` 2..12) | `AIM_INVALID_HYPERPARAMS` |
| `randomSeed` | int | Có | 0 | 2^31−1 | — | — |
| `folds` | int | Không | 1 | 12 | — | — |
| `justification`, `note`, `reason` | string | Có | 20 | 2000 | Trim | "Tối thiểu 20 ký tự" |
| `decision` | enum | Có | — | — | `APPROVE`, `REJECT` | — |
| `targetVersionId` | uuid | Có | — | — | `was_production=true`, cùng `modelId` | `AIM_ROLLBACK_TARGET_INVALID` |
| `items[]` (ingest) | array | Có | 1 | 10.000 | Mỗi item có `targetType`, `targetId`, `value` hợp lệ theo họ | `AIM_BATCH_TOO_LARGE` / `AIM_INVALID_PREDICTION` |
| `value.p10/p50/p90` | number ≥ 0 | Có (forecast) | 0 | — | `p10 ≤ p50 ≤ p90`; nhu cầu ≤ ghế còn bán | `AIM_INVALID_PREDICTION` |
| `value.score` | number | Có (anomaly) | 0 | 1 | — | `AIM_INVALID_PREDICTION` |
| `limit` (recs) | int | Không | 1 | 20 | — | — |
| `resolution` (alert) | enum | Có | — | — | `ACKNOWLEDGED`, `DISMISSED` — Deprecated (ADR-014) → API-AIM-018 (acknowledge), API-AIM-031 (`outcome`), dismiss riêng | — |
| `minGroupSize` | int | Có (policy) | 5 | 100 | — | — |
| `maxSyntheticRatioCustomerFacing` | decimal | Có (policy) | 0 | 1 | — | — |
| `quantity` (gợi ý khu) | int | Có | 1 | 6 | Tối đa 6 vé/đơn | `AIM_INVALID_QUANTITY` |
| `priceMaxVnd` | int | Không | 0 | — | Số nguyên VND | `AIM_VALIDATION_FAILED` |
| `groupBy` | enum | Không | — | — | API-AIM-016/030: `tier`, `zone`; dashboard: `day`, `week`, `month`, `tier`, `zone`, `event` | `AIM_VALIDATION_FAILED` |
| `from`, `to` (dashboard, giám sát) | ISO date | Có | — | ≤ 366 ngày (dashboard), ≤ 180 ngày (giám sát) | `from ≤ to` | `AIM_INVALID_TIME_RANGE` |
| `promotions[]` | array | Có | 1 | 15 | Mỗi phần tử có đúng một trong `promotionId` (thuộc sự kiện, trong scope) hoặc `draft` | `AIM_TOO_MANY_PROMOTIONS` / `AIM_PROMOTION_CONFIG_INVALID` |
| `draft.type` / `draft.value` | enum / number | Có | > 0 | `PERCENT` ≤ 100; `FIXED_AMOUNT` ≤ giá hạng thấp nhất | `PERCENT`, `FIXED_AMOUNT` | `AIM_PROMOTION_CONFIG_INVALID` |
| `draft.startAt` / `draft.endAt` / `horizonEnd` | ISO datetime UTC | Có | — | — | `startAt < endAt ≤ horizonEnd`; `horizonEnd` ≤ thời điểm bắt đầu suất cuối | `AIM_PROMOTION_CONFIG_INVALID` |
| `draft.usageLimit` / `draft.budgetVnd` | int | Không | 1 | — | Số nguyên dương | `AIM_PROMOTION_CONFIG_INVALID` |
| `note` (cảnh báo: ack, resolve, dismiss) | string | Có (resolve, dismiss); không (assign) | 20 | 2000 | Trim | `AIM_VALIDATION_FAILED` |
| `outcome` (resolve) | enum | Có | — | — | `CONFIRMED`, `NO_ACTION` | `AIM_VALIDATION_FAILED` |
| `actionRefs[]` | array | Không | 0 | 20 | `{ module: MOD-NN, refType, refId }`; bắt buộc ≥ 1 khi `outcome = CONFIRMED` | `AIM_VALIDATION_FAILED` |
| `assigneeUserId` | uuid | Có (assign) | — | — | Người có PERM-AIM-021 | `AIM_ALERT_ASSIGNEE_INVALID` |
| `servingMode.<FAMILY>` | enum | Không | — | — | `MODEL`, `FALLBACK_ONLY`; họ phải có quy tắc dự phòng đăng ký | `AIM_VALIDATION_FAILED` |
| `anomalyThresholds.*` | int | Không | 1 | 1000 | Khóa thuộc `ml.anomaly.*`; `quick_flip_minutes` 1..1440 | `AIM_VALIDATION_FAILED` |
| `templateCode` | string | Có | — | — | Mẫu `SYSTEM_TEMPLATE` tồn tại, người gọi thuộc `allowed_roles` | `AIM_REPORT_PARAMS_INVALID` |
| `name` (định nghĩa báo cáo) | string | Có | 3 | 120 | Trim | `AIM_VALIDATION_FAILED` |
| `parameters` | object | Có | — | 4 KB | Khớp `parameters_schema` của mẫu; `organizationId`/`eventId` trong scope người gọi | `AIM_REPORT_PARAMS_INVALID` |
| `schedule` | enum | Không | — | — | `NONE`, `DAILY`, `WEEKLY`, `MONTHLY`; ≤ `report.max_scheduled_definitions_per_user` định nghĩa có lịch | `AIM_SCHEDULE_LIMIT_EXCEEDED` |
| `recipients[]` | uuid[] | Không | 0 | 20 | Cùng scope tổ chức/portal và có PERM-AIM-022 | `AIM_REPORT_RECIPIENT_OUT_OF_SCOPE` |
| `formats[]` / `format` | enum | Có (xuất) | 1 | 3 | `CSV`, `XLSX`, `PDF`; mẫu hỗ trợ định dạng | `AIM_EXPORT_FORMAT_NOT_SUPPORTED` |
| `periodStart`, `periodEnd` (run thủ công) | ISO date | Có (khi không có `definitionId`) | — | ≤ 366 ngày | `periodStart ≤ periodEnd ≤ hôm nay` (giờ Việt Nam) | `AIM_REPORT_PARAMS_INVALID` |

## 2. Phân tầng

| Tầng | Kiểm tra | Ví dụ |
|---|---|---|
| Frontend (Zod) | Định dạng, khoảng ngày, độ dài ghi chú, disabled theo trạng thái | Nút "Đề xuất promote" disabled khi `improvementPct < 5%` |
| Backend DTO | Kiểu, enum, kích thước body, header Idempotency-Key, token service account cho `/internal` | JWT người dùng gọi `/internal/ml/*` → 403 |
| Business (domain) | Trạng thái dataset/version, SoD, vượt baseline, tỷ lệ mô phỏng, scope tổ chức, consent | Approver = trainer → 403 |
| Pipeline (Python) | Schema event theo `schema_version`, leakage as-of, checksum artifact, quantile đơn điệu | Feature có timestamp ≥ `as_of` → FAILED |
| Database | CHECK, partial unique `PRODUCTION`, unique ingest key, quyền GRANT theo role (`ml_analyst`, `ml_pipeline`) | Hai PRODUCTION cùng model → vi phạm unique |

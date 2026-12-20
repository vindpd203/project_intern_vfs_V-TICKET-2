# Validations — MOD-19 Event Digital Twin (TWN)

> Tầng: **FE** = Frontend (Zod), **BE** = Backend DTO, **BIZ** = Domain/Business, **DB** = constraint.
> Lỗi trả về theo RFC 9457 với `code` tương ứng; lỗi định dạng chung: `TWN_VALIDATION_FAILED` (400).

## 1. Scenario

| Field | Type | Required | Min | Max | Rule | Tầng | Error message |
|---|---|---|---|---|---|---|---|
| `name` | string | Có | 3 | 120 | Trim; không trùng tên trong cùng lineage | FE, BE | "Tên kịch bản 3–120 ký tự" |
| `purpose` | enum | Có | — | — | `SALES`, `POLICY`, `RECOVERY_DRY_RUN` (chỉ qua API-TWN-022), `WHAT_IF` (chỉ qua API-TWN-019), `MAP_EVALUATION` | BE, DB | "Mục đích không hợp lệ" |
| `sourcePerformanceId` / `seatMapVersionId` | uuid | Một trong hai | — | — | Thuộc scope người dùng; seat map version cùng venue | BE, BIZ | `TWN_SCENARIO_SOURCE_NOT_FOUND` |
| `seatCount` (suy ra) | int | — | 1 | 50.000 (`simulation.max_seats`) | Mục tiêu nghiên cứu, cấu hình được | BIZ, DB | `TWN_SCENARIO_TOO_LARGE`: "Sơ đồ vượt giới hạn {max} ghế cho mô phỏng" |
| `horizonMinutes` | int | Có | 1 | 10.080 | | FE, BE, DB | "Thời lượng mô phỏng 1 phút – 7 ngày" |
| `arrivalConfig.totalAgents` | int | Có | 1 | 200.000 (`simulation.max_agents_per_run`) | Mục tiêu nghiên cứu | FE, BE, BIZ | "Số người mua mô phỏng tối đa {max}" |
| `arrivalConfig.profile` | enum | Có | — | — | `UNIFORM`, `PEAK_AT_OPEN`, `CUSTOM` (mảng cường độ theo phút) | BE | "Hồ sơ lượt đến không hợp lệ" |
| `policyOverrides.holdTtlSeconds` | int | Không | 30 | 1.800 | Mặc định 300 từ event policy | FE, BE | "TTL giữ ghế 30–1.800 giây" |
| `policyOverrides.maxTicketsPerOrder` | int | Không | 1 | 20 | Mặc định 6 | FE, BE | "Số vé tối đa mỗi đơn 1–20" |
| `queueConfig.admissionRatePerSecond` | number | Khi có queue | > 0 | 10.000 | | FE, BE | `TWN_QUEUE_CONFIG_INVALID` |
| `queueConfig.admissionTokenTtlSeconds` | int | Không | 60 | 3.600 | Mặc định 600 | BE | `TWN_QUEUE_CONFIG_INVALID` |
| `queueConfig.ordering` | enum | Không | — | — | `FIFO`, `RANDOMIZED` (bí danh cũ của `policyType`) | BE | `TWN_QUEUE_CONFIG_INVALID` |
| `queueConfig.policyType` | enum | Không (mặc định `FIFO`) | — | — | `FIFO`, `RANDOMIZED`, `LOTTERY`, `WEIGHTED_LOTTERY`, `TIME_WINDOW`, `PRIORITY`, `QUOTA`, `HYBRID`; tham số bắt buộc theo loại do bộ đánh giá MOD-16 kiểm tra (ví dụ `QUOTA` cần quota từng nhóm, tổng ≤ sức chứa) | BE, BIZ | `TWN_QUEUE_CONFIG_INVALID` |
| `pricingConfig.changes[].newPriceVnd` | int64 | Một trong hai | 0 | 1.000.000.000 | Số nguyên VND | FE, BE | `TWN_PRICING_CONFIG_INVALID` |
| `pricingConfig.changes[].deltaPct` | number | Một trong hai | −90 | 300 | | BE | `TWN_PRICING_CONFIG_INVALID` |
| `pricingConfig.changes[].atSimMinute` / `whenSoldPct` | int / number | Một trong hai | 0 | horizon / 100 | | BE | `TWN_PRICING_CONFIG_INVALID` |
| `mapChangeConfig.changes[]` | array | Không | 0 | 200 | Loại `BLOCK_SEATS`, `CHANGE_SECTION_TIER`, `REMOVE_ROW`; id ghế/khu/hàng tồn tại trong seat map version | BE, BIZ | `TWN_MAP_CHANGE_INVALID` |
| `If-Match` (PATCH) | string | Có | — | — | Khớp `row_version` | BE, DB | 409 `TWN_VERSION_CONFLICT` |
| Trạng thái khi sửa | — | — | — | — | Chỉ `DRAFT` | BIZ, DB trigger | 409 `TWN_SCENARIO_LOCKED` |

## 2. Behavior profile

| Field | Type | Required | Min | Max | Rule | Tầng | Error message |
|---|---|---|---|---|---|---|---|
| `profiles` | array | Có | 1 | 10 | `segment` không trùng | FE, BE | "Cần 1–10 phân khúc" |
| `profiles[].segment` | enum | Có | — | — | `SINGLE`, `GROUP`, `VIP` (+ tên tùy chỉnh `CUSTOM:<name>`) | BE | "Phân khúc không hợp lệ" |
| `profiles[].sharePct` | number | Có | 0 | 100 | Tổng = 100 (sai số 0,01) | FE, BIZ | `TWN_BEHAVIOR_SHARE_INVALID`: "Tổng tỷ lệ các phân khúc phải bằng 100%" |
| `profiles[].groupSizeDist` | object | Có với `GROUP` | 1 | 20 | Phân phối rời rạc, tổng xác suất = 1 | BE | "Phân phối cỡ nhóm không hợp lệ" |
| `profiles[].tierPreference` | object | Không | — | — | Khóa là `ticketTierId` có trong `event_config_snapshot`; tổng = 1 (sai số 0,001) | BE, BIZ | `TWN_BEHAVIOR_SHARE_INVALID`: "Tỷ lệ ưa thích hạng vé phải có tổng bằng 1" |
| `profiles[].queueAbandon.mode` | enum | Không (mặc định `PATIENCE_DISTRIBUTION`) | — | — | `PATIENCE_DISTRIBUTION`, `TARGET_RATE` | BE | "Chế độ bỏ hàng đợi không hợp lệ" |
| `profiles[].queueAbandon.ratePerMinuteWaited` | number | Có với `TARGET_RATE` | 0 | 1 | | FE, BE | "Tỷ lệ bỏ hàng đợi 0–1" |
| `paymentSuccessRate` (UI) | number | Có | 0 | 1 | Lưu thành `paymentFailureProb = 1 − paymentSuccessRate` | FE | "Tỷ lệ thanh toán thành công 0–1" |
| `priceSensitivity`, `locationSensitivity` | number | Có | 0 | 1 | | FE, BE | "Giá trị 0–1" |
| `cartAbandonProb`, `paymentFailureProb` | number | Có | 0 | 1 | | FE, BE | "Xác suất 0–1" |
| `maxPaymentRetries` | int | Không | 0 | 5 | | BE | "Số lần thử lại 0–5" |
| `queuePatience` | object | Có | — | — | Phân phối `EXPONENTIAL` / `LOGNORMAL` / `FIXED`, tham số > 0 (giây) | BE | "Phân phối kiên nhẫn không hợp lệ" |
| `budgetVnd` | object | Không | 0 | — | Phân phối trên số nguyên VND | BE | "Ngân sách không hợp lệ" |
| `groupSplitPolicy` | enum | Có | — | — | `SPLIT_ORDERS` / `ABANDON` — áp dụng khi nhóm > `maxTicketsPerOrder` | BE, BIZ | "Chính sách tách nhóm không hợp lệ" |

## 3. Run

| Field | Type | Required | Min | Max | Rule | Tầng | Error message |
|---|---|---|---|---|---|---|---|
| `Idempotency-Key` | header string | Có | 8 | 64 | Cùng key + body khác → 422 | BE, DB unique | `GEN_IDEMPOTENCY_KEY_REUSED` |
| `seed` | string số | Không | 0 | 9223372036854775807 | Chỉ chữ số; trống → sinh tự động | FE, BE | `TWN_SEED_INVALID`: "Seed phải là số nguyên 0 … 2^63−1" |
| `speedFactor` | enum | Không (mặc định `MAX`) | — | — | `1`, `10`, `60`, `600`, `MAX` | FE, BE | `TWN_SPEED_INVALID` |
| `logLevel` | enum | Không (mặc định `SUMMARY`) | — | — | `SUMMARY`, `FULL` | BE | "Mức log không hợp lệ" |
| Quota | — | — | — | 2 run/tổ chức, 4 run/nền tảng (đề xuất) | Đếm run `CREATED`/`RUNNING`/`PAUSED` | BIZ | 429 `TWN_RUN_QUOTA_EXCEEDED` |
| `If-Match` (điều khiển) | string | Có | — | — | Khớp `version` | BE, DB | 409 `TWN_VERSION_CONFLICT` |

## 4. Incident

| Field | Type | Required | Min | Max | Rule | Tầng | Error message |
|---|---|---|---|---|---|---|---|
| `incidents` | array | Không | 0 | 10 | | BE | "Tối đa 10 sự cố mỗi kịch bản" |
| `type` | enum | Có | — | — | `SECTION_CLOSURE`, `PERFORMANCE_CANCELLATION`, `PERFORMANCE_POSTPONEMENT`, `REDIS_DOWN`, `DB_OVERLOAD`, `WORKER_STOPPED`, `WS_DISCONNECT`; loại theo role (TWN-C3/TWN-C4) | BE, BIZ | 403 `TWN_INCIDENT_TYPE_FORBIDDEN` |
| `startAtSimMinute` | int | Có | 0 | `horizonMinutes − 1` | | FE, BE | 422 `TWN_INCIDENT_OUT_OF_HORIZON` |
| `durationMinutes` | int | Có | 1 | `horizonMinutes` | Có thể kéo dài tới hết horizon | FE, BE | "Thời lượng sự cố không hợp lệ" |
| `params.sectionIds` | uuid[] | Có với `SECTION_CLOSURE` | 1 | 50 | Thuộc seat map version của scenario | BE, BIZ | `TWN_MAP_CHANGE_INVALID` |
| `params.latencyMultiplier` | number | Có với loại hạ tầng | 1 | 100 | | BE | "Hệ số độ trễ 1–100" |
| `params.errorRate` | number | Có với loại hạ tầng | 0 | 1 | | BE | "Tỷ lệ lỗi 0–1" |
| `params.throughputFactor` | number | Có với loại hạ tầng | 0 | 1 | 0 = dừng hoàn toàn | BE | "Hệ số thông lượng 0–1" |
| `refundConfig.refundPolicy` | enum | Không (mặc định từ `event_config_snapshot`) | — | — | `FULL`, `PARTIAL_PCT`, `ALTERNATIVE_FIRST` | BE | `TWN_REFUND_CONFIG_INVALID` |
| `refundConfig.partialPct` | number | Có với `PARTIAL_PCT` | 1 | 99 | | BE | `TWN_REFUND_CONFIG_INVALID` |
| `refundConfig.refundRequestRate` | number | Có với `PERFORMANCE_POSTPONEMENT` | 0 | 1 | Hủy suất diễn → mọi khách được hoàn, không dùng tỷ lệ này | FE, BE | `TWN_REFUND_CONFIG_INVALID` |
| `refundConfig.refundProcessingMinutes` | object | Không | — | — | Phân phối `FIXED`/`EXPONENTIAL`/`LOGNORMAL`, tham số > 0 | BE | `TWN_REFUND_CONFIG_INVALID` |
| `refundConfig.alternativeAcceptanceProb` | number | Có với `ALTERNATIVE_FIRST` | 0 | 1 | | FE, BE | `TWN_REFUND_CONFIG_INVALID` |

## 5. Comparison, What-if, Report

| Field | Type | Required | Min | Max | Rule | Tầng | Error message |
|---|---|---|---|---|---|---|---|
| `runIds` | uuid[] | Có | 2 | 4 | Không trùng; mọi run `COMPLETED`, trong scope | FE, BE, BIZ | `TWN_COMPARE_RUN_COUNT_INVALID` / `TWN_COMPARE_RUN_NOT_COMPLETED` |
| `baselineRunId` | uuid | Có | — | — | Thuộc `runIds` (so sánh) hoặc `COMPLETED` (what-if) | BE | "Baseline không hợp lệ" |
| `overrides` | object | Có (nếu không sweep) | 1 trường | 10 trường | Chỉ trường trong danh sách cho phép (SCR-TWN-007), gồm cả `seatStrategy.strategy`, `queueConfig.policyType`, `populationSize` | BE, BIZ | `TWN_WHATIF_FIELD_NOT_ALLOWED` |
| `sweep.values` | array | Có (nếu sweep) | 2 | 4 | Cùng kiểu với trường | BE | `TWN_WHATIF_FIELD_NOT_ALLOWED` |
| `format` | enum | Có | — | — | `pdf`, `csv`, `xlsx`, `json` | BE | `TWN_REPORT_FORMAT_INVALID` |
| Trạng thái run khi export | — | — | — | — | `COMPLETED`, `FAILED`, `CANCELLED` | BIZ | 409 `TWN_REPORT_RUN_NOT_FINISHED` |

## 6. Population

| Field | Type | Required | Min | Max | Rule | Tầng | Error message |
|---|---|---|---|---|---|---|---|
| `populationSize` | int | Có | 1 | 200.000 (`simulation.max_agents_per_run`, mục tiêu nghiên cứu) | Ghi đè `arrivalConfig.totalAgents` | FE, BE, BIZ | 422 `TWN_POPULATION_TOO_LARGE` |
| `populationSeed` | string số | Không | 0 | 9223372036854775807 | Trống → dùng substream `population` của seed run | FE, BE | `TWN_SEED_INVALID` |
| `segmentShares` | object | Có | — | — | Khóa là `segment` của behavior profile; tổng = 100 (sai số 0,01) | FE, BE, BIZ | 422 `TWN_POPULATION_CONFIG_INVALID` |
| `attributeDistributions.budgetVnd` | object | Không | 0 | 1.000.000.000 | Phân phối trên số nguyên VND | BE | 422 `TWN_POPULATION_CONFIG_INVALID` |
| `attributeDistributions.preferredTierShare` | object | Không | — | — | Khóa là `ticketTierId` trong snapshot; tổng = 1 | BE, BIZ | 422 `TWN_POPULATION_CONFIG_INVALID` |
| `attributeDistributions.memberShare`, `voucherHolderShare` | number | Không | 0 | 1 | `voucherHolderShare` > 0 chỉ khi `pricing_snapshot` có chương trình khuyến mãi | BE, BIZ | 422 `TWN_POPULATION_CONFIG_INVALID` |

## 7. Capacity change

| Field | Type | Required | Min | Max | Rule | Tầng | Error message |
|---|---|---|---|---|---|---|---|
| `capacityChangeConfig.changes` | array | Không | 0 | 50 | | BE | "Tối đa 50 thay đổi sức chứa" |
| `changes[].type` | enum | Có | — | — | `RELEASE_SEATS`, `WITHHOLD_SEATS`, `ADJUST_STANDING_CAPACITY` | BE | `TWN_CAPACITY_CHANGE_INVALID` |
| `changes[].seatIds` / `rowIds` / `sectionIds` | uuid[] | Một trong ba (trừ khu đứng) | 1 | 50.000 | Thuộc seat map version của scenario; trạng thái snapshot hợp lệ theo BR-TWN-025 | BE, BIZ | `TWN_CAPACITY_CHANGE_INVALID`: "Ghế {id} ở trạng thái {status} không thể thay đổi sức chứa" |
| `changes[].deltaCapacity` | int | Có với `ADJUST_STANDING_CAPACITY` | −sức chứa khu + vé đã bán | 100.000 | Khác 0; khu phải là khu đứng không số | BE, BIZ | `TWN_CAPACITY_CHANGE_INVALID` |
| `changes[].atSimMinute` / `whenSoldPct` | int / number | Không (mặc định phút 0) | 0 | horizon − 1 / 100 | Tối đa một trong hai | BE | `TWN_CAPACITY_CHANGE_INVALID` |

## 8. Seat strategy

| Field | Type | Required | Min | Max | Rule | Tầng | Error message |
|---|---|---|---|---|---|---|---|
| `seatStrategyConfig.strategy` | enum | Không (mặc định `SSA_RECOMMEND`) | — | — | `CUSTOMER_PICK`, `SSA_RECOMMEND`, `GSO_BATCH` | BE | `TWN_SEAT_STRATEGY_INVALID` |
| `recommendationAcceptanceProb` | number | Có với `SSA_RECOMMEND` | 0 | 1 | | FE, BE | `TWN_SEAT_STRATEGY_INVALID` |
| `batchWindowSeconds` | int | Có với `GSO_BATCH` | 1 | 60 | | FE, BE | `TWN_SEAT_STRATEGY_INVALID` |
| `objectiveWeights.*` | number | Không | 0 | 1 | Tổng = 1 (sai số 0,001) | FE, BE | `TWN_SEAT_STRATEGY_INVALID` |
| `fragmentationPenalty` | boolean | Không (mặc định `true`) | — | — | | BE | — |

## 9. Replication và phân tích quyết định

| Field | Type | Required | Min | Max | Rule | Tầng | Error message |
|---|---|---|---|---|---|---|---|
| `replications` | int | Có | 2 | 30 (đề xuất) | | FE, BE | 422 `TWN_REPLICATION_COUNT_INVALID` |
| `masterSeed` | string số | Không | 0 | 9223372036854775807 | Trống → sinh từ CSPRNG và lưu | FE, BE | `TWN_SEED_INVALID` |
| `Idempotency-Key` (replications, promotion) | header | Có | 8 | 64 | Cùng key + body khác → 422 | BE, DB unique | `GEN_IDEMPOTENCY_KEY_REUSED` |
| `candidates` | array | Có | 1 | 4 | `label` 1–20 ký tự, không trùng; mỗi phần tử có đúng một trong `runId`/`replicationGroupId` | FE, BE | 422 `TWN_DECISION_CANDIDATE_COUNT_INVALID` |
| `baselineLabel` | string | Có khi ≥ 2 ứng viên | — | — | Thuộc `candidates` | BE | 422 `TWN_DECISION_CANDIDATE_COUNT_INVALID` |
| `costModel.fixedCostVnd` | object | Không | 0 | 10^13 | Số nguyên VND theo nhãn ứng viên | FE, BE | 422 `TWN_COST_MODEL_INVALID` |
| `costModel.paymentFeeBps` | int | Không | 0 | 1.000 | Basis point trên doanh thu | BE | 422 `TWN_COST_MODEL_INVALID` |
| `costModel.refundHandlingCostVnd`, `compensationPerAffectedVnd` | int64 | Không | 0 | 100.000.000 | | BE | 422 `TWN_COST_MODEL_INVALID` |
| `weights` | object | Không (mặc định đề xuất BR-TWN-030) | 0 | 1 | Khóa ∈ `netRevenue`, `occupancy`, `orphanSeats`, `waitMean`, `customerImpact`; tổng = 1 (sai số 0,001) | FE, BE | 422 `TWN_DECISION_WEIGHTS_INVALID` |
| `constraints[]` / `riskThresholds[]` | array | Không | 0 | 10 | `metric` thuộc bộ KPI chuẩn; `operator` ∈ `<`, `<=`, `>`, `>=`; `value` cùng đơn vị KPI; `maxExceedRate` ∈ [0,1] cho ngưỡng rủi ro | BE | `TWN_VALIDATION_FAILED` |

## 10. Config promotion

| Field | Type | Required | Min | Max | Rule | Tầng | Error message |
|---|---|---|---|---|---|---|---|
| `runId` hoặc (`decisionAnalysisId`, `label`) | uuid | Một trong hai | — | — | Run `COMPLETED`, `stale=false`, `partial=false`; scenario có `source_performance_id` | BE, BIZ | 422 `TWN_PROMOTION_RUN_INVALID` |
| `categories` | enum[] | Có | 1 | 4 | `SALES_POLICY`, `PRICING`, `QUEUE_POLICY`, `SEAT_STRATEGY`; Operator chỉ `QUEUE_POLICY` (TWN-C6) | FE, BE, BIZ | 422 `TWN_PROMOTION_FIELD_NOT_PROMOTABLE` / 403 `TWN_PERMISSION_DENIED` |
| `reason` | string | Có | 10 | 1.000 | Trim | FE, BE | "Lý do 10–1.000 ký tự" |
| `effectiveFrom` | timestamptz | Không | now | trước giờ bắt đầu suất diễn | | BE | `TWN_VALIDATION_FAILED` |
| Drift | — | — | — | — | `source_versions` khớp version hiện hành (BR-TWN-032) | BIZ | 409 `TWN_PROMOTION_SOURCE_DRIFTED` |
| Trạng thái đích | — | — | — | — | BR-TWN-034 | BIZ | 409 `TWN_PROMOTION_TARGET_STATE_INVALID` |
| Trùng yêu cầu mở | — | — | — | — | BR-TWN-033 | BIZ, DB partial unique | 409 `TWN_PROMOTION_ALREADY_PENDING` |
| Diff rỗng | — | — | — | — | Ít nhất một trường khác cấu hình hiện hành | BIZ | 422 `TWN_PROMOTION_NO_CHANGES` |
| `If-Match` (rút yêu cầu) | string | Có | — | — | Khớp `version`; chỉ khi `PENDING_APPROVAL` | BE, DB | 409 `TWN_VERSION_CONFLICT` / `TWN_PROMOTION_INVALID_STATE` |

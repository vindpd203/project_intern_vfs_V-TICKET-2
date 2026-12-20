# Validations — MOD-13 Simulation & Performance Laboratory (LAB)

> Tầng: **FE** (Zod), **BE** (DTO), **BIZ** (domain), **DB** (constraint), **RUN** (runner trước khi gửi tải). Lỗi định dạng chung: 400 `LAB_VALIDATION_FAILED`.

## 1. Test scenario

| Field | Type | Required | Min | Max | Rule | Tầng | Error message |
|---|---|---|---|---|---|---|---|
| `code` | string | Có | 3 | 60 | `^[A-Z0-9-]+$` | FE, BE | "Mã kịch bản chỉ gồm A–Z, 0–9, dấu gạch" |
| `name` | string | Có | 3 | 120 | | FE, BE | "Tên 3–120 ký tự" |
| `type` | enum | Có | — | — | 8 loại (v2 thêm `SCALABILITY`); Analyst chỉ `BENCHMARK` | BE, BIZ | 403 `LAB_SCENARIO_TYPE_FORBIDDEN` |
| `scriptRef` | string | Có | 1 | 300 | Đường dẫn tương đối trong repo, không `..`, không URL | BE | "Đường dẫn script không hợp lệ" |
| `scriptSha256` | string | Có | 64 | 64 | Hex | BE | "Hash script không hợp lệ" |
| `loadProfile.durationMinutes` | int | Có (trừ BENCHMARK) | 1 | `lab.max_run_minutes` (SOAK 480, khác 60) | | FE, BE, BIZ | 422 `LAB_DURATION_EXCEEDED` |
| `loadProfile.warmupSeconds` | int | Không | 0 | 600 | Mặc định `lab.warmup_seconds` (60) | BE | "Warm-up 0–600 giây" |
| `loadProfile.peakVus` / `peakArrivalRate` | int | Có với tải | 1 | 250.000 | Vượt khả năng runner đã khai báo → cảnh báo, không chặn | BE | "Giá trị tải không hợp lệ" |
| `thresholds` | array | Có (trừ BENCHMARK) | 1 | 30 | `metric` thuộc danh mục; `op` ∈ `<`, `<=`, `>`, `>=`, `==` | BE | "Ngưỡng không hợp lệ" |
| `invariantChecks` | array | Có với CONCURRENCY, FAILURE | 1 | 5 | ⊂ {INV-001, INV-002, INV-004, INV-005, INV-006} | BE, BIZ | "Kịch bản đồng thời/lỗi phải có kiểm tra invariant" |
| `faultPlan[].fault` | enum | Có với FAILURE | — | — | Catalog BR-LAB-017; `REDIS_DOWN` chỉ khi môi trường có Redis | BE, BIZ | 422 `LAB_FAULT_NOT_SUPPORTED` |
| `faultPlan[].atSecond`, `durationSeconds` | int | Có | 0 / 1 | < thời lượng run | | BE | "Thời điểm/thời lượng lỗi ngoài thời lượng run" |
| Trạng thái khi sửa | — | — | — | — | `DRAFT` | BIZ, DB | 409 `LAB_SCENARIO_LOCKED` |

## 2. Dataset

| Field | Type | Required | Min | Max | Rule | Tầng | Error message |
|---|---|---|---|---|---|---|---|
| `environmentId` | string | Có | — | — | Thuộc allowlist, không phải production | BE, BIZ | 422 `LAB_TARGET_NOT_ALLOWED` |
| `generatorVersion` | string | Có | — | — | SemVer đã đăng ký | BE | "Phiên bản generator không tồn tại" |
| `seed` | string số | Có | 0 | 2^63−1 | | FE, BE | "Seed không hợp lệ" |
| `params.seats` | int | Có | 1 | 100.000 | 50.000 là mục tiêu; tới 100.000 cho stress | FE, BE | 422 `LAB_DATASET_PARAMS_INVALID` |
| `params.users` | int | Không | 0 | 250.000 | | BE | 422 `LAB_DATASET_PARAMS_INVALID` |
| `params.paidOrders` | int | Không | 0 | 20.000 | Đủ cho test hoàn tiền 10.000 giao dịch | BE | 422 `LAB_DATASET_PARAMS_INVALID` |
| `params.walletBalanceVnd` | int64 | Không | 0 | 10^12 | Số nguyên VND | BE | 422 `LAB_DATASET_PARAMS_INVALID` |
| `params.events` | int | Không | 1 | 50 | Mỗi sự kiện ≥ 1 suất diễn | BE | 422 `LAB_DATASET_PARAMS_INVALID` |
| `params.performancesPerEvent` | int | Không | 1 | 30 | Suất chiếu lặp nhiều lần/ngày (rạp) | BE | 422 `LAB_DATASET_PARAMS_INVALID` |
| `params.ticketTypes` | int | Không | 1 | 8 | Đặc tả v2: 8 hạng vé (mục tiêu cấu hình) | FE, BE | 422 `LAB_DATASET_PARAMS_INVALID` |
| `params.eventStatusMix` | map trạng thái → số sự kiện | Không | — | — | Khóa ∈ 14 trạng thái sự kiện (domain-model §3.1); tổng = `events` | BE, BIZ | 422 `LAB_DATASET_PARAMS_INVALID` |
| `params.seatStateMix` | map trạng thái → % | Không | 0 | 100 (tổng) | Khóa chỉ ∈ {`BLOCKED`, `MAINTENANCE`, `RESERVED`}; phần còn lại `AVAILABLE` (BR-LAB-026) | BE, BIZ | 422 `LAB_SEAT_STATE_MIX_INVALID` |
| `params.viewRestrictedPct` | number | Không | 0 | 100 | Thuộc tính `view_restriction`, không phải trạng thái | BE | 422 `LAB_DATASET_PARAMS_INVALID` |
| `params.orderMix` | map trạng thái đơn → số | Không | 0 | 20.000 (tổng) | Khóa ∈ {`PENDING_PAYMENT`, `PAID`, `CANCELLED`, `EXPIRED`}; tạo qua luồng thật | BE, BIZ | 422 `LAB_DATASET_PARAMS_INVALID` |
| `params.syntheticActors` | object | Có khi dataset dùng cho `EVENT_CANCEL_BULK_REFUND` | — | — | Ít nhất 1 organizer + 1 người duyệt khác người đề xuất | BIZ | 422 `LAB_DATASET_PARAMS_INVALID` |
| Purge | — | — | — | — | Không có run `RUNNING` dùng dataset | BIZ | 409 `LAB_DATASET_IN_USE` |

## 3. Test run

| Field | Type | Required | Min | Max | Rule | Tầng | Error message |
|---|---|---|---|---|---|---|---|
| `Idempotency-Key` | header | Có | 8 | 64 | Cùng key khác body → 422 | BE, DB | `GEN_IDEMPOTENCY_KEY_REUSED` |
| `scenarioId` | uuid | Có | — | — | Không `ARCHIVED` | BE | 404 / 409 |
| `datasetId` | uuid | Có (trừ benchmark tự sinh input) | — | — | `READY`, cùng `environmentId` | BIZ | 409 `LAB_DATASET_NOT_READY` |
| `environmentId` | string | Có | — | — | Allowlist; health endpoint đích báo `environment ≠ production` | BE, BIZ, RUN | 422 `LAB_TARGET_NOT_ALLOWED` |
| `commitSha` | string | Có | 40 | 40 | Hex | BE | "Commit SHA không hợp lệ" |
| `dirty` | boolean | Có | — | — | `true` → không thể làm baseline | BE | — |
| `failIfBusy` | boolean | Không (mặc định `false`) | — | — | `true` → trả 409 thay vì xếp hàng khi môi trường bận | BE, BIZ | 409 `LAB_ENVIRONMENT_BUSY` |

## 4. Runner ingest

| Field | Type | Required | Min | Max | Rule | Tầng | Error message |
|---|---|---|---|---|---|---|---|
| Token | Bearer | Có | — | — | Service account `lab-runner`, `environmentId` khớp run | BE | 403 `LAB_RUNNER_SCOPE_MISMATCH` |
| `type` | enum | Có | — | — | Thứ tự hợp lệ: `STARTED` → (`HEARTBEAT`/`METRICS_CHUNK`)* → `FINISHED`/`ERRORED` | BIZ | 409 `LAB_RUN_INVALID_STATE` |
| `chunkSeq` | int | Có | 1 | — | Tăng dần; ≤ `last_chunk_seq` → `duplicate=true`, bỏ qua | BIZ | — |
| Payload | JSON | Có | — | 1 MB | | BE | 413 `LAB_PAYLOAD_TOO_LARGE` |
| `machineConfig`, `runtimeVersions`, `scaling` | object | Có với `FINISHED` | — | — | Thiếu → `metadata_complete=false` (không từ chối) | BIZ | — |
| `results[].measured` | boolean | Có | — | — | `false` bắt buộc kèm `scaling.method ≠ NONE` | BIZ | 422 `LAB_SCALING_METHOD_REQUIRED` |

## 5. Comparison, baseline, report

| Field | Type | Required | Min | Max | Rule | Tầng | Error message |
|---|---|---|---|---|---|---|---|
| `runIds` | uuid[] | Có | 2 | 6 | `COMPLETED` | BE, BIZ | `LAB_COMPARE_RUN_COUNT_INVALID` / `LAB_COMPARE_RUN_NOT_COMPLETED` |
| Baseline | — | — | — | — | `COMPLETED`, `PASS`, `metadata_complete`, `dirty=false`, không `generator_saturated` | BIZ | 422 `LAB_BASELINE_NOT_ELIGIBLE` |
| `format` | enum | Có | — | — | `md`, `json`, `csv` | BE | "Định dạng không hỗ trợ" |
| Metadata khi export | — | — | — | — | `metadata_complete=true` | BIZ | 422 `LAB_REPORT_METADATA_INCOMPLETE` |
| Settings `regressionThresholdPct` | number | Có | 1 | 100 | | FE, BE | 422 `LAB_SETTINGS_INVALID` |
| Settings `generatorCpuSaturationPct` | number | Có | 50 | 100 | | FE, BE | 422 `LAB_SETTINGS_INVALID` |

## 6. Persona, quy mô, fault mở rộng, tính đúng (v2)

| Field | Type | Required | Min | Max | Rule | Tầng | Error message |
|---|---|---|---|---|---|---|---|
| `userMix[].persona` | enum | Có khi có `userMix` | — | — | ∈ catalog API-LAB-022 | BE | 422 `LAB_PERSONA_MIX_INVALID` |
| `userMix[].pct` | number | Có | 0 | 100 | Tổng mọi persona = 100 (sai số 0,01) | FE, BE | 422 `LAB_PERSONA_MIX_INVALID` |
| `userMix[GROUP_BUYER].params.groupSize` | int | Có với `GROUP_BUYER` | 3 | 6 | Không vượt tối đa 6 vé/đơn | FE, BE, BIZ | 422 `LAB_GROUP_SIZE_EXCEEDED` |
| `userMix[CART_ABANDONER].params.abandonMode` | enum | Có | — | — | `RELEASE` / `TIMEOUT` | BE | 422 `LAB_PERSONA_MIX_INVALID` |
| `userMix[PAYMENT_FAILER].params.retries` | int | Không | 0 | 3 | Thử lại trong TTL hold | BE | 422 `LAB_PERSONA_MIX_INVALID` |
| `userMix` có `PAYMENT_FAILER` > 0 | — | — | — | — | Môi trường có điều khiển cổng mô phỏng (BR-LAB-022) | BIZ, RUN | 422 `LAB_PROVIDER_CONTROL_UNAVAILABLE` |
| `scalePlan.dimension` | enum | Có với `SCALABILITY` | — | — | `LOAD` / `SUT_REPLICAS` | BE | 422 `LAB_SCALE_POINTS_INVALID` |
| `scalePlan.points` | number[] | Có với `SCALABILITY` | 3 phần tử | 6 phần tử | Tăng dần nghiêm ngặt; `SUT_REPLICAS`: số nguyên 1–8 | FE, BE | 422 `LAB_SCALE_POINTS_INVALID` |
| `scalePlan.holdSecondsPerPoint` | int | Có | 60 | 1.800 | Tổng (warm-up + giữ) × số điểm ≤ `lab.max_run_minutes` | BE, BIZ | 422 `LAB_DURATION_EXCEEDED` |
| `faultPlan[PAYMENT_GATEWAY_SLOW].params` | object | Có | — | — | `delayMs` 0–60.000; `timeoutPct` 0–100 | BE | 422 `LAB_VALIDATION_FAILED` |
| `faultPlan[WEBHOOK_DUPLICATE].params` | object | Có | — | — | `copies` 2–10; `shuffle` bool | BE | 422 `LAB_VALIDATION_FAILED` |
| `faultPlan[API_RESTART].params.mode` | enum | Có | — | — | `GRACEFUL` / `KILL` | BE | 422 `LAB_VALIDATION_FAILED` |
| `faultPlan[QUEUE_BACKLOG].durationSeconds` | int | Có | 10 | 1.800 | | BE | 422 `LAB_VALIDATION_FAILED` |
| `faultPlan[EVENT_CANCEL_BULK_REFUND].params.eventRef` | string | Có | — | — | Sự kiện mang `lab_dataset_id` của dataset gắn với run (BR-LAB-024) | BIZ, RUN | 422 `LAB_FAULT_TARGET_NOT_IN_DATASET` |
| `faultPlan[EVENT_CANCEL_BULK_REFUND].params.completionTimeoutMinutes` | int | Có | 1 | `lab.max_run_minutes` | | BE | 422 `LAB_DURATION_EXCEEDED` |
| Bộ đếm tính đúng (ingest) | object | Có với run không phải `BENCHMARK` thuần ở `FINISHED` | — | — | Giá trị số ≥ 0 hoặc `null` (không đo được, kèm `error`); thiếu → `metadata_complete=false` | BIZ | — |
| `correctnessEvidence[*]` | id[] | Không | 0 | 100 | | BE | 413 `LAB_PAYLOAD_TOO_LARGE` nếu vượt payload |
| `beforeRunIds`, `afterRunIds` | uuid[] | Có (API-LAB-026) | 1 | 3 mỗi nhóm | Không giao nhau; mọi run `COMPLETED` | BE, BIZ | 422 `LAB_COMPARE_LABELS_INVALID` / `LAB_COMPARE_RUN_NOT_COMPLETED` |
| `optimizationRef` | string | Có | 3 | 200 | Mô tả thay đổi (ADR, PR, commit) | FE, BE | 422 `LAB_COMPARE_LABELS_INVALID` |
| Settings `correctnessSampleSeconds` | int | Có | 10 | 60 | | FE, BE | 422 `LAB_SETTINGS_INVALID` |

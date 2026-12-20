# Validations — MOD-15 GSO

> Tầng: **FE** = Frontend (Zod, trải nghiệm) · **BE** = Backend DTO (bắt buộc, không tin client) · **BIZ** = Domain/business rule · **DB** = constraint.
> Thông báo lỗi hiển thị bằng tiếng Việt; API trả `code` tương ứng.

## 1. Yêu cầu phân bổ (API-GSO-001)

| Field | Type | Required | Min | Max | Rule | Tầng | Error code / Message |
|---|---|---|---|---|---|---|---|
| quantity | integer | Có | 1 | `order.max_tickets` (6) | Số nguyên | FE, BE, BIZ | `GSO_QUANTITY_OUT_OF_RANGE` — "Số vé phải từ 1 đến 6" |
| tierIds | uuid[] | Có | 1 phần tử | 10 | Mỗi tier thuộc event và thuộc `tier_ids` của batch (nếu batch giới hạn) | BE, BIZ | `GSO_TIER_NOT_IN_BATCH` — "Hạng vé không áp dụng cho đợt phân bổ này" |
| budgetVnd | integer (BIGINT) | Không | 0 | 1.000.000.000 | ≥ quantity × giá thấp nhất trong tierIds | FE, BE, BIZ | `GSO_BUDGET_INVALID` — "Ngân sách thấp hơn giá thấp nhất cho {quantity} vé" |
| preferences.preferredSectionIds | uuid[] | Không | 0 | 20 | Section thuộc seat map version của performance | BE | `GSO_CONFIG_INVALID` — "Khu ưu tiên không hợp lệ" |
| preferences.preferCenter | boolean | Không | — | — | — | BE | — |
| preferences.maxRowFromStage | integer | Không | 1 | 200 | — | BE | `GSO_CONFIG_INVALID` |
| accessibilityCount | integer | Không (0) | 0 | quantity | — | FE, BE | `GSO_QUANTITY_OUT_OF_RANGE` — "Số ghế tiếp cận không vượt quá số vé" |
| allowSplit | boolean | Không (false) | — | — | Bỏ qua khi quantity = 1 | BE | — |
| Idempotency-Key | header UUID | Có | — | — | UUID hợp lệ; tái dùng với body khác bị từ chối | BE | `GEN_IDEMPOTENCY_KEY_REUSED` |
| X-Admission-Token | header | Có khi WRM bật | — | — | Hợp lệ, chưa hết hạn, đúng user + performance | BIZ | `GSO_ADMISSION_REQUIRED` |

## 2. Điều kiện trạng thái (BIZ/DB)

| Điều kiện | Tầng | Error code |
|---|---|---|
| Batch `OPEN`, `now < window_closes_at` | BIZ | `GSO_BATCH_NOT_OPEN` |
| Performance `ON_SALE` | BIZ | `GSO_PERFORMANCE_NOT_ON_SALE` |
| 1 item hiệu lực/user/batch | BIZ + DB `uq_items_user_active` | `GSO_DUPLICATE_REQUEST` |
| Không có hold CUSTOMER hiệu lực cùng suất | BIZ (gọi MOD-04) | `GSO_ACTIVE_HOLD_EXISTS` |
| Rút: item `QUEUED` + batch `OPEN` | BIZ | `GSO_ITEM_NOT_WITHDRAWABLE` |
| Accept/Decline: item `HELD` (accept cũng cho `ACCEPTED` replay cùng key) | BIZ | `GSO_ITEM_NOT_HELD` |
| Accept: `hold_expires_at > now` | BIZ | `GSO_HOLD_EXPIRED` |
| Cấu hình chỉ khi `DRAFT` | BIZ | `GSO_CONFIG_LOCKED` |
| Approve: `PENDING_APPROVAL` và `now < approval_deadline` | BIZ | `GSO_BATCH_STATE_INVALID` / `GSO_APPROVAL_EXPIRED` |
| Cancel: status ∉ {COMMITTING, COMMITTED, FINALIZED, FAILED, CANCELLED} | BIZ | `GSO_BATCH_STATE_INVALID` |

## 3. Cấu hình batch (API-GSO-006/007)

| Field | Type | Required | Min | Max | Rule | Error code |
|---|---|---|---|---|---|---|
| performanceId | uuid | Có (006) | — | — | Thuộc tổ chức của Organizer; `SCHEDULED`/`ON_SALE` | `GSO_NOT_FOUND` (cả khi ngoài tổ chức) |
| batchWindowSeconds | integer | Không (60) | 10 | 600 | — | `GSO_CONFIG_INVALID` |
| batchMaxRequests | integer | Không (2.000) | 1 | `max_batch_requests` | — | `GSO_LIMIT_EXCEEDED` |
| candidatesPerGroup | integer | Không (20) | 1 | `max_candidates_per_group` | — | `GSO_LIMIT_EXCEEDED` |
| solverTimeoutMs | integer | Không (5.000) | 500 | `max_timeout_ms` | — | `GSO_LIMIT_EXCEEDED` |
| objectiveMode | enum | Không | — | — | `WEIGHTED_SUM` \| `LEXICOGRAPHIC` | `GSO_CONFIG_INVALID` |
| objectiveWeights.* | number | Không | 0 | 1 | 7 khóa đúng tên (`occupancy`, `satisfaction`, `orphan`, `split`, `fairness`, `revenue`, `balance`); Σ = 1 ± 1e-6; `revenue` ≤ `gso.max_revenue_weight` (0.5) | `GSO_WEIGHTS_INVALID` |
| objectiveProfileId | uuid | Không | — | — | Hồ sơ `ACTIVE` của tổ chức hoặc hồ sơ mẫu; khi có, trọng số/chế độ/khu lấy từ hồ sơ | `GSO_NOT_FOUND` |
| strategies | enum[] | Không (`[GREEDY, LOCAL_SEARCH]`) | 1 | 3 | ⊆ {`GREEDY`, `LOCAL_SEARCH`, `LARGEST_FIRST_GREEDY`}; phải chứa `GREEDY` | `GSO_STRATEGY_NOT_ALLOWED_LIVE` (ngoài tập live) / `GSO_CONFIG_INVALID` |
| zones / zoneTargets | xem §8 | Không | — | — | Như hồ sơ trọng số | `GSO_ZONE_TARGETS_INVALID` |
| maxSplitParts | integer | Không (2) | 1 | 3 | — | `GSO_CONFIG_INVALID` |
| maxOrphansCreatedPerGroup | integer \| null | Không | 0 | 6 | — | `GSO_CONFIG_INVALID` |
| maxPriorityInversions | integer | Không (0) | 0 | 50 | LOTTERY: phải = 0 | `GSO_CONFIG_INVALID` |
| minGroupSatisfaction | number | Không (0.5) | 0 | 1 | — | `GSO_CONFIG_INVALID` |
| commitMode | enum | Không (AUTO) | — | — | LOTTERY: phải `MANUAL_APPROVAL` | `GSO_CONFIG_INVALID` |
| approvalTimeoutSeconds | integer | Không (600) | 60 | 3.600 | — | `GSO_CONFIG_INVALID` |
| tierIds | uuid[] | Không | 0 | 20 | Thuộc event | `GSO_CONFIG_INVALID` |
| reason (close/cancel/force-fallback) | string | Có với Operator; Có với cancel | 10 | 500 | Trim, không chỉ khoảng trắng | `GSO_CONFIG_INVALID` — "Vui lòng nhập lý do (10–500 ký tự)" |

## 4. Dry-run (API-GSO-017)

| Field | Type | Required | Min | Max | Rule | Error code |
|---|---|---|---|---|---|---|
| source | object | Có | — | — | Đúng một trong `batchId` / `generator` / `liveInventory` | `GSO_CONFIG_INVALID` |
| source.liveInventory.performanceId | uuid | — | — | — | Trong scope; `SCHEDULED`/`ON_SALE`/`SALES_PAUSED`; có sơ đồ `PUBLISHED`; số ghế ≤ `max_dry_run_seats` | `GSO_NOT_FOUND` / `GSO_SEAT_MAP_NOT_READY` / `GSO_DRY_RUN_TOO_LARGE` |
| source.liveInventory.demand.kind | enum | Có với liveInventory | — | — | `QUEUED_ITEMS` \| `DEMAND_PROFILE` \| `MANUAL` | `GSO_CONFIG_INVALID` |
| source.liveInventory.demand.groups | object[] | Có với `MANUAL` | 1 | 20.000 | Mỗi nhóm hợp lệ như §1 (quantity, tierIds, budgetVnd, allowSplit) | `GSO_CONFIG_INVALID` |
| source.batchId | uuid | — | — | — | Batch `FINALIZED`, trong scope | `GSO_NOT_FOUND` |
| generator.seats | integer | — | 10 | `max_dry_run_seats` | — | `GSO_DRY_RUN_TOO_LARGE` |
| generator.groups | integer | — | 1 | 20.000 | — | `GSO_DRY_RUN_TOO_LARGE` |
| generator.groupSizeDistribution | map 1..6 → number | — | — | — | Σ = 1 | `GSO_CONFIG_INVALID` |
| generator.seed | integer (int64) | Có với generator | 0 | 2^63−1 | — | `GSO_CONFIG_INVALID` |
| algorithms | enum[] | Có nếu không có `strategies` | 1 | 8 | ⊆ {GREEDY, LOCAL_SEARCH, LARGEST_FIRST_GREEDY, DP_SEGMENT_MATCHING, MCMF_ZONE_BALANCE, ILP_CPSAT, CP_SAT_INTERVAL, PARETO_EPSILON} | `GSO_CONFIG_INVALID` |
| strategies | object[] | Có nếu không có `algorithms` | 1 | 10 | Mỗi phần tử: `algorithm` như trên + đúng một trong `objectiveProfileId` / `objectiveWeights`; không trùng `strategyKey` | `GSO_CONFIG_INVALID` / `GSO_WEIGHTS_INVALID` |
| seeds | integer[] | Có | 1 | 10 | Không trùng | `GSO_CONFIG_INVALID` |
| timeoutMs | integer | Không | 500 | `max_dry_run_timeout_ms` | — | `GSO_LIMIT_EXCEEDED` |
| iterationLimit | integer | Không | 1 | 10.000.000 | Bắt buộc để so sánh tái lập (BR-GSO-025) | `GSO_CONFIG_INVALID` |

## 5. Giới hạn solver (API-GSO-020)

| Field | Min | Max | DB CHECK |
|---|---|---|---|
| maxTimeoutMs | 1.000 | 30.000 | Có |
| maxBatchRequests | 1 | 10.000 | Có |
| maxCandidatesPerGroup | 1 | 200 | Có |
| maxDryRunSeats | 1.000 | 200.000 | Có |
| maxDryRunTimeoutMs | 1.000 | 3.600.000 | Có |
| version | = version hiện tại | — | Optimistic lock (409 `GSO_VERSION_CONFLICT`) |

Error: `GSO_LIMIT_INVALID` — "Giá trị nằm ngoài khoảng an toàn".

## 6. Validator lời giải (BIZ, chạy trong worker — BR-GSO-018)

| Kiểm tra | Mô tả | Hành động khi fail |
|---|---|---|
| V1 Không trùng ghế | Mỗi seat id xuất hiện ≤ 1 lần trong toàn lời giải | Loại run |
| V2 Ghế hợp lệ | Mọi ghế ∈ snapshot AVAILABLE (không ghế nào ở `HELD`, `PAYMENT_PENDING`, `SOLD`, `BLOCKED`, `MAINTENANCE`, `RESERVED`, `RECOVERY_HOLD` — BR-GSO-033), thuộc performance của batch | Loại run |
| V3 Đủ số ghế | `|seats(g)| = quantity_g` | Loại run |
| V4 Hạng vé | Mọi ghế ∈ `tierIds_g` | Loại run |
| V5 Ngân sách | Σ giá ≤ `budgetVnd_g` | Loại run |
| V6 Tiếp cận | ≥ `accessibilityCount_g` ghế accessible; BR-GSO-029 | Loại run |
| V7 Liền nhau/tách | Đúng BR-GSO-009, 010 | Loại run |
| V8 Công bằng | inversion ≤ giới hạn; `sat_g ≥` floor | Loại run |
| V9 Ghế lẻ cứng | Nếu đặt giới hạn cứng | Loại run |

## 7. Phân tích kho ghế và nhu cầu (API-GSO-021, 022)

| Field | Type | Required | Min | Max | Rule | Tầng | Error code |
|---|---|---|---|---|---|---|---|
| performanceId | uuid | Có | — | — | Trong scope | BE, BIZ | `GSO_NOT_FOUND` |
| tierIds | uuid[] | Không | 0 | 20 | Thuộc event của performance | BE | `GSO_CONFIG_INVALID` |
| groupBy | enum | Không (`SECTION`) | — | — | `SECTION` \| `TIER` \| `ZONE` | BE | `GSO_CONFIG_INVALID` |
| profileId | uuid | Có khi `groupBy = ZONE` | — | — | Hồ sơ có `zones` | BE, BIZ | `GSO_CONFIG_INVALID` |
| sources | enum[] | Không (cả hai) | 1 | 2 | ⊆ {`QUEUED_ITEMS`, `ORDER_HISTORY`} | BE | `GSO_CONFIG_INVALID` |
| historyScope | enum | Không (`PERFORMANCE`) | — | — | `PERFORMANCE` \| `EVENT` | BE | `GSO_CONFIG_INVALID` |
| (tần suất) | — | — | — | `gso.analysis_rate_limit_per_minute` | Mỗi user | BE | 429 |

## 8. Hồ sơ trọng số (API-GSO-024, 025)

| Field | Type | Required | Min | Max | Rule | Tầng | Error code / Message |
|---|---|---|---|---|---|---|---|
| name | string | Có | 3 | 80 | Trim; duy nhất trong (tổ chức, phạm vi, sự kiện) với hồ sơ `ACTIVE` | FE, BE, DB | `GSO_PROFILE_NAME_TAKEN` — "Tên hồ sơ đã tồn tại" |
| scope | enum | Có | — | — | `ORGANIZATION` \| `EVENT` (không đổi khi sửa) | BE | `GSO_CONFIG_INVALID` |
| eventId | uuid | Có khi `scope = EVENT` | — | — | Sự kiện thuộc tổ chức | BE, BIZ, DB | `GSO_NOT_FOUND` |
| objectiveMode | enum | Có | — | — | `WEIGHTED_SUM` \| `LEXICOGRAPHIC` | BE | `GSO_CONFIG_INVALID` |
| lexicographicOrder | enum[] | Có khi `LEXICOGRAPHIC` | 1 | 7 | Hoán vị con của 7 mục tiêu, không trùng | BE | `GSO_CONFIG_INVALID` |
| weights.* | number | Có | 0 | 1 | 7 khóa; Σ = 1 ± 1e-6; `revenue` ≤ 0.5 | FE, BE, BIZ | `GSO_WEIGHTS_INVALID` — "Tổng trọng số phải bằng 1 và trọng số doanh thu không vượt 0,5" |
| zones | object[] | Không | 1 | 50 | Mỗi section của sơ đồ thuộc tối đa một khu; section phải thuộc sơ đồ của sự kiện | BE, BIZ | `GSO_ZONE_TARGETS_INVALID` |
| zoneTargets | map zoneId → number | Không | 0 | 1 | Khóa phải là `zoneId` trong `zones` | FE, BE | `GSO_ZONE_TARGETS_INVALID` — "Mục tiêu lấp đầy phải từ 0 đến 1" |
| status | enum | Không (sửa) | — | — | `ACTIVE` → `ARCHIVED` (không ngược lại); hồ sơ mẫu không sửa | BIZ | `GSO_PROFILE_READ_ONLY` |
| If-Match | header int | Có (sửa) | — | — | = version hiện tại | BE | `GSO_VERSION_CONFLICT` |

## 9. Áp dụng chạy thử (API-GSO-026)

| Điều kiện | Tầng | Error code |
|---|---|---|
| Dry-run `FINALIZED`, `source_kind = LIVE_INVENTORY` | BIZ | `GSO_DRY_RUN_NOT_READY` / `GSO_CONFIG_INVALID` |
| `now < expires_at` | BIZ | `GSO_DRY_RUN_EXPIRED` |
| `strategyKey` tồn tại trong dry-run, thuật toán thuộc tập live | BIZ | `GSO_CONFIG_INVALID` / `GSO_STRATEGY_NOT_ALLOWED_LIVE` |
| `Idempotency-Key` bắt buộc | BE | `GEN_IDEMPOTENCY_KEY_REUSED` khi tái dùng với body khác |

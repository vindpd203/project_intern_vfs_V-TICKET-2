# Validations — MOD-06 SSA

> Phân tầng: **FE** (Zod, phản hồi tức thì — không tin cậy) → **BE** (DTO schema strict, nguồn sự thật cho input) → **Business** (domain service: trạng thái, policy) → **DB** (CHECK/UNIQUE — lớp chặn cuối).
> Schema Zod và DTO dùng chung định nghĩa (`packages`/shared — vị trí là quyết định mở).

## 1. Suggestion request (API-SSA-001)

| Field | Type | Required | Min | Max | Rule | Error code | Message (vi) | Tầng |
|---|---|---|---|---|---|---|---|---|
| quantity | integer | Có | 1 | `order.max_tickets` (mặc định 6) | Số nguyên | `SSA_INVALID_QUANTITY` | Số vé phải từ 1 đến {max} | FE, BE (1..50), Business (policy), DB (1..50) |
| budgetVnd | integer | Không | 0 | 10^12 | Số nguyên VND, không thập phân | `SSA_INVALID_BUDGET` | Ngân sách phải là số nguyên VND không âm | FE, BE, DB |
| tierIds | uuid[] | Không | 0 phần tử | 20 phần tử | UUID hợp lệ, không trùng; thuộc performance, đang bán | `SSA_INVALID_TIER` | Hạng vé không hợp lệ | FE (định dạng), BE, Business |
| preferenceProfile | enum | — | — | — | Deprecated (ADR-014) → `selectionMode`; gửi trường này → trường lạ | `SSA_INVALID_REQUEST` | Yêu cầu chứa trường không được hỗ trợ | BE |
| selectionMode | enum | Không | — | — | 8 giá trị; ∈ `enabledModes` của sự kiện; mặc định `BALANCED` | `SSA_INVALID_MODE` | Chế độ chọn ghế không hợp lệ | FE, BE, Business |
| (điều kiện chế độ) | — | — | — | — | `FAMILY`: k ≥ 2; `GROUP`: k ≥ 4; `ACCESSIBILITY`: a ≥ 1 | `SSA_MODE_CONSTRAINT_VIOLATION` | Chế độ {mode} yêu cầu {condition} | FE, Business |
| perTicketBudgetVnd | integer | Không | 0 | 10^10 | Số nguyên VND | `SSA_INVALID_BUDGET` | Ngân sách mỗi vé phải là số nguyên VND không âm | FE, BE, DB |
| sectionIds | uuid[] | Không | 0 phần tử | 50 phần tử | UUID không trùng; thuộc seat map version của performance (một phần sai → bỏ qua) | `SSA_INVALID_SECTION` | Khu vực không thuộc sơ đồ của suất diễn | FE (định dạng), BE, Business |
| maxStageDistanceM | number | Không | > 0 | 1000 | Số hữu hạn, mét | `SSA_INVALID_DISTANCE` | Khoảng cách tới sân khấu phải trong (0, 1000] mét | FE, BE, DB |
| preferCenter, preferAisle, preferTogether | boolean | Không | — | — | Mặc định false, false, true | `SSA_INVALID_REQUEST` | — | BE |
| accessibilityType | enum | Có điều kiện | — | — | `WHEELCHAIR`/`EASY_ACCESS`; chỉ khi a > 0 (mặc định `WHEELCHAIR`) | `SSA_INVALID_REQUEST` | Loại nhu cầu tiếp cận không hợp lệ | FE, BE |
| accessibilityCount | integer | Không | 0 | quantity | ≤ quantity | `SSA_ACCESSIBILITY_EXCEEDS_QUANTITY` | Số ghế hỗ trợ tiếp cận không vượt số vé | FE, BE, DB |
| allowSplit | boolean | Không | — | — | Mặc định false | `SSA_INVALID_REQUEST` | — | BE |
| maxOptions | integer | Không | 1 | min(5, policy.maxOptions) | — | `SSA_INVALID_REQUEST` | Số phương án từ 1 đến {max} | BE |
| retryOfRequestId | uuid | Không | — | — | Thuộc cùng user + performance | `SSA_INVALID_REQUEST` | — | Business (sai → bỏ qua liên kết, không lỗi) |
| (trường lạ, ví dụ `groups`) | — | — | — | — | Schema strict | `SSA_INVALID_REQUEST` | Yêu cầu chứa trường không được hỗ trợ | BE |
| X-Admission-Token | header | Có điều kiện | — | — | Hợp lệ khi phòng chờ hoạt động | `SSA_ADMISSION_REQUIRED` | Bạn cần đến lượt trong phòng chờ trước | Business (MOD-05) |

## 2. Evaluation (API-SSA-002)

| Field | Type | Required | Min | Max | Rule | Error code | Message (vi) | Tầng |
|---|---|---|---|---|---|---|---|---|
| seatIds | uuid[] | Có | 1 | `order.max_tickets` | Không trùng; thuộc `performance_seats` của performance trong path | `SSA_INVALID_SEAT_SELECTION` | Lựa chọn ghế không hợp lệ | FE, BE, Business |
| selectionMode | enum | Không | — | — | Như §1 | `SSA_INVALID_MODE` | | BE |
| budgetVnd | integer | Không | 0 | 10^12 | Như §1 (chỉ ảnh hưởng thành phần Price) | `SSA_INVALID_BUDGET` | | BE |

## 3. Comparison (API-SSA-004)

| Field | Type | Required | Min | Max | Rule | Error code | Message (vi) | Tầng |
|---|---|---|---|---|---|---|---|---|
| requestId | uuid (path) | Có | — | — | Thuộc người gọi; chưa quá retention | `SSA_REQUEST_NOT_FOUND` | Không tìm thấy lần gợi ý hoặc đã hết hạn lưu | Business |
| optionIds | uuid[] (query) | Có | 1 (nếu có evaluationId) / 2 | 3 | Thuộc `requestId`; tổng cột (option + evaluation) 2–3 | `SSA_COMPARE_INVALID_OPTIONS` | Chọn 2–3 phương án thuộc cùng một lần gợi ý | FE, BE |
| evaluationId | uuid (query) | Không | — | — | Request `EVALUATED` của cùng user + performance | `SSA_COMPARE_INVALID_OPTIONS` | | Business |

## 4. Allocation policy (API-SSA-006, API-SSA-011)

| Field | Type | Required | Min | Max | Rule | Error code | Message (vi) | Tầng |
|---|---|---|---|---|---|---|---|---|
| weights.{distance, viewingAngle, adjacency, price, fragmentation, accessibility} | number | Có (đủ 6) | 0 | 1 | \|Σ − 1\| ≤ 0.001, server chuẩn hóa về 1 | `SSA_POLICY_INVALID_WEIGHTS` | Trọng số phải trong [0,1] và tổng bằng 1 | FE (slider tự cân bằng), BE, DB (CHECK từng giá trị) |
| orphanPolicy | enum | Có | — | — | `PENALIZE`/`AVOID`/`ALLOW` | `SSA_INVALID_REQUEST` | | BE, DB |
| orphanAvoidTolerance | number | Không | 0 | 0.2 | — | `SSA_INVALID_REQUEST` | | BE, DB |
| maxOptions | integer | Có | 1 | 5 | — | `SSA_INVALID_REQUEST` | | BE, DB |
| enabledProfiles | — | — | — | — | Deprecated (ADR-014) → `enabledModes` | `SSA_INVALID_REQUEST` | | BE |
| enabledModes | enum[] | Có | 2 | 8 | Không trùng; phải chứa `BEST_AVAILABLE` và `BALANCED` | `SSA_INVALID_REQUEST` | Phải bật chế độ Best Available và Balanced | FE, BE, DB |
| focalPoint | {x, y} | Không | — | — | Số hữu hạn, nằm trong bounding box seat map version | `SSA_INVALID_REQUEST` | Tiêu điểm nằm ngoài sơ đồ | BE, Business |
| diversifyEpsilon | number | Không | 0 | 0.1 | — | `SSA_INVALID_REQUEST` | | BE, DB |
| reason | string | Có điều kiện | 10 | 500 | Bắt buộc khi có performance `ON_SALE` hoặc biến thể `/platform` | `SSA_POLICY_REASON_REQUIRED` | Cần nhập lý do khi đổi chính sách trong lúc mở bán | FE, Business |
| If-Match | header | Có | — | — | = version hiện tại | `SSA_VERSION_CONFLICT` | Chính sách đã bị thay đổi, vui lòng tải lại | Business + DB (`WHERE version=`) |
| (trường lạ: `ignoreBudget`, `allowNonContiguous`, `includeHeldSeats`, `modeWeights`…) | — | — | — | — | Schema strict — ràng buộc cứng không cấu hình được (BR-SSA-009) | `SSA_INVALID_REQUEST` | Yêu cầu chứa trường không được hỗ trợ | BE |
| quantities (preview) | integer[] | Không | 1 phần tử | 6 phần tử | Mỗi giá trị 1..6 | `SSA_INVALID_REQUEST` | | BE |

## 5. Suspension (API-SSA-007)

| Field | Type | Required | Min | Max | Rule | Error code | Tầng |
|---|---|---|---|---|---|---|---|
| enabled | boolean | Có | — | — | — | `SSA_INVALID_REQUEST` | BE |
| reason | string | Có | 10 | 500 | — | `SSA_INVALID_REQUEST` | FE, BE, DB |
| autoResumeAt | datetime | Không | now + 1 phút | now + 24h | Chỉ khi `enabled=false` | `SSA_INVALID_REQUEST` | BE |
| (trạng thái) | — | — | — | — | Không tạm dừng trùng / không mở lại khi chưa dừng | `SSA_ALREADY_SUSPENDED` / `SSA_NOT_SUSPENDED` | Business + DB unique partial |

## 6. Log & metrics (API-SSA-008, 009)

| Field | Type | Required | Min | Max | Rule | Error code | Tầng |
|---|---|---|---|---|---|---|---|
| from, to | datetime | Có | — | to − from ≤ 31 ngày | from < to | `SSA_INVALID_RANGE` | BE |
| limit | integer | Không | 1 | 200 | Mặc định 50 | `SSA_INVALID_REQUEST` | BE |
| supportCaseId | string | Có điều kiện | — | — | Bắt buộc với Admin/Super Admin | 403 | Business |

## 7. Validation dữ liệu nội bộ (thư viện)

| Đối tượng | Rule | Hành vi khi vi phạm |
|---|---|---|
| Tọa độ ghế | Hữu hạn (không NaN/∞) | Loại ghế khỏi static score, log lỗi dữ liệu MOD-03 |
| Snapshot | Mọi ghế thuộc đúng `seat_map_version_id` của performance | `AllocationInputError` → 503 `SSA_SNAPSHOT_UNAVAILABLE` |
| Policy đọc từ DB | Σw = 1 ± 0.001 | Dùng mặc định nền tảng + cảnh báo Operator (FEAT-SSA-007 E1) |
| Kết quả | `cardinality(seat_ids)` = quantity; không trùng ghế; tất cả AVAILABLE trong snapshot; thỏa mọi lọc cứng của request và chế độ; `display_score` = round(100·score) | Assert trong test; runtime: loại phương án lỗi + log |
| Trọng số chế độ (`ModeRegistry`) | 7 bộ cố định có Σ = 1 ± 1e-9 | Kiểm tra lúc khởi động; sai → không khởi động module (lỗi cấu hình) |

## 8. Alternatives và kiểm tra lại (API-SSA-012, API-SSA-013)

| Field | Type | Required | Min | Max | Rule | Error code | Message (vi) | Tầng |
|---|---|---|---|---|---|---|---|---|
| requestId | uuid (path) | Có | — | — | Thuộc người gọi, chưa quá retention | `SSA_REQUEST_NOT_FOUND` | Không tìm thấy lần gợi ý hoặc đã hết hạn lưu | Business |
| kinds | enum[] | Không | 1 | 4 | ⊆ {`NEXT_BEST`, `CHEAPER`, `CLOSER`, `OTHER_SECTION`} | `SSA_INVALID_REQUEST` | — | BE |
| (độ sâu chuỗi) | — | — | — | 3 | `alternative_depth` của request gốc < 3 | `SSA_ALTERNATIVE_LIMIT_REACHED` | Bạn đã xem đủ số lượt phương án thay thế | Business + DB CHECK |
| optionId | uuid (path) | Có (API-SSA-013) | — | — | Thuộc `requestId` | `SSA_OPTION_NOT_FOUND` | Không tìm thấy phương án trong lần gợi ý này | Business |
| (tần suất API-SSA-013) | — | — | — | 20/phút/user/performance | `allocation.recheck_rate_limit_per_minute` | `SSA_RATE_LIMITED` | Bạn đã yêu cầu quá nhiều lần | Guard |

# Validations — MOD-18 REC

> Zod schema dùng chung frontend/backend khi có thể; backend luôn validate lại. Mã lỗi: [api-specification.md](api-specification.md#3-mã-lỗi).

## 1. Hồ sơ và trọng số

| Field | Type | Required | Min | Max | Rule | Error Message |
|---|---|---|---|---|---|---|
| `defaultQuantity` | int | Không | 1 | `order.max_tickets` (6) | — | "Số người từ 1 đến 6" |
| `budgetMaxPerSeatVnd` | int64 | Không | 0 | 1.000.000.000 | Số nguyên VND | "Ngân sách không hợp lệ" |
| `budgetTotalVnd` | int64 | Không | 0 | 6.000.000.000 | Số nguyên VND, tổng cho cả nhóm (BR-REC-026); nếu có cả `budgetMaxPerSeatVnd` thì cả hai cùng là ràng buộc cứng | "Tổng ngân sách không hợp lệ" |
| `allowSplitRows` | boolean | Không | — | — | — | — |
| `accessibilityNeeds` | enum[] | Không | 0 | 3 | `WHEELCHAIR`, `COMPANION`, `EASY_ACCESS`; chỉ lưu khi `accessibilityConsent = true` | "Vui lòng đồng ý lưu thông tin hỗ trợ tiếp cận hoặc bỏ chọn" |
| `accessibilityConsent` | boolean | Khi có `accessibilityNeeds` | — | — | — | — |
| `preferredPresetId` | UUID | Không | — | — | Preset `ACTIVE` khách nhìn thấy được | "Bộ ưu tiên không còn khả dụng" |
| `weights` | object | Không | — | — | Đúng 6 khóa `distance, viewingAngle, adjacency, price, fragmentation, accessibility`; mỗi giá trị ∈ [0, 1]; ≥ 1 giá trị > 0; chuẩn hóa Σ = 1, làm tròn 3 chữ số, phần dư cộng vào trọng số lớn nhất (hòa → theo thứ tự khóa) | "Cần ít nhất một tiêu chí có mức ưu tiên lớn hơn 0" |
| `version` | int | Khi cập nhật | 1 | — | Khớp bản hiện tại | "Hồ sơ đã thay đổi ở nơi khác, vui lòng tải lại" |

## 2. Yêu cầu gợi ý

| Field | Type | Required | Min | Max | Rule | Error Message |
|---|---|---|---|---|---|---|
| `performanceId` | UUID | Có | — | — | `ON_SALE` | "Suất diễn hiện không mở bán" |
| `X-Admission-Token` | string | Khi WRM bật | — | — | WRM xác nhận hợp lệ, đúng performance, chưa hết hạn | "Vui lòng vào phòng chờ trước khi chọn ghế" |
| `quantity` | int | Có | 1 | 6 | — | "Số vé từ 1 đến 6" |
| `k` | int | Không | 1 | `rec.top_k_max` (10) | Mặc định 5 | "Số gợi ý tối đa là 10" |
| `tierIds` | UUID[] | Không | 0 | 20 | Thuộc performance, mở trong sales phase hiện tại | "Hạng vé không hợp lệ" |
| `presetId` | UUID | Không | — | — | `ACTIVE` | "Bộ ưu tiên không khả dụng" |
| `weights` | object | Không | — | — | Như §1; Guest không được gửi | "Khách chưa đăng nhập chỉ dùng bộ ưu tiên mặc định" |
| `optionIds` (so sánh) | UUID[] | Có | 2 | 4 | Không trùng; cùng phiên | "Chọn từ 2 đến 4 phương án" |
| `sinceVersion` | int | Không | 0 | — | — | — |
| `budgetTotalVnd` (request) | int64 | Không | 0 | 6.000.000.000 | Như §1 | "Tổng ngân sách không hợp lệ" |
| `pinnedOptionIds` (tính lại) | UUID[] | Không | 0 | 4 | Không trùng; thuộc phiên | "Chỉ giữ tối đa 4 phương án khi tính lại" |
| `resultVersion` (tính lại) | int | Có | 1 | — | Không nhỏ hơn version hiện tại của phiên | "Kết quả đã thay đổi, đang tải bản mới" |

### 2a. What-if (API-REC-020)

| Field | Type | Required | Min | Max | Rule | Error Message |
|---|---|---|---|---|---|---|
| `scenario` | enum | Có | — | — | `INCREASE_BUDGET`, `ACCEPT_FARTHER`, `SPLIT_TWO_GROUPS`, `OTHER_PERFORMANCE` | "Tình huống không hợp lệ" |
| `params.budgetSteps` | int | Không | 1 | `rec.whatif_budget_max_steps` (3) | Mặc định 1; mỗi bước = `rec.whatif_budget_step_vnd` (500.000đ) | "Chỉ thử tăng tối đa 3 bước" |
| `params.distanceBandsM` | int[] | Không | 1 | 3 phần tử | Mỗi giá trị 1..100, tăng dần; mặc định `rec.whatif_farther_bands_m` (5, 10, 20) | "Khoảng cách thử không hợp lệ" |
| `params.groupSizes` | int[2] | Không | — | — | Đúng 2 phần tử, mỗi phần tử ≥ 1, tổng = `quantity` của phiên; `quantity` ≥ 2 | "Hai nhóm phải có tổng bằng số người" |
| `params.sameSectionOnly` | boolean | Không | — | — | Mặc định `true` | — |
| `params.performanceIds` | UUID[] | Không | 1 | `rec.whatif_max_other_performances` (5) | Cùng sự kiện, khác suất hiện tại, `ON_SALE`; bỏ trống → hệ thống chọn | "Suất diễn không hợp lệ" |

## 3. Preset và cài đặt

| Field | Type | Required | Min | Max | Rule | Error Message |
|---|---|---|---|---|---|---|
| `name` | string | Có | 3 | 60 | Duy nhất trong scope (không phân biệt hoa thường) | "Tên bộ ưu tiên đã tồn tại" |
| `description` | string | Không | 0 | 500 | — | — |
| `ownerType`/`ownerId` | enum/UUID | Có | — | — | Trong scope của Analyst | "Bạn không có quyền với phạm vi này" |
| `action` | enum | Có | — | — | `submit`, `approve`, `reject`, `retire`; hợp lệ theo state machine | "Thao tác không hợp lệ với trạng thái hiện tại" |
| `reason` | string | Khi reject/retire/tắt REC | 5 | 500 | — | "Vui lòng nhập lý do (5–500 ký tự)" |
| `mode` | enum | Có | — | — | `ENABLED`, `DEGRADED_ONLY`, `DISABLED` | "Chế độ không hợp lệ" |
| `from`/`to` (analytics) | date | Có | — | — | `to − from ≤ 90 ngày`, trong retention | "Khoảng thời gian tối đa 90 ngày" |

## 4. Phân tầng

| Tầng | Kiểm tra |
|---|---|
| Frontend | Khoảng giá trị, tổng % trọng số hiển thị, disable nút khi không hợp lệ, chặn chọn > 4 phương án so sánh, hộp đồng ý tiếp cận |
| Backend (DTO/guard) | Toàn bộ bảng trên; JWT/cookie Guest; rate limit; admission token |
| Business (domain) | Trạng thái performance; kill switch; chủ phiên; option còn hợp lệ; suất diễn What-if cùng sự kiện và `ON_SALE`; Guest không gửi `weights` khi tính lại; mọi số trong giải thích ∈ breakdown ∪ metrics; người duyệt ≠ người tạo; assert \|Σ contribution − S\| ≤ 1e-9; whitelist trường trong giải thích |
| Database | CHECK enum (`profile_type`, `status`, `event_type` gồm `RESCORED`, `WHATIF`, `mode`); `reason_codes` chỉ nhận mã trong danh mục BR-REC-028; unique 1 hồ sơ/khách, 1 mặc định/scope, 1 version ACTIVE/lineage; `ck_rec_activator`; DB role log chỉ INSERT/SELECT |

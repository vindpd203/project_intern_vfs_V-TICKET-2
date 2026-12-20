# Test Cases — MOD-18 REC

> **Dự kiến — chưa thực thi.** Công cụ: Jest (unit/property), Testcontainers PostgreSQL (integration), Playwright (UI/E2E), k6 (performance/concurrency). Chiến lược: [test-strategy.md](../../14-testing/test-strategy.md).

| TC | Loại | Tiêu đề | Dữ liệu / Tiền điều kiện | Bước | Kết quả mong đợi | Liên kết | Kết quả |
|---|---|---|---|---|---|---|---|
| TC-REC-001 | Positive | Lưu hồ sơ hợp lệ | Customer chưa có hồ sơ | PUT API-REC-002 (quantity 4, ngân sách 1.500.000) | 200, `version = 1`; API-REC-004 không truyền tham số dùng giá trị hồ sơ | FEAT-REC-001, BR-REC-014, AC-REC-001 | Chưa chạy |
| TC-REC-002 | Negative | Hồ sơ sai | Khóa trọng số lạ; w = 1.2; quantity 7 | PUT | 422 `REC_INVALID_PROFILE` / `REC_INVALID_WEIGHTS`, `errors[]` đúng field | BR-REC-004, AC-REC-001 | Chưa chạy |
| TC-REC-003 | Positive | Xóa hồ sơ ẩn danh hóa log | Có hồ sơ + 10 log; một phiên đang mở | DELETE API-REC-003, chạy job | 204; log `user_id = null`, `subject_ref` giữ; phiên đang mở vẫn trả kết quả | BR-REC-014, EC-REC-016, AC-REC-002 | Chưa chạy |
| TC-REC-004 | Business rule | Đồng ý dữ liệu tiếp cận | `accessibilityNeeds=[WHEELCHAIR]` với consent false rồi true | PUT | false: trường không được lưu, cảnh báo; true: lưu + `accessibility_consent_at`; log tổng hợp chỉ có số đếm | BR-REC-024, AC-REC-007 | Chưa chạy |
| TC-REC-005 | Positive | Chuẩn hóa trọng số | (0.5, 0.5, 0.5, 0, 0, 0) | API-REC-004 | `weightsApplied` = (0.334, 0.333, 0.333, 0, 0, 0), Σ = 1 | BR-REC-004, AC-REC-003 | Chưa chạy |
| TC-REC-006 | Boundary | Mọi trọng số 0 | (0,0,0,0,0,0) | API-REC-004 | 422 `REC_INVALID_WEIGHTS`; UI disable nút | BR-REC-004, EC-REC-007, AC-REC-004 | Chưa chạy |
| TC-REC-007 | Boundary | Một trọng số 1 | (0,0,0,1,0,0) | API-REC-004 | Hợp lệ; thứ hạng chỉ theo price; breakdown 5 tiêu chí đóng góp 0 | BR-REC-004, AC-REC-003 | Chưa chạy |
| TC-REC-008 | Business rule | Không tự kích hoạt preset | Analyst A tạo preset, `submit` tạo approval request ở engine MOD-01 (mock) | A duyệt; Organizer B duyệt (engine phát `identity.approval.approved`) | A: bị từ chối, preset giữ `PENDING_ACTIVATION`; sự kiện duyệt giả có `approver = created_by` bị REC bỏ qua; B: `ACTIVE`, event `recommendation.preset.activated` | BR-REC-016, AC-REC-005 | Chưa chạy |
| TC-REC-009 | Business rule | Ghim version preset | Phiên S1 tạo với preset v1 | Kích hoạt v2; gọi API-REC-005 cho S1; tạo phiên S2 | S1 `presetVersion = 1`; S2 `presetVersion = 2` | BR-REC-017, EC-REC-011, AC-REC-005 | Chưa chạy |
| TC-REC-010 | Positive | Chỉ ghế AVAILABLE | Performance 1.000 ghế, 30% ở `HELD`/`PAYMENT_PENDING`/`SOLD` | API-REC-004, API-REC-006 | Mọi `seatIds` đang `AVAILABLE` theo BKG | BR-REC-002, AC-REC-006 | Chưa chạy |
| TC-REC-011 | Business rule | Loại BLOCKED/MAINTENANCE/RESERVED/RECOVERY_HOLD và tier chưa mở; ghế che khuất vẫn được gợi ý | Ghế ở 4 trạng thái này; tier thuộc sales phase chưa mở; 1 ghế `AVAILABLE` bị che khuất tầm nhìn | API-REC-004 | Không phương án nào chứa ghế ở 4 trạng thái hoặc tier chưa mở; ghế che khuất có thể xuất hiện kèm cảnh báo | BR-REC-002, AC-REC-006 | Chưa chạy |
| TC-REC-012 | Business rule | Ràng buộc tiếp cận cứng | `accessibilityNeeds=[WHEELCHAIR]`, có 2 chỗ xe lăn; rồi hết chỗ | API-REC-004 | Chỉ phương án chứa chỗ xe lăn (+ ghế đi kèm); hết chỗ → rỗng, relaxHints không có `INCREASE_BUDGET` | BR-REC-005, EC-REC-009, AC-REC-007 | Chưa chạy |
| TC-REC-013 | Business rule | Ngân sách cứng | `budgetMaxPerSeatVnd = 800.000` | API-REC-004 | Không ghế nào giá > 800.000 | BR-REC-005, AC-REC-007 | Chưa chạy |
| TC-REC-014 | Business rule | Liền nhau vs tách hàng | Hàng chỉ còn cụm ≤ 3, quantity 6 | `allowSplitRows` false rồi true | false: rỗng + `ALLOW_SPLIT_ROWS`; true: phương án 2 hàng kề, c_adjacency < 1 | BR-REC-005, EC-REC-013 | Chưa chạy |
| TC-REC-015 | Boundary | Số lượng | quantity 0, 1, 6, 7 | API-REC-004 | 0 và 7 → 422 `REC_INVALID_QUANTITY`; 1, 6 → 201 | BR-REC-003 | Chưa chạy |
| TC-REC-016 | Business rule | Tie-break tất định | Hàng đối xứng tạo 2 phương án điểm bằng nhau | Gọi 100 lần | Thứ tự giống hệt mọi lần theo quy tắc BR-REC-010 | BR-REC-010, EC-REC-008, AC-REC-008 | Chưa chạy |
| TC-REC-017 | Positive | Top-K sắp xếp | K = 5, ≥ 100 ứng viên | API-REC-004 | 5 phương án, score giảm dần, `rank` 1..5, khớp 5 phần tử đầu của API-REC-006 sau lọc đa dạng | BR-REC-010, AC-REC-009 | Chưa chạy |
| TC-REC-018 | Boundary | Giới hạn K | K = 10, 11; chỉ 3 ứng viên | API-REC-004 | 10 → OK; 11 → 422 `REC_INVALID_K`; 3 ứng viên → trả 3 | BR-REC-010, AC-REC-009 | Chưa chạy |
| TC-REC-019 | Business rule | Đa dạng | Hàng B có 10 phương án điểm cao nhất | API-REC-004 K = 5 | ≤ 2 phương án ở hàng B; không 2 phương án trùng > 50% ghế | BR-REC-011, AC-REC-009 | Chưa chạy |
| TC-REC-020 | Positive | Không có phương án | Sold out hoặc ràng buộc chặt | API-REC-004 | 200 `options: []`, `relaxHints` phù hợp | EC-REC-001, EC-REC-009, AC-REC-010 | Chưa chạy |
| TC-REC-021 | Business rule | Admission token | WRM bật; thiếu/hết hạn/khác performance | API-REC-004 | 403 `REC_ADMISSION_REQUIRED`; token hợp lệ → 201 | BR-REC-002, AC-REC-011 | Chưa chạy |
| TC-REC-022 | Property | Phân rã khớp điểm | 10.000 phương án + trọng số ngẫu nhiên | Tính breakdown | \|Σ contribution − score\| ≤ 1e-9 mọi trường hợp | BR-REC-007, AC-REC-012 | Chưa chạy |
| TC-REC-023 | Property | Làm tròn largest remainder | 10.000 phân rã ngẫu nhiên | Tính `points` | Σ points tiêu chí = points tổng = round(100·score) | BR-REC-007, EC-REC-015, AC-REC-013 | Chưa chạy |
| TC-REC-024 | Positive | Nội dung giải thích | Phương án hạng 2 có distance, adjacency cao nhất, price thấp | API-REC-007 | `strengths` nêu khoảng cách và liền nhau với số điểm khớp breakdown; `tradeOffs` nêu giá; `comparedToTop` có; có disclaimer | BR-REC-007, AC-REC-014 | Chưa chạy |
| TC-REC-025 | Business rule | Không lộ dữ liệu khách khác | Ghế kề phương án do khách khác giữ | Quét response API-REC-004/005/007/008 | Không chứa `userId` khác, `holdId`, `orderId`, số người đang xem, tên khách; văn bản Fragmentation chỉ nói về ghế | BR-REC-008, AC-REC-015 | Chưa chạy |
| TC-REC-026 | Business rule | Cùng hàm điểm với SSA, không tiêu chí ẩn | Bộ 1.000 phương án | So score REC với `ssa.score()` cùng `scoringVersion` | Bằng nhau tuyệt đối; thứ hạng chỉ phụ thuộc 6 tiêu chí | BR-REC-006, BR-REC-021, AC-REC-012 | Chưa chạy |
| TC-REC-027 | Positive | So sánh 3 phương án | Phiên có ≥ 3 option | API-REC-008 | Ma trận 6 × 3, diffs, summary; tổng điểm khớp từng option | BR-REC-020, AC-REC-016 | Chưa chạy |
| TC-REC-028 | Negative | So sánh sai | 1 option; 5 option; option của phiên khác; trùng id | API-REC-008 | 422 `REC_COMPARE_INVALID` | BR-REC-020, AC-REC-017 | Chưa chạy |
| TC-REC-029 | Integration | Cập nhật khi ghế bị giữ | Phiên Top-5; khách khác giữ 1 ghế của option #2 | BKG phát `seat.status_changed` | Client nhận `recommendation.updated` với `removedOptionIds=[#2]` và option thay thế trong ≤ 1 s (debounce 500 ms + xử lý) | BR-REC-013, AC-REC-018 | Chưa chạy |
| TC-REC-030 | Property | Tăng dần = toàn bộ | 1.000 thay đổi trạng thái ngẫu nhiên | Sau mỗi lô so Top-K tăng dần với tính lại toàn bộ | Giống hệt (cả thứ tự) | BR-REC-013, AC-REC-019 | Chưa chạy |
| TC-REC-031 | Business rule | Debounce | 200 sự kiện trong 400 ms ảnh hưởng 1 phiên | Đo WS | ≤ 1 `recommendation.updated` cho lô; `resultVersion` tăng 1 | BR-REC-013, EC-REC-003, AC-REC-018 | Chưa chạy |
| TC-REC-032 | Integration | Chọn phương án đã mất | Option bị giữ trước khi khách bấm | API-REC-009 → BKG hold | BKG 409 `BKG_SEAT_UNAVAILABLE`; API-REC-005 trả phương án thay thế; không ghế nào bị giữ hai lần | BR-REC-001, EC-REC-002, AC-REC-020 | Chưa chạy |
| TC-REC-033 | Integration | Giá đổi | Phiên ACTIVE | Phát `pricing.price.changed` | `totalPriceVnd`, c_price cập nhật ở lần cập nhật kế; disclaimer hiển thị | BR-REC-009, EC-REC-006 | Chưa chạy |
| TC-REC-034 | Business rule | Phiên hết hạn | Phiên không hoạt động 900 s | API-REC-005/007 | 410 `REC_RECOMMENDATION_EXPIRED`; log `EXPIRED` | BR-REC-022 | Chưa chạy |
| TC-REC-035 | Business rule | Suất diễn rời ON_SALE | Phiên ACTIVE | Phát `catalog.performance.sales_paused` | WS `recommendation.closed`; API-REC-004 → 409 `REC_PERFORMANCE_NOT_ON_SALE` | BR-REC-022, EC-REC-010 | Chưa chạy |
| TC-REC-036 | Permission | Guest | Không đăng nhập | API-REC-004 với preset mặc định; với `weights`; PUT API-REC-002 | 201; 422 (weights); 401 | PERM-REC-002, PERM-REC-004, AC-REC-024 | Chưa chạy |
| TC-REC-037 | Permission | Phiên của người khác | Customer B dùng `recommendationId` của A | API-REC-005/007/008/009 | 404 `REC_NOT_FOUND` (không lộ tồn tại) | PERM-REC-004, PERM-REC-005 | Chưa chạy |
| TC-REC-038 | Permission | Analyst chỉ dữ liệu ẩn danh | Analyst org A | API-REC-014; nhóm 30 phiên | Không có `user_id`; chỉ `subject_ref` băm; nhóm < 50 → `suppressed` | BR-REC-015, AC-REC-023 | Chưa chạy |
| TC-REC-039 | Permission | Admin/Super Admin không sửa log, không đọc hồ sơ thô | Token Admin, Super Admin | Gọi endpoint ghi log (không tồn tại); UPDATE trực tiếp bằng DB role ứng dụng; đọc hồ sơ user | 404/405; DB từ chối UPDATE; 403 | BR-REC-023 | Chưa chạy |
| TC-REC-040 | Permission | Kill switch theo role | Organizer khi ON_SALE; Operator; Super Admin | API-REC-017 `DISABLED` | Organizer 403; Operator/Super Admin 200 + audit `REC_SETTING_CHANGED` có lý do | BR-REC-019, AC-REC-021 | Chưa chạy |
| TC-REC-041 | Business rule | Kill switch hoạt động | Có 100 phiên ACTIVE | Đặt `DISABLED` | Phiên `CLOSED`; API-REC-004 → 503 `REC_DISABLED`; giữ ghế thủ công qua BKG vẫn 201 | BR-REC-019, EC-REC-017, AC-REC-021 | Chưa chạy |
| TC-REC-042 | Business rule | Rate limit | Customer 31 request/phút; Guest 11/phút/IP | API-REC-004 | Request vượt → 429 `REC_RATE_LIMITED` + `Retry-After` | BR-REC-018 | Chưa chạy |
| TC-REC-043 | Concurrency | Nhiều phiên + bão cập nhật | 1.000 phiên cùng performance 10.000 ghế; 100 thay đổi/giây trong 5 phút | k6 + consumer | Không phiên nào hiển thị option chứa ghế không AVAILABLE quá 1 s; không mất cập nhật; ghi p95 độ trễ cập nhật | BR-REC-013, EC-REC-003 | Chưa chạy |
| TC-REC-044 | Concurrency | Hai khách cùng chọn option hạng 1 | 2 phiên có cùng option #1 | Cả hai giữ ghế đồng thời | Đúng 1 hold thành công (INV-001); người còn lại nhận phương án thay thế | BR-REC-001, EC-REC-002, AC-REC-020 | Chưa chạy |
| TC-REC-045 | Recovery | Mất cache phiên | Phiên ACTIVE | Restart instance, gọi API-REC-005 | 200 với cờ `rebuilt`, kết quả tính lại từ log `COMPUTED` | EC-REC-012 | Chưa chạy |
| TC-REC-046 | Recovery | WS ngắt | Client offline 10 s, có 3 thay đổi | Reconnect, API-REC-005 `sinceVersion` | Trạng thái khớp tính lại toàn bộ | EC-REC-004 | Chưa chạy |
| TC-REC-047 | Recovery | FRG không sẵn sàng | Mock FRG timeout | API-REC-004 + API-REC-007 | `fragmentationNeutral=true`; giải thích có câu "chưa đánh giá được"; không lỗi 5xx | BR-REC-006, EC-REC-005 | Chưa chạy |
| TC-REC-048 | Performance | Latency Top-K | Dataset R3/R4 ([benchmark-plan.md](benchmark-plan.md)) | Đo theo benchmark plan | Ghi p50/p95/p99 + cấu hình máy; so mục tiêu p95 ≤ 300 ms (mục tiêu nghiên cứu) | BR-REC-012 | Chưa chạy |
| TC-REC-049 | Performance | Latency cập nhật tăng dần | R4, 1.000 phiên | Đo thời gian từ sự kiện tới WS | Ghi p50/p95/p99 | BR-REC-013 | Chưa chạy |
| TC-REC-050 | Business rule | Suy giảm khi vượt ngân sách | `rec.compute_budget_ms = 1` | API-REC-004 | `degraded=true`, phương án hợp lệ, breakdown vẫn khớp điểm; log `DEGRADED` | BR-REC-012, EC-REC-014, AC-REC-022 | Chưa chạy |
| TC-REC-051 | Business rule | Retention log | Log 91 ngày tuổi | Chạy job retention | Partition quá hạn bị xóa; API-REC-018 không trả bản ghi > 90 ngày | BR-REC-015 | Chưa chạy |
| TC-REC-052 | Negative | Performance không mở bán | Performance `SCHEDULED`, `SALES_PAUSED`, `SALES_CLOSED`, `IN_PROGRESS`, `POSTPONED` | API-REC-004 | 409 `REC_PERFORMANCE_NOT_ON_SALE` | BR-REC-002 | Chưa chạy |
| TC-REC-053 | Positive | Giải thích theo tiêu chí — dữ liệu minh họa đặc tả v2 | Fixture: q = 4, `budgetTotalVnd` 5.000.000, B12–B15 (4.600.000đ, 18 m, 8°, `orphanDelta` 0, 94/100), A12–A15 (5.200.000đ, 13 m) — số liệu minh họa | API-REC-007 cho B12–B15 | `points` 94; `criteriaExplanations` đủ 6 tiêu chí với số 4, 4.600.000, 400.000, 18, 8, 0 ghế lẻ; `alternativeNote` nêu A12–A15, 5m, 600.000đ, vượt 200.000đ | FEAT-REC-006, BR-REC-025, BR-REC-027, AC-REC-025 | Chưa chạy |
| TC-REC-054 | Property | Số trong câu giải thích thuộc dữ liệu | 10.000 phương án + trọng số + metrics ngẫu nhiên | Sinh giải thích, trích mọi số trong văn bản | Mọi số ∈ breakdown ∪ metrics ∪ {chênh lệch tính từ chúng}; không số nào tự sinh | BR-REC-025, AC-REC-025 | Chưa chạy |
| TC-REC-055 | Business rule | Ngân sách tổng và mỗi ghế | (a) chỉ per-seat 1.200.000, q = 4; (b) chỉ total 5.000.000; (c) cả hai; (d) không có | API-REC-004 + 007 | (a) `basis = PER_SEAT`, ngân sách 4.800.000; (b) `TOTAL`; (c) lọc theo cả hai, `basis = TOTAL`; (d) `budgetFit = null`; mọi option có `differenceVnd ≥ 0` | BR-REC-026, AC-REC-026 | Chưa chạy |
| TC-REC-056 | Business rule | Cảnh báo ghế che khuất | Option có 1 ghế bị che khuất tầm nhìn (thuộc tính sơ đồ MOD-03) | API-REC-007, 008 | Có cảnh báo trong `criteriaExplanations` và cột so sánh; ghế không bị loại | BR-REC-002, BR-REC-025, AC-REC-027 | Chưa chạy |
| TC-REC-057 | Business rule | Phương án đối chiếu vượt ngân sách | Phương án gần hơn vượt ngân sách 300.000đ; lần 2 vượt 700.000đ | API-REC-004 + 007 | Lần 1: chỉ có trong `alternativeNote` kèm "vượt ngân sách 300.000đ", không có trong options; lần 2: không có note | BR-REC-027, AC-REC-028 | Chưa chạy |
| TC-REC-058 | Business rule | Lý do không có phương án | 4 fixture: tier hết ghế; cụm lớn nhất 3 với q = 4; hết chỗ xe lăn; rẻ nhất 5.400.000 với ngân sách 5.000.000 | API-REC-004 | `noResult.reasons[0].code` lần lượt `TIER_UNAVAILABLE`, `NO_CONTIGUOUS_BLOCK` (`largestBlockSize` 3), `ACCESSIBILITY_UNAVAILABLE` (không `INCREASE_BUDGET`), `OVER_BUDGET` (`overBudgetVnd` 400.000); log có `reason_codes` | FEAT-REC-009, BR-REC-028, AC-REC-029 | Chưa chạy |
| TC-REC-059 | Business rule | Lý do không lộ khách khác | Mọi ghế phù hợp đang `HELD`/`PAYMENT_PENDING` | API-REC-004, quét response | `NO_AVAILABLE_SEATS`; không chứa `holdId`, `userId`, số người, từ "đang giữ" | BR-REC-008, BR-REC-028, EC-REC-025, AC-REC-030 | Chưa chạy |
| TC-REC-060 | Positive | So sánh có khoảng cách và ưu/nhược điểm | Phiên ≥ 3 option khác khoảng cách | API-REC-008 | `metrics[].distanceMeters` khớp SSA; mỗi option có `pros`, `cons`; câu không mâu thuẫn ma trận | FEAT-REC-007, BR-REC-025, AC-REC-031 | Chưa chạy |
| TC-REC-061 | Positive | Tính lại với trọng số mới | Phiên Top-5, ghim #2, #4 | API-REC-019 trọng số dồn price | 200; `resultVersion + 1`; `rankChanges` đúng; #2, #4 có trong `pinnedOptions`; log `RESCORED` | FEAT-REC-010, BR-REC-029, AC-REC-032 | Chưa chạy |
| TC-REC-062 | Permission | Guest tính lại | Phiên Guest | API-REC-019 với `weights`; với `presetId` khác | 422 `REC_INVALID_WEIGHTS`; 200 với `presetVersion` mới | PERM-REC-004, BR-REC-029, AC-REC-033 | Chưa chạy |
| TC-REC-063 | Property | Tính lại = tính mới | 1.000 vector trọng số ngẫu nhiên trên cùng tồn kho | So API-REC-019 với API-REC-004 mới | Top-K và điểm giống hệt (trừ phương án ghim) | BR-REC-029, AC-REC-032 | Chưa chạy |
| TC-REC-064 | Positive | What-if tăng ngân sách | (a) có phương án 90/100 đắt hơn 450.000đ so với hạng 1 82/100; (b) không có | API-REC-020 `INCREASE_BUDGET` 1 bước | (a) kết quả +8 điểm, +450.000đ, `origin = WHAT_IF`; (b) `available=false` + câu giải thích; ràng buộc phiên không đổi | BR-REC-030, BR-REC-031, EC-REC-018, AC-REC-034 | Chưa chạy |
| TC-REC-065 | Positive | What-if ngồi xa hơn | Hạng 1 cách 18 m | API-REC-020 `ACCEPT_FARTHER` | Mỗi dải trả phương án rẻ nhất có khoảng cách trong dải, tiết kiệm > 0; dải không tiết kiệm bị ẩn | BR-REC-031, AC-REC-035 | Chưa chạy |
| TC-REC-066 | Positive | What-if tách hai nhóm | q = 6, không còn 6 ghế liền nhau; `groupSizes` mặc định rồi [4, 2] | API-REC-020 `SPLIT_TWO_GROUPS` | Hai khối liền nhau đúng kích thước, cùng section, có khoảng cách giữa hai khối | BR-REC-031, EC-REC-021, AC-REC-036 | Chưa chạy |
| TC-REC-067 | Business rule | What-if suất diễn khác | 7 suất: 6 `ON_SALE`, 1 `SALES_CLOSED`; WRM bật | API-REC-020 `OTHER_PERFORMANCE` | ≤ 5 suất `ON_SALE`; không `seatIds`/`optionId`; suất không tính kịp → `NOT_EVALUATED`; không cấp admission | BR-REC-032, EC-REC-019, AC-REC-037 | Chưa chạy |
| TC-REC-068 | Integration | Chọn phương án What-if | Phương án `origin = WHAT_IF` cùng suất | API-REC-009 → BKG tạo hold | Đi qua BKG với `Idempotency-Key`; hold thành công hoặc 409 `BKG_SEAT_UNAVAILABLE`; không ghế nào bán trùng | BR-REC-001, BR-REC-030 | Chưa chạy |
| TC-REC-069 | Negative | Tham số What-if sai | `budgetSteps` 4; `groupSizes` [3, 2] với q = 6; `performanceIds` của sự kiện khác; q = 1 với `SPLIT_TWO_GROUPS` | API-REC-020 | 422 `REC_WHATIF_INVALID` với field lỗi | BR-REC-031, AC-REC-036 | Chưa chạy |
| TC-REC-070 | Permission | Nhật ký giải thích | Analyst org A, Organizer org B, Customer; sự kiện org A có 80 rồi 30 phiên | API-REC-021 | Analyst: chỉ `subject_ref`, không chi tiết tiếp cận; 30 phiên → `suppressed`; Organizer B → 404; Customer → 403; audit mỗi truy vấn | PERM-REC-014, BR-REC-033, AC-REC-038 | Chưa chạy |
| TC-REC-071 | Recovery | Đại lượng không áp dụng | Sơ đồ sân khấu 360° (SSA trả `degradedCriteria` gồm viewingAngle) | API-REC-007 | Dòng góc nhìn "Không áp dụng"; không có số độ; không lỗi 5xx | BR-REC-025, EC-REC-023, AC-REC-027 | Chưa chạy |
| TC-REC-072 | Business rule | Rate limit tính cả tính lại và What-if | Customer: 20 API-REC-004 + 5 API-REC-019 + 1 What-if `OTHER_PERFORMANCE` 5 suất trong 1 phút | Gọi tuần tự | Request vượt 30 đơn vị → 429 `REC_RATE_LIMITED` | BR-REC-018 | Chưa chạy |

## Độ phủ

| Loại | TC |
|---|---|
| Positive | 001, 003, 005, 010, 017, 020, 024, 027, 053, 060, 061, 064, 065, 066 |
| Negative | 002, 028, 052, 069 |
| Boundary | 006, 007, 015, 018 |
| Permission | 036, 037, 038, 039, 040, 062, 070 |
| Business rule | 004, 008, 009, 011, 012, 013, 014, 016, 019, 021, 025, 026, 031, 034, 035, 041, 042, 050, 051, 055, 056, 057, 058, 059, 067, 072 |
| Integration | 029, 032, 033, 068 |
| Concurrency | 043, 044 |
| Recovery | 045, 046, 047, 071 |
| Performance | 048, 049 |
| Property | 022, 023, 030, 054, 063 |

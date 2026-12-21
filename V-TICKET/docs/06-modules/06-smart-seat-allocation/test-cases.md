# Test Cases — MOD-06 SSA

> **Dự kiến, chưa thực thi.** Cột "Kết quả" chỉ được điền khi đã chạy và có bằng chứng. Chiến lược: [test-strategy.md](../../14-testing/test-strategy.md).
> Công cụ: Jest (unit thư viện, property-based với fast-check — đề xuất), Jest + Testcontainers PostgreSQL (integration), Playwright (E2E), k6 (performance).
> Fixture chuẩn: **F1** = section A, 3 hàng × 12 ghế, lối đi giữa ghế 6|7, sân khấu phía trước tâm (0, 0), hạng VIP (hàng 1) 1.500.000 đ, Standard (hàng 2–3) 800.000 đ; **F2** = 50.000 ghế sinh bởi MOD-13 (mục tiêu nghiên cứu); `order.max_tickets` = 6 trừ khi ghi khác.

| TC | Loại | Tiêu đề | Precondition / Data | Steps | Expected | Liên kết | Kết quả |
|---|---|---|---|---|---|---|---|
| TC-SSA-001 | Positive | Gợi ý cơ bản | F1 trống, ON_SALE | POST API-SSA-001 k=2 | 200, 3 phương án, mỗi phương án 2 ghế liền, sắp giảm theo score | AC-SSA-004, AC-SSA-020 | ⬜ Planned |
| TC-SSA-002 | Positive | Lọc ngân sách | F1, B=2.000.000 | k=2 | Chỉ Standard (1.600.000); không phương án VIP | AC-SSA-001, BR-SSA-002 | ⬜ Planned |
| TC-SSA-003 | Negative | Ngân sách âm | — | B=−1 | 422 `SSA_INVALID_BUDGET` | AC-SSA-002 | ⬜ Planned |
| TC-SSA-004 | Boundary | Ngân sách bằng đúng giá khối rẻ nhất | F1, B=1.600.000, k=2 | Gọi | Có phương án tổng = 1.600.000 | AC-SSA-001 | ⬜ Planned |
| TC-SSA-005 | Boundary | Ngân sách thiếu 1 đồng | F1, B=1.599.999, k=2 | Gọi | `NO_RESULT`, `minBudgetVnd`=1.600.000 | AC-SSA-003, EC-SSA-004, EC-SSA-001 | ⬜ Planned |
| TC-SSA-006 | Boundary | k = 1 | F1 | k=1 | Mỗi phương án 1 ghế | AC-SSA-004, BR-SSA-001 | ⬜ Planned |
| TC-SSA-007 | Boundary | k = max | F1 | k=6 | Phương án 6 ghế liền, không vượt lối đi | AC-SSA-004, BR-SSA-001 | ⬜ Planned |
| TC-SSA-008 | Negative | k = max + 1 | — | k=7 | 422 `SSA_INVALID_QUANTITY`, `maxTickets=6` | AC-SSA-005, EC-SSA-005 | ⬜ Planned |
| TC-SSA-009 | Negative | k = 0 | — | k=0 | 422 `SSA_INVALID_QUANTITY` | AC-SSA-005 | ⬜ Planned |
| TC-SSA-010 | Business rule | Giới hạn sự kiện = 4 | `order.max_tickets`=4 | k=5 | 422, `maxTickets=4` | AC-SSA-005, BR-SSA-001, EC-SSA-005 | ⬜ Planned |
| TC-SSA-011 | Positive | Hồ sơ đổi xếp hạng | F1 | So sánh top-1 với FRONT và BUDGET, k=2 | Deprecated (ADR-014) → TC-SSA-074, 075 | AC-SSA-006 | ⬜ Planned |
| TC-SSA-012 | Negative | Hồ sơ không tồn tại/bị tắt | Policy tắt `AISLE` | `preferenceProfile=AISLE` | Deprecated (ADR-014) → TC-SSA-079 | AC-SSA-007 | ⬜ Planned |
| TC-SSA-013 | Positive | Ghế tiếp cận | F1 + ghế A-3-1 `seat_type=WHEELCHAIR` | k=2, a=1 | Mọi phương án chứa A-3-1 | AC-SSA-008, BR-SSA-005 | ⬜ Planned |
| TC-SSA-014 | Negative | a > k | — | k=2, a=3 | 422 `SSA_ACCESSIBILITY_EXCEEDS_QUANTITY` | AC-SSA-009 | ⬜ Planned |
| TC-SSA-015 | Boundary | Hết ghế tiếp cận | A-3-1 HELD | k=2, a=1 | `NO_RESULT`, `accessibleSeatsRemaining=0`, không nới ràng buộc | AC-SSA-008, EC-SSA-006 | ⬜ Planned |
| TC-SSA-016 | Business rule | Không vượt lối đi | F1, chỉ ghế 4–9 hàng 2 AVAILABLE | k=4 | Không phương án chứa cả 6 và 7; kết quả `NO_RESULT` | AC-SSA-010, BR-SSA-006, EC-SSA-007 | ⬜ Planned |
| TC-SSA-017 | Business rule | Chỉ ghế AVAILABLE | F1, ngẫu nhiên 30% ghế ở 7 trạng thái khác `AVAILABLE` | 100 request ngẫu nhiên | Không phương án nào chứa ghế khác AVAILABLE trong snapshot | AC-SSA-011, BR-SSA-007, EC-SSA-008 | ⬜ Planned |
| TC-SSA-018 | Positive (unit) | Thứ tự khoảng cách | Ghế tại (0,5), (0,10), (0,20) | `buildStaticScores` | s_dist giảm dần, ghế gần nhất = 1, xa nhất = 0 | AC-SSA-012, BR-SSA-022 | ⬜ Planned |
| TC-SSA-019 | Boundary (unit) | Mọi ghế cách đều | Ghế trên cung tròn bán kính 10 | `buildStaticScores` | s_dist = 1 mọi ghế | AC-SSA-012 | ⬜ Planned |
| TC-SSA-020 | Negative | Thiếu tiêu điểm | Sơ đồ không có STAGE, policy không `focalPoint` | Gợi ý | `degradedCriteria=[distance, viewingAngle]`; trọng số còn lại tổng = 1 | AC-SSA-013, EC-SSA-009 | ⬜ Planned |
| TC-SSA-021 | Positive (unit) | Góc nhìn | θ = 0°, 60°, 90°, 120° | Tính s_angle | 1; 0.5; 0; 0 (sai số 1e-9) | AC-SSA-014 | ⬜ Planned |
| TC-SSA-022 | Positive (unit) | Breakdown cộng đúng | Khối bất kỳ | `scoreBlock` | \|Σ w·s − S\| ≤ 1e-6 | AC-SSA-015, BR-SSA-008 | ⬜ Planned |
| TC-SSA-023 | Business rule | Tất định + tie-break | F1 đối xứng | Gọi thư viện 100 lần cùng input, ε=0 | Output giống hệt; bằng điểm → ưu tiên giá thấp, section, hàng, ghế | AC-SSA-016, BR-SSA-013, EC-SSA-017 | ⬜ Planned |
| TC-SSA-024 | Property-based | S trong [0,1] | 10.000 bộ trọng số/khối ngẫu nhiên hợp lệ | `scoreBlock` | 0 ≤ S ≤ 1; mỗi s_i ∈ [0,1] | AC-SSA-015, BR-SSA-008 | ⬜ Planned |
| TC-SSA-025 | Integration | Cùng điểm giữa SSA và module gọi | Snapshot F1 | So `scoreBlock` qua API-SSA-002 với lời gọi trực tiếp (như MOD-15/18) | Điểm và breakdown bằng nhau | AC-SSA-017, BR-SSA-008 | ⬜ Planned |
| TC-SSA-026 | Positive (unit) | orphanDelta theo mẫu | Hàng `_ X _ _ _ X` (X = không khả dụng) | Tính Δ cho các khối k=2 | Khối giữ lại ghế đơn → Δ = +1; khối lấp ghế đơn → Δ ≤ 0 | AC-SSA-018, BR-SSA-011 | ⬜ Planned |
| TC-SSA-027 | Business rule | PENALIZE | Hai khối cùng static score, một khối Δ=+1 | Gợi ý | Khối Δ=0 xếp trên | AC-SSA-018, BR-SSA-011 | ⬜ Planned |
| TC-SSA-028 | Business rule | AVOID có dung sai | Khối tốt nhất Δ=+1, khối khác Δ=0 kém 0.03 (< 0.05). Biến thể toàn lượt quét: 20 khối S=0,90 Δ=1 và khối thứ 21 S=0,87 Δ=0, K=1, ε=0 | `orphanPolicy=AVOID` | Khối Δ=+1 bị loại; biến thể trả khối thứ 21 dù heap đầy | AC-SSA-019, BR-SSA-011 | ⬜ Planned |
| TC-SSA-029 | Business rule | ALLOW | Như TC-SSA-027 | `orphanPolicy=ALLOW` | s_frag = 1 cho mọi khối | AC-SSA-018, BR-SSA-011 | ⬜ Planned |
| TC-SSA-030 | Boundary | k=1 lấp ghế lẻ | Hàng `X _ X` | k=1 | Δ = −1, s_frag = 1 | AC-SSA-018, EC-SSA-018 | ⬜ Planned |
| TC-SSA-031 | Boundary | maxOptions | Policy maxOptions=5 | request maxOptions=5 rồi 6 | 5 phương án; 6 → 422 `SSA_INVALID_REQUEST` | AC-SSA-020, BR-SSA-012 | ⬜ Planned |
| TC-SSA-032 | Positive | Tách 2 hàng | Không có 4 ghế liền; hàng 2 ghế 3–4, hàng 3 ghế 3–4 trống | k=4, allowSplit=true | 1 phương án `isSplit=true`, s_adj=0.5 | AC-SSA-021, BR-SSA-006 | ⬜ Planned |
| TC-SSA-033 | Negative | Không cho tách | Như TC-SSA-032 | allowSplit=false | `NO_RESULT`, `allowSplitWouldHelp=true`, `maxContiguousAvailable=2` | AC-SSA-021, AC-SSA-003, EC-SSA-001, EC-SSA-013 | ⬜ Planned |
| TC-SSA-034 | Business rule | Không tách khi có khối liền | Có 4 ghế liền | allowSplit=true | Không phương án `isSplit` | AC-SSA-021, BR-SSA-006 | ⬜ Planned |
| TC-SSA-035 | Recovery | Hết thời gian | F2, `ssa_timeout_ms`=1 | Gợi ý k=6 | `status=PARTIAL`, `partial=true`, vẫn trả ≥ 0 phương án hợp lệ | AC-SSA-022, BR-SSA-014, EC-SSA-010 | ⬜ Planned |
| TC-SSA-036 | Business rule | Không ON_SALE | Performance SCHEDULED, rồi SALES_PAUSED | Gợi ý | 409 `SSA_PERFORMANCE_NOT_ON_SALE` | BR-SSA-015, EC-SSA-011 | ⬜ Planned |
| TC-SSA-037 | Business rule | Thiếu admission | Queue room ACTIVE | Gọi không token / token hết hạn | 403 `SSA_ADMISSION_REQUIRED` | BR-SSA-016 | ⬜ Planned |
| TC-SSA-038 | Business rule | Rate limit | — | 11 request trong 60 giây | Request 11 → 429 + `Retry-After` | BR-SSA-017 | ⬜ Planned |
| TC-SSA-039 | Integration | Gợi ý lỗi thời | Khách A nhận phương án; khách B giữ 1 ghế trong đó | A giữ phương án | MOD-04 trả `BKG_SEAT_UNAVAILABLE`; A gợi ý lại với `retryOfRequestId` → request cũ `STALE` | AC-SSA-023, BR-SSA-010, EC-SSA-002 | ⬜ Planned |
| TC-SSA-040 | Positive | So sánh 3 phương án | Request có 3 phương án | API-SSA-004 | 3 cột, delta so với cột cao nhất, `currentlyAvailable=true` | AC-SSA-024, BR-SSA-018 | ⬜ Planned |
| TC-SSA-041 | Integration | So sánh khi ghế đã mất | Một ghế của phương án 2 bị giữ | API-SSA-004 | Cột 2 `currentlyAvailable=false`, `unavailableSeatIds` đúng | AC-SSA-024, EC-SSA-002 | ⬜ Planned |
| TC-SSA-042 | Negative | So sánh request quá hạn lưu | Request 25 giờ trước | API-SSA-004 | 404 `SSA_REQUEST_NOT_FOUND` | AC-SSA-025, BR-SSA-018 | ⬜ Planned |
| TC-SSA-043 | Permission | Đọc request người khác | Request của user A | User B gọi API-SSA-003/004 | 404 (không lộ tồn tại) | AC-SSA-034 | ⬜ Planned |
| TC-SSA-044 | Permission | Organizer khác tổ chức | Event thuộc org X | Organizer org Y PUT policy | 404 `SSA_EVENT_NOT_FOUND` | AC-SSA-026 | ⬜ Planned |
| TC-SSA-045 | Positive | Cập nhật policy | Version 3 | PUT If-Match "3" hợp lệ | 200, version 4, audit có before/after, `allocation.policy.updated` trong outbox; request cũ giữ `policy_snapshot` | AC-SSA-026, BR-SSA-019, EC-SSA-012 | ⬜ Planned |
| TC-SSA-046 | Negative | Tổng trọng số sai | — | Σw = 0.9 | 422 `SSA_POLICY_INVALID_WEIGHTS` | AC-SSA-027, BR-SSA-019 | ⬜ Planned |
| TC-SSA-047 | Concurrency | Xung đột version | 2 Organizer cùng đọc version 3 | Cả hai PUT | Một 200, một 409 `SSA_VERSION_CONFLICT` | AC-SSA-026, BR-SSA-019 | ⬜ Planned |
| TC-SSA-048 | Business rule | Preview không side effect khách | — | API-SSA-011 | Chỉ log `SSA_PREVIEW`; không hold; không đổi chỉ số API-SSA-009 | AC-SSA-028, BR-SSA-010 | ⬜ Planned |
| TC-SSA-049 | Positive | Kế thừa mặc định nền tảng | Event không có policy; SA đổi mặc định | Gợi ý | `appliedWeights` = mặc định mới; API-SSA-005 `inherited=true` | AC-SSA-029 | ⬜ Planned |
| TC-SSA-050 | Positive | Tạm dừng / mở lại | ON_SALE | Operator PATCH enabled=false → gợi ý → PATCH enabled=true → gợi ý | 503 `SSA_SUGGESTION_SUSPENDED` rồi 200; hold thủ công vẫn 201 khi tạm dừng; 2 audit | AC-SSA-030, AC-SSA-031, BR-SSA-021 | ⬜ Planned |
| TC-SSA-051 | Concurrency | Đồng thời không ghi tồn kho | F1; 1.000 request gợi ý song song + 200 khách giữ cùng top-1 | Chạy đồng thời | Không có UPDATE nào tới `performance_seats` từ SSA (kiểm tra log DB); MOD-04 chỉ cho đúng 1 hold mỗi ghế (INV-001) | AC-SSA-023, BR-SSA-007, BR-SSA-010, EC-SSA-003 | ⬜ Planned |
| TC-SSA-052 | Recovery | DB chậm / snapshot quá tuổi | Testcontainers + độ trễ 800 ms (toxiproxy) | Gợi ý | 503 `SSA_SNAPSHOT_UNAVAILABLE`, không ghi log; khi hết trễ → 200; chỉ 1 lần reload/performance (single-flight) | EC-SSA-016 | ⬜ Planned |
| TC-SSA-053 | Performance | Latency 50.000 ghế | F2, occupancy 0/50/80/95% | k6/benchmark theo [benchmark-plan.md](benchmark-plan.md) | Ghi p50/p95/p99 so với mục tiêu đề xuất (p95 ≤ 50 ms phần tính); **chưa có số đo** | AC-SSA-020, EC-SSA-010 | ⬜ Planned |
| TC-SSA-054 | Performance | Đa dạng hóa giảm herding | F2; 1.000 user ảo cùng tham số | Gợi ý | Đo phân bố top-1 (số khối khác nhau) với ε=0 và ε=0.02 | BR-SSA-025, EC-SSA-003 | ⬜ Planned |
| TC-SSA-055 | Permission | Pseudonym cho Analyst | Có log | Analyst gọi API-SSA-008 | Không có `userId` thật/email; pseudonym ổn định trong quý | AC-SSA-032, BR-SSA-020 | ⬜ Planned |
| TC-SSA-056 | Positive | Tính chỉ số | Seed 10 request: 6 HELD, 2 STALE, 2 ABANDONED | API-SSA-009 | acceptanceRate = 0.6, staleRate = 0.2 | AC-SSA-033 | ⬜ Planned |
| TC-SSA-057 | Negative | Chấm điểm ghế của performance khác | — | API-SSA-002 với seatId ngoài performance | 422 `SSA_INVALID_SEAT_SELECTION` | AC-SSA-015 | ⬜ Planned |
| TC-SSA-058 | Positive | Chấm điểm lựa chọn thủ công | F1 | API-SSA-002 với 2 ghế không liền | `isContiguous=false`, s_adj=0, có `evaluationId` dùng được trong so sánh | AC-SSA-015, AC-SSA-024 | ⬜ Planned |
| TC-SSA-059 | Integration | Giá đổi sau gợi ý | Gợi ý với giá 800.000; đổi giá cơ sở thành 900.000 | Giữ + tạo đơn | Đơn dùng giá mới (INV-010); UI hiển thị chênh lệch | BR-SSA-003, EC-SSA-014 | ⬜ Planned |
| TC-SSA-060 | Business rule | Lọc hạng vé | `tierIds`=[VIP, hạng không thuộc performance] | Gợi ý | Chỉ ghế VIP; `ignoredTierIds` chứa hạng lạ; chỉ hạng lạ → 422 `SSA_INVALID_TIER` | BR-SSA-004 | ⬜ Planned |
| TC-SSA-061 | Business rule | Cảnh báo hold đang có | Khách có hold ACTIVE | Gợi ý | `activeHoldWarning.holdId` đúng | BR-SSA-024, EC-SSA-015 | ⬜ Planned |
| TC-SSA-062 | Boundary | Dạng tách lệch cột | Hàng 2 ghế 1–2, hàng 3 ghế 4–5 (lệch 3) | k=4, allowSplit | Không chấp nhận (lệch > 2); lệch 2 → chấp nhận | BR-SSA-006 | ⬜ Planned |
| TC-SSA-063 | Permission | Không tắt được ràng buộc cứng | — | Organizer và Super Admin PUT policy có `ignoreBudget: true` | 422 `SSA_INVALID_REQUEST` cho cả hai | BR-SSA-009 | ⬜ Planned |
| TC-SSA-064 | Integration | Cache theo seat map version | Performance PA dùng v1; publish v2 cho PB | Gợi ý PA và PB | PA dùng static score v1; PB dùng v2 | BR-SSA-022 | ⬜ Planned |
| TC-SSA-065 | Negative | Đa nhóm trong một request | — | Body có `groups: [...]` | 422 `SSA_INVALID_REQUEST` | BR-SSA-023 | ⬜ Planned |
| TC-SSA-066 | Positive | Ngân sách mỗi vé | F1, `perTicketBudgetVnd`=1.000.000, k=2 | Gợi ý | Chỉ ghế Standard (800.000); không ghế VIP dù tổng < `budgetVnd` | AC-SSA-035, BR-SSA-026, EC-SSA-019 | ⬜ Planned |
| TC-SSA-067 | Negative | Ngân sách mỗi vé sai | — | `perTicketBudgetVnd` = −1 / 1.5 / 10^11 | 422 `SSA_INVALID_BUDGET` | AC-SSA-035 | ⬜ Planned |
| TC-SSA-068 | Business rule | Lọc khu vực | F1 + section B; `sectionIds`=[B, khu lạ] | Gợi ý | Chỉ ghế khu B; `ignoredSectionIds`=[khu lạ]; khu B hết khối → `alternativeSectionIds` chứa A | AC-SSA-036, BR-SSA-027, EC-SSA-020 | ⬜ Planned |
| TC-SSA-069 | Negative | Mọi khu không hợp lệ | — | `sectionIds`=[khu lạ] | 422 `SSA_INVALID_SECTION` | AC-SSA-036 | ⬜ Planned |
| TC-SSA-070 | Business rule | Khoảng cách tối đa | F1, hàng cách sân khấu 5/6/7 m | `maxStageDistanceM`=6 | Không phương án nào chứa ghế hàng 3 (7 m) | AC-SSA-037, BR-SSA-028 | ⬜ Planned |
| TC-SSA-071 | Boundary | Khoảng cách khi thiếu tiêu điểm | Sơ đồ không có STAGE | `maxStageDistanceM`=6 | 200, `ignoredFilters`=[`maxStageDistanceM`], `degradedCriteria` có `distance` | AC-SSA-037, EC-SSA-009 | ⬜ Planned |
| TC-SSA-072 | Positive (unit) | Cờ ưu tiên đổi trọng số | Policy mặc định | `resolveWeights(BALANCED, {preferCenter, preferAisle})` | angle = 0.35/1.30, acc = 0.20/1.30 (sai số 1e-9); Σ = 1 | AC-SSA-038, BR-SSA-029 | ⬜ Planned |
| TC-SSA-073 | Business rule | `preferTogether=false` | F1 có khối liền điểm thấp và khối tách 2 hàng điểm cao hơn | `allowSplit=true`, `preferTogether` true rồi false | true: chỉ khối liền; false: khối tách xếp trên | AC-SSA-038, BR-SSA-029, BR-SSA-006 | ⬜ Planned |
| TC-SSA-074 | Business rule | `CHEAPEST` xếp theo giá | F1 | k=2, `CHEAPEST` | Phương án sắp theo tổng giá tăng dần; bằng giá thì S giảm dần | AC-SSA-039, BR-SSA-030 | ⬜ Planned |
| TC-SSA-075 | Business rule | `CLOSEST_TO_STAGE` | F1 | k=2 | Phương án sắp theo khoảng cách trung bình tăng dần; `appliedWeights` khớp bảng chế độ | AC-SSA-039, BR-SSA-030 | ⬜ Planned |
| TC-SSA-076 | Business rule | `BEST_VIEW` loại ghế tầm nhìn hạn chế | F1, ghế A-1-6 tầm nhìn hạn chế | `BEST_VIEW` rồi `BALANCED`, k=2 | `BEST_VIEW`: không phương án nào chứa A-1-6; `BALANCED`: có thể chứa, kèm `VIEW_RESTRICTED_SEAT`; mọi khối tốt đều dính ghế hạn chế → `NO_RESULT` | AC-SSA-040, EC-SSA-024 | ⬜ Planned |
| TC-SSA-077 | Negative | Điều kiện `FAMILY` | — | `FAMILY` k=1; `FAMILY` k=4 `allowSplit=true` | k=1 → 422 `SSA_MODE_CONSTRAINT_VIOLATION`; k=4 → không phương án tách, `modeConstraints` có `NO_SPLIT` | AC-SSA-041, BR-SSA-030 | ⬜ Planned |
| TC-SSA-078 | Negative | Điều kiện `GROUP`, `ACCESSIBILITY` | Sơ đồ không có ghế `WHEELCHAIR`/`EASY_ACCESS` | `GROUP` k=3; `ACCESSIBILITY` a=0; `ACCESSIBILITY` a=1 | Hai trường hợp đầu 422 `SSA_MODE_CONSTRAINT_VIOLATION`; a=1 → `NO_RESULT`, `accessibleSeatsRemaining=0` | AC-SSA-041, EC-SSA-022 | ⬜ Planned |
| TC-SSA-079 | Negative | Chế độ bị tắt | Policy tắt `GROUP` | API-SSA-010; gợi ý `GROUP` | API-SSA-010 không có `GROUP`; 422 `SSA_INVALID_MODE` | AC-SSA-042 | ⬜ Planned |
| TC-SSA-080 | Negative | `enabledModes` thiếu chế độ bắt buộc | — | PUT policy `enabledModes`=[`CHEAPEST`] | 422 `SSA_INVALID_REQUEST`; policy không đổi | AC-SSA-042, BR-SSA-030 | ⬜ Planned |
| TC-SSA-081 | Positive | Tách cùng hàng qua lối đi | F1, hàng 2 chỉ còn ghế 5, 6 \| 7, 8 (lối đi giữa 6 và 7) | k=4, `allowSplit=true` | 1 phương án `SAME_ROW_AISLE` gồm 5–6 và 7–8, s_adj = 0.5 | AC-SSA-043, BR-SSA-031 | ⬜ Planned |
| TC-SSA-082 | Business rule | `MULTI_ROW` chỉ với `GROUP` | 3 hàng liền kề mỗi hàng còn 2 ghế thẳng cột | k=6, `allowSplit=true`, `GROUP` rồi `BALANCED` | `GROUP`: `MULTI_ROW`, s_adj = 0.25; `BALANCED`: `NO_RESULT` | AC-SSA-044, BR-SSA-031 | ⬜ Planned |
| TC-SSA-083 | Integration | Tương thích thư viện cho MOD-15 | Snapshot F1, bộ request cố định | `findCandidateBlocks` không truyền `splitShapes`, a = 0 | Chỉ khối liền/`TWO_ROWS`; điểm bằng kết quả `scoringVersion` 1 trên cùng input | AC-SSA-044 | ⬜ Planned |
| TC-SSA-084 | Positive | Phương án thay thế | Request có 3 phương án | API-SSA-012 | Không ghế trùng 3 phương án cũ; mỗi loại ≤ 1 lần; `CHEAPER` rẻ hơn hạng 1 gốc; request gốc giữ trạng thái; hết ứng viên → `NO_RESULT` | AC-SSA-045, BR-SSA-033, EC-SSA-023 | ⬜ Planned |
| TC-SSA-085 | Boundary | Độ sâu chuỗi thay thế | Chuỗi đã 3 cấp | API-SSA-012 lần 4 | 409 `SSA_ALTERNATIVE_LIMIT_REACHED` | AC-SSA-046, EC-SSA-026 | ⬜ Planned |
| TC-SSA-086 | Permission | Thay thế trên request người khác | Request của user A | User B gọi API-SSA-012 | 404 `SSA_REQUEST_NOT_FOUND` | AC-SSA-046 | ⬜ Planned |
| TC-SSA-087 | Integration | Kiểm tra lại đọc DB trực tiếp | Cache snapshot còn hạn ghi một ghế `HELD`; DB đã nhả về `AVAILABLE` | API-SSA-013 | `ALL_AVAILABLE` (theo DB, không theo cache); `recheck_count` = 1 | AC-SSA-047, BR-SSA-034 | ⬜ Planned |
| TC-SSA-088 | Business rule | 7 trạng thái không đạt | Tham số hóa: một ghế của phương án lần lượt ở `HELD`, `PAYMENT_PENDING`, `SOLD`, `BLOCKED`, `MAINTENANCE`, `RESERVED`, `RECOVERY_HOLD` | API-SSA-013 | Cả 7 lần: `SOME_UNAVAILABLE`, `unavailableSeatIds` = [ghế đó] | AC-SSA-048, BR-SSA-034, EC-SSA-021 | ⬜ Planned |
| TC-SSA-089 | Permission | Không lộ trạng thái, có thay thế | Ghế chuyển `RESERVED` | API-SSA-013 | Response không có trường trạng thái ghế; `replacement` không chứa ghế đó; request cũ `STALE`, request thay thế có `alternative_of_request_id` | AC-SSA-048, BR-SSA-034 | ⬜ Planned |
| TC-SSA-090 | Concurrency | Kiểm tra đạt nhưng hold thua | Khách A `ALL_AVAILABLE`; khách B giữ ghế trước khi A gọi hold | A gọi hold MOD-04 | `BKG_SEAT_UNAVAILABLE`; chỉ 1 hold mỗi ghế (INV-001); A gợi ý lại 1 lần (WF-SSA-003) | AC-SSA-049, BR-SSA-010 | ⬜ Planned |
| TC-SSA-091 | Business rule | Rate limit kiểm tra lại | — | 21 lần API-SSA-013 trong 60 giây | Lần 21 → 429 + `Retry-After` | AC-SSA-049, BR-SSA-034 | ⬜ Planned |
| TC-SSA-092 | Positive | Bảng so sánh theo ví dụ đặc tả v2 | Fixture 3 phương án 4 ghế: A12–A15 = 4.800.000, B20–B23 = 4.400.000, C08–C11 = 3.600.000; `budgetVnd`=5.000.000 | API-SSA-004 | Nhãn A/B/C; giá mỗi vé 1.200.000/1.100.000/900.000; còn lại 200.000/600.000/1.400.000; `displayScore` = round(100·S) (không kiểm tra giá trị 95/91/84 của đặc tả vì là số minh họa) | AC-SSA-050, BR-SSA-035 | ⬜ Planned |
| TC-SSA-093 | Positive | Mã lý do nhất quán | F1 | Gợi ý k=2 | Mọi `reasonCodes` thuộc danh mục; `LEAVES_ORPHAN` ⇔ `orphanDelta` > 0; `SPLIT_*` ⇔ `splitShape` tương ứng | AC-SSA-051, BR-SSA-035 | ⬜ Planned |
| TC-SSA-094 | Integration | Δ từ MOD-17 khớp cục bộ | Cổng MOD-17 thật (Testcontainers), 100 snapshot ngẫu nhiên, lặp với k_min=2,3,4 (ma trận ở phụ lục) | So Δ của cổng với `orphanDelta` cục bộ cho top-K' | Bằng nhau 100%; `fragmentationSource=FRG` | AC-SSA-052, BR-SSA-032 | ⬜ Planned |
| TC-SSA-095 | Recovery | Cổng MOD-17 lỗi | Stub cổng ném lỗi, trễ 100 ms hoặc lệch Δ ở khối thứ hai | Gợi ý | 200, `fragmentationSource=LOCAL` toàn pool, metric `ssa_frg_fallback_total` tăng đúng 1/request, thứ tự khớp TC-FRG-025 | AC-SSA-052, EC-SSA-025 | ⬜ Planned |
| TC-SSA-096 | Business rule | Loại nhu cầu tiếp cận | Hàng có ghế `WHEELCHAIR`, `EASY_ACCESS`, `COMPANION` | a=1, `WHEELCHAIR` rồi `EASY_ACCESS` | `WHEELCHAIR`: chỉ khối chứa ghế `WHEELCHAIR`; `EASY_ACCESS`: chấp nhận cả hai loại; khối có `COMPANION` cạnh ghế tiếp cận có s_acc cao hơn | AC-SSA-053, BR-SSA-005 | ⬜ Planned |
| TC-SSA-097 | Business rule | Loại trạng thái mới khỏi gợi ý | F1, ghế `PAYMENT_PENDING`, `MAINTENANCE`, `RESERVED`, `RECOVERY_HOLD` xen giữa hàng | Gợi ý k=2..6 | Không phương án nào chứa các ghế đó; chúng là ranh giới khi đếm ghế lẻ | AC-SSA-011, BR-SSA-007 | ⬜ Planned |
| TC-SSA-098 | Business rule | Kịch bản giấy SC-01…SC-13 | Fixture [seat-selection §13](../../11-algorithms/seat-selection.md#13-kịch-bản-giấy-đối-chiếu-vét-cạn-phase-3) | Chạy `suggest` và B0 trên từng ca | Tập ứng viên, thứ tự, S (1e−9), Δ, `orphanUnavoidable`, `NO_RESULT` và hint đúng như bảng | AC-SSA-004, AC-SSA-010, BR-SSA-002, 005, 011, 013 | ⬜ Planned |
| TC-SSA-099 | Boundary | Kề không suy từ nhãn | Hàng 8 ghế nhãn A1…A8: (a) `row.breaks` sau A4; (b) không break nhưng A4→A5 cách 2 m | k=3 | Không phương án nào chứa A4 và A5 cùng lúc; đúng 4 cửa sổ | AC-SSA-010, BR-SSA-006 | ⬜ Planned |
| TC-SSA-100 | Property-based | Quét cửa sổ khớp vét cạn | 10.000 hàng ngẫu nhiên ≤ 12 ghế, trạng thái, break, giá, ghế tiếp cận, k=1..6, seed cố định | So `suggest` với B0 (Δ đếm lại toàn bộ) | Trùng 100% tập top-K′ và thứ tự | BR-SSA-008, 011, 013 | ⬜ Planned |

## Thống kê theo loại

| Loại | TC |
|---|---|
| Positive | 001, 002, 011, 013, 018, 021, 022, 026, 032, 040, 045, 049, 050, 056, 058, 066, 072, 081, 084, 092, 093 |
| Negative | 003, 008, 009, 012, 014, 020, 033, 042, 046, 057, 065, 067, 069, 077, 078, 079, 080 |
| Boundary | 004, 005, 006, 007, 015, 019, 030, 031, 062, 071, 085, 099 |
| Permission | 043, 044, 055, 063, 086, 089 |
| Business rule | 010, 016, 017, 023, 027, 028, 029, 034, 036, 037, 038, 048, 060, 061, 068, 070, 073, 074, 075, 076, 082, 088, 091, 096, 097, 098 |
| Integration | 025, 039, 041, 059, 064, 083, 087, 094 |
| Concurrency | 047, 051, 090 |
| Recovery | 035, 052, 095 |
| Performance | 053, 054 |
| Property-based | 024, 100 |

## Mở rộng fixture hồi quy, chưa chạy triển khai

- TC-SSA-025/096: B=500.000, P=400.000 cho 0,2 kể cả khi giá nhỏ nhất 300.000. B=P=0 cho 1. Kiểm tra a=k=1,2 cho s_acc=1 hữu hạn (v3). Dùng [năm ví dụ tính tay](../../11-algorithms/seat-selection.md) để kiểm tra score, NO_RESULT, recheck.
- TC-SSA-028/073: K=1, K′=20, SCORE, ε=0. Hai mươi khối S=0,90 Δ=1 và khối thứ 21 S=0,87 Δ=0, AVOID dung sai 0,05 phải trả khối 21 kể cả đảo thứ tự đầu vào. Với BALANCED khối liền 0,70 và tách 0,85, chỉ trả tách khi allowSplit=true và preferTogether=false. FAMILY luôn liền.
- TC-SSA-094/095/054: đối chiếu LOCAL, FRG và đếm lại toàn snapshot k_min=2,3,4, có ghế đơn cấu trúc, xe lăn, COMPANION, khối tách và ghế đơn được lấp. Cùng ngân sách bước và seed phải cho cùng Δ, AVOID và thứ tự. Trong ε, khóa FRG tốt hơn đứng trước dù seed đổi. CHEAPEST không đảo giá.
- TC-SSA-055 mở rộng nội bộ DD-06: gửi hai lần mỗi nguồn SSA, GSO_BATCH, REC, RCV, chỉ có một request và một kết quả/rank. Đổi nội dung hoặc nguồn cùng ID phải rollback, không tăng rank. Kiểm tra biên import, không có repository SSA ngoài module.

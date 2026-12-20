# Acceptance Criteria — MOD-19 Event Digital Twin (TWN)

> Dạng Given/When/Then. Trạng thái: chưa nghiệm thu (chưa có implementation).

| AC | Given | When | Then | Feature | US | BR | UC | TC |
|---|---|---|---|---|---|---|---|---|
| AC-TWN-001 | Organizer của tổ chức A và một suất diễn của A | Tạo kịch bản từ suất diễn | Scenario `DRAFT` được tạo với `snapshotHash`, `seatCount` đúng và `policySnapshot` sao chép từ event policy (TTL 300 s, tối đa 6 vé) | FEAT-TWN-001 | US-TWN-001 | BR-TWN-009 | UC-TWN-001 | TC-TWN-001, TC-TWN-037 |
| AC-TWN-002 | Suất diễn ngoài scope hoặc sơ đồ > 50.000 ghế | Tạo kịch bản | Nhận 404 (ngoài scope) hoặc 422 `TWN_SCENARIO_TOO_LARGE`; không có dòng nào được tạo | FEAT-TWN-001 | US-TWN-001 | BR-TWN-007, BR-TWN-015 | UC-TWN-001 | TC-TWN-020, TC-TWN-024 |
| AC-TWN-003 | Scenario `DRAFT` | Lưu behavior có tổng tỷ lệ ≠ 100% | Nhận 422 `TWN_BEHAVIOR_SHARE_INVALID`, cấu hình cũ giữ nguyên | FEAT-TWN-002 | US-TWN-002 | BR-TWN-008 | UC-TWN-001 | TC-TWN-012 |
| AC-TWN-004 | Behavior hợp lệ có phân khúc GROUP với nhóm vượt tối đa vé/đơn | Lưu và chạy run | Cấu hình được lưu kèm cảnh báo; trong run nhóm được tách đơn hoặc bỏ theo `groupSplitPolicy` | FEAT-TWN-002 | US-TWN-002 | BR-TWN-008, BR-TWN-009 | UC-TWN-001 | TC-TWN-002, TC-TWN-023 |
| AC-TWN-005 | Scenario hợp lệ, quota còn | Chạy mô phỏng bán vé | Run đi `CREATED → RUNNING → COMPLETED`, có KPI vé bán, occupancy, orphan rate, conversion, group satisfaction, `resultHash`; mọi bảng vận hành không thay đổi | FEAT-TWN-003 | US-TWN-003 | BR-TWN-001, BR-TWN-006 | UC-TWN-002 | TC-TWN-003, TC-TWN-033 |
| AC-TWN-006 | Build có thư viện allocation version X | Chạy run | `allocationLibVersion` của run = X và là cùng thư viện BKG/SSA dùng | FEAT-TWN-003 | US-TWN-003 | BR-TWN-005 | UC-TWN-002 | TC-TWN-036 |
| AC-TWN-007 | Scenario có `queueConfig` | Chạy run | KPI có thời gian chờ p50/p95 (thời gian mô phỏng), tỷ lệ bỏ hàng đợi, độ dài hàng đợi cực đại | FEAT-TWN-004 | US-TWN-004 | BR-TWN-009 | UC-TWN-002 | TC-TWN-004 |
| AC-TWN-008 | Run `COMPLETED` | Xem doanh thu | `grossRevenueVnd` là số nguyên bằng tổng giá các đơn mô phỏng `PAID`; có phân rã theo tier/khu/thời gian và doanh thu mất | FEAT-TWN-005 | US-TWN-005 | BR-TWN-014 | UC-TWN-002 | TC-TWN-005 |
| AC-TWN-009 | Lịch đổi giá tại phút mô phỏng t | Chạy run | Sự kiện `PRICE_CHANGED` xuất hiện tại t; đơn sau t dùng giá mới; bảng giá thật không đổi | FEAT-TWN-006 | US-TWN-006 | BR-TWN-020 | UC-TWN-001 | TC-TWN-006 |
| AC-TWN-010 | Sự cố `SECTION_CLOSURE` | Chạy run | Ghế khu bị đóng chuyển `BLOCKED` trong mô hình; KPI có số ghế/khách/đơn bị ảnh hưởng và doanh thu mất | FEAT-TWN-007 | US-TWN-007 | BR-TWN-017 | UC-TWN-004 | TC-TWN-007, TC-TWN-052 |
| AC-TWN-011 | Recovery plan `DRAFT` và Operator có PERM-TWN-011 | Yêu cầu dry-run | Run `RECOVERY_DRY_RUN` hoàn tất, publish `simulation.run.completed` có `recoveryPlanId`; TWN không tự đổi trạng thái plan; nếu plan bị thay thế giữa chừng thì `stale=true` | FEAT-TWN-007 | US-TWN-015 | BR-TWN-016 | UC-TWN-005 | TC-TWN-035, TC-TWN-056 |
| AC-TWN-012 | Analyst nền tảng hoặc Operator | Cấu hình `REDIS_DOWN`/`DB_OVERLOAD`/`WORKER_STOPPED`/`WS_DISCONNECT` và chạy | Thông lượng/độ trễ trong mô hình suy giảm theo tham số trong khoảng sự cố; Organizer cấu hình loại này bị 403 | FEAT-TWN-007 | US-TWN-007 | BR-TWN-017 | UC-TWN-004 | TC-TWN-046, TC-TWN-025 |
| AC-TWN-013 | Seat map version khác cùng venue | Chạy scenario đánh giá sơ đồ | Run dùng version đó; dữ liệu MAP không đổi; version khác venue bị 422 | FEAT-TWN-008 | US-TWN-008 | BR-TWN-018 | UC-TWN-001 | TC-TWN-011, TC-TWN-018 |
| AC-TWN-014 | Cùng scenario, cùng seed | Chạy với các tốc độ khác nhau hoặc đổi tốc độ giữa chừng | `resultHash` giống hệt nhau | FEAT-TWN-009 | US-TWN-009 | BR-TWN-011 | UC-TWN-003 | TC-TWN-030 |
| AC-TWN-015 | Run `RUNNING` | Pause rồi Resume | Trong lúc `PAUSED` đồng hồ mô phỏng không tăng; sau Resume run hoàn tất với hash bằng run không tạm dừng; lệnh đồng thời chỉ một lệnh thắng | FEAT-TWN-010 | US-TWN-010 | BR-TWN-010 | UC-TWN-003 | TC-TWN-060, TC-TWN-038 |
| AC-TWN-016 | Run ở trạng thái kết thúc | Gửi Pause/Resume/Cancel | Nhận 409 `TWN_RUN_INVALID_STATE` | FEAT-TWN-010 | US-TWN-010 | BR-TWN-010 | UC-TWN-003 | TC-TWN-045 |
| AC-TWN-017 | Scenario version, seed, engine version, allocation version cố định | Chạy 5 lần | 5 `resultHash` và event log giống hệt | FEAT-TWN-011 | US-TWN-011 | BR-TWN-002 | UC-TWN-008 | TC-TWN-029 |
| AC-TWN-018 | Không nhập seed, hoặc nhập seed biên/sai | Tạo run | Không nhập → seed được sinh, trả về và lưu; seed 0 và 2^63−1 hợp lệ; seed âm/không phải số → 422 | FEAT-TWN-011 | US-TWN-011 | BR-TWN-003 | UC-TWN-008 | TC-TWN-031, TC-TWN-016, TC-TWN-022 |
| AC-TWN-019 | 2–4 run `COMPLETED` trong scope | So sánh | Bảng KPI với delta tuyệt đối/tương đối so baseline, diff cấu hình; cảnh báo khi khác snapshot/seed/engine | FEAT-TWN-012 | US-TWN-012 | BR-TWN-012 | UC-TWN-006 | TC-TWN-008, TC-TWN-058 |
| AC-TWN-020 | Có run chưa `COMPLETED` hoặc số run ngoài 2–4 | So sánh | Nhận 422 với code tương ứng | FEAT-TWN-012 | US-TWN-012 | BR-TWN-012 | UC-TWN-006 | TC-TWN-015, TC-TWN-021 |
| AC-TWN-021 | Baseline `COMPLETED` | Chạy what-if với override hợp lệ | Scenario version mới `WHAT_IF`, run mới cùng seed baseline, kết quả hiển thị delta; trường không cho phép → 422 | FEAT-TWN-013 | US-TWN-013 | BR-TWN-013 | UC-TWN-007 | TC-TWN-009, TC-TWN-017 |
| AC-TWN-022 | Run đã kết thúc | Xuất báo cáo PDF/CSV/JSON | File có scenario id/version, seed, PRNG, engine version, allocation version, commit SHA, thời điểm snapshot/xuất, người xuất và nhãn "Kết quả mô phỏng"; Accountant chỉ nhận phần doanh thu; run đang chạy → 409 | FEAT-TWN-014 | US-TWN-014 | BR-TWN-014, BR-TWN-015 | UC-TWN-008 | TC-TWN-010, TC-TWN-019, TC-TWN-027 |
| AC-TWN-023 | Người dùng không có quyền hoặc ngoài scope | Gọi API TWN | Guest 401; Customer/Staff 403; khác tổ chức 404; Organizer cấu hình sự cố hạ tầng 403; Analyst dry-run bị từ chối | FEAT-TWN-001, FEAT-TWN-007 | US-TWN-001, US-TWN-007 | BR-TWN-015, BR-TWN-016 | UC-TWN-001, UC-TWN-004 | TC-TWN-024, TC-TWN-025, TC-TWN-026, TC-TWN-028 |
| AC-TWN-024 | Tổ chức đã có 2 run hoạt động, hoặc request lặp cùng `Idempotency-Key` | Tạo run | Vượt quota → 429 và số run hoạt động ≤ 2; key lặp → đúng một run | FEAT-TWN-003 | US-TWN-003 | BR-TWN-007 | UC-TWN-002 | TC-TWN-039, TC-TWN-040 |
| AC-TWN-025 | Run vượt `simulation.max_wall_clock_minutes` | Job giám sát kiểm tra | Run `FAILED` (`TIMEOUT`), KPI gắn `partial=true`, publish `simulation.run.failed` | FEAT-TWN-003 | US-TWN-003 | BR-TWN-021 | UC-TWN-002 | TC-TWN-042 |
| AC-TWN-026 | Worker dừng khi run `RUNNING` hoặc restart khi `PAUSED` | Run được phục hồi | Fast-forward cho hash cuối bằng run tham chiếu; nếu hash tiền tố lệch → `FAILED` (`NON_DETERMINISM_DETECTED`) | FEAT-TWN-010 | US-TWN-010 | BR-TWN-002 | UC-TWN-003 | TC-TWN-041, TC-TWN-053, TC-TWN-055 |
| AC-TWN-027 | Scenario đã có run | Sửa cấu hình | Nhận 409 `TWN_SCENARIO_LOCKED`; người dùng tạo version mới `DRAFT` (`version+1`) để sửa | FEAT-TWN-001 | US-TWN-001 | BR-TWN-004 | UC-TWN-001 | TC-TWN-013, TC-TWN-032 |
| AC-TWN-028 | Suất diễn của tổ chức A có event policy, sales phases, bảng giá và chính sách truy cập; có ghế ở cả 8 trạng thái | Tạo bản sao số từ suất diễn | Scenario có đủ `event_config_snapshot`, `inventory_snapshot` (đếm ghế theo 8 trạng thái khớp nguồn tại thời điểm chụp), `pricing_snapshot`, `sales_config_snapshot`, `source_versions`; phần nguồn thiếu → rỗng + cảnh báo; bảng vận hành không đổi | FEAT-TWN-001 | US-TWN-024 | BR-TWN-023 | UC-TWN-001 | TC-TWN-061, TC-TWN-062 |
| AC-TWN-029 | Scenario `DRAFT` có `populationSeed` ghim | Lưu cấu hình tập khách và xem preview hai lần | Cùng `populationHash` và cùng histogram; dữ liệu khách không chứa user/order id thật | FEAT-TWN-015 | US-TWN-016 | BR-TWN-024 | UC-TWN-001 | TC-TWN-063, TC-TWN-064 |
| AC-TWN-030 | Scenario `DRAFT` | Lưu tập khách `populationSize` = 200.001 hoặc tổng tỷ lệ phân khúc ≠ 100 | 422 `TWN_POPULATION_TOO_LARGE` / `TWN_POPULATION_CONFIG_INVALID`; cấu hình cũ giữ nguyên | FEAT-TWN-015 | US-TWN-016 | BR-TWN-024, BR-TWN-007 | UC-TWN-001 | TC-TWN-065 |
| AC-TWN-031 | Phân khúc GROUP có `tierPreference`, chế độ bỏ hàng đợi `TARGET_RATE`, tỷ lệ thanh toán thành công nhập trên UI | Lưu và chạy run | Lựa chọn hạng của agent GROUP theo `tierPreference`; agent rời hàng đợi theo `ratePerMinuteWaited`; `paymentFailureProb` lưu = 1 − tỷ lệ thành công; `paymentSuccessRate=1` → không có `PAYMENT_FAILED` | FEAT-TWN-002 | US-TWN-026 | BR-TWN-008 | UC-TWN-001 | TC-TWN-066, TC-TWN-067 |
| AC-TWN-032 | `queueConfig.policyType` = `LOTTERY` (hoặc loại khác của MOD-16) với tham số hợp lệ | Chạy run hai lần cùng seed | Thứ tự admission do bộ đánh giá của MOD-16 quyết định và giống nhau giữa hai lần; KPI có `waitMeanSimSeconds`; loại không hỗ trợ/thiếu tham số → 422 `TWN_QUEUE_CONFIG_INVALID` | FEAT-TWN-004 | US-TWN-026 | BR-TWN-005 | UC-TWN-001 | TC-TWN-068, TC-TWN-069 |
| AC-TWN-033 | Snapshot có 200 ghế `RESERVED` và 100 ghế `BLOCKED` lý do `NOT_FOR_SALE` | Cấu hình `RELEASE_SEATS` các ghế đó tại `whenSoldPct=80` và chạy | Khi bán đạt 80%, sức chứa bán được tăng 300 trong mô hình (`CAPACITY_CHANGED`); `kpiSummary.capacity` đúng; dữ liệu MAP/BKG không đổi | FEAT-TWN-016 | US-TWN-017 | BR-TWN-025 | UC-TWN-001 | TC-TWN-070 |
| AC-TWN-034 | Scenario `DRAFT` | Cấu hình mở ghế `MAINTENANCE`, rút ghế `SOLD`, hoặc giảm khu đứng xuống dưới số vé đã bán | 422 `TWN_CAPACITY_CHANGE_INVALID` nêu ghế/khu vi phạm | FEAT-TWN-016 | US-TWN-017 | BR-TWN-025 | UC-TWN-001 | TC-TWN-071 |
| AC-TWN-035 | Baseline `COMPLETED` | What-if sweep `seatStrategy.strategy` ∈ {`CUSTOMER_PICK`, `SSA_RECOMMEND`, `GSO_BATCH`} | 3 run cùng seed; mỗi run ghi tên chiến lược, version thư viện, `fallbackCount`; bảng so sánh có lấp đầy, ghế lẻ, nhóm ngồi liền; chạy lại cho cùng `resultHash` | FEAT-TWN-017 | US-TWN-018 | BR-TWN-026 | UC-TWN-007 | TC-TWN-072, TC-TWN-073 |
| AC-TWN-036 | Scenario có sự cố `PERFORMANCE_POSTPONEMENT` với `refundRequestRate` và `refundPolicy=ALTERNATIVE_FIRST` | Chạy run | KPI `refund` có số yêu cầu hoàn, tổng tiền hoàn (số nguyên VND), p95 thời gian hoàn tất, số khách nhận thay thế, doanh thu giữ lại; không có bản ghi nào ở bảng thanh toán/hoàn tiền/ví thật | FEAT-TWN-007 | US-TWN-025 | BR-TWN-027 | UC-TWN-004 | TC-TWN-074 |
| AC-TWN-037 | 3 run `COMPLETED` cùng lineage gán nhãn A, B, C; baseline A; mô hình chi phí hợp lệ | Tạo phân tích quyết định | `costBenefit` có doanh thu, chi phí, ròng, Δ ròng so với A (số nguyên VND); `customerImpact` có thời gian chờ trung bình/p95, tỷ lệ bỏ hàng đợi, tỷ lệ không mua được, tỷ lệ nhóm bị tách; có run chưa `COMPLETED` → 422 | FEAT-TWN-018 | US-TWN-019 | BR-TWN-028 | UC-TWN-009 | TC-TWN-075, TC-TWN-076 |
| AC-TWN-038 | Scenario hợp lệ, quota còn 1 suất | Tạo nhóm chạy lặp N = 5 với `masterSeed` cố định, sau đó tạo lại với cùng `masterSeed` | Cả nhóm chỉ chiếm 1 suất quota; 5 run chạy tuần tự với seed con xác định; lần tạo lại cho đúng 5 `resultHash` như lần đầu; phân tích có ngưỡng rủi ro trả tỷ lệ replication vượt ngưỡng; N = 1 hoặc 31 → 422 | FEAT-TWN-019 | US-TWN-020 | BR-TWN-029 | UC-TWN-009 | TC-TWN-077, TC-TWN-078, TC-TWN-079 |
| AC-TWN-039 | Phân tích có ≥ 2 ứng viên, trọng số tổng = 1, có ràng buộc cứng | Tạo phân tích | Ứng viên vi phạm bị loại kèm ràng buộc vi phạm; còn lại được xếp hạng tất định, có giải thích đóng góp từng tiêu chí; không ứng viên đạt → `NO_FEASIBLE_CANDIDATE`; trọng số sai → 422 `TWN_DECISION_WEIGHTS_INVALID` | FEAT-TWN-020 | US-TWN-021 | BR-TWN-030 | UC-TWN-009 | TC-TWN-080, TC-TWN-081 |
| AC-TWN-040 | Sự kiện có scenario, run, nhóm lặp, phân tích và yêu cầu chuyển cấu hình; event log của run cũ đã hết hạn | Organizer của tổ chức xem lịch sử; Organizer tổ chức khác gọi cùng API | Timeline đủ các loại mục theo thời gian giảm dần, run cũ vẫn hiện KPI và hash; tổ chức khác nhận 404 | FEAT-TWN-021 | US-TWN-022 | BR-TWN-036, BR-TWN-015 | UC-TWN-009 | TC-TWN-082 |
| AC-TWN-041 | Run `COMPLETED` của suất diễn `SCHEDULED`, không drift; Organizer có PERM-TWN-014 | Yêu cầu chuyển danh mục `SALES_POLICY` và `PRICING` | 2 yêu cầu `PENDING_APPROVAL`, mỗi yêu cầu một approval request ở MOD-01 và một event `twin.config.promotion_requested` (outbox) với diff đúng; lặp cùng `Idempotency-Key` → không tạo thêm; không bảng vận hành nào thay đổi | FEAT-TWN-022 | US-TWN-023 | BR-TWN-031 | UC-TWN-010 | TC-TWN-083, TC-TWN-090 |
| AC-TWN-042 | Yêu cầu `PENDING_APPROVAL` | Nhận `identity.approval.approved` rồi module đích báo áp dụng; hoặc nhận `identity.approval.rejected` | `PENDING_APPROVAL → APPROVED → APPLIED` (lưu người duyệt, thời điểm áp dụng); hoặc `REJECTED` với lý do; module đích báo từ chối → `APPLY_FAILED`; người tạo nhận thông báo qua MOD-14 | FEAT-TWN-022 | US-TWN-023 | BR-TWN-031 | UC-TWN-010 | TC-TWN-084, TC-TWN-093 |
| AC-TWN-043 | Cấu hình thật đã đổi sau snapshot; hoặc trường thuộc sơ đồ/sức chứa; hoặc suất diễn `SALES_CLOSED`; hoặc đã có yêu cầu mở cùng danh mục; hoặc `QUEUE_POLICY` khi suất diễn `ON_SALE` | Yêu cầu chuyển cấu hình | 409 `TWN_PROMOTION_SOURCE_DRIFTED` / 422 `TWN_PROMOTION_FIELD_NOT_PROMOTABLE` / 409 `TWN_PROMOTION_TARGET_STATE_INVALID` / 409 `TWN_PROMOTION_ALREADY_PENDING` tương ứng; yêu cầu đang chờ khi suất diễn đóng bán → `EXPIRED` | FEAT-TWN-022 | US-TWN-023 | BR-TWN-032, BR-TWN-033, BR-TWN-034 | UC-TWN-010 | TC-TWN-085, TC-TWN-086, TC-TWN-087, TC-TWN-088 |
| AC-TWN-044 | Analyst, Venue Manager, Operator (danh mục khác `QUEUE_POLICY`), Organizer tổ chức khác | Yêu cầu chuyển cấu hình | 403 `TWN_PERMISSION_DENIED` (khác tổ chức → 404); approval request luôn yêu cầu người duyệt khác người tạo | FEAT-TWN-022 | US-TWN-023 | BR-TWN-031 | UC-TWN-010 | TC-TWN-089 |
| AC-TWN-045 | 3 run `COMPLETED` khác `holdTtlSeconds` (ví dụ định dạng 19.3: 5/3/7 phút) | So sánh | Bảng có dòng tham số khác nhau (thời gian giữ ghế), tỷ lệ lấp đầy, số ghế lẻ tuyệt đối, thời gian chờ trung bình, doanh thu, nhãn A/B/C và nhãn "Kết quả mô phỏng giả định"; giá trị lấy từ `kpiSummary` của từng run | FEAT-TWN-012 | US-TWN-012 | BR-TWN-012, BR-TWN-035 | UC-TWN-006 | TC-TWN-091 |
| AC-TWN-046 | Run đã kết thúc và một phân tích quyết định | Xuất `xlsx` cho run và PDF cho phân tích | File có metadata tái lập (BR-TWN-014), nhãn mô phỏng; báo cáo phân tích có ứng viên, chi phí – lợi ích, tác động khách, rủi ro, đề xuất, trạng thái yêu cầu chuyển cấu hình | FEAT-TWN-014 | US-TWN-014 | BR-TWN-014, BR-TWN-035 | UC-TWN-008 | TC-TWN-092 |

## Độ phủ

| Feature | AC |
|---|---|
| FEAT-TWN-001 | AC-TWN-001, 002, 023, 027, 028 |
| FEAT-TWN-002 | AC-TWN-003, 004, 031 |
| FEAT-TWN-003 | AC-TWN-005, 006, 024, 025 |
| FEAT-TWN-004 | AC-TWN-007, 032 |
| FEAT-TWN-005 | AC-TWN-008 |
| FEAT-TWN-006 | AC-TWN-009 |
| FEAT-TWN-007 | AC-TWN-010, 011, 012, 023, 036 |
| FEAT-TWN-008 | AC-TWN-013 |
| FEAT-TWN-009 | AC-TWN-014 |
| FEAT-TWN-010 | AC-TWN-015, 016, 026 |
| FEAT-TWN-011 | AC-TWN-017, 018 |
| FEAT-TWN-012 | AC-TWN-019, 020, 045 |
| FEAT-TWN-013 | AC-TWN-021 |
| FEAT-TWN-014 | AC-TWN-022, 046 |
| FEAT-TWN-015 | AC-TWN-029, 030 |
| FEAT-TWN-016 | AC-TWN-033, 034 |
| FEAT-TWN-017 | AC-TWN-035 |
| FEAT-TWN-018 | AC-TWN-037 |
| FEAT-TWN-019 | AC-TWN-038 |
| FEAT-TWN-020 | AC-TWN-039 |
| FEAT-TWN-021 | AC-TWN-040 |
| FEAT-TWN-022 | AC-TWN-041, 042, 043, 044 |

# Acceptance Criteria — MOD-13 Simulation & Performance Laboratory (LAB)

> Given/When/Then. Chưa nghiệm thu. Đạt AC nghĩa là **LAB đo đúng và báo cáo trung thực**, không có nghĩa hệ thống đã đạt mục tiêu quy mô.

| AC | Given | When | Then | Feature | US | BR | UC | TC |
|---|---|---|---|---|---|---|---|---|
| AC-LAB-001 | Operator trong môi trường test | Tạo kịch bản LOAD có script ref + hash, profile, ngưỡng | Scenario `DRAFT` lưu đủ trường, `destructive=false` | FEAT-LAB-001 | US-LAB-001 | BR-LAB-019 | UC-LAB-001 | TC-LAB-001 |
| AC-LAB-002 | Scenario đã có run | Sửa ngưỡng/profile | 409 `LAB_SCENARIO_LOCKED`; phải tạo version mới; verdict run cũ không đổi | FEAT-LAB-001 | US-LAB-001 | BR-LAB-010 | UC-LAB-001 | TC-LAB-016 |
| AC-LAB-003 | Cùng generator version, seed, tham số | Sinh dataset nhiều lần | Cùng checksum; không có dữ liệu thật/PII; giới hạn 100.000 ghế được thực thi | FEAT-LAB-002 | US-LAB-002 | BR-LAB-002, BR-LAB-014 | UC-LAB-002 | TC-LAB-002, TC-LAB-021 |
| AC-LAB-004 | Dataset `READY` không có run đang chạy | Purge rồi dùng lại | Dữ liệu tổng hợp bị xóa, metadata còn (`PURGED`); tạo run với dataset đó bị 409 | FEAT-LAB-002 | US-LAB-002 | BR-LAB-014 | UC-LAB-002 | TC-LAB-020 |
| AC-LAB-005 | Scenario LOAD và dataset `READY` | Chạy run | Run `COMPLETED` với p50/p95/p99 theo endpoint, RPS, error rate, số vi phạm invariant và verdict theo ngưỡng đã khai báo | FEAT-LAB-003 | US-LAB-003 | BR-LAB-006, BR-LAB-009 | UC-LAB-003 | TC-LAB-003 |
| AC-LAB-006 | Scenario STRESS được duyệt | Chạy | Ghi `breakingPoint` (bậc tải, metric vượt) và metric từng bậc; invariant vẫn 0 vi phạm | FEAT-LAB-004 | US-LAB-004 | BR-LAB-007 | UC-LAB-003 | TC-LAB-004 |
| AC-LAB-007 | Scenario SPIKE với waiting room | Chạy | Có metric join hàng p95, error rate cửa sổ đỉnh, thời gian ổn định; nếu quy mô < 200.000 thì verdict mục tiêu `NOT_VERIFIED` | FEAT-LAB-005 | US-LAB-005 | BR-LAB-004 | UC-LAB-003 | TC-LAB-005, TC-LAB-047 |
| AC-LAB-008 | Scenario SOAK được duyệt | Chạy hết thời lượng | Chuỗi drift heap/connections/độ trễ job expire/outbox mỗi 60 s và cờ `leakSuspected` | FEAT-LAB-006 | US-LAB-006 | BR-LAB-019 | UC-LAB-003 | TC-LAB-006 |
| AC-LAB-009 | Một ghế `AVAILABLE` và N VU (mục tiêu 10.000) | Đồng loạt giữ ghế | Đúng 1 thành công; truy vấn INV-001/INV-002 trả 0 vi phạm thì mới `PASS`; bất kỳ vi phạm → `FAIL` | FEAT-LAB-007 | US-LAB-007 | BR-LAB-007 | UC-LAB-004 | TC-LAB-007 |
| AC-LAB-010 | Một đơn chờ thanh toán | Gửi thanh toán trùng cùng/khác `Idempotency-Key` song song | Đúng 1 payment `SUCCEEDED` (INV-004); khác → `FAIL` | FEAT-LAB-007 | US-LAB-007 | BR-LAB-007 | UC-LAB-004 | TC-LAB-008 |
| AC-LAB-011 | Scenario FAILURE (`WORKER_KILL`, `DB_CONNECTION_DROP`; bước 2: `DB_RESTART`…) | Chạy có tải nền | Ghi `faultTimeline`, `recoveryTimeSeconds`; mọi kiểm tra phục hồi đạt thì mới `PASS` | FEAT-LAB-008 | US-LAB-008 | BR-LAB-017 | UC-LAB-005 | TC-LAB-009, TC-LAB-045 |
| AC-LAB-012 | Nhiều thuật toán, cùng dataset và seed | Chạy benchmark (thủ công hoặc CI) | `benchmark_results` cho mọi (thuật toán, version, quy mô, metric); timeout ghi fallback; engine TWN cho hash giống nhau qua các lần chạy | FEAT-LAB-009 | US-LAB-009 | BR-LAB-011 | UC-LAB-006 | TC-LAB-010, TC-LAB-037, TC-LAB-039 |
| AC-LAB-013 | Run `RUNNING` | Runner gửi chunk | UI cập nhật live; CPU generator vượt ngưỡng → cờ bão hòa và verdict tối đa `INCONCLUSIVE` | FEAT-LAB-010 | US-LAB-010 | BR-LAB-018 | UC-LAB-007 | TC-LAB-011, TC-LAB-033 |
| AC-LAB-014 | 2–6 run `COMPLETED` | So sánh | Cùng scenario version + dataset → Δ, Δ%; khác → `comparable=false` + diff; run chưa xong → 422 | FEAT-LAB-011 | US-LAB-011 | BR-LAB-012 | UC-LAB-008 | TC-LAB-012, TC-LAB-018 |
| AC-LAB-015 | Baseline hợp lệ của (scenario, môi trường) | Run mới hoàn tất | Metric tệ hơn quá `lab.regression_threshold_pct` → `regression=true`; run `dirty`/`INCONCLUSIVE` không promote được | FEAT-LAB-011 | US-LAB-011 | BR-LAB-016 | UC-LAB-008 | TC-LAB-013, TC-LAB-048 |
| AC-LAB-016 | Run kết thúc | Xuất báo cáo | Đủ metadata thì sinh file md/json/csv; thiếu thì 422 kèm danh sách trường thiếu | FEAT-LAB-012 | US-LAB-012 | BR-LAB-003 | UC-LAB-009 | TC-LAB-014, TC-LAB-017 |
| AC-LAB-017 | Quy mô đo khác mục tiêu | Xuất báo cáo | Bảng Mục tiêu – Đo được – Quy đổi tách biệt; giá trị quy đổi có `measured=false` và phương pháp | FEAT-LAB-012 | US-LAB-012 | BR-LAB-004 | UC-LAB-009 | TC-LAB-035, TC-LAB-047 |
| AC-LAB-018 | Đích là production (cấu hình sai) hoặc app chạy `APP_ENV=production` | Tạo/chạy run | Bị từ chối trước khi có request tải nào; route LAB không tồn tại ở production | FEAT-LAB-003 | US-LAB-003 | BR-LAB-001 | UC-LAB-003 | TC-LAB-015, TC-LAB-029 |
| AC-LAB-019 | Run STRESS/SOAK/FAILURE (hoặc SCALABILITY `SUT_REPLICAS`) trên môi trường dùng chung | Tạo run | Approval request `subject_type=LAB_RUN` được tạo ở engine phê duyệt MOD-01; run `PENDING` tới khi LAB nhận `identity.approval.approved` từ một Super Admin khác người tạo; engine từ chối tự duyệt; `identity.approval.rejected` hoặc quá 24 giờ → run `CANCELLED` (`APPROVAL_REJECTED`/`APPROVAL_EXPIRED`) | FEAT-LAB-004, FEAT-LAB-006, FEAT-LAB-008 | US-LAB-013, US-LAB-004, US-LAB-006, US-LAB-008 | BR-LAB-013 | UC-LAB-010 | TC-LAB-026, TC-LAB-030, TC-LAB-070 |
| AC-LAB-020 | Môi trường đang có run `RUNNING` | Tạo run tải khác | Không có hai run cùng `RUNNING`; run mới xếp hàng hoặc 409 khi `failIfBusy=true` | FEAT-LAB-003 | US-LAB-003 | BR-LAB-008 | UC-LAB-003 | TC-LAB-031 |
| AC-LAB-021 | Người dùng không thuộc Operator/Analyst nền tảng/Admin/Super Admin, hoặc Analyst tạo loại không phải BENCHMARK | Gọi API LAB | 403; Admin chỉ đọc/xuất | FEAT-LAB-001, FEAT-LAB-009 | US-LAB-001 | BR-LAB-001 | UC-LAB-001 | TC-LAB-024, TC-LAB-025, TC-LAB-027 |
| AC-LAB-022 | Run `RUNNING` | Runner im lặng 60 s | `FAILED` (`RUNNER_LOST`), `partial=true`; môi trường chỉ mở lại sau teardown xác nhận | FEAT-LAB-010 | US-LAB-010 | BR-LAB-006, BR-LAB-020 | UC-LAB-007 | TC-LAB-043 |
| AC-LAB-023 | Run `RUNNING` hoặc `CREATED` | Abort | `RUNNING` → `CANCELLED` + dừng k6 + teardown; `CREATED` → `CANCELLED` với `cancel_reason=ABORTED_BEFORE_START` | FEAT-LAB-003 | US-LAB-003 | BR-LAB-006 | UC-LAB-003 | TC-LAB-044 |
| AC-LAB-024 | SUT và generator chung máy | Xuất báo cáo | `colocated=true` và cảnh báo R07 hiển thị | FEAT-LAB-012 | US-LAB-012 | BR-LAB-005 | UC-LAB-009 | TC-LAB-034 |
| AC-LAB-025 | Dataset 10.000 đơn `PAID` (mục tiêu) | Batch hoàn tiền song song với yêu cầu đơn lẻ | Không refund trùng; tổng hoàn mỗi đơn ≤ tổng trả (INV-005); vi phạm → `FAIL` | FEAT-LAB-007 | US-LAB-007 | BR-LAB-007 | UC-LAB-004 | TC-LAB-040 |
| AC-LAB-026 | Request tạo run hoặc chunk runner bị gửi lặp | API xử lý | Đúng 1 run cho một `Idempotency-Key`; chunk trùng `chunkSeq` bị bỏ qua; token runner sai môi trường bị 403 | FEAT-LAB-010 | US-LAB-010 | BR-LAB-006 | UC-LAB-007 | TC-LAB-041, TC-LAB-042, TC-LAB-028 |
| AC-LAB-027 | Operator khai báo `userMix` | Lưu scenario / chạy hai run cùng seed | Tổng ≠ 100 hoặc persona lạ → 422 `LAB_PERSONA_MIX_INVALID`; hai run cùng seed có cùng lịch gán persona | FEAT-LAB-013 | US-LAB-014 | BR-LAB-021 | UC-LAB-011 | TC-LAB-050, TC-LAB-051 |
| AC-LAB-028 | Run có persona `CART_ABANDONER` | Tải kết thúc và đã qua TTL + grace | 0 ghế kẹt ở `HELD`/`PAYMENT_PENDING` từ hold bị bỏ; số hold `RELEASED`/`EXPIRED` theo persona được báo cáo | FEAT-LAB-013 | US-LAB-014 | BR-LAB-021, BR-LAB-025 | UC-LAB-011 | TC-LAB-052 |
| AC-LAB-029 | Run có persona `PAYMENT_FAILER` trên môi trường có điều khiển cổng mô phỏng | Chạy | Thất bại sinh qua cổng mô phỏng (không ghi DB trực tiếp); đơn thất bại không có vé; tỷ lệ thất bại quan sát được báo cáo cạnh tỷ lệ cấu hình; môi trường không có điều khiển → 422 `LAB_PROVIDER_CONTROL_UNAVAILABLE` | FEAT-LAB-013 | US-LAB-014 | BR-LAB-022 | UC-LAB-011 | TC-LAB-053 |
| AC-LAB-030 | `GROUP_BUYER.groupSize` = 7 | Lưu scenario | 422 `LAB_GROUP_SIZE_EXCEEDED`; với 3–6 không đơn nào > 6 vé | FEAT-LAB-013 | US-LAB-014 | BR-LAB-021 | UC-LAB-011 | TC-LAB-054 |
| AC-LAB-031 | Scenario `SCALABILITY` có 3–6 điểm tăng dần | Chạy | Mỗi điểm có warm-up riêng và kết quả `scale_label` riêng; có `scalingEfficiency` và `firstSaturatedResource`; < 3 điểm → 422 `LAB_SCALE_POINTS_INVALID`; thiếu điểm → tối đa `INCONCLUSIVE` | FEAT-LAB-014 | US-LAB-015 | BR-LAB-023 | UC-LAB-003 | TC-LAB-055, TC-LAB-056 |
| AC-LAB-032 | `SCALABILITY` chiều `SUT_REPLICAS` trên `perf-lab` | Tạo run | Run phá hủy → chờ phê duyệt (AC-LAB-019); teardown trả số replica về ban đầu | FEAT-LAB-014 | US-LAB-015 | BR-LAB-013, BR-LAB-023 | UC-LAB-003 | TC-LAB-057 |
| AC-LAB-033 | Dataset có sự kiện với N đơn `PAID` (mục tiêu 10.000) và `syntheticActors` | Chạy fault `EVENT_CANCEL_BULK_REFUND` | Mỗi đơn hoàn đúng một lần, tổng hoàn ≤ tổng trả (INV-005); vé của sự kiện `REVOKED`; 0 bút toán trùng; ghi `refund_batch_completion_s`; quá `completionTimeoutMinutes` → `FAIL` | FEAT-LAB-015 | US-LAB-016 | BR-LAB-007, BR-LAB-024, BR-LAB-025 | UC-LAB-005 | TC-LAB-058 |
| AC-LAB-034 | `eventRef` không thuộc dataset của run | Tạo run | 422 `LAB_FAULT_TARGET_NOT_IN_DATASET`; không có request hủy nào được gửi | FEAT-LAB-015 | US-LAB-016 | BR-LAB-024 | UC-LAB-005 | TC-LAB-059 |
| AC-LAB-035 | Fault `API_RESTART` khi có tải đặt vé | Chạy | k6 retry cùng `Idempotency-Key` → 0 hold/đơn/payment trùng; WS client kết nối lại; ghi `recoveryTimeSeconds` | FEAT-LAB-008 | US-LAB-018 | BR-LAB-017, BR-LAB-025 | UC-LAB-005 | TC-LAB-060 |
| AC-LAB-036 | Fault `PAYMENT_GATEWAY_SLOW` | Chạy và chờ TTL + grace | Không ghế nào ở `PAYMENT_PENDING` quá TTL + grace; thanh toán về muộn không gây bán trùng | FEAT-LAB-008 | US-LAB-018 | BR-LAB-017, BR-LAB-022 | UC-LAB-005 | TC-LAB-061 |
| AC-LAB-037 | Fault `WEBHOOK_DUPLICATE` (`copies` ≥ 2, `shuffle`) | Chạy | Mỗi đơn ≤ 1 payment `SUCCEEDED`; 0 bút toán trùng; 0 vé trùng | FEAT-LAB-008 | US-LAB-018 | BR-LAB-017, BR-LAB-022, BR-LAB-025 | UC-LAB-005 | TC-LAB-062 |
| AC-LAB-038 | Fault `QUEUE_BACKLOG` | Chạy | Ghi `backlog_peak`, `backlog_drain_s`; số event giao = số dòng outbox; không side effect trùng | FEAT-LAB-008 | US-LAB-018 | BR-LAB-017 | UC-LAB-005 | TC-LAB-063 |
| AC-LAB-039 | Run tác động luồng đặt vé/thanh toán | Chạy và kết thúc | Bộ đếm tính đúng lấy mẫu mỗi `correctnessSampleSeconds` và lần cuối sau TTL + grace; bất kỳ bộ đếm > 0 → `FAIL` kèm bằng chứng ≤ 100 ID và event `lab.run.correctness_violated` | FEAT-LAB-016 | US-LAB-017 | BR-LAB-007, BR-LAB-025 | UC-LAB-012 | TC-LAB-064 |
| AC-LAB-040 | Truy vấn tính đúng lỗi/timeout | Tính verdict | Bộ đếm hiển thị "Không đo được" (`null`), không bao giờ 0; verdict tối đa `INCONCLUSIVE` | FEAT-LAB-016 | US-LAB-017 | BR-LAB-025 | UC-LAB-012 | TC-LAB-065 |
| AC-LAB-041 | Run `COMPLETED` có luồng đặt vé | Xem dashboard/báo cáo | Throughput nghiệp vụ (hold/s, đơn PAID/s, payment/s, refund/s, vé/s, check-in/s) hiển thị tách khỏi RPS và khớp số dòng tạo trong SUT | FEAT-LAB-010 | US-LAB-019 | BR-LAB-009 | UC-LAB-007 | TC-LAB-066 |
| AC-LAB-042 | Nhóm run trước/sau tối ưu | Xuất báo cáo (API-LAB-026) | Báo cáo có `optimizationRef`, metadata mọi run, trung vị nhóm, Δ/Δ%, bộ đếm tính đúng hai nhóm; không tương thích → cảnh báo, không kết luận cải thiện; nhóm giao nhau → 422 `LAB_COMPARE_LABELS_INVALID` | FEAT-LAB-011 | US-LAB-020 | BR-LAB-012, BR-LAB-025 | UC-LAB-008 | TC-LAB-067 |
| AC-LAB-043 | Tham số dataset v2 (`seatStateMix`, `orderMix`, `ticketTypes`) | Sinh dataset | Số ghế mỗi trạng thái tĩnh đúng tỷ lệ (làm tròn tất định); đơn tạo qua luồng thật; `seatStateMix` có `SOLD`/`HELD`/`PAYMENT_PENDING`/`RECOVERY_HOLD` → 422 `LAB_SEAT_STATE_MIX_INVALID`; `ticketTypes` > 8 → 422 | FEAT-LAB-002 | US-LAB-021 | BR-LAB-026 | UC-LAB-002 | TC-LAB-068, TC-LAB-069 |

## Độ phủ

| Feature | AC |
|---|---|
| FEAT-LAB-001 | AC-LAB-001, 002, 021 |
| FEAT-LAB-002 | AC-LAB-003, 004, 043 |
| FEAT-LAB-003 | AC-LAB-005, 018, 020, 023 |
| FEAT-LAB-004 | AC-LAB-006, 019 |
| FEAT-LAB-005 | AC-LAB-007 |
| FEAT-LAB-006 | AC-LAB-008, 019 |
| FEAT-LAB-007 | AC-LAB-009, 010, 025 |
| FEAT-LAB-008 | AC-LAB-011, 019, 035, 036, 037, 038 |
| FEAT-LAB-009 | AC-LAB-012, 021 |
| FEAT-LAB-010 | AC-LAB-013, 022, 026, 041 |
| FEAT-LAB-011 | AC-LAB-014, 015, 042 |
| FEAT-LAB-012 | AC-LAB-016, 017, 024 |
| FEAT-LAB-013 | AC-LAB-027, 028, 029, 030 |
| FEAT-LAB-014 | AC-LAB-031, 032 |
| FEAT-LAB-015 | AC-LAB-033, 034 |
| FEAT-LAB-016 | AC-LAB-039, 040 |

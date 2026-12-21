# Test Cases — MOD-13 Simulation & Performance Laboratory (LAB)

> **Dự kiến, chưa thực thi.** Đây là test **của chính module LAB** (control plane, runner, verdict, báo cáo), kèm các kịch bản kiểm thử
> chuẩn LAB sẽ chạy lên hệ thống (TC-LAB-003…010, 040, 045, 047). Mọi giá trị quy mô 10.000/50.000/200.000 là **mục tiêu nghiên cứu**.
> Công cụ: Jest (unit verdict/so sánh), Jest + Testcontainers (integration), k6 (kịch bản tải), Playwright (E2E Lab UI).

| TC | Loại | Tiêu đề | Tiền điều kiện | Bước chính | Kết quả mong đợi | Liên kết | Tầng | Trạng thái |
|---|---|---|---|---|---|---|---|---|
| TC-LAB-001 | Positive | Tạo kịch bản LOAD | Operator, môi trường `perf-lab` | POST API-LAB-001 | 201, `DRAFT`, `destructive=false` | FEAT-LAB-001, AC-LAB-001 | Integration | Planned |
| TC-LAB-002 | Positive | Dataset tất định | Seed 7, 50.000 ghế | Sinh hai lần trên hai môi trường tạm | Cùng `checksum`; người dùng giả `@lab.invalid` | FEAT-LAB-002, BR-LAB-002, BR-LAB-014, AC-LAB-003 | Integration | Planned |
| TC-LAB-003 | Positive | Load run có verdict | Scenario LOAD, dataset READY | Chạy (quy mô nhỏ trong test) | `COMPLETED`, p50/p95/p99, RPS, error rate, verdict theo ngưỡng | FEAT-LAB-003, AC-LAB-005 | Integration | Planned |
| TC-LAB-004 | Positive | Stress tìm điểm gãy | Scenario STRESS, ngưỡng dừng error rate | Chạy trên môi trường tạm | `breakingPoint` ghi bậc đầu tiên vượt ngưỡng; 0 vi phạm invariant | FEAT-LAB-004, AC-LAB-006 | Integration | Planned |
| TC-LAB-005 | Positive | Spike qua waiting room | Queue room cấu hình | Profile 0 → đỉnh trong `rampSeconds` | Có metric join hàng p95, error rate cửa sổ đỉnh, thời gian ổn định | FEAT-LAB-005, AC-LAB-007 | Integration | Planned |
| TC-LAB-006 | Positive | Soak rút gọn | Scenario SOAK 30 phút (môi trường tạm) | Chạy | Chuỗi drift heap/connections/outbox mỗi 60 s; cờ `leakSuspected` tính được | FEAT-LAB-006, AC-LAB-008 | Integration | Planned |
| TC-LAB-007 | Positive | 10.000 người cùng một ghế | Ghế `AVAILABLE`, 10.000 user giả (mục tiêu) | Barrier + hold đồng loạt | `successCount=1`, còn lại `BKG_SEAT_UNAVAILABLE`, truy vấn INV-001 = 0 dòng → `PASS` (tính đúng) | FEAT-LAB-007, BR-LAB-007, AC-LAB-009 | Performance | Planned |
| TC-LAB-008 | Positive | Thanh toán trùng | Đơn `PENDING_PAYMENT` | 100 request cùng `Idempotency-Key` + 100 request khác key | Đúng 1 payment `SUCCEEDED` (INV-004) | FEAT-LAB-007, BR-LAB-007, AC-LAB-010 | Performance | Planned |
| TC-LAB-009 | Positive | Kill worker có tải | Scenario FAILURE `WORKER_KILL` | Chạy | Kiểm tra phục hồi đạt: hold quá hạn thu hồi sau TTL + grace, outbox về 0, không payment trùng | FEAT-LAB-008, BR-LAB-017, AC-LAB-011 | Integration | Planned |
| TC-LAB-010 | Positive | Benchmark 3 thuật toán | Dataset JSON seed 11, 3 quy mô | Chạy greedy, sliding window, local search + ILP | `benchmark_results` đủ (thuật toán × quy mô × metric); cùng seed; timeout ghi `fallback` | FEAT-LAB-009, BR-LAB-011, EC-LAB-011, AC-LAB-012 | Integration | Planned |
| TC-LAB-011 | Positive | Metric live | Run `RUNNING` | Runner gửi chunk 10 s | UI nhận `lab.run_metrics`; API-LAB-014 trả chuỗi | FEAT-LAB-010, AC-LAB-013 | E2E | Planned |
| TC-LAB-012 | Positive | So sánh 2 run tương thích | Cùng scenario version + dataset | API-LAB-016 | `comparable=true`, Δ, Δ% | FEAT-LAB-011, BR-LAB-012, AC-LAB-014 | Integration | Planned |
| TC-LAB-013 | Positive | Baseline và hồi quy | Baseline p95 = B | Run mới p95 = 1,2·B | `regression=true` cho p95 | FEAT-LAB-011, BR-LAB-016, AC-LAB-015 | Unit | Planned |
| TC-LAB-014 | Positive | Xuất báo cáo đủ metadata | Run `COMPLETED`, metadata đủ | API-LAB-017 `md`, `json`, `csv` | File có đủ trường BR-LAB-003 và bảng Mục tiêu – Đo được – Quy đổi | FEAT-LAB-012, BR-LAB-003, AC-LAB-016 | Integration | Planned |
| TC-LAB-015 | Negative | Đích production bị từ chối | Allowlist cố ý chứa host có health `environment=production` | Tạo run / runner bắt đầu | 422 `LAB_TARGET_NOT_ALLOWED` hoặc `FAILED` (`TARGET_REJECTED`); k6 ghi 0 request | FEAT-LAB-003, BR-LAB-001, EC-LAB-007, AC-LAB-018 | Integration | Planned |
| TC-LAB-016 | Negative | Sửa ngưỡng scenario LOCKED | Scenario đã có run | PATCH thresholds | 409 `LAB_SCENARIO_LOCKED` | FEAT-LAB-001, BR-LAB-010, AC-LAB-002 | Integration | Planned |
| TC-LAB-017 | Negative | Export thiếu metadata | Run thiếu `machineConfig` | API-LAB-017 | 422 `LAB_REPORT_METADATA_INCOMPLETE` + `missingFields` | FEAT-LAB-012, BR-LAB-003, AC-LAB-016 | Integration | Planned |
| TC-LAB-018 | Negative | So sánh run chưa xong / không tương thích | 1 run `RUNNING`; 2 run khác dataset | API-LAB-016 | `RUNNING` → 422 `LAB_COMPARE_RUN_NOT_COMPLETED`; khác dataset → 200 `comparable=false` + `diffs` | FEAT-LAB-011, BR-LAB-012, AC-LAB-014 | Integration | Planned |
| TC-LAB-019 | Negative | Tham số dataset vượt giới hạn | — | `seats=100001` | 422 `LAB_DATASET_PARAMS_INVALID` | FEAT-LAB-002 | Integration | Planned |
| TC-LAB-020 | Negative | Purge rồi chạy với dataset | Dataset `READY` không có run hoạt động | Purge → tạo run với dataset đó | Purge 202 → `PURGED`, metadata còn; tạo run → 409 `LAB_DATASET_NOT_READY` | FEAT-LAB-002, BR-LAB-014, EC-LAB-005, AC-LAB-004 | Integration | Planned |
| TC-LAB-021 | Boundary | Kích thước dataset biên | — | `seats` = 50.000, 100.000, 100.001 | 202, 202, 422 | FEAT-LAB-002, BR-LAB-014, AC-LAB-003 | Integration | Planned |
| TC-LAB-022 | Boundary | Thời lượng tối đa | SOAK | `durationMinutes` 480 và 481; runner chạy quá giờ | 480 OK, 481 → 422 `LAB_DURATION_EXCEEDED`; runner quá giờ → `FAILED` (`DURATION_EXCEEDED`) | FEAT-LAB-006, BR-LAB-019, EC-LAB-013 | Integration | Planned |
| TC-LAB-023 | Boundary | 6 và 7 vé/đơn dưới tải | Scenario CONCURRENCY | 1.000 VU đặt 6 vé, 1.000 VU đặt 7 vé | 6 → thành công theo ghế còn; 7 → 100% bị từ chối với mã lỗi của BKG; không đơn nào > 6 vé | FEAT-LAB-007 | Performance | Planned |
| TC-LAB-024 | Permission | Role ngoài LAB | Customer, Organizer, Staff, Accountant, Venue Manager | Gọi API-LAB-001, 009, 011 | 403 | FEAT-LAB-001, AC-LAB-021 | Integration | Planned |
| TC-LAB-025 | Permission | Analyst chỉ BENCHMARK | Analyst nền tảng; Analyst tổ chức | Tạo LOAD, tạo BENCHMARK | Nền tảng: LOAD 403, BENCHMARK 201; tổ chức: cả hai 403 | FEAT-LAB-001, FEAT-LAB-009, AC-LAB-021 | Integration | Planned |
| TC-LAB-026 | Permission | Tự duyệt run phá hủy | Super Admin tạo run STRESS trên `perf-lab` | Chính người đó duyệt approval request `LAB_RUN` trên engine phê duyệt MOD-01 | Engine từ chối (mã lỗi của MOD-01); run vẫn `PENDING`; Super Admin khác duyệt → LAB nhận `identity.approval.approved`, `approval_status=APPROVED` | FEAT-LAB-004, BR-LAB-013, AC-LAB-019 | Integration | Planned |
| TC-LAB-027 | Permission | Admin chỉ đọc | Admin | Đọc run, xuất báo cáo, tạo run | Đọc/xuất 200; tạo run 403 | FEAT-LAB-010, AC-LAB-021 | Integration | Planned |
| TC-LAB-028 | Permission | Tách token runner và user | Token runner; token Operator | Runner gọi API-LAB-009; Operator gọi API-LAB-015; runner env A gửi cho run env B | 403; 403; 403 `LAB_RUNNER_SCOPE_MISMATCH` | FEAT-LAB-010, AC-LAB-026 | Integration | Planned |
| TC-LAB-029 | Business rule | Module tắt ở production | Khởi động app với `APP_ENV=production` | Gọi `/api/v1/lab/scenarios`; mở `/ops/lab` | 404; route UI không tồn tại | FEAT-LAB-003, BR-LAB-001, AC-LAB-018 | Integration | Planned |
| TC-LAB-030 | Business rule | Chờ duyệt và hết hạn duyệt | Run SOAK trên `perf-lab` | Tạo run; không duyệt; tua đồng hồ 24 h | `PENDING` → runner không nhận; sau 24 h `EXPIRED`, run `CANCELLED` (`cancel_reason=APPROVAL_EXPIRED`), approval request được rút ở engine MOD-01 | FEAT-LAB-006, BR-LAB-013, EC-LAB-012, AC-LAB-019 | Integration | Planned |
| TC-LAB-031 | Business rule | Khóa môi trường | 2 run LOAD cùng `perf-lab` | Tạo song song | Đúng 1 `RUNNING`, run kia `CREATED` xếp hàng; với `failIfBusy=true` → 409 | FEAT-LAB-003, BR-LAB-008, EC-LAB-009, AC-LAB-020 | Integration | Planned |
| TC-LAB-032 | Business rule | Loại warm-up | Chunk với latency rất cao trong 60 s đầu | Tính metric | p95 không chứa mẫu warm-up | FEAT-LAB-010, BR-LAB-009 | Unit | Planned |
| TC-LAB-033 | Business rule | Bão hòa generator | Chunk CPU generator 95% trong 20% thời gian | Tính verdict | `generatorSaturated=true`, verdict `INCONCLUSIVE` dù ngưỡng đạt | FEAT-LAB-010, BR-LAB-018, EC-LAB-001, AC-LAB-013 | Unit | Planned |
| TC-LAB-034 | Business rule | Cờ chạy chung máy | `machineConfig` cùng host cho SUT và generator | Ingest + export | `colocated=true`, báo cáo có cảnh báo R07 | FEAT-LAB-012, BR-LAB-005, EC-LAB-002, AC-LAB-024 | Unit | Planned |
| TC-LAB-035 | Business rule | Quy mô đo < mục tiêu | `measuredScale` 5.000, mục tiêu 50.000; có số quy đổi | Export | Ba cột tách biệt; verdict mục tiêu `NOT_VERIFIED`; số quy đổi gắn `measured=false` + phương pháp | FEAT-LAB-012, BR-LAB-004, EC-LAB-010, AC-LAB-017 | Unit | Planned |
| TC-LAB-036 | Business rule | Retention artifact | Run 31 ngày tuổi, không baseline; một baseline cũ | Chạy job | Artifact thô run thường bị xóa (API-LAB-014 → 410), tóm tắt còn; baseline giữ nguyên | FEAT-LAB-010, BR-LAB-015 | Integration | Planned |
| TC-LAB-037 | Integration | Benchmark trong CI | Workflow GitHub Actions + Testcontainers | Mở PR mẫu | Kết quả ingest (hoặc artifact JSON), bình luận PR có Δ so baseline | FEAT-LAB-009, FEAT-LAB-011, AC-LAB-012 | Integration | Planned |
| TC-LAB-038 | Integration | Cô lập ghi dữ liệu | DB role `lab_writer` | Thử INSERT vào schema `sim` và bảng vận hành ngoài dataset generator | Bị từ chối | FEAT-LAB-002, BR-LAB-002 | Integration | Planned |
| TC-LAB-039 | Integration | Kiểm tra tất định engine TWN | Engine MOD-19, seed 42 | Benchmark 5 lần | 5 `resultHash` giống nhau, ghi `benchmark_results` | FEAT-LAB-009, BR-LAB-011, AC-LAB-012 | Integration | Planned |
| TC-LAB-040 | Concurrency | Hoàn tiền hàng loạt 10.000 giao dịch | Dataset 10.000 đơn `PAID` (mục tiêu) | Batch refund + 500 yêu cầu hoàn đơn lẻ trùng đơn song song | Không đơn nào hoàn vượt số đã trả (INV-005); không refund trùng; số refund `SUCCEEDED` khớp | FEAT-LAB-007, BR-LAB-007, AC-LAB-025 | Performance | Planned |
| TC-LAB-041 | Concurrency | Tạo run idempotent | — | 10 request song song cùng `Idempotency-Key` | Đúng 1 run | FEAT-LAB-003, AC-LAB-026 | Integration | Planned |
| TC-LAB-042 | Concurrency | Chunk trùng/đến lại | Run `RUNNING` | Gửi lại chunk `chunkSeq` cũ, gửi `FINISHED` hai lần | `duplicate=true`; không nhân đôi `benchmark_results` | FEAT-LAB-010, EC-LAB-004, AC-LAB-026 | Integration | Planned |
| TC-LAB-043 | Recovery | Runner mất | Run `RUNNING` | Dừng runner | Sau 60 s `FAILED` (`RUNNER_LOST`), `partial=true`, teardown `PENDING_MANUAL`, môi trường bị chặn đến khi xác nhận | FEAT-LAB-010, BR-LAB-006, EC-LAB-003, AC-LAB-022 | Integration | Planned |
| TC-LAB-044 | Recovery | Abort run | Run `RUNNING` và một run `CREATED` | Abort cả hai | `RUNNING` → `CANCELLED`, k6 dừng, khóa nhả sau teardown; `CREATED` → `CANCELLED` (`cancel_reason=ABORTED_BEFORE_START`) | FEAT-LAB-003, BR-LAB-006, AC-LAB-023 | Integration | Planned |
| TC-LAB-045 | Recovery | Khởi động lại PostgreSQL có tải | Scenario FAILURE `DB_RESTART` (bước 2) | Chạy | Sau phục hồi: 0 ghế bán trùng, outbox giao hết, không vé không có đơn; ghi `recoveryTimeSeconds` | FEAT-LAB-008, BR-LAB-007, BR-LAB-017, AC-LAB-011 | Integration | Planned |
| TC-LAB-046 | Performance | Ingest không nghẽn | Runner gửi chunk lớn (≈ 1 MB) liên tục | Đo thời gian xử lý API-LAB-015 | Không chunk nào bị mất; payload > 1 MB → 413 | FEAT-LAB-010 | Performance | Planned |
| TC-LAB-047 | Performance | Spike 200.000 truy cập (mục tiêu) | Hạ tầng có thể không đủ | Chạy ở quy mô lớn nhất khả thi | Báo cáo quy mô đo thực; nếu < 200.000 → `NOT_VERIFIED` + quy đổi tách riêng | FEAT-LAB-005, BR-LAB-004, AC-LAB-007, AC-LAB-017 | Performance | Planned |
| TC-LAB-048 | Business rule | Baseline không hợp lệ | Run `dirty=true`; run `INCONCLUSIVE` | Promote | 422 `LAB_BASELINE_NOT_ELIGIBLE` | FEAT-LAB-011, BR-LAB-016, EC-LAB-006, AC-LAB-015 | Integration | Planned |
| TC-LAB-049 | Business rule | Teardown | Run concurrency tạo hold treo, hủy giữa chừng | Kết thúc run | Hold tổng hợp bị hủy, `teardownStatus=DONE`; teardown lỗi → run kế tiếp trên môi trường bị chặn | FEAT-LAB-007, BR-LAB-020, EC-LAB-008 | Integration | Planned |
| TC-LAB-050 | Negative | `userMix` không hợp lệ | Operator | Lưu scenario với tổng 90% và với persona `VIP_BUYER` | 422 `LAB_PERSONA_MIX_INVALID` cả hai | FEAT-LAB-013, BR-LAB-021, AC-LAB-027 | Integration | Planned |
| TC-LAB-051 | Positive | Gán persona tất định | `userMix` 40/30/20/10, seed 99 | Sinh lịch persona hai lần | Hai lịch giống hệt; tỷ lệ thực tế trong ±1 VU mỗi persona | FEAT-LAB-013, BR-LAB-021, AC-LAB-027 | Unit | Planned |
| TC-LAB-052 | Positive | Bỏ giỏ hàng không để lại ghế kẹt | `CART_ABANDONER` 30% (`TIMEOUT` và `RELEASE`) | Chạy load nhỏ, chờ TTL + grace | 0 ghế `HELD`/`PAYMENT_PENDING` từ hold bị bỏ; số `RELEASED`/`EXPIRED` khớp số persona | FEAT-LAB-013, BR-LAB-025, AC-LAB-028 | Integration | Planned |
| TC-LAB-053 | Positive | Thanh toán thất bại qua cổng mô phỏng | `PAYMENT_FAILER` 20%, `retries=1` | Chạy | Payment `FAILED` sinh bởi cổng mô phỏng; đơn thất bại không có vé; tỷ lệ quan sát được báo cáo; môi trường thiếu điều khiển → 422 `LAB_PROVIDER_CONTROL_UNAVAILABLE` | FEAT-LAB-013, BR-LAB-022, AC-LAB-029 | Integration | Planned |
| TC-LAB-054 | Boundary | Kích thước nhóm | `GROUP_BUYER` | `groupSize` = 3, 6, 7 | 3 và 6 lưu được; 7 → 422 `LAB_GROUP_SIZE_EXCEEDED`; sau run không đơn nào > 6 vé | FEAT-LAB-013, BR-LAB-021, AC-LAB-030 | Integration | Planned |
| TC-LAB-055 | Positive | Đường cong quy mô | `SCALABILITY` `LOAD`, 3 điểm | Chạy trên môi trường tạm | 3 nhóm kết quả `scale_label` riêng, warm-up riêng; `scalingEfficiency` tính trên điểm đo thật | FEAT-LAB-014, BR-LAB-023, AC-LAB-031 | Integration | Planned |
| TC-LAB-056 | Boundary | Số điểm quy mô | — | `points` 2, 3, 6, 7 phần tử; dãy không tăng | 2 và 7 → 422 `LAB_SCALE_POINTS_INVALID`; 3, 6 → 201; dãy không tăng → 422 | FEAT-LAB-014, BR-LAB-023, AC-LAB-031 | Integration | Planned |
| TC-LAB-057 | Business rule | Tăng replica cần duyệt | `SCALABILITY` `SUT_REPLICAS` trên `perf-lab` | Tạo run; duyệt; chạy | `PENDING` tới khi duyệt; sau run số replica về ban đầu (`teardownStatus=DONE`) | FEAT-LAB-014, BR-LAB-013, BR-LAB-023, AC-LAB-032 | Integration | Planned |
| TC-LAB-058 | Performance | Hủy sự kiện + hoàn tiền hàng loạt | Dataset sự kiện có N đơn `PAID` (mục tiêu 10.000; trong test chạy quy mô khả thi), `syntheticActors` | Fault `EVENT_CANCEL_BULK_REFUND` + 500 yêu cầu hoàn đơn lẻ trùng đơn | Mỗi đơn hoàn đúng một lần; INV-005; vé `REVOKED`; 0 bút toán trùng; `refund_batch_completion_s` ghi lại; quy mô < mục tiêu → `NOT_VERIFIED` | FEAT-LAB-015, BR-LAB-024, AC-LAB-033 | Performance | Planned |
| TC-LAB-059 | Negative | Fault nghiệp vụ ngoài dataset | Sự kiện không mang `lab_dataset_id` của run | Tạo run với `eventRef` đó | 422 `LAB_FAULT_TARGET_NOT_IN_DATASET`; 0 request hủy | FEAT-LAB-015, BR-LAB-024, AC-LAB-034 | Integration | Planned |
| TC-LAB-060 | Recovery | Server API khởi động lại | Tải đặt vé; `API_RESTART` `KILL` tại t=120 s | Chạy | 0 hold/đơn/payment trùng sau retry cùng `Idempotency-Key`; WS kết nối lại; `recoveryTimeSeconds` có giá trị | FEAT-LAB-008, BR-LAB-017, AC-LAB-035 | Integration | Planned |
| TC-LAB-061 | Recovery | Cổng thanh toán chậm | `PAYMENT_GATEWAY_SLOW` `delayMs` lớn hơn TTL còn lại của một phần hold | Chạy, chờ TTL + grace | Không ghế `PAYMENT_PENDING` quá TTL + grace; thanh toán về muộn xử lý theo WF14, 0 bán trùng | FEAT-LAB-008, BR-LAB-022, AC-LAB-036 | Integration | Planned |
| TC-LAB-062 | Concurrency | Webhook gửi nhiều lần | `WEBHOOK_DUPLICATE` `copies=5`, `shuffle=true` | Chạy luồng thanh toán | ≤ 1 payment `SUCCEEDED`/đơn; 0 bút toán trùng; 0 vé trùng | FEAT-LAB-008, BR-LAB-022, AC-LAB-037 | Integration | Planned |
| TC-LAB-063 | Recovery | Tồn đọng hàng đợi | `QUEUE_BACKLOG` 300 s khi có tải | Chạy | `backlog_peak`, `backlog_drain_s` ghi lại; số event giao = số dòng outbox; không vé/thông báo trùng | FEAT-LAB-008, BR-LAB-017, AC-LAB-038 | Integration | Planned |
| TC-LAB-064 | Business rule | Bộ đếm tính đúng phát hiện vi phạm | DB thử nghiệm của chính LAB được cài sẵn dòng vi phạm (2 hold hiệu lực cùng ghế; 2 payment `SUCCEEDED` cùng đơn) | Chạy bộ lấy mẫu | `double_sold_seats=1`, `duplicate_payments=1`, verdict `FAIL`, bằng chứng chứa đúng ID, event `lab.run.correctness_violated` | FEAT-LAB-016, BR-LAB-025, AC-LAB-039 | Integration | Planned |
| TC-LAB-065 | Unit | Truy vấn tính đúng lỗi | Truy vấn ném timeout | Tính verdict | Bộ đếm `null` + "Không đo được"; verdict `INCONCLUSIVE` dù mọi ngưỡng đạt | FEAT-LAB-016, BR-LAB-025, AC-LAB-040 | Unit | Planned |
| TC-LAB-066 | Positive | Throughput nghiệp vụ | Run LOAD có luồng đặt vé | Chạy, đối chiếu DB SUT | `throughput_*` có giá trị, khác RPS; tổng giao dịch khớp số dòng tạo trong SUT | FEAT-LAB-010, AC-LAB-041 | Integration | Planned |
| TC-LAB-067 | Positive | Báo cáo trước/sau tối ưu | 2 run `BEFORE`, 2 run `AFTER` cùng scenario version + dataset | API-LAB-026 `md`; thử lại với một run ở cả hai nhóm | File có `optimizationRef`, trung vị nhóm, Δ/Δ%, bộ đếm tính đúng; nhóm giao nhau → 422 `LAB_COMPARE_LABELS_INVALID` | FEAT-LAB-011, BR-LAB-012, AC-LAB-042 | Integration | Planned |
| TC-LAB-068 | Positive | Dataset nhiều trạng thái | `seatStateMix` BLOCKED 2%, MAINTENANCE 1%, RESERVED 5%; `orderMix` PAID 1.000, CANCELLED 100 | Sinh dataset | Số ghế mỗi trạng thái đúng (làm tròn tất định); đơn tạo qua luồng thật; bộ đếm tính đúng trên dataset = 0 | FEAT-LAB-002, BR-LAB-026, AC-LAB-043 | Integration | Planned |
| TC-LAB-069 | Negative | Trạng thái động trong `seatStateMix` | — | `seatStateMix` có `SOLD` 10%; `ticketTypes` = 9 | 422 `LAB_SEAT_STATE_MIX_INVALID`; 422 `LAB_DATASET_PARAMS_INVALID` | FEAT-LAB-002, BR-LAB-026, AC-LAB-043 | Integration | Planned |
| TC-LAB-070 | Integration | Phê duyệt qua engine MOD-01 | Run SOAK trên `perf-lab` | Engine phát `identity.approval.approved`; run khác nhận `identity.approval.rejected` | Run 1 `approval_status=APPROVED`, runner nhận được; run 2 `CANCELLED` (`APPROVAL_REJECTED`); event trùng (giao lại) không đổi kết quả | FEAT-LAB-004, FEAT-LAB-006, BR-LAB-013, AC-LAB-019 | Integration | Planned |

## Tổng hợp theo loại

| Loại | TC |
|---|---|
| Positive | 001–014, 051, 052, 053, 055, 066, 067, 068 |
| Negative | 015–020, 050, 059, 069 |
| Boundary | 021–023, 054, 056 |
| Permission | 024–028 |
| Business rule | 029–036, 048, 049, 057, 064 |
| Integration | 037–039, 070 |
| Unit (tính đúng) | 065 |
| Concurrency | 040–042, 062 |
| Recovery | 043–045, 060, 061, 063 |
| Performance | 046, 047, 058 (và 007, 008, 023 chạy bằng k6 ở quy mô lớn) |

## Kiểm thử xuyên module do module này điều phối

Các mã GEN tách khỏi thống kê TC riêng của module. Dùng dữ liệu thử cô lập. Đối chiếu toàn bộ điều kiện trong [NFR](../../04-requirements/non-functional-requirements.md) và [SEC](../../15-security/security-requirements.md). Ghi rõ SHA, môi trường, log và kết quả thực đo. Tải quy đổi không chứng minh đạt tải mục tiêu.

| Mã | Liên kết | Thiết lập và thao tác | Kỳ vọng | Trạng thái |
|---|---|---|---|---|
| TC-GEN-001 | NFR-002 | Render 50.000 ghế rồi pan và zoom trên máy tham chiếu | Ghi cấu hình, lần đầu ≤ 2 s, tương tác ≥ 30 fps | Planned |
| TC-GEN-002 | NFR-004 | Chạy gợi ý nhóm 1–6 người trên 50.000 ghế | Đo riêng từng cỡ nhóm, p95 ≤ 200 ms, không trả ghế không hợp lệ | Planned |
| TC-GEN-003 | NFR-005 | Chạy phân bổ nhiều nhóm rồi ép solver chạm hạn | Trong hạn cấu hình trả lời khả thi, nếu hết ngân sách solver dùng greedy và ghi lý do | Planned |
| TC-GEN-004 | NFR-006 | Đóng khu chứa 500 rồi 5.000 ghế với tập ghế thay thế khả thi | Có ít nhất một phương án hợp lệ được chấm điểm trong 60 s | Planned |
| TC-GEN-005 | NFR-007 | Hoàn 10.000 khoản, làm lỗi tạm một phần rồi chạy lại | Hoàn tất trong 30 phút, chỉ thử lại FAILED, không trùng bút toán | Planned |
| TC-GEN-006 | NFR-008, NFR-045 | Tạo 50.000 ghế, 8 hạng, chạy tải NFR-001 và báo giá 6 vé | Giữ ngưỡng NFR-001, p95 báo giá ≤ 150 ms và tổng hợp 8 trạng thái ≤ 500 ms, chú giải có ký hiệu ngoài màu | Planned |
| TC-GEN-007 | NFR-009, SEC-014 | Mô phỏng 200.000 khách vào phòng chờ, thử dùng admission token sai phiên | p95 vào hàng ≤ 1 s, chỉ phiên hợp lệ đi tiếp theo tốc độ cấu hình | Planned |
| TC-GEN-008 | NFR-010, NFR-012 | Tạo 50.000 kết nối HTTP và WS trong cửa sổ mở bán | Lỗi kết nối ≤ 1%, ít nhất 99,5% request thành công hoặc có lỗi nghiệp vụ hợp lệ. Báo riêng timeout và 5xx | Planned |
| TC-GEN-009 | NFR-011, NFR-015 | Đồng bộ 10.000 yêu cầu khác người dùng giữ cùng ghế, cho bên thắng thanh toán, phát lại sự kiện | Một thành công, 9.999 phản hồi 409 BKG_SEAT_UNAVAILABLE, 0 response 5xx, có barrier và log chồng lấp. Sau xử lý chỉ một chủ và một vé hợp lệ | Planned |
| TC-GEN-010 | NFR-013 | Dừng worker và cache nếu dùng, giữ ghế rồi khởi động lại sau TTL | PostgreSQL không bán trùng, giải phóng hold hết hạn sau phục hồi, ghi độ trễ | Planned |
| TC-GEN-027 | NFR-044 | Đối chiếu báo cáo hai lần chạy với manifest và thử bỏ seed | Ghi máy, dataset, seed, commit, cách quy đổi. Báo cáo thiếu trường bị loại | Planned |

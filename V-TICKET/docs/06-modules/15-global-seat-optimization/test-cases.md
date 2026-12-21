# Test Cases — MOD-15 GSO

> **Dự kiến, chưa thực thi.** Cột "Kết quả thực tế" chỉ được điền khi đã chạy và có bằng chứng.
> Công cụ: Jest (unit/property), Testcontainers PostgreSQL (integration), Playwright (E2E), k6 (tải), runner Python + OR-Tools (đối chiếu).
> Chiến lược chung: [test-strategy.md](../../14-testing/test-strategy.md), [concurrency-testing.md](../../14-testing/concurrency-testing.md), [performance-testing.md](../../14-testing/performance-testing.md).

## 1. Phân bố theo loại

| Loại | TC |
|---|---|
| Positive | 001, 010, 015, 019, 023, 029, 045, 051, 067, 069, 077, 084, 085 |
| Negative | 002, 003, 004, 006, 009, 011, 016, 039, 052, 072, 073, 078, 080 |
| Boundary | 007, 013, 021, 022, 028, 070 |
| Permission | 008, 043, 044, 048, 050, 058, 060, 068, 075 |
| Business rule | 012, 014, 017, 018, 020, 024, 025, 026, 027, 030, 031, 033, 034, 035, 036, 038, 049, 053, 061, 062, 063, 064, 071, 074, 076, 079, 081, 082 |
| Integration | 032, 037, 040, 055, 065, 066, 083 |
| Concurrency | 005, 046, 059 |
| Recovery | 042, 047, 054 |
| Performance | 041, 056, 057 |

## 2. Danh sách

| TC | Loại | Mô tả / Bước | Dữ liệu | Kết quả mong đợi | Feature | BR | AC | Trạng thái |
|---|---|---|---|---|---|---|---|---|
| TC-GSO-001 | Positive | Gửi yêu cầu hợp lệ vào batch OPEN | quantity 4, tier Standard, budget 4.000.000 | 201, item `QUEUED`, rank = 1 | FEAT-GSO-001 | BR-GSO-001 | AC-GSO-001 | ⬜ Planned |
| TC-GSO-002 | Negative | Gửi khi batch `CLOSED` | batch CLOSED | 409 `GSO_BATCH_NOT_OPEN`, 0 bản ghi mới | FEAT-GSO-001 | BR-GSO-001 | AC-GSO-002 | ⬜ Planned |
| TC-GSO-003 | Negative | Gửi khi performance `SALES_PAUSED` | performance SALES_PAUSED | 409 `GSO_PERFORMANCE_NOT_ON_SALE` | FEAT-GSO-001 | BR-GSO-001 | AC-GSO-002 | ⬜ Planned |
| TC-GSO-004 | Negative | Gửi lần 2 với key khác | đã có item QUEUED | 409 `GSO_DUPLICATE_REQUEST` | FEAT-GSO-001 | BR-GSO-002 | AC-GSO-003 | ⬜ Planned |
| TC-GSO-005 | Concurrency | 10 request song song cùng `Idempotency-Key` từ 2 thiết bị | cùng user | Đúng 1 item; mọi response trả cùng `itemId` | FEAT-GSO-001 | BR-GSO-002 | AC-GSO-003 | ⬜ Planned |
| TC-GSO-006 | Negative | Gửi khi đang có hold CUSTOMER ACTIVE cùng suất | hold ACTIVE | 409 `GSO_ACTIVE_HOLD_EXISTS` | FEAT-GSO-001 | BR-GSO-002 | AC-GSO-003 | ⬜ Planned |
| TC-GSO-007 | Boundary | quantity = 0, 1, 6, 7 (`order.max_tickets=6`); accessibilityCount > quantity | — | 0 → 422; 1 → 201; 6 → 201; 7 → 422 `GSO_QUANTITY_OUT_OF_RANGE`; access > qty → 422 | FEAT-GSO-001 | BR-GSO-003 | AC-GSO-001 | ⬜ Planned |
| TC-GSO-008 | Permission | Guest (không token) gọi API-GSO-001 | — | 401 | FEAT-GSO-001 | BR-GSO-001 | AC-GSO-001 | ⬜ Planned |
| TC-GSO-009 | Negative | WRM bật, không gửi admission token / token hết hạn | — | 403 `GSO_ADMISSION_REQUIRED` | FEAT-GSO-001 | BR-GSO-032 | AC-GSO-035 | ⬜ Planned |
| TC-GSO-010 | Positive | Rút yêu cầu khi batch OPEN | item QUEUED | 204, `WITHDRAWN`; gửi lại được | FEAT-GSO-001 | BR-GSO-002 | AC-GSO-004 | ⬜ Planned |
| TC-GSO-011 | Negative | Rút khi batch CLOSED | item QUEUED, batch CLOSED | 409 `GSO_ITEM_NOT_WITHDRAWABLE` | FEAT-GSO-001 | BR-GSO-001 | AC-GSO-004 | ⬜ Planned |
| TC-GSO-012 | Business rule | Batch window 60s; gửi tại t=59.9s và t=60.0s (đồng hồ server giả lập) | — | t=59.9 nhận; t=60.0 vào batch kế tiếp; batch CLOSED đúng 1 lần | FEAT-GSO-001 | BR-GSO-004 | AC-GSO-005 | ⬜ Planned |
| TC-GSO-013 | Boundary | `batch_max_requests = 3`; gửi 4 yêu cầu | 4 user | 3 item batch 1 (CLOSED), item 4 vào batch 2 (rollover) | FEAT-GSO-001 | BR-GSO-004 | AC-GSO-005 | ⬜ Planned |
| TC-GSO-014 | Business rule | PATCH cấu hình batch OPEN | — | 409 `GSO_CONFIG_LOCKED`, `config` không đổi | FEAT-GSO-001 | BR-GSO-024 | AC-GSO-006 | ⬜ Planned |
| TC-GSO-015 | Positive | Property test: 1.000 snapshot ngẫu nhiên (seed cố định) × nhóm ngẫu nhiên → kiểm tra mọi ứng viên | N 200–2.000, k 1–6 | 100% ứng viên thỏa ràng buộc cứng, ≤ M | FEAT-GSO-002 | BR-GSO-005, BR-GSO-007, BR-GSO-010 | AC-GSO-007 | ⬜ Planned |
| TC-GSO-016 | Negative | Nhóm 6 vé tier VIP, VIP chỉ còn 4 ghế | — | `UNASSIGNED/NO_FEASIBLE_BLOCK`; nhóm khác vẫn được gán | FEAT-GSO-002 | BR-GSO-007 | AC-GSO-008 | ⬜ Planned |
| TC-GSO-017 | Business rule | Nhóm cần 1 ghế accessible + nhóm thường; policy release=false | 2 ghế accessible | Ghế accessible chỉ xuất hiện trong ứng viên nhóm cần tiếp cận | FEAT-GSO-002 | BR-GSO-029 | AC-GSO-007 | ⬜ Planned |
| TC-GSO-018 | Business rule | Đưa vào validator lời giải giả có ghế trùng giữa 2 nhóm / ghế thuộc performance khác | — | Validator fail, run bị loại, không commit | FEAT-GSO-003 | BR-GSO-006, BR-GSO-018, BR-GSO-026, BR-GSO-031 | AC-GSO-009 | ⬜ Planned |
| TC-GSO-019 | Positive | Batch 50 nhóm trên sơ đồ 2.000 ghế | seed 42 | `SOLVED`, validator pass, mọi item ASSIGNED/UNASSIGNED có lý do | FEAT-GSO-003 | BR-GSO-006 | AC-GSO-009 | ⬜ Planned |
| TC-GSO-020 | Business rule | Property: F(localSearch) ≥ F(greedy) trên 500 instance | seed 1..500 | Bất đẳng thức đúng 100% | FEAT-GSO-003 | BR-GSO-011 | AC-GSO-010 | ⬜ Planned |
| TC-GSO-021 | Boundary | Batch đóng với 0 item | — | `FINALIZED`, không tạo run | FEAT-GSO-003 | BR-GSO-004 | AC-GSO-009 | ⬜ Planned |
| TC-GSO-022 | Boundary | Batch 1 nhóm | — | Khối gán = top-1 của `findCandidateBlocks` | FEAT-GSO-003 | BR-GSO-010 | AC-GSO-010 | ⬜ Planned |
| TC-GSO-023 | Positive | Dataset thủ công 100 ghế, lời giải gán 80 | — | occupancyRate = 0.80 | FEAT-GSO-004 | BR-GSO-011 | AC-GSO-011 | ⬜ Planned |
| TC-GSO-024 | Business rule | Trọng số Σ = 1.1; λ = −0.1 | — | 422 `GSO_WEIGHTS_INVALID` | FEAT-GSO-004 | BR-GSO-011 | AC-GSO-012 | ⬜ Planned |
| TC-GSO-025 | Business rule | Dataset thủ công có 2 lời giải tối ưu cục bộ (ít ghế–nhiều sat / nhiều ghế–ít sat); chạy với occupancy 0.6 và 0.1 | — | occupancy 0.6 chọn lời giải nhiều ghế hơn | FEAT-GSO-004 | BR-GSO-011 | AC-GSO-012 | ⬜ Planned |
| TC-GSO-026 | Business rule | So sánh giá/tier của kết quả với snapshot | 200 instance | Giá không đổi, tier ∈ tierIds, revenuePotential = Σ giá | FEAT-GSO-005 | BR-GSO-012 | AC-GSO-013 | ⬜ Planned |
| TC-GSO-027 | Business rule | allowSplit=false, chỉ còn đoạn 3+3 cho nhóm 6 | — | `UNASSIGNED/NO_CONTIGUOUS_BLOCK` | FEAT-GSO-006 | BR-GSO-009, BR-GSO-010 | AC-GSO-014 | ⬜ Planned |
| TC-GSO-028 | Boundary | allowSplit=true; đoạn 2+2+2 (3 phần); đoạn 3+3 khác section; đoạn 3+3 hàng liền kề lệch 2 cột; lệch 3 cột | — | Chỉ case "hàng liền kề lệch ≤ 2" được gán | FEAT-GSO-006 | BR-GSO-009 | AC-GSO-015 | ⬜ Planned |
| TC-GSO-029 | Positive | So sánh `metrics.orphanSeats` với `countOrphans` độc lập | 100 instance | Bằng nhau 100% | FEAT-GSO-007 | BR-GSO-013 | AC-GSO-016 | ⬜ Planned |
| TC-GSO-030 | Business rule | `max_orphans_created_per_group = 0` | hàng 7 ghế, nhóm 6 | Không gán khối để lại 1 ghế lẻ; nhóm `UNASSIGNED/ORPHAN_LIMIT` nếu không còn khối | FEAT-GSO-007 | BR-GSO-013 | AC-GSO-016 | ⬜ Planned |
| TC-GSO-031 | Business rule | Property: ngân sách ngẫu nhiên, 1.000 instance, mọi thuật toán | — | 0 vi phạm ngân sách | FEAT-GSO-008 | BR-GSO-008 | AC-GSO-017 | ⬜ Planned |
| TC-GSO-032 | Integration | Sau SOLVED, tăng giá 1 ghế qua stub PRC; commit | Testcontainers | Item `CONFLICTED` → repair; không hold vượt ngân sách | FEAT-GSO-008 | BR-GSO-008, BR-GSO-019 | AC-GSO-018 | ⬜ Planned |
| TC-GSO-033 | Business rule | Instance thiết kế để LS muốn hy sinh nhóm rank 1 cho 2 nhóm rank sau | — | inversion = 0; move bị từ chối | FEAT-GSO-009 | BR-GSO-014 | AC-GSO-019 | ⬜ Planned |
| TC-GSO-034 | Business rule | floor 0.5; instance LS muốn đẩy một nhóm xuống sat 0.3 | — | Mọi nhóm ASSIGNED có sat ≥ 0.5 | FEAT-GSO-009 | BR-GSO-015 | AC-GSO-020 | ⬜ Planned |
| TC-GSO-035 | Business rule | Batch LOTTERY: cố cấu hình inversion=5, cố sửa rank | — | Cấu hình bị ép 0 / 409; rank giữ nguyên | FEAT-GSO-009 | BR-GSO-030 | AC-GSO-019 | ⬜ Planned |
| TC-GSO-036 | Business rule | Chạy 2 lần cùng snapshot/config/seed/iterations | — | Hash lời giải giống nhau; tie-break đúng (S, rank, seat id) | FEAT-GSO-010 | BR-GSO-005, BR-GSO-025 | AC-GSO-021 | ⬜ Planned |
| TC-GSO-037 | Integration | Dry-run 3 thuật toán × 3 seed, runner Python OR-Tools | dataset D2 | Báo cáo đủ chỉ số, có `gapToIlpBound` | FEAT-GSO-010 | BR-GSO-025 | AC-GSO-022 | ⬜ Planned |
| TC-GSO-038 | Business rule | Dry-run hoàn tất; spy service MOD-04; kiểm tra schema vận hành | — | 0 lời gọi tạo hold; 0 bản ghi ngoài `lab` | FEAT-GSO-010 | BR-GSO-023 | AC-GSO-023 | ⬜ Planned |
| TC-GSO-039 | Negative | Dry-run seats > `max_dry_run_seats` | — | 422 `GSO_DRY_RUN_TOO_LARGE` | FEAT-GSO-010 | BR-GSO-023 | AC-GSO-022 | ⬜ Planned |
| TC-GSO-040 | Integration | Tắt runner OR-Tools | — | Run ILP `FAILED/SOLVER_UNAVAILABLE`; GREEDY/LS vẫn có kết quả | FEAT-GSO-010 | BR-GSO-017 | AC-GSO-022 | ⬜ Planned |
| TC-GSO-041 | Performance | timeout 500 ms, instance D5 (LS chưa hội tụ) | — | Kết quả hợp lệ trước `closed_at + 1.500 ms`; `fallbackUsed` đúng | FEAT-GSO-011 | BR-GSO-016, BR-GSO-017 | AC-GSO-024 | ⬜ Planned |
| TC-GSO-042 | Recovery | Inject lỗi: LS ném lỗi, greedy ném lỗi | — | Batch `FAILED`, items `UNASSIGNED/SOLVER_FAILED`, thông báo khách | FEAT-GSO-011 | BR-GSO-017 | AC-GSO-024 | ⬜ Planned |
| TC-GSO-043 | Permission | Operator / Organizer gọi force-fallback | batch SOLVING | Operator 202 + audit; Organizer 403 | FEAT-GSO-011 | BR-GSO-017 | AC-GSO-025 | ⬜ Planned |
| TC-GSO-044 | Permission | SA cập nhật `max_timeout_ms=20000` / `50000` / version cũ; Admin cập nhật | — | 200 / 422 / 409 `GSO_VERSION_CONFLICT` / 403 | FEAT-GSO-011 | BR-GSO-016 | AC-GSO-026 | ⬜ Planned |
| TC-GSO-045 | Positive | Commit AUTO 20 item ASSIGNED (Testcontainers + BKG thật) | — | 20 hold `ALLOCATION`, ghế `HELD`, items `HELD`, TTL = 900s | FEAT-GSO-012 | BR-GSO-018, BR-GSO-019, BR-GSO-021 | AC-GSO-027 | ⬜ Planned |
| TC-GSO-046 | Concurrency | Trong lúc commit, 200 request giữ ghế thủ công (CUSTOMER) bắn vào đúng ghế đã gán | k6 / script song song | Mỗi ghế thuộc tối đa 1 hold; nhóm thua → CONFLICTED → repair/UNASSIGNED | FEAT-GSO-012 | BR-GSO-006, BR-GSO-019 | AC-GSO-028 | ⬜ Planned |
| TC-GSO-047 | Recovery | Kill worker sau khi commit 10/20 item; worker khác tiếp tục | — | Tổng 20 hold, không trùng (idempotency `gso:{batchId}:{itemId}`) | FEAT-GSO-012 | BR-GSO-019 | AC-GSO-027 | ⬜ Planned |
| TC-GSO-048 | Permission | Operator, Admin, SA gọi approve | batch PENDING_APPROVAL | 403 cả ba | FEAT-GSO-012 | BR-GSO-020, BR-GSO-026 | AC-GSO-029 | ⬜ Planned |
| TC-GSO-049 | Business rule | MANUAL, không duyệt trong 600s (đồng hồ giả lập) | — | `CANCELLED`, items `CANCELLED`, không hold | FEAT-GSO-012 | BR-GSO-020 | AC-GSO-029 | ⬜ Planned |
| TC-GSO-050 | Permission | Khách B đọc item khách A | — | 404 | FEAT-GSO-013 | BR-GSO-027 | AC-GSO-030 | ⬜ Planned |
| TC-GSO-051 | Positive | Accept → order → thanh toán mô phỏng thành công | E2E Playwright | item `ACCEPTED` → `CONVERTED` | FEAT-GSO-013 | BR-GSO-022 | AC-GSO-031 | ⬜ Planned |
| TC-GSO-052 | Negative | Accept sau khi hold hết hạn | — | 409 `GSO_HOLD_EXPIRED`, item `EXPIRED` | FEAT-GSO-013 | BR-GSO-022 | AC-GSO-031 | ⬜ Planned |
| TC-GSO-053 | Business rule | Decline 1 item, 1 item hết hạn | — | `DECLINED`/`EXPIRED`, ghế AVAILABLE, không item nào trong batch nhận lại các ghế này | FEAT-GSO-013 | BR-GSO-021, BR-GSO-022 | AC-GSO-032 | ⬜ Planned |
| TC-GSO-054 | Recovery | Kill worker khi SOLVING; lease hết hạn; worker khác chạy lại | dry-run iterations cố định | Batch SOLVED, lời giải trùng hash lần chạy không crash | FEAT-GSO-003 | BR-GSO-025 | AC-GSO-009 | ⬜ Planned |
| TC-GSO-055 | Integration | Publish `catalog.performance.sales_paused` khi batch SOLVING | — | Batch `CANCELLED`, 0 hold | FEAT-GSO-001, 012 | BR-GSO-028 | AC-GSO-034 | ⬜ Planned |
| TC-GSO-056 | Performance | N = 50.000 ghế, G = 1.000 nhóm, M = 20, timeout 5.000 ms | dataset D5 | Đo latency p50/p95, so với **mục tiêu** p95 ≤ 6.000 ms (mục tiêu nghiên cứu, chưa đạt) | FEAT-GSO-011 | BR-GSO-016 | AC-GSO-024 | ⬜ Planned |
| TC-GSO-057 | Performance | Sinh ứng viên N = 50.000, G = 5.000 | dataset D6 | Đo thời gian/bộ nhớ, kiểm chứng tăng tuyến tính theo G (xem [benchmark-plan.md](benchmark-plan.md)) | FEAT-GSO-002 | BR-GSO-005 | AC-GSO-007 | ⬜ Planned |
| TC-GSO-058 | Permission | Operator hủy có lý do; Organizer tổ chức khác hủy; Operator hủy batch COMMITTING | — | 200 + audit / 404 / 409 `GSO_BATCH_STATE_INVALID` | FEAT-GSO-003 | BR-GSO-026 | AC-GSO-033 | ⬜ Planned |
| TC-GSO-059 | Concurrency | 2.000 user gửi trong 1 giây vào 1 batch | k6 | Mỗi user ≤ 1 item; rank duy nhất liên tục; batch đóng đúng tại max | FEAT-GSO-001 | BR-GSO-002, BR-GSO-004 | AC-GSO-003 | ⬜ Planned |
| TC-GSO-060 | Permission | Analyst gọi API-GSO-012 / API-GSO-018 | — | Không có userId/email/phone, chỉ hash ẩn danh | FEAT-GSO-010 | BR-GSO-027 | AC-GSO-022 | ⬜ Planned |
| TC-GSO-061 | Business rule | `identity.user.locked` cho user có item QUEUED | — | Item `CANCELLED`, không tham gia solver | FEAT-GSO-001 | BR-GSO-002 | AC-GSO-003 | ⬜ Planned |
| TC-GSO-062 | Business rule | Ví dụ đặc tả v2: hàng A 6 ghế liền (điểm cao hơn), hàng B 4 ghế; nhóm 4 (rank 1), nhóm 6 (rank 2); chạy batch live | Dataset thủ công EX-1 | Run GREEDY `customersServed = 4`; run chọn (LOCAL_SEARCH, move EJECT) `customersServed = 10`, inversion 0, F theo [algorithms.md](algorithms.md) §11 | FEAT-GSO-003, 004 | BR-GSO-011, BR-GSO-014 | AC-GSO-036 | ⬜ Planned |
| TC-GSO-063 | Business rule | Cùng dataset EX-1 chạy dry-run `DP_SEGMENT_MATCHING`, `ILP_CPSAT`, `LARGEST_FIRST_GREEDY`, `CP_SAT_INTERVAL` | EX-1 | Cả bốn: `customersServed = 10`; ILP chứng minh tối ưu | FEAT-GSO-010 | BR-GSO-039 | AC-GSO-036, 046 | ⬜ Planned |
| TC-GSO-064 | Business rule | Property: 500 snapshot sinh ngẫu nhiên có ghế ở đủ 8 trạng thái; chạy mọi chiến lược | seed 1..500 | 0 ghế khác AVAILABLE trong ứng viên và lời giải | FEAT-GSO-002 | BR-GSO-033 | AC-GSO-039 | ⬜ Planned |
| TC-GSO-065 | Integration | Sau SOLVED, chuyển 3 ghế đã gán sang `MAINTENANCE`, `RESERVED`, `RECOVERY_HOLD` (qua service MOD-04 stub/thật); commit | Testcontainers | 3 item liên quan `CONFLICTED` → repair; trạng thái 3 ghế giữ nguyên | FEAT-GSO-012 | BR-GSO-033, BR-GSO-019 | AC-GSO-039 | ⬜ Planned |
| TC-GSO-066 | Integration | Suất có ghế SOLD/HELD/PAYMENT_PENDING; chụp `performance_seats`, `seat_holds`, `orders` trước/sau một batch đầy đủ | Testcontainers | Khác biệt duy nhất là hold `ALLOCATION` mới và ghế AVAILABLE → HELD của chúng | FEAT-GSO-003, 012 | BR-GSO-033 | AC-GSO-039 | ⬜ Planned |
| TC-GSO-067 | Positive | Phân tích kho ghế trên sơ đồ thủ công 2 section (60 ghế, trạng thái biết trước) | Dataset A-1 | `byStatus`, `occupancyRate`, histogram đoạn, `blockCapacity[1..6]`, `orphanSeats` đúng tính tay; 0 câu lệnh ghi | FEAT-GSO-014 | BR-GSO-035 | AC-GSO-040 | ⬜ Planned |
| TC-GSO-068 | Permission | Gọi API-GSO-021 với Analyst / Organizer tổ chức khác / Customer / quá rate limit | — | 200 không PII / 404 / 403 / 429 | FEAT-GSO-014 | BR-GSO-035 | AC-GSO-040 | ⬜ Planned |
| TC-GSO-069 | Positive | 30 item QUEUED (k: 1×5, 2×10, 4×10, 6×5) + lịch sử đơn | Dataset A-1 | `demand[k]` đúng; `unmetDemandEstimate[6]` = 5 − `maxServableGroups[6]` | FEAT-GSO-015 | BR-GSO-035 | AC-GSO-041 | ⬜ Planned |
| TC-GSO-070 | Boundary | Suất mới: 0 item, 0 đơn | — | 200, `insufficientData = true`, mảng rỗng | FEAT-GSO-015 | BR-GSO-035 | AC-GSO-041 | ⬜ Planned |
| TC-GSO-071 | Business rule | Khu trước 90%, khu sau 30%; 20 nhóm không chỉ định khu; `balance` 0.2 so với 0 | Dataset Z-1 | `balanceScore(0.2) ≥ balanceScore(0)`; validator pass cả hai | FEAT-GSO-016 | BR-GSO-034 | AC-GSO-042 | ⬜ Planned |
| TC-GSO-072 | Negative | `zoneTargets` = 1.2; một section thuộc hai khu; section không có trong sơ đồ | — | 422 `GSO_ZONE_TARGETS_INVALID` cả ba | FEAT-GSO-016 | BR-GSO-034 | AC-GSO-042 | ⬜ Planned |
| TC-GSO-073 | Negative | Tạo hồ sơ Σ = 0.9; `revenue` = 0.6; trọng số âm | — | 422 `GSO_WEIGHTS_INVALID` | FEAT-GSO-017 | BR-GSO-036 | AC-GSO-043 | ⬜ Planned |
| TC-GSO-074 | Business rule | Batch dùng hồ sơ P (version 1) đã OPEN; sửa P thành version 2 | — | `config` batch và `profileVersion = 1` không đổi; batch DRAFT tạo sau dùng version 2 | FEAT-GSO-017 | BR-GSO-036 | AC-GSO-043 | ⬜ Planned |
| TC-GSO-075 | Permission | Operator/Analyst tạo hồ sơ; Operator đọc; Organizer sửa hồ sơ mẫu; trùng tên | — | 403 / 200 / 409 `GSO_PROFILE_READ_ONLY` / 409 `GSO_PROFILE_NAME_TAKEN` | FEAT-GSO-017 | BR-GSO-036 | AC-GSO-043 | ⬜ Planned |
| TC-GSO-076 | Business rule | Dry-run `LIVE_INVENTORY`; spy service MOD-04; kiểm tra schema vận hành | — | 0 lời gọi tạo hold; 0 bản ghi ngoài `lab`; `expires_at` = tạo + 24 giờ | FEAT-GSO-018 | BR-GSO-037 | AC-GSO-044 | ⬜ Planned |
| TC-GSO-077 | Positive | Organizer áp dụng chiến lược LOCAL_SEARCH + hồ sơ MAX_SERVED; Analyst áp dụng | — | Batch `DRAFT` với cấu hình trùng chiến lược, `sourceDryRunId`; Analyst 403 | FEAT-GSO-018 | BR-GSO-037 | AC-GSO-044 | ⬜ Planned |
| TC-GSO-078 | Negative | Áp dụng dry-run đã quá 24 giờ (đồng hồ giả lập); áp dụng chiến lược `MCMF_ZONE_BALANCE` | — | 409 `GSO_DRY_RUN_EXPIRED`; 422 `GSO_STRATEGY_NOT_ALLOWED_LIVE` | FEAT-GSO-018 | BR-GSO-037, BR-GSO-039 | AC-GSO-044 | ⬜ Planned |
| TC-GSO-079 | Business rule | Batch FINALIZED: 2 CONVERTED, 1 DECLINED, 1 EXPIRED, 1 UNASSIGNED | — | `uplift` = run chọn − run GREEDY; tỷ lệ chuyển đổi 2/4 item HELD; `evaluation` ghi một lần | FEAT-GSO-019 | BR-GSO-038 | AC-GSO-045 | ⬜ Planned |
| TC-GSO-080 | Negative | Gọi đánh giá cho batch CLOSED; gọi hai lần sau FINALIZED | — | 409 `GSO_EVALUATION_NOT_READY`; hai lần cùng nội dung | FEAT-GSO-019 | BR-GSO-038 | AC-GSO-045 | ⬜ Planned |
| TC-GSO-081 | Business rule | Hồ sơ `REVENUE_POLICY`, 200 instance có ngân sách ngẫu nhiên; thử `revenue` = 0.5 và 0.51 | — | Giá ghế = giá snapshot, 0 vi phạm ngân sách/hạng vé; 0.5 nhận, 0.51 → 422 | FEAT-GSO-005 | BR-GSO-012, BR-GSO-036 | AC-GSO-047 | ⬜ Planned |
| TC-GSO-082 | Business rule | Cấu hình batch thật với `CP_SAT_INTERVAL`; dry-run `PARETO_EPSILON` trên D1; so `DP_SEGMENT_MATCHING`/`CP_SAT_INTERVAL` với cận trên ILP | D1 | 422 `GSO_STRATEGY_NOT_ALLOWED_LIVE`; mọi điểm Pareto không bị trội; không thuật toán nào vượt cận trên | FEAT-GSO-010 | BR-GSO-039 | AC-GSO-046 | ⬜ Planned |
| TC-GSO-083 | Integration | Publish `venue.seat_map_version.change_requested` khi batch SOLVING; publish `catalog.performance.postponed` khi batch OPEN | — | Batch `CANCELLED` (`SEAT_MAP_CHANGE_PENDING` / `PERFORMANCE_SALES_STOPPED`), 0 hold | FEAT-GSO-001, 012 | BR-GSO-028 | AC-GSO-048 | ⬜ Planned |
| TC-GSO-084 | Positive | Dataset thủ công 5 nhóm (2, 2, 3, 4, 6), lời giải gán 4 nhóm, 1 nhóm tách | — | `groupsServed = 4`, `groupsSeatedTogether = 3`, `togetherRate = 0.6` | FEAT-GSO-004, 006 | BR-GSO-011 | AC-GSO-037 | ⬜ Planned |
| TC-GSO-085 | Positive | So `orphanSeatsBefore/After` với `detectOrphans` (MOD-17) độc lập | 100 instance | Bằng nhau 100% | FEAT-GSO-007 | BR-GSO-013 | AC-GSO-038 | ⬜ Planned |

### TC-GSO-037 · Đối chiếu cận (Planned)

Theo [algorithms §6](algorithms.md), fixture hai ghế cho F=1, L=UB=650000 và gap=0. Với UB=0, L=−1 ghi chênh lệch tuyệt đối 1, gap=null. Timeout nhưng UB=100 và L=80 hợp lệ cho 0,20. Thiếu UB hoặc sai miền trả null kèm lý do. UB<L phải báo lỗi. So với vét cạn cùng C_g và cùng hệ số trên tập nhỏ.

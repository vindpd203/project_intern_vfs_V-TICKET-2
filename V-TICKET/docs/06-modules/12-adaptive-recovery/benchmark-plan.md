# Benchmark Plan — MOD-12 Adaptive Recovery Engine (RCV) / PoC-06

> **Chưa có kết quả.** File này mô tả kế hoạch đo; mọi con số mục tiêu là **target nghiên cứu**. Kết quả chỉ được ghi khi đã chạy, kèm cấu hình máy, commit và seed (mindmap gốc (đánh số cũ): "Benchmark quy đổi quy mô, ghi rõ cấu hình máy" — rủi ro R07).
> Chiến lược chung: [benchmark-strategy.md](../../11-algorithms/benchmark-strategy.md), [performance-testing.md](../../14-testing/performance-testing.md). Hạ tầng chạy: MOD-13 LAB.

## 1. Mục tiêu PoC-06

| Câu hỏi | Tiêu chí thành công (target) |
|---|---|
| Solver xử lý được 500–5.000 ghế bị ảnh hưởng trong ngân sách? | p95 thời gian ≤ 30 s ở 5.000 ghế (target, chưa đạt) |
| Cải tiến (A2/A3) tốt hơn baseline (A1) bao nhiêu? | Tổng chi phí mục tiêu giảm, tỷ lệ reallocated tăng — đo, không đặt trước con số |
| Khoảng cách với tối ưu? | Optimality gap so với ILP OR-Tools trên bộ ≤ 500 ghế |
| Tính tất định? | 100% lần chạy cùng seed cho cùng `assignmentHash` |

## 2. Bộ dữ liệu (sinh tất định bằng PRNG có seed — dùng chung generator với PoC-07)

| Kịch bản | Venue | Ghế bị ảnh hưởng | Phân bố nhóm (1/2/3/4/5/6) | Cung/cầu | Accessibility |
|---|---|---|---|---|---|
| S1 | 10.000 | 500 | 30/35/10/15/5/5 % | 3,0 | 2% |
| S2 | 10.000 | 1.000 | như S1 | 1,5 | 2% |
| S3 | 50.000 | 2.500 | như S1 | 3,0 | 2% |
| S4 | 50.000 | 5.000 | như S1 | 2,0 | 2% |
| S5 | 50.000 | 5.000 | 10/20/10/30/15/15 % (nhóm lớn) | 1,2 | 2% |
| S6 | 50.000 | 5.000 | như S1 | 0,8 (thiếu ghế) | 5% |
| S7 (đối chiếu ILP) | 2.000 | 100 / 250 / 500 | như S1 | 2,0 | 2% |

Mỗi kịch bản × 5 chiến lược × 3 thuật toán (A1, A2+A1, A3+A2) × 10 seed.

### 2.1. Kịch bản bổ sung (đặc tả v2)

| Kịch bản | Mô tả | Đo |
|---|---|---|
| S8 (ví dụ 500 ghế) | Venue 10.000 ghế, 500 ghế `SOLD` bị ảnh hưởng, dữ liệu sinh theo [kịch bản minh họa](features.md#kịch-bản-minh-họa-đặc-tả-v2-500-ghế) | Phân bố kết quả (đổi ghế/nâng hạng/hoàn tiền/yêu cầu khác) theo từng chiến lược — **không** đặt trước tỷ lệ 350/80/40/30 của đặc tả, chỉ dùng làm đối chiếu định tính |
| B-RCV-INC (tính lại tăng dần) | Plan S1 đã `EXECUTING`; 1 / 10 / 50 yêu cầu `REQUEST_ALTERNATIVE` đồng thời | Thời gian từ yêu cầu tới offer mới p95; số gán `ACCEPTED` bị thay đổi (kỳ vọng 0) |
| B-RCV-A4 (giảm sức chứa) | Venue 50.000 ghế, giảm 2% / 10% sức chứa, tỷ lệ đã bán 60% / 90% | Thời gian A4; số ghế `SOLD` bị đóng; so với tối ưu chính xác trên venue ≤ 2.000 ghế (ILP) |
| B-RCV-FRG (phạt phân mảnh) | S1 với `w_f` = 0 / 0,05 / 0,2 | Số ghế lẻ phát sinh, thay đổi `avg_satisfaction` và `total_cost_vnd` |

Các kịch bản bổ sung dùng cùng quy trình §4; kết quả ghi vào §5 khi đã chạy.

## 3. Chỉ số

| Chỉ số | Định nghĩa |
|---|---|
| `solver_ms` p50/p95/max | Thời gian SOLVE (không gồm I/O DB) |
| `reallocated_ratio` | Σ n_b được gán / N_aff |
| `group_separation_count` | Số booking có `split=true` |
| `total_cost_vnd` | Theo FEAT-RCV-009 |
| `avg_satisfaction` | Trung bình `Sat_{b,k}` |
| `objective_value` | Giá trị hàm mục tiêu |
| `optimality_gap` | (obj − obj_ILP) / obj_ILP (chỉ S7) |
| `fallback_rate` | Tỷ lệ lần chạy dùng greedy do timeout |
| `peak_memory_mb` | RSS đỉnh |
| `determinism` | Tỷ lệ hash trùng giữa các lần chạy cùng seed |

## 4. Môi trường & quy trình

| Mục | Quy định |
|---|---|
| Máy | Ghi đầy đủ CPU (model, số core), RAM, OS, phiên bản Node.js, Python/OR-Tools |
| Cô lập | Chạy solver trong process riêng, không có tải khác; 3 lần warm-up bỏ qua |
| Lặp | 10 seed × 3 lần lặp mỗi seed |
| Đầu ra | `lab.benchmark_results` (schema `lab`, INV-012) + file CSV đính kèm báo cáo |
| Tái lập | Ghi commit hash, seed, tham số K, Z_b, trọng số |
| Quy đổi | Không suy diễn kết quả máy dev thành năng lực production; ghi chú giới hạn một máy (R07) |

## 5. Bảng kết quả (để trống đến khi chạy)

| Kịch bản | Thuật toán | Chiến lược | solver_ms p95 | reallocated_ratio | gap | fallback_rate |
|---|---|---|---|---|---|---|
| — | — | — | Chưa đo | Chưa đo | Chưa đo | Chưa đo |
| S8, B-RCV-INC, B-RCV-A4, B-RCV-FRG | — | — | Chưa đo | Chưa đo | Chưa đo | Chưa đo |

## 6. Liên kết

- Test case hiệu năng: TC-RCV-050 trong [test-cases.md](test-cases.md); AC-RCV-029 trong [acceptance-criteria.md](acceptance-criteria.md). Kịch bản minh họa 500 ghế: TC-RCV-091, AC-RCV-050; tính lại tăng dần: TC-RCV-084, TC-RCV-099; A4: TC-RCV-071; phân mảnh: TC-RCV-094.
- Độ phức tạp lý thuyết: [complexity-analysis.md](complexity-analysis.md).

## Kiểm tra trước khi công bố kết quả

Đối chiếu bài toán nhỏ với tìm kiếm vét cạn. Đếm nhóm bị tách, người chưa có chỗ và chênh lệch hạng. Loại mọi phương án dùng ghế không hợp lệ trước khi so chi phí.

Lưu [bản ghi tái lập](../../11-algorithms/benchmark-strategy.md) theo NFR-044. Báo riêng trường hợp không đủ tải, hết giờ hoặc vi phạm ràng buộc. Chưa có số đo cho lần rà soát này.

# Benchmark Plan — MOD-15 GSO (PoC-05 Global Allocation)

> **Chưa có kết quả.** Mọi ngưỡng dưới đây là **mục tiêu nghiên cứu / giả thuyết**, không phải số đã đạt.
> Chiến lược chung: [benchmark-strategy.md](../../11-algorithms/benchmark-strategy.md); hạ tầng chạy và lưu kết quả: [MOD-13 Performance Lab](../13-performance-laboratory/README.md);
> kiểm thử hiệu năng: [performance-testing.md](../../14-testing/performance-testing.md).
> Rủi ro liên quan: R05 (tối ưu quá thời gian), R07 (benchmark trên một máy).

## 1. Mục tiêu PoC-05

| # | Câu hỏi cần trả lời | Quyết định phụ thuộc |
|---|---|---|
| Q1 | Local search có cải thiện occupancy/orphan/satisfaction so với greedy (≈ FCFS) đủ đáng kể để biện minh cho batch không? | Giữ tính năng batch BEST_AVAILABLE ở Phase 3 |
| Q2 | Gap của local search so với cận trên ILP là bao nhiêu? | Có cần thuật toán mạnh hơn (SA/tabu) sau PoC-05 |
| Q3 | Latency p95 với N = 50.000, G = 1.000 có nằm trong T + 1 s không? | Giá trị mặc định `gso.solver_timeout_ms`, `batch_max_requests` |
| Q4 | M nào cân bằng chất lượng/thời gian? | Mặc định `gso.candidates_per_group` |
| Q5 | Pha nào chiếm thời gian (dự đoán: chấm điểm)? | Ưu tiên tối ưu cache chữ ký / cắt tỉa |
| Q6 | Kết quả có tái lập (cùng seed → cùng hash)? | Chấp nhận thiết kế tất định |
| Q7 | `DP_SEGMENT_MATCHING` và `MCMF_ZONE_BALANCE` đạt chất lượng gần ILP với thời gian ngắn hơn đủ để đưa vào nhóm chiến lược live? | Mở rộng tập live của BR-GSO-039 (cần ADR) |
| Q8 | Mất mát do giới hạn M (so `CP_SAT_INTERVAL` không giới hạn M với `ILP_CPSAT` trên C_g) là bao nhiêu? | Mặc định `gso.candidates_per_group` |
| Q9 | Trọng số `balance` > 0 làm giảm bao nhiêu khách được phục vụ (đánh đổi cân bằng khu)? | Giá trị hồ sơ mẫu `ZONE_BALANCE` |

## 2. Giả thuyết (mục tiêu, chưa kiểm chứng)

| ID | Giả thuyết | Tiêu chí chấp nhận (mục tiêu) |
|---|---|---|
| H1 | LS giảm orphan rate so với greedy trên dataset phân mảnh trung bình | Giảm có ý nghĩa thống kê (khoảng tin cậy 95% của hiệu không chứa 0) trên D3–D5 |
| H2 | LS không làm giảm occupancy so với greedy | Đúng 100% instance (hệ quả thiết kế — kiểm chứng) |
| H3 | Gap LS so với cận trên CP-SAT nhỏ | Mục tiêu ≤ 5% trên D1–D3 |
| H4 | Latency p95 ≤ 6.000 ms (T = 5.000 ms + 1.000 ms ghi) trên D5 | Mục tiêu nghiên cứu cho cấu hình máy ghi tại §5 |
| H5 | Bộ nhớ đỉnh worker ≤ 512 MB trên D6 | Mục tiêu |
| H6 | Cùng snapshot + seed + iterLimit → cùng hash lời giải | 100% |
| H7 | Trên EX-1 (ví dụ đặc tả), mọi chiến lược trừ GREEDY phục vụ 10 khách | 100% (kiểm tra đúng, TC-GSO-062, 063) |
| H8 | `MCMF_ZONE_BALANCE` có gap ≤ 10% so với cận trên ILP trên D2–D3 với thời gian ≤ 10% thời gian CP-SAT | Mục tiêu nghiên cứu |
| H9 | `CP_SAT_INTERVAL` trên D1 cho F ≥ `ILP_CPSAT` với M = 20 (đo mất mát do M) | Mục tiêu nghiên cứu |

## 3. Dataset

Sinh bằng generator tất định (seed ghi lại) của MOD-13, lưu schema `lab`.

| ID | Ghế (N) | Nhóm (G) | Sơ đồ | Ghi chú |
|---|---|---|---|---|
| EX-1 | 10 | 2 | 2 hàng (A = 6, B = 4) | Ví dụ đặc tả v2 ([algorithms.md](algorithms.md) §11); kiểm tra đúng |
| D1 | 500 | 20 | Rạp thẳng 2 section | CP-SAT chứng minh tối ưu; kiểm tra đúng |
| D2 | 2.000 | 100 | Rạp 4 section có lối đi | So sánh gap |
| D3 | 10.000 | 500 | Nhà hát nhiều tầng | So sánh gap (CP-SAT time limit 600 s) |
| D4 | 20.000 | 1.000 | Sân vận động, hàng cong | Latency |
| D5 | 50.000 | 1.000 | Sân vận động | Mục tiêu live (50.000 ghế/sự kiện — mục tiêu nghiên cứu) |
| D6 | 50.000 | 5.000 | Sân vận động | Stress sinh ứng viên, bộ nhớ |

Biến thể cho mỗi dataset:

| Chiều | Giá trị |
|---|---|
| Mức đã bán trước (phân mảnh ban đầu) | 0%, 50%, 80% (mẫu ngẫu nhiên có seed, giữ cụm theo hàng) |
| Phân bố cỡ nhóm | "Concert" {1:0.25, 2:0.45, 3:0.1, 4:0.15, 5:0.03, 6:0.02}; "Gia đình" {1:0.05, 2:0.2, 3:0.15, 4:0.35, 5:0.15, 6:0.1} |
| Tỷ lệ cho phép tách | 0%, 30% |
| Ngân sách | 50% nhóm có ngân sách ngẫu nhiên trong [giá min, giá max] × k |
| Accessibility | 2% nhóm cần 1 ghế tiếp cận |
| Chữ ký sở thích | Mặc định 70% (đo hiệu quả cache) / đa dạng 100% |

## 4. Thuật toán và tham số

| Cấu hình | Mô tả |
|---|---|
| A1 GREEDY | Baseline theo rank (tương đương FCFS) |
| A2 LS-1s | Local search T = 1.000 ms |
| A3 LS-5s | Local search T = 5.000 ms (mặc định) |
| A4 LS-iter | Local search `iterLimit` cố định (cho kiểm tra tái lập) |
| A5 CPSAT | OR-Tools CP-SAT, 1 worker, time limit 60 s (D1–D2), 600 s (D3) |
| A6 LFG | `LARGEST_FIRST_GREEDY` |
| A7 DPM | `DP_SEGMENT_MATCHING` (bỏ qua instance vượt 10⁷ trạng thái, ghi `SKIPPED_TOO_LARGE`) |
| A8 MCMF | `MCMF_ZONE_BALANCE`, trọng số mặc định và hồ sơ `ZONE_BALANCE` |
| A9 CPI | `CP_SAT_INTERVAL`, 1 worker, time limit 600 s, chỉ EX-1, D1 |
| A10 PARETO | `PARETO_EPSILON`, lưới 5 × 5, time limit 60 s mỗi lần giải, chỉ D1–D2 |
| M | 10, 20, 50 (và 100 cho D1–D2 để đo mất mát do giới hạn M) |
| Trọng số | 5 hồ sơ mẫu (BR-GSO-036); thêm một bộ LEXICOGRAPHIC |
| Seeds | 10 seed/cấu hình (seed dataset và seed thuật toán tách riêng) |

## 5. Môi trường (ghi bắt buộc trong mỗi kết quả — R07)

| Mục | Ghi lại |
|---|---|
| Máy | CPU model, số core, RAM, OS |
| Runtime | Node.js version, cờ V8 (heap size), Python version, OR-Tools version |
| Chế độ | Một process, không tải nền khác; chạy warm-up 3 lần không tính |
| Commit | Git commit hash của thư viện |
| Quy đổi | Không ngoại suy tuyến tính kết quả một máy ra hệ thống thật; ghi rõ "kết quả trên 1 máy" |

## 6. Chỉ số thu thập

Định nghĩa tại [algorithms.md](algorithms.md) §8.

| Nhóm | Chỉ số |
|---|---|
| Thời gian | latency tổng p50/p95/max; `candidateMs`, `greedyMs`, `localSearchMs`, `validateMs`; iterations/s |
| Chất lượng | F, customers served, groups seated together, occupancy rate, orphan seat rate, group satisfaction rate (θ = 0.8), min satisfaction, split rate, priority inversions, balance score, revenue potential |
| So sánh | gapToIlpBound, % instance LS > greedy, Δ (chiến lược − greedy) với khoảng tin cậy 95%, số điểm Pareto, tỷ lệ run `SKIPPED_TOO_LARGE` |
| Tài nguyên | Bộ nhớ đỉnh (RSS), CPU time |
| Tái lập | Hash lời giải theo (dataset seed, algo seed, iterLimit) |

## 7. Quy trình

1. Sinh dataset D1–D6 với seed cố định, lưu `snapshot_hash`.
2. Kiểm tra đúng: validator pass 100% mọi run; D1 so khớp tối ưu CP-SAT với kiểm tra tay vài instance.
3. Chạy ma trận cấu hình (dataset × biến thể × thuật toán × M × seed) bằng dry-run (API-GSO-017 hoặc harness MOD-13).
4. Lưu `lab.allocation_batch_runs`; xuất báo cáo so sánh (API-GSO-018).
5. Phân tích theo Q1–Q6; cập nhật [global-optimization.md](../../11-algorithms/global-optimization.md) và đề xuất ADR nếu đổi thuật toán/tham số mặc định.
6. Chạy lại toàn bộ khi thay đổi hàm điểm (MOD-06) hoặc hàm mục tiêu.

## 8. Mẫu bảng kết quả (để trống đến khi đo)

| Dataset | Biến thể | Thuật toán | M | Latency p95 (ms) | Occupancy | Orphan rate | Satisfaction rate | Inversions | Gap | Trạng thái |
|---|---|---|---|---|---|---|---|---|---|---|
| D5 | 50% bán trước, Concert | A1 GREEDY | 20 | — | — | — | — | — | — | ⬜ Chưa đo |
| D5 | 50% bán trước, Concert | A3 LS-5s | 20 | — | — | — | — | — | — | ⬜ Chưa đo |
| D2 | 0% bán trước, Gia đình | A5 CPSAT | 20 | — | — | — | — | — | — | ⬜ Chưa đo |
| D2 | 50% bán trước, Concert | A8 MCMF | 20 | — | — | — | — | — | — | ⬜ Chưa đo |
| EX-1 | — | A7 DPM | — | — | — | — | — | — | — | ⬜ Chưa đo |

## 9. Test case liên quan

TC-GSO-020 (F(LS) ≥ F(greedy)), TC-GSO-036 (tái lập), TC-GSO-037 (báo cáo so sánh), TC-GSO-041, TC-GSO-056 (latency), TC-GSO-057 (sinh ứng viên quy mô lớn), TC-GSO-062, TC-GSO-063 (ví dụ đặc tả), TC-GSO-082 (chiến lược mới, Pareto) — xem [test-cases.md](test-cases.md).

## Kiểm tra trước khi công bố kết quả

So greedy và nghiệm tối ưu trên cùng lô nhỏ. Chỉ gọi nghiệm đối chứng là tối ưu khi solver xác nhận. Ghi cận và khoảng cách tối ưu nếu hết giờ.

Lưu [bản ghi tái lập](../../11-algorithms/benchmark-strategy.md) theo NFR-044. Báo riêng trường hợp không đủ tải, hết giờ hoặc vi phạm ràng buộc. Chưa có số đo cho lần rà soát này.

### Đọc kết quả PoC-05

Áp dụng [quy tắc gap §6](algorithms.md) cho Q2, H3 và H8. Ghi rõ số mẫu so được trên tổng mẫu, nguyên nhân loại, tỷ lệ timeout. Không nhập giá trị null thành 0. Mục tiêu nghiên cứu tính trên cùng objective tuyến tính với solver. Điểm F vận hành, mức cải thiện so với greedy và served-seat ratio báo riêng.

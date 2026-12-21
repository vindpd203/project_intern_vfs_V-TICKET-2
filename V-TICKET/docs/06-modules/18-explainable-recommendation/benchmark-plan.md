# Benchmark Plan — MOD-18 REC

> **Kế hoạch — chưa có kết quả.** Mọi "Mục tiêu" là mục tiêu nghiên cứu. Chiến lược chung: [benchmark-strategy.md](../../11-algorithms/benchmark-strategy.md), [performance-testing.md](../../14-testing/performance-testing.md). Thực thi bởi MOD-13 LAB, kết quả lưu `lab.benchmark_results` kèm cấu hình máy (rủi ro R07).

## 1. Câu hỏi

| # | Câu hỏi | Liên quan |
|---|---|---|
| Q1 | Top-K trên 50.000 ghế có đạt p95 ≤ 300 ms? Biến thể nào (sort / heap / heap + cắt tỉa) tốt nhất theo phân bố trọng số? | TC-REC-048, BR-REC-012 |
| Q2 | Cập nhật tăng dần có đúng và nhanh hơn tính lại toàn bộ bao nhiêu khi có bão sự kiện? | TC-REC-030, TC-REC-049 |
| Q3 | Bộ nhớ cache tiêu chí + chỉ mục ở 50.000 ghế, 1.000–10.000 phiên? | Technical design §6 |
| Q4 | Gợi ý có giảm số lần giữ ghế thất bại và tăng tỷ lệ nhóm ngồi liền nhau trong mô phỏng? | Mục tiêu nghiệp vụ README §2 |
| Q5 | Đa dạng hóa làm giảm điểm trung bình Top-K bao nhiêu? | BR-REC-011 |
| Q6 | Tính lại theo ưu tiên mới và What-if cùng suất có giữ được độ trễ tương đương Top-K? | TC-REC-063, BR-REC-029, BR-REC-031 |
| Q7 | What-if `OTHER_PERFORMANCE` (5 suất, có/không cache) và `SPLIT_TWO_GROUPS` (q = 6) tốn bao nhiêu thời gian và bộ nhớ? | BR-REC-032, OD-REC-09 |

## 2. Dataset (sinh tất định bằng PRNG có seed — PoC-07)

| ID | Ghế | Hình dạng | Lấp đầy | Trọng số |
|---|---|---|---|---|
| R1 | 1.000 | 20 × 50, 1 section | 0 / 50 / 90% | 3 preset + 100 vector ngẫu nhiên |
| R2 | 10.000 | 100 × 100, 4 section, lối đi | 0 / 50 / 90 / 99% | Như R1 |
| R3 | 10.000 | Hàng cong, chỗ xe lăn, 3 tier | 50 / 90% | Như R1 + `accessibilityNeeds` |
| R4 | 50.000 | 1.000 × 50, 10 section, 4 tier | 0 / 50 / 90 / 99% | Như R1 |
| R5 | 50.000 | 100 × 500, `allowSplitRows=true`, q = 6 | 50 / 90% | Trọng số dồn vào price (cận trên lỏng) |

Luồng sự kiện cho Q2: 10 / 100 / 1.000 thay đổi trạng thái/giây trong 5 phút, trộn HELD/AVAILABLE theo tỷ lệ hold hết hạn giả định 30% (tham số mô phỏng, không phải số liệu thực).

## 3. Chỉ số

| Chỉ số | Định nghĩa | Mục tiêu (nghiên cứu) |
|---|---|---|
| `topk_latency` p50/p95/p99 | Từ nhận request tới response (không tính mạng) | p95 ≤ 300 ms trên R4 |
| `cache_build_time` | Dựng cache tiêu chí cho 1 performance, 1 q | Ghi nhận |
| `candidates_visited_ratio` | M_visited / M khi có cắt tỉa | Ghi nhận theo kiểu trọng số |
| `update_latency` p50/p95/p99 | Từ sự kiện ghế tới WS `recommendation.updated` | p95 ≤ 1 s (gồm debounce 500 ms) |
| `incremental_correctness` | Tỷ lệ Top-K tăng dần trùng tính lại toàn bộ | 100% |
| `full_recompute_rate` | Tỷ lệ cập nhật phải tính lại toàn bộ (dự trữ cạn) | Ghi nhận |
| `memory_per_performance`, `memory_per_session` | Heap tăng thêm | Ghi nhận |
| `decomposition_error_max` | max \|Σ contribution − S\| | ≤ 1e-9 |
| `diversity_score_loss` | Điểm TB Top-K có/không đa dạng | Ghi nhận |
| `hold_conflict_after_select_rate` (mô phỏng) | Tỷ lệ chọn phương án rồi giữ ghế thất bại, có/không cập nhật realtime | Ghi nhận chênh lệch |
| `rescore_latency` p50/p95/p99 | Từ request API-REC-019 tới response | Ghi nhận; so với `topk_latency` |
| `whatif_latency{scenario}` p50/p95/p99 | Từ request API-REC-020 tới response, theo kịch bản và trạng thái cache | Ghi nhận |
| `explanation_number_mismatch` | Số câu giải thích có số không thuộc breakdown ∪ metrics | 0 |
| `group_adjacency_rate` (mô phỏng) | Tỷ lệ nhóm ngồi liền nhau: chọn thủ công mô phỏng vs dùng REC | Ghi nhận; không giả định trước |

## 4. Phương pháp

| Bước | Nội dung |
|---|---|
| Micro-benchmark | Harness Jest cho core (R1–R5), 3 biến thể Top-K, warm-up 5, đo 30 lần |
| Oracle | Sort đầy đủ làm oracle cho Top-K; tính lại toàn bộ làm oracle cho cập nhật tăng dần |
| Integration | Testcontainers PostgreSQL + backend; k6: 1.000 phiên tạo gợi ý trong 60 s rồi giữ WS; bộ phát sự kiện ghế theo luồng Q2 |
| Mô phỏng | TWN discrete-event, seed cố định, 100 lượt/cấu hình: khách "dùng REC" vs "tự chọn" (Q4) |
| Môi trường | Docker Compose; ghi CPU, RAM, phiên bản Node/PostgreSQL, số instance |

## 5. Tiêu chí quyết định

| Kết quả | Hành động |
|---|---|
| Q1 vượt mục tiêu | Giảm K', tiền tính Top-K cho preset phổ biến, giới hạn `allowSplitRows` |
| `incremental_correctness` < 100% | Lỗi — chặn release |
| `full_recompute_rate` cao | Tăng K' hoặc đổi chiến lược dự trữ |
| Bộ nhớ vượt ngân sách instance | OD-REC-03 (Redis) hoặc bỏ cache cho q hiếm dùng |
| Q4 không cải thiện | Xem lại trọng số mặc định qua đánh giá offline (UC-REC-009) |
| Q7 vượt ngân sách thời gian | Giảm `rec.whatif_max_other_performances`, chỉ dùng suất đã có cache, hoặc tắt What-if khi `DEGRADED_ONLY` |
| `explanation_number_mismatch` > 0 | Lỗi — chặn release |

## 6. Báo cáo

Mỗi lượt: commit, dataset + seed, biến thể thuật toán, cấu hình máy, số lần lặp, p50/p95/p99, độ lệch chuẩn. Chỉ trích dẫn kết quả khi có bản ghi `lab.benchmark_results`.

## Kiểm tra trước khi công bố kết quả

Với cùng danh sách ứng viên, đối chiếu điểm từng tiêu chí và tổng điểm với thứ hạng. Thử trường hợp bằng điểm, thiếu sở thích và ghế vừa hết.

Lưu [bản ghi tái lập](../../11-algorithms/benchmark-strategy.md) theo NFR-044. Báo riêng trường hợp không đủ tải, hết giờ hoặc vi phạm ràng buộc. Chưa có số đo cho lần rà soát này.

# Benchmark Plan — MOD-16 Fair Access Engine (FAE)

> Chiến lược chung: [11-algorithms/benchmark-strategy.md](../../11-algorithms/benchmark-strategy.md), [14-testing/performance-testing.md](../../14-testing/performance-testing.md). Thực thi bởi MOD-13 LAB.
> **Chưa có kết quả.** Mọi con số dưới đây là **mục tiêu nghiên cứu**; báo cáo kết quả phải ghi cấu hình máy (rủi ro R07 — benchmark trên một máy).

## 1. Mục tiêu đo

| ID | Câu hỏi | Liên kết |
|---|---|---|
| B-FAE-1 | Thực thi draw ở n = 200.000 mất bao lâu, tốn bao nhiêu bộ nhớ? | TC-FAE-040 |
| B-FAE-2 | `getOrderingKey` có giữ p95 ≤ 2 ms khi 50.000 người dùng đồng thời join? | TC-FAE-039 |
| B-FAE-3 | `reserveQuota` trên 1 bucket chịu bao nhiêu TPS trước khi p95 tăng > 5 ms? | TC-FAE-017 |
| B-FAE-4 | Kết quả có tất định (100 lần chạy cùng `resultHash`) và đúng phân phối lý thuyết? | TC-FAE-008, TC-FAE-011 |
| B-FAE-5 | Chiến lược nào cho Jain's index / tương quan tốc độ tốt hơn với cùng quần thể? | TC-FAE-012, MOD-19 |
| B-FAE-6 | `reservePurchaseAllowance` cộng thêm bao nhiêu độ trễ vào transaction hold khi 1.000 hold/giây (target)? `overcommit_count` có luôn = 0? | TC-FAE-052, TC-FAE-084 |
| B-FAE-7 | Consumer RiskEngine xử lý được bao nhiêu event/giây trước khi `fae_risk_backlog` tăng liên tục? Truy vấn đếm trên `domain_events` có đủ nhanh (D-FAE-05)? | TC-FAE-085 |
| B-FAE-8 | Trên quần thể mô phỏng có nhãn bot, bộ phát hiện luật đạt tỷ lệ phát hiện và tỷ lệ cảnh báo nhầm bao nhiêu với từng phiên bản bộ luật? | TC-FAE-062…066, MOD-19/MOD-13 |

## 2. Dataset

| ID | n entry | Phân bố q | Trọng số | Ghi chú |
|---|---|---|---|---|
| D1 | 1.000 | Đều 1–6 | w=1 | Unit/kiểm định thống kê nhiều seed |
| D2 | 10.000 | Thực nghiệm giả định: 40% q=2, 25% q=1, 20% q=4, 15% còn lại | w=1 | |
| D3 | 50.000 | Như D2 | 30% w=2, 10% w=3 | Weighted |
| D4 | 200.000 | Như D2 | Như D3 | Mức target |
| D5 | 1.000.000 | Như D2 | w=1 | Stress (vượt target, tìm điểm gãy) |
| Q1 | Queue 50.000 join trong 60 s, 20% bot (đến trong 1 s đầu) | — | — | Time Window vs FIFO |

Sinh bằng PRNG có seed cố định, lưu seed trong báo cáo; dữ liệu trong schema `lab` (INV-012).

## 3. Metrics

| Metric | Đơn vị | Thu thập |
|---|---|---|
| `draw_execute_ms` (p50/p95 qua 10 lần) | ms | Timer trong job |
| `draw_peak_rss_mb` | MB | `process.memoryUsage()` |
| `db_write_ms` | ms | Log pg |
| `ordering_key_latency` p50/p95/p99 | ms | k6 + histogram |
| `quota_reserve_tps`, `quota_reserve_p95_ms`, `rejected_total`, `overcommit_count` (phải = 0) | | k6 + truy vấn kiểm tra sau chạy |
| `determinism_mismatch` (phải = 0) | lần | So sánh `resultHash` |
| `chi_square_p`, `weighted_ratio_ci99` | | Python/scipy |
| `jain_index`, `spearman_rho`, `bot_success_share` | | Qua MOD-19 |
| `allowance_reserve_p95_ms`, `allowance_overcommit_count` (phải = 0) | ms, lần | k6 + truy vấn kiểm tra |
| `risk_events_per_sec`, `risk_assessment_latency_s`, `detector_recall`, `false_positive_rate_on_humans` | | Consumer metrics; nhãn mô phỏng |

## 4. Kịch bản

| Kịch bản | Dataset | So sánh | Tiêu chí đánh giá (target) |
|---|---|---|---|
| S1 Draw scaling | D1–D5 | Baseline roulette Fenwick vs E–S | E–S ≤ 10 s, ≤ 256 MB ở D4 |
| S2 Determinism | D3 × 100 lần, 2 runtime (Node, Python tham chiếu) | — | `determinism_mismatch = 0` |
| S3 Phân phối | D1 × 10.000 seed | Lý thuyết | p > 0,01; tỉ lệ w nằm trong CI 99% |
| S4 Ordering key tải | Q1 | — | p95 ≤ 2 ms |
| S5 Quota contention | 1 bucket, 100/500/1.000/2.000 transaction đồng thời | 1 dòng vs 8 shard | `overcommit_count = 0`; ghi điểm gãy |
| S6 Công bằng chiến lược | Q1 qua MOD-19 | FIFO, Time Window 300/900 s, Lottery | Báo cáo `bot_success_share`, `spearman_rho`, Jain |
| S7 Hạn mức mua dưới tải | 10.000 tài khoản, mỗi tài khoản 1–3 hold song song, 1.000 hold/giây | Có/không kiểm tra hạn mức | `overcommit_count = 0`; ghi p95 độ trễ cộng thêm so với mục tiêu ≤ 5 ms (target) |
| S8 Thông lượng chấm điểm | Q1 + 20% bot sinh event hold/đơn | Đếm từ `domain_events` vs bảng bộ đếm | Ghi event/giây và độ trễ hồ sơ; mục tiêu cập nhật ≤ 5 s (target) |
| S9 Chất lượng phát hiện | Quần thể mô phỏng có nhãn (người thật / bot / đầu cơ) | Các phiên bản bộ luật | Ghi recall theo detector, tỷ lệ cảnh báo nhầm trên người thật; không dùng làm số liệu thật |

## 5. Môi trường và quy trình

1. Docker Compose (PostgreSQL + app) — ghi CPU, RAM, phiên bản PostgreSQL/Node, cấu hình `shared_buffers`.
2. Warm-up 1 lần, đo 10 lần, báo cáo median và p95; loại bỏ không được phép trừ khi ghi lý do.
3. Lưu dataset seed, commit hash, script trong `lab.test_runs`; kết quả trong `lab.benchmark_results`.
4. Kết quả chưa có cho tới khi chạy; PROGRESS.md chỉ cập nhật khi có bằng chứng.

## Kiểm tra trước khi công bố kết quả

Phát lại cùng tập lượt đến bằng FIFO và chính sách đề xuất. Báo thời gian chờ theo nhóm, số người hợp lệ bị từ chối và trường hợp không bao giờ được cấp lượt.

Lưu [bản ghi tái lập](../../11-algorithms/benchmark-strategy.md) theo NFR-044. Báo riêng trường hợp không đủ tải, hết giờ hoặc vi phạm ràng buộc. Chưa có số đo cho lần rà soát này.

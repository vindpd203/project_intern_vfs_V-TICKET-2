# Benchmark Plan — MOD-07 Dynamic Pricing Engine (PRC)

> Chiến lược chung: [11-algorithms/benchmark-strategy.md](../../11-algorithms/benchmark-strategy.md), [14-testing/performance-testing.md](../../14-testing/performance-testing.md). Thực thi bởi MOD-13 LAB.
> **Chưa có kết quả.** Các ngưỡng là **mục tiêu nghiên cứu**; báo cáo phải ghi cấu hình máy (R07).

## 1. Câu hỏi đo

| ID | Câu hỏi | TC |
|---|---|---|
| B-PRC-1 | `lockPrices` thêm bao nhiêu độ trễ vào tx tạo hold? | TC-PRC-046 |
| B-PRC-2 | `bestCombination` có luôn bằng oracle và trong 50 ms với m ≤ 12, L = 2? | TC-PRC-038, TC-PRC-040 |
| B-PRC-3 | Bộ đếm `pricing_usage_counters` (voucher, khuyến mãi số lượng) chịu tranh chấp bao nhiêu tx đồng thời mà không vượt giới hạn và p95 chấp nhận được? | TC-PRC-024, TC-PRC-031, TC-PRC-044 |
| B-PRC-4 | Job giá động cho performance 50.000 ghế (target) mất bao lâu? | TC-PRC-047 |
| B-PRC-5 | Pipeline giá có dao động dưới tín hiệu nhiễu/bot? | TC-PRC-007 |
| B-PRC-6 | Phân giải giá cho 50.000 ghế (target) với ZONE + ROW + 5.000 SEAT mất bao lâu? | TC-PRC-086 |
| B-PRC-7 | Job chính sách một suất 20 hạng × 10 khu, đủ 6 strategy mất bao lâu; giới hạn tăng/bước/khoảng cách có luôn được giữ? | TC-PRC-087 |

## 2. Dataset

| ID | Mô tả | Kích thước |
|---|---|---|
| DS-1 | Fixture tổ hợp ngẫu nhiên (seed cố định): t ∈ {1..6}, m ∈ {2, 4, 8, 10, 12, 16, 20, 30}, loại ưu đãi trộn ITEM/ORDER, nhóm loại trừ ngẫu nhiên | 1.000 fixture mỗi m |
| DS-2 | Performance 50.000 ghế (target), 20 tier, rule TIME + INVENTORY + DEMAND | 1 performance |
| DS-3 | Chuỗi tín hiệu tốc độ bán 24 giờ: ổn định, tăng dần, spike bot (×20 trong 2 phút), giảm đột ngột | 4 chuỗi × 288 điểm (5 phút) |
| DS-4 | Voucher max 100; khuyến mãi giới hạn 50 vé; ngân sách 10.000.000 ₫ | Tranh chấp 100 / 1.000 / 10.000 tx |
| DS-5 | Sơ đồ 50.000 ghế (target): 20 hạng × 10 khu, rule ROW mọi hàng, 5.000 điều chỉnh SEAT, 1% ghế giá cố định | 1 suất |
| DS-6 | Chính sách đủ 6 strategy trên DS-5 + chuỗi tín hiệu DS-3 mở rộng theo khu (có 2 khu bán chậm) | 1 suất × 288 chu kỳ |

Dữ liệu sinh bằng PRNG có seed, lưu trong schema `lab` (INV-012).

## 3. Metrics

| Metric | Đơn vị | Ghi chú |
|---|---|---|
| `lock_prices_ms` p50/p95/p99 | ms | Đo trong tx thật (Testcontainers/Docker Compose) |
| `offer_search_ms` p50/p99 | ms | Theo m |
| `optimality_gap` | ₫ và % | So với oracle brute force (m ≤ 10) và OR-Tools (m ≤ 30, offline) |
| `fallback_rate` | % | |
| `overcommit_count` | lần | **Phải = 0** |
| `reserve_p95_ms`, `reserve_throughput` | ms, tx/s | Theo mức tranh chấp |
| `job_duration_ms` | ms | DS-2 |
| `price_changes_per_day`, `max_step_observed_bp`, `oscillation_count` | | DS-3, oscillation = số lần đổi chiều trong 1 giờ |
| `seat_resolve_ms` | ms | DS-5, toàn sơ đồ |
| `policy_eval_ms`, `max_increase_observed_bp`, `min_interval_observed_s` | ms, bp, s | DS-6; hai chỉ số sau phải ≤ giới hạn tăng và ≥ khoảng cách tối thiểu |

## 4. Kịch bản

| Kịch bản | Dataset | So sánh | Tiêu chí (target) |
|---|---|---|---|
| S1 Tối ưu tổ hợp | DS-1 | Engine vs brute force vs OR-Tools | `optimality_gap = 0` với m ≤ 12; p99 ≤ 50 ms |
| S2 Fallback | DS-1 m = 16, 20, 30 | Có/không prefilter | Ghi `fallback_rate`, gap |
| S3 Lock trong hold | k6: 100 → 1.000 hold/s | Có/không PRC | p95 tăng thêm ≤ 5 ms |
| S4 Tranh chấp bộ đếm | DS-4 | 1 dòng vs mã đơn lẻ (không tranh chấp) | `overcommit_count = 0`; ghi điểm gãy |
| S5 Ổn định giá | DS-3 | EWMA vs tốc độ thô | `max_step_observed_bp ≤ 1.000`; oscillation thấp hơn baseline |
| S6 Job | DS-2 | — | ≤ 1 s |
| S7 Phân giải giá ghế | DS-5 | Map O(1) vs truy vấn từng ghế | ≤ 200 ms |
| S8 Job chính sách | DS-6 | Có/không gom truy vấn tín hiệu | ≤ 2 s / chu kỳ; `max_increase_observed_bp ≤ maxIncreaseRatioBp`; không có thay đổi sớm hơn khoảng cách tối thiểu |

## 5. Quy trình

1. Môi trường Docker Compose; ghi CPU/RAM/phiên bản PostgreSQL, Node, cấu hình pool.
2. Warm-up 1 lần, đo 10 lần; báo cáo median, p95, p99.
3. Lưu seed dataset, commit hash, script vào `lab.test_runs`; kết quả `lab.benchmark_results`.
4. Kết quả chưa có cho tới khi chạy; không cập nhật PROGRESS.md khi chưa có bằng chứng.

## Kiểm tra trước khi công bố kết quả

Dùng bảng giá cố định làm đối chứng. Chạy lại cùng chuỗi nhu cầu, giữ nguyên báo giá đã khóa, ghi tỷ lệ chạm trần và sai số làm tròn VND.

Lưu [bản ghi tái lập](../../11-algorithms/benchmark-strategy.md) theo NFR-044. Báo riêng trường hợp không đủ tải, hết giờ hoặc vi phạm ràng buộc. Chưa có số đo cho lần rà soát này.

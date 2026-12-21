# Kế hoạch benchmark — MOD-05 Virtual Waiting Room (WRM)

> Trạng thái: Tài liệu dự kiến (Planned) — chưa triển khai. Module: [README](README.md).

**Chưa có bất kỳ kết quả đo nào.** Các con số 200.000 người truy cập khi mở bán và 50.000 người dùng đồng thời là **mục tiêu nghiên cứu**, không phải kết quả. Chiến lược chung: [benchmark-strategy.md](../../11-algorithms/benchmark-strategy.md), [performance-testing.md](../../14-testing/performance-testing.md); thực thi qua [MOD-13 LAB](../13-performance-laboratory/README.md).

## 1. Mục tiêu đo

| # | Câu hỏi cần trả lời | Quyết định phụ thuộc |
|---|---|---|
| Q1 | Baseline PostgreSQL-only chịu được bao nhiêu join/giây với p95 chấp nhận được trên một máy? | ADR-008 (Redis hay không), OD-4 |
| Q2 | Chi phí heartbeat/WS với n kết nối | Chu kỳ ping, gộp ghi |
| Q3 | Ước tính vị trí vs quét chính xác: chi phí và sai số | OD-4 |
| Q4 | `admission_rate_per_minute`, `max_concurrent_admitted` mặc định để MOD-04 giữ p95 tạo hold dưới ngưỡng | OD-7, BR-WRM-007 |
| Q5 | Thông lượng verify token | Thuật toán ký (EdDSA vs HS256) |
| Q6 | Độ chính xác ETA | BR-WRM-018 (hệ số khoảng 0,8/1,3) |
| Q7 | Ngưỡng và tốc độ phản ứng của bảo vệ quá tải; dao động khi chồng với ADAPTIVE | BR-WRM-025, OD-10 |
| Q8 | Chi phí join khi có lời gọi MOD-16 (khóa, tư cách) và chi phí xếp hạng khi cửa sổ ngẫu nhiên đóng | BR-WRM-026, BR-WRM-027 |

## 2. Kịch bản

| ID | Kịch bản | Dataset / quy mô | Công cụ | Metrics |
|---|---|---|---|---|
| B1 | Bùng nổ join lúc mở phòng | 10.000 → 50.000 → 100.000 → 200.000 visitor ảo; ramp trong 10 giây và 60 giây; 10% gửi join lặp, 2% nhiều tab | k6 | Join throughput, p50/p95/p99 latency, tỉ lệ 429/503/5xx, số kết nối DB, CPU/RAM/IO PostgreSQL, WAL bytes/giây |
| B2 | Duy trì kết nối chờ | 10.000 / 50.000 / 100.000 WS (hoặc poll 10 giây nếu WS không đạt) trong 30 phút; 5% rớt kết nối ngẫu nhiên | k6 (WS) | Số kết nối giữ được, UPDATE `last_seen_at`/giây, CPU gateway, độ trễ đẩy `queue.position_updated` |
| B3 | Tính vị trí | Room có 10.000 / 50.000 / 100.000 / 200.000 entry `WAITING`, 20% số bị bỏ ngẫu nhiên | Jest bench + SQL `EXPLAIN ANALYZE` | Thời gian quét chính xác / chu kỳ, sai số tuyệt đối & tương đối của ước tính (§3.3) |
| B4 | Hiệu chỉnh tốc độ với MOD-04 | Sơ đồ 5.000 / 20.000 / 50.000 ghế; tốc độ 300 → 6.000 entry/phút; người mua ảo giữ ghế rồi thanh toán với `p_buy` ∈ {0,3; 0,6; 0,9} | k6 + bộ sinh hành vi của [MOD-19 TWN](../19-event-digital-twin/README.md) | p95 tạo hold, tỉ lệ `BKG_SEAT_UNAVAILABLE`, tỉ lệ token hết hạn, thời gian bán hết, `S(t)` |
| B5 | Verify token | 10⁴, 10⁵, 10⁶ lần verify; EdDSA vs HS256 | Jest bench | ops/giây, p99 / lần verify, CPU |
| B6 | Độ chính xác ETA | 30 trace mô phỏng (seed cố định, công bố seed), 10.000–200.000 entry, tốc độ thay đổi theo bậc | Simulator tất định (PoC-07) | MAPE, tỉ lệ thời gian thực nằm trong khoảng hiển thị, độ trễ phản ứng khi đổi tốc độ |
| B7 | PostgreSQL-only vs Redis (thuộc PoC-01) | Lặp lại B1, B3 với Redis sorted set + bucket tập trung | k6 | Như B1 + độ lệch trạng thái giữa Redis và PostgreSQL |
| B8 | Adaptive AIMD | B4 với chế độ `ADAPTIVE`, tiêm suy giảm MOD-04 (tăng độ trễ 2×, 5×) | k6 + fault injection | Dao động `r`, thời gian hồi phục, p95 tạo hold, số token hết hạn |
| B9 | Bảo vệ quá tải | B4 ở `MANUAL` và `ADAPTIVE`; tiêm trễ MOD-04 2×/5×, bão hòa pool DB, mất tín hiệu 30–60 giây | k6 + fault injection | Thời gian từ khi tín hiệu vượt ngưỡng tới khi `r_eff` giảm, p95 tạo hold trong sự cố, token hết hạn, dao động `overload_factor`, thời gian hồi phục về 1 |
| B10 | Join có MOD-16 và cửa sổ ngẫu nhiên | Lặp B1 với room `PRIORITY` (stub FAE trễ 1/10/60 ms); room `RANDOMIZED_PRE_OPEN` 10.000–200.000 entry trong cửa sổ | k6 + Jest bench | p95 join, tỉ lệ `ordering_fallback`, thời gian xếp hạng khi cửa sổ đóng, độ trễ đẩy vị trí đầu tiên |

## 3. Môi trường và quy tắc ghi nhận

| Quy tắc | Nội dung |
|---|---|
| Cấu hình máy | Ghi CPU (model, số nhân), RAM, loại ổ, OS, phiên bản PostgreSQL/Node.js, tham số `max_connections`, `shared_buffers`; rủi ro R07 "benchmark trên một máy" |
| Tách bộ sinh tải | Bộ sinh tải k6 chạy trên máy khác hoặc giới hạn CPU riêng; ghi rõ nếu chung máy |
| Lặp | Mỗi kịch bản ≥ 3 lần, báo cáo trung vị và min/max |
| Warm-up | 60 giây trước khi đo |
| Quy đổi quy mô | Nếu không đạt quy mô mục tiêu trên một máy, báo cáo quy mô thực đo và phương pháp ngoại suy — **không** ghi là đạt mục tiêu |
| Dữ liệu | Schema `lab` (INV-012), không dùng dữ liệu vận hành |
| Lưu kết quả | `lab.benchmark_results` + báo cáo trong MOD-13; liên kết commit hash |

## 4. Tiêu chí đánh giá (ngưỡng đề xuất, sẽ hiệu chỉnh)

| Metric | Ngưỡng đề xuất | Ghi chú |
|---|---|---|
| p95 join | ≤ 300 ms ở tải đạt được | Đề xuất, chưa kiểm chứng |
| Tỉ lệ 5xx (không tính 429/503 chủ động) | < 0,1% | |
| Đẩy vị trí | ≤ 5 giây sau tick | Theo BR-WRM-018 |
| Trùng `queue_number` / entry hiệu lực trùng | 0 | Bắt buộc — tính đúng, không phải hiệu năng |
| Token cấp vượt `max_concurrent_admitted` | 0 | Bắt buộc |
| Thời gian thực nằm trong khoảng ETA | ≥ 70% | Đề xuất; điều chỉnh hệ số nếu không đạt |
| Entry được tiếp nhận khi `overload_factor = 0` | 0 | Bắt buộc — tính đúng |
| Entry quay lại hàng (recall) quá 1 lần | 0 | Bắt buộc — BR-WRM-024 |

## 5. Bảng kết quả (để trống đến khi đo)

| Kịch bản | Lần chạy | Cấu hình | Kết quả | Bằng chứng |
|---|---|---|---|---|
| B1–B10 | — | — | Chưa thực hiện | — |

## Kiểm tra trước khi công bố kết quả

Đối chiếu thứ tự cấp quyền với hàng đợi tham chiếu theo chính sách, kiểm token trùng, khách bỏ hàng và reconnect. Tách thời gian xếp hàng khỏi thời gian vào booking.

Lưu [bản ghi tái lập](../../11-algorithms/benchmark-strategy.md) theo NFR-044. Báo riêng trường hợp không đủ tải, hết giờ hoặc vi phạm ràng buộc. Chưa có số đo cho lần rà soát này.

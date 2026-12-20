# Performance Testing — V-TICKET 2.0

> **Dự kiến** — chưa chạy, **chưa có số đo nào**. Mọi con số quy mô dưới đây là **mục tiêu nghiên cứu/benchmark** của đề tài, không phải kết quả.
> Công cụ: k6 (HTTP + WebSocket); trình duyệt (Playwright + Chrome performance trace) cho render sơ đồ; benchmark job cho thuật toán/batch. Quản lý kịch bản và lưu kết quả: MOD-13 Simulation & Performance Laboratory (`lab.test_scenarios`, `lab.test_runs`, `lab.benchmark_results`). Chạy trên môi trường `perf-lab` ([environments](../16-devops/environments.md)); `test` (CI) chỉ chạy P1 Smoke.

## 1. Mục tiêu nghiên cứu → profile kiểm thử

| Mục tiêu nghiên cứu (chưa đạt) | Profile | Đối tượng đo |
|---|---|---|
| 50.000 ghế mỗi sự kiện | P2, P6, P7 | Tải sơ đồ, render canvas, sinh `performance_seats` khi mở bán |
| 200.000 người truy cập khi mở bán | P3 Spike | Virtual Waiting Room (MOD-05): join, cập nhật vị trí, admit |
| 50.000 người dùng đồng thời | P2 Load | Luồng mua sau khi được admit: xem ghế, giữ, checkout, WebSocket |
| 10.000 người cùng đặt một ghế | P5 Hot seat | Tính đúng + latency dưới tranh chấp (C01 ở quy mô lớn — [concurrency-testing](concurrency-testing.md)) |
| Giữ ghế 5 phút | P6 Soak | Job expire hold đúng hạn dưới tải; lag giải phóng ghế |
| Tối đa 6 vé mỗi đơn | P2 | Phân phối kích thước nhóm 1–6 trong kịch bản |
| 0% bán trùng ghế (đặc tả v2) | Mọi profile | Bộ đếm tính đúng §2.1 = 0 |
| Tái phân bổ 500–5.000 ghế | P8a | Thời gian lập phương án Recovery theo chiến lược |
| Hoàn tiền hàng loạt 10.000 giao dịch | P8b | Thông lượng job refund, sổ cái cân bằng sau batch |

## 2. Profile k6

| Profile | Executor k6 | Hình dạng tải | Thời lượng | Tiêu chí pass (đề xuất — chốt tại [NFR](../04-requirements/non-functional-requirements.md)) | Lịch |
|---|---|---|---|---|---|
| P1 Smoke | `constant-vus` vài VU | Mọi endpoint chính một lượt | 1–2 phút | 0 lỗi 5xx, mọi check pass | Nightly |
| P2 Load (mở bán chuẩn) | `ramping-arrival-rate` | Tăng dần tới mức mục tiêu (hoặc mức quy đổi §4), giữ ổn định | 15–30 phút | p95 latency giữ ghế và checkout trong ngưỡng NFR; lỗi 5xx < 0,1%; 0 vi phạm invariant | Trước milestone |
| P3 Spike (mở cổng bán) | `ramping-arrival-rate` tăng đột ngột | Phần lớn lượt truy cập dồn vào vài phút đầu | 10–20 phút | Phòng chờ nhận hết lượt join, không 5xx hàng loạt; tốc độ admit đúng cấu hình; booking phía sau không quá tải | Trước milestone |
| P4 Stress | `ramping-arrival-rate` tăng đến khi gãy | Bậc thang | Đến điểm gãy | Xác định điểm gãy và **dạng gãy** (429/503 có kiểm soát, không bán trùng, tự hồi khi giảm tải) | Theo đợt |
| P5 Hot seat | `shared-iterations` 10.000 iteration, VU cao | Một ghế, một thời điểm | < 5 phút | Đúng 1 thành công; 0 double-sell; ghi p99 latency của 409 | Theo đợt |
| P6 Soak | `constant-arrival-rate` mức vừa | Ổn định, hold tạo/hết hạn liên tục | 2–4 giờ | Không rò bộ nhớ/kết nối; outbox lag ổn định; ghế hết hạn được trả đúng hạn | Trước release |
| WebSocket fan-out | k6 WebSocket | N client theo dõi một performance, đổi trạng thái ghế liên tục | 10–15 phút | Độ trễ `seat.status_changed` từ commit tới client trong ngưỡng NFR | Theo đợt |

Mỗi profile kết thúc bằng bước **kiểm invariant** (truy vấn ở [concurrency-testing §3](concurrency-testing.md)) — kết quả tải tốt nhưng bán trùng = fail.

### 2.1. Bộ đếm tính đúng (MOD-13 FEAT-LAB-016)

| Bộ đếm | Invariant | Module cung cấp truy vấn chỉ-đọc |
|---|---|---|
| `double_sold_seats` | INV-001 | BKG |
| `duplicate_tickets` | INV-002 (chỉ tính ở lần đo cuối vì nhất quán sau) | TKT |
| `duplicate_payments` | INV-004 | PAY |
| `duplicate_refunds` | INV-005 | PAY |
| `duplicate_ledger_entries` | Idempotency của PAY | PAY |
| `duplicate_checkins` | INV-006 | TKT |

- Lấy mẫu mỗi 10 giây trong lúc chạy để phát hiện sớm; verdict dựa trên lần đo cuối sau TTL + grace và khi outbox đã giao hết (BR-LAB-025, [technical-design MOD-13 §12.4](../06-modules/13-performance-laboratory/technical-design.md)).
- Giá trị yêu cầu = 0; > 0 → `FAIL` kèm tối đa 100 ID làm bằng chứng; truy vấn lỗi/timeout → "Không đo được", verdict tối đa `INCONCLUSIVE` (TC-LAB-064, TC-LAB-065).
- Metric vận hành tương ứng `vticket_invariant_violations_total` > 0 là cảnh báo mức P1 (BR-OPS-017 — [monitoring](../16-devops/monitoring.md)).

## 3. Benchmark ngoài k6

| Mã | Đối tượng | Cách đo | Chỉ số |
|---|---|---|---|
| P7 | Render sơ đồ 50.000 ghế (PoC-03) | Playwright + Chrome trace trên cấu hình máy khách mô tả rõ | Thời gian render lần đầu, FPS khi pan/zoom, thời gian hit-test, bộ nhớ |
| P8a | Tái phân bổ 500 / 1.000 / 5.000 ghế (PoC-06) | Gọi thư viện allocation trực tiếp, dataset sinh có seed | Thời gian theo chiến lược, tỷ lệ tái phân bổ thành công, tỷ lệ giữ nhóm; đối chiếu OR-Tools |
| P8b | Hoàn tiền 10.000 giao dịch | Job refund trên DB `perf-lab` (FEAT-LAB-015) | Thời gian hoàn thành, số retry, sổ cái cân bằng (INV-003), không hoàn vượt (INV-005) |
| P8c | Allocation nhóm và toàn cục (PoC-04, PoC-05) | Thư viện allocation | Allocation latency, occupancy rate, orphan seat rate, group satisfaction — xem [benchmark-strategy](../11-algorithms/benchmark-strategy.md) |

## 4. Quy đổi quy mô (rủi ro R07 — benchmark trên một máy)

- Một máy sinh tải khó tạo 200.000 kết nối thật; dùng **arrival-rate** mô hình hóa lượt truy cập theo thời gian thay vì giữ 200.000 VU.
- Khi chỉ đạt được quy mô nhỏ hơn, chạy ở các mức 1/100, 1/10, 1/4 (ví dụ) và **ghi rõ tỷ lệ**; không ngoại suy tuyến tính rồi báo cáo như kết quả ở quy mô mục tiêu.
- Máy sinh tải và máy chạy hệ thống nên tách nhau; nếu chung máy phải ghi rõ và coi kết quả là chỉ báo.

## 5. Yêu cầu bắt buộc của báo cáo kết quả

| Trường | Nội dung |
|---|---|
| Commit | SHA của code được đo + phiên bản migration |
| Cấu hình máy | CPU (model, số core), RAM, ổ đĩa, OS, phiên bản Docker; máy sinh tải và máy hệ thống riêng |
| Môi trường | `perf-lab` (hoặc `test` cho smoke) — không chấp nhận số đo từ `demo` |
| Cấu hình hệ thống | Số instance backend, pool DB, tham số PostgreSQL thay đổi, có/không Redis, phương án khóa (ADR-012) |
| Dataset | Số sự kiện/suất/ghế, tỷ lệ ghế đã bán ban đầu, phân phối kích thước nhóm |
| Seed | Seed sinh dataset và seed kịch bản k6 |
| Profile | Script k6 (đường dẫn + hash), executor, thời lượng, tốc độ đến |
| Kết quả | p50/p95/p99, throughput, tỷ lệ lỗi theo mã, tài nguyên (CPU, RAM, kết nối DB) |
| Invariant | Kết quả truy vấn kiểm invariant và 6 bộ đếm tính đúng sau chạy |
| So với mục tiêu | Đạt / chưa đạt / quy đổi, ghi thật kể cả khi chưa đạt |
| Ghi nhận | Lưu `lab.benchmark_results`; tóm tắt vào [Worklog](../../../Worklog.md) |

## 6. Liên kết

[benchmark-plan Seat Map](../06-modules/03-seat-map-engine/benchmark-plan.md) · [benchmark-plan Waiting Room](../06-modules/05-virtual-waiting-room/benchmark-plan.md) · [benchmark-plan Recovery](../06-modules/12-adaptive-recovery/benchmark-plan.md) · [MOD-13 Performance Laboratory](../06-modules/13-performance-laboratory/README.md) · [scalability](../08-system-design/scalability.md) · [monitoring](../16-devops/monitoring.md)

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

## 7. Kế hoạch load test cho giai đoạn implementation

> Thiết kế Phase 3, **Planned**. Bậc tải lấy từ [scalability §5](../08-system-design/scalability.md#5-mô-hình-năng-lực). Ngưỡng ghi "đề xuất, cần baseline" cho tới khi có lần đo đầu tiên.

| Bước | Điều kiện vào | Kịch bản k6 | Bậc | Đo | Điều kiện dừng / kết luận |
|---|---|---|---|---|---|
| L0 Baseline | MOD-04 hold + order chạy trên Compose, seed tất định | P1 + P2 ở bậc Small | Small | p50/p95/p99 theo route, lệnh SQL/request, pool wait | Ghi baseline; chưa so NFR |
| L1 Hot seat (= C01, kiểm **tính đúng**) | Constraint INV-001 đã có migration | P5 với 100 → 1.000 → 10.000 iteration, **start barrier** (mọi VU kết nối sẵn rồi cùng gửi) và **log overlap** (`t_send`/`t_response` từng request) | — | Số 201 = 1, số 409 = N − 1, p99 của 409, `lock_timeout` errors, số 5xx | **Nghiêm ngặt, không dung sai:** đúng 1 × 201 + (N − 1) × 409 `BKG_SEAT_UNAVAILABLE`, **0 response 5xx**; một 503 = **FAIL C01** (ví dụ 1 × 201 + 9.998 × 409 + 1 × 503 là FAIL). Không có log overlap chứng minh request chồng lấn thì lượt chạy không hợp lệ. Ngưỡng 5xx ≤ 0,1% **không** áp dụng ở đây ([concurrency-testing C01](concurrency-testing.md#2-kịch-bản)) |
| L2 Journey | L0 đạt | P2 `ramping-arrival-rate`: xem sơ đồ → hold → order → thanh toán mô phỏng → vé | Medium, rồi Large | RPS, error theo mã, bộ đếm tính đúng | Ghi điểm gãy đầu tiên và tài nguyên gây gãy |
| L3 WebSocket | MOD-04 phát delta | k6 WS: N client một room, 50 hold/s | 1k → 10k kết nối | Độ trễ commit → client (NFR-003) theo [§7.1](#71-giao-thức-đo-độ-trễ-commit--client-nfr-003), RAM/kết nối, event loop lag, mẫu mất, `dropped_iterations` | Bộ nhớ/kết nối đo được thay giả định A9; p95 chỉ hợp lệ khi đáp ứng §7.1 |
| L4 Spike + phòng chờ | MOD-05 có admit | P3 | Large → Peak quy đổi 1/10 | Join p95, tốc độ admit thực, booking không vượt cấu hình | Phòng chờ hấp thụ đỉnh, booking ổn định |
| L5 Soak | L2 đạt | P6 2–4 giờ | Medium | Rò bộ nhớ, pool, outbox lag, hold hết hạn đúng hạn (NFR-017) | Không tăng đơn điệu |
| L6 Stress | L2 đạt | P4 tới khi gãy | — | Dạng gãy, tỷ lệ 5xx theo bậc tải | Gãy bằng 429/503 có kiểm soát, 0 vi phạm invariant. Ngưỡng **5xx ≤ 0,1%** (NFR-011) chỉ áp dụng cho chạy tải/stress dưới điểm gãy, tách khỏi verdict C01 ở L1 |

Quy tắc chung:
- Mỗi lượt chạy kết thúc bằng 6 bộ đếm §2.1; > 0 là FAIL bất kể latency.
- k6 và hệ thống chạy khác máy nếu có; nếu cùng máy, ghi rõ và giới hạn CPU container (R07).
- Dùng `ramping-arrival-rate` (mô hình mở) để không đánh đồng VU với RPS.
- Chỉ tối ưu theo thứ tự ở [scalability §6](../08-system-design/scalability.md#6-nút-cổ-chai-và-thứ-tự-tối-ưu) và chạy lại đúng kịch bản sau mỗi thay đổi.

### 7.1. Giao thức đo độ trễ commit → client (NFR-003)

> **Planned.** Giải quyết VT-P567-014. Khớp [websocket-events §2](../10-api/websocket-events.md) và [ADR-019](../18-decisions/ADR-019-realtime-websocket-snapshot-delta.md) (`epoch` + `seq`, delta gom 100 ms).

| Hạng mục | Quy tắc |
|---|---|
| Đơn vị mẫu | **Một thay đổi** `(epoch, seq)`, không phải một message. Mỗi message `seat.status_changed` chứa nhiều `changes[].seq`; mẫu tạo cho từng `seq` trong `changes` |
| Mốc bắt đầu | `t_commit(epoch, seq)`: thời điểm commit transaction sinh `seq`, ghi vào log đo của server (chế độ test) bằng đồng hồ DB `clock_timestamp()` — không lấy thời điểm gửi message, vì thời gian chờ trong cửa sổ gom 100 ms phải được tính |
| Mốc kết thúc | `t_recv(epoch, seq)`: thời điểm client k6 nhận message chứa `seq` đó |
| Ghép mẫu | Khóa `(performanceId, epoch, seq)`. `epoch` khác nhau không ghép với nhau; `seq` trùng (gửi lại sau reconnect) lấy lần nhận **đầu tiên** |
| Đồng bộ đồng hồ | Ưu tiên k6 và server cùng một máy hoặc cùng nguồn NTP/chrony. Trước và sau lượt chạy, đo offset bằng thăm dò khứ hồi (Cristian): `offset = t_server − (t_send + RTT/2)`, lấy trung vị của ≥ 30 lần thăm dò. **Sai số** = `max(|offset_đầu − offset_cuối|, RTT_p95/2)` được ghi vào báo cáo; độ trễ báo dưới dạng `giá trị ± sai số`. Sai số > 10% ngưỡng (> 100 ms với p95 ≤ 1 s) → kết quả không hợp lệ cho NFR-003 |
| Batch | Ghi kích thước cửa sổ gom (mặc định 100 ms), số `changes` trung bình/message, số message > 64 KB bị tách. Độ trễ của thay đổi đầu cửa sổ gồm cả thời gian chờ gom; số đo sau khi batch đã đóng (chỉ đo từ lúc gửi) là **sai** và bị từ chối |
| Mẫu mất | `seq` có trong log commit nhưng client không nhận được trong 10 s (kể cả sau reconnect và bù qua API-BKG-002) = **mẫu mất**. Mẫu nhận được nhờ bù delta tính riêng (nhóm `recovered`, độ trễ đo tại thời điểm nhận bù). **Không loại mẫu mất khỏi mẫu số**: p95 tính trên mọi `seq` đã commit, mẫu mất tính là vượt ngưỡng |
| Tải thực phát | Báo `dropped_iterations` của k6 và số client kết nối thành công. `dropped_iterations` > 0 nghĩa là tải đề xuất chưa được phát đủ: ghi tải **thực phát**, không công bố p95 như thể đạt bậc tải đặt ra |
| Báo cáo | `n_commit`, `n_recv`, `n_lost`, `n_recovered`, p50/p95/p99 (± sai số), offset đầu/cuối, RTT p95, `dropped_iterations`, SHA, cấu hình máy (R07) |

**Ca replay kiểm công cụ đo** (fixture tổng hợp, chạy trước khi tin số đo thật; không phải kết quả đo): phát lại một log gồm 1.000 `seq` đã biết `t_commit` và `t_recv`, trong đó (1) nền: độ trễ 20–120 ms; (2) một batch chứa 100 `seq` liên tiếp bị giữ thêm 700 ms; (3) 20 `seq` bị xóa khỏi phía nhận. Kỳ vọng của công cụ: p95 **tăng** vào khoảng ≥ 700 ms vì 10% mẫu nằm trong batch chậm (hạng 950/1.000 rơi vào batch đó); `n_lost = 20` được báo và tính vào mẫu số; một công cụ chỉ đo từ lúc gửi batch hoặc bỏ mẫu mất sẽ báo p95 thấp giả — ca này phải làm công cụ đó FAIL.

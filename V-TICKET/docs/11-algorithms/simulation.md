# Simulation — Discrete-event simulation tất định

> Lý thuyết gốc cho trụ cột **Simulation**. Module sử dụng: [MOD-19 Event Digital Twin](../06-modules/19-event-digital-twin/README.md) (Phase 5),
> [MOD-13 Simulation & Performance Laboratory](../06-modules/13-performance-laboratory/README.md) (Phase 5; sinh tải thật, kịch bản lỗi — LAB đo hệ thống, TWN mô phỏng kinh doanh), và dry-run phương án phục hồi của
> [MOD-12 Adaptive Recovery](../06-modules/12-adaptive-recovery/README.md) (Phase 4 dùng dry-run nội bộ / dry-run MOD-15; mô phỏng MOD-19 chỉ là tùy chọn từ Phase 5).
> MOD-16 Weighted Lottery và Hybrid cần một lần mô phỏng gần đây trước khi kích hoạt, nên chỉ bật từ Phase 5.
> Áp dụng chi tiết: [MOD-19 algorithms.md](../06-modules/19-event-digital-twin/algorithms.md), [complexity-analysis.md](../06-modules/19-event-digital-twin/complexity-analysis.md), [benchmark-plan.md](../06-modules/19-event-digital-twin/benchmark-plan.md). Kiểm chứng tại **PoC-07 simulator tất định**.
> Trạng thái: **⬜ Not Started (Planned)**.

## 1. Problem Statement

Organizer và Analyst muốn trả lời "nếu… thì…" **trước** khi mở bán: đổi giá, sơ đồ, lịch mở bán, chính sách phân phối ảnh hưởng thế nào tới doanh thu,
occupancy, orphan rate, thời gian chờ? Operator muốn biết phương án phục hồi sẽ được khách chấp nhận ra sao. Mô phỏng phải:

- mô hình hóa **hành vi người mua** (mua lẻ, đi nhóm, VIP; nhạy cảm giá, nhạy cảm vị trí; bỏ hàng đợi, bỏ giỏ; thanh toán lỗi),
- mô hình hóa **sự cố vận hành** (Redis down, DB quá tải, worker dừng, WebSocket mất kết nối, đóng khu vực ghế),
- **tái lập tuyệt đối**: cùng kịch bản + cùng seed + cùng phiên bản mã ⇒ cùng kết quả,
- **dùng chung thư viện allocation** với hệ thống thật (MOD-06/07/17),
- **không bao giờ ghi vào schema vận hành** (INV-012; schema `sim` — [ADR-010](../18-decisions/ADR-010-simulation-data-isolation.md), Proposed).

## 2. Mô hình

### 2.1. Thành phần DES

| Thành phần | Mô tả |
|---|---|
| Đồng hồ mô phỏng | Số nguyên mili-giây $t \in \mathbb{N}$, bắt đầu từ 0 = thời điểm mở bán (không dùng giờ hệ thống) |
| Hàng đợi sự kiện | Min-heap theo khóa $(t, priority, seq)$ — `seq` tăng đơn điệu khi lên lịch ⇒ thứ tự tất định khi trùng thời gian |
| Trạng thái | Bản sao trong bộ nhớ của tồn kho ghế (8 trạng thái: `AVAILABLE`, `HELD`, `PAYMENT_PENDING`, `SOLD`, `BLOCKED`, `MAINTENANCE`, `RESERVED`, `RECOVERY_HOLD`), hold, hàng đợi, giá — cùng quy tắc chuyển trạng thái như [domain-model §3.4](../08-system-design/domain-model.md#34-performance-seat-performance_seats--mod-04) |
| Agent | Người mua với thuộc tính lấy mẫu từ phân phối của kịch bản |
| Mô hình hệ thống | Độ trễ/khả năng lỗi của các thao tác (giữ ghế, thanh toán) theo phân phối được hiệu chỉnh từ số đo thật (MOD-13), không giả định |

### 2.2. Agent

| Thuộc tính | Phân phối (tham số kịch bản) |
|---|---|
| Loại | Categorical: lẻ / nhóm / VIP |
| Cỡ nhóm $k$ | Categorical trên $1..6$ (ví dụ `fx-groupsize-default`) |
| Ngân sách $B$ | Log-normal theo loại |
| Nhạy cảm giá | Xác suất mua $P(\text{mua} \mid p) = 1/(1 + e^{\eta (p - B)/B})$ |
| Nhạy cảm vị trí | Ngưỡng điểm $u_{\min}$: bỏ nếu Top-1 có $u < u_{\min}$ |
| Kiên nhẫn hàng đợi | Exponential/Weibull — bỏ hàng nếu thời gian chờ vượt |
| Bỏ giỏ | Bernoulli sau khi giữ ghế; thời gian thanh toán theo log-normal (có thể vượt TTL 300 s) |
| Thanh toán lỗi | Bernoulli theo tỷ lệ của nhà cung cấp mô phỏng ([ADR-013](../18-decisions/ADR-013-simulated-payment-provider.md)) |

### 2.3. Quá trình đến

Non-homogeneous Poisson $\lambda(t)$ với đỉnh tại mở bán (ví dụ tổng 200.000 người — mục tiêu nghiên cứu — phân bố theo đường cong đỉnh rồi suy giảm).
Lấy mẫu bằng **thinning (Lewis–Shedler)**: sinh ứng viên với $\lambda_{\max}$, chấp nhận với xác suất $\lambda(t)/\lambda_{\max}$.

### 2.4. Loại sự kiện

`Arrive`, `JoinQueue`, `Admit`, `ViewMap`, `RequestSeats` (gọi `selectSeats`/`optimizeBatch` thật), `HoldAttempt`, `HoldResult`, `StartPayment`, `PaymentResult`,
`AbandonQueue`, `AbandonCart`, `HoldExpire`, `PriceTick`, `AdmissionTick`, `IncidentStart`/`IncidentEnd` (Redis down, DB chậm $\times f$, worker dừng, WebSocket mất, đóng section),
`RecoveryOfferResponse`.

## 3. Tính tất định

| Quy tắc | Cách thực hiện |
|---|---|
| PRNG có seed | Thuật toán PRNG cụ thể (ví dụ họ xoshiro/PCG) là quyết định khi triển khai; bắt buộc: có seed 64-bit, chu kỳ dài, có cài đặt tham chiếu kiểm chứng được bằng test vector |
| Luồng ngẫu nhiên độc lập | Mỗi mối quan tâm có stream riêng: `seed_x = hash(masterSeed, "arrivals")`, `"behavior"`, `"payment"`, `"incident"`; agent $j$ dùng `hash(masterSeed, "agent", j)` ⇒ thêm một loại sự cố không làm lệch hành vi agent |
| Không I/O trong vòng lặp | Không đọc DB, không gọi mạng, không `Date.now()`; ghi kết quả theo lô **sau** khi chạy (hoặc theo checkpoint) vào `sim.run_events` |
| Thứ tự ổn định | Không duyệt `Map`/`Set` không thứ tự cho quyết định; sort ổn định có tie-break |
| Phiên bản | Lưu `masterSeed`, phiên bản kịch bản, commit SHA, phiên bản thư viện allocation vào `sim.runs` |
| Kiểm chứng | Chạy hai lần ⇒ so **hash chuỗi sự kiện** (SHA-256 của `(t, type, payload)` theo thứ tự) phải bằng nhau |

Số thực: các phép tính dấu phẩy động tất định trên cùng runtime và cùng thứ tự phép toán; so sánh chéo nền tảng không được đảm bảo — ghi rõ trong báo cáo.

## 4. Thuật toán

### 4.1. Baseline — time-stepped

Tăng $t$ theo bước cố định $\Delta t$ (ví dụ 100 ms), duyệt mọi agent mỗi bước: $O((T/\Delta t) \cdot n)$ — lãng phí khi đa số agent đang chờ; độ phân giải thời gian bị giới hạn bởi $\Delta t$.

### 4.2. Cải tiến — next-event DES

```text
function runSimulation(scenario, masterSeed, allocationLib):
    rng = streams(masterSeed)                                  // §3
    state = loadInitialState(scenario)                         // từ sim.scenarios, không đọc schema vận hành
    heap = MinHeap(key = (time, priority, seq)); seq = 0
    for a in sampleArrivals(scenario.lambda, rng.arrivals):    // thinning
        heap.push(Event(a.time, ARRIVE, a), seq++)
    schedule periodic AdmissionTick, PriceTick, HoldExpireSweep; schedule scenario.incidents
    log = []
    while heap not empty and heap.peek().time <= scenario.horizon:
        e = heap.pop()
        state.clock = e.time
        effects = handle(e, state, rng, allocationLib)        // dùng selectSeats / optimizeBatch / planReallocation thật
        for f in effects.newEvents: heap.push(f, seq++)
        log.append(e.digest())
        if checkpointDue(): flush(log, sim.run_events)
    return {kpis: computeKpis(state, log), eventLogHash: sha256(log)}
```

Mô phỏng hệ thống chịu tải (DB chậm, Redis down) bằng cách thay đổi **phân phối độ trễ/lỗi** của `HoldAttempt`, `StartPayment` trong cửa sổ sự cố — không mô phỏng chi tiết cấp mạng.

### 4.3. Đầu ra (KPI)

Doanh thu, occupancy, orphan seat rate, group satisfaction rate, thời gian chờ p50/p95, tỷ lệ bỏ hàng đợi/bỏ giỏ, số xung đột giữ ghế, số hold hết hạn,
số thanh toán lỗi; với dry-run phục hồi: tỷ lệ chấp nhận dự kiến, số hoàn tiền dự kiến. Kết quả nhiều seed: trung bình + khoảng tin cậy 95%.

### 4.4. Mở rộng theo đặc tả v2 (MOD-19)

| Chức năng | Kỹ thuật | Feature |
|---|---|---|
| Chạy lặp nhiều replication | Seed con `splitmix64(masterSeed + i)`; thống kê mean, độ lệch chuẩn mẫu, p5/p50/p95 nearest-rank; `exceedRate` theo ngưỡng rủi ro | FEAT-TWN-019 |
| Sinh tập khách giả lập, thay đổi sức chứa, chiến lược ghế, mô hình hoàn tiền | Phân phối của kịch bản, gọi đúng thư viện MOD-06/MOD-15 | FEAT-TWN-015, FEAT-TWN-016, FEAT-TWN-017, FEAT-TWN-007 |
| Chi phí – lợi ích và đề xuất | So sánh kịch bản trên cùng seed, kết quả lưu `sim.decision_analyses` | FEAT-TWN-018, FEAT-TWN-020 |
| Đẩy cấu hình đã mô phỏng sang sự kiện thật | Không tự áp dụng: tạo `sim.config_promotions` + approval subject `TWIN_CONFIG_PROMOTION` (MOD-01), phát `twin.config.promotion_requested`; module đích tự áp dụng | FEAT-TWN-022 |

Mô phỏng vẫn không ghi schema vận hành (INV-012); việc áp cấu hình là hành động của module đích sau khi được duyệt (người yêu cầu ≠ người duyệt).

## 5. Độ phức tạp

| | Time | Space |
|---|---|---|
| Time-stepped | $O((T/\Delta t)\cdot n)$ | $O(n + N)$ |
| Next-event DES | $O(E \log E_{q})$, $E$ tổng sự kiện, $E_q$ kích thước heap tối đa, cộng chi phí các lời gọi allocation | $O(E_q + N + n)$; log $O(E)$ ghi theo checkpoint |

Với 200.000 agent, mỗi agent ~10–20 sự kiện ⇒ $E \sim 2$–$4 \times 10^6$ sự kiện — ước lượng để lập kế hoạch, chưa đo.

## 6. Trade-offs

- Next-event nhanh và chính xác về thời gian nhưng khó song song hóa trong một run; song song hóa **giữa các run** (nhiều seed) thay vì trong một run.
- Dùng chung thư viện allocation đảm bảo trung thực nhưng làm mô phỏng chậm theo thư viện; cho phép chế độ "allocation stub" khi chỉ khảo sát hàng đợi.
- Mô hình hành vi là giả định; giá trị dự báo phụ thuộc hiệu chỉnh. Báo cáo mô phỏng phải ghi rõ "kết quả mô phỏng, không phải dữ liệu thật".

## 7. Edge Cases

- Hai sự kiện cùng thời điểm (ví dụ hold hết hạn và thanh toán thành công cùng mili-giây): thứ tự theo `priority` cố định (thanh toán đã khởi tạo trước TTL được ưu tiên, nhất quán với grace period `payment.grace_seconds`) rồi `seq`.
- Kịch bản không hợp lệ (tổng phân phối $\ne 1$, sơ đồ không tồn tại): từ chối trước khi chạy, run `FAILED`.
- Run bị hủy/tạm dừng (`PAUSED`): lưu checkpoint gồm trạng thái PRNG + heap để tiếp tục tất định.
- Hết bộ nhớ với kịch bản quá lớn: giới hạn số agent theo cấu hình; báo lỗi rõ ràng.

## 8. Benchmark Plan (PoC-07)

| Hạng mục | Thiết lập |
|---|---|
| Tính đúng | Chạy cùng (kịch bản, seed, commit) 10 lần ⇒ 10 hash bằng nhau; đổi seed ⇒ hash khác; thêm stream sự cố ⇒ trình tự đến của agent không đổi |
| Hiệu năng | Kịch bản 10.000 / 50.000 / 200.000 agent trên `fx-venue-10k` và `fx-venue-50k-grid`; đo sự kiện/giây, thời gian run, bộ nhớ đỉnh |
| Độ tin cậy KPI | Độ rộng khoảng tin cậy 95% theo số seed (10, 30, 100) |
| Seeds | Seed set S10; mở rộng 100 seed cố định cho phân tích độ biến thiên |
| Kết quả | Chưa đo |

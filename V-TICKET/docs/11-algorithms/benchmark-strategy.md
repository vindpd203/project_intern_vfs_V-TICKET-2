# Benchmark Strategy — Phương pháp đo tái lập được

> Phương pháp đo chung cho mọi thuật toán và PoC. Module điều phối: [MOD-13 Simulation & Performance Laboratory](../06-modules/13-performance-laboratory/README.md)
> (Phase 5; kết quả lưu `lab.benchmark_results`, sự kiện `lab.run.completed`). Trước Phase 5, các PoC chạy thủ công nhưng vẫn phải ghi bản ghi tái lập §2. File `benchmark-plan.md` của các module thuật toán tham chiếu tài liệu này
> và chỉ khai báo phần riêng (dataset, metric đặc thù). Trạng thái: **⬜ Not Started (Planned)** — **chưa có bất kỳ kết quả đo nào**.

## 1. Nguyên tắc

1. **Mục tiêu ≠ kết quả.** Các con số 50.000 ghế/sự kiện, 200.000 người truy cập, 50.000 người dùng đồng thời, 10.000 người cùng đặt một ghế,
   tái phân bổ 500–5.000 ghế, hoàn tiền hàng loạt 10.000 giao dịch là **mục tiêu nghiên cứu**. Báo cáo chỉ được ghi "đạt" khi có số đo kèm bản ghi tái lập (§2).
2. **Tái lập được** — mỗi kết quả phải chạy lại được từ bản ghi môi trường + dataset + seed.
3. **Trung thực về giới hạn** — benchmark trên một máy (rủi ro **R07** trong mindmap, xem [risk-management.md](../17-planning/risk-management.md)) không chứng minh khả năng mở rộng phân tán; mọi số "quy đổi quy mô" phải ghi rõ là ngoại suy.
4. **So sánh cặp** — so sánh thuật toán trên cùng dataset, cùng seed, cùng máy, xen kẽ thứ tự chạy.
5. **Tính đúng trước tốc độ** — mỗi benchmark thuật toán có bước kiểm tra kết quả (oracle, invariant) trước khi ghi số đo.

## 2. Bản ghi tái lập (reproducibility record)

Mỗi lần chạy lưu (vào `lab.test_runs`/`lab.benchmark_results`, schema `lab` tách khỏi vận hành — INV-012):

| Nhóm | Trường |
|---|---|
| Mã nguồn | Commit SHA, trạng thái working tree sạch (bắt buộc), hash lockfile, phiên bản thư viện allocation |
| Runtime | Phiên bản Node.js / Python / OR-Tools / PostgreSQL / trình duyệt; cờ runtime (ví dụ kích thước heap) |
| Máy | Model CPU, số core vật lý/logic, tần số, RAM, loại ổ đĩa, OS + kernel, chạy trên nguồn điện hay pin (laptop), Docker giới hạn `cpus`/`memory` |
| Cấu hình | Tham số PostgreSQL chính (`shared_buffers`, `max_connections`, pool size), cấu hình ứng dụng, feature flag |
| Dữ liệu | Mã fixture (§3), seed sinh dataset, kích thước thực tế |
| Chạy | Seed chạy, số lần warm-up, số lần lặp, thời điểm bắt đầu/kết thúc (UTC), người chạy |
| Kết quả | Số liệu thô (không chỉ tóm tắt), histogram, log lỗi, kết quả kiểm tra tính đúng |

## 3. Dataset chuẩn

Fixture được **sinh bằng thuật toán tất định từ seed** (không lưu dữ liệu cá nhân thật).

| Mã fixture | Mô tả | Dùng cho |
|---|---|---|
| `fx-venue-1k` | 1.000 ghế, 4 section hàng thẳng | Kiểm tra tính đúng với oracle |
| `fx-venue-10k` | 10.000 ghế, 12 section, có lối đi | Tối ưu, mô phỏng |
| `fx-venue-25k` | 25.000 ghế, hỗn hợp thẳng/cong | Điểm giữa để đo xu hướng tăng |
| `fx-venue-50k-grid` | 50.000 ghế, hàng thẳng (mục tiêu quy mô) | SSA, GSO, RCV, render |
| `fx-venue-50k-arc` | 50.000 ghế, hàng cong kiểu sân vận động | Render, hit-test, seat-generation |
| `fx-occupancy-{0,50,60,80,90,95}` | Mẫu chiếm chỗ áp lên venue, sinh bằng seat-selection mô phỏng nhóm theo `fx-groupsize-default` | Đo trên trạng thái thực tế |
| `fx-groupsize-default` | Phân phối cỡ nhóm 1:25%, 2:40%, 3:10%, 4:15%, 5:5%, 6:5% (**giả định**, hiệu chỉnh khi có dữ liệu) | SSA, GSO, FRG, TWN |
| `fx-incident-{500,1000,2500,5000}` | Đóng khu ảnh hưởng đúng số ghế đã bán tương ứng trên `fx-venue-50k-grid` + `fx-occupancy-90` | RCV (PoC-06) |
| `fx-refund-10000` | 10.000 đơn đã thanh toán mô phỏng để hoàn tiền hàng loạt | MOD-08 (benchmark thuộc module đó) |

**Seed set S10** (dùng thống nhất): `{11, 23, 37, 41, 53, 67, 79, 83, 97, 101}`. Mở rộng 100 seed: `1001..1100`.

## 3a. Loại kịch bản, môi trường và bộ đếm tính đúng (MOD-13)

**Loại kịch bản** (`lab.test_scenarios.type`) và mục tiêu nghiên cứu tương ứng — chi tiết [MOD-13 README](../06-modules/13-performance-laboratory/README.md), [technical-design.md](../06-modules/13-performance-laboratory/technical-design.md):

| `type` | Feature | Mục tiêu nghiên cứu được kiểm chứng (chưa đạt) |
|---|---|---|
| `LOAD` | FEAT-LAB-003 | 50.000 người dùng đồng thời |
| `STRESS` | FEAT-LAB-004 | Tìm điểm gãy (§4) |
| `SPIKE` | FEAT-LAB-005 | 200.000 người truy cập khi mở bán (qua phòng chờ MOD-05) |
| `SOAK` | FEAT-LAB-006 | Ổn định theo thời gian (rò rỉ bộ nhớ, hold hết hạn đúng 5 phút) |
| `CONCURRENCY` | FEAT-LAB-007 | 10.000 người cùng đặt một ghế; hoàn tiền hàng loạt 10.000 giao dịch |
| `FAILURE` | FEAT-LAB-008, FEAT-LAB-015 | Phục hồi sau worker dừng, mất kết nối DB, hủy sự kiện + hoàn tiền hàng loạt ([failure-simulation.md](../14-testing/failure-simulation.md)) |
| `BENCHMARK` | FEAT-LAB-009 | PoC-04..07, tái phân bổ 500–5.000 ghế (thuật toán MOD-15/MOD-12) |
| `SCALABILITY` | FEAT-LAB-014 | Hiệu suất mở rộng theo số instance — chỉ quy đổi, ghi rõ ngoại suy (R07) |

**Môi trường** (tên chuẩn theo MOD-14): `local`, `test` (CI), `staging`, `perf-lab`, `demo`. Benchmark hệ thống chỉ ghi số đo hợp lệ ở `perf-lab` (môi trường tách biệt, cấu hình máy được ghi lại); `test` chỉ chạy microbenchmark/kiểm tra tính đúng quy mô nhỏ; LAB bị tắt ở production. Tên cũ `ci` → `test`, `perf` → `perf-lab`.

**Bộ đếm tính đúng** (FEAT-LAB-016) chạy trong **mọi** run tác động luồng đặt vé/thanh toán, lấy mẫu trong lúc chạy (`LIVE`) và kiểm tra cuối sau TTL + grace (`FINAL`); bất kỳ bộ đếm nào > 0 ⇒ run `FAIL` (BR-LAB-007), số đo hiệu năng của run đó không được dùng:

| Bộ đếm | Invariant | Kỳ vọng |
|---|---|---|
| `double_sold_seats` | INV-001 | 0 (đặc tả v2: 0% bán trùng) |
| `duplicate_tickets` | INV-002 (chỉ tính ở `FINAL` vì nhất quán sau) | 0 |
| `duplicate_payments` | INV-004 | 0 |
| `duplicate_refunds` | INV-005 | 0 |
| `duplicate_ledger_entries` | Idempotency của MOD-08 | 0 |
| `duplicate_checkins` | INV-006 | 0 |

Đây là bước "tính đúng trước tốc độ" (§1.5) ở mức hệ thống; bằng chứng vi phạm (tối đa 100 ID mỗi bộ đếm) được điều tra bằng timeline MOD-20 trong môi trường test.

## 4. Phương pháp mở rộng quy mô (scaling methodology)

- Chạy lần lượt kích thước $n \in \{1k, 5k, 10k, 25k, 50k\}$ (hoặc tương ứng với tham số của bài toán: số nhóm, số ghế ảnh hưởng, số agent).
- Vẽ log-log latency theo $n$; ước lượng hệ số mũ thực nghiệm bằng hồi quy $\log t = a + b \log n$ và **so với độ phức tạp lý thuyết** trong tài liệu thuật toán. Chênh lệch lớn ⇒ điều tra (cache, GC, I/O).
- **Không ngoại suy** quá kích thước đã đo mà không ghi "ngoại suy"; không ngoại suy từ một máy sang cụm máy.
- Với tải đồng thời (PoC-01, k6): tăng dần tốc độ đến theo bậc (ramp) và tìm **điểm gãy** (knee) nơi p95 vượt SLO hoặc lỗi > 1%; báo cáo điểm gãy, không báo một con số "chịu được X người" duy nhất.
- Dùng **open model** (k6 `constant-arrival-rate`/`ramping-arrival-rate`) để tránh coordinated omission; ghi lại số request bị rớt (dropped iterations).

## 5. Báo cáo thống kê

| Hạng mục | Quy tắc |
|---|---|
| Phân vị | p50, p95, p99 (và max) cho latency; ghi số mẫu. Không báo p99 khi < 1.000 mẫu |
| Lặp lại | Microbenchmark thuật toán: warm-up ≥ 5 lần, đo ≥ 30 lần; benchmark hệ thống (k6): ≥ 5 lần chạy độc lập mỗi cấu hình |
| Tổng hợp | Trung vị của các lần chạy + IQR; khoảng tin cậy 95% bằng bootstrap (10.000 lần lấy mẫu lại) |
| Độ ổn định | Hệ số biến thiên (CV) > 10% ⇒ đánh dấu "không ổn định", tìm nguyên nhân trước khi kết luận |
| So sánh thuật toán | Chạy cặp cùng seed; kiểm định Wilcoxon signed-rank; báo cáo **độ lớn hiệu ứng** (chênh lệch trung vị, %) chứ không chỉ p-value |
| Chất lượng nghiệm | Optimality gap không âm theo chiều tối ưu: cực tiểu $(Z_H - Z^*)/\lvert Z^*\rvert$, cực đại $(Z^* - Z_H)/\lvert Z^*\rvert$ ([algorithm-overview.md §4](algorithm-overview.md#4-chỉ-số-dùng-chung)); chỉ tính so với CP-SAT trên instance CP-SAT chứng minh tối ưu; $Z^* = 0$ báo gap tuyệt đối; nếu chỉ có cận (timeout), ghi "gap ≤ x so với cận", không ghi là optimal |
| Ngoại lai | Giữ nguyên trong dữ liệu thô; chỉ loại khi có lý do ghi nhận (ví dụ máy bị throttle) |

## 6. Hạn chế benchmark trên một máy (R07)

- Bộ sinh tải (k6) và hệ thống được đo **tranh chấp CPU/RAM** nếu chạy cùng máy → tách bằng giới hạn Docker (`cpus`), pin core, hoặc chạy k6 trên máy thứ hai khi có; ghi rõ cách bố trí.
- Laptop bị **thermal throttling** và tiết kiệm điện → cắm nguồn, tắt chế độ tiết kiệm, ghi nhiệt độ/tần số nếu có thể; xen kẽ thứ tự chạy các biến thể.
- PostgreSQL trên cùng ổ đĩa với log/ứng dụng → độ trễ fsync khác môi trường thật.
- Mạng loopback không phản ánh độ trễ thực; nếu cần, thêm độ trễ nhân tạo và ghi rõ.
- 200.000 kết nối WebSocket có thể vượt giới hạn file descriptor/cổng của một máy → báo cáo giới hạn gặp phải thay vì kết luận về ứng dụng.
- Kết luận phải được viết dạng: "Trên cấu hình X, với dataset Y, seed Z: p95 = … ; chưa kiểm chứng trên môi trường phân tán."

## 7. Quy trình một lần benchmark

```mermaid
flowchart TD
    A["Chọn kịch bản và fixture"] --> B["Kiểm tra working tree sạch, ghi commit SHA"]
    B --> C["Sinh hoặc nạp dataset từ seed"]
    C --> D["Warm-up"]
    D --> E["Chạy đo lặp lại"]
    E --> F["Kiểm tra tính đúng: oracle và invariant"]
    F -->|Sai| G["Đánh dấu run không hợp lệ, không ghi số đo"]
    F -->|Đúng| H["Lưu số liệu thô và bản ghi tái lập vào schema lab"]
    H --> I["Tổng hợp thống kê: p50, p95, p99, CI"]
    I --> J["Báo cáo kèm giới hạn môi trường"]
```

## 8. Mẫu bảng kết quả

Bảng dưới là **mẫu**, chưa có dữ liệu. Ô kết quả chỉ được điền khi có bản ghi §2.

| Benchmark | Fixture | Thuật toán | Seed | p50 | p95 | p99 | Metric chất lượng | Commit | Máy | Trạng thái |
|---|---|---|---|---|---|---|---|---|---|---|
| PoC-04 seat selection | `fx-venue-50k-grid` + `fx-occupancy-80` | Sliding window | S10 | — | — | — | Top-1 khớp oracle | — | — | Chưa đo |
| PoC-05 global allocation | `fx-venue-10k`, 1.000 nhóm | Greedy + local search | S10 | — | — | — | Optimality gap | — | — | Chưa đo |
| PoC-06 recovery matching | `fx-incident-5000` | Min-cost flow hai pha | S10 | — | — | — | Tỷ lệ tái phân bổ | — | — | Chưa đo |

## 9. Liên kết

- Danh mục thuật toán: [algorithm-overview.md](algorithm-overview.md)
- Kiểm thử hiệu năng hệ thống: [performance-testing.md](../14-testing/performance-testing.md)
- Kiểm thử đồng thời: [concurrency-testing.md](../14-testing/concurrency-testing.md)
- Giám sát: [monitoring.md](../16-devops/monitoring.md)

# Algorithm Overview — V-TICKET 2.0

> Tài liệu **lý thuyết gốc (canonical theory)** cho toàn bộ thuật toán của V-TICKET 2.0.
> File `algorithms.md` của từng module (MOD-03, 05, 06, 07, 11, 12, 15, 16, 17, 18, 19 — đánh số mới theo đặc tả v2) chỉ mô tả cách module
> **áp dụng** thuật toán và tham chiếu về thư mục này cho mô hình toán, độ phức tạp và kế hoạch benchmark.
>
> Trạng thái: **⬜ Not Started (Planned)** — chưa có dòng code, chưa có số đo. Mọi con số quy mô
> (50.000 ghế/sự kiện, 200.000 người truy cập khi mở bán, 50.000 người dùng đồng thời, 10.000 người cùng đặt một ghế,
> giữ ghế 5 phút, tối đa 6 vé/đơn, tái phân bổ 500–5.000 ghế, hoàn tiền hàng loạt 10.000 giao dịch)
> là **mục tiêu nghiên cứu/benchmark**, không phải kết quả đã đạt.

## 1. Danh mục thuật toán

| # | Tài liệu | Bài toán | Module sử dụng | Phase | PoC liên quan | Trạng thái |
|---|---|---|---|---|---|---|
| 1 | [seat-generation.md](seat-generation.md) | Sinh ghế theo hàng thẳng/hàng cong, đánh số | [MOD-03](../06-modules/03-seat-map-engine/README.md) | Phase 1 (hàng thẳng/vòng cung, hình khu tham số) | — | ⬜ Not Started (Planned) |
| 2 | [spatial-indexing.md](spatial-indexing.md) | Hit-testing, viewport culling cho 50.000 ghế trên Canvas 2D | [MOD-03](../06-modules/03-seat-map-engine/README.md), [MOD-19](../06-modules/19-event-digital-twin/README.md) | Phase 1 (MAP); dùng lại ở Phase 2 (sơ đồ khách) | PoC-03 | ⬜ Not Started (Planned) |
| 3 | [seat-selection.md](seat-selection.md) | Tìm k ghế liền nhau tốt nhất cho một nhóm | [MOD-06](../06-modules/06-smart-seat-allocation/README.md), [MOD-18](../06-modules/18-explainable-recommendation/README.md) | Phase 3 | PoC-04 | ⬜ Not Started (Planned) |
| 4 | [global-optimization.md](global-optimization.md) | Phân bổ nhiều nhóm cùng lúc, giảm ghế lẻ | [MOD-15](../06-modules/15-global-seat-optimization/README.md) | Phase 3 | PoC-05 | ⬜ Not Started (Planned) |
| 5 | [queue-management.md](queue-management.md) | Điều tiết tốc độ cho vào bán, ước lượng thời gian chờ | [MOD-05](../06-modules/05-virtual-waiting-room/README.md) | Phase 2 | PoC-01 (gián tiếp) | ⬜ Not Started (Planned) |
| 6 | [fairness.md](fairness.md) | FIFO / lottery / weighted / quota / hybrid, ngẫu nhiên kiểm chứng được | [MOD-16](../06-modules/16-fair-access-engine/README.md) | Phase 4 (Weighted Lottery, Hybrid: Phase 5) | — | ⬜ Not Started (Planned) |
| 7 | [dynamic-pricing.md](dynamic-pricing.md) | Định giá theo nhu cầu/thời gian/tồn kho, tìm tổ hợp ưu đãi | [MOD-07](../06-modules/07-dynamic-pricing/README.md) | Phase 4 (bảng giá tĩnh + voucher cơ bản: lát cắt Phase 2) | — | ⬜ Not Started (Planned) |
| 8 | [seat-fragmentation.md](seat-fragmentation.md) | Đo và dự báo phân mảnh, ghế lẻ (orphan seat) | [MOD-17](../06-modules/17-predictive-seat-fragmentation/README.md), [MOD-11](../06-modules/11-ai-machine-learning/README.md) | Phase 3 (mô hình học MOD-11: Phase 5) | PoC-04/05 | ⬜ Not Started (Planned) |
| 9 | [seat-reallocation.md](seat-reallocation.md) | Tái phân bổ ghế khi sự cố, giữ nhóm | [MOD-12](../06-modules/12-adaptive-recovery/README.md) | Phase 4 | PoC-06 | ⬜ Not Started (Planned) |
| 10 | [simulation.md](simulation.md) | Discrete-event simulation tất định | [MOD-19](../06-modules/19-event-digital-twin/README.md), [MOD-13](../06-modules/13-performance-laboratory/README.md) | Phase 5 | PoC-07 | ⬜ Not Started (Planned) |
| 11 | [benchmark-strategy.md](benchmark-strategy.md) | Phương pháp đo tái lập được, báo cáo thống kê | [MOD-13](../06-modules/13-performance-laboratory/README.md) (mọi module thuật toán) | Xuyên suốt | Mọi PoC | ⬜ Not Started (Planned) |

## 1a. Bài toán kỹ thuật nổi bật (đặc tả v2 mục IX)

Ánh xạ 23 bài toán của [đặc tả v2 mục IX](../04-requirements/product-specification-v2.md#ix-những-bài-toán-kỹ-thuật-nổi-bật) sang module (đánh số mới), tài liệu và cách kiểm chứng.
Cột "PoC / benchmark" chỉ là **kế hoạch** — chưa có PoC nào chạy, chưa có số đo.

| # | Bài toán | Kỹ thuật (đặc tả) | Module | Tài liệu | PoC / benchmark |
|---|---|---|---|---|---|
| 1 | Vẽ 50.000 ghế | Canvas, WebGL, Viewport Culling | MOD-03 (MOD-04 hiển thị cho khách, MOD-19 dùng lại) | [spatial-indexing.md](spatial-indexing.md), [MOD-03 algorithms.md §9](../06-modules/03-seat-map-engine/algorithms.md) | PoC-03; [MOD-03 benchmark-plan](../06-modules/03-seat-map-engine/benchmark-plan.md). Canvas 2D là baseline ([ADR-006](../18-decisions/ADR-006-canvas-2d-seat-map.md)), WebGL chỉ là phương án dự phòng |
| 2 | Xác định ghế khi click | Quadtree, Spatial Index | MOD-03 | [spatial-indexing.md](spatial-indexing.md), [MOD-03 algorithms.md §5](../06-modules/03-seat-map-engine/algorithms.md) | PoC-03 (hit-test) |
| 3 | Sinh hàng ghế vòng cung | Geometry, Trigonometry | MOD-03 | [seat-generation.md](seat-generation.md), [MOD-03 algorithms.md §3, §11](../06-modules/03-seat-map-engine/algorithms.md) | [MOD-03 benchmark-plan](../06-modules/03-seat-map-engine/benchmark-plan.md) |
| 4 | Undo/Redo sơ đồ ghế | Command Pattern | MOD-03 | [design-patterns.md](../13-engineering/design-patterns.md), [MOD-03 algorithms.md §6](../06-modules/03-seat-map-engine/algorithms.md) | Unit test (không cần PoC) |
| 5 | Nhiều người cùng chọn một ghế | Transaction, Locking, Unique Constraint | MOD-04 | [concurrency-strategy.md](../08-system-design/concurrency-strategy.md), [ADR-012](../18-decisions/ADR-012-seat-hold-concurrency-control.md) | PoC-01; mục tiêu nghiên cứu 10.000 người/1 ghế, 0 bán trùng (INV-001) |
| 6 | Giữ ghế có thời hạn | TTL, Background Job | MOD-04 (job chạy trên MOD-14) | [concurrency-strategy.md](../08-system-design/concurrency-strategy.md) | PoC-01 (hold hết hạn trong lúc thanh toán) |
| 7 | Đồng bộ trạng thái ghế | WebSocket, Pub/Sub | MOD-04 phát, MOD-03 viewer áp delta | [websocket-events.md](../10-api/websocket-events.md), [MOD-03 algorithms.md §13](../06-modules/03-seat-map-engine/algorithms.md) | Kịch bản tải MOD-13 ([benchmark-strategy.md](benchmark-strategy.md)) |
| 8 | Hàng đợi quy mô lớn | FIFO, Priority Queue, Token Bucket | MOD-05, MOD-16 | [queue-management.md](queue-management.md), [fairness.md](fairness.md) | [MOD-05 benchmark-plan](../06-modules/05-virtual-waiting-room/benchmark-plan.md), [MOD-16 benchmark-plan](../06-modules/16-fair-access-engine/benchmark-plan.md) |
| 9 | Chọn ghế liên tiếp | Sliding Window, Prefix Sum | MOD-06 (MOD-18 giải thích) | [seat-selection.md](seat-selection.md) | PoC-04; [MOD-06 benchmark-plan](../06-modules/06-smart-seat-allocation/benchmark-plan.md) |
| 10 | Tối ưu phân bổ nhiều nhóm | Dynamic Programming, Constraint Programming | MOD-15 | [global-optimization.md](global-optimization.md) | PoC-05; [MOD-15 benchmark-plan](../06-modules/15-global-seat-optimization/benchmark-plan.md) |
| 11 | Tái phân bổ ghế | Matching, Min-Cost Max-Flow | MOD-12 (dùng lại lõi MOD-15) | [seat-reallocation.md](seat-reallocation.md) | PoC-06; [MOD-12 benchmark-plan](../06-modules/12-adaptive-recovery/benchmark-plan.md) |
| 12 | Dự báo phân mảnh | Interval Analysis, Predictive Modeling | MOD-17 (mô hình học: MOD-11) | [seat-fragmentation.md](seat-fragmentation.md) | PoC-04/05; [MOD-17 benchmark-plan](../06-modules/17-predictive-seat-fragmentation/benchmark-plan.md) |
| 13 | Thanh toán không trùng | Idempotency | MOD-08 (kernel `idempotency_records`) | [consistency-strategy.md](../08-system-design/consistency-strategy.md) | PoC-02 (INV-004) |
| 14 | Giao dịch tài chính | Double-entry Ledger | MOD-08 | [MOD-08 technical-design.md](../06-modules/08-wallet-payment/technical-design.md) | Test bất biến INV-003, INV-015; hoàn tiền hàng loạt 10.000 giao dịch (mục tiêu) |
| 15 | Đồng bộ nhiều nghiệp vụ | Saga, Transactional Outbox | Shared kernel; MOD-04, MOD-08, MOD-09, MOD-12 | [event-driven-design.md](../08-system-design/event-driven-design.md), [ADR-007](../18-decisions/ADR-007-transactional-outbox-event-log.md) | Kịch bản lỗi MOD-13 ([failure-simulation.md](../14-testing/failure-simulation.md)) |
| 16 | Định giá động | Strategy Pattern, Rule Engine | MOD-07 | [dynamic-pricing.md](dynamic-pricing.md) | [MOD-07 benchmark-plan](../06-modules/07-dynamic-pricing/benchmark-plan.md) |
| 17 | Quản lý trạng thái | State Machine | Mọi module | [domain-model.md §3](../08-system-design/domain-model.md#3-aggregate-và-trạng-thái-chuẩn), [design-patterns.md](../13-engineering/design-patterns.md) | Unit test bảng chuyển trạng thái |
| 18 | Truy vết giao dịch | Event Sourcing, Snapshot, Replay | MOD-20 | [MOD-20 technical-design.md](../06-modules/20-transaction-time-machine/technical-design.md), [event-driven-design.md](../08-system-design/event-driven-design.md) | Replay tất định trên dữ liệu MOD-13 |
| 19 | Mô phỏng sự kiện | Discrete-event Simulation | MOD-19, MOD-13 | [simulation.md](simulation.md) | PoC-07; [MOD-19 benchmark-plan](../06-modules/19-event-digital-twin/benchmark-plan.md) |
| 20 | Dự báo nhu cầu | Time Series, Regression | MOD-11 | [MOD-11 algorithms.md (A1, A8, A12)](../06-modules/11-ai-machine-learning/algorithms.md) | [MOD-11 benchmark-plan](../06-modules/11-ai-machine-learning/benchmark-plan.md) |
| 21 | Phát hiện bất thường | Anomaly Detection | MOD-11 (MOD-16 tiêu thụ để chấm điểm rủi ro) | [MOD-11 algorithms.md (A4, A13)](../06-modules/11-ai-machine-learning/algorithms.md), [fairness.md](fairness.md) | [MOD-11 benchmark-plan](../06-modules/11-ai-machine-learning/benchmark-plan.md) |
| 22 | Kiểm thử chịu tải | k6, Performance Testing | MOD-13 | [benchmark-strategy.md](benchmark-strategy.md), [performance-testing.md](../14-testing/performance-testing.md) | Mọi PoC; môi trường `perf-lab` |
| 23 | Giám sát hệ thống | OpenTelemetry, Prometheus, Grafana | MOD-14 | [monitoring.md](../16-devops/monitoring.md) | Dashboard dùng làm nguồn số đo cho MOD-13 |

## 2. Nguyên tắc thiết kế chung

1. **Hàm thuần (pure library)** — thuật toán phân bổ/tối ưu/phục hồi nhận *snapshot* + tham số + seed, trả về kết quả,
   **không** đọc/ghi database, không gọi mạng, không đọc đồng hồ hệ thống (đề xuất tại
   [ADR-009](../18-decisions/ADR-009-allocation-pure-library.md), Proposed). Module ứng dụng (BKG, GSO, RCV) chịu trách
   nhiệm lấy snapshot và **áp dụng** kết quả qua giao dịch có điều kiện ([ADR-012](../18-decisions/ADR-012-seat-hold-concurrency-control.md)).
2. **Kết quả thuật toán là đề xuất, không phải sự thật.** PostgreSQL là nguồn sự thật trạng thái ghế
   ([ADR-002](../18-decisions/ADR-002-postgresql-seat-source-of-truth.md)). Snapshot có thể cũ; khi giữ ghế thất bại
   (`BKG_SEAT_UNAVAILABLE`) phải thử ứng viên kế tiếp. Không thuật toán nào được vi phạm INV-001, INV-009, INV-011, INV-014
   ([business-invariants.md](../03-business-analysis/business-invariants.md)).
3. **Tất định (deterministic)** — cùng input + cùng seed ⇒ cùng output, bit-by-bit. Tie-break luôn theo khóa ổn định
   (`section_code`, `row_label`, `seat_number`, rồi `seat_id`). Cấm `Math.random()`, cấm phụ thuộc thứ tự duyệt `Map`/`Set`
   không xác định, cấm `Date.now()` trong lõi thuật toán.
4. **Có ngân sách thời gian (time budget) và fallback** — mọi thuật toán tối ưu có `timeoutMs`; hết hạn ⇒ trả lời tốt nhất hiện có
   hoặc fallback greedy (rủi ro R05 trong mindmap "tối ưu quá thời gian").
5. **Dùng chung giữa vận hành thật và mô phỏng** — Event Digital Twin (MOD-19) gọi đúng thư viện mà MOD-06/07/17 dùng,
   để kết quả mô phỏng có giá trị dự báo.
6. **Giải thích được** — hàm chấm điểm trả về cả điểm thành phần để MOD-18 sinh giải thích.
7. **Đối chiếu bằng lời giải tối ưu** — Python + OR-Tools (CP-SAT) dùng **offline** để tính nghiệm tối ưu/biên trên cho
   instance nhỏ, đo optimality gap của heuristic TypeScript. OR-Tools không chạy trong đường xử lý giao dịch.

Vị trí mã nguồn thư viện (mindmap gọi là `packages/allocation`; repository hiện chỉ có `V-TICKET/Backend` và
`V-TICKET/Frontend`) là **quyết định còn mở** — xem ADR-009.

## 3. Ký hiệu dùng chung

| Ký hiệu | Ý nghĩa |
|---|---|
| $p$ | Một suất diễn (`performances`) |
| $S$, $N = \lvert S\rvert$ | Tập ghế có số của suất diễn (`performance_seats`), mục tiêu $N \le 50.000$ |
| $\sigma(s), r(s), i(s)$ | Khu (section), hàng (row), chỉ số thứ tự của ghế $s$ trong hàng (tăng dần trái→phải theo hướng nhìn sân khấu) |
| $(x_s, y_s)$ | Tọa độ tâm ghế trong hệ tọa độ thế giới của `seat_map_version` (đơn vị: cm) |
| $\tau(s)$, $\pi(s)$ | Hạng vé và giá (VND, số nguyên) của ghế |
| $\mathrm{st}(s)$ | Trạng thái (8): `AVAILABLE`, `HELD`, `PAYMENT_PENDING`, `SOLD`, `BLOCKED`, `MAINTENANCE`, `RESERVED`, `RECOVERY_HOLD` ([domain-model §3.4](../08-system-design/domain-model.md#34-performance-seat-performance_seats--mod-04)); thuật toán chỉ coi `AVAILABLE` là ứng viên |
| $v(s) \in (0,1]$ | Hệ số tầm nhìn: 1, hoặc `partial_view_factor` nếu ghế có thuộc tính `map_seats.view_restriction` (MOD-03 — thuộc tính, **không** phải trạng thái) |
| $\mathrm{acc}(s) \in \{0,1\}$ | Ghế dành cho người cần hỗ trợ tiếp cận (wheelchair/companion) |
| **Row segment** | Dãy ghế cực đại trong cùng hàng, liên tiếp theo $i$, **không bị lối đi/vật cản chen giữa** (định nghĩa kề nhau dùng chung) |
| **Available run** | Dãy cực đại các ghế `AVAILABLE` liên tiếp trong một row segment; độ dài $L$ |
| **Orphan seat** | Ghế `AVAILABLE` nằm trong available run có $L < k_{\min}$ (mặc định $k_{\min} = 2$, tức run độ dài 1) |
| $g$, $k_g$ | Một nhóm (yêu cầu đặt chỗ) và số ghế yêu cầu, $1 \le k_g \le 6$ (`order.max_tickets`) |
| $T_g, B_g, a_g$ | Tập hạng vé chấp nhận, ngân sách tối đa, số ghế accessibility bắt buộc của nhóm |
| $b$ | Một **block** ứng viên: tập $k$ ghế (mặc định liên tiếp trong một row segment) |
| $u(g, b) \in [0,1]$ | Điểm hài lòng của nhóm $g$ với block $b$ ([seat-selection.md §2](seat-selection.md#2-mô-hình-toán)) |
| $W_k$ | Số cửa sổ độ dài $k$ trong toàn bộ row segment, $W_k \le N$ |

## 4. Chỉ số dùng chung

| Chỉ số | Công thức | Dùng ở |
|---|---|---|
| Allocation latency | Thời gian từ khi hàm nhận snapshot đến khi trả kết quả (đo trong tiến trình, không gồm I/O) | SSA, GSO, RCV |
| Occupancy rate | $\lvert\{s : \mathrm{st}(s) \in \{HELD, PAYMENT\_PENDING, SOLD\}\}\rvert / N_{sell}$, với $N_{sell}$ = ghế không ở `MAINTENANCE`, không `BLOCKED` lý do `PRODUCTION`/`NOT_FOR_SALE` và không `RESERVED` (ghế tầm nhìn hạn chế vẫn tính vì vẫn bán được) | GSO, TWN, FRG |
| Orphan seat rate | $\lvert\{\text{orphan seats}\}\rvert / N_{sell}$ | SSA, GSO, FRG |
| Group satisfaction rate | Tỷ lệ nhóm được phục vụ với block liền nhau **và** $u(g,b) \ge u_{\min}$ (mặc định 0,6) | SSA, GSO, RCV |
| Revenue | $\sum_{s\ \text{SOLD}} \pi(s)$ (VND) | GSO, PRC, TWN |
| Optimality gap | Bài toán cực tiểu: $(Z_H - Z^*)/\lvert Z^*\rvert$; cực đại: $(Z^* - Z_H)/\lvert Z^*\rvert$; $Z^*$ là nghiệm tối ưu do OR-Tools chứng minh, $Z_H$ là giá trị heuristic (luôn $\ge 0$; quy tắc và ví dụ ngay dưới bảng) | GSO, RCV |

**Quy tắc báo cáo optimality gap**

- Gap luôn không âm, hướng theo chiều tối ưu hóa: cực tiểu $(Z_H - Z^*)/\lvert Z^*\rvert$, cực đại $(Z^* - Z_H)/\lvert Z^*\rvert$. Ví dụ cực tiểu: $Z^* = 100$, chi phí heuristic $Z_H = 120$ ⇒ gap $= +20\%$ (không phải −20%).
- $Z^* = 0$: không chia, báo gap tuyệt đối $\lvert Z_H - Z^*\rvert$.
- Chỉ có cận của solver (timeout, chưa chứng minh tối ưu): báo "gap ≤ x so với cận" và không gọi là tối ưu. Kết quả solver hết thời gian không bao giờ được ghi là optimal.
- Gap chỉ tính khi cận và điểm heuristic cùng hàm mục tiêu ([GSO §6](../06-modules/15-global-seat-optimization/algorithms.md)).

## 5. Quan hệ giữa các thuật toán

```mermaid
flowchart LR
    GEN["seat-generation"] --> IDX["spatial-indexing"]
    GEN --> SEL["seat-selection"]
    SEL --> GLO["global-optimization"]
    SEL --> REA["seat-reallocation"]
    FRG["seat-fragmentation"] --> SEL
    FRG --> GLO
    QUE["queue-management"] --> FAI["fairness"]
    PRC["dynamic-pricing"] --> SEL
    SEL --> SIM["simulation"]
    GLO --> SIM
    REA --> SIM
    QUE --> SIM
    PRC --> SIM
    SIM --> BEN["benchmark-strategy"]
```

## 6. Hợp đồng hàm (function contract) dự kiến

Mô tả ở mức thiết kế, **không phải mã nguồn**. Tên chính xác chốt khi triển khai.

| Hàm | Input | Output | Ghi chú |
|---|---|---|---|
| `generateSeats` | Tham số hàng thẳng/cong, quy tắc đánh số | Danh sách ghế + tọa độ + nhãn | Thuần, tất định |
| `buildSeatIndex` | Danh sách ghế (tọa độ, kích thước) | Chỉ mục không gian | Chạy trên trình duyệt và server |
| `selectSeats` | Snapshot khả dụng, yêu cầu nhóm, `selectionMode` (8 chế độ), `topK`, `timeoutMs` | Top-K block + điểm thành phần | MOD-06, MOD-18 |
| `optimizeBatch` | Snapshot, danh sách nhóm, mục tiêu, `timeoutMs` | Gán nhóm→block, nhóm không phục vụ được, chỉ số | MOD-15 |
| `planReallocation` | Ghế/vé bị ảnh hưởng, ghế thay thế, chiến lược | Các phương án + chi phí + chỉ số | MOD-12 |
| `computeFragmentation` | Snapshot | Run-length histogram, orphan rate, FI | MOD-17 |
| `orderEntries` | Danh sách lượt xếp hàng, chính sách, seed đã cam kết | Thứ tự cho vào bán | MOD-16 |
| `scoreRisk` | Tín hiệu rủi ro (`risk_signals`), bộ luật đã publish (`risk_rule_sets`) | Điểm rủi ro + mã lý do | MOD-16 ([fairness.md §10](fairness.md#10-chấm-điểm-rủi-ro-và-chống-lạm-dụng-đặc-tả-v2-mục-162)) |
| `quotePrice` | Bảng giá, chính sách, tín hiệu nhu cầu, thời điểm | Giá đã kẹp trần/sàn | MOD-07 |

## 7. Liên kết

- Kế hoạch đo: [benchmark-strategy.md](benchmark-strategy.md)
- Domain model và trạng thái chuẩn: [domain-model.md](../08-system-design/domain-model.md)
- Chiến lược đồng thời: [concurrency-strategy.md](../08-system-design/concurrency-strategy.md)
- Kiểm thử hiệu năng: [performance-testing.md](../14-testing/performance-testing.md)
- Rủi ro: [risk-management.md](../17-planning/risk-management.md)

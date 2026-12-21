# Global Optimization — Phân bổ nhiều nhóm cùng lúc

> Lý thuyết gốc cho **Global Seat Optimization**. Module sử dụng: [MOD-15 Global Seat Optimization](../06-modules/15-global-seat-optimization/README.md) (Phase 3; áp dụng chi tiết: [algorithms.md](../06-modules/15-global-seat-optimization/algorithms.md), [complexity-analysis.md](../06-modules/15-global-seat-optimization/complexity-analysis.md), [benchmark-plan.md](../06-modules/15-global-seat-optimization/benchmark-plan.md));
> mô hình được tái dùng cho [seat-reallocation.md](seat-reallocation.md) (MOD-12) và đánh giá chính sách trong
> [MOD-19 Event Digital Twin](../06-modules/19-event-digital-twin/README.md). Kiểm chứng tại **PoC-05 global allocation**.
> Trạng thái: **⬜ Not Started (Planned)**.

## 1. Problem Statement

Chọn ghế từng nhóm theo thứ tự đến (seat-selection) là tối ưu cục bộ: nhóm 2 người chọn giữa một run 4 ghế có thể khiến hai nhóm 2 người
sau đó không còn chỗ liền nhau và để lại ghế lẻ. MOD-15 gom các yêu cầu trong một **cửa sổ lô** (batch window, ví dụ 1–5 giây khi tải cao,
hoặc toàn bộ yêu cầu của một đợt presale/lottery) và phân bổ đồng thời để:

- phục vụ nhiều nhóm/ghế nhất có thể với block liền nhau,
- tối đa hài lòng nhóm,
- tối thiểu ghế lẻ (orphan seat),
- tôn trọng doanh thu và ràng buộc hạng vé/ngân sách/accessibility.

Kết quả được áp dụng bằng hold loại `ALLOCATION` ([domain-model §3.5](../08-system-design/domain-model.md)) trong transaction có điều kiện,
rồi phát `allocation.batch.completed`. Thứ tự ưu tiên giữa các nhóm khi khan hiếm do chính sách MOD-16 quyết định ([fairness.md](fairness.md)).

## 2. Mô hình toán (Integer Linear Programming)

### 2.1. Biến và tập

- $G$: tập nhóm trong lô, $\lvert G\rvert = m$; $\mathcal{C}_g$: tập block ứng viên hợp lệ của nhóm $g$ (đã lọc hard constraint của [seat-selection §2.3](seat-selection.md#23-ràng-buộc)).
- $x_{g,b} \in \{0,1\}$: nhóm $g$ nhận block $b$.
- $f_s \in \{0,1\}$ (biến phụ thuộc): ghế $s$ còn trống sau phân bổ: $f_s = 1 - \sum_{g}\sum_{b \ni s} x_{g,b}$ với $s$ ban đầu `AVAILABLE`; $f_s = 0$ với ghế đã bận/khóa; ghế ngoài biên row segment coi $f = 0$.
- $o_s \ge 0$: chỉ báo ghế lẻ.

### 2.2. Hàm mục tiêu (weighted, có thể lexicographic)

$$\max \; \alpha \sum_{g}\sum_{b} k_g\,x_{g,b} \;+\; \beta \sum_{g}\sum_{b} u(g,b)\,x_{g,b} \;+\; \gamma \sum_{g}\sum_{b} \frac{P(b)}{P_{ref}}\,x_{g,b} \;-\; \lambda \sum_{s} o_s$$

- Số hạng 1: số ghế được phục vụ; 2: hài lòng; 3: doanh thu chuẩn hóa; 4: phạt ghế lẻ.
- Chế độ **lexicographic** (đề xuất mặc định): tối đa số hạng 1 trước, cố định giá trị đó, rồi tối ưu phần còn lại — tránh đánh đổi bất ngờ giữa "phục vụ thêm một nhóm" và "điểm đẹp hơn".

### 2.3. Ràng buộc

| # | Loại | Ràng buộc |
|---|---|---|
| C1 | Hard | Mỗi nhóm tối đa một block: $\sum_{b \in \mathcal{C}_g} x_{g,b} \le 1 \;\; \forall g$ |
| C2 | Hard | Mỗi ghế tối đa một nhóm: $\sum_{g}\sum_{b \ni s} x_{g,b} \le 1 \;\; \forall s$ (phản chiếu INV-001 trong mô hình) |
| C3 | Hard | Hạng vé, ngân sách, accessibility, liền nhau: mã hóa bằng cách chỉ sinh $b \in \mathcal{C}_g$ hợp lệ |
| C4 | Hard | Quota (MOD-16): $\sum_{g \in Q}\sum_b k_g x_{g,b} \le cap_Q$ cho mỗi bucket $Q$ |
| C5 | Hard (tùy chính sách) | Ưu tiên công bằng: nếu nhóm $g$ đứng trước $h$ trong thứ tự MOD-16 và $k_g \le k_h$ thì không được phục vụ $h$ mà bỏ $g$ khi $g$ có block khả thi — mã hóa $\sum_b x_{h,b} \le \sum_b x_{g,b} + (1 - \text{feasible}_g)$ |
| C6 | Soft (linearized) | Ghế lẻ: $o_s \ge f_s - f_{s-1} - f_{s+1}$ với hàng xóm trong cùng row segment — nếu $s$ trống và hai bên đều bận/biên thì $o_s \ge 1$ |

Vì $o_s$ chỉ có cận dưới và bị phạt trong mục tiêu, nghiệm tối ưu đặt $o_s = \max(0, f_s - f_{s-1} - f_{s+1})$ — đúng định nghĩa orphan với $k_{\min}=2$.

### 2.4. Kích thước

Số biến $\approx \sum_g \lvert\mathcal{C}_g\rvert + N$. Không lọc: $\lvert\mathcal{C}_g\rvert \approx W_{k_g} \approx N$ ⇒ với $N = 50.000$, $m = 1.000$ là $\sim 5\times 10^7$ biến — **không khả thi** trong đường xử lý.
Do đó bắt buộc: (a) **cắt tỉa ứng viên** Top-$K_c$ mỗi nhóm từ seat-selection (ví dụ $K_c = 50$); (b) **phân rã theo section** khi yêu cầu nhóm chỉ định section.

## 3. Baseline Algorithm — Greedy tuần tự

Phục vụ nhóm theo thứ tự (FIFO hoặc thứ tự MOD-16), mỗi nhóm lấy Top-1 của seat-selection, cập nhật snapshot. Biến thể **largest-group-first**
(giống First-Fit Decreasing của bin packing): xếp nhóm $k$ lớn trước khi thứ tự công bằng cho phép (ví dụ trong cùng một "bậc" lottery).

## 4. Improved Algorithms

### 4.1. Greedy + phạt phân mảnh + local search

1. Greedy như §3 nhưng điểm dùng $u(g,b)$ có trọng số fragmentation tăng (ưu tiên block lấp kín run: $L = k$, hoặc để lại phần dư $\ge 2$).
2. Local search trên lời giải: (i) **relocate** — chuyển một nhóm sang block trống khác; (ii) **swap** — hoán đổi block của hai nhóm cùng kích thước/hạng; (iii) **insert** — thử chèn nhóm chưa phục vụ bằng cách dịch tối đa hai nhóm khác trong cùng run.
3. Dừng khi không còn cải thiện hoặc hết `timeoutMs`.

### 4.2. ILP / CP-SAT (tham chiếu)

Giải mô hình §2 bằng **OR-Tools CP-SAT** (Python) trên instance đã cắt tỉa. Vai trò:

- **Offline**: tính nghiệm tối ưu/biên trên cho dataset benchmark → đo optimality gap của 4.1 (hướng và quy tắc: [algorithm-overview.md §4](algorithm-overview.md#4-chỉ-số-dùng-chung); kết quả timeout không ghi là tối ưu).
- **Online (tùy chọn, sau Phase 3)**: chỉ khi PoC-05 chứng minh thời gian giải nằm trong ngân sách; mặc định Phase 3 chạy 4.1 trong TypeScript. Trước PoC-05, chiến lược Python (`ILP_CPSAT`, `CP_SAT_INTERVAL`, `PARETO_EPSILON`) chỉ chạy ở dry-run (BR-GSO-039).

### 4.3. Timeout + fallback

```text
function optimizeBatch(snapshot, groups, objective, timeoutMs, seed):
    order = fairnessOrder(groups)                          // từ MOD-16, tất định
    for g in groups: g.candidates = selectSeats(snapshot, g, w, topK = Kc).blocks
    best = greedy(snapshot, order)                         // luôn có lời giải khả thi trong O(m * N)
    deadline = start + timeoutMs
    if solverEnabled and size(groups) <= SOLVER_MAX_GROUPS:
        sol = solveCpSat(model(groups, snapshot, objective), timeLimit = 0.7 * timeoutMs, seed)
        if sol.status in {OPTIMAL, FEASIBLE} and value(sol) > value(best): best = sol
    while now() < deadline and improved:
        best = localSearchStep(best, rng(seed))            // relocate / swap / insert
    assert noSeatAssignedTwice(best)                       // C2, kiểm tra lại trước khi trả
    return {assignments: best, unserved: groups - served(best), metrics(best), status}
```

`now()` ở đây là đồng hồ ngân sách được **truyền vào** (injected clock) để mô phỏng tất định được.

## 5. Độ phức tạp

| Thuật toán | Time | Space |
|---|---|---|
| Greedy tuần tự (dùng sliding window mỗi nhóm) | $O(m \cdot N \log K)$ | $O(N)$ |
| Sinh ứng viên Top-$K_c$ | $O(m \cdot N \log K_c)$ | $O(m K_c)$ |
| Local search | $O(I_{\max} \cdot m \cdot K_c)$ mỗi vòng xấu nhất | $O(m K_c)$ |
| ILP/CP-SAT | NP-hard (bài toán chứa set packing); thời gian thực tế phụ thuộc instance, bị chặn bởi time limit | $O(m K_c + N)$ biến |

## 6. Chỉ số

Allocation latency, occupancy rate, orphan seat rate, group satisfaction rate, revenue — định nghĩa tại
[algorithm-overview.md §4](algorithm-overview.md#4-chỉ-số-dùng-chung); thêm: **served-seat ratio** $\sum k_g x / \sum k_g$, **optimality gap** không âm so với CP-SAT (cực đại: $(Z^* - Z_H)/\lvert Z^*\rvert$; $Z^* = 0$ báo gap tuyệt đối; chỉ có cận thì ghi "gap ≤ x so với cận"),
**fairness violation count** (số cặp vi phạm C5).

## 7. Trade-offs

- Lô lớn → chất lượng cao hơn nhưng khách chờ lâu hơn (latency = thời gian gom + thời gian giải). Cửa sổ lô là tham số cấu hình theo suất diễn.
- Lexicographic dễ giải thích cho Organizer; weighted linh hoạt hơn nhưng khó giải thích vì sao một nhóm bị bỏ.
- Phân bổ lô chiếm ghế bằng hold `ALLOCATION`: nếu khách không thanh toán trong TTL, ghế trả lại — tối ưu toàn cục có thể bị phá vỡ một phần; chấp nhận, chạy lại ở lô sau.
- CP-SAT cho chất lượng tốt nhất nhưng là phụ thuộc Python ngoài tiến trình Express → chỉ dùng offline/dry-run trong Phase 3 (giảm rủi ro R05).

## 8. Edge Cases

- Không nhóm nào có ứng viên (sold out cục bộ): trả `unserved = G`, không lỗi.
- Hai nhóm có cùng ứng viên duy nhất: C2 buộc một nhóm bị bỏ; thứ tự công bằng quyết định ai được.
- Snapshot cũ: một block trong lời giải đã bị giữ khi áp dụng → MOD-15 giữ **từng nhóm một transaction**; nhóm thất bại được đưa vào lô kế tiếp, nhóm khác không bị rollback.
- Lô chứa nhóm của nhiều suất diễn: tách theo `performance_id` trước khi tối ưu (INV-014).
- Timeout trước khi greedy xong (lô quá lớn): trả phần đã phân bổ + phần còn lại vào lô sau; ghi `status = PARTIAL`.

## 8a. Danh mục chiến lược theo đặc tả v2 (mục 15)

Đặc tả v2 liệt kê 7 họ thuật toán; MOD-15 hiện thực mỗi họ thành một **chiến lược** chạy trên cùng tập ghế `AVAILABLE`, cùng ràng buộc cứng và cùng hàm mục tiêu để so sánh công bằng ([MOD-15 algorithms.md §12](../06-modules/15-global-seat-optimization/algorithms.md#12-danh-mục-thuật-toán-nghiên-cứu-theo-đặc-tả-v2)):

| Họ (đặc tả) | Chiến lược MOD-15 | Live / dry-run | Mục ở file này |
|---|---|---|---|
| Dynamic Programming | `DP_SEGMENT_MATCHING` (bước lấp đoạn) | Dry-run | — (chỉ ở module) |
| Bipartite Matching | `DP_SEGMENT_MATCHING` (bước gán) | Dry-run | [seat-reallocation.md §4.1](seat-reallocation.md) |
| Min-Cost Max-Flow | `MCMF_ZONE_BALANCE`; bộ giải dùng lại cho MOD-12 | Dry-run, thư viện | [seat-reallocation.md §4.2](seat-reallocation.md) |
| Integer Programming | `ILP_CPSAT` | Dry-run, cận trên | §4.2 |
| Constraint Programming | `CP_SAT_INTERVAL` | Dry-run (dataset nhỏ) | §4.2 |
| Multi-objective | Weighted/lexicographic (mọi chiến lược); `PARETO_EPSILON` | Live (weighted) / dry-run (Pareto) | §2.2 |
| Heuristic | `GREEDY`, `LOCAL_SEARCH`, `LARGEST_FIRST_GREEDY` | Live + dry-run | §3, §4.1 |

- **Ví dụ đặc tả v2** (hàng A 6 ghế, hàng B 4 ghế, nhóm 4 người đến trước nhóm 6 người): phân bổ lần lượt phục vụ 4 khách và để 2 ghế lẻ; tối ưu toàn cục phục vụ 10 khách, 0 ghế lẻ — lời giải chi tiết và điểm giả định ở [MOD-15 algorithms.md §11](../06-modules/15-global-seat-optimization/algorithms.md#11-ví-dụ-của-đặc-tả-v2--giải-chi-tiết). Đây là ví dụ minh họa, không phải số đo.
- Trọng số mục tiêu được lưu thành hồ sơ có phiên bản (`allocation_objective_profiles`). Bước `MANUAL_APPROVAL` của batch là **xác nhận vận hành** trong batch (Organizer duyệt commit), không phải phê duyệt quản trị qua engine phê duyệt chung MOD-01.
- Đếm ghế lẻ dùng hàm của MOD-17 (lát cắt Phase 3); hàm `countOrphans` của SSA là Deprecated (ADR-014), chỉ chuyển tiếp (delegate) sang MOD-17 trong giai đoạn chuyển đổi.

## 9. Benchmark Plan (PoC-05)

| Hạng mục | Thiết lập |
|---|---|
| Dataset | `fx-venue-10k`, `fx-venue-50k-grid`; lấp đầy ban đầu 0% và 60%; lô $m \in \{50, 200, 1.000, 5.000\}$ nhóm theo `fx-groupsize-default` ([benchmark-strategy.md §3](benchmark-strategy.md#3-dataset-chuẩn)) |
| So sánh | Greedy FIFO · Greedy largest-first · Greedy + local search · CP-SAT (time limit 1 s, 10 s, 60 s) |
| Metrics | Allocation latency p50/p95/p99, occupancy, orphan seat rate, group satisfaction rate, revenue, served-seat ratio, optimality gap (trên instance CP-SAT chứng minh tối ưu), tỷ lệ timeout/fallback |
| Seeds | Seed set S10 cho cả sinh dataset và local search; CP-SAT đặt `random_seed` + `num_workers = 1` khi cần tái lập tuyệt đối |
| Kết quả | Chưa đo |

## Giới hạn khi diễn giải cận

Áp dụng [GSO §6](../06-modules/15-global-seat-optimization/algorithms.md) khi báo cáo gap. Chỉ so cận và điểm tuyến tính tính trên cùng tập ứng viên, cùng ràng buộc, hệ số nguyên và scale. F đánh giá lại theo số nhóm phục vụ, không dùng để trừ khỏi cận CP-SAT.

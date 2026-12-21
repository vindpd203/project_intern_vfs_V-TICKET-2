# Seat Reallocation — Tái phân bổ ghế khi xảy ra sự cố

> Lý thuyết gốc cho bước "Sinh ứng viên ghế thay thế → Tối ưu phục hồi, giữ nhóm → So sánh phương án" của **Adaptive Recovery**.
> Module sử dụng: [MOD-12 Adaptive Recovery](../06-modules/12-adaptive-recovery/README.md) (Phase 4); dry-run trước Phase 5 dùng dry-run nội bộ
> của MOD-12 / dry-run của MOD-15, mô phỏng [MOD-19 Event Digital Twin](../06-modules/19-event-digital-twin/README.md) là tùy chọn từ Phase 5.
> Áp dụng chi tiết: [MOD-12 algorithms.md](../06-modules/12-adaptive-recovery/algorithms.md), [complexity-analysis.md](../06-modules/12-adaptive-recovery/complexity-analysis.md),
> [benchmark-plan.md](../06-modules/12-adaptive-recovery/benchmark-plan.md). Kiểm chứng tại **PoC-06 recovery matching**.
> Trạng thái: **⬜ Not Started (Planned)**.

## 1. Problem Statement

Một khu ghế bị đóng (hỏng hạ tầng, thay đổi sân khấu, yêu cầu an ninh) sau khi vé đã bán. Mục tiêu nghiên cứu: **500–5.000 ghế** bị ảnh hưởng cần tái phân bổ.
Thuật toán nhận danh sách vé/đơn bị ảnh hưởng và tập ghế thay thế, sinh **nhiều phương án** theo các chiến lược khác nhau để Operator so sánh và
Organizer phê duyệt (SOD-02). Ràng buộc nghiệp vụ cốt lõi:

- **Không tự ý đổi ghế đã xác nhận** (INV-011): kết quả chỉ là `recovery_options`/`recovery_offers`; khách chấp nhận hoặc hết hạn → hành động mặc định đã duyệt (mặc định hoàn tiền).
- **Phương án cuối là hoàn tiền**; không nhóm nào bị bỏ rơi mà không có phương án.
- Ghế thay thế được giữ bằng hold loại `RECOVERY`, ghế ở trạng thái `RECOVERY_HOLD` ([domain-model §3.4](../08-system-design/domain-model.md#34-performance-seat-performance_seats--mod-04)) trong thời gian chờ khách phản hồi (`recovery.offer_response_hours`); khách từ chối/hết hạn ⇒ `RECOVERY_HOLD → AVAILABLE`.
- **Giới hạn vòng lặp, thời hạn phản hồi**: thuật toán có `timeoutMs`; quy trình có số vòng offer tối đa.

## 2. Mô hình toán

### 2.1. Tập và biến

- $G_A$: các nhóm bị ảnh hưởng (một nhóm = các vé cùng một đơn trong khu bị ảnh hưởng), cỡ $k_g$, ghế gốc $b^0_g$, hạng $\tau_g$, tổng giá đã trả $P^0_g$, nhu cầu accessibility $a_g$.
- $R$: ghế thay thế = ghế `AVAILABLE` của cùng suất diễn (ưu tiên) + ghế đang `RECOVERY_HOLD` của chính sự cố này (ghế `RESERVED` cho vé mời không dùng trừ khi Organizer trả về bán công khai); suất diễn khác được mô hình như **lựa chọn** riêng, không trộn ghế.
- $\mathcal{C}_g$: block ứng viên cho nhóm $g$ trong $R$ (sinh bằng seat-selection, có thể gồm block tách hàng có phạt).
- $x_{g,b} \in \{0,1\}$; $z_g \in \{0,1\}$: nhóm $g$ nhận hoàn tiền (không có ghế).

### 2.2. Chi phí và hài lòng của một cặp $(g, b)$

| Thành phần | Định nghĩa |
|---|---|
| Chi phí bồi hoàn $c^{\$}(g,b)$ | $\max(0, P^0_g - P(b))$ (hoàn chênh lệch khi hạ hạng) + voucher bồi thường theo chính sách; **khách không bao giờ trả thêm** khi được nâng hạng |
| Khoảng cách vị trí $c^{d}(g,b)$ | Khoảng cách trung bình chuẩn hóa từ $b^0_g$ tới $b$ |
| Hạ hạng $c^{\tau}(g,b)$ | Số bậc hạng vé bị hạ |
| Tách nhóm $c^{sep}(g,b)$ | $1 - $ adjacency của $b$ (0 nếu liền nhau trong một row segment) |
| Hài lòng $sat(g,b)$ | $u(g,b)$ của [seat-selection](seat-selection.md#22-hàm-mục-tiêu) với trọng số recovery, trừ phạt $c^{\tau}, c^{sep}$ |
| Chi phí hoàn tiền $c^{ref}_g$ | $P^0_g$ + chi phí vận hành hoàn tiền |

### 2.3. Ràng buộc

| Loại | Ràng buộc |
|---|---|
| Hard | Mỗi nhóm đúng một kết cục: $\sum_b x_{g,b} + z_g = 1$ |
| Hard | Mỗi ghế thay thế tối đa một nhóm: $\sum_g \sum_{b \ni s} x_{g,b} \le 1$ |
| Hard | Accessibility: $b$ phải có $\ge a_g$ ghế accessibility |
| Hard | Không nâng giá với khách; cùng suất diễn (INV-014) cho ghế trong $R$ |
| Hard | Ngân sách bồi hoàn: $\sum c^{\$} x + \sum c^{ref} z \le B_{rec}$ nếu Organizer đặt trần (vượt ngưỡng → Accountant duyệt phần tài chính, SOD-02) |
| Soft | Giữ nhóm liền nhau; gần vị trí gốc; không hạ hạng |

### 2.4. Chiến lược (vector trọng số trên cùng mô hình)

Mục tiêu chung: $\min \sum_{g,b} \big(w_{\$}\hat c^{\$} + w_d c^{d} + w_{\tau} c^{\tau} + w_{sep} c^{sep} - w_{sat}\,sat\big)x_{g,b} + \sum_g w_{ref}\hat c^{ref}_g z_g$
($\hat c$ là chi phí chuẩn hóa về $[0,1]$).

| Chiến lược | Thiết lập |
|---|---|
| Minimize Cost | $w_{\$}, w_{ref}$ lớn; các trọng số khác nhỏ |
| Maximize Satisfaction | $w_{sat}$ lớn, $w_d, w_\tau$ vừa |
| Maximize Reallocated | Lexicographic: trước tiên $\min \sum_g z_g$ (tối đa số nhóm có ghế, có thể đếm theo ghế $\sum k_g z_g$), sau đó Balanced |
| Minimize Group Separation | $w_{sep} \to$ rất lớn (hoặc hard: chỉ block liền nhau), rồi Balanced |
| Balanced (mặc định đề xuất) | Trọng số đều trên thành phần đã chuẩn hóa; Organizer có thể chỉnh |

Mọi phương án được báo cáo cùng bộ chỉ số (§7) để so sánh công bằng, bất kể chiến lược tối ưu theo gì.

## 3. Baseline Algorithm — Greedy theo nhóm

Sắp xếp nhóm: accessibility trước, rồi $k_g$ giảm dần, rồi hạng cao trước (khách trả nhiều bị ảnh hưởng nhiều), tie-break `order_id`.
Mỗi nhóm lấy block có chi phí thấp nhất còn trống (seat-selection trên $R$ với trọng số chiến lược); không có ⇒ $z_g = 1$.
$O(\lvert G_A\rvert \cdot \lvert R\rvert \log K)$. Đơn giản, luôn khả thi, nhưng nhóm đầu có thể "chiếm" block mà nhóm sau cần hơn.

## 4. Improved Algorithms

### 4.1. Hungarian / bipartite matching (mức ghế hoặc mức nhóm đã khóa cỡ)

- **Mức nhóm, block cố định:** xây ma trận chi phí $\lvert G_A\rvert \times \lvert\mathcal{B}\rvert$ với $\mathcal{B}$ là tập block **rời nhau** được cắt sẵn từ $R$ theo từng cỡ $k$ (ví dụ chia run thành block cỡ 2, 4, 6); cột giả "hoàn tiền" với chi phí $c^{ref}$. Bài toán gán tối ưu chính xác — Hungarian $O(n^3)$.
- **Mức ghế (cho khách đơn lẻ, $k_g = 1$):** gán ghế ↔ ghế, $n \le 5.000$ ⇒ $n^3 \approx 1{,}25 \times 10^{11}$ phép toán là quá lớn cho Hungarian dày đặc; dùng biến thể **thưa** (chỉ cạnh tới $K$ ghế gần nhất cùng/hạng thấp hơn) với thuật toán shortest augmenting path (Jonker–Volgenant) hoặc auction — $O(n \cdot E \log n)$ thực tế.
- Hạn chế: cắt block cố định làm mất lời giải mà nhóm dùng block chồng lên nhau.

### 4.2. Min-cost max-flow (phân bổ hai pha)

Pha 1 — **phân bổ tổng hợp theo vùng** bằng min-cost flow: nguồn → nút nhóm (dung lượng $k_g$) → nút vùng (row segment hoặc section, chi phí $\hat c(g, \text{vùng})$, chỉ có cạnh nếu vùng có run $\ge k_g$) → đích (dung lượng = số ghế trống của vùng); cạnh nhóm → "hoàn tiền" chi phí $c^{ref}$. Luồng nguyên ⇒ quyết định nhóm vào vùng nào.
Pha 2 — **xếp chỗ trong vùng**: với mỗi vùng, gọi global-optimization ([global-optimization.md](global-optimization.md)) cho các nhóm được gán, đảm bảo liền nhau; nhóm không xếp được quay lại pha 1 với vùng đó bị cấm (tối đa $I_{\max}$ vòng — "giới hạn vòng lặp").
Độ phức tạp pha 1: successive shortest path $O(F \cdot E \log V)$ với $F = \sum k_g \le 5.000$.

### 4.3. ILP tham chiếu

Mô hình §2 giải bằng CP-SAT offline trên instance $\le$ 500 ghế để đo optimality gap của 4.1/4.2 (gap cực tiểu $= (Z_H - Z^*)/\lvert Z^*\rvert \ge 0$, quy tắc tại [algorithm-overview.md §4](algorithm-overview.md#4-chỉ-số-dùng-chung); như [global-optimization.md §4.2](global-optimization.md#42-ilp--cp-sat-tham-chiếu)).

```text
function planReallocation(affected, replacementPool, strategies, timeoutMs, seed):
    groups = groupByOrder(affected)                                       // vé cùng đơn = một nhóm
    options = []
    for strategy in strategies:                                           // 5 chiến lược §2.4
        budget = timeoutMs / len(strategies)
        plan = greedyByGroup(groups, replacementPool, strategy)           // luôn có lời giải (hoàn tiền là đường thoát)
        flowPlan = twoPhaseMinCostFlow(groups, replacementPool, strategy, budget * 0.8, maxRounds = I_MAX)
        if flowPlan.completed and cost(flowPlan, strategy) < cost(plan, strategy): plan = flowPlan
        assert eachGroupExactlyOneOutcome(plan) and noSeatUsedTwice(plan)
        options.append({strategy, plan, metrics: evaluate(plan)})         // cùng bộ chỉ số cho mọi phương án
    return options                                                        // → recovery_options (DRAFT → SIMULATED qua MOD-19)
```

## 5. Độ phức tạp

| Thuật toán | Time | Space |
|---|---|---|
| Greedy theo nhóm | $O(\lvert G_A\rvert \cdot \lvert R\rvert \log K)$ | $O(\lvert R\rvert)$ |
| Hungarian dày đặc | $O(n^3)$, $n = \max(\lvert G_A\rvert, \lvert\mathcal{B}\rvert)$ | $O(n^2)$ |
| JV/auction thưa | $O(n \cdot E \log n)$ thực tế, $E \approx nK$ | $O(E)$ |
| Min-cost flow pha 1 | $O(F \cdot E \log V)$ | $O(V + E)$ |
| Pha 2 | như global-optimization mỗi vùng, $\times I_{\max}$ | $O(N)$ |

## 6. Trade-offs

- Hungarian cho tối ưu chính xác trên mô hình đã đơn giản hóa (block cố định); min-cost flow linh hoạt hơn cho nhóm nhưng hai pha không đảm bảo tối ưu toàn cục.
- Giữ ghế thay thế lâu (24 h mặc định) làm giảm tồn kho bán mới; giữ ngắn tăng rủi ro khách chưa kịp phản hồi.
- Chiến lược Minimize Cost có thể tạo nhiều hoàn tiền — mâu thuẫn mục tiêu giữ khách; vì vậy luôn hiển thị cả 5 phương án cạnh nhau.
- Phương án tốt nhất trên giấy có thể xấu khi khách từ chối hàng loạt → dry-run mô phỏng tỷ lệ chấp nhận (MOD-19) trước khi duyệt.

## 7. Chỉ số so sánh phương án

Số/tỷ lệ ghế được tái phân bổ, số nhóm bị tách, số nhóm hạ hạng, số nhóm hoàn tiền, tổng chi phí bồi hoàn (VND), hài lòng trung bình, khoảng cách dịch chuyển trung bình,
thời gian tính, tỷ lệ chấp nhận dự kiến (từ dry-run).

## 8. Edge Cases

- $R = \varnothing$: mọi nhóm $z_g = 1$ (hoàn tiền); vẫn sinh phương án và báo cáo.
- Nhóm 6 người không còn block 6 liền nhau: Minimize Group Separation → hoàn tiền; Maximize Reallocated → tách 3+3 hai hàng liền kề (khách quyết định qua offer).
- Khách đã check-in (`CHECKED_IN`) trong khu bị đóng sát giờ diễn: nằm ngoài phạm vi thuật toán; xử lý tại hiện trường theo MOD-09/MOD-12.
- Vé đang `LOCKED` do niêm yết bán lại: hủy niêm yết theo quy trình MOD-10 trước khi đưa vào $G_A$.
- Khách từ chối offer: ghế giữ được trả về $R$; vòng offer tiếp theo chạy lại thuật toán cho nhóm còn lại (tối đa số vòng cấu hình), cuối cùng hoàn tiền.
- Ghế thay thế bị bán cho khách mới trong lúc tính: thuật toán làm trên snapshot; bước giữ ghế (`RECOVERY` hold) kiểm tra lại có điều kiện, nhóm thất bại quay về vòng sau.

## 9. Benchmark Plan (PoC-06)

| Hạng mục | Thiết lập |
|---|---|
| Dataset | `fx-venue-50k-grid` lấp đầy 90%; sự cố đóng khu sinh bằng seed: `fx-incident-500`, `fx-incident-1000`, `fx-incident-2500`, `fx-incident-5000` ghế bị ảnh hưởng; tỷ lệ ghế thay thế/ghế ảnh hưởng 0,5 / 1,0 / 2,0 ([benchmark-strategy.md §3](benchmark-strategy.md#3-dataset-chuẩn)) |
| So sánh | Greedy theo nhóm · Hungarian (block cố định) · JV thưa (nhóm 1 người) · Min-cost flow hai pha · CP-SAT (chỉ $\le$ 500 ghế) — cho cả 5 chiến lược |
| Metrics | Thời gian lập phương án p50/p95/p99; chỉ số §7; optimality gap trên instance nhỏ (chỉ khi CP-SAT chứng minh tối ưu; timeout ghi "gap ≤ x so với cận"); bộ nhớ đỉnh; số vòng pha 2 |
| Seeds | Seed set S10 (vị trí sự cố, cơ cấu nhóm) |
| Kết quả | Chưa đo |

## 10. Ví dụ đặc tả v2: 500 ghế bị ảnh hưởng (giả định)

Đặc tả v2 (mục 12, ví dụ thực tế) nêu: thay đổi sân khấu làm **500 ghế đã bán** không dùng được. Bảng phân bổ dưới là **kết quả giả định của đặc tả**, không phải đầu ra của thuật toán hay số đo:

| Phương án | Số ghế (giả định) | Ánh xạ mô hình §2 |
|---|---|---|
| Chuyển sang ghế cùng hạng | 350 | $x_{g,b}=1$, $c^{\tau}=0$ |
| Nâng hạng miễn phí | 80 | $x_{g,b}=1$, hạng cao hơn, khách không trả thêm; cần phê duyệt (approval subject `RECOVERY_PLAN`) |
| Hạ hạng và hoàn chênh lệch | 40 | $x_{g,b}=1$, $c^{\tau}>0$, $c^{\$} = P^0_g - P(b)$ |
| Hoàn tiền toàn bộ | 30 | $z_g = 1$ |
| **Tổng** | **500** | Ràng buộc "mọi nhóm đều có phương án" |

- Kiểm thử chỉ kiểm tra tính nhất quán (tổng = 500, chi phí khớp công thức) — AC-RCV-050; **không** kiểm chứng tỷ lệ 350/80/40/30.
- Chọn tập ghế phải đóng khi đổi sân khấu/giảm sức chứa và diff sơ đồ theo `seat_key`: [MOD-12 algorithms.md §4.5, §4.8](../06-modules/12-adaptive-recovery/algorithms.md#45-a4--chọn-tập-ghế-đóng-khi-giảm-sức-chứa--đổi-sân-khấu-đặc-tả-v2).
- **Tính lại sau mỗi phản hồi** (đặc tả: "bảo toàn những phương án đã được xác nhận"): offer `ACCEPTED` bị cố định thành ràng buộc ($x_{g,b}=1$ không đổi), chỉ giải lại cho các nhóm còn `OFFERED`/`DECLINED` trên tập ghế còn lại — [MOD-12 algorithms.md §4.6](../06-modules/12-adaptive-recovery/algorithms.md#46-tính-lại-tăng-dần-đặc-tả-v2-br-rcv-038) (BR-RCV-038). Việc tính lại trong giới hạn đã duyệt có cần phê duyệt lại hay không (SOD-02) là **quyết định mở của PO**.
- Quy mô 500–5.000 ghế là mục tiêu nghiên cứu, đo trong PoC-06.

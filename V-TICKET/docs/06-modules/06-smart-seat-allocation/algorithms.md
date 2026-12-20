# Algorithms — MOD-06 SSA

> Lý thuyết dùng chung: [seat-selection.md](../../11-algorithms/seat-selection.md) (bài toán chọn k ghế, các biến thể), [seat-fragmentation.md](../../11-algorithms/seat-fragmentation.md) (định nghĩa và đo phân mảnh). Tài liệu này chỉ đặc tả **phiên bản SSA dùng**.
> Hàm chấm điểm tại §3 là **định nghĩa gốc** (BR-SSA-008), được dùng lại bởi [MOD-15 GSO](../15-global-seat-optimization/algorithms.md) (độ hài lòng nhóm, sinh ứng viên) và MOD-18 REC (thêm hồ sơ cá nhân + giải thích).
> Trạng thái: **thiết kế đề xuất**, chưa cài đặt, chưa có số đo. Kiểm chứng: PoC-04 ([benchmark-plan.md](benchmark-plan.md)). Độ phức tạp: [complexity-analysis.md](complexity-analysis.md).

## 1. Problem statement

Cho một suất diễn với tập ghế và trạng thái tại thời điểm snapshot, và **một nhóm** với số vé k ∈ [1, 6], ngân sách tổng B và ngân sách mỗi vé b₁ (tùy chọn), tập hạng vé T, tập khu vực Z, khoảng cách tối đa D, số ghế tiếp cận a, chế độ lựa chọn m, cờ ưu tiên và cờ cho phép tách: tìm **K khối ghế** (K ≤ 5) tốt nhất theo quy tắc xếp hạng của chế độ m, mỗi khối thỏa mọi ràng buộc cứng, kết quả tất định và trả trong thời gian chặn trên τ (mặc định 200 ms). Bài toán bám mục 6.1–6.4 của [đặc tả v2](../../04-requirements/product-specification-v2.md).

## 2. Mô hình toán

### 2.1. Ký hiệu

| Ký hiệu | Ý nghĩa |
|---|---|
| 𝒮 | Tập ghế của seat map version; N = \|𝒮\| |
| p_s = (x_s, y_s) | Tọa độ tâm ghế s |
| F, n | Tiêu điểm sân khấu và pháp tuyến cạnh trước sân khấu (vector đơn vị) |
| σ_s | Trạng thái ghế trong snapshot ∈ {AVAILABLE, HELD, PAYMENT_PENDING, SOLD, BLOCKED, MAINTENANCE, RESERVED, RECOVERY_HOLD} |
| t_s, π_s | Hạng vé và giá tham khảo của ghế |
| acc_s | 1 nếu `seat_type` của ghế (MOD-03) thỏa loại nhu cầu tiếp cận: `WHEELCHAIR` → {WHEELCHAIR}; `EASY_ACCESS` → {WHEELCHAIR, EASY_ACCESS} |
| v_s | 1 nếu ghế không có thuộc tính tầm nhìn hạn chế trong sơ đồ MOD-03, ngược lại `partial_view_factor` (0.5) |
| z_s, d_s | Khu vực (section) của ghế; khoảng cách tới tiêu điểm F quy đổi mét |
| Seg | Đoạn hàng: dãy ghế cùng section, cùng hàng, sắp theo `order_index`, cắt tại lối đi/vật cản. Ghế thứ j của đoạn: Seg[j] |
| elig_s | 1 nếu σ_s = AVAILABLE ∧ t_s ∈ T ∧ (Z = ∅ ∨ z_s ∈ Z) ∧ (b₁ = null ∨ π_s ≤ b₁) ∧ (D = null ∨ d_s ≤ D) ∧ (chế độ loại ghế tầm nhìn hạn chế ⇒ v_s = 1) |
| b | Khối ứng viên: cửa sổ Seg[i..i+k−1] (liền) hoặc cặp cửa sổ ở 2 hàng liền kề (tách) |
| P(b) | Σ_{s∈b} π_s |

### 2.2. Bài toán

maximize S(b) trên b ∈ 𝓑, trả top-K theo thứ tự (S giảm dần, tie-break BR-SSA-013), trong đó 𝓑 là tập khối khả thi.

### 2.3. Ràng buộc

| Loại | Ràng buộc | Biểu diễn | BR |
|---|---|---|---|
| Hard | Số vé | \|b\| = k | BR-SSA-001 |
| Hard | Hạng vé, khu vực, ngân sách mỗi vé, khoảng cách tối đa, trạng thái, ràng buộc tầm nhìn của chế độ | ∀s ∈ b: elig_s = 1 | BR-SSA-004, 007, 026, 027, 028, 030 |
| Hard | Ngân sách | B = null ∨ P(b) ≤ B | BR-SSA-002 |
| Hard | Accessibility | Σ_{s∈b} acc_s ≥ a | BR-SSA-005 |
| Hard | Liền nhau | b là cửa sổ liên tiếp của một Seg; hoặc (allowSplit ∧ (không có khối liền ∨ ¬preferTogether)) b thuộc một dạng tách cho phép: `TWO_ROWS` b = w₁ ∪ w₂, w₁ ⊂ hàng r, w₂ ⊂ hàng r+1 cùng section, \|w₁\| + \|w₂\| = k, \|col(w₁) − col(w₂)\| ≤ 2; `SAME_ROW_AISLE`; `MULTI_ROW` (§5.3) | BR-SSA-006, 029, 031 |
| Hard (theo chế độ) | Điều kiện chế độ | `FAMILY`: k ≥ 2, không tách; `GROUP`: k ≥ 4; `ACCESSIBILITY`: a ≥ 1, không tách | BR-SSA-030 |
| Soft | Vị trí trung tâm, gần sân khấu | s_dist, s_angle trong S | BR-SSA-008 |
| Soft | Góc nhìn | s_angle | BR-SSA-008 |
| Soft | Chế độ lựa chọn, cờ ưu tiên trung tâm/lối đi | Trọng số w (§3.3, §3.6) | BR-SSA-008, 029, 030 |
| Soft (có thể thành hard theo policy) | Ghế lẻ | s_frag; `AVOID` loại khối | BR-SSA-011 |

col(w) = chỉ số cột chuẩn hóa của ghế đầu cửa sổ, suy từ tọa độ x chia bước ghế của section (hoặc `column_index` nếu MOD-03 cung cấp).

## 3. Hàm chấm điểm

### 3.1. Định nghĩa

**S(b) = Σ_i w_i · s_i(b)**, i ∈ {dist, angle, adj, price, frag, acc}, w_i ∈ [0,1], Σ w_i = 1, s_i ∈ [0,1] ⇒ S ∈ [0,1].

| Tiêu chí (mindmap) | Ký hiệu | Công thức | Ghi chú |
|---|---|---|---|
| Distance | s_dist(b) | trung bình_{s∈b} [1 − (d_s − d_min)/(d_max − d_min)], d_s = ‖p_s − F‖ | d_min, d_max trên toàn 𝒮 của version; d_max = d_min ⇒ 1. Static (FEAT-SSA-005) |
| Viewing Angle | s_angle(b) | trung bình_{s∈b} [max(0, cos θ_s) · v_s], cos θ_s = n·(p_s − F)/‖p_s − F‖ | v_s = `partial_view_factor` (0.5) nếu ghế tầm nhìn hạn chế, ngược lại 1; p_s = F ⇒ 1. Static (FEAT-SSA-006) |
| Adjacency | s_adj(b) | 1 nếu liền; 0.5 nếu tách `TWO_ROWS` hoặc `SAME_ROW_AISLE`; 0.25 nếu `MULTI_ROW`; 0 nếu rời rạc (chỉ xảy ra với API-SSA-002) | BR-SSA-031 |
| Price | s_price(b) | B ≠ null: 1 − P(b)/B. B = null: 1 − (P(b) − k·π_min)/(k·π_max − k·π_min), π_min/π_max = giá thấp/cao nhất trong T; π_max = π_min ⇒ 1 | Rẻ hơn = tốt hơn với khách; doanh thu là mục tiêu của MOD-15, không phải SSA |
| Fragmentation | s_frag(b) | 1 − clamp(Δ(b), 0, 2)/2, Δ = tác động ghế lẻ từ MOD-17 FRG hoặc `orphanDelta` cục bộ (§7) | `ALLOW` ⇒ 1 |
| Accessibility | s_acc(b) | a > 0 ⇒ 0.5 + 0.5·(tỉ lệ ghế không phải ghế tiếp cận trong b có `seat_type`=`COMPANION`) (ràng buộc cứng đã thỏa). a = 0 ⇒ 1 − min(dₐ(b), D_a)/D_a, dₐ = số ghế từ đầu gần nhất của khối tới biên đoạn hàng giáp lối đi, D_a = 5 | Khối sát lối đi dễ ra vào hơn; cờ `preferAisle` tăng trọng số thành phần này |

Điểm khối dùng **trung bình** (không dùng min) cho dist/angle để không thưởng/phạt quá mức một ghế đơn lẻ; prefix sum làm trung bình O(1).

### 3.2. Trọng số mặc định (mặc định nền tảng)

| dist | angle | adj | price | frag | acc |
|---|---|---|---|---|---|
| 0.30 | 0.20 | 0.15 | 0.15 | 0.15 | 0.05 |

Đề xuất ban đầu, cần hiệu chỉnh bằng mô phỏng MOD-19 và dữ liệu log; không phải kết quả tối ưu đã chứng minh.

### 3.3. Chế độ lựa chọn (selection mode)

Mỗi chế độ của mục 6.2 đặc tả v2 = (trọng số, ràng buộc cứng bổ sung, quy tắc xếp hạng). Trọng số là **đề xuất ban đầu**, cần hiệu chỉnh bằng mô phỏng MOD-19 và log — không phải kết quả tối ưu đã chứng minh.

| Chế độ (đặc tả) | `selectionMode` | dist | angle | adj | price | frag | acc | Ràng buộc cứng bổ sung | `rankingRule` |
|---|---|---|---|---|---|---|---|---|---|
| Best Available | `BEST_AVAILABLE` | 0.35 | 0.30 | 0.15 | 0.00 | 0.15 | 0.05 | — (ngân sách vẫn là ràng buộc cứng nếu khách nhập) | `SCORE` |
| Cheapest | `CHEAPEST` | 0.15 | 0.10 | 0.15 | 0.45 | 0.10 | 0.05 | — | `PRICE_ASC`: P(b) tăng dần, bằng nhau theo S giảm dần |
| Best View | `BEST_VIEW` | 0.20 | 0.45 | 0.15 | 0.05 | 0.10 | 0.05 | Loại ghế tầm nhìn hạn chế (v_s < 1) | `SCORE` |
| Closest to Stage | `CLOSEST_TO_STAGE` | 0.50 | 0.15 | 0.15 | 0.05 | 0.10 | 0.05 | — | `DISTANCE_ASC`: d̄(b) tăng dần (tương đương s_dist giảm dần), bằng nhau theo S |
| Family Mode | `FAMILY` | 0.20 | 0.20 | 0.20 | 0.15 | 0.10 | 0.15 | k ≥ 2; `allowSplit` bị ép false; loại ghế tầm nhìn hạn chế | `SCORE` |
| Group Mode | `GROUP` | 0.20 | 0.15 | 0.30 | 0.10 | 0.20 | 0.05 | k ≥ `allocation.group_mode_min_quantity` (4); cho phép tách `MULTI_ROW` khi `allowSplit` | `SCORE` |
| Accessibility Mode | `ACCESSIBILITY` | 0.15 | 0.15 | 0.20 | 0.10 | 0.05 | 0.35 | a ≥ 1; `allowSplit` bị ép false | `SCORE` |
| Balanced Mode | `BALANCED` | policy | policy | policy | policy | policy | policy | — | `SCORE` |

- Quy tắc từ điển (`PRICE_ASC`, `DISTANCE_ASC`) dùng cùng heap top-K với khóa so sánh khác; tie-break cuối vẫn là BR-SSA-013.
- Đa dạng hóa ε (§5.5) chỉ áp cho `rankingRule = SCORE` (với quy tắc từ điển, "gần bằng" không có nghĩa).
- Organizer bật/tắt chế độ (`enabledModes`), không sửa được bảng này (BR-SSA-009, BR-SSA-030).

#### Hồ sơ sở thích bản trước — Deprecated (ADR-014) → chế độ lựa chọn

| Hồ sơ | Ý nghĩa | dist | angle | adj | price | frag | acc |
|---|---|---|---|---|---|---|---|
| `BALANCED` | Trọng số của sự kiện (`allocation_policies`) | policy | policy | policy | policy | policy | policy |
| `FRONT` | Gần sân khấu | 0.45 | 0.15 | 0.15 | 0.10 | 0.10 | 0.05 |
| `CENTER` | Chính diện, góc nhìn tốt | 0.25 | 0.35 | 0.15 | 0.10 | 0.10 | 0.05 |
| `BUDGET` | Tiết kiệm | 0.15 | 0.10 | 0.15 | 0.45 | 0.10 | 0.05 |
| `AISLE` | Gần lối đi, dễ ra vào | 0.20 | 0.15 | 0.15 | 0.10 | 0.10 | 0.30 |

Ánh xạ sang chế độ: `BALANCED` → `BALANCED`, `FRONT` → `CLOSEST_TO_STAGE`, `CENTER` → `BEST_VIEW`, `BUDGET` → `CHEAPEST`, `AISLE` → cờ `preferAisle` (§3.6). Hồ sơ cá nhân hóa (học từ lịch sử) và giải thích ngôn ngữ tự nhiên thuộc MOD-18 REC (cùng Phase 3); REC truyền trọng số riêng vào cùng `scoreBlock`.

### 3.4. Tiêu chí suy biến

Nếu tiêu chí i không tính được (thiếu tiêu điểm → dist, angle; sân khấu 360° → angle): w_i := 0 và các trọng số còn lại chia cho Σ còn lại (giữ Σ = 1), ghi `degradedCriteria` (EC-SSA-009).

### 3.5. Hợp đồng dùng chung

| Bên dùng | Dùng như thế nào |
|---|---|
| MOD-15 GSO | S(g,b) cho mọi ứng viên của nhóm g; sat(g,b) = S(g,b)/best_g; sinh ứng viên bằng §5 với ε = 0 |
| MOD-18 REC | `scoreBlock` + trọng số hồ sơ cá nhân; breakdown là nguyên liệu giải thích |
| MOD-12 RCV | `findCandidateBlocks` trên snapshot do RCV cung cấp; RCV có thể truyền bộ lọc trạng thái để coi ghế `RECOVERY_HOLD` của chính kế hoạch phục hồi là eligible (mặc định chỉ AVAILABLE). Trạng thái `RECOVERY_RESERVED` bản trước: Deprecated (ADR-014) → `RECOVERY_HOLD` |
| MOD-17 FRG | Cung cấp `FragmentationImpactPort.evaluate` (FEAT-FRG-006) cho s_frag (§7); SSA không gọi cho mọi cửa sổ, chỉ cho top-K' |
| MOD-19 TWN | Toàn bộ thư viện, PRNG seed của kịch bản |

Mọi thay đổi công thức §3 là thay đổi breaking cho các module trên → cần ADR và tăng `scoringVersion` (lưu trong `policy_snapshot`). Đồng bộ đặc tả v2 nâng `scoringVersion` lên **2**: s_adj phân bậc theo dạng tách, s_acc thưởng ghế `COMPANION`, bảng chế độ §3.3. Lời gọi thư viện mặc định (`splitShapes=[TWO_ROWS]`, a = 0) cho cùng điểm như `scoringVersion` 1.

### 3.6. Cờ ưu tiên (preference flags)

| Cờ | Mặc định | Tác động | BR |
|---|---|---|---|
| `preferCenter` | false | w_angle += 0.15 | BR-SSA-029 |
| `preferAisle` | false | w_acc += 0.15 (với a = 0, s_acc đo độ gần lối đi) | BR-SSA-029 |
| `preferTogether` | true | true: chỉ sinh khối tách khi không còn khối liền; false (cần `allowSplit`): khối liền và khối tách cùng cạnh tranh bằng S | BR-SSA-029 |

Sau khi cộng: w_i := min(w_i, 0.6) rồi chia cho Σw để Σ = 1. Ví dụ `BALANCED` mặc định + `preferCenter`: angle 0.35 → sau chuẩn hóa ≈ 0.304; các trọng số khác nhân 1/1.15. Cờ không thêm tiêu chí mới nên hợp đồng `scoreBlock` 6 tiêu chí với MOD-15/MOD-18 giữ nguyên.

## 4. Baseline

### B0 — Brute force tổ hợp (oracle)

Liệt kê mọi tập k ghế eligible của từng section, kiểm tra ràng buộc liền/tách, chấm điểm, sắp xếp. C(n, k) tổ hợp ⇒ chỉ dùng làm **oracle đúng đắn** trên sơ đồ nhỏ (≤ 200 ghế/section) trong test và PoC-04.

### B1 — Quét cửa sổ ngây thơ

```
function suggestNaive(snapshot, req, W):
  candidates = []
  for seg in snapshot.segments:
    for i in 0 .. seg.length - k:
      ok = true; price = 0; accCnt = 0; sd = 0; sa = 0
      for j in i .. i + k - 1:                 # O(k) mỗi cửa sổ
        s = seg[j]
        if not elig(s): ok = false; break
        price += π(s); accCnt += acc(s); sd += sDist(s); sa += sAngle(s)
      if not ok or (B != null and price > B) or accCnt < a: continue
      candidates.append(block(seg, i), score(W, sd/k, sa/k, price, orphanDelta(seg, i, k), ...))
  sort(candidates)                              # O(W log W)
  return first K
```

## 5. Thuật toán cải tiến: sliding window + prefix sum

### 5.1. Ý tưởng

- Mỗi đoạn hàng dựng prefix sum: E (eligible), Pp (giá), C (accessible), D (s_dist), A (s_angle). Mọi tổng trên cửa sổ = hiệu hai prefix ⇒ O(1).
- Gặp ghế không eligible tại j ⇒ nhảy i tới j + 1 (không xét các cửa sổ chứa j).
- Giữ top-K' bằng **min-heap** kích thước K' = K + pool đa dạng hóa (≤ 20), không sắp xếp toàn bộ.
- Quét đoạn hàng theo thứ tự giảm dần của cận trên static score của đoạn ⇒ khi hết thời gian, kết quả PARTIAL đã nghiêng về vùng tốt.
- Static score (D, A) tính một lần cho mỗi seat map version (BR-SSA-022).

### 5.2. Pseudocode

```
function suggest(snapshot, req, policy, opts):
  W      = resolveWeights(req.profile, policy)          # §3.3, §3.4
  K      = min(req.maxOptions ?? policy.maxOptions, policy.maxOptions)
  heap   = MinHeap(capacity = K + POOL)
  hints  = HintTracker()                                 # minBudget, maxRun, ...
  for seg in snapshot.segmentsOrderedByUpperBound(req.tiers):
    if clock.elapsed() > opts.timeoutMs: partial = true; break
    if seg.length < k: hints.observeRun(seg); continue
    E, Pp, C, D, A = seg.prefixes(req.tiers)             # O(L); D, A từ cache static
    i = 0
    while i <= seg.length - k:
      bad = lastIneligibleIn(seg, i, i + k - 1)          # O(1) với mảng "ineligible gần nhất bên trái"
      if bad != none: i = bad + 1; continue
      price = Pp[i+k] - Pp[i]
      hints.observePrice(price)
      if req.budget != null and price > req.budget: i += 1; continue
      if C[i+k] - C[i] < req.a: i += 1; continue
      delta = orphanDelta(seg, i, k)                     # §7, O(1)
      s = W.dist  * (D[i+k]-D[i]) / k
        + W.angle * (A[i+k]-A[i]) / k
        + W.adj   * 1
        + W.price * priceScore(price, req)
        + W.frag  * fragScore(delta, policy)
        + W.acc   * accScore(seg, i, k, req.a)
      heap.offer(Block(seg, i, k, price, delta), s)      # O(log K')
      i += 1
  if heap.isEmpty() and req.allowSplit and k >= 2 and not partial:
    splitFallback(snapshot, req, W, heap)                # §5.3
  ranked = applyOrphanPolicy(heap.drainSorted(), policy) # BR-SSA-011
  ranked = diversify(ranked, opts.epsilon, seed(req))    # BR-SSA-025, PRNG có seed
  return Result(top(ranked, K), partial, hints.build())  # tie-break BR-SSA-013
```

### 5.3. Fallback tách nhóm

Ba dạng (`splitShape`, BR-SSA-006, BR-SSA-031). API khách hàng dùng `[TWO_ROWS, SAME_ROW_AISLE]`, thêm `MULTI_ROW` khi chế độ `GROUP`; lời gọi thư viện mặc định chỉ `[TWO_ROWS]`. Mã giả dưới là dạng `TWO_ROWS` (bản trước); hai dạng mới ở cuối mục.

```
function splitFallback(snapshot, req, W, heap):
  for (rowA, rowB) in adjacentRowPairsSameSection(snapshot):
    for k1 in 1 .. k-1:
      k2 = k - k1
      windowsA = feasibleWindows(rowA, k1)               # dùng lại §5.2 không kiểm tra ngân sách tổng
      indexB   = feasibleWindowsByColumn(rowB, k2)        # map cột → cửa sổ
      for wA in windowsA:
        for wB in indexB.lookup(col(wA) - 2 .. col(wA) + 2):   # ≤ 5 tra cứu
          if price(wA)+price(wB) <= B and acc(wA)+acc(wB) >= a:
            heap.offer(SplitBlock(wA, wB), scoreSplit(...))    # s_adj = 0.5
```

```
function sameRowAisleSplit(snapshot, req, W, heap):     # SAME_ROW_AISLE, s_adj = 0.5
  for (segL, segR) in segmentPairsAcrossOneAisle(snapshot)   # cùng hàng, kề nhau qua đúng 1 lối đi
    for k1 in 1 .. k-1:
      wL = window(segL, segL.length - k1, k1)          # k1 ghế cuối đoạn trái (sát lối đi)
      wR = window(segR, 0, k - k1)                     # k-k1 ghế đầu đoạn phải (sát lối đi)
      if feasible(wL) and feasible(wR) and budgetOk(wL, wR) and accOk(wL, wR):
        heap.offer(SplitBlock(wL, wR, SAME_ROW_AISLE), scoreSplit(...))

function multiRowSplit(snapshot, req, W, heap):         # MULTI_ROW, chỉ GROUP, k >= 3, s_adj = 0.25
  for (r1, r2, r3) in adjacentRowTriplesSameSection(snapshot):
    for (k1, k2, k3) in compositions(k, 3):            # k ≤ 6 ⇒ ≤ 10 bộ (k1,k2,k3), mỗi phần ≥ 1
      for w1 in feasibleWindows(r1, k1):
        for w2 in indexR2[k2].lookup(col(w1) - 2 .. col(w1) + 2):
          for w3 in indexR3[k3].lookup(col(w2) - 2 .. col(w2) + 2):
            if budgetOk(w1, w2, w3) and accOk(w1, w2, w3):
              heap.offer(SplitBlock(w1, w2, w3, MULTI_ROW), scoreSplit(...))
```

Với `preferTogether=false`, các hàm tách chạy cả khi heap đã có khối liền (không chỉ khi rỗng).

### 5.4. Gợi ý nới ràng buộc (khi `NO_RESULT`)

| Hint | Cách tính | Chi phí thêm |
|---|---|---|
| `minBudgetVnd` | min giá các cửa sổ thỏa mọi ràng buộc trừ ngân sách (ghi nhận trong vòng quét) | 0 |
| `maxContiguousAvailable` | Độ dài run eligible lớn nhất | 0 |
| `allowSplitWouldHelp` | Chạy §5.3 ở chế độ "chỉ kiểm tra tồn tại" khi `allowSplit=false` | O(N·k) |
| `alternativeTierIds` | Quét lại với từng hạng khác đang bán, dừng ở cửa sổ đầu tiên | ≤ O(N) |
| `accessibleSeatsRemaining` | Σ acc của ghế AVAILABLE | O(N) |

### 5.5. Đa dạng hóa

Gọi S* = điểm cao nhất. Tập 𝓔 = {b : S(b) ≥ S* − ε}. Nếu \|𝓔\| > 1: hoán vị 𝓔 bằng Fisher–Yates với PRNG seed = hash(userId, performanceId, ⌊t/60s⌋) rồi nối phần còn lại theo thứ tự. ε = 0 ⇒ không đổi (mặc định cho lời gọi nội bộ).

### 5.6. Phương án thay thế (FEAT-SSA-017)

```
function alternatives(snapshot, origReq, shownSeatIds, kinds):
  req'  = origReq with excludedSeats = shownSeatIds       # ghế đã hiển thị coi như non-eligible
  pool  = suggest(snapshot, req', policy, {epsilon: 0, topM: 20}).all   # pool ứng viên đã xếp hạng
  best0 = origReq.options[rank = 1]
  out   = []
  if NEXT_BEST in kinds:     out += first(pool)
  if CHEAPER in kinds:       out += first(b in pool where P(b) < P(best0))         # theo P tăng dần
  if CLOSER in kinds:        out += first(b in pool where d̄(b) < d̄(best0))       # theo d̄ tăng dần
  if OTHER_SECTION in kinds: out += first(b in pool where sections(b) ∩ sections(best0) = ∅)
  return dedupe(out)[0 .. maxOptions)                    # một khối không xuất hiện hai lần
```

`REPLACEMENT` (khi kiểm tra lại thất bại): chọn trong pool khối có cùng section với phương án bị mất, rồi \|S(b) − S(lost)\| nhỏ nhất; không có thì khối hạng 1 của pool.

### 5.7. Kiểm tra lại trước khi giữ (FEAT-SSA-018)

```
function recheck(option):
  rows = SELECT id, status FROM performance_seats WHERE id = ANY(option.seatIds)   # đọc trực tiếp, không cache, không FOR UPDATE
  bad  = [r.id for r in rows if r.status != 'AVAILABLE'] + missing(option.seatIds, rows)
  return bad.isEmpty ? ALL_AVAILABLE : SOME_UNAVAILABLE(bad)   # không trả status cụ thể (BR-SSA-034)
```

O(k) theo khóa chính. Kiểm tra lại thu hẹp nhưng không xóa khoảng tranh chấp giữa kiểm tra và hold; tính đúng đắn cuối cùng do UPDATE có điều kiện của MOD-04 (ADR-012).

## 6. Cải tiến v2 (tùy chọn, đánh giá trong PoC-04): window index + early termination

- Mỗi lần nạp snapshot, với mỗi k ∈ [1..6] dựng danh sách cửa sổ AVAILABLE hoàn toàn, sắp theo static score (theo bộ trọng số của mỗi hồ sơ).
- Khi có request: duyệt giảm dần, cận trên UB(b) = W.dist·d̄ + W.angle·ā + W.adj + W.price + W.frag + W.acc; dừng khi UB < điểm thứ K hiện có.
- Lợi ích kỳ vọng: số cửa sổ xét ≪ N khi ràng buộc lỏng. Chi phí: dựng index O(6·N log N) mỗi lần nạp snapshot (≤ 1 lần/giây/performance) và bộ nhớ thêm; ràng buộc ngân sách chặt làm early termination kém hiệu quả.
- Chỉ áp dụng nếu benchmark cho thấy I1 không đạt mục tiêu p95.

## 7. Ghế lẻ (orphan seat)

**Định nghĩa** (thuộc MOD-17 FRG theo [spec-v2-mapping §2](../../04-requirements/spec-v2-mapping.md#2-ưu-tiên-5-phase-thay-cho-mvpp1p2); SSA cài đặt bản O(1) tương đương): ghế lẻ = run (dãy liên tiếp tối đa) ghế AVAILABLE dài đúng 1 trong một đoạn hàng. Mọi ghế khác `AVAILABLE` (7 trạng thái còn lại) và biên đoạn hàng (lối đi, tường) là ranh giới. Xét theo trạng thái, **không** lọc theo hạng vé của request.

**orphanDelta(seg, i, k)** — O(1) nhờ mảng `runLeft[j]` (số ghế AVAILABLE liên tiếp kết thúc tại j) và `runRight[j]`:

```
l = (i-1 >= 0)          ? runLeft[i-1]  : 0      # ghế trống còn lại bên trái khối
r = (i+k < seg.length)  ? runRight[i+k] : 0      # ghế trống còn lại bên phải khối
R = l + k + r                                    # độ dài run chứa khối trước khi lấy
before = (R == 1) ? 1 : 0
after  = (l == 1 ? 1 : 0) + (r == 1 ? 1 : 0)
return after - before                            # ∈ {-1, 0, 1, 2}
```

Khối tách: tổng Δ các cửa sổ ∈ [−2, 4] với `TWO_ROWS`/`SAME_ROW_AISLE` (với `SAME_ROW_AISLE` hai cửa sổ sát lối đi nên chỉ còn biên phía ngoài), ∈ [−3, 6] với `MULTI_ROW`. `countOrphans(snapshot)` = Σ_seg số run dài 1, O(N) — dùng bởi MOD-15 (f_orph); hàm đếm chính thức thuộc MOD-17 FRG, `countOrphans` của SSA: Deprecated (ADR-014) → hàm đếm ghế lẻ của MOD-17, SSA chuyển tiếp (delegate) trong giai đoạn chuyển đổi để không phá hợp đồng với MOD-15.

**Tác động phân mảnh từ MOD-17 (BR-SSA-032):** sau vòng quét, với ≤ K' khối trong heap, SSA gọi `FragmentationImpactPort.evaluate(rowStates, candidateSeatIds, policy)` (FEAT-FRG-006) để lấy Δ chính thức; nếu cổng lỗi/quá `allocation.frg_timeout_ms` → giữ Δ cục bộ, đánh dấu `fragmentationSource=LOCAL`. Nếu Δ của MOD-17 khác Δ cục bộ, điểm và thứ hạng được tính lại trên heap (≤ 20 khối).

## 8. Trade-offs

| Lựa chọn | Lý do | Hệ quả |
|---|---|---|
| Chuẩn hóa dist theo version, không theo performance | Static, cache được | Không so sánh được điểm giữa hai venue khác nhau |
| Góc nhìn 2D (cos θ) | MOD-03 (Phase 1) chưa có cao độ | Ban công/tầng cao bị đánh giá như tầng trệt (OD-5) |
| Price "rẻ hơn tốt hơn" | Góc nhìn khách hàng | Xung đột với doanh thu → mục tiêu doanh thu thuộc MOD-15 |
| Trung bình thay vì min | Mượt, O(1) | Một ghế xấu trong khối tốt bị "che" — chấp nhận với k ≤ 6 |
| Ba dạng tách (`TWO_ROWS`, `SAME_ROW_AISLE`, `MULTI_ROW` chỉ cho `GROUP`) | Bám mục 6.3 đặc tả v2, vẫn dễ giải thích | Không ghép qua ≥ 2 lối đi hay khác section; thư viện mặc định chỉ `TWO_ROWS` để giữ tương thích MOD-15 |
| Chế độ = bảng cố định, cờ ưu tiên chỉ đổi trọng số | Tái lập, giải thích được, không phá hợp đồng 6 tiêu chí | Ít linh hoạt hơn trọng số tự do; cá nhân hóa sâu để MOD-18 |
| Kiểm tra lại đọc DB trực tiếp | Loại phần lỗi thời do cache snapshot | Thêm 1 truy vấn O(k) mỗi lần bấm giữ; không thay được kiểm tra nguyên tử của MOD-04 |
| Heap top-K thay vì sort | O(W log K) | Không có thứ hạng toàn cục (không cần) |
| Timeout trả PARTIAL | Bảo vệ latency (R05) | Có thể không phải tối ưu toàn cục |

## 9. Edge cases thuật toán

| Tình huống | Xử lý | EC |
|---|---|---|
| Không có cửa sổ | Split / hints | EC-SSA-001, EC-SSA-013 |
| Lối đi giữa hàng | Đoạn hàng riêng | EC-SSA-007 |
| Ghế không khả dụng xen giữa | Nhảy i | EC-SSA-008 |
| Thiếu tiêu điểm | §3.4 | EC-SSA-009 |
| Hết thời gian | PARTIAL | EC-SSA-010 |
| Điểm bằng nhau | Tie-break + đa dạng hóa có seed | EC-SSA-017 |
| k = 1 lấp ghế lẻ | Δ = −1 | EC-SSA-018 |
| Herding | §5.5 | EC-SSA-003 |
| Ngân sách mỗi vé dưới giá ghế rẻ nhất | Hint `minPerTicketBudgetVnd` | EC-SSA-019 |
| Khu vực chọn hết khối | Hint `alternativeSectionIds` | EC-SSA-020 |
| `BEST_VIEW` nhưng khối còn lại đều có ghế tầm nhìn hạn chế | `NO_RESULT` + gợi ý chế độ `BALANCED` | EC-SSA-024 |
| Cổng MOD-17 lỗi | Δ cục bộ | EC-SSA-025 |

## 10. Ví dụ minh họa (đặc tả v2 mục 6.4)

Khách cần 4 vé, B = 5.000.000đ, chế độ `BALANCED`. Đặc tả đưa ba phương án:

| Nhãn | Ghế | P(b) | P(b)/k | B − P(b) | s_price = 1 − P(b)/B | Điểm minh họa của đặc tả |
|---|---|---|---|---|---|---|
| A | A12–A15 | 4.800.000đ | 1.200.000đ | 200.000đ | 0.04 | 95/100 |
| B | B20–B23 | 4.400.000đ | 1.100.000đ | 600.000đ | 0.12 | 91/100 |
| C | C08–C11 | 3.600.000đ | 900.000đ | 1.400.000đ | 0.28 | 84/100 |

- Ba cột giá và s_price là phép tính trực tiếp từ công thức §3.1; cột điểm là **số minh họa của đặc tả**, không phải đầu ra đã chạy của thuật toán hay số đo. Trong hệ thống, `displayScore` = round(100·S) (BR-SSA-035).
- Với `BALANCED`, đóng góp của giá vào S chỉ là w_price·s_price (0.15 × 0.04 = 0.006 cho A, 0.042 cho C); A dẫn đầu khi các tiêu chí vị trí (dist, angle) của hàng A vượt hàng C đủ lớn. Với `CHEAPEST`, thứ tự sẽ là C, B, A (`PRICE_ASC`).
- Mỗi phương án ở đây là khối liền 4 ghế cùng hàng (`splitShape=NONE`, s_adj = 1), đều thỏa ngân sách; khách tự chọn (FEAT-SSA-010).

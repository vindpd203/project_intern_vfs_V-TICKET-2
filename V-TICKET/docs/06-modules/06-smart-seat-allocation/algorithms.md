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
| Seg | Đoạn hàng: đường đi cực đại của đồ thị kề 𝒜 trong một hàng, sắp theo `sort_index` của MOD-03, cắt tại `row.breaks`, gap > bước ghế, lối đi/vật cản ([định nghĩa hình thức](../../11-algorithms/seat-selection.md#25-định-nghĩa-hình-thức-phase-3)). Nhãn ghế liên tiếp không chứng minh kề. Ghế thứ j của đoạn: Seg[j] |
| elig_s | 1 nếu σ_s = AVAILABLE ∧ t_s ∈ T ∧ (Z = ∅ ∨ z_s ∈ Z) ∧ (b₁ = null ∨ π_s ≤ b₁) ∧ (D = null ∨ d_s ≤ D) ∧ (chế độ loại ghế tầm nhìn hạn chế ⇒ v_s = 1) |
| b | Khối liền hoặc hợp các cửa sổ rời nhau thuộc một dạng tách cho phép (§5.3). Mọi ID duy nhất, cùng performance và version |
| P(b) | Σ_{s∈b} π_s |

### 2.2. Bài toán

Trả top-K sau lọc cứng, ưu tiên giá hoặc khoảng cách theo chế độ, còn lại tối đa S. Áp dụng AVOID và xử lý hòa trong pool theo §5.5.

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
| Price | s_price(b) | B>0: clamp(1−P(b)/B,0,1). B=0: 1 khi P=0, ngược lại 0 (chỉ đánh giá, gợi ý đã lọc). B=null: 1−(P−k·π_min)/(k·(π_max−π_min)), bằng giá trả 1 | VND nguyên. π_min và π_max trên T cùng snapshot. Điểm cao ưu tiên tiết kiệm |
| Fragmentation | s_frag(b) | 1 − clamp(Δ(b), 0, 2)/2, Δ = tác động ghế lẻ từ MOD-17 FRG hoặc `orphanDelta` cục bộ (§7) | `ALLOW` ⇒ 1 |
| Accessibility | s_acc(b) | a>0: m = số ghế có acc_s=0 và c = số COMPANION trong m. Nếu m=0 trả 1, nếu không trả 0.5+0.5·c/m. a=0: 1−min(dₐ,5)/5 | dₐ tính bằng số ghế từ đầu gần nhất trong các cửa sổ đến lối đi cùng đoạn, không có lối đi dùng 5 |

Điểm khối dùng **trung bình** (không dùng min) cho dist/angle để không thưởng/phạt quá mức một ghế đơn lẻ; trung bình trên cửa sổ tính O(1) (cộng/trừ dần khi trượt trong B1′; prefix sum chỉ khi nâng cấp I1, §5.1).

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

Thiếu tiêu điểm thì bỏ dist và angle, bỏ bộ lọc D có thông báo theo AC-SSA-037. Sân khấu 360° bỏ angle. Sau khi áp cờ, đặt trọng số tiêu chí bị bỏ bằng 0 và chia trọng số còn lại cho tổng còn lại. Nếu tổng bằng 0, dùng BALANCED mặc định trên tiêu chí còn tính được và chuẩn hóa lại. Ghi degradedCriteria và appliedWeights. Nếu thiếu khoảng cách thì CLOSEST_TO_STAGE dùng SCORE và khai báo suy giảm.

### 3.5. Hợp đồng dùng chung

| Bên dùng | Dùng như thế nào |
|---|---|
| MOD-15 GSO | S(g,b) cho mọi ứng viên của nhóm g; sat(g,b) = S(g,b)/best_g; sinh ứng viên bằng §5 với ε = 0 |
| MOD-18 REC | `scoreBlock` + trọng số hồ sơ cá nhân; breakdown là nguyên liệu giải thích |
| MOD-12 RCV | `findCandidateBlocks` trên snapshot do RCV cung cấp; RCV có thể truyền bộ lọc trạng thái để coi ghế `RECOVERY_HOLD` của chính kế hoạch phục hồi là eligible (mặc định chỉ AVAILABLE). Trạng thái `RECOVERY_RESERVED` bản trước: Deprecated (ADR-014) → `RECOVERY_HOLD` |
| MOD-17 FRG | Cung cấp `FragmentationImpactPort.evaluate` (FEAT-FRG-006) cho s_frag (§7); SSA không gọi cho mọi cửa sổ, chỉ cho top-K' |
| MOD-19 TWN | Toàn bộ thư viện, PRNG seed của kịch bản |

Dự thảo v3 gồm: s_price kẹp [0,1] và nhánh B=0/null; s_acc=1 khi m=0; Δ dùng chung h(t) với FRG; DualHeap quét toàn lượt cho AVOID; gom hòa theo mốc 1e−9 rồi `tieBreakKey` FRG. Đã đối chiếu vét cạn trên 27 lượt kịch bản giấy ([seat-selection §13](../../11-algorithms/seat-selection.md#13-kịch-bản-giấy-đối-chiếu-vét-cạn-phase-3)), chưa có số đo. Hai điểm mở trước khi đóng băng v3: (1) s_frag kẹp Δ<0 nên lấp ghế lẻ không được thưởng (SC-01, SC-11b); (2) a=0 không bị phạt khi chiếm `WHEELCHAIR`/`COMPANION`, lệch với `gso.release_accessible_to_general` của MOD-15 (SC-08b).

Phiên bản hiện tại theo đặc tả v2 là **scoringVersion=2**, lưu trong policy_snapshot (s_adj theo dạng tách, s_acc thưởng COMPANION, 8 chế độ). Các quy ước bổ sung về biên, Δ và thứ tự xếp hạng là **đề xuất scoringVersion=3 cần duyệt và lập ADR trước khi thay kết quả**. Không diễn giải lại log v2 hay trộn hai phiên bản trong cùng lần so sánh.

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

- **Baseline và nâng cấp**: thuật toán MVP là B1′ (quét cửa sổ trực tiếp theo đoạn kề + DualHeap + Δ ghế lẻ O(1); [ADR-009](../../18-decisions/ADR-009-allocation-pure-library.md) đang Proposed, TASK-013/054). Prefix sum (I1) chỉ là nâng cấp, chỉ áp dụng nếu p95 đo được của thư viện trên bộ XL (50.000 ghế) > 50 ms ([benchmark-plan](benchmark-plan.md)); chưa đo thì chưa chốt. Pseudocode §5.2 viết theo biến thể I1; B1′ cho cùng kết quả, chỉ thay các hiệu prefix bằng tổng cửa sổ cập nhật dần.
- Biến thể I1: mỗi đoạn hàng dựng prefix sum: E (eligible), Pp (giá), C (accessible), D (s_dist), A (s_angle). Mọi tổng trên cửa sổ = hiệu hai prefix ⇒ O(1).
- Gặp ghế không eligible tại j ⇒ nhảy i tới j + 1 (không xét các cửa sổ chứa j).
- Hai heap giới hạn giữ riêng ứng viên an toàn cho AVOID (§5.5). Mọi offer kiểm tra lại ràng buộc trên hợp khối, loại trùng theo tập ID và cập nhật maxAll, maxSafe trước khi cắt. Kiểm tra deadline trong vòng lặp cửa sổ, tách và gợi ý nới điều kiện, dừng ngay khi hết giờ và đặt partial=true.
- Quét đoạn hàng theo thứ tự giảm dần của cận trên static score của đoạn ⇒ khi hết thời gian, kết quả PARTIAL đã nghiêng về vùng tốt.
- Static score (D, A) tính một lần cho mỗi seat map version (BR-SSA-022).

### 5.2. Pseudocode

```
function suggest(snapshot, req, policy, opts):
  W = resolveWeights(req.selectionMode, req.flags, policy) # §3.3, §3.4, §3.6
  K      = min(req.maxOptions ?? policy.maxOptions, policy.maxOptions)
  heap = DualHeap(capacityEach = min(20,K + POOL), key = modeKey(req))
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
      if C[i+k] - C[i] < req.a: i += 1; continue
      hints.observePrice(price)
      if req.budget != null and price > req.budget: i += 1; continue
      delta = orphanDelta(seg, i, k)                     # §7, O(1)
      s = W.dist  * (D[i+k]-D[i]) / k
        + W.angle * (A[i+k]-A[i]) / k
        + W.adj   * 1
        + W.price * priceScore(price, req)
        + W.frag  * fragScore(delta, policy)
        + W.acc   * accScore(seg, i, k, req.a)
      heap.offer(Block(seg, i, k, price, delta), s)      # O(log K')
      i += 1
  if not partial and modeAllowsSplit and req.allowSplit and k >= 2 and (heap.empty or not req.preferTogether):
    for shape in req.splitShapes: generateSplit(shape,snapshot,req,W,heap)  # cùng deadline và hai heap
  pool = heap.chooseByPolicy(policy)       # §5.5, kiểm tra maxSafe trên toàn lượt quét
  return Result(top(rankPool(pool, req, opts), K), partial, hints.build())
```

### 5.3. Fallback tách nhóm

Ba dạng (`splitShape`, BR-SSA-006, BR-SSA-031). API khách hàng dùng `[TWO_ROWS, SAME_ROW_AISLE]`, thêm `MULTI_ROW` khi chế độ `GROUP`; lời gọi thư viện mặc định chỉ `[TWO_ROWS]`. Mã giả dưới là dạng `TWO_ROWS` (bản trước); hai dạng mới ở cuối mục.

```
function splitFallback(snapshot, req, W, heap):  # generateSplit(TWO_ROWS)
  for (rowA, rowB) in adjacentRowPairsSameSection(snapshot):
    for k1 in 1 .. k-1:
      k2 = k - k1
      windowsA = eligibleWindows(rowA, k1)  # điều kiện từng ghế, chưa kiểm tra B và a
      indexB = indexAllByColumn(eligibleWindows(rowB,k2)) # mỗi cột chứa danh sách
      for wA in windowsA:
        for wB in indexB.lookup(col(wA) - 2 .. col(wA) + 2):   # ≤ 5 cột, duyệt mọi cửa sổ mỗi cột
          if budgetOk(wA,wB) and acc(wA)+acc(wB) >= a:
            heap.offer(SplitBlock(wA, wB), scoreSplit(...))    # s_adj = 0.5
```

```
function sameRowAisleSplit(snapshot, req, W, heap):     # SAME_ROW_AISLE, s_adj = 0.5
  for (segL, segR) in segmentPairsAcrossOneAisle(snapshot)   # cùng hàng, kề nhau qua đúng 1 lối đi
    for k1 in 1 .. k-1:
      wL = window(segL, segL.length - k1, k1)          # k1 ghế cuối đoạn trái (sát lối đi)
      wR = window(segR, 0, k - k1)                     # k-k1 ghế đầu đoạn phải (sát lối đi)
      if eligibleWindow(wL) and eligibleWindow(wR) and budgetOk(wL, wR) and accOk(wL, wR):
        heap.offer(SplitBlock(wL, wR, SAME_ROW_AISLE), scoreSplit(...))

function multiRowSplit(snapshot, req, W, heap):         # MULTI_ROW, chỉ GROUP, k >= 3, s_adj = 0.25
  for (r1, r2, r3) in adjacentRowTriplesSameSection(snapshot):
    for (k1, k2, k3) in compositions(k, 3):            # k ≤ 6 ⇒ ≤ 10 bộ (k1,k2,k3), mỗi phần ≥ 1
      for w1 in eligibleWindows(r1, k1):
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

**Đề xuất v3 cho BR-SSA-013/025 và BR-FRG-023.** Trên toàn lượt quét, giữ hai heap K′≤20 (mọi khối, khối Δ≤0), hai cực đại S độc lập với heap. Khi AVOID có khối an toàn và maxSafe ≥ maxAll − tolerance, dùng heap an toàn, còn lại dùng heap chung. Chỉ đặt orphanUnavoidable=true khi AVOID đã quét hết, có kết quả và không có khối an toàn. Mỗi heap lấy K′ tốt nhất theo khóa chế độ (§3.3), hòa theo giá rồi khu, hàng, ghế đầu và dãy ID theo trật tự hình học. Dùng S đầy đủ khi cắt, không so sánh từng cặp theo ε vì không bắc cầu.

Trong pool đã chọn, chia nhóm cùng giá với PRICE_ASC hoặc cùng khoảng cách với DISTANCE_ASC. Trong từng nhóm sắp S giảm dần, lấy điểm đầu làm mốc gom các khối chênh <1e−9, lặp lại với phần còn lại. Riêng nhóm đầu SCORE mở rộng tới S ≥ S_best−ε khi ε>0. Trong mỗi nhóm hòa áp [tieBreakKey BR-FRG-023](../17-predictive-seat-fragmentation/business-rules.md) trước, rồi giá, thứ tự khu/hàng/ghế và dãy ID. Chỉ trong nhóm đầu SCORE có ε>0, hoán vị Fisher–Yates các khối **cùng khóa FRG** sau khi sắp tất định. Dùng PRNG seed = hash(userId, performanceId, floor(snapshotAt/60s)), lưu seed và phiên bản PRNG để tái lập. ε=0 tắt hoán vị. Không đảo thứ tự giá/khoảng cách chính. Phạm vi phá hòa là pool giới hạn.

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

Hàm thuần dùng chung với [FRG §2](../17-predictive-seat-fragmentation/algorithms.md) trên cùng snapshot và algorithmVersion. Tách run AVAILABLE theo hình học, không theo hạng khách. Loại khu đứng, STRUCTURAL_SINGLE, WHEELCHAIR và COMPANION khỏi phân tích phân mảnh (BR-FRG-005), coi vị trí bị loại là biên, vẫn kiểm tra tiếp cận độc lập. k_min ∈ {2,3,4} mặc định 2.

```text
h(t) = t if 0 < t < k_min else 0
orphanDelta(block):
  delta = 0
  for each affected eligible run R (count once):
    pieces = contiguous residual runs of R after removing block
    delta += sum(h(length(p)) for p in pieces) - h(length(R))
  return delta   # deltaOrphanSeats, số ghế, có dấu
```

Với một cửa sổ, l và r lấy từ runLeft và runRight ở hai biên. Δ=h(l)+h(r)−h(l+k+r), O(1) sau tiền xử lý. Khối tách cộng mỗi run một lần, tối đa k run khi có ghế bị loại. Giới hạn bảo thủ với k≤6 là −18..36. orphanPiecesCreated đếm **đoạn dư** ngắn mới cho khóa hòa. Lấy hai ghế đầu hàng bốn ghế với k_min=3 cho Δ=+2, một đoạn dư. Lấp run một ghế thường tại k_min=2 cho Δ=−1, không có đoạn dư. Ví dụ hàng 10 ghế với nhóm 2 và 3 (trước/sau, số run, khả năng nhận nhóm 1–6): [seat-selection §13.1](../../11-algorithms/seat-selection.md#131-ví-dụ-ghế-lẻ-trên-hàng-10-ghế-trống-k_min--2).

Sau khi chọn pool, adapter SSA đối chiếu tối đa K′ kết quả qua FragmentationImpactPort với ngân sách chung min(thời gian còn lại, allocation.frg_timeout_ms). Nếu lỗi, lệch phiên bản, Δ hoặc khóa hòa, dùng kết quả hàm thuần trên cùng snapshot cho cả pool, ghi LOCAL và metric ssa_frg_fallback_total. Nếu khớp ghi FRG. Không chấm lại riêng một phần sau khi cắt. countOrphans chuyển tiếp detectOrphans của FRG cho MOD-15.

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

Bộ 13 kịch bản giấy có đối chiếu vét cạn (một ghế, hai liền, nhóm 5, thiếu chỗ, lối đi, gap, nhiều vùng giá, tầm nhìn, tiếp cận, hòa, đổi trạng thái, gần hết, không nghiệm, dung sai AVOID) nằm duy nhất tại [seat-selection §13](../../11-algorithms/seat-selection.md#13-kịch-bản-giấy-đối-chiếu-vét-cạn-phase-3).

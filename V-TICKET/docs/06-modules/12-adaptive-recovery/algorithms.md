# Algorithms — MOD-12 Adaptive Recovery Engine (RCV)

> Lý thuyết dùng chung (tái phân bổ, matching, flow): [11-algorithms/seat-reallocation.md](../../11-algorithms/seat-reallocation.md). Chấm điểm ghế và tìm khối liền nhau dùng lại từ [MOD-06 SSA](../06-smart-seat-allocation/algorithms.md) và [MOD-15 GSO](../15-global-seat-optimization/algorithms.md).
> Đặc tả v2 §12.4 (Phase 4): bộ giải min-cost flow **dùng chung** với MOD-15 GSO; phạt phân mảnh dùng hàm đếm ghế lẻ của MOD-17 FRG. Mở rộng v2: §2.5 (chất lượng tương đương, tầm nhìn, phân mảnh), §4.5 A4 (chọn ghế đóng khi giảm sức chứa), §4.6 (tính lại tăng dần), §4.7 (ánh xạ khi đổi địa điểm), §4.8 (diff sơ đồ).
> PoC liên quan: **PoC-06 recovery matching**. Mọi trọng số dưới đây là **giá trị khởi điểm đề xuất**, sẽ hiệu chỉnh trong PoC-06. Chưa có kết quả đo.

## 1. Problem statement

Cho một suất diễn có khu vực bị đóng. Có tập **đơn vị phục hồi** (affected booking) `B`, mỗi `b` gồm `n_b` vé (1 ≤ n_b ≤ 6 thông thường), hạng gốc `t_b`, số đã trả `p_b`, nhu cầu accessibility `a_b`, ghế còn lại ngoài khu `O_b`. Có tập ghế thay thế khả dụng `S` (ghế `AVAILABLE`, ngoài mọi khu bị đóng; khi tính lại tăng dần thêm các ghế `RECOVERY_HOLD` do chính plan đang giữ cho booking còn mở — 8 trạng thái chuẩn của đặc tả v2, lý do khóa `RECOVERY_RESERVED` — Deprecated (ADR-014)). Cần gán mỗi `b` vào **một khối ghế** thỏa ràng buộc, hoặc vào **hoàn tiền**, sao cho tối ưu theo chiến lược, trong thời gian giới hạn (mặc định 30 s), với quy mô mục tiêu 500–5.000 ghế bị ảnh hưởng (**target**).

## 2. Mathematical model

### 2.1. Ký hiệu

| Ký hiệu | Ý nghĩa |
|---|---|
| `K_b` | Tập khối ứng viên của `b` (\|k\| = n_b, đã lọc ràng buộc cứng), \|K_b\| ≤ K (mặc định 20) |
| `x_{b,k} ∈ {0,1}` | `b` được gán khối `k` |
| `y_b ∈ {0,1}` | `b` được hoàn tiền |
| `q_k ∈ [0,1]` | Điểm chất lượng trung bình khối (khoảng cách sân khấu, góc nhìn — hàm SSA) |
| `q̄_b` | Điểm chất lượng ghế gốc |
| `Δτ_{b,k}` | Chênh bậc hạng (−2..+1) |

### 2.2. Ràng buộc

1. Mỗi booking đúng một kết quả: `Σ_k x_{b,k} + y_b = 1, ∀b`.
2. Không trùng ghế: `Σ_{b} Σ_{k ∋ s} x_{b,k} ≤ 1, ∀s ∈ S` (bảo đảm INV-001 ở tầng đề xuất; BKG bảo đảm lại khi giữ ghế).
3. Ràng buộc cứng đã lọc trong `K_b`: accessibility (`a_b ⇒ k ⊂ S_access`), hạng `−d_max ≤ Δτ ≤ u_max` (u_max = 1), cùng performance.
4. Chiến lược `MINIMIZE_GROUP_SEPARATION`: `K_b` chỉ gồm khối liền nhau (split = 0).

### 2.3. Hàm mục tiêu

```
min  Σ_b Σ_k c_{b,k} · x_{b,k}  +  Σ_b r_b · y_b

c_{b,k} = w_c · Money_{b,k} / M  +  w_s · (1 − Sat_{b,k})  +  w_g · Split_{b,k}
r_b     = w_c · (p_b + Comp_b) / M  +  w_s · 1  +  w_r
Money_{b,k} = PriceDiff_{b,k} + Comp_b + UpgradeCost_{b,k}
Sat_{b,k}   = clamp(0.5 + 0.5·(q_k − q̄_b) + 0.1·Adj(k, O_b), 0, 1)
M = max_b (p_b + Comp_b)   (chuẩn hóa về [0,1])
```

### 2.4. Trọng số theo chiến lược (khởi điểm)

| Chiến lược | w_c | w_s | w_g | w_r | Ràng buộc thêm |
|---|---|---|---|---|---|
| `MINIMIZE_COST` | 1.0 | 0.1 | 0.2 | 0 | — |
| `MAXIMIZE_SATISFACTION` | 0.1 | 1.0 | 0.5 | 0.2 | Ưu tiên nâng hạng |
| `MAXIMIZE_REALLOCATED` | 0.2 | 0.2 | 0.2 | 10 | Hoàn tiền gần như bị cấm nếu còn khối |
| `MINIMIZE_GROUP_SEPARATION` | 0.3 | 0.3 | ∞ | 0.5 | Split = 0 (cứng) |
| `BALANCED` | 0.4 | 0.4 | 0.2 | 0.5 | — |
| `REFUND_ONLY` | — | — | — | — | `y_b = 1 ∀b` |

### 2.5. Mở rộng đặc tả v2: chất lượng tương đương, tầm nhìn, phân mảnh

| Thành phần | Định nghĩa | Nguồn |
|---|---|---|
| Chất lượng tương đương | Khối `k` "tương đương" với ghế gốc khi `\|q_k − q̄_b\| ≤ τ_q`, `τ_q = recovery.quality_tolerance` (khởi điểm 0,10 — đề xuất) | BR-RCV-041 |
| Tầm nhìn hạn chế | `V_k = 1` nếu có ghế trong `k` mang `view_restriction` và ghế gốc không có; ứng viên `V_k = 1` không được là hành động mặc định | BR-RCV-041 |
| Phân mảnh | `Orph_k` = số ghế lẻ mới phát sinh trong hàng sau khi lấy khối `k` (hàm đếm orphan của MOD-17 FRG, thư viện thuần) | BR-RCV-041 |

Hàm chi phí mở rộng (cộng vào `c_{b,k}` của §2.3):

```
c'_{b,k} = c_{b,k} + w_f · Orph_k / n_b + w_v · V_k
```

Khởi điểm đề xuất: `w_f = 0,05`, `w_v = 0,2` cho mọi chiến lược (trừ `REFUND_ONLY`); hiệu chỉnh trong PoC-06. Với `w_f` nhỏ, phạt phân mảnh chủ yếu đóng vai trò tie-break giữa khối cùng chi phí (TC-RCV-094). `Orph_k` tính được trong O(W) trên prefix sum của hàng (cùng lần quét sinh ứng viên), không làm tăng bậc độ phức tạp.

Bài toán tổng quát (khối chồng lấn) là **weighted set packing** — NP-hard. Trường hợp mọi `n_b = 1` là **assignment problem** giải đúng bằng Hungarian. Vì vậy dùng kết hợp ba thuật toán dưới đây.

## 3. Baseline vs improved

| | A1 Greedy theo nhóm (baseline) | A2 Hungarian (bipartite) | A3 Min-Cost Max-Flow + repair |
|---|---|---|---|
| Dùng cho | Mọi chiến lược; fallback khi timeout | Booking `n_b = 1` (vé lẻ) hoặc phase 2 | Phân bổ tổng thể nhóm theo zone (dải hàng), rồi xếp khối trong zone |
| Tối ưu | Không bảo đảm | Tối ưu toàn cục cho bài toán gán 1–1 | Tối ưu cho bài toán nới lỏng (relaxation) theo sức chứa zone; repair có thể làm giảm chất lượng |
| Tất định | Có (tie-break bằng hash(seed, bookingId)) | Có | Có (thứ tự cạnh cố định) |
| Đối chiếu | — | — | ILP OR-Tools (offline, ≤ 500 ghế) để đo optimality gap |

## 4. Pseudocode

### 4.1. A1 — Greedy theo nhóm

```text
function GREEDY(B, S, strategy, seed):
    order B by (a_b desc, n_b desc, t_b desc, hash(seed, b.id))
    taken := ∅ ; result := {}
    for b in B:
        best := null
        for k in CANDIDATES(b, S \ taken, strategy)      # sliding window per row, top-K
            if cost(b,k) < cost(best): best := k
        if best != null and cost(b,best) < r_b:
            result[b] := best ; taken := taken ∪ best
        else:
            result[b] := REFUND
    return result
```

`CANDIDATES` tái sinh khi khối top-K của `b` đã bị chiếm hết (lazy regeneration), dùng prefix sum trên hàng để tìm khối `n_b` ghế liền nhau trống trong O(W) mỗi hàng.

### 4.2. A2 — Hungarian cho vé lẻ

```text
function HUNGARIAN_SINGLES(B1, S_free, strategy):
    for each partition P in PARTITION_BY_TIER_ZONE(B1, S_free):   # |P| ≤ 500 bookings
        rows := bookings in P ; cols := seats in P ∪ {refund_b for b in rows}
        C[i][j] := cost(b_i, s_j) ; C[i][refund_i] := r_i ; C[i][refund_other] := +∞
        assign := KUHN_MUNKRES(C)            # O(n^3)
        emit assign
```

### 4.3. A3 — Min-Cost Max-Flow theo zone + repair

```text
function MCMF_ALLOCATE(B, S, strategy):
    Z := zones (section × dải 5 hàng) with cap_z = |S ∩ z|
    G := graph: src→b (cap n_b, 0); b→z (cap n_b, c̄_{b,z} per seat) for top-Z_b zones;
                b→refund (cap n_b, r_b/n_b); z→sink (cap cap_z); refund→sink (cap ∞)
    flow := SUCCESSIVE_SHORTEST_PATH(G)       # Dijkstra + potentials, augment theo n_b
    for b with flow split across zones:        # repair
        keep zone with max flow; if strategy == MGS and cannot fit → REFUND
    for each zone z:
        place assigned groups into contiguous blocks: first-fit decreasing per row
        unplaced groups → GREEDY over remaining seats → else REFUND
    singles left → HUNGARIAN_SINGLES
    return assignment
```

### 4.4. Điều phối

```text
function SOLVE(input, strategy, seed, timeout):
    baseline := GREEDY(...)                       # luôn chạy trước, có kết quả hợp lệ sớm
    improved := with_deadline(timeout, MCMF_ALLOCATE(...))
    best := argmin_cost(baseline, improved)        # improved null nếu timeout → fallbackUsed = true
    VERIFY(best)                                   # không trùng ghế, ràng buộc cứng, n_b ghế/booking
    return best, sha256(canonical(best))
```

### 4.5. A4 — Chọn tập ghế đóng khi giảm sức chứa / đổi sân khấu (đặc tả v2)

Đầu vào: sơ đồ, trạng thái ghế, `newCapacity` (hoặc vùng bắt buộc đóng do sân khấu), ràng buộc giữ ghế accessibility. Mục tiêu (thứ tự từ điển, BR-RCV-031): (1) đóng ghế `AVAILABLE` trước, (2) ít ghế `SOLD` bị ảnh hưởng, (3) ít nhóm bị tách, (4) ưu tiên đóng nguyên hàng/khu (dễ vận hành).

```text
function CLOSURE_SELECT(seats, need, mandatory):
    closed := mandatory                                  # ghế bắt buộc do sân khấu
    need := need - |closed|
    units := rows (or row segments) outside closed, each with
             (soldCount, groupsCut, availableCount, isAccessible)
    order units by (soldCount asc, groupsCut asc, distanceToStage desc, rowId)
    for u in units while need > 0:
        if u.isAccessible and exists non-accessible alternative: continue
        if |u| <= need: closed += u ; need -= |u|        # đóng nguyên hàng
        else: closed += tail(u, need, prefer AVAILABLE) ; need := 0
    return closed, sold(closed)                          # sold(closed) → affected bookings
```

Đây là heuristic (bài toán chọn tập con tổng quát là knapsack nhiều tiêu chí). Kết quả là **đề xuất**; Operator chỉnh tay và chốt `closureSeatIds` (UC-RCV-017). Sau khi chốt, tập ghế `SOLD` trong `closed` đi vào solver §4.1–4.4 như một incident thông thường.

### 4.6. Tính lại tăng dần (đặc tả v2, BR-RCV-038)

```text
function RECOMPUTE(plan, requestBooking):
    lock advisory(plan.id)
    fixed := assignments with offer ACCEPTED or OFFERED (except requestBooking)
    S' := (AVAILABLE seats outside incident) ∪ (RECOVERY_HOLD of requestBooking's offer)
    S' := S' \ seats(fixed) \ seats previously proposed to requestBooking
    result := SOLVE({requestBooking} ∪ open bookings without offer, S', plan.strategy, plan.seed + revision)
    if cost/upgrade/refund of result within plan.approved_envelope: return (result, NO_APPROVAL)
    else: return (result, NEEDS_APPROVAL)
```

Bất biến: mọi gán trong `fixed` giữ nguyên (TC-RCV-084, so checksum). Số booking giải lại nhỏ (thường 1–vài chục), nên chi phí bị chi phối bởi sinh ứng viên của các booking này.

### 4.7. Ánh xạ khi đổi địa điểm (đặc tả v2, BR-RCV-033)

Hạng gốc → hạng đích theo `tierMapping`. Trong mỗi hạng đích, chất lượng được so theo **phân vị**: `pct(q̄_b)` trong venue gốc so với `pct(q_k)` trong venue đích (hai venue có thang `q` khác nhau). `Sat_{b,k}` của §2.3 dùng `pct` thay cho `q`. Cung thiếu → `y_b = 1` (hoàn tiền), ưu tiên giữ booking accessibility và nhóm như §7. Mọi khối thuộc **một** suất đích (INV-014 được BKG bảo đảm khi tạo đơn thay thế).

### 4.8. Diff sơ đồ theo `seat_key` (đặc tả v2, BR-RCV-032)

```text
function MAP_DIFF(oldVersion, newVersion):
    for key in keys(old) ∪ keys(new):
        if key ∉ new: removed += key
        elif key ∉ old: added += key
        elif tier(old,key) != tier(new,key): tierChanged += key
        elif geometry(old,key) != geometry(new,key): moved += key
    return {removed, tierChanged, moved, added}
```

O(N_seat) với map băm theo `seat_key`. Chỉ ghế `removed`/`tierChanged` đang `SOLD`/`HELD`/`PAYMENT_PENDING` là bị ảnh hưởng.

## 5. Complexity (tóm tắt)

| Thuật toán | Thời gian | Bộ nhớ |
|---|---|---|
| A1 Greedy | O(\|B\| · K · n̄ + R · W) với regeneration | O(\|S\| + \|B\|·K) |
| A2 Hungarian | O(Σ_P \|P\|³) | O(\|P\|²) mỗi phân vùng |
| A3 MCMF | O(F · E log V), F ≤ \|B\| lần augment | O(V + E) |
| A4 Chọn ghế đóng | O(N_seat + U log U), U = số hàng/đoạn hàng | O(N_seat) |
| Tính lại tăng dần | Như A1/A3 với \|B'\| booking cần giải lại (\|B'\| ≪ \|B\|) | O(\|S\|) |
| Diff sơ đồ | O(N_seat) | O(N_seat) |

Chi tiết và số ước lượng: [complexity-analysis.md](complexity-analysis.md).

## 6. Trade-offs

| Vấn đề | Lựa chọn | Hệ quả |
|---|---|---|
| Tối ưu vs thời gian | Giới hạn top-K ứng viên, phân vùng zone | Có thể bỏ lỡ nghiệm tối ưu toàn cục; đo optimality gap với ILP |
| Nhóm vs Hungarian | Hungarian chỉ cho vé lẻ | Nhóm dùng MCMF + repair (heuristic) |
| Tất định vs song song | Song song theo chiến lược, không song song bên trong một solver | Dễ tái lập, dry-run và audit |
| Chuẩn hóa tiền | Chia cho `M` của incident | Trọng số so sánh được giữa incident khác quy mô |
| Tính lại tăng dần vs giải lại toàn bộ | Cố định gán đã xác nhận | Có thể kém tối ưu toàn cục hơn giải lại, nhưng không lấy lại ghế đã hứa với khách (INV-011) |
| A4 heuristic vs tối ưu chính xác | Thứ tự từ điển trên hàng/đoạn hàng | Nhanh, dễ giải thích; Operator chỉnh tay được; không bảo đảm tối ưu |

## 7. Edge cases thuật toán

| Trường hợp | Xử lý |
|---|---|
| `S = ∅` | Mọi booking REFUND (`REFUND_ONLY` thực tế) |
| Nhóm lớn hơn mọi khối liền nhau (n_b = 6) | MGS: REFUND; chiến lược khác: khối tách 2 hàng liền kề nếu `allow_adjacent_rows`, cờ split |
| Booking accessibility | Xếp trước trong greedy; lọc `S_access` |
| Nhiều booking cùng chi phí | Tie-break `hash(seed, bookingId)` |
| Timeout ở giữa MCMF | Bỏ kết quả dở, dùng greedy (không trộn) |
| Ứng viên bị incident khác chiếm sau khi giải | Phát hiện tại dry-run/submit (BR-RCV-011, BR-RCV-014) |
| Không còn ứng viên trong ngưỡng chất lượng khi tính lại | Offer chỉ có REFUND (EC-RCV-020) |
| `newCapacity` không đạt được nếu giữ ghế accessibility | A4 đóng ghế accessibility cuối cùng và gắn cảnh báo cho Operator |
| Hai venue khác cấu trúc khi đổi địa điểm | So phân vị chất lượng (§4.7), không so tọa độ |

## 8. Benchmark plan

Kế hoạch đo PoC-06: [benchmark-plan.md](benchmark-plan.md). Không có kết quả nào được công bố trước khi chạy.

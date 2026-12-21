# Algorithms — MOD-17 FRG

> Lý thuyết chung về phân mảnh ghế (định nghĩa, tài liệu tham khảo, liên hệ với SSA/GSO): [11-algorithms/seat-fragmentation.md](../../11-algorithms/seat-fragmentation.md). File này chỉ đặc tả phần FRG triển khai. Độ phức tạp: [complexity-analysis.md](complexity-analysis.md). Đo đạc: [benchmark-plan.md](benchmark-plan.md).
> Mọi tham số mặc định là **giả định thiết kế**, phải được hiệu chỉnh bằng mô phỏng (TWN) và benchmark (LAB) — chưa có số liệu đo.

## 1. Bài toán

Cho trạng thái ghế của một suất diễn, cần (1) liệt kê các cụm ghế trống liền nhau theo hàng, (2) xác định ghế lẻ, (3) ước lượng phân bố số vé mỗi đơn, (4) dự báo số ghế kỳ vọng bán được của mỗi cụm, (5) quy ra doanh thu kỳ vọng mất, (6) tính nhanh chênh lệch các đại lượng trên khi một tập ghế ứng viên bị giữ, (7) sinh đề xuất. Đặc tả v2 bổ sung: (8) năng lực phục vụ nhóm 2–6, (9) hàng bị chia, tỷ lệ ghế đơn, phân mảnh theo khu vực, (10) so sánh phương án + quy tắc hòa, (11) tìm vị trí thay thế, (12) dự báo nhu cầu theo nhóm, (13) quyết định cảnh báo, (14) so sánh trước/sau.

Kỹ thuật theo đặc tả v2 (mục "Dự báo phân mảnh": Interval Analysis, Predictive Modeling): mỗi segment là một **khoảng** [i..j] trên trục ghế của hàng — mọi chỉ số mô tả (8), (9), (14) là phép toán trên tập khoảng; tác động của một lượt đặt (6), (10), (11) là phép **tách khoảng** cục bộ; phần dự báo (4), (5), (12) là mô hình xác suất trên độ dài khoảng.

## 2. Mô hình toán

| Ký hiệu | Ý nghĩa |
|---|---|
| Hàng r có ghế theo thứ tự hình học s_{r,1..n_r} | Thứ tự lấy từ MAP, không từ số in trên ghế |
| a(i, i+1) ∈ {0,1} | 1 nếu hai ghế kề nhau thật (không lối đi, không gap, cùng section, cùng tier khi `split_by_tier`) |
| x_s ∈ {E, T, X} | E = trống đủ điều kiện (`AVAILABLE`, hoặc `HELD` khi `held_as_taken=false`); T = đã chiếm (`SOLD`, `PAYMENT_PENDING`, `RECOVERY_HOLD`, `HELD`); X = không bán được/loại trừ (`BLOCKED`, `MAINTENANCE`, `RESERVED`, GA) — BR-FRG-003 |
| Segment g = [i..j] | Khoảng tối đa với x = E ∀ ghế và a = 1 giữa các ghế liên tiếp; L(g) = j − i + 1 |
| Orphan | L(g) < k_min (`fragmentation.k_min`, mặc định 2 — chuẩn chung), không `STRUCTURAL_SINGLE`, không chỗ xe lăn hay COMPANION |
| N_sell | Ghế bán được (định nghĩa chung tại [algorithm-overview.md](../../11-algorithms/algorithm-overview.md)) — mẫu số của orphan rate |
| p_k, k = 1..K | Xác suất một đơn có k vé; K = `order.max_tickets` = 6 |
| λ ∈ [0,1] | Hệ số cầu: xác suất cụm nhận thêm một lượt mua phù hợp ở mỗi bước |
| E(L), P_full(L) | Số ghế kỳ vọng bán được và xác suất lấp đầy của cụm độ dài L |
| U(L) = L − E(L) | Số ghế kỳ vọng tồn |

### 2.1. Phân bố quy mô nhóm (FEAT-FRG-003)

n_k = số đơn `PAID` có k vé, n = Σ n_k, π = prior.

```
α   = max(α0, n_min − n)        // α0 = 10, n_min = min_sample_orders = 200
p_k = (n_k + α·π_k) / (n + α)
source = n = 0 ? PRIOR : (n < n_min ? BLENDED : OBSERVED)
```

Trước khi tính, bucket có n_k < 10 được gộp với bucket kề (BR-FRG-016) — xác suất bucket gộp chia đều lại theo tỷ lệ prior.

### 2.2. Khả năng bán của một cụm (FEAT-FRG-004) — V(L) chung + hệ số cầu λ

Lý thuyết chung ([seat-fragmentation.md](../../11-algorithms/seat-fragmentation.md) §3.3) định nghĩa V(L) với giả định cầu đủ lớn: nhóm k đến với xác suất chuẩn hóa d̃_k = p_k / Σ_{k'≤L} p_{k'} và được đặt sát mép. FRG mở rộng (đề xuất) bằng hệ số cầu λ ∈ [0,1] = xác suất cụm nhận thêm một nhóm vừa trước khi đóng bán:

```
E(0) = 0,  P_full(0) = 1,  Z(L) = Σ_{k=1..min(K,L)} p_k
E(L)      = Z(L) = 0 ? 0 : λ · Σ_{k≤min(K,L)} (p_k / Z(L)) · (k + E(L − k))
P_full(L) = Z(L) = 0 ? 0 : λ · Σ_{k≤min(K,L)} (p_k / Z(L)) · P_full(L − k)
```

Với λ = 1, E(L) trùng V(L) của lý thuyết chung (không định nghĩa lại). Tính chất: 0 ≤ E(L) ≤ λ·L ≤ L; 0 ≤ P_full(L) ≤ 1. Ví dụ p₁ = 0.2, p₂ = 0.4: λ = 1 → E(1) = 1, E(2) = 2 (có khách lẻ và cầu đủ thì cụm lấp đầy); λ = 0.5 → E(1) = 0.5, E(2) = 0.5·[(1/3)(1 + 0.5) + (2/3)·2] ≈ 0.9167 (TC-FRG-016). p₁ = 0 → E(1) = 0 (TC-FRG-017).

Ước lượng λ: λ = min(1, D_rem / S_avail), D_rem = cầu ghế còn lại dự báo (tốc độ bán gần đây × thời gian còn lại, hoặc AIM ở Phase 5), S_avail = `availableEligible`. Không ước lượng được → `default_demand_factor` (1.0) + cờ `ASSUMED_DEMAND`. Đối chiếu bằng Monte Carlo của lý thuyết chung trong báo cáo định kỳ/LAB, không chạy trong snapshot.

### 2.3. Doanh thu kỳ vọng mất (FEAT-FRG-005)

```
ELR = Σ_g floor( avgPrice(g) · U(L(g)) )     // VND BIGINT, BR-FRG-009
orphanRevenueAtRisk = Σ_{orphan s} price(s)
risk(s ∈ g) = U(L(g)) / L(g) = 1 − E(L)/L
```

### 2.4. Tác động của một lượt đặt (FEAT-FRG-006)

Ứng viên (block) b gồm k = |C| ghế trong segment độ dài L, để lại phần dư trái L_ℓ và phải L_r. Tiêu chí cơ bản **theo định nghĩa của SSA** ([SSA algorithms §7](../06-smart-seat-allocation/algorithms.md#7-ghế-lẻ-orphan-seat)): FRG chỉ cung cấp hàm tính, không định nghĩa lại.

```
orphanPiecesCreated Δ⁺_orph(b) = [1 ≤ L_ℓ ≤ k_min − 1] + [1 ≤ L_r ≤ k_min − 1]       ∈ {0,1,2}
fragmentationCriterion (cơ bản) = 1 − Δ⁺_orph(b) / 2
ΔU(b) (mở rộng, lý thuyết chung §3.4) = U(L_ℓ) + U(L_r) − U(L − k),   U(L) = L − E(L)
ΔELR(b)                        = avgPrice·ΔU(b)   (làm tròn xuống, VND)
deltaOrphanSeats               = Σ ghế orphan sau − Σ ghế orphan trước (trên segment bị ảnh hưởng)
```

Trong công thức trên, h(t)=t nếu 0<t<k_min, còn lại 0. Tính riêng trên từng run sau khi áp BR-FRG-005. fragmentationCriterion là chỉ số phân tích đoạn, SSA lấy deltaOrphanSeats để tính s_frag theo [SSA §7](../06-smart-seat-allocation/algorithms.md).

ΔU đo hao hụt kỳ vọng so với đặt sát mép (= 0 khi đặt sát mép). ΔU tùy chọn dùng cho khóa hòa. Với khối tách, cộng Δ đúng một lần cho mỗi run bị ảnh hưởng. Ví dụ hàng 5 ghế trống, k_min = 2, C = 4 ghế đầu: L_r = 1 → Δ⁺ = 1 → criterion = 0.5; C lấp kín cụm 3 ghế (`S...S`): Δ⁺ = 0, ΔU = 0 → criterion = 1.

### 2.5. Sinh đề xuất (FEAT-FRG-008)

| Luật | Điều kiện | Đề xuất | Ước lượng thu hồi (dự báo) |
|---|---|---|---|
| R1 `ORPHAN_DISCOUNT` | Orphan mức HIGH, giờ tới đóng bán ≤ `discount_window_hours` | Giảm d% (d ≤ `max_suggested_discount_pct`) cho tập orphan theo section | Σ price·(1 − d)·u, u = tham số giả định uplift (cấu hình, chưa có dữ liệu) |
| R2 `ALLOCATION_WEIGHT` | Tỷ lệ đơn tạo orphan mới giữa 2 snapshot liên tiếp > 20% | Tăng trọng số Fragmentation của SSA | Chênh U giữa 2 snapshot × giá TB |
| R3 `GLOBAL_OPTIMIZATION_MODE` | Có lô phân bổ GSO sắp chạy và fragmentationScore > ngưỡng HIGH | Bật mục tiêu tránh ghế lẻ cho GSO | Như R2 |
| R4 `QUOTA_RELEASE_REVIEW` | Ghế `BLOCKED/QUOTA` là biên của ≥ 1 orphan | Organizer xem lại việc mở quota | Σ price(orphan liên quan) |

Xếp hạng theo ước lượng thu hồi giảm dần; cooldown theo phạm vi.

### 2.6. Năng lực phục vụ nhóm (FEAT-FRG-009)

```
servableGroups[k]  = Σ_g ⌊L(g) / k⌋            k = 2..K
segmentsFitting[k] = #{ g : L(g) ≥ k }
longestRun         = max_g L(g)
```

Với mỗi segment, xếp tham lam ⌊L/k⌋ nhóm k sát mép là tối ưu cho cầu thuần nhóm k (không có cách xếp nhiều hơn vì các nhóm không chồng nhau trong một khoảng độ dài L). Tính chất: không tăng theo k; `servableGroups[k] ≥ segmentsFitting[k]`. Ví dụ cụm [4], [2], [2] → k=2: 4, k=3: 1, k=4: 1, k=5: 0, k=6: 0. Tình huống đặc tả 100 ghế đơn: mọi L = 1 → `servableGroups[k] = 0` ∀k ≥ 2.

### 2.7. Hàng bị chia, tỷ lệ ghế đơn, phân mảnh theo khu vực (FEAT-FRG-001, 002)

```
row r:   freeInRow = Σ_{g ⊂ r} L(g),  segmentsInRow = #{g ⊂ r},  longestRun_r = max L(g)
         split(r) = segmentsInRow ≥ 2,  splitSeverity(r) = 1 − longestRun_r / freeInRow
singleSeatRatio = #{g : L(g) = 1} / availableEligible
zone z:  FI_z = 1 − Σ_{g ⊂ z} L(g)² / (Σ_{g ⊂ z} L(g))²          // định nghĩa chung seat-fragmentation.md §2
         zoneFragmentationScore_z = Σ_{g ⊂ z} U(L(g)) / Σ_{g ⊂ z} L(g)
         level_z theo ngưỡng BR-FRG-019 áp lên zoneFragmentationScore_z
```

Ví dụ `..S...S..`: segments [2], [3], [2] → `split`, `longestRun = 3`, `freeInRow = 7`, `splitSeverity = 4/7 ≈ 0.571`. Segment thuộc đúng một khu vực vì segment bị cắt tại ranh giới section (BR-FRG-002) và tier (khi `split_by_tier`).

### 2.8. So sánh phương án và quy tắc hòa (FEAT-FRG-006, FEAT-FRG-011)

Với phương án b (k ghế) trên segment g, sau khi đặt còn các khoảng L_ℓ, L_r. Chỉ số sau đặt chỉ thay đổi trên g nên tính cục bộ:

```
metricsAfter(b) = metrics(segments − {g} ∪ {L_ℓ, L_r} \ {0})
tieBreakKey(b)  = ( orphanPiecesCreated(b),               // nhỏ hơn tốt hơn
                   −servableGroupsAfter(b, k*),           // lớn hơn tốt hơn
                   −longestRunAfter(b),                   // dài hơn tốt hơn
                   segmentCountAfter(b),                  // ít hơn tốt hơn
                   ΔU(b) nếu có bảng E(L) )               // nhỏ hơn tốt hơn
preferred = argmin_lex tieBreakKey   trên tập phương án SSA coi là tương đương (ngưỡng ε của SSA)
```

k* = k của lượt mua (`SAME_AS_REQUEST`) hoặc argmax_{k≥2} p_k (`MOST_FREQUENT`). Để so sánh công bằng, `servableGroupsAfter` và `longestRunAfter` tính trên **khu vực chứa phương án** (các phương án cùng khu vực nên phần không đổi triệt tiêu).

**Ví dụ đặc tả** — hàng 8 ghế trống (một segment L = 8), k = 4, `k_min = 2`:

| Phương án | Ghế chọn | Khoảng còn lại | orphanPieces | Số cụm | Dài nhất | servable[4] | tieBreakKey |
|---|---|---|---|---|---|---|---|
| A | 3–6 | [1–2], [7–8] | 0 | 2 | 2 | 0 | (0, 0, −2, 2, …) |
| B | 1–4 | [5–8] | 0 | 1 | 4 | 1 | (0, −1, −4, 1, …) |

Phần tử đầu bằng nhau (cả hai criterion cơ bản = 1); phần tử thứ hai B < A → **ưu tiên B**, khớp kết luận đặc tả. Phương án C (ghế 2–5) để lại [1] và [6–8] → `orphanPieces = 1` → xếp sau cả A và B.

### 2.9. Tìm vị trí thay thế (FEAT-FRG-011)

```
function suggestAlternatives(rowsInScope, original, k, maxAlt):
    keyO = tieBreakKey(original); out = []
    for row in rowsInScope:                             // cùng tier, cùng section (hoặc tier toàn venue)
        for g in segments(row) with L(g) ≥ k:           // chỉ khoảng đủ dài mới chứa được k ghế
            for start in g.start .. g.end − k + 1:      // mọi vị trí đặt k ghế trong khoảng
                w = window(row, start, k)
                if price(w) > price(original) or hasAccessible(w) and not hasAccessible(original): continue
                key = tieBreakKey(w)
                if key <lex keyO: out.push((key, distance(w, original), w))
    sort out by (key, distance, geometricOrder); return first maxAlt
```

Mỗi cửa sổ chỉ làm thay đổi khoảng chứa nó, nên `tieBreakKey` tính cục bộ O(K) từ tổng của khu vực trừ phần đóng góp của khoảng đó. Số cửa sổ W = Σ_{g: L(g) ≥ k} (L(g) − k + 1) ≤ N_scope. Tối ưu sau (nếu TC-FRG-072 cho thấy cần): chỉ xét vị trí sát mép và vị trí để phần dư mỗi bên bằng 0 hoặc ≥ k_min, vì vị trí để phần dư < k_min luôn tạo ghế lẻ.

### 2.10. Dự báo nhu cầu theo nhóm (FEAT-FRG-003 mở rộng)

```
Ô_rem = AIM_MODEL:   expectedTicketsRemaining / mean_k(p)          (Phase 5, model PRODUCTION)
        STATISTICAL: ordersPerHour(cửa sổ gần đây) × hoursToClose
        ASSUMED:     default_demand_factor × availableEligible / mean_k(p)
D_k        = Ô_rem · p_k                       k = 1..K
shortfall_k = max(0, D_k − servableGroups[k])  k = 2..K   (chỉ báo từng k, không cộng dồn)
```

`mean_k(p) = Σ k·p_k`. Đây là mô hình dự báo đơn giản, cần đối chiếu bằng mô phỏng (benchmark Q4, Q7).

### 2.11. Quyết định cảnh báo (FEAT-FRG-010)

```
function alertDecision(history[zone] = [level_{n-m+1..n}], current, openAlert?):
    high_n = current.score ≥ T_high or current.fi ≥ T_fi
    if openAlert is none:
        return OPEN if high_n and all(history last N−1 are HIGH) and current.available ≥ minFree else NONE
    if current.score < T_high − margin and current.fi < T_fi − margin: return RESOLVE
    return KEEP
```

Biên trễ `margin` và yêu cầu N snapshot liên tiếp chống nhấp nháy quanh ngưỡng (EC-FRG-022).

### 2.12. So sánh trước/sau (FEAT-FRG-012)

Với mỗi chỉ số m trong `summary` (và mỗi khu vực khi cùng seat map version): `delta_m = m(target) − m(base)`. Không tính lại từ `segments` nên dùng được cả khi snapshot `PURGED`. Hai snapshot khác `seat_map_version_id` → chỉ so chỉ số tổng vì định danh khu vực có thể đổi.

## 3. Baseline vs cải tiến

| Bước | Baseline | Cải tiến (đề xuất) | Lý do |
|---|---|---|---|
| Segment | Với mỗi ghế, quét trái/phải tìm biên — O(Σ n_r²) | Run-length một lượt theo hàng — O(N) | Tuyến tính, cache-friendly với `Uint8Array` |
| Orphan | Kiểm tra từng ghế trống có 2 hàng xóm chiếm | Suy trực tiếp từ segment L ≤ m | Đồng nhất định nghĩa, xử lý m > 1 |
| Khả năng bán | Xấp xỉ tĩnh waste(L) (lý thuyết chung §3.2) | DP V(L) chung + hệ số cầu λ (bảng E, P_full tới L_max) | Phản ánh cầu có hạn |
| Mô hình cầu | λ = 1 | λ từ tốc độ bán / AIM (Phase 5) | Cụm khó bán hơn khi cầu yếu |
| Δ tác động | Tính lại toàn bộ snapshot trước/sau — O(N) | Cục bộ trên segment chứa C — O(L_g + |C|) | Hàm thuần cho mọi ứng viên, adapter đối chiếu tối đa K′ |
| Đối chiếu | — | Monte Carlo (lý thuyết chung §3.3) trên TWN, cùng seed | Kiểm chứng giả định "đặt sát mép" và λ |
| Chọn giữa phương án tương đương | Chỉ dùng criterion cơ bản (A và B hòa) | `tieBreakKey` từ điển (§2.8) | Phân biệt đúng ví dụ A/B của đặc tả |
| Phương án thay thế | Thử mọi cửa sổ k ghế trong section, tính lại toàn bộ chỉ số cho mỗi cửa sổ — O(N_section²) | Chỉ xét segment L ≥ k, cập nhật chỉ số cục bộ O(K) mỗi cửa sổ — O(N_section·K) | Đủ nhanh cho vòng tương tác khách (cần đo, TC-FRG-072) |
| Cảnh báo | Ngưỡng một lần | N snapshot liên tiếp + biên trễ | Chống nhấp nháy |

## 4. Pseudocode

```text
function computeSegments(row: Uint8Array state, adj: Uint8Array, kMin):
    segments = []; i = 0
    while i < row.length:
        if state[i] != E: i += 1; continue
        start = i
        while i + 1 < row.length and state[i+1] == E and adj[i] == 1: i += 1
        L = i - start + 1
        bl = boundaryKind(start - 1, adj[start-1]); br = boundaryKind(i + 1, adj[i])
        segments.push({start, L, bl, br, isOrphan: L < kMin and not structuralOrAccessible(start, i)})
        i += 1
    return segments

function sellabilityTable(p[1..K], lambda, Lmax):        // λ = 1 ⇒ V(L) của lý thuyết chung
    E[0] = 0; P[0] = 1
    for L in 1..Lmax:
        Z = sum(p[k] for k in 1..min(K, L))
        if Z == 0: E[L] = 0; P[L] = 0; continue
        E[L] = lambda * sum(p[k]/Z * (k + E[L-k]) for k in 1..min(K, L))
        P[L] = lambda * sum(p[k]/Z * P[L-k]        for k in 1..min(K, L))
        assert 0 <= E[L] <= L and 0 <= P[L] <= 1
    return E, P

function evaluateImpact(row, adj, C, kMin, E?, price?):
    assert 1 <= |C| <= K and all state[c] == E and distinct(C)
    g = segmentContaining(row, adj, C)              // quét trái/phải từ C
    Ll = C.first - g.start; Lr = g.end - C.last     // C liền nhau trong một hàng
    h(t) = t if 0 < t < kMin else 0
    # Chỉ run đủ điều kiện BR-FRG-005, gọi riêng cho từng run bị ảnh hưởng
    pieces = [Ll in 1..kMin-1] + [Lr in 1..kMin-1]
    res = {orphanPiecesCreated: pieces, criterion: 1 - pieces / 2, deltaOrphanSeats: h(Ll) + h(Lr) - h(g.L)}
    if E present:
        res.dU = (Ll - E[Ll]) + (Lr - E[Lr]) - (g.L - |C| - E[g.L - |C|])
        res.dELR = floor(avgPrice(g) * res.dU)
    return res
```

## 5. Độ phức tạp (tóm tắt)

| Hàm | Thời gian | Bộ nhớ |
|---|---|---|
| `computeSegments` toàn suất | O(N) | O(N) bit trạng thái + O(S) segment |
| `groupSizeDistribution` | O(n_orders) truy vấn tổng hợp + O(K) | O(K) |
| `sellabilityTable` | O(L_max · K) | O(L_max) |
| Forecast + ELR + heatmap | O(S) tra bảng + O(N) heatmap | O(N) |
| `evaluateImpact` | O(L_g + |C|) | O(L_g) |
| `servableGroups`, `zoneStats`, `rowSplitStats` | O(S·K) | O(Z + R) |
| `compareOptions` (m phương án) | O(m·(L_g + K)) | O(m) |
| `suggestAlternatives` | O(N_scope + W·K), W ≤ N_scope | O(W) |
| `alertDecision` mọi khu vực | O(Z·N_alert) | O(Z) |

N = số ghế có số, S = số segment, L_max = độ dài hàng lớn nhất, L_g = tổng độ dài segment bị ảnh hưởng, Z = số khu vực, R = số hàng, N_scope = số ghế trong phạm vi tìm thay thế, W = số cửa sổ ứng viên đã xét, N_alert = `alert_consecutive_snapshots`. Chi tiết: [complexity-analysis.md](complexity-analysis.md).

## 6. Trade-offs

| Lựa chọn | Được | Mất |
|---|---|---|
| Kề theo hàng (1D) thay vì đồ thị 2D giữa các hàng | Đơn giản, khớp hành vi "ngồi cùng hàng" | Không đo được cụm nhóm ngồi 2 hàng (SSA cho phép tách hàng); xử lý bằng cộng Δ từng hàng |
| Hệ số cầu λ đơn giản (một số cho cả suất) | Rẻ, λ = 1 trùng V(L) chung | Bỏ qua khác biệt cầu theo khu/tier; hiệu chỉnh bằng Monte Carlo/TWN |
| `held_as_taken = true` | Phản ánh thực tế đa số hold chuyển SOLD | Tạm phóng đại orphan lúc cao điểm (EC-FRG-005) |
| Snapshot định kỳ thay vì tăng dần | Không ảnh hưởng đường găng, dễ phục hồi | Trễ ≤ 1 chu kỳ |
| Δ⁺ chỉ xét 2 phần dư (tiêu chí cơ bản) | O(1), dễ giải thích | Không phân biệt phần dư dài 2 hay 20 khi k_min = 2 (đúng tình huống A/B của đặc tả); ΔU và `tieBreakKey` (§2.8) khắc phục |
| `servableGroups[k] = Σ⌊L/k⌋` (cận trên theo từng k) | O(S·K), dễ giải thích cho Organizer | Không mô hình hóa cầu hỗn hợp nhiều cỡ nhóm; phần đó do E(L) (§2.2) đảm nhiệm |
| Tìm phương án thay thế trong một section | Gợi ý gần, cùng hạng; chi phí tuyến tính theo số ghế section | Bỏ sót phương án tốt hơn ở section khác — có thể bật `alternative_scope = TIER` |

## 7. Edge cases thuật toán

L_max = 0 (không ghế trống) → bảng rỗng; p_k = 0 với mọi k ≤ L → E(L) = 0; λ = 0 → mọi risk = 1; hàng có gap/lối đi liền nhau → `adj = 0` liên tiếp, không tạo segment rỗng; ứng viên trùng/khác hàng xử lý theo từng hàng; số thực: dùng `float64`, tiền chỉ làm tròn ở bước cuối. Tất cả segment L = 1 → `servableGroups` = 0, `singleSeatRatio` = 1; các phương án so sánh khác số ghế → từ chối (`FRG_OPTIONS_INVALID`); phương án ở khác khu vực → `tieBreakKey` vẫn tính, chất lượng do SSA. Liên kết: EC-FRG-001, EC-FRG-002, EC-FRG-011, EC-FRG-018, EC-FRG-019, EC-FRG-020, EC-FRG-022 ([edge-cases.md](edge-cases.md)).

## 8. Benchmark (tóm tắt)

Dataset D1–D5 (1.000 → 50.000 ghế, 4 mẫu lấp đầy), chỉ số latency p50/p95/p99, bộ nhớ, độ đúng so với brute force, hiệu chỉnh E(L) bằng Brier score/MAE so với Monte Carlo/TWN. Chi tiết và tiêu chí: [benchmark-plan.md](benchmark-plan.md). Chưa có kết quả.

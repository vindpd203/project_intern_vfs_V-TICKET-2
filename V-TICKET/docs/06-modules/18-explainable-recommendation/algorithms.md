# Algorithms — MOD-18 REC

> Lý thuyết chọn ghế, sinh ứng viên cửa sổ trượt, định nghĩa và chuẩn hóa 6 tiêu chí: [11-algorithms/seat-selection.md](../../11-algorithms/seat-selection.md) và MOD-06 SSA (chủ sở hữu hàm điểm). File này chỉ đặc tả phần REC bổ sung. Độ phức tạp: [complexity-analysis.md](complexity-analysis.md); đo đạc: [benchmark-plan.md](benchmark-plan.md). Chưa có số liệu đo.

## 1. Bài toán

Cho tồn kho hiện tại của một performance, số lượng q (1..6), ràng buộc cứng H và trọng số w của khách: (1) xếp hạng mọi phương án hợp lệ; (2) lấy K phương án tốt nhất, đa dạng; (3) phân rã điểm từng phương án thành đóng góp theo tiêu chí và sinh giải thích trung thực; (4) so sánh 2–4 phương án; (5) duy trì kết quả (2) đúng khi tồn kho thay đổi, với chi phí nhỏ hơn tính lại toàn bộ.

## 2. Mô hình toán

| Ký hiệu | Ý nghĩa |
|---|---|
| O | Tập phương án: mọi cửa sổ q ghế `AVAILABLE` liền kề trong một hàng (cửa sổ trượt của SSA); nếu `allowSplitRows`: cặp cửa sổ (a, q−a) ở 2 hàng kề cùng section |
| H(o) ∈ {0,1} | Thỏa ràng buộc cứng: tier, ngân sách, tiếp cận, liền nhau |
| c(o) ∈ [0,1]⁶ | Vector tiêu chí do SSA tính: distance, viewingAngle, adjacency, price, fragmentation, accessibility |
| w ∈ Δ⁶ | Trọng số chuẩn hóa: w_i ≥ 0, Σ w_i = 1 |
| S(o) = w · c(o) = Σ_i w_i c_i(o) | Điểm (tuyến tính, cộng tính) |
| contribution_i(o) = w_i c_i(o) | Phân rã: Σ_i contribution_i(o) = S(o) chính xác (BR-REC-007) |

Bài toán Top-K: tìm dãy o_1..o_K ⊆ {o ∈ O : H(o) = 1} sắp theo S giảm dần (tie-break tất định), sao cho thỏa ràng buộc đa dạng D: ≤ r phương án/hàng (r = 2) và |o_a ∩ o_b| ≤ q/2.

Vì S tuyến tính và cộng tính, phân rã là **chính xác** (không cần xấp xỉ như SHAP/LIME) — đây là lý do REC giữ mô hình tuyến tính của SSA.

## 3. Baseline vs cải tiến

| Bước | Baseline | Cải tiến (đề xuất) |
|---|---|---|
| Chấm điểm | Gọi SSA chấm từng phương án cho mỗi request | Cache phần tĩnh theo version và tiêu điểm. Tính lại giá, tiếp cận, phân mảnh và lọc cứng theo request và snapshot; mỗi request chỉ tính tích vô hướng 6 phần tử |
| Top-K | Sort toàn bộ O(M log M) | Min-heap kích thước K' = 3K: O(M log K') |
| Cắt tỉa | Không | Cận trên theo section: UB(sec) = Σ_i w_i · max_{o∈sec} c_i(o); duyệt section theo UB giảm dần, dừng khi UB(sec) ≤ điểm nhỏ nhất trong heap đã đầy |
| Đa dạng | Không | Greedy trên K' ứng viên theo thứ tự điểm, bỏ phương án vi phạm D; thiếu thì lấy tiếp từ phần còn lại |
| Thay đổi tồn kho | Tính lại toàn bộ cho mọi phiên | Chỉ mục seat → option và seat → phiên; cập nhật cục bộ + dự trữ K' |
| Làm tròn hiển thị | Làm tròn từng tiêu chí | Largest remainder để tổng khớp |

## 4. Pseudocode

```text
function normalizeWeights(raw[6]):
    assert all 0 <= raw[i] <= 1 and sum(raw) > 0
    w = raw / sum(raw)
    w3 = floor(w * 1000) / 1000
    w3[argmax(w) (tie -> lowest index)] += 1 - sum(w3)     // Σ = 1 sau làm tròn
    return w3

function topK(cache, H, w, K, deadline):
    heap = MinHeap(capacity = 3K, key = (score, tieBreakKey))
    for sec in cache.sections sorted by UB(sec, w) desc:
        if heap.full and UB(sec, w) <= heap.min.score: break
        for o in sec.options:
            if not H(o): continue
            s = dot(w, cache.c[o])
            heap.pushOrReplace(o, s)
        if now() > deadline: return {options: ssa.greedy(...), degraded: true}
    return {options: diversify(heap.sortedDesc(), K), degraded: false}

function diversify(cands, K):
    out = []; perRow = {}
    for o in cands:
        if perRow[o.row] >= 2 or overlapsMoreThanHalf(o, out): continue
        out.push(o); perRow[o.row] += 1
        if out.length == K: return out
    fill out from cands not yet in out by score until K    // nới D khi thiếu (BR-REC-011)
    return out

function decompose(o, w):
    contrib = [w[i] * c[o][i] for i in 0..5]
    S = sum(contrib); assert abs(S - dot(w, c[o])) <= 1e-9
    total = round(100 * S)
    raw = [100 * x for x in contrib]
    pts = floor(raw); give (total - sum(pts)) points to largest fractional parts (tie -> criterion order)
    return {S, contrib, pts, total}

function explain(o, top, w):
    d = decompose(o, w)
    strengths = top 2 criteria by contrib where contrib > 0
    tradeOff  = criterion with min c[o][i] among w[i] >= 0.1
    text = template_vi(strengths, tradeOff, d.pts, priceDelta(o, cheapestOption), compareTo(top))
    assert numbers(text) ⊆ numbers(d) ∪ {priceDelta}; assert no forbidden fields
    return text

function onSeatEvents(batch):                        // sau debounce 500 ms
    for (seat, newStatus) in batch:
        affectedOptions = cache.seatIndex[seat]
        if newStatus != AVAILABLE: mark affectedOptions invalid
        else: revalidate windows covering seat (<= q per row)
        recompute c_fragmentation for options in the changed segment(s)   // qua SSA/FRG
    for session in sessions touching affectedOptions ∪ sessions with kthScore < maxNewScore:
        remove invalid from topK; refill from reserve; if reserve < K: full recompute(session)
        insert new/revalidated options with score > kthScore
        if changed: resultVersion += 1; push diff
```

## 5. So sánh phương án (FEAT-REC-007)

Ma trận c_i(o_j) và đóng góp; với mỗi cặp (o_a, o_b): Δ_i = contribution_i(o_a) − contribution_i(o_b); tóm tắt nêu tiêu chí có |Δ_i| lớn nhất mỗi chiều (dương/âm). Chi phí O(6 × số phương án²) với ≤ 4 phương án.

## 6. Trade-offs

| Lựa chọn | Được | Mất |
|---|---|---|
| Mô hình tuyến tính của SSA | Giải thích chính xác, rẻ | Không biểu diễn tương tác tiêu chí (ví dụ "gần nhưng lệch góc") — SSA có thể thêm tiêu chí tổng hợp, vẫn tuyến tính |
| Heap 3K làm dự trữ | Ít lần tính lại toàn bộ khi ghế mất | Bộ nhớ/phiên tăng 3 lần so với K |
| Cắt tỉa theo cận trên section | Bỏ qua phần lớn sơ đồ khi trọng số ưu tiên vị trí | Hiệu quả thấp khi trọng số price/fragmentation trội (UB lỏng) |
| Đa dạng greedy | Đơn giản, tất định | Không tối ưu toàn cục (MMR/DPP tốt hơn nhưng khó giải thích) |
| Template thay vì LLM | Trung thực, kiểm chứng được | Văn phong kém tự nhiên |
| Debounce 500 ms | Chịu bão sự kiện | Khách có thể thấy phương án đã mất tới ~1 s (BKG vẫn chặn bán trùng) |

## 7. Edge cases thuật toán

M = 0 → rỗng + relaxHints; K > M → trả M; mọi w_i trên tiêu chí bằng nhau giữa các phương án → tie-break quyết định; khi cổng FRG lỗi, dùng c_fragmentation và orphanDelta do SSA tính cục bộ cùng phiên bản, giữ nguyên trọng số và khóa hòa; dữ liệu `float32` trong cache, phép phân rã dùng `float64`. Liên kết: EC-REC-001, EC-REC-008, EC-REC-013, EC-REC-015 ([edge-cases.md](edge-cases.md)).

## 8. Benchmark (tóm tắt)

Dataset R1–R5 (1.000 → 50.000 ghế; lấp 0–99%), so sánh sort đầy đủ vs heap vs heap + cắt tỉa; độ đúng tăng dần = toàn bộ; độ trễ cập nhật dưới bão sự kiện. Chi tiết: [benchmark-plan.md](benchmark-plan.md).

## 9. Bổ sung theo đặc tả v2 (§18.1–18.3)

### 9.1. Giải thích theo tiêu chí bằng đại lượng thực (FEAT-REC-006)

Với phương án o, SSA trả `metrics(o)` cùng `scoringVersion`: d(o) = `distanceMeters` (trung bình khoảng cách ghế → tiêu điểm sân khấu), θ(o) = độ lệch góc trung bình (độ), b(o) = số ghế che khuất, `orphanDelta(o)`, `isSplit(o)`. REC không tính lại các đại lượng này (BR-REC-006).

```text
function explainCriteria(o, w, budget):
    d = decompose(o, w)                                   // §4, điểm thành phần
    lines = []
    lines += adjacencyLine(o.isSplit, q)                  // "Ngồi liền nhau đủ 4 người" | "Chia 2 hàng kề: 2 + 2"
    lines += priceLine(o.totalPriceVnd)                   // "Tổng giá 4.600.000đ"
    if budget: lines += budgetLine(budget - o.totalPriceVnd)   // "Thấp hơn ngân sách 400.000đ" (BR-REC-026)
    lines += metricOrNA("distance", round(o.distanceMeters))   // "Khoảng cách tới sân khấu 18m"
    lines += metricOrNA("viewingAngle", round(o.viewAngleDeg)) // "Góc nhìn lệch 8°"
    if o.obstructedSeatCount > 0: lines += warning(o.obstructedSeatCount)
    lines += orphanLine(o.orphanDelta)                    // 0 -> "Không tạo thêm ghế đơn lẻ"
    assert numbers(lines) ⊆ numbers(d) ∪ numbers(metrics(o)) ∪ {budget - total}
    return lines

function pickAlternativeNote(o, pool, w, budget):        // BR-REC-027
    crit = argmax over {distance, viewingAngle} of w[i]
    cands = [x in pool where H_without_budget(x) and over(x, budget) <= STEP
             and better(x, o, crit)]
    if cands empty: return null
    x = argmin over cands of (x.totalPriceVnd - o.totalPriceVnd), tie -> higher score, then tieBreakKey
    return {x, deltaMetric(x, o, crit), deltaPrice, overBudget(x, budget)}
```

Ví dụ minh họa của đặc tả (số liệu minh họa, không phải đo): o = B12–B15, d = 18 m, θ = 8°, orphanDelta = 0, tổng 4.600.000đ, ngân sách 5.000.000đ → "Thấp hơn ngân sách 400.000đ"; x = A12–A15, d = 13 m, tổng 5.200.000đ → "gần sân khấu hơn 5m nhưng có giá cao hơn 600.000đ (vượt ngân sách 200.000đ)".

### 9.2. Phễu lý do không tìm được ghế (FEAT-REC-009)

```text
function explainNoResult(cache, req):
    stages = [AVAILABLE_IN_OPEN_TIER, CONTIGUOUS_OR_TWO_ROWS, ACCESSIBILITY, BUDGET]   // thứ tự cố định BR-REC-028
    S = all windows of size q (and split pairs if allowed) from cache
    for st in stages:
        S' = filter(S, st)
        if S' empty: return reason(st, facts(S, st))    // facts: largestBlockSize, cheapestValidTotalVnd, overBudgetVnd
        S = S'
    return null                                          // không xảy ra khi Top-K rỗng
```

Bước 1 rỗng → `NO_AVAILABLE_SEATS` (tier đang mở nhưng không ghế `AVAILABLE`) hoặc `TIER_UNAVAILABLE` (tier không mở trong sales phase). `facts` chỉ dùng số liệu tồn kho tổng hợp, không phân biệt `HELD`/`SOLD`.

### 9.3. Tính lại theo ưu tiên mới (FEAT-REC-010)

Vì cache giữ c(o) cho mọi ứng viên, tính lại chỉ là `topK(cache, H, w', K)` (§4) + `diversify` trên cùng tồn kho sau khi áp delta chờ; phương án ghim được chấm S' = w'·c(o) và xếp hạng bằng tìm kiếm nhị phân trên danh sách đã sắp nếu nằm ngoài heap. Kết quả trùng một lần tính mới với w' (BR-REC-029) — oracle trong test.

### 9.4. What-if (FEAT-REC-011)

```text
function whatIf(session, scenario, params):
    base = session.top[1]                                  // có thể null khi phiên rỗng
    switch scenario:
      INCREASE_BUDGET:
        for n in 1..params.budgetSteps:
            H_n = session.H with budget + n * STEP
            best = topK(cache, H_n, w, 1)
            emit(best, label "+n*STEP", better = best.points > base.points)
      ACCEPT_FARTHER:
        for band in params.distanceBandsM:                 // dải (d_base, d_base + band]
            cands = valid options with d(o) in band
            cheapest = argmin price(cands)
            if price(base) - price(cheapest) > 0: emit(cheapest, saving)
      SPLIT_TWO_GROUPS:
        (a, b) = params.groupSizes or (ceil(q/2), floor(q/2))
        pairs = {(x, y): x window size a, y window size b, disjoint, sameSection if required}
        score(x, y) = SSA.scoreBlock(x ∪ y)                // cùng hàm điểm, isSplit = true
        emit(topK(pairs, 3), gapMeters(x, y))
      OTHER_PERFORMANCE:
        for p in otherOnSale(event)[:MAX] within deadline:
            best = topK(cacheOf(p), H, w, 1)
            emit(summary(best), no seatIds)                // BR-REC-032
    return results with explanation templates (§9.1)
```

Kịch bản `SPLIT_TWO_GROUPS` sinh cặp cửa sổ: để giới hạn số cặp, chỉ ghép cửa sổ y trong ≤ `L` hàng kề x (mặc định cùng section) và giữ min-heap Top-3 theo điểm; tách khác section chỉ khi `sameSectionOnly=false`.

### 9.5. Edge cases bổ sung

Phiên rỗng → What-if so với "không có phương án" (mọi kết quả `better = true` nếu có phương án); `distanceMeters` không áp dụng (sân khấu 360°) → `ACCEPT_FARTHER` trả `note` "Không áp dụng"; q = 1 → `SPLIT_TWO_GROUPS` không hợp lệ (422). Liên kết: EC-REC-018..025.

## Tích hợp SSA

Dùng [SSA §3, §5.5 và §7](../06-smart-seat-allocation/algorithms.md) cùng scoringVersion cho vector và phá hòa trước khi áp giới hạn đa dạng riêng REC. Giữ nguyên điểm và thứ tự đã trả khi giải thích phương án SSA, không chấm lại log v2 bằng đề xuất v3. Nếu ghi lịch sử allocation, gọi AllocationHistoryPort nguồn REC, không ghi trực tiếp.

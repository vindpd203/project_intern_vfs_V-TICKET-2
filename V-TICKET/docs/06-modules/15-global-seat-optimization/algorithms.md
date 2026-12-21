# Algorithms — MOD-15 GSO

> Lý thuyết dùng chung (set packing, đa mục tiêu, so sánh thuật toán): [global-optimization.md](../../11-algorithms/global-optimization.md).
> Hàm chấm điểm một khối S(b) và thuật toán sinh ứng viên (sliding window + prefix sum): [MOD-06 algorithms.md](../06-smart-seat-allocation/algorithms.md) §"Hàm chấm điểm" (BR-SSA-008).
> Ghế lẻ: [seat-fragmentation.md](../../11-algorithms/seat-fragmentation.md). Công bằng: [fairness.md](../../11-algorithms/fairness.md).
> Trạng thái: **thiết kế đề xuất**, chưa cài đặt, chưa có số đo. PoC kiểm chứng: PoC-05 ([benchmark-plan.md](benchmark-plan.md)).
> Đặc tả v2 (M15) yêu cầu nghiên cứu: Dynamic Programming, Bipartite Matching, Min-Cost Max-Flow, Integer Programming, Constraint Programming, Multi-objective Optimization, Heuristic Optimization — ánh xạ tại §12. Ví dụ "hàng A/B, nhóm 4/6" của đặc tả được giải chi tiết tại §11.

## 1. Problem statement

Cho một suất diễn với tập ghế còn trống tại thời điểm đóng batch và **G nhóm** khách (mỗi nhóm k_g ∈ [1, 6] vé, hạng vé, ngân sách, nhu cầu tiếp cận, cho phép tách hay không, thứ tự ưu tiên), chọn cho mỗi nhóm **tối đa một khối ghế** sao cho:

- không ghế nào được dùng hai lần, mọi ràng buộc cứng của từng nhóm được thỏa;
- tổng hợp các mục tiêu: **lấp đầy**, **độ hài lòng nhóm**, **ít ghế lẻ**, **ít tách nhóm**, **công bằng**, **doanh thu** là tốt nhất;
- kết quả có trong thời gian chặn trên `T` (mặc định 5 giây) và tái lập được với cùng seed.

Khác MOD-06 (một nhóm, O(N) chính xác), bài toán nhiều nhóm là **weighted set packing** — NP-hard — nên dùng heuristic có cận chất lượng (ILP làm tham chiếu).

## 2. Mô hình toán

### 2.1. Ký hiệu

| Ký hiệu | Ý nghĩa |
|---|---|
| A | Tập ghế AVAILABLE trong snapshot (thuộc `tier_ids` của batch), N = \|A\|. Ghế ở 7 trạng thái còn lại không bao giờ thuộc A (BR-GSO-033) |
| 𝒢 | Tập nhóm, G = \|𝒢\|; `rank(g)` thứ tự ưu tiên (nhỏ = ưu tiên cao) |
| k_g, T_g, B_g, a_g | Số vé, tập hạng vé, ngân sách (∞ nếu không nhập), số ghế tiếp cận cần |
| C_g | Tập ứng viên của g (\|C_g\| ≤ M) từ `findCandidateBlocks`; mỗi b ∈ C_g là tập ghế đã thỏa ràng buộc cứng |
| S(g,b) | Điểm khối theo hàm dùng chung của MOD-06, ∈ [0,1] |
| best_g | max_{b∈C_g} S(g,b) |
| sat(g,b) | S(g,b) / best_g ∈ [0,1] |
| P(b) | Tổng giá khối (VND) |
| split(b) | 1 nếu khối tách, 0 nếu liền |
| x_{g,b} | Biến quyết định ∈ {0,1}: nhóm g nhận khối b |
| y_g | Σ_b x_{g,b} ∈ {0,1}: nhóm g được gán |

### 2.2. Ràng buộc

| Loại | Ràng buộc | Công thức / Ghi chú |
|---|---|---|
| Hard | Mỗi nhóm tối đa một khối | Σ_{b∈C_g} x_{g,b} ≤ 1 ∀g |
| Hard | Không trùng ghế (INV-001 mức lời giải) | Σ_{(g,b): s∈b} x_{g,b} ≤ 1 ∀s ∈ A |
| Hard | Số vé, hạng vé, ngân sách, tiếp cận, liền nhau/tách hợp lệ | Đảm bảo khi xây C_g (BR-GSO-007..010, 029) |
| Hard | Satisfaction floor | x_{g,b} = 0 nếu sat(g,b) < `min_group_satisfaction` (loại khỏi C_g) |
| Hard (cấu hình) | Công bằng | inversions ≤ `max_priority_inversions` (§2.4) |
| Hard (cấu hình) | Ghế lẻ tối đa mỗi nhóm | loại b nếu orphanDelta(b) > giới hạn |
| Soft | Vị trí trung tâm, góc nhìn, sở thích | Qua S(g,b) → f_sat |
| Soft | Lấp đầy, doanh thu, ghế lẻ, tách nhóm | Thành phần của F (§2.3) |

### 2.3. Hàm mục tiêu đa mục tiêu

Mọi thành phần chuẩn hóa về [0,1], càng lớn càng tốt:

| Thành phần | Công thức | Trọng số mặc định λ |
|---|---|---|
| f_occ (lấp đầy) | Σ_g k_g·y_g / N | 0.30 |
| f_sat (hài lòng) | (1/G)·Σ_g Σ_b sat(g,b)·x_{g,b} — nhóm không được gán đóng góp 0 | 0.25 |
| f_orph (ghế lẻ) | 1 − clamp(O_after − O_before, 0, D) / D với D=max(1,2·Σ_g y_g). Đề xuất dùng D làm mức bão hòa, vì khối tách hoặc k_min>2 có thể tạo hơn hai ghế lẻ | 0.15 |
| f_split (giữ nhóm) | 1 − Σ_g Σ_b split(b)·x_{g,b} / max(1, Σ_g y_g) | 0.10 |
| f_fair (công bằng) | 1 − inversions / max(1, G) | 0.10 |
| f_rev (doanh thu) | Σ_g Σ_b P(b)·x_{g,b} / Σ_g cap_g, với cap_g = min(B_g, k_g·maxPrice(T_g)) | 0.10 (trần 0.5 — BR-GSO-036) |
| f_bal (cân bằng khu) | clamp(1 − 2·Σ_z w_z·\|occ_z − target_z\|, 0, 1), w_z = cap_z/Σcap (FEAT-GSO-016, BR-GSO-034) | 0.00 (tắt mặc định) |

**Weighted sum:** F = Σ_i λ_i·f_i, λ_i ≥ 0, Σλ_i = 1 (BR-GSO-011).
**Lexicographic** (tùy chọn): so sánh bộ (−inversions, f_occ, f_sat, f_orph, f_split, f_rev) theo thứ tự — phù hợp batch LOTTERY khi công bằng là tuyệt đối.

O_before/O_after: số ghế lẻ trong A trước/sau khi gán, đếm bằng `detectOrphans` của MOD-17 (cùng ngưỡng `fragmentation.k_min`, FEAT-FRG-002) trên toàn hàng bị ảnh hưởng. Các chỗ khác trong file ghi `countOrphans` là cùng hàm này (tên bản trước, nay ủy quyền cho MOD-17).

### 2.4. Công bằng

- **Priority inversion** (i, j): rank(i) < rank(j), y_i = 0, y_j = 1, và ∃ b ∈ C_i sao cho mọi ghế của b xung đột chỉ với ghế của j (b ∩ ghế đã gán ⊆ seats(j)).
- **Min group satisfaction:** min_{g: y_g=1} sat(g, b_g) — báo cáo; ràng buộc floor ở §2.2.
- **Group satisfaction rate:** \|{g : y_g = 1 ∧ sat(g,b_g) ≥ θ}\| / G, θ = `gso.satisfaction_threshold` (0.8).

## 3. Sinh ứng viên (dùng thư viện MOD-06)

| Bước | Mô tả |
|---|---|
| 1 | Với mỗi k ∈ {1..6} có trong batch, dùng sliding window + prefix sum của MOD-06 để liệt kê cửa sổ k ghế liền khả thi trên từng hàng (không xuyên lối đi), kèm tổng giá, số ghế accessible (prefix sum) — **dùng chung cho mọi nhóm cùng k** |
| 2 | Với mỗi nhóm: lọc theo T_g, B_g, a_g; chấm S(g,b) bằng `scoreBlock` với sở thích của nhóm; giữ top-M bằng heap |
| 3 | Nếu `allowSplit` và có < M khối liền: ghép hai cửa sổ (k₁ + k₂ = k_g) ở hai hàng liền kề cùng section, lệch cột ≤ 2 (BR-GSO-009) |
| 4 | Loại khối vi phạm floor/giới hạn ghế lẻ; tính trước `orphanDelta(b)` so với snapshot |
| 5 | Xây chỉ mục ngược seat → [(g, b)] phục vụ kiểm tra xung đột và công bằng |

Nhóm có cùng chữ ký (k, T, B, a, allowSplit, preferences) dùng chung C_g (cache theo chữ ký).

## 4. Baseline — Greedy tuần tự theo ưu tiên

Tương đương "ai đến trước chọn khối tốt nhất còn lại" (mô phỏng bán tuần tự FCFS).

```text
function greedy(groups, C, snapshot, policy):
    owner = array[N] filled with NONE                # chủ sở hữu ghế trong lời giải
    for g in groups sorted by rank ascending:
        chosen = NONE
        for b in C[g] (S desc, tie: min seat id):
            if all(owner[s] == NONE for s in b):
                chosen = b; break
        if chosen == NONE and C[g] not empty:
            residual = snapshot minus {s : owner[s] != NONE}
            Cr = findCandidateBlocks(residual, g, policy, M)   # sinh lại trên phần còn lại
            chosen = first b in Cr with sat(g, b) >= policy.minGroupSatisfaction
        if chosen != NONE:
            for s in chosen: owner[s] = g
            assign(g, chosen)
        else:
            unassign(g, reason = C[g] empty ? NO_FEASIBLE_BLOCK : CONFLICT_IN_BATCH)
    return solution
```

**Tính chất:** greedy theo rank có **0 priority inversion** — khi nhóm i không được gán, mọi ứng viên của i đã bị chặn bởi nhóm có rank nhỏ hơn (được xử lý trước), nên không nhóm j nào rank lớn hơn là nguyên nhân chặn. Greedy luôn trả lời giải khả thi → là **fallback** (BR-GSO-017).

**Nhược điểm:** nhóm đầu chiếm khối tốt nhất bất kể để lại ghế lẻ hay cắt đôi đoạn ghế dài mà nhóm lớn phía sau cần → tách nhóm/`UNASSIGNED` muộn, ghế lẻ tăng.

## 5. Cải tiến — Local search (hill climbing có giới hạn thời gian)

Khởi tạo từ lời giải greedy; chỉ chấp nhận move **cải thiện F** (Δ > ε, ε = 1e-9) và vẫn thỏa mọi ràng buộc cứng ⇒ F(LS) ≥ F(greedy) (AC-GSO-010).

| Move | Mô tả | Tác dụng chính |
|---|---|---|
| RELOCATE(g, b′) | Nhóm đã gán g chuyển sang b′ ∈ C_g còn trống | Giảm ghế lẻ, tăng sat |
| INSERT(g, b′) | Nhóm chưa gán g nhận b′ ∈ C_g còn trống | Tăng lấp đầy |
| EJECT(g, b′, h, b″) | g chưa gán nhận b′ đang bị h chiếm (chỉ h); h chuyển sang b″ ∈ C_h còn trống | Giải phóng đoạn dài cho nhóm lớn |
| SWAP(g, h) | g và h đổi khối khi tương thích (k, hạng vé, ngân sách, tiếp cận) | Tăng sat tổng, giữ lấp đầy |

Không có move bỏ gán nhóm (DROP) — giữ lấp đầy không giảm và tránh hy sinh nhóm đã được gán.

```text
function localSearch(sol, C, index, deadline, iterLimit, rng, policy):
    best = copy(sol); Fbest = F(sol); it = 0
    while it < iterLimit:
        if it % 256 == 0 and now() >= deadline: break
        mv = sampleMove(sol, C, index, rng)          # chọn loại move theo tỉ lệ cố định, ứng viên theo rng
        if mv == NONE: it++; continue
        d = deltaF(sol, mv)                           # tăng dần: chỉ hàng ghế bị ảnh hưởng
        if d > EPS and feasible(sol, mv) and fairnessOk(sol, mv, policy):
            apply(sol, mv)
            if F(sol) > Fbest: best = copy(sol); Fbest = F(sol)
        it++
    return best, it                                    # it lưu vào allocation_batch_runs.iterations
```

- `deltaF`: Δf_occ, Δf_sat, Δf_split, Δf_rev tính O(1) từ giá trị đã chuẩn bị; Δf_orph tính lại `countOrphans` chỉ trên (tối đa 4) hàng bị ảnh hưởng — O(R).
- `fairnessOk`: khi move giải phóng ghế, tra chỉ mục ngược seat → (g, b) để tìm nhóm chưa gán có rank nhỏ hơn mà ứng viên giờ chỉ bị chặn bởi nhóm rank lớn hơn; nếu số inversion vượt giới hạn → từ chối.
- PRNG có seed (ví dụ mulberry32/xoshiro128**), thứ tự duyệt xác định ⇒ tất định với cùng `iterLimit` (BR-GSO-025).

**Phương án không chọn cho Phase 3:** simulated annealing / tabu (có thể thoát cực trị cục bộ nhưng phá tính chất F(LS) ≥ F(greedy) theo từng bước nếu không giữ `best`, khó giải thích hơn) — ứng viên sau khi có số đo PoC-05.

## 6. Tham chiếu — ILP / CP-SAT (Python + OR-Tools)

Dùng **offline** (dry-run, PoC-05) làm cận trên/lời giải tối ưu trên cùng tập ứng viên C_g.

```text
maximize   Σ_g Σ_b c_{g,b}·x_{g,b}  −  μ·Σ_s o_s
subject to Σ_b x_{g,b} ≤ 1                                   ∀g
           Σ_{(g,b): s∈b} x_{g,b} ≤ 1                        ∀s ∈ A
           u_s = 1 − Σ_{(g,b): s∈b} x_{g,b}                  ∀s ∈ A    (ghế còn trống)
           o_s ≥ u_s − u_left(s) − u_right(s)                ∀s ∈ A    (u = 0 cho lối đi, biên, ghế không AVAILABLE)
           y_i ≥ x_{j,b′}   ∀ rank(i) < rank(j), ∀ b′ ∈ C_j giao với một b ∈ C_i   (biến thể công bằng chặt, tùy chọn)
           x, o ∈ {0,1}
with       c_{g,b} = λ_occ·k_g/N + λ_sat·sat(g,b)/G + λ_rev·P(b)/Σcap − λ_split·split(b)/Ĝ
           μ = λ_orph / (2·Ĝ),  Ĝ = G (mẫu số cố định để tuyến tính hóa)
```

| Ghi chú | Nội dung |
|---|---|
| Tuyến tính hóa | Mẫu số Σy_g của f_orph, f_split thay bằng hằng Ĝ = G; chỉ số báo cáo luôn tính lại chính xác sau khi giải |
| Công bằng chặt | Ràng buộc trên mạnh hơn định nghĩa inversion (đảm bảo 0 inversion) nhưng có thể O(G²·M) ràng buộc — chỉ dùng với dataset vừa |
| Số nguyên | CP-SAT cần hệ số nguyên: nhân 10⁶ và làm tròn |
| Tái lập | `num_workers = 1` + seed cố định khi so sánh (đánh đổi tốc độ) |
| Gap | Chỉ so cận và nghiệm **cùng mục tiêu tuyến tính** theo quy tắc dưới đây. Không trừ F báo cáo khỏi cận solver. |
| Phạm vi | Tối ưu **trên C_g giới hạn M**; để ước lượng mất mát do giới hạn M, chạy thêm với M lớn (100+) trên dataset nhỏ |

**Quy ước gap cho dry-run.** Ghi cùng snapshot, tập C_g và M, ràng buộc (kể cả fairness), objectiveVersion, scale 10⁶ và hệ số nguyên đã làm tròn. Tính L của nghiệm heuristic bằng đúng các hệ số này và biến orphan của mô hình. UB là cận trên hợp lệ cùng đơn vị cho bài toán tối đa hóa đó, kể cả khi timeout. Chỉ với UB>0 và nghiệm khả thi trong cùng miền mới trả gapToIlpBound=(UB−L)/UB. Khi UB≤0 trả chênh lệch tuyệt đối UB−L và gapToIlpBound=null. Không có cận, sai miền hoặc nghiệm ngoài C_g thì trả null kèm lý do. UB<L là lỗi đối chiếu, không ép về 0. Luôn báo F riêng, không suy tối ưu F hoặc tối ưu ngoài C_g. Mô hình o_s ở trên áp dụng k_min=2 trên run đã loại ngoại lệ FRG. Nếu k_min khác, chỉ báo F cho đến khi có mô hình tương thích.

Ví dụ tính tay với một nhóm hai vé, hai ghế vừa đủ, đồng giá dương, B bằng tổng giá. Gán cả hai đạt F=1 nhưng L=0,30+0,25+0,10=0,65. Khi chứng minh tối ưu, UB=L=650000 theo thang nguyên, gap=0.

## 7. Timeout và fallback

| Pha | Ngân sách thời gian (mặc định T = 5.000 ms) | Hành vi khi hết giờ |
|---|---|---|
| Sinh ứng viên | Không giới hạn riêng; kiểm tra deadline giữa các nhóm | Hết giờ trước khi xong → nhóm còn lại xử lý ở greedy bằng sinh lại residual |
| Greedy | Bắt buộc chạy hết (luôn có lời giải) | — |
| Local search | Phần còn lại đến deadline | Trả `best` (incumbent) |
| Validator + ghi kết quả | Biên 1.000 ms ngoài T | Nếu validator fail run LS → dùng greedy |

Thứ tự fallback: incumbent hợp lệ → greedy → `FAILED` (BR-GSO-017). Operator có thể ép greedy (API-GSO-015).

## 8. Chỉ số (định nghĩa dùng cho mọi báo cáo)

| Chỉ số | Định nghĩa |
|---|---|
| Allocation latency | `solved_at − closed_at` (ms); báo cáo p50/p95/max; tách riêng `candidateMs`, `greedyMs`, `localSearchMs`, `validateMs` |
| Occupancy rate | Σ ghế được gán / N (batch). Sau commit: ghế `HELD` từ batch / N |
| Orphan seat rate | Số ghế lẻ trong A sau gán / số ghế còn trống sau gán |
| Group satisfaction rate | §2.4 (θ = 0.8) |
| Split rate | Số nhóm gán khối tách / số nhóm được gán |
| Priority inversions | §2.4 |
| Revenue | `revenuePotentialVnd` = Σ P(b_g) khi SOLVED; `revenueRealizedVnd` = Σ giá đơn của item `CONVERTED` |
| Customers served | `customersServed` = Σ_g k_g·y_g; `groupsServed` = Σ_g y_g (đặc tả v2, 15.F5) |
| Groups seated together | `groupsSeatedTogether` = Σ_g y_g·(1 − split(b_g)); `togetherRate` = groupsSeatedTogether / G (15.F6) |
| Zone balance | `balanceScore` = f_bal; `zoneOccupancy[z]` trước/sau (15.F8) |
| Uplift | Chỉ số run được chọn − chỉ số run `GREEDY` trên cùng snapshot (FEAT-GSO-019) |
| Optimality gap | §6 (chỉ dry-run) |

## 9. Trade-offs

| Lựa chọn | Được | Mất |
|---|---|---|
| Giới hạn M ứng viên/nhóm | Thời gian dự đoán được, bộ nhớ O(G·M·k) | Có thể bỏ sót khối tốt cho tổ hợp → đo bằng M lớn ở dry-run |
| Batch theo cửa sổ 60 s | Tối ưu được nhiều nhóm cùng lúc | Khách chờ thêm tối đa cửa sổ + T |
| Hill climbing chỉ nhận move cải thiện | Đơn giản, tất định, F ≥ greedy | Kẹt cực trị cục bộ |
| ILP chỉ offline | Không phụ thuộc runner Python khi bán thật | Live không có lời giải tối ưu chứng minh được |
| Weighted sum | Một con số để so sánh, dễ chỉnh | Trọng số khó giải thích; dùng LEXICOGRAPHIC khi cần ưu tiên tuyệt đối |
| Không DROP move | Không hy sinh nhóm đã gán | Bỏ qua lời giải đổi 1 nhóm lớn lấy 2 nhóm nhỏ |
| Commit theo snapshot + repair | Không khóa ghế trong lúc giải (không chặn bán thủ công) | Xung đột khi commit → repair, có thể giảm chất lượng |

## 10. Edge cases thuật toán

| Trường hợp | Xử lý | Tham chiếu |
|---|---|---|
| G = 0 | Không chạy | EC-GSO-001 |
| G = 1 | Kết quả = top-1 của SSA | TC-GSO-022 |
| Mọi C_g rỗng | Tất cả UNASSIGNED | EC-GSO-002 |
| Điểm bằng nhau | Tie-break (S, rank, seat id) | EC-GSO-014 |
| best_g = 0 (mọi khối điểm 0) | sat(g,b) = 1 cho mọi b (tránh chia 0) | — |
| Hàng chỉ còn đoạn ngắn hơn k | Khối tách (nếu cho phép) hoặc UNASSIGNED | EC-GSO-012 |
| Ghế accessible khan hiếm | Chỉ nhóm cần tiếp cận dùng (BR-GSO-029) | EC-GSO-013 |

## 11. Ví dụ của đặc tả v2 — giải chi tiết

### 11.1. Dữ liệu

| Hàng | Ghế trống liên tiếp | Ghi chú |
|---|---|---|
| A | A1–A6 (6 ghế) | Gần sân khấu hơn |
| B | B1–B4 (4 ghế) | |

Nhóm: g1 = 4 vé (rank 1, gửi trước), g2 = 6 vé (rank 2). Cùng hạng vé, không ngân sách, `allowSplit = false`, `fragmentation.k_min = 2`, trọng số mặc định BR-GSO-011. N = 10.

Giả định minh họa (không phải số đo) về điểm S của MOD-06: S(g1, A2–A5) = 1,00; S(g1, A1–A4) = S(g1, A3–A6) = 0,95; S(g1, B1–B4) = 0,80; S(g2, A1–A6) = 0,90. Giá mọi ghế bằng nhau (p).

Ứng viên: C_g1 = {A1–A4, A2–A5, A3–A6, B1–B4}; C_g2 = {A1–A6} (hàng B không đủ 6 ghế).

### 11.2. Phân bổ lần lượt (run `GREEDY`, ≈ FCFS)

1. g1 (rank 1) chọn khối điểm cao nhất còn trống: A2–A5. Hàng A còn A1 và A6, mỗi ghế đứng một mình → 2 ghế lẻ.
2. g2 (rank 2): A1–A6 xung đột; sinh lại ứng viên trên phần còn lại (A1, A6, B1–B4) → không có 6 ghế liền → `UNASSIGNED`.

Kết quả: **phục vụ 4 khách**, 1 nhóm; ghế lẻ sau gán = 2 (A1, A6). Không có inversion (nhóm bị bỏ có rank thấp hơn nhóm chặn nó).

### 11.3. Tối ưu toàn cục (run `LOCAL_SEARCH`)

Từ lời giải greedy, move `EJECT(g2, A1–A6, g1, B1–B4)`: g2 nhận A1–A6 (chỉ bị g1 chiếm), g1 chuyển sang B1–B4 (đang trống). Move khả thi: không trùng ghế, sat(g1, B1–B4) = 0,80/1,00 = 0,80 ≥ floor 0,5, không inversion.

Kết quả: **phục vụ 10 khách**, 2 nhóm, cả hai ngồi liền, 0 ghế lẻ.

### 11.4. So sánh hàm mục tiêu

| Thành phần (λ) | Lần lượt | Toàn cục |
|---|---|---|
| f_occ (0,30) | 4/10 = 0,40 | 10/10 = 1,00 |
| f_sat (0,25) | (1,00 + 0)/2 = 0,50 | (0,80 + 1,00)/2 = 0,90 |
| f_orph (0,15) | 1 − 2/max(1, 2·1) = 0,00 | 1 − 0 = 1,00 |
| f_split (0,10) | 1,00 | 1,00 |
| f_fair (0,10) | 1,00 | 1,00 |
| f_rev (0,10) | 4p/10p = 0,40 | 10p/10p = 1,00 |
| f_bal (0,00) | — | — |
| **F** | 0,12 + 0,125 + 0 + 0,10 + 0,10 + 0,04 = **0,485** | 0,30 + 0,225 + 0,15 + 0,10 + 0,10 + 0,10 = **0,975** |
| customersServed | 4 | 10 |

ΔF = 0,49 > ε nên local search chấp nhận move; validator pass; run toàn cục được chọn. Đánh giá (FEAT-GSO-019) báo uplift +6 khách, +1 nhóm ngồi cạnh nhau, −2 ghế lẻ.

### 11.5. Nhận xét

- Kết quả lần lượt phụ thuộc thứ tự đến: nếu g2 đến trước thì greedy cũng phục vụ 10. Tối ưu theo lô loại bỏ sự phụ thuộc này khi cả hai yêu cầu cùng có trong batch — đúng điều kiện đặc tả nêu.
- Đánh đổi có kiểm soát: g1 nhận hàng B (sat 0,80) thay vì hàng A. Nếu Organizer đặt `min_group_satisfaction = 0,85`, khối B1–B4 bị loại khỏi C_g1 và lời giải toàn cục chỉ còn phục vụ 4 — floor bảo vệ nhóm đến trước.
- Ràng buộc 15.C: không bước nào động tới ghế ngoài A1–A6, B1–B4; nếu g1 đã **giữ hợp lệ** A2–A5 trước khi batch đóng (hold `CUSTOMER`), các ghế đó không thuộc A và không bị di chuyển — g2 khi đó `UNASSIGNED` (BR-GSO-033).
- `DP_SEGMENT_MATCHING` (§12.1–12.2), `LARGEST_FIRST_GREEDY` (§12.6), `ILP_CPSAT` (§6) và `CP_SAT_INTERVAL` (§12.4) đều cho 10 trên dữ liệu này (TC-GSO-062, 063).

## 12. Danh mục thuật toán nghiên cứu theo đặc tả v2

| # | Thuật toán (đặc tả) | Chiến lược GSO | Dùng ở | Runner | Mục |
|---|---|---|---|---|---|
| 15.A1 | Dynamic Programming | `DP_SEGMENT_MATCHING` (bước 1); DP lấp đoạn cho phân tích | Dry-run, FEAT-GSO-014/015 | TS | §12.1 |
| 15.A2 | Bipartite Matching | `DP_SEGMENT_MATCHING` (bước 2); bước gán khối của `MCMF_ZONE_BALANCE` | Dry-run | TS | §12.2 |
| 15.A3 | Min-Cost Max-Flow | `MCMF_ZONE_BALANCE`; bộ giải cho MOD-12 (WF22) | Dry-run, thư viện | TS | §12.3 |
| 15.A4 | Integer Programming | `ILP_CPSAT` | Dry-run, cận trên | PYTHON | §6 |
| 15.A5 | Constraint Programming | `CP_SAT_INTERVAL` | Dry-run (dataset nhỏ) | PYTHON | §12.4 |
| 15.A6 | Multi-objective Optimization | Weighted sum / lexicographic (§2.3, mọi chiến lược); `PARETO_EPSILON` | Live (weighted) / dry-run (Pareto) | TS / PYTHON | §12.5 |
| 15.A7 | Heuristic Optimization | `GREEDY`, `LOCAL_SEARCH`, `LARGEST_FIRST_GREEDY` | Live + dry-run | TS | §4, §5, §12.6 |

Mọi chiến lược nhận **cùng tập ghế A** (chỉ `AVAILABLE`, BR-GSO-033), cùng ràng buộc cứng và đi qua cùng validator (validations §6); chỉ số tính lại chính xác sau khi giải bằng cùng hàm `ObjectiveFunction`, nên so sánh giữa chiến lược là công bằng. Chiến lược live/offline: BR-GSO-039.

### 12.1. Dynamic Programming — lấp đoạn ghế

**Đơn vị:** đoạn (segment) = dãy ghế `AVAILABLE` liền nhau tối đa trong một hàng, không xuyên lối đi (`computeSegments` của MOD-17). Một khối k ghế liền luôn nằm trọn trong một đoạn.

**(a) DP một đoạn — `orphanFree[L]` và `blockCapacity`** (dùng trong FEAT-GSO-014/015):

```text
reach[0] = true
for L in 1..Lmax:
    reach[L] = OR over k in K (cỡ nhóm có nhu cầu, k ≤ L) of reach[L − k]
orphanFree(L) = reach[L] or exists r ≥ k_min with reach[L − r]   # phần dư đủ dài để không thành ghế lẻ
blockCapacity[k] = Σ_seg floor(L_seg / k)
```

Độ phức tạp O(Lmax·|K|), |K| ≤ 6.

**(b) DP nhiều đoạn — kế hoạch cắt khối (bước 1 của `DP_SEGMENT_MATCHING`):** gộp nhóm theo cỡ, n_k = số nhóm cỡ k. Duyệt các đoạn i = 1..m, trạng thái là vector nhu cầu còn lại (n_1..n_6):

```text
V(m+1, n) = 0
V(i, n)   = max over c = (c_1..c_6), c_k ≤ n_k, Σ k·c_k ≤ L_i of
              [ Σ_k k·c_k·W_occ  −  μ·orphan(L_i − Σ k·c_k) ]  +  V(i+1, n − c)
orphan(r) = 1 nếu 0 < r < k_min, ngược lại 0
```

Kết quả: mỗi đoạn được cắt thành các "slot" cỡ k. Slot đặt liền nhau bắt đầu từ đầu đoạn gần trung tâm hơn; phần dư dồn về đầu còn lại (một mảnh duy nhất). Không gian trạng thái Π(n_k + 1) — đa thức theo G với 6 cỡ cố định nhưng lớn: chỉ chạy khi Π(n_k + 1)·m ≤ 10⁷ (kiểm tra trước; vượt → run `SKIPPED_TOO_LARGE`). Áp dụng cho instance mà nhóm cùng hạng vé hoặc sơ đồ một hạng vé; nhiều hạng vé → chạy DP riêng cho từng hạng (đoạn thuộc một hạng). Nhóm `allowSplit` được xử lý như nhóm liền (DP không mô hình khối tách).

Trên ví dụ §11: đoạn [6, 4], n_4 = n_6 = 1 → V chọn đoạn 6 ← cỡ 6, đoạn 4 ← cỡ 4, phục vụ 10.

### 12.2. Bipartite Matching — gán nhóm vào slot

Sau §12.1 các slot **rời nhau**, nên bài toán gán trở thành ghép cặp hai phía cho từng cỡ k: đỉnh trái = nhóm cỡ k, đỉnh phải = slot cỡ k, cạnh (g, slot) tồn tại khi khối thỏa ràng buộc cứng của g (hạng vé, ngân sách, ghế tiếp cận), trọng số w = S(g, khối). Giải **maximum-weight bipartite matching** (Hungarian, O(n_k³); hoặc min-cost flow).

Công bằng: nếu số slot cỡ k < n_k, chỉ đưa vào ghép **các nhóm có rank tốt nhất** (đúng số slot), nên không phát sinh inversion trong cùng cỡ; inversion giữa các cỡ khác nhau vẫn do validator kiểm tra. Khi các khối ứng viên **chồng lấn** (trường hợp tổng quát), đồ thị xung đột không còn hai phía — đó là lý do phải có bước DP cắt slot trước, và vì vậy `DP_SEGMENT_MATCHING` là heuristic hai bước (tối ưu trên kế hoạch slot, không phải tối ưu toàn cục).

### 12.3. Min-Cost Max-Flow — cân bằng khu (`MCMF_ZONE_BALANCE`)

Dùng kế hoạch slot (§12.1, hoặc cắt tham lam khi DP quá lớn). Mạng:

```text
source s → nhóm g                       cap 1, cost 0
nhóm g → lớp (z, k_g)                   cap 1, cost −(W_occ·k_g + W_sat·S̄(g, z))    nếu g khả thi ở khu z
lớp (z, k) → khu z                      cap = số slot cỡ k ở khu z, cost 0
khu z → sink t  (nhiều cung song song)  cung j: cap = k_max·Δ_j, cost tăng dần theo mức lấp đầy vượt target_z (hàm lồi tuyến tính từng khúc)
```

- S̄(g, z) = điểm tốt nhất của g trong các slot ở khu z; W_occ lớn hơn mọi chênh lệch điểm để ưu tiên phục vụ nhiều khách trước.
- Chi phí lồi trên cung khu → sink làm dòng chảy ưu tiên khu đang thưa so với `target_z` (FEAT-GSO-016).
- Giải **min-cost flow** (successive shortest path với thế vị, hoặc cost scaling), dừng khi đường tăng có chi phí ≥ 0. Dung lượng nguyên ⇒ luồng tối ưu nguyên (ma trận liên thuộc unimodular hoàn toàn) ⇒ mỗi nhóm vào đúng một (z, k).
- Bước cuối: trong mỗi (z, k), gán nhóm vào slot cụ thể bằng §12.2.
- Giới hạn: dung lượng tính theo slot đã cắt nên mất phương án cắt khác; không mô hình ghế lẻ trực tiếp (đánh giá lại bằng `detectOrphans` sau khi giải). MOD-12 dùng cùng mạng cho tái phân bổ (WF22) với tập ghế do MOD-12 truyền vào.

### 12.4. Constraint Programming — mô hình khoảng (`CP_SAT_INTERVAL`)

Không cần sinh ứng viên trước (không giới hạn M) — dùng để đo mất mát do giới hạn M của các chiến lược khác.

```text
với mỗi nhóm g, mỗi hàng r khả thi (hạng vé, khu):
    p[g,r] ∈ {0,1}; start[g,r] ∈ vị trí bắt đầu hợp lệ trong các đoạn AVAILABLE của r
    interval[g,r] = OptionalInterval(start[g,r], k_g, p[g,r])
với mỗi hàng r:
    NoOverlap( {interval[g,r]} ∪ {khoảng cố định của ghế không AVAILABLE, lối đi} )
Σ_r p[g,r] ≤ 1                       ∀g
score[g,r] = Element(start[g,r], bảng S theo vị trí)   (bảng tính trước bằng hàm điểm MOD-06)
maximize   Σ (λ_occ·k_g/N + λ_sat·score[g,r]/(G·best_g)) · p[g,r]  − μ·Σ orphan_s
```

- Ghế không `AVAILABLE` là **khoảng cố định** trong `NoOverlap` ⇒ BR-GSO-033 được bảo đảm ngay trong mô hình.
- Ghế lẻ: biến bool cho mỗi ghế trống kẹp giữa hai biên (như §6); tốn biến nên chỉ chạy D1, EX-1.
- Phiên bản đầu không mô hình khối tách (nhóm `allowSplit` xử lý như liền) — ghi rõ trong báo cáo.
- Tái lập: `num_workers = 1`, seed cố định, time limit.

### 12.5. Multi-objective — tập Pareto (`PARETO_EPSILON`)

Vector mục tiêu: (customersServed ↑, groupsSeatedTogether ↑, orphanSeatsAfter ↓, balanceScore ↑, revenuePotential ↑). Phương pháp **ε-constraint** trên mô hình ILP §6:

```text
for (e_orph, e_bal) in lưới E1 × E2 (mặc định 5 × 5 mức):
    maximize customersServed
    subject to orphanSeatsAfter ≤ e_orph, balanceScore ≥ e_bal, (ràng buộc §2.2)
    rồi cố định customersServed tối ưu, maximize groupsSeatedTogether (lexicographic bước 2)
lọc bỏ điểm bị trội → paretoFront
```

- Kết quả là **tập lựa chọn** để Organizer/Analyst thấy đánh đổi; mỗi điểm có `strategyKey` riêng. Không áp dụng trực tiếp cho batch thật (BR-GSO-039); để dùng live, chọn hồ sơ trọng số gần nhất (FEAT-GSO-017).
- Weighted sum (§2.3) chỉ tìm được điểm trên bao lồi của mặt Pareto; ε-constraint tìm được cả điểm không lồi — lý do cần chiến lược này trong so sánh.

### 12.6. Heuristic — `LARGEST_FIRST_GREEDY`

Như §4 nhưng duyệt nhóm theo k giảm dần (hòa: rank tăng dần). Nhóm lớn — khó xếp nhất khi kho ghế phân mảnh — được chọn trước; trên ví dụ §11 cho 10 khách ngay không cần local search. Vì bỏ thứ tự ưu tiên, run có thể sinh inversion; validator (BR-GSO-014) loại run nếu vượt `max_priority_inversions` (mặc định 0). Có thể dùng làm điểm khởi tạo thứ hai cho local search (`LOCAL_SEARCH` chạy từ run tốt hơn trong hai greedy).

### 12.7. Tóm tắt chất lượng và tính chất

| Chiến lược | Tối ưu? | Bảo đảm | Hạn chế |
|---|---|---|---|
| GREEDY | Không | Khả thi, 0 inversion | Phụ thuộc thứ tự đến (§11) |
| LOCAL_SEARCH | Không | F ≥ greedy | Cực trị cục bộ |
| LARGEST_FIRST_GREEDY | Không | Khả thi | Có thể có inversion |
| DP_SEGMENT_MATCHING | Tối ưu trên kế hoạch slot (mức tổng hợp) | Slot rời nhau, không inversion trong cùng cỡ | Bùng nổ trạng thái; bỏ qua sở thích khi cắt slot |
| MCMF_ZONE_BALANCE | Tối ưu trên kế hoạch slot | Luồng nguyên, cân bằng khu theo chi phí lồi | Phụ thuộc slot; ghế lẻ đánh giá sau |
| ILP_CPSAT | Tối ưu trên C_g (giới hạn M) | Cận trên/gap | Thời gian hàm mũ xấu nhất |
| CP_SAT_INTERVAL | Tối ưu không giới hạn M (dataset nhỏ) | BR-GSO-033 trong mô hình | Chỉ dataset nhỏ; chưa mô hình khối tách |
| PARETO_EPSILON | Tập không bị trội (trên lưới ε) | Thấy đánh đổi | Số lần giải = kích thước lưới |

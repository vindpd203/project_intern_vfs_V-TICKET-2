# Seat Selection — Tìm k ghế liền nhau tốt nhất cho một nhóm

> Lý thuyết gốc cho **Smart Seat Allocation** (một nhóm tại một thời điểm). Module sử dụng:
> [MOD-06 Smart Seat Allocation](../06-modules/06-smart-seat-allocation/README.md) (gợi ý "chọn ghế tốt nhất"),
> [MOD-18 Explainable Recommendation](../06-modules/18-explainable-recommendation/README.md) (giải thích từ điểm thành phần),
> và là chương trình con của [global-optimization.md](global-optimization.md) (MOD-15) và [seat-reallocation.md](seat-reallocation.md) (MOD-12).
> Kiểm chứng tại **PoC-04 ghế liền nhau**. Trạng thái: **⬜ Not Started (Planned)**.

## 1. Problem Statement

Khách (thường đi nhóm, $k \le 6$ vé/đơn — mục tiêu chính sách mặc định `order.max_tickets`) chọn hạng vé, số lượng và ngân sách;
hệ thống phải trả về **Top-K block** $k$ ghế `AVAILABLE` liền nhau, xếp theo điểm đa tiêu chí, trong thời gian đủ nhỏ để chạy
đồng thời cho nhiều người khi mở bán. Kết quả là **gợi ý**: việc giữ ghế thực tế do MOD-04 thực hiện bằng cập nhật có điều kiện
(INV-001, [ADR-012](../18-decisions/ADR-012-seat-hold-concurrency-control.md)); nếu ghế đã bị người khác giữ, thử block kế tiếp trong Top-K.

## 2. Mô hình toán

### 2.1. Ký hiệu

Dùng [ký hiệu chung](algorithm-overview.md#3-ký-hiệu-dùng-chung). Với nhóm $g$: $k = k_g$, $T_g$, $B_g$, $a_g$, vector trọng số $w$.
Block ứng viên $b = (s_1,\dots,s_k)$ là $k$ ghế có $i$ liên tiếp trong **cùng một row segment**.
Điểm tham chiếu sân khấu $F$ (focal point) và pháp tuyến sân khấu $\vec n$ lấy từ phần tử sân khấu của `seat_map_version`.

### 2.2. Hàm mục tiêu

$$\max_{b \in \mathcal{C}_g} \; u(g,b) = \sum_{c \in \mathcal{K}} w_c \, f_c(b), \qquad \sum_c w_c = 1,\; w_c \ge 0,\; f_c(b) \in [0,1]$$

| Tiêu chí $c$ | Định nghĩa $f_c(b)$ | Tách được theo ghế? |
|---|---|---|
| Distance | $1 - \frac{1}{k}\sum_{s\in b} \lVert (x_s,y_s) - F\rVert / D_{\max}$, $D_{\max}$ = khoảng cách xa nhất trên sơ đồ | Có (trung bình) |
| Viewing angle | $\frac{1}{k}\sum_{s\in b}\max(0, \cos\theta_s)$, $\theta_s$ là góc giữa $F - (x_s,y_s)$ và $-\vec n$; ghế có thuộc tính tầm nhìn hạn chế `map_seats.view_restriction` (MOD-03 — thuộc tính, không phải trạng thái ghế) nhân hệ số $v_s$ = `partial_view_factor` | Có |
| Adjacency | $1$ nếu $k$ ghế liền nhau trong một row segment; với block nới lỏng (§5.3) $= 1 - \frac{\text{số chỗ đứt}}{k-1}$ | Không (cấu trúc) |
| Price | $1 - \frac{P(b) - P_{\min}(k)}{B_g - P_{\min}(k)}$, $P(b) = \sum_{s\in b}\pi(s)$, $P_{\min}(k)$ = tổng $k$ giá rẻ nhất trong $T_g$; $=1$ nếu mẫu số $\le 0$ | Có (tổng) |
| Fragmentation | $1 - \frac{\Delta^{+}_{orph}(b)}{2}$, $\Delta^{+}_{orph}(b) \in \{0,1,2\}$ = số phần dư hai bên block có độ dài trong $[1, k_{\min}-1]$ | Không (phụ thuộc biên run) |
| Accessibility | Nếu $a_g = 0$: $1 - \frac{\lvert\{s\in b:\mathrm{acc}(s)=1\}\rvert}{k}$ (bảo vệ ghế tiếp cận khan hiếm); nếu $a_g > 0$: 1 (điều kiện đã là hard) | Có |

**Trọng số mặc định đề xuất** (phải hiệu chỉnh qua mô phỏng MOD-19, không phải giá trị đã kiểm chứng):
distance 0,30 · viewing angle 0,20 · adjacency 0,15 · price 0,15 · fragmentation 0,15 · accessibility 0,05.
Organizer chỉ đổi trọng số của chế độ `BALANCED` theo sự kiện; khách chọn một trong **8 chế độ lựa chọn** (§2.4), mỗi chế độ là một bộ trọng số + ràng buộc cứng + quy tắc xếp hạng cố định.

### 2.3. Ràng buộc

| Loại | Ràng buộc |
|---|---|
| Hard | $\lvert b\rvert = k$, $1 \le k \le$ `order.max_tickets` (mặc định 6) |
| Hard | $\mathrm{st}(s) = $ `AVAILABLE` $\forall s \in b$ (trên snapshot; xác nhận lại khi giữ — INV-001) |
| Hard | $\tau(s) \in T_g$; mọi ghế thuộc một suất diễn (INV-014) |
| Hard | $P(b) \le B_g$ (nếu khách khai báo ngân sách) |
| Hard | $\lvert\{s \in b : \mathrm{acc}(s) = 1\}\rvert \ge a_g$ |
| Hard | Liền nhau trong một row segment (trừ khi khách bật "chấp nhận tách hàng" — §5.3) |
| Soft | Vị trí trung tâm, góc nhìn, sở thích khu (biểu diễn qua $w$) |

### 2.4. Tám chế độ lựa chọn (đặc tả v2 mục 6.2 — FEAT-SSA-015)

Mỗi chế độ = (trọng số, ràng buộc cứng bổ sung, quy tắc xếp hạng). Bảng trọng số đầy đủ và cách áp dụng nằm ở
[MOD-06 algorithms.md §3.3](../06-modules/06-smart-seat-allocation/algorithms.md#33-chế-độ-lựa-chọn-selection-mode) (BR-SSA-030);
file này chỉ ghi phần ảnh hưởng tới lý thuyết thuật toán.

| `selectionMode` | Ràng buộc cứng bổ sung | Quy tắc xếp hạng | Ảnh hưởng thuật toán |
|---|---|---|---|
| `BEST_AVAILABLE` | — | `SCORE` | Sliding window + heap Top-K như §4 |
| `CHEAPEST` | — | `PRICE_ASC` ($P(b)$ tăng, hòa theo điểm) | Cùng heap, đổi khóa so sánh; không đa dạng hóa ε |
| `BEST_VIEW` | Loại ghế tầm nhìn hạn chế ($v_s < 1$) | `SCORE` | Lọc trước khi dựng prefix |
| `CLOSEST_TO_STAGE` | — | `DISTANCE_ASC` | Khóa so sánh = khoảng cách trung bình |
| `FAMILY` | $k \ge 2$, không tách, loại ghế tầm nhìn hạn chế | `SCORE` | Tắt fallback tách nhóm (§5.3) |
| `GROUP` | $k \ge$ `allocation.group_mode_min_quantity` (4) | `SCORE` | Cho phép dạng tách `MULTI_ROW` khi `allowSplit` |
| `ACCESSIBILITY` | $a_g \ge 1$, không tách | `SCORE` | Trọng số accessibility cao nhất |
| `BALANCED` (mặc định) | — | `SCORE` | Trọng số lấy từ `allocation_policies` của sự kiện |

Quy tắc từ điển (`PRICE_ASC`, `DISTANCE_ASC`) dùng chung heap Top-K với khóa so sánh khác, nên độ phức tạp §7 không đổi.
Trọng số là đề xuất ban đầu, cần hiệu chỉnh bằng mô phỏng — không phải kết quả tối ưu đã chứng minh.

## 3. Baseline Algorithms

### 3.1. Brute force (oracle)

Duyệt mọi tập $k$ ghế khả dụng $\binom{N_{av}}{k}$ — chỉ khả thi với $N_{av} \le 30$; dùng làm **oracle** kiểm thử
tính đúng cho chế độ nới lỏng. Với ràng buộc liền nhau, brute force tự nhiên là duyệt mọi cửa sổ và tính điểm $O(k)$ mỗi cửa sổ:
$O(W_k \cdot k) = O(Nk)$.

### 3.2. Greedy tuần tự

Chọn ghế đơn có điểm cao nhất, mở rộng sang trái/phải tới khi đủ $k$ hoặc gặp ghế không khả dụng; nếu không đủ, thử ghế tốt kế tiếp.
$O(N \log N)$ để sắp xếp + $O(k)$ mỗi lần mở rộng. Nhược điểm: không đảm bảo tìm được block tốt nhất, dễ "cắt" run dài và tạo ghế lẻ.

## 4. Improved Algorithm — Sliding window + prefix sum

Ý tưởng: các tiêu chí **tách được theo ghế** cộng dồn được; tiền xử lý một lần cho mỗi row segment, sau đó mỗi cửa sổ tính trong $O(1)$.

Với mỗi row segment có ghế $s_0..s_{L-1}$, tính các mảng prefix (độ dài $L+1$):

- $D[j]$ = tổng điểm distance; $A[j]$ = tổng viewing angle; $Pz[j]$ = tổng giá; $X[j]$ = số ghế accessibility;
- $U[j]$ = số ghế **không** khả dụng hoặc sai hạng vé (với tập $T_g$ cụ thể: dùng một mặt nạ hạng vé; có $\le$ vài hạng/suất, tính prefix theo từng hạng).

Cửa sổ $[j, j+k)$ hợp lệ ⇔ $U[j+k] - U[j] = 0$ và ràng buộc ngân sách/accessibility thỏa (tra prefix). Fragmentation tính $O(1)$ từ độ dài phần dư
trái/phải trong available run chứa cửa sổ (biết nhờ mảng `runStart`, `runEnd` dựng cùng lúc).

```text
function selectSeats(snapshot, req, w, topK, timeoutMs):
    heap = MinHeap(capacity = topK)                    // giữ Top-K theo (score, tieKey)
    for seg in snapshot.rowSegments(filter = req.tiers):
        pre = seg.prefix                              // dựng sẵn, cập nhật khi trạng thái đổi (§6)
        for j in 0 .. seg.length - req.k:
            if pre.U[j + req.k] - pre.U[j] > 0: j = nextAvailable(seg, j) - 1; continue   // nhảy qua ghế bận
            price = pre.P[j + req.k] - pre.P[j]
            if price > req.budget or pre.X[j + req.k] - pre.X[j] < req.accessibleNeeded: continue
            parts = {
              distance: (pre.D[j + req.k] - pre.D[j]) / req.k,
              angle:    (pre.A[j + req.k] - pre.A[j]) / req.k,
              adjacency: 1,
              price:    normalizePrice(price, req),
              frag:     1 - newOrphans(seg, j, req.k, kMin) / 2,
              access:   accessScore(pre, j, req)
            }
            score = dot(w, parts)
            heap.pushIfBetter(score, tieKey(seg, j), parts)
        if elapsed() > timeoutMs: return heap.sortedDesc() with flag PARTIAL
    return heap.sortedDesc()                          // mỗi kết quả kèm parts cho MOD-18
```

`tieKey` = (`section_code`, `row_label`, chỉ số $j$) đảm bảo tất định khi điểm bằng nhau.

## 5. Improved Algorithm — Local search và nới lỏng

### 5.1. Khi nào cần

Các tiêu chí **không tách được** (căn giữa nhóm so với trục sân khấu theo cả hàng, sở thích "cách lối đi", phạt phân mảnh dự báo từ MOD-17)
làm mất tính cộng dồn. Khi đó dùng sliding window để sinh **M ứng viên tốt nhất** (ví dụ $M = 50$) theo phần tách được, rồi tinh chỉnh.

### 5.2. Local search

- Lời giải ban đầu: Top-M từ §4.
- Lân cận: dịch block ±1 ghế; đổi sang hàng ngay trước/sau cùng section ở vị trí chiếu tương ứng; (chế độ nới lỏng) tách $k$ thành $k_1 + k_2$ ở hai hàng liền kề cùng cột.
- Chấp nhận nước đi cải thiện (hill climbing, first-improvement); giới hạn $I_{\max}$ vòng (ví dụ 200) và `timeoutMs`.
- Đánh giá lại điểm đầy đủ (kể cả tiêu chí không tách được) chỉ cho ứng viên trong vùng lân cận ⇒ chi phí $O(M \cdot I_{\max} \cdot k)$.

### 5.3. Nới lỏng có kiểm soát (relaxation ladder)

Khi không có block liền nhau thỏa ràng buộc, **không tự ý** tách nhóm; trả về danh sách rỗng kèm gợi ý theo bậc, khách phải chọn:

1. Mở rộng hạng vé (nếu khách cho phép);
2. Tách theo `splitShape` khi khách bật `allowSplit` (BR-SSA-006, BR-SSA-031): `TWO_ROWS` (2 hàng liền kề cùng section, lệch cột ≤ 2), `SAME_ROW_AISLE` (cùng hàng, hai bên một lối đi), `MULTI_ROW` (3 hàng, chỉ ở chế độ `GROUP`) — $f_{adj}$ = 0,5 / 0,5 / 0,25;
3. Tách thành các block nhỏ trong cùng section;
4. Chọn suất diễn khác.

Gợi ý nới ràng buộc khi không có kết quả: [MOD-06 algorithms.md §5.4](../06-modules/06-smart-seat-allocation/algorithms.md#54-gợi-ý-nới-ràng-buộc-khi-no_result).

## 6. Cập nhật tăng dần khi trạng thái ghế đổi

- Mỗi `seat.status_changed` chỉ ảnh hưởng **một row segment** (độ dài $L_{seg}$, thường $\le$ vài chục ghế): dựng lại prefix của segment đó $O(L_{seg})$.
- Nếu segment rất dài (sân vận động, $L_{seg}$ hàng trăm), dùng **Fenwick tree** cho $U$: cập nhật/truy vấn $O(\log L_{seg})$.
- Bộ nhớ đệm prefix theo `(performance_id, version của snapshot)`; snapshot cũ chỉ làm giảm chất lượng gợi ý, không phá INV-001 vì hold luôn kiểm tra lại trong DB.

## 7. Độ phức tạp

| Thuật toán | Tiền xử lý | Truy vấn | Space |
|---|---|---|---|
| Brute force tập con | — | $O\big(\binom{N_{av}}{k} k\big)$ | $O(k)$ |
| Duyệt cửa sổ, tính lại | — | $O(N k)$ | $O(1)$ |
| Greedy tuần tự | $O(N \log N)$ | $O(N k)$ xấu nhất | $O(N)$ |
| Sliding window + prefix | $O(N)$ (một lần/snapshot) | $O(W_k \log K) \subseteq O(N \log K)$ | $O(N)$ |
| + Local search | như trên | $+\,O(M \cdot I_{\max} \cdot k)$ | $O(N + M)$ |

Với $N = 50.000$, $K = 10$, truy vấn là vài chục nghìn phép cộng — ước lượng lý thuyết; **chưa đo**.

## 8. Trade-offs

- Prefix sum cần tiền xử lý theo tập hạng vé; nhiều hạng vé chồng chéo làm tăng số mảng (bộ nhớ $O(N \cdot \lvert\text{hạng}\rvert)$).
- Top-K lớn tăng tỷ lệ thành công khi tranh chấp (người khác vừa giữ ghế) nhưng tăng payload; đề xuất $K = 5$ cho khách, $K = 20$ nội bộ.
- Khi hàng nghìn người cùng nhận **cùng** Top-1 (kịch bản 10.000 người cùng đặt một ghế — mục tiêu nghiên cứu), xung đột tăng vọt.
  Giảm bằng cách: (a) xáo trộn có seed giữa các block có điểm chênh $< \varepsilon$ theo `user_id` (vẫn tất định theo seed); (b) chuyển sang
  phân bổ lô của MOD-15 khi tải cao. Đánh đổi: tính tất định theo người dùng vs. giảm xung đột.
- Phạt fragmentation cục bộ (biên block) rẻ nhưng cận thị; phạt dự báo (MOD-17) tốt hơn nhưng không tách được → cần local search.

## 9. Edge Cases

- $k$ lớn hơn mọi available run: trả rỗng + relaxation ladder, **không** tự tách nhóm.
- Ghế accessibility: nhóm có $a_g > 0$ cần ghế companion liền kề; nhóm không cần thì bị phạt khi chiếm ghế accessibility, nhưng vẫn được chọn nếu là lựa chọn duy nhất và chính sách sự kiện cho phép mở bán ghế accessibility.
- Ngân sách < $P_{\min}(k)$: lỗi nghiệp vụ rõ ràng thay vì danh sách rỗng mơ hồ.
- Giá thay đổi (MOD-07) giữa lúc gợi ý và lúc giữ: giá chốt theo `price_locks` khi tạo hold; gợi ý chỉ hiển thị giá tham khảo.
- Ghế `BLOCKED` lý do `QUOTA` (MOD-16) chỉ khả dụng với người thuộc quota tương ứng — lọc trước khi dựng prefix.
- Chỉ ghế `AVAILABLE` là ứng viên; 7 trạng thái còn lại (`HELD`, `PAYMENT_PENDING`, `SOLD`, `BLOCKED`, `MAINTENANCE`, `RESERVED`, `RECOVERY_HOLD` — [domain-model §3.4](../08-system-design/domain-model.md#34-performance-seat-performance_seats--mod-04)) đều tính là bận khi dựng mảng $U$.
- Snapshot cũ: trước khi giữ, SSA kiểm tra lại phương án (FEAT-SSA-018); phương án mất ghế chuyển `STALE` và đề xuất phương án thay thế (FEAT-SSA-017).
- Hàng cong: "trung tâm" theo góc so với trục sân khấu, không theo chỉ số $i$.
- Điểm bằng nhau trên nhiều block: tie-break theo `tieKey`, không phụ thuộc thứ tự duyệt.

## 10. Benchmark Plan (PoC-04)

| Hạng mục | Thiết lập |
|---|---|
| Dataset | `fx-venue-1k`, `fx-venue-10k`, `fx-venue-50k-grid`, `fx-venue-50k-arc`, mỗi cái ở mức lấp đầy 0%, 50%, 80%, 95% theo mẫu chiếm chỗ sinh bằng seed ([benchmark-strategy.md §3](benchmark-strategy.md#3-dataset-chuẩn)) |
| Workload | 10.000 truy vấn, $k$ phân phối theo `fx-groupsize-default` (1:25%, 2:40%, 3:10%, 4:15%, 5:5%, 6:5% — giả định, hiệu chỉnh sau) |
| Metrics | Latency p50/p95/p99 mỗi truy vấn; tỷ lệ tìm thấy block; điểm Top-1 so với oracle (duyệt cửa sổ đầy đủ phải trùng 100%); orphan seat rate sau khi lấp đầy tuần tự bằng Top-1; tỷ lệ timeout |
| So sánh | Greedy tuần tự vs sliding window vs sliding window + local search, cùng seed, chạy cặp (paired) |
| Seeds | Seed set S10 |
| Tham chiếu module | [MOD-06 benchmark-plan.md](../06-modules/06-smart-seat-allocation/benchmark-plan.md), [complexity-analysis.md](../06-modules/06-smart-seat-allocation/complexity-analysis.md); ví dụ A/B/C của đặc tả mục 6.4: [MOD-06 algorithms.md §10](../06-modules/06-smart-seat-allocation/algorithms.md#10-ví-dụ-minh-họa-đặc-tả-v2-mục-64) |
| Kết quả | Chưa đo |

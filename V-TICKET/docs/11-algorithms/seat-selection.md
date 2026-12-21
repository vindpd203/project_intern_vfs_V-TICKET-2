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
Block ứng viên $b = (s_1,\dots,s_k)$ là $k$ ghế tạo thành một đường đi trên đồ thị kề $\mathcal{A}$ trong **cùng một row segment** (định nghĩa hình thức §2.5; số in trên ghế liên tiếp không đủ).
Điểm tham chiếu sân khấu $F$ (focal point) và pháp tuyến sân khấu $\vec n$ lấy từ phần tử sân khấu của `seat_map_version`.

### 2.2. Hàm mục tiêu

$$\max_{b \in \mathcal{C}_g} \; u(g,b) = \sum_{c \in \mathcal{K}} w_c \, f_c(b), \qquad \sum_c w_c = 1,\; w_c \ge 0,\; f_c(b) \in [0,1]$$

| Tiêu chí $c$ | Định nghĩa $f_c(b)$ | Tách được theo ghế? |
|---|---|---|
| Distance | Trung bình khoảng cách chuẩn hóa ngược theo min/max toàn version | Có |
| Viewing angle | Cos góc dương nhân hệ số tầm nhìn từng ghế | Có |
| Adjacency | Liền 1, hai cửa sổ 0,5, ba cửa sổ 0,25 | Cấu trúc |
| Price | B>0 dùng 1−P/B trên khối hợp lệ. B=0 chỉ nhận miễn phí. Thiếu B dùng min/max giá trong hạng chọn | Tổng |
| Fragmentation | Dùng thay đổi ròng số ghế orphan, không dùng số đoạn mới | Biên run |
| Accessibility | Độ gần lối đi nếu a=0. Nếu a>0 thưởng COMPANION, toàn ghế tiếp cận đạt 1 theo đề xuất v3 | Theo khối |

[Nguồn duy nhất của công thức và mã giả SSA §3–7](../06-modules/06-smart-seat-allocation/algorithms.md). Giữ scoringVersion 2 hiện tại, các chỉnh sửa làm đổi kết quả thuộc dự thảo v3 chờ duyệt.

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
| Soft | Vị trí trung tâm, góc nhìn, giá, mức liền kề, ghế lẻ, tiếp cận. Khu đã chỉ định là bộ lọc cứng |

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

### 2.5. Định nghĩa hình thức (Phase 3)

| Thành phần | Định nghĩa |
|---|---|
| $\mathcal{S}$ | Ghế của một `seat_map_version` PUBLISHED ghép với `performance_seats` của đúng suất. Mỗi ghế có `section`, `row`, `sort_index` (MOD-03), tọa độ $p_s$ (mét), `seat_type`, `view_restriction`, hạng $\tau(s)$, giá $\pi_s$, trạng thái $\sigma_s$ |
| $\mathcal{A}$ (kề) | Cạnh vô hướng $(s,s')$ khi và chỉ khi: cùng section và hàng, `sort_index` liên tiếp, `seat_key(s)` ∉ `row.breaks`, $\lVert p_{s'}-p_s\rVert \le$ bước ghế $+\varepsilon$, đoạn nối không cắt `AISLE`/vật cản. **Nhãn liên tiếp không tạo cạnh** |
| Row segment | Đường đi cực đại của $\mathcal{A}$ trong một hàng; vị trí $j$ trong segment là chỉ số mảng, không phải số in |
| $K$ | Số phương án trả ra ($K \le 5$ cho khách, $K' \le 20$ nội bộ). Khác $k$ = số vé |
| Ngân sách | $B$ tổng (hard $P(b)\le B$), $b_1$ mỗi vé (lọc ghế) |
| Hạng/khu | $\tau(s)\in T$, $z_s\in Z$ là lọc cứng; giá theo hạng tại snapshot, giá chốt do MOD-04/MOD-07 |
| Hard | Số vé, eligible, kề (hoặc dạng tách cho phép), ngân sách, tiếp cận, điều kiện chế độ. **Điểm không bao giờ bù được vi phạm hard**: lọc trước, chấm sau |
| Soft | 6 thành phần của $S$ (SSA §3.1). Ghế lẻ là soft (`PENALIZE`), hoặc lọc có điều kiện (`AVOID` với dung sai, không bao giờ làm rỗng kết quả) |
| Mục tiêu | Top-$K$ theo khóa chế độ, hòa theo SSA §5.5 |
| Output | Danh sách khối (ID ghế, giá tham khảo, $S$ và thành phần, $\Delta$, `scoringVersion`) hoặc `NO_RESULT` + gợi ý nới; cờ `partial` |

| Bài toán | Ai gọi | Ghi trạng thái ghế? | Phạm vi |
|---|---|---|---|
| Recommendation (gợi ý) | MOD-06/MOD-18 | **Không**, không bao giờ giữ ghế | Một nhóm, snapshot có thể cũ |
| Selection (chọn) | Khách bấm chọn phương án hoặc tự chọn ghế | Không | Kiểm tra lại API-SSA-013, chỉ thu hẹp tranh chấp |
| Reservation (hold) | MOD-04 | Có, UPDATE có điều kiện nguyên tử (INV-001, ADR-012) | Duy nhất nơi đảm bảo không đặt trùng |
| Allocation (phân bổ) | MOD-15/MOD-12 khi xếp chỗ cho nhóm đã có quyền | Qua MOD-04 | Nhiều nhóm, có kiểm tra lại |
| Global optimization | MOD-15 | Dry-run không ghi; áp dụng qua MOD-04 | Set packing nhiều nhóm, gọi SSA làm bộ sinh ứng viên |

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
- U[j] đếm ghế không thỏa elig_s của SSA §2, gồm trạng thái, hạng, khu, giá mỗi vé, khoảng cách và tầm nhìn theo chế độ. Tính mặt nạ riêng theo request.

Cửa sổ $[j, j+k)$ hợp lệ ⇔ $U[j+k] - U[j] = 0$ và ràng buộc ngân sách/accessibility thỏa (tra prefix). Fragmentation tính $O(1)$ từ độ dài phần dư
trái/phải trong available run chứa cửa sổ (biết nhờ mảng `runStart`, `runEnd` dựng cùng lúc).

```text
function selectSeats(snapshot, req, policy, opts):
    verifyPerformanceAndMapVersion(snapshot,req)
    return SSA.suggest(snapshot, req, policy, opts)  # mã giả chuẩn tại SSA §5.2–5.5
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
  Giảm bằng cách xáo trộn có seed trong nhóm đầu SCORE cùng khóa FRG theo SSA §5.5 hoặc chuyển sang
  phân bổ lô của MOD-15 khi tải cao. Đánh đổi: tính tất định theo người dùng vs. giảm xung đột.
- Phạt fragmentation cục bộ (biên block) rẻ nhưng cận thị; phạt dự báo (MOD-17) tốt hơn nhưng không tách được → cần local search.

## 9. Edge Cases

- $k$ lớn hơn mọi available run: trả rỗng + relaxation ladder, **không** tự tách nhóm.
- Ghế accessibility: nhóm có $a_g > 0$ cần ghế companion liền kề. **Khoảng trống phát hiện qua kịch bản giấy SC-08b §13 (tính tay có kiểm tra máy, chưa phải test tự động):** công thức SSA §3.1 hiện không phạt nhóm $a_g = 0$ chiếm `WHEELCHAIR`/`COMPANION`, trong khi MOD-15 có `gso.release_accessible_to_general = false`. Cần PO chọn: lọc cứng như GSO (đề xuất), phạt mềm, hoặc cho phép. Chưa đổi công thức trước quyết định đó.
- Ngân sách < $P_{\min}(k)$: lỗi nghiệp vụ rõ ràng thay vì danh sách rỗng mơ hồ.
- Giá thay đổi (MOD-07) giữa lúc gợi ý và lúc giữ: giá chốt theo `price_locks` khi tạo hold; gợi ý chỉ hiển thị giá tham khảo.
- BLOCKED kể cả QUOTA không đủ điều kiện gợi ý bán mới. Chỉ xét lại khi bên sở hữu kho xác nhận AVAILABLE và khách đủ điều kiện.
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

## 11. Dữ liệu và lựa chọn triển khai

Venue chứa sơ đồ version PUBLISHED bất biến. Section là khu ghế SEATED hoặc khu đứng STANDING (ngoài bài toán SSA). Zone giá là thuộc tính định giá. Row gồm ghế có category, seat_type, tọa độ tâm cùng hệ với sân khấu và thang quy đổi mét. Ánh xạ category sang tier bán theo suất. Ghép map_seat với đúng performance_seat của suất và version yêu cầu. Chỉ nối ghế cùng hàng và khu, có cạnh hình học MAP xác nhận, không qua gap, lối đi hay vật cản. Nhãn liên tiếp không chứng minh hai ghế cạnh nhau. Tầm nhìn hạn chế là thuộc tính độc lập trạng thái. Góc 2D không phản ánh cao độ.

| Thuật toán | Thời gian | Bộ nhớ phụ | Chất lượng | Giới hạn | Khi dùng |
|---|---|---|---|---|---|
| Tuần tự first-fit | O(Nk) | O(k) | Khối đầu hợp lệ | Bỏ qua điểm | Baseline một nhóm |
| Vét cạn | O(C(N,k)·k) với K cố định | O(kK) | Oracle trên miền đầy đủ | Nổ tổ hợp | Test nhỏ |
| Greedy theo ưu tiên | O(GMk) sau sinh M ứng viên/nhóm | O(N+G) | Khả thi sau validator | Có thể chặn nhóm sau | Batch G nhóm |
| Sliding window + hai heap | O(N+W log K′) | O(N+K′) | Quét hết W cửa sổ liền trước cắt | Tách và PARTIAL đánh giá riêng | SSA |
| BFS đồ thị kề | O(V+E) | O(V) | Đúng thành phần liên thông | Không bảo đảm k ghế thẳng hàng | Kiểm tra hình học V ghế, E cạnh |
| DP theo số nhóm từng cỡ | O(R·P²) cận thô | O(P) hai lớp | Tối ưu mục tiêu DP | P=∏(nᵢ+1) lớn, R đoạn, chưa tách | Batch đồng hạng nhỏ |
| CP-SAT | Hàm mũ xấu nhất theo số biến | Mô hình và cây tìm kiếm, phụ thuộc solver | Cận trên cùng mục tiêu | Giới hạn tập ứng viên | Offline MOD-15 |

MVP sản phẩm (Phase 1–2) giữ chọn thủ công làm đường chính. Ngày 21/12/2026 PO đã duyệt lát cắt dọc Phase 1 gồm lõi SSA (một thư viện thuần + API-SSA-001; xem [mvp-scope §3.2](../17-planning/mvp-scope.md#32-phase-1--nền-tảng-quản-lý-mod-01-02-03-14-cơ-bản)); chọn thủ công vẫn là đường chính. Khi triển khai SSA đầy đủ ở Phase 3, so quét cửa sổ trực tiếp với prefix và heap, chỉ thêm chỉ mục sau khi PoC chứng minh lợi ích. Độ phức tạp trên không phải số đo.

### 11.1. Cấu trúc dữ liệu (đánh giá Phase 3)

N = 50.000 là mục tiêu nghiên cứu; bộ nhớ là ước lượng lý thuyết, chưa đo.

| Cấu trúc | Tra 1 ghế | Cập nhật 1 ghế | Bộ nhớ | Kề | Sinh k liền | Chi phí cài | Kết luận |
|---|---|---|---|---|---|---|---|
| Mảng ghế theo segment (sắp `sort_index`) + mảng trạng thái theo chỉ số dày | O(1) | O(1) | O(N), vài trăm KB | Ngầm định trong segment | Quét O(L) | Thấp | **Chọn cho SSA Phase 3** |
| Danh sách run/khoảng trống mỗi segment | O(log r) | O(r) | O(số run) | Ngầm định | Trực tiếp theo run | Trung bình | Dẫn xuất trong cùng lượt quét (`runLeft/runRight`), không lưu riêng |
| Hash map ID → ghế | O(1) TB | O(1) | Lớn nhất mỗi phần tử | Không | Không | Thấp | Chỉ làm chỉ mục ID → vị trí cho recheck/hold |
| Ma trận hàng × cột | O(1) | O(1) | O(R·C_max), phí với hàng lệch | Sai khi có gap/hàng cong | O(N) | Thấp | Loại: cột liền kề ≠ ghế kề |
| Danh sách kề (đồ thị) | O(1) | O(1) | O(V+E) | Chính xác | Liệt kê đường đi O(V·k) | Trung bình | MOD-03 dùng khi validate để dẫn xuất segment; runtime không cần |
| Bitset theo segment | O(1) | O(1) | N/8 byte | Ngầm định | Phép dịch bit | Cao hơn cần thiết | Chưa cần, chỉ xét nếu PoC-04 chỉ ra quét là nút cổ chai |
| Chỉ mục không gian (grid, R-tree) | O(1)/O(log N) theo điểm | Dựng lại | O(N) | Không | Không | Trung bình | Dùng cho hit-test ([spatial-indexing.md](spatial-indexing.md)) và tra cột `TWO_ROWS`, không cho khối liền |

### 11.2. Lộ trình thuật toán và điều kiện nâng cấp

| Mức | Thuật toán | Độ phức tạp | Tối ưu | Giải thích được | Điều kiện nâng cấp |
|---|---|---|---|---|---|
| Oracle | B0 vét cạn tổ hợp + đồ thị kề + đếm lại ghế lẻ toàn bộ | $O(\binom{N}{k}k)$ | Chính xác | Có | Chỉ test, N ≤ 30 ghế/case |
| **Phase 3 đầu (đề xuất)** | Quét cửa sổ trực tiếp trên segment, tính lại O(k), DualHeap K′, Δ O(1) | $O(N_T k + W\log K')$ | Chính xác trong lớp khối liền | Có, theo 6 thành phần | p95 thư viện > 50 ms trên XL (PoC-04 Q2) |
| Improved | I1: prefix sum + nhảy ghế không eligible | $O(N_T + W\log K')$ | Như trên | Có | Hồ sơ cho thấy số cửa sổ, không phải phép cộng, là nút cổ chai |
| High-volume | I2 window index + early termination, `worker_threads` (OD-2), cache snapshot theo phiên bản | Tệ nhất O(N) | Như trên | Có | Q4 đạt ≥ 2× p95, hoặc p99 event loop bị ảnh hưởng (Q7) |
| Layout bất thường | Cùng thuật toán trên segment dẫn xuất từ đồ thị kề MOD-03 | Như trên | Như trên | Có | Kề khác hàng (bàn, booth) → đường đi trên đồ thị O(V·k) |
| Future | Local search (§5) cho tiêu chí không tách được, CP-SAT offline cho MOD-15 | §7 | Heuristic / có cận | Giảm | MOD-19 chứng minh ΔU giảm orphan rate có ý nghĩa |

Greedy tuần tự, DP và CP không cần cho bài toán **một nhóm khối liền**: quét hết W ≤ N cửa sổ đã cho nghiệm chính xác. DP/CP chỉ có giá trị cho nhiều nhóm (MOD-15). Với k ≤ 6, prefix sum chỉ lợi hằng số ≤ k ([complexity-analysis.md](../06-modules/06-smart-seat-allocation/complexity-analysis.md)), nên bắt đầu bằng quét trực tiếp là đủ và dễ kiểm chứng hơn. Quyết định cuối thuộc ADR-009 sau PoC-04.

## 12. Năm ví dụ kiểm thử có thể tính tay

Đầu vào chung cho [AC-SSA](../06-modules/06-smart-seat-allocation/acceptance-criteria.md) là cùng suất và hạng, một hàng A, ghế thường A1…An theo thứ tự, hai đầu giáp lối đi. Dấu chấm là AVAILABLE, X là SOLD. Giá 100.000 VND/ghế, B=200.000×k, a=0, không tách, K=1, ε=0, PENALIZE, k_min=2. Dùng BALANCED với trọng số thử nghiệm (dist,angle,adj,price,frag,acc)=(0,0,0.2,0.2,0.4,0.2). S=0.30+0.4·s_frag+0.2·s_acc do mọi khối liền có giá bằng nửa B. Điểm minh họa, chưa đo hiệu năng.

| Ca | Sơ đồ và yêu cầu | Ứng viên hợp lệ | Phép tính | Kết quả và lý do |
|---|---|---|---|---|
| Một ghế | `...`, k=1 | A1, A2, A3 | Hai biên 0.30+0.40+0.20=0.90. Giữa Δ=2 nên 0.30+0+0.16=0.46 | A1 thắng A3 theo thứ tự ghế |
| Hai liền | `....`, k=2 | A1–2, A2–3, A3–4 | Hai biên 0.90, giữa để hai ghế đơn nên 0.46 | A1–2, còn hai chỗ liền |
| Nhóm năm | `......`, k=5 | A1–5, A2–6 | Cả hai Δ=1 nên 0.30+0.20+0.20=0.70 | A1–5, buộc dư một ghế |
| Thiếu chỗ liền | `..X..`, k=3 | ∅ | Run lớn nhất 2<3, cả ba cửa sổ chứa X | NO_RESULT, báo tối đa 2 liền, không tự tách |
| Đổi trạng thái | `....`, k=2, A2 chuyển HELD sau gợi ý | Ban đầu như ca hai liền, sau chỉ A3–4 | A1–2 đạt 0.90 nhưng recheck chỉ 1/2 AVAILABLE. A3–4 Δ=0 đạt 0.90 | SOME_UNAVAILABLE, chỉ báo ID A2, STALE, đề nghị A3–4. Nếu đổi sau recheck thì MOD-04 từ chối nguyên tử, không giữ một phần |

Xem [kế hoạch đo và mẫu số](../06-modules/06-smart-seat-allocation/benchmark-plan.md).

Rà soát Phase 3 (21/12/2026) tính lại tay năm ca trên theo SSA §3.1 và §7: khớp cả năm.

## 13. Kịch bản giấy đối chiếu vét cạn (Phase 3)

**Đây là mô phỏng trên giấy, không phải benchmark.** Ngày 21/12/2026 các ca dưới đây được đối chiếu một lần bằng script tạm ngoài repository (không lưu, không tái lập được); xem như tính tay có kiểm tra máy, chưa phải test tự động. Script so hai cách trên cùng đầu vào: (1) B0 vét cạn mọi tập k ghế, kiểm tra kề bằng đồ thị $\mathcal{A}$ và tính Δ bằng **đếm lại toàn bộ** ghế lẻ; (2) quét cửa sổ theo segment với Δ = h(l)+h(r)−h(l+k+r). Kết quả ghi lại lúc đó: 27/27 lượt khớp về tập ứng viên, thứ tự, S (sai số 1e−12), Δ và cờ `orphanUnavoidable`. Hạn chế: hai cách dùng chung hàm chấm điểm, nên công thức S chỉ được kiểm tra độc lập qua năm ca tính tay ở §12.

Fixture chung: sân khấu F=(0,0), pháp tuyến n=(0,1), ghế cách nhau 1 m, hàng giữa tại x=0, hàng A ở y=5 m. Giá 100.000 VND/ghế, hạng STD, B=null, a=0, `BALANCED` mặc định (0.30, 0.20, 0.15, 0.15, 0.15, 0.05), `PENALIZE`, k_min=2, K=3, hai đầu segment là lối đi. Ký hiệu `.` AVAILABLE, `X` SOLD, `H` HELD. Δ = deltaOrphanSeats. Hòa theo SSA §5.5 (S, `tieBreakKey` FRG, giá, thứ tự ghế).

| Ca | Đầu vào và layout | Ràng buộc | Ứng viên (cửa sổ / tập con B0) | Kết quả chạy | Giải thích |
|---|---|---|---|---|---|
| SC-01 Một ghế | `.X....`, k=1 | — | 5 hợp lệ (6/6) | A3 0.9790 Δ0; A4 0.9040 Δ+1; A5 0.8030 Δ+1; A1 (lấp ghế lẻ) 0.6789 Δ−1 | s_frag kẹp Δ<0 về 0 nên lấp ghế lẻ không được thưởng; vị trí quyết định |
| SC-02 Hai liền | `........`, k=2 | — | 7 (7/28) | A4–A5 0.9690; A3–A4, A5–A6 0.9481 | Trung tâm thắng, để lại [3,3] |
| SC-03 Nhóm 5 | 10 ghế trống, k=5 | `PENALIZE` rồi `AVOID` | 6 (6/252); AVOID còn 4 | A3–A7 0.9383 Δ0 = A4–A8, A3–A7 thắng theo thứ tự ghế | AVOID loại A2–A6, A5–A9 (Δ+1); top không đổi |
| SC-04 Thiếu chỗ liền | `..X..X..`, k=3 | — | 0 (6/56) | `NO_RESULT`, `maxContiguousAvailable`=2 | Không tự tách nhóm |
| SC-05 Lối đi | 8 ghế nhãn A1…A8, `row.breaks` sau A4, k=3 | Kề theo $\mathcal{A}$ | 4 (4/56) | A2–A4 0.8443 = A5–A7; A1–A3, A6–A8 0.7326 | A3–A5, A4–A6 có nhãn liên tiếp nhưng **không** là ứng viên |
| SC-05b Gap vật lý | Như trên, không `breaks`, A4→A5 cách 2 m | Kề theo $\mathcal{A}$ | 4 (4/56) | A2–A4 0.8314 | Khoảng cách > bước ghế cắt cạnh dù nhãn liên tiếp |
| SC-06 Nhiều vùng giá | A (y=3) VIP 300.000, B (y=4) STD 100.000, mỗi hàng 6 ghế, k=2, B=500.000 | Ngân sách hard | 5 (10/66) | B3–B4 0.7413; B1–B2, B5–B6 0.6583 | Khối VIP 600.000 > B bị loại trước khi chấm |
| SC-06b | Như trên, B=null | — | 10 | A3–A4 0.8273 (600.000); B3–B4 0.8013 | Không có B thì giá chỉ là soft 0.15 |
| SC-07 Tầm nhìn hạn chế | 6 ghế, A3–A4 v=0.5, k=2 | `BALANCED` | 5 (5/15) | A3–A4 0.8795 | Tầm nhìn chỉ giảm s_angle |
| SC-07b | Như trên, `BEST_VIEW` | Loại v<1 (hard) | 2 | A1–A2 0.8322 = A5–A6, A1–A2 thắng theo thứ tự | Lọc cứng trước khi chấm |
| SC-08 Tiếp cận | A1 `WHEELCHAIR`, A2 `COMPANION`, k=2, a=1 | `ACCESSIBILITY` | 1 (5/15) | A1–A2 0.8880, s_acc=1 | Chỉ khối chứa ghế xe lăn hợp lệ |
| SC-08b | Như trên, a=0 | `BALANCED` | 5 | A3–A4 0.9790; A2–A3 0.9335 (chiếm COMPANION) | **Khoảng trống**: không phạt nhóm a=0 chiếm ghế tiếp cận (§9) |
| SC-09 Hòa | 6 ghế trống, k=2 | — | 5 (5/15) | A3–A4 0.9790; A2–A3 0.8585 = A4–A5; A1–A2 0.7834 | `tieBreakKey` bằng nhau, giá bằng nhau → thứ tự ghế. Tất định |
| SC-10 Đổi trạng thái | t0 `......`; t1 A4 HELD sau khi gợi ý, k=2 | Recheck FEAT-SSA-018 | t0: 5, t1: 3 | t0 A3–A4 0.9790. Recheck t1 → `SOME_UNAVAILABLE`[A4], `STALE`. `REPLACEMENT` = A2–A3 0.8585 | Nếu A4 đổi sau recheck, UPDATE có điều kiện của MOD-04 từ chối cả khối |
| SC-11 Gần hết | `X.XX..XX.X`, k=2 | — | 1 (9/45) | A5–A6 0.9590 | Run duy nhất ≥ 2 |
| SC-11b | Như trên, k=1, `PENALIZE` và `AVOID` | — | 4 (10/10) | A5 = A6 0.8840 Δ+1; A2 = A9 0.7638 Δ−1 | AVOID: max an toàn 0.7638 < 0.8840−0.05 nên dùng heap chung, vẫn tạo ghế lẻ |
| SC-12 Không có nghiệm | 6 ghế trống, k=2, B=150.000 | Ngân sách | 0 (5/15) | `NO_RESULT`, `minBudgetVnd`=200.000 | Không nới tự động |
| SC-12b | Như trên, a=1, không có ghế tiếp cận | Tiếp cận | 0 | `NO_RESULT`, `accessibleSeatsRemaining`=0 | BR-SSA-005 |
| SC-13 Dung sai AVOID | A (y=1) `...X`, Z (y=30) `..`, k=2 | `PENALIZE` / `AVOID` 0.05 / `AVOID` 1.0 | 3 (4/15) | 0.05: A2–A3 0.8939 Δ+1 như PENALIZE. 1.0: chỉ Z1–Z2 0.7000 Δ0 | AVOID là lọc **có điều kiện**, không bao giờ làm rỗng kết quả |

Độ phức tạp mỗi ca: quét W ≤ N cửa sổ, mỗi cửa sổ O(k); B0 duyệt $\binom{N}{k}$ tập (tối đa 252 ở SC-03).

### 13.1. Ví dụ ghế lẻ trên hàng 10 ghế trống (k_min = 2)

| Nhóm | Vị trí | Run còn lại | Số run | Ghế lẻ (Δ) | Còn nhận nhóm cỡ | S (`BALANCED`) và thứ hạng |
|---|---|---|---|---|---|---|
| 2 | A1–A2 | [8] | 1 | 0 | 1–6 | 0.7112, hạng 8/9 |
| 2 | A2–A3 | [1, 7] | 2 | 1 (+1) | 1–6 | 0.7415, hạng 6/9 |
| 2 | A5–A6 | [4, 4] | 2 | 0 | 1–4 | 0.9590, **hạng 1** |
| 3 | A1–A3 | [7] | 1 | 0 | 1–6 | 0.7672, hạng 7/8 |
| 3 | A2–A4 | [1, 6] | 2 | 1 (+1) | 1–6 | 0.7851, hạng 5/8 |
| 3 | A4–A6 | [3, 4] | 2 | 0 | 1–4 | 0.9551, **hạng 1** |

Theo chính sách đã ghi (BR-SSA-011), ghế lẻ là **soft** ở `PENALIZE` và **lọc có điều kiện** ở `AVOID` (chỉ khi khối an toàn có S ≥ S_best − 0.05). h(t) chỉ phạt run < k_min, nên khối trung tâm không bị phạt dù làm mất chỗ cho nhóm 5–6. Năng lực phục vụ nhóm chỉ vào thứ hạng qua `tieBreakKey` khi điểm hòa. Hiệu chỉnh trọng số này thuộc mô phỏng MOD-19 (PoC-04 Q6), chưa có số đo.

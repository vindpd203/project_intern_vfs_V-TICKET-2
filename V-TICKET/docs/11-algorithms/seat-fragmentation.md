# Seat Fragmentation — Đo và dự báo phân mảnh ghế

> Lý thuyết gốc cho **Predictive Seat Fragmentation**. Module sử dụng: [MOD-17 Predictive Seat Fragmentation](../06-modules/17-predictive-seat-fragmentation/README.md) (Phase 3),
> [MOD-11 AI & ML](../06-modules/11-ai-machine-learning/README.md) (mô hình dự báo, Phase 5). Hàm đếm ghế lẻ là lát cắt tối thiểu dùng ngay trong Phase 3 cho
> [MOD-06](../06-modules/06-smart-seat-allocation/README.md) và [MOD-15](../06-modules/15-global-seat-optimization/README.md).
> Trạng thái: **⬜ Not Started (Planned)**.

## 1. Problem Statement

Ghế lẻ (orphan seat) và các khoảng trống ngắn giữa các nhóm khó bán vì phần lớn khách đi nhóm — mindmap ghi nhận "ghế lẻ làm giảm doanh thu".
Cần: (1) **đo** phân mảnh tại một thời điểm (`fragmentation_snapshots`); (2) **dự báo** số ghế sẽ không bán được nếu giữ trạng thái hiện tại,
với phân phối kích thước nhóm còn lại; (3) cung cấp **hàm phạt** cho seat-selection/global-optimization để tránh tạo ra phân mảnh.

## 2. Chỉ số đo

Với mỗi row segment, phân rã ghế `AVAILABLE` thành các available run độ dài $L_1, L_2, \dots$ ([ký hiệu chung](algorithm-overview.md#3-ký-hiệu-dùng-chung)).

| Chỉ số | Công thức | Ý nghĩa |
|---|---|---|
| Orphan seat rate | $OR = \sum_{j:\,L_j < k_{\min}} L_j \,/\, N_{sell}$ | Chuẩn chung, $k_{\min} = 2$ |
| Run-length histogram | $H[L]$ = số run độ dài $L$ (gộp $L \ge 7$) | Đầu vào cho dự báo |
| Fragmentation index | $FI = 1 - \frac{\sum_j L_j^2}{(\sum_j L_j)^2}$ trên một section | 0 = một run duy nhất; → 1 khi vụn |
| Packable ratio | $PR_k = \frac{\sum_j k\lfloor L_j/k\rfloor}{\sum_j L_j}$ | Tỷ lệ ghế trống có thể phục vụ nhóm cỡ $k$ |

## 3. Mô hình dự báo

### 3.1. Bài toán

Cho histogram $H$ và phân phối cỡ nhóm còn lại $D = (d_1..d_6)$ (ước lượng từ lịch sử bán của sự kiện tương tự, hoặc MOD-11),
ước lượng **số ghế kỳ vọng không bán được** $E[U]$ khi các nhóm đến ngẫu nhiên và được xếp bằng seat-selection.

### 3.2. Baseline — xấp xỉ tĩnh

Ghế không phục vụ được bởi bất kỳ cỡ nhóm có xác suất đáng kể: $U_0 = \sum_j \mathrm{waste}(L_j)$ với
$\mathrm{waste}(L) = L - \max\{\sum_i k_i : \sum_i k_i \le L,\; k_i \in K_D\}$, $K_D = \{k : d_k \ge \epsilon\}$.
Tính bằng quy hoạch động kiểu coin-change $O(L \cdot \lvert K_D\rvert)$ cho mỗi $L \le L_{\max}$, tra bảng. Nhanh nhưng lạc quan (giả định xếp hoàn hảo).

### 3.3. Cải tiến — DP kỳ vọng theo run

Xét một run độ dài $L$; nhóm cỡ $k$ đến với xác suất $d_k$ (chuẩn hóa trên $k \le L$); nhóm được đặt **sát mép** (chính sách seat-selection ưu tiên không tạo ghế lẻ). Kỳ vọng ghế bán được:

$$V(L) = \sum_{k \le L} \tilde d_k \,\big(k + V(L-k)\big), \qquad V(0) = 0,\quad \tilde d_k = \frac{d_k}{\sum_{k' \le L} d_{k'}}$$

và $E[U] = \sum_j \big(L_j - V(L_j)\big)$ nếu cầu đủ lớn để lấp mọi run có thể. Khi cầu có hạn, dùng **Monte Carlo** từ [simulation.md](simulation.md):
lấy mẫu chuỗi nhóm đến theo $D$ và tổng cầu dự báo, chạy seat-selection thật, đếm ghế còn lại; lặp $R$ lần với seed khác nhau ⇒ trung bình + khoảng tin cậy 95%.

### 3.4. Hàm phạt cho tối ưu

Phạt dự báo khi chọn block $b$ cắt run $L$ thành $L_\ell, L_r$: $\Delta U(b) = \big(L_\ell - V(L_\ell)\big) + \big(L_r - V(L_r)\big) - \big(L - k - V(L-k)\big)$ — tức hao hụt kỳ vọng do vị trí đặt so với đặt sát mép.
Bảng $V$ tính trước ⇒ $O(1)$ mỗi ứng viên, nên dùng được trong [seat-selection.md](seat-selection.md) như tiêu chí không tách được (qua local search) hoặc trong [global-optimization.md](global-optimization.md) thay cho phạt orphan tuyến tính.

### 3.5. Mô hình học (MOD-11, Phase 5)

Đặc trưng: histogram $H$, thời gian còn tới giờ diễn, tốc độ bán, cỡ nhóm lịch sử, hạng vé, giá. Mục tiêu: số ghế còn trống tại giờ diễn.
Mô hình chỉ được dùng khi đã vượt baseline §3.3 trên tập kiểm định (quy trình promote `ml.model.promoted` thuộc MOD-11).

## 4. Pseudocode

```text
function computeFragmentation(snapshot, kMin):
    H = zeros(maxL + 1); orphan = 0
    for seg in snapshot.rowSegments:
        for run in availableRuns(seg):                 // một lần quét tuyến tính
            H[min(run.length, 7)] += 1
            if run.length < kMin: orphan += run.length
    return {histogram: H, orphanRate: orphan / snapshot.sellableCount, FI: perSectionFI(snapshot)}

function expectedSellable(maxL, D):                    // bảng V cho §3.3
    V[0] = 0
    for L in 1 .. maxL:
        Z = sum(D[k] for k in 1..min(6,L))
        V[L] = Z == 0 ? 0 : sum(D[k]/Z * (k + V[L-k]) for k in 1..min(6,L))
    return V
```

## 5. Độ phức tạp

| Thuật toán | Time | Space |
|---|---|---|
| Đo chỉ số | $O(N)$ | $O(\text{số run})$ |
| Bảng waste / V | $O(L_{\max} \cdot 6)$ | $O(L_{\max})$ |
| Dự báo tĩnh/DP | $O(\text{số run})$ tra bảng | $O(1)$ thêm |
| Monte Carlo | $O(R \cdot n_g \cdot N \log K)$ ($n_g$ số nhóm mô phỏng) | $O(N)$ |

## 6. Trade-offs

- DP §3.3 giả định độc lập giữa các run và chính sách đặt sát mép — rẻ, giải thích được, nhưng bỏ qua tương tác giữa nhiều run (khách chọn run khác).
- Monte Carlo chính xác hơn nhưng đắt; dùng cho báo cáo/định kỳ (snapshot mỗi 15 phút), không dùng trong đường chọn ghế.
- $k_{\min}=2$ đơn giản; với sự kiện đa số khách đi một mình, ghế lẻ không phải vấn đề → cho phép cấu hình $k_{\min}$ theo sự kiện.

## 7. Edge Cases

- Ghế accessibility đơn lẻ thiết kế riêng (không có hàng xóm) không tính là orphan — loại khỏi phép đo.
- Ghế `BLOCKED` vì `QUOTA`, ghế `RECOVERY_HOLD` (giữ cho phương án phục hồi) hoặc `MAINTENANCE` tách run nhưng có thể trở lại bán → báo cáo cả hai biến thể (coi là bận / coi là trống). Ghế `RESERVED` (vé mời) coi là bận.
- Ghế có thuộc tính tầm nhìn hạn chế (`map_seats.view_restriction`) vẫn là ghế bán được — tính trong run như ghế thường.
- Section bán theo khu đứng (không số ghế): không áp dụng.
- $D$ suy biến (mọi khách đi một mình): $E[U] = 0$, phạt bằng 0 — đúng kỳ vọng.

## 7a. Ví dụ đặc tả v2 (mục 17): phương án A và B

Một hàng 8 ghế trống liền nhau (một run $L = 8$), khách mua $k = 4$, $k_{\min} = 2$:

| Phương án | Ghế chọn | Run còn lại | Ghế lẻ tạo ra | Số cụm trống | Run dài nhất | Còn phục vụ nhóm 4? |
|---|---|---|---|---|---|---|
| A | 3–6 | [1–2], [7–8] | 0 | 2 | 2 | Không |
| B | 1–4 | [5–8] | 0 | 1 | 4 | Có |

- Cả hai không tạo ghế lẻ theo định nghĩa §2 ($L \ge k_{\min}$), nên **chỉ số orphan rate không phân biệt được A và B**; khác biệt nằm ở năng lực phục vụ nhóm và run dài nhất. Với mô hình kỳ vọng §3.3, $E[U]$ của hai run độ dài 2 lớn hơn của một run độ dài 4 khi phân phối cỡ nhóm $D$ có nhiều nhóm $\ge 3$ ⇒ B tốt hơn.
- MOD-17 dùng khóa so sánh từ điển (ghế lẻ tạo ra, số nhóm cỡ $k^*$ còn phục vụ được, run dài nhất, số cụm, $\Delta U$) và **chỉ áp trên các phương án SSA coi là tương đương chất lượng** (ngưỡng ε) — đặc tả: "nếu chất lượng tương đương, ưu tiên B". Chi tiết: [MOD-17 algorithms.md §2.8](../06-modules/17-predictive-seat-fragmentation/algorithms.md#28-so-sánh-phương-án-và-quy-tắc-hòa-feat-frg-006-feat-frg-011).
- OD-FRG-07 dùng đề xuất v3 [SSA §5.5](../06-modules/06-smart-seat-allocation/algorithms.md), chờ duyệt. Dùng deltaOrphanSeats cho điểm SSA, dùng orphanPiecesCreated cho phá hòa.
- Áp dụng chi tiết khác (cảnh báo phân mảnh `fragmentation_alerts`, so sánh trước/sau, ảnh chụp `PRE_CHANGE`/`POST_CHANGE` cho MOD-12/MOD-15): [MOD-17 algorithms.md](../06-modules/17-predictive-seat-fragmentation/algorithms.md), [complexity-analysis.md](../06-modules/17-predictive-seat-fragmentation/complexity-analysis.md), [benchmark-plan.md](../06-modules/17-predictive-seat-fragmentation/benchmark-plan.md).

## 8. Benchmark Plan

| Hạng mục | Thiết lập |
|---|---|
| Dataset | `fx-venue-10k`, `fx-venue-50k-grid` ở mức lấp đầy 50/80/95% tạo bởi (a) seat-selection có phạt, (b) không phạt, (c) chọn ngẫu nhiên ([benchmark-strategy.md §3](benchmark-strategy.md#3-dataset-chuẩn)) |
| Metrics | Thời gian đo chỉ số p95; sai số dự báo $E[U]$ của baseline tĩnh và DP so với Monte Carlo $R = 1.000$ (MAE, MAPE); orphan seat rate cuối mô phỏng khi dùng phạt DP vs phạt orphan tuyến tính |
| Seeds | Seed set S10 (dataset), 1.000 seed rollout cố định cho Monte Carlo |
| Kết quả | Chưa đo |

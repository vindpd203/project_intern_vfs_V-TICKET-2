# Complexity Analysis — MOD-15 GSO

> Phân tích lý thuyết cho thuật toán tại [algorithms.md](algorithms.md). Các con số "ước lượng" là **phép tính số phép toán**,
> không phải kết quả đo. Số đo thực sẽ có sau PoC-05 ([benchmark-plan.md](benchmark-plan.md)).
> Độ phức tạp sinh ứng viên một nhóm (O(N)) do MOD-06 chứng minh: [MOD-06 complexity-analysis.md](../06-smart-seat-allocation/complexity-analysis.md).

## 1. Ký hiệu

| Ký hiệu | Ý nghĩa | Giá trị tham chiếu (mục tiêu nghiên cứu) |
|---|---|---|
| N | Ghế AVAILABLE trong phạm vi batch | ≤ 50.000 |
| R | Số ghế tối đa một hàng | ~ 20–60 |
| G | Số nhóm trong batch | ≤ 2.000 (live mặc định), ≤ 5.000 (giới hạn nền tảng) |
| k | Số vé/nhóm | ≤ 6 |
| M | Ứng viên/nhóm | 20 (mặc định), ≤ 50 |
| D | Số chữ ký nhóm khác nhau (cache ứng viên) | ≤ G |
| I | Số vòng local search | giới hạn bởi T hoặc `iterLimit` |

## 2. Thời gian

| Pha | Độ phức tạp | Giải thích |
|---|---|---|
| Nạp snapshot | O(N) | Giải nén bitmap + mảng giá |
| Liệt kê cửa sổ liền (dùng chung theo k) | O(6·N) | Prefix sum trên từng hàng, mỗi k một lượt |
| Chấm điểm + top-M cho mọi nhóm | O(D·N·log M) | Mỗi chữ ký duyệt mọi cửa sổ khả thi, heap kích thước M |
| Khối tách (khi cho phép) | O(D·k·N) | Ghép cửa sổ hai hàng liền kề, lệch cột ≤ 2 → O(1) đối tác/cửa sổ cho mỗi cách chia k |
| Chỉ mục ngược seat → (g,b) | O(G·M·k) | |
| Greedy | O(G·log G + G·M·k) + O(G_r·N) | Sắp xếp theo rank; kiểm tra xung đột O(k) bằng mảng `owner`; G_r = số nhóm phải sinh lại ứng viên trên residual (xấu nhất G_r = G) |
| Local search | O(I·(k + R + F_c)) | Δ tăng dần: O(k) cập nhật, O(R) đếm ghế lẻ trên ≤ 4 hàng, F_c = số mục chỉ mục ngược chạm ghế được giải phóng (kiểm tra công bằng) |
| Validator | O(G·k + N) | Kiểm tra trùng ghế bằng mảng, đếm ghế lẻ toàn bộ |
| Ghi kết quả | O(G) bản ghi | Một transaction (T3) |
| **Tổng live** | **O(D·N·log M + G·M·k + G_r·N + I·(k+R+F_c))** | Bị chặn bởi T = 5.000 ms nhờ timeout |

ILP/CP-SAT (offline): V = Σ|C_g| + N biến (≤ G·M + N), ràng buộc G + 2N (+ O(G²·M) với công bằng chặt). Weighted set packing là **NP-hard**; CP-SAT có thời gian xấu nhất hàm mũ → chỉ dùng có time limit trên dataset vừa.

## 3. Bộ nhớ

| Cấu trúc | Độ phức tạp | Ước lượng (N = 50.000, G = 5.000, M = 20, k = 6; int32) |
|---|---|---|
| Snapshot (bitmap + giá BIGINT + cờ) | O(N) | ≈ 50.000 × 9 byte ≈ 0,45 MB |
| Ứng viên (seat index) | O(G·M·k) | 5.000 × 20 × 6 × 4 byte ≈ 2,4 MB |
| Điểm, giá, metadata ứng viên | O(G·M) | 100.000 × ~32 byte ≈ 3,2 MB |
| Chỉ mục ngược | O(G·M·k) | ≈ 2,4 MB (+ overhead mảng) |
| `owner` + lời giải | O(N + G) | ≈ 0,2 MB |
| Bản sao `best` trong LS | O(G) | không đáng kể |
| **Tổng** | **O(N + G·M·k)** | **cỡ 10 MB** trước overhead runtime — phép tính, chưa đo |

## 4. Ước lượng số phép toán (không phải kết quả đo)

| Trường hợp | Chấm điểm (D = G, xấu nhất) | Greedy (không sinh lại) |
|---|---|---|
| N = 50.000, G = 1.000, M = 20 | ≈ 1.000 × 50.000 × log₂20 ≈ 2,2 × 10⁸ | ≈ 1.000 × 20 × 6 = 1,2 × 10⁵ |
| N = 50.000, G = 5.000, M = 20 | ≈ 1,1 × 10⁹ | ≈ 6 × 10⁵ |

Nhận xét thiết kế: **pha chấm điểm chiếm ưu thế**, không phải solver. Biện pháp (cần kiểm chứng ở PoC-05):

| Biện pháp | Hiệu quả kỳ vọng | Rủi ro |
|---|---|---|
| Cache theo chữ ký nhóm (D ≪ G khi phần lớn khách dùng sở thích mặc định) | Giảm tuyến tính theo G/D | Sở thích đa dạng → D ≈ G |
| Tiền lọc theo tier + ngân sách trước khi chấm điểm (chỉ duyệt cửa sổ trong các section thuộc T_g) | N hiệu dụng giảm theo tỷ lệ tier | — |
| Cắt tỉa theo cận trên điểm từng section (bỏ section có điểm tối đa < điểm thứ M hiện tại) | Giảm số cửa sổ cần chấm | Cần cận trên đúng |
| Chạy song song theo nhóm (worker_threads) | Giảm wall-clock | Phức tạp hóa tất định (cần gộp kết quả theo thứ tự cố định) |

## 5. So sánh thuật toán

| Thuật toán | Thời gian | Bộ nhớ | Chất lượng | Tất định | Dùng ở |
|---|---|---|---|---|---|
| Greedy theo rank | O(G·M·k) + sinh lại | O(N + G·M·k) | Baseline, 0 inversion | Có | Live, fallback |
| Local search | O(I·(k+R+F_c)) trong T | như trên | ≥ greedy (theo F) | Có với `iterLimit` cố định | Live |
| ILP/CP-SAT | Hàm mũ xấu nhất, giới hạn thời gian | O(G·M + N) biến | Tối ưu trên C_g hoặc cận trên | Có với 1 worker + seed | Offline/dry-run |

## 6. Khả năng mở rộng

| Yếu tố tăng | Ảnh hưởng | Kiểm soát |
|---|---|---|
| N | Tuyến tính ở snapshot và chấm điểm | Giới hạn batch theo `tier_ids` |
| G | Tuyến tính ở chấm điểm (theo D), greedy | `batch_max_requests`, rollover |
| M | Tuyến tính ở bộ nhớ, greedy, chỉ mục | `max_candidates_per_group` |
| Số batch đồng thời (nhiều suất diễn) | Tuyến tính theo số worker | Worker pool của MOD-14; mỗi batch độc lập (không chia sẻ trạng thái) |

## 7. Chiến lược bổ sung theo đặc tả v2

Ký hiệu thêm: m = số đoạn ghế trống, Lmax = độ dài đoạn lớn nhất, n_k = số nhóm cỡ k, Z = số khu, S_z = tổng số slot, Q = kích thước lưới ε. Thuật toán chi tiết: [algorithms.md](algorithms.md) §12. Mọi con số là phân tích lý thuyết, **chưa đo**.

| Chiến lược / bước | Thời gian | Bộ nhớ | Ghi chú |
|---|---|---|---|
| Phân tích kho ghế (FEAT-GSO-014): đếm trạng thái + segment + `blockCapacity` | O(N) + O(m·6) | O(N) | Một lượt đọc; DP `orphanFree` O(Lmax·6) |
| Phân tích nhu cầu (FEAT-GSO-015) | O(G + H) với H = số bucket histogram đơn (≤ 6 × số hạng vé) | O(1) theo k | `maxServableGroups` dùng DP §12.1(b) hoặc MCMF khi nhỏ, ngược lại cận `blockCapacity` |
| DP nhiều đoạn (§12.1b) | O(m · Π_k(n_k+1) · P̄) với P̄ = số tổ hợp c khả thi mỗi đoạn | O(Π_k(n_k+1)) mỗi lớp | Đa thức theo G khi 6 cỡ cố định nhưng bậc tới 6 → chặn bởi ngưỡng 10⁷ trạng thái |
| Bipartite matching (§12.2) | Σ_k O(n_k³) (Hungarian) | Σ_k O(n_k²) | Với n_k = 1.000: ~10⁹ phép toán một cỡ → dùng min-cost flow thưa khi n_k lớn |
| MCMF (§12.3) | SSP: O(F · E · log V), F ≤ G, V = G + 6Z + Z + 2, E = O(G·Z_g + 6Z + Z·J) | O(V + E) | Z_g = số khu khả thi của nhóm g; J = số khúc của chi phí lồi |
| CP_SAT_INTERVAL (§12.4) | Hàm mũ xấu nhất (có time limit) | O(G·R_g + N) biến | R_g = số hàng khả thi của nhóm; chỉ D1, EX-1 |
| PARETO_EPSILON (§12.5) | Q × thời gian ILP (Q = 25 mặc định, ×2 với bước lexicographic) | Như ILP | Thời gian cộng dồn, cần time limit mỗi lần giải |
| LARGEST_FIRST_GREEDY (§12.6) | Như greedy: O(G·log G + G·M·k) + sinh lại | O(N + G·M·k) | |
| Đánh giá (FEAT-GSO-019) | O(G + Z) | O(G) | Đọc runs đã lưu, không chạy lại solver |

### 7.1. Ước lượng số trạng thái DP (phép tính, không phải đo)

| Instance | n_k (k = 1..6) | Π(n_k + 1) | Chạy DP? |
|---|---|---|---|
| EX-1 (ví dụ đặc tả) | (0,0,0,1,0,1) | 4 | Có |
| D1 (20 nhóm) | ví dụ (5,9,2,3,1,0) | 6·10·3·4·2·1 = 1.440 | Có |
| D2 (100 nhóm) | ví dụ (25,45,10,15,3,2) | 26·46·11·16·4·3 ≈ 2,5 × 10⁶ | Có nếu m·Π ≤ 10⁷ (m nhỏ) — thường vượt với m ≈ vài trăm đoạn |
| D5 (1.000 nhóm) | ví dụ (250,450,100,150,30,20) | ≈ 1,1 × 10¹² | Không (`SKIPPED_TOO_LARGE`) — dùng MCMF/greedy cắt slot |

Kết luận thiết kế: DP chính xác chỉ khả thi cho dataset nhỏ; ở quy mô mục tiêu nghiên cứu (50.000 ghế), vai trò của DP là phân tích (`orphanFree`, `blockCapacity`) và tham chiếu trên D1–D2, còn MCMF/greedy/local search xử lý quy mô lớn.

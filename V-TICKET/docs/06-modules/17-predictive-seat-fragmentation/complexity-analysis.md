# Complexity Analysis — MOD-17 FRG

> Phân tích lý thuyết cho các hàm trong [algorithms.md](algorithms.md). Không chứa số đo thực tế — số đo sẽ do [benchmark-plan.md](benchmark-plan.md) thu thập.

## 1. Ký hiệu

| Ký hiệu | Ý nghĩa | Giá trị tham chiếu (thiết kế) |
|---|---|---|
| N | Số ghế có số của suất diễn | ≤ 50.000 (mục tiêu nghiên cứu) |
| R | Số hàng | ~500–2.000 |
| L_max | Độ dài hàng lớn nhất (số ghế) | ≤ 100 điển hình, giới hạn kiểm thử 500 |
| S | Số segment | ≤ N/2 + R (xấu nhất: xen kẽ trống/chiếm) |
| K | `order.max_tickets` | 6 |
| n_o | Số đơn `PAID` dùng cho phân bố nhóm | ≤ N |
| L_g | Tổng độ dài segment chứa ứng viên | ≤ 2·L_max (ứng viên tối đa 2 hàng) |
| Z | Số khu vực (section hoặc tier) | Hàng chục |
| m | Số phương án so sánh (API-FRG-018) | 2–10 |
| N_scope | Số ghế trong phạm vi tìm vị trí thay thế (một section hoặc một tier) | ≤ N |
| W | Số cửa sổ k ghế được xét khi tìm vị trí thay thế | ≤ N_scope |

## 2. Thời gian và bộ nhớ

| Thao tác | Baseline | Cải tiến | Bộ nhớ cải tiến | Ghi chú |
|---|---|---|---|---|
| Nạp trạng thái + adjacency | O(N) | O(N) (adjacency cache theo version → O(1) sau lần đầu) | `Uint8Array` N byte trạng thái + N byte adjacency ≈ 100 KB với 50.000 ghế | Tránh mảng đối tượng nặng |
| Tìm segment | O(Σ_r n_r²) ≤ O(R·L_max²) | O(N) | O(S) | Một lượt quét |
| Orphan | O(N) | O(S) | O(#orphan) | Suy từ segment |
| Phân bố nhóm | O(n_o) | O(n_o) (GROUP BY ở DB) + O(K) | O(K) | Tải chính ở DB, chạy trong tx read-only |
| Bảng E(L), P_full(L) | — | O(L_max·K) ≈ 600 phép tính cho L_max = 100 | O(L_max) | Tính một lần/snapshot |
| Forecast + ELR | O(S·L_max·K) nếu tính DP từng segment | O(S) tra bảng | O(S) | |
| Heatmap ghế | O(N) | O(N) | O(#ghế risk > 0) | Section: O(#section) |
| Toàn snapshot | O(R·L_max² + S·L_max·K) | **O(N + L_max·K + n_o)** | **O(N)** | Tuyến tính theo số ghế |
| `evaluateImpact` | Tính lại toàn suất O(N) | **O(L_g + |C|)** | O(L_g) | Không phụ thuộc N |
| SSA chấm M ứng viên | O(M·N) | O(M·L_max) | O(L_max) | M ≈ số cửa sổ trượt khả dĩ |
| Sinh đề xuất | O(S) | O(S + #rules) | O(#đề xuất) | |
| Năng lực nhóm 2–6 (`servableGroups`) | O(S·K) | O(S·K) — một lượt trên segment | O(K) + O(Z·K) theo khu vực | K = 6 nên thực chất O(S) |
| Hàng bị chia, tỷ lệ ghế đơn, `FI_zone` | O(S) | O(S) | O(R + Z) | Gộp vào lượt quét segment |
| So sánh m phương án | m × tính lại toàn suất O(N) | O(m·(L_g + K)) | O(m) | Cục bộ trên khoảng bị tách |
| Tìm vị trí thay thế | O(N_scope²) (tính lại chỉ số cho từng cửa sổ) | O(N_scope + W·K) | O(W) | Cửa sổ chỉ đổi khoảng chứa nó |
| Quyết định cảnh báo | — | O(Z·N_alert) | O(Z) | Đọc `summary.zones` của N_alert snapshot gần nhất |
| So sánh trước/sau | Tính lại từ `segments` O(N) | O(#chỉ số + Z) | O(Z) | Chỉ đọc `summary` |

## 3. Trường hợp xấu nhất

| Trường hợp | Ảnh hưởng | Biện pháp |
|---|---|---|
| Xen kẽ `.S.S.S` toàn venue | S ≈ N/2, mọi segment là orphan → JSONB `segments` lớn nhất | Nén theo hàng (start, len), heatmap chỉ ghế risk > 0; OD-FRG-03 bảng con nếu > 1 MB |
| Hàng rất dài (sân vận động, 500 ghế/hàng) | L_max lớn → bảng DP 3.000 phép tính, `evaluateImpact` O(500) | Vẫn nhỏ; benchmark D5 kiểm tra |
| Nhiều performance cùng mở bán | Snapshot tuần tự trên một worker | Song song theo performance; giới hạn concurrency job |
| Đọc 50.000 dòng `performance_seats` trong tx read-only | I/O DB là chi phí trội, không phải thuật toán | Chỉ chọn cột cần; index `(performance_id)` của BKG; cân nhắc read replica |

## 4. Kết luận lý thuyết

- Thuật toán tuyến tính theo N; chi phí thực tế dự kiến bị chi phối bởi I/O đọc tồn kho và serialize JSONB — cần đo (TC-FRG-041).
- `evaluateImpact` độc lập với kích thước venue, phù hợp làm tiêu chí trong vòng lặp chấm điểm của SSA (TC-FRG-042).
- Các chỉ số thêm theo đặc tả v2 (năng lực nhóm, khu vực, hàng bị chia) không đổi bậc của snapshot (vẫn O(N)); so sánh trước/sau không phụ thuộc N.
- Tìm vị trí thay thế tuyến tính theo số ghế của phạm vi — là phép tính đắt nhất trên đường tương tác của khách; cần đo (TC-FRG-072) trước khi chọn giới hạn phạm vi (OD-FRG-08).
- DP dùng số thực `float64`; sai số tích lũy với L ≤ 500 không đáng kể so với độ bất định của p_k và λ.

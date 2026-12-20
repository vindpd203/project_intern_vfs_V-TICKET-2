# Complexity Analysis — MOD-11 AI & Machine Learning (AIM)

> Phân tích lý thuyết + ước lượng quy mô dữ liệu theo **mục tiêu nghiên cứu** (50.000 ghế/sự kiện, 200.000 người truy cập khi mở bán, 50.000 người dùng đồng thời). Đây là phép tính trên giả định, **không phải kết quả đo**; số đo thật lấy từ [benchmark-plan.md](benchmark-plan.md).

## 1. Ký hiệu

| Ký hiệu | Ý nghĩa |
|---|---|
| n | Số dòng huấn luyện |
| m | Số feature |
| T | Số cây (GBM) |
| D | Độ sâu cây / số lá log |
| B | Số bin histogram (mặc định 255) |
| S | Số kịch bản Monte Carlo |
| ψ, t | Kích thước mẫu con, số cây (Isolation Forest) |
| U, I | Số khách, số sự kiện |
| k | Số cụm / số láng giềng giữ lại |
| N | Số lượt chờ trong phòng |

## 2. Bảng độ phức tạp

| Thuật toán | Huấn luyện (thời gian) | Bộ nhớ | Suy luận (mỗi đơn vị) | Ghi chú |
|---|---|---|---|---|
| Seasonal naive / template curve | O(n) | O(n) | O(1) | Template: O(G · H) lưu đường cong G nhóm × H mốc giờ |
| HistGBM quantile (×3 quantile) | O(3 · (n·m + T · D · B · m + T · n)) | O(n·m) (dữ liệu đã bin, 1 byte/ô) | O(3 · T · D) | Histogram + phép trừ histogram; n·m chi phối khi n lớn |
| Monte Carlo doanh thu / bán hết | — | O(S) | O(S · \|tiers\| · \|days\|) mỗi suất diễn | Dùng chung kịch bản A2/A3 |
| Velocity extrapolation | — | O(1) | O(1) | |
| Robust z-score | O(n·m) (median/MAD bằng selection O(n)) | O(n·m) | O(m) | |
| Isolation Forest | O(t · ψ log ψ) | O(t · ψ) | O(t · log ψ) | Không phụ thuộc n khi huấn luyện (lấy mẫu con) |
| Item-item co-occurrence | O(Σ_u \|H_u\|²) | O(I · k) sau khi giữ top-k | O(\|H_u\| · k) | \|H_u\| nhỏ (vài sự kiện/khách) nên rẻ |
| Content similarity | O(I · m) | O(I · m) | O(I_cand · m) | m = số chiều one-hot |
| Popularity | O(n) | O(I) | O(1) (tra bảng) | |
| RFM quintile | O(U log U) | O(U) | O(1) | Sắp xếp để lấy ngũ phân vị |
| k-means++ (k ∈ 3..8, n_init = 10) | O(6 · 10 · iters · U · k · m) | O(U · m) | O(k · m) | Silhouette O(U²) → tính trên mẫu 10.000 |
| Logistic regression (L-BFGS) | O(iters · n · m) | O(n · m) | O(m) | Tổng hợp phòng: O(N · m) |
| Hòa giải nhu cầu theo khu (A1+) | — | O(\|Z\| · \|T\|) | O(\|Z\|² · \|T\|) mỗi suất | Lặp phân bổ lại ≤ \|Z\| lần |
| Lưu lượng mở bán (A8) | Như HistGBM với n = số đợt bán | O(n·m) | O(3 · T · D) mỗi đợt | n nhỏ (hàng trăm đợt) |
| Gợi ý khu (A9a) | — | O(\|Z_p\|) | O(S_p) đếm khối liền kề trên snapshot S_p ghế, + O(\|Z_p\| log \|Z_p\|) sắp xếp | S_p ≤ 50.000 ghế; cache theo (p, q) ngắn hạn |
| Conditional logit (A9b) | O(iters · Σ_purchases \|choiceSet\| · m) | O(Σ \|choiceSet\| · m) | O(m) tra trọng số | Lấy mẫu tập lựa chọn (≤ 50 khối) để giới hạn chi phí |
| What-if khuyến mãi (A10) | — | O(S) | O(S · \|π\| · \|T\| · \|days\|) | \|π\| ≤ 15 |
| Log-log fixed effects (A11) | O(n · m²) (QR) × B bootstrap | O(n · m) | O(1) | B = 200 → chạy batch |
| Beta-Binomial show-up (A12) | O(n) | O(G) | O(1) | G nhóm thể loại |
| Quy tắc bất thường (A13) | — | O(K) khóa đếm trong cửa sổ | O(E_W) mỗi chu kỳ | E_W event trong cửa sổ |
| Giám sát & PSI (A14) | — | O(m · bins) | O(n_window + m · bins) mỗi version | Hằng ngày |
| Projection read model | — | O(\|facts\|) | O(1) UPSERT mỗi event | Replay O(\|event log\|) |
| Chạy báo cáo / xuất | — | Stream O(1) theo dòng (CSV/XLSX streaming); PDF O(r) | O(r) với r số dòng | Giới hạn r theo `report.max_rows.*` |

## 3. Ước lượng quy mô (giả định, chưa đo)

| Kịch bản | Phép tính | Kết quả ước lượng |
|---|---|---|
| Dòng huấn luyện nhu cầu (giờ) cho 1 suất | 5 hạng × 60 ngày × 24 giờ | 7.200 dòng |
| 200 suất mô phỏng | 200 × 7.200 | 1,44 triệu dòng × ~15 feature ≈ 21,6 triệu ô (≈ 22 MB sau binning 1 byte) |
| Event mô phỏng cho 1 sự kiện 50.000 ghế | ~50.000 vé + hold/release (giả định 3 event/vé) + queue (200.000 lượt × ~3 event) | ≈ 0,75 triệu event |
| 200 run mô phỏng như trên | 200 × 0,75 triệu | ≈ 150 triệu event — vượt mức thực tế cho một máy; benchmark dùng 10 triệu (TC-AIM-052) và ghi rõ |
| Monte Carlo 1.000 suất | 1.000 × S(1.000) × 5 × 60 | 3 × 10^8 phép tính — chạy vector hóa NumPy, ước lượng vài phút/lõi (cần đo) |
| Anomaly mỗi cửa sổ 15 phút | Thực thể hoạt động ≤ 200.000; t=200, ψ=256 → 200 × log₂256 = 1.600 bước/thực thể | ≈ 3,2 × 10^8 bước/cửa sổ — trong khả năng batch 5 phút nếu vector hóa (cần đo) |
| Abandonment phòng 200.000 lượt | N · m = 200.000 × 8 | 1,6 triệu phép nhân/phút — nhỏ; giới hạn thật là đọc snapshot hàng đợi |
| Co-occurrence | U = 100.000 khách × \|H_u\| ≈ 3 | ≈ 9 × 10^5 cặp — nhỏ |

## 4. Nút thắt dự kiến

1. **I/O trích xuất event log** (đọc hàng chục triệu dòng từ PostgreSQL) chi phối hơn thuật toán → trích xuất theo cửa sổ tăng dần, Parquet nén, chạy ngoài giờ mở bán.
2. **Silhouette O(U²)** → lấy mẫu.
3. **Monte Carlo** → vector hóa theo kịch bản, S có thể giảm về 500 nếu thời gian batch vượt mục tiêu.
4. **Snapshot hàng đợi** cho abandonment → đọc tổng hợp từ WRM thay vì từng lượt khi N rất lớn (lấy mẫu 10%).

## 5. So sánh baseline vs cải tiến (chi phí)

| Họ | Chi phí thêm của cải tiến so với baseline | Đáng không? |
|---|---|---|
| Nhu cầu | Huấn luyện O(T·n·m) vs O(n) | Chỉ khi WAPE giảm ≥ 5% (BR-AIM-010) |
| Bất thường | O(t log ψ)/thực thể vs O(m) | Khi F1 trên dữ liệu bot mô phỏng cao hơn rõ |
| Gợi ý | Ma trận top-k vs bảng đếm | Khi NDCG@10 tăng và coverage không giảm |
| Phân nhóm | k-means nhiều lần vs sắp xếp | Khi nhóm ổn định (ARI) và có ý nghĩa nghiệp vụ |
| Bỏ hàng đợi | Huấn luyện L-BFGS vs bảng tỷ lệ | Khi AUC cao hơn và hiệu chỉnh tốt |

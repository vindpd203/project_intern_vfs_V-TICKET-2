# Complexity Analysis — MOD-12 Adaptive Recovery Engine (RCV)

> Phân tích lý thuyết cho thuật toán ở [algorithms.md](algorithms.md). Mọi con số là **ước lượng số phép toán theo công thức**, không phải thời gian đo được. Thời gian thực sẽ đo trong [benchmark-plan.md](benchmark-plan.md).

## 1. Tham số quy mô (kịch bản lớn nhất — target)

| Ký hiệu | Ý nghĩa | Giá trị giả định |
|---|---|---|
| `N_seat` | Ghế của venue | 50.000 (target) |
| `N_aff` | Ghế SOLD bị ảnh hưởng | 5.000 (target) |
| `n̄` | Kích thước nhóm trung bình | 2,5 |
| `\|B\|` | Số affected booking | ≈ 2.000 |
| `\|B1\|` | Booking vé lẻ | ≈ 30% `\|B\|` ≈ 600 |
| `\|S\|` | Ghế thay thế khả dụng | ≤ 45.000 |
| `R`, `W` | Số hàng, ghế/hàng | ≈ 1.000, ≈ 50 |
| `K` | Ứng viên/booking | 20 (nhóm), 10 (vé lẻ) |
| `\|Z\|` | Zone (section × dải 5 hàng) | ≈ 400 |
| `Z_b` | Zone ứng viên/booking | 20 |

## 2. Thời gian

| Bước | Công thức | Ước lượng (kịch bản target) | Ghi chú |
|---|---|---|---|
| Lọc ghế + prefix sum mỗi hàng | O(N_seat) | 5·10⁴ | Một lần/plan |
| Sinh ứng viên (sliding window) | O(\|B\| · R_allowed · W) | 2.000 × 1.000 × 50 = 10⁸ (không cắt tỉa); ≈ 2·10⁷ khi chỉ quét 20 zone/booking | Cắt tỉa theo zone gần hạng gốc là bắt buộc |
| A1 Greedy | O(\|B\| · K · n̄) + regeneration | 2.000 × 20 × 2,5 = 10⁵ (+ regeneration ≤ chi phí sinh ứng viên) | Baseline luôn chạy |
| A2 Hungarian (rectangular n × m) | O(n² · m) mỗi phân vùng | n = 300, m = min(\|S_P\|, n·K) ≤ 3.000 → 2,7·10⁸ / phân vùng; 2 phân vùng cho 600 vé lẻ → 5,4·10⁸ | Không phân vùng: n = 5.000 vé lẻ, m = 45.000 → 1,1·10¹² — **không khả thi** trong 30 s |
| A3 MCMF (SSP + Dijkstra heap) | O(F · E · log V) | V ≈ 2.400, E ≈ \|B\|·(Z_b+1) + \|Z\| ≈ 4,4·10⁴; F ≤ \|B\| = 2.000 (augment theo nhóm) → 2.000 × 4,4·10⁴ × 11 ≈ 10⁹; xấu nhất F = N_aff = 5.000 → 2,4·10⁹ | Rủi ro R05 — cần capacity scaling hoặc nhiều augment/lần Dijkstra |
| Repair + đặt khối trong zone | O(Σ_z (g_z log g_z + rows_z · W)) | ≤ 10⁵ | First-fit decreasing |
| VERIFY + hash | O(N_aff log N_aff) | ≈ 6·10⁴ | Sắp xếp payload chuẩn hóa |
| Tính chi phí (FEAT-RCV-008/009) | O(\|B\|) | 2·10³ | |

Kết luận lý thuyết: với `N_aff ≤ 5.000`, tổng chi phí chủ đạo là MCMF (~10⁹) và Hungarian (~5·10⁸) — **có thể** vượt ngân sách 30 s trên một tiến trình Node.js; vì vậy SOLVE luôn có kết quả greedy trước và dùng deadline (BR-RCV-022). Kiểm chứng bằng PoC-06.

## 3. Bộ nhớ

| Cấu trúc | Công thức | Ước lượng |
|---|---|---|
| Trạng thái ghế + prefix sum | O(N_seat) | 50.000 × ~32 B ≈ 1,6 MB |
| Ứng viên | O(\|B\| · K · n̄) seat id (16 B) | 2.000 × 20 × 2,5 × 16 B ≈ 1,6 MB |
| Ma trận Hungarian (float64) | O(n · m) / phân vùng | 300 × 3.000 × 8 B ≈ 7,2 MB |
| Đồ thị MCMF | O(V + E) | 4,4·10⁴ cạnh × ~48 B ≈ 2,1 MB |
| 5 chiến lược song song | × 5 | ≈ 60 MB đỉnh — chấp nhận được cho một worker |

## 3a. Mở rộng đặc tả v2

| Bước | Công thức | Ước lượng (kịch bản target) | Ghi chú |
|---|---|---|---|
| Phạt phân mảnh `Orph_k` (§2.5) | O(W) mỗi khối, gộp vào lần quét sinh ứng viên | Không đổi bậc so với sinh ứng viên | Dùng prefix sum đã có |
| A4 chọn ghế đóng (§4.5) | O(N_seat + U log U) | 5·10⁴ + 10³ × 10 ≈ 6·10⁴ | U ≈ 1.000 hàng |
| Diff sơ đồ theo `seat_key` (§4.8) | O(N_seat) | 5·10⁴ × 2 version ≈ 10⁵ | Map băm |
| Tính lại tăng dần (§4.6) | O(\|B'\| · R_allowed · W + giải trên \|B'\|) | \|B'\| = 1 → ≈ 20 zone × 5 hàng × 50 = 5·10³ | Mỗi `REQUEST_ALTERNATIVE`; khóa theo plan nên tuần tự trong một plan |
| Ánh xạ phân vị khi đổi địa điểm (§4.7) | O(N_seat log N_seat) mỗi venue | 5·10⁴ × 16 ≈ 8·10⁵ | Sắp xếp `q` một lần/venue |

Kết luận: các mở rộng v2 không thay đổi bậc chi phí chủ đạo (MCMF, Hungarian). Rủi ro mới là **số lần** tính lại tăng dần khi nhiều khách cùng yêu cầu (tuần tự theo plan) — đo trong benchmark B-RCV-INC.

## 4. Độ nhạy tham số

| Tham số tăng | Ảnh hưởng | Biện pháp |
|---|---|---|
| `K` (ứng viên) | Greedy, Hungarian (m) tuyến tính | Giữ K ≤ 20; tăng chỉ khi optimality gap lớn |
| Kích thước phân vùng Hungarian `n` | Bậc ba | Giới hạn n ≤ 300 |
| `\|Z\|` (zone mịn hơn) | E và placement chính xác hơn | Dải 5 hàng là điểm khởi đầu |
| Tỷ lệ nhóm lớn | Repair thất bại nhiều hơn → fallback greedy | Theo dõi `rcv_solver_fallback_total` |

## 5. So sánh với phương án khác

| Phương án | Độ phức tạp | Nhận xét |
|---|---|---|
| Brute force mọi tổ hợp | O(Π_b \|K_b\|) — mũ | Chỉ dùng kiểm thử với ≤ 8 booking |
| ILP (OR-Tools CP-SAT) | Mũ trường hợp xấu; thực tế tốt với ≤ vài nghìn biến | Dùng đối chiếu offline (mindmap gốc (đánh số cũ) M17) |
| Auction algorithm / LAPJV thưa | ~O(n · m · log) thực tế tốt hơn Hungarian dày | Ứng viên thay thế A2 nếu PoC-06 cho thấy A2 chậm |

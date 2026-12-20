# Complexity Analysis — MOD-07 Dynamic Pricing Engine (PRC)

> Ký hiệu: `t` số vé/đơn (≤ 6), `m` số ứng viên ưu đãi (sau prefilter ≤ 12), `L` = `max_stack` (2), `k` số tier của performance, `h` số bản ghi lịch sử giá, `z` số khu của hạng, `P` số điểm giá của suất (≤ k·z), `S` số strategy bật (≤ 6), `n` số ghế, `o` số điều chỉnh ghế (≤ 5.000), `B` số dải giá phân tích, `T` số bước thời gian mô phỏng. Số liệu là **phân tích lý thuyết**, không phải số đo.

## 1. Bảng tổng hợp

| Thuật toán | Thời gian | Bộ nhớ | Ghi chú |
|---|---|---|---|
| A1 pipeline 1 tier | O(1) + O(segments + steps) ≤ O(15) | O(1) | Đọc tín hiệu tổng hợp là truy vấn đếm có index |
| A1 job 1 performance | O(k) tính + k truy vấn tín hiệu | O(k) | k ≈ 5–20 tier |
| A2 khóa giá | O(t) | O(t) | t ≤ 6 |
| A3 bộ đếm | O(1) + chờ khóa dòng | O(1) | Tranh chấp tuyến tính theo số tx đồng thời trên cùng promotion |
| A4 baseline | O(2^m · (m+1)^t · t) | O(m + t) | Chỉ làm oracle test |
| A4 cải tiến | O(C(m, ≤L) · (L+1)^t · t) | O(m + t) | Xem §2 |
| A4 greedy fallback | O(m log m + m · (L+1)^t · t) | O(m) | |
| A5 phân bổ | O(t log t) | O(t) | |
| Đọc giá hiện hành | O(log h) (index `created_at DESC`) hoặc O(1) cache | | |
| A6 một điểm giá | O(S · max(segments, steps)) | O(S) | Tín hiệu tổng hợp đọc một lần cho cả suất |
| A6 job một suất | O(P · S) tính + O(k + z·k) truy vấn đếm tổng hợp (gom theo hạng, khu bằng GROUP BY) | O(P) | P = 200 với 20 hạng × 10 khu |
| A6.1 hysteresis khu bán chậm | O(1) mỗi khu | O(1) | Trạng thái lấy từ `price_adjustments` gần nhất |
| A7 phân giải một ghế | O(1) (map) | O(o + rows + z) | |
| A7 tô màu toàn sơ đồ | O(n) | O(n) kết quả | n = 50.000 (mục tiêu nghiên cứu) |
| A8 chọn biến thể | O(v), v ≤ 3 | O(1) | |
| A9 chuyển đổi theo dải | O(L_c) gom + O(B) hồi quy | O(B) | L_c số lock trong khoảng; gom bằng SQL có index |
| A9 mô phỏng | O(T · P · S) | O(T · P) đường giá | T = số bước theo `evaluationInterval`; giới hạn mô phỏng nhanh → `PRC_SIMULATION_TOO_LARGE` |
| A9 dự báo baseline | O(T · P) | O(T) | |

## 2. Không gian tìm kiếm A4 (tính toán chính xác)

| m | L | Số tổ hợp Σ_{k=1..L} C(m,k) | Gán ITEM tối đa (L+1)^6 | Phép đánh giá tối đa (× t = 6) |
|---|---|---|---|---|
| 4 | 2 | 10 | 729 | 43.740 |
| 8 | 2 | 36 | 729 | 157.464 |
| 12 | 2 | 78 | 729 | 341.172 |
| 12 | 3 | 298 | 4.096 | 7.323.648 |
| 20 (không prefilter) | 2 | 210 | 729 | 918.540 |
| 12 (baseline 2^m) | — | 4.096 | 13⁶ = 4.826.809 | ≈ 1,19·10¹¹ |

Đây là cận trên trước khi cắt nhánh; tổ hợp vi phạm nhóm/stackable và nhánh bị chặn bởi UB không đi đến bước gán. Kết luận lý thuyết: với L = 2, m ≤ 12, khối lượng ≤ ~3,4·10⁵ phép tính cơ bản — phù hợp ngân sách 50 ms; L = 3 tăng ~21 lần → giữ L = 2 làm mặc định (BR-PRC-021).

## 3. Tải theo mục tiêu nghiên cứu

| Kịch bản (target) | Ước lượng lý thuyết |
|---|---|
| 50.000 người dùng đồng thời, giả định 10% tạo hold trong cùng phút | ~83 hold/s × 1 `lockPrices` (≤ 6 INSERT) |
| Khuyến mãi số lượng lớn (flash sale cấu hình ở MOD-02): 10.000 đơn tranh 1 promotion trong vài giây | 10.000 UPDATE tuần tự trên một dòng `pricing_usage_counters` — điểm nghẽn hot row; thời gian ≈ 10.000 × (thời gian giữ khóa) → phải đo (B-PRC-3) |
| Job giá động: 100 performance ON_SALE × 20 tier mỗi 5 phút | 2.000 lần pipeline + ≤ 2.000 INSERT / 5 phút — không đáng kể |
| Job chính sách: 100 suất × 200 điểm giá mỗi 5 phút | 20.000 lần A6 × ≤ 6 hệ số; ghi `price_adjustments` chỉ khi đề xuất khác giá hiện hành → số INSERT bị chặn bởi khoảng cách tối thiểu 900 s: ≤ 20.000 / 15 phút ở trường hợp xấu nhất |
| Tô màu sơ đồ 50.000 ghế khi giá đổi | O(n) mỗi lần đổi; đổi giá theo điểm giá ≤ 1 lần / 900 s → client nhận `price.changed` theo điểm giá và tô lại cục bộ |

## 4. Điểm nghẽn & giảm thiểu

| Điểm | Giảm thiểu |
|---|---|
| Hot row `pricing_usage_counters` (khuyến mãi số lượng lớn) | Giữ tx ngắn (reserve là câu lệnh cuối trước commit); đo; nếu cần: chia bộ đếm thành N dòng shard (thay đổi data model phải cập nhật domain model) |
| Truy vấn tín hiệu theo khu | GROUP BY `(ticket_tier_id, zone_id, status)` trên `performance_seats` có index; một truy vấn mỗi suất mỗi chu kỳ |
| Ứng viên nhiều | Prefilter + cảnh báo Organizer |
| Đọc giá hiện hành tần suất cao | Cache tiến trình 5 s + invalidate qua event |

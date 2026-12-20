# Complexity Analysis — MOD-16 Fair Access Engine (FAE)

> Ký hiệu: `n` số entry/queue entry, `S` cung vé, `K` số người trúng (K ≤ S), `C` số lớp (≤ 4), `B` batch size, `st` số stage (≤ 3). Giá trị quy mô dùng mục tiêu nghiên cứu (200.000 người truy cập, 50.000 đồng thời) — **target, chưa đạt**.

## 1. Bảng tổng hợp

| Thuật toán | Thời gian | Bộ nhớ | Ghi chú |
|---|---|---|---|
| A1 FIFO key | O(1) / entry | O(1) | Định dạng chuỗi |
| A2/A3 baseline roulette lặp | O(n·K) (mảng) hoặc O(n + K log n) (Fenwick) | O(n) | Phụ thuộc thứ tự lấy mẫu |
| A2/A3 Efraimidis–Spirakis (chọn) | O(n) băm + O(n log n) sort | O(n) | Có thể thay sort bằng heap top-K O(n log K) nếu chỉ cần người trúng; FAE cần rank toàn bộ cho danh sách chờ → sort đầy đủ |
| `entriesHash` | O(n log n) (ORDER BY `id` có index → O(n) đọc) | O(1) streaming | Băm streaming |
| A4 Time Window key | O(1) / entry (1 HMAC) | O(1) | |
| A5 planBatch | O(C log C) / chu kỳ | O(C) | C ≤ 4 → hằng số |
| A6 reserveQuota | O(1) + chờ khóa dòng | O(1) | Tranh chấp tuyến tính theo số transaction đồng thời cùng bucket |
| A7 Hybrid key | O(st) | O(st) | st ≤ 3 |
| A8 đôn hạng | O(log n) / suất (index) | O(1) | |
| Jain's index | O(m), m số cohort | O(m) | |
| Spearman ρ | O(n log n) (xếp hạng) | O(n) | Chỉ chạy offline/báo cáo |

## 2. Ước lượng tài nguyên ở mức target n = 200.000

| Hạng mục | Ước lượng lý thuyết | Cơ sở |
|---|---|---|
| Bộ nhớ entry trong tiến trình | ≈ 200.000 × ~100 B ≈ 20 MB (+ overhead object JS, ước ×3–5 → 60–100 MB) | id 16 B, key 8 B, qty, weight, rank, outcome; overhead V8 là giả định cần đo |
| Số HMAC | 200.000 | Mỗi entry 1 HMAC-SHA256 |
| Sort | ≈ n·log₂n ≈ 3,5 triệu so sánh | |
| Ghi DB | 200.000 UPDATE theo khối 5.000 → 40 câu lệnh | Trong 1 transaction |
| Gói kiểm chứng | ≈ 200.000 dòng NDJSON × ~150 B ≈ 30 MB | Phục vụ tĩnh sau công bố |

Đây là **ước lượng phân tích**, không phải số đo; số đo thực theo [benchmark-plan.md](benchmark-plan.md).

## 3. So sánh baseline vs cải tiến (lý thuyết)

| n | K | Roulette mảng O(n·K) | E–S O(n log n) |
|---|---|---|---|
| 10.000 | 2.000 | 2·10⁷ phép | ≈ 1,3·10⁵ phép |
| 200.000 | 20.000 | 4·10⁹ phép | ≈ 3,5·10⁶ phép |

Kết luận lý thuyết: baseline mảng không khả thi ở mức target; Fenwick khả thi nhưng không tất định theo entry → chọn E–S.

## 4. Điểm nghẽn tiềm năng

| Điểm | Lý do | Giảm thiểu |
|---|---|---|
| Hot row `quota_buckets` | Mọi hold của cohort cùng tranh một dòng | Đo trước; nếu cần chia N dòng shard (`bucket_id, shard`) và cộng tổng khi đọc |
| Transaction thực thi draw lớn | Giữ khóa lâu trên `draw_entries` | Draw chạy khi đăng ký đã đóng → không tranh chấp ghi; timeout 60 s |
| `getOrderingKey` gọi theo mỗi join (50.000 đồng thời — target) | Đường găng WRM | Thuần CPU + cache, không I/O |

## 5. Bổ sung theo đặc tả v2

| Thuật toán | Thời gian | Bộ nhớ | Ghi chú |
|---|---|---|---|
| `reservePurchaseAllowance` | O(1) UPDATE có điều kiện × tối đa 3 dòng (suất, sự kiện, đợt) | O(1) | Tranh chấp chỉ giữa các hold của **cùng tài khoản** — thấp hơn hot row quota |
| `checkSessionAdmission` | O(1) + tra hạn chế O(log r) | O(1) | r = số hạn chế của người dùng |
| A9 chấm điểm | O(k log k) | O(k) | k = số tín hiệu còn hiệu lực của (user, event), thường < 50 |
| A10 detector | O(m) mỗi event | O(m) | m = số event trong cửa sổ của key, đọc qua index `domain_events` |
| A11 Gini / top 1% / HHI | O(n log n) / O(n log K) / O(n) | O(n) | n = số tài khoản có mua; chạy khi đóng băng báo cáo, không trên đường găng |
| A12 vị trí cụm | O(log n) | O(1) | Index unique partial |
| A13 so sánh | O(p·m) | O(p·m) | p ≤ 6 chính sách, m chỉ số |

Ước lượng ở mức target 50.000 người dùng đồng thời (chưa đo): nếu mỗi người sinh trung bình 10 event liên quan đến detector trong đợt mở bán, consumer xử lý 500.000 event; với A10 đọc O(m) nhỏ mỗi event, điểm nghẽn dự kiến là truy vấn đếm trên `domain_events` — đó là lý do có quyết định mở D-FAE-05 (bảng bộ đếm riêng nếu đo thấy chậm).

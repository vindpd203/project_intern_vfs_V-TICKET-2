# Complexity Analysis — MOD-19 Event Digital Twin (TWN)

> Phân tích lý thuyết cho thuật toán trong [algorithms.md](algorithms.md). **Không có số đo** — số đo thực tế sẽ được ghi
> theo [benchmark-plan.md](benchmark-plan.md) khi có implementation.

## 1. Ký hiệu

| Ký hiệu | Ý nghĩa | Giá trị mục tiêu (nghiên cứu) |
|---|---|---|
| S | Số ghế | ≤ 50.000 |
| A | Số agent | ≤ 200.000 |
| e | Số sự kiện trung bình mỗi agent (đến, hàng đợi, chọn, hold, thanh toán/hết hạn…) | ước lượng 5–15 tùy cấu hình (chưa đo) |
| E | Tổng sự kiện = A·e + sự kiện định kỳ (KPI mỗi phút, sự cố) | |
| Q | Kích thước hàng đợi sự kiện tại một thời điểm (≤ số agent đang "sống" + timer) | ≤ A + số hold hoạt động |
| C_alloc(S, k) | Chi phí một lần gọi thư viện allocation cho nhóm k ghế | Theo [MOD-06 complexity](../06-smart-seat-allocation/complexity-analysis.md) |
| H | Horizon tính theo phút | ≤ 10.080 |
| P | Quy mô tập khách giả lập (= A) | ≤ 200.000 |
| N | Số replication của nhóm chạy lặp | 2–30 (đề xuất) |
| K | Số ứng viên trong phân tích quyết định | 1–4 |
| B | Số yêu cầu trong một cửa sổ `GSO_BATCH` | phụ thuộc cường độ đến × cửa sổ |

## 2. Thời gian

| Thành phần | Độ phức tạp | Ghi chú |
|---|---|---|
| Sinh lượt đến (thinning) | O(A · λ_max/λ_avg) | Tỷ lệ chấp nhận thấp khi λ(t) nhọn → nhiều ứng viên bị loại |
| Thao tác heap | O(E · log Q) | Mỗi sự kiện 1 pop + tối đa vài push |
| Chọn ghế | O(N_choice · C_alloc(S, k)) với N_choice ≤ A·(1 + số lần quay lại) | **Thành phần chi phối** khi C_alloc lớn (ví dụ quét sliding window O(S) mỗi lần) |
| Cập nhật trạng thái ghế | O(k) mỗi hold/release/sold | `Uint8Array` truy cập O(1) |
| Kiểm tra invariant mô hình | O(k) mỗi sự kiện (chỉ ghế bị đổi) + O(S) mỗi `KPI_SNAPSHOT` | Kiểm tra toàn bộ chỉ ở snapshot định kỳ |
| KPI snapshot | O(S) mỗi phút mô phỏng → O(S·H) | Với H lớn nên tăng bucket hoặc tính tăng dần |
| Hash | O(E) | SHA-256 tuyến tính theo kích thước bản ghi |
| Phân vị cuối run | O(A log A) | Sắp xếp toàn bộ mẫu |
| Fast-forward khi phục hồi | O(tiền tố đã chạy) | Không ghi DB nên nhanh hơn chạy gốc, nhưng vẫn cùng bậc |
| Sinh tập khách (v2) | O(P · log D) | D = số giá trị của phân phối rời rạc lớn nhất (tìm nhị phân trên bảng tích lũy); hash O(P) |
| Thay đổi sức chứa (v2) | O(số ghế được thay đổi) mỗi `CAPACITY_CHANGED` | Kiểm tra tĩnh khi lưu: O(số id trong cấu hình) với chỉ mục ghế theo id |
| `GSO_BATCH` (v2) | O(số cửa sổ · C_gso(S, B)) | C_gso theo [MOD-15 complexity](../15-global-seat-optimization/complexity-analysis.md); thay thế N_choice lời gọi C_alloc riêng lẻ |
| `fragmentationPenalty` (v2) | + O(C_frg) mỗi phương án được chấm | Hàm Δorphan cục bộ theo hàng của MOD-17 |
| Mô hình hoàn tiền (v2) | O(số đơn bị ảnh hưởng · (1 + C_alloc)) | Mỗi đơn tối đa một lần tìm ghế thay thế |
| Nhóm chạy lặp (v2) | N × chi phí một run | Chạy tuần tự trong một job — wall-clock tăng tuyến tính theo N |
| Phân tích quyết định (v2) | O(K · N + K · M) | M = số tiêu chí; chỉ đọc `kpi_summary`, không đọc event log; phân vị replication O(N log N) mỗi KPI |

Tổng: **O(E log Q + N_choice · C_alloc(S,k) + S·H + A log A)**.

## 3. Bộ nhớ

| Cấu trúc | Độ phức tạp | Ước lượng bậc (không phải số đo) |
|---|---|---|
| Trạng thái ghế | O(S) byte | 50.000 byte |
| Agent (struct-of-arrays: phân khúc, cỡ nhóm, ngân sách, trạng thái, hold) | O(A) | khoảng vài chục byte × 200.000 → bậc vài MB |
| Heap sự kiện | O(Q) | |
| Mẫu thời gian chờ cho phân vị | O(A) | |
| Lô event chờ ghi | O(batch) | 1.000–5.000 bản ghi |
| Cấu trúc nội bộ thư viện allocation (prefix sum, chỉ mục không gian) | Theo MOD-06/07 | |

## 4. I/O

| Hoạt động | Chi phí |
|---|---|
| Snapshot | Một lần đọc O(S) dòng `performance_seats` |
| Event log `FULL` | O(E) dòng INSERT — có thể vượt chi phí CPU của engine → lý do mặc định `SUMMARY` |
| Event log `SUMMARY` | O(H) dòng KPI + sự kiện sự cố |
| WebSocket | ≤ 2 message/giây, không phụ thuộc E |

## 5. Rủi ro hiệu năng

| Rủi ro | Biện pháp |
|---|---|
| C_alloc lớn với S = 50.000 khi mỗi agent gọi allocation | Dùng chỉ mục khối ghế trống liên tiếp theo hàng do thư viện allocation cung cấp; đo trong benchmark-plan (tầng TB-3) |
| Ghi DB chiếm ưu thế ở `FULL` | Ghi lô, COPY, partition; hạ cấp log (EC-TWN-008) |
| Fast-forward lâu với run dài | Chấp nhận cho lát đầu Phase 5; checkpoint trạng thái là quyết định mở |
| Nhóm chạy lặp 30 × quy mô mục tiêu vượt `simulation.max_wall_clock_minutes` | Timeout tính theo từng replication; khuyến nghị dùng quy mô nhỏ hơn hoặc N nhỏ hơn cho dự báo rủi ro; đo ở benchmark-plan B7 |
| R05 tối ưu quá thời gian | Engine truyền `timeoutMs` cho allocation; fallback greedy của thư viện được ghi lại như một sự kiện (tất định vì quyết định timeout dựa trên **đếm bước**, không dựa trên đồng hồ — yêu cầu với MOD-06/07 khi chạy trong mô phỏng) |

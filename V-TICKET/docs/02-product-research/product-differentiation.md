# Product Differentiation — V-TICKET 2.0

> Ánh xạ điểm khác biệt → module, kèm mức độ bằng chứng.
> **Trung thực về trạng thái:** chưa có điểm khác biệt nào được chứng minh. Mọi mục dưới đây là **tham vọng nghiên cứu** hoặc **thiết kế dự kiến**; trở thành "đã chứng minh" chỉ khi có kết quả PoC/benchmark có seed và cấu hình máy.
> Cơ sở so sánh: [feature-comparison.md](feature-comparison.md) (nguồn truy cập 20/12/2026).

## 1. Thang đánh giá

| Mức | Ý nghĩa |
|---|---|
| **Table stakes** | Năng lực phổ biến, bắt buộc có, không phải khác biệt |
| **Thiết kế khác biệt** | Có trên thị trường nhưng V-TICKET thiết kế cách khác, có lý do |
| **Tham vọng nghiên cứu** | Không tìm thấy công bố tương đương ở nền tảng đã khảo sát; cần PoC để chứng minh khả thi |
| **Đã chứng minh** | Có kết quả đo tái lập được — **hiện chưa có mục nào** |

## 2. Bản đồ khác biệt

| # | Điểm khác biệt | Module | So với thị trường (nguồn công khai) | Mức | Bằng chứng cần có để nâng mức | Phase |
|---|---|---|---|---|---|---|
| D1 | Không bao giờ báo "thành công" trước khi ghế `SOLD` gắn đơn `PAID`; thanh toán trễ được hoàn tự động, idempotent | BKG, PAY | Sự cố công khai tại VN cho thấy đơn đã xác nhận vẫn bị hủy | Thiết kế khác biệt | PoC-01, PoC-02: 10.000 request cùng một ghế → đúng 1 hold; webhook trùng → 1 payment `SUCCEEDED` | 2 |
| D2 | Phòng chờ gắn với tồn kho: ngừng cấp admission token khi không còn ghế, kiểm token trước thao tác ghi | WRM, BKG | Hàng đợi là table stakes (Queue-it, Smart Queue, Ticketbox) | Table stakes + thiết kế khác biệt | Load test k6 quy đổi; không có request ghi nào thiếu token | 2 |
| D3 | Pre-queue ngẫu nhiên + lottery + quota có audit, kết quả đã công bố bất biến | FAE | Queue-it có pre-queue ngẫu nhiên; Ticketmaster có Verified Fan | Thiết kế khác biệt | Kiểm định thống kê KPI-13 trên mô phỏng | 4 |
| D4 | Chọn k ghế liền nhau theo điểm đa tiêu chí (khoảng cách, góc nhìn, liền kề, giá, phân mảnh, accessibility), xếp nhóm không giới hạn trong một hàng | SSA | Eventbrite: best available gần một điểm, nhóm trong cùng hàng | Thiết kế khác biệt | PoC-04: chất lượng và latency vs brute force/greedy. Trọng số là đề xuất, chưa kiểm chứng với người mua thật. Ví dụ nhóm thích gần lối đi hơn trung tâm chưa được đo | 3 |
| D5 | Phân bổ toàn cục nhiều nhóm để giảm ghế lẻ | GSO | Không tìm thấy công bố tương đương | Tham vọng nghiên cứu | PoC-05: orphan rate GSO < greedy, đối chiếu ILP OR-Tools, cùng seed | 3 |
| D6 | Dự báo phân mảnh trước khi xảy ra | FRG | Không tìm thấy công bố tương đương | Tham vọng nghiên cứu | Backtest trên dữ liệu mô phỏng | 3 |
| D7 | Gợi ý ghế kèm giải thích theo từng tiêu chí | REC | SeatGeek Deal Score chấm giá trị listing 1–10, không thấy công bố giải thích theo tiêu chí | Thiết kế khác biệt | Tổng đóng góp tiêu chí = điểm; người dùng thử hiểu được lý do (khảo sát nhỏ) | 3 |
| D8 | Bản sao số đợt mở bán, tất định theo seed, dùng chung thư viện allocation | TWN | Không tìm thấy công bố tương đương | Tham vọng nghiên cứu | PoC-07: 2 lần chạy cùng seed → event log trùng hash (KPI-12) | 5 |
| D9 | Phục hồi sự cố: sinh phương án theo 5 chiến lược, dry-run (nội bộ/MOD-15 ở Phase 4, MOD-19 từ Phase 5), phê duyệt tách người qua engine MOD-01 (SOD-02), recovery offer có hạn và hành động mặc định | RCV | Không tìm thấy công bố về công cụ re-seating tự động | Tham vọng nghiên cứu | PoC-06: Greedy vs Hungarian vs Min-Cost Max-Flow cho 500–5.000 ghế (mục tiêu nghiên cứu) | 4 |
| D10 | Event log append-only, snapshot, replay, giao dịch bù trừ có phê duyệt | TTM | Không tìm thấy công bố tương đương (thường là công cụ nội bộ) | Thiết kế khác biệt | Replay tái dựng đúng trạng thái đơn sau chuỗi lỗi mô phỏng | 5 (event log từ 1) |
| D11 | Minh bạch giá: tổng tiền gồm phí từ đầu, khóa giá khi giữ ghế, lịch sử giá | PRC, BKG | Cơ quan quản lý (CMA, FTC) nêu lo ngại về minh bạch giá ở thị trường | Thiết kế khác biệt | Test: giá trong đơn = giá đã khóa; không có phí phát sinh ở bước cuối | 4 (bảng giá tĩnh, khóa giá cơ bản từ Phase 2 qua INV-010) |
| D12 | Bán lại có trần giá cấu hình (mặc định 1,10 × giá gốc) | RSL | AXS UK/ANZ trần 10%; DICE giá gốc | Table stakes | — | 4 |

## 3. Liên hệ với 8 module điểm nhấn của đặc tả v2

Đặc tả v2 §XI đề xuất 8 module điểm nhấn (RCV, GSO, TWN, MAP, FRG, TTM, SSA, FAE — chi tiết [product-vision.md §5](../01-overview/product-vision.md#5-tám-module-điểm-nhấn-đề-xuất-của-đặc-tả-v2-xi)). Danh sách này là **đề xuất về chiều sâu kỹ thuật và khả năng trình diễn**, không phải kết luận về tính độc quyền: chính đặc tả ghi rằng chưa thể kết luận chúng là tính năng độc quyền trên thị trường. Tương ứng với bảng trên: D9 (RCV), D5 (GSO), D8 (TWN), D6 (FRG), D10 (TTM), D4 (SSA), D3 (FAE); MAP (render và editor 50.000 ghế, PoC-03) là năng lực phổ biến trên thị trường, điểm nhấn nằm ở việc tự xây dựng, không phải ở khác biệt chức năng.

## 4. Những gì V-TICKET **không** tuyên bố

| Không tuyên bố | Lý do |
|---|---|
| "Chịu được 200.000 người truy cập / 50.000 người đồng thời" | Là mục tiêu nghiên cứu; benchmark một máy cho kết quả quy đổi (R07) |
| "Tốt hơn Ticketmaster/Ticketbox" | Không đo được hệ thống của đối thủ |
| "Đối thủ không có tính năng X" / "8 module điểm nhấn là độc quyền" | Chỉ biết là không tìm thấy thông tin công khai |
| "Chống bot hoàn toàn" | Chống bot thương mại nằm ngoài phạm vi |
| "Xử lý tiền thật an toàn" | Thanh toán mô phỏng |

## 5. Điểm khác biệt cốt lõi (thông điệp một câu)

> V-TICKET khác ở chỗ **cùng một thư viện thuật toán** vừa xếp ghế khi bán, vừa chạy mô phỏng trước khi bán, vừa tái xếp ghế khi sự cố — và mọi kết quả đều tái lập được bằng seed.

Điều kiện để thông điệp này đúng: hoàn thành PoC-04, PoC-05 (đầu Phase 3), PoC-06 (đầu Phase 4), PoC-07 (đầu Phase 5) với kết quả công bố trong MOD-13 LAB.

## 6. Liên kết

[product-vision.md](../01-overview/product-vision.md) §5 (8 module điểm nhấn đề xuất) · [swot-analysis.md](swot-analysis.md) · [algorithm-overview.md](../11-algorithms/algorithm-overview.md) · [module-overview.md](../06-modules/module-overview.md)

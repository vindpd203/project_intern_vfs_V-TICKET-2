# Business Model — V-TICKET 2.0

> **V-TICKET là dự án nghiên cứu thực tập.** Hệ thống không thu tiền thật, không kết nối cổng thanh toán thật; mọi giao dịch đi qua provider thanh toán mô phỏng (ADR-013) và ví mô phỏng.
> Mô hình doanh thu dưới đây là **giả thuyết** để: (1) thiết kế sổ cái kép và luồng tiền đúng cấu trúc, (2) có tham số cho mô phỏng doanh thu trong Digital Twin. Không phải kế hoạch kinh doanh.

## 1. Business Model Canvas (giả thuyết)

| Khối | Nội dung |
|---|---|
| Customer segments | (1) Ban tổ chức sự kiện có ghế đánh số (concert, sân khấu, thể thao) — khách trả tiền nền tảng; (2) người mua vé — người dùng cuối; (3) chủ địa điểm |
| Value propositions | BTC: bán không trùng ghế, giảm ghế lẻ, thử chính sách trước khi bán, xử lý sự cố có quy trình. Người mua: hàng đợi công bằng, ngồi cùng nhóm, đề nghị phục hồi rõ ràng. Xem [product-vision.md](../01-overview/product-vision.md) §3 |
| Channels | Customer portal (web), Organizer portal, Operations Center |
| Customer relationships | Tự phục vụ cho BTC; hỗ trợ vận hành (Operator) khi mở bán lớn và khi sự cố |
| Revenue streams | Giả thuyết — xem §2 |
| Key resources | Thư viện allocation, simulator, dữ liệu sơ đồ ghế, event log |
| Key activities | Vận hành đợt mở bán, tối ưu phân bổ, phục hồi sự cố, đối soát |
| Key partners | Cổng thanh toán (thực tế; **ngoài phạm vi** dự án), chủ địa điểm, BTC |
| Cost structure | Hạ tầng cho đỉnh tải mở bán, phí cổng thanh toán (thực tế), vận hành/hỗ trợ |

## 2. Dòng doanh thu giả thuyết

| # | Dòng doanh thu | Ai trả | Cách tính (tham số mô phỏng) | Ghi chú |
|---|---|---|---|---|
| R-1 | Phí dịch vụ trên mỗi vé bán | Người mua (cộng vào đơn) hoặc BTC (trừ vào tiền thu) — cấu hình theo sự kiện | `platform_fee = round(ticket_price × fee_rate) + fixed_fee` | `fee_rate`, `fixed_fee` là **tham số giả định** cho mô phỏng; không lấy từ số liệu thị trường |
| R-2 | Phí gói vận hành đợt mở bán lớn | BTC | Trọn gói theo suất diễn có bật WRM/FAE | Giả thuyết |
| R-3 | Phí dịch vụ phục hồi sự cố | BTC | Theo số khách được tái xếp | Giả thuyết; cần cân nhắc vì có thể tạo động cơ sai |
| R-4 | Phí giao dịch bán lại | Người bán/người mua lại | Phần trăm trên giá bán lại, trong trần `resale.max_price_ratio` | Phase 4 (MOD-10); chịu rủi ro pháp lý (kế hoạch cấm bán lại trên giá gốc tại Anh — xem [market-research.md](market-research.md)) |

Ràng buộc từ nghiên cứu thị trường: tổng tiền khách trả (gồm phí) phải hiển thị **ngay từ đầu**, không thêm phí ở bước cuối — tương ứng INV-010 và bài học từ cáo buộc của FTC (2025) về hiển thị giá thiếu phí.

## 3. Luồng tiền trong hệ thống (mô phỏng)

Ví dụ minh họa với tham số giả định (không phải số liệu thật): vé 1.000.000 VND, `fee_rate` = 5%, `fixed_fee` = 0, người mua trả phí.

| Bước | Bút toán (Nợ / Có) | Số tiền (VND) |
|---|---|---|
| Khách thanh toán đơn | Nợ `cash_clearing` / Có `customer_payable_holding` | 1.050.000 |
| Ghi nhận doanh thu vé cho BTC (khi vé phát hành) | Nợ `customer_payable_holding` / Có `organizer_payable` | 1.000.000 |
| Ghi nhận phí nền tảng | Nợ `customer_payable_holding` / Có `platform_fee_revenue` | 50.000 |
| Hoàn tiền toàn bộ (hủy sự kiện) | Bút toán đảo các dòng trên — không sửa/xóa posting (INV-003) | 1.050.000 |

Tên tài khoản sổ cái là minh họa; danh mục tài khoản chính thức do MOD-08 định nghĩa tại [data-model của PAY](../06-modules/08-wallet-payment/data-model.md). Chính sách có hoàn phí nền tảng khi hủy sự kiện hay không là **quyết định mở**.

## 4. Chi phí và giá trị đo được trong nghiên cứu

| Đại lượng | Cách đo trong V-TICKET | Module |
|---|---|---|
| Doanh thu dự kiến một suất diễn | Σ giá vé đã bán trong mô phỏng, theo kịch bản chính sách | TWN |
| Doanh thu mất do ghế lẻ | Số ghế lẻ cuối đợt × giá hạng vé tương ứng (KPI-07) | GSO, FRG |
| Chi phí phục hồi | Chênh lệch giá ghế thay thế + hoàn tiền + bồi hoàn theo chiến lược | RCV |
| Chi phí hạ tầng | Không đo (benchmark một máy, không có hóa đơn cloud) | — |

## 5. Những điều mô hình này **không** khẳng định

- Không ước tính quy mô thị trường hay doanh thu khả thi.
- Không so sánh mức phí với đối thủ (không có nguồn chính thức kiểm chứng được cho mức phí hiện hành).
- Không cam kết thương mại hóa.

Xem: [product-differentiation.md](product-differentiation.md) · [project-scope.md](../01-overview/project-scope.md)

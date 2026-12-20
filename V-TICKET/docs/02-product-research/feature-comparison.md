# Feature Comparison — V-TICKET 2.0

> So sánh năng lực công bố công khai của các nền tảng với **kế hoạch** của V-TICKET.
> Nguồn: mã `C1..C21` định nghĩa tại [competitor-analysis.md](competitor-analysis.md) §4, truy cập 20/12/2026.
> "Không tìm thấy thông tin công khai" (viết tắt **KTT** trong bảng) nghĩa là không thấy trong nguồn đã khảo sát — **không** khẳng định đối thủ không có.
> Cột V-TICKET là **kế hoạch** (⬜ Not Started), không phải tính năng đã có; nhãn `[Phase N]` là phase chính thức của module theo đặc tả v2 §X ([roadmap.md](../17-planning/roadmap.md)).

## 1. Bảng so sánh chính

| Năng lực | Ticketmaster | SeatGeek | AXS | Eventbrite | DICE | Queue-it | Ticketbox | V-TICKET (kế hoạch) |
|---|---|---|---|---|---|---|---|---|
| Phòng chờ ảo / hàng đợi | Có — Smart Queue, phát hiện bot [C1] | KTT | KTT | KTT | KTT (waiting list của DICE là trao lại vé, không phải hàng đợi tải) | Có — sản phẩm lõi [C16] | Có — hàng đợi trực tuyến, 10 phút mua sau khi vào [C19] | WRM [Phase 2] |
| Pre-queue ngẫu nhiên khi đến giờ | KTT | KTT | KTT | KTT | KTT | Có [C16] | KTT | WRM + FAE [Phase 4] |
| Đăng ký trước / chọn người được mua | Có — Verified Fan [C2] | KTT | KTT | KTT | KTT | KTT | KTT | FAE lottery [Phase 4] |
| Chọn ghế trên sơ đồ | Có — xem toàn bộ sơ đồ khi đến lượt [C1] | KTT | KTT | Có — reserved seating [C13] | KTT | Không thuộc phạm vi | Chọn theo khu vực [C21]; ghế đánh số KTT | MAP [Phase 1] + BKG [Phase 2], Canvas 2D |
| Best available (hệ thống chọn ghế) | KTT | KTT | KTT | Có — gần điểm "con mắt" do BTC đặt [C13] | KTT | Không thuộc phạm vi | KTT | SSA đa tiêu chí, 8 chế độ chọn ghế [Phase 3] |
| Xếp nhóm ghế liền nhau | KTT | KTT | KTT | Có — trong cùng một hàng [C14] | KTT | Không thuộc phạm vi | KTT | SSA (một nhóm), GSO (nhiều nhóm) [Phase 3] |
| Chấm điểm/giải thích ghế | KTT | Deal Score 1–10 cho giá trị listing [C8], [C9] | KTT | KTT | KTT | Không thuộc phạm vi | KTT | REC — điểm + đóng góp từng tiêu chí [Phase 3] |
| Định giá động / theo thị trường | Có — Official Platinum "market-based pricing" [C3] | KTT | KTT | KTT | KTT | Không thuộc phạm vi | KTT | PRC [Phase 4], có khóa giá; bảng giá tĩnh từ Phase 2 |
| Bán lại chính thức | Có [C7] | Có — marketplace [C10] | Có — AXS Official Resale, trần 10% (UK/ANZ) [C11], [C12] | KTT | Có — waiting list giá gốc [C15] | Không thuộc phạm vi | KTT (BlackPink 2023 cấm bán lại theo chính sách sự kiện [C20]) | RSL, trần 1,10 × giá gốc [Phase 4] |
| Giới hạn vé/tài khoản | Có — FTC cáo buộc việc thực thi không nghiêm [C6] | KTT | KTT | KTT | KTT | Không thuộc phạm vi | Có — 4 vé/tài khoản [C19], [C20] | `order.max_tickets` = 6, thực thi ở server [Phase 2] |
| Tái xếp ghế / phục hồi khi sự cố | KTT | KTT | KTT | KTT | KTT | Không thuộc phạm vi | KTT | RCV [Phase 4] |
| Mô phỏng đợt mở bán / chính sách | KTT | KTT | KTT | KTT | KTT | KTT | KTT | TWN [Phase 5] |
| Truy vết / replay giao dịch | KTT | KTT | KTT | KTT | KTT | KTT | KTT | TTM [Phase 5]; event log từ Phase 1 |

## 2. Đọc bảng

| Nhận xét | Hàm ý |
|---|---|
| Hàng đợi và bán lại là năng lực **phổ biến**, có tài liệu công khai | V-TICKET không coi WRM, RSL là điểm khác biệt; làm WRM ở Phase 2, RSL ở Phase 4 |
| Best available và xếp nhóm có ở Eventbrite nhưng giới hạn trong một hàng | SSA/GSO là cơ hội khác biệt **nếu** chứng minh được tốt hơn baseline (PoC-04/05) |
| Không thấy công bố về tái xếp ghế, mô phỏng, replay ở mọi nền tảng | RCV, TWN, TTM là hướng nghiên cứu ít cạnh tranh — nhưng cũng có thể do đối thủ làm nội bộ không công bố |
| Định giá động đang bị giám sát pháp lý | PRC phải ưu tiên minh bạch hơn tối đa doanh thu |

## 3. Giới hạn so sánh

- Chỉ so năng lực **được công bố**; không thử nghiệm sản phẩm thật, không đo hiệu năng đối thủ.
- Một số help center chặn truy cập tự động (C1, C13); nội dung dựa trên trích dẫn chỉ mục tìm kiếm.
- Thông tin DICE lấy từ nguồn thứ cấp (BTC dùng DICE), cần xác minh lại với help center DICE khi có thể.

Xem: [competitor-analysis.md](competitor-analysis.md) · [product-differentiation.md](product-differentiation.md)

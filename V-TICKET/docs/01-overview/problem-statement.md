# Problem Statement — V-TICKET 2.0

> Bảy vấn đề lấy từ nhánh **"Why — Vấn đề"** của [mindmap gốc](../mindmap/v-ticket.md).
> Mỗi vấn đề có bằng chứng công khai (nếu tìm được), tác động và module giải quyết.
> Mã `VĐ-NN` chỉ dùng nội bộ file này để tham chiếu; rủi ro dự án dùng `RISK-NNN` tại [risk-management.md](../17-planning/risk-management.md).
> Nguồn truy cập ngày 20/12/2026. Khi không có số liệu kiểm chứng được, tài liệu ghi rõ **"giả thuyết"**.

## 1. Tổng quan

| Mã | Vấn đề (mindmap) | Loại bằng chứng | Module giải quyết chính | Rủi ro mindmap liên quan |
|---|---|---|---|---|
| VĐ-01 | Tải đột biến khi mở bán | Sự cố công khai (VN + quốc tế) | WRM, FAE, LAB | R07 |
| VĐ-02 | Tranh chấp ghế, nguy cơ bán trùng | Sự cố công khai (VN) — nguyên nhân kỹ thuật chưa công bố | BKG, PAY | R02, R03 |
| VĐ-03 | Nhóm không có ghế liền nhau | Tài liệu sản phẩm đối thủ | SSA, REC | R05 |
| VĐ-04 | Ghế lẻ làm giảm doanh thu | Giả thuyết (chưa tìm thấy số liệu công khai) | GSO, FRG | R05 |
| VĐ-05 | Chính sách bán dựa trên cảm tính | Báo cáo cơ quan quản lý về minh bạch giá | TWN, PRC | — |
| VĐ-06 | Sự cố sát giờ diễn xử lý thủ công | Không tìm thấy công cụ công khai ở đối thủ | RCV | — |
| VĐ-07 | Giao dịch dở dang khó truy vết | Sự cố công khai (VN) | TTM, PAY | R03 |

## 2. Chi tiết từng vấn đề

### VĐ-01 — Tải đột biến khi mở bán

| Mục | Nội dung |
|---|---|
| Mô tả | Lượng truy cập tại thời điểm mở bán gấp nhiều lần sức chứa ghế và sức chịu tải hệ thống; người dùng F5 liên tục làm tải tăng thêm |
| Bằng chứng | (1) BlackPink Hà Nội, mở bán 12:00 ngày 07/07/2023 trên Ticketbox: trang lỗi "Error_general_message", hệ thống trở lại sau khoảng 10 phút [N1]. (2) Concert "Anh trai vượt ngàn chông gai" Hà Nội, mở bán 10:00 ngày 12/11/2024 trên Ticketbox: web sập ngay khi mở bán, BTC cho biết khoảng 150.000 người chờ, vé hết sau khoảng 40 phút [N2]. (3) Ticketmaster, presale Taylor Swift Eras Tour 15/11/2022: Ticketmaster công bố 3,5 tỷ system request, gấp 4 lần đỉnh trước đó, do bot và người không có mã mời [N3] |
| Tác động | Người mua mất cơ hội vì lỗi kỹ thuật thay vì vì hết vé; mất uy tín BTC và nền tảng; tải lỗi lan sang luồng thanh toán |
| Module | MOD-05 WRM (phòng chờ, admission token, điều tiết tốc độ vào), MOD-16 FAE (pre-queue ngẫu nhiên, lottery, chống bot), MOD-13 LAB (kiểm thử tải k6 theo mục tiêu nghiên cứu 200.000 lượt truy cập) |
| Chỉ số theo dõi | Tỷ lệ request lỗi 5xx trong 10 phút đầu mở bán; thời gian chờ trung vị trong hàng đợi (đo trong benchmark, chưa có số) |

### VĐ-02 — Tranh chấp ghế, nguy cơ bán trùng

| Mục | Nội dung |
|---|---|
| Mô tả | Nhiều người cùng chọn một ghế/khu trong cùng một giây; nếu kiểm tra và ghi trạng thái không nguyên tử, hai đơn có thể cùng "thành công" |
| Bằng chứng | Đợt mở bán 12/11/2024, một số khách đã được xác nhận đặt và thanh toán sau đó nhận email Ticketbox: "đơn hàng của quý khách chưa thành công vì hết vé trong khu vực đã chọn", kèm cam kết hoàn tiền [N4]. **Nguyên nhân kỹ thuật không được công bố** — V-TICKET không suy diễn đây là lỗi bán trùng, chỉ ghi nhận hệ quả: trạng thái hiển thị cho khách không nhất quán với tồn kho |
| Tác động | Khách mất tiền tạm thời và mất cơ hội mua lại; khiếu nại; với ghế đánh số, bán trùng gây xung đột tại cổng |
| Module | MOD-04 BKG (hold có TTL, cập nhật có điều kiện `WHERE status='AVAILABLE'`, INV-001, INV-002), MOD-08 PAY (INV-004, Idempotency-Key) |
| Chỉ số theo dõi | Double-sell count = 0; số đơn "thanh toán xong nhưng không có ghế" = 0 |

### VĐ-03 — Nhóm không có ghế liền nhau

| Mục | Nội dung |
|---|---|
| Mô tả | Khách đi 3–6 người phải tự dò sơ đồ; khi còn nhiều ghế trống rải rác vẫn không tìm được k ghế cạnh nhau |
| Bằng chứng | Trợ giúp Eventbrite mô tả "best available" tìm nhóm ghế cho cả đơn **chỉ khi các ghế cùng một hàng** [N5] — cho thấy bài toán được thừa nhận và lời giải phổ biến còn đơn giản. Chưa tìm thấy số liệu công khai về tỷ lệ nhóm bị tách |
| Tác động | Nhóm bỏ mua hoặc mua tách; trải nghiệm kém với vé giá cao |
| Module | MOD-06 SSA (k ghế liền nhau, chấm điểm đa tiêu chí), MOD-18 REC (giải thích gợi ý) |
| Chỉ số theo dõi | Group satisfaction rate (tỷ lệ nhóm được xếp liền nhau) |

### VĐ-04 — Ghế lẻ làm giảm doanh thu

| Mục | Nội dung |
|---|---|
| Mô tả | Chọn ghế tự do và phân bổ tham lam để lại các ghế đơn kẹt giữa hai ghế đã bán; ghế lẻ khó bán cho nhóm và thường còn lại cuối đợt |
| Bằng chứng | **Giả thuyết** — chưa tìm thấy số liệu công khai về tỷ lệ ghế lẻ trên các nền tảng. V-TICKET sẽ đo orphan seat rate trên dữ liệu mô phỏng |
| Tác động | Giảm lấp đầy và doanh thu; BTC phải giảm giá cuối đợt |
| Module | MOD-15 GSO (phân bổ lô, giảm ghế lẻ), MOD-17 FRG (dự báo phân mảnh) |
| Chỉ số theo dõi | Orphan seat rate, occupancy rate — so với baseline greedy trên cùng seed |

### VĐ-05 — Chính sách bán dựa trên cảm tính

| Mục | Nội dung |
|---|---|
| Mô tả | Giá, hạng vé, lịch mở bán, giới hạn vé/đơn được quyết định trước đợt bán mà không có công cụ thử nghiệm; điều chỉnh giá trong đợt bán dễ gây phản ứng |
| Bằng chứng | Sau đợt bán vé Oasis (2024), CMA (Anh) điều tra Ticketmaster; kết luận không tìm thấy bằng chứng dùng định giá thuật toán theo thời gian thực nhưng **có lo ngại về minh bạch giá**; Ticketmaster cam kết hiển thị giá rõ hơn [N6] |
| Tác động | Định giá sai làm hoặc mất doanh thu hoặc mất lòng khách; chính sách không minh bạch có rủi ro pháp lý |
| Module | MOD-19 TWN (chạy thử chính sách trên bản sao số), MOD-07 PRC (bảng giá, lịch sử giá, khóa giá khi đã giữ ghế) |
| Chỉ số theo dõi | Sai lệch dự báo lấp đầy/doanh thu của mô phỏng so với kết quả đợt bán mô phỏng tham chiếu |

### VĐ-06 — Sự cố sát giờ diễn xử lý thủ công

| Mục | Nội dung |
|---|---|
| Mô tả | Khu ghế bị đóng (hỏng kết cấu, đổi thiết kế sân khấu, an ninh) khi vé đã bán: phải tìm ghế thay thế cho hàng trăm khách, giữ nhóm, thông báo, hoàn tiền phần chênh lệch |
| Bằng chứng | Không tìm thấy thông tin công khai về công cụ tự động tái xếp ghế (re-seating) ở các nền tảng đã khảo sát ([feature-comparison.md](../02-product-research/feature-comparison.md)). Chưa tìm thấy số liệu công khai về tần suất sự cố loại này — **giả thuyết** dựa trên nhánh Recovery của mindmap |
| Tác động | Thời gian xử lý dài, dễ sai sót (gán trùng ghế thay thế), khách bị tách nhóm, chi phí bồi hoàn không kiểm soát |
| Module | MOD-12 RCV (impact analysis, 5 chiến lược, phê duyệt qua engine MOD-01 theo SOD-02, recovery offer), MOD-15 GSO (tối ưu tái phân bổ, dry-run), MOD-19 TWN (mô phỏng phương án, từ Phase 5) |
| Chỉ số theo dõi | Tỷ lệ khách được tái phân bổ; tỷ lệ nhóm giữ nguyên; thời gian sinh phương án cho 500–5.000 ghế (mục tiêu nghiên cứu) |

### VĐ-07 — Giao dịch dở dang khó truy vết

| Mục | Nội dung |
|---|---|
| Mô tả | Thanh toán thành công nhưng đơn hủy, hoặc hold hết hạn đúng lúc cổng thanh toán phản hồi; tiền hoàn bị treo; không tái dựng được chuỗi sự kiện |
| Bằng chứng | Bài viết về show "Anh Trai Say Hi" ghi nhận khách bị hủy vé và tiền hoàn bị treo trong ví điện tử nhiều giờ, khiến không kịp mua lại [N4] |
| Tác động | Khiếu nại tài chính, sai lệch đối soát, không chứng minh được hệ thống đã xử lý đúng |
| Module | MOD-20 TTM (event log append-only, snapshot, replay, giao dịch bù trừ), MOD-08 PAY (sổ cái kép, đối soát, refund idempotent) |
| Chỉ số theo dõi | Số giao dịch không cân sổ cái = 0; số thanh toán `SUCCEEDED` không gắn đơn `PAID` sau đối soát = 0 |

## 3. Problem statement tổng hợp

> Các đợt mở bán vé có ghế đánh số tại Việt Nam và quốc tế cho thấy hệ thống bán vé thường **quá tải khi mở bán**, **trạng thái đơn không nhất quán với tồn kho**, và **hoàn tiền/sự cố được xử lý thủ công**. Ban tổ chức thiếu công cụ để **xếp nhóm ngồi liền nhau, giảm ghế lẻ** và **thử chính sách trước khi bán**. V-TICKET nghiên cứu một hệ thống giải đồng thời các vấn đề này, đo bằng chỉ số có thể tái lập.

## 4. Nguồn (truy cập 20/12/2026)

| Mã | Nguồn | URL |
|---|---|---|
| N1 | Thương Gia Online — Ticketbox: trang bán vé concert BlackPink sập ngay sau khi mở bán (07/07/2023) | https://thuonggiaonline.vn/ticketbox-trang-ban-ve-concert-blackpink-sap-ngay-sau-khi-mo-ban-cac-hang-ve-vip-deu-da-sold-out-post58985.html |
| N2 | VTC News — Web bán vé concert "Anh trai vượt ngàn chông gai" sập vì quá tải (12/11/2024) | https://vtcnews.vn/vua-mo-ban-web-ban-ve-concert-anh-trai-vuot-ngan-chong-gai-sap-vi-qua-tai-ar906911.html |
| N3 | Stereogum — Ticketmaster apologizes to Taylor Swift fans and explains what happened (trích tuyên bố của Ticketmaster; bài gốc trên blog Ticketmaster đã bị gỡ) | https://stereogum.com/2206610/ticketmaster-apologizes-to-taylor-swift-fans-and-explains-what-happened/news |
| N4 | Hoa Học Trò (Tiền Phong) — Được xác nhận mua vé thành công vẫn "mất lượt"? | https://hoahoctro.tienphong.vn/gai-con-va-kiep-nan-du-concert-duoc-xac-nhan-mua-ve-thanh-cong-van-mat-luot-post1690906.tpo |
| N5 | Eventbrite Help — "If multiple reserved seating tickets are needed, will the best available seat function place them together?" | https://www.eventbrite.ca/support/articles/en_US/Q_A/if-multiple-reserved-seating-tickets-are-needed-will-the-best-available-seat-function-place-them-together?lg=en_CA |
| N6 | GOV.UK — Government response to the call for evidence on pricing practices in the live events sector | https://www.gov.uk/government/calls-for-evidence/putting-fans-first-call-for-evidence-on-pricing-practices-in-the-live-events-sector/outcome/government-response-to-the-call-for-evidence-on-pricing-practices-in-the-live-events-sector |

Phân tích thị trường đầy đủ: [market-research.md](../02-product-research/market-research.md).

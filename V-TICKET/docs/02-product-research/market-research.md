# Market Research — V-TICKET 2.0

> Nghiên cứu bối cảnh thị trường bán vé sự kiện có ghế, tập trung các xu hướng ảnh hưởng thiết kế V-TICKET.
> **Phương pháp:** chỉ dùng nguồn công khai, ưu tiên nguồn chính thức (help center, thông cáo của cơ quan nhà nước, tuyên bố của doanh nghiệp). Mọi nguồn truy cập ngày **20/12/2026**.
> **Không** tự ước lượng quy mô thị trường. Số liệu không kiểm chứng được được ghi "chưa kiểm chứng" hoặc bỏ.
> V-TICKET là dự án nghiên cứu thực tập; tài liệu này phục vụ định hướng thiết kế, không phải nghiên cứu thị trường thương mại.

## 1. Phạm vi nghiên cứu

| Câu hỏi | Mục đích cho V-TICKET |
|---|---|
| Các sự cố mở bán gần đây cho thấy điểm yếu kỹ thuật nào? | Xác định yêu cầu cho BKG, WRM, PAY |
| Nền tảng lớn giải bài toán tải đột biến và bot thế nào? | Thiết kế WRM, FAE |
| Xu hướng giá và bán lại, cơ quan quản lý phản ứng ra sao? | Giới hạn phạm vi PRC, RSL |
| Thị trường Việt Nam có đặc điểm gì? | Persona, chính sách mặc định (max vé/đơn, hold TTL) |

## 2. Thị trường Việt Nam

| Phát hiện | Chi tiết | Mức tin cậy | Nguồn |
|---|---|---|---|
| Ticketbox là nền tảng phân phối vé lâu đời | Khởi đầu với tên Keewi, đổi tên Ticketbox năm 2013; Tiki mua lại năm 2019 | Báo chí chính thống | [M1] |
| Quy mô thị trường vé sự kiện VN | Tiki công bố khi mua Ticketbox (2019) rằng thị trường vé sự kiện (phim, nhạc, kịch, thể thao) khoảng 200 triệu USD năm 2019, vé phim chiếm khoảng 80% | **Chưa kiểm chứng độc lập** — là ước tính của bên mua, năm 2019 | [M1] |
| Concert quy mô lớn gây quá tải khi mở bán | BlackPink Hà Nội (07/07/2023): trang lỗi khoảng 10 phút; giới hạn 4 vé/tài khoản; vé không được bán lại/chuyển nhượng | Báo chí | [M2] |
| Hàng đợi trực tuyến vẫn không ngăn được sập | "Anh trai vượt ngàn chông gai" (12/11/2024): web sập ngay khi mở bán, khoảng 150.000 người chờ (theo BTC), mỗi người có 10 phút để mua sau khi vào, vé hết sau khoảng 40 phút; giới hạn 4 vé/tài khoản | Báo chí | [M3] |
| Trạng thái đơn không nhất quán | Khách được xác nhận và đã thanh toán sau đó nhận email "hết vé trong khu vực đã chọn", được hoàn tiền; với show "Anh Trai Say Hi", tiền hoàn bị treo trong ví điện tử nhiều giờ | Báo chí; nguyên nhân kỹ thuật không công bố | [M4] |

**Hàm ý cho V-TICKET:**

- Giới hạn vé/tài khoản và thời hạn mua sau khi vào là thông lệ ở VN (4 vé, 10 phút trong các ví dụ) → V-TICKET để `order.max_tickets` (mặc định 6) và `hold.ttl_seconds` (mặc định 300) là **configurable policy** theo sự kiện.
- Chỉ thông báo "thành công" khi ghế đã ở trạng thái `SOLD` gắn đơn `PAID`; nếu thanh toán đến sau khi hold hết hạn thì hoàn tiền tự động, idempotent và có đối soát (PAY, TTM).
- Thông tin hàng đợi phải cập nhật được (WebSocket `queue.position_updated`) — phản ánh phàn nàn "số thứ tự đứng yên" trong [M3]/[M4].

## 3. Thị trường quốc tế — các sự kiện và xu hướng chính

| Xu hướng | Bằng chứng | Nguồn | Hàm ý cho V-TICKET |
|---|---|---|---|
| Tải đột biến do bot và người không có quyền mua | Ticketmaster (presale Eras Tour, 11/2022): 3,5 tỷ system request, gấp 4 lần đỉnh trước; tuyên bố nguyên nhân gồm bot và người không có mã mời; hủy đợt bán công khai sau đó | [M5] | Kiểm tra admission token **trước** mọi thao tác tốn tài nguyên; mô phỏng bot trong TWN |
| Đăng ký trước + lựa chọn người mua | Ticketmaster Verified Fan: đăng ký theo từng tour, chỉ một phần người đăng ký nhận mã (theo tuyên bố trong [M5]: 3,5 triệu đăng ký, 1,5 triệu được mời, 2 triệu vào danh sách chờ) | [M5] | FAE: lottery có audit, kết quả bất biến (Phase 4) |
| Phòng chờ ảo là sản phẩm thương mại | Queue-it: chuyển hướng người dùng vào hàng đợi, xáo ngẫu nhiên pre-queue khi đến giờ, sau đó FIFO, cấp token, cho chủ site đặt tốc độ người vào/phút | [M6] | WRM sao chép mô hình pre-queue ngẫu nhiên + FIFO + token + outflow rate |
| Hàng đợi tích hợp của nền tảng | Ticketmaster Smart Queue: hàng đợi ảo phát hiện bot, đến lượt thì xem toàn bộ sơ đồ ghế; khuyến nghị vào trước 15 phút; không tự refresh | [M7] | Hướng dẫn UX: không refresh, hiển thị trạng thái tự cập nhật |
| Giá theo thị trường và giám sát của cơ quan quản lý | Ticketmaster Official Platinum được mô tả là "market-based pricing"; CMA (Anh) điều tra đợt bán Oasis, không tìm thấy bằng chứng định giá thuật toán thời gian thực nhưng có lo ngại minh bạch; Ticketmaster cam kết thay đổi | [M8], [M9] | PRC (Phase 4; bảng giá tĩnh từ Phase 2): giá công bố trước, có `price_history`, khóa giá khi hold; không đổi giá trong lúc khách đang thanh toán |
| Kiểm soát bán lại | Chính phủ Anh (11/2025) công bố kế hoạch cấm bán lại vé cao hơn giá gốc; AXS (UK/ANZ) giới hạn bán lại không quá 10% trên giá đã trả; DICE chỉ trao lại vé qua danh sách chờ với giá gốc | [M10], [M11], [M12] | RSL (Phase 4): `resale.max_price_ratio` mặc định 1,10 — nhất quán với thông lệ trần giá |
| Pháp lý về độc quyền và đầu cơ | DOJ cùng nhiều bang kiện Live Nation-Ticketmaster (05/2024) với cáo buộc độc quyền; FTC kiện (09/2025) với cáo buộc dung túng đầu cơ dùng nhiều tài khoản vượt giới hạn vé và hiển thị giá thiếu phí | [M13], [M14] | Giới hạn vé/đơn phải được **thực thi** ở server; hiển thị tổng tiền gồm phí ngay từ đầu (INV-010) |

Lưu ý: các vụ kiện ở trên là **cáo buộc**, chưa phải phán quyết cuối cùng tại thời điểm truy cập; tài liệu này không dùng chúng để kết luận về hành vi của doanh nghiệp.

## 4. Khoảng trống thị trường (theo khảo sát nguồn công khai)

| Khoảng trống | Quan sát | Module V-TICKET |
|---|---|---|
| Công cụ tái xếp ghế khi sự cố | Không tìm thấy thông tin công khai về công cụ re-seating tự động ở các nền tảng đã khảo sát | RCV |
| Mô phỏng đợt mở bán trước khi bán | Không tìm thấy thông tin công khai về simulator chính sách bán vé cho BTC | TWN |
| Xếp nhóm liền nhau ngoài một hàng | Eventbrite công bố "best available" cho nhóm chỉ trong cùng hàng | SSA, GSO |
| Giải thích vì sao gợi ý ghế | SeatGeek Deal Score chấm giá trị listing 1–10 dựa trên giá, vị trí, tầm nhìn…; không tìm thấy công bố giải thích theo từng tiêu chí cho người mua | REC |

"Không tìm thấy thông tin công khai" **không có nghĩa** là đối thủ không có tính năng — chỉ là không được công bố trong nguồn đã khảo sát.

## 5. Hạn chế của nghiên cứu

- Không có quyền truy cập báo cáo thị trường trả phí; không có số liệu quy mô thị trường VN đáng tin cậy sau 2019.
- Một số trang help center chặn truy cập tự động (Ticketmaster CA, Eventbrite); nội dung được đối chiếu qua trích dẫn của chỉ mục tìm kiếm và báo chí.
- Không phỏng vấn người dùng thật; persona trong [user-personas.md](../03-business-analysis/user-personas.md) là giả định.

## 6. Nguồn (truy cập 20/12/2026)

| Mã | Nguồn | Loại | URL |
|---|---|---|---|
| M1 | VnExpress Startup — Tiki mua lại nền tảng phân phối vé sự kiện trực tuyến Ticketbox | Báo chí | https://startup.vnexpress.net/tin-tuc/xu-huong/tiki-mua-lai-nen-tang-phan-phoi-ve-su-kien-truc-tuyen-ticketbox-3970725.html |
| M2 | Thương Gia Online — Ticketbox: trang bán vé concert BlackPink sập ngay sau khi mở bán | Báo chí | https://thuonggiaonline.vn/ticketbox-trang-ban-ve-concert-blackpink-sap-ngay-sau-khi-mo-ban-cac-hang-ve-vip-deu-da-sold-out-post58985.html |
| M3 | VTC News — Web bán vé concert "Anh trai vượt ngàn chông gai" sập vì quá tải | Báo chí | https://vtcnews.vn/vua-mo-ban-web-ban-ve-concert-anh-trai-vuot-ngan-chong-gai-sap-vi-qua-tai-ar906911.html |
| M4 | Hoa Học Trò (Tiền Phong) — Được xác nhận mua vé thành công vẫn "mất lượt"? | Báo chí | https://hoahoctro.tienphong.vn/gai-con-va-kiep-nan-du-concert-duoc-xac-nhan-mua-ve-thanh-cong-van-mat-luot-post1690906.tpo |
| M5 | Stereogum — Ticketmaster apologizes to Taylor Swift fans and explains what happened (trích tuyên bố của Ticketmaster; bài gốc đã bị gỡ khỏi blog Ticketmaster) | Báo chí trích tuyên bố doanh nghiệp | https://stereogum.com/2206610/ticketmaster-apologizes-to-taylor-swift-fans-and-explains-what-happened/news |
| M6 | Queue-it — How does Queue-it work? | Trang chính thức nhà cung cấp | https://queue-it.com/how-does-queue-it-work/ |
| M7 | Ticketmaster Help (Canada) — What is the queue and how do I join? | Help center chính thức (chặn fetch tự động; nội dung theo trích dẫn chỉ mục) | https://ticketmaster-ca.zendesk.com/hc/en-us/articles/10435943281041-What-is-the-Ticketmaster-Smart-Queue |
| M8 | NJ.com — What is Ticketmaster Official Platinum? (trích mô tả của Ticketmaster) | Báo chí trích nguồn chính thức | https://www.nj.com/live-entertainment/2022/07/bruce-springsteen-tickets-what-is-ticketmaster-official-platinum-why-do-seats-cost-so-much-money.html |
| M9 | GOV.UK — Government response to the call for evidence on pricing practices in the live events sector | Cơ quan nhà nước | https://www.gov.uk/government/calls-for-evidence/putting-fans-first-call-for-evidence-on-pricing-practices-in-the-live-events-sector/outcome/government-response-to-the-call-for-evidence-on-pricing-practices-in-the-live-events-sector |
| M10 | CNBC — UK government to ban above-face value ticket resale (18/11/2025) | Báo chí | https://www.cnbc.com/2025/11/18/uk-government-ticket-resale-ban.html |
| M11 | AXS Support UK — How do I sell my tickets? | Help center chính thức | https://axssupportuk.axs.com/hc/en-gb/articles/14184186638492-How-do-I-sell-my-tickets |
| M12 | Newport Folk Festival — Tickets FAQ (mô tả DICE waiting list) | Nguồn thứ cấp (BTC dùng DICE) | https://newportfolk.org/tickets |
| M13 | New York Attorney General — Press release: AG James sues Live Nation and Ticketmaster (23/05/2024) | Cơ quan nhà nước | https://ag.ny.gov/press-release/2024/attorney-general-james-sues-live-nation-and-ticketmaster-monopolizing-live |
| M14 | FTC — FTC Sues Live Nation and Ticketmaster… (18/09/2025) | Cơ quan nhà nước | https://www.ftc.gov/news-events/news/press-releases/2025/09/ftc-sues-live-nation-ticketmaster-engaging-illegal-ticket-resale-tactics-deceiving-artists-consumers |

Xem tiếp: [competitor-analysis.md](competitor-analysis.md) · [feature-comparison.md](feature-comparison.md) · [problem-statement.md](../01-overview/problem-statement.md)

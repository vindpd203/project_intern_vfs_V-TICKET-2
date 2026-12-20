# Competitor Analysis — V-TICKET 2.0

> Phân tích 7 nền tảng/nhà cung cấp liên quan đến bán vé có ghế và điều tiết tải.
> Chỉ ghi nhận điều được công bố trong nguồn công khai (truy cập **20/12/2026**). Mục không tìm thấy ghi "không tìm thấy thông tin công khai".
> Mục đích: rút bài học thiết kế cho V-TICKET, **không** đánh giá xếp hạng doanh nghiệp.

## 1. Danh sách đối tượng khảo sát

| # | Nền tảng | Loại | Thị trường chính | Lý do chọn |
|---|---|---|---|---|
| 1 | Ticketmaster (Live Nation) | Bán vé sơ cấp + bán lại | Toàn cầu | Quy mô lớn nhất, có sự cố công khai (Eras Tour), có hàng đợi và giá theo thị trường |
| 2 | SeatGeek | Marketplace + phần mềm bán vé sơ cấp cho đội/địa điểm | Mỹ, châu Âu | Điểm giá trị listing (Deal Score) có thuật toán |
| 3 | AXS | Bán vé sơ cấp + bán lại chính thức | Mỹ, Anh, Úc | Bán lại chính thức có trần giá (UK/ANZ) |
| 4 | Eventbrite | Nền tảng tự phục vụ cho BTC | Toàn cầu | Có reserved seating và "best available" công khai tài liệu |
| 5 | DICE | Ứng dụng bán vé di động | Anh, Mỹ, châu Âu | Mô hình chống đầu cơ, trao lại vé theo giá gốc |
| 6 | Queue-it | Nhà cung cấp phòng chờ ảo | Toàn cầu | Chuẩn tham chiếu cho WRM |
| 7 | Ticketbox | Bán vé sơ cấp | Việt Nam | Nền tảng VN có sự cố mở bán công khai |

## 2. Hồ sơ từng đối thủ

### 2.1. Ticketmaster

| Khía cạnh | Quan sát | Nguồn |
|---|---|---|
| Hàng đợi | Smart Queue: hàng đợi ảo dùng biện pháp bảo mật phát hiện bot, theo dõi lưu lượng; đến lượt thì xem toàn bộ sơ đồ ghế và chọn vé; vé bán theo first-come, first-served, không đảm bảo; khuyến nghị vào phòng chờ trước 15 phút; không tự refresh | [C1] |
| Đăng ký trước | Verified Fan: theo tuyên bố sau presale Eras Tour, 3,5 triệu người đăng ký, 1,5 triệu được mời, 2 triệu vào danh sách chờ | [C2] |
| Sự cố | Presale Eras Tour (15/11/2022): 3,5 tỷ system request (gấp 4 lần đỉnh trước), nguyên nhân theo Ticketmaster gồm bot và người không có mã; Ticketmaster làm chậm/dời một số đợt bán để ổn định hệ thống; hủy đợt bán công khai | [C2] |
| Giá | Official Platinum: mô tả là "market-based pricing", điều chỉnh theo cung cầu như vé máy bay/khách sạn | [C3] |
| Giám sát pháp lý | CMA (Anh) về minh bạch giá (Oasis); DOJ (2024) và FTC (2025) khởi kiện — là cáo buộc | [C4], [C5], [C6] |
| Bán lại | Có bán lại trên nền tảng; yêu cầu người bán ghi khu và hàng, cấm bán "speculative" | [C7] |
| Tái xếp ghế khi sự cố | Không tìm thấy thông tin công khai | — |
| **Bài học cho V-TICKET** | (1) Hàng đợi không đủ nếu request từ người không có quyền vẫn chạm hệ thống lõi → WRM kiểm token ở biên. (2) Giảm tốc/dời đợt bán là thao tác vận hành cần có → OPS/EVT: `SALES_PAUSED`. (3) Minh bạch giá là yêu cầu pháp lý → PRC khóa giá, hiển thị tổng tiền | |

### 2.2. SeatGeek

| Khía cạnh | Quan sát | Nguồn |
|---|---|---|
| Deal Score | Thang 1–10 cho giá trị listing so với vé khác cùng sự kiện; yếu tố gồm lịch sử giá theo nghệ sĩ/địa điểm, vị trí ghế, tầm nhìn dự kiến, chất lượng các vé khác; pin xanh dương khi không tính được | [C8], [C9] |
| Mô hình | Marketplace bán lại và phần mềm bán vé sơ cấp cho đội/địa điểm (SeatGeek Enterprise) | [C10] (nguồn thứ cấp) |
| Hàng đợi, best-available, tái xếp ghế, mô phỏng | Không tìm thấy thông tin công khai | — |
| **Bài học cho V-TICKET** | Chấm điểm ghế theo tầm nhìn + vị trí + giá là khả thi và người dùng hiểu được → REC hiển thị điểm **kèm đóng góp từng tiêu chí**; khi thiếu dữ liệu thì nói rõ (tương tự pin xanh dương) | |

### 2.3. AXS

| Khía cạnh | Quan sát | Nguồn |
|---|---|---|
| Bán lại chính thức | AXS Official Resale: bán vé mua từ AXS khi sự kiện cho phép; nút "Sell" ẩn/xám nếu không đủ điều kiện; chỉ vé AXS Mobile ID; bán ẩn danh | [C11] |
| Trần giá | Help center UK/ANZ: bán với giá không quá 10% trên giá đã trả | [C12] |
| Hàng đợi, best-available, định giá động, tái xếp ghế, mô phỏng | Không tìm thấy thông tin công khai | — |
| **Bài học cho V-TICKET** | Điều kiện bán lại là **cấu hình theo sự kiện**; trần giá dạng tỷ lệ → RSL `resale.max_price_ratio` = 1,10 mặc định; vé đang niêm yết chuyển `LOCKED` | |

### 2.4. Eventbrite

| Khía cạnh | Quan sát | Nguồn |
|---|---|---|
| Reserved seating | BTC bật reserved seating, tạo section trên sơ đồ, gắn hạng vé; nhãn ghế dạng "Balcony 1, Row AA, Seat 7" | [C13] |
| Best available | BTC kéo biểu tượng "con mắt" đến gần ghế tốt nhất; nếu khách không chọn ghế, hệ thống chọn ghế gần biểu tượng nhất | [C13] |
| Nhóm | "Best available" tìm nhóm ghế cho cả đơn khi các ghế **cùng một hàng** | [C14] |
| Hàng đợi, định giá động, tái xếp ghế, mô phỏng | Không tìm thấy thông tin công khai | — |
| **Bài học cho V-TICKET** | Một "điểm tốt nhất" đơn giản (khoảng cách đến một điểm) dễ cấu hình cho BTC → MAP cho phép đặt focal point; SSA mở rộng thành đa tiêu chí và xếp nhóm vượt ra ngoài một hàng | |

### 2.5. DICE

| Khía cạnh | Quan sát | Nguồn |
|---|---|---|
| Waiting list | Khi sự kiện bán hết và BTC bật waiting list, vé được trả lại cho người trong danh sách theo thứ tự tham gia, giá gốc; người trả vé được hoàn tiền khi có người mua; mua qua ứng dụng | [C15] (nguồn thứ cấp: BTC dùng DICE) |
| Chuyển nhượng | Chỉ giữa tài khoản DICE | [C15] |
| Chọn ghế, best-available, định giá động, tái xếp ghế, mô phỏng | Không tìm thấy thông tin công khai | — |
| **Bài học cho V-TICKET** | Trả vé → bán lại theo giá gốc cho hàng chờ là mô hình đơn giản, công bằng → có thể là chế độ "face value" của RSL (Phase 4) hoặc dùng `refund_returns_inventory` để đưa ghế về `AVAILABLE` | |

### 2.6. Queue-it

| Khía cạnh | Quan sát | Nguồn |
|---|---|---|
| Cơ chế | Chuyển hướng người dùng sang hàng đợi khi vượt ngưỡng; người chờ ở trên server của Queue-it, không ở site được bảo vệ | [C16], [C17] |
| Pre-queue | Trước giờ bán, trang đếm ngược; đến giờ, người trong pre-queue được xáo ngẫu nhiên "như rút thăm"; người đến sau xếp cuối theo FIFO | [C16] |
| Token | Sau khi chờ, người dùng nhận token duy nhất để mua mà không bị xếp hàng lại | [C16] |
| Điều tiết | Chủ site đặt số người vào/phút, đổi được khi đang bán | [C16] |
| Chống bot | Lọc bot và đầu cơ khỏi hàng đợi | [C16] |
| Chọn ghế, thanh toán | Không thuộc phạm vi sản phẩm (là lớp đứng trước site bán vé) | — |
| **Bài học cho V-TICKET** | Mô hình tham chiếu cho WRM + FAE: pre-queue ngẫu nhiên, FIFO, admission token có chữ ký và hạn, outflow rate cấu hình được. V-TICKET khác ở chỗ tích hợp hàng đợi với tồn kho ghế (ngừng cấp token khi không còn ghế) | |

### 2.7. Ticketbox (Việt Nam)

| Khía cạnh | Quan sát | Nguồn |
|---|---|---|
| Lịch sử | Tên ban đầu Keewi, đổi tên Ticketbox năm 2013; Tiki mua lại năm 2019 | [C18] |
| Hàng đợi | Có hàng đợi trực tuyến; sau khi vào có 10 phút để mua (concert 12/11/2024) | [C19] |
| Sự cố | 07/07/2023 (BlackPink): sập khoảng 10 phút, lỗi "Error_general_message", một số tài khoản bị báo "Tài khoản bị giới hạn"; 12/11/2024: sập ngay khi mở bán, khoảng 150.000 người chờ | [C19], [C20] |
| Nhất quán đơn hàng | Khách đã được xác nhận và thanh toán sau đó nhận email hủy vì hết vé khu đã chọn; cam kết hoàn tiền | [C21] |
| Chọn ghế | Ít nhất chọn theo **khu vực** (email nêu "khu vực đã chọn"); chọn ghế đánh số: không tìm thấy thông tin công khai | [C21] |
| Chính sách | Giới hạn 4 vé/tài khoản; BlackPink 2023 không cho bán lại/chuyển nhượng/hoàn | [C19], [C20] |
| **Bài học cho V-TICKET** | Thông báo "thành công" phải gắn với trạng thái tồn kho thật; hoàn tiền tự động phải nhanh và đối soát được; giới hạn vé/tài khoản là chính sách phổ biến tại VN | |

## 3. Tổng hợp bài học → yêu cầu V-TICKET

| Bài học | Module | Tài liệu đích |
|---|---|---|
| Kiểm admission token trước mọi thao tác ghi; ngừng cấp token khi hết ghế | WRM, BKG | [waiting-room-flow.md](../07-workflows/wf07-waiting-room.md) |
| Pre-queue ngẫu nhiên + FIFO, kết quả bất biến | WRM, FAE | [queue-management.md](../11-algorithms/queue-management.md), [fairness.md](../11-algorithms/fairness.md) |
| Không báo thành công trước khi đơn `PAID` và ghế `SOLD` | BKG, PAY | [checkout-flow.md](../07-workflows/wf12-order-voucher.md) |
| Hoàn tiền tự động idempotent khi thanh toán trễ sau hold hết hạn | PAY | [refund-flow.md](../07-workflows/wf16-order-cancellation-refund.md) |
| Chấm điểm ghế có giải thích | SSA, REC | [seat-selection.md](../11-algorithms/seat-selection.md) |
| Trần giá bán lại cấu hình theo sự kiện | RSL | [resale-flow.md](../07-workflows/wf17-ticket-transfer.md) |
| Minh bạch giá, khóa giá khi giữ ghế | PRC | [dynamic-pricing.md](../11-algorithms/dynamic-pricing.md) |

## 4. Nguồn (truy cập 20/12/2026)

| Mã | Nguồn | URL |
|---|---|---|
| C1 | Ticketmaster Help (Canada) — What is the queue and how do I join? (chặn fetch tự động; nội dung theo trích dẫn chỉ mục tìm kiếm) | https://ticketmaster-ca.zendesk.com/hc/en-us/articles/10435943281041-What-is-the-Ticketmaster-Smart-Queue |
| C2 | Stereogum — Ticketmaster apologizes to Taylor Swift fans and explains what happened | https://stereogum.com/2206610/ticketmaster-apologizes-to-taylor-swift-fans-and-explains-what-happened/news |
| C3 | NJ.com — What is Ticketmaster Official Platinum? | https://www.nj.com/live-entertainment/2022/07/bruce-springsteen-tickets-what-is-ticketmaster-official-platinum-why-do-seats-cost-so-much-money.html |
| C4 | GOV.UK — Government response to the call for evidence on pricing practices in the live events sector | https://www.gov.uk/government/calls-for-evidence/putting-fans-first-call-for-evidence-on-pricing-practices-in-the-live-events-sector/outcome/government-response-to-the-call-for-evidence-on-pricing-practices-in-the-live-events-sector |
| C5 | New York Attorney General — AG James sues Live Nation and Ticketmaster (2024) | https://ag.ny.gov/press-release/2024/attorney-general-james-sues-live-nation-and-ticketmaster-monopolizing-live |
| C6 | FTC — FTC Sues Live Nation and Ticketmaster… (18/09/2025) | https://www.ftc.gov/news-events/news/press-releases/2025/09/ftc-sues-live-nation-ticketmaster-engaging-illegal-ticket-resale-tactics-deceiving-artists-consumers |
| C7 | Ticketmaster — Ticketing Truths | https://www.ticketmaster.ca/ticketingtruths |
| C8 | SeatGeek Support — What is Deal Score? | https://support.seatgeek.com/hc/en-us/articles/360007200954-What-is-Deal-Score |
| C9 | SeatGeek — Deal Score | https://seatgeek.com/deal-score |
| C10 | Contrary Research — SeatGeek business breakdown (nguồn thứ cấp) | https://research.contrary.com/company/seatgeek |
| C11 | AXS Support — How do I sell my tickets? | https://support.axs.com/hc/en-us/articles/360031622634-How-do-I-sell-my-tickets |
| C12 | AXS Support UK — How do I sell my tickets? | https://axssupportuk.axs.com/hc/en-gb/articles/14184186638492-How-do-I-sell-my-tickets |
| C13 | Eventbrite Help — Create a reserved seating event (chặn fetch tự động; nội dung theo trích dẫn chỉ mục) | https://www.eventbrite.com/help/en-us/articles/683914/ |
| C14 | Eventbrite Help — Will the "best available seat" function place multiple tickets together? | https://www.eventbrite.ca/support/articles/en_US/Q_A/if-multiple-reserved-seating-tickets-are-needed-will-the-best-available-seat-function-place-them-together?lg=en_CA |
| C15 | Newport Folk Festival — Tickets FAQ (mô tả DICE waiting list) | https://newportfolk.org/tickets |
| C16 | Queue-it — How does Queue-it work? | https://queue-it.com/how-does-queue-it-work/ |
| C17 | Queue-it — Virtual Waiting Room | https://queue-it.com/virtual-waiting-room/ |
| C18 | VnExpress Startup — Tiki mua lại Ticketbox | https://startup.vnexpress.net/tin-tuc/xu-huong/tiki-mua-lai-nen-tang-phan-phoi-ve-su-kien-truc-tuyen-ticketbox-3970725.html |
| C19 | VTC News — Web bán vé concert "Anh trai vượt ngàn chông gai" sập vì quá tải | https://vtcnews.vn/vua-mo-ban-web-ban-ve-concert-anh-trai-vuot-ngan-chong-gai-sap-vi-qua-tai-ar906911.html |
| C20 | Thương Gia Online — Trang bán vé concert BlackPink sập ngay sau khi mở bán | https://thuonggiaonline.vn/ticketbox-trang-ban-ve-concert-blackpink-sap-ngay-sau-khi-mo-ban-cac-hang-ve-vip-deu-da-sold-out-post58985.html |
| C21 | Hoa Học Trò (Tiền Phong) — Được xác nhận mua vé thành công vẫn "mất lượt"? | https://hoahoctro.tienphong.vn/gai-con-va-kiep-nan-du-concert-duoc-xac-nhan-mua-ve-thanh-cong-van-mat-luot-post1690906.tpo |

Xem tiếp: [feature-comparison.md](feature-comparison.md) · [swot-analysis.md](swot-analysis.md)

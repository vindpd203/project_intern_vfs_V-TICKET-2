# Design Principles — V-TICKET 2.0

> Nguyên tắc thiết kế trải nghiệm **riêng cho bài toán bán vé có chỗ ngồi dưới tải cao**: khách chịu áp lực thời gian (hold 5 phút), tranh chấp ghế theo thời gian thực, hàng đợi đông, gợi ý ghế bằng thuật toán và sự cố cần phục hồi.
> Trạng thái: **Đề xuất (Proposed)** — xem [wireframe tương tác](prototype.html) cho luồng ưu tiên. Mọi màn hình nhắc tới ở đây được định nghĩa tại module sở hữu, tổng hợp tại [screen-inventory.md](screen-inventory.md).
> Token và component cụ thể: [design-system.md](design-system.md). Kiến trúc kỹ thuật frontend (state, API client, seat map, realtime): [frontend-architecture.md](frontend-architecture.md).

## 1. Bối cảnh thiết kế

| Yếu tố | Thực tế của V-TICKET | Hệ quả thiết kế |
|---|---|---|
| Áp lực thời gian | Hold mặc định 300 giây ([domain-model](../08-system-design/domain-model.md) — Configurable Policy); admission token của phòng chờ có hạn | Thông tin thời gian phải luôn thấy được, không bao giờ bị che bởi modal khác |
| Tranh chấp ghế | Mục tiêu nghiên cứu: 10.000 người cùng đặt một ghế (**mục tiêu benchmark, chưa đạt**) | Phần lớn người dùng sẽ **thua** cuộc tranh ghế → thông điệp thất bại phải là luồng chính, không phải ngoại lệ |
| Tải mở bán | Mục tiêu: 200.000 người truy cập khi mở bán, 50.000 người dùng đồng thời (**mục tiêu, chưa đo**) | Trang phòng chờ phải nhẹ, không phụ thuộc nhiều request; client tự lùi khi 429/503 |
| Sơ đồ lớn | Mục tiêu 50.000 ghế/sự kiện, render bằng Canvas 2D ([ADR-006](../18-decisions/ADR-006-canvas-2d-seat-map.md)), PoC-03 chưa thực hiện | Canvas không có DOM cho từng ghế → bắt buộc có chế độ thay thế cho bàn phím và trình đọc màn hình |
| Người dùng Việt Nam, đa số trên điện thoại | Tiền VND, giờ `Asia/Ho_Chi_Minh` | Mobile-first cho Customer và Staff; định dạng `1.250.000 ₫`, `19:30 · T7, 20/12/2026` |
| Dữ liệu nhạy cảm | Nhu cầu hỗ trợ tiếp cận, PII của khách | Staff/Operator chỉ thấy tên che (`Ng*** V** A`), không hiển thị PII khi không cần |
| Sáu portal, một tài khoản | Đặc tả v2 mục VIII: Customer, Organizer, Staff, Finance, Operations Center, Admin trong cùng một frontend; một người có thể giữ nhiều role | Hành vi giống nhau cho cùng một việc ở mọi portal (phê duyệt, thông báo, hỗ trợ, xuất báo cáo); portal chỉ là cách tổ chức giao diện, quyền do server kiểm tra |
| Triển khai theo 5 phase | Module ra mắt dần từ Phase 1 tới Phase 5 ([spec-v2-mapping §2](../04-requirements/spec-v2-mapping.md#2-ưu-tiên-5-phase-thay-cho-mvpp1p2)) | Menu chỉ hiện chức năng đã bật; không có mục "sắp ra mắt" dẫn tới trang trống |

## 2. Danh sách nguyên tắc

| ID | Nguyên tắc | Áp dụng chính |
|---|---|---|
| DP-01 | Rõ ràng dưới áp lực thời gian | Hold countdown, admission token, offer phục hồi |
| DP-02 | Phản hồi thời gian thực, trung thực về độ tươi dữ liệu | Sơ đồ ghế, hàng đợi, Operations Center |
| DP-03 | Minh bạch công bằng | Phòng chờ, lottery, quota |
| DP-04 | Gợi ý phải giải thích được | Gợi ý ghế (MOD-06 SSA, MOD-15 GSO, MOD-18 REC), dự báo (MOD-11 AIM, MOD-17 FRG) |
| DP-05 | Tiếp cận WCAG 2.1 AA, kể cả ghế tiếp cận và trạng thái ghế không chỉ dựa màu | Mọi portal, đặc biệt Canvas |
| DP-06 | Ngôn ngữ tiếng Việt trước | Mọi thông điệp, lỗi, email |
| DP-07 | Phục hồi lỗi không mất công sức của người dùng | Checkout, thanh toán, mất kết nối |
| DP-08 | Server là nguồn sự thật, UI không hứa thay server | Giá, trạng thái ghế, thời gian |
| DP-09 | Hành động rủi ro cao cần ma sát có chủ đích | Force-release, thực thi phục hồi, bù trừ, break-glass |
| DP-10 | Tách bạch thế giới thật và mô phỏng | Mô phỏng (`/ops/simulation`, `/organizer/twin`), Performance Lab (`/ops/lab`) |
| DP-11 | Một hành vi cho một việc ở cả 6 portal | Hộp phê duyệt, thông báo, hỗ trợ, xuất báo cáo, nhật ký |

## 3. Chi tiết nguyên tắc

### DP-01 — Rõ ràng dưới áp lực thời gian

- Countdown hold (SCR-BKG-005) hiển thị **trên mọi trang** khi có hold, dạng `mm:ss`, tính theo `expiresAt` của server trừ độ lệch đồng hồ (`serverNow` offset), không theo đồng hồ máy khách; mỗi tick tính lại từ `expiresAt` (không trừ dần) để không trôi khi tab ngủ — cách đo offset: [frontend-architecture §8.3](frontend-architecture.md#83-đồng-hồ-server-và-countdown).
- Ba ngưỡng: bình thường; **≤ 60 giây** đổi sang tông cảnh báo + banner "Còn 1 phút để hoàn tất"; **0** mở modal hết hạn nhưng **giữ lại lựa chọn ghế cũ** để khách thử giữ lại bằng một chạm.
- Không đặt bước tốn thời gian (nhập form dài, đọc điều khoản) sau khi hold đã bắt đầu nếu có thể làm trước. Thông tin người mua được điền sẵn từ hồ sơ (SCR-ACC-006).
- Khi thời gian còn lại không đủ cho bước tiếp theo (SCR-BKG-002 quy định < 15 giây), vô hiệu hóa nút và nói rõ lý do thay vì để khách bấm rồi thất bại.
- Thông báo cho trình đọc màn hình chỉ ở các mốc 60 giây và 30 giây (`aria-live="polite"`), không đọc mỗi giây.
- Cùng quy tắc cho admission token (SCR-WRM-002) và hạn phản hồi offer phục hồi (SCR-RCV-008).

### DP-02 — Phản hồi thời gian thực, trung thực về độ tươi dữ liệu

- Trạng thái ghế cập nhật qua WebSocket `seat.status_changed` (snapshot + delta theo `seq`). Khi mất kết nối: hiện `ConnectionBanner` ("Đang kết nối lại — trạng thái ghế có thể đã thay đổi"), **khóa nút "Giữ ghế"** cho tới khi resync xong. Khóa này phục vụ UX; tính đúng vẫn do API giữ ghế (409 khi ghế đã mất). Thuật toán resync: [websocket-events §2.1](../10-api/websocket-events.md#21-thuật-toán-đồng-bộ-phía-client).
- Mọi bảng số liệu vận hành ghi rõ `asOf` ("Cập nhật 14:05:12") và gắn nhãn "Dữ liệu cũ" khi quá ngưỡng (SCR-FRG-001 đã quy định).
- Ghế vừa bị người khác giữ: hiệu ứng ngắn (≤ 300 ms, tôn trọng `prefers-reduced-motion`) + nhãn văn bản, không chỉ đổi màu.
- Optimistic UI **chỉ** cho thao tác cục bộ (chọn/bỏ chọn ghế trong selection). Giữ ghế, tạo đơn, thanh toán luôn chờ phản hồi server.

### DP-03 — Minh bạch công bằng

- Phòng chờ (SCR-WRM-001) luôn cho biết: số thứ tự, số người phía trước, ETA dạng khoảng ("khoảng 24–39 phút"), quy tắc (không mở nhiều tab), và **điều gì xảy ra nếu đóng tab** (vị trí được giữ tới khi entry hết hạn).
- Không dùng thanh tiến độ giả; tiến độ tính từ `head/queueNumber` của server.
- Lottery (SCR-FAE-003, SCR-FAE-004) công bố cơ chế bốc thăm, thời điểm công bố, và trang kiểm chứng công khai (SCR-FAE-005) để bất kỳ ai cũng đối chiếu được kết quả.
- Khi phòng chờ tạm dừng hoặc tạm hết vé, nói thật trạng thái ("Tạm hết vé. Vé có thể được trả lại") và để khách tự chọn chờ tiếp hay rời.
- Không có UI nào cho phép thay đổi kết quả hàng đợi/lottery đã công bố (role-overview §5) — màn hình quản trị chỉ đọc.

### DP-04 — Gợi ý phải giải thích được

- Mọi phương án ghế do thuật toán đưa ra (SCR-SSA-001 của MOD-06, SCR-GSO-001 của MOD-15, SCR-REC-001 của MOD-18) kèm lý do ngắn bằng ngôn ngữ thường ("Trung tâm khu B, 4 ghế liền nhau, trong ngân sách") và mở được giải thích chi tiết (SCR-REC-002) theo 6 tiêu chí của mindmap: khoảng cách, góc nhìn, liền kề, giá, phân mảnh, tiếp cận.
- Hiển thị đánh đổi khi phải chọn ("Tách 2 hàng để ở gần sân khấu hơn") thay vì chỉ một điểm số.
- Khi thuật toán dùng fallback (timeout → greedy) hoặc không có lời giải, nói rõ và đưa lựa chọn thay thế (giảm số người, đổi hạng vé, chọn tay).
- Dự báo (SCR-AIM-007, SCR-FRG-003) luôn có khoảng tin cậy hoặc mức độ chắc chắn và thời điểm huấn luyện mô hình; không trình bày dự báo như sự thật.

### DP-05 — Tiếp cận WCAG 2.1 AA

| Yêu cầu | Cách đáp ứng trong V-TICKET |
|---|---|
| 1.4.1 Không chỉ dùng màu | Trạng thái ghế = màu **+ hoa văn/ký hiệu + nhãn tooltip/văn bản** (bảng palette tại [design-system.md](design-system.md) §2.2) |
| 1.4.3 / 1.4.11 Tương phản | Văn bản ≥ 4.5:1; viền ghế và biểu tượng ≥ 3:1 so với nền canvas |
| 2.1.1 Bàn phím | Canvas có **chế độ danh sách thay thế** (khu → hàng → ghế) do MOD-03 cung cấp (SCR-MAP-009); Tab/Enter/Space chọn ghế; phím mũi tên di chuyển giữa ghế lân cận |
| 2.2.1 Thời gian điều chỉnh được | Hold có thời hạn là yêu cầu nghiệp vụ (ngoại lệ "real-time" của WCAG), nhưng: cảnh báo trước 60 giây, giữ lựa chọn khi hết hạn để giữ lại nhanh; đề xuất chính sách gia hạn một lần cho tài khoản khai báo nhu cầu tiếp cận — **quyết định mở UI-OD-03** |
| 2.5.5 Kích thước đích chạm | Mục tiêu 44 × 44 px cho nút; ghế trên mobile ≥ 24 px sau khi zoom (SCR-BKG-001) |
| 4.1.3 Thông điệp trạng thái | `aria-live` cho kết quả giữ ghế, thay đổi tổng tiền (SCR-PRC-007), vị trí hàng đợi (giới hạn 1 lần/30 giây) |
| Ghế tiếp cận | Ghế xe lăn và ghế người đi kèm có biểu tượng riêng (không chỉ màu); bộ lọc "Chỉ hiện ghế tiếp cận"; gợi ý ghế tôn trọng ràng buộc accessibility là **hard constraint** (mindmap); nhu cầu tiếp cận lưu trong hồ sơ cần đồng ý rõ ràng (SCR-ACC-006, SCR-REC-004) |
| Chuyển động | Tôn trọng `prefers-reduced-motion` cho hiệu ứng ghế bị giữ, heatmap động |
| Staff ngoài trời | Kết quả quét dùng màu toàn màn hình + biểu tượng ✓/✗ + chữ lớn + âm thanh + rung (SCR-TKT-005) |

### DP-06 — Ngôn ngữ tiếng Việt trước

- Mọi chuỗi giao diện viết tiếng Việt trước; tiếng Anh là bản dịch (i18n key), không ngược lại.
- Giọng văn: ngắn, chủ động, nêu **việc tiếp theo**. Ví dụ đúng: "Ghế H12 vừa được người khác giữ — các ghế khác vẫn trong lựa chọn của bạn". Tránh: "Error 409 Conflict".
- Không hiển thị mã lỗi kỹ thuật (`BKG_SEAT_UNAVAILABLE`) cho Customer; mã chỉ hiện ở portal nội bộ (Ops, Admin) để tra cứu.
- Thuật ngữ thống nhất với [glossary](../01-overview/glossary.md): "giữ ghế" (hold), "suất diễn" (performance), "hạng vé" (ticket tier), "phòng chờ" (waiting room), "hoàn tiền" (refund), "phương án phục hồi" (recovery plan).
- Định dạng: tiền `1.250.000 ₫` (dấu chấm phân tách nghìn), ngày `20/12/2026`, giờ 24h, múi giờ `Asia/Ho_Chi_Minh` (ghi rõ "giờ Việt Nam" khi người dùng ở múi giờ khác).

### DP-07 — Phục hồi lỗi không mất công sức

| Tình huống | Hành vi bắt buộc |
|---|---|
| Guest bấm "Giữ ghế" | Chuyển đăng nhập, **giữ selection** (sessionStorage) và quay lại đúng trang (SCR-BKG-001) |
| Hold hết hạn | Giữ danh sách ghế đã chọn, một nút "Chọn lại ghế" |
| Một phần ghế bị mất khi giữ | Nói rõ ghế nào mất, giữ phần còn lại trong lựa chọn |
| Mất mạng khi thanh toán | Không gửi lại thanh toán mới; dùng cùng `Idempotency-Key`, hiện "Đang xác minh thanh toán" và tra trạng thái |
| Thanh toán đến sau khi hết hold | Thông báo hoàn tiền tự động đang xử lý (SCR-BKG-003) |
| 429 / 503 khi tải cao | Tự thử lại theo `Retry-After` có jitter, hiển thị đếm ngược, không bắt khách bấm |
| Nhiều tab | BroadcastChannel phát hiện xung đột, cho khách chọn tab dùng tiếp (SCR-BKG-005, SCR-WRM-001) |

### DP-08 — Server là nguồn sự thật

- Giá và tổng tiền luôn lấy từ server (INV-010); client chỉ hiển thị "tạm tính" trước khi có hold.
- Trạng thái ghế lấy từ PostgreSQL qua API/WS (ADR-002); UI không tự suy diễn ghế còn trống.
- Thời gian hiển thị tính từ giờ server.

### DP-09 — Ma sát có chủ đích cho hành động rủi ro cao

- Hành động ảnh hưởng nhiều khách hoặc tiền (force-release, khóa ghế INCIDENT, thực thi phương án phục hồi, batch hoàn tiền, giao dịch bù trừ, break-glass) yêu cầu: hộp thoại xác nhận nêu **phạm vi tác động bằng số** ("Ảnh hưởng 312 vé, 128 đơn"), nhập lý do (10..500 ký tự), và với hành động cần phê duyệt thì hiển thị người duyệt theo SoD (SOD-01, SOD-02, SOD-06).
- Mặc định an toàn: reconcile chạy dry-run trước (SCR-BKG-008); phương án phục hồi phải dry-run trước khi duyệt (mindmap) — trước Phase 5 dùng dry-run nội bộ của MOD-12 / dry-run MOD-15, mô phỏng MOD-19 là tùy chọn từ Phase 5 (quyết định D4).
- Người đề xuất không thấy nút "Duyệt" trên yêu cầu của chính mình (UI phản ánh SoD; server vẫn kiểm tra — BR-ACC-053). Mọi phê duyệt đi qua engine chung MOD-01 và hiển thị trong hộp phê duyệt của portal người duyệt (SCR-ACC-027..030).

### DP-10 — Tách bạch mô phỏng và vận hành thật

- Khu vực mô phỏng (`/ops/simulation`, `/organizer/twin`, `/admin/simulation`, `/finance/simulation` — MOD-19) và Performance Lab (`/ops/lab` — MOD-13) dùng **khung giao diện khác biệt**: dải nhãn "MÔ PHỎNG — dữ liệu không ảnh hưởng vé thật" cố định đầu trang, tông màu nền riêng (token `surface.sim`).
- Không có nút nào trong các khu vực trên ghi vào dữ liệu vận hành (INV-012). Ngoại lệ duy nhất là **đề xuất** đưa cấu hình kịch bản đã duyệt sang sự kiện thật (SCR-TWN-012, `twin.config.promotion_requested`) — đi qua phê duyệt `TWIN_CONFIG_PROMOTION`, hiển thị rõ "Áp dụng cho sự kiện THẬT" và tách khỏi dải mô phỏng.
- Kết quả benchmark luôn kèm cấu hình máy, seed, dataset; không hiển thị con số benchmark như năng lực hệ thống đã đạt.

### DP-11 — Một hành vi cho một việc ở cả 6 portal

- Các chức năng dùng chung của đặc tả v2 mục V có **một component** dùng lại ở mọi portal ([design-system §6.4](design-system.md#64-component-chức-năng-dùng-chung-đặc-tả-v2-mục-v)): `ApprovalInbox` (SCR-ACC-027..030), `NotificationBell` + `NotificationItem` (SCR-OPS-012), `SupportThread` (SCR-TKT-019..024), `ReportExportDialog` (SCR-AIM-013..015, SCR-PAY-025), `AuditLogTable` (SCR-ACC-032, SCR-TTM-009). Portal chỉ đổi bộ lọc mặc định và hành động được phép.
- Vị trí cố định: chuông thông báo và huy hiệu phê duyệt luôn ở header; mục "Phê duyệt", "Hỗ trợ", "Báo cáo" cùng tên ở mọi sidebar có chúng.
- Một tài khoản nhiều role thấy cùng một hộp thông báo ở mọi portal; chuyển portal không làm mất hold, bản nháp hay bộ lọc đang dùng ([navigation.md §5](navigation.md#5-người-dùng-nhiều-role--chuyển-portal-và-ngữ-cảnh)).
- Ghi chú nội bộ của case hỗ trợ và lý do khóa ghế **không bao giờ** hiện ở Customer Portal; khách thấy trạng thái ghế đã gộp 4 nhóm (D15, [design-system §2.2.2](design-system.md#222-chế-độ-khách--4-nhóm-quyết-định-d15)).

## 4. Kiểm tra tuân thủ khi review thiết kế

| Câu hỏi | Nguyên tắc |
|---|---|
| Người dùng có biết còn bao nhiêu thời gian không? | DP-01 |
| Nếu mất kết nối 10 giây, UI có nói thật không? | DP-02 |
| Khách hiểu vì sao mình ở vị trí này trong hàng đợi không? | DP-03 |
| Gợi ý có lý do bằng lời không? | DP-04 |
| Dùng được chỉ bằng bàn phím / không phân biệt màu được không? | DP-05 |
| Thông điệp lỗi có nói việc tiếp theo bằng tiếng Việt không? | DP-06, DP-07 |
| Có số nào client tự tính mà server không xác nhận không? | DP-08 |
| Hành động hàng loạt có nêu phạm vi tác động và lý do không? | DP-09 |
| Người dùng có nhầm dữ liệu mô phỏng với dữ liệu thật không? | DP-10 |
| Phê duyệt/thông báo/hỗ trợ có hành xử giống portal khác không? | DP-11 |

## 5. Quyết định mở

| ID | Câu hỏi | Ảnh hưởng |
|---|---|---|
| UI-OD-03 | Có cho tài khoản khai báo nhu cầu tiếp cận gia hạn hold một lần (ví dụ +120 giây) không? | WCAG 2.2.1, BR của MOD-04, có thể bị lạm dụng |
| UI-OD-04 | Ngôn ngữ thứ hai (tiếng Anh) có từ Phase 2 (Customer Portal mua vé) hay để sau Phase 5? | Khối lượng i18n, email, template thông báo MOD-14 |

Các quyết định UI-OD-01, UI-OD-02 về route: [navigation.md §4.2](navigation.md#42-chuẩn-hóa-route-trước-khi-dựng-router); va chạm route: [screen-inventory.md §6](screen-inventory.md#6-va-chạm-route).

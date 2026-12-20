# User Personas — V-TICKET 2.0

> Persona đại diện cho người dùng thật của 10 role. Mã `PER-NN` chỉ dùng **nội bộ** trong nhóm tài liệu
> 03-business-analysis (journey, process tham chiếu). Persona là giả định thiết kế, **chưa được kiểm chứng
> bằng phỏng vấn người dùng thật** — cần xác nhận ở giai đoạn UAT.

## 1. Tổng quan

| ID | Persona | Role | Phase phục vụ | Module chính | Journey |
|---|---|---|---|---|---|
| PER-01 | Huy — fan săn vé giờ mở bán | ROLE-01 GUEST → ROLE-02 CUSTOMER | Phase 2 (công bằng FAE: Phase 4) | WRM, FAE, BKG, PAY | J-01 |
| PER-02 | Minh — trưởng nhóm đi xem cùng bạn | ROLE-02 CUSTOMER | Phase 2 (gợi ý ghế nhóm: Phase 3) | SSA, REC, BKG | J-02 |
| PER-03 | Cô Lan — khách cần hỗ trợ tiếp cận | ROLE-02 CUSTOMER | Phase 2 (ràng buộc tiếp cận trong SSA: Phase 3) | SSA, MAP | J-03 |
| PER-04 | Chị Thảo — ban tổ chức | ROLE-03 ORGANIZER | Phase 1 (GSO: 3, RCV: 4, TWN: 5) | EVT, GSO, TWN, RCV | J-05 |
| PER-05 | Anh Khoa — quản lý địa điểm | ROLE-04 VENUE_MANAGER | Phase 1 | MAP | J-05 |
| PER-06 | Tuấn — nhân viên soát vé | ROLE-05 STAFF | Phase 2 | TKT | J-06 |
| PER-07 | Chị Hạnh — kế toán | ROLE-06 ACCOUNTANT | Phase 2 (duyệt hoàn tiền, đối soát, thanh quyết toán; TTM: Phase 5) | PAY, TTM | J-08 |
| PER-08 | Long — vận hành viên | ROLE-07 OPERATOR | Phase 2 (RCV: 4, TTM: 5) | OPS, WRM, RCV, TTM | J-07 |
| PER-09 | Vy — chuyên viên phân tích | ROLE-08 ANALYST | Phase 3 (FRG); Phase 5 (TWN, LAB, AIM) | TWN, LAB, FRG, AIM | J-09 |
| PER-10 | Anh Phong — quản trị viên | ROLE-09 ADMIN | Phase 1 (RSL: Phase 4) | ACC, EVT, RSL | — |
| PER-11 | Chị Ngọc — quản trị cấp cao | ROLE-10 SUPER_ADMIN | Phase 1 | ACC, OPS | — |

Ngoài ra PER-02 và PER-03 là khách bị ảnh hưởng trong journey sự cố **J-04**.

## 2. Persona khách hàng

### PER-01 — Huy, fan săn vé giờ mở bán

| Thuộc tính | Nội dung |
|---|---|
| Hồ sơ | 21 tuổi, sinh viên, mua vé concert K-pop/V-pop 3–4 lần/năm, chủ yếu trên điện thoại |
| Bối cảnh | Chờ đúng 10:00 ngày mở bán, mở nhiều tab, mạng 4G không ổn định |
| Mục tiêu | Mua được 2 vé hạng tốt trước khi hết; biết chắc mình còn cơ hội hay không |
| Pain points (AS-IS) | Trang trắng/lỗi 502 khi mở bán; ghế đã chọn bị "người khác lấy" lúc thanh toán; bị trừ tiền nhưng không có vé; bot và phe vé gom hết |
| Nhu cầu với V-TICKET | Phòng chờ hiển thị vị trí, thời gian chờ ước tính; giữ ghế chắc chắn 5 phút có đồng hồ đếm ngược; thanh toán bấm lại không bị trừ hai lần |
| Hành vi cần thiết kế | Refresh liên tục, mở nhiều tab → hệ thống phải nhận diện một lượt xếp hàng/người, một hold active/suất diễn |
| Tín hiệu thành công | Biết kết quả (mua được/không) trong thời gian hợp lý; không mất tiền oan |
| Câu nói | "Hết vé thì thôi, nhưng đừng để em chờ 30 phút rồi báo lỗi." |

### PER-02 — Minh, trưởng nhóm đi xem cùng bạn

| Thuộc tính | Nội dung |
|---|---|
| Hồ sơ | 29 tuổi, nhân viên văn phòng, thường mua 4–6 vé cho nhóm bạn/gia đình |
| Mục tiêu | 5 ghế **liền nhau** cùng hàng, ngân sách ≤ 1.500.000 VND/vé |
| Pain points | Phải tự dò sơ đồ để tìm 5 ghế trống liền nhau; chọn xong một ghế thì ghế bên cạnh đã bị giữ; nhóm bị tách hai hàng |
| Nhu cầu | Nhập số người + ngân sách → hệ thống đề xuất vài phương án ghế liền nhau kèm lý do; giữ cả nhóm ghế trong một thao tác (tối đa 6 vé/đơn) |
| Tín hiệu thành công | Cả nhóm ngồi cạnh nhau; nếu có sự cố, nhóm vẫn được giữ cùng nhau |
| Câu nói | "Đi xem cùng nhau mà ngồi mỗi đứa một chỗ thì mua làm gì." |

### PER-03 — Cô Lan, khách cần hỗ trợ tiếp cận

| Thuộc tính | Nội dung |
|---|---|
| Hồ sơ | 58 tuổi, dùng xe lăn, đi cùng con gái; dùng máy tính bảng, cỡ chữ lớn |
| Mục tiêu | Vị trí xe lăn có lối đi thuận tiện + ghế người đi kèm ngay cạnh |
| Pain points | Sơ đồ không ghi rõ ghế tiếp cận; phải gọi điện cho BTC; giao diện kéo-thả khó dùng |
| Nhu cầu | Bộ lọc "ghế tiếp cận"; chọn ghế bằng danh sách/bàn phím thay vì chỉ canvas; tương phản tốt (WCAG 2.1 AA); khi đóng khu vực, ghế thay thế vẫn đảm bảo tiếp cận |
| Tín hiệu thành công | Tự hoàn tất đặt vé không cần gọi hỗ trợ |
| Câu nói | "Tôi chỉ cần biết chắc chỗ đó xe lăn vào được." |

## 3. Persona tổ chức và đối tác

### PER-04 — Chị Thảo, ban tổ chức

| Thuộc tính | Nội dung |
|---|---|
| Hồ sơ | 35 tuổi, trưởng bộ phận bán vé của công ty tổ chức sự kiện, 10–15 show/năm, sức chứa 2.000–50.000 ghế |
| Mục tiêu | Bán hết vé, giảm ghế lẻ, mở bán không sập, xử lý sự cố nhanh và có kiểm soát |
| Pain points | Ghế lẻ còn sót làm giảm doanh thu; quyết định giá/lịch mở bán theo cảm tính; sự cố sân khấu sát giờ phải gọi từng khách đổi ghế bằng Excel |
| Nhu cầu | Mô phỏng chính sách trước khi mở bán; phân bổ lô cho đặt đoàn; xem so sánh phương án phục hồi và duyệt trong một màn hình |
| Quyền then chốt | Tạo sự kiện, mở/tạm dừng bán, phê duyệt nghiệp vụ phương án phục hồi (SOD-02) |
| Câu nói | "Tôi cần con số trước khi quyết, không phải sau khi đã mất tiền." |

### PER-05 — Anh Khoa, quản lý địa điểm

| Thuộc tính | Nội dung |
|---|---|
| Hồ sơ | 42 tuổi, quản lý nhà hát và một sân vận động; làm việc với nhiều BTC |
| Mục tiêu | Sơ đồ ghế chính xác theo từng cấu hình sân khấu; khóa ghế bị che khuất, khu kỹ thuật |
| Pain points | Mỗi show lại vẽ sơ đồ mới; sửa sơ đồ khi đã bán vé gây lệch ghế |
| Nhu cầu | Sinh ghế theo khu/hàng tự động, nhân bản sơ đồ, phiên bản đã publish bất biến (INV-008), đánh dấu ghế tiếp cận/ghế bị che |
| Câu nói | "Sơ đồ đã bán vé thì không ai được sửa nữa." |

### PER-06 — Tuấn, nhân viên soát vé

| Thuộc tính | Nội dung |
|---|---|
| Hồ sơ | 24 tuổi, nhân viên thời vụ, dùng điện thoại Android tại cổng, ca 3–4 giờ |
| Mục tiêu | Quét vé trong 1–2 giây, kết quả rõ ràng xanh/đỏ, không phải phán xử tranh cãi |
| Pain points | Vé chụp màn hình dùng hai lần; mạng tại cổng chập chờn; không biết vé bị đổi ghế do sự cố |
| Nhu cầu | App `/staff/...` chỉ thấy cổng được phân công, tên khách che một phần; thông báo lý do từ chối (đã check-in, vé đã thu hồi, sai suất diễn) |
| Giới hạn | Không sửa đơn, không hoàn tiền, không đổi ghế (SOD-05) |
| Câu nói | "Máy báo đỏ thì tôi cần biết nói gì với khách." |

### PER-07 — Chị Hạnh, kế toán

| Thuộc tính | Nội dung |
|---|---|
| Hồ sơ | 38 tuổi, kế toán của BTC (scope Organization) |
| Mục tiêu | Mọi khoản thu – hoàn khớp sổ cái; duyệt hoàn tiền vượt ngưỡng nhanh, có căn cứ |
| Pain points | Hoàn tiền thủ công dễ trùng; giao dịch "trừ tiền nhưng không có vé" khó truy vết |
| Nhu cầu | Hàng đợi duyệt hoàn tiền tại `/finance/...`; báo cáo đối soát; xem chuỗi sự kiện của một đơn; theo dõi tiến độ hoàn tiền hàng loạt |
| Giới hạn | Không tự duyệt yêu cầu do mình tạo (SOD-01) |
| Câu nói | "Sổ phải cân, lệch một đồng tôi cũng phải giải trình." |

## 4. Persona nền tảng

### PER-08 — Long, vận hành viên

| Thuộc tính | Nội dung |
|---|---|
| Hồ sơ | 30 tuổi, trực Operations Center trong các đợt mở bán lớn |
| Mục tiêu | Phát hiện bất thường sớm (hàng đợi tắc, tỷ lệ xung đột giữ ghế tăng, outbox trễ); xử lý sự cố đúng quy trình |
| Pain points | Phải truy vấn DB thủ công; không có công cụ đề xuất phương án đổi ghế hàng loạt |
| Nhu cầu | Dashboard `/ops/...` thời gian thực; tạo incident, phân tích tác động, sinh và dry-run phương án phục hồi; thực thi sau khi được duyệt |
| Giới hạn | Tạo và thực thi phương án, **không** tự phê duyệt (SOD-02); thấy PII dạng che |
| Câu nói | "Tôi cần biết bao nhiêu khách bị ảnh hưởng trước khi gọi cho BTC." |

### PER-09 — Vy, chuyên viên phân tích

| Thuộc tính | Nội dung |
|---|---|
| Hồ sơ | 27 tuổi, data analyst, thành thạo SQL/Python |
| Mục tiêu | So sánh thuật toán phân bổ, mô phỏng chính sách giá/mở bán, đánh giá mô hình dự báo |
| Pain points | Kết quả mô phỏng không tái lập; dữ liệu thử lẫn dữ liệu thật |
| Nhu cầu | Operations Center: Simulation Studio `/ops/simulation/...` có seed, Performance Lab `/ops/lab/...`, phân tích `/ops/analytics/...`; dữ liệu tổng hợp/ẩn danh; báo cáo orphan rate, occupancy |
| Giới hạn | Không xem PII, không sửa dữ liệu vận hành (INV-012) |
| Câu nói | "Chạy lại cùng seed mà ra số khác thì tôi không dám báo cáo." |

### PER-10 — Anh Phong, quản trị viên

| Thuộc tính | Nội dung |
|---|---|
| Hồ sơ | 33 tuổi, quản trị nền tảng |
| Mục tiêu | Duyệt tổ chức và sự kiện đúng hạn; xử lý khiếu nại, tranh chấp bán lại; khóa tài khoản gian lận |
| Pain points | Không có lịch sử thay đổi để đối chiếu khi tranh chấp |
| Nhu cầu | Hộp phê duyệt `/admin/approvals` (tổ chức, sự kiện, đổi sơ đồ, chính sách giá… qua engine phê duyệt MOD-01); tra cứu audit `/admin/audit` |
| Giới hạn | Không duyệt sự kiện của tổ chức mình là thành viên (SOD-03); không vượt invariant |

### PER-11 — Chị Ngọc, quản trị cấp cao

| Thuộc tính | Nội dung |
|---|---|
| Hồ sơ | 40 tuổi, phụ trách bảo mật và cấu hình nền tảng |
| Mục tiêu | Quản lý role/permission, chính sách mặc định, truy cập khẩn cấp có kiểm soát |
| Nhu cầu | Gán role nền tảng theo two-person rule (SOD-04); break-glass có lý do, tối đa 60 phút (đề xuất), cảnh báo các Super Admin khác |
| Giới hạn | Không tự nâng quyền; không đọc mật khẩu/token; không sửa audit log |

## 5. Ma trận Persona × Nhu cầu cốt lõi

| Nhu cầu | PER-01 | PER-02 | PER-03 | PER-04 | PER-05 | PER-06 | PER-07 | PER-08 | PER-09 | PER-10 | PER-11 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Không bán trùng ghế | ●●● | ●●● | ●●● | ●●● | ● | ●● | ●● | ●●● | ● | ● | ● |
| Ghế liền nhau / tối ưu | ● | ●●● | ●●● | ●●● | ●● | — | — | ● | ●●● | — | — |
| Chịu tải giờ mở bán | ●●● | ●● | ● | ●●● | — | — | — | ●●● | ●● | — | ● |
| Mô phỏng tái lập | — | — | — | ●●● | ● | — | — | ●● | ●●● | — | — |
| Phục hồi sự cố | ● | ●●● | ●●● | ●●● | ●● | ●● | ●● | ●●● | ● | ● | — |
| Tài chính chính xác | ●●● | ●● | ●● | ●● | — | — | ●●● | ●● | — | ● | ● |
| Bảo mật / audit | ● | ● | ● | ●● | ● | ● | ●●● | ●● | ● | ●●● | ●●● |

`●●●` rất quan trọng · `●●` quan trọng · `●` liên quan · `—` không liên quan.

## 6. Liên kết

- [User Journeys](user-journeys.md) · [Stakeholders](stakeholders.md) · [Role Overview](../05-roles-permissions/role-overview.md)

# Đặc tả sản phẩm V-TICKET 2.0 — phiên bản 2 (nguồn yêu cầu gốc)

> Nội dung do người dùng cung cấp ngày 20/12/2026, lưu lại để làm **nguồn yêu cầu gốc** cho đợt đồng bộ tài liệu thứ hai.
> Văn bản giữ nguyên ý và câu chữ; chỉ chuyển sang định dạng Markdown (tiêu đề, bảng) và vẽ lại 3 sơ đồ ở mục VII bằng Mermaid từ nhãn nút trong bản gốc.
> Mọi con số trong tài liệu này là **mục tiêu thiết kế/kiểm thử**, chưa được đo hay chứng minh.
> Cách đặc tả này được ánh xạ vào bộ tài liệu: xem [spec-v2-mapping.md](spec-v2-mapping.md).

## I. Tổng quan hệ thống

#### 1. Quy mô mục tiêu

| Thông số | Mục tiêu mô phỏng |
|---|---|
| Số lượng ghế mỗi sự kiện | 50.000 |
| Người truy cập khi mở bán | 200.000 |
| Người dùng đồng thời | 50.000 |
| Thời gian giữ ghế mặc định | 5 phút |
| Số vé tối đa mỗi đơn | 6 |
| Số hạng vé | 8 |
| Chương trình khuyến mãi | 15 |
| Số module | 20 |
| Số vai trò | 10 |
| Tỷ lệ bán trùng ghế cho phép | 0% |

Đây là các mục tiêu thiết kế và kiểm thử, chưa phải năng lực thực tế đã được chứng minh.

#### 2. Phạm vi ứng dụng

- Concert, lễ hội âm nhạc.
- Sân vận động, sự kiện thể thao.
- Rạp chiếu phim.
- Nhà hát.
- Hội nghị, hội thảo.
- Triển lãm.
- Chương trình biểu diễn nghệ thuật.
- Sự kiện nội bộ doanh nghiệp.
- Khu vui chơi, giải trí có phân bổ chỗ ngồi.

## II. Danh sách 20 module

| ID | Module | Chức năng chính |
|---|---|---|
| M01 | Account & Identity Management | Quản lý tài khoản và phân quyền |
| M02 | Event Management | Quản lý sự kiện và mở bán |
| M03 | Seat Map Engine | Thiết kế sơ đồ chỗ ngồi |
| M04 | Real-time Booking Engine | Đặt vé và giữ ghế thời gian thực |
| M05 | Virtual Waiting Room | Phòng chờ trực tuyến |
| M06 | Smart Seat Allocation | Tự động lựa chọn ghế |
| M07 | Dynamic Pricing Engine | Định giá vé động |
| M08 | Wallet & Payment | Ví, thanh toán và đối soát |
| M09 | Ticket Issuance & Check-in | Phát hành vé và kiểm soát vào cửa |
| M10 | Ticket Resale Marketplace | Sàn chuyển nhượng vé |
| M11 | AI & Machine Learning | Dự báo và phân tích thông minh |
| M12 | Adaptive Recovery Engine | Xử lý sự cố và tái phân bổ ghế |
| M13 | Simulation & Performance Laboratory | Giả lập và kiểm thử hiệu năng |
| M14 | Infrastructure & DevOps | Hạ tầng và vận hành hệ thống |
| M15 | Global Seat Optimization | Tối ưu chỗ ngồi toàn cục |
| M16 | Fair Access Engine | Đảm bảo công bằng khi mua vé |
| M17 | Predictive Seat Fragmentation | Dự báo phân mảnh ghế |
| M18 | Explainable Seat Recommendation | Giải thích kết quả đề xuất ghế |
| M19 | Event Digital Twin | Mô phỏng sự kiện trước khi vận hành |
| M20 | Transaction Time Machine | Truy vết và tái hiện giao dịch |

## III. Vai trò người dùng – Roles & Permissions

#### 1. Danh sách 10 role

| ID | Role | Vai trò | Quyền hạn chính |
|---|---|---|---|
| R01 | Guest | Khách chưa đăng nhập | Xem và tìm kiếm sự kiện |
| R02 | Customer | Khách hàng | Đặt vé, thanh toán, chuyển nhượng, hoàn vé |
| R03 | Organizer | Ban tổ chức | Tạo, cấu hình và quản lý sự kiện |
| R04 | Venue Manager | Quản lý địa điểm | Quản lý địa điểm, sơ đồ và tình trạng ghế |
| R05 | Staff | Nhân viên | Kiểm tra vé và hỗ trợ tại sự kiện |
| R06 | Accountant | Kế toán | Đối soát, quản lý giao dịch, hoàn tiền |
| R07 | Operator | Nhân viên vận hành | Điều phối mở bán, hàng đợi và xử lý sự cố |
| R08 | Analyst | Chuyên viên phân tích | Phân tích dữ liệu, dự báo, mô phỏng |
| R09 | Admin | Quản trị viên | Quản lý và kiểm duyệt hoạt động nền tảng |
| R10 | Super Admin | Quản trị cấp cao | Quản lý cấu hình và quyền toàn hệ thống |

#### 2. Nguyên tắc phân quyền

Hệ thống áp dụng RBAC kết hợp phạm vi tài nguyên.

- Một người dùng có thể có nhiều role.
- Một người dùng có thể thuộc nhiều tổ chức.
- Organizer chỉ quản lý sự kiện thuộc phạm vi được giao.
- Venue Manager chỉ quản lý địa điểm được phân công.
- Staff chỉ kiểm vé tại sự kiện, suất diễn và cổng được cấp quyền.
- Accountant không được tự ý chỉnh sửa lịch sử giao dịch.
- Analyst sử dụng dữ liệu phù hợp với quyền truy cập, ưu tiên dữ liệu đã ẩn danh.
- Các thao tác nhạy cảm phải được ghi nhật ký.
- Những nghiệp vụ có rủi ro cao có thể yêu cầu phê duyệt hai cấp.

## IV. Chi tiết chức năng của từng module

### NHÓM A — QUẢN LÝ NỀN TẢNG VÀ SỰ KIỆN

#### M01. Account & Identity Management

Quản lý tài khoản, tổ chức và phân quyền

Role: Tất cả người dùng.

##### 1.1. Authentication – Xác thực

- Đăng ký tài khoản.
- Đăng nhập bằng email, số điện thoại.
- Đăng nhập Google.
- Xác thực email.
- Xác thực OTP.
- Quên mật khẩu.
- Đặt lại mật khẩu.
- Đổi mật khẩu.
- Xác thực hai lớp.
- JWT và Refresh Token.
- Đăng xuất.
- Đăng xuất khỏi tất cả thiết bị.

##### 1.2. User Profile – Hồ sơ cá nhân

- Xem và cập nhật thông tin.
- Quản lý ảnh đại diện.
- Quản lý thông tin liên hệ.
- Quản lý sở thích sự kiện.
- Cấu hình vị trí ghế yêu thích.
- Cấu hình nhu cầu hỗ trợ tiếp cận.
- Quản lý tùy chọn thông báo.
- Yêu cầu khóa hoặc xóa tài khoản.

##### 1.3. Session Management

- Quản lý phiên đăng nhập.
- Danh sách thiết bị đăng nhập.
- Thu hồi phiên đăng nhập.
- Lịch sử đăng nhập.
- Cảnh báo đăng nhập bất thường.
- Kiểm soát phiên đồng thời.

##### 1.4. Organization Management

- Đăng ký tổ chức.
- Xác minh tổ chức.
- Quản lý thông tin doanh nghiệp.
- Mời thành viên.
- Phân công nhân sự.
- Phân công theo sự kiện.
- Quản lý thành viên và trạng thái hoạt động.
- Chuyển quyền quản lý tổ chức.

##### 1.5. Role & Permission

- Quản lý role.
- Quản lý permission.
- Gán và thu hồi quyền.
- Phân quyền theo tổ chức.
- Phân quyền theo địa điểm.
- Phân quyền theo sự kiện.
- Phân quyền theo tài nguyên.
- Lịch sử thay đổi quyền.

##### 1.6. Administration

- Danh sách người dùng.
- Tìm kiếm và lọc tài khoản.
- Khóa và mở khóa tài khoản.
- Quản lý yêu cầu xác minh.
- Quản lý tài khoản vi phạm.
- Nhật ký hoạt động người dùng.

#### M02. Event Management

Quản lý toàn bộ vòng đời sự kiện

Role: Guest, Customer, Organizer, Venue Manager, Operator, Admin.

##### 2.1. Event Discovery – Khám phá sự kiện

- Trang chủ.
- Danh sách sự kiện.
- Sự kiện nổi bật.
- Sự kiện sắp diễn ra.
- Sự kiện đang mở bán.
- Sự kiện theo địa điểm.
- Tìm kiếm theo từ khóa.
- Lọc theo ngày, giá, danh mục và khu vực.
- Sắp xếp kết quả.
- Xem chi tiết sự kiện.
- Yêu thích sự kiện.
- Theo dõi ban tổ chức.
- Đăng ký nhận thông báo mở bán.
- Chia sẻ sự kiện.

##### 2.2. Event Management – Quản lý sự kiện

- Tạo sự kiện.
- Chỉnh sửa sự kiện.
- Sao chép sự kiện.
- Lưu bản nháp.
- Quản lý banner, poster, video.
- Quản lý nội dung mô tả.
- Quản lý danh mục.
- Quản lý nghệ sĩ, diễn giả.
- Quản lý nhà tài trợ.
- Cấu hình điều khoản tham gia.
- Cấu hình độ tuổi.
- Gửi yêu cầu kiểm duyệt.
- Phê duyệt hoặc từ chối.
- Xuất bản sự kiện.
- Tạm dừng sự kiện.
- Hoãn sự kiện.
- Hủy sự kiện.
- Lưu trữ sự kiện.

##### 2.3. Venue Management – Quản lý địa điểm

- Tạo địa điểm.
- Quản lý địa chỉ và tọa độ.
- Quản lý sức chứa.
- Quản lý khu vực.
- Quản lý cổng vào.
- Quản lý tiện ích.
- Quản lý lối đi.
- Quản lý ghế hỗ trợ tiếp cận.
- Quản lý lịch sử dụng địa điểm.
- Kiểm tra trùng lịch.
- Quản lý thời gian bảo trì.

##### 2.4. Event Session – Quản lý suất diễn

- Tạo nhiều suất diễn.
- Cấu hình thời gian bắt đầu, kết thúc.
- Cấu hình thời gian mở cổng.
- Gán địa điểm và sơ đồ ghế.
- Quản lý kho vé riêng theo suất.
- Cấu hình giá từng suất.
- Thay đổi lịch diễn.
- Hủy từng suất diễn.
- Xử lý khách hàng bị ảnh hưởng.

##### 2.5. Ticket Configuration – Cấu hình vé

- Tạo hạng vé VIP, Standard, Premium.
- Vé có số ghế.
- Vé không phân ghế.
- Vé miễn phí.
- Vé mời.
- Vé nhóm.
- Vé thành viên.
- Vé Early Bird.
- Giới hạn số vé mỗi người.
- Giới hạn số vé mỗi đơn.
- Cấu hình quyền chuyển nhượng.
- Cấu hình quyền hoàn vé.
- Cấu hình thời hạn sử dụng.

##### 2.6. Sale Campaign – Quản lý đợt mở bán

- Mở bán trước.
- Mở bán công khai.
- Mở bán cho thành viên.
- Mở bán theo mã mời.
- Phân bổ số lượng vé từng đợt.
- Cấu hình thời gian bắt đầu và kết thúc.
- Tạm dừng và tiếp tục mở bán.
- Đóng đợt bán.
- Chuyển số vé còn lại sang đợt tiếp theo.

##### 2.7. Promotion Management

- Tạo mã giảm giá.
- Giảm theo phần trăm.
- Giảm số tiền cố định.
- Giảm theo số lượng vé.
- Khuyến mãi theo nhóm.
- Khuyến mãi theo thành viên.
- Giới hạn lượt sử dụng.
- Giới hạn ngân sách khuyến mãi.
- Cấu hình điều kiện kết hợp mã.
- Thống kê hiệu quả khuyến mãi.

Vòng đời sự kiện

```mermaid
flowchart TD
    A["Đăng ký tổ chức"] --> B["Xác minh tổ chức"] --> C["Tạo sự kiện"] --> D["Chọn địa điểm"] --> E["Thiết kế sơ đồ"]
    E --> F["Cấu hình hạng vé"] --> G["Cấu hình giá và chính sách"] --> H["Mô phỏng sự kiện"] --> I{"Phương án phù hợp?"}
    I -- Chưa --> G
    I -- Có --> J["Gửi kiểm duyệt"] --> K["Phê duyệt"] --> L["Mở bán"] --> M["Theo dõi vận hành"]
    M --> N["Tổ chức sự kiện"] --> O["Check-in"] --> P["Đối soát doanh thu"] --> Q["Phân tích và tổng kết"]
```

#### M03. Seat Map Engine

Trình thiết kế và quản lý sơ đồ chỗ ngồi

Role: Organizer, Venue Manager, Operator, Customer.

Đây là một trong những module có chiều sâu kỹ thuật Frontend lớn nhất.

##### 3.1. Seat Map Editor

- Tạo sơ đồ mới.
- Sử dụng sơ đồ mẫu.
- Thiết lập kích thước bản vẽ.
- Tạo sân khấu.
- Tạo khán đài.
- Tạo khu vực hình chữ nhật.
- Tạo khu vực hình tròn.
- Tạo khu vực hình vòng cung.
- Tạo khu vực đa giác.
- Tạo hàng ghế.
- Tự động sinh hàng nghìn ghế.
- Đánh số ghế tự động.
- Đặt tên hàng ghế.
- Thiết lập khoảng cách giữa ghế.
- Thiết lập khoảng cách giữa các hàng.
- Tạo lối đi.
- Tạo cổng ra vào.
- Tạo khu vực đứng.
- Tạo khu vực dành cho xe lăn.
- Đánh dấu vật cản và vùng hạn chế tầm nhìn.

##### 3.2. Công cụ chỉnh sửa

- Drag & Drop.
- Zoom In/Zoom Out.
- Pan.
- Rotate.
- Resize.
- Multi-select.
- Copy/Paste.
- Duplicate.
- Undo/Redo.
- Group/Ungroup.
- Căn chỉnh đối tượng.
- Snap to Grid.
- Khóa đối tượng.
- Quản lý layer.
- Xóa hàng loạt.

##### 3.3. Seat Configuration

- Gán hạng vé theo ghế.
- Gán giá theo khu vực.
- Gán màu sắc.
- Đánh dấu ghế VIP.
- Đánh dấu ghế bị hỏng.
- Đánh dấu ghế bảo trì.
- Đánh dấu ghế bị che khuất.
- Đánh dấu ghế dành riêng.
- Cấu hình ghế đi kèm.
- Cấu hình ghế không được bán.

##### 3.4. Seat Map Validation

- Kiểm tra ghế chồng lên nhau.
- Kiểm tra trùng mã ghế.
- Kiểm tra ghế nằm ngoài khu vực.
- Kiểm tra ghế chưa được gán hạng vé.
- Kiểm tra sức chứa.
- Kiểm tra cấu hình giá.
- Kiểm tra tính hợp lệ của sơ đồ.
- Phát hiện thay đổi ảnh hưởng tới vé đã bán.

##### 3.5. Version Management

- Lưu phiên bản sơ đồ.
- So sánh hai phiên bản.
- Khôi phục phiên bản cũ trong phạm vi an toàn.
- Nhân bản sơ đồ.
- Import/Export JSON.
- Xem trước sơ đồ.
- Xuất bản sơ đồ.
- Quản lý lịch sử chỉnh sửa.

##### 3.6. Customer Seat Viewer

- Xem sơ đồ tương tác.
- Xem trạng thái ghế thời gian thực.
- Xem giá từng ghế.
- Lọc ghế theo ngân sách.
- Lọc ghế theo hạng.
- Tìm ghế theo mã.
- Xem khoảng cách tới sân khấu.
- Xem thông tin góc nhìn ước tính.
- Chọn và bỏ chọn ghế.
- Hiển thị ghế được đề xuất.

### NHÓM B — ĐẶT VÉ VÀ ĐIỀU PHỐI TRUY CẬP

#### M04. Real-time Booking Engine

Bộ máy đặt vé và giữ ghế thời gian thực

Role: Customer, Operator, Admin.

##### 4.1. Seat Inventory

- Quản lý kho ghế theo suất diễn.
- Quản lý số lượng vé không phân ghế.
- Kiểm tra tình trạng ghế.
- Đồng bộ kho vé.
- Cập nhật trạng thái ghế thời gian thực.
- Khóa và mở khóa ghế theo quyền hạn.
- Phân bổ ghế theo đợt mở bán.

##### 4.2. Seat Hold – Giữ ghế

- Giữ một ghế.
- Giữ nhiều ghế cùng lúc.
- Giữ nguyên nhóm ghế theo yêu cầu.
- Đếm ngược thời gian giữ ghế.
- Hủy giữ ghế.
- Tự động giải phóng ghế hết hạn.
- Kiểm tra quyền sở hữu lượt giữ ghế.
- Kiểm soát nhiều tab trình duyệt.
- Khôi phục phiên giữ ghế khi tải lại trang.
- Xử lý mất kết nối.
- Ngăn nhiều người cùng giữ một ghế.

##### 4.3. Cart & Checkout

- Thêm vé vào giỏ hàng.
- Xóa vé khỏi giỏ.
- Thay đổi lựa chọn ghế.
- Nhập thông tin người tham dự.
- Áp dụng voucher.
- Tính phí dịch vụ.
- Hiển thị tổng thanh toán.
- Xác nhận thông tin.
- Chuyển sang thanh toán.

##### 4.4. Order Management

- Tạo đơn hàng.
- Sinh mã đơn hàng.
- Xem chi tiết đơn.
- Theo dõi trạng thái đơn.
- Hủy đơn chưa thanh toán.
- Tự động đóng đơn hết hạn.
- Lịch sử mua vé.
- Tìm kiếm đơn hàng.
- Xử lý đơn hàng bất thường.
- Yêu cầu hoàn vé.

##### 4.5. Concurrency Control

- Ngăn bán trùng ghế.
- Ngăn tạo đơn hàng trùng.
- Xử lý yêu cầu gửi lại.
- Kiểm soát giao dịch đồng thời.
- Xử lý thanh toán sát thời điểm hết hạn.
- Khôi phục trạng thái khi máy chủ gặp sự cố.
- Đồng bộ lại dữ liệu khi WebSocket kết nối lại.

Trạng thái ghế

| Trạng thái | Ý nghĩa |
|---|---|
| AVAILABLE | Có thể đặt |
| HELD | Đang được giữ |
| PAYMENT_PENDING | Đang chờ kết quả thanh toán |
| SOLD | Đã bán |
| BLOCKED | Bị khóa |
| MAINTENANCE | Đang bảo trì |
| RESERVED | Dành riêng |
| RECOVERY_HOLD | Đang giữ để xử lý sự cố |

Trạng thái check-in và chuyển nhượng được quản lý riêng trên vé để tránh nhầm lẫn với trạng thái kho ghế.

#### M05. Virtual Waiting Room

Hệ thống phòng chờ trực tuyến

Role: Customer, Organizer, Operator, Admin.

##### 5.1. Customer Queue

- Tham gia hàng đợi.
- Cấp mã hàng đợi.
- Hiển thị vị trí hiện tại.
- Hiển thị số người phía trước.
- Ước tính thời gian chờ.
- Cập nhật vị trí thời gian thực.
- Thông báo khi đến lượt.
- Giữ vị trí khi tải lại trang.
- Khôi phục khi mất kết nối.
- Rời hàng đợi.
- Xử lý trường hợp bỏ lượt.

##### 5.2. Admission Control

- Giới hạn người truy cập trang đặt vé.
- Cấp quyền truy cập có thời hạn.
- Kiểm tra quyền trước khi đặt vé.
- Điều chỉnh tốc độ cho người vào.
- Tự động giảm lưu lượng khi quá tải.
- Tạm dừng cấp lượt.
- Tiếp tục cấp lượt.
- Thu hồi quyền hết hạn.

##### 5.3. Queue Configuration

- FIFO – đến trước phục vụ trước.
- Hàng đợi ưu tiên.
- Hàng đợi theo đợt mở bán.
- Hàng đợi cho thành viên.
- Hàng đợi ngẫu nhiên trước giờ mở bán.
- Cấu hình thời gian chờ tối đa.
- Cấu hình số người được vào mỗi phút.

##### 5.4. Queue Dashboard

- Tổng số người đang chờ.
- Số người đã được vào.
- Tốc độ xử lý.
- Thời gian chờ trung bình.
- Tỷ lệ bỏ hàng đợi.
- Số phiên bất thường.
- Biểu đồ lưu lượng truy cập.
- Điều chỉnh tham số vận hành.

#### M06. Smart Seat Allocation

Tự động lựa chọn ghế phù hợp cho từng khách hàng

Role: Customer, Organizer, Analyst.

##### 6.1. Khai báo nhu cầu

- Số lượng người.
- Tổng ngân sách.
- Ngân sách mỗi vé.
- Hạng vé mong muốn.
- Khu vực mong muốn.
- Khoảng cách tới sân khấu.
- Ưu tiên vị trí trung tâm.
- Ưu tiên gần lối đi.
- Ưu tiên ngồi cạnh nhau.
- Yêu cầu hỗ trợ tiếp cận.
- Cho phép hoặc không cho phép tách nhóm.

##### 6.2. Chế độ lựa chọn ghế

| Chế độ | Mục tiêu |
|---|---|
| Best Available | Phương án tổng thể tốt nhất |
| Cheapest | Tổng chi phí thấp nhất |
| Best View | Góc nhìn tốt nhất theo dữ liệu sơ đồ |
| Closest to Stage | Gần sân khấu nhất |
| Family Mode | Ưu tiên nhóm gia đình |
| Group Mode | Ưu tiên nhóm đông người |
| Accessibility Mode | Đáp ứng nhu cầu tiếp cận |
| Balanced Mode | Cân bằng giá và chất lượng vị trí |

##### 6.3. Thuật toán lựa chọn

- Tìm dãy ghế liên tiếp.
- Tìm ghế cùng hàng.
- Tìm ghế gần nhau giữa nhiều hàng.
- Tính khoảng cách.
- Tính góc nhìn.
- Tính tổng chi phí.
- Tính mức độ liền kề.
- Đánh giá mức độ phân mảnh.
- Xếp hạng phương án.
- Tìm phương án thay thế.
- Kiểm tra lại tình trạng ghế trước khi giữ.

##### 6.4. So sánh phương án

Ví dụ khách hàng cần 4 vé với ngân sách 5 triệu đồng.

| Phương án | Ghế | Tổng tiền | Điểm minh họa |
|---|---|---|---|
| A | A12–A15 | 4.800.000đ | 95/100 |
| B | B20–B23 | 4.400.000đ | 91/100 |
| C | C08–C11 | 3.600.000đ | 84/100 |

Khách hàng được quyền lựa chọn giữa các phương án phù hợp.

### NHÓM C — GIÁ VÉ VÀ TÀI CHÍNH

#### M07. Dynamic Pricing Engine

Hệ thống định giá vé động

Role: Organizer, Accountant, Analyst, Admin.

##### 7.1. Pricing Configuration

- Thiết lập giá gốc.
- Giá theo khu vực.
- Giá theo hàng ghế.
- Giá theo từng ghế.
- Giá theo suất diễn.
- Giá theo đợt mở bán.
- Giá thành viên.
- Giá nhóm.
- Giá Early Bird.
- Giá trần và giá sàn.

##### 7.2. Dynamic Pricing

- Điều chỉnh giá theo tỷ lệ lấp đầy.
- Điều chỉnh giá theo tốc độ bán.
- Điều chỉnh giá theo số ghế còn lại.
- Điều chỉnh giá theo thời gian tới sự kiện.
- Điều chỉnh giá theo nhu cầu từng khu vực.
- Giảm giá khu vực bán chậm.
- Thiết lập giới hạn mức tăng giá.
- Cấu hình khoảng thời gian giữa hai lần thay đổi.

##### 7.3. Price Protection

- Khóa giá trong thời gian giữ ghế hợp lệ.
- Không thay đổi giá đơn hàng đã xác nhận.
- Lưu ảnh chụp thông tin giá tại thời điểm mua.
- Hiển thị chi tiết phí trước thanh toán.
- Lưu lý do thay đổi giá.

##### 7.4. Pricing Analytics

- Lịch sử biến động giá.
- So sánh hiệu quả các chính sách.
- Dự báo doanh thu.
- Mô phỏng thay đổi giá.
- Đánh giá tỷ lệ chuyển đổi theo giá.
- Phê duyệt chính sách giá trước khi áp dụng.

#### M08. Wallet & Payment

Ví điện tử mô phỏng, thanh toán và quản lý tài chính

Role: Customer, Accountant, Organizer, Admin.

##### 8.1. Wallet Management

- Tạo ví.
- Xem số dư.
- Số dư khả dụng.
- Số dư đang bị giữ.
- Nạp tiền mô phỏng.
- Lịch sử biến động số dư.
- Khóa và mở khóa ví.
- Tra cứu giao dịch.

##### 8.2. Payment

- Thanh toán bằng ví.
- Thanh toán qua cổng thanh toán sandbox.
- Thanh toán kết hợp voucher.
- Tạo yêu cầu thanh toán.
- Xác nhận thanh toán.
- Kiểm tra trạng thái thanh toán.
- Xử lý thanh toán thất bại.
- Xử lý thanh toán hết hạn.
- Xử lý callback/webhook trùng.
- Xử lý thanh toán thành công nhưng chưa nhận vé.
- Tạo biên nhận giao dịch.

##### 8.3. Refund Management

- Yêu cầu hoàn tiền.
- Kiểm tra điều kiện hoàn vé.
- Hoàn tiền toàn phần.
- Hoàn tiền một phần.
- Hoàn tiền theo từng vé.
- Hoàn tiền hàng loạt.
- Tính phí hủy vé.
- Phê duyệt hoàn tiền.
- Theo dõi tiến độ hoàn tiền.
- Xử lý hoàn tiền thất bại.
- Thử lại giao dịch hoàn tiền an toàn.

##### 8.4. Double-entry Ledger

- Quản lý tài khoản kế toán.
- Ghi nhận bút toán Nợ/Có.
- Ghi nhận doanh thu.
- Ghi nhận phí nền tảng.
- Ghi nhận phí chuyển nhượng.
- Ghi nhận khoản phải trả ban tổ chức.
- Ghi nhận tiền đang tạm giữ.
- Tạo bút toán bù trừ.
- Tái dựng số dư từ lịch sử giao dịch.

##### 8.5. Reconciliation & Settlement

- Đối soát giao dịch.
- Đối soát cuối ngày.
- Phát hiện giao dịch chênh lệch.
- Xử lý giao dịch thiếu.
- Xử lý giao dịch ghi nhận trùng.
- Tổng hợp doanh thu theo sự kiện.
- Tính phí nền tảng.
- Thanh quyết toán với ban tổ chức.
- Xuất báo cáo CSV/Excel.

Quy tắc nghiệp vụ quan trọng

- Tổng Debit luôn bằng tổng Credit.
- Không chi vượt số dư khả dụng.
- Không ghi nhận một giao dịch hai lần.
- Không sửa trực tiếp bút toán đã ghi sổ.
- Hoàn tiền thông qua giao dịch bù trừ.
- Một khoản thanh toán thành công phải được phát hành vé hoặc xử lý bồi hoàn phù hợp.

### NHÓM D — VÉ ĐIỆN TỬ VÀ CHUYỂN NHƯỢNG

#### M09. Ticket Issuance & Check-in

Phát hành vé và kiểm soát vào cửa

Role: Customer, Staff, Organizer, Operator.

##### 9.1. Ticket Issuance

- Tự động phát hành vé sau thanh toán.
- Sinh mã vé duy nhất.
- Sinh QR Code.
- Gán chủ sở hữu vé.
- Gán thông tin người tham dự.
- Hiển thị thông tin ghế.
- Gửi vé qua email.
- Tải vé PDF.
- Phát hành lại vé theo quyền hạn.
- Thu hồi vé.

##### 9.2. My Tickets

- Danh sách vé đã mua.
- Vé sắp sử dụng.
- Vé đã sử dụng.
- Vé đã hủy.
- Vé đang chuyển nhượng.
- Xem chi tiết vé.
- Xem vị trí ghế.
- Xem hướng dẫn vào cửa.
- Yêu cầu hoàn vé.
- Tặng vé hoặc chuyển quyền sở hữu nếu được phép.

##### 9.3. Check-in

- Quét QR bằng camera điện thoại.
- Nhập mã vé thủ công.
- Kiểm tra tính hợp lệ.
- Kiểm tra đúng sự kiện.
- Kiểm tra đúng suất diễn.
- Kiểm tra đúng cổng.
- Kiểm tra thời gian sử dụng.
- Kiểm tra vé đã sử dụng.
- Xác nhận check-in.
- Ghi nhận thời gian và nhân viên kiểm vé.
- Cảnh báo vé không hợp lệ.
- Xử lý ngoại lệ có phê duyệt.

##### 9.4. Gate Management

- Quản lý cổng.
- Phân công nhân viên.
- Phân bổ khu vực theo cổng.
- Thống kê lượng khách vào.
- Theo dõi tốc độ check-in.
- Phát hiện cổng quá tải.
- Điều phối khách sang cổng phù hợp.

##### 9.5. Ticket Security

- Vô hiệu hóa vé cũ sau khi chuyển nhượng.
- Vô hiệu hóa vé đã hoàn tiền.
- Ngăn check-in nhiều lần.
- Hỗ trợ QR thay đổi theo thời gian ở giai đoạn nâng cao.
- Lưu lịch sử xác thực vé.
- Theo dõi các lần quét bất thường.

#### M10. Ticket Resale Marketplace

Sàn giao dịch và chuyển nhượng vé nội bộ

Role: Customer, Organizer, Accountant, Admin.

##### 10.1. Người bán

- Kiểm tra điều kiện chuyển nhượng.
- Đăng bán vé.
- Thiết lập giá bán lại.
- Xem phí chuyển nhượng.
- Chỉnh sửa tin đăng.
- Hủy tin đăng.
- Theo dõi trạng thái giao dịch.
- Nhận tiền sau khi giao dịch hoàn tất.

##### 10.2. Người mua

- Tìm kiếm vé bán lại.
- Lọc theo giá, khu vực, sự kiện.
- Xem thông tin vị trí ghế.
- Xem giá gốc và giá bán lại.
- Đặt mua vé.
- Thanh toán.
- Nhận vé mới.
- Xem lịch sử giao dịch.

##### 10.3. Transaction Management

- Khóa quyền sử dụng vé trong quá trình giao dịch.
- Tạm giữ tiền trung gian mô phỏng.
- Xác nhận thanh toán.
- Chuyển quyền sở hữu.
- Thu hồi mã vé cũ.
- Phát hành mã vé mới.
- Thu phí chuyển nhượng.
- Chuyển tiền cho người bán.
- Hoàn tác hoặc bồi hoàn khi giao dịch thất bại.

##### 10.4. Resale Policy

- Cấu hình giá bán lại tối đa.
- Giới hạn số lần chuyển nhượng.
- Cấu hình thời hạn chuyển nhượng.
- Cấm chuyển nhượng một số loại vé.
- Phát hiện hành vi đầu cơ.
- Quản lý khiếu nại.
- Xử lý tranh chấp.
- Tạm ngừng giao dịch bất thường.

### NHÓM E — AI, PHÂN TÍCH VÀ XỬ LÝ SỰ CỐ

#### M11. AI & Machine Learning

Phân tích, dự báo và hỗ trợ ra quyết định

Role: Customer, Organizer, Analyst, Operator.

##### 11.1. Demand Forecasting

- Dự báo nhu cầu mua vé.
- Dự báo số lượng người truy cập.
- Dự báo số vé bán được.
- Dự báo thời điểm bán hết.
- Dự báo nhu cầu từng khu vực.
- Dự báo nhu cầu theo hạng vé.

##### 11.2. Recommendation System

- Gợi ý sự kiện.
- Gợi ý sự kiện tương tự.
- Gợi ý khu vực ngồi.
- Cá nhân hóa đề xuất ghế.
- Học từ lịch sử lựa chọn của khách hàng.

##### 11.3. Revenue Forecasting

- Dự báo doanh thu.
- Dự báo tác động của khuyến mãi.
- Đánh giá hiệu quả giá vé.
- Dự báo tỷ lệ lấp đầy.
- Dự báo doanh thu từng khu vực.

##### 11.4. Anomaly Detection

- Phát hiện hành vi mua vé bất thường.
- Phát hiện giữ ghế liên tục.
- Phát hiện giao dịch bất thường.
- Phát hiện hành vi chuyển nhượng bất thường.
- Cảnh báo rủi ro cho bộ phận vận hành.

##### 11.5. Model Management

- Quản lý dataset.
- Làm sạch dữ liệu.
- Huấn luyện mô hình.
- Quản lý phiên bản mô hình.
- So sánh mô hình với phương pháp cơ sở.
- Đánh giá độ chính xác.
- Theo dõi sai số.
- Khôi phục mô hình trước đó.
- Sử dụng thuật toán theo quy tắc khi chưa đủ dữ liệu.

#### M12. Adaptive Recovery Engine ⭐

Hệ thống xử lý sự cố và tái phân bổ chỗ ngồi thích ứng

Role: Organizer, Venue Manager, Operator, Customer, Accountant, Admin.

Đây là một trong những module quan trọng nhất của V-TICKET 2.0.

##### 12.1. Incident Management

- Tạo sự cố.
- Phân loại sự cố.
- Xác định mức độ nghiêm trọng.
- Xác định phạm vi ảnh hưởng.
- Phân công người xử lý.
- Tạm khóa khu vực bị ảnh hưởng.
- Tạm dừng bán vé khi cần.
- Theo dõi tiến độ.
- Đóng sự cố.
- Báo cáo sau sự cố.

##### 12.2. Các loại sự cố

- Ghế bị hỏng.
- Khu vực không thể sử dụng.
- Thay đổi vị trí sân khấu.
- Thay đổi sơ đồ ghế.
- Giảm sức chứa.
- Thay đổi địa điểm.
- Hoãn sự kiện.
- Hủy sự kiện.
- Hủy một suất diễn.
- Thanh toán thành công nhưng chưa có vé.
- Sai lệch dữ liệu đặt vé.

##### 12.3. Impact Analysis

- Xác định số ghế bị ảnh hưởng.
- Xác định đơn hàng liên quan.
- Xác định khách hàng liên quan.
- Xác định nhóm khách đi cùng nhau.
- Xác định nhu cầu hỗ trợ tiếp cận.
- Tính tổng giá trị vé bị ảnh hưởng.
- Dự toán chi phí bồi hoàn.
- Xác định số ghế thay thế khả dụng.

##### 12.4. Automatic Reallocation

- Tìm ghế thay thế cùng hạng.
- Tìm ghế có chất lượng tương đương.
- Giữ các nhóm khách ngồi cùng nhau.
- Ưu tiên đáp ứng nhu cầu tiếp cận.
- Tính chênh lệch giá.
- Đề xuất nâng hạng miễn phí.
- Đề xuất hạ hạng kèm hoàn chênh lệch.
- Tối ưu tổng chi phí bồi thường.
- Tạo nhiều phương án xử lý.

##### 12.5. Customer Resolution

- Gửi thông báo sự cố.
- Gửi phương án thay thế.
- Hiển thị ghế cũ và ghế mới.
- Khách hàng đồng ý.
- Khách hàng từ chối.
- Khách hàng yêu cầu phương án khác.
- Khách hàng yêu cầu hoàn tiền.
- Tính toán lại phương án còn lại.
- Phát hành lại vé.
- Hoàn tiền hoặc bồi thường theo chính sách.

Ví dụ thực tế

Ban tổ chức thay đổi sân khấu khiến 500 ghế đã bán không thể tiếp tục sử dụng.

Kết quả xử lý giả định:

| Phương án xử lý | Số ghế |
|---|---|
| Chuyển sang ghế cùng hạng | 350 |
| Nâng hạng miễn phí | 80 |
| Hạ hạng và hoàn chênh lệch | 40 |
| Hoàn tiền toàn bộ | 30 |
| Tổng | 500 |

Hệ thống có thể tính toán lại phương án sau mỗi lần khách hàng phản hồi, đồng thời bảo toàn những phương án đã được xác nhận.

### NHÓM F — KIỂM THỬ VÀ VẬN HÀNH

#### M13. Simulation & Performance Laboratory

Phòng thí nghiệm mô phỏng và kiểm thử hiệu năng

Role: Operator, Analyst, Admin, Super Admin.

##### 13.1. User Simulation

- Sinh người dùng giả lập.
- Sinh sự kiện giả lập.
- Sinh sơ đồ ghế.
- Sinh đơn hàng.
- Mô phỏng người mua cá nhân.
- Mô phỏng nhóm khách hàng.
- Mô phỏng người bỏ giỏ hàng.
- Mô phỏng thanh toán thất bại.
- Mô phỏng nhiều người cùng chọn ghế.

##### 13.2. Performance Testing

- Load Testing.
- Stress Testing.
- Spike Testing.
- Soak Testing.
- Concurrency Testing.
- Scalability Testing.

##### 13.3. Failure Simulation

- Redis ngừng hoạt động.
- Database mất kết nối.
- Worker bị dừng.
- Server khởi động lại.
- WebSocket mất kết nối.
- Payment Gateway phản hồi chậm.
- Webhook gửi nhiều lần.
- Message Queue bị tồn đọng.
- Hủy sự kiện và hoàn tiền hàng loạt.

##### 13.4. Test Dashboard

- Request/Second.
- Throughput.
- Response Time.
- P50, P95, P99.
- Error Rate.
- CPU, RAM.
- Database Connections.
- Số ghế bán trùng.
- Số giao dịch bị ghi nhận trùng.
- Thời gian phục hồi.
- So sánh kết quả trước và sau tối ưu.

#### M14. Infrastructure & DevOps

Hạ tầng, giám sát và vận hành hệ thống

Role: Operator, Admin, Super Admin và đội ngũ kỹ thuật được phân quyền.

Đây là module kỹ thuật hỗ trợ toàn bộ nền tảng.

##### 14.1. Infrastructure

- Docker.
- Docker Compose.
- Reverse Proxy.
- Load Balancer.
- API Gateway khi cần.
- Database Migration.
- Database Indexing.
- Caching.
- Message Queue.
- Background Worker.
- Scheduled Jobs.
- Object Storage.

##### 14.2. CI/CD

- Tự động kiểm tra source code.
- Lint.
- Unit Test.
- Integration Test.
- End-to-End Test.
- Build ứng dụng.
- Build Docker Image.
- Deploy môi trường.
- Rollback phiên bản.

##### 14.3. Monitoring & Observability

- Centralized Logging.
- Metrics.
- Distributed Tracing.
- Health Check.
- Theo dõi API.
- Theo dõi database.
- Theo dõi Redis.
- Theo dõi hàng đợi.
- Cảnh báo sự cố.
- Dashboard vận hành.

##### 14.4. Security & Configuration

- Rate Limiting.
- Quản lý secrets.
- Quản lý cấu hình môi trường.
- Kiểm soát truy cập quản trị.
- Audit Log.
- Feature Flag.
- Maintenance Mode.
- Cấu hình giới hạn hệ thống.

##### 14.5. Backup & Recovery

- Sao lưu dữ liệu định kỳ.
- Khôi phục dữ liệu.
- Kiểm thử bản sao lưu.
- Quản lý phiên bản dữ liệu.
- Kế hoạch phục hồi sau sự cố.
- Theo dõi thời gian phục hồi.

### NHÓM G — 6 MODULE ĐẶC TRƯNG CỦA V-TICKET 2.0

Đây là nhóm module tạo chiều sâu về thuật toán, tối ưu hóa và khả năng vận hành của đề tài.

#### M15. Global Seat Optimization ⭐

Tối ưu phân bổ chỗ ngồi trên toàn bộ sự kiện

Role: Organizer, Operator, Analyst.

M06 tập trung tìm ghế phù hợp cho một khách hàng. M15 xem xét tác động của việc phân bổ ghế đối với nhiều khách hàng và toàn bộ kho ghế.

Chức năng

- Phân tích toàn bộ ghế còn trống.
- Phân tích cấu trúc các dãy ghế.
- Phân tích nhu cầu theo nhóm.
- Tối ưu nhiều yêu cầu đặt vé cùng lúc.
- Tối đa hóa số khách hàng được phục vụ.
- Tối đa hóa số nhóm được ngồi cạnh nhau.
- Giảm số ghế lẻ.
- Cân bằng tỷ lệ lấp đầy giữa các khu vực.
- Tối ưu doanh thu theo chính sách.
- So sánh nhiều chiến lược phân bổ.
- Cấu hình trọng số từng mục tiêu.
- Chạy thử trước khi áp dụng.
- Đánh giá kết quả tối ưu.

Ví dụ

Có hai hàng ghế trống:

| Hàng | Số ghế trống liên tiếp |
|---|---|
| A | 6 |
| B | 4 |

Có hai nhóm khách hàng:

- Nhóm thứ nhất muốn mua 4 vé.
- Nhóm thứ hai muốn mua 6 vé.

| Phương án | Nhóm 4 người | Nhóm 6 người | Tổng phục vụ |
|---|---|---|---|
| Phân bổ lần lượt thiếu tối ưu | Hàng A | Không đủ ghế liền nhau | 4 |
| Tối ưu toàn cục | Hàng B | Hàng A | 10 |

Khi cả hai yêu cầu đều đã có trong hệ thống, thuật toán có thể lựa chọn phương án phục vụ đủ 10 người.

Ràng buộc: Không tự ý di chuyển ghế đã bán hoặc ghế đang được giữ hợp lệ để đạt mục tiêu tối ưu.

Thuật toán nghiên cứu

- Dynamic Programming.
- Bipartite Matching.
- Min-Cost Max-Flow.
- Integer Programming.
- Constraint Programming.
- Multi-objective Optimization.
- Heuristic Optimization.

#### M16. Fair Access Engine ⭐

Hệ thống đảm bảo công bằng trong quá trình mua vé

Role: Customer, Operator, Admin.

##### 16.1. Fairness Policy

- Giới hạn vé theo tài khoản.
- Giới hạn vé theo sự kiện.
- Giới hạn vé qua nhiều đơn hàng.
- Giới hạn số lượt giữ ghế.
- Giới hạn số phiên mua vé đồng thời.
- Cấu hình chính sách ưu tiên.
- Cấu hình phân bổ hạn ngạch.
- Quản lý quyền mua vé thành viên.

##### 16.2. Anti-abuse

- Phát hiện mở nhiều tab để chiếm lượt.
- Phát hiện giữ và thả ghế liên tục.
- Phát hiện hành vi đặt vé tự động bất thường.
- Phát hiện tạo nhiều đơn không thanh toán.
- Phát hiện dấu hiệu đầu cơ.
- Chấm điểm rủi ro.
- Yêu cầu xác minh bổ sung.
- Tạm hạn chế tài khoản có dấu hiệu vi phạm.
- Cho phép khiếu nại và xem xét lại.

##### 16.3. Fair Queue

- Xếp hàng theo thứ tự.
- Bốc thăm thứ tự cho người tham gia trước giờ mở bán.
- Chống chiếm nhiều vị trí.
- Chống sử dụng lại quyền truy cập.
- Phân bổ quyền mua theo từng nhóm khách.
- Công khai quy tắc và thời gian áp dụng.

##### 16.4. Fairness Analytics

- Tỷ lệ mua vé thành công theo nhóm.
- Phân bố số vé trên mỗi tài khoản.
- Thời gian chờ trung bình.
- Tỷ lệ người dùng bị từ chối.
- Tỷ lệ cảnh báo nhầm được xác nhận.
- Đánh giá mức độ tập trung vé.
- So sánh hiệu quả các chính sách công bằng.

#### M17. Predictive Seat Fragmentation ⭐

Dự báo và hạn chế phân mảnh ghế

Role: Organizer, Analyst, Operator.

Bài toán

Một sự kiện còn 100 ghế trống nhưng toàn bộ đều là ghế đơn lẻ. Khách hàng muốn mua nhóm 4 người sẽ không tìm được vị trí liền nhau.

Hệ thống cần dự báo tình trạng này từ những lượt đặt trước đó.

Chức năng

- Phát hiện ghế lẻ.
- Phát hiện dãy ghế bị chia nhỏ.
- Đếm số cụm ghế trống.
- Tính kích thước cụm ghế trung bình.
- Tính tỷ lệ ghế đơn.
- Tính số nhóm 2, 3, 4, 5, 6 người còn có thể phục vụ.
- Tính mức độ phân mảnh theo khu vực.
- Dự báo phân mảnh sau mỗi lựa chọn.
- Dự báo nhu cầu đặt vé theo nhóm.
- Cảnh báo khu vực có nguy cơ phân mảnh cao.
- Đề xuất vị trí thay thế.
- Hiển thị bản đồ nhiệt phân mảnh.
- So sánh hiệu quả trước và sau tối ưu.

Ví dụ minh họa

Một hàng ghế có 8 vị trí trống, khách muốn mua 4 ghế.

| Phương án | Ghế 1 | Ghế 2 | Ghế 3 | Ghế 4 | Ghế 5 | Ghế 6 | Ghế 7 | Ghế 8 |
|---|---|---|---|---|---|---|---|---|
| Ban đầu | 🟢 | 🟢 | 🟢 | 🟢 | 🟢 | 🟢 | 🟢 | 🟢 |
| Phương án A | 🟢 | 🟢 | 🔴 | 🔴 | 🔴 | 🔴 | 🟢 | 🟢 |
| Phương án B | 🔴 | 🔴 | 🔴 | 🔴 | 🟢 | 🟢 | 🟢 | 🟢 |

- 🟢 Ghế trống.
- 🔴 Ghế được chọn.

| Tiêu chí | A | B |
|---|---|---|
| Số ghế còn lại | 4 | 4 |
| Số cụm ghế trống | 2 | 1 |
| Dãy ghế trống dài nhất | 2 | 4 |
| Có thể phục vụ thêm nhóm 4 người | Không | Có |

Nếu hai phương án có chất lượng tương đương đối với khách hàng, hệ thống ưu tiên đề xuất phương án B.

#### M18. Explainable Seat Recommendation ⭐

Hệ thống giải thích lý do đề xuất chỗ ngồi

Role: Customer, Analyst, Organizer.

##### 18.1. Recommendation Explanation

- Giải thích lý do chọn ghế.
- Hiển thị điểm đánh giá tổng thể.
- Hiển thị điểm theo từng tiêu chí.
- Giải thích mức độ phù hợp ngân sách.
- Giải thích chất lượng góc nhìn.
- Giải thích khoảng cách tới sân khấu.
- Giải thích mức độ liền kề.
- Giải thích ảnh hưởng tới phân mảnh.
- Giải thích vì sao không tìm được ghế phù hợp.

##### 18.2. Recommendation Comparison

- So sánh nhiều phương án.
- So sánh giá.
- So sánh vị trí.
- So sánh khoảng cách.
- So sánh mức độ phù hợp.
- Hiển thị ưu và nhược điểm.
- Cho phép điều chỉnh mức độ ưu tiên.
- Tính toán lại kết quả.

##### 18.3. What-if Recommendation

Khách hàng có thể thử các tình huống sau.

- Nếu tăng ngân sách thêm 500.000đ thì có ghế tốt hơn không?
- Nếu chấp nhận ngồi xa hơn thì tiết kiệm bao nhiêu?
- Nếu chấp nhận tách thành hai nhóm thì còn phương án nào?
- Nếu chuyển sang suất diễn khác thì có vị trí tốt hơn không?

Giao diện kết quả minh họa

Ghế B12 – B15

Mức độ phù hợp 94/100

- Ngồi liền nhau đủ 4 người.
- Tổng giá 4.600.000đ.
- Thấp hơn ngân sách 400.000đ.
- Khoảng cách tới sân khấu 18m.
- Góc nhìn lệch 8°.
- Không tạo thêm ghế đơn lẻ.

Phương án A12 – A15 gần sân khấu hơn 5m nhưng có giá cao hơn 600.000đ.

#### M19. Event Digital Twin ⭐

Mô hình số mô phỏng hoạt động của một sự kiện

Role: Organizer, Venue Manager, Analyst, Operator, Admin.

Ban tổ chức có thể tạo một phiên bản mô phỏng của sự kiện để thử nghiệm các quyết định trước khi áp dụng vào sự kiện thật.

##### 19.1. Digital Twin Builder

- Sao chép cấu hình sự kiện.
- Sao chép sơ đồ ghế.
- Sao chép chính sách giá.
- Sao chép cấu hình mở bán.
- Tạo tập khách hàng giả lập.
- Cấu hình hành vi mua vé.
- Cấu hình nhu cầu theo nhóm.
- Cấu hình tỷ lệ bỏ hàng đợi.
- Cấu hình tỷ lệ thanh toán thành công.

##### 19.2. Scenario Simulation

- Mô phỏng mở bán.
- Mô phỏng thay đổi giá.
- Mô phỏng tăng sức chứa.
- Mô phỏng giảm sức chứa.
- Mô phỏng thay đổi sơ đồ.
- Mô phỏng đóng một khu vực.
- Mô phỏng thay đổi thời gian giữ ghế.
- Mô phỏng thay đổi giới hạn vé.
- Mô phỏng chính sách hàng đợi.
- Mô phỏng chiến lược tối ưu ghế.
- Mô phỏng sự cố và hoàn tiền.

##### 19.3. Scenario Comparison

Ví dụ kết quả mô phỏng giả định:

| Chỉ số | Kịch bản A | Kịch bản B | Kịch bản C |
|---|---|---|---|
| Thời gian giữ ghế | 5 phút | 3 phút | 7 phút |
| Tỷ lệ lấp đầy | 91% | 95% | 87% |
| Ghế lẻ | 420 | 180 | 610 |
| Thời gian chờ | 15 phút | 9 phút | 22 phút |
| Doanh thu | 45 tỷ | 47 tỷ | 43 tỷ |

##### 19.4. Decision Support

- So sánh các kịch bản.
- Đánh giá chi phí và lợi ích.
- Dự báo rủi ro.
- Đánh giá tác động đến khách hàng.
- Đề xuất cấu hình phù hợp.
- Lưu lịch sử mô phỏng.
- Xuất báo cáo.
- Chuyển cấu hình được phê duyệt sang sự kiện thật.

M13 tập trung kiểm thử khả năng chịu tải và độ ổn định kỹ thuật. M19 tập trung mô phỏng kết quả kinh doanh và quyết định vận hành.

#### M20. Transaction Time Machine ⭐

Hệ thống truy vết và tái hiện lịch sử giao dịch

Role: Operator, Accountant, Admin, Super Admin.

##### 20.1. Event History

- Lưu lịch sử thay đổi trạng thái ghế.
- Lưu lịch sử giữ ghế.
- Lưu lịch sử đơn hàng.
- Lưu lịch sử thanh toán.
- Lưu lịch sử phát hành vé.
- Lưu lịch sử chuyển nhượng.
- Lưu lịch sử check-in.
- Lưu lịch sử hoàn tiền.
- Lưu lịch sử thay đổi chính sách.
- Lưu lịch sử thao tác quản trị.

##### 20.2. Transaction Timeline

Cho phép tra cứu theo:

- User ID.
- Event ID.
- Session ID.
- Seat ID.
- Booking ID.
- Order ID.
- Payment ID.
- Ticket ID.
- Refund ID.
- Correlation ID.

##### 20.3. State Reconstruction

- Xem trạng thái ghế tại một thời điểm trong quá khứ.
- Xem ai đang giữ ghế tại thời điểm xảy ra sự cố.
- Xem giá vé tại thời điểm đặt.
- Xem phiên bản sơ đồ đang áp dụng.
- Xem chính sách đang áp dụng.
- Tái dựng trạng thái đơn hàng.
- Đối chiếu dữ liệu giữa các module.
- So sánh trạng thái trước và sau một thao tác.

##### 20.4. Transaction Replay

- Tái hiện chuỗi sự kiện.
- Mô phỏng lại giao dịch trong môi trường cô lập.
- Phát hiện bước xảy ra lỗi.
- Phân tích nguyên nhân gốc.
- Xác định phạm vi ảnh hưởng.
- Đề xuất giao dịch bù trừ.
- Xuất báo cáo điều tra.

Ví dụ thực tế

Khách hàng phản ánh đã thanh toán nhưng không nhận được vé.

| Thời gian | Hoạt động | Kết quả |
|---|---|---|
| 20:00:01 | Chọn ghế A12 | Thành công |
| 20:00:02 | Giữ ghế | Thành công |
| 20:01:15 | Tạo đơn hàng | Thành công |
| 20:02:30 | Thanh toán | Thành công |
| 20:02:31 | Nhận webhook | Thành công |
| 20:02:32 | Phát hành vé | Thất bại |
| 20:02:35 | Worker thử lại | Thất bại |
| 20:03:00 | Cảnh báo vận hành | Thành công |

Operator có thể xác định chính xác giao dịch đang gặp vấn đề ở bước phát hành vé, kiểm tra quyền sở hữu ghế và thực hiện phục hồi phù hợp.

Việc replay phải được cô lập để tránh phát sinh thanh toán, hoàn tiền hoặc phát hành vé trùng trên môi trường thật.

## V. Các chức năng dùng chung toàn hệ thống

Ngoài 20 module trên, mình đề xuất bổ sung các nhóm chức năng dùng chung dưới đây. Chúng được tích hợp vào những module liên quan để giữ nguyên cấu trúc 20 module.

#### 1. Notification Center

- Thông báo trong ứng dụng.
- Email.
- SMS mô phỏng.
- Push Notification.
- Thông báo mở bán.
- Thông báo đến lượt.
- Thông báo sắp hết hạn giữ ghế.
- Thông báo thanh toán thành công.
- Thông báo phát hành vé.
- Thông báo thay đổi sự kiện.
- Thông báo hoàn tiền.
- Thông báo chuyển nhượng vé.
- Quản lý mẫu thông báo.
- Đánh dấu đã đọc.
- Gửi lại thông báo thất bại.

#### 2. Customer Support

- Tạo yêu cầu hỗ trợ.
- Phân loại yêu cầu.
- Gán người xử lý.
- Trao đổi với khách hàng.
- Đính kèm bằng chứng.
- Khiếu nại thanh toán.
- Khiếu nại về vé.
- Khiếu nại chuyển nhượng.
- Theo dõi tiến độ.
- Chuyển cấp xử lý.
- Đóng yêu cầu.
- Đánh giá chất lượng hỗ trợ.

Có thể giao quyền hỗ trợ cho Staff và Operator theo phạm vi được cấp.

#### 3. Dashboard & Reporting

- Dashboard tổng quan hệ thống.
- Dashboard ban tổ chức.
- Dashboard từng sự kiện.
- Dashboard doanh thu.
- Dashboard hàng đợi.
- Dashboard sơ đồ ghế.
- Dashboard check-in.
- Dashboard chuyển nhượng.
- Dashboard hoàn tiền.
- Dashboard sự cố.
- Báo cáo theo ngày, tuần, tháng.
- Xuất CSV, Excel, PDF.

#### 4. Approval Workflow

- Phê duyệt tổ chức.
- Phê duyệt sự kiện.
- Phê duyệt thay đổi sơ đồ đã mở bán.
- Phê duyệt thay đổi chính sách giá.
- Phê duyệt hoàn tiền hàng loạt.
- Phê duyệt nâng hạng miễn phí.
- Phê duyệt thanh quyết toán.
- Lưu lý do từ chối.
- Quản lý lịch sử phê duyệt.

#### 5. Audit & Activity Log

- Ai thực hiện thao tác.
- Thực hiện lúc nào.
- Thực hiện trên tài nguyên nào.
- Dữ liệu trước khi thay đổi.
- Dữ liệu sau khi thay đổi.
- Lý do thay đổi.
- Kết quả thực hiện.
- Lịch sử phê duyệt.
- Tra cứu và xuất nhật ký theo quyền hạn.

## VI. Các luồng nghiệp vụ chính

Hệ thống cần đặc tả ít nhất các luồng nghiệp vụ sau.

| ID | Luồng nghiệp vụ | Module liên quan |
|---|---|---|
| WF01 | Đăng ký và xác thực tài khoản | M01 |
| WF02 | Đăng ký và phê duyệt tổ chức | M01 |
| WF03 | Tạo và kiểm duyệt sự kiện | M01, M02 |
| WF04 | Tạo địa điểm và thiết kế sơ đồ ghế | M02, M03 |
| WF05 | Cấu hình và mở bán vé | M02, M03, M07 |
| WF06 | Tìm kiếm và khám phá sự kiện | M02, M11 |
| WF07 | Tham gia phòng chờ | M05, M16 |
| WF08 | Chọn ghế thủ công | M03, M04 |
| WF09 | Đề xuất ghế tự động | M06, M17, M18 |
| WF10 | Tối ưu phân bổ ghế toàn cục | M06, M15, M17 |
| WF11 | Giữ ghế và giải phóng ghế | M04 |
| WF12 | Tạo đơn hàng và áp dụng voucher | M02, M04, M07 |
| WF13 | Thanh toán và phát hành vé | M04, M08, M09 |
| WF14 | Thanh toán thành công khi hết hạn giữ ghế | M04, M08, M12 |
| WF15 | Thanh toán thành công nhưng chưa có vé | M08, M09, M12, M20 |
| WF16 | Hủy đơn và hoàn vé | M04, M08, M09 |
| WF17 | Chuyển nhượng vé | M08, M09, M10 |
| WF18 | Tặng vé | M09, M10 |
| WF19 | Check-in tại sự kiện | M09 |
| WF20 | Xử lý vé đã được sử dụng | M09, M20 |
| WF21 | Thay đổi sơ đồ sau khi bán vé | M03, M12, M15 |
| WF22 | Tái phân bổ ghế hàng loạt | M12, M15, M17 |
| WF23 | Hoãn hoặc hủy sự kiện | M02, M08, M09, M12 |
| WF24 | Hoàn tiền hàng loạt | M08, M12 |
| WF25 | Đối soát và thanh quyết toán | M08, M20 |
| WF26 | Phát hiện hành vi bất thường | M11, M16 |
| WF27 | Mô phỏng chiến lược bán vé | M07, M15, M17, M19 |
| WF28 | Kiểm thử tải và phục hồi sự cố | M13, M14 |
| WF29 | Truy vết giao dịch và xử lý khiếu nại | M12, M20 |
| WF30 | Tổng kết và phân tích sau sự kiện | M02, M08, M09, M11 |

## VII. Luồng hoạt động tổng thể

#### 1. Luồng khách hàng mua vé

```mermaid
flowchart TD
    A["Tìm kiếm sự kiện"] --> B["Xem chi tiết"] --> C["Đăng nhập"] --> D{"Cần xếp hàng?"}
    D -- Có --> E["Phòng chờ"] --> F["Kiểm tra quyền mua"]
    D -- Không --> F
    F --> G{"Cách chọn ghế"}
    G -- Thủ công --> H["Chọn trên sơ đồ"]
    G -- Tự động --> I["Nhập nhu cầu"] --> J["Tối ưu và đề xuất ghế"] --> K["So sánh phương án"]
    H --> L["Giữ ghế"]
    K --> L
    L --> M["Tạo đơn hàng"] --> N["Áp dụng khuyến mãi"] --> O["Thanh toán"] --> P{"Kết quả"}
    P -- Thành công --> Q["Phát hành vé"] --> R["Nhận QR Code"] --> S["Check-in"]
    P -- Thất bại --> T{"Còn thời hạn?"}
    T -- Có --> O
    T -- Không --> U["Giải phóng ghế"]
    P -- Chưa xác định --> V["Đối soát giao dịch"]
```

#### 2. Luồng ban tổ chức

```mermaid
flowchart TD
    A["Đăng ký tổ chức"] --> B["Xác minh tổ chức"] --> C["Tạo sự kiện"] --> D["Chọn địa điểm"] --> E["Thiết kế sơ đồ"]
    E --> F["Cấu hình hạng vé"] --> G["Cấu hình giá và chính sách"] --> H["Mô phỏng sự kiện"] --> I{"Phương án phù hợp?"}
    I -- Chưa --> G
    I -- Có --> J["Gửi kiểm duyệt"] --> K["Phê duyệt"] --> L["Mở bán"] --> M["Theo dõi vận hành"]
    M --> N["Tổ chức sự kiện"] --> O["Check-in"] --> P["Đối soát doanh thu"] --> Q["Phân tích và tổng kết"]
```

#### 3. Luồng xử lý sự cố thay đổi chỗ ngồi

```mermaid
flowchart TD
    A["Phát hiện sự cố"] --> B["Khóa khu vực ảnh hưởng"] --> C["Xác định vé và khách hàng"] --> D["Phân tích ghế thay thế"]
    D --> E["Tối ưu tái phân bổ"] --> F{"Có phương án?"}
    F -- Không --> G["Đề xuất hoàn tiền"]
    F -- Có --> H["Phê duyệt phương án"] --> I["Gửi khách hàng"] --> J{"Khách hàng phản hồi"}
    J -- Đồng ý --> K["Đổi ghế và phát hành lại vé"]
    J -- Yêu cầu phương án khác --> E
    J -- Hoàn tiền --> L["Xử lý hoàn tiền"]
    G --> L
    K --> M["Đối soát kết quả"]
    L --> M
    M --> N["Đóng sự cố"]
```

## VIII. Danh sách ứng dụng và giao diện cần xây dựng

Mình đề xuất chia giao diện hệ thống thành 6 khu vực chính, có thể triển khai trong cùng một frontend với phân quyền và routing riêng.

| Ứng dụng | Người sử dụng | Chức năng |
|---|---|---|
| Customer Portal | Guest, Customer | Tìm kiếm, đặt vé, quản lý vé |
| Organizer Portal | Organizer, Venue Manager | Quản lý sự kiện, địa điểm, sơ đồ |
| Staff Portal | Staff | Quét QR, kiểm vé, hỗ trợ |
| Finance Portal | Accountant | Thanh toán, đối soát, hoàn tiền |
| Operations Center | Operator, Analyst | Giám sát, tối ưu, mô phỏng, xử lý sự cố |
| Admin Portal | Admin, Super Admin | Quản trị toàn bộ nền tảng |

## IX. Những bài toán kỹ thuật nổi bật

| Bài toán | Kiến thức, thuật toán áp dụng |
|---|---|
| Vẽ 50.000 ghế | Canvas, WebGL, Viewport Culling |
| Xác định ghế khi click | Quadtree, Spatial Index |
| Sinh hàng ghế vòng cung | Geometry, Trigonometry |
| Undo/Redo sơ đồ ghế | Command Pattern |
| Nhiều người cùng chọn một ghế | Transaction, Locking, Unique Constraint |
| Giữ ghế có thời hạn | TTL, Background Job |
| Đồng bộ trạng thái ghế | WebSocket, Pub/Sub |
| Hàng đợi quy mô lớn | FIFO, Priority Queue, Token Bucket |
| Chọn ghế liên tiếp | Sliding Window, Prefix Sum |
| Tối ưu phân bổ nhiều nhóm | Dynamic Programming, Constraint Programming |
| Tái phân bổ ghế | Matching, Min-Cost Max-Flow |
| Dự báo phân mảnh | Interval Analysis, Predictive Modeling |
| Thanh toán không trùng | Idempotency |
| Giao dịch tài chính | Double-entry Ledger |
| Đồng bộ nhiều nghiệp vụ | Saga, Transactional Outbox |
| Định giá động | Strategy Pattern, Rule Engine |
| Quản lý trạng thái | State Machine |
| Truy vết giao dịch | Event Sourcing, Snapshot, Replay |
| Mô phỏng sự kiện | Discrete-event Simulation |
| Dự báo nhu cầu | Time Series, Regression |
| Phát hiện bất thường | Anomaly Detection |
| Kiểm thử chịu tải | k6, Performance Testing |
| Giám sát hệ thống | OpenTelemetry, Prometheus, Grafana |

## X. Thứ tự ưu tiên phát triển

Với định hướng Junior Fullstack và tự xây dựng sản phẩm từ đầu đến cuối, mình đề xuất chia thành 5 giai đoạn.

Phase 1 – Nền tảng quản lý

- M01 – Account & Identity Management.
- M02 – Event Management.
- M03 – Seat Map Engine.
- M14 – Infrastructure & DevOps cơ bản.

Kết quả: Ban tổ chức có thể tạo sự kiện, thiết kế sơ đồ ghế và cấu hình mở bán.

Phase 2 – Hoàn thiện hệ thống bán vé

- M04 – Real-time Booking Engine.
- M05 – Virtual Waiting Room.
- M08 – Wallet & Payment.
- M09 – Ticket Issuance & Check-in.

Kết quả: Khách hàng có thể thực hiện trọn vẹn quy trình mua vé và tham dự sự kiện.

Phase 3 – Tối ưu chỗ ngồi

- M06 – Smart Seat Allocation.
- M15 – Global Seat Optimization.
- M17 – Predictive Seat Fragmentation.
- M18 – Explainable Seat Recommendation.

Kết quả: Hoàn thiện phần cốt lõi đúng với tên đề tài Hệ thống đặt vé và tối ưu chỗ ngồi.

Phase 4 – Nghiệp vụ nâng cao

- M07 – Dynamic Pricing Engine.
- M10 – Ticket Resale Marketplace.
- M12 – Adaptive Recovery Engine.
- M16 – Fair Access Engine.

Kết quả: Hệ thống có khả năng vận hành các nghiệp vụ phức tạp và xử lý tình huống thực tế.

Phase 5 – Nghiên cứu chuyên sâu

- M11 – AI & Machine Learning.
- M13 – Simulation & Performance Laboratory.
- M19 – Event Digital Twin.
- M20 – Transaction Time Machine.
- Hoàn thiện M14 – Infrastructure & DevOps.

Kết quả: Hệ thống có khả năng mô phỏng, dự báo, đo lường, truy vết và đánh giá hiệu quả vận hành.

Việc ghi nhận lịch sử giao dịch, kiểm thử và giám sát cơ bản cần bắt đầu từ những giai đoạn đầu để có dữ liệu phục vụ các module nâng cao.

## XI. Những module nên tập trung để tạo điểm nhấn cho đề tài

Nếu phải lựa chọn những module đáng đầu tư nhất về chiều sâu kỹ thuật và khả năng trình diễn sản phẩm, mình sẽ ưu tiên 8 module sau.

| Xếp hạng | Module | Điểm nổi bật |
|---|---|---|
| 1 | Adaptive Recovery Engine | Tự động tìm phương án thay thế khi hàng trăm ghế gặp sự cố |
| 2 | Global Seat Optimization | Tối ưu khả năng phục vụ nhiều nhóm khách hàng |
| 3 | Event Digital Twin | Mô phỏng quyết định kinh doanh trước khi mở bán |
| 4 | Seat Map Engine | Tự xây dựng trình thiết kế sơ đồ ghế tương tác |
| 5 | Predictive Seat Fragmentation | Dự báo và hạn chế ghế lẻ khó bán |
| 6 | Transaction Time Machine | Tái hiện trạng thái giao dịch trong quá khứ |
| 7 | Smart Seat Allocation | Tìm chỗ ngồi theo nhiều ràng buộc |
| 8 | Fair Access Engine | Điều phối quyền mua vé công bằng khi quá tải |

Đây là các điểm nhấn đề xuất cho sản phẩm, chưa thể kết luận chúng là những tính năng độc quyền trên thị trường.

</pasted_content id="7cc5">

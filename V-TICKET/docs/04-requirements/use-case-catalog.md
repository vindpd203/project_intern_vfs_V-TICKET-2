# Use Case Catalog — V-TICKET 2.0

> Chỉ mục **toàn bộ** `UC-<CODE>-NNN` của 20 module (đánh số module theo đặc tả v2). Đây là danh mục tham chiếu, **không** định nghĩa lại use case: actors, trigger, pre/postconditions, main/alternative/exception flow, BR, permission, AC nằm trong `use-cases.md` của module sở hữu (link ở cột cuối).
> Trạng thái triển khai của mọi mục: **⬜ Not Started (Planned)** — chưa có source code, chưa có test nào được thực thi.
> Sinh bằng script từ `06-modules/*/use-cases.md` (20/12/2026). *Actor chính* lấy từ cột "Actor chính" hoặc phần "Primary"/"(chính)"/actor đầu tiên của trường Actors. *FEAT liên quan* là các feature mà use case được tham chiếu tới (trực tiếp trong UC, qua FR cùng số, qua AC hoặc US của feature) — xem [requirements-traceability.md](requirements-traceability.md). UC bị thay thế theo [ADR-014](../18-decisions/ADR-014-spec-v2-alignment.md) vẫn được liệt kê, gắn nhãn **Deprecated (ADR-014)**.

## 1. Thống kê theo module

| Nhóm | Module | Số UC | Hiệu lực | Deprecated | Dải mã | use-cases.md |
|---|---|---|---|---|---|---|
| A | MOD-01 ACC — Account & Identity Management | 23 | 23 | 0 | UC-ACC-001..023 | [use-cases.md](../06-modules/01-account-identity/use-cases.md) |
| A | MOD-02 EVT — Event Management | 24 | 24 | 0 | UC-EVT-001..024 | [use-cases.md](../06-modules/02-event-management/use-cases.md) |
| A | MOD-03 MAP — Seat Map Engine | 19 | 19 | 0 | UC-MAP-001..019 | [use-cases.md](../06-modules/03-seat-map-engine/use-cases.md) |
| B | MOD-04 BKG — Real-time Booking Engine | 22 | 22 | 0 | UC-BKG-001..022 | [use-cases.md](../06-modules/04-booking-engine/use-cases.md) |
| B | MOD-05 WRM — Virtual Waiting Room | 16 | 16 | 0 | UC-WRM-001..016 | [use-cases.md](../06-modules/05-virtual-waiting-room/use-cases.md) |
| B | MOD-06 SSA — Smart Seat Allocation | 10 | 10 | 0 | UC-SSA-001..010 | [use-cases.md](../06-modules/06-smart-seat-allocation/use-cases.md) |
| C | MOD-07 PRC — Dynamic Pricing Engine | 19 | 16 | 3 | UC-PRC-001..019 | [use-cases.md](../06-modules/07-dynamic-pricing/use-cases.md) |
| C | MOD-08 PAY — Wallet & Payment | 27 | 27 | 0 | UC-PAY-001..027 | [use-cases.md](../06-modules/08-wallet-payment/use-cases.md) |
| D | MOD-09 TKT — Ticket Issuance & Check-in | 19 | 19 | 0 | UC-TKT-001..019 | [use-cases.md](../06-modules/09-ticket-checkin/use-cases.md) |
| D | MOD-10 RSL — Ticket Resale Marketplace | 13 | 13 | 0 | UC-RSL-001..013 | [use-cases.md](../06-modules/10-resale-marketplace/use-cases.md) |
| E | MOD-11 AIM — AI & Machine Learning | 19 | 19 | 0 | UC-AIM-001..019 | [use-cases.md](../06-modules/11-ai-machine-learning/use-cases.md) |
| E | MOD-12 RCV — Adaptive Recovery Engine | 23 | 23 | 0 | UC-RCV-001..023 | [use-cases.md](../06-modules/12-adaptive-recovery/use-cases.md) |
| F | MOD-13 LAB — Simulation & Performance Laboratory | 12 | 12 | 0 | UC-LAB-001..012 | [use-cases.md](../06-modules/13-performance-laboratory/use-cases.md) |
| F | MOD-14 OPS — Infrastructure & DevOps | 19 | 19 | 0 | UC-OPS-001..019 | [use-cases.md](../06-modules/14-infrastructure-devops/use-cases.md) |
| G | MOD-15 GSO — Global Seat Optimization | 15 | 15 | 0 | UC-GSO-001..015 | [use-cases.md](../06-modules/15-global-seat-optimization/use-cases.md) |
| G | MOD-16 FAE — Fair Access Engine | 24 | 24 | 0 | UC-FAE-001..024 | [use-cases.md](../06-modules/16-fair-access-engine/use-cases.md) |
| G | MOD-17 FRG — Predictive Seat Fragmentation | 12 | 12 | 0 | UC-FRG-001..012 | [use-cases.md](../06-modules/17-predictive-seat-fragmentation/use-cases.md) |
| G | MOD-18 REC — Explainable Seat Recommendation | 14 | 14 | 0 | UC-REC-001..014 | [use-cases.md](../06-modules/18-explainable-recommendation/use-cases.md) |
| G | MOD-19 TWN — Event Digital Twin | 10 | 10 | 0 | UC-TWN-001..010 | [use-cases.md](../06-modules/19-event-digital-twin/use-cases.md) |
| G | MOD-20 TTM — Transaction Time Machine | 14 | 14 | 0 | UC-TTM-001..014 | [use-cases.md](../06-modules/20-transaction-time-machine/use-cases.md) |
| | **Tổng** | **354** | **351** | **3** | | |

## 2. Danh mục use case

### MOD-01 ACC — Account & Identity Management

| UC | Tên | Actor chính | FEAT liên quan | Định nghĩa |
|---|---|---|---|---|
| UC-ACC-001 | Đăng ký và xác thực email | Guest | FEAT-ACC-001, 004 | [use-cases.md](../06-modules/01-account-identity/use-cases.md) |
| UC-ACC-002 | Đăng nhập | Guest | FEAT-ACC-002, 008 | [use-cases.md](../06-modules/01-account-identity/use-cases.md) |
| UC-ACC-003 | Đăng xuất | User đã đăng nhập | FEAT-ACC-003 | [use-cases.md](../06-modules/01-account-identity/use-cases.md) |
| UC-ACC-004 | Khôi phục mật khẩu | Guest | FEAT-ACC-005, 006 | [use-cases.md](../06-modules/01-account-identity/use-cases.md) |
| UC-ACC-005 | Duy trì phiên bằng refresh token | Client FE | FEAT-ACC-007 | [use-cases.md](../06-modules/01-account-identity/use-cases.md) |
| UC-ACC-006 | Bật/tắt xác thực hai lớp | User đã đăng nhập | FEAT-ACC-008 | [use-cases.md](../06-modules/01-account-identity/use-cases.md) |
| UC-ACC-007 | Quản lý phiên và thiết bị | User đã đăng nhập | FEAT-ACC-009, 010 | [use-cases.md](../06-modules/01-account-identity/use-cases.md) |
| UC-ACC-008 | Cập nhật hồ sơ | User đã đăng nhập | FEAT-ACC-011 | [use-cases.md](../06-modules/01-account-identity/use-cases.md) |
| UC-ACC-009 | Đăng ký tổ chức và Admin duyệt | Customer, Admin | FEAT-ACC-012 | [use-cases.md](../06-modules/01-account-identity/use-cases.md) |
| UC-ACC-010 | Mời và quản lý thành viên | Organizer, người được mời | FEAT-ACC-013 | [use-cases.md](../06-modules/01-account-identity/use-cases.md) |
| UC-ACC-011 | Gán/thu hồi role trong tổ chức | Organizer | FEAT-ACC-014 | [use-cases.md](../06-modules/01-account-identity/use-cases.md) |
| UC-ACC-012 | Gán role đặc quyền (two-person) | Super Admin ×2 | FEAT-ACC-014 | [use-cases.md](../06-modules/01-account-identity/use-cases.md) |
| UC-ACC-013 | Khóa/mở khóa tài khoản | Admin, Super Admin | FEAT-ACC-015 | [use-cases.md](../06-modules/01-account-identity/use-cases.md) |
| UC-ACC-014 | Xem lịch sử hoạt động | User, Admin | FEAT-ACC-016 | [use-cases.md](../06-modules/01-account-identity/use-cases.md) |
| UC-ACC-015 | Đăng nhập bằng SĐT/OTP và xác minh SĐT | Guest, User đã đăng nhập | FEAT-ACC-002, 018 | [use-cases.md](../06-modules/01-account-identity/use-cases.md) |
| UC-ACC-016 | Đăng nhập/liên kết Google | Guest | FEAT-ACC-017 | [use-cases.md](../06-modules/01-account-identity/use-cases.md) |
| UC-ACC-017 | Hồ sơ mở rộng, sở thích và tùy chọn thông báo | User đã đăng nhập | FEAT-ACC-011, 018..020 | [use-cases.md](../06-modules/01-account-identity/use-cases.md) |
| UC-ACC-018 | Tự khóa hoặc xóa tài khoản | Customer | FEAT-ACC-021 | [use-cases.md](../06-modules/01-account-identity/use-cases.md) |
| UC-ACC-019 | Xem lịch sử đăng nhập và phản hồi cảnh báo bất thường | User đã đăng nhập, Admin | FEAT-ACC-022, 023 | [use-cases.md](../06-modules/01-account-identity/use-cases.md) |
| UC-ACC-020 | Chuyển quyền sở hữu tổ chức | Organizer (chủ sở hữu), Organizer nhận | FEAT-ACC-024 | [use-cases.md](../06-modules/01-account-identity/use-cases.md) |
| UC-ACC-021 | Quản lý danh mục role-permission và xem lịch sử quyền | Super Admin ×2, Organizer, Auditor | FEAT-ACC-025, 026 | [use-cases.md](../06-modules/01-account-identity/use-cases.md) |
| UC-ACC-022 | Xử lý tài khoản vi phạm | Admin, MOD-16/MOD-11 (hệ thống) | FEAT-ACC-027 | [use-cases.md](../06-modules/01-account-identity/use-cases.md) |
| UC-ACC-023 | Gửi và xử lý yêu cầu phê duyệt 1–2 cấp | Module nghiệp vụ, người yêu cầu, người duyệt cấp 1/2 | FEAT-ACC-012, 028, 029 | [use-cases.md](../06-modules/01-account-identity/use-cases.md) |

### MOD-02 EVT — Event Management

| UC | Tên | Actor chính | FEAT liên quan | Định nghĩa |
|---|---|---|---|---|
| UC-EVT-001 | Tạo và cấu hình sự kiện | Organizer | FEAT-EVT-001, 005..010 | [use-cases.md](../06-modules/02-event-management/use-cases.md) |
| UC-EVT-002 | Nộp duyệt và duyệt sự kiện | Organizer, Admin | FEAT-EVT-011 | [use-cases.md](../06-modules/02-event-management/use-cases.md) |
| UC-EVT-003 | Công khai và mở bán | Organizer, Scheduler | FEAT-EVT-010, 012 | [use-cases.md](../06-modules/02-event-management/use-cases.md) |
| UC-EVT-004 | Chỉnh sửa sự kiện đã công khai | Organizer | FEAT-EVT-002, 005 | [use-cases.md](../06-modules/02-event-management/use-cases.md) |
| UC-EVT-005 | Sao chép sự kiện | Organizer | FEAT-EVT-003 | [use-cases.md](../06-modules/02-event-management/use-cases.md) |
| UC-EVT-006 | Quản lý địa điểm | Venue Manager, Organizer | FEAT-EVT-004 | [use-cases.md](../06-modules/02-event-management/use-cases.md) |
| UC-EVT-007 | Tạm dừng bán khẩn cấp | Operator | FEAT-EVT-010 | [use-cases.md](../06-modules/02-event-management/use-cases.md) |
| UC-EVT-008 | Hoãn và dời lịch | Organizer, Customer | FEAT-EVT-013 | [use-cases.md](../06-modules/02-event-management/use-cases.md) |
| UC-EVT-009 | Hủy sự kiện hoặc suất diễn | Organizer, Admin | FEAT-EVT-014 | [use-cases.md](../06-modules/02-event-management/use-cases.md) |
| UC-EVT-010 | Kết thúc sự kiện | Scheduler, Organizer | FEAT-EVT-010, 015 | [use-cases.md](../06-modules/02-event-management/use-cases.md) |
| UC-EVT-011 | Xem báo cáo sự kiện | Organizer, Accountant, Analyst, Operator | FEAT-EVT-016 | [use-cases.md](../06-modules/02-event-management/use-cases.md) |
| UC-EVT-012 | Khám phá sự kiện công khai | Guest, Customer | FEAT-EVT-012 | [use-cases.md](../06-modules/02-event-management/use-cases.md) |
| UC-EVT-013 | Khám phá, tìm kiếm, lưu và theo dõi sự kiện | Guest, Customer | FEAT-EVT-012, 017..020 | [use-cases.md](../06-modules/02-event-management/use-cases.md) |
| UC-EVT-014 | Quản lý nội dung sự kiện | Organizer | FEAT-EVT-021, 023, 024 | [use-cases.md](../06-modules/02-event-management/use-cases.md) |
| UC-EVT-015 | Quản lý danh mục và sự kiện nổi bật | Admin | FEAT-EVT-017, 022 | [use-cases.md](../06-modules/02-event-management/use-cases.md) |
| UC-EVT-016 | Quản lý cơ sở vật chất và lịch địa điểm | Venue Manager, Organizer | FEAT-EVT-025, 026 | [use-cases.md](../06-modules/02-event-management/use-cases.md) |
| UC-EVT-017 | Tạo nhiều suất diễn | Organizer | FEAT-EVT-005 | [use-cases.md](../06-modules/02-event-management/use-cases.md) |
| UC-EVT-018 | Xử lý khách hàng bị ảnh hưởng khi đổi/hủy suất | Organizer, Customer | FEAT-EVT-027 | [use-cases.md](../06-modules/02-event-management/use-cases.md) |
| UC-EVT-019 | Cấu hình loại vé, quyền vé, giới hạn mua và giá theo suất | Organizer | FEAT-EVT-006, 008, 028, 030 | [use-cases.md](../06-modules/02-event-management/use-cases.md) |
| UC-EVT-020 | Phát hành vé mời | Organizer | FEAT-EVT-029 | [use-cases.md](../06-modules/02-event-management/use-cases.md) |
| UC-EVT-021 | Cấu hình đợt mở bán theo loại và quota | Organizer, Scheduler | FEAT-EVT-010, 031 | [use-cases.md](../06-modules/02-event-management/use-cases.md) |
| UC-EVT-022 | Tạm dừng bán toàn sự kiện | Organizer, Operator | FEAT-EVT-010 | [use-cases.md](../06-modules/02-event-management/use-cases.md) |
| UC-EVT-023 | Tạo và kích hoạt chương trình khuyến mãi | Organizer, Accountant | FEAT-EVT-032..034 | [use-cases.md](../06-modules/02-event-management/use-cases.md) |
| UC-EVT-024 | Theo dõi hiệu quả khuyến mãi | Organizer, Accountant, Analyst | FEAT-EVT-035 | [use-cases.md](../06-modules/02-event-management/use-cases.md) |

### MOD-03 MAP — Seat Map Engine

| UC | Tên | Actor chính | FEAT liên quan | Định nghĩa |
|---|---|---|---|---|
| UC-MAP-001 | Tạo sơ đồ, sân khấu và khán đài | Venue Manager, Organizer | FEAT-MAP-001, 002, 007, 008, 027, 028 | [use-cases.md](../06-modules/03-seat-map-engine/use-cases.md) |
| UC-MAP-002 | Sinh hàng ghế và đánh số | Venue Manager, Organizer | FEAT-MAP-003..006, 020 | [use-cases.md](../06-modules/03-seat-map-engine/use-cases.md) |
| UC-MAP-003 | Khai báo lối đi, vật cản, chỗ tiếp cận | Venue Manager, Organizer | FEAT-MAP-009..011, 028 | [use-cases.md](../06-modules/03-seat-map-engine/use-cases.md) |
| UC-MAP-004 | Chỉnh sửa bố cục trên canvas | Venue Manager, Organizer | FEAT-MAP-012..017, 023 | [use-cases.md](../06-modules/03-seat-map-engine/use-cases.md) |
| UC-MAP-005 | Kiểm tra va chạm và hợp lệ | Venue Manager, Organizer, System | FEAT-MAP-018 | [use-cases.md](../06-modules/03-seat-map-engine/use-cases.md) |
| UC-MAP-006 | Publish phiên bản | Venue Manager, Organizer | FEAT-MAP-023 | [use-cases.md](../06-modules/03-seat-map-engine/use-cases.md) |
| UC-MAP-007 | Quản lý lịch sử phiên bản | Venue Manager, Organizer, Operator | FEAT-MAP-019 | [use-cases.md](../06-modules/03-seat-map-engine/use-cases.md) |
| UC-MAP-008 | Import/Export JSON | Venue Manager, Organizer | FEAT-MAP-020 | [use-cases.md](../06-modules/03-seat-map-engine/use-cases.md) |
| UC-MAP-009 | Xem trước sơ đồ | Venue Manager, Organizer, Operator | FEAT-MAP-013, 021 | [use-cases.md](../06-modules/03-seat-map-engine/use-cases.md) |
| UC-MAP-010 | Tải sơ đồ cho suất diễn | Guest, Customer, System | FEAT-MAP-011, 013, 024 | [use-cases.md](../06-modules/03-seat-map-engine/use-cases.md) |
| UC-MAP-011 | Xem heatmap và dashboard sơ đồ ghế | Organizer, Operator, Analyst | FEAT-MAP-022 | [use-cases.md](../06-modules/03-seat-map-engine/use-cases.md) |
| UC-MAP-012 | Đổi bố cục khi đang bán | Venue Manager, Organizer, Operator | FEAT-MAP-025 | [use-cases.md](../06-modules/03-seat-map-engine/use-cases.md) |
| UC-MAP-013 | Khởi tạo sơ đồ từ mẫu hoặc nhân bản | Venue Manager, Organizer | FEAT-MAP-026 | [use-cases.md](../06-modules/03-seat-map-engine/use-cases.md) |
| UC-MAP-014 | Nhóm, căn chỉnh, khóa đối tượng và quản lý layer | Venue Manager, Organizer | FEAT-MAP-029, 030 | [use-cases.md](../06-modules/03-seat-map-engine/use-cases.md) |
| UC-MAP-015 | Cấu hình thuộc tính ghế | Venue Manager, Organizer | FEAT-MAP-007, 010, 011, 031, 032 | [use-cases.md](../06-modules/03-seat-map-engine/use-cases.md) |
| UC-MAP-016 | Kiểm tra sức chứa và sẵn sàng bán | Venue Manager, Organizer, System (MOD-02) | FEAT-MAP-033 | [use-cases.md](../06-modules/03-seat-map-engine/use-cases.md) |
| UC-MAP-017 | Khôi phục phiên bản và xem lịch sử chỉnh sửa | Venue Manager, Organizer, Operator | FEAT-MAP-034, 035 | [use-cases.md](../06-modules/03-seat-map-engine/use-cases.md) |
| UC-MAP-018 | Yêu cầu thay đổi sơ đồ đã mở bán | Venue Manager, Organizer, Operator, người duyệt, System | FEAT-MAP-025 | [use-cases.md](../06-modules/03-seat-map-engine/use-cases.md) |
| UC-MAP-019 | Khách xem sơ đồ realtime và chọn ghế | Guest, Customer | FEAT-MAP-024, 036..039 | [use-cases.md](../06-modules/03-seat-map-engine/use-cases.md) |

### MOD-04 BKG — Real-time Booking Engine

| UC | Tên | Actor chính | FEAT liên quan | Định nghĩa |
|---|---|---|---|---|
| UC-BKG-001 | Chọn và giữ ghế | Customer | FEAT-BKG-001, 002, 011, 021 | [use-cases.md](../06-modules/04-booking-engine/use-cases.md) |
| UC-BKG-002 | Giải phóng ghế | Customer | FEAT-BKG-003 | [use-cases.md](../06-modules/04-booking-engine/use-cases.md) |
| UC-BKG-003 | Tạo đơn hàng | Customer | FEAT-BKG-007, 012 | [use-cases.md](../06-modules/04-booking-engine/use-cases.md) |
| UC-BKG-004 | Hủy đơn chờ thanh toán | Customer | FEAT-BKG-008 | [use-cases.md](../06-modules/04-booking-engine/use-cases.md) |
| UC-BKG-005 | Hết hạn hold | System (sweeper), Customer (nhận thông báo) | FEAT-BKG-004, 005 | [use-cases.md](../06-modules/04-booking-engine/use-cases.md) |
| UC-BKG-006 | Thanh toán sát hạn và thanh toán muộn | Customer, MOD-08, System | FEAT-BKG-014 | [use-cases.md](../06-modules/04-booking-engine/use-cases.md) |
| UC-BKG-007 | Theo dõi sơ đồ ghế thời gian thực | Customer, Guest | FEAT-BKG-006, 013 | [use-cases.md](../06-modules/04-booking-engine/use-cases.md) |
| UC-BKG-008 | Dùng hold trên nhiều tab / thiết bị | Customer | FEAT-BKG-010 | [use-cases.md](../06-modules/04-booking-engine/use-cases.md) |
| UC-BKG-009 | Tra cứu trạng thái hold / đơn / tồn kho | Customer, Organizer, Operator, Accountant | FEAT-BKG-009 | [use-cases.md](../06-modules/04-booking-engine/use-cases.md) |
| UC-BKG-010 | Khóa / mở khóa ghế | Organizer, Venue Manager, Operator | FEAT-BKG-016 | [use-cases.md](../06-modules/04-booking-engine/use-cases.md) |
| UC-BKG-011 | Phục hồi giao dịch | System (reconciler), Operator | FEAT-BKG-015 | [use-cases.md](../06-modules/04-booking-engine/use-cases.md) |
| UC-BKG-012 | Hold hệ thống | MOD-12 (Operator thực thi plan đã duyệt), MOD-15 | FEAT-BKG-017 | [use-cases.md](../06-modules/04-booking-engine/use-cases.md) |
| UC-BKG-013 | Khởi tạo tồn kho | MOD-02 (service) | FEAT-BKG-018 | [use-cases.md](../06-modules/04-booking-engine/use-cases.md) |
| UC-BKG-014 | Giữ vé khu đứng | Customer | FEAT-BKG-002, 019 | [use-cases.md](../06-modules/04-booking-engine/use-cases.md) |
| UC-BKG-015 | Giữ nhóm ghế nguyên vẹn | Customer | FEAT-BKG-022 | [use-cases.md](../06-modules/04-booking-engine/use-cases.md) |
| UC-BKG-016 | Đổi ghế trong giỏ | Customer | FEAT-BKG-023 | [use-cases.md](../06-modules/04-booking-engine/use-cases.md) |
| UC-BKG-017 | Checkout: người tham dự, voucher, xác nhận | Customer | FEAT-BKG-007, 011, 012, 024..026 | [use-cases.md](../06-modules/04-booking-engine/use-cases.md) |
| UC-BKG-018 | Lịch sử và tìm kiếm đơn | Customer, Organizer, Operator | FEAT-BKG-027 | [use-cases.md](../06-modules/04-booking-engine/use-cases.md) |
| UC-BKG-019 | Xử lý đơn bất thường | System (reconciler phát hiện), Operator | FEAT-BKG-028 | [use-cases.md](../06-modules/04-booking-engine/use-cases.md) |
| UC-BKG-020 | Phát hành vé mời | Organizer | FEAT-BKG-029 | [use-cases.md](../06-modules/04-booking-engine/use-cases.md) |
| UC-BKG-021 | Khôi phục sau tải lại trang / sự cố máy chủ | Customer, System | FEAT-BKG-010, 013, 015 | [use-cases.md](../06-modules/04-booking-engine/use-cases.md) |
| UC-BKG-022 | Đồng bộ kho vé | System (job định kỳ), Operator | FEAT-BKG-020 | [use-cases.md](../06-modules/04-booking-engine/use-cases.md) |

### MOD-05 WRM — Virtual Waiting Room

| UC | Tên | Actor chính | FEAT liên quan | Định nghĩa |
|---|---|---|---|---|
| UC-WRM-001 | Tham gia phòng chờ và nhận số thứ tự | Guest, Customer | FEAT-WRM-001, 002, 008 | [use-cases.md](../06-modules/05-virtual-waiting-room/use-cases.md) |
| UC-WRM-002 | Theo dõi vị trí và thời gian chờ | Guest, Customer | FEAT-WRM-003, 004, 018 | [use-cases.md](../06-modules/05-virtual-waiting-room/use-cases.md) |
| UC-WRM-003 | Được tiếp nhận và nhận admission token | Customer | FEAT-WRM-005 | [use-cases.md](../06-modules/05-virtual-waiting-room/use-cases.md) |
| UC-WRM-004 | Kết nối lại sau khi mất kết nối | Guest, Customer | FEAT-WRM-007 | [use-cases.md](../06-modules/05-virtual-waiting-room/use-cases.md) |
| UC-WRM-005 | Xử lý phiên trùng | System | FEAT-WRM-008 | [use-cases.md](../06-modules/05-virtual-waiting-room/use-cases.md) |
| UC-WRM-006 | Rời hàng đợi | Guest, Customer | FEAT-WRM-001 | [use-cases.md](../06-modules/05-virtual-waiting-room/use-cases.md) |
| UC-WRM-007 | Cấu hình và vận hành vòng đời phòng chờ | Organizer, Operator | FEAT-WRM-011 | [use-cases.md](../06-modules/05-virtual-waiting-room/use-cases.md) |
| UC-WRM-008 | Điều chỉnh tốc độ tiếp nhận | Operator, Organizer | FEAT-WRM-009 | [use-cases.md](../06-modules/05-virtual-waiting-room/use-cases.md) |
| UC-WRM-009 | Giám sát hàng đợi và xử lý entry bất thường | Operator, Organizer, Analyst | FEAT-WRM-002, 008, 010 | [use-cases.md](../06-modules/05-virtual-waiting-room/use-cases.md) |
| UC-WRM-010 | Điều tiết lưu lượng khi tải đột biến | System | FEAT-WRM-006 | [use-cases.md](../06-modules/05-virtual-waiting-room/use-cases.md) |
| UC-WRM-011 | Xác minh admission token khi tạo hold | System (MOD-04) | FEAT-WRM-012 | [use-cases.md](../06-modules/05-virtual-waiting-room/use-cases.md) |
| UC-WRM-012 | Bỏ lượt và quay lại hàng | Guest, Customer; System | FEAT-WRM-014 | [use-cases.md](../06-modules/05-virtual-waiting-room/use-cases.md) |
| UC-WRM-013 | Tự động giảm lưu lượng khi quá tải | System; Operator | FEAT-WRM-015 | [use-cases.md](../06-modules/05-virtual-waiting-room/use-cases.md) |
| UC-WRM-014 | Cấu hình chế độ hàng đợi | Organizer; MOD-16 | FEAT-WRM-016..018 | [use-cases.md](../06-modules/05-virtual-waiting-room/use-cases.md) |
| UC-WRM-015 | Tham gia hàng đợi có điều kiện tư cách | Customer | FEAT-WRM-017 | [use-cases.md](../06-modules/05-virtual-waiting-room/use-cases.md) |
| UC-WRM-016 | Nhận thông báo đến lượt | Customer, Guest; MOD-14 | FEAT-WRM-013 | [use-cases.md](../06-modules/05-virtual-waiting-room/use-cases.md) |

### MOD-06 SSA — Smart Seat Allocation

| UC | Tên | Actor chính | FEAT liên quan | Định nghĩa |
|---|---|---|---|---|
| UC-SSA-001 | Nhận gợi ý ghế cho nhóm | Customer | FEAT-SSA-001..009, 014..016 | [use-cases.md](../06-modules/06-smart-seat-allocation/use-cases.md) |
| UC-SSA-002 | So sánh phương án và giữ ghế | Customer | FEAT-SSA-001, 009, 010, 013 | [use-cases.md](../06-modules/06-smart-seat-allocation/use-cases.md) |
| UC-SSA-003 | Chấm điểm lựa chọn thủ công | Customer | FEAT-SSA-007, 010 | [use-cases.md](../06-modules/06-smart-seat-allocation/use-cases.md) |
| UC-SSA-004 | Cấu hình và xem trước chính sách phân bổ | Organizer | FEAT-SSA-011, 015 | [use-cases.md](../06-modules/06-smart-seat-allocation/use-cases.md) |
| UC-SSA-005 | Tạm dừng / mở lại gợi ý | Operator, Organizer | FEAT-SSA-012 | [use-cases.md](../06-modules/06-smart-seat-allocation/use-cases.md) |
| UC-SSA-006 | Xem log và chỉ số phân bổ | Organizer, Analyst, Operator | FEAT-SSA-010, 013 | [use-cases.md](../06-modules/06-smart-seat-allocation/use-cases.md) |
| UC-SSA-007 | Gọi thư viện phân bổ nội bộ | Hệ thống | FEAT-SSA-004, 007, 008, 016 | [use-cases.md](../06-modules/06-smart-seat-allocation/use-cases.md) |
| UC-SSA-008 | Cấu hình mặc định nền tảng | Super Admin | FEAT-SSA-011 | [use-cases.md](../06-modules/06-smart-seat-allocation/use-cases.md) |
| UC-SSA-009 | Xem phương án thay thế | Customer | FEAT-SSA-017 | [use-cases.md](../06-modules/06-smart-seat-allocation/use-cases.md) |
| UC-SSA-010 | Kiểm tra lại và giữ phương án | Customer | FEAT-SSA-010, 018 | [use-cases.md](../06-modules/06-smart-seat-allocation/use-cases.md) |

### MOD-07 PRC — Dynamic Pricing Engine

| UC | Tên | Actor chính | FEAT liên quan | Định nghĩa |
|---|---|---|---|---|
| UC-PRC-001 | Tạo và công bố bảng giá | Organizer | FEAT-PRC-001, 005, 007 | [use-cases.md](../06-modules/07-dynamic-pricing/use-cases.md) |
| UC-PRC-002 | Cấu hình quy tắc giá động | Organizer | FEAT-PRC-002..004 | [use-cases.md](../06-modules/07-dynamic-pricing/use-cases.md) |
| UC-PRC-003 | Duyệt bảng giá | Accountant | FEAT-PRC-005 | [use-cases.md](../06-modules/07-dynamic-pricing/use-cases.md) |
| UC-PRC-004 | Báo giá và khóa giá khi giữ ghế | Customer, System (BKG) | FEAT-PRC-006, 009, 011, 012, 016 | [use-cases.md](../06-modules/07-dynamic-pricing/use-cases.md) |
| UC-PRC-005 | Xem lịch sử giá | Customer, Organizer, Analyst | FEAT-PRC-007 | [use-cases.md](../06-modules/07-dynamic-pricing/use-cases.md) |
| UC-PRC-006 | Tạo khuyến mãi — **Deprecated (ADR-014)** | Organizer | FEAT-PRC-008..013 | [use-cases.md](../06-modules/07-dynamic-pricing/use-cases.md) |
| UC-PRC-007 | Duyệt khuyến mãi — **Deprecated (ADR-014)** | Accountant | FEAT-PRC-008..012 | [use-cases.md](../06-modules/07-dynamic-pricing/use-cases.md) |
| UC-PRC-008 | Áp ưu đãi khi tạo đơn | Customer, System (BKG) | FEAT-PRC-008..014 | [use-cases.md](../06-modules/07-dynamic-pricing/use-cases.md) |
| UC-PRC-009 | Commit/release redemption | System | FEAT-PRC-008 | [use-cases.md](../06-modules/07-dynamic-pricing/use-cases.md) |
| UC-PRC-010 | Đóng băng giá động | Operator, Organizer | FEAT-PRC-002..004 | [use-cases.md](../06-modules/07-dynamic-pricing/use-cases.md) |
| UC-PRC-011 | Đình chỉ khuyến mãi — **Deprecated (ADR-014)** | Admin, Operator, Organizer | FEAT-PRC-008..012 | [use-cases.md](../06-modules/07-dynamic-pricing/use-cases.md) |
| UC-PRC-012 | Tính lại giá động định kỳ | System | FEAT-PRC-002..005, 007, 017..019 | [use-cases.md](../06-modules/07-dynamic-pricing/use-cases.md) |
| UC-PRC-013 | Cấu hình giá chi tiết | Organizer | FEAT-PRC-001, 009, 011, 012, 015, 016 | [use-cases.md](../06-modules/07-dynamic-pricing/use-cases.md) |
| UC-PRC-014 | Soạn và gửi duyệt chính sách định giá động | Organizer | FEAT-PRC-002..004, 017..019, 026 | [use-cases.md](../06-modules/07-dynamic-pricing/use-cases.md) |
| UC-PRC-015 | Xử lý kết quả phê duyệt bảng giá/chính sách | System (MOD-01 → PRC), Accountant | FEAT-PRC-005, 026 | [use-cases.md](../06-modules/07-dynamic-pricing/use-cases.md) |
| UC-PRC-016 | Xem chi tiết giá và phí trước thanh toán | Customer | FEAT-PRC-021 | [use-cases.md](../06-modules/07-dynamic-pricing/use-cases.md) |
| UC-PRC-017 | Chụp ảnh giá khi tạo đơn và bảo vệ giá đơn | System (BKG), Customer, Accountant | FEAT-PRC-020, 025 | [use-cases.md](../06-modules/07-dynamic-pricing/use-cases.md) |
| UC-PRC-018 | Phân tích chính sách giá và chuyển đổi theo giá | Analyst, Organizer | FEAT-PRC-020, 022, 025 | [use-cases.md](../06-modules/07-dynamic-pricing/use-cases.md) |
| UC-PRC-019 | Dự báo doanh thu và mô phỏng thay đổi giá | Organizer, Analyst, Accountant | FEAT-PRC-023, 024 | [use-cases.md](../06-modules/07-dynamic-pricing/use-cases.md) |

### MOD-08 PAY — Wallet & Payment

| UC | Tên | Actor chính | FEAT liên quan | Định nghĩa |
|---|---|---|---|---|
| UC-PAY-001 | Nạp tiền vào ví giả lập | Customer | FEAT-PAY-001 | [use-cases.md](../06-modules/08-wallet-payment/use-cases.md) |
| UC-PAY-002 | Thanh toán đơn hàng | Customer | FEAT-PAY-002, 003 | [use-cases.md](../06-modules/08-wallet-payment/use-cases.md) |
| UC-PAY-003 | Xử lý thanh toán thành công muộn | Hệ thống (PAY, MOD-04), Customer (nhận thông báo) | FEAT-PAY-013 | [use-cases.md](../06-modules/08-wallet-payment/use-cases.md) |
| UC-PAY-004 | Khách yêu cầu hoàn tiền | Customer | FEAT-PAY-005, 006, 008 | [use-cases.md](../06-modules/08-wallet-payment/use-cases.md) |
| UC-PAY-005 | Tạo hoàn tiền thủ công (toàn phần / một phần) | Operator, Admin (tranh chấp), Organizer (sự kiện tổ chức mình)… | FEAT-PAY-005, 006 | [use-cases.md](../06-modules/08-wallet-payment/use-cases.md) |
| UC-PAY-006 | Duyệt / từ chối hoàn tiền | Accountant | FEAT-PAY-005, 006 | [use-cases.md](../06-modules/08-wallet-payment/use-cases.md) |
| UC-PAY-007 | Hoàn tiền hàng loạt khi hủy suất diễn | Hệ thống, Accountant, Operator | FEAT-PAY-007, 008 | [use-cases.md](../06-modules/08-wallet-payment/use-cases.md) |
| UC-PAY-008 | Giữ và giải phóng tiền escrow | Hệ thống, Accountant, Operator, Organizer (xem) | FEAT-PAY-003, 004 | [use-cases.md](../06-modules/08-wallet-payment/use-cases.md) |
| UC-PAY-009 | Thu / hoàn phí chuyển nhượng | MOD-09 (gọi), Customer (người chuyển) | FEAT-PAY-009 | [use-cases.md](../06-modules/08-wallet-payment/use-cases.md) |
| UC-PAY-010 | Chạy đối soát | Accountant, Operator, hệ thống (02:00 hằng ngày) | FEAT-PAY-010, 011 | [use-cases.md](../06-modules/08-wallet-payment/use-cases.md) |
| UC-PAY-011 | Xử lý chênh lệch bằng bút toán đảo | Accountant A (đề xuất), Accountant B (duyệt) | FEAT-PAY-010, 011 | [use-cases.md](../06-modules/08-wallet-payment/use-cases.md) |
| UC-PAY-012 | Xem lịch sử giao dịch | Customer, Organizer, Accountant, Operator, Admin | FEAT-PAY-012 | [use-cases.md](../06-modules/08-wallet-payment/use-cases.md) |
| UC-PAY-013 | Phục hồi payment / refund treo | Hệ thống (job 60 s), Operator | FEAT-PAY-013 | [use-cases.md](../06-modules/08-wallet-payment/use-cases.md) |
| UC-PAY-014 | Cấu hình phí nền tảng | Super Admin | FEAT-PAY-008 | [use-cases.md](../06-modules/08-wallet-payment/use-cases.md) |
| UC-PAY-015 | Xem ví, số dư khả dụng và đang giữ | Customer | FEAT-PAY-014 | [use-cases.md](../06-modules/08-wallet-payment/use-cases.md) |
| UC-PAY-016 | Khóa / mở khóa ví | Accountant, Admin | FEAT-PAY-015 | [use-cases.md](../06-modules/08-wallet-payment/use-cases.md) |
| UC-PAY-017 | Thanh toán đơn có voucher | Customer | FEAT-PAY-016 | [use-cases.md](../06-modules/08-wallet-payment/use-cases.md) |
| UC-PAY-018 | Tạo, xác nhận và theo dõi yêu cầu thanh toán | Customer | FEAT-PAY-002, 017 | [use-cases.md](../06-modules/08-wallet-payment/use-cases.md) |
| UC-PAY-019 | Xử lý thanh toán thành công nhưng chưa có vé | Hệ thống (orphan detector) | FEAT-PAY-018 | [use-cases.md](../06-modules/08-wallet-payment/use-cases.md) |
| UC-PAY-020 | Xem và tải biên nhận | Customer | FEAT-PAY-019 | [use-cases.md](../06-modules/08-wallet-payment/use-cases.md) |
| UC-PAY-021 | Kiểm tra điều kiện hoàn và phí hủy | Customer | FEAT-PAY-020 | [use-cases.md](../06-modules/08-wallet-payment/use-cases.md) |
| UC-PAY-022 | Theo dõi tiến độ hoàn tiền | Customer | FEAT-PAY-021 | [use-cases.md](../06-modules/08-wallet-payment/use-cases.md) |
| UC-PAY-023 | Tái dựng số dư | Accountant (platform) | FEAT-PAY-022 | [use-cases.md](../06-modules/08-wallet-payment/use-cases.md) |
| UC-PAY-024 | Lập và duyệt thanh quyết toán với BTC | Accountant A (lập, ghi chi trả), Accountant B (duyệt trong engine… | FEAT-PAY-024 | [use-cases.md](../06-modules/08-wallet-payment/use-cases.md) |
| UC-PAY-025 | Xem doanh thu theo sự kiện và xuất báo cáo | Accountant, Organizer, Analyst (tổng hợp) | FEAT-PAY-023, 025 | [use-cases.md](../06-modules/08-wallet-payment/use-cases.md) |
| UC-PAY-026 | Xử lý giao dịch thiếu / ghi nhận trùng | Hệ thống (đối soát cuối ngày), Accountant A/B | FEAT-PAY-011 | [use-cases.md](../06-modules/08-wallet-payment/use-cases.md) |
| UC-PAY-027 | Ghi bút toán bù trừ đã duyệt | MOD-20 TTM (Phase 5) hoặc MOD-12 RCV gọi `CompensationService.post` | FEAT-PAY-010 | [use-cases.md](../06-modules/08-wallet-payment/use-cases.md) |

### MOD-09 TKT — Ticket Issuance & Check-in

| UC | Tên | Actor chính | FEAT liên quan | Định nghĩa |
|---|---|---|---|---|
| UC-TKT-001 | Phát hành vé tự động | Hệ thống (consumer), Customer (nhận) | FEAT-TKT-001 | [use-cases.md](../06-modules/09-ticket-checkin/use-cases.md) |
| UC-TKT-002 | Xem vé và mã QR | Customer | FEAT-TKT-002, 016 | [use-cases.md](../06-modules/09-ticket-checkin/use-cases.md) |
| UC-TKT-003 | Tải vé PDF | Customer | FEAT-TKT-003 | [use-cases.md](../06-modules/09-ticket-checkin/use-cases.md) |
| UC-TKT-004 | Soát vé và check-in tại cổng | Staff | FEAT-TKT-005..007 | [use-cases.md](../06-modules/09-ticket-checkin/use-cases.md) |
| UC-TKT-005 | Chuyển nhượng vé | Customer (người chuyển), Customer (người nhận), MOD-08 | FEAT-TKT-010 | [use-cases.md](../06-modules/09-ticket-checkin/use-cases.md) |
| UC-TKT-006 | Cấp lại vé | Customer (Phase 2 mở rộng), Operator, Admin (tranh chấp), MOD-12 | FEAT-TKT-009 | [use-cases.md](../06-modules/09-ticket-checkin/use-cases.md) |
| UC-TKT-007 | Thu hồi vé | Hệ thống (refund), Operator, Organizer, Admin | FEAT-TKT-008 | [use-cases.md](../06-modules/09-ticket-checkin/use-cases.md) |
| UC-TKT-008 | Xem lịch sử sở hữu | Customer, Organizer, Operator, Admin | FEAT-TKT-004, 015 | [use-cases.md](../06-modules/09-ticket-checkin/use-cases.md) |
| UC-TKT-009 | Thiết lập cổng và phân công Staff | Organizer, Venue Manager | FEAT-TKT-012 | [use-cases.md](../06-modules/09-ticket-checkin/use-cases.md) |
| UC-TKT-010 | Theo dõi thống kê check-in | Organizer, Operator, Analyst, Venue Manager, Staff (cổng mình) | FEAT-TKT-011 | [use-cases.md](../06-modules/09-ticket-checkin/use-cases.md) |
| UC-TKT-011 | Check-in offline và đồng bộ (Phase 2 mở rộng) | Staff, Operator | FEAT-TKT-007 | [use-cases.md](../06-modules/09-ticket-checkin/use-cases.md) |
| UC-TKT-012 | Nhận hoặc từ chối chuyển nhượng | Customer (người nhận), Customer (người chuyển — nhận thông báo)… | FEAT-TKT-010 | [use-cases.md](../06-modules/09-ticket-checkin/use-cases.md) |
| UC-TKT-013 | Cập nhật người tham dự | Customer (chủ vé) | FEAT-TKT-013 | [use-cases.md](../06-modules/09-ticket-checkin/use-cases.md) |
| UC-TKT-014 | Yêu cầu hoàn vé từ "Vé của tôi" | Customer, MOD-08 | FEAT-TKT-017 | [use-cases.md](../06-modules/09-ticket-checkin/use-cases.md) |
| UC-TKT-015 | Check-in bằng mã vé thủ công | Staff | FEAT-TKT-018 | [use-cases.md](../06-modules/09-ticket-checkin/use-cases.md) |
| UC-TKT-016 | Ngoại lệ check-in có phê duyệt | Staff (yêu cầu), Organizer của sự kiện / Operator (duyệt), MOD-01… | FEAT-TKT-019 | [use-cases.md](../06-modules/09-ticket-checkin/use-cases.md) |
| UC-TKT-017 | Giám sát cổng, điều phối khách và quét bất thường | Organizer, Operator, Staff (báo quá tải), Venue Manager (theo scope) | FEAT-TKT-011, 016, 020, 021 | [use-cases.md](../06-modules/09-ticket-checkin/use-cases.md) |
| UC-TKT-018 | Tạo yêu cầu hỗ trợ / khiếu nại | Customer | FEAT-TKT-022, 025 | [use-cases.md](../06-modules/09-ticket-checkin/use-cases.md) |
| UC-TKT-019 | Xử lý, chuyển cấp, đóng và đánh giá yêu cầu hỗ trợ | Staff (scope suất), Accountant (khiếu nại thanh toán), Operator… | FEAT-TKT-023..027 | [use-cases.md](../06-modules/09-ticket-checkin/use-cases.md) |

### MOD-10 RSL — Ticket Resale Marketplace

| UC | Tên | Actor chính | FEAT liên quan | Định nghĩa |
|---|---|---|---|---|
| UC-RSL-001 | Đăng bán vé | Customer (seller) | FEAT-RSL-001, 003, 004 | [use-cases.md](../06-modules/10-resale-marketplace/use-cases.md) |
| UC-RSL-002 | Tìm và xem vé bán lại | Guest, Customer | FEAT-RSL-002, 006 | [use-cases.md](../06-modules/10-resale-marketplace/use-cases.md) |
| UC-RSL-003 | Cấu hình resale & trần giá | Organizer, Super Admin | FEAT-RSL-001, 003 | [use-cases.md](../06-modules/10-resale-marketplace/use-cases.md) |
| UC-RSL-004 | Mua vé bán lại | Customer (buyer), System | FEAT-RSL-005..009 | [use-cases.md](../06-modules/10-resale-marketplace/use-cases.md) |
| UC-RSL-005 | Hủy listing / hủy giao dịch | Customer | FEAT-RSL-004, 010 | [use-cases.md](../06-modules/10-resale-marketplace/use-cases.md) |
| UC-RSL-006 | Hết hạn listing tại cutoff | System | FEAT-RSL-001, 004, 010 | [use-cases.md](../06-modules/10-resale-marketplace/use-cases.md) |
| UC-RSL-007 | Giải quyết tranh chấp | Customer, Admin, Accountant | FEAT-RSL-011 | [use-cases.md](../06-modules/10-resale-marketplace/use-cases.md) |
| UC-RSL-008 | Phục hồi saga bị kẹt | System, Operator | FEAT-RSL-012 | [use-cases.md](../06-modules/10-resale-marketplace/use-cases.md) |
| UC-RSL-009 | Giải ngân cho người bán | System, Accountant | FEAT-RSL-005 | [use-cases.md](../06-modules/10-resale-marketplace/use-cases.md) |
| UC-RSL-010 | Xử lý hủy/hoãn suất diễn với resale | System | FEAT-RSL-004, 010 | [use-cases.md](../06-modules/10-resale-marketplace/use-cases.md) |
| UC-RSL-011 | Kiểm tra điều kiện và áp chính sách chuyển nhượng | Customer, Organizer, System (MOD-09) | FEAT-RSL-013, 015 | [use-cases.md](../06-modules/10-resale-marketplace/use-cases.md) |
| UC-RSL-012 | Phát hiện đầu cơ và tạm ngừng giao dịch | System, Admin | FEAT-RSL-012, 016, 017 | [use-cases.md](../06-modules/10-resale-marketplace/use-cases.md) |
| UC-RSL-013 | Chuyển khiếu nại thành tranh chấp và duyệt hoàn tiền qua engine phê duyệt | Customer, Staff/Operator (MOD-09), Admin, Accountant | FEAT-RSL-011 | [use-cases.md](../06-modules/10-resale-marketplace/use-cases.md) |

### MOD-11 AIM — AI & Machine Learning

| UC | Tên | Actor chính | FEAT liên quan | Định nghĩa |
|---|---|---|---|---|
| UC-AIM-001 | Xây dựng dataset | Analyst, System | FEAT-AIM-001, 002 | [use-cases.md](../06-modules/11-ai-machine-learning/use-cases.md) |
| UC-AIM-002 | Tạo feature dataset | Analyst | FEAT-AIM-003 | [use-cases.md](../06-modules/11-ai-machine-learning/use-cases.md) |
| UC-AIM-003 | Huấn luyện mô hình | Analyst, Pipeline | FEAT-AIM-004 | [use-cases.md](../06-modules/11-ai-machine-learning/use-cases.md) |
| UC-AIM-004 | Đánh giá mô hình | Analyst | FEAT-AIM-012 | [use-cases.md](../06-modules/11-ai-machine-learning/use-cases.md) |
| UC-AIM-005 | Đề xuất và phê duyệt promotion | Analyst, Admin | FEAT-AIM-009, 013 | [use-cases.md](../06-modules/11-ai-machine-learning/use-cases.md) |
| UC-AIM-006 | Rollback / kill switch | Admin, Operator, Super Admin | FEAT-AIM-013 | [use-cases.md](../06-modules/11-ai-machine-learning/use-cases.md) |
| UC-AIM-007 | Xem dự báo nhu cầu, doanh thu, bán hết | Organizer, Accountant | FEAT-AIM-005..007, 010 | [use-cases.md](../06-modules/11-ai-machine-learning/use-cases.md) |
| UC-AIM-008 | Xử lý cảnh báo bất thường | Operator | FEAT-AIM-008, 020, 021 | [use-cases.md](../06-modules/11-ai-machine-learning/use-cases.md) |
| UC-AIM-009 | Nhận gợi ý sự kiện | Customer, Guest | FEAT-AIM-009 | [use-cases.md](../06-modules/11-ai-machine-learning/use-cases.md) |
| UC-AIM-010 | Phân tích phân nhóm khách | Analyst, Organizer | FEAT-AIM-010 | [use-cases.md](../06-modules/11-ai-machine-learning/use-cases.md) |
| UC-AIM-011 | Theo dõi dự báo bỏ hàng đợi | Operator, Organizer | FEAT-AIM-011 | [use-cases.md](../06-modules/11-ai-machine-learning/use-cases.md) |
| UC-AIM-012 | Batch inference | System, Pipeline | FEAT-AIM-004..011, 013, 014, 016, 019 | [use-cases.md](../06-modules/11-ai-machine-learning/use-cases.md) |
| UC-AIM-013 | Xem dự báo lưu lượng truy cập và tỷ lệ lấp đầy | Operator, Organizer | FEAT-AIM-014, 019, 023 | [use-cases.md](../06-modules/11-ai-machine-learning/use-cases.md) |
| UC-AIM-014 | Nhận gợi ý sự kiện tương tự và khu vực ngồi | Customer, Guest | FEAT-AIM-009, 015, 016 | [use-cases.md](../06-modules/11-ai-machine-learning/use-cases.md) |
| UC-AIM-015 | Phân tích khuyến mãi và hiệu quả giá | Organizer, Analyst | FEAT-AIM-017, 018 | [use-cases.md](../06-modules/11-ai-machine-learning/use-cases.md) |
| UC-AIM-016 | Giám sát sai số mô hình và chuyển chế độ fallback | Analyst, Admin, Super Admin | FEAT-AIM-022, 023 | [use-cases.md](../06-modules/11-ai-machine-learning/use-cases.md) |
| UC-AIM-017 | Tạo và lập lịch báo cáo định kỳ | Organizer, Accountant, Operator, Analyst | FEAT-AIM-024, 026 | [use-cases.md](../06-modules/11-ai-machine-learning/use-cases.md) |
| UC-AIM-018 | Xuất báo cáo | Organizer, Accountant, Operator, Analyst | FEAT-AIM-025 | [use-cases.md](../06-modules/11-ai-machine-learning/use-cases.md) |
| UC-AIM-019 | Xem dashboard phân tích | Organizer, Accountant, Operator, Analyst | FEAT-AIM-026 | [use-cases.md](../06-modules/11-ai-machine-learning/use-cases.md) |

### MOD-12 RCV — Adaptive Recovery Engine

| UC | Tên | Actor chính | FEAT liên quan | Định nghĩa |
|---|---|---|---|---|
| UC-RCV-001 | Báo cáo & xác nhận sự cố | Operator | FEAT-RCV-001 | [use-cases.md](../06-modules/12-adaptive-recovery/use-cases.md) |
| UC-RCV-002 | Đánh giá phạm vi ảnh hưởng | System, Operator | FEAT-RCV-002, 003 | [use-cases.md](../06-modules/12-adaptive-recovery/use-cases.md) |
| UC-RCV-003 | Lập phương án phục hồi | Operator | FEAT-RCV-004..010 | [use-cases.md](../06-modules/12-adaptive-recovery/use-cases.md) |
| UC-RCV-004 | Dry-run, so sánh & trình duyệt | Operator | FEAT-RCV-011 | [use-cases.md](../06-modules/12-adaptive-recovery/use-cases.md) |
| UC-RCV-005 | Phê duyệt phương án | Organizer | FEAT-RCV-007, 009, 012, 017 | [use-cases.md](../06-modules/12-adaptive-recovery/use-cases.md) |
| UC-RCV-006 | Thực thi phương án & gửi đề xuất | Operator, System | FEAT-RCV-013 | [use-cases.md](../06-modules/12-adaptive-recovery/use-cases.md) |
| UC-RCV-007 | Khách phản hồi đề xuất | Customer (chủ vé hiện tại) | FEAT-RCV-014 | [use-cases.md](../06-modules/12-adaptive-recovery/use-cases.md) |
| UC-RCV-008 | Xử lý đề xuất hết hạn | System (expiry job, chạy mỗi phút) | FEAT-RCV-014, 017 | [use-cases.md](../06-modules/12-adaptive-recovery/use-cases.md) |
| UC-RCV-009 | Tính toán lại cho khách từ chối (plan con) | Operator | FEAT-RCV-015 | [use-cases.md](../06-modules/12-adaptive-recovery/use-cases.md) |
| UC-RCV-010 | Phát hành lại vé | System (saga) | FEAT-RCV-016 | [use-cases.md](../06-modules/12-adaptive-recovery/use-cases.md) |
| UC-RCV-011 | Hoàn tiền phục hồi | System | FEAT-RCV-017 | [use-cases.md](../06-modules/12-adaptive-recovery/use-cases.md) |
| UC-RCV-012 | Báo cáo & đóng sự cố | Operator | FEAT-RCV-018 | [use-cases.md](../06-modules/12-adaptive-recovery/use-cases.md) |
| UC-RCV-013 | Hủy bỏ sự cố (báo nhầm) | Operator | FEAT-RCV-001 | [use-cases.md](../06-modules/12-adaptive-recovery/use-cases.md) |
| UC-RCV-014 | Phân loại, phân công và theo dõi sự cố | Operator | FEAT-RCV-019, 020 | [use-cases.md](../06-modules/12-adaptive-recovery/use-cases.md) |
| UC-RCV-015 | Tạm dừng và mở lại bán vé do sự cố | Operator | FEAT-RCV-021 | [use-cases.md](../06-modules/12-adaptive-recovery/use-cases.md) |
| UC-RCV-016 | Xử lý ghế hỏng và bàn giao bảo trì | Venue Manager (báo cáo, bàn giao), Operator | FEAT-RCV-022 | [use-cases.md](../06-modules/12-adaptive-recovery/use-cases.md) |
| UC-RCV-017 | Xử lý thay đổi sân khấu và giảm sức chứa | Organizer (báo cáo), Operator | FEAT-RCV-023 | [use-cases.md](../06-modules/12-adaptive-recovery/use-cases.md) |
| UC-RCV-018 | Đánh giá thay đổi sơ đồ sau mở bán | System | FEAT-RCV-024 | [use-cases.md](../06-modules/12-adaptive-recovery/use-cases.md) |
| UC-RCV-019 | Đổi địa điểm suất diễn | Organizer, Operator | FEAT-RCV-025 | [use-cases.md](../06-modules/12-adaptive-recovery/use-cases.md) |
| UC-RCV-020 | Điều phối hoãn/hủy sự kiện và suất diễn | System | FEAT-RCV-026 | [use-cases.md](../06-modules/12-adaptive-recovery/use-cases.md) |
| UC-RCV-021 | Xử lý thanh toán thành công nhưng chưa có vé | System | FEAT-RCV-027 | [use-cases.md](../06-modules/12-adaptive-recovery/use-cases.md) |
| UC-RCV-022 | Khắc phục sai lệch dữ liệu đặt vé | Operator | FEAT-RCV-028 | [use-cases.md](../06-modules/12-adaptive-recovery/use-cases.md) |
| UC-RCV-023 | Khách yêu cầu phương án khác và tính lại tăng dần | Customer | FEAT-RCV-014, 015 | [use-cases.md](../06-modules/12-adaptive-recovery/use-cases.md) |

### MOD-13 LAB — Simulation & Performance Laboratory

| UC | Tên | Actor chính | FEAT liên quan | Định nghĩa |
|---|---|---|---|---|
| UC-LAB-001 | Định nghĩa kịch bản kiểm thử | Operator, Analyst (BENCHMARK) | FEAT-LAB-001, 009 | [use-cases.md](../06-modules/13-performance-laboratory/use-cases.md) |
| UC-LAB-002 | Sinh và quản lý dataset | Operator, Analyst | FEAT-LAB-002 | [use-cases.md](../06-modules/13-performance-laboratory/use-cases.md) |
| UC-LAB-003 | Chạy kiểm thử tải | Operator, Runner | FEAT-LAB-003..006, 014 | [use-cases.md](../06-modules/13-performance-laboratory/use-cases.md) |
| UC-LAB-004 | Chạy kiểm thử đồng thời | Operator, Runner | FEAT-LAB-007 | [use-cases.md](../06-modules/13-performance-laboratory/use-cases.md) |
| UC-LAB-005 | Chạy failure simulation | Operator, Runner | FEAT-LAB-008, 015 | [use-cases.md](../06-modules/13-performance-laboratory/use-cases.md) |
| UC-LAB-006 | Chạy algorithm benchmark | Analyst, Operator, CI | FEAT-LAB-009 | [use-cases.md](../06-modules/13-performance-laboratory/use-cases.md) |
| UC-LAB-007 | Giám sát run | Operator, Analyst | FEAT-LAB-010 | [use-cases.md](../06-modules/13-performance-laboratory/use-cases.md) |
| UC-LAB-008 | So sánh và đặt baseline | Operator, Analyst | FEAT-LAB-011 | [use-cases.md](../06-modules/13-performance-laboratory/use-cases.md) |
| UC-LAB-009 | Xuất báo cáo | Operator, Analyst, Admin (đọc) | FEAT-LAB-005, 012 | [use-cases.md](../06-modules/13-performance-laboratory/use-cases.md) |
| UC-LAB-010 | Phê duyệt run phá hủy | Super Admin (qua engine phê duyệt MOD-01) | FEAT-LAB-004, 006, 008, 014, 015 | [use-cases.md](../06-modules/13-performance-laboratory/use-cases.md) |
| UC-LAB-011 | Cấu hình hỗn hợp hành vi người dùng ảo | Operator | FEAT-LAB-013 | [use-cases.md](../06-modules/13-performance-laboratory/use-cases.md) |
| UC-LAB-012 | Theo dõi tính đúng và điều tra vi phạm | Operator, Analyst | FEAT-LAB-016 | [use-cases.md](../06-modules/13-performance-laboratory/use-cases.md) |

### MOD-14 OPS — Infrastructure & DevOps

| UC | Tên | Actor chính | FEAT liên quan | Định nghĩa |
|---|---|---|---|---|
| UC-OPS-001 | Khởi tạo môi trường local | `developer` | FEAT-OPS-001, 002, 004 | [use-cases.md](../06-modules/14-infrastructure-devops/use-cases.md) |
| UC-OPS-002 | Kiểm chứng PR qua CI | `developer`, `ci-bot` | FEAT-OPS-003 | [use-cases.md](../06-modules/14-infrastructure-devops/use-cases.md) |
| UC-OPS-003 | Triển khai phiên bản kèm migration | `infra-admin`, `ci-bot` | FEAT-OPS-003, 004 | [use-cases.md](../06-modules/14-infrastructure-devops/use-cases.md) |
| UC-OPS-004 | Rollback phiên bản | `infra-admin` | FEAT-OPS-003, 004 | [use-cases.md](../06-modules/14-infrastructure-devops/use-cases.md) |
| UC-OPS-005 | Theo dõi sức khỏe hệ thống trong Ops Center | Operator | FEAT-OPS-009, 011 | [use-cases.md](../06-modules/14-infrastructure-devops/use-cases.md) |
| UC-OPS-006 | Xử lý job DEAD | Operator | FEAT-OPS-007 | [use-cases.md](../06-modules/14-infrastructure-devops/use-cases.md) |
| UC-OPS-007 | Phản hồi cảnh báo | `on-call` | FEAT-OPS-012 | [use-cases.md](../06-modules/14-infrastructure-devops/use-cases.md) |
| UC-OPS-008 | Truy vết một giao dịch theo correlation id | `on-call`, `developer` | FEAT-OPS-008, 010 | [use-cases.md](../06-modules/14-infrastructure-devops/use-cases.md) |
| UC-OPS-009 | Diễn tập sao lưu – khôi phục | `infra-admin` | FEAT-OPS-013, 014 | [use-cases.md](../06-modules/14-infrastructure-devops/use-cases.md) |
| UC-OPS-010 | Scale-out trước đợt mở bán | `infra-admin` | FEAT-OPS-015 | [use-cases.md](../06-modules/14-infrastructure-devops/use-cases.md) |
| UC-OPS-011 | Bật/tắt feature flag | Admin, Super Admin | FEAT-OPS-022 | [use-cases.md](../06-modules/14-infrastructure-devops/use-cases.md) |
| UC-OPS-012 | Lên lịch và thực hiện bảo trì | Super Admin, Admin | FEAT-OPS-023 | [use-cases.md](../06-modules/14-infrastructure-devops/use-cases.md) |
| UC-OPS-013 | Điều chỉnh giới hạn hệ thống | Super Admin | FEAT-OPS-019, 024 | [use-cases.md](../06-modules/14-infrastructure-devops/use-cases.md) |
| UC-OPS-014 | Quản lý mẫu thông báo | Admin | FEAT-OPS-028 | [use-cases.md](../06-modules/14-infrastructure-devops/use-cases.md) |
| UC-OPS-015 | Xem hộp thông báo và đánh dấu đã đọc | Customer (mọi người dùng đã đăng nhập) | FEAT-OPS-029 | [use-cases.md](../06-modules/14-infrastructure-devops/use-cases.md) |
| UC-OPS-016 | Gửi lại thông báo thất bại | Operator | FEAT-OPS-026 | [use-cases.md](../06-modules/14-infrastructure-devops/use-cases.md) |
| UC-OPS-017 | Theo dõi dashboard vận hành trong cửa sổ mở bán | Operator | FEAT-OPS-018 | [use-cases.md](../06-modules/14-infrastructure-devops/use-cases.md) |
| UC-OPS-018 | Kích hoạt kế hoạch phục hồi và ghi nhận thời gian phục hồi | `infra-admin`, Super Admin | FEAT-OPS-014, 023, 025 | [use-cases.md](../06-modules/14-infrastructure-devops/use-cases.md) |
| UC-OPS-019 | Rotate secret | `infra-admin` | FEAT-OPS-001 | [use-cases.md](../06-modules/14-infrastructure-devops/use-cases.md) |

### MOD-15 GSO — Global Seat Optimization

| UC | Tên | Actor chính | FEAT liên quan | Định nghĩa |
|---|---|---|---|---|
| UC-GSO-001 | Gửi yêu cầu "chỗ tốt nhất" | Customer | FEAT-GSO-001, 006, 008 | [use-cases.md](../06-modules/15-global-seat-optimization/use-cases.md) |
| UC-GSO-002 | Tạo và cấu hình batch | Organizer | FEAT-GSO-001, 004, 005, 007, 009, 011, 016, 018 | [use-cases.md](../06-modules/15-global-seat-optimization/use-cases.md) |
| UC-GSO-003 | Mở và đóng batch | Organizer, Operator (đóng sớm), System (timer) | FEAT-GSO-001, 012, 018 | [use-cases.md](../06-modules/15-global-seat-optimization/use-cases.md) |
| UC-GSO-004 | Chạy tối ưu batch | System worker | FEAT-GSO-002..010, 012, 016 | [use-cases.md](../06-modules/15-global-seat-optimization/use-cases.md) |
| UC-GSO-005 | Timeout và fallback | System worker, Operator | FEAT-GSO-011 | [use-cases.md](../06-modules/15-global-seat-optimization/use-cases.md) |
| UC-GSO-006 | Duyệt và commit kết quả | Organizer (MANUAL_APPROVAL), System (AUTO), MOD-04 | FEAT-GSO-002, 003, 008, 012 | [use-cases.md](../06-modules/15-global-seat-optimization/use-cases.md) |
| UC-GSO-007 | Xem và phản hồi kết quả | Customer | FEAT-GSO-013 | [use-cases.md](../06-modules/15-global-seat-optimization/use-cases.md) |
| UC-GSO-008 | Dry-run so sánh thuật toán | Analyst, Organizer, Operator | FEAT-GSO-003, 004, 010 | [use-cases.md](../06-modules/15-global-seat-optimization/use-cases.md) |
| UC-GSO-009 | Giám sát và hủy batch | Operator | FEAT-GSO-001, 003, 011, 012 | [use-cases.md](../06-modules/15-global-seat-optimization/use-cases.md) |
| UC-GSO-010 | Batch từ kết quả bốc thăm (Phase 4) | System | FEAT-GSO-001, 009 | [use-cases.md](../06-modules/15-global-seat-optimization/use-cases.md) |
| UC-GSO-011 | Cấu hình giới hạn solver nền tảng | Super Admin | FEAT-GSO-011 | [use-cases.md](../06-modules/15-global-seat-optimization/use-cases.md) |
| UC-GSO-012 | Phân tích kho ghế và nhu cầu | Organizer, Operator, Analyst | FEAT-GSO-014, 015 | [use-cases.md](../06-modules/15-global-seat-optimization/use-cases.md) |
| UC-GSO-013 | Quản lý hồ sơ trọng số | Organizer | FEAT-GSO-017 | [use-cases.md](../06-modules/15-global-seat-optimization/use-cases.md) |
| UC-GSO-014 | Chạy thử và áp dụng | Organizer, Operator, Analyst | FEAT-GSO-018 | [use-cases.md](../06-modules/15-global-seat-optimization/use-cases.md) |
| UC-GSO-015 | Đánh giá kết quả batch | Operator, Organizer, Analyst | FEAT-GSO-019 | [use-cases.md](../06-modules/15-global-seat-optimization/use-cases.md) |

### MOD-16 FAE — Fair Access Engine

| UC | Tên | Actor chính | FEAT liên quan | Định nghĩa |
|---|---|---|---|---|
| UC-FAE-001 | Cấu hình chính sách phân phối | Organizer | FEAT-FAE-001, 003..008 | [use-cases.md](../06-modules/16-fair-access-engine/use-cases.md) |
| UC-FAE-002 | Kích hoạt / hủy kích hoạt chính sách | Organizer | FEAT-FAE-008 | [use-cases.md](../06-modules/16-fair-access-engine/use-cases.md) |
| UC-FAE-003 | Đăng ký tham gia lottery | Customer | FEAT-FAE-002, 003 | [use-cases.md](../06-modules/16-fair-access-engine/use-cases.md) |
| UC-FAE-004 | Đóng đăng ký và thực thi bốc thăm | Organizer, System | FEAT-FAE-002, 003 | [use-cases.md](../06-modules/16-fair-access-engine/use-cases.md) |
| UC-FAE-005 | Công bố và kiểm chứng kết quả | Organizer, Customer, Guest | FEAT-FAE-002, 011 | [use-cases.md](../06-modules/16-fair-access-engine/use-cases.md) |
| UC-FAE-006 | Xếp thứ tự admission cho WRM | System (WRM) | FEAT-FAE-001, 004, 005, 007 | [use-cases.md](../06-modules/16-fair-access-engine/use-cases.md) |
| UC-FAE-007 | Giữ/giải phóng quota | System (BKG) | FEAT-FAE-006 | [use-cases.md](../06-modules/16-fair-access-engine/use-cases.md) |
| UC-FAE-008 | Tạm dừng khẩn cấp và tiếp tục | Operator | FEAT-FAE-008 | [use-cases.md](../06-modules/16-fair-access-engine/use-cases.md) |
| UC-FAE-009 | Mô phỏng chính sách | Analyst, Organizer | FEAT-FAE-009 | [use-cases.md](../06-modules/16-fair-access-engine/use-cases.md) |
| UC-FAE-010 | Đánh giá tính công bằng | Analyst, Organizer | FEAT-FAE-010 | [use-cases.md](../06-modules/16-fair-access-engine/use-cases.md) |
| UC-FAE-011 | Kiểm toán audit trail | Admin, Operator | FEAT-FAE-002, 011 | [use-cases.md](../06-modules/16-fair-access-engine/use-cases.md) |
| UC-FAE-012 | Loại entry bot/trùng | Operator | FEAT-FAE-002, 011 | [use-cases.md](../06-modules/16-fair-access-engine/use-cases.md) |
| UC-FAE-013 | Kiểm tra giới hạn mua khi giữ ghế | System (MOD-04, MOD-05) | FEAT-FAE-012, 013, 017, 019 | [use-cases.md](../06-modules/16-fair-access-engine/use-cases.md) |
| UC-FAE-014 | Cấu hình giới hạn mua và giữ ghế | Organizer | FEAT-FAE-012, 013 | [use-cases.md](../06-modules/16-fair-access-engine/use-cases.md) |
| UC-FAE-015 | Quản lý quyền mua thành viên/nhóm khách | Organizer | FEAT-FAE-006, 014 | [use-cases.md](../06-modules/16-fair-access-engine/use-cases.md) |
| UC-FAE-016 | Phát hiện lạm dụng và chấm điểm rủi ro | System | FEAT-FAE-015, 016 | [use-cases.md](../06-modules/16-fair-access-engine/use-cases.md) |
| UC-FAE-017 | Xử lý hồ sơ rủi ro | Operator | FEAT-FAE-016, 017 | [use-cases.md](../06-modules/16-fair-access-engine/use-cases.md) |
| UC-FAE-018 | Hoàn tất xác minh bổ sung | Customer | FEAT-FAE-017 | [use-cases.md](../06-modules/16-fair-access-engine/use-cases.md) |
| UC-FAE-019 | Gửi và theo dõi khiếu nại | Customer | FEAT-FAE-018 | [use-cases.md](../06-modules/16-fair-access-engine/use-cases.md) |
| UC-FAE-020 | Xét khiếu nại và xem xét lại | Operator, Admin | FEAT-FAE-010, 018 | [use-cases.md](../06-modules/16-fair-access-engine/use-cases.md) |
| UC-FAE-021 | Kiểm tra vị trí trùng và tái sử dụng quyền truy cập | System (MOD-05, MOD-04) | FEAT-FAE-019; FEAT-WRM-008 | [use-cases.md](../06-modules/16-fair-access-engine/use-cases.md) |
| UC-FAE-022 | So sánh hiệu quả chính sách | Analyst, Organizer, Operator | FEAT-FAE-010, 020 | [use-cases.md](../06-modules/16-fair-access-engine/use-cases.md) |
| UC-FAE-023 | Xem quy tắc công khai và tham gia pre-queue | Guest, Customer | FEAT-FAE-004, 008 | [use-cases.md](../06-modules/16-fair-access-engine/use-cases.md) |
| UC-FAE-024 | Quản lý bộ luật rủi ro | Admin, Super Admin | FEAT-FAE-010, 015, 016 | [use-cases.md](../06-modules/16-fair-access-engine/use-cases.md) |

### MOD-17 FRG — Predictive Seat Fragmentation

| UC | Tên | Actor chính | FEAT liên quan | Định nghĩa |
|---|---|---|---|---|
| UC-FRG-001 | Chạy phân tích phân mảnh (tạo snapshot) | Organizer, Operator (on-demand) | FEAT-FRG-001 | [use-cases.md](../06-modules/17-predictive-seat-fragmentation/use-cases.md) |
| UC-FRG-002 | Xem ghế lẻ và cụm ghế trống | Organizer, Analyst, Operator, Venue Manager (theo venue), Admin/Super… | FEAT-FRG-001, 002, 009 | [use-cases.md](../06-modules/17-predictive-seat-fragmentation/use-cases.md) |
| UC-FRG-003 | Phân tích quy mô nhóm khách hàng | Analyst, Organizer | FEAT-FRG-003 | [use-cases.md](../06-modules/17-predictive-seat-fragmentation/use-cases.md) |
| UC-FRG-004 | Xem dự báo khả năng bán và doanh thu bị mất | Organizer, Analyst, Accountant (chỉ tổng tiền) | FEAT-FRG-004, 005 | [use-cases.md](../06-modules/17-predictive-seat-fragmentation/use-cases.md) |
| UC-FRG-005 | Đánh giá tác động phân mảnh của một lượt đặt | MOD-06 SSA, MOD-15 GSO (system, in-process) | FEAT-FRG-006 | [use-cases.md](../06-modules/17-predictive-seat-fragmentation/use-cases.md) |
| UC-FRG-006 | Xem heatmap rủi ro trên sơ đồ ghế | Operator, Organizer, Venue Manager, Analyst | FEAT-FRG-007 | [use-cases.md](../06-modules/17-predictive-seat-fragmentation/use-cases.md) |
| UC-FRG-007 | Xử lý đề xuất tối ưu | Organizer | FEAT-FRG-008 | [use-cases.md](../06-modules/17-predictive-seat-fragmentation/use-cases.md) |
| UC-FRG-008 | Cấu hình chính sách phân mảnh | Organizer (cấp event), Super Admin (cấp platform) | FEAT-FRG-001, 002, 007, 008 | [use-cases.md](../06-modules/17-predictive-seat-fragmentation/use-cases.md) |
| UC-FRG-009 | So sánh phương án đặt ghế và đề xuất vị trí thay thế | MOD-06 SSA, MOD-18 REC, MOD-15 GSO (system, in-process) | FEAT-FRG-006, 011 | [use-cases.md](../06-modules/17-predictive-seat-fragmentation/use-cases.md) |
| UC-FRG-010 | Xử lý cảnh báo khu vực phân mảnh cao | Operator, Organizer (xác nhận) | FEAT-FRG-010 | [use-cases.md](../06-modules/17-predictive-seat-fragmentation/use-cases.md) |
| UC-FRG-011 | So sánh hiệu quả trước và sau tối ưu | Analyst, Organizer, Operator | FEAT-FRG-012 | [use-cases.md](../06-modules/17-predictive-seat-fragmentation/use-cases.md) |
| UC-FRG-012 | Xem phân mảnh theo khu vực, năng lực phục vụ nhóm và nhu cầu theo nhóm | Organizer, Operator, Analyst | FEAT-FRG-001..003, 009 | [use-cases.md](../06-modules/17-predictive-seat-fragmentation/use-cases.md) |

### MOD-18 REC — Explainable Seat Recommendation

| UC | Tên | Actor chính | FEAT liên quan | Định nghĩa |
|---|---|---|---|---|
| UC-REC-001 | Thiết lập hồ sơ sở thích | Customer | FEAT-REC-001 | [use-cases.md](../06-modules/18-explainable-recommendation/use-cases.md) |
| UC-REC-002 | Điều chỉnh trọng số cá nhân | Customer | FEAT-REC-002 | [use-cases.md](../06-modules/18-explainable-recommendation/use-cases.md) |
| UC-REC-003 | Quản lý và kích hoạt preset trọng số | Analyst (tạo), Organizer / Super Admin (duyệt) | FEAT-REC-002 | [use-cases.md](../06-modules/18-explainable-recommendation/use-cases.md) |
| UC-REC-004 | Nhận Top-K gợi ý | Customer | FEAT-REC-001, 003, 004 | [use-cases.md](../06-modules/18-explainable-recommendation/use-cases.md) |
| UC-REC-005 | Xem phân rã điểm và giải thích | Customer | FEAT-REC-005, 006 | [use-cases.md](../06-modules/18-explainable-recommendation/use-cases.md) |
| UC-REC-006 | So sánh phương án | Customer | FEAT-REC-007 | [use-cases.md](../06-modules/18-explainable-recommendation/use-cases.md) |
| UC-REC-007 | Chọn phương án và giữ ghế | Customer | FEAT-REC-004, 008 | [use-cases.md](../06-modules/18-explainable-recommendation/use-cases.md) |
| UC-REC-008 | Cập nhật đề xuất theo thời gian thực | System (BKG → REC → Realtime) | FEAT-REC-008 | [use-cases.md](../06-modules/18-explainable-recommendation/use-cases.md) |
| UC-REC-009 | Phân tích hiệu quả và đánh giá offline | Analyst | FEAT-REC-005 | [use-cases.md](../06-modules/18-explainable-recommendation/use-cases.md) |
| UC-REC-010 | Tắt/bật REC khẩn cấp | Operator, Super Admin | FEAT-REC-004 | [use-cases.md](../06-modules/18-explainable-recommendation/use-cases.md) |
| UC-REC-011 | Xem lý do không có phương án | Customer, Guest | FEAT-REC-009 | [use-cases.md](../06-modules/18-explainable-recommendation/use-cases.md) |
| UC-REC-012 | Điều chỉnh ưu tiên và tính lại | Customer | FEAT-REC-002, 010 | [use-cases.md](../06-modules/18-explainable-recommendation/use-cases.md) |
| UC-REC-013 | Thử kịch bản What-if | Customer, Guest | FEAT-REC-011 | [use-cases.md](../06-modules/18-explainable-recommendation/use-cases.md) |
| UC-REC-014 | Tra cứu nhật ký giải thích | Analyst | FEAT-REC-005 | [use-cases.md](../06-modules/18-explainable-recommendation/use-cases.md) |

### MOD-19 TWN — Event Digital Twin

| UC | Tên | Actor chính | FEAT liên quan | Định nghĩa |
|---|---|---|---|---|
| UC-TWN-001 | Tạo và cấu hình kịch bản | Organizer, Analyst, Operator, Venue Manager (TWN-C1) | FEAT-TWN-001, 002, 004, 006..008, 015..017 | [use-cases.md](../06-modules/19-event-digital-twin/use-cases.md) |
| UC-TWN-002 | Chạy mô phỏng bán vé | Organizer, Analyst, Operator | FEAT-TWN-003..005, 011 | [use-cases.md](../06-modules/19-event-digital-twin/use-cases.md) |
| UC-TWN-003 | Điều khiển run | Người khởi chạy, Operator | FEAT-TWN-009, 010 | [use-cases.md](../06-modules/19-event-digital-twin/use-cases.md) |
| UC-TWN-004 | Mô phỏng sự cố và hoàn tiền | Operator, Analyst, Organizer (giới hạn) | FEAT-TWN-001, 007 | [use-cases.md](../06-modules/19-event-digital-twin/use-cases.md) |
| UC-TWN-005 | Dry-run phương án phục hồi | Operator, MOD-12 (hệ thống) | FEAT-TWN-007 | [use-cases.md](../06-modules/19-event-digital-twin/use-cases.md) |
| UC-TWN-006 | So sánh kịch bản | Organizer, Analyst, Operator | FEAT-TWN-012 | [use-cases.md](../06-modules/19-event-digital-twin/use-cases.md) |
| UC-TWN-007 | What-if Analysis | Analyst, Organizer | FEAT-TWN-013, 017 | [use-cases.md](../06-modules/19-event-digital-twin/use-cases.md) |
| UC-TWN-008 | Tái lập run và xuất báo cáo | Mọi actor TWN, Accountant (doanh thu) | FEAT-TWN-011, 014 | [use-cases.md](../06-modules/19-event-digital-twin/use-cases.md) |
| UC-TWN-009 | Phân tích quyết định và đề xuất cấu hình | Organizer, Analyst, Operator; Accountant (chỉ xem chi phí – lợi ích) | FEAT-TWN-018..021 | [use-cases.md](../06-modules/19-event-digital-twin/use-cases.md) |
| UC-TWN-010 | Chuyển cấu hình sang sự kiện thật | Organizer, Operator (chỉ `QUEUE_POLICY`); người duyệt (MOD-01)… | FEAT-TWN-022 | [use-cases.md](../06-modules/19-event-digital-twin/use-cases.md) |

### MOD-20 TTM — Transaction Time Machine

| UC | Tên | Actor chính | FEAT liên quan | Định nghĩa |
|---|---|---|---|---|
| UC-TTM-001 | Tra cứu giao dịch & xem timeline | Operator (primary), Accountant, Admin, Super Admin | FEAT-TTM-001, 002, 013 | [use-cases.md](../06-modules/20-transaction-time-machine/use-cases.md) |
| UC-TTM-002 | Tạo snapshot & tái dựng trạng thái | Operator, Accountant (tài chính), Admin, Super Admin | FEAT-TTM-003, 004 | [use-cases.md](../06-modules/20-transaction-time-machine/use-cases.md) |
| UC-TTM-003 | So sánh trạng thái | Operator, Accountant, Admin, Super Admin | FEAT-TTM-005 | [use-cases.md](../06-modules/20-transaction-time-machine/use-cases.md) |
| UC-TTM-004 | Replay sự kiện trong sandbox | Operator, Super Admin, Accountant (tài chính) | FEAT-TTM-006 | [use-cases.md](../06-modules/20-transaction-time-machine/use-cases.md) |
| UC-TTM-005 | Phân tích nguyên nhân gốc với trace | Operator, Super Admin | FEAT-TTM-007, 008 | [use-cases.md](../06-modules/20-transaction-time-machine/use-cases.md) |
| UC-TTM-006 | Mô phỏng phương án thay thế | Operator, Super Admin, Analyst (phiên ẩn danh) | FEAT-TTM-009 | [use-cases.md](../06-modules/20-transaction-time-machine/use-cases.md) |
| UC-TTM-007 | Đề xuất giao dịch bù trừ | Operator | FEAT-TTM-010 | [use-cases.md](../06-modules/20-transaction-time-machine/use-cases.md) |
| UC-TTM-008 | Phê duyệt giao dịch bù trừ | Accountant (tài chính), Admin (phi tài chính), Super Admin (duyệt thứ… | FEAT-TTM-010 | [use-cases.md](../06-modules/20-transaction-time-machine/use-cases.md) |
| UC-TTM-009 | Thực thi giao dịch bù trừ | Operator | FEAT-TTM-010 | [use-cases.md](../06-modules/20-transaction-time-machine/use-cases.md) |
| UC-TTM-010 | Lịch sử phục hồi & audit trail | Admin, Super Admin, Operator, Accountant | FEAT-TTM-011, 012 | [use-cases.md](../06-modules/20-transaction-time-machine/use-cases.md) |
| UC-TTM-011 | Điều tra khiếu nại giao dịch & xuất báo cáo (WF29, WF15) | Operator (primary), Accountant (khiếu nại tài chính), Super Admin | FEAT-TTM-007, 017..019 | [use-cases.md](../06-modules/20-transaction-time-machine/use-cases.md) |
| UC-TTM-012 | Xem ngữ cảnh tại thời điểm sự cố | Operator, Admin, Super Admin | FEAT-TTM-014 | [use-cases.md](../06-modules/20-transaction-time-machine/use-cases.md) |
| UC-TTM-013 | Đối chiếu dữ liệu xuyên module (WF25) | Accountant (primary, Finance Portal), Operator, Super Admin | FEAT-TTM-015 | [use-cases.md](../06-modules/20-transaction-time-machine/use-cases.md) |
| UC-TTM-014 | Mô phỏng lại giao dịch trong môi trường cô lập | Operator, Super Admin | FEAT-TTM-016 | [use-cases.md](../06-modules/20-transaction-time-machine/use-cases.md) |

## 3. Liên kết

[Functional Requirements](functional-requirements.md) · [User Story Catalog](user-story-catalog.md) · [Requirements Traceability](requirements-traceability.md) · [Workflows WF01–WF30](../07-workflows/README.md) · [Luồng tổng thể](../07-workflows/overall-flows.md)

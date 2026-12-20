# User Story Catalog — V-TICKET 2.0

> Chỉ mục **toàn bộ** `US-<CODE>-NNN` của 20 module (đánh số module theo đặc tả v2). Câu chuyện đầy đủ (As a / I want / So that), diễn giải, epic, dependencies, AC Given/When/Then và DoD nằm trong `user-stories.md` của module sở hữu — file này **không** định nghĩa lại.
> Trạng thái triển khai của mọi mục: **⬜ Not Started (Planned)** — chưa có source code, chưa có test nào được thực thi.
> Sinh bằng script từ `06-modules/*/user-stories.md` (20/12/2026). *Tiêu đề ngắn* lấy từ heading/cột tóm tắt hoặc vế "I want"/"Diễn giải"; *Actor* là vế "As a"; *Phase* giữ nguyên giá trị trong module. US bị thay thế theo [ADR-014](../18-decisions/ADR-014-spec-v2-alignment.md) vẫn được liệt kê, gắn nhãn **Deprecated (ADR-014)**.

## 1. Thống kê theo module

| Nhóm | Module | Số US | Hiệu lực | Deprecated | Phase 1 | Phase 2 | Phase 3 | Phase 4 | Phase 5 | Dải mã | user-stories.md |
|---|---|---|---|---|---|---|---|---|---|---|---|
| A | MOD-01 ACC — Account & Identity Management | 43 | 43 | 0 | 43 | 0 | 0 | 0 | 0 | US-ACC-001..043 | [user-stories.md](../06-modules/01-account-identity/user-stories.md) |
| A | MOD-02 EVT — Event Management | 47 | 47 | 0 | 47 | 0 | 0 | 0 | 0 | US-EVT-001..047 | [user-stories.md](../06-modules/02-event-management/user-stories.md) |
| A | MOD-03 MAP — Seat Map Engine | 49 | 49 | 0 | 41 | 7 | 1 | 0 | 0 | US-MAP-001..049 | [user-stories.md](../06-modules/03-seat-map-engine/user-stories.md) |
| B | MOD-04 BKG — Real-time Booking Engine | 39 | 39 | 0 | 0 | 39 | 0 | 0 | 0 | US-BKG-001..039 | [user-stories.md](../06-modules/04-booking-engine/user-stories.md) |
| B | MOD-05 WRM — Virtual Waiting Room | 28 | 28 | 0 | 0 | 28 | 0 | 0 | 0 | US-WRM-001..028 | [user-stories.md](../06-modules/05-virtual-waiting-room/user-stories.md) |
| B | MOD-06 SSA — Smart Seat Allocation | 27 | 26 | 1 | 0 | 0 | 26 | 0 | 0 | US-SSA-001..027 | [user-stories.md](../06-modules/06-smart-seat-allocation/user-stories.md) |
| C | MOD-07 PRC — Dynamic Pricing Engine | 34 | 32 | 2 | 0 | 0 | 0 | 32 | 0 | US-PRC-001..034 | [user-stories.md](../06-modules/07-dynamic-pricing/user-stories.md) |
| C | MOD-08 PAY — Wallet & Payment | 34 | 34 | 0 | 0 | 34 | 0 | 0 | 0 | US-PAY-001..034 | [user-stories.md](../06-modules/08-wallet-payment/user-stories.md) |
| D | MOD-09 TKT — Ticket Issuance & Check-in | 32 | 32 | 0 | 0 | 32 | 0 | 0 | 0 | US-TKT-001..032 | [user-stories.md](../06-modules/09-ticket-checkin/user-stories.md) |
| D | MOD-10 RSL — Ticket Resale Marketplace | 25 | 25 | 0 | 0 | 0 | 0 | 25 | 0 | US-RSL-001..025 | [user-stories.md](../06-modules/10-resale-marketplace/user-stories.md) |
| E | MOD-11 AIM — AI & Machine Learning | 36 | 36 | 0 | 0 | 0 | 0 | 0 | 36 | US-AIM-001..036 | [user-stories.md](../06-modules/11-ai-machine-learning/user-stories.md) |
| E | MOD-12 RCV — Adaptive Recovery Engine | 37 | 37 | 0 | 0 | 0 | 0 | 37 | 0 | US-RCV-001..037 | [user-stories.md](../06-modules/12-adaptive-recovery/user-stories.md) |
| F | MOD-13 LAB — Simulation & Performance Laboratory | 21 | 21 | 0 | 0 | 0 | 0 | 0 | 21 | US-LAB-001..021 | [user-stories.md](../06-modules/13-performance-laboratory/user-stories.md) |
| F | MOD-14 OPS — Infrastructure & DevOps | 29 | 29 | 0 | 15 | 9 | 0 | 0 | 5 | US-OPS-001..029 | [user-stories.md](../06-modules/14-infrastructure-devops/user-stories.md) |
| G | MOD-15 GSO — Global Seat Optimization | 28 | 28 | 0 | 0 | 0 | 28 | 0 | 0 | US-GSO-001..028 | [user-stories.md](../06-modules/15-global-seat-optimization/user-stories.md) |
| G | MOD-16 FAE — Fair Access Engine | 28 | 28 | 0 | 0 | 0 | 0 | 28 | 0 | US-FAE-001..028 | [user-stories.md](../06-modules/16-fair-access-engine/user-stories.md) |
| G | MOD-17 FRG — Predictive Seat Fragmentation | 17 | 17 | 0 | 0 | 0 | 17 | 0 | 0 | US-FRG-001..017 | [user-stories.md](../06-modules/17-predictive-seat-fragmentation/user-stories.md) |
| G | MOD-18 REC — Explainable Seat Recommendation | 23 | 23 | 0 | 0 | 0 | 22 | 0 | 1 | US-REC-001..023 | [user-stories.md](../06-modules/18-explainable-recommendation/user-stories.md) |
| G | MOD-19 TWN — Event Digital Twin | 26 | 26 | 0 | 0 | 0 | 0 | 0 | 26 | US-TWN-001..026 | [user-stories.md](../06-modules/19-event-digital-twin/user-stories.md) |
| G | MOD-20 TTM — Transaction Time Machine | 25 | 25 | 0 | 0 | 0 | 0 | 0 | 25 | US-TTM-001..025 | [user-stories.md](../06-modules/20-transaction-time-machine/user-stories.md) |
| | **Tổng** | **628** | **625** | **3** | **146** | **149** | **94** | **122** | **114** | | |

Phân loại theo phase đầu tiên ghi ở cột Priority/Phase của US; mọi US hiệu lực đều ghi phase.

## 2. Danh mục user story

### MOD-01 ACC — Account & Identity Management

| US | Tiêu đề ngắn | Actor | Phase | FEAT | Định nghĩa |
|---|---|---|---|---|---|
| US-ACC-001 | Đăng ký tài khoản | Guest | Phase 1 | FEAT-ACC-001 | [user-stories.md](../06-modules/01-account-identity/user-stories.md) |
| US-ACC-002 | Đăng nhập | Registered user | Phase 1 | FEAT-ACC-002 | [user-stories.md](../06-modules/01-account-identity/user-stories.md) |
| US-ACC-003 | Đăng xuất | Staff member using a shared gate device | Phase 1 | FEAT-ACC-003 | [user-stories.md](../06-modules/01-account-identity/user-stories.md) |
| US-ACC-004 | Xác thực email | New user | Phase 1 | FEAT-ACC-004 | [user-stories.md](../06-modules/01-account-identity/user-stories.md) |
| US-ACC-005 | Quên mật khẩu | Guest who forgot my password | Phase 1 | FEAT-ACC-005 | [user-stories.md](../06-modules/01-account-identity/user-stories.md) |
| US-ACC-006 | Đặt lại/đổi mật khẩu | User | Phase 1 | FEAT-ACC-006 | [user-stories.md](../06-modules/01-account-identity/user-stories.md) |
| US-ACC-007 | Phiên không bị ngắt khi thanh toán | Customer in checkout | Phase 1 | FEAT-ACC-007 | [user-stories.md](../06-modules/01-account-identity/user-stories.md) |
| US-ACC-008 | Bật 2FA | Admin | Phase 1 | FEAT-ACC-008 | [user-stories.md](../06-modules/01-account-identity/user-stories.md) |
| US-ACC-009 | Thu hồi phiên lạ | Customer | Phase 1 | FEAT-ACC-009 | [user-stories.md](../06-modules/01-account-identity/user-stories.md) |
| US-ACC-010 | Quản lý thiết bị | Customer | Phase 1 | FEAT-ACC-010 | [user-stories.md](../06-modules/01-account-identity/user-stories.md) |
| US-ACC-011 | Cập nhật hồ sơ | Customer using a wheelchair | Phase 1 | FEAT-ACC-011 | [user-stories.md](../06-modules/01-account-identity/user-stories.md) |
| US-ACC-012 | Đăng ký tổ chức | Concert promoter | Phase 1 | FEAT-ACC-012 | [user-stories.md](../06-modules/01-account-identity/user-stories.md) |
| US-ACC-013 | Mời thành viên | Organizer | Phase 1 | FEAT-ACC-013 | [user-stories.md](../06-modules/01-account-identity/user-stories.md) |
| US-ACC-014 | Phân công Staff theo suất diễn | Organizer | Phase 1 | FEAT-ACC-014 | [user-stories.md](../06-modules/01-account-identity/user-stories.md) |
| US-ACC-015 | Khóa tài khoản gian lận | Admin | Phase 1 | FEAT-ACC-015 | [user-stories.md](../06-modules/01-account-identity/user-stories.md) |
| US-ACC-016 | Xem lịch sử hoạt động | Customer | Phase 1 | FEAT-ACC-016 | [user-stories.md](../06-modules/01-account-identity/user-stories.md) |
| US-ACC-017 | Admin duyệt tổ chức | Admin | Phase 1 | FEAT-ACC-012 | [user-stories.md](../06-modules/01-account-identity/user-stories.md) |
| US-ACC-018 | Super Admin phê duyệt role đặc quyền | Super admin | Phase 1 | FEAT-ACC-014 | [user-stories.md](../06-modules/01-account-identity/user-stories.md) |
| US-ACC-019 | Admin tra cứu hoạt động để hỗ trợ | Admin handling a support case | Phase 1 | FEAT-ACC-016 | [user-stories.md](../06-modules/01-account-identity/user-stories.md) |
| US-ACC-020 | Đăng nhập bằng số điện thoại | Customer who rarely uses email | Phase 1 | FEAT-ACC-002, 018 | [user-stories.md](../06-modules/01-account-identity/user-stories.md) |
| US-ACC-021 | Đăng nhập bằng Google | Customer | Phase 1 | FEAT-ACC-017 | [user-stories.md](../06-modules/01-account-identity/user-stories.md) |
| US-ACC-022 | Xác minh số điện thoại bằng OTP | Customer | Phase 1 | FEAT-ACC-018 | [user-stories.md](../06-modules/01-account-identity/user-stories.md) |
| US-ACC-023 | Đăng xuất khỏi tất cả thiết bị | Customer who lost a phone | Phase 1 | FEAT-ACC-003 | [user-stories.md](../06-modules/01-account-identity/user-stories.md) |
| US-ACC-024 | Ảnh đại diện và thông tin liên hệ | Customer | Phase 1 | FEAT-ACC-011 | [user-stories.md](../06-modules/01-account-identity/user-stories.md) |
| US-ACC-025 | Sở thích chỗ ngồi và nhu cầu tiếp cận | Customer | Phase 1 | FEAT-ACC-019 | [user-stories.md](../06-modules/01-account-identity/user-stories.md) |
| US-ACC-026 | Tùy chọn thông báo | Customer | Phase 1 | FEAT-ACC-020 | [user-stories.md](../06-modules/01-account-identity/user-stories.md) |
| US-ACC-027 | Yêu cầu xóa tài khoản | Customer | Phase 1 | FEAT-ACC-021 | [user-stories.md](../06-modules/01-account-identity/user-stories.md) |
| US-ACC-028 | Tự khóa tài khoản khi nghi bị lộ | Customer | Phase 1 | FEAT-ACC-021 | [user-stories.md](../06-modules/01-account-identity/user-stories.md) |
| US-ACC-029 | Xem lịch sử đăng nhập | User | Phase 1 | FEAT-ACC-022 | [user-stories.md](../06-modules/01-account-identity/user-stories.md) |
| US-ACC-030 | Nhận cảnh báo đăng nhập bất thường | User | Phase 1 | FEAT-ACC-023 | [user-stories.md](../06-modules/01-account-identity/user-stories.md) |
| US-ACC-031 | Giới hạn phiên đồng thời cho role đặc quyền | Super admin | Phase 1 | FEAT-ACC-009 | [user-stories.md](../06-modules/01-account-identity/user-stories.md) |
| US-ACC-032 | Chuyển quyền quản lý tổ chức | Organization owner | Phase 1 | FEAT-ACC-024 | [user-stories.md](../06-modules/01-account-identity/user-stories.md) |
| US-ACC-033 | Tạm ngưng thành viên tổ chức | Organizer | Phase 1 | FEAT-ACC-013 | [user-stories.md](../06-modules/01-account-identity/user-stories.md) |
| US-ACC-034 | Phân quyền Staff theo cổng/tài nguyên | Organizer | Phase 1 | FEAT-ACC-014 | [user-stories.md](../06-modules/01-account-identity/user-stories.md) |
| US-ACC-035 | Quản lý danh mục role và permission | Super admin | Phase 1 | FEAT-ACC-025 | [user-stories.md](../06-modules/01-account-identity/user-stories.md) |
| US-ACC-036 | Xem lịch sử thay đổi quyền | Organizer or auditor | Phase 1 | FEAT-ACC-026 | [user-stories.md](../06-modules/01-account-identity/user-stories.md) |
| US-ACC-037 | Xử lý tài khoản vi phạm | Admin | Phase 1 | FEAT-ACC-027 | [user-stories.md](../06-modules/01-account-identity/user-stories.md) |
| US-ACC-038 | Admin tìm kiếm, lọc tài khoản | Admin | Phase 1 | FEAT-ACC-015 | [user-stories.md](../06-modules/01-account-identity/user-stories.md) |
| US-ACC-039 | Module nghiệp vụ gửi yêu cầu phê duyệt | Business module (event, pricing, refund… | Phase 1 | FEAT-ACC-028 | [user-stories.md](../06-modules/01-account-identity/user-stories.md) |
| US-ACC-040 | Người duyệt xử lý yêu cầu 1–2 cấp | — | Phase 1 | FEAT-ACC-029 | [user-stories.md](../06-modules/01-account-identity/user-stories.md) |
| US-ACC-041 | Xem lịch sử và lý do quyết định phê duyệt | Requester | Phase 1 | FEAT-ACC-029 | [user-stories.md](../06-modules/01-account-identity/user-stories.md) |
| US-ACC-042 | Xác minh tổ chức qua engine phê duyệt | Admin | Phase 1 | FEAT-ACC-012 | [user-stories.md](../06-modules/01-account-identity/user-stories.md) |
| US-ACC-043 | Admin xem nhật ký hoạt động người dùng | Admin handling a support case | Phase 1 | FEAT-ACC-016 | [user-stories.md](../06-modules/01-account-identity/user-stories.md) |

### MOD-02 EVT — Event Management

| US | Tiêu đề ngắn | Actor | Phase | FEAT | Định nghĩa |
|---|---|---|---|---|---|
| US-EVT-001 | Tạo sự kiện nháp | Organizer | Phase 1 | FEAT-EVT-001 | [user-stories.md](../06-modules/02-event-management/user-stories.md) |
| US-EVT-002 | Sửa sự kiện an toàn khi đã bán | Organizer | Phase 1 | FEAT-EVT-002 | [user-stories.md](../06-modules/02-event-management/user-stories.md) |
| US-EVT-003 | Sao chép sự kiện cho tour | Organizer running a 5-city tour | Phase 1 | FEAT-EVT-003 | [user-stories.md](../06-modules/02-event-management/user-stories.md) |
| US-EVT-004 | Quản lý địa điểm | Venue manager | Phase 1 | FEAT-EVT-004 | [user-stories.md](../06-modules/02-event-management/user-stories.md) |
| US-EVT-005 | Thêm suất diễn | Organizer | Phase 1 | FEAT-EVT-005 | [user-stories.md](../06-modules/02-event-management/user-stories.md) |
| US-EVT-006 | Định nghĩa hạng vé trên sơ đồ | Organizer | Phase 1 | FEAT-EVT-006 | [user-stories.md](../06-modules/02-event-management/user-stories.md) |
| US-EVT-007 | Giữ lại ghế kỹ thuật | Organizer | Phase 1 | FEAT-EVT-007 | [user-stories.md](../06-modules/02-event-management/user-stories.md) |
| US-EVT-008 | Đặt luật bán vé | Organizer | Phase 1 | FEAT-EVT-008 | [user-stories.md](../06-modules/02-event-management/user-stories.md) |
| US-EVT-009 | Công bố chính sách hoàn tiền | Organizer | Phase 1 | FEAT-EVT-009 | [user-stories.md](../06-modules/02-event-management/user-stories.md) |
| US-EVT-010 | Lên lịch đợt mở bán | Organizer | Phase 1 | FEAT-EVT-010 | [user-stories.md](../06-modules/02-event-management/user-stories.md) |
| US-EVT-011 | Admin duyệt sự kiện | Admin | Phase 1 | FEAT-EVT-011 | [user-stories.md](../06-modules/02-event-management/user-stories.md) |
| US-EVT-012 | Công khai sự kiện | Organizer | Phase 1 | FEAT-EVT-012 | [user-stories.md](../06-modules/02-event-management/user-stories.md) |
| US-EVT-013 | Hoãn sự kiện | Organizer | Phase 1 | FEAT-EVT-013 | [user-stories.md](../06-modules/02-event-management/user-stories.md) |
| US-EVT-014 | Hủy sự kiện | Organizer | Phase 1 | FEAT-EVT-014 | [user-stories.md](../06-modules/02-event-management/user-stories.md) |
| US-EVT-015 | Kết thúc tự động | Organizer | Phase 1 | FEAT-EVT-015 | [user-stories.md](../06-modules/02-event-management/user-stories.md) |
| US-EVT-016 | Báo cáo bán vé | Organizer | Phase 1 | FEAT-EVT-016 | [user-stories.md](../06-modules/02-event-management/user-stories.md) |
| US-EVT-017 | Admin phê duyệt hủy | Admin | Phase 1 | FEAT-EVT-014 | [user-stories.md](../06-modules/02-event-management/user-stories.md) |
| US-EVT-018 | Operator tạm dừng khẩn cấp | Operator | Phase 1 | FEAT-EVT-010 | [user-stories.md](../06-modules/02-event-management/user-stories.md) |
| US-EVT-019 | Khách chọn giữ vé hoặc hoàn tiền khi hoãn | Customer whose concert was postponed | Phase 1 | FEAT-EVT-013 | [user-stories.md](../06-modules/02-event-management/user-stories.md) |
| US-EVT-020 | Khách xem sự kiện công khai | Guest | Phase 1 | FEAT-EVT-012 | [user-stories.md](../06-modules/02-event-management/user-stories.md) |
| US-EVT-021 | Khách khám phá sự kiện từ trang chủ | Guest or customer | Phase 1 | FEAT-EVT-017 | [user-stories.md](../06-modules/02-event-management/user-stories.md) |
| US-EVT-022 | Admin chọn sự kiện nổi bật | Admin | Phase 1 | FEAT-EVT-017 | [user-stories.md](../06-modules/02-event-management/user-stories.md) |
| US-EVT-023 | Khách tìm kiếm, lọc, sắp xếp sự kiện | Customer | Phase 1 | FEAT-EVT-018 | [user-stories.md](../06-modules/02-event-management/user-stories.md) |
| US-EVT-024 | Khách lưu sự kiện yêu thích và theo dõi BTC | Customer | Phase 1 | FEAT-EVT-019 | [user-stories.md](../06-modules/02-event-management/user-stories.md) |
| US-EVT-025 | Khách đăng ký thông báo mở bán | Customer | Phase 1 | FEAT-EVT-020 | [user-stories.md](../06-modules/02-event-management/user-stories.md) |
| US-EVT-026 | Organizer quản lý media và nội dung | Organizer | Phase 1 | FEAT-EVT-021 | [user-stories.md](../06-modules/02-event-management/user-stories.md) |
| US-EVT-027 | Admin quản lý danh mục sự kiện | Admin | Phase 1 | FEAT-EVT-022 | [user-stories.md](../06-modules/02-event-management/user-stories.md) |
| US-EVT-028 | Organizer khai báo nghệ sĩ và nhà tài trợ | Organizer | Phase 1 | FEAT-EVT-023 | [user-stories.md](../06-modules/02-event-management/user-stories.md) |
| US-EVT-029 | Organizer công bố điều khoản và độ tuổi | Organizer | Phase 1 | FEAT-EVT-024 | [user-stories.md](../06-modules/02-event-management/user-stories.md) |
| US-EVT-030 | Quản lý khu vực, cổng, tiện ích của địa điểm | Venue manager | Phase 1 | FEAT-EVT-025 | [user-stories.md](../06-modules/02-event-management/user-stories.md) |
| US-EVT-031 | Quản lý lịch và bảo trì địa điểm | Venue manager | Phase 1 | FEAT-EVT-026 | [user-stories.md](../06-modules/02-event-management/user-stories.md) |
| US-EVT-032 | Organizer xem khách bị ảnh hưởng khi đổi/hủy suất | Organizer | Phase 1 | FEAT-EVT-027 | [user-stories.md](../06-modules/02-event-management/user-stories.md) |
| US-EVT-033 | Khách bị ảnh hưởng nhận lựa chọn rõ ràng | Ticket holder of a changed performance | Phase 1 | FEAT-EVT-027 | [user-stories.md](../06-modules/02-event-management/user-stories.md) |
| US-EVT-034 | Organizer cấu hình loại vé | Organizer | Phase 1 | FEAT-EVT-028 | [user-stories.md](../06-modules/02-event-management/user-stories.md) |
| US-EVT-035 | Organizer phát hành vé mời | Organizer | Phase 1 | FEAT-EVT-029 | [user-stories.md](../06-modules/02-event-management/user-stories.md) |
| US-EVT-036 | Organizer đặt quyền của vé | Organizer | Phase 1 | FEAT-EVT-030 | [user-stories.md](../06-modules/02-event-management/user-stories.md) |
| US-EVT-037 | Organizer cấu hình loại đợt và quota | Organizer | Phase 1 | FEAT-EVT-031 | [user-stories.md](../06-modules/02-event-management/user-stories.md) |
| US-EVT-038 | Organizer tạo chương trình khuyến mãi và mã | Organizer | Phase 1 | FEAT-EVT-032; FEAT-PRC-008 | [user-stories.md](../06-modules/02-event-management/user-stories.md) |
| US-EVT-039 | Organizer chọn loại ưu đãi và đối tượng | Organizer | Phase 1 | FEAT-EVT-033 | [user-stories.md](../06-modules/02-event-management/user-stories.md) |
| US-EVT-040 | Organizer đặt giới hạn, ngân sách, điều kiện kết hợp | Organizer | Phase 1 | FEAT-EVT-034 | [user-stories.md](../06-modules/02-event-management/user-stories.md) |
| US-EVT-041 | Theo dõi hiệu quả khuyến mãi | Organizer or accountant | Phase 1 | FEAT-EVT-035 | [user-stories.md](../06-modules/02-event-management/user-stories.md) |
| US-EVT-042 | Organizer tạo nhiều suất một lần | Organizer of a long run | Phase 1 | FEAT-EVT-005 | [user-stories.md](../06-modules/02-event-management/user-stories.md) |
| US-EVT-043 | Tạm dừng bán toàn sự kiện | Organizer | Phase 1 | FEAT-EVT-010 | [user-stories.md](../06-modules/02-event-management/user-stories.md) |
| US-EVT-044 | Sự kiện đang diễn ra và lưu trữ | Organizer | Phase 1 | FEAT-EVT-015 | [user-stories.md](../06-modules/02-event-management/user-stories.md) |
| US-EVT-045 | Khách chia sẻ sự kiện | Customer | Phase 1 | FEAT-EVT-012 | [user-stories.md](../06-modules/02-event-management/user-stories.md) |
| US-EVT-046 | Organizer giới hạn số vé mỗi người | Organizer | Phase 1 | FEAT-EVT-008 | [user-stories.md](../06-modules/02-event-management/user-stories.md) |
| US-EVT-047 | Organizer đặt giá khác nhau theo suất | Organizer | Phase 1 | FEAT-EVT-006 | [user-stories.md](../06-modules/02-event-management/user-stories.md) |

### MOD-03 MAP — Seat Map Engine

| US | Tiêu đề ngắn | Actor | Phase | FEAT | Định nghĩa |
|---|---|---|---|---|---|
| US-MAP-001 | Vẽ sân khấu làm mốc | Venue Manager | Phase 1 | FEAT-MAP-001 | [user-stories.md](../06-modules/03-seat-map-engine/user-stories.md) |
| US-MAP-002 | Tạo khán đài | Venue Manager | Phase 1 | FEAT-MAP-002 | [user-stories.md](../06-modules/03-seat-map-engine/user-stories.md) |
| US-MAP-003 | Tạo nhiều hàng | Venue Manager | Phase 1 | FEAT-MAP-003 | [user-stories.md](../06-modules/03-seat-map-engine/user-stories.md) |
| US-MAP-004 | Sinh ghế tự động | Venue Manager | Phase 1 | FEAT-MAP-004 | [user-stories.md](../06-modules/03-seat-map-engine/user-stories.md) |
| US-MAP-005 | Choose a numbering scheme (L→R, R→L, odd/even) | Venue Manager | Phase 1 | FEAT-MAP-005 | [user-stories.md](../06-modules/03-seat-map-engine/user-stories.md) |
| US-MAP-006 | Hàng vòng cung | Venue Manager | Phase 1 | FEAT-MAP-006 | [user-stories.md](../06-modules/03-seat-map-engine/user-stories.md) |
| US-MAP-007 | Gán VIP | Organizer | Phase 1 | FEAT-MAP-007 | [user-stories.md](../06-modules/03-seat-map-engine/user-stories.md) |
| US-MAP-008 | Khu đứng | Organizer | Phase 1 | FEAT-MAP-008 | [user-stories.md](../06-modules/03-seat-map-engine/user-stories.md) |
| US-MAP-009 | Lối đi | Venue Manager | Phase 1 | FEAT-MAP-009 | [user-stories.md](../06-modules/03-seat-map-engine/user-stories.md) |
| US-MAP-010 | Vật cản | Venue Manager | Phase 1 | FEAT-MAP-010 | [user-stories.md](../06-modules/03-seat-map-engine/user-stories.md) |
| US-MAP-011 | Chỗ tiếp cận | Venue Manager | Phase 1 | FEAT-MAP-011 | [user-stories.md](../06-modules/03-seat-map-engine/user-stories.md) |
| US-MAP-012 | Kéo thả | Venue Manager | Phase 1 | FEAT-MAP-012 | [user-stories.md](../06-modules/03-seat-map-engine/user-stories.md) |
| US-MAP-013 | Zoom/pan mượt | Customer | Phase 1 | FEAT-MAP-013 | [user-stories.md](../06-modules/03-seat-map-engine/user-stories.md) |
| US-MAP-014 | Xoay/resize | Venue Manager | Phase 1 | FEAT-MAP-014 | [user-stories.md](../06-modules/03-seat-map-engine/user-stories.md) |
| US-MAP-015 | Chọn nhiều | Venue Manager | Phase 1 | FEAT-MAP-015 | [user-stories.md](../06-modules/03-seat-map-engine/user-stories.md) |
| US-MAP-016 | Copy/paste | Venue Manager | Phase 1 | FEAT-MAP-016 | [user-stories.md](../06-modules/03-seat-map-engine/user-stories.md) |
| US-MAP-017 | Undo/redo | Venue Manager | Phase 1 | FEAT-MAP-017 | [user-stories.md](../06-modules/03-seat-map-engine/user-stories.md) |
| US-MAP-018 | Báo va chạm | Venue Manager | Phase 1 | FEAT-MAP-018 | [user-stories.md](../06-modules/03-seat-map-engine/user-stories.md) |
| US-MAP-019 | Lịch sử phiên bản | Organizer | Phase 1 | FEAT-MAP-019 | [user-stories.md](../06-modules/03-seat-map-engine/user-stories.md) |
| US-MAP-020 | Import/export | Venue Manager | Phase 1 | FEAT-MAP-020 | [user-stories.md](../06-modules/03-seat-map-engine/user-stories.md) |
| US-MAP-021 | Preview | Organizer | Phase 1 | FEAT-MAP-021 | [user-stories.md](../06-modules/03-seat-map-engine/user-stories.md) |
| US-MAP-022 | Heatmap | Operator | Phase 2 | FEAT-MAP-022 | [user-stories.md](../06-modules/03-seat-map-engine/user-stories.md) |
| US-MAP-023 | Publish bất biến | Venue Manager | Phase 1 | FEAT-MAP-023 | [user-stories.md](../06-modules/03-seat-map-engine/user-stories.md) |
| US-MAP-024 | Tải sơ đồ công khai | Guest | Phase 1 | FEAT-MAP-024 | [user-stories.md](../06-modules/03-seat-map-engine/user-stories.md) |
| US-MAP-025 | Đánh giá tác động | Organizer | Phase 2 · Phase 4 | FEAT-MAP-025 | [user-stories.md](../06-modules/03-seat-map-engine/user-stories.md) |
| US-MAP-026 | Cấu hình giới hạn | Super Admin | Phase 1 | FEAT-MAP-004, 020 | [user-stories.md](../06-modules/03-seat-map-engine/user-stories.md) |
| US-MAP-027 | Hiển thị ghế tiếp cận | Customer needing accessibility | Phase 1 | FEAT-MAP-011, 024 | [user-stories.md](../06-modules/03-seat-map-engine/user-stories.md) |
| US-MAP-028 | Staff xem sơ đồ | Staff member | Phase 2 | FEAT-MAP-021 | [user-stories.md](../06-modules/03-seat-map-engine/user-stories.md) |
| US-MAP-029 | Tạo sơ đồ trống, đặt kích thước bản vẽ | Venue Manager | Phase 1 | FEAT-MAP-026 | [user-stories.md](../06-modules/03-seat-map-engine/user-stories.md) |
| US-MAP-030 | Từ mẫu / nhân bản | Organizer | Phase 1 | FEAT-MAP-026 | [user-stories.md](../06-modules/03-seat-map-engine/user-stories.md) |
| US-MAP-031 | Khu theo hình dạng | Venue Manager | Phase 1 | FEAT-MAP-027 | [user-stories.md](../06-modules/03-seat-map-engine/user-stories.md) |
| US-MAP-032 | Cổng ra vào | Venue Manager | Phase 1 | FEAT-MAP-028 | [user-stories.md](../06-modules/03-seat-map-engine/user-stories.md) |
| US-MAP-033 | Nhóm, căn chỉnh | Venue Manager | Phase 1 | FEAT-MAP-029 | [user-stories.md](../06-modules/03-seat-map-engine/user-stories.md) |
| US-MAP-034 | Layer, khóa | Venue Manager | Phase 1 | FEAT-MAP-030 | [user-stories.md](../06-modules/03-seat-map-engine/user-stories.md) |
| US-MAP-035 | Vùng giá | Organizer | Phase 1 | FEAT-MAP-031 | [user-stories.md](../06-modules/03-seat-map-engine/user-stories.md) |
| US-MAP-036 | Trạng thái mặc định ghế | Venue Manager | Phase 1 | FEAT-MAP-032 | [user-stories.md](../06-modules/03-seat-map-engine/user-stories.md) |
| US-MAP-037 | Kiểm tra sức chứa, giá | Organizer | Phase 1 · Phase 2 | FEAT-MAP-033 | [user-stories.md](../06-modules/03-seat-map-engine/user-stories.md) |
| US-MAP-038 | Khôi phục an toàn | Venue Manager | Phase 1 | FEAT-MAP-034 | [user-stories.md](../06-modules/03-seat-map-engine/user-stories.md) |
| US-MAP-039 | Lịch sử chỉnh sửa | Organizer | Phase 1 | FEAT-MAP-035 | [user-stories.md](../06-modules/03-seat-map-engine/user-stories.md) |
| US-MAP-040 | Trạng thái realtime, chọn ghế | Customer | Phase 2 | FEAT-MAP-036 | [user-stories.md](../06-modules/03-seat-map-engine/user-stories.md) |
| US-MAP-041 | Giá, lọc | Customer | Phase 2 · Phase 4 | FEAT-MAP-037 | [user-stories.md](../06-modules/03-seat-map-engine/user-stories.md) |
| US-MAP-042 | Tìm ghế, khoảng cách, góc nhìn | Customer | Phase 1 · Phase 2 | FEAT-MAP-038 | [user-stories.md](../06-modules/03-seat-map-engine/user-stories.md) |
| US-MAP-043 | Ghế đề xuất | Customer | Phase 3 | FEAT-MAP-039 | [user-stories.md](../06-modules/03-seat-map-engine/user-stories.md) |
| US-MAP-044 | Chỉnh khoảng cách | Venue Manager | Phase 1 | FEAT-MAP-003, 004 | [user-stories.md](../06-modules/03-seat-map-engine/user-stories.md) |
| US-MAP-045 | Hạn chế tầm nhìn | Venue Manager | Phase 1 | FEAT-MAP-010 | [user-stories.md](../06-modules/03-seat-map-engine/user-stories.md) |
| US-MAP-046 | Khu xe lăn, ghế đi kèm | Venue Manager | Phase 1 | FEAT-MAP-011 | [user-stories.md](../06-modules/03-seat-map-engine/user-stories.md) |
| US-MAP-047 | Thay đổi sau mở bán có phê duyệt | Organizer | Phase 2 · Phase 4 | FEAT-MAP-025 | [user-stories.md](../06-modules/03-seat-map-engine/user-stories.md) |
| US-MAP-048 | Tô hạng, bảng màu | Organizer | Phase 1 | FEAT-MAP-007 | [user-stories.md](../06-modules/03-seat-map-engine/user-stories.md) |
| US-MAP-049 | Dashboard sơ đồ ghế | Operator | Phase 2 | FEAT-MAP-022 | [user-stories.md](../06-modules/03-seat-map-engine/user-stories.md) |

### MOD-04 BKG — Real-time Booking Engine

| US | Tiêu đề ngắn | Actor | Phase | FEAT | Định nghĩa |
|---|---|---|---|---|---|
| US-BKG-001 | Chọn ghế trên sơ đồ | Customer | Phase 2 | FEAT-BKG-001 | [user-stories.md](../06-modules/04-booking-engine/user-stories.md) |
| US-BKG-002 | Giữ ghế đã chọn | Customer | Phase 2 | FEAT-BKG-002 | [user-stories.md](../06-modules/04-booking-engine/user-stories.md) |
| US-BKG-003 | Bỏ ghế đang giữ | Customer | Phase 2 | FEAT-BKG-003 | [user-stories.md](../06-modules/04-booking-engine/user-stories.md) |
| US-BKG-004 | Thấy đồng hồ đếm ngược chính xác | Customer | Phase 2 | FEAT-BKG-004 | [user-stories.md](../06-modules/04-booking-engine/user-stories.md) |
| US-BKG-005 | Ghế được trả khi người giữ bỏ dở | Customer đang chờ ghế đẹp | Phase 2 | FEAT-BKG-005 | [user-stories.md](../06-modules/04-booking-engine/user-stories.md) |
| US-BKG-006 | Thấy trạng thái ghế thời gian thực | Customer | Phase 2 | FEAT-BKG-006 | [user-stories.md](../06-modules/04-booking-engine/user-stories.md) |
| US-BKG-007 | Tạo đơn từ ghế đang giữ | Customer | Phase 2 | FEAT-BKG-007 | [user-stories.md](../06-modules/04-booking-engine/user-stories.md) |
| US-BKG-008 | Hủy đơn chưa thanh toán | Customer | Phase 2 | FEAT-BKG-008 | [user-stories.md](../06-modules/04-booking-engine/user-stories.md) |
| US-BKG-009 | Xem trạng thái đơn của tôi | Customer | Phase 2 | FEAT-BKG-009 | [user-stories.md](../06-modules/04-booking-engine/user-stories.md) |
| US-BKG-010 | Ban tổ chức theo dõi đơn và tồn kho | Organizer | Phase 2 | FEAT-BKG-009 | [user-stories.md](../06-modules/04-booking-engine/user-stories.md) |
| US-BKG-011 | Dùng chung hold trên nhiều tab | Customer | Phase 2 | FEAT-BKG-010 | [user-stories.md](../06-modules/04-booking-engine/user-stories.md) |
| US-BKG-012 | Không bao giờ bị bán trùng ghế | Organizer | Phase 2 | FEAT-BKG-011 | [user-stories.md](../06-modules/04-booking-engine/user-stories.md) |
| US-BKG-013 | Bấm nhiều lần không tạo nhiều đơn | Customer | Phase 2 | FEAT-BKG-012 | [user-stories.md](../06-modules/04-booking-engine/user-stories.md) |
| US-BKG-014 | Mất mạng vẫn giữ được ghế | Customer dùng 4G | Phase 2 | FEAT-BKG-013 | [user-stories.md](../06-modules/04-booking-engine/user-stories.md) |
| US-BKG-015 | Thanh toán sát hạn vẫn được ghi nhận | Customer | Phase 2 | FEAT-BKG-014 | [user-stories.md](../06-modules/04-booking-engine/user-stories.md) |
| US-BKG-016 | Được hoàn tiền tự động khi thanh toán về muộn | Customer | Phase 2 | FEAT-BKG-014 | [user-stories.md](../06-modules/04-booking-engine/user-stories.md) |
| US-BKG-017 | Operator phục hồi giao dịch kẹt | Operator | Phase 2 | FEAT-BKG-015 | [user-stories.md](../06-modules/04-booking-engine/user-stories.md) |
| US-BKG-018 | Ban tổ chức khóa ghế không bán | Organizer | Phase 2 | FEAT-BKG-016 | [user-stories.md](../06-modules/04-booking-engine/user-stories.md) |
| US-BKG-019 | Operator khóa ghế do sự cố | Operator | Phase 2 | FEAT-BKG-016 | [user-stories.md](../06-modules/04-booking-engine/user-stories.md) |
| US-BKG-020 | Giữ ghế thay thế cho phương án phục hồi | Operator thực thi recovery plan đã duyệt | Phase 2 | FEAT-BKG-017 | [user-stories.md](../06-modules/04-booking-engine/user-stories.md) |
| US-BKG-021 | Tồn kho được khởi tạo khi mở bán | Organizer | Phase 2 | FEAT-BKG-018 | [user-stories.md](../06-modules/04-booking-engine/user-stories.md) |
| US-BKG-022 | Mua vé khu đứng theo số lượng | Customer | Phase 2 | FEAT-BKG-019 | [user-stories.md](../06-modules/04-booking-engine/user-stories.md) |
| US-BKG-023 | Kho vé luôn khớp dữ liệu gốc | Operator | Phase 2 | FEAT-BKG-020 | [user-stories.md](../06-modules/04-booking-engine/user-stories.md) |
| US-BKG-024 | Mua vé theo đợt mở bán | Customer trong hội viên | Phase 2 | FEAT-BKG-021 | [user-stories.md](../06-modules/04-booking-engine/user-stories.md) |
| US-BKG-025 | Giữ cả nhóm ghế cùng nhau | Customer đi cùng gia đình | Phase 2 | FEAT-BKG-022 | [user-stories.md](../06-modules/04-booking-engine/user-stories.md) |
| US-BKG-026 | Đổi ghế mà không mất ghế đang giữ | Customer | Phase 2 | FEAT-BKG-023 | [user-stories.md](../06-modules/04-booking-engine/user-stories.md) |
| US-BKG-027 | Nhập thông tin người tham dự | Customer mua vé hội nghị cho đồng nghiệp | Phase 2 | FEAT-BKG-024 | [user-stories.md](../06-modules/04-booking-engine/user-stories.md) |
| US-BKG-028 | Áp dụng voucher | Customer | Phase 2 | FEAT-BKG-025 | [user-stories.md](../06-modules/04-booking-engine/user-stories.md) |
| US-BKG-029 | Xác nhận và chuyển sang thanh toán | Customer | Phase 2 | FEAT-BKG-026 | [user-stories.md](../06-modules/04-booking-engine/user-stories.md) |
| US-BKG-030 | Xem lịch sử mua vé | Customer | Phase 2 | FEAT-BKG-027 | [user-stories.md](../06-modules/04-booking-engine/user-stories.md) |
| US-BKG-031 | Tìm đơn để hỗ trợ khách | Operator | Phase 2 | FEAT-BKG-027 | [user-stories.md](../06-modules/04-booking-engine/user-stories.md) |
| US-BKG-032 | Xử lý đơn bất thường | Operator | Phase 2 | FEAT-BKG-028 | [user-stories.md](../06-modules/04-booking-engine/user-stories.md) |
| US-BKG-033 | Phát hành vé mời | Organizer | Phase 2 | FEAT-BKG-029 | [user-stories.md](../06-modules/04-booking-engine/user-stories.md) |
| US-BKG-034 | Đánh dấu ghế bảo trì và ghế để dành | Venue Manager | Phase 2 | FEAT-BKG-016 | [user-stories.md](../06-modules/04-booking-engine/user-stories.md) |
| US-BKG-035 | Tải lại trang vẫn giữ giỏ hàng | Customer | Phase 2 | FEAT-BKG-010 | [user-stories.md](../06-modules/04-booking-engine/user-stories.md) |
| US-BKG-036 | Hệ thống tự phục hồi sau sự cố máy chủ | Customer | Phase 2 | FEAT-BKG-013, 015 | [user-stories.md](../06-modules/04-booking-engine/user-stories.md) |
| US-BKG-037 | Thấy phí dịch vụ và tổng thanh toán rõ ràng | Customer | Phase 2 | FEAT-BKG-007 | [user-stories.md](../06-modules/04-booking-engine/user-stories.md) |
| US-BKG-038 | Bấm nhiều lần hoặc thao tác song song không gây lỗi | Customer | Phase 2 | FEAT-BKG-011, 012 | [user-stories.md](../06-modules/04-booking-engine/user-stories.md) |
| US-BKG-039 | Thấy đúng 8 trạng thái ghế | Customer | Phase 2 | FEAT-BKG-002, 006, 009 | [user-stories.md](../06-modules/04-booking-engine/user-stories.md) |

### MOD-05 WRM — Virtual Waiting Room

| US | Tiêu đề ngắn | Actor | Phase | FEAT | Định nghĩa |
|---|---|---|---|---|---|
| US-WRM-001 | Khách vào hàng đợi khi suất diễn mở bán đông người | Customer/Guest | Phase 2 | FEAT-WRM-001 | [user-stories.md](../06-modules/05-virtual-waiting-room/user-stories.md) |
| US-WRM-002 | Số thứ tự cố định, không ai chen ngang | Customer | Phase 2 | FEAT-WRM-002 | [user-stories.md](../06-modules/05-virtual-waiting-room/user-stories.md) |
| US-WRM-003 | Vị trí cập nhật tự động | Customer | Phase 2 | FEAT-WRM-003 | [user-stories.md](../06-modules/05-virtual-waiting-room/user-stories.md) |
| US-WRM-004 | ETA dạng khoảng, nói rõ khi không ước tính được | Customer | Phase 2 | FEAT-WRM-004 | [user-stories.md](../06-modules/05-virtual-waiting-room/user-stories.md) |
| US-WRM-005 | Được cấp quyền vào trang chọn ghế trong 10 phút | Customer | Phase 2 | FEAT-WRM-005 | [user-stories.md](../06-modules/05-virtual-waiting-room/user-stories.md) |
| US-WRM-006 | Giới hạn tần suất join/poll | Platform | Phase 2 | FEAT-WRM-006 | [user-stories.md](../06-modules/05-virtual-waiting-room/user-stories.md) |
| US-WRM-007 | Rớt mạng ngắn không mất chỗ | Customer on an unstable mobile network | Phase 2 | FEAT-WRM-007 | [user-stories.md](../06-modules/05-virtual-waiting-room/user-stories.md) |
| US-WRM-008 | Một người một lượt | Organizer | Phase 2 | FEAT-WRM-008 | [user-stories.md](../06-modules/05-virtual-waiting-room/user-stories.md) |
| US-WRM-009 | Điều tốc khi hệ thống chậm hoặc khỏe | Operator | Phase 2 | FEAT-WRM-009 | [user-stories.md](../06-modules/05-virtual-waiting-room/user-stories.md) |
| US-WRM-010 | Dashboard thời gian thực | Operator | Phase 2 | FEAT-WRM-010 | [user-stories.md](../06-modules/05-virtual-waiting-room/user-stories.md) |
| US-WRM-011 | Bật và lên lịch phòng chờ | Organizer | Phase 2 | FEAT-WRM-011 | [user-stories.md](../06-modules/05-virtual-waiting-room/user-stories.md) |
| US-WRM-012 | MOD-04 xác minh token | Booking Engine | Phase 2 | FEAT-WRM-012 | [user-stories.md](../06-modules/05-virtual-waiting-room/user-stories.md) |
| US-WRM-013 | Tạm dừng khẩn cấp có audit | Operator | Phase 2 | FEAT-WRM-011 | [user-stories.md](../06-modules/05-virtual-waiting-room/user-stories.md) |
| US-WRM-014 | Số liệu tổng hợp, không PII | Analyst | Phase 2 | FEAT-WRM-010 | [user-stories.md](../06-modules/05-virtual-waiting-room/user-stories.md) |
| US-WRM-015 | Thông báo tạm hết vé | Customer | Phase 2 | FEAT-WRM-003 | [user-stories.md](../06-modules/05-virtual-waiting-room/user-stories.md) |
| US-WRM-016 | Mặc định và trần nền tảng | Super Admin | Phase 2 | FEAT-WRM-009 | [user-stories.md](../06-modules/05-virtual-waiting-room/user-stories.md) |
| US-WRM-017 | Thông báo đến lượt qua in-app/push/email và trình duyệt | Customer | Phase 2 | FEAT-WRM-013 | [user-stories.md](../06-modules/05-virtual-waiting-room/user-stories.md) |
| US-WRM-018 | Lỡ lượt được quay lại hàng một lần trong 5 phút | Customer who missed my turn | Phase 2 | FEAT-WRM-014 | [user-stories.md](../06-modules/05-virtual-waiting-room/user-stories.md) |
| US-WRM-019 | Tự động giảm lưu lượng khi quá tải | Operator | Phase 2 | FEAT-WRM-015 | [user-stories.md](../06-modules/05-virtual-waiting-room/user-stories.md) |
| US-WRM-020 | Hàng đợi ưu tiên theo lớp do MOD-16 tính | Organizer | Phase 2 (kích hoạt cùng MOD-16) | FEAT-WRM-016 | [user-stories.md](../06-modules/05-virtual-waiting-room/user-stories.md) |
| US-WRM-021 | Hàng đợi ngẫu nhiên trước giờ mở bán | Organizer | Phase 2 (kích hoạt cùng MOD-16) | FEAT-WRM-016 | [user-stories.md](../06-modules/05-virtual-waiting-room/user-stories.md) |
| US-WRM-022 | Hàng đợi theo đợt và hàng đợi thành viên | Organizer | Phase 2 | FEAT-WRM-017 | [user-stories.md](../06-modules/05-virtual-waiting-room/user-stories.md) |
| US-WRM-023 | Thời gian chờ tối đa và cảnh báo | Customer | Phase 2 | FEAT-WRM-018 | [user-stories.md](../06-modules/05-virtual-waiting-room/user-stories.md) |
| US-WRM-024 | Mã hàng đợi để tra cứu hỗ trợ | Customer | Phase 2 | FEAT-WRM-002 | [user-stories.md](../06-modules/05-virtual-waiting-room/user-stories.md) |
| US-WRM-025 | Thu hồi quyền khi đơn đã thanh toán | Customer waiting in line | Phase 2 | FEAT-WRM-005 | [user-stories.md](../06-modules/05-virtual-waiting-room/user-stories.md) |
| US-WRM-026 | Giữ vị trí khi tải lại trang | Customer | Phase 2 | FEAT-WRM-007 | [user-stories.md](../06-modules/05-virtual-waiting-room/user-stories.md) |
| US-WRM-027 | Dashboard chỉ đọc trên Organizer Portal | Organizer | Phase 2 | FEAT-WRM-010 | [user-stories.md](../06-modules/05-virtual-waiting-room/user-stories.md) |
| US-WRM-028 | Điều chỉnh tham số vận hành trực tiếp | Operator | Phase 2 | FEAT-WRM-009 | [user-stories.md](../06-modules/05-virtual-waiting-room/user-stories.md) |

### MOD-06 SSA — Smart Seat Allocation

| US | Tiêu đề ngắn | Actor | Phase | FEAT | Định nghĩa |
|---|---|---|---|---|---|
| US-SSA-001 | Lọc theo ngân sách | Customer | Phase 3 | FEAT-SSA-001 | [user-stories.md](../06-modules/06-smart-seat-allocation/user-stories.md) |
| US-SSA-002 | Chọn số vé | Customer | Phase 3 | FEAT-SSA-002 | [user-stories.md](../06-modules/06-smart-seat-allocation/user-stories.md) |
| US-SSA-003 | Chọn hồ sơ sở thích — **Deprecated (ADR-014)** | Customer | Phase 3 | FEAT-SSA-003 | [user-stories.md](../06-modules/06-smart-seat-allocation/user-stories.md) |
| US-SSA-004 | Ghế cho người khuyết tật | Customer using a wheelchair | Phase 3 | FEAT-SSA-003, 004 | [user-stories.md](../06-modules/06-smart-seat-allocation/user-stories.md) |
| US-SSA-005 | Ghế liền nhau cho nhóm | Customer buying for a group | Phase 3 | FEAT-SSA-004 | [user-stories.md](../06-modules/06-smart-seat-allocation/user-stories.md) |
| US-SSA-006 | Ưu tiên gần sân khấu | Customer | Phase 3 | FEAT-SSA-005 | [user-stories.md](../06-modules/06-smart-seat-allocation/user-stories.md) |
| US-SSA-007 | Ưu tiên góc nhìn chính diện | Customer | Phase 3 | FEAT-SSA-006 | [user-stories.md](../06-modules/06-smart-seat-allocation/user-stories.md) |
| US-SSA-008 | Hiểu vì sao phương án được xếp hạng | Customer | Phase 3 | FEAT-SSA-007 | [user-stories.md](../06-modules/06-smart-seat-allocation/user-stories.md) |
| US-SSA-009 | Tái sử dụng hàm điểm | Developer of MOD-15/MOD-18 | Phase 3 | FEAT-SSA-007 | [user-stories.md](../06-modules/06-smart-seat-allocation/user-stories.md) |
| US-SSA-010 | Hạn chế ghế lẻ | Organizer | Phase 3 | FEAT-SSA-008 | [user-stories.md](../06-modules/06-smart-seat-allocation/user-stories.md) |
| US-SSA-011 | Nhận danh sách phương án cho nhóm | Customer | Phase 3 | FEAT-SSA-009 | [user-stories.md](../06-modules/06-smart-seat-allocation/user-stories.md) |
| US-SSA-012 | So sánh phương án trước khi giữ | Customer | Phase 3 | FEAT-SSA-010 | [user-stories.md](../06-modules/06-smart-seat-allocation/user-stories.md) |
| US-SSA-013 | Cấu hình trọng số sự kiện | Organizer | Phase 3 | FEAT-SSA-011 | [user-stories.md](../06-modules/06-smart-seat-allocation/user-stories.md) |
| US-SSA-014 | Tạm dừng gợi ý khi quá tải | Operator | Phase 3 | FEAT-SSA-012 | [user-stories.md](../06-modules/06-smart-seat-allocation/user-stories.md) |
| US-SSA-015 | Đo chất lượng gợi ý | Analyst | Phase 3 | FEAT-SSA-013 | [user-stories.md](../06-modules/06-smart-seat-allocation/user-stories.md) |
| US-SSA-016 | Trọng số mặc định nền tảng | Super admin | Phase 3 | FEAT-SSA-011 | [user-stories.md](../06-modules/06-smart-seat-allocation/user-stories.md) |
| US-SSA-017 | Ngân sách mỗi vé | Customer splitting the cost with friends | Phase 3 | FEAT-SSA-014 | [user-stories.md](../06-modules/06-smart-seat-allocation/user-stories.md) |
| US-SSA-018 | Chọn khu vực và khoảng cách tới sân khấu | Customer | Phase 3 | FEAT-SSA-014 | [user-stories.md](../06-modules/06-smart-seat-allocation/user-stories.md) |
| US-SSA-019 | Ưu tiên trung tâm, gần lối đi, ngồi cạnh nhau | Customer | Phase 3 | FEAT-SSA-014 | [user-stories.md](../06-modules/06-smart-seat-allocation/user-stories.md) |
| US-SSA-020 | Chọn chế độ lựa chọn ghế | Customer | Phase 3 | FEAT-SSA-015 | [user-stories.md](../06-modules/06-smart-seat-allocation/user-stories.md) |
| US-SSA-021 | Chế độ gia đình và nhóm đông người | Parent buying for my family | Phase 3 | FEAT-SSA-015, 016 | [user-stories.md](../06-modules/06-smart-seat-allocation/user-stories.md) |
| US-SSA-022 | Chế độ hỗ trợ tiếp cận | Customer with a wheelchair or limited mobility | Phase 3 | FEAT-SSA-003, 015 | [user-stories.md](../06-modules/06-smart-seat-allocation/user-stories.md) |
| US-SSA-023 | Ngồi gần nhau khi không còn khối liền | Customer | Phase 3 | FEAT-SSA-016 | [user-stories.md](../06-modules/06-smart-seat-allocation/user-stories.md) |
| US-SSA-024 | Xem phương án thay thế | Customer | Phase 3 | FEAT-SSA-017 | [user-stories.md](../06-modules/06-smart-seat-allocation/user-stories.md) |
| US-SSA-025 | Kiểm tra lại ghế trước khi giữ | Customer | Phase 3 | FEAT-SSA-018 | [user-stories.md](../06-modules/06-smart-seat-allocation/user-stories.md) |
| US-SSA-026 | So sánh phương án theo ngân sách | Customer with a budget of 5.000.000đ for 4 tickets | Phase 3 | FEAT-SSA-009, 010 | [user-stories.md](../06-modules/06-smart-seat-allocation/user-stories.md) |
| US-SSA-027 | Phân mảnh nhất quán với MOD-17 | Organizer | Phase 3 | FEAT-FRG-006; FEAT-SSA-008 | [user-stories.md](../06-modules/06-smart-seat-allocation/user-stories.md) |

### MOD-07 PRC — Dynamic Pricing Engine

| US | Tiêu đề ngắn | Actor | Phase | FEAT | Định nghĩa |
|---|---|---|---|---|---|
| US-PRC-001 | Bảng giá theo tier, có phiên bản | Organizer | Phase 4 (lát cắt Phase 2) | FEAT-PRC-001 | [user-stories.md](../06-modules/07-dynamic-pricing/user-stories.md) |
| US-PRC-002 | Giá theo tốc độ bán, có giới hạn bước | Organizer | Phase 4 | FEAT-PRC-002 | [user-stories.md](../06-modules/07-dynamic-pricing/user-stories.md) |
| US-PRC-003 | Giá theo lịch công bố | Organizer | Phase 4 | FEAT-PRC-003 | [user-stories.md](../06-modules/07-dynamic-pricing/user-stories.md) |
| US-PRC-004 | Giá theo tồn kho, bậc đơn điệu | Organizer | Phase 4 | FEAT-PRC-004 | [user-stories.md](../06-modules/07-dynamic-pricing/user-stories.md) |
| US-PRC-005 | Duyệt trần/sàn, không tự duyệt | Accountant | Phase 4 | FEAT-PRC-005 | [user-stories.md](../06-modules/07-dynamic-pricing/user-stories.md) |
| US-PRC-006 | Khóa giá theo hold | Customer | Phase 4 (lát cắt Phase 2) | FEAT-PRC-006 | [user-stories.md](../06-modules/07-dynamic-pricing/user-stories.md) |
| US-PRC-007 | Lịch sử giá công khai | Customer | Phase 4 | FEAT-PRC-007 | [user-stories.md](../06-modules/07-dynamic-pricing/user-stories.md) |
| US-PRC-008 | Áp voucher idempotent, trả lượt khi đơn hết hạn | Customer | Phase 4 | FEAT-PRC-008 | [user-stories.md](../06-modules/07-dynamic-pricing/user-stories.md) |
| US-PRC-009 | Giới hạn lượt/ngân sách được thực thi chính xác khi tải cao (cấu hình và duyệt… | Organizer | Phase 4 | FEAT-PRC-008 | [user-stories.md](../06-modules/07-dynamic-pricing/user-stories.md) |
| US-PRC-010 | A published group price when I hold 4–6 seats of the same tier | Customer đi nhóm | Phase 4 | FEAT-PRC-008, 009 | [user-stories.md](../06-modules/07-dynamic-pricing/user-stories.md) |
| US-PRC-011 | a short flash sale with a fixed number of discounted tickets — **Deprecated (ADR-014)** | Organizer | — | FEAT-PRC-010 | [user-stories.md](../06-modules/07-dynamic-pricing/user-stories.md) |
| US-PRC-012 | Giá Early Bird (biến thể giá công khai, đếm suất chính xác) | Customer | Phase 4 | FEAT-PRC-011 | [user-stories.md](../06-modules/07-dynamic-pricing/user-stories.md) |
| US-PRC-013 | Giá thành viên công khai, không cộng dồn với biến thể khác | Customer hội viên | Phase 4 | FEAT-PRC-012 | [user-stories.md](../06-modules/07-dynamic-pricing/user-stories.md) |
| US-PRC-014 | Thực thi cộng dồn, nhóm loại trừ, trần 50% (khai báo: | Organizer | Phase 4 | FEAT-PRC-013 | [user-stories.md](../06-modules/07-dynamic-pricing/user-stories.md) |
| US-PRC-015 | Tự chọn tổ hợp tốt nhất, tất định | Customer | Phase 4 | FEAT-PRC-014 | [user-stories.md](../06-modules/07-dynamic-pricing/user-stories.md) |
| US-PRC-016 | Đóng băng giá động | Operator | Phase 4 | FEAT-PRC-002 | [user-stories.md](../06-modules/07-dynamic-pricing/user-stories.md) |
| US-PRC-017 | Lịch sử giá nội bộ | Analyst | Phase 4 | FEAT-PRC-007 | [user-stories.md](../06-modules/07-dynamic-pricing/user-stories.md) |
| US-PRC-018 | to suspend a promotion that violates platform policy — **Deprecated (ADR-014)** | Admin | — | FEAT-PRC-008 | [user-stories.md](../06-modules/07-dynamic-pricing/user-stories.md) |
| US-PRC-019 | Giá theo khu, hàng, ghế; ưu tiên ghế > hàng > khu > hạng | Organizer | Phase 4 (lát cắt Phase 2: theo khu) | FEAT-PRC-015 | [user-stories.md](../06-modules/07-dynamic-pricing/user-stories.md) |
| US-PRC-020 | Giá theo đợt mở bán, chuyển giá tự động khi đợt mở | Organizer | Phase 4 | FEAT-PRC-016 | [user-stories.md](../06-modules/07-dynamic-pricing/user-stories.md) |
| US-PRC-021 | Giới hạn mức tăng tích lũy, khoảng cách tối thiểu giữa hai lần đổi | Organizer | Phase 4 | FEAT-PRC-017 | [user-stories.md](../06-modules/07-dynamic-pricing/user-stories.md) |
| US-PRC-022 | Giá theo tỷ lệ lấp đầy và số ghế còn lại | Organizer | Phase 4 | FEAT-PRC-004 | [user-stories.md](../06-modules/07-dynamic-pricing/user-stories.md) |
| US-PRC-023 | Giá theo thời gian tới sự kiện | Organizer | Phase 4 | FEAT-PRC-003 | [user-stories.md](../06-modules/07-dynamic-pricing/user-stories.md) |
| US-PRC-024 | Giá theo nhu cầu từng khu, đủ mẫu mới điều chỉnh | Organizer | Phase 4 | FEAT-PRC-018 | [user-stories.md](../06-modules/07-dynamic-pricing/user-stories.md) |
| US-PRC-025 | Giảm giá khu bán chậm, không dưới giá sàn | Organizer | Phase 4 | FEAT-PRC-019 | [user-stories.md](../06-modules/07-dynamic-pricing/user-stories.md) |
| US-PRC-026 | Không đổi giá đơn đã xác nhận, ảnh chụp giá | Customer | Phase 4 (lát cắt Phase 2) | FEAT-PRC-020 | [user-stories.md](../06-modules/07-dynamic-pricing/user-stories.md) |
| US-PRC-027 | Chi tiết giá và phí trước thanh toán | Customer | Phase 4 (lát cắt Phase 2) | FEAT-PRC-021 | [user-stories.md](../06-modules/07-dynamic-pricing/user-stories.md) |
| US-PRC-028 | Lý do thay đổi giá bắt buộc, đề xuất bị bỏ qua cũng được ghi | Accountant | Phase 4 | FEAT-PRC-007 | [user-stories.md](../06-modules/07-dynamic-pricing/user-stories.md) |
| US-PRC-029 | So sánh hiệu quả chính sách, cờ thiếu dữ liệu | Analyst | Phase 4 | FEAT-PRC-022 | [user-stories.md](../06-modules/07-dynamic-pricing/user-stories.md) |
| US-PRC-030 | Dự báo doanh thu P10/P50/P90, ghi phương pháp | Accountant | Phase 4 | FEAT-PRC-023 | [user-stories.md](../06-modules/07-dynamic-pricing/user-stories.md) |
| US-PRC-031 | Mô phỏng thay đổi giá, không ghi giá thật | Organizer | Phase 4 | FEAT-PRC-024 | [user-stories.md](../06-modules/07-dynamic-pricing/user-stories.md) |
| US-PRC-032 | Tỷ lệ chuyển đổi theo giá, chỉ dữ liệu tổng hợp | Analyst | Phase 4 | FEAT-PRC-025 | [user-stories.md](../06-modules/07-dynamic-pricing/user-stories.md) |
| US-PRC-033 | Phê duyệt chính sách qua engine MOD-01 | Accountant | Phase 4 | FEAT-PRC-026 | [user-stories.md](../06-modules/07-dynamic-pricing/user-stories.md) |
| US-PRC-034 | Giá theo suất diễn, sao chép giữa các suất | Organizer | Phase 4 | FEAT-PRC-001 | [user-stories.md](../06-modules/07-dynamic-pricing/user-stories.md) |

### MOD-08 PAY — Wallet & Payment

| US | Tiêu đề ngắn | Actor | Phase | FEAT | Định nghĩa |
|---|---|---|---|---|---|
| US-PAY-001 | Khách nạp tiền giả lập vào ví để mua vé thử. | Customer | Phase 2 | FEAT-PAY-001 | [user-stories.md](../06-modules/08-wallet-payment/user-stories.md) |
| US-PAY-002 | Khách thanh toán đơn đang giữ ghế để nhận vé. | Customer | Phase 2 | FEAT-PAY-002 | [user-stories.md](../06-modules/08-wallet-payment/user-stories.md) |
| US-PAY-003 | Thanh toán sát hạn: hoặc có vé, hoặc được hoàn đủ tự động. | Customer | Phase 2 | FEAT-BKG-014; FEAT-PAY-002, 013 | [user-stories.md](../06-modules/08-wallet-payment/user-stories.md) |
| US-PAY-004 | BTC xem số tiền đang giữ theo suất diễn. | Organizer | Phase 2 | FEAT-PAY-003 | [user-stories.md](../06-modules/08-wallet-payment/user-stories.md) |
| US-PAY-005 | Kế toán kiểm soát thời điểm giải phóng tiền cho BTC. | Accountant | Phase 2 | FEAT-PAY-003, 004 | [user-stories.md](../06-modules/08-wallet-payment/user-stories.md) |
| US-PAY-006 | Khách tự yêu cầu hoàn trong thời hạn chính sách. | Customer | Phase 2 | FEAT-PAY-005 | [user-stories.md](../06-modules/08-wallet-payment/user-stories.md) |
| US-PAY-007 | Kế toán duyệt hoàn tiền lớn, tuân thủ SOD-01. | Accountant | Phase 2 | FEAT-PAY-005 | [user-stories.md](../06-modules/08-wallet-payment/user-stories.md) |
| US-PAY-008 | Vận hành hoàn một phần theo vé bị ảnh hưởng. | Operator | Phase 2 | FEAT-PAY-006 | [user-stories.md](../06-modules/08-wallet-payment/user-stories.md) |
| US-PAY-009 | Kế toán duyệt một lần cho cả batch hoàn tiền khi hủy suất. | Accountant | Phase 2 | FEAT-PAY-007 | [user-stories.md](../06-modules/08-wallet-payment/user-stories.md) |
| US-PAY-010 | Vận hành theo dõi tiến độ, tạm dừng/tiếp tục batch an toàn. | Operator | Phase 2 | FEAT-PAY-007 | [user-stories.md](../06-modules/08-wallet-payment/user-stories.md) |
| US-PAY-011 | Cấu hình phí minh bạch, không hồi tố. | Super Admin | Phase 2 | FEAT-PAY-008 | [user-stories.md](../06-modules/08-wallet-payment/user-stories.md) |
| US-PAY-012 | Phí chuyển nhượng chỉ mất khi chuyển thành công. | Customer | Phase 2 | FEAT-PAY-009 | [user-stories.md](../06-modules/08-wallet-payment/user-stories.md) |
| US-PAY-013 | Kế toán cần sổ cái kép bất biến. | Accountant | Phase 2 | FEAT-PAY-010 | [user-stories.md](../06-modules/08-wallet-payment/user-stories.md) |
| US-PAY-014 | Đối soát hằng ngày, sửa bằng bút toán đảo có duyệt hai người. | Accountant | Phase 2 | FEAT-PAY-011 | [user-stories.md](../06-modules/08-wallet-payment/user-stories.md) |
| US-PAY-015 | Khách xem toàn bộ lịch sử tiền của mình. | Customer | Phase 2 | FEAT-PAY-012 | [user-stories.md](../06-modules/08-wallet-payment/user-stories.md) |
| US-PAY-016 | Vận hành bảo đảm không còn giao dịch treo. | Operator | Phase 2 | FEAT-PAY-013 | [user-stories.md](../06-modules/08-wallet-payment/user-stories.md) |
| US-PAY-017 | Admin hỗ trợ tranh chấp nhưng không tự chi tiền. | Admin | Phase 2 | FEAT-PAY-005, 012 | [user-stories.md](../06-modules/08-wallet-payment/user-stories.md) |
| US-PAY-018 | Khách thấy rõ số dư khả dụng, đang giữ và tổng. | Customer | Phase 2 | FEAT-PAY-014 | [user-stories.md](../06-modules/08-wallet-payment/user-stories.md) |
| US-PAY-019 | Kế toán khóa/mở khóa ví nghi gian lận, khách vẫn nhận tiền hoàn. | Accountant | Phase 2 | FEAT-PAY-015 | [user-stories.md](../06-modules/08-wallet-payment/user-stories.md) |
| US-PAY-020 | Khách thanh toán đơn có voucher, kể cả đơn 0 ₫. | Customer | Phase 2 | FEAT-PAY-016 | [user-stories.md](../06-modules/08-wallet-payment/user-stories.md) |
| US-PAY-021 | Tách bước tạo – xác nhận – kiểm tra trạng thái – hết hạn của thanh toán. | Customer | Phase 2 | FEAT-PAY-017 | [user-stories.md](../06-modules/08-wallet-payment/user-stories.md) |
| US-PAY-022 | Đã trả tiền thì phải có vé hoặc được bồi hoàn. | Customer | Phase 2 | FEAT-PAY-018 | [user-stories.md](../06-modules/08-wallet-payment/user-stories.md) |
| US-PAY-023 | Mỗi giao dịch thành công có biên nhận. | Customer | Phase 2 | FEAT-PAY-019 | [user-stories.md](../06-modules/08-wallet-payment/user-stories.md) |
| US-PAY-024 | Khách xem điều kiện hoàn và phí hủy trước khi gửi yêu cầu. | Customer | Phase 2 | FEAT-PAY-020 | [user-stories.md](../06-modules/08-wallet-payment/user-stories.md) |
| US-PAY-025 | Theo dõi tiến độ hoàn tiền và dashboard hoàn tiền. | Customer | Phase 2 | FEAT-PAY-021 | [user-stories.md](../06-modules/08-wallet-payment/user-stories.md) |
| US-PAY-026 | Tái dựng số dư từ postings, chạy thử trước. | Accountant | Phase 2 | FEAT-PAY-022 | [user-stories.md](../06-modules/08-wallet-payment/user-stories.md) |
| US-PAY-027 | BTC xem doanh thu theo sự kiện khớp sổ cái. | Organizer | Phase 2 | FEAT-PAY-023 | [user-stories.md](../06-modules/08-wallet-payment/user-stories.md) |
| US-PAY-028 | Lập – duyệt – chi trả quyết toán với BTC có hai người. | Accountant | Phase 2 | FEAT-PAY-024 | [user-stories.md](../06-modules/08-wallet-payment/user-stories.md) |
| US-PAY-029 | Xuất báo cáo tài chính CSV/Excel. | Accountant | Phase 2 | FEAT-PAY-025 | [user-stories.md](../06-modules/08-wallet-payment/user-stories.md) |
| US-PAY-030 | Phê duyệt hoàn tiền lớn/hàng loạt qua engine phê duyệt MOD-01. | Accountant | Phase 2 | FEAT-PAY-005, 007 | [user-stories.md](../06-modules/08-wallet-payment/user-stories.md) |
| US-PAY-031 | Đối soát cuối ngày, xử lý giao dịch thiếu/trùng. | Accountant | Phase 2 | FEAT-PAY-011 | [user-stories.md](../06-modules/08-wallet-payment/user-stories.md) |
| US-PAY-032 | Bút toán bù trừ có duyệt, không sửa entry gốc. | Accountant | Phase 2 | FEAT-PAY-010 | [user-stories.md](../06-modules/08-wallet-payment/user-stories.md) |
| US-PAY-033 | Thử lại hoàn tiền an toàn, không hoàn trùng. | Operator | Phase 2 | FEAT-PAY-013 | [user-stories.md](../06-modules/08-wallet-payment/user-stories.md) |
| US-PAY-034 | Lịch sử biến động có số dư sau mỗi dòng, tra cứu theo mã. | Customer | Phase 2 | FEAT-PAY-012 | [user-stories.md](../06-modules/08-wallet-payment/user-stories.md) |

### MOD-09 TKT — Ticket Issuance & Check-in

| US | Tiêu đề ngắn | Actor | Phase | FEAT | Định nghĩa |
|---|---|---|---|---|---|
| US-TKT-001 | Khách thấy vé ngay sau khi thanh toán. | Customer | Phase 2 | FEAT-TKT-001 | [user-stories.md](../06-modules/09-ticket-checkin/user-stories.md) |
| US-TKT-002 | QR động chống ảnh chụp, dùng được khi mất mạng ngắn. | Customer | Phase 2 | FEAT-TKT-002 | [user-stories.md](../06-modules/09-ticket-checkin/user-stories.md) |
| US-TKT-003 | Tải vé PDF để in. | Customer | Phase 2 (mở rộng) | FEAT-TKT-003 | [user-stories.md](../06-modules/09-ticket-checkin/user-stories.md) |
| US-TKT-004 | Khách xem danh sách vé đang sở hữu. | Customer | Phase 2 | FEAT-TKT-004 | [user-stories.md](../06-modules/09-ticket-checkin/user-stories.md) |
| US-TKT-005 | BTC tra cứu chủ sở hữu, lịch sử (che PII). | Organizer | Phase 2 | FEAT-TKT-004 | [user-stories.md](../06-modules/09-ticket-checkin/user-stories.md) |
| US-TKT-006 | Staff biết ngay vé hợp lệ hay lý do từ chối. | Staff | Phase 2 | FEAT-TKT-005 | [user-stories.md](../06-modules/09-ticket-checkin/user-stories.md) |
| US-TKT-007 | Check-in một chạm trong phạm vi được phân công. | Staff | Phase 2 | FEAT-TKT-006 | [user-stories.md](../06-modules/09-ticket-checkin/user-stories.md) |
| US-TKT-008 | Mỗi vé chỉ vào cửa một lần. | Organizer | Phase 2 (online) / Phase 2 mở rộng… | FEAT-TKT-007 | [user-stories.md](../06-modules/09-ticket-checkin/user-stories.md) |
| US-TKT-009 | Thu hồi vé có lý do, không dùng lại được. | Operator | Phase 2 | FEAT-TKT-008 | [user-stories.md](../06-modules/09-ticket-checkin/user-stories.md) |
| US-TKT-010 | Cấp lại vé khi lộ QR. | Customer | Phase 2 (Operator; khách: Phase 2 mở… | FEAT-TKT-009 | [user-stories.md](../06-modules/09-ticket-checkin/user-stories.md) |
| US-TKT-011 | Chuyển vé cho bạn trước hạn chót. | Customer | Phase 2 (mở rộng) | FEAT-TKT-010 | [user-stories.md](../06-modules/09-ticket-checkin/user-stories.md) |
| US-TKT-012 | BTC theo dõi vào cửa theo cổng realtime. | Organizer | Phase 2 | FEAT-TKT-011 | [user-stories.md](../06-modules/09-ticket-checkin/user-stories.md) |
| US-TKT-013 | Thiết lập cổng và phân công Staff. | Organizer | Phase 2 | FEAT-TKT-012 | [user-stories.md](../06-modules/09-ticket-checkin/user-stories.md) |
| US-TKT-014 | Thống kê đa suất diễn, không PII. | Operator or Analyst | Phase 2 | FEAT-TKT-011 | [user-stories.md](../06-modules/09-ticket-checkin/user-stories.md) |
| US-TKT-015 | Xoay khóa ký QR. | Super Admin | Phase 2 | FEAT-TKT-002 | [user-stories.md](../06-modules/09-ticket-checkin/user-stories.md) |
| US-TKT-016 | Khách gán người tham dự cho từng vé. | Customer | Phase 2 | FEAT-TKT-013 | [user-stories.md](../06-modules/09-ticket-checkin/user-stories.md) |
| US-TKT-017 | Nhận vé qua email, gửi lại khi cần. | Customer | Phase 2 | FEAT-TKT-014 | [user-stories.md](../06-modules/09-ticket-checkin/user-stories.md) |
| US-TKT-018 | Vé của tôi theo nhóm. | Customer | Phase 2 | FEAT-TKT-015 | [user-stories.md](../06-modules/09-ticket-checkin/user-stories.md) |
| US-TKT-019 | Xem vị trí ghế và hướng dẫn vào cửa. | Customer | Phase 2 | FEAT-TKT-016 | [user-stories.md](../06-modules/09-ticket-checkin/user-stories.md) |
| US-TKT-020 | Yêu cầu hoàn vé từ trang vé. | Customer | Phase 2 | FEAT-TKT-017 | [user-stories.md](../06-modules/09-ticket-checkin/user-stories.md) |
| US-TKT-021 | Người nhận chấp nhận/từ chối vé được tặng. | Customer receiving a gifted ticket | Phase 2 (mở rộng) | FEAT-TKT-010 | [user-stories.md](../06-modules/09-ticket-checkin/user-stories.md) |
| US-TKT-022 | Nhập mã vé thủ công. | Staff | Phase 2 | FEAT-TKT-018 | [user-stories.md](../06-modules/09-ticket-checkin/user-stories.md) |
| US-TKT-023 | Staff yêu cầu ngoại lệ có phê duyệt. | Staff | Phase 2 | FEAT-TKT-019 | [user-stories.md](../06-modules/09-ticket-checkin/user-stories.md) |
| US-TKT-024 | BTC duyệt ngoại lệ nhanh. | Organizer | Phase 2 | FEAT-TKT-019 | [user-stories.md](../06-modules/09-ticket-checkin/user-stories.md) |
| US-TKT-025 | Cảnh báo cổng quá tải và điều phối. | Organizer | Phase 2 (mở rộng) | FEAT-TKT-011, 020 | [user-stories.md](../06-modules/09-ticket-checkin/user-stories.md) |
| US-TKT-026 | Lịch sử xác thực và quét bất thường. | Operator | Phase 2 | FEAT-TKT-021 | [user-stories.md](../06-modules/09-ticket-checkin/user-stories.md) |
| US-TKT-027 | Tạo yêu cầu hỗ trợ/khiếu nại có đối tượng liên kết. | Customer | Phase 2 | FEAT-TKT-022, 025 | [user-stories.md](../06-modules/09-ticket-checkin/user-stories.md) |
| US-TKT-028 | Định tuyến và gán người xử lý. | Operator | Phase 2 | FEAT-TKT-023 | [user-stories.md](../06-modules/09-ticket-checkin/user-stories.md) |
| US-TKT-029 | Trao đổi, đính kèm, ghi chú nội bộ. | Staff or Accountant | Phase 2 | FEAT-TKT-024, 025 | [user-stories.md](../06-modules/09-ticket-checkin/user-stories.md) |
| US-TKT-030 | Theo dõi tiến độ, chuyển cấp. | Customer | Phase 2 | FEAT-TKT-026 | [user-stories.md](../06-modules/09-ticket-checkin/user-stories.md) |
| US-TKT-031 | Đánh giá, mở lại, đóng. | Customer | Phase 2 | FEAT-TKT-027 | [user-stories.md](../06-modules/09-ticket-checkin/user-stories.md) |
| US-TKT-032 | Cổng theo suất sinh từ danh mục cổng địa điểm. | Organizer | Phase 2 | FEAT-TKT-012 | [user-stories.md](../06-modules/09-ticket-checkin/user-stories.md) |

### MOD-10 RSL — Ticket Resale Marketplace

| US | Tiêu đề ngắn | Actor | Phase | FEAT | Định nghĩa |
|---|---|---|---|---|---|
| US-RSL-001 | Đăng bán vé không dùng được | Customer | Phase 4 — lõi | FEAT-RSL-001, 004 | [user-stories.md](../06-modules/10-resale-marketplace/user-stories.md) |
| US-RSL-002 | Sửa giá và theo dõi listing | Seller | Phase 4 — lõi | FEAT-RSL-001 | [user-stories.md](../06-modules/10-resale-marketplace/user-stories.md) |
| US-RSL-003 | Tìm vé bán lại | Buyer (Guest/Customer | Phase 4 — lõi | FEAT-RSL-002 | [user-stories.md](../06-modules/10-resale-marketplace/user-stories.md) |
| US-RSL-004 | BTC đặt trần giá | Organizer | Phase 4 — lõi | FEAT-RSL-003 | [user-stories.md](../06-modules/10-resale-marketplace/user-stories.md) |
| US-RSL-005 | Super Admin đặt trần nền tảng | Super Admin | Phase 4 — lõi | FEAT-RSL-003 | [user-stories.md](../06-modules/10-resale-marketplace/user-stories.md) |
| US-RSL-006 | Vé bị khóa khi đang bán | Seller | Phase 4 — lõi | FEAT-RSL-004 | [user-stories.md](../06-modules/10-resale-marketplace/user-stories.md) |
| US-RSL-007 | Tiền được giữ trung gian | Buyer | Phase 4 — lõi | FEAT-RSL-005 | [user-stories.md](../06-modules/10-resale-marketplace/user-stories.md) |
| US-RSL-008 | Người bán nhận tiền | Seller | Phase 4 — lõi | FEAT-RSL-005 | [user-stories.md](../06-modules/10-resale-marketplace/user-stories.md) |
| US-RSL-009 | Mua và thanh toán | Customer | Phase 4 — lõi | FEAT-RSL-006 | [user-stories.md](../06-modules/10-resale-marketplace/user-stories.md) |
| US-RSL-010 | Nhận vé mới | Buyer | Phase 4 — lõi | FEAT-RSL-007, 009 | [user-stories.md](../06-modules/10-resale-marketplace/user-stories.md) |
| US-RSL-011 | Staff từ chối vé cũ | Staff | Phase 4 — lõi | FEAT-RSL-008 | [user-stories.md](../06-modules/10-resale-marketplace/user-stories.md) |
| US-RSL-012 | Ngừng bán | Seller | Phase 4 — lõi | FEAT-RSL-010 | [user-stories.md](../06-modules/10-resale-marketplace/user-stories.md) |
| US-RSL-013 | Hủy giao dịch và hủy tự động | Buyer | Phase 4 — lõi | FEAT-RSL-010 | [user-stories.md](../06-modules/10-resale-marketplace/user-stories.md) |
| US-RSL-014 | Mở tranh chấp | Buyer or seller | Phase 4 — mở rộng | FEAT-RSL-011 | [user-stories.md](../06-modules/10-resale-marketplace/user-stories.md) |
| US-RSL-015 | Admin xử lý, Accountant duyệt | Admin | Phase 4 — mở rộng | FEAT-RSL-011 | [user-stories.md](../06-modules/10-resale-marketplace/user-stories.md) |
| US-RSL-016 | Phục hồi giao dịch kẹt | Operator | Phase 4 — lõi | FEAT-RSL-012 | [user-stories.md](../06-modules/10-resale-marketplace/user-stories.md) |
| US-RSL-017 | Kế toán theo dõi escrow | Accountant | Phase 4 — lõi | FEAT-RSL-005 | [user-stories.md](../06-modules/10-resale-marketplace/user-stories.md) |
| US-RSL-018 | Biết trước vé có bán/chuyển/tặng được không | Customer | Phase 4 — lõi | FEAT-RSL-013 | [user-stories.md](../06-modules/10-resale-marketplace/user-stories.md) |
| US-RSL-019 | Theo dõi giao dịch và xem lịch sử | Seller or buyer | Phase 4 — lõi | FEAT-RSL-014 | [user-stories.md](../06-modules/10-resale-marketplace/user-stories.md) |
| US-RSL-020 | Tìm vé bán lại trên toàn sàn | Buyer | Phase 4 — lõi | FEAT-RSL-002 | [user-stories.md](../06-modules/10-resale-marketplace/user-stories.md) |
| US-RSL-021 | BTC giới hạn chuyển nhượng | Organizer | Phase 4 — lõi | FEAT-RSL-015 | [user-stories.md](../06-modules/10-resale-marketplace/user-stories.md) |
| US-RSL-022 | Admin nhận cảnh báo đầu cơ | Admin | Phase 4 — mở rộng | FEAT-RSL-016 | [user-stories.md](../06-modules/10-resale-marketplace/user-stories.md) |
| US-RSL-023 | Tạm ngừng giao dịch bất thường | Admin | Phase 4 — mở rộng | FEAT-RSL-017 | [user-stories.md](../06-modules/10-resale-marketplace/user-stories.md) |
| US-RSL-024 | Khiếu nại thành tranh chấp | Customer | Phase 4 — mở rộng | FEAT-RSL-011 | [user-stories.md](../06-modules/10-resale-marketplace/user-stories.md) |
| US-RSL-025 | Dashboard chuyển nhượng | Organizer | Phase 4 — mở rộng | FEAT-RSL-018 | [user-stories.md](../06-modules/10-resale-marketplace/user-stories.md) |

### MOD-11 AIM — AI & Machine Learning

| US | Tiêu đề ngắn | Actor | Phase | FEAT | Định nghĩa |
|---|---|---|---|---|---|
| US-AIM-001 | Dataset từ event log | Analyst | Phase 5 — lõi | FEAT-AIM-001 | [user-stories.md](../06-modules/11-ai-machine-learning/user-stories.md) |
| US-AIM-002 | Dataset từ mô phỏng | Analyst | Phase 5 — lõi | FEAT-AIM-001 | [user-stories.md](../06-modules/11-ai-machine-learning/user-stories.md) |
| US-AIM-003 | Làm sạch | Analyst | Phase 5 — lõi | FEAT-AIM-002 | [user-stories.md](../06-modules/11-ai-machine-learning/user-stories.md) |
| US-AIM-004 | Feature as-of | Analyst | Phase 5 — lõi | FEAT-AIM-003 | [user-stories.md](../06-modules/11-ai-machine-learning/user-stories.md) |
| US-AIM-005 | Huấn luyện tái lập | Analyst | Phase 5 — lõi | FEAT-AIM-004 | [user-stories.md](../06-modules/11-ai-machine-learning/user-stories.md) |
| US-AIM-006 | Dự báo nhu cầu | Organizer | Phase 5 — lõi | FEAT-AIM-005 | [user-stories.md](../06-modules/11-ai-machine-learning/user-stories.md) |
| US-AIM-007 | Dự báo doanh thu | Organizer or Accountant | Phase 5 — lõi | FEAT-AIM-006 | [user-stories.md](../06-modules/11-ai-machine-learning/user-stories.md) |
| US-AIM-008 | Dự báo bán hết | Organizer | Phase 5 — lõi | FEAT-AIM-007 | [user-stories.md](../06-modules/11-ai-machine-learning/user-stories.md) |
| US-AIM-009 | Cảnh báo bất thường | Operator | Phase 5 — lõi | FEAT-AIM-008 | [user-stories.md](../06-modules/11-ai-machine-learning/user-stories.md) |
| US-AIM-010 | Gợi ý cá nhân hóa | Customer who consented | Phase 5 — mở rộng | FEAT-AIM-009 | [user-stories.md](../06-modules/11-ai-machine-learning/user-stories.md) |
| US-AIM-011 | Gợi ý phổ biến | Guest | Phase 5 — mở rộng | FEAT-AIM-009 | [user-stories.md](../06-modules/11-ai-machine-learning/user-stories.md) |
| US-AIM-012 | Phân nhóm khách | Analyst or Organizer | Phase 5 — mở rộng | FEAT-AIM-010 | [user-stories.md](../06-modules/11-ai-machine-learning/user-stories.md) |
| US-AIM-013 | Dự báo bỏ hàng đợi | Operator | Phase 5 — mở rộng | FEAT-AIM-011 | [user-stories.md](../06-modules/11-ai-machine-learning/user-stories.md) |
| US-AIM-014 | Đánh giá so baseline | Analyst | Phase 5 — lõi | FEAT-AIM-012 | [user-stories.md](../06-modules/11-ai-machine-learning/user-stories.md) |
| US-AIM-015 | Promotion có phê duyệt | Admin | Phase 5 — lõi | FEAT-AIM-013 | [user-stories.md](../06-modules/11-ai-machine-learning/user-stories.md) |
| US-AIM-016 | Rollback | Admin or Operator | Phase 5 — lõi | FEAT-AIM-013 | [user-stories.md](../06-modules/11-ai-machine-learning/user-stories.md) |
| US-AIM-017 | Kill switch | Super Admin | Phase 5 — lõi | FEAT-AIM-013 | [user-stories.md](../06-modules/11-ai-machine-learning/user-stories.md) |
| US-AIM-018 | Dự báo theo khu và vé bán dự kiến | Organizer | Phase 5 — lõi | FEAT-AIM-005 | [user-stories.md](../06-modules/11-ai-machine-learning/user-stories.md) |
| US-AIM-019 | Doanh thu theo khu | Organizer | Phase 5 — lõi | FEAT-AIM-006 | [user-stories.md](../06-modules/11-ai-machine-learning/user-stories.md) |
| US-AIM-020 | Sự kiện tương tự | Customer or Guest | Phase 5 — mở rộng | FEAT-AIM-009 | [user-stories.md](../06-modules/11-ai-machine-learning/user-stories.md) |
| US-AIM-021 | Phát hiện mua vé bất thường gần thời gian thực | Operator | Phase 5 — lõi | FEAT-AIM-008 | [user-stories.md](../06-modules/11-ai-machine-learning/user-stories.md) |
| US-AIM-022 | Dự báo lưu lượng mở bán | Operator | Phase 5 — mở rộng | FEAT-AIM-014 | [user-stories.md](../06-modules/11-ai-machine-learning/user-stories.md) |
| US-AIM-023 | Gợi ý khu vực ngồi | Customer | Phase 5 — mở rộng | FEAT-AIM-015 | [user-stories.md](../06-modules/11-ai-machine-learning/user-stories.md) |
| US-AIM-024 | Đề xuất ghế theo thói quen | Customer who consented | Phase 5 — mở rộng | FEAT-AIM-016 | [user-stories.md](../06-modules/11-ai-machine-learning/user-stories.md) |
| US-AIM-025 | Tác động khuyến mãi | Organizer | Phase 5 — mở rộng | FEAT-AIM-017 | [user-stories.md](../06-modules/11-ai-machine-learning/user-stories.md) |
| US-AIM-026 | Hiệu quả giá vé | Organizer | Phase 5 — mở rộng | FEAT-AIM-018 | [user-stories.md](../06-modules/11-ai-machine-learning/user-stories.md) |
| US-AIM-027 | Lấp đầy và số người có mặt | Organizer | Phase 5 — mở rộng | FEAT-AIM-019 | [user-stories.md](../06-modules/11-ai-machine-learning/user-stories.md) |
| US-AIM-028 | Giữ ghế liên tục, giao dịch và chuyển nhượng bất thường | Operator | Phase 5 — lõi | FEAT-AIM-020 | [user-stories.md](../06-modules/11-ai-machine-learning/user-stories.md) |
| US-AIM-029 | Xử lý cảnh báo rủi ro | Operator | Phase 5 — lõi | FEAT-AIM-021 | [user-stories.md](../06-modules/11-ai-machine-learning/user-stories.md) |
| US-AIM-030 | Theo dõi sai số | Analyst | Phase 5 — lõi | FEAT-AIM-022 | [user-stories.md](../06-modules/11-ai-machine-learning/user-stories.md) |
| US-AIM-031 | Ước tính theo quy tắc khi chưa đủ dữ liệu | Organizer | Phase 5 — lõi | FEAT-AIM-023 | [user-stories.md](../06-modules/11-ai-machine-learning/user-stories.md) |
| US-AIM-032 | Báo cáo định kỳ | Organizer | Phase 5 — lõi | FEAT-AIM-024 | [user-stories.md](../06-modules/11-ai-machine-learning/user-stories.md) |
| US-AIM-033 | Xuất CSV, Excel, PDF | Accountant | Phase 5 — lõi | FEAT-AIM-025 | [user-stories.md](../06-modules/11-ai-machine-learning/user-stories.md) |
| US-AIM-034 | Dashboard ban tổ chức | Organizer | Phase 5 — lõi | FEAT-AIM-026 | [user-stories.md](../06-modules/11-ai-machine-learning/user-stories.md) |
| US-AIM-035 | Dashboard doanh thu cho kế toán | Accountant | Phase 5 — lõi | FEAT-AIM-026 | [user-stories.md](../06-modules/11-ai-machine-learning/user-stories.md) |
| US-AIM-036 | Duyệt promotion mô hình qua trung tâm phê duyệt | Admin | Phase 5 — lõi | FEAT-AIM-013 | [user-stories.md](../06-modules/11-ai-machine-learning/user-stories.md) |

### MOD-12 RCV — Adaptive Recovery Engine

| US | Tiêu đề ngắn | Actor | Phase | FEAT | Định nghĩa |
|---|---|---|---|---|---|
| US-RCV-001 | Báo cáo và xác nhận sự cố đóng khu vực trên sơ đồ ghế | Operator | Phase 4 | FEAT-RCV-001 | [user-stories.md](../06-modules/12-adaptive-recovery/user-stories.md) |
| US-RCV-002 | Báo cáo nhanh sự cố từ hiện trường bằng điện thoại | Venue Manager / Staff | Phase 4 | FEAT-RCV-001 | [user-stories.md](../06-modules/12-adaptive-recovery/user-stories.md) |
| US-RCV-003 | Xem số ghế, vé, đơn, nhóm, giá trị bị ảnh hưởng và cung ghế thay thế | Operator | Phase 4 | FEAT-RCV-002 | [user-stories.md](../06-modules/12-adaptive-recovery/user-stories.md) |
| US-RCV-004 | Xem danh sách khách bị ảnh hưởng với thông tin đã che | Operator | Phase 4 | FEAT-RCV-003 | [user-stories.md](../06-modules/12-adaptive-recovery/user-stories.md) |
| US-RCV-005 | Xem ghế thay thế ứng viên của từng nhóm | Operator | Phase 4 | FEAT-RCV-004 | [user-stories.md](../06-modules/12-adaptive-recovery/user-stories.md) |
| US-RCV-006 | Chạy tái phân bổ tự động cho hàng nghìn ghế trong thời gian giới hạn | Operator | Phase 4 | FEAT-RCV-005 | [user-stories.md](../06-modules/12-adaptive-recovery/user-stories.md) |
| US-RCV-007 | Được xếp ghế mới cạnh nhau | Customer đi nhóm | Phase 4 | FEAT-RCV-006 | [user-stories.md](../06-modules/12-adaptive-recovery/user-stories.md) |
| US-RCV-008 | Được đề xuất ghế hạng cao hơn không mất thêm tiền | Customer | Phase 4 | FEAT-RCV-007 | [user-stories.md](../06-modules/12-adaptive-recovery/user-stories.md) |
| US-RCV-009 | Được hoàn phần chênh lệch nếu bị xếp hạng thấp hơn | Customer | Phase 4 | FEAT-RCV-008 | [user-stories.md](../06-modules/12-adaptive-recovery/user-stories.md) |
| US-RCV-010 | Thấy chi phí bồi hoàn chi tiết của từng phương án | Accountant | Phase 4 | FEAT-RCV-009 | [user-stories.md](../06-modules/12-adaptive-recovery/user-stories.md) |
| US-RCV-011 | Tạo nhiều phương án theo 5 chiến lược cùng lúc | Operator | Phase 4 | FEAT-RCV-010 | [user-stories.md](../06-modules/12-adaptive-recovery/user-stories.md) |
| US-RCV-012 | So sánh các phương án và dry-run trước khi trình | Operator | Phase 4 | FEAT-RCV-011 | [user-stories.md](../06-modules/12-adaptive-recovery/user-stories.md) |
| US-RCV-013 | Duyệt hoặc từ chối phương án cho sự kiện của tôi | Organizer | Phase 4 | FEAT-RCV-012 | [user-stories.md](../06-modules/12-adaptive-recovery/user-stories.md) |
| US-RCV-014 | Duyệt phần tài chính khi chi phí vượt ngưỡng | Accountant | Phase 4 | FEAT-RCV-012 | [user-stories.md](../06-modules/12-adaptive-recovery/user-stories.md) |
| US-RCV-015 | Nhận thông báo rõ ràng về sự cố, ghế mới, hạn và hành động mặc định | Customer | Phase 4 | FEAT-RCV-013 | [user-stories.md](../06-modules/12-adaptive-recovery/user-stories.md) |
| US-RCV-016 | Chấp nhận hoặc từ chối đề xuất bằng một thao tác | Customer | Phase 4 | FEAT-RCV-014 | [user-stories.md](../06-modules/12-adaptive-recovery/user-stories.md) |
| US-RCV-017 | Tính lại phương án cho khách muốn lựa chọn khác, có giới hạn vòng | Operator | Phase 4 | FEAT-RCV-011, 012, 015 | [user-stories.md](../06-modules/12-adaptive-recovery/user-stories.md) |
| US-RCV-018 | Nhận vé mới ngay sau khi chấp nhận | Customer | Phase 4 | FEAT-RCV-016 | [user-stories.md](../06-modules/12-adaptive-recovery/user-stories.md) |
| US-RCV-019 | Được hoàn tiền đầy đủ khi từ chối | Customer | Phase 4 | FEAT-RCV-017 | [user-stories.md](../06-modules/12-adaptive-recovery/user-stories.md) |
| US-RCV-020 | Xem báo cáo sau sự cố với chỉ số dự kiến vs thực tế | Organizer / Operator | Phase 4 | FEAT-RCV-018 | [user-stories.md](../06-modules/12-adaptive-recovery/user-stories.md) |
| US-RCV-021 | Phân loại sự cố và đặt mức độ nghiêm trọng dựa trên gợi ý của hệ thống | Operator | Phase 4 | FEAT-RCV-002, 019 | [user-stories.md](../06-modules/12-adaptive-recovery/user-stories.md) |
| US-RCV-022 | Phân công người xử lý chính, người phối hợp và ghi tiến độ | Operator | Phase 4 | FEAT-RCV-020 | [user-stories.md](../06-modules/12-adaptive-recovery/user-stories.md) |
| US-RCV-023 | Xem dashboard sự cố của các sự kiện thuộc tổ chức mình | Organizer | Phase 4 | FEAT-RCV-020 | [user-stories.md](../06-modules/12-adaptive-recovery/user-stories.md) |
| US-RCV-024 | Tạm dừng bán vé của suất bị sự cố nghiêm trọng ngay từ màn hình sự cố | Operator | Phase 4 | FEAT-RCV-021 | [user-stories.md](../06-modules/12-adaptive-recovery/user-stories.md) |
| US-RCV-025 | Báo ghế hỏng và bàn giao ghế sang bảo trì sau khi khách đã được đổi chỗ | Venue Manager | Phase 4 | FEAT-RCV-022 | [user-stories.md](../06-modules/12-adaptive-recovery/user-stories.md) |
| US-RCV-026 | Khai báo giảm sức chứa và nhận đề xuất tập ghế phải đóng ít ảnh hưởng nhất | Organizer | Phase 4 | FEAT-RCV-023 | [user-stories.md](../06-modules/12-adaptive-recovery/user-stories.md) |
| US-RCV-027 | Xem số vé, số khách, chi phí bị ảnh hưởng của một thay đổi sơ đồ trước khi gửi… | Organizer | Phase 4 | FEAT-RCV-024 | [user-stories.md](../06-modules/12-adaptive-recovery/user-stories.md) |
| US-RCV-028 | Chuyển suất diễn sang địa điểm mới mà khách được đề xuất vị trí tương đương | Organizer | Phase 4 | FEAT-RCV-025 | [user-stories.md](../06-modules/12-adaptive-recovery/user-stories.md) |
| US-RCV-029 | Khi sự kiện bị hoãn, chọn giữ vé cho lịch mới hoặc hoàn tiền 100% | Customer | Phase 4 | FEAT-RCV-026 | [user-stories.md](../06-modules/12-adaptive-recovery/user-stories.md) |
| US-RCV-030 | Theo dõi lô hoàn tiền và bồi hoàn thêm của một suất bị hủy tại một chỗ | Accountant | Phase 4 | FEAT-RCV-017, 026 | [user-stories.md](../06-modules/12-adaptive-recovery/user-stories.md) |
| US-RCV-031 | Đã thanh toán nhưng chưa có vé thì được cấp vé, ghế tương đương hoặc hoàn tiền | Customer | Phase 4 | FEAT-RCV-027 | [user-stories.md](../06-modules/12-adaptive-recovery/user-stories.md) |
| US-RCV-032 | Xử lý sai lệch dữ liệu đặt vé bằng hành động khắc phục có duyệt và có truy vết | Operator | Phase 4 | FEAT-RCV-028 | [user-stories.md](../06-modules/12-adaptive-recovery/user-stories.md) |
| US-RCV-033 | Yêu cầu một phương án khác nếu ghế đề xuất chưa phù hợp | Customer | Phase 4 | FEAT-RCV-014, 015 | [user-stories.md](../06-modules/12-adaptive-recovery/user-stories.md) |
| US-RCV-034 | Nhận thông báo ngay khi sự cố được xác nhận, trước khi có phương án | Customer | Phase 4 | FEAT-RCV-013 | [user-stories.md](../06-modules/12-adaptive-recovery/user-stories.md) |
| US-RCV-035 | Duyệt phương án và danh sách nâng hạng miễn phí trong hộp duyệt chung | Organizer | Phase 4 | FEAT-RCV-007, 012 | [user-stories.md](../06-modules/12-adaptive-recovery/user-stories.md) |
| US-RCV-036 | Duyệt bồi hoàn vượt ngưỡng và chọn hình thức bồi hoàn theo chính sách | Accountant | Phase 4 | FEAT-RCV-009, 017 | [user-stories.md](../06-modules/12-adaptive-recovery/user-stories.md) |
| US-RCV-037 | Ghi nhận sự cố xảy ra khi suất đang diễn | Operator | Phase 4 | FEAT-RCV-001 | [user-stories.md](../06-modules/12-adaptive-recovery/user-stories.md) |

### MOD-13 LAB — Simulation & Performance Laboratory

| US | Tiêu đề ngắn | Actor | Phase | FEAT | Định nghĩa |
|---|---|---|---|---|---|
| US-LAB-001 | Đăng ký kịch bản kiểm thử có version và ngưỡng cố định | Operator | Phase 5 (bước 1) | FEAT-LAB-001 | [user-stories.md](../06-modules/13-performance-laboratory/user-stories.md) |
| US-LAB-002 | Sinh dataset 50.000 ghế, người dùng và đơn giả bằng seed | Operator | Phase 5 (bước 1) | FEAT-LAB-002 | [user-stories.md](../06-modules/13-performance-laboratory/user-stories.md) |
| US-LAB-003 | Chạy load test ở mức người dùng đồng thời mục tiêu | Operator | Phase 5 (bước 1) | FEAT-LAB-003 | [user-stories.md](../06-modules/13-performance-laboratory/user-stories.md) |
| US-LAB-004 | Chạy stress test tăng dần | Operator | Phase 5 (bước 2) | FEAT-LAB-004 | [user-stories.md](../06-modules/13-performance-laboratory/user-stories.md) |
| US-LAB-005 | Mô phỏng đỉnh mở bán qua waiting room | Operator | Phase 5 (bước 1) | FEAT-LAB-005 | [user-stories.md](../06-modules/13-performance-laboratory/user-stories.md) |
| US-LAB-006 | Chạy soak test nhiều giờ | Operator | Phase 5 (bước 2) | FEAT-LAB-006 | [user-stories.md](../06-modules/13-performance-laboratory/user-stories.md) |
| US-LAB-007 | Cho 10.000 người cùng giữ một ghế và kiểm tra invariant sau đó | Operator | Phase 5 (bước 1) | FEAT-LAB-007 | [user-stories.md](../06-modules/13-performance-laboratory/user-stories.md) |
| US-LAB-008 | Dừng worker hoặc ngắt DB giữa lúc có tải | Operator | Phase 5 (bước 1: 2 loại lỗi; bước 2: đủ… | FEAT-LAB-008 | [user-stories.md](../06-modules/13-performance-laboratory/user-stories.md) |
| US-LAB-009 | Benchmark các thuật toán phân bổ trên cùng dataset và seed | Analyst | Phase 5 (bước 1) | FEAT-LAB-009 | [user-stories.md](../06-modules/13-performance-laboratory/user-stories.md) |
| US-LAB-010 | Theo dõi metric của run trực tiếp | Operator | Phase 5 (bước 1) | FEAT-LAB-010 | [user-stories.md](../06-modules/13-performance-laboratory/user-stories.md) |
| US-LAB-011 | So sánh run với baseline | Analyst | Phase 5 (bước 1) | FEAT-LAB-011 | [user-stories.md](../06-modules/13-performance-laboratory/user-stories.md) |
| US-LAB-012 | Xuất báo cáo có cấu hình máy, dataset, seed, commit và cách quy đổi | Operator | Phase 5 (bước 1) | FEAT-LAB-012 | [user-stories.md](../06-modules/13-performance-laboratory/user-stories.md) |
| US-LAB-013 | Duyệt các run phá hủy trên môi trường dùng chung | Super Admin | Phase 5 (bước 2) | FEAT-LAB-004, 006, 008 | [user-stories.md](../06-modules/13-performance-laboratory/user-stories.md) |
| US-LAB-014 | Khai báo tỷ lệ người mua cá nhân, nhóm, bỏ giỏ hàng, thanh toán thất bại trong… | Operator | Phase 5 (bước 2) | FEAT-LAB-013 | [user-stories.md](../06-modules/13-performance-laboratory/user-stories.md) |
| US-LAB-015 | Chạy cùng workload ở 3–6 mức quy mô trong một run | Operator | Phase 5 (bước 2) | FEAT-LAB-014 | [user-stories.md](../06-modules/13-performance-laboratory/user-stories.md) |
| US-LAB-016 | Hủy một sự kiện tổng hợp có nhiều đơn đã thanh toán và đo luồng hoàn tiền hàng… | Operator | Phase 5 (bước 2) | FEAT-LAB-015 | [user-stories.md](../06-modules/13-performance-laboratory/user-stories.md) |
| US-LAB-017 | Thấy số ghế bán trùng và số giao dịch ghi trùng ngay trong lúc chạy và sau run | Operator | Phase 5 (bước 1) | FEAT-LAB-016 | [user-stories.md](../06-modules/13-performance-laboratory/user-stories.md) |
| US-LAB-018 | Tiêm lỗi khởi động lại server, cổng thanh toán chậm, webhook trùng và tồn đọng… | Operator | Phase 5 (bước 2) | FEAT-LAB-008 | [user-stories.md](../06-modules/13-performance-laboratory/user-stories.md) |
| US-LAB-019 | Xem thông lượng giao dịch nghiệp vụ tách khỏi RPS | Analyst | Phase 5 (bước 2) | FEAT-LAB-010 | [user-stories.md](../06-modules/13-performance-laboratory/user-stories.md) |
| US-LAB-020 | Xuất báo cáo so sánh nhóm run trước và sau một tối ưu | Analyst | Phase 5 (bước 2) | FEAT-LAB-011 | [user-stories.md](../06-modules/13-performance-laboratory/user-stories.md) |
| US-LAB-021 | Sinh dataset có nhiều sự kiện, hạng vé, ghế khóa/bảo trì/để dành và đơn ở nhiều… | Operator | Phase 5 (bước 2) | FEAT-LAB-002 | [user-stories.md](../06-modules/13-performance-laboratory/user-stories.md) |

### MOD-14 OPS — Infrastructure & DevOps

| US | Tiêu đề ngắn | Actor | Phase | FEAT | Định nghĩa |
|---|---|---|---|---|---|
| US-OPS-001 | Môi trường local một lệnh | Developer | Phase 1 | FEAT-OPS-001, 002 | [user-stories.md](../06-modules/14-infrastructure-devops/user-stories.md) |
| US-OPS-002 | PR được kiểm chứng tự động | Developer | Phase 1 | FEAT-OPS-003 | [user-stories.md](../06-modules/14-infrastructure-devops/user-stories.md) |
| US-OPS-003 | Deploy demo có kiểm soát | Tech lead (`infra-admin | Phase 5 | FEAT-OPS-003, 004 | [user-stories.md](../06-modules/14-infrastructure-devops/user-stories.md) |
| US-OPS-004 | Migration an toàn | Developer | Phase 1 | FEAT-OPS-004 | [user-stories.md](../06-modules/14-infrastructure-devops/user-stories.md) |
| US-OPS-005 | Smoke tải trong CI | Developer | Phase 2 | FEAT-OPS-003 | [user-stories.md](../06-modules/14-infrastructure-devops/user-stories.md) |
| US-OPS-006 | Job framework dùng chung | Developer của module Booking | Phase 1 | FEAT-OPS-006, 007 | [user-stories.md](../06-modules/14-infrastructure-devops/user-stories.md) |
| US-OPS-007 | Ops Center: sức khỏe hệ thống | Operator | Phase 2 | FEAT-OPS-009, 011 | [user-stories.md](../06-modules/14-infrastructure-devops/user-stories.md) |
| US-OPS-008 | Retry job DEAD có lý do | Operator | Phase 2 | FEAT-OPS-007 | [user-stories.md](../06-modules/14-infrastructure-devops/user-stories.md) |
| US-OPS-009 | Cảnh báo có runbook | On-call engineer | Phase 2 → Phase 5 | FEAT-OPS-012 | [user-stories.md](../06-modules/14-infrastructure-devops/user-stories.md) |
| US-OPS-010 | Truy vết theo correlation id | On-call engineer | Phase 1 (log) → Phase 5 (trace) | FEAT-OPS-008, 010 | [user-stories.md](../06-modules/14-infrastructure-devops/user-stories.md) |
| US-OPS-011 | Khôi phục đã được diễn tập | Tech lead | Phase 5 | FEAT-OPS-013, 014 | [user-stories.md](../06-modules/14-infrastructure-devops/user-stories.md) |
| US-OPS-012 | Scale-out không đổi code | Infra-admin | Phase 5 | FEAT-OPS-015 | [user-stories.md](../06-modules/14-infrastructure-devops/user-stories.md) |
| US-OPS-013 | Một cửa vào cho 6 portal | Infra-admin | Phase 1 → Phase 5 | FEAT-OPS-016 | [user-stories.md](../06-modules/14-infrastructure-devops/user-stories.md) |
| US-OPS-014 | File đi thẳng vào object storage | Developer của module hỗ trợ (MOD-09 | Phase 1 → Phase 2 | FEAT-OPS-017 | [user-stories.md](../06-modules/14-infrastructure-devops/user-stories.md) |
| US-OPS-015 | Dashboard vận hành cho Operator | Operator | Phase 2 → Phase 5 | FEAT-OPS-018 | [user-stories.md](../06-modules/14-infrastructure-devops/user-stories.md) |
| US-OPS-016 | Chặn script giữ ghế hàng loạt | Operator | Phase 2 → Phase 5 | FEAT-OPS-019 | [user-stories.md](../06-modules/14-infrastructure-devops/user-stories.md) |
| US-OPS-017 | Quản trị phải có 2FA | Super Admin | Phase 1 → Phase 5 | FEAT-ACC-008; FEAT-OPS-020 | [user-stories.md](../06-modules/14-infrastructure-devops/user-stories.md) |
| US-OPS-018 | Audit, idempotency, event log từ Phase 1 | Developer | Phase 1 | FEAT-OPS-021 | [user-stories.md](../06-modules/14-infrastructure-devops/user-stories.md) |
| US-OPS-019 | Tắt nhanh tính năng phụ | Admin | Phase 2 | FEAT-OPS-022 | [user-stories.md](../06-modules/14-infrastructure-devops/user-stories.md) |
| US-OPS-020 | Bảo trì không cắt ngang đợt mở bán | Super Admin | Phase 2 | FEAT-OPS-023 | [user-stories.md](../06-modules/14-infrastructure-devops/user-stories.md) |
| US-OPS-021 | Chỉnh ngưỡng theo benchmark | Super Admin | Phase 2 | FEAT-OPS-024 | [user-stories.md](../06-modules/14-infrastructure-devops/user-stories.md) |
| US-OPS-022 | RTO là số đo thật | Tech lead | Phase 5 | FEAT-OPS-025 | [user-stories.md](../06-modules/14-infrastructure-devops/user-stories.md) |
| US-OPS-023 | Thông báo không mất khi một kênh lỗi | Khách hàng | Phase 1 → Phase 5 | FEAT-OPS-026 | [user-stories.md](../06-modules/14-infrastructure-devops/user-stories.md) |
| US-OPS-024 | Module chỉ cần phát event | Developer của MOD-08 | Phase 1 → Phase 4 | FEAT-OPS-027 | [user-stories.md](../06-modules/14-infrastructure-devops/user-stories.md) |
| US-OPS-025 | Sửa câu chữ không cần deploy | Admin | Phase 1 → Phase 2 | FEAT-OPS-028 | [user-stories.md](../06-modules/14-infrastructure-devops/user-stories.md) |
| US-OPS-026 | Hộp thông báo của tôi | Khách hàng | Phase 1 → Phase 2 | FEAT-OPS-029 | [user-stories.md](../06-modules/14-infrastructure-devops/user-stories.md) |
| US-OPS-027 | Rotate khóa ký không đăng xuất mọi người | Infra-admin | Phase 1 → Phase 5 | FEAT-OPS-001 | [user-stories.md](../06-modules/14-infrastructure-devops/user-stories.md) |
| US-OPS-028 | Index không khóa bảng ghế | Developer | Phase 1 → Phase 2 | FEAT-OPS-004 | [user-stories.md](../06-modules/14-infrastructure-devops/user-stories.md) |
| US-OPS-029 | Backup biết mình thuộc phiên bản nào | Tech lead | Phase 5 | FEAT-OPS-013 | [user-stories.md](../06-modules/14-infrastructure-devops/user-stories.md) |

### MOD-15 GSO — Global Seat Optimization

| US | Tiêu đề ngắn | Actor | Phase | FEAT | Định nghĩa |
|---|---|---|---|---|---|
| US-GSO-001 | Gửi yêu cầu chỗ tốt nhất | Customer | Phase 3 | FEAT-GSO-001, 006, 008 | [user-stories.md](../06-modules/15-global-seat-optimization/user-stories.md) |
| US-GSO-002 | Rút yêu cầu | Customer | Phase 3 | FEAT-GSO-001 | [user-stories.md](../06-modules/15-global-seat-optimization/user-stories.md) |
| US-GSO-003 | Cấu hình batch | Organizer | Phase 3 | FEAT-GSO-001, 004 | [user-stories.md](../06-modules/15-global-seat-optimization/user-stories.md) |
| US-GSO-004 | Phương án hợp lệ cho từng nhóm | Organizer | Phase 3 | FEAT-GSO-002 | [user-stories.md](../06-modules/15-global-seat-optimization/user-stories.md) |
| US-GSO-005 | Tối ưu nhiều nhóm | Organizer | Phase 3 | FEAT-GSO-003 | [user-stories.md](../06-modules/15-global-seat-optimization/user-stories.md) |
| US-GSO-006 | Lấp đầy | Organizer | Phase 3 | FEAT-GSO-004 | [user-stories.md](../06-modules/15-global-seat-optimization/user-stories.md) |
| US-GSO-007 | Doanh thu | Organizer | Phase 3 | FEAT-GSO-005 | [user-stories.md](../06-modules/15-global-seat-optimization/user-stories.md) |
| US-GSO-008 | Không bị tách nhóm | Customer going in a group | Phase 3 | FEAT-GSO-006 | [user-stories.md](../06-modules/15-global-seat-optimization/user-stories.md) |
| US-GSO-009 | Giảm ghế lẻ | Organizer | Phase 3 | FEAT-GSO-007 | [user-stories.md](../06-modules/15-global-seat-optimization/user-stories.md) |
| US-GSO-010 | Đúng ngân sách | Customer | Phase 3 | FEAT-GSO-008 | [user-stories.md](../06-modules/15-global-seat-optimization/user-stories.md) |
| US-GSO-011 | Công bằng | Customer who submitted earlier (or won the draw… | Phase 3 | FEAT-GSO-009 | [user-stories.md](../06-modules/15-global-seat-optimization/user-stories.md) |
| US-GSO-012 | So sánh thuật toán | Analyst | Phase 3 | FEAT-GSO-010 | [user-stories.md](../06-modules/15-global-seat-optimization/user-stories.md) |
| US-GSO-013 | Timeout và fallback | Operator | Phase 3 | FEAT-GSO-011 | [user-stories.md](../06-modules/15-global-seat-optimization/user-stories.md) |
| US-GSO-014 | Duyệt và commit | Organizer | Phase 3 | FEAT-GSO-012 | [user-stories.md](../06-modules/15-global-seat-optimization/user-stories.md) |
| US-GSO-015 | Xem và xác nhận kết quả | Customer | Phase 3 | FEAT-GSO-013 | [user-stories.md](../06-modules/15-global-seat-optimization/user-stories.md) |
| US-GSO-016 | Giới hạn solver | Super Admin | Phase 3 | FEAT-GSO-011 | [user-stories.md](../06-modules/15-global-seat-optimization/user-stories.md) |
| US-GSO-017 | Giám sát và hủy | Operator | Phase 3 | FEAT-GSO-003, 012 | [user-stories.md](../06-modules/15-global-seat-optimization/user-stories.md) |
| US-GSO-018 | Phân tích kho ghế trống | Organizer | Phase 3 | FEAT-GSO-014 | [user-stories.md](../06-modules/15-global-seat-optimization/user-stories.md) |
| US-GSO-019 | Phân tích nhu cầu theo nhóm | Analyst | Phase 3 | FEAT-GSO-015 | [user-stories.md](../06-modules/15-global-seat-optimization/user-stories.md) |
| US-GSO-020 | Phục vụ nhiều khách và nhiều nhóm ngồi cạnh nhau nhất | Organizer | Phase 3 | FEAT-GSO-004, 006 | [user-stories.md](../06-modules/15-global-seat-optimization/user-stories.md) |
| US-GSO-021 | Cân bằng lấp đầy giữa các khu | Organizer | Phase 3 | FEAT-GSO-016 | [user-stories.md](../06-modules/15-global-seat-optimization/user-stories.md) |
| US-GSO-022 | Hồ sơ trọng số mục tiêu | Organizer | Phase 3 | FEAT-GSO-017 | [user-stories.md](../06-modules/15-global-seat-optimization/user-stories.md) |
| US-GSO-023 | Chạy thử trước khi áp dụng | Organizer | Phase 3 | FEAT-GSO-018 | [user-stories.md](../06-modules/15-global-seat-optimization/user-stories.md) |
| US-GSO-024 | Đánh giá kết quả tối ưu | Operator | Phase 3 | FEAT-GSO-019 | [user-stories.md](../06-modules/15-global-seat-optimization/user-stories.md) |
| US-GSO-025 | So sánh chiến lược | Analyst | Phase 3 | FEAT-GSO-010 | [user-stories.md](../06-modules/15-global-seat-optimization/user-stories.md) |
| US-GSO-026 | Ghế đã mua/đang giữ không bị di chuyển | Customer who already paid or is holding seats | Phase 3 | FEAT-GSO-002, 003, 012 | [user-stories.md](../06-modules/15-global-seat-optimization/user-stories.md) |
| US-GSO-027 | Doanh thu theo chính sách | Organizer | Phase 3 | FEAT-GSO-005 | [user-stories.md](../06-modules/15-global-seat-optimization/user-stories.md) |
| US-GSO-028 | Ghế lẻ đo thống nhất với MOD-17 | Organizer | Phase 3 | FEAT-GSO-007 | [user-stories.md](../06-modules/15-global-seat-optimization/user-stories.md) |

### MOD-16 FAE — Fair Access Engine

| US | Tiêu đề ngắn | Actor | Phase | FEAT | Định nghĩa |
|---|---|---|---|---|---|
| US-FAE-001 | Khách vào phòng chờ sớm hơn được vào mua trước, hòa giờ thì phân xử tất định | Customer | Phase 4 | FEAT-FAE-001 | [user-stories.md](../06-modules/16-fair-access-engine/user-stories.md) |
| US-FAE-002 | Đăng ký bốc thăm 1 lần, chọn 1–6 vé | Customer | Phase 4 | FEAT-FAE-002 | [user-stories.md](../06-modules/16-fair-access-engine/user-stories.md) |
| US-FAE-003 | Tự tái lập kết quả bốc thăm bằng seed đã công bố | Customer | Phase 4 | FEAT-FAE-002, 011 | [user-stories.md](../06-modules/16-fair-access-engine/user-stories.md) |
| US-FAE-004 | Lottery có trọng số giới hạn, công khai | Organizer | Phase 4 | FEAT-FAE-003 | [user-stories.md](../06-modules/16-fair-access-engine/user-stories.md) |
| US-FAE-005 | Cửa sổ ngẫu nhiên hóa, vào lại không đổi thứ tự | Customer | Phase 4 | FEAT-FAE-004 | [user-stories.md](../06-modules/16-fair-access-engine/user-stories.md) |
| US-FAE-006 | Lớp ưu tiên có xác minh, khách phổ thông không bị bỏ đói | Customer cần hỗ trợ tiếp cận | Phase 4 | FEAT-FAE-005 | [user-stories.md](../06-modules/16-fair-access-engine/user-stories.md) |
| US-FAE-007 | Quota theo cohort, phần dư trả về chung đúng giờ | Organizer | Phase 4 | FEAT-FAE-006 | [user-stories.md](../06-modules/16-fair-access-engine/user-stories.md) |
| US-FAE-008 | Hybrid tối đa 3 stage | Organizer | Phase 4 | FEAT-FAE-007 | [user-stories.md](../06-modules/16-fair-access-engine/user-stories.md) |
| US-FAE-009 | Cấu hình rồi khóa trước giờ mở bán (SOD-07) | Organizer | Phase 4 | FEAT-FAE-008 | [user-stories.md](../06-modules/16-fair-access-engine/user-stories.md) |
| US-FAE-010 | Tạm dừng khẩn cấp, có audit | Operator | Phase 4 | FEAT-FAE-008 | [user-stories.md](../06-modules/16-fair-access-engine/user-stories.md) |
| US-FAE-011 | Mô phỏng tái lập qua MOD-19 | Analyst | Phase 4 | FEAT-FAE-009 | [user-stories.md](../06-modules/16-fair-access-engine/user-stories.md) |
| US-FAE-012 | Jain's index, tỉ lệ thành công, ẩn cohort nhỏ | Analyst | Phase 4 | FEAT-FAE-010 | [user-stories.md](../06-modules/16-fair-access-engine/user-stories.md) |
| US-FAE-013 | Audit đầy đủ, Admin không sửa được kết quả | Admin | Phase 4 | FEAT-FAE-011 | [user-stories.md](../06-modules/16-fair-access-engine/user-stories.md) |
| US-FAE-014 | Loại entry gian lận trước khi bốc thăm | Operator | Phase 4 | FEAT-FAE-002, 011 | [user-stories.md](../06-modules/16-fair-access-engine/user-stories.md) |
| US-FAE-015 | Khách xem hạn mức còn lại theo suất/sự kiện/số đơn trước khi chọn ghế | Customer | Phase 4 | FEAT-FAE-012 | [user-stories.md](../06-modules/16-fair-access-engine/user-stories.md) |
| US-FAE-016 | Giới hạn tích lũy qua nhiều đơn, khóa khi mở bán | Organizer | Phase 4 | FEAT-FAE-012 | [user-stories.md](../06-modules/16-fair-access-engine/user-stories.md) |
| US-FAE-017 | Giới hạn hold đồng thời, số lần giữ ghế trong cửa sổ, số phiên mua song song | Organizer | Phase 4 | FEAT-FAE-013 | [user-stories.md](../06-modules/16-fair-access-engine/user-stories.md) |
| US-FAE-018 | Quyền mua theo hạng hội viên/danh sách, không chuyển nhượng, nối với quota | Organizer | Phase 4 | FEAT-FAE-006, 014 | [user-stories.md](../06-modules/16-fair-access-engine/user-stories.md) |
| US-FAE-019 | Năm bộ phát hiện theo luật, tín hiệu có bằng chứng | Operator | Phase 4 | FEAT-FAE-015 | [user-stories.md](../06-modules/16-fair-access-engine/user-stories.md) |
| US-FAE-020 | Điểm 0–100, mức, top lý do, phát `access.risk.flagged` | Operator | Phase 4 | FEAT-FAE-015, 016 | [user-stories.md](../06-modules/16-fair-access-engine/user-stories.md) |
| US-FAE-021 | Xác minh bổ sung (OTP, thử thách) rồi được tiếp tục | Customer | Phase 4 | FEAT-FAE-017 | [user-stories.md](../06-modules/16-fair-access-engine/user-stories.md) |
| US-FAE-022 | Hạn chế tạm có thời hạn, phạm vi, không ảnh hưởng vé đã phát hành | Operator | Phase 4 | FEAT-FAE-017 | [user-stories.md](../06-modules/16-fair-access-engine/user-stories.md) |
| US-FAE-023 | Gửi khiếu nại, theo dõi, xem xét lại một lần | Customer | Phase 4 | FEAT-FAE-018 | [user-stories.md](../06-modules/16-fair-access-engine/user-stories.md) |
| US-FAE-024 | Người xét khác người ra quyết định; chấp nhận → gỡ hạn chế, ghi nhận cảnh báo… | Operator | Phase 4 | FEAT-FAE-018 | [user-stories.md](../06-modules/16-fair-access-engine/user-stories.md) |
| US-FAE-025 | Một vị trí mỗi cụm danh tính; quyền truy cập không dùng lại | Customer | Phase 4 | FEAT-FAE-019 | [user-stories.md](../06-modules/16-fair-access-engine/user-stories.md) |
| US-FAE-026 | So sánh 2–6 chính sách đã đóng/run mô phỏng | Analyst | Phase 4 | FEAT-FAE-010, 020 | [user-stories.md](../06-modules/16-fair-access-engine/user-stories.md) |
| US-FAE-027 | Phân bố vé, Gini, top 1%, tỷ lệ từ chối, cảnh báo nhầm, thời gian chờ trung bình | Analyst | Phase 4 | FEAT-FAE-010 | [user-stories.md](../06-modules/16-fair-access-engine/user-stories.md) |
| US-FAE-028 | Trang quy tắc công khai có phiên bản; pre-queue bốc thăm thứ tự | Customer | Phase 4 | FEAT-FAE-004, 008 | [user-stories.md](../06-modules/16-fair-access-engine/user-stories.md) |

### MOD-17 FRG — Predictive Seat Fragmentation

| US | Tiêu đề ngắn | Actor | Phase | FEAT | Định nghĩa |
|---|---|---|---|---|---|
| US-FRG-001 | Xem cụm ghế trống theo khu và hàng | Analyst | Phase 3 | FEAT-FRG-001 | [user-stories.md](../06-modules/17-predictive-seat-fragmentation/user-stories.md) |
| US-FRG-002 | Thấy danh sách ghế lẻ | Organizer | Phase 3 | FEAT-FRG-002 | [user-stories.md](../06-modules/17-predictive-seat-fragmentation/user-stories.md) |
| US-FRG-003 | Phân tích phân bố quy mô nhóm | Analyst | Phase 3 | FEAT-FRG-003 | [user-stories.md](../06-modules/17-predictive-seat-fragmentation/user-stories.md) |
| US-FRG-004 | Biết cụm nào khó bán | Organizer | Phase 3 | FEAT-FRG-004 | [user-stories.md](../06-modules/17-predictive-seat-fragmentation/user-stories.md) |
| US-FRG-005 | Ước tính doanh thu có nguy cơ mất | Organizer (or Accountant | Phase 3 | FEAT-FRG-005 | [user-stories.md](../06-modules/17-predictive-seat-fragmentation/user-stories.md) |
| US-FRG-006 | What-if tác động của một lượt đặt | Analyst | Phase 3 | FEAT-FRG-006 | [user-stories.md](../06-modules/17-predictive-seat-fragmentation/user-stories.md) |
| US-FRG-007 | Heatmap rủi ro trong Operations Center | Operator | Phase 3 | FEAT-FRG-007 | [user-stories.md](../06-modules/17-predictive-seat-fragmentation/user-stories.md) |
| US-FRG-008 | Nhận và xử lý đề xuất | Organizer | Phase 3 | FEAT-FRG-008 | [user-stories.md](../06-modules/17-predictive-seat-fragmentation/user-stories.md) |
| US-FRG-009 | Cấu hình ngưỡng phân mảnh cho sự kiện | Organizer | Phase 3 | FEAT-FRG-001, 002, 007 | [user-stories.md](../06-modules/17-predictive-seat-fragmentation/user-stories.md) |
| US-FRG-010 | Xuất báo cáo phân mảnh | Analyst | Phase 3 | FEAT-FRG-005 | [user-stories.md](../06-modules/17-predictive-seat-fragmentation/user-stories.md) |
| US-FRG-011 | Phân tích ngay sau sự cố đóng khu ghế | Operator | Phase 3 | FEAT-FRG-001 | [user-stories.md](../06-modules/17-predictive-seat-fragmentation/user-stories.md) |
| US-FRG-012 | Biết còn phục vụ được nhóm mấy người | Organizer | Phase 3 | FEAT-FRG-001, 009 | [user-stories.md](../06-modules/17-predictive-seat-fragmentation/user-stories.md) |
| US-FRG-013 | Nhận cảnh báo khu vực sắp vụn | Operator | Phase 3 | FEAT-FRG-001, 004, 009, 010 | [user-stories.md](../06-modules/17-predictive-seat-fragmentation/user-stories.md) |
| US-FRG-014 | Ưu tiên phương án giữ chỗ cho nhóm sau | Organizer | Phase 3 | FEAT-FRG-006, 011 | [user-stories.md](../06-modules/17-predictive-seat-fragmentation/user-stories.md) |
| US-FRG-015 | Đo hiệu quả trước và sau tối ưu | Analyst | Phase 3 | FEAT-FRG-012 | [user-stories.md](../06-modules/17-predictive-seat-fragmentation/user-stories.md) |
| US-FRG-016 | Dự báo nhu cầu theo nhóm | Organizer | Phase 3 (mô hình MOD-11: Phase 5) | FEAT-FRG-003, 009 | [user-stories.md](../06-modules/17-predictive-seat-fragmentation/user-stories.md) |
| US-FRG-017 | Xem phân mảnh theo khu vực và hàng bị chia | Operator | Phase 3 | FEAT-FRG-001, 002, 007 | [user-stories.md](../06-modules/17-predictive-seat-fragmentation/user-stories.md) |

### MOD-18 REC — Explainable Seat Recommendation

| US | Tiêu đề ngắn | Actor | Phase | FEAT | Định nghĩa |
|---|---|---|---|---|---|
| US-REC-001 | Lưu sở thích chỗ ngồi | Customer | Phase 3 | FEAT-REC-001 | [user-stories.md](../06-modules/18-explainable-recommendation/user-stories.md) |
| US-REC-002 | Tùy chỉnh mức ưu tiên | Customer | Phase 3 | FEAT-REC-002 | [user-stories.md](../06-modules/18-explainable-recommendation/user-stories.md) |
| US-REC-003 | Tạo preset trọng số | Analyst | Phase 3 | FEAT-REC-002 | [user-stories.md](../06-modules/18-explainable-recommendation/user-stories.md) |
| US-REC-004 | Xem danh sách phương án đã xếp hạng | Customer | Phase 3 | FEAT-REC-003 | [user-stories.md](../06-modules/18-explainable-recommendation/user-stories.md) |
| US-REC-005 | Nhận 5 phương án tốt nhất cho nhóm | Customer buying for 4 people | Phase 3 | FEAT-REC-004 | [user-stories.md](../06-modules/18-explainable-recommendation/user-stories.md) |
| US-REC-006 | Xem điểm từng tiêu chí | Customer | Phase 3 | FEAT-REC-005 | [user-stories.md](../06-modules/18-explainable-recommendation/user-stories.md) |
| US-REC-007 | Hiểu "vì sao ghế này được đề xuất" | Customer | Phase 3 | FEAT-REC-006 | [user-stories.md](../06-modules/18-explainable-recommendation/user-stories.md) |
| US-REC-008 | So sánh phương án | Customer | Phase 3 | FEAT-REC-007 | [user-stories.md](../06-modules/18-explainable-recommendation/user-stories.md) |
| US-REC-009 | Gợi ý luôn cập nhật | Customer | Phase 3 | FEAT-REC-008 | [user-stories.md](../06-modules/18-explainable-recommendation/user-stories.md) |
| US-REC-010 | Đánh giá hiệu quả gợi ý (Phase 5) | Analyst | Phase 5 (đánh giá offline cần MOD-13… | FEAT-REC-005 | [user-stories.md](../06-modules/18-explainable-recommendation/user-stories.md) |
| US-REC-011 | Tắt gợi ý khi quá tải | Operator | Phase 3 | FEAT-REC-004 | [user-stories.md](../06-modules/18-explainable-recommendation/user-stories.md) |
| US-REC-012 | Gợi ý cho khách cần hỗ trợ tiếp cận | Customer using a wheelchair | Phase 3 | FEAT-REC-001, 003 | [user-stories.md](../06-modules/18-explainable-recommendation/user-stories.md) |
| US-REC-013 | Duyệt preset cho sự kiện của tổ chức | Organizer | Phase 3 | FEAT-REC-002 | [user-stories.md](../06-modules/18-explainable-recommendation/user-stories.md) |
| US-REC-014 | Khách vãng lai thử gợi ý | Guest | Phase 3 | FEAT-REC-004 | [user-stories.md](../06-modules/18-explainable-recommendation/user-stories.md) |
| US-REC-015 | Hiểu điểm mạnh từng tiêu chí bằng con số thực | Customer buying 4 tickets with a 5.000.000đ budget | Phase 3 | FEAT-REC-006 | [user-stories.md](../06-modules/18-explainable-recommendation/user-stories.md) |
| US-REC-016 | Biết vì sao không có ghế phù hợp | Customer | Phase 3 | FEAT-REC-009 | [user-stories.md](../06-modules/18-explainable-recommendation/user-stories.md) |
| US-REC-017 | So sánh ưu nhược điểm và khoảng cách thực | Customer | Phase 3 | FEAT-REC-007 | [user-stories.md](../06-modules/18-explainable-recommendation/user-stories.md) |
| US-REC-018 | Đổi mức ưu tiên và tính lại ngay | Customer comparing options | Phase 3 | FEAT-REC-010 | [user-stories.md](../06-modules/18-explainable-recommendation/user-stories.md) |
| US-REC-019 | Thử tăng ngân sách | Customer | Phase 3 | FEAT-REC-011 | [user-stories.md](../06-modules/18-explainable-recommendation/user-stories.md) |
| US-REC-020 | Thử ngồi xa hơn để tiết kiệm | Customer on a budget | Phase 3 | FEAT-REC-011 | [user-stories.md](../06-modules/18-explainable-recommendation/user-stories.md) |
| US-REC-021 | Thử tách nhóm thành hai | Customer with a group of 6 | Phase 3 | FEAT-REC-011 | [user-stories.md](../06-modules/18-explainable-recommendation/user-stories.md) |
| US-REC-022 | Thử suất diễn khác | Customer flexible on date | Phase 3 | FEAT-REC-011 | [user-stories.md](../06-modules/18-explainable-recommendation/user-stories.md) |
| US-REC-023 | Xem nhật ký giải thích đã bút danh hóa | Analyst (or Organizer for own events | Phase 3 | FEAT-REC-005 | [user-stories.md](../06-modules/18-explainable-recommendation/user-stories.md) |

### MOD-19 TWN — Event Digital Twin

| US | Tiêu đề ngắn | Actor | Phase | FEAT | Định nghĩa |
|---|---|---|---|---|---|
| US-TWN-001 | Tạo kịch bản mô phỏng từ suất diễn của tôi | Organizer | Phase 5 | FEAT-TWN-001 | [user-stories.md](../06-modules/19-event-digital-twin/user-stories.md) |
| US-TWN-002 | Cấu hình tỷ lệ khách lẻ/nhóm/VIP và độ nhạy giá/vị trí | Analyst | Phase 5 | FEAT-TWN-002 | [user-stories.md](../06-modules/19-event-digital-twin/user-stories.md) |
| US-TWN-003 | Chạy mô phỏng mở bán và xem lấp đầy, ghế lẻ, chuyển đổi | Organizer | Phase 5 | FEAT-TWN-003 | [user-stories.md](../06-modules/19-event-digital-twin/user-stories.md) |
| US-TWN-004 | Mô phỏng tốc độ admission của phòng chờ | Operator | Phase 5 | FEAT-TWN-004 | [user-stories.md](../06-modules/19-event-digital-twin/user-stories.md) |
| US-TWN-005 | Xem doanh thu mô phỏng theo hạng vé và thời gian | Organizer | Phase 5 | FEAT-TWN-005 | [user-stories.md](../06-modules/19-event-digital-twin/user-stories.md) |
| US-TWN-006 | Lập lịch thay đổi giá trong mô phỏng | Analyst | Phase 5 | FEAT-TWN-006 | [user-stories.md](../06-modules/19-event-digital-twin/user-stories.md) |
| US-TWN-007 | Tiêm sự cố (đóng khu vực ghế, Redis down, DB quá tải…) vào mô phỏng | Operator | Phase 5 | FEAT-TWN-007 | [user-stories.md](../06-modules/19-event-digital-twin/user-stories.md) |
| US-TWN-008 | Mô phỏng một sơ đồ nháp | Venue Manager | Phase 5 | FEAT-TWN-008 | [user-stories.md](../06-modules/19-event-digital-twin/user-stories.md) |
| US-TWN-009 | Đổi tốc độ mô phỏng (1×…MAX) | Analyst | Phase 5 | FEAT-TWN-009 | [user-stories.md](../06-modules/19-event-digital-twin/user-stories.md) |
| US-TWN-010 | Tạm dừng và tiếp tục mô phỏng | Analyst | Phase 5 | FEAT-TWN-010 | [user-stories.md](../06-modules/19-event-digital-twin/user-stories.md) |
| US-TWN-011 | Chạy lại run với cùng seed và được kết quả y hệt | Analyst | Phase 5 | FEAT-TWN-011 | [user-stories.md](../06-modules/19-event-digital-twin/user-stories.md) |
| US-TWN-012 | So sánh 2–4 kịch bản cạnh nhau | Organizer | Phase 5 | FEAT-TWN-012 | [user-stories.md](../06-modules/19-event-digital-twin/user-stories.md) |
| US-TWN-013 | Thay một tham số và xem chênh lệch so với baseline | Analyst | Phase 5 | FEAT-TWN-013 | [user-stories.md](../06-modules/19-event-digital-twin/user-stories.md) |
| US-TWN-014 | Xuất báo cáo mô phỏng | Organizer | Phase 5 | FEAT-TWN-014 | [user-stories.md](../06-modules/19-event-digital-twin/user-stories.md) |
| US-TWN-015 | Dry-run phương án phục hồi trước khi gửi duyệt | Operator | Phase 5 | FEAT-TWN-007 | [user-stories.md](../06-modules/19-event-digital-twin/user-stories.md) |
| US-TWN-016 | Sinh một tập khách hàng giả lập có quy mô và phân phối ngân sách, cỡ nhóm, hạng… | Analyst | Phase 5 | FEAT-TWN-015 | [user-stories.md](../06-modules/19-event-digital-twin/user-stories.md) |
| US-TWN-017 | Mô phỏng mở thêm ghế để dành hoặc rút bớt ghế khỏi bán | Organizer | Phase 5 | FEAT-TWN-016 | [user-stories.md](../06-modules/19-event-digital-twin/user-stories.md) |
| US-TWN-018 | So sánh chiến lược phân bổ ghế (khách tự chọn, đề xuất, tối ưu toàn cục) | Organizer | Phase 5 | FEAT-TWN-017 | [user-stories.md](../06-modules/19-event-digital-twin/user-stories.md) |
| US-TWN-019 | Thấy doanh thu ròng sau chi phí và tác động tới khách (thời gian chờ, không mua… | Organizer | Phase 5 | FEAT-TWN-018 | [user-stories.md](../06-modules/19-event-digital-twin/user-stories.md) |
| US-TWN-020 | Chạy lặp một kịch bản với nhiều seed và xem khả năng vượt ngưỡng rủi ro | Analyst | Phase 5 | FEAT-TWN-019 | [user-stories.md](../06-modules/19-event-digital-twin/user-stories.md) |
| US-TWN-021 | Hệ thống xếp hạng các kịch bản theo trọng số và ràng buộc của tôi kèm giải thích | Organizer | Phase 5 | FEAT-TWN-020 | [user-stories.md](../06-modules/19-event-digital-twin/user-stories.md) |
| US-TWN-022 | Xem lại toàn bộ lịch sử mô phỏng và quyết định của sự kiện | Organizer | Phase 5 | FEAT-TWN-021 | [user-stories.md](../06-modules/19-event-digital-twin/user-stories.md) |
| US-TWN-023 | Gửi cấu hình đã được đề xuất sang sự kiện thật để phê duyệt | Organizer | Phase 5 | FEAT-TWN-022 | [user-stories.md](../06-modules/19-event-digital-twin/user-stories.md) |
| US-TWN-024 | Bản sao số tự chép cấu hình sự kiện, sơ đồ, giá và cấu hình mở bán hiện hành | Organizer | Phase 5 | FEAT-TWN-001 | [user-stories.md](../06-modules/19-event-digital-twin/user-stories.md) |
| US-TWN-025 | Mô phỏng hủy/hoãn suất diễn và lượng hoàn tiền phát sinh | Organizer | Phase 5 | FEAT-TWN-007 | [user-stories.md](../06-modules/19-event-digital-twin/user-stories.md) |
| US-TWN-026 | Mô phỏng các chính sách hàng đợi (FIFO, lottery, time window, quota…) và tỷ lệ… | Operator | Phase 5 | FEAT-TWN-002, 004 | [user-stories.md](../06-modules/19-event-digital-twin/user-stories.md) |

### MOD-20 TTM — Transaction Time Machine

| US | Tiêu đề ngắn | Actor | Phase | FEAT | Định nghĩa |
|---|---|---|---|---|---|
| US-TTM-001 | Xem timeline mọi event của một đơn hàng và các giao dịch liên quan | Operator | Phase 5 | FEAT-TTM-001 | [user-stories.md](../06-modules/20-transaction-time-machine/user-stories.md) |
| US-TTM-002 | Tìm giao dịch theo paymentId/refundId | Accountant | Phase 5 | FEAT-TTM-002 | [user-stories.md](../06-modules/20-transaction-time-machine/user-stories.md) |
| US-TTM-003 | Tạo snapshot trạng thái | Operator | Phase 5 | FEAT-TTM-003 | [user-stories.md](../06-modules/20-transaction-time-machine/user-stories.md) |
| US-TTM-004 | Xem trạng thái ghế/đơn tại một thời điểm quá khứ | Operator | Phase 5 | FEAT-TTM-004 | [user-stories.md](../06-modules/20-transaction-time-machine/user-stories.md) |
| US-TTM-005 | So sánh trạng thái tái dựng với dữ liệu hiện tại | Operator | Phase 5 | FEAT-TTM-005 | [user-stories.md](../06-modules/20-transaction-time-machine/user-stories.md) |
| US-TTM-006 | Replay event của một suất diễn trong sandbox | Operator | Phase 5 | FEAT-TTM-006 | [user-stories.md](../06-modules/20-transaction-time-machine/user-stories.md) |
| US-TTM-007 | Ghi kết luận nguyên nhân gốc kèm bằng chứng | Operator | Phase 5 | FEAT-TTM-006, 007 | [user-stories.md](../06-modules/20-transaction-time-machine/user-stories.md) |
| US-TTM-008 | Xem trace phân tán của giao dịch | Operator | Phase 5 | FEAT-TTM-008 | [user-stories.md](../06-modules/20-transaction-time-machine/user-stories.md) |
| US-TTM-009 | Thử "nếu… thì…" trên sandbox | Operator | Phase 5 | FEAT-TTM-006, 009 | [user-stories.md](../06-modules/20-transaction-time-machine/user-stories.md) |
| US-TTM-010 | Đề xuất giao dịch bù trừ qua API module sở hữu | Operator | Phase 5 | FEAT-TTM-010 | [user-stories.md](../06-modules/20-transaction-time-machine/user-stories.md) |
| US-TTM-011 | Duyệt bù trừ tài chính do người khác đề xuất | Accountant | Phase 5 | FEAT-TTM-010 | [user-stories.md](../06-modules/20-transaction-time-machine/user-stories.md) |
| US-TTM-012 | Xem lịch sử phục hồi toàn nền tảng | Admin | Phase 5 | FEAT-TTM-011 | [user-stories.md](../06-modules/20-transaction-time-machine/user-stories.md) |
| US-TTM-013 | Tra cứu và xuất audit trail | Super Admin | Phase 5 | FEAT-TTM-012 | [user-stories.md](../06-modules/20-transaction-time-machine/user-stories.md) |
| US-TTM-014 | Mở PII của một bản ghi có lý do và thời hạn | Operator / Admin | Phase 5 | FEAT-TTM-002, 012 | [user-stories.md](../06-modules/20-transaction-time-machine/user-stories.md) |
| US-TTM-015 | Xem 10 nhóm lịch sử (ghế, hold, đơn, thanh toán, phát hành vé, chuyển nhượng… | Operator | Phase 5 | FEAT-TTM-013 | [user-stories.md](../06-modules/20-transaction-time-machine/user-stories.md) |
| US-TTM-016 | Biết ai đang giữ ghế, giá, phiên bản sơ đồ và chính sách tại thời điểm sự cố | Operator | Phase 5 | FEAT-TTM-014 | [user-stories.md](../06-modules/20-transaction-time-machine/user-stories.md) |
| US-TTM-017 | Đối chiếu ghế ↔ đơn ↔ thanh toán ↔ vé của một suất diễn và lần theo một mục đối… | Accountant | Phase 5 | FEAT-TTM-015 | [user-stories.md](../06-modules/20-transaction-time-machine/user-stories.md) |
| US-TTM-018 | Mô phỏng lại một giao dịch trong môi trường cô lập | Operator | Phase 5 | FEAT-TTM-016 | [user-stories.md](../06-modules/20-transaction-time-machine/user-stories.md) |
| US-TTM-019 | Thấy giao dịch hỏng ở bước nào và đã thử lại mấy lần | Operator | Phase 5 | FEAT-TTM-001, 017 | [user-stories.md](../06-modules/20-transaction-time-machine/user-stories.md) |
| US-TTM-020 | Biết còn bao nhiêu giao dịch khác bị cùng lỗi | Operator | Phase 5 | FEAT-TTM-017, 018 | [user-stories.md](../06-modules/20-transaction-time-machine/user-stories.md) |
| US-TTM-021 | Mở hồ sơ điều tra từ khiếu nại và xuất báo cáo khi kết luận | Operator | Phase 5 | FEAT-TTM-019 | [user-stories.md](../06-modules/20-transaction-time-machine/user-stories.md) |
| US-TTM-022 | Tra timeline theo Event ID, Session ID (suất diễn) và Seat ID | Operator | Phase 5 | FEAT-TTM-001, 002 | [user-stories.md](../06-modules/20-transaction-time-machine/user-stories.md) |
| US-TTM-023 | So sánh trạng thái trước và sau một thao tác cụ thể | Admin | Phase 5 | FEAT-TTM-004, 005 | [user-stories.md](../06-modules/20-transaction-time-machine/user-stories.md) |
| US-TTM-024 | Xem bản ghi audit kèm dữ liệu trước/sau và lịch sử phê duyệt | Super Admin | Phase 5 | FEAT-TTM-012 | [user-stories.md](../06-modules/20-transaction-time-machine/user-stories.md) |
| US-TTM-025 | Duyệt giao dịch bù trừ trong hộp duyệt chung của engine phê duyệt | Accountant | Phase 5 | FEAT-TTM-010 | [user-stories.md](../06-modules/20-transaction-time-machine/user-stories.md) |

## 3. Liên kết

[Functional Requirements](functional-requirements.md) · [Use Case Catalog](use-case-catalog.md) · [Acceptance Criteria](acceptance-criteria.md) · [Product Backlog](../17-planning/product-backlog.md) · [Roadmap 5 phase](../17-planning/roadmap.md)

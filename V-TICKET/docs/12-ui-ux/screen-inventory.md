# Screen Inventory — V-TICKET 2.0

> Bảng tổng hợp **toàn bộ màn hình `SCR-<CODE>-NNN`** được định nghĩa trong `ui-ux.md` của 20 module, theo 6 portal của đặc tả v2 ([spec-v2-mapping §7](../04-requirements/spec-v2-mapping.md#7-sáu-portal-mục-viii)).
> File này **chỉ tham chiếu** — định nghĩa gốc (layout, components, states, APIs) nằm tại module sở hữu. Mọi màn hình đang hiệu lực: **⬜ Not Started (Planned)**; [bản mẫu tương tác](prototype.html) minh họa luồng ưu tiên, chưa triển khai các màn hình trong ứng dụng.
> **Các bảng giữa cặp chú thích `GEN` được sinh bằng script** đọc bảng danh mục đầu mỗi `06-modules/*/ui-ux.md` và ma trận PERM trong `06-modules/*/roles-permissions.md` (sinh ngày 20/12/2026, sau đợt đồng bộ đặc tả v2). Khi module đổi màn hình hoặc quyền: chạy lại script, không sửa tay các bảng này.

## 1. Tổng quan số liệu

<!-- GEN:inv-summary:start -->
| Chỉ số | Giá trị |
|---|---|
| Tổng số mã SCR định nghĩa trong 20 `ui-ux.md` | **321** |
| Đang hiệu lực (⬜ Planned) | 314 |
| Deprecated (ADR-014), giữ để tra cứu | 7 (SCR-EVT-010, SCR-PRC-004, SCR-PRC-005, SCR-PRC-009, SCR-PRC-011, SCR-AIM-006, SCR-LAB-010) |
| Thành phần nhúng (modal, drawer, panel, tab, component — không phải trang độc lập) | 24 |
| Màn hình dùng ở nhiều portal (route chính, route phụ hoặc alias) | 47 |
| Màn hình đang hiệu lực theo phase | Phase 1: 73 · Phase 2: 81 · Phase 3: 38 · Phase 4: 64 · Phase 5: 58 |
| Route sai portal (prefix route không thuộc portal khai báo — D14) | **0** |
| Route dùng prefix đã bỏ (D14) trong màn hình đang hiệu lực | **0** |
| Cặp (màn hình, role) mà role bị Deny toàn module trong `roles-permissions.md` | **0** |
<!-- GEN:inv-summary:end -->

### 1.1. Số màn hình theo portal

Portal chính = portal đầu tiên trong cột Portal của module. Cột thứ tư đếm mọi màn hình có ít nhất một route (route chính, route phụ hoặc alias) thuộc prefix của portal, nên tổng cột này lớn hơn số màn hình.

<!-- GEN:inv-portal:start -->
| Portal | Prefix | Màn hình (portal chính) | Màn hình có mặt ở portal (kể cả route phụ/alias) | Tài liệu |
|---|---|---|---|---|
| Customer Portal | `/` | 76 | 76 | [customer-portal.md](customer-portal.md) |
| Organizer Portal | `/organizer` | 86 | 103 | [organizer-portal.md](organizer-portal.md) |
| Staff Portal | `/staff` | 5 | 7 | [staff-portal.md](staff-portal.md) |
| Finance Portal | `/finance` | 25 | 31 | [finance-portal.md](finance-portal.md) |
| Operations Center | `/ops` | 85 | 112 | [operations-center.md](operations-center.md) |
| Admin Portal | `/admin` | 36 | 46 | [administration-portal.md](administration-portal.md) |
| (theo màn hình gốc) | — | 1 (SCR-TWN-008) | — | [design-system.md](design-system.md) |
| **Tổng (đang hiệu lực)** | | **314** | | |
<!-- GEN:inv-portal:end -->

### 1.2. Số màn hình theo module

Phase của module theo [spec-v2-mapping §2](../04-requirements/spec-v2-mapping.md#2-ưu-tiên-5-phase-thay-cho-mvpp1p2).

<!-- GEN:inv-module:start -->
| Module | Phase | Số SCR | Deprecated | Phân bố theo portal chính |
|---|---|---|---|---|
| [MOD-01 ACC](../06-modules/01-account-identity/ui-ux.md) | Phase 1 | 32 | 0 | Customer 15 · Admin 10 · Organizer 5 · Finance 1 · Ops 1 |
| [MOD-02 EVT](../06-modules/02-event-management/ui-ux.md) | Phase 1 | 26 | 1 | Organizer 16 · Customer 4 · Admin 3 · Ops 1 · Finance 1 |
| [MOD-03 MAP](../06-modules/03-seat-map-engine/ui-ux.md) | Phase 1 | 17 | 0 | Organizer 14 · Customer 2 · Admin 1 |
| [MOD-04 BKG](../06-modules/04-booking-engine/ui-ux.md) | Phase 2 | 11 | 0 | Customer 5 · Organizer 3 · Ops 3 |
| [MOD-05 WRM](../06-modules/05-virtual-waiting-room/ui-ux.md) | Phase 2 | 7 | 0 | Customer 2 · Organizer 2 · Ops 2 · Admin 1 |
| [MOD-06 SSA](../06-modules/06-smart-seat-allocation/ui-ux.md) | Phase 3 | 8 | 0 | Customer 4 · Organizer 2 · Ops 1 · Admin 1 |
| [MOD-07 PRC](../06-modules/07-dynamic-pricing/ui-ux.md) | Phase 4 | 18 | 4 | Organizer 7 · Customer 3 · Finance 2 · Ops 2 |
| [MOD-08 PAY](../06-modules/08-wallet-payment/ui-ux.md) | Phase 2 | 26 | 0 | Finance 15 · Customer 7 · Organizer 2 · Admin 1 · Ops 1 |
| [MOD-09 TKT](../06-modules/09-ticket-checkin/ui-ux.md) | Phase 2 | 24 | 0 | Customer 8 · Organizer 6 · Staff 5 · Ops 3 · Admin 1 · Finance 1 |
| [MOD-10 RSL](../06-modules/10-resale-marketplace/ui-ux.md) | Phase 4 | 16 | 0 | Customer 7 · Admin 6 · Organizer 1 · Finance 1 · Ops 1 |
| [MOD-11 AIM](../06-modules/11-ai-machine-learning/ui-ux.md) | Phase 5 | 21 | 1 | Ops 11 · Organizer 4 · Customer 3 · Admin 1 · Finance 1 |
| [MOD-12 RCV](../06-modules/12-adaptive-recovery/ui-ux.md) | Phase 4 | 14 | 0 | Ops 9 · Organizer 3 · Finance 1 · Customer 1 |
| [MOD-13 LAB](../06-modules/13-performance-laboratory/ui-ux.md) | Phase 5 | 12 | 1 | Ops 10 · Admin 1 |
| [MOD-14 OPS](../06-modules/14-infrastructure-devops/ui-ux.md) | Phase 1 | 13 | 0 | Ops 6 · Admin 5 · Customer 2 |
| [MOD-15 GSO](../06-modules/15-global-seat-optimization/ui-ux.md) | Phase 3 | 12 | 0 | Organizer 5 · Ops 4 · Customer 2 · Admin 1 |
| [MOD-16 FAE](../06-modules/16-fair-access-engine/ui-ux.md) | Phase 4 | 20 | 0 | Ops 8 · Customer 6 · Organizer 3 · Admin 3 |
| [MOD-17 FRG](../06-modules/17-predictive-seat-fragmentation/ui-ux.md) | Phase 3 | 9 | 0 | Ops 7 · Organizer 2 |
| [MOD-18 REC](../06-modules/18-explainable-recommendation/ui-ux.md) | Phase 3 | 9 | 0 | Customer 5 · Ops 4 |
| [MOD-19 TWN](../06-modules/19-event-digital-twin/ui-ux.md) | Phase 5 | 12 | 0 | Organizer 11 · gốc 1 |
| [MOD-20 TTM](../06-modules/20-transaction-time-machine/ui-ux.md) | Phase 5 | 14 | 0 | Ops 11 · Finance 2 · Admin 1 |
| **Tổng** | | **321** | **7** | |
<!-- GEN:inv-module:end -->

## 2. Quy ước cột

| Cột | Ý nghĩa |
|---|---|
| SCR | Mã màn hình — định nghĩa gốc tại module (link cột Module) |
| Tên | Tên ngắn lấy từ cột Tên, tiêu đề đặc tả `### SCR-… — <tên>` hoặc cột Mục đích của module (rút gọn) |
| Route | Route của module, chuẩn hóa `{param}` → `:param`, bỏ query string; route cũ module ghi trong ngoặc ("route cũ", "trước:", "thay … đã bỏ") **không** được tính. `alias:` = route phụ mà module ghi ở cột Roles (cùng component, portal khác). `nhúng` = không có route riêng |
| Portal | Portal khai báo + portal suy ra từ prefix của route phụ/alias. `(nhúng)` = modal, drawer, panel, tab hoặc component trong một trang khác |
| Roles | Mã ngắn: GU = GUEST, CU = CUSTOMER, OR = ORGANIZER, VM = VENUE_MANAGER, ST = STAFF, AC = ACCOUNTANT, OP = OPERATOR, AN = ANALYST, AD = ADMIN, SA = SUPER_ADMIN. Gồm cả role chỉ đọc; ô "Như PERM-…" của module được giải bằng hàng PERM tương ứng. Điều kiện chi tiết (chỉ đọc, `TWN-Cn`, `LAB-Cn`, break-glass, scope) xem module |
| Phase | Lấy từ cột Phase/Priority của module nếu có (MOD-03, MOD-05, MOD-14); dấu `*` = **kế thừa phase của module** |
| Trạng thái | `⬜ Planned` hoặc `⚠️ Deprecated (ADR-014)` — màn hình Deprecated giữ trong danh mục để tra cứu, không dựng router |

## 3. Danh mục đầy đủ

<!-- GEN:inv-catalog:start -->
| SCR | Tên | Route | Portal | Module | Roles | Phase | Trạng thái |
|---|---|---|---|---|---|---|---|
| SCR-ACC-001 | Đăng ký | `/register` | Customer | [MOD-01](../06-modules/01-account-identity/ui-ux.md) | GU | Phase 1* | ⬜ Planned |
| SCR-ACC-002 | Đăng nhập email/SĐT + mật khẩu, SĐT + OTP, Google | `/login` | Customer | [MOD-01](../06-modules/01-account-identity/ui-ux.md) | GU | Phase 1* | ⬜ Planned |
| SCR-ACC-003 | Kết quả xác thực, gửi lại | `/verify-email` | Customer | [MOD-01](../06-modules/01-account-identity/ui-ux.md) | GU | Phase 1* | ⬜ Planned |
| SCR-ACC-004 | Yêu cầu link đặt lại | `/forgot-password` | Customer | [MOD-01](../06-modules/01-account-identity/ui-ux.md) | GU | Phase 1* | ⬜ Planned |
| SCR-ACC-005 | Đặt mật khẩu mới | `/reset-password` | Customer | [MOD-01](../06-modules/01-account-identity/ui-ux.md) | GU | Phase 1* | ⬜ Planned |
| SCR-ACC-006 | Hồ sơ, ảnh đại diện, thông tin liên hệ | `/me/profile` | Customer | [MOD-01](../06-modules/01-account-identity/ui-ux.md) | CU, OR, VM, ST, AC, OP, AN, AD, SA | Phase 1* | ⬜ Planned |
| SCR-ACC-007 | Đổi mật khẩu, 2FA, recovery codes | `/me/security` | Customer | [MOD-01](../06-modules/01-account-identity/ui-ux.md) | CU, OR, VM, ST, AC, OP, AN, AD, SA | Phase 1* | ⬜ Planned |
| SCR-ACC-008 | Phiên, thiết bị, lịch sử đăng nhập, đăng xuất mọi nơi | `/me/sessions` | Customer | [MOD-01](../06-modules/01-account-identity/ui-ux.md) | CU, OR, VM, ST, AC, OP, AN, AD, SA | Phase 1* | ⬜ Planned |
| SCR-ACC-009 | Lịch sử hoạt động | `/me/activity` | Customer | [MOD-01](../06-modules/01-account-identity/ui-ux.md) | CU, OR, VM, ST, AC, OP, AN, AD, SA | Phase 1* | ⬜ Planned |
| SCR-ACC-010 | Đăng ký tổ chức | `/organizer/organization/new` | Organizer | [MOD-01](../06-modules/01-account-identity/ui-ux.md) | CU | Phase 1* | ⬜ Planned |
| SCR-ACC-011 | Hồ sơ & trạng thái tổ chức, chủ sở hữu, chuyển quyền quản lý | `/organizer/organization` | Organizer | [MOD-01](../06-modules/01-account-identity/ui-ux.md) | OR, VM, AC, AN | Phase 1* | ⬜ Planned |
| SCR-ACC-012 | Thành viên & trạng thái hoạt động, lời mời, role & scope | `/organizer/members` | Organizer | [MOD-01](../06-modules/01-account-identity/ui-ux.md) | OR, VM, AC, AN | Phase 1* | ⬜ Planned |
| SCR-ACC-013 | Chấp nhận/từ chối lời mời | `/invitations/:token` | Customer | [MOD-01](../06-modules/01-account-identity/ui-ux.md) | CU, OR, VM, ST, AC, OP, AN, AD, SA | Phase 1* | ⬜ Planned |
| SCR-ACC-014 | Danh sách, tìm kiếm & lọc người dùng (PII che) | `/admin/users` | Admin | [MOD-01](../06-modules/01-account-identity/ui-ux.md) | OP, AD, SA | Phase 1* | ⬜ Planned |
| SCR-ACC-015 | Chi tiết, khóa/mở khóa, buộc reset, lịch sử hoạt động, lịch sử… | `/admin/users/:id` | Admin | [MOD-01](../06-modules/01-account-identity/ui-ux.md) | AD, SA | Phase 1* | ⬜ Planned |
| SCR-ACC-016 | Danh sách tổ chức, đình chỉ/mở lại | `/admin/organizations` | Admin | [MOD-01](../06-modules/01-account-identity/ui-ux.md) | AD, SA | Phase 1* | ⬜ Planned |
| SCR-ACC-017 | Role nền tảng, tạo yêu cầu SOD-04 | `/admin/roles` | Admin | [MOD-01](../06-modules/01-account-identity/ui-ux.md) | SA | Phase 1* | ⬜ Planned |
| SCR-ACC-018 | Sở thích sự kiện, vị trí ghế yêu thích, nhu cầu tiếp cận | `/me/preferences` | Customer | [MOD-01](../06-modules/01-account-identity/ui-ux.md) | CU, OR, VM, ST, AC, OP, AN, AD, SA | Phase 1* | ⬜ Planned |
| SCR-ACC-019 | Tùy chọn thông báo (loại × kênh) | `/me/notification-settings` | Customer | [MOD-01](../06-modules/01-account-identity/ui-ux.md) | CU, OR, VM, ST, AC, OP, AN, AD, SA | Phase 1* | ⬜ Planned |
| SCR-ACC-020 | Tự khóa hoặc yêu cầu xóa tài khoản, hủy yêu cầu | `/me/account/close` | Customer | [MOD-01](../06-modules/01-account-identity/ui-ux.md) | CU, OR, VM, ST, AC, OP, AN, AD, SA | Phase 1* | ⬜ Planned |
| SCR-ACC-021 | Mở lại tài khoản đã tự khóa | `/account/reactivate` | Customer | [MOD-01](../06-modules/01-account-identity/ui-ux.md) | GU | Phase 1* | ⬜ Planned |
| SCR-ACC-022 | Xử lý callback Google, liên kết tài khoản | `/auth/callback/google` | Customer | [MOD-01](../06-modules/01-account-identity/ui-ux.md) | GU | Phase 1* | ⬜ Planned |
| SCR-ACC-023 | Chấp nhận/từ chối nhận quyền sở hữu tổ chức | `/organizer/ownership-transfers/:id` | Organizer | [MOD-01](../06-modules/01-account-identity/ui-ux.md) | OR | Phase 1* | ⬜ Planned |
| SCR-ACC-024 | Danh mục role & permission, yêu cầu thay đổi ánh xạ, giới hạn… | `/admin/roles/catalog` | Admin | [MOD-01](../06-modules/01-account-identity/ui-ux.md) | AD, SA | Phase 1* | ⬜ Planned |
| SCR-ACC-025 | Lịch sử thay đổi quyền toàn nền tảng | `/admin/permission-history` | Admin | [MOD-01](../06-modules/01-account-identity/ui-ux.md) | AD, SA | Phase 1* | ⬜ Planned |
| SCR-ACC-026 | Hàng chờ và xử lý tài khoản vi phạm | `/admin/violations` | Admin | [MOD-01](../06-modules/01-account-identity/ui-ux.md) | OP, AD, SA | Phase 1* | ⬜ Planned |
| SCR-ACC-027 | Hộp phê duyệt | `/admin/approvals` | Admin | [MOD-01](../06-modules/01-account-identity/ui-ux.md) | AD, SA | Phase 1* | ⬜ Planned |
| SCR-ACC-028 | Hộp phê duyệt tài chính | `/finance/approvals` | Finance | [MOD-01](../06-modules/01-account-identity/ui-ux.md) | AC | Phase 1* | ⬜ Planned |
| SCR-ACC-029 | Hộp phê duyệt của tổ chức | `/organizer/approvals` | Organizer | [MOD-01](../06-modules/01-account-identity/ui-ux.md) | OR, VM | Phase 1* | ⬜ Planned |
| SCR-ACC-030 | Hộp phê duyệt vận hành | `/ops/approvals` | Ops | [MOD-01](../06-modules/01-account-identity/ui-ux.md) | OP | Phase 1* | ⬜ Planned |
| SCR-ACC-031 | Cấu hình chính sách phê duyệt theo loại | `/admin/approval-policies` | Admin | [MOD-01](../06-modules/01-account-identity/ui-ux.md) | AD, SA | Phase 1* | ⬜ Planned |
| SCR-ACC-032 | Nhật ký hoạt động người dùng (bộ lọc trên `audit_logs`) | `/admin/user-activity` | Admin | [MOD-01](../06-modules/01-account-identity/ui-ux.md) | AD, SA | Phase 1* | ⬜ Planned |
| SCR-EVT-001 | Danh mục sự kiện công khai, tìm kiếm, lọc, sắp xếp | `/events` | Customer | [MOD-02](../06-modules/02-event-management/ui-ux.md) | Công khai (mọi role) | Phase 1* | ⬜ Planned |
| SCR-EVT-002 | Chi tiết sự kiện, suất, giá, chính sách hoàn tiền, trạng thái bán,… | `/events/:eventSlug` | Customer | [MOD-02](../06-modules/02-event-management/ui-ux.md) | Công khai (mọi role) | Phase 1* | ⬜ Planned |
| SCR-EVT-003 | Danh sách sự kiện của tổ chức | `/organizer/events` | Organizer | [MOD-02](../06-modules/02-event-management/ui-ux.md) | OR, VM, AC, AN | Phase 1* | ⬜ Planned |
| SCR-EVT-004 | Trình tạo/sửa sự kiện | `/organizer/events/:id` | Organizer | [MOD-02](../06-modules/02-event-management/ui-ux.md) | OR, VM, AC, AN | Phase 1* | ⬜ Planned |
| SCR-EVT-005 | Quản lý suất diễn, lịch venue | `/organizer/events/:id/performances` | Organizer | [MOD-02](../06-modules/02-event-management/ui-ux.md) | OR | Phase 1* | ⬜ Planned |
| SCR-EVT-006 | Hạng vé, phân bổ trên sơ đồ, số lượng, holdback | `/organizer/events/:id/tiers` | Organizer | [MOD-02](../06-modules/02-event-management/ui-ux.md) | OR, VM | Phase 1* | ⬜ Planned |
| SCR-EVT-007 | Chính sách bán & hoàn tiền, lịch sử phiên bản | `/organizer/events/:id/policies` | Organizer | [MOD-02](../06-modules/02-event-management/ui-ux.md) | OR, VM, AC, AN | Phase 1* | ⬜ Planned |
| SCR-EVT-008 | Đợt mở bán, điều khiển mở/tạm dừng/đóng | `/organizer/events/:id/sales-phases` | Organizer | [MOD-02](../06-modules/02-event-management/ui-ux.md) | OR | Phase 1* | ⬜ Planned |
| SCR-EVT-009 | Danh sách & form địa điểm | `/organizer/venues` | Organizer | [MOD-02](../06-modules/02-event-management/ui-ux.md) | OR, VM | Phase 1* | ⬜ Planned |
| SCR-EVT-010 | — | `/admin/events/review` | Admin | [MOD-02](../06-modules/02-event-management/ui-ux.md) | — | Phase 1* | ⚠️ Deprecated (ADR-014) |
| SCR-EVT-011 | Xem chi tiết sự kiện chờ duyệt (subject detail) | `/admin/events/:id/review` | Admin | [MOD-02](../06-modules/02-event-management/ui-ux.md) | AD, SA | Phase 1* | ⬜ Planned |
| SCR-EVT-012 | Hoãn, dời lịch, hủy, kết thúc thủ công | `/organizer/events/:id/lifecycle` | Organizer | [MOD-02](../06-modules/02-event-management/ui-ux.md) | OR | Phase 1* | ⬜ Planned |
| SCR-EVT-013 | Báo cáo sự kiện | `/organizer/events/:id/report` | Organizer | [MOD-02](../06-modules/02-event-management/ui-ux.md) | OR, VM, AC, AN | Phase 1* | ⬜ Planned |
| SCR-EVT-014 | Giám sát suất đang bán, tạm dừng khẩn cấp | `/ops/performances` | Ops | [MOD-02](../06-modules/02-event-management/ui-ux.md) | OP, AD | Phase 1* | ⬜ Planned |
| SCR-EVT-015 | Chi tiết yêu cầu hủy (subject detail) | `/admin/events/cancellations` | Admin | [MOD-02](../06-modules/02-event-management/ui-ux.md) | AD, SA | Phase 1* | ⬜ Planned |
| SCR-EVT-016 | Trang chủ | `/` | Customer | [MOD-02](../06-modules/02-event-management/ui-ux.md) | Công khai (mọi role) | Phase 1* | ⬜ Planned |
| SCR-EVT-017 | Sự kiện yêu thích, BTC đang theo dõi, đăng ký thông báo mở bán | `/me/events` | Customer | [MOD-02](../06-modules/02-event-management/ui-ux.md) | CU, OR, VM, ST, AC, OP, AN, AD, SA | Phase 1* | ⬜ Planned |
| SCR-EVT-018 | Media, nội dung chi tiết, nghệ sĩ/diễn giả, nhà tài trợ, danh mục | `/organizer/events/:id/content` | Organizer | [MOD-02](../06-modules/02-event-management/ui-ux.md) | OR, VM, AC, AN | Phase 1* | ⬜ Planned |
| SCR-EVT-019 | Danh mục sự kiện và sự kiện nổi bật trang chủ | `/admin/catalog` | Admin | [MOD-02](../06-modules/02-event-management/ui-ux.md) | AD, SA | Phase 1* | ⬜ Planned |
| SCR-EVT-020 | Chi tiết địa điểm: khu, cổng, tiện ích, hỗ trợ tiếp cận | `/organizer/venues/:id` | Organizer | [MOD-02](../06-modules/02-event-management/ui-ux.md) | OR, VM | Phase 1* | ⬜ Planned |
| SCR-EVT-021 | Lịch địa điểm, trùng lịch, bảo trì, giữ chỗ | `/organizer/venues/:id/schedule` | Organizer | [MOD-02](../06-modules/02-event-management/ui-ux.md) | OR, VM | Phase 1* | ⬜ Planned |
| SCR-EVT-022 | Khách hàng bị ảnh hưởng và lựa chọn giữ vé/hoàn tiền/đổi suất | `/organizer/events/:id/performances/:performanceId/impact` | Organizer | [MOD-02](../06-modules/02-event-management/ui-ux.md) | OR, AC, AN | Phase 1* | ⬜ Planned |
| SCR-EVT-023 | Kho vé mời theo suất, phát hành, thu hồi | `/organizer/events/:id/invitations` | Organizer | [MOD-02](../06-modules/02-event-management/ui-ux.md) | OR | Phase 1* | ⬜ Planned |
| SCR-EVT-024 | Danh sách chương trình khuyến mãi + tổng quan hiệu quả | `/organizer/events/:id/promotions` | Organizer | [MOD-02](../06-modules/02-event-management/ui-ux.md) | OR, AC, AN | Phase 1* | ⬜ Planned |
| SCR-EVT-025 | Tạo/sửa chương trình, ưu đãi, đối tượng, giới hạn, mã voucher,… | `/organizer/events/:id/promotions/:promotionId` | Organizer | [MOD-02](../06-modules/02-event-management/ui-ux.md) | OR, AC, AN | Phase 1* | ⬜ Planned |
| SCR-EVT-026 | Chi tiết khuyến mãi chờ phê duyệt ngân sách (subject detail) | `/finance/promotions/:promotionId/review` | Finance | [MOD-02](../06-modules/02-event-management/ui-ux.md) | AC | Phase 1* | ⬜ Planned |
| SCR-MAP-001 | Danh sách sơ đồ của địa điểm | `/organizer/studio/venues/:venueId/seat-maps`<br>`/ops/seat-maps` | Organizer · Ops | [MOD-03](../06-modules/03-seat-map-engine/ui-ux.md) | OR, VM, OP, AD | Phase 1 | ⬜ Planned |
| SCR-MAP-002 | Seat Map Editor | `/organizer/studio/seat-maps/:seatMapId/versions/:versionId/edit` | Organizer | [MOD-03](../06-modules/03-seat-map-engine/ui-ux.md) | OR, VM, ST, OP, AN, AD, SA | Phase 1 | ⬜ Planned |
| SCR-MAP-003 | Hộp thoại sinh hàng ghế | nhúng | Organizer (nhúng) | [MOD-03](../06-modules/03-seat-map-engine/ui-ux.md) | OR, VM | Phase 1 | ⬜ Planned |
| SCR-MAP-004 | Panel kiểm tra & publish | nhúng | Organizer (nhúng) | [MOD-03](../06-modules/03-seat-map-engine/ui-ux.md) | OR, VM | Phase 1 | ⬜ Planned |
| SCR-MAP-005 | Lịch sử phiên bản & so sánh | `/organizer/studio/seat-maps/:seatMapId/versions`<br>`/ops/seat-maps/:seatMapId/versions` | Organizer · Ops | [MOD-03](../06-modules/03-seat-map-engine/ui-ux.md) | OR, VM, OP, AD | Phase 1 | ⬜ Planned |
| SCR-MAP-006 | Import/Export | `/organizer/studio/seat-maps/:seatMapId/import` | Organizer | [MOD-03](../06-modules/03-seat-map-engine/ui-ux.md) | OR, VM | Phase 1 | ⬜ Planned |
| SCR-MAP-007 | Preview | `/organizer/studio/seat-maps/:seatMapId/versions/:versionId/preview`<br>`/ops/seat-maps/:seatMapId/versions/:versionId/preview`<br>`/staff/performances/:performanceId/seat-map` | Organizer · Ops · Staff | [MOD-03](../06-modules/03-seat-map-engine/ui-ux.md) | OR, VM, ST, OP | Phase 1 | ⬜ Planned |
| SCR-MAP-008 | Heatmap & dashboard sơ đồ ghế | `/organizer/performances/:performanceId/heatmap`<br>`/ops/performances/:performanceId/heatmap` | Organizer · Ops | [MOD-03](../06-modules/03-seat-map-engine/ui-ux.md) | OR, OP, AN, AD | Phase 2 | ⬜ Planned |
| SCR-MAP-009 | Seat Map Viewer / Customer Seat Viewer | nhúng | Customer (nhúng) | [MOD-03](../06-modules/03-seat-map-engine/ui-ux.md) | Công khai (mọi role) | Phase 1 | ⬜ Planned |
| SCR-MAP-010 | Đánh giá tác động đổi bố cục | `/organizer/studio/seat-maps/:seatMapId/versions/:versionId/impact`<br>`/ops/seat-maps/:seatMapId/versions/:versionId/impact` | Organizer · Ops | [MOD-03](../06-modules/03-seat-map-engine/ui-ux.md) | OR, VM, OP | Phase 2 | ⬜ Planned |
| SCR-MAP-011 | Cấu hình chính sách sơ đồ | `/admin/settings/seat-maps` | Admin | [MOD-03](../06-modules/03-seat-map-engine/ui-ux.md) | SA | Phase 1 | ⬜ Planned |
| SCR-MAP-012 | Tạo sơ đồ (trống / từ mẫu / nhân bản) | `/organizer/studio/venues/:venueId/seat-maps/new` | Organizer | [MOD-03](../06-modules/03-seat-map-engine/ui-ux.md) | OR, VM | Phase 1 | ⬜ Planned |
| SCR-MAP-013 | Panel layer & đối tượng | nhúng | Organizer (nhúng) | [MOD-03](../06-modules/03-seat-map-engine/ui-ux.md) | OR, VM | Phase 1 | ⬜ Planned |
| SCR-MAP-014 | Panel cấu hình ghế | nhúng | Organizer (nhúng) | [MOD-03](../06-modules/03-seat-map-engine/ui-ux.md) | OR, VM | Phase 1 | ⬜ Planned |
| SCR-MAP-015 | Lịch sử chỉnh sửa | `/organizer/studio/seat-maps/:seatMapId/versions/:versionId/history`<br>`/ops/seat-maps/:seatMapId/versions/:versionId/history` | Organizer · Ops | [MOD-03](../06-modules/03-seat-map-engine/ui-ux.md) | OR, VM, OP, AD | Phase 1 | ⬜ Planned |
| SCR-MAP-016 | Yêu cầu thay đổi sơ đồ đã mở bán | `/organizer/studio/seat-maps/:seatMapId/change-requests/:changeRequestId`<br>`/ops/seat-maps/:seatMapId/change-requests/:changeRequestId` | Organizer · Ops | [MOD-03](../06-modules/03-seat-map-engine/ui-ux.md) | OR, VM, OP | Phase 2 | ⬜ Planned |
| SCR-MAP-017 | Thanh lọc, tìm ghế và thẻ thông tin ghế | `/events/:eventSlug/performances/:performanceId/seats` | Customer (nhúng) | [MOD-03](../06-modules/03-seat-map-engine/ui-ux.md) | GU, CU, ST | Phase 2 | ⬜ Planned |
| SCR-BKG-001 | Chọn ghế (ghế có số + khu đứng) | `/events/:eventSlug/performances/:performanceId/seats` | Customer | [MOD-04](../06-modules/04-booking-engine/ui-ux.md) | GU, CU | Phase 2* | ⬜ Planned |
| SCR-BKG-002 | Giỏ hàng & checkout (giỏ → người tham dự → xác nhận) | `/checkout/:holdId` | Customer | [MOD-04](../06-modules/04-booking-engine/ui-ux.md) | CU | Phase 2* | ⬜ Planned |
| SCR-BKG-003 | Chi tiết đơn | `/me/orders/:orderId` | Customer | [MOD-04](../06-modules/04-booking-engine/ui-ux.md) | CU | Phase 2* | ⬜ Planned |
| SCR-BKG-004 | Lịch sử mua vé | `/me/orders` | Customer | [MOD-04](../06-modules/04-booking-engine/ui-ux.md) | CU | Phase 2* | ⬜ Planned |
| SCR-BKG-005 | Thanh đếm ngược + modal trạng thái hold | nhúng | Customer (nhúng) | [MOD-04](../06-modules/04-booking-engine/ui-ux.md) | CU | Phase 2* | ⬜ Planned |
| SCR-BKG-006 | Tồn kho & đơn suất diễn | `/organizer/events/:eventId/performances/:performanceId/inventory` | Organizer | [MOD-04](../06-modules/04-booking-engine/ui-ux.md) | OR, VM, AC | Phase 2* | ⬜ Planned |
| SCR-BKG-007 | Khóa / bảo trì / để dành ghế | `/organizer/events/:eventId/performances/:performanceId/seat-blocks` | Organizer | [MOD-04](../06-modules/04-booking-engine/ui-ux.md) | OR, VM | Phase 2* | ⬜ Planned |
| SCR-BKG-008 | Booking Monitor (vận hành) | `/ops/booking` | Ops | [MOD-04](../06-modules/04-booking-engine/ui-ux.md) | OP, AD, SA | Phase 2* | ⬜ Planned |
| SCR-BKG-009 | Tìm kiếm đơn hàng | `/ops/orders` | Ops | [MOD-04](../06-modules/04-booking-engine/ui-ux.md) | OP, AD | Phase 2* | ⬜ Planned |
| SCR-BKG-010 | Đơn hàng bất thường | `/ops/orders/anomalies` | Ops | [MOD-04](../06-modules/04-booking-engine/ui-ux.md) | AC, OP, AD, SA | Phase 2* | ⬜ Planned |
| SCR-BKG-011 | Phát hành vé mời | `/organizer/events/:eventId/performances/:performanceId/invitations` | Organizer | [MOD-04](../06-modules/04-booking-engine/ui-ux.md) | OR | Phase 2* | ⬜ Planned |
| SCR-WRM-001 | Phòng chờ | `/events/:eventSlug/performances/:performanceId/queue` | Customer | [MOD-05](../06-modules/05-virtual-waiting-room/ui-ux.md) | GU, CU | Phase 2 | ⬜ Planned |
| SCR-WRM-002 | Đến lượt bạn | `/events/:eventSlug/performances/:performanceId/queue/admitted` | Customer | [MOD-05](../06-modules/05-virtual-waiting-room/ui-ux.md) | GU, CU | Phase 2 | ⬜ Planned |
| SCR-WRM-003 | Cấu hình phòng chờ | `/organizer/events/:eventId/performances/:performanceId/queue` | Organizer | [MOD-05](../06-modules/05-virtual-waiting-room/ui-ux.md) | OR, OP | Phase 2 | ⬜ Planned |
| SCR-WRM-004 | Dashboard hàng đợi (vận hành) | `/ops/queues/:roomId` | Ops | [MOD-05](../06-modules/05-virtual-waiting-room/ui-ux.md) | OP, AN, AD, SA | Phase 2 | ⬜ Planned |
| SCR-WRM-005 | Entry và tín hiệu bất thường | `/ops/queues/:roomId/entries` | Ops | [MOD-05](../06-modules/05-virtual-waiting-room/ui-ux.md) | OP, AD, SA | Phase 2 | ⬜ Planned |
| SCR-WRM-006 | Chính sách hàng đợi nền tảng | `/admin/settings/queue` | Admin | [MOD-05](../06-modules/05-virtual-waiting-room/ui-ux.md) | SA | Phase 2 | ⬜ Planned |
| SCR-WRM-007 | Dashboard hàng đợi của suất diễn (chỉ đọc) | `/organizer/events/:eventId/performances/:performanceId/queue/dashboard` | Organizer | [MOD-05](../06-modules/05-virtual-waiting-room/ui-ux.md) | OR | Phase 2 | ⬜ Planned |
| SCR-SSA-001 | Panel "Gợi ý chỗ ngồi" | `/events/:eventSlug/performances/:performanceId/seats` | Customer (nhúng) | [MOD-06](../06-modules/06-smart-seat-allocation/ui-ux.md) | CU | Phase 3* | ⬜ Planned |
| SCR-SSA-002 | Phương án trên sơ đồ | nhúng | Customer (nhúng) | [MOD-06](../06-modules/06-smart-seat-allocation/ui-ux.md) | CU | Phase 3* | ⬜ Planned |
| SCR-SSA-003 | So sánh phương án | `/events/:eventSlug/performances/:performanceId/seats/compare` | Customer | [MOD-06](../06-modules/06-smart-seat-allocation/ui-ux.md) | CU | Phase 3* | ⬜ Planned |
| SCR-SSA-004 | Chính sách phân bổ sự kiện | `/organizer/events/:eventId/allocation-policy` | Organizer | [MOD-06](../06-modules/06-smart-seat-allocation/ui-ux.md) | OR, VM, OP, AN | Phase 3* | ⬜ Planned |
| SCR-SSA-005 | Nhật ký & chỉ số gợi ý | `/organizer/events/:eventId/allocation-insights`<br>`/ops/analytics/allocation` | Organizer · Ops | [MOD-06](../06-modules/06-smart-seat-allocation/ui-ux.md) | OR, OP, AN | Phase 3* | ⬜ Planned |
| SCR-SSA-006 | Điều khiển gợi ý (kill switch) | `/ops/performances/:performanceId/allocation` | Ops | [MOD-06](../06-modules/06-smart-seat-allocation/ui-ux.md) | OR, OP | Phase 3* | ⬜ Planned |
| SCR-SSA-007 | Mặc định nền tảng | `/admin/settings/allocation-policy` | Admin | [MOD-06](../06-modules/06-smart-seat-allocation/ui-ux.md) | SA | Phase 3* | ⬜ Planned |
| SCR-SSA-008 | Dialog "Ghế vừa thay đổi" | nhúng | Customer (nhúng) | [MOD-06](../06-modules/06-smart-seat-allocation/ui-ux.md) | CU | Phase 3* | ⬜ Planned |
| SCR-PRC-001 | Bảng giá | `/organizer/events/:eventId/performances/:performanceId/pricing` | Organizer | [MOD-07](../06-modules/07-dynamic-pricing/ui-ux.md) | OR, AC, AN, AD | Phase 4* | ⬜ Planned |
| SCR-PRC-002 | Quy tắc giá động | `/organizer/events/:eventId/performances/:performanceId/pricing/rules` | Organizer | [MOD-07](../06-modules/07-dynamic-pricing/ui-ux.md) | OR | Phase 4* | ⬜ Planned |
| SCR-PRC-003 | Lịch sử giá (nội bộ) | `/organizer/events/:eventId/performances/:performanceId/pricing/history` | Organizer | [MOD-07](../06-modules/07-dynamic-pricing/ui-ux.md) | OR, AC | Phase 4* | ⬜ Planned |
| SCR-PRC-004 | Danh sách khuyến mãi | `/organizer/events/:eventId/promotions` | Organizer | [MOD-07](../06-modules/07-dynamic-pricing/ui-ux.md) | — | Phase 4* | ⚠️ Deprecated (ADR-014) |
| SCR-PRC-005 | Trình soạn khuyến mãi | `/organizer/events/:eventId/promotions/:promotionId` | Organizer | [MOD-07](../06-modules/07-dynamic-pricing/ui-ux.md) | — | Phase 4* | ⚠️ Deprecated (ADR-014) |
| SCR-PRC-006 | Chi tiết phê duyệt giá (panel trong hộp duyệt MOD-01) | `/finance/approvals/pricing/:approvalRequestId` | Finance (nhúng) | [MOD-07](../06-modules/07-dynamic-pricing/ui-ux.md) | AC, AD | Phase 4* | ⬜ Planned |
| SCR-PRC-007 | Panel giá và ưu đãi ở checkout | `/checkout/:holdId` | Customer (nhúng) | [MOD-07](../06-modules/07-dynamic-pricing/ui-ux.md) | CU | Phase 4* | ⬜ Planned |
| SCR-PRC-008 | Bảng giá công khai | `/events/:eventSlug/performances/:performanceId/prices` | Customer | [MOD-07](../06-modules/07-dynamic-pricing/ui-ux.md) | Công khai (mọi role) | Phase 4* | ⬜ Planned |
| SCR-PRC-009 | Voucher của tôi | `/me/vouchers` | Customer | [MOD-07](../06-modules/07-dynamic-pricing/ui-ux.md) | — | Phase 4* | ⚠️ Deprecated (ADR-014) |
| SCR-PRC-010 | Giám sát giá (Operations) | `/ops/pricing` | Ops | [MOD-07](../06-modules/07-dynamic-pricing/ui-ux.md) | OP | Phase 4* | ⬜ Planned |
| SCR-PRC-011 | Giám sát khuyến mãi (Admin) | `/admin/promotions` | Admin | [MOD-07](../06-modules/07-dynamic-pricing/ui-ux.md) | — | Phase 4* | ⚠️ Deprecated (ADR-014) |
| SCR-PRC-012 | Danh sách chính sách định giá | `/organizer/pricing/policies` | Organizer | [MOD-07](../06-modules/07-dynamic-pricing/ui-ux.md) | OR, AC | Phase 4* | ⬜ Planned |
| SCR-PRC-013 | Trình soạn chính sách định giá | `/organizer/pricing/policies/:policyId` | Organizer | [MOD-07](../06-modules/07-dynamic-pricing/ui-ux.md) | OR | Phase 4* | ⬜ Planned |
| SCR-PRC-014 | Trình tô giá trên sơ đồ ghế | `/organizer/pricing/performances/:performanceId/seat-prices` | Organizer | [MOD-07](../06-modules/07-dynamic-pricing/ui-ux.md) | OR | Phase 4* | ⬜ Planned |
| SCR-PRC-015 | Phân tích giá (Organizer) | `/organizer/pricing/analytics` | Organizer | [MOD-07](../06-modules/07-dynamic-pricing/ui-ux.md) | OR, AC | Phase 4* | ⬜ Planned |
| SCR-PRC-016 | Phân tích giá (Operations Center) | `/ops/analytics/pricing` | Ops | [MOD-07](../06-modules/07-dynamic-pricing/ui-ux.md) | OP, AN | Phase 4* | ⬜ Planned |
| SCR-PRC-017 | Giá và doanh thu (Finance) | `/finance/pricing` | Finance | [MOD-07](../06-modules/07-dynamic-pricing/ui-ux.md) | AC | Phase 4* | ⬜ Planned |
| SCR-PRC-018 | Panel "Giá đã chốt" trong chi tiết đơn | `/me/orders/:orderId` | Customer (nhúng) | [MOD-07](../06-modules/07-dynamic-pricing/ui-ux.md) | CU | Phase 4* | ⬜ Planned |
| SCR-PAY-001 | Ví của tôi | `/me/wallet` | Customer | [MOD-08](../06-modules/08-wallet-payment/ui-ux.md) | CU | Phase 2* | ⬜ Planned |
| SCR-PAY-002 | Bước thanh toán (checkout) | `/checkout/:orderId/payment` | Customer | [MOD-08](../06-modules/08-wallet-payment/ui-ux.md) | CU | Phase 2* | ⬜ Planned |
| SCR-PAY-003 | Lịch sử giao dịch | `/me/transactions` | Customer | [MOD-08](../06-modules/08-wallet-payment/ui-ux.md) | CU | Phase 2* | ⬜ Planned |
| SCR-PAY-004 | Yêu cầu hoàn tiền | `/me/orders/:orderId/refund` | Customer | [MOD-08](../06-modules/08-wallet-payment/ui-ux.md) | CU | Phase 2* | ⬜ Planned |
| SCR-PAY-005 | Hàng đợi hoàn tiền | `/finance/refunds`<br>alias: `/admin/refunds`, `/organizer/refunds` | Finance · Admin · Organizer | [MOD-08](../06-modules/08-wallet-payment/ui-ux.md) | OR, AC, OP, AD | Phase 2* | ⬜ Planned |
| SCR-PAY-006 | Chi tiết & duyệt hoàn tiền | `/finance/refunds/:refundId` | Finance | [MOD-08](../06-modules/08-wallet-payment/ui-ux.md) | OR, AC, OP, AD | Phase 2* | ⬜ Planned |
| SCR-PAY-007 | Batch hoàn tiền | `/finance/refund-batches`<br>alias: `/ops/refund-batches` | Finance · Ops | [MOD-08](../06-modules/08-wallet-payment/ui-ux.md) | AC, OP | Phase 2* | ⬜ Planned |
| SCR-PAY-008 | Batch hoàn tiền | `/finance/refund-batches/:batchId`<br>alias: `/ops/refund-batches/:batchId` | Finance · Ops | [MOD-08](../06-modules/08-wallet-payment/ui-ux.md) | AC, OP | Phase 2* | ⬜ Planned |
| SCR-PAY-009 | Sổ cái | `/finance/ledger` | Finance | [MOD-08](../06-modules/08-wallet-payment/ui-ux.md) | AC | Phase 2* | ⬜ Planned |
| SCR-PAY-010 | Đối soát | `/finance/reconciliation`<br>alias: `/ops/reconciliation` | Finance · Ops | [MOD-08](../06-modules/08-wallet-payment/ui-ux.md) | AC, OP | Phase 2* | ⬜ Planned |
| SCR-PAY-011 | Đối soát | `/finance/reconciliation/:runId` | Finance | [MOD-08](../06-modules/08-wallet-payment/ui-ux.md) | AC, OP | Phase 2* | ⬜ Planned |
| SCR-PAY-012 | Escrow | `/finance/escrows` | Finance | [MOD-08](../06-modules/08-wallet-payment/ui-ux.md) | AC | Phase 2* | ⬜ Planned |
| SCR-PAY-013 | Escrow | `/organizer/finance` | Organizer | [MOD-08](../06-modules/08-wallet-payment/ui-ux.md) | OR | Phase 2* | ⬜ Planned |
| SCR-PAY-014 | Chính sách phí | `/admin/fee-policies` | Admin | [MOD-08](../06-modules/08-wallet-payment/ui-ux.md) | AD, SA | Phase 2* | ⬜ Planned |
| SCR-PAY-015 | Phục hồi giao dịch (Ops) | `/ops/payments` | Ops | [MOD-08](../06-modules/08-wallet-payment/ui-ux.md) | OP | Phase 2* | ⬜ Planned |
| SCR-PAY-016 | Tra cứu và khóa ví | `/finance/wallets`<br>alias: `/admin/wallets`, `/ops/wallets` | Finance · Admin · Ops | [MOD-08](../06-modules/08-wallet-payment/ui-ux.md) | AC, OP, AD | Phase 2* | ⬜ Planned |
| SCR-PAY-017 | Kết quả / trạng thái thanh toán | `/checkout/:orderId/payment/:paymentId` | Customer | [MOD-08](../06-modules/08-wallet-payment/ui-ux.md) | CU | Phase 2* | ⬜ Planned |
| SCR-PAY-018 | Biên nhận | `/me/receipts/:receiptNo` | Customer | [MOD-08](../06-modules/08-wallet-payment/ui-ux.md) | CU, OR, AC | Phase 2* | ⬜ Planned |
| SCR-PAY-019 | Theo dõi hoàn tiền | `/me/refunds/:refundId` | Customer | [MOD-08](../06-modules/08-wallet-payment/ui-ux.md) | CU | Phase 2* | ⬜ Planned |
| SCR-PAY-020 | Dashboard hoàn tiền | `/finance/dashboards/refunds`<br>alias: `/ops/refunds/dashboard`, `/organizer/refunds/dashboard` | Finance · Ops · Organizer | [MOD-08](../06-modules/08-wallet-payment/ui-ux.md) | OR, AC, OP | Phase 2* | ⬜ Planned |
| SCR-PAY-021 | Tái dựng số dư | `/finance/ledger/rebuild` | Finance | [MOD-08](../06-modules/08-wallet-payment/ui-ux.md) | AC | Phase 2* | ⬜ Planned |
| SCR-PAY-022 | Doanh thu theo sự kiện | `/finance/revenue`<br>alias: `/ops/analytics/revenue` | Finance · Ops | [MOD-08](../06-modules/08-wallet-payment/ui-ux.md) | AC, AN | Phase 2* | ⬜ Planned |
| SCR-PAY-023 | Thanh quyết toán | `/finance/settlements` | Finance | [MOD-08](../06-modules/08-wallet-payment/ui-ux.md) | AC | Phase 2* | ⬜ Planned |
| SCR-PAY-024 | Thanh quyết toán | `/finance/settlements/:settlementId` | Finance | [MOD-08](../06-modules/08-wallet-payment/ui-ux.md) | OR, AC | Phase 2* | ⬜ Planned |
| SCR-PAY-025 | Xuất báo cáo | `/finance/exports` | Finance | [MOD-08](../06-modules/08-wallet-payment/ui-ux.md) | OR, AC | Phase 2* | ⬜ Planned |
| SCR-PAY-026 | Chính sách phí hủy của sự kiện | `/organizer/events/:eventId/cancellation-fee` | Organizer | [MOD-08](../06-modules/08-wallet-payment/ui-ux.md) | OR | Phase 2* | ⬜ Planned |
| SCR-TKT-001 | Vé của tôi | `/me/tickets` | Customer | [MOD-09](../06-modules/09-ticket-checkin/ui-ux.md) | CU | Phase 2* | ⬜ Planned |
| SCR-TKT-002 | Chi tiết vé + QR (tĩnh ký số Phase 2, động Phase 4) | `/me/tickets/:ticketId` | Customer | [MOD-09](../06-modules/09-ticket-checkin/ui-ux.md) | CU | Phase 2* | ⬜ Planned |
| SCR-TKT-003 | Chuyển nhượng | `/me/tickets/:ticketId/transfer` | Customer | [MOD-09](../06-modules/09-ticket-checkin/ui-ux.md) | CU | Phase 2* | ⬜ Planned |
| SCR-TKT-004 | Chọn ca (Staff) | `/staff` | Staff | [MOD-09](../06-modules/09-ticket-checkin/ui-ux.md) | ST | Phase 2* | ⬜ Planned |
| SCR-TKT-005 | Quét vé (Staff) | `/staff/scan` | Staff | [MOD-09](../06-modules/09-ticket-checkin/ui-ux.md) | ST | Phase 2* | ⬜ Planned |
| SCR-TKT-006 | Dashboard check-in | `/organizer/performances/:performanceId/checkin` | Organizer | [MOD-09](../06-modules/09-ticket-checkin/ui-ux.md) | OR, VM, AN | Phase 2* | ⬜ Planned |
| SCR-TKT-007 | Dashboard check-in | `/ops/checkin` | Ops | [MOD-09](../06-modules/09-ticket-checkin/ui-ux.md) | OP, AD | Phase 2* | ⬜ Planned |
| SCR-TKT-008 | Cổng và phân công | `/organizer/performances/:performanceId/gates` | Organizer | [MOD-09](../06-modules/09-ticket-checkin/ui-ux.md) | OR, VM | Phase 2* | ⬜ Planned |
| SCR-TKT-009 | Cổng và phân công | `/organizer/performances/:performanceId/staff` | Organizer | [MOD-09](../06-modules/09-ticket-checkin/ui-ux.md) | OR | Phase 2* | ⬜ Planned |
| SCR-TKT-010 | Danh sách vé suất diễn (Organizer) | `/organizer/performances/:performanceId/tickets` | Organizer | [MOD-09](../06-modules/09-ticket-checkin/ui-ux.md) | OR | Phase 2* | ⬜ Planned |
| SCR-TKT-011 | Hỗ trợ vé (Ops) | `/ops/tickets/:ticketId` | Ops | [MOD-09](../06-modules/09-ticket-checkin/ui-ux.md) | OP, AD | Phase 2* | ⬜ Planned |
| SCR-TKT-012 | Khóa ký QR (Super Admin) | `/admin/ticket-signing-keys` | Admin | [MOD-09](../06-modules/09-ticket-checkin/ui-ux.md) | SA | Phase 2* | ⬜ Planned |
| SCR-TKT-013 | Chuyển nhượng đến/đi (Customer) | `/me/tickets/transfers` | Customer | [MOD-09](../06-modules/09-ticket-checkin/ui-ux.md) | CU | Phase 2* | ⬜ Planned |
| SCR-TKT-014 | Hướng dẫn vào cửa & vị trí ghế (Customer) | `/me/tickets/:ticketId/entry-guide` | Customer | [MOD-09](../06-modules/09-ticket-checkin/ui-ux.md) | CU | Phase 2* | ⬜ Planned |
| SCR-TKT-015 | Nhập mã vé thủ công (Staff) | `/staff/scan/manual` | Staff | [MOD-09](../06-modules/09-ticket-checkin/ui-ux.md) | ST | Phase 2* | ⬜ Planned |
| SCR-TKT-016 | Ngoại lệ check-in (Staff) | `/staff/exceptions` | Staff | [MOD-09](../06-modules/09-ticket-checkin/ui-ux.md) | ST | Phase 2* | ⬜ Planned |
| SCR-TKT-017 | Duyệt ngoại lệ check-in (Organizer) | `/organizer/performances/:performanceId/checkin-exceptions` | Organizer | [MOD-09](../06-modules/09-ticket-checkin/ui-ux.md) | OR | Phase 2* | ⬜ Planned |
| SCR-TKT-018 | Tải cổng & điều phối (Organizer) | `/organizer/performances/:performanceId/gates/live` | Organizer | [MOD-09](../06-modules/09-ticket-checkin/ui-ux.md) | OR, VM | Phase 2* | ⬜ Planned |
| SCR-TKT-019 | Yêu cầu hỗ trợ của tôi (Customer) | `/me/support` | Customer | [MOD-09](../06-modules/09-ticket-checkin/ui-ux.md) | CU | Phase 2* | ⬜ Planned |
| SCR-TKT-020 | Tạo yêu cầu / khiếu nại (Customer) | `/me/support/new` | Customer | [MOD-09](../06-modules/09-ticket-checkin/ui-ux.md) | CU | Phase 2* | ⬜ Planned |
| SCR-TKT-021 | Chi tiết yêu cầu (Customer) | `/me/support/:caseId` | Customer | [MOD-09](../06-modules/09-ticket-checkin/ui-ux.md) | CU | Phase 2* | ⬜ Planned |
| SCR-TKT-022 | Hỗ trợ tại sự kiện (Staff) | `/staff/support` | Staff | [MOD-09](../06-modules/09-ticket-checkin/ui-ux.md) | ST | Phase 2* | ⬜ Planned |
| SCR-TKT-023 | Trung tâm hỗ trợ (Operations Center) | `/ops/support` | Ops | [MOD-09](../06-modules/09-ticket-checkin/ui-ux.md) | OP, AN, AD | Phase 2* | ⬜ Planned |
| SCR-TKT-024 | Khiếu nại thanh toán (Finance) | `/finance/support` | Finance | [MOD-09](../06-modules/09-ticket-checkin/ui-ux.md) | AC | Phase 2* | ⬜ Planned |
| SCR-RSL-001 | Marketplace vé bán lại của suất diễn | `/events/:eventSlug/performances/:performanceId/resale` | Customer | [MOD-10](../06-modules/10-resale-marketplace/ui-ux.md) | GU, CU | Phase 4* | ⬜ Planned |
| SCR-RSL-002 | Chi tiết listing | `/resale/listings/:listingId` | Customer | [MOD-10](../06-modules/10-resale-marketplace/ui-ux.md) | GU, CU | Phase 4* | ⬜ Planned |
| SCR-RSL-003 | Đăng bán vé | `/me/tickets/:ticketId/resell` | Customer | [MOD-10](../06-modules/10-resale-marketplace/ui-ux.md) | CU | Phase 4* | ⬜ Planned |
| SCR-RSL-004 | Listing & bán lại của tôi | `/me/listings` | Customer | [MOD-10](../06-modules/10-resale-marketplace/ui-ux.md) | CU | Phase 4* | ⬜ Planned |
| SCR-RSL-005 | Thanh toán mua lại | `/checkout/resale/:transactionId` | Customer | [MOD-10](../06-modules/10-resale-marketplace/ui-ux.md) | CU | Phase 4* | ⬜ Planned |
| SCR-RSL-006 | Chi tiết giao dịch & tranh chấp | `/resale/transactions/:transactionId` | Customer | [MOD-10](../06-modules/10-resale-marketplace/ui-ux.md) | CU | Phase 4* | ⬜ Planned |
| SCR-RSL-007 | Cấu hình resale & chuyển nhượng sự kiện | `/organizer/events/:eventId/resale` | Organizer | [MOD-10](../06-modules/10-resale-marketplace/ui-ux.md) | OR | Phase 4* | ⬜ Planned |
| SCR-RSL-008 | Chính sách resale & chuyển nhượng nền tảng | `/admin/resale/policy` | Admin | [MOD-10](../06-modules/10-resale-marketplace/ui-ux.md) | SA | Phase 4* | ⬜ Planned |
| SCR-RSL-009 | Hàng đợi tranh chấp | `/admin/resale/disputes` | Admin | [MOD-10](../06-modules/10-resale-marketplace/ui-ux.md) | AD | Phase 4* | ⬜ Planned |
| SCR-RSL-010 | Xử lý tranh chấp | `/admin/resale/disputes/:disputeId` | Admin | [MOD-10](../06-modules/10-resale-marketplace/ui-ux.md) | AD | Phase 4* | ⬜ Planned |
| SCR-RSL-011 | Escrow & tranh chấp chờ duyệt | `/finance/resale` | Finance | [MOD-10](../06-modules/10-resale-marketplace/ui-ux.md) | AC | Phase 4* | ⬜ Planned |
| SCR-RSL-012 | Giám sát saga bán lại | `/ops/resale/sagas` | Ops | [MOD-10](../06-modules/10-resale-marketplace/ui-ux.md) | OP | Phase 4* | ⬜ Planned |
| SCR-RSL-013 | Hàng đợi hồ sơ rủi ro đầu cơ | `/admin/resale/risk-cases` | Admin | [MOD-10](../06-modules/10-resale-marketplace/ui-ux.md) | AD, SA | Phase 4* | ⬜ Planned |
| SCR-RSL-014 | Chi tiết hồ sơ rủi ro & tạm ngừng | `/admin/resale/risk-cases/:caseId` | Admin | [MOD-10](../06-modules/10-resale-marketplace/ui-ux.md) | AD, SA | Phase 4* | ⬜ Planned |
| SCR-RSL-015 | Dashboard chuyển nhượng nền tảng | `/admin/resale` | Admin | [MOD-10](../06-modules/10-resale-marketplace/ui-ux.md) | AD, SA | Phase 4* | ⬜ Planned |
| SCR-RSL-016 | Sàn vé bán lại (toàn sàn) | `/resale` | Customer | [MOD-10](../06-modules/10-resale-marketplace/ui-ux.md) | GU, CU | Phase 4* | ⬜ Planned |
| SCR-AIM-001 | Danh mục dataset | `/ops/analytics/ml/datasets` | Ops | [MOD-11](../06-modules/11-ai-machine-learning/ui-ux.md) | AN, AD, SA | Phase 5* | ⬜ Planned |
| SCR-AIM-002 | Chi tiết dataset | `/ops/analytics/ml/datasets/:datasetId` | Ops | [MOD-11](../06-modules/11-ai-machine-learning/ui-ux.md) | AN | Phase 5* | ⬜ Planned |
| SCR-AIM-003 | Feature specs | `/ops/analytics/ml/feature-specs` | Ops | [MOD-11](../06-modules/11-ai-machine-learning/ui-ux.md) | AN | Phase 5* | ⬜ Planned |
| SCR-AIM-004 | Mô hình & phiên bản | `/ops/analytics/ml/models/:modelId` | Ops | [MOD-11](../06-modules/11-ai-machine-learning/ui-ux.md) | OP, AN, AD | Phase 5* | ⬜ Planned |
| SCR-AIM-005 | Báo cáo đánh giá (model card) | `/ops/analytics/ml/models/:modelId/versions/:versionId` | Ops | [MOD-11](../06-modules/11-ai-machine-learning/ui-ux.md) | AN, AD | Phase 5* | ⬜ Planned |
| SCR-AIM-006 | Duyệt promotion | `/admin/ml/approvals` | Admin | [MOD-11](../06-modules/11-ai-machine-learning/ui-ux.md) | — | Phase 5* | ⚠️ Deprecated (ADR-014) |
| SCR-AIM-007 | Dashboard dự báo sự kiện | `/organizer/reports/events/:eventId/forecasts` | Organizer · Finance | [MOD-11](../06-modules/11-ai-machine-learning/ui-ux.md) | OR, AC, AN | Phase 5* | ⬜ Planned |
| SCR-AIM-008 | Cảnh báo bất thường & rủi ro | `/ops/anomalies` | Ops | [MOD-11](../06-modules/11-ai-machine-learning/ui-ux.md) | OP, AN, AD | Phase 5* | ⬜ Planned |
| SCR-AIM-009 | Phân nhóm khách | `/ops/analytics/segments`<br>`/organizer/reports/segments` | Ops · Organizer | [MOD-11](../06-modules/11-ai-machine-learning/ui-ux.md) | OR, AN | Phase 5* | ⬜ Planned |
| SCR-AIM-010 | Panel bỏ hàng đợi | `/ops/queue-rooms/:roomId` | Ops (nhúng) | [MOD-11](../06-modules/11-ai-machine-learning/ui-ux.md) | OR, OP | Phase 5* | ⬜ Planned |
| SCR-AIM-011 | Khối "Gợi ý cho bạn" | `/events` | Customer (nhúng) | [MOD-11](../06-modules/11-ai-machine-learning/ui-ux.md) | GU, CU | Phase 5* | ⬜ Planned |
| SCR-AIM-012 | Chính sách ML & kill switch | `/admin/ml/policy` | Admin | [MOD-11](../06-modules/11-ai-machine-learning/ui-ux.md) | SA | Phase 5* | ⬜ Planned |
| SCR-AIM-013 | Trung tâm báo cáo nhà tổ chức | `/organizer/reports` | Organizer | [MOD-11](../06-modules/11-ai-machine-learning/ui-ux.md) | OR, AN | Phase 5* | ⬜ Planned |
| SCR-AIM-014 | Báo cáo sự kiện & sau sự kiện | `/organizer/reports/events/:eventId` | Organizer | [MOD-11](../06-modules/11-ai-machine-learning/ui-ux.md) | OR, VM, AN | Phase 5* | ⬜ Planned |
| SCR-AIM-015 | Báo cáo tài chính | `/finance/reports` | Finance | [MOD-11](../06-modules/11-ai-machine-learning/ui-ux.md) | AC | Phase 5* | ⬜ Planned |
| SCR-AIM-016 | Dashboard phân tích tổng quan | `/ops/analytics` | Ops | [MOD-11](../06-modules/11-ai-machine-learning/ui-ux.md) | OP, AN | Phase 5* | ⬜ Planned |
| SCR-AIM-017 | Thư viện báo cáo & lịch gửi | `/ops/analytics/reports`<br>`/organizer/reports/library`<br>`/finance/reports/library` | Ops · Organizer · Finance | [MOD-11](../06-modules/11-ai-machine-learning/ui-ux.md) | OR, AC, OP, AN | Phase 5* | ⬜ Planned |
| SCR-AIM-018 | Giám sát mô hình & chế độ dự phòng | `/ops/analytics/ml/monitoring` | Ops | [MOD-11](../06-modules/11-ai-machine-learning/ui-ux.md) | OP, AN, SA | Phase 5* | ⬜ Planned |
| SCR-AIM-019 | Phân tích giá & khuyến mãi | `/organizer/reports/events/:eventId/pricing` | Organizer | [MOD-11](../06-modules/11-ai-machine-learning/ui-ux.md) | OR, AC, AN | Phase 5* | ⬜ Planned |
| SCR-AIM-020 | Khối "Sự kiện tương tự" | `/events/:eventSlug` | Customer (nhúng) | [MOD-11](../06-modules/11-ai-machine-learning/ui-ux.md) | GU, CU | Phase 5* | ⬜ Planned |
| SCR-AIM-021 | Gợi ý khu vực khi chọn ghế | `/events/:eventSlug/performances/:performanceId/seats` | Customer (nhúng) | [MOD-11](../06-modules/11-ai-machine-learning/ui-ux.md) | GU, CU | Phase 5* | ⬜ Planned |
| SCR-RCV-001 | Danh sách sự cố | `/ops/incidents` | Ops | [MOD-12](../06-modules/12-adaptive-recovery/ui-ux.md) | OP, AD, SA | Phase 4* | ⬜ Planned |
| SCR-RCV-002 | Báo cáo sự cố | `/ops/incidents/new`<br>`/staff/incidents/new`<br>`/organizer/incidents/new` | Ops · Staff · Organizer | [MOD-12](../06-modules/12-adaptive-recovery/ui-ux.md) | OR, VM, ST, OP | Phase 4* | ⬜ Planned |
| SCR-RCV-003 | Chi tiết sự cố & phạm vi ảnh hưởng | `/ops/incidents/:incidentId` | Ops | [MOD-12](../06-modules/12-adaptive-recovery/ui-ux.md) | OR, AC, OP | Phase 4* | ⬜ Planned |
| SCR-RCV-004 | Lập & so sánh phương án | `/ops/incidents/:incidentId/plans/:planId` | Ops | [MOD-12](../06-modules/12-adaptive-recovery/ui-ux.md) | OP | Phase 4* | ⬜ Planned |
| SCR-RCV-005 | Phê duyệt nghiệp vụ (Organizer) | `/organizer/recovery/plans/:planId` | Organizer | [MOD-12](../06-modules/12-adaptive-recovery/ui-ux.md) | OR | Phase 4* | ⬜ Planned |
| SCR-RCV-006 | Duyệt tài chính (Accountant) | `/finance/recovery-approvals` | Finance | [MOD-12](../06-modules/12-adaptive-recovery/ui-ux.md) | AC | Phase 4* | ⬜ Planned |
| SCR-RCV-007 | Theo dõi thực thi & phản hồi | `/ops/incidents/:incidentId/execution` | Ops | [MOD-12](../06-modules/12-adaptive-recovery/ui-ux.md) | OP | Phase 4* | ⬜ Planned |
| SCR-RCV-008 | Đề xuất cho khách | `/me/recovery-offers/:offerId` | Customer | [MOD-12](../06-modules/12-adaptive-recovery/ui-ux.md) | CU | Phase 4* | ⬜ Planned |
| SCR-RCV-009 | Báo cáo sau sự cố | `/ops/incidents/:incidentId/report` | Ops | [MOD-12](../06-modules/12-adaptive-recovery/ui-ux.md) | OR, AC, OP, AN, AD, SA | Phase 4* | ⬜ Planned |
| SCR-RCV-010 | Chính sách phục hồi | `/organizer/events/:eventId/recovery-policy`<br>`/admin/settings/recovery-policy` | Organizer · Admin | [MOD-12](../06-modules/12-adaptive-recovery/ui-ux.md) | OR, SA | Phase 4* | ⬜ Planned |
| SCR-RCV-011 | Dashboard sự cố (Operations Center) | `/ops/incidents/dashboard` | Ops | [MOD-12](../06-modules/12-adaptive-recovery/ui-ux.md) | OP, AN, AD, SA | Phase 4* | ⬜ Planned |
| SCR-RCV-012 | Sự cố của sự kiện (Organizer Portal) | `/organizer/incidents`<br>`/organizer/incidents/:incidentId` | Organizer | [MOD-12](../06-modules/12-adaptive-recovery/ui-ux.md) | OR, VM | Phase 4* | ⬜ Planned |
| SCR-RCV-013 | Tiến độ hoàn tiền của sự cố | `/ops/incidents/:incidentId/refunds` | Ops | [MOD-12](../06-modules/12-adaptive-recovery/ui-ux.md) | AC, OP | Phase 4* | ⬜ Planned |
| SCR-RCV-014 | Sai lệch dữ liệu & thanh toán chưa có vé | `/ops/incidents/:incidentId/discrepancies` | Ops | [MOD-12](../06-modules/12-adaptive-recovery/ui-ux.md) | AC, OP | Phase 4* | ⬜ Planned |
| SCR-LAB-001 | Lab Dashboard | `/ops/lab` | Ops | [MOD-13](../06-modules/13-performance-laboratory/ui-ux.md) | OP, AN, AD, SA | Phase 5* | ⬜ Planned |
| SCR-LAB-002 | Scenario Registry & Editor | `/ops/lab/scenarios`<br>`/ops/lab/scenarios/:scenarioId` | Ops | [MOD-13](../06-modules/13-performance-laboratory/ui-ux.md) | OP, AN, AD, SA | Phase 5* | ⬜ Planned |
| SCR-LAB-003 | Dataset Manager | `/ops/lab/datasets` | Ops | [MOD-13](../06-modules/13-performance-laboratory/ui-ux.md) | OP, AN, SA | Phase 5* | ⬜ Planned |
| SCR-LAB-004 | Launch Run | `/ops/lab/runs/new` | Ops | [MOD-13](../06-modules/13-performance-laboratory/ui-ux.md) | OP, AN, SA | Phase 5* | ⬜ Planned |
| SCR-LAB-005 | Run Monitor (Test Dashboard theo run) | `/ops/lab/runs/:runId` | Ops | [MOD-13](../06-modules/13-performance-laboratory/ui-ux.md) | OP, AN, AD, SA | Phase 5* | ⬜ Planned |
| SCR-LAB-006 | Run Report | `/ops/lab/runs/:runId/report` | Ops | [MOD-13](../06-modules/13-performance-laboratory/ui-ux.md) | OP, AN, AD, SA | Phase 5* | ⬜ Planned |
| SCR-LAB-007 | Result Comparison | `/ops/lab/compare` | Ops | [MOD-13](../06-modules/13-performance-laboratory/ui-ux.md) | OP, AN, SA | Phase 5* | ⬜ Planned |
| SCR-LAB-008 | Algorithm Benchmark Board | `/ops/lab/benchmarks` | Ops | [MOD-13](../06-modules/13-performance-laboratory/ui-ux.md) | OP, AN, SA | Phase 5* | ⬜ Planned |
| SCR-LAB-009 | Lab Settings | `/admin/lab/settings` | Admin | [MOD-13](../06-modules/13-performance-laboratory/ui-ux.md) | SA | Phase 5* | ⬜ Planned |
| SCR-LAB-010 | Approval Queue | — | (theo màn hình gốc) | [MOD-13](../06-modules/13-performance-laboratory/ui-ux.md) | — | Phase 5* | ⚠️ Deprecated (ADR-014) |
| SCR-LAB-011 | Scalability Report | `/ops/lab/runs/:runId/scalability` | Ops | [MOD-13](../06-modules/13-performance-laboratory/ui-ux.md) | OP, AN, AD, SA | Phase 5* | ⬜ Planned |
| SCR-LAB-012 | Correctness Board | `/ops/lab/correctness` | Ops | [MOD-13](../06-modules/13-performance-laboratory/ui-ux.md) | OP, AN, AD, SA | Phase 5* | ⬜ Planned |
| SCR-OPS-001 | System Health | `/ops/system/health` | Ops | [MOD-14](../06-modules/14-infrastructure-devops/ui-ux.md) | OP, AD, SA | Phase 1 | ⬜ Planned |
| SCR-OPS-002 | Background Jobs | `/ops/system/jobs` | Ops | [MOD-14](../06-modules/14-infrastructure-devops/ui-ux.md) | OP, SA | Phase 2 | ⬜ Planned |
| SCR-OPS-003 | Job Detail | `/ops/system/jobs/:jobId` | Ops | [MOD-14](../06-modules/14-infrastructure-devops/ui-ux.md) | OP, SA | Phase 2 | ⬜ Planned |
| SCR-OPS-004 | Operations Dashboard | `/ops/system/dashboard` | Ops | [MOD-14](../06-modules/14-infrastructure-devops/ui-ux.md) | OP, AD, SA | Phase 2 | ⬜ Planned |
| SCR-OPS-005 | Notification Deliveries | `/ops/system/notifications` | Ops | [MOD-14](../06-modules/14-infrastructure-devops/ui-ux.md) | OP, SA | Phase 2 | ⬜ Planned |
| SCR-OPS-006 | Recovery Runs | `/ops/system/recovery` | Ops | [MOD-14](../06-modules/14-infrastructure-devops/ui-ux.md) | OP, AD, SA | Phase 5 | ⬜ Planned |
| SCR-OPS-007 | Feature Flags | `/admin/system/feature-flags` | Admin | [MOD-14](../06-modules/14-infrastructure-devops/ui-ux.md) | AD, SA | Phase 2 | ⬜ Planned |
| SCR-OPS-008 | Maintenance Windows | `/admin/system/maintenance` | Admin | [MOD-14](../06-modules/14-infrastructure-devops/ui-ux.md) | AD, SA | Phase 2 | ⬜ Planned |
| SCR-OPS-009 | System Limits | `/admin/system/limits` | Admin | [MOD-14](../06-modules/14-infrastructure-devops/ui-ux.md) | AD, SA | Phase 2 | ⬜ Planned |
| SCR-OPS-010 | Notification Templates | `/admin/notifications` | Admin | [MOD-14](../06-modules/14-infrastructure-devops/ui-ux.md) | AD, SA | Phase 1 | ⬜ Planned |
| SCR-OPS-011 | Template Editor | `/admin/notifications/:templateCode` | Admin | [MOD-14](../06-modules/14-infrastructure-devops/ui-ux.md) | AD, SA | Phase 2 | ⬜ Planned |
| SCR-OPS-012 | Notification Inbox | `/me/notifications` | Customer | [MOD-14](../06-modules/14-infrastructure-devops/ui-ux.md) | CU, OR, VM, ST, AC, OP, AN, AD, SA | Phase 1 | ⬜ Planned |
| SCR-OPS-013 | Maintenance Page | `/maintenance` | Customer | [MOD-14](../06-modules/14-infrastructure-devops/ui-ux.md) | Công khai (mọi role) | Phase 2 | ⬜ Planned |
| SCR-GSO-001 | Yêu cầu "Chỗ tốt nhất" | `/events/:eventSlug/performances/:performanceId/best-available` | Customer | [MOD-15](../06-modules/15-global-seat-optimization/ui-ux.md) | CU | Phase 3* | ⬜ Planned |
| SCR-GSO-002 | Kết quả phân bổ của tôi | `/me/allocations/:itemId` | Customer | [MOD-15](../06-modules/15-global-seat-optimization/ui-ux.md) | CU | Phase 3* | ⬜ Planned |
| SCR-GSO-003 | Danh sách batch phân bổ | `/organizer/events/:eventId/allocation-batches` | Organizer | [MOD-15](../06-modules/15-global-seat-optimization/ui-ux.md) | OR | Phase 3* | ⬜ Planned |
| SCR-GSO-004 | Cấu hình batch | `/organizer/events/:eventId/allocation-batches/:batchId/settings` | Organizer | [MOD-15](../06-modules/15-global-seat-optimization/ui-ux.md) | OR | Phase 3* | ⬜ Planned |
| SCR-GSO-005 | Kết quả và duyệt batch | `/organizer/events/:eventId/allocation-batches/:batchId` | Organizer | [MOD-15](../06-modules/15-global-seat-optimization/ui-ux.md) | OR | Phase 3* | ⬜ Planned |
| SCR-GSO-006 | Giám sát phân bổ | `/ops/optimization/batches` | Ops | [MOD-15](../06-modules/15-global-seat-optimization/ui-ux.md) | OP, AN | Phase 3* | ⬜ Planned |
| SCR-GSO-007 | So sánh chiến lược và chạy thử | `/ops/optimization/compare` | Ops | [MOD-15](../06-modules/15-global-seat-optimization/ui-ux.md) | OP, AN | Phase 3* | ⬜ Planned |
| SCR-GSO-008 | Giới hạn solver | `/admin/settings/allocation-solver` | Admin | [MOD-15](../06-modules/15-global-seat-optimization/ui-ux.md) | SA | Phase 3* | ⬜ Planned |
| SCR-GSO-009 | Phân tích kho ghế và nhu cầu | `/ops/optimization/analysis/:performanceId` | Ops | [MOD-15](../06-modules/15-global-seat-optimization/ui-ux.md) | OP, AN | Phase 3* | ⬜ Planned |
| SCR-GSO-010 | Hồ sơ trọng số mục tiêu | `/organizer/events/:eventId/optimization/profiles` | Organizer | [MOD-15](../06-modules/15-global-seat-optimization/ui-ux.md) | OR | Phase 3* | ⬜ Planned |
| SCR-GSO-011 | Không gian tối ưu của sự kiện | `/organizer/events/:eventId/optimization` | Organizer | [MOD-15](../06-modules/15-global-seat-optimization/ui-ux.md) | OR | Phase 3* | ⬜ Planned |
| SCR-GSO-012 | Đánh giá kết quả batch | `/ops/optimization/batches/:batchId/evaluation` | Ops | [MOD-15](../06-modules/15-global-seat-optimization/ui-ux.md) | OP, AN | Phase 3* | ⬜ Planned |
| SCR-FAE-001 | Trình cấu hình chính sách | `/organizer/events/:eventId/sales-phases/:phaseId/access-policy` | Organizer | [MOD-16](../06-modules/16-fair-access-engine/ui-ux.md) | OR, OP, AD | Phase 4* | ⬜ Planned |
| SCR-FAE-002 | So sánh mô phỏng chính sách | `/ops/simulation/access-policies` | Ops | [MOD-16](../06-modules/16-fair-access-engine/ui-ux.md) | OR, AN | Phase 4* | ⬜ Planned |
| SCR-FAE-003 | Đăng ký lottery (khách) | `/events/:eventSlug/lotteries/:drawId` | Customer | [MOD-16](../06-modules/16-fair-access-engine/ui-ux.md) | GU, CU | Phase 4* | ⬜ Planned |
| SCR-FAE-004 | Lottery của tôi | `/me/lotteries` | Customer | [MOD-16](../06-modules/16-fair-access-engine/ui-ux.md) | CU | Phase 4* | ⬜ Planned |
| SCR-FAE-005 | Kiểm chứng công khai | `/lotteries/:drawId/verify` | Customer | [MOD-16](../06-modules/16-fair-access-engine/ui-ux.md) | Công khai (mọi role) | Phase 4* | ⬜ Planned |
| SCR-FAE-006 | Giám sát phân phối (Operations) | `/ops/fairness/policies` | Ops | [MOD-16](../06-modules/16-fair-access-engine/ui-ux.md) | OP, AD, SA | Phase 4* | ⬜ Planned |
| SCR-FAE-007 | Báo cáo công bằng | `/ops/analytics/fairness/:policyId` | Ops | [MOD-16](../06-modules/16-fair-access-engine/ui-ux.md) | OR, OP, AN, AD | Phase 4* | ⬜ Planned |
| SCR-FAE-008 | Audit trail | `/admin/fairness/audit` | Admin | [MOD-16](../06-modules/16-fair-access-engine/ui-ux.md) | OP, AD, SA | Phase 4* | ⬜ Planned |
| SCR-FAE-009 | Xét duyệt loại entry | `/ops/fairness/draws/:drawId/exclusions` | Ops | [MOD-16](../06-modules/16-fair-access-engine/ui-ux.md) | OP | Phase 4* | ⬜ Planned |
| SCR-FAE-010 | Giới hạn mua của sự kiện | `/organizer/events/:eventId/purchase-limits` | Organizer | [MOD-16](../06-modules/16-fair-access-engine/ui-ux.md) | OR, OP, AD | Phase 4* | ⬜ Planned |
| SCR-FAE-011 | Quyền mua thành viên và nhóm khách | `/organizer/events/:eventId/sales-phases/:phaseId/entitlements` | Organizer | [MOD-16](../06-modules/16-fair-access-engine/ui-ux.md) | OR | Phase 4* | ⬜ Planned |
| SCR-FAE-012 | Hàng xét duyệt rủi ro | `/ops/fairness/risk` | Ops | [MOD-16](../06-modules/16-fair-access-engine/ui-ux.md) | OP, AD, SA | Phase 4* | ⬜ Planned |
| SCR-FAE-013 | Chi tiết hồ sơ rủi ro | `/ops/fairness/risk/:assessmentId` | Ops | [MOD-16](../06-modules/16-fair-access-engine/ui-ux.md) | OP | Phase 4* | ⬜ Planned |
| SCR-FAE-014 | Hàng khiếu nại (Operator) | `/ops/fairness/appeals` | Ops | [MOD-16](../06-modules/16-fair-access-engine/ui-ux.md) | OP | Phase 4* | ⬜ Planned |
| SCR-FAE-015 | Khiếu nại của tôi | `/me/appeals` | Customer | [MOD-16](../06-modules/16-fair-access-engine/ui-ux.md) | CU | Phase 4* | ⬜ Planned |
| SCR-FAE-016 | Trạng thái truy cập của tôi | `/me/access-status` | Customer | [MOD-16](../06-modules/16-fair-access-engine/ui-ux.md) | CU | Phase 4* | ⬜ Planned |
| SCR-FAE-017 | Bộ luật rủi ro | `/admin/fairness/risk-rules` | Admin | [MOD-16](../06-modules/16-fair-access-engine/ui-ux.md) | OP, AD, SA | Phase 4* | ⬜ Planned |
| SCR-FAE-018 | Quy tắc mua vé công bằng (công khai) | `/events/:eventSlug/fair-access-rules` | Customer | [MOD-16](../06-modules/16-fair-access-engine/ui-ux.md) | Công khai (mọi role) | Phase 4* | ⬜ Planned |
| SCR-FAE-019 | So sánh hiệu quả chính sách | `/ops/analytics/fairness/compare` | Ops | [MOD-16](../06-modules/16-fair-access-engine/ui-ux.md) | OR, OP, AN, AD | Phase 4* | ⬜ Planned |
| SCR-FAE-020 | Xem xét lại khiếu nại (Admin) | `/admin/fairness/appeals/escalated` | Admin | [MOD-16](../06-modules/16-fair-access-engine/ui-ux.md) | AD | Phase 4* | ⬜ Planned |
| SCR-FRG-001 | Fragmentation Dashboard (tab Tổng quan, Khu vực & nhóm) | `/ops/optimization/fragmentation/:performanceId`<br>`/organizer/events/:eventId/performances/:performanceId/fragmentation` | Ops · Organizer | [MOD-17](../06-modules/17-predictive-seat-fragmentation/ui-ux.md) | OR, VM, OP, AN, AD, SA | Phase 3* | ⬜ Planned |
| SCR-FRG-002 | Fragmentation Heatmap | `/ops/optimization/fragmentation/:performanceId/heatmap`<br>`/organizer/events/:eventId/performances/:performanceId/fragmentation/heatmap` | Ops · Organizer (nhúng) | [MOD-17](../06-modules/17-predictive-seat-fragmentation/ui-ux.md) | OR, VM, OP, AN | Phase 3* | ⬜ Planned |
| SCR-FRG-003 | Group Size, Group Demand & Forecast | `/ops/optimization/fragmentation/:performanceId/forecast`<br>`/organizer/events/:eventId/performances/:performanceId/fragmentation/forecast`<br>`/finance/events/:eventId/performances/:performanceId/fragmentation-revenue` | Ops · Organizer · Finance | [MOD-17](../06-modules/17-predictive-seat-fragmentation/ui-ux.md) | OR, AC, OP, AN | Phase 3* | ⬜ Planned |
| SCR-FRG-004 | Recommendations | `/organizer/events/:eventId/performances/:performanceId/fragmentation/recommendations`<br>`/ops/optimization/fragmentation/:performanceId/recommendations` | Organizer · Ops | [MOD-17](../06-modules/17-predictive-seat-fragmentation/ui-ux.md) | OR, OP | Phase 3* | ⬜ Planned |
| SCR-FRG-005 | Impact What-if, Option Comparison & Alternatives | `/ops/optimization/fragmentation/:performanceId/what-if`<br>`/organizer/events/:eventId/performances/:performanceId/fragmentation/what-if` | Ops · Organizer | [MOD-17](../06-modules/17-predictive-seat-fragmentation/ui-ux.md) | OR, OP, AN | Phase 3* | ⬜ Planned |
| SCR-FRG-006 | Fragmentation Policy | `/organizer/events/:eventId/settings/fragmentation`<br>`/admin/settings/fragmentation` | Organizer · Admin | [MOD-17](../06-modules/17-predictive-seat-fragmentation/ui-ux.md) | OR, SA | Phase 3* | ⬜ Planned |
| SCR-FRG-007 | Snapshot History | `/ops/optimization/fragmentation/:performanceId/snapshots`<br>`/organizer/events/:eventId/performances/:performanceId/fragmentation/snapshots` | Ops · Organizer | [MOD-17](../06-modules/17-predictive-seat-fragmentation/ui-ux.md) | OR, OP, AN | Phase 3* | ⬜ Planned |
| SCR-FRG-008 | Fragmentation Alerts | `/ops/optimization/fragmentation/alerts`<br>`/organizer/events/:eventId/fragmentation/alerts` | Ops · Organizer | [MOD-17](../06-modules/17-predictive-seat-fragmentation/ui-ux.md) | OR, VM, OP, AN | Phase 3* | ⬜ Planned |
| SCR-FRG-009 | Before/After Comparison | `/ops/optimization/fragmentation/:performanceId/comparisons`<br>`/organizer/events/:eventId/performances/:performanceId/fragmentation/comparisons` | Ops · Organizer | [MOD-17](../06-modules/17-predictive-seat-fragmentation/ui-ux.md) | OR, OP, AN | Phase 3* | ⬜ Planned |
| SCR-REC-001 | Panel "Ghế gợi ý cho bạn" | `/events/:eventSlug/performances/:performanceId/seats` | Customer (nhúng) | [MOD-18](../06-modules/18-explainable-recommendation/ui-ux.md) | GU, CU | Phase 3* | ⬜ Planned |
| SCR-REC-002 | Drawer "Vì sao gợi ý?" | nhúng | Customer (nhúng) | [MOD-18](../06-modules/18-explainable-recommendation/ui-ux.md) | GU, CU | Phase 3* | ⬜ Planned |
| SCR-REC-003 | So sánh phương án | `/events/:eventSlug/performances/:performanceId/seats/recommendations/compare` | Customer | [MOD-18](../06-modules/18-explainable-recommendation/ui-ux.md) | GU, CU | Phase 3* | ⬜ Planned |
| SCR-REC-004 | Sở thích chỗ ngồi | `/me/preferences/seating` | Customer (nhúng) | [MOD-18](../06-modules/18-explainable-recommendation/ui-ux.md) | CU | Phase 3* | ⬜ Planned |
| SCR-REC-005 | Preset trọng số | `/ops/analytics/recommendations/presets`<br>`/organizer/settings/recommendation-presets`<br>`/admin/settings/recommendation-presets` | Ops · Organizer · Admin | [MOD-18](../06-modules/18-explainable-recommendation/ui-ux.md) | OR, AN, SA | Phase 3* | ⬜ Planned |
| SCR-REC-006 | Hiệu quả gợi ý | `/ops/analytics/recommendations/insights`<br>`/organizer/events/:eventId/recommendations/insights` | Ops · Organizer | [MOD-18](../06-modules/18-explainable-recommendation/ui-ux.md) | OR, OP, AN | Phase 3* | ⬜ Planned |
| SCR-REC-007 | Điều khiển gợi ý | `/ops/performances/:performanceId/recommendation`<br>`/organizer/events/:eventId/performances/:performanceId/settings` | Ops · Organizer | [MOD-18](../06-modules/18-explainable-recommendation/ui-ux.md) | OR, OP, SA | Phase 3* | ⬜ Planned |
| SCR-REC-008 | Thử tình huống (What-if) | nhúng | Customer (nhúng) | [MOD-18](../06-modules/18-explainable-recommendation/ui-ux.md) | GU, CU | Phase 3* | ⬜ Planned |
| SCR-REC-009 | Nhật ký giải thích | `/ops/analytics/recommendations/explanation-logs`<br>`/organizer/events/:eventId/recommendations/explanation-logs` | Ops · Organizer | [MOD-18](../06-modules/18-explainable-recommendation/ui-ux.md) | OR, AN | Phase 3* | ⬜ Planned |
| SCR-TWN-001 | Simulation Dashboard | `/organizer/twin`<br>`/ops/simulation`<br>`/admin/simulation`<br>`/finance/simulation` | Organizer · Ops · Admin · Finance | [MOD-19](../06-modules/19-event-digital-twin/ui-ux.md) | OR, VM, AC, OP, AN, AD, SA | Phase 5* | ⬜ Planned |
| SCR-TWN-002 | Digital Twin Builder (wizard) | `/organizer/twin/scenarios/new`<br>`/organizer/twin/scenarios/:scenarioId/edit`<br>`/ops/simulation/scenarios/new`<br>`/ops/simulation/scenarios/:scenarioId/edit` | Organizer · Ops | [MOD-19](../06-modules/19-event-digital-twin/ui-ux.md) | OR, VM, OP, AN | Phase 5* | ⬜ Planned |
| SCR-TWN-003 | Scenario Detail | `/organizer/twin/scenarios/:scenarioId`<br>`/ops/simulation/scenarios/:scenarioId`<br>`/admin/simulation/scenarios/:scenarioId` | Organizer · Ops · Admin | [MOD-19](../06-modules/19-event-digital-twin/ui-ux.md) | OR, VM, OP, AN, AD, SA | Phase 5* | ⬜ Planned |
| SCR-TWN-004 | Run Monitor (live) | `/organizer/twin/runs/:runId`<br>`/ops/simulation/runs/:runId` | Organizer · Ops | [MOD-19](../06-modules/19-event-digital-twin/ui-ux.md) | OR, VM, AC, OP, AN, AD, SA | Phase 5* | ⬜ Planned |
| SCR-TWN-005 | Run Results & Event Log | `/organizer/twin/runs/:runId/results`<br>`/ops/simulation/runs/:runId/results`<br>`/admin/simulation/runs/:runId`<br>`/finance/simulation/runs/:runId` | Organizer · Ops · Admin · Finance | [MOD-19](../06-modules/19-event-digital-twin/ui-ux.md) | OR, VM, AC, OP, AN, AD, SA | Phase 5* | ⬜ Planned |
| SCR-TWN-006 | Scenario Comparison | `/organizer/twin/compare`<br>`/ops/simulation/compare` | Organizer · Ops | [MOD-19](../06-modules/19-event-digital-twin/ui-ux.md) | OR, VM, OP, AN | Phase 5* | ⬜ Planned |
| SCR-TWN-007 | What-if Analysis | `/organizer/twin/what-if`<br>`/ops/simulation/what-if` | Organizer · Ops | [MOD-19](../06-modules/19-event-digital-twin/ui-ux.md) | OR, OP, AN | Phase 5* | ⬜ Planned |
| SCR-TWN-008 | Export Report Dialog | nhúng | (theo màn hình gốc) (nhúng) | [MOD-19](../06-modules/19-event-digital-twin/ui-ux.md) | OR, VM, AC, OP, AN | Phase 5* | ⬜ Planned |
| SCR-TWN-009 | Risk Forecast (chạy lặp) | `/organizer/twin/replications/:groupId`<br>`/ops/simulation/replications/:groupId` | Organizer · Ops | [MOD-19](../06-modules/19-event-digital-twin/ui-ux.md) | OR, VM, AC, OP, AN, AD, SA | Phase 5* | ⬜ Planned |
| SCR-TWN-010 | Decision Support | `/organizer/twin/decisions/new`<br>`/organizer/twin/decisions/:analysisId`<br>`/ops/simulation/decisions/…`<br>`/finance/simulation/decisions/:analysisId` | Organizer · Ops · Finance | [MOD-19](../06-modules/19-event-digital-twin/ui-ux.md) | OR, VM, AC, OP, AN, AD, SA | Phase 5* | ⬜ Planned |
| SCR-TWN-011 | Simulation History | `/organizer/twin/history`<br>`/ops/simulation/history`<br>`/admin/simulation/history` | Organizer · Ops · Admin | [MOD-19](../06-modules/19-event-digital-twin/ui-ux.md) | OR, VM, AC, OP, AN, AD, SA | Phase 5* | ⬜ Planned |
| SCR-TWN-012 | Config Promotion (yêu cầu & trạng thái chuyển cấu hình) | `/organizer/twin/promotions/:promotionId`<br>`/ops/simulation/promotions/:promotionId` | Organizer · Ops (nhúng) | [MOD-19](../06-modules/19-event-digital-twin/ui-ux.md) | OR, OP, AN, AD, SA | Phase 5* | ⬜ Planned |
| SCR-TTM-001 | Tra cứu giao dịch | `/ops/timeline` | Ops | [MOD-20](../06-modules/20-transaction-time-machine/ui-ux.md) | AC, OP, AD, SA | Phase 5* | ⬜ Planned |
| SCR-TTM-002 | Timeline & trạng thái theo thời gian | `/ops/timeline/aggregates/:aggregateType/:aggregateId` | Ops | [MOD-20](../06-modules/20-transaction-time-machine/ui-ux.md) | AC, OP, AD, SA | Phase 5* | ⬜ Planned |
| SCR-TTM-003 | So sánh trạng thái | `/ops/timeline/compare` | Ops | [MOD-20](../06-modules/20-transaction-time-machine/ui-ux.md) | AC, OP, AD, SA | Phase 5* | ⬜ Planned |
| SCR-TTM-004 | Phiên replay, RCA, what-if | `/ops/timeline/replays/:sessionId` | Ops | [MOD-20](../06-modules/20-transaction-time-machine/ui-ux.md) | AC, OP, AN, AD, SA | Phase 5* | ⬜ Planned |
| SCR-TTM-005 | Trace | `/ops/timeline/traces/:traceId` | Ops | [MOD-20](../06-modules/20-transaction-time-machine/ui-ux.md) | OP, AD, SA | Phase 5* | ⬜ Planned |
| SCR-TTM-006 | Giao dịch bù trừ (tạo / chi tiết / thực thi) | `/ops/timeline/compensations/:compensationId`<br>`/ops/timeline/compensations/new` | Ops | [MOD-20](../06-modules/20-transaction-time-machine/ui-ux.md) | AC, OP | Phase 5* | ⬜ Planned |
| SCR-TTM-007 | Hàng đợi duyệt bù trừ | `/finance/compensations`<br>`/admin/compensations` | Finance · Admin | [MOD-20](../06-modules/20-transaction-time-machine/ui-ux.md) | AC, AD, SA | Phase 5* | ⬜ Planned |
| SCR-TTM-008 | Lịch sử phục hồi | `/ops/timeline/recovery-history`<br>`/organizer/recovery/history` | Ops · Organizer | [MOD-20](../06-modules/20-transaction-time-machine/ui-ux.md) | OR, AC, OP, AN, AD, SA | Phase 5* | ⬜ Planned |
| SCR-TTM-009 | Audit trail | `/admin/audit`<br>`/admin/audit/:auditLogId` | Admin | [MOD-20](../06-modules/20-transaction-time-machine/ui-ux.md) | AC, OP, AD, SA | Phase 5* | ⬜ Planned |
| SCR-TTM-010 | Danh sách hồ sơ điều tra | `/ops/timeline/investigations` | Ops | [MOD-20](../06-modules/20-transaction-time-machine/ui-ux.md) | AC, OP, AD, SA | Phase 5* | ⬜ Planned |
| SCR-TTM-011 | Không gian điều tra | `/ops/timeline/investigations/:investigationId` | Ops | [MOD-20](../06-modules/20-transaction-time-machine/ui-ux.md) | AC, OP, AD, SA | Phase 5* | ⬜ Planned |
| SCR-TTM-012 | Ngữ cảnh tại thời điểm | `/ops/timeline/context` | Ops | [MOD-20](../06-modules/20-transaction-time-machine/ui-ux.md) | AC, OP, AD, SA | Phase 5* | ⬜ Planned |
| SCR-TTM-013 | Truy vết đối chiếu (reconciliation trace) | `/finance/reconciliation/trace/:checkId`<br>`/ops/timeline/consistency/:checkId` | Finance · Ops | [MOD-20](../06-modules/20-transaction-time-machine/ui-ux.md) | AC, OP, AD, SA | Phase 5* | ⬜ Planned |
| SCR-TTM-014 | Danh mục & độ phủ lịch sử | `/ops/timeline/history-catalog` | Ops | [MOD-20](../06-modules/20-transaction-time-machine/ui-ux.md) | OP, AD, SA | Phase 5* | ⬜ Planned |
<!-- GEN:inv-catalog:end -->

## 4. Kiểm tra route ↔ portal (quyết định D14)

Phương pháp: với mỗi route của mỗi màn hình, suy ra portal từ prefix (`/organizer` → Organizer, `/staff` → Staff, `/finance` → Finance, `/ops` → Operations Center, `/admin` → Admin, còn lại → Customer) và so với cột Portal của module. Đồng thời dò các prefix **đã bỏ** theo D14: `/studio`, `/analytics`, `/simulation`, `/lab`, `/ops/time-machine`, `/admin/audit-trail`, `/ops/system-health`, `/ops/jobs`.

<!-- GEN:inv-routecheck:start -->
Không có route nào lệch portal: mọi route của 321 mã SCR (bỏ qua route cũ ghi trong ngoặc "route cũ"/"trước:"/"thay … đã bỏ") đều có prefix thuộc một portal mà màn hình khai báo.
<!-- GEN:inv-routecheck:end -->

Các route phụ được D14 chấp nhận và đang dùng: `/admin/simulation`, `/finance/simulation` (SCR-TWN-001/003/005/010/011), `/finance/timeline` (chưa có SCR nào dùng — xem §7), `/ops/timeline` (SCR-TTM-001..014), `/admin/audit` (SCR-TTM-009), `/ops/system/...` (SCR-OPS-001..006), `/ops/optimization/...` (SCR-GSO-006/007/009/012, SCR-FRG-001..009), `/ops/fairness` (SCR-FAE-006/009/012..014), `/admin/fairness` (SCR-FAE-008/017/020).

### 4.1. Route alias (cùng component, portal khác)

Alias do MOD-08 ghi ở cột Roles: một component, nhiều điểm vào theo portal; quyền vẫn do server kiểm tra theo PERM + scope.

<!-- GEN:inv-alias:start -->
| SCR | Route chính | Alias (portal) |
|---|---|---|
| SCR-PAY-005 | `/finance/refunds` | `/admin/refunds` (Admin), `/organizer/refunds` (Organizer) |
| SCR-PAY-007 | `/finance/refund-batches` | `/ops/refund-batches` (Ops) |
| SCR-PAY-008 | `/finance/refund-batches/:batchId` | `/ops/refund-batches/:batchId` (Ops) |
| SCR-PAY-010 | `/finance/reconciliation` | `/ops/reconciliation` (Ops) |
| SCR-PAY-016 | `/finance/wallets` | `/admin/wallets` (Admin), `/ops/wallets` (Ops) |
| SCR-PAY-020 | `/finance/dashboards/refunds` | `/ops/refunds/dashboard` (Ops), `/organizer/refunds/dashboard` (Organizer) |
| SCR-PAY-022 | `/finance/revenue` | `/ops/analytics/revenue` (Ops) |
<!-- GEN:inv-alias:end -->

## 5. Kiểm tra role ↔ quyền module (Deny)

Phương pháp: chuẩn hóa cột Roles của từng màn hình đang hiệu lực về 10 role; với module sở hữu, một role được coi là **Deny toàn module** khi **mọi** hàng PERM (không Deprecated) trong `roles-permissions.md` đều là `Deny`/`Deny¹`/`—` ở cột role đó (MOD-10, MOD-11 dùng bảng dạng danh sách — xét cột Role). Ghi nhận cặp (màn hình, role) mà role được màn hình cho phép nhưng Deny toàn module. Màn hình công khai ("Mọi role", "Tất cả") không xét.

<!-- GEN:inv-rolecheck:start -->
Không có cặp nào: mọi role mà cột Roles của màn hình nhắc tới đều có ít nhất một PERM không-Deny trong `roles-permissions.md` của module sở hữu.
<!-- GEN:inv-rolecheck:end -->

Bảng quyền tổng hợp dùng cho phép kiểm tra (✓ = có ít nhất một PERM không-Deny; ACCOUNTANT/ANALYST gộp cấp tổ chức và nền tảng):

<!-- GEN:inv-modaccess:start -->
| Module | GU | CU | OR | VM | ST | AC | OP | AN | AD | SA |
|---|---|---|---|---|---|---|---|---|---|---|
| MOD-01 ACC | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| MOD-02 EVT | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| MOD-03 MAP | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| MOD-04 BKG | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| MOD-05 WRM | ✓ | ✓ | ✓ | Deny | Deny | Deny | ✓ | ✓ | ✓ | ✓ |
| MOD-06 SSA | Deny | ✓ | ✓ | ✓ | Deny | Deny | ✓ | ✓ | ✓ | ✓ |
| MOD-07 PRC | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| MOD-08 PAY | Deny | ✓ | ✓ | Deny | Deny | ✓ | ✓ | ✓ | ✓ | ✓ |
| MOD-09 TKT | Deny | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| MOD-10 RSL | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| MOD-11 AIM | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| MOD-12 RCV | Deny | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| MOD-13 LAB | Deny | Deny | Deny | Deny | Deny | Deny | ✓ | ✓ | ✓ | ✓ |
| MOD-14 OPS | Deny | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| MOD-15 GSO | Deny | ✓ | ✓ | Deny | Deny | ✓ | ✓ | ✓ | ✓ | ✓ |
| MOD-16 FAE | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| MOD-17 FRG | Deny | Deny | ✓ | ✓ | Deny | ✓ | ✓ | ✓ | ✓ | ✓ |
| MOD-18 REC | ✓ | ✓ | ✓ | Deny | Deny | Deny | ✓ | ✓ | Deny | ✓ |
| MOD-19 TWN | Deny | Deny | ✓ | ✓ | Deny | ✓ | ✓ | ✓ | ✓ | ✓ |
| MOD-20 TTM | Deny | Deny | ✓ | Deny | Deny | ✓ | ✓ | ✓ | ✓ | ✓ |
<!-- GEN:inv-modaccess:end -->

Giới hạn của phép kiểm tra (không phải mâu thuẫn, cần xem ở từng màn hình):

| Giới hạn | Ví dụ | Xử lý ở UI |
|---|---|---|
| Kiểm tra ở mức module, không ở mức từng PERM | Role có PERM đọc nhưng màn hình có nút ghi | Ẩn nút ghi theo PERM của hành động (ví dụ Admin chỉ đọc ở SCR-BKG-008, SCR-WRM-004) |
| ACCOUNTANT/ANALYST cấp tổ chức vs nền tảng gộp chung | SCR-LAB-* chỉ Analyst **cấp nền tảng** (`LAB-C1..C5`); SCR-TWN-* chỉ Accountant **cấp tổ chức** (`TWN-C2`) | Ẩn mục menu theo scope của assignment ([navigation.md §2](navigation.md#2-portal-hiển-thị-theo-role)) |
| Quyền phụ thuộc phiên | SA thao tác ở SCR-BKG-008, SCR-BKG-010 chỉ trong phiên break-glass | Nút chỉ hiện trong phiên break-glass |

## 6. Va chạm route

Phương pháp: chuẩn hóa mọi tham số thành `:p`, bỏ query string, so path giữa các màn hình đang hiệu lực.

### 6.1. Route trùng chính xác

<!-- GEN:inv-collisions:start -->
| Path chuẩn hóa | Màn hình | Loại |
|---|---|---|
| `/checkout/:p` | SCR-BKG-002, SCR-PRC-007 | Trang + thành phần nhúng |
| `/events` | SCR-EVT-001, SCR-AIM-011 | Trang + thành phần nhúng |
| `/events/:p` | SCR-EVT-002, SCR-AIM-020 | Trang + thành phần nhúng |
| `/events/:p/performances/:p/seats` | SCR-MAP-017, SCR-BKG-001, SCR-SSA-001, SCR-AIM-021, SCR-REC-001 | Trang + thành phần nhúng |
| `/me/orders/:p` | SCR-BKG-003, SCR-PRC-018 | Trang + thành phần nhúng |
<!-- GEN:inv-collisions:end -->

Không còn cặp **hai trang độc lập** trùng path. Các nhóm trên là trang + thành phần nhúng (panel/component trên cùng trang) — hợp lệ. Riêng `/events/:p/performances/:p/seats` có hai panel gợi ý cùng vị trí (SCR-SSA-001 của MOD-06 và SCR-REC-001 của MOD-18) → dùng chung một panel theo **UI-OD-11** ([customer-portal.md](customer-portal.md#10-quyết-định-mở)). Màn hình Deprecated SCR-PRC-004/005 dùng cùng path với SCR-EVT-024/025 (khuyến mãi chuyển về MOD-02 — [spec-v2-mapping §5](../04-requirements/spec-v2-mapping.md#5-khuyến-mãi-tách-quản-lý-và-áp-dụng)); không dựng router cho mã Deprecated.

### 6.2. Không nhất quán gần va chạm (kiểm lại sau đồng bộ v2)

| # | Vấn đề | Màn hình | Trạng thái 20/12/2026 | Quyết định mở |
|---|---|---|---|---|
| RI-1 | Một tham số công khai /events/:eventSlug, phân giải sang ID trước khi dùng API | Customer Portal | Đã chuẩn hóa trong [navigation](navigation.md) | UI-OD-01 |
| RI-2 | Giám sát hàng đợi có hai path: `/ops/queues/:roomId` (SCR-WRM-004) và `/ops/queue-rooms/:roomId` (SCR-AIM-010, mô tả là tab của trang hàng đợi) | SCR-WRM-004, SCR-AIM-010 | Còn | UI-OD-22 |
| RI-3 | SCR-FRG-002 ghi lớp nhúng tại `/ops/performances/:performanceId/seat-map` — không màn hình nào có route này | SCR-FRG-002 | Còn | UI-OD-23 |
| RI-4 | SCR-REC-007 cho Organizer dùng `/organizer/events/:eventId/performances/:performanceId/settings` | SCR-REC-007 | **Đã xử lý**: route này nay là route phụ của chính SCR-REC-007 (MOD-18), không còn là route mồ côi | UI-OD-24 (đóng) |
| RI-5 | Route suất diễn phía Organizer lồng không thống nhất: `/organizer/performances/:performanceId/...` (SCR-TKT-006/008/009/010/017/018, SCR-MAP-008) vs `/organizer/events/:eventId/performances/:performanceId/...` (SCR-BKG-006/007/011, SCR-WRM-003/007, SCR-PRC-001..003, SCR-FRG-001..009, SCR-EVT-022) | Organizer Portal | Còn | UI-OD-02 |
| RI-6 | Segment `/checkout/:x` mang `holdId` (SCR-BKG-002, SCR-PRC-007) và `orderId` (SCR-PAY-002, SCR-PAY-017); `/checkout/resale/:transactionId` (SCR-RSL-005) | Customer Portal | Còn (static segment `resale` thắng tham số, không lỗi router) | UI-OD-25 |
| RI-7 | Tên tham số sự kiện phía Organizer `:id` (SCR-EVT-004..025) vs `:eventId` (module khác); tương tự `/organizer/venues/:id` (SCR-EVT-020/021) vs `:venueId` (SCR-MAP-001) | Organizer Portal | Còn | UI-OD-26 |
| RI-8 | Hai nhánh địa điểm phía Organizer: `/organizer/venues/...` (MOD-02) và `/organizer/studio/venues/:venueId/seat-maps` (MOD-03) | SCR-EVT-009/020/021, SCR-MAP-001/012 | Mới — chấp nhận được (Seat Map Studio là khu vực con), breadcrumb nối hai nhánh ([navigation.md §6](navigation.md#6-breadcrumb)) | — |
| RI-9 | `/ops/simulation/decisions/…` (SCR-TWN-010) ghi bằng dấu "…" thay vì path cụ thể | SCR-TWN-010 | Mới | UI-OD-27 |

### 6.3. Quyết định UI còn mở từ va chạm

Các mã UI-OD-22..27 được **định nghĩa tại đây**; UI-OD-01, 02 định nghĩa ở [navigation.md](navigation.md#9-quyết-định-mở), UI-OD-11 ở [customer-portal.md](customer-portal.md#10-quyết-định-mở).

| UI-OD | Va chạm | Câu hỏi cần chốt | Đề xuất tạm |
|---|---|---|---|
| UI-OD-22 | RI-2 | Path giám sát hàng đợi | Giữ `/ops/queues/:roomId`; SCR-AIM-010 là tab `?tab=abandonment` — cần MOD-11 sửa route |
| UI-OD-23 | RI-3 | Lớp heatmap rủi ro SCR-FRG-002 nhúng vào trang nào ở Ops | Nhúng vào SCR-MAP-008 `/ops/performances/:performanceId/heatmap` dạng lớp bật/tắt |
| UI-OD-24 | RI-4 | Điểm vào Organizer cho SCR-REC-007 | **Đóng** — MOD-18 đã khai báo route Organizer |
| UI-OD-25 | RI-6 | `/checkout/:x` mang `holdId` và `orderId` | Hai bước, URL đổi khi tạo đơn; ghi rõ trong [navigation.md §4.2](navigation.md#42-chuẩn-hóa-route-trước-khi-dựng-router) |
| UI-OD-26 | RI-7 | `:id` vs `:eventId`/`:venueId` | Thống nhất `:eventId`, `:venueId` khi khởi tạo router |
| UI-OD-27 | RI-9 | Path chi tiết quyết định của SCR-TWN-010 ở Ops | `/ops/simulation/decisions/new`, `/ops/simulation/decisions/:analysisId` (đối xứng nhánh Organizer) — cần MOD-19 xác nhận |

## 7. Khoảng trống phát hiện khi tổng hợp

<!-- GEN:inv-roots:start -->
| Prefix gốc | Có SCR tại đúng route gốc? | Màn hình |
|---|---|---|
| `/` (Customer Portal) | Có | SCR-EVT-016 |
| `/organizer` (Organizer Portal) | Không | redirect theo [navigation.md §3](navigation.md#3-trang-mặc-định-và-redirect-gốc) |
| `/staff` (Staff Portal) | Có | SCR-TKT-004 |
| `/finance` (Finance Portal) | Không | redirect theo [navigation.md §3](navigation.md#3-trang-mặc-định-và-redirect-gốc) |
| `/ops` (Operations Center) | Không | redirect theo [navigation.md §3](navigation.md#3-trang-mặc-định-và-redirect-gốc) |
| `/admin` (Admin Portal) | Không | redirect theo [navigation.md §3](navigation.md#3-trang-mặc-định-và-redirect-gốc) |
<!-- GEN:inv-roots:end -->

| # | Khoảng trống | Ảnh hưởng | Xử lý |
|---|---|---|---|
| GAP-1 | ~~Không có trang chủ `/`~~ | — | **Đã có** SCR-EVT-016 (`/`) |
| GAP-2 | Không có trang tổng quan tại `/organizer`, `/finance`, `/ops`, `/admin` | Người dùng vào prefix gốc | Redirect tới màn hình mặc định theo role ([navigation.md §3](navigation.md#3-trang-mặc-định-và-redirect-gốc)) |
| GAP-3 | ~~Không có trung tâm thông báo in-app~~ | — | **Đã có** SCR-OPS-012 `/me/notifications` + chuông trên header của cả 6 portal (MOD-14) |
| GAP-4 | Không có màn hình "Không có quyền" / "Không tìm thấy" dùng chung | Mọi portal | Trạng thái toàn cục trong [design-system.md §5](design-system.md#5-trạng-thái-chung-dùng-cho-mọi-màn-hình), không cấp SCR |
| GAP-5 | Không có màn hình chọn tổ chức/ngữ cảnh khi người dùng thuộc nhiều tổ chức | Organizer/Accountant/Analyst đa tổ chức | Cơ chế `ContextSwitcher` ([navigation.md §5](navigation.md#5-người-dùng-nhiều-role--chuyển-portal-và-ngữ-cảnh)) |
| GAP-6 | Prefix `/finance/timeline` được D14 chấp nhận nhưng chưa màn hình nào dùng; Accountant mở Time Machine qua `/ops/timeline` (SCR-TTM-001..004, 006) | Accountant phải sang Operations Center | Quyết định mở **UI-OD-28**: thêm route phụ `/finance/timeline` cho SCR-TTM-001 (MOD-20 quyết định) hay giữ link ngữ cảnh sang Ops |
| GAP-7 | Admin Portal không có hộp "Hỗ trợ" riêng: Admin xử lý case cấp 3 trong SCR-TKT-023 ở `/ops/support` | Admin phải mở Operations Center | Link ngữ cảnh từ Admin Portal ([administration-portal.md §7](administration-portal.md#7-hộp-thông-báo-và-hỗ-trợ)) |

## 8. Tài liệu liên quan

- [sitemap.md](sitemap.md) · [navigation.md](navigation.md) · [design-system.md](design-system.md) · [design-principles.md](design-principles.md)
- Portal: [customer-portal.md](customer-portal.md) · [organizer-portal.md](organizer-portal.md) ([seat-map-studio.md](seat-map-studio.md)) · [staff-portal.md](staff-portal.md) · [finance-portal.md](finance-portal.md) · [operations-center.md](operations-center.md) ([simulation-studio.md](simulation-studio.md)) · [administration-portal.md](administration-portal.md)
- [module-role-matrix.md](../06-modules/module-role-matrix.md) · [role-overview.md](../05-roles-permissions/role-overview.md) · [permission-matrix.md](../05-roles-permissions/permission-matrix.md)

## Cách thử bản mẫu

Mở [prototype.html](prototype.html) bằng trình duyệt. Các góc nhìn dùng chung một đơn mẫu, không xác thực thật. Đổi góc nhìn chỉ để so sánh vai trò.

1. Organizer khóa ghế mẫu trong bản nháp. Chuyển sang Khách, vào phòng chờ, chọn tối đa 6 ghế rồi giữ chỗ.
2. Tại checkout, bật cả giảm 100% và lỗi phát hành để thử WF15. Finance phải thấy đơn thiếu vé và không có payment.
3. Ops phát lại R5. Trở về Khách để xem vé, sau đó Staff xác nhận vào cửa. Lần quét tiếp theo bị chặn.
4. Admin xem trường hợp không thể tự duyệt. Chọn Làm lại để thử đơn có thu tiền.

Mẫu chỉ minh họa một số trạng thái của sáu portal. Thời gian chạy trên máy khách, chỉ dùng kiểm tra bố cục và hành trình. Ứng dụng thật lấy thời gian từ server, kiểm quyền và xử lý cạnh tranh tại backend.

# Permission Matrix — V-TICKET 2.0

> Ma trận quyền **tổng hợp** toàn bộ `PERM-<CODE>-NNN` của 20 module × 10 role (R01–R10 của đặc tả v2 ≡ ROLE-01–ROLE-10).
> **Nguồn đúng** cho từng ô là `roles-permissions.md` của module sở hữu (link ở đầu mỗi nhóm). File này được **sinh lại bằng script** từ 20 file đó ngày 20/12/2026 (đợt đồng bộ sau khi mở rộng module theo [đặc tả v2](../04-requirements/product-specification-v2.md), [ADR-014](../18-decisions/ADR-014-spec-v2-alignment.md)); giá trị ô được giữ **nguyên văn** (kể cả chú thích `¹`, `TWN-C1`, `LAB-C1`…). Khi sửa quyền, sửa file module trước rồi sinh lại file này (quy tắc đồng bộ: [docs/README.md §9](../README.md#9-quy-tắc-đồng-bộ-tài-liệu)).
> Quy ước role, scope, SoD, engine phê duyệt: [role-overview.md](role-overview.md). Cơ chế thực thi: [access-control.md](access-control.md).
> Trạng thái: **Đề xuất (Planned)** cho 19 module; riêng MOD-01 ACC đã seed `permissions`/`role_permissions` và guard `requirePermission` đang chạy trên nhánh `feature/01-account-identity` (21/12/2026, chưa commit) — khác biệt cài đặt ghi ở đầu [roles-permissions ACC](../06-modules/01-account-identity/roles-permissions.md).

## 1. Cách đọc

| Ký hiệu cột | Role | Alias đặc tả | | Ký hiệu cột | Role | Alias đặc tả |
|---|---|---|---|---|---|---|
| G | ROLE-01 `GUEST` | R01 | | AC | ROLE-06 `ACCOUNTANT` | R06 |
| CU | ROLE-02 `CUSTOMER` | R02 | | OP | ROLE-07 `OPERATOR` | R07 |
| OR | ROLE-03 `ORGANIZER` | R03 | | AN | ROLE-08 `ANALYST` | R08 |
| VM | ROLE-04 `VENUE_MANAGER` | R04 | | AD | ROLE-09 `ADMIN` | R09 |
| ST | ROLE-05 `STAFF` | R05 | | SA | ROLE-10 `SUPER_ADMIN` | R10 |

| Giá trị | Ý nghĩa ([role-overview §2.2](role-overview.md#22-quy-ước-giá-trị-trong-ma-trận-quyền)) |
|---|---|
| **Allow** | Được phép trên toàn phạm vi role assignment |
| **Deny** | Không được phép (deny-by-default) |
| **Own** | Chỉ dữ liệu do chính người dùng sở hữu |
| **Assigned** | Chỉ performance/cổng được phân công (STAFF; có thể thu hẹp thêm bằng `resource_type=GATE`) |
| **Organization** | Chỉ dữ liệu thuộc tổ chức (hoặc venue) của role assignment |
| **Conditional** | Được phép khi thỏa điều kiện ghi ở file module. Role **phê duyệt** luôn mang giá trị này (điều kiện người duyệt ≠ người khởi tạo, thực thi tại engine phê duyệt MOD-01) |
| **Approval Required** | Gán cho role **khởi tạo**: được tạo yêu cầu, chỉ có hiệu lực sau khi role khác phê duyệt qua `approval_requests` (MOD-01) |

Ký hiệu bổ sung (giữ nguyên từ file module):

- `Deny¹` — **quy ước chung toàn bộ tài liệu** (MT-02): role nghiệp vụ 03–10 tự nó không cấp quyền mua/sở hữu; người dùng vẫn thao tác như khách hàng qua role `CUSTOMER` gán ngầm (role-overview §2.1). Guard hợp quyền của mọi assignment nên hành vi thực tế không đổi ([access-control §3](access-control.md#3-tính-tập-quyền-hiệu-lực)).
- `Venue` (chỉ PERM-EVT-033, cột VENUE_MANAGER) — scope `VENUE` của assignment: chỉ venue được phân công. Thống kê tính như `Organization`.
- `TWN-C1`…`TWN-C6`, `LAB-C1`…`LAB-C5` — điều kiện có tiền tố module (MT-10), định nghĩa tại bảng "Điều kiện" của MOD-19 / MOD-13. Khi seed `role_permissions`, điều kiện mã hóa theo PERM, không theo nhãn.
- Giá trị ghép `… + Approval Required` (`Organization + Approval Required`, `TWN-C6 + Approval Required`): được khởi tạo trong phạm vi nêu trước dấu `+`, hiệu lực sau phê duyệt.
- Chỉ số trên **khác** `¹` đi kèm giá trị khác `Deny` (`Conditional²`, `Organization / Allow²`, `Allow⁴`, `Approval Required⁵`…) là chú thích **cục bộ của module** — tra tại chính file module.
- `Organization / Allow²`, `Organization / Allow³`, `Organization / Allow (TWN-C5)`: giá trị theo loại assignment của ACCOUNTANT/ANALYST — scope `ORGANIZATION` → Organization; scope `PLATFORM` → Allow (chỉ dữ liệu tổng hợp/ẩn danh). Ô `Organization` không kèm giải thích: assignment PLATFORM chỉ được mở rộng khi module ghi rõ ([module-role-matrix §2.1](../06-modules/module-role-matrix.md#21-accountant-và-analyst-cấp-tổ-chức-và-cấp-nền-tảng)); ngược lại áp [access-control §4.3](access-control.md#43-assignment-platform-gặp-giá-trị-organization).
- `Allow (chỉ đọc)`, `Allow (destructive: Approval Required)`: Allow kèm giới hạn ghi trong ngoặc.
- Hành động gạch ngang `~~…~~ — Deprecated (ADR-014)`: permission đã ngừng dùng sau đặc tả v2 (chuyển sang module khác hoặc engine phê duyệt chung). Mã **không tái sử dụng**; giá trị ô giữ nguyên để truy vết, guard không seed permission này.

**Quy tắc chuẩn hóa khi thống kê** (mục 2): `Deny…` → Deny; `TWN-Cn`, `LAB-Cn` (kể cả `TWN-C6 + Approval Required`) → Conditional; `Venue` → Organization; giá trị ghép lấy **thành phần đầu tiên** (`Organization / Allow²` → Organization; `Allow (destructive: Approval Required)` → Allow). Thống kê chỉ phục vụ so sánh độ rộng quyền, không thay thế giá trị nguyên văn.

## 2. Thống kê

Tổng số permission: **473** (trong đó **8 Deprecated**, còn hiệu lực **465**). Mỗi mã `PERM-<CODE>-NNN` định nghĩa đúng một lần tại module sở hữu; không có permission code trùng nhau giữa các module; mỗi resource thuộc đúng một module (MT-06). Bản tổng hợp trước đặc tả v2 có 330 permission.

### 2.1. Theo module

| MOD | Mã | Module | Nhóm | Phase | Số PERM | Trước v2 | Bổ sung v2 | Deprecated | Dải ID | File nguồn |
|---|---|---|---|---|---|---|---|---|---|---|
| MOD-01 | ACC | Account & Identity Management | A | Phase 1 | 57 | 32 | 25 | 0 | PERM-ACC-001..057 | [roles-permissions.md](../06-modules/01-account-identity/roles-permissions.md) |
| MOD-02 | EVT | Event Management | A | Phase 1 | 37 | 26 | 11 | 0 | PERM-EVT-001..037 | [roles-permissions.md](../06-modules/02-event-management/roles-permissions.md) |
| MOD-03 | MAP | Seat Map Engine | A | Phase 1 | 16 | 12 | 4 | 0 | PERM-MAP-001..016 | [roles-permissions.md](../06-modules/03-seat-map-engine/roles-permissions.md) |
| MOD-04 | BKG | Real-time Booking Engine | B | Phase 2 | 21 | 16 | 5 | 0 | PERM-BKG-001..021 | [roles-permissions.md](../06-modules/04-booking-engine/roles-permissions.md) |
| MOD-05 | WRM | Virtual Waiting Room | B | Phase 2 | 13 | 12 | 1 | 0 | PERM-WRM-001..013 | [roles-permissions.md](../06-modules/05-virtual-waiting-room/roles-permissions.md) |
| MOD-06 | SSA | Smart Seat Allocation | B | Phase 3 | 10 | 10 | 0 | 0 | PERM-SSA-001..010 | [roles-permissions.md](../06-modules/06-smart-seat-allocation/roles-permissions.md) |
| MOD-07 | PRC | Dynamic Pricing Engine | C | Phase 4 | 30 | 20 | 10 | 8 | PERM-PRC-001..030 | [roles-permissions.md](../06-modules/07-dynamic-pricing/roles-permissions.md) |
| MOD-08 | PAY | Wallet & Payment | C | Phase 2 | 35 | 24 | 11 | 0 | PERM-PAY-001..035 | [roles-permissions.md](../06-modules/08-wallet-payment/roles-permissions.md) |
| MOD-09 | TKT | Ticket Issuance & Check-in | D | Phase 2 | 32 | 18 | 14 | 0 | PERM-TKT-001..032 | [roles-permissions.md](../06-modules/09-ticket-checkin/roles-permissions.md) |
| MOD-10 | RSL | Ticket Resale Marketplace | D | Phase 4 | 23 | 20 | 3 | 0 | PERM-RSL-001..023 | [roles-permissions.md](../06-modules/10-resale-marketplace/roles-permissions.md) |
| MOD-11 | AIM | AI & Machine Learning | E | Phase 5 | 25 | 17 | 8 | 0 | PERM-AIM-001..025 | [roles-permissions.md](../06-modules/11-ai-machine-learning/roles-permissions.md) |
| MOD-12 | RCV | Adaptive Recovery Engine | E | Phase 4 | 32 | 22 | 10 | 0 | PERM-RCV-001..032 | [roles-permissions.md](../06-modules/12-adaptive-recovery/roles-permissions.md) |
| MOD-13 | LAB | Simulation & Performance Laboratory | F | Phase 5 | 15 | 15 | 0 | 0 | PERM-LAB-001..015 | [roles-permissions.md](../06-modules/13-performance-laboratory/roles-permissions.md) |
| MOD-14 | OPS | Infrastructure & DevOps | F | Phase 1 (cơ bản) → Phase 5 (hoàn thiện) | 14 | 3 | 11 | 0 | PERM-OPS-001..014 | [roles-permissions.md](../06-modules/14-infrastructure-devops/roles-permissions.md) |
| MOD-15 | GSO | Global Seat Optimization | G | Phase 3 | 19 | 15 | 4 | 0 | PERM-GSO-001..019 | [roles-permissions.md](../06-modules/15-global-seat-optimization/roles-permissions.md) |
| MOD-16 | FAE | Fair Access Engine | G | Phase 4 | 30 | 17 | 13 | 0 | PERM-FAE-001..030 | [roles-permissions.md](../06-modules/16-fair-access-engine/roles-permissions.md) |
| MOD-17 | FRG | Predictive Seat Fragmentation | G | Phase 3 | 11 | 9 | 2 | 0 | PERM-FRG-001..011 | [roles-permissions.md](../06-modules/17-predictive-seat-fragmentation/roles-permissions.md) |
| MOD-18 | REC | Explainable Seat Recommendation | G | Phase 3 | 14 | 12 | 2 | 0 | PERM-REC-001..014 | [roles-permissions.md](../06-modules/18-explainable-recommendation/roles-permissions.md) |
| MOD-19 | TWN | Event Digital Twin | G | Phase 5 | 15 | 11 | 4 | 0 | PERM-TWN-001..015 | [roles-permissions.md](../06-modules/19-event-digital-twin/roles-permissions.md) |
| MOD-20 | TTM | Transaction Time Machine | G | Phase 5 | 25 | 19 | 6 | 0 | PERM-TTM-001..025 | [roles-permissions.md](../06-modules/20-transaction-time-machine/roles-permissions.md) |
| | | **Tổng** | | | **473** | **330** | **143** | **8** | | |

### 2.2. Theo role (số ô sau chuẩn hóa, gồm cả PERM Deprecated)

| Role | Alias | Allow | Own | Organization | Assigned | Conditional | Approval Required | Deny | **Không Deny** | Không Deny, loại quyền dùng chung¹ | Không Deny, loại Deprecated |
|---|---|---|---|---|---|---|---|---|---|---|---|
| ROLE-01 `GUEST` | R01 | 16 | 3 | 0 | 0 | 5 | 0 | 449 | **24** | 9 | 24 |
| ROLE-02 `CUSTOMER` | R02 | 12 | 89 | 0 | 0 | 1 | 0 | 371 | **102** | 68 | 101 |
| ROLE-03 `ORGANIZER` | R03 | 12 | 25 | 158 | 0 | 32 | 4 | 242 | **231** | 197 | 225 |
| ROLE-04 `VENUE_MANAGER` | R04 | 10 | 26 | 32 | 0 | 24 | 0 | 381 | **92** | 58 | 92 |
| ROLE-05 `STAFF` | R05 | 10 | 25 | 0 | 15 | 3 | 0 | 420 | **53** | 19 | 53 |
| ROLE-06 `ACCOUNTANT` | R06 | 14 | 24 | 40 | 0 | 57 | 1 | 337 | **136** | 102 | 133 |
| ROLE-07 `OPERATOR` | R07 | 158 | 24 | 0 | 0 | 63 | 3 | 225 | **248** | 214 | 246 |
| ROLE-08 `ANALYST` | R08 | 12 | 25 | 52 | 0 | 43 | 1 | 340 | **133** | 99 | 131 |
| ROLE-09 `ADMIN` | R09 | 108 | 22 | 0 | 0 | 46 | 2 | 295 | **178** | 144 | 175 |
| ROLE-10 `SUPER_ADMIN` | R10 | 140 | 22 | 0 | 0 | 46 | 3 | 262 | **211** | 177 | 209 |

¹ "Quyền dùng chung" = permission không-Deny cho mọi role đã xác thực ROLE-02..10 (có thể kèm GUEST), dù giá trị từng ô có thể khác (ví dụ PERM-EVT-001 xem sự kiện công khai, PERM-ACC-006 đổi mật khẩu, PERM-AIM-018 gợi ý khu vực: CUSTOMER `Own` cá nhân hóa, role khác `Allow`). Cột này phản ánh quyền **đặc thù** của role. Hành động mua/sở hữu chỉ nằm ở cột CUSTOMER (`Deny¹` ở role 03–10).

## 3. Ma trận chi tiết theo module

### 3.1. MOD-01 ACC — Account & Identity Management (56 PERM)

Nguồn và chú thích: [06-modules/01-account-identity/roles-permissions.md](../06-modules/01-account-identity/roles-permissions.md)

| PERM | Code | Hành động | G | CU | OR | VM | ST | AC | OP | AN | AD | SA |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| PERM-ACC-001 | `account.register` | Đăng ký tài khoản | Allow | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-ACC-002 | `auth.login` | Đăng nhập | Allow | Own | Own | Own | Own | Own | Own | Own | Own | Own |
| PERM-ACC-003 | `auth.logout.own` | Đăng xuất | Deny | Own | Own | Own | Own | Own | Own | Own | Own | Own |
| PERM-ACC-004 | `email.verify.own` | Xác thực email | Allow | Own | Own | Own | Own | Own | Own | Own | Own | Own |
| PERM-ACC-005 | `password.reset` | Quên/đặt lại mật khẩu bằng token | Allow | Own | Own | Own | Own | Own | Own | Own | Own | Own |
| PERM-ACC-006 | `password.change.own` | Đổi mật khẩu | Deny | Own | Own | Own | Own | Own | Own | Own | Own | Own |
| PERM-ACC-007 | `profile.read.own` | Xem hồ sơ | Deny | Own | Own | Own | Own | Own | Own | Own | Own | Own |
| PERM-ACC-008 | `profile.update.own` | Sửa hồ sơ | Deny | Own | Own | Own | Own | Own | Own | Own | Own | Own |
| PERM-ACC-009 | `mfa.manage.own` | Quản lý 2FA | Deny | Own | Own | Own | Own | Conditional | Conditional | Own | Conditional | Conditional |
| PERM-ACC-010 | `session.manage.own` | Quản lý phiên | Deny | Own | Own | Own | Own | Own | Own | Own | Own | Own |
| PERM-ACC-011 | `device.manage.own` | Quản lý thiết bị | Deny | Own | Own | Own | Own | Own | Own | Own | Own | Own |
| PERM-ACC-012 | `activity.read.own` | Xem lịch sử hoạt động của mình | Deny | Own | Own | Own | Own | Own | Own | Own | Own | Own |
| PERM-ACC-013 | `organization.create` | Đăng ký tổ chức | Deny | Allow | Allow | Conditional | Conditional | Conditional | Deny | Conditional | Deny | Deny |
| PERM-ACC-014 | `organization.read` | Xem tổ chức | Deny | Deny | Organization | Organization | Assigned | Organization | Allow | Organization | Allow | Allow |
| PERM-ACC-015 | `organization.update.organization` | Sửa hồ sơ tổ chức | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-ACC-016 | `organization.verify` | Duyệt/từ chối tổ chức | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Conditional |
| PERM-ACC-017 | `organization.suspend` | Đình chỉ/mở lại tổ chức | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Conditional |
| PERM-ACC-018 | `member.read.organization` | Xem thành viên tổ chức | Deny | Deny | Organization | Organization | Deny | Organization | Deny | Organization | Allow | Allow |
| PERM-ACC-019 | `member.invite.organization` | Mời thành viên | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-ACC-020 | `member.remove.organization` | Gỡ thành viên / tự rời | Deny | Deny | Organization | Own | Own | Own | Deny | Own | Deny | Deny |
| PERM-ACC-021 | `role_assignment.manage.organization` | Gán/thu hồi role scope tổ chức | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-ACC-022 | `role_assignment.manage.platform` | Gán/thu hồi role nền tảng không đặc quyền | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Allow |
| PERM-ACC-023 | `role_assignment.request.privileged` | Yêu cầu gán/thu hồi ADMIN, SUPER_ADMIN | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Approval Required |
| PERM-ACC-024 | `role_assignment.approve.privileged` | Phê duyệt yêu cầu role đặc quyền | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Conditional |
| PERM-ACC-025 | `role_assignment.read` | Xem role assignment | Deny | Own | Organization | Own | Own | Own | Own | Own | Allow | Allow |
| PERM-ACC-026 | `user.list.platform` | Tra cứu người dùng (PII che) | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Allow | Allow |
| PERM-ACC-027 | `user.lock` | Khóa tài khoản | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Conditional |
| PERM-ACC-028 | `user.unlock` | Mở khóa tài khoản | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Conditional |
| PERM-ACC-029 | `user.force_credential_reset` | Buộc đặt lại mật khẩu/2FA | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Conditional |
| PERM-ACC-030 | `activity.read.platform` | Xem lịch sử hoạt động của user khác | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Conditional | Conditional |
| PERM-ACC-031 | `break_glass.activate` | Kích hoạt break-glass | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Conditional |
| PERM-ACC-032 | `role.configure` | Cấu hình ánh xạ role → permission | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Approval Required |
| PERM-ACC-033 | `otp.send` | Gửi/xác minh OTP | Allow | Own | Own | Own | Own | Own | Own | Own | Own | Own |
| PERM-ACC-034 | `auth.oauth.login` | Đăng nhập/liên kết Google | Allow | Own | Own | Own | Own | Own | Own | Own | Own | Own |
| PERM-ACC-035 | `auth.logout_all.own` | Đăng xuất khỏi tất cả thiết bị | Deny | Own | Own | Own | Own | Own | Own | Own | Own | Own |
| PERM-ACC-036 | `profile_preference.manage.own` | Quản lý sở thích, ghế yêu thích, nhu cầu tiếp cận | Deny | Own | Own | Own | Own | Own | Own | Own | Own | Own |
| PERM-ACC-037 | `notification_preference.manage.own` | Quản lý tùy chọn thông báo | Deny | Own | Own | Own | Own | Own | Own | Own | Own | Own |
| PERM-ACC-038 | `account.close.own` | Tự khóa / yêu cầu xóa tài khoản | Deny | Own | Conditional | Conditional | Own | Conditional | Conditional | Own | Conditional | Conditional |
| PERM-ACC-039 | `login_history.read.own` | Xem lịch sử đăng nhập của mình | Deny | Own | Own | Own | Own | Own | Own | Own | Own | Own |
| PERM-ACC-040 | `login_history.read.platform` | Xem lịch sử đăng nhập của user khác | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Conditional | Conditional |
| PERM-ACC-041 | `session_policy.configure` | Cấu hình giới hạn phiên theo role | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Allow |
| PERM-ACC-042 | `organization.transfer_ownership.organization` | Khởi tạo/hủy chuyển quyền sở hữu tổ chức | Deny | Deny | Conditional | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-ACC-043 | `organization.ownership.accept.own` | Chấp nhận/từ chối nhận quyền sở hữu tổ chức | Deny | Deny | Own | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-ACC-044 | `member.suspend.organization` | Tạm ngưng/kích hoạt lại thành viên tổ chức | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-ACC-045 | `role.read` | Xem danh mục role & permission | Deny | Deny | Allow | Deny | Deny | Deny | Allow | Deny | Allow | Allow |
| PERM-ACC-046 | `permission_history.read.organization` | Xem lịch sử thay đổi quyền của tổ chức | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-ACC-047 | `permission_history.read.platform` | Xem lịch sử thay đổi quyền toàn nền tảng | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Allow | Allow |
| PERM-ACC-048 | `violation.read.platform` | Xem hồ sơ vi phạm | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Allow | Allow |
| PERM-ACC-049 | `violation.report` | Báo cáo tài khoản vi phạm | Deny | Deny | Conditional | Deny | Deny | Deny | Allow | Deny | Allow | Allow |
| PERM-ACC-050 | `violation.resolve.platform` | Xử lý vi phạm (bỏ qua/cảnh báo/khóa) | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Conditional |
| PERM-ACC-051 | `approval.read` | Xem hộp phê duyệt & lịch sử phê duyệt | Deny | Deny | Organization | Organization | Deny | Conditional | Conditional | Deny | Conditional | Conditional |
| PERM-ACC-052 | `approval.decide` | Quyết định một bước phê duyệt | Deny | Deny | Conditional | Deny | Deny | Conditional | Conditional | Deny | Conditional | Conditional |
| PERM-ACC-053 | `approval.request` | Gửi yêu cầu phê duyệt | Deny | Deny | Conditional | Conditional | Deny | Conditional | Conditional | Deny | Conditional | Conditional |
| PERM-ACC-054 | `approval.cancel.own` | Hủy yêu cầu phê duyệt của mình | Deny | Deny | Own | Own | Deny | Own | Own | Deny | Own | Own |
| PERM-ACC-055 | `approval_policy.read` | Xem chính sách phê duyệt | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Allow | Allow |
| PERM-ACC-056 | `approval_policy.configure` | Cấu hình chính sách phê duyệt | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Conditional |
| PERM-ACC-057 | `invitation.respond.own` | Nhận / từ chối lời mời vào tổ chức | Deny | Own | Own | Own | Own | Own | Own | Own | Own | Own |

### 3.2. MOD-02 EVT — Event Management (37 PERM)

Nguồn và chú thích: [06-modules/02-event-management/roles-permissions.md](../06-modules/02-event-management/roles-permissions.md)

| PERM | Code | Hành động | G | CU | OR | VM | ST | AC | OP | AN | AD | SA |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| PERM-EVT-001 | `event.read.public` | Xem sự kiện công khai | Allow | Allow | Allow | Allow | Allow | Allow | Allow | Allow | Allow | Allow |
| PERM-EVT-002 | `event.create.organization` | Tạo sự kiện | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-EVT-003 | `event.update.organization` | Sửa sự kiện | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-EVT-004 | `event.copy.organization` | Sao chép sự kiện | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-EVT-005 | `event.submit.organization` | Nộp duyệt | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-EVT-006 | `event.review.platform` | Duyệt/từ chối sự kiện | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Conditional |
| PERM-EVT-007 | `event.publish.organization` | Công khai sự kiện | Deny | Deny | Conditional | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-EVT-008 | `event.postpone.organization` | Hoãn / dời lịch | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-EVT-009 | `event.cancel.request` | Khởi tạo hủy sự kiện/suất | Deny | Deny | Approval Required | Deny | Deny | Deny | Deny | Deny | Approval Required | Approval Required |
| PERM-EVT-010 | `event.cancel.approve` | Phê duyệt yêu cầu hủy | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Conditional |
| PERM-EVT-011 | `event.complete.organization` | Kết thúc sự kiện thủ công | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-EVT-012 | `event.read.organization` | Xem sự kiện nội bộ (mọi trạng thái) | Deny | Deny | Organization | Organization | Deny | Organization | Deny | Organization | Deny | Deny |
| PERM-EVT-013 | `event.read.platform` | Xem sự kiện toàn nền tảng | Deny | Deny | Deny | Deny | Deny | Deny | Allow | Deny | Allow | Allow |
| PERM-EVT-014 | `venue.manage.organization` | Quản lý địa điểm | Deny | Deny | Organization | Organization | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-EVT-015 | `venue.read.organization` | Xem địa điểm | Deny | Deny | Organization | Organization | Assigned | Organization | Allow | Organization | Allow | Allow |
| PERM-EVT-016 | `performance.manage.organization` | Quản lý suất diễn | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-EVT-017 | `performance.read.assigned` | Xem suất được phân công | Deny | Deny | Organization | Organization | Assigned | Organization | Allow | Organization | Allow | Allow |
| PERM-EVT-018 | `sales.control.organization` | Mở/tạm dừng/tiếp tục/đóng bán | Deny | Deny | Organization | Deny | Deny | Deny | Conditional | Deny | Deny | Deny |
| PERM-EVT-019 | `sales.pause.platform` | Tạm dừng bán khẩn cấp | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Deny | Deny |
| PERM-EVT-020 | `ticket_tier.manage.organization` | Quản lý hạng vé & phân bổ | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-EVT-021 | `inventory_quota.manage.organization` | Quản lý số lượng & holdback | Deny | Deny | Organization | Conditional | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-EVT-022 | `event_policy.manage.organization` | Sửa chính sách bán/hoàn tiền | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-EVT-023 | `event_policy.read.organization` | Xem chính sách (nội bộ, mọi phiên bản) | Deny | Deny | Organization | Organization | Deny | Organization | Allow | Organization | Allow | Allow |
| PERM-EVT-024 | `sales_phase.manage.organization` | Quản lý đợt mở bán | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-EVT-025 | `event_report.read.organization` | Xem báo cáo sự kiện của tổ chức | Deny | Deny | Organization | Conditional | Deny | Organization | Deny | Organization | Deny | Deny |
| PERM-EVT-026 | `event_report.read.platform` | Xem báo cáo sự kiện toàn nền tảng | Deny | Deny | Deny | Deny | Deny | Conditional | Allow | Conditional | Allow | Allow |
| PERM-EVT-027 | `event.feature.platform` | Đặt/gỡ sự kiện nổi bật trang chủ | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Allow | Allow |
| PERM-EVT-028 | `event_favorite.manage.own` | Yêu thích sự kiện | Deny | Own | Own | Own | Own | Own | Own | Own | Own | Own |
| PERM-EVT-029 | `organizer_follow.manage.own` | Theo dõi Ban tổ chức | Deny | Own | Own | Own | Own | Own | Own | Own | Own | Own |
| PERM-EVT-030 | `sale_subscription.manage.own` | Đăng ký thông báo mở bán | Deny | Own | Own | Own | Own | Own | Own | Own | Own | Own |
| PERM-EVT-031 | `event_content.manage.organization` | Quản lý nội dung, media, nghệ sĩ, nhà tài trợ, điều khoản | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-EVT-032 | `event_category.manage.platform` | Quản lý danh mục sự kiện | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Allow | Allow |
| PERM-EVT-033 | `venue_schedule.manage.venue` | Quản lý lịch địa điểm (thiết lập, bảo trì, giữ chỗ) | Deny | Deny | Organization | Venue | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-EVT-034 | `invitation.manage.organization` | Quản lý kho vé mời và phát hành vé mời | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-EVT-035 | `promotion.manage.organization` | Cấu hình chương trình khuyến mãi và voucher | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-EVT-036 | `promotion.approve.organization` | Phê duyệt khuyến mãi ngân sách lớn | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Deny | Deny | Deny |
| PERM-EVT-037 | `promotion_stats.read.organization` | Xem thống kê khuyến mãi | Deny | Deny | Organization | Deny | Deny | Organization | Allow | Organization | Allow | Allow |

### 3.3. MOD-03 MAP — Seat Map Engine (16 PERM)

Nguồn và chú thích: [06-modules/03-seat-map-engine/roles-permissions.md](../06-modules/03-seat-map-engine/roles-permissions.md)

| PERM | Code | Hành động | G | CU | OR | VM | ST | AC | OP | AN | AD | SA |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| PERM-MAP-001 | `seat_map.create` | Tạo sơ đồ | Deny | Deny | Organization | Organization | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-MAP-002 | `seat_map.read` | Đọc sơ đồ/version (kể cả draft) | Deny | Deny | Organization | Organization | Assigned | Deny | Allow | Organization | Allow | Allow |
| PERM-MAP-003 | `seat_map.update` | Sửa draft (mọi thao tác thiết kế) | Deny | Deny | Organization | Organization | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-MAP-004 | `seat_map.delete` | Xóa draft / sơ đồ chưa từng publish | Deny | Deny | Organization | Organization | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-MAP-005 | `seat_map.publish` | Publish version | Deny | Deny | Organization | Organization | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-MAP-006 | `seat_map.archive` | Archive version | Deny | Deny | Organization | Organization | Deny | Deny | Conditional | Deny | Deny | Deny |
| PERM-MAP-007 | `seat_map.import` | Import JSON | Deny | Deny | Organization | Organization | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-MAP-008 | `seat_map.export` | Export JSON | Deny | Deny | Organization | Organization | Deny | Deny | Allow | Organization | Allow | Allow |
| PERM-MAP-009 | `seat_map.read.public` | Xem sơ đồ đã publish của suất diễn công khai | Allow | Allow | Allow | Allow | Allow | Allow | Allow | Allow | Allow | Allow |
| PERM-MAP-010 | `seat_map.heatmap.read` | Xem heatmap | Deny | Deny | Organization | Organization | Deny | Deny | Allow | Conditional | Allow | Allow |
| PERM-MAP-011 | `seat_map.layout_change.request` | Đánh giá tác động đổi bố cục khi đang bán | Deny | Deny | Organization | Organization | Deny | Deny | Allow | Deny | Deny | Deny |
| PERM-MAP-012 | `seat_map.policy.configure` | Cấu hình chính sách sơ đồ nền tảng | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Allow |
| PERM-MAP-013 | `seat_map.manage` | Sửa thông tin sơ đồ, đánh dấu/bỏ đánh dấu mẫu | Deny | Deny | Organization | Organization | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-MAP-014 | `seat_map.revision.read` | Xem lịch sử chỉnh sửa (revision) | Deny | Deny | Organization | Organization | Deny | Deny | Allow | Deny | Allow | Allow |
| PERM-MAP-015 | `seat_map.change_request.create` | Tạo yêu cầu thay đổi sơ đồ đã mở bán | Deny | Deny | Organization | Organization | Deny | Deny | Conditional | Deny | Deny | Deny |
| PERM-MAP-016 | `seat_map.change_request.cancel.own` | Hủy yêu cầu thay đổi đang chờ | Deny | Deny | Own | Own | Deny | Deny | Own | Deny | Deny | Deny |

### 3.4. MOD-04 BKG — Real-time Booking Engine (21 PERM)

Nguồn và chú thích: [06-modules/04-booking-engine/roles-permissions.md](../06-modules/04-booking-engine/roles-permissions.md)

| PERM | Code | Hành động | G | CU | OR | VM | ST | AC | OP | AN | AD | SA |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| PERM-BKG-001 | `seat.read` | Xem trạng thái ghế (snapshot/delta) | Allow | Allow | Allow | Allow | Allow | Allow | Allow | Allow | Allow | Allow |
| PERM-BKG-002 | `seat.hold` | Giữ ghế (hold CUSTOMER) | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-BKG-003 | `seat.release.own` | Giải phóng hold/ghế của mình | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-BKG-004 | `booking.create` | Tạo đơn từ hold | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-BKG-005 | `booking.cancel.own` | Hủy đơn chờ thanh toán | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-BKG-006 | `booking.read.own` | Xem hold/đơn của mình | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-BKG-007 | `booking.read.organization` | Xem đơn của suất diễn thuộc tổ chức | Deny | Deny | Organization | Deny | Deny | Organization | Deny | Deny | Deny | Deny |
| PERM-BKG-008 | `booking.read.platform` | Xem hold/đơn/anomaly toàn nền tảng (PII che) | Deny | Deny | Deny | Deny | Deny | Conditional | Allow | Deny | Conditional | Allow |
| PERM-BKG-009 | `seat.block` | Khóa ghế AVAILABLE → BLOCKED | Deny | Deny | Conditional | Conditional | Deny | Deny | Conditional | Deny | Deny | Deny |
| PERM-BKG-010 | `seat.unblock` | Mở khóa ghế BLOCKED/MAINTENANCE/RESERVED → AVAILABLE | Deny | Deny | Conditional | Conditional | Deny | Deny | Conditional | Deny | Deny | Deny |
| PERM-BKG-011 | `seat.release.platform` | Giải phóng cưỡng bức hold kẹt | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Deny | Conditional |
| PERM-BKG-012 | `booking.reconcile` | Chạy reconcile giao dịch | Deny | Deny | Deny | Deny | Deny | Deny | Allow | Deny | Deny | Conditional |
| PERM-BKG-013 | `seat.hold.system` | Hold hệ thống RECOVERY/ALLOCATION | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Deny | Deny |
| PERM-BKG-014 | `booking.override` | Override policy cấu hình (đơn đoàn) | Deny | Deny | Approval Required | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-BKG-015 | `booking.inventory.prepare` | Khởi tạo tồn kho suất diễn | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-BKG-016 | `booking.inventory.read` | Xem tổng hợp tồn kho (đếm theo trạng thái/hạng vé) | Deny | Deny | Organization | Organization | Deny | Organization | Allow | Conditional | Allow | Allow |
| PERM-BKG-017 | `seat.maintenance` | Đặt / gỡ trạng thái MAINTENANCE | Deny | Deny | Deny | Conditional | Deny | Deny | Conditional | Deny | Deny | Deny |
| PERM-BKG-018 | `seat.reserve` | Đặt / gỡ trạng thái RESERVED (để dành) | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-BKG-019 | `booking.invitation.issue` | Phát hành vé mời / vé nội bộ từ ghế RESERVED | Deny | Deny | Conditional | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-BKG-020 | `booking.anomaly.manage` | Xử lý đơn hàng bất thường (hành động) | Deny | Deny | Deny | Deny | Deny | Deny | Allow | Deny | Deny | Conditional |
| PERM-BKG-021 | `booking.checkout.own` | Hoàn tất checkout của mình (người tham dự, voucher, xác nhận) | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |

### 3.5. MOD-05 WRM — Virtual Waiting Room (13 PERM)

Nguồn và chú thích: [06-modules/05-virtual-waiting-room/roles-permissions.md](../06-modules/05-virtual-waiting-room/roles-permissions.md)

| PERM | Code | Hành động | G | CU | OR | VM | ST | AC | OP | AN | AD | SA |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| PERM-WRM-001 | `queue.join` | Tham gia hàng đợi | Conditional | Allow | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-WRM-002 | `queue_entry.read.own` | Xem entry của mình (vị trí, ETA) | Own | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-WRM-003 | `queue_entry.leave.own` | Rời hàng đợi | Own | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-WRM-004 | `admission_token.claim.own` | Claim admission token | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-WRM-005 | `queue_room.read` | Xem cấu hình phòng chờ | Deny | Deny | Organization | Deny | Deny | Deny | Allow | Deny | Allow | Allow |
| PERM-WRM-006 | `queue_room.configure` | Cấu hình phòng chờ | Deny | Deny | Conditional | Deny | Deny | Deny | Conditional | Deny | Deny | Deny |
| PERM-WRM-007 | `queue_room.transition` | Chuyển trạng thái phòng (schedule/open/pause/resume/close) | Deny | Deny | Conditional | Deny | Deny | Deny | Allow | Deny | Deny | Deny |
| PERM-WRM-008 | `queue_rate.update` | Đổi tốc độ tiếp nhận | Deny | Deny | Conditional | Deny | Deny | Deny | Conditional | Deny | Deny | Deny |
| PERM-WRM-009 | `queue_metrics.read` | Xem số liệu hàng đợi | Deny | Deny | Organization | Deny | Deny | Deny | Allow | Conditional | Allow | Allow |
| PERM-WRM-010 | `queue_entry.list.platform` | Xem danh sách entry (đã che PII) | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Conditional | Conditional |
| PERM-WRM-011 | `queue_entry.reject` | Loại entry vi phạm (`REJECTED`) | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Deny | Deny |
| PERM-WRM-012 | `queue_policy.update.platform` | Cập nhật mặc định nền tảng | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Allow |
| PERM-WRM-013 | `queue_entry.recall.own` | Quay lại hàng sau khi bỏ lượt (recall) | Own | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |

### 3.6. MOD-06 SSA — Smart Seat Allocation (10 PERM)

Nguồn và chú thích: [06-modules/06-smart-seat-allocation/roles-permissions.md](../06-modules/06-smart-seat-allocation/roles-permissions.md)

| PERM | Code | Hành động | G | CU | OR | VM | ST | AC | OP | AN | AD | SA |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| PERM-SSA-001 | `allocation.suggest` | Yêu cầu gợi ý ghế | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-SSA-002 | `allocation.evaluate` | Chấm điểm lựa chọn thủ công | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-SSA-003 | `allocation_request.read.own` | Xem/so sánh request của mình | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-SSA-004 | `allocation_policy.read` | Xem chính sách phân bổ sự kiện | Deny | Deny | Organization | Organization | Deny | Deny | Allow | Organization | Allow | Allow |
| PERM-SSA-005 | `allocation_policy.update` | Sửa chính sách phân bổ sự kiện | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Deny | Deny | Conditional |
| PERM-SSA-006 | `allocation_policy.preview` | Xem trước chính sách (preview) | Deny | Deny | Organization | Deny | Deny | Deny | Allow | Organization | Deny | Allow |
| PERM-SSA-007 | `allocation_policy.update.platform` | Sửa mặc định nền tảng | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Allow |
| PERM-SSA-008 | `allocation.suspend` | Tạm dừng/mở lại gợi ý | Deny | Deny | Organization | Deny | Deny | Deny | Allow | Deny | Deny | Allow |
| PERM-SSA-009 | `allocation_request.read` | Xem log phân bổ | Deny | Deny | Organization | Deny | Deny | Deny | Allow | Organization | Conditional | Conditional |
| PERM-SSA-010 | `allocation_metrics.read` | Xem chỉ số phân bổ | Deny | Deny | Organization | Deny | Deny | Deny | Allow | Organization | Allow | Allow |

### 3.7. MOD-07 PRC — Dynamic Pricing Engine (30 PERM)

Nguồn và chú thích: [06-modules/07-dynamic-pricing/roles-permissions.md](../06-modules/07-dynamic-pricing/roles-permissions.md)

| PERM | Code | Hành động | G | CU | OR | VM | ST | AC | OP | AN | AD | SA |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| PERM-PRC-001 | `price.read.public` | Xem giá hiện hành công khai | Allow | Allow | Allow | Allow | Allow | Allow | Allow | Allow | Allow | Allow |
| PERM-PRC-002 | `price_table.create` | Tạo bảng giá (DRAFT) | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-PRC-003 | `price_table.update` | Sửa bảng giá DRAFT | Deny | Deny | Conditional | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-PRC-004 | `price_table.publish` | Công bố bảng giá | Deny | Deny | Approval Required | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-PRC-005 | `price_table.approve` | Duyệt bảng giá (trần/sàn, DYNAMIC) qua engine phê duyệt MOD-01 | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Deny | Deny | Deny |
| PERM-PRC-006 | `price_rule.manage` | Quản lý rule giá tĩnh (khu/hàng/ghế, đợt mở bán, biến thể) | Deny | Deny | Conditional | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-PRC-007 | `pricing.freeze` | Đóng băng / gỡ đóng băng giá động | Deny | Deny | Organization | Deny | Deny | Deny | Allow | Deny | Deny | Conditional |
| PERM-PRC-008 | `price_history.read` | Xem lịch sử giá nội bộ | Deny | Deny | Organization | Deny | Deny | Organization | Allow | Organization | Allow | Allow |
| PERM-PRC-009 | `price_history.read.public` | Xem lịch sử giá công khai | Allow | Allow | Allow | Allow | Allow | Allow | Allow | Allow | Allow | Allow |
| PERM-PRC-010 | `price_quote.create.own` | Báo giá giỏ hàng | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-PRC-011 | `promotion.create` | ~~Tạo khuyến mãi~~ — Deprecated (ADR-014) → MOD-02 §2.7 | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-PRC-012 | `promotion.update` | ~~Sửa / gửi khuyến mãi~~ — Deprecated (ADR-014) → MOD-02 §2.7 | Deny | Deny | Conditional | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-PRC-013 | `promotion.approve` | ~~Duyệt khuyến mãi~~ — Deprecated (ADR-014) → MOD-02 §2.7 | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Deny | Deny | Deny |
| PERM-PRC-014 | `promotion.suspend` | ~~Đình chỉ / tiếp tục khuyến mãi~~ — Deprecated (ADR-014) → MOD-02 §2.7 | Deny | Deny | Organization | Deny | Deny | Deny | Conditional | Deny | Conditional | Deny |
| PERM-PRC-015 | `voucher.issue` | ~~Phát mã voucher~~ — Deprecated (ADR-014) → MOD-02 §2.7 | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-PRC-016 | `voucher.apply.own` | Áp dụng voucher cho đơn của mình | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-PRC-017 | `voucher.read.own` | ~~Xem voucher được gán cho mình~~ — Deprecated (ADR-014) → MOD-02 §2.7 | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-PRC-018 | `promotion_report.read` | ~~Xem báo cáo khuyến mãi~~ — Deprecated (ADR-014) → MOD-02 §2.7 | Deny | Deny | Organization | Deny | Deny | Organization | Deny | Organization | Allow | Allow |
| PERM-PRC-019 | `promotion.read` | ~~Xem chi tiết khuyến mãi (nội bộ)~~ — Deprecated (ADR-014) → MOD-02 §2.7 | Deny | Deny | Organization | Deny | Deny | Organization | Allow | Organization | Allow | Allow |
| PERM-PRC-020 | `pricing_policy.platform.manage` | Quản lý giới hạn giá nền tảng | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Allow |
| PERM-PRC-021 | `pricing_policy.manage` | Tạo / sửa chính sách định giá (DRAFT) | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-PRC-022 | `pricing_policy.submit` | Gửi duyệt / rút chính sách định giá | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-PRC-023 | `pricing_policy.approve` | Duyệt chính sách định giá (qua engine MOD-01) | Deny | Deny | Deny | Deny | Deny | Organization | Deny | Deny | Conditional | Deny |
| PERM-PRC-024 | `pricing_policy.retire` | Ngừng (retire) chính sách định giá | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-PRC-025 | `pricing_policy.read` | Xem chính sách định giá | Deny | Deny | Organization | Deny | Deny | Organization | Allow | Organization | Allow | Allow |
| PERM-PRC-026 | `price_adjustment.read` | Xem điều chỉnh giá và lý do | Deny | Deny | Organization | Deny | Deny | Organization | Allow | Organization | Allow | Allow |
| PERM-PRC-027 | `pricing_analytics.read` | Xem phân tích giá (so sánh chính sách, chuyển đổi) | Deny | Deny | Organization | Deny | Deny | Organization | Allow | Organization | Allow | Allow |
| PERM-PRC-028 | `revenue_forecast.run` | Chạy dự báo doanh thu | Deny | Deny | Organization | Deny | Deny | Organization | Deny | Organization | Deny | Deny |
| PERM-PRC-029 | `price_simulation.run` | Chạy mô phỏng thay đổi giá | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Organization | Deny | Deny |
| PERM-PRC-030 | `price_snapshot.read` | Xem ảnh chụp giá của đơn | Deny | Own | Organization | Deny | Conditional | Organization | Allow | Deny | Allow | Allow |

### 3.8. MOD-08 PAY — Wallet & Payment (35 PERM)

Nguồn và chú thích: [06-modules/08-wallet-payment/roles-permissions.md](../06-modules/08-wallet-payment/roles-permissions.md)

| PERM | Code | Hành động | G | CU | OR | VM | ST | AC | OP | AN | AD | SA |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| PERM-PAY-001 | `wallet.read.own` | wallet · read | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-PAY-002 | `wallet.topup.own` | wallet · topup | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-PAY-003 | `payment.create.own` | payment · create | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-PAY-004 | `payment.read.own` | payment · read | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-PAY-005 | `payment.read.organization` | payment · read | Deny | Deny | Organization | Deny | Deny | Organization | Deny | Deny | Deny | Deny |
| PERM-PAY-006 | `payment.read.platform` | payment · read | Deny | Deny | Deny | Deny | Deny | Conditional | Conditional | Deny | Conditional | Conditional |
| PERM-PAY-007 | `payment.recover` | payment · recover | Deny | Deny | Deny | Deny | Deny | Deny | Allow | Deny | Deny | Deny |
| PERM-PAY-008 | `refund.request.own` | refund · request | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-PAY-009 | `refund.create` | refund · create | Deny | Deny | Approval Required | Deny | Deny | Approval Required | Approval Required | Deny | Approval Required | Deny |
| PERM-PAY-010 | `refund.approve` | refund · approve | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Deny | Deny | Deny |
| PERM-PAY-011 | `refund.read.own` | refund · read | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-PAY-012 | `refund.read` | refund · read | Deny | Deny | Organization | Deny | Deny | Organization | Allow | Deny | Allow | Deny |
| PERM-PAY-013 | `refund_batch.create` | refund_batch · create | Deny | Deny | Deny | Deny | Deny | Organization | Allow | Deny | Deny | Deny |
| PERM-PAY-014 | `refund_batch.approve` | refund_batch · approve | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Deny | Deny | Deny |
| PERM-PAY-015 | `refund_batch.control` | refund_batch · pause/resume/retry | Deny | Deny | Deny | Deny | Deny | Conditional | Allow | Deny | Deny | Deny |
| PERM-PAY-016 | `escrow.read` | escrow · read | Deny | Deny | Organization | Deny | Deny | Organization | Deny | Deny | Deny | Deny |
| PERM-PAY-017 | `escrow.freeze` | escrow · freeze/unfreeze | Deny | Deny | Deny | Deny | Deny | Organization | Conditional | Deny | Deny | Deny |
| PERM-PAY-018 | `fee_policy.read` | fee_policy · read | Deny | Deny | Organization | Deny | Deny | Allow | Deny | Deny | Allow | Allow |
| PERM-PAY-019 | `fee_policy.update` | fee_policy · update | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Allow |
| PERM-PAY-020 | `ledger.read` | ledger · read | Deny | Deny | Deny | Deny | Deny | Organization | Deny | Deny | Deny | Deny |
| PERM-PAY-021 | `reconciliation.run` | reconciliation · run | Deny | Deny | Deny | Deny | Deny | Allow | Allow | Deny | Deny | Deny |
| PERM-PAY-022 | `reconciliation.read` | reconciliation · read | Deny | Deny | Deny | Deny | Deny | Allow | Allow | Deny | Deny | Deny |
| PERM-PAY-023 | `reconciliation_item.resolve` | reconciliation_item · propose | Deny | Deny | Deny | Deny | Deny | Allow | Deny | Deny | Deny | Deny |
| PERM-PAY-024 | `reconciliation_item.approve` | reconciliation_item · approve | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Deny | Deny | Deny |
| PERM-PAY-025 | `wallet.read` | wallet · read | Deny | Deny | Deny | Deny | Deny | Conditional | Conditional | Deny | Conditional | Deny |
| PERM-PAY-026 | `wallet.lock` | wallet · lock/unlock | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Deny | Conditional | Deny |
| PERM-PAY-027 | `cancellation_fee_policy.update` | cancellation_fee_policy · update | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-PAY-028 | `ledger.manage` | ledger · rebuild cache / close account | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Deny | Deny | Deny |
| PERM-PAY-029 | `revenue.read` | revenue · read | Deny | Deny | Organization | Deny | Deny | Organization | Deny | Conditional | Deny | Deny |
| PERM-PAY-030 | `settlement.create` | settlement · create/submit | Deny | Deny | Deny | Deny | Deny | Organization | Deny | Deny | Deny | Deny |
| PERM-PAY-031 | `settlement.read` | settlement · read | Deny | Deny | Organization | Deny | Deny | Organization | Deny | Deny | Deny | Deny |
| PERM-PAY-032 | `settlement.approve` | settlement · approve | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Deny | Deny | Deny |
| PERM-PAY-033 | `settlement.payout` | settlement · payout | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Deny | Deny | Deny |
| PERM-PAY-034 | `finance_export.create` | finance_export · create | Deny | Deny | Conditional | Deny | Deny | Organization | Deny | Deny | Deny | Deny |
| PERM-PAY-035 | `payment.orphan.resolve` | payment · resolve orphan | Deny | Deny | Deny | Deny | Deny | Conditional | Allow | Deny | Deny | Deny |

### 3.9. MOD-09 TKT — Ticket Issuance & Check-in (32 PERM)

Nguồn và chú thích: [06-modules/09-ticket-checkin/roles-permissions.md](../06-modules/09-ticket-checkin/roles-permissions.md)

| PERM | Code | Hành động | G | CU | OR | VM | ST | AC | OP | AN | AD | SA |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| PERM-TKT-001 | `ticket.read.own` | ticket · read | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-TKT-002 | `ticket.read.organization` | ticket · read | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-TKT-003 | `ticket.read.platform` | ticket · read | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Conditional | Conditional |
| PERM-TKT-004 | `ticket.qr.own` | ticket · qr | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-TKT-005 | `ticket.download_pdf.own` | ticket · download_pdf | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-TKT-006 | `ticket.transfer.own` | ticket · transfer | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-TKT-007 | `ticket.reissue.own` | ticket · reissue | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-TKT-008 | `ticket.reissue` | ticket · reissue | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Conditional | Deny |
| PERM-TKT-009 | `ticket.revoke` | ticket · revoke | Deny | Deny | Conditional | Deny | Deny | Deny | Conditional | Deny | Conditional | Deny |
| PERM-TKT-010 | `ticket_ownership.read` | ticket_ownership · read | Deny | Own | Organization | Deny | Deny | Deny | Conditional | Deny | Conditional | Deny |
| PERM-TKT-011 | `ticket.verify.assigned` | ticket · verify | Deny | Deny | Deny | Deny | Assigned | Deny | Deny | Deny | Deny | Deny |
| PERM-TKT-012 | `ticket.checkin.assigned` | ticket · checkin | Deny | Deny | Deny | Deny | Assigned | Deny | Deny | Deny | Deny | Deny |
| PERM-TKT-013 | `checkin_stats.read` | checkin_stats · read | Deny | Deny | Organization | Conditional | Assigned | Deny | Allow | Organization | Allow | Allow |
| PERM-TKT-014 | `gate.manage` | gate · sync/update | Deny | Deny | Organization | Organization | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-TKT-015 | `staff_assignment.manage` | staff_assignment · create/revoke | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-TKT-016 | `checkin_offline.manage` | gate · enable_offline | Deny | Deny | Deny | Deny | Deny | Deny | Allow | Deny | Deny | Deny |
| PERM-TKT-017 | `ticket_signing_key.rotate` | ticket_signing_key · rotate | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Allow |
| PERM-TKT-018 | `checkin.read` | checkin · read | Deny | Deny | Organization | Deny | Assigned | Deny | Allow | Deny | Allow | Deny |
| PERM-TKT-019 | `ticket.attendee.update.own` | ticket · update_attendee | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-TKT-020 | `ticket.email.resend.own` | ticket · resend_email | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-TKT-021 | `ticket.transfer.respond.own` | ticket_transfer · accept/decline | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-TKT-022 | `ticket.checkin_manual.assigned` | ticket · checkin_manual | Deny | Deny | Deny | Deny | Assigned | Deny | Deny | Deny | Deny | Deny |
| PERM-TKT-023 | `checkin_exception.request.assigned` | checkin_exception · request | Deny | Deny | Deny | Deny | Assigned | Deny | Deny | Deny | Deny | Deny |
| PERM-TKT-024 | `checkin_exception.approve` | checkin_exception · approve/reject | Deny | Deny | Organization | Deny | Deny | Deny | Allow | Deny | Deny | Deny |
| PERM-TKT-025 | `gate_dispatch.manage` | gate_dispatch · create/cancel | Deny | Deny | Organization | Conditional | Deny | Deny | Allow | Deny | Deny | Deny |
| PERM-TKT-026 | `scan_anomaly.read` | scan_anomaly · read/acknowledge | Deny | Deny | Organization | Deny | Deny | Deny | Allow | Conditional | Allow | Deny |
| PERM-TKT-027 | `support_case.manage.own` | support_case · create/reply/attach/withdraw/reopen/rate | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-TKT-028 | `support_case.read` | support_case · read | Deny | Deny | Organization | Deny | Assigned | Conditional | Allow | Deny | Conditional | Deny |
| PERM-TKT-029 | `support_case.handle` | support_case · self_assign/reply/attach/transition/resolve | Deny | Deny | Deny | Deny | Assigned | Conditional | Allow | Deny | Conditional | Deny |
| PERM-TKT-030 | `support_case.assign` | support_case · assign/reassign | Deny | Deny | Deny | Deny | Deny | Deny | Allow | Deny | Allow | Deny |
| PERM-TKT-031 | `support_case.escalate` | support_case · escalate | Deny | Deny | Deny | Deny | Assigned | Conditional | Allow | Deny | Deny | Deny |
| PERM-TKT-032 | `support_satisfaction.read` | support_satisfaction · read | Deny | Deny | Organization | Deny | Deny | Deny | Allow | Organization | Allow | Deny |

### 3.10. MOD-10 RSL — Ticket Resale Marketplace (23 PERM)

Nguồn và chú thích: [06-modules/10-resale-marketplace/roles-permissions.md](../06-modules/10-resale-marketplace/roles-permissions.md)

| PERM | Code | Hành động | G | CU | OR | VM | ST | AC | OP | AN | AD | SA |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| PERM-RSL-001 | `resale_listing.create.own` | Tạo listing | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-RSL-002 | `resale_listing.cancel.own` | Hủy listing | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-RSL-003 | `resale_listing.update.own` | Sửa giá listing | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-RSL-004 | `resale_listing.list` | Tìm kiếm listing | Allow | Allow | Allow | Allow | Allow | Allow | Allow | Allow | Allow | Allow |
| PERM-RSL-005 | `resale_listing.read.own` | Xem listing của mình | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-RSL-006 | `resale_listing.read.organization` | Xem listing theo sự kiện | Deny | Deny | Organization | Deny | Deny | Organization | Conditional | Deny | Allow | Allow |
| PERM-RSL-007 | `resale_policy.update.organization` | Cấu hình resale sự kiện | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-RSL-008 | `resale_policy.update.platform` | Cấu hình trần nền tảng | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Allow |
| PERM-RSL-009 | `resale_listing.purchase` | Mua listing | Deny | Conditional | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-RSL-010 | `resale_transaction.read.own` | Xem giao dịch của mình | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-RSL-011 | `resale_transaction.cancel.own` | Hủy giao dịch chưa thanh toán | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-RSL-012 | `resale_transaction.read` | Xem giao dịch toàn phạm vi | Deny | Deny | Deny | Deny | Deny | Organization | Conditional | Deny | Conditional | Conditional |
| PERM-RSL-013 | `resale_escrow.read` | Xem escrow | Deny | Deny | Deny | Deny | Deny | Organization | Deny | Deny | Deny | Allow |
| PERM-RSL-014 | `dispute.create.own` | Mở tranh chấp | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-RSL-015 | `dispute.read` | Xem tranh chấp | Deny | Own | Deny | Deny | Deny | Conditional | Deny | Deny | Allow | Allow |
| PERM-RSL-016 | `dispute.resolve` | Xử lý tranh chấp | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Conditional |
| PERM-RSL-017 | `dispute.refund.approve` | Duyệt hoàn tiền tranh chấp | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Deny | Deny | Deny |
| PERM-RSL-018 | `resale_saga.read` | Xem saga | Deny | Deny | Deny | Deny | Deny | Deny | Allow | Deny | Allow | Allow |
| PERM-RSL-019 | `resale_saga.recover` | Phục hồi saga | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Deny | Conditional |
| PERM-RSL-020 | `resale_report.read.organization` | Báo cáo resale tổng hợp | Deny | Deny | Organization | Deny | Deny | Organization | Deny | Conditional | Allow | Allow |
| PERM-RSL-021 | `transfer_eligibility.read.own` | Kiểm tra điều kiện chuyển nhượng | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-RSL-022 | `resale_risk_case.read` | Xem hồ sơ rủi ro đầu cơ | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Allow | Allow |
| PERM-RSL-023 | `resale_risk_case.manage` | Xử lý hồ sơ rủi ro / tạm ngừng giao dịch | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Conditional |

### 3.11. MOD-11 AIM — AI & Machine Learning (25 PERM)

Nguồn và chú thích: [06-modules/11-ai-machine-learning/roles-permissions.md](../06-modules/11-ai-machine-learning/roles-permissions.md)

| PERM | Code | Hành động | G | CU | OR | VM | ST | AC | OP | AN | AD | SA |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| PERM-AIM-001 | `ml_dataset.create` | Tạo dataset RAW/CLEANED | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Deny |
| PERM-AIM-002 | `ml_dataset.read` | Xem dataset | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Conditional | Conditional |
| PERM-AIM-003 | `ml_feature_dataset.create` | Tạo feature dataset | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Deny |
| PERM-AIM-004 | `ml_training.run` | Yêu cầu huấn luyện | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Deny |
| PERM-AIM-005 | `ml_model_version.evaluate` | Đánh giá mô hình | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Allow | Deny | Deny |
| PERM-AIM-006 | `ml_model_version.request_promotion` | Đề xuất promotion | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Deny |
| PERM-AIM-007 | `ml_model_version.approve` | Duyệt promotion | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Conditional |
| PERM-AIM-008 | `ml_model.rollback` | Rollback mô hình | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Allow | Allow |
| PERM-AIM-009 | `prediction.read.organization` | Xem dự báo của tổ chức | Deny | Deny | Organization | Deny | Deny | Conditional | Conditional | Organization | Allow | Allow |
| PERM-AIM-010 | `prediction.read.platform` | Xem dự báo toàn nền tảng | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Conditional | Allow | Allow |
| PERM-AIM-011 | `anomaly_alert.acknowledge` | Xử lý cảnh báo bất thường | Deny | Deny | Deny | Deny | Deny | Deny | Allow | Deny | Allow | Deny |
| PERM-AIM-012 | `event_recommendation.read.own` | Gợi ý cá nhân hóa | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-AIM-013 | `event_recommendation.read.public` | Gợi ý phổ biến | Allow | Allow | Allow | Allow | Allow | Allow | Allow | Allow | Allow | Allow |
| PERM-AIM-014 | `customer_segment.read` | Xem phân nhóm khách | Deny | Deny | Conditional | Deny | Deny | Deny | Deny | Conditional | Conditional | Conditional |
| PERM-AIM-015 | `ml_policy.update` | Kill switch / retention | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Allow |
| PERM-AIM-016 | `ml_model.read` | Xem registry mô hình | Deny | Deny | Conditional | Deny | Deny | Deny | Allow | Allow | Allow | Allow |
| PERM-AIM-017 | `ml_pipeline.ingest` | Ingest kết quả pipeline | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-AIM-018 | `zone_recommendation.read` | Gợi ý khu vực ngồi | Allow | Own | Allow | Allow | Allow | Allow | Allow | Allow | Allow | Allow |
| PERM-AIM-019 | `promotion_impact.simulate` | Chạy what-if khuyến mãi | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Conditional | Deny | Deny |
| PERM-AIM-020 | `anomaly_alert.read` | Xem cảnh báo rủi ro | Deny | Deny | Deny | Deny | Deny | Deny | Allow | Conditional | Allow | Allow |
| PERM-AIM-021 | `anomaly_alert.resolve` | Phân công / xử lý cảnh báo | Deny | Deny | Deny | Deny | Deny | Deny | Allow | Deny | Allow | Deny |
| PERM-AIM-022 | `report.read` | Xem mẫu & kết quả báo cáo | Deny | Deny | Organization | Deny | Deny | Conditional | Conditional | Conditional | Allow | Allow |
| PERM-AIM-023 | `report.run` | Tạo/lập lịch/chạy báo cáo | Deny | Deny | Organization | Deny | Deny | Conditional | Conditional | Conditional | Allow | Deny |
| PERM-AIM-024 | `report.export` | Xuất & tải file báo cáo | Deny | Deny | Organization | Deny | Deny | Conditional | Conditional | Conditional | Allow | Deny |
| PERM-AIM-025 | `analytics_dashboard.read` | Xem dashboard phân tích | Deny | Deny | Organization | Deny | Deny | Conditional | Conditional | Conditional | Allow | Allow |

### 3.12. MOD-12 RCV — Adaptive Recovery Engine (32 PERM)

Nguồn và chú thích: [06-modules/12-adaptive-recovery/roles-permissions.md](../06-modules/12-adaptive-recovery/roles-permissions.md)

| PERM | Code | Hành động | G | CU | OR | VM | ST | AC | OP | AN | AD | SA |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| PERM-RCV-001 | `incident.report` | Báo cáo sự cố | Deny | Deny | Organization | Organization | Assigned | Deny | Allow | Deny | Deny | Deny |
| PERM-RCV-002 | `incident.read` | Xem sự cố | Deny | Deny | Organization | Organization | Conditional | Organization | Allow | Deny | Allow | Allow |
| PERM-RCV-003 | `incident.confirm` | Xác nhận sự cố (phong tỏa) | Deny | Deny | Deny | Deny | Deny | Deny | Allow | Deny | Deny | Deny |
| PERM-RCV-004 | `incident.dismiss` | Hủy bỏ sự cố | Deny | Deny | Deny | Deny | Deny | Deny | Allow | Deny | Deny | Deny |
| PERM-RCV-005 | `affected_booking.read` | Xem khách bị ảnh hưởng | Deny | Own | Organization | Deny | Deny | Organization | Allow | Deny | Conditional | Conditional |
| PERM-RCV-006 | `recovery_plan.create` | Tạo phương án / chạy tối ưu | Deny | Deny | Deny | Deny | Deny | Deny | Allow | Deny | Deny | Deny |
| PERM-RCV-007 | `recovery_plan.simulate` | Dry-run phương án | Deny | Deny | Deny | Deny | Deny | Deny | Allow | Deny | Deny | Deny |
| PERM-RCV-008 | `recovery_plan.submit` | Trình duyệt phương án | Deny | Deny | Deny | Deny | Deny | Deny | Approval Required | Deny | Deny | Deny |
| PERM-RCV-009 | `recovery_plan.read` | Xem phương án | Deny | Deny | Organization | Deny | Deny | Organization | Allow | Deny | Allow | Allow |
| PERM-RCV-010 | `recovery_plan.approve` | Duyệt nghiệp vụ | Deny | Deny | Conditional | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-RCV-011 | `recovery_plan.approve_compensation` | Duyệt tài chính | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Deny | Deny | Deny |
| PERM-RCV-012 | `recovery_plan.reject` | Từ chối phương án | Deny | Deny | Organization | Deny | Deny | Conditional | Deny | Deny | Deny | Deny |
| PERM-RCV-013 | `recovery_plan.execute` | Thực thi phương án | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Deny | Deny |
| PERM-RCV-014 | `recovery_plan.supersede` | Thay thế (supersede) phương án | Deny | Deny | Deny | Deny | Deny | Deny | Allow | Deny | Deny | Deny |
| PERM-RCV-015 | `recovery_plan.recompute` | Tính toán lại | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Deny | Deny |
| PERM-RCV-016 | `recovery_offer.read.own` | Xem đề xuất của mình | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-RCV-017 | `recovery_offer.respond.own` | Phản hồi đề xuất | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-RCV-018 | `recovery_offer.resend` | Gửi lại thông báo | Deny | Deny | Deny | Deny | Deny | Deny | Allow | Deny | Deny | Deny |
| PERM-RCV-019 | `recovery_report.generate` | Sinh báo cáo sau sự cố | Deny | Deny | Deny | Deny | Deny | Deny | Allow | Deny | Deny | Deny |
| PERM-RCV-020 | `recovery_report.read` | Xem báo cáo sau sự cố | Deny | Deny | Organization | Organization | Deny | Organization | Allow | Conditional | Allow | Allow |
| PERM-RCV-021 | `recovery_policy.update` | Cập nhật chính sách phục hồi | Deny | Deny | Conditional | Deny | Deny | Deny | Deny | Deny | Deny | Allow |
| PERM-RCV-022 | `incident.close` | Đóng sự cố | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Deny | Deny |
| PERM-RCV-023 | `incident.classify` | Phân loại / đổi mức độ sự cố | Deny | Deny | Deny | Deny | Deny | Deny | Allow | Deny | Deny | Deny |
| PERM-RCV-024 | `incident.assign` | Phân công người xử lý | Deny | Deny | Conditional | Deny | Deny | Deny | Allow | Deny | Deny | Deny |
| PERM-RCV-025 | `incident.activity.create` | Ghi tiến độ sự cố | Deny | Deny | Organization | Organization | Assigned | Deny | Allow | Deny | Deny | Deny |
| PERM-RCV-026 | `incident.dashboard.read` | Xem dashboard sự cố | Deny | Deny | Organization | Organization | Deny | Organization | Allow | Conditional | Allow | Allow |
| PERM-RCV-027 | `incident.sales_pause` | Yêu cầu tạm dừng / mở lại bán do sự cố | Deny | Deny | Organization | Deny | Deny | Deny | Allow | Deny | Deny | Deny |
| PERM-RCV-028 | `incident.maintenance_handover` | Bàn giao ghế hỏng sang bảo trì | Deny | Deny | Deny | Organization | Deny | Deny | Allow | Deny | Deny | Deny |
| PERM-RCV-029 | `seat_map_change_impact.read` | Xem tác động thay đổi sơ đồ | Deny | Deny | Organization | Organization | Deny | Deny | Allow | Deny | Conditional | Conditional |
| PERM-RCV-030 | `recovery_refund_batch.request` | Yêu cầu lô hoàn tiền phục hồi | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Deny | Deny |
| PERM-RCV-031 | `recovery_refund.read` | Xem tiến độ hoàn tiền / bồi hoàn của sự cố | Deny | Deny | Organization | Deny | Deny | Organization | Allow | Deny | Allow | Allow |
| PERM-RCV-032 | `corrective_action.execute` | Thực thi hành động khắc phục sai lệch dữ liệu | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Deny | Deny |

### 3.13. MOD-13 LAB — Simulation & Performance Laboratory (15 PERM)

Nguồn và chú thích: [06-modules/13-performance-laboratory/roles-permissions.md](../06-modules/13-performance-laboratory/roles-permissions.md)

| PERM | Code | Hành động | G | CU | OR | VM | ST | AC | OP | AN | AD | SA |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| PERM-LAB-001 | `lab_scenario.create` | Tạo kịch bản | Deny | Deny | Deny | Deny | Deny | Deny | Allow | LAB-C1 | Deny | Allow |
| PERM-LAB-002 | `lab_scenario.read` | Xem kịch bản | Deny | Deny | Deny | Deny | Deny | Deny | Allow | LAB-C2 | Allow (chỉ đọc) | Allow |
| PERM-LAB-003 | `lab_scenario.update` | Sửa kịch bản `DRAFT` | Deny | Deny | Deny | Deny | Deny | Deny | Allow | LAB-C1 | Deny | Allow |
| PERM-LAB-004 | `lab_scenario.archive` | Lưu trữ kịch bản | Deny | Deny | Deny | Deny | Deny | Deny | Allow | LAB-C1 | Deny | Allow |
| PERM-LAB-005 | `lab_dataset.generate` | Sinh dataset | Deny | Deny | Deny | Deny | Deny | Deny | Allow | LAB-C3 | Deny | Allow |
| PERM-LAB-006 | `lab_dataset.purge` | Purge dataset | Deny | Deny | Deny | Deny | Deny | Deny | Allow | Deny | Deny | Allow |
| PERM-LAB-007 | `lab_run.execute` | Thực thi run | Deny | Deny | Deny | Deny | Deny | Deny | Allow (destructive: Approval Required) | LAB-C1 | Deny | Allow (destructive: Approval Required) |
| PERM-LAB-008 | `lab_run.approve` | Phê duyệt/từ chối run phá hủy | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | LAB-C4 |
| PERM-LAB-009 | `lab_run.abort` | Hủy (abort) run | Deny | Deny | Deny | Deny | Deny | Deny | Allow | LAB-C5 | Deny | Allow |
| PERM-LAB-010 | `lab_run.read` | Xem run, metric | Deny | Deny | Deny | Deny | Deny | Deny | Allow | LAB-C2 | Allow (chỉ đọc) | Allow |
| PERM-LAB-011 | `lab_result.compare` | So sánh kết quả | Deny | Deny | Deny | Deny | Deny | Deny | Allow | LAB-C2 | Deny | Allow |
| PERM-LAB-012 | `lab_report.export` | Xuất báo cáo | Deny | Deny | Deny | Deny | Deny | Deny | Allow | LAB-C2 | Allow | Allow |
| PERM-LAB-013 | `lab_baseline.promote` | Đặt baseline | Deny | Deny | Deny | Deny | Deny | Deny | Allow | LAB-C1 | Deny | Allow |
| PERM-LAB-014 | `lab_settings.manage` | Cấu hình LAB (`lab.*` policy) | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Allow |
| PERM-LAB-015 | `lab_result.ingest` | Gửi kết quả runner (ingest) | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny |

### 3.14. MOD-14 OPS — Infrastructure & DevOps (14 PERM)

Nguồn và chú thích: [06-modules/14-infrastructure-devops/roles-permissions.md](../06-modules/14-infrastructure-devops/roles-permissions.md)

| PERM | Code | Hành động | G | CU | OR | VM | ST | AC | OP | AN | AD | SA |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| PERM-OPS-001 | `system_health.read` | Xem sức khỏe chi tiết và dashboard vận hành (API-OPS-003, API-OPS-009, SCR-OPS-001, SCR-OPS-004) | Deny | Deny | Deny | Deny | Deny | Deny | Allow | Deny | Allow | Allow |
| PERM-OPS-002 | `job.read` | Xem danh sách/chi tiết job, queue (API-OPS-005/006/008, SCR-OPS-002/003) | Deny | Deny | Deny | Deny | Deny | Deny | Allow | Deny | Deny | Allow |
| PERM-OPS-003 | `job.retry` | Retry job FAILED/DEAD (API-OPS-007) | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Deny | Conditional |
| PERM-OPS-004 | `platform_config.read` | Xem cấu hình vận hành: feature flag, cửa sổ bảo trì, giới hạn hệ thống (API-OPS-010, API-OPS-013, API-OPS-018; SCR-OPS-007/008/009) | Deny | Deny | Deny | Deny | Deny | Deny | Allow | Deny | Allow | Allow |
| PERM-OPS-005 | `feature_flag.update` | Bật/tắt feature flag (API-OPS-011) | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Conditional |
| PERM-OPS-006 | `maintenance_window.manage` | Tạo/hủy/kết thúc cửa sổ bảo trì (API-OPS-014..016) | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Conditional |
| PERM-OPS-007 | `system_limit.update` | Đổi giới hạn hệ thống, gồm giá trị rate limit (API-OPS-019) | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Conditional |
| PERM-OPS-008 | `notification_template.read` | Xem và xem trước mẫu thông báo (API-OPS-020, API-OPS-023; SCR-OPS-010/011) | Deny | Deny | Deny | Deny | Deny | Deny | Allow | Deny | Allow | Allow |
| PERM-OPS-009 | `notification_template.manage` | Tạo phiên bản và kích hoạt mẫu thông báo (API-OPS-021, API-OPS-022) | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Conditional |
| PERM-OPS-010 | `notification.read.own` | Xem hộp thông báo của mình (API-OPS-024; SCR-OPS-012) | Deny | Own | Own | Own | Own | Own | Own | Own | Own | Own |
| PERM-OPS-011 | `notification.update.own` | Đánh dấu đã đọc thông báo của mình (API-OPS-025, API-OPS-026) | Deny | Own | Own | Own | Own | Own | Own | Own | Own | Own |
| PERM-OPS-012 | `notification_delivery.read` | Xem nhật ký giao thông báo (API-OPS-027; SCR-OPS-005) | Deny | Deny | Deny | Deny | Deny | Deny | Allow | Deny | Deny | Allow |
| PERM-OPS-013 | `notification_delivery.resend` | Gửi lại delivery thất bại (API-OPS-028) | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Deny | Conditional |
| PERM-OPS-014 | `recovery_run.read` | Xem lịch sử phục hồi và RTO/RPO đo được (API-OPS-029; SCR-OPS-006) | Deny | Deny | Deny | Deny | Deny | Deny | Allow | Deny | Allow | Allow |

### 3.15. MOD-15 GSO — Global Seat Optimization (19 PERM)

Nguồn và chú thích: [06-modules/15-global-seat-optimization/roles-permissions.md](../06-modules/15-global-seat-optimization/roles-permissions.md)

| PERM | Code | Hành động | G | CU | OR | VM | ST | AC | OP | AN | AD | SA |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| PERM-GSO-001 | `allocation_batch_item.submit.own` | Gửi yêu cầu vào batch | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-GSO-002 | `allocation_batch_item.withdraw.own` | Rút yêu cầu | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-GSO-003 | `allocation_batch_item.read.own` | Xem kết quả của mình | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-GSO-004 | `allocation_batch_item.respond.own` | Chấp nhận / từ chối kết quả | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-GSO-005 | `allocation_batch.create` | Tạo batch | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-GSO-006 | `allocation_batch.configure` | Cấu hình batch | Deny | Deny | Conditional | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-GSO-007 | `allocation_batch.open` | Mở batch | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-GSO-008 | `allocation_batch.close` | Đóng batch sớm | Deny | Deny | Organization | Deny | Deny | Deny | Conditional | Deny | Deny | Deny |
| PERM-GSO-009 | `allocation_batch.read` | Xem batch, items, chỉ số | Deny | Deny | Organization | Deny | Deny | Conditional | Allow | Conditional | Allow | Allow |
| PERM-GSO-010 | `allocation_batch.approve` | Duyệt commit (MANUAL_APPROVAL) | Deny | Deny | Conditional | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-GSO-011 | `allocation_batch.cancel` | Hủy batch | Deny | Deny | Conditional | Deny | Deny | Deny | Conditional | Deny | Deny | Deny |
| PERM-GSO-012 | `allocation_batch.force_fallback` | Ép fallback | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Deny | Deny |
| PERM-GSO-013 | `allocation_dry_run.create` | Tạo dry-run so sánh | Deny | Deny | Organization | Deny | Deny | Deny | Allow | Conditional | Deny | Deny |
| PERM-GSO-014 | `allocation_comparison.read` | Xem báo cáo so sánh | Deny | Deny | Organization | Deny | Deny | Deny | Allow | Conditional | Allow | Allow |
| PERM-GSO-015 | `allocation_solver_limit.update` | Cập nhật giới hạn solver nền tảng | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Allow |
| PERM-GSO-016 | `allocation_analysis.read` | Xem phân tích kho ghế và nhu cầu | Deny | Deny | Organization | Deny | Deny | Deny | Allow | Conditional | Deny | Deny |
| PERM-GSO-017 | `allocation_objective_profile.manage` | Quản lý hồ sơ trọng số | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-GSO-018 | `allocation_objective_profile.read` | Xem hồ sơ trọng số | Deny | Deny | Organization | Deny | Deny | Deny | Allow | Conditional | Deny | Deny |
| PERM-GSO-019 | `allocation_evaluation.read` | Xem đánh giá kết quả batch | Deny | Deny | Organization | Deny | Deny | Conditional | Allow | Conditional | Allow | Allow |

### 3.16. MOD-16 FAE — Fair Access Engine (30 PERM)

Nguồn và chú thích: [06-modules/16-fair-access-engine/roles-permissions.md](../06-modules/16-fair-access-engine/roles-permissions.md)

| PERM | Code | Hành động | G | CU | OR | VM | ST | AC | OP | AN | AD | SA |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| PERM-FAE-001 | `access_policy.read.public` | Xem tóm tắt chính sách công khai | Allow | Allow | Allow | Allow | Allow | Allow | Allow | Allow | Allow | Allow |
| PERM-FAE-002 | `access_policy.create` | Tạo policy | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-FAE-003 | `access_policy.update` | Sửa policy | Deny | Deny | Conditional | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-FAE-004 | `access_policy.activate` | Kích hoạt / hủy kích hoạt policy | Deny | Deny | Conditional | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-FAE-005 | `access_policy.pause_emergency` | Tạm dừng khẩn cấp / tiếp tục | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Deny | Conditional |
| PERM-FAE-006 | `access_policy.read` | Xem chi tiết policy (nội bộ) | Deny | Deny | Organization | Deny | Deny | Deny | Allow | Organization | Allow | Allow |
| PERM-FAE-007 | `draw_entry.register.own` | Đăng ký / rút đăng ký lottery | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-FAE-008 | `draw_entry.read.own` | Xem entry và kết quả của mình | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-FAE-009 | `lottery_draw.execute` | Đóng đăng ký / thực thi bốc thăm | Deny | Deny | Organization | Deny | Deny | Deny | Conditional | Deny | Deny | Deny |
| PERM-FAE-010 | `lottery_draw.publish` | Công bố kết quả | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-FAE-011 | `lottery_draw.verify` | Kiểm chứng kết quả công khai | Allow | Allow | Allow | Allow | Allow | Allow | Allow | Allow | Allow | Allow |
| PERM-FAE-012 | `policy_simulation.run` | Chạy mô phỏng policy | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Organization | Deny | Deny |
| PERM-FAE-013 | `fairness_report.read` | Xem báo cáo công bằng | Deny | Deny | Organization | Deny | Deny | Deny | Allow | Organization | Allow | Allow |
| PERM-FAE-014 | `fair_access_audit.read` | Xem audit trail FAE | Deny | Deny | Organization | Deny | Deny | Deny | Allow | Deny | Allow | Allow |
| PERM-FAE-015 | `draw_entry.exclude` | Loại entry bot/trùng | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Deny | Deny |
| PERM-FAE-016 | `quota_bucket.manage` | Quản lý quota bucket | Deny | Deny | Conditional | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-FAE-017 | `access_policy_template.manage` | Quản lý giới hạn nền tảng (template) | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Allow |
| PERM-FAE-018 | `purchase_limit.manage` | Cấu hình giới hạn mua, giữ ghế, phiên đồng thời của sự kiện | Deny | Deny | Conditional | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-FAE-019 | `purchase_allowance.read.own` | Xem hạn mức mua còn lại của mình | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-FAE-020 | `purchase_entitlement.manage` | Quản lý quyền mua thành viên/nhóm khách | Deny | Deny | Conditional | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-FAE-021 | `risk_assessment.read` | Xem tín hiệu và hồ sơ rủi ro | Deny | Deny | Deny | Deny | Deny | Deny | Allow | Deny | Allow | Allow |
| PERM-FAE-022 | `risk_assessment.decide` | Ra quyết định trên hồ sơ rủi ro (xác minh, hạn chế, bỏ qua) | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Deny | Deny |
| PERM-FAE-023 | `access_restriction.lift` | Gỡ hạn chế sớm | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Conditional | Deny |
| PERM-FAE-024 | `access_status.read.own` | Xem trạng thái truy cập (hạn chế, xác minh) của mình | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-FAE-025 | `verification_challenge.respond.own` | Hoàn tất thử thách xác minh bổ sung | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-FAE-026 | `access_appeal.create.own` | Gửi khiếu nại, yêu cầu xem xét lại | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-FAE-027 | `access_appeal.read.own` | Xem khiếu nại của mình | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-FAE-028 | `access_appeal.review` | Xét khiếu nại | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Conditional | Deny |
| PERM-FAE-029 | `risk_rule_set.manage` | Quản lý bộ luật rủi ro (ngưỡng, trọng số, bộ phát hiện) | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Allow |
| PERM-FAE-030 | `fairness_analytics.compare` | So sánh hiệu quả chính sách công bằng | Deny | Deny | Organization | Deny | Deny | Deny | Allow | Organization | Allow | Allow |

### 3.17. MOD-17 FRG — Predictive Seat Fragmentation (11 PERM)

Nguồn và chú thích: [06-modules/17-predictive-seat-fragmentation/roles-permissions.md](../06-modules/17-predictive-seat-fragmentation/roles-permissions.md)

| PERM | Code | Hành động | G | CU | OR | VM | ST | AC | OP | AN | AD | SA |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| PERM-FRG-001 | `fragmentation_snapshot.read` | Xem snapshot, segment, orphan, policy | Deny | Deny | Organization | Conditional¹ | Deny | Deny | Allow | Organization / Allow² | Allow | Allow |
| PERM-FRG-002 | `fragmentation_snapshot.create` | Yêu cầu chạy snapshot | Deny | Deny | Organization | Deny | Deny | Deny | Allow | Deny | Deny | Allow |
| PERM-FRG-003 | `fragmentation_heatmap.read` | Xem heatmap rủi ro | Deny | Deny | Organization | Conditional¹ | Deny | Deny | Allow | Organization / Allow² | Allow | Allow |
| PERM-FRG-004 | `fragmentation_impact.evaluate` | What-if đánh giá tác động lượt đặt | Deny | Deny | Organization | Deny | Deny | Deny | Allow | Organization / Allow² | Deny | Deny |
| PERM-FRG-005 | `fragmentation_forecast.read` | Xem phân bố nhóm, dự báo bán, doanh thu mất | Deny | Deny | Organization | Deny | Deny | Conditional³ | Allow | Organization / Allow² | Allow | Allow |
| PERM-FRG-006 | `fragmentation_recommendation.read` | Xem đề xuất | Deny | Deny | Organization | Deny | Deny | Deny | Allow | Organization / Allow² | Allow | Allow |
| PERM-FRG-007 | `fragmentation_recommendation.decide` | Chấp nhận / bỏ qua đề xuất | Deny | Deny | Organization | Deny | Deny | Deny | Conditional⁴ | Deny | Deny | Deny |
| PERM-FRG-008 | `fragmentation_policy.update` | Cập nhật chính sách phân mảnh | Deny | Deny | Organization⁵ | Deny | Deny | Deny | Deny | Deny | Deny | Allow⁵ |
| PERM-FRG-009 | `fragmentation_report.export` | Xuất báo cáo CSV | Deny | Deny | Organization | Deny | Deny | Conditional³ | Allow | Organization / Allow² | Deny | Deny |
| PERM-FRG-010 | `fragmentation_alert.read` | Xem cảnh báo khu vực phân mảnh cao | Deny | Deny | Organization | Conditional¹ | Deny | Deny | Allow | Organization / Allow² | Allow | Allow |
| PERM-FRG-011 | `fragmentation_alert.acknowledge` | Xác nhận cảnh báo khu vực | Deny | Deny | Organization | Deny | Deny | Deny | Allow | Deny | Deny | Deny |

### 3.18. MOD-18 REC — Explainable Seat Recommendation (14 PERM)

Nguồn và chú thích: [06-modules/18-explainable-recommendation/roles-permissions.md](../06-modules/18-explainable-recommendation/roles-permissions.md)

| PERM | Code | Hành động | G | CU | OR | VM | ST | AC | OP | AN | AD | SA |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| PERM-REC-001 | `recommendation_profile.read.own` | Xem hồ sơ sở thích của mình | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-REC-002 | `recommendation_profile.update.own` | Cập nhật hồ sơ/trọng số của mình | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-REC-003 | `recommendation_profile.delete.own` | Xóa hồ sơ của mình | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-REC-004 | `recommendation.request` | Yêu cầu gợi ý (xếp hạng, Top-K, chọn) | Conditional² | Allow | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-REC-005 | `recommendation.explain.own` | Xem phân rã điểm, giải thích | Conditional² | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-REC-006 | `recommendation.compare.own` | So sánh phương án | Conditional² | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-REC-007 | `recommendation_log.read.own` | Xem lịch sử gợi ý của mình | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-REC-008 | `recommendation_preset.manage` | Tạo/sửa preset trọng số (DRAFT) | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Organization / Allow³ | Deny | Deny |
| PERM-REC-009 | `recommendation_preset.activate` | Kích hoạt / gỡ preset | Deny | Deny | Organization⁴ | Deny | Deny | Deny | Deny | Approval Required⁵ | Deny | Allow⁴ |
| PERM-REC-010 | `recommendation_log.read.aggregate` | Xem tổng hợp log gợi ý (ẩn danh) | Deny | Deny | Organization | Deny | Deny | Deny | Allow⁶ | Organization / Allow³ | Deny | Deny |
| PERM-REC-011 | `recommendation.evaluate_offline` | Đánh giá offline trọng số | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Organization / Allow³ | Deny | Deny |
| PERM-REC-012 | `recommendation_setting.update` | Bật/tắt REC cho performance | Deny | Deny | Conditional⁷ | Deny | Deny | Deny | Allow | Deny | Deny | Allow |
| PERM-REC-013 | `recommendation.what_if.own` | Thử kịch bản What-if trong phiên | Conditional² | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-REC-014 | `recommendation_log.read.pseudonymized` | Xem nhật ký giải thích bút danh hóa | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Organization / Allow³ | Deny | Deny |

### 3.19. MOD-19 TWN — Event Digital Twin (15 PERM)

Nguồn và chú thích: [06-modules/19-event-digital-twin/roles-permissions.md](../06-modules/19-event-digital-twin/roles-permissions.md)

| PERM | Code | Hành động | G | CU | OR | VM | ST | AC | OP | AN | AD | SA |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| PERM-TWN-001 | `simulation_scenario.create` | Tạo scenario | Deny | Deny | Organization | TWN-C1 | Deny | Deny | Allow | Organization / Allow (TWN-C5) | Deny | Deny |
| PERM-TWN-002 | `simulation_scenario.read` | Xem scenario | Deny | Deny | Organization | TWN-C1 | Deny | Deny | Allow | Organization / Allow (TWN-C5) | Allow (chỉ đọc) | Allow (chỉ đọc) |
| PERM-TWN-003 | `simulation_scenario.update` | Sửa scenario `DRAFT` | Deny | Deny | Organization | TWN-C1 | Deny | Deny | Allow | Organization / Allow (TWN-C5) | Deny | Deny |
| PERM-TWN-004 | `simulation_scenario.archive` | Lưu trữ (archive) scenario | Deny | Deny | Organization | TWN-C1 | Deny | Deny | Allow | Organization / Allow (TWN-C5) | Deny | Deny |
| PERM-TWN-005 | `simulation_run.start` | Khởi chạy run | Deny | Deny | Organization | TWN-C1 | Deny | Deny | Allow | Organization / Allow (TWN-C5) | Deny | Deny |
| PERM-TWN-006 | `simulation_run.control` | Điều khiển run (tốc độ, pause, resume, cancel) | Deny | Deny | Organization | TWN-C1 | Deny | Deny | Allow | Organization / Allow (TWN-C5) | Deny | Deny |
| PERM-TWN-007 | `simulation_run.read` | Xem run, KPI, event log | Deny | Deny | Organization | TWN-C1 | Deny | TWN-C2 | Allow | Organization / Allow (TWN-C5) | Allow (chỉ đọc) | Allow (chỉ đọc) |
| PERM-TWN-008 | `simulation_run.compare` | So sánh run, what-if | Deny | Deny | Organization | TWN-C1 | Deny | Deny | Allow | Organization / Allow (TWN-C5) | Deny | Deny |
| PERM-TWN-009 | `simulation_report.export` | Xuất báo cáo | Deny | Deny | Organization | TWN-C1 | Deny | TWN-C2 | Allow | Organization / Allow (TWN-C5) | Deny | Deny |
| PERM-TWN-010 | `simulation_incident.configure` | Cấu hình sự cố mô phỏng | Deny | Deny | TWN-C3 | Deny | Deny | Deny | Allow | TWN-C4 | Deny | Deny |
| PERM-TWN-011 | `simulation_recovery.dry_run` | Yêu cầu dry-run phương án phục hồi | Deny | Deny | Deny | Deny | Deny | Deny | Allow | Deny | Deny | Deny |
| PERM-TWN-012 | `simulation_decision.create` | Tạo phân tích quyết định (chi phí – lợi ích, rủi ro, đề xuất) | Deny | Deny | Organization | TWN-C1 | Deny | Deny | Allow | Organization / Allow (TWN-C5) | Deny | Deny |
| PERM-TWN-013 | `simulation_decision.read` | Xem phân tích quyết định và lịch sử mô phỏng | Deny | Deny | Organization | TWN-C1 | Deny | TWN-C2 | Allow | Organization / Allow (TWN-C5) | Allow (chỉ đọc) | Allow (chỉ đọc) |
| PERM-TWN-014 | `simulation_config.promote` | Yêu cầu / rút yêu cầu chuyển cấu hình sang sự kiện thật | Deny | Deny | Organization + Approval Required | Deny | Deny | Deny | TWN-C6 + Approval Required | Deny | Deny | Deny |
| PERM-TWN-015 | `simulation_config_promotion.read` | Xem yêu cầu chuyển cấu hình | Deny | Deny | Organization | Deny | Deny | Deny | Allow | Organization / Allow (TWN-C5) | Allow (chỉ đọc) | Allow (chỉ đọc) |

### 3.20. MOD-20 TTM — Transaction Time Machine (25 PERM)

Nguồn và chú thích: [06-modules/20-transaction-time-machine/roles-permissions.md](../06-modules/20-transaction-time-machine/roles-permissions.md)

| PERM | Code | Hành động | G | CU | OR | VM | ST | AC | OP | AN | AD | SA |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| PERM-TTM-001 | `event_timeline.read` | Xem event timeline | Deny | Deny | Deny | Deny | Deny | Conditional | Allow | Deny | Allow | Allow |
| PERM-TTM-002 | `transaction.search` | Tìm giao dịch | Deny | Deny | Deny | Deny | Deny | Conditional | Allow | Deny | Allow | Allow |
| PERM-TTM-003 | `state_snapshot.create` | Tạo snapshot | Deny | Deny | Deny | Deny | Deny | Deny | Allow | Deny | Deny | Allow |
| PERM-TTM-004 | `state_snapshot.read` | Xem snapshot | Deny | Deny | Deny | Deny | Deny | Conditional | Allow | Deny | Allow | Allow |
| PERM-TTM-005 | `state.reconstruct` | Tái dựng trạng thái | Deny | Deny | Deny | Deny | Deny | Conditional | Allow | Deny | Allow | Allow |
| PERM-TTM-006 | `state.compare` | So sánh trạng thái | Deny | Deny | Deny | Deny | Deny | Conditional | Allow | Deny | Allow | Allow |
| PERM-TTM-007 | `replay_session.create` | Tạo phiên replay | Deny | Deny | Deny | Deny | Deny | Conditional | Allow | Deny | Deny | Allow |
| PERM-TTM-008 | `replay_session.read` | Xem phiên replay | Deny | Deny | Deny | Deny | Deny | Conditional | Allow | Deny | Allow | Allow |
| PERM-TTM-009 | `root_cause_analysis.write` | Ghi RCA | Deny | Deny | Deny | Deny | Deny | Deny | Allow | Deny | Deny | Allow |
| PERM-TTM-010 | `trace.read` | Xem trace | Deny | Deny | Deny | Deny | Deny | Deny | Allow | Deny | Allow | Allow |
| PERM-TTM-011 | `what_if.run` | Chạy what-if | Deny | Deny | Deny | Deny | Deny | Deny | Allow | Conditional | Deny | Allow |
| PERM-TTM-012 | `compensation.create` | Tạo giao dịch bù trừ | Deny | Deny | Deny | Deny | Deny | Conditional | Approval Required | Deny | Deny | Deny |
| PERM-TTM-013 | `compensation.approve` | Duyệt giao dịch bù trừ | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Deny | Conditional | Conditional |
| PERM-TTM-014 | `compensation.execute` | Thực thi giao dịch bù trừ | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Deny | Deny |
| PERM-TTM-015 | `compensation.cancel` | Hủy giao dịch bù trừ | Deny | Deny | Deny | Deny | Deny | Conditional | Conditional | Deny | Deny | Deny |
| PERM-TTM-016 | `recovery_history.read` | Xem lịch sử phục hồi | Deny | Deny | Organization | Deny | Deny | Organization | Allow | Conditional | Allow | Allow |
| PERM-TTM-017 | `audit_trail.read` | Xem audit trail | Deny | Deny | Deny | Deny | Deny | Conditional | Conditional | Deny | Allow | Allow |
| PERM-TTM-018 | `audit_trail.export` | Xuất audit trail | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Allow |
| PERM-TTM-019 | `pii.reveal` | Mở PII có lý do | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Conditional | Conditional |
| PERM-TTM-020 | `history_catalog.read` | Xem danh mục & độ phủ lịch sử | Deny | Deny | Deny | Deny | Deny | Deny | Allow | Deny | Allow | Allow |
| PERM-TTM-021 | `consistency_check.run` | Chạy đối chiếu xuyên module | Deny | Deny | Deny | Deny | Deny | Conditional | Allow | Deny | Deny | Allow |
| PERM-TTM-022 | `consistency_check.read` | Xem kết quả đối chiếu | Deny | Deny | Deny | Deny | Deny | Conditional | Allow | Deny | Allow | Allow |
| PERM-TTM-023 | `investigation.manage` | Quản lý hồ sơ điều tra (tạo, phân tích, kết luận, đóng) | Deny | Deny | Deny | Deny | Deny | Conditional | Allow | Deny | Deny | Allow |
| PERM-TTM-024 | `investigation.read` | Xem hồ sơ điều tra | Deny | Deny | Deny | Deny | Deny | Conditional | Allow | Deny | Allow | Allow |
| PERM-TTM-025 | `investigation_report.export` | Xuất báo cáo điều tra | Deny | Deny | Deny | Deny | Deny | Conditional | Allow | Deny | Allow | Allow |

## 4. Xử lý mâu thuẫn

### 4.1. MT-01..MT-11 (bản tổng hợp đầu, 20/12/2026)

> Mười một mâu thuẫn phát hiện khi tổng hợp bản đầu đã được xử lý ngay trong ngày theo Least Privilege, SOD-01..07 và [role-overview.md](role-overview.md). Mã `MT-NN` chỉ dùng nội bộ thư mục `05-roles-permissions/`. Cột "Phạm vi sửa" ghi **mã module** (không ghi số MOD vì số đã đổi theo đặc tả v2 — [spec-v2-mapping §1](../04-requirements/spec-v2-mapping.md#1-đánh-số-module)).

| ID | Vấn đề (tóm tắt) | Cách xử lý | Phạm vi sửa |
|---|---|---|---|
| MT-01 | module-role-matrix ghi `Deny` ở ô mà module có PERM không-Deny | Sinh ma trận từ PERM của module: ô = phạm vi rộng nhất trong các PERM đặc thù (Allow > Org > Assigned > Own > Cond), `Public` khi chỉ có quyền dùng chung | [module-role-matrix.md](../06-modules/module-role-matrix.md); §5 của 10 file role |
| MT-02 | Ba cách ghi quyền mua/sở hữu qua `CUSTOMER` ngầm định | Chuẩn hóa `Deny¹` cho role 03–10 ở mọi hành động mua/sở hữu (BKG, FAE, PRC, PAY, TKT, RSL, AIM, RCV); hành vi thực tế không đổi | roles-permissions các module liên quan; [role-overview §2.2](role-overview.md#22-quy-ước-giá-trị-trong-ma-trận-quyền) |
| MT-03 | *Approval Required* gán cho role duyệt | PERM-AIM-007, PERM-RSL-017 → `Conditional`; *Approval Required* chỉ gán cho role khởi tạo | AIM, RSL; [role-overview](role-overview.md) |
| MT-04 | Quyền đọc audit tổ chức trỏ PERM không tồn tại | Quyền đọc/xuất `audit_logs` chỉ do TTM định nghĩa (PERM-TTM-017/018); Organizer/Venue Manager xem lịch sử nghiệp vụ qua PERM-FAE-014, PERM-EVT-023, PERM-PRC-008, PERM-TTM-016 | [audit-logging](../15-security/audit-logging.md); [access-control.md](access-control.md) |
| MT-05 | Ghi chú module-role-matrix không có PERM tương ứng | Ghi chú §3 module-role-matrix chỉ nêu hành động có PERM | [module-role-matrix §3](../06-modules/module-role-matrix.md#3-ghi-chú-theo-module) |
| MT-06 | Một resource thuộc hai module (`recommendation`, `reconciliation`) | REC giữ `recommendation*`; AIM dùng `event_recommendation.*`; PAY giữ `reconciliation`, BKG dùng `booking_reconciliation` | REC, AIM, PAY, BKG |
| MT-07 | ACCOUNTANT/ANALYST cấp PLATFORM chưa rõ | Tách cột tổ chức / nền tảng ở module-role-matrix; mở rộng PLATFORM chỉ khi module ghi rõ; chốt cuối: ROLE-OPEN-01 | [module-role-matrix §2.1](../06-modules/module-role-matrix.md#21-accountant-và-analyst-cấp-tổ-chức-và-cấp-nền-tảng) |
| MT-08 | Analyst ghi dữ liệu vận hành | Định nghĩa "dữ liệu vận hành" và artefact Analyst được ghi ([role-overview §3](role-overview.md#3-nguyên-tắc-least-privilege)); PERM-FRG-002 (ANALYST) → Deny | FRG; [analyst.md](analyst.md) |
| MT-09 | SUPER_ADMIN thiếu quyền mà ADMIN có | Xét từng PERM (mục 5); PERM-TKT-013 `checkin_stats.read` SUPER_ADMIN → Allow | TKT; mục 5 |
| MT-10 | Nhãn `C1`…`C5` trùng tên giữa TWN và LAB | Đổi thành `TWN-Cn`, `LAB-Cn` | TWN, LAB |
| MT-11 | 403 hay 404 khi ngoài scope | Đối tượng ngoài scope → **404** (không lộ tồn tại); **403** khi trong scope nhưng thiếu quyền hành động | [access-control §4.1](access-control.md#41-theo-giá-trị-ô); [organization-access](organization-access.md) |

### 4.2. MT-12..MT-19 (đồng bộ sau đặc tả v2)

> Phát hiện khi sinh lại ma trận từ 20 file module đã mở rộng theo đặc tả v2. Kiểm tra bằng script: ma trận mục 3 trùng khớp 100% với 20 file module; mỗi PERM định nghĩa đúng một lần (bảng ma trận + bảng định nghĩa có cùng tập ID ở mọi module, không khoảng trống số); [module-role-matrix](../06-modules/module-role-matrix.md) suy ra từ PERM; màn hình của từng role không cấp cho role mà module Deny (một ngoại lệ có chủ đích — MT-16).

| ID | Vấn đề | Cách xử lý | Trạng thái |
|---|---|---|---|
| MT-12 | Khuyến mãi ngân sách lớn, PERM-EVT-035/036, BR-EVT-059 | `PROMOTION_BUDGET` đã đăng ký tại [BR-ACC-052](../06-modules/01-account-identity/business-rules.md) và chỉ xuất hiện một lần trong bảng [registry](role-overview.md#7-engine-phê-duyệt-và-registry-đối-tượng) | **Đã xử lý** |
| MT-13 | Giá trị ô `Venue` (PERM-EVT-033, VENUE_MANAGER) không thuộc bảng giá trị chuẩn | Chấp nhận: ánh xạ scope `VENUE` của assignment; bổ sung vào mục 1 và [role-overview §2.2](role-overview.md#22-quy-ước-giá-trị-trong-ma-trận-quyền); thống kê tính như Organization | Đã xử lý |
| MT-14 | 8 PERM khuyến mãi của PRC (PERM-PRC-011..015, 017..019) bị chuyển sang MOD-02 §2.7 | Giữ dòng trong ma trận với nhãn Deprecated (mã không tái sử dụng); không tính vào [module-role-matrix](../06-modules/module-role-matrix.md) và không seed guard | Đã xử lý |
| MT-15 | Quyết định phê duyệt của module (EVT, PRC, PAY, RCV, LAB, AIM, REC, TWN, TTM, TKT) chuyển sang engine chung MOD-01 | Permission `*.approve` / `*.decide` của module là **điều kiện để engine giao request**, quyết định ghi ở `approval_steps` (PERM-ACC-052); SoD người yêu cầu ≠ người duyệt kiểm tra tập trung (BR-ACC-053) | Đã xử lý ([role-overview §7](role-overview.md#7-engine-phê-duyệt-và-registry-đối-tượng)) |
| MT-16 | SCR-OPS-013 (`/maintenance`) ghi "Mọi người dùng, kể cả Guest" trong khi MOD-14 không cấp PERM nào cho GUEST | Chấp nhận: trang dựa trên API-OPS-017 công khai, không cần permission (route `@Public()`); không mở thêm dữ liệu | Ngoại lệ có chủ đích |
| MT-17 | 12 PERM mới mà ADMIN có còn SUPER_ADMIN bị Deny (mục 5) | Phân loại theo nguyên tắc ở mục 5: hỗ trợ khách hàng, cảnh báo, báo cáo vận hành, duyệt bước 2 là việc hằng ngày của Admin | Đã ghi nhận; module chưa ghi lý do riêng cho từng PERM |
| MT-18 | Scope tài nguyên mới (`resource_type` = `GATE`, `SEAT_MAP` trong `role_assignments`, BR-ACC-048) chưa có trong role-overview | Bổ sung vào [role-overview §2.1](role-overview.md#21-scoped-rbac) và [access-control](access-control.md) | Đã xử lý |
| MT-19 | Policy phê duyệt mặc định (BR-ACC-054) giao người duyệt mà module **không** cấp permission đủ tư cách duyệt: `PRICE_TABLE`/`PRICING_POLICY` cấp 1 "Organizer khác người tạo" nhưng PERM-PRC-005 chỉ ACCOUNTANT, PERM-PRC-023 chỉ ACCOUNTANT/ADMIN; `REFUND_BATCH` cấp 1 Organizer nhưng PERM-PAY-014 chỉ ACCOUNTANT; `SETTLEMENT` cấp 2 Admin nhưng PERM-PAY-032 chỉ ACCOUNTANT | Ghi vào cột "Người duyệt mặc định" và "Permission đủ tư cách" của [role-overview §7](role-overview.md#7-engine-phê-duyệt-và-registry-đối-tượng) để thấy chênh lệch; không tự sửa giá trị ô (nguồn đúng là file module) | **Mở** (NEEDS_DECISION · OD-REM-04) — chốt ở MOD-01 (policy) hoặc MOD-07/MOD-08 (thêm role vào PERM duyệt). Quy tắc tạm thời: chưa có policy ACTIVE thì áp dụng BR-ACC-052 (`ACC_APPROVAL_POLICY_NOT_FOUND`) |

**Việc còn lại ngoài phạm vi thư mục này:** `10-api/authorization.md` và `error-codes.md` cần rà theo MT-11 (404 cho tài nguyên ngoài scope) và MT-15 (lỗi SoD của engine phê duyệt `ACC_APPROVAL_SELF_DECISION`…); MT-19 cần PO chốt chính sách tại MOD-01/MOD-07/MOD-08 trước khi seed.

## 5. Super Admin không phải superset của Admin

Role-overview mô tả SUPER_ADMIN là role **cấu hình hệ thống và quản lý role/permission**, còn ADMIN làm **nghiệp vụ hỗ trợ và kiểm duyệt hằng ngày** (đặc tả v2 §III: R09 "Quản lý và kiểm duyệt hoạt động nền tảng", R10 "Quản lý cấu hình và quyền toàn hệ thống"). Vì vậy một số quyền ADMIN có mà SUPER_ADMIN **cố ý không có** — Separation of Duties, không phải lỗi; **không** "sửa" bằng cách cấp thêm cho Super Admin. Khi cần can thiệp khẩn cấp, Super Admin dùng break-glass (PERM-ACC-031: có lý do, ≤ 60 phút, cảnh báo Super Admin khác, audit toàn bộ).

Danh sách dưới đây được **lọc bằng script** (ADMIN không-Deny, SUPER_ADMIN Deny):

| PERM | Code | ADMIN | SUPER_ADMIN | Lý do giữ Deny cho Super Admin |
|---|---|---|---|---|
| PERM-PRC-014 | `promotion.suspend` (Deprecated) | Conditional | Deny | Đã chuyển sang MOD-02; giữ để truy vết |
| PERM-PRC-023 | `pricing_policy.approve` | Conditional | Deny | Admin chỉ là bước duyệt thứ hai khi chính sách vượt ngưỡng nền tảng; Super Admin cấu hình trần (PERM-PRC-020), không tự duyệt chính sách |
| PERM-PAY-009 | `refund.create` | Approval Required | Deny | Hoàn tiền thủ công gắn với tranh chấp/hỗ trợ; Super Admin không đứng trong chuỗi tiền (SOD-01) |
| PERM-PAY-012 | `refund.read` | Allow | Deny | Chi tiết hoàn tiền phục vụ hỗ trợ khách |
| PERM-PAY-025 | `wallet.read` | Conditional | Deny | Đọc ví khách chỉ khi có support case |
| PERM-PAY-026 | `wallet.lock` | Conditional | Deny | Khóa ví theo case gian lận/tranh chấp |
| PERM-TKT-008 | `ticket.reissue` | Conditional | Deny | Phát hành lại vé theo case hỗ trợ |
| PERM-TKT-009 | `ticket.revoke` | Conditional | Deny | Thu hồi vé theo case/tranh chấp |
| PERM-TKT-010 | `ticket_ownership.read` | Conditional | Deny | Lịch sử sở hữu vé chứa dữ liệu cá nhân |
| PERM-TKT-018 | `checkin.read` | Allow | Deny | Từng lượt quét là dữ liệu hiện trường phục vụ khiếu nại |
| PERM-TKT-026 | `scan_anomaly.read` | Allow | Deny | Bất thường quét vé xử lý cùng khiếu nại |
| PERM-TKT-028 | `support_case.read` | Conditional | Deny | Customer Support (§V.2 đặc tả) do Staff/Operator/Admin xử lý |
| PERM-TKT-029 | `support_case.handle` | Conditional | Deny | Như trên |
| PERM-TKT-030 | `support_case.assign` | Allow | Deny | Như trên |
| PERM-TKT-032 | `support_satisfaction.read` | Allow | Deny | Đánh giá chất lượng hỗ trợ — chỉ số của nhóm hỗ trợ |
| PERM-AIM-011 | `anomaly_alert.acknowledge` | Allow | Deny | Xử lý cảnh báo là việc vận hành/hỗ trợ; Super Admin chỉ bật/tắt mô hình (PERM-AIM-015) |
| PERM-AIM-021 | `anomaly_alert.resolve` | Allow | Deny | Như trên |
| PERM-AIM-023 | `report.run` | Allow | Deny | Báo cáo vận hành (§V.3) là việc hằng ngày; Super Admin đọc qua PERM-AIM-022/025 |
| PERM-AIM-024 | `report.export` | Allow | Deny | Như trên — hạn chế xuất dữ liệu hàng loạt từ tài khoản đặc quyền cao nhất |
| PERM-FAE-023 | `access_restriction.lift` | Conditional | Deny | Gỡ hạn chế mua là quyết định xử lý khiếu nại |
| PERM-FAE-028 | `access_appeal.review` | Conditional | Deny | Xét khiếu nại hạn chế truy cập |
| PERM-TKT-013 | `checkin_stats.read` | Allow | **Allow** (MT-09) | Thiếu sót đã sửa ở bản đầu: số liệu tổng hợp, không PII |

Tài liệu role: [super-admin.md §16](super-admin.md#16-least-privilege-và-separation-of-duties).

## 6. Liên kết

- [README.md](README.md) — mục lục thư mục 05
- [role-overview.md](role-overview.md) — định nghĩa role, scope, SoD, engine phê duyệt
- [access-control.md](access-control.md) — cơ chế thực thi (guard, scope, cache, audit)
- [Module-Role Matrix](../06-modules/module-role-matrix.md) — tóm tắt theo module (suy ra từ mục 3)
- [Authorization Security](../15-security/authorization-security.md) — kiểm thử và điểm thực thi SoD

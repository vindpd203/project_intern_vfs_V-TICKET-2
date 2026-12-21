# Roles & Permissions — MOD-01 ACC

> Tuân thủ [role-overview.md](../../05-roles-permissions/role-overview.md): scoped RBAC, thứ tự kiểm tra Authentication → Permission → Scope → State guard → Invariant → Audit.
> ACC **sở hữu** các resource `account`, `auth`, `profile`, `session`, `device`, `mfa`, `organization`, `member`, `role_assignment`, `user` (quản trị), `activity`, `role`, `break_glass`; bổ sung theo đặc tả v2: `otp`, `profile_preference`, `notification_preference`, `login_history`, `session_policy`, `permission_history`, `violation`, `approval`, `approval_policy`.
> PERM-ACC-033..056 bổ sung theo đặc tả v2 (FEAT-ACC-017..029 và phần mở rộng). Permission **người duyệt** của từng loại phê duyệt do module sở hữu đối tượng định nghĩa (ví dụ duyệt hoàn tiền hàng loạt ở MOD-08); `approval.decide` chỉ là cổng vào hộp phê duyệt, engine kiểm tra thêm permission của bước theo `approval_policies` (BR-ACC-053).
> **Cài đặt hiện tại** (migration `0005`–`0018`, nhánh `feature/01-account-identity`, 21/12/2026): seed mọi permission của route cần Bearer (50 mã); không seed quyền của route công khai PERM-ACC-001..005, 034 (GUEST, không qua guard) và PERM-ACC-009 (MFA hoãn). Khác bảng dưới: PERM-ACC-043 cấp cho AUTHENTICATED (Own), use case kiểm người gọi là `to_user_id` và Organizer ACTIVE của tổ chức; PERM-ACC-048 cho OPERATOR và PERM-ACC-049 cho ORGANIZER (Conditional) **chưa cấp** vì điều kiện cần dữ liệu sự kiện/đơn của MOD-02/05/06; PERM-ACC-025 seed thêm cho ORGANIZER, ADMIN, SUPER_ADMIN để use case phân biệt Own/Organization/Platform; PERM-ACC-026 (OPERATOR) và PERM-ACC-053 cấp đủ role, điều kiện kiểm trong use case (mã hồ sơ; `ApprovalSubjectPort`).

## 1. Ma trận Action × Role

Ký hiệu: Allow / Deny / Own / Assigned / Organization / Conditional / Approval Required. Cột: G=GUEST, CU=CUSTOMER, OR=ORGANIZER, VM=VENUE_MANAGER, ST=STAFF, AC=ACCOUNTANT, OP=OPERATOR, AN=ANALYST, AD=ADMIN, SA=SUPER_ADMIN.

> Ghi chú: mọi tài khoản đã xác thực email đều giữ CUSTOMER ngầm định; các quyền tài khoản cá nhân (Own) áp dụng cho mọi role đã đăng nhập.
> Hiện thực (TASK-036a, 21/12/2026): quyền Own được gán cho role ngầm định `AUTHENTICATED` trong `role_permissions` — mọi người đã đăng nhập (kể cả chưa xác thực email, chưa có `role_assignments`) đều mang role này; không gán `AUTHENTICATED` qua `role_assignments`.

| PERM | Action | G | CU | OR | VM | ST | AC | OP | AN | AD | SA |
|---|---|---|---|---|---|---|---|---|---|---|---|
| PERM-ACC-001 | Đăng ký tài khoản | Allow | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-ACC-002 | Đăng nhập | Allow | Own | Own | Own | Own | Own | Own | Own | Own | Own |
| PERM-ACC-003 | Đăng xuất | Deny | Own | Own | Own | Own | Own | Own | Own | Own | Own |
| PERM-ACC-004 | Xác thực email | Allow | Own | Own | Own | Own | Own | Own | Own | Own | Own |
| PERM-ACC-005 | Quên/đặt lại mật khẩu bằng token | Allow | Own | Own | Own | Own | Own | Own | Own | Own | Own |
| PERM-ACC-006 | Đổi mật khẩu | Deny | Own | Own | Own | Own | Own | Own | Own | Own | Own |
| PERM-ACC-007 | Xem hồ sơ | Deny | Own | Own | Own | Own | Own | Own | Own | Own | Own |
| PERM-ACC-008 | Sửa hồ sơ | Deny | Own | Own | Own | Own | Own | Own | Own | Own | Own |
| PERM-ACC-009 | Quản lý 2FA | Deny | Own | Own | Own | Own | Conditional | Conditional | Own | Conditional | Conditional |
| PERM-ACC-010 | Quản lý phiên | Deny | Own | Own | Own | Own | Own | Own | Own | Own | Own |
| PERM-ACC-011 | Quản lý thiết bị | Deny | Own | Own | Own | Own | Own | Own | Own | Own | Own |
| PERM-ACC-012 | Xem lịch sử hoạt động của mình | Deny | Own | Own | Own | Own | Own | Own | Own | Own | Own |
| PERM-ACC-013 | Đăng ký tổ chức | Deny | Allow | Allow | Conditional | Conditional | Conditional | Deny | Conditional | Deny | Deny |
| PERM-ACC-014 | Xem tổ chức | Deny | Deny | Organization | Organization | Assigned | Organization | Allow | Organization | Allow | Allow |
| PERM-ACC-015 | Sửa hồ sơ tổ chức | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-ACC-016 | Duyệt/từ chối tổ chức | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Conditional |
| PERM-ACC-017 | Đình chỉ/mở lại tổ chức | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Conditional |
| PERM-ACC-018 | Xem thành viên tổ chức | Deny | Deny | Organization | Organization | Deny | Organization | Deny | Organization | Allow | Allow |
| PERM-ACC-019 | Mời thành viên | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-ACC-020 | Gỡ thành viên / tự rời | Deny | Deny | Organization | Own | Own | Own | Deny | Own | Deny | Deny |
| PERM-ACC-021 | Gán/thu hồi role scope tổ chức | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-ACC-022 | Gán/thu hồi role nền tảng không đặc quyền | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Allow |
| PERM-ACC-023 | Yêu cầu gán/thu hồi ADMIN, SUPER_ADMIN | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Approval Required |
| PERM-ACC-024 | Phê duyệt yêu cầu role đặc quyền | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Conditional |
| PERM-ACC-025 | Xem role assignment | Deny | Own | Organization | Own | Own | Own | Own | Own | Allow | Allow |
| PERM-ACC-026 | Tra cứu người dùng (PII che) | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Allow | Allow |
| PERM-ACC-027 | Khóa tài khoản | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Conditional |
| PERM-ACC-028 | Mở khóa tài khoản | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Conditional |
| PERM-ACC-029 | Buộc đặt lại mật khẩu/2FA | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Conditional |
| PERM-ACC-030 | Xem lịch sử hoạt động của user khác | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Conditional | Conditional |
| PERM-ACC-031 | Kích hoạt break-glass | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Conditional |
| PERM-ACC-032 | Cấu hình ánh xạ role → permission | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Approval Required |
| PERM-ACC-033 | Gửi/xác minh OTP | Allow | Own | Own | Own | Own | Own | Own | Own | Own | Own |
| PERM-ACC-034 | Đăng nhập/liên kết Google | Allow | Own | Own | Own | Own | Own | Own | Own | Own | Own |
| PERM-ACC-035 | Đăng xuất khỏi tất cả thiết bị | Deny | Own | Own | Own | Own | Own | Own | Own | Own | Own |
| PERM-ACC-036 | Quản lý sở thích, ghế yêu thích, nhu cầu tiếp cận | Deny | Own | Own | Own | Own | Own | Own | Own | Own | Own |
| PERM-ACC-037 | Quản lý tùy chọn thông báo | Deny | Own | Own | Own | Own | Own | Own | Own | Own | Own |
| PERM-ACC-038 | Tự khóa / yêu cầu xóa tài khoản | Deny | Own | Conditional | Conditional | Own | Conditional | Conditional | Own | Conditional | Conditional |
| PERM-ACC-039 | Xem lịch sử đăng nhập của mình | Deny | Own | Own | Own | Own | Own | Own | Own | Own | Own |
| PERM-ACC-040 | Xem lịch sử đăng nhập của user khác | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Conditional | Conditional |
| PERM-ACC-041 | Cấu hình giới hạn phiên theo role | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Allow |
| PERM-ACC-042 | Khởi tạo/hủy chuyển quyền sở hữu tổ chức | Deny | Deny | Conditional | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-ACC-043 | Chấp nhận/từ chối nhận quyền sở hữu tổ chức | Deny | Deny | Own | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-ACC-044 | Tạm ngưng/kích hoạt lại thành viên tổ chức | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-ACC-045 | Xem danh mục role & permission | Deny | Deny | Allow | Deny | Deny | Deny | Allow | Deny | Allow | Allow |
| PERM-ACC-046 | Xem lịch sử thay đổi quyền của tổ chức | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-ACC-047 | Xem lịch sử thay đổi quyền toàn nền tảng | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Allow | Allow |
| PERM-ACC-048 | Xem hồ sơ vi phạm | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Allow | Allow |
| PERM-ACC-049 | Báo cáo tài khoản vi phạm | Deny | Deny | Conditional | Deny | Deny | Deny | Allow | Deny | Allow | Allow |
| PERM-ACC-050 | Xử lý vi phạm (bỏ qua/cảnh báo/khóa) | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Conditional |
| PERM-ACC-051 | Xem hộp phê duyệt & lịch sử phê duyệt | Deny | Deny | Organization | Organization | Deny | Conditional | Conditional | Deny | Conditional | Conditional |
| PERM-ACC-052 | Quyết định một bước phê duyệt | Deny | Deny | Conditional | Deny | Deny | Conditional | Conditional | Deny | Conditional | Conditional |
| PERM-ACC-053 | Gửi yêu cầu phê duyệt | Deny | Deny | Conditional | Conditional | Deny | Conditional | Conditional | Deny | Conditional | Conditional |
| PERM-ACC-054 | Hủy yêu cầu phê duyệt của mình | Deny | Deny | Own | Own | Deny | Own | Own | Deny | Own | Own |
| PERM-ACC-055 | Xem chính sách phê duyệt | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Allow | Allow |
| PERM-ACC-056 | Cấu hình chính sách phê duyệt | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Conditional |
| PERM-ACC-057 | Nhận / từ chối lời mời vào tổ chức | Deny | Own | Own | Own | Own | Own | Own | Own | Own | Own |

## 2. Định nghĩa permission

| PERM | Code | Resource | Action | Role | Scope | Conditions | Restrictions | Approval | Audit |
|---|---|---|---|---|---|---|---|---|---|
| PERM-ACC-001 | `account.register` | account | register | GUEST | — | Không đăng nhập; rate limit BR-ACC-029 | Không tạo tài khoản role đặc quyền | Không | Có (`account.registered`) |
| PERM-ACC-002 | `auth.login` | auth | login | GUEST (người có credentials) | Own | Status ≠ LOCKED | Lockout BR-ACC-006 | Không | Có (thành công & thất bại) |
| PERM-ACC-003 | `auth.logout.own` | auth | logout | ROLE-02..10 | Own | Có session | — | Không | Có |
| PERM-ACC-004 | `email.verify.own` | account | verify_email | GUEST, ROLE-02..10 | Own (qua token) | Token hợp lệ | Token 1 lần | Không | Có |
| PERM-ACC-005 | `password.reset` | auth | reset_password | GUEST, ROLE-02..10 | Own (qua token) | Token hợp lệ, user ≠ LOCKED | Token 1 lần, 30 phút | Không | Có |
| PERM-ACC-006 | `password.change.own` | auth | change_password | ROLE-02..10 | Own | Mật khẩu hiện tại đúng | — | Không | Có |
| PERM-ACC-007 | `profile.read.own` | profile | read | ROLE-02..10 | Own | — | — | Không | Không |
| PERM-ACC-008 | `profile.update.own` | profile | update | ROLE-02..10 | Own | `If-Match` version | Đổi email cần xác thực lại | Không | Có |
| PERM-ACC-009 | `mfa.manage.own` | mfa | enroll/disable | ROLE-02..10 | Own | Conditional với ACCOUNTANT, OPERATOR, ADMIN, SUPER_ADMIN: **được bật, không được tắt** khi còn giữ role (BR-ACC-013) | — | Không | Có |
| PERM-ACC-010 | `session.manage.own` | session | list/revoke | ROLE-02..10 | Own | — | — | Không | Có (revoke) |
| PERM-ACC-011 | `device.manage.own` | device | list/rename/remove | ROLE-02..10 | Own | — | — | Không | Có (remove) |
| PERM-ACC-012 | `activity.read.own` | activity | read | ROLE-02..10 | Own | ≤ 180 ngày | — | Không | Không |
| PERM-ACC-013 | `organization.create` | organization | create | CUSTOMER, ORGANIZER; VM/ST/AC/AN Conditional | — | Email đã xác thực; Conditional: tài khoản **không** giữ role nền tảng (OPERATOR, ADMIN, SUPER_ADMIN, ACCOUNTANT/ANALYST scope PLATFORM) — BR-ACC-019 | ≤ 3 tổ chức PENDING_VERIFICATION/người | Admin duyệt (PERM-ACC-016) | Có |
| PERM-ACC-014 | `organization.read` | organization | read | OR, VM, AC, AN (Organization); ST (Assigned: tên tổ chức của suất được phân công); OP, AD, SA (Allow) | Organization / Platform | — | OP/AD/SA thấy `taxCode` che một phần | Không | Không |
| PERM-ACC-015 | `organization.update.organization` | organization | update | ORGANIZER | Organization | Org ≠ SUSPENDED | Đổi `taxCode`/`legalName` → quay về PENDING_VERIFICATION | Không | Có |
| PERM-ACC-016 | `organization.verify` | organization | approve/reject | ADMIN, SUPER_ADMIN | Platform | Conditional: người duyệt **không** là thành viên tổ chức (SOD-03 mở rộng) | Lý do bắt buộc khi từ chối | Không | Có |
| PERM-ACC-017 | `organization.suspend` | organization | suspend/reactivate | ADMIN, SUPER_ADMIN | Platform | Conditional: không là thành viên; lý do 10..500 ký tự | Không xóa dữ liệu, không hủy sự kiện tự động (BR-ACC-033) | Không | Có |
| PERM-ACC-018 | `member.read.organization` | member | list | OR, VM, AC, AN (Organization); AD, SA (Allow) | Organization / Platform | — | VM/AC/AN/AD/SA thấy email che | Không | Không |
| PERM-ACC-019 | `member.invite.organization` | member | invite | ORGANIZER | Organization | Org ACTIVE | Không mời tài khoản role nền tảng | Không | Có |
| PERM-ACC-020 | `member.remove.organization` | member | remove/leave | ORGANIZER (Organization); VM, ST, AC, AN (Own = tự rời) | Organization / Own | Không làm tổ chức mất Organizer cuối (BR-ACC-020) | — | Không | Có |
| PERM-ACC-021 | `role_assignment.manage.organization` | role_assignment | assign/revoke | ORGANIZER | Organization | Role đích ∈ {ORGANIZER, VENUE_MANAGER, STAFF, ACCOUNTANT, ANALYST}; scope ⊆ tổ chức; người nhận là member ACTIVE | Không tự gán (BR-ACC-022) | Không | Có |
| PERM-ACC-022 | `role_assignment.manage.platform` | role_assignment | assign/revoke | SUPER_ADMIN | Platform | Role đích ∈ {OPERATOR, ACCOUNTANT(PLATFORM), ANALYST(PLATFORM)}; lý do bắt buộc | Không tự gán | Không | Có |
| PERM-ACC-023 | `role_assignment.request.privileged` | role_assignment | request | SUPER_ADMIN | Platform | Role đích ∈ {ADMIN, SUPER_ADMIN} | Không cho chính mình | **Approval Required** bởi Super Admin khác (SOD-04) | Có |
| PERM-ACC-024 | `role_assignment.approve.privileged` | role_assignment_request | approve/reject | SUPER_ADMIN | Platform | Conditional: người duyệt ≠ người yêu cầu và ≠ người nhận; yêu cầu PENDING_APPROVAL < 72h | MFA bước nâng (step-up) trong 5 phút gần nhất | — | Có |
| PERM-ACC-025 | `role_assignment.read` | role_assignment | read | Mọi role (Own); OR (Organization); AD, SA (Allow) | Own / Organization / Platform | — | — | Không | Không |
| PERM-ACC-026 | `user.list.platform` | user | list/read | ADMIN, SUPER_ADMIN (Allow); OPERATOR Conditional | Platform | OP: chỉ khi nhập `incidentId`/`supportCaseId` hợp lệ | Email/SĐT che (`n***@g***.com`), không trả hash/secret | Không | Có (với OP và khi mở chi tiết) |
| PERM-ACC-027 | `user.lock` | user | lock | ADMIN, SUPER_ADMIN | Platform | Conditional: không tự khóa; AD chỉ khóa user không giữ ADMIN/SUPER_ADMIN; SA khóa SA phải giữ ≥ 2 SA ACTIVE | Không hủy vé/đơn đã thanh toán | Không | Có |
| PERM-ACC-028 | `user.unlock` | user | unlock | ADMIN, SUPER_ADMIN | Platform | Như PERM-ACC-027 | Lý do bắt buộc | Không | Có |
| PERM-ACC-029 | `user.force_credential_reset` | user | force_reset | ADMIN, SUPER_ADMIN | Platform | Như PERM-ACC-027; reset 2FA cần `supportCaseId` | Không xem/đặt mật khẩu thay user | Không | Có |
| PERM-ACC-030 | `activity.read.platform` | activity | read | ADMIN, SUPER_ADMIN, OPERATOR | Platform | Conditional: `supportCaseId` hoặc `incidentId` bắt buộc | PII che | Không | Có (truy cập được audit) |
| PERM-ACC-031 | `break_glass.activate` | break_glass | activate | SUPER_ADMIN | Platform | Conditional: lý do, thời hạn ≤ 60 phút, cảnh báo mọi SA khác | Vẫn không vượt invariant/không đọc secret | Hậu kiểm bởi SA khác | Có (toàn bộ hành động trong phiên) |
| PERM-ACC-032 | `role.configure` | role | configure | SUPER_ADMIN | Platform | Chỉ thêm/bớt permission vào 10 role cố định | Không tạo role mới (10 role cố định) | **Approval Required** bởi SA khác | Có |
| PERM-ACC-033 | `otp.send` | otp | send/verify | GUEST (`LOGIN`, `SESSION_RESCUE`); ROLE-02..10 (`PHONE_VERIFY`, `STEP_UP`) | Own | Hạn mức BR-ACC-035 | Mã băm, không trả mã trong response/log | Không | Có (gửi, xác minh thất bại) |
| PERM-ACC-034 | `auth.oauth.login` | auth | oauth_login/link | GUEST; ROLE-02..10 (liên kết) | Own | `auth.google.enabled`; `email_verified=true` (BR-ACC-036) | Không tự liên kết với tài khoản có mật khẩu khi chưa xác nhận mật khẩu | Không | Có |
| PERM-ACC-035 | `auth.logout_all.own` | auth | logout_all | ROLE-02..10 | Own | Có phiên | — | Không | Có |
| PERM-ACC-036 | `profile_preference.manage.own` | profile_preference | read/update | ROLE-02..10 | Own | `If-Match`; dữ liệu tiếp cận cần đồng ý (BR-ACC-039) | Module khác chỉ đọc qua `IdentityQueryService` khi có đồng ý | Không | Có (thay đổi đồng ý) |
| PERM-ACC-037 | `notification_preference.manage.own` | notification_preference | read/update | ROLE-02..10 | Own | BR-ACC-040 | Không tắt được loại bắt buộc | Không | Không |
| PERM-ACC-038 | `account.close.own` | account | lock_self/request_deletion/cancel/reactivate | ROLE-02..10 | Own | Xác nhận lại (mật khẩu/OTP); Conditional với OR, VM, AC, OP, AD, SA: **xóa** bị chặn khi còn giữ role nền tảng hoặc là chủ sở hữu/Organizer cuối (BR-ACC-042) — tự khóa vẫn được | Không hủy vé/đơn đã thanh toán | Không | Có |
| PERM-ACC-039 | `login_history.read.own` | login_history | read | ROLE-02..10 | Own | ≤ 180 ngày | — | Không | Không |
| PERM-ACC-040 | `login_history.read.platform` | login_history | read | ADMIN, SUPER_ADMIN, OPERATOR | Platform | Conditional: `supportCaseId` (AD/SA) hoặc `incidentId` (OP) bắt buộc | IP rút gọn, PII che | Không | Có |
| PERM-ACC-041 | `session_policy.configure` | session_policy | update | SUPER_ADMIN | Platform | Giá trị trong khoảng BR-ACC-045 | Không áp dụng hồi tố cho phiên đang có | Không | Có |
| PERM-ACC-042 | `organization.transfer_ownership.organization` | organization | transfer_ownership/cancel | ORGANIZER | Organization | Conditional: actor là `owner_user_id`; `stepUpToken` hợp lệ (BR-ACC-046) | Người nhận phải là Organizer ACTIVE của tổ chức | Người nhận chấp nhận (PERM-ACC-043) | Có |
| PERM-ACC-043 | `organization.ownership.accept.own` | organization_ownership_transfer | accept/decline | ORGANIZER (người nhận) | Own | Là `to_user_id`, yêu cầu PENDING chưa hết hạn, đã bật 2FA | — | — | Có |
| PERM-ACC-044 | `member.suspend.organization` | member | suspend/reactivate | ORGANIZER | Organization | Lý do bắt buộc; không áp cho chủ sở hữu/Organizer cuối (BR-ACC-047) | Không tự tạm ngưng | Không | Có |
| PERM-ACC-045 | `role.read` | role, permission | read | ORGANIZER, OPERATOR, ADMIN, SUPER_ADMIN | Platform (danh mục công khai nội bộ) | — | Không lộ thông tin người giữ role | Không | Không |
| PERM-ACC-046 | `permission_history.read.organization` | permission_history | read | ORGANIZER | Organization | Chỉ assignment có scope thuộc tổ chức | ≤ 366 ngày/truy vấn | Không | Không |
| PERM-ACC-047 | `permission_history.read.platform` | permission_history | read | ADMIN, SUPER_ADMIN | Platform | — | PII che | Không | Có |
| PERM-ACC-048 | `violation.read.platform` | violation | list/read | ADMIN, SUPER_ADMIN (Allow); OPERATOR (Conditional) | Platform | OP: chỉ vi phạm gắn `incidentId`/sự kiện đang vận hành | PII che | Không | Có (mở chi tiết) |
| PERM-ACC-049 | `violation.report` | violation | create | OPERATOR, ADMIN, SUPER_ADMIN (Allow); ORGANIZER (Conditional) | Platform / Organization | OR: user mục tiêu có đơn/vé/hold thuộc sự kiện của tổ chức | Không xem được hồ sơ vi phạm khác của user | Không | Có |
| PERM-ACC-050 | `violation.resolve.platform` | violation | dismiss/warn/lock | ADMIN, SUPER_ADMIN | Platform | Conditional: người xử lý ≠ người báo cáo; `LOCK` theo thẩm quyền PERM-ACC-027 (BR-ACC-051) | Không hạn chế mua vé trực tiếp (thuộc MOD-16) | Không | Có |
| PERM-ACC-051 | `approval.read` | approval | list/read | OR, VM (Organization); AC, OP, AD, SA (Conditional) | Organization / Platform | Thấy request mình tạo, request mình có quyền duyệt ở bước hiện tại, và lịch sử request trong scope của mình; AC/OP/AD/SA theo `subject_type` mà policy giao | Snapshot che PII | Không | Không |
| PERM-ACC-052 | `approval.decide` | approval_step | approve/reject | ORGANIZER, ACCOUNTANT, OPERATOR, ADMIN, SUPER_ADMIN | Theo scope đối tượng | Conditional: có permission người duyệt của bước theo policy; ≠ người yêu cầu; chưa quyết định bước khác của cùng request; không xung đột lợi ích (SOD-03) | Lý do bắt buộc khi từ chối | — (chính là bước phê duyệt) | Có |
| PERM-ACC-053 | `approval.request` | approval | create | OR, VM, AC, OP, AD, SA | Theo scope đối tượng | Conditional: `ApprovalSubjectPort` của module sở hữu xác nhận người yêu cầu có quyền thao tác đối tượng | Một request PENDING/đối tượng | Đối tượng chỉ có hiệu lực sau phê duyệt | Có |
| PERM-ACC-054 | `approval.cancel.own` | approval | cancel | Người yêu cầu (OR, VM, AC, OP, AD, SA) | Own | Request còn PENDING | — | Không | Có |
| PERM-ACC-055 | `approval_policy.read` | approval_policy | read | ADMIN, SUPER_ADMIN | Platform | — | — | Không | Không |
| PERM-ACC-056 | `approval_policy.configure` | approval_policy | update | SUPER_ADMIN | Platform | Conditional: `stepUpToken`; không hạ loại rủi ro cao từ 2 cấp xuống 1 cấp (BR-ACC-054); tạo phiên bản policy mới | Request đang PENDING giữ phiên bản policy cũ | Không | Có |
| PERM-ACC-057 | `invitation.respond.own` | organization_invitation | accept/decline | ROLE-02..10 (AUTHENTICATED) | Own | Email tài khoản trùng email được mời; lời mời còn PENDING, chưa hết hạn 7 ngày | Không tự chọn role: role lấy từ lời mời | Không | Có |

## 3. Nguyên tắc áp dụng trong ACC

| Nguyên tắc | Hiện thực |
|---|---|
| Admin/Super Admin không bypass invariant | Không API đọc mật khẩu/secret/token; không sửa/xóa `audit_logs` (INV-013); khóa tài khoản không đổi chủ sở hữu vé (INV-007) |
| Không tự nâng quyền | Mọi API gán/duyệt role kiểm tra `actor.id ∉ {target.userId, request.requestedBy}` (BR-ACC-022) — kể cả Super Admin |
| SOD-04 two-person | Gán/thu hồi ADMIN, SUPER_ADMIN qua `role_assignment_requests` (BR-ACC-024) |
| SOD-03 mở rộng | Admin không duyệt/đình chỉ tổ chức mà mình là thành viên (PERM-ACC-016/017) |
| Least privilege | Organizer chỉ cấp role trong tổ chức của mình; STAFF hết hạn tự động (BR-ACC-026); PII che với role nền tảng (BR-ACC-030) |
| Role ngoài RBAC | Đội hạ tầng (MOD-14) không có permission nào trong bảng này |
| SoD trong engine phê duyệt (spec v2) | Người yêu cầu ≠ người duyệt; hai cấp phải hai người khác nhau; người duyệt không là thành viên tổ chức được xét (SOD-03) — áp dụng cho mọi loại phê duyệt, kể cả SOD-01 (hoàn tiền), SOD-02 (phục hồi), SOD-04 (role đặc quyền), SOD-06 (bù trừ) (BR-ACC-053) |
| Portal chỉ là cách tổ chức giao diện | Hộp phê duyệt có ở 4 portal nhưng quyền luôn kiểm tra ở backend theo permission + scope ([spec-v2-mapping.md §7](../../04-requirements/spec-v2-mapping.md#7-sáu-portal-mục-viii)) |

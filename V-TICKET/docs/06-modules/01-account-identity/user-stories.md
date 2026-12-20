# User Stories — MOD-01 ACC

> 43 user story (US-ACC-001..019 round 1; US-ACC-020..043 bổ sung theo đặc tả v2 §M01 và §V.4), mỗi feature có ≥ 1 story. Epic: **EP-ACC-A Xác thực & phiên**, **EP-ACC-B Tài khoản cá nhân**, **EP-ACC-C Tổ chức & phân quyền**, **EP-ACC-D Quản trị tài khoản**, **EP-ACC-E Phê duyệt dùng chung** (mới).
> AC chi tiết (Given/When/Then đầy đủ) tại [acceptance-criteria.md](acceptance-criteria.md).

## Definition of Done chung (áp dụng mọi story ACC)

1. API khớp [api-specification.md](api-specification.md), lỗi theo RFC 9457 với `code` `ACC_*`.
2. Unit test domain + integration test (Testcontainers PostgreSQL) cho các TC liên kết; không TC nào được đánh dấu Passed khi chưa chạy.
3. Audit log ghi đúng hành động nhạy cảm (BR-ACC-028); không có secret/token/hash trong log.
4. UI có đủ trạng thái loading/empty/error/success/disabled/permission ([ui-ux.md](ui-ux.md)), đạt WCAG 2.1 AA cho form.
5. Cập nhật tài liệu liên quan theo quy tắc đồng bộ tại [AGENTS.md](../../../../AGENTS.md).

## Danh sách

| US | Tóm tắt | Epic | Feature | Priority | AC |
|---|---|---|---|---|---|
| US-ACC-001 | Đăng ký tài khoản | EP-ACC-A | FEAT-ACC-001 | Phase 1 | AC-ACC-001, AC-ACC-002 |
| US-ACC-002 | Đăng nhập | EP-ACC-A | FEAT-ACC-002 | Phase 1 | AC-ACC-003, AC-ACC-004 |
| US-ACC-003 | Đăng xuất | EP-ACC-A | FEAT-ACC-003 | Phase 1 | AC-ACC-005 |
| US-ACC-004 | Xác thực email | EP-ACC-A | FEAT-ACC-004 | Phase 1 | AC-ACC-006, AC-ACC-007 |
| US-ACC-005 | Quên mật khẩu | EP-ACC-A | FEAT-ACC-005 | Phase 1 | AC-ACC-008 |
| US-ACC-006 | Đặt lại/đổi mật khẩu | EP-ACC-A | FEAT-ACC-006 | Phase 1 | AC-ACC-009, AC-ACC-010 |
| US-ACC-007 | Phiên không bị ngắt khi đang thanh toán | EP-ACC-A | FEAT-ACC-007 | Phase 1 | AC-ACC-011, AC-ACC-012 |
| US-ACC-008 | Bật 2FA | EP-ACC-B | FEAT-ACC-008 | Phase 1 | AC-ACC-013, AC-ACC-014 |
| US-ACC-009 | Thu hồi phiên lạ | EP-ACC-B | FEAT-ACC-009 | Phase 1 | AC-ACC-015 |
| US-ACC-010 | Quản lý thiết bị | EP-ACC-B | FEAT-ACC-010 | Phase 1 | AC-ACC-016 |
| US-ACC-011 | Cập nhật hồ sơ | EP-ACC-B | FEAT-ACC-011 | Phase 1 | AC-ACC-017, AC-ACC-018 |
| US-ACC-012 | Đăng ký tổ chức | EP-ACC-C | FEAT-ACC-012 | Phase 1 | AC-ACC-019 |
| US-ACC-013 | Mời thành viên | EP-ACC-C | FEAT-ACC-013 | Phase 1 | AC-ACC-021, AC-ACC-022 |
| US-ACC-014 | Phân công Staff theo suất diễn | EP-ACC-C | FEAT-ACC-014 | Phase 1 | AC-ACC-023, AC-ACC-024 |
| US-ACC-015 | Khóa tài khoản gian lận | EP-ACC-D | FEAT-ACC-015 | Phase 1 | AC-ACC-026, AC-ACC-027 |
| US-ACC-016 | Xem lịch sử hoạt động | EP-ACC-B | FEAT-ACC-016 | Phase 1 | AC-ACC-028 |
| US-ACC-017 | Admin duyệt tổ chức | EP-ACC-D | FEAT-ACC-012 | Phase 1 | AC-ACC-020 |
| US-ACC-018 | Super Admin phê duyệt role đặc quyền | EP-ACC-D | FEAT-ACC-014 | Phase 1 | AC-ACC-025 |
| US-ACC-019 | Admin tra cứu hoạt động để hỗ trợ | EP-ACC-D | FEAT-ACC-016 | Phase 1 | AC-ACC-028 |
| US-ACC-020 | Đăng nhập bằng số điện thoại | EP-ACC-A | FEAT-ACC-002, FEAT-ACC-018 | Phase 1 | AC-ACC-029, AC-ACC-041 |
| US-ACC-021 | Đăng nhập bằng Google | EP-ACC-A | FEAT-ACC-017 | Phase 1 | AC-ACC-038, AC-ACC-039 |
| US-ACC-022 | Xác minh số điện thoại bằng OTP | EP-ACC-A | FEAT-ACC-018 | Phase 1 | AC-ACC-040 |
| US-ACC-023 | Đăng xuất khỏi tất cả thiết bị | EP-ACC-A | FEAT-ACC-003 | Phase 1 | AC-ACC-030 |
| US-ACC-024 | Ảnh đại diện và thông tin liên hệ | EP-ACC-B | FEAT-ACC-011 | Phase 1 | AC-ACC-032 |
| US-ACC-025 | Sở thích chỗ ngồi và nhu cầu tiếp cận | EP-ACC-B | FEAT-ACC-019 | Phase 1 | AC-ACC-042 |
| US-ACC-026 | Tùy chọn thông báo | EP-ACC-B | FEAT-ACC-020 | Phase 1 | AC-ACC-043 |
| US-ACC-027 | Yêu cầu xóa tài khoản | EP-ACC-B | FEAT-ACC-021 | Phase 1 | AC-ACC-045 |
| US-ACC-028 | Tự khóa tài khoản khi nghi bị lộ | EP-ACC-B | FEAT-ACC-021 | Phase 1 | AC-ACC-044 |
| US-ACC-029 | Xem lịch sử đăng nhập | EP-ACC-B | FEAT-ACC-022 | Phase 1 | AC-ACC-046 |
| US-ACC-030 | Nhận cảnh báo đăng nhập bất thường | EP-ACC-A | FEAT-ACC-023 | Phase 1 | AC-ACC-047 |
| US-ACC-031 | Giới hạn phiên đồng thời cho role đặc quyền | EP-ACC-A | FEAT-ACC-009 | Phase 1 | AC-ACC-031 |
| US-ACC-032 | Chuyển quyền quản lý tổ chức | EP-ACC-C | FEAT-ACC-024 | Phase 1 | AC-ACC-048 |
| US-ACC-033 | Tạm ngưng thành viên tổ chức | EP-ACC-C | FEAT-ACC-013 | Phase 1 | AC-ACC-034 |
| US-ACC-034 | Phân quyền Staff theo cổng/tài nguyên | EP-ACC-C | FEAT-ACC-014 | Phase 1 | AC-ACC-035 |
| US-ACC-035 | Quản lý danh mục role và permission | EP-ACC-D | FEAT-ACC-025 | Phase 1 | AC-ACC-049 |
| US-ACC-036 | Xem lịch sử thay đổi quyền | EP-ACC-C | FEAT-ACC-026 | Phase 1 | AC-ACC-050 |
| US-ACC-037 | Xử lý tài khoản vi phạm | EP-ACC-D | FEAT-ACC-027 | Phase 1 | AC-ACC-051 |
| US-ACC-038 | Admin tìm kiếm, lọc tài khoản | EP-ACC-D | FEAT-ACC-015 | Phase 1 | AC-ACC-036 |
| US-ACC-039 | Module nghiệp vụ gửi yêu cầu phê duyệt | EP-ACC-E | FEAT-ACC-028 | Phase 1 | AC-ACC-052, AC-ACC-053, AC-ACC-056 |
| US-ACC-040 | Người duyệt xử lý yêu cầu 1–2 cấp trong hộp phê duyệt | EP-ACC-E | FEAT-ACC-029 | Phase 1 | AC-ACC-054 |
| US-ACC-041 | Xem lịch sử và lý do quyết định phê duyệt | EP-ACC-E | FEAT-ACC-029 | Phase 1 | AC-ACC-055 |
| US-ACC-042 | Xác minh tổ chức qua engine phê duyệt | EP-ACC-C | FEAT-ACC-012 | Phase 1 | AC-ACC-033 |
| US-ACC-043 | Admin xem nhật ký hoạt động người dùng | EP-ACC-D | FEAT-ACC-016 | Phase 1 | AC-ACC-037 |

---

### US-ACC-001 — Đăng ký tài khoản
- **As a** guest, **I want** to create an account with my email and password, **so that** I can hold seats and buy tickets when sales open.
- Diễn giải: Khách vãng lai đăng ký trước giờ mở bán để không mất thời gian trong 5 phút giữ ghế.
- Dependencies: Email adapter (MOD-14).
- AC: Given email chưa dùng, When gửi form hợp lệ, Then nhận 202 và email xác thực (AC-ACC-001). Given email đã dùng, Then thông điệp giống hệt, không tạo tài khoản (AC-ACC-002).
- DoD riêng: Form đăng ký hoạt động trên mobile 360px.

### US-ACC-002 — Đăng nhập
- **As a** registered user, **I want** to sign in and return to the seat map I was viewing, **so that** I don't lose my place during a sale.
- Diễn giải: Đăng nhập xong quay lại `returnUrl` (sơ đồ ghế/hàng chờ).
- Dependencies: US-ACC-001.
- AC: AC-ACC-003 (token & cookie đúng), AC-ACC-004 (khóa tạm sau 5 lần sai).
- DoD riêng: Đo thời gian phản hồi đăng nhập trong kịch bản tải của MOD-13 (chỉ ghi kết quả khi đã đo).

### US-ACC-003 — Đăng xuất
- **As a** staff member using a shared gate device, **I want** to sign out completely, **so that** the next person cannot use my session.
- Diễn giải: Máy soát vé dùng chung giữa ca — đăng xuất phải vô hiệu refresh token.
- Dependencies: US-ACC-002.
- AC: AC-ACC-005.
- DoD riêng: WebSocket `/ws` đóng sau đăng xuất.

### US-ACC-004 — Xác thực email
- **As a** new user, **I want** to verify my email with one click, **so that** my account can buy tickets and receive e-tickets.
- Diễn giải: Chỉ tài khoản đã xác thực mới có role CUSTOMER.
- Dependencies: US-ACC-001.
- AC: AC-ACC-006, AC-ACC-007.
- DoD riêng: Link hoạt động khi mở trên thiết bị khác thiết bị đăng ký.

### US-ACC-005 — Quên mật khẩu
- **As a** guest who forgot my password, **I want** to receive a reset link, **so that** I can regain access before my event.
- Diễn giải: Không tiết lộ email có tồn tại hay không.
- Dependencies: Email adapter.
- AC: AC-ACC-008.
- DoD riêng: Rate limit 3/giờ/email đã có test.

### US-ACC-006 — Đặt lại/đổi mật khẩu
- **As a** user, **I want** to set a new password and have every other session signed out, **so that** anyone who stole my password loses access to my tickets.
- Diễn giải: Vé là tài sản có giá — đặt lại phải đá văng kẻ chiếm phiên.
- Dependencies: US-ACC-005.
- AC: AC-ACC-009, AC-ACC-010.
- DoD riêng: Email thông báo "mật khẩu đã đổi" được gửi.

### US-ACC-007 — Phiên không bị ngắt khi thanh toán
- **As a** customer in checkout, **I want** my session to renew silently, **so that** my 5-minute seat hold is not lost because my access token expired.
- Diễn giải: Access token 15 phút có thể hết giữa lúc thanh toán; refresh phải trong suốt và an toàn.
- Dependencies: US-ACC-002, ADR-011.
- AC: AC-ACC-011, AC-ACC-012.
- DoD riêng: Test 2 tab refresh đồng thời (TC-ACC-025) đã viết.

### US-ACC-008 — Bật 2FA
- **As an** admin, **I want** to protect my account with an authenticator app, **so that** a leaked password cannot approve organizations or lock users.
- Diễn giải: Bắt buộc với role nền tảng và Accountant.
- Dependencies: Secret manager (MOD-14).
- AC: AC-ACC-013, AC-ACC-014.
- DoD riêng: Recovery codes chỉ hiển thị một lần, có nút tải về `.txt`.

### US-ACC-009 — Thu hồi phiên lạ
- **As a** customer, **I want** to see where I'm signed in and revoke unknown sessions, **so that** nobody else can transfer or resell my tickets.
- Dependencies: US-ACC-002.
- AC: AC-ACC-015.
- DoD riêng: Phiên hiện tại được đánh dấu "Thiết bị này".

### US-ACC-010 — Quản lý thiết bị
- **As a** customer, **I want** to be alerted when a new device signs in and remove it, **so that** I can react before an attacker uses my account.
- Dependencies: US-ACC-009.
- AC: AC-ACC-016.
- DoD riêng: Email cảnh báo có link thẳng tới SCR-ACC-008.

### US-ACC-011 — Cập nhật hồ sơ
- **As a** customer using a wheelchair, **I want** to record my accessibility needs in my profile, **so that** seat suggestions prioritise accessible seats.
- Diễn giải: `accessibilityNeeds` được MOD-06/15 dùng khi gợi ý ghế.
- Dependencies: US-ACC-004.
- AC: AC-ACC-017, AC-ACC-018.
- DoD riêng: Có giải thích dữ liệu tiếp cận được dùng cho mục đích gì (đồng ý rõ ràng).

### US-ACC-012 — Đăng ký tổ chức
- **As a** concert promoter, **I want** to register my company as an organization, **so that** I can create events and sell tickets on V-TICKET.
- Dependencies: US-ACC-004.
- AC: AC-ACC-019.
- DoD riêng: Trạng thái chờ duyệt hiển thị rõ trên `/organizer`.

### US-ACC-013 — Mời thành viên
- **As an** organizer, **I want** to invite my accountant and venue manager by email with a predefined role, **so that** they can work on my events without sharing my password.
- Dependencies: US-ACC-012.
- AC: AC-ACC-021, AC-ACC-022.
- DoD riêng: Lời mời có thể thu hồi trước khi được chấp nhận.

### US-ACC-014 — Phân công Staff theo suất diễn
- **As an** organizer, **I want** to assign a staff member to a specific performance, **so that** they can only check in tickets for that show and lose access automatically afterwards.
- Dependencies: US-ACC-013, MOD-02 (suất diễn).
- AC: AC-ACC-023, AC-ACC-024.
- DoD riêng: Hạn assignment hiển thị trên danh sách thành viên.

### US-ACC-015 — Khóa tài khoản gian lận
- **As an** admin, **I want** to lock an account that runs a seat-holding bot, **so that** it stops blocking seats for real customers without wiping tickets other people may legitimately own.
- Dependencies: US-ACC-002.
- AC: AC-ACC-026, AC-ACC-027.
- DoD riêng: Lý do khóa hiển thị trong audit và cho chủ tài khoản (bản rút gọn).

### US-ACC-016 — Xem lịch sử hoạt động
- **As a** customer, **I want** to review my recent sign-ins and security changes, **so that** I can spot suspicious activity.
- Dependencies: US-ACC-009.
- AC: AC-ACC-028.
- DoD riêng: IP chỉ hiển thị dạng rút gọn (/24).

### US-ACC-017 — Admin duyệt tổ chức
- **As an** admin, **I want** to review and approve or reject organization applications with a reason, **so that** only legitimate organizers can sell tickets.
- Dependencies: US-ACC-012.
- AC: AC-ACC-020.
- DoD riêng: Hàng chờ sắp xếp theo thời gian nộp, có lọc trạng thái.

### US-ACC-018 — Super Admin phê duyệt role đặc quyền
- **As a** super admin, **I want** every grant of Admin or Super Admin to need a second super admin's approval, **so that** no single compromised account can take over the platform.
- Dependencies: US-ACC-008 (2FA cho step-up).
- AC: AC-ACC-025.
- DoD riêng: Thông báo tới người duyệt trong vòng 1 phút (qua email adapter).

### US-ACC-019 — Admin tra cứu hoạt động để hỗ trợ
- **As an** admin handling a support case, **I want** to view a user's security activity with masked personal data, **so that** I can confirm an account takeover without seeing more than necessary.
- Dependencies: US-ACC-016.
- AC: AC-ACC-028.
- DoD riêng: Mỗi lần xem tạo bản ghi audit có `supportCaseId`.

---

## Bổ sung theo đặc tả v2

### US-ACC-020 — Đăng nhập bằng số điện thoại
- **As a** customer who rarely uses email, **I want** to sign in with my verified phone number (password or OTP), **so that** I can enter the sale quickly from my phone.
- Diễn giải: Đặc tả v2 §1.1 yêu cầu đăng nhập bằng SĐT; chỉ SĐT đã xác minh mới dùng làm định danh (BR-ACC-034).
- Dependencies: US-ACC-002, US-ACC-022.
- AC: AC-ACC-029, AC-ACC-041.
- DoD riêng: Thông điệp lỗi giống hệt giữa SĐT không tồn tại và mật khẩu sai.

### US-ACC-021 — Đăng nhập bằng Google
- **As a** customer, **I want** to sign in with my Google account, **so that** I don't have to remember another password.
- Diễn giải: Phase 1 dùng IdP giả lập (sandbox) theo OIDC + PKCE; tích hợp Google thật là quyết định mở trong [technical-design.md](technical-design.md).
- Dependencies: US-ACC-001.
- AC: AC-ACC-038, AC-ACC-039.
- DoD riêng: Không lưu access token của Google; chỉ lưu `provider` + `subject`.

### US-ACC-022 — Xác minh số điện thoại bằng OTP
- **As a** customer, **I want** to verify my phone number with a one-time code, **so that** I can use it to sign in and receive ticket alerts.
- Diễn giải: Kênh SMS là adapter mô phỏng; tham số OTP theo BR-ACC-035.
- Dependencies: US-ACC-011.
- AC: AC-ACC-040.
- DoD riêng: Mã OTP chỉ lưu dạng hash, không xuất hiện trong log.

### US-ACC-023 — Đăng xuất khỏi tất cả thiết bị
- **As a** customer who lost a phone, **I want** to sign out everywhere at once, **so that** nobody can keep using my account.
- Dependencies: US-ACC-003, US-ACC-009.
- AC: AC-ACC-030.
- DoD riêng: Mọi kết nối WebSocket của user bị đóng.

### US-ACC-024 — Ảnh đại diện và thông tin liên hệ
- **As a** customer, **I want** to set an avatar and keep my contact details up to date, **so that** staff and support can recognise and reach me.
- Dependencies: US-ACC-011.
- AC: AC-ACC-032.
- DoD riêng: Ảnh công khai đã loại bỏ metadata EXIF.

### US-ACC-025 — Sở thích chỗ ngồi và nhu cầu tiếp cận
- **As a** customer, **I want** to save my seat preferences and accessibility needs, **so that** seat suggestions fit me without re-entering them each time.
- Diễn giải: Dữ liệu tiếp cận là dữ liệu nhạy cảm, cần đồng ý riêng (BR-ACC-039); module gợi ý ghế đọc qua service interface.
- Dependencies: US-ACC-011.
- AC: AC-ACC-042.
- DoD riêng: Rút đồng ý xóa dữ liệu tiếp cận ngay.

### US-ACC-026 — Tùy chọn thông báo
- **As a** customer, **I want** to choose which notifications I get on which channel, **so that** I only receive what matters to me.
- Diễn giải: ACC lưu `notification_preferences`; MOD-14 Notification Center đọc khi gửi. Thông báo bắt buộc (vé, hoàn tiền, bảo mật) không tắt hết được (BR-ACC-040).
- Dependencies: US-ACC-011.
- AC: AC-ACC-043.
- DoD riêng: Thay đổi có hiệu lực với thông báo gửi sau thời điểm lưu.

### US-ACC-027 — Yêu cầu xóa tài khoản
- **As a** customer, **I want** to delete my account, **so that** my personal data is no longer kept.
- Diễn giải: Có 14 ngày chờ để hủy; bị chặn khi còn vé chưa diễn ra, giao dịch đang xử lý hoặc tranh chấp mở (BR-ACC-042).
- Dependencies: US-ACC-028.
- AC: AC-ACC-045.
- DoD riêng: Sau ẩn danh, báo cáo tài chính vẫn khớp số liệu.

### US-ACC-028 — Tự khóa tài khoản khi nghi bị lộ
- **As a** customer, **I want** to lock my own account immediately, **so that** an attacker cannot buy tickets with it while I investigate.
- Dependencies: US-ACC-023.
- AC: AC-ACC-044.
- DoD riêng: Liên kết mở lại chỉ dùng một lần.

### US-ACC-029 — Xem lịch sử đăng nhập
- **As a** user, **I want** to see when, where and how my account was signed in, **so that** I can spot access I don't recognise.
- Dependencies: US-ACC-002.
- AC: AC-ACC-046.
- DoD riêng: IP hiển thị rút gọn, không lộ IP đầy đủ cho người khác.

### US-ACC-030 — Nhận cảnh báo đăng nhập bất thường
- **As a** user, **I want** to be warned and challenged when a risky sign-in happens, **so that** a stolen password alone is not enough to take over my account.
- Diễn giải: Chấm rủi ro bằng luật (thiết bị mới, quốc gia mới, chuỗi sai mật khẩu) theo BR-ACC-044; không dùng ML trong Phase 1.
- Dependencies: US-ACC-029.
- AC: AC-ACC-047.
- DoD riêng: Cảnh báo gửi qua MOD-14, có nút "Không phải tôi".

### US-ACC-031 — Giới hạn phiên đồng thời cho role đặc quyền
- **As a** super admin, **I want** each role to have a maximum number of concurrent sessions, **so that** shared or stolen admin credentials are contained.
- Dependencies: US-ACC-010.
- AC: AC-ACC-031.
- DoD riêng: Giới hạn kiểm tra trong cùng transaction tạo phiên.

### US-ACC-032 — Chuyển quyền quản lý tổ chức
- **As an** organization owner, **I want** to hand ownership to another organizer, **so that** the organization keeps running when I leave.
- Dependencies: US-ACC-013.
- AC: AC-ACC-048.
- DoD riêng: Cả hai bên nhận thông báo; thay đổi ghi audit.

### US-ACC-033 — Tạm ngưng thành viên tổ chức
- **As an** organizer, **I want** to suspend a member temporarily without removing their roles, **so that** I can investigate an issue and restore access later.
- Dependencies: US-ACC-013.
- AC: AC-ACC-034.
- DoD riêng: Cache quyền bị làm mới khi trạng thái thành viên đổi.

### US-ACC-034 — Phân quyền Staff theo cổng/tài nguyên
- **As an** organizer, **I want** to restrict a staff member to specific gates of a performance, **so that** each gate team only scans where it is posted.
- Dependencies: US-ACC-014.
- AC: AC-ACC-035.
- DoD riêng: Ràng buộc tài nguyên chỉ thu hẹp, không mở rộng scope.

### US-ACC-035 — Quản lý danh mục role và permission
- **As a** super admin, **I want** to manage which permissions each role has, with a second super admin approving, **so that** privilege changes are never made by one person alone.
- Dependencies: US-ACC-018, US-ACC-039.
- AC: AC-ACC-049.
- DoD riêng: Permission bắt buộc bởi SoD không gỡ được khỏi role tương ứng.

### US-ACC-036 — Xem lịch sử thay đổi quyền
- **As an** organizer or auditor, **I want** to see who granted or revoked which permission and why, **so that** I can explain access during an audit.
- Dependencies: US-ACC-014.
- AC: AC-ACC-050.
- DoD riêng: Lịch sử chỉ thêm, không sửa/xóa.

### US-ACC-037 — Xử lý tài khoản vi phạm
- **As an** admin, **I want** a queue of accounts flagged for bots, fraud or abuse, **so that** I can warn, lock or dismiss each case with a recorded reason.
- Diễn giải: Tín hiệu đến từ MOD-16 (`access.risk.flagged`), MOD-11 (`ml.anomaly.detected`) và báo cáo thủ công.
- Dependencies: US-ACC-015.
- AC: AC-ACC-051.
- DoD riêng: Người xử lý khác người báo cáo.

### US-ACC-038 — Admin tìm kiếm, lọc tài khoản
- **As an** admin, **I want** to search and filter accounts by status, role, organization and violations, **so that** I find the right account fast during an incident.
- Dependencies: US-ACC-015.
- AC: AC-ACC-036.
- DoD riêng: Kết quả phân trang cursor, PII bị che.

### US-ACC-039 — Module nghiệp vụ gửi yêu cầu phê duyệt
- **As a** business module (event, pricing, refund, settlement…), **I want** to submit an approval request through one shared engine, **so that** every portal shows approvals the same way and SoD is enforced centrally.
- Diễn giải: Đặc tả v2 §V.4 — ACC sở hữu engine; module sở hữu đối tượng giữ trạng thái nghiệp vụ và phản ứng với sự kiện quyết định (BR-ACC-056).
- Dependencies: không.
- AC: AC-ACC-052, AC-ACC-053, AC-ACC-056.
- DoD riêng: Gửi yêu cầu idempotent; sự kiện quyết định đi qua outbox.

### US-ACC-040 — Người duyệt xử lý yêu cầu 1–2 cấp
- **As an** approver (organizer, accountant, admin, operations), **I want** one inbox listing requests waiting for my level, **so that** I can approve or reject them without hunting through modules.
- Dependencies: US-ACC-039.
- AC: AC-ACC-054.
- DoD riêng: Hộp phê duyệt cập nhật realtime qua `approval.inbox_updated`.

### US-ACC-041 — Xem lịch sử và lý do quyết định phê duyệt
- **As a** requester, **I want** to see each approval step and the rejection reason, **so that** I can fix and resubmit my request.
- Dependencies: US-ACC-040.
- AC: AC-ACC-055.
- DoD riêng: Lịch sử bước không sửa được.

### US-ACC-042 — Xác minh tổ chức qua engine phê duyệt
- **As an** admin, **I want** organization verification requests to arrive in my approvals inbox, **so that** I review them like every other approval.
- Diễn giải: Thay luồng duyệt riêng của US-ACC-017 (API-ACC-025 Deprecated (ADR-014) → API-ACC-077).
- Dependencies: US-ACC-012, US-ACC-040.
- AC: AC-ACC-033.
- DoD riêng: `identity.organization.verified` phát đúng một lần.

### US-ACC-043 — Admin xem nhật ký hoạt động người dùng
- **As an** admin handling a support case, **I want** to see everything a user did across modules, **so that** I can resolve disputes with facts.
- Diễn giải: Bộ lọc theo `actor_user_id` trên `audit_logs` dùng chung; tìm kiếm/xuất do MOD-20 Transaction Time Machine sở hữu (BR-ACC-057).
- Dependencies: US-ACC-019.
- AC: AC-ACC-037.
- DoD riêng: Mỗi lần xem tạo bản ghi audit có `supportCaseId`.

# Acceptance Criteria — MOD-01 ACC

> 56 AC (AC-ACC-001..028 round 1; AC-ACC-029..056 bổ sung theo đặc tả v2), mỗi feature ≥ 1 AC. Định dạng Given/When/Then. Trạng thái nghiệm thu: **chưa nghiệm thu** (chưa có implementation).

| AC | Feature | US | UC | BR | TC |
|---|---|---|---|---|---|
| AC-ACC-001 | FEAT-ACC-001 | US-ACC-001 | UC-ACC-001 | BR-ACC-001, BR-ACC-002, BR-ACC-003 | TC-ACC-001, TC-ACC-053 |
| AC-ACC-002 | FEAT-ACC-001 | US-ACC-001 | UC-ACC-001 | BR-ACC-001, BR-ACC-007 | TC-ACC-004 |
| AC-ACC-003 | FEAT-ACC-002 | US-ACC-002 | UC-ACC-002 | BR-ACC-008 | TC-ACC-007 |
| AC-ACC-004 | FEAT-ACC-002 | US-ACC-002 | UC-ACC-002 | BR-ACC-006, BR-ACC-007 | TC-ACC-008, TC-ACC-009 |
| AC-ACC-005 | FEAT-ACC-003 | US-ACC-003 | UC-ACC-003 | BR-ACC-011 | TC-ACC-013 |
| AC-ACC-006 | FEAT-ACC-004 | US-ACC-004 | UC-ACC-001 | BR-ACC-004 | TC-ACC-011, TC-ACC-015 |
| AC-ACC-007 | FEAT-ACC-004 | US-ACC-004 | UC-ACC-001 | BR-ACC-005 | TC-ACC-016, TC-ACC-017, TC-ACC-018 |
| AC-ACC-008 | FEAT-ACC-005 | US-ACC-005 | UC-ACC-004 | BR-ACC-007, BR-ACC-029 | TC-ACC-019 |
| AC-ACC-009 | FEAT-ACC-006 | US-ACC-006 | UC-ACC-004 | BR-ACC-010 | TC-ACC-020, TC-ACC-021 |
| AC-ACC-010 | FEAT-ACC-006 | US-ACC-006 | UC-ACC-004 | BR-ACC-002, BR-ACC-006 | TC-ACC-022 |
| AC-ACC-011 | FEAT-ACC-007 | US-ACC-007 | UC-ACC-005 | BR-ACC-009 | TC-ACC-023 |
| AC-ACC-012 | FEAT-ACC-007 | US-ACC-007 | UC-ACC-005 | BR-ACC-009 | TC-ACC-024, TC-ACC-025 |
| AC-ACC-013 | FEAT-ACC-008 | US-ACC-008 | UC-ACC-006 | BR-ACC-014 | TC-ACC-028, TC-ACC-031 |
| AC-ACC-014 | FEAT-ACC-008 | US-ACC-008 | UC-ACC-002, UC-ACC-006 | BR-ACC-013, BR-ACC-014 | TC-ACC-029, TC-ACC-030 |
| AC-ACC-015 | FEAT-ACC-009 | US-ACC-009 | UC-ACC-007 | BR-ACC-015 | TC-ACC-032, TC-ACC-033 |
| AC-ACC-016 | FEAT-ACC-010 | US-ACC-010 | UC-ACC-007 | BR-ACC-016 | TC-ACC-034 |
| AC-ACC-017 | FEAT-ACC-011 | US-ACC-011 | UC-ACC-008 | BR-ACC-030 | TC-ACC-035, TC-ACC-036 |
| AC-ACC-018 | FEAT-ACC-011 | US-ACC-011 | UC-ACC-008 | BR-ACC-017 | TC-ACC-037 |
| AC-ACC-019 | FEAT-ACC-012 | US-ACC-012 | UC-ACC-009 | BR-ACC-018, BR-ACC-019 | TC-ACC-038, TC-ACC-040 |
| AC-ACC-020 | FEAT-ACC-012 | US-ACC-017 | UC-ACC-009 | BR-ACC-018 | TC-ACC-039 |
| AC-ACC-021 | FEAT-ACC-013 | US-ACC-013 | UC-ACC-010 | BR-ACC-021 | TC-ACC-042, TC-ACC-045 |
| AC-ACC-022 | FEAT-ACC-013 | US-ACC-013 | UC-ACC-010 | BR-ACC-020 | TC-ACC-044 |
| AC-ACC-023 | FEAT-ACC-014 | US-ACC-014 | UC-ACC-011 | BR-ACC-023, BR-ACC-026 | TC-ACC-046 |
| AC-ACC-024 | FEAT-ACC-014 | US-ACC-014 | UC-ACC-011, UC-ACC-012 | BR-ACC-022 | TC-ACC-047 |
| AC-ACC-025 | FEAT-ACC-014 | US-ACC-018 | UC-ACC-012 | BR-ACC-024, BR-ACC-025 | TC-ACC-048, TC-ACC-049 |
| AC-ACC-026 | FEAT-ACC-015 | US-ACC-015 | UC-ACC-013 | BR-ACC-027, BR-ACC-028 | TC-ACC-050 |
| AC-ACC-027 | FEAT-ACC-015 | US-ACC-015 | UC-ACC-013 | BR-ACC-027 | TC-ACC-051 |
| AC-ACC-028 | FEAT-ACC-016 | US-ACC-016, US-ACC-019 | UC-ACC-014 | BR-ACC-028, BR-ACC-030, BR-ACC-032 | TC-ACC-052 |
| AC-ACC-029 | FEAT-ACC-002 | US-ACC-020 | UC-ACC-015 | BR-ACC-007, BR-ACC-034 | TC-ACC-064, TC-ACC-065 |
| AC-ACC-030 | FEAT-ACC-003 | US-ACC-023 | UC-ACC-003 | BR-ACC-037 | TC-ACC-066 |
| AC-ACC-031 | FEAT-ACC-009 | US-ACC-031 | UC-ACC-007 | BR-ACC-045 | TC-ACC-067, TC-ACC-068 |
| AC-ACC-032 | FEAT-ACC-011 | US-ACC-024 | UC-ACC-017 | BR-ACC-038 | TC-ACC-069 |
| AC-ACC-033 | FEAT-ACC-012 | US-ACC-042 | UC-ACC-009, UC-ACC-023 | BR-ACC-018, BR-ACC-052, BR-ACC-053 | TC-ACC-070, TC-ACC-071 |
| AC-ACC-034 | FEAT-ACC-013 | US-ACC-033 | UC-ACC-010 | BR-ACC-047 | TC-ACC-072 |
| AC-ACC-035 | FEAT-ACC-014 | US-ACC-034 | UC-ACC-011 | BR-ACC-048 | TC-ACC-073 |
| AC-ACC-036 | FEAT-ACC-015 | US-ACC-038 | UC-ACC-013 | BR-ACC-030, BR-ACC-058 | TC-ACC-074 |
| AC-ACC-037 | FEAT-ACC-016 | US-ACC-043 | UC-ACC-014 | BR-ACC-057 | TC-ACC-075 |
| AC-ACC-038 | FEAT-ACC-017 | US-ACC-021 | UC-ACC-016 | BR-ACC-036 | TC-ACC-076, TC-ACC-077 |
| AC-ACC-039 | FEAT-ACC-017 | US-ACC-021 | UC-ACC-016 | BR-ACC-036 | TC-ACC-078 |
| AC-ACC-040 | FEAT-ACC-018 | US-ACC-022 | UC-ACC-015, UC-ACC-017 | BR-ACC-034, BR-ACC-035 | TC-ACC-079, TC-ACC-080, TC-ACC-082 |
| AC-ACC-041 | FEAT-ACC-018 | US-ACC-020 | UC-ACC-015 | BR-ACC-034, BR-ACC-035 | TC-ACC-081 |
| AC-ACC-042 | FEAT-ACC-019 | US-ACC-025 | UC-ACC-017 | BR-ACC-039 | TC-ACC-083 |
| AC-ACC-043 | FEAT-ACC-020 | US-ACC-026 | UC-ACC-017 | BR-ACC-040 | TC-ACC-084 |
| AC-ACC-044 | FEAT-ACC-021 | US-ACC-028 | UC-ACC-018 | BR-ACC-041 | TC-ACC-085 |
| AC-ACC-045 | FEAT-ACC-021 | US-ACC-027 | UC-ACC-018 | BR-ACC-042 | TC-ACC-086, TC-ACC-087 |
| AC-ACC-046 | FEAT-ACC-022 | US-ACC-029 | UC-ACC-019 | BR-ACC-043 | TC-ACC-088 |
| AC-ACC-047 | FEAT-ACC-023 | US-ACC-030 | UC-ACC-019 | BR-ACC-044 | TC-ACC-089, TC-ACC-090 |
| AC-ACC-048 | FEAT-ACC-024 | US-ACC-032 | UC-ACC-020 | BR-ACC-046 | TC-ACC-091, TC-ACC-092 |
| AC-ACC-049 | FEAT-ACC-025 | US-ACC-035 | UC-ACC-021 | BR-ACC-049, BR-ACC-053 | TC-ACC-093 |
| AC-ACC-050 | FEAT-ACC-026 | US-ACC-036 | UC-ACC-021 | BR-ACC-050 | TC-ACC-094 |
| AC-ACC-051 | FEAT-ACC-027 | US-ACC-037 | UC-ACC-022 | BR-ACC-051 | TC-ACC-095, TC-ACC-096 |
| AC-ACC-052 | FEAT-ACC-028 | US-ACC-039 | UC-ACC-023 | BR-ACC-052, BR-ACC-056 | TC-ACC-097, TC-ACC-102 |
| AC-ACC-053 | FEAT-ACC-028 | US-ACC-039 | UC-ACC-023 | BR-ACC-053 | TC-ACC-099 |
| AC-ACC-054 | FEAT-ACC-029 | US-ACC-040 | UC-ACC-023 | BR-ACC-053, BR-ACC-054, BR-ACC-055 | TC-ACC-098, TC-ACC-100 |
| AC-ACC-055 | FEAT-ACC-029 | US-ACC-041 | UC-ACC-023 | BR-ACC-055 | TC-ACC-101 |
| AC-ACC-056 | FEAT-ACC-028 | US-ACC-039 | UC-ACC-023 | BR-ACC-055, BR-ACC-056 | TC-ACC-103, TC-ACC-104 |

---

### AC-ACC-001 — Đăng ký tạo tài khoản chờ xác thực
**Given** email `lan@example.com` chưa được dùng **When** Guest gửi form đăng ký hợp lệ (mật khẩu ≥ 10 ký tự, đồng ý điều khoản) **Then** hệ thống trả 202, tạo user `PENDING_VERIFICATION` với mật khẩu băm Argon2id, và xếp một email xác thực vào outbox (email vẫn được gửi sau khi email adapter phục hồi).

### AC-ACC-002 — Không tiết lộ email đã tồn tại
**Given** email đã thuộc một tài khoản **When** Guest đăng ký lại với email đó (khác hoa/thường) **Then** phản hồi giống hệt AC-ACC-001, không tạo tài khoản mới, và chủ email nhận email "tài khoản đã tồn tại".

### AC-ACC-003 — Đăng nhập cấp token đúng chuẩn
**Given** user ACTIVE không bật 2FA **When** đăng nhập đúng **Then** nhận access token hết hạn sau 900 giây và cookie `vt_refresh` có HttpOnly, Secure, SameSite=Strict; một session ACTIVE được tạo.

### AC-ACC-004 — Khóa tạm sau 5 lần sai
**Given** user ACTIVE **When** nhập sai mật khẩu 5 lần trong 15 phút **Then** lần thứ 5 và mọi lần trong 15 phút tiếp theo trả 423 `ACC_TEMPORARILY_LOCKED`, thông điệp không phân biệt sai email hay sai mật khẩu.

### AC-ACC-005 — Đăng xuất vô hiệu refresh token
**Given** user đã đăng nhập **When** đăng xuất **Then** nhận 204, refresh token không dùng được nữa, gọi đăng xuất lần nữa vẫn 204.

### AC-ACC-006 — Xác thực email mở quyền mua vé
**Given** user `PENDING_VERIFICATION` **When** mở link xác thực hợp lệ **Then** status thành ACTIVE và từ đó API giữ ghế không còn trả `ACC_EMAIL_NOT_VERIFIED`.

### AC-ACC-007 — Link hết hạn được xử lý rõ ràng
**Given** token xác thực còn mở đã đủ 24 giờ **When** user mở link **Then** nhận 410 với nút gửi lại; token đã dùng, bị thay hoặc lạ trả 400, không cấp phiên. **Given** một thư đăng ký vừa phát **When** yêu cầu gửi lại năm lần liên tiếp **Then** tất cả trả 202, chỉ bốn thư mới được phát theo BR-ACC-005.

### AC-ACC-008 — Quên mật khẩu không lộ thông tin
**Given** một email tồn tại và một email không tồn tại **When** gửi yêu cầu quên mật khẩu cho mỗi email **Then** cả hai nhận 202 cùng nội dung; chỉ email tồn tại (và không LOCKED) nhận link 30 phút.

### AC-ACC-009 — Đặt lại mật khẩu đá văng mọi phiên
**Given** user có 3 phiên ACTIVE và token reset hợp lệ **When** đặt mật khẩu mới hợp lệ **Then** cả 3 phiên bị REVOKED, token không dùng lại được, token quá 30 phút trả 410.

### AC-ACC-010 — Đổi mật khẩu cần mật khẩu hiện tại
**Given** user đã đăng nhập **When** đổi mật khẩu với mật khẩu hiện tại sai **Then** nhận 401 và lần sai được tính vào bộ đếm khóa tạm; khi đúng, mọi phiên khác bị thu hồi, phiên hiện tại giữ nguyên.

### AC-ACC-011 — Refresh xoay vòng token
**Given** refresh token RT1 ACTIVE **When** client refresh **Then** nhận access token mới, RT1 thành ROTATED và cookie chứa RT2 cùng family.

### AC-ACC-012 — Reuse bị phát hiện, đua tab không bị phạt
**Given** RT1 đã ROTATED **When** RT1 được dùng lại sau hơn 10 giây **Then** toàn bộ family và session bị thu hồi (401 `ACC_REFRESH_REUSED`); **And Given** 2 tab refresh cùng RT1 trong vòng 10 giây **Then** một tab nhận token mới, tab còn lại nhận 409 và session không bị thu hồi.

### AC-ACC-013 — Bật 2FA với recovery codes một lần
**Given** user ACTIVE chưa có 2FA **When** quét QR và nhập mã đúng **Then** 2FA được bật, 10 recovery code hiển thị đúng một lần, mỗi code chỉ dùng được một lần.

### AC-ACC-014 — 2FA bắt buộc với role nền tảng
**Given** user giữ ADMIN có 2FA **When** đăng nhập **Then** phải nhập TOTP (chấp nhận lệch ±1 bước 30s) và không thể tắt 2FA (403 `ACC_MFA_REQUIRED_FOR_ROLE`).

### AC-ACC-015 — Thu hồi phiên từ xa
**Given** user có phiên A (hiện tại) và B **When** thu hồi B từ A **Then** B không refresh được; thử thu hồi phiên của user khác trả 404.

### AC-ACC-016 — Cảnh báo và gỡ thiết bị
**Given** user đăng nhập từ thiết bị chưa biết **When** đăng nhập thành công **Then** thiết bị được ghi nhận và email cảnh báo được gửi; gỡ thiết bị thu hồi mọi phiên trên thiết bị đó.

### AC-ACC-017 — Cập nhật hồ sơ có kiểm soát đồng thời
**Given** hồ sơ version 3 **When** hai lần lưu cùng gửi `If-Match: "3"` **Then** lần đầu thành công (version 4), lần sau nhận 409 `ACC_VERSION_CONFLICT`.

### AC-ACC-018 — Đổi email cần xác thực
**Given** user đổi email từ A sang B **When** chưa xác thực B **Then** đăng nhập vẫn bằng A, email A nhận thông báo; sau khi xác thực B, email đăng nhập là B.

### AC-ACC-019 — Đăng ký tổ chức chờ duyệt
**Given** Customer đã xác thực, không giữ role nền tảng **When** nộp hồ sơ tổ chức hợp lệ **Then** tổ chức `PENDING_VERIFICATION`, người nộp là Organizer nhưng chưa tạo được sự kiện cho tới khi ACTIVE; tài khoản giữ OPERATOR nộp thì bị 403.

### AC-ACC-020 — Admin duyệt tổ chức tuân thủ SOD-03
**Given** tổ chức chờ duyệt **When** Admin không phải thành viên duyệt **Then** tổ chức ACTIVE; Admin là thành viên nhận 403 `ACC_CONFLICT_OF_INTEREST`; từ chối bắt buộc lý do ≥ 20 ký tự.

### AC-ACC-021 — Mời thành viên tạo assignment đúng scope
**Given** Organizer mời `staff@example.com` làm STAFF cho suất P kết thúc lúc E **When** người nhận chấp nhận bằng đúng email trong 7 ngày **Then** trở thành member và có STAFF @ P hết hạn lúc E + 24h; quá 7 ngày nhận 410.

### AC-ACC-022 — Không mất Organizer cuối
**Given** tổ chức chỉ còn 1 Organizer **When** gỡ, thu hồi role hoặc tự rời **Then** bị từ chối 409 `ACC_LAST_ORGANIZER`.

### AC-ACC-023 — Không cấp quyền ngoài scope
**Given** Organizer của tổ chức A **When** gán STAFF cho suất diễn thuộc tổ chức B **Then** 403 `ACC_SCOPE_VIOLATION` và không có assignment nào được tạo.

### AC-ACC-024 — Không ai tự nâng quyền
**Given** bất kỳ user nào, kể cả Super Admin **When** tạo, sửa, duyệt assignment/yêu cầu cho chính mình **Then** 403 `ACC_SELF_ESCALATION_FORBIDDEN` và DB CHECK chặn nếu tầng domain bị bỏ qua.

### AC-ACC-025 — Two-person rule cho ADMIN/SUPER_ADMIN
**Given** Super Admin A yêu cầu cấp ADMIN cho U **When** Super Admin B (≠ A, ≠ U) duyệt trong 72h **Then** U có ADMIN, audit ghi cả A và B; quá 72h yêu cầu EXPIRED; mọi thao tác làm số Super Admin ACTIVE < 2 bị 409.

### AC-ACC-026 — Khóa tài khoản không làm mất vé
**Given** user có vé ISSUED, hold ACTIVE và WebSocket mở **When** Admin khóa với lý do **Then** user LOCKED, mọi phiên bị thu hồi, socket nhận `session.revoked`, không tạo được hold mới, vé vẫn ISSUED với chủ sở hữu cũ, và audit có lý do.

### AC-ACC-027 — Giới hạn thẩm quyền khóa
**Given** Admin X **When** khóa chính mình, khóa Admin khác hoặc khóa Super Admin **Then** lần lượt nhận 403 `ACC_SELF_ACTION_FORBIDDEN`, 403 `ACC_INSUFFICIENT_AUTHORITY`, 403 `ACC_INSUFFICIENT_AUTHORITY`.

### AC-ACC-028 — Lịch sử hoạt động 180 ngày, truy cập được audit
**Given** user có hoạt động 10 và 200 ngày trước **When** user xem lịch sử **Then** chỉ thấy hoạt động 10 ngày trước; **And When** Admin xem lịch sử của user với `supportCaseId` **Then** dữ liệu PII được che và lần xem được ghi audit.

---

## Bổ sung theo đặc tả v2

### AC-ACC-029 — Đăng nhập bằng số điện thoại đã xác minh
**Given** user ACTIVE có SĐT `+84901234567` đã xác minh **When** đăng nhập với `identifier` là SĐT đó và mật khẩu đúng **Then** nhận token như đăng nhập email; **And Given** một SĐT chưa xác minh và một SĐT không tồn tại **When** đăng nhập **Then** cả hai nhận cùng 401 `ACC_INVALID_CREDENTIALS` với nội dung giống hệt.

### AC-ACC-030 — Đăng xuất khỏi tất cả thiết bị
**Given** user có 3 phiên ACTIVE trên điện thoại, laptop và máy tính bảng **When** bấm "Đăng xuất khỏi tất cả thiết bị" **Then** cả 3 phiên (kể cả phiên hiện tại) bị REVOKED, mọi WebSocket nhận `session.revoked`, và mọi refresh sau đó trả 401.

### AC-ACC-031 — Kiểm soát phiên đồng thời theo role
**Given** Admin đã có 3 phiên ACTIVE và role ADMIN cấu hình `3/DENY_NEW` **When** đăng nhập trên thiết bị thứ 4 **Then** nhận 409 `ACC_SESSION_LIMIT_REACHED`, không tạo phiên mới; **And Given** khách hàng có 10 phiên **When** đăng nhập lần 11 **Then** phiên dùng cũ nhất bị thu hồi như BR-ACC-015.

### AC-ACC-032 — Ảnh đại diện an toàn
**Given** user tải ảnh JPEG 1,5 MB có EXIF GPS **When** đặt làm ảnh đại diện **Then** ảnh được nhận và bản công khai không còn EXIF vị trí; tệp GIF hoặc tệp > 2 MB nhận 422 `ACC_AVATAR_INVALID`.

### AC-ACC-033 — Xác minh tổ chức qua engine phê duyệt
**Given** Customer nộp hồ sơ tổ chức kèm giấy phép kinh doanh **When** hồ sơ được tạo **Then** tổ chức `PENDING_VERIFICATION` và một yêu cầu `ORGANIZATION_VERIFICATION` xuất hiện trong `/admin/approvals`; **When** Admin không phải thành viên duyệt **Then** tổ chức ACTIVE và `identity.organization.verified` được phát; Admin là thành viên nhận 403 `ACC_CONFLICT_OF_INTEREST`.

### AC-ACC-034 — Tạm ngưng thành viên
**Given** Accountant A của tổ chức X **When** Organizer tạm ngưng A với lý do **Then** trong ≤ 60 giây A không còn truy cập dữ liệu tài chính của X nhưng các assignment của A vẫn được giữ; kích hoạt lại khôi phục quyền; tạm ngưng chủ sở hữu tổ chức nhận 403 `ACC_OWNER_ACTION_FORBIDDEN`.

### AC-ACC-035 — Phân quyền theo tài nguyên
**Given** Staff S được gán STAFF cho suất P chỉ ở cổng G1 **When** S soát vé tại cổng G2 của suất P **Then** bị từ chối 403; tại G1 được phép; gán cổng không thuộc địa điểm của suất P nhận 403 `ACC_SCOPE_VIOLATION`.

### AC-ACC-036 — Tìm kiếm và lọc tài khoản
**Given** Admin mở danh sách người dùng **When** lọc `role=CUSTOMER`, `hasOpenViolation=true` **Then** chỉ thấy khách có vi phạm đang mở, email/SĐT bị che; tìm theo một phần email nhận 422.

### AC-ACC-037 — Nhật ký hoạt động người dùng
**Given** khách U có thao tác giữ ghế, thanh toán và đổi mật khẩu **When** Admin xem nhật ký hoạt động của U với `supportCaseId` **Then** thấy các bản ghi từ `audit_logs` của mọi module (ai, lúc nào, tài nguyên, trước/sau đã che PII, kết quả) và lần xem này cũng được ghi audit.

### AC-ACC-038 — Đăng nhập Google
**Given** IdP giả lập trả email đã xác minh chưa có tài khoản **When** khách đăng nhập bằng Google **Then** tài khoản ACTIVE được tạo và đăng nhập ngay; **And Given** email đó đã có tài khoản mật khẩu **Then** hệ thống yêu cầu nhập mật khẩu trước khi liên kết.

### AC-ACC-039 — Đăng nhập Google an toàn khi lỗi
**Given** callback có `state` không khớp, hoặc IdP trả `email_verified=false`, hoặc IdP timeout **When** xử lý callback **Then** lần lượt nhận 400 `ACC_OAUTH_STATE_INVALID`, 403 `ACC_OAUTH_EMAIL_UNVERIFIED`, 502 `ACC_OAUTH_PROVIDER_ERROR` và không tài khoản/phiên nào được tạo.

### AC-ACC-040 — Xác minh SĐT bằng OTP
**Given** user yêu cầu OTP xác minh SĐT **When** nhập đúng mã trong 5 phút **Then** SĐT được đánh dấu đã xác minh; nhập sai 5 lần thì mã bị hủy (429), quá 5 phút nhận 410, yêu cầu gửi lại trước 60 giây nhận 429.

### AC-ACC-041 — Đăng nhập SĐT + OTP
**Given** SĐT đã xác minh **When** khách yêu cầu OTP đăng nhập và nhập đúng mã **Then** nhận token; với SĐT không tồn tại hệ thống vẫn trả 202 nhưng không gửi SMS mô phỏng.

### AC-ACC-042 — Sở thích và đồng ý dữ liệu tiếp cận
**Given** khách lưu sở thích "gần sân khấu, cạnh lối đi, 2 ghế liền nhau" và nhu cầu `WHEELCHAIR` có đồng ý **When** module đề xuất ghế truy vấn hồ sơ **Then** nhận đủ các giá trị; **When** khách rút đồng ý tiếp cận **Then** nhu cầu tiếp cận bị xóa và lần truy vấn sau không còn trả về.

### AC-ACC-043 — Tùy chọn thông báo
**Given** khách tắt email khuyến mãi **When** lưu **Then** thành công; **When** khách cố tắt thông báo hoàn tiền ở kênh trong ứng dụng **Then** nhận 422 `ACC_NOTIFICATION_CHANNEL_REQUIRED` và thông báo hoàn tiền vẫn hiện trong ứng dụng.

### AC-ACC-044 — Tự khóa và mở lại tài khoản
**Given** khách nghi bị lộ mật khẩu **When** tự khóa tài khoản sau khi nhập lại mật khẩu **Then** mọi phiên bị thu hồi và tài khoản LOCKED; **When** mở link mở lại và nhập mật khẩu **Then** tài khoản ACTIVE; tài khoản do Admin khóa không mở được bằng luồng này.

### AC-ACC-045 — Xóa tài khoản có thời gian chờ và điều kiện chặn
**Given** khách còn 2 vé cho suất chưa diễn ra **When** yêu cầu xóa **Then** nhận 409 kèm danh sách điều kiện chặn; **Given** không còn điều kiện chặn **When** yêu cầu xóa và không hủy trong 14 ngày **Then** PII được ẩn danh, trạng thái `DELETED`, `identity.user.deleted` được phát, đơn/audit vẫn còn tham chiếu ẩn danh.

### AC-ACC-046 — Lịch sử đăng nhập
**Given** khách có 3 lần đăng nhập sai và 1 lần thành công hôm nay **When** xem lịch sử đăng nhập **Then** thấy đủ 4 dòng với thời điểm, phương thức, kết quả, thiết bị, IP rút gọn; không thấy dòng cũ hơn 180 ngày.

### AC-ACC-047 — Cảnh báo đăng nhập bất thường
**Given** khách thường đăng nhập tại Việt Nam **When** có đăng nhập đúng mật khẩu từ thiết bị mới ở quốc gia khác sau 3 lần sai **Then** hệ thống yêu cầu OTP email trước khi cấp phiên, gửi cảnh báo và phát `identity.session.suspicious_login_detected`; **When** khách bấm "Không phải tôi" **Then** phiên đó bị thu hồi.

### AC-ACC-048 — Chuyển quyền quản lý tổ chức
**Given** chủ sở hữu O và Organizer N đã bật 2FA **When** O khởi tạo chuyển quyền (xác nhận OTP) và N chấp nhận trong 72 giờ **Then** N là chủ sở hữu, O vẫn là Organizer; chọn người nhận không phải Organizer nhận 422; quá 72 giờ yêu cầu hết hạn.

### AC-ACC-049 — Thay đổi role-permission cần Super Admin thứ hai
**Given** Super Admin A gửi yêu cầu thêm permission cho role ANALYST **When** A tự duyệt **Then** nhận 403 `ACC_APPROVAL_SELF_DECISION`; **When** Super Admin B duyệt **Then** ánh xạ được áp dụng và cache quyền toàn hệ thống bị làm mới.

### AC-ACC-050 — Lịch sử thay đổi quyền
**Given** Staff S được gán, thu hồi rồi gán lại cho suất P **When** Organizer xem lịch sử phân quyền của tổ chức **Then** thấy đủ 3 thay đổi theo thứ tự thời gian kèm người thực hiện và lý do; không bản ghi nào sửa/xóa được.

### AC-ACC-051 — Xử lý tài khoản vi phạm
**Given** MOD-16 gắn cờ bot cho user U hai lần trong một đợt mở bán **When** Admin mở hàng chờ vi phạm **Then** thấy một hồ sơ với 2 tín hiệu; Admin khác người báo cáo chọn `LOCK` thì U bị khóa theo luồng khóa tài khoản, vé đã mua của U giữ nguyên.

### AC-ACC-052 — Một yêu cầu phê duyệt cho mỗi đối tượng
**Given** đợt hoàn tiền R đang `PENDING_APPROVAL` **When** module thanh toán gửi yêu cầu phê duyệt lần nữa cùng `Idempotency-Key` **Then** nhận lại đúng yêu cầu cũ; gửi với key khác nhận 409 `ACC_APPROVAL_ALREADY_PENDING`; khi được duyệt, `identity.approval.approved` được phát đúng một lần và module thanh toán đổi trạng thái R.

### AC-ACC-053 — Người yêu cầu không tự duyệt
**Given** Organizer O gửi duyệt thay đổi chính sách giá **When** O mở hộp phê duyệt **Then** nút duyệt bị vô hiệu và gọi API trực tiếp nhận 403 `ACC_APPROVAL_SELF_DECISION`.

### AC-ACC-054 — Phê duyệt hai cấp bởi hai người khác nhau
**Given** đợt hoàn tiền hàng loạt yêu cầu 2 cấp (Organizer → Accountant) **When** Organizer duyệt cấp 1 **Then** yêu cầu chuyển sang chờ cấp 2 trong `/finance/approvals`; người đã duyệt cấp 1 không duyệt được cấp 2 (403 `ACC_APPROVAL_DUPLICATE_APPROVER`); hai Accountant cùng bấm duyệt thì chỉ một người thành công.

### AC-ACC-055 — Lý do từ chối và lịch sử phê duyệt
**Given** yêu cầu đang chờ **When** người duyệt từ chối mà không nhập lý do (hoặc < 10 ký tự) **Then** nhận 422; từ chối có lý do thì người yêu cầu thấy lý do trong tab "Yêu cầu của tôi" và lịch sử bước không thể sửa.

### AC-ACC-056 — Hết hạn phê duyệt
**Given** yêu cầu có hạn 72 giờ **When** quá hạn mà chưa ai quyết định **Then** yêu cầu `EXPIRED`, `identity.approval.expired` được phát (giao lại khi relay phục hồi) và mọi quyết định sau đó nhận 410 `ACC_APPROVAL_EXPIRED`.

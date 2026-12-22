# Business Rules — MOD-01 ACC

> Phân loại theo [business-invariants.md §1](../../03-business-analysis/business-invariants.md): **Business Rule** (BR), **Invariant ref** (tham chiếu INV), **Technical Constraint** (TC-k), **Configurable Policy** (CP).
> Giá trị mặc định của policy là **đề xuất**, cần chốt trong ADR/cấu hình trước khi triển khai.

## 1. Bảng tóm tắt

| BR | Tên ngắn | Loại | Enforcement Layer | Feature | Test Cases |
|---|---|---|---|---|---|
| BR-ACC-001 | Email duy nhất (chuẩn hóa) | Business Rule | DB unique + Domain | FEAT-ACC-001, FEAT-ACC-011 | TC-ACC-001, TC-ACC-004, TC-ACC-005 |
| BR-ACC-002 | Chính sách mật khẩu | Configurable Policy | Backend + Frontend | FEAT-ACC-001, FEAT-ACC-006 | TC-ACC-002, TC-ACC-003 |
| BR-ACC-003 | Băm mật khẩu Argon2id, không bao giờ trả về | Technical Constraint | Domain | FEAT-ACC-001, FEAT-ACC-006 | TC-ACC-006 |
| BR-ACC-004 | Tài khoản chưa xác thực email bị giới hạn | Business Rule | Guard (Permission) | FEAT-ACC-002, FEAT-ACC-004 | TC-ACC-011, TC-ACC-015 |
| BR-ACC-005 | Token xác thực email 24h, 1 lần, tối đa 5 lần cấp trong 24h gồm lần đầu | Configurable Policy | Domain | FEAT-ACC-004 | TC-ACC-016, TC-ACC-018 |
| BR-ACC-006 | Khóa tạm khi đăng nhập sai | Configurable Policy | Domain | FEAT-ACC-002 | TC-ACC-009 |
| BR-ACC-007 | Chống dò tài khoản (anti-enumeration) | Technical Constraint | API | FEAT-ACC-001, FEAT-ACC-002, FEAT-ACC-005 | TC-ACC-004, TC-ACC-008, TC-ACC-019 |
| BR-ACC-008 | Thời hạn access/refresh token & phiên | Configurable Policy | Auth service | FEAT-ACC-002, FEAT-ACC-007 | TC-ACC-007, TC-ACC-026 |
| BR-ACC-009 | Xoay vòng refresh token + phát hiện tái sử dụng | Business Rule | Domain + DB lock | FEAT-ACC-007 | TC-ACC-023, TC-ACC-024, TC-ACC-025, TC-ACC-060 |
| BR-ACC-010 | Token đặt lại mật khẩu 30 phút; đặt lại thu hồi mọi phiên | Business Rule | Domain | FEAT-ACC-005, FEAT-ACC-006 | TC-ACC-020, TC-ACC-021 |
| BR-ACC-011 | Đăng xuất không thu hồi được access token đã cấp | Technical Constraint | Auth service | FEAT-ACC-003 | TC-ACC-013, TC-ACC-014 |
| BR-ACC-012 | Kiểm tra trạng thái user/phiên và cache quyền | Technical Constraint | Guard + Cache | FEAT-ACC-002, FEAT-ACC-007, FEAT-ACC-014 | TC-ACC-014, TC-ACC-027, TC-ACC-054 |
| BR-ACC-013 | 2FA bắt buộc với role nền tảng & Accountant | Business Rule | Guard | FEAT-ACC-008 | TC-ACC-030 |
| BR-ACC-014 | Tham số TOTP & recovery code | Technical Constraint | Domain | FEAT-ACC-008 | TC-ACC-028, TC-ACC-029, TC-ACC-031 |
| BR-ACC-015 | Tối đa 10 phiên ACTIVE/người dùng | Configurable Policy | Domain | FEAT-ACC-002, FEAT-ACC-009 | TC-ACC-012 |
| BR-ACC-016 | Cảnh báo đăng nhập từ thiết bị mới | Business Rule | Domain + Notification | FEAT-ACC-010 | TC-ACC-034 |
| BR-ACC-017 | Đổi email phải xác thực email mới | Business Rule | Domain | FEAT-ACC-011 | TC-ACC-037 |
| BR-ACC-018 | Tổ chức mới chờ Admin duyệt | Business Rule | Domain | FEAT-ACC-012 | TC-ACC-038 |
| BR-ACC-019 | Tài khoản role nền tảng không tạo/gia nhập tổ chức | Business Rule | Domain | FEAT-ACC-012, FEAT-ACC-013 | TC-ACC-040 |
| BR-ACC-020 | Tổ chức luôn có ≥ 1 Organizer ACTIVE | Business Rule | Domain (khóa dòng org) | FEAT-ACC-013, FEAT-ACC-014 | TC-ACC-044 |
| BR-ACC-021 | Lời mời 7 ngày, đúng email | Configurable Policy | Domain | FEAT-ACC-013 | TC-ACC-042, TC-ACC-043, TC-ACC-045 |
| BR-ACC-022 | Cấm tự nâng quyền | Business Rule (SoD, không ngoại lệ) | Domain + Guard | FEAT-ACC-014 | TC-ACC-047 |
| BR-ACC-023 | Chỉ cấp quyền trong scope và ≤ quyền của mình | Business Rule | Domain | FEAT-ACC-014 | TC-ACC-046 |
| BR-ACC-024 | Two-person rule cho ADMIN/SUPER_ADMIN (SOD-04) | Business Rule | Domain workflow | FEAT-ACC-014 | TC-ACC-048 |
| BR-ACC-025 | Tối thiểu 2 Super Admin ACTIVE | Configurable Policy | Domain (khóa) | FEAT-ACC-014, FEAT-ACC-015 | TC-ACC-049 |
| BR-ACC-026 | Assignment STAFF hết hạn sau suất diễn + 24h | Configurable Policy | Domain + Job | FEAT-ACC-014 | TC-ACC-042, TC-ACC-057 |
| BR-ACC-027 | Quy tắc khóa tài khoản | Business Rule (+ INV-007) | Domain | FEAT-ACC-015 | TC-ACC-010, TC-ACC-050, TC-ACC-051 |
| BR-ACC-028 | Audit hành động nhạy cảm, append-only | Invariant ref (INV-013) | DB role + Domain | Mọi feature | TC-ACC-052, TC-ACC-062 |
| BR-ACC-029 | Giới hạn tốc độ endpoint xác thực | Technical Constraint | API gateway / middleware | FEAT-ACC-001, FEAT-ACC-002, FEAT-ACC-005 | TC-ACC-056, TC-ACC-061 |
| BR-ACC-030 | Che PII với role nền tảng; không lộ secret | Business Rule | API serializer | FEAT-ACC-011, FEAT-ACC-015, FEAT-ACC-016 | TC-ACC-058 |
| BR-ACC-031 | Break-glass có thời hạn | Business Rule | Domain + Job | FEAT-ACC-014 | TC-ACC-059 |
| BR-ACC-032 | Hiển thị lịch sử hoạt động 180 ngày | Configurable Policy | Query | FEAT-ACC-016 | TC-ACC-052 |
| BR-ACC-033 | Hệ quả khi tổ chức bị đình chỉ | Business Rule | Domain + Event | FEAT-ACC-012 | TC-ACC-041 |
| BR-ACC-034 | Đăng nhập bằng SĐT chỉ với SĐT đã xác minh, duy nhất | Business Rule | DB partial unique + Domain | FEAT-ACC-002, FEAT-ACC-018 | TC-ACC-064, TC-ACC-065, TC-ACC-082 |
| BR-ACC-035 | Tham số OTP (6 số, 5 phút, 5 lần thử, gửi lại 60s, hạn mức) | Configurable Policy | Domain + middleware | FEAT-ACC-018 | TC-ACC-079, TC-ACC-080, TC-ACC-081 |
| BR-ACC-036 | Đăng nhập Google (OIDC + PKCE, email đã xác minh, liên kết có xác nhận) | Business Rule | Auth service | FEAT-ACC-017 | TC-ACC-076, TC-ACC-077, TC-ACC-078 |
| BR-ACC-037 | Đăng xuất mọi thiết bị thu hồi cả phiên hiện tại | Business Rule | Domain | FEAT-ACC-003 | TC-ACC-066 |
| BR-ACC-038 | Ràng buộc ảnh đại diện | Technical Constraint | Backend + storage | FEAT-ACC-011 | TC-ACC-069 |
| BR-ACC-039 | Dữ liệu cá nhân hóa/tiếp cận cần đồng ý, chỉ chia sẻ qua service interface | Business Rule | Domain + Query service | FEAT-ACC-019 | TC-ACC-083 |
| BR-ACC-040 | Thông báo bắt buộc luôn có ít nhất một kênh | Business Rule | Domain | FEAT-ACC-020 | TC-ACC-084 |
| BR-ACC-041 | Tự khóa tài khoản | Business Rule | Domain | FEAT-ACC-021 | TC-ACC-085 |
| BR-ACC-042 | Xóa tài khoản: thời gian chờ, điều kiện chặn, ẩn danh hóa | Business Rule (+ INV-007, INV-013) | Domain + Job | FEAT-ACC-021 | TC-ACC-086, TC-ACC-087 |
| BR-ACC-043 | Ghi và hiển thị lịch sử đăng nhập | Configurable Policy | Domain + Query | FEAT-ACC-022 | TC-ACC-088 |
| BR-ACC-044 | Chấm rủi ro đăng nhập bằng luật | Configurable Policy | Domain | FEAT-ACC-023 | TC-ACC-089, TC-ACC-090 |
| BR-ACC-045 | Giới hạn phiên đồng thời theo role | Configurable Policy | Domain (trong transaction tạo session) | FEAT-ACC-009, FEAT-ACC-025 | TC-ACC-067, TC-ACC-068 |
| BR-ACC-046 | Chuyển quyền sở hữu tổ chức | Business Rule | Domain (khóa dòng org) | FEAT-ACC-024 | TC-ACC-091, TC-ACC-092 |
| BR-ACC-047 | Thành viên tạm ngưng không có quyền trong tổ chức | Business Rule | Domain + Permission resolver | FEAT-ACC-013 | TC-ACC-072 |
| BR-ACC-048 | Ràng buộc tài nguyên thu hẹp trong scope | Business Rule | Permission guard + ScopeResolver | FEAT-ACC-014 | TC-ACC-073 |
| BR-ACC-049 | Thay đổi ánh xạ role → permission qua phê duyệt | Business Rule (SoD) | Domain workflow | FEAT-ACC-025 | TC-ACC-093 |
| BR-ACC-050 | Lịch sử quyền bất biến | Business Rule | Domain + DB | FEAT-ACC-026 | TC-ACC-094 |
| BR-ACC-051 | Quy tắc xử lý tài khoản vi phạm | Business Rule | Domain + Consumer | FEAT-ACC-027 | TC-ACC-095, TC-ACC-096 |
| BR-ACC-052 | Đăng ký đối tượng phê duyệt và một request PENDING/đối tượng | Business Rule | Domain + DB partial unique | FEAT-ACC-028 | TC-ACC-097, TC-ACC-102 |
| BR-ACC-053 | SoD trong phê duyệt | Business Rule (SoD, không ngoại lệ) | Domain + DB CHECK/UNIQUE | FEAT-ACC-028, FEAT-ACC-029 | TC-ACC-099, TC-ACC-100 |
| BR-ACC-054 | Hai cấp cho nghiệp vụ rủi ro cao | Configurable Policy | Policy engine | FEAT-ACC-028 | TC-ACC-100, TC-ACC-105 |
| BR-ACC-055 | Hạn, hủy, lý do từ chối và lịch sử phê duyệt | Business Rule | Domain + Job | FEAT-ACC-028, FEAT-ACC-029 | TC-ACC-098, TC-ACC-101, TC-ACC-103 |
| BR-ACC-056 | ACC không đổi trạng thái đối tượng của module khác | Technical Constraint | Kiến trúc (outbox + consumer idempotent) | FEAT-ACC-028 | TC-ACC-102, TC-ACC-104 |
| BR-ACC-057 | Nhật ký hoạt động người dùng là bộ lọc trên `audit_logs` | Business Rule (+ INV-013) | Query (MOD-20 sở hữu tra cứu/xuất) | FEAT-ACC-016 | TC-ACC-075 |
| BR-ACC-058 | Tìm kiếm và lọc tài khoản | Business Rule | Query + serializer | FEAT-ACC-015 | TC-ACC-074 |

## 2. Chi tiết

### BR-ACC-001 — Email duy nhất
| Mục | Nội dung |
|---|---|
| Description | Email lưu dạng chuẩn hóa (trim, lowercase toàn bộ); `users.email_normalized` UNIQUE |
| Reason | Một người – một danh tính; giới hạn 6 vé/đơn và 1 hold/suất (CP của EVT) mới có ý nghĩa |
| Trigger | Đăng ký, đổi email |
| Conditions | Bất kể trạng thái tài khoản (kể cả LOCKED) |
| Expected Result | Trùng → không tạo bản ghi; phản hồi theo BR-ACC-007 |
| Exception | Không có |
| Enforcement | DB unique index + kiểm tra domain |

### BR-ACC-002 — Chính sách mật khẩu
| Mục | Nội dung |
|---|---|
| Description | Độ dài 10..128 (`auth.password_min_length`=10); không chứa phần local của email; không nằm trong danh sách mật khẩu phổ biến (top 10.000, file tĩnh); không bắt buộc ký tự đặc biệt (theo NIST SP 800-63B) |
| Reason | Cân bằng bảo mật và trải nghiệm khi khách cần đăng ký nhanh trước giờ mở bán |
| Trigger | Đăng ký, đặt lại, đổi mật khẩu |
| Expected Result | Vi phạm → 422 `ACC_WEAK_PASSWORD` kèm danh sách lý do |
| Exception | Không áp khi đăng nhập |
| Enforcement | FE (Zod) + BE (bắt buộc) |

### BR-ACC-003 — Băm mật khẩu
| Mục | Nội dung |
|---|---|
| Description | Argon2id (m=19 MiB, t=2, p=1 — tham số OWASP tối thiểu, cần đo lại trên máy benchmark); hash/secret/token không bao giờ xuất hiện trong response, log, domain event |
| Reason | Role-overview §5: Admin không đọc được mật khẩu/secret |
| Enforcement | Domain + serializer whitelist + log redaction |

### BR-ACC-004 — Giới hạn tài khoản chưa xác thực
| Mục | Nội dung |
|---|---|
| Description | User `PENDING_VERIFICATION` đăng nhập được nhưng **không có role CUSTOMER**: chỉ dùng PERM-ACC-003..008; mọi API cần `CUSTOMER` (giữ ghế, xếp hàng, đặt vé) trả 403 `ACC_EMAIL_NOT_VERIFIED` |
| Reason | Role-overview §2.1: CUSTOMER gán ngầm cho tài khoản đã xác thực email; giảm bot khi mở bán |
| Trigger | Mọi request cần permission của CUSTOMER |
| Exception | Không |
| Enforcement | Guard tính effective permissions |

### BR-ACC-005 — Token xác thực email
| Mục | Nội dung |
|---|---|
| Description | `auth.email_verify_ttl_hours`=24; token 32 byte ngẫu nhiên, lưu SHA-256; dùng 1 lần; giới hạn `auth.email_verify_resend_per_day`=5 lần cấp EMAIL_VERIFY trên mỗi user trong cửa sổ trượt 24 giờ, gồm lần đăng ký. Đếm cả token cũ đã dùng hoặc thay thế có `created_at > now() − 24h`. Token mới vô hiệu token cũ |
| Expected Result | Token đã dùng, bị thay hoặc lạ → 400 `ACC_TOKEN_INVALID`. Token còn mở đã hết hạn → 410 `ACC_TOKEN_EXPIRED`. Gửi lại với đầu vào hợp lệ → 202 kể cả vượt quota, email lạ hoặc tài khoản không chờ xác minh. Ba trường hợp sau không cấp token hoặc gửi thư |
| Enforcement | Domain |

### BR-ACC-006 — Khóa tạm khi đăng nhập sai
| Mục | Nội dung |
|---|---|
| Description | `auth.max_failed_logins`=5 trong `auth.failed_login_window_minutes`=15 → `locked_until = now + auth.temp_lock_minutes (15)`; đăng nhập thành công reset bộ đếm. Nhập lại mật khẩu khi đã có phiên (đổi mật khẩu, đổi email, đóng/mở lại tài khoản) và liên kết Google dùng chung bộ đếm, để access token bị lộ không dò được mật khẩu |
| Reason | Chống brute-force; khác khóa thủ công (status LOCKED, BR-ACC-027) |
| Expected Result | 423 `ACC_TEMPORARILY_LOCKED` + `retryAfter` |
| Exception | Đặt lại mật khẩu thành công xóa `locked_until` |
| Enforcement | Domain (UPDATE có điều kiện trên `users`) |

### BR-ACC-007 — Anti-enumeration
| Mục | Nội dung |
|---|---|
| Description | Đăng ký, quên mật khẩu, gửi lại email luôn trả 202 cùng nội dung; đăng nhập sai email hoặc sai mật khẩu cùng mã `ACC_INVALID_CREDENTIALS`; thời gian phản hồi được cân bằng bằng hash giả |
| Reason | Không để bên thứ ba dò danh sách email khách hàng |
| Enforcement | API layer |

### BR-ACC-008 — Thời hạn token
| Mục | Nội dung |
|---|---|
| Description | `auth.access_token_ttl_seconds`=900; `auth.refresh_token_ttl_days`=14 (trượt theo mỗi lần xoay); `auth.session_absolute_ttl_days`=30 (không gia hạn); JWT ký ES256, `kid` xoay khóa |
| Reason | Access ngắn giảm thiệt hại khi lộ; refresh đủ dài cho trải nghiệm mua vé |
| Enforcement | Auth service — xem [ADR-011](../../18-decisions/ADR-011-jwt-refresh-rotation.md) |

### BR-ACC-009 — Xoay vòng refresh token
| Mục | Nội dung |
|---|---|
| Description | Mỗi lần refresh: token cũ → ROTATED, token mới cùng `family_id`. Dùng lại token ROTATED sau `auth.refresh_reuse_grace_seconds`=10 → coi là bị đánh cắp: revoke cả family + session, audit `auth.refresh.reuse_detected` |
| Trigger | API-ACC-006 |
| Exception | Trong grace 10 giây và cùng session → 409 `ACC_REFRESH_CONFLICT`, không thu hồi (2 tab cùng refresh) |
| Enforcement | Domain + `SELECT … FOR UPDATE` trên dòng `refresh_tokens` |

### BR-ACC-010 — Đặt lại mật khẩu
| Mục | Nội dung |
|---|---|
| Description | Token `PASSWORD_RESET` `auth.password_reset_ttl_minutes`=30, 1 lần; token mới vô hiệu token cũ; đặt lại thành công → revoke **mọi** session, xóa `locked_until`, `must_reset_password=false`, email thông báo |
| Exception | User LOCKED không nhận link đặt lại |
| Enforcement | Domain (1 transaction) |

### BR-ACC-011 — Giới hạn của đăng xuất
| Mục | Nội dung |
|---|---|
| Description | JWT stateless: đăng xuất chỉ thu hồi refresh token; access token đã cấp còn hiệu lực ≤ 900s với API thông thường |
| Reason | Tránh tra DB mỗi request ở mục tiêu tải cao |
| Mitigation | BR-ACC-012 cho API nhạy cảm |

### BR-ACC-012 — Kiểm tra trạng thái & cache quyền
| Mục | Nội dung |
|---|---|
| Description | (a) API nhạy cảm (tạo hold/đơn/thanh toán, mọi API `/admin`, `/ops`, `/finance`, gán role) kiểm tra `session_id` trong JWT còn ACTIVE và user không LOCKED (cache ≤ `auth.session_check_cache_seconds`=30). (b) Effective permissions cache theo user ≤ 60 giây, bị xóa khi có `identity.role.assigned/revoked`, `identity.user.locked` |
| Reason | Khóa tài khoản phải có hiệu lực gần tức thời với thao tác giữ ghế/tiền |
| Enforcement | Guard + cache (in-process; Redis nếu ADR-008 chấp thuận) |

### BR-ACC-013 — 2FA bắt buộc
| Mục | Nội dung |
|---|---|
| Description | User giữ OPERATOR, ADMIN, SUPER_ADMIN, hoặc ACCOUNTANT (bất kỳ scope) phải có TOTP đã xác nhận; chưa có → chỉ nhận token giới hạn để enroll; không được tắt khi còn giữ role |
| Reason | Các role này duyệt tiền, thực thi phục hồi, cấp quyền |
| Exception | Không có (spec v2 xếp toàn bộ ACC vào Phase 1 nên 2FA bắt buộc có từ Phase 1; rủi ro cũ "MVP chưa có 2FA" trong [risk-management](../../17-planning/risk-management.md) không còn áp dụng) |
| Enforcement | Guard |

### BR-ACC-014 — Tham số TOTP
| Mục | Nội dung |
|---|---|
| Description | RFC 6238, SHA-1, 6 chữ số, bước 30s, chấp nhận ±1 bước; chống replay: lưu `last_used_step`; 10 recovery code 10 ký tự, hash Argon2id, dùng 1 lần; secret mã hóa AES-256-GCM |
| Enforcement | Domain |

### BR-ACC-015 — Số phiên tối đa
| Mục | Nội dung |
|---|---|
| Description | `auth.max_active_sessions`=10/user; tạo phiên thứ 11 → revoke phiên có `last_used_at` cũ nhất (reason `SESSION_LIMIT`) |
| Ghi chú spec v2 | Giá trị 10 và hành động `REVOKE_OLDEST` trở thành **mặc định cho CUSTOMER**; giới hạn theo role và hành động `DENY_NEW` tại BR-ACC-045 |
| Enforcement | Domain (trong transaction tạo session) |

### BR-ACC-016 — Thiết bị mới
| Mục | Nội dung |
|---|---|
| Description | Đăng nhập không kèm cookie `vt_device` hợp lệ → tạo `devices` mới, gửi email "Đăng nhập từ thiết bị mới" kèm link thu hồi phiên |
| Exception | Không gửi khi đây là lần đăng nhập đầu tiên sau đăng ký |

### BR-ACC-017 — Đổi email
| Mục | Nội dung |
|---|---|
| Description | Cần nhập lại mật khẩu; lưu `pending_email`; email cũ vẫn dùng đăng nhập cho tới khi email mới được xác thực; email cũ nhận thông báo; email mới phải không trùng (BR-ACC-001) tại thời điểm xác thực |
| Reason | Email là nơi nhận vé và đề nghị phục hồi (MOD-12) |

### BR-ACC-018 — Duyệt tổ chức
| Mục | Nội dung |
|---|---|
| Description | Tổ chức mới `PENDING_VERIFICATION`; người tạo được gán ORGANIZER scope tổ chức ngay nhưng **chỉ khi tổ chức ACTIVE** mới tạo venue/sự kiện (BR-EVT-001); `taxCode` không trùng với tổ chức ACTIVE/SUSPENDED khác; tối đa 3 tổ chức chờ duyệt/người |
| Exception | Từ chối (lý do bắt buộc) → REJECTED, sửa và nộp lại |

### BR-ACC-019 — Tách tài khoản nền tảng
| Mục | Nội dung |
|---|---|
| Description | Tài khoản đang giữ OPERATOR, ADMIN, SUPER_ADMIN hoặc ACCOUNTANT/ANALYST scope PLATFORM không được tạo tổ chức hay chấp nhận lời mời tổ chức |
| Reason | Xung đột lợi ích (SOD-03); nhân sự nền tảng dùng tài khoản riêng khi mua vé cá nhân |
| Expected Result | 403 `ACC_PLATFORM_ACCOUNT_NOT_ALLOWED` khi tạo tổ chức và khi chấp nhận lời mời. Gửi lời mời tới tài khoản nền tảng không bị chặn (phản hồi như mọi lời mời) để người mời không dò được email nào là nhân sự nền tảng |

### BR-ACC-020 — Organizer cuối cùng
| Mục | Nội dung |
|---|---|
| Description | Không gỡ thành viên, thu hồi role ORGANIZER, hay khóa tài khoản (nếu Admin khóa thì cảnh báo) khiến tổ chức ACTIVE còn 0 Organizer ACTIVE |
| Expected Result | 409 `ACC_LAST_ORGANIZER`; với khóa tài khoản: vẫn khóa được (an toàn ưu tiên) nhưng tổ chức gắn cờ `needs_owner=true` và Admin nhận cảnh báo |
| Enforcement | Domain, `SELECT … FOR UPDATE` dòng `organizations` khi đổi thành viên |

### BR-ACC-021 — Lời mời
| Mục | Nội dung |
|---|---|
| Description | `org.invitation_ttl_days`=7; chỉ chấp nhận bằng tài khoản ACTIVE có `email_normalized` = email lời mời; 1 lời mời PENDING cho mỗi (tổ chức, email) |
| Expected Result | Hết hạn → 410 `ACC_INVITATION_EXPIRED`; sai email → 403 `ACC_INVITATION_EMAIL_MISMATCH` |

### BR-ACC-022 — Cấm tự nâng quyền
| Mục | Nội dung |
|---|---|
| Description | Không ai (kể cả SUPER_ADMIN) được tạo/sửa/thu hồi/phê duyệt role assignment hoặc yêu cầu mà `targetUserId = actor` hoặc `requestedBy = actor` (với phê duyệt) |
| Reason | Role-overview §5 |
| Exception | **Không có** — break-glass cũng không cấp role mới |
| Enforcement | Domain service + DB CHECK `approved_by <> requested_by AND approved_by <> target_user_id` |

### BR-ACC-023 — Phạm vi cấp quyền
| Mục | Nội dung |
|---|---|
| Description | Organizer chỉ cấp {ORGANIZER, VENUE_MANAGER, STAFF, ACCOUNTANT, ANALYST} với scope = tổ chức của mình hoặc venue/event/performance thuộc tổ chức; STAFF chỉ scope EVENT/PERFORMANCE; VENUE_MANAGER scope ORGANIZATION hoặc VENUE; Super Admin cấp role nền tảng |
| Expected Result | 403 `ACC_SCOPE_VIOLATION` |

### BR-ACC-024 — Two-person rule (SOD-04)
| Mục | Nội dung |
|---|---|
| Description | Gán/thu hồi ADMIN hoặc SUPER_ADMIN tạo `role_assignment_requests` PENDING_APPROVAL; Super Admin khác (≠ người yêu cầu, ≠ người nhận) duyệt; `role.request_ttl_hours`=72 → EXPIRED |
| Ghi chú spec v2 | Quyết định đi qua engine phê duyệt (loại `ROLE_ASSIGNMENT`, 1 cấp, người duyệt cần PERM-ACC-024 + `stepUpToken`); `role_assignment_requests` là đối tượng mang trạng thái `PENDING_APPROVAL` (BR-ACC-052, BR-ACC-053) |
| Exception | Khởi tạo hệ thống: 2 Super Admin đầu tiên được tạo bằng seed script ngoài ứng dụng (MOD-14), có audit — quyết định mở |

### BR-ACC-025 — Tối thiểu Super Admin
| Mục | Nội dung |
|---|---|
| Description | `platform.min_super_admins`=2: thao tác thu hồi SUPER_ADMIN hoặc khóa tài khoản SUPER_ADMIN bị chặn nếu số SUPER_ADMIN ACTIVE còn lại < 2 |
| Reason | Two-person rule cần ít nhất 2 người |
| Expected Result | 409 `ACC_MIN_SUPER_ADMIN` |

### BR-ACC-026 — Hạn assignment STAFF
| Mục | Nội dung |
|---|---|
| Description | `staff.assignment_grace_hours`=24: `expires_at` = `performances.end_at` (scope PERFORMANCE) hoặc max end_at của event (scope EVENT) + 24h; cập nhật khi nhận `catalog.event.postponed`; job đánh dấu EXPIRED mỗi 5 phút |
| Reason | Role-overview §3 quyền có thời hạn |

### BR-ACC-027 — Khóa tài khoản
| Mục | Nội dung |
|---|---|
| Description | Lý do bắt buộc; khóa → status LOCKED, revoke mọi session/refresh, ngắt WebSocket; không tự khóa; ADMIN không khóa ADMIN/SUPER_ADMIN; **không** hủy đơn PAID, không thu hồi/đổi chủ vé (INV-007); hold ACTIVE hết hạn tự nhiên theo TTL; đơn PENDING_PAYMENT có payment đang xử lý vẫn được PAY xử lý |
| Reason | Khóa là biện pháp truy cập, không phải biện pháp tài chính; hoàn tiền/thu hồi vé do gian lận đi qua PAY/TKT với quy trình riêng |
| Expected Result | 403 `ACC_SELF_ACTION_FORBIDDEN`, 403 `ACC_INSUFFICIENT_AUTHORITY` khi vi phạm |

### BR-ACC-028 — Audit (Invariant ref INV-013)
| Mục | Nội dung |
|---|---|
| Ghi chú spec v2 | Từng lần thử đăng nhập ghi vào `login_history` (BR-ACC-043); `audit_logs` chỉ ghi đăng nhập có tác động bảo mật (khóa tạm, reuse, rủi ro `HIGH`). Bổ sung audit cho: OTP thất bại, liên kết Google, tự khóa/xóa tài khoản, chuyển quyền tổ chức, tạm ngưng thành viên, thay đổi role-permission, xử lý vi phạm, mọi quyết định phê duyệt |
| Description | Ghi `audit_logs` cho: đăng nhập (thành công/thất bại), đăng xuất, đổi/đặt lại mật khẩu, 2FA, thu hồi phiên/thiết bị, mọi thay đổi tổ chức/thành viên/role, khóa/mở khóa, truy cập dữ liệu user khác, break-glass. Bảng append-only, DB role ứng dụng chỉ INSERT/SELECT |
| Exception | Không |

### BR-ACC-029 — Rate limit
| Mục | Nội dung |
|---|---|
| Description | Đăng nhập 10 req/phút/IP và 5 req/phút/email; đăng ký 5 req/giờ/IP; quên mật khẩu 3 req/giờ/email; refresh 30 req/phút/session. Vượt → 429 `ACC_RATE_LIMITED` + `Retry-After` (riêng quên mật khẩu trả 202). Gửi lại thư xác minh (API-ACC-003) dùng quota theo tài khoản của BR-ACC-005, luôn trả 202, không dùng 429 cho quota này |
| Reason | Bảo vệ hệ thống khi 200.000 người truy cập lúc mở bán (mục tiêu nghiên cứu, chưa kiểm chứng) |
| Enforcement | Middleware (bộ đếm in-memory/PostgreSQL; Redis nếu PoC-01 chấp thuận) |

### BR-ACC-030 — Che PII
| Mục | Nội dung |
|---|---|
| Description | Role nền tảng (OPERATOR, ADMIN, SUPER_ADMIN) và ANALYST thấy email/SĐT che (`n***@g***.com`, `09******12`); mở đầy đủ chỉ với `supportCaseId` và được audit; không role nào đọc hash, secret TOTP, token |
| Reason | Role-overview §3 Least Privilege |

### BR-ACC-031 — Break-glass
| Mục | Nội dung |
|---|---|
| Description | Super Admin kích hoạt với lý do; thời hạn ≤ `security.break_glass_max_minutes`=60; tự hết hạn; gửi cảnh báo tới mọi SA khác; mọi request trong phiên gắn cờ `breakGlass=true` trong audit; không vượt invariant |

### BR-ACC-032 — Thời gian hiển thị lịch sử hoạt động
| Mục | Nội dung |
|---|---|
| Description | `activity.visible_days`=180 cho user; lưu trữ audit dài hơn theo [data-lifecycle](../../09-database/data-lifecycle.md) |

### BR-ACC-033 — Tổ chức bị đình chỉ
| Mục | Nội dung |
|---|---|
| Description | SUSPENDED: assignment của tổ chức vẫn tồn tại nhưng permission scope tổ chức bị vô hiệu (trừ đọc báo cáo của ACCOUNTANT); EVT chặn tạo/nộp duyệt/công khai sự kiện; **không** tự động hủy sự kiện đang bán — Operator/Admin quyết định tạm dừng bán (PERM-EVT-019) |
| Trigger | Outbox `identity.organization.suspended` |
| Reason | Hủy tự động sẽ gây hoàn tiền hàng loạt ngoài ý muốn |

## 3. Quy tắc bổ sung theo đặc tả v2

### BR-ACC-034 — Đăng nhập bằng số điện thoại
| Mục | Nội dung |
|---|---|
| Description | SĐT lưu chuẩn E.164 (`phone_normalized`); chỉ SĐT có `phone_verified_at` mới dùng làm định danh đăng nhập (mật khẩu hoặc OTP); partial UNIQUE `phone_normalized WHERE phone_verified_at IS NOT NULL` |
| Reason | SĐT tái cấp (SIM recycle) và nhập nhầm khiến SĐT chưa xác minh không đủ tin cậy để định danh |
| Trigger | API-ACC-004 với `identifier` là SĐT; API-ACC-044 mục đích `LOGIN`; xác minh SĐT |
| Conditions | Tài khoản không `LOCKED`/`DELETED` |
| Expected Result | SĐT chưa xác minh/không tồn tại → cùng phản hồi `ACC_INVALID_CREDENTIALS` (hoặc 202 với OTP) như BR-ACC-007; SĐT đã xác minh ở tài khoản khác → xác minh mới thắng, tài khoản cũ mất cờ và nhận email (EC-ACC-030) |
| Exception | Không |
| Enforcement | DB partial unique + Domain |

### BR-ACC-035 — Tham số OTP
| Mục | Nội dung |
|---|---|
| Description | 6 chữ số ngẫu nhiên an toàn; lưu băm (HMAC-SHA-256 với khóa bí mật); `auth.otp_ttl_seconds`=300; `auth.otp_max_attempts`=5/challenge; gửi lại sau `auth.otp_resend_seconds`=60; tối đa `auth.otp_max_per_destination_per_hour`=5 và 10 OTP/giờ/IP; mỗi challenge dùng 1 lần, challenge mới vô hiệu challenge cũ cùng (đích, mục đích); SMS là **kênh mô phỏng** (không gửi thật) |
| Reason | Cân bằng chống dò mã (10⁶ tổ hợp, 5 lần thử) và chi phí/trải nghiệm |
| Trigger | API-ACC-044, API-ACC-045 |
| Expected Result | Vi phạm → `ACC_OTP_INVALID` / `ACC_OTP_TOO_MANY_ATTEMPTS` / `ACC_OTP_EXPIRED` / `ACC_OTP_RESEND_TOO_SOON` |
| Exception | Mục đích `LOGIN` vượt hạn mức vẫn trả 202 (không lộ thông tin) nhưng không gửi |
| Enforcement | Domain + rate-limit middleware (bộ đếm in-process/PostgreSQL; Redis nếu ADR-008 chấp thuận) |

### BR-ACC-036 — Đăng nhập Google
| Mục | Nội dung |
|---|---|
| Description | OIDC Authorization Code + PKCE (S256), `state` và `nonce` một lần, TTL 10 phút; xác minh chữ ký ID token theo JWKS, `iss`, `aud`, `exp`; chỉ chấp nhận `email_verified=true`; định danh liên kết là `sub` (không phải email); email trùng tài khoản đã có mật khẩu → chỉ liên kết sau khi nhập đúng mật khẩu tài khoản đó; 2FA của V-TICKET vẫn áp dụng; tích hợp IdP thật là quyết định mở — Phase 1 dùng IdP giả lập |
| Reason | Ngăn chiếm tài khoản qua email trùng; không phụ thuộc email có thể đổi phía Google |
| Trigger | API-ACC-046..048 |
| Expected Result | Lỗi → `ACC_OAUTH_STATE_INVALID`, `ACC_OAUTH_EMAIL_UNVERIFIED`, `ACC_OAUTH_LINK_REQUIRED`, `ACC_OAUTH_PROVIDER_ERROR` |
| Exception | Không |
| Enforcement | Auth service |

### BR-ACC-037 — Đăng xuất mọi thiết bị
| Mục | Nội dung |
|---|---|
| Description | API-ACC-049 thu hồi mọi session ACTIVE của user (kể cả phiên hiện tại) với `revoked_reason=LOGOUT_ALL`, revoke mọi refresh family, phát `identity.session.revoked` cho từng session để WebSocket gateway ngắt kết nối; access token đã cấp hết hiệu lực với API nhạy cảm theo BR-ACC-012 |
| Reason | Người dùng mất điện thoại/nghi bị lộ mật khẩu cần một thao tác dứt điểm |
| Expected Result | `204`; mọi refresh sau đó trả 401 |
| Exception | Không |
| Enforcement | Domain (1 transaction) |

### BR-ACC-038 — Ảnh đại diện
| Mục | Nội dung |
|---|---|
| Description | JPEG/PNG/WebP, ≤ 2 MB, cạnh ≤ 2048 px; tệp tải qua dịch vụ lưu trữ của MOD-14 (presigned upload), ACC chỉ lưu `avatar_file_id`; xóa metadata EXIF (vị trí GPS) trước khi công khai; ảnh mặc định = chữ cái đầu |
| Reason | Tránh lộ vị trí qua EXIF, kiểm soát dung lượng |
| Expected Result | Sai định dạng/kích thước → 422 `ACC_AVATAR_INVALID` |
| Enforcement | Backend + storage adapter |

### BR-ACC-039 — Đồng ý dữ liệu cá nhân hóa và tiếp cận
| Mục | Nội dung |
|---|---|
| Description | `accessibility_needs` chỉ lưu khi `accessibility_consent_at` khác null; `IdentityQueryService.getSeatingProfile(userId)` chỉ trả sở thích khi `personalization_consent_at` khác null và nhu cầu tiếp cận khi có đồng ý tiếp cận; rút đồng ý tiếp cận → xóa `accessibility_needs` ngay; module khác không lưu bản sao lâu dài (chỉ cache ≤ 1 giờ) |
| Reason | Nhu cầu tiếp cận là dữ liệu nhạy cảm (liên quan sức khỏe) |
| Trigger | API-ACC-053; truy vấn từ SSA/REC/AIM/RCV |
| Expected Result | Thiếu đồng ý mà gửi `accessibilityNeeds` → 422 `ACC_CONSENT_REQUIRED` |
| Enforcement | Domain + query service |

### BR-ACC-040 — Thông báo bắt buộc
| Mục | Nội dung |
|---|---|
| Description | Loại `SECURITY`, `PAYMENT`, `TICKET`, `EVENT_CHANGE`, `REFUND`, `TICKET_TRANSFER` là thông báo giao dịch: kênh `IN_APP` luôn bật và không tắt được; `PROMOTION` mặc định tắt mọi kênh (opt-in); các loại khác mặc định bật `IN_APP` + `EMAIL`; OTP và cảnh báo đăng nhập bất thường luôn gửi bất kể tùy chọn |
| Reason | Khách phải biết sự kiện bị hoãn/hủy, hoàn tiền, vé bị chuyển — ảnh hưởng quyền lợi |
| Expected Result | Vi phạm → 422 `ACC_NOTIFICATION_CHANNEL_REQUIRED` |
| Enforcement | Domain |

### BR-ACC-041 — Tự khóa tài khoản
| Mục | Nội dung |
|---|---|
| Description | User đã xác nhận lại (mật khẩu hoặc OTP) được tự khóa: `LOCKED`, `lock_reason_code=USER_REQUEST`, thu hồi mọi phiên; mở lại bằng token `ACCOUNT_REACTIVATE` (24h, gửi email khi user yêu cầu) + mật khẩu hoặc OTP email; không mở được tài khoản do Admin khóa bằng luồng này |
| Reason | Phản ứng nhanh khi nghi bị chiếm, không cần chờ hỗ trợ |
| Expected Result | Mở lại tài khoản bị Admin khóa → 423 `ACC_ACCOUNT_LOCKED` |
| Exception | Hold/đơn/vé xử lý như BR-ACC-027 |
| Enforcement | Domain |

### BR-ACC-042 — Xóa tài khoản
| Mục | Nội dung |
|---|---|
| Description | `account.deletion_cooling_days`=14; điều kiện chặn: vé `ISSUED`/`LOCKED` cho suất chưa diễn ra, listing bán lại đang mở, hoàn tiền chưa kết thúc, số dư ví > 0, là chủ sở hữu hoặc Organizer cuối của tổ chức ACTIVE, đang giữ role nền tảng; hoàn tất = ẩn danh hóa PII (email → `deleted+<id>@invalid`, họ tên, SĐT, ảnh, sở thích, tùy chọn, thiết bị, `external_identities`) trong 1 transaction, giữ `users.id` và dữ liệu tài chính/vé/audit (INV-013) ở dạng ẩn danh; phát `identity.user.deleted` |
| Reason | Quyền xóa dữ liệu cá nhân nhưng không phá sổ cái, vé đã bán (INV-007) và audit append-only |
| Trigger | API-ACC-056 (`DELETE`); job hằng ngày |
| Expected Result | Có điều kiện chặn → 409 `ACC_ACCOUNT_DELETION_BLOCKED` + `blockers[]`; trong thời gian chờ đăng nhập chỉ được hủy yêu cầu |
| Exception | Điều kiện chặn phát sinh trong thời gian chờ → hoãn, thông báo user |
| Enforcement | Domain + job; kiểm tra điều kiện chặn qua service interface của MOD-08, MOD-09, MOD-10 |

### BR-ACC-043 — Lịch sử đăng nhập
| Mục | Nội dung |
|---|---|
| Description | Mọi lần thử đăng nhập ghi `login_history` (kể cả định danh không tồn tại: `user_id` null, lưu `identifier_hash`); chỉ lưu IP rút gọn (/24, /48) và user-agent tóm tắt; user xem `activity.visible_days`=180 ngày; lưu trữ tối đa 365 ngày rồi xóa theo [data-lifecycle](../../09-database/data-lifecycle.md) |
| Reason | Đủ dữ liệu phát hiện bất thường mà hạn chế dữ liệu cá nhân |
| Enforcement | Domain (ghi ngoài transaction chính khi đăng nhập thất bại để không bị rollback) + query |

### BR-ACC-044 — Chấm rủi ro đăng nhập
| Mục | Nội dung |
|---|---|
| Description | Điểm cộng dồn từ tín hiệu: thiết bị mới (+1), quốc gia khác 30 ngày gần nhất (+2), di chuyển bất khả — vận tốc suy ra > `auth.impossible_travel_kmh`=900 (+3), ≥ 3 lần sai trong 15 phút trước đó (+1), IP trong danh sách chặn (+3). `LOW` < 2 ≤ `MEDIUM` < 4 ≤ `HIGH`. `MEDIUM` → event + thông báo; `HIGH` → OTP email bắt buộc trước khi cấp phiên + event. Ngưỡng là **đề xuất**, cần hiệu chỉnh bằng dữ liệu thử nghiệm |
| Reason | Phase 1 chưa có mô hình ML (MOD-11 ở Phase 5); luật minh bạch, dễ kiểm thử |
| Exception | Lần đăng nhập đầu sau đăng ký luôn `LOW`; thiết bị/quốc gia user đã xác nhận "Đây là tôi" không cộng điểm trong 90 ngày |
| Enforcement | Domain (`LoginRiskEvaluator`) |

### BR-ACC-045 — Giới hạn phiên đồng thời theo role
| Mục | Nội dung |
|---|---|
| Description | `roles.max_active_sessions` (1..20) và `roles.session_limit_action` ∈ {`REVOKE_OLDEST`, `DENY_NEW`}. Mặc định đề xuất: CUSTOMER 10/`REVOKE_OLDEST`; ORGANIZER, VENUE_MANAGER, ACCOUNTANT, ANALYST 5/`REVOKE_OLDEST`; STAFF 2/`REVOKE_OLDEST` (máy soát vé + điện thoại); OPERATOR, ADMIN, SUPER_ADMIN 3/`DENY_NEW`. User nhiều role: lấy giới hạn nhỏ nhất, `DENY_NEW` nếu có role nào `DENY_NEW` |
| Reason | Tài khoản quyền lớn không nên đăng nhập rải rác; khách cần nhiều thiết bị |
| Expected Result | `DENY_NEW` vượt giới hạn → 409 `ACC_SESSION_LIMIT_REACHED`; user có thể dùng OTP `SESSION_RESCUE` gửi tới email để thu hồi phiên cũ (EC-ACC-032) |
| Exception | Đổi giới hạn không thu hồi hồi tố phiên đang có |
| Enforcement | Domain (trong transaction tạo session, khóa dòng `users`) |

### BR-ACC-046 — Chuyển quyền sở hữu tổ chức
| Mục | Nội dung |
|---|---|
| Description | Mỗi tổ chức có đúng một `owner_user_id` là Organizer ACTIVE; chỉ owner khởi tạo chuyển (cần `stepUpToken`); người nhận là Organizer ACTIVE của tổ chức, đã bật 2FA, chấp nhận trong `org.ownership_transfer_ttl_hours`=72; một yêu cầu PENDING/tổ chức; owner không được tự rời/bị gỡ/thu hồi ORGANIZER trước khi chuyển quyền; khóa tài khoản owner → tổ chức gắn `needs_owner=true` (như BR-ACC-020) |
| Reason | Người đăng ký tổ chức nghỉ việc là tình huống thường gặp với ban tổ chức sự kiện |
| Expected Result | `ACC_TRANSFER_TARGET_INVALID`, `ACC_TRANSFER_PENDING_EXISTS`, `ACC_OWNER_ACTION_FORBIDDEN` (owner tự rời/bị gỡ) |
| Exception | Tổ chức không có owner hợp lệ (owner bị khóa/xóa): Admin gán owner mới qua yêu cầu hỗ trợ — quyết định mở (xem technical-design §12) |
| Enforcement | Domain, `SELECT … FOR UPDATE` dòng `organizations` |

### BR-ACC-047 — Thành viên tạm ngưng
| Mục | Nội dung |
|---|---|
| Description | `organization_members.status=SUSPENDED` → `PermissionResolver` bỏ qua mọi assignment scope thuộc tổ chức đó (assignment không bị REVOKED); cache quyền bị xóa qua event nội bộ `identity.member.suspended`; không tạm ngưng owner, Organizer cuối, hoặc chính mình |
| Reason | Nhân sự nghỉ phép/điều tra nội bộ cần tạm khóa quyền mà không phải phân công lại |
| Expected Result | Vi phạm → 409 `ACC_LAST_ORGANIZER` / 403 `ACC_OWNER_ACTION_FORBIDDEN` / 403 `ACC_SELF_ACTION_FORBIDDEN` |
| Enforcement | Domain + Permission resolver |

### BR-ACC-048 — Ràng buộc tài nguyên
| Mục | Nội dung |
|---|---|
| Description | `role_assignments.resource_type` + `resource_ids[]` (tối đa 50 id) thu hẹp quyền bên trong scope: `GATE` (STAFF @ EVENT/PERFORMANCE), `SEAT_MAP` (VENUE_MANAGER @ VENUE). Không mở rộng quyền ra ngoài scope. Module sở hữu tài nguyên (MOD-09 cho cổng, MOD-03 cho sơ đồ) xác nhận tài nguyên thuộc scope khi gán và kiểm tra khi truy cập qua `ScopeResolver` |
| Reason | Đặc tả mục 1.5 "Phân quyền theo tài nguyên"; Staff chỉ soát vé tại cổng được giao |
| Expected Result | Tài nguyên ngoài scope khi gán → 403 `ACC_SCOPE_VIOLATION`; truy cập tài nguyên ngoài ràng buộc → 403 `ACC_FORBIDDEN` |
| Exception | Assignment không có ràng buộc = toàn bộ scope (giữ hành vi round 1) |
| Enforcement | Permission guard + ScopeResolver |

### BR-ACC-049 — Thay đổi role → permission
| Mục | Nội dung |
|---|---|
| Description | Chỉ thêm/bớt permission trên 10 role cố định qua `role_permission_changes` + phê duyệt `ROLE_PERMISSION_CHANGE` bởi Super Admin khác; không gán cho GUEST permission cần đăng nhập; không gỡ permission là điều kiện thực hiện một SOD-01..07 hoặc bước của một `approval_policies` ACTIVE |
| Reason | Thay đổi danh mục quyền ảnh hưởng toàn hệ thống — cần two-person rule như SOD-04 |
| Expected Result | `ACC_PERMISSION_REQUIRED_BY_SOD` (409); tự duyệt → `ACC_APPROVAL_SELF_DECISION` |
| Enforcement | Domain workflow + engine phê duyệt |

### BR-ACC-050 — Lịch sử quyền bất biến
| Mục | Nội dung |
|---|---|
| Description | `role_assignments` không UPDATE scope/role/ràng buộc (đổi = thu hồi + tạo mới); thu hồi ghi `revoked_by`, `revoked_at`, `revoke_reason`; không DELETE bản ghi assignment, `role_permission_changes`, `break_glass_grants`; lịch sử đọc từ các bảng này + `approval_requests` |
| Reason | Truy vết "ai có quyền gì lúc nào" phục vụ điều tra sự cố (MOD-20) |
| Enforcement | Domain + quyền DB (role ứng dụng không có DELETE trên các bảng này) |

### BR-ACC-051 — Xử lý tài khoản vi phạm
| Mục | Nội dung |
|---|---|
| Description | Consumer `access.risk.flagged` (MOD-16) và `ml.anomaly.detected` (MOD-11, khi đối tượng là user) tạo violation `OPEN`, khử trùng theo `(user_id, source, source_ref)` và gộp tín hiệu cùng nguồn trong 24h; người xử lý ≠ người báo cáo; `LOCK` gọi đúng luồng FEAT-ACC-015 (thẩm quyền BR-ACC-027, lý do); `WARN` gửi thông báo category `SECURITY`; ACC **không** tự khóa tài khoản chỉ dựa trên tín hiệu tự động |
| Reason | Tránh khóa nhầm khách thật do false positive của mô hình |
| Expected Result | `ACC_VIOLATION_ALREADY_RESOLVED`, `ACC_SELF_ACTION_FORBIDDEN` |
| Enforcement | Domain + consumer idempotent (`processed_events`) |

### BR-ACC-052 — Đối tượng phê duyệt
| Mục | Nội dung |
|---|---|
| Description | `subject_type` phải có policy ACTIVE và một `ApprovalSubjectPort` đăng ký bởi module sở hữu; mỗi `(subject_type, subject_id)` tối đa một request `PENDING` (partial UNIQUE); request lưu snapshot bất biến (`summary`, `amount_vnd`, `subject_version`, phiên bản policy); tạo request cùng transaction với việc module chuyển đối tượng sang `PENDING_APPROVAL`; idempotent theo `Idempotency-Key` và `(subject_type, subject_id, subject_version)`. Loại chuẩn (registry D9 — module phải dùng đúng tên này): `ORGANIZATION_VERIFICATION`, `ROLE_ASSIGNMENT` (gán role đặc quyền, đối tượng `role_assignment_requests`), `ROLE_PERMISSION_CHANGE` (MOD-01); `EVENT_REVIEW`, `EVENT_CANCELLATION`, `PROMOTION_BUDGET` (MOD-02); `SEAT_MAP_CHANGE` (MOD-03, thay đổi sơ đồ đã mở bán); `INVITATION_ISSUANCE` (MOD-04, vé mời vượt ngưỡng); `PRICE_TABLE`, `PRICING_POLICY` (MOD-07); `REFUND`, `REFUND_BATCH`, `SETTLEMENT` (MOD-08); `CHECKIN_EXCEPTION` (MOD-09); `RESALE_DISPUTE_REFUND` (MOD-10); `ML_MODEL_VERSION` (MOD-11); `RECOVERY_PLAN` (MOD-12, gồm nâng hạng miễn phí và bồi hoàn vượt ngưỡng); `LAB_RUN` (MOD-13); `RECOMMENDATION_PRESET` (MOD-18); `TWIN_CONFIG_PROMOTION` (MOD-19); `TTM_COMPENSATION` (MOD-20). Mọi loại áp dụng SoD người yêu cầu ≠ người duyệt (BR-ACC-053). Tên cũ `PRIVILEGED_ROLE_CHANGE`, `SEAT_MAP_CHANGE_AFTER_SALE`, `SEAT_MAP_CHANGE_REQUEST`, `PRICE_POLICY_CHANGE`, `FREE_UPGRADE`, `BULK_REFUND`, `PAY_REFUND`, `PAY_REFUND_BATCH`, `PAY_SETTLEMENT`, `ttm_compensation`, policy `ML_MODEL_PROMOTION` — Deprecated (ADR-014); module khác đăng ký thêm qua seed policy |
| Reason | Người duyệt phải thấy đúng nội dung tại thời điểm gửi; không duyệt trùng |
| Expected Result | `ACC_APPROVAL_POLICY_NOT_FOUND`, `ACC_APPROVAL_ALREADY_PENDING`, `ACC_APPROVAL_SUBJECT_INVALID_STATE` |
| Enforcement | Domain + DB partial unique |

### BR-ACC-053 — SoD trong phê duyệt
| Mục | Nội dung |
|---|---|
| Description | (1) Người duyệt mọi bước ≠ `requested_by`. (2) Request 2 cấp: hai bước do hai người khác nhau (UNIQUE `(request_id, decided_by)`). (3) Người duyệt phải có permission người duyệt của bước trong scope đối tượng (ScopeResolver của module sở hữu). (4) Với đối tượng thuộc tổ chức, Admin/Super Admin là thành viên tổ chức đó không được duyệt (SOD-03 mở rộng). (5) Áp dụng không ngoại lệ — kể cả Super Admin, kể cả break-glass |
| Reason | Hiện thực chung SOD-01, SOD-02, SOD-03, SOD-04, SOD-06 của [role-overview.md](../../05-roles-permissions/role-overview.md) |
| Expected Result | `ACC_APPROVAL_SELF_DECISION`, `ACC_APPROVAL_DUPLICATE_APPROVER`, `ACC_APPROVAL_LEVEL_NOT_AUTHORIZED`, `ACC_CONFLICT_OF_INTEREST` (403) |
| Enforcement | Domain + DB CHECK `decided_by <> requested_by` trên `approval_steps` + UNIQUE |

### BR-ACC-054 — Hai cấp cho nghiệp vụ rủi ro cao

> **NEEDS_DECISION · MT-19**. Với PRICE_TABLE, PRICING_POLICY, REFUND_BATCH và SETTLEMENT, các vai trò mặc định dưới đây mới là phương án. Trước khi kích hoạt, PO và module sở hữu phải giải quyết [bước thiếu quyền](../../05-roles-permissions/role-overview.md#7-engine-phê-duyệt-và-registry-đối-tượng). Giữ nguyên ràng buộc số cấp, scope, SoD và các quyền đã công bố. Nếu chưa có policy ACTIVE, áp dụng BR-ACC-052.

| Mục | Nội dung |
|---|---|
| Description | Policy mặc định (**đề xuất**, module sở hữu chốt): `ORGANIZATION_VERIFICATION` 1 cấp (Admin/SA); `EVENT_REVIEW` 1 cấp (Admin); `EVENT_CANCELLATION` 1 cấp (Admin/SA không thuộc tổ chức của sự kiện); `ROLE_ASSIGNMENT`, `ROLE_PERMISSION_CHANGE` 1 cấp (SA khác, step-up); `PRICE_TABLE`, `PRICING_POLICY` 1 cấp (Organizer khác người tạo; `PRICING_POLICY` thêm cấp 2 Admin khi trần điều chỉnh > 2000 bp — MOD-07); `SEAT_MAP_CHANGE` 2 cấp (Organizer của sự kiện → Operator đánh giá tác động phục hồi); `REFUND_BATCH` 2 cấp (Organizer → Accountant); `SETTLEMENT` 2 cấp (Accountant → Admin); `RECOVERY_PLAN` 1 cấp (Organizer), 2 cấp (+ Accountant) khi chi phí bồi hoàn ≥ `recovery.compensation_approval_threshold_vnd` (SOD-02), áp dụng cả cho nâng hạng miễn phí (giá trị chênh lệch ≥ cùng ngưỡng). Các loại còn lại trong registry (BR-ACC-052) dùng số cấp/người duyệt do module sở hữu đặc tả. Loại đánh dấu `high_risk=true` (REFUND_BATCH, SETTLEMENT, SEAT_MAP_CHANGE) không thể cấu hình xuống 1 cấp |
| Reason | Đặc tả: hai cấp cho thao tác ảnh hưởng tiền hoặc hàng nghìn khách |
| Expected Result | Cấu hình vi phạm → 422 `ACC_APPROVAL_POLICY_INVALID` |
| Enforcement | Policy engine |

### BR-ACC-055 — Hạn, hủy, lý do, lịch sử
| Mục | Nội dung |
|---|---|
| Description | Hạn theo policy (`ttl_hours`, mặc định 72); job đánh dấu `EXPIRED` mọi request PENDING quá hạn (kiểm tra hạn cả khi đọc/quyết định); người yêu cầu hủy được khi PENDING; từ chối bắt buộc lý do 10..1000 ký tự; request và step không bị sửa/xóa sau khi kết thúc (append-only về nghiệp vụ); mỗi quyết định ghi `audit_logs` |
| Reason | Đặc tả V.4 "Lưu lý do từ chối", "Quản lý lịch sử phê duyệt" |
| Expected Result | `ACC_APPROVAL_EXPIRED` (410), `ACC_APPROVAL_NOT_PENDING` (409) |
| Enforcement | Domain + job + quyền DB |

### BR-ACC-056 — Ranh giới module trong phê duyệt
| Mục | Nội dung |
|---|---|
| Description | ACC chỉ ghi `approval_*`; trạng thái đối tượng (sự kiện, đợt hoàn tiền, phương án phục hồi…) do module sở hữu đổi khi tiêu thụ `identity.approval.approved`/`rejected`/`expired`/`cancelled` qua outbox; consumer idempotent theo `eventId`; ngoại lệ: đối tượng của chính ACC (tổ chức, role đặc quyền, role-permission) được cập nhật trong cùng transaction quyết định |
| Reason | domain-model §2: chỉ module sở hữu ghi bảng của mình |
| Expected Result | Không có API ACC sửa đối tượng của module khác |
| Enforcement | Kiến trúc (outbox ADR-007) |

### BR-ACC-057 — Nhật ký hoạt động người dùng
| Mục | Nội dung |
|---|---|
| Description | "Nhật ký hoạt động người dùng" (mục 1.6) là truy vấn có bộ lọc `actorId`/`subjectUserId` trên `audit_logs` (shared kernel, mọi module ghi qua `AuditService`); hiển thị: ai, lúc nào, tài nguyên, trước/sau (đã che PII), lý do, kết quả; tra cứu/xuất toàn hệ thống thuộc MOD-20 TTM; mỗi lần Admin xem cũng được audit; cần `supportCaseId` hoặc `incidentId` |
| Reason | Không nhân bản dữ liệu audit; một nguồn sự thật (INV-013) |
| Enforcement | Query (qua API của MOD-20) + audit |

### BR-ACC-058 — Tìm kiếm và lọc tài khoản
| Mục | Nội dung |
|---|---|
| Description | Tìm chính xác theo email/SĐT đầy đủ (so khớp giá trị chuẩn hóa), gần đúng theo họ tên (trigram, ≥ 3 ký tự); không tìm theo một phần email/SĐT (tránh dò danh sách); lọc theo trạng thái, role, tổ chức, xác minh email/SĐT, có vi phạm `OPEN`, khoảng ngày tạo/đăng nhập cuối; `limit` ≤ 50; Operator phải có `incidentId`/`supportCaseId` |
| Reason | Hỗ trợ vận hành mà không biến màn quản trị thành công cụ trích xuất PII |
| Expected Result | Truy vấn một phần email → 422 `ACC_VALIDATION_FAILED` |
| Enforcement | Query + serializer che PII (BR-ACC-030) |

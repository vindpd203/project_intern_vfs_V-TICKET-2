# Validations — MOD-01 ACC

> Tầng: **FE** = Zod trên client (trải nghiệm, không tin cậy); **BE** = DTO validation (middleware Express, bắt buộc); **Business** = domain service; **DB** = constraint.
> Lỗi định dạng trả `422 ACC_VALIDATION_FAILED` với `errors: [{field, code, message}]`.
> **Cài đặt hiện tại** (21/12/2026): lỗi định dạng/schema trả 400 `GEN_VALIDATION_FAILED` kèm `errors[]` (quy ước chung của backend); `422 ACC_VALIDATION_FAILED` dành cho validation nghiệp vụ (error-codes §4.4).

## 1. Đăng ký & hồ sơ

| Field | Type | Required | Min | Max | Rule | Error Message | Tầng |
|---|---|---|---|---|---|---|---|
| `email` | string | Có | 6 | 254 | RFC 5322 rút gọn; trim + lowercase; không ký tự điều khiển | "Email không hợp lệ" | FE, BE |
| `email` | — | — | — | — | Duy nhất theo `email_normalized` (BR-ACC-001) | Không hiển thị (anti-enumeration, BR-ACC-007) | Business, DB |
| `password` | string | Có | 10 | 128 | BR-ACC-002: không chứa phần local của email, không thuộc danh sách phổ biến | "Mật khẩu cần tối thiểu 10 ký tự và không quá phổ biến" | FE, BE |
| `fullName` | string | Có | 2 | 100 | Chữ cái Unicode, khoảng trắng, `.'-`; NFC normalize; không HTML | "Họ tên 2–100 ký tự" | FE, BE |
| `phone` | string | Không | 10 | 15 | E.164; số Việt Nam chuyển `0xxxxxxxxx` → `+84xxxxxxxxx` | "Số điện thoại không hợp lệ" | FE, BE |
| `acceptTerms` | boolean | Có | — | — | Phải `true` | "Bạn cần đồng ý điều khoản" | FE, BE |
| `locale` | enum | Không | — | — | `vi-VN` \| `en-US` | "Ngôn ngữ không hỗ trợ" | BE |
| `accessibilityNeeds` | enum[] | Không | 0 | 4 | Phần tử ∈ {WHEELCHAIR, LIMITED_MOBILITY, HEARING, VISION}, không trùng | "Nhu cầu tiếp cận không hợp lệ" | FE, BE |
| `If-Match` (PATCH /me) | header | Có | — | — | Bằng `users.version` hiện tại | 428 thiếu / 409 lệch version | BE, Business |
| `currentPassword` (đổi email) | string | Có khi đổi email | 1 | 128 | Đúng mật khẩu hiện tại | "Mật khẩu không đúng" | Business |

## 2. Mật khẩu & token

| Field | Type | Required | Min | Max | Rule | Error Message | Tầng |
|---|---|---|---|---|---|---|---|
| `password` (đăng nhập) | string | Có | 1 | 128 | Không áp policy | "Email hoặc mật khẩu không đúng" | BE |
| `newPassword` | string | Có | 10 | 128 | BR-ACC-002; khác mật khẩu hiện tại | "Mật khẩu mới phải khác mật khẩu cũ" | FE, BE, Business |
| `confirmPassword` | string | Có (FE) | — | — | Trùng `newPassword` | "Mật khẩu xác nhận không khớp" | FE |
| `token` (verify/reset/invitation) | string | Có | 43 | 43 | base64url 32 byte | "Link không hợp lệ" | BE |
| `token` | — | — | — | — | Tồn tại, chưa consume, chưa hết hạn (BR-ACC-005, BR-ACC-010, BR-ACC-021) | 400/410 | Business |
| `code` (TOTP) | string | Có | 6 | 6 | `^[0-9]{6}$`; ±1 bước; chưa dùng ở `last_used_step` (BR-ACC-014) | "Mã xác thực không đúng" | FE, BE, Business |
| `recoveryCode` | string | Có (thay code) | 10 | 10 | `^[A-Z0-9]{10}$`, chưa dùng | "Mã khôi phục không đúng" | BE, Business |
| `mfaToken` | string | Có | — | — | JWT nội bộ `aud=mfa`, TTL 5 phút, ≤ 5 lần thử | "Phiên xác thực đã hết hạn" | BE |
| Cookie `vt_refresh` | string | Có | — | — | Hash tồn tại; BR-ACC-009 | 401 | Business |
| Header `X-Requested-With` | string | Có (refresh) | — | — | `vticket` | 403 | BE |

## 3. Tổ chức & thành viên

| Field | Type | Required | Min | Max | Rule | Error Message | Tầng |
|---|---|---|---|---|---|---|---|
| `name` | string | Có | 3 | 120 | Không HTML | "Tên tổ chức 3–120 ký tự" | FE, BE |
| `legalName` | string | Có | 3 | 200 | — | "Tên pháp lý 3–200 ký tự" | FE, BE |
| `taxCode` | string | Có | 10 | 14 | `^[0-9]{10}(-[0-9]{3})?$` (mã số thuế VN) | "Mã số thuế không hợp lệ" | FE, BE |
| `taxCode` | — | — | — | — | Không trùng tổ chức ACTIVE/SUSPENDED (BR-ACC-018) | 409 `ACC_ORGANIZATION_DUPLICATE` | Business, DB |
| `type` | enum | Có | — | — | ORGANIZER \| VENUE_OPERATOR \| BOTH | "Loại tổ chức không hợp lệ" | BE |
| `contactEmail` / `contactPhone` | string | Có | — | — | Như §1 | — | FE, BE |
| `address` | object | Có | — | — | `{line1 (5..200), ward, district, province}`; province ∈ danh mục 34 tỉnh/thành | "Địa chỉ không hợp lệ" | BE |
| `reason` (từ chối/đình chỉ) | string | Có | 20 | 500 | — | "Lý do tối thiểu 20 ký tự" | FE, BE |
| `email` (lời mời) | string | Có | 6 | 254 | Như §1; không có lời mời PENDING trùng | 409 `ACC_INVITATION_EXISTS` | BE, DB |
| `role` (lời mời) | enum | Có | — | — | ∈ {ORGANIZER, VENUE_MANAGER, STAFF, ACCOUNTANT, ANALYST} | "Role không hợp lệ" | BE |
| Số tổ chức chờ duyệt | — | — | — | 3 | BR-ACC-018 | 409 `ACC_PENDING_LIMIT` | Business |

## 4. Phân quyền & khóa tài khoản

| Field | Type | Required | Min | Max | Rule | Error Message | Tầng |
|---|---|---|---|---|---|---|---|
| `userId` | uuid | Có | — | — | Tồn tại, ACTIVE; ≠ actor (BR-ACC-022) | 403 `ACC_SELF_ESCALATION_FORBIDDEN` | BE, Business, DB CHECK |
| `role` | enum | Có | — | — | Thuộc 10 role, ≠ GUEST, ≠ CUSTOMER (ngầm định) | "Role không hợp lệ" | BE |
| `scopeType` | enum | Có | — | — | Phù hợp `roles.allowed_scope_types` (STAFF: EVENT/PERFORMANCE; VM: ORGANIZATION/VENUE; nền tảng: PLATFORM) | 403 `ACC_SCOPE_VIOLATION` | Business |
| `scopeId` | uuid | Có nếu ≠ PLATFORM | — | — | Tồn tại và thuộc tổ chức của actor (kiểm tra qua EVT service) | 403 `ACC_SCOPE_VIOLATION` | Business |
| `expiresAt` | datetime | Không | now + 1h | now + 365 ngày | STAFF: tự tính theo BR-ACC-026, không nhận từ client | "Thời hạn không hợp lệ" | BE, Business |
| `reason` (role nền tảng, khóa, mở khóa) | string | Có | 10 | 500 | — | "Lý do tối thiểu 10 ký tự" | FE, BE |
| `reasonCode` | enum | Có (khóa) | — | — | FRAUD \| BOT \| ABUSE \| SECURITY \| USER_REQUEST \| OTHER | "Mã lý do không hợp lệ" | BE |
| `supportCaseId` | string | Có (reset 2FA, xem hoạt động user khác, Operator tra cứu) | 3 | 50 | `^[A-Z]{2,5}-[0-9]{1,10}$` | "Mã hồ sơ hỗ trợ không hợp lệ" | BE |
| `durationMinutes` (break-glass) | int | Có | 5 | 60 | BR-ACC-031 | "Thời hạn tối đa 60 phút" | BE, DB CHECK |
| `limit` | int | Không | 1 | 50 | Mặc định 20 | "limit 1–50" | BE |
| `from`/`to` (hoạt động) | datetime | Không | now − 180 ngày | now | `from ≤ to` (BR-ACC-032) | 422 `ACC_RANGE_TOO_LARGE` | BE |

## 5. Bổ sung spec v2 — OTP, Google, hồ sơ mở rộng

| Field | Type | Required | Min | Max | Rule | Error Message | Tầng |
|---|---|---|---|---|---|---|---|
| `identifier` (đăng nhập) | string | Có | 6 | 254 | Email (như §1) hoặc SĐT E.164; SĐT chỉ khớp khi đã xác minh (BR-ACC-034) | "Email/số điện thoại hoặc mật khẩu không đúng" | FE, BE, Business |
| `purpose` (OTP) | enum | Có | — | — | `LOGIN` \| `PHONE_VERIFY` \| `STEP_UP` \| `SESSION_RESCUE`; `PHONE_VERIFY`/`STEP_UP` cần Bearer | "Mục đích không hợp lệ" | BE |
| `channel` (OTP) | enum | Có | — | — | `SMS` (mô phỏng) \| `EMAIL`; `LOGIN` chỉ `SMS`; `SESSION_RESCUE` chỉ `EMAIL` | "Kênh không hợp lệ" | BE |
| `phone` | string | Có với `SMS` | 10 | 15 | E.164 như §1 | "Số điện thoại không hợp lệ" | FE, BE |
| `code` (OTP) | string | Có | 6 | 6 | `^[0-9]{6}$`; chưa quá 5 lần thử, chưa hết 300 giây (BR-ACC-035) | "Mã OTP không đúng hoặc đã hết hạn" | FE, BE, Business |
| `otpId` | uuid | Có | — | — | Tồn tại, chưa consume | 410 `ACC_OTP_EXPIRED` | BE, Business |
| `stepUpToken` | string | Có cho thao tác nhạy cảm | — | — | JWT nội bộ `aud=step_up`, ≤ 5 phút, cùng `sid` và đúng mục đích | 403 `ACC_STEP_UP_REQUIRED` | BE |
| `state` / `code` (Google callback) | string | Có | 16 | 512 | `state` khớp cookie `vt_oauth`, chưa dùng, ≤ 10 phút (BR-ACC-036) | "Phiên đăng nhập Google đã hết hạn, thử lại" | BE |
| `linkToken` | string | Có | 43 | 43 | base64url 32 byte, ≤ 10 phút | 410 | BE, Business |
| `fileId` (ảnh đại diện) | uuid | Có | — | — | Tệp của chính user trong dịch vụ lưu trữ; JPEG/PNG/WebP, ≤ 2 MB, cạnh ≤ 2048 px (BR-ACC-038) | "Ảnh phải là JPEG/PNG/WebP, tối đa 2 MB" | FE, BE |
| `contactAddress.province` | string | Không | — | — | ∈ danh mục 34 tỉnh/thành | "Tỉnh/thành không hợp lệ" | FE, BE |
| `preferredCategories[]` | enum[] | Không | 0 | 10 | ∈ {CONCERT, FESTIVAL, SPORTS, CINEMA, THEATRE, CONFERENCE, EXHIBITION, PERFORMING_ARTS, CORPORATE, AMUSEMENT}, không trùng | "Thể loại không hợp lệ" | FE, BE |
| `preferredProvinces[]` / `preferredVenueIds[]` | string[] / uuid[] | Không | 0 | 10 / 20 | Tỉnh trong danh mục; venue tồn tại (kiểm tra qua MOD-02) | "Địa điểm không hợp lệ" | BE, Business |
| `priceRange.minVnd` / `maxVnd` | bigint | Không | 0 | 1.000.000.000 | `minVnd ≤ maxVnd` | "Khoảng giá không hợp lệ" | FE, BE |
| `seatPreference.zone` | enum | Không | — | — | `NEAR_STAGE` \| `CENTER` \| `SIDE` \| `BACK` \| `BALCONY` \| `ANY` | "Vị trí ghế không hợp lệ" | FE, BE |
| `seatPreference.defaultPartySize` | int | Không | 1 | 6 | ≤ `order.max_tickets` (6) | "Số ghế liền nhau 1–6" | FE, BE |
| `accessibilityNeeds[]` | enum[] | Không | 0 | 5 | ∈ {WHEELCHAIR, LIMITED_MOBILITY, HEARING, VISION, COMPANION_SEAT}; chỉ nhận khi `accessibilityConsent=true` (BR-ACC-039) | 422 `ACC_CONSENT_REQUIRED` | FE, BE, Business |
| `items[]` (tùy chọn thông báo) | object[] | Có | 1 | 40 | `category` × `channel` hợp lệ, không trùng cặp; BR-ACC-040 | 422 `ACC_NOTIFICATION_CHANNEL_REQUIRED` | BE, Business |
| `type` (đóng tài khoản) | enum | Có | — | — | `LOCK` \| `DELETE` | "Loại yêu cầu không hợp lệ" | BE |
| `reason` (đóng tài khoản) | string | Không | 0 | 500 | Không HTML | — | FE, BE |
| `result` (phản hồi cảnh báo) | enum | Có | — | — | `CONFIRMED` \| `DENIED`; dòng `login_history` của chính user, ≤ 30 ngày | 404 | BE, Business |
| `maxActiveSessions` / `onLimit` | int / enum | Có | 1 | 20 | `REVOKE_OLDEST` \| `DENY_NEW` (BR-ACC-045) | "Giới hạn phiên 1–20" | BE |

## 6. Bổ sung spec v2 — tổ chức, quyền, vi phạm, phê duyệt

| Field | Type | Required | Min | Max | Rule | Error Message | Tầng |
|---|---|---|---|---|---|---|---|
| `toUserId` (chuyển quyền) | uuid | Có | — | — | Member ACTIVE có ORGANIZER scope tổ chức, tài khoản ACTIVE, đã bật 2FA, ≠ actor (BR-ACC-046) | 422 `ACC_TRANSFER_TARGET_INVALID` | BE, Business |
| `decision` (chuyển quyền) | enum | Có | — | — | `ACCEPT` \| `DECLINE` | "Quyết định không hợp lệ" | BE |
| `status` (thành viên) | enum | Có | — | — | `SUSPENDED` \| `ACTIVE`; BR-ACC-047 | 409/403 | BE, Business |
| `reason` (tạm ngưng thành viên) | string | Có khi `SUSPENDED` | 10 | 500 | — | "Lý do tối thiểu 10 ký tự" | FE, BE |
| `resourceType` | enum | Không | — | — | `GATE` (role STAFF) \| `SEAT_MAP` (role VENUE_MANAGER) (BR-ACC-048) | 403 `ACC_SCOPE_VIOLATION` | BE, Business |
| `resourceIds[]` | uuid[] | Có nếu có `resourceType` | 1 | 50 | Thuộc scope của assignment (xác nhận qua module sở hữu tài nguyên) | 403 `ACC_SCOPE_VIOLATION` | Business |
| `add[]` / `remove[]` (role-permission) | string[] | Ít nhất một mảng không rỗng | 0 | 100 | Permission code tồn tại trong `permissions`; không trùng; BR-ACC-049 | 422 / 409 `ACC_PERMISSION_REQUIRED_BY_SOD` | BE, Business |
| `from` / `to` (lịch sử quyền) | datetime | Có | — | — | `from ≤ to`, khoảng ≤ 366 ngày | 422 `ACC_RANGE_TOO_LARGE` | BE |
| `category` (vi phạm) | enum | Có | — | — | `BOT` \| `SCALPING` \| `FRAUD` \| `ABUSE` \| `ACCOUNT_SHARING` \| `OTHER` | "Loại vi phạm không hợp lệ" | BE |
| `description` (vi phạm) | string | Có | 20 | 2000 | Không HTML | "Mô tả 20–2000 ký tự" | FE, BE |
| `evidenceRefs[]` | string[] | Không | 0 | 20 | Tham chiếu dạng `<loại>:<id>` (ví dụ `order:<uuid>`, `hold:<uuid>`, `support_case:<id>`) | "Bằng chứng không hợp lệ" | BE |
| `action` (xử lý vi phạm) | enum | Có | — | — | `DISMISS` \| `WARN` \| `LOCK` (BR-ACC-051) | "Hành động không hợp lệ" | BE |
| `subjectType` | string | Có | 3 | 64 | `^[A-Z][A-Z_]+$`, có policy ACTIVE (BR-ACC-052) | 422 `ACC_APPROVAL_POLICY_NOT_FOUND` | BE, Business |
| `subjectId` | uuid | Có | — | — | Đối tượng tồn tại và ở trạng thái gửi duyệt (qua `ApprovalSubjectPort`); ngoài scope người gọi → 404 `ACC_NOT_FOUND` trước khi xét trạng thái | 409 `ACC_APPROVAL_SUBJECT_INVALID_STATE` | Business |
| `Idempotency-Key` (API-ACC-074) | header | Có | 8 | 128 | Trùng key + body khác → lỗi; lưu 24h trong `idempotency_records` (shared kernel) | 422 `GEN_IDEMPOTENCY_KEY_REUSED` | BE |
| `reason` (gửi duyệt) | string | Có | 10 | 1000 | — | "Lý do 10–1000 ký tự" | FE, BE |
| `level` | int | Có | 1 | 2 | = `current_level` của request | 409 `ACC_APPROVAL_NOT_PENDING` | BE, Business |
| `decision` (phê duyệt) | enum | Có | — | — | `APPROVE` \| `REJECT` | "Quyết định không hợp lệ" | BE |
| `reason` (quyết định) | string | Có khi `REJECT` | 10 | 1000 | BR-ACC-055 | "Lý do từ chối tối thiểu 10 ký tự" | FE, BE |
| `levelCount` / `ttlHours` (policy) | int | Có | 1 / 1 | 2 / 336 | Loại `high_risk` bắt buộc `levelCount=2`; 2 cấp phải có `level2ApproverPermission` (BR-ACC-054) | 422 `ACC_APPROVAL_POLICY_INVALID` | BE, Business |
| `twoLevelThresholdVnd` | bigint | Không | 0 | — | Chỉ cho loại có tiền; null = không chuyển cấp theo tiền | 422 | BE |

# Workflows — MOD-01 ACC

> 14 workflow nội module (WF-ACC-001..008 round 1; WF-ACC-009..014 bổ sung theo đặc tả v2). Luồng end-to-end liên module theo đánh số đặc tả v2: WF01 ([WF-GEN-001](../../07-workflows/wf01-account-registration.md)) đăng ký & xác thực tài khoản, WF02 ([WF-GEN-002](../../07-workflows/wf02-organization-onboarding.md)) đăng ký & xác minh tổ chức, WF03 ([WF-GEN-003](../../07-workflows/wf03-event-creation-review.md)) tạo & duyệt sự kiện (dùng engine phê duyệt) — xem thêm §"Luồng chung dùng engine phê duyệt" cuối file.
> "Outbox" = ghi `outbox_messages` trong **cùng transaction** với thay đổi dữ liệu (ADR-007, Proposed).

| WF | Tên | Feature | Nhánh có mô tả |
|---|---|---|---|
| WF-ACC-001 | Đăng ký & xác thực email | FEAT-ACC-001, FEAT-ACC-004 | thành công, trùng email, hết hạn, lỗi email |
| WF-ACC-002 | Đăng nhập (lockout, 2FA) | FEAT-ACC-002, FEAT-ACC-008 | thành công, sai, khóa tạm, LOCKED, MFA |
| WF-ACC-003 | Refresh xoay vòng & phát hiện tái sử dụng | FEAT-ACC-007 | thành công, đua 2 tab, reuse, hết hạn, phục hồi lỗi DB |
| WF-ACC-004 | Quên & đặt lại mật khẩu | FEAT-ACC-005, FEAT-ACC-006 | thành công, LOCKED, hết hạn |
| WF-ACC-005 | Đăng ký & duyệt tổ chức | FEAT-ACC-012 | duyệt, từ chối/nộp lại, đình chỉ |
| WF-ACC-006 | Mời thành viên & gán role tổ chức | FEAT-ACC-013, FEAT-ACC-014 | chấp nhận, sai email, hết hạn, hết hạn assignment |
| WF-ACC-007 | Gán role đặc quyền (two-person) | FEAT-ACC-014 | duyệt, từ chối, hết hạn |
| WF-ACC-008 | Khóa tài khoản | FEAT-ACC-015 | khóa, mở khóa, tác động liên module |
| WF-ACC-009 | Đăng nhập SĐT/OTP & Google | FEAT-ACC-002, FEAT-ACC-017, FEAT-ACC-018 | OTP đúng/sai/hết hạn, SĐT không tồn tại, Google mới/liên kết/lỗi IdP |
| WF-ACC-010 | Tự khóa & xóa tài khoản | FEAT-ACC-021 | tự khóa/mở lại, điều kiện chặn, hủy trong 14 ngày, ẩn danh hóa |
| WF-ACC-011 | Phát hiện đăng nhập bất thường | FEAT-ACC-022, FEAT-ACC-023, FEAT-ACC-009 | LOW/MEDIUM/HIGH, "Không phải tôi", giới hạn phiên |
| WF-ACC-012 | Chuyển quyền sở hữu tổ chức | FEAT-ACC-024 | chấp nhận, từ chối, hủy, hết hạn |
| WF-ACC-013 | Engine phê duyệt 1–2 cấp | FEAT-ACC-028, FEAT-ACC-029 | 1 cấp, 2 cấp, từ chối, hủy, hết hạn, quyết định đồng thời |
| WF-ACC-014 | Xử lý tài khoản vi phạm | FEAT-ACC-027 | tín hiệu tự động, báo cáo tay, bỏ qua/cảnh báo/khóa |

---

## WF-ACC-001 — Đăng ký & xác thực email

| Mục | Nội dung |
|---|---|
| Actor / Trigger | Guest / submit SCR-ACC-001 |
| Input | email, password, fullName, phone?, acceptTerms |
| DB changes | INSERT `users`(PENDING_VERIFICATION), `user_credentials`, `verification_tokens`(EMAIL_VERIFY), `outbox_messages`; khi xác thực: UPDATE `users.status=ACTIVE`, `verification_tokens.consumed_at` |
| Events | `identity.user.registered`; `identity.user.email_verified` (nội bộ module) |
| Output | 202 → 200 ACTIVE |
| Failure handling | Email adapter lỗi: outbox relay retry với backoff (1s, 5s, 30s, 5m…), tối đa 10 lần → dead-letter + cảnh báo OPS; user có thể gửi lại |

```mermaid
flowchart TD
    A["Guest gửi form đăng ký"] --> B{"Rate limit OK?"}
    B -- Không --> B1["429 ACC_RATE_LIMITED"]
    B -- Có --> C{"Policy mật khẩu OK?"}
    C -- Không --> C1["422 ACC_WEAK_PASSWORD"]
    C -- Có --> D{"Email đã tồn tại?"}
    D -- Có --> D1["Gửi email 'tài khoản đã tồn tại'"] --> R["202 thông điệp chung"]
    D -- Không --> E["TX: users + credentials + token + outbox"]
    E --> F["Outbox relay gửi email xác thực"] --> R
    R --> G["Guest mở link xác thực"]
    G --> H{"Token hợp lệ?"}
    H -- "Hết hạn" --> H1["410 ACC_TOKEN_EXPIRED, nút gửi lại"]
    H -- "Không tồn tại, đã dùng hoặc bị thay" --> H2["400 ACC_TOKEN_INVALID"]
    H -- "Hợp lệ" --> I["TX: users ACTIVE, token consumed, outbox"]
    I --> J["Có role CUSTOMER, được giữ ghế"]
```

## WF-ACC-002 — Đăng nhập

| Mục | Nội dung |
|---|---|
| Actor / Trigger | Guest / submit SCR-ACC-002 hoặc redirect từ sơ đồ ghế |
| Input | email, password; (MFA) mfaToken, code |
| DB changes | UPDATE `users.failed_login_count/locked_until`; INSERT `sessions`, `refresh_tokens`; UPSERT `devices`; INSERT `audit_logs` |
| Events | Không publish domain event (chỉ audit) |
| Output | accessToken + cookie, hoặc `mfaRequired` |
| Failure handling | DB timeout → 503 `ACC_SERVICE_UNAVAILABLE`, không tăng bộ đếm sai; FE hiển thị "thử lại" |

```mermaid
flowchart TD
    A["Nhập email + mật khẩu"] --> B{"User tồn tại?"}
    B -- Không --> B1["Hash giả, 401 ACC_INVALID_CREDENTIALS"]
    B -- Có --> C{"status = LOCKED?"}
    C -- Có --> C1["423 ACC_ACCOUNT_LOCKED"]
    C -- Không --> D{"locked_until > now?"}
    D -- Có --> D1["423 ACC_TEMPORARILY_LOCKED"]
    D -- Không --> E{"Mật khẩu đúng?"}
    E -- Không --> E1["failed_login_count + 1"] --> E2{"Đủ 5 lần / 15 phút?"}
    E2 -- Có --> D1
    E2 -- Không --> B1
    E -- Có --> F{"Có TOTP?"}
    F -- Có --> F1["200 mfaRequired + mfaToken 5 phút"] --> F2{"Mã đúng?"}
    F2 -- Không --> F3["401 ACC_MFA_INVALID_CODE"]
    F2 -- Có --> G
    F -- Không --> F4{"Role nền tảng?"}
    F4 -- Có --> F5["403 ACC_MFA_ENROLLMENT_REQUIRED"]
    F4 -- Không --> G["TX: session + refresh token, reset bộ đếm, giới hạn 10 phiên"]
    G --> H["200 accessToken + Set-Cookie"]
```

## WF-ACC-003 — Refresh xoay vòng & phát hiện tái sử dụng

| Mục | Nội dung |
|---|---|
| Actor / Trigger | Client FE / access token sắp hết hạn |
| Input | Cookie `vt_refresh` |
| DB changes | `SELECT … FOR UPDATE` `refresh_tokens`; UPDATE token cũ ROTATED; INSERT token mới; khi reuse: UPDATE mọi token cùng `family_id` → REVOKED, `sessions` → REVOKED |
| Events | `identity.session.revoked` (nội bộ, khi reuse) → WebSocket gateway ngắt kết nối |
| Output | accessToken mới |
| Recovery | Transaction rollback (DB failover) → token cũ vẫn ACTIVE, client thử lại an toàn, không bị coi là reuse (TC-ACC-060) |

```mermaid
flowchart TD
    A["POST /auth/refresh"] --> B["SELECT token FOR UPDATE"]
    B --> C{"Trạng thái token"}
    C -- "Không tồn tại / REVOKED" --> X["401 ACC_SESSION_EXPIRED"]
    C -- "ACTIVE" --> D{"Session ACTIVE, user không LOCKED, chưa quá 30 ngày?"}
    D -- Không --> X
    D -- Có --> E["ROTATED + INSERT token mới cùng family"] --> F["200 accessToken"]
    C -- "ROTATED" --> G{"rotated_at < 10 giây?"}
    G -- Có --> H["409 ACC_REFRESH_CONFLICT"]
    G -- Không --> I["Revoke family + session, audit mức cao"] --> J["401 ACC_REFRESH_REUSED"]
```

## WF-ACC-004 — Quên & đặt lại mật khẩu

| Mục | Nội dung |
|---|---|
| Actor / Trigger | Guest / SCR-ACC-004 |
| DB changes | INSERT `verification_tokens`(PASSWORD_RESET), vô hiệu token cũ; khi đặt lại: UPDATE `user_credentials`, consume token, UPDATE `sessions`/`refresh_tokens` → REVOKED |
| Events | `identity.session.revoked` (nội bộ) |
| Failure handling | Token đã dùng hoặc lạ → 400, hết hạn khi còn mở → 410; email lỗi → outbox retry |

```mermaid
flowchart TD
    A["Nhập email"] --> B{"User tồn tại & không LOCKED & chưa vượt 3/giờ?"}
    B -- Không --> R["202 thông điệp chung (không gửi link)"]
    B -- Có --> C["Tạo token 30 phút, gửi email"] --> R
    R --> D["Mở link, nhập mật khẩu mới"]
    D --> E{"Token hợp lệ?"}
    E -- "Hết hạn" --> E1["410 ACC_TOKEN_EXPIRED"]
    E -- "Đã dùng hoặc lạ" --> E2["400 ACC_TOKEN_INVALID"]
    E -- Có --> F{"Policy OK?"}
    F -- Không --> F1["422 ACC_WEAK_PASSWORD"]
    F -- Có --> G["TX: hash mới, consume token, revoke mọi phiên"] --> H["204 + email thông báo"]
```

## WF-ACC-005 — Đăng ký & duyệt tổ chức

| Mục | Nội dung |
|---|---|
| Actor / Trigger | Customer → Admin |
| DB changes | INSERT `organizations`(PENDING_VERIFICATION), `organization_members`, `role_assignments`(ORGANIZER); UPDATE status khi duyệt/từ chối/đình chỉ |
| Events | `identity.organization.created`; `identity.organization.verified` (canonical spec v2), `identity.organization.suspended`, `identity.organization.reactivated` (nội bộ, EVT tiêu thụ) |
| Spec v2 | Bước "Admin quyết định" đi qua engine phê duyệt (WF-ACC-013, loại `ORGANIZATION_VERIFICATION`, hộp `/admin/approvals`); luồng end-to-end: WF02 ([WF-GEN-002](../../07-workflows/wf02-organization-onboarding.md)) |
| Liên module | EVT nhận `suspended` → chặn tạo/nộp/công khai sự kiện của tổ chức (BR-ACC-033) |

```mermaid
flowchart TD
    A["Customer nộp hồ sơ tổ chức"] --> B{"Giữ role nền tảng?"}
    B -- Có --> B1["403 ACC_PLATFORM_ACCOUNT_NOT_ALLOWED"]
    B -- Không --> C["PENDING_VERIFICATION + ORGANIZER assignment"]
    C --> D["Admin mở hàng chờ duyệt"]
    D --> E{"Admin là thành viên tổ chức?"}
    E -- Có --> E1["403 ACC_CONFLICT_OF_INTEREST"]
    E -- Không --> F{"Quyết định"}
    F -- Duyệt --> G["ACTIVE, outbox verified"]
    F -- "Từ chối + lý do" --> H["REJECTED"] --> I["Organizer sửa, nộp lại"] --> C
    G --> J{"Vi phạm sau này?"}
    J -- "Đình chỉ + lý do" --> K["SUSPENDED, outbox suspended"] --> L["Mở lại"] --> G
```

## WF-ACC-006 — Mời thành viên & gán role tổ chức

| Mục | Nội dung |
|---|---|
| Actor / Trigger | Organizer → người được mời |
| DB changes | INSERT `organization_invitations`; khi chấp nhận: INSERT `organization_members`, `role_assignments`, UPDATE invitation ACCEPTED (1 transaction) |
| Events | `identity.role.assigned` |
| Hết hạn | Job 5 phút: invitation quá `expires_at` → EXPIRED; assignment STAFF quá `expires_at` → EXPIRED + `identity.role.revoked` |

```mermaid
sequenceDiagram
    participant O as Organizer
    participant ACC as ACC service
    participant M as Người được mời
    participant EVT as MOD-02 EVT
    O->>ACC: POST /organizations/{id}/invitations (STAFF @ performance P)
    ACC->>EVT: Lấy end_at của performance P
    ACC-->>O: 201 invitation PENDING (7 ngày)
    ACC->>M: Email lời mời
    M->>ACC: POST /invitations/{token}/accept
    alt email khớp, chưa hết hạn
        ACC->>ACC: TX member + assignment (expires_at = end_at + 24h) + outbox
        ACC-->>M: 200 ACCEPTED
    else sai email
        ACC-->>M: 403 ACC_INVITATION_EMAIL_MISMATCH
    else hết hạn
        ACC-->>M: 410 ACC_INVITATION_EXPIRED
    end
```

## WF-ACC-007 — Gán role đặc quyền (two-person)

| Mục | Nội dung |
|---|---|
| Actor / Trigger | Super Admin A tạo; Super Admin B duyệt |
| DB changes | INSERT `role_assignment_requests`(PENDING_APPROVAL); khi duyệt: UPDATE request APPROVED + INSERT/UPDATE `role_assignments` (1 transaction, khóa dòng request) |
| Events | `identity.role.assigned` / `identity.role.revoked` |
| Hết hạn | Job: PENDING_APPROVAL quá 72h → EXPIRED, thông báo A |
| Spec v2 | Quyết định của SA-B thực hiện qua engine phê duyệt (WF-ACC-013, loại `ROLE_ASSIGNMENT`); sơ đồ dưới giữ nguyên logic guard |

```mermaid
flowchart TD
    A["SA-A tạo yêu cầu ADMIN cho user U"] --> B{"A = U?"}
    B -- Có --> B1["403 ACC_SELF_ESCALATION_FORBIDDEN"]
    B -- Không --> C["PENDING_APPROVAL (72h)"]
    C --> D{"SA-B phản hồi?"}
    D -- "Không trong 72h" --> E["EXPIRED"]
    D -- "B = A hoặc B = U" --> B1
    D -- "Từ chối + lý do" --> F["REJECTED"]
    D -- "Duyệt" --> G{"Thu hồi SA làm còn < 2?"}
    G -- Có --> G1["409 ACC_MIN_SUPER_ADMIN"]
    G -- Không --> H["APPROVED, assignment hiệu lực, outbox"]
```

## WF-ACC-008 — Khóa tài khoản

| Mục | Nội dung |
|---|---|
| Actor / Trigger | Admin/Super Admin; nguồn: báo cáo gian lận, cảnh báo bot từ MOD-05/08; spec v2: hồ sơ vi phạm (WF-ACC-014), tự khóa của user (WF-ACC-010) |
| DB changes | UPDATE `users.status=LOCKED`, `lock_reason`; UPDATE `sessions`, `refresh_tokens` → REVOKED; INSERT audit + outbox |
| Events | `identity.user.locked`; `identity.user.unlocked` (nội bộ) |
| Tác động liên module | WRM: entry WAITING của user → REJECTED; BKG: không tạo hold mới (guard), hold hiện có hết hạn theo TTL; PAY: payment đang xử lý vẫn hoàn tất; TKT: vé giữ nguyên chủ sở hữu (INV-007) |

```mermaid
sequenceDiagram
    participant AD as Admin
    participant ACC as ACC service
    participant WS as WebSocket gateway
    participant WRM as MOD-05 WRM
    participant BKG as MOD-04 BKG
    AD->>ACC: POST /admin/users/{id}/lock (reason)
    ACC->>ACC: Guard: không tự khóa, đủ thẩm quyền, min SA
    ACC->>ACC: TX: LOCKED + revoke sessions + outbox identity.user.locked
    ACC-->>AD: 200 LOCKED
    ACC-)WS: identity.user.locked → ngắt kết nối
    ACC-)WRM: identity.user.locked → entry WAITING bị REJECTED
    ACC-)BKG: identity.user.locked → chặn hold mới (hold cũ hết hạn tự nhiên)
```

---

## WF-ACC-009 — Đăng nhập SĐT/OTP & Google

| Mục | Nội dung |
|---|---|
| Actor / Trigger | Guest / tab "Số điện thoại" hoặc nút "Tiếp tục với Google" trên SCR-ACC-002 |
| Input | `phone` (E.164) → `otpId`, `code`; hoặc `code`, `state` từ IdP |
| DB changes | INSERT/UPDATE `otp_challenges`; UPSERT `external_identities`; (Google, tài khoản mới) INSERT `users` ACTIVE; INSERT `sessions`, `refresh_tokens`, `login_history` |
| Events | Không publish domain event khi rủi ro LOW; MEDIUM/HIGH → WF-ACC-011 |
| Output | accessToken + cookie; hoặc `linkRequired` (Google, email đã có tài khoản mật khẩu) |
| Failure handling | SMS adapter lỗi: outbox relay retry; user gửi lại sau 60s. IdP timeout → 502 `ACC_OAUTH_PROVIDER_ERROR`, không tạo dữ liệu |

```mermaid
flowchart TD
    A["Guest chọn phương thức"] --> B{"Phương thức"}
    B -- "SĐT + OTP" --> C{"SĐT đã xác minh?"}
    C -- Không --> C1["202 chung, không gửi SMS"]
    C -- Có --> D["Tạo OTP (5 phút), gửi qua Notification Center"]
    D --> E{"Mã đúng?"}
    E -- "Sai < 5 lần" --> E1["422 ACC_OTP_INVALID"] --> E
    E -- "Sai lần 5" --> E2["429 ACC_OTP_TOO_MANY_ATTEMPTS, hủy mã"]
    E -- "Hết hạn" --> E3["410 ACC_OTP_EXPIRED"]
    E -- "Đúng" --> R["Chấm rủi ro + giới hạn phiên"]
    B -- "Google" --> G["Chuyển IdP với state + PKCE"]
    G --> H{"state khớp, email_verified?"}
    H -- "state sai" --> H1["400 ACC_OAUTH_STATE_INVALID"]
    H -- "email chưa xác minh" --> H2["403 ACC_OAUTH_EMAIL_UNVERIFIED"]
    H -- "Hợp lệ" --> I{"Đã liên kết?"}
    I -- Có --> R
    I -- "Email có tài khoản mật khẩu" --> J["linkToken, nhập mật khẩu để liên kết"] --> R
    I -- "Chưa có tài khoản" --> K["Tạo user ACTIVE + liên kết"] --> R
    R --> L["Cấp phiên, ghi login_history"]
```

## WF-ACC-010 — Tự khóa & xóa tài khoản

| Mục | Nội dung |
|---|---|
| Actor / Trigger | Customer / SCR-ACC-020; Job hoàn tất xóa hằng giờ |
| Input | `type` (LOCK/DELETE), mật khẩu hoặc `stepUpToken` |
| DB changes | LOCK: UPDATE `users` LOCKED (`USER_REQUEST`), revoke sessions, INSERT `verification_tokens` (ACCOUNT_REACTIVATE). DELETE: INSERT `account_closure_requests`, UPDATE `users` PENDING_DELETION; hoàn tất: ẩn danh `users`, DELETE `user_profiles`/`notification_preferences`/`external_identities` |
| Events | `identity.user.locked`, `identity.user.unlocked`, `identity.user.deleted` (canonical spec v2) |
| Liên module | Kiểm tra điều kiện chặn qua service interface MOD-08 PAY, MOD-09 TKT, MOD-10 RSL; module tiêu thụ `identity.user.deleted` tự ẩn danh dữ liệu của mình |
| Failure handling | Service interface của module khác không phản hồi → không cho xóa (fail-closed), trả 503; job ẩn danh lỗi → rollback, chạy lại lần sau |

```mermaid
flowchart TD
    A["User mở SCR-ACC-020"] --> B{"Loại yêu cầu"}
    B -- "Tự khóa" --> C["Xác nhận mật khẩu/OTP"] --> D["LOCKED + revoke phiên + link mở lại"]
    D --> D1["User mở link, nhập mật khẩu"] --> D2["ACTIVE"]
    B -- "Xóa" --> E{"Điều kiện chặn?"}
    E -- Có --> E1["409 ACC_ACCOUNT_DELETION_BLOCKED + danh sách"]
    E -- Không --> F["PENDING_DELETION 14 ngày, email xác nhận"]
    F --> G{"User hủy trong 14 ngày?"}
    G -- Có --> G1["ACTIVE, yêu cầu CANCELLED"]
    G -- Không --> H{"Job: còn điều kiện chặn?"}
    H -- Có --> H1["Giữ PENDING_DELETION, thông báo user"]
    H -- Không --> I["TX: ẩn danh PII + DELETED + outbox identity.user.deleted"]
```

## WF-ACC-011 — Phát hiện đăng nhập bất thường

| Mục | Nội dung |
|---|---|
| Actor / Trigger | Auth service sau khi credential đúng |
| Input | Thiết bị, IP rút gọn, quốc gia ước lượng, lịch sử 30 ngày, số lần sai gần nhất |
| DB changes | INSERT `login_history` (`risk_level`, `risk_signals`); với HIGH: INSERT `otp_challenges` (STEP_UP); khi "Không phải tôi": UPDATE `login_history.user_confirmation`, `sessions` REVOKED |
| Events | `identity.session.suspicious_login_detected` (canonical spec v2) → MOD-14 gửi cảnh báo |
| Failure handling | Không xác định được quốc gia → bỏ qua tín hiệu đó (không chặn đăng nhập); outbox lỗi → relay phát lại |

```mermaid
flowchart TD
    A["Credential đúng"] --> B{"Giới hạn phiên của role"}
    B -- "Vượt, DENY_NEW" --> B1["409 ACC_SESSION_LIMIT_REACHED"]
    B -- "Vượt, REVOKE_OLDEST" --> B2["Thu hồi phiên cũ nhất"] --> C
    B -- "Trong giới hạn" --> C["LoginRiskEvaluator"]
    C -- LOW --> D["Cấp phiên"]
    C -- MEDIUM --> E["Cấp phiên + outbox suspicious_login_detected"]
    C -- HIGH --> F["OTP STEP_UP qua email"]
    F -- "Đúng" --> E
    F -- "Sai/hết hạn" --> F1["Không cấp phiên"]
    E --> G["MOD-14 gửi cảnh báo in-app + email"]
    G --> H{"User phản hồi"}
    H -- "Không phải tôi" --> I["Revoke phiên, gợi ý đổi mật khẩu"]
    H -- "Đúng là tôi" --> J["Ghi CONFIRMED"]
```

## WF-ACC-012 — Chuyển quyền sở hữu tổ chức

| Mục | Nội dung |
|---|---|
| Actor / Trigger | Chủ sở hữu / SCR-ACC-011; người nhận / SCR-ACC-023 |
| DB changes | INSERT `organization_ownership_transfers` PENDING; khi chấp nhận: UPDATE transfer ACCEPTED + `organizations.owner_user_id` (khóa dòng `organizations`) |
| Events | `identity.organization.ownership_transferred` (nội bộ) |
| Hết hạn | Job: PENDING quá 72 giờ → EXPIRED, thông báo cả hai |

```mermaid
flowchart TD
    A["Chủ sở hữu chọn người nhận"] --> B{"Người nhận là Organizer ACTIVE, có 2FA?"}
    B -- Không --> B1["422 ACC_TRANSFER_TARGET_INVALID"]
    B -- Có --> C{"Đã có yêu cầu PENDING?"}
    C -- Có --> C1["409 ACC_TRANSFER_PENDING_EXISTS"]
    C -- Không --> D["Xác nhận OTP STEP_UP"] --> E["PENDING 72 giờ, thông báo người nhận"]
    E --> F{"Phản hồi"}
    F -- "Chấp nhận" --> G["TX: owner_user_id mới + outbox + audit"]
    F -- "Từ chối" --> H["DECLINED"]
    F -- "Chủ sở hữu hủy" --> I["CANCELLED"]
    F -- "Quá 72 giờ" --> J["EXPIRED"]
```

## WF-ACC-013 — Engine phê duyệt 1–2 cấp

| Mục | Nội dung |
|---|---|
| Actor / Trigger | Module sở hữu đối tượng gọi `ApprovalService.requestApproval`; người duyệt dùng hộp phê duyệt của portal (SCR-ACC-027..030) |
| Input | `subjectType`, `subjectId`, `reason`, `Idempotency-Key`; quyết định `{level, decision, reason?}` |
| DB changes | INSERT `approval_requests`, `approval_steps` (cấp 1); quyết định: UPDATE step + request (khóa dòng request), INSERT step cấp 2 nếu cần |
| Events | `identity.approval.requested`, `identity.approval.approved`, `identity.approval.rejected` (canonical spec v2); `identity.approval.step_approved`, `identity.approval.cancelled`, `identity.approval.expired` (nội bộ); WebSocket `approval.inbox_updated` |
| Liên module | Module sở hữu tiêu thụ sự kiện quyết định và tự đổi trạng thái đối tượng (BR-ACC-056) |
| Failure handling | Hai người duyệt đồng thời: khóa dòng, người sau 409 `ACC_APPROVAL_NOT_PENDING`; outbox relay lỗi → phát lại, consumer idempotent |

```mermaid
sequenceDiagram
    participant M as Module sở hữu
    participant AP as ApprovalService
    participant N as MOD-14 Notification
    participant A1 as Người duyệt cấp 1
    participant A2 as Người duyệt cấp 2
    M->>AP: requestApproval (cùng TX đối tượng PENDING_APPROVAL)
    AP->>AP: Tra policy, xác định 1 hay 2 cấp
    AP-)N: identity.approval.requested
    A1->>AP: POST decisions level 1 APPROVED
    AP->>AP: Guard: khác requester, đủ quyền cấp 1
    alt Một cấp
        AP-)M: identity.approval.approved
    else Hai cấp
        AP-)N: identity.approval.step_approved
        A2->>AP: POST decisions level 2
        AP->>AP: Guard: khác requester và người duyệt cấp 1
        AP-)M: identity.approval.approved hoặc rejected
    end
    M->>M: Đổi trạng thái đối tượng (idempotent theo eventId)
```

## WF-ACC-014 — Xử lý tài khoản vi phạm

| Mục | Nội dung |
|---|---|
| Actor / Trigger | Consumer `access.risk.flagged` (MOD-16), `ml.anomaly.detected` (MOD-11); báo cáo tay; Admin xử lý trên SCR-ACC-026 |
| DB changes | INSERT/UPDATE `account_violations` (gộp vào hồ sơ OPEN cùng user + loại); INSERT `processed_events`; khi xử lý: UPDATE violation, (LOCK) theo WF-ACC-008 |
| Events | `identity.violation.resolved` (nội bộ); `identity.user.locked` khi LOCK |
| Failure handling | Sự kiện trùng → bỏ qua theo `processed_events`; user không tồn tại → ghi dead-letter |

```mermaid
flowchart TD
    A["Tín hiệu hoặc báo cáo tay"] --> B{"Đã có hồ sơ OPEN cùng user, loại?"}
    B -- Có --> C["Gộp tín hiệu vào hồ sơ"]
    B -- Không --> D["Tạo hồ sơ OPEN"]
    C --> E["Admin mở hàng chờ"]
    D --> E
    E --> F{"Admin là người báo cáo?"}
    F -- Có --> F1["403 ACC_SELF_ACTION_FORBIDDEN"]
    F -- Không --> G{"Hành động"}
    G -- DISMISS --> H["DISMISSED"]
    G -- WARN --> I["ACTIONED + thông báo qua MOD-14"]
    G -- LOCK --> J["ACTIONED + khóa tài khoản theo WF-ACC-008"]
```

## Luồng chung dùng engine phê duyệt

Các luồng end-to-end sau (đánh số theo đặc tả v2) gọi WF-ACC-013; trạng thái nghiệp vụ của đối tượng do module sở hữu quản lý:

| Luồng | Loại đối tượng phê duyệt | Module sở hữu |
|---|---|---|
| WF02 ([WF-GEN-002](../../07-workflows/wf02-organization-onboarding.md)) | `ORGANIZATION_VERIFICATION` | MOD-01 ACC |
| WF03 ([WF-GEN-003](../../07-workflows/wf03-event-creation-review.md)) | `EVENT_REVIEW` | MOD-02 EVT |
| WF21 ([WF-GEN-021](../../07-workflows/wf21-seat-map-change-after-sale.md)) | `SEAT_MAP_CHANGE` | MOD-03 |
| WF22 ([WF-GEN-022](../../07-workflows/wf22-bulk-reallocation.md)) | `RECOVERY_PLAN` (gồm nâng hạng miễn phí) | MOD-12 |
| WF23 ([WF-GEN-023](../../07-workflows/wf23-event-postpone-cancel.md)) | `EVENT_CANCELLATION`, `REFUND_BATCH` | MOD-02, MOD-08 |
| WF24 ([WF-GEN-024](../../07-workflows/wf24-bulk-refund.md)) | `REFUND_BATCH` | MOD-08 |
| WF25 ([WF-GEN-025](../../07-workflows/wf25-reconciliation-settlement.md)) | `SETTLEMENT` | MOD-08 |
| WF26 ([WF-GEN-026](../../07-workflows/wf26-anomaly-detection.md)) | — (nguồn tín hiệu cho WF-ACC-014) | MOD-11, MOD-16 |

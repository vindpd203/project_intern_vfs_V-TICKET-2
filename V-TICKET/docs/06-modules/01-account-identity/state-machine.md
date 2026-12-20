# State Machines — MOD-01 ACC

> [domain-model.md](../../08-system-design/domain-model.md) không định nghĩa trạng thái cho aggregate Identity; các state machine dưới đây là **đề xuất của module ACC** và được dùng thống nhất trong module.
> Mọi chuyển trạng thái không có trong bảng → `409 ACC_INVALID_STATE_TRANSITION`.

## 1. User (`users.status`)

| Trạng thái | Ý nghĩa | Khởi tạo/Kết thúc |
|---|---|---|
| `PENDING_VERIFICATION` | Đã đăng ký, chưa xác thực email; không có role CUSTOMER | Khởi tạo |
| `ACTIVE` | Hoạt động bình thường | — |
| `LOCKED` | Bị Admin/Super Admin khóa | — |

Bản round 1 không có trạng thái kết thúc; từ spec v2 (FEAT-ACC-021) bổ sung `PENDING_DELETION` và trạng thái kết thúc `DELETED` — xem §8. Khóa tạm do đăng nhập sai là **thuộc tính** `locked_until`, không phải trạng thái.

```mermaid
stateDiagram-v2
    [*] --> PENDING_VERIFICATION : register
    PENDING_VERIFICATION --> ACTIVE : verify_email
    PENDING_VERIFICATION --> LOCKED : lock
    ACTIVE --> LOCKED : lock
    LOCKED --> ACTIVE : unlock
    LOCKED --> PENDING_VERIFICATION : unlock_unverified
```

| Từ | Đến | Actor | Guard | Side effects |
|---|---|---|---|---|
| — | PENDING_VERIFICATION | Guest | BR-ACC-001, BR-ACC-002 | Token EMAIL_VERIFY, `identity.user.registered` |
| PENDING_VERIFICATION | ACTIVE | User (token) | Token hợp lệ (BR-ACC-005) | CUSTOMER hiệu lực, `identity.user.email_verified` |
| PENDING_VERIFICATION, ACTIVE | LOCKED | Admin/SA | BR-ACC-025, BR-ACC-027 | Revoke sessions, `identity.user.locked` |
| LOCKED | ACTIVE | Admin/SA | Lý do; `email_verified_at` khác null | `identity.user.unlocked` |
| LOCKED | PENDING_VERIFICATION | Admin/SA | Lý do; `email_verified_at` null | — |

**Chuyển không hợp lệ:** ACTIVE → PENDING_VERIFICATION (đổi email không làm mất trạng thái ACTIVE — BR-ACC-017); LOCKED → LOCKED (idempotent trả 200, không tạo audit trùng).
**Recovery:** khóa nhầm → mở khóa; người dùng phải đăng nhập lại (phiên cũ đã bị thu hồi, không khôi phục).

## 2. Session (`sessions.status`) và Refresh Token (`refresh_tokens.status`)

```mermaid
stateDiagram-v2
    state "Session" as S {
        [*] --> S_ACTIVE : login
        S_ACTIVE --> S_REVOKED : logout_or_revoke
        S_ACTIVE --> S_EXPIRED : absolute_ttl
    }
    state "RefreshToken" as R {
        [*] --> R_ACTIVE : issue
        R_ACTIVE --> R_ROTATED : refresh
        R_ACTIVE --> R_REVOKED : revoke
        R_ACTIVE --> R_EXPIRED : ttl
        R_ROTATED --> R_REVOKED : reuse_detected
    }
```

| Entity | Từ | Đến | Actor | Guard | Side effects |
|---|---|---|---|---|---|
| Session | — | ACTIVE | Auth service | Credentials (+MFA) hợp lệ | Có thể revoke phiên cũ nhất (BR-ACC-015) |
| Session | ACTIVE | REVOKED | User, Admin (khóa), hệ thống (reset mật khẩu, reuse) | — | `revoked_reason` ∈ {LOGOUT, USER_REVOKED, PASSWORD_RESET, ACCOUNT_LOCKED, REUSE_DETECTED, SESSION_LIMIT, DEVICE_REMOVED}; ngắt WebSocket |
| Session | ACTIVE | EXPIRED | Job | `created_at + 30 ngày` | — |
| RefreshToken | ACTIVE | ROTATED | Auth service | Session ACTIVE | Token con ACTIVE |
| RefreshToken | ROTATED | REVOKED | Auth service | Dùng lại sau 10s (BR-ACC-009) | Revoke cả family + session |
| RefreshToken | ACTIVE | REVOKED/EXPIRED | Session bị revoke / TTL 14 ngày | — | — |

**Kết thúc:** REVOKED, EXPIRED (session/token); không chuyển ngược.

## 3. Organization (`organizations.status`)

```mermaid
stateDiagram-v2
    [*] --> PENDING_VERIFICATION : create
    PENDING_VERIFICATION --> ACTIVE : approve
    PENDING_VERIFICATION --> REJECTED : reject
    REJECTED --> PENDING_VERIFICATION : resubmit
    ACTIVE --> SUSPENDED : suspend
    SUSPENDED --> ACTIVE : reactivate
    ACTIVE --> PENDING_VERIFICATION : change_legal_info
```

| Từ | Đến | Actor | Guard | Side effects |
|---|---|---|---|---|
| — | PENDING_VERIFICATION | Customer | BR-ACC-018, BR-ACC-019 | Member + ORGANIZER, `identity.organization.created` |
| PENDING_VERIFICATION | ACTIVE | Admin/SA | Không là thành viên (SOD-03); spec v2: chỉ khi `approval_requests` loại `ORGANIZATION_VERIFICATION` APPROVED (§9) | `identity.organization.verified` (canonical spec v2) |
| PENDING_VERIFICATION | REJECTED | Admin/SA | Lý do ≥ 20 ký tự; spec v2: khi request phê duyệt REJECTED | Email lý do |
| REJECTED | PENDING_VERIFICATION | Organizer | Đã sửa hồ sơ | Spec v2: tạo `approval_requests` mới |
| ACTIVE | SUSPENDED | Admin/SA | Lý do; không là thành viên | `identity.organization.suspended` (BR-ACC-033) |
| SUSPENDED | ACTIVE | Admin/SA | Lý do | `identity.organization.reactivated` |
| ACTIVE | PENDING_VERIFICATION | Organizer | Đổi `legalName`/`taxCode`; **không có** sự kiện PUBLISHED đang bán | Quyền tạo sự kiện tạm dừng |

**Không hợp lệ:** SUSPENDED → PENDING_VERIFICATION; REJECTED → ACTIVE trực tiếp. Không có trạng thái xóa (dữ liệu tài chính phải giữ).

## 4. Organization Invitation (`organization_invitations.status`)

```mermaid
stateDiagram-v2
    [*] --> PENDING : invite
    PENDING --> ACCEPTED : accept
    PENDING --> DECLINED : decline
    PENDING --> REVOKED : revoke
    PENDING --> EXPIRED : ttl_7d
```

Kết thúc: ACCEPTED, DECLINED, REVOKED, EXPIRED. Guard chấp nhận: BR-ACC-019, BR-ACC-021. Side effect ACCEPTED: tạo member + assignment trong cùng transaction.

## 5. Organization Member (`organization_members.status`)

`ACTIVE` → `REMOVED` (Organizer gỡ, guard BR-ACC-020) | `LEFT` (tự rời, guard BR-ACC-020). Side effect: mọi `role_assignments` scope thuộc tổ chức của user → REVOKED, `identity.role.revoked`. Tái gia nhập = lời mời mới, bản ghi member mới.

**Spec v2 (FEAT-ACC-013, BR-ACC-047):** thêm `ACTIVE` → `SUSPENDED` (Organizer/Admin tạm ngưng, lý do bắt buộc, không áp dụng cho chủ sở hữu) và `SUSPENDED` → `ACTIVE` (kích hoạt lại); `SUSPENDED` → `REMOVED`/`LEFT` hợp lệ. Khi SUSPENDED, assignment **giữ nguyên** nhưng không có hiệu lực (permission guard kiểm tra trạng thái member); side effect: làm mới cache quyền, outbox nội bộ `identity.member.suspended` / `identity.member.reactivated`.

```mermaid
stateDiagram-v2
    [*] --> ACTIVE : join
    ACTIVE --> SUSPENDED : suspend
    SUSPENDED --> ACTIVE : reactivate
    ACTIVE --> REMOVED : remove
    ACTIVE --> LEFT : leave
    SUSPENDED --> REMOVED : remove
    SUSPENDED --> LEFT : leave
```

## 6. Role Assignment Request (`role_assignment_requests.status`) — SOD-04

> Spec v2: `role_assignment_requests` là **đối tượng** của engine phê duyệt (loại `ROLE_ASSIGNMENT`); chuyển APPROVED/REJECTED/EXPIRED/CANCELLED xảy ra cùng transaction với quyết định của `approval_requests` tương ứng (§9). Bảng chuyển trạng thái dưới đây giữ nguyên.

```mermaid
stateDiagram-v2
    [*] --> PENDING_APPROVAL : request
    PENDING_APPROVAL --> APPROVED : approve
    PENDING_APPROVAL --> REJECTED : reject
    PENDING_APPROVAL --> EXPIRED : ttl_72h
    PENDING_APPROVAL --> CANCELLED : requester_cancel
```

| Từ | Đến | Actor | Guard | Side effects |
|---|---|---|---|---|
| PENDING_APPROVAL | APPROVED | SA ≠ requester, ≠ target | BR-ACC-022, BR-ACC-024, BR-ACC-025 | Tạo/thu hồi assignment, outbox |
| PENDING_APPROVAL | REJECTED | SA ≠ requester, ≠ target | Lý do | Thông báo requester |
| PENDING_APPROVAL | EXPIRED | Job | `created_at + 72h` | Thông báo |
| PENDING_APPROVAL | CANCELLED | Requester | — | — |

## 7. Role Assignment (`role_assignments.status`)

`ACTIVE` → `REVOKED` (thu hồi thủ công, gỡ thành viên) | `EXPIRED` (quá `expires_at`, BR-ACC-026). Kết thúc: REVOKED, EXPIRED. Thay đổi scope = thu hồi + tạo mới (không UPDATE scope) để audit rõ ràng. Spec v2: đổi ràng buộc tài nguyên (`resource_type`/`resource_ids`) cũng là thu hồi + tạo mới; REVOKED ghi `revoked_by/revoked_at/revoke_reason` (BR-ACC-050).

## 8. User — bổ sung spec v2 (tự khóa, xóa tài khoản)

FEAT-ACC-021 thêm `PENDING_DELETION` (đang trong thời gian chờ 14 ngày) và trạng thái kết thúc `DELETED` (PII đã ẩn danh). Tự khóa dùng lại `LOCKED` với `lock_reason_code=USER_REQUEST`.

```mermaid
stateDiagram-v2
    ACTIVE --> LOCKED : self_lock
    LOCKED --> ACTIVE : self_reactivate
    ACTIVE --> PENDING_DELETION : request_delete
    PENDING_DELETION --> ACTIVE : cancel_delete
    PENDING_DELETION --> DELETED : cooling_period_elapsed
    DELETED --> [*]
```

| Từ | Đến | Actor | Guard | Side effects |
|---|---|---|---|---|
| ACTIVE | LOCKED | User (chính mình) | Nhập lại mật khẩu/OTP (BR-ACC-041) | `lock_reason_code=USER_REQUEST`, revoke mọi phiên, token ACCOUNT_REACTIVATE, `identity.user.locked` |
| LOCKED | ACTIVE | User (token mở lại) | `lock_reason_code=USER_REQUEST` (khóa do Admin/vi phạm không mở được bằng luồng này) | `identity.user.unlocked` |
| ACTIVE | PENDING_DELETION | User | Không có điều kiện chặn (BR-ACC-042); không có yêu cầu đang chờ | `account_closure_requests` PENDING, revoke phiên khác |
| PENDING_DELETION | ACTIVE | User | Trong 14 ngày | Yêu cầu CANCELLED |
| PENDING_DELETION | DELETED | Job | Hết 14 ngày, kiểm lại điều kiện chặn thành công | Ẩn danh PII, xóa `user_profiles`/`notification_preferences`/`external_identities`, yêu cầu COMPLETED, `identity.user.deleted` |

**Không hợp lệ:** DELETED → bất kỳ (kết thúc, email cũ có thể đăng ký tài khoản mới); LOCKED (do Admin) → PENDING_DELETION. **Recovery:** job ẩn danh lỗi giữa chừng → transaction rollback, job chạy lại; nếu điều kiện chặn xuất hiện lại khi hết hạn → giữ `PENDING_DELETION` và thông báo user.

## 9. Approval Request (`approval_requests.status`) và Approval Step (`approval_steps.decision`)

```mermaid
stateDiagram-v2
    [*] --> PENDING : request_approval
    PENDING --> PENDING : level1_approved_two_level
    PENDING --> APPROVED : final_level_approved
    PENDING --> REJECTED : any_level_rejected
    PENDING --> CANCELLED : requester_cancel
    PENDING --> EXPIRED : ttl_elapsed
    APPROVED --> [*]
    REJECTED --> [*]
    CANCELLED --> [*]
    EXPIRED --> [*]
```

| Từ | Đến | Actor | Guard | Side effects |
|---|---|---|---|---|
| — | PENDING | Module sở hữu đối tượng (qua `ApprovalService`) | Policy ACTIVE, không có request PENDING khác cho đối tượng (BR-ACC-052) | Step cấp 1, `identity.approval.requested`, WebSocket `approval.inbox_updated` |
| PENDING | PENDING (`current_level` 1 → 2) | Người duyệt cấp 1 | ≠ requester (BR-ACC-053); có permission cấp 1 trong scope | Step cấp 2, `identity.approval.step_approved` (nội bộ) |
| PENDING | APPROVED | Người duyệt cấp cuối | ≠ requester, ≠ người duyệt cấp trước | `identity.approval.approved`; đối tượng ACC cập nhật cùng transaction |
| PENDING | REJECTED | Người duyệt bất kỳ cấp | Lý do 10..1000 ký tự (BR-ACC-055) | `identity.approval.rejected` |
| PENDING | CANCELLED | Requester hoặc module sở hữu (`cancelForSubject`) | — | `identity.approval.cancelled` (nội bộ) |
| PENDING | EXPIRED | Job | `now() > expires_at` | `identity.approval.expired` (nội bộ) |

Approval step: `decision` NULL (chờ) → `APPROVED` | `REJECTED`; không đổi sau khi có giá trị. Request kết thúc khi còn step chờ → step giữ NULL (không bị quyết định). **Không hợp lệ:** mọi chuyển từ trạng thái kết thúc → 409 `ACC_APPROVAL_NOT_PENDING` (hoặc 410 `ACC_APPROVAL_EXPIRED`). **Recovery:** sự kiện quyết định nằm trong outbox cùng transaction; relay lỗi → phát lại, consumer idempotent theo `eventId`.

## 10. Organization Ownership Transfer (`organization_ownership_transfers.status`)

```mermaid
stateDiagram-v2
    [*] --> PENDING : initiate
    PENDING --> ACCEPTED : accept
    PENDING --> DECLINED : decline
    PENDING --> CANCELLED : owner_cancel
    PENDING --> EXPIRED : ttl_72h
```

Guard khởi tạo: BR-ACC-046 (người nhận là Organizer ACTIVE, cả hai bật 2FA, step-up OTP, một yêu cầu PENDING/tổ chức). Side effect ACCEPTED: `organizations.owner_user_id` đổi, `identity.organization.ownership_transferred`. Chủ sở hữu bị khóa/xóa trong lúc chờ → yêu cầu CANCELLED. Kết thúc: ACCEPTED, DECLINED, CANCELLED, EXPIRED.

## 11. Account Violation (`account_violations.status`) và Account Closure Request

```mermaid
stateDiagram-v2
    [*] --> OPEN : report_or_signal
    OPEN --> OPEN : merge_signal
    OPEN --> ACTIONED : warn_or_lock
    OPEN --> DISMISSED : dismiss
```

Violation: guard xử lý BR-ACC-051 (người xử lý ≠ người báo cáo, lý do bắt buộc); `ACTIONED` với `LOCK` gọi luồng khóa §1; kết thúc ACTIONED, DISMISSED (tín hiệu mới sau đó tạo hồ sơ mới). Account closure request (`account_closure_requests.status`): `PENDING` → `COMPLETED` (job hoàn tất xóa, hoặc tự khóa hoàn tất ngay) | `CANCELLED` (user hủy trong 14 ngày); kết thúc COMPLETED, CANCELLED.

# Dependencies — MOD-01 ACC

> Tổng quan liên module: [module-dependencies.md](../module-dependencies.md). ACC là module **nền** (nhóm A, Phase 1) — không phụ thuộc nghiệp vụ vào module nào ngoài EVT (thông tin lịch suất diễn) và hạ tầng. Spec v2 bổ sung: ACC sở hữu **engine phê duyệt dùng chung** (§V.4) mà nhiều module gọi vào; kiểm tra điều kiện chặn khi xóa tài khoản qua service interface của MOD-08/09/10; nhận tín hiệu vi phạm từ MOD-16/MOD-11.

## 1. Sơ đồ

```mermaid
flowchart LR
    subgraph Upstream
        OPS["MOD-14 OPS: email adapter, secret/KMS, job runner, Redis (chờ PoC-01)"]
        SK["Shared kernel: audit_logs, outbox_messages"]
        EVT["MOD-02 EVT: venue/event/performance (scope, end_at)"]
    end
    ACC(("MOD-01 ACC"))
    subgraph Downstream
        ALL["Mọi module: AuthGuard + effective permissions"]
        SUBJ["MOD-02, 03, 07, 08, 12: đối tượng phê duyệt"]
        NC["MOD-14 Notification Center: tùy chọn thông báo, cảnh báo"]
        EVT2["MOD-02 EVT: trạng thái tổ chức"]
        BKG["MOD-04 BKG / MOD-05 WRM: user locked"]
        TKT["MOD-09 TKT: STAFF assignment"]
        SSA["MOD-06 SSA / MOD-18 REC: accessibilityNeeds"]
        WS["WebSocket gateway: ngắt phiên"]
    end
    OPS --> ACC
    SK --> ACC
    EVT -- "sync: IdentityScopeResolver" --> ACC
    ACC -- "sync: IdentityQueryService" --> ALL
    ACC -- "async: identity.organization.*" --> EVT2
    ACC -- "async: identity.user.locked" --> BKG
    ACC -- "async: identity.role.assigned / revoked" --> TKT
    ACC -- "sync: profile (có đồng ý)" --> SSA
    ACC -- "async: identity.session.revoked" --> WS
    SUBJ -- "sync: ApprovalService.requestApproval" --> ACC
    ACC -- "async: identity.approval.*" --> SUBJ
    ACC -- "sync: getNotificationPreferences" --> NC
    ACC -- "async: identity.session.suspicious_login_detected" --> NC
    RISK["MOD-16 FAE / MOD-11 AIM"] -- "async: access.risk.flagged / ml.anomaly.detected" --> ACC
    PAYTK["MOD-08 PAY / MOD-09 TKT / MOD-10 RSL"] -- "sync: điều kiện chặn xóa tài khoản" --> ACC
```

## 2. Upstream

| Nguồn | Dữ liệu cần | Kiểu | Khi lỗi | Fallback |
|---|---|---|---|---|
| MOD-14 OPS — email adapter | Gửi email xác thực, reset, lời mời, cảnh báo | Async (outbox) | Email chậm/không gửi | Outbox retry + dead-letter; user bấm gửi lại; nghiệp vụ không bị chặn |
| MOD-14 OPS — secret manager/KMS | Khóa ký JWT (ES256), khóa mã hóa TOTP secret | Sync lúc khởi động + xoay khóa | Không ký được token → đăng nhập lỗi 503 | Giữ ≥ 2 khóa (`kid` hiện tại + trước) trong bộ nhớ |
| MOD-14 OPS — job runner | Hết hạn token/assignment/lời mời/yêu cầu | Async định kỳ 5 phút | Job trễ | Mọi kiểm tra hạn đều so `expires_at` lúc đọc → job chỉ là dọn dẹp, không ảnh hưởng đúng/sai |
| Redis (nếu ADR-008 chấp thuận) | Rate limit, cache quyền | Sync | Redis down | Fallback rate limit in-process (chặt hơn), cache quyền in-process TTL 60s |
| Shared kernel | `audit_logs`, `outbox_messages` | Sync, cùng transaction | DB lỗi → cả transaction rollback | — |
| MOD-02 EVT | Venue/event/performance thuộc tổ chức nào; `end_at` của performance | Sync (service interface) | EVT lỗi → không gán được STAFF | 503, thử lại; không gán khi không xác minh được scope |
| MOD-02 EVT (events) | `catalog.event.postponed`, `catalog.performance.cancelled`, `catalog.event.completed` | Async | Consumer trễ | Idempotent theo `eventId`; hạn cũ vẫn an toàn (dài hơn tối đa đến khi xử lý) |
| MOD-14 Notification Center (spec v2) | Chuyển phát OTP (SMS mô phỏng, email), cảnh báo bảo mật, thông báo người duyệt | Async (outbox) | OTP/cảnh báo chậm | Retry + dead-letter; user gửi lại OTP sau 60s; đăng nhập rủi ro HIGH không cấp phiên cho đến khi OTP được xác minh |
| IdP Google (bên ngoài; Phase 1: IdP giả lập sandbox) | OIDC authorization code + PKCE, `email_verified` | Sync (HTTP, timeout) | IdP lỗi/timeout | 502 `ACC_OAUTH_PROVIDER_ERROR`; đăng nhập mật khẩu/SĐT vẫn hoạt động |
| MOD-08 PAY, MOD-09 TKT, MOD-10 RSL (spec v2) | Điều kiện chặn xóa tài khoản: hoàn tiền/giao dịch đang xử lý, số dư ví, vé chưa diễn ra, listing đang mở | Sync (service interface) | Module không phản hồi | Fail-closed: không cho xóa (503), thử lại sau; ở Phase 1 các module này chưa có dữ liệu → kiểm tra trả rỗng |
| MOD-16 FAE, MOD-11 AIM (spec v2) | `access.risk.flagged`, `ml.anomaly.detected` (nguồn hồ sơ vi phạm) | Async | Consumer trễ | Idempotent qua `processed_events`; báo cáo tay vẫn dùng được; nguồn tự động có khi MOD-16 (Phase 4), MOD-11 (Phase 5) hoạt động |
| Module sở hữu đối tượng phê duyệt (spec v2) | `ApprovalSubjectPort`: `locate` (chỉ đọc tổ chức sở hữu để ACC kiểm quyền trước) rồi `submit` (kiểm tra trạng thái, khóa, tóm tắt) | Sync in-process | Port lỗi | Không tạo request (422/409), không quyết định (503) |

## 3. Downstream

| Bên tiêu thụ | Dữ liệu cung cấp | Kiểu | Ảnh hưởng khi ACC lỗi |
|---|---|---|---|
| Mọi module (guard) | Xác minh JWT (chữ ký cục bộ, không gọi ACC), effective permissions | Sync in-process | JWT vẫn xác minh được bằng public key; effective permissions dùng cache ≤ 60s; quá hạn cache + ACC lỗi → **fail-closed** (403) với API ghi, đọc công khai vẫn chạy |
| MOD-02 EVT | Trạng thái tổ chức, membership | Sync + async | Không tạo/nộp sự kiện mới |
| MOD-04 BKG, MOD-05 WRM | `identity.user.locked`; guard CUSTOMER (email đã xác thực) | Async + sync | Hold/queue không bị ảnh hưởng ngoài guard |
| MOD-09 TKT | STAFF assignment (scope, hạn) | Async + sync | Staff không đăng nhập được app soát vé (`/staff`) — rủi ro vận hành tại cổng; giảm thiểu: cache assignment trên thiết bị soát vé (thiết kế của TKT) |
| MOD-06 SSA, MOD-18 REC | `accessibilityNeeds` | Sync | Gợi ý ghế không ưu tiên tiếp cận |
| MOD-20 TTM | Audit + domain events `identity.*`; ACC tham chiếu API tra cứu audit của MOD-20 (`GET /ttm/audit-trail`) cho nhật ký hoạt động người dùng | Async | — |
| MOD-02 EVT, MOD-03, MOD-07, MOD-08, MOD-12 (spec v2) | Engine phê duyệt (`ApprovalService`, `identity.approval.requested/approved/rejected`, nội bộ `cancelled/expired`) | Sync in-process + async | Không gửi được yêu cầu phê duyệt → đối tượng không vào trạng thái chờ duyệt (cùng transaction); quyết định trễ do outbox → đối tượng ở trạng thái chờ lâu hơn |
| MOD-14 Notification Center (spec v2) | `notification_preferences` (đọc qua `IdentityQueryService`), `identity.session.suspicious_login_detected`, `identity.approval.requested` | Sync + async | Lỗi đọc tùy chọn → MOD-14 dùng mặc định (chỉ gửi loại bắt buộc) |
| MOD-06 SSA, MOD-18 REC, MOD-11 AIM, MOD-12 RCV (spec v2) | `user_profiles` (sở thích, vị trí ghế yêu thích, nhu cầu tiếp cận có đồng ý) | Sync | Gợi ý không cá nhân hóa |
| Mọi module giữ dữ liệu cá nhân (spec v2) | `identity.user.deleted` | Async | Ẩn danh hóa phía module trễ; idempotent |

## 4. Events

| Hướng | Event | Ghi chú |
|---|---|---|
| Publish | `identity.user.registered`, `identity.user.locked`, `identity.role.assigned`, `identity.organization.created` | Canonical |
| Publish (canonical spec v2) | `identity.user.deleted` | Ẩn danh hóa tài khoản theo yêu cầu ([data-lifecycle §3](../../09-database/data-lifecycle.md#3-ẩn-danh-hóa-pii)); consumer REC, AIM |
| Publish (canonical spec v2) | `identity.organization.verified`, `identity.approval.requested`, `identity.approval.approved`, `identity.approval.rejected`, `identity.session.suspicious_login_detected` | `identity.organization.verified` chuyển từ nội bộ sang canonical; consumer xem [api-specification.md §Events](api-specification.md) |
| Publish (nội bộ module, spec v2) | `identity.approval.step_approved`, `identity.approval.cancelled`, `identity.approval.expired`, `identity.organization.ownership_transferred`, `identity.member.suspended`, `identity.member.reactivated`, `identity.profile.preferences_updated`, `identity.notification_preferences.updated`, `identity.role_permission.changed`, `identity.violation.resolved` | Đề nghị bổ sung vào [domain-events.md](../../10-api/domain-events.md) |
| WebSocket (spec v2) | `approval.inbox_updated` | Badge hộp phê duyệt; đề nghị bổ sung vào [websocket-events.md](../../10-api/websocket-events.md) |
| Publish (nội bộ module) | `identity.user.email_verified`, `identity.user.unlocked`, `identity.role.revoked`, `identity.organization.suspended`, `identity.organization.reactivated`, `identity.session.revoked` | Cùng format `<context>.<aggregate>.<past_verb>` |
| Consume | `catalog.event.postponed`, `catalog.performance.cancelled`, `catalog.event.completed` | BR-ACC-026 |
| Consume (spec v2) | `access.risk.flagged` (MOD-16), `ml.anomaly.detected` (MOD-11) | BR-ACC-051, idempotent qua `processed_events` |

## 5. Failure propagation

| Sự cố | Lan truyền | Biện pháp chặn |
|---|---|---|
| ACC/DB chậm lúc mở bán | Refresh chậm → client 401 → mất hold? | Hold thuộc BKG, không gắn với access token; client refresh trước hạn 60s; refresh có rate limit riêng |
| Khóa ký JWT bị lộ | Toàn bộ phiên | Xoay `kid`, revoke mọi refresh token, buộc đăng nhập lại — runbook trong [authentication-security.md](../../15-security/authentication-security.md) |
| Outbox relay dừng | EVT không biết tổ chức bị đình chỉ; TKT không biết assignment mới | Guard đồng bộ vẫn đọc trạng thái nguồn (ACC) cho thao tác ghi; giám sát độ trễ outbox (MOD-14) |
| Outbox relay dừng (spec v2, phê duyệt) | Module sở hữu không nhận `identity.approval.approved` → đối tượng kẹt ở chờ duyệt | Request đã APPROVED trong DB; relay phát lại khi phục hồi; MOD-14 giám sát độ trễ outbox; UI hộp phê duyệt hiển thị trạng thái request từ ACC |
| Notification Center lỗi (spec v2) | OTP không tới, cảnh báo đăng nhập bất thường trễ | Không cấp phiên cho rủi ro HIGH khi chưa xác minh OTP (fail-closed); đăng nhập mật khẩu thường không bị chặn |

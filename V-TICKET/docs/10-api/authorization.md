# Authorization — V-TICKET 2.0 API

> Cách API thực thi phân quyền có phạm vi (scoped RBAC) cho 10 role, 473 mã permission (465 còn hiệu lực, 8 Deprecated) (20 module, đánh số theo đặc tả v2) và engine phê duyệt chung của MOD-01. Trạng thái: `⬜ Not Started (Planned)`.
> Định nghĩa gốc: [role-overview](../05-roles-permissions/role-overview.md) (role, scope, SoD, quy ước permission), [permission-matrix](../05-roles-permissions/permission-matrix.md) (ma trận PERM × role), [authorization-security](../15-security/authorization-security.md) (cơ chế thực thi, break-glass, kiểm thử). Tài liệu này chỉ mô tả **phần nhìn thấy ở API**; khi mâu thuẫn, tài liệu gốc ở 05/15 thắng.

## 1. Mô hình

| Thành phần | Quy ước |
|---|---|
| Role | 10 role: `GUEST`, `CUSTOMER`, `ORGANIZER`, `VENUE_MANAGER`, `STAFF`, `ACCOUNTANT`, `OPERATOR`, `ANALYST`, `ADMIN`, `SUPER_ADMIN` |
| Assignment | `role_assignments(user_id, role, scope_type, scope_id, granted_by, granted_at, expires_at)`; `CUSTOMER` gán ngầm khi email đã xác minh; `GUEST` không có assignment |
| Scope | `PLATFORM`, `ORGANIZATION`, `VENUE`, `EVENT`, `PERFORMANCE` |
| Permission code | `<resource>.<action>[.<scope>]` (ví dụ `booking.read.own`, `refund.approve`); ID `PERM-<CODE>-NNN` định nghĩa ở `roles-permissions.md` của module sở hữu resource |
| Nguồn quyền lúc runtime | Middleware nạp assignment theo `sub` của JWT — **Current:** `requireUser` → `authenticate()` đọc user + role `ACTIVE` từ DB mỗi request, chưa cache (cache ngắn, xóa khi `identity.role.assigned`/`identity.role.revoked`); token **không** chứa permission ([authentication §3](authentication.md#3-access-token-jwt)) |
| Hiển thị phía FE | `GET /me/permissions` (API-ACC-042) trả `[{code, scopeType, scopeId}]`, cache ≤ 60 s — chỉ để ẩn/hiện UI, server vẫn kiểm mọi request |

Số permission theo module (đếm ID `PERM-<CODE>-NNN` phân biệt trong `roles-permissions.md` của từng module, thứ tự MOD-01..20; gồm 9 permission Deprecated: PERM-BKG-009, PERM-PRC-011..015, 017..019):

| ACC | EVT | MAP | BKG | WRM | SSA | PRC | PAY | TKT | RSL | AIM | RCV | LAB | OPS | GSO | FAE | FRG | REC | TWN | TTM | Tổng |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 56 | 37 | 16 | 21 | 13 | 10 | 30 | 35 | 32 | 23 | 25 | 32 | 15 | 14 | 19 | 30 | 11 | 14 | 15 | 25 | 473 |

## 2. Chuỗi kiểm tra cho mỗi request

```mermaid
flowchart TD
    A["Request /api/v1/..."] --> B{"Route công khai?"}
    B -- "Có" --> F["Business rule / state guard"]
    B -- "Không" --> C{"JWT hợp lệ, phiên còn hiệu lực?"}
    C -- "Không" --> E401["401 (ACC_* hoặc GEN)"]
    C -- "Có" --> D{"Có permission yêu cầu, assignment chưa hết hạn?"}
    D -- "Không" --> E403["403 GEN_FORBIDDEN"]
    D -- "Có" --> S{"Tài nguyên trong scope (lọc trong câu truy vấn)?"}
    S -- "Không" --> E404["404 GEN_NOT_FOUND"]
    S -- "Có" --> F
    F -- "Vi phạm" --> E409["409 / 422 mã nghiệp vụ"]
    F -- "Hợp lệ" --> I{"Invariant DB (INV-001..015)"}
    I -- "Vi phạm" --> E409b["409"]
    I -- "Hợp lệ" --> OK["2xx + audit nếu là hành động nhạy cảm"]
```

| Bước | Thực thi | Lỗi API |
|---|---|---|
| 1. Authentication | Middleware JWT. **Current:** `requireUser` gắn theo route (opt-in), **chưa** deny-by-default. Proposed: mỗi router khai báo route công khai tường minh; test liệt kê route Express so với `security` của OpenAPI, route Bearer thiếu `requireUser` làm test fail (SEC-008) | 401 |
| 2. Permission | Proposed: middleware `requirePermission('<code>', scopeResolver)` (Express, `shared/presentation/http`) đặt sau `requireUser`; route nghiệp vụ thiếu cả permission lẫn khai báo công khai làm fail cùng test SEC-008. **Current:** chưa có (MOD-01 chỉ có `/me`, scope Own) | 403 `GEN_FORBIDDEN` |
| 3. Scope | Use case truyền scope xuống repository; `WHERE` theo `user_id`/`organization_id`/assignment | 404 `GEN_NOT_FOUND` hoặc `<CODE>_<RESOURCE>_NOT_FOUND` của module (không phân biệt "không tồn tại" và "không thuộc phạm vi") |
| 4. Business rule / state | Domain | 409 / 422 mã module |
| 5. Invariant | Domain + constraint DB ([constraints](../09-database/constraints.md)) | 409 |
| 6. Audit | `audit_logs` cho hành động trong danh mục, kể cả bị từ chối ở bước 2–3 nếu nhạy cảm ([audit-logging](../15-security/audit-logging.md)) | — |

### 2.1. Quy tắc 404 / 403 (MT-11)

Chốt tại [permission-matrix §4 MT-11](../05-roles-permissions/permission-matrix.md#41-mt-01mt-11-bản-tổng-hợp-đầu-20122026) và [access-control §4.1](../05-roles-permissions/access-control.md#41-theo-giá-trị-ô):

| Tình huống | HTTP | Mã |
|---|---|---|
| Đối tượng **ngoài scope** của người gọi (Own, Organization, Venue…), với mọi role | 404 | `GEN_NOT_FOUND` hoặc mã `<CODE>_<RESOURCE>_NOT_FOUND` của module (ví dụ `BKG_HOLD_NOT_FOUND`, `BKG_PERFORMANCE_NOT_FOUND`, `FRG_PERFORMANCE_NOT_FOUND`, `PAY_NOT_FOUND`) — không lộ sự tồn tại |
| Đối tượng **trong scope** (nhìn thấy được) nhưng role không có permission cho hành động | 403 | `GEN_FORBIDDEN` hoặc mã module cùng nghĩa: `ACC_FORBIDDEN`, `AIM_FORBIDDEN`, `MAP_FORBIDDEN`, `PAY_FORBIDDEN`, `RSL_FORBIDDEN`, `TKT_FORBIDDEN`, `WRM_FORBIDDEN`, `LAB_PERMISSION_DENIED`, `TWN_PERMISSION_DENIED` và nhóm `*_FORBIDDEN_SCOPE` (`BKG_`, `FAE_`, `FRG_`, `PRC_`, `RCV_`, `REC_`, `TTM_`) |
| STAFF quét vé ngoài assignment còn hiệu lực (ô `Assigned`) | 403 | `TKT_ASSIGNMENT_INACTIVE` — assignment hết hạn là thiếu quyền; vé do khách xuất trình nên không cần che sự tồn tại |
| Vi phạm SoD, tự duyệt, loại thao tác bị cấm cho role | 403 | Mã nghiệp vụ riêng (§4) |

Tên `*_FORBIDDEN_SCOPE` được giữ vì đã công bố trong module, nhưng **ý nghĩa** là "trong scope, thiếu quyền hành động/trường" — không bao giờ dùng cho đối tượng ngoài scope ([error-codes §4.3](error-codes.md#43-thiếu-quyền-forbidden--quy-tắc-404403)).

## 3. Portal, nhóm route và scope

Sáu portal của đặc tả v2 ([role-overview §1.1](../05-roles-permissions/role-overview.md#11-portal-theo-role-đặc-tả-viii), quyết định D14). Route UI và đường dẫn API là **hai hệ độc lập**: tiền tố route UI chỉ tổ chức giao diện; API giữ đường dẫn theo tài nguyên (`/api/v1/...`) và **quyền thật luôn do permission + scope quyết định ở backend**, không do tiền tố.

| Portal | Route UI | Role chính | Scope áp dụng ở API | Ví dụ API |
|---|---|---|---|---|
| Customer | `/` (`/events`, `/checkout`, `/me/...`, `/resale/...`) | GUEST, CUSTOMER | Công khai hoặc Own (`user_id = sub`) | `GET /orders/{orderId}` của người khác → 404 |
| Organizer | `/organizer/...` (`/organizer/studio/...`, `/organizer/twin/...`) | ORGANIZER, VENUE_MANAGER | Organization / Venue, suy ra từ dữ liệu (`performances → events.organization_id`), không tin `organizationId` trong body | Organizer X sửa suất diễn của tổ chức Y → 404 |
| Staff | `/staff/...` | STAFF | Assigned (`staff_assignments` còn hiệu lực: performance + gate) | Quét vé ở cổng không được phân công → 403 `TKT_ASSIGNMENT_INACTIVE` |
| Finance | `/finance/...` (`/finance/simulation`, `/finance/timeline`) | ACCOUNTANT | Organization / Platform | Đối soát, quyết toán, duyệt bước tài chính qua API-ACC-077 |
| Operations Center | `/ops/...` (`/ops/analytics`, `/ops/simulation`, `/ops/lab`, `/ops/incidents`, `/ops/optimization`, `/ops/timeline`, `/ops/system/...`, `/ops/fairness`) | OPERATOR, ANALYST | Platform (ANALYST: chỉ phân tích/mô phỏng theo permission) | Force-release hold, block ghế sự cố, dataset ML |
| Admin | `/admin/...` (`/admin/audit`, `/admin/simulation`, `/admin/fairness`) | ADMIN, SUPER_ADMIN | Platform (ADMIN giới hạn) | Khóa người dùng, duyệt sự kiện, `/admin/approval-policies`, break-glass |
| — (không có UI) | — | Service account `svc-ml-pipeline` | Chỉ PERM-AIM-017 | `/internal/ml/*` |

Route UI cũ `/studio`, `/analytics`, `/simulation`, `/lab`, `/ops/time-machine`, `/admin/audit-trail`, `/ops/system-health`, `/ops/jobs` đã bỏ (D14). Hộp phê duyệt dùng chung một API (API-ACC-075 `view=TO_DECIDE`) ở mọi portal; tham số `portal` chỉ lọc danh sách.

Thao tác hàng loạt kiểm scope **từng phần tử** (Organizer chặn 200 ghế → mọi `performance_seat` phải thuộc performance của tổ chức mình; một phần tử sai → từ chối toàn bộ, trả danh sách ID lỗi).

## 4. Engine phê duyệt và Separation of Duties

Đặc tả v2 (§V.4) giao một **engine phê duyệt chung** cho MOD-01 ACC (`approval_policies`, `approval_requests`, `approval_steps`). Module nghiệp vụ tạo request cho đối tượng của mình, giữ trạng thái `PENDING_APPROVAL` của đối tượng và phản ứng với event kết quả (BR-ACC-056); bảng duyệt riêng của module chỉ còn tham chiếu `approval_request_id` (D10). Ngoại lệ vận hành: chế độ `MANUAL_APPROVAL` của MOD-15 GSO là bước xác nhận vận hành, không phải approval request.

| API | Endpoint | Permission | Ghi chú |
|---|---|---|---|
| API-ACC-074 | `POST /approvals` | PERM-ACC-053 `approval.request` | **Bắt buộc `Idempotency-Key`**; body `{subjectType, subjectId, reason}`; lỗi 422 `ACC_APPROVAL_POLICY_NOT_FOUND`, 409 `ACC_APPROVAL_SUBJECT_INVALID_STATE` / `ACC_APPROVAL_ALREADY_PENDING`; phát `identity.approval.requested` |
| API-ACC-075 | `GET /approvals` | PERM-ACC-051 `approval.read` | `view=TO_DECIDE\|MINE\|HISTORY`, lọc `portal`, `subjectType`, `status`…; chỉ trả request trong scope người gọi |
| API-ACC-076 | `GET /approvals/{approvalRequestId}` | PERM-ACC-051 | Ngoài scope → 404 |
| API-ACC-077 | `POST /approvals/{approvalRequestId}/decisions` | PERM-ACC-052 `approval.decide` + permission đủ tư cách của module (§4.1) | Body `{level, decision, reason?, stepUpToken?}`; từ chối bắt buộc lý do 10..1000 ký tự; phát `identity.approval.approved` / `rejected` (bước trung gian: `identity.approval.step_approved`, nội bộ) |
| API-ACC-078 | `POST /approvals/{approvalRequestId}/cancel` | PERM-ACC-054 `approval.cancel.own` | Chỉ người yêu cầu, khi còn `PENDING` |
| API-ACC-079 | `GET /admin/approval-policies` | PERM-ACC-055 `approval_policy.read` | Số cấp, permission duyệt, ngưỡng 2 cấp, TTL, `highRisk` |
| API-ACC-080 | `PUT /admin/approval-policies/{subjectType}` | PERM-ACC-056 `approval_policy.configure` | `If-Match` + `stepUpToken`; loại `high_risk` không thể hạ xuống 1 cấp (BR-ACC-054) |

Thay thế: API-ACC-025 (duyệt tổ chức), API-ACC-034/035 (duyệt/từ chối gán role đặc quyền) và các endpoint duyệt riêng của module đã **Deprecated (ADR-014) → API-ACC-077** ([api-overview](api-overview.md)). Event: `identity.approval.requested/approved/rejected` là canonical ([domain-events](domain-events.md)); `cancelled`, `expired`, `step_approved` là nội bộ MOD-01. WS `approval.inbox_updated` cập nhật badge hộp phê duyệt ([websocket-events §3.1](websocket-events.md#31-mod-01-acc--account--identity)).

| Quy tắc engine | Hành vi API | Lỗi |
|---|---|---|
| Người yêu cầu ≠ người duyệt, kiểm theo `user_id` kể cả khi một người giữ nhiều role (BR-ACC-053, SOD-08) | API-ACC-077 | 403 `ACC_APPROVAL_SELF_DECISION` |
| Một người không quyết định hai bước của cùng request (SOD-08) | API-ACC-077 | 403 `ACC_APPROVAL_DUPLICATE_APPROVER` |
| Người duyệt phải có permission đủ tư cách cho cấp hiện tại trong scope của đối tượng | API-ACC-077 | 403 `ACC_APPROVAL_LEVEL_NOT_AUTHORIZED`; xung đột lợi ích (thành viên tổ chức sở hữu) → 403 `ACC_CONFLICT_OF_INTEREST` |
| Duyệt hai cấp cho nghiệp vụ rủi ro cao (BR-ACC-054, SOD-09) | `levelCount` = 2 | — |
| Hết hạn: TTL mặc định 72 giờ (BR-ACC-055, đề xuất) | Request → `EXPIRED`, phát `identity.approval.expired` (nội bộ) | 410 `ACC_APPROVAL_EXPIRED`; quyết định request không còn `PENDING` → 409 `ACC_APPROVAL_NOT_PENDING` |
| Step-up khi policy yêu cầu (hoàn tiền vượt ngưỡng, quyết toán, recovery plan, compensation, gán role nền tảng) | `stepUpToken` ([authentication §5](authentication.md#5-2fa-và-step-up)) | 403 `ACC_STEP_UP_REQUIRED` |
| Lịch sử phê duyệt bất biến | Không có API sửa/xóa `approval_steps` | — |

### 4.1. Registry loại subject phê duyệt (D9)

`subjectType` hợp lệ ở API-ACC-074/080 là đúng 21 giá trị của BR-ACC-052. Bảng đầy đủ (module sở hữu, người yêu cầu, người duyệt mặc định, permission đủ tư cách) ở [role-overview §7](../05-roles-permissions/role-overview.md#7-engine-phê-duyệt-và-registry-đối-tượng); tóm tắt cho API:

| `subjectType` | Module | Số cấp mặc định (BR-ACC-054, đề xuất) |
|---|---|---|
| `ORGANIZATION_VERIFICATION` | MOD-01 | 1 |
| `ROLE_ASSIGNMENT` | MOD-01 | 1 (Super Admin khác, step-up — SOD-04) |
| `ROLE_PERMISSION_CHANGE` | MOD-01 | 1 (step-up) |
| `EVENT_REVIEW` | MOD-02 | 1 (Admin không thuộc tổ chức — SOD-03) |
| `EVENT_CANCELLATION` | MOD-02 | 1 |
| `PROMOTION_BUDGET` | MOD-02 | 1 (Accountant ≠ người gửi — BR-EVT-059) |
| `SEAT_MAP_CHANGE` | MOD-03 | **2** (`high_risk`) |
| `INVITATION_ISSUANCE` | MOD-04 | Theo module |
| `PRICE_TABLE` | MOD-07 | 1 |
| `PRICING_POLICY` | MOD-07 | 1; 2 khi trần điều chỉnh > 2000 bp |
| `REFUND` | MOD-08 | Theo module (SOD-01) |
| `REFUND_BATCH` | MOD-08 | **2** (`high_risk`) |
| `SETTLEMENT` | MOD-08 | **2** (`high_risk`) |
| `CHECKIN_EXCEPTION` | MOD-09 | Theo module |
| `RESALE_DISPUTE_REFUND` | MOD-10 | Theo module |
| `ML_MODEL_VERSION` | MOD-11 | Theo module |
| `RECOVERY_PLAN` | MOD-12 | 1; 2 (+ Accountant) khi chi phí ≥ ngưỡng (SOD-02) |
| `LAB_RUN` | MOD-13 | Theo module |
| `RECOMMENDATION_PRESET` | MOD-18 | Theo module |
| `TWIN_CONFIG_PROMOTION` | MOD-19 | Theo module |
| `TTM_COMPENSATION` | MOD-20 | Theo module (SOD-06) |

Tên cũ `PRIVILEGED_ROLE_CHANGE`, `SEAT_MAP_CHANGE_AFTER_SALE`, `SEAT_MAP_CHANGE_REQUEST`, `PRICE_POLICY_CHANGE`, `FREE_UPGRADE`, `BULK_REFUND`, `PAY_REFUND`, `PAY_REFUND_BATCH`, `PAY_SETTLEMENT`, `ttm_compensation`, `ML_MODEL_PROMOTION` là **Deprecated** — API trả 422 `ACC_APPROVAL_POLICY_NOT_FOUND`. `PROMOTION_BUDGET` đã thuộc registry (AUTHZ-05). Tên có trong registry chưa đủ để mở duyệt. Bốn policy ở [MT-19](../05-roles-permissions/permission-matrix.md#4-xử-lý-mâu-thuẫn) chờ quyết định về người duyệt.

### 4.2. Separation of Duties ở API

Định nghĩa SOD-01..09: [role-overview §4](../05-roles-permissions/role-overview.md#4-separation-of-duties-sod).

| SoD | Endpoint liên quan | Kiểm tra | Lỗi |
|---|---|---|---|
| SOD-01 | Hoàn tiền thủ công, quyết toán (MOD-08) qua API-ACC-077 | `requested_by ≠ approver` | 403 `ACC_APPROVAL_SELF_DECISION`; kiểm tra phía module: 403 `PAY_SOD_VIOLATION` |
| SOD-02 | Vòng đời recovery plan (MOD-12) | Tạo: OPERATOR; duyệt nghiệp vụ: ORGANIZER của sự kiện; duyệt tài chính: ACCOUNTANT khi vượt ngưỡng (qua engine); thực thi: OPERATOR khi request `APPROVED` | 403 `RCV_SOD_VIOLATION` |
| SOD-03 | Duyệt sự kiện / yêu cầu hủy (MOD-02) | ADMIN không thuộc tổ chức sở hữu sự kiện | 403 `ACC_CONFLICT_OF_INTEREST` (engine), `EVT_SELF_APPROVAL_FORBIDDEN` (module) |
| SOD-04 | Gán/thu hồi ADMIN, SUPER_ADMIN (MOD-01) | `ROLE_ASSIGNMENT` qua API-ACC-074 → API-ACC-077 bởi Super Admin khác, step-up | 403 `ACC_APPROVAL_SELF_DECISION`, `ACC_SELF_ESCALATION_FORBIDDEN` |
| SOD-05 | Quyền STAFF | Ma trận không cấp `booking.update*`, `booking.cancel*`, `refund.*`, `seat.reallocate` | 403 `GEN_FORBIDDEN` |
| SOD-06 | Compensation (MOD-20) | Người tạo ≠ người duyệt `TTM_COMPENSATION` | 403 `ACC_APPROVAL_SELF_DECISION`; phía module 403 `TTM_SOD_VIOLATION` |
| SOD-07 | Chính sách phân phối (MOD-16) | Không sửa `access_policies` khi đợt mở bán đang diễn ra, trừ OPERATOR tạm dừng khẩn cấp có lý do | 409 `FAE_POLICY_LOCKED` |
| SOD-08 | Mọi loại trong registry §4.1 | Requester ≠ approver; không quyết định hai bước | 403 `ACC_APPROVAL_SELF_DECISION` / `ACC_APPROVAL_DUPLICATE_APPROVER` |
| SOD-09 | `REFUND_BATCH`, `SETTLEMENT`, `SEAT_MAP_CHANGE` (+ `RECOVERY_PLAN`, `PRICING_POLICY` theo ngưỡng) | Hai cấp, hai người khác nhau | 422 `ACC_APPROVAL_POLICY_INVALID` khi cấu hình hạ cấp |
| Tự nâng quyền | `POST /role-assignments` | `user_id ≠ granted_by` cho mọi role (SEC-011) | 403 `ACC_SELF_ESCALATION_FORBIDDEN` |

## 5. WebSocket

| Room | Điều kiện subscribe |
|---|---|
| `performance:{id}` | Suất diễn công khai; Guest được phép; chỉ nhận 4 nhóm trạng thái ghế cho khách (D15) |
| `performance-ops:{id}` | Organizer/Venue Manager trong scope, Operator — đủ 8 trạng thái ghế |
| `user:{userId}`, `user:{userId}:reports` | `sub` của token = `userId` (gồm `approval.inbox_updated`, `notification.created`) |
| Chủ `queue_entry` | Cookie visitor/`sub` khớp entry |
| `performance:{id}:checkin`, `:fragmentation`, `:resale`; `organization:{id}:*` | Permission tương ứng trong scope tổ chức |
| Room theo tài nguyên (`simulation_run:{id}`, `recovery_plan:{id}`, `refund_batch:{id}`…) | Có quyền đọc tài nguyên đó |
| `ops`, `ops:*` (room trong namespace `/ws`, không có namespace `/ops`) | OPERATOR (ADMIN đọc `ops:anomalies`, `ops:fairness`); `admin:resale` chỉ ADMIN |

Subscribe ngoài scope → ack `GEN_NOT_FOUND`; trong scope nhưng thiếu quyền → ack `GEN_FORBIDDEN` (cùng quy tắc §2.1). Quyền kiểm lại khi role bị thu hồi: gateway nghe `identity.role.revoked`/`identity.session.revoked` và rời room tương ứng. Danh mục room: [websocket-events §4](websocket-events.md#4-room-và-quyền-subscribe).

## 6. Break-glass, step-up, field-level

| Cơ chế | API | Quy định |
|---|---|---|
| Break-glass | `POST /admin/break-glass` (API-ACC-043) | SUPER_ADMIN, lý do ≥ 20 ký tự, step-up TOTP, tối đa 60 phút, không gia hạn tự động; mọi request mang `break_glass_session_id` trong audit; đang có phiên → 409 `ACC_BREAK_GLASS_ACTIVE` |
| Step-up | Quyết định phê duyệt khi policy yêu cầu (API-ACC-077), sửa approval policy (API-ACC-080), thực thi recovery plan, gán role nền tảng, break-glass | `stepUpToken` từ TOTP hoặc OTP `STEP_UP` ([authentication §5](authentication.md#5-2fa-và-step-up)) |
| Field-level | Response DTO theo role | Staff không nhận email/điện thoại khách; Organizer thấy email che một phần ([data-protection](../15-security/data-protection.md)) |
| Không role nào vượt invariant | — | Kể cả SUPER_ADMIN không bán trùng ghế, không sửa `domain_events`/`audit_logs` ([role-overview §5](../05-roles-permissions/role-overview.md)) |

## 7. Kiểm thử dự kiến

| Loại | Cách sinh | Kỳ vọng |
|---|---|---|
| Ma trận | Mỗi `PERM-<CODE>-NNN` × 10 role từ [permission-matrix](../05-roles-permissions/permission-matrix.md) | Allow → 2xx; Deny → 403; Own/Organization/Assigned → 404 khi ngoài scope |
| IDOR | Mọi endpoint có `{id}`: user A lấy tài nguyên của B; Organizer X lấy tài nguyên tổ chức Y | 404 |
| SoD / engine phê duyệt | Ít nhất 1 test âm cho mỗi SOD-01..09; mỗi `subjectType` trong registry: requester tự duyệt, cùng người duyệt hai cấp, request hết hạn | 403 / 410 |
| Hết hạn assignment | STAFF sau `expires_at` | 403 |
| Route thiếu metadata | Quét metadata route khi khởi động | Fail test |

Mọi test ở trạng thái planned; không có kết quả chạy.

## 8. Đồng bộ với 05-roles-permissions (MT-05, MT-06, MT-08, MT-10, MT-11)

| Mục | Trạng thái ở API | Nguồn |
|---|---|---|
| Gợi ý sự kiện của MOD-11 | Permission code `event_recommendation.read.own` (PERM-AIM-012, CUSTOMER, Own — API-AIM-019 `GET /me/recommendations/events`) và `event_recommendation.read.public` (PERM-AIM-013, mọi role kể cả GUEST — API-AIM-020). Resource `recommendation*` chỉ thuộc MOD-18 (gợi ý ghế) | [MOD-11 roles-permissions](../06-modules/11-ai-machine-learning/roles-permissions.md) (MT-06) |
| Reconcile của MOD-04 | PERM-BKG-012 `booking.reconcile`, resource `booking_reconciliation` (API-BKG-018); resource `reconciliation` chỉ thuộc MOD-08 | [MOD-04 roles-permissions](../06-modules/04-booking-engine/roles-permissions.md) (MT-06) |
| `listing.force_cancel` | Không tồn tại: không có PERM, không có API, không có action audit. Operator không có thao tác ẩn/hủy niêm yết bán lại | MT-05 |
| Analyst và snapshot phân mảnh | PERM-FRG-002 `fragmentation_snapshot.create` (API-FRG-001) chỉ ORGANIZER (Organization), OPERATOR, SUPER_ADMIN; ANALYST gọi → 403 `GEN_FORBIDDEN`. Analyst chỉ đọc snapshot | [MOD-17 roles-permissions](../06-modules/17-predictive-seat-fragmentation/roles-permissions.md) (MT-08) |
| Nhãn điều kiện | Điều kiện cục bộ module ghi `TWN-C1..C5` (MOD-19) và `LAB-C1..C5` (MOD-13); API dẫn chiếu đúng nhãn này, không dùng `C1..C5` trần | MT-10 |
| 404 / 403 | §2.1 | MT-11 |

## 9. Điểm chưa thống nhất

| # | Vấn đề | Trạng thái |
|---|---|---|
| AUTHZ-01 | Mã `*_FORBIDDEN_SCOPE` trả 403 cho đối tượng ngoài scope, trái quy tắc 404 chống IDOR | **Đã xử lý (20/12/2026):** ý nghĩa mới theo MT-11 (§2.1); module BKG, FAE, PRC, RCV, REC, TTM ghi thêm mã 404 cho trường hợp ngoài scope |
| AUTHZ-02 | Mã module trùng nghĩa `GEN_FORBIDDEN` (`ACC_/AIM_/FAE_/MAP_/PAY_/RSL_/TKT_/WRM_FORBIDDEN`, `LAB_/TWN_PERMISSION_DENIED`) | Chấp nhận giữ: cùng một nghĩa duy nhất "trong scope, thiếu quyền" (403); gộp về `GEN_FORBIDDEN` khi viết exception filter là quyết định mở, không đổi HTTP |
| AUTHZ-03 | Kênh Ops `/ops` vs `/ws` | **Đã xử lý:** room `ops`/`ops:*` trong namespace `/ws` ([authorization-security](../15-security/authorization-security.md)) |
| AUTHZ-04 | Mâu thuẫn ô Deny/Allow giữa module-role-matrix và module | **Đã xử lý** theo [permission-matrix §4](../05-roles-permissions/permission-matrix.md#41-mt-01mt-11-bản-tổng-hợp-đầu-20122026) |
| AUTHZ-05 | `PROMOTION_BUDGET` (MOD-02, PERM-EVT-035/036) dùng engine phê duyệt | **Đã xử lý (vòng 2, MT-12):** bổ sung vào registry BR-ACC-052 (21 loại) |
| AUTHZ-06 | Mã SoD riêng của module (`PAY_SOD_VIOLATION`, `RCV_SOD_VIOLATION`, `TTM_SOD_VIOLATION`, `EVT_SELF_APPROVAL_FORBIDDEN`) trùng nghĩa `ACC_APPROVAL_SELF_DECISION` sau khi chuyển sang engine chung (D10) | Giữ cho kiểm tra phía module (ví dụ người thực thi ≠ người duyệt); quyết định qua API-ACC-077 dùng mã `ACC_APPROVAL_*` |
| AUTHZ-07 | `ACC_IDEMPOTENCY_KEY_MISMATCH` (API-ACC-074) trùng nghĩa `GEN_IDEMPOTENCY_KEY_REUSED` | Mở — [error-codes ERR-01](error-codes.md#42-idempotency) — **đã xử lý (vòng 2):** đổi sang `GEN_IDEMPOTENCY_KEY_REUSED` |

## 10. Liên kết

[authentication](authentication.md) · [api-conventions](api-conventions.md) · [error-codes](error-codes.md) · [domain-events](domain-events.md) · [role-overview](../05-roles-permissions/role-overview.md) · [authorization-security](../15-security/authorization-security.md) · [access-control](../05-roles-permissions/access-control.md)

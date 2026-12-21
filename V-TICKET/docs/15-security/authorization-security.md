# Authorization Security — V-TICKET 2.0

> Cơ chế **thực thi** phân quyền có phạm vi (scoped RBAC). Định nghĩa role, scope, permission code và SoD là nguồn gốc tại [role-overview.md](../05-roles-permissions/role-overview.md); ma trận: [permission-matrix.md](../05-roles-permissions/permission-matrix.md).
> **Đề xuất** — chưa triển khai. Hiện chỉ có `requireUser` gắn theo route (opt-in, chưa deny-by-default). Guard dùng chung thuộc phần còn lại của [ADR-020](../18-decisions/ADR-020-express-authorization-cross-cutting.md) (**Proposed**, chờ [gate A](../17-planning/dependencies.md#51-gate-quyết-định-outbox-job-và-guard-quyền)), làm ở TASK-036a/b (Sprint 2–3).

## 1. Chuỗi kiểm tra cho mỗi request

Thứ tự theo [role-overview §2.4](../05-roles-permissions/role-overview.md):

| # | Bước | Thực thi ở đâu (đề xuất) | Lỗi |
|---|---|---|---|
| 1 | Authentication | Middleware Express xác thực JWT mặc định cho router (deny-by-default; route công khai khai báo tường minh `publicRoute()` — ADR-015 dùng Express, không có decorator) | 401 |
| 2 | Permission | Middleware `requirePermission('refund.approve')` gắn ở từng route + role assignment còn hiệu lực (`expires_at`) | 403 `GEN_FORBIDDEN` |
| 3 | Scope | Use case truyền scope (own / organization / venue / assigned / platform) xuống truy vấn | 404 `GEN_NOT_FOUND` |
| 4 | Business rule / state guard | Domain | 409 / 422 |
| 5 | Invariant | Domain + DB constraint | 409 |
| 6 | Audit | Ghi `audit_logs` cho hành động trong danh mục ([audit-logging §3](audit-logging.md)), kể cả khi bị từ chối ở bước 2–3 với hành động nhạy cảm | — |

Endpoint thiếu `requirePermission` (và không `publicRoute()`) phải làm **fail test** — test duyệt danh mục route đã đăng ký và đối chiếu với [permission-matrix](../05-roles-permissions/permission-matrix.md) (SEC-008, TC-GEN-016). Chữ ký `requirePermission(code, scopeResolver)` và việc tách router public/protected theo ADR-020 là đề xuất, chốt khi TASK-036a đạt DoD; `publicRoute()` là cách khai báo route công khai tương đương, thống nhất tên với SEC-008 lúc đó.

## 2. Object-level authorization (chống IDOR)

| Quy tắc | Ví dụ V-TICKET |
|---|---|
| Lọc scope **trong câu truy vấn**, không tải rồi mới kiểm | `orders WHERE id = :id AND user_id = :currentUser` cho `booking.read.own` |
| Scope tổ chức suy ra từ dữ liệu, không từ tham số client | Quyền sửa `performances` kiểm qua `performances → events.organization_id`, không tin `organizationId` trong body |
| Tài nguyên ngoài scope trả **404** | Customer đoán `ticketId` của người khác → 404, không phải 403 |
| Kiểm lại scope cho từng phần tử trong thao tác hàng loạt | Organizer chặn 200 ghế: mọi `performance_seat` phải thuộc performance của tổ chức mình |
| Staff chỉ trên performance + gate được phân công, trong thời hạn | `staff_assignments` còn hiệu lực; hết hạn suất diễn + 24 giờ (đề xuất trong role-overview) |
| WebSocket: kiểm quyền khi subscribe | Kênh trạng thái ghế công khai theo performance `ON_SALE`; kênh Ops là room `ops` / `ops:*` (`ops:resale`, `ops:anomalies`) trong cùng namespace `/ws` — chỉ OPERATOR (ADMIN đọc `ops:anomalies`), không có namespace `/ops` riêng ([websocket-events §4](../10-api/websocket-events.md#4-room-và-quyền-subscribe)); kênh hàng đợi chỉ chủ `queue_entry` |
| UUID không phải biện pháp bảo mật | UUIDv7 có thành phần thời gian, đoán được một phần — luôn kiểm scope |
| Field-level | Response DTO theo role: Staff không nhận email/điện thoại khách ([data-protection §3](data-protection.md)) |

## 3. Separation of Duties — điểm thực thi

| SoD | Điểm thực thi trong hệ thống | Kiểm tra cụ thể |
|---|---|---|
| SOD-01 | Duyệt hoàn tiền (MOD-08) | `refunds.requested_by ≠ approver` → 403; hoàn tiền hàng loạt và thanh quyết toán qua engine phê duyệt (§3.1) |
| SOD-02 | Vòng đời `recovery_plans` (MOD-12) | Tạo: OPERATOR; duyệt nghiệp vụ: ORGANIZER của sự kiện; duyệt tài chính: ACCOUNTANT khi chi phí bồi hoàn vượt ngưỡng; thực thi: OPERATOR, chỉ khi `approval_requests` loại `RECOVERY_PLAN` đã `APPROVED` đủ cấp (plan giữ `approval_request_id`; bảng `plan_approvals` bản trước **Deprecated (ADR-014)**) |
| SOD-03 | Duyệt sự kiện (MOD-02) | ADMIN có `organization_members` thuộc `events.organization_id` → 403 |
| SOD-04 | Gán/thu hồi ADMIN, SUPER_ADMIN (MOD-01) | Yêu cầu tạo bởi Super Admin A, phê duyệt bởi Super Admin B ≠ A |
| SOD-05 | Quyền STAFF | Ma trận không cấp `booking.update*`/`booking.cancel*`, `refund.*`, `seat.reallocate` cho STAFF; test quét ma trận |
| SOD-06 | Giao dịch bù trừ (MOD-20) | Người tạo `compensations` ≠ người duyệt — thực thi bởi engine phê duyệt (§3.1), `compensations.approval_request_id` |
| SOD-07 | Chính sách phân phối (MOD-16) | Từ chối sửa `access_policies` khi sales phase đang mở; ngoại lệ duy nhất: OPERATOR tạm dừng khẩn cấp, bắt buộc lý do + audit |

### 3.1. Engine phê duyệt chung (MOD-01)

Mọi phê duyệt nghiệp vụ đi qua `approval_policies` / `approval_requests` / `approval_steps` của MOD-01 (FEAT-ACC-028, FEAT-ACC-029); module sở hữu đối tượng chỉ giữ trạng thái `PENDING_APPROVAL` và tham chiếu `approval_request_id`, phản ứng với `identity.approval.approved` / `identity.approval.rejected` (BR-ACC-056). SoD thực thi **một chỗ** (BR-ACC-053), không ngoại lệ — kể cả Super Admin và break-glass:

| Kiểm tra | Cơ chế | Lỗi |
|---|---|---|
| Người duyệt mọi bước ≠ `requested_by` | Domain + DB CHECK `decided_by <> requested_by` trên `approval_steps` | 403 `ACC_APPROVAL_SELF_DECISION` |
| Request 2 cấp: hai người khác nhau | UNIQUE `(request_id, decided_by)` | 403 `ACC_APPROVAL_DUPLICATE_APPROVER` |
| Người duyệt có permission của bước trong scope đối tượng | `ScopeResolver` của module sở hữu (qua `ApprovalSubjectPort`) | 403 `ACC_APPROVAL_LEVEL_NOT_AUTHORIZED` |
| Admin/Super Admin là thành viên tổ chức của đối tượng | SOD-03 mở rộng | 403 `ACC_CONFLICT_OF_INTEREST` |
| Loại rủi ro cao không hạ xuống 1 cấp | Policy engine (BR-ACC-054) | 422 `ACC_APPROVAL_POLICY_INVALID` |
| Quyền quyết định | PERM-ACC-052 `approval.decide`; gửi PERM-ACC-053; hủy của mình PERM-ACC-054; cấu hình policy PERM-ACC-056 (chỉ Super Admin, step-up) | 403 |

Loại đối tượng phải có trong registry D9 ở MOD-01 (BR-ACC-052), 21 loại: `ORGANIZATION_VERIFICATION`, `ROLE_ASSIGNMENT`, `ROLE_PERMISSION_CHANGE`, `EVENT_REVIEW`, `EVENT_CANCELLATION`, `PROMOTION_BUDGET`, `SEAT_MAP_CHANGE`, `INVITATION_ISSUANCE`, `PRICE_TABLE`, `PRICING_POLICY`, `REFUND`, `REFUND_BATCH`, `SETTLEMENT`, `CHECKIN_EXCEPTION`, `RESALE_DISPUTE_REFUND`, `ML_MODEL_VERSION`, `RECOVERY_PLAN`, `LAB_RUN`, `RECOMMENDATION_PRESET`, `TWIN_CONFIG_PROMOTION`, `TTM_COMPENSATION`; mọi loại áp dụng SoD người yêu cầu ≠ người duyệt. Tên cũ (`PRIVILEGED_ROLE_CHANGE`, `SEAT_MAP_CHANGE_AFTER_SALE`, `PRICE_POLICY_CHANGE`, `FREE_UPGRADE`, `BULK_REFUND`, `ttm_compensation`, …) là Deprecated (ADR-014).

`MANUAL_APPROVAL` trong lô phân bổ của MOD-15 là bước **xác nhận vận hành**, không phải phê duyệt quản trị, nên không đi qua engine này (D10).

Tự nâng quyền bị chặn tuyệt đối: `role_assignments.user_id ≠ granted_by` cho mọi role (SEC-011). Không role nào vượt invariant ([business-invariants §3](../03-business-analysis/business-invariants.md)).

## 4. Break-glass (SUPER_ADMIN)

| Bước | Quy định |
|---|---|
| Kích hoạt | Super Admin nhập lý do (bắt buộc, ≥ 20 ký tự), mã sự cố liên quan nếu có, step-up TOTP |
| Hiệu lực | Tối đa 60 phút (đề xuất trong role-overview), không gia hạn tự động |
| Phạm vi | Chỉ mở đọc PII không che và thao tác hỗ trợ đã định nghĩa; **không** mở các hành động bị cấm ở [role-overview §5](../05-roles-permissions/role-overview.md) |
| Cảnh báo | Gửi ngay cho mọi Super Admin khác |
| Audit | Mọi request trong phiên mang `break_glass_session_id` trong `audit_logs` |
| Hậu kiểm | Báo cáo phiên break-glass được một Super Admin khác xác nhận trong 24 giờ (đề xuất) |

## 5. Kiểm thử phân quyền (dự kiến)

| Loại | Cách làm |
|---|---|
| Ma trận | Sinh test từ `roles-permissions.md` của mỗi module: mỗi `PERM-<CODE>-NNN` × 10 role → kỳ vọng Allow/Deny/Own/… |
| IDOR | Với mỗi endpoint có `{id}`: user A truy cập tài nguyên của B, Organizer X truy cập tài nguyên tổ chức Y → 404 |
| SoD | Mỗi SOD-01..07 ít nhất một test âm; engine phê duyệt: tự duyệt, cùng người duyệt hai cấp, Admin thuộc tổ chức (TC-ACC-093, TC-ACC-100) |
| Hết hạn assignment | Staff sau khi assignment hết hạn → 403 |

Test case: loại `permission` trong `test-cases.md` của từng module; tổng quan: [integration-testing §2](../14-testing/integration-testing.md).

## 6. Liên kết

[access-control](../05-roles-permissions/access-control.md) · [organization-access](../05-roles-permissions/organization-access.md) · [10-api/authorization.md](../10-api/authorization.md) · [security-requirements](security-requirements.md)

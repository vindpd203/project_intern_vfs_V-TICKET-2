# Roles & Permissions — MOD-04 Booking Engine

> Nguồn quy ước: [role-overview.md](../../05-roles-permissions/role-overview.md). Ma trận tổng hợp: [permission-matrix.md](../../05-roles-permissions/permission-matrix.md).
> Giá trị: Allow / Deny / Own / Assigned / Organization / Conditional / Approval Required.
> **Không role nào (kể cả ADMIN, SUPER_ADMIN) vượt qua invariant** INV-001, INV-002, INV-009, INV-010, INV-014. Không tồn tại API "force sell", "set SOLD", "sửa giá đơn".

## 1. Ma trận Action × Role

| PERM | Action | GUEST | CUSTOMER | ORGANIZER | VENUE_MANAGER | STAFF | ACCOUNTANT | OPERATOR | ANALYST | ADMIN | SUPER_ADMIN |
|---|---|---|---|---|---|---|---|---|---|---|---|
| PERM-BKG-001 | Xem trạng thái ghế (snapshot/delta) | Allow | Allow | Allow | Allow | Allow | Allow | Allow | Allow | Allow | Allow |
| PERM-BKG-002 | Giữ ghế (hold CUSTOMER) | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-BKG-003 | Giải phóng hold/ghế của mình | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-BKG-004 | Tạo đơn từ hold | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-BKG-005 | Hủy đơn chờ thanh toán | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-BKG-006 | Xem hold/đơn của mình | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-BKG-007 | Xem đơn của suất diễn thuộc tổ chức | Deny | Deny | Organization | Deny | Deny | Organization | Deny | Deny | Deny | Deny |
| PERM-BKG-008 | Xem hold/đơn/anomaly toàn nền tảng (PII che) | Deny | Deny | Deny | Deny | Deny | Conditional | Allow | Deny | Conditional | Allow |
| PERM-BKG-009 | Khóa ghế AVAILABLE → BLOCKED | Deny | Deny | Conditional | Conditional | Deny | Deny | Conditional | Deny | Deny | Deny |
| PERM-BKG-010 | Mở khóa ghế BLOCKED/MAINTENANCE/RESERVED → AVAILABLE | Deny | Deny | Conditional | Conditional | Deny | Deny | Conditional | Deny | Deny | Deny |
| PERM-BKG-011 | Giải phóng cưỡng bức hold kẹt | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Deny | Conditional |
| PERM-BKG-012 | Chạy reconcile giao dịch | Deny | Deny | Deny | Deny | Deny | Deny | Allow | Deny | Deny | Conditional |
| PERM-BKG-013 | Hold hệ thống RECOVERY/ALLOCATION | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Deny | Deny |
| PERM-BKG-014 | Override policy cấu hình (đơn đoàn) | Deny | Deny | Approval Required | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-BKG-015 | Khởi tạo tồn kho suất diễn | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-BKG-016 | Xem tổng hợp tồn kho (đếm theo trạng thái/hạng vé) | Deny | Deny | Organization | Organization | Deny | Organization | Allow | Conditional | Allow | Allow |
| PERM-BKG-017 | Đặt / gỡ trạng thái MAINTENANCE | Deny | Deny | Deny | Conditional | Deny | Deny | Conditional | Deny | Deny | Deny |
| PERM-BKG-018 | Đặt / gỡ trạng thái RESERVED (để dành) | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-BKG-019 | Phát hành vé mời / vé nội bộ từ ghế RESERVED | Deny | Deny | Conditional | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-BKG-020 | Xử lý đơn hàng bất thường (hành động) | Deny | Deny | Deny | Deny | Deny | Deny | Allow | Deny | Deny | Conditional |
| PERM-BKG-021 | Hoàn tất checkout của mình (người tham dự, voucher, xác nhận) | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |

¹ Role này **tự nó** không cấp quyền mua. Người dùng giữ role này vẫn mua vé bằng role `CUSTOMER` ngầm định (role-overview §2.1) — khi đó áp dụng scope Own và mọi giới hạn của Customer, không có ưu tiên.
PERM-BKG-015 chỉ cấp cho service account nội bộ của MOD-02; PERM-BKG-013 cấp cho service account MOD-15/MOD-12, Operator chỉ kích hoạt gián tiếp khi thực thi recovery plan đã duyệt.

## 2. Chi tiết permission

| PERM | Code | Resource | Action | Role | Scope | Conditions | Restrictions | Approval | Audit |
|---|---|---|---|---|---|---|---|---|---|
| PERM-BKG-001 | `seat.read` | performance_seat | read | Tất cả | Public | Performance `ON_SALE`/`SALES_PAUSED`/`SALES_CLOSED` | Guest/Customer không thấy `holdId`, `orderId`, chủ hold | — | Không |
| PERM-BKG-002 | `seat.hold` | seat_hold | hold | CUSTOMER | own | Email đã xác thực; admission token nếu phòng chờ bật (BR-BKG-005); 1 hold active/performance | Rate limit BR-BKG-024 | — | Không (domain event đủ) |
| PERM-BKG-003 | `seat.release.own` | seat_hold | release | CUSTOMER | own | Hold `ACTIVE` | Không áp dụng cho PAYMENT_PENDING | — | Không |
| PERM-BKG-004 | `booking.create` | order | create | CUSTOMER | own | Hold `ACTIVE` của chính user | Giá do server tính | — | Không |
| PERM-BKG-005 | `booking.cancel.own` | order | cancel | CUSTOMER | own | Đơn `PENDING_PAYMENT` | Đơn PAID → luồng refund MOD-08 | — | Không |
| PERM-BKG-006 | `booking.read.own` | order, seat_hold | read | CUSTOMER (gán ngầm cho mọi tài khoản đã xác thực email) | own | `user_id = current user` | — | — | Không |
| PERM-BKG-007 | `booking.read.organization` | order | read/list | ORGANIZER, ACCOUNTANT (tổ chức) | organization | Performance thuộc event của tổ chức | Email/SĐT người mua che một phần với ACCOUNTANT | — | Có (export) |
| PERM-BKG-008 | `booking.read.platform` | order, seat_hold | read/list | OPERATOR, SUPER_ADMIN; ADMIN, ACCOUNTANT nền tảng: Conditional | platform | ADMIN cần `supportCaseId`; ACCOUNTANT nền tảng chỉ trường tài chính | PII luôn che (role-overview §3) | — | Có |
| PERM-BKG-009 | `seat.block` | performance_seat | block | ORGANIZER (PRODUCTION, QUOTA, NOT_FOR_SALE), VENUE_MANAGER (PRODUCTION, NOT_FOR_SALE), OPERATOR (INCIDENT). Lý do `OBSTRUCTED`, `RECOVERY_RESERVED` vòng 1: Deprecated (ADR-014) → thuộc tính che khuất của sơ đồ và trạng thái `RECOVERY_HOLD` | organization / venue / platform | Chỉ ghế `AVAILABLE`; suất diễn chưa kết thúc | Không khóa ghế HELD/SOLD | — | Có, kèm reason |
| PERM-BKG-010 | `seat.unblock` | performance_seat | unblock | Như PERM-BKG-009, PERM-BKG-017, PERM-BKG-018 | như trên | Chỉ mở ghế có trạng thái/`block_reason` thuộc nhóm của role (BLOCKED theo lý do; MAINTENANCE: Venue Manager, Operator; RESERVED: Organizer) | Không mở ghế `INCIDENT` khi incident MOD-12 chưa `RESOLVED` | — | Có |
| PERM-BKG-011 | `seat.release.platform` | seat_hold | force_release | OPERATOR; SUPER_ADMIN (break-glass ≤ 60 phút) | platform | Hold được reconciler gắn cờ kẹt **hoặc** có incident; `reason` bắt buộc | Không áp dụng hold PAYMENT_PENDING khi payment `PENDING` ở MOD-08 | — | Có |
| PERM-BKG-012 | `booking.reconcile` | booking_reconciliation | execute | OPERATOR; SUPER_ADMIN break-glass | platform | Không có run khác đang chạy cùng phạm vi | Chỉ áp quy tắc tự động đã định nghĩa; không sửa tay trạng thái | — | Có |
| PERM-BKG-013 | `seat.hold.system` | seat_hold | hold_system | Service account MOD-15/MOD-12; OPERATOR Conditional | platform | RECOVERY: plan `APPROVED` (SOD-02); ALLOCATION: batch hợp lệ | TTL giới hạn theo BR-BKG-023 | Recovery plan đã duyệt | Có |
| PERM-BKG-014 | `booking.override` | order | override | ORGANIZER | organization | Chỉ vượt `order.max_tickets` cho đơn đoàn; ≤ 50 vé (đề xuất) | Không vượt invariant; không đổi giá | ADMIN duyệt qua engine phê duyệt MOD-01 | Có |
| PERM-BKG-015 | `booking.inventory.prepare` | performance_seat | prepare | Service account MOD-02 | platform | Seat map version PUBLISHED | Không người dùng nào có quyền | — | Có |
| PERM-BKG-016 | `booking.inventory.read` | performance_seat (tổng hợp) | read | ORGANIZER, VENUE_MANAGER, ACCOUNTANT (tổ chức), OPERATOR, ADMIN, SUPER_ADMIN; ANALYST Conditional | organization / platform | ANALYST chỉ số liệu tổng hợp | Không chứa PII | — | Không |
| PERM-BKG-017 | `seat.maintenance` | performance_seat | set_maintenance / clear | VENUE_MANAGER (venue), OPERATOR (platform) | venue / platform | Từ `AVAILABLE`; hoặc `BLOCKED(INCIDENT) → MAINTENANCE` khi ghế đã trống sau phục hồi (Operator) | Không đặt từ `SOLD`/`HELD`/`PAYMENT_PENDING` | — | Có, kèm reason |
| PERM-BKG-018 | `seat.reserve` | performance_seat | reserve / unreserve | ORGANIZER | organization | Từ `AVAILABLE`; `reservedFor` bắt buộc; suất diễn chưa kết thúc | Ghế `RESERVED` chỉ ra khỏi kho qua PERM-BKG-019 | — | Có |
| PERM-BKG-019 | `booking.invitation.issue` | order (COMPLIMENTARY/INTERNAL) | issue | ORGANIZER | organization | Ghế `RESERVED` của suất thuộc tổ chức; người nhận có tài khoản; ≤ `invitation.approval_threshold_seats` (20) ghế/lần thì Allow | Không phát hành từ ghế `AVAILABLE`; không đổi giá đơn thường | Vượt ngưỡng → phê duyệt qua engine MOD-01 | Có |
| PERM-BKG-020 | `booking.anomaly.manage` | order_anomaly | review / act | OPERATOR; SUPER_ADMIN break-glass | platform | Hành động thuộc danh sách cho loại anomaly (BR-BKG-048); `reason` bắt buộc | Không có hành động đặt tay `PAID`/`SOLD`; ADMIN và ACCOUNTANT chỉ xem qua PERM-BKG-008 | — | Có |
| PERM-BKG-021 | `booking.checkout.own` | order | update_attendees / apply_voucher / confirm | CUSTOMER | own | Đơn `PENDING_PAYMENT` chưa xác nhận, hold `ACTIVE` | Không sửa giá; không sửa sau `confirmed_at` | — | Không |

## 3. Quy tắc phân quyền đặc thù

| # | Quy tắc |
|---|---|
| 1 | Truy cập tài nguyên **ngoài scope** nhận **404** với mọi role (Customer mở hold/đơn của người khác; role tổ chức mở suất diễn/đơn của tổ chức khác) — không lộ sự tồn tại, chống dò ID. **403** chỉ dùng khi đối tượng nằm trong scope (nhìn thấy được) nhưng role không có quyền hành động đó (ví dụ Venue Manager mở tab đơn, lý do khóa ghế không thuộc role). Quy tắc chung: [access-control §4.1](../../05-roles-permissions/access-control.md#41-theo-giá-trị-ô). |
| 2 | SOD-05: STAFF không sửa đơn, không giữ/khóa/giải phóng ghế. |
| 3 | SOD-02: Hold RECOVERY chỉ tạo khi recovery plan đã được Organizer phê duyệt; Operator chỉ thực thi. |
| 4 | ADMIN/SUPER_ADMIN không có quyền ghi trạng thái ghế/đơn; sai lệch được sửa bằng reconcile (quy tắc tự động) hoặc giao dịch bù trừ MOD-20. |
| 5 | Mọi hành động có cột Audit = Có ghi `audit_logs` (actor, role, scope, reason, before/after) — đặc tả tại [audit-logging.md](../../15-security/audit-logging.md). |
| 6 | Organizer khóa ghế `QUOTA` khi đợt bán đang diễn ra phải tuân SOD-07 nếu ghế thuộc chính sách phân phối MOD-16. |
| 7 | Venue Manager không có PERM-BKG-018/019: để dành và phát hành vé mời là quyết định thương mại của ban tổ chức. Organizer không đặt `MAINTENANCE` (tình trạng vật lý ghế do địa điểm/vận hành xác nhận). |
| 8 | Portal: Customer dùng Customer Portal (`/checkout`, `/me/orders`); Organizer/Venue Manager dùng Organizer Portal (`/organizer/...`); Operator dùng Operations Center (`/ops/...`). Portal chỉ là tổ chức giao diện — backend vẫn kiểm tra permission + scope. |

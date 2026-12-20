# Vai trò & quyền hạn — MOD-03 Seat Map Engine (MAP)

> Trạng thái: Tài liệu dự kiến (Planned) — chưa triển khai. Module: [README](README.md).
> Nguồn quy ước: [role-overview.md](../../05-roles-permissions/role-overview.md). Ma trận tổng hợp: [permission-matrix.md](../../05-roles-permissions/permission-matrix.md).

## 1. Nguyên tắc riêng của module

- Sơ đồ thuộc `venue` → thuộc `organization`. Scope **Organization** = sơ đồ của venue thuộc tổ chức trong role assignment; Venue Manager có thể bị giới hạn scope `VENUE`.
- Mindmap gốc (đánh số cũ) xếp Venue Manager vào nhóm role mở rộng (giai đoạn sau); đặc tả v2 giao thiết kế sơ đồ cho **Organizer và Venue Manager ngay từ Phase 1** (DM-OPEN-03, [domain-model §7](../../08-system-design/domain-model.md)). Operator chỉ đọc và hỗ trợ (heatmap, đánh giá tác động, yêu cầu thay đổi khi sự cố hiện trường).
- Seat Map Studio thuộc **Organizer Portal** (`/organizer/studio/...`); Operator xem cùng dữ liệu ở Operations Center (`/ops/...`) chế độ chỉ đọc; Customer Seat Viewer nhúng trong Customer Portal.
- Phê duyệt yêu cầu thay đổi sơ đồ đã mở bán dùng **engine phê duyệt của MOD-01** (quyền duyệt định nghĩa ở MOD-01 theo approval policy); MAP chỉ định nghĩa quyền tạo/hủy yêu cầu.
- **Không role nào** sửa/xóa version `PUBLISHED`, bỏ qua validate khi publish, hay gắn version `DRAFT` vào suất diễn (INV-008, BR-MAP-019). Không tồn tại permission "force edit".
- Thao tác thiết kế đều là ghi lên draft; trạng thái ghế theo suất diễn (`seat.block`, `seat.hold`…) thuộc MOD-04, không thuộc module này.

## 2. Ma trận Action × Role

| PERM | Action | ROLE-01 GUEST | ROLE-02 CUSTOMER | ROLE-03 ORGANIZER | ROLE-04 VENUE_MANAGER | ROLE-05 STAFF | ROLE-06 ACCOUNTANT | ROLE-07 OPERATOR | ROLE-08 ANALYST | ROLE-09 ADMIN | ROLE-10 SUPER_ADMIN |
|---|---|---|---|---|---|---|---|---|---|---|---|
| PERM-MAP-001 | Tạo sơ đồ | Deny | Deny | Organization | Organization | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-MAP-002 | Đọc sơ đồ/version (kể cả draft) | Deny | Deny | Organization | Organization | Assigned | Deny | Allow | Organization | Allow | Allow |
| PERM-MAP-003 | Sửa draft (mọi thao tác thiết kế) | Deny | Deny | Organization | Organization | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-MAP-004 | Xóa draft / sơ đồ chưa từng publish | Deny | Deny | Organization | Organization | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-MAP-005 | Publish version | Deny | Deny | Organization | Organization | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-MAP-006 | Archive version | Deny | Deny | Organization | Organization | Deny | Deny | Conditional | Deny | Deny | Deny |
| PERM-MAP-007 | Import JSON | Deny | Deny | Organization | Organization | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-MAP-008 | Export JSON | Deny | Deny | Organization | Organization | Deny | Deny | Allow | Organization | Allow | Allow |
| PERM-MAP-009 | Xem sơ đồ đã publish của suất diễn công khai | Allow | Allow | Allow | Allow | Allow | Allow | Allow | Allow | Allow | Allow |
| PERM-MAP-010 | Xem heatmap | Deny | Deny | Organization | Organization | Deny | Deny | Allow | Conditional | Allow | Allow |
| PERM-MAP-011 | Đánh giá tác động đổi bố cục khi đang bán | Deny | Deny | Organization | Organization | Deny | Deny | Allow | Deny | Deny | Deny |
| PERM-MAP-012 | Cấu hình chính sách sơ đồ nền tảng | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Allow |
| PERM-MAP-013 | Sửa thông tin sơ đồ, đánh dấu/bỏ đánh dấu mẫu | Deny | Deny | Organization | Organization | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-MAP-014 | Xem lịch sử chỉnh sửa (revision) | Deny | Deny | Organization | Organization | Deny | Deny | Allow | Deny | Allow | Allow |
| PERM-MAP-015 | Tạo yêu cầu thay đổi sơ đồ đã mở bán | Deny | Deny | Organization | Organization | Deny | Deny | Conditional | Deny | Deny | Deny |
| PERM-MAP-016 | Hủy yêu cầu thay đổi đang chờ | Deny | Deny | Own | Own | Deny | Deny | Own | Deny | Deny | Deny |

Ghi chú điều kiện:

- STAFF `Assigned` (PERM-MAP-002): chỉ version **PUBLISHED** đang gắn với performance được phân công (để hướng dẫn chỗ ngồi), không xem draft.
- OPERATOR `Conditional` (PERM-MAP-006): chỉ archive version **không** gắn performance chưa kết thúc (BR-MAP-014) và có ticket hỗ trợ/lý do; dùng khi tổ chức ngừng hoạt động.
- ANALYST `Conditional` (PERM-MAP-010): chỉ metric tổng hợp theo section, áp ngưỡng k-anonymity (BR-MAP-020); `Organization` hoặc platform theo assignment.
- ADMIN đọc/export/heatmap phục vụ hỗ trợ khách hàng và duyệt sự kiện; **không** thiết kế/publish (tránh xung đột với SOD-03).
- OPERATOR `Conditional` (PERM-MAP-015): chỉ khi có sự cố hiện trường đã ghi nhận (incident MOD-12) làm lý do; người duyệt là Organizer của sự kiện theo approval policy MOD-01.
- `Own` (PERM-MAP-016): chỉ người tạo yêu cầu hủy được, khi yêu cầu còn `PENDING_APPROVAL`.
- PERM-MAP-002 cũng áp cho API-MAP-023 (kiểm tra sẵn sàng giá theo suất diễn) và đọc yêu cầu thay đổi (API-MAP-026); PERM-MAP-009 cho mọi chức năng Customer Seat Viewer (FEAT-MAP-036..039) — chọn/giữ ghế dùng quyền của MOD-04.

## 3. Định nghĩa permission

| PERM | Code | Resource | Action | Roles | Scope | Conditions | Restrictions | Approval | Audit |
|---|---|---|---|---|---|---|---|---|---|
| PERM-MAP-001 | `seat_map.create` | seat_map | create | ORGANIZER, VENUE_MANAGER | organization / venue | Venue thuộc tổ chức, venue không bị vô hiệu | — | Không | Có |
| PERM-MAP-002 | `seat_map.read` | seat_map, seat_map_version | read, list | ORGANIZER, VENUE_MANAGER, ANALYST (org); STAFF (assigned); OPERATOR, ADMIN, SUPER_ADMIN (platform) | theo assignment | STAFF chỉ PUBLISHED của performance được phân công | Không trả thông tin người tạo cho STAFF | Không | Không (đọc) |
| PERM-MAP-003 | `seat_map.update` | seat_map_version (DRAFT) | update | ORGANIZER, VENUE_MANAGER | organization / venue | `status=DRAFT`, `baseRevision` khớp | Không áp dụng PUBLISHED/ARCHIVED (INV-008) | Không | Chỉ lưu `updated_by` + revision; không audit từng lệnh |
| PERM-MAP-004 | `seat_map.delete` | seat_map_version (DRAFT), seat_map | delete | ORGANIZER, VENUE_MANAGER | organization / venue | Draft; seat map chỉ xóa khi chưa có version PUBLISHED/ARCHIVED | Không xóa PUBLISHED/ARCHIVED | Không | Có |
| PERM-MAP-005 | `seat_map.publish` | seat_map_version | publish | ORGANIZER, VENUE_MANAGER | organization / venue | Validate 0 lỗi (BR-MAP-018) | Không bỏ qua validate | Không (tùy chọn yêu cầu người thứ hai duyệt — quyết định mở OD-MAP-6) | Có |
| PERM-MAP-006 | `seat_map.archive` | seat_map_version | archive | ORGANIZER, VENUE_MANAGER; OPERATOR (conditional) | organization / platform | Không còn performance chưa kết thúc dùng version (BR-MAP-014) | — | Không | Có |
| PERM-MAP-007 | `seat_map.import` | seat_map_version | import | ORGANIZER, VENUE_MANAGER | organization / venue | Không có draft khác (BR-MAP-002), file hợp lệ (BR-MAP-015) | — | Không | Có |
| PERM-MAP-008 | `seat_map.export` | seat_map_version | export | ORGANIZER, VENUE_MANAGER, ANALYST (org); OPERATOR, ADMIN, SUPER_ADMIN | theo assignment | — | File không chứa PII | Không | Có |
| PERM-MAP-009 | `seat_map.read.public` | seat_map_version (PUBLISHED) qua performance | read | Mọi role kể cả GUEST | public | Event `PUBLISHED`, performance chưa `CANCELLED`/`COMPLETED` quá 7 ngày | Chỉ hình học + nhãn; không trạng thái nội bộ, không draft | Không | Không |
| PERM-MAP-010 | `seat_map.heatmap.read` | heatmap (performance) | read | ORGANIZER, VENUE_MANAGER (org); OPERATOR, ADMIN, SUPER_ADMIN; ANALYST (conditional) | theo assignment | Performance gắn version PUBLISHED | Không PII; ANALYST chỉ tổng hợp | Không | Không |
| PERM-MAP-011 | `seat_map.layout_change.request` | layout impact assessment | create | ORGANIZER, VENUE_MANAGER (org); OPERATOR (platform) | theo assignment | Performance `ON_SALE`/`SALES_PAUSED`/`SALES_CLOSED` | Không tự gắn lại khi có ghế HELD/SOLD bị ảnh hưởng (BR-MAP-013) | Áp version cho suất đang bán cần yêu cầu thay đổi `APPROVED` (PERM-MAP-015, BR-MAP-038); `RECOVERY_REQUIRED` thêm phê duyệt phương án MOD-12 (SOD-02) | Có |
| PERM-MAP-012 | `seat_map.policy.configure` | seat_map_policy | update | SUPER_ADMIN | platform | Giá trị trong khoảng an toàn (validations §5) | Không cho phép giá trị làm vô hiệu INV-008 (không có policy như vậy) | Không | Có |
| PERM-MAP-013 | `seat_map.manage` | seat_map | update (metadata, `is_template`) | ORGANIZER, VENUE_MANAGER | organization / venue | Đánh dấu mẫu khi có ≥ 1 version PUBLISHED (BR-MAP-026) | Không sửa nội dung version | Không | Có |
| PERM-MAP-014 | `seat_map.revision.read` | seat_map_revisions | read, list | ORGANIZER, VENUE_MANAGER (org); OPERATOR, ADMIN, SUPER_ADMIN (platform) | theo assignment | — | Chỉ hiển thị tên hiển thị người sửa, không email/điện thoại | Không | Không (đọc) |
| PERM-MAP-015 | `seat_map.change_request.create` | seat_map_change_requests | create | ORGANIZER, VENUE_MANAGER (org); OPERATOR (conditional) | organization / platform | Version mới PUBLISHED cùng seat map; có performance `ON_SALE`/`SALES_PAUSED`/`SALES_CLOSED` dùng version cũ; không có yêu cầu mở khác (BR-MAP-038) | Người tạo không tự duyệt (engine MOD-01) | Có — approval request MOD-01 | Có |
| PERM-MAP-016 | `seat_map.change_request.cancel.own` | seat_map_change_requests (của mình) | cancel | ORGANIZER, VENUE_MANAGER, OPERATOR | own | Trạng thái `PENDING_APPROVAL` | Không hủy yêu cầu đã `APPROVED`/`APPLIED` | Không | Có |

## 4. Hành động bị cấm với mọi role (kể cả ADMIN/SUPER_ADMIN)

| Hành động | Lý do | Cơ chế chặn |
|---|---|---|
| UPDATE/DELETE bất kỳ dòng nào của version `PUBLISHED` (trừ `status→ARCHIVED`, `archived_at/by`) | INV-008 | Trigger DB + domain guard (BR-MAP-001) |
| Gắn performance vào version `DRAFT`/`ARCHIVED` | BR-MAP-003 | Port API-MAP-019 từ chối, FK + check ở MOD-02 |
| Publish khi còn lỗi validate | BR-MAP-018 | Domain service, không có tham số bỏ qua |
| Gắn lại version mới khi ghế HELD/PAYMENT_PENDING/SOLD/RECOVERY_HOLD bị xóa/di chuyển mà không qua MOD-12 | BR-MAP-013, INV-011 | API-MAP-018 trả `RECOVERY_REQUIRED`; MOD-02 kiểm tra quyết định |
| Áp version mới cho suất đang bán khi yêu cầu thay đổi chưa `APPROVED`, hoặc tự duyệt yêu cầu của mình | BR-MAP-038 | MOD-02 kiểm tra trạng thái yêu cầu qua port; engine MOD-01 chặn tự duyệt |

## 5. Ánh xạ role → feature

| Role | Feature chính |
|---|---|
| ROLE-01 GUEST, ROLE-02 CUSTOMER | FEAT-MAP-013, FEAT-MAP-024, FEAT-MAP-036..039 |
| ROLE-03 ORGANIZER, ROLE-04 VENUE_MANAGER | FEAT-MAP-001..023, FEAT-MAP-025..035 |
| ROLE-05 STAFF | FEAT-MAP-013, FEAT-MAP-021, FEAT-MAP-036 (chế độ nội bộ), FEAT-MAP-038 (chỉ PUBLISHED được phân công) |
| ROLE-06 ACCOUNTANT | Chỉ FEAT-MAP-024 (như khách) |
| ROLE-07 OPERATOR | FEAT-MAP-019 (đọc), FEAT-MAP-021, FEAT-MAP-022, FEAT-MAP-025, FEAT-MAP-033 (đọc), FEAT-MAP-035, FEAT-MAP-036 (chế độ nội bộ) |
| ROLE-08 ANALYST | FEAT-MAP-021, FEAT-MAP-022 (tổng hợp), FEAT-MAP-020 (export) |
| ROLE-09 ADMIN | FEAT-MAP-019/021/022 (đọc, hỗ trợ) |
| ROLE-10 SUPER_ADMIN | Như ADMIN + PERM-MAP-012 (FEAT liên quan: cấu hình giới hạn ở BR-MAP-005/008/015/021) |

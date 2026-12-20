# Roles & Permissions — MOD-15 GSO

> Nguồn quy ước: [role-overview.md](../../05-roles-permissions/role-overview.md). Ma trận tổng hợp:
> [permission-matrix.md](../../05-roles-permissions/permission-matrix.md).
> Thứ tự kiểm tra: Authentication → Permission → Scope → Business rule/state guard → Invariant → Audit.
> **Không role nào** (kể cả Admin/Super Admin) được gán ghế thủ công, sửa lời giải, commit bỏ qua validator hoặc
> vượt INV-001 / INV-009 / INV-011 / INV-014 (BR-GSO-026, BR-GSO-033).
> Role của module theo đặc tả v2: Organizer, Operator, Analyst; Customer dùng các quyền `.own` qua Customer Portal.
> Audit: mọi hành động đánh dấu "Có" ghi `audit_logs` (shared kernel) qua `AuditService`; tra cứu/xuất nhật ký tại MOD-20.

## 1. Ma trận Action × Role

Chú thích: Allow · Deny · Own · Organization · Conditional (điều kiện ở §2) · Approval Required.

| PERM | Action | GUEST | CUSTOMER | ORGANIZER | VENUE_MANAGER | STAFF | ACCOUNTANT | OPERATOR | ANALYST | ADMIN | SUPER_ADMIN |
|---|---|---|---|---|---|---|---|---|---|---|---|
| PERM-GSO-001 | Gửi yêu cầu vào batch | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-GSO-002 | Rút yêu cầu | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-GSO-003 | Xem kết quả của mình | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-GSO-004 | Chấp nhận / từ chối kết quả | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-GSO-005 | Tạo batch | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-GSO-006 | Cấu hình batch | Deny | Deny | Conditional | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-GSO-007 | Mở batch | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-GSO-008 | Đóng batch sớm | Deny | Deny | Organization | Deny | Deny | Deny | Conditional | Deny | Deny | Deny |
| PERM-GSO-009 | Xem batch, items, chỉ số | Deny | Deny | Organization | Deny | Deny | Conditional | Allow | Conditional | Allow | Allow |
| PERM-GSO-010 | Duyệt commit (MANUAL_APPROVAL) | Deny | Deny | Conditional | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-GSO-011 | Hủy batch | Deny | Deny | Conditional | Deny | Deny | Deny | Conditional | Deny | Deny | Deny |
| PERM-GSO-012 | Ép fallback | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Deny | Deny |
| PERM-GSO-013 | Tạo dry-run so sánh | Deny | Deny | Organization | Deny | Deny | Deny | Allow | Conditional | Deny | Deny |
| PERM-GSO-014 | Xem báo cáo so sánh | Deny | Deny | Organization | Deny | Deny | Deny | Allow | Conditional | Allow | Allow |
| PERM-GSO-015 | Cập nhật giới hạn solver nền tảng | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Allow |
| PERM-GSO-016 | Xem phân tích kho ghế và nhu cầu | Deny | Deny | Organization | Deny | Deny | Deny | Allow | Conditional | Deny | Deny |
| PERM-GSO-017 | Quản lý hồ sơ trọng số | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-GSO-018 | Xem hồ sơ trọng số | Deny | Deny | Organization | Deny | Deny | Deny | Allow | Conditional | Deny | Deny |
| PERM-GSO-019 | Xem đánh giá kết quả batch | Deny | Deny | Organization | Deny | Deny | Conditional | Allow | Conditional | Allow | Allow |

¹ Người dùng giữ role này vẫn có `CUSTOMER` ngầm định (role-overview §2.1); thao tác như khách hàng đi qua quyền `CUSTOMER`, không qua role nghiệp vụ.

Lý do Deny đáng chú ý:

| Role | Lý do |
|---|---|
| VENUE_MANAGER | Quản lý sơ đồ (MOD-03), không quyết định bán vé |
| STAFF | SOD-05: không sửa đơn/đổi ghế |
| OPERATOR (duyệt commit) | Tách người vận hành và người quyết định bán (nguyên tắc như SOD-02) |
| ADMIN, SUPER_ADMIN (tạo/duyệt/hủy) | Nghiệp vụ bán vé thuộc tổ chức; Admin/SA chỉ đọc để hỗ trợ, không can thiệp phân bổ |
| ADMIN, SUPER_ADMIN (phân tích, hồ sơ trọng số) | Không thuộc role của module theo đặc tả v2; đọc batch/đánh giá đủ cho hỗ trợ |
| OPERATOR, ANALYST (quản lý hồ sơ trọng số) | Trọng số là chiến lược bán của ban tổ chức; Operator/Analyst chỉ đọc và dùng trong chạy thử |
| ACCOUNTANT (phân tích) | Không cần dữ liệu cấp ghế; đọc doanh thu qua PERM-GSO-009/019 |

## 2. Định nghĩa permission

| PERM | Code | Resource | Action | Role | Scope | Conditions | Restrictions | Approval | Audit |
|---|---|---|---|---|---|---|---|---|---|
| PERM-GSO-001 | `allocation_batch_item.submit.own` | allocation_batch_item | submit | CUSTOMER | Own | Batch `OPEN`, performance `ON_SALE`, admission token hợp lệ (nếu WRM bật) | 1 item hiệu lực/batch; không có hold CUSTOMER hiệu lực cùng suất | Không | Không (log ứng dụng) |
| PERM-GSO-002 | `allocation_batch_item.withdraw.own` | allocation_batch_item | withdraw | CUSTOMER | Own | Item `QUEUED`, batch `OPEN` | — | Không | Không |
| PERM-GSO-003 | `allocation_batch_item.read.own` | allocation_batch_item | read | CUSTOMER | Own | Item thuộc user | Không thấy item người khác, không thấy điểm của nhóm khác | Không | Không |
| PERM-GSO-004 | `allocation_batch_item.respond.own` | allocation_batch_item | accept / decline | CUSTOMER | Own | Item `HELD`, hold chưa hết hạn | Accept cần `Idempotency-Key` | Không | Có (accept/decline) |
| PERM-GSO-005 | `allocation_batch.create` | allocation_batch | create | ORGANIZER | Organization | Sự kiện thuộc tổ chức; performance `SCHEDULED`/`ON_SALE`; không có batch `OPEN` cùng performance/type | Type `BEST_AVAILABLE`; `LOTTERY` chỉ do hệ thống tạo; `DRY_RUN` qua PERM-GSO-013. Cũng là quyền dùng để áp dụng chạy thử thành batch `DRAFT` (API-GSO-026) | Không | Có |
| PERM-GSO-006 | `allocation_batch.configure` | allocation_batch | update | ORGANIZER | Organization | **Conditional:** batch `DRAFT` (BR-GSO-024) | Giá trị trong `allocation_solver_limits`; trọng số `revenue` ≤ `gso.max_revenue_weight`; chỉ chiến lược live (BR-GSO-039) | Không | Có (before/after) |
| PERM-GSO-007 | `allocation_batch.open` | allocation_batch | open | ORGANIZER | Organization | Batch `DRAFT`, performance `ON_SALE` | — | Không | Có |
| PERM-GSO-008 | `allocation_batch.close` | allocation_batch | close | ORGANIZER, OPERATOR | Organization / Platform | Batch `OPEN`. **Operator Conditional:** phải nhập lý do (sự cố, tải cao) | — | Không | Có |
| PERM-GSO-009 | `allocation_batch.read` | allocation_batch | read, list | ORGANIZER, ACCOUNTANT, OPERATOR, ANALYST, ADMIN, SUPER_ADMIN | Organization / Platform | **Accountant Conditional:** chỉ chỉ số doanh thu tổng hợp, scope Organization/Platform theo assignment. **Analyst Conditional:** dữ liệu ẩn danh (không user_id/email) | PII che (masked) với Operator/Admin/SA (role-overview §3) | Không | Có khi xem item chi tiết (PII masked) |
| PERM-GSO-010 | `allocation_batch.approve` | allocation_batch | approve | ORGANIZER | Organization | **Conditional:** batch `PENDING_APPROVAL`, validator pass, trong `gso.approval_timeout_seconds` | Không phải Operator/Admin/SA | — (chính là bước duyệt) | Có |
| PERM-GSO-011 | `allocation_batch.cancel` | allocation_batch | cancel | ORGANIZER, OPERATOR | Organization / Platform | **Conditional:** batch ∈ {DRAFT, OPEN, CLOSED, SOLVING, SOLVED, PENDING_APPROVAL}; Operator phải nhập lý do | Không hủy `COMMITTING`/`COMMITTED` (hold đã tạo do MOD-04 quản lý) | Không | Có |
| PERM-GSO-012 | `allocation_batch.force_fallback` | allocation_batch | force_fallback | OPERATOR | Platform | **Conditional:** batch `SOLVING`; có lý do | — | Không | Có |
| PERM-GSO-013 | `allocation_dry_run.create` | allocation_dry_run | create | ORGANIZER, OPERATOR, ANALYST | Organization / Platform | **Analyst Conditional:** nguồn là snapshot đã ẩn danh, dataset sinh tổng hợp hoặc `LIVE_INVENTORY` (chỉ dữ liệu ghế, nhu cầu ẩn danh); batch/performance nguồn thuộc scope | Kích thước ≤ `max_dry_run_seats`; chỉ ghi schema `lab` (INV-012) | Không | Có |
| PERM-GSO-014 | `allocation_comparison.read` | allocation_comparison | read | ORGANIZER, OPERATOR, ANALYST, ADMIN, SUPER_ADMIN | Organization / Platform | Analyst: theo scope assignment | Không chứa PII | Không | Không |
| PERM-GSO-015 | `allocation_solver_limit.update` | allocation_solver_limit | update | SUPER_ADMIN | Platform | Giá trị trong khoảng an toàn ([validations.md](validations.md) §5) | Áp dụng cho batch tạo sau thời điểm cập nhật | Không (đề xuất two-person rule — quyết định mở) | Có (before/after) |
| PERM-GSO-016 | `allocation_analysis.read` | allocation_analysis | read | ORGANIZER, OPERATOR, ANALYST | Organization / Platform | Performance thuộc scope. **Analyst Conditional:** theo scope assignment; endpoint chỉ trả số tổng hợp | Rate limit `gso.analysis_rate_limit_per_minute` (BR-GSO-035) | Không | Không (chỉ đọc tổng hợp) |
| PERM-GSO-017 | `allocation_objective_profile.manage` | allocation_objective_profile | create, update, archive | ORGANIZER | Organization | Hồ sơ phạm vi tổ chức hoặc sự kiện thuộc tổ chức | Không sửa hồ sơ mẫu; trần `revenue` (BR-GSO-036) | Không | Có (before/after) |
| PERM-GSO-018 | `allocation_objective_profile.read` | allocation_objective_profile | read, list | ORGANIZER, OPERATOR, ANALYST | Organization / Platform | **Analyst Conditional:** theo scope assignment | — | Không | Không |
| PERM-GSO-019 | `allocation_evaluation.read` | allocation_evaluation | read | ORGANIZER, ACCOUNTANT, OPERATOR, ANALYST, ADMIN, SUPER_ADMIN | Organization / Platform | **Accountant Conditional:** chỉ khối doanh thu tổng hợp. **Analyst Conditional:** không PII (endpoint không có PII) | — | Không | Không |

## 3. Separation of Duties trong module

| Quy tắc | Nội dung |
|---|---|
| Vận hành ≠ quyết định bán | Operator đóng sớm/hủy/ép fallback nhưng không duyệt commit (PERM-GSO-010 chỉ Organizer) |
| Cấu hình đóng băng | Cấu hình batch bất biến khi `OPEN` (BR-GSO-024, tương tự SOD-07); Operator chỉ có thể đóng/hủy có audit |
| Kết quả bốc thăm | Batch `LOTTERY` không cho chỉnh `priority_rank` và buộc `max_priority_inversions = 0` (BR-GSO-030; role-overview §5: không thay đổi kết quả lottery đã công bố) |
| Không can thiệp ghế | Không tồn tại API gán ghế thủ công trong GSO; điều chỉnh chỉ bằng hủy batch hoặc khách chọn ghế qua MOD-04 |

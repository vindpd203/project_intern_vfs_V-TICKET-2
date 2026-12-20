# Roles & Permissions — MOD-12 Adaptive Recovery Engine (RCV)

> Nguồn gốc: [role-overview.md](../../05-roles-permissions/role-overview.md). SoD áp dụng: **SOD-02**.
> Thứ tự kiểm tra: Authentication → Permission → Scope → State guard → Invariant → Audit.
> **Admin / Super Admin không có quyền vượt INV-011 hay SOD-02**: không duyệt, không thực thi phương án, không đổi ghế/vé thay khách.

## 1. Ma trận Action × Role

Cột: G = ROLE-01 Guest, CU = ROLE-02 Customer, OR = ROLE-03 Organizer, VM = ROLE-04 Venue Manager, ST = ROLE-05 Staff, AC = ROLE-06 Accountant, OP = ROLE-07 Operator, AN = ROLE-08 Analyst, AD = ROLE-09 Admin, SA = ROLE-10 Super Admin.

| PERM | Action | G | CU | OR | VM | ST | AC | OP | AN | AD | SA |
|---|---|---|---|---|---|---|---|---|---|---|---|
| PERM-RCV-001 | Báo cáo sự cố | Deny | Deny | Organization | Organization | Assigned | Deny | Allow | Deny | Deny | Deny |
| PERM-RCV-002 | Xem sự cố | Deny | Deny | Organization | Organization | Conditional | Organization | Allow | Deny | Allow | Allow |
| PERM-RCV-003 | Xác nhận sự cố (phong tỏa) | Deny | Deny | Deny | Deny | Deny | Deny | Allow | Deny | Deny | Deny |
| PERM-RCV-004 | Hủy bỏ sự cố | Deny | Deny | Deny | Deny | Deny | Deny | Allow | Deny | Deny | Deny |
| PERM-RCV-005 | Xem khách bị ảnh hưởng | Deny | Own | Organization | Deny | Deny | Organization | Allow | Deny | Conditional | Conditional |
| PERM-RCV-006 | Tạo phương án / chạy tối ưu | Deny | Deny | Deny | Deny | Deny | Deny | Allow | Deny | Deny | Deny |
| PERM-RCV-007 | Dry-run phương án | Deny | Deny | Deny | Deny | Deny | Deny | Allow | Deny | Deny | Deny |
| PERM-RCV-008 | Trình duyệt phương án | Deny | Deny | Deny | Deny | Deny | Deny | Approval Required | Deny | Deny | Deny |
| PERM-RCV-009 | Xem phương án | Deny | Deny | Organization | Deny | Deny | Organization | Allow | Deny | Allow | Allow |
| PERM-RCV-010 | Duyệt nghiệp vụ | Deny | Deny | Conditional | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-RCV-011 | Duyệt tài chính | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Deny | Deny | Deny |
| PERM-RCV-012 | Từ chối phương án | Deny | Deny | Organization | Deny | Deny | Conditional | Deny | Deny | Deny | Deny |
| PERM-RCV-013 | Thực thi phương án | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Deny | Deny |
| PERM-RCV-014 | Thay thế (supersede) phương án | Deny | Deny | Deny | Deny | Deny | Deny | Allow | Deny | Deny | Deny |
| PERM-RCV-015 | Tính toán lại | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Deny | Deny |
| PERM-RCV-016 | Xem đề xuất của mình | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-RCV-017 | Phản hồi đề xuất | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-RCV-018 | Gửi lại thông báo | Deny | Deny | Deny | Deny | Deny | Deny | Allow | Deny | Deny | Deny |
| PERM-RCV-019 | Sinh báo cáo sau sự cố | Deny | Deny | Deny | Deny | Deny | Deny | Allow | Deny | Deny | Deny |
| PERM-RCV-020 | Xem báo cáo sau sự cố | Deny | Deny | Organization | Organization | Deny | Organization | Allow | Conditional | Allow | Allow |
| PERM-RCV-021 | Cập nhật chính sách phục hồi | Deny | Deny | Conditional | Deny | Deny | Deny | Deny | Deny | Deny | Allow |
| PERM-RCV-022 | Đóng sự cố | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Deny | Deny |
| PERM-RCV-023 | Phân loại / đổi mức độ sự cố | Deny | Deny | Deny | Deny | Deny | Deny | Allow | Deny | Deny | Deny |
| PERM-RCV-024 | Phân công người xử lý | Deny | Deny | Conditional | Deny | Deny | Deny | Allow | Deny | Deny | Deny |
| PERM-RCV-025 | Ghi tiến độ sự cố | Deny | Deny | Organization | Organization | Assigned | Deny | Allow | Deny | Deny | Deny |
| PERM-RCV-026 | Xem dashboard sự cố | Deny | Deny | Organization | Organization | Deny | Organization | Allow | Conditional | Allow | Allow |
| PERM-RCV-027 | Yêu cầu tạm dừng / mở lại bán do sự cố | Deny | Deny | Organization | Deny | Deny | Deny | Allow | Deny | Deny | Deny |
| PERM-RCV-028 | Bàn giao ghế hỏng sang bảo trì | Deny | Deny | Deny | Organization | Deny | Deny | Allow | Deny | Deny | Deny |
| PERM-RCV-029 | Xem tác động thay đổi sơ đồ | Deny | Deny | Organization | Organization | Deny | Deny | Allow | Deny | Conditional | Conditional |
| PERM-RCV-030 | Yêu cầu lô hoàn tiền phục hồi | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Deny | Deny |
| PERM-RCV-031 | Xem tiến độ hoàn tiền / bồi hoàn của sự cố | Deny | Deny | Organization | Deny | Deny | Organization | Allow | Deny | Allow | Allow |
| PERM-RCV-032 | Thực thi hành động khắc phục sai lệch dữ liệu | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Deny | Deny |

¹ `Deny¹` — quy ước chung toàn bộ tài liệu ([permission-matrix §1](../../05-roles-permissions/permission-matrix.md#1-cách-đọc)): role nghiệp vụ này **tự nó** không cấp quyền; người dùng giữ role vẫn thao tác như khách hàng qua role `CUSTOMER` gán ngầm (role-overview §2.1), với scope Own và mọi giới hạn của Customer, không có ưu tiên.

Ghi chú: Organizer cũng là Customer khi tự mua vé — quyền `Own` áp dụng với vé của chính họ, không mở rộng sang duyệt phương án liên quan đến chính đơn của họ (xem PERM-RCV-010).

## 2. Định nghĩa permission

| PERM | Code | Resource | Action | Role | Scope | Conditions | Restrictions | Approval | Audit |
|---|---|---|---|---|---|---|---|---|---|
| PERM-RCV-001 | `incident.report` | incident | report | OP, OR, VM, ST | Platform / Organization / Venue / Assigned | Performance chưa bắt đầu; ST chỉ với performance được phân công; VM chỉ venue của mình | Chỉ tạo `REPORTED`, không phong tỏa | Không | Có |
| PERM-RCV-002 | `incident.read` | incident | read | OP, OR, VM, ST, AC, AD, SA | Platform / Organization | ST: chỉ incident do chính mình báo cáo | PII che | Không | Không (đọc thường) |
| PERM-RCV-003 | `incident.confirm` | incident | confirm | OP | Platform | Incident `REPORTED` | — | Không | Có |
| PERM-RCV-004 | `incident.dismiss` | incident | dismiss | OP | Platform | `REPORTED/ASSESSING`; lý do bắt buộc | Không dismiss khi đã có plan `PENDING_APPROVAL` trở đi | Không | Có |
| PERM-RCV-005 | `affected_booking.read` | affected_booking | read | CU, OR, AC, OP, AD, SA | Own / Organization / Platform | AD, SA: chỉ khi gắn support case hoặc incident ID | PII che (email `n***@gmail.com`, SĐT 3 số cuối); AC chỉ thấy số tiền | Không | Có (xem danh sách) |
| PERM-RCV-006 | `recovery_plan.create` | recovery_plan | create | OP | Platform | Incident `ASSESSING/PLANNING` | — | Không | Có |
| PERM-RCV-007 | `recovery_plan.simulate` | recovery_plan | simulate | OP | Platform | Plan `DRAFT` | Dữ liệu dry-run ở schema `sim` (INV-012) | Không | Có |
| PERM-RCV-008 | `recovery_plan.submit` | recovery_plan | submit | OP | Platform | Plan `SIMULATED`, dry-run còn hiệu lực | — | Có (PERM-RCV-010, PERM-RCV-011) | Có |
| PERM-RCV-009 | `recovery_plan.read` | recovery_plan | read | OR, AC, OP, AD, SA | Organization / Platform | — | PII che | Không | Không |
| PERM-RCV-010 | `recovery_plan.approve` | recovery_plan | approve | OR | Organization | Sự kiện thuộc tổ chức; người duyệt ≠ người tạo/trình (SOD-02) | — | Là bước duyệt | Có |
| PERM-RCV-011 | `recovery_plan.approve_compensation` | recovery_plan | approve_compensation | AC | Organization / Platform | `requiresFinancialApproval=true`; ≠ người tạo | — | Là bước duyệt | Có |
| PERM-RCV-012 | `recovery_plan.reject` | recovery_plan | reject | OR, AC | Organization / Platform | Plan `PENDING_APPROVAL`; AC chỉ khi phương án cần duyệt tài chính; comment bắt buộc | — | Không | Có |
| PERM-RCV-013 | `recovery_plan.execute` | recovery_plan | execute | OP | Platform | Plan `APPROVED`, đủ mọi phê duyệt | Không thực thi plan mình đã duyệt (không xảy ra vì OP không có quyền duyệt) | Đã duyệt trước | Có |
| PERM-RCV-014 | `recovery_plan.supersede` | recovery_plan | supersede | OP | Platform | Plan chưa `EXECUTING` | — | Không | Có |
| PERM-RCV-015 | `recovery_plan.recompute` | recovery_plan | recompute | OP | Platform | Vòng < `max_recompute_rounds`; còn đủ thời gian | — | Plan con cần duyệt lại | Có |
| PERM-RCV-016 | `recovery_offer.read.own` | recovery_offer | read | CU | Own | `owner_user_id = currentUser` | — | Không | Không |
| PERM-RCV-017 | `recovery_offer.respond.own` | recovery_offer | respond | CU | Own | Offer `OFFERED`, chưa quá hạn | Một lần | Không | Có |
| PERM-RCV-018 | `recovery_offer.resend` | recovery_offer | resend | OP | Platform | Offer `OFFERED`; ≤ 3 lần gửi lại/offer | — | Không | Có |
| PERM-RCV-019 | `recovery_report.generate` | recovery_report | generate | OP | Platform | Incident `RESOLVED` | — | Không | Có |
| PERM-RCV-020 | `recovery_report.read` | recovery_report | read | OR, VM, AC, OP, AN, AD, SA | Organization / Platform | AN: chỉ bản tổng hợp ẩn danh | Không PII | Không | Không |
| PERM-RCV-021 | `recovery_policy.update` | recovery_policy | update | OR, SA | Organization (event) / Platform | OR: chỉ trong biên nền tảng, không có incident mở | AD không có quyền | Không | Có |
| PERM-RCV-022 | `incident.close` | incident | close | OP | Platform | Incident `RESOLVED`, báo cáo đã sinh | — | Không | Có |
| PERM-RCV-023 | `incident.classify` | incident | classify | OP | Platform | Incident chưa đóng; đổi `type`/`scopeType` chỉ khi chưa có plan từ `PENDING_APPROVAL`; lý do bắt buộc khi ghi đè gợi ý | — | Không | Có |
| PERM-RCV-024 | `incident.assign` | incident | assign | OP, OR | Platform / Organization | OR: chỉ thêm người phối hợp thuộc tổ chức sở hữu sự kiện, không đổi người xử lý chính | Assignee chính phải có PERM-RCV-003 | Không | Có |
| PERM-RCV-025 | `incident.activity.create` | incident_activity | create | OP, OR, VM, ST | Platform / Organization / Assigned | ST: chỉ incident được phân công; VM: venue của mình | Append-only, không sửa/xóa | Không | Có (chính bản ghi activity) |
| PERM-RCV-026 | `incident.dashboard.read` | incident_dashboard | read | OR, VM, AC, OP, AN, AD, SA | Organization / Platform | AN: chỉ số tổng hợp ẩn danh, không danh sách incident | Không PII | Không | Không |
| PERM-RCV-027 | `incident.sales_pause` | incident | sales_pause | OP, OR | Platform / Organization | Performance `ON_SALE`/`SALES_PAUSED`; lý do bắt buộc | Thực thi qua MOD-02 | Không | Có |
| PERM-RCV-028 | `incident.maintenance_handover` | incident | maintenance_handover | OP, VM | Platform / Organization (venue) | Incident `SEAT_DAMAGE`/`STAGE_CHANGE`/`CAPACITY_REDUCTION`; booking của ghế đã giải quyết | Chỉ `BLOCKED → MAINTENANCE` qua BKG | Không | Có |
| PERM-RCV-029 | `seat_map_change_impact.read` | seat_map_change_impact | read | OR, VM, OP, AD, SA | Organization / Platform | AD, SA: chỉ khi là người duyệt bước của change request theo policy MOD-01 | Không PII | Không | Không |
| PERM-RCV-030 | `recovery_refund_batch.request` | recovery_refund_batch | request | OP | Platform | Plan `APPROVED`/`EXECUTING` có số refund ≥ ngưỡng, hoặc incident hủy chưa có lô sau thời gian chờ | Lô do Accountant duyệt ở MOD-08 (PERM-PAY-014) | Có (ở MOD-08) | Có |
| PERM-RCV-031 | `recovery_refund.read` | recovery_refund | read | OR, AC, OP, AD, SA | Organization / Platform | — | Chỉ số tiền và trạng thái, không dữ liệu thẻ/ví | Không | Không |
| PERM-RCV-032 | `corrective_action.execute` | corrective_action | execute | OP (AC duyệt) | Platform | Incident `BOOKING_DATA_MISMATCH`; hành động khớp `discrepancy.kind` | Hành động tiền: approval request MOD-01 bước Accountant; đổi ghế khách: qua offer (INV-011) | Có (hành động tiền) | Có |

### 2.1. Phê duyệt qua engine MOD-01 (đặc tả v2, ADR-014)

PERM-RCV-010, PERM-RCV-011, PERM-RCV-012 vẫn là **permission code** mà bước duyệt yêu cầu, nhưng quyết định được ghi tại engine phê duyệt chung của MOD-01 (`approval_requests`, `approval_steps`), không qua API riêng của RCV (API-RCV-013 Deprecated (ADR-014)). RCV tạo approval request `subject_type=RECOVERY_PLAN` khi submit; engine kiểm tra permission + scope của người duyệt ở từng bước; RCV phản ứng `identity.approval.approved`/`rejected` (BR-RCV-039). Bảng `plan_approvals` Deprecated (ADR-014).

## 3. Separation of Duties (SOD-02) — áp dụng cụ thể

| Bước | Người thực hiện | Không được là |
|---|---|---|
| Tạo / trình phương án | Operator (người tạo ghi `created_by`, `submitted_by`) | — |
| Duyệt nghiệp vụ | Organizer của tổ chức sở hữu sự kiện | `created_by`, `submitted_by` của plan |
| Duyệt tài chính (khi vượt ngưỡng) | Accountant | `created_by`, `submitted_by`, người duyệt nghiệp vụ |
| Thực thi | Operator | Người đã duyệt (bất kỳ loại) |

Kiểm tra SoD theo **user id**, không theo role — một người giữ nhiều role vẫn bị chặn (`403 RCV_SOD_VIOLATION`). RCV truyền `excludedApproverIds` (`created_by`, `submitted_by`) cho engine MOD-01 và kiểm tra lại khi thực thi (người thực thi ≠ mọi người đã duyệt trong request).

## 4. Liên kết

- [permission-matrix.md](../../05-roles-permissions/permission-matrix.md) · [operator.md](../../05-roles-permissions/operator.md) · [organizer.md](../../05-roles-permissions/organizer.md) · [accountant.md](../../05-roles-permissions/accountant.md) · [customer.md](../../05-roles-permissions/customer.md)
- Business rules: [business-rules.md](business-rules.md) (BR-RCV-012, BR-RCV-039)
- Yêu cầu đồng bộ: thêm PERM-RCV-023..032 vào [permission-matrix.md](../../05-roles-permissions/permission-matrix.md)

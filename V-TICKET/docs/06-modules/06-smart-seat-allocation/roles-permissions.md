# Roles & Permissions — MOD-06 SSA

> Nguồn quy ước: [role-overview.md](../../05-roles-permissions/role-overview.md). Ma trận tổng hợp: [permission-matrix.md](../../05-roles-permissions/permission-matrix.md).
> SSA **chỉ đọc** tồn kho và không giữ ghế, nên không có permission nào cho phép thay đổi `performance_seats`. Không role nào (kể cả Admin/Super Admin) tắt được ràng buộc cứng hoặc vượt invariant (BR-SSA-009, [business-invariants §3](../../03-business-analysis/business-invariants.md#3-nguyên-tắc-với-admin--super-admin)).

## 1. Ma trận Action × Role

Đặc tả v2 (M06) liệt kê role chính **Customer, Organizer, Analyst**; Operator, Venue Manager, Admin, Super Admin giữ quyền vận hành/quản trị đã có. Đồng bộ v2 **không thêm permission mới**: phương án thay thế (FEAT-SSA-017) dùng PERM-SSA-001 + PERM-SSA-003, kiểm tra lại trước khi giữ (FEAT-SSA-018) dùng PERM-SSA-003, bật/tắt chế độ (FEAT-SSA-015) dùng PERM-SSA-005, chỉ số theo chế độ dùng PERM-SSA-010.

Viết tắt: GU=ROLE-01 Guest, CU=ROLE-02 Customer, OR=ROLE-03 Organizer, VM=ROLE-04 Venue Manager, ST=ROLE-05 Staff, AC=ROLE-06 Accountant, OP=ROLE-07 Operator, AN=ROLE-08 Analyst, AD=ROLE-09 Admin, SA=ROLE-10 Super Admin.
`Deny¹` = role đó không có quyền, nhưng cùng người dùng vẫn dùng được qua role CUSTOMER ngầm định khi tự mua vé.

| PERM | Action | GU | CU | OR | VM | ST | AC | OP | AN | AD | SA |
|---|---|---|---|---|---|---|---|---|---|---|---|
| PERM-SSA-001 | Yêu cầu gợi ý ghế | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-SSA-002 | Chấm điểm lựa chọn thủ công | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-SSA-003 | Xem/so sánh request của mình | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-SSA-004 | Xem chính sách phân bổ sự kiện | Deny | Deny | Organization | Organization | Deny | Deny | Allow | Organization | Allow | Allow |
| PERM-SSA-005 | Sửa chính sách phân bổ sự kiện | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Deny | Deny | Conditional |
| PERM-SSA-006 | Xem trước chính sách (preview) | Deny | Deny | Organization | Deny | Deny | Deny | Allow | Organization | Deny | Allow |
| PERM-SSA-007 | Sửa mặc định nền tảng | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Allow |
| PERM-SSA-008 | Tạm dừng/mở lại gợi ý | Deny | Deny | Organization | Deny | Deny | Deny | Allow | Deny | Deny | Allow |
| PERM-SSA-009 | Xem log phân bổ | Deny | Deny | Organization | Deny | Deny | Deny | Allow | Organization | Conditional | Conditional |
| PERM-SSA-010 | Xem chỉ số phân bổ | Deny | Deny | Organization | Deny | Deny | Deny | Allow | Organization | Allow | Allow |

Ghi chú phạm vi: ANALYST cấp nền tảng (`scope_type=PLATFORM`) thấy mọi tổ chức; cấp tổ chức chỉ thấy tổ chức được gán. GUEST bị từ chối vì tính gợi ý tốn tài nguyên và cần gắn rate limit theo user (BR-SSA-017); Guest vẫn xem sơ đồ ghế công khai qua MOD-03.

## 2. Định nghĩa permission

### PERM-SSA-001 — `allocation.suggest`

| Trường | Nội dung |
|---|---|
| Resource / Action | `allocation` / `suggest` |
| Role | CUSTOMER |
| Scope | Own (request gắn `user_id` của người gọi) |
| Conditions | Performance `ON_SALE` và khách thuộc sales phase đang mở (BR-SSA-015); admission token hợp lệ nếu phòng chờ hoạt động (BR-SSA-016); không bị tạm dừng (BR-SSA-021); trong rate limit (BR-SSA-017) |
| Restrictions | Chỉ một nhóm/request (BR-SSA-023); không giữ ghế; chế độ phải thuộc `enabledModes` (BR-SSA-030); chuỗi phương án thay thế ≤ 3 (BR-SSA-033) |
| Approval | Không |
| Audit | Không ghi audit log (khối lượng lớn); ghi `allocation_requests` |
| API | API-SSA-001, API-SSA-010, API-SSA-012 |

### PERM-SSA-002 — `allocation.evaluate`

| Trường | Nội dung |
|---|---|
| Resource / Action | `allocation` / `evaluate` |
| Role | CUSTOMER |
| Scope | Own |
| Conditions | Như PERM-SSA-001; ghế thuộc performance trong path |
| Restrictions | Tối đa `order.max_tickets` ghế/lần |
| Approval | Không |
| Audit | Ghi `allocation_requests` source `SSA_EVALUATE` |
| API | API-SSA-002 |

### PERM-SSA-003 — `allocation_request.read.own`

| Trường | Nội dung |
|---|---|
| Resource / Action | `allocation_request` / `read` |
| Role | CUSTOMER |
| Scope | Own — request của người khác trả 404 (không lộ sự tồn tại) |
| Conditions | Request chưa quá `allocation.result_retention_hours` |
| Restrictions | Chỉ đọc tồn kho; API-SSA-013 không trả trạng thái cụ thể của ghế không khả dụng (BR-SSA-034) |
| Approval | Không |
| Audit | Không |
| API | API-SSA-003, API-SSA-004, API-SSA-012 (sở hữu request gốc), API-SSA-013 |

### PERM-SSA-004 — `allocation_policy.read`

| Trường | Nội dung |
|---|---|
| Resource / Action | `allocation_policy` / `read` |
| Role | ORGANIZER, VENUE_MANAGER, ANALYST (Organization); OPERATOR, ADMIN, SUPER_ADMIN (Platform) |
| Scope | Organization: sự kiện thuộc tổ chức; Platform: mọi sự kiện |
| Conditions | — |
| Restrictions | Chỉ đọc |
| Approval | Không |
| Audit | Không |
| API | API-SSA-005 |

### PERM-SSA-005 — `allocation_policy.update`

| Trường | Nội dung |
|---|---|
| Resource / Action | `allocation_policy` / `update` |
| Role | ORGANIZER (Organization); SUPER_ADMIN (Conditional) |
| Scope | Sự kiện của tổ chức |
| Conditions | Sự kiện không ở `COMPLETED`, `ARCHIVED`, `CANCELLED`, `REFUND_PROCESSING`; nếu có performance `ON_SALE` thì bắt buộc `reason`. SUPER_ADMIN chỉ trong phiên break-glass có lý do, cảnh báo Super Admin khác |
| Restrictions | Không sửa được ràng buộc cứng hay bảng 7 chế độ cố định (BR-SSA-009, BR-SSA-030); chỉ bật/tắt chế độ (`BEST_AVAILABLE`, `BALANCED` luôn bật); chỉ áp dụng cho request mới |
| Approval | Không. Nếu sau này yêu cầu duyệt khi đổi trong lúc mở bán, dùng engine phê duyệt chung của MOD-01 (quyết định mở) |
| Audit | Bắt buộc: before/after, actor, reason |
| API | API-SSA-006 |

### PERM-SSA-006 — `allocation_policy.preview`

| Trường | Nội dung |
|---|---|
| Resource / Action | `allocation_policy` / `preview` |
| Role | ORGANIZER, ANALYST (Organization); OPERATOR, SUPER_ADMIN (Platform) |
| Scope | Sự kiện trong phạm vi |
| Conditions | Performance có `performance_seats` (đã pre-materialize) |
| Restrictions | Không ghi log khách; log source `SSA_PREVIEW`; không hold |
| Approval | Không |
| Audit | Không |
| API | API-SSA-011 |

### PERM-SSA-007 — `allocation_policy.update.platform`

| Trường | Nội dung |
|---|---|
| Resource / Action | `allocation_policy` / `update` (scope platform) |
| Role | SUPER_ADMIN |
| Scope | Platform (dòng `event_id IS NULL`) |
| Conditions | Lý do bắt buộc |
| Restrictions | Như PERM-SSA-005 |
| Approval | Không (đề xuất two-person rule qua engine phê duyệt của MOD-01 — quyết định mở) |
| Audit | Bắt buộc |
| API | API-SSA-006 (path `/platform`) |

### PERM-SSA-008 — `allocation.suspend`

| Trường | Nội dung |
|---|---|
| Resource / Action | `allocation` / `suspend` (bao gồm resume) |
| Role | OPERATOR, SUPER_ADMIN (Platform); ORGANIZER (Organization) |
| Scope | Performance |
| Conditions | `reason` bắt buộc |
| Restrictions | Không ảnh hưởng hold/đơn đang có; không chặn chọn ghế thủ công |
| Approval | Không (hành động phòng vệ, cần nhanh) |
| Audit | Bắt buộc; thông báo Organizer khi Operator thực hiện |
| API | API-SSA-007 |

### PERM-SSA-009 — `allocation_request.read`

| Trường | Nội dung |
|---|---|
| Resource / Action | `allocation_request` / `read` (log) |
| Role | ORGANIZER, ANALYST (Organization/Platform); OPERATOR (Platform); ADMIN, SUPER_ADMIN (Conditional) |
| Scope | Organization hoặc Platform |
| Conditions | ADMIN/SUPER_ADMIN chỉ khi gắn mã support case/incident |
| Restrictions | ORGANIZER/OPERATOR thấy `userId` che (masked); ANALYST thấy pseudonym; không ai thấy email/điện thoại qua API này (BR-SSA-020) |
| Approval | Không |
| Audit | Ghi audit khi ADMIN/SUPER_ADMIN truy cập |
| API | API-SSA-008 |

### PERM-SSA-010 — `allocation_metrics.read`

| Trường | Nội dung |
|---|---|
| Resource / Action | `allocation_metrics` / `read` |
| Role | ORGANIZER, ANALYST (Organization/Platform); OPERATOR, ADMIN, SUPER_ADMIN (Platform) |
| Scope | Organization hoặc Platform |
| Conditions | — |
| Restrictions | Chỉ số tổng hợp, không dữ liệu cá nhân |
| Approval | Không |
| Audit | Không |
| API | API-SSA-009 |

## 3. Separation of Duties & giới hạn đặc quyền

| Quy tắc | Áp dụng trong SSA |
|---|---|
| Không role nào tắt ràng buộc cứng | Schema policy không có trường cho số vé/hạng vé/ngân sách/accessibility/liền nhau (BR-SSA-009) |
| Least privilege | Analyst chỉ dữ liệu pseudonym; Venue Manager chỉ đọc policy (để kiểm tra tiêu điểm sân khấu khớp sơ đồ) |
| SOD-07 (tinh thần công bằng) | Đổi trọng số trong lúc mở bán được phép nhưng bắt buộc lý do + audit; đề xuất khóa đổi trọng số khi có batch MOD-15/lottery MOD-16 đang chạy — quyết định mở |
| Self-escalation | Organizer không tự cấp PERM-SSA-007 (gán role do MOD-01 kiểm soát) |
| Audit | Cập nhật policy/suspension ghi qua `AuditService` vào `audit_logs` (shared kernel); tra cứu/xuất audit thuộc MOD-20 |

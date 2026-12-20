# Roles & Permissions — MOD-09 Ticket Issuance & Check-in (TKT)

> Tuân thủ [role-overview.md](../../05-roles-permissions/role-overview.md). Quyền `Own` đến từ role `CUSTOMER` gán ngầm; cột của role khác chỉ thể hiện quyền của chính role đó (`Deny¹`, chú thích dưới ma trận).
> **Không role nào** (kể cả Admin/Super Admin) được tạo vé không có đơn hàng, tạo hai vé hợp lệ cho một ghế (INV-002), check-in một vé hai lần (INV-006), để vé không có chủ (INV-007) hay đổi ghế đã xác nhận khi chưa có chấp thuận (INV-011). Không có API "tạo vé thủ công" hay "hủy check-in".

## 1. Ma trận quyền (Action × 10 role)

| PERM | Code | GUEST | CUSTOMER | ORGANIZER | VENUE_MANAGER | STAFF | ACCOUNTANT | OPERATOR | ANALYST | ADMIN | SUPER_ADMIN |
|---|---|---|---|---|---|---|---|---|---|---|---|
| PERM-TKT-001 | `ticket.read.own` | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-TKT-002 | `ticket.read.organization` | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-TKT-003 | `ticket.read.platform` | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Conditional | Conditional |
| PERM-TKT-004 | `ticket.qr.own` | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-TKT-005 | `ticket.download_pdf.own` | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-TKT-006 | `ticket.transfer.own` | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-TKT-007 | `ticket.reissue.own` | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-TKT-008 | `ticket.reissue` | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Conditional | Deny |
| PERM-TKT-009 | `ticket.revoke` | Deny | Deny | Conditional | Deny | Deny | Deny | Conditional | Deny | Conditional | Deny |
| PERM-TKT-010 | `ticket_ownership.read` | Deny | Own | Organization | Deny | Deny | Deny | Conditional | Deny | Conditional | Deny |
| PERM-TKT-011 | `ticket.verify.assigned` | Deny | Deny | Deny | Deny | Assigned | Deny | Deny | Deny | Deny | Deny |
| PERM-TKT-012 | `ticket.checkin.assigned` | Deny | Deny | Deny | Deny | Assigned | Deny | Deny | Deny | Deny | Deny |
| PERM-TKT-013 | `checkin_stats.read` | Deny | Deny | Organization | Conditional | Assigned | Deny | Allow | Organization | Allow | Allow |
| PERM-TKT-014 | `gate.manage` | Deny | Deny | Organization | Organization | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-TKT-015 | `staff_assignment.manage` | Deny | Deny | Organization | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| PERM-TKT-016 | `checkin_offline.manage` | Deny | Deny | Deny | Deny | Deny | Deny | Allow | Deny | Deny | Deny |
| PERM-TKT-017 | `ticket_signing_key.rotate` | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Allow |
| PERM-TKT-018 | `checkin.read` | Deny | Deny | Organization | Deny | Assigned | Deny | Allow | Deny | Allow | Deny |
| PERM-TKT-019 | `ticket.attendee.update.own` | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-TKT-020 | `ticket.email.resend.own` | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-TKT-021 | `ticket.transfer.respond.own` | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-TKT-022 | `ticket.checkin_manual.assigned` | Deny | Deny | Deny | Deny | Assigned | Deny | Deny | Deny | Deny | Deny |
| PERM-TKT-023 | `checkin_exception.request.assigned` | Deny | Deny | Deny | Deny | Assigned | Deny | Deny | Deny | Deny | Deny |
| PERM-TKT-024 | `checkin_exception.approve` | Deny | Deny | Organization | Deny | Deny | Deny | Allow | Deny | Deny | Deny |
| PERM-TKT-025 | `gate_dispatch.manage` | Deny | Deny | Organization | Conditional | Deny | Deny | Allow | Deny | Deny | Deny |
| PERM-TKT-026 | `scan_anomaly.read` | Deny | Deny | Organization | Deny | Deny | Deny | Allow | Conditional | Allow | Deny |
| PERM-TKT-027 | `support_case.manage.own` | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-TKT-028 | `support_case.read` | Deny | Deny | Organization | Deny | Assigned | Conditional | Allow | Deny | Conditional | Deny |
| PERM-TKT-029 | `support_case.handle` | Deny | Deny | Deny | Deny | Assigned | Conditional | Allow | Deny | Conditional | Deny |
| PERM-TKT-030 | `support_case.assign` | Deny | Deny | Deny | Deny | Deny | Deny | Allow | Deny | Allow | Deny |
| PERM-TKT-031 | `support_case.escalate` | Deny | Deny | Deny | Deny | Assigned | Conditional | Allow | Deny | Deny | Deny |
| PERM-TKT-032 | `support_satisfaction.read` | Deny | Deny | Organization | Deny | Deny | Deny | Allow | Organization | Allow | Deny |

¹ `Deny¹` — quy ước chung toàn bộ tài liệu ([permission-matrix §1](../../05-roles-permissions/permission-matrix.md#1-cách-đọc)): role nghiệp vụ này **tự nó** không cấp quyền; người dùng giữ role vẫn thao tác như khách hàng qua role `CUSTOMER` gán ngầm (role-overview §2.1), với scope Own và mọi giới hạn của Customer, không có ưu tiên.

Ghi chú: người thuộc tổ chức muốn soát vé phải được phân công role `STAFF` (một user có thể giữ nhiều role). ANALYST cấp nền tảng: `checkin_stats.read` trên toàn nền tảng, chỉ dữ liệu tổng hợp.

## 2. Định nghĩa permission

| PERM | Code | Resource | Action | Role | Scope | Conditions | Restrictions | Approval | Audit |
|---|---|---|---|---|---|---|---|---|---|
| PERM-TKT-001 | `ticket.read.own` | ticket | read | CUSTOMER | Own | `owner_user_id = user` (vé `VOIDED` đã chuyển đi không còn hiển thị cho người cũ, chỉ trong lịch sử) | — | — | Không |
| PERM-TKT-002 | `ticket.read.organization` | ticket | read | ORGANIZER | Organization | Vé thuộc sự kiện của tổ chức | Tên chủ vé che; không email/phone | — | Không |
| PERM-TKT-003 | `ticket.read.platform` | ticket | read | OPERATOR, ADMIN, SUPER_ADMIN | Platform | Operator/Admin: cần `supportCaseId` hoặc `incidentId`, PII che; Super Admin: chỉ break-glass | — | — | Có (lý do) |
| PERM-TKT-004 | `ticket.qr.own` | ticket | qr | CUSTOMER | Own | Vé `ISSUED` | Rate limit 30 req/giờ/vé | — | Không |
| PERM-TKT-005 | `ticket.download_pdf.own` | ticket | download_pdf | CUSTOMER | Own | Vé `ISSUED` | 10 lần/giờ/vé | — | Có |
| PERM-TKT-006 | `ticket.transfer.own` | ticket | transfer | CUSTOMER | Own | BR-TKT-017, BR-TKT-033 (gửi yêu cầu, hủy yêu cầu của mình) | Chỉ chủ vé hiện tại | — | Có |
| PERM-TKT-007 | `ticket.reissue.own` | ticket | reissue | CUSTOMER | Own | BR-TKT-016, `reissue_count < 3` | — | — | Có |
| PERM-TKT-008 | `ticket.reissue` | ticket | reissue | OPERATOR (support), ADMIN (dispute) | Platform | `reason` + `supportCaseId`; đổi ghế chỉ qua MOD-12 có offer `ACCEPTED` | Không tạo thêm vé cho ghế khác khi chưa có chấp thuận (INV-011) | — | Có |
| PERM-TKT-009 | `ticket.revoke` | ticket | revoke | ORGANIZER (sự kiện của tổ chức), OPERATOR, ADMIN (dispute) | Organization / Platform | Lý do `FRAUD`/`DISPUTE` + ghi chú; vé chưa `CHECKED_IN` | Thu hồi do hoàn tiền chỉ hệ thống thực hiện | — (thông báo Accountant để xử lý tiền theo MOD-08) | Có |
| PERM-TKT-010 | `ticket_ownership.read` | ticket_ownership | read | CUSTOMER, ORGANIZER, OPERATOR, ADMIN | Own / Organization / Platform | Operator/Admin: cần case id | PII che ngoài Own | — | Có (ngoài Own) |
| PERM-TKT-011 | `ticket.verify.assigned` | ticket | verify | STAFF | Assigned | Assignment `ACTIVE`, đúng suất diễn (và cổng nếu gán cổng) | Chỉ thấy tên che, ghế, hạng, trạng thái | — | Có (bản ghi `checkins`) |
| PERM-TKT-012 | `ticket.checkin.assigned` | ticket | checkin | STAFF | Assigned | Như trên + trong cửa sổ check-in | Không sửa đơn, không hoàn tiền, không đổi ghế (SOD-05) | — | Có |
| PERM-TKT-013 | `checkin_stats.read` | checkin_stats | read | ORGANIZER, VENUE_MANAGER (địa điểm của mình), STAFF (cổng mình), OPERATOR, ANALYST, ADMIN, SUPER_ADMIN (giám sát tổng hợp nền tảng như PERM-WRM-009, PERM-SSA-010) | Theo cột | Dữ liệu tổng hợp | Không PII | — | Không |
| PERM-TKT-014 | `gate.manage` | gate | sync/update | ORGANIZER, VENUE_MANAGER | Organization / Venue | Suất diễn của tổ chức / tại địa điểm thuộc scope; cổng sinh từ `venue_gates` (BR-TKT-047) | Không xóa cổng đã có check-in (chỉ `INACTIVE`); không tạo cổng ngoài danh mục địa điểm | — | Có |
| PERM-TKT-015 | `staff_assignment.manage` | staff_assignment | create/revoke | ORGANIZER | Organization | Staff là thành viên tổ chức; suất diễn chưa kết thúc + 24 h | Không tự phân công cho chính mình nếu không có role STAFF | — | Có |
| PERM-TKT-016 | `checkin_offline.manage` | gate | enable_offline | OPERATOR | Platform | Theo yêu cầu của Organizer; ghi lý do | Cửa sổ offline ≤ 30 phút | — | Có |
| PERM-TKT-017 | `ticket_signing_key.rotate` | ticket_signing_key | rotate | SUPER_ADMIN | Platform | Lý do bắt buộc; `compromised=true` kích hoạt tăng `qr_version` | Không xem/xuất khóa riêng | — | Có + cảnh báo Super Admin khác |
| PERM-TKT-018 | `checkin.read` | checkin | read | ORGANIZER, STAFF (lượt quét của mình), OPERATOR, ADMIN | Organization / Assigned / Platform | Bao gồm lịch sử xác thực theo vé (FEAT-TKT-021, API-TKT-043); Operator/Admin cần `supportCaseId` hoặc `incidentId` (BR-TKT-039) | PII che | — | Có (Operator/Admin) |
| PERM-TKT-019 | `ticket.attendee.update.own` | ticket | update_attendee | CUSTOMER | Own | Vé `ISSUED`, trước hạn chót (BR-TKT-029) | — | — | Có |
| PERM-TKT-020 | `ticket.email.resend.own` | ticket | resend_email | CUSTOMER | Own | Vé `ISSUED`; email đã xác thực | 3 lần/giờ/vé | — | Có |
| PERM-TKT-021 | `ticket.transfer.respond.own` | ticket_transfer | accept/decline | CUSTOMER | Own (người nhận của transfer) | Transfer `PENDING`, chưa hết hạn; tài khoản không bị khóa | Không chấp nhận hộ người khác | — | Có |
| PERM-TKT-022 | `ticket.checkin_manual.assigned` | ticket | checkin_manual | STAFF | Assigned | Như PERM-TKT-012; bước xem trước bắt buộc (BR-TKT-034) | 20 lượt/phút/thiết bị; khóa 5 phút sau 5 lần sai | — | Có (bản ghi `checkins`) |
| PERM-TKT-023 | `checkin_exception.request.assigned` | checkin_exception | request | STAFF | Assigned | Lượt quét gốc của chính Staff ≤ 10 phút, lý do được phép (BR-TKT-035) | Không tự duyệt | — (tạo approval request) | Có |
| PERM-TKT-024 | `checkin_exception.approve` | checkin_exception | approve/reject | ORGANIZER (sự kiện của tổ chức), OPERATOR | Organization / Platform | Quyết định qua engine phê duyệt MOD-01; người duyệt ≠ người yêu cầu | Không duyệt lý do ngoài danh sách; không vượt INV-006 | Đây là bước phê duyệt | Có |
| PERM-TKT-025 | `gate_dispatch.manage` | gate_dispatch | create/cancel | ORGANIZER, VENUE_MANAGER (Conditional: suất diễn tại địa điểm mình quản lý), OPERATOR | Organization / Venue / Platform | Suất trong cửa sổ check-in; cổng đích `ACTIVE` (BR-TKT-037) | Thời hạn 5–120 phút | — | Có |
| PERM-TKT-026 | `scan_anomaly.read` | scan_anomaly | read/acknowledge | ORGANIZER, OPERATOR, ADMIN; ANALYST (Conditional: chỉ số tổng hợp, không `ticketRef`/thiết bị) | Organization / Platform | — | PII che | — | Có (xử lý cảnh báo) |
| PERM-TKT-027 | `support_case.manage.own` | support_case | create/reply/attach/withdraw/reopen/rate | CUSTOMER | Own | Đối tượng liên kết thuộc khách (BR-TKT-040) | 5 case mới/ngày; không gửi ghi chú nội bộ | — | Có |
| PERM-TKT-028 | `support_case.read` | support_case | read | ORGANIZER (case của sự kiện tổ chức, dạng che, chỉ đọc), STAFF (case thuộc suất/cổng được phân công), ACCOUNTANT (Conditional: case hàng đợi Accountant trong tổ chức hoặc nền tảng), OPERATOR, ADMIN (Conditional: case đã chuyển cấp 3) | Theo cột | — | Ghi chú nội bộ chỉ người xử lý thấy; Organizer không thấy ghi chú nội bộ | — | Có (Operator/Admin) |
| PERM-TKT-029 | `support_case.handle` | support_case | self_assign/reply/attach/transition/resolve | STAFF (Assigned), ACCOUNTANT (Conditional: category thanh toán/hoàn tiền), OPERATOR, ADMIN (Conditional: cấp 3) | Assigned / Organization / Platform | BR-TKT-041 | Không thực hiện hoàn tiền/cấp lại trong TKT case — hành động ở module sở hữu với quyền riêng (SOD-05, SOD-01) | — | Có |
| PERM-TKT-030 | `support_case.assign` | support_case | assign/reassign | OPERATOR, ADMIN | Platform | Người được gán có PERM-TKT-029 trong scope của case | — | — | Có |
| PERM-TKT-031 | `support_case.escalate` | support_case | escalate | STAFF (Assigned), ACCOUNTANT (Conditional), OPERATOR | Assigned / Organization / Platform | Lý do bắt buộc (BR-TKT-042) | Tối đa cấp 3 | — | Có |
| PERM-TKT-032 | `support_satisfaction.read` | support_satisfaction | read | ORGANIZER, ANALYST (Organization hoặc Platform), OPERATOR, ADMIN | Theo cột | Dữ liệu tổng hợp | Không PII, không nội dung case | — | Không |

## 3. Separation of Duties

| SoD | Áp dụng trong TKT |
|---|---|
| SOD-05 | Staff chỉ có PERM-TKT-011/012/013/018/022/023/028/029/031 trong phạm vi Assigned; không có quyền thu hồi, cấp lại, chuyển nhượng hộ, hoàn tiền, không tự duyệt ngoại lệ check-in (PERM-TKT-024) |
| Người yêu cầu ≠ người duyệt | Ngoại lệ check-in (FEAT-TKT-019): engine phê duyệt MOD-01 từ chối quyết định của chính người yêu cầu |
| SOD-01 (liên quan) | Accountant xử lý khiếu nại thanh toán trong TKT nhưng việc duyệt hoàn tiền vẫn theo quy tắc của MOD-08 (người tạo yêu cầu hoàn không tự duyệt) |
| SOD-02 | Đổi ghế (cấp lại có `RECOVERY_SEAT_CHANGE`) chỉ thực thi khi plan đã được duyệt và khách đã chấp nhận offer; Operator chỉ thực thi |
| Least privilege | Staff assignment tự hết hạn sau giờ kết thúc + 24 h (role-overview §3) |

## 4. Những điều không ai được làm

| Hành động bị cấm | Cơ chế chặn |
|---|---|
| Tạo vé không qua `booking.order.paid` | Không có API; chỉ consumer nội bộ ghi `tickets` |
| Hai vé hợp lệ cho một ghế | Partial unique `tickets(performance_seat_id) WHERE status IN ('ISSUED','LOCKED','CHECKED_IN')` |
| Check-in lại / hủy check-in | Partial unique `checkins(ticket_id) WHERE result='ACCEPTED'`; `CHECKED_IN` không có chuyển ra |
| Khôi phục vé `REVOKED`/`VOIDED` | Trạng thái kết thúc trong state machine; guard ở domain |
| Xem/xuất khóa ký riêng | Khóa riêng chỉ trong secret store, không có API đọc |

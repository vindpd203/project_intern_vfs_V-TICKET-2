# Roles & Permissions — MOD-20 Transaction Time Machine (TTM)

> Nguồn gốc: [role-overview.md](../../05-roles-permissions/role-overview.md). SoD áp dụng: **SOD-06** (người thực hiện giao dịch bù trừ không tự duyệt). PII che mặc định (role-overview §3).
> **Admin / Super Admin không có quyền sửa/xóa `domain_events`, `audit_logs`, posting sổ cái** (INV-003, INV-013) — không tồn tại API như vậy trong TTM. Super Admin tự tạo bù trừ vẫn cần người khác duyệt.

## 1. Ma trận Action × Role

Cột: G = ROLE-01 Guest, CU = ROLE-02 Customer, OR = ROLE-03 Organizer, VM = ROLE-04 Venue Manager, ST = ROLE-05 Staff, AC = ROLE-06 Accountant, OP = ROLE-07 Operator, AN = ROLE-08 Analyst, AD = ROLE-09 Admin, SA = ROLE-10 Super Admin.

| PERM | Action | G | CU | OR | VM | ST | AC | OP | AN | AD | SA |
|---|---|---|---|---|---|---|---|---|---|---|---|
| PERM-TTM-001 | Xem event timeline | Deny | Deny | Deny | Deny | Deny | Conditional | Allow | Deny | Allow | Allow |
| PERM-TTM-002 | Tìm giao dịch | Deny | Deny | Deny | Deny | Deny | Conditional | Allow | Deny | Allow | Allow |
| PERM-TTM-003 | Tạo snapshot | Deny | Deny | Deny | Deny | Deny | Deny | Allow | Deny | Deny | Allow |
| PERM-TTM-004 | Xem snapshot | Deny | Deny | Deny | Deny | Deny | Conditional | Allow | Deny | Allow | Allow |
| PERM-TTM-005 | Tái dựng trạng thái | Deny | Deny | Deny | Deny | Deny | Conditional | Allow | Deny | Allow | Allow |
| PERM-TTM-006 | So sánh trạng thái | Deny | Deny | Deny | Deny | Deny | Conditional | Allow | Deny | Allow | Allow |
| PERM-TTM-007 | Tạo phiên replay | Deny | Deny | Deny | Deny | Deny | Conditional | Allow | Deny | Deny | Allow |
| PERM-TTM-008 | Xem phiên replay | Deny | Deny | Deny | Deny | Deny | Conditional | Allow | Deny | Allow | Allow |
| PERM-TTM-009 | Ghi RCA | Deny | Deny | Deny | Deny | Deny | Deny | Allow | Deny | Deny | Allow |
| PERM-TTM-010 | Xem trace | Deny | Deny | Deny | Deny | Deny | Deny | Allow | Deny | Allow | Allow |
| PERM-TTM-011 | Chạy what-if | Deny | Deny | Deny | Deny | Deny | Deny | Allow | Conditional | Deny | Allow |
| PERM-TTM-012 | Tạo giao dịch bù trừ | Deny | Deny | Deny | Deny | Deny | Conditional | Approval Required | Deny | Deny | Deny |
| PERM-TTM-013 | Duyệt giao dịch bù trừ | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Deny | Conditional | Conditional |
| PERM-TTM-014 | Thực thi giao dịch bù trừ | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Deny | Deny |
| PERM-TTM-015 | Hủy giao dịch bù trừ | Deny | Deny | Deny | Deny | Deny | Conditional | Conditional | Deny | Deny | Deny |
| PERM-TTM-016 | Xem lịch sử phục hồi | Deny | Deny | Organization | Deny | Deny | Organization | Allow | Conditional | Allow | Allow |
| PERM-TTM-017 | Xem audit trail | Deny | Deny | Deny | Deny | Deny | Conditional | Conditional | Deny | Allow | Allow |
| PERM-TTM-018 | Xuất audit trail | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Allow |
| PERM-TTM-019 | Mở PII có lý do | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Conditional | Conditional |
| PERM-TTM-020 | Xem danh mục & độ phủ lịch sử | Deny | Deny | Deny | Deny | Deny | Deny | Allow | Deny | Allow | Allow |
| PERM-TTM-021 | Chạy đối chiếu xuyên module | Deny | Deny | Deny | Deny | Deny | Conditional | Allow | Deny | Deny | Allow |
| PERM-TTM-022 | Xem kết quả đối chiếu | Deny | Deny | Deny | Deny | Deny | Conditional | Allow | Deny | Allow | Allow |
| PERM-TTM-023 | Quản lý hồ sơ điều tra (tạo, phân tích, kết luận, đóng) | Deny | Deny | Deny | Deny | Deny | Conditional | Allow | Deny | Deny | Allow |
| PERM-TTM-024 | Xem hồ sơ điều tra | Deny | Deny | Deny | Deny | Deny | Conditional | Allow | Deny | Allow | Allow |
| PERM-TTM-025 | Xuất báo cáo điều tra | Deny | Deny | Deny | Deny | Deny | Conditional | Allow | Deny | Allow | Allow |

Ghi chú: Accountant tạo bù trừ tài chính (PERM-TTM-012 Conditional) cũng cần **một Accountant khác** hoặc SA duyệt (SOD-06). Super Admin không tạo bù trừ (Deny) để luôn còn người duyệt độc lập ở cấp cao nhất.

## 2. Định nghĩa permission

| PERM | Code | Resource | Action | Role | Scope | Conditions | Restrictions | Approval | Audit |
|---|---|---|---|---|---|---|---|---|---|
| PERM-TTM-001 | `event_timeline.read` | event_timeline | read | AC, OP, AD, SA | Platform; AC: Organization/Platform | AC: chỉ aggregate Order/Payment/Refund (tài chính) | PII che | Không | Có |
| PERM-TTM-002 | `transaction.search` | transaction | search | AC, OP, AD, SA | như trên | Có khóa hẹp (BR-TTM-016) | PII che; userId lưu hash trong audit | Không | Có |
| PERM-TTM-003 | `state_snapshot.create` | state_snapshot | create | OP, SA | Platform | Projector có sẵn | — | Không | Có |
| PERM-TTM-004 | `state_snapshot.read` | state_snapshot | read | AC, OP, AD, SA | như PERM-TTM-001 | AC: tài chính | PII che | Không | Có |
| PERM-TTM-005 | `state.reconstruct` | state | reconstruct | AC, OP, AD, SA | như PERM-TTM-001 | AC: tài chính | PII che | Không | Có |
| PERM-TTM-006 | `state.compare` | state | compare | AC, OP, AD, SA | như PERM-TTM-001 | AC: tài chính | PII che | Không | Có |
| PERM-TTM-007 | `replay_session.create` | replay_session | create | AC, OP, SA | Platform | AC: chỉ dải aggregate tài chính; ≤ 2 phiên chạy/user | Sandbox, không ghi production | Không | Có |
| PERM-TTM-008 | `replay_session.read` | replay_session | read | AC, OP, AD, SA | Platform | AC: phiên của mình | — | Không | Có |
| PERM-TTM-009 | `root_cause_analysis.write` | root_cause_analysis | write | OP, SA | Platform | Có ≥ 1 bằng chứng | — | Không | Có |
| PERM-TTM-010 | `trace.read` | trace | read | OP, AD, SA | Platform | — | Attribute PII bị lọc | Không | Có |
| PERM-TTM-011 | `what_if.run` | what_if | run | OP, AN, SA | Platform | AN: chỉ phiên `piiMode=ANONYMIZED` | Kết quả chỉ tham khảo (BR-TTM-015) | Không | Có |
| PERM-TTM-012 | `compensation.create` | compensation | create | AC, OP | Platform / Organization | AC: chỉ loại tài chính; có bằng chứng + lý do | Chỉ loại trong danh mục (BR-TTM-003) | Có (PERM-TTM-013) | Có |
| PERM-TTM-013 | `compensation.approve` | compensation | approve | AC, AD, SA | Platform / Organization | AC: loại tài chính; AD: phi tài chính; SA: duyệt thứ hai khi > ngưỡng hoặc thay thế người duyệt; người duyệt ∉ {người tạo, người thực thi} | — | Là bước duyệt | Có |
| PERM-TTM-014 | `compensation.execute` | compensation | execute | OP | Platform | `APPROVED`; người thực thi ≠ người duyệt | — | Đã duyệt | Có |
| PERM-TTM-015 | `compensation.cancel` | compensation | cancel | AC, OP | Platform | Chỉ người tạo; trạng thái `DRAFT/PENDING_APPROVAL/APPROVED` | — | Không | Có |
| PERM-TTM-016 | `recovery_history.read` | recovery_history | read | OR, AC, OP, AN, AD, SA | Organization / Platform | AN: chỉ tổng hợp ẩn danh | PII che | Không | Không |
| PERM-TTM-017 | `audit_trail.read` | audit_trail | read | AC, OP, AD, SA | Platform | AC: hành động tài chính; OP: hành động vận hành (booking, recovery, ttm) | PII che | Không | Có |
| PERM-TTM-018 | `audit_trail.export` | audit_trail | export | AD, SA | Platform | AD: ≤ 90 ngày, che PII; SA: như AD + có thể kèm định danh nội bộ | — | Không | Có + cảnh báo SA khác khi AD xuất |
| PERM-TTM-019 | `pii.reveal` | pii | reveal | OP, AD, SA | Platform | OP/AD: `reason` + `caseRef` (incident/support case); SA: break-glass có lý do, cảnh báo SA khác | Token 15 phút, phạm vi một bản ghi/aggregate | Không | Có |
| PERM-TTM-020 | `history_catalog.read` | history_catalog | read | OP, AD, SA | Platform | — | Chỉ số đếm, không nội dung event | Không | Không |
| PERM-TTM-021 | `consistency_check.run` | consistency_check | run | AC, OP, SA | Platform; AC: Organization/Platform | AC: luật tài chính (C2, C3, C4) hoặc mở từ mục đối soát PAY trong scope; phạm vi BR-TTM-023 | Chỉ đọc dữ liệu module khác | Không | Có |
| PERM-TTM-022 | `consistency_check.read` | consistency_check | read | AC, OP, AD, SA | như PERM-TTM-021 | AC: check do mình tạo hoặc trong scope | PII che | Không | Có |
| PERM-TTM-023 | `investigation.manage` | investigation | manage | AC, OP, SA | Platform; AC: Organization/Platform | AC: hồ sơ nguồn khiếu nại thanh toán/hoàn tiền, phân tích luồng REFUND/CHECKOUT tài chính | Không thực thi lệnh production (bù trừ đi qua PERM-TTM-012..014) | Không | Có |
| PERM-TTM-024 | `investigation.read` | investigation | read | AC, OP, AD, SA | như PERM-TTM-023 | AC: hồ sơ tài chính trong scope | PII che | Không | Có |
| PERM-TTM-025 | `investigation_report.export` | investigation_report | export | AC, OP, AD, SA | như PERM-TTM-023 | Hồ sơ `CONCLUDED` hoặc `CLOSED`; AC: hồ sơ tài chính | File che PII, link 1 giờ | Không | Có |

## 3. SOD-06 — áp dụng cụ thể

| Vai trò trong một compensation | Người | Ràng buộc |
|---|---|---|
| Người tạo | OP hoặc AC | — |
| Người duyệt 1 | AC (tài chính) / AD (phi tài chính) | ≠ người tạo |
| Người duyệt 2 (khi > `ttm.compensation_dual_approval_vnd`) | SA | ≠ người tạo, ≠ người duyệt 1 |
| Người thực thi | OP | ≠ mọi người duyệt |

Kiểm tra theo user id; vi phạm → `403 TTM_SOD_VIOLATION`.

**Đặc tả v2 (ADR-014):** người duyệt 1/2 do **engine phê duyệt MOD-01** điều phối (`approval_requests`, `subject_type = TTM_COMPENSATION`; bước 1 yêu cầu PERM-TTM-013 với role AC hoặc AD theo loại, bước 2 role SA khi vượt ngưỡng). Engine MOD-01 chặn người tạo tự duyệt; TTM ghi lại người duyệt từ `identity.approval.approved` và tự kiểm "người thực thi ≠ người duyệt" khi execute. PERM-TTM-013 vẫn là permission của bước duyệt — chỉ màn hình/API ra quyết định chuyển sang MOD-01.

**Ghi chú phạm vi mới:** Staff (ROLE-05) xử lý khiếu nại ở Support MOD-09 nhưng không truy cập hồ sơ điều tra TTM — kết quả trả về support case qua `ttm.investigation.completed`. Nhật ký hoạt động của chính người dùng (PERM-ACC-012) không cần permission TTM: MOD-01 gọi `AuditQueryPort` với bộ lọc `actor_user_id` = người gọi (BR-TTM-029).

## 4. Liên kết

- [permission-matrix.md](../../05-roles-permissions/permission-matrix.md) · [operator.md](../../05-roles-permissions/operator.md) · [accountant.md](../../05-roles-permissions/accountant.md) · [admin.md](../../05-roles-permissions/admin.md) · [super-admin.md](../../05-roles-permissions/super-admin.md)
- [audit-logging.md](../../15-security/audit-logging.md), [data-protection.md](../../15-security/data-protection.md)

# Audit Logging — đặc tả chuẩn bảng `audit_logs`

> **Nguồn tham chiếu gốc** cho bảng dùng chung `audit_logs` (Shared kernel — [domain-model §2](../08-system-design/domain-model.md)). `data-model.md` của các module chỉ tham chiếu, không định nghĩa lại.
> Trạng thái: **đề xuất (Proposed)** — chưa có migration. Bảng có từ **Phase 1** (nền tảng dùng chung, [spec-v2-mapping §2](../04-requirements/spec-v2-mapping.md#2-ưu-tiên-5-phase-thay-cho-mvpp1p2)); ghi qua `AuditService` của shared kernel, tra cứu/xuất thuộc MOD-20 TTM (chức năng dùng chung Audit & Activity Log — [spec-v2-mapping §4](../04-requirements/spec-v2-mapping.md#4-chức-năng-dùng-chung-mục-v-của-đặc-tả)).
> Phân biệt: `audit_logs` trả lời *"ai đã làm gì, với quyền gì, vì sao"*; `domain_events` trả lời *"điều gì đã xảy ra với dữ liệu nghiệp vụ"* (MOD-20 replay). Cả hai append-only (INV-013).

## 1. Cấu trúc bảng

| Cột | Kiểu | Null | Mô tả |
|---|---|---|---|
| `id` | `uuid` (UUIDv7) | Không | PK, sắp theo thời gian |
| `occurred_at` | `timestamptz` | Không | Thời điểm hành động (UTC), mặc định `now()` của DB |
| `actor_type` | `text` CHECK IN (`USER`, `SYSTEM`, `JOB`) | Không | `SYSTEM`/`JOB`: job expire hold, refund batch, outbox relay |
| `actor_user_id` | `uuid` | Có | Null khi `actor_type ≠ USER`; không FK cứng để audit tồn tại kể cả khi user bị ẩn danh hóa |
| `actor_role` | `text` | Có | Role dùng để thực hiện (ví dụ `ACCOUNTANT`) |
| `actor_scope_type` | `text` | Có | `PLATFORM`, `ORGANIZATION`, `VENUE`, `EVENT`, `PERFORMANCE`, `OWN` |
| `actor_scope_id` | `uuid` | Có | ID scope của role assignment đã dùng |
| `break_glass_session_id` | `uuid` | Có | Khác null khi trong phiên break-glass |
| `action` | `text` | Không | Permission code hoặc hành động hệ thống, ví dụ `refund.approve`, `seat.block`, `auth.login_failed` |
| `module` | `text` | Không | Mã module `ACC`, `BKG`, `PAY`… |
| `resource_type` | `text` | Không | `refund`, `recovery_plan`, `role_assignment`, `performance_seat`… |
| `resource_id` | `text` | Có | ID tài nguyên (text để chứa cả danh sách ID tóm tắt cho thao tác hàng loạt) |
| `organization_id` | `uuid` | Có | Tổ chức sở hữu tài nguyên — dùng lọc cho Organizer/Accountant cấp tổ chức |
| `result` | `text` CHECK IN (`SUCCESS`, `DENIED`, `FAILED`) | Không | `DENIED`: bị chặn ở permission/scope/SoD |
| `reason` | `text` | Có | Bắt buộc với hành động đánh dấu "cần lý do" (§3) |
| `before_state` | `jsonb` | Có | Ảnh chụp trường thay đổi trước hành động — **đã che PII** |
| `after_state` | `jsonb` | Có | Sau hành động — đã che PII |
| `metadata` | `jsonb` | Có | Ví dụ số ghế trong thao tác chặn hàng loạt, `idempotencyKey`, mã lỗi |
| `correlation_id` | `uuid` | Có | Mã tương quan nghiệp vụ, trùng `domain_events.correlation_id` của cùng luồng (checkout, hoàn tiền hàng loạt, phương án phục hồi) — để MOD-20 ghép audit với event log khi dựng timeline/hồ sơ điều tra. Null với hành động không thuộc luồng nghiệp vụ (ví dụ `auth.login_failed`). Bổ sung theo quyết định đồng bộ spec v2 (D12) |
| `trace_id` | `text` | Không | Liên kết log ứng dụng và problem+json `traceId` |
| `ip_address` | `inet` | Có | IP client (PII cơ bản) |
| `user_agent` | `text` | Có | Rút gọn ≤ 512 ký tự |
| `prev_hash`, `hash` | `bytea` | Có | Chuỗi băm chống sửa (tamper-evident) — **quyết định mở**, xem §6 |

Ngoại lệ quy ước chung: bảng **không** có `updated_at`, `updated_by`, `version` vì không bao giờ cập nhật; `created_at/created_by` được thay bằng `occurred_at/actor_user_id`.

Index đề xuất: `(occurred_at)`, `(actor_user_id, occurred_at)`, `(resource_type, resource_id)`, `(organization_id, occurred_at)`, `(action, occurred_at)`, `(correlation_id)`. Phân vùng theo tháng trên `occurred_at` (đề xuất) để lưu trữ/xuất dữ liệu cũ mà không cần DELETE từng dòng.

## 2. Append-only (INV-013)

| Lớp | Biện pháp |
|---|---|
| DB role | Role ứng dụng chỉ có `INSERT`, `SELECT` trên `audit_logs`; không `UPDATE`, `DELETE`, `TRUNCATE` |
| Trigger | Trigger `BEFORE UPDATE OR DELETE` ném lỗi (phòng trường hợp cấp quyền nhầm) |
| Ứng dụng | Không có API sửa/xóa audit; Super Admin cũng không ([role-overview §5](../05-roles-permissions/role-overview.md)) |
| Ghi | Cùng transaction với thay đổi nghiệp vụ khi thành công; với `DENIED`, ghi trong transaction riêng để không bị rollback cùng request |
| Kiểm thử | [integration-testing §2](../14-testing/integration-testing.md) — UPDATE/DELETE bị từ chối |

## 3. Danh mục hành động được audit

"Lý do" = `reason` bắt buộc. Hành động không có trong bảng không bắt buộc audit (ví dụ Customer xem sự kiện).

| Module | Hành động (`action`) | Lý do | Ghi khi DENIED |
|---|---|---|---|
| ACC | `auth.login_succeeded`, `auth.login_failed`, `auth.locked_out`, `auth.refresh_reuse_detected`, `auth.mfa_enabled`, `auth.mfa_disabled`, `auth.password_changed` | — | — |
| ACC | `auth.otp_sent`, `auth.otp_failed`, `auth.oauth_linked`, `auth.suspicious_login` (rủi ro `MEDIUM`/`HIGH`, BR-ACC-044), `auth.logout_all` | — | — |
| ACC | `user.lock`, `user.unlock`, `role.assign`, `role.revoke`, `role.approve` (SOD-04), `organization.approve`, `role_permission.change` (BR-ACC-049), `violation.resolve`, `account.deletion_request`, `account.anonymize` (BR-ACC-042) | Có | Có |
| ACC (engine phê duyệt) | `approval.request`, `approval.decide` (mỗi bước, ghi `subject_type`, `level`, quyết định), `approval.cancel`, `approval.expire` (job), `approval_policy.configure` | Có với từ chối/hủy | Có (BR-ACC-053) |
| ACC | `break_glass.start`, `break_glass.end` | Có | Có |
| ACC | `pii.unmask` (mở dữ liệu không che), `pii.export` | Có | Có |
| EVT | `event.submit`, `event.approve`, `event.reject`, `event.publish`, `event.postpone`, `event.cancel`, `performance.cancel`, `event_policy.update` | Có với cancel/postpone/reject | Có (SOD-03) |
| MAP | `seat_map_version.publish`, `seat_map_version.archive`, `seat_map_change_request.submit` (đổi sơ đồ đang bán, WF-GEN-021) | Có với change request | Có |
| BKG | `seat.block`, `seat.unblock`, `seat.status_change` (`MAINTENANCE`, `RESERVED`, `RECOVERY_HOLD`), `booking.override` (vượt rule cấu hình, ví dụ > 6 vé cho đoàn), `booking.cancel` bởi nhân sự | Có | Có |
| WRM/FAE | `queue.pause`, `queue.resume`, `access_policy.update`, `access_policy.emergency_pause` (SOD-07), `lottery.draw` | Có | Có |
| PRC | `price_table.update`, `pricing_policy.submit`, `pricing_policy.activate` | Có với policy | Có |
| EVT (khuyến mãi) | `promotion.create`, `voucher.create`, `voucher.disable` (cấu hình chuyển sang MOD-02 — spec-v2-mapping §5) | — | — |
| PAY | `refund.request` (bởi nhân sự), `refund.approve`, `refund.reject`, `refund_batch.start`, `reconciliation.run`, `settlement.submit`, `finance_export.create` | Có với reject | Có (SOD-01) |
| TKT | `ticket.revoke`, `ticket.reissue`, `checkin.override` (chấp nhận thủ công), `checkin_exception.decide`, `staff_assignment.create`, `support_case.assign`, `support_case.escalate`, `support_attachment.download` | Có | Có |
| RSL | `dispute.resolve`, `dispute.refund.approve`, `resale_saga.recover` | Có | Có |
| RCV | `incident.report`, `recovery_plan.submit`, `recovery_plan.approve`, `recovery_plan.reject`, `recovery_plan.execute` | Có với reject/execute | Có (SOD-02) |
| TTM | `compensation.create`, `compensation.approve`, `replay.start` | Có | Có (SOD-06) |
| AIM | `ml_model.promote`, `report.export` | Có với promote | — |
| FAE | `access_restriction.apply`, `access_restriction.lift`, `access_appeal.resolve`, `risk_rules.publish` | Có | Có |
| TWN/LAB | `twin_config.promotion_request`, `lab_run.start` (kịch bản cần phê duyệt) | Có | Có |
| OPS/Admin | `system_config.update`, `feature_flag.update`, `system_limit.update`, `maintenance_window.schedule`, `notification_template.activate`, `notification.resend` | Có | Có |

Tên `action` cuối cùng phải trùng permission code tương ứng trong `roles-permissions.md` của module khi hành động có permission; hành động hệ thống (`auth.*`, `pii.*`, `break_glass.*`, `approval.expire`, `account.anonymize`) giữ như trên. Các tên mới bổ sung theo spec v2 ở bảng trên là **đề xuất**, chốt khi module tương ứng gán permission code.

**Lịch sử phê duyệt**: nguồn chính là `approval_requests` + `approval_steps` của MOD-01 (append-only về nghiệp vụ, BR-ACC-055) — xem qua hộp phê duyệt (PERM-ACC-051). Mỗi quyết định cũng ghi `audit_logs` (`action = approval.decide`, `resource_type = approval_request`, `metadata` chứa `subjectType`, `subjectId`, `level`) để audit trail MOD-20 hiển thị cùng dòng thời gian với thay đổi đối tượng; module sở hữu đối tượng chỉ giữ tham chiếu `approval_request_id` (bảng phê duyệt riêng như `plan_approvals` của RCV đã Deprecated — ADR-014).

## 4. Nội dung không được ghi

Mật khẩu, hash mật khẩu, token (access/refresh/reset), TOTP secret/mã, nội dung QR, header `Authorization`, cookie. Email/điện thoại trong `before_state/after_state` ghi dạng che ([data-protection §3](data-protection.md)).

## 5. Lưu giữ và truy cập

| Hạng mục | Đề xuất |
|---|---|
| Lưu giữ trực tuyến | 24 tháng (đề xuất, cần xác nhận với yêu cầu kế toán/pháp lý) |
| Lưu trữ lâu dài | Phân vùng cũ xuất ra lưu trữ chỉ đọc, mã hóa; audit liên quan tài chính giữ theo thời hạn chứng từ kế toán |
| Xóa | Chỉ xóa nguyên phân vùng đã quá hạn, bằng quy trình hạ tầng có phê duyệt — không qua ứng dụng |

| Role | Quyền đọc `audit_logs` |
|---|---|
| GUEST, CUSTOMER, STAFF, ANALYST | Không đọc trực tiếp. Mọi tài khoản (ROLE-02..10) xem **nhật ký hoạt động của chính mình** tại MOD-01 (PERM-ACC-012, SCR-ACC-009 `/me/activity`, FEAT-ACC-016): MOD-01 **không** lưu bản sao, mà gọi `AuditQueryPort` của MOD-20 với bộ lọc `actor_user_id` = người gọi, ≤ 180 ngày (BR-ACC-057, AC-TTM-041) |
| ORGANIZER, VENUE_MANAGER | Không đọc trực tiếp `audit_logs`. Lịch sử thay đổi trong tổ chức xem qua màn hình nghiệp vụ có permission riêng: audit trail FAE (PERM-FAE-014, chỉ ORGANIZER), lịch sử phiên bản chính sách (PERM-EVT-023), lịch sử giá (PERM-PRC-008, chỉ ORGANIZER), lịch sử phục hồi (PERM-TTM-016, chỉ ORGANIZER) |
| ACCOUNTANT | Conditional: hành động tài chính (PAY, TTM) trong scope — PERM-TTM-017 |
| OPERATOR | Conditional: hành động vận hành (booking, recovery, TTM) — PERM-TTM-017 |
| ADMIN | Allow (PERM-TTM-017), trừ bản ghi về chính mình và về SUPER_ADMIN; xuất ≤ 90 ngày, che PII (PERM-TTM-018) |
| SUPER_ADMIN | Toàn bộ (PERM-TTM-017/018); việc đọc audit cũng được audit (`audit.read` với bộ lọc) |

Permission đọc/xuất audit định nghĩa **duy nhất** tại module sở hữu màn hình audit trail — MOD-20 ([roles-permissions](../06-modules/20-transaction-time-machine/roles-permissions.md), PERM-TTM-017 `audit_trail.read`, PERM-TTM-018 `audit_trail.export`, màn hình SCR-TTM-009 `/admin/audit`; route cũ `/admin/audit-trail` đã bỏ). Mọi đường đọc `audit_logs` — kể cả nhật ký hoạt động người dùng của MOD-01 (Admin tra cứu hỗ trợ cần `supportCaseId`/`incidentId`, BR-ACC-057) — đi qua `AuditQueryPort` của MOD-20; không module nào khác truy vấn bảng trực tiếp. Vì MOD-20 thuộc Phase 5, trong Phase 1–4 port này là lát cắt truy vấn tối thiểu đặt trong shared kernel và chuyển quyền sở hữu sang MOD-20 khi module được triển khai (đề xuất). Đọc audit theo scope tổ chức cho ORGANIZER/VENUE_MANAGER **chưa** được cấp (quyết định mở ở §6; nếu chốt sẽ thêm permission mới tại MOD-20).

## 6. Quyết định còn mở

| Chủ đề | Phương án |
|---|---|
| Chuỗi băm `prev_hash/hash` | Có (chống sửa ở mức hạ tầng, tốn ghi tuần tự) / Không (dựa vào quyền DB + backup) |
| Ghi đồng bộ hay qua outbox | Đồng bộ trong transaction (đề xuất, đơn giản và không mất) / qua outbox |
| Thời hạn lưu chính thức | Chờ pháp chế/kế toán |
| Đọc audit theo scope tổ chức (ORGANIZER, VENUE_MANAGER) | Không cấp — dùng các màn hình lịch sử nghiệp vụ (hiện trạng, least privilege) / Thêm permission `audit_trail.read.organization` tại MOD-20 kèm màn hình lọc theo `organization_id` (Phase 5, cùng MOD-20) |
| `AuditQueryPort` trước Phase 5 | FEAT-ACC-016 (Phase 1) cần đọc audit nhưng MOD-20 ở Phase 5: (a) lát cắt truy vấn tối thiểu trong shared kernel, chuyển sang MOD-20 ở Phase 5 (đề xuất) / (b) đưa phần tra cứu audit của MOD-20 lên Phase 1 |
| `correlation_id` cho hành động ngoài luồng nghiệp vụ | Để null (đề xuất) / sinh mới mỗi request |

## 7. Liên kết

[security-requirements](security-requirements.md) · [authorization-security](authorization-security.md) · [event-driven-design](../08-system-design/event-driven-design.md) · [data-dictionary](../09-database/data-dictionary.md)

# MOD-14 OPS — Roles & Permissions

> MOD-14 có **hai mặt phẳng quyền tách biệt**:
> 1. **RBAC trong ứng dụng** — 10 role của V-TICKET, áp dụng cho màn hình Operations Center `/ops/system/...`, Admin Portal `/admin/system/...`, `/admin/notifications`, hộp thông báo `/me/notifications` và API `/api/v1/ops/...`, `/api/v1/admin/...`, `/api/v1/me/notifications...` (PERM-OPS-NNN).
> Mọi PERM-OPS (trừ PERM-OPS-010/011) chịu thêm lớp kiểm soát truy cập quản trị FEAT-OPS-020 (MFA bắt buộc theo BR-OPS-028, allowlist IP tùy chọn).
> 2. **Quyền hạ tầng ngoài RBAC** — đội kỹ thuật thao tác GitHub, registry, host, database, Grafana. Không lưu trong `role_assignments`, không phải ROLE-NN ([role-overview §1](../../05-roles-permissions/role-overview.md#1-danh-sách-role), [access-control.md](../../05-roles-permissions/access-control.md)).
>
> Hai mặt phẳng **không cấp quyền cho nhau**: Admin/Super Admin của ứng dụng không có shell/DB; `infra-admin` không có quyền nghiệp vụ (duyệt hoàn tiền, duyệt sự kiện…) trừ khi được gán role trong ứng dụng như mọi người dùng khác.

## 1. Ma trận hành động × 10 role (trong ứng dụng)

| PERM | Hành động | GUEST | CUSTOMER | ORGANIZER | VENUE_MANAGER | STAFF | ACCOUNTANT | OPERATOR | ANALYST | ADMIN | SUPER_ADMIN |
|---|---|---|---|---|---|---|---|---|---|---|---|
| PERM-OPS-001 | Xem sức khỏe chi tiết và dashboard vận hành (API-OPS-003, API-OPS-009, SCR-OPS-001, SCR-OPS-004) | Deny | Deny | Deny | Deny | Deny | Deny | Allow | Deny | Allow | Allow |
| PERM-OPS-002 | Xem danh sách/chi tiết job, queue (API-OPS-005/006/008, SCR-OPS-002/003) | Deny | Deny | Deny | Deny | Deny | Deny | Allow | Deny | Deny | Allow |
| PERM-OPS-003 | Retry job FAILED/DEAD (API-OPS-007) | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Deny | Conditional |
| PERM-OPS-004 | Xem cấu hình vận hành: feature flag, cửa sổ bảo trì, giới hạn hệ thống (API-OPS-010, API-OPS-013, API-OPS-018; SCR-OPS-007/008/009) | Deny | Deny | Deny | Deny | Deny | Deny | Allow | Deny | Allow | Allow |
| PERM-OPS-005 | Bật/tắt feature flag (API-OPS-011) | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Conditional |
| PERM-OPS-006 | Tạo/hủy/kết thúc cửa sổ bảo trì (API-OPS-014..016) | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Conditional |
| PERM-OPS-007 | Đổi giới hạn hệ thống, gồm giá trị rate limit (API-OPS-019) | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Conditional |
| PERM-OPS-008 | Xem và xem trước mẫu thông báo (API-OPS-020, API-OPS-023; SCR-OPS-010/011) | Deny | Deny | Deny | Deny | Deny | Deny | Allow | Deny | Allow | Allow |
| PERM-OPS-009 | Tạo phiên bản và kích hoạt mẫu thông báo (API-OPS-021, API-OPS-022) | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Conditional |
| PERM-OPS-010 | Xem hộp thông báo của mình (API-OPS-024; SCR-OPS-012) | Deny | Own | Own | Own | Own | Own | Own | Own | Own | Own |
| PERM-OPS-011 | Đánh dấu đã đọc thông báo của mình (API-OPS-025, API-OPS-026) | Deny | Own | Own | Own | Own | Own | Own | Own | Own | Own |
| PERM-OPS-012 | Xem nhật ký giao thông báo (API-OPS-027; SCR-OPS-005) | Deny | Deny | Deny | Deny | Deny | Deny | Allow | Deny | Deny | Allow |
| PERM-OPS-013 | Gửi lại delivery thất bại (API-OPS-028) | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Deny | Conditional |
| PERM-OPS-014 | Xem lịch sử phục hồi và RTO/RPO đo được (API-OPS-029; SCR-OPS-006) | Deny | Deny | Deny | Deny | Deny | Deny | Allow | Deny | Allow | Allow |
| — (không cấp) | Hủy/xóa job | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny |
| — (không cấp) | Sửa/xóa notification đã tạo, sửa phiên bản template đã `ACTIVE`/`RETIRED` | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny |

Ngoài ma trận: API-OPS-012 (cờ công khai) và API-OPS-017 (trạng thái bảo trì) công khai, không cần token, chỉ trả dữ liệu không nhạy cảm. API-OPS-001/002 (liveness/readiness) và API-OPS-004 (`/metrics`) không thuộc RBAC — không yêu cầu token, chỉ mở trong mạng nội bộ cho Docker healthcheck, reverse proxy và Prometheus; reverse proxy công khai trả 404 cho `/metrics`.

Ghi chú least privilege:

- Analyst đọc số đo hiệu năng qua MOD-13 (Performance Lab), không qua Ops Center.
- Admin chỉ cần biết hệ thống có khỏe hay không (để trả lời tổ chức/khách), không thao tác job.
- Không có quyền "hủy/xóa job" cho ai: hủy job `booking.expire-holds` có thể làm hold không bao giờ hết hạn (ảnh hưởng INV-001). Module sở hữu tự hủy job của mình bằng code (ví dụ hold đã `CONVERTED`).
- Organizer, Venue Manager, Staff, Accountant, Analyst chỉ có quyền trên hộp thông báo **của chính mình** (PERM-OPS-010/011); thông báo nghiệp vụ họ cần (ví dụ "sự kiện được duyệt") đến qua Notification Center, không qua quyền đọc delivery.
- Analyst không xem nhật ký giao thông báo (PERM-OPS-012) vì chứa địa chỉ liên hệ (đã che) và nội dung cá nhân; số liệu tổng hợp tỷ lệ giao thành công lấy qua metric/khung báo cáo MOD-11.
- Admin đổi được feature flag và mẫu thông báo (thay đổi trải nghiệm, có audit, đảo ngược được) nhưng **không** đổi `system_limits` (ảnh hưởng trực tiếp tải và trần số vé/đơn) — chỉ Super Admin.
- Không có quyền sửa/xóa notification đã tạo: nội dung đã gửi là bằng chứng khi khách khiếu nại (MOD-09 hỗ trợ, MOD-20 truy vết).
- Break-glass của Super Admin ([role-overview §5](../../05-roles-permissions/role-overview.md#5-admin-và-super-admin-không-được)) **không** mở quyền hạ tầng.

## 2. Định nghĩa permission

### PERM-OPS-001 — `system_health.read`

| Thuộc tính | Giá trị |
|---|---|
| Resource / Action | `system_health` / `read` |
| Role | OPERATOR, ADMIN, SUPER_ADMIN |
| Scope | Platform |
| Conditions | Tài khoản không bị khóa; có role assignment `PLATFORM` |
| Restrictions | Response không chứa hostname, connection string, phiên bản thư viện; chỉ tên thành phần + trạng thái + số đo tổng hợp |
| Approval | Không |
| Audit | Không audit từng lượt đọc (đọc thường xuyên, không nhạy cảm); ghi access log |

### PERM-OPS-002 — `job.read`

| Thuộc tính | Giá trị |
|---|---|
| Resource / Action | `job` / `read` (gồm list, detail, queue summary) |
| Role | OPERATOR, SUPER_ADMIN |
| Scope | Platform |
| Conditions | — |
| Restrictions | `payload` được che theo whitelist field của từng queue (ví dụ chỉ hiện `orderId`, `refundBatchId`, không hiện email/số điện thoại); `lastError` cắt tối đa 2.000 ký tự, đã loại stack chứa secret |
| Approval | Không |
| Audit | Có — khi xem chi tiết job thuộc queue tài chính (`payment.*`) |

### PERM-OPS-003 — `job.retry`

| Thuộc tính | Giá trị |
|---|---|
| Resource / Action | `job` / `retry` |
| Role | OPERATOR (Conditional), SUPER_ADMIN (Conditional) |
| Scope | Platform |
| Conditions | Job ở `FAILED` hoặc `DEAD`; queue được đánh dấu `manualRetryAllowed=true` trong registry; nhập lý do 10–500 ký tự |
| Restrictions | Không sửa payload khi retry; không retry hàng loạt quá 100 job/lần (đề xuất); queue `payment.*` chỉ retry khi refund/payment liên quan vẫn ở trạng thái cho phép thử lại (`refunds.status = FAILED`) — kiểm tra bởi handler của MOD-08, không bởi OPS |
| Approval | Không (job retry chỉ chạy lại thao tác đã được phê duyệt trước đó ở module nghiệp vụ) |
| Audit | Bắt buộc: actor, jobId, queue, lý do, trạng thái trước/sau |

### PERM-OPS-004 — `platform_config.read`

| Thuộc tính | Giá trị |
|---|---|
| Resource / Action | `platform_config` / `read` (feature flag, maintenance window, system limit) |
| Role | OPERATOR, ADMIN, SUPER_ADMIN |
| Scope | Platform |
| Conditions | Role assignment `PLATFORM` |
| Restrictions | Không trả giá trị secret (secret không nằm trong các bảng này — BR-OPS-002) |
| Approval | Không |
| Audit | Không audit lượt đọc |

### PERM-OPS-005 — `feature_flag.update`

| Thuộc tính | Giá trị |
|---|---|
| Resource / Action | `feature_flag` / `update` |
| Role | ADMIN (Conditional), SUPER_ADMIN (Conditional) |
| Scope | Platform |
| Conditions | MFA (BR-OPS-028); lý do 10–500 ký tự; gửi `version` hiện tại (optimistic lock) |
| Restrictions | Chỉ cờ có trong registry; không tồn tại cờ tắt kiểm soát invariant (BR-OPS-030) |
| Approval | Không (đảo ngược được ngay); cờ `RELEASE` của module Phase 4–5 nên được bật theo kế hoạch phase |
| Audit | Bắt buộc: actor, flagKey, giá trị trước/sau, lý do |

### PERM-OPS-006 — `maintenance_window.manage`

| Thuộc tính | Giá trị |
|---|---|
| Resource / Action | `maintenance_window` / `create`, `cancel`, `complete` |
| Role | ADMIN (Conditional), SUPER_ADMIN (Conditional) |
| Scope | Platform |
| Conditions | MFA; lý do bắt buộc; Admin chỉ tạo cửa sổ bắt đầu sau ≥ 24 giờ (đề xuất) và không được `emergency=true`; Super Admin được tạo khẩn cấp |
| Restrictions | Không chồng lấn sales phase đang/sắp mở (BR-OPS-031); không hủy cửa sổ đang `ACTIVE` (chỉ kết thúc) |
| Approval | Không; bảo trì khẩn cấp gửi cảnh báo tới các Super Admin khác (tương tự break-glass) |
| Audit | Bắt buộc |

### PERM-OPS-007 — `system_limit.update`

| Thuộc tính | Giá trị |
|---|---|
| Resource / Action | `system_limit` / `update` |
| Role | SUPER_ADMIN (Conditional) |
| Scope | Platform |
| Conditions | MFA; lý do; giá trị trong khoảng an toàn `[min, max]` của registry; gửi `version` |
| Restrictions | Không áp dụng hồi tố lên hold/đơn/cấu hình đã tạo (BR-OPS-032) |
| Approval | Không (đề xuất); nếu sau này cần two-person rule thì dùng engine phê duyệt của MOD-01 |
| Audit | Bắt buộc: giá trị trước/sau, lý do |

### PERM-OPS-008 — `notification_template.read`

| Thuộc tính | Giá trị |
|---|---|
| Resource / Action | `notification_template` / `read` (gồm preview) |
| Role | OPERATOR, ADMIN, SUPER_ADMIN |
| Scope | Platform |
| Conditions | — |
| Restrictions | Preview chỉ dùng dữ liệu mẫu của registry, không dùng dữ liệu khách thật |
| Approval | Không |
| Audit | Không |

### PERM-OPS-009 — `notification_template.manage`

| Thuộc tính | Giá trị |
|---|---|
| Resource / Action | `notification_template` / `create_version`, `activate` |
| Role | ADMIN (Conditional), SUPER_ADMIN (Conditional) |
| Scope | Platform |
| Conditions | MFA; chỉ biến trong danh sách cho phép (BR-OPS-036) |
| Restrictions | Không sửa phiên bản đã `ACTIVE`/`RETIRED`; không đổi `notification_type`, kênh mặc định hay tính "bắt buộc" (thuộc registry của module sở hữu) |
| Approval | Không |
| Audit | Bắt buộc: template_code, phiên bản, nội dung trước/sau (diff) |

### PERM-OPS-010 — `notification.read.own`

| Thuộc tính | Giá trị |
|---|---|
| Resource / Action | `notification` / `read` |
| Role | Mọi role đã đăng nhập (CUSTOMER … SUPER_ADMIN) |
| Scope | Own (`recipient_user_id = sub`) |
| Conditions | Tài khoản không bị khóa |
| Restrictions | Không có tham số `userId` — luôn lấy từ token |
| Approval | Không |
| Audit | Không |

### PERM-OPS-011 — `notification.update.own`

| Thuộc tính | Giá trị |
|---|---|
| Resource / Action | `notification` / `mark_read` |
| Role | Mọi role đã đăng nhập |
| Scope | Own |
| Conditions | — |
| Restrictions | Chỉ ghi `read_at`; không sửa nội dung, không xóa |
| Approval | Không |
| Audit | Không (thao tác cá nhân, tần suất cao) |

### PERM-OPS-012 — `notification_delivery.read`

| Thuộc tính | Giá trị |
|---|---|
| Resource / Action | `notification_delivery` / `read` |
| Role | OPERATOR, SUPER_ADMIN |
| Scope | Platform |
| Conditions | — |
| Restrictions | Địa chỉ đích hiển thị dạng che (`n***@example.com`, `09*****123`); nội dung chỉ hiển thị tiêu đề, không hiển thị body có chứa mã vé/QR |
| Approval | Không |
| Audit | Có — khi mở chi tiết một delivery (đọc dữ liệu cá nhân) |

### PERM-OPS-013 — `notification_delivery.resend`

| Thuộc tính | Giá trị |
|---|---|
| Resource / Action | `notification_delivery` / `resend` |
| Role | OPERATOR (Conditional), SUPER_ADMIN (Conditional) |
| Scope | Platform |
| Conditions | MFA; delivery ở `FAILED`; số lần gửi lại thủ công < 3 (đề xuất); lý do 10–500 ký tự |
| Restrictions | Không đổi địa chỉ đích hay nội dung; không gửi lại kênh người dùng đã tắt (trừ loại bắt buộc) |
| Approval | Không |
| Audit | Bắt buộc |

### PERM-OPS-014 — `recovery_run.read`

| Thuộc tính | Giá trị |
|---|---|
| Resource / Action | `recovery_run` / `read` |
| Role | OPERATOR, ADMIN, SUPER_ADMIN |
| Scope | Platform |
| Conditions | — |
| Restrictions | Không chứa tên host, connection string, đường dẫn bucket |
| Approval | Không |
| Audit | Không |

## 3. Separation of Duties liên quan

| Quy tắc | Áp dụng |
|---|---|
| SOD-01, SOD-06 | Retry job hoàn tiền/bù trừ **không** thay thế phê duyệt; handler kiểm tra lại phê duyệt đã có |
| BR-OPS-005 | Người kích hoạt deploy lên `demo` không tự duyệt (two-person, cấu hình GitHub Environment) |
| BR-OPS-021 | Không ai (kể cả `infra-admin`) sửa trực tiếp bảng nghiệp vụ trên demo; sai lệch xử lý bằng giao dịch bù trừ MOD-20 |
| BR-OPS-033 | Khôi phục thật: `infra-admin` thực hiện, Super Admin (người thứ hai) xác nhận chuyển traffic |
| BR-OPS-040 | Người rotate secret ghi biên bản; secret `demo` chỉ `infra-admin` đọc, `developer` không đọc |

## 4. Quyền hạ tầng ngoài RBAC ứng dụng

Nhóm truy cập được quản lý bằng GitHub Teams, GitHub Environments và tài khoản host/DB — không phải role ứng dụng.

| Năng lực | `developer` | `on-call` | `infra-admin` | `ci-bot` (service account) |
|---|---|---|---|---|
| Đọc/ghi code, mở PR | Allow | Allow | Allow | Deny |
| Merge vào `main` | Conditional (PR được review + CI xanh) | Conditional | Conditional | Deny |
| Push image GHCR | Deny | Deny | Deny (chỉ qua CI) | Allow |
| Deploy staging/perf-lab | Deny (tự động sau merge) | Deny | Allow | Allow |
| Deploy demo | Deny | Deny | Approval Required (người duyệt ≠ người kích hoạt) | Conditional (chỉ sau phê duyệt) |
| Chạy migration (`vticket_migrator`) | Local only | Deny | Allow | Allow |
| Đọc DB demo (`vticket_readonly`, dữ liệu đã che) | Deny | Conditional (khi đang xử lý incident, có ticket) | Allow | Deny |
| Ghi DB demo trực tiếp | Deny | Deny | Deny — chỉ break-glass hạ tầng: 2 người, có thời hạn, ghi biên bản; không bao giờ UPDATE `ledger_postings`, `audit_logs`, `domain_events` (INV-003, INV-013) | Deny |
| Xem Grafana (log/metric/trace) staging, demo | Conditional (staging) | Allow | Allow | Deny |
| Sửa alert rule | Conditional (qua PR) | Conditional (qua PR) | Allow (qua PR) | Deny |
| Tạo silence cảnh báo | Deny | Allow (có thời hạn ≤ 4 giờ, ghi lý do) | Allow | Deny |
| Quản lý secret (GitHub Secrets, Docker secrets) | Deny | Deny | Allow | Đọc lúc chạy |
| Backup/restore | Deny | Conditional (restore vào instance kiểm thử) | Allow | Deny |
| Chạy k6 tải nặng | Deny | Deny | Allow (chỉ perf-lab/staging) | Conditional (k6 smoke trong CI) |
| Rotate secret (FEAT-OPS-001 mở rộng) | Deny | Conditional (chỉ khi nghi lộ, có ticket) | Allow | Deny |
| Cấu hình reverse proxy, `ADMIN_IP_ALLOWLIST` (FEAT-OPS-016, FEAT-OPS-020) | Conditional (qua PR) | Deny | Allow (qua PR) | Deny |
| Quản trị bucket object storage, object lock (FEAT-OPS-017) | Deny | Deny | Allow | Deny |
| Ghi mốc `recovery_runs` bằng CLI runbook (FEAT-OPS-025) | Deny | Conditional (drill có `infra-admin` giám sát) | Allow | Conditional (`NIGHTLY_VERIFY` tự động) |
| Đọc SMTP/SMS sink (nội dung thông báo đã gửi) | Conditional (chỉ `local`/`staging`) | Conditional (khi điều tra delivery lỗi) | Allow | Deny |

Một người có thể đồng thời là `on-call` (hạ tầng) và ROLE-07 Operator (ứng dụng); hai quyền được cấp và thu hồi độc lập.

## 5. Liên kết

- [permission-matrix.md](../../05-roles-permissions/permission-matrix.md) · [operator.md](../../05-roles-permissions/operator.md) · [super-admin.md](../../05-roles-permissions/super-admin.md)
- [authorization-security.md](../../15-security/authorization-security.md) · [Module-Role Matrix](../module-role-matrix.md)

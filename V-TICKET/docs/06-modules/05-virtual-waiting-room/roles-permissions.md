# Vai trò và quyền hạn — MOD-05 Virtual Waiting Room (WRM)

> Trạng thái: Tài liệu dự kiến (Planned) — chưa triển khai. Module: [README](README.md).

Quy ước giá trị, scope và thứ tự kiểm tra: [role-overview.md](../../05-roles-permissions/role-overview.md). Ma trận tổng hợp: [permission-matrix.md](../../05-roles-permissions/permission-matrix.md).

## 1. Ma trận quyền (Action × 10 role)

Viết tắt cột: R01 GUEST · R02 CUSTOMER · R03 ORGANIZER · R04 VENUE_MANAGER · R05 STAFF · R06 ACCOUNTANT · R07 OPERATOR · R08 ANALYST · R09 ADMIN · R10 SUPER_ADMIN.

| PERM | Hành động | R01 | R02 | R03 | R04 | R05 | R06 | R07 | R08 | R09 | R10 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| PERM-WRM-001 | Tham gia hàng đợi | Conditional | Allow | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-WRM-002 | Xem entry của mình (vị trí, ETA) | Own | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-WRM-003 | Rời hàng đợi | Own | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-WRM-004 | Claim admission token | Deny | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |
| PERM-WRM-005 | Xem cấu hình phòng chờ | Deny | Deny | Organization | Deny | Deny | Deny | Allow | Deny | Allow | Allow |
| PERM-WRM-006 | Cấu hình phòng chờ | Deny | Deny | Conditional | Deny | Deny | Deny | Conditional | Deny | Deny | Deny |
| PERM-WRM-007 | Chuyển trạng thái phòng (schedule/open/pause/resume/close) | Deny | Deny | Conditional | Deny | Deny | Deny | Allow | Deny | Deny | Deny |
| PERM-WRM-008 | Đổi tốc độ tiếp nhận | Deny | Deny | Conditional | Deny | Deny | Deny | Conditional | Deny | Deny | Deny |
| PERM-WRM-009 | Xem số liệu hàng đợi | Deny | Deny | Organization | Deny | Deny | Deny | Allow | Conditional | Allow | Allow |
| PERM-WRM-010 | Xem danh sách entry (đã che PII) | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Conditional | Conditional |
| PERM-WRM-011 | Loại entry vi phạm (`REJECTED`) | Deny | Deny | Deny | Deny | Deny | Deny | Conditional | Deny | Deny | Deny |
| PERM-WRM-012 | Cập nhật mặc định nền tảng | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Deny | Allow |
| PERM-WRM-013 | Quay lại hàng sau khi bỏ lượt (recall) | Own | Own | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ | Deny¹ |

¹ Người giữ role này vẫn mua vé qua role `CUSTOMER` được gán ngầm (role-overview §2.1); role nghiệp vụ **không** cho thêm quyền hay ưu tiên trong hàng đợi.

**Không tồn tại** quyền `queue.reorder`, `queue.insert`, `queue_number.update`, `admission_token.issue` thủ công — không role nào (kể cả ROLE-09 ADMIN, ROLE-10 SUPER_ADMIN) được chèn, đẩy lên, cấp token ngoài vòng tiếp nhận hoặc đổi thứ tự đã cấp (BR-WRM-004, role-overview §5).

## 2. Chi tiết permission

| PERM | Code | Resource | Action | Role | Scope | Conditions | Restrictions | Approval | Audit |
|---|---|---|---|---|---|---|---|---|---|
| PERM-WRM-001 | `queue.join` | queue_entry | join | GUEST, CUSTOMER | Own | Room `OPEN/PAUSED`; GUEST chỉ khi `require_login_to_join=false` và room `eligibility = ALL`; room theo đợt có điều kiện: CUSTOMER đủ tư cách (BR-WRM-029) | Qua rate limit BR-WRM-012 | Không | Không (log kỹ thuật) |
| PERM-WRM-002 | `queue_entry.read.own` | queue_entry | read | GUEST, CUSTOMER | Own | Sở hữu qua JWT hoặc `entryAccessToken` | Không xem entry người khác | Không | Không |
| PERM-WRM-003 | `queue_entry.leave.own` | queue_entry | leave | GUEST, CUSTOMER | Own | Entry `WAITING/ADMITTED` | — | Không | Không |
| PERM-WRM-004 | `admission_token.claim.own` | admission_token | claim | CUSTOMER | Own | Entry `ADMITTED`, chưa quá `exp`, đã đăng nhập | Token gắn `sub` = user | Không | Không |
| PERM-WRM-005 | `queue_room.read` | queue_room | read | ORGANIZER (organization), OPERATOR, ADMIN, SUPER_ADMIN (platform) | Organization / Platform | — | ADMIN, SUPER_ADMIN chỉ đọc | Không | Không |
| PERM-WRM-006 | `queue_room.configure` | queue_room | update | ORGANIZER, OPERATOR | Organization / Platform | ORGANIZER: room `DRAFT/SCHEDULED`. OPERATOR: mọi trạng thái chưa `CLOSED`, khi `OPEN/PAUSED` chỉ được đổi trường vận hành theo BR-WRM-033 (`max_concurrent_admitted`, `disconnect_grace_seconds` tăng, `max_wait_minutes` tăng, `overload_guard_enabled`). ORGANIZER chọn `ordering_policy`/`access_policy_id`/`sales_phase_id`/`max_wait_minutes` khi room `DRAFT/SCHEDULED` | Không đổi `ordering_policy`, `access_policy_id`, `sales_phase_id`, `token_ttl_seconds` khi `OPEN/PAUSED` (BR-WRM-019); `overload_guard_enabled` chỉ OPERATOR, bắt buộc `reason` | Không | Có |
| PERM-WRM-007 | `queue_room.transition` | queue_room | schedule/open/pause/resume/close | ORGANIZER, OPERATOR | Organization / Platform | ORGANIZER: `schedule`, `pause`, `resume`, `close` phòng của tổ chức; OPERATOR: mọi hành động, bắt buộc `reason` | Không mở lại phòng `CLOSED` | Không | Có |
| PERM-WRM-008 | `queue_rate.update` | queue_room | update_rate | ORGANIZER, OPERATOR | Organization / Platform | ORGANIZER: trong `[rate_min, rate_max]`; OPERATOR: ≤ `queue.admission_rate_hard_cap`, có `reason` | — | Không | Có |
| PERM-WRM-009 | `queue_metrics.read` | queue_metrics | read | ORGANIZER, OPERATOR, ANALYST, ADMIN, SUPER_ADMIN | Organization / Platform | ORGANIZER: phòng của tổ chức, xem qua SCR-WRM-007 (Organizer Portal, chỉ đọc); ANALYST: chỉ số liệu tổng hợp, không dữ liệu từng entry | — | Không | Không |
| PERM-WRM-010 | `queue_entry.list.platform` | queue_entry | list | OPERATOR, ADMIN, SUPER_ADMIN | Platform | Có `caseRef` (incident/support); tra theo `queueCode` khách cung cấp (BR-WRM-031) | Chỉ trường đã che: `userId` rút gọn, `ipHash`, `risk_flags`; không email/SĐT | Không | Có (mỗi lần truy vấn) |
| PERM-WRM-011 | `queue_entry.reject` | queue_entry | reject | OPERATOR | Platform | Entry `WAITING/ADMITTED`; `reasonCode ∈ {DUPLICATE, ABUSE}` + mô tả | Chỉ loại, không đổi thứ tự người khác | Không (cân nhắc 4-eyes khi loại hàng loạt — quyết định mở) | Có |
| PERM-WRM-012 | `queue_policy.update.platform` | queue_policy | update | SUPER_ADMIN | Platform | Áp dụng cho room tạo **sau** thời điểm đổi | Không tác động room đang `OPEN` | Không | Có |
| PERM-WRM-013 | `queue_entry.recall.own` | queue_entry | recall | GUEST, CUSTOMER | Own | Entry `SKIPPED`, `now < recall_deadline`, `recall_count < max_recalls`, room `OPEN/PAUSED` (BR-WRM-024) | Không đổi khóa thứ tự; không recall entry của người khác | Không | Không (log kỹ thuật + event `queue.entry.recalled`) |

## 3. Ghi chú phân quyền

| Chủ đề | Quy định |
|---|---|
| Venue Manager, Staff, Accountant | Không có quyền nghiệp vụ trong WRM: hàng đợi gắn với đợt bán, không với địa điểm/cổng/tài chính |
| Admin | Chỉ đọc cấu hình, số liệu; xem entry đã che khi có case. Không điều tốc, không loại entry (thuộc vận hành) |
| Super Admin | Chỉ đặt mặc định nền tảng (hard cap, TTL mặc định); không can thiệp phòng đang chạy; break-glass vẫn **không** cho phép đổi thứ tự hàng đợi |
| SoD | Đổi chính sách thứ tự trong đợt bán bị cấm, trừ Operator tạm dừng khẩn cấp có audit — theo SOD-07 ([role-overview §4](../../05-roles-permissions/role-overview.md)) |
| Hàng đợi ưu tiên/thành viên | Lớp ưu tiên và tư cách thành viên do MOD-16 FAE quyết định; không role nào trong WRM gán lớp hay tư cách thủ công (BR-WRM-026, BR-WRM-029). Quay lại hàng (PERM-WRM-013) là luật hệ thống áp đồng nhất, không phải quyền chèn hàng |
| Portal | Khách: Customer Portal; Organizer: Organizer Portal (SCR-WRM-003, SCR-WRM-007); Operator/Analyst: Operations Center (SCR-WRM-004, SCR-WRM-005); Super Admin: Admin Portal (SCR-WRM-006). Admin/Super Admin đọc SCR-WRM-004/005 theo permission — portal chỉ là cách tổ chức giao diện, quyền vẫn kiểm ở backend ([spec-v2-mapping.md §7](../../04-requirements/spec-v2-mapping.md)) |
| Invariant | Không role nào vượt INV-001 (admission không phải giữ ghế) và INV-013 (audit append-only) — BR-WRM-014, BR-WRM-015 |

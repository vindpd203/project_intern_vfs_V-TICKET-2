# Data Ownership — Sở hữu dữ liệu theo bảng

> Mỗi bảng trong [domain-model §2 và §7](../08-system-design/domain-model.md#2-thực-thể-chính-và-module-sở-hữu) → **module sở hữu** (duy nhất được ghi trực tiếp),
> **role chủ dữ liệu** (chịu trách nhiệm nghiệp vụ về tính đúng), **ai ghi / ai đọc** (theo `PERM-*` ở file module), **mức PII** và **con trỏ lưu giữ**.
> Mức PII theo [data-protection §1](../15-security/data-protection.md#1-phân-loại-dữ-liệu): Secret · PII nhạy cảm · PII cơ bản · Giao dịch cá nhân · Nội bộ · Công khai · Kỹ thuật (không chứa dữ liệu về người).
> Đồng bộ ngày 20/12/2026 theo [đặc tả v2](../04-requirements/product-specification-v2.md): 82 bảng mới của các module được liệt kê ở mục "Bảng bổ sung theo đặc tả v2" cuối mỗi nhóm (danh sách lấy bằng script từ `data-model.md` của module; ghi/đọc theo PERM ở `roles-permissions.md`).
> Trạng thái: **Đề xuất** — chưa có bảng nào được tạo.

## 1. Nguyên tắc

1. **Một bảng — một module ghi.** Module khác đọc qua service interface hoặc phản ứng với domain event ([domain-model §2](../08-system-design/domain-model.md#2-thực-thể-chính-và-module-sở-hữu)); không JOIN ghi chéo schema của module khác.
2. **Role chủ dữ liệu ≠ người được ghi.** Ví dụ chủ dữ liệu của `orders` là người mua (CUSTOMER) về nội dung và ACCOUNTANT về tính đúng tài chính, nhưng chỉ MOD-04 được ghi; không role nào sửa tay trạng thái đơn.
3. **System = tác nhân ghi chính** với bảng trạng thái giao dịch (`performance_seats`, `ledger_postings`, `tickets`…). Permission của người dùng chỉ **kích hoạt** use case; giá trị cuối do domain tính (INV-001, INV-003, INV-010).
4. **Append-only**: `ledger_postings`, `journal_entries` (INV-003), `audit_logs`, `domain_events` (INV-013) — không permission nào cho UPDATE/DELETE, kể cả Super Admin.
5. **Che PII ở response DTO** theo role ([data-protection §3](../15-security/data-protection.md#3-che-dữ-liệu-masking-theo-role)); mở dữ liệu không che chỉ với lý do + audit (PERM-TTM-019 `pii.reveal`, `supportCaseId` ở PERM-ACC-026/030).
6. **Dữ liệu mô phỏng/kiểm thử** chỉ ở schema `sim`, `lab`; DB role của TWN/LAB không có quyền ghi schema vận hành (INV-012, [ADR-010](../18-decisions/ADR-010-simulation-data-isolation.md)).

Ký hiệu cột: G CU OR VM ST AC OP AN AD SA = ROLE-01..10. "Sys" = service/job của module sở hữu.

## 2. Identity — MOD-01 ACC

| Bảng | Role chủ dữ liệu | Ghi (PERM) | Đọc (PERM) | Mức PII | Lưu giữ |
|---|---|---|---|---|---|
| `users` | Chính người dùng; ADMIN quản trị trạng thái | G đăng ký PERM-ACC-001; CU..SA sửa hồ sơ PERM-ACC-008; AD/SA khóa/mở PERM-ACC-027/028 | Own PERM-ACC-007; AD, SA, OP (Conditional, che) PERM-ACC-026 | PII cơ bản (+ PII nhạy cảm: nhu cầu tiếp cận) | [data-protection §4](../15-security/data-protection.md#4-lưu-trữ-và-xóa-đề-xuất) "Tài khoản và hồ sơ"; xóa → ẩn danh, phát `identity.user.deleted` |
| `user_credentials`, `mfa_factors` | Chính người dùng | Own PERM-ACC-005/006/009; AD/SA chỉ **buộc đặt lại** PERM-ACC-029 | Không role nào (chỉ Auth service so khớp hash) | Secret | Cùng vòng đời tài khoản |
| `sessions`, `refresh_tokens`, `devices` | Chính người dùng | Sys khi đăng nhập/refresh; Own thu hồi PERM-ACC-010/011 | Own PERM-ACC-010/011 | PII cơ bản (IP, thiết bị); token = Secret (lưu hash) | 30 ngày sau hết hạn/thu hồi ([data-protection §4](../15-security/data-protection.md#4-lưu-trữ-và-xóa-đề-xuất)) |
| `organizations` | ORGANIZER của tổ chức; ADMIN xác minh | CU tạo PERM-ACC-013; OR sửa PERM-ACC-015; AD/SA duyệt, đình chỉ PERM-ACC-016/017 | OR, VM, AC, AN (Organization), ST (Assigned), OP, AD, SA — PERM-ACC-014 | Nội bộ (đầu mối liên hệ = PII cơ bản) | Không xóa (giữ chứng từ tài chính) — [ACC state-machine §3](../06-modules/01-account-identity/state-machine.md#3-organization-organizationsstatus) |
| `organization_members` | ORGANIZER | OR mời/gỡ PERM-ACC-019/020, tạm ngưng/kích hoạt lại PERM-ACC-044 (BR-ACC-047); thành viên tự rời PERM-ACC-020 (Own) | OR, VM, AC, AN (Organization), AD, SA — PERM-ACC-018 | PII cơ bản (email che) | Giữ lịch sử `REMOVED/LEFT` |
| `roles`, `permissions`, `role_permissions` | SUPER_ADMIN | Seed từ ma trận (465 PERM còn hiệu lực); sau go-live chỉ qua PERM-ACC-032 (Approval Required, `ROLE_PERMISSION_CHANGE`) — mỗi thay đổi ghi `role_permission_changes` | Mọi user đọc quyền của mình qua API-ACC-042 | Nội bộ | Có phiên bản, không xóa |
| `role_assignments` | ORGANIZER (scope tổ chức), SUPER_ADMIN (scope nền tảng) | OR PERM-ACC-021 (kèm `resource_type`/`resource_ids` — BR-ACC-048); SA PERM-ACC-022; ADMIN/SUPER_ADMIN qua PERM-ACC-023 + PERM-ACC-024 | Own/Organization/Allow — PERM-ACC-025 | Nội bộ | Giữ lịch sử `EXPIRED/REVOKED` phục vụ audit |

Bảng bổ trợ nội bộ MOD-01 (chỉ ACC đọc/ghi — [ACC data-model](../06-modules/01-account-identity/data-model.md)): `organization_invitations` (PII cơ bản — email người được mời; giữ 1 năm), `role_assignment_requests` (SOD-04, nay tham chiếu `approval_requests`), `break_glass_grants` (BR-ACC-031), `verification_tokens` (Secret).

### Bảng bổ sung theo đặc tả v2 — ACC

| Bảng | Module | Role chủ dữ liệu | Ghi (PERM) | Đọc (PERM) | Mức PII | Lưu giữ |
|---|---|---|---|---|---|---|
| `user_profiles` | ACC | Chính người dùng | Own PERM-ACC-036 (CU..SA) | Own PERM-ACC-036; REC đọc qua port (sở thích ghế) | PII cơ bản (+ PII nhạy cảm: nhu cầu tiếp cận) | [ACC data-model](../06-modules/01-account-identity/data-model.md) |
| `ops.notification_preferences` | ACC | Chính người dùng | Own PERM-ACC-037 | Own PERM-ACC-037; MOD-14 đọc qua port khi gửi | PII cơ bản | [ACC data-model](../06-modules/01-account-identity/data-model.md) |
| `login_history` | ACC | Chính người dùng; ADMIN giám sát | Sys khi đăng nhập | Own PERM-ACC-039; OP, AD, SA PERM-ACC-040 (che) | PII cơ bản (IP, thiết bị) | [ACC data-model](../06-modules/01-account-identity/data-model.md) |
| `otp_challenges` | ACC | Sys | Sys qua PERM-ACC-033 | Không role nào | Secret (mã OTP lưu hash) | [ACC data-model](../06-modules/01-account-identity/data-model.md) |
| `external_identities` | ACC | Chính người dùng | Own qua PERM-ACC-034 (liên kết Google) | Own | PII cơ bản | [ACC data-model](../06-modules/01-account-identity/data-model.md) |
| `account_closure_requests` | ACC | Chính người dùng | Own PERM-ACC-038 | Own; AD, SA PERM-ACC-026 (Conditional) | PII cơ bản | [ACC data-model](../06-modules/01-account-identity/data-model.md) |
| `organization_ownership_transfers` | ACC | ORGANIZER chủ sở hữu | OR PERM-ACC-042 (khởi tạo/hủy), PERM-ACC-043 (nhận/từ chối) | OR của tổ chức; AD, SA | Nội bộ | [ACC data-model](../06-modules/01-account-identity/data-model.md) |
| `account_violations` | ACC | ADMIN | OR, OP, AD, SA PERM-ACC-049; AD, SA PERM-ACC-050 | OP, AD, SA PERM-ACC-048 | PII cơ bản | [ACC data-model](../06-modules/01-account-identity/data-model.md) |
| `role_permission_changes` | ACC | SUPER_ADMIN | SA PERM-ACC-032 (Approval Required, `ROLE_PERMISSION_CHANGE`) | OR PERM-ACC-046 (tổ chức); AD, SA PERM-ACC-047 | Nội bộ | [ACC data-model](../06-modules/01-account-identity/data-model.md) |
| `approval_policies` | ACC | SUPER_ADMIN | SA PERM-ACC-056 | AD, SA PERM-ACC-055 | Nội bộ | [ACC data-model](../06-modules/01-account-identity/data-model.md) |
| `approval_requests` | ACC | Người yêu cầu; module sở hữu đối tượng | OR, VM, AC, OP, AD, SA PERM-ACC-053 (qua `ApprovalSubjectPort`); hủy Own PERM-ACC-054 | PERM-ACC-051 (OR, VM Organization; AC, OP, AD, SA Conditional) | Nội bộ (snapshot che PII) | [ACC data-model](../06-modules/01-account-identity/data-model.md) |
| `approval_steps` | ACC | Người duyệt từng bước | OR, AC, OP, AD, SA PERM-ACC-052 (≠ người yêu cầu — BR-ACC-053) | PERM-ACC-051 | Nội bộ | [ACC data-model](../06-modules/01-account-identity/data-model.md) |

## 3. Catalog & Layout — MOD-02 EVT, MOD-03 MAP

| Bảng | Module | Role chủ dữ liệu | Ghi (PERM) | Đọc (PERM) | Mức PII | Lưu giữ |
|---|---|---|---|---|---|---|
| `venues` | EVT | VENUE_MANAGER / ORGANIZER | OR, VM PERM-EVT-014 | PERM-EVT-015 (OR, VM, AC, AN Organization; ST Assigned; OP, AD, SA Allow) | Nội bộ | Theo tổ chức |
| `events` | EVT | ORGANIZER; ADMIN duyệt | OR PERM-EVT-002..005, 007, 008, 011; AD/SA duyệt PERM-EVT-006; hủy PERM-EVT-009/010 | Công khai khi `PUBLISHED` PERM-EVT-001; nội bộ PERM-EVT-012/013 | Nội bộ → Công khai | Không xóa sau khi có đơn |
| `performances` | EVT | ORGANIZER | OR PERM-EVT-016, PERM-EVT-018; OP khẩn cấp PERM-EVT-019 | PERM-EVT-001, PERM-EVT-017 | Nội bộ → Công khai | Như `events` |
| `ticket_tiers` | EVT | ORGANIZER | OR PERM-EVT-020/021; VM Conditional PERM-EVT-021 | PERM-EVT-001 (công khai), PERM-EVT-012 | Nội bộ → Công khai | Như `events` |
| `sales_phases` | EVT | ORGANIZER | OR PERM-EVT-024 | PERM-EVT-001, PERM-EVT-012 | Nội bộ → Công khai | Như `events` |
| `event_policies` | EVT | ORGANIZER | OR PERM-EVT-022 (có phiên bản) | PERM-EVT-023; tóm tắt công khai qua PERM-EVT-001 | Nội bộ | Giữ mọi phiên bản (đơn tham chiếu phiên bản lúc mua) |
| `seat_maps`, `seat_map_versions`, `map_sections`, `map_rows`, `map_seats`, `map_elements` | MAP | VENUE_MANAGER / ORGANIZER (Phase 1, Organizer kiêm thiết kế khi tổ chức chưa có Venue Manager) | OR, VM PERM-MAP-001, 003, 004, 005, 006, 007, 013 (VM giới hạn theo `SEAT_MAP` nếu có ràng buộc — BR-ACC-048); OP archive Conditional PERM-MAP-006 | Nháp: PERM-MAP-002, 008; đã publish: PERM-MAP-009 (mọi role) | Nội bộ (draft) / Công khai (published) | Version `PUBLISHED` bất biến (INV-008), giữ khi còn suất/vé tham chiếu |

### Bảng bổ sung theo đặc tả v2 — EVT, MAP

| Bảng | Module | Role chủ dữ liệu | Ghi (PERM) | Đọc (PERM) | Mức PII | Lưu giữ |
|---|---|---|---|---|---|---|
| `tier_allocations` | EVT | ORGANIZER | OR PERM-EVT-020/021 | PERM-EVT-012 | Nội bộ | [EVT data-model](../06-modules/02-event-management/data-model.md) |
| `tier_quotas` | EVT | ORGANIZER | OR PERM-EVT-020/021 | PERM-EVT-012 | Nội bộ | [EVT data-model](../06-modules/02-event-management/data-model.md) |
| `event_reviews` | EVT | ADMIN (duyệt) | OR nộp PERM-EVT-005; AD, SA PERM-EVT-006 (engine `EVENT_REVIEW`) | OR (Organization), AD, SA PERM-EVT-012/013 | Nội bộ | [EVT data-model](../06-modules/02-event-management/data-model.md) |
| `event_cancellation_requests` | EVT | ORGANIZER; ADMIN duyệt | OR PERM-EVT-009; AD, SA PERM-EVT-010 (`EVENT_CANCELLATION`) | PERM-EVT-012 | Nội bộ | [EVT data-model](../06-modules/02-event-management/data-model.md) |
| `performance_sales_stats` | EVT | Sys | Sys (projection từ sự kiện BKG/PAY) | OR, AC, AN (Organization), OP, AD, SA PERM-EVT-012 | Nội bộ (tổng hợp) | [EVT data-model](../06-modules/02-event-management/data-model.md) |
| `event_categories` | EVT | ADMIN | AD, SA PERM-EVT-032 | Công khai PERM-EVT-001 | Công khai | [EVT data-model](../06-modules/02-event-management/data-model.md) |
| `event_media` | EVT | ORGANIZER | OR PERM-EVT-031 | Công khai PERM-EVT-001 khi `PUBLISHED` | Công khai | [EVT data-model](../06-modules/02-event-management/data-model.md) |
| `event_artists` | EVT | ORGANIZER | OR PERM-EVT-031 | Công khai PERM-EVT-001 | Công khai | [EVT data-model](../06-modules/02-event-management/data-model.md) |
| `event_sponsors` | EVT | ORGANIZER | OR PERM-EVT-031 | Công khai PERM-EVT-001 | Công khai | [EVT data-model](../06-modules/02-event-management/data-model.md) |
| `event_follows` | EVT | Chính người dùng | Own PERM-EVT-029 | Own PERM-EVT-029; OR chỉ số lượng tổng hợp | Giao dịch cá nhân | [EVT data-model](../06-modules/02-event-management/data-model.md) |
| `event_favorites` | EVT | Chính người dùng | Own PERM-EVT-028 | Own PERM-EVT-028 | Giao dịch cá nhân | [EVT data-model](../06-modules/02-event-management/data-model.md) |
| `sale_subscriptions` | EVT | Chính người dùng | Own PERM-EVT-030 | Own PERM-EVT-030; MOD-14 gửi thông báo | Giao dịch cá nhân | [EVT data-model](../06-modules/02-event-management/data-model.md) |
| `venue_zones` | EVT | VENUE_MANAGER / ORGANIZER | OR, VM PERM-EVT-014 | PERM-EVT-015 | Nội bộ | [EVT data-model](../06-modules/02-event-management/data-model.md) |
| `venue_gates` | EVT | VENUE_MANAGER / ORGANIZER | OR, VM PERM-EVT-014 (danh mục cổng vật lý; `gates` vận hành ở TKT) | PERM-EVT-015 | Nội bộ | [EVT data-model](../06-modules/02-event-management/data-model.md) |
| `venue_amenities` | EVT | VENUE_MANAGER / ORGANIZER | OR, VM PERM-EVT-014 | Công khai PERM-EVT-001 | Công khai | [EVT data-model](../06-modules/02-event-management/data-model.md) |
| `venue_schedules` | EVT | VENUE_MANAGER | OR, VM PERM-EVT-033 (`Venue`) | OR, VM PERM-EVT-033 | Nội bộ | [EVT data-model](../06-modules/02-event-management/data-model.md) |
| `event_invitations` | EVT | ORGANIZER | OR PERM-EVT-034; phát hành thực tế qua BKG PERM-BKG-019 | OR PERM-EVT-034 | PII cơ bản (người nhận vé mời) | [EVT data-model](../06-modules/02-event-management/data-model.md) |
| `promotion_stats` | EVT | Sys | Sys (projection từ `pricing_usage_counters`) | OR, AC, OP, AN, AD, SA PERM-EVT-037 | Nội bộ (tổng hợp) | [EVT data-model](../06-modules/02-event-management/data-model.md) |
| `map_layers` | MAP | VENUE_MANAGER / ORGANIZER | OR, VM PERM-MAP-003 | PERM-MAP-002, 009 | Nội bộ / Công khai | [MAP data-model](../06-modules/03-seat-map-engine/data-model.md) |
| `seat_map_revisions` | MAP | Sys | Sys (append-only mỗi lần lưu bản nháp) | OR, VM, OP, AD, SA PERM-MAP-014 | Nội bộ | [MAP data-model](../06-modules/03-seat-map-engine/data-model.md) |
| `seat_map_change_requests` | MAP | ORGANIZER / VENUE_MANAGER; OPERATOR đánh giá | OR, VM, OP PERM-MAP-015/016 (engine `SEAT_MAP_CHANGE`, 2 cấp) | PERM-MAP-014; RCV PERM-RCV-029 (tác động) | Nội bộ | [MAP data-model](../06-modules/03-seat-map-engine/data-model.md) |

## 4. Inventory & Booking — MOD-04 BKG, MOD-05 WRM, MOD-16 FAE

| Bảng | Module | Role chủ dữ liệu | Ghi (PERM) | Đọc (PERM) | Mức PII | Lưu giữ |
|---|---|---|---|---|---|---|
| `performance_seats` | BKG | Sys (nguồn sự thật trạng thái ghế, D-002) | Sys qua hold/đơn; CU PERM-BKG-002/003; OR/VM/OP khóa PERM-BKG-009/010; OP PERM-BKG-011, 012; service account PERM-BKG-013, 015 | Mọi role PERM-BKG-001 (không gắn người); tổng hợp PERM-BKG-016 | Công khai (trạng thái) | Theo vòng đời suất diễn |
| `seat_holds`, `seat_hold_items` | BKG | CUSTOMER (người giữ) | CU PERM-BKG-002/003; Sys hết hạn; OP PERM-BKG-011 | Own PERM-BKG-006; OP, SA (AD, AC Conditional) PERM-BKG-008 | Giao dịch cá nhân | Đề xuất: theo `orders` — [09-database/data-lifecycle.md](../09-database/data-lifecycle.md) |
| `orders`, `order_items` | BKG | CUSTOMER (nội dung), ACCOUNTANT (tài chính) | CU PERM-BKG-004/005, 021; OR PERM-BKG-014 (Approval Required); OR vé mời PERM-BKG-019 (`INVITATION_ISSUANCE` khi vượt ngưỡng) | Own PERM-BKG-006; OR, AC PERM-BKG-007; OP, SA, (AD, AC) PERM-BKG-008 | Giao dịch cá nhân | Theo nghĩa vụ kế toán; ẩn danh hóa định danh, không xóa ([data-protection §4](../15-security/data-protection.md#4-lưu-trữ-và-xóa-đề-xuất)) |
| `idempotency_records` | Shared kernel (`kernel`, ghi qua `IdempotencyService`) | Sys | Sys | Không role nào | Kỹ thuật | 24 giờ |
| `queue_rooms` | WRM | ORGANIZER; OPERATOR vận hành | OR, OP PERM-WRM-006/007/008; SA mặc định nền tảng PERM-WRM-012 | PERM-WRM-005, 009 | Nội bộ | Theo suất diễn |
| `queue_entries` | WRM | Người xếp hàng | G (Conditional), CU PERM-WRM-001/003; OP loại vi phạm PERM-WRM-011 | Own PERM-WRM-002; OP, AD, SA (che) PERM-WRM-010 | Giao dịch cá nhân | Đề xuất ngắn hạn sau khi đóng phòng — [WRM data-model](../06-modules/05-virtual-waiting-room/data-model.md) |
| `admission_tokens` | WRM | Người được tiếp nhận | CU PERM-WRM-004; Sys cấp | Own | Giao dịch cá nhân (token lưu hash) | TTL 600 giây (`queue.admission_token_ttl_seconds`) |
| `access_policies` | FAE | ORGANIZER | OR PERM-FAE-002/003/004; OP, SA tạm dừng khẩn cấp PERM-FAE-005; SA template PERM-FAE-017 | Tóm tắt công khai PERM-FAE-001; chi tiết PERM-FAE-006 | Nội bộ | Theo sales phase |
| `lottery_draws` | FAE | ORGANIZER | OR, OP PERM-FAE-009; OR PERM-FAE-010 | Kiểm chứng công khai PERM-FAE-011 | Công khai (kết quả, cam kết seed) | Giữ để kiểm chứng; không sửa sau công bố (role-overview §5) |
| `draw_entries` | FAE | Người đăng ký | CU..SA (Own) PERM-FAE-007; OP loại bot PERM-FAE-015 | Own PERM-FAE-008; công khai dạng pseudonym PERM-FAE-011 | Giao dịch cá nhân | Theo `lottery_draws` |
| `quota_buckets` | FAE | ORGANIZER | OR PERM-FAE-016 | PERM-FAE-006 | Nội bộ | Theo sales phase |

### Bảng bổ sung theo đặc tả v2 — BKG, WRM, FAE

| Bảng | Module | Role chủ dữ liệu | Ghi (PERM) | Đọc (PERM) | Mức PII | Lưu giữ |
|---|---|---|---|---|---|---|
| `performance_zone_inventories` | BKG | Sys | Sys (tồn kho khu vé đứng/không số) | PERM-BKG-001 (tổng hợp), PERM-BKG-016 | Công khai (số lượng) | [BKG data-model](../06-modules/04-booking-engine/data-model.md) |
| `order_anomalies` | BKG | OPERATOR | Sys phát hiện; OP, SA PERM-BKG-020 | OP, SA PERM-BKG-020; OP, SA PERM-BKG-008 | Giao dịch cá nhân | [BKG data-model](../06-modules/04-booking-engine/data-model.md) |
| `queue_room_metrics` | WRM | Sys | Sys | OR, OP PERM-WRM-009 | Kỹ thuật (tổng hợp) | [WRM data-model](../06-modules/05-virtual-waiting-room/data-model.md) |
| `purchase_limit_policies` | FAE | ORGANIZER | OR PERM-FAE-018 | PERM-FAE-006 | Nội bộ | [FAE data-model](../06-modules/16-fair-access-engine/data-model.md) |
| `purchase_allowance_usages` | FAE | Sys | Sys khi đặt/hủy đơn | Own PERM-FAE-019 | Giao dịch cá nhân | [FAE data-model](../06-modules/16-fair-access-engine/data-model.md) |
| `purchase_entitlements` | FAE | ORGANIZER | OR PERM-FAE-020 | PERM-FAE-006; Own qua PERM-FAE-019 | Giao dịch cá nhân | [FAE data-model](../06-modules/16-fair-access-engine/data-model.md) |
| `access_positions` | FAE | Sys | Sys | Own PERM-FAE-008 | Giao dịch cá nhân | [FAE data-model](../06-modules/16-fair-access-engine/data-model.md) |
| `risk_rule_sets` | FAE | ADMIN | AD, SA PERM-FAE-029 | OP, AD, SA PERM-FAE-021 | Nội bộ | [FAE data-model](../06-modules/16-fair-access-engine/data-model.md) |
| `risk_signals` | FAE | Sys | Sys | OP, AD, SA PERM-FAE-021 | Giao dịch cá nhân (IP, thiết bị) | [FAE data-model](../06-modules/16-fair-access-engine/data-model.md) |
| `risk_assessments` | FAE | OPERATOR | Sys; OP PERM-FAE-022 | OP, AD, SA PERM-FAE-021 | Giao dịch cá nhân | [FAE data-model](../06-modules/16-fair-access-engine/data-model.md) |
| `access_restrictions` | FAE | OPERATOR | Sys / OP PERM-FAE-022; OP, AD PERM-FAE-023 (gỡ) | Own PERM-FAE-024; OP, AD, SA PERM-FAE-021 | Giao dịch cá nhân | [FAE data-model](../06-modules/16-fair-access-engine/data-model.md) |
| `access_appeals` | FAE | CUSTOMER; OPERATOR xét | CU PERM-FAE-026; OP, AD PERM-FAE-028 | Own PERM-FAE-027; OP, AD PERM-FAE-028 | Giao dịch cá nhân | [FAE data-model](../06-modules/16-fair-access-engine/data-model.md) |

## 5. Allocation & Pricing — MOD-06 SSA, MOD-15 GSO, MOD-07 PRC

| Bảng | Module | Role chủ dữ liệu | Ghi (PERM) | Đọc (PERM) | Mức PII | Lưu giữ |
|---|---|---|---|---|---|---|
| `allocation_requests`, `allocation_results` | SSA/GSO | CUSTOMER (yêu cầu của mình) | CU PERM-SSA-001/002, PERM-GSO-001/002 | Own PERM-SSA-003, PERM-GSO-003; OR, OP, AN log PERM-SSA-009 | Giao dịch cá nhân; **PII nhạy cảm** nếu chứa nhu cầu tiếp cận | [SSA data-model](../06-modules/06-smart-seat-allocation/data-model.md) |
| `allocation_policies`, `allocation_suspensions` | SSA | ORGANIZER | OR PERM-SSA-005, 008; OP PERM-SSA-008; SA PERM-SSA-007 | PERM-SSA-004, 006 | Nội bộ | Theo sự kiện |
| `allocation_batches`, `allocation_batch_items`, `allocation_batch_runs`, `allocation_solver_limits` | GSO | ORGANIZER (batch), SUPER_ADMIN (giới hạn solver) | OR PERM-GSO-005..008, 010, 011; OP PERM-GSO-008, 011, 012; CU PERM-GSO-001, 002, 004; SA PERM-GSO-015 | PERM-GSO-003, 009, 014 | Giao dịch cá nhân (items) / Nội bộ | [GSO data-model](../06-modules/15-global-seat-optimization/data-model.md) |
| `price_tables`, `price_rules` | PRC | ORGANIZER; ACCOUNTANT duyệt | OR PERM-PRC-002/003/004/006; AC PERM-PRC-005; OP, OR đóng băng PERM-PRC-007 | Công khai PERM-PRC-001; nội bộ PERM-PRC-008 | Nội bộ → Công khai | Giữ mọi phiên bản |
| `price_history` | PRC | Sys | Sys khi đổi giá | PERM-PRC-008, PERM-PRC-009 (công khai) | Công khai / Nội bộ | Giữ lâu dài (minh bạch giá) |
| `price_locks` | PRC | Sys (khóa giá lúc giữ ghế) | Sys qua PERM-PRC-010 | Own | Giao dịch cá nhân | Theo TTL hold |
| `promotions`, `vouchers` | **EVT** (cấu hình — D18; đặt ở bảng này để giữ ngữ cảnh) | ORGANIZER; ACCOUNTANT duyệt ngân sách lớn | OR PERM-EVT-035; AC PERM-EVT-036 (subject `PROMOTION_BUDGET` — MT-12). PERM-PRC-011..015, 017..019 cũ: Deprecated (ADR-014) | PERM-EVT-037 (thống kê) | Nội bộ | Theo sự kiện |
| `voucher_redemptions` | PRC | CUSTOMER | Sys khi PERM-PRC-016 / PERM-BKG-021 thành công; bộ đếm ở `pricing_usage_counters` | Tổng hợp qua `promotion_stats` PERM-EVT-037 (PERM-PRC-018 cũ: Deprecated) | Giao dịch cá nhân | Theo `orders` |

### Bảng bổ sung theo đặc tả v2 — GSO, PRC

| Bảng | Module | Role chủ dữ liệu | Ghi (PERM) | Đọc (PERM) | Mức PII | Lưu giữ |
|---|---|---|---|---|---|---|
| `pricing_policies` | PRC | ORGANIZER; ACCOUNTANT duyệt | OR PERM-PRC-021/022/024; AC, AD PERM-PRC-023 (engine `PRICING_POLICY`) | OR, AC, OP, AN, AD, SA PERM-PRC-025 | Nội bộ | [PRC data-model](../06-modules/07-dynamic-pricing/data-model.md) |
| `price_adjustments` | PRC | Sys | Sys khi áp chính sách | OR, AC, OP, AN, AD, SA PERM-PRC-026 | Nội bộ | [PRC data-model](../06-modules/07-dynamic-pricing/data-model.md) |
| `pricing_usage_counters` | PRC | Sys (bộ đếm lượt/ngân sách khuyến mãi — D18) | Sys khi PERM-PRC-016 / PERM-BKG-021 thành công | Qua `promotion_stats` PERM-EVT-037 | Nội bộ | [PRC data-model](../06-modules/07-dynamic-pricing/data-model.md) |
| `allocation_objective_profiles` | GSO | ORGANIZER | OR PERM-GSO-017 | OR, OP, AN PERM-GSO-018 | Nội bộ | [GSO data-model](../06-modules/15-global-seat-optimization/data-model.md) |

## 6. Payment & Ticketing — MOD-08 PAY, MOD-09 TKT, MOD-10 RSL

| Bảng | Module | Role chủ dữ liệu | Ghi (PERM) | Đọc (PERM) | Mức PII | Lưu giữ |
|---|---|---|---|---|---|---|
| `wallets` | PAY | CUSTOMER | CU nạp mô phỏng PERM-PAY-002; Sys | Own PERM-PAY-001 | Giao dịch cá nhân | Theo tài khoản; số dư qua sổ cái (INV-015) |
| `ledger_accounts`, `journal_entries`, `ledger_postings` | PAY | ACCOUNTANT | **Chỉ Sys**, insert-only (INV-003); đóng băng escrow PERM-PAY-017 (AC Organization, OP Conditional) | AC PERM-PAY-020; escrow PERM-PAY-016, PERM-RSL-013 | Giao dịch cá nhân (tài khoản ví) / Nội bộ | Không xóa; theo nghĩa vụ kế toán |
| `payments`, `payment_attempts` | PAY | CUSTOMER (người trả), ACCOUNTANT | CU PERM-PAY-003; OP phục hồi thanh toán treo PERM-PAY-007 | Own PERM-PAY-004; OR, AC PERM-PAY-005; AC, OP, AD, SA (Conditional) PERM-PAY-006 | Giao dịch cá nhân | Theo nghĩa vụ kế toán |
| `refunds`, `refund_items`, `refund_batches` | PAY | ACCOUNTANT | CU PERM-PAY-008; OR, AC, OP, AD PERM-PAY-009 (Approval Required); AC PERM-PAY-010; AC, OP PERM-PAY-013; AC PERM-PAY-014; AC, OP PERM-PAY-015 | Own PERM-PAY-011; OR, AC, OP, AD PERM-PAY-012 | Giao dịch cá nhân | Theo nghĩa vụ kế toán |
| `reconciliation_runs`, `reconciliation_items` | PAY | ACCOUNTANT | AC, OP PERM-PAY-021; AC PERM-PAY-023/024 | AC, OP PERM-PAY-022 | Nội bộ | Theo nghĩa vụ kế toán |
| `fee_policies` | PAY | SUPER_ADMIN | SA PERM-PAY-019 | OR (Organization), AC, AD, SA PERM-PAY-018 | Nội bộ | Giữ mọi phiên bản (đơn lưu `fee_policy_version`) |
| `tickets`, `ticket_ownerships` | TKT | CUSTOMER (chủ vé hiện tại, INV-007) | Sys phát hành; CU PERM-TKT-006/007; OP, AD PERM-TKT-008; OR, OP, AD PERM-TKT-009 | Own PERM-TKT-001; OR PERM-TKT-002; OP, AD, SA (Conditional) PERM-TKT-003; PERM-TKT-010 | Giao dịch cá nhân | 12 tháng sau suất diễn rồi ẩn danh ([data-protection §4](../15-security/data-protection.md#4-lưu-trữ-và-xóa-đề-xuất)) |
| `checkins` | TKT | ORGANIZER (dữ liệu vận hành cổng) | ST PERM-TKT-012 (Assigned); OP cấu hình offline PERM-TKT-016 | OR, ST, OP, AD PERM-TKT-018; thống kê PERM-TKT-013 | Giao dịch cá nhân | ≥ 12 tháng rồi archive ([TKT data-model](../06-modules/09-ticket-checkin/data-model.md)) |
| `gates` | TKT | VENUE_MANAGER / ORGANIZER | OR, VM PERM-TKT-014 | Theo màn hình check-in của tổ chức | Nội bộ | Theo venue |
| `staff_assignments` | TKT | ORGANIZER | OR PERM-TKT-015 (tham chiếu `role_assignments` của MOD-01) | ST (của mình), OR | Nội bộ | Hết hạn vẫn giữ để audit |
| `ticket_signing_keys` | TKT | SUPER_ADMIN | SA xoay khóa PERM-TKT-017 | Không role nào đọc khóa bí mật | Secret | Giữ khóa công khai cũ tới khi vé ký bằng nó hết hiệu lực |
| `resale_listings` | RSL | CUSTOMER (người bán) | CU PERM-RSL-001/002/003; OR cấu hình PERM-RSL-007; SA trần nền tảng PERM-RSL-008 | Công khai PERM-RSL-004 (không PII người bán); Own PERM-RSL-005; PERM-RSL-006 | Giao dịch cá nhân | [RSL data-model](../06-modules/10-resale-marketplace/data-model.md) |
| `resale_transactions` | RSL | Người mua + người bán; ACCOUNTANT | CU PERM-RSL-009, 011; OP, SA phục hồi saga PERM-RSL-019 | Own PERM-RSL-010; PERM-RSL-012 | Giao dịch cá nhân | Theo nghĩa vụ kế toán |
| `disputes` | RSL | ADMIN (xử lý) | CU PERM-RSL-014; AD, SA PERM-RSL-016; AC PERM-RSL-017 | Own, AC, AD, SA PERM-RSL-015 | Giao dịch cá nhân | Theo nghĩa vụ kế toán |

### Bảng bổ sung theo đặc tả v2 — PAY, TKT, RSL

| Bảng | Module | Role chủ dữ liệu | Ghi (PERM) | Đọc (PERM) | Mức PII | Lưu giữ |
|---|---|---|---|---|---|---|
| `wallet_holds` | PAY | CUSTOMER | Sys khi thanh toán/giữ tiền | Own PERM-PAY-001; AC, OP, AD PERM-PAY-025 | Giao dịch cá nhân | [PAY data-model](../06-modules/08-wallet-payment/data-model.md) |
| `payment_receipts` | PAY | CUSTOMER; ACCOUNTANT | Sys | Own PERM-PAY-004; OR, AC PERM-PAY-005 | Giao dịch cá nhân | [PAY data-model](../06-modules/08-wallet-payment/data-model.md) |
| `provider_webhook_events` | PAY | Sys | Sys (cổng thanh toán mô phỏng) | AC, OP PERM-PAY-035 (thanh toán mồ côi) | Kỹ thuật | [PAY data-model](../06-modules/08-wallet-payment/data-model.md) |
| `settlements` | PAY | ACCOUNTANT | AC PERM-PAY-030/032/033 (engine `SETTLEMENT`, 2 cấp) | OR (Organization), AC PERM-PAY-031 | Nội bộ | [PAY data-model](../06-modules/08-wallet-payment/data-model.md) |
| `settlement_lines` | PAY | ACCOUNTANT | Sys khi lập settlement | OR, AC PERM-PAY-031 | Nội bộ | [PAY data-model](../06-modules/08-wallet-payment/data-model.md) |
| `ledger_rebuild_runs` | PAY | ACCOUNTANT | AC PERM-PAY-028 | AC PERM-PAY-020 | Kỹ thuật | [PAY data-model](../06-modules/08-wallet-payment/data-model.md) |
| `finance_exports` | PAY | ACCOUNTANT | OR, AC PERM-PAY-034 | Người tạo; AC | Giao dịch cá nhân (file xuất) | [PAY data-model](../06-modules/08-wallet-payment/data-model.md) |
| `ticket_transfers` | TKT | CUSTOMER (người chuyển/nhận) | CU PERM-TKT-006/007 (gửi), PERM-TKT-021 (nhận/từ chối); điều kiện qua RSL PERM-RSL-021 | Own PERM-TKT-001; OP, AD, SA PERM-TKT-003 | Giao dịch cá nhân | [TKT data-model](../06-modules/09-ticket-checkin/data-model.md) |
| `checkin_exceptions` | TKT | ORGANIZER (dữ liệu cổng) | ST PERM-TKT-023 (Assigned); OR, OP PERM-TKT-024 (engine `CHECKIN_EXCEPTION`) | OR, ST, OP, AD PERM-TKT-018 | Giao dịch cá nhân | [TKT data-model](../06-modules/09-ticket-checkin/data-model.md) |
| `gate_dispatches` | TKT | ORGANIZER / VENUE_MANAGER | OR, VM, OP PERM-TKT-025 | ST (cổng của mình), OR, VM, OP | Nội bộ | [TKT data-model](../06-modules/09-ticket-checkin/data-model.md) |
| `scan_anomalies` | TKT | OPERATOR | Sys phát hiện; OR, OP, AN, AD PERM-TKT-026 (xác nhận) | OR, OP, AN, AD PERM-TKT-026 | Giao dịch cá nhân | [TKT data-model](../06-modules/09-ticket-checkin/data-model.md) |
| `support_cases` | TKT | CUSTOMER (requester); người xử lý | CU PERM-TKT-027 (Own); ST, AC, OP, AD PERM-TKT-029; OP, AD PERM-TKT-030; ST, AC, OP PERM-TKT-031 | Own; OR, ST, AC, OP, AD PERM-TKT-028; khảo sát PERM-TKT-032 | PII cơ bản + Giao dịch cá nhân | [TKT data-model](../06-modules/09-ticket-checkin/data-model.md) |
| `support_messages` | TKT | Như `support_cases` | Như `support_cases` | PERM-TKT-028 (ghi chú nội bộ ẩn với khách) | PII cơ bản | [TKT data-model](../06-modules/09-ticket-checkin/data-model.md) |
| `support_attachments` | TKT | Như `support_cases` | CU PERM-TKT-027; người xử lý PERM-TKT-029 | PERM-TKT-028 | PII cơ bản (có thể chứa giấy tờ) | [TKT data-model](../06-modules/09-ticket-checkin/data-model.md) |
| `resale_risk_cases` | RSL | ADMIN | Sys phát hiện; AD, SA PERM-RSL-023 | OP, AD, SA PERM-RSL-022 | Giao dịch cá nhân | [RSL data-model](../06-modules/10-resale-marketplace/data-model.md) |

## 7. Intelligence — MOD-11 AIM, MOD-17 FRG, MOD-18 REC

| Bảng | Module | Role chủ dữ liệu | Ghi (PERM) | Đọc (PERM) | Mức PII | Lưu giữ |
|---|---|---|---|---|---|---|
| `ml_datasets` | AIM | ANALYST | AN PERM-AIM-001, 003; pipeline PERM-AIM-017 (service account) | AN, AD, SA PERM-AIM-002 | Chỉ dữ liệu đã ẩn danh/tổng hợp | Theo phiên bản mô hình; SA đặt retention PERM-AIM-015 |
| `ml_models`, `ml_model_versions` | AIM | ANALYST (đề xuất), ADMIN (duyệt) | AN PERM-AIM-004..006; AD/SA PERM-AIM-007; OP, AD, SA rollback PERM-AIM-008 | PERM-AIM-016 | Nội bộ | Giữ version đã promote |
| `predictions` | AIM | Sys | Sys | PERM-AIM-009, 010; PERM-AIM-013 (gợi ý phổ biến công khai) | Nội bộ / tổng hợp | Theo sự kiện |
| `fragmentation_snapshots`, `fragmentation_recommendations`, `fragmentation_policies` | FRG | ORGANIZER (quyết định đề xuất) | OR, OP, SA PERM-FRG-002 (AN Deny — MT-08); OR, OP PERM-FRG-007; OR, SA PERM-FRG-008 | PERM-FRG-001, 003, 005, 006, 009 | Kỹ thuật/Nội bộ (không gắn người) | [FRG data-model](../06-modules/17-predictive-seat-fragmentation/data-model.md) |
| `recommendation_profiles` | REC | CUSTOMER | CU PERM-REC-002/003 | Own PERM-REC-001 | Giao dịch cá nhân (sở thích ghế; có thể chứa nhu cầu tiếp cận → PII nhạy cảm) | Xóa khi khách yêu cầu hoặc khi nhận `identity.user.deleted` |
| `recommendation_logs` | REC | Sys | Sys | Own PERM-REC-007; tổng hợp ẩn danh PERM-REC-010 | Giao dịch cá nhân | [REC data-model](../06-modules/18-explainable-recommendation/data-model.md) |
| `recommendation_settings` | REC | ORGANIZER / OPERATOR | OR (Conditional), OP, SA PERM-REC-012 | Như trên | Nội bộ | Theo performance |

### Bảng bổ sung theo đặc tả v2 — AIM, FRG

| Bảng | Module | Role chủ dữ liệu | Ghi (PERM) | Đọc (PERM) | Mức PII | Lưu giữ |
|---|---|---|---|---|---|---|
| `anomaly_alerts` | AIM | OPERATOR | Sys; OP, AD PERM-AIM-021 | OP, AN, AD, SA PERM-AIM-020; PERM-AIM-011 | Nội bộ (pseudonym) | [AIM data-model](../06-modules/11-ai-machine-learning/data-model.md) |
| `report_definitions` | AIM | Người tạo báo cáo | OR, AC, OP, AN, AD PERM-AIM-023 | OR, AC, OP, AN, AD, SA PERM-AIM-022 (theo scope) | Nội bộ | [AIM data-model](../06-modules/11-ai-machine-learning/data-model.md) |
| `report_runs` | AIM | Sys | OR, AC, OP, AN, AD PERM-AIM-023 | PERM-AIM-022 | Nội bộ (tổng hợp) | [AIM data-model](../06-modules/11-ai-machine-learning/data-model.md) |
| `report_exports` | AIM | Người xuất | OR, AC, OP, AN, AD PERM-AIM-024 | Người xuất (Own) | Nội bộ; Analyst chỉ dữ liệu ẩn danh | [AIM data-model](../06-modules/11-ai-machine-learning/data-model.md) |
| `analytics_daily_facts` | AIM | Sys | Sys (ETL từ domain event) | PERM-AIM-022, PERM-AIM-025 | Nội bộ (tổng hợp, ẩn danh) | [AIM data-model](../06-modules/11-ai-machine-learning/data-model.md) |
| `fragmentation_alerts` | FRG | ORGANIZER | Sys; OR, OP PERM-FRG-011 | OR, VM, OP, AN, AD, SA PERM-FRG-010 | Kỹ thuật/Nội bộ | [FRG data-model](../06-modules/17-predictive-seat-fragmentation/data-model.md) |

## 8. Recovery, Simulation & Platform — MOD-19 TWN, MOD-12 RCV, MOD-20 TTM, MOD-13 LAB, MOD-14 OPS

| Bảng | Module | Role chủ dữ liệu | Ghi (PERM) | Đọc (PERM) | Mức PII | Lưu giữ |
|---|---|---|---|---|---|---|
| `sim.scenarios`, `sim.runs`, `sim.run_events` | TWN (Phase 5) | Người tạo scenario (OR, AN, OP) | PERM-TWN-001, 003..006, 010; OP dry-run PERM-TWN-011 | PERM-TWN-002, 007, 008, 009 | **Không chứa PII thật** (INV-012) | Theo vòng đời run |
| `incidents`, `impact_assessments`, `affected_bookings` | RCV | OPERATOR | OR, VM (Organization), ST (Assigned), OP báo cáo PERM-RCV-001; OP PERM-RCV-003/004/022 | PERM-RCV-002; khách bị ảnh hưởng PERM-RCV-005 | Giao dịch cá nhân (`affected_bookings`) | [RCV data-model](../06-modules/12-adaptive-recovery/data-model.md) |
| `recovery_plans`, `recovery_options` (`plan_approvals` — Deprecated (ADR-014), thay bằng `approval_requests` subject `RECOVERY_PLAN`) | RCV | OPERATOR (lập), ORGANIZER (duyệt nghiệp vụ), ACCOUNTANT (duyệt tài chính) | OP PERM-RCV-006/007/008/013/014/015; OR PERM-RCV-010/012; AC PERM-RCV-011/012 | PERM-RCV-009 | Nội bộ | Giữ kèm báo cáo sự cố |
| `recovery_offers` | RCV | CUSTOMER (người nhận) | Sys gửi; CU PERM-RCV-017; OP gửi lại PERM-RCV-018 | Own PERM-RCV-016 | Giao dịch cá nhân | Theo `orders` |
| `domain_events`, `outbox_messages`, `processed_events` | Shared kernel | Sys | Sys, append-only (INV-013) | Timeline PERM-TTM-001 (OP, AD, SA; AC Conditional) | Có thể chứa ID người dùng → Giao dịch cá nhân | Xem [event-driven-design](../08-system-design/event-driven-design.md) |
| `state_snapshots`, `replay_sessions` | TTM | OPERATOR | OP, SA PERM-TTM-003; OP, SA (AC Conditional) PERM-TTM-007 | PERM-TTM-004, 005, 006, 008 | Giao dịch cá nhân (snapshot trạng thái thật) | [TTM data-model](../06-modules/20-transaction-time-machine/data-model.md) |
| `compensations` | TTM | ACCOUNTANT (tài chính) / ADMIN (phi tài chính) | AC, OP PERM-TTM-012; AC, AD, SA PERM-TTM-013; OP PERM-TTM-014; người tạo PERM-TTM-015 | PERM-TTM-016 | Nội bộ | Không xóa (bút toán bù trừ) |
| `audit_logs` | Shared kernel ([đặc tả](../15-security/audit-logging.md)), ghi qua `AuditService`; tra cứu/xuất thuộc MOD-20 | SUPER_ADMIN (giám sát) | Mọi module, append-only (INV-013), có `correlation_id` (D12) | PERM-TTM-017 (AD, SA; AC, OP Conditional), xuất PERM-TTM-018; nhật ký hoạt động người dùng ở MOD-01 là bộ lọc đọc qua port MOD-20 (BR-ACC-057) | PII đã che từ khi ghi | [audit-logging §5](../15-security/audit-logging.md#5-lưu-giữ-và-truy-cập) — 24 tháng trực tuyến (đề xuất) |
| `lab.test_scenarios`, `lab.test_runs`, `lab.benchmark_results`, `lab.datasets` | LAB | OPERATOR | OP, SA PERM-LAB-001, 003..007, 009, 013; AN theo `LAB-C1`/`LAB-C3`/`LAB-C5`; SA PERM-LAB-008, 014; runner PERM-LAB-015 | PERM-LAB-002, 010, 011, 012 | **Không chứa PII thật** (INV-012) | Purge PERM-LAB-006 |
| `jobs` | OPS | OPERATOR (vận hành) | Module nghiệp vụ enqueue; OP, SA retry PERM-OPS-003 | OP, SA PERM-OPS-002 | Kỹ thuật (payload không chứa PII) | [MOD-14 data-model](../06-modules/14-infrastructure-devops/data-model.md) |

### Bảng bổ sung theo đặc tả v2 — TWN, RCV, TTM, OPS

| Bảng | Module | Role chủ dữ liệu | Ghi (PERM) | Đọc (PERM) | Mức PII | Lưu giữ |
|---|---|---|---|---|---|---|
| `incident_activities` | RCV | OPERATOR | OR, VM, ST, OP PERM-RCV-025 | PERM-RCV-002, PERM-RCV-026 | Nội bộ | [RCV data-model](../06-modules/12-adaptive-recovery/data-model.md) |
| `ops.notification_templates` | OPS | ADMIN (nội dung), module nghiệp vụ (khóa template) | AD, SA PERM-OPS-009 | OP, AD, SA PERM-OPS-008 | Nội bộ | [OPS data-model](../06-modules/14-infrastructure-devops/data-model.md) |
| `ops.notifications` | OPS | Người nhận | Sys (module nghiệp vụ yêu cầu gửi qua port MOD-14) | Own PERM-OPS-010/011 | PII cơ bản / Giao dịch cá nhân | [OPS data-model](../06-modules/14-infrastructure-devops/data-model.md) |
| `ops.notification_deliveries` | OPS | OPERATOR | Sys; OP, SA PERM-OPS-013 (gửi lại) | OP, SA PERM-OPS-012 | PII cơ bản (địa chỉ nhận che) | [OPS data-model](../06-modules/14-infrastructure-devops/data-model.md) |
| `feature_flags` | OPS | ADMIN | AD, SA PERM-OPS-005 | OP, AD, SA PERM-OPS-004 | Nội bộ | [OPS data-model](../06-modules/14-infrastructure-devops/data-model.md) |
| `system_limits` | OPS | SUPER_ADMIN | SA PERM-OPS-007 | OP, AD, SA PERM-OPS-004 | Nội bộ | [OPS data-model](../06-modules/14-infrastructure-devops/data-model.md) |
| `maintenance_windows` | OPS | ADMIN | AD, SA PERM-OPS-006 | OP, AD, SA PERM-OPS-004; công khai khi đang bảo trì (SCR-OPS-013) | Nội bộ / Công khai | [OPS data-model](../06-modules/14-infrastructure-devops/data-model.md) |
| `recovery_runs` | OPS | OPERATOR | Sys (backup/restore drill) | OP, AD, SA PERM-OPS-014 | Kỹ thuật | [OPS data-model](../06-modules/14-infrastructure-devops/data-model.md) |
| `sim.decision_analyses` | TWN | Người tạo (OR, VM, OP, AN) | OR, VM, OP, AN PERM-TWN-012 | OR, VM, AC, OP, AN, AD, SA PERM-TWN-013 | **Không chứa PII thật** (INV-012) | [TWN data-model](../06-modules/19-event-digital-twin/data-model.md) |
| `sim.config_promotions` | TWN | ORGANIZER / OPERATOR | OR, OP PERM-TWN-014 (engine `TWIN_CONFIG_PROMOTION`) | OR, OP, AN, AD, SA PERM-TWN-015 | Nội bộ | [TWN data-model](../06-modules/19-event-digital-twin/data-model.md) |
| `investigations` | TTM | ACCOUNTANT / OPERATOR | AC, OP, SA PERM-TTM-023 | AC, OP, AD, SA PERM-TTM-024; xuất PERM-TTM-025 | Giao dịch cá nhân (che theo role) | [TTM data-model](../06-modules/20-transaction-time-machine/data-model.md) |
| `consistency_checks` | TTM | OPERATOR | AC, OP, SA PERM-TTM-021 | AC, OP, AD, SA PERM-TTM-022 | Nội bộ | [TTM data-model](../06-modules/20-transaction-time-machine/data-model.md) |

## 9. Yêu cầu xóa / ẩn danh dữ liệu cá nhân

```mermaid
flowchart LR
    A["Khách yêu cầu xóa tài khoản"] --> B["MOD-01: ẩn danh users, thu hồi sessions"]
    B --> C["Outbox: identity.user.deleted"]
    C --> D["REC: xóa recommendation_profiles"]
    C --> E["AIM: loại khỏi dataset tương lai"]
    C --> F["TKT, BKG, PAY: giữ bản ghi, thay định danh bằng ID ẩn danh"]
    F --> G["Sổ cái không đổi (INV-003)"]
```

- Dữ liệu tài chính (`orders`, `payments`, `refunds`, sổ cái) **không xóa** — chỉ thay thông tin định danh, theo nghĩa vụ kế toán (thời hạn cần pháp chế xác nhận).
- Vé còn hiệu lực cho suất diễn chưa diễn ra: chặn xóa tài khoản hoặc yêu cầu khách chuyển nhượng/hoàn vé trước (quyết định mở — ghi vào [data-protection](../15-security/data-protection.md)).
- `identity.user.deleted` là sự kiện bổ sung theo [domain-model §7](../08-system-design/domain-model.md#7-bổ-sung-từ-tài-liệu-module-20122026).

## 10. Khoảng trống phát hiện

| Chủ đề | Mô tả | Đề xuất |
|---|---|---|
| Escrow | PERM-PAY-016/017 và PERM-RSL-013 thao tác "escrow" nhưng domain-model không có bảng riêng — escrow là `ledger_accounts.purpose='ESCROW'` ([PAY data-model](../06-modules/08-wallet-payment/data-model.md)) | Ghi rõ trong domain-model §2 rằng escrow là loại tài khoản sổ cái |
| Đọc audit theo tổ chức | Chưa cấp: chỉ PERM-TTM-017/018 (MOD-20) đọc `audit_logs`; Organizer xem lịch sử thay đổi quyền tổ chức qua PERM-ACC-046 (`role_permission_changes`, không phải audit); Organizer/Venue Manager dùng lịch sử nghiệp vụ (MT-04, [permission-matrix §4](permission-matrix.md#4-xử-lý-mâu-thuẫn)) | Chốt ROLE-OPEN-03 |
| Lưu giữ chính thức | Thời hạn cho đơn, thanh toán, audit chưa có xác nhận pháp chế/kế toán | Theo dõi tại [data-protection §4](../15-security/data-protection.md#4-lưu-trữ-và-xóa-đề-xuất) |
| Notification | ~~Chưa có module sở hữu~~ — **đã chốt** theo đặc tả v2: MOD-14 OPS sở hữu `ops.notification_templates`, `ops.notifications`, `ops.notification_deliveries`; tùy chọn nhận ở MOD-01 `notification_preferences` | Đã đóng |

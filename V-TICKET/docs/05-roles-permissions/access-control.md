# Access Control — Cơ chế thực thi phân quyền

> Mô tả **cách** hệ thống quyết định một yêu cầu được phép hay không: mô hình dữ liệu RBAC, tính tập quyền hiệu lực,
> phân giải scope, kiểm tra cấp đối tượng, cache quyền, deny-by-default, phê duyệt, SoD và audit.
> Định nghĩa role/scope/SoD: [role-overview.md](role-overview.md). Giá trị từng ô: [permission-matrix.md](permission-matrix.md).
> Kiểm soát bảo mật và kế hoạch test: [authorization-security.md](../15-security/authorization-security.md) — file này **không lặp lại**, chỉ bổ sung phần thuật toán và dữ liệu.
> Số liệu đồng bộ ngày 20/12/2026 sau khi mở rộng module theo [đặc tả v2](../04-requirements/product-specification-v2.md) (đếm bằng script từ 20 file `roles-permissions.md`).
> Trạng thái: **Đề xuất (Planned)** — chưa có guard, bảng hay cache nào được triển khai. Thiết kế kỹ thuật gốc nằm ở [MOD-01 technical-design](../06-modules/01-account-identity/technical-design.md).

## 1. Hai mặt phẳng quyền

| Mặt phẳng | Chủ thể | Nơi lưu quyền | Ví dụ | Tài liệu |
|---|---|---|---|---|
| **RBAC ứng dụng** | 10 role (ROLE-01..10) + service account nội bộ | `role_assignments`, `role_permissions` (MOD-01) | Accountant duyệt hoàn tiền PERM-PAY-010 | File này |
| **Hạ tầng (ngoài RBAC)** | `developer`, `on-call`, `infra-admin`, `ci-bot` | GitHub, registry, host, DB role, Grafana | Restore backup, xem log máy chủ | [MOD-14 roles-permissions §4](../06-modules/14-infrastructure-devops/roles-permissions.md#4-quyền-hạ-tầng-ngoài-rbac-ứng-dụng) |

Hai mặt phẳng **không cấp quyền cho nhau**: Super Admin của ứng dụng không có shell/DB; `infra-admin` không duyệt được hoàn tiền nếu không được gán role ứng dụng như mọi người dùng khác.

## 2. Mô hình dữ liệu RBAC (đề xuất, sở hữu: MOD-01)

```mermaid
erDiagram
    ROLES ||--o{ ROLE_PERMISSIONS : grants
    PERMISSIONS ||--o{ ROLE_PERMISSIONS : granted_by
    ROLES ||--o{ ROLE_ASSIGNMENTS : assigned_as
    USERS ||--o{ ROLE_ASSIGNMENTS : holds
    ROLES {
        text code PK
        text name
    }
    PERMISSIONS {
        text id PK
        text code UK
        text module_code
        text resource
        text action
        boolean audit_required
    }
    ROLE_PERMISSIONS {
        text role_code FK
        text permission_id FK
        text grant_value
        text condition_key
    }
    ROLE_ASSIGNMENTS {
        uuid id PK
        uuid user_id FK
        text role_code FK
        text scope_type
        uuid scope_id
        text resource_type
        uuid_array resource_ids
        uuid granted_by
        timestamptz granted_at
        timestamptz expires_at
        text status
    }
```

| Bảng | Nội dung | Nguồn dữ liệu seed |
|---|---|---|
| `roles` | 10 bản ghi cố định `GUEST`…`SUPER_ADMIN`; không có API tạo role | [role-overview §1](role-overview.md#1-danh-sách-role) |
| `permissions` | 465 bản ghi còn hiệu lực (473 mã đã cấp, 8 mã `Deprecated (ADR-014)` của MOD-07 không seed), `id` = `PERM-<CODE>-NNN`, `code` duy nhất | [permission-matrix §3](permission-matrix.md#3-ma-trận-chi-tiết-theo-module) |
| `role_permissions` | Một dòng cho mỗi ô **không-Deny**; `grant_value` ∈ {ALLOW, OWN, ASSIGNED, ORGANIZATION, VENUE, CONDITIONAL, APPROVAL_REQUIRED}; `condition_key` trỏ tới hàm điều kiện của module (ví dụ `PAY.approver_not_creator`) | Như trên — ô Deny **không** được seed (deny-by-default) |
| `role_assignments` | Gán role + scope (+ ràng buộc tài nguyên `resource_type` ∈ {`GATE`, `SEAT_MAP`}, `resource_ids` ≤ 50 — BR-ACC-048) cho user, có hạn (`expires_at`), trạng thái `ACTIVE/EXPIRED/REVOKED`, lịch sử thu hồi bất biến (BR-ACC-050) | API-ACC-032, lời mời tổ chức (API-ACC-029), seed Super Admin |

- Seed được **sinh từ file module**, không gõ tay — cùng script với [permission-matrix.md](permission-matrix.md); test CI so sánh seed với ma trận.
- Đổi ánh xạ role → permission sau khi go-live chỉ qua PERM-ACC-032 (Approval Required, loại `ROLE_PERMISSION_CHANGE` — Super Admin khác duyệt qua engine MOD-01); mỗi thay đổi ghi `role_permission_changes` (BR-ACC-049).
- `GUEST` không có assignment; quyền của Guest là các ô `Allow`/`Conditional` cột GUEST, áp cho route `@Public()`.

## 3. Tính tập quyền hiệu lực

Đầu vào: `userId` từ JWT (claims `sub, sid, ver` — **không** nhúng permission, xem [ADR-011](../18-decisions/ADR-011-jwt-refresh-rotation.md)).

1. Lấy `role_assignments` của user có `status='ACTIVE'` và `expires_at` null hoặc > now.
2. Thêm assignment **ngầm định** `CUSTOMER` (scope Own) nếu user đã xác thực email (role-overview §2.1) — không lưu dòng trong bảng.
3. Loại assignment scope ORGANIZATION/VENUE/EVENT/PERFORMANCE thuộc tổ chức `SUSPENDED` — trừ quyền đọc báo cáo của ACCOUNTANT (BR-ACC-033); loại assignment của thành viên tổ chức đang `SUSPENDED` (BR-ACC-047).
4. Với mỗi assignment, join `role_permissions` của role → tập phần tử `{permissionCode, grantValue, conditionKey, scopeType, scopeId}`.
5. **Hợp** mọi phần tử. Không cộng dồn scope: quyền `event.update.organization` từ assignment ORGANIZER của tổ chức A **không** áp dụng cho tổ chức B dù user là ANALYST ở B.
6. Nếu có phiên break-glass đang hiệu lực (PERM-ACC-031, ≤ 60 phút, BR-ACC-031): gắn cờ `breakGlass=true`, mở đọc PII không che và các ô có ghi "break-glass" ở file module (ví dụ PERM-BKG-011, PERM-FAE-005 của SUPER_ADMIN). Không mở hành động bị cấm ở [role-overview §5](role-overview.md#5-admin-và-super-admin-không-được).

Ví dụ: Chị Lan là ORGANIZER của "Nhà hát A" và vẫn là CUSTOMER. Khi chị mở `/checkout/{holdId}`, quyền `booking.create` (PERM-BKG-004) đến từ assignment CUSTOMER ngầm định với scope Own; ô ORGANIZER của PERM-BKG-004 là `Deny¹` không làm mất quyền này. Khi chị khóa ghế `PRODUCTION` (PERM-BKG-009), quyền đến từ assignment ORGANIZER, chỉ cho performance thuộc "Nhà hát A".

API `GET /me/permissions` (API-ACC-042) trả tập này cho frontend để ẩn/hiện nút; **frontend không phải lớp bảo vệ** — backend luôn kiểm lại.

## 4. Phân giải scope

### 4.1. Theo giá trị ô

| Giá trị | Kiểm tra tại backend | Lỗi khi không thỏa |
|---|---|---|
| `Allow` | Assignment cấp quyền còn hiệu lực; với role nền tảng: scope `PLATFORM` | 403 `GEN_FORBIDDEN` |
| `Own` | Điều kiện chủ sở hữu **trong câu truy vấn**: `orders.user_id`, `tickets.owner_user_id` (INV-007), `queue_entries.user_id` hoặc `entryAccessToken` (Guest ở MOD-05), `recommendation_profiles.user_id` | **404** (không lộ sự tồn tại) |
| `Organization`, `Venue` | `ScopeResolver` của module sở hữu tài nguyên trả `organizationId` (và `venueId` nếu có); so với `scope_id` của assignment (`Venue`: chỉ assignment scope `VENUE` khớp `venueId`) | 404 `GEN_NOT_FOUND` (theo [authorization-security §1](../15-security/authorization-security.md#1-chuỗi-kiểm-tra-cho-mỗi-request)) |
| `Assigned` | `role_assignments` STAFF scope EVENT/PERFORMANCE còn hạn **và** (nếu có) cổng thuộc `resource_ids` khi `resource_type=GATE` (BR-ACC-048) / `staff_assignments` khớp cổng (BR-TKT-011) | 403 `TKT_ASSIGNMENT_INACTIVE` (mã của MOD-09) |
| `Conditional` | Gọi hàm `condition_key` do module định nghĩa (ví dụ "người duyệt ≠ người tạo", "chỉ `SECTION_CLOSURE`") sau khi đã qua scope | 403 mã riêng của module (ví dụ `TTM_SOD_VIOLATION`) |
| `Approval Required` | Cho phép **tạo yêu cầu** ở trạng thái chờ duyệt (module tạo `approval_requests` cùng transaction); hành động chỉ có hiệu lực khi engine MOD-01 phát `identity.approval.approved` (mục 8) | — (trả 202 + trạng thái `PENDING_APPROVAL`) |

Quy tắc thống nhất (đã xử lý MT-11, [permission-matrix §4](permission-matrix.md#4-xử-lý-mâu-thuẫn-mt-01mt-11)): **đối tượng ngoài scope → 404** với mọi role (Own, Organization, Venue) để không lộ sự tồn tại và chống dò ID; **403** chỉ khi đối tượng nằm trong scope (role nhìn thấy được) nhưng role thiếu permission hoặc điều kiện cho hành động đó. Ô `Assigned` trả 403 vì assignment hết hạn/sai cổng là thiếu quyền của chính Staff — vé được khách xuất trình nên không có rủi ro dò tồn tại. Các module đã đồng bộ quy tắc này (MOD-04, 06, 07, 10, 11, 12, 13, 14, 17, 18).

### 4.2. Chuỗi suy ra tổ chức của tài nguyên

Scope tổ chức **suy ra từ dữ liệu**, không tin `organizationId` do client gửi. Mỗi module sở hữu tài nguyên cung cấp port `ScopeResolver`:

| Tài nguyên | Chuỗi suy ra | Module cung cấp |
|---|---|---|
| `events`, `venues` | cột `organization_id` | EVT |
| `performances`, `ticket_tiers`, `sales_phases`, `event_policies` | → `events.organization_id` | EVT |
| `seat_maps`, `seat_map_versions` | → `venues.organization_id` (+ `venue_id` cho scope VENUE) | MAP qua EVT |
| `performance_seats`, `seat_holds`, `orders` | → `performances` → `events` | BKG |
| `payments`, `refunds`, `refund_batches` | → `orders` → `performances` → `events` | PAY |
| `tickets`, `checkins`, `gates`, `staff_assignments` | → `performances`/`venues` → tổ chức | TKT |
| `access_policies`, `lottery_draws`, `quota_buckets` | → `sales_phases` → `events` | FAE |
| `promotions`, `vouchers`, `event_invitations`, `venue_schedules`, `event_media` | → `events.organization_id` / `venues.organization_id` | EVT |
| `price_tables`, `pricing_policies`, `price_adjustments` | → `performances`/`events` | PRC |
| `seat_map_change_requests`, `seat_map_revisions` | → `seat_maps` → `venues` | MAP |
| `settlements`, `finance_exports` | cột `organization_id` (null = nền tảng) | PAY |
| `ticket_transfers`, `support_cases`, `checkin_exceptions` | → `tickets`/`performances` → tổ chức; support case không gắn vé → chỉ requester (Own) và role nền tảng | TKT |
| `approval_requests` | `organization_id` lưu từ đối tượng khi tạo request (ví dụ EVT gửi `organizationId`) | ACC |
| `notifications` | `recipient_user_id` (Own) | OPS |
| `incidents`, `recovery_plans`, `recovery_offers` | → `performances` → `events` | RCV |
| `sim.scenarios`, `sim.runs` | cột `organization_id` của scenario (null = nền tảng) | TWN |
| `fragmentation_snapshots`, `allocation_batches` | → `performances` | FRG, GSO |

### 4.3. Assignment PLATFORM gặp giá trị Organization

ACCOUNTANT và ANALYST có thể được gán scope `ORGANIZATION` **hoặc** `PLATFORM` (role-overview §2.1). Nhiều ô chỉ ghi `Organization` (ví dụ PERM-BKG-007, PERM-TTM-016 với ACCOUNTANT) mà không nói assignment PLATFORM được gì. Quy tắc **tạm thời** cho tới khi chốt ROLE-OPEN-01 (MT-07; bảng suy ra theo module ở [module-role-matrix §2.1](../06-modules/module-role-matrix.md#21-accountant-và-analyst-cấp-tổ-chức-và-cấp-nền-tảng)):

| Ô ma trận | Assignment `ORGANIZATION` | Assignment `PLATFORM` |
|---|---|---|
| `Organization` | Tài nguyên của tổ chức đó | **Deny** (an toàn mặc định), trừ khi file module ghi rõ mở rộng cho PLATFORM (MOD-07, MOD-08, MOD-10 với ACCOUNTANT; MOD-06, MOD-07, MOD-10 và PERM-FAE-006/012/013/030, PERM-TKT-013 với ANALYST) |
| `Organization / Allow²`, `Organization / Allow (TWN-C5)` | Tổ chức đó | Allow trên mọi tổ chức, chỉ dữ liệu tổng hợp |
| `TWN-C1`…`TWN-C6`, `LAB-C1`…`LAB-C5`, `Conditional` | Theo chú thích module | Theo chú thích module (ví dụ `LAB-C2`: Analyst nền tảng Allow, cấp tổ chức Deny) |
| `Allow` | Trong tổ chức đó | Toàn nền tảng |

### 4.4. Scope VENUE và EVENT/PERFORMANCE

- VENUE_MANAGER scope `VENUE` chỉ thấy seat map, cổng, lịch địa điểm, tồn kho của venue đó; scope `ORGANIZATION` thấy mọi venue của tổ chức (BR-ACC-023). Assignment có `resource_type=SEAT_MAP` chỉ sửa được các sơ đồ trong `resource_ids` (MOD-03 kiểm tra).
- STAFF chỉ nhận scope `EVENT` hoặc `PERFORMANCE`; assignment tự hết hạn tại `end_at` + 24 giờ (BR-ACC-026), job đánh dấu `EXPIRED` mỗi 5 phút và phát sự kiện làm mất hiệu lực cache. `resource_type=GATE` giới hạn cổng được check-in (MOD-09 kiểm tra qua `ScopeResolver`).
- Ràng buộc tài nguyên chỉ **thu hẹp** quyền: assignment có `resource_ids` không bao giờ mở tài nguyên ngoài scope của chính nó.

## 5. Luồng kiểm tra một request

```mermaid
sequenceDiagram
    participant C as Client
    participant AG as AuthGuard
    participant PG as PermissionGuard
    participant PC as PermissionCache 60s
    participant SR as ScopeResolver của module sở hữu
    participant UC as Use case và Domain
    participant AL as audit_logs
    C->>AG: Request + Bearer JWT
    AG->>AG: Verify chữ ký và exp, route nhạy cảm kiểm sid với cache 30s
    AG->>PG: userId, sid
    PG->>PC: get(userId)
    PC-->>PG: Tập quyền hiệu lực
    PG->>PG: Kiểm code yêu cầu, không có thì 403
    PG->>SR: Tài nguyên thuộc org/venue/performance nào?
    SR-->>PG: organizationId, venueId, performanceId
    PG->>UC: Đạt scope, gọi use case kèm điều kiện Own hoặc Assigned
    UC->>UC: Condition, state guard, invariant
    UC->>AL: Ghi audit trong cùng transaction nếu PERM có audit
    UC-->>C: 2xx, 404, 409 hoặc 422
```

Bước 1–7 theo [role-overview §2.4](role-overview.md#24-thứ-tự-kiểm-tra-truy-cập) (bước 4 — ràng buộc tài nguyên — nằm trong ScopeResolver). Không role nào vượt bước invariant — ví dụ không permission nào cho phép đặt trực tiếp `performance_seats.status='SOLD'`.

## 6. Deny-by-default

| Quy tắc | Hiện thực đề xuất |
|---|---|
| Route mặc định cần xác thực | Guard JWT toàn cục; route công khai phải đánh dấu `@Public()` (ví dụ `GET /events`, PERM-EVT-001) |
| Route thiếu `@RequirePermission` mà không `@Public()` | Test khởi động quét metadata route → **fail build** |
| Permission code không có trong bảng `permissions` | Coi như Deny, log cảnh báo cấu hình |
| Ô Deny | Không seed dòng `role_permissions` — không có gì để "bật nhầm" |
| Permission chỉ dành cho service account | PERM-BKG-015 `booking.inventory.prepare` (MOD-02), PERM-AIM-017 `ml_pipeline.ingest` (`svc-ml-pipeline`), PERM-LAB-015 `lab_result.ingest` (`lab-runner`): Deny với cả 10 role; PERM-BKG-013 `seat.hold.system` cấp cho service account MOD-15/MOD-12, OPERATOR chỉ kích hoạt gián tiếp khi thực thi recovery plan đã duyệt |
| WebSocket | Kiểm quyền khi **subscribe** từng kênh: `seat.status_changed` công khai theo performance `ON_SALE`; `queue.position_updated` chỉ chủ entry; kênh `/ops` chỉ OPERATOR |
| Lỗi khi tính quyền (DB/cache lỗi) | Từ chối (fail-closed) với route ghi; route đọc công khai không phụ thuộc tập quyền |

## 7. Cache quyền và vô hiệu hóa

| Dữ liệu cache | TTL tối đa | Vô hiệu hóa khi | Nguồn |
|---|---|---|---|
| Public key JWT | Bộ nhớ, theo `kid` | Xoay khóa | MOD-01 technical-design |
| Trạng thái session (`sid` ACTIVE, user không LOCKED) cho API nhạy cảm (hold, đơn, thanh toán, `/admin`, `/ops`, `/finance`, gán role) | 30 giây | Đăng xuất, thu hồi phiên, `identity.user.locked` | BR-ACC-012(a) |
| Tập quyền hiệu lực theo user | 60 giây | `identity.role.assigned`, `identity.role.revoked`, `identity.user.locked`, tổ chức bị đình chỉ, STAFF hết hạn, bắt đầu/kết thúc break-glass | BR-ACC-012(b) |

- Lưu: LRU trong tiến trình ở Phase 1–2 (Modular Monolith một instance); chuyển Redis chỉ khi [ADR-008](../18-decisions/ADR-008-redis-usage.md) được chấp thuận sau PoC-01 (ROLE-OPEN-04).
- Cửa sổ rủi ro: quyền vừa thu hồi có thể còn hiệu lực ≤ 60 giây nếu sự kiện invalidation bị trễ; với hành động tài chính và quyết định phê duyệt (PERM-ACC-052, PERM-PAY-010, PERM-PAY-014, PERM-PAY-032, PERM-RCV-011, PERM-TTM-013) đề xuất **đọc lại assignment từ DB** không qua cache.
- Không nhúng permission vào JWT để tránh quyền cũ tồn tại tới 15 phút (vòng đời access token).

## 8. Phê duyệt và Separation of Duties

Từ đặc tả v2, mọi cặp "khởi tạo → phê duyệt" đi qua **engine phê duyệt chung MOD-01** ([role-overview §7](role-overview.md#7-engine-phê-duyệt-và-registry-đối-tượng)): module tạo `approval_requests` với `subject_type` theo registry D9, engine sinh `approval_steps` theo `approval_policies`, giao bước cho người có **permission đủ tư cách** của module, và chặn tập trung SoD (BR-ACC-053): người yêu cầu ≠ người duyệt, một người không quyết định hai bước của cùng request. Module kiểm tra lại SoD và `subject_version` khi nhận `identity.approval.approved` (ví dụ BR-PAY-044, BR-EVT-035). SoD kiểm theo **user id**, không theo role — một người giữ cả hai role vẫn bị chặn.

| Quy trình | `subject_type` | Khởi tạo (PERM, role) | Phê duyệt (PERM đủ tư cách, role) | Điều kiện tách người | SoD |
|---|---|---|---|---|---|
| Hoàn tiền thủ công | `REFUND` | PERM-PAY-009 — ORGANIZER, ACCOUNTANT, OPERATOR, ADMIN (Approval Required) | PERM-PAY-010 — ACCOUNTANT | Người duyệt ≠ người tạo | SOD-01, SOD-08 |
| Hoàn tiền hàng loạt (≤ 10.000 giao dịch — mục tiêu nghiên cứu) | `REFUND_BATCH` (2 cấp) | PERM-PAY-013 — ACCOUNTANT, OPERATOR; PERM-RCV-030 — OPERATOR | PERM-PAY-014 — ACCOUNTANT (cấp 1 Organizer theo BR-ACC-054 — MT-19) | Như trên, hai người khác nhau ở hai cấp | SOD-01, SOD-09 |
| Thanh quyết toán | `SETTLEMENT` (2 cấp) | PERM-PAY-030 — ACCOUNTANT | PERM-PAY-032 — ACCOUNTANT (cấp 2 Admin theo BR-ACC-054 — MT-19) | Người lập không duyệt | SOD-01, SOD-09 |
| Phương án phục hồi (gồm nâng hạng miễn phí) | `RECOVERY_PLAN` | PERM-RCV-006/007/008 — OPERATOR | PERM-RCV-010 — ORGANIZER; PERM-RCV-011 — ACCOUNTANT khi bồi hoàn vượt ngưỡng | ≠ người tạo/trình; thực thi PERM-RCV-013 chỉ khi đủ phê duyệt | SOD-02, SOD-09 |
| Duyệt tổ chức | `ORGANIZATION_VERIFICATION` | PERM-ACC-013 — CUSTOMER | PERM-ACC-016 — ADMIN, SUPER_ADMIN | ≠ người đăng ký | SOD-08 |
| Duyệt sự kiện / hủy sự kiện | `EVENT_REVIEW`, `EVENT_CANCELLATION` | PERM-EVT-005 — ORGANIZER; PERM-EVT-009 | PERM-EVT-006, PERM-EVT-010 — ADMIN, SUPER_ADMIN | Không là thành viên tổ chức; ≠ người khởi tạo | SOD-03 |
| Đổi sơ đồ đã mở bán | `SEAT_MAP_CHANGE` (2 cấp, high_risk) | PERM-MAP-015 — ORGANIZER, VENUE_MANAGER, OPERATOR | PERM-ACC-052 — Organizer của sự kiện → Operator đánh giá tác động | ≠ người gửi | SOD-08, SOD-09 |
| Gán ADMIN/SUPER_ADMIN; đổi role → permission | `ROLE_ASSIGNMENT`, `ROLE_PERMISSION_CHANGE` | PERM-ACC-023, PERM-ACC-032 — SUPER_ADMIN | PERM-ACC-024, PERM-ACC-052 — SUPER_ADMIN khác | ≠ người yêu cầu, ≠ người nhận | SOD-04 |
| Giao dịch bù trừ | `TTM_COMPENSATION` | PERM-TTM-012 — ACCOUNTANT, OPERATOR | PERM-TTM-013 — ACCOUNTANT (tài chính), ADMIN (phi tài chính), SUPER_ADMIN | Người duyệt ∉ {người tạo, người thực thi} | SOD-06 |
| Bảng giá / chính sách định giá | `PRICE_TABLE`, `PRICING_POLICY` | PERM-PRC-004, PERM-PRC-022 — ORGANIZER | PERM-PRC-005 — ACCOUNTANT; PERM-PRC-023 — ACCOUNTANT, ADMIN (bước 2 khi > 2000 bp) | ≠ người gửi | SOD-08, SOD-09 |
| Khuyến mãi ngân sách lớn | `PROMOTION_BUDGET` (chưa đăng ký — MT-12) | PERM-EVT-035 — ORGANIZER | PERM-EVT-036 — ACCOUNTANT | ≠ người gửi | SOD-08 |
| Vé mời vượt ngưỡng | `INVITATION_ISSUANCE` | PERM-BKG-019 — ORGANIZER | PERM-ACC-052 theo policy | ≠ người phát hành | SOD-08 |
| Ngoại lệ check-in | `CHECKIN_EXCEPTION` | PERM-TKT-023 — STAFF | PERM-TKT-024 — ORGANIZER, OPERATOR | ≠ Staff gửi | SOD-05, SOD-08 |
| Promotion mô hình ML | `ML_MODEL_VERSION` | PERM-AIM-006 — ANALYST | PERM-AIM-007 — ADMIN, SUPER_ADMIN | ≠ người đề xuất ≠ người huấn luyện | SOD-08 |
| Kích hoạt preset gợi ý ghế | `RECOMMENDATION_PRESET` | PERM-REC-008/009 — ANALYST | PERM-REC-009 — ORGANIZER, SUPER_ADMIN | ≠ người tạo | SOD-08 |
| Đưa cấu hình mô phỏng vào sự kiện thật | `TWIN_CONFIG_PROMOTION` | PERM-TWN-014 — ORGANIZER, OPERATOR | PERM-ACC-052 theo policy | ≠ người tạo | SOD-08 |
| Run tải phá hủy ở Lab | `LAB_RUN` | PERM-LAB-007 — OPERATOR, SUPER_ADMIN | PERM-LAB-008 — SUPER_ADMIN (`LAB-C4`) | ≠ người tạo run | SOD-08 |
| Hoàn tiền tranh chấp resale | `RESALE_DISPUTE_REFUND` | PERM-RSL-016 — ADMIN, SUPER_ADMIN | PERM-RSL-017 — ACCOUNTANT | ≠ người quyết định | SOD-01 |

Điểm thực thi chi tiết: [authorization-security §3](../15-security/authorization-security.md#3-separation-of-duties--điểm-thực-thi). SOD-05 (Staff) và SOD-07 (FAE) là ràng buộc ma trận + state guard. GSO `MANUAL_APPROVAL` (PERM-GSO-010) là bước xác nhận vận hành bên trong một allocation batch, **không** phải phê duyệt quản trị nên không đi qua engine (quyết định D10).

Hệ quả vận hành: mỗi quy trình trên cần **ít nhất hai người** có quyền phù hợp trong cùng scope (loại hai cấp cần ba người); tổ chức chỉ có một ACCOUNTANT sẽ không duyệt được hoàn tiền thủ công do chính người đó tạo — lý do DM-OPEN-03 đề xuất có ACCOUNTANT từ Phase 2 và seed 2 Super Admin ở Phase 1 (BR-ACC-025).

## 9. Audit

- 326/465 permission còn hiệu lực có cột Audit = "Có"/"Bắt buộc" ở file module (đếm bằng script); mỗi lần dùng các permission này ghi `audit_logs` **trong cùng transaction** với thay đổi nghiệp vụ (đề xuất của [audit-logging §6](../15-security/audit-logging.md#6-quyết-định-còn-mở)).
- Trường tối thiểu: `actor_user_id`, role và assignment đã dùng (`role_code`, `scope_type`, `scope_id`), `action` = permission code, tài nguyên, `reason` (bắt buộc với hành động có lý do), `before/after` đã che PII, `break_glass_session_id`, `support_case_id`, `result` (ALLOWED/DENIED).
- Ghi cả **lần bị từ chối** với hành động nhạy cảm (duyệt hoàn tiền, gán role, duyệt sự kiện, quyết định bước phê duyệt, thực thi recovery plan) — tín hiệu dò quyền hoặc vi phạm SoD.
- Bảng `audit_logs` (shared kernel) có cột `correlation_id` (quyết định D12) để MOD-20 nối audit với domain event; tra cứu/xuất nhật ký theo quyền chỉ qua MOD-20 (đặc tả §V.5), nhật ký hoạt động người dùng ở MOD-01 là một bộ lọc trên cùng dữ liệu đọc qua port của MOD-20 (BR-ACC-057).
- `audit_logs` append-only (INV-013); không role nào có permission sửa/xóa. Quyền đọc: PERM-TTM-017/018 (MOD-20); ORGANIZER/VENUE_MANAGER không đọc `audit_logs` trực tiếp (đã xử lý MT-04 — [audit-logging §5](../15-security/audit-logging.md#5-lưu-giữ-và-truy-cập)).

## 10. Kiểm thử phân quyền (dự kiến, chưa thực thi)

| Lớp | Cách làm | Khối lượng |
|---|---|---|
| Ma trận | Sinh test tự động từ ma trận: mỗi ô (PERM × role) một kỳ vọng allow/deny với tài nguyên **trong** scope | 465 × 10 = 4.650 ô (PERM còn hiệu lực) |
| Scope | Với mỗi ô Own/Organization/Assigned: thêm một ca tài nguyên **ngoài** scope (khách khác, tổ chức khác, suất không phân công) | Một ca cho mỗi ô Own/Organization/Assigned của ma trận |
| SoD | Mỗi dòng bảng mục 8: cùng user khởi tạo rồi tự duyệt → bị chặn; với loại hai cấp: cùng user duyệt hai bước → bị chặn | 18 quy trình |
| Ràng buộc tài nguyên | STAFF `GATE` check-in ở cổng ngoài `resource_ids`; VENUE_MANAGER `SEAT_MAP` sửa sơ đồ ngoài danh sách | 2 nhóm |
| Cache | Thu hồi role → sau ≤ 60 giây bị từ chối; khóa user → API nhạy cảm bị từ chối ≤ 30 giây | 2 nhóm |
| Cô lập tổ chức | Kịch bản ISO-01..ISO-08 | [organization-access §8](organization-access.md#8-kiểm-thử-cô-lập-chéo-tổ-chức-dự-kiến) |

Mã test chính thức (`TC-<CODE>-NNN`) do module sở hữu cấp; bảng trên là chiến lược, không phải danh sách test case.

## 11. Liên kết

- [role-overview.md](role-overview.md) · [permission-matrix.md](permission-matrix.md) · [organization-access.md](organization-access.md) · [data-ownership.md](data-ownership.md)
- [Authorization Security](../15-security/authorization-security.md) · [Audit Logging](../15-security/audit-logging.md) · [Data Protection](../15-security/data-protection.md)
- [MOD-01 roles-permissions](../06-modules/01-account-identity/roles-permissions.md) · [MOD-01 technical-design](../06-modules/01-account-identity/technical-design.md)

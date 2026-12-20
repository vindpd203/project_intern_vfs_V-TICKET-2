# Organization Access — Mô hình truy cập đa tổ chức

> V-TICKET là nền tảng **đa tổ chức**: nhiều ban tổ chức/chủ địa điểm cùng bán vé trên một hệ thống, dữ liệu phải cô lập giữa các tổ chức.
> File này mô tả tổ chức, thành viên, lời mời, cách gán scope ORGANIZATION / VENUE / EVENT / PERFORMANCE và cách kiểm thử cô lập chéo tổ chức.
> Nguồn chi tiết: [MOD-01 ACC](../06-modules/01-account-identity/README.md) (business rules BR-ACC-018..026, BR-ACC-033, spec v2 BR-ACC-046..048; state machine §3–§7, §10). Cơ chế guard: [access-control.md](access-control.md).
> Đồng bộ ngày 20/12/2026 theo [đặc tả v2](../04-requirements/product-specification-v2.md): chủ sở hữu tổ chức, thành viên tạm ngưng, ràng buộc tài nguyên `GATE`/`SEAT_MAP`, các bảng mới thuộc tổ chức (khuyến mãi, quyết toán, hỗ trợ khách hàng, phê duyệt).
> Trạng thái: **Đề xuất (Planned)**.

## 1. Mô hình dữ liệu

```mermaid
erDiagram
    ORGANIZATIONS ||--o{ ORGANIZATION_MEMBERS : has
    USERS ||--o{ ORGANIZATION_MEMBERS : joins
    ORGANIZATIONS ||--o{ ORGANIZATION_INVITATIONS : sends
    ORGANIZATIONS ||--o{ ORGANIZATION_OWNERSHIP_TRANSFERS : transfers
    USERS ||--o{ ROLE_ASSIGNMENTS : holds
    ORGANIZATIONS ||--o{ VENUES : owns
    ORGANIZATIONS ||--o{ EVENTS : organizes
    EVENTS ||--o{ PERFORMANCES : schedules
    ROLE_ASSIGNMENTS ||--o{ STAFF_ASSIGNMENTS : refined_by
    ORGANIZATIONS {
        uuid id PK
        text name
        text status
        uuid owner_user_id
        boolean needs_owner
    }
    ORGANIZATION_MEMBERS {
        uuid id PK
        uuid organization_id FK
        uuid user_id FK
        text status
    }
    ORGANIZATION_INVITATIONS {
        uuid id PK
        uuid organization_id FK
        text role_code
        text scope_type
        uuid scope_id
        text status
        timestamptz expires_at
    }
    ROLE_ASSIGNMENTS {
        uuid id PK
        uuid user_id FK
        text role_code
        text scope_type
        uuid scope_id
        text resource_type
        uuid_array resource_ids
        timestamptz expires_at
    }
    ORGANIZATION_OWNERSHIP_TRANSFERS {
        uuid id PK
        uuid organization_id FK
        uuid from_user_id FK
        uuid to_user_id FK
        text status
    }
    STAFF_ASSIGNMENTS {
        uuid id PK
        uuid role_assignment_id FK
        uuid gate_id FK
        text status
    }
```

| Khái niệm | Bảng | Module | Ghi chú |
|---|---|---|---|
| Tổ chức | `organizations` | ACC | Loại: ban tổ chức, chủ địa điểm; trạng thái `PENDING_VERIFICATION → ACTIVE ↔ SUSPENDED`, `REJECTED`; `owner_user_id` là một Organizer `ACTIVE` của tổ chức; xác minh tổ chức đi qua engine phê duyệt (`ORGANIZATION_VERIFICATION`, `verification_approval_id`) |
| Thành viên | `organization_members` | ACC | Partial UNIQUE `(organization_id, user_id) WHERE status='ACTIVE'`; `ACTIVE ↔ SUSPENDED` (spec v2, BR-ACC-047 — assignment giữ nguyên nhưng không hiệu lực); `REMOVED/LEFT` giữ lịch sử |
| Lời mời | `organization_invitations` | ACC | 7 ngày, đúng email, một lời mời PENDING mỗi (tổ chức, email) — BR-ACC-021 |
| Quyền theo scope | `role_assignments` | ACC | `scope_type` ∈ ORGANIZATION, VENUE, EVENT, PERFORMANCE (role tổ chức); ràng buộc tài nguyên tùy chọn `resource_type` ∈ {`GATE`, `SEAT_MAP`} + `resource_ids` ≤ 50 (BR-ACC-048) |
| Chuyển quyền sở hữu | `organization_ownership_transfers` | ACC | Một yêu cầu `PENDING`/tổ chức, hạn 72 giờ, cả hai bật 2FA (BR-ACC-046, FEAT-ACC-024) |
| Phân công cổng | `staff_assignments` | TKT | Tinh chỉnh assignment STAFF tới cổng (`gate_id`); tham chiếu `role_assignment_id` |

**Membership ≠ quyền.** Là thành viên chỉ có nghĩa thuộc tổ chức; quyền đến từ `role_assignments` có scope thuộc tổ chức đó. Gỡ thành viên → mọi assignment thuộc tổ chức của người đó chuyển `REVOKED` trong cùng transaction ([ACC state-machine §5](../06-modules/01-account-identity/state-machine.md#5-organization-member-organization_membersstatus)). **Tạm ngưng** thành viên (spec v2) thì khác: assignment giữ nguyên, `PermissionResolver` bỏ qua mọi assignment thuộc tổ chức đó cho đến khi kích hoạt lại; không tạm ngưng được chủ sở hữu, Organizer cuối cùng hoặc chính mình (BR-ACC-047).

## 2. Vòng đời tổ chức và ảnh hưởng tới quyền

| Trạng thái tổ chức | Quyền scope tổ chức của thành viên | Ví dụ |
|---|---|---|
| `PENDING_VERIFICATION` | ORGANIZER sửa hồ sơ (PERM-ACC-015), mời thành viên; **chưa** được nộp duyệt sự kiện | Nhà hát mới đăng ký, chờ Admin xác minh mã số thuế |
| `ACTIVE` | Đầy đủ theo ma trận | — |
| `SUSPENDED` | Assignment vẫn tồn tại nhưng permission scope tổ chức **bị vô hiệu**, trừ ACCOUNTANT đọc báo cáo (BR-ACC-033). Sự kiện đang bán **không** tự hủy — Operator/Admin quyết định tạm dừng bán (PERM-EVT-019) | Tổ chức bị khiếu nại gian lận vé |
| `REJECTED` | Chỉ ORGANIZER sửa và nộp lại | Hồ sơ pháp lý thiếu |

Duyệt/đình chỉ: ADMIN, SUPER_ADMIN qua PERM-ACC-016/017, **không** được là thành viên tổ chức đó (SOD-03 mở rộng). Tổ chức không có trạng thái xóa vì phải giữ dữ liệu tài chính.

## 3. Lời mời và gia nhập

```mermaid
sequenceDiagram
    actor ORG as Organizer
    participant ACC as MOD-01 ACC
    participant MAIL as Email adapter
    actor U as Người được mời
    ORG->>ACC: API-ACC-028 mời email, role, scopeType, scopeId
    ACC->>ACC: Kiểm PERM-ACC-019, BR-ACC-019, BR-ACC-023
    ACC->>MAIL: Gửi link token, hạn 7 ngày
    U->>ACC: Đăng nhập rồi API-ACC-029 accept
    ACC->>ACC: Kiểm email khớp, chưa hết hạn, không giữ role nền tảng
    ACC->>ACC: Một transaction tạo member và role_assignment
    ACC-->>U: organizationId và roles
    ACC-->>ORG: identity.role.assigned qua outbox
```

| Quy tắc | Nội dung | Lỗi |
|---|---|---|
| BR-ACC-021 | Lời mời hết hạn sau 7 ngày; chỉ tài khoản `ACTIVE` có email trùng email lời mời mới chấp nhận được | 410 `ACC_INVITATION_EXPIRED`, 403 `ACC_INVITATION_EMAIL_MISMATCH` |
| BR-ACC-019 | Tài khoản đang giữ OPERATOR, ADMIN, SUPER_ADMIN hoặc ACCOUNTANT/ANALYST scope PLATFORM **không** tạo/gia nhập tổ chức | 403 `ACC_PLATFORM_ACCOUNT_NOT_ALLOWED` |
| BR-ACC-023 | Organizer chỉ cấp {ORGANIZER, VENUE_MANAGER, STAFF, ACCOUNTANT, ANALYST} với scope thuộc tổ chức mình; STAFF chỉ scope EVENT/PERFORMANCE; VENUE_MANAGER scope ORGANIZATION hoặc VENUE | 403 `ACC_SCOPE_VIOLATION` |
| BR-ACC-022 | Không tự cấp quyền cho chính mình, kể cả Organizer | 403 |
| BR-ACC-020 | Tổ chức `ACTIVE` luôn còn ≥ 1 ORGANIZER `ACTIVE` | 409 `ACC_LAST_ORGANIZER` |

Màn hình: SCR-ACC-012 (Organizer quản lý thành viên, lời mời), SCR-ACC-013 (người được mời chấp nhận/từ chối). Use case: UC-ACC-010, UC-ACC-011.

Hệ quả của BR-ACC-019: SOD-03 ("Admin không duyệt sự kiện của tổ chức mình là thành viên") chỉ xảy ra khi một người **đã là thành viên** rồi mới được gán ADMIN. Guard SOD-03 vẫn bắt buộc (kiểm `organization_members` lúc duyệt), và quy trình gán ADMIN (PERM-ACC-023/024) nên cảnh báo nếu người nhận còn membership.

## 4. Scope theo loại assignment

| `scope_type` | Role được gán | Ai gán | Tài nguyên trong scope | Hết hạn |
|---|---|---|---|---|
| `ORGANIZATION` | ORGANIZER, VENUE_MANAGER, ACCOUNTANT, ANALYST | ORGANIZER (PERM-ACC-021) | Mọi venue, event, performance, đơn, vé, thanh toán của tổ chức (theo chuỗi suy ra ở [access-control §4.2](access-control.md#42-chuỗi-suy-ra-tổ-chức-của-tài-nguyên)) | Không mặc định |
| `VENUE` | VENUE_MANAGER | ORGANIZER | Venue đó: seat map (MOD-03), cổng (PERM-TKT-014), tồn kho/khóa ghế của suất tại venue (PERM-BKG-009/016) | Không mặc định |
| `EVENT` | STAFF | ORGANIZER | Mọi performance của event; cổng theo `staff_assignments` nếu có | max `end_at` của event + 24 giờ (BR-ACC-026) |
| `PERFORMANCE` | STAFF | ORGANIZER | Một suất diễn | `end_at` + 24 giờ; tính lại khi `catalog.event.postponed` |
| `PLATFORM` | OPERATOR, ADMIN, SUPER_ADMIN, ACCOUNTANT/ANALYST nền tảng | SUPER_ADMIN (PERM-ACC-022; ADMIN/SUPER_ADMIN qua two-person PERM-ACC-023/024) | Toàn nền tảng, PII che mặc định | Không mặc định |

### 4.0. Ràng buộc tài nguyên trong scope (spec v2)

| `resource_type` | Dùng với | Module xác nhận | Ý nghĩa |
|---|---|---|---|
| `GATE` | STAFF @ EVENT/PERFORMANCE | MOD-09 TKT (cổng thuộc venue của suất) | Staff chỉ soát vé/ghi ngoại lệ tại các cổng trong `resource_ids` |
| `SEAT_MAP` | VENUE_MANAGER @ VENUE | MOD-03 MAP (sơ đồ thuộc venue) | Chỉ chỉnh các sơ đồ trong `resource_ids` |

Ràng buộc chỉ **thu hẹp** quyền trong scope; assignment không có ràng buộc = toàn bộ scope. Gán tài nguyên ngoài scope → 403 `ACC_SCOPE_VIOLATION`; truy cập tài nguyên ngoài ràng buộc → 403 `ACC_FORBIDDEN` (BR-ACC-048). `staff_assignments` (MOD-09) vẫn là nơi lưu ca trực/cổng chi tiết; khi cả hai cùng có, quyền là **giao** của hai điều kiện.

### 4.1. Thuật toán kiểm scope tổ chức

1. Use case nhận ID tài nguyên (ví dụ `performanceId` trong path) — **không** nhận `organizationId` từ client để quyết định quyền.
2. Gọi `ScopeResolver` của module sở hữu → `{organizationId, venueId?, eventId?, performanceId?}`.
3. Tìm trong tập quyền hiệu lực phần tử có `permissionCode` yêu cầu và scope **bao** tài nguyên:
   - ORGANIZATION: `scope_id = organizationId`;
   - VENUE: `scope_id = venueId`;
   - nếu assignment có `resource_type`: tài nguyên (cổng, sơ đồ) phải thuộc `resource_ids`;
   - thành viên tổ chức đang `SUSPENDED` → bỏ qua assignment (BR-ACC-047);
   - EVENT: `scope_id = eventId`; PERFORMANCE: `scope_id = performanceId`;
   - PLATFORM: chỉ khi ô ma trận không phải `Organization` thuần ([access-control §4.3](access-control.md#43-assignment-platform-gặp-giá-trị-organization)).
4. Danh sách (list) luôn lọc bằng điều kiện scope **trong SQL** (`WHERE events.organization_id = ANY(:orgIds)`), không tải toàn bộ rồi lọc.
5. Thao tác hàng loạt (ví dụ khóa 200 ghế, phân công 30 Staff): kiểm scope **từng phần tử**; một phần tử ngoài scope → từ chối cả lô (không thực hiện một phần).

## 5. Cô lập chéo tổ chức ở các module

| Module | Điểm dễ rò rỉ | Biện pháp |
|---|---|---|
| EVT | Organizer A sửa performance của B bằng cách đoán `performanceId` | Scope suy ra qua `performances → events.organization_id` |
| MAP | Import seat map JSON chứa `venueId` của tổ chức khác | Bỏ qua ID trong file, gắn venue theo path đã kiểm scope |
| BKG | Báo cáo đơn (PERM-BKG-007) lọc sai tổ chức | Truy vấn join `performances.event_id → events.organization_id` |
| PAY | Kế toán tổ chức A xem sổ cái tổ chức B (PERM-PAY-020) | `ledger_accounts.organization_id` = scope với Accountant tổ chức; Accountant nền tảng xem mọi tổ chức theo ghi chú scope MOD-08 (module-role-matrix §2.1) |
| TKT | Staff tổ chức A quét vé suất tổ chức B | `staff_assignments` + `role_assignments` còn hạn, đúng performance (BR-TKT-011) |
| TWN | Analyst tổ chức A so sánh run của B | `sim.scenarios.organization_id`; Analyst nền tảng chỉ dữ liệu tổng hợp (`TWN-C5`) |
| AIM, FRG | Dự báo/heatmap lộ doanh thu đối thủ | PERM-AIM-009, PERM-FRG-001 theo scope tổ chức; ngưỡng k-anonymity cho số liệu tổng hợp |
| RCV | Organizer A duyệt phương án phục hồi của sự kiện B | PERM-RCV-010 điều kiện "sự kiện thuộc tổ chức" |
| EVT (khuyến mãi, vé mời, lịch địa điểm) | Organizer A đọc/sửa mã giảm giá của B; xem lịch venue của B | `promotions`/`vouchers`/`event_invitations` → `events.organization_id`; `venue_schedules` → `venues.organization_id` |
| PAY (quyết toán) | Accountant A xem `settlements` của B | `settlements.organization_id` = scope; null = cấp nền tảng, chỉ Accountant nền tảng |
| TKT (hỗ trợ khách hàng, chuyển nhượng) | Organizer A đọc support case của khách mua vé B | `support_cases` gắn vé → suy ra tổ chức; không gắn vé → chỉ requester và role nền tảng |
| ACC (phê duyệt) | Organizer A thấy/duyệt `approval_requests` của B | `approval_requests.organization_id` lưu từ đối tượng; engine chỉ giao bước cho người có quyền trong scope đó |
| OPS (Notification Center) | Thông báo lộ dữ liệu tổ chức khác | `notifications.recipient_user_id` (Own); nội dung được module nguồn dựng theo scope người nhận |
| WebSocket | Subscribe kênh tồn kho nội bộ của performance tổ chức khác | Kiểm scope khi subscribe, không chỉ khi kết nối |

## 6. Người dùng thuộc nhiều tổ chức

Một người có thể là ACCOUNTANT ở tổ chức A và ANALYST ở tổ chức B (trừ tài khoản nền tảng — BR-ACC-019).

- Quyền **không** cộng chéo: quyền kế toán ở A không áp cho B.
- Organizer Portal (`/organizer/...`) và Finance Portal (`/finance/...`) hiển thị **bộ chọn tổ chức** để lọc danh sách; lựa chọn này chỉ là bộ lọc UI, backend vẫn kiểm scope theo tài nguyên (ROLE-OPEN-06). Ánh xạ role → portal: [role-overview §1.1](role-overview.md#11-portal-theo-role-đặc-tả-viii).
- Audit ghi rõ assignment đã dùng (`role_code`, `scope_id`) để phân biệt hành động ở A hay B.
- Một người vẫn mua vé như CUSTOMER ở bất kỳ tổ chức nào; không có ưu tiên hàng đợi hay giá nhờ role tổ chức (MOD-05 chú thích `Deny¹`).

## 7. Tình huống ngoại lệ

| Tình huống | Xử lý | Nguồn |
|---|---|---|
| Gỡ/tự rời của Organizer cuối cùng | 409 `ACC_LAST_ORGANIZER`; nếu Admin khóa tài khoản Organizer cuối → vẫn khóa, tổ chức gắn `needs_owner=true`, Admin nhận cảnh báo | BR-ACC-020, EC-ACC-009 |
| Tổ chức bị đình chỉ khi đang mở bán | Không tự hủy sự kiện; Operator/Admin quyết định tạm dừng bán | BR-ACC-033, EC-ACC-014 |
| Suất diễn hoãn sau khi phân công Staff | `expires_at` tính lại theo `end_at` mới | BR-ACC-026, EC-ACC-016 |
| Staff bị gỡ giữa ca, access token còn hạn | Cache quyền bị xóa khi có `identity.role.revoked`; quyền mất trong ≤ 60 giây | BR-ACC-012, EC-ACC-017 |
| Lời mời mở bằng tài khoản khác email | 403, hiển thị email đang đăng nhập, gợi ý đổi tài khoản | BR-ACC-021, EC-ACC-010 |
| Chủ sở hữu bị khóa/xóa khi đang chờ chuyển quyền sở hữu | Yêu cầu chuyển `CANCELLED`; Admin xử lý `needs_owner` | BR-ACC-046, ACC state-machine §10 |
| Tạm ngưng thành viên đang là Organizer cuối cùng/chủ sở hữu | 409 `ACC_LAST_ORGANIZER` / 403 `ACC_OWNER_ACTION_FORBIDDEN` | BR-ACC-047 |
| Tổ chức đổi thông tin pháp lý khi đang có sự kiện bán | Bị chặn; chỉ đổi được khi không có sự kiện `PUBLISHED` đang bán | ACC state-machine §3 |

## 8. Kiểm thử cô lập chéo tổ chức (dự kiến)

Kịch bản dưới đây là **khung kiểm thử** cho thư mục 05 (mã `ISO-NN` chỉ dùng nội bộ file này); test case chính thức thuộc module sở hữu. Chưa thực thi.

Dữ liệu chuẩn bị: tổ chức A và B đều `ACTIVE`; mỗi tổ chức có 1 venue, 1 event `PUBLISHED`, 1 performance `ON_SALE`, đơn `PAID`; người dùng: Organizer-A, Accountant-A, Analyst-A, Staff-A (performance A), VenueManager-A (scope VENUE), Accountant-Platform.

| ID | Kịch bản | Kỳ vọng | Liên quan |
|---|---|---|---|
| ISO-01 | Organizer-A gọi API sửa performance của B bằng ID thật | Bị từ chối 404 `GEN_NOT_FOUND` (ngoài scope không lộ tồn tại — access-control §4.1); không thay đổi dữ liệu; audit ghi DENIED | PERM-EVT-016 |
| ISO-02 | Organizer-A mời STAFF với scope performance của B | 403 `ACC_SCOPE_VIOLATION` | TC-ACC-046, BR-ACC-023 |
| ISO-03 | Accountant-A liệt kê đơn/thanh toán không lọc | Chỉ thấy đơn của A; tổng tiền khớp sổ cái A | PERM-BKG-007, PERM-PAY-005 |
| ISO-04 | Accountant-Platform đọc sổ cái tổ chức A; đọc báo cáo đơn tổ chức A (PERM-BKG-007) | Sổ cái: Allow (MOD-08 ghi rõ Accountant nền tảng áp dụng toàn nền tảng); báo cáo đơn: Deny theo quy tắc tạm (đến khi chốt ROLE-OPEN-01) | PERM-PAY-020, PERM-BKG-007, MT-07 |
| ISO-05 | Staff-A quét QR vé của performance B | 403 `TKT_ASSIGNMENT_INACTIVE`; không tạo bản ghi check-in `ACCEPTED` | PERM-TKT-012, BR-TKT-011 |
| ISO-06 | VenueManager-A (scope VENUE V1) khóa ghế suất tại venue V2 cùng tổ chức | Bị từ chối | PERM-BKG-009 |
| ISO-07 | Analyst-A mở run mô phỏng của B qua URL | Bị từ chối; danh sách run chỉ có của A | PERM-TWN-007 |
| ISO-09 | Staff-A (ràng buộc `GATE` = G1) quét vé hợp lệ tại cổng G2 cùng suất | 403 `ACC_FORBIDDEN`; không tạo check-in `ACCEPTED` | PERM-TKT-012, BR-ACC-048 |
| ISO-10 | Tạm ngưng thành viên Accountant-A rồi Accountant-A xem báo cáo | Bị từ chối trong ≤ 60 giây (cache bị xóa); kích hoạt lại → có quyền trở lại | BR-ACC-047 |
| ISO-11 | Organizer-A mở `approval_requests` của sự kiện B qua ID | 404 `GEN_NOT_FOUND` | PERM-ACC-051 |
| ISO-08 | Đình chỉ tổ chức A rồi Organizer-A nộp duyệt sự kiện; Accountant-A xem báo cáo | Nộp duyệt bị chặn; Accountant vẫn đọc báo cáo | TC-ACC-041, BR-ACC-033 |

## 9. Liên kết

- [role-overview.md](role-overview.md) · [access-control.md](access-control.md) · [permission-matrix.md](permission-matrix.md) · [data-ownership.md](data-ownership.md)
- [MOD-01 business-rules](../06-modules/01-account-identity/business-rules.md) · [MOD-01 state-machine](../06-modules/01-account-identity/state-machine.md) · [MOD-09 data-model](../06-modules/09-ticket-checkin/data-model.md)
- [Authorization Security §2 — Object-level](../15-security/authorization-security.md#2-object-level-authorization-chống-idor)

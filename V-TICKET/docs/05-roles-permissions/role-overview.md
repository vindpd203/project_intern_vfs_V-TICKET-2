# Role Overview — V-TICKET 2.0

> Định nghĩa 10 role, mô hình phân quyền có phạm vi (scoped RBAC + ràng buộc tài nguyên), quy ước permission code,
> nguyên tắc Least Privilege / Separation of Duties và **engine phê duyệt chung** (MOD-01). Đây là **nguồn tham chiếu gốc**
> cho mọi file `roles-permissions.md` trong `06-modules/`. Nguồn yêu cầu: [đặc tả v2 §III](../04-requirements/product-specification-v2.md#iii-vai-trò-người-dùng--roles--permissions), ánh xạ: [spec-v2-mapping](../04-requirements/spec-v2-mapping.md).
> Trạng thái: **Đề xuất (Planned)** — chưa có guard, bảng `role_assignments` hay `approval_requests` nào được tạo.

## 1. Danh sách role

Đặc tả v2 đánh số role `R01`–`R10`; trong bộ tài liệu dùng `ROLE-01`–`ROLE-10` (cùng thứ tự, `R01` ≡ `ROLE-01`).

| Role ID | Alias đặc tả | Mã | Tên tiếng Việt | Loại | Phạm vi gán | Quyền hạn chính (đặc tả §III.1) | Portal chính | Tài liệu |
|---|---|---|---|---|---|---|---|---|
| ROLE-01 | R01 | `GUEST` | Khách vãng lai | Ẩn danh | — | Xem và tìm kiếm sự kiện | Customer Portal | [guest.md](guest.md) |
| ROLE-02 | R02 | `CUSTOMER` | Khách hàng | Mặc định của mọi tài khoản | Own | Đặt vé, thanh toán, chuyển nhượng, hoàn vé | Customer Portal | [customer.md](customer.md) |
| ROLE-03 | R03 | `ORGANIZER` | Ban tổ chức | Thành viên tổ chức | Organization | Tạo, cấu hình và quản lý sự kiện | Organizer Portal | [organizer.md](organizer.md) |
| ROLE-04 | R04 | `VENUE_MANAGER` | Quản lý địa điểm | Thành viên tổ chức | Organization / Venue (+ `SEAT_MAP`) | Quản lý địa điểm, sơ đồ và tình trạng ghế | Organizer Portal | [venue-manager.md](venue-manager.md) |
| ROLE-05 | R05 | `STAFF` | Nhân viên soát vé | Thành viên tổ chức | Assigned (+ `GATE`) | Kiểm tra vé và hỗ trợ tại sự kiện | Staff Portal | [staff.md](staff.md) |
| ROLE-06 | R06 | `ACCOUNTANT` | Kế toán | Tổ chức hoặc nền tảng | Organization / Platform | Đối soát, quản lý giao dịch, hoàn tiền | Finance Portal | [accountant.md](accountant.md) |
| ROLE-07 | R07 | `OPERATOR` | Vận hành viên | Nhân sự nền tảng | Platform | Điều phối mở bán, hàng đợi và xử lý sự cố | Operations Center | [operator.md](operator.md) |
| ROLE-08 | R08 | `ANALYST` | Chuyên viên phân tích | Tổ chức hoặc nền tảng | Organization / Platform | Phân tích dữ liệu, dự báo, mô phỏng | Operations Center | [analyst.md](analyst.md) |
| ROLE-09 | R09 | `ADMIN` | Quản trị viên | Nhân sự nền tảng | Platform (giới hạn) | Quản lý và kiểm duyệt hoạt động nền tảng | Admin Portal | [admin.md](admin.md) |
| ROLE-10 | R10 | `SUPER_ADMIN` | Quản trị cấp cao | Nhân sự nền tảng | Platform | Quản lý cấu hình và quyền toàn hệ thống | Admin Portal | [super-admin.md](super-admin.md) |

Ngoài 10 role nghiệp vụ, **đội ngũ kỹ thuật/hạ tầng** (MOD-14: `developer`, `infra-admin`, `on-call`, `ci-bot`) có quyền vận hành hạ tầng (CI/CD, server, database) **bên ngoài** ứng dụng — không phải role trong RBAC của ứng dụng. Xem [access-control.md](access-control.md).

### 1.1. Portal theo role (đặc tả §VIII)

Một frontend, sáu portal với routing riêng ([spec-v2-mapping §7](../04-requirements/spec-v2-mapping.md#7-sáu-portal-mục-viii)). Portal chỉ là cách tổ chức giao diện — **quyền luôn kiểm tra ở backend** theo permission + scope; một người dùng nhiều role thấy nhiều portal.

| Portal | Route prefix | Role | Ghi chú |
|---|---|---|---|
| Customer Portal | `/` (`/events`, `/checkout`, `/me/...`, `/resale/...`) | GUEST, CUSTOMER | Mọi tài khoản đã đăng nhập dùng `/me/...` (hồ sơ, vé, thông báo) qua `CUSTOMER` gán ngầm |
| Organizer Portal | `/organizer/...` (Seat Map Studio `/organizer/studio/...`, Digital Twin `/organizer/twin/...`) | ORGANIZER, VENUE_MANAGER | Bộ chọn tổ chức chỉ lọc danh sách ([organization-access §6](organization-access.md#6-người-dùng-thuộc-nhiều-tổ-chức)) |
| Staff Portal | `/staff/...` | STAFF | Chỉ suất/cổng được phân công |
| Finance Portal | `/finance/...` (gồm `/finance/simulation`, `/finance/timeline`) | ACCOUNTANT | |
| Operations Center | `/ops/...` (`/ops/analytics`, `/ops/simulation`, `/ops/lab`, `/ops/incidents`, `/ops/optimization`, `/ops/timeline`, `/ops/system/...`, `/ops/fairness`) | OPERATOR, ANALYST | Analyst chỉ thấy khu phân tích/mô phỏng theo permission |
| Admin Portal | `/admin/...` (gồm `/admin/audit`, `/admin/simulation`, `/admin/fairness`) | ADMIN, SUPER_ADMIN | |

Prefix cũ `/studio`, `/analytics`, `/simulation`, `/lab`, `/ops/time-machine`, `/admin/audit-trail`, `/ops/system-health`, `/ops/jobs` đã bỏ.

## 2. Mô hình phân quyền

Đặc tả §III.2: *RBAC kết hợp phạm vi tài nguyên* — một người dùng có nhiều role, thuộc nhiều tổ chức; Organizer chỉ quản lý sự kiện thuộc phạm vi được giao, Venue Manager chỉ địa điểm được phân công, Staff chỉ sự kiện/suất/cổng được cấp quyền.

### 2.1. Scoped RBAC

`role_assignments(user_id, role_code, scope_type, scope_id, resource_type, resource_ids, granted_by, granted_at, expires_at, status, revoked_by, revoked_at, revoke_reason)` — [ACC data-model](../06-modules/01-account-identity/data-model.md).

| `scope_type` | `scope_id` | Dùng cho |
|---|---|---|
| `PLATFORM` | null | OPERATOR, ADMIN, SUPER_ADMIN, ACCOUNTANT/ANALYST cấp nền tảng |
| `ORGANIZATION` | organization_id | ORGANIZER, VENUE_MANAGER, ACCOUNTANT/ANALYST cấp tổ chức |
| `VENUE` | venue_id | VENUE_MANAGER giới hạn một địa điểm |
| `EVENT` / `PERFORMANCE` | event_id / performance_id | STAFF được phân công |

**Ràng buộc tài nguyên** (đặc tả v2 "phân quyền theo tài nguyên", BR-ACC-048): `resource_type` + `resource_ids[]` (tối đa 50 id) **thu hẹp** quyền bên trong scope, không bao giờ mở rộng ra ngoài scope.

| `resource_type` | Role @ scope | Ý nghĩa | Module xác nhận tài nguyên |
|---|---|---|---|
| `GATE` | STAFF @ EVENT/PERFORMANCE | Chỉ check-in tại các cổng liệt kê; cổng khác → 403 `ACC_FORBIDDEN` | MOD-09 TKT (`ScopeResolver`) |
| `SEAT_MAP` | VENUE_MANAGER @ VENUE | Chỉ sửa các sơ đồ liệt kê của venue | MOD-03 MAP |

- Một người dùng có thể giữ nhiều role (ví dụ Organizer vẫn là Customer khi tự mua vé) và thuộc nhiều tổ chức.
- `CUSTOMER` được gán ngầm cho mọi tài khoản đã xác thực email; `GUEST` là trạng thái chưa xác thực, không lưu assignment.
- Đổi scope hoặc ràng buộc tài nguyên = thu hồi + tạo mới (không UPDATE), lịch sử quyền bất biến (BR-ACC-050).
- Thành viên tổ chức `SUSPENDED` mất mọi quyền scope tổ chức trong thời gian tạm ngưng (BR-ACC-047).

### 2.2. Quy ước giá trị trong ma trận quyền

| Giá trị | Ý nghĩa |
|---|---|
| **Allow** | Được phép trên toàn phạm vi role |
| **Deny** | Không được phép |
| **Own** | Chỉ dữ liệu do chính người dùng sở hữu |
| **Assigned** | Chỉ tài nguyên được phân công (event/performance, thu hẹp thêm theo `GATE`) |
| **Organization** | Chỉ dữ liệu thuộc tổ chức của role assignment |
| **Venue** | Chỉ venue của assignment scope `VENUE` (hiện dùng ở PERM-EVT-033 — MT-13) |
| **Conditional** | Được phép khi thỏa điều kiện (ghi rõ điều kiện) |
| **Approval Required** | Được khởi tạo, nhưng chỉ có hiệu lực sau khi role khác phê duyệt qua engine MOD-01 (§7). Gán cho role **khởi tạo**; role **phê duyệt** mang giá trị `Conditional` (điều kiện: người duyệt ≠ người khởi tạo) |
| **Deny¹** | Role nghiệp vụ tự nó không cấp quyền; người dùng vẫn thao tác như khách hàng qua `CUSTOMER` gán ngầm (dùng cho hành động mua/sở hữu ở role 03–10) |

Giá trị ghép (`Organization + Approval Required`, `Organization / Allow²`…), nhãn điều kiện có tiền tố module (`TWN-Cn`, `LAB-Cn`) và permission `Deprecated (ADR-014)`: xem [permission-matrix §1](permission-matrix.md#1-cách-đọc).

### 2.3. Quy ước permission code

```
<resource>.<action>[.<scope>]
```

- `resource`: danh từ số ít, `snake_case` (`booking`, `seat`, `refund`, `seat_map`, `recovery_plan`, `approval`, `support_case`).
- `action`: `create`, `read`, `update`, `delete`, `list`, hoặc động từ nghiệp vụ (`hold`, `release`, `approve`, `decide`, `execute`, `publish`, `checkin`…).
- `scope` (tùy chọn): `own`, `assigned`, `organization`, `venue`, `platform`, `public`. Không có scope = áp dụng theo scope của role assignment.
- Mỗi permission có ID `PERM-<CODE>-NNN` định nghĩa tại `roles-permissions.md` của **module sở hữu resource** (một resource — một module, MT-06).

Ví dụ: `booking.create`, `booking.read.own`, `seat.hold`, `seat.maintenance`, `refund.request.own`, `refund.approve`, `approval.decide`, `support_case.handle`.

### 2.4. Thứ tự kiểm tra truy cập

1. **Authentication** — token hợp lệ, tài khoản không bị khóa, thành viên không `SUSPENDED`.
2. **Permission** — role assignment còn hiệu lực có permission code yêu cầu.
3. **Scope** — tài nguyên nằm trong scope (own/organization/venue/assigned).
4. **Resource constraint** — nếu assignment có `resource_type`, tài nguyên phải thuộc `resource_ids` (BR-ACC-048).
5. **Business rule / state guard** — trạng thái tài nguyên cho phép hành động; hành động cần duyệt chỉ có hiệu lực khi approval request `APPROVED` (§7).
6. **Invariant** — kiểm tra tại domain/DB, không role nào vượt qua.
7. **Audit** — ghi audit log với hành động nhạy cảm (đặc tả §III.2: *các thao tác nhạy cảm phải được ghi nhật ký*).

Chi tiết thực thi: [access-control.md](access-control.md).

## 3. Nguyên tắc Least Privilege

- Role nền tảng (Operator, Admin) **không mặc định** đọc dữ liệu cá nhân chi tiết (PII) của khách; chỉ xem dạng che (masked) trừ khi có lý do ghi nhận (support case, incident).
- Staff chỉ xác minh vé tại performance/gate được phân công, chỉ thấy tên che một phần và trạng thái vé; xử lý support case của sự kiện được giao (PERM-TKT-028/029).
- **Analyst** (đặc tả §III.2: *sử dụng dữ liệu phù hợp với quyền truy cập, ưu tiên dữ liệu đã ẩn danh*) chỉ truy cập dữ liệu **đã ẩn danh, bút danh hoặc tổng hợp**: `target_id` loại USER luôn là bút danh (MOD-11), log gợi ý bút danh (PERM-REC-014), heatmap có k-anonymity (PERM-MAP-010), dataset huấn luyện ẩn danh; không xem PII, không thay đổi dữ liệu vận hành. **Dữ liệu vận hành** = mọi bản ghi trong schema production mà giao dịch thật đọc hoặc dựa vào để quyết định: ghế, hold, đơn, thanh toán, vé, giá, chính sách đang hiệu lực, snapshot/đề xuất phục vụ vận hành (ví dụ `fragmentation_snapshots`). Analyst chỉ được ghi **artefact của chính mình**: scenario/run/quyết định mô phỏng trong schema `sim` (MOD-19, PERM-TWN-012), kịch bản/run/baseline trong schema `lab` (MOD-13), dry-run so sánh (MOD-15, schema `lab`), mô phỏng policy (MOD-16), mô phỏng giá và tác động khuyến mãi (PERM-PRC-029, PERM-AIM-019), dataset/feature/huấn luyện/đánh giá mô hình (MOD-11, chưa phải `PRODUCTION`), what-if trên bản sao (MOD-20), preset trọng số ở trạng thái `DRAFT` (MOD-18 — chỉ có hiệu lực khi Organizer/Super Admin kích hoạt). Promote mô hình, kích hoạt preset hay đưa cấu hình mô phỏng vào sự kiện thật luôn cần role khác duyệt (§7); Analyst không được yêu cầu áp dụng cấu hình mô phỏng (PERM-TWN-014 Deny).
- **Accountant** không được tự ý chỉnh sửa lịch sử giao dịch (đặc tả §III.2): sửa sai chỉ bằng bút toán bù trừ (INV-003, PERM-PAY-028 `ledger.manage` chỉ tạo bút toán điều chỉnh) hoặc giao dịch bù trừ MOD-20 có duyệt (SOD-06).
- Quyền có thời hạn: assignment của Staff tự hết hạn sau khi suất diễn kết thúc + 24 giờ (BR-ACC-026).

## 4. Separation of Duties (SoD)

| ID | Quy tắc | Lý do |
|---|---|---|
| SOD-01 | Người tạo yêu cầu hoàn tiền thủ công (và người lập thanh quyết toán) không được tự phê duyệt yêu cầu đó | Chống gian lận tài chính |
| SOD-02 | Operator **tạo** phương án phục hồi; Organizer của sự kiện **phê duyệt** nghiệp vụ; Accountant phê duyệt phần tài chính khi chi phí bồi hoàn (kể cả nâng hạng miễn phí) vượt ngưỡng; Operator chỉ **thực thi** phương án đã duyệt | Tách người đề xuất – người duyệt – người thực thi |
| SOD-03 | Admin không được duyệt sự kiện (hoặc yêu cầu hủy) của tổ chức mà chính Admin là thành viên | Xung đột lợi ích |
| SOD-04 | Gán/thu hồi role `SUPER_ADMIN` hoặc `ADMIN` cần một Super Admin khác phê duyệt (two-person rule) | Chống leo thang đặc quyền |
| SOD-05 | Staff không có quyền sửa đơn, hoàn tiền, đổi ghế | Giới hạn quyền tại hiện trường |
| SOD-06 | Người thực hiện giao dịch bù trừ (MOD-20) không được tự duyệt giao dịch bù trừ đó | Kiểm soát chỉnh sửa tài chính |
| SOD-07 | Chính sách phân phối (MOD-16) không được thay đổi khi đợt mở bán đang diễn ra, trừ Operator tạm dừng khẩn cấp có audit | Công bằng với người mua |
| SOD-08 | **Mọi** loại phê duyệt trong registry (§7): người yêu cầu ≠ người duyệt; một người không quyết định hai bước của cùng request; kiểm tra theo `user_id`, kể cả khi người đó giữ nhiều role (BR-ACC-053) | Đặc tả §V.4 Approval Workflow |
| SOD-09 | Nghiệp vụ rủi ro cao duyệt **hai cấp** (đặc tả §III.2): loại `high_risk` (`REFUND_BATCH`, `SETTLEMENT`, `SEAT_MAP_CHANGE`) không thể cấu hình xuống 1 cấp; `RECOVERY_PLAN` thêm cấp Accountant khi chi phí ≥ ngưỡng; `PRICING_POLICY` thêm cấp Admin khi trần điều chỉnh > 2000 bp (BR-ACC-054) | Kiểm soát kép thao tác ảnh hưởng nhiều khách/tiền |

## 5. Admin và Super Admin **không** được

- Bán trùng ghế, tạo vé không có đơn hàng, sửa/xóa posting sổ cái, sửa/xóa audit log hoặc domain event.
- Đọc mật khẩu, secret, token của người dùng (chỉ có thể buộc đặt lại).
- Thay đổi kết quả lottery/hàng đợi đã công bố.
- Tự gán quyền cho chính mình (mọi tự nâng quyền bị chặn); tự duyệt approval request do mình tạo (SOD-08).

Truy cập khẩn cấp (**break-glass**) của Super Admin: phải nhập lý do, có thời hạn tối đa 60 phút (đề xuất), gửi cảnh báo tới các Super Admin khác và audit toàn bộ. Break-glass **không** mở hành động ở danh sách trên và không thay thế bước duyệt của engine phê duyệt.

## 6. Quan hệ giữa các role

```mermaid
flowchart LR
    SA["ROLE-10 Super Admin"] -->|"gán role nền tảng, cấu hình approval policy"| AD["ROLE-09 Admin"]
    SA -->|gán| OP["ROLE-07 Operator"]
    AD -->|"duyệt tổ chức, sự kiện, bước 2 quyết toán"| ORG["ROLE-03 Organizer"]
    ORG -->|"mời thành viên"| VM["ROLE-04 Venue Manager"]
    ORG -->|"phân công suất, cổng"| ST["ROLE-05 Staff"]
    ORG -->|mời| AC["ROLE-06 Accountant"]
    ORG -->|mời| AN["ROLE-08 Analyst"]
    OP -->|"đề xuất phương án phục hồi"| ORG
    ORG -->|"phê duyệt"| OP
    AC -->|"duyệt hoàn tiền, chi phí bồi hoàn, quyết toán"| OP
    ST -->|"ngoại lệ check-in, chuyển cấp hỗ trợ"| OP
    AN -->|"đề xuất preset, cấu hình mô phỏng"| ORG
    CU["ROLE-02 Customer"] -->|"yêu cầu hoàn vé, hỗ trợ"| AC
    GU["ROLE-01 Guest"] -->|"đăng ký"| CU
    ENG[("Engine phê duyệt MOD-01")] -.->|"giao request theo policy"| AD
    ENG -.-> AC
    ENG -.-> ORG
```

## 7. Engine phê duyệt và registry đối tượng

Đặc tả §V.4 (Approval Workflow) giao cho **MOD-01 ACC** một engine phê duyệt chung (`approval_policies`, `approval_requests`, `approval_steps` — [spec-v2-mapping §4](../04-requirements/spec-v2-mapping.md#4-chức-năng-dùng-chung-mục-v-của-đặc-tả)). Module nghiệp vụ tạo request với `subject_type`/`subject_id`/`subject_version`, giữ trạng thái `PENDING_APPROVAL` của đối tượng mình và phản ứng với `identity.approval.approved` / `identity.approval.rejected`. Bảng phê duyệt riêng của module (`plan_approvals` của RCV, quyết định trong `event_reviews` của EVT, duyệt lô hoàn tiền của PAY, duyệt run LAB, duyệt bù trừ TTM) chỉ còn tham chiếu `approval_request_id` (quyết định D10).

Quyền liên quan (MOD-01): PERM-ACC-051 `approval.read`, PERM-ACC-052 `approval.decide`, PERM-ACC-053 `approval.request`, PERM-ACC-054 `approval.cancel.own`, PERM-ACC-055 `approval_policy.read`, PERM-ACC-056 `approval_policy.configure`. Permission `*.approve` / `*.decide` của module là **điều kiện đủ tư cách** để engine giao bước duyệt cho một người; quyết định ghi ở `approval_steps`. Lý do từ chối bắt buộc, lịch sử phê duyệt bất biến (BR-ACC-055).

**Registry D9** (BR-ACC-052 — module phải dùng đúng tên; tên cũ `PRIVILEGED_ROLE_CHANGE`, `SEAT_MAP_CHANGE_AFTER_SALE`, `PRICE_POLICY_CHANGE`, `FREE_UPGRADE`, `BULK_REFUND`, `PAY_REFUND`, `PAY_REFUND_BATCH`, `PAY_SETTLEMENT`, `ttm_compensation`, `ML_MODEL_PROMOTION` là Deprecated):

| `subject_type` | Module | Người yêu cầu (PERM) | Người duyệt mặc định (BR-ACC-054, đề xuất) | Permission đủ tư cách duyệt | `high_risk` |
|---|---|---|---|---|---|
| `ORGANIZATION_VERIFICATION` | MOD-01 | Customer đăng ký tổ chức (PERM-ACC-013) | 1 cấp: Admin/Super Admin | PERM-ACC-016 | Không |
| `ROLE_ASSIGNMENT` | MOD-01 | Super Admin (PERM-ACC-023) | 1 cấp: Super Admin khác, step-up (SOD-04) | PERM-ACC-024 | Không |
| `ROLE_PERMISSION_CHANGE` | MOD-01 | Super Admin (PERM-ACC-032) | 1 cấp: Super Admin khác, step-up | PERM-ACC-052 | Không |
| `EVENT_REVIEW` | MOD-02 | Organizer (PERM-EVT-005) | 1 cấp: Admin không thuộc tổ chức (SOD-03) | PERM-EVT-006 | Không |
| `EVENT_CANCELLATION` | MOD-02 | Organizer/Admin/Super Admin (PERM-EVT-009) | 1 cấp: Admin/Super Admin không thuộc tổ chức | PERM-EVT-010 | Không |
| `PROMOTION_BUDGET` | MOD-02 | Organizer gửi kích hoạt khuyến mãi ngân sách lớn (PERM-EVT-035, BR-EVT-059) | 1 cấp: Accountant của tổ chức (Conditional) | PERM-EVT-036 | Không |
| `SEAT_MAP_CHANGE` | MOD-03 | Organizer, Venue Manager, Operator (PERM-MAP-015) | 2 cấp: Organizer của sự kiện → Operator đánh giá tác động phục hồi | PERM-ACC-052 (MOD-03 không có PERM duyệt riêng) | **Có** |
| `INVITATION_ISSUANCE` | MOD-04 | Organizer phát hành vé mời vượt ngưỡng (PERM-BKG-019) | Theo module sở hữu | PERM-ACC-052 | Không |
| `PRICE_TABLE` | MOD-07 | Organizer (PERM-PRC-004) | 1 cấp: Organizer khác người tạo | PERM-PRC-005 (chỉ ACCOUNTANT — MT-19) | Không |
| `PRICING_POLICY` | MOD-07 | Organizer (PERM-PRC-022) | 1 cấp Organizer khác; + cấp 2 Admin khi trần > 2000 bp | PERM-PRC-023 (ACCOUNTANT, ADMIN — MT-19) | Không |
| `REFUND` | MOD-08 | Organizer, Accountant, Operator, Admin (PERM-PAY-009) | Theo module: Accountant theo hạn mức (SOD-01) | PERM-PAY-010 | Không |
| `REFUND_BATCH` | MOD-08 | Operator/Accountant (PERM-PAY-013), RCV (PERM-RCV-030) | 2 cấp: Organizer → Accountant | PERM-PAY-014 (chỉ ACCOUNTANT — MT-19) | **Có** |
| `SETTLEMENT` | MOD-08 | Accountant (PERM-PAY-030) | 2 cấp: Accountant → Admin | PERM-PAY-032 (chỉ ACCOUNTANT — MT-19) | **Có** |
| `CHECKIN_EXCEPTION` | MOD-09 | Staff (PERM-TKT-023) | Theo module: Organizer hoặc Operator | PERM-TKT-024 | Không |
| `RESALE_DISPUTE_REFUND` | MOD-10 | Admin quyết định tranh chấp (PERM-RSL-016) | Theo module: Accountant ≠ người quyết định | PERM-RSL-017 | Không |
| `ML_MODEL_VERSION` | MOD-11 | Analyst đề xuất promotion (PERM-AIM-006) | Theo module: Admin (Super Admin qua break-glass) | PERM-AIM-007 | Không |
| `RECOVERY_PLAN` | MOD-12 | Operator (PERM-RCV-008) | 1 cấp Organizer; 2 cấp (+ Accountant) khi chi phí bồi hoàn/nâng hạng ≥ ngưỡng (SOD-02) | PERM-RCV-010, PERM-RCV-011 | Theo ngưỡng |
| `LAB_RUN` | MOD-13 | Operator/Super Admin chạy run phá hủy (PERM-LAB-007) | Theo module: Super Admin khác (LAB-C4) | PERM-LAB-008 | Không |
| `RECOMMENDATION_PRESET` | MOD-18 | Analyst (PERM-REC-008/009) | Theo module: Organizer (tổ chức) hoặc Super Admin (nền tảng) | PERM-REC-009 | Không |
| `TWIN_CONFIG_PROMOTION` | MOD-19 | Organizer, Operator (PERM-TWN-014) | Theo module: người khác người tạo, quyền duyệt định nghĩa ở MOD-01 | PERM-ACC-052 | Không |
| `TTM_COMPENSATION` | MOD-20 | Operator, Accountant (PERM-TTM-012) | Theo module: Accountant khác / Admin / Super Admin (SOD-06) | PERM-TTM-013 | Không |

“Theo module” dùng số cấp và người duyệt trong đặc tả module. **MT-19 · NEEDS_DECISION** — bốn hàng gắn MT-19 giữ lại phương án đề xuất để PO so sánh, chưa đủ điều kiện tạo policy ACTIVE. Quy tắc tạm thời: khi chưa có policy ACTIVE thì áp dụng BR-ACC-052 (`ACC_APPROVAL_POLICY_NOT_FOUND`, không gửi duyệt được). Không cấp thêm quyền từ bảng này.

| Loại | Bước chưa khớp | Cần PO xác nhận trước khi áp dụng |
|---|---|---|
| PRICE_TABLE | OR cấp 1 thiếu PRC-005 | Chọn AC độc lập trong scope như ma trận, hoặc sửa quyền sau phê chuẩn |
| PRICING_POLICY | OR cấp 1 thiếu PRC-023 | Chốt người cấp 1. AD chỉ xét cấp 2 khi vượt 2.000 bp |
| REFUND_BATCH | OR cấp 1 thiếu PAY-014 | Chốt vai trò cấp 1 và cách giữ hai người duyệt độc lập |
| SETTLEMENT | AD cấp 2 thiếu PAY-032 | Chốt vai trò cấp 2 và cách giữ hai người duyệt độc lập |

Kiểm từng bước bằng tài khoản chỉ có vai trò dự kiến, có ACC-052, có permission của bước trong scope và khác người yêu cầu. Với hai cấp, người thứ hai phải khác người thứ nhất. Tài khoản đa vai trò không thay thế kiểm thử này. Không có người hợp lệ thì không tự chuyển sang AD/SA hoặc giảm số cấp. Xem [quy tắc](../06-modules/01-account-identity/business-rules.md) và [tiêu chí kiểm thử](../06-modules/01-account-identity/test-cases.md).

Vòng đời request, hạn, hủy, lịch sử: [ACC state-machine](../06-modules/01-account-identity/state-machine.md) và BR-ACC-055/056. Luồng tổng quát: các workflow WF-GEN có bước duyệt (ví dụ [WF21 đổi sơ đồ sau mở bán](../07-workflows/wf21-seat-map-change-after-sale.md), [WF24 hoàn tiền hàng loạt](../07-workflows/wf24-bulk-refund.md), [WF25 đối soát và quyết toán](../07-workflows/wf25-reconciliation-settlement.md)).

## 8. Tài liệu liên quan

- [permission-matrix.md](permission-matrix.md) — ma trận quyền tổng hợp
- [access-control.md](access-control.md) — cơ chế thực thi
- [data-ownership.md](data-ownership.md) — sở hữu dữ liệu
- [organization-access.md](organization-access.md) — truy cập theo tổ chức
- [Module-Role Matrix](../06-modules/module-role-matrix.md)

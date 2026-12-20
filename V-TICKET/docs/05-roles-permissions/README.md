# 05 — Roles & Permissions

> Mục lục thư mục **Vai trò & Phân quyền** của V-TICKET 2.0: 10 role (alias đặc tả `R01`–`R10`), 6 portal, ma trận 473 permission (465 còn hiệu lực) của 20 module, engine phê duyệt chung,
> cơ chế thực thi, quyền sở hữu dữ liệu và mô hình truy cập đa tổ chức.
> Trạng thái: **Đề xuất (Planned)** — chưa có bảng `roles`/`permissions` nào được seed, chưa có guard nào chạy.
> Mọi số liệu dưới đây được **đếm bằng script** từ `06-modules/*/roles-permissions.md` ngày 20/12/2026, không ước lượng.

## 1. Danh sách tài liệu

| File | Nội dung | Đọc khi |
|---|---|---|
| [role-overview.md](role-overview.md) | **Nguồn gốc**: 10 role + alias R01–R10 + portal, scoped RBAC + ràng buộc tài nguyên `GATE`/`SEAT_MAP`, quy ước giá trị ma trận, permission code, Least Privilege, SOD-01..09, giới hạn Admin/Super Admin, break-glass, engine phê duyệt và registry 20 loại đối tượng | Luôn đọc đầu tiên |
| [permission-matrix.md](permission-matrix.md) | Ma trận tổng hợp 473 `PERM-<CODE>-NNN` × 10 role (8 Deprecated), thống kê theo module/nhóm/phase/role, **bảng xử lý mâu thuẫn** (MT-01..19), Super Admin không phải superset của Admin | Cần biết "role X có được làm Y không" |
| [access-control.md](access-control.md) | Cơ chế thực thi: guard, tập quyền hiệu lực, scope resolution, kiểm tra cấp đối tượng, cache quyền, deny-by-default, phê duyệt qua engine MOD-01 + SoD, audit | Thiết kế/triển khai guard, viết test phân quyền |
| [data-ownership.md](data-ownership.md) | Mỗi bảng trong domain model (gồm 82 bảng mới của đặc tả v2) → module sở hữu, role chủ dữ liệu, ai đọc/ghi (theo PERM), mức PII, con trỏ lưu giữ | Thiết kế bảng, API đọc chéo module, xử lý yêu cầu xóa dữ liệu |
| [organization-access.md](organization-access.md) | Mô hình đa tổ chức: chủ sở hữu, membership (gồm tạm ngưng), lời mời, scope ORGANIZATION/VENUE/EVENT/PERFORMANCE + ràng buộc tài nguyên, cô lập chéo tổ chức | Làm portal Organizer, phân công Staff, kiểm thử IDOR |
| [guest.md](guest.md) · [customer.md](customer.md) · [organizer.md](organizer.md) · [venue-manager.md](venue-manager.md) · [staff.md](staff.md) | Hồ sơ role phía khách hàng và tổ chức | Thiết kế màn hình/hành trình cho role |
| [accountant.md](accountant.md) · [operator.md](operator.md) · [analyst.md](analyst.md) · [admin.md](admin.md) · [super-admin.md](super-admin.md) | Hồ sơ role tài chính, vận hành, phân tích, quản trị | Như trên |

Mỗi file role có các mục: Role ID + alias đặc tả + portal chính, tên tiếng Việt, mục đích (kèm quyền hạn theo đặc tả §III.1), trách nhiệm, phạm vi dữ liệu, module (kèm phase), chức năng (FEAT), màn hình theo portal (SCR), permissions (PERM), hành động bị cấm, điều kiện phê duyệt (qua engine), quan hệ với role khác, user journey, use case (UC), tình huống ngoại lệ, yêu cầu audit log, Least Privilege/SoD, thống kê. Các danh sách FEAT/SCR/UC/PERM được **sinh bằng script** từ file module.

## 2. Thứ tự đọc đề xuất

```mermaid
flowchart LR
    A["role-overview.md (nguồn gốc)"] --> B["permission-matrix.md"]
    B --> C["access-control.md"]
    C --> D["organization-access.md"]
    C --> E["data-ownership.md"]
    B --> F["Hồ sơ 10 role"]
    F --> G["06-modules/*/roles-permissions.md (chi tiết điều kiện)"]
```

## 3. Cách đọc ma trận quyền

1. Tìm permission theo **module** (mục 3 của [permission-matrix.md](permission-matrix.md)) hoặc theo **role** (mục 9 của từng file role).
2. Giá trị ô: `Allow`, `Deny`, `Own`, `Assigned`, `Organization`, `Venue`, `Conditional`, `Approval Required` (và dạng ghép như `Organization + Approval Required`) — định nghĩa tại [role-overview §2.2](role-overview.md#22-quy-ước-giá-trị-trong-ma-trận-quyền).
3. `Deny¹` là quy ước chung (role không tự cấp quyền, người dùng thao tác qua CUSTOMER ngầm định). Nhãn điều kiện mang tiền tố module (`TWN-C1`..`TWN-C6`, `LAB-C1`..`LAB-C5`); PERM `Deprecated (ADR-014)` giữ dòng để truy vết, không seed; các chú thích chỉ số trên khác (`Organization / Allow²`…) là cục bộ — tra **chú thích tại file module** (đã xử lý MT-10).
4. Ô không-Deny **chưa đủ** để thực hiện hành động: còn phải qua scope, state guard, invariant ([role-overview §2.4](role-overview.md#24-thứ-tự-kiểm-tra-truy-cập), [access-control.md](access-control.md)).
5. Một người dùng có thể giữ nhiều role; quyền hiệu lực là **hợp** các assignment còn hiệu lực, mỗi quyền gắn với scope của assignment cấp nó — không cộng dồn scope giữa các assignment ([access-control §3](access-control.md#3-tính-tập-quyền-hiệu-lực)).

## 4. Số liệu tổng hợp

Tổng: **473 permission** trong 20 module — 465 còn hiệu lực, 8 Deprecated (PERM-PRC-011..015, 017..019 chuyển sang MOD-02); 330 có từ bản tổng hợp đầu, 143 bổ sung theo đặc tả v2 (chi tiết: [permission-matrix §2.1](permission-matrix.md#21-theo-module)).

| Role | Alias | Tên | Portal chính | Không-Deny | Trong đó quyền đặc thù¹ | Không-Deny còn hiệu lực | Allow | Own | Organization² | Assigned | Conditional | Approval Required |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| ROLE-01 `GUEST` | R01 | Khách vãng lai | Customer Portal | 24 | 9 | 24 | 16 | 3 | 0 | 0 | 5 | 0 |
| ROLE-02 `CUSTOMER` | R02 | Khách hàng | Customer Portal | 102 | 68 | 101 | 12 | 89 | 0 | 0 | 1 | 0 |
| ROLE-03 `ORGANIZER` | R03 | Ban tổ chức | Organizer Portal | 231 | 197 | 225 | 12 | 25 | 158 | 0 | 32 | 4 |
| ROLE-04 `VENUE_MANAGER` | R04 | Quản lý địa điểm | Organizer Portal | 92 | 58 | 92 | 10 | 26 | 32 | 0 | 24 | 0 |
| ROLE-05 `STAFF` | R05 | Nhân viên soát vé | Staff Portal | 53 | 19 | 53 | 10 | 25 | 0 | 15 | 3 | 0 |
| ROLE-06 `ACCOUNTANT` | R06 | Kế toán | Finance Portal | 136 | 102 | 133 | 14 | 24 | 40 | 0 | 57 | 1 |
| ROLE-07 `OPERATOR` | R07 | Vận hành viên | Operations Center | 248 | 214 | 246 | 158 | 24 | 0 | 0 | 63 | 3 |
| ROLE-08 `ANALYST` | R08 | Chuyên viên phân tích | Operations Center | 133 | 99 | 131 | 12 | 25 | 52 | 0 | 43 | 1 |
| ROLE-09 `ADMIN` | R09 | Quản trị viên | Admin Portal | 178 | 144 | 175 | 108 | 22 | 0 | 0 | 46 | 2 |
| ROLE-10 `SUPER_ADMIN` | R10 | Quản trị cấp cao | Admin Portal | 211 | 177 | 209 | 140 | 22 | 0 | 0 | 46 | 3 |

¹ Loại trừ permission không-Deny cho mọi role đã xác thực (ví dụ PERM-EVT-001, PERM-ACC-006). Các cột giá trị gồm cả PERM Deprecated, chuẩn hóa theo quy tắc ở [permission-matrix §1](permission-matrix.md#1-cách-đọc). ² Gồm giá trị `Venue` (MT-13).

Nhận xét Least Privilege:

- OPERATOR có nhiều ô `Allow` nhất (158) vì là role vận hành nền tảng; quyền duyệt chỉ ở mức vận hành (ngoại lệ check-in PERM-TKT-024, bước đánh giá tác động đổi sơ đồ qua PERM-ACC-052) — không duyệt tài chính và không duyệt phương án phục hồi do chính mình lập (SOD-02).
- SUPER_ADMIN có 211 ô không-Deny nhưng **không phải tập cha** của ADMIN — 21 quyền (hỗ trợ khách hàng, cảnh báo, báo cáo vận hành, duyệt bước 2) chỉ ADMIN có, là SoD có chủ đích ([permission-matrix §5](permission-matrix.md#5-super-admin-không-phải-superset-của-admin)).
- STAFF hẹp nhất trong các role nội bộ: 19 quyền đặc thù, toàn bộ ở scope `Assigned` (có thể thu hẹp theo cổng `GATE`) hoặc đọc.
- ANALYST chỉ nhận dữ liệu ẩn danh/tổng hợp; không có quyền thay đổi trạng thái giao dịch thật.

## 5. Role theo phase phát hành (DM-OPEN-03)

Đặc tả v2 thay MVP/P1/P2 bằng 5 phase ([spec-v2-mapping §2](../04-requirements/spec-v2-mapping.md#2-ưu-tiên-5-phase-thay-cho-mvpp1p2)). Mindmap gốc xếp **Venue Manager, Staff, Accountant, Analyst, Super Admin** vào nhóm "Mở rộng"; các luồng của Phase 1–2 lại cần một số role đó ([domain-model, DM-OPEN-03](../08-system-design/domain-model.md#mâu-thuẫn-còn-mở)):

| Role | Module cần role sớm nhất | Nhu cầu | Đề xuất (chưa chốt) |
|---|---|---|---|
| VENUE_MANAGER | MOD-03 MAP, MOD-02 EVT (Phase 1) | Thiết kế sơ đồ, lịch địa điểm (đặc tả v2 giao cho R04) | Có từ Phase 1; tổ chức chưa có Venue Manager thì Organizer kiêm |
| SUPER_ADMIN | MOD-01 ACC (Phase 1) | SOD-04 two-person rule, BR-ACC-025 tối thiểu 2 Super Admin | Tạo 2 Super Admin bằng seed ở Phase 1 |
| STAFF | MOD-09 TKT (Phase 2) | Check-in giới hạn theo suất/cổng, ngoại lệ check-in | Có từ Phase 2 |
| ACCOUNTANT | MOD-08 PAY (Phase 2) | SOD-01 (người tạo hoàn tiền ≠ người duyệt), quyết toán | Có từ Phase 2 |
| ANALYST | MOD-15/17/18 (Phase 3), MOD-11/19 (Phase 5) | Phân tích phân bổ, phân mảnh, dự báo, mô phỏng | Có từ Phase 3; trước đó Organizer/Operator đọc báo cáo |

## 6. Quyết định còn mở

| ID | Chủ đề | Phương án | Liên quan |
|---|---|---|---|
| ROLE-OPEN-01 | Assignment `PLATFORM` của ACCOUNTANT/ANALYST gặp ô `Organization` | (a) Deny trừ khi module ghi rõ — **đề xuất tạm**; (b) coi PLATFORM bao mọi tổ chức | MT-07, [access-control §4.3](access-control.md#43-assignment-platform-gặp-giá-trị-organization) |
| ROLE-OPEN-02 | Role "Mở rộng" cần cho Phase 1–2 | Xem mục 5 | DM-OPEN-03 |
| ROLE-OPEN-03 | Quyền đọc audit log theo tổ chức | Thêm permission MOD-20 / sửa audit-logging §5 | MT-04 |
| ROLE-OPEN-04 | Nơi lưu cache tập quyền | In-process LRU 60 giây (đề xuất MOD-01) / Redis | ADR-008, PoC-01 |
| ROLE-OPEN-05 | Biểu diễn CUSTOMER ngầm định trong ma trận | Chuẩn hóa `Deny¹` | MT-02 |
| ROLE-OPEN-06 | Ngữ cảnh tổ chức khi một người thuộc nhiều tổ chức | Bộ chọn tổ chức ở portal (chỉ lọc danh sách, không dùng để cấp quyền) | [organization-access §6](organization-access.md#6-người-dùng-thuộc-nhiều-tổ-chức) |
| ROLE-OPEN-07 | Loại phê duyệt `PROMOTION_BUDGET` chưa có trong registry BR-ACC-052 | Bổ sung vào registry MOD-01 hoặc đổi tên ở MOD-02 | MT-12 |
| ROLE-OPEN-08 | Người duyệt mặc định (BR-ACC-054) không có permission duyệt của module (PRICE_TABLE/PRICING_POLICY, REFUND_BATCH, SETTLEMENT) | Sửa policy mặc định ở MOD-01 hoặc thêm role vào PERM duyệt ở MOD-07/MOD-08 | MT-19, [role-overview §7](role-overview.md#7-engine-phê-duyệt-và-registry-đối-tượng) |

## 7. Quy tắc đồng bộ

- Đổi quyền → sửa `roles-permissions.md` của module **trước**, rồi chạy lại tổng hợp [permission-matrix.md](permission-matrix.md), cập nhật mục 9 của file role liên quan, [module-role-matrix.md](../06-modules/module-role-matrix.md) và số liệu ở [module-overview.md](../06-modules/module-overview.md) ([docs/README §9](../README.md#9-quy-tắc-đồng-bộ-tài-liệu)).
- Thêm role mới: không được — 10 role là cố định (PERM-ACC-032 chỉ thêm/bớt permission vào role có sẵn).
- Thêm loại phê duyệt mới → đăng ký `subject_type` trong registry MOD-01 (BR-ACC-052) và [role-overview §7](role-overview.md#7-engine-phê-duyệt-và-registry-đối-tượng) trước khi module dùng.
- Không đánh dấu quyền nào "đã triển khai" khi chưa có guard + test phân quyền chạy được.

## 8. Liên kết

- [Authorization Security](../15-security/authorization-security.md) · [Audit Logging](../15-security/audit-logging.md) · [Data Protection](../15-security/data-protection.md)
- [Module-Role Matrix](../06-modules/module-role-matrix.md) · [Domain Model](../08-system-design/domain-model.md)
- [docs/README.md](../README.md) — quy ước mã định danh

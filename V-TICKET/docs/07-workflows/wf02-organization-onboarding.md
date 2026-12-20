# WF-GEN-002 — Đăng ký và phê duyệt tổ chức (spec WF02)

> Nguồn yêu cầu: [đặc tả v2 §VI, §IV M01 1.4, §V.4 Approval Workflow](../04-requirements/product-specification-v2.md) (WF02) · engine phê duyệt chung thuộc MOD-01: [spec-v2-mapping.md §4](../04-requirements/spec-v2-mapping.md) · bảng và trạng thái: [domain-model.md](../08-system-design/domain-model.md) · danh mục: [README.md](README.md).
> Luồng nội bộ: [MOD-01 workflows](../06-modules/01-account-identity/workflows.md). Trạng thái `organizations` theo [state-machine MOD-01 §3](../06-modules/01-account-identity/state-machine.md).
>
> Trạng thái triển khai: **⬜ Not Started (Planned)**.

## 1. Tổng quan

| Mục | Nội dung |
|---|---|
| ID | WF-GEN-002 = spec **WF02** |
| Module | MOD-01 ACC (tổ chức, thành viên, role assignment, **engine phê duyệt chung**) · MOD-14 OPS (Notification Center) · MOD-02 EVT (tiêu thụ kết quả: mở/chặn quyền tạo địa điểm và sự kiện) |
| Phase | Phase 1 — Nền tảng quản lý |
| Actor | ROLE-02 Customer (người nộp hồ sơ; sau khi duyệt trở thành ROLE-03 Organizer scope `ORGANIZATION`); ROLE-09 Admin (thẩm định, duyệt/từ chối, đình chỉ); ROLE-10 Super Admin (duyệt thay khi mọi Admin đều xung đột lợi ích; cấp duyệt thứ hai nếu `approval_policies` cấu hình hai cấp); ROLE-03 Organizer (mời thành viên sau khi tổ chức `ACTIVE`) |
| Trigger | Customer gửi hồ sơ tại SCR-ACC-010 (`/organizer/organization/new`) |
| Input | Tên pháp lý, mã số thuế, loại tổ chức (ban tổ chức sự kiện, chủ/quản lý địa điểm hoặc cả hai), địa chỉ, người đại diện, email/điện thoại liên hệ, tài liệu chứng minh pháp lý |
| Preconditions | Người nộp có `users.status = ACTIVE` (đã xác thực email, [WF-GEN-001](wf01-account-registration.md)); không giữ role nền tảng OPERATOR/ADMIN/SUPER_ADMIN (BR-ACC-019); có `approval_policies` ACTIVE cho loại `ORGANIZATION_VERIFICATION` (mặc định một cấp: Admin/Super Admin — BR-ACC-054) |
| Output / Postconditions | `organizations.status = ACTIVE`; người nộp là `organization_members` và có `role_assignments` ORGANIZER scope tổ chức đang hiệu lực; `approval_requests` đã quyết định, lịch sử ở `approval_steps`; MOD-02 cho phép tổ chức tạo `venues`, `events` |
| Portal | Organizer Portal (SCR-ACC-010, SCR-ACC-011, SCR-ACC-012) · Admin Portal (SCR-ACC-027 hộp phê duyệt `/admin/approvals`; SCR-ACC-016 danh sách tổ chức, đình chỉ/mở lại) · Customer Portal (SCR-ACC-013 chấp nhận lời mời) |

## 2. Các bước chính

1. **Nộp hồ sơ.** Customer gửi API-ACC-022. MOD-01 kiểm tra BR-ACC-019, định dạng mã số thuế, trùng mã số thuế với tổ chức `ACTIVE`/`PENDING_VERIFICATION` khác. Một transaction: INSERT `organizations` (`PENDING_VERIFICATION`), `organization_members` (người nộp), `role_assignments` (ORGANIZER, `scope_type = ORGANIZATION`), `approval_requests` (`subject_type = ORGANIZATION_VERIFICATION`, `subject_id` = id tổ chức, người yêu cầu = người nộp, `documentRefs[]` giấy phép kinh doanh/ủy quyền — tệp lưu qua dịch vụ lưu trữ MOD-14) + `approval_steps` cấp 1 (BR-ACC-052, FEAT-ACC-028); outbox `identity.organization.created`, `identity.approval.requested`; `audit_logs`.
2. **Thông báo.** Notification Center tiêu thụ `identity.approval.requested`: thông báo in-app cho Admin (hộp phê duyệt SCR-ACC-027, WebSocket `approval.inbox_updated`) và email xác nhận "đã nhận hồ sơ" cho người nộp. Trong lúc chờ, người nộp xem trạng thái tại SCR-ACC-011 nhưng chưa tạo được địa điểm/sự kiện (BR-EVT-001).
3. **Thẩm định.** Admin mở hồ sơ. Engine phê duyệt chặn người duyệt là thành viên tổ chức (`403 ACC_CONFLICT_OF_INTEREST`, cùng nguyên tắc SOD-03) và người duyệt trùng người yêu cầu. Admin đối chiếu mã số thuế, tài liệu, thông tin liên hệ.
4. **Quyết định** qua engine chung (API-ACC-077, [WF-ACC-013](../06-modules/01-account-identity/workflows.md); API-ACC-025 cũ Deprecated (ADR-014)), UPDATE có điều kiện trên request `PENDING` để hai Admin không cùng quyết định:
   - **Duyệt:** `approval_steps` ghi quyết định, `approval_requests` → đã duyệt; `organizations PENDING_VERIFICATION → ACTIVE`; outbox `identity.approval.approved`, `identity.organization.verified`. Cùng module (MOD-01) nên đổi trạng thái tổ chức và yêu cầu phê duyệt trong **một transaction**.
   - **Từ chối:** lý do bắt buộc (10..1000 ký tự, BR-ACC-055); `approval_requests` → từ chối; `organizations → REJECTED`; outbox `identity.approval.rejected`.
5. **Kích hoạt quyền.** MOD-02 tiêu thụ `identity.organization.verified` → tổ chức được tạo `venues`, `events`. Notification Center gửi email "tổ chức đã được duyệt" kèm hướng dẫn bước tiếp theo ([WF-GEN-003](wf03-event-creation-review.md), [WF-GEN-004](wf04-venue-seat-map-design.md)).
6. **Mời thành viên.** Organizer mời Venue Manager, Staff, Accountant, Analyst tại SCR-ACC-012 (API-ACC-028, scope tổ chức/địa điểm/sự kiện/suất diễn). Người được mời chấp nhận tại SCR-ACC-013 (API-ACC-029) → INSERT `organization_members`, `role_assignments` → `identity.role.assigned`. Staff được gán scope `PERFORMANCE`, tự hết hạn sau suất diễn + 24 giờ (BR-ACC-026).

## 3. Sơ đồ tuần tự

```mermaid
sequenceDiagram
    autonumber
    actor C as Customer
    participant ORGP as Organizer Portal
    participant ACC as MOD-01 ACC
    participant APR as MOD-01 Approval engine
    participant NOTI as MOD-14 Notification Center
    actor AD as Admin
    participant EVT as MOD-02 EVT
    C->>ORGP: Điền hồ sơ tổ chức
    ORGP->>ACC: API-ACC-022 tạo tổ chức
    ACC->>APR: Tạo approval request cho tổ chức
    ACC->>ACC: TX organizations PENDING_VERIFICATION, member, ORGANIZER assignment, outbox
    ACC-->>ORGP: 201 PENDING_VERIFICATION
    APR-->>NOTI: identity.approval.requested
    NOTI-->>AD: Thông báo hồ sơ chờ duyệt
    AD->>APR: API-ACC-077 quyết định
    APR->>APR: Kiểm tra xung đột lợi ích, người duyệt khác người nộp
    alt Duyệt
        APR->>ACC: TX request đã duyệt, organizations ACTIVE, outbox
        ACC-->>EVT: identity.organization.verified
        EVT->>EVT: Cho phép tạo venue và event của tổ chức
        ACC-->>NOTI: identity.approval.approved
        NOTI-->>C: Email tổ chức đã được duyệt
    else Từ chối kèm lý do
        APR->>ACC: TX request từ chối, organizations REJECTED, outbox
        ACC-->>NOTI: identity.approval.rejected
        NOTI-->>C: Email lý do từ chối
    end
```

## 4. Điểm quyết định

```mermaid
flowchart TD
    A["Customer nộp hồ sơ"] --> B{"Giữ role nền tảng?"}
    B -- "Có" --> B1["403 ACC_PLATFORM_ACCOUNT_NOT_ALLOWED"]
    B -- "Không" --> C{"Mã số thuế trùng tổ chức đang hoạt động?"}
    C -- "Có" --> C1["409, hướng dẫn xin gia nhập tổ chức đã có"]
    C -- "Không" --> D["PENDING_VERIFICATION, approval request chờ duyệt"]
    D --> E{"Admin xung đột lợi ích?"}
    E -- "Có" --> E1["Chuyển Admin khác hoặc Super Admin"]
    E1 --> F
    E -- "Không" --> F{"Quyết định"}
    F -- "Duyệt" --> G{"Policy hai cấp?"}
    G -- "Có" --> G1["Bước 2: Super Admin duyệt"]
    G1 --> H["organizations ACTIVE"]
    G -- "Không" --> H
    F -- "Từ chối kèm lý do" --> I["organizations REJECTED"]
    I --> J["Organizer sửa hồ sơ, nộp lại"]
    J --> D
    H --> K["MOD-02 mở quyền tạo địa điểm, sự kiện"]
    H --> L{"Vi phạm hoặc đổi thông tin pháp lý?"}
    L -- "Vi phạm" --> M["SUSPENDED, chặn tạo, nộp, công khai sự kiện"]
    L -- "Đổi tên pháp lý hoặc mã số thuế" --> D
```

## 5. Rẽ nhánh

| Nhánh | Điều kiện | Xử lý | Kết quả |
|---|---|---|---|
| Success | Hồ sơ hợp lệ, Admin duyệt | Bước 1–5 | `organizations ACTIVE`, ORGANIZER hiệu lực |
| Alternative — hai cấp | `approval_policies` cho tổ chức cấu hình hai cấp (ví dụ tổ chức đăng ký bán vé quy mô lớn) | Sau Admin, Super Admin duyệt bước 2; chỉ bước cuối mới chuyển `ACTIVE` | Lịch sử hai `approval_steps` |
| Alternative — mời thành viên | Tổ chức `ACTIVE` | WF-ACC-006: lời mời 7 ngày, đúng email (BR-ACC-021) | `identity.role.assigned` |
| Failure — từ chối | Thiếu/sai thông tin pháp lý | `REJECTED`, lý do ghi ở `approval_steps` và gửi người nộp | Sửa và nộp lại tạo approval request mới |
| Failure — xung đột lợi ích | Admin là thành viên tổ chức | `403 ACC_CONFLICT_OF_INTEREST` | Hồ sơ vẫn chờ người duyệt khác |
| Failure — hai Admin cùng quyết định | Hai request đồng thời | UPDATE có điều kiện "đang chờ duyệt": request sau nhận `409` | Một quyết định duy nhất |
| Cancellation | Người nộp rút hồ sơ trước khi có quyết định | API-ACC-078: request `PENDING → CANCELLED`; tổ chức giữ `PENDING_VERIFICATION` không có yêu cầu mở, sửa (API-ACC-024) rồi nộp lại tạo request mới | Không có quyền tổ chức |
| Expiry | Request `PENDING` quá `ttl_hours` của policy (mặc định 72 giờ, BR-ACC-055) | Job chuyển request `EXPIRED` (`identity.approval.expired`, nội bộ MOD-01), thông báo người nộp; **không** tự duyệt | Tổ chức giữ `PENDING_VERIFICATION`, nộp lại tạo request mới |
| Recovery — đình chỉ | Tổ chức `ACTIVE` vi phạm | Admin đình chỉ (API-ACC-026) → `SUSPENDED`; MOD-02 chặn tạo/nộp/công khai sự kiện (BR-ACC-033); vé đã bán vẫn hợp lệ | Mở lại → `ACTIVE` |
| Recovery — đổi thông tin pháp lý | Organizer đổi tên pháp lý/mã số thuế khi không có sự kiện đang bán | `ACTIVE → PENDING_VERIFICATION`, tạo approval request mới | Quyền tạo sự kiện tạm dừng tới khi duyệt lại |

## 6. Thay đổi dữ liệu

| Bước | Bảng (module sở hữu) | Thay đổi |
|---|---|---|
| 1 | `organizations` (ACC) | INSERT `PENDING_VERIFICATION` |
| 1 | `organization_members`, `role_assignments` (ACC) | INSERT người nộp, ORGANIZER scope `ORGANIZATION` |
| 1 | `approval_requests`, `approval_steps` (ACC) | INSERT yêu cầu chờ duyệt + bước cấp 1 |
| 1, 4 | `outbox_messages`, `audit_logs` (Shared kernel) | INSERT cùng transaction |
| 2, 5 | `notifications`, `notification_deliveries` (OPS) | INSERT |
| 4 | `approval_requests`, `approval_steps` (ACC) | UPDATE quyết định, người duyệt, lý do, thời điểm |
| 4 | `organizations` (ACC) | UPDATE `PENDING_VERIFICATION → ACTIVE` hoặc `→ REJECTED` |
| 6 | `organization_invitations` (ACC) | INSERT `PENDING`; UPDATE `ACCEPTED`/`EXPIRED` |
| 6 | `organization_members`, `role_assignments` (ACC) | INSERT khi chấp nhận lời mời |

## 7. Domain events

| Event | Phát bởi | Tiêu thụ | Khi |
|---|---|---|---|
| `identity.organization.created` | MOD-01 ACC | MOD-11 AIM (thống kê), MOD-14 OPS | Bước 1 |
| `identity.approval.requested` | MOD-01 ACC | MOD-14 OPS (thông báo Admin) | Bước 1 |
| `identity.approval.approved` | MOD-01 ACC | MOD-14 OPS | Bước 4 — duyệt |
| `identity.approval.rejected` | MOD-01 ACC | MOD-14 OPS | Bước 4 — từ chối |
| `identity.organization.verified` | MOD-01 ACC | MOD-02 EVT (mở quyền tạo venue/event), MOD-14 OPS | Bước 4 — duyệt |
| `identity.role.assigned` | MOD-01 ACC | MOD-09 TKT (Staff assignment), MOD-14 OPS | Bước 6 |

Đình chỉ/mở lại tổ chức được MOD-01 báo cho MOD-02 bằng sự kiện nội bộ của MOD-01 (xem WF-ACC-005), chưa thuộc danh mục chuẩn.

## 8. Xử lý lỗi và bù trừ

- Bước 1 và bước 4 là transaction đơn module (MOD-01 sở hữu cả `organizations` lẫn `approval_requests`), outbox cùng transaction: không có tổ chức `ACTIVE` mà yêu cầu phê duyệt vẫn "chờ".
- MOD-02 tiêu thụ `identity.organization.verified` idempotent; nếu consumer chậm, kiểm tra quyền tạo sự kiện của MOD-02 đọc trạng thái tổ chức qua service interface MOD-01 tại thời điểm tạo (nguồn sự thật là MOD-01), nên không có cửa sổ cho phép sai.
- Thông báo lỗi không ảnh hưởng quyết định; retry theo Notification Center.
- Không xóa tổ chức (dữ liệu tài chính phải giữ); kết thúc bằng `REJECTED` hoặc `SUSPENDED`.

## 9. Ràng buộc liên quan

| Loại | ID | Áp dụng |
|---|---|---|
| Invariant | INV-013 | Lịch sử phê duyệt, audit append-only |
| SoD | SOD-03 (nguyên tắc xung đột lợi ích), SOD-04 | Người duyệt không thuộc tổ chức; gán role ADMIN/SUPER_ADMIN không đi qua luồng này mà qua two-person rule |
| Business rule | BR-ACC-018, BR-ACC-019, BR-ACC-020 | Tổ chức mới chờ Admin duyệt; tài khoản role nền tảng không tạo/gia nhập tổ chức; luôn ≥ 1 Organizer `ACTIVE` |
| Business rule | BR-ACC-021, BR-ACC-022, BR-ACC-023, BR-ACC-026 | Lời mời 7 ngày đúng email; cấm tự nâng quyền; chỉ cấp quyền trong scope; Staff hết hạn sau suất + 24 giờ |
| Business rule | BR-ACC-028, BR-ACC-033 | Audit hành động nhạy cảm; hệ quả đình chỉ tổ chức |
| Business rule | BR-ACC-046, BR-ACC-047 | Chuyển quyền sở hữu tổ chức; thành viên tạm ngưng không có quyền |
| Business rule | BR-ACC-052, BR-ACC-053, BR-ACC-054, BR-ACC-055 | Registry loại phê duyệt (`ORGANIZATION_VERIFICATION`), SoD người yêu cầu ≠ người duyệt, policy mặc định, hạn/hủy/lý do từ chối |
| Business rule | BR-EVT-001 | Chỉ tổ chức `ACTIVE` được tạo/nộp/công khai sự kiện |

## 10. Truy vết

| Loại | ID |
|---|---|
| Workflow nội bộ | WF-ACC-005 (đăng ký và duyệt tổ chức), WF-ACC-006 (mời thành viên, gán role tổ chức), WF-ACC-012 (chuyển quyền sở hữu tổ chức), WF-ACC-013 (engine phê duyệt 1–2 cấp), WF-ACC-007 (gán role đặc quyền — chỉ tham chiếu) |
| Feature | FEAT-ACC-012 Quản lý tổ chức, FEAT-ACC-013 Quản lý thành viên, FEAT-ACC-014 Phân quyền, FEAT-ACC-024 Chuyển quyền quản lý tổ chức, FEAT-ACC-028 Engine phê duyệt chung, FEAT-ACC-029 Hộp phê duyệt và lịch sử; MOD-14: FEAT-OPS-026, FEAT-OPS-027 (Notification Center) |
| API | API-ACC-022, API-ACC-023, API-ACC-024, API-ACC-026, API-ACC-027, API-ACC-028, API-ACC-029, API-ACC-063, API-ACC-064, API-ACC-065, API-ACC-066, API-ACC-075, API-ACC-076, API-ACC-077, API-ACC-078; API-ACC-025 Deprecated (ADR-014) → API-ACC-077 |
| Screen | SCR-ACC-010, SCR-ACC-011, SCR-ACC-012, SCR-ACC-013, SCR-ACC-016, SCR-ACC-023, SCR-ACC-027 |
| Permission | PERM-ACC-051 (xem hộp phê duyệt), PERM-ACC-052 (quyết định bước phê duyệt), PERM-ACC-054 (hủy yêu cầu của mình) |

## 11. Ghi chú và quyết định mở

- Quyết định xác minh tổ chức đi qua engine phê duyệt chung (D9/D10): MOD-01 cập nhật `organizations` cùng transaction với quyết định của `approval_requests`, nên không còn quyết định trực tiếp trên `organizations`.
- Thời hạn giữ tệp tài liệu pháp lý (`documentRefs[]`) chưa được MOD-01/MOD-14 chốt.
- Thay chủ sở hữu tổ chức khi chủ hiện tại bị khóa/xóa tài khoản — còn mở ở MOD-01.

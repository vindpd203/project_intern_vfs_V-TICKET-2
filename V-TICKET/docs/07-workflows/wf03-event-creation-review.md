# WF-GEN-003 — Tạo và kiểm duyệt sự kiện (spec WF03)

> Nguồn yêu cầu: [đặc tả v2 §VI, §IV M02 2.2, §V.4 Approval Workflow, §VII.2 luồng ban tổ chức](../04-requirements/product-specification-v2.md) (WF03) · ánh xạ: [spec-v2-mapping.md §3.2, §4](../04-requirements/spec-v2-mapping.md) · 14 trạng thái sự kiện: [domain-model.md §3.1](../08-system-design/domain-model.md) · danh mục: [README.md](README.md).
> Luồng nội bộ: [MOD-02 workflows](../06-modules/02-event-management/workflows.md), [MOD-01 workflows](../06-modules/01-account-identity/workflows.md).
>
> Trạng thái triển khai: **⬜ Not Started (Planned)**.

## 1. Tổng quan

| Mục | Nội dung |
|---|---|
| ID | WF-GEN-003 = spec **WF03** |
| Module | MOD-02 EVT (sự kiện, suất diễn, nội dung, trạng thái `events`) · MOD-01 ACC (scope tổ chức, engine phê duyệt chung) · hỗ trợ: MOD-03 MAP (version sơ đồ `PUBLISHED` cho checklist), MOD-07 PRC (giá của hạng vé cho checklist), MOD-14 OPS (thông báo) |
| Phase | Phase 1 — Nền tảng quản lý |
| Actor | ROLE-03 Organizer (tạo, sửa, sao chép, nộp duyệt, công khai — scope tổ chức); ROLE-09 Admin (kiểm duyệt); ROLE-10 Super Admin (duyệt thay khi mọi Admin xung đột lợi ích) |
| Trigger | Organizer chọn "Tạo sự kiện" hoặc "Sao chép sự kiện" tại SCR-EVT-003 (`/organizer/events`) |
| Input | Tiêu đề, danh mục, mô tả (≥ 50 ký tự), ảnh bìa/poster/video (`event_media`), nghệ sĩ/diễn giả (`event_artists`), nhà tài trợ (`event_sponsors`), điều khoản tham gia, giới hạn độ tuổi, địa điểm (`venues` của tổ chức), danh sách suất diễn; các mục cấu hình bán (hạng vé, chính sách, đợt mở bán) đến từ [WF-GEN-004](wf04-venue-seat-map-design.md) và [WF-GEN-005](wf05-sales-configuration.md) |
| Preconditions | Organizer có role assignment ORGANIZER scope tổ chức; tổ chức `ACTIVE` ([WF-GEN-002](wf02-organization-onboarding.md), BR-EVT-001) |
| Output / Postconditions | `events.status = PUBLISHED` (hiển thị công khai ở Customer Portal), `performances.status = SCHEDULED`; `approval_requests` của sự kiện đã quyết định; hoặc `REJECTED` kèm lý do để sửa lại |
| Portal | Organizer Portal (SCR-EVT-003, SCR-EVT-004, SCR-EVT-005, SCR-EVT-012) · Admin Portal (SCR-ACC-027 hộp phê duyệt lọc `EVENT_REVIEW`; SCR-EVT-011 chi tiết sự kiện chờ duyệt) |

## 2. Các bước chính

1. **Tạo nháp.** API-EVT-001 → INSERT `events` (`DRAFT`), audit. Sao chép (API-EVT-004) tạo `events` `DRAFT` mới từ sự kiện nguồn theo BR-EVT-021 (không sao chép đơn, vé, trạng thái bán).
2. **Hoàn thiện nội dung.** API-EVT-003 cập nhật nội dung; media qua API-EVT-053..055 (BR-EVT-040), nghệ sĩ/nhà tài trợ qua API-EVT-059/060, điều khoản và giới hạn độ tuổi qua API-EVT-061 (BR-EVT-043). Thêm suất diễn (API-EVT-020) → `performances` `SCHEDULED`, gắn `seat_map_version` `PUBLISHED` cùng địa điểm (BR-EVT-008, chi tiết ở WF-GEN-004).
3. **Cấu hình bán** (thực hiện trong WF-GEN-005 trước khi nộp): hạng vé, ánh xạ ghế–hạng, bảng giá, chính sách bán/hoàn tiền, đợt mở bán. Tùy chọn: chạy mô phỏng sự kiện trên Digital Twin (MOD-19, FEAT-TWN-001/003, Phase 5) trước khi nộp — không bắt buộc.
4. **Nộp duyệt.** API-EVT-005. MOD-02 chạy checklist BR-EVT-002 (≥ 1 suất tương lai, mỗi suất có version sơ đồ `PUBLISHED` cùng địa điểm, ≥ 1 hạng có giá, mọi ghế bán được thuộc đúng một hạng, có chính sách bán và hoàn tiền, mỗi suất có ≥ 1 đợt mở bán, mô tả và ảnh bìa). Đạt → một transaction: `events DRAFT → PENDING_REVIEW`; MOD-02 gọi engine phê duyệt MOD-01 tạo `approval_requests` (`subject_type = EVENT_REVIEW`, `subject_id` = id sự kiện, `subjectVersion`, `organizationId` — BR-EVT-035); outbox `catalog.event.submitted`.
5. **Hàng chờ.** MOD-01 phát `identity.approval.requested` → Notification Center báo Admin. Admin mở hộp phê duyệt SCR-ACC-027 (API-ACC-075, lọc `EVENT_REVIEW`) → SCR-EVT-011 (nội dung read-only qua API-EVT-002, kết quả checklist, tóm tắt tổ chức).
6. **Quyết định.** Engine phê duyệt kiểm tra người duyệt không thuộc tổ chức sở hữu sự kiện (SOD-03, BR-EVT-003) và khác người nộp. Admin quyết định qua API-ACC-077 (API-EVT-006/007 cũ Deprecated (ADR-014) → engine MOD-01):
   - **Duyệt:** approval request → đã duyệt, outbox `identity.approval.approved`. MOD-02 tiêu thụ → UPDATE có điều kiện `events PENDING_REVIEW → APPROVED` (WHERE `status = 'PENDING_REVIEW'` và `version` = `subjectVersion` của request) → ghi `event_reviews` (tham chiếu `approval_request_id`) → outbox `catalog.event.approved`.
   - **Từ chối:** lý do bắt buộc (BR-EVT-020) → `identity.approval.rejected` → MOD-02 `PENDING_REVIEW → REJECTED` → `catalog.event.rejected`.
7. **Công khai.** Organizer bấm "Công khai" (API-EVT-008). Điều kiện BR-EVT-014: sự kiện `APPROVED`, tổ chức vẫn `ACTIVE`, checklist vẫn đạt → `APPROVED → PUBLISHED` → `catalog.event.published`. Sự kiện xuất hiện trong danh mục công khai ([WF-GEN-006](wf06-event-discovery.md)); việc mở bán theo đợt do scheduler đảm nhận ([WF-GEN-005](wf05-sales-configuration.md)).
8. **Sửa sau từ chối.** Organizer sửa (`REJECTED → DRAFT`) rồi nộp lại từ bước 4; mỗi lần nộp tạo một approval request mới, lịch sử lý do giữ ở `approval_steps`.
9. **Rút sự kiện đã duyệt để sửa** (D20). Sự kiện `APPROVED` nhưng chưa `PUBLISHED`, Organizer cần thay đổi trọng yếu (BR-EVT-004) → `APPROVED → DRAFT`, phải nộp duyệt lại từ bước 4.

## 3. Sơ đồ tuần tự

```mermaid
sequenceDiagram
    autonumber
    actor ORG as Organizer
    participant EVT as MOD-02 EVT
    participant MAP as MOD-03 MAP
    participant APR as MOD-01 Approval engine
    participant NOTI as MOD-14 Notification Center
    actor AD as Admin
    ORG->>EVT: API-EVT-001 tạo sự kiện
    EVT-->>ORG: 201 DRAFT
    ORG->>EVT: Thêm suất diễn, chọn version sơ đồ
    EVT->>MAP: Kiểm tra version PUBLISHED cùng địa điểm
    MAP-->>EVT: Hợp lệ
    ORG->>EVT: API-EVT-005 nộp duyệt
    EVT->>EVT: Checklist BR-EVT-002
    alt Thiếu mục
        EVT-->>ORG: 422 EVT_SUBMISSION_INCOMPLETE kèm checklist
    else Đạt
        EVT->>APR: Tạo approval request cho sự kiện
        EVT->>EVT: TX events PENDING_REVIEW, outbox catalog.event.submitted
        APR-->>NOTI: identity.approval.requested
        NOTI-->>AD: Sự kiện chờ duyệt
        AD->>APR: API-ACC-077 quyết định
        APR->>APR: Kiểm tra SOD-03, người duyệt khác người nộp
        alt Duyệt
            APR-->>EVT: identity.approval.approved
            EVT->>EVT: UPDATE có điều kiện PENDING_REVIEW sang APPROVED
            EVT-->>NOTI: catalog.event.approved
            ORG->>EVT: API-EVT-008 công khai
            EVT->>EVT: APPROVED sang PUBLISHED, outbox catalog.event.published
        else Từ chối kèm lý do
            APR-->>EVT: identity.approval.rejected
            EVT->>EVT: PENDING_REVIEW sang REJECTED
            EVT-->>NOTI: catalog.event.rejected
            NOTI-->>ORG: Lý do từ chối
        end
    end
```

## 4. Điểm quyết định

```mermaid
flowchart TD
    A["Organizer tạo hoặc sao chép sự kiện"] --> B{"Tổ chức ACTIVE?"}
    B -- "Không" --> B1["403 chặn tạo, BR-EVT-001"]
    B -- "Có" --> C["events DRAFT"]
    C --> D["Nội dung, suất diễn, cấu hình bán"]
    D --> E{"Checklist BR-EVT-002 đạt?"}
    E -- "Không" --> E1["422 EVT_SUBMISSION_INCOMPLETE, quay lại mục thiếu"]
    E1 --> D
    E -- "Có" --> F["PENDING_REVIEW, approval request"]
    F --> G{"Người duyệt thuộc tổ chức?"}
    G -- "Có" --> G1["403 EVT_CONFLICT_OF_INTEREST, chuyển người khác"]
    G -- "Không" --> H{"Quyết định"}
    H -- "Duyệt" --> I["APPROVED"]
    H -- "Từ chối kèm lý do" --> J["REJECTED"]
    J --> K{"Organizer sửa lại?"}
    K -- "Có" --> C
    K -- "Hủy" --> L["CANCELLED rồi ARCHIVED"]
    I -- "Organizer rút để sửa trọng yếu" --> C
    I --> M{"Tổ chức ACTIVE và checklist vẫn đạt?"}
    M -- "Không" --> M1["Không công khai, cảnh báo Organizer"]
    M -- "Có" --> N["PUBLISHED, hiển thị công khai"]
```

## 5. Rẽ nhánh

| Nhánh | Điều kiện | Xử lý | Kết quả |
|---|---|---|---|
| Success | Checklist đạt, Admin duyệt, Organizer công khai | Bước 1–7 | `events PUBLISHED`, `performances SCHEDULED` |
| Alternative — sao chép | Organizer sao chép sự kiện cũ | API-EVT-004 theo BR-EVT-021; suất mới phải chọn lại thời gian, đợt mở bán | `DRAFT` mới, không kế thừa trạng thái duyệt |
| Alternative — mô phỏng trước | Tổ chức dùng Digital Twin (Phase 5) | Chạy kịch bản trên schema `sim` (INV-012), quay lại chỉnh cấu hình | Không ảnh hưởng trạng thái `events` |
| Failure — checklist | Thiếu mục BR-EVT-002 | `422 EVT_SUBMISSION_INCOMPLETE` + `checklist[]` | Giữ `DRAFT` |
| Failure — xung đột lợi ích | Admin là thành viên tổ chức | `403 EVT_CONFLICT_OF_INTEREST` | Chờ Admin khác/Super Admin |
| Alternative — rút sự kiện đã duyệt (D20) | `APPROVED`, chưa `PUBLISHED`, thay đổi trọng yếu theo BR-EVT-004 | `APPROVED → DRAFT`, cảnh báo phải duyệt lại | Nộp lại tạo approval request `EVENT_REVIEW` mới |
| Failure — hai Admin quyết định cùng lúc | Đua quyết định | Engine MOD-01 UPDATE có điều kiện request `PENDING`; bên sau `409 ACC_APPROVAL_NOT_PENDING` | Một quyết định |
| Failure — sự kiện đổi sau khi gửi duyệt | `subjectVersion` của request lệch `events.version` | MOD-02 bỏ qua kết quả, ghi audit; Admin phải quyết định lại (BR-EVT-035) | Giữ `PENDING_REVIEW` |
| Failure — từ chối | Nội dung vi phạm, thông tin sai | `REJECTED`, lý do bắt buộc (BR-EVT-020, BR-ACC-055) | Sửa → `DRAFT` → nộp lại |
| Cancellation | Organizer hủy khi chưa bán | `DRAFT`/`PENDING_REVIEW`/`APPROVED`/`REJECTED`/`PUBLISHED` → `CANCELLED` → `catalog.event.cancelled`; không có đơn `PAID` nên `CANCELLED → ARCHIVED` (`catalog.event.archived`, BR-EVT-033); approval request `EVENT_REVIEW` đang chờ bị hủy (`PENDING → CANCELLED`) | Không phát sinh hoàn tiền |
| Expiry | Sự kiện chờ duyệt sát ngày mở bán của đợt đầu | Hộp phê duyệt SCR-ACC-027 sắp theo ngày mở bán gần nhất; Notification Center nhắc Admin; request quá `ttl_hours` → `EXPIRED` (BR-ACC-055), **không** tự duyệt, Organizer nộp lại | Nếu chưa `PUBLISHED` khi đợt bắt đầu → không mở bán (BR-EVT-014) |
| Recovery — tổ chức bị đình chỉ giữa chừng | Tổ chức `SUSPENDED` khi sự kiện đang chờ duyệt hoặc đã `APPROVED` | Chặn nộp và công khai; giữ nguyên trạng thái sự kiện | Tiếp tục khi tổ chức `ACTIVE` lại |

## 6. Thay đổi dữ liệu

| Bước | Bảng (module sở hữu) | Thay đổi |
|---|---|---|
| 1 | `events` (EVT) | INSERT `DRAFT` |
| 2 | `event_media`, `event_artists`, `event_sponsors` (EVT) | INSERT/UPDATE nội dung |
| 2 | `performances` (EVT) | INSERT `SCHEDULED`, `seat_map_version_id` |
| 4 | `events` (EVT) | UPDATE `DRAFT → PENDING_REVIEW` |
| 4 | `approval_requests`, `approval_steps` (ACC) | INSERT yêu cầu chờ duyệt (qua service interface MOD-01) |
| 6 | `approval_requests`, `approval_steps` (ACC) | UPDATE quyết định, lý do |
| 6 | `events` (EVT) | UPDATE `PENDING_REVIEW → APPROVED` hoặc `→ REJECTED`, `version + 1` |
| 6 | `event_reviews` (EVT, bảng nội bộ module) | INSERT bản ghi quyết định tham chiếu `approval_request_id` (append-only) |
| 7 | `events` (EVT) | UPDATE `APPROVED → PUBLISHED` |
| 8, 9 | `events` (EVT) | UPDATE `REJECTED → DRAFT`; `APPROVED → DRAFT` (D20) |
| Mọi bước | `outbox_messages`, `audit_logs` (Shared kernel) | INSERT cùng transaction |

## 7. Domain events

| Event | Phát bởi | Tiêu thụ | Khi |
|---|---|---|---|
| `catalog.event.submitted` | MOD-02 EVT | MOD-14 OPS | Bước 4 |
| `identity.approval.requested` | MOD-01 ACC | MOD-14 OPS (báo Admin) | Bước 4 |
| `identity.approval.approved` / `identity.approval.rejected` | MOD-01 ACC | MOD-02 EVT (đổi trạng thái sự kiện) | Bước 6 |
| `catalog.event.approved` | MOD-02 EVT | MOD-14 OPS (báo Organizer) | Bước 6 — duyệt |
| `catalog.event.rejected` | MOD-02 EVT | MOD-14 OPS (gửi lý do) | Bước 6 — từ chối |
| `catalog.event.published` | MOD-02 EVT | MOD-05 WRM (chuẩn bị phòng chờ theo lịch đợt), MOD-11 AIM (gợi ý sự kiện), MOD-14 OPS (báo người theo dõi ban tổ chức) | Bước 7 |
| `catalog.event.cancelled`, `catalog.event.archived` | MOD-02 EVT | MOD-14 OPS | Hủy khi chưa bán |

## 8. Xử lý lỗi và bù trừ

- Bước 4 gồm ghi `events` (MOD-02) và tạo approval request (MOD-01). MOD-02 gọi service interface MOD-01 **trong cùng transaction** của modular monolith (cùng PostgreSQL); nếu tạo approval request lỗi → rollback, sự kiện vẫn `DRAFT`.
- Bước 6: MOD-02 phản ứng `identity.approval.approved` idempotent (`processed_events`); UPDATE có điều kiện `WHERE status = 'PENDING_REVIEW'` nên event giao lại không đổi trạng thái hai lần; lệch `subjectVersion` → bỏ qua và ghi audit (BR-EVT-035). Nếu sự kiện đã bị Organizer hủy trong lúc chờ, MOD-02 bỏ qua kết quả duyệt và ghi audit.
- Mọi `catalog.*` ghi qua outbox cùng transaction (BR-EVT-028).
- Không có giao dịch tài chính, không cần bù trừ.

## 9. Ràng buộc liên quan

| Loại | ID | Áp dụng |
|---|---|---|
| Invariant | INV-008, INV-013 | Suất diễn chỉ gắn version sơ đồ `PUBLISHED` (bất biến); lịch sử duyệt và audit append-only |
| SoD | SOD-03 | Admin không duyệt sự kiện của tổ chức mình là thành viên |
| Business rule | BR-EVT-001, BR-EVT-002, BR-EVT-003 | Tổ chức `ACTIVE`; checklist nộp duyệt; xung đột lợi ích |
| Business rule | BR-EVT-004, BR-EVT-020, BR-EVT-021 | Ma trận chỉnh sửa theo trạng thái; từ chối phải có lý do; quy tắc sao chép |
| Business rule | BR-EVT-014, BR-EVT-025, BR-EVT-028 | Điều kiện công khai; chuyển trạng thái theo state machine; event qua outbox |
| Business rule | BR-EVT-033, BR-EVT-035, BR-EVT-040, BR-EVT-043 | Lưu trữ sự kiện; phê duyệt qua engine MOD-01; media và nội dung; điều khoản và độ tuổi |
| Business rule | BR-ACC-052, BR-ACC-053, BR-ACC-055 | Registry `EVENT_REVIEW`; SoD người yêu cầu ≠ người duyệt; hạn và lý do từ chối |

## 10. Truy vết

| Loại | ID |
|---|---|
| Workflow nội bộ | WF-EVT-001 (từ nháp đến mở bán), WF-EVT-002 (duyệt sự kiện) |
| Feature | FEAT-EVT-001 Tạo sự kiện, FEAT-EVT-002 Chỉnh sửa sự kiện, FEAT-EVT-003 Sao chép sự kiện, FEAT-EVT-005 Quản lý suất diễn, FEAT-EVT-011 Duyệt sự kiện, FEAT-EVT-012 Công khai sự kiện, FEAT-EVT-014 Hủy sự kiện, FEAT-EVT-015 Kết thúc và lưu trữ, FEAT-EVT-021 Media và nội dung, FEAT-EVT-023 Nghệ sĩ và nhà tài trợ, FEAT-EVT-024 Điều khoản và giới hạn độ tuổi; FEAT-ACC-028, FEAT-ACC-029 (engine và hộp phê duyệt); FEAT-TWN-001, FEAT-TWN-003 (mô phỏng trước khi nộp, Phase 5) |
| API | API-EVT-001, API-EVT-002, API-EVT-003, API-EVT-004, API-EVT-005, API-EVT-008, API-EVT-020, API-EVT-041, API-EVT-053, API-EVT-054, API-EVT-055, API-EVT-059, API-EVT-060, API-EVT-061, API-EVT-090; API-ACC-075, API-ACC-077, API-ACC-078. Deprecated (ADR-014): API-EVT-006, API-EVT-007 → engine MOD-01 |
| Screen | SCR-EVT-003, SCR-EVT-004, SCR-EVT-005, SCR-EVT-011, SCR-EVT-012, SCR-ACC-027. Deprecated (ADR-014): SCR-EVT-010 → SCR-ACC-027 |

## 11. Ghi chú và quyết định mở

- Quyết định duyệt sự kiện đi qua engine MOD-01 (D10); `event_reviews` của MOD-02 chỉ còn là bản ghi tham chiếu `approval_request_id`.
- `PENDING_REVIEW` là trạng thái "chờ phê duyệt" của sự kiện; đặc tả dùng tên này thay cho `PENDING_APPROVAL` chung.
- Thay đổi nào sau `APPROVED`/`PUBLISHED` buộc duyệt lại (ví dụ đổi địa điểm, đổi điều khoản hoàn tiền) theo ma trận BR-EVT-004 — danh sách cụ thể do MOD-02 chốt.
- Độ dài tối thiểu của lý do từ chối: `event_reviews` của MOD-02 yêu cầu ≥ 20 ký tự, engine MOD-01 yêu cầu 10..1000 (BR-ACC-055) — cần MOD-02 thống nhất theo engine.

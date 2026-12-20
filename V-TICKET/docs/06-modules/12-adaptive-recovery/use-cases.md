# Use Cases — MOD-12 Adaptive Recovery Engine (RCV)

> Danh mục toàn hệ thống: [use-case-catalog.md](../../04-requirements/use-case-catalog.md). FR tương ứng: `FR-RCV-NNN` = `FEAT-RCV-NNN`.

## 1. Sơ đồ tổng quan

```mermaid
flowchart LR
    OP["Operator"]
    OR["Organizer"]
    AC["Accountant"]
    CU["Customer"]
    VM["Venue Manager / Staff"]
    SYS["System (job)"]
    UC1(["UC-RCV-001 Báo cáo & xác nhận sự cố"])
    UC13(["UC-RCV-013 Hủy bỏ sự cố"])
    UC2(["UC-RCV-002 Đánh giá phạm vi"])
    UC3(["UC-RCV-003 Lập phương án"])
    UC4(["UC-RCV-004 Dry-run & trình duyệt"])
    UC5(["UC-RCV-005 Phê duyệt"])
    UC6(["UC-RCV-006 Thực thi & gửi đề xuất"])
    UC7(["UC-RCV-007 Phản hồi đề xuất"])
    UC8(["UC-RCV-008 Xử lý hết hạn"])
    UC9(["UC-RCV-009 Tính toán lại"])
    UC10(["UC-RCV-010 Phát hành lại vé"])
    UC11(["UC-RCV-011 Hoàn tiền"])
    UC12(["UC-RCV-012 Báo cáo & đóng"])
    UC14(["UC-RCV-014 Phân loại, phân công, theo dõi"])
    UC15(["UC-RCV-015 Tạm dừng bán"])
    UC16(["UC-RCV-016 Ghế hỏng, bảo trì"])
    UC17(["UC-RCV-017 Sân khấu, sức chứa"])
    UC18(["UC-RCV-018 Thay đổi sơ đồ sau mở bán"])
    UC19(["UC-RCV-019 Đổi địa điểm"])
    UC20(["UC-RCV-020 Hoãn, hủy"])
    UC21(["UC-RCV-021 Thanh toán chưa có vé"])
    UC22(["UC-RCV-022 Sai lệch dữ liệu"])
    UC23(["UC-RCV-023 Yêu cầu phương án khác"])
    VM --> UC1 & UC16 & UC14
    OP --> UC1 & UC13 & UC2 & UC3 & UC4 & UC6 & UC9 & UC12
    OP --> UC14 & UC15 & UC16 & UC17 & UC19 & UC22
    OR --> UC1 & UC5 & UC15 & UC17 & UC18 & UC19
    AC --> UC5 & UC20 & UC22
    CU --> UC7 & UC23 & UC20 & UC21
    SYS --> UC8 & UC10 & UC11 & UC18 & UC20 & UC21
```

## 2. Chi tiết

### UC-RCV-001 — Báo cáo & xác nhận sự cố

| Mục | Nội dung |
|---|---|
| Actors | Primary: Operator; Secondary: Organizer, Venue Manager, Staff (báo cáo) |
| Trigger | Phát hiện khu vực ghế không thể sử dụng (kết cấu, sân khấu, an ninh) |
| Preconditions | Performance chưa bắt đầu; người báo cáo có PERM-RCV-001 trong scope |
| Postconditions | Incident `ASSESSING`, khu vực bị phong tỏa |
| Main Flow | 1. Người báo cáo mở SCR-RCV-002, chọn performance, chọn section trên sơ đồ, nhập mô tả, mức độ. 2. Hệ thống tạo incident `REPORTED`, thông báo Operator. 3. Operator xem SCR-RCV-003, bấm Xác nhận. 4. Hệ thống phong tỏa (BKG/TKT), chuyển `ASSESSING`, gọi UC-RCV-002 |
| Alternative Flows | 1a. Có incident mở trùng section → cảnh báo, chọn gộp. 3a. Báo nhầm → UC-RCV-013 |
| Exception Flows | 2a. Performance `COMPLETED`/`CANCELLED` → `422 RCV_PERFORMANCE_NOT_ACTIVE`; `IN_PROGRESS` → nhận ở chế độ tại chỗ (BR-RCV-044). 4a. BKG/TKT lỗi → giữ `REPORTED`, Operator thử lại |
| Business Rules | BR-RCV-002, BR-RCV-003, BR-RCV-004, BR-RCV-024 |
| Permissions | PERM-RCV-001, PERM-RCV-002, PERM-RCV-003 |
| Requirements | FR-RCV-001 |
| Acceptance Criteria | AC-RCV-001, AC-RCV-002 |

### UC-RCV-002 — Đánh giá phạm vi ảnh hưởng

| Mục | Nội dung |
|---|---|
| Actors | System, Operator |
| Trigger | Incident chuyển `ASSESSING` hoặc Operator bấm "Chạy lại đánh giá" |
| Preconditions | Incident `ASSESSING/PLANNING` |
| Postconditions | `impact_assessments` mới, `affected_bookings` `PENDING` |
| Main Flow | 1. Đọc tồn kho khu vực. 2. Tính chỉ số. 3. Gom vé thành affected booking theo (order, chủ vé). 4. Tính cung ghế thay thế. 5. Hiển thị trên SCR-RCV-003 |
| Alternative Flows | 2a. Không có ghế SOLD → `NO_IMPACT`, đi thẳng UC-RCV-012 |
| Exception Flows | 1a. Lỗi đọc BKG/TKT → giữ trạng thái, báo lỗi |
| Business Rules | BR-RCV-002, BR-RCV-005 |
| Permissions | PERM-RCV-002, PERM-RCV-005 |
| Requirements | FR-RCV-002, FR-RCV-003 |
| Acceptance Criteria | AC-RCV-004, AC-RCV-005 |

### UC-RCV-003 — Lập phương án phục hồi

| Mục | Nội dung |
|---|---|
| Actors | Operator |
| Trigger | Operator chọn chiến lược và bấm "Tạo phương án" |
| Preconditions | Có affected bookings; không có plan non-terminal (hoặc chọn supersede) |
| Postconditions | Plan `DRAFT` với 1–5 option; incident `PLANNING` |
| Main Flow | 1. Chọn chiến lược, tham số nâng/hạ hạng, hành động mặc định. 2. Hệ thống sinh ứng viên (FEAT-RCV-004), giải tối ưu (FEAT-RCV-005/006/007), tính chênh lệch và chi phí (FEAT-RCV-008/009). 3. Lưu option |
| Alternative Flows | 2a. Solver quá thời gian → fallback greedy. 1a. Sát giờ diễn → chỉ `REFUND_ONLY` |
| Exception Flows | 2b. Mọi chiến lược `INFEASIBLE` → đề xuất `REFUND_ONLY` |
| Business Rules | BR-RCV-004, BR-RCV-006, BR-RCV-007, BR-RCV-008, BR-RCV-009, BR-RCV-013, BR-RCV-022, BR-RCV-025 |
| Permissions | PERM-RCV-006, PERM-RCV-014 |
| Requirements | FR-RCV-004 … FR-RCV-010 |
| Acceptance Criteria | AC-RCV-006 … AC-RCV-013 |

### UC-RCV-004 — Dry-run, so sánh & trình duyệt

| Mục | Nội dung |
|---|---|
| Actors | Operator; Secondary: MOD-04 BKG, MOD-19 TWN (từ Phase 5; Phase 4 dry-run nội bộ — BR-RCV-011) |
| Trigger | Operator chọn option |
| Preconditions | Plan `DRAFT` |
| Postconditions | Plan `PENDING_APPROVAL`; ghế option giữ bằng hold RECOVERY |
| Main Flow | 1. So sánh bảng chỉ số. 2. Chạy dry-run → `SIMULATED`. 3. Trình duyệt → BKG tạo hold RECOVERY (ghế `RECOVERY_HOLD`) → tạo approval request ở engine MOD-01 → `PENDING_APPROVAL`; MOD-01/MOD-14 thông báo Organizer (và Accountant nếu cần) |
| Alternative Flows | 2a. Dry-run báo xung đột → quay lại `DRAFT` |
| Exception Flows | 3a. Dry-run stale → chạy lại. 3b. Hold thất bại → rollback, tạo lại plan |
| Business Rules | BR-RCV-011, BR-RCV-014 |
| Permissions | PERM-RCV-007, PERM-RCV-008 |
| Requirements | FR-RCV-011 |
| Acceptance Criteria | AC-RCV-014, AC-RCV-015 |

### UC-RCV-005 — Phê duyệt phương án

| Mục | Nội dung |
|---|---|
| Actors | Organizer; Accountant (khi vượt ngưỡng) |
| Trigger | Plan vào `PENDING_APPROVAL` |
| Preconditions | Người duyệt có quyền trong scope, khác người tạo |
| Postconditions | `APPROVED` hoặc `REJECTED` |
| Main Flow | 1. Organizer xem SCR-RCV-005 (option, dry-run, chi phí, danh sách nâng hạng miễn phí, nội dung thông báo mẫu, hành động mặc định). 2. Approve — quyết định ghi vào approval request của engine MOD-01. 3. Nếu cần, Accountant approve ở SCR-RCV-006. 4. MOD-01 phát `identity.approval.approved` → plan `APPROVED`, thông báo Operator |
| Alternative Flows | 2a. Reject kèm lý do → `REJECTED`, release hold. 3a. Accountant reject → `REJECTED` |
| Exception Flows | 2b. SoD vi phạm → 403 |
| Business Rules | BR-RCV-010, BR-RCV-012, BR-RCV-014, BR-RCV-039 |
| Permissions | PERM-RCV-010, PERM-RCV-011, PERM-RCV-012 |
| Requirements | FR-RCV-012 |
| Acceptance Criteria | AC-RCV-016, AC-RCV-017, AC-RCV-018, AC-RCV-030, AC-RCV-047 |

### UC-RCV-006 — Thực thi phương án & gửi đề xuất

| Mục | Nội dung |
|---|---|
| Actors | Operator, System |
| Trigger | Operator bấm "Thực thi" |
| Preconditions | Plan `APPROVED` |
| Postconditions | Plan `EXECUTING`, incident `RESOLVING`, offer `OFFERED` đã gửi |
| Main Flow | 1. Tạo offer cho từng booking, tính hạn. 2. Gửi thông báo đa kênh qua Outbox. 3. Lên lịch nhắc. 4. SCR-RCV-007 theo dõi tỷ lệ phản hồi |
| Alternative Flows | 2a. Gửi thất bại → Operator gửi lại |
| Exception Flows | 1a. Lỗi giữa chừng → job tiếp tục idempotent |
| Business Rules | BR-RCV-015, BR-RCV-016, BR-RCV-020 |
| Permissions | PERM-RCV-013, PERM-RCV-018 |
| Requirements | FR-RCV-013 |
| Acceptance Criteria | AC-RCV-019, AC-RCV-020 |

### UC-RCV-007 — Khách phản hồi đề xuất

| Mục | Nội dung |
|---|---|
| Actors | Customer (chủ vé hiện tại) |
| Trigger | Khách mở link trong email/in-app |
| Preconditions | Offer `OFFERED`, trước hạn |
| Postconditions | `ACCEPTED` hoặc `DECLINED` |
| Main Flow | 1. Xem SCR-RCV-008: ghế cũ/mới trên sơ đồ, hạng, tiền hoàn, bồi hoàn, hạn, hành động mặc định. 2. Chấp nhận → UC-RCV-010. 3. Hoặc từ chối → UC-RCV-011 |
| Alternative Flows | 2a. Gán tách nhóm → phải tick đồng ý. 3a. "Muốn phương án khác" → UC-RCV-023 (tính lại tăng dần) hoặc UC-RCV-009 (plan con khi vượt phạm vi đã duyệt) |
| Exception Flows | 2b. Quá hạn → 409, hiển thị kết quả hành động mặc định |
| Business Rules | BR-RCV-001, BR-RCV-021 |
| Permissions | PERM-RCV-016, PERM-RCV-017 |
| Requirements | FR-RCV-014 |
| Acceptance Criteria | AC-RCV-021, AC-RCV-022 |

### UC-RCV-008 — Xử lý đề xuất hết hạn

| Mục | Nội dung |
|---|---|
| Actors | System (expiry job, chạy mỗi phút) |
| Trigger | `deadlineAt ≤ now` với offer `OFFERED` |
| Preconditions | Plan `EXECUTING` |
| Postconditions | Offer `EXPIRED`, hành động mặc định đã khởi chạy |
| Main Flow | 1. Quét offer quá hạn (batch 500, `FOR UPDATE SKIP LOCKED`). 2. Cập nhật có điều kiện → `EXPIRED`. 3. Áp dụng `REFUND` → UC-RCV-011, hoặc `ACCEPT_REPLACEMENT` → UC-RCV-010. 4. Phát `recovery.offer.expired` |
| Alternative Flows | 2a. Khách phản hồi đúng lúc → cập nhật có điều kiện chỉ cho một bên thắng |
| Exception Flows | 3a. Suất diễn đã hủy → không áp dụng, đánh dấu `NO_ACTION` (hoàn tiền do luồng hủy sự kiện) |
| Business Rules | BR-RCV-016, BR-RCV-021 |
| Permissions | Service account hệ thống |
| Requirements | FR-RCV-014, FR-RCV-017 |
| Acceptance Criteria | AC-RCV-023 |

### UC-RCV-009 — Tính toán lại cho khách từ chối (plan con)

| Mục | Nội dung |
|---|---|
| Actors | Operator |
| Trigger | Có khách chọn "muốn phương án khác" |
| Preconditions | Vòng < 2; còn ≥ `min_lead_time_minutes` |
| Postconditions | Plan con `DRAFT` |
| Main Flow | 1. Operator chọn booking. 2. Hệ thống tạo plan con với tồn kho hiện tại. 3. Đi tiếp UC-RCV-004, UC-RCV-005 |
| Alternative Flows | 1a. Hết vòng → hoàn tiền |
| Exception Flows | 2a. Vượt vòng → 409 |
| Business Rules | BR-RCV-017 |
| Permissions | PERM-RCV-015 |
| Requirements | FR-RCV-015 |
| Acceptance Criteria | AC-RCV-024 |

### UC-RCV-010 — Phát hành lại vé

| Mục | Nội dung |
|---|---|
| Actors | System (saga); Secondary: BKG, TKT, PAY |
| Trigger | `recovery.offer.accepted` hoặc expire với `ACCEPT_REPLACEMENT` |
| Preconditions | Hold RECOVERY còn hiệu lực |
| Postconditions | Vé mới `ISSUED`, vé cũ `VOIDED`, `REISSUED` |
| Main Flow | 1. BKG convert hold + đổi ghế order item. 2. TKT void + issue. 3. PAY hoàn chênh lệch nếu có. 4. Gửi vé mới |
| Alternative Flows | 3a. Diff = 0 → bỏ qua |
| Exception Flows | 2a. TKT lỗi → retry; quá giới hạn → `RESOLUTION_FAILED`, cảnh báo |
| Business Rules | BR-RCV-018, BR-RCV-001 |
| Permissions | Service account |
| Requirements | FR-RCV-016 |
| Acceptance Criteria | AC-RCV-025 |

### UC-RCV-011 — Hoàn tiền phục hồi

| Mục | Nội dung |
|---|---|
| Actors | System; Secondary: PAY, TKT |
| Trigger | Decline / REFUND_ONLY / expire với `REFUND` |
| Preconditions | Plan đã duyệt |
| Postconditions | Refund `SUCCEEDED`, vé `REVOKED`, `REFUNDED` |
| Main Flow | 1. PAY tạo refund type RECOVERY (idempotent). 2. TKT revoke. 3. Credit bồi hoàn. 4. Nhận `payment.refund.succeeded` |
| Alternative Flows | — |
| Exception Flows | 4a. `payment.refund.failed` → PAY retry; cảnh báo Operator/Accountant |
| Business Rules | BR-RCV-019 |
| Permissions | Service account |
| Requirements | FR-RCV-017 |
| Acceptance Criteria | AC-RCV-026 |

### UC-RCV-012 — Báo cáo & đóng sự cố

| Mục | Nội dung |
|---|---|
| Actors | Operator; đọc: Organizer, Accountant, Admin, Super Admin, Analyst |
| Trigger | Incident `RESOLVED` |
| Preconditions | Mọi booking đã giải quyết |
| Postconditions | Incident `CLOSED` |
| Main Flow | 1. Sinh báo cáo. 2. Nhập nguyên nhân, bài học. 3. Đóng |
| Alternative Flows | — |
| Exception Flows | 3a. Còn booking chưa giải quyết → 409 |
| Business Rules | BR-RCV-023, BR-RCV-024 |
| Permissions | PERM-RCV-019, PERM-RCV-020, PERM-RCV-022 |
| Requirements | FR-RCV-018 |
| Acceptance Criteria | AC-RCV-027, AC-RCV-028 |

### UC-RCV-013 — Hủy bỏ sự cố (báo nhầm)

| Mục | Nội dung |
|---|---|
| Actors | Operator |
| Trigger | Kiểm tra cho thấy khu vực vẫn sử dụng được |
| Preconditions | Incident `REPORTED/ASSESSING`, chưa có plan trình duyệt |
| Postconditions | Incident `DISMISSED`; ghế/vé trở lại trạng thái trước phong tỏa |
| Main Flow | 1. Nhập lý do. 2. Hệ thống gỡ `BLOCKED(INCIDENT)` → trạng thái trước (`AVAILABLE`/`SOLD`), mở khóa vé, supersede plan `DRAFT/SIMULATED` |
| Alternative Flows | — |
| Exception Flows | 2a. Gỡ khóa lỗi → retry idempotent |
| Business Rules | BR-RCV-002 |
| Permissions | PERM-RCV-004 |
| Requirements | FR-RCV-001 |
| Acceptance Criteria | AC-RCV-003 |

### UC-RCV-014 — Phân loại, phân công và theo dõi sự cố

| Mục | Nội dung |
|---|---|
| Actors | Primary: Operator; Secondary: Organizer, Venue Manager, Staff (người phối hợp), Admin/Analyst (xem dashboard) |
| Trigger | Incident mới xuất hiện trên SCR-RCV-011 hoặc assessment thay đổi mức độ gợi ý |
| Preconditions | Incident chưa `CLOSED`/`DISMISSED`; người dùng có PERM-RCV-023/024/025 trong scope |
| Postconditions | `type`, `scopeType`, `severity`, `assignee_user_id` được đặt; `incident_activities` có bản ghi tương ứng |
| Main Flow | 1. Operator mở dashboard sự cố (SCR-RCV-011), lọc "Chưa phân công". 2. Nhận incident (tự gán) hoặc gán cho Operator khác; thêm người phối hợp. 3. Trên SCR-RCV-003 xem `suggestedSeverity` và hồ sơ xử lý theo loại. 4. Chấp nhận hoặc ghi đè mức độ kèm lý do. 5. Mỗi bước tiến triển sinh mốc tự động; người tham gia ghi chú tiến độ |
| Alternative Flows | 3a. Phát hiện sai loại (ví dụ `SECTION_CLOSURE` thực ra chỉ vài ghế hỏng) → đổi `type`/`scopeType`, assessment chạy lại. 4a. Mức `CRITICAL` → hệ thống đề xuất tạm dừng bán (UC-RCV-015) |
| Exception Flows | 2a. Người được gán không đủ quyền → `422 RCV_ASSIGNEE_NOT_ELIGIBLE`. 3b. Plan đã trình duyệt → đổi loại bị chặn `409 RCV_CLASSIFICATION_LOCKED` |
| Business Rules | BR-RCV-026, BR-RCV-027, BR-RCV-028, BR-RCV-024 |
| Permissions | PERM-RCV-023, PERM-RCV-024, PERM-RCV-025, PERM-RCV-026 |
| Requirements | FR-RCV-019, FR-RCV-020 |
| Acceptance Criteria | AC-RCV-031, AC-RCV-032, AC-RCV-033 |

### UC-RCV-015 — Tạm dừng và mở lại bán vé do sự cố

| Mục | Nội dung |
|---|---|
| Actors | Primary: Operator; Secondary: Organizer, MOD-02 EVT |
| Trigger | Sự cố lan rộng hoặc hệ thống đề xuất (severity `CRITICAL`, phạm vi cả suất/sự kiện) |
| Preconditions | Performance `ON_SALE` (dừng) hoặc `SALES_PAUSED` do incident (mở lại) |
| Postconditions | `sales_pause_state=PAUSED`/`RESUMED`; MOD-02 đã đổi trạng thái bán |
| Main Flow | 1. Bấm "Tạm dừng bán" trên SCR-RCV-003, nhập lý do. 2. RCV gọi MOD-02 (idempotent). 3. Nhận `catalog.performance.sales_paused` → hiển thị "Đã tạm dừng". 4. Khi incident cho phép, bấm "Mở lại bán" |
| Alternative Flows | 4a. Còn incident khác giữ yêu cầu dừng trên cùng suất → nút mở lại disabled kèm danh sách incident |
| Exception Flows | 2a. Suất `IN_PROGRESS`/`SALES_CLOSED` → `409 RCV_SALES_PAUSE_NOT_APPLICABLE`. 2b. MOD-02 lỗi → `503`, thử lại |
| Business Rules | BR-RCV-029 |
| Permissions | PERM-RCV-027 |
| Requirements | FR-RCV-021 |
| Acceptance Criteria | AC-RCV-034 |

### UC-RCV-016 — Xử lý ghế hỏng và bàn giao bảo trì

| Mục | Nội dung |
|---|---|
| Actors | Primary: Venue Manager (báo cáo, bàn giao), Operator; Secondary: MOD-04 BKG |
| Trigger | Phát hiện ghế hỏng tại venue |
| Preconditions | Ghế thuộc suất chưa kết thúc |
| Postconditions | Ghế `MAINTENANCE`; khách của ghế đã được đổi chỗ hoặc hoàn tiền |
| Main Flow | 1. VM chọn ghế trên SCR-RCV-002, loại `SEAT_DAMAGE`. 2. Operator xác nhận → ghế `AVAILABLE` chuyển `MAINTENANCE`, ghế `SOLD` chuyển `BLOCKED (INCIDENT)`. 3. Luồng phục hồi chuẩn cho ghế đã bán (UC-RCV-002..011). 4. Booking giải quyết xong → "Bàn giao bảo trì" → `BLOCKED → MAINTENANCE` |
| Alternative Flows | 2a. Không có ghế đã bán → incident `RESOLVED` ngay. 2b. Báo nhầm → UC-RCV-013 (hoàn tác cả `MAINTENANCE`) |
| Exception Flows | 4a. Còn booking chưa giải quyết → `409 RCV_SEAT_NOT_RELEASABLE` |
| Business Rules | BR-RCV-030, BR-RCV-002 |
| Permissions | PERM-RCV-001, PERM-RCV-003, PERM-RCV-028 |
| Requirements | FR-RCV-022 |
| Acceptance Criteria | AC-RCV-035 |

### UC-RCV-017 — Xử lý thay đổi sân khấu và giảm sức chứa

| Mục | Nội dung |
|---|---|
| Actors | Primary: Organizer (báo cáo), Operator; Secondary: MOD-03 MAP |
| Trigger | Sân khấu dời/mở rộng hoặc yêu cầu giảm sức chứa |
| Preconditions | Suất chưa kết thúc |
| Postconditions | Tập ghế đóng được chốt, incident `ASSESSING` |
| Main Flow | 1. Organizer báo `CAPACITY_REDUCTION` (`newCapacity`) hoặc `STAGE_CHANGE` (ghế/hàng bị loại, ghế giảm tầm nhìn). 2. Hệ thống đề xuất tập ghế đóng (thuật toán A4). 3. Operator xem trên SCR-RCV-004 chế độ "Chọn ghế đóng", chỉnh tay. 4. Chốt và xác nhận → luồng phục hồi chuẩn |
| Alternative Flows | 1a. Ghế chỉ giảm tầm nhìn → offer tùy chọn, mặc định giữ ghế. 2a. Đủ ghế `AVAILABLE` để đóng → không khách nào bị ảnh hưởng |
| Exception Flows | 1b. `newCapacity` ≥ sức chứa hiện tại → `422 RCV_INVALID_SCOPE` |
| Business Rules | BR-RCV-031, BR-RCV-041 |
| Permissions | PERM-RCV-001, PERM-RCV-003, PERM-RCV-006 |
| Requirements | FR-RCV-023 |
| Acceptance Criteria | AC-RCV-036 |

### UC-RCV-018 — Đánh giá thay đổi sơ đồ sau mở bán

| Mục | Nội dung |
|---|---|
| Actors | Primary: System; Secondary: Organizer/Venue Manager (người yêu cầu), người duyệt thay đổi sơ đồ, Operator, MOD-03 MAP, MOD-01 |
| Trigger | `venue.seat_map_version.change_requested` |
| Preconditions | Suất đang dùng version cũ, đã có vé bán |
| Postconditions | Incident `SEAT_MAP_CHANGE` + assessment có diff; sau duyệt: phục hồi; bị từ chối: `DISMISSED` |
| Main Flow | 1. RCV nhận event, tạo incident, diff theo `seat_key`. 2. Người duyệt xem tác động trên SCR-RCV-012. 3. Change được duyệt (`identity.approval.approved`) → RCV xác nhận incident, phong tỏa ghế bị xóa/đổi hạng. 4. Luồng phục hồi chuẩn. 5. Không còn ghế bán bị xóa → thông báo sẵn sàng gắn lại version |
| Alternative Flows | 1a. Không có ghế bán bị ảnh hưởng → `REBIND_ALLOWED`, incident `RESOLVED` |
| Exception Flows | 3a. Change bị từ chối → `DISMISSED` (`CHANGE_REJECTED`), không có gì để hoàn tác |
| Business Rules | BR-RCV-032, BR-RCV-001 |
| Permissions | PERM-RCV-029, PERM-RCV-006 |
| Requirements | FR-RCV-024 |
| Acceptance Criteria | AC-RCV-037, AC-RCV-038 |

### UC-RCV-019 — Đổi địa điểm suất diễn

| Mục | Nội dung |
|---|---|
| Actors | Primary: Organizer, Operator; Secondary: Customer, MOD-02, MOD-04, MOD-09 |
| Trigger | Venue gốc không thể tổ chức |
| Preconditions | Suất đích đã tạo ở MOD-02, chưa mở bán công khai, có tồn kho ghế |
| Postconditions | Mọi khách có vé ở suất đích hoặc được hoàn tiền |
| Main Flow | 1. Organizer báo `VENUE_CHANGE` kèm `targetPerformanceId`, `tierMapping`. 2. Operator xác nhận, tạm dừng bán suất gốc. 3. Lập plan gán chéo suất, dry-run, duyệt. 4. Gửi offer (SCR-RCV-008 hiển thị venue mới, ghế mới). 5. Chấp nhận → đơn thay thế + vé mới; từ chối/hết hạn → hoàn tiền |
| Alternative Flows | 3a. Sức chứa mới thiếu → phần thiếu nhận offer `REFUND` |
| Exception Flows | 1a. Suất đích không hợp lệ → `422 RCV_TARGET_PERFORMANCE_INVALID` |
| Business Rules | BR-RCV-033, BR-RCV-001 |
| Permissions | PERM-RCV-001, PERM-RCV-006, PERM-RCV-017 |
| Requirements | FR-RCV-025 |
| Acceptance Criteria | AC-RCV-039 |

### UC-RCV-020 — Điều phối hoãn/hủy sự kiện và suất diễn

| Mục | Nội dung |
|---|---|
| Actors | Primary: System; Secondary: Customer, Operator, Accountant, MOD-02, MOD-08 |
| Trigger | `catalog.event.postponed`, `catalog.performance.postponed`, `catalog.event.cancelled`, `catalog.performance.cancelled` |
| Preconditions | Có vé hợp lệ |
| Postconditions | Hoãn: khách `KEPT` hoặc `REFUNDED`; hủy: lô hoàn tiền hoàn tất, bồi hoàn thêm (nếu có) đã chi |
| Main Flow | Hoãn: 1. Tạo incident `EVENT_POSTPONEMENT`. 2. Khi có lịch mới → offer `POSTPONEMENT_CHOICE`. 3. Khách chọn giữ vé hoặc hoàn tiền trên SCR-RCV-008. 4. Hết hạn → giữ vé. Hủy: 1. Tạo incident `*_CANCELLATION`. 2. Liên kết lô hoàn tiền MOD-08. 3. Theo dõi trên SCR-RCV-013. 4. Bồi hoàn thêm (plan `REFUND_ONLY` có duyệt). 5. Lô hoàn tất → `RESOLVED` |
| Alternative Flows | Hủy 2a. Chưa thấy lô sau thời gian chờ → Operator yêu cầu lô (API-RCV-034). Hoãn 3a. Khách đã tự hoàn trước → `NO_ACTION` |
| Exception Flows | Hủy 5a. Lô `COMPLETED_WITH_ERRORS` → incident không đóng tới khi xử lý xong |
| Business Rules | BR-RCV-034, BR-RCV-035, BR-RCV-042, BR-RCV-043 |
| Permissions | PERM-RCV-017, PERM-RCV-030, PERM-RCV-031 |
| Requirements | FR-RCV-026 |
| Acceptance Criteria | AC-RCV-040, AC-RCV-041 |

### UC-RCV-021 — Xử lý thanh toán thành công nhưng chưa có vé

| Mục | Nội dung |
|---|---|
| Actors | Primary: System; Secondary: Customer, Operator, MOD-08, MOD-04, MOD-09 |
| Trigger | `payment.payment.orphaned` |
| Preconditions | Payment `SUCCEEDED`, chưa có vé hợp lệ |
| Postconditions | Khách có vé (`FULFILLED`/`REISSUED`) hoặc được hoàn tiền (`REFUNDED`) |
| Main Flow | 1. Tạo/gộp incident `PAID_NO_TICKET` của suất. 2. Đơn `PAID` thiếu vé → yêu cầu phát hành vé. 3. Đơn hết hạn, ghế gốc còn trống → giữ bằng hold `RECOVERY`, hoàn tất, phát hành vé. 4. Ghế gốc mất → offer ghế cùng hạng hoặc hoàn tiền. 5. Thông báo kết quả, cập nhật support case nếu có |
| Alternative Flows | 3a. Ghế gốc bị giữ đúng lúc → sang bước 4 |
| Exception Flows | 1a. Event trùng → bỏ qua. 2a. Quá thời gian xử lý → hoàn tiền |
| Business Rules | BR-RCV-036 |
| Permissions | PERM-RCV-002, PERM-RCV-017; service account |
| Requirements | FR-RCV-027 |
| Acceptance Criteria | AC-RCV-042, AC-RCV-043 |

### UC-RCV-022 — Khắc phục sai lệch dữ liệu đặt vé

| Mục | Nội dung |
|---|---|
| Actors | Primary: Operator; Secondary: Accountant (duyệt hành động tiền), Customer, MOD-20 TTM |
| Trigger | `payment.reconciliation.discrepancy_found`, kết quả đối soát INV-002 của MOD-04, hoặc khiếu nại |
| Preconditions | Incident `BOOKING_DATA_MISMATCH` có affected booking với `discrepancy` |
| Postconditions | Mọi sai lệch `CORRECTED`/`REISSUED`/`REFUNDED`/`NO_ACTION` |
| Main Flow | 1. Operator mở SCR-RCV-014. 2. Xem chi tiết và timeline giao dịch (MOD-20). 3. Chọn hành động khắc phục. 4. Hành động không đổi ghế khách, không tiền → thực thi; đổi ghế → offer; tiền → approval request (Accountant). 5. Ghi `investigation_ref` khi có kết luận điều tra |
| Alternative Flows | 3a. Hai vé cùng ghế, một đã check-in → giữ vé đã check-in, vé kia nhận offer |
| Exception Flows | 3b. Hành động không hợp lệ → `422 RCV_CORRECTIVE_ACTION_NOT_ALLOWED` |
| Business Rules | BR-RCV-037, BR-RCV-001 |
| Permissions | PERM-RCV-032 |
| Requirements | FR-RCV-028 |
| Acceptance Criteria | AC-RCV-044 |

### UC-RCV-023 — Khách yêu cầu phương án khác và tính lại tăng dần

| Mục | Nội dung |
|---|---|
| Actors | Primary: Customer; Secondary: System (solver), Organizer/Accountant (khi vượt phạm vi đã duyệt) |
| Trigger | Khách bấm "Muốn phương án khác" trên SCR-RCV-008 |
| Preconditions | Offer `OFFERED`, trước hạn; booking còn lượt (`alternative_request_count < max`) |
| Postconditions | Offer cũ `DECLINED` (`ALTERNATIVE_REQUESTED`); offer mới `OFFERED` hoặc offer `REFUND` |
| Main Flow | 1. Khách chọn, có thể nêu lý do (muốn gần sân khấu hơn, cần ngồi cùng nhóm…). 2. Phát `recovery.offer.alternative_requested`, release ghế `RECOVERY_HOLD` của offer cũ. 3. Solver chạy lại cho các booking còn mở, cố định gán đã `ACCEPTED` và ghế của offer đang `OFFERED`. 4. Kết quả trong `approved_envelope` → plan revision, offer mới gửi ngay. 5. Khách nhận thông báo offer mới |
| Alternative Flows | 4a. Vượt phạm vi đã duyệt → plan con + approval request (UC-RCV-009, UC-RCV-005). 3a. Không còn ghế phù hợp → offer `REFUND` |
| Exception Flows | 1a. Hết lượt → `409 RCV_ALTERNATIVE_LIMIT`, giao diện chỉ còn Chấp nhận/Hoàn tiền |
| Business Rules | BR-RCV-038, BR-RCV-021 |
| Permissions | PERM-RCV-017 |
| Requirements | FR-RCV-014, FR-RCV-015 |
| Acceptance Criteria | AC-RCV-045, AC-RCV-046 |

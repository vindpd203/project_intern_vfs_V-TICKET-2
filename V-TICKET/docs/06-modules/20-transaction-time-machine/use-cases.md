# Use Cases — MOD-20 Transaction Time Machine (TTM)

> Danh mục toàn hệ thống: [use-case-catalog.md](../../04-requirements/use-case-catalog.md).

## 1. Sơ đồ tổng quan

```mermaid
flowchart LR
    OP["Operator"]
    AC["Accountant"]
    AD["Admin"]
    SA["Super Admin"]
    OR["Organizer / Analyst (đọc)"]
    U1(["UC-TTM-001 Tra cứu & timeline"])
    U2(["UC-TTM-002 Snapshot & tái dựng"])
    U3(["UC-TTM-003 So sánh trạng thái"])
    U4(["UC-TTM-004 Replay sandbox"])
    U5(["UC-TTM-005 RCA với trace"])
    U6(["UC-TTM-006 What-if"])
    U7(["UC-TTM-007 Đề xuất bù trừ"])
    U8(["UC-TTM-008 Duyệt bù trừ"])
    U9(["UC-TTM-009 Thực thi bù trừ"])
    U10(["UC-TTM-010 Lịch sử phục hồi & audit"])
    U11(["UC-TTM-011 Điều tra khiếu nại & báo cáo"])
    U12(["UC-TTM-012 Ngữ cảnh tại thời điểm"])
    U13(["UC-TTM-013 Đối chiếu xuyên module"])
    U14(["UC-TTM-014 Mô phỏng lại giao dịch"])
    OP --> U1 & U2 & U3 & U4 & U5 & U6 & U7 & U9 & U10
    AC --> U1 & U2 & U7 & U8 & U10
    AD --> U1 & U8 & U10
    SA --> U4 & U8 & U10
    OR --> U10
    OP --> U11 & U12 & U13 & U14
    AC --> U11 & U12 & U13
    AD --> U12
    SA --> U11 & U14
```

## 2. Chi tiết

### UC-TTM-001 — Tra cứu giao dịch & xem timeline

| Mục | Nội dung |
|---|---|
| Actors | Operator (primary), Accountant, Admin, Super Admin |
| Trigger | Khiếu nại "đã trừ tiền nhưng không có vé", cảnh báo bất thường, liên kết từ RCV |
| Preconditions | Có khóa tìm hẹp |
| Postconditions | Không đổi dữ liệu; audit ghi lượt tìm/xem |
| Main Flow | 1. Nhập `paymentId` (hoặc Event/Session/Seat/Booking ID — đặc tả v2) trên SCR-TTM-001. 2. Hệ thống trả aggregate liên quan + cờ bất thường. 3. Mở timeline (SCR-TTM-002) thấy chuỗi `booking.order.created → payment.payment.succeeded` nhưng thiếu `booking.order.paid`. 4. Mở trace của event cuối |
| Alternative Flows | 1a. Tìm theo `correlationId`/`traceId` |
| Exception Flows | 1b. Khóa quá rộng → 400. 2a. Ngoài scope → 404 `TTM_AGGREGATE_NOT_FOUND` |
| Business Rules | BR-TTM-009, BR-TTM-010, BR-TTM-016, BR-TTM-018 |
| Permissions | PERM-TTM-001, PERM-TTM-002 |
| Requirements | FR-TTM-001, FR-TTM-002 |
| Acceptance Criteria | AC-TTM-001, AC-TTM-002, AC-TTM-003, AC-TTM-004, AC-TTM-025, AC-TTM-026, AC-TTM-027 |

### UC-TTM-002 — Tạo snapshot & tái dựng trạng thái

| Mục | Nội dung |
|---|---|
| Actors | Operator, Accountant (tài chính), Admin, Super Admin; System (job snapshot) |
| Trigger | Cần biết trạng thái aggregate tại thời điểm T |
| Preconditions | Projector cho aggregate type đã đăng ký |
| Postconditions | Trạng thái hiển thị kèm hash và completeness |
| Main Flow | 1. Trên SCR-TTM-002 kéo thanh thời gian tới T. 2. Hệ thống tìm snapshot gần nhất, fold event. 3. Hiển thị state + `COMPLETE` |
| Alternative Flows | 2a. Operator tạo snapshot thủ công để tăng tốc lần sau |
| Exception Flows | 2b. Gap version → `INCOMPLETE`. 2c. T trước khi aggregate tồn tại → 404 |
| Business Rules | BR-TTM-010, BR-TTM-011, BR-TTM-012, BR-TTM-017 |
| Permissions | PERM-TTM-003, PERM-TTM-004, PERM-TTM-005 |
| Requirements | FR-TTM-003, FR-TTM-004 |
| Acceptance Criteria | AC-TTM-005, AC-TTM-006, AC-TTM-007, AC-TTM-042 |

### UC-TTM-003 — So sánh trạng thái

| Mục | Nội dung |
|---|---|
| Actors | Operator, Accountant, Admin, Super Admin |
| Trigger | Nghi ngờ read model lệch event log |
| Preconditions | — |
| Postconditions | Diff hiển thị |
| Main Flow | 1. Chọn aggregate, trái = tái dựng tại "now", phải = `CURRENT`. 2. Hệ thống diff. 3. Lệch → gợi ý tạo RCA/compensation |
| Alternative Flows | 1a. So sánh T1 vs T2 |
| Exception Flows | 1b. Khác aggregate type → 422 |
| Business Rules | BR-TTM-011 |
| Permissions | PERM-TTM-006 |
| Requirements | FR-TTM-005 |
| Acceptance Criteria | AC-TTM-008, AC-TTM-033 |

### UC-TTM-004 — Replay sự kiện trong sandbox

| Mục | Nội dung |
|---|---|
| Actors | Operator, Super Admin, Accountant (tài chính) |
| Trigger | Cần tái hiện nhiều aggregate (ví dụ toàn bộ ghế một suất diễn lúc 20:00–20:05 mở bán) |
| Preconditions | Trong giới hạn BR-TTM-013 |
| Postconditions | Phiên `COMPLETED`, read model sandbox truy vấn được |
| Main Flow | 1. Chọn scope + dải. 2. Hệ thống ước lượng số event, tạo phiên `CREATED`. 3. Worker chạy → `RUNNING` (tiến độ realtime). 4. `COMPLETED` |
| Alternative Flows | 3a. Hủy → `CANCELLED` |
| Exception Flows | 2a. Quá lớn → 422. 3b. Event version lạ / hết quota → `FAILED` |
| Business Rules | BR-TTM-002, BR-TTM-013, BR-TTM-014, BR-TTM-017 |
| Permissions | PERM-TTM-007, PERM-TTM-008 |
| Requirements | FR-TTM-006 |
| Acceptance Criteria | AC-TTM-009, AC-TTM-010, AC-TTM-011 |

### UC-TTM-005 — Phân tích nguyên nhân gốc với trace

| Mục | Nội dung |
|---|---|
| Actors | Operator, Super Admin |
| Trigger | Đã khoanh vùng giao dịch lỗi |
| Preconditions | Có timeline hoặc phiên replay |
| Postconditions | Findings lưu với bằng chứng |
| Main Flow | 1. Mở trace (SCR-TTM-005) thấy span gọi PAY timeout 30 s rồi retry. 2. Xem gợi ý bất thường. 3. Ghi RCA: category `TIMEOUT`, bằng chứng traceId + event sequence |
| Alternative Flows | 1a. Trace hết hạn → dùng event |
| Exception Flows | 3a. Thiếu bằng chứng → 422 |
| Business Rules | BR-TTM-005, BR-TTM-019 |
| Permissions | PERM-TTM-009, PERM-TTM-010 |
| Requirements | FR-TTM-007, FR-TTM-008 |
| Acceptance Criteria | AC-TTM-012, AC-TTM-013 |

### UC-TTM-006 — Mô phỏng phương án thay thế

| Mục | Nội dung |
|---|---|
| Actors | Operator, Super Admin, Analyst (phiên ẩn danh) |
| Trigger | Muốn biết tác động trước khi đề xuất bù trừ |
| Preconditions | Phiên replay `COMPLETED` |
| Postconditions | Kết quả what-if lưu, không lệnh production |
| Main Flow | 1. Thêm mutation "INSERT_EVENT booking.order.paid cho order X tại T". 2. Fold lại. 3. Xem diff + cảnh báo invariant |
| Alternative Flows | — |
| Exception Flows | 1a. Mutation không hợp lệ → 422 |
| Business Rules | BR-TTM-002, BR-TTM-015 |
| Permissions | PERM-TTM-011 |
| Requirements | FR-TTM-009 |
| Acceptance Criteria | AC-TTM-014 |

### UC-TTM-007 — Đề xuất giao dịch bù trừ

| Mục | Nội dung |
|---|---|
| Actors | Operator; Accountant (loại tài chính) |
| Trigger | RCA xác định cần sửa (ví dụ khách bị trừ tiền 2 lần) |
| Preconditions | Có bằng chứng |
| Postconditions | Compensation `PENDING_APPROVAL` |
| Main Flow | 1. Từ RCA bấm "Tạo bù trừ". 2. Chọn action `PAYMENT_REVERSAL` cho payment trùng, số tiền, lý do. 3. Hệ thống kiểm tra danh mục, số tiền ≤ gốc, `expectedVersion`. 4. Submit, tính người duyệt cần thiết |
| Alternative Flows | 4a. Lưu nháp `DRAFT` |
| Exception Flows | 3a. Vượt số gốc → 422. 3b. Action ngoài danh mục → 422 |
| Business Rules | BR-TTM-003, BR-TTM-005, BR-TTM-006, BR-TTM-007 |
| Permissions | PERM-TTM-012, PERM-TTM-015 |
| Requirements | FR-TTM-010 |
| Acceptance Criteria | AC-TTM-015, AC-TTM-018 |

### UC-TTM-008 — Phê duyệt giao dịch bù trừ

| Mục | Nội dung |
|---|---|
| Actors | Accountant (tài chính), Admin (phi tài chính), Super Admin (duyệt thứ hai) |
| Trigger | Compensation vào `PENDING_APPROVAL` |
| Preconditions | Người duyệt ≠ người tạo |
| Postconditions | `APPROVED` hoặc `REJECTED` |
| Main Flow | 1. Mở SCR-TTM-007 (hoặc hộp duyệt chung của engine phê duyệt MOD-01). 2. Xem bằng chứng, diff what-if (nếu có). 3. Ra quyết định tại engine phê duyệt MOD-01 (đặc tả v2 — BR-TTM-028). 4. TTM nhận `identity.approval.approved` khi đủ bước → `APPROVED` |
| Alternative Flows | 3a. Từ chối kèm lý do → `REJECTED` |
| Exception Flows | 3b. SoD vi phạm → 403 |
| Business Rules | BR-TTM-004, BR-TTM-007 |
| Permissions | PERM-TTM-013 |
| Requirements | FR-TTM-010 |
| Acceptance Criteria | AC-TTM-016, AC-TTM-024, AC-TTM-039 |

### UC-TTM-009 — Thực thi giao dịch bù trừ

| Mục | Nội dung |
|---|---|
| Actors | Operator; Secondary: PAY, TKT, BKG |
| Trigger | Compensation `APPROVED` |
| Preconditions | Người thực thi ≠ người duyệt |
| Postconditions | `COMPLETED` hoặc `FAILED` |
| Main Flow | 1. Bấm Thực thi. 2. Từng bước gọi API module sở hữu với idempotency key + expectedVersion. 3. Ghi kết quả bước. 4. `COMPLETED`, phát `ttm.compensation.executed` |
| Alternative Flows | 2a. Retry thủ công từ bước lỗi (≤ 3) |
| Exception Flows | 2b. Target đã đổi → bước lỗi `PRECONDITION_FAILED`, compensation `FAILED` |
| Business Rules | BR-TTM-003, BR-TTM-004, BR-TTM-006, BR-TTM-008 |
| Permissions | PERM-TTM-014 |
| Requirements | FR-TTM-010 |
| Acceptance Criteria | AC-TTM-017, AC-TTM-019 |

### UC-TTM-010 — Lịch sử phục hồi & audit trail

| Mục | Nội dung |
|---|---|
| Actors | Admin, Super Admin, Operator, Accountant; Organizer, Analyst (lịch sử, giới hạn) |
| Trigger | Kiểm toán định kỳ, điều tra lạm quyền |
| Preconditions | — |
| Postconditions | Mọi lượt xem/xuất/reveal được audit |
| Main Flow | 1. Mở SCR-TTM-008 xem incident + compensation theo tháng. 2. Mở SCR-TTM-009 lọc audit theo actor. 3. Xuất CSV (che PII) |
| Alternative Flows | 3a. Mở PII một bản ghi với lý do + caseRef |
| Exception Flows | 3b. Export quá lớn → 422 |
| Business Rules | BR-TTM-001, BR-TTM-009, BR-TTM-018 |
| Permissions | PERM-TTM-016, PERM-TTM-017, PERM-TTM-018, PERM-TTM-019 |
| Requirements | FR-TTM-011, FR-TTM-012 |
| Acceptance Criteria | AC-TTM-020, AC-TTM-021, AC-TTM-022, AC-TTM-023, AC-TTM-040, AC-TTM-041 |

### UC-TTM-011 — Điều tra khiếu nại giao dịch & xuất báo cáo (WF29, WF15)

| Mục | Nội dung |
|---|---|
| Actors | Operator (primary), Accountant (khiếu nại tài chính), Super Admin; Secondary: MOD-09 Support, MOD-12 RCV, MOD-08 PAY |
| Trigger | Support case khiếu nại "đã thanh toán nhưng không có vé" (MOD-09), hoặc `payment.payment.orphaned`, hoặc incident RCV |
| Preconditions | Có khóa giao dịch (orderId/paymentId/correlationId) hoặc tham chiếu nguồn |
| Postconditions | Hồ sơ `CONCLUDED` có RCA, bước lỗi, phạm vi; `ttm.investigation.completed` phát; báo cáo PDF/CSV; có thể kèm compensation đề xuất |
| Main Flow | 1. Operator mở SCR-TTM-010, tạo hồ sơ từ support case (hoặc mở hồ sơ hệ thống tự tạo). 2. Trên SCR-TTM-011 chạy phân tích bước lỗi → bước `ticket.ticket.issued` thất bại 2 lần (ví dụ đặc tả). 3. Kiểm tra ngữ cảnh ghế A12 tại 20:02:32 (facet HOLDER/SEAT_STATE) → ghế thuộc đúng đơn. 4. Phân tích phạm vi → 1 giao dịch. 5. Ghi RCA (category `EXTERNAL_PROVIDER`/`OTHER` tùy bằng chứng). 6. Đề xuất compensation `TICKET_ISSUE` (UC-TTM-007). 7. Kết luận, xuất báo cáo. 8. Khi compensation `COMPLETED` → đóng hồ sơ |
| Alternative Flows | 4a. Phạm vi ≥ ngưỡng → tạo sự cố ở MOD-12 thay vì bù trừ từng giao dịch. 2a. Vé đã được sử dụng (WF20) → mẫu CHECKIN chỉ ra lần check-in trước, kết luận không lỗi hệ thống. 3a. Cần xác nhận tái hiện → UC-TTM-014 |
| Exception Flows | 7a. Thiếu RCA → 422 `TTM_INVESTIGATION_INCOMPLETE`. 8a. Compensation chưa kết thúc → 409 `TTM_INVESTIGATION_OPEN_COMPENSATIONS` |
| Business Rules | BR-TTM-025, BR-TTM-026, BR-TTM-027, BR-TTM-005, BR-TTM-009 |
| Permissions | PERM-TTM-023, PERM-TTM-024, PERM-TTM-025, PERM-TTM-009, PERM-TTM-005 |
| Requirements | FR-TTM-017, FR-TTM-018, FR-TTM-019, FR-TTM-007 |
| Acceptance Criteria | AC-TTM-036, AC-TTM-037, AC-TTM-038, AC-TTM-043 |

### UC-TTM-012 — Xem ngữ cảnh tại thời điểm sự cố

| Mục | Nội dung |
|---|---|
| Actors | Operator, Admin, Super Admin; Accountant (facet PRICE/POLICY) |
| Trigger | Khách khiếu nại bị tính sai giá, hoặc tranh chấp "ai giữ ghế A12 lúc 20:00" |
| Preconditions | Projector BKG, PRC, EVT, MAP đã đăng ký |
| Postconditions | Không đổi dữ liệu; lượt xem audit |
| Main Flow | 1. Mở SCR-TTM-012, chọn ghế (suất diễn + nhãn ghế) hoặc đơn, chọn thời điểm. 2. Chọn facet. 3. Hệ thống trả trạng thái ghế, người giữ, giá đã snapshot, phiên bản sơ đồ, chính sách có hiệu lực, kèm nguồn và bằng chứng. 4. (Tùy chọn) đính vào hồ sơ điều tra |
| Alternative Flows | 3a. Facet thiếu snapshot → `DERIVED` hoặc `UNAVAILABLE` |
| Exception Flows | 3b. T trước khi đối tượng tồn tại → 404. 2a. Accountant chọn HOLDER → 403 |
| Business Rules | BR-TTM-021, BR-TTM-022, BR-TTM-009 |
| Permissions | PERM-TTM-005 |
| Requirements | FR-TTM-014 |
| Acceptance Criteria | AC-TTM-028, AC-TTM-029, AC-TTM-030 |

### UC-TTM-013 — Đối chiếu dữ liệu xuyên module (WF25)

| Mục | Nội dung |
|---|---|
| Actors | Accountant (primary, Finance Portal), Operator, Super Admin; Admin (đọc) |
| Trigger | Mục đối soát của MOD-08 (`payment.reconciliation.discrepancy_found`) cần truy nguyên nhân; kiểm tra định kỳ sau mở bán |
| Preconditions | Phạm vi hợp lệ (BR-TTM-023) |
| Postconditions | `consistency_checks` `COMPLETED`; không ghi dữ liệu module khác |
| Main Flow | 1. Từ mục đối soát PAY bấm "Truy vết" → SCR-TTM-013 với scope là các aggregate của mục. 2. Hệ thống chạy luật C1–C6. 3. Hiển thị sai lệch theo loại, mỗi dòng có link timeline. 4. Sai lệch tài chính: Accountant xử lý tiếp ở đối soát MOD-08; sai lệch khác: "Mở điều tra" (UC-TTM-011) |
| Alternative Flows | 1a. Operator chạy cho cả suất diễn sau mở bán |
| Exception Flows | 2a. Phạm vi quá rộng → 422. 2b. Query API module lỗi → `partial=true` |
| Business Rules | BR-TTM-023, BR-TTM-016 |
| Permissions | PERM-TTM-021, PERM-TTM-022 |
| Requirements | FR-TTM-015 |
| Acceptance Criteria | AC-TTM-031, AC-TTM-032 |

### UC-TTM-014 — Mô phỏng lại giao dịch trong môi trường cô lập

| Mục | Nội dung |
|---|---|
| Actors | Operator, Super Admin; Accountant (giao dịch tài chính) |
| Trigger | Cần xác nhận lỗi tái hiện được hoặc thử giả định bản sửa trước khi đề xuất bù trừ |
| Preconditions | Giao dịch có `correlationId`; adapter chạy lại của module có sẵn |
| Postconditions | Phiên `RESIMULATION` `COMPLETED`; 0 tác dụng phụ thật |
| Main Flow | 1. Từ hồ sơ điều tra bấm "Mô phỏng lại". 2. Hệ thống kiểm mọi port ra ngoài là stub. 3. Dựng trạng thái đầu giao dịch trong sandbox, chạy lại từng lệnh. 4. Hiển thị so sánh từng bước, `reproduced` |
| Alternative Flows | 1a. Chạy với `overrides` (ví dụ giả định phát hành vé thành công) — kết quả chỉ tham khảo |
| Exception Flows | 2a. Port thật → 422 `TTM_RESIMULATION_UNSAFE_PORT`. 3a. Bước không có adapter → `NOT_SUPPORTED` |
| Business Rules | BR-TTM-024, BR-TTM-002, BR-TTM-015 |
| Permissions | PERM-TTM-007, PERM-TTM-008 |
| Requirements | FR-TTM-016 |
| Acceptance Criteria | AC-TTM-034, AC-TTM-035 |

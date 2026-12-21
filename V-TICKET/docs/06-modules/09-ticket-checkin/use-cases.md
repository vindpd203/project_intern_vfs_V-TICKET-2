# Use Cases — MOD-09 Ticket Issuance & Check-in (TKT)

> 19 use case. Requirement `FR-TKT-NNN` cùng số với FEAT. Sequence chi tiết ở [workflows.md](workflows.md).

```mermaid
flowchart LR
    SYS["Hệ thống MOD-04 / MOD-08 / MOD-12"] --> U1["UC-TKT-001 Phát hành vé"]
    SYS --> U7["UC-TKT-007 Thu hồi vé"]
    CU["Customer"] --> U2["UC-TKT-002 Xem vé và QR"]
    CU --> U3["UC-TKT-003 Tải PDF"]
    CU --> U5["UC-TKT-005 Gửi yêu cầu chuyển nhượng"]
    CU --> U12["UC-TKT-012 Nhận hoặc từ chối chuyển nhượng"]
    CU --> U13["UC-TKT-013 Cập nhật người tham dự"]
    CU --> U14["UC-TKT-014 Yêu cầu hoàn vé"]
    CU --> U18["UC-TKT-018 Tạo yêu cầu hỗ trợ / khiếu nại"]
    CU --> U6["UC-TKT-006 Cấp lại vé"]
    CU --> U8["UC-TKT-008 Lịch sử sở hữu"]
    ST["Staff"] --> U4["UC-TKT-004 Soát vé và check-in"]
    ST --> U11["UC-TKT-011 Check-in offline (Phase 2 mở rộng)"]
    ST --> U15["UC-TKT-015 Check-in mã thủ công"]
    ST --> U16["UC-TKT-016 Ngoại lệ check-in có phê duyệt"]
    ORG["Organizer / Venue Manager"] --> U9["UC-TKT-009 Cổng và phân công"]
    ORG --> U10["UC-TKT-010 Thống kê check-in"]
    ORG --> U16
    ORG --> U17["UC-TKT-017 Giám sát cổng, điều phối, quét bất thường"]
    HD["Staff / Accountant / Operator xử lý hỗ trợ"] --> U19["UC-TKT-019 Xử lý, chuyển cấp, đóng yêu cầu hỗ trợ"]
    CU --> U19
    OP["Operator / Admin"] --> U6
    OP --> U7
    OP --> U10
    OP --> U17
```

## UC-TKT-001 — Phát hành vé tự động

| Mục | Nội dung |
|---|---|
| Actors | Hệ thống (consumer), Customer (nhận) |
| Trigger | `booking.order.paid` |
| Preconditions | Đơn `PAID`, ghế `SOLD` |
| Postconditions | Mỗi item một vé `ISSUED`; ownership `PURCHASE`; `ticket.ticket.issued` |
| Main Flow | 1. Nhận event → 2. Dedupe `eventId` → 3. TX tạo vé + ownership + outbox → 4. Thông báo + WS `ticket.status_changed` |
| Alternative | A1. Event lặp → bỏ qua. A2. Suất đã hủy → vẫn phát hành, chờ thu hồi |
| Exception | E1. Vi phạm unique ghế → alert `TKT_INVARIANT_VIOLATION`, không commit |
| Business Rules | BR-TKT-001, 002, 003, 005 |
| Permissions | Hệ thống |
| Requirements | FR-TKT-001 |
| AC | AC-TKT-001, AC-TKT-002 |

## UC-TKT-002 — Xem vé và mã QR

| Mục | Nội dung |
|---|---|
| Actors | Customer |
| Trigger | Mở SCR-TKT-002 |
| Preconditions | Vé `ISSUED` thuộc khách |
| Postconditions | App có token cho 3 giờ tới |
| Main Flow | 1. Mở vé → 2. Gọi API token → 3. Phase 2: hiển thị QR ký số tĩnh (BR-TKT-048); Phase 4 (`dynamic_qr_enabled`): QR đổi mỗi 60 s theo giờ server → 4. Xem hướng dẫn vào cửa (FEAT-TKT-016) |
| Alternative | A1. Mất mạng → dùng token đã tải. A2. Vé `CHECKED_IN` → hiển thị "Đã vào cửa lúc …", không QR |
| Exception | E1. Vé `VOIDED/REVOKED` → thông báo lý do, không QR |
| Business Rules | BR-TKT-006, 007, 026 |
| Permissions | PERM-TKT-001, PERM-TKT-004 |
| Requirements | FR-TKT-002 |
| AC | AC-TKT-003, AC-TKT-004, AC-TKT-033, AC-TKT-060 |

## UC-TKT-003 — Tải vé PDF

| Mục | Nội dung |
|---|---|
| Actors | Customer |
| Trigger | Bấm "Tải PDF" |
| Preconditions | Vé `ISSUED` |
| Postconditions | PDF với QR tĩnh `qr_version` hiện tại (nếu được phép) |
| Main Flow | 1. Yêu cầu → 2. Sinh token tĩnh → 3. Render → 4. Tải |
| Alternative | A1. QR tĩnh bị tắt → PDF không QR |
| Exception | E1. 429 khi vượt hạn mức |
| Business Rules | BR-TKT-008, 026 |
| Permissions | PERM-TKT-005 |
| Requirements | FR-TKT-003 |
| AC | AC-TKT-005 |

## UC-TKT-004 — Soát vé và check-in tại cổng

| Mục | Nội dung |
|---|---|
| Actors | Staff |
| Trigger | Quét QR tại SCR-TKT-005 |
| Preconditions | Assignment `ACTIVE`; trong cửa sổ check-in |
| Postconditions | `ACCEPTED`: vé `CHECKED_IN`; từ chối: chỉ ghi log |
| Main Flow | 1. Chọn ca/cổng → 2. Quét → 3. Server xác minh → 4. Cập nhật có điều kiện → 5. Màn hình xanh, tên che + ghế |
| Alternative | A1. Chế độ chỉ kiểm tra (VERIFY). A2. Ghế bị khóa do sự cố → xanh kèm cảnh báo vàng. A3. Gửi lại cùng `scanId` → kết quả cũ |
| Exception | E1. Đã check-in → đỏ, hiển thị cổng/giờ lần đầu. E2. Sai suất/cổng/ngoài giờ/QR cũ → đỏ với lý do. E3. Assignment hết hạn → 403 |
| Business Rules | BR-TKT-004, 009, 010, 011, 012, 013, 014, 020, 024, 028 |
| Permissions | PERM-TKT-011, PERM-TKT-012 |
| Requirements | FR-TKT-005, FR-TKT-006, FR-TKT-007 |
| AC | AC-TKT-008, AC-TKT-009, AC-TKT-010, AC-TKT-011, AC-TKT-012 |

## UC-TKT-005 — Chuyển nhượng vé

| Mục | Nội dung |
|---|---|
| Actors | Customer (người chuyển), Customer (người nhận), MOD-08 |
| Trigger | SCR-TKT-003 |
| Preconditions | BR-TKT-017 thỏa |
| Postconditions | (Cập nhật ADR-014) Vé `LOCKED(TRANSFER)`, `ticket_transfers PENDING`; phí đã thu; vé chỉ đổi chủ khi người nhận chấp nhận (UC-TKT-012) |
| Main Flow | 1. Nhập email + lời nhắn → 2. Xem người nhận (che) + phí + số lần còn lại + hạn chấp nhận → 3. Xác nhận → 4. Giữ phí (wallet hold, chốt khi người nhận chấp nhận — D6) → 5. TX khóa vé + tạo yêu cầu → 6. Notification Center thông báo người nhận |
| Alternative | A1. Miễn phí chuyển (tặng). A2. Người chuyển hủy yêu cầu khi còn `PENDING` (API-TKT-032) → vé `ISSUED`, nhả phí giữ |
| Exception | E1. Thiếu số dư. E2. Quá cutoff/số lần. E3. Người nhận không hợp lệ. E4. Lỗi sau giữ phí → nhả phí. E5. Hạng/loại vé không cho chuyển → `TKT_TRANSFER_NOT_ALLOWED` |
| Business Rules | BR-TKT-003, 017, 018, 027, 028, 033 |
| Permissions | PERM-TKT-006 |
| Requirements | FR-TKT-010 |
| AC | AC-TKT-018, AC-TKT-019, AC-TKT-020, AC-TKT-037, AC-TKT-040 |

## UC-TKT-006 — Cấp lại vé

| Mục | Nội dung |
|---|---|
| Actors | Customer (Phase 2 mở rộng), Operator, Admin (tranh chấp), MOD-12 |
| Trigger | Khách nghi lộ QR; support case; offer phục hồi `ACCEPTED` |
| Preconditions | BR-TKT-016 (và BR-TKT-023 nếu đổi ghế) |
| Postconditions | Vé cũ `VOIDED`, vé mới `ISSUED` |
| Main Flow | 1. Yêu cầu → 2. Xác nhận cảnh báo "QR/PDF cũ sẽ vô hiệu" → 3. TX void + issue (+ đổi ghế qua MOD-04) → 4. Hiển thị vé mới |
| Alternative | A1. MOD-12 gọi hàng loạt cho các khách đã chấp nhận |
| Exception | E1. Đã check-in. E2. Quá 3 lần. E3. Đổi ghế không có chấp thuận |
| Business Rules | BR-TKT-016, 023, 027, 028 |
| Permissions | PERM-TKT-007, PERM-TKT-008 |
| Requirements | FR-TKT-009 |
| AC | AC-TKT-016, AC-TKT-017 |

## UC-TKT-007 — Thu hồi vé

| Mục | Nội dung |
|---|---|
| Actors | Hệ thống (refund), Operator, Organizer, Admin |
| Trigger | `payment.refund.approved`; phát hiện gian lận/tranh chấp |
| Preconditions | Vé `ISSUED/LOCKED` |
| Postconditions | Vé `REVOKED`; ghế trả về theo chính sách (MOD-04) |
| Main Flow | 1. Xác định vé → 2. TX revoke + outbox, hoàn tiền theo WF16, trường hợp khác theo BR-TKT-027 → 3. Thông báo chủ vé |
| Alternative | A1. Vé đã check-in → `revoke_skipped` |
| Exception | E1. Staff gọi → 403. E2. Thiếu lý do → 400 |
| Business Rules | BR-TKT-015, 019, 024, 027 |
| Permissions | PERM-TKT-009 |
| Requirements | FR-TKT-008 |
| AC | AC-TKT-014, AC-TKT-015 |

## UC-TKT-008 — Xem lịch sử sở hữu

| Mục | Nội dung |
|---|---|
| Actors | Customer, Organizer, Operator, Admin |
| Trigger | Mở chi tiết vé / SCR-TKT-010 / SCR-TKT-011 |
| Preconditions | Quyền đọc trong scope |
| Postconditions | Read-only |
| Main Flow | 1. Chọn vé → 2. API trả chuỗi ownership theo `lineage_root_id` → 3. Hiển thị (che PII ngoài Own) |
| Alternative | A1. Organizer tìm theo `ticketRef`/mã đơn |
| Exception | E1. Ngoài scope → 404 |
| Business Rules | BR-TKT-003, 012 |
| Permissions | PERM-TKT-001, 002, 003, 010 |
| Requirements | FR-TKT-004 |
| AC | AC-TKT-006, AC-TKT-007 |

## UC-TKT-009 — Thiết lập cổng và phân công Staff

| Mục | Nội dung |
|---|---|
| Actors | Organizer, Venue Manager |
| Trigger | Chuẩn bị suất diễn |
| Preconditions | Địa điểm, suất diễn thuộc tổ chức |
| Postconditions | Cổng `ACTIVE`; assignment `ACTIVE` + role STAFF scope PERFORMANCE (MOD-01) |
| Main Flow | 1. Tạo/cập nhật cổng + section → 2. Phân công Staff theo suất/cổng → 3. Staff nhận thông báo |
| Alternative | A1. Thu hồi assignment khi Staff vắng |
| Exception | E1. Staff không thuộc tổ chức. E2. Trùng mã cổng |
| Business Rules | BR-TKT-011, 020, 021 |
| Permissions | PERM-TKT-014, PERM-TKT-015 |
| Requirements | FR-TKT-012 |
| AC | AC-TKT-023, AC-TKT-024 |

## UC-TKT-010 — Theo dõi thống kê check-in

| Mục | Nội dung |
|---|---|
| Actors | Organizer, Operator, Analyst, Venue Manager, Staff (cổng mình) |
| Trigger | Mở SCR-TKT-006 / SCR-TKT-007 |
| Preconditions | Quyền trong scope |
| Postconditions | Read-only |
| Main Flow | 1. Snapshot → 2. WS 5 s/lần → 3. Lọc theo cổng/khung giờ/lý do từ chối |
| Alternative | A1. Mất WS → poll |
| Exception | E1. Ngoài scope → 404 |
| Business Rules | BR-TKT-025 |
| Permissions | PERM-TKT-013, PERM-TKT-018 |
| Requirements | FR-TKT-011 |
| AC | AC-TKT-021, AC-TKT-022 |

## UC-TKT-011 — Check-in offline và đồng bộ (Phase 2 mở rộng)

| Mục | Nội dung |
|---|---|
| Actors | Staff, Operator |
| Trigger | Mất mạng tại cổng đã bật offline |
| Preconditions | Operator bật offline cho cổng; thiết bị có gói dữ liệu ≤ 30 phút |
| Postconditions | Lượt quét offline được đồng bộ; trùng được phát hiện |
| Main Flow | 1. Thiết bị phát hiện mất mạng → 2. Xác minh cục bộ → 3. Lưu lượt quét → 4. Có mạng → sync → 5. Server áp dụng theo `scannedAt` |
| Alternative | A1. Gói quá hạn → khóa quét |
| Exception | E1. Trùng → `REJECTED_DUPLICATE_OFFLINE` + alert |
| Business Rules | BR-TKT-022, 004 |
| Permissions | PERM-TKT-012, PERM-TKT-016 |
| Requirements | FR-TKT-007 |
| AC | AC-TKT-013 |

## UC-TKT-012 — Nhận hoặc từ chối chuyển nhượng

| Mục | Nội dung |
|---|---|
| Actors | Customer (người nhận), Customer (người chuyển — nhận thông báo), MOD-08 |
| Trigger | Thông báo `ticket.transfer.requested`; SCR-TKT-013 |
| Preconditions | Transfer `PENDING`, `now < expires_at`, người nhận đăng nhập là `to_user_id` |
| Postconditions | Chấp nhận: vé cũ `VOIDED`, vé mới `ISSUED` thuộc người nhận. Từ chối/hết hạn: vé `ISSUED` của người chuyển, phí hoàn |
| Main Flow | 1. Mở yêu cầu (sự kiện, suất, ghế, người chuyển che, lời nhắn, hạn) → 2. Chấp nhận → 3. TX VOID + ISSUE → 4. Vé xuất hiện trong "Vé của tôi", thông báo người chuyển |
| Alternative | A1. Từ chối kèm lý do tùy chọn. A2. Không phản hồi → job `EXPIRED` |
| Exception | E1. Đã hết hạn/đã bị hủy → 409 `TKT_TRANSFER_NOT_PENDING`. E2. Vé bị thu hồi khi đang chờ → transfer `FAILED` |
| Business Rules | BR-TKT-003, 018, 033 |
| Permissions | PERM-TKT-021 |
| Requirements | FR-TKT-010 |
| AC | AC-TKT-038, AC-TKT-039 |

## UC-TKT-013 — Cập nhật người tham dự

| Mục | Nội dung |
|---|---|
| Actors | Customer (chủ vé) |
| Trigger | SCR-TKT-002 (mục "Người tham dự") |
| Preconditions | Vé `ISSUED` thuộc khách; trước hạn chót sửa |
| Postconditions | `attendee_name`/`attendee_email` lưu; chủ sở hữu không đổi |
| Main Flow | 1. Chọn vé → 2. Nhập tên (email tùy chọn) → 3. Lưu → 4. PDF/thẻ vé hiển thị tên |
| Alternative | A1. Sự kiện yêu cầu tên người tham dự → app nhắc bổ sung trên thẻ vé |
| Exception | E1. Qua hạn chót → `TKT_ATTENDEE_EDIT_CLOSED`. E2. Vé không `ISSUED` → `TKT_TICKET_NOT_ACTIVE` |
| Business Rules | BR-TKT-029 |
| Permissions | PERM-TKT-019 |
| Requirements | FR-TKT-013 |
| AC | AC-TKT-027, AC-TKT-028 |

## UC-TKT-014 — Yêu cầu hoàn vé từ "Vé của tôi"

| Mục | Nội dung |
|---|---|
| Actors | Customer, MOD-08 |
| Trigger | Nút "Yêu cầu hoàn vé" trên SCR-TKT-002 |
| Preconditions | Vé thuộc khách |
| Postconditions | Khách được chuyển tới form hoàn tiền của MOD-08 (SCR-PAY-004) với `orderItemId`; vé không đổi cho tới khi refund `APPROVED` |
| Main Flow | 1. Bấm nút → 2. TKT kiểm tra điều kiện (API-TKT-028) → 3. Mở SCR-PAY-004 → 4. Khách gửi yêu cầu (API-PAY-008) → 5. Khi duyệt, UC-TKT-007 thu hồi vé |
| Alternative | — |
| Exception | E1. Không đủ điều kiện (`TICKET_LOCKED`, `TICKET_USED`, `NOT_ORIGINAL_BUYER`, `REFUND_IN_PROGRESS`) → hiển thị lý do, không mở form |
| Business Rules | BR-TKT-032 |
| Permissions | PERM-TKT-001; PERM-PAY-008 (MOD-08) |
| Requirements | FR-TKT-017 |
| AC | AC-TKT-035, AC-TKT-036 |

## UC-TKT-015 — Check-in bằng mã vé thủ công

| Mục | Nội dung |
|---|---|
| Actors | Staff |
| Trigger | QR không đọc được; SCR-TKT-015 |
| Preconditions | Assignment `ACTIVE`; thiết bị chưa bị khóa nhập mã |
| Postconditions | Vé `CHECKED_IN`, `checkins` `input_method=MANUAL` |
| Main Flow | 1. Nhập `ticketRef` → 2. Xem trước ghế, hạng, tên che → 3. Đối chiếu người vào → 4. Xác nhận → 5. Kết quả xanh/đỏ |
| Alternative | A1. Chỉ kiểm tra (không check-in) |
| Exception | E1. Mã sai → `REJECTED_INVALID_CODE`; 5 lần liên tiếp → khóa 5 phút. E2. Từ chối như quét QR (sai suất/cổng/đã dùng) → có thể chuyển UC-TKT-016 nếu lý do cho phép |
| Business Rules | BR-TKT-034, 004, 010, 020 |
| Permissions | PERM-TKT-022 |
| Requirements | FR-TKT-018 |
| AC | AC-TKT-041, AC-TKT-042 |

## UC-TKT-016 — Ngoại lệ check-in có phê duyệt

| Mục | Nội dung |
|---|---|
| Actors | Staff (yêu cầu), Organizer của sự kiện / Operator (duyệt), MOD-01 engine phê duyệt |
| Trigger | Lượt quét bị từ chối với lý do cho phép ngoại lệ |
| Preconditions | Lượt quét gốc ≤ 10 phút; lý do thuộc BR-TKT-035 |
| Postconditions | Duyệt: vé `CHECKED_IN` (`source=EXCEPTION`). Từ chối/hết hạn: vé không đổi, `ticket.checkin.rejected` |
| Main Flow | 1. Staff chọn "Yêu cầu ngoại lệ", nhập lý do, ghi chú, xác nhận giấy tờ → 2. Tạo approval request → 3. Người duyệt xem ở SCR-TKT-017 → 4. Duyệt → 5. Thực thi check-in nguyên tử → 6. Staff nhận kết quả realtime |
| Alternative | A1. Người duyệt từ chối kèm ghi chú |
| Exception | E1. Lý do không được phép → `TKT_EXCEPTION_NOT_ALLOWED`. E2. Hết hạn 15 phút → `EXPIRED`. E3. Vé đã vào ở cổng khác trước khi thực thi → `execution_result=REJECTED_ALREADY_CHECKED_IN` |
| Business Rules | BR-TKT-035, 004 |
| Permissions | PERM-TKT-023, PERM-TKT-024 |
| Requirements | FR-TKT-019 |
| AC | AC-TKT-043, AC-TKT-044 |

## UC-TKT-017 — Giám sát cổng, điều phối khách và quét bất thường

| Mục | Nội dung |
|---|---|
| Actors | Organizer, Operator, Staff (báo quá tải), Venue Manager (theo scope) |
| Trigger | WS `checkin.gate_load_alert` / `checkin.anomaly_detected`; SCR-TKT-007, SCR-TKT-018 |
| Preconditions | Suất trong cửa sổ check-in |
| Postconditions | Điều phối `ACTIVE` có thời hạn; cảnh báo bất thường được xác nhận/xử lý |
| Main Flow | 1. Xem tốc độ, % công suất, backlog từng cổng → 2. Nhận cảnh báo kèm cổng gợi ý → 3. Tạo điều phối khu → cổng đích, thời hạn, thông báo khách → 4. Theo dõi tải giảm → 5. Xem lịch sử xác thực/quét bất thường của vé nghi vấn → 6. Xác nhận/đóng cảnh báo |
| Alternative | A1. Staff báo quá tải thủ công. A2. Hủy điều phối sớm |
| Exception | E1. Cổng đích `INACTIVE` → `TKT_GATE_INACTIVE`. E2. Khu đã có điều phối `ACTIVE` → 409. E3. Operator xem lịch sử không có `supportCaseId` → `TKT_CASE_REQUIRED` |
| Business Rules | BR-TKT-025, 036, 037, 038, 039 |
| Permissions | PERM-TKT-013, PERM-TKT-025, PERM-TKT-026 |
| Requirements | FR-TKT-011, FR-TKT-020, FR-TKT-021 |
| AC | AC-TKT-046, AC-TKT-047, AC-TKT-048, AC-TKT-050, AC-TKT-051 |

## UC-TKT-018 — Tạo yêu cầu hỗ trợ / khiếu nại

| Mục | Nội dung |
|---|---|
| Actors | Customer; Staff (tạo hộ tại quầy) |
| Trigger | SCR-TKT-020 (từ trang vé/đơn hoặc trung tâm hỗ trợ) |
| Preconditions | Đăng nhập; đối tượng liên kết thuộc người yêu cầu |
| Postconditions | Case `NEW` có `caseNumber`, `priority`, hàng đợi; `support.case.created` |
| Main Flow | 1. Chọn loại → 2. Chọn đơn/vé/giao dịch liên quan → 3. Mô tả + tệp → 4. Gửi → 5. Định tuyến (Accountant / Staff / Operator) → 6. Xác nhận cho khách |
| Alternative | A1. Câu hỏi chung không cần liên kết |
| Exception | E1. Khiếu nại trùng → `TKT_SUPPORT_CASE_EXISTS` kèm case cũ. E2. Liên kết không thuộc khách → 404. E3. Tệp không hợp lệ → `TKT_ATTACHMENT_INVALID`. E4. Quá 5 case/ngày → `TKT_RATE_LIMITED` |
| Business Rules | BR-TKT-040, 041, 044 |
| Permissions | PERM-TKT-027 |
| Requirements | FR-TKT-022, FR-TKT-025 |
| AC | AC-TKT-052, AC-TKT-053, AC-TKT-057 |

## UC-TKT-019 — Xử lý, chuyển cấp, đóng và đánh giá yêu cầu hỗ trợ

| Mục | Nội dung |
|---|---|
| Actors | Staff (scope suất), Accountant (khiếu nại thanh toán), Operator, Admin (cấp 3), Customer |
| Trigger | Case trong hàng đợi; tin nhắn mới; job SLA |
| Preconditions | Người xử lý có quyền trong scope của case |
| Postconditions | Case `RESOLVED` có `resolutionCode` → `CLOSED`; đánh giá lưu |
| Main Flow | 1. Nhận case → 2. Xem ngữ cảnh (đơn, payment, refund, vé, lịch sử xác thực; timeline MOD-20 khi có) → 3. Trao đổi với khách, ghi chú nội bộ → 4. Thực hiện hành động ở module sở hữu (hoàn tiền MOD-08, cấp lại vé API-TKT-007) → 5. Giải quyết → 6. Khách đánh giá → 7. Tự đóng sau 7 ngày |
| Alternative | A1. Chờ khách (`WAITING_CUSTOMER`). A2. Chuyển cấp thủ công có lý do. A3. Khách mở lại trong thời hạn. A4. Khách rút yêu cầu khi `NEW`/`ASSIGNED` |
| Exception | E1. Gán ngoài scope → `TKT_ASSIGNEE_OUT_OF_SCOPE`. E2. Vượt cấp 3 → `TKT_ESCALATION_MAX_LEVEL`. E3. Mở lại sau hạn → `TKT_SUPPORT_REOPEN_EXPIRED` (tạo case mới liên kết). E4. Đánh giá lần hai → `TKT_SUPPORT_ALREADY_RATED` |
| Business Rules | BR-TKT-041, 042, 043, 044, 045 |
| Permissions | PERM-TKT-028, PERM-TKT-029, PERM-TKT-030, PERM-TKT-031, PERM-TKT-032, PERM-TKT-027 |
| Requirements | FR-TKT-023, FR-TKT-024, FR-TKT-026, FR-TKT-027 |
| AC | AC-TKT-054, AC-TKT-055, AC-TKT-056, AC-TKT-057, AC-TKT-058, AC-TKT-059 |

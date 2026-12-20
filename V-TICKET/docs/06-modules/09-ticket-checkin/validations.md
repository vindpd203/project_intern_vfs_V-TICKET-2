# Validations — MOD-09 Ticket Issuance & Check-in (TKT)

> Phân tầng: **FE** (Zod), **BE** (DTO/guard), **Business** (domain), **DB** (constraint). Lỗi định dạng: 400 `TKT_VALIDATION_FAILED` kèm `errors[]`.

## 1. Trường dữ liệu

| Field | Type | Required | Min | Max | Rule | Error Message |
|---|---|---|---|---|---|---|
| `token` (QR) | string | Có | 20 | 512 | Regex `^VT1\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$` | "Mã QR không hợp lệ" (Staff thấy "QR KHÔNG HỢP LỆ") |
| `scanId` | UUID | Có | — | — | UUID v4/v7, unique | "Thiếu mã lượt quét" |
| `gateId` | UUID | Có | — | — | Cổng `ACTIVE` của suất (sinh từ `venue_gates`, BR-TKT-047) hoặc cổng đích của điều phối `ACTIVE` (BR-TKT-037) | "Cổng không hợp lệ hoặc đã ngưng" |
| `deviceId` | string | Có | 8 | 64 | `[A-Za-z0-9-]` | "Thiết bị không hợp lệ" |
| `recipientEmail` | email | Có | 6 | 254 | RFC 5322 đơn giản hóa; ≠ email của chính user | "Email người nhận không hợp lệ" |
| `reason` (reissue khách) | enum | Có | — | — | `QR_COMPROMISED` | "Lý do không hợp lệ" |
| `reason` (reissue Ops) | enum | Có | — | — | `SUPPORT`, `RECOVERY_SEAT_CHANGE` | "Lý do không hợp lệ" |
| `supportCaseId` | string | Có (Ops) | 3 | 64 | — | "Cần mã hỗ trợ để thao tác" |
| `newPerformanceSeatId` | UUID | Khi đổi ghế | — | — | Cùng `performance_id`; ghế đang `RECOVERY_HOLD` do hold `RECOVERY` của MOD-12 | "Ghế mới không hợp lệ" |
| `recoveryOfferId` | UUID | Khi đổi ghế | — | — | Offer `ACCEPTED` hoặc hành động mặc định đã duyệt | "Khách chưa chấp nhận đổi ghế" |
| `reason` (revoke) | enum | Có | — | — | `FRAUD`, `DISPUTE` (thủ công) | "Lý do thu hồi không hợp lệ" |
| `note` (revoke) | string | Có | 10 | 500 | Không HTML | "Ghi chú từ 10 đến 500 ký tự" |
| `code` (gate) | string | Có | 1 | 16 | `^[A-Z0-9-]+$`, unique theo suất `(performance_id, code)`; mặc định lấy từ `venue_gates` | "Mã cổng chỉ gồm chữ in hoa, số, gạch ngang" |
| `name` (gate) | string | Có | 1 | 100 | — | "Tên cổng bắt buộc" |
| `allowedSectionIds` | UUID[] | Không | 0 | 200 | Thuộc seat map version của các suất dùng venue | "Khu không thuộc sơ đồ của địa điểm" |
| `userId` (assignment) | UUID | Có | — | — | Thành viên tổ chức, không bị khóa | "Người dùng không thuộc tổ chức" |
| `count` (qr-tokens) | integer | Không | 1 | 180 | — | "count từ 1 đến 180" |
| `scans` (offline-sync) | array | Có | 1 | 500 | `scannedAt` ≤ `receivedAt` + 60 s | "Dữ liệu đồng bộ không hợp lệ" |
| `attendeeName` | string | Có (khi `attendee_name_required`) | 2 | 100 | Chữ, khoảng trắng, `.'-`; trim; không HTML | "Tên người tham dự từ 2 đến 100 ký tự" |
| `attendeeEmail` | email | Không | 6 | 254 | RFC 5322 đơn giản hóa | "Email người tham dự không hợp lệ" |
| `message` (lời nhắn chuyển/tặng) | string | Không | 0 | 200 | Không HTML, không URL | "Lời nhắn tối đa 200 ký tự" |
| `reason` (từ chối chuyển nhượng) | string | Không | 0 | 200 | Không HTML | "Lý do tối đa 200 ký tự" |
| `ticketRef` (nhập thủ công) | string | Có | 26 | 32 | Base32 26 ký tự (`ticket_ref`), không phân biệt hoa thường; bỏ khoảng trắng/gạch ngang trước khi so khớp | "Mã vé không hợp lệ" |
| `confirm` (nhập thủ công) | boolean | Có | — | — | `false` = xem trước, `true` = check-in | "Thiếu bước xác nhận" |
| `reasonCode` (ngoại lệ) | enum | Có | — | — | `OUTSIDE_WINDOW`, `WRONG_GATE`, `QR_UNREADABLE`; `EXPIRED_TOKEN`, `OLD_VERSION` chỉ khi QR động bật (Phase 4); phải khớp lý do từ chối của lượt quét gốc | "Lý do ngoại lệ không được phép" |
| `note` (ngoại lệ) | string | Có | 10 | 500 | Không HTML | "Ghi chú từ 10 đến 500 ký tự" |
| `idDocumentChecked` | boolean | Có khi `QR_UNREADABLE` | — | — | Phải `true` với `QR_UNREADABLE` | "Cần xác nhận đã kiểm tra giấy tờ" |
| `capacityPerMinute` (gate) | integer | Không | 1 | 600 | — | "Công suất từ 1 đến 600 lượt/phút" |
| `fromGateId`, `toGateId` (điều phối) | UUID | Có | — | — | Cùng suất, khác nhau, cổng đích `ACTIVE` | "Cổng điều phối không hợp lệ" |
| `sectionIds` (điều phối) | UUID[] | Có | 1 | 50 | Khu đang được phép ở cổng nguồn; chưa có điều phối `ACTIVE` khác | "Khu điều phối không hợp lệ" |
| `validMinutes` (điều phối) | integer | Có | 5 | 120 | — | "Thời hạn điều phối từ 5 đến 120 phút" |
| `message` (điều phối) | string | Không | 0 | 200 | Không HTML | "Thông điệp tối đa 200 ký tự" |
| `category` (support) | enum | Có | — | — | `PAYMENT_COMPLAINT`, `TICKET_COMPLAINT`, `TRANSFER_COMPLAINT`, `REFUND_QUESTION`, `CHECKIN_ISSUE`, `ACCOUNT`, `EVENT_INFO`, `OTHER` | "Vui lòng chọn loại yêu cầu" |
| `subject` (support) | string | Có | 5 | 150 | Không HTML | "Tiêu đề từ 5 đến 150 ký tự" |
| `description` (support) | string | Có | 20 | 5000 | Không HTML | "Mô tả từ 20 đến 5.000 ký tự" |
| `links` (support) | `{type, id}`[] | Có với khiếu nại | 1 | 5 | `type` ∈ `ORDER`, `PAYMENT`, `REFUND`, `TICKET`, `TRANSFER`; đối tượng thuộc người yêu cầu | "Cần liên kết đơn/vé liên quan" |
| `body` (tin nhắn support) | string | Có | 1 | 5000 | Không HTML; `clientMessageId` UUID để chống gửi trùng | "Nội dung từ 1 đến 5.000 ký tự" |
| `visibility` | enum | Có | — | — | `PUBLIC`; `INTERNAL` chỉ cho người xử lý | "Không được gửi ghi chú nội bộ" |
| Tệp đính kèm | file | Không | 1 B | 5 MB | JPG/PNG/PDF theo magic bytes; ≤ 10 tệp/case | "Tệp không hợp lệ hoặc quá lớn" |
| `rating` | integer | Có | 1 | 5 | Case `RESOLVED`/`CLOSED` trong thời hạn; một lần | "Điểm đánh giá từ 1 đến 5" |
| `comment` (đánh giá) | string | Không | 0 | 1000 | Không HTML | "Nhận xét tối đa 1.000 ký tự" |
| `reason` (chuyển cấp / mở lại) | string | Có | 10 | 500 | Không HTML | "Lý do từ 10 đến 500 ký tự" |
| `resolutionCode` | enum | Có khi giải quyết | — | — | `REFUNDED`, `TICKET_REISSUED`, `COMPENSATED`, `NO_FAULT_FOUND`, `REFERRED_TO_DISPUTE`, `OTHER` | "Cần chọn kết quả xử lý" |

## 2. Phân tầng theo thao tác

| Thao tác | Frontend | Backend | Business | Database |
|---|---|---|---|---|
| Phát hành | — | Schema event | Đơn `PAID`, items cùng suất | Partial unique `order_item_id`, `performance_seat_id` |
| Lấy QR | Ẩn khi vé không `ISSUED` | Rate limit 30/giờ/vé | Vé `ISSUED`, khóa `ACTIVE` | — |
| Check-in | Chống quét lặp 3 s, kiểm tra regex | Guard Assigned, rate limit 120/phút/thiết bị | Chữ ký, `kid`, version, cửa sổ thời gian, suất, cổng, trạng thái | `UPDATE … WHERE status='ISSUED'`; partial unique `checkins ACCEPTED`; unique `scan_id` |
| Chuyển nhượng | Email, checkbox xác nhận | Idempotency-Key, rate limit tra người nhận | Policy, cutoff, số lần, người nhận hợp lệ, vé `ISSUED` | Unique `ticket_ownerships.transfer_id`; partial unique ghế (VOID trước INSERT trong cùng TX) |
| Cấp lại | Hộp xác nhận | Idempotency-Key | Số lần, chưa check-in, chưa bắt đầu, chấp thuận đổi ghế | Unique `replaces_ticket_id`; partial unique ghế |
| Thu hồi | Lý do bắt buộc | Permission + scope | Trạng thái `ISSUED/LOCKED` | CHECK `revoke_reason` khi `REVOKED` |
| Cổng / phân công | Regex mã, chọn section | Permission + scope | Thành viên tổ chức, thời hạn | Unique `(performance_id, code)`; partial unique assignment ACTIVE |
| Người tham dự | Ẩn khi qua hạn chót | Owner guard | Vé `ISSUED`, trước hạn chót (BR-TKT-029) | CHECK độ dài cột |
| Chấp nhận / từ chối chuyển | Nút theo trạng thái | Idempotency-Key, người nhận = `to_user_id` | Transfer `PENDING`, chưa hết hạn (BR-TKT-033) | Partial unique transfer `PENDING`/vé; `UPDATE … WHERE status='PENDING'` |
| Check-in thủ công | Hai bước xem trước/xác nhận | Guard Assigned, 20/phút/thiết bị, khóa sau 5 lần sai | Như check-in QR (BR-TKT-034) | Như check-in |
| Ngoại lệ check-in | Chỉ hiện khi lý do cho phép | Guard Assigned; người duyệt ≠ người yêu cầu (engine MOD-01) | Lý do được phép, trong 10 phút (BR-TKT-035) | Partial unique ngoại lệ chờ/vé; unique `approval_request_id` |
| Điều phối cổng | Chọn khu từ cổng nguồn | Permission + scope sự kiện | Cổng đích `ACTIVE`, một điều phối/khu (BR-TKT-037) | CHECK `from_gate_id <> to_gate_id`; khóa `FOR UPDATE` |
| Tạo case hỗ trợ | Bắt buộc liên kết với khiếu nại | Rate limit 5 case/ngày/khách; tệp kiểm magic bytes | Đối tượng thuộc khách, chưa có khiếu nại mở (BR-TKT-040) | Partial unique `(primary_link_type, primary_link_id)` khi đang mở |
| Xử lý case | Ẩn hành động ngoài quyền | Permission + scope (hàng đợi, tổ chức, suất) | Chuyển trạng thái hợp lệ (state-machine §9), chuyển cấp ≤ 3 | `version` (optimistic lock); `support_messages` chỉ INSERT |

# Test Cases — MOD-09 Ticket Issuance & Check-in (TKT)

> **Dự kiến — chưa thực thi.** Cột "Kết quả" để trống tới khi có bằng chứng. Công cụ: Jest, Jest + Testcontainers PostgreSQL, Playwright (mobile viewport cho Staff app), k6 (MOD-13).
> Sau mỗi suite integration: chạy truy vấn kiểm INV-002 (không trùng ở mọi commit, đủ vé sau khi phát hành xong) và INV-006 (≤ 1 `ACCEPTED`/vé).

## Thống kê

| Loại | Số TC |
|---|---|
| Positive | 25 |
| Negative | 21 |
| Boundary | 10 |
| Permission | 8 |
| Business rule | 12 |
| Integration | 12 |
| Concurrency | 6 |
| Recovery | 7 |
| Performance | 3 |
| **Tổng** | **104** |

## Danh sách

| TC | Loại | Tiêu đề | Tiền điều kiện | Bước | Kết quả mong đợi | Liên kết | Kết quả |
|---|---|---|---|---|---|---|---|
| TC-TKT-001 | Positive | Phát hành cho 3 ghế, lặp fixture với 1 ghế và 2 vé cùng khu đứng | Đơn PAID 3 item | Phát `booking.order.paid` | 3 vé ISSUED, owner = người mua, 3 ownership PURCHASE, 3 `ticket.ticket.issued`. Phát lại không tăng số vé. Fixture có item thiếu hoặc thừa cả hai định danh phải rollback toàn lô, ghi bất thường WF15 | FEAT-TKT-001, BR-TKT-001, AC-TKT-001 | |
| TC-TKT-002 | Positive | Lấy token QR và xác minh chữ ký | Vé ISSUED | GET qr-tokens count=5; giải mã payload; verify bằng public key `kid` | 5 token hợp lệ; payload chỉ có r, p, v, t, k; không PII | FEAT-TKT-002, BR-TKT-006, AC-TKT-003 | |
| TC-TKT-003 | Positive | Tải PDF | Vé ISSUED, static QR bật | GET pdf | 200 PDF; QR tĩnh `t=0`, `v` = qr_version; audit ghi tải | FEAT-TKT-003, AC-TKT-005 | |
| TC-TKT-004 | Positive | Verify vé hợp lệ | Staff được phân công, trong cửa sổ | POST verify | `VALID`; vé vẫn ISSUED; 1 dòng `checkins` action VERIFY | FEAT-TKT-005, AC-TKT-008 | |
| TC-TKT-005 | Positive | Check-in thành công | Như trên | POST checkins | `ACCEPTED`; vé CHECKED_IN; `ticket.ticket.checked_in` | FEAT-TKT-006, AC-TKT-010 | |
| TC-TKT-006 | Positive | Chuyển nhượng thành công | Vé ISSUED, trước 30 h, ví đủ phí | POST transfers → người nhận POST accept (API-TKT-030) | Sau request: vé LOCKED (TRANSFER), transfer PENDING; sau accept: vé cũ VOIDED (TRANSFER); vé mới ISSUED của người nhận, `transfer_count`=1; ownership mở duy nhất | FEAT-TKT-010, BR-TKT-003, AC-TKT-018 | |
| TC-TKT-007 | Positive | Khách cấp lại vé | Vé ISSUED, reissue_count 0 | POST reissue | Vé cũ VOIDED; vé mới ISSUED cùng ghế, ticketRef mới, reissue_count 1 | FEAT-TKT-009, BR-TKT-016, AC-TKT-016 | |
| TC-TKT-008 | Positive | Thu hồi khi refund duyệt | Vé ISSUED | Phát `payment.refund.approved` | Vé REVOKED (REFUND); BKG chờ đủ điều kiện WF16 trước khi nhả tồn | FEAT-TKT-008, BR-TKT-019, AC-TKT-014 | |
| TC-TKT-009 | Positive | Tạo cổng và phân công Staff | Organizer, venue của tổ chức có `venue_gates` | Đồng bộ cổng cho suất P (API-TKT-037), cấu hình G1 (khu A, B) (API-TKT-016) → phân công Staff S cho suất P cổng G1 | Gate ACTIVE thuộc suất P, liên kết `venue_gate_id`; assignment ACTIVE `valid_until` = end + 24 h; MOD-01 có role STAFF scope PERFORMANCE | FEAT-TKT-012, AC-TKT-023, AC-TKT-024, AC-TKT-049 | |
| TC-TKT-010 | Positive | Thống kê cập nhật sau check-in | Dashboard mở, WS kết nối | Check-in 10 vé ở 2 cổng | WS `checkin.stats_updated` trong ≤ 5 s; byGate đúng; không PII trong payload | FEAT-TKT-011, BR-TKT-025, AC-TKT-021 | |
| TC-TKT-011 | Positive | Lịch sử sở hữu | Vé đã chuyển 1 lần | Organizer GET ownerships | 2 dòng (PURCHASE, TRANSFER), tên che | FEAT-TKT-004, AC-TKT-007 | |
| TC-TKT-012 | Negative | Check-in vé đã dùng | Vé CHECKED_IN tại G2 | Quét lại ở G1 | `REJECTED_ALREADY_CHECKED_IN` + firstCheckin G2 | BR-TKT-004, BR-TKT-013, AC-TKT-012 | |
| TC-TKT-013 | Negative | Verify vé REVOKED / LOCKED | Vé REVOKED; vé khác LOCKED | Quét | `REJECTED_REVOKED`; `REJECTED_LOCKED` | BR-TKT-013, BR-TKT-028, EC-TKT-014 | |
| TC-TKT-014 | Negative | QR cũ sau cấp lại | Vé đã reissue | Quét QR tĩnh và token động của vé cũ | `REJECTED_VOIDED` | BR-TKT-008, EC-TKT-003, AC-TKT-005, AC-TKT-016 | |
| TC-TKT-015 | Negative | QR bị sửa / chữ ký sai / kid lạ | — | Sửa 1 ký tự payload; ký bằng khóa khác; kid không tồn tại | `REJECTED_INVALID_TOKEN` cả 3 | BR-TKT-006, BR-TKT-009, AC-TKT-003 | |
| TC-TKT-016 | Negative | Sai suất diễn | Staff phân công suất S1 | Quét vé suất S2 (cùng sự kiện) | `REJECTED_WRONG_PERFORMANCE` | AC-TKT-009 | |
| TC-TKT-017 | Negative | Sai cổng | G1 chỉ cho khu A | Quét vé khu C tại G1 | `REJECTED_WRONG_GATE` | BR-TKT-020, AC-TKT-009, AC-TKT-023 | |
| TC-TKT-018 | Negative | Ngoài cửa sổ check-in | Giờ diễn 20:00 | Quét lúc 17:30 | `REJECTED_OUTSIDE_WINDOW` | BR-TKT-010, AC-TKT-009 | |
| TC-TKT-019 | Negative | Chuyển cho chính mình / email không tồn tại / chưa xác thực | — | 3 request | 422 `TKT_RECIPIENT_INVALID` với cùng thông điệp chung | BR-TKT-017, EC-TKT-010 | |
| TC-TKT-020 | Negative | Chuyển vé LOCKED | Vé LOCKED (`lock_reason=RECOVERY`) | POST transfers | 409 `TKT_TICKET_LOCKED`; không thu phí | BR-TKT-028, AC-TKT-019 | |
| TC-TKT-021 | Negative | Cấp lại vé đã check-in | Vé CHECKED_IN | POST reissue | 409 `TKT_TICKET_ALREADY_USED` | BR-TKT-016, AC-TKT-017 | |
| TC-TKT-022 | Negative | PDF khi tắt QR tĩnh | `static_qr_enabled=false` | GET pdf; quét token `t=0` tự tạo | PDF không có QR; token tĩnh bị `REJECTED_EXPIRED_TOKEN` | BR-TKT-008, AC-TKT-005 | |
| TC-TKT-058 | Negative | Rate limit | Thiết bị Staff; khách | 121 quét/phút; 11 PDF/giờ; 31 lần lấy token/giờ | Lượt vượt → 429 `TKT_RATE_LIMITED` | BR-TKT-026 | |
| TC-TKT-023 | Boundary | Dung sai cửa sổ QR | Đồng hồ giả lập; token cửa sổ w | Quét ở w, w+1, w+2, w−2 | Hợp lệ / hợp lệ / hết hạn / hết hạn; app có lệch đồng hồ 90 s vẫn hiển thị token đúng nhờ `serverTime` | BR-TKT-007, EC-TKT-002, EC-TKT-007, AC-TKT-004 | |
| TC-TKT-024 | Boundary | Biên cửa sổ check-in | Giờ diễn 20:00 | Quét 17:59:59, 18:00:00, 23:00:00, 23:00:01 | Từ chối / OK / OK / từ chối | BR-TKT-010 | |
| TC-TKT-025 | Boundary | Biên cutoff chuyển nhượng | Giờ diễn T | Chuyển lúc T−24h−1s và T−24h+1s | OK / 422 `TKT_TRANSFER_CUTOFF_PASSED` | BR-TKT-017, AC-TKT-019 | |
| TC-TKT-026 | Boundary | Biên số lần chuyển | Chuỗi vé đã chuyển 1 lần | Chuyển lần 2, rồi lần 3 | OK / 422 `TKT_TRANSFER_LIMIT_EXCEEDED` | BR-TKT-017, AC-TKT-019 | |
| TC-TKT-027 | Boundary | Biên số lần cấp lại | reissue_count 2 | Cấp lại lần 3, rồi lần 4 | OK / 422 `TKT_REISSUE_LIMIT_EXCEEDED`; Operator vẫn cấp lại được | BR-TKT-016, EC-TKT-017, AC-TKT-017 | |
| TC-TKT-028 | Boundary | Biên hiệu lực assignment | `valid_until` = end + 24 h | Quét tại `valid_until − 1 s` và `+1 s`; Organizer thu hồi rồi quét | OK / 403 / 403 | BR-TKT-011, BR-TKT-021, EC-TKT-006, AC-TKT-011, AC-TKT-024 | |
| TC-TKT-029 | Permission | Customer xem vé người khác | 2 khách | A GET vé của B | 404 `TKT_NOT_FOUND` | PERM-TKT-001, AC-TKT-006 | |
| TC-TKT-030 | Permission | Staff không được phân công | Staff có assignment suất S1 | Check-in vé suất S2 bằng gateId của S2 | 403 `TKT_ASSIGNMENT_INACTIVE` | BR-TKT-011, AC-TKT-011 | |
| TC-TKT-031 | Permission | Staff cố thu hồi / cấp lại | Staff | POST revoke, POST reissue (Ops) | 403 (SOD-05) | PERM-TKT-008, PERM-TKT-009, AC-TKT-015 | |
| TC-TKT-032 | Permission | Organizer xem vé tổ chức khác | Organizer X | GET tickets của suất thuộc Y | 404 `TKT_NOT_FOUND` | PERM-TKT-002 | |
| TC-TKT-033 | Permission | Analyst chỉ dữ liệu tổng hợp | Analyst tổ chức | GET checkin-stats; GET danh sách vé | 200 không PII / 403 | PERM-TKT-013, BR-TKT-025, AC-TKT-022 | |
| TC-TKT-034 | Permission | Không có đường tạo vé thủ công; khóa ký | Admin, Super Admin | Tìm route POST tạo vé; Admin rotate key; Super Admin rotate key | Không tồn tại route / 403 / 200 | BR-TKT-001, PERM-TKT-017 | |
| TC-TKT-035 | Business rule | Che PII trong verify | Vé chủ "Nguyễn Văn An" | Staff verify | `ownerMasked` = "Ng*** V** A"; không email/phone trong response | BR-TKT-012, AC-TKT-007, AC-TKT-008 | |
| TC-TKT-036 | Business rule | Ghi log mọi lượt quét | — | 1 verify hợp lệ, 1 check-in, 1 quét QR giả | 3 dòng `checkins` với action/result tương ứng | BR-TKT-014 | |
| TC-TKT-037 | Business rule | Suất hủy chặn check-in | `catalog.performance.cancelled` | Quét vé ISSUED của suất | `REJECTED_PERFORMANCE_CANCELLED` | BR-TKT-024 | |
| TC-TKT-038 | Business rule | Ghế bị khóa do sự cố | Ghế SOLD → BLOCKED (MOD-12) | Check-in | `ACCEPTED` + `warning: SEAT_BLOCKED_INCIDENT` | EC-TKT-015 | |
| TC-TKT-039 | Business rule | Thu hồi thủ công cần lý do và là terminal | Operator | Revoke không note; revoke có note; gọi lại revoke; tìm cách đưa về ISSUED | 400 / 200 REVOKED / 200 idempotent / không có đường | BR-TKT-015, AC-TKT-015 | |
| TC-TKT-040 | Business rule | Kiểm INV-002 sau chuỗi thao tác | Seed 100 vé | Chạy ngẫu nhiên phát hành, chuyển, cấp lại, thu hồi, đổi ghế | Truy vấn INV-002 trả 0 dòng | BR-TKT-002, AC-TKT-026 | |
| TC-TKT-041 | Business rule | INV-007 sau chuyển nhượng | Vé đã chuyển 2 lần | Đếm ownership mở theo vé | Đúng 1/vé hợp lệ; `owner_user_id` NOT NULL | BR-TKT-003, AC-TKT-018 | |
| TC-TKT-042 | Integration | E2E thanh toán → vé hiển thị | Seed suất diễn | Playwright: mua 2 vé bằng ví → mở "Vé của tôi" | 2 vé ISSUED hiển thị; QR render | FEAT-TKT-001, AC-TKT-001 | |
| TC-TKT-043 | Integration | Tách thu hồi và quyết định tồn kho theo WF16 | refund_returns_inventory=true | Đảo thứ tự thông báo, lặp approved, giả lập lỗi ghi outbox | Rollback khi lỗi ghi vé. Không nhả khi chưa xác nhận thu hồi. Chỉ một lần cập nhật tồn khi đạt mốc PO duyệt (DM-OPEN-02, chưa nghiệm thu) | BR-TKT-027, BR-TKT-002, AC-TKT-014 | |
| TC-TKT-044 | Integration | Chuyển nhượng thu phí qua MOD-08 | Ví người chuyển 100.000 | POST transfers → người nhận accept | MOD-08 `wallet_holds` phí với `transferId` lúc tạo yêu cầu; khi người nhận chấp nhận vé chuyển xong và phí được chốt (entry `TRANSFER_FEE`) (D6) | BR-TKT-018, AC-TKT-020 | |
| TC-TKT-045 | Integration | Lỗi sau giữ phí → nhả phí | Fault injection tại TX chấp nhận chuyển | POST transfers → accept | 409 `TKT_TRANSFER_FAILED_FEE_REFUNDED`; MOD-08 nhả khoản giữ (hoặc hoàn nếu đã chốt); vé cũ trở lại ISSUED (mở khóa TRANSFER) | BR-TKT-018, EC-TKT-016, AC-TKT-020 | |
| TC-TKT-046 | Integration | Cấp lại có đổi ghế từ MOD-12 | Offer ACCEPTED, ghế mới `RECOVERY_HOLD` (hold RECOVERY của MOD-12) | `reissueForRecovery(offerId)`; thử lại không có offer | Vé cũ VOIDED, vé mới ghế mới; MOD-04 ghế cũ rời SOLD, ghế mới SOLD, cùng TX / 422 `TKT_SEAT_CHANGE_NOT_CONSENTED` | BR-TKT-023, BR-TKT-027 | |
| TC-TKT-059 | Integration | Suất hủy: vé (kể cả đã chuyển) bị thu hồi khi batch hoàn tiền duyệt | Event paid tới sau khi hủy; 1 vé đã chuyển | Batch MOD-08 duyệt | Tất cả vé REVOKED (PERFORMANCE_CANCELLED/REFUND); người nhận vé chuyển được thông báo | BR-TKT-024, EC-TKT-005, EC-TKT-018 | |
| TC-TKT-047 | Concurrency | Hai cổng quét cùng vé | Vé ISSUED | 2–10 request check-in song song (scanId khác) | Đúng 1 ACCEPTED, còn lại REJECTED_ALREADY_CHECKED_IN | BR-TKT-004, EC-TKT-001, AC-TKT-012 | |
| TC-TKT-048 | Concurrency | Chuyển nhượng song song check-in | Vé ISSUED | Chuyển và check-in đồng thời | Chỉ một thành công; nếu chuyển thua → phí được hoàn | EC-TKT-008 | |
| TC-TKT-049 | Concurrency | Chuyển nhượng song song refund approved | Vé ISSUED | Đồng thời | INV-002 giữ; nếu chuyển thắng → vé mới bị thu hồi bởi consumer refund | BR-TKT-019, EC-TKT-009 | |
| TC-TKT-050 | Concurrency | Event paid trùng ở 2 consumer song song | — | Giao cùng event cho 2 worker | Tổng số vé = số item | BR-TKT-005, EC-TKT-004, AC-TKT-002 | |
| TC-TKT-051 | Recovery | Consumer crash giữa phát hành | Fault injection sau INSERT vé thứ 2/3 | Restart | TX rollback rồi xử lý lại: 3 vé, không trùng | BR-TKT-005 | |
| TC-TKT-052 | Recovery | Đồng bộ offline có trùng (Phase 2 mở rộng) | 2 thiết bị offline, cùng QR tĩnh | Cả hai chấp nhận cục bộ → sync | Lượt đầu ACCEPTED, lượt sau REJECTED_DUPLICATE_OFFLINE; alert | BR-TKT-022, EC-TKT-012, AC-TKT-013 | |
| TC-TKT-053 | Recovery | Khóa ký bị lộ | Khóa k1 ACTIVE | Rotate compromised | k1 REVOKED; token k1 bị từ chối; `qr_version` vé sắp diễn +1; token mới (k2) hợp lệ | EC-TKT-013, AC-TKT-025 | |
| TC-TKT-054 | Recovery | Retry cùng scanId sau mất mạng | Request check-in đã commit nhưng response mất | Gửi lại cùng scanId | Trả lại `ACCEPTED` đã lưu, không tạo dòng mới | EC-TKT-011 | |
| TC-TKT-055 | Performance | Check-in giờ cao điểm (TARGET) | 50.000 vé, 40 cổng mô phỏng (k6, schema `lab`) | 50.000 check-in trong 60 phút + 10% quét trùng | Ghi p95/p99 latency (mục tiêu p95 ≤ 300 ms); 0 vi phạm INV-006; **chưa có số đo** | FEAT-TKT-006, AC-TKT-021 | |
| TC-TKT-056 | Performance | Phát hành vé khi mở bán (TARGET) | 10.000 đơn PAID trong 10 phút | Đo thời gian từ `booking.order.paid` tới vé hiển thị | Mục tiêu p95 ≤ 5 s; ghi lag consumer | FEAT-TKT-001 | |
| TC-TKT-057 | Performance | Xoay khóa định kỳ không gián đoạn | 1.000 client đang hiển thị QR | Rotate (không lộ) | Token kid cũ vẫn hợp lệ trong 24 h; 0 lượt quét bị từ chối do xoay | FEAT-TKT-002, AC-TKT-025 | |

## Bổ sung theo đặc tả v2 (TC-TKT-060 → TC-TKT-104)

| TC | Loại | Tiêu đề | Tiền điều kiện | Bước | Kết quả mong đợi | Liên kết | Kết quả |
|---|---|---|---|---|---|---|---|
| TC-TKT-060 | Positive | Cập nhật tên người tham dự | Vé ISSUED, trước hạn chót sửa | PUT attendee (API-TKT-025) `{attendeeName}` | 200; `attendee_name` lưu, `attendee_updated_at` set; chủ vé không đổi; PDF/Staff thấy tên che | FEAT-TKT-013, BR-TKT-029, AC-TKT-027 | |
| TC-TKT-061 | Boundary | Sửa người tham dự đúng/qua hạn chót | Hạn chót = T | PUT tại T − 1 s; tại T; với vé LOCKED | 200 / 422 `TKT_ATTENDEE_EDIT_CLOSED` / 409 `TKT_TICKET_NOT_ACTIVE` | FEAT-TKT-013, BR-TKT-029, AC-TKT-028 | |
| TC-TKT-062 | Positive | Email vé gộp theo đơn qua Notification Center | Đơn 3 vé PAID, email đã xác thực | Phát `booking.order.paid` | 1 yêu cầu gửi tới MOD-14 cho đơn (3 vé); TKT không gọi SMTP trực tiếp | FEAT-TKT-014, BR-TKT-030, AC-TKT-029 | |
| TC-TKT-063 | Negative | Gửi lại email quá hạn mức / gửi thất bại | Vé ISSUED | Gọi API-TKT-026 4 lần trong 1 giờ; giả lập `notification.delivery.failed` | Lần 4 → 429 `TKT_RATE_LIMITED`; thẻ vé hiển thị trạng thái email lỗi | FEAT-TKT-014, BR-TKT-030, AC-TKT-030 | |
| TC-TKT-064 | Positive | Nhóm "Vé của tôi" | Khách có vé ISSUED, CHECKED_IN, REVOKED, LOCKED(TRANSFER) + 1 transfer đến PENDING | GET API-TKT-001 với `group` = mỗi nhóm | Mỗi vé đúng một nhóm; số đếm đúng; transfer đến nằm ở "Đang chuyển nhượng" | FEAT-TKT-015, BR-TKT-031, AC-TKT-031 | |
| TC-TKT-065 | Business rule | Vé bị thay thế không hiển thị | Vé VOIDED (REISSUE) + vé LOCKED(RECOVERY) | GET API-TKT-001 mọi nhóm | Vé VOIDED(REISSUE) không có trong nhóm nào; LOCKED(RECOVERY) ở "Sắp sử dụng" kèm badge | FEAT-TKT-015, BR-TKT-031, AC-TKT-032 | |
| TC-TKT-066 | Positive | Hướng dẫn vào cửa | Vé khu B, G2 nhận khu A, B | GET API-TKT-027 | Cổng khuyến nghị G2, giờ mở cổng = đầu cửa sổ check-in, vị trí ghế, cảnh báo tầm nhìn nếu có | FEAT-TKT-016, AC-TKT-033 | |
| TC-TKT-067 | Integration | Hướng dẫn vào cửa theo điều phối | Dispatch ACTIVE khu B G2 → G3 | GET API-TKT-027 trong và sau `valid_until` | Trong hạn: G3 kèm thời hạn; sau hạn: G2 | FEAT-TKT-016, FEAT-TKT-020, BR-TKT-037, AC-TKT-034 | |
| TC-TKT-068 | Integration | Lối vào hoàn vé sang MOD-08 | Vé ISSUED, người mua gốc | GET API-TKT-028 → gửi yêu cầu qua API-PAY-008 → MOD-08 duyệt | `eligible=true`; vé ISSUED tới khi `payment.refund.approved`; sau đó REVOKED | FEAT-TKT-017, BR-TKT-032, AC-TKT-035 | |
| TC-TKT-069 | Negative | Vé không đủ điều kiện hoàn | Vé LOCKED / CHECKED_IN / nhận qua chuyển nhượng / refund đang xử lý | GET API-TKT-028 | `eligible=false` với `TICKET_LOCKED`, `TICKET_USED`, `NOT_ORIGINAL_BUYER`, `REFUND_IN_PROGRESS` | FEAT-TKT-017, BR-TKT-032, AC-TKT-036 | |
| TC-TKT-070 | Positive | Tạo yêu cầu chuyển nhượng | Vé ISSUED, người nhận hợp lệ | POST API-TKT-005 | 202 `PENDING`; vé LOCKED (`lock_reason=TRANSFER`, `lock_ref`=transferId); `ticket.transfer.requested`; vé chưa đổi chủ | FEAT-TKT-010, BR-TKT-033, AC-TKT-037 | |
| TC-TKT-071 | Positive | Người nhận chấp nhận | Transfer PENDING | POST API-TKT-030 | Vé cũ VOIDED (TRANSFER), vé mới ISSUED của người nhận; `ticket.transfer.accepted` + `ticket.ticket.transferred`; QR cũ → `REJECTED_VOIDED` | FEAT-TKT-010, BR-TKT-033, AC-TKT-038 | |
| TC-TKT-072 | Recovery | Từ chối / hủy / hết hạn hoàn phí đúng một lần | 3 transfer PENDING đang giữ phí | Decline (API-TKT-031); cancel (API-TKT-032); chạy job hết hạn; chạy lại job | Transfer DECLINED/CANCELLED/EXPIRED; vé ISSUED cho người chuyển; MOD-08 có đúng 1 entry `WALLET_HOLD_RELEASE` mỗi transfer | FEAT-TKT-010, BR-TKT-033, BR-TKT-018, AC-TKT-039, EC-TKT-019 | |
| TC-TKT-073 | Negative | Hạng vé không cho chuyển | Hạng vé không cho chuyển (cấu hình hạng vé MOD-02) hoặc loại vé bị cấm theo chính sách MOD-10 | POST API-TKT-005 | 422 `TKT_TRANSFER_NOT_ALLOWED`; vé ISSUED; không thu phí | FEAT-TKT-010, BR-TKT-033, AC-TKT-040 | |
| TC-TKT-074 | Concurrency | Chấp nhận song song với hủy | Transfer PENDING | Người nhận accept và người chuyển cancel đồng thời | Đúng một thành công; bên còn lại 409 `TKT_TRANSFER_NOT_PENDING`; INV-007 giữ | FEAT-TKT-010, BR-TKT-033 | |
| TC-TKT-075 | Concurrency | Chấp nhận song song với job hết hạn | Transfer PENDING tại đúng `expires_at` | Accept và job EXPIRED cùng lúc; accept lặp lại cùng `Idempotency-Key` | Một trạng thái kết thúc duy nhất; retry trả cùng kết quả; không phát hành 2 vé | FEAT-TKT-010, BR-TKT-033, EC-TKT-019 | |
| TC-TKT-076 | Positive | Check-in bằng mã thủ công | Staff ACTIVE, vé ISSUED | POST API-TKT-033 `preview=true` → `confirm` | Xem trước có ghế + tên che; xác nhận → ACCEPTED, `input_method=MANUAL` | FEAT-TKT-018, BR-TKT-034, AC-TKT-041 | |
| TC-TKT-077 | Boundary | Khóa nhập mã sau 5 lần sai | Thiết bị Staff | Nhập mã sai 5 lần; lần 6; sau 5 phút | 5 × `REJECTED_INVALID_CODE`; lần 6 → 429 `TKT_MANUAL_ENTRY_LOCKED`; sau 5 phút nhập lại được; anomaly `MANUAL_ENTRY_FAILURES` | FEAT-TKT-018, BR-TKT-034, BR-TKT-038, AC-TKT-042 | |
| TC-TKT-078 | Integration | Ngoại lệ được duyệt qua engine phê duyệt | Lượt quét `REJECTED_OUTSIDE_WINDOW` | POST API-TKT-034 → MOD-01 phát `identity.approval.approved` | Ngoại lệ APPROVED, `execution_result=ACCEPTED`; vé CHECKED_IN; `checkins` `source=EXCEPTION`; WS `checkin.exception_decided` | FEAT-TKT-019, BR-TKT-035, AC-TKT-043 | |
| TC-TKT-079 | Negative | Ngoại lệ không được phép | Lượt `REJECTED_ALREADY_CHECKED_IN`; hoặc người yêu cầu tự duyệt; hoặc bị từ chối | POST API-TKT-034; duyệt bởi chính người yêu cầu; `identity.approval.rejected` | 422 `TKT_EXCEPTION_NOT_ALLOWED`; tự duyệt bị engine chặn; khi từ chối phát `ticket.checkin.rejected` có `exceptionId` | FEAT-TKT-019, BR-TKT-035, AC-TKT-044 | |
| TC-TKT-080 | Recovery | Ngoại lệ hết hạn / vé đã vào trước khi thực thi | Ngoại lệ PENDING_APPROVAL | Không duyệt trong 15 phút; trường hợp 2: vé được check-in ở cổng khác rồi mới duyệt | EXPIRED + `ticket.checkin.rejected`; trường hợp 2: ngoại lệ APPROVED với `execution_result=REJECTED_ALREADY_CHECKED_IN`; INV-006 giữ | FEAT-TKT-019, BR-TKT-035, EC-TKT-023, EC-TKT-024 | |
| TC-TKT-081 | Boundary | Thời hạn yêu cầu ngoại lệ sau lượt quét gốc | Lượt quét bị từ chối lúc T | Yêu cầu tại T + 10 phút; T + 10 phút + 1 s | 201 / 422 `TKT_EXCEPTION_NOT_ALLOWED` | FEAT-TKT-019, BR-TKT-035 | |
| TC-TKT-082 | Negative | Sai sự kiện / sai suất | Staff phân công suất của E1 | Quét vé E2; quét vé suất khác của E1 (chế độ CHECKIN) | `REJECTED_WRONG_EVENT`; `REJECTED_WRONG_PERFORMANCE`; mỗi lượt phát `ticket.checkin.rejected` không PII | FEAT-TKT-005, BR-TKT-046, AC-TKT-045 | |
| TC-TKT-083 | Positive | Tốc độ check-in theo cổng | Dữ liệu check-in mẫu 3 cổng | GET API-TKT-039 | `acceptedPerMinute` trượt 5 phút, `utilization`, `backlog` khớp dữ liệu mẫu | FEAT-TKT-011, AC-TKT-046 | |
| TC-TKT-084 | Business rule | Phát hiện quá tải và chống lặp | G1 `capacity_per_minute=30`, backlog 400 | Tạo 28 ACCEPTED/phút trong 2 phút; tiếp tục 5 phút | 1 WS `checkin.gate_load_alert` kèm cổng gợi ý; không cảnh báo lặp trong 10 phút; Staff báo thủ công (API-TKT-042) tạo cảnh báo ngay | FEAT-TKT-020, BR-TKT-036, AC-TKT-047 | |
| TC-TKT-085 | Integration | Điều phối cho phép vào cổng đích | G3 ACTIVE không nhận khu B | POST API-TKT-040 (B: G1 → G3, 30 phút) → quét vé khu B tại G3 | ACCEPTED trong hạn; WS `checkin.dispatch_updated`; Notification Center nhận yêu cầu báo khách nếu `notifyAttendees=true` | FEAT-TKT-020, BR-TKT-037, AC-TKT-048 | |
| TC-TKT-086 | Negative | Điều phối hết hạn / cổng đích INACTIVE | Dispatch hết hạn; G4 INACTIVE | Quét vé khu B tại G3 sau hạn; POST API-TKT-040 tới G4 | `REJECTED_WRONG_GATE`; 422 `TKT_GATE_INACTIVE` | FEAT-TKT-020, BR-TKT-037, AC-TKT-048, EC-TKT-026 | |
| TC-TKT-087 | Positive | Đồng bộ cổng từ danh mục địa điểm | Venue có 4 `venue_gates`; G1 đã có checkins | POST API-TKT-037 lần 1, lần 2; venue không có cổng | 4 cổng; lần 2 không xóa/đổi mã G1; 422 `TKT_VENUE_GATES_MISSING` | FEAT-TKT-012, BR-TKT-047, AC-TKT-049 | |
| TC-TKT-088 | Positive | Lịch sử xác thực vé | Vé có VERIFY, 1 từ chối, 1 ACCEPTED MANUAL | GET API-TKT-043 bởi Organizer; Operator có/không `supportCaseId` | 3 dòng đúng thứ tự, Staff che; Operator thiếu case → 403 `TKT_CASE_REQUIRED`; lượt đọc Operator có audit | FEAT-TKT-021, BR-TKT-039, AC-TKT-050 | |
| TC-TKT-089 | Business rule | Quy tắc quét bất thường | Vé ISSUED | Quét G1 rồi G2 sau 60 s; lặp lại trong 10 phút | 1 anomaly `MULTI_GATE_SCAN` OPEN, `occurrences` tăng; WS `checkin.anomaly_detected`; PATCH API-TKT-056 → ACKNOWLEDGED | FEAT-TKT-021, BR-TKT-038, AC-TKT-051 | |
| TC-TKT-090 | Positive | Tạo yêu cầu hỗ trợ | Khách có vé | POST API-TKT-045 `TICKET_COMPLAINT` liên kết vé | 201 case NEW có `caseNumber`, `priority`, `queue`; `support.case.created`; khách nhận xác nhận | FEAT-TKT-022, BR-TKT-040, BR-TKT-041, AC-TKT-052 | |
| TC-TKT-091 | Negative | Khiếu nại trùng / liên kết không thuộc khách | Case mở cho đơn O1; đơn O2 của khách khác | POST khiếu nại O1; POST liên kết O2 | 409 `TKT_SUPPORT_CASE_EXISTS` kèm `caseId`; 404 `TKT_NOT_FOUND` | FEAT-TKT-022, BR-TKT-040, AC-TKT-053, EC-TKT-031 | |
| TC-TKT-092 | Business rule | Định tuyến hàng đợi | 3 case: PAYMENT_COMPLAINT, CHECKIN_ISSUE (suất đang mở cửa), EVENT_INFO | Tạo case; Operator gán lại trong/ngoài scope (API-TKT-051) | Hàng đợi ACCOUNTANT / STAFF / OPERATOR; gán ngoài scope → 422 `TKT_ASSIGNEE_OUT_OF_SCOPE` | FEAT-TKT-023, BR-TKT-041, AC-TKT-054 | |
| TC-TKT-093 | Permission | Staff chỉ thấy case trong scope | Staff có assignment suất S1 | GET API-TKT-047 case của S2; GET API-TKT-050 | 404 `TKT_NOT_FOUND`; hàng đợi chỉ có case của S1 | FEAT-TKT-023, BR-TKT-041, AC-TKT-055 | |
| TC-TKT-094 | Positive | Trao đổi và ghi chú nội bộ | Case IN_PROGRESS | Người xử lý gửi PUBLIC + INTERNAL (API-TKT-048); khách GET API-TKT-047 | Khách thấy PUBLIC, không thấy INTERNAL; WS `support.case_updated` cho cả hai phía | FEAT-TKT-024, BR-TKT-044, BR-TKT-045, AC-TKT-056 | |
| TC-TKT-095 | Negative | Tệp đính kèm không hợp lệ | Case IN_PROGRESS | Tải tệp EXE; tệp vượt dung lượng; PDF hợp lệ | 422 `TKT_ATTACHMENT_INVALID` cho 2 tệp đầu; PDF 201 `scanStatus=PENDING` | FEAT-TKT-024, BR-TKT-044, AC-TKT-056, EC-TKT-029 | |
| TC-TKT-096 | Integration | Khiếu nại thanh toán và timeline MOD-20 | Khiếu nại liên kết đơn PAID | Accountant mở case; giải quyết bằng hoàn tiền MOD-08 | Ngữ cảnh payment/refund + link API-TTM-001 theo `orderId`; `resolution_refs` có mã refund | FEAT-TKT-025, BR-TKT-041, AC-TKT-057 | |
| TC-TKT-097 | Business rule | Tự chuyển cấp theo SLA | Case HIGH tạo lúc T, chưa phản hồi | Chạy job SLA tại T + 2 giờ; chuyển cấp thủ công tới cấp 3 rồi thêm lần nữa | ESCALATED, `escalation_level`=1, hàng đợi cấp trên; lần vượt cấp 3 → 422 `TKT_ESCALATION_MAX_LEVEL` | FEAT-TKT-026, BR-TKT-042, AC-TKT-058 | |
| TC-TKT-098 | Positive | Giải quyết và đánh giá | Case IN_PROGRESS | RESOLVE với `resolutionCode`; khách đánh giá 5; đánh giá lần 2 | `support.case.resolved`; đánh giá lưu; lần 2 → 409 `TKT_SUPPORT_ALREADY_RATED` | FEAT-TKT-027, BR-TKT-043, AC-TKT-059 | |
| TC-TKT-099 | Boundary | Tự đóng và mở lại theo thời hạn | Case RESOLVED lúc T | Mở lại tại T + 6 ngày; case khác tại T + 8 ngày; job auto-close tại T + 7 ngày | IN_PROGRESS / 422 `TKT_SUPPORT_REOPEN_EXPIRED` / CLOSED | FEAT-TKT-027, BR-TKT-043, AC-TKT-059 | |
| TC-TKT-100 | Recovery | Assignment Staff hết hạn khi còn case mở | Case ASSIGNED cho Staff, assignment hết hạn | Chạy job hết hạn assignment | Case về hàng đợi OPERATOR, `assignee` rỗng; audit ghi lý do | FEAT-TKT-023, BR-TKT-041, EC-TKT-030 | |
| TC-TKT-101 | Positive | QR tĩnh ký số ở Phase 2 | `dynamic_qr_enabled=false` | GET qr-tokens; GET pdf; verify | Token `t=0`, `v`=qr_version, chữ ký hợp lệ; bật cờ (Phase 4) → token theo cửa sổ 60 s | FEAT-TKT-002, BR-TKT-048, AC-TKT-060 | |
| TC-TKT-102 | Integration | Sự kiện cấp lại vé | Vé ISSUED, support case mở | Operator cấp lại (API-TKT-007) kèm `supportCaseId` | Outbox có `ticket.ticket.voided`, `ticket.ticket.issued`, `ticket.ticket.reissued` (old/new ticket, reason, supportCaseId); MOD-14 nhận yêu cầu email vé mới | FEAT-TKT-009, BR-TKT-016, BR-TKT-030, AC-TKT-061 | |
| TC-TKT-103 | Permission | Khách và Organizer không thấy ghi chú nội bộ / PII đầy đủ | Case có INTERNAL note | Khách GET API-TKT-047; Organizer của sự kiện GET; Organizer khác GET | Khách: không INTERNAL; Organizer: dạng che, không có quyền xử lý (403 khi gửi tin); Organizer khác: 404 | FEAT-TKT-023, FEAT-TKT-024, BR-TKT-045 | |
| TC-TKT-104 | Negative | Người nhận chuyển nhượng không hợp lệ | Người nhận = chính người chuyển; người nhận bị khóa | POST API-TKT-005 | 422 `TKT_RECIPIENT_INVALID`; vé ISSUED, không thu phí | FEAT-TKT-010, BR-TKT-033, EC-TKT-022 | |

## Kiểm thử xuyên module do module này điều phối

Các mã GEN tách khỏi thống kê TC riêng của module. Dùng dữ liệu thử cô lập. Đối chiếu toàn bộ điều kiện trong [NFR](../../04-requirements/non-functional-requirements.md) và [SEC](../../15-security/security-requirements.md). Ghi rõ SHA, môi trường, log và kết quả thực đo. Tải quy đổi không chứng minh đạt tải mục tiêu.

| Mã | Liên kết | Thiết lập và thao tác | Kỳ vọng | Trạng thái |
|---|---|---|---|---|
| TC-GEN-033 | SEC-015, SEC-016 | Đọc nội dung QR thử, quét sai cổng rồi hai thiết bị hợp lệ quét đồng thời | QR ký số không chứa PII, cổng sai bị từ chối, chỉ một lượt vào thành công | Planned |

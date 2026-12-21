# Features — MOD-09 Ticket Issuance & Check-in (TKT)

> 27 feature (12 viết ở vòng 1, 15 bổ sung theo [đặc tả v2](../../04-requirements/product-specification-v2.md) §M09 và §V.2 Customer Support). `FEAT-TKT-NNN` ↔ `FR-TKT-NNN`. Mọi feature: **Implementation Status = ⬜ Not Started (Planned)**.
> Thuật ngữ: `ticketRef` = mã vé ngẫu nhiên 128-bit (base32, 26 ký tự), không đoán được, khác UUID nội bộ; "vé hợp lệ" = trạng thái `ISSUED`, `LOCKED` hoặc `CHECKED_IN` (INV-002); "vé đang chuyển nhượng" = `LOCKED` với `lock_reason` ∈ {`TRANSFER`, `RESALE`} ([spec-v2-mapping §3.3](../../04-requirements/spec-v2-mapping.md#33-vé-ticketsstatus)).
> Ưu tiên theo lộ trình 5 phase: module thuộc **Phase 2**. Nhãn cũ được thay như sau: MVP → `Phase 2`; P1 → `Phase 2 (mở rộng)` (làm sau lõi trong cùng phase); phần phụ thuộc module Phase 4 (MOD-10 bán lại, MOD-12 đổi ghế) và "QR thay đổi theo thời gian ở giai đoạn nâng cao" (đặc tả 9.5) → `Phase 4`.

## Tổng quan

| FEAT | Tên | Actor chính | Phase | UC | US | AC |
|---|---|---|---|---|---|---|
| FEAT-TKT-001 | Phát hành vé | Hệ thống, Customer | Phase 2 | UC-TKT-001 | US-TKT-001 | AC-TKT-001, 002 |
| FEAT-TKT-002 | QR Code | Customer, Super Admin | Phase 2 (QR tĩnh ký số) / Phase 4 (QR động) | UC-TKT-002 | US-TKT-002, 015 | AC-TKT-003, 004, 025, 060 |
| FEAT-TKT-003 | Vé PDF | Customer | Phase 2 | UC-TKT-003 | US-TKT-003 | AC-TKT-005 |
| FEAT-TKT-004 | Quản lý chủ sở hữu | Customer, Organizer, Operator | Phase 2 | UC-TKT-008 | US-TKT-004, 005 | AC-TKT-006, 007, 026 |
| FEAT-TKT-005 | Kiểm tra vé | Staff | Phase 2 | UC-TKT-004 | US-TKT-006 | AC-TKT-008, 009, 045 |
| FEAT-TKT-006 | Check-in | Staff | Phase 2 | UC-TKT-004 | US-TKT-007 | AC-TKT-010, 011 |
| FEAT-TKT-007 | Chống sử dụng vé nhiều lần | Hệ thống, Staff, Operator | Phase 2 (online) / Phase 2 mở rộng (offline) | UC-TKT-004, 011 | US-TKT-008 | AC-TKT-012, 013 |
| FEAT-TKT-008 | Thu hồi vé | Hệ thống, Operator, Organizer, Admin | Phase 2 | UC-TKT-007 | US-TKT-009 | AC-TKT-014, 015 |
| FEAT-TKT-009 | Cấp lại vé | Customer, Operator, MOD-12 | Phase 2 (Operator, khách) / Phase 4 (đổi ghế MOD-12) | UC-TKT-006 | US-TKT-010 | AC-TKT-016, 017, 061 |
| FEAT-TKT-010 | Tặng vé / chuyển quyền sở hữu (có chấp nhận) | Customer (người chuyển, người nhận) | Phase 2 (mở rộng) | UC-TKT-005, 012 | US-TKT-011, 021 | AC-TKT-018, 019, 020, 037, 038, 039, 040 |
| FEAT-TKT-011 | Thống kê check-in và tốc độ vào cửa | Organizer, Operator, Analyst | Phase 2 | UC-TKT-010 | US-TKT-012, 014 | AC-TKT-021, 022, 046 |
| FEAT-TKT-012 | Cổng theo suất diễn & phân công Staff | Organizer, Venue Manager | Phase 2 | UC-TKT-009 | US-TKT-013, 032 | AC-TKT-023, 024, 049 |
| FEAT-TKT-013 | Thông tin người tham dự | Customer | Phase 2 | UC-TKT-013 | US-TKT-016 | AC-TKT-027, 028 |
| FEAT-TKT-014 | Gửi vé qua email | Hệ thống, Customer | Phase 2 | — (luồng hệ thống, WF-TKT-013) | US-TKT-017 | AC-TKT-029, 030 |
| FEAT-TKT-015 | Vé của tôi theo nhóm | Customer | Phase 2 | UC-TKT-008 | US-TKT-018 | AC-TKT-031, 032 |
| FEAT-TKT-016 | Chi tiết vé, vị trí ghế, hướng dẫn vào cửa | Customer | Phase 2 | UC-TKT-002 | US-TKT-019 | AC-TKT-033, 034 |
| FEAT-TKT-017 | Yêu cầu hoàn vé từ "Vé của tôi" | Customer | Phase 2 | UC-TKT-014 | US-TKT-020 | AC-TKT-035, 036 |
| FEAT-TKT-018 | Check-in bằng mã vé thủ công | Staff | Phase 2 | UC-TKT-015 | US-TKT-022 | AC-TKT-041, 042 |
| FEAT-TKT-019 | Ngoại lệ check-in có phê duyệt | Staff, Organizer, Operator | Phase 2 | UC-TKT-016 | US-TKT-023, 024 | AC-TKT-043, 044 |
| FEAT-TKT-020 | Phát hiện cổng quá tải và điều phối khách | Organizer, Operator, Staff | Phase 2 (mở rộng) | UC-TKT-017 | US-TKT-025 | AC-TKT-047, 048 |
| FEAT-TKT-021 | Lịch sử xác thực vé và quét bất thường | Organizer, Operator, Admin | Phase 2 | UC-TKT-017 | US-TKT-026 | AC-TKT-050, 051 |
| FEAT-TKT-022 | Tạo và phân loại yêu cầu hỗ trợ | Customer | Phase 2 | UC-TKT-018 | US-TKT-027 | AC-TKT-052, 053 |
| FEAT-TKT-023 | Phân công người xử lý hỗ trợ | Operator, hệ thống | Phase 2 | UC-TKT-019 | US-TKT-028 | AC-TKT-054, 055 |
| FEAT-TKT-024 | Trao đổi và đính kèm bằng chứng | Customer, Staff, Accountant, Operator | Phase 2 | UC-TKT-019 | US-TKT-029 | AC-TKT-056 |
| FEAT-TKT-025 | Khiếu nại thanh toán, vé, chuyển nhượng | Customer, Accountant, Operator | Phase 2 | UC-TKT-018 | US-TKT-027 | AC-TKT-057 |
| FEAT-TKT-026 | Theo dõi tiến độ và chuyển cấp xử lý | Customer, Staff, Accountant, Operator | Phase 2 | UC-TKT-019 | US-TKT-030 | AC-TKT-058 |
| FEAT-TKT-027 | Đóng yêu cầu và đánh giá chất lượng hỗ trợ | Customer, Operator | Phase 2 | UC-TKT-019 | US-TKT-031 | AC-TKT-059 |

## Ánh xạ đặc tả v2

Nguồn: [product-specification-v2.md](../../04-requirements/product-specification-v2.md) mục M09 (9.1–9.5) và mục V.2 Customer Support (MOD-09 sở hữu theo [spec-v2-mapping §4](../../04-requirements/spec-v2-mapping.md#4-chức-năng-dùng-chung-mục-v-của-đặc-tả)). Mỗi gạch đầu dòng của đặc tả xuất hiện đúng một lần.

| Mục | Gạch đầu dòng đặc tả | FEAT | Mức bao phủ |
|---|---|---|---|
| 9.1 | Tự động phát hành vé sau thanh toán | FEAT-TKT-001 | Đã có |
| 9.1 | Sinh mã vé duy nhất | FEAT-TKT-001 (`ticketRef` 128-bit, unique) | Đã có |
| 9.1 | Sinh QR Code | FEAT-TKT-002 | Mở rộng (tách QR tĩnh ký số Phase 2 / QR động Phase 4) |
| 9.1 | Gán chủ sở hữu vé | FEAT-TKT-004 | Đã có |
| 9.1 | Gán thông tin người tham dự | FEAT-TKT-013 | Mới |
| 9.1 | Hiển thị thông tin ghế | FEAT-TKT-001 (snapshot `seat_label`, `section_id`) | Đã có |
| 9.1 | Gửi vé qua email | FEAT-TKT-014 | Mới |
| 9.1 | Tải vé PDF | FEAT-TKT-003 | Đã có |
| 9.1 | Phát hành lại vé theo quyền hạn | FEAT-TKT-009 | Mở rộng (event `ticket.ticket.reissued`) |
| 9.1 | Thu hồi vé | FEAT-TKT-008 | Đã có |
| 9.2 | Danh sách vé đã mua | FEAT-TKT-015 | Mới |
| 9.2 | Vé sắp sử dụng | FEAT-TKT-015 | Mới |
| 9.2 | Vé đã sử dụng | FEAT-TKT-015 | Mới |
| 9.2 | Vé đã hủy | FEAT-TKT-015 | Mới |
| 9.2 | Vé đang chuyển nhượng | FEAT-TKT-015 (`LOCKED` + `TRANSFER`/`RESALE`) | Mới |
| 9.2 | Xem chi tiết vé | FEAT-TKT-016 | Mới |
| 9.2 | Xem vị trí ghế | FEAT-TKT-016 | Mới |
| 9.2 | Xem hướng dẫn vào cửa | FEAT-TKT-016 | Mới |
| 9.2 | Yêu cầu hoàn vé | FEAT-TKT-017 (điểm vào; xử lý hoàn tiền ở MOD-08) | Mới |
| 9.2 | Tặng vé hoặc chuyển quyền sở hữu nếu được phép | FEAT-TKT-010 | Mở rộng (người nhận chấp nhận, `LOCKED(TRANSFER)`, giới hạn theo chính sách của MOD-10) |
| 9.3 | Quét QR bằng camera điện thoại | FEAT-TKT-006 (SCR-TKT-005, PWA camera) | Đã có |
| 9.3 | Nhập mã vé thủ công | FEAT-TKT-018 | Mới |
| 9.3 | Kiểm tra tính hợp lệ | FEAT-TKT-005 | Đã có |
| 9.3 | Kiểm tra đúng sự kiện | FEAT-TKT-005 (kết quả `REJECTED_WRONG_EVENT`) | Mở rộng |
| 9.3 | Kiểm tra đúng suất diễn | FEAT-TKT-005 | Đã có |
| 9.3 | Kiểm tra đúng cổng | FEAT-TKT-005 | Đã có |
| 9.3 | Kiểm tra thời gian sử dụng | FEAT-TKT-005 (cửa sổ check-in) | Đã có |
| 9.3 | Kiểm tra vé đã sử dụng | FEAT-TKT-007 | Đã có |
| 9.3 | Xác nhận check-in | FEAT-TKT-006 | Đã có |
| 9.3 | Ghi nhận thời gian và nhân viên kiểm vé | FEAT-TKT-006 (`checkins.staff_user_id`, `received_at`) | Đã có |
| 9.3 | Cảnh báo vé không hợp lệ | FEAT-TKT-005 (màn hình đỏ + event `ticket.checkin.rejected`) | Mở rộng |
| 9.3 | Xử lý ngoại lệ có phê duyệt | FEAT-TKT-019 | Mới |
| 9.4 | Quản lý cổng | FEAT-TKT-012 (cổng theo suất diễn sinh từ `venue_gates` của MOD-02) | Mở rộng |
| 9.4 | Phân công nhân viên | FEAT-TKT-012 | Đã có |
| 9.4 | Phân bổ khu vực theo cổng | FEAT-TKT-012 (`allowed_section_ids`) | Đã có |
| 9.4 | Thống kê lượng khách vào | FEAT-TKT-011 | Đã có |
| 9.4 | Theo dõi tốc độ check-in | FEAT-TKT-011 (lượt/phút theo cổng) | Mở rộng |
| 9.4 | Phát hiện cổng quá tải | FEAT-TKT-020 | Mới |
| 9.4 | Điều phối khách sang cổng phù hợp | FEAT-TKT-020 | Mới |
| 9.5 | Vô hiệu hóa vé cũ sau khi chuyển nhượng | FEAT-TKT-010 (vé cũ `VOIDED`) | Đã có |
| 9.5 | Vô hiệu hóa vé đã hoàn tiền | FEAT-TKT-008 (vé `REVOKED`) | Đã có |
| 9.5 | Ngăn check-in nhiều lần | FEAT-TKT-007 (INV-006) | Đã có |
| 9.5 | Hỗ trợ QR thay đổi theo thời gian ở giai đoạn nâng cao | FEAT-TKT-002 | Mở rộng (QR động chuyển sang Phase 4) |
| 9.5 | Lưu lịch sử xác thực vé | FEAT-TKT-021 | Mới |
| 9.5 | Theo dõi các lần quét bất thường | FEAT-TKT-021 | Mới |
| V.2 | Tạo yêu cầu hỗ trợ | FEAT-TKT-022 | Mới |
| V.2 | Phân loại yêu cầu | FEAT-TKT-022 | Mới |
| V.2 | Gán người xử lý | FEAT-TKT-023 | Mới |
| V.2 | Trao đổi với khách hàng | FEAT-TKT-024 | Mới |
| V.2 | Đính kèm bằng chứng | FEAT-TKT-024 | Mới |
| V.2 | Khiếu nại thanh toán | FEAT-TKT-025 (chuyển Accountant) | Mới |
| V.2 | Khiếu nại về vé | FEAT-TKT-025 | Mới |
| V.2 | Khiếu nại chuyển nhượng | FEAT-TKT-025 | Mới |
| V.2 | Theo dõi tiến độ | FEAT-TKT-026 | Mới |
| V.2 | Chuyển cấp xử lý | FEAT-TKT-026 | Mới |
| V.2 | Đóng yêu cầu | FEAT-TKT-027 | Mới |
| V.2 | Đánh giá chất lượng hỗ trợ | FEAT-TKT-027 | Mới |

Tổng: 57 gạch đầu dòng (45 của M09 + 12 của V.2) — Đã có 20, Mở rộng 8, Mới 29, Thuộc module khác 0. Ghi chú phạm vi: email/push được gửi bởi Notification Center MOD-14 (TKT cung cấp template + domain event); quyết định hoàn tiền thuộc MOD-08; giới hạn chuyển nhượng (số lần, thời hạn, loại vé bị cấm) do chính sách chuyển nhượng của MOD-10 (Resale Policy, đặc tả 10.4) quy định; dashboard check-in tổng hợp đa sự kiện và xuất báo cáo dùng khung báo cáo của MOD-11; tra cứu audit/timeline ở MOD-20 (API-TTM-001).

---

## FEAT-TKT-001 — Phát hành vé

| Mục | Nội dung |
|---|---|
| Tên chức năng | Phát hành vé tự động sau thanh toán |
| Mô tả | Consumer `booking.order.paid` tạo một vé `ISSUED` cho mỗi `order_item` (một ghế), chủ sở hữu = người mua, `qr_version = 1`, ghi `ticket_ownerships` (`PURCHASE`), phát `ticket.ticket.issued` và WS `ticket.status_changed`. |
| Mục đích | Bảo đảm mỗi ghế `SOLD` có đúng một vé hợp lệ (INV-002); theo dõi phát hành bất đồng bộ và phục hồi theo WF15. |
| Actor | Hệ thống (consumer); Customer (nhận) |
| Điều kiện trước | Đơn `PAID`; `performance_seats` tương ứng `SOLD`. |
| Điều kiện sau | N vé `ISSUED` cho N item; không vé trùng khi event lặp lại. |
| Input | [EV-021](../../10-api/domain-events.md). Lấy eventId từ envelope, userId của đơn là người mua. Với từng orderItemId kiểm tra đúng một trong performanceSeatId hoặc zoneInventoryId, đối chiếu tier, section và suất từ snapshot BKG. Thiếu dữ liệu thì dừng cả lô trước khi ghi, chuyển WF15. |
| Output | `tickets[]` (id, ticketRef, seat, tier), event `ticket.ticket.issued`. |
| Business Rules | BR-TKT-001, BR-TKT-002, BR-TKT-003, BR-TKT-005, BR-TKT-027 |
| Main Flow | 1. Nhận event (outbox relay) → 2. Kiểm tra `eventId` đã xử lý chưa (bảng inbox của consumer) → 3. TX: ghi inbox và INSERT vé cho từng item (partial unique `order_item_id`, `performance_seat_id`) + ownership + outbox → 4. Thông báo khách. |
| Alternative Flow | A1. Event lặp → bỏ qua (idempotent). A2. Suất diễn đã `CANCELLED` khi event tới → vẫn phát hành (giữ INV-002), vé bị thu hồi khi refund batch được duyệt. |
| Exception Flow | E1. Vi phạm unique `performance_seat_id` (đã có vé hợp lệ khác) → lỗi nghiêm trọng, không commit, alert `TKT_INVARIANT_VIOLATION` (dấu hiệu bán trùng ở MOD-04). E2. DB lỗi → consumer retry với backoff. |
| Validation | Mọi item thuộc cùng `performanceId` (INV-014); `buyerUserId` tồn tại. |
| Permissions | Hệ thống; khách đọc qua PERM-TKT-001 |
| Màn hình liên quan | SCR-TKT-001, SCR-TKT-002 |
| API dự kiến | API-TKT-001, API-TKT-002 (đọc); không có API tạo vé công khai |
| Dependencies | MOD-04 (event), MOD-14 (outbox relay; Notification Center gửi email/push qua FEAT-TKT-014) |
| Priority | Phase 2 |
| Acceptance Criteria | AC-TKT-001, AC-TKT-002 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-TKT-002 — QR Code

| Mục | Nội dung |
|---|---|
| Tên chức năng | Mã QR ký số, động và tĩnh |
| Mô tả | **Mặc định — Proposed (ADR-021):** token mờ ngẫu nhiên ≥128 bit, DB lưu băm, cổng xác thực online. **Phương án offline (chờ QR-OD-1), mô tả dưới đây chỉ áp dụng nếu PO chọn:** token `VT1.<payload b64url>.<chữ ký b64url>`; payload `{"r": ticketRef, "p": mã suất diễn rút gọn, "v": qr_version, "t": cửa sổ thời gian, "k": kid}` — **không PII**. QR động: `t = floor(unixTime/60)`, app tải trước token cho 3 giờ tới để hiển thị khi mất mạng; QR tĩnh: `t = 0` cho PDF. Ký Ed25519, khóa riêng trong secret store, khóa công khai theo `kid`. Super Admin xoay khóa. **Cập nhật theo đặc tả v2 (9.5 "QR thay đổi theo thời gian ở giai đoạn nâng cao")**: Phase 2 chỉ dùng QR tĩnh ký số (`t = 0`) cho cả app và PDF, vô hiệu bằng `qr_version` và trạng thái vé; QR động là Phase 4, bật theo sự kiện bằng `event_policies.dynamic_qr_enabled` (BR-TKT-048). |
| Mục đích | Chống làm giả, giảm chia sẻ ảnh chụp, xác minh được cả offline (Phase 2 mở rộng). |
| Actor | Customer; Super Admin (xoay khóa) |
| Điều kiện trước | Vé `ISSUED` thuộc khách; có khóa `ACTIVE`. |
| Điều kiện sau | Khách có danh sách token theo cửa sổ; token chỉ hợp lệ với `qr_version` hiện tại. |
| Input | `ticketId`, `fromWindow`, `count` (≤ 180). Xoay khóa: `reason`, `compromised` (bool). |
| Output | `tokens[{window, token}]`, `serverTime` (để app hiệu chỉnh lệch đồng hồ). |
| Business Rules | BR-TKT-006, BR-TKT-007, BR-TKT-008, BR-TKT-009, BR-TKT-026 |
| Main Flow | 1. App mở SCR-TKT-002 → 2. Gọi API lấy token → 3. Hiển thị token của cửa sổ hiện tại (theo `serverTime` + offset), đổi mỗi 60 s, có hiệu ứng động chống chụp màn hình tĩnh. |
| Alternative Flow | A1. Offline: dùng token đã tải. A2. Xoay khóa bình thường: khóa cũ `VERIFY_ONLY` thêm 24 h. |
| Exception Flow | E1. Vé không `ISSUED` → 409 `TKT_TICKET_NOT_ACTIVE` (không cấp token). E2. Khóa bị lộ (`compromised=true`) → khóa cũ `REVOKED` ngay, tăng `qr_version` toàn bộ vé chưa check-in của suất diễn sắp tới, khách phải tải lại token. |
| Validation | `count` 1–180; `fromWindow` trong [now−1, now+180]. |
| Permissions | PERM-TKT-004 `ticket.qr.own`, PERM-TKT-017 `ticket_signing_key.rotate` |
| Màn hình liên quan | SCR-TKT-002, SCR-TKT-012 |
| API dự kiến | API-TKT-003, API-TKT-023 |
| Dependencies | MOD-14 (secret store) |
| Priority | Phase 2 (QR tĩnh ký số, xoay khóa) / Phase 4 (QR động) |
| Acceptance Criteria | AC-TKT-003, AC-TKT-004, AC-TKT-025, AC-TKT-060 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-TKT-003 — Vé PDF

| Mục | Nội dung |
|---|---|
| Tên chức năng | Tải vé PDF |
| Mô tả | Sinh PDF theo yêu cầu (không lưu lâu dài) gồm tên sự kiện, suất, địa điểm, khu/hàng/ghế, hạng vé, tên chủ vé dạng che, QR **tĩnh** (nếu `event_policies.static_qr_enabled`), điều khoản. |
| Mục đích | Phục vụ khách không dùng app, in vé. |
| Actor | Customer |
| Điều kiện trước | Vé `ISSUED` của khách. |
| Điều kiện sau | Không đổi dữ liệu; ghi audit tải PDF. |
| Input | `ticketId` |
| Output | `application/pdf` (≤ 300 KB) |
| Business Rules | BR-TKT-008, BR-TKT-026 |
| Main Flow | 1. Bấm "Tải PDF" → 2. Server sinh token tĩnh với `qr_version` hiện tại → 3. Render PDF → 4. Trả file. |
| Alternative Flow | A1. QR tĩnh bị tắt → PDF không có QR, ghi chú "Dùng QR động trong ứng dụng". |
| Exception Flow | E1. Vượt 10 lần/giờ/vé → 429 `TKT_RATE_LIMITED`. E2. Vé `VOIDED/REVOKED` → 409 `TKT_TICKET_NOT_ACTIVE`. |
| Validation | `ticketId` UUID thuộc khách. |
| Permissions | PERM-TKT-005 `ticket.download_pdf.own` |
| Màn hình liên quan | SCR-TKT-002 |
| API dự kiến | API-TKT-004 |
| Dependencies | MOD-02 (thông tin sự kiện), MOD-03 (nhãn ghế) |
| Priority | Phase 2 |
| Acceptance Criteria | AC-TKT-005 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-TKT-004 — Quản lý chủ sở hữu

| Mục | Nội dung |
|---|---|
| Tên chức năng | Quản lý chủ sở hữu và lịch sử sở hữu |
| Mô tả | `tickets.owner_user_id` là chủ hiện tại (INV-007); `ticket_ownerships` ghi lịch sử theo chuỗi vé (`lineage_root_id`) qua mua, chuyển nhượng, cấp lại, phục hồi, bán lại (Phase 4). Khách xem vé của mình; Organizer/Operator/Admin tra cứu dạng che. |
| Mục đích | Xác định ai được vào cửa, ai được chuyển/bán lại; truy vết tranh chấp. |
| Actor | Customer, Organizer, Operator, Admin |
| Điều kiện trước | Có quyền đọc trong scope. |
| Điều kiện sau | Read-only (thay đổi chủ sở hữu chỉ qua FEAT-TKT-009/010 hoặc MOD-10). |
| Input | Bộ lọc `performanceId`, `status`, `cursor`, `limit`; `ticketId`. |
| Output | Danh sách vé; lịch sử `[{owner (che), acquiredVia, validFrom, validTo}]`. |
| Business Rules | BR-TKT-003, BR-TKT-012 |
| Main Flow | 1. Mở danh sách → 2. API áp scope → 3. Trả dữ liệu che theo role. |
| Alternative Flow | A1. Organizer tìm theo `ticketRef` hoặc mã đơn. |
| Exception Flow | E1. Vé người khác → 404 `TKT_NOT_FOUND`. E2. Ngoài tổ chức → 404 `TKT_NOT_FOUND`. |
| Validation | `limit` 1–100. |
| Permissions | PERM-TKT-001, PERM-TKT-002, PERM-TKT-003, PERM-TKT-010 |
| Màn hình liên quan | SCR-TKT-001, SCR-TKT-010, SCR-TKT-011 |
| API dự kiến | API-TKT-001, API-TKT-002, API-TKT-009, API-TKT-010, API-TKT-024 |
| Dependencies | MOD-01 (hồ sơ người dùng để hiển thị tên che) |
| Priority | Phase 2 |
| Acceptance Criteria | AC-TKT-006, AC-TKT-007, AC-TKT-026 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-TKT-005 — Kiểm tra vé

| Mục | Nội dung |
|---|---|
| Tên chức năng | Xác minh vé (verify-only) |
| Mô tả | Staff quét QR để xem vé hợp lệ hay không **mà không check-in** (ví dụ kiểm tra tại khu VIP, cổng phụ). Server xác minh chữ ký, `kid`, `qr_version`, cửa sổ thời gian, trạng thái vé, suất diễn, cổng, cửa sổ check-in. |
| Mục đích | Cho Staff thông tin rõ ràng trước khi cho vào; hỗ trợ kiểm tra lại trong khu vực. |
| Actor | Staff (Assigned) |
| Điều kiện trước | Staff có assignment `ACTIVE` cho suất diễn (và cổng nếu cấu hình). |
| Điều kiện sau | Ghi một dòng `checkins` với `action=VERIFY` (không đổi trạng thái vé). |
| Input | `token`, `gateId`, `deviceId`, `scanId`. |
| Output | `{ result: VALID \| <mã lý do>, ticket: {section, row, seat, tier, ownerMasked, status}, firstCheckin?: {gate, at} }` |
| Business Rules | BR-TKT-009, BR-TKT-010, BR-TKT-011, BR-TKT-012, BR-TKT-013, BR-TKT-014, BR-TKT-020, BR-TKT-024, BR-TKT-028, BR-TKT-046 |
| Main Flow | 1. Quét → 2. Xác minh chữ ký/kid → 3. Tra vé theo `ticketRef` → 4. Kiểm tra version/window/trạng thái/suất/cổng → 5. Trả kết quả màu (xanh/đỏ/vàng). |
| Alternative Flow | A1. Ghế đang `BLOCKED` do sự cố (vé vẫn hợp lệ) → kết quả `VALID` kèm cảnh báo vàng "Ghế bị khóa do sự cố — hướng dẫn tới quầy hỗ trợ". |
| Exception Flow | Kết quả từ chối: `INVALID_TOKEN`, `EXPIRED_TOKEN`, `OLD_VERSION`, `VOIDED`, `REVOKED`, `LOCKED`, `ALREADY_CHECKED_IN`, `WRONG_EVENT` (vé của sự kiện khác — bổ sung theo đặc tả v2 9.3), `WRONG_PERFORMANCE` (cùng sự kiện, khác suất), `WRONG_GATE`, `OUTSIDE_WINDOW`, `PERFORMANCE_CANCELLED`. Mọi lượt CHECKIN bị từ chối phát `ticket.checkin.rejected` (không PII) để MOD-20 lưu timeline và FEAT-TKT-021 phát hiện quét bất thường (BR-TKT-046). |
| Validation | `token` ≤ 512 ký tự, base64url (token mờ — Proposed, ADR-021; định dạng `VT1.*.*` chỉ khi QR-OD-1 duyệt offline); `scanId` UUID. |
| Permissions | PERM-TKT-011 `ticket.verify.assigned` |
| Màn hình liên quan | SCR-TKT-005 |
| API dự kiến | API-TKT-011 |
| Dependencies | MOD-02 (giờ diễn, trạng thái suất), MOD-04 (trạng thái ghế `BLOCKED`, đọc) |
| Priority | Phase 2 |
| Acceptance Criteria | AC-TKT-008, AC-TKT-009, AC-TKT-045 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-TKT-006 — Check-in

| Mục | Nội dung |
|---|---|
| Tên chức năng | Check-in tại cổng |
| Mô tả | Như FEAT-TKT-005 nhưng nếu hợp lệ thì chuyển vé `ISSUED → CHECKED_IN` nguyên tử và ghi `checkins` `ACCEPTED`. |
| Mục đích | Ghi nhận vào cửa đúng một lần (INV-006). |
| Actor | Staff (Assigned) |
| Điều kiện trước | Như FEAT-TKT-005; vé `ISSUED`. |
| Điều kiện sau | Vé `CHECKED_IN`, `checked_in_at`, `checkins` `ACCEPTED` (gate, staff, device); event `ticket.ticket.checked_in`; stats cập nhật. |
| Input | `token`, `gateId`, `deviceId`, `scanId` (UUID do thiết bị sinh — idempotency). |
| Output | `{ result: ACCEPTED \| REJECTED_*, ticket (che), firstCheckin? }` |
| Business Rules | BR-TKT-004, BR-TKT-010, BR-TKT-011, BR-TKT-013, BR-TKT-014, BR-TKT-020, BR-TKT-024 |
| Main Flow | 1. Quét → 2. Xác minh (như FEAT-TKT-005) → 3. TX: `UPDATE tickets SET status='CHECKED_IN' WHERE id=? AND status='ISSUED' AND qr_version=?` → 1 dòng: INSERT `checkins` ACCEPTED + outbox → 4. Màn hình xanh + âm báo. |
| Alternative Flow | A1. Cùng `scanId` gửi lại (mạng chập chờn) → trả kết quả đã lưu. A2. Staff hủy thao tác trước khi gửi → không ghi gì. |
| Exception Flow | E1. UPDATE 0 dòng → đọc lại: `CHECKED_IN` → `REJECTED_ALREADY_CHECKED_IN` kèm cổng/giờ lần đầu; trạng thái khác → lý do tương ứng. E2. Assignment hết hạn → 403 `TKT_ASSIGNMENT_INACTIVE`. |
| Validation | Như FEAT-TKT-005. |
| Permissions | PERM-TKT-012 `ticket.checkin.assigned` |
| Màn hình liên quan | SCR-TKT-004, SCR-TKT-005 |
| API dự kiến | API-TKT-012, API-TKT-013 |
| Dependencies | MOD-02, MOD-01 (assignment STAFF) |
| Priority | Phase 2 |
| Acceptance Criteria | AC-TKT-010, AC-TKT-011 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-TKT-007 — Chống sử dụng vé nhiều lần

| Mục | Nội dung |
|---|---|
| Tên chức năng | Chống dùng vé nhiều lần (anti double-use) |
| Mô tả | Tập biện pháp: (1) partial unique `checkins(ticket_id) WHERE result='ACCEPTED'` + cập nhật có điều kiện (online, Phase 2); (2) QR động xoay 60 s chống ảnh chụp (Phase 4); (3) vé cũ `VOIDED` + `qr_version` vô hiệu QR cũ sau cấp lại/chuyển nhượng; (4) offline (Phase 2 mở rộng): gói dữ liệu xác minh + đồng bộ, phát hiện và cảnh báo trùng `REJECTED_DUPLICATE_OFFLINE`; (5) cảnh báo khi một vé bị quét ở ≥ 2 cổng trong 2 phút — quy tắc này nay thuộc bộ quy tắc quét bất thường của FEAT-TKT-021 (BR-TKT-038). |
| Mục đích | Thực thi INV-006 trong mọi điều kiện mạng; định lượng rủi ro khi offline. |
| Actor | Hệ thống; Staff; Operator (bật offline, xử lý cảnh báo) |
| Điều kiện trước | Online: không. Offline: Operator bật `gates.offline_enabled`, thiết bị đã tải gói dữ liệu ≤ 30 phút trước. |
| Điều kiện sau | Online: đúng 1 `ACCEPTED`/vé. Offline: lượt chấp nhận thứ hai bị ghi `REJECTED_DUPLICATE_OFFLINE` khi đồng bộ, kèm alert. |
| Input | Online: như FEAT-TKT-006. Offline sync: `[{scanId, ticketRef, qrVersion, scannedAt, deviceId, gateId, localResult}]`. |
| Output | Online: kết quả quét. Sync: `{accepted, duplicates[], rejected[]}`. |
| Business Rules | BR-TKT-004, BR-TKT-007, BR-TKT-008, BR-TKT-022 |
| Main Flow | Online: xem FEAT-TKT-006. Offline: 1. Thiết bị tải gói (danh sách `ticketRef` hash, version, section, trạng thái; khóa công khai) → 2. Quét: xác minh chữ ký cục bộ + tra gói + bảng check-in cục bộ → 3. Đồng bộ mỗi 30 s khi có mạng → 4. Server áp dụng theo thứ tự `scannedAt`: lần đầu `ACCEPTED`, lần sau `REJECTED_DUPLICATE_OFFLINE`. |
| Alternative Flow | A1. Mạng mất khi offline chưa bật → app chuyển màn hình "Mất kết nối — chuyển khách sang cổng khác/hotspot dự phòng", không cho check-in. |
| Exception Flow | E1. Gói dữ liệu quá 30 phút → thiết bị tự khóa quét offline. E2. Xung đột → alert Operator + Organizer, ghi vào stats `duplicates`. |
| Validation | `scannedAt` không lớn hơn `receivedAt` + 60 s (chống đồng hồ sai). |
| Permissions | PERM-TKT-012, PERM-TKT-016 `checkin_offline.manage` |
| Màn hình liên quan | SCR-TKT-005, SCR-TKT-007 |
| API dự kiến | API-TKT-012, API-TKT-021, API-TKT-022 |
| Dependencies | MOD-14 (alert) |
| Priority | Phase 2 (online); Phase 2 mở rộng (offline) |
| Acceptance Criteria | AC-TKT-012, AC-TKT-013 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-TKT-008 — Thu hồi vé

| Mục | Nội dung |
|---|---|
| Tên chức năng | Thu hồi vé (revoke) |
| Mô tả | Chuyển vé `ISSUED/LOCKED → REVOKED` (không có vé thay thế) khi: refund được duyệt (`payment.refund.approved`), gian lận (Operator/Organizer/Admin, lý do bắt buộc). Với refund, áp dụng [WF16](../../07-workflows/wf16-order-cancellation-refund.md) và DM-OPEN-02, chưa bật bán lại trước quyết định PO. |
| Mục đích | Vé không còn quyền vào cửa khi tiền đã được hoàn hoặc vé bất hợp lệ. |
| Actor | Hệ thống (refund), Operator, Organizer, Admin |
| Điều kiện trước | Vé `ISSUED` hoặc `LOCKED`. |
| Điều kiện sau | Vé `REVOKED` (terminal), `revoke_reason`; tồn kho xử lý theo WF16 với refund, không suy từ trạng thái vé; event `ticket.ticket.revoked`; QR bị từ chối. |
| Input | `ticketId`, `reason` (`REFUND`, `PERFORMANCE_CANCELLED`, `FRAUD`, `DISPUTE`), `note`. |
| Output | `{ ticketId, status: REVOKED }` |
| Business Rules | BR-TKT-015, BR-TKT-019, BR-TKT-024, BR-TKT-027, BR-TKT-002 |
| Main Flow | Refund: 1. Nhận `payment.refund.approved` → 2. Tìm vé hợp lệ của các `orderItemIds` → 3. TX: vé `REVOKED` + outbox, BKG xử lý tồn kho theo WF16. Thủ công: 1. Operator mở SCR-TKT-011 → 2. Chọn lý do + ghi chú → 3. Như bước 3. |
| Alternative Flow | A1. Vé đã `CHECKED_IN` khi refund được duyệt (race) → không thu hồi, phát `ticket.ticket.revoke_skipped` để MOD-08 đưa vào đối soát. |
| Exception Flow | E1. Vé đã `REVOKED/VOIDED` → idempotent, 200 trạng thái hiện tại. E2. Staff gọi → 403 (SOD-05). |
| Validation | `note` 10–500 ký tự với thu hồi thủ công. |
| Permissions | PERM-TKT-009 `ticket.revoke` |
| Màn hình liên quan | SCR-TKT-011 |
| API dự kiến | API-TKT-008 |
| Dependencies | MOD-08 (event), MOD-04 (owner tồn kho), MOD-02 (`refund_returns_inventory`) |
| Priority | Phase 2 |
| Acceptance Criteria | AC-TKT-014, AC-TKT-015 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-TKT-009 — Cấp lại vé

| Mục | Nội dung |
|---|---|
| Tên chức năng | Cấp lại vé (reissue) |
| Mô tả | Trong một transaction: vé cũ `VOIDED` (`void_reason=REISSUE`), vé mới `ISSUED` (ticketRef mới, `replaces_ticket_id`, cùng chủ sở hữu). Dùng khi: khách nghi lộ QR/PDF (Phase 2 mở rộng), Operator hỗ trợ theo support case (Phase 2 — "phát hành lại vé theo quyền hạn", đặc tả 9.1), MOD-12 đổi ghế sau khi khách chấp nhận phương án (Phase 4 — vé mới gắn `performance_seat_id` mới, ghế mới đang `RECOVERY_HOLD`, đổi ghế qua port MOD-04 cùng TX). Mỗi lần cấp lại phát thêm `ticket.ticket.reissued { oldTicketId, newTicketId, reason, actorType }` (canonical event mới của TKT) bên cạnh `ticket.ticket.voided` + `ticket.ticket.issued`; Notification Center MOD-14 gửi lại email vé mới (FEAT-TKT-014). |
| Mục đích | Vô hiệu hoàn toàn QR cũ; hiện thực "phát hành lại vé" của trụ cột Recovery. |
| Actor | Customer (Phase 2 mở rộng), Operator, hệ thống (MOD-12) |
| Điều kiện trước | Vé `ISSUED` (không `CHECKED_IN`, không `LOCKED`); trước giờ diễn; khách tự yêu cầu: `reissue_count < 3`. Đổi ghế: có `recoveryOfferId` đã `ACCEPTED` (INV-011). |
| Điều kiện sau | Đúng một vé hợp lệ cho ghế (INV-002); events `ticket.ticket.voided` + `ticket.ticket.issued` + `ticket.ticket.reissued`. |
| Input | `ticketId`, `reason` (`QR_COMPROMISED`, `SUPPORT`, `RECOVERY_SEAT_CHANGE`), `newPerformanceSeatId?`, `recoveryOfferId?`, `Idempotency-Key`. |
| Output | `{ oldTicketId, newTicketId, newTicketRef }` |
| Business Rules | BR-TKT-016, BR-TKT-023, BR-TKT-027, BR-TKT-028 |
| Main Flow | 1. Yêu cầu → 2. Khóa vé `FOR UPDATE` → 3. Kiểm tra điều kiện → 4. VOID cũ → 5. INSERT mới (+ đổi ghế qua port nếu có) → 6. Ownership `REISSUE`/`RECOVERY` → 7. Outbox. |
| Alternative Flow | A1. Retry cùng key → kết quả cũ. |
| Exception Flow | E1. Đã check-in → 409 `TKT_TICKET_ALREADY_USED`. E2. Quá số lần → 422 `TKT_REISSUE_LIMIT_EXCEEDED`. E3. Đổi ghế không có offer chấp nhận → 422 `TKT_SEAT_CHANGE_NOT_CONSENTED`. |
| Validation | `reason` ∈ enum; `newPerformanceSeatId` cùng suất diễn. |
| Permissions | PERM-TKT-007 `ticket.reissue.own`, PERM-TKT-008 `ticket.reissue` |
| Màn hình liên quan | SCR-TKT-002, SCR-TKT-011 |
| API dự kiến | API-TKT-006, API-TKT-007 |
| Dependencies | MOD-04 (port đổi ghế), MOD-12, MOD-14 (Notification Center) |
| Priority | Phase 2 (Operator; khách tự yêu cầu là Phase 2 mở rộng); Phase 4 (đổi ghế từ MOD-12) |
| Acceptance Criteria | AC-TKT-016, AC-TKT-017, AC-TKT-061 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-TKT-010 — Chuyển quyền sở hữu

| Mục | Nội dung |
|---|---|
| Tên chức năng | Tặng vé / chuyển quyền sở hữu cho tài khoản khác (người nhận chấp nhận) |
| Mô tả | Khách tặng hoặc chuyển vé **không kèm giá bán** cho người nhận (email của tài khoản đã xác thực); chuyển có giá là bán lại (MOD-10). **Cập nhật theo đặc tả v2 (9.2, WF17/WF18) — thay luồng tức thì của vòng 1 (OD-TKT-3 đã chốt: cần người nhận chấp nhận)**: (1) gửi yêu cầu → phí nền tảng (nếu chính sách phí của MOD-08 > 0) thu trước, vé chuyển `LOCKED` với `lock_reason=TRANSFER`, tạo `ticket_transfers` `PENDING`, phát `ticket.transfer.requested`; (2) người nhận chấp nhận → trong một transaction vé cũ `VOIDED` (`void_reason=TRANSFER`), vé mới `ISSUED` cho người nhận, `transfer_count` +1 theo chuỗi vé, phát `ticket.transfer.accepted` + `ticket.ticket.transferred`; (3) người nhận từ chối / người chuyển hủy / hết hạn → vé `LOCKED → ISSUED`, phí được hoàn. Giới hạn (số lần chuyển, thời hạn, loại vé bị cấm) lấy từ **chính sách chuyển nhượng của MOD-10** (Resale Policy, đặc tả 10.4) và quyền chuyển nhượng theo hạng vé của MOD-02 (đặc tả 2.5) — BR-TKT-033. |
| Mục đích | Cho phép tặng/nhượng vé hợp lệ, người nhận chủ động xác nhận, có kiểm soát để hạn chế phe vé. |
| Actor | Customer (người chuyển); Customer (người nhận) |
| Điều kiện trước | Hạng vé cho phép chuyển (MOD-02) và chính sách của MOD-10 cho phép; vé `ISSUED`; trước hạn chót chuyển nhượng; chưa vượt số lần chuyển của chuỗi vé; người nhận tồn tại, email đã xác thực, ≠ người chuyển, không bị khóa; vé không có yêu cầu chuyển `PENDING` khác. |
| Điều kiện sau | Khi chấp nhận: vé cũ `VOIDED`, vé mới `ISSUED` cho người nhận; ownership `TRANSFER` có `transfer_id`; events `ticket.ticket.voided`, `ticket.ticket.issued`, `ticket.ticket.transferred`, `ticket.transfer.accepted`; thông báo hai bên qua Notification Center MOD-14. Khi từ chối/hủy/hết hạn: vé `ISSUED`, transfer `DECLINED`/`CANCELLED`/`EXPIRED`, phí đã hoàn. |
| Input | Yêu cầu: `ticketId`, `recipientEmail`, `message?` (lời nhắn tặng ≤ 200 ký tự), `Idempotency-Key`. Phản hồi: `transferId`, hành động `accept`/`decline` (người nhận) hoặc `cancel` (người chuyển). |
| Output | `{ transferId, status: PENDING, expiresAt, recipientMasked, feeCharged }`; khi chấp nhận `{ transferId, newTicketId }` |
| Business Rules | BR-TKT-017, BR-TKT-018, BR-TKT-033, BR-TKT-003, BR-TKT-027, BR-TKT-028 |
| Main Flow | 1. Nhập email → 2. Hệ thống tra người nhận (MOD-01), hiển thị tên che + phí + hạn chấp nhận → 3. Xác nhận → 4. PAY `holdTransferFee(transferId)` (API-PAY-021, giữ phí trên ví) → 5. TX: khóa vé `LOCKED(TRANSFER)` + `ticket_transfers PENDING` + outbox `ticket.transfer.requested` → 6. Người nhận mở SCR-TKT-013, chấp nhận → 7. TX: VOID + ISSUE + ownership + outbox; sau commit PAY `captureTransferFee(transferId)` (chốt phí, idempotent) → 8. Thông báo hai bên. |
| Alternative Flow | A1. Phí = 0 (mặc định đề xuất cho tặng vé) → bỏ bước 4. A2. Người nhận từ chối hoặc người chuyển hủy trước khi chấp nhận → mở khóa vé, `releaseTransferFee` (nhả phí giữ). A3. Hết hạn chấp nhận (`expires_at`) → job chuyển `EXPIRED`, mở khóa, nhả phí giữ. A4. Người nhận chưa có tài khoản → không hỗ trợ (yêu cầu đăng ký trước, tránh gửi vé tới email chưa xác thực). |
| Exception Flow | E1. Không đủ số dư phí → 402 `TKT_TRANSFER_FEE_FAILED`. E2. TX khóa vé lỗi sau khi giữ phí → `releaseTransferFee` (bù trừ). E3. Sau hạn chót → 422 `TKT_TRANSFER_CUTOFF_PASSED`. E4. Quá số lần → 422 `TKT_TRANSFER_LIMIT_EXCEEDED`. E5. Người nhận không hợp lệ → 422 `TKT_RECIPIENT_INVALID` (thông điệp chung). E6. Loại vé/hạng vé bị cấm chuyển → 422 `TKT_TRANSFER_NOT_ALLOWED`. E7. Chấp nhận khi transfer không còn `PENDING` → 409 `TKT_TRANSFER_NOT_PENDING`. E8. Refund được duyệt hoặc suất bị hủy khi đang `PENDING` → vé `REVOKED`, transfer `FAILED`, nhả phí giữ (EC-TKT-021). |
| Validation | Email hợp lệ ≤ 254 ký tự; `message` ≤ 200 ký tự, không HTML; rate limit 5 lần tra người nhận/phút. |
| Permissions | PERM-TKT-006 `ticket.transfer.own` (gửi, hủy), PERM-TKT-021 `ticket.transfer.respond.own` (chấp nhận, từ chối) |
| Màn hình liên quan | SCR-TKT-003, SCR-TKT-013 |
| API dự kiến | API-TKT-005, API-TKT-029, API-TKT-030, API-TKT-031, API-TKT-032 |
| Dependencies | MOD-08 (phí, API-PAY-021), MOD-01 (người nhận), MOD-02 (quyền chuyển nhượng theo hạng vé), MOD-10 (chính sách chuyển nhượng), MOD-14 (thông báo) |
| Priority | Phase 2 (mở rộng) |
| Acceptance Criteria | AC-TKT-018, AC-TKT-019, AC-TKT-020, AC-TKT-037, AC-TKT-038, AC-TKT-039, AC-TKT-040 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-TKT-011 — Thống kê check-in

| Mục | Nội dung |
|---|---|
| Tên chức năng | Thống kê check-in thời gian thực |
| Mô tả | Số vé hợp lệ, đã check-in, tỷ lệ, lượt từ chối theo lý do, theo cổng và bucket 5 phút; đẩy WS `checkin.stats_updated` mỗi 5 s cho Organizer/Operator; Analyst đọc dữ liệu tổng hợp. Không PII. **Mở rộng (đặc tả 9.4 "theo dõi tốc độ check-in")**: tốc độ theo cổng = lượt `ACCEPTED`/phút (trung bình trượt 5 phút), số vé còn chờ vào của các khu gán cho cổng, tỷ lệ sử dụng công suất `capacity_per_minute` — dữ liệu đầu vào của FEAT-TKT-020. |
| Mục đích | Điều phối nhân sự cổng, phát hiện bất thường (nhiều vé bị từ chối, trùng offline). |
| Actor | Organizer, Operator, Analyst, Venue Manager (địa điểm của mình), Staff (số của cổng mình) |
| Điều kiện trước | Suất diễn có vé. |
| Điều kiện sau | Read-only. |
| Input | `performanceId`, `groupBy` (`gate`,`bucket`,`tier`,`section`), `from`, `to`. |
| Output | `{ issued, checkedIn, rate, rejectedByReason, byGate[], timeline[] }` |
| Business Rules | BR-TKT-025 |
| Main Flow | 1. Mở dashboard → 2. API trả snapshot → 3. Subscribe WS phòng `performance:{id}:checkin` → 4. Nhận delta 5 s/lần. |
| Alternative Flow | A1. Mất WS → poll 10 s. |
| Exception Flow | E1. Ngoài scope → 404 `TKT_NOT_FOUND`. |
| Validation | `from ≤ to`. |
| Permissions | PERM-TKT-013 `checkin_stats.read`, PERM-TKT-018 `checkin.read` |
| Màn hình liên quan | SCR-TKT-006, SCR-TKT-007 |
| API dự kiến | API-TKT-020 |
| Dependencies | MOD-14 (WebSocket gateway); MOD-11 (khung báo cáo, xuất CSV/Excel/PDF cho dashboard check-in tổng hợp) |
| Priority | Phase 2 |
| Acceptance Criteria | AC-TKT-021, AC-TKT-022, AC-TKT-046 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-TKT-012 — Cổng & phân công Staff (bổ trợ)

| Mục | Nội dung |
|---|---|
| Tên chức năng | Quản lý cổng và phân công Staff |
| Mô tả | ~~Organizer/Venue Manager tạo cổng cho địa điểm~~ — **Cập nhật theo domain-model §2 (ADR-014)**: danh mục cổng vật lý của địa điểm là `venue_gates` của MOD-02; TKT sở hữu `gates` là **cổng vận hành theo suất diễn**, sinh từ `venue_gates` (API-TKT-037) và cho phép Organizer/Venue Manager bật/tắt, gán khu (`allowed_section_ids`) và công suất `capacity_per_minute` cho từng suất. Organizer phân công Staff (thành viên tổ chức) cho suất diễn + cổng; TKT gọi MOD-01 tạo role assignment `STAFF` scope `PERFORMANCE` hết hạn = giờ kết thúc + 24 h. Thu hồi có hiệu lực ngay. |
| Mục đích | Thực thi phạm vi Assigned (SOD-05, least privilege). |
| Actor | Organizer, Venue Manager (cổng) |
| Điều kiện trước | Địa điểm thuộc tổ chức; Staff là thành viên tổ chức. |
| Điều kiện sau | `gates` / `staff_assignments` `ACTIVE`; Staff thấy ca ở SCR-TKT-004. |
| Input | Gate: `performanceId` (sinh từ `venue_gates`), cập nhật `name`, `allowedSectionIds[]`, `capacityPerMinute`, `status`. Assignment: `userId`, `performanceId`, `gateId?`. |
| Output | Gate / assignment. |
| Business Rules | BR-TKT-011, BR-TKT-020, BR-TKT-021, BR-TKT-047 |
| Main Flow | 1. Sinh cổng của suất từ `venue_gates` (SCR-TKT-008) và gán khu/công suất → 2. Mở SCR-TKT-009 chọn suất diễn → 3. Chọn Staff + cổng → 4. Lưu → 5. Thông báo Staff (Notification Center MOD-14). |
| Alternative Flow | A1. `gateId` rỗng → Staff dùng được mọi cổng của suất diễn. A2. Vô hiệu cổng (`INACTIVE`) → quét tại cổng đó bị từ chối. |
| Exception Flow | E1. Staff không thuộc tổ chức → 422 `TKT_STAFF_NOT_MEMBER`. E2. Trùng mã cổng trong suất → 409 `TKT_GATE_CODE_EXISTS`. E3. Suất diễn đã kết thúc + 24 h → 422 `TKT_PERFORMANCE_ENDED`. E4. Địa điểm chưa khai báo `venue_gates` → 422 `TKT_VENUE_GATES_MISSING`. |
| Validation | `code` 1–16 ký tự `[A-Z0-9-]`; `allowedSectionIds` thuộc seat map đang dùng. |
| Permissions | PERM-TKT-014 `gate.manage`, PERM-TKT-015 `staff_assignment.manage` |
| Màn hình liên quan | SCR-TKT-008, SCR-TKT-009 |
| API dự kiến | API-TKT-016, API-TKT-017, API-TKT-018, API-TKT-019, API-TKT-037, API-TKT-038 (API-TKT-014, 015 Deprecated (ADR-014) → API-TKT-037, 038) |
| Dependencies | MOD-01 (role assignment), MOD-02 (`venue_gates`, performance), MOD-03 (sections) |
| Priority | Phase 2 |
| Acceptance Criteria | AC-TKT-023, AC-TKT-024, AC-TKT-049 |
| Implementation Status | ⬜ Not Started (Planned) |

---

## Feature bổ sung theo đặc tả v2 (20/12/2026, lần 2)

## FEAT-TKT-013 — Thông tin người tham dự

| Mục | Nội dung |
|---|---|
| Tên chức năng | Gán thông tin người tham dự cho từng vé |
| Mô tả | Chủ vé ghi tên (và tùy chọn email liên hệ) của người sẽ dùng vé — ví dụ mua 4 vé cho gia đình. Người tham dự **không** phải chủ sở hữu (INV-007 không đổi): quyền chuyển, hoàn, cấp lại vẫn thuộc chủ vé. Sự kiện có thể bắt buộc tên người tham dự (`event_policies.attendee_name_required`), khi đó app nhắc bổ sung trước hạn chót sửa. Staff thấy tên người tham dự dạng che khi quét; tên đầy đủ chỉ hiển thị trong luồng ngoại lệ đối chiếu giấy tờ (FEAT-TKT-019). |
| Mục đích | Đáp ứng đặc tả 9.1 "Gán thông tin người tham dự"; hỗ trợ đối chiếu tại cổng cho sự kiện yêu cầu vé định danh. |
| Actor | Customer (chủ vé) |
| Điều kiện trước | Vé `ISSUED` thuộc khách; trước hạn chót sửa `ticket.attendee_edit_cutoff_minutes` (đề xuất 120 phút trước giờ diễn). |
| Điều kiện sau | `tickets.attendee_name`, `attendee_email` cập nhật; audit; khi chuyển nhượng được chấp nhận, thông tin người tham dự của vé mới để trống cho người nhận tự nhập. |
| Input | `ticketId`, `attendeeName` (2–100 ký tự), `attendeeEmail?` |
| Output | Vé với `attendee { nameMasked, hasEmail }` |
| Business Rules | BR-TKT-029, BR-TKT-012 |
| Main Flow | 1. Khách mở SCR-TKT-002 → 2. Nhập tên người tham dự → 3. API-TKT-025 lưu → 4. Hiển thị trên vé và PDF (tên che). |
| Alternative Flow | A1. Khách để trống → người tham dự mặc định là chủ vé. A2. Mỗi vé một người tham dự; không gán một người cho nhiều vé cùng suất. |
| Exception Flow | E1. Sau hạn chót → 422 `TKT_ATTENDEE_EDIT_CLOSED`. E2. Vé không `ISSUED` → 409 `TKT_TICKET_NOT_ACTIVE`. |
| Validation | `attendeeName` 2–100 ký tự Unicode chữ cái, khoảng trắng, dấu `.`/`-`; `attendeeEmail` ≤ 254 ký tự. |
| Permissions | PERM-TKT-019 `ticket.attendee.update.own` |
| Màn hình liên quan | SCR-TKT-002 |
| API dự kiến | API-TKT-025 |
| Dependencies | MOD-02 (`event_policies.attendee_name_required`, giờ diễn) |
| Priority | Phase 2 |
| Acceptance Criteria | AC-TKT-027, AC-TKT-028 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-TKT-014 — Gửi vé qua email

| Mục | Nội dung |
|---|---|
| Tên chức năng | Gửi vé qua email qua Notification Center |
| Mô tả | TKT không tự gửi email: khi phát `ticket.ticket.issued` (gộp theo `orderId`), `ticket.ticket.reissued`, `ticket.ticket.transferred`, Notification Center MOD-14 tiêu thụ event và render template do TKT cung cấp (`TICKET_ISSUED`, `TICKET_REISSUED`, `TICKET_RECEIVED`) tới email đã xác thực của chủ vé. Email gồm thông tin sự kiện/suất/ghế, link mở vé trong app và tệp PDF vé (QR tĩnh ký số, Phase 2). Khách có thể yêu cầu gửi lại (API-TKT-026); TKT gọi service interface của Notification Center với khóa idempotency theo `ticketId` + giờ. Trạng thái gửi đọc từ Notification Center; `notification.delivery.failed` làm vé hiển thị cảnh báo. |
| Mục đích | Đáp ứng đặc tả 9.1 "Gửi vé qua email" và V.1 "Thông báo phát hành vé" mà không trùng chức năng của MOD-14. |
| Actor | Hệ thống; Customer (gửi lại) |
| Điều kiện trước | Vé `ISSUED`; chủ vé có email đã xác thực (MOD-01). |
| Điều kiện sau | Một email cho mỗi đơn (không gửi N email cho N vé); gửi lại được ghi audit. |
| Input | Event `ticket.ticket.issued` (gộp `orderId`); gửi lại: `ticketId`. |
| Output | Yêu cầu gửi tới Notification Center; gửi lại: 202 `{ requestedAt }`. |
| Business Rules | BR-TKT-030, BR-TKT-026 |
| Main Flow | 1. TKT commit vé + outbox `ticket.ticket.issued` → 2. Notification Center tiêu thụ, gộp theo `orderId`, gọi TKT lấy PDF (service interface nội bộ) → 3. Gửi email template `TICKET_ISSUED` → 4. Trạng thái gửi lưu ở `notification_deliveries` (MOD-14). |
| Alternative Flow | A1. Khách bấm "Gửi lại email" → API-TKT-026 → Notification Center gửi lại với vé hiện hành (không bao giờ gửi PDF của vé đã `VOIDED`). A2. Sự kiện tắt QR tĩnh → email không đính kèm PDF có QR, chỉ có link mở app. |
| Exception Flow | E1. Vượt 3 lần/giờ/vé → 429 `TKT_RATE_LIMITED`. E2. Vé không `ISSUED` → 409 `TKT_TICKET_NOT_ACTIVE`. E3. `notification.delivery.failed` → vé hiển thị "Email chưa gửi được", khách kiểm tra email trong hồ sơ (MOD-01). |
| Validation | `ticketId` thuộc khách. |
| Permissions | PERM-TKT-020 `ticket.email.resend.own` |
| Màn hình liên quan | SCR-TKT-001, SCR-TKT-002 |
| API dự kiến | API-TKT-026 |
| Dependencies | MOD-14 (Notification Center: template, gửi, gửi lại khi lỗi), MOD-01 (email đã xác thực) |
| Priority | Phase 2 |
| Acceptance Criteria | AC-TKT-029, AC-TKT-030 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-TKT-015 — Vé của tôi theo nhóm

| Mục | Nội dung |
|---|---|
| Tên chức năng | Danh sách vé đã mua theo nhóm: sắp sử dụng, đã sử dụng, đã hủy, đang chuyển nhượng |
| Mô tả | Mở rộng API-TKT-001 bằng tham số `group`. Ánh xạ cố định (BR-TKT-031): **Sắp sử dụng** = `ISSUED` hoặc `LOCKED(RECOVERY)` của suất chưa kết thúc; **Đã sử dụng** = `CHECKED_IN`; **Đã hủy** = `REVOKED` và `VOIDED` do chuyển đi/bán lại mà khách là chủ cũ (hiển thị "Đã chuyển cho …"); **Đang chuyển nhượng** = `LOCKED` với `lock_reason` ∈ {`TRANSFER`, `RESALE`} + yêu cầu chuyển đến đang chờ khách chấp nhận; **Tất cả vé đã mua** = hợp của các nhóm. Vé `VOIDED` do cấp lại/đổi ghế không hiển thị (đã có vé thay thế cùng chủ). |
| Mục đích | Đáp ứng 5 gạch đầu dòng đầu của đặc tả 9.2. |
| Actor | Customer |
| Điều kiện trước | Đăng nhập. |
| Điều kiện sau | Read-only. |
| Input | `group` ∈ {`ALL`, `UPCOMING`, `USED`, `CANCELLED`, `TRANSFERRING`}, `cursor`, `limit` |
| Output | Danh sách thẻ vé kèm `group`, `badge` (Mới, Đang chờ người nhận, Đang niêm yết, Chờ phương án phục hồi), số lượng mỗi nhóm. |
| Business Rules | BR-TKT-031, BR-TKT-003 |
| Main Flow | 1. Mở SCR-TKT-001 → 2. Tab mặc định "Sắp sử dụng" → 3. API-TKT-001 `group=UPCOMING` → 4. Đổi tab gọi lại API với `group` khác. |
| Alternative Flow | A1. WS `ticket.status_changed` → di chuyển thẻ vé giữa các tab không cần tải lại. |
| Exception Flow | E1. `group` không hợp lệ → 400 `TKT_VALIDATION_FAILED`. |
| Validation | `limit` 1–100. |
| Permissions | PERM-TKT-001 `ticket.read.own` |
| Màn hình liên quan | SCR-TKT-001, SCR-TKT-013 |
| API dự kiến | API-TKT-001 (mở rộng `group`), API-TKT-029 |
| Dependencies | MOD-02 (giờ kết thúc suất), MOD-10 (vé đang niêm yết — trạng thái `LOCKED(RESALE)` do TKT lưu) |
| Priority | Phase 2 |
| Acceptance Criteria | AC-TKT-031, AC-TKT-032 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-TKT-016 — Chi tiết vé, vị trí ghế, hướng dẫn vào cửa

| Mục | Nội dung |
|---|---|
| Tên chức năng | Xem chi tiết vé, vị trí ghế trên sơ đồ và hướng dẫn vào cửa |
| Mô tả | Trang chi tiết (SCR-TKT-002) bổ sung: (1) **vị trí ghế** — sơ đồ thu nhỏ của `seat_map_version` của suất (MOD-03, chỉ đọc) tô sáng ghế của vé, khu/hàng/ghế, cảnh báo nếu ghế có thuộc tính hạn chế tầm nhìn (`map_seats.view_restriction`); (2) **hướng dẫn vào cửa** (SCR-TKT-014) — cổng phù hợp tính từ `gates.allowed_section_ids` của suất, giờ mở cổng (= đầu cửa sổ check-in), tiện ích từ `venue_amenities` (MOD-02), lưu ý mang giấy tờ nếu sự kiện yêu cầu tên người tham dự, và **điều phối đang hiệu lực** (FEAT-TKT-020) nếu khu của vé được chuyển sang cổng khác. |
| Mục đích | Đáp ứng đặc tả 9.2 "Xem chi tiết vé", "Xem vị trí ghế", "Xem hướng dẫn vào cửa"; giảm khách đi nhầm cổng. |
| Actor | Customer |
| Điều kiện trước | Vé thuộc khách (vé đã hủy chỉ xem thông tin, không có hướng dẫn). |
| Điều kiện sau | Read-only. |
| Input | `ticketId` |
| Output | `{ seat: {section, row, number, label, viewRestriction?}, mapPreview: {versionId, highlightSeatId}, gates: [{code, name, recommended, redirectedFrom?}], doorsOpenAt, instructions[] }` |
| Business Rules | BR-TKT-010, BR-TKT-020, BR-TKT-037 |
| Main Flow | 1. Mở vé → 2. API-TKT-002 + API-TKT-027 → 3. Hiển thị sơ đồ thu nhỏ và cổng khuyến nghị. |
| Alternative Flow | A1. Suất chưa sinh cổng (FEAT-TKT-012) → chỉ hiển thị giờ mở cổng và ghi chú "Cổng vào sẽ được cập nhật". A2. Có điều phối → banner "Khu B vui lòng vào cổng G3 tới 19:40". |
| Exception Flow | E1. Vé người khác → 404 `TKT_NOT_FOUND`. |
| Validation | `ticketId` UUID. |
| Permissions | PERM-TKT-001 `ticket.read.own` |
| Màn hình liên quan | SCR-TKT-002, SCR-TKT-014 |
| API dự kiến | API-TKT-002, API-TKT-027 |
| Dependencies | MOD-03 (sơ đồ, thuộc tính ghế), MOD-02 (`venue_amenities`, giờ diễn) |
| Priority | Phase 2 |
| Acceptance Criteria | AC-TKT-033, AC-TKT-034 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-TKT-017 — Yêu cầu hoàn vé từ "Vé của tôi"

| Mục | Nội dung |
|---|---|
| Tên chức năng | Điểm vào yêu cầu hoàn vé |
| Mô tả | TKT chỉ là **điểm vào**: tính điều kiện phía vé (vé `ISSUED`, không `LOCKED`, chưa `CHECKED_IN`, khách đang sở hữu và là người mua của `order_item`, chưa có refund đang xử lý) và trả lý do nếu không đủ; khi đủ, chuyển khách tới màn hình yêu cầu hoàn tiền của MOD-08 (SCR-PAY-004, API-PAY-008). Chính sách hoàn (tỷ lệ, hạn chót, phí) và phê duyệt thuộc MOD-08. Trong lúc chờ duyệt vé giữ `ISSUED` (domain-model §6); vé chỉ bị thu hồi khi refund `APPROVED` (FEAT-TKT-008). |
| Mục đích | Đáp ứng đặc tả 9.2 "Yêu cầu hoàn vé" mà không trùng logic hoàn tiền của MOD-08. |
| Actor | Customer |
| Điều kiện trước | Vé thuộc khách. |
| Điều kiện sau | Read-only phía TKT; yêu cầu hoàn tiền được tạo ở MOD-08. |
| Input | `ticketId` |
| Output | `{ eligible, reasons[], orderId, orderItemId }` |
| Business Rules | BR-TKT-032, BR-TKT-019 |
| Main Flow | 1. Bấm "Yêu cầu hoàn vé" → 2. API-TKT-028 → 3. Đủ điều kiện → mở SCR-PAY-004 với `orderItemId` → 4. MOD-08 xử lý. |
| Alternative Flow | A1. Vé nhận qua chuyển nhượng → không đủ điều kiện, gợi ý liên hệ người chuyển hoặc tạo yêu cầu hỗ trợ (FEAT-TKT-022). |
| Exception Flow | E1. Vé `LOCKED` → `reasons=[TICKET_LOCKED]`. E2. Vé `CHECKED_IN` → `reasons=[TICKET_USED]`. E3. Refund đang xử lý → `reasons=[REFUND_IN_PROGRESS]`. |
| Validation | `ticketId` UUID thuộc khách. |
| Permissions | PERM-TKT-001 `ticket.read.own`; tạo refund theo PERM-PAY-008 của MOD-08 |
| Màn hình liên quan | SCR-TKT-002 (nút), SCR-PAY-004 (MOD-08) |
| API dự kiến | API-TKT-028; API-PAY-008 (MOD-08) |
| Dependencies | MOD-08 (trạng thái refund, chính sách hoàn), MOD-04 (người mua của đơn) |
| Priority | Phase 2 |
| Acceptance Criteria | AC-TKT-035, AC-TKT-036 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-TKT-018 — Check-in bằng mã vé thủ công

| Mục | Nội dung |
|---|---|
| Tên chức năng | Nhập mã vé thủ công khi không quét được QR |
| Mô tả | Khi QR mờ, màn hình điện thoại vỡ hoặc camera hỏng, Staff nhập `ticketRef` (26 ký tự base32, in dưới QR và trên PDF theo nhóm 4 ký tự). Vì không có chữ ký, server bổ sung: (1) bước xem trước — Staff xác nhận khu-hàng-ghế/tên người tham dự (che) khớp với khách; (2) hạn mức chặt hơn (20 lượt/phút/thiết bị); (3) sai 5 lần liên tiếp → khóa nhập thủ công trên thiết bị 5 phút. Mọi kiểm tra còn lại giống FEAT-TKT-005/006; `checkins.input_method = MANUAL`. |
| Mục đích | Đáp ứng đặc tả 9.3 "Nhập mã vé thủ công" mà không mở đường dò mã vé. |
| Actor | Staff (Assigned) |
| Điều kiện trước | Assignment `ACTIVE`. |
| Điều kiện sau | Như FEAT-TKT-006 (vé `CHECKED_IN`) hoặc lượt từ chối được ghi. |
| Input | `ticketRef`, `gateId`, `deviceId`, `scanId`, `confirm` (bool) |
| Output | `confirm=false`: `{ preview: { seatLabel, tier, attendeeMasked, status } }`; `confirm=true`: kết quả như API-TKT-012. |
| Business Rules | BR-TKT-034, BR-TKT-004, BR-TKT-011, BR-TKT-013, BR-TKT-026 |
| Main Flow | 1. SCR-TKT-015 nhập mã → 2. API-TKT-033 `confirm=false` trả xem trước → 3. Staff đối chiếu → 4. Gửi `confirm=true` → 5. Check-in nguyên tử như FEAT-TKT-006. |
| Alternative Flow | A1. Thông tin không khớp → Staff hủy, có thể mở ngoại lệ (FEAT-TKT-019) hoặc tạo yêu cầu hỗ trợ hộ khách (FEAT-TKT-022). |
| Exception Flow | E1. Mã không tồn tại/sai định dạng → `REJECTED_INVALID_CODE`, tăng bộ đếm sai. E2. 5 lần sai liên tiếp → 429 `TKT_MANUAL_ENTRY_LOCKED`. E3. Các lý do từ chối khác như FEAT-TKT-005. |
| Validation | `ticketRef` regex `^[A-Z2-7]{26}$` sau khi server bỏ dấu cách/gạch và chuyển chữ hoa. |
| Permissions | PERM-TKT-022 `ticket.checkin_manual.assigned` |
| Màn hình liên quan | SCR-TKT-015 |
| API dự kiến | API-TKT-033 |
| Dependencies | Như FEAT-TKT-006 |
| Priority | Phase 2 |
| Acceptance Criteria | AC-TKT-041, AC-TKT-042 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-TKT-019 — Ngoại lệ check-in có phê duyệt

| Mục | Nội dung |
|---|---|
| Tên chức năng | Xử lý ngoại lệ check-in có phê duyệt |
| Mô tả | Khi lượt quét bị từ chối vì lý do **có thể châm chước**, Staff tạo yêu cầu ngoại lệ thay vì tự cho vào. Lý do được phép (BR-TKT-035): `OUTSIDE_WINDOW` (đến muộn sau giờ đóng cửa sổ), `WRONG_GATE` (cổng đúng bị đóng/quá tải mà chưa có điều phối), `QR_UNREADABLE` (khách không có QR, đã đối chiếu giấy tờ với tên người tham dự), `EXPIRED_TOKEN`/`OLD_VERSION` (Phase 4, QR động tải trước hết hạn). **Không bao giờ** được ngoại lệ cho `ALREADY_CHECKED_IN` (INV-006), `VOIDED`, `REVOKED`, `LOCKED`, `WRONG_EVENT`, `WRONG_PERFORMANCE`, `PERFORMANCE_CANCELLED`. TKT tạo `checkin_exceptions` `PENDING_APPROVAL` và một approval request qua **engine phê duyệt chung của MOD-01** (`subject_type=CHECKIN_EXCEPTION`); Organizer của sự kiện hoặc Operator duyệt (người duyệt ≠ người yêu cầu). Khi nhận `identity.approval.approved`, TKT thực hiện check-in với cùng guard nguyên tử (`checkins` `ACCEPTED`, `exception_id`); khi `identity.approval.rejected` hoặc hết hạn 15 phút, phát `ticket.checkin.rejected` kèm `exceptionId`. |
| Mục đích | Đáp ứng đặc tả 9.3 "Xử lý ngoại lệ có phê duyệt"; giữ SOD-05 (Staff không tự vượt quy tắc). |
| Actor | Staff (yêu cầu); Organizer, Operator (duyệt) |
| Điều kiện trước | Có lượt quét bị từ chối với lý do được phép trong ≤ 10 phút trước; vé `ISSUED`. |
| Điều kiện sau | `APPROVED` → vé `CHECKED_IN`; `REJECTED`/`EXPIRED` → vé không đổi; mọi bước được audit. |
| Input | `scanId` (lượt quét gốc), `reasonCode`, `note` (10–500 ký tự), `idDocumentChecked` (bool, bắt buộc `true` với `QR_UNREADABLE`) |
| Output | `{ exceptionId, status: PENDING_APPROVAL, expiresAt }`; sau quyết định: WS `checkin.exception_decided` |
| Business Rules | BR-TKT-035, BR-TKT-004, BR-TKT-011 |
| Main Flow | 1. Staff thấy màn hình đỏ có nút "Yêu cầu ngoại lệ" (chỉ hiện với lý do được phép) → 2. API-TKT-034 → 3. TKT tạo `checkin_exceptions` + approval request (MOD-01) → 4. Người duyệt mở SCR-TKT-017 hoặc tab ngoại lệ trong SCR-TKT-007 → 5. Duyệt qua engine MOD-01 → 6. TKT tiêu thụ `identity.approval.approved` → check-in → 7. WS tới Staff. |
| Alternative Flow | A1. Người duyệt từ chối với lý do → Staff hướng dẫn khách tới quầy hỗ trợ (FEAT-TKT-022). A2. Hết 15 phút chưa quyết định → `EXPIRED`. |
| Exception Flow | E1. Lý do không được phép → 422 `TKT_EXCEPTION_NOT_ALLOWED`. E2. Đã có ngoại lệ `PENDING_APPROVAL` cho vé → 409 `TKT_EXCEPTION_EXISTS`. E3. Khi thực thi vé đã `CHECKED_IN` ở cổng khác → ngoại lệ `APPROVED` nhưng `execution_result=REJECTED_ALREADY_CHECKED_IN` (EC-TKT-023). |
| Validation | `note` 10–500 ký tự; `reasonCode` ∈ danh sách cho phép. |
| Permissions | PERM-TKT-023 `checkin_exception.request.assigned`, PERM-TKT-024 `checkin_exception.approve` |
| Màn hình liên quan | SCR-TKT-005, SCR-TKT-016, SCR-TKT-017, SCR-TKT-007 |
| API dự kiến | API-TKT-034, API-TKT-035, API-TKT-036; quyết định qua API của engine phê duyệt MOD-01 |
| Dependencies | MOD-01 (engine phê duyệt chung, `identity.approval.approved/rejected`), MOD-14 (WS, thông báo người duyệt) |
| Priority | Phase 2 |
| Acceptance Criteria | AC-TKT-043, AC-TKT-044 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-TKT-020 — Phát hiện cổng quá tải và điều phối khách

| Mục | Nội dung |
|---|---|
| Tên chức năng | Giám sát tải cổng, cảnh báo quá tải, điều phối khách sang cổng phù hợp |
| Mô tả | Từ số liệu FEAT-TKT-011, mỗi phút TKT tính cho từng cổng `ACTIVE`: lượt `ACCEPTED`/phút (trượt 5 phút), tỷ lệ so với `capacity_per_minute`, số vé chưa vào của các khu gán cho cổng. Cổng **quá tải** khi tỷ lệ ≥ `checkin.gate_overload_ratio` (đề xuất 0,9) trong 2 phút liên tiếp **và** còn ≥ `checkin.gate_backlog_min` vé chờ (đề xuất 300), hoặc Staff bấm "Báo quá tải" (API-TKT-042). Khi quá tải: WS `checkin.gate_load_alert` tới Organizer/Operator/Staff của cổng, kèm đề xuất cổng đích (cổng `ACTIVE` có tỷ lệ tải thấp nhất, ưu tiên cổng liền kề theo thứ tự trong `venue_gates`). Organizer/Operator tạo **điều phối** (`gate_dispatches`): chuyển một số khu từ cổng nguồn sang cổng đích trong một khoảng thời gian; trong thời gian đó cổng đích chấp nhận vé của các khu này (BR-TKT-037), hướng dẫn vào cửa của khách cập nhật (FEAT-TKT-016) và Notification Center gửi push tới chủ vé chưa check-in của các khu (tùy chọn). |
| Mục đích | Đáp ứng đặc tả 9.4 "Phát hiện cổng quá tải", "Điều phối khách sang cổng phù hợp". |
| Actor | Organizer, Operator (điều phối); Staff (báo quá tải, nhận chỉ dẫn); Venue Manager (xem) |
| Điều kiện trước | Suất trong cửa sổ check-in; cổng có `capacity_per_minute` (nếu không có, chỉ dùng báo cáo thủ công của Staff). |
| Điều kiện sau | Cảnh báo được ghi (event module-internal `ticket.gate.overloaded`); điều phối `ACTIVE` tới `valid_until` rồi `EXPIRED`, hoặc `CANCELLED`. |
| Input | Điều phối: `fromGateId`, `toGateId`, `sectionIds[]`, `validMinutes` (5–120), `notifyAttendees` (bool), `message?` |
| Output | `{ dispatchId, status: ACTIVE, validUntil, affectedTickets }` |
| Business Rules | BR-TKT-036, BR-TKT-037, BR-TKT-020 |
| Main Flow | 1. Job tính tải mỗi phút → 2. Vượt ngưỡng → WS cảnh báo + gợi ý → 3. Organizer xác nhận điều phối trên SCR-TKT-018 → 4. API-TKT-040 → 5. Staff cổng nguồn/đích thấy banner chỉ dẫn → 6. Hết hạn tự `EXPIRED`. |
| Alternative Flow | A1. Staff báo quá tải thủ công → cảnh báo cùng kênh, `source=STAFF_REPORT`. A2. Organizer hủy điều phối sớm (API-TKT-041). |
| Exception Flow | E1. Cổng đích `INACTIVE` → 422 `TKT_GATE_INACTIVE`. E2. Khu không thuộc cổng nguồn → 422 `TKT_SECTION_INVALID`. E3. Đã có điều phối `ACTIVE` trùng khu → 409 `TKT_DISPATCH_CONFLICT`. |
| Validation | `validMinutes` 5–120; `sectionIds` 1–50; `message` ≤ 200 ký tự. |
| Permissions | PERM-TKT-025 `gate_dispatch.manage`; xem tải theo PERM-TKT-013 |
| Màn hình liên quan | SCR-TKT-018, SCR-TKT-007, SCR-TKT-005 (banner Staff), SCR-TKT-014 (khách) |
| API dự kiến | API-TKT-039, API-TKT-040, API-TKT-041, API-TKT-042 |
| Dependencies | MOD-02 (`venue_gates`), MOD-14 (WS, push qua Notification Center) |
| Priority | Phase 2 (mở rộng) |
| Acceptance Criteria | AC-TKT-047, AC-TKT-048 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-TKT-021 — Lịch sử xác thực vé và quét bất thường

| Mục | Nội dung |
|---|---|
| Tên chức năng | Lưu và tra cứu lịch sử xác thực vé; theo dõi lần quét bất thường |
| Mô tả | (1) **Lịch sử xác thực**: mọi lượt VERIFY/CHECKIN (QR, thủ công, offline sync, ngoại lệ) đã được ghi append-only trong `checkins` (BR-TKT-014); feature này thêm API tra cứu theo vé (API-TKT-043) với PII che, dùng ở SCR-TKT-010, SCR-TKT-011 và làm bằng chứng cho khiếu nại "vé đã được sử dụng" (WF20). (2) **Quét bất thường** (BR-TKT-038, quy tắc xác định, không phải ML): cùng vé bị quét ở ≥ 2 cổng trong 2 phút; ≥ 3 lượt bị từ chối của cùng vé trong 10 phút; một thiết bị có ≥ 20% `REJECTED_INVALID_TOKEN` trong 50 lượt gần nhất; ≥ 5 lần nhập mã thủ công sai liên tiếp; trùng offline. Mỗi phát hiện tạo `scan_anomalies` `OPEN`, cảnh báo Organizer/Operator, phát `ticket.scan.anomaly_detected` (module-internal) để MOD-11 dùng làm đặc trưng phát hiện gian lận. |
| Mục đích | Đáp ứng đặc tả 9.5 "Lưu lịch sử xác thực vé", "Theo dõi các lần quét bất thường". |
| Actor | Organizer, Operator, Admin (tra cứu, xử lý cảnh báo); Analyst (thống kê tổng hợp) |
| Điều kiện trước | Có quyền trong scope. |
| Điều kiện sau | Cảnh báo chuyển `ACKNOWLEDGED` → `RESOLVED`/`DISMISSED` có ghi chú. |
| Input | Lịch sử: `ticketId`; cảnh báo: `performanceId`, `status`, `type`. |
| Output | Lịch sử `[{ at, action, result, gateCode, inputMethod, staffMasked, deviceId, exceptionId? }]`; cảnh báo `[{ id, type, ticketRef?, deviceId?, gateCode, detectedAt, occurrences, status }]` |
| Business Rules | BR-TKT-038, BR-TKT-039, BR-TKT-014 |
| Main Flow | 1. Quét → ghi `checkins` → 2. Bộ quy tắc chạy sau commit (consumer nội bộ) → 3. Khớp quy tắc → `scan_anomalies` + WS → 4. Operator xem, xử lý trên SCR-TKT-007/011. |
| Alternative Flow | A1. Cảnh báo lặp lại cùng vé/thiết bị trong 10 phút → gộp vào cảnh báo `OPEN` hiện có (tăng `occurrences`). |
| Exception Flow | E1. Ngoài scope → 404 `TKT_NOT_FOUND`. |
| Validation | Lọc thời gian `from ≤ to`, tối đa 31 ngày. |
| Permissions | PERM-TKT-018 `checkin.read` (lịch sử), PERM-TKT-026 `scan_anomaly.read` |
| Màn hình liên quan | SCR-TKT-007, SCR-TKT-010, SCR-TKT-011, SCR-TKT-018 |
| API dự kiến | API-TKT-043, API-TKT-044 |
| Dependencies | MOD-11 (tiêu thụ cảnh báo làm đặc trưng), MOD-20 (timeline vé), MOD-14 (alert) |
| Priority | Phase 2 |
| Acceptance Criteria | AC-TKT-050, AC-TKT-051 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-TKT-022 — Tạo và phân loại yêu cầu hỗ trợ

| Mục | Nội dung |
|---|---|
| Tên chức năng | Tạo yêu cầu hỗ trợ và phân loại (chức năng dùng chung Customer Support, MOD-09 sở hữu) |
| Mô tả | Khách tạo `support_cases` từ Customer Portal (hoặc từ một vé/đơn/giao dịch cụ thể). `category` ∈ {`PAYMENT_COMPLAINT`, `TICKET_COMPLAINT`, `TRANSFER_COMPLAINT`, `REFUND_QUESTION`, `CHECKIN_ISSUE`, `ACCOUNT`, `EVENT_INFO`, `OTHER`}; `priority` `NORMAL`/`HIGH` — `HIGH` tự động khi suất diễn liên quan bắt đầu trong ≤ 24 giờ hoặc `CHECKIN_ISSUE` trong ngày diễn. Hệ thống gợi ý category theo đối tượng liên kết (ví dụ từ một payment → `PAYMENT_COMPLAINT`). Mã case `SC-YYMMDD-NNNNN`. Staff tại cổng có thể tạo case thay khách, gắn với vé (WF20). Phát `support.case.created`. |
| Mục đích | Đáp ứng đặc tả V.2 "Tạo yêu cầu hỗ trợ", "Phân loại yêu cầu". |
| Actor | Customer; Staff (tạo hộ tại sự kiện) |
| Điều kiện trước | Đăng nhập; đối tượng liên kết (nếu có) thuộc khách. |
| Điều kiện sau | Case `NEW`, được định tuyến tự động (FEAT-TKT-023); khách nhận xác nhận qua Notification Center. |
| Input | `category`, `subject` (5–150 ký tự), `description` (10–5.000 ký tự), `links[]` (`{type: ORDER\|PAYMENT\|REFUND\|TICKET\|TRANSFER\|RESALE_TRANSACTION, id}`), `attachmentIds[]?`, `Idempotency-Key` |
| Output | `{ caseId, caseNumber, status: NEW, priority, queue }` |
| Business Rules | BR-TKT-040, BR-TKT-041, BR-TKT-044 |
| Main Flow | 1. SCR-TKT-020 chọn loại → 2. Chọn đối tượng liên quan từ danh sách của khách → 3. Mô tả + bằng chứng → 4. API-TKT-045 → 5. Định tuyến + `support.case.created` → 6. Hiển thị mã case. |
| Alternative Flow | A1. Tạo từ trang vé/đơn → đối tượng được điền sẵn. A2. Staff tạo hộ (WF20) → `created_via=STAFF`, `requester_user_id` = chủ vé. |
| Exception Flow | E1. Đối tượng không thuộc khách → 404 `TKT_NOT_FOUND`. E2. Đã có khiếu nại mở cho cùng đối tượng → 409 `TKT_SUPPORT_CASE_EXISTS` kèm `caseId` hiện có. E3. Vượt 5 case mới/ngày/khách → 429 `TKT_RATE_LIMITED`. |
| Validation | Xem [validations.md](validations.md) §1. |
| Permissions | PERM-TKT-027 `support_case.manage.own`; Staff tạo hộ theo PERM-TKT-029 |
| Màn hình liên quan | SCR-TKT-019, SCR-TKT-020, SCR-TKT-022 |
| API dự kiến | API-TKT-045 |
| Dependencies | MOD-04, MOD-08, MOD-10 (xác minh quyền trên đối tượng liên kết qua service interface đọc), MOD-14 (thông báo, lưu trữ tệp) |
| Priority | Phase 2 |
| Acceptance Criteria | AC-TKT-052, AC-TKT-053 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-TKT-023 — Phân công người xử lý hỗ trợ

| Mục | Nội dung |
|---|---|
| Tên chức năng | Định tuyến và gán người xử lý theo phạm vi |
| Mô tả | Định tuyến tự động khi tạo (BR-TKT-041): `PAYMENT_COMPLAINT`, `REFUND_QUESTION` → hàng đợi **Accountant** (tổ chức của sự kiện; không xác định được tổ chức → Accountant cấp nền tảng); `CHECKIN_ISSUE`/`TICKET_COMPLAINT` của suất đang trong cửa sổ check-in → hàng đợi **Staff** có assignment `ACTIVE` của suất; còn lại → hàng đợi **Operator**. Operator gán/chuyển người xử lý (API-TKT-051); Staff/Accountant có thể tự nhận case trong hàng đợi thuộc phạm vi. Người xử lý chỉ thấy case trong phạm vi được cấp (Staff: suất/cổng được phân công; Accountant: tổ chức/nền tảng; Operator: toàn nền tảng). Khi assignment của Staff hết hạn mà case chưa giải quyết → case tự chuyển về hàng đợi Operator. |
| Mục đích | Đáp ứng đặc tả V.2 "Gán người xử lý" và "giao quyền hỗ trợ cho Staff và Operator theo phạm vi được cấp". |
| Actor | Hệ thống; Operator; Staff, Accountant (tự nhận) |
| Điều kiện trước | Case `NEW`/`ASSIGNED`/`ESCALATED`. |
| Điều kiện sau | `assignee_user_id`, `queue`, trạng thái `ASSIGNED`; audit; thông báo người được gán. |
| Input | `assigneeUserId?` (rỗng = tự nhận), `queue?`, `note?` |
| Output | Case cập nhật. |
| Business Rules | BR-TKT-041, BR-TKT-045 |
| Main Flow | 1. Case mới vào hàng đợi theo định tuyến → 2. Người xử lý trong scope tự nhận hoặc Operator gán → 3. Case `ASSIGNED` → 4. Thông báo. |
| Alternative Flow | A1. Operator chuyển case thanh toán từ Staff sang Accountant. A2. Assignment Staff hết hạn → tự chuyển về Operator (EC-TKT-030). |
| Exception Flow | E1. Người được gán không có quyền trong scope của case → 422 `TKT_ASSIGNEE_OUT_OF_SCOPE`. E2. Case đã `CLOSED` → 409 `TKT_SUPPORT_CASE_CLOSED`. |
| Validation | `assigneeUserId` là user có PERM-TKT-029 trong scope của case. |
| Permissions | PERM-TKT-030 `support_case.assign`; tự nhận theo PERM-TKT-029 |
| Màn hình liên quan | SCR-TKT-022, SCR-TKT-023, SCR-TKT-024 |
| API dự kiến | API-TKT-050, API-TKT-051 |
| Dependencies | MOD-01 (role/scope của người xử lý), MOD-14 (thông báo) |
| Priority | Phase 2 |
| Acceptance Criteria | AC-TKT-054, AC-TKT-055 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-TKT-024 — Trao đổi và đính kèm bằng chứng

| Mục | Nội dung |
|---|---|
| Tên chức năng | Trao đổi với khách hàng và đính kèm bằng chứng |
| Mô tả | Luồng tin nhắn theo case (`support_messages`) giữa khách và người xử lý; người xử lý có thể ghi **ghi chú nội bộ** (`visibility=INTERNAL`) không hiển thị cho khách. Tệp đính kèm (`support_attachments`): JPG/PNG/PDF; ≤ 5 MB/tệp, ≤ 10 tệp/case; lưu ở object storage riêng tư (hạ tầng MOD-14), tải qua URL ký hạn 5 phút; quét mã độc trước khi cho tải (đề xuất). Tin nhắn mới đẩy WS `support.case_updated` và thông báo qua Notification Center. Khách gửi tin khi case `WAITING_CUSTOMER` → case tự về `IN_PROGRESS`. |
| Mục đích | Đáp ứng đặc tả V.2 "Trao đổi với khách hàng", "Đính kèm bằng chứng". |
| Actor | Customer; Staff, Accountant, Operator (người xử lý) |
| Điều kiện trước | Case chưa `CLOSED`/`CANCELLED`; người gửi là khách của case hoặc người xử lý trong scope. |
| Điều kiện sau | Tin nhắn/tệp lưu append-only (không sửa, không xóa). |
| Input | `body` (1–5.000 ký tự), `visibility` (`PUBLIC`/`INTERNAL`; khách chỉ `PUBLIC`), `attachmentIds[]` |
| Output | `{ messageId, createdAt }` |
| Business Rules | BR-TKT-044, BR-TKT-045 |
| Main Flow | 1. Nhập tin/đính kèm → 2. Tải tệp (API-TKT-049) nhận `attachmentId` → 3. API-TKT-048 → 4. WS + thông báo phía bên kia. |
| Alternative Flow | A1. Người xử lý chuyển `WAITING_CUSTOMER` khi cần thêm thông tin (API-TKT-053). |
| Exception Flow | E1. Tệp sai loại/quá cỡ/quá số lượng → 422 `TKT_ATTACHMENT_INVALID`. E2. Case `CLOSED` → 409 `TKT_SUPPORT_CASE_CLOSED`. E3. Khách gửi `INTERNAL` → 403 `TKT_FORBIDDEN`. |
| Validation | Xem [validations.md](validations.md) §1. |
| Permissions | PERM-TKT-027 (khách), PERM-TKT-029 `support_case.handle` (người xử lý) |
| Màn hình liên quan | SCR-TKT-021, SCR-TKT-022, SCR-TKT-023, SCR-TKT-024 |
| API dự kiến | API-TKT-047, API-TKT-048, API-TKT-049 |
| Dependencies | MOD-14 (object storage, WS, Notification Center) |
| Priority | Phase 2 |
| Acceptance Criteria | AC-TKT-056 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-TKT-025 — Khiếu nại thanh toán, vé, chuyển nhượng

| Mục | Nội dung |
|---|---|
| Tên chức năng | Khiếu nại có đối tượng liên kết và ngữ cảnh truy vết |
| Mô tả | Ba loại khiếu nại bắt buộc liên kết đối tượng: **thanh toán** (`PAYMENT`/`ORDER`/`REFUND` → hàng đợi Accountant), **vé** (`TICKET` — chưa nhận vé, "vé đã được sử dụng", sai ghế), **chuyển nhượng** (`TRANSFER`/`RESALE_TRANSACTION`). Trang xử lý hiển thị ngữ cảnh đọc từ module sở hữu (trạng thái đơn, payment, refund, vé, lịch sử sở hữu, lịch sử xác thực FEAT-TKT-021) và **liên kết sang timeline của MOD-20** (API-TTM-001, lọc theo `orderId`/`ticketId`) cho Operator/Accountant — TKT không sao chép dữ liệu tài chính. Hành động khắc phục thực hiện trong module sở hữu (hoàn tiền MOD-08, cấp lại vé FEAT-TKT-009 với `supportCaseId`, giao dịch bù trừ MOD-20); case lưu tham chiếu kết quả (`resolution_refs`). Tranh chấp của giao dịch bán lại vẫn do MOD-10 xử lý; case chỉ liên kết. |
| Mục đích | Đáp ứng đặc tả V.2 "Khiếu nại thanh toán", "Khiếu nại về vé", "Khiếu nại chuyển nhượng"; WF29 truy vết giao dịch và xử lý khiếu nại. |
| Actor | Customer; Accountant (thanh toán); Operator; Staff (vé tại sự kiện) |
| Điều kiện trước | Như FEAT-TKT-022; đối tượng liên kết bắt buộc. |
| Điều kiện sau | Case có `links[]`; khi giải quyết có `resolution_code` (`REFUNDED`, `TICKET_REISSUED`, `COMPENSATED`, `NO_FAULT_FOUND`, `REFERRED_TO_DISPUTE`, `OTHER`) và `resolution_refs`. |
| Input | Như FEAT-TKT-022 + khi giải quyết: `resolutionCode`, `resolutionRefs[]`, `summary` |
| Output | Case với ngữ cảnh liên kết. |
| Business Rules | BR-TKT-040, BR-TKT-041, BR-TKT-045 |
| Main Flow | 1. Khách tạo khiếu nại có đối tượng → 2. Định tuyến → 3. Người xử lý xem ngữ cảnh + mở timeline MOD-20 → 4. Thực hiện hành động ở module sở hữu → 5. Ghi `resolution_refs` → 6. `RESOLVED`. |
| Alternative Flow | A1. Khiếu nại "vé đã được sử dụng" (WF20): Staff tạo hộ tại cổng, đính kèm lịch sử xác thực → Operator điều tra, cấp lại vé nếu xác định lỗi hệ thống. A2. Khiếu nại bán lại đã có tranh chấp mở ở MOD-10 → `REFERRED_TO_DISPUTE`. |
| Exception Flow | E1. Thiếu đối tượng liên kết với loại khiếu nại → 422 `TKT_SUPPORT_LINK_REQUIRED`. |
| Validation | `links` 1–5 phần tử cho loại khiếu nại. |
| Permissions | PERM-TKT-027, PERM-TKT-028, PERM-TKT-029; đọc timeline theo PERM-TTM-001 của MOD-20 |
| Màn hình liên quan | SCR-TKT-020, SCR-TKT-023, SCR-TKT-024 |
| API dự kiến | API-TKT-045, API-TKT-047, API-TKT-053; API-TTM-001 (MOD-20) |
| Dependencies | MOD-08 (payment/refund), MOD-04 (đơn), MOD-10 (giao dịch bán lại, tranh chấp), MOD-20 (timeline — MOD-20 thuộc Phase 5; trước đó người xử lý dùng ngữ cảnh đọc qua port MOD-04/MOD-08 trong API-TKT-047, link timeline ẩn) |
| Priority | Phase 2 |
| Acceptance Criteria | AC-TKT-057 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-TKT-026 — Theo dõi tiến độ và chuyển cấp xử lý

| Mục | Nội dung |
|---|---|
| Tên chức năng | Theo dõi tiến độ, SLA và escalation |
| Mô tả | Khách xem danh sách case và dòng thời gian trạng thái (SCR-TKT-019/021). Mỗi case có hạn phản hồi đầu tiên và hạn giải quyết theo `priority` (BR-TKT-042, đề xuất: `HIGH` 2 giờ/24 giờ, `NORMAL` 24 giờ/5 ngày). Chuyển cấp: cấp 1 (Staff/Accountant) → cấp 2 (Operator) → cấp 3 (Admin); thủ công bởi người xử lý (lý do bắt buộc) hoặc tự động khi quá hạn phản hồi đầu tiên (job mỗi 5 phút). Escalation đổi trạng thái `ESCALATED`, tăng `escalation_level`, đưa case vào hàng đợi cấp trên. |
| Mục đích | Đáp ứng đặc tả V.2 "Theo dõi tiến độ", "Chuyển cấp xử lý". |
| Actor | Customer (xem); Staff, Accountant, Operator (chuyển cấp); hệ thống (tự động) |
| Điều kiện trước | Case chưa `RESOLVED`/`CLOSED`/`CANCELLED` (với chuyển cấp). |
| Điều kiện sau | `escalation_level` +1, `queue` mới; event module-internal `support.case.escalated`; thông báo. |
| Input | `reason` (10–500 ký tự) |
| Output | Case cập nhật. |
| Business Rules | BR-TKT-042 |
| Main Flow | 1. Người xử lý bấm "Chuyển cấp" → 2. API-TKT-052 → 3. Case `ESCALATED` → 4. Người xử lý cấp trên nhận → `ASSIGNED`. |
| Alternative Flow | A1. Job phát hiện quá hạn phản hồi → tự chuyển cấp, `reason=SLA_BREACHED`. |
| Exception Flow | E1. Đã ở cấp cao nhất → 422 `TKT_ESCALATION_MAX_LEVEL`. |
| Validation | `reason` 10–500 ký tự với chuyển cấp thủ công. |
| Permissions | PERM-TKT-031 `support_case.escalate`; khách xem theo PERM-TKT-027 |
| Màn hình liên quan | SCR-TKT-019, SCR-TKT-021, SCR-TKT-022, SCR-TKT-023, SCR-TKT-024 |
| API dự kiến | API-TKT-046, API-TKT-047, API-TKT-052, API-TKT-053 |
| Dependencies | MOD-14 (job, thông báo) |
| Priority | Phase 2 |
| Acceptance Criteria | AC-TKT-058 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-TKT-027 — Đóng yêu cầu và đánh giá chất lượng hỗ trợ

| Mục | Nội dung |
|---|---|
| Tên chức năng | Giải quyết, đóng, mở lại và đánh giá |
| Mô tả | Người xử lý chuyển `RESOLVED` kèm `resolutionCode` + tóm tắt → phát `support.case.resolved`. Khách có 7 ngày để mở lại (`RESOLVED → IN_PROGRESS`) hoặc đánh giá 1–5 sao + nhận xét (một lần/case); hết 7 ngày job chuyển `CLOSED`. Khách có thể rút yêu cầu khi case chưa được xử lý (`CANCELLED`). Operator/Organizer/Analyst xem thống kê mức hài lòng (điểm trung bình, tỷ lệ mở lại, thời gian giải quyết trung vị) theo tổ chức/category — dữ liệu tổng hợp, không PII; xuất file dùng khung báo cáo MOD-11. |
| Mục đích | Đáp ứng đặc tả V.2 "Đóng yêu cầu", "Đánh giá chất lượng hỗ trợ". |
| Actor | Customer; Staff, Accountant, Operator; Organizer, Analyst (thống kê) |
| Điều kiện trước | Case `IN_PROGRESS`/`WAITING_CUSTOMER` (giải quyết); `RESOLVED` hoặc `CLOSED` ≤ 7 ngày (đánh giá); `RESOLVED` (mở lại). |
| Điều kiện sau | `RESOLVED`/`CLOSED`; `rating`, `rating_comment`, `rated_at`. |
| Input | Giải quyết: `resolutionCode`, `summary`; đánh giá: `rating` 1–5, `comment?` (≤ 1.000 ký tự); mở lại: `reason`. |
| Output | Case cập nhật; thống kê `{ ratingAvg, ratedCount, reopenRate, medianResolutionHours, byCategory[] }` |
| Business Rules | BR-TKT-043 |
| Main Flow | 1. Người xử lý giải quyết → 2. `support.case.resolved` → Notification Center gửi mời đánh giá → 3. Khách đánh giá (API-TKT-054) → 4. Sau 7 ngày `CLOSED`. |
| Alternative Flow | A1. Khách mở lại trong 7 ngày → `IN_PROGRESS` (cùng người xử lý). A2. Khách rút yêu cầu khi `NEW`/`ASSIGNED` → `CANCELLED`. |
| Exception Flow | E1. Đánh giá lần hai → 409 `TKT_SUPPORT_ALREADY_RATED`. E2. Mở lại sau 7 ngày → 422 `TKT_SUPPORT_REOPEN_EXPIRED` (tạo case mới, liên kết case cũ). |
| Validation | `rating` số nguyên 1–5. |
| Permissions | PERM-TKT-027 (khách), PERM-TKT-029 (giải quyết), PERM-TKT-032 `support_satisfaction.read` |
| Màn hình liên quan | SCR-TKT-021, SCR-TKT-023 |
| API dự kiến | API-TKT-053, API-TKT-054, API-TKT-055 |
| Dependencies | MOD-14 (thông báo, job), MOD-11 (xuất báo cáo) |
| Priority | Phase 2 |
| Acceptance Criteria | AC-TKT-059 |
| Implementation Status | ⬜ Not Started (Planned) |

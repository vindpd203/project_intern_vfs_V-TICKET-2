# Features — MOD-04 Real-time Booking Engine

> 29 feature (FEAT-BKG-001..018 từ vòng 1, FEAT-BKG-019..029 bổ sung theo đặc tả v2 §4.1–4.5). Requirement tương ứng: `FR-BKG-NNN` = phát biểu yêu cầu của `FEAT-BKG-NNN` (cùng số), liệt kê tập trung tại [functional-requirements.md](../../04-requirements/functional-requirements.md).
> Mọi feature: **Implementation Status = ⬜ Not Started (Planned)**. Ưu tiên theo phase của module: **Phase 2** (docs/README.md §4); nhãn MVP/P1/P2 vòng 1 đã thay bằng phase.
> Viết tắt: BR = [business-rules.md](business-rules.md), API = [api-specification.md](api-specification.md), SCR = [ui-ux.md](ui-ux.md), AC = [acceptance-criteria.md](acceptance-criteria.md), PERM = [roles-permissions.md](roles-permissions.md).

## Tổng quan

| FEAT | Tên | Actor chính | Priority | API | SCR | Status |
|---|---|---|---|---|---|---|
| FEAT-BKG-001 | Chọn ghế | Customer | Phase 2 | API-BKG-001 | SCR-BKG-001 | ⬜ Not Started (Planned) |
| FEAT-BKG-002 | Giữ ghế | Customer | Phase 2 | API-BKG-003, 006 | SCR-BKG-001 | ⬜ Not Started (Planned) |
| FEAT-BKG-003 | Giải phóng ghế | Customer | Phase 2 | API-BKG-007, 008 | SCR-BKG-001, 002 | ⬜ Not Started (Planned) |
| FEAT-BKG-004 | Đếm ngược | Customer | Phase 2 | API-BKG-004, WS | SCR-BKG-005 | ⬜ Not Started (Planned) |
| FEAT-BKG-005 | Hết hạn giữ ghế | System | Phase 2 | — (job) | SCR-BKG-005 | ⬜ Not Started (Planned) |
| FEAT-BKG-006 | Đồng bộ thời gian thực | Customer, Guest | Phase 2 | API-BKG-001, 002, WS | SCR-BKG-001 | ⬜ Not Started (Planned) |
| FEAT-BKG-007 | Tạo đơn hàng | Customer | Phase 2 | API-BKG-009 | SCR-BKG-002 | ⬜ Not Started (Planned) |
| FEAT-BKG-008 | Hủy đơn hàng | Customer | Phase 2 | API-BKG-011 | SCR-BKG-002, 003 | ⬜ Not Started (Planned) |
| FEAT-BKG-009 | Kiểm tra trạng thái | Customer, Organizer, Operator | Phase 2 | API-BKG-004, 005, 010, 012, 013, 014 | SCR-BKG-003, 004, 006 | ⬜ Not Started (Planned) |
| FEAT-BKG-010 | Xử lý nhiều tab | Customer | Phase 2 | API-BKG-005, WS | SCR-BKG-005 | ⬜ Not Started (Planned) |
| FEAT-BKG-011 | Chống đặt trùng | System | Phase 2 | API-BKG-003, 006 | — | ⬜ Not Started (Planned) |
| FEAT-BKG-012 | Chống tạo đơn trùng | System | Phase 2 | API-BKG-009 | — | ⬜ Not Started (Planned) |
| FEAT-BKG-013 | Xử lý mất kết nối | Customer | Phase 2 | API-BKG-002, 005, WS | SCR-BKG-001, 005 | ⬜ Not Started (Planned) |
| FEAT-BKG-014 | Xử lý thanh toán sát thời hạn | System, Customer | Phase 2 | API-BKG-022 | SCR-BKG-002, 003 | ⬜ Not Started (Planned) |
| FEAT-BKG-015 | Phục hồi giao dịch | System, Operator | Phase 2 | API-BKG-017, 018, 019 | SCR-BKG-008 | ⬜ Not Started (Planned) |
| FEAT-BKG-016 | Khóa / mở khóa ghế suất diễn | Organizer, Venue Manager, Operator | Phase 2 | API-BKG-015, 016 | SCR-BKG-007, 008 | ⬜ Not Started (Planned) |
| FEAT-BKG-017 | Hold hệ thống (RECOVERY / ALLOCATION) | MOD-12, MOD-15 | Phase 2 | API-BKG-020 | — | ⬜ Not Started (Planned) |
| FEAT-BKG-018 | Khởi tạo tồn kho ghế suất diễn | MOD-02 (System) | Phase 2 | API-BKG-021 | SCR-BKG-006 | ⬜ Not Started (Planned) |
| FEAT-BKG-019 | Vé không phân ghế (khu đứng) | Customer, Organizer | Phase 2 | API-BKG-003, 014, 021, 023, 024 | SCR-BKG-001, 006 | ⬜ Not Started (Planned) |
| FEAT-BKG-020 | Đồng bộ và đối soát kho vé | System, Operator | Phase 2 | API-BKG-014, 017, 018, 021 | SCR-BKG-006, 008 | ⬜ Not Started (Planned) |
| FEAT-BKG-021 | Phân bổ ghế theo đợt mở bán | Customer, Organizer, System | Phase 2 | API-BKG-001, 003, 015, 016 | SCR-BKG-001, 007 | ⬜ Not Started (Planned) |
| FEAT-BKG-022 | Giữ nguyên nhóm ghế theo yêu cầu | Customer | Phase 2 | API-BKG-003, 007, 008 | SCR-BKG-001, 002 | ⬜ Not Started (Planned) |
| FEAT-BKG-023 | Thay đổi lựa chọn ghế (đổi ghế nguyên tử) | Customer | Phase 2 | API-BKG-025 | SCR-BKG-001, 002 | ⬜ Not Started (Planned) |
| FEAT-BKG-024 | Thông tin người tham dự | Customer | Phase 2 | API-BKG-026 | SCR-BKG-002 | ⬜ Not Started (Planned) |
| FEAT-BKG-025 | Áp dụng voucher vào đơn | Customer | Phase 2 | API-BKG-027, 028 | SCR-BKG-002 | ⬜ Not Started (Planned) |
| FEAT-BKG-026 | Xác nhận thông tin và chuyển sang thanh toán | Customer | Phase 2 | API-BKG-029 | SCR-BKG-002 | ⬜ Not Started (Planned) |
| FEAT-BKG-027 | Lịch sử mua vé và tìm kiếm đơn hàng | Customer, Organizer, Operator | Phase 2 | API-BKG-012, 013, 030 | SCR-BKG-004, 006, 009 | ⬜ Not Started (Planned) |
| FEAT-BKG-028 | Xử lý đơn hàng bất thường | Operator, System | Phase 2 | API-BKG-017, 031 | SCR-BKG-010 | ⬜ Not Started (Planned) |
| FEAT-BKG-029 | Phát hành vé mời từ ghế RESERVED | Organizer | Phase 2 | API-BKG-032 | SCR-BKG-011 | ⬜ Not Started (Planned) |

## Ánh xạ đặc tả v2

Nguồn: [product-specification-v2.md](../../04-requirements/product-specification-v2.md) mục **M04 Real-time Booking Engine** (4.1–4.5 và bảng trạng thái ghế); quyết định ràng buộc: [spec-v2-mapping.md](../../04-requirements/spec-v2-mapping.md), [domain-model.md §3.4–3.6](../../08-system-design/domain-model.md#34-performance-seat-performance_seats--mod-04). Mỗi gạch đầu dòng của đặc tả xuất hiện đúng một lần.

| # | Mục | Gạch đầu dòng đặc tả | FEAT | Mức độ |
|---|---|---|---|---|
| 1 | 4.1 | Quản lý kho ghế theo suất diễn | FEAT-BKG-018 | Mở rộng (ghế không bán → `BLOCKED/NOT_FOR_SALE`; che khuất tầm nhìn là thuộc tính, không phải trạng thái; sinh thêm tồn kho khu đứng) |
| 2 | 4.1 | Quản lý số lượng vé không phân ghế | FEAT-BKG-019 | Mới |
| 3 | 4.1 | Kiểm tra tình trạng ghế | FEAT-BKG-009, FEAT-BKG-006 | Mở rộng (tổng hợp tồn kho theo 8 trạng thái + khu đứng) |
| 4 | 4.1 | Đồng bộ kho vé | FEAT-BKG-020 | Mới |
| 5 | 4.1 | Cập nhật trạng thái ghế thời gian thực | FEAT-BKG-006 | Mở rộng (8 trạng thái, `zone.availability_changed`, room vận hành) |
| 6 | 4.1 | Khóa và mở khóa ghế theo quyền hạn | FEAT-BKG-016 | Mở rộng (`BLOCKED`/`MAINTENANCE`/`RESERVED` theo role) |
| 7 | 4.1 | Phân bổ ghế theo đợt mở bán | FEAT-BKG-021 | Mới |
| 8 | 4.2 | Giữ một ghế | FEAT-BKG-002 | Đã có |
| 9 | 4.2 | Giữ nhiều ghế cùng lúc | FEAT-BKG-002, FEAT-BKG-011 | Đã có (all-or-nothing) |
| 10 | 4.2 | Giữ nguyên nhóm ghế theo yêu cầu | FEAT-BKG-022 | Mới |
| 11 | 4.2 | Đếm ngược thời gian giữ ghế | FEAT-BKG-004 | Đã có |
| 12 | 4.2 | Hủy giữ ghế | FEAT-BKG-003 | Đã có |
| 13 | 4.2 | Tự động giải phóng ghế hết hạn | FEAT-BKG-005 | Mở rộng (chỉ thu hồi ghế `HELD`; `PAYMENT_PENDING` sau grace period; `RECOVERY_HOLD` do MOD-12 kết thúc) |
| 14 | 4.2 | Kiểm tra quyền sở hữu lượt giữ ghế | FEAT-BKG-003, FEAT-BKG-009 | Mở rộng (BR-BKG-042) |
| 15 | 4.2 | Kiểm soát nhiều tab trình duyệt | FEAT-BKG-010 | Đã có |
| 16 | 4.2 | Khôi phục phiên giữ ghế khi tải lại trang | FEAT-BKG-010 | Mở rộng |
| 17 | 4.2 | Xử lý mất kết nối | FEAT-BKG-013 | Đã có |
| 18 | 4.2 | Ngăn nhiều người cùng giữ một ghế | FEAT-BKG-011 | Đã có |
| 19 | 4.3 | Thêm vé vào giỏ hàng | FEAT-BKG-002 | Mở rộng (giỏ hàng = hold `CUSTOMER` `ACTIVE`, gồm ghế có số và số lượng khu đứng — BR-BKG-035) |
| 20 | 4.3 | Xóa vé khỏi giỏ | FEAT-BKG-003 | Đã có |
| 21 | 4.3 | Thay đổi lựa chọn ghế | FEAT-BKG-023 | Mới |
| 22 | 4.3 | Nhập thông tin người tham dự | FEAT-BKG-024 | Mới |
| 23 | 4.3 | Áp dụng voucher | FEAT-BKG-025 | Mới (cấu hình voucher ở MOD-02, áp dụng/ghi nhận lượt dùng ở MOD-07 — spec-v2-mapping §5) |
| 24 | 4.3 | Tính phí dịch vụ | FEAT-BKG-007 | Mở rộng (phí theo fee policy MOD-08, snapshot `fee_policy_version`) |
| 25 | 4.3 | Hiển thị tổng thanh toán | FEAT-BKG-007 | Mở rộng (bảng giá chi tiết do server tính, INV-010) |
| 26 | 4.3 | Xác nhận thông tin | FEAT-BKG-026 | Mới |
| 27 | 4.3 | Chuyển sang thanh toán | FEAT-BKG-026 | Mới |
| 28 | 4.4 | Tạo đơn hàng | FEAT-BKG-007 | Đã có |
| 29 | 4.4 | Sinh mã đơn hàng | FEAT-BKG-007 | Đã có (`order_code` dạng `VT-YYMMDD-XXXXXX`) |
| 30 | 4.4 | Xem chi tiết đơn | FEAT-BKG-009 | Đã có |
| 31 | 4.4 | Theo dõi trạng thái đơn | FEAT-BKG-009 | Đã có (WS `order.status_changed`) |
| 32 | 4.4 | Hủy đơn chưa thanh toán | FEAT-BKG-008 | Đã có |
| 33 | 4.4 | Tự động đóng đơn hết hạn | FEAT-BKG-005 | Đã có |
| 34 | 4.4 | Lịch sử mua vé | FEAT-BKG-027 | Mới |
| 35 | 4.4 | Tìm kiếm đơn hàng | FEAT-BKG-027 | Mới |
| 36 | 4.4 | Xử lý đơn hàng bất thường | FEAT-BKG-028 | Mới |
| 37 | 4.4 | Yêu cầu hoàn vé | — | Thuộc module khác → MOD-08 (bảng `refunds` thuộc PAY theo domain-model §2; FEAT-PAY-005/006, API-PAY-008, SCR-PAY-004). BKG chỉ cung cấp điểm vào ở SCR-BKG-003 và cập nhật đơn khi nhận `payment.refund.succeeded` (FEAT-BKG-008 A2, BR-BKG-029) |
| 38 | 4.5 | Ngăn bán trùng ghế | FEAT-BKG-011 | Đã có |
| 39 | 4.5 | Ngăn tạo đơn hàng trùng | FEAT-BKG-012 | Đã có |
| 40 | 4.5 | Xử lý yêu cầu gửi lại | FEAT-BKG-012 | Mở rộng (mọi endpoint ghi — BR-BKG-043) |
| 41 | 4.5 | Kiểm soát giao dịch đồng thời | FEAT-BKG-011 | Mở rộng (sửa đơn song song, checkout vs hủy vs bắt đầu thanh toán — BR-BKG-044) |
| 42 | 4.5 | Xử lý thanh toán sát thời điểm hết hạn | FEAT-BKG-014 | Mở rộng (ghế `PAYMENT_PENDING`, `booking.hold.payment_started`) |
| 43 | 4.5 | Khôi phục trạng thái khi máy chủ gặp sự cố | FEAT-BKG-015 | Mở rộng (lượt phục hồi khi khởi động — BR-BKG-045) |
| 44 | 4.5 | Đồng bộ lại dữ liệu khi WebSocket kết nối lại | FEAT-BKG-013 | Mở rộng (`epoch` của luồng delta sau khi máy chủ khởi động lại) |
| 45 | Trạng thái ghế | 8 trạng thái `AVAILABLE, HELD, PAYMENT_PENDING, SOLD, BLOCKED, MAINTENANCE, RESERVED, RECOVERY_HOLD`; check-in/chuyển nhượng quản lý trên vé (MOD-09) | FEAT-BKG-006, 014, 016, 017, 029 | Mở rộng ([state-machine.md §1](state-machine.md)) |

Tổng: 45 dòng — Đã có 16, Mở rộng 16, Mới 12, Thuộc module khác 1.

---

## FEAT-BKG-001 — Chọn ghế

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Chọn ghế (Seat Selection) |
| Mô tả | Khách bấm chọn/bỏ chọn ghế trên sơ đồ Canvas (MOD-03 render) của một suất diễn; lựa chọn chỉ nằm ở client cho tới khi bấm "Giữ ghế". |
| Mục đích | Cho phép khách gom nhiều ghế (≤ `order.max_tickets`) rồi giữ một lần, giảm số request ghi vào DB lúc cao điểm. |
| Actor | Customer (Guest xem được sơ đồ nhưng bấm "Giữ ghế" sẽ bị chuyển tới đăng nhập) |
| Điều kiện trước | Performance `ON_SALE`; `performance_seats` đã khởi tạo; snapshot trạng thái ghế đã tải. |
| Điều kiện sau | Danh sách `selectedSeatIds` trong Zustand store; **không** thay đổi dữ liệu server. |
| Input | Click/tap ghế, bàn phím (Tab/Enter) cho accessibility. |
| Output | Ghế được highlight, panel tóm tắt (hạng vé, giá tham khảo, số lượng). |
| Business Rules | BR-BKG-003, BR-BKG-007, BR-BKG-010, BR-BKG-022 |
| Main Flow | 1. Tải snapshot (API-BKG-001) + subscribe WS. 2. Khách bấm ghế AVAILABLE → thêm vào selection. 3. Panel cập nhật giá tham khảo theo `ticket_tier`. 4. Khách bấm "Giữ ghế" → FEAT-BKG-002. |
| Alternative Flow | A1. Bấm ghế đã chọn → bỏ chọn. A2. Khách đã có hold ACTIVE ở suất diễn này → selection hiển thị ghế của hold, thao tác chọn thêm gọi "thêm ghế vào hold" (API-BKG-006). |
| Exception Flow | E1. Ghế không `AVAILABLE` (`HELD`, `PAYMENT_PENDING`, `SOLD`, `BLOCKED`, `MAINTENANCE`, `RESERVED`, `RECOVERY_HOLD`) → không chọn được, tooltip nhóm "Đang giữ" / "Đã bán" / "Không mở bán". Ghế che khuất tầm nhìn vẫn chọn được, hiển thị cảnh báo. E2. Ghế đang chọn bị người khác giữ (nhận `seat.status_changed`) → tự bỏ chọn, toast "Ghế vừa được người khác giữ". E3. Chọn ghế thứ 7 khi max = 6 → chặn, thông báo. |
| Validation | Số ghế chọn 1..`order.max_tickets`; tất cả ghế cùng `performanceId`; chỉ ghế AVAILABLE. |
| Permissions | PERM-BKG-001 (`seat.read`) |
| Màn hình liên quan | SCR-BKG-001 |
| API dự kiến | API-BKG-001 |
| Dependencies | MOD-03 (render Canvas, `map_seats`), MOD-02 (`ticket_tiers`, policy) |
| Priority | Phase 2 |
| Acceptance Criteria | AC-BKG-001, AC-BKG-002 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-BKG-002 — Giữ ghế

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Giữ ghế (Seat Hold) |
| Mô tả | Tạo một `seat_hold` loại `CUSTOMER` chứa 1..N ghế, chuyển toàn bộ ghế `AVAILABLE → HELD` trong **một transaction** (all-or-nothing), TTL mặc định 300 giây. Hold `CUSTOMER` `ACTIVE` đồng thời là **giỏ hàng** của khách (BR-BKG-035): thêm vé = thêm ghế (API-BKG-006) hoặc đặt số lượng vé khu đứng (API-BKG-024, FEAT-BKG-019); không có bảng giỏ hàng riêng. |
| Mục đích | Bảo đảm ghế khách đã chọn không bị người khác lấy trong thời gian khách thanh toán. |
| Actor | Customer |
| Điều kiện trước | Đã đăng nhập; performance `ON_SALE`; không có hold ACTIVE/PAYMENT_PENDING khác ở cùng performance; có admission token hợp lệ nếu phòng chờ MOD-05 đang bật. |
| Điều kiện sau | `seat_holds.status = ACTIVE`, `expires_at = now + hold.ttl_seconds`; mỗi ghế `HELD`, `hold_id` gán, `version + 1`; outbox `booking.hold.created`; WS `seat.status_changed`. |
| Input | `performanceId`, `performanceSeatIds[]`, (tùy chọn) `zoneItems[{zoneInventoryId, quantity}]`, `seatGroups[]` (FEAT-BKG-022), `presaleCode` (đợt bán có mã — FEAT-BKG-021), header `Idempotency-Key`, header `X-Admission-Token` (khi cần). |
| Output | `holdId`, `status`, `expiresAt`, `serverNow`, danh sách ghế, tổng giá tham khảo. |
| Business Rules | BR-BKG-001, 002, 003, 004, 005, 007, 008, 009, 010, 011, 021, 024, 032, 033, 035 |
| Main Flow | 1. Client gửi API-BKG-003. 2. Kiểm tra auth, rate limit, idempotency. 3. Kiểm tra performance `ON_SALE`, policy, admission token (MOD-05). 4. BEGIN; INSERT `seat_holds`; `UPDATE performance_seats SET status='HELD' … WHERE id = ANY(:ids) AND status='AVAILABLE'`; nếu số dòng = N → INSERT `seat_hold_items`, outbox; COMMIT. 5. Trả 201. |
| Alternative Flow | A1. Thêm ghế vào hold đang ACTIVE (API-BKG-006): cùng cơ chế, **không** gia hạn `expires_at`, tổng ghế ≤ max. A2. Retry cùng `Idempotency-Key` → trả lại response đã lưu. A3. Ghế bị giữ bởi hold đã quá `expires_at` nhưng sweeper chưa chạy → hết hạn inline (lazy) rồi thử lại một lần (BR-BKG-017). A4. Thêm vé vào giỏ: ghế có số qua API-BKG-006, vé khu đứng qua API-BKG-024; tổng số vé (ghế + số lượng khu đứng) ≤ `order.max_tickets`. A5. Kiểm tra đợt mở bán đang hiệu lực (FEAT-BKG-021) và quota FAE trong cùng transaction. |
| Exception Flow | E1. Số dòng cập nhật < N → ROLLBACK, 409 `BKG_SEAT_UNAVAILABLE` kèm danh sách ghế không còn trống. E2. Đã có hold khác → 409 `BKG_ACTIVE_HOLD_EXISTS` (kèm `holdId`). E3. Thiếu/sai admission token → 403 `BKG_ADMISSION_REQUIRED`. E4. Performance không `ON_SALE` → 409 `BKG_SALES_NOT_OPEN`. E5. Vượt max vé → 422 `BKG_MAX_TICKETS_EXCEEDED`. E6. Ghế khác suất diễn → 422 `BKG_MIXED_PERFORMANCE`. E7. Quá rate limit → 429 `BKG_RATE_LIMITED`. E8. Deadlock/serialization (40P01) → rollback, 409 `BKG_SEAT_UNAVAILABLE` (không retry vô hạn). E9. Hạng vé không thuộc đợt bán / vượt giới hạn đợt → 422 `BKG_SALES_PHASE_NOT_ELIGIBLE` / `BKG_PHASE_LIMIT_EXCEEDED`. E10. Khu đứng hết chỗ → 409 `BKG_ZONE_SOLD_OUT`. |
| Validation | Xem [validations.md](validations.md) §1. |
| Permissions | PERM-BKG-002 (`seat.hold`) |
| Màn hình liên quan | SCR-BKG-001 |
| API dự kiến | API-BKG-003, API-BKG-006 |
| Dependencies | MOD-05 (verify admission), MOD-02 (policy, trạng thái performance), MOD-01 (auth) |
| Priority | Phase 2 |
| Acceptance Criteria | AC-BKG-003, AC-BKG-004, AC-BKG-005, AC-BKG-006, AC-BKG-031 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-BKG-003 — Giải phóng ghế

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Giải phóng ghế (Release) |
| Mô tả | Khách bỏ toàn bộ hold (hold → `RELEASED`) hoặc bỏ một ghế khỏi hold (item inactive, ghế → `AVAILABLE`). |
| Mục đích | Trả ghế sớm cho người khác thay vì chờ hết TTL; tăng tỉ lệ bán. |
| Actor | Customer |
| Điều kiện trước | Hold thuộc chính khách, `status = ACTIVE`. |
| Điều kiện sau | Ghế `HELD → AVAILABLE`, `hold_id = null`, `version + 1`; nếu bỏ toàn bộ: hold `RELEASED`, đơn `PENDING_PAYMENT` (nếu có) → `CANCELLED`; outbox `booking.hold.released`; WS `seat.status_changed`. |
| Input | `holdId`, (tùy chọn) `performanceSeatId`. |
| Output | Hold sau cập nhật (hoặc 204). |
| Business Rules | BR-BKG-020, BR-BKG-026, BR-BKG-034, BR-BKG-042 |
| Main Flow | 1. API-BKG-008 (toàn bộ) hoặc API-BKG-007 (một ghế). 2. Kiểm tra sở hữu, trạng thái. 3. Transaction: cập nhật item, ghế (`WHERE hold_id = :holdId AND status='HELD'`), hold, đơn; outbox. 4. Broadcast. |
| Alternative Flow | A1. Bỏ ghế cuối cùng của hold → tương đương release toàn bộ. A2. Đơn đã tạo: bỏ một ghế → không cho phép (409 `BKG_HOLD_HAS_ORDER`), khách phải hủy đơn (FEAT-BKG-008). A3. Ghế thuộc nhóm `keepTogether` → chỉ bỏ cả nhóm (FEAT-BKG-022). A4. Xóa vé khu đứng khỏi giỏ = API-BKG-024 với `quantity = 0`. |
| Exception Flow | E1. Hold `PAYMENT_PENDING` → 409 `BKG_HOLD_PAYMENT_IN_PROGRESS`. E2. Hold đã `EXPIRED/RELEASED/CONVERTED` → 409 `BKG_HOLD_NOT_ACTIVE` (idempotent: release lặp lại trên hold đã RELEASED trả 200 kèm trạng thái hiện tại). E3. Hold của người khác → 404 `BKG_HOLD_NOT_FOUND`; kiểm tra sở hữu nằm ngay trong câu lệnh ghi (`WHERE user_id = :currentUserId`, BR-BKG-042), biết `holdId` không đủ để thao tác. |
| Validation | `holdId` UUID; ghế thuộc hold. |
| Permissions | PERM-BKG-003 (`seat.release.own`) |
| Màn hình liên quan | SCR-BKG-001, SCR-BKG-002 |
| API dự kiến | API-BKG-007, API-BKG-008 |
| Dependencies | Outbox (ADR-007), WS gateway |
| Priority | Phase 2 |
| Acceptance Criteria | AC-BKG-007, AC-BKG-008 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-BKG-004 — Đếm ngược

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Đếm ngược thời gian giữ ghế (Hold Countdown) |
| Mô tả | Hiển thị thời gian còn lại của hold trên mọi trang checkout dựa trên `expiresAt` của server và độ lệch đồng hồ `serverNow − clientNow`. Cảnh báo `hold.expiring` khi còn 60 giây. |
| Mục đích | Khách biết chính xác còn bao lâu; tránh mất ghế bất ngờ; không phụ thuộc đồng hồ máy khách. |
| Actor | Customer |
| Điều kiện trước | Có hold `ACTIVE` hoặc `PAYMENT_PENDING`. |
| Điều kiện sau | Không đổi dữ liệu server. |
| Input | `expiresAt`, `paymentDeadlineAt`, `serverNow` từ API-BKG-004/005; WS `hold.expiring`. |
| Output | Đồng hồ mm:ss, thanh tiến trình, cảnh báo ở mốc 60 giây. |
| Business Rules | BR-BKG-002, BR-BKG-014 |
| Main Flow | 1. Nhận hold → tính `offset = serverNow − Date.now()`. 2. Mỗi giây hiển thị `expiresAt − (Date.now() + offset)`. 3. Ở mốc 60 giây (server đẩy `hold.expiring`) → banner cảnh báo. 4. Về 0 → khóa nút thanh toán, gọi API-BKG-004 xác nhận trạng thái. |
| Alternative Flow | A1. Hold `PAYMENT_PENDING` → hiển thị "Đang xử lý thanh toán" thay vì đếm ngược tới `expiresAt`; nếu quá `paymentDeadlineAt` thì chờ kết quả server. A2. Tab bị ẩn (visibility hidden) → khi hiện lại, đồng bộ lại `serverNow`. |
| Exception Flow | E1. Không lấy được `serverNow` → dùng đồng hồ client và hiển thị nhãn "ước tính". E2. Client đếm về 0 nhưng server báo còn ACTIVE (lệch nhỏ) → cập nhật theo server. |
| Validation | `expiresAt` > `createdAt`; client không tự gửi thời gian hết hạn. |
| Permissions | PERM-BKG-006 (`booking.read.own`) |
| Màn hình liên quan | SCR-BKG-005 (countdown bar), SCR-BKG-002 |
| API dự kiến | API-BKG-004, API-BKG-005, WS `hold.expiring` |
| Dependencies | WS gateway (MOD-14 hạ tầng) |
| Priority | Phase 2 |
| Acceptance Criteria | AC-BKG-009 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-BKG-005 — Hết hạn giữ ghế

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Hết hạn giữ ghế (Hold Expiry) |
| Mô tả | Sweeper job định kỳ (mặc định 5 giây) chuyển hold `ACTIVE` loại `CUSTOMER`/`ALLOCATION` quá hạn sang `EXPIRED`, trả ghế `HELD → AVAILABLE` (và số lượng khu đứng về bộ đếm), đơn `PENDING_PAYMENT` → `EXPIRED`. Ghế `PAYMENT_PENDING` chỉ được thu hồi sau `payment_deadline_at` (TTL + grace) và sau khi hỏi MOD-08; ghế `RECOVERY_HOLD` **không** do sweeper thu hồi mà do MOD-12 kết thúc (reconciler R8 cảnh báo nếu quá hạn). Bổ sung **lazy check**: mọi đọc/ghi coi hold có `expires_at ≤ now()` (hoặc `payment_deadline_at ≤ now()`) là đã hết hạn. |
| Mục đích | Không để ghế bị "chết" khi khách bỏ dở; đúng TTL ngay cả khi job chậm. |
| Actor | System (job MOD-14 lập lịch, logic thuộc BKG) |
| Điều kiện trước | Hold `ACTIVE` có `expires_at ≤ now()` hoặc `PAYMENT_PENDING` có `payment_deadline_at ≤ now()`. |
| Điều kiện sau | Hold `EXPIRED` (`end_reason` = `TTL` hoặc `PAYMENT_TIMEOUT`); ghế `AVAILABLE`; đơn `EXPIRED`; outbox `booking.hold.expired`, `booking.order.expired`; WS `seat.status_changed`, `hold.status_changed`. |
| Input | Thời gian hệ thống (DB `now()`), batch size (500). |
| Output | Số hold đã xử lý, metric `bkg_holds_expired_total`. |
| Business Rules | BR-BKG-002, BR-BKG-013, BR-BKG-014, BR-BKG-017, BR-BKG-032 |
| Main Flow | 1. Job chọn hold quá hạn `ORDER BY expires_at LIMIT 500 FOR UPDATE SKIP LOCKED`. 2. Mỗi hold một transaction ngắn: cập nhật hold, items, ghế, đơn, outbox. 3. Lặp tới khi hết batch. |
| Alternative Flow | A1. Hold `PAYMENT_PENDING` quá `payment_deadline_at` → hỏi trạng thái payment (MOD-08): `SUCCEEDED` → chuyển sang chuyển đổi (FEAT-BKG-014); còn lại → yêu cầu MOD-08 hủy payment rồi expire. A2. Lazy: request tạo đơn/thêm ghế gặp hold quá hạn → expire inline trong cùng transaction rồi trả lỗi. |
| Exception Flow | E1. Job chết/chậm → lazy check vẫn chặn thao tác trên hold quá hạn; snapshot tính trạng thái hiệu lực; alert khi độ trễ expiry > 30 giây. E2. Lỗi DB giữa chừng → rollback hold đó, batch kế tiếp xử lý lại (idempotent nhờ điều kiện `status='ACTIVE'`). |
| Validation | Chỉ expire hold có `hold_type = CUSTOMER` theo TTL policy; hold hệ thống dùng `expires_at` do caller đặt. |
| Permissions | Không qua RBAC người dùng (system job) |
| Màn hình liên quan | SCR-BKG-005 (modal "Hết thời gian giữ ghế") |
| API dự kiến | — (job nội bộ; kết quả quan sát qua API-BKG-004) |
| Dependencies | MOD-14 (scheduler), MOD-08 (trạng thái payment) |
| Priority | Phase 2 |
| Acceptance Criteria | AC-BKG-010, AC-BKG-011, AC-BKG-032 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-BKG-006 — Đồng bộ thời gian thực

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Đồng bộ trạng thái ghế thời gian thực (Real-time Seat Sync) |
| Mô tả | Client tải snapshot (kèm `asOfSeq`) rồi nhận delta `seat.status_changed` qua WebSocket room `performance:{performanceId}`; mỗi delta có `seq` tăng đơn điệu theo performance và `version` theo ghế. `status` mang một trong 8 trạng thái chuẩn (domain-model §3.4); room công khai không có lý do khóa/`holdId`; room vận hành `performance-ops:{performanceId}` (Organizer/Venue Manager/Operator trong scope) có thêm `reason`, `reservedFor`. Thay đổi bộ đếm khu đứng phát `zone.availability_changed`. |
| Mục đích | Khách thấy ghế bị giữ/được trả gần thời gian thực, giảm số lần bấm vào ghế đã mất. |
| Actor | Customer, Guest |
| Điều kiện trước | Performance `ON_SALE`/`SALES_PAUSED`; kết nối WS `/ws`. |
| Điều kiện sau | Bản đồ trạng thái client khớp server (theo `version` từng ghế). |
| Input | `performanceId`, `lastSeq` (khi resubscribe). |
| Output | Snapshot: `[{seatId, status, version, viewRestricted}]`, `zones[]`, `asOfSeq`, `epoch`; delta: `{epoch, seq, changes[]}`. |
| Business Rules | BR-BKG-018, BR-BKG-021 |
| Main Flow | 1. Subscribe room → server ghi nhận. 2. GET snapshot (API-BKG-001) nhận `asOfSeq`. 3. Áp các delta có `seq > asOfSeq`; với từng ghế chỉ áp khi `delta.version > local.version`. 4. Broadcaster đọc outbox theo thứ tự commit, gom delta 100 ms/lần, gửi tới room. |
| Alternative Flow | A1. Phát hiện gap (`seq` nhảy) → gọi API-BKG-002 `afterSeq`. A2. Server trả 410 `BKG_SEQUENCE_TOO_OLD` → tải lại snapshot. A3. Guest: chỉ nhận trạng thái tổng quát (không có `holdId`). |
| Exception Flow | E1. WS không kết nối được → polling API-BKG-002 mỗi 5 giây. E2. Payload > 64 KB → chia nhiều message cùng `seq` range. |
| Validation | `afterSeq` ≥ 0; client không gửi trạng thái ghế lên server. |
| Permissions | PERM-BKG-001 (`seat.read`) |
| Màn hình liên quan | SCR-BKG-001 |
| API dự kiến | API-BKG-001, API-BKG-002, WS `seat.status_changed`, `seat.snapshot_required` |
| Dependencies | Outbox (ADR-007), WS gateway; scale-out phụ thuộc ADR-008 |
| Priority | Phase 2 |
| Acceptance Criteria | AC-BKG-012, AC-BKG-033 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-BKG-007 — Tạo đơn hàng

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Tạo đơn hàng từ hold (Create Order) |
| Mô tả | Từ một hold `ACTIVE` của chính khách, tạo `orders` (`PENDING_PAYMENT`) + `order_items` (`RESERVED`, một item cho mỗi vé — kể cả vé khu đứng) với giá **tính lại phía server**; `orders.expires_at = seat_holds.expires_at`. Sinh `order_code` không đoán được. Phí dịch vụ lấy theo fee policy của MOD-08 (FEAT-PAY-008) và lưu snapshot `fee_policy_version`; tổng thanh toán hiển thị cho khách là bảng chi tiết do server trả (giá niêm yết, giảm giá, phí, tổng — INV-010). |
| Mục đích | Chốt danh sách ghế và số tiền làm căn cứ thanh toán (MOD-08). |
| Actor | Customer |
| Điều kiện trước | Hold `ACTIVE`, còn ≥ 15 giây (`order.min_remaining_seconds`), chưa có đơn cho hold này. |
| Điều kiện sau | Đơn `PENDING_PAYMENT`; outbox `booking.order.created`. |
| Input | `holdId`, `buyerInfo` (tên, email, SĐT), header `Idempotency-Key`. Client **không** gửi giá. |
| Output | `orderId`, `orderCode`, items, `subtotalAmount`, `discountAmount`, `feeAmount`, `totalAmount` (VND), `expiresAt`. |
| Business Rules | BR-BKG-003, 006, 007, 011, 012, 013, 039 |
| Main Flow | 1. API-BKG-009. 2. Idempotency check. 3. Khóa hold (`SELECT … FOR UPDATE`), lazy expiry. 4. Lấy giá: Phase 2 dùng bảng giá tĩnh theo hạng/khu (lát cắt tối thiểu của MOD-07, [spec-v2-mapping §2](../../04-requirements/spec-v2-mapping.md#2-ưu-tiên-5-phase-thay-cho-mvpp1p2)); Phase 4 MOD-07 định giá động; phí dịch vụ theo fee policy MOD-08 (BR-BKG-039). 5. INSERT order + items, kiểm tra `total = subtotal − discount + fee ≥ 0`; outbox. 6. 201. |
| Alternative Flow | A1. Retry cùng key → trả đơn đã tạo. A2. Organizer có `booking.override` (cần phê duyệt qua engine MOD-01) tạo đơn đoàn vượt `order.max_tickets` — xem PERM-BKG-014. |
| Exception Flow | E1. Hold hết hạn → 409 `BKG_HOLD_EXPIRED`. E2. Hold đã có đơn → 409 `BKG_ORDER_ALREADY_EXISTS` (kèm `orderId`). E3. Hold không thuộc khách → 404. E4. Còn < 15 giây → 409 `BKG_HOLD_TOO_CLOSE_TO_EXPIRY`. E5. MOD-07 lỗi → 503 `BKG_PRICING_UNAVAILABLE`, không tạo đơn. |
| Validation | [validations.md](validations.md) §2. |
| Permissions | PERM-BKG-004 (`booking.create`) |
| Màn hình liên quan | SCR-BKG-002 |
| API dự kiến | API-BKG-009 |
| Dependencies | MOD-02 (hạng vé), MOD-07 (bảng giá tĩnh Phase 2, định giá động Phase 4), MOD-08 (fee policy, (tiêu thụ `booking.order.created`) |
| Priority | Phase 2 |
| Acceptance Criteria | AC-BKG-013, AC-BKG-014, AC-BKG-034 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-BKG-008 — Hủy đơn hàng

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Hủy đơn hàng chờ thanh toán (Cancel Order) |
| Mô tả | Khách hủy đơn `PENDING_PAYMENT`: đơn → `CANCELLED`, items → `VOID`, hold → `RELEASED`, ghế → `AVAILABLE`. Đơn `PAID` không hủy ở đây — đi luồng hoàn tiền MOD-08. |
| Mục đích | Cho khách đổi ý trước khi trả tiền; trả ghế sớm. |
| Actor | Customer |
| Điều kiện trước | Đơn thuộc khách, `PENDING_PAYMENT`, hold `ACTIVE` (không `PAYMENT_PENDING`). |
| Điều kiện sau | Outbox `booking.order.cancelled`, `booking.hold.released`; WS cập nhật ghế. |
| Input | `orderId`, `reason` (tùy chọn, ≤ 200 ký tự). |
| Output | Đơn với `status = CANCELLED`. |
| Business Rules | BR-BKG-016, BR-BKG-026, BR-BKG-029 |
| Main Flow | 1. API-BKG-011. 2. Khóa đơn + hold. 3. Cập nhật đơn, items, hold, ghế; outbox. 4. 200. |
| Alternative Flow | A1. Hủy lặp lại trên đơn đã `CANCELLED` → 200 trạng thái hiện tại (idempotent). A2. Đơn `PAID` được MOD-08 hoàn tiền (`payment.refund.succeeded`) → BKG chuyển đơn `REFUNDED`/`PARTIALLY_REFUNDED`, item `REFUNDED`, ghế theo BR-BKG-029. |
| Exception Flow | E1. Đơn `PAID/REFUNDED/EXPIRED` → 409 `BKG_ORDER_NOT_CANCELLABLE` (gợi ý luồng hoàn tiền nếu `PAID`). E2. Hold `PAYMENT_PENDING` → 409 `BKG_HOLD_PAYMENT_IN_PROGRESS`. |
| Validation | `reason` ≤ 200 ký tự. |
| Permissions | PERM-BKG-005 (`booking.cancel.own`) |
| Màn hình liên quan | SCR-BKG-002, SCR-BKG-003 |
| API dự kiến | API-BKG-011 |
| Dependencies | MOD-08 (hủy payment `PENDING` nếu có) |
| Priority | Phase 2 |
| Acceptance Criteria | AC-BKG-015 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-BKG-009 — Kiểm tra trạng thái

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Kiểm tra trạng thái hold / đơn / tồn kho (Status Inquiry) |
| Mô tả | Customer xem hold và đơn của mình; Organizer xem đơn và tồn kho suất diễn của tổ chức; Operator xem toàn nền tảng (PII che). Trạng thái trả về là **trạng thái hiệu lực** (áp lazy expiry). |
| Mục đích | Một nguồn sự thật để client, hỗ trợ khách hàng và ban tổ chức tra cứu. |
| Actor | Customer, Organizer, Operator (Accountant, Analyst, Admin đọc theo PERM) |
| Điều kiện trước | Đã xác thực; tài nguyên trong scope. |
| Điều kiện sau | Không đổi dữ liệu (lazy expiry có thể ghi nếu phát hiện hold quá hạn). |
| Input | `holdId` / `orderId` / `performanceId` + filter `status`, cursor. |
| Output | Hold/đơn chi tiết; inventory summary đếm theo **8 trạng thái** (`available, held, paymentPending, sold, blocked, maintenance, reserved, recoveryHold`) theo hạng vé, `blockedByReason`, và bộ đếm khu đứng (`capacity, held, sold, blocked, reserved, available`). |
| Business Rules | BR-BKG-017, BR-BKG-042 |
| Main Flow | 1. Gọi API tương ứng. 2. Kiểm tra permission + scope. 3. Trả dữ liệu (PII che với role nền tảng). |
| Alternative Flow | A1. Không có hold active → API-BKG-005 trả 204. |
| Exception Flow | E1. Ngoài scope → 404 với mọi role (không lộ tồn tại); trong scope nhưng thiếu quyền hành động → 403. |
| Validation | `limit` 1..100; `status` thuộc enum. |
| Permissions | PERM-BKG-006, PERM-BKG-007, PERM-BKG-008, PERM-BKG-016 |
| Màn hình liên quan | SCR-BKG-003, SCR-BKG-004, SCR-BKG-006 |
| API dự kiến | API-BKG-004, 005, 010, 012, 013, 014 |
| Dependencies | MOD-01 (scope tổ chức) |
| Priority | Phase 2 |
| Acceptance Criteria | AC-BKG-016, AC-BKG-030, AC-BKG-035 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-BKG-010 — Xử lý nhiều tab

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Xử lý nhiều tab / nhiều thiết bị (Multi-tab Hold Sharing) |
| Mô tả | Một user chỉ có 1 hold active / performance; mọi tab/thiết bị dùng chung hold đó. Đồng bộ qua `BroadcastChannel('vticket-hold')` (cùng trình duyệt) và kênh WS cá nhân `user:{userId}` (khác thiết bị). **Khôi phục phiên khi tải lại trang**: client không lưu trạng thái tin cậy; khi tải lại (F5, đóng/mở trình duyệt, đăng nhập lại) gọi API-BKG-005 (+ đơn gắn hold nếu có) để dựng lại giỏ hàng, bước checkout và countdown; selection chưa giữ (chỉ ở client) được khôi phục từ `sessionStorage` nhưng phải kiểm tra lại với snapshot. |
| Mục đích | Tránh khách tạo nhiều hold chiếm ghế, tránh xung đột trạng thái giữa các tab. |
| Actor | Customer |
| Điều kiện trước | Đã đăng nhập; mở ≥ 2 tab cùng suất diễn. |
| Điều kiện sau | Mọi tab hiển thị cùng hold, cùng countdown. |
| Input | Sự kiện `hold.status_changed` (WS), message BroadcastChannel, API-BKG-005 khi tab focus. |
| Output | UI đồng bộ; modal SCR-BKG-005 khi tab cũ thao tác trên hold đã thay đổi. |
| Business Rules | BR-BKG-004, BR-BKG-019 |
| Main Flow | 1. Tab mới mở trang ghế → API-BKG-005 → có hold → hiển thị ghế đã giữ + countdown. 2. Tab A release/tạo đơn → server phát `hold.status_changed` + tab A gửi BroadcastChannel → tab B cập nhật. |
| Alternative Flow | A1. Tab B cố tạo hold mới → 409 `BKG_ACTIVE_HOLD_EXISTS` kèm `holdId` → client chuyển sang hold đó. A2. Tải lại khi đơn đã xác nhận (`confirmedAt`) → mở thẳng bước thanh toán (SCR-PAY-002). A3. Tải lại khi hold `PAYMENT_PENDING` → hiển thị "Đang xử lý thanh toán", không cho chọn ghế mới ở suất đó. |
| Exception Flow | E1. BroadcastChannel không hỗ trợ → chỉ dựa WS + refetch khi `visibilitychange`. |
| Validation | Server là nguồn sự thật; tin nhắn BroadcastChannel chỉ là gợi ý refetch. |
| Permissions | PERM-BKG-006 |
| Màn hình liên quan | SCR-BKG-001, SCR-BKG-005 |
| API dự kiến | API-BKG-005, WS `hold.status_changed` |
| Dependencies | WS gateway |
| Priority | Phase 2 |
| Acceptance Criteria | AC-BKG-017, AC-BKG-036 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-BKG-011 — Chống đặt trùng

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Chống đặt trùng ghế (Double-booking Prevention) |
| Mô tả | Bảo đảm INV-001 trên cả 8 trạng thái (chỉ `AVAILABLE` mới vào hold; chỉ ghế của đúng hold mới sang `SOLD`). **Kiểm soát giao dịch đồng thời** trên đơn: sửa người tham dự/voucher dùng optimistic lock `If-Match: version`; checkout, hủy đơn, `beginPayment`, chuyển đổi thanh toán tuần tự hóa bằng `SELECT … FOR UPDATE` trên đơn theo thứ tự khóa chuẩn (BR-BKG-044). Cơ chế ghế: conditional UPDATE `WHERE status='AVAILABLE'` all-or-nothing + cột `version` + partial unique index `seat_hold_items(performance_seat_id) WHERE is_active` và `order_items(performance_seat_id) WHERE status IN ('RESERVED','CONFIRMED')` làm lưới an toàn thứ hai. |
| Mục đích | Không bao giờ bán một ghế cho hai đơn, kể cả khi 10.000 người cùng bấm (mục tiêu nghiên cứu, chưa đạt). |
| Actor | System |
| Điều kiện trước | Nhiều request giữ cùng ghế đồng thời. |
| Điều kiện sau | Đúng một hold thành công; các request khác 409, không có dữ liệu dở dang. |
| Input | Các request API-BKG-003/006 cạnh tranh. |
| Output | 1 × 201, (n−1) × 409 `BKG_SEAT_UNAVAILABLE`. |
| Business Rules | BR-BKG-001, BR-BKG-008, BR-BKG-021, BR-BKG-030, BR-BKG-044 |
| Main Flow | Xem [technical-design.md §3](technical-design.md) và WF-BKG-002; sửa đơn đồng thời: technical-design §17. |
| Alternative Flow | A1. Phương án thay thế khi PoC-01 chọn khác: `SELECT … FOR UPDATE NOWAIT` hoặc Redis lock trước khi ghi DB (ADR-012/ADR-008). |
| Exception Flow | E1. Vi phạm unique index (lỗi 23505) → rollback, 409 và **alert** (đây là dấu hiệu lỗi logic). E2. Pool kết nối DB cạn → 503 `BKG_TEMPORARILY_UNAVAILABLE`, client retry có jitter. |
| Validation | Danh sách ghế được sắp xếp tăng dần trước khi khóa (giảm deadlock). |
| Permissions | Áp dụng cho mọi role, kể cả Admin/Super Admin — không có quyền bỏ qua. |
| Màn hình liên quan | — (hệ quả hiển thị ở SCR-BKG-001) |
| API dự kiến | API-BKG-003, API-BKG-006 |
| Dependencies | PostgreSQL (ADR-002), PoC-01 |
| Priority | Phase 2 |
| Acceptance Criteria | AC-BKG-004, AC-BKG-018, AC-BKG-037 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-BKG-012 — Chống tạo đơn trùng

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Chống tạo đơn trùng (Duplicate Order Prevention) |
| Mô tả | `Idempotency-Key` cho POST hold/đơn (bảng `idempotency_records`) + unique `orders.hold_id` (1 hold ↔ tối đa 1 đơn). **Xử lý yêu cầu gửi lại** mở rộng cho mọi endpoint ghi của BKG: tạo/đổi ghế, áp voucher, checkout, phát hành vé mời, hành động xử lý đơn bất thường bắt buộc key; release/hủy/xóa voucher idempotent tự nhiên theo state guard (BR-BKG-043). |
| Mục đích | Khách bấm "Đặt" nhiều lần, mạng chập chờn, client retry → vẫn chỉ một đơn. |
| Actor | System |
| Điều kiện trước | Request có `Idempotency-Key` (UUID v4, ≤ 64 ký tự). |
| Điều kiện sau | Một đơn duy nhất; response giống hệt cho các lần retry cùng key. |
| Input | Header `Idempotency-Key`, body. |
| Output | Response gốc (status + body) hoặc lỗi idempotency. |
| Business Rules | BR-BKG-011, BR-BKG-012, BR-BKG-043 |
| Main Flow | 1. INSERT `idempotency_records (IN_PROGRESS)` ON CONFLICT DO NOTHING. 2. Nếu insert được → xử lý, lưu response `COMPLETED` cùng transaction nghiệp vụ. 3. Nếu đã có: cùng `request_hash` + `COMPLETED` → trả response lưu; `IN_PROGRESS` → 409 `GEN_IDEMPOTENCY_IN_PROGRESS` (`Retry-After: 1`); khác hash → 422 `GEN_IDEMPOTENCY_KEY_REUSED`. |
| Alternative Flow | A1. Hai key khác nhau cùng hold → unique `orders.hold_id` chặn → 409 `BKG_ORDER_ALREADY_EXISTS`. |
| Exception Flow | E1. Thiếu header → 400 `GEN_IDEMPOTENCY_KEY_REQUIRED`. E2. Xử lý lỗi 5xx → xóa bản ghi `IN_PROGRESS` để cho phép retry. |
| Validation | Key 1..64 ký tự `[A-Za-z0-9-_]`; lưu 24 giờ. |
| Permissions | Như API gốc (PERM-BKG-002, PERM-BKG-004) |
| Màn hình liên quan | — |
| API dự kiến | API-BKG-003, 006, 009, 025, 027, 029, 031, 032 |
| Dependencies | PoC-02 |
| Priority | Phase 2 |
| Acceptance Criteria | AC-BKG-019, AC-BKG-020, AC-BKG-038 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-BKG-013 — Xử lý mất kết nối

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Xử lý mất kết nối (Disconnect & Resync) |
| Mô tả | Mất mạng/WS **không** làm mất hold; hold tồn tại tới hết TTL. Khi kết nối lại: reconnect backoff (1s→30s, jitter), resubscribe với `lastSeq` **và `epoch`**, đồng bộ lại hold (API-BKG-005) và snapshot/delta. `epoch` đổi khi broadcaster khởi động lại (máy chủ sự cố, deploy) → buffer delta cũ không còn giá trị → server luôn trả `seat.snapshot_required` (BR-BKG-045). |
| Mục đích | Khách dùng mạng di động vẫn giữ được ghế; UI không hiển thị trạng thái sai sau khi mất kết nối. |
| Actor | Customer |
| Điều kiện trước | Đang có WS hoặc hold. |
| Điều kiện sau | UI khớp server (version/seq). |
| Input | `lastSeq`, `holdId` lưu ở client. |
| Output | Delta còn thiếu hoặc yêu cầu snapshot; trạng thái hold hiện tại. |
| Business Rules | BR-BKG-018, BR-BKG-020 |
| Main Flow | 1. Phát hiện mất heartbeat (25 giây). 2. Banner "Mất kết nối — ghế của bạn vẫn được giữ tới mm:ss". 3. Reconnect → API-BKG-002 hoặc snapshot. 4. API-BKG-005 → cập nhật hold. |
| Alternative Flow | A1. Hold đã hết hạn trong lúc mất kết nối → modal SCR-BKG-005, giữ selection để thử giữ lại. A2. Request POST gửi đi nhưng mất response → retry cùng `Idempotency-Key`. |
| Exception Flow | E1. Reconnect thất bại > 2 phút → chuyển polling 5 giây. |
| Validation | Không tin trạng thái cục bộ sau reconnect cho tới khi resync xong (nút "Giữ ghế" disable). |
| Permissions | PERM-BKG-001, PERM-BKG-006 |
| Màn hình liên quan | SCR-BKG-001, SCR-BKG-005 |
| API dự kiến | API-BKG-002, API-BKG-005, WS |
| Dependencies | WS gateway |
| Priority | Phase 2 |
| Acceptance Criteria | AC-BKG-021, AC-BKG-039 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-BKG-014 — Xử lý thanh toán sát thời hạn

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Thanh toán sát hạn và thanh toán muộn (Near-deadline & Late Payment) |
| Mô tả | Khi MOD-08 bắt đầu thanh toán (trước `expires_at`), BKG chuyển hold `ACTIVE → PAYMENT_PENDING` **và mọi ghế của hold `HELD → PAYMENT_PENDING`** (vé khu đứng giữ nguyên bộ đếm `held_qty`), phát `booking.hold.payment_started`, đặt `payment_deadline_at = expires_at + payment.grace_seconds` (mặc định 120 giây — quyết định mở OD-BKG-2). Sweeper không thu hồi hold PAYMENT_PENDING trước deadline. Payment thành công sau khi hold đã EXPIRED/RELEASED → **không** bán ghế, ghi outbox, sau commit giao command `RefundLatePayment(paymentId)` cho PAY (idempotent) để MOD-08 hoàn tiền tự động. |
| Mục đích | Tránh trường hợp khách đã trả tiền nhưng mất ghế, hoặc ghế bị bán cho người khác trong khi tiền đang xử lý (rủi ro R03). |
| Actor | System, Customer |
| Điều kiện trước | Đơn `PENDING_PAYMENT`, hold `ACTIVE`, `decision_at < expires_at`. |
| Điều kiện sau | Thành công: đơn `PAID`, hold `CONVERTED`, ghế `PAYMENT_PENDING → SOLD`, items `CONFIRMED`, outbox `booking.order.paid`, `booking.hold.converted` (MOD-09 phát hành vé). Muộn: đơn giữ `EXPIRED`, refund bù trừ do MOD-08 thực hiện. |
| Input | API-BKG-022 `beginPayment(orderId, paymentId)`; event `payment.payment.succeeded` / `payment.payment.failed`. |
| Output | `paymentDeadlineAt`; trạng thái đơn cuối. |
| Business Rules | BR-BKG-014, BR-BKG-015, BR-BKG-028 |
| Main Flow | 1. MOD-08 gọi API-BKG-022 → hold PAYMENT_PENDING. 2. `payment.payment.succeeded` → transaction chuyển đổi (đơn, hold, items, ghế, outbox). 3. WS `order.status_changed`. |
| Alternative Flow | A1. `payment.payment.failed` khi `decision_at < expires_at` → hold về ACTIVE, ghế `PAYMENT_PENDING → HELD`, khách thử lại. A2. Failed khi `now ≥ expires_at` → hold EXPIRED, ghế `PAYMENT_PENDING → AVAILABLE`, đơn EXPIRED. A3. Event succeeded lặp → idempotent theo `payment_id`. |
| Exception Flow | E1. `beginPayment` khi `now ≥ expires_at` → 409 `BKG_HOLD_EXPIRED`. E2. Succeeded sau deadline/hold không còn hiệu lực → late payment → refund (OD-BKG-3). E3. Lỗi DB khi chuyển đổi → event không ack, redelivery; reconciler FEAT-BKG-015 bắt nếu vẫn lệch. |
| Validation | `paymentId` khớp `orders.id`; số tiền payment = `orders.total_amount`. |
| Permissions | Gọi nội bộ từ MOD-08 (service account), không có PERM người dùng |
| Màn hình liên quan | SCR-BKG-002, SCR-BKG-003 |
| API dự kiến | API-BKG-022 |
| Dependencies | MOD-08, MOD-09 |
| Priority | Phase 2 |
| Acceptance Criteria | AC-BKG-022, AC-BKG-023, AC-BKG-040 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-BKG-015 — Phục hồi giao dịch

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Phục hồi giao dịch dở dang (Transaction Recovery / Reconciliation) |
| Mô tả | Reconciler chạy mỗi 60 giây (và theo yêu cầu Operator) đối chiếu `seat_holds`, `orders`, `performance_seats`, `outbox_messages` với trạng thái payment (MOD-08) và vé (MOD-09) để sửa lệch theo quy tắc xác định; Operator có thể giải phóng cưỡng bức hold kẹt với lý do + audit. **Khôi phục khi máy chủ gặp sự cố**: mỗi instance khi khởi động chạy một lượt reconcile giới hạn cửa sổ (đơn/hold thay đổi trong `recovery.startup_window_minutes`, mặc định 30) trước khi nhận traffic ghi, chiếm lại bản ghi idempotency `IN_PROGRESS` quá hạn và tăng `epoch` của broadcaster (BR-BKG-045). Anomaly cần người xử lý được ghi vào `order_anomalies` (FEAT-BKG-028). |
| Mục đích | Trụ cột Recovery: không để ghế/đơn/tiền kẹt sau crash, mất event, lỗi provider. |
| Actor | System (reconciler), Operator |
| Điều kiện trước | Phát hiện bất thường (xem bảng quy tắc ở [technical-design.md §8](technical-design.md)). |
| Điều kiện sau | Dữ liệu về trạng thái nhất quán; mỗi hành động sửa ghi `audit_logs` + domain event; báo cáo run. |
| Input | Cửa sổ thời gian, `performanceId` (tùy chọn), `dryRun`. |
| Output | Danh sách anomaly + hành động đã/sẽ thực hiện. |
| Business Rules | BR-BKG-025, BR-BKG-027, BR-BKG-045 |
| Main Flow | 1. Quét anomaly (R1..R8 — technical-design §8). 2. Mỗi anomaly: hỏi nguồn sự thật (payment ở MOD-08). 3. Áp hành động bù trừ trong transaction riêng, idempotent. 4. Ghi kết quả. |
| Alternative Flow | A1. `dryRun = true` → chỉ báo cáo. A2. Operator force-release (API-BKG-019) hold kẹt. |
| Exception Flow | E1. Không xác định được trạng thái payment (provider timeout) → để nguyên, retry run sau, alert khi > 15 phút. E2. Anomaly vi phạm invariant (ghế SOLD thuộc 2 đơn) → không tự sửa, tạo alert mức P1 cho Operator. |
| Validation | `reason` bắt buộc 10..500 ký tự cho force-release. |
| Permissions | PERM-BKG-008, PERM-BKG-011, PERM-BKG-012 |
| Màn hình liên quan | SCR-BKG-008 |
| API dự kiến | API-BKG-017, API-BKG-018, API-BKG-019 |
| Dependencies | MOD-08, MOD-09, MOD-20 (đọc event log), MOD-14 (scheduler) |
| Priority | Phase 2 |
| Acceptance Criteria | AC-BKG-024, AC-BKG-025, AC-BKG-029, AC-BKG-041 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-BKG-016 — Khóa / mở khóa ghế suất diễn

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Khóa / mở khóa ghế theo quyền hạn (Seat Lock / Unlock) |
| Mô tả | Chuyển ghế `AVAILABLE ↔ BLOCKED` (lý do `PRODUCTION`, `INCIDENT`, `QUOTA`, `NOT_FOR_SALE`), `AVAILABLE ↔ MAINTENANCE` (ghế hỏng/đang bảo trì) và `AVAILABLE ↔ RESERVED` (để dành vé mời/tài trợ/nội bộ, bắt buộc `reservedFor`). Lý do `WITHHELD_AFTER_REFUND` chỉ do hệ thống đặt (BR-BKG-029). Ghế che khuất tầm nhìn **không** khóa — đó là thuộc tính sơ đồ. Bản vòng 1 dùng `OBSTRUCTED`, `RECOVERY_RESERVED`: Deprecated (ADR-014) → thuộc tính che khuất của `map_seats` và trạng thái `RECOVERY_HOLD` (FEAT-BKG-017). |
| Mục đích | Ban tổ chức loại ghế khỏi bán hoặc để dành; quản lý địa điểm đánh dấu ghế hỏng; Operator cô lập ghế bị sự cố. |
| Actor | Organizer, Venue Manager, Operator |
| Điều kiện trước | Ghế `AVAILABLE` (khóa) hoặc `BLOCKED`/`MAINTENANCE`/`RESERVED` (mở); suất diễn chưa `COMPLETED/CANCELLED`. |
| Điều kiện sau | Ghế đổi trạng thái, `block_reason`/`reserved_for`, `blocked_by`; outbox `booking.seat.status_changed` (mọi trường hợp) + `booking.seat.blocked`/`booking.seat.unblocked` (khi đích/nguồn là `BLOCKED`); audit. |
| Input | `performanceId`, `performanceSeatIds[]` (≤ 5.000/lần) hoặc `zoneItems[]` (số lượng khu đứng), `targetStatus` (`BLOCKED`/`MAINTENANCE`/`RESERVED`), `reason`, `reservedFor`, `note`. |
| Output | Số ghế đã khóa/mở, danh sách ghế bị bỏ qua và lý do. |
| Business Rules | BR-BKG-022, BR-BKG-027, BR-BKG-030, BR-BKG-031 |
| Main Flow | 1. API-BKG-015/016. 2. Kiểm tra scope + `targetStatus`/lý do được phép theo role (PERM-BKG-009, 017, 018). 3. `UPDATE … WHERE status='AVAILABLE'` (khóa) / `WHERE status = :fromStatus AND (block_reason = ANY(:allowed) OR status='RESERVED')` (mở). 4. Outbox + broadcast. |
| Alternative Flow | A1. `mode = PARTIAL` → khóa ghế khả dụng, trả danh sách ghế bỏ qua; `mode = ALL_OR_NOTHING` (mặc định) → rollback nếu có ghế không khả dụng. |
| Exception Flow | E1. Ghế không `AVAILABLE` → 409 `BKG_SEAT_NOT_BLOCKABLE` (ghế SOLD chỉ khóa qua MOD-12; `SOLD → MAINTENANCE` trực tiếp bị cấm — phải đi `SOLD → BLOCKED(INCIDENT) → MAINTENANCE` sau khi khách được chuyển chỗ). E2. Role không được dùng trạng thái/lý do → 403 `BKG_BLOCK_REASON_NOT_ALLOWED`. E3. `RESERVED` thiếu `reservedFor` → 400 `BKG_RESERVED_FOR_REQUIRED`. |
| Validation | `targetStatus`, `reason` thuộc enum; `reservedFor` 2..200; `note` ≤ 500 — [validations.md §4](validations.md). |
| Permissions | PERM-BKG-009, PERM-BKG-010, PERM-BKG-017, PERM-BKG-018 |
| Màn hình liên quan | SCR-BKG-007, SCR-BKG-008 |
| API dự kiến | API-BKG-015, API-BKG-016 |
| Dependencies | MOD-01 (scope), MOD-02 (đợt bán — QUOTA, FEAT-BKG-021), MOD-16 (QUOTA), MOD-12 (INCIDENT) |
| Priority | Phase 2 |
| Acceptance Criteria | AC-BKG-026, AC-BKG-042 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-BKG-017 — Hold hệ thống (RECOVERY / ALLOCATION)

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Hold hệ thống cho phục hồi và phân bổ lô |
| Mô tả | Service interface cho MOD-12 (giữ ghế thay thế trong khi chờ khách phản hồi offer — ghế `AVAILABLE → RECOVERY_HOLD`) và MOD-15 (giữ tạm khi phân bổ lô nhiều nhóm — ghế `AVAILABLE → HELD`). Dùng cùng cơ chế all-or-nothing; `user_id` null; TTL do caller đặt (RECOVERY ≤ `recovery.offer_response_hours`; ALLOCATION ≤ 120 giây). |
| Mục đích | Không để thuật toán phân bổ/phục hồi đề xuất ghế đã bị người khác giữ. |
| Actor | MOD-12 (khi Operator thực thi plan đã duyệt), MOD-15 |
| Điều kiện trước | Recovery plan `APPROVED`/`EXECUTING` hoặc allocation batch đang chạy. |
| Điều kiện sau | Hold `hold_type = RECOVERY/ALLOCATION`, `source_ref` = plan/batch id. Kết thúc: RECOVERY → `CONVERTED` khi khách chấp nhận (ghế `RECOVERY_HOLD → SOLD`, order item thay thế) hoặc `RELEASED` khi khách từ chối/hết hạn phản hồi/phương án bị thay thế (ghế `RECOVERY_HOLD → AVAILABLE`); ALLOCATION → `RELEASED` (`end_reason = HANDOVER`) đồng thời tạo hold CUSTOMER cho khách trong cùng transaction. |
| Input | `performanceId`, `seatIds[]`, `holdType`, `ttlSeconds`, `sourceRef`. |
| Output | `holdId`, danh sách ghế giữ được. |
| Business Rules | BR-BKG-001, BR-BKG-008, BR-BKG-023 |
| Main Flow | 1. API-BKG-020 `createSystemHold`. 2. Transaction all-or-nothing. 3. Outbox `booking.hold.created` (kèm `holdType`). |
| Alternative Flow | A1. `convertRecoveryHold(holdId, originalOrderItemId)` khi offer `ACCEPTED`. A2. `handoverAllocationHold(holdId, userId)`. |
| Exception Flow | E1. Ghế không khả dụng → `BKG_SEAT_UNAVAILABLE` (MOD-15/MOD-12 tính lại phương án). |
| Validation | `ttlSeconds` trong giới hạn theo `holdType`; `sourceRef` bắt buộc. |
| Permissions | PERM-BKG-013 (`seat.hold.system`) |
| Màn hình liên quan | — (hiển thị gián tiếp ở MOD-12 Operations Center) |
| API dự kiến | API-BKG-020 |
| Dependencies | MOD-15, MOD-12, MOD-09 (vé thay thế) |
| Priority | Phase 2 (được MOD-15 dùng từ Phase 3, MOD-12 từ Phase 4) |
| Acceptance Criteria | AC-BKG-027, AC-BKG-043 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-BKG-018 — Khởi tạo tồn kho ghế suất diễn

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Khởi tạo tồn kho (Inventory Materialization) |
| Mô tả | Sinh `performance_seats` từ `map_seats` của `seat_map_version` (PUBLISHED, bất biến — INV-008) gắn với performance; ghế `sellable = false` trên sơ đồ → `BLOCKED` (`NOT_FOR_SALE`); ghế che khuất tầm nhìn vẫn `AVAILABLE` và chép thuộc tính `view_restricted` để hiển thị cảnh báo; còn lại `AVAILABLE`. Khu `STANDING` của sơ đồ sinh `performance_zone_inventories` (FEAT-BKG-019). Ghế gắn đợt bán chưa mở → `BLOCKED` (`QUOTA`, `allocated_phase_id`) theo FEAT-BKG-021. |
| Mục đích | Có tồn kho trước khi mở bán, tránh sinh lười lúc cao điểm (OD-BKG-7). |
| Actor | MOD-02 (gọi đồng bộ trước khi performance chuyển `ON_SALE`); `catalog.performance.sales_opened` làm lưới an toàn. |
| Điều kiện trước | Performance có `seat_map_version_id` PUBLISHED; chưa có `performance_seats` hoặc đã có (idempotent). |
| Điều kiện sau | Số dòng = số `map_seats` có thể bán; outbox `booking.inventory.materialized`. |
| Input | `performanceId`. |
| Output | `{totalSeats, available, blocked, zones: [{zoneInventoryId, capacity}]}`. |
| Business Rules | BR-BKG-021, BR-BKG-030, BR-BKG-032, BR-BKG-033 |
| Main Flow | 1. API-BKG-021. 2. `INSERT … SELECT FROM map_seats … ON CONFLICT (performance_id, map_seat_id) DO NOTHING` theo lô 5.000. 3. Trả thống kê. |
| Alternative Flow | A1. Đã khởi tạo → trả thống kê hiện có. |
| Exception Flow | E1. Seat map version không PUBLISHED → `BKG_SEAT_MAP_NOT_PUBLISHED`; MOD-02 không được mở bán. |
| Validation | Tổng ghế ≤ 50.000 (mục tiêu thiết kế, không phải giới hạn đã kiểm chứng). |
| Permissions | PERM-BKG-015 (`booking.inventory.prepare`) — chỉ service account |
| Màn hình liên quan | SCR-BKG-006 (hiển thị tồn kho) |
| API dự kiến | API-BKG-021 |
| Dependencies | MOD-02, MOD-03 |
| Priority | Phase 2 |
| Acceptance Criteria | AC-BKG-028, AC-BKG-044 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-BKG-019 — Vé không phân ghế (khu đứng)

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Quản lý số lượng vé không phân ghế (General Admission / Standing Zone Inventory) |
| Mô tả | Mỗi khu `STANDING` của sơ đồ (MOD-03, `map_sections.kind = STANDING`, có `capacity`) gắn với một suất diễn sinh một dòng `performance_zone_inventories` có bộ đếm `capacity`, `held_qty`, `sold_qty`, `blocked_qty`, `reserved_qty`. Giữ/trả/bán vé khu đứng là cập nhật bộ đếm có điều kiện trong cùng transaction với hold/đơn — không có bản ghi theo từng chỗ. |
| Mục đích | Hỗ trợ concert có fanzone, triển lãm, hội nghị không đánh số ghế (đặc tả v2 mục IX) mà vẫn bảo đảm không bán vượt sức chứa (INV-009). |
| Actor | Customer (mua), Organizer/Venue Manager (xem, khóa số lượng), System |
| Điều kiện trước | Seat map version có khu `STANDING`; tồn kho đã khởi tạo (FEAT-BKG-018); performance `ON_SALE`. |
| Điều kiện sau | `held_qty` tăng/giảm cùng hold; khi thanh toán thành công `held_qty → sold_qty`; mỗi vé khu đứng là một `order_items` với `zone_inventory_id` (một item = một vé để MOD-09 phát hành từng vé); outbox `booking.hold.created` có `zoneItems`; WS `zone.availability_changed`. |
| Input | `zoneInventoryId`, `quantity` (trong POST /holds hoặc API-BKG-024). |
| Output | Số lượng đang giữ của khu trong giỏ; `available = capacity − held − sold − blocked − reserved`. |
| Business Rules | BR-BKG-003, BR-BKG-032, BR-BKG-035 |
| Main Flow | 1. Khách mở SCR-BKG-001, khu đứng hiển thị bộ chọn số lượng (API-BKG-023). 2. Chọn số lượng → POST /holds (`zoneItems`) hoặc API-BKG-024 nếu đã có giỏ. 3. `UPDATE performance_zone_inventories SET held_qty = held_qty + :q, version = version + 1 WHERE id = :id AND held_qty + sold_qty + blocked_qty + reserved_qty + :q <= capacity`; 0 dòng → rollback toàn bộ hold. 4. INSERT `seat_hold_items` (`zone_inventory_id`, `quantity`). |
| Alternative Flow | A1. Giảm số lượng / xóa khỏi giỏ: API-BKG-024 `quantity` nhỏ hơn hoặc 0 → `held_qty − Δ`. A2. Hold hết hạn/release → trả `held_qty`. A3. Hoàn vé khu đứng: `sold_qty − 1` (hoặc chuyển sang `blocked_qty` khi `refund_returns_inventory = false`). |
| Exception Flow | E1. Không đủ sức chứa → 409 `BKG_ZONE_SOLD_OUT` kèm `available`. E2. Khu không thuộc performance → 422 `BKG_ZONE_NOT_FOUND`. E3. Tổng vé (ghế + khu đứng) > `order.max_tickets` → 422 `BKG_MAX_TICKETS_EXCEEDED`. |
| Validation | `quantity` 1..`order.max_tickets` (0 chỉ ở API-BKG-024 nghĩa là xóa) — [validations.md §7](validations.md). |
| Permissions | PERM-BKG-001 (xem), PERM-BKG-002 (giữ), PERM-BKG-009 (khóa số lượng) |
| Màn hình liên quan | SCR-BKG-001 (bộ chọn số lượng), SCR-BKG-006 (bộ đếm khu đứng) |
| API dự kiến | API-BKG-003, API-BKG-014, API-BKG-021, API-BKG-023, API-BKG-024 |
| Dependencies | MOD-03 (`map_sections` STANDING, `capacity`), MOD-02 (hạng vé gán cho khu, `gaCapacity`), MOD-09 (phát hành vé không số ghế) |
| Priority | Phase 2 |
| Acceptance Criteria | AC-BKG-045, AC-BKG-046 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-BKG-020 — Đồng bộ và đối soát kho vé

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Đồng bộ kho vé (Inventory Synchronization) |
| Mô tả | Job định kỳ (mặc định 5 phút) và theo yêu cầu Operator kiểm tra kho vé của suất diễn đang bán theo 4 kiểm tra I1..I4 ([technical-design.md §18](technical-design.md)): I1 số `performance_seats` khớp số `map_seats` của version; I2 bộ đếm khu đứng khớp tổng `seat_hold_items`/`order_items` đang hiệu lực; I3 trạng thái ghế khớp hold/đơn (ghế `HELD`/`PAYMENT_PENDING` khớp trạng thái hold, ghế `SOLD` có item `CONFIRMED`); I4 tổng ghế bán được của hạng vé không vượt `sale_cap` của MOD-02. Sai lệch dẫn xuất được sửa tự động; sai lệch chạm invariant chỉ cảnh báo. |
| Mục đích | Bộ đếm, projection tổng hợp và cache là dữ liệu dẫn xuất — cần một cơ chế đưa chúng về đúng nguồn sự thật sau lỗi, deploy hoặc thay đổi cấu hình bán vé. |
| Actor | System (job do MOD-14 lập lịch), Operator |
| Điều kiện trước | Performance có tồn kho; không có lượt đồng bộ khác đang chạy cho cùng performance. |
| Điều kiện sau | Bộ đếm/trạng thái dẫn xuất khớp dữ liệu gốc; mỗi sửa đổi ghi `audit_logs` + `booking.seat.status_changed` (nếu đổi trạng thái ghế); sai lệch không tự sửa được ghi `order_anomalies`. |
| Input | `performanceId` (tùy chọn), `checks` (`INVENTORY`), `dryRun`. |
| Output | Báo cáo run: số kiểm tra, sai lệch, hành động. |
| Business Rules | BR-BKG-021, BR-BKG-032, BR-BKG-046 |
| Main Flow | 1. Lập lịch hoặc API-BKG-018 với `checks: ["INVENTORY"]`. 2. Với mỗi performance `ON_SALE`/`SALES_PAUSED`: chạy I1..I4 bằng truy vấn đếm. 3. I1 thiếu dòng → gọi lại materialization (idempotent). 4. I2 lệch → `UPDATE performance_zone_inventories SET held_qty = :recomputed …` trong transaction khóa dòng khu. 5. I3 ghế lệch hold đã kết thúc → trả `AVAILABLE` (như R4). 6. Ghi kết quả. |
| Alternative Flow | A1. `dryRun = true` → chỉ báo cáo. A2. Cấu hình bán đổi (MOD-02 giảm `sale_cap` → holdback) → MOD-02 gọi khóa ghế `QUOTA` (API-BKG-015), kiểm tra I4 xác nhận kết quả. |
| Exception Flow | E1. I3 phát hiện ghế `SOLD` không có item `CONFIRMED` hoặc item thuộc hai đơn → **không tự sửa**, tạo `order_anomalies` mức nghiêm trọng (vi phạm INV-001/INV-002). E2. I4 vượt `sale_cap` do ghế đã bán → không thu hồi ghế đã bán; cảnh báo Organizer/Operator. |
| Validation | `performanceId` UUID; `checks` thuộc enum; một run/performance tại một thời điểm. |
| Permissions | PERM-BKG-012 (`booking.reconcile`) cho lượt chạy thủ công; job hệ thống không qua RBAC người dùng |
| Màn hình liên quan | SCR-BKG-008 (Booking Monitor — tab đồng bộ kho), SCR-BKG-006 (thời điểm đồng bộ gần nhất) |
| API dự kiến | API-BKG-014, API-BKG-017, API-BKG-018, API-BKG-021 |
| Dependencies | MOD-03 (số ghế của version), MOD-02 (`tier_quotas.sale_cap`), MOD-14 (scheduler) |
| Priority | Phase 2 |
| Acceptance Criteria | AC-BKG-047 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-BKG-021 — Phân bổ ghế theo đợt mở bán

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Phân bổ ghế theo đợt mở bán (Sales-phase Allocation) |
| Mô tả | Áp cấu hình `sales_phases` của MOD-02 vào kho ghế: (1) chỉ giữ được hạng vé thuộc `tier_ids` của đợt đang `ACTIVE`; (2) giới hạn `per_user_limit` của đợt tính trên tổng vé user đã giữ + đã mua trong đợt; (3) đợt có `presale_code_hash` yêu cầu mã; (4) đợt có `access_policy_id` → giữ suất quota qua `reserveQuota` của MOD-16 (API-FAE-023) **trong cùng transaction** hold; (5) ghế được dành riêng cho một đợt chưa mở nằm ở `BLOCKED` lý do `QUOTA` với `allocated_phase_id`, được mở `AVAILABLE` khi nhận `catalog.sales_phase.opened`. |
| Mục đích | Cho ban tổ chức bán theo đợt (presale, thành viên, công khai) với số ghế và giới hạn riêng, đồng thời giữ INV-001/INV-009. |
| Actor | Customer (giữ ghế trong đợt), Organizer (gán ghế cho đợt — cấu hình ở MOD-02), System (mở/đóng đợt) |
| Điều kiện trước | `sales_phases` đã cấu hình ở MOD-02; performance `ON_SALE`. |
| Điều kiện sau | `seat_holds.sales_phase_id`, `quota_bucket_id`, `quota_quantity` được ghi; `orders.sales_phase_id` kế thừa từ hold. |
| Input | Đợt hiện hành (đọc từ MOD-02 theo thời điểm DB `now()`), `presaleCode`, user. |
| Output | Hold hợp lệ hoặc lỗi đợt bán. |
| Business Rules | BR-BKG-009, BR-BKG-033 |
| Main Flow | 1. Khi tạo/thêm vào hold: xác định đợt `ACTIVE`. 2. Kiểm tra hạng vé, mã presale, `per_user_limit` (đếm `seat_hold_items` hiệu lực + `order_items` `RESERVED`/`CONFIRMED` của user trong đợt). 3. Nếu có access policy → `reserveQuota(tx, bucketId, qty)`. 4. Giữ ghế như FEAT-BKG-002. 5. `catalog.sales_phase.opened` → `UPDATE performance_seats SET status='AVAILABLE', block_reason=NULL WHERE allocated_phase_id = :phaseId AND status='BLOCKED' AND block_reason='QUOTA'`. |
| Alternative Flow | A1. `catalog.sales_phase.closed`: hold đang có chạy tới hết TTL; ghế chưa bán dành cho đợt đó trả về bán chung (`allocated_phase_id = null`) hoặc chuyển sang đợt kế tiếp nếu MOD-02 chỉ định trong payload. A2. Hold hết hạn/release → `releaseQuota` trong cùng transaction. |
| Exception Flow | E1. Không có đợt `ACTIVE` → 409 `BKG_SALES_NOT_OPEN`. E2. Hạng vé ngoài đợt / thiếu điều kiện → 422 `BKG_SALES_PHASE_NOT_ELIGIBLE`. E3. Sai mã presale → 403 `BKG_PRESALE_CODE_INVALID`. E4. Vượt `per_user_limit` → 422 `BKG_PHASE_LIMIT_EXCEEDED`. E5. Bucket hết suất → 409 `BKG_QUOTA_EXCEEDED`. |
| Validation | `presaleCode` 4..32 ký tự, so khớp hash ở server; không tin `salesPhaseId` client gửi. |
| Permissions | PERM-BKG-002 (giữ); khóa/mở ghế theo đợt do service MOD-02 gọi với PERM-BKG-009/010 |
| Màn hình liên quan | SCR-BKG-001 (banner đợt bán, ô nhập mã presale), SCR-BKG-007 (xem ghế dành cho đợt) |
| API dự kiến | API-BKG-001, API-BKG-003, API-BKG-015, API-BKG-016 |
| Dependencies | MOD-02 (`sales_phases`, `catalog.sales_phase.opened/closed`), MOD-16 (`quota_buckets`, API-FAE-023), MOD-05 (đợt có phòng chờ) |
| Priority | Phase 2 (quota MOD-16 dùng khi MOD-16 sẵn sàng ở Phase 4) |
| Acceptance Criteria | AC-BKG-048, AC-BKG-049 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-BKG-022 — Giữ nguyên nhóm ghế theo yêu cầu

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Giữ nhóm ghế nguyên vẹn (Group Hold / Keep-together) |
| Mô tả | Khách (hoặc phương án gợi ý của MOD-06/MOD-18 mà khách chọn) gửi một hoặc nhiều `seatGroups[{groupKey, seatIds[], keepTogether, requireAdjacent}]`. Nhóm được giữ all-or-nothing; khi `keepTogether = true` các ghế của nhóm mang cùng `seat_group_key` và không thể bỏ lẻ từng ghế — chỉ bỏ cả nhóm hoặc đổi cả nhóm (FEAT-BKG-023). `requireAdjacent = true` → BKG kiểm tra liền kề qua adjacency port của MOD-03. |
| Mục đích | Gia đình/nhóm bạn cần ngồi cùng nhau; tránh việc bỏ lẻ một ghế làm vỡ nhóm và tạo ghế lẻ (ảnh hưởng MOD-17). |
| Actor | Customer |
| Điều kiện trước | Như FEAT-BKG-002; tổng ghế ≤ `order.max_tickets` (đơn đoàn lớn hơn cần PERM-BKG-014). |
| Điều kiện sau | Hold `ACTIVE`; `seat_hold_items.seat_group_key` gán; `booking.hold.created` có `seatGroups`. |
| Input | `seatGroups[]`. |
| Output | Hold với danh sách nhóm. |
| Business Rules | BR-BKG-008, BR-BKG-034 |
| Main Flow | 1. Client gửi POST /holds có `seatGroups`. 2. Nếu `requireAdjacent` → gọi `SeatAdjacencyPort.areContiguous(mapSeatIds)` (MOD-03, dữ liệu bất biến của version) **trước** BEGIN. 3. Giữ toàn bộ ghế của mọi nhóm trong một transaction. |
| Alternative Flow | A1. Nhóm từ phương án gợi ý mang `allocationRequestId`/`optionId` (domain-model §7) để MOD-06 ghi nhận lựa chọn. A2. Bỏ cả nhóm: DELETE từng ghế không được; dùng API-BKG-008 (bỏ hết) hoặc API-BKG-025 (đổi nhóm). |
| Exception Flow | E1. Một ghế mất → 409 `BKG_SEAT_UNAVAILABLE`, không ghế nào của mọi nhóm được giữ. E2. Không liền kề khi yêu cầu → 422 `BKG_GROUP_NOT_ADJACENT`. E3. Bỏ một ghế trong nhóm `keepTogether` → 409 `BKG_GROUP_SPLIT_NOT_ALLOWED`. |
| Validation | `groupKey` 1..32 ký tự, duy nhất trong request; mỗi ghế thuộc đúng một nhóm; nhóm ≥ 2 ghế. |
| Permissions | PERM-BKG-002, PERM-BKG-003 |
| Màn hình liên quan | SCR-BKG-001 (chọn theo nhóm, nhận phương án gợi ý), SCR-BKG-002 (giỏ hiển thị nhóm) |
| API dự kiến | API-BKG-003, API-BKG-007, API-BKG-008 |
| Dependencies | MOD-03 (adjacency), MOD-06/MOD-18 (phương án gợi ý — Phase 3) |
| Priority | Phase 2 |
| Acceptance Criteria | AC-BKG-050 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-BKG-023 — Thay đổi lựa chọn ghế

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Đổi ghế trong giỏ hàng (Atomic Seat Swap) |
| Mô tả | Trong một transaction: giữ các ghế mới (`AVAILABLE → HELD`) **rồi** trả các ghế cũ (`HELD → AVAILABLE`) của cùng hold. Nếu ghế mới không giữ được, ghế cũ vẫn thuộc khách (không bao giờ "mất cả hai"). `expires_at` không đổi; số lần đổi tối đa `hold.max_swaps` (mặc định 10) để chống xoay vòng ghế. |
| Mục đích | Khách đổi ý (ví dụ thấy ghế đẹp hơn vừa được trả) mà không phải bỏ giỏ và giữ lại từ đầu. |
| Actor | Customer |
| Điều kiện trước | Hold `ACTIVE` của chính khách; đơn (nếu có) chưa xác nhận (`confirmed_at` null) và không có thanh toán đang chạy. |
| Điều kiện sau | Hold chứa ghế mới; `swap_count + 1`; đơn `PENDING_PAYMENT` chưa xác nhận (nếu có) được tính lại items và giá; outbox `booking.seat.status_changed` cho cả ghế mới và ghế cũ, `booking.hold.items_swapped` (nội bộ module, mang danh sách ghế trả/giữ). |
| Input | `holdId`, `releaseSeatIds[]`, `addSeatIds[]`, `Idempotency-Key`. |
| Output | Hold sau đổi, giá tạm tính mới. |
| Business Rules | BR-BKG-034, BR-BKG-035, BR-BKG-036 |
| Main Flow | 1. API-BKG-025. 2. Khóa hold `FOR UPDATE` (+ đơn nếu có). 3. Conditional UPDATE ghế mới; số dòng ≠ N → ROLLBACK. 4. Trả ghế cũ, cập nhật items; tính lại đơn chưa xác nhận. 5. Outbox, COMMIT. |
| Alternative Flow | A1. Đổi cả nhóm `keepTogether` → `releaseSeatIds` phải là toàn bộ nhóm, `addSeatIds` thành nhóm mới cùng `groupKey`. A2. Retry cùng key → response cũ. |
| Exception Flow | E1. Ghế mới không trống → 409 `BKG_SEAT_UNAVAILABLE`, giỏ giữ nguyên. E2. Vượt `hold.max_swaps` → 409 `BKG_SWAP_LIMIT_EXCEEDED`. E3. Đơn đã xác nhận / hold `PAYMENT_PENDING` → 409 `BKG_ORDER_CONFIRMED` / `BKG_HOLD_PAYMENT_IN_PROGRESS`. E4. Ghế cũ không thuộc hold → 422 `BKG_SEAT_NOT_IN_HOLD`. |
| Validation | `releaseSeatIds` 1..max, `addSeatIds` 1..max, không giao nhau; tổng sau đổi ≤ max. |
| Permissions | PERM-BKG-002 |
| Màn hình liên quan | SCR-BKG-001 (chế độ "Đổi ghế"), SCR-BKG-002 (nút "Đổi ghế" ở giỏ) |
| API dự kiến | API-BKG-025 |
| Dependencies | MOD-07 (tính lại giá nếu đã có đơn) |
| Priority | Phase 2 |
| Acceptance Criteria | AC-BKG-051 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-BKG-024 — Thông tin người tham dự

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Nhập thông tin người tham dự (Attendee Information) |
| Mô tả | Theo chính sách sự kiện `attendee_info_mode` (`NONE` / `BUYER_ONLY` / `PER_TICKET`, cấu hình ở `event_policies` của MOD-02): với `PER_TICKET` mỗi `order_items` cần `attendee_name` (+ `attendee_email`/`attendee_phone` nếu chính sách yêu cầu) trước khi xác nhận. Thông tin người mua (`buyer_*`) vẫn bắt buộc như FEAT-BKG-007. |
| Mục đích | Hội nghị, sự kiện doanh nghiệp, sân vận động cần danh tính người vào cổng; MOD-09 in tên lên vé. |
| Actor | Customer |
| Điều kiện trước | Đơn `PENDING_PAYMENT` của chính khách, chưa xác nhận, hold `ACTIVE`. |
| Điều kiện sau | `order_items.attendee_*` cập nhật; `orders.version + 1`. |
| Input | `items[{orderItemId, attendeeName, attendeeEmail?, attendeePhone?}]`, header `If-Match`. |
| Output | Đơn sau cập nhật, `attendeeInfoComplete`. |
| Business Rules | BR-BKG-037, BR-BKG-044 |
| Main Flow | 1. SCR-BKG-002 bước "Thông tin người tham dự". 2. PUT API-BKG-026. 3. Kiểm tra version, trạng thái; lưu. |
| Alternative Flow | A1. "Dùng thông tin người mua cho vé 1". A2. `NONE` → bước bị ẩn. |
| Exception Flow | E1. Version lệch → 409 `BKG_ORDER_VERSION_CONFLICT` (client tải lại). E2. Đơn đã xác nhận → 409 `BKG_ORDER_CONFIRMED` (đổi tên sau khi có vé thuộc MOD-09). E3. Thiếu trường bắt buộc khi xác nhận → 422 `BKG_ATTENDEE_INFO_REQUIRED` (FEAT-BKG-026). |
| Validation | [validations.md §8](validations.md). Dữ liệu là PII: che với role nền tảng. |
| Permissions | PERM-BKG-021 |
| Màn hình liên quan | SCR-BKG-002 |
| API dự kiến | API-BKG-026 |
| Dependencies | MOD-02 (`event_policies.attendee_info_mode` — đề xuất bổ sung), MOD-09 (in tên lên vé) |
| Priority | Phase 2 |
| Acceptance Criteria | AC-BKG-052 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-BKG-025 — Áp dụng voucher vào đơn

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Áp dụng / gỡ voucher (Apply Voucher) |
| Mô tả | Khách nhập mã voucher ở bước giỏ hàng; BKG gọi `applyOffers` của MOD-07 (API-PRC-024) **trong transaction của BKG** để kiểm tra điều kiện, tính giảm giá từng item và giữ lượt dùng; BKG ghi `discount_amount` vào items, tính lại `total_amount` và lưu `applied_voucher_code` + `pricing_snapshot`. Cấu hình voucher thuộc MOD-02, áp dụng/ghi nhận lượt dùng thuộc MOD-07 (spec-v2-mapping §5). |
| Mục đích | Cho phép khuyến mãi theo đặc tả 4.3 mà không để client tự tính giảm giá. |
| Actor | Customer |
| Điều kiện trước | Đơn `PENDING_PAYMENT` của chính khách, chưa xác nhận, hold `ACTIVE`; chưa có voucher (khi `order.max_vouchers = 1`). |
| Điều kiện sau | Đơn có giảm giá; INV-010 giữ; `orders.version + 1`; lượt dùng được MOD-07 giữ (`voucher_redemptions`) và được xác nhận/giải phóng theo `booking.order.paid` / `cancelled` / `expired`. |
| Input | `code`, `Idempotency-Key` (áp), `code` path (gỡ), `If-Match`. |
| Output | Bảng giá mới hoặc lý do bị từ chối (`reason` do MOD-07 trả, ví dụ hết hạn, hết lượt, không áp cho hạng vé). |
| Business Rules | BR-BKG-006, BR-BKG-038, BR-BKG-039 |
| Main Flow | 1. POST API-BKG-027. 2. Khóa đơn + hold. 3. `applyOffers(tx, {orderId, holdId, userId, codes})`. 4. Cập nhật items/tổng; outbox. 5. 200. |
| Alternative Flow | A1. Gỡ voucher: DELETE API-BKG-028 → MOD-07 giải phóng lượt dùng trong cùng transaction, giá về giá niêm yết. A2. Voucher làm tổng = 0 → đơn đi nhánh đơn 0 đồng ở FEAT-BKG-026. |
| Exception Flow | E1. MOD-07 từ chối → 422 `BKG_VOUCHER_REJECTED` (`reason`). E2. Đã có voucher → 409 `BKG_VOUCHER_LIMIT_EXCEEDED`. E3. MOD-07 lỗi → 503 `BKG_PRICING_UNAVAILABLE`, đơn giữ giá cũ. E4. Đơn đã xác nhận → 409 `BKG_ORDER_CONFIRMED`. |
| Validation | `code` 4..32 ký tự `[A-Z0-9-]` (chuẩn hóa chữ hoa); rate limit 10 lần thử/10 phút/user để chống dò mã. |
| Permissions | PERM-BKG-021 |
| Màn hình liên quan | SCR-BKG-002 |
| API dự kiến | API-BKG-027, API-BKG-028 |
| Dependencies | MOD-07 (API-PRC-024 — Phase 2 dùng lát cắt "voucher cơ bản"), MOD-02 (`vouchers`) |
| Priority | Phase 2 |
| Acceptance Criteria | AC-BKG-053 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-BKG-026 — Xác nhận thông tin và chuyển sang thanh toán

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Xác nhận đơn và chuyển sang thanh toán (Checkout Confirmation & Payment Hand-off) |
| Mô tả | Bước cuối của checkout: server kiểm tra lại toàn bộ (hold `ACTIVE`, còn ≥ `order.min_remaining_seconds`, người tham dự đủ, voucher còn hợp lệ, giá không đổi so với `pricingVersion` khách đã xem), đặt `confirmed_at` và **đóng băng** đơn (không sửa ghế/voucher/người tham dự). Nếu `total_amount > 0` → trả `nextAction = PAYMENT` để client mở trang thanh toán MOD-08 (SCR-PAY-002), MOD-08 tạo payment và gọi `beginPayment`. Nếu `total_amount = 0` (vé miễn phí, voucher 100%) → BKG chuyển đơn `PAID`, hold `CONVERTED`, ghế `HELD → SOLD` ngay trong transaction, không qua thanh toán. |
| Mục đích | Tách rõ "khách đã xem và đồng ý số tiền" với "bắt đầu trừ tiền"; xử lý đơn 0 đồng theo domain-model §3.4. |
| Actor | Customer |
| Điều kiện trước | Đơn `PENDING_PAYMENT` của chính khách, hold `ACTIVE`, chưa xác nhận. |
| Điều kiện sau | `confirmed_at` set; outbox `booking.order.checkout_confirmed` (nội bộ module, MOD-08 dùng để cho phép tạo payment). Đơn 0 đồng: `booking.order.paid`, `booking.hold.converted`, `booking.seat.status_changed`. |
| Input | `orderId`, `pricingVersion`, `acceptTerms = true`, `Idempotency-Key`. |
| Output | `{ orderId, status, confirmedAt, totalAmount, nextAction: { type: "PAYMENT", paymentUrl } \| { type: "COMPLETED" } }`. |
| Business Rules | BR-BKG-012, BR-BKG-037, BR-BKG-038, BR-BKG-039, BR-BKG-040 |
| Main Flow | 1. Khách bấm "Xác nhận và thanh toán" ở SCR-BKG-002. 2. POST API-BKG-029. 3. Khóa đơn → hold. 4. Kiểm tra lại các điều kiện. 5. Đặt `confirmed_at`; outbox. 6. Trả `nextAction`. 7. Client mở SCR-PAY-002. |
| Alternative Flow | A1. Đơn 0 đồng → chuyển đổi ngay (như BR-BKG-028 nhưng không có payment). A2. Double-click → cùng `Idempotency-Key` hoặc đơn đã xác nhận → trả cùng kết quả (idempotent theo state). |
| Exception Flow | E1. Giá đổi (MOD-07/MOD-02 cập nhật bảng giá) → 409 `BKG_PRICE_CHANGED` kèm bảng giá mới, đơn được tính lại và chưa xác nhận. E2. Thiếu người tham dự → 422 `BKG_ATTENDEE_INFO_REQUIRED`. E3. Còn < 15 giây → 409 `BKG_HOLD_TOO_CLOSE_TO_EXPIRY`. E4. Hold hết hạn → 409 `BKG_HOLD_EXPIRED`. E5. Chưa chấp nhận điều khoản → 422 `BKG_VALIDATION_FAILED`. |
| Validation | `pricingVersion` int ≥ 1; `acceptTerms` phải `true`. |
| Permissions | PERM-BKG-021 |
| Màn hình liên quan | SCR-BKG-002 (bước "Xác nhận"); chuyển tiếp SCR-PAY-002 |
| API dự kiến | API-BKG-029 (→ MOD-08 gọi API-BKG-022) |
| Dependencies | MOD-08 (tạo payment, `beginPayment`), MOD-07 (kiểm tra lại voucher), MOD-09 (phát hành vé từ `booking.order.paid`) |
| Priority | Phase 2 |
| Acceptance Criteria | AC-BKG-054, AC-BKG-055 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-BKG-027 — Lịch sử mua vé và tìm kiếm đơn hàng

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Lịch sử mua vé và tìm kiếm đơn (Order History & Search) |
| Mô tả | Customer xem lịch sử đơn của mình với bộ lọc `period` (`UPCOMING`/`PAST`), trạng thái, sự kiện, khoảng thời gian và tìm theo mã đơn/tên sự kiện. Organizer/Accountant tìm đơn trong suất diễn của tổ chức theo mã đơn, email người mua (khớp chính xác), nhãn ghế. Operator tìm toàn nền tảng (PII che) theo mã đơn, email/SĐT (khớp chính xác), `paymentId`, suất diễn, nhãn ghế để hỗ trợ khách. |
| Mục đích | Khách xem lại vé đã mua; ban tổ chức và vận hành tra cứu nhanh khi khách liên hệ (đầu vào của Customer Support MOD-09 và WF29). |
| Actor | Customer, Organizer, Accountant, Operator (Admin đọc có `supportCaseId`) |
| Điều kiện trước | Đã xác thực; tài nguyên trong scope. |
| Điều kiện sau | Không đổi dữ liệu; tìm kiếm của role nền tảng ghi `audit_logs` (truy cập PII). |
| Input | Customer: `period`, `status`, `eventId`, `from`, `to`, `q`; Operator: `orderCode`, `buyerEmail`, `buyerPhone`, `paymentId`, `performanceId`, `seatLabel`, `status`; cursor. |
| Output | Danh sách đơn tóm tắt (mã đơn, sự kiện, suất, số vé, tổng tiền, trạng thái, `hasTickets`), `nextCursor`. |
| Business Rules | BR-BKG-047 |
| Main Flow | 1. Mở SCR-BKG-004 (Customer) / SCR-BKG-006 tab Đơn (Organizer) / SCR-BKG-009 (Operator). 2. Gọi API-BKG-012 / 013 / 030. 3. Kiểm tra scope, áp quy tắc che PII. |
| Alternative Flow | A1. Không có kết quả → gợi ý kiểm tra mã đơn trong email xác nhận. A2. Operator mở đơn → chi tiết API-BKG-010 + liên kết timeline MOD-20, yêu cầu hỗ trợ MOD-09. |
| Exception Flow | E1. Tìm theo email dạng mẫu (`*@`, tiền tố) → 422 `BKG_SEARCH_CRITERIA_INVALID`. E2. Ngoài scope → không có trong kết quả / 404 khi mở chi tiết. |
| Validation | `q` 2..64 ký tự; `buyerEmail` định dạng email đầy đủ; `from ≤ to`, khoảng ≤ 366 ngày; `limit` 1..100. |
| Permissions | PERM-BKG-006 (own), PERM-BKG-007 (organization), PERM-BKG-008 (platform) |
| Màn hình liên quan | SCR-BKG-004, SCR-BKG-006, SCR-BKG-009 |
| API dự kiến | API-BKG-012, API-BKG-013, API-BKG-030 |
| Dependencies | MOD-01 (scope), MOD-02 (tên sự kiện, thời gian suất), MOD-09 (`hasTickets`) |
| Priority | Phase 2 |
| Acceptance Criteria | AC-BKG-056, AC-BKG-057 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-BKG-028 — Xử lý đơn hàng bất thường

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Xử lý đơn hàng bất thường (Abnormal Order Handling) |
| Mô tả | Reconciler (FEAT-BKG-015), đồng bộ kho (FEAT-BKG-020) và consumer event ghi các đơn cần người xử lý vào `order_anomalies` với loại: `LATE_PAYMENT` (thanh toán về sau khi hold hết hạn), `PAID_WITHOUT_TICKET` (đơn `PAID` quá 10 phút chưa có vé — WF15), `PAYMENT_STUCK` (hold `PAYMENT_PENDING` quá deadline, MOD-08 không trả lời), `AMOUNT_MISMATCH` (số tiền payment ≠ `total_amount`), `DUPLICATE_PAYMENT` (nhiều payment cho một đơn — báo từ MOD-08), `INVARIANT_VIOLATION` (ghế thuộc hai item hiệu lực, ghế `SOLD` không có item). Operator xem, nhận xử lý và chọn **một trong các hành động đã định nghĩa**: chạy lại reconcile cho đơn, yêu cầu hoàn tiền (MOD-08), liên kết yêu cầu hỗ trợ (MOD-09), chuyển điều tra (MOD-20), đánh dấu đã xử lý. Không có hành động đặt tay `PAID`/`SOLD`. |
| Mục đích | Đặc tả 4.4 "Xử lý đơn hàng bất thường": mỗi đơn lệch đều có chủ xử lý, lịch sử và kết quả, thay vì chỉ cảnh báo. |
| Actor | Operator; System (ghi nhận); Accountant (đọc anomaly tài chính) |
| Điều kiện trước | Anomaly `OPEN`/`IN_REVIEW`. |
| Điều kiện sau | Anomaly đổi trạng thái (`OPEN → IN_REVIEW → RESOLVED` / `ESCALATED`), `resolution`, `resolved_by`; audit; outbox `booking.order.anomaly_resolved` (nội bộ module). |
| Input | `anomalyId`, `action`, `reason` (10..500), `supportCaseId?`, `refundItems?`, `Idempotency-Key`. |
| Output | Anomaly sau cập nhật + kết quả hành động (ví dụ `refundRequestId` do MOD-08 trả). |
| Business Rules | BR-BKG-025, BR-BKG-027, BR-BKG-048 |
| Main Flow | 1. Operator mở SCR-BKG-010 (API-BKG-017 lọc `status=OPEN`). 2. Mở anomaly → xem đơn, hold, payment, vé, timeline. 3. Chọn hành động → API-BKG-031. 4. BKG thực hiện qua port tương ứng (reconcile nội bộ / `RefundPort` MOD-08 / liên kết case MOD-09 / yêu cầu điều tra MOD-20). 5. Ghi kết quả. |
| Alternative Flow | A1. Reconcile tự sửa được (ví dụ R1 sau khi MOD-08 phục hồi) → anomaly tự `RESOLVED` (`resolved_by = system`). A2. `INVARIANT_VIOLATION` → chỉ cho `ESCALATE_TTM` (giao dịch bù trừ có duyệt ở MOD-20). |
| Exception Flow | E1. Hành động không hợp lệ với loại anomaly → 409 `BKG_ANOMALY_ACTION_NOT_ALLOWED`. E2. Thiếu lý do → 400 `BKG_REASON_REQUIRED`. E3. MOD-08 từ chối hoàn tiền (vượt INV-005) → anomaly giữ `IN_REVIEW`, lỗi trả về. |
| Validation | `action` ∈ {`RECONCILE`, `REQUEST_REFUND`, `LINK_SUPPORT_CASE`, `ESCALATE_TTM`, `MARK_RESOLVED`}; `reason` 10..500. |
| Permissions | PERM-BKG-008 (xem), PERM-BKG-020 (hành động) |
| Màn hình liên quan | SCR-BKG-010, SCR-BKG-008 |
| API dự kiến | API-BKG-017, API-BKG-031 |
| Dependencies | MOD-08 (refund, trạng thái payment), MOD-09 (vé, yêu cầu hỗ trợ), MOD-20 (điều tra/bù trừ), MOD-14 (thông báo Operator qua Notification Center) |
| Priority | Phase 2 |
| Acceptance Criteria | AC-BKG-058 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-BKG-029 — Phát hành vé mời từ ghế RESERVED

| Thuộc tính | Nội dung |
|---|---|
| Tên chức năng | Phát hành vé mời / vé nội bộ (Complimentary Issuance) |
| Mô tả | Organizer chọn ghế đang `RESERVED` của suất diễn thuộc tổ chức (hoặc số lượng `reserved_qty` của khu đứng) và người nhận (tài khoản đã xác thực, tìm theo email qua MOD-01) để tạo đơn `order_type = COMPLIMENTARY` (vé mời/tài trợ) hoặc `INTERNAL` (nội bộ), tổng 0 đồng. Trong một transaction: đơn tạo `PENDING_PAYMENT` rồi `PAID` (không có payment), items `CONFIRMED`, ghế `RESERVED → SOLD`; outbox `booking.order.paid` để MOD-09 phát hành vé cho người nhận. Số ghế vượt `invitation.approval_threshold_seats` (mặc định 20) cần phê duyệt qua engine MOD-01. |
| Mục đích | Ghế để dành không bán công khai chỉ ra khỏi kho qua luồng vé mời có kiểm soát (domain-model §3.4: `RESERVED → SOLD`). |
| Actor | Organizer |
| Điều kiện trước | Ghế `RESERVED` thuộc performance của tổ chức; performance chưa `COMPLETED/CANCELLED`; người nhận tồn tại và không bị khóa. |
| Điều kiện sau | Đơn `PAID` 0 đồng; ghế `SOLD`; vé được MOD-09 phát hành; audit (actor, người nhận, ghế, lý do). |
| Input | `performanceSeatIds[]` / `zoneItems[]`, `recipientEmail`, `orderType`, `note`, `Idempotency-Key`. |
| Output | `orderId`, `orderCode`, `status` (`PAID`; hoặc `PENDING_PAYMENT` + `approvalRequired = true` khi chờ duyệt). |
| Business Rules | BR-BKG-030, BR-BKG-031, BR-BKG-041 |
| Main Flow | 1. SCR-BKG-011 chọn ghế RESERVED + người nhận. 2. API-BKG-032. 3. Tra người nhận (MOD-01). 4. Transaction: khóa ghế `WHERE status='RESERVED'`, tạo đơn + items, chuyển `SOLD`, outbox. 5. 201. |
| Alternative Flow | A1. Vượt ngưỡng → tạo đơn `PENDING_PAYMENT` (items `RESERVED`, ghế vẫn `RESERVED`, `expires_at = now + invitation.approval_ttl_hours` mặc định 72 giờ, `approval_request_id`) và yêu cầu duyệt ở engine MOD-01 (`subject_type = INVITATION_ISSUANCE`, `subject_id = orderId`), trả 202; `identity.approval.approved` → đơn `PAID`, ghế `RESERVED → SOLD`; `rejected` → đơn `CANCELLED`; hết hạn → `EXPIRED` (ghế giữ `RESERVED`). Partial unique index của `order_items` ngăn hai yêu cầu cùng ghế. A2. `INTERNAL` cho nhân sự tổ chức → người nhận phải là thành viên tổ chức. |
| Exception Flow | E1. Ghế không `RESERVED` → 409 `BKG_SEAT_NOT_RESERVED`. E2. Người nhận không tồn tại → 422 `BKG_RECIPIENT_NOT_FOUND`. E3. Ngoài scope → 404. E4. Role không có quyền → 403. |
| Validation | 1..`invitation.max_seats_per_order` (mặc định 50) ghế; `note` ≤ 500; `orderType` ∈ {`COMPLIMENTARY`, `INTERNAL`}. |
| Permissions | PERM-BKG-019 |
| Màn hình liên quan | SCR-BKG-011 |
| API dự kiến | API-BKG-032 |
| Dependencies | MOD-01 (tra người nhận, engine phê duyệt), MOD-09 (phát hành vé), MOD-14 (thông báo người nhận) |
| Priority | Phase 2 |
| Acceptance Criteria | AC-BKG-059, AC-BKG-060 |
| Implementation Status | ⬜ Not Started (Planned) |

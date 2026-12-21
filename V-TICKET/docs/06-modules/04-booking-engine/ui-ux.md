# UI/UX Specification — MOD-04 Booking Engine

> 11 màn hình/thành phần (SCR-BKG-009..011 bổ sung theo đặc tả v2), **tất cả ⬜ Not Started (Planned)**. Route theo 6 portal ([spec-v2-mapping.md §7](../../04-requirements/spec-v2-mapping.md#7-sáu-portal-mục-viii)). Design system: [design-system.md](../../12-ui-ux/design-system.md); portal: [customer-portal.md](../../12-ui-ux/customer-portal.md), [organizer-portal.md](../../12-ui-ux/organizer-portal.md), [operations-center.md](../../12-ui-ux/operations-center.md).
> Frontend: React + TypeScript, Canvas 2D (ADR-006, render do MOD-03), TanStack Query (server state), Zustand (selection, hold, seq), Zod (validate form + payload WS).

## 1. Danh mục

| SCR | Tên | Portal | Route | Roles | API |
|---|---|---|---|---|---|
| SCR-BKG-001 | Chọn ghế (ghế có số + khu đứng) | Customer Portal | `/events/:eventSlug/performances/:performanceId/seats` | Guest (xem), Customer | API-BKG-001, 002, 003, 005, 006, 007, 023, 024, 025 |
| SCR-BKG-002 | Giỏ hàng & checkout (giỏ → người tham dự → xác nhận) | Customer Portal | `/checkout/{holdId}` | Customer | API-BKG-004, 008, 009, 011, 024, 025, 026, 027, 028, 029 |
| SCR-BKG-003 | Chi tiết đơn | Customer Portal | `/me/orders/{orderId}` | Customer | API-BKG-010, 011 |
| SCR-BKG-004 | Lịch sử mua vé | Customer Portal | `/me/orders` | Customer | API-BKG-012 |
| SCR-BKG-005 | Thanh đếm ngược + modal trạng thái hold | Customer Portal (thành phần toàn cục) | — | Customer | API-BKG-004, 005, WS |
| SCR-BKG-006 | Tồn kho & đơn suất diễn | Organizer Portal | `/organizer/events/{eventId}/performances/{performanceId}/inventory` | Organizer, Venue Manager (chỉ tồn kho), Accountant | API-BKG-013, 014 |
| SCR-BKG-007 | Khóa / bảo trì / để dành ghế | Organizer Portal | `/organizer/events/{eventId}/performances/{performanceId}/seat-blocks` | Organizer, Venue Manager | API-BKG-001, 015, 016 |
| SCR-BKG-008 | Booking Monitor (vận hành) | Operations Center | `/ops/booking` | Operator, Super Admin (break-glass), Admin (chỉ đọc) | API-BKG-014, 015, 016, 017, 018, 019 |
| SCR-BKG-009 | Tìm kiếm đơn hàng | Operations Center | `/ops/orders` | Operator, Admin (có `supportCaseId`, chỉ đọc) | API-BKG-010, 030 |
| SCR-BKG-010 | Đơn hàng bất thường | Operations Center | `/ops/orders/anomalies` | Operator, Super Admin (break-glass), Accountant/Admin (chỉ đọc) | API-BKG-017, 018, 031 |
| SCR-BKG-011 | Phát hành vé mời | Organizer Portal | `/organizer/events/{eventId}/performances/{performanceId}/invitations` | Organizer | API-BKG-001, 015, 032 |

## 2. Đặc tả

### SCR-BKG-001 — Chọn ghế

| Mục | Nội dung |
|---|---|
| Portal | Customer Portal (`/events/...`) |
| Mục đích | Chọn và giữ tối đa 6 ghế |
| Entry points | Trang sự kiện → "Chọn ghế"; sau khi được admit từ phòng chờ (MOD-05); link từ SCR-BKG-005 |
| Layout | Desktop: Canvas sơ đồ (70%) + panel phải (chú giải, ghế đã chọn, tổng tạm tính, nút "Giữ ghế"). Mobile: sơ đồ full màn hình, bottom sheet tóm tắt |
| Components | `SeatMapCanvas` (MOD-03), `SeatLegend` (Trống / Đang giữ — gồm `HELD`, `PAYMENT_PENDING` / Đã bán / Không mở bán — gồm `BLOCKED`, `MAINTENANCE`, `RESERVED`, `RECOVERY_HOLD` (BR-MAP-039) / Ghế của bạn / biểu tượng "tầm nhìn hạn chế" — màu + hoa văn, không chỉ dựa màu), `ZoneQuantityPicker` (khu đứng: tên khu, giá, còn lại, nút −/+), `SalesPhaseBanner` (tên đợt, thời gian kết thúc, ô nhập mã presale), `GroupSelectToggle` ("Giữ cùng nhau" + "Bắt buộc liền kề"), `SwapModeButton` ("Đổi ghế"), `SelectionPanel`, `HoldButton`, `ConnectionBanner`, `HoldCountdownBar` (SCR-BKG-005) |
| Data | Snapshot + delta (Zustand `seatStatusById`, `lastSeq`), `ticket_tiers` giá tham khảo, hold hiện có |
| Inputs | Click/tap ghế, phím Tab/Enter/Space, zoom/pan |
| Actions | Chọn/bỏ chọn; "Giữ ghế" (POST /holds); "Thêm vào ghế đang giữ"; "Bỏ ghế"; chọn số lượng khu đứng (API-BKG-024); "Đổi ghế" (chọn ghế cũ → ghế mới → API-BKG-025); nhập mã presale |
| Validation | ≤ max ghế; chỉ AVAILABLE; disable "Giữ ghế" khi chưa resync xong |
| Loading | Skeleton sơ đồ + "Đang tải trạng thái ghế…" |
| Empty | Hết ghế trống: "Suất diễn đã bán hết" + gợi ý suất khác |
| Error | 409 ghế mất: toast "Ghế H12 vừa được người khác giữ — các ghế khác vẫn trong lựa chọn của bạn"; 403 token: chuyển về phòng chờ; 429: nút disable đếm `Retry-After`; `BKG_ZONE_SOLD_OUT`: "Khu Fanzone chỉ còn 1 chỗ"; `BKG_PHASE_LIMIT_EXCEEDED`: "Đợt mở bán này giới hạn 4 vé mỗi tài khoản"; `BKG_PRESALE_CODE_INVALID`: lỗi tại ô nhập mã; đổi ghế thất bại: "Ghế mới vừa được giữ — ghế cũ vẫn của bạn" |
| Success | Toast "Đã giữ 3 ghế trong 05:00", hiện countdown, nút "Tiếp tục" → SCR-BKG-002 |
| Disabled | Performance `SALES_PAUSED`: banner "Tạm dừng bán", ghế không chọn được; hạng vé ngoài đợt bán hiện hành: mờ + nhãn "Mở bán từ 10:00 15/01"; hold `PAYMENT_PENDING`: không chọn ghế mới, link về thanh toán |
| Permission | Guest: bấm "Giữ ghế" → đăng nhập, quay lại giữ nguyên selection (sessionStorage) |
| Responsive | ≥ 1024 px panel phải; < 768 px bottom sheet; tap target ghế ≥ 24 px khi zoom |
| Navigation | → SCR-BKG-002; ← trang sự kiện |

### SCR-BKG-002 — Xác nhận đặt vé

| Mục | Nội dung |
|---|---|
| Portal | Customer Portal (`/checkout/...`) |
| Mục đích | Giỏ hàng và checkout 3 bước: (1) **Giỏ hàng** — xem/xóa vé, đổi ghế, chỉnh số lượng khu đứng; (2) **Thông tin** — người mua, người tham dự (theo `attendeeInfoMode`), voucher; (3) **Xác nhận** — bảng giá chi tiết (giá niêm yết, giảm giá, phí dịch vụ, tổng), đồng ý điều khoản, "Xác nhận và thanh toán" |
| Entry | Nút "Tiếp tục" ở SCR-BKG-001; link khôi phục từ SCR-BKG-005 |
| Layout | Cột trái: danh sách ghế, thông tin người mua; cột phải: tổng tiền (server), countdown, nút "Xác nhận và thanh toán" |
| Components | `CheckoutStepper`, `CartItemList` (ghế theo nhóm, vé khu đứng, nút xóa/đổi), `BuyerForm` (Zod), `AttendeeForm` (một khối/vé, "Dùng thông tin người mua"), `VoucherInput` (áp/gỡ, hiển thị lý do bị từ chối), `PriceBreakdown` (từng dòng do server trả, `feePolicyVersion` ẩn), `TermsCheckbox`, `HoldCountdownBar`, `CancelOrderDialog`, `PriceChangedDialog` |
| Data | Hold (API-BKG-004), đơn (sau API-BKG-009) |
| Actions | Bước 1→2 "Tiếp tục" (tạo đơn API-BKG-009 nếu chưa có); "Lưu người tham dự" (API-BKG-026, `If-Match`); "Áp dụng"/"Gỡ" voucher (API-BKG-027/028); "Xác nhận và thanh toán" (API-BKG-029 → `nextAction`: chuyển SCR-PAY-002 `/checkout/{orderId}/payment`, hoặc SCR-BKG-003 khi đơn 0 đồng); "Bỏ giữ" (API-BKG-008); "Hủy đơn" (API-BKG-011) |
| Validation | Họ tên 2..100, email RFC 5322, SĐT E.164 VN; người tham dự theo §8; mã voucher 4..32 — [validations.md](validations.md) |
| States | Loading: khóa nút + spinner; Error 409 hết hạn → modal SCR-BKG-005; Success → chuyển trang thanh toán; Disabled khi còn < 15 giây ("Không đủ thời gian, vui lòng giữ lại ghế"); Hold PAYMENT_PENDING → "Đang xử lý thanh toán, vui lòng không đóng trang"; `BKG_PRICE_CHANGED` → `PriceChangedDialog` hiển thị giá cũ/mới, phải xác nhận lại; `BKG_ORDER_VERSION_CONFLICT` → "Đơn vừa được cập nhật ở cửa sổ khác" + tải lại; voucher bị từ chối → thông báo theo `reason` ("Mã đã hết lượt sử dụng"); tải lại trang → khôi phục đúng bước từ API-BKG-005/010 (FEAT-BKG-010) |
| Responsive | Một cột trên mobile, tổng tiền dính đáy |

### SCR-BKG-003 — Chi tiết đơn

| Mục | Nội dung |
|---|---|
| Portal | Customer Portal (`/me/...`) |
| Mục đích | Theo dõi trạng thái đơn, hủy đơn chưa thanh toán |
| Components | `OrderStatusTimeline` (Chờ thanh toán → Đã xác nhận → Đã thanh toán → Vé đã phát hành), `OrderItems` (ghế/khu đứng, người tham dự), `PriceBreakdown`, nút "Hủy đơn" (chỉ PENDING_PAYMENT), nút "Tiếp tục thanh toán" (đơn đã xác nhận, chưa trả), link "Yêu cầu hoàn vé" → SCR-PAY-004 `/me/orders/{orderId}/refund` (MOD-08 sở hữu yêu cầu hoàn; chỉ hiện khi `refundableItemIds` không rỗng) |
| States | PAID chưa có vé: "Đang phát hành vé…" (chờ `ticket.ticket.issued`); EXPIRED + late payment: "Thanh toán đến sau khi hết thời gian giữ ghế — hoàn tiền tự động đang được xử lý"; 404: "Không tìm thấy đơn" |
| Realtime | `order.status_changed` |

### SCR-BKG-004 — Đơn của tôi

| Mục | Nội dung |
|---|---|
| Portal | Customer Portal (`/me/...`) |
| Mục đích | Lịch sử mua vé và tìm đơn của chính khách (FEAT-BKG-027) |
| Components | Tab "Sắp diễn ra" / "Đã qua", bộ lọc trạng thái, khoảng ngày, ô tìm (mã đơn hoặc tên sự kiện, debounce 300 ms), danh sách thẻ đơn (mã đơn, sự kiện, suất, số vé, tổng tiền, trạng thái, nhãn "Vé mời" với `COMPLIMENTARY`), "Xem thêm" (cursor) |
| States | Empty: "Bạn chưa có đơn nào" + CTA khám phá sự kiện; tìm không thấy: "Không tìm thấy đơn — kiểm tra mã đơn trong email xác nhận"; Error: retry |

### SCR-BKG-005 — Thanh đếm ngược + modal trạng thái hold

| Mục | Nội dung |
|---|---|
| Portal | Customer Portal (thành phần toàn cục) |
| Mục đích | Hiển thị thời gian còn lại trên mọi trang khi có hold; xử lý hết hạn, xung đột tab, mất kết nối |
| Components | `HoldCountdownBar` (mm:ss, `role="timer"`, `aria-live="polite"` chỉ đọc mốc 60 giây/30 giây), `HoldExpiredModal`, `TabConflictModal`, `ConnectionBanner` |
| Data | `expiresAt`, `paymentDeadlineAt`, `serverNow` offset; BroadcastChannel `vticket-hold` |
| States | Bình thường: xanh; ≤ 60 giây: cam + banner; 0: modal "Hết thời gian giữ ghế" (nút "Chọn lại ghế" giữ selection cũ); Mất kết nối: "Ghế của bạn vẫn được giữ tới 14:05:30"; Xung đột tab: "Lượt giữ ghế đã thay đổi ở cửa sổ khác" + "Tải lại" |

### SCR-BKG-006 — Tồn kho & đơn suất diễn

| Mục | Nội dung |
|---|---|
| Portal | Organizer Portal (`/organizer/...`) |
| Mục đích | Organizer theo dõi bán vé theo thời gian thực |
| Layout | KPI theo 8 trạng thái (Trống / Đang giữ / Đang thanh toán / Đã bán / Khóa / Bảo trì / Để dành / Giữ phục hồi), bảng theo hạng vé và theo đợt bán, bảng khu đứng (sức chứa, đang giữ, đã bán, khóa, để dành, còn lại), "Đồng bộ kho gần nhất", tab "Đơn hàng" (lọc + tìm theo mã đơn/email/nhãn ghế, xuất CSV) |
| Data | API-BKG-014 (poll 5 giây), API-BKG-013 |
| Permission | Venue Manager: chỉ tab tồn kho; Accountant: tab đơn, PII che một phần; ngoài scope: trang 404 (không lộ tồn tại) |
| States | Inventory chưa khởi tạo: "Suất diễn chưa mở bán" |

### SCR-BKG-007 — Khóa ghế

| Mục | Nội dung |
|---|---|
| Portal | Organizer Portal (`/organizer/...`) |
| Mục đích | Khóa / đánh dấu bảo trì / để dành ghế `AVAILABLE` và mở lại; khóa hoặc để dành số lượng khu đứng |
| Components | `SeatMapCanvas` chế độ chọn vùng (lasso/hàng/khu), `TargetStatusSelect` (Khóa / Bảo trì / Để dành — chỉ hiện trạng thái role được phép), `BlockReasonSelect` (chỉ lý do role được phép), `ReservedForInput` (bắt buộc khi Để dành), `ZoneQuantityInput`, `NoteInput`, `ModeToggle` (ALL_OR_NOTHING/PARTIAL), bảng ghế theo trạng thái/lý do, link "Phát hành vé mời" → SCR-BKG-011 |
| Validation | Lý do bắt buộc với Khóa; `reservedFor` 2..200 với Để dành; ≤ 5.000 ghế/lần; cảnh báo khi vùng chọn có ghế không `AVAILABLE` |
| Permission | Organizer: Khóa (PRODUCTION/QUOTA/NOT_FOR_SALE), Để dành; Venue Manager: Khóa (PRODUCTION/NOT_FOR_SALE), Bảo trì; ngoài scope: 404 |
| States | Success: "Đã khóa 24 ghế, bỏ qua 2 ghế đang được giữ"; Error 409/403 hiển thị danh sách ghế lỗi |

### SCR-BKG-008 — Booking Monitor

| Mục | Nội dung |
|---|---|
| Portal | Operations Center (`/ops/...`) |
| Mục đích | Operator giám sát hold/đơn/anomaly, chạy reconcile, force-release, khóa ghế do sự cố |
| Layout | Thanh chỉ số (hold active, tỉ lệ 409, độ trễ sweeper, outbox lag, `epoch` broadcaster, số anomaly mở), bảng anomaly R1..R8, tab "Đồng bộ kho" (I1..I4, lần chạy gần nhất, nút chạy dry-run), nhật ký reconcile run, tab "Khóa ghế sự cố" (dùng lại SCR-BKG-007 với lý do INCIDENT và trạng thái Bảo trì); link sang SCR-BKG-009, SCR-BKG-010 |
| Actions | "Chạy reconcile" (dry-run mặc định bật), "Force-release" (modal bắt nhập lý do 10..500 ký tự + incidentId), "Khóa INCIDENT" |
| Permission | Admin: chỉ đọc (nút ẩn); Super Admin: hành động yêu cầu phiên break-glass |
| States | Không anomaly: "Không có giao dịch kẹt"; reconcile đang chạy: nút disable + tiến độ |

### SCR-BKG-009 — Tìm kiếm đơn hàng

| Mục | Nội dung |
|---|---|
| Portal | Operations Center (`/ops/...`) |
| Mục đích | Operator tra cứu đơn khi hỗ trợ khách (FEAT-BKG-027) |
| Entry points | Menu Operations Center → "Đơn hàng"; link từ yêu cầu hỗ trợ (MOD-09); SCR-BKG-008 |
| Layout | Thanh tìm (mã đơn, email, SĐT, `paymentId`, suất diễn, nhãn ghế), bộ lọc trạng thái/loại đơn/khoảng ngày, bảng kết quả, panel chi tiết bên phải (đơn, items, hold, payment, vé, anomaly mở, link timeline MOD-20) |
| Components | `OrderSearchForm` (Zod, bắt buộc ≥ 1 tiêu chí), `OrderResultTable` (PII che), `OrderDetailDrawer`, `AnomalyBadge` |
| Data | API-BKG-030, API-BKG-010 |
| Validation | Email/SĐT đầy đủ (không nhận ký tự đại diện); khoảng ngày ≤ 366 ngày |
| States | Loading: skeleton bảng; Empty: "Không có đơn khớp tiêu chí"; Error 422: hiển thị tiêu chí sai; Admin không có `supportCaseId`: ô nhập bắt buộc trước khi tìm |
| Permission | Operator: PERM-BKG-008; Admin: chỉ đọc khi có `supportCaseId`; role khác không thấy menu |
| Responsive | Desktop-first (≥ 1280 px); < 1024 px panel chi tiết thành trang riêng |
| Navigation | → SCR-BKG-010 (anomaly của đơn); → timeline MOD-20 |

### SCR-BKG-010 — Đơn hàng bất thường

| Mục | Nội dung |
|---|---|
| Portal | Operations Center (`/ops/...`) |
| Mục đích | Hàng việc xử lý đơn bất thường (FEAT-BKG-028) |
| Entry points | SCR-BKG-008; thông báo in-app của Notification Center (MOD-14) khi có anomaly mới; SCR-BKG-009 |
| Layout | Bộ lọc (loại, trạng thái, suất diễn, người xử lý), bảng anomaly (loại, mã đơn, phát hiện lúc, quy tắc, trạng thái, người xử lý), panel chi tiết với dữ liệu đơn/hold/payment/vé và nút hành động |
| Components | `AnomalyQueueTable`, `AnomalyDetailPanel`, `ActionMenu` (chỉ hành động trong `allowedActions`), `ReasonDialog` (10..500 ký tự), `RefundItemPicker` (với `REQUEST_REFUND`), `SupportCaseLookup` |
| Data | API-BKG-017 (lọc `status`), API-BKG-031, API-BKG-018 (`orderId`) |
| Actions | Nhận xử lý; Chạy lại reconcile cho đơn; Yêu cầu hoàn tiền (MOD-08); Liên kết yêu cầu hỗ trợ (MOD-09); Chuyển điều tra (MOD-20); Đánh dấu đã xử lý |
| Validation | Lý do bắt buộc; `REQUEST_REFUND` cần ≥ 1 item |
| States | Empty: "Không có đơn bất thường cần xử lý"; Success: toast + anomaly chuyển trạng thái; Error `BKG_DOWNSTREAM_REJECTED`: hiển thị mã lỗi của module đích; `INVARIANT_VIOLATION`: banner đỏ, chỉ cho "Chuyển điều tra" |
| Permission | Operator: thao tác; Super Admin: thao tác khi có phiên break-glass; Accountant/Admin: chỉ đọc (nút ẩn) |
| Navigation | → SCR-BKG-009; → SCR-PAY-006 (refund đã tạo); → timeline MOD-20 |

### SCR-BKG-011 — Phát hành vé mời

| Mục | Nội dung |
|---|---|
| Portal | Organizer Portal (`/organizer/...`) |
| Mục đích | Phát hành vé mời / vé nội bộ từ ghế `RESERVED` (FEAT-BKG-029) |
| Entry points | SCR-BKG-007 → "Phát hành vé mời"; menu suất diễn |
| Layout | Trái: sơ đồ chỉ làm nổi ghế `RESERVED` (nhóm theo `reservedFor`) + số lượng khu đứng đã để dành; phải: form người nhận, loại đơn, ghi chú, tóm tắt số ghế, cảnh báo ngưỡng phê duyệt |
| Components | `SeatMapCanvas` (chế độ chọn ghế RESERVED), `RecipientLookup` (email → tên hiển thị, không lộ thông tin khác), `OrderTypeSelect` (Vé mời / Nội bộ), `NoteInput`, `ApprovalThresholdNotice`, `IssuedInvitationTable` (đơn vé mời đã phát hành/chờ duyệt) |
| Data | API-BKG-001 (`detail=ops`), API-BKG-032, danh sách đơn `orderType` ≠ `STANDARD` (API-BKG-013) |
| Validation | 1..50 ghế; người nhận bắt buộc; ghi chú ≤ 500 |
| States | Success 201: "Đã phát hành 4 vé mời cho khachmoi@example.com"; 202: "Đã gửi yêu cầu phê duyệt (25 ghế > ngưỡng 20)"; Error `BKG_SEAT_NOT_RESERVED`: đánh dấu ghế lỗi trên sơ đồ; `BKG_RECIPIENT_NOT_FOUND`: "Người nhận chưa có tài khoản V-TICKET" |
| Permission | Organizer trong tổ chức sở hữu suất diễn; Venue Manager không thấy màn hình; ngoài scope: 404 |
| Responsive | Desktop-first; mobile chỉ xem danh sách đơn vé mời |
| Navigation | ← SCR-BKG-007; → chi tiết đơn |

## 3. Accessibility & UX chung

- Ghế phải điều hướng được bằng bàn phím (danh sách ghế song song Canvas cho screen reader — do MOD-03 cung cấp); trạng thái không chỉ phân biệt bằng màu.
- Thông báo lỗi tiếng Việt, nêu hành động tiếp theo; không hiển thị mã kỹ thuật cho Customer (mã `code` chỉ log).
- Không dùng đồng hồ client làm nguồn sự thật; mọi thời gian hiển thị theo `Asia/Ho_Chi_Minh`.
- Ghế tầm nhìn hạn chế luôn có cảnh báo dạng chữ trước khi giữ (không chỉ biểu tượng).
- Tổng thanh toán hiển thị đúng số server trả; client không tự cộng phí/giảm giá.

**Bản mẫu luồng liên module.** [Thử trên trình duyệt](../../12-ui-ux/prototype.html) · [Các bước và giới hạn](../../12-ui-ux/screen-inventory.md#cách-thử-bản-mẫu). Các màn hình nghiệp vụ vẫn ở trạng thái Planned.

### Kiểm thử SCR-BKG-001 đến SCR-BKG-003

| Tình huống | Phản hồi và đường tiếp tục |
|---|---|
| Bàn phím hoặc trình đọc màn hình | Có danh sách tương đương canvas theo khu, hàng, nhãn, giá và trạng thái. Di chuyển focus riêng với chọn, thông báo số ghế đã chọn và tổng giá bằng văn bản |
| Khu đứng | Chọn số lượng trong giới hạn còn bán, hiển thị tên khu và giá từng vé. Không hiển thị số ghế giả. Tính chung giới hạn đơn với ghế đánh số |
| Cạnh tranh khi xác nhận | Làm mới tồn, đánh dấu chỗ vừa mất bằng chữ và biểu tượng, giữ tiêu chí tìm. Yêu cầu xác nhận lại phương án thay thế |
| Timeout hoặc quay lại sau trả tiền | Đọc trạng thái đơn. Nếu chưa rõ thì hiển thị đang đối soát, không tạo payment mới. PAID thiếu vé liên kết trợ giúp theo WF15 |
| Hết hạn | Khóa nút thanh toán, đưa focus đến thông báo và cho chọn lại sau khi server xác nhận hết hạn. Tránh đọc từng giây qua live region |

# Acceptance Criteria — MOD-04 Booking Engine

> 60 AC dạng Given/When/Then (AC-BKG-031..060 bổ sung theo đặc tả v2). Tổng hợp toàn hệ thống: [acceptance-criteria.md](../../04-requirements/acceptance-criteria.md).
> Một AC chỉ được coi là đạt khi mọi TC liên kết đã chạy và có bằng chứng. Hiện tại: **chưa AC nào đạt** (chưa có code).

## 1. Bảng liên kết

| AC | Feature | US | BR | UC | TC |
|---|---|---|---|---|---|
| AC-BKG-001 | FEAT-BKG-001 | US-BKG-001 | BR-BKG-010, BR-BKG-022 | UC-BKG-001 | TC-BKG-057 |
| AC-BKG-002 | FEAT-BKG-001 | US-BKG-001 | BR-BKG-003 | UC-BKG-001 | TC-BKG-003 |
| AC-BKG-003 | FEAT-BKG-002 | US-BKG-002 | BR-BKG-002, BR-BKG-003 | UC-BKG-001 | TC-BKG-001, TC-BKG-002 |
| AC-BKG-004 | FEAT-BKG-002, FEAT-BKG-011 | US-BKG-002, US-BKG-012 | BR-BKG-001, BR-BKG-008 | UC-BKG-001 | TC-BKG-005, TC-BKG-006, TC-BKG-033 |
| AC-BKG-005 | FEAT-BKG-002 | US-BKG-002 | BR-BKG-004 | UC-BKG-001 | TC-BKG-007 |
| AC-BKG-006 | FEAT-BKG-002 | US-BKG-002 | BR-BKG-005 | UC-BKG-001 | TC-BKG-008, TC-BKG-009 |
| AC-BKG-007 | FEAT-BKG-003 | US-BKG-003 | BR-BKG-026 | UC-BKG-002 | TC-BKG-012 |
| AC-BKG-008 | FEAT-BKG-003 | US-BKG-003 | BR-BKG-026 | UC-BKG-002 | TC-BKG-013 |
| AC-BKG-009 | FEAT-BKG-004 | US-BKG-004 | BR-BKG-002 | UC-BKG-005 | TC-BKG-016, TC-BKG-017 |
| AC-BKG-010 | FEAT-BKG-005 | US-BKG-005 | BR-BKG-013, BR-BKG-017 | UC-BKG-005 | TC-BKG-018, TC-BKG-052 |
| AC-BKG-011 | FEAT-BKG-005 | US-BKG-005 | BR-BKG-012, BR-BKG-017 | UC-BKG-005 | TC-BKG-019, TC-BKG-025 |
| AC-BKG-012 | FEAT-BKG-006 | US-BKG-006 | BR-BKG-018, BR-BKG-021 | UC-BKG-007 | TC-BKG-020, TC-BKG-021, TC-BKG-061 |
| AC-BKG-013 | FEAT-BKG-007 | US-BKG-007 | BR-BKG-006 | UC-BKG-003 | TC-BKG-022, TC-BKG-023 |
| AC-BKG-014 | FEAT-BKG-007 | US-BKG-007 | BR-BKG-007, BR-BKG-013 | UC-BKG-003 | TC-BKG-022 |
| AC-BKG-015 | FEAT-BKG-008 | US-BKG-008 | BR-BKG-016 | UC-BKG-004 | TC-BKG-026, TC-BKG-027 |
| AC-BKG-016 | FEAT-BKG-009 | US-BKG-009 | BR-BKG-017 | UC-BKG-009 | TC-BKG-028 |
| AC-BKG-017 | FEAT-BKG-010 | US-BKG-011 | BR-BKG-004, BR-BKG-019 | UC-BKG-008 | TC-BKG-030, TC-BKG-031 |
| AC-BKG-018 | FEAT-BKG-011 | US-BKG-012 | BR-BKG-001, BR-BKG-021 | UC-BKG-001 | TC-BKG-032 |
| AC-BKG-019 | FEAT-BKG-012 | US-BKG-013 | BR-BKG-011 | UC-BKG-003 | TC-BKG-034, TC-BKG-035 |
| AC-BKG-020 | FEAT-BKG-012 | US-BKG-013 | BR-BKG-012 | UC-BKG-003 | TC-BKG-036 |
| AC-BKG-021 | FEAT-BKG-013 | US-BKG-014 | BR-BKG-018, BR-BKG-020 | UC-BKG-007 | TC-BKG-037 |
| AC-BKG-022 | FEAT-BKG-014 | US-BKG-015 | BR-BKG-014, BR-BKG-028 | UC-BKG-006 | TC-BKG-038, TC-BKG-040 |
| AC-BKG-023 | FEAT-BKG-014 | US-BKG-016 | BR-BKG-015 | UC-BKG-006 | TC-BKG-039 |
| AC-BKG-024 | FEAT-BKG-015 | US-BKG-017 | BR-BKG-025 | UC-BKG-011 | TC-BKG-041, TC-BKG-042 |
| AC-BKG-025 | FEAT-BKG-015 | US-BKG-017 | BR-BKG-025 | UC-BKG-011 | TC-BKG-043 |
| AC-BKG-026 | FEAT-BKG-016 | US-BKG-018, US-BKG-019 | BR-BKG-022, BR-BKG-027 | UC-BKG-010 | TC-BKG-045, TC-BKG-046 |
| AC-BKG-027 | FEAT-BKG-017 | US-BKG-020 | BR-BKG-023 | UC-BKG-012 | TC-BKG-047 |
| AC-BKG-028 | FEAT-BKG-018 | US-BKG-021 | BR-BKG-021 | UC-BKG-013 | TC-BKG-048 |
| AC-BKG-029 | FEAT-BKG-015 | US-BKG-017 | BR-BKG-027 | UC-BKG-011 | TC-BKG-049 |
| AC-BKG-030 | FEAT-BKG-009 | US-BKG-010 | BR-BKG-017 | UC-BKG-009 | TC-BKG-029 |
| AC-BKG-031 | FEAT-BKG-002 | US-BKG-039 | BR-BKG-035 | UC-BKG-014 | TC-BKG-062 |
| AC-BKG-032 | FEAT-BKG-005 | US-BKG-005 | BR-BKG-017 | UC-BKG-005 | TC-BKG-095 |
| AC-BKG-033 | FEAT-BKG-006 | US-BKG-039 | BR-BKG-018, BR-BKG-030 | UC-BKG-007 | TC-BKG-099 |
| AC-BKG-034 | FEAT-BKG-007 | US-BKG-037 | BR-BKG-039 | UC-BKG-017 | TC-BKG-082 |
| AC-BKG-035 | FEAT-BKG-009 | US-BKG-039 | BR-BKG-030, BR-BKG-042 | UC-BKG-009 | TC-BKG-100, TC-BKG-101 |
| AC-BKG-036 | FEAT-BKG-010 | US-BKG-035 | BR-BKG-019 | UC-BKG-021 | TC-BKG-102 |
| AC-BKG-037 | FEAT-BKG-011 | US-BKG-038 | BR-BKG-044 | UC-BKG-017 | TC-BKG-103, TC-BKG-104 |
| AC-BKG-038 | FEAT-BKG-012 | US-BKG-038 | BR-BKG-043 | UC-BKG-017 | TC-BKG-105 |
| AC-BKG-039 | FEAT-BKG-013 | US-BKG-036 | BR-BKG-045 | UC-BKG-021 | TC-BKG-106 |
| AC-BKG-040 | FEAT-BKG-014 | US-BKG-015 | BR-BKG-014, BR-BKG-030 | UC-BKG-006 | TC-BKG-096 |
| AC-BKG-041 | FEAT-BKG-015 | US-BKG-036 | BR-BKG-045 | UC-BKG-021 | TC-BKG-107 |
| AC-BKG-042 | FEAT-BKG-016 | US-BKG-034 | BR-BKG-031 | UC-BKG-010 | TC-BKG-093, TC-BKG-094 |
| AC-BKG-043 | FEAT-BKG-017 | US-BKG-020 | BR-BKG-030 | UC-BKG-012 | TC-BKG-097 |
| AC-BKG-044 | FEAT-BKG-018 | US-BKG-021 | BR-BKG-030, BR-BKG-032 | UC-BKG-013 | TC-BKG-098 |
| AC-BKG-045 | FEAT-BKG-019 | US-BKG-022 | BR-BKG-032 | UC-BKG-014 | TC-BKG-062, TC-BKG-063 |
| AC-BKG-046 | FEAT-BKG-019 | US-BKG-022 | BR-BKG-032 | UC-BKG-014 | TC-BKG-064 |
| AC-BKG-047 | FEAT-BKG-020 | US-BKG-023 | BR-BKG-046 | UC-BKG-022 | TC-BKG-065, TC-BKG-066 |
| AC-BKG-048 | FEAT-BKG-021 | US-BKG-024 | BR-BKG-033 | UC-BKG-001 | TC-BKG-067, TC-BKG-068, TC-BKG-069, TC-BKG-071 |
| AC-BKG-049 | FEAT-BKG-021 | US-BKG-024 | BR-BKG-033 | UC-BKG-001 | TC-BKG-070 |
| AC-BKG-050 | FEAT-BKG-022 | US-BKG-025 | BR-BKG-034 | UC-BKG-015 | TC-BKG-072, TC-BKG-073, TC-BKG-074 |
| AC-BKG-051 | FEAT-BKG-023 | US-BKG-026 | BR-BKG-036 | UC-BKG-016 | TC-BKG-075, TC-BKG-076, TC-BKG-077 |
| AC-BKG-052 | FEAT-BKG-024 | US-BKG-027 | BR-BKG-037 | UC-BKG-017 | TC-BKG-078, TC-BKG-079 |
| AC-BKG-053 | FEAT-BKG-025 | US-BKG-028 | BR-BKG-038 | UC-BKG-017 | TC-BKG-080, TC-BKG-081 |
| AC-BKG-054 | FEAT-BKG-026 | US-BKG-029 | BR-BKG-040 | UC-BKG-017 | TC-BKG-083, TC-BKG-084 |
| AC-BKG-055 | FEAT-BKG-026 | US-BKG-029 | BR-BKG-040 | UC-BKG-017 | TC-BKG-085 |
| AC-BKG-056 | FEAT-BKG-027 | US-BKG-030 | BR-BKG-047 | UC-BKG-018 | TC-BKG-086 |
| AC-BKG-057 | FEAT-BKG-027 | US-BKG-031 | BR-BKG-047 | UC-BKG-018 | TC-BKG-087 |
| AC-BKG-058 | FEAT-BKG-028 | US-BKG-032 | BR-BKG-048 | UC-BKG-019 | TC-BKG-088, TC-BKG-089 |
| AC-BKG-059 | FEAT-BKG-029 | US-BKG-033 | BR-BKG-041 | UC-BKG-020 | TC-BKG-090, TC-BKG-091 |
| AC-BKG-060 | FEAT-BKG-029 | US-BKG-033 | BR-BKG-041 | UC-BKG-020 | TC-BKG-092 |

## 2. Given / When / Then

### AC-BKG-001 — Chọn ghế hợp lệ
- **Given** sơ đồ suất diễn ON_SALE đã tải với ghế ở cả 4 trạng thái
- **When** khách bấm ghế AVAILABLE, rồi ghế HELD/SOLD/BLOCKED
- **Then** chỉ ghế AVAILABLE được thêm vào lựa chọn, không có request ghi nào gửi lên server; ghế đang chọn mà bị người khác giữ được tự bỏ chọn kèm thông báo.

### AC-BKG-002 — Giới hạn số ghế khi chọn
- **Given** `order.max_tickets = 6` và khách đã chọn 6 ghế
- **When** khách chọn ghế thứ 7 (UI) hoặc gửi 7 ghế (API)
- **Then** UI chặn kèm thông báo "Mỗi đơn tối đa 6 vé"; API trả 422 `BKG_MAX_TICKETS_EXCEEDED` và không ghế nào bị giữ.

### AC-BKG-003 — Giữ ghế thành công
- **Given** 1..6 ghế AVAILABLE, khách chưa có hold ở suất diễn
- **When** gửi POST /holds với `Idempotency-Key`
- **Then** trả 201, hold `ACTIVE`, `expiresAt = createdAt + hold.ttl_seconds` (mặc định 300s), mọi ghế `HELD` với `version` tăng 1, có `booking.hold.created` trong outbox và delta WS.

### AC-BKG-004 — All-or-nothing
- **Given** yêu cầu giữ N ghế trong đó ≥ 1 ghế không AVAILABLE (hoặc bị người khác giữ đồng thời)
- **When** xử lý yêu cầu
- **Then** trả 409 `BKG_SEAT_UNAVAILABLE` liệt kê ghế lỗi; **không** ghế nào trong N ghế đổi trạng thái; không có `seat_holds` mới.

### AC-BKG-005 — Một hold mỗi suất diễn
- **Given** khách có hold ACTIVE/PAYMENT_PENDING ở suất diễn P
- **When** tạo hold mới ở P
- **Then** trả 409 `BKG_ACTIVE_HOLD_EXISTS` kèm `holdId` hiện có.

### AC-BKG-006 — Admission token
- **Given** phòng chờ MOD-05 đang bật cho P
- **When** tạo hold thiếu token, token hết hạn hoặc token của người khác
- **Then** trả 403 `BKG_ADMISSION_REQUIRED`; với token hợp lệ thì tạo hold bình thường.

### AC-BKG-007 — Giải phóng toàn bộ
- **Given** hold ACTIVE (có hoặc chưa có đơn PENDING_PAYMENT)
- **When** khách bỏ giữ toàn bộ
- **Then** hold `RELEASED`, mọi ghế `AVAILABLE`, đơn chờ (nếu có) `CANCELLED`, client khác nhận delta.

### AC-BKG-008 — Giải phóng một ghế
- **Given** hold ACTIVE 3 ghế, chưa có đơn
- **When** bỏ 1 ghế
- **Then** chỉ ghế đó `AVAILABLE`; hold còn 2 ghế; `expiresAt` không đổi.

### AC-BKG-009 — Đếm ngược theo giờ server
- **Given** hold ACTIVE và đồng hồ client lệch bất kỳ
- **When** hiển thị countdown
- **Then** thời gian còn lại lệch ≤ 1 giây so với `expiresAt − serverNow`; tại mốc 60 giây nhận `hold.expiring` và hiển thị cảnh báo.

### AC-BKG-010 — Hết hạn bởi sweeper
- **Given** hold ACTIVE quá `expiresAt`
- **When** sweeper chạy (chu kỳ 5 giây)
- **Then** trong ≤ `expiresAt + 5s` (điều kiện bình thường) hold `EXPIRED`, ghế `AVAILABLE`, đơn `EXPIRED`, có `booking.hold.expired` và `booking.order.expired`.

### AC-BKG-011 — Lazy expiry
- **Given** hold đã quá `expiresAt` nhưng sweeper chưa xử lý
- **When** khách đọc hold, tạo đơn, hoặc người khác giữ ghế đó
- **Then** đọc trả `EXPIRED`; tạo đơn trả 409 `BKG_HOLD_EXPIRED`; người khác giữ được ghế.

### AC-BKG-012 — Đồng bộ snapshot + delta
- **Given** client đã tải snapshot `asOfSeq = n`
- **When** trạng thái ghế thay đổi
- **Then** client nhận delta `seq` tăng liên tiếp; khi thiếu `seq` client lấy delta bù; khi nhận 410 client tải lại snapshot; trạng thái cuối khớp DB theo `version` từng ghế.

### AC-BKG-013 — Tạo đơn với giá server
- **Given** hold ACTIVE còn ≥ 15 giây
- **When** khách tạo đơn (kể cả khi body chứa giá giả)
- **Then** trả 201 đơn `PENDING_PAYMENT`; tiền tính từ giá server, `total = subtotal − discount + fee ≥ 0`; giá client bị bỏ qua.

### AC-BKG-014 — Đơn gắn chặt với hold
- **Given** đơn vừa tạo từ hold H
- **When** kiểm tra dữ liệu
- **Then** `order.expiresAt = H.expiresAt`, items trùng ghế của H, mọi item cùng `performanceId` với đơn.

### AC-BKG-015 — Hủy đơn
- **Given** đơn `PENDING_PAYMENT` / đơn `PAID`
- **When** khách hủy
- **Then** đơn chờ → `CANCELLED`, hold `RELEASED`, ghế `AVAILABLE`; đơn PAID → 409 `BKG_ORDER_NOT_CANCELLABLE`, dữ liệu không đổi.

### AC-BKG-016 — Tra cứu đơn của mình
- **Given** đơn của khách A
- **When** A và B lần lượt xem
- **Then** A nhận trạng thái hiệu lực hiện tại; B nhận 404.

### AC-BKG-017 — Nhiều tab
- **Given** khách có hold ở tab A
- **When** mở tab B, và sau đó bỏ một ghế ở tab A
- **Then** tab B hiển thị cùng hold và countdown; thay đổi ở tab A hiện ở tab B trong ≤ 2 giây; tab B không tạo được hold thứ hai.

### AC-BKG-018 — Không bán trùng khi tranh chấp cực đại (mục tiêu nghiên cứu)
- **Given** 1 ghế AVAILABLE và 10.000 request giữ đồng thời (kịch bản mục tiêu, chưa đạt)
- **When** mọi request hoàn tất
- **Then** đúng 1 request nhận 201; 9.999 request còn lại nhận 409, 0 response 5xx (một 503 là FAIL của C01; trần 5xx ≤ 0,1% chỉ áp cho stress L6), có barrier khởi động và log chồng lấp chứng minh request chạy đồng thời ([concurrency-testing C01](../../14-testing/concurrency-testing.md)); DB có đúng 1 hold active chứa ghế đó và 0 vi phạm unique index.

### AC-BKG-019 — Idempotency
- **Given** request tạo hold/đơn đã thành công với key K
- **When** gửi lại cùng K cùng body / cùng K khác body
- **Then** nhận nguyên response cũ (không bản ghi mới) / 422 `GEN_IDEMPOTENCY_KEY_REUSED`.

### AC-BKG-020 — Một hold một đơn
- **Given** hold ACTIVE
- **When** 20 request tạo đơn song song với key khác nhau
- **Then** đúng 1 đơn được tạo; các request khác 409 `BKG_ORDER_ALREADY_EXISTS` kèm `orderId`.

### AC-BKG-021 — Mất kết nối không mất ghế
- **Given** hold còn 180 giây
- **When** client mất kết nối 60 giây rồi kết nối lại
- **Then** hold vẫn `ACTIVE`; client resync hold và sơ đồ (delta hoặc snapshot) trước khi cho thao tác tiếp.

### AC-BKG-022 — Thanh toán sát hạn
- **Given** đơn PENDING_PAYMENT, hold còn 10 giây, `payment.grace_seconds = 120`
- **When** thanh toán bắt đầu rồi thành công sau 60 giây
- **Then** hold `PAYMENT_PENDING` không bị sweeper thu hồi; sau thành công: đơn `PAID`, hold `CONVERTED`, ghế `SOLD`, `booking.order.paid` phát ra. Nếu thất bại khi còn TTL → hold về `ACTIVE`.

### AC-BKG-023 — Thanh toán muộn
- **Given** hold đã `EXPIRED`
- **When** nhận `payment.payment.succeeded` cho đơn đó
- **Then** không ghế nào đổi trạng thái, đơn vẫn `EXPIRED`, BKG ghi outbox, sau commit giao command `RefundLatePayment(paymentId)` cho PAY (idempotent) để hoàn tiền; khách thấy thông báo hoàn tiền tự động.

### AC-BKG-024 — Reconcile mất event
- **Given** payment `SUCCEEDED` ở MOD-08 nhưng đơn còn `PENDING_PAYMENT` và hold còn trong hạn deadline tại thời điểm `succeeded_at`
- **When** reconciler chạy (2 lần)
- **Then** lần 1 đơn `PAID`, ghế `SOLD`, có audit; lần 2 không có hành động nào.

### AC-BKG-025 — Reconcile hold thanh toán kẹt
- **Given** hold `PAYMENT_PENDING` quá `payment_deadline_at`, payment `FAILED`
- **When** reconciler chạy
- **Then** hold `EXPIRED`, ghế `AVAILABLE`, đơn `EXPIRED`.

### AC-BKG-026 — Khóa ghế
- **Given** Organizer của tổ chức sở hữu suất diễn, ghế AVAILABLE
- **When** khóa với lý do PRODUCTION
- **Then** ghế `BLOCKED`, audit có lý do; ghế HELD/SOLD trả 409 `BKG_SEAT_NOT_BLOCKABLE`; suất diễn của tổ chức khác trả 404 (không lộ tồn tại); lý do không thuộc role trả 403.

### AC-BKG-027 — Hold RECOVERY
- **Given** recovery plan `APPROVED`
- **When** MOD-12 tạo hold RECOVERY với TTL theo thời hạn phản hồi
- **Then** ghế `HELD` với `hold_type = RECOVERY`, không tính vào giới hạn hold của Customer; khi offer được chấp nhận ghế `SOLD`, item cũ `REPLACED`.

### AC-BKG-028 — Khởi tạo tồn kho idempotent
- **Given** seat map version PUBLISHED có 1.200 ghế (2 ghế `sellable = false`)
- **When** gọi khởi tạo 2 lần
- **Then** có đúng 1.200 `performance_seats` (1.198 AVAILABLE, 2 BLOCKED `NOT_FOR_SALE`).

### AC-BKG-029 — Force-release có kiểm soát
- **Given** hold ACTIVE bị gắn cờ kẹt
- **When** Operator force-release có lý do / không có lý do; Admin thử force-release
- **Then** có lý do: hold `RELEASED` (`FORCE_RELEASED`) + audit; không lý do: 400 `BKG_REASON_REQUIRED`; Admin: 403.

### AC-BKG-030 — Organizer xem đơn theo scope
- **Given** suất diễn P thuộc tổ chức X
- **When** Organizer X, Accountant X, Organizer Y xem danh sách đơn của P
- **Then** Organizer X thấy đầy đủ; Accountant X thấy email/SĐT che một phần; Organizer Y nhận 404 `BKG_PERFORMANCE_NOT_FOUND` (ngoài scope không lộ tồn tại — roles-permissions §3 quy tắc 1).

### AC-BKG-031 — Giỏ hàng gồm ghế và vé khu đứng
- **Given** khách có hold `ACTIVE` 2 ghế, `expiresAt` = T, `order.max_tickets` = 6
- **When** đặt 3 vé khu Fanzone vào giỏ (API-BKG-024), rồi thử đặt thêm 2 vé
- **Then** giỏ có 2 ghế + 3 vé khu đứng, `expiresAt` vẫn = T; lần thứ hai trả 422 `BKG_MAX_TICKETS_EXCEEDED`, giỏ không đổi.

### AC-BKG-032 — Hết hạn chỉ thu hồi ghế HELD
- **Given** hold A `ACTIVE` quá hạn (ghế `HELD`), hold B `PAYMENT_PENDING` quá `expires_at` nhưng chưa quá `payment_deadline_at`, hold C loại `RECOVERY` quá `expires_at`
- **When** sweeper chạy
- **Then** A `EXPIRED`, ghế `AVAILABLE`; B và ghế `PAYMENT_PENDING` không đổi; C và ghế `RECOVERY_HOLD` không đổi (reconciler R8 cảnh báo sau 15 phút).

### AC-BKG-033 — Đồng bộ thời gian thực 8 trạng thái
- **Given** client Customer ở room `performance:{id}` và Organizer ở room `performance-ops:{id}`
- **When** ghế chuyển `AVAILABLE → RESERVED` (`reservedFor` = "Nhà tài trợ X") và khu đứng giảm 2 chỗ
- **Then** Customer nhận `seat.status_changed` với `status = RESERVED` không kèm `reservedFor`; Organizer nhận thêm `reservedFor`; cả hai nhận `zone.availability_changed` cùng chuỗi `seq`.

### AC-BKG-034 — Phí dịch vụ và tổng thanh toán
- **Given** 2 vé niêm yết 1.200.000đ, fee policy MOD-08 phiên bản 7 tính 5% giá vé
- **When** tạo đơn
- **Then** `subtotalAmount = 2.400.000`, `feeAmount = 120.000`, `totalAmount = 2.520.000`, `feePolicyVersion = 7`; đổi fee policy sau khi xác nhận không làm đổi đơn; CHECK INV-010 giữ.

### AC-BKG-035 — Tổng hợp tồn kho và kiểm tra sở hữu
- **Given** suất diễn có ghế ở cả 8 trạng thái và một khu đứng; hold H của user A
- **When** Organizer gọi API-BKG-014; user B gọi DELETE/PUT trên hold H
- **Then** tổng hợp có đủ 8 bộ đếm + bộ đếm khu đứng khớp `GROUP BY` trên DB; user B nhận 404 và hold H không đổi.

### AC-BKG-036 — Khôi phục giỏ khi tải lại trang
- **Given** giỏ 2 ghế, đơn `PENDING_PAYMENT` ở bước "Thông tin", hold còn 180 giây
- **When** tải lại trang (hoặc đóng/mở trình duyệt rồi đăng nhập lại)
- **Then** SCR-BKG-002 mở đúng bước "Thông tin", hiển thị 2 ghế, dữ liệu đã lưu, countdown theo server ±1 giây; hold `PAYMENT_PENDING` → hiển thị "Đang xử lý thanh toán".

### AC-BKG-037 — Kiểm soát sửa đơn đồng thời
- **Given** đơn version 3 mở ở hai tab; và một đơn khác đang được hủy đồng thời với `beginPayment`
- **When** tab 1 lưu người tham dự (`If-Match: 3`) rồi tab 2 lưu (`If-Match: 3`); hai lệnh hủy/`beginPayment` chạy song song
- **Then** tab 1 thành công (version 4), tab 2 nhận 409 `BKG_ORDER_VERSION_CONFLICT`; đúng một trong hủy/`beginPayment` thành công, lệnh còn lại nhận 409 theo trạng thái mới.

### AC-BKG-038 — Xử lý yêu cầu gửi lại
- **Given** đơn đã đủ điều kiện xác nhận
- **When** client gửi API-BKG-029 hai lần cùng `Idempotency-Key` và lần ba với key khác; gửi API-BKG-027 hai lần cùng key
- **Then** một lần xác nhận duy nhất (`confirmedAt` không đổi), lần ba trả trạng thái hiện tại; voucher chỉ giữ một lượt dùng ở MOD-07.

### AC-BKG-039 — Kết nối lại sau khi máy chủ khởi động lại
- **Given** client giữ `epoch = 5`, `lastSeq = 1200`; broadcaster khởi động lại với `epoch = 6`
- **When** client `seat.subscribe { epoch: 5, lastSeq: 1200 }`
- **Then** server trả `seat.snapshot_required` (`reason = EPOCH_CHANGED`); client tải snapshot, áp delta `epoch = 6`, nút "Giữ ghế" chỉ bật sau khi resync.

### AC-BKG-040 — Ghế PAYMENT_PENDING
- **Given** đơn đã xác nhận, hold `ACTIVE` 2 ghế `HELD`
- **When** MOD-08 gọi `beginPayment`; sau đó `payment.payment.failed` khi còn TTL
- **Then** sau `beginPayment`: hold và 2 ghế `PAYMENT_PENDING`, outbox `booking.hold.payment_started`; sau failed: hold `ACTIVE`, ghế `HELD`; `beginPayment` cho đơn chưa xác nhận → `BKG_ORDER_NOT_CONFIRMED`.

### AC-BKG-041 — Phục hồi khi khởi động
- **Given** instance bị dừng đột ngột khi có 1 đơn `PENDING_PAYMENT` mà payment `SUCCEEDED` và 1 bản ghi idempotency `IN_PROGRESS` quá `locked_until`
- **When** instance khởi động lại
- **Then** trước khi nhận request ghi: đơn chuyển `PAID` (R1), bản ghi idempotency được chiếm lại, `epoch` tăng; endpoint readiness chỉ báo sẵn sàng sau đó.

### AC-BKG-042 — Bảo trì và để dành theo quyền
- **Given** ghế `AVAILABLE` của suất diễn thuộc tổ chức X tại địa điểm V
- **When** Venue Manager của V đặt `MAINTENANCE`; Organizer X đặt `RESERVED` có/không có `reservedFor`; Organizer X đặt `MAINTENANCE`; khách giữ ghế `RESERVED`
- **Then** ghế `MAINTENANCE` có `block_reason = MAINTENANCE`; `RESERVED` thành công khi có `reservedFor`, thiếu → 400 `BKG_RESERVED_FOR_REQUIRED`; Organizer đặt bảo trì → 403 `BKG_BLOCK_REASON_NOT_ALLOWED`; khách giữ ghế `RESERVED` → 409 `BKG_SEAT_UNAVAILABLE`; mỗi thay đổi có `booking.seat.status_changed` + audit.

### AC-BKG-043 — Ghế RECOVERY_HOLD
- **Given** recovery plan `APPROVED`, 2 ghế `AVAILABLE`
- **When** MOD-12 gọi `createSystemHold(RECOVERY)`; khách 1 chấp nhận, khách 2 từ chối
- **Then** 2 ghế `RECOVERY_HOLD`; ghế khách 1 `RECOVERY_HOLD → SOLD` (item cũ `REPLACED`); ghế khách 2 `RECOVERY_HOLD → AVAILABLE`; mỗi bước phát `booking.seat.status_changed`.

### AC-BKG-044 — Khởi tạo tồn kho theo mô hình 8 trạng thái
- **Given** version PUBLISHED: 1.200 ghế (2 `sellable = false`, 3 che khuất tầm nhìn), 1 khu STANDING capacity 500; đợt "Công khai" được dành 100 ghế và chưa mở
- **When** khởi tạo tồn kho
- **Then** 1.098 ghế `AVAILABLE` (3 có `view_restricted = true`), 2 `BLOCKED/NOT_FOR_SALE`, 100 `BLOCKED/QUOTA` có `allocated_phase_id`; 1 dòng `performance_zone_inventories` capacity 500; không có ghế ở trạng thái/lý do Deprecated (`OBSTRUCTED`).

### AC-BKG-045 — Giữ vé khu đứng không vượt sức chứa
- **Given** khu Fanzone capacity 100, đã bán 97, đang giữ 2
- **When** 2 khách đồng thời giữ 1 vé
- **Then** đúng 1 thành công (`held_qty = 3`), khách còn lại 409 `BKG_ZONE_SOLD_OUT` với `available = 0`; không lúc nào `held + sold + blocked + reserved > capacity`.

### AC-BKG-046 — Đơn và hoàn vé khu đứng
- **Given** hold có 3 vé khu đứng
- **When** tạo đơn, thanh toán thành công, sau đó hoàn 1 vé (`refund_returns_inventory = true`)
- **Then** đơn có 3 `order_items` với `zone_inventory_id`; sau thanh toán `held_qty − 3`, `sold_qty + 3`; sau hoàn `sold_qty − 1`.

### AC-BKG-047 — Đồng bộ kho vé
- **Given** `held_qty` khu A = 7 nhưng tổng item hiệu lực = 5; 1 ghế `HELD` trỏ tới hold `EXPIRED`
- **When** chạy đồng bộ `dryRun = true`, rồi `dryRun = false`
- **Then** dry-run chỉ báo 2 sai lệch (I2, I3); lần thật: `held_qty = 5`, ghế `AVAILABLE`, mỗi sửa đổi có audit; không ghế `SOLD`/đơn `PAID` nào bị đổi.

### AC-BKG-048 — Điều kiện đợt mở bán
- **Given** đợt presale `ACTIVE` chỉ hạng VIP, `per_user_limit = 4`, có mã presale; user đã mua 3 vé trong đợt
- **When** user giữ 1 ghế Standard; giữ 2 ghế VIP; giữ 1 ghế VIP với mã sai; giữ 1 ghế VIP đúng mã
- **Then** lần lượt: 422 `BKG_SALES_PHASE_NOT_ELIGIBLE`; 422 `BKG_PHASE_LIMIT_EXCEEDED`; 403 `BKG_PRESALE_CODE_INVALID`; 201 với `salesPhaseId` của đợt.

### AC-BKG-049 — Ghế dành cho đợt mở khi đợt bắt đầu
- **Given** 100 ghế `BLOCKED/QUOTA` với `allocated_phase_id = PH-B`; khách đang giữ ghế của đợt PH-A
- **When** nhận `catalog.sales_phase.opened(PH-B)` và `catalog.sales_phase.closed(PH-A)`
- **Then** 100 ghế `AVAILABLE` (delta WS); hold của PH-A chạy tới hết TTL, hold mới cho hạng chỉ thuộc PH-A bị từ chối.

### AC-BKG-050 — Giữ nhóm ghế nguyên vẹn
- **Given** nhóm 4 ghế `keepTogether`, `requireAdjacent`, 1 ghế vừa bị giữ
- **When** giữ nhóm; sau đó (khi đủ 4 ghế trống) giữ thành công rồi bỏ 1 ghế trong nhóm; gửi nhóm 2 ghế không liền kề
- **Then** lần 1: 409, không ghế nào bị giữ; bỏ 1 ghế: 409 `BKG_GROUP_SPLIT_NOT_ALLOWED`; không liền kề: 422 `BKG_GROUP_NOT_ADJACENT`.

### AC-BKG-051 — Đổi ghế nguyên tử
- **Given** giỏ có ghế A, `swap_count = 0`, `hold.max_swaps = 10`
- **When** đổi A → B (B trống); đổi B → C (C vừa bị giữ); thực hiện đổi lần thứ 11
- **Then** lần 1: giỏ có B, A `AVAILABLE`, `expiresAt` không đổi; lần 2: 409 `BKG_SEAT_UNAVAILABLE`, giỏ vẫn có B; lần 11: 409 `BKG_SWAP_LIMIT_EXCEEDED`.

### AC-BKG-052 — Người tham dự theo chính sách
- **Given** sự kiện `attendee_info_mode = PER_TICKET`, đơn 3 vé, mới nhập tên vé 1 và 3
- **When** xác nhận checkout; nhập đủ rồi xác nhận; sửa người tham dự sau khi xác nhận
- **Then** lần 1: 422 `BKG_ATTENDEE_INFO_REQUIRED` (`missingItemIds` = vé 2); lần 2: thành công; sửa sau xác nhận: 409 `BKG_ORDER_CONFIRMED`.

### AC-BKG-053 — Áp dụng voucher
- **Given** đơn 2.400.000đ chưa xác nhận; mã `SUMMER24` giảm 10% còn lượt; mã `OLD10` đã hết lượt
- **When** áp `SUMMER24`; áp thêm `OLD10`; gỡ `SUMMER24` rồi áp `OLD10`
- **Then** `discountAmount = 240.000`, tổng tính lại, `pricingVersion + 1`; áp thêm → 409 `BKG_VOUCHER_LIMIT_EXCEEDED`; `OLD10` → 422 `BKG_VOUCHER_REJECTED` (`reason = USAGE_LIMIT_REACHED`), đơn về giá không giảm.

### AC-BKG-054 — Xác nhận và chuyển sang thanh toán
- **Given** đơn hợp lệ `pricingVersion = 3`, tổng > 0
- **When** xác nhận với `pricingVersion = 3`; một đơn khác xác nhận với `pricingVersion = 2` sau khi giá đổi
- **Then** đơn 1: `confirmedAt` set, `nextAction.type = PAYMENT` trỏ `/checkout/{orderId}/payment`, outbox `booking.order.checkout_confirmed`; đơn 2: 409 `BKG_PRICE_CHANGED` kèm giá mới, chưa xác nhận.

### AC-BKG-055 — Đơn 0 đồng
- **Given** hold 2 ghế hạng vé miễn phí (hoặc voucher 100%)
- **When** xác nhận checkout
- **Then** trong một transaction: đơn `PAID` (`payment_id` null, `paid_at` set), hold `CONVERTED`, ghế `HELD → SOLD`, outbox `booking.order.paid`; MOD-08 không nhận yêu cầu thanh toán; gọi lại trả cùng kết quả.

### AC-BKG-056 — Lịch sử mua vé
- **Given** user A có 12 đơn (8 suất đã qua, 4 sắp diễn ra), user B có đơn ở cùng sự kiện
- **When** A lọc `period = UPCOMING`, tìm `q = "Hà Nội"`
- **Then** chỉ đơn của A, suất sắp diễn ra, khớp tên sự kiện, sắp xếp theo giờ diễn tăng dần; không có đơn của B.

### AC-BKG-057 — Tìm đơn theo scope và PII
- **Given** đơn của khách `a@example.com` ở suất thuộc tổ chức X
- **When** Operator tìm `buyerEmail = a@example.com`; Operator tìm `buyerEmail = *@example.com`; Organizer X tìm theo `seatLabel`; Organizer Y tìm đơn đó
- **Then** Operator thấy đơn với email che (`a***@example.com`) và có audit; tìm theo mẫu → 422 `BKG_SEARCH_CRITERIA_INVALID`; Organizer X thấy đơn; Organizer Y không có kết quả, mở chi tiết → 404.

### AC-BKG-058 — Xử lý đơn bất thường
- **Given** anomaly `LATE_PAYMENT` `OPEN` của đơn `EXPIRED` có payment `SUCCEEDED`
- **When** Operator chọn `REQUEST_REFUND` có lý do; Operator chọn `REQUEST_REFUND` không lý do; Admin gọi API-BKG-031
- **Then** lần 1: MOD-08 nhận yêu cầu hoàn tiền, anomaly `RESOLVED` (`resolution = REQUEST_REFUND`), audit; không lý do → 400 `BKG_REASON_REQUIRED`; Admin → 403; không tồn tại action đặt `PAID`/`SOLD`.

### AC-BKG-059 — Phát hành vé mời
- **Given** 4 ghế `RESERVED` (nhà tài trợ X) và 1 ghế `AVAILABLE` của suất thuộc tổ chức; ngưỡng phê duyệt 20
- **When** Organizer phát hành 4 ghế `RESERVED` cho `khachmoi@example.com`; phát hành gồm ghế `AVAILABLE`; phát hành 25 ghế `RESERVED`
- **Then** lần 1: 201 đơn `COMPLIMENTARY` 0 đồng `PAID`, 4 ghế `SOLD`, `booking.order.paid` (MOD-09 phát vé); lần 2: 409 `BKG_SEAT_NOT_RESERVED`, không ghế nào đổi; lần 3: 202, đơn `PENDING_PAYMENT` chờ duyệt, ghế vẫn `RESERVED`.

### AC-BKG-060 — Quyền phát hành vé mời
- **Given** suất diễn P thuộc tổ chức X
- **When** Organizer Y, Venue Manager của địa điểm, Customer gọi API-BKG-032 cho P
- **Then** Organizer Y: 404 `BKG_PERFORMANCE_NOT_FOUND`; Venue Manager: 403; Customer: 403; không đơn nào được tạo.

### Kiểm tra bổ sung cho FEAT-BKG-015 và FEAT-BKG-028

Với đơn miễn phí đã xác nhận nhưng thiếu vé, khi R5 chạy lặp thì mỗi item chỉ có tối đa một vé hợp lệ. Nếu vượt ngưỡng thử lại, chỉ một bất thường mở cho đơn và loại lỗi, ghế vẫn gắn đơn. Không phát sinh payment, refund hay khôi phục voucher tự động. Xem [WF15](../../07-workflows/wf15-paid-without-ticket.md).

### H2 và BR-BKG-015 · Kiểm hạn dưới tranh chấp

- Hai session DB, session A khóa dòng không sửa, B bắt đầu trước expires_at 100 ms, A nhả sau 300 ms. B phải từ chối BKG_HOLD_EXPIRED, không ghi payment hay event bắt đầu. Lặp với đồng hồ tại đúng hạn và ngay trước hạn, chỉ lần trước hạn có thể vào PAYMENT_PENDING.
- Khi đã PAYMENT_PENDING, dùng succeeded_at do PAY xác nhận, không dùng giờ giao callback. Trong hạn và đúng chủ thì chuyển một lần. Đã EXPIRED thì WF14, kể cả khi nhận lại cùng callback. Dừng relay sau commit rồi giao lặp, một refund theo paymentId.

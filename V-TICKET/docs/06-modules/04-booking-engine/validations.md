# Validations — MOD-04 Booking Engine

> Tầng: **FE** = Frontend (Zod, chỉ hỗ trợ UX), **BE** = Backend DTO (middleware Express + Zod/class-validator), **BIZ** = Domain/business, **DB** = constraint PostgreSQL. Server không tin dữ liệu client: mọi quy tắc FE được lặp lại ở BE/BIZ.
> Lỗi trả RFC 9457, `code` mặc định `BKG_VALIDATION_FAILED` kèm `errors[{field, message}]` trừ khi ghi khác.

## 1. Tạo hold / thêm ghế (API-BKG-003, 006)

| Field | Type | Required | Min | Max | Rule | Tầng | Error Message |
|---|---|---|---|---|---|---|---|
| `Idempotency-Key` | string | Có | 1 | 64 | `^[A-Za-z0-9_-]+$` | BE | `GEN_IDEMPOTENCY_KEY_REQUIRED` — "Thiếu khóa chống trùng yêu cầu" |
| `X-Admission-Token` | string | Khi phòng chờ bật | — | 2048 | Hợp lệ, đúng user + performance, chưa hết hạn | BIZ (MOD-05 verify) | `BKG_ADMISSION_REQUIRED` — "Bạn cần vào lượt từ phòng chờ" |
| `performanceId` | uuid | Có | — | — | Tồn kho đã khởi tạo; `ON_SALE` | BE + BIZ | `BKG_SALES_NOT_OPEN` — "Suất diễn chưa mở bán hoặc đang tạm dừng" |
| `performanceSeatIds` | uuid[] | Có | 1 | `order.max_tickets` (6) | Không trùng phần tử | FE + BE | `BKG_MAX_TICKETS_EXCEEDED` — "Mỗi đơn tối đa 6 vé" |
| `performanceSeatIds[i]` | uuid | Có | — | — | Thuộc `performanceId` | BIZ | `BKG_SEAT_NOT_FOUND` — "Ghế không thuộc suất diễn này" |
| (mọi ghế) | — | — | — | — | Cùng một performance | BIZ + DB FK tổ hợp | `BKG_MIXED_PERFORMANCE` — "Chỉ chọn ghế trong cùng một suất diễn" |
| (mọi ghế) | — | — | — | — | `status='AVAILABLE'` | DB conditional UPDATE | `BKG_SEAT_UNAVAILABLE` — "Một số ghế vừa được người khác giữ" |
| (hold hiện có + mới) | — | — | — | max | Tổng ghế trong hold ≤ max | BIZ | `BKG_MAX_TICKETS_EXCEEDED` |
| (user, performance) | — | — | — | 1 | Không có hold hiệu lực khác | BIZ + DB partial unique | `BKG_ACTIVE_HOLD_EXISTS` — "Bạn đang giữ ghế cho suất diễn này" |
| (tần suất) | — | — | — | 5 / 10 giây | Rate limit | BE middleware | `BKG_RATE_LIMITED` — "Thao tác quá nhanh, thử lại sau ít giây" |

## 2. Tạo đơn (API-BKG-009)

| Field | Type | Required | Min | Max | Rule | Tầng | Error Message |
|---|---|---|---|---|---|---|---|
| `holdId` | uuid | Có | — | — | Hold của user, `ACTIVE` | BIZ | `BKG_HOLD_NOT_FOUND` / `BKG_HOLD_EXPIRED` |
| (thời gian còn lại) | — | — | 15 giây | — | `expires_at - now() ≥ order.min_remaining_seconds` | BIZ | `BKG_HOLD_TOO_CLOSE_TO_EXPIRY` — "Không đủ thời gian thanh toán, vui lòng giữ lại ghế" |
| `buyer.fullName` | string | Có | 2 | 100 | Chữ cái Unicode, khoảng trắng, `.'-`; trim | FE + BE | "Họ tên 2–100 ký tự" |
| `buyer.email` | string | Có | 5 | 254 | Định dạng email; lowercase | FE + BE | "Email không hợp lệ" |
| `buyer.phone` | string | Không | 10 | 15 | E.164, mặc định `+84` | FE + BE | "Số điện thoại không hợp lệ" |
| (trường giá bất kỳ) | — | — | — | — | Bị bỏ qua, không báo lỗi | BE | — |
| `total_amount` | bigint | — | 0 | — | `= subtotal − discount + fee` | BIZ + DB CHECK | Lỗi hệ thống 500 + alert (không bao giờ do client) |
| `hold_id` | uuid | — | — | — | Unique trong `orders` | DB | `BKG_ORDER_ALREADY_EXISTS` |

## 3. Hủy đơn / release / force-release

| Field | Type | Required | Min | Max | Rule | Tầng | Error Message |
|---|---|---|---|---|---|---|---|
| `orderId` / `holdId` | uuid | Có | — | — | Trong scope | BE + BIZ | 404 `BKG_ORDER_NOT_FOUND` / `BKG_HOLD_NOT_FOUND` |
| `reason` (cancel) | string | Không | 0 | 200 | Strip HTML | BE | "Lý do tối đa 200 ký tự" |
| `reason` (force-release, reconcile) | string | Có | 10 | 500 | | BE | `BKG_REASON_REQUIRED` — "Vui lòng nhập lý do (10–500 ký tự)" |
| `incidentId` | uuid | Không | — | — | Incident tồn tại (MOD-12) | BIZ | "Incident không tồn tại" |
| (trạng thái hold) | — | — | — | — | Không `PAYMENT_PENDING` | BIZ | `BKG_HOLD_PAYMENT_IN_PROGRESS` — "Đang xử lý thanh toán, chưa thể hủy" |
| (trạng thái đơn) | — | — | — | — | `PENDING_PAYMENT` | BIZ | `BKG_ORDER_NOT_CANCELLABLE` — "Đơn đã thanh toán, vui lòng yêu cầu hoàn tiền" |

## 4. Khóa / mở khóa ghế (API-BKG-015, 016)

| Field | Type | Required | Min | Max | Rule | Tầng | Error Message |
|---|---|---|---|---|---|---|---|
| `performanceSeatIds` | uuid[] | Có | 1 | 5.000 | Không trùng | FE + BE | "Tối đa 5.000 ghế mỗi lần" |
| `targetStatus` | enum | Không (mặc định `BLOCKED`) | — | — | `BLOCKED`, `MAINTENANCE`, `RESERVED`; thuộc quyền của role (BR-BKG-031) | BE + BIZ | `BKG_BLOCK_REASON_NOT_ALLOWED` |
| `reason` | enum | Có khi `targetStatus = BLOCKED` | — | — | `PRODUCTION`, `INCIDENT`, `QUOTA`, `NOT_FOR_SALE`; thuộc nhóm của role. `OBSTRUCTED`, `RECOVERY_RESERVED` — Deprecated (ADR-014) → thuộc tính `view_restricted` / trạng thái `RECOVERY_HOLD`; `WITHHELD_AFTER_REFUND`, `MAINTENANCE` chỉ hệ thống đặt | BE + BIZ | `BKG_BLOCK_REASON_NOT_ALLOWED` |
| `reservedFor` | string | Có khi `targetStatus = RESERVED` | 2 | 120 | Trim, strip HTML; không nhận ở trạng thái khác | BE + BIZ | `BKG_RESERVED_FOR_REQUIRED` — "Nhập đối tượng được để dành ghế" |
| `zoneItems[i].quantity` | int | Không | 1 | sức chứa còn lại của khu | Khóa/để dành theo số lượng khu đứng | BE + BIZ | `BKG_ZONE_SOLD_OUT` |
| `allocatedPhaseId` | uuid | Không | — | — | Chỉ service MOD-02; đợt thuộc performance | BIZ | 403 `BKG_FORBIDDEN_SCOPE` |
| `note` | string | Không | 0 | 500 | | BE | "Ghi chú tối đa 500 ký tự" |
| `mode` | enum | Không | — | — | `ALL_OR_NOTHING` (mặc định), `PARTIAL` | BE | |
| (ghế) | — | — | — | — | Khóa/bảo trì/để dành: `AVAILABLE`; mở: `BLOCKED`/`MAINTENANCE`/`RESERVED` theo `fromStatus` | BIZ + DB conditional UPDATE + CHECK theo trạng thái | `BKG_SEAT_NOT_BLOCKABLE` / `BKG_SEAT_NOT_BLOCKED` |

## 5. Đọc / đồng bộ

| Field | Type | Required | Min | Max | Rule | Tầng | Error Message |
|---|---|---|---|---|---|---|---|
| `afterSeq` | int | Có | 0 | 2^53−1 | Trong buffer | BE | 410 `BKG_SEQUENCE_TOO_OLD` |
| `limit` | int | Không | 1 | 100 (list) / 1000 (changes) | | BE | "limit ngoài phạm vi" |
| `cursor` | string | Không | — | 512 | Opaque base64url, có chữ ký | BE | "cursor không hợp lệ" |
| `status` (filter) | enum | Không | — | — | Thuộc enum của entity | BE | "Trạng thái không hợp lệ" |
| WS payload | object | — | — | 64 KB | Zod schema phía client; bỏ message sai schema | FE | (log, không hiển thị) |

## 6. Hold hệ thống (API-BKG-020)

| Field | Type | Required | Min | Max | Rule | Tầng | Error Message |
|---|---|---|---|---|---|---|---|
| `holdType` | enum | Có | — | — | `RECOVERY`, `ALLOCATION` | BE | |
| `ttlSeconds` | int | Có | 30 | RECOVERY: `recovery.offer_response_hours × 3600`; ALLOCATION: 120 | | BIZ | `BKG_TTL_OUT_OF_RANGE` |
| `sourceRef` | string | Có | 1 | 64 | Plan `APPROVED`/`EXECUTING` hoặc batch tồn tại | BIZ + DB CHECK | "Thiếu tham chiếu nguồn" |
| `seatIds` | uuid[] | Có | 1 | 5.000 | | BE | |

## 7. Khu đứng, nhóm ghế, đợt bán (API-BKG-003, 024)

| Field | Type | Required | Min | Max | Rule | Tầng | Error Message |
|---|---|---|---|---|---|---|---|
| `zoneItems[i].zoneInventoryId` | uuid | Có (khi có `zoneItems`) | — | — | Thuộc `performanceId`; khu `STANDING` | BE + BIZ | `BKG_ZONE_NOT_FOUND` — "Khu không thuộc suất diễn này" |
| `zoneItems[i].quantity` / `quantity` (PUT) | int | Có | 0 (PUT) / 1 (POST) | `order.max_tickets` | Tổng ghế + vé khu đứng ≤ `order.max_tickets` | FE + BE + BIZ | `BKG_MAX_TICKETS_EXCEEDED` |
| (sức chứa khu) | — | — | — | capacity | `held + sold + blocked + reserved ≤ capacity` | DB conditional UPDATE + CHECK | `BKG_ZONE_SOLD_OUT` — "Khu này đã hết chỗ" |
| `seatGroups[i].groupKey` | string | Có | 1 | 32 | `^[A-Za-z0-9_-]+$`; không trùng trong request | BE | "Mã nhóm không hợp lệ" |
| `seatGroups[i].seatIds` | uuid[] | Có | 2 | `order.max_tickets` | Mỗi ghế thuộc tối đa 1 nhóm và có trong `performanceSeatIds` | BE | `BKG_VALIDATION_FAILED` |
| `seatGroups[i].requireAdjacent` | boolean | Không | — | — | Liền kề theo dữ liệu sơ đồ bất biến (cùng hàng, cùng khu, không có lối đi xen giữa) | BIZ | `BKG_GROUP_NOT_ADJACENT` — "Các ghế đã chọn không liền nhau" |
| `presaleCode` | string | Khi đợt có mã | 4 | 32 | `^[A-Za-z0-9-]+$`; so khớp hash (MOD-02); tối đa 10 lần sai / 10 phút / user | BE + BIZ | `BKG_PRESALE_CODE_INVALID` — "Mã mở bán sớm không đúng" |
| (hạng vé, đợt) | — | — | — | — | Hạng vé thuộc đợt `ACTIVE`; tổng vé trong đợt ≤ `per_user_limit` | BIZ | `BKG_SALES_PHASE_NOT_ELIGIBLE` / `BKG_PHASE_LIMIT_EXCEEDED` |

## 8. Đổi ghế (API-BKG-025)

| Field | Type | Required | Min | Max | Rule | Tầng | Error Message |
|---|---|---|---|---|---|---|---|
| `releaseSeatIds` | uuid[] | Có | 1 | `order.max_tickets` | Đều thuộc hold; nếu thuộc nhóm `keepTogether` phải là toàn bộ nhóm | BE + BIZ | `BKG_SEAT_NOT_IN_HOLD` / `BKG_GROUP_SPLIT_NOT_ALLOWED` |
| `addSeatIds` | uuid[] | Có | 1 | `order.max_tickets` | Cùng performance; không giao với `releaseSeatIds`; tổng sau đổi ≤ max | BE + BIZ | `BKG_VALIDATION_FAILED` / `BKG_MAX_TICKETS_EXCEEDED` |
| `groupKey` | string | Khi đổi nhóm | 1 | 32 | Trùng `groupKey` nhóm đang đổi | BE | "Mã nhóm không hợp lệ" |
| (số lần đổi) | — | — | — | `hold.max_swaps` (10) | `swap_count < hold.max_swaps` | BIZ | `BKG_SWAP_LIMIT_EXCEEDED` — "Bạn đã đổi ghế quá số lần cho phép" |
| (đơn) | — | — | — | — | Chưa có `confirmed_at` | BIZ | `BKG_ORDER_CONFIRMED` |

## 9. Người tham dự (API-BKG-026)

| Field | Type | Required | Min | Max | Rule | Tầng | Error Message |
|---|---|---|---|---|---|---|---|
| `If-Match` | string | Có | — | — | `= orders.version` | BE + BIZ | 428 `BKG_PRECONDITION_REQUIRED` / 409 `BKG_ORDER_VERSION_CONFLICT` |
| `items[i].orderItemId` | uuid | Có | — | — | Thuộc đơn; không trùng | BE + BIZ | `BKG_VALIDATION_FAILED` |
| `items[i].attendeeName` | string | Theo `attendee_info_mode` | 2 | 100 | Như `buyer.fullName` | FE + BE | "Họ tên người tham dự 2–100 ký tự" |
| `items[i].attendeeEmail` | string | Không | 5 | 254 | Định dạng email; lowercase | FE + BE | "Email không hợp lệ" |
| `items[i].attendeePhone` | string | Không | 10 | 15 | E.164 | FE + BE | "Số điện thoại không hợp lệ" |
| (đủ người tham dự) | — | — | — | — | `PER_TICKET`: mọi item có tên; `BUYER_ONLY`: có thông tin người mua — kiểm tra khi checkout | BIZ | `BKG_ATTENDEE_INFO_REQUIRED` (`missingItemIds`) |
| (đơn) | — | — | — | — | `PENDING_PAYMENT`, chưa `confirmed_at` | BIZ | `BKG_ORDER_CONFIRMED` |

## 10. Voucher (API-BKG-027, 028)

| Field | Type | Required | Min | Max | Rule | Tầng | Error Message |
|---|---|---|---|---|---|---|---|
| `code` | string | Có | 4 | 32 | `^[A-Za-z0-9-]+$`; uppercase trước khi gửi MOD-07 | FE + BE | "Mã ưu đãi không hợp lệ" |
| (tần suất) | — | — | — | 10 / 10 phút / user | Rate limit chống dò mã | BE middleware | `BKG_RATE_LIMITED` |
| (số mã) | — | — | — | `order.max_vouchers` (1) | | BIZ | `BKG_VOUCHER_LIMIT_EXCEEDED` |
| (kết quả MOD-07) | — | — | — | — | Mã hợp lệ, còn lượt, đúng phạm vi | BIZ (MOD-07) | `BKG_VOUCHER_REJECTED` (`reason`) |
| (đơn) | — | — | — | — | `PENDING_PAYMENT`, chưa `confirmed_at` | BIZ | `BKG_ORDER_CONFIRMED` |

## 11. Xác nhận checkout (API-BKG-029)

| Field | Type | Required | Min | Max | Rule | Tầng | Error Message |
|---|---|---|---|---|---|---|---|
| `pricingVersion` | int | Có | 1 | — | `= orders.pricing_version` hiện tại | BE + BIZ | `BKG_PRICE_CHANGED` — "Giá vé đã thay đổi, vui lòng xác nhận lại" |
| `acceptTerms` | boolean | Có | — | — | Phải `true` | FE + BE | "Vui lòng đồng ý điều khoản mua vé" |
| (hold) | — | — | — | — | `ACTIVE`, còn ≥ `order.min_remaining_seconds` | BIZ | `BKG_HOLD_EXPIRED` / `BKG_HOLD_TOO_CLOSE_TO_EXPIRY` |
| (người tham dự) | — | — | — | — | Đủ theo `attendee_info_mode` | BIZ | `BKG_ATTENDEE_INFO_REQUIRED` |

## 12. Tìm kiếm đơn (API-BKG-012, 013, 030)

| Field | Type | Required | Min | Max | Rule | Tầng | Error Message |
|---|---|---|---|---|---|---|---|
| `q` | string | Không | 2 | 64 | Mã đơn hoặc tên sự kiện; không ký tự đại diện | BE | `BKG_SEARCH_CRITERIA_INVALID` |
| `period` | enum | Không | — | — | `UPCOMING`, `PAST` | BE | "Giá trị không hợp lệ" |
| `orderCode` | string | Không | 6 | 20 | `^[A-Z0-9-]+$` | BE | `BKG_SEARCH_CRITERIA_INVALID` |
| `buyerEmail` | string | Không | 5 | 254 | Định dạng email, khớp chính xác; không `*`/`%` | BE | `BKG_SEARCH_CRITERIA_INVALID` — "Chỉ tìm theo email đầy đủ" |
| `buyerPhone` | string | Không | 10 | 15 | E.164, khớp chính xác | BE | `BKG_SEARCH_CRITERIA_INVALID` |
| `seatLabel` | string | Không | 1 | 32 | Cần kèm `performanceId` | BE | `BKG_SEARCH_CRITERIA_INVALID` |
| (API-BKG-030) | — | — | 1 tiêu chí | — | Ít nhất một tiêu chí định danh hoặc `performanceId` | BE | `BKG_SEARCH_CRITERIA_INVALID` |
| `from` / `to` | datetime | Không | — | 366 ngày | `from ≤ to` | BE | "Khoảng thời gian không hợp lệ" |

## 13. Hành động đơn bất thường (API-BKG-031)

| Field | Type | Required | Min | Max | Rule | Tầng | Error Message |
|---|---|---|---|---|---|---|---|
| `action` | enum | Có | — | — | `RECONCILE`, `REQUEST_REFUND`, `LINK_SUPPORT_CASE`, `ESCALATE_TTM`, `MARK_RESOLVED`; hợp lệ cho `category` | BE + BIZ | `BKG_ANOMALY_ACTION_NOT_ALLOWED` |
| `reason` | string | Có | 10 | 500 | Strip HTML | BE | `BKG_REASON_REQUIRED` |
| `refundItemIds` | uuid[] | Khi `REQUEST_REFUND` | 1 | số item của đơn | Thuộc đơn | BIZ | `BKG_VALIDATION_FAILED` |
| `supportCaseId` | uuid | Khi `LINK_SUPPORT_CASE` | — | — | Case tồn tại (MOD-09) | BIZ | `BKG_VALIDATION_FAILED` |
| (anomaly) | — | — | — | — | `OPEN` / `IN_REVIEW` | BIZ | `BKG_ANOMALY_CLOSED` |

## 14. Vé mời (API-BKG-032)

| Field | Type | Required | Min | Max | Rule | Tầng | Error Message |
|---|---|---|---|---|---|---|---|
| `performanceSeatIds` + `zoneItems` | uuid[] / object[] | Có (ít nhất một) | 1 | `invitation.max_seats_per_order` (50) | Ghế `RESERVED`; khu đứng còn `reserved_qty` | BE + BIZ | `BKG_SEAT_NOT_RESERVED` / `BKG_MAX_TICKETS_EXCEEDED` |
| `recipientEmail` | string | Có | 5 | 254 | Email; tài khoản tồn tại, không bị khóa | BE + BIZ | `BKG_RECIPIENT_NOT_FOUND` |
| `orderType` | enum | Có | — | — | `COMPLIMENTARY`, `INTERNAL` | BE | "Loại đơn không hợp lệ" |
| `note` | string | Không | 0 | 500 | Strip HTML | BE | "Ghi chú tối đa 500 ký tự" |

# State Machines — MOD-04 Booking Engine

> Trạng thái chuẩn lấy từ [domain-model.md §3.4–3.6](../../08-system-design/domain-model.md). Ba aggregate có **vòng đời độc lập**, liên kết bằng transaction của BKG.
> Mọi chuyển đổi: tăng `version`, cập nhật `updated_at/updated_by`, ghi outbox trong cùng transaction.

## 1. Performance Seat (`performance_seats`) — 8 trạng thái (đặc tả v2)

Nguồn chuẩn: [domain-model.md §3.4](../../08-system-design/domain-model.md#34-performance-seat-performance_seats--mod-04), [spec-v2-mapping.md §3.1](../../04-requirements/spec-v2-mapping.md#31-ghế-theo-suất-diễn-performance_seatsstatus--8-trạng-thái). Bảng chuyển trạng thái vòng 1 (4 trạng thái, mã S1..S8, S7b, S7c) được thay toàn bộ bằng bảng dưới — Deprecated (ADR-014); ánh xạ: `HELD` khi đang thanh toán → `PAYMENT_PENDING`; `BLOCKED/RECOVERY_RESERVED` và ghế của hold `RECOVERY` → `RECOVERY_HOLD`; `BLOCKED/OBSTRUCTED` → ghế `AVAILABLE` có `view_restricted` (thuộc tính) hoặc `MAINTENANCE` nếu ghế hỏng.

| Trạng thái | Ý nghĩa | Liên kết bắt buộc (CHECK ở [data-model.md §3.1](data-model.md)) |
|---|---|---|
| `AVAILABLE` | Có thể giữ | `hold_id`, `order_item_id`, `block_reason`, `reserved_for` null |
| `HELD` | Thuộc hold `ACTIVE` loại `CUSTOMER`/`ALLOCATION` | `hold_id` |
| `PAYMENT_PENDING` | Thuộc hold `PAYMENT_PENDING` (đang thanh toán) | `hold_id` |
| `SOLD` | Thuộc đơn `PAID`, có vé hợp lệ (INV-002) | `order_item_id` |
| `BLOCKED` | Khóa nghiệp vụ: `PRODUCTION`, `INCIDENT`, `QUOTA`, `NOT_FOR_SALE`, `WITHHELD_AFTER_REFUND` | `block_reason` |
| `MAINTENANCE` | Ghế hỏng/đang bảo trì | `block_reason = MAINTENANCE` |
| `RESERVED` | Để dành, không bán công khai (vé mời, tài trợ, nội bộ) | `reserved_for` |
| `RECOVERY_HOLD` | Ghế thay thế giữ cho phương án phục hồi MOD-12 | `hold_id` của hold `RECOVERY` |

| Thuộc tính | Giá trị |
|---|---|
| Khởi tạo | `AVAILABLE`; `BLOCKED` (`NOT_FOR_SALE` với ghế `sellable = false`; `QUOTA` với ghế dành cho đợt bán chưa mở) — FEAT-BKG-018, FEAT-BKG-021 |
| Kết thúc | Không có trạng thái kết thúc; bản ghi đóng băng khi performance `COMPLETED/CANCELLED` |

```mermaid
stateDiagram-v2
    [*] --> AVAILABLE
    [*] --> BLOCKED
    AVAILABLE --> HELD: tạo hold
    HELD --> AVAILABLE: bỏ ghế hoặc hết TTL
    HELD --> PAYMENT_PENDING: bắt đầu thanh toán
    PAYMENT_PENDING --> HELD: thanh toán thất bại còn TTL
    PAYMENT_PENDING --> AVAILABLE: quá grace period
    PAYMENT_PENDING --> SOLD: thanh toán thành công
    HELD --> SOLD: đơn 0 đồng
    SOLD --> AVAILABLE: hoàn vé trả ghế
    SOLD --> BLOCKED: hoàn vé giữ ghế hoặc sự cố
    BLOCKED --> SOLD: sự cố bị bác
    BLOCKED --> MAINTENANCE: ghế sự cố xác định hỏng
    AVAILABLE --> BLOCKED: khóa
    AVAILABLE --> MAINTENANCE: báo bảo trì
    AVAILABLE --> RESERVED: để dành
    BLOCKED --> AVAILABLE: mở khóa
    MAINTENANCE --> AVAILABLE: sửa xong
    RESERVED --> AVAILABLE: trả về bán công khai
    RESERVED --> SOLD: phát hành vé mời
    AVAILABLE --> RECOVERY_HOLD: giữ ghế thay thế
    RECOVERY_HOLD --> SOLD: khách chấp nhận phương án
    RECOVERY_HOLD --> AVAILABLE: khách từ chối hoặc hết hạn
```

| # | Từ | Sang | Trigger | Actor | Guard | Side effects |
|---|---|---|---|---|---|---|
| S1 | AVAILABLE | HELD | Tạo hold / thêm ghế / đổi ghế (ghế mới) / hold `ALLOCATION` | Customer, MOD-15 | `WHERE status='AVAILABLE'`, đủ N dòng; đợt bán hợp lệ (BR-BKG-033) | `hold_id`; delta WS |
| S2 | HELD | AVAILABLE | Bỏ ghế, hết TTL, force-release, hủy đơn, hủy suất diễn, đổi ghế (ghế cũ) | Customer, System, Operator | `hold_id = :holdId AND status='HELD'` | `hold_id = null`; delta WS |
| S3 | HELD | PAYMENT_PENDING | `beginPayment` (API-BKG-022) | MOD-08 | Hold `ACTIVE → PAYMENT_PENDING` cùng transaction; đơn đã xác nhận | `booking.hold.payment_started`; delta WS |
| S4 | PAYMENT_PENDING | HELD | `payment.payment.failed`, `decision_at < expires_at` (clock_timestamp sau khóa, C4) | System ← MOD-08 | Hold `PAYMENT_PENDING → ACTIVE` | Delta WS |
| S5 | PAYMENT_PENDING | AVAILABLE | Quá `payment_deadline_at`, MOD-08 xác nhận không `SUCCEEDED`; hoặc failed khi `now ≥ expires_at` | System | Hold → `EXPIRED` | `hold_id = null`; đơn `EXPIRED` |
| S6 | PAYMENT_PENDING | SOLD | `payment.payment.succeeded` trong hạn | System ← MOD-08 | Hold `PAYMENT_PENDING`, số tiền khớp (BR-BKG-028) | `order_item_id`, `hold_id = null`; `booking.order.paid` |
| S7 | HELD | SOLD | Xác nhận đơn tổng 0 đồng (API-BKG-029) | System (BKG) | Đơn `confirmed`, `total_amount = 0` (BR-BKG-040) | Như S6, `payment_id` null |
| S8 | SOLD | AVAILABLE | `payment.refund.succeeded`, `refund_returns_inventory = true` | System ← MOD-08 | Item `REFUNDED`; vé `REVOKED` (MOD-09) | `order_item_id = null` (BR-BKG-029) |
| S9 | SOLD | BLOCKED | (a) `payment.refund.succeeded`, `refund_returns_inventory = false`; (b) quy trình sự cố MOD-12 | System ← MOD-08 / MOD-12 | (a) item `REFUNDED`; (b) incident hợp lệ, vé vẫn hợp lệ | (a) `WITHHELD_AFTER_REFUND`, `order_item_id = null`; (b) `INCIDENT`, `order_item_id` giữ nguyên |
| S10 | BLOCKED | SOLD | Incident `DISMISSED` | System ← MOD-12 | `block_reason = INCIDENT`; vé của ghế vẫn hợp lệ | Hoàn tác khóa sự cố |
| S11 | BLOCKED | MAINTENANCE | Ghế khóa do sự cố được xác định hỏng sau khi khách đã chuyển chỗ | Operator (qua MOD-12) | `block_reason = INCIDENT`, `order_item_id` đã null (item `REPLACED`/`REFUNDED`) | `block_reason = MAINTENANCE` |
| S12 | AVAILABLE | BLOCKED / MAINTENANCE / RESERVED | Khóa / báo bảo trì / để dành (API-BKG-015) | Organizer, Venue Manager, Operator theo BR-BKG-031 | `WHERE status='AVAILABLE'`; quyền theo trạng thái đích | `booking.seat.status_changed` (+ `booking.seat.blocked` nếu `BLOCKED`); audit |
| S13 | BLOCKED / MAINTENANCE / RESERVED | AVAILABLE | Mở khóa / sửa xong / trả về bán công khai (API-BKG-016); mở đợt bán (`QUOTA` của `allocated_phase_id`) | Như S12; System ← MOD-02 | `INCIDENT` chỉ mở khi incident đã `RESOLVED`; không mở `WITHHELD_AFTER_REFUND` khi chưa có quyết định của Organizer | `booking.seat.status_changed` (+ `booking.seat.unblocked`) |
| S14 | RESERVED | SOLD | Phát hành vé mời / vé nội bộ (API-BKG-032) | Organizer | Ghế cùng tổ chức; đơn `COMPLIMENTARY`/`INTERNAL` 0 đồng (BR-BKG-041) | `order_item_id`; `booking.order.paid` |
| S15 | AVAILABLE | RECOVERY_HOLD | `createSystemHold(RECOVERY)` (API-BKG-020) | MOD-12 (plan `APPROVED`) | `WHERE status='AVAILABLE'` | `hold_id` (hold `RECOVERY`); `booking.seat.status_changed` |
| S16 | RECOVERY_HOLD | SOLD | `convertRecoveryHold` khi offer `ACCEPTED` | MOD-12 | Hold `RECOVERY` `ACTIVE → CONVERTED` | Item mới `CONFIRMED` (`replaces_item_id`), item cũ `REPLACED` |
| S17 | RECOVERY_HOLD | AVAILABLE | `releaseSystemHold` khi offer `DECLINED`/`EXPIRED` hoặc plan `SUPERSEDED` | MOD-12 | Hold `RECOVERY` `ACTIVE → RELEASED` | `booking.seat.status_changed` |
| S18 | HELD | HELD | Handover hold `ALLOCATION` → `CUSTOMER` | MOD-15 | Cùng transaction, đổi `hold_id` | Không đổi trạng thái hiển thị; `version + 1` |

**Chuyển không hợp lệ (bị chặn, kể cả Admin/Super Admin — lỗi `BKG_INVALID_SEAT_TRANSITION`):** `AVAILABLE → SOLD` (bỏ qua hold/đơn), `SOLD → HELD`, `SOLD → MAINTENANCE` (phải qua S9 nhánh (b) rồi S11), `MAINTENANCE → SOLD`, `MAINTENANCE/RESERVED/BLOCKED → HELD`, `RESERVED → BLOCKED/MAINTENANCE` (phải mở về `AVAILABLE` trước), `HELD/PAYMENT_PENDING → BLOCKED` (phải release trước), `PAYMENT_PENDING → RELEASED` do khách, `RECOVERY_HOLD → HELD`, bất kỳ chuyển nào khi performance `COMPLETED`.
**Recovery:** ghế `HELD`/`PAYMENT_PENDING`/`RECOVERY_HOLD` mà hold đã kết thúc → reconciler R4 trả `AVAILABLE`; ghế `HELD` nhưng hold `PAYMENT_PENDING` (hoặc ngược lại) → R7 căn theo hold; hold `RECOVERY` quá `expires_at` > 15 phút → R8 cảnh báo; ghế `SOLD` không có vé quá 10 phút → R5 ([technical-design.md §8](technical-design.md)).

## 2. Seat Hold (`seat_holds`)

| Thuộc tính | Giá trị |
|---|---|
| Khởi tạo | `ACTIVE` |
| Kết thúc | `CONVERTED`, `RELEASED`, `EXPIRED` |
| Loại | `CUSTOMER` (mặc định), `RECOVERY` (MOD-12), `ALLOCATION` (MOD-15) |

```mermaid
stateDiagram-v2
    [*] --> ACTIVE
    ACTIVE --> PAYMENT_PENDING: beginPayment
    PAYMENT_PENDING --> CONVERTED: payment SUCCEEDED
    PAYMENT_PENDING --> ACTIVE: payment FAILED còn TTL
    PAYMENT_PENDING --> EXPIRED: quá grace period
    ACTIVE --> RELEASED: khách bỏ ghế
    ACTIVE --> EXPIRED: hết TTL
    ACTIVE --> CONVERTED: RECOVERY được chấp nhận
    CONVERTED --> [*]
    RELEASED --> [*]
    EXPIRED --> [*]
```

| # | Từ | Sang | Trigger | Actor | Guard | Side effects |
|---|---|---|---|---|---|---|
| H1 | — | ACTIVE | API-BKG-003 / API-BKG-020 | Customer / MOD-15, MOD-12 | BR-BKG-004, 005, 008, 009, 023, 033 | Ghế S1 (`CUSTOMER`/`ALLOCATION`) hoặc S15 (`RECOVERY`); bộ đếm khu đứng `held_qty +q`; `booking.hold.created` |
| H2 | ACTIVE | PAYMENT_PENDING | API-BKG-022 | MOD-08 | `hold_type = CUSTOMER`, có đơn PENDING_PAYMENT **đã xác nhận**, `decision_at < expires_at` (clock_timestamp sau khóa, C4) | Ghế S3; `payment_deadline_at = expires_at + grace`; `orders.expires_at` cập nhật; `booking.hold.payment_started` |
| H3 | PAYMENT_PENDING | CONVERTED | `payment.payment.succeeded` | System | `succeeded_at ≤ payment_deadline_at` (theo `succeeded_at` của payment), amount khớp | Ghế S6; khu đứng `held_qty → sold_qty`; đơn PAID; `booking.hold.converted` |
| H4 | PAYMENT_PENDING | ACTIVE | `payment.payment.failed` (hết attempt) / `payment.payment.cancelled` (Proposed, ADR-017) | System | `seat_holds.payment_id = event.paymentId` (Proposed, ADR-017 — event cũ/trùng của payment trước bị bỏ qua và ghi log); `decision_at < expires_at` (clock_timestamp sau khóa, C4) | Ghế S4; `payment_deadline_at = null` |
| H5 | PAYMENT_PENDING | EXPIRED | Sweeper / failed hoặc cancelled sau `expires_at` (cùng guard `payment_id` như H4) | System | Payment không SUCCEEDED | Ghế S5; khu đứng `held_qty −q`; đơn EXPIRED; `booking.hold.expired` |
| H6 | ACTIVE | RELEASED | API-BKG-007 (ghế cuối), 008, 011, 019; handover; hủy suất diễn; `identity.user.locked`; `releaseSystemHold` | Customer, Operator, System, MOD-12 | Đúng sở hữu / quyền | Ghế S2 (S17 với `RECOVERY`; trừ handover S18); đơn chờ CANCELLED; `booking.hold.released` |
| H7 | ACTIVE | EXPIRED | Sweeper / lazy | System | `expires_at ≤ now()` | Ghế S2; đơn EXPIRED |
| H8 | ACTIVE | CONVERTED | `convertRecoveryHold` (offer ACCEPTED) | MOD-12 | `hold_type = RECOVERY` | Ghế S16 gắn order item thay thế; đã bổ sung vào domain-model §3.5 (OD-BKG-9 đã xử lý) |
| H9 | ACTIVE | CONVERTED | Xác nhận đơn 0 đồng (API-BKG-029) | Customer | `hold_type = CUSTOMER`, đơn `total_amount = 0` đã xác nhận | Ghế S7; đơn PAID không có payment (BR-BKG-040) |
| H10 | ACTIVE | ACTIVE | Thêm/bỏ/đổi ghế, đổi số lượng khu đứng | Customer | Không gia hạn `expires_at`; `swap_count < hold.max_swaps` | Ghế S1/S2; `booking.hold.items_swapped` khi đổi |

**Không hợp lệ:** mọi chuyển ra khỏi `CONVERTED/RELEASED/EXPIRED`; `ACTIVE → PAYMENT_PENDING` với hold `RECOVERY/ALLOCATION`; `PAYMENT_PENDING → RELEASED` (khách không release khi tiền đang xử lý); `ACTIVE → CONVERTED` với hold `CUSTOMER` trừ H9 (đơn 0 đồng); sweeper không expire hold `RECOVERY` (MOD-12 kết thúc — H6/H8).
**Recovery:** PAYMENT_PENDING kẹt → R1/R3/R9; hold ACTIVE quá hạn mà sweeper bỏ sót → lazy check + R4.

## 3. Order (`orders`)

| Thuộc tính | Giá trị |
|---|---|
| Khởi tạo | `PENDING_PAYMENT` |
| Kết thúc | `CANCELLED`, `EXPIRED`, `REFUNDED` |

```mermaid
stateDiagram-v2
    [*] --> PENDING_PAYMENT
    PENDING_PAYMENT --> PAID: payment SUCCEEDED
    PENDING_PAYMENT --> CANCELLED: khách hủy
    PENDING_PAYMENT --> EXPIRED: hold hết hạn
    PAID --> PARTIALLY_REFUNDED: hoàn một phần
    PARTIALLY_REFUNDED --> REFUNDED: hoàn phần còn lại
    PAID --> REFUNDED: hoàn toàn bộ
    CANCELLED --> [*]
    EXPIRED --> [*]
    REFUNDED --> [*]
```

| # | Từ | Sang | Trigger | Actor | Guard | Side effects |
|---|---|---|---|---|---|---|
| O1 | — | PENDING_PAYMENT | API-BKG-009; API-BKG-032 (vé mời) | Customer; Organizer | BR-BKG-012; BR-BKG-041 | Items RESERVED; `booking.order.created` |
| O2 | PENDING_PAYMENT | PAID | `payment.payment.succeeded`; xác nhận đơn 0 đồng (API-BKG-029); phát hành vé mời (API-BKG-032, cùng transaction với O1 hoặc khi nhận `identity.approval.approved`) | System, Customer, Organizer | Như H3 / BR-BKG-040 / BR-BKG-041 | Items CONFIRMED; `paid_at` (`payment_id` null nếu 0 đồng); `booking.order.paid` |
| O3 | PENDING_PAYMENT | CANCELLED | API-BKG-011, release hold, hủy suất diễn, `identity.approval.rejected` (vé mời) | Customer, System | Hold ACTIVE (đơn thường) | Items VOID; `booking.order.cancelled`; MOD-07 giải phóng lượt voucher |
| O4 | PENDING_PAYMENT | EXPIRED | Hold H5/H7; vé mời chờ duyệt quá `expires_at` | System | — | Items VOID; `booking.order.expired` |
| O5 | PAID | PARTIALLY_REFUNDED | `payment.refund.succeeded` (một phần) | System (MOD-08) | `refunded_amount < total_amount` (INV-005 do MOD-08 bảo đảm) | Items hoàn → REFUNDED; ghế S4 |
| O6 | PARTIALLY_REFUNDED | REFUNDED | `payment.refund.succeeded` | System | `refunded_amount = total_amount` | Như O5 |
| O7 | PAID | REFUNDED | `payment.refund.succeeded` (toàn bộ) | System | `refunded_amount = total_amount` | Như O5 |

**Không hợp lệ:** `CANCELLED/EXPIRED → PAID` (thanh toán muộn → hoàn tiền, BR-BKG-015); `PAID → CANCELLED`; `REFUNDED → *`; sửa items/giá/voucher/người tham dự sau `confirmed_at` (trước đó tính lại được, mỗi lần `pricing_version + 1` — BR-BKG-040).
**Recovery:** đơn PENDING_PAYMENT có payment SUCCEEDED → R1; đơn EXPIRED/CANCELLED có payment SUCCEEDED → R2 (hoàn tiền).

## 4. Order Item (`order_items.status`) — trạng thái phụ

`RESERVED` (đơn chờ) → `CONFIRMED` (đơn PAID) → `REFUNDED` | `REPLACED` (đổi ghế qua MOD-12); `RESERVED → VOID` (đơn hủy/hết hạn). Partial unique index chỉ tính `RESERVED`, `CONFIRMED` (INV-001).

## 5. Bộ đếm khu đứng (`performance_zone_inventories`) — không phải state machine

Khu đứng không có trạng thái theo từng chỗ; mỗi đơn vị nằm ở một trong 5 "ngăn": `available` (dẫn xuất), `held_qty`, `sold_qty`, `blocked_qty`, `reserved_qty`. Chuyển ngăn tương ứng các chuyển trạng thái ghế: giữ (available → held), hết hạn/bỏ (held → available), thanh toán/đơn 0 đồng (held → sold), hoàn vé (sold → available hoặc sold → blocked theo `refund_returns_inventory`), khóa/để dành (available → blocked/reserved), vé mời (reserved → sold). Mọi chuyển trong cùng transaction với hold/đơn, ràng buộc tổng ≤ `capacity` (BR-BKG-032). Vé đang thanh toán vẫn tính trong `held_qty` (trạng thái thanh toán nằm ở hold).

## 6. Order Anomaly (`order_anomalies.status`)

| Thuộc tính | Giá trị |
|---|---|
| Khởi tạo | `OPEN` (reconciler, đồng bộ kho, consumer event) |
| Kết thúc | `RESOLVED`, `ESCALATED` |

```mermaid
stateDiagram-v2
    [*] --> OPEN
    OPEN --> IN_REVIEW: Operator nhận xử lý
    OPEN --> RESOLVED: hệ thống tự xử lý
    IN_REVIEW --> RESOLVED: hành động thành công
    IN_REVIEW --> ESCALATED: chuyển MOD-20
    OPEN --> ESCALATED: vi phạm invariant
    RESOLVED --> [*]
    ESCALATED --> [*]
```

| # | Từ | Sang | Trigger | Actor | Guard | Side effects |
|---|---|---|---|---|---|---|
| A1 | — | OPEN | Phát hiện R1..R8 / I1..I4 chưa tự sửa được | System | Chưa có anomaly mở cùng (đơn, loại) | `booking.order.anomaly_detected` |
| A2 | OPEN | IN_REVIEW | API-BKG-031 hành động đầu tiên hoặc nhận xử lý | Operator | PERM-BKG-020 | `assignee_id` |
| A3 | OPEN / IN_REVIEW | RESOLVED | Reconcile tự sửa (`AUTO_RESOLVED`) hoặc hành động `RECONCILE`/`REQUEST_REFUND`/`LINK_SUPPORT_CASE`/`MARK_RESOLVED` thành công | System, Operator | `reason` bắt buộc với Operator | `booking.order.anomaly_resolved`; audit |
| A4 | OPEN / IN_REVIEW | ESCALATED | `ESCALATE_TTM` hoặc loại `INVARIANT_VIOLATION` | Operator, System | — | `investigation_ref` (MOD-20) |

**Không hợp lệ:** mọi chuyển ra khỏi `RESOLVED/ESCALATED` (phát sinh mới → anomaly mới).

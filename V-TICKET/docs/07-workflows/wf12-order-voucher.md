# WF-GEN-012 — Tạo đơn hàng và áp dụng voucher (đặc tả WF12)

> Đoạn từ hold `ACTIVE` đến đơn `PENDING_PAYMENT` có tổng tiền chốt phía server: tính giá theo giá đã khóa, áp voucher, phí dịch vụ, vòng đời lượt dùng voucher.
> Theo [spec-v2-mapping.md §5](../04-requirements/spec-v2-mapping.md): **cấu hình** khuyến mãi/voucher thuộc MOD-02 EVT (`promotions`, `vouchers`), **áp dụng** và ghi lượt dùng thuộc MOD-07 PRC (`voucher_redemptions`, bộ đếm `pricing_usage_counters` — quyết định D18). EVT chỉ giữ cấu hình và đọc số lượt qua read model của PRC.
> Trạng thái: **⬜ Not Started (Planned)**. Mục tiêu "15 chương trình khuyến mãi mỗi sự kiện" là mục tiêu cấu hình, chưa kiểm chứng.

## 1. Tổng quan

| Mục | Nội dung |
|---|---|
| ID | `WF-GEN-012` (= WF12) |
| Module | MOD-04 BKG (đơn, chính); MOD-07 PRC (giá đã khóa, `applyOffers`, `voucher_redemptions`); MOD-02 EVT (cấu hình `promotions`/`vouchers` — FEAT-EVT-032, 033 —, `event_policies`; chỉ đọc qua `PromotionReadPort`); MOD-08 PAY (chính sách phí — `fee_policies`, snapshot phí vào đơn) |
| Actor | ROLE-02 CUSTOMER (tạo đơn, nhập voucher); ROLE-03 ORGANIZER (cấu hình chương trình và mã ở MOD-02 — tiền điều kiện, không thuộc runtime của luồng); hệ thống: consumer PRC |
| Trigger | Customer bấm "Tiếp tục" trên SCR-BKG-002 sau khi giữ ghế thành công (checkout nhiều bước [WF-BKG-011](../06-modules/04-booking-engine/workflows.md)) |
| Input | `holdId`, danh sách mã voucher (0..n), thông tin người tham dự cho từng ghế, header `Idempotency-Key` |
| Điều kiện trước | Hold `ACTIVE` của chính user, còn ≥ `order.min_remaining_seconds` (15 s, BR-BKG-012), chưa gắn đơn (`orders.hold_id` unique); `price_locks` `ACTIVE` cho mọi item; voucher (nếu dùng) thuộc chương trình đang hiệu lực của sự kiện |
| Kết quả / điều kiện sau | `orders` `PENDING_PAYMENT` với `total_amount = Σ unit_price − Σ discount + Σ fee ≥ 0` (INV-010); `order_items` có `unit_price`, `discount_amount`, `final_amount`; `orders.expires_at = seat_holds.expires_at`; `voucher_redemptions` `RESERVED`. Ghế vẫn `HELD`; hold vẫn `ACTIVE` (không gia hạn) |
| Phase | Phase 2 — dùng **lát cắt tối thiểu** của MOD-07: bảng giá tĩnh + snapshot giá, voucher cơ bản (giảm %/số tiền, giới hạn lượt). Chương trình khuyến mãi được **cấu hình** ở MOD-02 từ Phase 1 (FEAT-EVT-032) và **áp dụng** từ Phase 2 (quyết định D19). Tổ hợp ưu đãi phức tạp, giá nhóm, định giá động: Phase 4 cùng MOD-07 đầy đủ ([spec-v2-mapping.md §2](../04-requirements/spec-v2-mapping.md)) |

## 2. Các bước chính

1. **Báo giá xem trước (tùy chọn).** SCR-BKG-002 hiển thị giá từng đơn vị vé theo `price_locks` và ô nhập mã; PRC báo giá thử qua API-PRC-010 (không ghi bộ đếm).
2. **Gửi tạo đơn** API-BKG-009 với `Idempotency-Key`, `holdId`, `voucherCodes[]` (tùy chọn). Sau đó khách có thể nhập thông tin người tham dự (API-BKG-026, FEAT-BKG-024), thêm/bỏ voucher (API-BKG-027/028, FEAT-BKG-025) và xác nhận (API-BKG-029, FEAT-BKG-026) — mỗi bước một transaction với `If-Match`, giá đổi → `409 BKG_PRICE_CHANGED` ([WF-BKG-011](../06-modules/04-booking-engine/workflows.md)).
3. **Kiểm tra hold (BKG):** thuộc user, `ACTIVE`, còn ≥ 15 giây, chưa có đơn; hold quá hạn → expire inline và trả `409 BKG_HOLD_EXPIRED`.
4. **Một transaction BKG** (PRC chạy trong transaction của BKG, thứ tự khóa promotion → voucher):
   1. Đọc giá đã khóa (`price_locks`), kiểm đủ các cặp (holdItemId, unitIndex) từ 1 đến quantity, kể cả khu đứng và hạng FREE theo [API-PRC-023](../06-modules/07-dynamic-pricing/api-specification.md). Ghép từng cặp với một orderItemId, không dùng zoneInventoryId làm khóa duy nhất. giá client gửi bị bỏ qua (BR-BKG-006, BR-PRC-001).
   2. `applyOffers(tx, {orderId, holdId, userId, codes})` (API-PRC-024): đọc giới hạn từ `promotions`/`vouchers` của MOD-02 (chỉ đọc), lọc ứng viên theo phạm vi sự kiện/suất diễn/hạng vé, thời hạn, điều kiện kết hợp; `UPDATE pricing_usage_counters` **có điều kiện** không vượt giới hạn lượt/số lượng/ngân sách (BR-PRC-015, BR-PRC-025); INSERT `voucher_redemptions` `RESERVED`; phân bổ giảm giá xuống từng item ([WF-PRC-004](../06-modules/07-dynamic-pricing/workflows.md)).
   3. Tính phí dịch vụ theo chính sách phí của MOD-08 (`FeeCalculator`, BR-PAY-019), snapshot `orders.fee_amount`, `fee_policy_version`; PRC gắn ảnh chụp giá bất biến vào đơn (`attachOrderSnapshot`, API-PRC-023, FEAT-PRC-020, [WF-PRC-010](../06-modules/07-dynamic-pricing/workflows.md)).
   4. Tính `total_amount`, chặn âm (INV-010, BR-PRC-022). INSERT `orders` `PENDING_PAYMENT`, `order_items` (một item mỗi `performance_seat_id`), outbox `booking.order.created`, `idempotency_records`.
5. **Trả kết quả:** đơn kèm breakdown (giá gốc, giảm theo mã, phí, tổng), danh sách mã bị từ chối kèm lý do, đồng hồ đếm ngược tới `expires_at`.
6. **Xác nhận và chuyển sang thanh toán** (API-BKG-029): tổng > 0 → `booking.order.checkout_confirmed`, [WF-GEN-013](wf13-payment-ticket-issuance.md); tổng = 0 → đơn 0 đồng (nhánh §5).
7. **Vòng đời lượt dùng voucher (consumer PRC):** `booking.order.paid` → `RESERVED → COMMITTED`, phát `pricing.voucher.redeemed`; `booking.order.cancelled`/`booking.order.expired` → `RESERVED → RELEASED`, trả bộ đếm và ngân sách trong `pricing_usage_counters`; hoàn tiền với `restore_on_refund` → `COMMITTED → REVERSED` ([WF-PRC-004](../06-modules/07-dynamic-pricing/workflows.md)).

## 3. Sơ đồ tuần tự

```mermaid
sequenceDiagram
    autonumber
    actor C as Customer
    participant FE as Customer Portal
    participant BKG as MOD-04 BKG
    participant PRC as MOD-07 PRC
    participant EVT as MOD-02 EVT
    participant PAY as MOD-08 PAY
    participant DB as PostgreSQL
    participant OB as Outbox relay
    C->>FE: Nhập mã voucher, bấm Tiếp tục
    FE->>BKG: POST /orders, Idempotency-Key K, holdId, codes
    BKG->>DB: Kiểm tra hold ACTIVE, còn ít nhất 15 giây, chưa có đơn
    BKG->>EVT: Đọc event_policies
    BKG->>DB: BEGIN
    BKG->>PRC: applyOffers trong transaction
    PRC->>DB: Đọc price_locks, đọc promotions, vouchers của EVT (chỉ đọc)
    PRC->>DB: UPDATE pricing_usage_counters có điều kiện, INSERT voucher_redemptions RESERVED
    PRC-->>BKG: Breakdown theo item, mã bị từ chối
    BKG->>PAY: Tính phí theo fee policy
    PAY-->>BKG: fee_amount, fee_policy_version
    BKG->>DB: INSERT orders PENDING_PAYMENT, order_items, outbox booking.order.created, COMMIT
    BKG-->>FE: 201 order, total, expiresAt
    Note over FE,BKG: Thanh toán theo WF-GEN-013
    alt Đơn được thanh toán
        OB->>PRC: booking.order.paid
        PRC->>DB: Redemption COMMITTED, outbox pricing.voucher.redeemed
    else Đơn bị hủy hoặc hết hạn
        OB->>PRC: booking.order.cancelled hoặc booking.order.expired
        PRC->>DB: Redemption RELEASED, trả lượt và ngân sách
    end
```

## 4. Sơ đồ quyết định

```mermaid
flowchart TD
    A["POST /orders"] --> B{"Idempotency-Key đã xử lý?"}
    B -->|"Có"| B1["Trả đơn đã tạo"]
    B -->|"Không"| C{"Hold ACTIVE, của user, còn ít nhất 15 giây?"}
    C -->|"Hết hạn"| C1["Expire inline, 409 BKG_HOLD_EXPIRED"]
    C -->|"Đã có đơn"| C2["409 BKG_ORDER_ALREADY_EXISTS"]
    C -->|"Hợp lệ"| D{"Có mã voucher?"}
    D -->|"Không"| G["Tính phí và tổng"]
    D -->|"Có"| E{"Mã hợp lệ: đúng sự kiện, còn hạn, đủ điều kiện kết hợp?"}
    E -->|"Không"| E1["Đưa mã vào danh sách rejected, tiếp tục không giảm"]
    E -->|"Có"| F{"Còn lượt và ngân sách sau UPDATE có điều kiện?"}
    F -->|"Không, lượt cuối bị lấy"| F1["Loại mã, tìm lại tổ hợp còn lại"]
    F -->|"Có"| F2["voucher_redemptions RESERVED"]
    E1 --> G
    F1 --> G
    F2 --> G
    G --> H{"Tổng lớn hơn hoặc bằng 0?"}
    H -->|"Không"| H1["Kẹp giảm giá theo trần tổng giảm"]
    H1 --> I
    H -->|"Có"| I["INSERT orders PENDING_PAYMENT"]
    I --> J["WF-GEN-013 thanh toán"]
```

## 5. Nhánh xử lý

| Nhánh | Điều kiện | Xử lý |
|---|---|---|
| Success | Hold hợp lệ, giá khóa đủ | Đơn `PENDING_PAYMENT`, `booking.order.created` |
| Alternative — không voucher | `codes` rỗng | Bỏ bước 4.2, `discount_amount = 0` |
| Alternative — voucher không hợp lệ | Sai sự kiện, hết hạn, không đủ điều kiện, sai điều kiện kết hợp | Đơn vẫn tạo, mã nằm trong `rejected` kèm lý do; **không** hủy hold; khách có thể nhập mã khác (xem "Đổi voucher") |
| Alternative — hết lượt đồng thời | Hai đơn tranh lượt cuối | UPDATE có điều kiện: một thắng; bên thua được tìm lại tổ hợp ưu đãi còn lại (BR-PRC-023/024) |
| Alternative — đơn 0 đồng | Vé miễn phí hoặc giảm 100% hợp lệ | Quyết định D7: khi xác nhận (API-BKG-029) đơn `PENDING_PAYMENT → PAID` **không** tạo payment; hold `CONVERTED`, ghế `HELD → SOLD`, outbox `booking.order.paid` → phát vé như [WF-GEN-013](wf13-payment-ticket-issuance.md). INV-004 (≤ 1 payment `SUCCEEDED`/đơn) không bị vi phạm |
| Alternative — retry cùng key | Timeout mạng | Trả đơn đã tạo; unique `(order_id, voucher_id)` ở PRC chặn redemption thứ hai (BR-PRC-014) |
| Failure — PRC lỗi | `applyOffers`/giá không phản hồi | ROLLBACK, `503 BKG_PRICING_UNAVAILABLE`; không dùng giá client; khách thử lại khi hold còn hạn |
| Failure — đơn trùng | Hai tab tạo đơn từ cùng hold | `orders.hold_id` unique → `409 BKG_ORDER_ALREADY_EXISTS` (BR-BKG-012) |
| Cancellation | Khách hủy đơn chưa thanh toán (API-BKG-011) | Đơn `CANCELLED`, hold `RELEASED`, ghế `HELD → AVAILABLE`, redemption `RELEASED` ([WF-GEN-016](wf16-order-cancellation-refund.md) nhánh A) |
| Expiry | `orders.expires_at` trôi qua | Sweeper của [WF-GEN-011](wf11-seat-hold-release.md): đơn `EXPIRED`, redemption `RELEASED` |
| Đổi voucher sau khi tạo đơn | Đơn `PENDING_PAYMENT` chưa xác nhận | Thêm/bỏ mã bằng API-BKG-027/028 (FEAT-BKG-025): redemption cũ `RELEASED`, `applyOffers` chạy lại, `pricingVersion + 1`; đơn đã xác nhận (`confirmed_at`) không đổi giá (BR-PRC-039) |

## 6. Thay đổi dữ liệu

| Bảng (module sở hữu) | Thay đổi |
|---|---|
| `orders`, `order_items` (BKG) | INSERT `PENDING_PAYMENT`; `fee_amount`, `fee_policy_version`, `unit_price`, `discount_amount`, `final_amount`, `expires_at` |
| `price_locks` (PRC) | Đọc (giữ `ACTIVE`; `consumeLocks` khi hold `CONVERTED` ở WF-GEN-013) |
| `promotions`, `vouchers` (EVT) | Chỉ đọc giới hạn cấu hình; **không** ghi (D18) |
| `pricing_usage_counters` (PRC) | UPDATE có điều kiện lượt/số lượng/ngân sách trong transaction tạo đơn; trả lại khi redemption `RELEASED`/`REVERSED` |
| `price_locks` (PRC) | Gắn `order_id`, `order_item_id`, `snapshot` (`attachOrderSnapshot`) |
| `voucher_redemptions` (PRC) | INSERT `RESERVED`; sau đó `COMMITTED` / `RELEASED` / `REVERSED` |
| `idempotency_records`, `outbox_messages`, `domain_events` | Append |
| `seat_holds`, `performance_seats` | Không đổi (hold `ACTIVE`, ghế `HELD`) — trừ nhánh đơn 0 đồng (hold `CONVERTED`, ghế `SOLD`, đơn `PAID`) |

## 7. Domain events

| Event | Publisher | Consumer |
|---|---|---|
| `booking.order.created` | BKG | PAY (chuẩn bị thanh toán), MOD-11 (phân tích phễu) |
| `booking.order.checkout_confirmed` (nội bộ MOD-04) | BKG | PAY (mở trang thanh toán) |
| `booking.order.paid` | BKG | PRC (`COMMITTED`) |
| `booking.order.cancelled`, `booking.order.expired` | BKG | PRC (`RELEASED`) |
| `pricing.voucher.redeemed` | PRC | MOD-02 (thống kê hiệu quả khuyến mãi FEAT-EVT-035, đọc số lượt qua read model PRC), MOD-11 |
| `payment.refund.succeeded` | PAY | PRC (`REVERSED` khi `restore_on_refund`) |

## 8. Điểm idempotency

- POST `/orders`: `Idempotency-Key` bắt buộc (BR-BKG-011); `orders.hold_id` unique là lưới thứ hai.
- `applyOffers`: idempotent theo `orderId`, unique `(order_id, voucher_id)`.
- Consumer PRC: chuyển trạng thái có điều kiện (`WHERE status='RESERVED'`) + inbox `processed_events` — event trùng/sai thứ tự bị bỏ qua.

## 9. Xử lý lỗi và bù trừ

| Lỗi | Xử lý |
|---|---|
| Crash sau COMMIT, trước khi trả response | Client retry cùng key → nhận đơn đã tạo |
| Consumer PRC không nhận `booking.order.expired` | Redemption `RESERVED` giữ lượt quá lâu; consumer chuyển trạng thái có điều kiện theo vòng đời đơn (BR-PRC-016) và outbox relay phát lại event tồn ([WF-OPS-004](../06-modules/14-infrastructure-devops/workflows.md)) |
| Ngân sách khuyến mãi bị vượt do lỗi | Không thể xảy ra trong thiết kế (UPDATE có điều kiện trong cùng transaction); nếu đối soát phát hiện → giao dịch bù trừ MOD-20, không sửa tay |

## 10. Invariant và business rule

- **INV-010** tổng tiền tính phía server, ≥ 0; **INV-014** một đơn một suất diễn; **INV-001** không đổi trong luồng này (ghế vẫn thuộc hold).
- BR-BKG-006, 011, 012, 013, 016, 026; BR-PRC-001, 005, 014, 015, 016, 021, 022, 023, 025, 028, 029, 039, 040, 041; BR-PAY-019.
- Bộ đếm lượt dùng thuộc PRC (`pricing_usage_counters`), EVT chỉ cấu hình — quyết định D18 (thay ghi chú mâu thuẫn bản trước). Đơn 0 đồng không qua thanh toán — quyết định D7.
- D18 phân quyền ghi bộ đếm cho PRC trong `pricing_usage_counters`. EVT giữ cấu hình khuyến mãi và voucher. Đối chiếu [ánh xạ v2](../04-requirements/spec-v2-mapping.md).

## 11. Liên kết

| Loại | ID |
|---|---|
| Workflow nội bộ | WF-BKG-001, WF-BKG-007, WF-BKG-011, WF-PRC-003, WF-PRC-004, WF-PRC-006, WF-PRC-010 |
| Feature | FEAT-BKG-007 (tạo đơn), FEAT-BKG-012 (chống tạo đơn trùng), FEAT-BKG-008 (hủy đơn), FEAT-BKG-024 (người tham dự), FEAT-BKG-025 (voucher), FEAT-BKG-026 (xác nhận); FEAT-PRC-006 (khóa giá), FEAT-PRC-008 (phần áp dụng voucher; phần cấu hình Deprecated → MOD-02), FEAT-PRC-013, FEAT-PRC-014, FEAT-PRC-020, FEAT-PRC-021; FEAT-PAY-008 (phí nền tảng); cấu hình khuyến mãi MOD-02: FEAT-EVT-032, FEAT-EVT-033, FEAT-EVT-035 |
| API | API-BKG-009, 010, 011, 026, 027, 028, 029; API-PRC-010, 023, 024, 025, 036; API-PAY-019; cấu hình: API-EVT-079, API-EVT-085 |
| Màn hình | SCR-BKG-002 (xác nhận đặt vé), SCR-PRC-007 (panel "Giá và ưu đãi" trong checkout), SCR-BKG-005; cấu hình khuyến mãi SCR-EVT-024, SCR-EVT-025 |
| Permission | PERM-BKG-004 `booking.create`, PERM-BKG-005 `booking.cancel.own`, PERM-BKG-021 (hoàn tất checkout của mình) |
| Luồng kề | [WF-GEN-011](wf11-seat-hold-release.md) → **WF-GEN-012** → [WF-GEN-013](wf13-payment-ticket-issuance.md); cấu hình mở bán [WF-GEN-005](wf05-sales-configuration.md) |

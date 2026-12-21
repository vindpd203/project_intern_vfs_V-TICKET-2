# Dependencies — MOD-07 Dynamic Pricing Engine (PRC)

> Đồ thị toàn hệ thống: [module-dependencies.md](../module-dependencies.md).

```mermaid
flowchart LR
    EVT["MOD-02 EVT"] -->|"performances, tiers, sales_phases, promotions/vouchers chỉ đọc (sync), catalog events (async)"| PRC["MOD-07 PRC"]
    MAP["MOD-03 MAP"] -->|"zone, hàng, ghế của seat_map_version (sync), venue.seat_map_version.published (async)"| PRC
    ACC["MOD-01 ACC"] -->|"hạng hội viên, engine phê duyệt, identity.approval.* (sync + async)"| PRC
    BKG["MOD-04 BKG"] -->|"lockPrices, applyOffers, attachOrderSnapshot trong tx (sync)"| PRC
    BKG -->|"order.paid, cancelled, expired (async)"| PRC
    BKG -->|"snapshot tổng hợp do điều phối cung cấp, không gọi ngược"| PRC
    WRM["MOD-05 WRM"] -->|"backlog hàng đợi (sync, tổng hợp)"| PRC
    PAY["MOD-08 PAY"] -->|"FeeCalculator (sync), refund.succeeded (async)"| PRC
    AIM["MOD-11 AIM"] -->|"dự báo doanh thu (sync, tùy chọn)"| PRC
    PRC -->|"pricing.price.changed, voucher.redeemed, policy.approved (async)"| OUT["WebSocket, TTM, AIM"]
    PRC -->|"breakdown item-level, ảnh chụp giá (trong tx)"| BKG
    PRC -->|"thông báo chính sách, giá"| NTF["Notification Center (MOD-14)"]
    TWN["MOD-19 TWN"] -.->|"dùng pipeline giá thuần để mô phỏng"| PRC
    OPS["MOD-14 OPS"] -->|"scheduler job chính sách, advisory lock"| PRC
```

## 1. Upstream

| Module | Dữ liệu | Kiểu | Failure propagation | Fallback |
|---|---|---|---|---|
| MOD-02 EVT | Performance, tiers, `order.max_tickets`, trạng thái bán, `sales_phases`, `promotions`/`vouchers` (giới hạn, điều kiện — đọc qua port, ADR-014) | Sync + Async | Không đọc được → không tạo bảng giá; không đọc được khuyến mãi → báo giá không có ưu đãi khuyến mãi, mã voucher trả lỗi rõ ràng | Có (bỏ ưu đãi) |
| MOD-03 MAP | Zone, hàng, ghế, nhãn che tầm nhìn của `seat_map_version` gắn suất | Sync + Async | Không đọc được → không lưu giá ZONE/ROW/SEAT mới; giá đã công bố vẫn dùng | Có (dùng bảng giá đã công bố) |
| MOD-01 ACC | Hạng hội viên; engine phê duyệt (`approval_requests`, `identity.approval.approved/rejected`) | Sync + Async | Không đọc được hạng → bỏ biến thể MEMBER; engine lỗi → không gửi duyệt được, chính sách giữ `DRAFT` | Có (bỏ biến thể) / Không |
| MOD-04 BKG | Transaction hold/đơn; tín hiệu tổng hợp (SOLD, HELD, PAYMENT_PENDING; ghế loại khỏi bán) | BKG gọi PRC trong TX, tín hiệu do job điều phối truyền vào | Lỗi trong tx → BKG rollback toàn bộ; thiếu tín hiệu → `SKIPPED_INSUFFICIENT_DATA` | Không / Có |
| MOD-05 WRM | Backlog tổng hợp | Sync | Thiếu → SALES_VELOCITY chỉ dùng tốc độ bán | Có |
| MOD-08 PAY | `FeeCalculator` (phí theo item); `payment.refund.succeeded` | Sync + Async | Phí lỗi → `GEN_SERVICE_UNAVAILABLE`, không tạo đơn; refund trễ → REVERSED trễ | Không / Outbox retry |
| MOD-11 AIM | Dự báo doanh thu bằng mô hình | Sync | `PRC_FORECAST_UNAVAILABLE` | Có (baseline nội bộ) |
| MOD-14 OPS | Scheduler | Hạ tầng | Job trễ → giá động chậm cập nhật (EC-PRC-015) | Cảnh báo |

## 2. Downstream

| Module | Dữ liệu PRC cung cấp | Nếu PRC lỗi |
|---|---|---|
| MOD-04 BKG | Lock giá, breakdown ưu đãi và phí, ảnh chụp giá vào đơn | Không tạo được hold/đơn (an toàn: không bán sai giá) |
| MOD-03 MAP / Customer Portal | Giá phân giải theo khu/hàng/ghế cho sơ đồ | Hiển thị giá cache gần nhất + nhãn "đang cập nhật"; hold vẫn kiểm tra phiên bản |
| MOD-02 EVT | Bộ đếm sử dụng khuyến mãi/voucher (`pricing_usage_counters`, đọc qua port) để hiển thị lượt còn lại | Hiển thị số cũ |
| MOD-08 PAY | Số tiền đã trả theo item (qua `order_items` của BKG, từ ảnh chụp) | — |
| MOD-11 AIM | `price_history`, `price_adjustments` cho read model phân tích, báo cáo | — |
| MOD-19 TWN | Hàm pipeline giá thuần cho mô phỏng doanh thu ([WF-GEN-027](../../07-workflows/wf27-sales-strategy-simulation.md)) | — |
| MOD-20 TTM | Event `pricing.*` trong event log; tra cứu audit giá | — |
| Notification Center (MOD-14) | Template: chính sách được duyệt/từ chối, chính sách không còn áp dụng, đóng băng giá | Thông báo trễ, nghiệp vụ không ảnh hưởng |

## 3. Events

| Published | Consumed |
|---|---|
| `pricing.price.changed` (canonical), `pricing.voucher.redeemed` (canonical), `pricing.policy.approved` (canonical); nội bộ: `pricing.price_table.published`, `pricing.policy.submitted`, `pricing.policy.rejected`, `pricing.policy.activated`, `pricing.pricing.frozen`, `pricing.pricing.unfrozen`; Deprecated (ADR-014): `pricing.promotion.activated`, `pricing.promotion.suspended`, `pricing.promotion.ended` | `booking.order.paid`, `booking.order.cancelled`, `booking.order.expired`, `payment.refund.succeeded`, `identity.approval.approved`, `identity.approval.rejected`, `catalog.sales_phase.opened`, `catalog.sales_phase.closed`, `catalog.promotion.activated`, `catalog.performance.sales_opened`, `catalog.performance.sales_paused`, `catalog.performance.sales_closed`, `catalog.performance.postponed`, `catalog.performance.started`, `catalog.performance.cancelled`, `catalog.event.completed`, `catalog.event.cancelled`, `venue.seat_map_version.published` |

## 4. Yêu cầu đối với module khác (cần xác nhận)

| Module | Yêu cầu |
|---|---|
| MOD-04 BKG | Gọi `lockPrices` trong tx tạo hold (truyền `salesPhaseId`, eligibility facts: hạng thành viên, kích thước nhóm), `attachOrderSnapshot` + `applyOffers` trong tx tạo đơn (kiểm tra `quoteHash`), `consumeLocks`/`releaseLocks` trong tx chuyển trạng thái hold; lưu `unit_price`, `discount_amount`, `fee_amount`, `final_amount` trên `order_items` (tên cột theo [domain-model.md §7](../../08-system-design/domain-model.md)); nhận `expectedPriceVersions` theo `pricePointKey` từ client; cung cấp đếm ghế theo trạng thái và điểm giá |
| MOD-02 EVT | Port đọc `promotions`/`vouchers` (giới hạn, điều kiện, `restore_on_refund`) trong cùng transaction; đọc bộ đếm `pricing_usage_counters` của PRC thay vì cột đếm trên bảng EVT (EC-PRC-028); phát `catalog.sales_phase.*`, `catalog.promotion.*` |
| MOD-01 ACC | Service `getMembershipTier(userId)`; đăng ký loại đối tượng duyệt `PRICE_TABLE`, `PRICING_POLICY`; chính sách hai bước (Accountant → Admin) khi giới hạn tăng vượt ngưỡng nền tảng |
| MOD-03 MAP | Service đọc zone/hàng/ghế theo `seat_map_version`; phát `venue.seat_map_version.published` |
| MOD-05 WRM | Cung cấp backlog tổng hợp theo performance |
| MOD-08 PAY | Port `FeeCalculator.calculateFees(items)` thuần, tất định; hoàn theo final_amount sau khi áp BR-PAY-020 từng item |
| MOD-11 AIM | Service dự báo doanh thu (P10/P50/P90, `modelVersion`); khung báo cáo xuất phân tích giá |
| MOD-14 OPS | Template thông báo trong Notification Center |

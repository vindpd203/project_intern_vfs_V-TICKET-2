# Dependencies — MOD-04 Booking Engine

> Đồ thị toàn hệ thống: [module-dependencies.md](../module-dependencies.md). Giao tiếp: **Sync** = service interface trong cùng process (Modular Monolith, ADR-001); **Async** = domain event qua Transactional Outbox (ADR-007).

## 1. Sơ đồ

```mermaid
flowchart LR
    ACC["MOD-01 ACC"] -->|"auth, scope, identity.user.locked, approval engine"| BKG
    EVT["MOD-02 EVT"] -->|"performance, policy, tier price, sales phase"| BKG
    EVT -->|"prepareInventory"| BKG
    MAP["MOD-03 MAP"] -->|"map_seats, khu STANDING của version PUBLISHED"| BKG
    WRM["MOD-05 WRM"] -->|"verifyAdmission"| BKG
    PRC["MOD-07 PRC"] -->|"quote, applyOffers (voucher)"| BKG
    PAY["MOD-08 PAY"] -->|"beginPayment, payment events, fee policy"| BKG
    FAE["MOD-16 FAE"] -->|"reserveQuota / releaseQuota"| BKG
    OPS["MOD-14 OPS"] -->|"scheduler, WS infra, metrics, Notification Center"| BKG
    BKG(["MOD-04 BKG"])
    BKG -->|"booking.order.created / cancelled / expired"| PAY
    BKG -->|"booking.order.paid"| TKT["MOD-09 TKT"]
    BKG -->|"booking.order.checkout_confirmed, hold.payment_started"| PAY
    BKG -->|"approval request vé mời"| ACC
    BKG -->|"booking.hold.expiring, order events (template)"| OPS
    BKG -->|"availability snapshot, system hold"| GSO["MOD-06 SSA / MOD-15 GSO"]
    BKG -->|"system hold, seat block"| RCV["MOD-12 RCV"]
    BKG -->|"domain events"| TTM["MOD-20 TTM"]
    BKG -->|"booking.hold.created"| WRM
    BKG -->|"domain logic dùng lại trong schema sim"| TWN["MOD-19 TWN"]
    LAB["MOD-13 LAB"] -->|"load test, PoC-01, PoC-02"| BKG
```

## 2. Upstream (BKG cần)

| Module | Dữ liệu / dịch vụ cần | Kiểu | Khi lỗi (failure propagation) | Fallback |
|---|---|---|---|---|
| MOD-01 ACC | Xác thực JWT, role assignment + scope, sự kiện khóa user; engine phê duyệt chung (vé mời vượt ngưỡng: tạo approval request, nhận `identity.approval.approved` / `identity.approval.rejected`) | Sync (guard, tạo request) + Async | Không xác thực được → 401/503; không tạo được approval request → 503, không tạo đơn vé mời | Không có — fail closed |
| MOD-02 EVT | Trạng thái performance, `event_policies` (TTL, max vé, grace, refund_returns_inventory, `attendee_info_mode` — đề xuất bổ sung), `ticket_tiers` giá, `sales_phases` (`tier_ids`, `per_user_limit`, `presale_code_hash`, `access_policy_id`), `tier_quotas.sale_cap`; cấu hình voucher (Promotion Management) | Sync (đọc, cache 30 giây) + Async (`catalog.performance.*`, `catalog.sales_phase.opened` / `closed`) | Không đọc được policy → không tạo hold (503) | Cache policy gần nhất ≤ 5 phút; **không** dùng giá cache để tạo đơn |
| MOD-03 MAP | `map_seats` (`sellable`, `view_restriction` → snapshot `view_restricted`) và `map_sections` (`kind = STANDING`, `capacity`) của `seat_map_version` PUBLISHED | Sync (chỉ khi khởi tạo tồn kho) | Khởi tạo thất bại → MOD-02 không mở bán | Không cần (dữ liệu bất biến, sao chép vào `performance_seats`) |
| MOD-05 WRM | `verifyAdmission(token, userId, performanceId)` | Sync | WRM lỗi khi phòng chờ đang bật → 503, **không** bỏ qua kiểm tra | Không — fail closed để giữ công bằng |
| MOD-07 PRC | `quote(performanceId, seatIds, voucher)` (API-PRC-010); `applyOffers` áp voucher trong transaction của BKG (API-PRC-024) | Sync | Lỗi → 503 `BKG_PRICING_UNAVAILABLE`; voucher bị từ chối → 422 `BKG_VOUCHER_REJECTED` | Phase 2: bảng giá tĩnh theo hạng/khu (`price_tables` và khóa bắt buộc theo từng đơn vị, API-PRC-023) và voucher cơ bản — lát cắt tối thiểu trước khi MOD-07 hoàn thiện ở Phase 4 (spec-v2-mapping) |
| MOD-08 PAY | `beginPayment` caller; trạng thái payment; events succeeded/failed/refund; fee policy hiện hành (phí dịch vụ, `fee_policy_version`) | Sync + Async | Không hỏi được trạng thái → hold PAYMENT_PENDING để nguyên, reconciler thử lại | Late payment → refund |
| MOD-14 OPS | Scheduler (sweeper, reconciler, cleanup, đồng bộ kho), WS gateway, metrics/log/trace, readiness probe; Notification Center (gửi nhắc hết hạn giữ ghế, xác nhận đơn) | Hạ tầng + Async | Sweeper chết → lazy check; WS chết → polling; Notification lỗi → không ảnh hưởng giao dịch (retry ở MOD-14) | Xem technical-design §10, §19 |
| MOD-16 FAE | `reserveQuota` / `releaseQuota` (API-FAE-023) chạy trong transaction của BKG khi đợt bán có `access_policy_id` | Sync | Lỗi → 503, không tạo hold (fail closed) | Không |

## 3. Downstream (BKG cung cấp)

| Module | Dữ liệu / dịch vụ | Kiểu | Nếu BKG lỗi |
|---|---|---|---|
| MOD-08 PAY | Đơn (`orderId`, `totalAmount`), `beginPayment` (chỉ đơn đã xác nhận — `BKG_ORDER_NOT_CONFIRMED`), late payment, `booking.order.checkout_confirmed`, yêu cầu hoàn tiền từ hành động anomaly `REQUEST_REFUND`; yêu cầu hoàn vé của khách thuộc MOD-08 (API-PAY-008, SCR-PAY-004) | Sync + Async | Không tạo được thanh toán mới; payment đang chạy vẫn hoàn tất, BKG xử lý khi phục hồi (outbox) |
| MOD-09 TKT | `booking.order.paid` (items + ghế/khu đứng + người tham dự; gồm đơn vé mời 0 đồng); liên kết support case từ hành động anomaly `LINK_SUPPORT_CASE` | Async + Sync | Vé phát hành trễ; reconciler R5 phát lại |
| MOD-06 SSA, MOD-15 GSO | Snapshot ghế AVAILABLE theo khu/hạng; hold ALLOCATION | Sync | Thuật toán không có đầu vào → MOD-06/15 trả lỗi, khách chọn ghế thủ công |
| MOD-17 FRG, MOD-18 REC | Snapshot trạng thái ghế | Sync (đọc) | Bỏ qua gợi ý (Phase 3) |
| MOD-12 RCV | Hold RECOVERY (ghế `RECOVERY_HOLD`), khóa ghế INCIDENT, danh sách đơn/ghế bị ảnh hưởng | Sync + Async | Phương án phục hồi không thực thi được → plan `FAILED`, Operator xử lý |
| MOD-20 TTM | Mọi `booking.*` event (event store); anomaly `ESCALATE_TTM`; tra cứu/xuất audit | Async | Truy vết chậm, không mất (outbox) |
| MOD-14 OPS (Notification Center) | `booking.hold.expiring`, `booking.order.*` làm nguồn thông báo | Async | Không gửi được thông báo; giao dịch không ảnh hưởng |
| MOD-01 ACC | Approval request (`subject_type=INVITATION_ISSUANCE`) cho vé mời vượt `invitation.approval_threshold_seats` | Sync | Vé mời lớn không tạo được |
| MOD-05 WRM | `booking.hold.created` (đánh dấu token đã dùng — theo OD-BKG-5) | Async | Token có thể bị dùng lại tới TTL — rủi ro chấp nhận được |
| MOD-11 AIM | Event hold/expire/order làm dữ liệu huấn luyện và read model báo cáo (Phase 5) | Async | Không ảnh hưởng vận hành |
| MOD-19 TWN | Dùng lại domain service BKG với repository trỏ schema `sim` | Thư viện | Không ảnh hưởng vận hành (INV-012) |

## 4. Events

| Published | Consumed |
|---|---|
| `booking.hold.created`, `booking.hold.released`, `booking.hold.expired`, `booking.hold.converted`, `booking.hold.payment_started`, `booking.order.created`, `booking.order.paid`, `booking.order.cancelled`, `booking.order.expired`, `booking.seat.blocked`, `booking.seat.unblocked`, `booking.seat.status_changed`; nội bộ module: `booking.inventory.materialized`, `booking.hold.expiring`, `booking.hold.items_swapped`, `booking.order.checkout_confirmed`, `booking.order.anomaly_detected`, `booking.order.anomaly_resolved` | `catalog.performance.sales_opened`, `catalog.performance.sales_paused`, `catalog.performance.sales_closed`, `catalog.performance.cancelled`, `catalog.sales_phase.opened`, `catalog.sales_phase.closed`, `payment.payment.succeeded`, `payment.payment.failed`, `payment.refund.succeeded`, `identity.user.locked`, `identity.approval.approved`, `identity.approval.rejected`, `recovery.offer.accepted`, `recovery.offer.declined`, `recovery.offer.expired` |

Payload: [api-specification.md §4](api-specification.md).

## 5. Phụ thuộc quyết định / PoC

| Hạng mục | Ảnh hưởng tới BKG | Trạng thái |
|---|---|---|
| ADR-002 PostgreSQL nguồn sự thật | Toàn bộ thiết kế lưu trữ | Accepted |
| ADR-007 Outbox + event log | Đồng bộ thời gian thực, tích hợp | Proposed |
| ADR-008 Redis | Buffer delta, pub/sub nhiều instance, rate limit | Proposed — chờ PoC-01 |
| ADR-012 Concurrency control | Cơ chế giữ ghế | Proposed — chờ PoC-01 |
| ADR-013 Simulated payment provider | Kịch bản thanh toán muộn | Proposed |
| PoC-01 concurrency, PoC-02 idempotency | Chốt technical-design §3, §5 | Chưa thực hiện |
| ADR-014 Căn chỉnh đặc tả v2 | 8 trạng thái ghế, đánh số module, portal, phase | Theo [spec-v2-mapping.md](../../04-requirements/spec-v2-mapping.md) |

# Dependencies — MOD-02 EVT

> Tổng quan: [module-dependencies.md](../module-dependencies.md). EVT là **nguồn cấu hình bán vé** cho cụm Booking & Distribution và là **nguồn phát** các sự kiện vòng đời kích hoạt hoàn tiền/thu hồi vé.

## 1. Sơ đồ

```mermaid
flowchart LR
    ACC["MOD-01 ACC"] -- "sync: tổ chức ACTIVE, membership, quyền" --> EVT(("MOD-02 EVT"))
    MAP["MOD-03 MAP"] -- "sync: seat map version, section/row/seat" --> EVT
    OPS["MOD-14 OPS"] -- "scheduler, cache/CDN" --> EVT
    EVT -- "yêu cầu gửi thông báo (template)" --> NTF["MOD-14 Notification Center"]
    ACC -- "async: identity.approval.approved/rejected" --> EVT
    MAP -- "async: venue.seat_map_version.change_requested" --> EVT
    EVT -- "async: seat_map_rebound, performance changes" --> RCV["MOD-12 RCV"]
    SRCH["MOD-20 TTM (tra cứu audit)"] -. "đọc audit_logs" .-> EVT
    EVT -- "sync: CatalogQueryService" --> BKG["MOD-04 BKG"]
    EVT -- "async: catalog.performance.*, catalog.event.*" --> BKG
    BKG -- "sync: blockSeats / inventory / countPaidOrders" --> EVT
    EVT -- "async: sales_opened/paused/closed, postponed, cancelled" --> WRM["MOD-05 WRM"]
    EVT -- "sync: tier + policy" --> SSA["MOD-06 SSA / MOD-15 GSO"]
    EVT -- "sync: accessPolicyId" --> FAE["MOD-16 FAE (Phase 4)"]
    EVT -- "async: catalog.promotion.*; sync: giá niêm yết theo suất" --> PRC["MOD-07 PRC (Phase 4)"]
    PRC -- "async: pricing.voucher.redeemed; sync: lượt dùng" --> EVT
    EVT -- "async: cancelled, postponed - sync: refund policy version" --> PAY["MOD-08 PAY"]
    EVT -- "async: cancelled, postponed, completed" --> TKT["MOD-09 TKT"]
    EVT -- "async: postponed, cancelled, completed" --> ACC2["MOD-01 ACC (hạn Staff)"]
    EVT -- "sync: event, performance, tier" --> TWN["MOD-19 TWN (Phase 5)"]
    BKG -- "async: booking.*" --> EVT
    PAY -- "async: payment.refund.*" --> EVT
    TKT -- "async: ticket.ticket.checked_in" --> EVT
```

## 2. Upstream

| Nguồn | Dữ liệu cần | Kiểu | Khi lỗi | Fallback |
|---|---|---|---|---|
| MOD-01 ACC | Trạng thái tổ chức, membership (SOD-03), effective permissions; hạng thành viên (`membership_tier`) cho vé/đợt MEMBER; engine phê duyệt (`EVENT_REVIEW`, `EVENT_CANCELLATION`, `PROMOTION_BUDGET`); `notification_preferences` | Sync (in-process) | Không xác minh được → từ chối thao tác ghi (fail-closed) | Cache quyền ≤ 60s (BR-ACC-012) |
| MOD-03 MAP | Seat map version PUBLISHED của venue, danh sách section/row/seat, tổng ghế; `ZoneUsageQuery` (khu đang được section tham chiếu); `getApprovedChangeRequest`/`confirmChangeApplied` (BR-EVT-062, BR-MAP-038) | Sync | Không tạo/sửa suất, không phân bổ hạng | Đọc danh mục công khai không bị ảnh hưởng |
| MOD-04 BKG | Số ghế HELD/SOLD/BLOCKED theo hạng; `blockSeats`/`unblockSeats`; `reserveSeats`/`releaseReservedSeats` (kho vé mời); chuyển `AVAILABLE ↔ MAINTENANCE` (bảo trì theo khu); đổi hạng ghế AVAILABLE (Early Bird); số đơn PAID; số đã cam kết theo `sales_phase_id` | Sync | Ma trận chỉnh sửa coi như "đã có bán" (an toàn); holdback trả 503; khởi tạo hủy trả 503 | Không đoán số liệu |
| MOD-14 OPS | Scheduler (job mở/đóng bán, kết thúc, công khai hẹn giờ), CDN/cache | Async | Job trễ | Job đối soát khi khởi động (EC-EVT-007); cảnh báo độ trễ > 60s |
| Events `booking.*`, `payment.refund.*`, `ticket.ticket.checked_in` | Cập nhật projection báo cáo | Async | Báo cáo trễ | Hiển thị `stale`; job dựng lại (WF-EVT-008) |
| `identity.organization.*` | Đình chỉ/mở lại | Async | Trễ | Kiểm tra đồng bộ BR-EVT-001 tại thời điểm thao tác |
| `venue.seat_map_version.published` | Làm mới danh sách lựa chọn | Async | Trễ | Truy vấn trực tiếp MAP khi mở form |
| `identity.approval.approved/rejected` | Kết quả duyệt sự kiện/hủy/khuyến mãi | Async | Trạng thái chờ lâu hơn | Consumer idempotent; Admin xem trạng thái request ở MOD-01 |
| `venue.seat_map_version.change_requested` | Khóa đổi cấu hình suất bị ảnh hưởng | Async | Trễ | Kiểm tra đồng bộ `getApprovedChangeRequest` khi gắn lại |
| MOD-07 PRC (`pricing.voucher.redeemed`, query lượt dùng) | Thống kê khuyến mãi; kiểm tra giới hạn ≥ đã dùng | Async + sync | Thống kê `stale`; PATCH giới hạn trả 503 | Đối soát hằng đêm |
| MOD-09 TKT (`ticket.ticket.issued`, chủ vé hiện tại) | Vé mời ISSUED; danh sách người nhận thông báo khi đổi lịch | Async + sync | Lời mời chờ PENDING_ISSUE | Retry |

## 3. Downstream

| Bên tiêu thụ | Dữ liệu EVT cung cấp | Kiểu | Ảnh hưởng khi EVT lỗi |
|---|---|---|---|
| MOD-04 BKG | Policy bán hiện hành, tier + phân giải ghế→hạng, trạng thái suất; events vòng đời | Sync + async | Không tạo hold mới được nếu không đọc được trạng thái suất (BKG nên cache trạng thái suất ≤ 5s, cập nhật qua event) |
| MOD-05 WRM | `queueEnabled`, thời gian đợt, sales_opened/paused/closed | Async | Phòng chờ không mở đúng giờ |
| MOD-06 SSA / MOD-15 GSO | Tier, `allocationMode`, `orphanSeatPrevention` | Sync | Gợi ý ghế dùng giá trị mặc định |
| MOD-07 PRC | Cấu hình khuyến mãi (`catalog.promotion.*`), giá niêm yết theo suất | Async + sync | Không nạp được chương trình mới; chương trình đã nạp vẫn áp dụng |
| MOD-14 Notification Center | Yêu cầu gửi theo template (SALE_REMINDER, SALE_OPENING, ORGANIZER_NEW_EVENT, EVENT_POSTPONED, EVENT_CANCELLED, PERFORMANCE_RESCHEDULED, PERFORMANCE_CANCELLED, EVENT_CONTENT_CHANGED) | Async | Thông báo trễ, không mất (outbox) |
| MOD-12 RCV | Lựa chọn khách bị ảnh hưởng, ghế bảo trì theo khu, gắn lại sơ đồ | Async | Phục hồi chậm |
| MOD-11 AIM | Dữ liệu sự kiện/khuyến mãi cho khung báo cáo | Async | Báo cáo trễ |
| MOD-16 FAE (Phase 4) | `phaseType`, `accessPolicyId` của đợt | Sync | — |
| MOD-08 PAY | Refund policy theo `policyVersionId`, `refundDeadline` khi hoãn, sự kiện hủy | Sync + async | Không xử lý được yêu cầu hoàn tiền mới (đơn đã lưu `policyVersionId`, PAY có thể cache policy bất biến) |
| MOD-09 TKT | Thông tin hiển thị trên vé, hủy/hoãn/bắt đầu/kết thúc, cổng (`venue_gates`), độ tuổi (`ageVerification`), quyền vé (chuyển nhượng, số lần vào), yêu cầu phát hành vé mời | Async | Vé hiển thị thông tin cũ |
| MOD-19 TWN | Cấu hình sự kiện để mô phỏng | Sync | — |
| Customer Portal | Danh mục công khai, trang chủ, tìm kiếm | Sync (cache CDN) | Phục vụ từ cache tới 30s |

## 4. Events

| Hướng | Event |
|---|---|
| Publish (canonical) | `catalog.event.submitted`, `catalog.event.approved`, `catalog.event.published`, `catalog.event.postponed`, `catalog.event.cancelled`, `catalog.event.completed`, `catalog.performance.sales_opened`, `catalog.performance.sales_paused`, `catalog.performance.sales_closed`, `catalog.performance.cancelled`; bổ sung đặc tả v2: `catalog.event.rejected`, `catalog.event.archived`, `catalog.event.refund_processing_started`, `catalog.performance.started`, `catalog.performance.completed`, `catalog.sales_phase.opened`, `catalog.sales_phase.closed`, `catalog.promotion.activated` |
| Publish (liên module, bổ sung) | `catalog.performance.postponed` (cấp suất diễn; consumer: TKT, RCV — payload tại [api-specification §4](api-specification.md#4-websocket--domain-events)) |
| Publish (nội bộ module) | `catalog.performance.seat_map_rebound`, `catalog.promotion.updated`, `catalog.promotion.suspended`, `catalog.promotion.ended`, `catalog.voucher.disabled`, `catalog.invitation.requested`, `catalog.invitation.revoked`, `catalog.venue.updated`, `catalog.event.updated`, `catalog.ticket_tier.changed`, `catalog.policy.changed`, `catalog.event.cancellation_requested` |
| Consume | `identity.organization.suspended`, `identity.organization.reactivated`, `venue.seat_map_version.published`, `booking.hold.created`, `booking.hold.released`, `booking.hold.expired`, `booking.hold.converted`, `booking.order.paid`, `booking.seat.blocked`, `booking.seat.unblocked`, `payment.refund.succeeded`, `payment.refund.failed`, `ticket.ticket.checked_in`; bổ sung đặc tả v2: `identity.approval.approved`, `identity.approval.rejected`, `identity.user.deleted`, `venue.seat_map_version.change_requested`, `pricing.voucher.redeemed`, `booking.order.cancelled`, `ticket.ticket.issued` |

## 5. Failure propagation

| Sự cố | Lan truyền | Biện pháp chặn |
|---|---|---|
| Outbox relay dừng khi vừa hủy sự kiện | BKG vẫn cho giữ ghế, PAY chưa hoàn tiền | BKG kiểm tra trạng thái suất đồng bộ khi tạo hold (không chỉ dựa vào event); relay có cảnh báo lag; event được giao lại khi relay chạy (at-least-once) |
| Scheduler chết đúng giờ mở bán | Không mở bán, người dùng đợi trong WRM | Cảnh báo + Operator có thể mở bán thủ công qua Organizer; job bù khi khởi động |
| BKG quá tải lúc mở bán | Holdback/giảm số lượng thất bại | Trả 503, không lưu nửa vời; Organizer thử lại sau |
| MAP trả seat map sai phiên bản | Phân bổ hạng sai ghế | EVT luôn tham chiếu `seatMapVersionId` bất biến (INV-008), không tham chiếu "phiên bản mới nhất"; chỉ gắn lại theo BR-EVT-062 |
| Engine phê duyệt MOD-01 không sẵn sàng | Sự kiện/khuyến mãi/yêu cầu hủy chờ lâu | Không có đường duyệt thay thế trong EVT (phụ thuộc cứng, BR-EVT-035); cảnh báo OPS |
| PRC chưa nạp cấu hình khuyến mãi | Mã hợp lệ bị từ chối khi đặt vé | `catalog.promotion.activated` giao lại (at-least-once), PRC idempotent theo `version` |
| MOD-14 Notification lỗi lúc mở bán | Khách không nhận nhắc | Outbox retry, khóa chống trùng (EC-EVT-019) |

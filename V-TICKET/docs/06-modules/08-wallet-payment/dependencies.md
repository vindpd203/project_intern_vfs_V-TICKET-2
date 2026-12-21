# Dependencies — MOD-08 Wallet & Payment (PAY)

> Tổng quan liên module: [module-dependencies.md](../module-dependencies.md). Giao tiếp đồng bộ = service interface in-process (Modular Monolith, ADR-001); bất đồng bộ = domain event qua Transactional Outbox (ADR-007).

```mermaid
flowchart LR
    ACC["MOD-01 Identity"] -->|"xác thực, scope, user.locked, approval engine"| PAY["MOD-08 PAY"]
    PAY -->|"approval_request REFUND, REFUND_BATCH, SETTLEMENT"| ACC
    EVT["MOD-02 Catalog"] -->|"policy, performance cancelled/completed"| PAY
    BKG["MOD-04 Booking"] -->|"đơn, hold PAYMENT_PENDING (sync)"| PAY
    PAY -->|"payment.payment.*"| BKG
    PAY -->|"payment.refund.approved"| TKT["MOD-09 Ticket"]
    TKT -->|"hold/capture/releaseTransferFee, trạng thái vé (sync)"| PAY
    RCV["MOD-12 Recovery"] -->|"refund RECOVERY, incident"| PAY
    PAY -->|"payment.refund.*"| RCV
    PAY -->|"events"| TTM["MOD-20 Time Machine"]
    TTM -->|"compensation qua CompensationService (Phase 5)"| PAY
    PRC["MOD-07 Pricing"] -->|"order_items unit_price, discount (qua MOD-04)"| PAY
    PAY -->|"restoreVoucher trong refund.succeeded"| PRC
    RSL["MOD-10 Resale (Phase 4)"] -->|"WalletHoldPort giữ, chốt, nhả tiền"| PAY
    PAY -->|"payment.payment.orphaned"| TKT
    PAY -->|"dữ liệu báo cáo, export do PAY sở hữu"| AIM["MOD-11 AIM và Reporting"]
    PAY -->|"yêu cầu gửi thông báo"| OPS
    OPS["MOD-14 Infra và Notification"] -->|"scheduler, outbox relay, alert"| PAY
    PAY -.->|"bản sao mô phỏng, schema sim/lab"| TWN["MOD-19 / MOD-13"]
    PAY -->|"charge, refund, getStatus"| SIM["SimulatedProvider (adapter)"]
    SIM -->|"callback HMAC"| PAY
```

## 1. Upstream (PAY cần)

| Module | Dữ liệu / dịch vụ | Kiểu | Nếu lỗi | Fallback |
|---|---|---|---|---|
| MOD-01 ACC | JWT, role assignment + scope, `identity.user.locked` | Sync (guard) + async | Không xác thực được → 401 | Không có (fail closed) |
| MOD-01 ACC — Approval Workflow (đặc tả v2) | Tạo `approval_request` (`REFUND`, `REFUND_BATCH`, `SETTLEMENT`); tiêu thụ `identity.approval.approved/rejected` | Sync (tạo) + async (kết quả) | Không tạo được yêu cầu duyệt → refund/batch/settlement giữ trạng thái trước, trả 503 `PAY_DEPENDENCY_UNAVAILABLE` | Inbox idempotent; Accountant gửi duyệt lại |
| MOD-07 PRC (đặc tả v2) | Snapshot giá/giảm giá voucher trên `order_items` (`unit_price`, `discount_amount`, `final_amount`) đọc qua MOD-04 | Sync read | Không có snapshot → không tính được hoàn theo vé (503) | Không — snapshot là nguồn duy nhất |
| MOD-10 RSL (Phase 4) | Gọi `WalletHoldPort` (giữ / chốt / nhả tiền người mua) | Sync | Không giữ được tiền → MOD-10 không mở giao dịch | Khoản giữ có `expires_at`, job nhả tự động |
| MOD-02 EVT | `event_policies` (refund window, `customer_refund_enabled`, `refund_returns_inventory`), trạng thái performance, `catalog.performance.cancelled`, `catalog.performance.completed`, `catalog.event.cancelled`, `catalog.event.completed`, `catalog.event.refund_processing_started` (đặc tả v2, sự kiện `REFUND_PROCESSING`) | Sync read + async | Không đọc được policy → từ chối yêu cầu hoàn của khách (503 `PAY_DEPENDENCY_UNAVAILABLE`); event trễ → batch tạo trễ | Cache policy 60 s; settlement job tự poll trạng thái performance |
| MOD-04 BKG | `beginPayment` (API-BKG-022, đặc tả v2), query port đọc đơn; trả hold qua event `payment.payment.failed`/`cancelled` (OD-P3-PAY-01), `booking.order.expired/cancelled`, `booking.order.paid` (đặc tả v2, cho orphan detector) | Sync + async | Không chuyển được hold → không tạo payment (fail closed) | Không thu tiền khi không giữ được ghế |
| MOD-09 TKT | Trạng thái vé (đã check-in? `LOCKED`? đã chuyển nhượng?), gọi `holdTransferFee`/`captureTransferFee`/`releaseTransferFee` (D6), `ticket.ticket.issued` (đặc tả v2, orphan detector) | Sync + async | Không đọc được trạng thái vé → không duyệt refund (503) | Retry; Accountant duyệt lại sau |
| MOD-12 RCV | Yêu cầu refund `RECOVERY`, `recovery.incident.reported`, `recovery.plan.executed` | Sync/async | Refund recovery trễ | Batch/recovery có thể tạo lại idempotent theo `sourceRef` |
| MOD-14 OPS | Scheduler (job recovery, batch, settlement, đối soát, hết hạn yêu cầu thanh toán, orphan detector, export), outbox relay, alert; Notification Center (gửi thông báo theo template của PAY) | Hạ tầng | Job dừng → payment treo lâu hơn | Job idempotent; chạy lại khi phục hồi |
| SimulatedProvider | `createCharge`, `refund`, `getStatus`, `cancel`, callback HMAC | Adapter | Timeout/lỗi | Payment `PENDING` + WF-PAY-008 |

## 2. Downstream (PAY cung cấp)

| Module | Dữ liệu / event | Kiểu | Tác động nếu PAY lỗi |
|---|---|---|---|
| MOD-04 BKG | `payment.payment.succeeded/failed`, `payment.refund.approved/succeeded` | Async | Đơn không chuyển `PAID` → hold hết hạn → late success được hoàn |
| MOD-09 TKT | `payment.refund.approved` (thu hồi vé), kết quả `holdTransferFee`/`captureTransferFee`, `payment.payment.orphaned` (đặc tả v2 — phát hành lại vé; Customer Support tra cứu thanh toán qua API-PAY-021) | Async / sync | Vé không bị thu hồi kịp → đối soát chéo TKT (vé `ISSUED` của item đã hoàn) |
| MOD-12 RCV | `payment.refund.succeeded/failed`, `payment.refund_batch.completed`, `payment.payment.orphaned` (đặc tả v2, WF15) | Async | Plan không đóng được |
| MOD-02 EVT (đặc tả v2) | `payment.refund_batch.completed` (kèm `eventId`) để chuyển sự kiện `REFUND_PROCESSING → ARCHIVED`; `payment.settlement.completed` | Async | Sự kiện kẹt `REFUND_PROCESSING` |
| MOD-07 PRC (đặc tả v2) | `payment.refund.succeeded` (`reason`, `restoreVoucher`) để hoàn lượt dùng voucher | Async | Lượt voucher không được hoàn — đối soát MOD-07 |
| MOD-10 RSL (Phase 4) | `WalletHoldPort` | Sync | Không mở được giao dịch bán lại |
| MOD-14 OPS — Notification (đặc tả v2) | Yêu cầu gửi thông báo (thanh toán, hoàn tiền, biên nhận, ví bị khóa, settlement, export sẵn sàng) | Async | Thông báo trễ; nghiệp vụ không bị ảnh hưởng |
| MOD-20 TTM (Phase 5) | Mọi event `payment.*` (truy vết, replay); tra cứu Audit & Activity Log | Async | Mất dấu vết tạm thời; outbox bù |
| MOD-11 AIM (Phase 5) | Event thanh toán (đã ẩn danh) cho dự báo; khung Dashboard & Reporting có thể hiển thị số liệu PAY (doanh thu FEAT-PAY-023, dashboard hoàn tiền FEAT-PAY-021), **export tài chính do PAY sở hữu** (FEAT-PAY-025) | Async / sync read | Không ảnh hưởng vận hành |
| MOD-19 TWN / MOD-13 LAB (Phase 5) | Thư viện domain PAY chạy trên schema `sim`/`lab` | Thư viện | Không ghi sổ thật (INV-012) |

## 3. Events

| Published | Consumed |
|---|---|
| `payment.payment.succeeded`, `payment.payment.failed`, `payment.refund.requested`, `payment.refund.approved`, `payment.refund.succeeded`, `payment.refund.failed`; module-internal: `payment.refund.rejected`, `payment.wallet.topped_up`, `payment.refund_batch.completed`, `payment.escrow.settled`, `payment.transfer_fee.charged`, `payment.payment.orphan_resolved`, `payment.payment.cancelled`, `payment.wallet.locked`, `payment.wallet.unlocked`, `payment.receipt.issued`, `payment.export.ready`; đặc tả v2 (cross-module): `payment.payment.orphaned`, `payment.reconciliation.completed`, `payment.reconciliation.discrepancy_found`, `payment.settlement.completed`. `payment.reconciliation.mismatch_detected` — Deprecated (ADR-014) → `payment.reconciliation.discrepancy_found` | `booking.order.expired`, `booking.order.cancelled`, `booking.order.paid`, `catalog.performance.cancelled`, `catalog.performance.completed`, `catalog.event.cancelled`, `catalog.event.completed`, `catalog.event.refund_processing_started`, `ticket.ticket.issued`, `recovery.incident.reported`, `recovery.plan.executed`, `identity.user.locked`, `identity.approval.approved`, `identity.approval.rejected` |

## 4. Failure propagation

| Sự cố | Lan truyền | Chặn bằng |
|---|---|---|
| PAY ghi `SUCCEEDED` nhưng MOD-04 lỗi consumer | Đơn kẹt `PENDING_PAYMENT` → hết hạn | Outbox retry; BR-PAY-010 hoàn tiền; reconciler MOD-04 |
| MOD-09 không thu hồi vé sau refund | Khách có cả tiền và vé | Consumer retry; đối soát chéo hằng ngày; check-in của MOD-09 kiểm tra trạng thái refund của item (fail-safe) |
| Provider giả lập sập | Không thanh toán thẻ được | Thanh toán ví vẫn chạy; payment thẻ `PENDING` được phục hồi |
| Batch 10.000 refund làm nghẽn DB | Ảnh hưởng luồng bán vé | Chunk 200, nghỉ giữa chunk cấu hình được, chạy ở worker riêng, giới hạn 1 batch `RUNNING`/tổ chức |
| Engine phê duyệt MOD-01 không phát kết quả | Refund/batch/settlement kẹt `PENDING_APPROVAL` | Dashboard hoàn tiền (FEAT-PAY-021) hiển thị tuổi yêu cầu; inbox idempotent; Accountant gửi lại |
| MOD-09 không phát hành vé sau thanh toán (WF15) | Khách trả tiền nhưng không có vé | Orphan detector + bồi hoàn tự động (BR-PAY-036) |

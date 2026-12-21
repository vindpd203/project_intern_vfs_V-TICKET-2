# Consistency Strategy — V-TICKET 2.0

> Mức nhất quán theo phạm vi, saga liên module và ánh xạ INV-001..INV-015 sang cơ chế thực thi.
> Trạng thái: **Proposed** (trừ ADR-001, ADR-002 đã Accepted). Invariant gốc: [business-invariants.md](../03-business-analysis/business-invariants.md).

## 1. Mô hình nhất quán

### Problem
Một lần mua vé chạm 4 module (BKG, PRC, PAY, TKT). Gói tất cả vào một transaction lớn thì giữ khóa `performance_seats`
trong lúc chờ payment provider (vài giây) → nghẽn khi mở bán. Tách rời thì có trạng thái trung gian.

### Context
Modular Monolith một PostgreSQL ([ADR-001](../18-decisions/ADR-001-modular-monolith.md)) — **có thể** dùng transaction xuyên module về mặt kỹ thuật, nhưng làm vỡ ranh giới module và kéo dài khóa.

### Options

| Option | Advantages | Disadvantages |
|---|---|---|
| O1. Một transaction xuyên module cho cả checkout | Nhất quán tuyệt đối, code đơn giản | Gọi provider bên trong transaction; khóa ghế giữ lâu; module dính chặt, không tách được về sau |
| O2. Strong consistency trong từng module + eventual giữa module qua outbox + saga | Transaction ngắn; ranh giới rõ; tách service sau này dễ | Có trạng thái trung gian (`PAYMENT_PENDING`); cần bù trừ và consumer idempotent |
| O3. Two-phase commit | Atomic xuyên tài nguyên | Không cần thiết khi chỉ một DB; phức tạp, giảm khả dụng |

### Proposed Decision (**Proposed**)
**O2.** Quy tắc:
1. **Strong** trong một transaction của **một** module sở hữu (thay đổi aggregate + `domain_events` + `outbox_messages`).
2. **Eventual** giữa module, qua event ([event-driven-design.md](event-driven-design.md)); độ trễ mục tiêu tính bằng giây (cần đo).
3. Không gọi hệ thống ngoài (payment provider, email) bên trong transaction giữ khóa ghế.
4. Ngoại lệ có chủ đích: các bước cần atomic về tiền (ví dụ `journal_entries` + đổi trạng thái `payments`) nằm **trong cùng** module PAY nên vẫn là transaction đơn.

### Consequences
Người dùng có thể thấy "Đang xử lý thanh toán" vài giây; mọi trạng thái trung gian phải có timeout và bù trừ (§4).

## 2. Mức nhất quán theo dữ liệu

| Dữ liệu | Mức | Ghi chú |
|---|---|---|
| `performance_seats`, `seat_holds` | Strong (ghi), eventual (hiển thị qua WS) | Client có thể thấy trạng thái cũ vài trăm ms — server luôn là trọng tài |
| `orders` ↔ `payments` | Eventual qua saga | Trạng thái trung gian `PENDING_PAYMENT` |
| `tickets` sau `booking.order.paid` | Eventual | Vé xuất hiện sau vài giây |
| Sổ cái (`journal_entries`, `ledger_postings`) | Strong, append-only | INV-003 |
| Báo cáo, analytics, fragmentation snapshot | Eventual (phút) | Đọc replica/view |
| `sim.*`, `lab.*` | Cô lập hoàn toàn | INV-012 |
| `performance_zone_inventories` | Strong (cùng TX với hold/đơn), dẫn xuất | Đối soát định kỳ với `seat_hold_items`/`order_items` (FEAT-BKG-020) |
| `pricing_usage_counters` (MOD-07) ↔ `promotions`/`vouchers` (MOD-02) | Strong cho bộ đếm (PRC); eventual cho thống kê hiển thị ở EVT | D18 |
| Đối tượng chờ duyệt ↔ `approval_requests` | Eventual qua `identity.approval.*` | Đối tượng ở `PENDING_APPROVAL` cho tới khi consumer xử lý quyết định |
| `notifications`, `notification_deliveries` | Eventual, at-least-once | Retry backoff; thất bại cuối → `notification.delivery.failed` |
| `audit_logs` | Strong (cùng TX nghiệp vụ) | `correlation_id` nối với `domain_events` (D12) |

## 3. Transaction boundaries chuẩn

| Thao tác | Module | Trong một transaction |
|---|---|---|
| Tạo hold | BKG | idempotency record, `performance_seats` → `HELD`, `seat_holds`, `seat_hold_items`, event + outbox |
| Tạo đơn | BKG | `orders`, `order_items` (giá từ PRC đã khóa), event + outbox |
| Bắt đầu thanh toán | BKG | hold `ACTIVE → PAYMENT_PENDING`, ghế `HELD → PAYMENT_PENDING`, `booking.hold.payment_started` + outbox |
| Ghi nhận thanh toán | PAY | `payments` → `SUCCEEDED`, `payment_attempts`, `journal_entries` + `ledger_postings` cân bằng, event + outbox |
| Xác nhận đơn | BKG (consumer) | `orders` → `PAID`, seat `PAYMENT_PENDING` → `SOLD`, hold → `CONVERTED`, `processed_events`, event + outbox |
| Đơn tổng tiền 0 | BKG | `orders` `PENDING_PAYMENT → PAID` không có payment (D7), seat `HELD`/`RESERVED` → `SOLD`, event + outbox |
| Tạo yêu cầu phê duyệt | Module sở hữu đối tượng + `ApprovalService` (MOD-01, in-process) | Đối tượng → `PENDING_APPROVAL`, `approval_requests`, `approval_steps`, `identity.approval.requested` + outbox — ngoại lệ có chủ đích của quy tắc "một module một transaction": engine phê duyệt là service dùng chung nhận `tx` của module gọi |
| Ghi audit | Mọi module qua `AuditService` | `audit_logs` cùng transaction với thay đổi nghiệp vụ |
| Phát hành vé | TKT (consumer) | `tickets`, `ticket_ownerships`, `processed_events`, event + outbox |

Chi tiết isolation level, lock timeout: [transaction-strategy.md](../09-database/transaction-strategy.md).

## 4. Saga

Saga dùng **orchestration** (một module điều phối có trạng thái lưu DB) cho checkout và recovery vì cần timeout và phê duyệt; resale cũng orchestration do RSL điều phối.

### 4.1. Saga Checkout (điều phối: BKG)

```mermaid
sequenceDiagram
    participant BKG as BKG
    participant PRC as PRC
    participant PAY as PAY
    participant TKT as TKT
    BKG->>PRC: khóa giá cho hold (price_locks)
    BKG->>BKG: order PENDING_PAYMENT, hold PAYMENT_PENDING, seats PAYMENT_PENDING
    BKG->>PAY: tạo payment
    alt payment.payment.succeeded
        PAY-->>BKG: event
        BKG->>BKG: order PAID, seats SOLD, hold CONVERTED
        BKG-->>TKT: booking.order.paid
        TKT->>TKT: tickets ISSUED
    else payment.payment.failed và hold còn TTL
        PAY-->>BKG: event
        BKG->>BKG: hold về ACTIVE, seats về HELD, khách thử lại
    else hết TTL + grace
        BKG->>BKG: order EXPIRED, hold EXPIRED, seats AVAILABLE
        BKG-->>PRC: hoàn lượt voucher
    end
```

| Bước | Hành động | Bù trừ |
|---|---|---|
| 1 | Giữ ghế | Release/expire → ghế `AVAILABLE` |
| 2 | Khóa giá, giữ lượt voucher | Hoàn lượt voucher (`booking.order.expired`/`booking.order.cancelled`) |
| 3 | Tạo đơn | `CANCELLED`/`EXPIRED` |
| 4 | Thanh toán | Thanh toán thành công **muộn** sau khi đơn `EXPIRED` → refund `LATE_PAYMENT` tự động (đi thẳng `REQUESTED → APPROVED` theo domain-model §3.8) — [WF-GEN-014](../07-workflows/wf14-late-payment-after-hold-expiry.md) |
| 5 | Phát hành vé | Lỗi phát hành → retry (idempotent). Đơn `PAID` thiếu vé quá `payment.orphan_detect_minutes` → `payment.payment.orphaned`, TKT phát hành lại; quá `payment.orphan_resolution_minutes` → refund `TICKET_NOT_ISSUED` cho item thiếu (BR-PAY-036, [WF-GEN-015](../07-workflows/wf15-paid-without-ticket.md)) |

### 4.2. Saga Resale (điều phối: RSL, Phase 4)

| Bước | Hành động | Bù trừ |
|---|---|---|
| 1 | Niêm yết: `resale_listings` `ACTIVE`, vé `LOCKED` | Hủy niêm yết → vé `ISSUED` |
| 2 | Người mua đặt: listing `RESERVED` (conditional update) | Người mua không trả tiền → `ACTIVE` |
| 3 | Thanh toán người mua (PAY) | Thất bại → bước 2 bù trừ |
| 4 | Vé cũ `VOIDED`, vé mới `ISSUED` cho người mua (TKT) | Retry idempotent |
| 5 | Chi trả người bán (PAY, sổ cái) | Retry; tranh chấp → `disputes` |

### 4.3. Saga Recovery (điều phối: RCV)

| Bước | Hành động | Bù trừ / lối thoát |
|---|---|---|
| 1 | Incident `REPORTED`, block ghế bị ảnh hưởng (`booking.seat.blocked`) | Incident `DISMISSED` → `booking.seat.unblocked` |
| 2 | Đánh giá tác động, sinh phương án (Allocation library), dry-run nội bộ / dry-run MOD-15 (Phase 4); mô phỏng MOD-19 trong `sim` là tùy chọn từ Phase 5 (D4) | Plan `SUPERSEDED` |
| 3 | Phê duyệt qua `approval_requests` loại `RECOVERY_PLAN` của MOD-01 theo SOD-02 (`plan_approvals` bản trước đã Deprecated — D10) | `REJECTED` → quay lại bước 2 |
| 4 | Thực thi: hold `RECOVERY` cho ghế thay thế (ghế `RECOVERY_HOLD`), gửi `recovery_offers` | Plan `FAILED` → nhả hold `RECOVERY` (ghế `RECOVERY_HOLD → AVAILABLE`) |
| 5 | Khách `ACCEPTED` → vé cũ `VOIDED`, vé mới `ISSUED` | — |
| 6 | Khách `DECLINED`/`EXPIRED` → hành động mặc định đã duyệt (mặc định hoàn tiền) | Nhả hold `RECOVERY` của khách đó |
| 7 | Bồi thường vượt ngưỡng / nâng hạng miễn phí | Phê duyệt `RECOVERY_PLAN` (D9); bồi thường phát hiện khi điều tra MOD-20 đi qua `ttm.compensation.proposed` + phê duyệt `TTM_COMPENSATION` (D1) |

Saga recovery bảo toàn INV-011: không đổi ghế khi chưa có chấp nhận hoặc hành động mặc định đã công bố + phê duyệt.

### 4.4. Saga chuyển nhượng có phí (điều phối: TKT; chính sách: MOD-10 `TransferPolicyService`, D5)

| Bước | Hành động | Bù trừ |
|---|---|---|
| 1 | Người gửi yêu cầu: vé `LOCKED` (`TRANSFER`), phí giữ bằng `wallet_holds` (MOD-08, D6) | Hết hạn/người nhận từ chối → vé `ISSUED`, nhả wallet hold |
| 2 | Người nhận chấp nhận: capture phí | Capture lỗi → retry idempotent |
| 3 | Vé cũ `VOIDED`, vé mới `ISSUED` cho người nhận, `ticket_ownerships` | Retry idempotent |

Tặng miễn phí: phí 0, không tạo wallet hold.

## 5. Ánh xạ invariant → cơ chế

| INV | Cơ chế chính | Cơ chế dự phòng | Kiểm chứng (dự kiến) |
|---|---|---|---|
| INV-001 | Conditional UPDATE có thứ tự + `SKIP LOCKED` ([concurrency-strategy.md §2](concurrency-strategy.md#2-c1c2--giữ-ghế)) | `CHECK` status/hold_id; partial unique trên hold item đang hiệu lực | PoC-01, test đồng thời |
| INV-002 | TKT phát hành trong transaction có `processed_events` | Partial unique `tickets(performance_seat_id) WHERE status IN ('ISSUED','LOCKED','CHECKED_IN')` | Test giao event trùng |
| INV-003 | Hàm domain tạo entry luôn cân bằng | Trigger/constraint kiểm tra Σ Nợ = Σ Có; DB role chỉ INSERT | Test property-based |
| INV-004 | Idempotency-Key + unique `payments(provider, provider_ref)` + inbox `(provider, event_id)`; đơn tổng tiền 0 không có payment (D7) | Partial unique `payments(order_id) WHERE status='SUCCEEDED'` và `WHERE status='PENDING'` | PoC-02 |
| INV-005 | Khóa dòng `payments` khi duyệt refund, cộng `refunded_amount` cùng transaction | `CHECK refunded_amount BETWEEN 0 AND amount`; partial unique `refund_items(order_item_id) WHERE active` | Test hoàn tiền đồng thời |
| INV-006 | Conditional UPDATE `tickets` | Partial unique `checkins(ticket_id) WHERE result='ACCEPTED'` | Test hai cổng quét cùng lúc |
| INV-007 | `tickets.owner_user_id NOT NULL`, đổi chủ trong một transaction với `ticket_ownerships` | — | Test chuyển nhượng |
| INV-008 | Domain từ chối sửa version `PUBLISHED` | Trigger chặn UPDATE | Test API sửa map đã publish |
| INV-009 | Hệ quả INV-001 (ghế có số); bộ đếm có điều kiện trên `performance_zone_inventories` (khu đứng) | Job đối soát số ghế theo tier | Test vượt sức chứa |
| INV-010 | Server tính lại tổng tiền từ `price_locks`, không tin client | CHECK đẳng thức `total_amount = subtotal_amount - discount_amount + fee_amount`, các cột ≥ 0 (`orders`, `order_items`) | Test client gửi giá giả |
| INV-011 | Saga recovery chỉ đổi ghế sau `ACCEPTED` hoặc hành động mặc định đã duyệt | Audit mọi `ticket.ticket.voided` có `recoveryPlanId` | Test thực thi plan chưa duyệt |
| INV-012 | Schema `sim`/`lab` + DB role tách ([ADR-010](../18-decisions/ADR-010-simulation-data-isolation.md)) | `environment` trong envelope | Test quyền DB role |
| INV-013 | DB role chỉ INSERT/SELECT trên `audit_logs`, `domain_events` | Trigger chặn UPDATE/DELETE | Test quyền |
| INV-014 | Domain kiểm tra mọi ghế cùng `performance_id` | FK tổ hợp `order_items(order_id, performance_id)`, `seat_hold_items(hold_id, performance_id)` ([constraints INV-014](../09-database/constraints.md#inv-014--một-đơn-một-suất-diễn)) | Test đơn trộn suất diễn |
| INV-015 | Khóa dòng ví + kiểm tra số dư trong transaction PAY | `CHECK` số dư ≥ 0 trừ tài khoản hệ thống | Test chi vượt số dư |

## 6. Đối soát (reconciliation)

Vì nhất quán giữa module là eventual, job đối soát định kỳ (worker) phát hiện lệch và cảnh báo Operator — **không tự sửa**, mọi chỉnh sửa qua compensation MOD-20 (SOD-06):
- Ghế `SOLD` không có vé hợp lệ (INV-002) hoặc đơn `PAID` chưa có vé sau N phút.
- Payment `SUCCEEDED` nhưng đơn `EXPIRED` chưa có refund.
- Hold `PAYMENT_PENDING` quá `expires_at + payment.grace_seconds`.
- Outbox message chưa gửi quá ngưỡng ([failure-handling.md](failure-handling.md)).
- `pricing_usage_counters` lệch tổng `voucher_redemptions` (mỗi giờ, MOD-07).
- Bộ đếm khu đứng lệch tổng hold/đơn hiệu lực (MOD-04 FEAT-BKG-020).
- Đối tượng còn `PENDING_APPROVAL` trong khi `approval_requests` đã có quyết định (consumer bị kẹt).

Bộ đếm kiểm tra tính đúng (ví dụ số ghế bán trùng phải bằng 0) do MOD-13 đo trong load test — [benchmark-strategy.md](../11-algorithms/benchmark-strategy.md).

## 7. Quyết định còn mở

| ID | Nội dung | Trạng thái |
|---|---|---|
| DM-OPEN-01 | INV-002 khi TKT thu hồi/phát hành lại vé: (a) outbox + job đối soát (eventual vài giây — đề xuất của §3, 07-workflows); (b) TKT gọi port của BKG trong **cùng** transaction (đề xuất của MOD-09) | **Còn mở** — chốt sau PoC-01/02 ([domain-model §7](domain-model.md#mâu-thuẫn-còn-mở)) |
| DM-OPEN-02 | Thời điểm thu hồi vé vs trả ghế khi hoàn tiền: MOD-09 thu hồi khi refund `APPROVED`, MOD-04 trả ghế khi `payment.refund.succeeded` — khoảng giữa vé `REVOKED` nhưng ghế còn `SOLD` | **Đã chốt 21/12/2026 — phương án A** (D8): giữ thứ tự trên, chỉ trả ghế sau `succeeded`. Job đối soát §6 loại trừ ghế có refund `APPROVED`/`PROCESSING` để không báo nhầm vi phạm INV-002 |
| SOD-02 recompute | RCV tính lại phương án trong giới hạn đã duyệt có cần duyệt lại không | **Còn mở** — chờ người dùng/PO (D17) |

## Bảng chuyển trạng thái liên module

Bảng này xác định điểm bàn giao. Xem [domain-model §3](domain-model.md) và bảng từng module để biết đầy đủ các cạnh được phép. Chủ dữ liệu là module ghi trong cột Actor qua PostgreSQL. Snapshot, bộ nhớ đệm và thông báo chỉ phục vụ đọc. Các mốc tạm thời phải có cách thoát ở [ma trận lỗi](concurrency-strategy.md).

| Entity | Current State | Action | Next State | Actor | Guard | Side Effects |
|---|---|---|---|---|---|---|
| Event | PUBLISHED hoặc SALES_CLOSED | Đợt mở | ON_SALE | EVT scheduler | D20, có suất mở, trước khi diễn | Ghi cùng TX suất, phát thay đổi khi đổi trạng thái |
| Performance | SCHEDULED | Mở bán | ON_SALE | EVT | Đúng lịch, phiên bản và điều kiện bán | Kích hoạt tồn, không cho giữ nếu chưa sẵn sàng |
| Seat Inventory | AVAILABLE | Giữ nhóm | HELD | BKG theo Customer | Đủ mọi ghế đúng suất | Hold và giá, nếu thiếu rollback |
| Seat Hold | ACTIVE | Bắt đầu trả | PAYMENT_PENDING | BKG theo PAY | H2, giờ sau khóa nhỏ hơn hạn | Đặt deadline, chuyển ghế và cập nhật đơn |
| Booking | Hold có hiệu lực | Checkout | Đơn PENDING_PAYMENT | BKG | Chủ hợp lệ, một suất, giá máy chủ | Booking là chuỗi thao tác, không tạo thêm bảng trạng thái |
| Payment | PENDING | Xác nhận thu | SUCCEEDED | PAY | Xác thực nguồn, đúng số tiền, chưa ghi thành công | Journal cân bằng và outbox, xử lý muộn theo WF14 |
| Order | PENDING_PAYMENT | Xác nhận đủ tiền hoặc tổng 0 | PAID | BKG | Quyền trên item, hạn và payment hợp lệ nếu cần | SOLD hoặc tăng sold_qty, booking.order.paid |
| Ticket | Chưa phát | Nhận event | ISSUED | TKT | Item còn quyền, không vé hợp lệ khác, không bị chặn phát | Ownership, thông báo, đối soát WF15 |
| Check-in | Ticket ISSUED | Quét online | Ticket CHECKED_IN | Staff qua TKT | Đúng cổng, thời gian, phiên bản, chưa dùng | Ghi ACCEPTED cùng TX, từ chối lần tiếp theo |
| Refund | APPROVED | Chi | PROCESSING | PAY worker | Xác nhận theo WF16 với item vé, xác minh không có quyền vé với WF14 | Tra lại khi timeout, FAILED retry có giới hạn, SUCCEEDED cập nhật đúng item |

**Phân biệt lệnh với sự kiện.** [WF14](../07-workflows/wf14-late-payment-after-hold-expiry.md) dùng command RefundLatePayment sau commit. Đối soát không phát payment.payment.orphaned cho đơn đã hết hạn. [WF15](../07-workflows/wf15-paid-without-ticket.md) chỉ bồi hoàn item thiếu của đơn đã PAID có khoản thu, theo hạn tuyệt đối do PAY quản lý. Khi hoàn gián đoạn, [WF16](../07-workflows/wf16-order-cancellation-refund.md) yêu cầu chặn chi nếu thiếu bằng chứng, giữ quyền trên tồn cho tới khi có đủ điều kiện trả. DM-OPEN-01/02 còn chờ chốt. R5 phải phân biệt item đang hoàn với vé chưa phát.

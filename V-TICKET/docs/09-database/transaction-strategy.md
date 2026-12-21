# Transaction Strategy — V-TICKET 2.0

> Isolation level, ranh giới transaction theo use case, thứ tự khóa chống deadlock, timeout và retry ở tầng PostgreSQL.
> Trạng thái: **Accepted một phần (21/12/2026)**. Phần `withTransaction` ở §5 — retry `40001`/`40P01`, `SET LOCAL lock_timeout`/`statement_timeout`, timeout lấy kết nối từ pool — là phần transaction của [ADR-020](../18-decisions/ADR-020-express-authorization-cross-cutting.md), đã có code ([postgres.ts](../../Backend/src/shared/infrastructure/database/postgres.ts)) và test deadlock thật. Phần còn lại (thứ tự khóa §3, đồng hồ `clock_timestamp()` §1, ranh giới transaction §2, ngoại lệ §4) vẫn **Proposed**, chờ PoC-01 (concurrency); PoC-02 đã gộp vào TASK-088a (idempotency). Nguyên tắc nhất quán cấp hệ thống: [consistency-strategy.md](../08-system-design/consistency-strategy.md) (strong trong một module, eventual giữa module qua outbox + saga). Cơ chế tranh chấp: [concurrency-strategy.md](../08-system-design/concurrency-strategy.md).

## 1. Isolation level

| Mức | Dùng cho | Lý do |
|---|---|---|
| `READ COMMITTED` (mặc định) | Mọi transaction ghi nghiệp vụ: hold, đơn, thanh toán, hoàn tiền, check-in, recovery, resale | Kết hợp **UPDATE có điều kiện** (`WHERE status = :expected`) và khóa dòng tường minh: khi gặp dòng bị khóa, PostgreSQL chờ rồi đánh giá lại `WHERE` trên phiên bản mới nhất → bên thua thấy 0 dòng và trả 409, không cần retry hàng loạt |
| `REPEATABLE READ READ ONLY` | Snapshot nhất quán để đọc nhiều bảng: đóng batch GSO (T2), snapshot FRG, tạo scenario TWN, báo cáo | Thấy một thời điểm duy nhất, không giữ khóa ghi; có thể chạy trên replica khi có |
| `SERIALIZABLE` | **Không** dùng cho đường giữ ghế | Dưới tranh chấp "10.000 người một ghế" (mục tiêu nghiên cứu) sinh bão serialization failure + retry; tính đúng đã có từ conditional UPDATE + constraint |

Advisory lock chỉ dùng cho tài nguyên **không phải dòng dữ liệu**: lịch suất diễn theo venue (`pg_advisory_xact_lock(hashtext(venue_id))` — MOD-02), đếm tối thiểu 2 Super Admin (MOD-01), leader của broadcaster WebSocket (MOD-04), tính lại giá động theo performance (MOD-07). Không dùng advisory lock thay khóa ghế ([concurrency-strategy §2 O4](../08-system-design/concurrency-strategy.md#2-c1c2--giữ-ghế)).

**Đồng hồ quyết định:** mọi quyết định cấp hoặc chuyển đổi hold (tạo hold, `beginPayment`, H3/H4) dùng `decision_at = clock_timestamp()` lấy **sau** khi đã có khóa; `now()` (giờ bắt đầu transaction) chỉ chấp nhận cho kiểm tra hết hạn lười phía đọc, vì nó bảo thủ: coi hold còn hiệu lực lâu hơn một chút và không bao giờ cấp hold mới.

## 2. Ranh giới transaction theo use case

Ký hiệu: **[TX]** = một transaction PostgreSQL; `→` giữa hai [TX] = hai transaction nối bằng event/saga (eventual). Mọi [TX] ghi nghiệp vụ đều INSERT `kernel.domain_events` + `kernel.outbox_messages` trong chính nó (ADR-007, Proposed).

### 2.1. Giữ ghế (MOD-04 T1, API-BKG-003)

```
[TX booking] SET LOCAL lock_timeout='2s', statement_timeout='5s'
  1. INSERT idempotency_records (IN_PROGRESS) ON CONFLICT DO NOTHING      -- trùng: trả kết quả cũ
  2. (WRM) xác minh admission token — đọc, không khóa
  3. INSERT seat_holds ($h, expires_at = clock_timestamp() + ttl)         -- trước bước 4: FK performance_seats.hold_id
     (nếu ghế yêu cầu đang thuộc hold quá hạn) ExpireHold tại chỗ, khóa SKIP LOCKED  -- concurrency-strategy §4 S3
  4. WITH c AS (SELECT id FROM performance_seats
                WHERE performance_id=$p AND id = ANY($ids) AND status='AVAILABLE'
                ORDER BY id FOR NO KEY UPDATE SKIP LOCKED)
     UPDATE performance_seats s SET status='HELD', hold_id=$h, version=version+1
     FROM c WHERE s.id=c.id AND s.status='AVAILABLE' RETURNING s.id;     -- < n dòng → ROLLBACK, 409 BKG_SEAT_UNAVAILABLE
     INSERT seat_hold_items
  5. (FAE, Phase 4) reserve quota_buckets + purchase_allowance_usages
     (PRC, lát cắt Phase 2) INSERT price_locks (+ pricing_usage_counters Early Bird)  -- ngoại lệ §4
  6. INSERT domain_events, outbox_messages (booking.hold.created)
  7. UPDATE idempotency_records → COMPLETED + response
COMMIT
```

Số ghế (≤ `order.max_tickets` = 6) và quyền kiểm ở domain **trước** khi mở transaction. Tổng thời gian giữ khóa ghế mục tiêu: vài mili-giây (chưa đo).

### 2.2. Tạo đơn và thanh toán (saga checkout, điều phối BKG)

| Bước | Transaction | Bảng ghi | Khóa |
|---|---|---|---|
| Tạo đơn (T3, API-BKG-009) | [TX booking] | `idempotency_records`, `orders`, `order_items` (giá tính lại từ `price_locks`), `outbox` | `seat_holds FOR UPDATE` |
| Bắt đầu thanh toán (T4, API-BKG-022) | [TX booking] | `seat_holds` `ACTIVE→PAYMENT_PENDING` và ghế `HELD→PAYMENT_PENDING` khi `expires_at > decision_at` (`decision_at = clock_timestamp()` lấy **sau** khi có khóa — không dùng `now()` vì là giờ đầu transaction), ghi `payment_deadline_at = expires_at + grace`, `orders.expires_at` | `orders` → `seat_holds` → `performance_seats`; thất bại → 409 `BKG_HOLD_EXPIRED` ([concurrency-strategy §4](../08-system-design/concurrency-strategy.md#4-c4--hold-hết-hạn-vs-thanh-toán)) |
| Ghi nhận thanh toán ví (PAY TX-1) | [TX payment] | `wallets`, `ledger_accounts` (`balance_cached`), `journal_entries`, `ledger_postings`, `payments` → `SUCCEEDED`, `idempotency_records`, `outbox` (`payment.payment.succeeded`) | `payments` → `wallets` → `ledger_accounts` (id tăng) |
| Callback provider mô phỏng (PAY TX-2) | [TX payment] | `payments`, `payment_attempts`, entry + postings, `outbox` | `payments FOR UPDATE` |
| Xác nhận đơn (T5) | → [TX booking] consumer | `processed_events`, `orders` → `PAID`, `order_items` → `CONFIRMED`, `performance_seats` → `SOLD`, `seat_holds` → `CONVERTED`, `outbox` (`booking.order.paid`, `booking.hold.converted`) | `orders` → `seat_holds` → `performance_seats` |
| Phát hành vé | → [TX ticketing] consumer | `processed_events`, `tickets`, `ticket_ownerships`, `outbox` (`ticket.ticket.issued`) | Partial unique INV-002 |

**Không bao giờ** gọi provider thanh toán khi đang giữ khóa `performance_seats` ([consistency-strategy §1](../08-system-design/consistency-strategy.md#1-mô-hình-nhất-quán) quy tắc 3). Thanh toán thành công **muộn** (đơn đã `EXPIRED`, ghế đã bán cho người khác) → BKG không cấp ghế, ghi `order_anomalies` loại `LATE_PAYMENT` và ghi lệnh RefundLatePayment qua outbox cho PAY sau commit (idempotent) → PAY tạo refund tự động `REQUESTED → APPROVED` (WF-GEN-014).

**Đơn 0 đồng (D7):** xác nhận checkout (T11) chuyển đơn `PENDING_PAYMENT → PAID`, ghế `HELD → SOLD` (hoặc `RESERVED → SOLD` cho vé mời — T12) trong **một** [TX booking], không có bước PAY; vé phát hành như đơn thường qua `booking.order.paid`.

### 2.3. Hoàn tiền (MOD-08 TX-3, TX-4)

| Bước | Transaction | Nội dung |
|---|---|---|
| Yêu cầu | [TX payment] | INSERT `refunds` (`REQUESTED`/`PENDING_APPROVAL`), `refund_items`, `outbox` (`payment.refund.requested`) |
| Duyệt (SOD-01) | [TX payment] | `payments FOR UPDATE` → kiểm `refunded_amount + amount ≤ amount` (INV-005) → `refunds` `APPROVED` → cộng `payments.refunded_amount` → bút toán `REFUND_APPROVE` → `outbox` (`payment.refund.approved`) |
| Thực hiện | [TX payment] (job, retry ≤ 5 lần) | `PROCESSING → SUCCEEDED/FAILED`, bút toán settle, `outbox` (`payment.refund.succeeded`) |
| Lô hoàn tiền | Phê duyệt `REFUND_BATCH` 2 cấp qua `approval_requests` (§2.7) → [TX payment] mỗi **chunk ≤ 200** refund + checkpoint `refund_batches` | Mục tiêu nghiên cứu 10.000 giao dịch/lô → ~50 chunk; crash giữa chừng tiếp tục từ checkpoint |
| Phía vé | → [TX ticketing] consumer `payment.refund.approved` | Vé `REVOKED` (MOD-09) |
| Phía ghế | → [TX booking] consumer `payment.refund.succeeded` | Ghế `SOLD → AVAILABLE` hoặc `BLOCKED/WITHHELD_AFTER_REFUND` theo `refund_returns_inventory`; `orders` → `PARTIALLY_REFUNDED`/`REFUNDED` |

Khoảng giữa "vé `REVOKED`" và "ghế còn `SOLD`" là **DM-OPEN-02**, đã chốt phương án A (§6).

### 2.4. Check-in (MOD-09)

```
[TX ticketing] SET LOCAL lock_timeout='1s'
  SELECT result FROM checkins WHERE scan_id=$s;                      -- đã có → trả kết quả đã lưu, dừng
  UPDATE tickets SET status='CHECKED_IN', checked_in_at=now(), version=version+1
   WHERE id=$t AND status='ISSUED' AND performance_id=$p;           -- 0 dòng → đọc lý do (đã check-in / LOCKED / REVOKED)
  INSERT checkins(result='ACCEPTED' | 'REJECTED_ALREADY_CHECKED_IN' | 'REJECTED_<lý do>', gate_id, received_at, scan_id)
  INSERT outbox (ticket.ticket.checked_in)                          -- chỉ khi ACCEPTED
COMMIT
```

Giá trị `result` theo [MOD-09 data-model §2.3](../06-modules/09-ticket-checkin/data-model.md#23-checkins-append-only). `scan_id` unique: bản gửi lại song song gặp `23505` → đọc lại theo `scan_id` và trả kết quả bên trước. Partial unique `checkins(ticket_id) WHERE result='ACCEPTED'` là lưới an toàn INV-006 khi hai cổng quét cùng mili-giây ([concurrency-strategy §6](../08-system-design/concurrency-strategy.md#6-c6--check-in-quét-trùng)).

### 2.5. Thực thi phương án phục hồi (MOD-12)

| Bước | Transaction | Ghi chú |
|---|---|---|
| Xác nhận sự cố | [TX recovery] UPDATE `incidents` + `outbox` → lệnh khóa ghế tới BKG | BKG khóa ghế `SOLD → BLOCKED/INCIDENT` trong [TX booking] riêng (T7, ≤ 1.000 ghế/transaction) |
| Trình duyệt | [TX booking] tạo hold `RECOVERY` qua API-BKG-020 (all-or-nothing) → [TX recovery] plan `SIMULATED → PENDING_APPROVAL` | Hold trước, đổi trạng thái plan sau; lỗi bước 2 → nhả hold (idempotent theo `requestId`) |
| Duyệt (SOD-02) | [TX identity] quyết định `approval_requests` loại `RECOVERY_PLAN` (§2.7) → [TX recovery] consumer `identity.approval.approved`: `processed_events` + `recovery_plans FOR UPDATE` `PENDING_APPROVAL → APPROVED` | `plan_approvals` Deprecated (ADR-014) |
| Thực thi | [TX recovery] mỗi **500 offer**/transaction: UPDATE plan, incident, INSERT `recovery_offers` + `outbox` (`recovery.offer.sent`) | Tái phân bổ 500–5.000 ghế (mục tiêu nghiên cứu) → 1–10 transaction; tiến độ đẩy qua WS `recovery.execution_progress` |
| Khách phản hồi | [TX recovery] conditional UPDATE offer `OFFERED → ACCEPTED` + `affected_bookings` + `outbox` | Saga: → [TX booking] `convertRecoveryHold` (hold `RECOVERY` `ACTIVE → CONVERTED` không qua thanh toán) → [TX ticketing] vé cũ `VOIDED`, vé mới `ISSUED` |

INV-011: không có bước nào đổi ghế trước `ACCEPTED` hoặc hành động mặc định đã duyệt khi offer `EXPIRED`.

### 2.6. Hoán đổi vé bán lại (MOD-10 saga, Phase 4)

| Bước | Transaction |
|---|---|
| Niêm yết | [TX ticketing-RSL] INSERT listing + khóa vé `ISSUED → LOCKED` (TKT service, cùng schema) + `outbox` + idempotency |
| Đặt mua | [TX RSL] conditional UPDATE listing `ACTIVE → RESERVED` + INSERT `resale_transactions` |
| Thu tiền escrow | [TX payment] bút toán → [TX RSL] `ESCROWED` (idempotent theo key bước) |
| **Swap** | [TX ticketing] (TKT): `tickets FOR UPDATE` → vé cũ `VOIDED` + đóng ownership → vé mới `ISSUED` cho người mua + ownership mới + `outbox` (`ticket.ticket.voided`, `ticket.ticket.issued`) → [TX RSL] `TRANSFERRED`, listing `SOLD`, `outbox` (`resale.listing.sold`) |
| Giải ngân | [TX payment] bút toán settlement → [TX RSL] `SETTLED` |

Ghế (`performance_seats`) **không đổi** khi bán lại: vẫn `SOLD`, chỉ vé hợp lệ của ghế đổi từ vé cũ sang vé mới trong **một** [TX ticketing] → INV-002 không bị hở.

### 2.7. Phê duyệt qua engine chung (MOD-01, đặc tả v2)

| Bước | Transaction | Ghi chú |
|---|---|---|
| Gửi duyệt | [TX module sở hữu] đối tượng → `PENDING_APPROVAL` + INSERT `approval_requests` + `approval_steps` cấp 1 (gọi `ApprovalService` in-process với `tx`) + outbox `identity.approval.requested` | Partial unique `(subject_type, subject_id) WHERE status='PENDING'` chặn gửi trùng; ngoại lệ xuyên module §4 |
| Quyết định một bước | [TX identity] `approval_requests FOR UPDATE` → kiểm người duyệt ≠ người yêu cầu (và ≠ người duyệt cấp trước) → step `decision` + request `current_level`/`status` + outbox + `audit_logs` (kèm `correlation_id`) | Người duyệt thứ hai đồng thời nhận 409 (`ACC_APPROVAL_NOT_PENDING`) |
| Áp kết quả | → [TX module sở hữu] consumer `identity.approval.approved/rejected`: `processed_events` + conditional UPDATE đối tượng `WHERE status='PENDING_APPROVAL' AND approval_request_id = :id` | Idempotent; đối tượng của chính ACC (tổ chức, role) cập nhật trong cùng [TX identity] |

Áp dụng cho mọi loại trong registry ([domain-model §3.14](../08-system-design/domain-model.md#314-approval-request-approval_requests--mod-01)). `MANUAL_APPROVAL` của GSO là bước xác nhận vận hành trong lô phân bổ, chạy trong transaction của GSO, không qua engine (D10).

## 3. Thứ tự khóa chống deadlock

Mọi transaction lấy khóa theo **thứ tự toàn cục** dưới đây; trong cùng bảng theo `id` tăng dần.

| Thứ tự | Bảng | Nguồn |
|---|---|---|
| 1 | `kernel.idempotency_records` (INSERT unique, qua `IdempotencyService`) | Shared Kernel |
| 2 | `orders` | MOD-04 |
| 3 | `seat_holds` | MOD-04 |
| 4 | `performance_seats` (id tăng dần, `SKIP LOCKED` khi giữ ghế) | MOD-04, ADR-012 |
| 5 | `quota_buckets` → `purchase_allowance_usages` | MOD-16 (trong transaction hold) |
| 6 | `pricing_usage_counters` (dòng PROMOTION → dòng VOUCHER) → `voucher_redemptions`, `price_locks` | MOD-07 (trong transaction hold/đơn); `promotions`/`vouchers` (MOD-02) chỉ đọc, không khóa (D18) |
| 7 | `payments` → `wallets` → `ledger_accounts` (id tăng) | MOD-08 |
| 8 | `tickets` (id tăng) → (port BKG) `performance_seats` | MOD-09, chỉ khi DM-OPEN-01 chọn phương án (b) |

Rủi ro đã thấy: nếu DM-OPEN-01 chọn (b), transaction TKT khóa `tickets` rồi `performance_seats` trong khi T5 của BKG khóa `performance_seats` (không khóa `tickets`) → **không** tạo chu trình; nhưng nếu sau này BKG cần đọc khóa `tickets` trong T5 thì vi phạm thứ tự — cấm. Mọi job hàng loạt (expire hold, block ghế, refund chunk) xử lý theo lô nhỏ, mỗi lô một transaction, sắp xếp `id` tăng.

**Ngoại lệ được phép — tạo hold (§2.1 bước 3):** transaction tạo hold INSERT dòng `seat_holds` mới của chính nó trước, rồi có thể chạy ExpireHold tại chỗ cho hold quá hạn của **khách khác**, khóa `orders` → `seat_holds` → `performance_seats` của hold đó **chỉ bằng `SKIP LOCKED`** (không bao giờ chờ). Không thể deadlock: dòng mới chưa commit nên transaction khác không thấy để chờ nó, và phía này không chờ ai.

Sweeper hold (T6) **không** được `SELECT … FROM seat_holds … FOR UPDATE` cả lô rồi mới khóa `orders`: như vậy là `seat_holds` → `orders`, ngược với T3/T4/T5 (`orders` → `seat_holds`) và có thể deadlock. Cách đúng: đọc ứng viên không khóa, rồi mỗi hold một transaction khóa `orders` → `seat_holds` → `performance_seats` bằng `SKIP LOCKED` ([concurrency-strategy §4 S3](../08-system-design/concurrency-strategy.md#kịch-bản-s3--hold-hết-hạn-đồng-hồ-lazy-check-sweeper-đua-với-thanh-toán-restart)). Mức khóa dòng ghế dùng `FOR NO KEY UPDATE` (đủ cho `UPDATE`, không chặn kiểm tra FK `KEY SHARE`).

## 4. Ngoại lệ transaction xuyên module

Quy tắc chung: một transaction chỉ ghi bảng của **một** module. Các ngoại lệ dưới đây được chấp nhận có chủ đích vì cần atomic với việc giữ ghế; code ghi bảng vẫn thuộc module sở hữu (gọi service in-process truyền `tx`).

| Ngoại lệ | Module điều phối transaction | Module được gọi | Lý do | Trạng thái |
|---|---|---|---|---|
| Khóa giá khi giữ ghế (`price_locks`) | BKG | PRC | INV-010: giá đơn phải tính từ giá đã khóa đúng lúc giữ ghế | Proposed (MOD-07 D-PRC-02) |
| Áp voucher khi tạo đơn (`pricing_usage_counters`, `voucher_redemptions`) | BKG | PRC | Lượt voucher cuối (C5) phải gắn đúng đơn | Proposed (lát cắt Phase 2) |
| Reserve/release quota và hạn mức mua (`quota_buckets`, `purchase_allowance_usages`) | BKG | FAE | Quota/hạn mức và ghế phải cùng thành công/thất bại | Proposed (Phase 4) |
| Khóa vé khi niêm yết bán lại | RSL | TKT | Cùng schema `ticketing` | Proposed (Phase 4) |
| Tạo yêu cầu phê duyệt cùng lúc đổi trạng thái đối tượng | Module sở hữu đối tượng (EVT, MAP, PRC, PAY, RCV…) | ACC (`ApprovalService`) | Đối tượng → `PENDING_APPROVAL` và `approval_requests` phải cùng tồn tại | Proposed (§2.7) |
| Thu hồi/cấp lại vé + cập nhật ghế | TKT | BKG | DM-OPEN-01 phương án (b) | **Chưa chốt** |

Hệ quả: các ngoại lệ này làm hai module khó tách service sau này — ghi nhận như nợ kiến trúc trong [ADR-001](../18-decisions/ADR-001-modular-monolith.md).

## 5. Timeout, retry và idempotency

| Tham số | Giá trị (mặc định trong code; hiệu chỉnh theo PoC-01) | Phạm vi |
|---|---|---|
| `lock_timeout` | 2 s (hold, đơn — MOD-04 T1); 1 s (check-in) | `SET LOCAL` trong transaction |
| `statement_timeout` | 5 s (đường khách hàng); 60 s (job hàng loạt theo lô) | `SET LOCAL` |
| `idle_in_transaction_session_timeout` | 10 s | Role `vticket_app` — chặn transaction treo giữ khóa ghế |
| Retry serialization failure / deadlock | Tối đa 3 lần, backoff 20–100 ms có jitter, chạy lại **toàn bộ** transaction | Backend ([error-handling §4](../13-engineering/error-handling.md#4-retry)) |
| Timeout lấy kết nối từ pool | 5 s (`connectionTimeoutMillis` của `createPool`) | Backend; hết hạn thì lỗi, không chờ vô hạn |
| Không retry | 409 `BKG_SEAT_UNAVAILABLE` | Retry chỉ tăng tranh chấp |

**Phần Accepted (ADR-020, 21/12/2026)** là cơ chế `withTransaction`; giá trị mặc định hiện cố định trong code là `lock_timeout` 2 s, `statement_timeout` 5 s, tối đa 3 lần chạy lại, backoff 20–100 ms có jitter, timeout pool 5 s; `idle_in_transaction_session_timeout` 10 s do migration runner đặt cho role app. Mức 1 s (check-in) và 60 s (job theo lô) truyền qua tùy chọn của `withTransaction`, chưa có caller. Lỗi `55P03` (lock_timeout) và `57014` (statement_timeout) không retry. Hiệu chỉnh số liệu sau PoC-01 không đổi cơ chế nhưng phải ghi lại ở ADR-020.

### 5.1. Bản ghi idempotency: một hay hai transaction?

| Kiểu | Cách làm | Khi request trùng đến lúc request đầu đang chạy | Dùng cho |
|---|---|---|---|
| Một transaction | INSERT `IN_PROGRESS` + nghiệp vụ + `COMPLETED` cùng commit | Request thứ hai **chờ** khóa unique tới khi request đầu commit (≤ `lock_timeout`) rồi nhận response đã lưu; nếu request đầu lỗi 5xx, bản ghi rollback và request sau xử lý lại | Hold, tạo đơn (ngắn, chỉ chạm DB) |
| Hai transaction | [TX1] commit `IN_PROGRESS` + `locked_until` (30 s, MOD-04) → gọi ngoài (provider) → [TX2] nghiệp vụ + `COMPLETED` | Request thứ hai nhận ngay `409 GEN_IDEMPOTENCY_IN_PROGRESS` | Thanh toán, hoàn tiền (có lời gọi provider mô phỏng) |

Bản ghi lưu 24 giờ (đề xuất, [error-handling §5](../13-engineering/error-handling.md#5-idempotent-retry--luồng-xử-lý-idempotency-key)) rồi job hằng giờ xóa theo index `(expires_at)`.

## 6. DM-OPEN-01 và DM-OPEN-02

| ID | Câu hỏi | Phương án | Ảnh hưởng tới DB |
|---|---|---|---|
| DM-OPEN-01 | Bảo đảm INV-002 khi TKT thu hồi/phát hành lại vé | (a) Hai transaction + outbox + job đối soát (07-workflows, domain-model §3.4); (b) TKT gọi port BKG trong **cùng** transaction (MOD-09 BR-TKT-027) | (a): chấp nhận cửa sổ vài giây "ghế SOLD không có vé hợp lệ", job đối soát bỏ qua ghế có hold/refund đang xử lý; (b): thêm ngoại lệ §4, thứ tự khóa §3 mục 8 |
| DM-OPEN-02 | Thứ tự thu hồi vé vs trả ghế khi hoàn tiền | MOD-09 thu hồi vé khi refund `APPROVED`; MOD-04 trả ghế khi `payment.refund.succeeded` | Trong khoảng giữa, ghế `SOLD` không có vé hợp lệ → vi phạm tạm INV-002 theo chiều "SOLD ⇒ có vé" |

**DM-OPEN-02 đã chốt 21/12/2026 — phương án A (D8, [consistency-strategy.md](../08-system-design/consistency-strategy.md)):** ghế giữ `SOLD` từ lúc vé `REVOKED` đến khi `payment.refund.succeeded`, sau đó BKG chuyển `SOLD → AVAILABLE` hoặc `SOLD → BLOCKED` theo `refund_returns_inventory` ([WF16](../07-workflows/wf16-order-cancellation-refund.md) bước 7). Không chuyển ghế khi mới `APPROVED`; job đối soát loại trừ ghế có refund `APPROVED`/`PROCESSING`. Đề xuất cũ "`SOLD → BLOCKED` ngay khi APPROVED" không áp dụng.

**Đề xuất tạm của 09-database — DM-OPEN-01 vẫn mở, chờ Product Owner (D17):** chọn (a).

## 7. Kiểm chứng (dự kiến, chưa thực thi)

- PoC-01: N người dùng ảo cùng giữ một ghế → đúng 1 thành công, 0 vi phạm INV-001, 0 deadlock; hai hold chồng lấn một phần (C2) không deadlock nhờ thứ tự `id`.
- PoC-02 (gộp vào TASK-088a): gửi lặp cùng `Idempotency-Key` cho hold/đơn/thanh toán → một kết quả; khác payload → 422.
- Test hold hết hạn đúng lúc thanh toán thành công (C4) và refund đồng thời (C7).
Kế hoạch: [concurrency-testing.md](../14-testing/concurrency-testing.md), [failure-simulation.md](../14-testing/failure-simulation.md).

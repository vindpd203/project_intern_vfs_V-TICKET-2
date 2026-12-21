# Technical Design — MOD-04 Booking Engine

> Tài liệu thiết kế kỹ thuật của module, thay cho `algorithms.md` (module không thuộc nhóm thuật toán). Mọi nội dung là **đề xuất** trừ khi ghi "Đã chốt". Chưa có code, chưa có số đo.
> Liên quan: [concurrency-strategy.md](../../08-system-design/concurrency-strategy.md), [consistency-strategy.md](../../08-system-design/consistency-strategy.md), [event-driven-design.md](../../08-system-design/event-driven-design.md), [transaction-strategy.md](../../09-database/transaction-strategy.md).

## 1. Problem

| # | Bài toán | Ràng buộc |
|---|---|---|
| P1 | Nhiều người cùng giữ một ghế (mục tiêu nghiên cứu: 10.000 request/ghế) | Đúng 1 thắng, 0 bán trùng (INV-001), không treo DB |
| P2 | Hold nhiều ghế | All-or-nothing, không deadlock lan rộng |
| P3 | Retry mạng, double-click | Không tạo hold/đơn trùng |
| P4 | Ghế phải trả về đúng hạn | TTL đúng dù job chậm |
| P5 | Thanh toán sát hạn / về muộn | Không mất tiền oan, không bán trùng (R03) |
| P6 | Mục tiêu 50.000 client đồng thời xem sơ đồ 50.000 ghế | Cập nhật gần thời gian thực, không gửi lại toàn bộ sơ đồ |
| P7 | Crash, mất event, provider lỗi | Tự phục hồi về trạng thái nhất quán |
| P8 | Sửa đơn đồng thời (nhiều tab, hủy ‖ thanh toán, giá đổi khi xác nhận) — đặc tả v2 | Không ghi đè mất dữ liệu, không trạng thái lai |
| P9 | Kho vé dẫn xuất lệch nguồn (bộ đếm khu đứng, ghế trỏ hold đã kết thúc) — đặc tả v2 | Phát hiện và sửa dữ liệu dẫn xuất, không động vào đơn đã bán |
| P10 | Khu đứng (GA) bán theo số lượng — đặc tả v2 | Không vượt sức chứa dưới tải đồng thời |

## 2. Quyết định: đã chốt vs đề xuất

| Hạng mục | Trạng thái | Nguồn |
|---|---|---|
| PostgreSQL là nguồn sự thật trạng thái ghế | **Đã chốt** | D-002 → ADR-002 |
| Modular Monolith; BKG là module TypeScript | **Đã chốt** | D-001 → ADR-001 |
| Conditional UPDATE all-or-nothing trong một transaction | Đề xuất (baseline) | ADR-012, chờ PoC-01 |
| Redis (lock, pub/sub, rate limit, buffer delta) | Đề xuất, có điều kiện | ADR-008, chờ PoC-01 |
| Transactional Outbox + event log | Đề xuất | ADR-007 |
| Idempotency bằng bảng `idempotency_records` | Đề xuất | PoC-02 |
| Grace period 120 giây | Đề xuất — quyết định mở | domain-model §6 |
| Snapshot + delta có `seq` qua WebSocket | Đề xuất | Module này |

## 3. Concurrency control (P1, P2)

### 3.1. Phương án baseline (ADR-012 đề xuất)

```sql
BEGIN;  -- READ COMMITTED
SET LOCAL lock_timeout = '2s';
SET LOCAL statement_timeout = '5s';

INSERT INTO seat_holds (id, performance_id, user_id, hold_type, status, seat_count, expires_at, created_at, created_by)
VALUES (:holdId, :performanceId, :userId, 'CUSTOMER', 'ACTIVE', :n,
        now() + make_interval(secs => :ttlSeconds), now(), :userId);
-- vi phạm partial unique (user_id, performance_id) → 409 BKG_ACTIVE_HOLD_EXISTS

WITH target AS (
  SELECT id FROM performance_seats
  WHERE performance_id = :performanceId AND id = ANY(:seatIds)   -- :seatIds đã sort tăng dần
  ORDER BY id
  FOR NO KEY UPDATE SKIP LOCKED   -- O1b (ADR-012): thứ tự cố định, không chờ; biến thể A′ bỏ SKIP LOCKED
)
UPDATE performance_seats ps
SET status = 'HELD', hold_id = :holdId, version = ps.version + 1,
    status_changed_at = now(), updated_at = now(), updated_by = :userId
FROM target
WHERE ps.id = target.id AND ps.status = 'AVAILABLE'
RETURNING ps.id, ps.version;
-- rowCount < :n → ROLLBACK → 409 BKG_SEAT_UNAVAILABLE (liệt kê ghế thiếu)

INSERT INTO seat_hold_items (id, hold_id, performance_id, performance_seat_id, is_active, created_at) ...;
INSERT INTO outbox_messages (event_type, aggregate_id, payload, ...) VALUES ('booking.hold.created', :holdId, ...);
UPDATE idempotency_records SET status='COMPLETED', response_status=201, response_body=:body WHERE ...;
COMMIT;
```

Vì sao đúng: `seat_holds` được INSERT trước vì FK `performance_seats.hold_id`. Dòng đang bị khóa bị `SKIP LOCKED` bỏ qua → thiếu dòng → ROLLBACK; dòng khóa được thì `UPDATE` kiểm lại `ps.status = 'AVAILABLE'` trên phiên bản mới nhất (READ COMMITTED) → chỉ một transaction cập nhật được. Chứng minh từng bước và timeline: [concurrency-strategy S1/S2](../../08-system-design/concurrency-strategy.md#kịch-bản-s1--hai-khách-cùng-giữ-ghế-a03-phase-3). Partial unique index `seat_hold_items(performance_seat_id) WHERE is_active` và `order_items(performance_seat_id) WHERE status IN ('RESERVED','CONFIRMED')` là **lưới an toàn thứ hai**: nếu logic sai, DB vẫn chặn (lỗi 23505 → 409 + alert P1). Chuỗi tranh chấp: [WF-BKG-002](workflows.md).

Biến thể cần đo trong PoC-01:

| Biến thể | Khác biệt | Kỳ vọng cần kiểm chứng |
|---|---|---|
| A. UPDATE trực tiếp `WHERE id = ANY(:ids) AND status='AVAILABLE'` | Không CTE khóa theo thứ tự | Đơn giản nhất; có thể deadlock khi hai hold nhiều ghế chồng nhau |
| A′. CTE `ORDER BY id FOR NO KEY UPDATE` (câu trên bỏ `SKIP LOCKED`) | Khóa theo thứ tự cố định, chờ khóa | Loại deadlock giữa các hold BKG; không âm tính giả nhưng request thua giữ connection tới `lock_timeout` |
| O1b. Câu ở trên (baseline ADR-012) | A′ + `SKIP LOCKED` | Không chờ; âm tính giả khi bên giữ khóa rollback |
| A″. A′ + pre-check đọc trạng thái trước khi mở transaction | Request vào ghế đã HELD bị từ chối không cần transaction | Giảm tải ghi khi 10.000 request dồn vào ghế hot |
| B. `SELECT … FOR UPDATE NOWAIT` rồi kiểm tra trạng thái | Bên đến sau thất bại ngay (55P03) thay vì chờ | Độ trễ đuôi thấp; tỉ lệ 409 "giả" cao hơn khi ghế được trả ngay sau đó |
| C. Optimistic: `UPDATE … WHERE id=:id AND version=:expected` | Dựa `version` client đọc từ snapshot | Không giữ khóa lâu; client cũ bị từ chối nhiều; dùng chính cho thao tác vận hành (block/unblock có `expectedVersion`) |
| D. Redis lock (`SET NX PX` / Lua all-or-nothing) trước khi ghi DB | Lọc tranh chấp ngoài DB | Giảm khóa DB; thêm nguồn trạng thái thứ hai, thêm chế độ lỗi |

### 3.2. So sánh (định tính — chưa đo)

| Tiêu chí | A′ Conditional UPDATE | B FOR UPDATE NOWAIT | D Redis lock + DB |
|---|---|---|---|
| Đúng đắn (0 bán trùng) | DB bảo đảm | DB bảo đảm | Phụ thuộc DB vẫn kiểm tra `status`; Redis chỉ là bộ lọc |
| Hạ tầng | Chỉ PostgreSQL | Chỉ PostgreSQL | + Redis (ADR-008) |
| Tranh chấp ghế hot | Hàng đợi khóa dòng; giới hạn bởi `lock_timeout` | Thất bại tức thì | Hấp thụ ở Redis |
| Chế độ lỗi | Cạn pool kết nối khi burst | Như A′ nhưng ngắn hơn | Redis down, lock hết hạn trước commit, lệch hai nguồn |
| Độ phức tạp | Thấp | Thấp | Cao |
| Phù hợp ADR-002 | Hoàn toàn | Hoàn toàn | Chỉ khi DB vẫn là nơi quyết định |

**Tiêu chí chọn sau PoC-01:** chọn phương án đơn giản nhất đạt (1) 0 bán trùng ở mọi kịch bản, (2) đúng 1 thắng trong kịch bản 10.000 request/ghế, (3) p95 POST /holds trong ngưỡng đề xuất 300 ms ở tải mục tiêu quy đổi. Chỉ thêm Redis (D) nếu A′/B không đạt (3). Mọi kết quả ghi cấu hình máy (R07).

### 3.3. Kịch bản PoC-01

| Kịch bản | Mô tả | Đo |
|---|---|---|
| K1 Hot seat | 10.000 user ảo → 1 ghế | Số 201 (phải = 1), p95/p99, deadlock, pool wait |
| K2 Chồng chéo | 200 user, hold 2–6 ghế trong 20 ghế | Bán trùng (= 0), deadlock, hold dở dang (= 0) |
| K3 Phân tán | Mục tiêu 50.000 user / 50.000 ghế (quy đổi) | Throughput, p95, CPU DB |
| K4 Lỗi | Kill connection giữa transaction | Ghế mồ côi (= 0) |

### 3.4. Hold hệ thống, khóa ghế

Cùng câu lệnh với `hold_type` khác; khóa ghế dùng `UPDATE … WHERE status='AVAILABLE'` (biến thể A′, lô ≤ 1.000 ghế/transaction).

## 4. Transaction và thứ tự khóa

| Quy tắc | Lý do |
|---|---|
| Thứ tự khóa cố định: `orders` → `seat_holds` → `performance_seats` (theo `id` tăng dần) | Tránh deadlock giữa tạo đơn, hủy, chuyển đổi, sweeper |
| Transaction ngắn, không gọi I/O ngoài (MOD-05, MOD-08) bên trong | Giữ khóa tối thiểu; gọi `verifyAdmission`, hỏi payment **trước** BEGIN |
| Dùng giờ DB. Riêng H2 lấy `decision_at = clock_timestamp()` sau khi có đủ khóa, không lấy giờ đầu TX | Không phụ thuộc đồng hồ app server |
| Outbox cùng transaction | Không mất event, không event "ma" (ADR-007) |
| Sweeper/reconciler: đọc ứng viên không khóa, rồi 1 hold/transaction khóa `orders` → `seat_holds` bằng `SKIP LOCKED` | Nhiều worker song song, không chặn request khách, không đảo thứ tự khóa so với T3/T4/T5 |

## 5. Idempotency (P3, PoC-02)

1. Tính `request_hash = sha256(canonical JSON body)`.
2. `INSERT INTO idempotency_records(scope, user_id, endpoint, idempotency_key, request_hash, status, locked_until, expires_at) VALUES (…,'IN_PROGRESS', now()+30s, now()+24h) ON CONFLICT DO NOTHING RETURNING id`.
3. Không insert được → đọc bản ghi: hash khác → 422 `GEN_IDEMPOTENCY_KEY_REUSED`; `COMPLETED` → trả `response_status/body`; `IN_PROGRESS` và `locked_until > now()` → 409 `GEN_IDEMPOTENCY_IN_PROGRESS` + `Retry-After: 1`; `IN_PROGRESS` quá hạn → chiếm lại (xử lý trước đó đã chết).
4. Xử lý nghiệp vụ; cập nhật `COMPLETED` **trong cùng transaction** nghiệp vụ → không có trạng thái "đã làm nhưng chưa lưu response".
5. Lỗi 4xx nghiệp vụ được lưu như response (retry trả cùng lỗi); lỗi 5xx → xóa bản ghi để cho phép retry.

Lưới an toàn ngoài idempotency: partial unique hold/user/performance và unique `orders.hold_id`.

## 6. Expiry (P4)

```sql
-- Sweeper (mỗi 5 giây, nhiều worker an toàn). Bước 1: đọc ứng viên, KHÔNG khóa
SELECT id FROM seat_holds
WHERE status = 'ACTIVE' AND hold_type IN ('CUSTOMER','ALLOCATION') AND expires_at <= now()  -- RECOVERY: không thu hồi (R8 cảnh báo)
ORDER BY expires_at
LIMIT 500;
-- Bước 2: mỗi id một transaction, đúng thứ tự khóa orders → seat_holds → performance_seats:
--         SELECT id FROM orders WHERE hold_id=:id FOR UPDATE SKIP LOCKED;           -- có đơn mà bị khóa → bỏ qua hold
--         SELECT id FROM seat_holds WHERE id=:id AND status='ACTIVE'
--           AND expires_at <= clock_timestamp() FOR UPDATE SKIP LOCKED;            -- 0 dòng → bỏ qua (đã đổi hoặc đang bị xử lý)
-- mỗi id: UPDATE seat_holds SET status='EXPIRED', end_reason='TTL' WHERE id=:id AND status='ACTIVE';
--         UPDATE performance_seats SET status='AVAILABLE', hold_id=NULL, version=version+1 WHERE hold_id=:id AND status='HELD';  -- chỉ HELD
--         UPDATE performance_zone_inventories SET held_qty = held_qty - :qty, version=version+1 WHERE id=:zoneId;  -- item khu đứng
--         UPDATE seat_hold_items SET is_active=false, released_at=now() WHERE hold_id=:id AND is_active;
--         UPDATE orders/order_items → EXPIRED/VOID; INSERT outbox
```

- **Lazy check:** snapshot tính trạng thái hiệu lực `CASE WHEN s.status='HELD' AND h.status='ACTIVE' AND h.expires_at <= now() THEN 'AVAILABLE' ELSE s.status END`; lệnh ghi gặp hold quá hạn → expire inline trong cùng transaction; tạo hold gặp ghế HELD bởi hold quá hạn → gọi cùng routine `ExpireHold` (khóa `orders` → `seat_holds` → ghế, đều `SKIP LOCKED`) **trước** bước khóa ghế của mình; không lấy được khóa → 409, không chờ. Chi tiết S3: [concurrency-strategy §4](../../08-system-design/concurrency-strategy.md#4-c4--hold-hết-hạn-vs-thanh-toán).
- `hold.expiring`: job nhẹ mỗi 5 giây chọn hold `expires_at` trong (now+55s, now+60s] chưa được nhắc.
- Sweeper **chỉ** thu hồi ghế `HELD` của hold `ACTIVE`. Ghế `PAYMENT_PENDING` không bao giờ bị thu hồi theo `expires_at`; chỉ sau `payment_deadline_at` (grace period): hỏi MOD-08 **ngoài** transaction, rồi chuyển đổi hoặc expire (WF-BKG-003). Ghế `RECOVERY_HOLD` không do sweeper xử lý.

## 7. Thanh toán sát hạn và muộn (P5)

| Thời điểm `succeeded_at` của payment | Trạng thái hold khi event tới | Hành động |
|---|---|---|
| ≤ `payment_deadline_at` | PAYMENT_PENDING | Chuyển đổi (BR-BKG-028) |
| ≤ `payment_deadline_at` | EXPIRED do sweeper chạy trước khi event tới (race) | Nếu mọi ghế vẫn `AVAILABLE`: **không** tự giữ lại (OD-BKG-3) → late payment; tái giữ tự động để giai đoạn sau cân nhắc |
| > `payment_deadline_at` | Bất kỳ | Late payment → ghi outbox, sau commit giao command `RefundLatePayment(paymentId)` cho PAY → MOD-08 refund tự động (saga bù trừ) |

Để giảm race ở dòng 2: sweeper **luôn hỏi MOD-08** trước khi expire hold PAYMENT_PENDING (§6). MOD-08 (ADR-013, provider mô phỏng) phải gửi `succeeded_at` theo thời điểm provider xác nhận.

## 8. Phục hồi giao dịch (P7)

Reconciler mỗi 60 giây + theo yêu cầu (API-BKG-018). Mỗi anomaly xử lý trong transaction riêng, idempotent, có audit.

| Mã | Anomaly (phát hiện bằng truy vấn) | Nguồn sự thật | Hành động tự động |
|---|---|---|---|
| R1 | Đơn `PENDING_PAYMENT`/hold `PAYMENT_PENDING` nhưng payment `SUCCEEDED` trong hạn | MOD-08 | Chuyển đổi như consumer bình thường |
| R2 | Payment `SUCCEEDED` cho đơn `EXPIRED/CANCELLED` mà chưa có refund `LATE_PAYMENT` | MOD-08 | ghi outbox, sau commit giao command `RefundLatePayment(paymentId)` cho PAY (idempotent) |
| R3 | Hold `PAYMENT_PENDING` quá deadline, payment `FAILED/CANCELLED` | MOD-08 | Expire hold + đơn |
| R9 | Hold `PAYMENT_PENDING` mà `payment_id` không có dòng `payments`, hoặc payment đã kết thúc `FAILED/CANCELLED`, sau `payment_deadline_at` (Proposed, ADR-017) | MOD-08 | Trả/hết hạn hold theo H4/H5 (idempotent; dùng cùng guard `payment_id`) |
| R4 | Ghế `HELD` mà `hold_id` trỏ tới hold đã kết thúc | BKG | Trả ghế `AVAILABLE` |
| R5 | Ghế `SOLD`/đơn `PAID` > 10 phút chưa có vé (INV-002) | MOD-09 | Phát lại `booking.order.paid` (MOD-09 idempotent) |
| R6 | `outbox_messages` chưa publish > 60 giây | Outbox | Đánh thức relay, alert |
| R7 | Trạng thái ghế lệch trạng thái hold: ghế `HELD` mà hold `PAYMENT_PENDING`, hoặc ghế `PAYMENT_PENDING` mà hold `ACTIVE` (đặc tả v2) | BKG (`seat_holds`) | Căn ghế theo hold, `version+1`, `booking.seat.status_changed` |
| R8 | Hold `RECOVERY` quá `expires_at` > 15 phút, ghế còn `RECOVERY_HOLD` (đặc tả v2) | MOD-12 | **Không tự trả ghế**; ghi `order_anomalies` `INVARIANT_VIOLATION` (`rule_code = R8`, `order_id` null, chống trùng theo `hold_id` của anomaly đang mở), cảnh báo Operator để MOD-12 kết thúc offer |
| — | Vi phạm invariant (ghế thuộc 2 item active, `total` sai) | — | **Không tự sửa**; ghi `order_anomalies` `INVARIANT_VIOLATION`; alert P1; xử lý bằng giao dịch bù trừ MOD-20 có duyệt |

Anomaly chưa tự sửa được (R2 chờ hoàn tiền, R5 quá 3 lần, R8, vi phạm invariant, I1..I4 chạm đơn đã bán) được ghi vào `order_anomalies` (partial unique `(order_id, category)` khi đang mở → chạy lặp không tạo trùng) để Operator xử lý qua SCR-BKG-010 (FEAT-BKG-028, WF-BKG-014).

Không có quy tắc nào đặt `SOLD` khi không có payment `SUCCEEDED` (BR-BKG-025). Operator chỉ có force-release (API-BKG-019) — không có API sửa trạng thái tùy ý.

## 9. Đồng bộ thời gian thực (P6)

| Thành phần | Thiết kế |
|---|---|
| Nguồn thay đổi | Outbox relay đọc `outbox_messages` (poll mặc định 200 ms, cấu hình được, + `LISTEN/NOTIFY` đánh thức; relay chạy trong process API — Proposed, ADR-018) |
| Broadcaster | Gán `seq` tăng đơn điệu **theo performance** lúc publish; giữ ring buffer 10.000 delta / 5 phút mỗi performance (Phase 2: bộ nhớ 1 instance, leader bằng PostgreSQL advisory lock; scale-out: Redis Streams — OD-BKG-8); mỗi lần khởi động broadcaster sinh `epoch` mới (§19) |
| Gom delta | Cửa sổ 100 ms → 1 message `{fromSeq, toSeq, changes[]}` ≤ 64 KB |
| Snapshot nhất quán | API đọc `currentSeq` **trước** khi query DB → `asOfSeq`; thay đổi xen giữa có thể xuất hiện cả trong snapshot và delta → client áp theo `version` từng ghế nên idempotent, không mất cập nhật |
| Thứ tự | Thứ tự commit có thể khác thứ tự id outbox; client so `version` nên vẫn hội tụ đúng |
| Room | `performance:{id}` (public, không có holdId/userId/`reservedFor`); `performance-ops:{id}` (Organizer/Venue Manager/Operator trong scope, có `reservedFor`, `blockReason`); `user:{userId}` (hold/order cá nhân) |
| Payload | `seat.status_changed` mang 8 trạng thái (BR-BKG-030) + `viewRestricted`; khu đứng phát `zone.availability_changed { performanceId, epoch, seq, zones: [{ zoneInventoryId, available }] }` cùng chuỗi `seq` ([websocket-events](../../10-api/websocket-events.md)) |
| Tải mở bán | Snapshot coalescing (single-flight) + cache 200 ms/performance/section để hấp thụ đợt truy cập lớn (mục tiêu 200.000 lượt truy cập — chưa đo) |
| Fallback | WS lỗi → polling API-BKG-002 mỗi 5 giây |

Ước lượng thiết kế (chưa đo): 1 thay đổi ≈ 40 byte; 100 thay đổi/giây/performance → ~4 KB/giây/client; 50.000 client → ~200 MB/giây egress tổng — lý do bắt buộc gom 100 ms, nén permessage-deflate, và xét Redis pub/sub nhiều gateway.

## 10. Nhiều tab, mất kết nối

- Server là nguồn sự thật; BroadcastChannel/WS chỉ kích hoạt refetch (không mang trạng thái tin cậy).
- Heartbeat 25 giây; reconnect backoff 1s → 30s, jitter ±20%; sau 2 phút chuyển polling.
- Sau reconnect: `seat.subscribe {epoch, lastSeq}` → delta bù / `seat.snapshot_required` (`epoch` khác → `EPOCH_CHANGED`); API-BKG-005 → hold; API-BKG-010 → bước checkout; tính lại offset `serverNow`.
- Tải lại trang / mở lại trình duyệt: client không lưu trạng thái tin cậy cục bộ; khôi phục giỏ và bước checkout hoàn toàn từ server (FEAT-BKG-010, UC-BKG-021).
- Không có release theo disconnect (BR-BKG-020).

## 11. Kiến trúc thành phần

```mermaid
flowchart TB
    subgraph BKG["MOD-04 Booking module (Express)"]
        C1["HoldController / OrderController / OpsController"]
        IDEM["IdempotencyInterceptor"]
        HS["HoldService"]
        OS["OrderService"]
        CS["PaymentConversionHandler"]
        LS["SeatLockStrategy (A′ / B / D)"]
        REPO["Repositories (pg + SQL tham số hóa)"]
        SW["ExpirySweeper job"]
        RC["Reconciler job"]
        BC["SeatBroadcaster"]
    end
    C1 --> IDEM --> HS & OS
    HS --> LS --> REPO
    OS --> REPO
    CS --> REPO
    SW --> REPO
    RC --> REPO
    REPO --> PG[("PostgreSQL: performance_seats, seat_holds, orders, outbox")]
    PG --> RELAY["Outbox relay"] --> BC --> WSG["WS Gateway /ws"]
    RELAY --> BUS["Event bus nội bộ"]
    HS -.-> P1["AdmissionPort (MOD-05)"]
    OS -.-> P2["PricingPort (MOD-02 / MOD-07)"]
    SW & RC -.-> P3["PaymentStatusPort (MOD-08)"]
```

## 12. Error handling

| Lỗi | Ánh xạ |
|---|---|
| Số dòng UPDATE < N | 409 `BKG_SEAT_UNAVAILABLE` |
| 40P01 deadlock | Rollback, 409 `BKG_SEAT_UNAVAILABLE`, metric `bkg_deadlocks_total` |
| 55P03 lock_timeout / NOWAIT | 409 `BKG_SEAT_UNAVAILABLE` |
| 23505 trên partial unique ghế | 409 + **alert P1** (logic lỗi) |
| 23505 trên hold user/performance | 409 `BKG_ACTIVE_HOLD_EXISTS` |
| Pool timeout / DB không sẵn sàng | 503 `BKG_TEMPORARILY_UNAVAILABLE` + `Retry-After` jitter |
| Port ngoài lỗi (MOD-05/07/08/16) | Fail closed (503), không bỏ qua kiểm tra |
| `If-Match` thiếu / lệch `orders.version` | 428 `BKG_PRECONDITION_REQUIRED` / 409 `BKG_ORDER_VERSION_CONFLICT` |
| `pricingVersion` lệch khi checkout | 409 `BKG_PRICE_CHANGED` kèm giá mới |
| UPDATE khu đứng 0 dòng | 409 `BKG_ZONE_SOLD_OUT` |
| Cặp chuyển trạng thái ghế ngoài bảng §3.4 domain-model | 409 `BKG_INVALID_SEAT_TRANSITION` + alert (logic lỗi) |
| Consumer event lỗi | Không ack → retry backoff; > 10 lần → dead-letter + alert |

## 13. Security

- JWT + scope (role-overview §2.4); Customer ngoài scope → 404 chống dò tìm (IDOR).
- Giá luôn tính lại phía server (INV-010); `order_code` ngẫu nhiên, không tuần tự.
- Idempotency key phạm vi theo user → không replay chéo người dùng.
- Rate limit hold (BR-BKG-024) + admission token (MOD-05) chống bot.
- PII người mua che với role nền tảng; xuất CSV có audit.
- Thao tác vận hành bắt buộc `reason` + audit (BR-BKG-027); không API sửa trạng thái tùy ý.
- WS: xác thực handshake; room công khai không chứa định danh người giữ.

## 14. Performance & scalability (mục tiêu — chưa đạt)

| Chỉ tiêu | Mục tiêu đề xuất | Cách kiểm chứng |
|---|---|---|
| POST /holds p95 | ≤ 300 ms ở tải mục tiêu quy đổi | TC-BKG-050 |
| Delta commit → client p95 | ≤ 1 s | TC-BKG-051 |
| Snapshot 50.000 ghế | ≤ 1 MB nén, p95 ≤ 500 ms | TC-BKG-061 |
| Sweeper 5.000 hold cùng giây | ≤ 15 s | TC-BKG-052 |
| Hot seat 10.000 request | Đúng 1 thắng | TC-BKG-032 |

Mở rộng: tách read path (snapshot) sang read replica khi cần (chấp nhận trễ, client sửa bằng delta); partition `performance_seats` theo `performance_id` (hash) nếu số performance lớn; WS gateway scale ngang qua Redis pub/sub (ADR-008).

## 15. Observability

| Loại | Nội dung |
|---|---|
| Metrics | `bkg_hold_requests_total{result}`, `bkg_hold_latency_seconds`, `bkg_seat_conflicts_total`, `bkg_deadlocks_total`, `bkg_unique_violation_total`, `bkg_holds_active`, `bkg_sweeper_lag_seconds`, `bkg_outbox_lag_seconds`, `bkg_ws_connections`, `bkg_ws_delta_latency_seconds`, `bkg_reconcile_anomalies_total{type}`, `bkg_late_payments_total` |
| Alerts | unique violation > 0 (P1); sweeper lag > 30 s; outbox lag > 10 s; R4/R5/R7 > 0 kéo dài 5 phút; R8 > 0; anomaly `OPEN` > 30 phút; lượt phục hồi khởi động > 2 phút; late payments tăng đột biến |
| Logs | JSON có `traceId`, `userId` (hash), `performanceId`, `holdId`, `orderId`, `idempotencyKey` |
| Tracing | OpenTelemetry span cho request → transaction → outbox → WS |

## 16. Design patterns & SOLID

| Pattern | Áp dụng |
|---|---|
| Repository + Unit of Work | Repository pg; transaction bao quanh một use case |
| Transactional Outbox | Event + thay đổi trạng thái cùng commit (ADR-007) |
| State (guard) | Aggregate `SeatHold`, `Order` kiểm tra chuyển hợp lệ theo [state-machine.md](state-machine.md) |
| Strategy | `SeatLockStrategy` (A′/B/D) để PoC-01 thay thế không sửa service; `PricingPort` (bảng giá tĩnh Phase 2 / MOD-07 Dynamic Pricing Phase 4) |
| Idempotent Consumer | Consumer payment/refund theo `paymentId`/`refundId` |
| Saga / Compensation | Late payment → refund do MOD-08 thực hiện |

| SOLID | Cách áp dụng |
|---|---|
| SRP | HoldService (giữ/trả ghế), OrderService (đơn), PaymentConversionHandler, ExpirySweeper, Reconciler tách riêng |
| OCP | Thêm chiến lược khóa/giá mới bằng implementation mới của port |
| LSP | Mọi `SeatLockStrategy` cam kết cùng hậu điều kiện: all-or-nothing, 0 bán trùng |
| ISP | Port nhỏ: `AdmissionPort`, `PricingPort`, `PaymentStatusPort` |
| DIP | Domain phụ thuộc port; adapter MOD-05/07/08/16 ở tầng infrastructure |

## 17. Kiểm soát giao dịch đồng thời trên đơn (P8)

| Thao tác | Cơ chế | Kết quả khi tranh chấp |
|---|---|---|
| Sửa người tham dự (API-BKG-026) | Optimistic lock: `UPDATE orders … WHERE id = :id AND version = :ifMatch AND confirmed_at IS NULL` | 0 dòng → 409 `BKG_ORDER_VERSION_CONFLICT` (hoặc `BKG_ORDER_CONFIRMED`) |
| Áp/gỡ voucher, checkout, hủy, `beginPayment`, chuyển đổi thanh toán | `SELECT … FROM orders WHERE id = :id FOR UPDATE` rồi khóa hold, ghế theo thứ tự §4 | Lệnh sau thấy trạng thái mới → 409 theo trạng thái (`BKG_ORDER_NOT_CANCELLABLE`, `BKG_ORDER_NOT_PAYABLE`, `BKG_ORDER_CONFIRMED`) |
| Checkout | So `pricingVersion` client với `orders.pricing_version` **trong** transaction; MOD-07 kiểm tra lại voucher trước BEGIN, kết quả gắn `pricing_version` | Lệch → 409 `BKG_PRICE_CHANGED`, đơn tính lại, chưa đặt `confirmed_at` |
| Gửi lại | `Idempotency-Key` (§5) cho mọi endpoint có hiệu ứng tiền/vé (BR-BKG-043); checkout key khác trên đơn đã xác nhận → trả trạng thái hiện tại | Không hiệu ứng trùng |

`beginPayment` chỉ nhận đơn có `confirmed_at` (`BKG_ORDER_NOT_CONFIRMED`), nên không có đường thanh toán cho đơn đang sửa.

## 18. Đồng bộ kho vé (P9)

Job đồng bộ chạy theo lịch (đề xuất 5 phút/performance đang mở bán) và theo yêu cầu (API-BKG-018 `checks: ["INVENTORY"]`), mặc định dry-run khi Operator chạy tay.

| Mã | Kiểm tra (truy vấn) | Sửa tự động (dữ liệu dẫn xuất) | Không tự sửa |
|---|---|---|---|
| I1 | Số dòng `performance_seats` = số `map_seats` của version; mỗi khu STANDING có 1 dòng `performance_zone_inventories` | Thêm dòng thiếu (`ON CONFLICT DO NOTHING`) | Dòng thừa không thuộc version → anomaly |
| I2 | `held_qty` = Σ `quantity` item khu đứng của hold `ACTIVE`/`PAYMENT_PENDING`; `sold_qty` = Σ `order_items` khu đứng `CONFIRMED` | Tính lại `held_qty` | Lệch `sold_qty` → anomaly `INVARIANT_VIOLATION` |
| I3 | Ghế `HELD`/`PAYMENT_PENDING`/`RECOVERY_HOLD` có `hold_id` trỏ hold đang hiệu lực, có item active tương ứng | Trả `AVAILABLE` nếu hold đã kết thúc (như R4) | Ghế `SOLD` không có `order_items` `CONFIRMED` → anomaly |
| I4 | Số vé đã bán theo hạng ≤ `tier_quotas.sale_cap` (MOD-02) | — | Vượt → anomaly `INVARIANT_VIOLATION`, alert |

Mỗi sửa đổi một transaction, có audit và `booking.seat.status_changed` / `zone.availability_changed`. Không bao giờ đổi ghế `SOLD`, đơn `PAID` hay tạo bán mới (BR-BKG-046).

## 19. Khôi phục khi khởi động và `epoch` (P7)

1. Instance khởi động với readiness = chưa sẵn sàng (không nhận request ghi).
2. Chiếm lại `idempotency_records` `IN_PROGRESS` quá `locked_until` (xử lý trước đó đã chết; transaction chưa commit đã rollback).
3. Chạy reconcile R1..R8 giới hạn cửa sổ `recovery.startup_window_minutes` (30), `FOR UPDATE SKIP LOCKED` để an toàn khi nhiều instance cùng khởi động.
4. Outbox relay tiếp tục từ bản ghi chưa publish (không mất event đã commit).
5. Broadcaster sinh `epoch` mới (ví dụ `extract(epoch from now())` + id instance); delta mang `epoch`. Client subscribe với `epoch` cũ → `seat.snapshot_required` (`EPOCH_CHANGED`).
6. Readiness = sẵn sàng. Lượt phục hồi lỗi → thử lại backoff; quá 2 phút → alert.

Không trạng thái trong bộ nhớ nào là nguồn sự thật (BR-BKG-045): ring buffer delta, cache snapshot, bộ đếm rate limit đều có thể mất mà không sai dữ liệu.

## 20. Khu đứng và bộ đếm (P10)

```sql
-- Giữ/đổi số lượng (delta có thể âm); một câu lệnh, không đọc-rồi-ghi
UPDATE performance_zone_inventories
SET held_qty = held_qty + :delta, version = version + 1
WHERE id = :zoneId
  AND held_qty + :delta >= 0
  AND held_qty + sold_qty + blocked_qty + reserved_qty + :delta <= capacity;
-- 0 dòng khi :delta > 0 → 409 BKG_ZONE_SOLD_OUT; CHECK của bảng là lưới an toàn cuối
```

- Chuyển đổi thanh toán: `held_qty − q, sold_qty + q` trong cùng câu lệnh; hoàn vé có trả kho: `sold_qty − q`.
- Khóa/để dành theo số lượng: `blocked_qty` / `reserved_qty` (API-BKG-015 `zoneItems`); vé mời: `reserved_qty − q, sold_qty + q`.
- Dòng khu đứng là điểm nóng khi mở bán: một dòng nhận mọi cập nhật → tranh chấp khóa dòng. Đề xuất đo trong PoC-01 (kịch bản GA); nếu không đạt mục tiêu, chia khu thành N bucket con (tổng = capacity) — chưa chốt, chưa đo.
- `seq` và WS `zone.availability_changed { zoneInventoryId, available }` gom cùng cửa sổ 100 ms với delta ghế.

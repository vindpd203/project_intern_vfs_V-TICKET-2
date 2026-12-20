# Concurrency Strategy — V-TICKET 2.0

> Cách V-TICKET xử lý tranh chấp ghi đồng thời. Trọng tâm: **không bán trùng ghế** (INV-001, rủi ro R02) và
> **không ghi trùng thanh toán** (INV-004, rủi ro R03). Mọi lựa chọn dưới đây là **Proposed**, cần PoC-01
> (concurrency) và PoC-02 (idempotency) kiểm chứng. Chỉ [ADR-002](../18-decisions/ADR-002-postgresql-seat-source-of-truth.md) (PostgreSQL là nguồn sự thật) là **Accepted**.

## 1. Bản đồ điểm tranh chấp

| # | Điểm tranh chấp | Tài nguyên nóng | Invariant / rule | Mức độ |
|---|---|---|---|---|
| C1 | Nhiều khách giữ cùng một ghế | Dòng `performance_seats` | INV-001, INV-009 | Rất cao (mục tiêu nghiên cứu: 10.000 người/1 ghế) |
| C2 | Hai hold chồng lấn một phần (A giữ ghế 1-2-3, B giữ 3-4-5) | Nhiều dòng `performance_seats` | INV-001, không deadlock | Cao |
| C3 | Khách bấm "Giữ ghế"/"Thanh toán" nhiều lần | `idempotency_records` | AP-06 | Cao |
| C4 | Hold hết hạn đúng lúc thanh toán thành công | `seat_holds`, `payments` | INV-001, INV-004 | Trung bình, hậu quả tài chính |
| C5 | Voucher/khuyến mãi giới hạn lượt, ngân sách bị dùng đồng thời | Dòng `pricing_usage_counters` (MOD-07, D18) | BR-PRC-015 | Trung bình (lát cắt Phase 2, đầy đủ Phase 4) |
| C6 | Hai cổng quét cùng một QR | `tickets`, `checkins` | INV-006 | Thấp tần suất, cao rủi ro gian lận |
| C7 | Hoàn tiền đồng thời cho cùng đơn | `orders`, `refunds` | INV-005 | Thấp |
| C8 | Recovery giành ghế thay thế trong khi vẫn đang bán | `performance_seats` | INV-001, INV-011 | Trung bình |
| C9 | Organizer sửa cấu hình sự kiện ở hai tab | `events`, `event_policies` | Lost update | Thấp |
| C10 | Khu đứng / không số: nhiều khách giữ cùng một khu | Dòng `performance_zone_inventories` | INV-009 | Rất cao khi khu đứng lớn |
| C11 | Hai người duyệt cùng một approval request, hoặc người yêu cầu tự duyệt | `approval_requests` (MOD-01) | SoD (SOD-01..07), D9 | Thấp tần suất, cao rủi ro gian lận |
| C12 | Vé đồng thời được chuyển nhượng, niêm yết bán lại và đưa vào phương án phục hồi | `tickets` (`LOCKED` + `lock_reason`) | INV-011, BR của MOD-09/10 | Trung bình |
| C13 | Nhiều worker cùng gửi một notification delivery / chạy cùng job | `notification_deliveries`, `jobs` (MOD-14) | Không gửi trùng | Trung bình |

## 2. C1/C2 — Giữ ghế

### Problem
Khi mở bán, hàng nghìn request `POST` hold nhắm vào cùng ghế đẹp. Chỉ đúng một request được thắng; các request còn lại phải
nhận `409 BKG_SEAT_UNAVAILABLE` **nhanh**, không làm cạn connection pool, không deadlock khi hold nhiều ghế (≤ 6 vé/đơn).

### Context
- `performance_seats` là nguồn sự thật (ADR-002, Accepted). Redis chưa được chấp nhận (ADR-008, chờ PoC-01).
- Một hold gồm 1–6 ghế, phải **tất cả hoặc không** (atomic).
- Ghế có **8 trạng thái** (domain-model §3.4); chỉ `AVAILABLE` giữ được. `RESERVED` chỉ phát hành qua luồng vé mời; `MAINTENANCE`/`BLOCKED` không bao giờ bán.
- PostgreSQL ở mức `READ COMMITTED`: `UPDATE` gặp dòng đang bị khóa sẽ **chờ**, rồi đánh giá lại điều kiện `WHERE` trên phiên bản mới nhất.

### Options

| Option | Cơ chế | Advantages | Disadvantages |
|---|---|---|---|
| O1. Conditional UPDATE | `UPDATE performance_seats SET status='HELD', hold_id=$h, version=version+1 WHERE performance_id=$p AND id = ANY($ids) AND status='AVAILABLE' RETURNING id`; số dòng < n → `ROLLBACK` | Một câu lệnh, atomic, không cần đọc trước; DB tự chặn | Request thua vẫn **chờ khóa** của request đang chạy → 10.000 request xếp hàng trên một dòng; thứ tự khóa không xác định → có thể deadlock ở C2 |
| O1b. Conditional UPDATE có thứ tự + `SKIP LOCKED` | CTE `SELECT id … WHERE status='AVAILABLE' ORDER BY id FOR UPDATE SKIP LOCKED` rồi `UPDATE … FROM` CTE; thiếu dòng → `ROLLBACK` | Như O1 + **không chờ**: dòng đang bị khóa coi như không còn → fail-fast; khóa theo thứ tự `id` → không deadlock | "Âm tính giả": nếu transaction đang giữ khóa bị rollback, request thua đã bị từ chối dù ghế lại trống (khách chọn lại; WS báo ghế trống) |
| O2. `SELECT … FOR UPDATE` rồi kiểm tra ở code | Đọc khóa từng dòng theo thứ tự, kiểm tra trạng thái ở domain, rồi `UPDATE` | Logic domain rõ ràng, dễ thêm guard | 2 round-trip, giữ khóa lâu hơn; vẫn xếp hàng chờ khóa nếu không dùng `NOWAIT` |
| O3. Redis lock (`SET NX PX` theo ghế) | Khóa Redis trước, sau đó ghi DB | Từ chối cực nhanh, giảm tải DB | **Hai nguồn sự thật**; lock hết hạn khi GC pause → hai người cùng vào DB; vẫn cần ràng buộc DB; thêm hạ tầng |
| O4. Advisory lock | `pg_advisory_xact_lock(hash(performance_seat_id))` | Không đụng dòng dữ liệu | Không gắn với dữ liệu — quên lấy lock là bán trùng; va chạm hash; vẫn phải tự sắp thứ tự |
| O5. Optimistic (`version`) | Đọc `version`, `UPDATE … WHERE version=$v` | Không giữ khóa khi đọc | Dưới tranh chấp cực cao gần như mọi request thất bại và retry → bão retry |

### Trade-offs
- O1/O1b đặt tính đúng đắn ở **DB** (AP-02) — không phụ thuộc mọi đường code đều nhớ lấy lock (điểm yếu của O3, O4).
- O1b đổi một ít âm tính giả lấy độ trễ ổn định khi "10.000 người cùng một ghế": request thua không giữ connection chờ.
- O3 chỉ đáng cân nhắc như **bộ lọc trước** (pre-filter) nếu PoC-01 chứng minh DB là nút cổ chai; khi đó DB vẫn là trọng tài cuối.

### Proposed Decision (**Proposed**, [ADR-012](../18-decisions/ADR-012-seat-hold-concurrency-control.md))
1. Dùng **O1b** trong một transaction ngắn: kiểm tra idempotency → khóa có thứ tự + `SKIP LOCKED` → `UPDATE` → `INSERT seat_holds`, `seat_hold_items`, `domain_events`, `outbox_messages` → `COMMIT`.
2. Lớp chặn ở DB (backstop cho INV-001, chi tiết tại [constraints.md](../09-database/constraints.md)):
   - `CHECK ((status IN ('HELD','PAYMENT_PENDING','RECOVERY_HOLD')) = (hold_id IS NOT NULL))`, `CHECK ((status IN ('BLOCKED','MAINTENANCE')) = (block_reason IS NOT NULL))`, `CHECK ((status = 'RESERVED') = (reserved_for IS NOT NULL))`, `CHECK (status <> 'SOLD' OR order_item_id IS NOT NULL)` trên `performance_seats` ([MOD-04 data-model](../06-modules/04-booking-engine/data-model.md));
   - `HELD` chỉ với hold `CUSTOMER`/`ALLOCATION`, `RECOVERY_HOLD` chỉ với hold `RECOVERY` — kiểm tra ở domain (khác bảng);
   - partial unique index `seat_holds(user_id, performance_id) WHERE status IN ('ACTIVE','PAYMENT_PENDING')` cho policy `hold.max_active_per_user_per_performance = 1`.
3. Giới hạn số ghế (`order.max_tickets` = 6) kiểm tra ở domain **trước** khi mở transaction.
4. `SET LOCAL lock_timeout = '2s'` và `statement_timeout` (đề xuất, cần đo) để không request nào treo connection.
5. Khu đứng không đánh số (INV-009, C10): bộ đếm có điều kiện trên `performance_zone_inventories` (MOD-04): `UPDATE … SET held_qty = held_qty + :n WHERE id = :z AND held_qty + sold_qty + blocked_qty + reserved_qty + :n <= capacity`, cùng transaction với `seat_hold_items` (cột `zone_inventory_id`); CHECK tổng ≤ `capacity` là backstop. Dòng khu là **một dòng nóng** — không chia được bằng `SKIP LOCKED`; nếu benchmark cho thấy nghẽn, phương án là chia khu thành nhiều bucket con (sharded counter, như C5 (b)). Bộ đếm là dữ liệu dẫn xuất, đối soát định kỳ với `seat_hold_items`/`order_items` (FEAT-BKG-020).
6. Từ Phase 4, `reservePurchaseAllowance` của MOD-16 (giới hạn mua theo người/nhóm) chạy **trong cùng** transaction hold; vượt giới hạn → rollback toàn bộ.

### Consequences
- Không cần Redis cho tính đúng đắn; Redis (nếu có) chỉ là tối ưu.
- Khách có thể nhận 409 dù ghế trống lại sau vài trăm ms — UX phải gợi ý ghế thay thế (MOD-06/MOD-18).
- Ghi `performance_seats` tập trung vào **một** performance → partition theo `performance_id` không giảm tranh chấp trên một dòng nóng; giảm tải phải đến từ phòng chờ (MOD-05) và rate limit ([scalability.md](scalability.md)).

### Mục tiêu "10.000 người cùng đặt một ghế" (research target — **chưa đo**)

| Lớp bảo vệ | Tác dụng |
|---|---|
| Phòng chờ MOD-05 | Chỉ cho người có `admission_token` vào trang chọn ghế, nhả theo tốc độ cấu hình → 10.000 request không tới cùng một lúc |
| Rate limit theo user | Chặn bấm liên tục, script |
| Pre-check đọc (không khóa) | Ghế đã `HELD`/`SOLD` trong snapshot → trả 409 ngay, không mở transaction. Đọc cũ chỉ có thể **từ chối nhầm**, không bao giờ **cấp nhầm** |
| O1b `SKIP LOCKED` | Request đi tới DB không chờ khóa |
| Connection pool có giới hạn + hàng đợi ứng dụng có timeout | Bảo vệ PostgreSQL khỏi quá tải ([failure-handling.md](failure-handling.md)) |

Kiểm chứng (PoC-01, kế hoạch tại [concurrency-testing.md](../14-testing/concurrency-testing.md)): k6 + Testcontainers, N người dùng ảo cùng hold một ghế;
tiêu chí đạt: **đúng 1** hold thành công, 0 vi phạm INV-001 sau khi đối chiếu DB, không deadlock, ghi lại p95/p99 và cấu hình máy.

## 3. C3 — Idempotency

| Bước | Hành vi đề xuất |
|---|---|
| 1 | Client sinh `Idempotency-Key` (UUID) cho mỗi **ý định** (một lần bấm "Giữ ghế"), dùng lại khi retry |
| 2 | Server `INSERT idempotency_records(user_id, key, endpoint, request_hash, status='IN_PROGRESS') ON CONFLICT DO NOTHING` trong cùng transaction nghiệp vụ |
| 3 | Đã tồn tại + `COMPLETED` + cùng `request_hash` → trả lại response đã lưu (cùng HTTP status) |
| 4 | Đã tồn tại + `IN_PROGRESS` → `409 GEN_IDEMPOTENCY_IN_PROGRESS` (client đợi rồi thử lại cùng key) |
| 5 | Cùng key, khác `request_hash` → `422 GEN_IDEMPOTENCY_KEY_REUSED` |
| 6 | Lưu 24 giờ (đề xuất), sau đó dọn |

Thanh toán còn có lớp thứ hai: unique `payment_attempts(provider_txn_id)` cho callback trùng và partial unique `payments(order_id) WHERE status='SUCCEEDED'` (INV-004).
Mã lỗi chính thức: [error-codes.md](../10-api/error-codes.md).

## 4. C4 — Hold hết hạn vs thanh toán

- Bắt đầu thanh toán chuyển hold `ACTIVE → PAYMENT_PENDING` **và** ghế `HELD → PAYMENT_PENDING` trong một transaction, có điều kiện `WHERE status='ACTIVE' AND expires_at > now()`; thất bại → `409 BKG_HOLD_EXPIRED`. Phát `booking.hold.payment_started`.
- Thanh toán thất bại khi hold còn TTL: hold `PAYMENT_PENDING → ACTIVE`, ghế `PAYMENT_PENDING → HELD` (khách thử lại).
- **Grace period:** scheduler chỉ expire `ACTIVE` quá hạn, hoặc `PAYMENT_PENDING` quá `expires_at + payment.grace_seconds` (đề xuất 120 giây); khi đó ghế `PAYMENT_PENDING → AVAILABLE` có điều kiện `hold_id = :holdId`. Câu UPDATE của scheduler và của consumer `payment.payment.succeeded` cùng điều kiện `status='PAYMENT_PENDING'` trên hold → chỉ một bên thắng.
- Callback thành công tới khi hold đã `EXPIRED` và ghế có thể đã thuộc người khác → **không** cấp ghế; hoàn tiền `LATE_PAYMENT` tự động (WF-GEN-014, [consistency-strategy.md §4](consistency-strategy.md#4-saga)).
- Đơn tổng tiền 0 (vé mời từ ghế `RESERVED`, giảm 100%) chuyển `PAID` không qua payment (D7) — không có cửa sổ C4.

## 5. C5 — Số lượt voucher / khuyến mãi (MOD-07; lát cắt Phase 2)

Theo D18, cấu hình (`promotions`, `vouchers`) thuộc MOD-02, **bộ đếm** thuộc MOD-07 (`pricing_usage_counters` + `voucher_redemptions`); EVT đọc lượt dùng qua read model của PRC, không ghi bộ đếm.

**Options:** (a) `UPDATE pricing_usage_counters SET used_count = used_count + 1, used_budget_vnd = used_budget_vnd + :d WHERE subject_type=$t AND subject_id=$v AND used_count < :maxUses AND used_budget_vnd + :d <= :budget` (giới hạn đọc từ MOD-02) — đơn giản, đúng; dòng nóng nếu voucher phổ biến.
(b) Sharded counter (chia quota thành N bucket) — giảm tranh chấp, phức tạp khi hoàn lượt. (c) Redis `DECR` — nhanh nhưng lệch nguồn sự thật.
**Proposed:** (a) + `voucher_redemptions` unique `(voucher_id, order_id)` và unique `(voucher_id, user_id)` khi voucher giới hạn 1 lần/người; hoàn lượt khi đơn `EXPIRED`/`CANCELLED` qua consumer của `booking.order.expired`/`booking.order.cancelled`, và khi `payment.refund.succeeded` mang `restoreVoucher=true`. Chỉ chuyển (b) khi benchmark cho thấy nghẽn. Job đối soát mỗi giờ so `used_*` với tổng `voucher_redemptions` (cảnh báo, không tự sửa).

## 6. C6 — Check-in quét trùng

- Một transaction: `UPDATE tickets SET status='CHECKED_IN' WHERE id=$t AND status='ISSUED'` + `INSERT checkins(result='ACCEPTED')`.
- Partial unique `checkins(ticket_id) WHERE result='ACCEPTED'` (INV-006) là backstop khi hai cổng quét cùng mili-giây; bên thua ghi `checkins(result='DUPLICATE')` và Staff thấy cổng + giờ của lần quét đầu.
- Vé `LOCKED`/`VOIDED`/`REVOKED` → từ chối, ghi lý do.
- Check-in offline (FEAT-TKT-007, "Phase 2 mở rộng"): gói dữ liệu xác minh + đồng bộ sau; trùng được phát hiện khi đồng bộ (`DUPLICATE_OFFLINE`) và cảnh báo — nghĩa là offline **chấp nhận** khả năng vào trùng trong cửa sổ mất mạng, INV-006 chỉ bảo đảm cho lượt `ACCEPTED` online. Phase 2 cơ bản chỉ hỗ trợ online.

## 7. C7–C13

| Điểm | Cơ chế đề xuất |
|---|---|
| C7 Hoàn tiền đồng thời | `SELECT … FROM orders WHERE id=$o FOR UPDATE`, tính tổng đã hoàn, kiểm tra INV-005 trong cùng transaction |
| C8 Recovery giành ghế | Sau khi phương án được duyệt: tạo hold loại `RECOVERY`, ghế `AVAILABLE → RECOVERY_HOLD` bằng **cùng** cơ chế O1b; ghế đã bị khách khác giữ thì thuật toán matching phải chạy lại trên snapshot mới (trong giới hạn đã duyệt — có cần duyệt lại hay không là quyết định mở SOD-02, D17). Ghế bị sự cố: `SOLD → BLOCKED` (`INCIDENT`), vé vẫn hợp lệ đến khi khách được xử lý |
| C9 Sửa cấu hình | Optimistic lock qua cột `version`; lệch → `409` với mã lỗi `<CODE>_VERSION_CONFLICT` của module sở hữu |
| C10 Khu đứng | Bộ đếm có điều kiện — §2 Proposed Decision mục 5 |
| C11 Phê duyệt | Quyết định: `SELECT … FROM approval_requests WHERE id=$r FOR UPDATE`, kiểm `status='PENDING'` và người duyệt ≠ người yêu cầu (SoD) trong cùng transaction; partial unique `(subject_type, subject_id) WHERE status='PENDING'` chặn gửi trùng yêu cầu ([MOD-01 technical-design](../06-modules/01-account-identity/technical-design.md)) |
| C12 Khóa vé | `UPDATE tickets SET status='LOCKED', lock_reason=$r, lock_ref=$ref WHERE id=$t AND status='ISSUED'` — chỉ một lý do khóa thắng (`TRANSFER`, `RESALE` hoặc `RECOVERY`); bên thua nhận lỗi trạng thái vé của module mình. Phí chuyển nhượng giữ bằng `wallet_holds` (MOD-08) khi gửi yêu cầu, capture khi người nhận chấp nhận (D6) |
| C13 Worker | Lấy việc bằng `SELECT … FOR UPDATE SKIP LOCKED` (delivery `PENDING`/đến hạn retry, job đến hạn); gửi kênh ngoài idempotent theo `delivery_id` để retry sau crash không gửi hai lần ở phía người nhận (tối đa một bản ghi sink trùng — chấp nhận với kênh mô phỏng) |

## 8. Liên kết

[consistency-strategy.md](consistency-strategy.md) · [transaction-strategy.md](../09-database/transaction-strategy.md) · [ADR-012](../18-decisions/ADR-012-seat-hold-concurrency-control.md) · [ADR-008](../18-decisions/ADR-008-redis-usage.md) · [business-invariants.md](../03-business-analysis/business-invariants.md)

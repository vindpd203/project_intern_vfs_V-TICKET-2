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
| O6. `SERIALIZABLE` | Đọc trạng thái rồi ghi, để SSI phát hiện xung đột | Đúng kể cả khi code quên điều kiện | Ghế nóng sinh lỗi `40001` hàng loạt, bắt buộc retry toàn transaction; khó dự đoán tải ([transaction-strategy §1](../09-database/transaction-strategy.md#1-isolation-level)) |
| O7. Hàng đợi một writer mỗi suất | Request vào queue, một worker/suất ghi tuần tự | Không tranh khóa; thứ tự công bằng | Thêm hạ tầng (broker), hold trở thành bất đồng bộ (client phải poll/WS), worker là điểm nghẽn và điểm lỗi; vẫn cần DB làm trọng tài khi worker trùng |
| O0. Unique/partial unique + CHECK | `uq_ps_seat`, `uq_shi_active_seat`, `uq_oi_active_seat`, `ck_ps_hold` | DB chặn tuyệt đối, không phụ thuộc code | Chỉ báo lỗi `23505`/`23514` sau khi đã ghi — không phải cơ chế điều phối; dùng làm **backstop** |

Kết luận so sánh (Phase 3, mức thiết kế): O1b là cơ chế điều phối, O0 là backstop bắt buộc, O1 (chờ khóa có thứ tự — biến thể A′ của [MOD-04 technical-design §3.1](../06-modules/04-booking-engine/technical-design.md#31-phương-án-baseline-adr-012-đề-xuất)) là phương án so sánh trong PoC-01. O3/O4/O6/O7 bị loại ở Phase 2 vì thêm hạ tầng hoặc thêm đường lỗi mà không tăng tính đúng.

### Trade-offs
- O1/O1b đặt tính đúng đắn ở **DB** (AP-02) — không phụ thuộc mọi đường code đều nhớ lấy lock (điểm yếu của O3, O4).
- O1b đổi một ít âm tính giả lấy độ trễ ổn định khi "10.000 người cùng một ghế": request thua không giữ connection chờ.
- O3 chỉ đáng cân nhắc như **bộ lọc trước** (pre-filter) nếu PoC-01 chứng minh DB là nút cổ chai; khi đó DB vẫn là trọng tài cuối.

### Proposed Decision (**Proposed**, [ADR-012](../18-decisions/ADR-012-seat-hold-concurrency-control.md))
1. Dùng **O1b** trong một transaction ngắn: kiểm tra idempotency → `INSERT seat_holds` (id sinh ở app) → (nếu có) hết hạn tại chỗ hold quá hạn đang chiếm ghế yêu cầu (§4) → khóa ghế `ORDER BY id FOR NO KEY UPDATE SKIP LOCKED` → `UPDATE … AND status='AVAILABLE'`, so số dòng = n → `INSERT seat_hold_items`, `domain_events`, `outbox_messages` → `COMMIT`. `seat_holds` phải được INSERT **trước** khi ghi `performance_seats.hold_id` vì FK `hold_id → seat_holds(id)` không deferrable. `FOR NO KEY UPDATE` là đúng mức khóa mà `UPDATE` cần, không chặn kiểm tra FK (`KEY SHARE`) của `seat_hold_items`/`order_items`.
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

### Kịch bản S1 — Hai khách cùng giữ ghế A03 (Phase 3)

```mermaid
sequenceDiagram
    participant K1 as Khách 1
    participant K2 as Khách 2
    participant API as BKG API
    participant DB as PostgreSQL
    K1->>API: POST /holds A03 (key K1)
    K2->>API: POST /holds A03 (key K2)
    API->>DB: TX1 INSERT idempotency K1, seat_holds H1
    API->>DB: TX2 INSERT idempotency K2, seat_holds H2
    API->>DB: TX1 khóa A03 FOR NO KEY UPDATE SKIP LOCKED
    DB-->>API: TX1 được 1 dòng
    API->>DB: TX2 khóa A03 SKIP LOCKED
    DB-->>API: TX2 được 0 dòng (A03 đang bị TX1 khóa)
    API->>DB: TX2 ROLLBACK
    API-->>K2: 409 BKG_SEAT_UNAVAILABLE
    API->>DB: TX1 UPDATE A03 HELD, items, outbox, COMMIT
    API-->>K1: 201 hold H1
```

| t | TX1 (K1) | TX2 (K2) | Dòng A03 |
|---|---|---|---|
| t0 | BEGIN, INSERT H1 | BEGIN, INSERT H2 | `AVAILABLE`, không khóa |
| t1 | Khóa A03 | — | `AVAILABLE`, TX1 khóa |
| t2 | — | `SKIP LOCKED` → 0/1 dòng → ROLLBACK (H2 biến mất) | như t1 |
| t3 | `UPDATE … status='AVAILABLE'` → 1 dòng, INSERT item, COMMIT | — | `HELD`, `hold_id=H1` |

Nếu TX2 tới **sau** t3: khóa được nhưng điều kiện `status='AVAILABLE'` sai → 0 dòng → ROLLBACK. Nếu TX1 lỗi ở t3: cả hai thất bại (âm tính giả), ghế vẫn `AVAILABLE` — không có trạng thái lai.

**Vì sao không thể có hai hold hiệu lực (chứng minh từng bước):**
1. `uq_ps_seat (performance_id, map_seat_id)` → ghế A03 của suất P là **đúng một dòng**; mọi hold phải ghi cùng dòng đó.
2. Ghi dòng cần row lock; tại một thời điểm chỉ một transaction giữ lock ghi của dòng.
3. Mỗi `UPDATE` kèm `status='AVAILABLE'`; ở `READ COMMITTED`, transaction có lock sau khi bên kia commit đánh giá lại trên phiên bản mới nhất → thấy `HELD` → 0 dòng.
4. Số dòng < n → ROLLBACK toàn bộ, kể cả `seat_holds` đã INSERT ở bước đầu.
5. Backstop nếu code quên bước 3: `ck_ps_hold` (một `hold_id` trên dòng) và `uq_shi_active_seat` (một item hiệu lực mỗi ghế) trả `23505` → 409 + cảnh báo P1.

Kỳ vọng: đúng 1 hold `ACTIVE` chứa A03. Thất bại chấp nhận được: 409 cho cả hai khi người giữ khóa rollback. Phục hồi: khách chọn lại; WS phát trạng thái ghế. Kiểm thử: [concurrency-testing C01](../14-testing/concurrency-testing.md#2-kịch-bản).

### Kịch bản S2 — Nhóm chồng lấn A01–A03 và A03–A05

```mermaid
sequenceDiagram
    participant TA as TX-A (A01,A02,A03)
    participant DB as PostgreSQL
    participant TB as TX-B (A03,A04,A05)
    TA->>DB: khóa theo id tăng dần A01, A02
    TB->>DB: khóa A03 (được)
    TA->>DB: khóa A03 SKIP LOCKED
    DB-->>TA: thiếu A03, 2/3 dòng
    TA->>DB: ROLLBACK (nhả A01, A02)
    TB->>DB: khóa A04, A05, UPDATE 3/3 dòng
    TB->>DB: COMMIT
```

| t | TX-A | TX-B | Kết quả |
|---|---|---|---|
| t0 | Khóa A01, A02 | Khóa A03 | — |
| t1 | A03 bị khóa → bỏ qua → 2 < 3 → ROLLBACK | Khóa A04, A05 | A01, A02 trở lại không khóa, vẫn `AVAILABLE` |
| t2 | 409, liệt kê A03 | UPDATE 3 dòng, COMMIT | A03–A05 `HELD` cho B; A01, A02 `AVAILABLE` |

**Vì sao không giữ một phần và không deadlock:**
1. All-or-nothing: một transaction, kiểm `rowCount = n`, sai → ROLLBACK; không có commit giữa các ghế.
2. Thứ tự khóa do SQL quyết định (`ORDER BY id` trong câu khóa), không phụ thuộc thứ tự client gửi.
3. Với `SKIP LOCKED` transaction giữ ghế **không bao giờ chờ** khóa ghế → không thể là một cạnh trong chu trình chờ.
4. Với biến thể chờ khóa (A′): chu trình cần TX-A giữ x chờ y và TX-B giữ y chờ x; khóa theo id tăng dần buộc x < y và y < x — mâu thuẫn.
5. Retry: server **không** tự retry 409 (chỉ tăng tranh chấp). `55P03` (hết `lock_timeout`, chỉ ở A′) → 409 `BKG_SEAT_UNAVAILABLE`. `40P01` (không được xảy ra) → retry toàn transaction ≤ 3 lần ([transaction-strategy §5](../09-database/transaction-strategy.md#5-timeout-retry-và-idempotency)) + cảnh báo vì là dấu hiệu vi phạm thứ tự khóa.

Kiểm thử: C03 và C18 tại [concurrency-testing](../14-testing/concurrency-testing.md#2-kịch-bản).

**Mức kiểm chứng S1/S2:** LOGICALLY VALIDATED + SIMULATED (mô hình trừu tượng duyệt mọi interleaving của giao thức khóa, 21/12/2026, không phải PostgreSQL thật): 3 TX cùng một ghế → luôn đúng 1 thắng; A01–A03 vs A03–A05 có thứ tự → 0 deadlock, 0 giữ một phần cả hai chế độ chờ/`SKIP LOCKED`; đối chứng khóa không theo thứ tự ở chế độ chờ → có trạng thái deadlock. **Chưa EMPIRICALLY TESTED** — cần PoC-01 trên PostgreSQL thật.

## 3. C3 — Idempotency

| Bước | Hành vi đề xuất |
|---|---|
| 1 | Client sinh `Idempotency-Key` (UUID) cho mỗi **ý định** (một lần bấm "Giữ ghế"), dùng lại khi retry |
| 2 | Server `INSERT idempotency_records(user_id, key, endpoint, request_hash, status='IN_PROGRESS') ON CONFLICT DO NOTHING` trong cùng transaction nghiệp vụ |
| 3 | Đã tồn tại + `COMPLETED` + cùng `request_hash` → trả lại response đã lưu (cùng HTTP status) |
| 4 | Đã tồn tại + `IN_PROGRESS` → `409 GEN_IDEMPOTENCY_IN_PROGRESS` (client đợi rồi thử lại cùng key) |
| 5 | Cùng key, khác `request_hash` → `422 GEN_IDEMPOTENCY_KEY_REUSED` |
| 6 | Lưu 24 giờ (đề xuất), sau đó dọn |

Bước 4 chỉ xảy ra ở chế độ **hai transaction** (thanh toán, hoàn tiền — [transaction-strategy §5.1](../09-database/transaction-strategy.md#51-bản-ghi-idempotency-một-hay-hai-transaction)); ở chế độ một transaction (hold, tạo đơn) bản ghi `IN_PROGRESS` chưa commit nên request trùng **chờ** khóa unique rồi đọc bản `COMPLETED`.
Thanh toán còn có lớp thứ hai: unique `payments(provider, provider_ref)` và inbox `(provider, event_id)` cho callback trùng (MOD-08 không có cột `provider_txn_id`), partial unique `payments(order_id) WHERE status='PENDING'` (một payment đang chờ) và `WHERE status='SUCCEEDED'` (INV-004).
Mã lỗi chính thức: [error-codes.md](../10-api/error-codes.md).

### Kịch bản S4 — Thanh toán/checkout trùng (double click, nhiều tab, retry, timeout)

```mermaid
sequenceDiagram
    participant TA as Tab A
    participant TB as Tab B
    participant BKG as BKG API
    participant DB as PostgreSQL
    TA->>BKG: POST /orders (hold H, key K1)
    TA->>BKG: POST /orders lặp do double click (key K1)
    BKG->>DB: TX1 INSERT idempotency K1, INSERT orders hold_id H
    BKG->>DB: TX2 INSERT idempotency K1 (chờ khóa unique)
    BKG->>DB: TX1 COMMIT
    DB-->>BKG: TX2 trùng khóa, đọc bản COMPLETED
    BKG-->>TA: 201 đơn O (cả hai lần cùng response)
    TB->>BKG: POST /orders (hold H, key K2)
    BKG->>DB: TX3 INSERT orders hold_id H
    DB-->>BKG: 23505 uq orders.hold_id
    BKG-->>TB: 409 BKG_ORDER_ALREADY_EXISTS, tab tải đơn O
    TA->>BKG: begin-payment O (key K3), timeout phía client
    TA->>BKG: retry begin-payment O (key K3)
    BKG-->>TA: response đã lưu hoặc 409 GEN_IDEMPOTENCY_IN_PROGRESS
```

| Tình huống | Lớp chặn | DB bảo đảm | Kết quả mong đợi |
|---|---|---|---|
| Double click, cùng key, cùng body | `kernel.idempotency_records` UNIQUE `(scope, user_id, endpoint, idempotency_key)` | Request sau chờ unique rồi đọc `COMPLETED` | Một đơn, hai response giống hệt |
| Cùng key, body khác (hash khác) | So `request_hash` | — | 422 `GEN_IDEMPOTENCY_KEY_REUSED`, không ghi gì |
| Hai tab, khác key, cùng hold | `orders.hold_id` UNIQUE (BR-BKG-012) | `23505` | 409 `BKG_ORDER_ALREADY_EXISTS`; tab B mở đơn đã có |
| Hai tab bắt đầu thanh toán | Conditional UPDATE hold `ACTIVE → PAYMENT_PENDING` + partial unique `payments(order_id) WHERE status='PENDING'` | Một payment đang chờ mỗi đơn | Bên sau 409 `PAY_PAYMENT_IN_PROGRESS` hoặc nhận payment hiện có |
| Timeout trước COMMIT | Transaction rollback, không còn bản ghi | — | Retry cùng key xử lý lại từ đầu |
| Timeout sau COMMIT | Response đã lưu cùng transaction | — | Retry cùng key nhận đúng response cũ |
| Server chết giữa hai transaction thanh toán | `locked_until` (30 s) hết → chiếm lại; trước khi gọi provider phải đọc payment `PENDING` của đơn | Partial unique `PENDING` chặn payment thứ hai | Tối đa một khoản thu; callback trùng bị inbox chặn |

Phục hồi: client luôn retry **cùng key** cho cùng ý định; key mới chỉ khi người dùng thao tác lại. Không dựa vào nút bị disable ở UI. Kiểm thử: C06–C08, C21. **Mức kiểm chứng:** LOGICALLY VALIDATED; chưa có PoC-02.

## 4. C4 — Hold hết hạn vs thanh toán

- Bắt đầu thanh toán trong một TX, khóa orders → seat_holds → performance_seats theo id. Đọc lại chủ và trạng thái sau khi có đủ khóa. Lấy `decision_at = clock_timestamp()` đúng một lần ngay trước chuyển đổi. Chỉ chuyển ACTIVE → PAYMENT_PENDING và HELD → PAYMENT_PENDING khi `expires_at > decision_at`. Bằng hạn hoặc trễ thì rollback, BKG_HOLD_EXPIRED, không tạo khoản thu. Không dùng now() cho guard này vì giá trị cố định từ đầu TX. Grace chỉ áp dụng sau khi chuyển thành công. Phát `booking.hold.payment_started` cùng outbox.
- Thanh toán thất bại khi hold còn TTL: hold `PAYMENT_PENDING → ACTIVE`, ghế `PAYMENT_PENDING → HELD` (khách thử lại).
- **Grace period:** scheduler chỉ expire `ACTIVE` quá hạn, hoặc `PAYMENT_PENDING` quá `expires_at + payment.grace_seconds` (đề xuất 120 giây); khi đó ghế `PAYMENT_PENDING → AVAILABLE` có điều kiện `hold_id = :holdId`. Câu UPDATE của scheduler và của consumer `payment.payment.succeeded` cùng điều kiện `status='PAYMENT_PENDING'` trên hold → chỉ một bên thắng.
- Callback thành công tới khi hold đã `EXPIRED` và ghế có thể đã thuộc người khác → **không** cấp ghế; hoàn tiền `LATE_PAYMENT` tự động (WF-GEN-014, [consistency-strategy.md §4](consistency-strategy.md#4-saga)).
- Đơn tổng tiền 0 (vé mời từ ghế `RESERVED`, giảm 100%) chuyển `PAID` không qua payment (D7) — không có cửa sổ C4.

### Kịch bản S3 — Hold hết hạn (đồng hồ, lazy check, sweeper, đua với thanh toán, restart)

| Khía cạnh | Thiết kế |
|---|---|
| Nguồn đồng hồ | Chỉ đồng hồ PostgreSQL. `expires_at` = giờ DB lúc tạo + TTL 5 phút. Mọi guard lấy `decision_at = clock_timestamp()` **sau khi** có khóa. Không dùng giờ app server hay client (client chỉ hiển thị đếm ngược theo `serverNow`) |
| Ranh giới | Hold hiệu lực ⇔ `expires_at > decision_at`; hết hạn ⇔ `expires_at <= decision_at`. Hai vế bù nhau nên không có thời điểm "cả hai đều đúng" |
| Lazy check (đọc) | Snapshot hiển thị ghế `HELD` của hold quá hạn như `AVAILABLE`. Chỉ phục vụ hiển thị, không cấp quyền ghi |
| Lazy check (ghi) | Tạo đơn, bắt đầu thanh toán, đổi ghế của chính hold: kiểm lại dưới khóa, quá hạn → `BKG_HOLD_EXPIRED`. Tạo hold gặp ghế của hold quá hạn: gọi cùng routine `ExpireHold` tại chỗ, mọi khóa lấy bằng `SKIP LOCKED`; không lấy được → 409, không chờ |
| Sweeper | Đọc ứng viên **không khóa** qua index `(expires_at) WHERE status='ACTIVE'`, rồi **mỗi hold một transaction** theo thứ tự khóa chuẩn: `orders WHERE hold_id=:h` → `seat_holds WHERE id=:h` (cả hai `FOR UPDATE SKIP LOCKED`; bị khóa → bỏ qua, lượt sau làm) → kiểm lại `status='ACTIVE' AND expires_at <= clock_timestamp()` → ghế `WHERE hold_id=:h AND status='HELD'` → items `is_active=false` → bộ đếm khu → đơn `EXPIRED` → outbox |
| Idempotent | Mọi câu ghi có điều kiện trạng thái nguồn; chạy lại trên hold đã `EXPIRED` là no-op. Nhiều worker an toàn nhờ `SKIP LOCKED` |
| Đua với thanh toán | Bắt đầu thanh toán và sweeper khóa cùng `orders → seat_holds`, dùng hai vế bù nhau của ranh giới → đúng một bên thắng. `PAYMENT_PENDING` chỉ bị sweeper xử lý sau `payment_deadline_at` (= `expires_at + payment.grace_seconds`, ghi lúc bắt đầu thanh toán) và sau khi hỏi MOD-08 ngoài transaction |
| Restart | Không có trạng thái trong bộ nhớ. Sau khi khởi động sweeper xử lý tồn đọng; trong lúc chờ, lazy check chặn mọi thao tác ghi trên hold quá hạn. Hậu quả chỉ là ghế trả chậm, không bán trùng |

```mermaid
sequenceDiagram
    participant K as Khách
    participant BKG as BKG API
    participant SW as Sweeper
    participant DB as PostgreSQL
    Note over DB: hold H ACTIVE, expires_at = 10:05:00.000
    K->>BKG: begin-payment lúc 10:04:59.900
    SW->>DB: TX-S khóa orders, seat_holds H
    BKG->>DB: TX-P khóa orders (chờ TX-S)
    SW->>DB: decision_at 10:05:00.050, expires_at <= decision_at
    SW->>DB: H EXPIRED, ghế AVAILABLE, COMMIT
    DB-->>BKG: TX-P có khóa, đọc lại H
    BKG->>DB: decision_at 10:05:00.200, H không còn ACTIVE
    BKG-->>K: 409 BKG_HOLD_EXPIRED, không tạo khoản thu
```

| t | TX-P (thanh toán) | TX-S (sweeper) | Hold H |
|---|---|---|---|
| 10:04:59.900 | Request tới | — | `ACTIVE` |
| 10:05:00.000 | — | Khóa `orders`, `seat_holds` | `ACTIVE`, TX-S khóa |
| 10:05:00.050 | Chờ khóa `orders` | `expires_at <= decision_at` → `EXPIRED`, COMMIT | `EXPIRED` |
| 10:05:00.200 | Có khóa, đọc lại → không `ACTIVE` → ROLLBACK | — | `EXPIRED`, ghế `AVAILABLE` |

Thứ tự ngược (TX-P có khóa lúc 10:04:59.950): `decision_at` < `expires_at` → `PAYMENT_PENDING`; sweeper sau đó thấy trạng thái khác `ACTIVE` → bỏ qua. Không bao giờ có hold `PAYMENT_PENDING` với `decision_at >= expires_at`. Kiểm thử: C05, C19. **Mức kiểm chứng:** LOGICALLY VALIDATED; ranh giới hai vế đã SIMULATED (18.522 tổ hợp thời điểm × thứ tự, 0 vi phạm, mô hình trừu tượng); chưa EMPIRICALLY TESTED.

## 5. C5 — Số lượt voucher / khuyến mãi (MOD-07; lát cắt Phase 2)

Theo D18, cấu hình (`promotions`, `vouchers`) thuộc MOD-02, **bộ đếm** thuộc MOD-07 (`pricing_usage_counters` + `voucher_redemptions`); EVT đọc lượt dùng qua read model của PRC, không ghi bộ đếm.

**Options:** (a) `UPDATE pricing_usage_counters SET used_count = used_count + 1, used_budget_vnd = used_budget_vnd + :d WHERE subject_type=$t AND subject_id=$v AND used_count < :maxUses AND used_budget_vnd + :d <= :budget` (giới hạn đọc từ MOD-02) — đơn giản, đúng; dòng nóng nếu voucher phổ biến.
(b) Sharded counter (chia quota thành N bucket) — giảm tranh chấp, phức tạp khi hoàn lượt. (c) Redis `DECR` — nhanh nhưng lệch nguồn sự thật.
**Proposed:** (a) + `voucher_redemptions` unique `(voucher_id, order_id)` và unique `(voucher_id, user_id)` khi voucher giới hạn 1 lần/người; hoàn lượt khi đơn `EXPIRED`/`CANCELLED` qua consumer của `booking.order.expired`/`booking.order.cancelled`, và khi `payment.refund.succeeded` mang `restoreVoucher=true`. Chỉ chuyển (b) khi benchmark cho thấy nghẽn. Job đối soát mỗi giờ so `used_*` với tổng `voucher_redemptions` (cảnh báo, không tự sửa).

## 6. C6 — Check-in quét trùng

- Một transaction: `UPDATE tickets SET status='CHECKED_IN' WHERE id=$t AND status='ISSUED'` + `INSERT checkins(result='ACCEPTED')`.
- Partial unique `checkins(ticket_id) WHERE result='ACCEPTED'` (INV-006) là backstop khi hai cổng quét cùng mili-giây; bên thua ghi `checkins(result='REJECTED_ALREADY_CHECKED_IN')` và Staff thấy cổng + giờ của lần quét đầu.
- Vé `LOCKED`/`VOIDED`/`REVOKED` → từ chối, ghi lý do.
- Thiết bị gửi lại cùng lượt quét (timeout, mất mạng ngắn): đầu transaction đọc `checkins WHERE scan_id=$s`; có rồi → trả **kết quả đã lưu**, không chạy lại `UPDATE` (nếu chạy lại sẽ ghi nhầm `REJECTED_ALREADY_CHECKED_IN` cho chính lượt đã nhận). Hai bản gửi lại song song: bên sau gặp `23505` trên `scan_id` → đọc lại theo `scan_id` và trả kết quả của bên trước.

```mermaid
sequenceDiagram
    participant G1 as Cổng 1
    participant G2 as Cổng 2
    participant TKT as TKT API
    participant DB as PostgreSQL
    G1->>TKT: scan vé T (scan s1)
    G2->>TKT: scan vé T (scan s2)
    TKT->>DB: TX1 UPDATE tickets CHECKED_IN WHERE status ISSUED
    TKT->>DB: TX2 UPDATE cùng dòng (chờ khóa TX1)
    TKT->>DB: TX1 INSERT checkins ACCEPTED, outbox, COMMIT
    TKT-->>G1: ACCEPTED
    DB-->>TKT: TX2 đánh giá lại, 0 dòng
    TKT->>DB: TX2 đọc vé, INSERT checkins REJECTED_ALREADY_CHECKED_IN, COMMIT
    TKT-->>G2: Từ chối, kèm cổng và giờ lần quét đầu
```

| t | TX1 (Cổng 1) | TX2 (Cổng 2) | Vé T |
|---|---|---|---|
| t0 | UPDATE → 1 dòng (giữ khóa) | UPDATE chờ khóa (≤ `lock_timeout` 1 s) | `ISSUED` → đang đổi |
| t1 | INSERT `ACCEPTED`, COMMIT | — | `CHECKED_IN` |
| t2 | — | Đánh giá lại `status='ISSUED'` → 0 dòng → INSERT `REJECTED_ALREADY_CHECKED_IN` | `CHECKED_IN` |

DB bảo đảm: một dòng vé + conditional UPDATE; backstop `uq_checkin_accepted` (nếu code bỏ điều kiện, `ACCEPTED` thứ hai trả `23505`). `55P03` khi quá `lock_timeout` → thiết bị retry **cùng** `scan_id`. Rủi ro: phân vùng `checkins` theo tháng làm unique không còn toàn cục ([constraints INV-006](../09-database/constraints.md#inv-006--check-in-một-lần)). Kiểm thử: C11, C20. **Mức kiểm chứng:** LOGICALLY VALIDATED.
- Check-in offline (FEAT-TKT-007, "Phase 2 mở rộng"): gói dữ liệu xác minh + đồng bộ sau; trùng được phát hiện khi đồng bộ (`REJECTED_DUPLICATE_OFFLINE`) và cảnh báo — nghĩa là offline **chấp nhận** khả năng vào trùng trong cửa sổ mất mạng, INV-006 chỉ bảo đảm cho lượt `ACCEPTED` online. Phase 2 cơ bản chỉ hỗ trợ online.

## 7. C7–C13

| Điểm | Cơ chế đề xuất |
|---|---|
| C7 Hoàn tiền đồng thời | `SELECT … FROM payments WHERE id=$p FOR UPDATE` (nguồn INV-005 là `payments.refunded_amount`), cộng dồn và chuyển refund `APPROVED` trong cùng transaction; backstop `ck_payment_refund`, partial unique `refund_items(order_item_id) WHERE active` ([transaction-strategy §2.3](../09-database/transaction-strategy.md#23-hoàn-tiền-mod-08-tx-3-tx-4)) |
| C8 Recovery giành ghế | Sau khi phương án được duyệt: tạo hold loại `RECOVERY`, ghế `AVAILABLE → RECOVERY_HOLD` bằng **cùng** cơ chế O1b; ghế đã bị khách khác giữ thì thuật toán matching phải chạy lại trên snapshot mới (trong giới hạn đã duyệt — có cần duyệt lại hay không là quyết định mở SOD-02, D17). Ghế bị sự cố: `SOLD → BLOCKED` (`INCIDENT`), vé vẫn hợp lệ đến khi khách được xử lý |
| C9 Sửa cấu hình | Optimistic lock qua cột `version`; lệch → `409` với mã lỗi `<CODE>_VERSION_CONFLICT` của module sở hữu |
| C10 Khu đứng | Bộ đếm có điều kiện — §2 Proposed Decision mục 5 |
| C11 Phê duyệt | Quyết định: `SELECT … FROM approval_requests WHERE id=$r FOR UPDATE`, kiểm `status='PENDING'` và người duyệt ≠ người yêu cầu (SoD) trong cùng transaction; partial unique `(subject_type, subject_id) WHERE status='PENDING'` chặn gửi trùng yêu cầu ([MOD-01 technical-design](../06-modules/01-account-identity/technical-design.md)) |
| C12 Khóa vé | `UPDATE tickets SET status='LOCKED', lock_reason=$r, lock_ref=$ref WHERE id=$t AND status='ISSUED'` — chỉ một lý do khóa thắng (`TRANSFER`, `RESALE` hoặc `RECOVERY`); bên thua nhận lỗi trạng thái vé của module mình. Phí chuyển nhượng giữ bằng `wallet_holds` (MOD-08) khi gửi yêu cầu, capture khi người nhận chấp nhận (D6) |
| C13 Worker | Lấy việc bằng `SELECT … FOR UPDATE SKIP LOCKED` (delivery `PENDING`/đến hạn retry, job đến hạn); gửi kênh ngoài idempotent theo `delivery_id` để retry sau crash không gửi hai lần ở phía người nhận (tối đa một bản ghi sink trùng — chấp nhận với kênh mô phỏng) |

## 8. Liên kết

[consistency-strategy.md](consistency-strategy.md) · [transaction-strategy.md](../09-database/transaction-strategy.md) · [ADR-012](../18-decisions/ADR-012-seat-hold-concurrency-control.md) · [ADR-008](../18-decisions/ADR-008-redis-usage.md) · [business-invariants.md](../03-business-analysis/business-invariants.md)

## Kiểm thử tranh chấp và lỗi bàn giao

Đây là các lịch thử thiết kế. Mỗi ca cần đối chiếu DB sau khi worker chạy bù, log theo correlationId và số lần tác động thực tế. Thử cả thứ tự ngược. Không suy ra thành công từ HTTP 2xx hoặc trạng thái cache.

| Điểm lỗi | Cơ chế và lý do | Lựa chọn khác và chi phí | Thử lỗi và điều kiện đạt |
|---|---|---|---|
| Cùng ghế, nhóm giao nhau | C1/C2 khóa có thứ tự, kiểm số dòng, unique bảo vệ khi ghi | Optimistic retry dễ dồn tải, SKIP LOCKED có thể từ chối khi đối thủ rollback | Giữ 1–3 và 3–5, rồi cùng một ghế, tối đa một nhóm thắng, không hold một phần |
| Nhiều tab, cache cũ | C3 và BR-BKG-019 đọc lại hold hiệu lực, kiểm phiên bản khi ghi | Chỉ khóa UI không chặn tab khác | Hai key khác nhau, chặn WS, không thêm hold hiệu lực, tải lại snapshot khi mất delta |
| Hết hạn khi bắt đầu thanh toán | C4 đọc đồng hồ sau khóa, grace chỉ cho giao dịch đã bắt đầu | Giờ đầu TX ổn định nhưng sai khi chờ khóa | Bắt đầu trước hạn 100 ms, chờ 300 ms, không thu. Với hold đã chuyển dùng succeeded_at |
| Thu muộn | WF14 ghi lệnh sau quyết định và giao sau commit, R2 bù khi relay chậm | Gọi PAY trực tiếp tạo phụ thuộc ngược và cửa sổ mất lệnh | Dừng relay, giải phóng ghế cho khách mới, phát lặp. Một refund, chủ mới giữ nguyên |
| Callback lặp hoặc đảo thứ tự | Inbox BR-PAY-055, guard terminal, unique theo đơn, tra provider khi lệch | Chỉ dùng event_id không nhận ra hai event cho cùng khoản thu | Đổi event_id nhưng cùng reference. Thử FAILED trước và sau SUCCEEDED, không ghi doanh thu hai lần |
| Client timeout và server restart | Ghi idempotency cùng kết quả, đọc trạng thái theo key trước khi thử lại | Tạo yêu cầu mới dễ trùng thu | Ngắt trước và sau COMMIT, thử lại cùng key, tối đa một tác động. Deadline vẫn theo DB |
| Lỗi phát vé | R5 và WF15 kiểm từng item, phát bù, PAY quyết định bồi hoàn | Hoàn ngay có thể đua với consumer | Dừng sau commit TKT trước ACK, chạy lại, đúng một vé mỗi item. Đơn 0 không sinh refund |
| Gửi thông báo lỗi | OPS thử lại delivery, giữ nguyên vé đã commit | Gửi trong TX kéo dài khóa | Giả lập lỗi gửi và retry, ticketId và chủ vé không đổi |
| Hai cổng | C6 cập nhật có điều kiện và unique lượt thành công | Offline chỉ phát hiện sau đồng bộ | Hai yêu cầu online, một ACCEPTED, một REJECTED_ALREADY_CHECKED_IN |
| Hoàn bị ngắt | WF16/24 khóa payment kiểm cả khoản đang chờ, bằng chứng thu hồi, tra kết quả theo refundId | Retry mù dễ chi hai lần | Mất ACK và dừng giữa lô, không chi hai lần, không vượt khoản hợp lệ, không nhả SOLD khác item |
| Hủy trong khi bán | Kiểm trạng thái suất khi ghi, tuần tự hóa lệnh giữ với hủy qua khóa dòng suất dùng chung cho bên giữ và độc quyền cho bên hủy. WF23/24 đối soát đơn đang xử lý | Chỉ dựa vào event hủy để lại cửa sổ nhận đơn. Khóa tăng thời gian chờ nên giữ TX ngắn | Cho hủy commit giữa đọc snapshot và giữ. Không có hold mới sau hủy. Đơn đã trả vào lô đúng một lần, thu muộn theo WF14 |

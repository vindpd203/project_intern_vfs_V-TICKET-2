# Concurrency Testing — V-TICKET 2.0

> **Dự kiến** — chưa thực thi, chưa có kết quả. Đây là tầng kiểm thử quan trọng nhất cho rủi ro **R02 bán trùng ghế** và **R03 thanh toán trùng/sát hạn**.
> "10.000 người cùng đặt một ghế" là **mục tiêu nghiên cứu**, không phải kết quả đã đạt. Gắn với PoC-01 (concurrency) và PoC-02 (idempotency).

## 1. Nguyên tắc

| Nguyên tắc | Cách làm |
|---|---|
| Race phải là race thật | Nhiều kết nối DB thật (pool ≥ 20), request phát song song qua HTTP vào app thật; không giả lập bằng mock |
| Kiểm hậu điều kiện ở DB | Sau mỗi lượt: truy vấn đếm trực tiếp (ghế, hold, payment, vé, check-in) — không tin response |
| Lặp nhiều lần | Race có tính xác suất: mỗi kịch bản chạy ≥ 20 lượt (CI) / ≥ 100 lượt (nightly); **một** vi phạm = fail |
| Ghi lại để tái lập | Seed, pool size, số worker, commit SHA, cấu hình máy trong log |
| Tách khỏi performance | Mục tiêu là **tính đúng** dưới tranh chấp; latency chỉ ghi nhận, không là tiêu chí pass |

Công cụ: Jest + Testcontainers cho bộ CI (quy mô nhỏ–vừa); k6 hoặc script Node phát tải cho quy mô 10.000 request (nightly trên `perf-lab`).

## 2. Kịch bản

| # | Kịch bản | Thiết lập | Kỳ vọng (điều kiện pass) | INV / BR | Module sở hữu TC |
|---|---|---|---|---|---|
| C01 | **10.000 request giữ cùng một ghế** (nghiêm ngặt, không dung sai) | 1 performance `ON_SALE`, 1 ghế `AVAILABLE`, 10.000 user khác nhau, mỗi user một `Idempotency-Key`. Phát bằng **start barrier** (mọi worker kết nối sẵn, cùng chờ một tín hiệu rồi gửi); ghi **log overlap** (`t_send`, `t_response` mỗi request) chứng minh các request chồng lấn thời gian — không có log overlap thì lượt chạy không được tính là C01 | **Đúng 1** response 201 và **đúng 9.999** response 409 `BKG_SEAT_UNAVAILABLE`; **0 response 5xx** (kể cả 503: bất kỳ 503/5xx nào = **FAIL C01**, không áp dụng ngưỡng 0,1% — ngưỡng đó chỉ của stress L6 và chạy tải NFR-011 tổng quát, xem [performance-testing §7](performance-testing.md#7-kế-hoạch-load-test-cho-giai-đoạn-implementation)); DB: ghế `HELD`, đúng 1 `seat_hold_items` thuộc hold `ACTIVE`; outbox đúng 1 `booking.hold.created` | INV-001 | BKG |
| C02 | C01 tiếp tục đến thanh toán | Người thắng checkout + thanh toán thành công | **0 double-sell**: đúng 1 đơn `PAID`, đúng 1 vé hợp lệ cho ghế | INV-001, INV-002 | BKG, TKT |
| C03 | Yêu cầu nhiều ghế chồng lấn | 1.000 request, mỗi request 2–6 ghế ngẫu nhiên (seed) trong 20 ghế | Mọi hold all-or-nothing; không ghế nào thuộc 2 hold hiệu lực; tổng ghế HELD = Σ ghế các hold thành công | INV-001 | BKG |
| C04 | Một user mở nhiều tab giữ ghế | 1 user, 50 request song song, ghế khác nhau | Số hold `ACTIVE` của user cho performance ≤ `hold.max_active_per_user_per_performance` (mặc định 1) | BR hold limit | BKG |
| C05 | Hết hạn đúng lúc thanh toán | Hold sát `expires_at` ở `PAYMENT_PENDING`; job expire và callback thanh toán thành công (`payment.payment.succeeded`) chạy song song | Trong `payment.grace_seconds`, sweeper **không** thu hồi ghế `PAYMENT_PENDING`. Kết quả: hoặc (hold `CONVERTED`, ghế `SOLD`, vé `ISSUED`) hoặc (hết TTL + grace: hold `EXPIRED`, ghế `AVAILABLE`, payment đến sau được hoàn tự động theo WF-GEN-014) — **không** có trạng thái lai | INV-001, INV-004, R03 | BKG, PAY |
| C06 | **Replay thanh toán idempotent** | 100 request song song cùng `Idempotency-Key` + body | Đúng 1 `payment_attempt` được tạo; mọi response giống nhau (201 hoặc 409 `GEN_IDEMPOTENCY_IN_PROGRESS` rồi kết quả đã lưu khi gọi lại) | INV-004 | PAY |
| C07 | Thanh toán song song khác key cho cùng đơn | 20 request, 20 key khác nhau, cùng `orderId` | Tối đa 1 payment `SUCCEEDED`; các attempt còn lại bị từ chối | INV-004 | PAY |
| C08 | Callback provider gửi trùng | Cùng callback thành công giao 10 lần song song | Đơn `PAID` một lần; một bộ `journal_entries`; vé phát một lần | INV-002, INV-003 | PAY |
| C09 | **Voucher race** | Voucher còn 1 lượt; 500 đơn khác nhau áp dụng song song | Đúng 1 `voucher_redemptions`; các đơn còn lại nhận lỗi voucher hết lượt; tổng tiền mỗi đơn tính lại đúng | INV-010 | PRC |
| C10 | Voucher giới hạn 1 lần/user | 1 user, 20 đơn song song | Đúng 1 redemption cho user | BR voucher | PRC |
| C11 | **Double check-in** | 1 vé `ISSUED`; 2 cổng × 25 lần quét song song | Đúng 1 `checkins` `ACCEPTED`; còn lại bị từ chối "đã check-in"; vé `CHECKED_IN` | INV-006 | TKT |
| C12 | Hoàn tiền song song | Đơn 2 vé; 2 refund từng phần + 1 refund toàn phần song song | Σ hoàn ≤ đã trả; sổ cái cân bằng | INV-005, INV-003 | PAY |
| C13 | Chuyển nhượng vs niêm yết bán lại | Cùng vé: transfer và tạo listing song song | Chỉ một thao tác thành công; vé có đúng 1 chủ | INV-007 | TKT, RSL |
| C14 | Ví mô phỏng chi song song | Số dư đủ cho 1 đơn; 10 thanh toán ví song song | Đúng 1 thành công; số dư không âm | INV-015 | PAY |
| C15 | Recovery giữ ghế vs khách giữ ghế | Hold `RECOVERY` (ghế → `RECOVERY_HOLD`) và 100 hold `CUSTOMER` (ghế → `HELD`) cùng ghế | Đúng 1 hold thắng; plan xử lý thiếu ghế bằng phương án khác | INV-001, INV-011 | RCV, BKG |
| C16 | Khu đứng (không số ghế) | Sức chứa 100; 1.000 request song song | Bộ đếm khu: giữ + đang thanh toán + đã bán + khóa ≤ 100; người thừa nhận 409 `BKG_ZONE_SOLD_OUT` (TC-BKG-063) | INV-009 | BKG |
| C17 | Phê duyệt song song | Cùng một `approval_requests` `PENDING`; 2 người duyệt khác nhau quyết định đồng thời; người yêu cầu cũng thử duyệt | Đúng 1 quyết định có hiệu lực ở mỗi bước; người yêu cầu bị từ chối (SoD); `identity.approval.*` phát đúng 1 lần | BR-ACC-052, BR-ACC-053 | ACC |
| C18 | **Nhóm chồng lấn cố định** (S2) | Hold A01–A03 và A03–A05 phát song song, lặp ≥ 100 lượt, đảo thứ tự gửi `seatIds` | Mỗi lượt: ≤ 1 hold thắng chứa A03; hold thua không để ghế nào `HELD`; 0 lỗi `40P01`; ghi tỉ lệ cả hai thua (âm tính giả) | INV-001 | BKG |
| C19 | **Sweeper vs bắt đầu thanh toán** (S3) | Hold `ACTIVE`, `expires_at` cách 0–200 ms; sweeper và API-BKG-022 chạy song song; thêm lượt tiêm trễ 300 ms khi giữ khóa | Hoặc `PAYMENT_PENDING` với `decision_at < expires_at`, hoặc `EXPIRED` và 409 `BKG_HOLD_EXPIRED` — không có payment `PENDING` cho hold `EXPIRED`; 0 deadlock giữa sweeper và T3/T4/T5 | INV-001, INV-004 | BKG |
| C20 | **Quét lặp cùng `scan_id`** | Một vé `ISSUED`; thiết bị gửi cùng `scan_id` 5 lần song song + 1 lần sau commit | Đúng 1 dòng `checkins` cho `scan_id`; mọi response = `ACCEPTED`; không có `REJECTED_ALREADY_CHECKED_IN` cho chính lượt đó | INV-006 | TKT |
| C21 | **Checkout hai tab khác key** (S4) | Một hold; 2 tab tạo đơn với 2 key khác nhau, rồi 2 tab bắt đầu thanh toán | Đúng 1 `orders` cho hold (409 `BKG_ORDER_ALREADY_EXISTS` cho bên sau); ≤ 1 payment `PENDING`, ≤ 1 `SUCCEEDED`; cùng key khác body → 422 `GEN_IDEMPOTENCY_KEY_REUSED` | INV-004, BR-BKG-012 | BKG, PAY |

Mỗi dòng sẽ được định nghĩa thành `TC-<CODE>-NNN` loại `concurrency` trong `test-cases.md` của module sở hữu (cột cuối).

## 3. Truy vấn kiểm hậu điều kiện (minh họa)

> Tên bảng/cột theo [data-model BKG §3](../06-modules/04-booking-engine/data-model.md), [data-model TKT §2](../06-modules/09-ticket-checkin/data-model.md), [data-model PAY §2.7–2.8](../06-modules/08-wallet-payment/data-model.md) và [data-dictionary](../09-database/data-dictionary.md). Mỗi truy vấn phải được thử với bộ phản ví dụ ở cuối mục này trước khi dùng làm oracle (VT-P567-007).

```sql
-- INV-001 (ghế đánh số): không ghế nào thuộc quá một hold hiệu lực.
-- Lọc performance_seat_id IS NOT NULL: dòng khu đứng có NULL, GROUP BY sẽ gom chúng thành một nhóm giả.
SELECT shi.performance_seat_id, count(*)
FROM seat_hold_items shi JOIN seat_holds h ON h.id = shi.hold_id
WHERE shi.performance_seat_id IS NOT NULL AND shi.is_active
  AND h.status IN ('ACTIVE','PAYMENT_PENDING')
GROUP BY shi.performance_seat_id HAVING count(*) > 1;   -- kỳ vọng: 0 dòng

-- INV-001 (nhất quán ghế ↔ hold, domain-model §3.4): item active phải thuộc hold hiệu lực mà ghế trỏ tới,
-- và ghế ở đúng trạng thái theo hold. Bắt được hold nằm trên ghế SOLD/AVAILABLE và item active của hold đã kết thúc.
-- IS NOT DISTINCT FROM: hold_id NULL không được làm mất dòng vi phạm.
SELECT shi.performance_seat_id, h.id AS hold_id, h.status AS hold_status, ps.status AS seat_status
FROM seat_hold_items shi
JOIN seat_holds h ON h.id = shi.hold_id
JOIN performance_seats ps ON ps.id = shi.performance_seat_id
WHERE shi.is_active
  AND NOT ( ps.hold_id IS NOT DISTINCT FROM h.id
        AND ( (h.status = 'ACTIVE'
               AND ps.status = CASE WHEN h.hold_type = 'RECOVERY' THEN 'RECOVERY_HOLD' ELSE 'HELD' END)
           OR (h.status = 'PAYMENT_PENDING' AND ps.status = 'PAYMENT_PENDING')));   -- kỳ vọng: 0 dòng

-- INV-001 (chiều ngược): ghế đang giữ phải có đúng item active của hold hiệu lực mà nó trỏ tới
SELECT ps.id, ps.status, ps.hold_id
FROM performance_seats ps
WHERE ps.status IN ('HELD','PAYMENT_PENDING','RECOVERY_HOLD')
  AND NOT EXISTS (SELECT 1 FROM seat_hold_items shi JOIN seat_holds h ON h.id = shi.hold_id
                  WHERE shi.performance_seat_id = ps.id AND shi.is_active
                    AND h.id = ps.hold_id AND h.status IN ('ACTIVE','PAYMENT_PENDING'));   -- kỳ vọng: 0 dòng

-- INV-001/INV-009 (khu đứng): kiểm riêng theo sức chứa, KHÔNG theo trùng dòng
SELECT z.id
FROM performance_zone_inventories z
LEFT JOIN (
  SELECT shi.zone_inventory_id, sum(shi.quantity) AS held
  FROM seat_hold_items shi JOIN seat_holds h ON h.id = shi.hold_id
  WHERE shi.zone_inventory_id IS NOT NULL AND shi.is_active
    AND h.status IN ('ACTIVE','PAYMENT_PENDING')
  GROUP BY shi.zone_inventory_id) a ON a.zone_inventory_id = z.id
WHERE z.held_qty + z.sold_qty + z.blocked_qty + z.reserved_qty > z.capacity
   OR coalesce(a.held, 0) <> z.held_qty;                  -- kỳ vọng: 0 dòng

-- INV-002 (a): mỗi ghế và mỗi order item có tối đa một vé hợp lệ — xét mọi trạng thái ghế, không chỉ SOLD
SELECT 'seat' AS kind, performance_seat_id::text AS ref FROM tickets
WHERE performance_seat_id IS NOT NULL AND status IN ('ISSUED','LOCKED','CHECKED_IN')
GROUP BY performance_seat_id HAVING count(*) > 1
UNION ALL
SELECT 'item', order_item_id::text FROM tickets
WHERE status IN ('ISSUED','LOCKED','CHECKED_IN')
GROUP BY order_item_id HAVING count(*) > 1;                                         -- kỳ vọng: 0 dòng

-- INV-002 (b): vé hợp lệ chỉ được nằm trên ghế SOLD của đúng order item đó
SELECT t.id, ps.status FROM tickets t JOIN performance_seats ps ON ps.id = t.performance_seat_id
WHERE t.status IN ('ISSUED','LOCKED','CHECKED_IN')
  AND (ps.status <> 'SOLD' OR ps.order_item_id IS DISTINCT FROM t.order_item_id);   -- kỳ vọng: 0 dòng

-- INV-002 (c): ghế SOLD có đúng một vé hợp lệ. Chỉ chạy sau khi drain: không còn outbox chưa publish
-- và consumer đã xử lý hết (phát hành vé là bất đồng bộ; chạy sớm sẽ báo sai).
-- Loại trừ theo đúng item được hoàn: refund FULL theo đơn, refund PARTIAL theo refund_items (PAY §2.8, đề xuất).
SELECT ps.id FROM performance_seats ps
JOIN order_items oi ON oi.id = ps.order_item_id
LEFT JOIN tickets t ON t.performance_seat_id = ps.id AND t.status IN ('ISSUED','LOCKED','CHECKED_IN')
WHERE ps.status = 'SOLD'
  AND NOT EXISTS (
        SELECT 1 FROM refunds r
        WHERE r.status IN ('APPROVED','PROCESSING') AND r.reason <> 'DUPLICATE_CHARGE'
          AND ( (r.kind = 'FULL' AND r.order_id = oi.order_id)
             OR EXISTS (SELECT 1 FROM refund_items ri
                        WHERE ri.refund_id = r.id AND ri.active AND ri.order_item_id = ps.order_item_id)))
GROUP BY ps.id HAVING count(t.id) <> 1;                                             -- kỳ vọng: 0 dòng
-- Chỉ APPROVED/PROCESSING được loại trừ (DM-OPEN-02, phương án A: vé đã thu hồi, tiền chưa chi xong).
-- Refund FAILED hoặc SUCCEEDED mà ghế vẫn SOLD không được loại trừ: phải bị báo để Accountant đối soát.
-- Refund một phần chỉ loại trừ ghế được hoàn; các ghế còn lại của cùng đơn vẫn bị kiểm.

-- Hold một phần hoặc rỗng (C03, C18): hold hiệu lực phải giữ đủ seat_count.
-- LEFT JOIN + coalesce: hold mất toàn bộ item (không còn dòng active) vẫn bị phát hiện.
SELECT h.id, h.seat_count, coalesce(sum(i.quantity), 0) AS actual
FROM seat_holds h LEFT JOIN seat_hold_items i ON i.hold_id = h.id AND i.is_active
WHERE h.status IN ('ACTIVE','PAYMENT_PENDING')
GROUP BY h.id, h.seat_count HAVING coalesce(sum(i.quantity), 0) <> h.seat_count;   -- kỳ vọng: 0 dòng

-- C19: không có thanh toán bắt đầu sau hạn
SELECT id FROM seat_holds
WHERE status = 'PAYMENT_PENDING' AND payment_deadline_at IS NULL;      -- kỳ vọng: 0 dòng (CHECK cũng chặn)
SELECT p.id FROM payments p JOIN orders o ON o.id = p.order_id JOIN seat_holds h ON h.id = o.hold_id
WHERE p.status = 'PENDING' AND h.status = 'EXPIRED';                    -- kỳ vọng: 0 dòng ngay sau lượt C19

-- C20 / INV-006: mỗi scan_id đúng một dòng; mỗi vé tối đa một ACCEPTED
SELECT scan_id FROM checkins GROUP BY scan_id HAVING count(*) > 1;                                -- kỳ vọng: 0 dòng
SELECT ticket_id FROM checkins WHERE result = 'ACCEPTED' GROUP BY ticket_id HAVING count(*) > 1;  -- kỳ vọng: 0 dòng
SELECT count(*) FROM checkins WHERE scan_id = :retried_scan_id;  -- kỳ vọng: 1 sau mọi lần gửi lại (retry không thêm dòng)
```

### Phản ví dụ bắt buộc cho oracle (fixture, chạy trước C01–C21)

Mỗi oracle phải **bắt được** lỗi cố ý và **không báo** ca hợp lệ. Fixture tổng hợp, ghi seed; **Planned**, chưa chạy.

| # | Fixture | Truy vấn | Kỳ vọng |
|---|---|---|---|
| F-O1 | Hai hold đứng hợp lệ: cùng `zone_inventory_id`, `performance_seat_id` NULL, tổng `quantity` ≤ `capacity` | INV-001 (ghế) | 0 dòng — không báo trùng; truy vấn khu đứng cũng 0 dòng |
| F-O2 | Hai hold đứng vượt sức chứa (tổng `quantity` > `capacity`) | Khu đứng | ≥ 1 dòng (bắt được) |
| F-O3 | Hold `ACTIVE`, `seat_count = 2`, mọi item `is_active = false` (hold rỗng) | Hold một phần/rỗng | 1 dòng với `actual = 0` |
| F-O4 | Hold `ACTIVE`, `seat_count = 3`, chỉ 2 item active | Hold một phần/rỗng | 1 dòng với `actual = 2` |
| F-O5 | Một ghế `performance_seat_id` nằm trong hai hold `ACTIVE` (bỏ index tạm trong DB thử) | INV-001 (ghế) | 1 dòng với `count = 2` |
| F-O6 | Cùng `scan_id` gửi lại 5 lần, ca đúng (idempotent) và ca sai (cố ý chèn dòng thứ hai) | C20 | Ca đúng: `count = 1`, 0 dòng trùng; ca sai: truy vấn trùng `scan_id` trả 1 dòng |
| F-O7 | Ghế `SOLD` có refund `FULL` `PROCESSING` và vé đã `REVOKED`; ghế `SOLD` khác có refund `FULL` `FAILED`, vé `REVOKED` | INV-002 (c) | Ghế đầu không bị báo; ghế sau bị báo |
| F-O8 | Item active của hold `ACTIVE` trên ghế đã `SOLD` (bỏ CHECK/index tạm trong DB thử) | INV-001 (nhất quán ghế ↔ hold) | 1 dòng, `seat_status = SOLD` |
| F-O9 | Ghế `HELD` có `hold_id` trỏ tới hold `EXPIRED` | INV-001 (chiều ngược) | 1 dòng; hold `ACTIVE` hợp lệ với ghế `HELD` thì 0 dòng |
| F-O10 | Vé `ISSUED` trên ghế `AVAILABLE`; vé `ISSUED` trên ghế `SOLD` của order item khác | INV-002 (b) | 2 dòng |
| F-O11 | Đơn 2 ghế A, B đều `SOLD`; refund `PARTIAL` `PROCESSING` chỉ có `refund_items` cho A, vé A `REVOKED`; B mất vé | INV-002 (c) | Chỉ B bị báo (A được loại trừ, B không bị che) |

### Tiền kiểm chứng bằng mô hình (21/12/2026, không thay thế các ca trên)

Một script mô hình (Node, chạy ngoài repository, không dùng PostgreSQL) duyệt **mọi** interleaving của giao thức khóa dòng: (a) 3 transaction cùng một ghế → luôn đúng 1 thắng; (b) A01–A03 vs A03–A05 khóa theo `id` → 0 deadlock, 0 giữ một phần ở cả chế độ chờ và `SKIP LOCKED`; (c) đối chứng hai transaction khóa ngược thứ tự ở chế độ chờ → tồn tại trạng thái deadlock; (d) ranh giới `expires_at > decision_at` vs `expires_at <= decision_at` qua 18.522 tổ hợp → 0 vi phạm. Kết quả này chỉ chứng minh **logic giao thức**, không chứng minh hành vi `READ COMMITTED`, `SKIP LOCKED` hay hiệu năng của PostgreSQL — vẫn bắt buộc C01–C21 trên DB thật.

Tên cột cuối cùng theo [data-dictionary](../09-database/data-dictionary.md).

## 4. Hai phương án khóa được so sánh (PoC-01 → ADR-012)

| Phương án | Chạy C01–C05, C15, C16 | Ghi nhận |
|---|---|---|
| A. `UPDATE performance_seats SET status='HELD' … WHERE id = ANY($ids) AND status='AVAILABLE'`, so số dòng, rollback nếu thiếu (khu đứng: `UPDATE` bộ đếm có điều kiện sức chứa). Đo hai biến thể khóa: O1b `ORDER BY id FOR NO KEY UPDATE SKIP LOCKED` (baseline ADR-012) và A′ cùng câu nhưng chờ khóa | Bắt buộc | Tính đúng, latency p95/p99, tỷ lệ deadlock/retry, tỉ lệ âm tính giả (O1b), số connection chờ (A′) |
| B. Redis lock theo ghế + ghi PostgreSQL | Chỉ khi ADR-008 xem xét Redis | Như trên + hành vi khi Redis mất (xem [failure-simulation](failure-simulation.md)) |

Cả hai phương án phải **pass tính đúng**; chọn theo độ phức tạp và số đo. Không công bố số đo khi chưa chạy.

## 5. Liên kết

[concurrency-strategy](../08-system-design/concurrency-strategy.md) · [ADR-012](../18-decisions/ADR-012-seat-hold-concurrency-control.md) · [performance-testing](performance-testing.md) · [error-handling §5](../13-engineering/error-handling.md)

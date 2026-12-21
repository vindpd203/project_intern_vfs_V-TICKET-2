# ADR-012 — Cơ chế chống tranh chấp khi giữ ghế

| Trường | Giá trị |
|---|---|
| Status | Proposed (chờ PoC-01) |
| Date | 20/12/2026 |
| Nguồn | Mindmap: rủi ro "R02 bán trùng ghế", "PoC-01 concurrency", kiểm chứng "Không bán trùng ghế" |
| Modules ảnh hưởng | MOD-04 (sở hữu), MOD-15, MOD-12 (hold `ALLOCATION`/`RECOVERY` dùng cùng cơ chế) |
| Invariants liên quan | INV-001, INV-009, INV-014 |

## Context

PostgreSQL là nguồn sự thật ([ADR-002](ADR-002-postgresql-seat-source-of-truth.md), Accepted). Cần chọn cách ghi `performance_seats`
sao cho: chỉ một hold thắng mỗi ghế, hold 1–6 ghế là tất cả-hoặc-không, không deadlock khi hai hold chồng lấn,
và request thua trả lời nhanh khi nhiều người cùng nhắm một ghế (mục tiêu nghiên cứu 10.000 người/1 ghế — chưa đo).

## Options

| Option | Advantages | Disadvantages |
|---|---|---|
| O1. Conditional `UPDATE … WHERE status='AVAILABLE'` trong một transaction | Atomic, DB làm trọng tài, một câu lệnh | Request thua chờ khóa; thứ tự khóa không xác định → nguy cơ deadlock |
| O1b. O1 + khóa theo thứ tự `id` với `FOR UPDATE SKIP LOCKED` | Không chờ, không deadlock | Âm tính giả khi transaction đang giữ khóa bị rollback |
| O2. `SELECT … FOR UPDATE` rồi kiểm tra ở code | Logic rõ | Hai round-trip, giữ khóa lâu hơn |
| O3. Redis lock theo ghế rồi ghi DB | Từ chối cực nhanh | Hai nguồn sự thật; lock hết hạn sai thời điểm |
| O4. Advisory lock | Không khóa dòng | Quên lấy lock = bán trùng; không gắn dữ liệu |

Phân tích chi tiết: [concurrency-strategy.md §2](../08-system-design/concurrency-strategy.md#2-c1c2--giữ-ghế).

## Decision (proposed)

O1b (conditional UPDATE có thứ tự + `SKIP LOCKED`) trong một transaction ngắn, kèm backstop ràng buộc DB
(`CHECK` status/hold_id, partial unique cho hold đang hiệu lực), `lock_timeout`, và các lớp giảm tải phía trước
(phòng chờ MOD-05, rate limit, pre-check đọc). O3 chỉ được xem xét như **pre-filter** nếu PoC-01 chứng minh DB là nút cổ chai ([ADR-008](ADR-008-redis-usage.md)).

## Consequences

- Khách có thể nhận `409 BKG_SEAT_UNAVAILABLE` cho ghế vừa được trả lại → UI gợi ý ghế thay thế.
- Mọi đường ghi `performance_seats` (hold khách, `ALLOCATION`, `RECOVERY`, block) dùng chung một repository method để không có đường đi tắt.
- Thứ tự trong transaction: idempotency → INSERT `seat_holds` (FK `performance_seats.hold_id` không deferrable) → khóa ghế `ORDER BY id FOR NO KEY UPDATE SKIP LOCKED` → `UPDATE … AND status='AVAILABLE'`, `rowCount = n` → items, outbox. `FOR NO KEY UPDATE` là đủ cho `UPDATE` và không chặn kiểm tra FK.
- Sweeper và mọi job nhả hold theo cùng thứ tự `orders` → `seat_holds` → `performance_seats`, đọc ứng viên không khóa, mỗi hold một transaction ([transaction-strategy §3](../09-database/transaction-strategy.md#3-thứ-tự-khóa-chống-deadlock)).

## Rà soát Phase 3 (21/12/2026)

| Mục | Kết quả | Mức kiểm chứng |
|---|---|---|
| Không thể hai hold hiệu lực cho một ghế | Chứng minh 5 bước tại [concurrency-strategy S1](../08-system-design/concurrency-strategy.md#kịch-bản-s1--hai-khách-cùng-giữ-ghế-a03-phase-3) | LOGICALLY VALIDATED + SIMULATED (mô hình trừu tượng) |
| Không deadlock, không giữ một phần (A01–A03 vs A03–A05) | S2; đối chứng khóa không thứ tự có deadlock | LOGICALLY VALIDATED + SIMULATED |
| Lệch tài liệu đã sửa | Thứ tự INSERT hold/ghế trong [transaction-strategy §2.1](../09-database/transaction-strategy.md#21-giữ-ghế-mod-04-t1-api-bkg-003); sweeper khóa ngược thứ tự trong [MOD-04 technical-design §6](../06-modules/04-booking-engine/technical-design.md#6-expiry-p4); T4 dùng `now()` thay vì `clock_timestamp()` sau khóa | Đã sửa tài liệu |
| Hành vi thật của PostgreSQL, hiệu năng, tỉ lệ âm tính giả | Chưa đo | **Chưa EMPIRICALLY TESTED** — status giữ Proposed |

## Validation needed

| Bằng chứng | Cách đo | Tiêu chí |
|---|---|---|
| Không bán trùng | PoC-01: k6/Testcontainers, nhiều người dùng ảo cùng một ghế | Đúng 1 thành công; 0 vi phạm INV-001 |
| Không deadlock | Hai nhóm hold chồng lấn ngẫu nhiên, lặp nhiều lần | 0 lỗi deadlock |
| So sánh O1 vs O1b (vs O3 nếu cần) | Cùng kịch bản, cùng máy | Ghi p95/p99, tỷ lệ lỗi, số connection chờ — số thật, kèm cấu hình máy (R07) |
| Âm tính giả của O1b chấp nhận được | C18: tỉ lệ cả hai hold thua; C01 với người thắng bị rollback cưỡng bức | Ngưỡng do PO/Tech Lead chốt sau đo; vượt ngưỡng → chuyển A′ (chờ khóa có thứ tự) |
| Sweeper không deadlock với thanh toán | C19 | 0 `40P01`; không có payment `PENDING` cho hold `EXPIRED` |

**Điều kiện chuyển Accepted:** C01, C03, C05, C18, C19 pass trên PostgreSQL thật (Testcontainers) ≥ 100 lượt mỗi ca, kèm cấu hình máy. **Điều kiện xem lại:** p95 POST /holds vượt ngưỡng ở tải mục tiêu quy đổi, hoặc tỉ lệ âm tính giả vượt ngưỡng.

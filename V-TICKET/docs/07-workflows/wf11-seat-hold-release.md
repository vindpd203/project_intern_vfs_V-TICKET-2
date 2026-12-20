# WF-GEN-011 — Giữ ghế và giải phóng ghế (đặc tả WF11)

> Luồng xuyên module cho vòng đời **hold loại `CUSTOMER`**: tạo hold, tranh chấp cùng một ghế, nhiều tab, tải lại trang, mất kết nối, khách bỏ ghế và job hết hạn.
> Hold `ALLOCATION` (MOD-15) và `RECOVERY` (MOD-12) thuộc [WF-GEN-010](wf10-global-seat-optimization.md) và [WF-GEN-022](wf22-bulk-reallocation.md).
> Trạng thái: **⬜ Not Started (Planned)**. Con số "10.000 người cùng đặt một ghế", "giữ ghế 5 phút", "tối đa 6 vé/đơn" là **mục tiêu nghiên cứu/cấu hình mặc định**, chưa được đo hay đạt được.

## 1. Tổng quan

| Mục | Nội dung |
|---|---|
| ID | `WF-GEN-011` (= WF11 trong [product-specification-v2.md §VI](../04-requirements/product-specification-v2.md)) |
| Module | MOD-04 BKG (chính, sở hữu `performance_seats`, `seat_holds`); hỗ trợ: MOD-05 WRM (admission token), MOD-07 PRC (khóa giá trong hold), MOD-14 OPS (scheduler, WebSocket gateway) |
| Actor | ROLE-02 CUSTOMER (giữ/bỏ ghế); ROLE-07 OPERATOR (force-release có lý do); hệ thống: sweeper hết hạn, broadcaster WebSocket. ROLE-01 GUEST chỉ xem sơ đồ, không giữ được ghế |
| Trigger | Customer bấm "Giữ ghế" trên SCR-BKG-001; Customer bỏ một ghế / bỏ hết; `seat_holds.expires_at ≤ now()`; Operator force-release; `catalog.performance.cancelled` |
| Input | `performanceId`, `performanceSeatIds[]` (1..`order.max_tickets` = 6), admission token (nếu phòng chờ bật), `expectedPriceVersions`, header `Idempotency-Key` |
| Điều kiện trước | Người dùng đã đăng nhập và không bị khóa; suất diễn `ON_SALE` với đợt mở bán đang mở (BR-BKG-009); tồn kho `performance_seats` đã khởi tạo (FEAT-BKG-018); user chưa có hold `ACTIVE`/`PAYMENT_PENDING` khác cho suất diễn (`hold.max_active_per_user_per_performance` = 1) |
| Kết quả / điều kiện sau | Thành công: `seat_holds` `ACTIVE`, `expires_at = now + hold.ttl_seconds` (300 s mặc định), mọi ghế `AVAILABLE → HELD`, giá khóa trong `price_locks`. Giải phóng/hết hạn: hold `RELEASED`/`EXPIRED`, ghế `HELD → AVAILABLE`, đơn `PENDING_PAYMENT` (nếu có) `CANCELLED`/`EXPIRED` |
| Phase | Phase 2 — Hoàn thiện hệ thống bán vé |

## 2. Các bước chính

1. **Tải sơ đồ.** Customer Portal tải layout theo `seat_map_version` và snapshot trạng thái (API-BKG-001), đăng ký WS `seat.status_changed` theo suất diễn ([WF-BKG-005](../06-modules/04-booking-engine/workflows.md)).
2. **Khôi phục hold sẵn có.** Trước khi cho chọn, client gọi API-BKG-005 (`/me/holds/active?performanceId=`). Có hold → hiển thị ghế đang giữ và đồng hồ theo `expiresAt` của server (FEAT-BKG-004), không tạo hold mới.
3. **Gửi yêu cầu giữ ghế** API-BKG-003 với `Idempotency-Key`. Rate limit 5 request/10 giây/user/suất diễn (BR-BKG-024).
4. **Kiểm tra trước transaction:** admission token hợp lệ, đúng user và suất diễn (BR-BKG-005); số ghế ≤ 6 (BR-BKG-003); mọi ghế cùng suất diễn (BR-BKG-007, INV-014); hạng vé thuộc đợt bán `ACTIVE` và tổng vé giữ + mua của user trong đợt ≤ `per_user_limit` (FEAT-BKG-021, BR-BKG-033).
5. **Một transaction BKG** (all-or-nothing, BR-BKG-008):
   1. INSERT `seat_holds` (`hold_type = CUSTOMER`, `ACTIVE`) — partial unique index `(user_id, performance_id)` với hold hiệu lực chặn hold thứ hai.
   2. `UPDATE performance_seats SET status='HELD', hold_id=:hold, version=version+1 WHERE id IN (:ids ORDER BY id) AND status='AVAILABLE'`.
   3. Số dòng cập nhật ≠ số ghế yêu cầu → ROLLBACK, trả `409 BKG_SEAT_UNAVAILABLE` kèm danh sách ghế không còn trống.
   4. PRC `lockPrices(tx, …)` (API-PRC-023) ghi `price_locks` `ACTIVE`; phiên bản giá đã đổi → ROLLBACK, `409` yêu cầu xác nhận giá mới ([WF-PRC-003](../06-modules/07-dynamic-pricing/workflows.md)).
   5. INSERT `seat_hold_items`, `outbox_messages` (`booking.hold.created`), lưu `idempotency_records`.
6. **Phát trạng thái.** Outbox relay ([WF-OPS-004](../06-modules/14-infrastructure-devops/workflows.md)) phát `booking.hold.created`; broadcaster đẩy delta `seat.status_changed` có `seq` tăng đơn điệu (BR-BKG-018); WRM đánh dấu admission token đã dùng.
7. **Trong thời gian giữ.** Customer có thể thêm ghế (API-BKG-006, vẫn ≤ 6), bỏ một ghế (API-BKG-007) hoặc đổi ghế nguyên tử — giữ ghế mới rồi mới trả ghế cũ trong một transaction, tối đa `hold.max_swaps` lần (API-BKG-025, FEAT-BKG-023, BR-BKG-036) — khi đơn **chưa** xác nhận. T-60 giây: WS `hold.expiring` trên kênh user.
8. **Kết thúc hold** theo một trong các nhánh: tạo đơn và thanh toán ([WF-GEN-012](wf12-order-voucher.md), [WF-GEN-013](wf13-payment-ticket-issuance.md)); khách bỏ hết (API-BKG-008) → `RELEASED`; hết TTL → `EXPIRED` (bước 9); Operator force-release (API-BKG-019) → `RELEASED`.
9. **Job hết hạn** (sweeper 5 giây + kiểm tra lazy, BR-BKG-017): `SELECT … WHERE status='ACTIVE' AND expires_at ≤ now() ORDER BY expires_at LIMIT 500 FOR UPDATE SKIP LOCKED`; mỗi hold một transaction: hold `EXPIRED`, ghế `HELD → AVAILABLE` với điều kiện `hold_id = :hold AND status = 'HELD'`, đơn `PENDING_PAYMENT → EXPIRED`, `price_locks` `RELEASED`, voucher `RELEASED`, outbox `booking.hold.expired` (+ `booking.order.expired`). Hold `PAYMENT_PENDING` **không** bị thu hồi trước `expires_at + payment.grace_seconds` ([WF-GEN-013](wf13-payment-ticket-issuance.md), [WF-GEN-014](wf14-late-payment-after-hold-expiry.md)).

## 3. Sơ đồ tuần tự

```mermaid
sequenceDiagram
    autonumber
    actor C as Customer
    participant FE as Customer Portal
    participant WRM as MOD-05 WRM
    participant BKG as MOD-04 BKG
    participant PRC as MOD-07 PRC
    participant DB as PostgreSQL
    participant OB as Outbox relay
    participant WS as WS gateway
    C->>FE: Mở trang chọn ghế
    FE->>BKG: GET /me/holds/active?performanceId=P
    BKG-->>FE: Không có hold hiệu lực
    C->>FE: Chọn ghế S1, S2 và bấm Giữ ghế
    FE->>BKG: POST /holds, Idempotency-Key K, token, seatIds
    BKG->>WRM: Xác minh admission token
    WRM-->>BKG: Hợp lệ
    BKG->>DB: BEGIN, INSERT seat_holds ACTIVE
    BKG->>DB: UPDATE performance_seats HELD WHERE status = AVAILABLE
    alt Cập nhật đủ 2 dòng
        BKG->>PRC: lockPrices trong cùng transaction
        PRC->>DB: INSERT price_locks ACTIVE
        BKG->>DB: INSERT items, outbox booking.hold.created, COMMIT
        BKG-->>FE: 201 holdId, expiresAt
        OB->>WS: booking.hold.created
        WS-->>FE: seat.status_changed S1 S2 HELD
    else Thiếu dòng
        BKG->>DB: ROLLBACK
        BKG-->>FE: 409 BKG_SEAT_UNAVAILABLE
    end
    Note over BKG,WS: T-60 giây gửi hold.expiring
    alt Khách bỏ hết ghế
        FE->>BKG: DELETE /holds/holdId
        BKG->>DB: hold RELEASED, ghế AVAILABLE, outbox booking.hold.released
    else Hết TTL
        BKG->>DB: Sweeper: hold EXPIRED, ghế AVAILABLE, outbox booking.hold.expired
    end
    OB->>WS: Phát delta seat.status_changed AVAILABLE
```

## 4. Sơ đồ quyết định

```mermaid
flowchart TD
    A["Yêu cầu giữ ghế"] --> B{"Idempotency-Key đã có?"}
    B -->|"Có, cùng payload"| B1["Trả response đã lưu"]
    B -->|"Có, khác payload"| B2["422 GEN_IDEMPOTENCY_KEY_REUSED"]
    B -->|"Không"| C{"Suất diễn ON_SALE và đợt bán mở?"}
    C -->|"Không"| C1["409 BKG_SALES_NOT_OPEN"]
    C -->|"Có"| D{"Phòng chờ bật và token hợp lệ?"}
    D -->|"Token sai hoặc hết hạn"| D1["403 BKG_ADMISSION_REQUIRED, về phòng chờ"]
    D -->|"Hợp lệ hoặc không có phòng chờ"| E{"Đã có hold hiệu lực cho suất này?"}
    E -->|"Có"| E1["409 BKG_ACTIVE_HOLD_EXISTS, client gắn vào hold cũ"]
    E -->|"Không"| F{"Số ghế từ 1 đến 6, cùng suất diễn?"}
    F -->|"Không"| F1["422 BKG_MAX_TICKETS_EXCEEDED hoặc BKG_MIXED_PERFORMANCE"]
    F -->|"Có"| G{"UPDATE có điều kiện đủ số dòng?"}
    G -->|"Không"| G1["ROLLBACK, 409 BKG_SEAT_UNAVAILABLE"]
    G -->|"Có"| H{"Giá còn đúng phiên bản?"}
    H -->|"Không"| H1["ROLLBACK, 409 giá đã đổi, xác nhận lại"]
    H -->|"Có"| I["Hold ACTIVE, ghế HELD, đếm ngược 300 giây"]
    I --> J{"Sự kiện tiếp theo"}
    J -->|"Tạo đơn và thanh toán"| K["WF-GEN-012 và WF-GEN-013"]
    J -->|"Khách bỏ ghế"| L["Hold RELEASED, ghế AVAILABLE"]
    J -->|"Hết TTL"| M["Hold EXPIRED, ghế AVAILABLE, đơn EXPIRED"]
    J -->|"Operator force-release"| L
```

## 5. Nhánh xử lý

| Nhánh | Điều kiện | Xử lý |
|---|---|---|
| Success | Đủ ghế `AVAILABLE`, giá khớp | Hold `ACTIVE`, ghế `HELD`, đồng hồ đếm ngược từ `expiresAt` server |
| Alternative — **tranh chấp 10.000 người cùng một ghế** (mục tiêu nghiên cứu) | Rất nhiều request chứa cùng `performanceSeatId` gần như đồng thời | Xem §5.1. Đúng **một** request thắng (INV-001), mọi request còn lại `409` nhanh, không bị treo, không giữ một phần |
| Alternative — nhiều tab / nhiều thiết bị | Tab B mở khi tab A đang giữ ghế (FEAT-BKG-010) | Tab B gọi API-BKG-005 và hiển thị **cùng** hold (BR-BKG-019). Nếu tab B vẫn POST hold → `409 BKG_ACTIVE_HOLD_EXISTS`, client gắn vào hold cũ. Thay đổi ở tab A lan sang tab B qua BroadcastChannel và WS `hold.status_changed` kênh `user:{userId}` ([WF-BKG-006](../06-modules/04-booking-engine/workflows.md)) |
| Alternative — tải lại trang | Reload, đóng/mở lại trình duyệt khi hold còn hạn | Bước 2: khôi phục từ API-BKG-005, không dựa vào state cục bộ; đồng hồ tính lại theo `expiresAt` của server |
| Alternative — mất kết nối | WS mất heartbeat, mạng di động chập chờn (FEAT-BKG-013) | Hold **không** bị giải phóng vì mất kết nối (BR-BKG-020). Khi kết nối lại: resubscribe với `lastSeq`; có gap → delta bù API-BKG-002; ngoài buffer 5 phút/10.000 delta → `410 BKG_SEQUENCE_TOO_OLD` → tải lại snapshot |
| Alternative — thêm/bỏ một ghế | Chưa có đơn | API-BKG-006 (ghế mới cũng qua UPDATE có điều kiện) / API-BKG-007; đã có đơn → `409 BKG_HOLD_HAS_ORDER` (BR-BKG-026) |
| Failure — admission token | Token hết hạn (`queue.admission_token_ttl_seconds` = 600) | `403`, không tạo hold, đưa về phòng chờ ([WF-GEN-007](wf07-waiting-room.md)) |
| Failure — rate limit | > 5 request/10 giây | `429 BKG_RATE_LIMITED` có `Retry-After` |
| Cancellation | Khách bỏ hết ghế (API-BKG-008) | Hold `RELEASED` (`end_reason = USER_RELEASED`), ghế `HELD → AVAILABLE`, đơn `PENDING_PAYMENT` → `CANCELLED` nếu có. Hold `PAYMENT_PENDING` → `409 BKG_HOLD_PAYMENT_IN_PROGRESS` |
| Cancellation — suất diễn bị hủy | `catalog.performance.cancelled` | Hold `ACTIVE` giải phóng ngay (`end_reason = PERFORMANCE_CANCELLED`); suất `SALES_PAUSED` thì hold hiện có chạy tới hết TTL (BR-BKG-009) |
| Expiry | `expires_at ≤ now()`, hold `ACTIVE` | Bước 9; lazy check: mọi request tạo đơn/thêm ghế trên hold quá hạn expire inline và trả `409 BKG_HOLD_EXPIRED` |
| Recovery — Operator | Hold kẹt do lỗi client/khiếu nại | Operator force-release API-BKG-019 (PERM-BKG-011, `reason` bắt buộc, audit — BR-BKG-027) |
| Recovery — job dừng | Sweeper lỗi/trễ | Không vi phạm INV-001 (ghế vẫn thuộc đúng một hold); lazy check chặn dùng hold quá hạn; reconciler R4 trả ghế `HELD` có hold đã kết thúc về `AVAILABLE` ([WF-BKG-008](../06-modules/04-booking-engine/workflows.md)); cảnh báo khi độ trễ expire > 30 giây |

### 5.1. Tranh chấp một ghế ở quy mô lớn (mục tiêu 10.000 người — chưa đo)

| Lớp | Biện pháp | Ghi chú |
|---|---|---|
| Lưu lượng vào | WRM chỉ admit theo năng lực ([WF-WRM-002](../06-modules/05-virtual-waiting-room/workflows.md)); rate limit BR-BKG-024 | Giảm số transaction thực sự chạm cùng một dòng |
| Fast-fail trước khi khóa | Đọc `performance_seats.status` (không khóa) trong transaction: ghế không `AVAILABLE` → `409` ngay | Phần lớn request thua không xếp hàng trên row lock |
| Khóa có điều kiện | UPDATE `WHERE status='AVAILABLE'`; PostgreSQL READ COMMITTED đánh giá lại `WHERE` sau khi transaction thắng commit → các transaction sau cập nhật 0 dòng | Sắp xếp `id` tăng dần chống deadlock khi hold nhiều ghế chồng lấn |
| Chặn treo | `lock_timeout`/`statement_timeout` ngắn; vượt → `503 BKG_TEMPORARILY_UNAVAILABLE` + `Retry-After`; deadlock `40P01` → rollback + `409` | Không retry tự động phía server |
| Lưới an toàn | Unique index tồn tại trên ghế–hold hiệu lực; vi phạm `23505` → `409` + cảnh báo | INV-001 |
| Phương án thay thế | Redis lock / `FOR UPDATE SKIP LOCKED` | Chờ PoC-01 ([ADR-012](../18-decisions/ADR-012-seat-hold-concurrency-control.md), [ADR-008](../18-decisions/ADR-008-redis-usage.md)) |

Tiêu chí đánh giá trong PoC-01 (k6 + Testcontainers, [concurrency-testing.md](../14-testing/concurrency-testing.md)): đúng 1 × `201` và N−1 × `409`, không hold dở dang, độ trễ p95 của request thua. Chưa có kết quả đo.

## 6. Thay đổi dữ liệu

| Bước | Bảng (module sở hữu) | Thay đổi |
|---|---|---|
| 5 | `seat_holds`, `seat_hold_items` (BKG) | INSERT `ACTIVE`, `hold_type = CUSTOMER`, `expires_at` |
| 5 | `performance_seats` (BKG) | `AVAILABLE → HELD`, gán `hold_id`, `version + 1` |
| 5 | `price_locks` (PRC, trong transaction BKG) | INSERT `ACTIVE` |
| 5 | `idempotency_records` (Shared Kernel, `scope = BKG`) | Lưu request hash + response (kể cả `409`) trong 24 giờ |
| 6 | `queue_entries`, `admission_tokens` (WRM) | Entry `ADMITTED → USED`, token đánh dấu đã dùng |
| 8 bỏ ghế | `seat_holds`, `performance_seats`, `orders` (BKG) | Hold `RELEASED`; ghế `HELD → AVAILABLE` (`hold_id = NULL`); đơn `PENDING_PAYMENT → CANCELLED` |
| 9 hết hạn | `seat_holds`, `performance_seats`, `orders`, `order_items` (BKG); `price_locks`, `voucher_redemptions` (PRC) | Hold `EXPIRED`; ghế `HELD → AVAILABLE`; đơn `EXPIRED`; lock `RELEASED`; redemption `RESERVED → RELEASED` |
| Mọi bước | `outbox_messages`, `domain_events`, `audit_logs` (Shared Kernel) | Append-only (INV-013); audit cho force-release |

## 7. Domain events

| Event | Publisher | Consumer |
|---|---|---|
| `booking.hold.created` | BKG | WS broadcaster (`seat.status_changed`), WRM (đánh dấu entry), MOD-11/MOD-19 (thống kê) |
| `booking.hold.released` | BKG | WS broadcaster, WRM (trả năng lực admit — [WF-WRM-007](../06-modules/05-virtual-waiting-room/workflows.md)), PRC (`releaseLocks`) |
| `booking.hold.expired` | BKG | Như trên |
| `booking.order.cancelled` / `booking.order.expired` | BKG | PRC (nhả voucher), PAY (hủy payment `PENDING` nếu có) |
| `catalog.performance.cancelled` | EVT | BKG (giải phóng hold ngay) |
| WS (không phải domain event): `seat.status_changed`, `hold.expiring`, `hold.status_changed` | BKG qua gateway MOD-14 | Customer Portal |

## 8. Điểm idempotency

| Điểm | Khóa | Hành vi |
|---|---|---|
| POST hold | `Idempotency-Key` + user (BR-BKG-011) | Cùng payload → cùng response; khác payload → `422 GEN_IDEMPOTENCY_KEY_REUSED`; đang xử lý → `409 GEN_IDEMPOTENCY_IN_PROGRESS` |
| DELETE hold / item | Trạng thái hold | Hold đã `RELEASED`/`EXPIRED`/`CONVERTED` → trả trạng thái hiện tại, không lỗi |
| Sweeper | `FOR UPDATE SKIP LOCKED` + guard `status='ACTIVE'` | Nhiều worker chạy song song không expire trùng |
| Trả ghế | `WHERE hold_id = :hold AND status = 'HELD'` | Không nhả nhầm ghế đã thuộc hold khác |

## 9. Xử lý lỗi và bù trừ

| Lỗi | Phát hiện | Xử lý |
|---|---|---|
| Lỗi giữa UPDATE ghế và COMMIT | Exception trong transaction | ROLLBACK toàn bộ; ghế giữ `AVAILABLE`; không có bù trừ vì không có tác động ngoài transaction |
| Relay chưa phát `booking.hold.created` | Outbox tồn > 60 giây (reconciler R6) | Đánh thức relay; client vẫn đúng nhờ response `201` và snapshot |
| Client lệch trạng thái | Gap `seq` | Delta bù / snapshot; server là nguồn sự thật (ADR-002) |
| PostgreSQL quá tải lúc mở bán | Timeout, pool cạn | `503` + `Retry-After`; WRM giảm tốc độ admit; không có đường "ghi tạm" ngoài DB |

## 10. Invariant và business rule

- **INV-001** — một ghế thuộc tối đa một hold hiệu lực hoặc một đơn `PAID`: UPDATE có điều kiện + unique index.
- **INV-009** — tổng ghế `HELD`/`PAYMENT_PENDING`/`RECOVERY_HOLD`/`SOLD` của hạng ≤ sức chứa (hệ quả của INV-001 với ghế có số).
- **INV-014** — một hold/đơn chỉ chứa ghế của một suất diễn.
- BR-BKG-001..005, 007..011, 017..021, 024, 026, 027, 033, 036; BR-PRC-005, BR-PRC-006.

## 11. Liên kết

| Loại | ID |
|---|---|
| Workflow nội bộ | [WF-BKG-002](../06-modules/04-booking-engine/workflows.md), [WF-BKG-003](../06-modules/04-booking-engine/workflows.md), WF-BKG-005, WF-BKG-006, [WF-BKG-007](../06-modules/04-booking-engine/workflows.md), WF-BKG-008, WF-PRC-003, WF-WRM-002, WF-WRM-005, WF-WRM-007, WF-OPS-003, WF-OPS-004 |
| Feature | FEAT-BKG-001, 002, 003, 004, 005, 006, 009, 010, 011, 013, 021, 022, 023; FEAT-PRC-006 |
| API | API-BKG-001, 002, 003, 004, 005, 006, 007, 008, 019, 025; API-PRC-023 |
| Màn hình | SCR-BKG-001 (chọn ghế), SCR-BKG-005 (thanh đếm ngược), SCR-BKG-008 (Booking Monitor, Operations Center) |
| Permission | PERM-BKG-001 `seat.read`, PERM-BKG-002 `seat.hold`, PERM-BKG-003 `seat.release.own`, PERM-BKG-011 `seat.release.platform` |
| Tài liệu | [domain-model.md §3.4–3.5](../08-system-design/domain-model.md), [concurrency-strategy.md](../08-system-design/concurrency-strategy.md), [business-invariants.md](../03-business-analysis/business-invariants.md) |

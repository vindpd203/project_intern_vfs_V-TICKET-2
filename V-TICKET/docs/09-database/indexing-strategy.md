# Indexing Strategy — V-TICKET 2.0

> Index cho các **đường nóng** (hot path) và phương án phân vùng `performance_seats`.
> Trạng thái: **Proposed**. Mọi con số quy mô (50.000 ghế/sự kiện, 200.000 người truy cập khi mở bán, 10.000 người cùng đặt một ghế) là **mục tiêu nghiên cứu, chưa đo**. Index chỉ được giữ khi `EXPLAIN (ANALYZE, BUFFERS)` trên dữ liệu benchmark (MOD-13) chứng minh có dùng.
> Index khai báo ở từng module là nguồn gốc; file này hợp nhất, bổ sung và chỉ ra chỗ trùng.

## 1. Nguyên tắc

| # | Nguyên tắc | Ví dụ V-TICKET |
|---|---|---|
| I1 | Index phục vụ truy vấn có thật trong API/job, ghi rõ API/job đó | `(expires_at) WHERE status='ACTIVE'` phục vụ job quét hold hết hạn |
| I2 | Ưu tiên **partial index** cho tập nhỏ "đang hoạt động" trong bảng lớn | Hold `ACTIVE` chỉ là phần nhỏ của `seat_holds` sau vài suất diễn |
| I3 | Mọi cột tham chiếu (FK vật lý hoặc logic) dùng để JOIN/lọc phải có index | `seat_hold_items(hold_id, …)` |
| I4 | Bảng ghi dày lúc mở bán (`performance_seats`, `seat_holds`, `seat_hold_items`, `kernel.outbox_messages`, `kernel.domain_events`) giữ **ít index nhất có thể** — mỗi index tăng chi phí ghi và WAL | Không thêm index "phòng hờ" cho dashboard; dashboard đọc projection |
| I5 | Index tạo bằng `CREATE INDEX CONCURRENTLY` khi bảng đã có dữ liệu (migration riêng, không trong transaction) | Áp dụng từ môi trường demo trở đi |
| I6 | Theo dõi `pg_stat_user_indexes.idx_scan = 0` sau mỗi đợt benchmark để gỡ index thừa | [monitoring.md](../16-devops/monitoring.md) |

## 2. Đường nóng

### H0 — Bảng index theo truy vấn (Phase 3)

Khối lượng là **giả định** để chọn index (mục tiêu nghiên cứu: 50.000 ghế/suất), chưa đo. Mọi dòng: `EXPLAIN (ANALYZE, BUFFERS)` **pending** — chưa có dữ liệu benchmark, chưa có migration.

| Truy vấn | Filter | Sort | Khối lượng (giả định) | Index | Chi phí ghi | Validation |
|---|---|---|---|---|---|---|
| Tìm sự kiện | `status`, `published_at`, từ khóa `title` không dấu | `published_at DESC` | ~10³ sự kiện | `events (status, published_at)`; GIN full-text `unaccent(title)` (MOD-02) | Thấp — `events` ít ghi | EXPLAIN pending |
| Danh sách suất của sự kiện | `event_id` | `start_at` | ≤ 50 suất/sự kiện | `performances (event_id)` (MOD-02); đề xuất đổi thành `(event_id, start_at)` để bỏ bước sort | Thấp | EXPLAIN pending |
| Trạng thái ghế của suất (snapshot) | `performance_id` | — | ≤ 50.000 dòng/suất | `uq_ps_seat (performance_id, map_seat_id)`; covering `(performance_id) INCLUDE (status, version, ticket_tier_id)` chỉ khi đo thấy heap fetch | Cao nếu thêm covering (mỗi đổi trạng thái cập nhật index) | EXPLAIN pending |
| Ghế còn trống | `performance_id`, `status='AVAILABLE'` (± `ticket_tier_id`) | — | 0–50.000 | `(performance_id, ticket_tier_id, status)` (MOD-04); bỏ `(performance_id, status)` nếu đo thấy trùng | Cao — `status` trong index chặn HOT update | EXPLAIN pending; đo HOT ratio |
| Kiểm ghế đang giữ (khi giữ/nhả) | `id = ANY($ids)` + `performance_id`; nhả theo `hold_id` | `id` | ≤ 6 dòng; ≤ 6 dòng/hold | PK `id`; `(hold_id) WHERE hold_id IS NOT NULL` | Trung bình — partial index đổi mỗi lần giữ/nhả | EXPLAIN pending |
| Quét hold hết hạn | `status='ACTIVE' AND expires_at <= clock_timestamp()` | `expires_at` | Vài nghìn hold đang mở lúc mở bán | `(expires_at) WHERE status='ACTIVE'`; `(payment_deadline_at) WHERE status='PAYMENT_PENDING'` | Thấp — partial, chỉ hold đang mở | EXPLAIN pending |
| Tra đơn | `order_code` (khách/hỗ trợ); `user_id` | `created_at DESC` | ~10⁵–10⁶ đơn | `UNIQUE (order_code)`; `(user_id, created_at DESC)`; `orders.hold_id UNIQUE` | Thấp — ghi một lần + đổi trạng thái | EXPLAIN pending |
| Tra payment | `order_id`; `(provider, provider_ref)` từ callback | `created_at` | 1–3 payment/đơn | `UNIQUE (provider, provider_ref)`; **bổ sung** `payments (order_id)` không partial — hai partial unique hiện có chỉ phủ `PENDING`/`SUCCEEDED`, không phục vụ "mọi payment của đơn" | Thấp | EXPLAIN pending |
| Xác thực vé khi quét | `ticket_ref` | — | 1 dòng | `tickets UNIQUE (ticket_ref)`; `uq_checkin_accepted`; `checkins UNIQUE (scan_id)` | Thấp | EXPLAIN pending; p95 quét đo ở MOD-09 |
| Báo cáo doanh thu | `organization_id`/`event_id`, khoảng ngày | ngày | Toàn bộ đơn của tổ chức | Đọc projection (`performance_sales_stats`, `analytics_daily_facts`) và sổ cái `ledger_postings (ledger_account_id, posted_at DESC)`; **không** thêm index báo cáo vào `orders`/`performance_seats` (I4) | Không thêm chi phí cho bảng nóng | EXPLAIN pending; đối soát projection vs sổ cái |

### H1 — Trạng thái ghế theo suất diễn (API-BKG-001, API-BKG-014, MOD-06/15 đọc snapshot)

| Truy vấn | Index | Ghi chú |
|---|---|---|
| `SELECT id, status, version, ticket_tier_id FROM performance_seats WHERE performance_id = $p` (≤ 50.000 dòng — mục tiêu) | `uq_ps_seat (performance_id, map_seat_id)` đã có; đề xuất **covering** `(performance_id) INCLUDE (status, version, ticket_tier_id)` nếu benchmark cho thấy heap fetch là nút cổ chai | Index-only scan cần visibility map tốt → autovacuum tích cực cho bảng này (§5) |
| Lọc theo khu: `… AND section_code = $s` | `(performance_id, section_code)` | Tải sơ đồ theo khu khi zoom (MOD-03 render) |
| Tổng hợp tồn kho theo tier | `(performance_id, ticket_tier_id, status)` (MOD-04) | API-BKG-014; có thể thay bằng projection `performance_sales_stats` (MOD-02) |
| Khóa ghế khi giữ: `WHERE performance_id=$p AND id = ANY($ids) AND status='AVAILABLE' ORDER BY id FOR UPDATE SKIP LOCKED` | PK `id` (hoặc `(performance_id, id)` nếu phân vùng) | Tối đa 6 ghế/hold — tra PK, không cần index trạng thái |
| `(performance_id, status)` (MOD-04) | Giữ cho đếm ghế `AVAILABLE` (sold-out dẫn xuất) | Trùng một phần với index tier → đo rồi gỡ một trong hai |
| `(hold_id) WHERE hold_id IS NOT NULL` (MOD-04) | Nhả ghế khi hold hết hạn/hủy | Partial — chỉ chứa ghế `HELD` |

### H2 — Quét hold hết hạn (job `booking.expire-holds`, cron đề xuất mỗi 15 giây)

| Truy vấn | Index |
|---|---|
| `SELECT id FROM seat_holds WHERE status='ACTIVE' AND expires_at <= now() ORDER BY expires_at LIMIT 500` (đọc ứng viên **không khóa**; mỗi hold sau đó một transaction khóa `orders` → `seat_holds` bằng `SKIP LOCKED` — [transaction-strategy §3](transaction-strategy.md#3-thứ-tự-khóa-chống-deadlock)) | `(expires_at) WHERE status = 'ACTIVE'` (MOD-04) |
| `… WHERE status='PAYMENT_PENDING' AND payment_deadline_at < now()` (sau `expires_at + payment.grace_seconds` = 120 s đề xuất) | `(payment_deadline_at) WHERE status = 'PAYMENT_PENDING'` (MOD-04) |
| Đơn `PENDING_PAYMENT` hết hạn | `orders (expires_at) WHERE status='PENDING_PAYMENT'` (MOD-04) |
| Admission token / queue entry hết hạn | `queue_entries`, `admission_tokens` theo `expires_at` partial (MOD-05) |

`SKIP LOCKED` ở bước khóa từng hold cho phép nhiều worker quét song song không tranh dòng; mỗi hold xử lý trong một transaction riêng (T6 của MOD-04).

### H3 — Outbox polling (relay, ADR-007)

```sql
-- Relay lấy lô tiếp theo
SELECT id, payload FROM kernel.outbox_messages
WHERE published_at IS NULL AND dead_lettered_at IS NULL
ORDER BY id LIMIT 200 FOR UPDATE SKIP LOCKED;

CREATE INDEX ix_outbox_unpublished ON kernel.outbox_messages (id)
  WHERE published_at IS NULL AND dead_lettered_at IS NULL;
CREATE INDEX ix_outbox_published_at ON kernel.outbox_messages (published_at)
  WHERE published_at IS NOT NULL;           -- job dọn bản ghi đã gửi > 7 ngày
```

- Partial index chỉ chứa message chưa gửi → nhỏ dù bảng tích lũy; chỉ số `outbox_lag_seconds` (MOD-14) đo bằng `now() - min(created_at)` trên cùng index.
- Khi relay chạy nhiều instance theo `partition_key` (event-driven-design §5): đổi thành `(partition_key, id) WHERE published_at IS NULL`.
- `kernel.domain_events`: `UNIQUE (aggregate_type, aggregate_id, aggregate_version)`, `(correlation_id)`, `(trace_id)`, `(recorded_at)`, GIN theo khóa payload (`orderId`, `paymentId`, `ticketId`, `refundId`, `holdId`, `performanceId`) — yêu cầu của [MOD-20](../06-modules/20-transaction-time-machine/data-model.md). GIN làm chậm INSERT lúc mở bán → đề xuất **GIN trên biểu thức** chỉ các khóa cần tìm, hoặc dựng bất đồng bộ trên replica/partition cũ; quyết định sau benchmark.
- `kernel.processed_events`: PK `(consumer, event_id)` đủ cho kiểm trùng.

### H4 — Sổ cái theo tài khoản (MOD-08)

| Truy vấn | Index |
|---|---|
| Sao kê ví / tài khoản escrow theo thời gian | `ledger_postings (ledger_account_id, posted_at DESC)` — **bổ sung** (MOD-08 chưa khai báo) |
| Kiểm cân bằng một bút toán (constraint trigger INV-003) | `ledger_postings (journal_entry_id)` — bắt buộc, nếu không trigger quét toàn bảng |
| Đối soát `BALANCE` (Σ posting vs `balance_cached`) | `ledger_postings (ledger_account_id) INCLUDE (direction, amount)` — chỉ khi đo thấy cần |
| Idempotency sổ cái | `journal_entries UNIQUE (entry_type, source_type, source_id)` (MOD-08) |
| Payment theo đơn / phục hồi trạng thái | Partial unique `(order_id)` theo trạng thái; `(status, next_check_at)` (MOD-08) |
| Refund batch 10.000 giao dịch (mục tiêu nghiên cứu) | `refunds (status, next_retry_at)`; partial unique `(batch_id, order_id) WHERE batch_id IS NOT NULL` (MOD-08) |

### H5 — Check-in theo vé (MOD-09)

| Truy vấn | Index |
|---|---|
| Quét QR → tra vé theo `ticket_ref` | `tickets UNIQUE (ticket_ref)` |
| Kiểm/ghi check-in | `checkins` partial unique `(ticket_id) WHERE result='ACCEPTED'` (INV-006); `(ticket_id, received_at)` |
| Thống kê cổng mỗi 5 giây | `checkins (performance_id, gate_id, received_at)` (MOD-09) |
| Vé của tôi | `tickets (owner_user_id, status)` |
| Staff được phân công | `staff_assignments` theo `(user_id, performance_id)` còn hiệu lực — đề xuất partial `WHERE revoked_at IS NULL` |

### H6 — Đường nóng khác (tóm tắt)

| Đường | Index (nguồn) |
|---|---|
| Phòng chờ: vị trí hàng đợi, nhả lượt theo tick | `queue_entries (room_id, queue_number) WHERE status='WAITING'` (FIFO); partial unique danh tính `WHERE status IN ('WAITING','ADMITTED','SKIPPED')`; `queue_room_metrics` PK `(room_id, resolution, bucket_start)` (MOD-05) |
| Idempotency | `kernel.idempotency_records` `UNIQUE (scope, user_id, endpoint, idempotency_key)`; `(expires_at)` cho job dọn `ops.prune-kernel` (Shared Kernel) |
| Đơn của tôi / của tổ chức | `orders (user_id, created_at DESC)`, `(organization_id, created_at DESC)` (MOD-04) |
| Job worker | `ops.jobs (queue, run_at) WHERE state IN ('QUEUED','FAILED')`; `(lease_expires_at) WHERE state='RUNNING'` (MOD-14) |
| Audit | `(occurred_at)`, `(actor_user_id, occurred_at)`, `(resource_type, resource_id)`, `(organization_id, occurred_at)` ([audit-logging §1](../15-security/audit-logging.md#1-cấu-trúc-bảng)); **`(correlation_id)`** cho tra cứu chuỗi giao dịch của MOD-20 (D12) |
| Hộp thư phê duyệt | `approval_steps (approver_permission) WHERE decision IS NULL`; `approval_requests (status, expires_at)` cho job hết hạn, `(organization_id, status)`, `(subject_type, subject_id, created_at DESC)` (MOD-01) |
| Notification Center | `ops.notifications (recipient_user_id, created_at DESC)`, `(recipient_user_id) WHERE read_at IS NULL` (đếm chưa đọc), `(expires_at)`; `ops.notification_deliveries (next_attempt_at) WHERE status='RETRY_SCHEDULED'` (MOD-14) |
| Thanh toán mồ côi / hết hạn | `payments (orphan_status, updated_at) WHERE orphan_status='DETECTED'`; `payments (status, expires_at) WHERE status='PENDING' AND confirmed_at IS NULL`; `refunds (approval_request_id)` (MOD-08) |
| Đơn bất thường | `order_anomalies (status, detected_at)` (MOD-04) |
| Hồ sơ hỗ trợ, chuyển nhượng chờ | `support_cases (queue, status, priority)`, `(status, first_response_due_at)` cho job SLA; `ticket_transfers (status, expires_at)` cho job hết hạn (MOD-09) |
| Giới hạn mua / bộ đếm khuyến mãi | PK `purchase_allowance_usages(limit_policy_id, user_id, scope_key)`; PK `pricing_usage_counters(subject_type, subject_id)` — tra PK trong transaction hold/đơn (MOD-16, MOD-07) |
| Resale saga resume | `resale_transactions (status, next_retry_at) WHERE stuck = false` (MOD-10) |
| Sự cố đang mở | `incidents (status) WHERE status NOT IN ('CLOSED','DISMISSED')` (MOD-12) |

## 3. Index không dùng

- **Không** dùng index không gian (PostGIS) cho sơ đồ ghế: spatial index dựng trong bộ nhớ khi validate/render (MOD-03).
- Full-text trên `events.title`: MOD-02 đặc tả GIN full-text không dấu (`unaccent`, BR-EVT-037) cho tìm kiếm sự kiện (Phase 1) — chỉ trên `catalog.events`, không áp cho bảng nóng của Booking.
- **Không** index `performance_seats(status)` đơn cột: độ chọn lọc thấp, chi phí ghi cao.

## 4. Phân vùng `performance_seats`

### Problem
Mỗi suất diễn sinh tới 50.000 dòng (mục tiêu nghiên cứu). Sau nhiều suất, bảng lớn dần; retention MOD-04 là "performance `COMPLETED` + 2 năm rồi archive". Câu hỏi: có phân vùng theo performance không?

### Options

| Option | Cách làm | Advantages | Disadvantages |
|---|---|---|---|
| O0. Không phân vùng | Một bảng, index như §2 | Đơn giản nhất; pg, FK, unique hoạt động bình thường | Archive = `DELETE` hàng chục nghìn dòng/suất → bloat, cần VACUUM; index lớn dần |
| O1. `PARTITION BY LIST (performance_id)` — một partition/suất, tạo khi pre-materialize | Mỗi suất là một bảng con | Archive = `DETACH PARTITION` tức thì; index mỗi partition nhỏ; VACUUM theo suất nóng | Số partition tăng theo số suất (hàng nghìn → planning chậm hơn); PK/unique phải chứa `performance_id`; mọi FK vào bảng phải là FK tổ hợp; DDL lúc mở bán (tạo partition) phải làm trước |
| O2. `PARTITION BY HASH (performance_id)` (ví dụ 16) | Số partition cố định | Số partition ổn định | Không archive theo suất bằng DETACH; lợi ích chủ yếu là chia nhỏ VACUUM |
| O3. O0 + bảng archive (`booking.performance_seats_archive`) | Job chuyển dữ liệu suất đã quá hạn | Không đổi khóa | Vẫn DELETE lớn trên bảng nóng |

### Trade-offs
- Phân vùng **không** giảm tranh chấp trên một dòng ghế nóng (cả 10.000 request vẫn nhắm cùng một dòng) — giảm tải phải đến từ phòng chờ MOD-05 và rate limit ([concurrency-strategy §2](../08-system-design/concurrency-strategy.md#2-c1c2--giữ-ghế)).
- O1 thay đổi khóa: PK thành `(performance_id, id)`; `seat_hold_items`, `order_items` đã có `performance_id` nên FK tổ hợp làm được ngay; `price_locks` (MOD-07) chưa có — phải thêm hoặc chuyển thành tham chiếu logic (đề xuất ở [relationships §4](relationships.md#4-fk-vật-lý-chéo-context-đang-có-trong-tài-liệu-module)).
- Truy vấn qua bảng cha, tạo/detach partition bằng SQL trong job pre-materialize.

### Proposed Decision (**Proposed**, DB-OPEN-03)
1. **Phase 2: O0** (không phân vùng) nhưng thiết kế khóa **sẵn sàng cho O1**: mọi bảng tham chiếu ghế mang `performance_id` và dùng FK tổ hợp `(performance_id, performance_seat_id)`.
2. Benchmark trong MOD-13 với dữ liệu tổng hợp nhiều suất × 50.000 ghế: đo kích thước index, thời gian `DELETE` archive, độ trễ API-BKG-001 O0 vs O1. Chỉ chuyển O1 khi số đo cho thấy lợi ích; ghi kết quả vào ADR mới.
3. Nếu chọn O1: partition tạo trong T8 Materialize (MOD-04) **trước** khi performance chuyển `ON_SALE`; partition `DEFAULT` không được dùng (bắt lỗi thiếu partition sớm).

## 5. Bảo trì

| Hạng mục | Đề xuất |
|---|---|
| Autovacuum `performance_seats`, `seat_holds`, `seat_hold_items`, `kernel.outbox_messages` | Giảm `autovacuum_vacuum_scale_factor` (ví dụ 0.02) theo bảng — nhiều UPDATE trạng thái trong vài phút mở bán; con số chốt sau benchmark |
| `fillfactor` `performance_seats` | Thử 80–90 để tăng HOT update. Lưu ý: HOT chỉ xảy ra khi cột bị UPDATE không nằm trong index; `status` hiện có trong `(performance_id, status)` và `(performance_id, ticket_tier_id, status)` của MOD-04, `hold_id` trong partial index → mỗi lần giữ ghế đều cập nhật index. Benchmark so sánh: giữ hai index trạng thái vs thay bằng projection đếm tồn kho — cần đo |
| Thống kê | `ANALYZE` sau pre-materialize một suất (thêm 50.000 dòng cùng lúc) |
| Phân vùng theo thời gian | `kernel.audit_logs`, `kernel.domain_events`, `checkins`, `predictions`, `allocation_requests` theo tháng — tạo trước partition 3 tháng tới bằng job `ops` |

Liên quan: [transaction-strategy.md](transaction-strategy.md), [data-lifecycle.md](data-lifecycle.md), [performance-testing.md](../14-testing/performance-testing.md).

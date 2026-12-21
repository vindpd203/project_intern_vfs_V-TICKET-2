# Thiết kế kỹ thuật — MOD-05 Virtual Waiting Room (WRM)

> Trạng thái: Tài liệu dự kiến (Planned) — chưa triển khai. Module: [README](README.md).

## 1. Problem

Lúc mở bán, số người truy cập (mục tiêu nghiên cứu 200.000, 50.000 đồng thời — **chưa đạt, chưa đo**) vượt xa số phiên mà MOD-04 có thể xử lý an toàn với PostgreSQL là nguồn sự thật trạng thái ghế. Cần một "van" đặt trước MOD-04: nhận tải lớn với chi phí mỗi request thấp, cấp quyền vào theo thứ tự và theo năng lực, không tạo điểm nghẽn mới.

## 2. Đã chốt vs đề xuất

| Hạng mục | Trạng thái | Nguồn |
|---|---|---|
| Module trong Modular Monolith, gọi MOD-04 in-process | **Đã chốt** | [ADR-001](../../18-decisions/ADR-001-modular-monolith.md) |
| PostgreSQL là nguồn sự thật; WRM không ghi bảng ghế | **Đã chốt** | [ADR-002](../../18-decisions/ADR-002-postgresql-seat-source-of-truth.md), INV-001 |
| Outbox cho `queue.*` | Đề xuất | [ADR-007](../../18-decisions/ADR-007-transactional-outbox-event-log.md) (Proposed) |
| Redis cho bộ đếm/rank/rate limit | Đề xuất, **chờ PoC-01** | [ADR-008](../../18-decisions/ADR-008-redis-usage.md) (Proposed) |
| Sequence PostgreSQL riêng mỗi room | Đề xuất | Mục 5 |
| JWS EdDSA cho admission token | Đề xuất | [algorithms.md §5](algorithms.md) |
| Token bucket + AIMD adaptive (cả hai trong Phase 2) | Đề xuất | [algorithms.md §2](algorithms.md) |
| Bảo vệ quá tải bằng hệ số nhân `overload_factor` | Đề xuất | [algorithms.md §6](algorithms.md) |
| Thứ tự ngoài FIFO lấy từ MOD-16 qua service interface (API-FAE-020/021/022) | Đề xuất, khớp BR-FAE-001 | [MOD-16](../16-fair-access-engine/README.md) |
| Thông báo qua Notification Center MOD-14 (WRM chỉ phát event + template) | **Đã chốt** | [spec-v2-mapping.md §4](../../04-requirements/spec-v2-mapping.md) |

## 3. Kiến trúc

```mermaid
flowchart TB
    subgraph Client
        UI["SCR-WRM-001/002 (React)"]
    end
    subgraph Edge["Edge / CDN (MOD-14)"]
        RL["Rate limit + cache API-WRM-006"]
    end
    subgraph App["Express Modular Monolith"]
        API["WRM Controller"]
        SVC["QueueService (join, claim, leave)"]
        ADM["AdmissionWorker (tick / room)"]
        EXP["ExpiryJob"]
        CON["Event Consumers (catalog, booking)"]
        VER["AdmissionTokenVerifier"]
        PUB["PositionPublisher (WS)"]
        BKG["MOD-04 BookingService"]
    end
    DB[("PostgreSQL: queue_rooms, queue_entries, admission_tokens, outbox_messages")]
    UI --> RL --> API --> SVC --> DB
    ADM --> DB
    EXP --> DB
    CON --> DB
    ADM --> PUB --> UI
    BKG --> VER --> DB
```

| Component | Trách nhiệm | Pattern |
|---|---|---|
| `QueueService` | Join (idempotent theo danh tính), claim, leave, gộp trùng | Application Service; Repository |
| `AdmissionWorker` | Tick mỗi `queue.tick_interval_ms`, chọn entry, cấp token | Leader per room qua advisory lock; Strategy cho `OrderingPolicy` (`FifoPolicy`, `PriorityClassPolicy`, `RandomizedPreOpenPolicy`, `FaeDrawPolicy` — ba loại sau cần MOD-16) và `RateController` (`ManualTokenBucket`, `AdaptiveAimd`) + `OverloadGuard` áp trần (§10) |
| `AdmissionTokenVerifier` | Xác minh token cho MOD-04 | Port/Adapter (interface MOD-04 phụ thuộc, không phụ thuộc chi tiết WRM) |
| `PositionPublisher` | Tính vị trí ước tính, đẩy WS theo throttle | Observer; batch fan-out theo room |
| `EtaEstimator` | EWMA + khoảng ETA | Pure function (test dễ, dùng lại ở MOD-19) |
| Consumers | Đồng bộ trạng thái room | Idempotent Consumer (inbox theo `eventId`) |

SOLID: SRP tách tick/verify/publish; OCP qua Strategy cho thứ tự và điều tốc (thêm FAE không sửa worker); DIP: MOD-04 phụ thuộc interface `AdmissionTokenVerifier`.

## 4. Data flow chính

1. Join: Edge rate limit → API → 1 transaction (`nextval` + INSERT entry + outbox) → trả vị trí ước tính từ snapshot room.
2. Tick: lock room → tính quota → `SELECT … FOR UPDATE SKIP LOCKED` → UPDATE/INSERT → UPDATE `head_queue_number`, `stats` → commit → publish WS.
3. Claim: kiểm `ADMITTED` + `exp` → gắn `user_id`/gộp trùng → ký JWS.
4. Verify: MOD-04 gọi in-process → chữ ký + claims → PK lookup `admission_tokens` (thu hồi).

## 5. Concurrency & transaction

| Điểm tranh chấp | Giải pháp đề xuất | Lý do |
|---|---|---|
| Cấp `queue_number` | PostgreSQL `SEQUENCE` riêng mỗi room (tạo khi `SCHEDULED`) — `nextval` không khóa dòng | Tránh hot row `queue_rooms.next_number` (bị tuần tự hóa ở hàng nghìn join/giây). Chấp nhận khoảng trống |
| Hai entry hiệu lực cùng danh tính | Partial unique index; bắt unique violation → trả entry thắng | Đúng dưới race, không cần lock ứng dụng |
| Nhiều worker | `pg_try_advisory_xact_lock(hash(room_id))` mỗi tick | Không cần coordinator ngoài |
| Tick vs leave/reject đồng thời | `FOR UPDATE SKIP LOCKED` + guard `WHERE status='WAITING'` khi UPDATE | Không chuyển trạng thái chồng |
| Cấu hình room | Optimistic lock `version` + `If-Match` | Ít ghi, xung đột hiếm |
| `last_seen_at` | Gộp ghi (chỉ UPDATE khi cũ hơn 30 giây) | Giảm WAL: 200.000 entry × ping 30 giây ≈ 6.700 UPDATE/giây nếu không gộp — vẫn lớn, xem benchmark B2 |

## 6. Caching

| Dữ liệu | Cache | TTL |
|---|---|---|
| Trạng thái phòng công khai (API-WRM-006) | Edge/CDN | 2 giây |
| Snapshot room (`head_queue_number`, `stats`, `status`) | In-memory mỗi instance, làm mới sau mỗi tick | 1 giây |
| Khóa công khai/secret verify theo `kid` | In-memory | Tới khi xoay khóa |
| Trạng thái thu hồi token | Không cache (PK lookup) ở Phase 2; cache âm tính ngắn (≤ 5 giây) cân nhắc sau benchmark | — |

## 7. Error handling, security, observability

| Chủ đề | Thiết kế |
|---|---|
| Error handling | RFC 9457 `WRM_*`; join fail-closed, đọc fail-open (BR-WRM-012); consumer retry với backoff + DLQ của outbox |
| Security | Token ký số, `aud`, `sub`, `pid` ràng buộc; `entryAccessToken` lưu hash, so sánh constant-time; IP chỉ lưu HMAC; không có API đổi thứ tự (BR-WRM-004); audit thao tác vận hành ([audit-logging.md](../../15-security/audit-logging.md)) |
| Observability | Metrics: `wrm_join_total`, `wrm_join_latency_ms`, `wrm_waiting_gauge`, `wrm_admitted_total`, `wrm_active_admitted_gauge`, `wrm_abandon_total{reason}`, `wrm_token_expired_total`, `wrm_tick_duration_ms`, `wrm_rate_limited_total`, `wrm_ws_connections`; log có `roomId`, `entryId`; trace join → claim → hold |
| Scalability | Instance API stateless, scale ngang; worker 1 leader/room, nhiều room phân tán trên nhiều instance; WS gateway scale riêng (MOD-14) |
| Performance | Join: 1 INSERT; poll: 1 PK read + snapshot in-memory; tick: O(quota · log n) |

## 8. Alternatives & trade-offs

| Phương án | Ưu | Nhược | Kết luận |
|---|---|---|---|
| A. PostgreSQL-only (sequence, SKIP LOCKED, advisory lock) | Một nguồn sự thật, đơn giản vận hành, đúng D-002 | Ghi `last_seen_at`, đếm vị trí chính xác tốn kém | **Baseline Phase 2** |
| B. Redis sorted set (ZADD/ZRANK/ZPOPMIN) + PostgreSQL ghi bất đồng bộ | Vị trí chính xác O(log n), throughput join cao | Hai nguồn trạng thái, cần đối soát; phụ thuộc kết quả PoC-01 | Ứng viên sau PoC-01/ADR-008 |
| C. Dịch vụ phòng chờ bên ngoài (SaaS) | Chịu tải sẵn | Ngoài phạm vi học thuật, chi phí, không tùy biến thuật toán | Loại |
| D. Không có phòng chờ, chỉ rate limit MOD-04 | Ít thành phần | Không có thứ tự, trải nghiệm F5, không công bằng | Loại |

## 9. Quyết định mở

| # | Câu hỏi | Đề xuất hiện tại |
|---|---|---|
| OD-1 | Khi `sales_paused`, token đã cấp có được gia hạn bằng thời gian tạm dừng? | Không gia hạn ở Phase 2; cân nhắc gia hạn nếu tạm dừng > 2 phút |
| OD-2 | Pre-queue (join trước giờ bán) có xáo trộn ngẫu nhiên để giảm lợi thế bot/đến sớm? | **Đã có hướng** theo đặc tả v2 §5.3: chế độ `RANDOMIZED_PRE_OPEN` (FEAT-WRM-016), khóa ngẫu nhiên do MOD-16 cấp; mặc định vẫn `FIFO` |
| OD-3 | Khi WRM lỗi, cho phép Operator tắt phòng chờ để bán trực tiếp? | Có, chỉ Operator, có audit — cần xác nhận với MOD-04 |
| OD-4 | Vị trí chính xác (Redis/COUNT) hay ước tính từ `head_queue_number`? | Ước tính cho `FIFO`; chế độ theo khóa dùng xếp hạng theo chu kỳ ([algorithms.md §7](algorithms.md)) |
| OD-5 | Chống bot (CAPTCHA/proof-of-work) trước khi join? | Thuộc nhóm chống lạm dụng của MOD-16 (Phase 4), chưa chọn; WRM chỉ cung cấp tín hiệu |
| OD-6 | Thời hạn lưu `queue_entries` | 30 ngày ẩn danh hóa, 180 ngày xóa — chờ data-lifecycle |
| OD-7 | Giá trị mặc định tốc độ (600/phút) và `max_concurrent_admitted` (2.000) | Hiệu chỉnh bằng benchmark B4 |
| OD-8 | Khi đợt bán đóng, người còn chờ có được chuyển sang phòng của đợt kế tiếp với thứ tự cũ? | Không chuyển ở Phase 2 (BR-WRM-028): khách nhận thông báo và join lại. Chuyển tiếp cần sinh entry trước cho phòng mới và quy tắc công bằng giữa người cũ/mới — chờ quyết định của người dùng |
| OD-9 | Entry quay lại hàng (recall) được tiếp nhận trước người có số lớn hơn — có cần giới hạn tỉ lệ quota dành cho recall? | Phase 2: không giới hạn riêng vì `max_recalls = 1` và cửa sổ 300 giây; theo dõi `recalledCount` trên dashboard, xem lại sau benchmark |
| OD-10 | Ngưỡng bảo vệ quá tải (`queue.overload.*`) | Giá trị trong [business-rules.md §3](business-rules.md) là đề xuất; hiệu chỉnh bằng benchmark B9 |

## 10. Mở rộng theo đặc tả v2 (FEAT-WRM-013..018)

| Component mới | Trách nhiệm | Pattern / ghi chú |
|---|---|---|
| `OverloadGuard` | Job 10 giây/room: đọc tín hiệu MOD-04 + MOD-14, tính `overload_factor` | Hàm thuần `nextFactor(state, signals, thresholds)` + adapter đọc metrics; tách khỏi `RateController` để guard áp lên cả `MANUAL` và `ADAPTIVE` |
| `OrderingKeyProvider` | Cấp `ordering_key`/`access_class` khi join | Port; `FifoKeyProvider` nội bộ, `FaeKeyProvider` gọi API-FAE-020 với timeout 50 ms + fallback FIFO (Circuit Breaker đơn giản theo tỉ lệ lỗi) |
| `EligibilityChecker` | Kiểm tư cách đợt bán trước khi cấp số | Strategy theo `eligibility`: `AllowAll`, `PresaleCodeChecker` (đọc hash từ MOD-02, so constant-time), `FaeEligibilityChecker` (API-FAE-021); fail-closed |
| `SkipHandler` | Chuyển `SKIPPED`, xử lý recall, đóng cửa sổ recall | Nằm trong `AdmissionWorker`/`ExpiryJob`; recall qua `QueueService` với UPDATE có guard |
| `MaxWaitEnforcer` | Cảnh báo và hết hạn theo thời gian chờ tối đa | Một bước trong `ExpiryJob`; dùng index `(room_id, joined_at) WHERE WAITING` |
| `MetricsAggregator` | Gộp bộ đếm join/poll/429/WS của instance, flush `queue_room_metrics` mỗi 10 giây, gộp bucket `1m` | Bộ đếm in-memory; flush idempotent theo PK (`room_id`, `resolution`, `bucket_start`) bằng `INSERT … ON CONFLICT DO UPDATE` cộng dồn |
| Template thông báo | `WRM_TURN_ARRIVED`, `WRM_TURN_MISSED`, `WRM_MAX_WAIT_WARNING` đăng ký ở Notification Center MOD-14 | WRM không gọi gửi trực tiếp — chỉ phát domain event qua outbox (DIP: không phụ thuộc kênh gửi) |

| Chủ đề | Thiết kế v2 |
|---|---|
| Concurrency | Recall vs expiry job: `UPDATE … WHERE status='SKIPPED' AND recall_deadline > now()`; một room `OPEN/PAUSED` mỗi performance: partial unique index, mở room thứ hai → 409; flush metrics không nằm trong transaction tick |
| Transaction | Gọi MOD-16 (khóa, tư cách) **trước** khi mở transaction join để không giữ kết nối DB trong lúc chờ; khóa nhận được ghi cùng INSERT entry |
| Security | `queue_code` không phải credential (không mở được entry); mã mời so hash constant-time, giới hạn 5 lần sai/10 phút/user; deep link thông báo không chứa token |
| Observability | Metrics thêm: `wrm_skipped_total`, `wrm_recalled_total`, `wrm_max_wait_expired_total`, `wrm_overload_factor{room}`, `wrm_ordering_fallback_total`, `wrm_eligibility_rejected_total{reason}`, `wrm_eligibility_check_latency_ms` |
| Performance | Join thêm tối đa 1 lời gọi in-process tới MOD-16 (timeout 50 ms); guard đọc tín hiệu 1 lần/10 giây/room; xếp hạng theo khóa O(n) một lần khi cửa sổ ngẫu nhiên đóng |

# Mô hình dữ liệu — MOD-05 Virtual Waiting Room (WRM)

> Trạng thái: Tài liệu dự kiến (Planned) — chưa triển khai. Module: [README](README.md).

Bảng thuộc sở hữu WRM theo [domain-model §2](../../08-system-design/domain-model.md): `queue_rooms`, `queue_entries`, `admission_tokens`; bảng bổ trợ nội bộ module (đề xuất, đặc tả v2 §5.4): `queue_room_metrics`. Chỉ WRM ghi các bảng này. Quy ước: snake_case số nhiều, UUID PK (ưu tiên UUIDv7), `timestamptz` UTC. Tổng hợp: [ERD.md](../../09-database/ERD.md), [data-dictionary.md](../../09-database/data-dictionary.md).

## 1. ER

```mermaid
erDiagram
    PERFORMANCES ||--o{ QUEUE_ROOMS : "has (1 active)"
    SALES_PHASES ||--o| QUEUE_ROOMS : "queued by"
    QUEUE_ROOMS ||--o{ QUEUE_ENTRIES : contains
    QUEUE_ROOMS ||--o{ QUEUE_ROOM_METRICS : "aggregated in"
    QUEUE_ENTRIES ||--o| ADMISSION_TOKENS : "admitted with"
    USERS ||--o{ QUEUE_ENTRIES : joins
    QUEUE_ROOMS {
        uuid id PK
        uuid performance_id FK
        uuid sales_phase_id FK
        uuid organization_id
        text status
        text eligibility
        text ordering_policy
        int max_wait_minutes
        numeric overload_factor
        timestamptz opens_at
        int admission_rate_per_minute
        int max_concurrent_admitted
        bigint head_queue_number
        int version
    }
    QUEUE_ENTRIES {
        uuid id PK
        uuid room_id FK
        bigint queue_number
        text queue_code
        text ordering_key
        text access_class
        uuid user_id FK
        uuid visitor_id
        text status
        timestamptz last_seen_at
        timestamptz admitted_at
        timestamptz recall_deadline
        int recall_count
    }
    ADMISSION_TOKENS {
        uuid id PK
        uuid entry_id FK
        uuid user_id FK
        text key_id
        timestamptz expires_at
        timestamptz revoked_at
    }
    QUEUE_ROOM_METRICS {
        uuid room_id FK
        timestamptz bucket_start
        text resolution
        int waiting
        int joins
        int polls
        int rate_limited
    }
```

## 2. `queue_rooms`

| Cột | Kiểu | Null | Mặc định | Ràng buộc / ghi chú |
|---|---|---|---|---|
| id | uuid | N | uuidv7 | PK |
| performance_id | uuid | N | — | FK → `performances.id` (MOD-02, chỉ đọc). Ràng buộc v2: UNIQUE (`performance_id`, `COALESCE(sales_phase_id, '00000000-0000-0000-0000-000000000000')`) `WHERE status <> 'CLOSED'` + UNIQUE (`performance_id`) `WHERE status IN ('OPEN','PAUSED')` (BR-WRM-028) — thay partial UNIQUE (`performance_id`) bản trước |
| sales_phase_id | uuid | Y | null | Tham chiếu `sales_phases.id` (MOD-02, chỉ đọc); null = phòng cho cả performance (FEAT-WRM-017) |
| eligibility | text | N | `ALL` | CHECK ∈ (`ALL`,`PRESALE_CODE`,`ACCESS_POLICY`); sao chép từ `sales_phases.eligibility` khi tạo room; ≠ `ALL` ⇒ `require_login_to_join = true` |
| organization_id | uuid | N | — | Sao chép từ event để kiểm scope nhanh |
| status | text | N | `DRAFT` | CHECK ∈ (`DRAFT`,`SCHEDULED`,`OPEN`,`PAUSED`,`CLOSED`) |
| admission_halted_reason | text | Y | null | CHECK ∈ (`NOT_ON_SALE`,`SALES_PAUSED`,`SOLD_OUT`,`MANUAL`,`OVERLOAD`,`ORDERING_PENDING`,`POLICY_PAUSED`) |
| ordering_policy | text | N | `FIFO` | CHECK ∈ (`FIFO`,`PRIORITY`,`RANDOMIZED_PRE_OPEN`,`FAE_POLICY`); giá trị ngoài `FIFO` cần MOD-16 (Phase 4) |
| access_policy_id | uuid | Y | null | Tham chiếu logic tới `access_policies` của MOD-16, không FK chéo module; CHECK `ordering_policy = 'FIFO' OR access_policy_id IS NOT NULL` |
| opens_at | timestamptz | N | — | `< sales_open_at` của performance |
| closes_at | timestamptz | Y | null | Ghi khi `CLOSED` |
| require_login_to_join | boolean | N | false | BR-WRM-022 |
| admission_mode | text | N | `MANUAL` | CHECK ∈ (`MANUAL`,`ADAPTIVE`) |
| admission_rate_per_minute | int | N | 600 | CHECK `>= 0` |
| rate_min_per_minute | int | N | 0 | CHECK `0 <= rate_min <= rate_max` |
| rate_max_per_minute | int | N | 600 | CHECK `<= hard cap` (kiểm ở domain) |
| max_concurrent_admitted | int | N | 2000 | CHECK `>= 1` |
| token_ttl_seconds | int | N | 600 | CHECK BETWEEN 300 AND 1800 |
| disconnect_grace_seconds | int | N | 120 | CHECK BETWEEN 30 AND 600 |
| sequence_name | text | Y | null | Tên PostgreSQL sequence riêng của room, tạo khi `SCHEDULED` |
| head_queue_number | bigint | N | 0 | `queue_number` lớn nhất đã được tick xử lý (chế độ FIFO) |
| max_wait_minutes | int | Y | null | CHECK `max_wait_minutes IS NULL OR max_wait_minutes BETWEEN 30 AND 720` (BR-WRM-030) |
| halted_seconds_total | bigint | N | 0 | Tổng giây room `PAUSED` hoặc quota bị ép 0 vì `admission_halted_reason`; tick cộng dồn |
| overload_guard_enabled | boolean | N | true | BR-WRM-025; chỉ Operator đổi |
| overload_factor | numeric(3,2) | N | 1.00 | CHECK BETWEEN 0 AND 1 |
| overload_since | timestamptz | Y | null | Thời điểm factor rời 1 |
| skip_recall_window_seconds | int | N | 300 | CHECK BETWEEN 60 AND 900 |
| max_recalls | smallint | N | 1 | CHECK BETWEEN 0 AND 1 |
| release_on_order_paid | boolean | N | true | BR-WRM-032 |
| stats | jsonb | N | `{}` | EWMA tiếp nhận/phút, tỉ lệ bỏ cuộc — dùng cho ETA |
| created_at, created_by, updated_at, updated_by | audit | N/Y | — | Audit fields chuẩn |
| version | int | N | 0 | Optimistic lock cho cấu hình/tốc độ |

## 3. `queue_entries`

| Cột | Kiểu | Null | Ràng buộc / ghi chú |
|---|---|---|---|
| id | uuid | N | PK |
| room_id | uuid | N | FK → `queue_rooms.id` |
| performance_id | uuid | N | Sao chép để MOD-04 tra cứu nhanh |
| queue_number | bigint | N | UNIQUE (`room_id`, `queue_number`); không UPDATE |
| queue_code | text | N | 8 ký tự Crockford Base32; UNIQUE (`room_id`, `queue_code`); không UPDATE (BR-WRM-031) |
| sales_phase_id | uuid | Y | Sao chép từ room |
| ordering_key | text | N | FIFO: `queue_number` đệm 0 (20 chữ số); chế độ khác: khóa do API-FAE-020 trả (lottery: khóa tạm `~` — xếp sau mọi khóa hợp lệ — cho tới khi nhận `access.draw.completed` thì ghi khóa theo hạng); không UPDATE sau khi ghi khóa chính thức (BR-WRM-026) |
| access_class | text | Y | Lớp ưu tiên (`PRIORITY`), do MOD-16 gán |
| ordering_fallback | boolean | N | Mặc định false; true khi khóa FIFO thay khóa FAE do lỗi/timeout |
| user_id | uuid | Y | FK → `users.id` (MOD-01); null với guest chưa đăng nhập |
| visitor_id | uuid | N | Từ cookie ký `vt_visitor` |
| client_session_id | uuid | N | Phiên tab/thiết bị mới nhất |
| access_secret_hash | bytea | Y | SHA-256 của `entryAccessToken` (guest) |
| status | text | N | CHECK ∈ (`WAITING`,`ADMITTED`,`SKIPPED`,`USED`,`ABANDONED`,`REJECTED`,`EXPIRED`) — `SKIPPED` mới (FEAT-WRM-014) |
| end_reason | text | Y | CHECK ∈ (`LEFT`,`DISCONNECTED`,`DUPLICATE`,`ABUSE`,`SALES_CLOSED`,`TOKEN_EXPIRED`,`SKIP_TIMEOUT`,`MAX_WAIT_EXCEEDED`,`PHASE_CLOSED`,`NOT_SELECTED`) |
| skipped_at, recall_deadline | timestamptz | Y | Ghi khi `SKIPPED`; `recall_deadline = skipped_at + room.skip_recall_window_seconds` |
| recall_count | smallint | N | Mặc định 0; CHECK `recall_count <= 1` |
| halted_seconds_at_join | bigint | N | Ảnh `room.halted_seconds_total` lúc join (BR-WRM-030) |
| max_wait_warned_at | timestamptz | Y | Chống gửi cảnh báo lặp |
| session_replaced_count | int | N | Mặc định 0; dùng cho `abnormalSessions` (BR-WRM-034) |
| joined_at | timestamptz | N | |
| last_seen_at | timestamptz | N | Gộp ghi ≤ 1 lần/30 giây |
| admitted_at, used_at, ended_at | timestamptz | Y | |
| ip_hash | bytea | Y | HMAC(IP, salt xoay theo ngày) — không lưu IP thô |
| user_agent_hash | bytea | Y | |
| risk_flags | text[] | N | Mặc định `{}`; giá trị `IP_CLUSTER`, `FAST_JOIN` |
| created_at, updated_at | timestamptz | N | `created_by` = `user_id` (có thể null) |
| version | int | N | Optimistic lock |

**Index**

| Index | Mục đích |
|---|---|
| UNIQUE (`room_id`, `queue_number`) | BR-WRM-003 |
| UNIQUE (`room_id`, `user_id`) WHERE `status IN ('WAITING','ADMITTED','SKIPPED') AND user_id IS NOT NULL` | BR-WRM-002 (v2 thêm `SKIPPED`) |
| UNIQUE (`room_id`, `visitor_id`) WHERE `status IN ('WAITING','ADMITTED','SKIPPED')` | BR-WRM-002 (v2 thêm `SKIPPED`) |
| UNIQUE (`room_id`, `queue_code`) | BR-WRM-031 |
| (`room_id`, `queue_number`) WHERE `status = 'WAITING'` | Chọn đầu hàng trong tick (FIFO) |
| (`room_id`, `access_class`, `ordering_key`) WHERE `status = 'WAITING'` | Chọn đầu hàng theo khóa/lớp (FEAT-WRM-016) |
| (`recall_deadline`) WHERE `status = 'SKIPPED'` | Expiry job đóng cửa sổ recall |
| (`room_id`, `joined_at`) WHERE `status = 'WAITING'` | Expiry job thời gian chờ tối đa |
| (`room_id`, `admitted_at`) WHERE `status IN ('ADMITTED','USED')` | Đếm `active_admitted`, expiry job |
| (`room_id`, `ip_hash`) WHERE `status = 'WAITING'` | Tín hiệu cụm IP |

## 4. `admission_tokens`

| Cột | Kiểu | Null | Ràng buộc / ghi chú |
|---|---|---|---|
| id | uuid | N | PK = `jti` |
| entry_id | uuid | N | FK → `queue_entries.id`, UNIQUE (1 token / entry) |
| room_id, performance_id | uuid | N | |
| user_id | uuid | Y | Gắn khi claim; null đến khi guest đăng nhập |
| key_id | text | N | `kid` khóa ký |
| issued_at | timestamptz | N | = `admitted_at` |
| expires_at | timestamptz | N | `issued_at + token_ttl_seconds` |
| claimed_at | timestamptz | Y | Lần claim đầu |
| first_used_at | timestamptz | Y | Hold đầu tiên |
| revoked_at | timestamptz | Y | |
| revoke_reason | text | Y | `LEFT`, `DUPLICATE`, `ABUSE`, `SALES_CLOSED`, `SKIPPED`, `ORDER_PAID`, `PHASE_CLOSED` |

Chuỗi JWS **không lưu**; claim lại sẽ ký lại cùng `jti`, `exp`.

## 4a. `queue_room_metrics` (bổ trợ, đề xuất — đặc tả v2 §5.4)

Chuỗi số liệu tổng hợp cho dashboard và báo cáo; không chứa dữ liệu từng entry hay PII.

| Cột | Kiểu | Null | Ràng buộc / ghi chú |
|---|---|---|---|
| room_id | uuid | N | FK → `queue_rooms.id`; PK (`room_id`, `resolution`, `bucket_start`) |
| bucket_start | timestamptz | N | Đầu bucket |
| resolution | text | N | CHECK ∈ (`10s`,`1m`); bucket `1m` gộp từ `10s` |
| waiting | int | N | Số `WAITING` cuối bucket |
| joins, polls, rate_limited | int | N | Đếm request trong bucket (bộ đếm in-memory của instance gộp lại khi flush) |
| ws_connections | int | N | Số kết nối WS của room cuối bucket |
| admitted, skipped, recalled, abandoned, expired | int | N | Số chuyển trạng thái trong bucket |
| wait_ms_sum, wait_count | bigint / int | N | Tính `avgWaitMinutes` = `wait_ms_sum / wait_count` |
| effective_rate_per_minute | int | N | Tốc độ hiệu lực (sau `overload_factor`) |
| overload_factor | numeric(3,2) | N | |

| Index | Mục đích |
|---|---|
| PK (`room_id`, `resolution`, `bucket_start`) | Truy vấn chuỗi theo khoảng thời gian (API-WRM-011) |

## 5. Ownership, lifecycle, transaction

| Chủ đề | Quy định |
|---|---|
| Ownership | WRM ghi cả 3 bảng; MOD-04 chỉ gọi verifier (API-WRM-014); Analytics đọc qua view tổng hợp không PII |
| Transaction boundary | Join: 1 transaction (INSERT entry + outbox; kiểm tư cách và lấy khóa FAE **trước** khi mở transaction để không giữ kết nối khi gọi ngoài). Tick: 1 transaction/room (UPDATE entries + INSERT tokens + UPDATE room + outbox). Recall: 1 UPDATE có guard + outbox. Metrics: publisher flush 1 INSERT/room/10 giây, ngoài transaction nghiệp vụ. Cấu hình: optimistic lock `version` |
| Lifecycle | Room `CLOSED` → giữ 90 ngày (đề xuất) cho báo cáo; `queue_room_metrics` bucket `10s` giữ 7 ngày, `1m` giữ cùng room (đề xuất); `queue_entries` ẩn danh hóa (`ip_hash`, `user_agent_hash` = null) sau 30 ngày; xóa sau 180 ngày — chờ chốt tại [data-lifecycle.md](../../09-database/data-lifecycle.md) |
| Audit | Thay đổi cấu hình/trạng thái room và loại entry ghi `audit_logs` (INV-013) |
| Partition (đề xuất) | `queue_entries` có thể partition theo `room_id` hash nếu benchmark cho thấy bloat — chưa chốt |
| Mô phỏng | Dữ liệu mô phỏng hàng đợi của MOD-19/MOD-13 ghi schema `sim`/`lab`, không ghi các bảng trên (INV-012) |

# Data Model — MOD-16 Fair Access Engine (FAE)

> Bảng sở hữu theo [domain-model.md](../../08-system-design/domain-model.md): `access_policies`, `lottery_draws`, `draw_entries`, `quota_buckets`. Đồng bộ đặc tả v2 (§16.1–16.4) **đề xuất thêm** 9 bảng: `purchase_limit_policies`, `purchase_allowance_usages`, `purchase_entitlements`, `access_positions`, `risk_rule_sets`, `risk_signals`, `risk_assessments`, `access_restrictions`, `access_appeals` (§2.5–§2.13) — cần bổ sung vào domain-model §7. Trạng thái: **đề xuất, chưa tạo database**.
> Quy ước: UUID PK (UUIDv7), `timestamptz` UTC, audit fields `created_at, created_by, updated_at, updated_by`, `version` cho optimistic lock. Báo cáo công bằng lưu JSONB; log hành động lưu `audit_logs` (shared kernel, qua `AuditService`); thông báo do MOD-14 gửi, FAE không có bảng thông báo.

## 1. ER

```mermaid
erDiagram
    SALES_PHASES ||--o{ ACCESS_POLICIES : governed_by
    ACCESS_POLICIES ||--o| LOTTERY_DRAWS : runs
    ACCESS_POLICIES ||--o{ QUOTA_BUCKETS : partitions
    LOTTERY_DRAWS ||--o{ DRAW_ENTRIES : collects
    USERS ||--o{ DRAW_ENTRIES : registers
    TICKET_TIERS ||--o{ QUOTA_BUCKETS : limits

    ACCESS_POLICIES {
        uuid id PK
        uuid sales_phase_id FK
        uuid performance_id FK
        uuid organization_id FK
        varchar strategy
        jsonb config
        varchar status
        text window_seed_encrypted
        char window_seed_commitment
        text window_seed_revealed
        text paused_reason
        jsonb fairness_report
        int version
    }
    LOTTERY_DRAWS {
        uuid id PK
        uuid access_policy_id FK
        int stage_order
        varchar status
        int ticket_supply
        timestamptz registration_opens_at
        timestamptz registration_closes_at
        text seed_encrypted
        char seed_commitment
        text seed_revealed
        text draw_salt_revealed
        char entries_hash
        int entries_hash_version
        char result_hash
        varchar algorithm_version
        int version
    }
    DRAW_ENTRIES {
        uuid id PK
        uuid draw_id FK
        uuid user_id FK
        smallint requested_quantity
        numeric weight
        varchar status
        int rank
        timestamptz claim_deadline
        varchar excluded_reason
        text evidence_ref
        int version
    }
    QUOTA_BUCKETS {
        uuid id PK
        uuid access_policy_id FK
        uuid ticket_tier_id FK
        varchar cohort
        varchar mode
        int capacity
        int used
        boolean fallback_to_general
        timestamptz release_at
        varchar status
        int version
    }
```

## 2. Bảng

### 2.1. `access_policies`

| Cột | Kiểu | Null | Ràng buộc / ghi chú |
|---|---|---|---|
| `id` | uuid | N | PK |
| `sales_phase_id` | uuid | N | FK `sales_phases.id` (MOD-02) |
| `performance_id` | uuid | N | FK `performances.id` (phi chuẩn hóa để lọc nhanh) |
| `organization_id` | uuid | N | FK `organizations.id` — kiểm tra scope |
| `strategy` | varchar(24) | N | CHECK IN (`FIFO`,`LOTTERY`,`WEIGHTED_LOTTERY`,`TIME_WINDOW`,`PRIORITY`,`HYBRID`) |
| `config` | jsonb | N | Validate bằng Zod schema theo `strategy` (xem [validations.md](validations.md)); bất biến ngoài DRAFT (trigger) |
| `status` | varchar(16) | N | CHECK IN (`DRAFT`,`SCHEDULED`,`ACTIVE`,`PAUSED`,`CLOSED`,`CANCELLED`) |
| `window_seed_encrypted` | text | Y | Time Window: AES-256-GCM, khóa ngoài DB |
| `window_seed_commitment` | char(64) | Y | SHA-256 hex; không UPDATE sau khi set |
| `window_seed_revealed` | text | Y | Set khi cửa sổ đóng |
| `revoked_commitments` | jsonb | N | Mảng commitment đã thu hồi (công khai), mặc định `[]` |
| `cluster_policy` | varchar(12) | N | CHECK IN (`DEMOTE`,`REJECT`,`FLAG_ONLY`), mặc định `FLAG_ONLY` (FEAT-FAE-019) |
| `pre_queue_opens_at` | timestamptz | Y | Chỉ `TIME_WINDOW`; < giờ mở bán của phase (BR-FAE-038); bản sao có index của `config.preQueueOpensAt` |
| `rules_version` | int | N | Phiên bản quy tắc công khai của sự kiện tại thời điểm kích hoạt (BR-FAE-037) |
| `paused_reason`, `paused_at`, `paused_by` | text, timestamptz, uuid | Y | BR-FAE-019 |
| `last_simulation_run_id` | uuid | Y | Tham chiếu `sim.runs.id` (không FK chéo schema) |
| `fairness_report` | jsonb | Y | Ghi **một lần** khi `CLOSED` |
| `activated_at`, `closed_at` | timestamptz | Y | |
| audit fields, `version` | | N | |

Index: `UNIQUE (sales_phase_id) WHERE status IN ('SCHEDULED','ACTIVE','PAUSED')` (BR-FAE-002); `(organization_id, status)`; `(performance_id)`.

### 2.2. `lottery_draws`

| Cột | Kiểu | Null | Ràng buộc / ghi chú |
|---|---|---|---|
| `id` | uuid | N | PK |
| `access_policy_id` | uuid | N | FK; `UNIQUE (access_policy_id, stage_order)` |
| `stage_order` | smallint | N | 1 với policy đơn; 1–3 với Hybrid |
| `status` | varchar(24) | N | CHECK IN (`SCHEDULED`,`REGISTRATION_OPEN`,`REGISTRATION_CLOSED`,`DRAWN`,`PUBLISHED`,`COMPLETED`,`CANCELLED`) |
| `ticket_supply` | int | N | CHECK > 0; số vé dành cho draw (từ cấu hình/quota) |
| `registration_opens_at`, `registration_closes_at`, `results_publish_at` | timestamptz | N | CHECK `opens < closes ≤ publish` |
| `seed_encrypted` | text | N | |
| `seed_commitment` | char(64) | N | Bất biến |
| `seed_revealed`, `draw_salt_revealed` | text | Y | Set khi PUBLISHED hoặc CANCELLED |
| `entries_hash` | char(64) | Y | SHA-256 danh sách entry chuẩn hóa |
| `entries_hash_version` | int | N | Tăng khi loại entry sau đóng đăng ký (BR-FAE-007) |
| `result_hash` | char(64) | Y | SHA-256 danh sách `(entryId, rank, outcome)` |
| `algorithm_version` | varchar(32) | N | Ví dụ `fae-lottery-es/1.0.0` |
| `executed_at`, `published_at`, `executed_by`, `published_by` | | Y | |
| audit fields, `version` | | N | |

Trigger: chặn UPDATE `seed_commitment`, `entries_hash`, `result_hash`, `seed_revealed` khi `status IN ('PUBLISHED','COMPLETED')` (BR-FAE-005).

### 2.3. `draw_entries`

| Cột | Kiểu | Null | Ràng buộc / ghi chú |
|---|---|---|---|
| `id` | uuid | N | PK (UUIDv7, do server sinh) |
| `draw_id` | uuid | N | FK |
| `user_id` | uuid | N | FK `users.id` |
| `pseudonym` | char(64) | N | `HMAC(drawSalt, userId)` |
| `requested_quantity` | smallint | N | CHECK 1..6 (giá trị trần thực tế đọc từ `order.max_tickets`) |
| `weight` | numeric(3,1) | N | Mặc định 1.0; CHECK ≥ 1 |
| `cohort` | varchar(32) | Y | Ví dụ `MEMBER_GOLD`, `GENERAL` — dùng cho báo cáo công bằng |
| `status` | varchar(16) | N | CHECK IN (`REGISTERED`,`WITHDRAWN`,`EXCLUDED`,`WON`,`WAITLISTED`,`CLAIMED`,`FORFEITED`,`NOT_SELECTED`,`CANCELLED`) |
| `rank` | int | Y | Set khi DRAWN; bất biến sau PUBLISHED |
| `claim_deadline` | timestamptz | Y | |
| `excluded_reason`, `evidence_ref`, `excluded_by`, `excluded_at` | | Y | CHECK: status=`EXCLUDED` ⇒ `excluded_reason` NOT NULL |
| `idempotency_key` | varchar(64) | N | `UNIQUE (user_id, idempotency_key)` |
| audit fields, `version` | | N | |

Index: `UNIQUE (draw_id, user_id) WHERE status <> 'WITHDRAWN'` (BR-FAE-006); `(draw_id, rank)`; `(draw_id, status)`; `(user_id, created_at DESC)` cho SCR-FAE-004.

### 2.4. `quota_buckets`

| Cột | Kiểu | Null | Ràng buộc / ghi chú |
|---|---|---|---|
| `id` | uuid | N | PK |
| `access_policy_id` | uuid | N | FK |
| `ticket_tier_id` | uuid | N | FK `ticket_tiers.id` |
| `cohort` | varchar(32) | N | `UNIQUE (access_policy_id, ticket_tier_id, cohort)`; đúng một bucket `GENERAL` mỗi tier |
| `mode` | varchar(16) | N | CHECK IN (`COUNT`,`SEAT_RESERVED`) |
| `capacity` | int | N | CHECK ≥ 0 |
| `used` | int | N | `CHECK (used >= 0 AND used <= capacity)` (BR-FAE-011) |
| `fallback_to_general` | boolean | N | Mặc định `false` |
| `release_at` | timestamptz | Y | Null với GENERAL |
| `status` | varchar(16) | N | CHECK IN (`OPEN`,`RELEASED`,`CLOSED`) |
| audit fields, `version` | | N | |

Sau `RELEASED`: `releaseQuota` trên bucket cohort giảm đồng thời `used` và `capacity`, cộng `capacity` tương ứng vào GENERAL (một transaction) — suất trả về thuộc phổ thông.

## 2b. Bảng bổ sung theo đặc tả v2

```mermaid
erDiagram
    EVENTS ||--o| PURCHASE_LIMIT_POLICIES : limits
    PURCHASE_LIMIT_POLICIES ||--o{ PURCHASE_ALLOWANCE_USAGES : counts
    USERS ||--o{ PURCHASE_ALLOWANCE_USAGES : consumes
    SALES_PHASES ||--o{ PURCHASE_ENTITLEMENTS : grants
    USERS ||--o{ PURCHASE_ENTITLEMENTS : holds
    SALES_PHASES ||--o{ ACCESS_POSITIONS : positions
    USERS ||--o{ ACCESS_POSITIONS : occupies
    RISK_RULE_SETS ||--o{ RISK_SIGNALS : evaluates
    USERS ||--o{ RISK_SIGNALS : about
    USERS ||--o{ RISK_ASSESSMENTS : scored
    RISK_ASSESSMENTS ||--o{ ACCESS_RESTRICTIONS : results_in
    USERS ||--o{ ACCESS_RESTRICTIONS : restricted
    USERS ||--o{ ACCESS_APPEALS : files

    PURCHASE_LIMIT_POLICIES {
        uuid id PK
        uuid event_id FK
        uuid organization_id FK
        int max_tickets_per_performance
        int max_tickets_per_event
        int max_orders_per_event
        int max_active_holds
        int max_hold_attempts
        int hold_attempt_window_minutes
        int max_concurrent_sessions
        boolean refund_restores_allowance
        jsonb cohort_overrides
        varchar status
        int version
    }
    PURCHASE_ALLOWANCE_USAGES {
        uuid limit_policy_id PK
        uuid user_id PK
        varchar scope_key PK
        int tickets_used
        int orders_used
        int active_holds
        jsonb hold_attempts
        int version
    }
    PURCHASE_ENTITLEMENTS {
        uuid id PK
        uuid sales_phase_id FK
        uuid user_id FK
        varchar cohort
        varchar source
        int max_tickets
        int tickets_used
        varchar status
    }
    ACCESS_POSITIONS {
        uuid id PK
        uuid sales_phase_id FK
        uuid user_id FK
        char cluster_key
        uuid queue_entry_id
        varchar status
        smallint device_count
    }
    RISK_RULE_SETS {
        uuid id PK
        int version
        jsonb detectors
        jsonb weights
        jsonb thresholds
        int half_life_hours
        varchar status
    }
    RISK_SIGNALS {
        uuid id PK
        uuid user_id FK
        uuid event_id FK
        varchar detector
        smallint severity
        int occurrences
        text evidence_ref
        uuid rule_set_id FK
        timestamptz occurred_at
    }
    RISK_ASSESSMENTS {
        uuid id PK
        uuid user_id FK
        uuid event_id FK
        smallint score
        varchar level
        jsonb reasons
        varchar status
        int version
    }
    ACCESS_RESTRICTIONS {
        uuid id PK
        uuid user_id FK
        uuid assessment_id FK
        varchar type
        varchar scope
        uuid event_id FK
        timestamptz expires_at
        varchar status
        varchar outcome
    }
    ACCESS_APPEALS {
        uuid id PK
        uuid user_id FK
        varchar subject_type
        uuid subject_id
        varchar status
        smallint escalation_count
        timestamptz due_at
        int version
    }
```

### 2.5. `purchase_limit_policies`

| Cột | Kiểu | Null | Ràng buộc / ghi chú |
|---|---|---|---|
| `id` | uuid | N | PK |
| `event_id` | uuid | N | FK `events.id` (MOD-02); UNIQUE — một policy giới hạn mỗi sự kiện |
| `organization_id` | uuid | N | Kiểm tra scope |
| `max_tickets_per_performance`, `max_tickets_per_event`, `max_orders_per_event` | int | N | CHECK > 0; `per_performance ≤ per_event` (BR-FAE-023) |
| `max_active_holds`, `max_hold_attempts`, `hold_attempt_window_minutes`, `max_concurrent_sessions` | int | N | BR-FAE-025, BR-FAE-026 |
| `refund_restores_allowance` | boolean | N | Mặc định `false` |
| `cohort_overrides` | jsonb | N | `[{cohort, maxTicketsPerEvent}]`, mặc định `[]` |
| `status` | varchar(12) | N | CHECK IN (`DRAFT`,`PUBLISHED`,`LOCKED`,`ARCHIVED`) |
| `published_at`, `locked_at` | timestamptz | Y | |
| audit fields, `version` | | N | Trigger chặn UPDATE cột giới hạn khi `LOCKED` (BR-FAE-027) |

### 2.6. `purchase_allowance_usages`

| Cột | Kiểu | Null | Ràng buộc / ghi chú |
|---|---|---|---|
| `limit_policy_id` | uuid | N | PK (1/3); FK |
| `user_id` | uuid | N | PK (2/3) |
| `scope_key` | varchar(48) | N | PK (3/3): `EVENT` hoặc `PERF:<performanceId>` |
| `tickets_used` | int | N | `CHECK (tickets_used >= 0)`; UPDATE có điều kiện `tickets_used + :q <= :limit` |
| `orders_used`, `active_holds` | int | N | Chỉ dòng `EVENT` dùng; CHECK ≥ 0 |
| `hold_attempts` | jsonb | N | Mảng thời điểm (≤ `max_hold_attempts`) cho cửa sổ trượt, chỉ dòng `EVENT` |
| `updated_at`, `version` | | N | |

Không có cột tham chiếu hold: MOD-04 truyền số lượng khi release (BR-FAE-024). Job đối soát 5 phút so với hold khách hàng của MOD-04 (qua service interface).

### 2.7. `purchase_entitlements`

| Cột | Kiểu | Null | Ràng buộc / ghi chú |
|---|---|---|---|
| `id` | uuid | N | PK |
| `sales_phase_id` | uuid | N | FK `sales_phases.id` |
| `user_id` | uuid | Y | Null với quyền theo quy tắc hạng (đánh giá động) |
| `rule` | varchar(64) | Y | `MEMBER_TIER_AT_LEAST:<tier>` khi `source = MEMBER_TIER` |
| `cohort` | varchar(32) | N | CHECK `cohort <> 'GENERAL'` |
| `source` | varchar(16) | N | CHECK IN (`MEMBER_TIER`,`IMPORTED_LIST`,`MANUAL`) |
| `max_tickets`, `tickets_used` | int | N | `CHECK (tickets_used <= max_tickets)`; `tickets_used` của quyền theo hạng lưu trong `purchase_allowance_usages` scope `PHASE:<id>` |
| `valid_from`, `valid_until` | timestamptz | Y | |
| `status` | varchar(12) | N | CHECK IN (`ACTIVE`,`EXHAUSTED`,`REVOKED`,`EXPIRED`) |
| `revoked_reason`, `revoked_by`, `revoked_at` | | Y | |
| audit fields, `version` | | N | |

Index: `UNIQUE (sales_phase_id, user_id, cohort) WHERE status <> 'REVOKED' AND user_id IS NOT NULL`; `(user_id, status)`.

### 2.8. `access_positions`

| Cột | Kiểu | Null | Ràng buộc / ghi chú |
|---|---|---|---|
| `id` | uuid | N | PK |
| `sales_phase_id` | uuid | N | FK |
| `user_id` | uuid | N | UNIQUE `(sales_phase_id, user_id)` |
| `cluster_key` | char(64) | Y | HMAC(khóa hệ thống, phoneHash ‖ deviceHash) — không lưu dạng rõ (BR-FAE-035) |
| `queue_entry_id` | uuid | N | Tham chiếu `queue_entries.id` (MOD-05, không FK chéo module) |
| `status` | varchar(12) | N | CHECK IN (`ACTIVE`,`DEMOTED`,`ENDED`) |
| `device_hashes` | jsonb | N | Tối đa `fae.max_devices_per_grant` + 1 phần tử (BR-FAE-036) |
| audit fields | | N | |

Index: `UNIQUE (sales_phase_id, cluster_key) WHERE status = 'ACTIVE'`.

### 2.9. `risk_rule_sets`

| Cột | Kiểu | Null | Ràng buộc / ghi chú |
|---|---|---|---|
| `id` | uuid | N | PK |
| `version` | int | N | UNIQUE, tăng dần |
| `detectors`, `weights`, `thresholds` | jsonb | N | Validate Zod (validations §7) |
| `half_life_hours` | int | N | 1..168 |
| `status` | varchar(10) | N | CHECK IN (`DRAFT`,`ACTIVE`,`RETIRED`); `UNIQUE (status) WHERE status = 'ACTIVE'` |
| `created_by`, `activated_by`, `activated_at` | | Y | Kiểm tra tách nhiệm vụ (PERM-FAE-029) |

### 2.10. `risk_signals` (append-only)

| Cột | Kiểu | Null | Ràng buộc / ghi chú |
|---|---|---|---|
| `id` | uuid | N | PK |
| `user_id` | uuid | Y | Null khi chỉ có `visitor_id` (khách chưa đăng nhập) |
| `visitor_id` | uuid | Y | Từ MOD-05 |
| `event_id` | uuid | N | |
| `detector` | varchar(24) | N | CHECK IN (`MULTI_SESSION`,`HOLD_CYCLING`,`AUTOMATED_BOOKING`,`UNPAID_ORDERS`,`SPECULATION`,`MULTI_ACCOUNT_POSITION`,`ACCESS_SHARING`) |
| `source` | varchar(8) | N | CHECK IN (`RULE`,`ML`) |
| `severity` | smallint | N | 1..5 |
| `occurrences` | int | N | Số lần quan sát gộp vào tín hiệu tại thời điểm ghi; trong cửa sổ khử trùng 10 phút không ghi thêm dòng cho cùng (`user_id`, `event_id`, `detector`) |
| `evidence_ref` | text | N | Tham chiếu hold/order/queue entry/listing/alert |
| `source_event_id` | uuid | Y | `domain_events.id` đã gây ra tín hiệu (UNIQUE `(detector, source_event_id)` — idempotent) |
| `rule_set_id` | uuid | N | FK |
| `occurred_at`, `created_at` | timestamptz | N | |

DB role ứng dụng chỉ INSERT/SELECT. Lưu giữ 180 ngày chi tiết (BR-FAE-040).

### 2.11. `risk_assessments`

| Cột | Kiểu | Null | Ràng buộc / ghi chú |
|---|---|---|---|
| `id` | uuid | N | PK |
| `user_id` | uuid | N | |
| `event_id` | uuid | Y | Null = hồ sơ cấp nền tảng |
| `score` | smallint | N | CHECK 0..100 |
| `level` | varchar(8) | N | CHECK IN (`LOW`,`MEDIUM`,`HIGH`,`CRITICAL`) |
| `reasons` | jsonb | N | `[{detector, contribution, signalIds[]}]` |
| `rule_set_id` | uuid | N | FK |
| `status` | varchar(12) | N | CHECK IN (`OPEN`,`UNDER_REVIEW`,`ACTIONED`,`DISMISSED`,`CLOSED`) |
| `assigned_to`, `decided_by`, `decision_reason`, `decided_at` | | Y | |
| audit fields, `version` | | N | Optimistic lock cho Operator |

Index: `UNIQUE (user_id, event_id) WHERE status IN ('OPEN','UNDER_REVIEW','ACTIONED')`; `(event_id, level, status)`.

### 2.12. `access_restrictions`

| Cột | Kiểu | Null | Ràng buộc / ghi chú |
|---|---|---|---|
| `id` | uuid | N | PK |
| `user_id` | uuid | N | |
| `assessment_id` | uuid | Y | FK |
| `type` | varchar(24) | N | CHECK IN (`VERIFICATION_REQUIRED`,`HOLD_BLOCKED`,`QUEUE_BLOCKED`,`LIMIT_REDUCED`) |
| `scope` | varchar(8) | N | CHECK IN (`EVENT`,`PLATFORM`); `EVENT ⇒ event_id NOT NULL` |
| `event_id` | uuid | Y | |
| `reduced_limit` | int | Y | `LIMIT_REDUCED ⇒ NOT NULL` |
| `challenge_type`, `challenge_attempts`, `challenge_expires_at` | varchar, smallint, timestamptz | Y | Chỉ `VERIFICATION_REQUIRED`; attempts ≤ 5 |
| `automatic` | boolean | N | |
| `reason_category` | varchar(32) | N | Lý do dạng phân loại hiển thị cho khách |
| `decided_by` | uuid | Y | Null khi tự động (BR-FAE-034) |
| `expires_at` | timestamptz | N | `CHECK (expires_at <= created_at + interval '30 days')` |
| `status` | varchar(10) | N | CHECK IN (`ACTIVE`,`SATISFIED`,`LIFTED`,`EXPIRED`) |
| `outcome` | varchar(16) | Y | `FALSE_POSITIVE` khi khiếu nại `UPHELD`/`PARTIALLY_UPHELD` |
| audit fields, `version` | | N | |

Index: `(user_id, status, expires_at)` — mọi điểm kiểm tra tra theo chỉ mục này.

### 2.13. `access_appeals`

| Cột | Kiểu | Null | Ràng buộc / ghi chú |
|---|---|---|---|
| `id` | uuid | N | PK |
| `user_id` | uuid | N | |
| `subject_type` | varchar(20) | N | CHECK IN (`RESTRICTION`,`DRAW_EXCLUSION`,`POSITION_DEMOTION`) |
| `subject_id` | uuid | N | `access_restrictions.id` / `draw_entries.id` / `access_positions.id` |
| `statement`, `escalation_statement` | text | N/Y | 20..2.000 ký tự |
| `support_case_id` | uuid | Y | Tham chiếu `support_cases` (MOD-09), không FK chéo module |
| `status` | varchar(16) | N | CHECK IN (`SUBMITTED`,`UNDER_REVIEW`,`UPHELD`,`PARTIALLY_UPHELD`,`REJECTED`,`ESCALATED`,`FINAL_REJECTED`,`WITHDRAWN`) |
| `escalation_count` | smallint | N | CHECK ≤ 1 |
| `reviewer_id`, `escalation_reviewer_id`, `decision_reason` | | Y | BR-FAE-034 |
| `due_at`, `resolved_at` | timestamptz | N/Y | |
| `idempotency_key` | varchar(64) | N | UNIQUE `(user_id, idempotency_key)` |
| audit fields, `version` | | N | |

Index: `UNIQUE (subject_type, subject_id) WHERE status IN ('SUBMITTED','UNDER_REVIEW','ESCALATED')`; `(status, due_at)`.

## 3. Ownership, lifecycle, transaction boundaries

| Bảng | Ghi bởi | Đọc bởi | Lifecycle / lưu trữ |
|---|---|---|---|
| `access_policies` | FAE | WRM (qua service), Organizer UI, Analyst | Giữ vĩnh viễn (bằng chứng công bằng) |
| `lottery_draws` | FAE | Công khai (trường kiểm chứng) | Giữ vĩnh viễn |
| `draw_entries` | FAE | Customer (own), báo cáo tổng hợp | PII (`user_id`) ẩn danh hóa sau 24 tháng (đề xuất) — giữ `pseudonym` để kiểm chứng |
| `quota_buckets` | FAE (qua lời gọi của BKG) | BKG, Organizer | Giữ cùng policy |
| `purchase_limit_policies` | FAE | Organizer, công khai (API-FAE-047) | Giữ vĩnh viễn (`ARCHIVED` khi sự kiện `COMPLETED`/`ARCHIVED`) |
| `purchase_allowance_usages` | FAE (qua lời gọi của BKG) | Customer (own), báo cáo tổng hợp | Xóa 90 ngày sau khi sự kiện kết thúc (đề xuất), số liệu tổng hợp đã vào `fairness_report` |
| `purchase_entitlements` | FAE | Organizer, BKG/WRM (qua API-FAE-021) | Giữ cùng sự kiện |
| `access_positions` | FAE | WRM, BKG (qua service) | Xóa `device_hashes` khi đợt đóng; giữ dòng để báo cáo |
| `risk_rule_sets` | FAE | Operator, Admin | Giữ vĩnh viễn (giải thích quyết định cũ) |
| `risk_signals` | FAE | Operator, Admin | Chi tiết bằng chứng 180 ngày (đề xuất, BR-FAE-040) |
| `risk_assessments`, `access_restrictions`, `access_appeals` | FAE | Operator, Admin; Customer (own, dạng rút gọn) | 24 tháng rồi ẩn danh hóa `user_id` (đề xuất); `identity.user.deleted` → ẩn danh ngay |

| Transaction | Phạm vi |
|---|---|
| Kích hoạt policy | `access_policies` + `quota_buckets` + `lottery_draws` + `outbox_messages` |
| Thực thi draw | Toàn bộ `draw_entries` của draw + `lottery_draws` (một transaction; ~200.000 dòng ở mức target — xem [complexity-analysis.md](complexity-analysis.md)) |
| Reserve/release quota | Nằm **trong** transaction tạo/giải phóng hold của BKG |
| Công bố | `lottery_draws` + `outbox_messages` (`access.draw.completed`) |
| Reserve/release hạn mức mua | Nằm **trong** transaction tạo/chuyển trạng thái hold của BKG (cùng quota) |
| Chấm điểm + hành động tự động | `risk_signals` + `risk_assessments` + `access_restrictions` + `outbox_messages` (`access.risk.flagged`, `access.restriction.applied`) |
| Quyết định khiếu nại | `access_appeals` + `access_restrictions`/`access_positions` + `outbox_messages` (`access.appeal.resolved`) |

Cột BKG cần bổ sung (do MOD-04 sở hữu, ghi nhận như yêu cầu phụ thuộc): `seat_holds.quota_bucket_id`, `seat_holds.quota_quantity`.

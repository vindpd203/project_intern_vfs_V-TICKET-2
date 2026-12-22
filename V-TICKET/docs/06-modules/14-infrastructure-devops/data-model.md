# MOD-14 OPS — Data Model

> MOD-14 sở hữu (theo [domain-model §2](../../08-system-design/domain-model.md#2-thực-thể-chính-và-module-sở-hữu)), tất cả trong schema riêng `ops`: `jobs`, `job_schedules`; Notification Center: `notification_templates`, `notifications`, `notification_deliveries`; cấu hình vận hành: `feature_flags`, `system_limits`, `maintenance_windows`; và **đề xuất mới** `recovery_runs` (FEAT-OPS-025 — chưa có trong domain-model, cần bổ sung).
> Không sở hữu luật nghiệp vụ: nội dung thông báo là bản sao (snapshot) dữ liệu do module nghiệp vụ cung cấp. Trạng thái: **Proposed** — chưa có migration.
> **Proposed (ADR-018):** không dùng pg-boss; job lấy việc từ bảng nghiệp vụ/`outbox_messages` bằng `FOR UPDATE SKIP LOCKED`, nên `ops.jobs` và API-OPS-005..008 là mô hình vận hành chưa chốt bảng vật lý — xác nhận khi ADR-018 được duyệt. Nếu sau này chọn pg-boss (đường nâng cấp), `ops.jobs` là **mô hình logic**; bảng vật lý do thư viện tạo (schema `pgboss`) và API-OPS chuyển đổi sang mô hình này ([state-machine §1.4](state-machine.md#14-ánh-xạ-khi-dùng-thư-viện-đề-xuất-pg-boss--chờ-adr-008)).

## 1. ER

```mermaid
erDiagram
    JOB_SCHEDULES ||--o{ JOBS : spawns
    JOB_SCHEDULES {
        uuid id PK
        text queue
        text cron_expression
        text timezone
        boolean enabled
        int max_attempts
        timestamptz created_at
        text created_by
        timestamptz updated_at
        text updated_by
    }
    JOBS {
        uuid id PK
        text queue
        text state
        jsonb payload
        text dedupe_key
        int attempts
        int max_attempts
        timestamptz run_at
        text locked_by
        timestamptz lease_expires_at
        text last_error
        text correlation_id
        text traceparent
        uuid schedule_id FK
        timestamptz completed_at
        timestamptz created_at
        text created_by
        timestamptz updated_at
        text updated_by
    }
```

## 2. `ops.jobs`

> Hiện thực (TASK-089d, 21/12/2026): bảng `jobs` ở schema `public` (DB-OPEN-01), migration `0004_jobs.sql`; chưa có `traceparent`, `schedule_id`, `updated_by`. `ops.job_schedules` chưa tạo: lịch khai báo trong code (`JobRunner` option `schedules`).

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| `id` | `uuid` | PK | UUIDv7 (đề xuất) |
| `queue` | `text` | NOT NULL, CHECK khớp `^[a-z]+\.[a-z0-9-]+$` | Tiền tố = context sở hữu: `booking.expire-holds`, `payment.refund-batch` |
| `state` | `text` | NOT NULL, CHECK IN (`QUEUED`,`RUNNING`,`SUCCEEDED`,`FAILED`,`DEAD`,`CANCELLED`) | [state-machine.md](state-machine.md) |
| `payload` | `jsonb` | NOT NULL, ≤ 64 KB (CHECK `pg_column_size`) | Chỉ chứa ID nghiệp vụ, không PII |
| `dedupe_key` | `text` | NULL | Unique một phần: `UNIQUE (queue, dedupe_key) WHERE state IN ('QUEUED','RUNNING','FAILED')` |
| `attempts` | `int` | NOT NULL DEFAULT 0, ≥ 0 | |
| `max_attempts` | `int` | NOT NULL, 1–100 | Mặc định theo queue (BR-OPS-013) |
| `run_at` | `timestamptz` | NOT NULL DEFAULT `now()` | Thời điểm sớm nhất được chạy |
| `locked_by` | `text` | NULL | `hostname:pid` của worker |
| `lease_expires_at` | `timestamptz` | NULL; NOT NULL khi `state='RUNNING'` | Reaper dùng |
| `last_error` | `text` | NULL, ≤ 2.000 ký tự | Đã loại secret |
| `correlation_id`, `traceparent` | `text` | NULL | Nối log/trace (FEAT-OPS-008/010) |
| `schedule_id` | `uuid` | FK → `ops.job_schedules.id`, NULL | Job sinh từ cron |
| `completed_at` | `timestamptz` | NULL | |
| `created_at`, `created_by`, `updated_at`, `updated_by` | | Audit fields chuẩn | `created_by` = module/hệ thống hoặc userId khi retry thủ công |

**Index:**

| Index | Mục đích |
|---|---|
| `(queue, run_at) WHERE state IN ('QUEUED','FAILED')` | Worker lấy job tiếp theo |
| `(lease_expires_at) WHERE state = 'RUNNING'` | Reaper |
| `(state, queue, updated_at DESC)` | API-OPS-005 lọc + cursor |
| `UNIQUE (queue, dedupe_key) WHERE state IN ('QUEUED','RUNNING','FAILED')` | Chống enqueue trùng (BR-OPS-012) |
| `(queue, dedupe_key) WHERE dedupe_key IS NOT NULL` | Tick cron kiểm slot đã sinh trên mọi trạng thái (migration `0019`) |

**Lifecycle:** `SUCCEEDED`/`CANCELLED` giữ 7 ngày rồi xóa bởi job `ops.prune-jobs`; `DEAD` giữ 30 ngày (đề xuất). Đây là bảng kỹ thuật, không thuộc phạm vi append-only của INV-013.

## 3. `ops.job_schedules`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| `id` | `uuid` | PK | |
| `queue` | `text` | UNIQUE, NOT NULL | Một lịch cho mỗi queue cron |
| `cron_expression` | `text` | NOT NULL, hợp lệ cú pháp cron 5 hoặc 6 trường | Ví dụ `*/15 * * * * *` (mỗi 15 giây) cho quét hold — giá trị do BKG đề xuất |
| `timezone` | `text` | NOT NULL DEFAULT `UTC` | Lịch nghiệp vụ hiển thị theo `Asia/Ho_Chi_Minh` |
| `enabled` | `boolean` | NOT NULL DEFAULT true | |
| `max_attempts` | `int` | NOT NULL | |

Lịch được khai báo trong code (registry) và đồng bộ vào bảng khi worker khởi động — không chỉnh tay trên DB.

## 4. Bảng liên quan không thuộc sở hữu OPS

| Bảng | Chủ sở hữu | Vai trò của OPS |
|---|---|---|
| `outbox_messages`, `domain_events` | Shared kernel ([event-driven-design.md](../../08-system-design/event-driven-design.md)) | Vận hành relay (WF-OPS-004), đo `outbox_lag_seconds`; không định nghĩa schema |
| Lịch sử migration | Runner chưa chọn | Nguồn kiểm tra phiên bản schema cho readiness |
| `audit_logs` | Shared kernel ([audit-logging.md](../../15-security/audit-logging.md)) | API-OPS-007, 011, 014..016, 019, 021, 022, 028 ghi audit; OPS vận hành bảng (FEAT-OPS-021) |
| `idempotency_records`, `processed_events` | Shared kernel | OPS vận hành bảng và job dọn `ops.prune-kernel` (FEAT-OPS-021, BR-OPS-029); dispatcher thông báo dùng `processed_events` |
| `notification_preferences`, `users` (email, số điện thoại) | MOD-01 ACC | Dispatcher **đọc** qua service interface tại thời điểm gửi; OPS không lưu bản sao địa chỉ ngoài `destination_masked` |
| `sales_phases` | MOD-02 EVT | Đọc qua service interface để kiểm tra chồng lấn cửa sổ bảo trì (BR-OPS-031) |

## 5. DB roles (đề xuất, tạo bằng migration)

| Role | Quyền | Dùng bởi |
|---|---|---|
| `vticket_migrator` | DDL trên mọi schema: schema vận hành theo context (`identity`, `catalog`, `layout`, `booking`, `allocation`, `pricing`, `payment`, `ticketing`, `intelligence`, `recovery`), `kernel`, `ops`, `sim`, `lab` ([database-overview §3](../../09-database/database-overview.md)) | Service `migrate`, CI |
| `vticket_app` | DML trên các schema vận hành theo context và `ops`; **chỉ INSERT/SELECT** trên `audit_logs`, `domain_events`, `ledger_postings`, `journal_entries` (INV-003, INV-013) | `api`, `worker` |
| `vticket_sim` | DML trên `sim`; SELECT view ẩn danh | MOD-19 (INV-012) |
| `vticket_lab` | DML trên `lab` | MOD-13, Python jobs |
| `vticket_readonly` | SELECT trên view đã che PII | `on-call` khi điều tra |
| `vticket_backup` | `pg_read_all_data` + replication | Công cụ backup |

## 6. Transaction boundary

- Enqueue job **trong cùng transaction** với thay đổi nghiệp vụ khi có thể (ví dụ BKG tạo hold và job kiểm tra hết hạn cùng commit) — lợi ích chính của queue trên PostgreSQL so với Redis.
- Worker cập nhật `state` và handler ghi bảng nghiệp vụ trong **cùng transaction** khi handler chỉ chạm DB; nếu handler gọi ra ngoài (provider thanh toán mô phỏng), dựa vào idempotency của handler.

## 7. Notification Center và cấu hình vận hành — ER

```mermaid
erDiagram
    NOTIFICATION_TEMPLATES ||--o{ NOTIFICATIONS : "rendered as"
    NOTIFICATIONS ||--o{ NOTIFICATION_DELIVERIES : "delivered via"
    NOTIFICATION_TEMPLATES {
        uuid id PK
        text template_code
        text notification_type
        text owner_module
        text channel
        text locale
        int version_no
        text status
        text subject
        text body
        jsonb allowed_variables
        timestamptz activated_at
        timestamptz created_at
        text created_by
        timestamptz updated_at
        text updated_by
    }
    NOTIFICATIONS {
        uuid id PK
        uuid recipient_user_id
        text notification_type
        uuid template_id FK
        uuid source_event_id
        text dedupe_key
        text title
        text body
        text link
        text resource_type
        uuid resource_id
        text correlation_id
        timestamptz read_at
        timestamptz expires_at
        timestamptz created_at
        text created_by
    }
    NOTIFICATION_DELIVERIES {
        uuid id PK
        uuid notification_id FK
        text channel
        text destination_masked
        text status
        int attempts
        int manual_resend_count
        text last_error_code
        timestamptz next_attempt_at
        timestamptz sent_at
        text provider_message_id
        int version
        timestamptz created_at
        text created_by
        timestamptz updated_at
        text updated_by
    }
    FEATURE_FLAGS {
        text key PK
        text flag_type
        boolean enabled
        boolean default_value
        boolean is_public
        text owner_module
        text description
        int version
        timestamptz updated_at
        text updated_by
    }
    SYSTEM_LIMITS {
        text key PK
        numeric value
        text unit
        numeric min_value
        numeric max_value
        text owner_module
        text description
        int version
        timestamptz updated_at
        text updated_by
    }
    MAINTENANCE_WINDOWS {
        uuid id PK
        text title
        text message
        text scope
        timestamptz starts_at
        timestamptz ends_at
        text status
        boolean emergency
        text reason
        timestamptz ended_at
        text cancel_reason
        int version
        timestamptz created_at
        text created_by
        timestamptz updated_at
        text updated_by
    }
    RECOVERY_RUNS {
        uuid id PK
        text run_type
        text scenario
        text status
        text backup_set_id
        timestamptz target_time
        timestamptz detected_at
        timestamptz restore_started_at
        timestamptz restored_at
        timestamptz verified_at
        timestamptz traffic_switched_at
        int rto_seconds
        int rpo_seconds
        int invariant_violations
        text schema_version
        text app_sha
        text confirmed_by
        timestamptz created_at
        text created_by
    }
```

`FEATURE_FLAGS`, `SYSTEM_LIMITS`, `MAINTENANCE_WINDOWS`, `RECOVERY_RUNS` không có FK tới bảng khác. `recipient_user_id` tham chiếu `users` của MOD-01 **không có FK xuyên schema** (module chỉ ghi bảng mình sở hữu; xóa người dùng xử lý qua `identity.user.deleted`).

## 8. `ops.notification_templates`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| `id` | `uuid` | PK | Mỗi dòng là **một phiên bản** của (template_code, channel, locale) |
| `template_code` | `text` | NOT NULL, CHECK `^[A-Z]{3}\.[A-Z_]+$` | Tiền tố = mã module sở hữu, ví dụ `PAY.PAYMENT_SUCCEEDED` |
| `notification_type` | `text` | NOT NULL, thuộc danh mục FEAT-OPS-027 | `SALE_OPENING`, `QUEUE_TURN`, `HOLD_EXPIRING`, `PAYMENT_SUCCEEDED`, `TICKET_ISSUED`, `EVENT_CHANGED`, `REFUND`, `TICKET_TRANSFER`, `ACCOUNT`, `SYSTEM_MAINTENANCE` |
| `owner_module` | `text` | NOT NULL, mã 3 ký tự | Module cung cấp template |
| `channel` | `text` | CHECK IN (`IN_APP`,`EMAIL`,`SMS`,`PUSH`) | |
| `locale` | `text` | NOT NULL DEFAULT `vi` | |
| `version_no` | `int` | NOT NULL, ≥ 1; UNIQUE (`template_code`,`channel`,`locale`,`version_no`) | |
| `status` | `text` | CHECK IN (`DRAFT`,`ACTIVE`,`RETIRED`) | [state-machine §6](state-machine.md#6-notification-template-version) |
| `subject` | `text` | NULL với `IN_APP`/`SMS`; ≤ 200 ký tự | |
| `body` | `text` | NOT NULL; ≤ 2.000 ký tự (in-app/push), ≤ 20.000 (email), ≤ 480 (SMS) | Biến dạng `{{name}}` |
| `allowed_variables` | `jsonb` | NOT NULL | Sao chép từ registry lúc tạo phiên bản |
| `activated_at` | `timestamptz` | NULL | |
| audit fields | | Chuẩn | `created_by` = `system:<module>` cho seed |

**Index:** `UNIQUE (template_code, channel, locale) WHERE status = 'ACTIVE'` (BR-OPS-036); `(notification_type, channel, locale) WHERE status = 'ACTIVE'` cho dispatcher. **Lifecycle:** không xóa phiên bản (bằng chứng nội dung đã gửi); trigger chặn UPDATE `subject`/`body` khi `status <> 'DRAFT'`.

## 9. `ops.notifications`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| `id` | `uuid` | PK | UUIDv7 (sắp theo thời gian) |
| `recipient_user_id` | `uuid` | NOT NULL | User MOD-01 |
| `notification_type` | `text` | NOT NULL | |
| `template_id` | `uuid` | FK → `notification_templates.id` | Phiên bản in-app đã dùng |
| `source_event_id` | `uuid` | NULL | `eventId` của domain event; NULL với `HOLD_EXPIRING` (sinh từ job) |
| `dedupe_key` | `text` | NOT NULL, UNIQUE | `<sourceEventId hoặc holdId>:<type>:<recipient>` (BR-OPS-034) |
| `title`, `body` | `text` | NOT NULL | Snapshot đã render cho in-app; không render lại |
| `link` | `text` | NULL, đường dẫn tương đối bắt đầu bằng `/` | Deep link trong portal |
| `resource_type`, `resource_id` | `text`, `uuid` | NULL | Ví dụ `ticket`, `order` |
| `correlation_id` | `text` | NULL | Nối với log/timeline MOD-20 |
| `read_at` | `timestamptz` | NULL | NULL = chưa đọc |
| `expires_at` | `timestamptz` | NOT NULL DEFAULT `created_at + 180 days` (đề xuất) | Job `ops.prune-notifications` xóa sau hạn |
| `created_at`, `created_by` | | | Không có `updated_*`: chỉ `read_at` thay đổi |

**Index:** `(recipient_user_id, created_at DESC)` cho API-OPS-024; `(recipient_user_id) WHERE read_at IS NULL` cho `unreadCount`; `(expires_at)` cho job dọn. **Lifecycle:** xóa khi hết hạn hoặc khi nhận `identity.user.deleted` (BR-OPS-037).

## 10. `ops.notification_deliveries`

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| `id` | `uuid` | PK | |
| `notification_id` | `uuid` | FK → `notifications.id` ON DELETE CASCADE | |
| `channel` | `text` | CHECK IN (`EMAIL`,`SMS`,`PUSH`); UNIQUE (`notification_id`,`channel`) | In-app không có delivery (chính là bản ghi `notifications`) |
| `destination_masked` | `text` | NOT NULL | Địa chỉ đã che để hiển thị; địa chỉ thật đọc từ MOD-01 lúc gửi |
| `status` | `text` | CHECK IN (`PENDING`,`SENDING`,`RETRY_SCHEDULED`,`SENT`,`FAILED`,`SKIPPED`) | [state-machine §4](state-machine.md#4-notification-delivery) |
| `attempts` | `int` | NOT NULL DEFAULT 0, 0–3 | Reset khi gửi lại thủ công |
| `manual_resend_count` | `int` | NOT NULL DEFAULT 0, 0–3 | BR-OPS-035 |
| `last_error_code` | `text` | NULL | Ví dụ `SMTP_TIMEOUT`, `INVALID_ADDRESS`, `OPS_TEMPLATE_RENDER_FAILED`, `CHANNEL_DISABLED` |
| `next_attempt_at` | `timestamptz` | NULL | Khi `RETRY_SCHEDULED` |
| `sent_at` | `timestamptz` | NULL | |
| `provider_message_id` | `text` | NULL | ID từ sink/adapter mô phỏng |
| `version` | `int` | NOT NULL | Optimistic lock cho gửi lại |
| audit fields | | Chuẩn | `updated_by` = userId khi gửi lại thủ công |

**Index:** `(status, updated_at DESC)` cho API-OPS-027; `(next_attempt_at) WHERE status = 'RETRY_SCHEDULED'`.

## 11. `ops.feature_flags`, `ops.system_limits`, `ops.maintenance_windows`

| Bảng | Cột chính | Ràng buộc | Ghi chú |
|---|---|---|---|
| `feature_flags` | `key` PK (`^[a-z]+\.[a-z_]+$`), `flag_type` CHECK IN (`RELEASE`,`KILL_SWITCH`), `enabled`, `default_value`, `is_public`, `owner_module`, `description`, `version` | Dòng chỉ được tạo/xóa bởi đồng bộ registry khi khởi động; API chỉ đổi `enabled` | Lịch sử thay đổi nằm trong `audit_logs` |
| `system_limits` | `key` PK, `value numeric`, `unit`, `min_value`, `max_value`, `owner_module`, `description`, `version` | CHECK `min_value ≤ value ≤ max_value` | Khoảng an toàn đồng bộ từ registry; API chỉ đổi `value` |
| `maintenance_windows` | `id`, `title` (≤ 120), `message` (≤ 500), `scope` CHECK IN (`READ_ONLY`,`FULL`), `starts_at`, `ends_at`, `status` CHECK IN (`SCHEDULED`,`ACTIVE`,`COMPLETED`,`CANCELLED`), `emergency`, `reason`, `ended_at`, `cancel_reason`, `version` | CHECK `ends_at > starts_at`; exclusion constraint `EXCLUDE USING gist (tstzrange(starts_at, ends_at) WITH &&) WHERE (status IN ('SCHEDULED','ACTIVE'))` chống chồng lấn | [state-machine §7](state-machine.md#7-maintenance-window) |

Ví dụ khóa ban đầu của `system_limits` (giá trị là **đề xuất**, chốt khi khởi tạo):

| Khóa | Giá trị | Khoảng | Đơn vị | Module dùng |
|---|---|---|---|---|
| `platform.order.max_tickets_cap` | 6 | 1–6 | vé | MOD-04 (trần của `order.max_tickets`) |
| `platform.hold.ttl_seconds_min` / `_max` | 120 / 600 | 60–900 | giây | MOD-04 (biên cho `hold.ttl_seconds` mặc định 300) |
| `platform.map.max_seats` | 50.000 | 1–100.000 | ghế | MOD-03 (quy mô mục tiêu nghiên cứu) |
| `upload.max_file_size_mb` | 10 | 1–50 | MB | FEAT-OPS-017, MOD-09 |
| `export.max_rows` | 100.000 | 1.000–1.000.000 | dòng | MOD-11 |
| `notification.bulk_batch_size` | 500 | 50–5.000 | thông báo | FEAT-OPS-027 |
| `notification.hold_expiring_lead_seconds` | 60 | 30–180 | giây | FEAT-OPS-027 |
| `ratelimit.booking_hold.per_minute` | 20 | 1–600 | request/phút/user | FEAT-OPS-019, MOD-04 |
| `ratelimit.auth_login.per_minute` | 10 | 1–100 | request/phút/IP | FEAT-OPS-019, MOD-01 |

## 12. `ops.recovery_runs` (đề xuất mới)

| Cột | Kiểu | Ràng buộc | Ghi chú |
|---|---|---|---|
| `id` | `uuid` | PK | |
| `run_type` | `text` | CHECK IN (`NIGHTLY_VERIFY`,`DRILL`,`REAL_RESTORE`) | |
| `scenario` | `text` | NOT NULL | Mã kịch bản trong DR plan, ví dụ `DR-DB-CORRUPTION` |
| `status` | `text` | CHECK IN (`RUNNING`,`VERIFYING`,`SUCCEEDED`,`FAILED`) | [state-machine §8](state-machine.md#8-recovery-run) |
| `backup_set_id`, `schema_version`, `app_sha` | `text` | NOT NULL | Từ manifest backup (BR-OPS-041) |
| `target_time` | `timestamptz` | NULL | Thời điểm PITR |
| `detected_at`, `restore_started_at`, `restored_at`, `verified_at`, `traffic_switched_at` | `timestamptz` | CHECK thứ tự tăng dần khi có giá trị | `traffic_switched_at` chỉ với `REAL_RESTORE` |
| `rto_seconds`, `rpo_seconds` | `int` | NULL; tính khi kết thúc (BR-OPS-033) | Không nhập tay |
| `invariant_violations` | `int` | NULL, ≥ 0 | Kết quả bộ truy vấn INV-001..INV-005, INV-013 |
| `confirmed_by` | `text` | NOT NULL khi có `traffic_switched_at` | Super Admin xác nhận (người thứ hai) |
| `created_at`, `created_by` | | | |

Ghi bởi CLI runbook dùng role `vticket_app`; với `REAL_RESTORE`, bản ghi được tạo trên instance **đã khôi phục** sau khi chuyển traffic (mốc trước đó được CLI giữ tạm và ghi một lần). Giữ vĩnh viễn (dữ liệu nhỏ, phục vụ xu hướng RTO).

## 13. Transaction boundary bổ sung

- Dispatcher: tạo `notifications` + `notification_deliveries` + ghi `processed_events(consumer='ops.notification', event_id)` + enqueue job gửi trong **một transaction** — event giao trùng không tạo thông báo thứ hai (BR-OPS-034).
- Đổi feature flag / system limit / maintenance window: cập nhật bảng + `audit_logs` + `outbox_messages` (`ops.*` nội bộ) trong một transaction.
- Gửi delivery gọi adapter ngoài transaction DB; kết quả ghi bằng UPDATE có điều kiện trên `version`.

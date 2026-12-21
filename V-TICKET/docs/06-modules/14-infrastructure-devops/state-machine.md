# MOD-14 OPS — State Machines

> Aggregate có trạng thái trong database của MOD-14: **Job** (`jobs`, §1), **Notification Delivery** (§4), **Notification** (§5 — chỉ trạng thái đọc), **Notification Template Version** (§6), **Maintenance Window** (§7), **Recovery Run** (§8, bảng đề xuất mới). Feature flag và system limit là cấu hình (giá trị + `version`), không có vòng đời trạng thái.
> Deployment và Backup run có trạng thái được quản lý bởi **công cụ ngoài** (GitHub Deployments, công cụ backup); mô tả ở đây để thống nhất thuật ngữ, không tạo bảng trong DB ứng dụng.

## 1. Job (`jobs`)

| Thuộc tính | Giá trị |
|---|---|
| Trạng thái khởi tạo | `QUEUED` |
| Trạng thái kết thúc | `SUCCEEDED`, `CANCELLED` (và `DEAD` là kết thúc tạm — chỉ thoát bằng retry thủ công) |

```mermaid
stateDiagram-v2
    [*] --> QUEUED
    QUEUED --> RUNNING
    QUEUED --> CANCELLED
    RUNNING --> SUCCEEDED
    RUNNING --> FAILED
    RUNNING --> QUEUED
    FAILED --> QUEUED
    FAILED --> DEAD
    DEAD --> QUEUED
    SUCCEEDED --> [*]
    CANCELLED --> [*]
```

### 1.1. Chuyển trạng thái hợp lệ

| Từ | Sang | Actor | Guard | Side effects |
|---|---|---|---|---|
| — | `QUEUED` | Module nghiệp vụ / scheduler | Không có job cùng `dedupeKey` ở trạng thái chưa kết thúc | — |
| `QUEUED` | `RUNNING` | Worker | `run_at ≤ now()`; lấy bằng `FOR UPDATE SKIP LOCKED` | `locked_by`, `lease_expires_at = now() + lease`; `attempts + 1` |
| `QUEUED` | `CANCELLED` | Module sở hữu (code) | Job chưa chạy (ví dụ hold đã `CONVERTED` → hủy job kiểm tra hết hạn) | — |
| `RUNNING` | `SUCCEEDED` | Worker | Handler trả OK (kể cả kết quả `SKIPPED` khi trạng thái nghiệp vụ không còn cần xử lý) | `completed_at` |
| `RUNNING` | `FAILED` | Worker | Handler ném lỗi, `attempts < max_attempts` | `last_error`, `run_at = now() + backoff(attempts)` |
| `RUNNING` | `QUEUED` | Reaper (worker) | `lease_expires_at < now()` (worker chết) | Xóa `locked_by`; log cảnh báo |
| `FAILED` | `QUEUED` | Worker | `run_at ≤ now()` | — |
| `FAILED` | `DEAD` | Worker | `attempts = max_attempts` | Event nội bộ `ops.job.dead_lettered`; metric `vticket_job_dead_total` |
| `DEAD` | `QUEUED` | Operator / Super Admin (API-OPS-007) | PERM-OPS-003; queue cho phép retry thủ công; có lý do | `attempts` reset về 0; audit log |

### 1.2. Chuyển không hợp lệ

| Từ → Sang | Lý do chặn |
|---|---|
| `SUCCEEDED` → bất kỳ | Chạy lại job đã thành công có thể tạo tác dụng phụ ngoài ý muốn; nếu cần, module enqueue job mới |
| `RUNNING` → `CANCELLED` | Không hủy giữa chừng — handler có thể đã ghi một phần; module tự kiểm soát bằng checkpoint |
| `DEAD` → `CANCELLED` qua API | Không có quyền hủy (xem [roles-permissions.md](roles-permissions.md)); job DEAD giữ lại làm bằng chứng |
| `QUEUED` → `QUEUED` (retry thủ công) | Chỉ `FAILED`/`DEAD` được retry → `OPS_JOB_NOT_RETRYABLE` |

### 1.3. Recovery

- Worker crash: reaper chuyển `RUNNING` quá lease về `QUEUED` (EC-OPS-001); handler idempotent (BR-OPS-012).
- Sau restore DB: job ở `RUNNING` trong bản khôi phục được reaper đưa về `QUEUED` ngay khi worker khởi động.

### 1.4. Ánh xạ khi dùng thư viện (đề xuất pg-boss — chờ ADR-008)

> Proposed (ADR-018): mặc định không dùng thư viện queue; bảng ánh xạ dưới đây chỉ áp dụng nếu sau này chọn pg-boss/BullMQ.

| Trạng thái V-TICKET | pg-boss | BullMQ |
|---|---|---|
| `QUEUED` | `created`, `retry` | `waiting`, `delayed` |
| `RUNNING` | `active` | `active` |
| `SUCCEEDED` | `completed` | `completed` |
| `FAILED` | `retry` (đang chờ lần sau) | `delayed` (sau lỗi) |
| `DEAD` | `failed` (hết retry) | `failed` |
| `CANCELLED` | `cancelled` | `removed` (không giữ lịch sử) |

API-OPS-005..008 luôn trả trạng thái V-TICKET, không lộ trạng thái thư viện.

## 2. Deployment (GitHub Deployments — không lưu trong DB ứng dụng)

```mermaid
stateDiagram-v2
    [*] --> PENDING_APPROVAL
    PENDING_APPROVAL --> MIGRATING
    PENDING_APPROVAL --> REJECTED
    MIGRATING --> DEPLOYING
    MIGRATING --> FAILED
    DEPLOYING --> VERIFYING
    VERIFYING --> SUCCEEDED
    VERIFYING --> ROLLED_BACK
    DEPLOYING --> ROLLED_BACK
    SUCCEEDED --> [*]
    FAILED --> [*]
    REJECTED --> [*]
    ROLLED_BACK --> [*]
```

| Từ | Sang | Guard / ghi chú |
|---|---|---|
| `PENDING_APPROVAL` | `MIGRATING` | Người duyệt ≠ người kích hoạt (BR-OPS-005); staging bỏ qua bước duyệt |
| `MIGRATING` | `FAILED` | bước áp dụng migration lỗi; phiên bản cũ vẫn chạy |
| `VERIFYING` | `ROLLED_BACK` | Smoke fail → image SHA trước; không chạy migration ngược |

## 3. Backup run (công cụ backup — không lưu trong DB ứng dụng)

```mermaid
stateDiagram-v2
    [*] --> SCHEDULED
    SCHEDULED --> RUNNING
    RUNNING --> COMPLETED
    RUNNING --> FAILED
    COMPLETED --> VERIFIED
    COMPLETED --> FAILED
    VERIFIED --> EXPIRED
    FAILED --> [*]
    EXPIRED --> [*]
```

| Trạng thái | Ý nghĩa |
|---|---|
| `COMPLETED` | Backup xong, checksum đúng, **chưa** được tính vào RPO |
| `VERIFIED` | Đã khôi phục thử thành công và kiểm tra invariant đạt (BR-OPS-018) |
| `EXPIRED` | Hết retention, đã xóa khỏi object storage |

## 4. Notification Delivery

| Thuộc tính | Giá trị |
|---|---|
| Entity | `notification_deliveries` (kênh `EMAIL`, `SMS`, `PUSH`) |
| Trạng thái khởi tạo | `PENDING` (hoặc `SKIPPED` ngay khi tạo nếu kênh bị tắt/không có địa chỉ) |
| Trạng thái kết thúc | `SENT`, `SKIPPED`; `FAILED` là kết thúc tạm — chỉ thoát bằng gửi lại thủ công |

```mermaid
stateDiagram-v2
    [*] --> PENDING
    [*] --> SKIPPED
    PENDING --> SENDING
    PENDING --> SKIPPED
    SENDING --> SENT
    SENDING --> RETRY_SCHEDULED
    SENDING --> FAILED
    RETRY_SCHEDULED --> SENDING
    FAILED --> PENDING
    SENT --> [*]
    SKIPPED --> [*]
```

| Từ | Sang | Actor | Guard | Side effects |
|---|---|---|---|---|
| — | `PENDING` | Dispatcher | Kênh bật, người nhận cho phép (hoặc loại bắt buộc), có địa chỉ | Enqueue job gửi |
| — / `PENDING` | `SKIPPED` | Dispatcher / worker | Kênh bị kill switch, người dùng tắt kênh (loại không bắt buộc) — kiểm tra lại **lúc gửi**, hoặc không có địa chỉ | `last_error_code = CHANNEL_DISABLED` / `NO_DESTINATION` |
| `PENDING` | `SENDING` | Worker | Job lấy được delivery (UPDATE có điều kiện `version`) | `attempts + 1` |
| `SENDING` | `SENT` | Worker | Adapter xác nhận | `sent_at`, `provider_message_id` |
| `SENDING` | `RETRY_SCHEDULED` | Worker | Lỗi tạm thời và `attempts < 3` | `next_attempt_at` theo backoff (BR-OPS-035) |
| `RETRY_SCHEDULED` | `SENDING` | Worker | `next_attempt_at ≤ now()` | — |
| `SENDING` | `FAILED` | Worker | Lỗi vĩnh viễn, hoặc `attempts = 3` | Phát `notification.delivery.failed` (đúng một lần qua outbox cùng transaction); metric |
| `FAILED` | `PENDING` | Operator / Super Admin (API-OPS-028) | PERM-OPS-013; `manual_resend_count < 3`; lý do | `attempts = 0`, `manual_resend_count + 1`, audit |

| Chuyển không hợp lệ | Lý do |
|---|---|
| `SENT` → bất kỳ | Gửi lại email đã tới có thể gây trùng thông tin vé → `OPS_DELIVERY_NOT_RESENDABLE` |
| `SKIPPED` → `PENDING` | Người dùng đã tắt kênh; không ghi đè lựa chọn |
| `SENDING` → `PENDING` (thủ công) | Chỉ `FAILED` được gửi lại |

**Recovery:** worker chết khi `SENDING` → job lease hết hạn (BR-OPS-012) → chạy lại; adapter nhận `deliveryId` làm khóa chống trùng (sink bỏ qua thông điệp trùng `deliveryId`).

## 5. Notification (trạng thái đọc)

| Thuộc tính | Giá trị |
|---|---|
| Entity | `notifications` |
| Trạng thái | Suy ra từ `read_at`: `UNREAD` (`read_at IS NULL`), `READ`; bản ghi bị xóa khi hết hạn hoặc người dùng bị xóa |

```mermaid
stateDiagram-v2
    [*] --> UNREAD
    UNREAD --> READ
    UNREAD --> [*]
    READ --> [*]
```

| Từ | Sang | Actor | Guard | Side effects |
|---|---|---|---|---|
| — | `UNREAD` | Dispatcher | `dedupe_key` chưa tồn tại | WS `notification.created` |
| `UNREAD` | `READ` | Chủ thông báo (API-OPS-025/026) | `recipient_user_id = sub` | `read_at = now()`; không audit |
| `UNREAD`/`READ` | (xóa) | Job `ops.prune-notifications` / consumer `identity.user.deleted` | `expires_at < now()` hoặc user bị xóa | — |

Không hợp lệ: `READ` → `UNREAD` (không có chức năng "đánh dấu chưa đọc" trong đặc tả); sửa `title`/`body`.

## 6. Notification Template Version

| Thuộc tính | Giá trị |
|---|---|
| Entity | `notification_templates` (mỗi dòng một phiên bản) |
| Trạng thái khởi tạo | `DRAFT` (seed của module tạo thẳng `ACTIVE` phiên bản 1 khi chưa có phiên bản nào) |
| Trạng thái kết thúc | `RETIRED` |

```mermaid
stateDiagram-v2
    [*] --> DRAFT
    [*] --> ACTIVE
    DRAFT --> ACTIVE
    ACTIVE --> RETIRED
    RETIRED --> [*]
```

| Từ | Sang | Actor | Guard | Side effects |
|---|---|---|---|---|
| — | `DRAFT` | Admin (API-OPS-021) | Biến hợp lệ (BR-OPS-036) | — |
| — | `ACTIVE` | Seed khi khởi động | Chưa có phiên bản nào cho (code, channel, locale) | `created_by = system:<module>` |
| `DRAFT` | `ACTIVE` | Admin (API-OPS-022) | PERM-OPS-009; cùng transaction đưa phiên bản `ACTIVE` cũ sang `RETIRED` | `activated_at`; audit (diff) |
| `ACTIVE` | `RETIRED` | Hệ thống (khi phiên bản khác được kích hoạt) | — | — |

Không hợp lệ: sửa nội dung khi không ở `DRAFT` (trigger chặn); `RETIRED` → `ACTIVE` (tạo phiên bản mới sao chép thay vì mở lại); hai `ACTIVE` cùng lúc (partial unique index).

## 7. Maintenance Window

| Thuộc tính | Giá trị |
|---|---|
| Entity | `maintenance_windows` |
| Trạng thái khởi tạo | `SCHEDULED` (hoặc `ACTIVE` khi `emergency = true`) |
| Trạng thái kết thúc | `COMPLETED`, `CANCELLED` |

```mermaid
stateDiagram-v2
    [*] --> SCHEDULED
    [*] --> ACTIVE
    SCHEDULED --> ACTIVE
    SCHEDULED --> CANCELLED
    ACTIVE --> COMPLETED
    COMPLETED --> [*]
    CANCELLED --> [*]
```

| Từ | Sang | Actor | Guard | Side effects |
|---|---|---|---|---|
| — | `SCHEDULED` | Admin, Super Admin (API-OPS-014) | BR-OPS-031 (báo trước, không chồng lấn) | Outbox `ops.maintenance_window.scheduled` → thông báo `SYSTEM_MAINTENANCE`; WS `system.maintenance_changed` |
| — | `ACTIVE` | Super Admin (`emergency=true`) | Lý do bắt buộc | `ops.maintenance_window.started`; cảnh báo tới các Super Admin khác |
| `SCHEDULED` | `ACTIVE` | Job `ops.maintenance-tick` (mỗi 15 giây, singleton) | `starts_at ≤ now()`; kiểm tra lại không có sales phase đang mở — nếu có thì **không** bắt đầu, cảnh báo P2 cho Operator | Middleware bật chặn ghi; `ops.maintenance_window.started` |
| `SCHEDULED` | `CANCELLED` | Admin, Super Admin (API-OPS-015) | `status = SCHEDULED` | Thông báo hủy |
| `ACTIVE` | `COMPLETED` | Job (khi `ends_at ≤ now()`) hoặc Admin/Super Admin (API-OPS-016) | — | `ended_at`; `ops.maintenance_window.ended`; WS |

Không hợp lệ: `ACTIVE` → `CANCELLED` (dùng kết thúc sớm), `COMPLETED`/`CANCELLED` → bất kỳ, sửa `starts_at` của cửa sổ `ACTIVE`.

**Recovery:** middleware đọc trạng thái từ cache 5 giây + làm mới theo event; nếu job tick chết, middleware vẫn tự so `starts_at`/`ends_at` với `now()` của DB để không kẹt ở chế độ bảo trì.

## 8. Recovery Run

| Thuộc tính | Giá trị |
|---|---|
| Entity | `recovery_runs` (đề xuất mới) |
| Trạng thái khởi tạo | `RUNNING` |
| Trạng thái kết thúc | `SUCCEEDED`, `FAILED` |

```mermaid
stateDiagram-v2
    [*] --> RUNNING
    RUNNING --> VERIFYING
    RUNNING --> FAILED
    VERIFYING --> SUCCEEDED
    VERIFYING --> FAILED
    SUCCEEDED --> [*]
    FAILED --> [*]
```

| Từ | Sang | Actor | Guard | Side effects |
|---|---|---|---|---|
| — | `RUNNING` | CLI runbook (`infra-admin`) / job kiểm chứng hằng đêm | Có `detected_at` (drill: thời điểm bắt đầu drill) | — |
| `RUNNING` | `VERIFYING` | CLI | `restored_at` đã ghi | — |
| `VERIFYING` | `SUCCEEDED` | CLI | 0 vi phạm invariant; với `REAL_RESTORE` có `traffic_switched_at` + `confirmed_by` (Super Admin) | Tính `rto_seconds`, `rpo_seconds`; metric `vticket_recovery_rto_seconds` |
| `RUNNING`/`VERIFYING` | `FAILED` | CLI | Restore lỗi hoặc vi phạm invariant > 0 | Cảnh báo P2; lần thử tiếp theo là bản ghi mới |

Không hợp lệ: sửa mốc thời gian sau khi `SUCCEEDED`/`FAILED`; nhập `rto_seconds` thủ công.

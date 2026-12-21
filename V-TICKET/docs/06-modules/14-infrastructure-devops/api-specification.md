# MOD-14 OPS — API Specification

> Quy ước chung: [api-conventions.md](../../10-api/api-conventions.md), lỗi RFC 9457 + `code` dạng `OPS_*` ([error-codes.md](../../10-api/error-codes.md)).
> Mọi API: **⬜ Not Started (Planned)** — chưa triển khai. Route quản trị dùng tiền tố `/api/v1/admin/...` (Admin Portal) hoặc `/api/v1/ops/...` (Operations Center); hộp thông báo dùng `/api/v1/me/...` (Customer Portal và chuông chung của 6 portal).

## 1. Tổng hợp

> API-OPS-005..008 (job/queue) giữ Planned. Proposed (ADR-018): job chạy trong process `api`, không pg-boss; dữ liệu `jobs` là mô hình logic chưa chốt bảng vật lý — xác nhận khi ADR-018 được duyệt ([data-model.md](data-model.md)).

| API | Method | Endpoint | Auth | Permission | FEAT | Status |
|---|---|---|---|---|---|---|
| API-OPS-001 | GET | `/api/v1/health/live` | Không (mạng nội bộ) | — | 011 | Implemented (TASK-089a, test/platform/health.spec.ts) |
| API-OPS-002 | GET | `/api/v1/health/ready` | Không (mạng nội bộ) | — | 011 | Implemented (TASK-089a, test/platform/health.spec.ts) |
| API-OPS-003 | GET | `/api/v1/ops/health` | JWT | PERM-OPS-001 | 011, 009 | Planned |
| API-OPS-004 | GET | `/metrics` (cổng nội bộ 9464) | Không (mạng nội bộ) | — | 009 | Planned |
| API-OPS-005 | GET | `/api/v1/ops/jobs` | JWT | PERM-OPS-002 | 007 | Planned |
| API-OPS-006 | GET | `/api/v1/ops/jobs/{jobId}` | JWT | PERM-OPS-002 | 007 | Planned |
| API-OPS-007 | POST | `/api/v1/ops/jobs/{jobId}/retry` | JWT | PERM-OPS-003 | 007 | Planned |
| API-OPS-008 | GET | `/api/v1/ops/queues` | JWT | PERM-OPS-002 | 007, 006 | Planned |
| API-OPS-009 | GET | `/api/v1/ops/system/dashboard` | JWT + MFA | PERM-OPS-001 | 018 | Planned |
| API-OPS-010 | GET | `/api/v1/admin/feature-flags` | JWT + MFA | PERM-OPS-004 | 022 | Planned |
| API-OPS-011 | PATCH | `/api/v1/admin/feature-flags/{flagKey}` | JWT + MFA | PERM-OPS-005 | 022 | Planned |
| API-OPS-012 | GET | `/api/v1/feature-flags/public` | Không | — | 022 | Planned |
| API-OPS-013 | GET | `/api/v1/admin/maintenance-windows` | JWT + MFA | PERM-OPS-004 | 023 | Planned |
| API-OPS-014 | POST | `/api/v1/admin/maintenance-windows` | JWT + MFA | PERM-OPS-006 | 023 | Planned |
| API-OPS-015 | POST | `/api/v1/admin/maintenance-windows/{windowId}/cancel` | JWT + MFA | PERM-OPS-006 | 023 | Planned |
| API-OPS-016 | POST | `/api/v1/admin/maintenance-windows/{windowId}/complete` | JWT + MFA | PERM-OPS-006 | 023 | Planned |
| API-OPS-017 | GET | `/api/v1/system/status` | Không | — | 023 | Planned |
| API-OPS-018 | GET | `/api/v1/admin/system-limits` | JWT + MFA | PERM-OPS-004 | 024, 019 | Planned |
| API-OPS-019 | PATCH | `/api/v1/admin/system-limits/{limitKey}` | JWT + MFA | PERM-OPS-007 | 024, 019 | Planned |
| API-OPS-020 | GET | `/api/v1/admin/notification-templates` | JWT + MFA | PERM-OPS-008 | 028 | Planned |
| API-OPS-021 | POST | `/api/v1/admin/notification-templates/{templateCode}/versions` | JWT + MFA | PERM-OPS-009 | 028 | Planned |
| API-OPS-022 | POST | `/api/v1/admin/notification-templates/{templateCode}/versions/{versionId}/activate` | JWT + MFA | PERM-OPS-009 | 028 | Planned |
| API-OPS-023 | POST | `/api/v1/admin/notification-templates/{templateCode}/preview` | JWT + MFA | PERM-OPS-008 | 028 | Planned |
| API-OPS-024 | GET | `/api/v1/me/notifications` | JWT | PERM-OPS-010 | 029 | Planned |
| API-OPS-025 | POST | `/api/v1/me/notifications/{notificationId}/read` | JWT | PERM-OPS-011 | 029 | Planned |
| API-OPS-026 | POST | `/api/v1/me/notifications/read-all` | JWT | PERM-OPS-011 | 029 | Planned |
| API-OPS-027 | GET | `/api/v1/ops/notifications/deliveries` | JWT + MFA | PERM-OPS-012 | 026 | Planned |
| API-OPS-028 | POST | `/api/v1/ops/notifications/deliveries/{deliveryId}/resend` | JWT + MFA | PERM-OPS-013 | 026 | Planned |
| API-OPS-029 | GET | `/api/v1/ops/system/recovery-runs` | JWT + MFA | PERM-OPS-014 | 025 | Planned |

Reverse proxy công khai **chặn** `/api/v1/health/*` và `/metrics` từ Internet (trả 404); chỉ Docker healthcheck, proxy nội bộ và Prometheus gọi được.

"JWT + MFA": guard của FEAT-OPS-020 — ROLE-09/10 luôn cần MFA, ROLE-07 cần MFA cho thao tác ghi (BR-OPS-028). Không API nào của MOD-14 tạo hold/đơn/thanh toán/hoàn tiền nên không yêu cầu `Idempotency-Key`; thao tác ghi chống lặp bằng guard trạng thái hoặc optimistic lock (`version`). Trong cửa sổ bảo trì, API-OPS-013..017 và API-OPS-001/002 thuộc allowlist (BR-OPS-031).

## 2. Chi tiết

### API-OPS-001 — Liveness

| Mục | Nội dung |
|---|---|
| Mục đích | Process còn phản hồi event loop |
| Params / Body | Không |
| Response 200 | `{ "status": "UP" }` |
| Validation / BR | BR-OPS-016: không kiểm tra DB, Redis |
| Error | Không có (không phản hồi = chết) |
| Idempotency / Transaction | Không áp dụng |

### API-OPS-002 — Readiness

| Mục | Nội dung |
|---|---|
| Mục đích | Replica sẵn sàng nhận traffic |
| Kiểm tra | `SELECT 1` timeout 500 ms; migration mới nhất trong lịch sử migration ≥ phiên bản app yêu cầu; Redis `PING` nếu `REDIS_ENABLED=true` |
| Response 200 | `{ "status": "READY" }` |
| Response 503 | problem+json `code: OPS_DEPENDENCY_UNAVAILABLE`, `checks: [{ "name": "database", "status": "DOWN" }]` — không kèm hostname/lỗi chi tiết |
| BR | BR-OPS-008, BR-OPS-016 |

### API-OPS-003 — Sức khỏe chi tiết cho Ops Center

| Mục | Nội dung |
|---|---|
| Auth / Permission | JWT, PERM-OPS-001 |
| Response 200 | Xem ví dụ |
| Error | 401/403 theo mã lỗi chung tại [authorization.md](../../10-api/authorization.md) |
| Caching | Server cache 2 giây (tránh 100 Operator cùng refresh tạo tải DB) |

```json
{
  "status": "DEGRADED",
  "checkedAt": "2026-12-20T13:00:05Z",
  "components": [
    { "name": "database", "status": "UP", "latencyMs": 3 },
    { "name": "worker", "status": "UP", "lastHeartbeatAt": "2026-12-20T13:00:01Z", "instances": 1 },
    { "name": "outboxRelay", "status": "DEGRADED", "lagSeconds": 42, "pending": 1830 },
    { "name": "redis", "status": "DISABLED" }
  ],
  "indicators": {
    "holdSuccessRate5m": 0.97,
    "holdExpiryRate1h": 0.31,
    "queueAdmissionRatePerMin": 1200,
    "apiP95Ms5m": 180
  },
  "activeAlerts": [ { "name": "OutboxLagHigh", "severity": "P2", "since": "2026-12-20T12:58:00Z" } ]
}
```

Giá trị trong ví dụ là **minh họa định dạng**, không phải số đo.

### API-OPS-004 — Metrics

| Mục | Nội dung |
|---|---|
| Định dạng | Prometheus text exposition (OpenTelemetry Prometheus exporter) |
| Cổng | 9464 (api), 9465 (worker, chỉ khi đã tách — ADR-018 Proposed) — không publish ra host ở demo |
| Danh mục metric | [monitoring.md §3](../../16-devops/monitoring.md#3-metrics) |

### API-OPS-005 — Danh sách job

| Mục | Nội dung |
|---|---|
| Query | `queue` (tùy chọn), `state` (`QUEUED`/`RUNNING`/`SUCCEEDED`/`FAILED`/`DEAD`/`CANCELLED`), `from`, `to` (ISO 8601), `cursor`, `limit` (1–100, mặc định 20) |
| Response 200 | `{ "items": [ { "id", "queue", "state", "attempts", "maxAttempts", "runAt", "updatedAt", "lastErrorSummary" } ], "nextCursor": "..." }` |
| Error | 400 `OPS_INVALID_QUERY`; 403 |
| BR | Payload không trả ở danh sách |

### API-OPS-006 — Chi tiết job

| Mục | Nội dung |
|---|---|
| Path | `jobId` UUID |
| Response 200 | Trường của danh sách + `payload` (đã lọc theo whitelist queue), `lastError` (≤ 2.000 ký tự), `correlationId`, `manualRetryAllowed`, lịch sử retry thủ công |
| Error | 404 `OPS_JOB_NOT_FOUND`; 403 |
| Audit | Có, khi queue thuộc `payment.*` (PERM-OPS-002) |

### API-OPS-007 — Retry job

| Mục | Nội dung |
|---|---|
| Body | `{ "reason": "DB đã hồi phục sau sự cố pool lúc 12:40" }` — 10–500 ký tự |
| Guard | `state IN (FAILED, DEAD)`; `manualRetryAllowed=true`; cập nhật có điều kiện `UPDATE ... WHERE id = :id AND state IN ('FAILED','DEAD')` |
| Response 202 | `{ "id", "state": "QUEUED", "runAt" }` |
| Error | 404 `OPS_JOB_NOT_FOUND`; 409 `OPS_JOB_NOT_RETRYABLE` (sai trạng thái hoặc đã được người khác retry); 422 `OPS_JOB_RETRY_NOT_ALLOWED` (queue cấm retry thủ công); 400 `OPS_RETRY_REASON_INVALID` |
| Idempotency | Không yêu cầu `Idempotency-Key`: request lặp nhận 409 nhờ guard trạng thái, không tạo lần chạy thứ hai |
| Transaction | Cập nhật `jobs` + ghi `audit_logs` trong một transaction |
| BR | BR-OPS-013 |

### API-OPS-008 — Tóm tắt queue

| Mục | Nội dung |
|---|---|
| Response 200 | `[ { "queue": "booking.expire-holds", "queued": 12, "running": 1, "failed": 0, "dead": 0, "oldestQueuedAgeSeconds": 3, "manualRetryAllowed": false } ]` (ví dụ định dạng) |
| Error | 403 |

### API-OPS-009 — Dashboard vận hành

| Mục | Nội dung |
|---|---|
| Query | `group` ∈ {`api`,`database`,`redis`,`queues`,`edge`} (bắt buộc); `range` ∈ {`15m`,`1h`,`6h`,`24h`} (mặc định `1h`) |
| Response 200 | `{ "group": "database", "range": "1h", "stepSeconds": 30, "panels": [ { "key": "db_connections_in_use", "unit": "count", "threshold": { "warn": 80, "critical": 95 }, "series": [ { "t": "2026-12-20T13:00:00Z", "v": 42 } ] } ], "generatedAt": "..." }` (ví dụ định dạng, không phải số đo) |
| Validation / BR | BR-OPS-039: chỉ truy vấn trong danh mục server; tham số lạ → 400 |
| Error | 400 `OPS_INVALID_QUERY`; 403; 503 `OPS_METRICS_BACKEND_UNAVAILABLE` |
| Caching | Server cache 10 giây theo (`group`, `range`) |

### API-OPS-010 — Danh sách feature flag

| Mục | Nội dung |
|---|---|
| Query | `ownerModule` (mã 3 ký tự), `type` (`RELEASE`/`KILL_SWITCH`), `cursor`, `limit` 1–100 |
| Response 200 | `{ "items": [ { "key": "recommendation.enabled", "type": "KILL_SWITCH", "enabled": true, "defaultValue": true, "isPublic": false, "ownerModule": "REC", "description": "...", "version": 3, "updatedAt": "...", "updatedBy": "..." } ], "nextCursor": null }` |
| Error | 400 `OPS_INVALID_QUERY`; 403 |

### API-OPS-011 — Bật/tắt feature flag

| Mục | Nội dung |
|---|---|
| Body | `{ "enabled": false, "reason": "REC làm p95 trang chọn ghế tăng trong đợt mở bán", "version": 3 }` |
| Guard | Cờ tồn tại trong registry; `UPDATE feature_flags SET ... WHERE key = :key AND version = :version` |
| Response 200 | Cờ sau cập nhật (`version` + 1) |
| Error | 404 `OPS_FLAG_NOT_FOUND`; 409 `OPS_VERSION_CONFLICT`; 400 `OPS_REASON_INVALID`; 403 / 403 `OPS_ADMIN_MFA_REQUIRED` |
| Transaction | Cập nhật `feature_flags` + `audit_logs` + `outbox_messages` (`ops.feature_flag.changed`) trong một transaction |
| BR | BR-OPS-030 |

### API-OPS-012 — Cờ công khai cho frontend

| Mục | Nội dung |
|---|---|
| Response 200 | `{ "flags": { "resale.marketplace_enabled": false, "recommendation.explain_enabled": true } }` — chỉ cờ `is_public = true` |
| Caching | `Cache-Control: public, max-age=60` |
| Error | Không có lỗi nghiệp vụ; lỗi hệ thống → frontend dùng giá trị mặc định đóng gói sẵn |

### API-OPS-013 — Danh sách cửa sổ bảo trì

| Mục | Nội dung |
|---|---|
| Query | `status` (`SCHEDULED`/`ACTIVE`/`COMPLETED`/`CANCELLED`), `from`, `to`, `cursor`, `limit` |
| Response 200 | `{ "items": [ { "id", "title", "scope", "startsAt", "endsAt", "status", "emergency", "createdBy", "endedAt" } ], "nextCursor" }` |
| Error | 400 `OPS_INVALID_QUERY`; 403 |

### API-OPS-014 — Tạo cửa sổ bảo trì

| Mục | Nội dung |
|---|---|
| Body | `{ "title": "Nâng cấp PostgreSQL", "message": "Hệ thống tạm ngừng đặt vé từ 02:00 đến 03:00", "scope": "READ_ONLY", "startsAt": "2026-12-27T19:00:00Z", "endsAt": "2026-12-27T20:00:00Z", "reason": "Áp dụng bản vá bảo mật PostgreSQL", "emergency": false }` |
| Guard | BR-OPS-031: báo trước ≥ 24 giờ nếu không khẩn cấp; không chồng lấn cửa sổ khác; không chồng lấn sales phase đang/sắp mở (tra MOD-02 qua service interface); `emergency=true` chỉ Super Admin và `startsAt` = thời điểm hiện tại |
| Response 201 | Cửa sổ `SCHEDULED` (hoặc `ACTIVE` nếu khẩn cấp) |
| Error | 400 `OPS_MAINTENANCE_INVALID_WINDOW`; 409 `OPS_MAINTENANCE_CONFLICTS_SALES` (kèm `conflicts: [{ performanceId, salesPhaseId, startsAt }]`); 400 `OPS_REASON_INVALID`; 403 |
| Transaction | Ghi `maintenance_windows` + `audit_logs` + outbox `ops.maintenance_window.scheduled` (hoặc `.started` nếu khẩn cấp) |

### API-OPS-015 — Hủy cửa sổ bảo trì

| Mục | Nội dung |
|---|---|
| Body | `{ "reason": "Lùi lịch nâng cấp sang tuần sau" }` |
| Guard | `status = SCHEDULED` (UPDATE có điều kiện) |
| Response 200 | Cửa sổ `CANCELLED` |
| Error | 404 `OPS_MAINTENANCE_NOT_FOUND`; 409 `OPS_MAINTENANCE_INVALID_STATE`; 400 `OPS_REASON_INVALID` |
| Side effect | Thông báo hủy (`SYSTEM_MAINTENANCE`) cho người đã nhận thông báo lịch |

### API-OPS-016 — Kết thúc sớm cửa sổ bảo trì

| Mục | Nội dung |
|---|---|
| Body | `{ "reason": "Nâng cấp hoàn tất sớm, smoke test đạt" }` |
| Guard | `status = ACTIVE` |
| Response 200 | Cửa sổ `COMPLETED`, `endedAt` = thời điểm thực tế |
| Error | 404 `OPS_MAINTENANCE_NOT_FOUND`; 409 `OPS_MAINTENANCE_INVALID_STATE` |
| Side effect | Outbox `ops.maintenance_window.ended`; WS `system.maintenance_changed` |

### API-OPS-017 — Trạng thái hệ thống công khai

| Mục | Nội dung |
|---|---|
| Response 200 | `{ "maintenance": { "status": "SCHEDULED", "scope": "READ_ONLY", "startsAt": "...", "endsAt": "...", "message": "..." } }` hoặc `{ "maintenance": null }` |
| Ghi chú | Không trả `reason`, `createdBy`; luôn nằm trong allowlist bảo trì; cache 15 giây |

### API-OPS-018 — Danh sách giới hạn hệ thống

| Mục | Nội dung |
|---|---|
| Query | `ownerModule`, `prefix` (ví dụ `ratelimit.`) |
| Response 200 | `{ "items": [ { "key": "platform.order.max_tickets_cap", "value": 6, "unit": "tickets", "min": 1, "max": 6, "ownerModule": "BKG", "description": "...", "version": 1, "updatedAt": "...", "updatedBy": "..." } ] }` |
| Error | 400 `OPS_INVALID_QUERY`; 403 |

### API-OPS-019 — Đổi giới hạn hệ thống

| Mục | Nội dung |
|---|---|
| Body | `{ "value": 4, "reason": "Theo chính sách chống đầu cơ cho mùa lễ hội", "version": 1 }` |
| Guard | `min ≤ value ≤ max` của registry; optimistic lock `version` |
| Response 200 | Giới hạn mới + `affectedConfigs` (số cấu hình cấp sự kiện đang vượt trần mới, do module sở hữu trả qua service interface) |
| Error | 404 `OPS_LIMIT_NOT_FOUND`; 422 `OPS_LIMIT_OUT_OF_RANGE`; 409 `OPS_VERSION_CONFLICT`; 400 `OPS_REASON_INVALID`; 403 |
| Transaction | `system_limits` + `audit_logs` + outbox `ops.system_limit.changed` |
| BR | BR-OPS-032 |

### API-OPS-020 — Danh sách mẫu thông báo

| Mục | Nội dung |
|---|---|
| Query | `ownerModule`, `notificationType`, `channel` (`EMAIL`/`SMS`/`PUSH`/`IN_APP`), `status` |
| Response 200 | `{ "items": [ { "templateCode": "TKT.TICKET_ISSUED", "notificationType": "TICKET_ISSUED", "ownerModule": "TKT", "channel": "EMAIL", "locale": "vi", "activeVersion": 2, "draftVersions": [3], "allowedVariables": ["customerName","eventName","performanceStartsAt","seatLabels","ticketUrl"] } ] }` |
| Error | 400 `OPS_INVALID_QUERY`; 403 |

### API-OPS-021 — Tạo phiên bản template

| Mục | Nội dung |
|---|---|
| Body | `{ "channel": "EMAIL", "locale": "vi", "subject": "Vé {{eventName}} đã sẵn sàng", "body": "Xin chào {{customerName}}, ...", "copyFromVersionId": "uuid (tùy chọn)" }` |
| Guard | Template code tồn tại trong registry; mọi `{{var}}` thuộc `allowedVariables`; độ dài theo validations §7 |
| Response 201 | Phiên bản `DRAFT` (`versionNo` tăng dần) |
| Error | 404 `OPS_TEMPLATE_NOT_FOUND`; 422 `OPS_TEMPLATE_VARIABLE_NOT_ALLOWED` (kèm danh sách biến sai); 400 `OPS_INVALID_TEMPLATE` |

### API-OPS-022 — Kích hoạt phiên bản template

| Mục | Nội dung |
|---|---|
| Guard | Phiên bản ở `DRAFT`; trong một transaction: phiên bản `ACTIVE` hiện tại → `RETIRED`, phiên bản này → `ACTIVE`; partial unique index đảm bảo một `ACTIVE` (BR-OPS-036) |
| Response 200 | Phiên bản `ACTIVE` |
| Error | 404 `OPS_TEMPLATE_NOT_FOUND`; 409 `OPS_TEMPLATE_VERSION_NOT_DRAFT`; 409 `OPS_VERSION_CONFLICT` (kích hoạt đồng thời) |
| Audit | Bắt buộc (diff nội dung) |

### API-OPS-023 — Xem trước template

| Mục | Nội dung |
|---|---|
| Body | `{ "versionId": "uuid", "sampleKey": "default" }` — dữ liệu mẫu do registry của module cung cấp |
| Response 200 | `{ "subject": "...", "body": "...", "missingVariables": [] }` |
| Error | 404 `OPS_TEMPLATE_NOT_FOUND`; 422 `OPS_TEMPLATE_RENDER_FAILED` |
| Ghi chú | Không gửi thông báo thật; không dùng dữ liệu khách |

### API-OPS-024 — Hộp thông báo của tôi

| Mục | Nội dung |
|---|---|
| Query | `type` (tùy chọn, nhiều giá trị), `unreadOnly` (boolean), `cursor`, `limit` 1–50 (mặc định 20) |
| Response 200 | `{ "items": [ { "id", "type": "TICKET_ISSUED", "title", "body", "link": "/me/tickets/…", "createdAt", "readAt": null } ], "unreadCount": 3, "nextCursor": "..." }` |
| Error | 400 `OPS_INVALID_QUERY`; 401 |
| BR | BR-OPS-037: luôn lọc `recipient_user_id = sub` |

### API-OPS-025 — Đánh dấu đã đọc

| Mục | Nội dung |
|---|---|
| Guard | `UPDATE notifications SET read_at = now() WHERE id = :id AND recipient_user_id = :sub AND read_at IS NULL` |
| Response 200 | `{ "id", "readAt", "unreadCount" }` — gọi lại trên thông báo đã đọc vẫn 200, `readAt` không đổi |
| Error | 404 `OPS_NOTIFICATION_NOT_FOUND` (không tồn tại hoặc của người khác) |

### API-OPS-026 — Đánh dấu tất cả đã đọc

| Mục | Nội dung |
|---|---|
| Body | `{ "before": "2026-12-20T13:00:00Z" }` (tùy chọn — không đánh dấu thông báo đến sau thời điểm người dùng bấm) |
| Response 200 | `{ "updated": 3, "unreadCount": 0 }` |
| Error | 400 `OPS_INVALID_QUERY` |

### API-OPS-027 — Nhật ký giao thông báo

| Mục | Nội dung |
|---|---|
| Query | `status` (`PENDING`/`SENDING`/`RETRY_SCHEDULED`/`SENT`/`FAILED`/`SKIPPED`), `channel`, `type`, `from`, `to` (≤ 7 ngày), `recipientUserId` (tùy chọn, dùng khi xử lý yêu cầu hỗ trợ), `cursor`, `limit` 1–100 |
| Response 200 | `{ "items": [ { "id", "notificationId", "type", "channel", "destinationMasked": "n***@example.com", "status", "attempts", "manualResendCount", "lastErrorCode", "updatedAt" } ], "nextCursor" }` |
| Error | 400 `OPS_INVALID_QUERY`; 403 |
| Audit | Có khi lọc theo `recipientUserId` (PERM-OPS-012) |

### API-OPS-028 — Gửi lại delivery thất bại

| Mục | Nội dung |
|---|---|
| Body | `{ "reason": "SMTP sink đã hoạt động lại sau sự cố 13:10" }` |
| Guard | `UPDATE notification_deliveries SET status='PENDING', manual_resend_count = manual_resend_count + 1, attempts = 0 WHERE id = :id AND status = 'FAILED' AND manual_resend_count < 3` |
| Response 202 | `{ "id", "status": "PENDING" }` |
| Error | 404 `OPS_DELIVERY_NOT_FOUND`; 409 `OPS_DELIVERY_NOT_RESENDABLE`; 422 `OPS_RESEND_LIMIT_REACHED`; 400 `OPS_REASON_INVALID` |
| Idempotency | Không cần `Idempotency-Key`: request lặp nhận 409 nhờ guard trạng thái |
| Transaction | Cập nhật delivery + `audit_logs` + enqueue job gửi trong một transaction |
| BR | BR-OPS-035 |

### API-OPS-029 — Lịch sử phục hồi

| Mục | Nội dung |
|---|---|
| Query | `type` (`NIGHTLY_VERIFY`/`DRILL`/`REAL_RESTORE`), `status`, `from`, `to`, `cursor`, `limit` |
| Response 200 | `{ "items": [ { "id", "type", "scenario", "status", "detectedAt", "restoreStartedAt", "restoredAt", "verifiedAt", "trafficSwitchedAt", "rtoSeconds", "rpoSeconds", "invariantViolations", "schemaVersion" } ], "nextCursor" }` — chỉ hiển thị giá trị đã ghi nhận, không ước lượng |
| Error | 400 `OPS_INVALID_QUERY`; 403 |

## 3. Mã lỗi OPS

| Code | HTTP | Ý nghĩa |
|---|---|---|
| `OPS_DEPENDENCY_UNAVAILABLE` | 503 | Dependency bắt buộc không sẵn sàng (readiness) |
| `OPS_INVALID_QUERY` | 400 | Tham số lọc/phân trang sai |
| `OPS_JOB_NOT_FOUND` | 404 | Không có job |
| `OPS_JOB_NOT_RETRYABLE` | 409 | Job không ở `FAILED`/`DEAD` |
| `OPS_JOB_RETRY_NOT_ALLOWED` | 422 | Queue không cho phép retry thủ công |
| `OPS_RETRY_REASON_INVALID` | 400 | Lý do thiếu hoặc sai độ dài |
| `OPS_METRICS_BACKEND_UNAVAILABLE` | 503 | Prometheus không phản hồi (API-OPS-009) |
| `OPS_RATE_LIMITED` | 429 | Vượt giới hạn tần suất (FEAT-OPS-019), kèm `Retry-After` |
| `OPS_ADMIN_MFA_REQUIRED` | 403 | API quản trị cần token đã xác thực hai lớp |
| `OPS_ADMIN_NETWORK_DENIED` | 403 | IP ngoài `ADMIN_IP_ALLOWLIST` |
| `OPS_STORAGE_UNAVAILABLE` | 503 | Object storage không sẵn sàng (module trả khi xin presigned URL) |
| `OPS_REASON_INVALID` | 400 | Lý do 10–500 ký tự cho thay đổi cấu hình, bảo trì, gửi lại |
| `OPS_VERSION_CONFLICT` | 409 | `version` không khớp (optimistic lock) hoặc kích hoạt đồng thời |
| `OPS_FLAG_NOT_FOUND` | 404 | Feature flag không có trong registry |
| `OPS_MAINTENANCE_MODE` | 503 | Hệ thống đang bảo trì, kèm `Retry-After` |
| `OPS_MAINTENANCE_INVALID_WINDOW` | 400 | `endsAt ≤ startsAt`, báo trước không đủ, chồng lấn cửa sổ khác |
| `OPS_MAINTENANCE_CONFLICTS_SALES` | 409 | Chồng lấn sales phase đang/sắp mở |
| `OPS_MAINTENANCE_NOT_FOUND` | 404 | Không có cửa sổ |
| `OPS_MAINTENANCE_INVALID_STATE` | 409 | Hủy cửa sổ không ở `SCHEDULED` / kết thúc cửa sổ không ở `ACTIVE` |
| `OPS_LIMIT_NOT_FOUND` | 404 | Khóa giới hạn không có trong registry |
| `OPS_LIMIT_OUT_OF_RANGE` | 422 | Giá trị ngoài khoảng an toàn |
| `OPS_TEMPLATE_NOT_FOUND` | 404 | Template code/phiên bản không tồn tại (cũng ghi log khi dispatcher không tìm thấy template `ACTIVE`) |
| `OPS_INVALID_TEMPLATE` | 400 | Subject/body sai độ dài hoặc cú pháp biến |
| `OPS_TEMPLATE_VARIABLE_NOT_ALLOWED` | 422 | Biến ngoài danh sách cho phép |
| `OPS_TEMPLATE_VERSION_NOT_DRAFT` | 409 | Kích hoạt phiên bản không ở `DRAFT` |
| `OPS_TEMPLATE_RENDER_FAILED` | 422 | Render thất bại (preview); với delivery thật ghi vào `last_error_code` |
| `OPS_NOTIFICATION_NOT_FOUND` | 404 | Không tồn tại hoặc không thuộc người gọi |
| `OPS_DELIVERY_NOT_FOUND` | 404 | Không có delivery |
| `OPS_DELIVERY_NOT_RESENDABLE` | 409 | Delivery không ở `FAILED` |
| `OPS_RESEND_LIMIT_REACHED` | 422 | Đã gửi lại thủ công 3 lần |

## 4. WebSocket và event

| Loại | Tên | Mô tả |
|---|---|---|
| WebSocket (namespace `/ws`, room `ops`) | `ops.health_changed` | Đẩy khi trạng thái thành phần đổi (UP ↔ DEGRADED ↔ DOWN) tới client có PERM-OPS-001 |
| WebSocket (room `user:{userId}`) | `notification.created` | Payload `{ id, type, title, link, createdAt, unreadCount }` — chỉ tới chính người nhận |
| WebSocket (room `broadcast`) | `system.maintenance_changed` | Payload như API-OPS-017; đẩy khi cửa sổ được lên lịch, bắt đầu, kết thúc, hủy |
| Domain event (publish, canonical) | `notification.delivery.failed` | Payload `{ deliveryId, notificationId, type, channel, recipientUserId, lastErrorCode, attempts, sourceEventId }`; phát đúng một lần khi delivery chuyển `FAILED` sau hết retry. Tiêu thụ: metric/cảnh báo, MOD-09 (hỗ trợ khách hàng có thể chủ động liên hệ), MOD-20 (timeline) |
| Domain event nội bộ | `ops.feature_flag.changed`, `ops.system_limit.changed` | Làm mới cache cấu hình trên mọi replica |
| Domain event nội bộ | `ops.maintenance_window.scheduled`, `ops.maintenance_window.started`, `ops.maintenance_window.ended` | Phát thông báo `SYSTEM_MAINTENANCE`; module nghiệp vụ (MOD-04, MOD-05, MOD-08) có thể đăng ký để xử lý hold/phòng chờ/thanh toán dở dang |
| Domain event nội bộ | `ops.job.dead_lettered` | Payload `{ jobId, queue, attempts, correlationId }`; tiêu thụ bởi WebSocket gateway (room `ops`) và metric. Không phải integration event cho module nghiệp vụ |

Domain event nghiệp vụ trong [danh mục chuẩn](../../10-api/domain-events.md):

- **Publish:** `notification.delivery.failed` (duy nhất).
- **Consume (Notification Dispatcher — FEAT-OPS-027):** `identity.user.registered`, `identity.organization.verified`, `identity.approval.approved`, `identity.approval.rejected`, `identity.user.deleted` (xóa dữ liệu thông báo — BR-OPS-037), `catalog.performance.sales_opened`, `catalog.sales_phase.opened`, `catalog.event.postponed`, `catalog.event.cancelled`, `catalog.performance.postponed`, `catalog.performance.cancelled`, `queue.entry.admitted`, `booking.hold.created` (hẹn giờ `HOLD_EXPIRING`), `payment.payment.succeeded`, `payment.refund.approved`, `payment.refund.succeeded`, `payment.refund.failed`, `ticket.ticket.issued`, `ticket.ticket.reissued`, `ticket.transfer.requested`, `ticket.transfer.accepted`, `ticket.ticket.transferred`, `recovery.offer.sent`.
- Outbox relay (FEAT-OPS-006) vẫn chỉ **vận chuyển** mọi event, không diễn giải nội dung; chỉ Notification Dispatcher đọc payload, và chỉ để chọn template/người nhận.

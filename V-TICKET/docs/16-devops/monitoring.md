# Monitoring & Observability — V-TICKET 2.0

> Logging, metrics, tracing, health check, alert rules, dashboard dự kiến (FEAT-OPS-008..012, FEAT-OPS-018). Phase: log tập trung + health check Phase 1; metric, cảnh báo, Operations Dashboard Phase 2; tracing và alerting đầy đủ Phase 5 ([technical-design MOD-14 §15](../06-modules/14-infrastructure-devops/technical-design.md#15-phân-pha)). Cột *Severity* ở §6 (P1/P2) là **mức nghiêm trọng cảnh báo**, không phải phase. **Chưa có gì được triển khai; mọi ngưỡng là đề xuất, chốt sau khi có số đo baseline.**
> Audit nghiệp vụ (ai duyệt hoàn tiền, ai đổi role) **không** thuộc tài liệu này: [audit-logging.md](../15-security/audit-logging.md).

## 1. Tổng quan

```mermaid
flowchart LR
    APP["api, worker (OpenTelemetry SDK, pino)"] -->|"OTLP traces"| OC["OTel Collector"]
    APP -->|"stdout JSON"| DL["Docker log"]
    DL --> PT["Collector filelog / Promtail"]
    PT --> LK["Loki"]
    OC --> TP["Tempo"]
    PR["Prometheus"] -->|"scrape /metrics"| APP
    PR --> PGX["postgres_exporter"]
    PR --> AM["Alertmanager"]
    AM --> CH["Kênh on-call"]
    LK --> GF["Grafana"]
    TP --> GF
    PR --> GF
```

## 2. Logging

| Hạng mục | Quy định |
|---|---|
| Thư viện | pino (đề xuất) qua logger dùng chung của shared kernel |
| Định dạng | JSON một dòng, UTC ISO 8601 |
| Field bắt buộc | `time`, `level`, `msg`, `service` (`api`/`worker`), `env`, `version` (git SHA), `correlationId`, `traceId`, `spanId`, `module` |
| Field ngữ cảnh khi có | `userId`, `organizationId`, `performanceId`, `holdId`, `orderId`, `paymentId`, `jobId`, `queue`, `eventId`, `errorCode` |
| Correlation id | Nhận `X-Request-Id` từ client nếu là UUID hợp lệ, ngược lại sinh mới; trả về trong response; lưu AsyncLocalStorage; ghi vào `outbox_messages` và `jobs` để log bất đồng bộ cùng id |
| Che dữ liệu (BR-OPS-015) | `password`, `passwordHash`, `token`, `accessToken`, `refreshToken`, `authorization`, `cookie`, `set-cookie`, `secret`, `email`, `phone`, `fullName`, `cardNumber`, `otp` → `***`; không log body request/response của API ACC và PAY |
| Mức log | `error`: lỗi cần xử lý; `warn`: giảm cấp (Redis mất, lease hết hạn); `info`: sự kiện vòng đời (khởi động, job kết thúc); `debug`: chỉ local/staging |
| Không log | Mỗi lần đọc sơ đồ ghế/trạng thái ghế ở mức info (khối lượng lớn khi mở bán) |
| Retention | 14 ngày (demo), 7 ngày (staging) — BR-OPS-022 |

Ví dụ dòng log:

```json
{"time":"2026-12-20T13:00:01.120Z","level":"info","service":"api","env":"demo","version":"<git-sha>","module":"booking","correlationId":"6f1c…","traceId":"4bf9…","userId":"0193…","performanceId":"0193…","holdId":"0193…","msg":"seat hold created","seatCount":4}
```

## 3. Metrics

Tiền tố `vticket_`; histogram tính bằng giây. **Không label `userId`, `orderId`, `seatId`, `holdId`** (BR-OPS-022); `performance_id` chỉ dùng ở metric có số series bị giới hạn (performance đang `ON_SALE`).

| Metric | Loại | Label | Ý nghĩa / chỉ số dẫn xuất |
|---|---|---|---|
| `http_server_request_duration_seconds` | histogram | `route`, `method`, `status_class` | p95/p99 latency (OTel semantic convention) |
| `vticket_hold_attempts_total` | counter | `result` (`success`, `seat_unavailable`, `limit_exceeded`, `error`) | **Hold success rate** = success / tổng |
| `vticket_hold_expired_total` | counter | — | **Hold expiry rate** = expired / `vticket_hold_created_total` |
| `vticket_hold_created_total`, `vticket_hold_converted_total` | counter | — | Tỷ lệ chuyển đổi hold → đơn |
| `vticket_seat_conflict_total` | counter | — | Số lần `UPDATE … WHERE status='AVAILABLE'` ảnh hưởng 0 dòng |
| `vticket_queue_joined_total`, `vticket_queue_admitted_total` | counter | `room` (giới hạn) | **Queue admission rate** = rate(admitted) |
| `vticket_queue_waiting` | gauge | `room` | Số người đang chờ |
| `vticket_outbox_pending` | gauge | — | Message chưa publish |
| `vticket_outbox_lag_seconds` | gauge | — | **Outbox lag** = now − `created_at` của message cũ nhất chưa publish |
| `vticket_job_queue_depth` | gauge | `queue`, `state` | |
| `vticket_job_oldest_queued_age_seconds` | gauge | `queue` | Phát hiện job tắc |
| `vticket_job_duration_seconds` | histogram | `queue`, `result` | |
| `vticket_job_dead_total` | counter | `queue` | |
| `vticket_worker_heartbeat_timestamp_seconds` | gauge | `instance` | |
| `vticket_payment_attempts_total` | counter | `result` | Tỷ lệ thanh toán mô phỏng thất bại |
| `vticket_refund_processed_total` | counter | `result` | Tiến độ hoàn tiền hàng loạt |
| `vticket_allocation_duration_seconds` | histogram | `algorithm`, `outcome` (`ok`, `timeout_fallback`) | Theo dõi R05 (tối ưu quá thời gian) |
| `vticket_ws_connections` | gauge | `instance` | |
| `vticket_invariant_violations_total` | counter | `invariant` (`INV-001`, `INV-002`, `INV-004`) | Từ job `ops.invariant-check`; phải luôn = 0 |
| `vticket_backup_last_verified_timestamp_seconds` | gauge | — | Tuổi backup VERIFIED |
| `vticket_notification_deliveries_total` | counter | `channel`, `status` | Giao thông báo theo kênh (in-app, email, SMS/push mô phỏng); tỷ lệ `FAILED` theo kênh — FEAT-OPS-026 |
| `vticket_notification_*` (tạo, gửi lại) | counter | `type` | Danh mục cuối do MOD-14 chốt |
| `vticket_rate_limited_total` | counter | nhóm route | Số request bị 429 (FEAT-OPS-019) |
| `vticket_maintenance_active` | gauge | — | 1 khi có cửa sổ bảo trì `ACTIVE` (FEAT-OPS-023) |
| `vticket_recovery_rto_seconds` | gauge | `type` (`NIGHTLY_VERIFY`, `DRILL`, `REAL_RESTORE`) | RTO đo được từ `recovery_runs` (FEAT-OPS-025, Phase 5) |
| `pg_*` | — | — | postgres_exporter: connections, locks, deadlocks, WAL archive status |

Số liệu trong dashboard **không** được dùng làm kết quả benchmark trừ khi đo theo quy trình MOD-13 và ghi cấu hình máy.

## 4. Tracing

| Hạng mục | Quy định |
|---|---|
| SDK | OpenTelemetry Node.js, auto-instrumentation HTTP, NestJS, `pg`/Prisma |
| Span thủ công | `seat.hold`, `seat.release`, `order.create`, `payment.process`, `allocation.run` (attribute: thuật toán, số ghế, kết quả — không PII), `job.<queue>`, `outbox.dispatch` |
| Propagation | W3C `traceparent`; lưu trong `outbox_messages` và `jobs` → span bất đồng bộ là con/link của span gốc |
| Sampling | Parent-based; tỷ lệ theo [environments.md §3](environments.md#3-cấu-hình-theo-môi-trường); luôn giữ trace có lỗi (tail sampling ở Collector — đề xuất) |
| Retention | 7 ngày (demo) |

## 5. Health check

| Endpoint | Kiểm tra | Dùng bởi |
|---|---|---|
| `GET /api/v1/health/live` (API-OPS-001) | Process phản hồi | Docker `HEALTHCHECK` (restart khi fail 3 lần liên tiếp) |
| `GET /api/v1/health/ready` (API-OPS-002) | DB `SELECT 1` ≤ 500 ms, schema đủ mới, Redis nếu bật | Proxy/rolling deploy |
| `GET /api/v1/ops/health` (API-OPS-003) | Thành phần + chỉ số tổng hợp | Ops Center SCR-OPS-001 |
| Worker `node dist/healthcheck.js` | Heartbeat trong DB/file cập nhật < 30 giây | Docker `HEALTHCHECK` của worker |

Ngưỡng trạng thái thành phần trên Ops Center (đề xuất):

| Thành phần | DEGRADED | DOWN |
|---|---|---|
| Database | Latency `SELECT 1` > 200 ms | Không kết nối / > 500 ms |
| Worker | Heartbeat 15–30 giây | > 30 giây |
| Outbox relay | Lag > 10 giây | Lag > 300 giây |
| Job queue | `oldestQueuedAge` > 60 giây | > 600 giây |

## 6. Alert rules

| Alert | Biểu thức (rút gọn) | For | Severity | Runbook |
|---|---|---|---|---|
| `InvariantViolation` | `increase(vticket_invariant_violations_total[5m]) > 0` | 0m | P1 | RB-01: dừng bán suất diễn liên quan (Operator), thu thập dữ liệu, không sửa tay |
| `ApiDown` | `up{job="api"} == 0` | 1m | P1 | RB-02 |
| `DbDown` | `pg_up == 0` | 1m | P1 | RB-03 |
| `HoldExpiryStalled` | `vticket_job_oldest_queued_age_seconds{queue="booking.expire-holds"} > 120` hoặc worker heartbeat > 60 giây | 2m | P1 | RB-04: ghế bị giữ quá 5 phút → khách khác không mua được |
| `WalArchiveFailing` | `pg_stat_archiver_failed_count` tăng | 10m | P1 | RB-05 |
| `OutboxLagHigh` | `vticket_outbox_lag_seconds > 30` | 5m | P2 (P1 nếu > 300) | RB-06 |
| `HoldSuccessRateLow` | success / tổng < 0.8 **và** còn ghế `AVAILABLE` | 5m | P2 | RB-07: phân biệt "hết ghế" với lỗi hệ thống |
| `ApiLatencyHigh` | p95 `route=~"/api/v1/.*/holds.*"` > 1s | 5m | P2 | RB-08 |
| `JobDeadLettered` | `increase(vticket_job_dead_total[10m]) > 0` | 0m | P2 | RB-09: Operator xem SCR-OPS-002 |
| `DbConnectionsHigh` | connections / max > 0.85 | 5m | P2 | RB-10 |
| `BackupStale` | `time() - vticket_backup_last_verified_timestamp_seconds > 26*3600` | 10m | P2 | RB-11 |
| `AllocationTimeoutFallback` | tỷ lệ `outcome="timeout_fallback"` > 0.1 | 15m | P3 | RB-12 (R05) |
| `DiskUsageHigh` | Đĩa volume Postgres > 80 % | 10m | P2 | RB-05 |
| `Watchdog` | `vector(1)` | — | none | Deadman: kênh dự phòng báo khi **không** nhận được |

Inhibition: `DbDown` ức chế `ApiLatencyHigh`, `HoldSuccessRateLow`, `OutboxLagHigh`, `HoldExpiryStalled`; `ApiDown` ức chế `ApiLatencyHigh`. Grouping theo `alertname`, `env`. Rule được kiểm tra bằng `promtool test rules` trong CI (BR-OPS-017).

## 7. Dashboards

| Dashboard | Panel chính |
|---|---|
| Sale Opening | Hold success rate, seat conflict/s, queue waiting + admission rate, p95/p99 theo route giữ ghế/tạo đơn/thanh toán, WS connections, DB connections & lock waits |
| Jobs & Outbox | Queue depth theo queue/state, oldest queued age, DEAD/giờ, outbox pending & lag, heartbeat theo instance |
| PostgreSQL | TPS, connections, lock waits, deadlocks, slow queries (`pg_stat_statements`), WAL archive |
| Business Health | Hold created/expired/converted, payment success rate, refund batch progress, invariant violations (luôn 0) |
| Backup | Tuổi backup VERIFIED, kết quả kiểm chứng hằng đêm, RTO/RPO theo `recovery_runs` |
| Notifications | Notification tạo/giao theo kênh và trạng thái, `FAILED` chờ gửi lại, độ trễ giao (ngưỡng cảnh báo chưa chốt — đặt sau số đo perf-lab) |
| Operations Dashboard (trong ứng dụng, SCR-OPS-004 dưới `/ops/system/...`) | API, database, hàng đợi; chỉ truy vấn từ danh mục cố định phía server (BR-OPS-039) — không thay Grafana |

## 8. Runbook

Runbook RB-01..RB-12 viết dưới dạng file Markdown khi dựng hệ thống (đề xuất đặt trong `V-TICKET/docs/16-devops/runbooks/` — chưa tạo). Mỗi runbook gồm: triệu chứng, ảnh hưởng nghiệp vụ, kiểm tra nhanh, cách xử lý, khi nào escalate, ai thực hiện thao tác nghiệp vụ (Operator) và ai thao tác hạ tầng (`on-call`).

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
| SDK | OpenTelemetry Node.js, auto-instrumentation HTTP, Express, `pg` |
| Span thủ công | `seat.hold`, `seat.release`, `order.create`, `payment.process`, `allocation.run` (attribute: thuật toán, số ghế, kết quả — không PII), `job.<queue>`, `outbox.dispatch` |
| Propagation | W3C `traceparent`; lưu trong `outbox_messages` và `jobs` → span bất đồng bộ là con/link của span gốc |
| Sampling | Parent-based; tỷ lệ theo [environments.md §3](environments.md#3-cấu-hình-theo-môi-trường); luôn giữ trace có lỗi (tail sampling ở Collector — đề xuất) |
| Retention | 7 ngày (demo) |

## 5. Health check

> **Hiện trạng code (Sprint 1, TASK-089a, chưa commit):** đã có `/api/v1/health/live` và `/api/v1/health/ready` (kiểm DB và phiên bản schema, timeout 500 ms) ở module [platform](../../Backend/src/modules/platform/presentation/http/health.routes.ts); `GET /health` cũ đã bỏ. Docker `HEALTHCHECK` gọi `/ready`; nginx công khai trả 404. Chưa có API-OPS-003 và kiểm tra outbox/job trong bảng dưới.

| Endpoint | Kiểm tra | Dùng bởi |
|---|---|---|
| `GET /api/v1/health/live` (API-OPS-001) | Process phản hồi, không chạm DB | Kiểm sống của process (chẩn đoán, probe ngoài); **hiện Docker không gọi** |
| `GET /api/v1/health/ready` (API-OPS-002) | DB `SELECT 1` ≤ 500 ms, schema đủ mới, Redis nếu bật | Docker `HEALTHCHECK` ([Dockerfile](../../Backend/Dockerfile): `--interval=10s --timeout=3s --retries=5`), proxy, rolling deploy |

**Probe không phải hành động.** `HEALTHCHECK` fail chỉ đánh dấu container `unhealthy` (hiển thị ở `docker ps`, gate `depends_on: service_healthy`); Docker **không** tự restart vì `unhealthy`. `restart: unless-stopped` chỉ khởi động lại khi process thoát. Muốn restart theo probe phải có cơ chế riêng (người trực, script hoặc orchestrator) và phải chứng minh bằng drill ở §8. Khi DB mất: `live` 200, `ready` 503, `api` vẫn chạy, không được tự vào vòng restart.
| `GET /api/v1/ops/health` (API-OPS-003) | Thành phần + chỉ số tổng hợp | Ops Center SCR-OPS-001 |
| Heartbeat job (trong `api`, ADR-018 Proposed; `node dist/healthcheck.js` chỉ khi tách `worker`) | Heartbeat trong DB cập nhật < 30 giây | Ops Center; Docker `HEALTHCHECK` của `worker` nếu tách |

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
| `OutboxLagWarning` | `vticket_outbox_lag_seconds > 10` | 0m | Warning, mức trực cần xác nhận | RB-06 |
| `OutboxLagHigh` | `vticket_outbox_lag_seconds > 30` | 5m | P2 (P1 nếu > 300) | RB-06 |
| `HoldSuccessRateLow` | success / tổng < 0.8 **và** còn ghế `AVAILABLE` | 5m | P2 | RB-07: phân biệt "hết ghế" với lỗi hệ thống |
| `ApiLatencyHigh` | p95 `route=~"/api/v1/.*/holds.*"` > 1s | 5m | P2 | RB-08 |
| `JobDeadLettered` | `increase(vticket_job_dead_total[10m]) > 0` | 0m | P2 | RB-09: Operator xem SCR-OPS-002 |
| `DbConnectionsHigh` | connections / max > 0.85 | 5m | P2 | RB-10 |
| `BackupStale` | `time() - vticket_backup_last_verified_timestamp_seconds > 26*3600` | 10m | P2 | RB-11 |
| `AllocationTimeoutFallback` | tỷ lệ `outcome="timeout_fallback"` > 0.1 | 15m | P3 | RB-12 (R05) |
| `DiskUsageHigh` | Đĩa volume Postgres > 80 % | 10m | P2 | RB-05 |
| `Watchdog` | `vector(1)` | — | none | Deadman: kênh dự phòng báo khi **không** nhận được |

**NFR-031, thiết kế cần kiểm thử.** Cảnh báo sớm phát trong ≤60 giây từ khi lag vượt 10 giây, tính cả lấy mẫu, đánh giá và chuyển đến kênh nhận. Đúng 10 giây chưa kích hoạt. OutboxLagHigh là mức leo thang sau 5 phút vượt 30 giây. Không dùng mốc này để tính đạt NFR-031. Tương tự, phát cảnh báo sớm trong ≤60 giây khi tỷ lệ 5xx vượt 1% hoặc hold hết hạn không được thu hồi theo NFR-017. HoldExpiryStalled chỉ đánh giá tình trạng worker. Ghi rõ cửa sổ tính tỷ lệ 5xx trong kịch bản, chưa phê duyệt giá trị chung.

Inhibition: `DbDown` ức chế `ApiLatencyHigh`, `HoldSuccessRateLow`, `OutboxLagHigh`, `HoldExpiryStalled`; `ApiDown` ức chế `ApiLatencyHigh`. Grouping theo `alertname`, `env`. Dự kiến kiểm bằng `promtool test rules` trong CI (BR-OPS-017).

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

### 8.1. RB-03 — `DbDown` (DB mất kết nối hoặc không phản hồi)

| Bước | Nội dung |
|---|---|
| Probe | `ready` 503 (lỗi DB), `live` vẫn 200; `pg_up == 0`. Đây là dấu hiệu DB, **không** phải process `api` hỏng; không restart `api` để "chữa" |
| Người xử lý | `on-call` (hạ tầng); Operator tạm dừng bán suất đang `ON_SALE` nếu quá 1 phút |
| Cô lập DB | Giữ `api` chạy để trả 503 `Retry-After`; bật bảo trì khẩn cấp `FULL` nếu DB chưa lên sau 5 phút; không thao tác ghi tay vào DB; nếu nghi hỏng dữ liệu: chặn mọi kết nối ghi, dựng instance mới theo [backup-recovery.md](backup-recovery.md) |
| Phục hồi | DB lên → chờ `ready` 200 → để pool `pg` tự nối lại (không cần restart `api` nếu đã nối lại được; nếu không, restart có kiểm soát bởi `on-call`) |
| Kiểm invariant | Chạy bộ truy vấn [backup-recovery.md §6](backup-recovery.md#6-bộ-truy-vấn-kiểm-tra-sau-khôi-phục) (INV-001..INV-005, INV-013) và INV-002 hậu hội tụ nếu có replay |
| Tiêu chí mở lại | `ready` 200 liên tục ≥ 5 phút, invariant đạt, `booking.expire-holds` đã chạy (RB-04), không còn đơn `PAID` thiếu vé chưa xử lý (WF15); Super Admin thứ hai xác nhận rồi tắt bảo trì |

### 8.2. RB-04 — `HoldExpiryStalled` (hold quá hạn không được thu hồi)

| Bước | Nội dung |
|---|---|
| Probe | Gauge stuck hold > 0 trong 1 phút (NFR-017) hoặc `vticket_job_oldest_queued_age_seconds{queue="booking.expire-holds"}` > 120 s; kiểm heartbeat job; `ready` vẫn có thể 200 (probe HTTP không phát hiện job kẹt) |
| Người xử lý | `on-call` xử lý job/process; Operator quyết định tạm dừng bán suất bị ảnh hưởng |
| Cô lập | Nếu nguyên nhân là DB (RB-03) → xử lý RB-03 trước (`DbDown` ức chế cảnh báo này); nếu job kẹt do lock, tìm và kết thúc giao dịch dài; không giải phóng ghế bằng `UPDATE` tay |
| Phục hồi | Khởi động lại process chạy job (`api`, hoặc `worker` nếu đã tách) khi cần, chạy ngay `booking.expire-holds`; kiểm job `DEAD` ở SCR-OPS-002 |
| Kiểm invariant | INV-001 (không ghế thuộc > 1 hold hiệu lực hoặc vừa hold vừa `PAID`), số hold `ACTIVE` quá `expires_at` = 0 |
| Tiêu chí mở lại | Stuck hold = 0 qua ≥ 2 chu kỳ job, invariant đạt, tiếp tục bán suất đã tạm dừng |

### 8.3. Drill probe

Diễn tập trên `staging`/`perf-lab` (chưa thực hiện): dừng PostgreSQL ≥ 3 phút rồi bật lại. Đạt khi (1) `live` 200 và `ready` 503 trong suốt thời gian DB tắt; (2) container `api` **không** restart (`docker inspect` `RestartCount` không đổi), không vòng restart; (3) `ready` về 200 sau khi DB lên mà không cần thao tác thủ công trên `api`, hoặc ghi rõ thao tác `on-call` nếu cần; (4) bộ kiểm invariant đạt trước khi mở bán. Ghi kết quả thật vào Worklog khi chạy; chưa có số đo.

## 9. Thẩm định observability (Phase 3 — 21/12/2026)

> Hiện trạng code (Sprint 1, TASK-089b, chưa commit): logger JSON một dòng tự viết ([logger.ts](../../Backend/src/shared/infrastructure/observability/logger.ts), chưa pino) với `time`, `level`, `msg`, `correlationId`, che field nhạy cảm theo tên; middleware `X-Request-Id` + AsyncLocalStorage, `traceId` trong problem+json. Chưa có `traceId`/`spanId` OpenTelemetry, `service`/`env`/`version` trong log, `/metrics`. ConsoleMailer vẫn in link có token ra log (nợ kỹ thuật). Phần còn lại dưới đây là **thiết kế**; mọi ngưỡng là **đề xuất, cần baseline**.

### 9.1. Ba loại id trong log

| Field | Sinh ở đâu | Phạm vi | Dùng để |
|---|---|---|---|
| `requestId` | Middleware đầu tiên; nhận `X-Request-Id` nếu là UUID hợp lệ | Một HTTP request/WS message | Gỡ lỗi một lần gọi |
| `correlationId` | = `requestId` của request khởi đầu; lan qua `outbox_messages.correlation_id`, `jobs`, event `metadata` | Một chuỗi nhân quả qua nhiều module/process | Nối request → event → job |
| `causationId` | `eventId` của event gây ra xử lý hiện tại | Một bước | Dựng cây nhân quả |
| Khóa nghiệp vụ (`orderId`, `holdId`, `paymentId`, `ticketId`) | Use case | Vòng đời giao dịch, xuyên nhiều request (giữ ghế, thanh toán, check-in khác `correlationId`) | Truy vết giao dịch end-to-end |

### 9.2. Che dữ liệu bắt buộc (bổ sung BR-OPS-015)

| Dữ liệu | Quy tắc trong log/trace |
|---|---|
| Mật khẩu, hash, access/refresh/reset token, OTP, TOTP secret, header `Authorization`, `Cookie`, `Set-Cookie` | Không bao giờ ghi; redact theo đường dẫn khóa trong logger |
| Token QR (`VT1.…`), khóa ký, chữ ký callback | Không ghi; chỉ ghi `ticketId` và kết quả kiểm |
| Link xác minh email/đặt lại mật khẩu | Không ghi (`FileMailSink` chỉ log người nhận đã che và tiêu đề, VT-AUDIT-043) |
| Email | Mặc định dùng `userId`; nếu bắt buộc: che một phần `n***@d***.com` |
| Số điện thoại, họ tên | Không ghi; dùng `userId` |
| Body request/response ACC, PAY | Không ghi |

Test: unit test logger với object chứa mọi khóa trên → đầu ra không chứa giá trị gốc (TC-GEN-018 bao phần log CI).

### 9.3. Metric nghiệp vụ và kỹ thuật bắt buộc

| Metric | Mục đích | Cách tính | Nguồn | Cảnh báo (đề xuất, cần baseline) | Hành động |
|---|---|---|---|---|---|
| Hold success rate | Phân biệt hết ghế với lỗi | `rate(vticket_hold_attempts_total{result="success"})` / tổng | API BKG | < 0,8 khi còn ghế `AVAILABLE`, 5 phút | RB-07 |
| Hold conflict rate | Đo tranh chấp | `seat_unavailable` / tổng | API BKG | Chỉ quan sát | Điều chỉnh tốc độ admit |
| Hold expiry rate | Phát hiện bỏ giỏ hoặc lỗi checkout | `vticket_hold_expired_total` / `vticket_hold_created_total` | Worker | Tăng > 2× baseline | Kiểm luồng checkout |
| Stuck hold | Ghế bị giam quá TTL | Gauge: số hold `ACTIVE` có `expires_at < now() - 30s` | Truy vấn định kỳ worker | > 0 trong 1 phút (NFR-017) | RB-04 |
| Booking success | Hold → đơn `PAID` | `vticket_hold_converted_total` / `vticket_hold_created_total` | BKG | Giảm > 50% so với baseline | Kiểm PAY/PRC |
| Payment success | Provider mô phỏng | `vticket_payment_attempts_total{result="succeeded"}` / tổng | PAY | < baseline − 10 điểm | Kiểm adapter |
| Paid-without-ticket | WF-GEN-015 | Gauge `vticket_orphan_payments`: đơn `PAID` thiếu vé quá `orphan_detect_minutes` | Orphan detector PAY | > 0 | §6.1 failure-handling, xem dead-letter |
| Reconciliation backlog | Lệch chờ xử lý | Gauge `vticket_reconciliation_open{type}` | Job đối soát | > 0 quá 1 chu kỳ | Operator |
| Ticket issuance failure | Consumer TKT lỗi | `vticket_ticket_issue_failures_total`; `issuance_consumer_lag_seconds` | TKT | Lag > 60 s | RB-06/RB-09 |
| Check-in conflict | Quét lặp/chia sẻ QR | `checkin_scans_total{result="REJECTED_ALREADY_CHECKED_IN"}`; `duplicate_offline_total` | TKT | Tăng đột biến theo cổng | Staff/Operator kiểm cổng |
| Recommendation latency | NFR-004, R05 | p95 `vticket_allocation_duration_seconds` | SSA | p95 > 200 ms hoặc fallback > 10% | RB-12 |
| API latency | RED | p95/p99 `http_server_request_duration_seconds` theo route | API | p95 hold > 300 ms (NFR-001) | RB-08 |
| Query duration | Truy vấn chậm | `pg_stat_statements` mean/max theo truy vấn; span `pg` | postgres_exporter, trace | Top truy vấn > 100 ms | Index/viết lại |
| Lock wait | Dòng nóng | `pg_locks` `granted=false` count; lỗi `lock_timeout` | postgres_exporter, API | Lock wait > 1 s kéo dài 1 phút | Giảm admit, kiểm tx dài |
| Pool wait | Cạn kết nối | `pool.waitingCount` (gauge `vticket_db_pool_waiting`) | API, worker | > 0 kéo dài 1 phút | Tăng `max` có kiểm `max_connections` |
| Job failure | Job lỗi | `vticket_job_dead_total`, `vticket_job_duration_seconds{result="failed"}` | Worker | > 0 / 10 phút | RB-09 |
| Invariant violation | INV-001/002/004/006 | `vticket_invariant_violations_total` | Job `ops.invariant-check` | > 0 ngay lập tức (P1) | RB-01 |

### 9.4. Truy vết một giao dịch end-to-end

1. Từ khiếu nại có `orderId` (hoặc `ticketId` → `orderId`).
2. Log: lọc `orderId` → lấy các `correlationId` (giữ ghế, checkout, callback, phát vé).
3. `domain_events` theo `aggregate_id` = `orderId`/`holdId`/`paymentId` theo `occurred_at` → dòng thời gian chuẩn (nguồn sự thật, không phụ thuộc log retention).
4. `outbox_messages` + `processed_events` → event nào chưa được consumer nào xử lý.
5. Trace (khi có Tempo, Phase 5) theo `traceId` của từng `correlationId`.

### 9.5. Truy vấn phát hiện (chỉ đọc, chạy trong job, đề xuất)

```sql
-- Đã trả tiền nhưng có dòng vé chưa có vé hợp lệ (theo từng order_item, bắt cả đơn thiếu một phần)
SELECT oi.order_id, oi.id AS order_item_id FROM order_items oi
JOIN orders o ON o.id = oi.order_id
WHERE o.status = 'PAID' AND o.paid_at < now() - interval '10 minutes'
  AND NOT EXISTS (SELECT 1 FROM tickets t WHERE t.order_item_id = oi.id
                  AND t.status IN ('ISSUED','LOCKED','CHECKED_IN'));

-- Hold kẹt quá hạn (không tính PAYMENT_PENDING còn trong grace)
SELECT h.id FROM seat_holds h
WHERE h.status = 'ACTIVE' AND h.expires_at < now() - interval '30 seconds';
```

Tên cột theo [data-dictionary](../09-database/data-dictionary.md) và data-model MOD-04/MOD-09; chốt khi viết migration. Truy vấn đọc bảng của hai module nên chạy bằng role chỉ đọc trong job đối soát, không phải trong use case; cần loại dòng đã hoàn tiền theo trạng thái `order_items` khi chốt.

### 9.6. Mức tối thiểu theo phase (tránh over-engineering)

| Phase | Tối thiểu | Hoãn |
|---|---|---|
| 1–2 | pino JSON ra stdout + `requestId`/`correlationId`; `/metrics` (prom-client) + Prometheus + Grafana **hoặc** `grafana/otel-lgtm` all-in-one; 6 alert: `InvariantViolation`, `ApiDown`, `DbDown`, `HoldExpiryStalled`, `OutboxLagWarning` (> 10 s, NFR-031), `OutboxLagHigh` | Loki, Tempo, Alertmanager đầy đủ, tail sampling |
| 5 | Stack §1 đầy đủ nếu còn thời gian | — |

Lý do: một intern vận hành 6 service observability tốn nhiều hơn giá trị ở Phase 1–2; `domain_events` đã cho truy vết nghiệp vụ không cần Tempo.

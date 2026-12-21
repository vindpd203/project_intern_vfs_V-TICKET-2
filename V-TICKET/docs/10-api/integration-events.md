# Integration Events — V-TICKET 2.0

> Giao tiếp giữa V-TICKET (Modular Monolith) và **hệ thống/tiến trình bên ngoài**: payment provider mô phỏng (sandbox), kênh gửi của Notification Center (email/SMS mô phỏng/in-app), pipeline ML Python, OR-Tools, CI, observability. Trạng thái: toàn bộ `⬜ Not Started (Planned)`.
> Nguồn: [system-context §3](../08-system-design/system-context.md#3-hệ-thống-bên-ngoài), [ADR-013](../18-decisions/ADR-013-simulated-payment-provider.md), [MOD-08](../06-modules/08-wallet-payment/api-specification.md), [MOD-11 technical-design](../06-modules/11-ai-machine-learning/technical-design.md), [MOD-14 api-specification](../06-modules/14-infrastructure-devops/api-specification.md) (Notification Center, đặc tả v2), [MOD-14 dependencies](../06-modules/14-infrastructure-devops/dependencies.md), [monitoring](../16-devops/monitoring.md). Event nội bộ giữa module: [domain-events](domain-events.md).

## 1. Tổng quan

| # | Tích hợp | Chiều | Cơ chế | Module chủ | Trạng thái quyết định |
|---|---|---|---|---|---|
| INT-01 | Payment provider mô phỏng (sandbox) | Ra (tạo thanh toán) + Vào (callback/webhook) | Interface `PaymentProvider` + webhook HMAC, lưu `provider_webhook_events` trước khi xử lý (BR-PAY-055) | MOD-08 PAY | ADR-013 Proposed |
| INT-02 | Email / SMS / push / in-app | Ra | Domain event (outbox) → Notification Dispatcher → adapter kênh | MOD-14 OPS — **Notification Center** (đặc tả v2, FEAT-OPS-026..029) | Chủ sở hữu đã chốt; provider email/SMS thật là quyết định mở |
| INT-03 | Pipeline ML Python offline | Vào (claim job, nộp kết quả) + đọc view | REST `/internal/ml/*` + view `ml_src` | MOD-11 AIM | Đề xuất |
| INT-04 | OR-Tools CP-SAT (đối chiếu allocation) | Ra (dry-run) | Runner Python offline, đọc snapshot | MOD-15 GSO, MOD-13 LAB | Đã chốt công nghệ (đối chiếu), vị trí package mở |
| INT-05 | CI GitHub Actions | Ra | `lab.run.completed` → bình luận PR, gate cảnh báo | MOD-13 LAB (Phase 5), MOD-14 | Đề xuất |
| INT-06 | Observability (Prometheus, OpenTelemetry, log) | Ra (bị scrape / export) | `/metrics`, OTLP, log JSON | MOD-14 OPS | Đề xuất |
| INT-07 | CDN / static hosting | Ra | HTTP cache, `ETag` + `immutable` cho hình học sơ đồ ghế | MOD-03, MOD-14 | Planned |

Nguyên tắc chung:

- Mọi lệnh gửi ra ngoài đi qua **outbox** trong cùng transaction nghiệp vụ → không mất thông báo khi crash, retry với backoff, job hết lần thử → dead-letter (`ops.job.dead_lettered`); delivery thông báo có chính sách retry riêng (BR-OPS-035, §3).
- Mọi callback vào phải **xác thực** (HMAC/token service), **idempotent** theo khóa của bên gửi, và không chạy logic nặng trong request (ghi nhận rồi xử lý bằng job).
- Không hệ thống ngoài nào nằm trên đường đồng bộ của khách khi giữ ghế (ADR-002, system-context §4).

## 2. Cổng thanh toán mô phỏng (ADR-013)

### 2.1. Luồng

```mermaid
sequenceDiagram
    participant FE as Frontend
    participant PAY as MOD-08 PAY
    participant SIM as Simulated provider
    participant BKG as MOD-04 BKG
    FE->>PAY: POST /payments (Idempotency-Key)
    PAY->>SIM: createPayment(orderId, amount, providerRef)
    SIM-->>PAY: PENDING + providerRef
    PAY-->>FE: 201 payment PENDING
    Note over SIM: Độ trễ, tỷ lệ lỗi, gửi trùng, đảo thứ tự cấu hình được
    SIM->>PAY: POST /payments/simulator/callbacks (X-Sim-Signature)
    PAY->>PAY: Xác thực HMAC, lưu provider_webhook_events (dedupe provider+eventId)
    PAY->>PAY: Xử lý: cập nhật payment, ghi sổ cái, outbox (1 TX)
    PAY-->>SIM: 204
    PAY-)BKG: payment.payment.succeeded (outbox)
    BKG-)BKG: booking.order.paid nếu hold còn hiệu lực
    BKG-->>PAY: Outbox RefundLatePayment(paymentId) khi đơn EXPIRED ngoài grace
```

### 2.2. Hợp đồng callback (API-PAY-006)

| Mục | Nội dung |
|---|---|
| Endpoint | `POST /api/v1/payments/simulator/callbacks` |
| Xác thực | `X-Sim-Signature: sha256=<HMAC(secret, rawBody)>`; `X-Sim-Timestamp` lệch ≤ 300 s; so sánh chữ ký constant-time; secret trong secret store |
| Body | `{ eventId, providerRef, status: "SUCCEEDED" / "FAILED" / "CANCELLED", amount, occurredAt }` |
| Lưu trước xử lý | Callback đã xác thực chữ ký được ghi `provider_webhook_events` (unique `(provider, event_id)`) **trước** khi xử lý; lỗi xử lý → `FAILED` + retry nội bộ; payload giữ 90 ngày rồi chỉ giữ `(provider, event_id, status)` (BR-PAY-055) |
| Idempotency | Khóa `(provider, eventId)`; callback trùng vẫn trả **204** và không có side effect |
| Thứ tự | Không bảo đảm — PAY xử lý theo trạng thái hiện tại của payment (callback `FAILED` tới sau `SUCCEEDED` bị bỏ qua, ghi log) |
| Lỗi | 401 `PAY_INVALID_SIGNATURE`; 422 `PAY_AMOUNT_MISMATCH` (amount ≠ payment → tạo mục đối soát) |
| Rate limit | 60 req/phút/IP |
| Transaction | TX-2 của MOD-08: cập nhật payment + bút toán kép + outbox trong một transaction ([transaction-strategy](../09-database/transaction-strategy.md)) |
| Thay bằng cổng thật | Ngoài phạm vi (dự án chỉ mô phỏng, không thu tiền thật). Nếu làm: adapter mới implement `PaymentProvider` + endpoint callback riêng, cùng hộp thư `provider_webhook_events`; không đổi domain |
| Đối soát | Chênh lệch provider ↔ sổ cái phát `payment.reconciliation.discrepancy_found` (D2; tên cũ `payment.reconciliation.mismatch_detected` Deprecated) |

### 2.3. Kịch bản lỗi cần mô phỏng

| Kịch bản | Kỳ vọng (mục tiêu kiểm chứng, chưa chạy) |
|---|---|
| Callback trùng `eventId` | ≤ 1 payment `SUCCEEDED` mỗi đơn (INV-004) |
| Callback đảo thứ tự | Trạng thái cuối đúng, sổ cái cân (INV-003) |
| Callback khi đơn EXPIRED ngoài grace | BKG ghi lệnh RefundLatePayment trong TX, relay chuyển PAY sau commit → `payment.refund.requested` → hoàn tiền tự động |
| Provider không phản hồi | Payment `PENDING` quá hạn → job đối soát hỏi trạng thái, không tự đánh dấu thành công |
| Sai chữ ký / timestamp cũ | 401, không ghi gì, audit |

Mọi UI và tài liệu ghi rõ "thanh toán mô phỏng, không thu tiền thật".

## 3. Notification Center — kênh gửi (MOD-14)

Từ đặc tả v2, Notification Center là chức năng dùng chung thuộc **MOD-14 OPS** (bảng `notification_templates`, `notifications`, `notification_deliveries`). Module nghiệp vụ **chỉ phát domain event** và đăng ký template/resolver người nhận; không module nào tự gửi email/SMS.

| Mục | Nội dung |
|---|---|
| Kênh | `EMAIL`, `SMS` (**mô phỏng**), `PUSH`, `IN_APP` (WebSocket `notification.created` tới room `user:{userId}`) |
| Provider môi trường `local`/`test` | Mail catcher (ví dụ Mailpit) trong Docker Compose; SMS ghi vào adapter giả lập — chọn provider thật là quyết định mở |
| Cơ chế | Domain event commit qua outbox → Notification Dispatcher (FEAT-OPS-027) chọn template + người nhận → tạo `notifications` (dedupe theo `(eventId, notification_type, recipient_user_id)`, BR-OPS-034) → `notification_deliveries` theo kênh |
| Ưu tiên người dùng | Dispatcher kiểm `notification_preferences` (MOD-01) **lúc gửi**; loại bắt buộc (thanh toán, vé, hoàn tiền, hủy/hoãn sự kiện…) luôn gửi (BR-OPS-034) |
| Template | Versioned, đúng một `ACTIVE` mỗi (template_code, channel, locale), chỉ dùng biến cho phép (BR-OPS-036); quản trị qua API-OPS-020..023 (JWT + MFA) |
| Retry | Tối đa 3 lần, backoff 30 s / 2 phút / 10 phút (đề xuất); hết lần → `FAILED` + phát `notification.delivery.failed` đúng một lần (BR-OPS-035); Operator gửi lại thủ công ≤ 3 lần (API-OPS-027/028) |
| Hộp thông báo | API-OPS-024..026 (`/me/notifications`, đọc, đọc tất cả); in-app giữ 180 ngày (đề xuất, BR-OPS-037) |
| Không chặn nghiệp vụ | Dispatcher chạy bất đồng bộ sau commit; kênh lỗi không ảnh hưởng giữ ghế, thanh toán, phát hành vé (BR-OPS-038) |
| PII | Địa chỉ email/SĐT chỉ lấy tại adapter theo `userId`, không đưa vào payload domain event; log chỉ ghi đích đã che |

## 4. Pipeline ML và công cụ offline

### 4.1. Pipeline ML Python (MOD-11)

| Bước | Cơ chế |
|---|---|
| Trích xuất | Đọc view `ml_src.v_events_pseudonymized` (user HMAC bút danh, bỏ PII) từ `domain_events` → RAW Parquet; đọc `sim` read-only cho dữ liệu tổng hợp (INV-012, ADR-010) |
| Nhận việc | `POST /internal/ml/jobs/claim` (API-AIM-009) — lease + heartbeat, `FOR UPDATE SKIP LOCKED` |
| Nộp kết quả | `POST /internal/ml/jobs/{jobId}/result` (API-AIM-010) — idempotent theo `jobId`; artifact kèm SHA-256 |
| Nộp dự báo | `POST /internal/ml/predictions/batch` (API-AIM-015) — idempotent theo (`jobId`, `batchNo`), `INSERT … ON CONFLICT DO NOTHING` |
| Xác thực | Token service account `svc-ml-pipeline` (PERM-AIM-017), chỉ mạng nội bộ Docker |
| Một writer | Chỉ Express ghi bảng `ml.*`; pipeline không ghi DB trực tiếp |
| Sự kiện kết quả | `ml.model_version.trained`/`evaluated`/…, `ml.prediction.batch_completed`, `ml.model.promoted` ([domain-events](domain-events.md)) |

### 4.2. OR-Tools CP-SAT (MOD-15, MOD-13)

Runner Python chạy **dry-run** trên snapshot batch phân bổ để đối chiếu chất lượng thuật toán greedy/local search TypeScript; không gọi trong request đặt vé, không ghi `performance_seats`. Kết quả lưu ở schema `lab`/bảng run của GSO, so sánh trong benchmark (mục tiêu nghiên cứu, chưa đo).

### 4.3. CI (MOD-13, MOD-14)

`lab.run.completed { runId, scenarioCode, commitSha, verdict, regressions[] }` → job CI GitHub Actions bình luận vào PR; giai đoạn đầu chỉ cảnh báo, không chặn merge. Script k6/benchmark lấy từ repo, hash không khớp → run `FAILED` (`SCRIPT_HASH_MISMATCH`).

## 5. Notification Center (MOD-14) — tiêu thụ event

**Đã khai báo ở MOD-14** ([api-specification §4](../06-modules/14-infrastructure-devops/api-specification.md), FEAT-OPS-027) — 23 event:

| Nhóm | Event |
|---|---|
| Tài khoản, phê duyệt (MOD-01) | `identity.user.registered`, `identity.organization.verified`, `identity.approval.approved`, `identity.approval.rejected`, `identity.user.deleted` (xóa dữ liệu thông báo, BR-OPS-037) |
| Sự kiện, mở bán (MOD-02) | `catalog.performance.sales_opened`, `catalog.sales_phase.opened`, `catalog.event.postponed`, `catalog.event.cancelled`, `catalog.performance.postponed`, `catalog.performance.cancelled` |
| Phòng chờ, giữ ghế (MOD-05, MOD-04) | `queue.entry.admitted`, `booking.hold.created` (hẹn giờ `HOLD_EXPIRING`) |
| Thanh toán (MOD-08) | `payment.payment.succeeded`, `payment.refund.approved`, `payment.refund.succeeded`, `payment.refund.failed` |
| Vé (MOD-09) | `ticket.ticket.issued`, `ticket.ticket.reissued`, `ticket.transfer.requested`, `ticket.transfer.accepted`, `ticket.ticket.transferred` |
| Phục hồi (MOD-12) | `recovery.offer.sent` |

**Publisher ghi MOD-14/Notification là consumer nhưng MOD-14 chưa liệt kê** (quét `dependencies.md` của module phát — cùng vấn đề [domain-events DEV-07](domain-events.md#65-đặt-tên-payload-và-khai-báo-chưa-thống-nhất)):

| Module phát | Event |
|---|---|
| MOD-01 ACC | `identity.approval.requested` (hộp phê duyệt), `identity.session.suspicious_login_detected` |
| MOD-03 MAP | `venue.seat_map_change_request.approved` |
| MOD-04 BKG | `booking.hold.expiring` |
| MOD-05 WRM | `queue.entry.skipped` (template `WRM_TURN_MISSED`), `queue.entry.max_wait_warned` (`WRM_MAX_WAIT_WARNING`) — BR-WRM-023 |
| MOD-06 SSA | `allocation.suggestion.suspended`, `allocation.suggestion.resumed` |
| MOD-11 AIM | `ml.model.degraded`, `report.run.completed` |
| MOD-12 RCV | `recovery.incident.closed` |
| MOD-13 LAB | `lab.run.completed`, `lab.run.correctness_violated` |
| MOD-15 GSO | `allocation.batch.opened`, `allocation.batch.completed`, `allocation.batch.cancelled`, `allocation.item.resolved` |
| MOD-16 FAE | `access.rules.published`, `access.appeal.resolved`, `access.risk.flagged` |
| MOD-17 FRG | `fragmentation.alert.raised`, `fragmentation.recommendation.proposed` |

Event MOD-14 phát: `notification.delivery.failed` (canonical; consumer MOD-09 hỗ trợ khách hàng, MOD-16, MOD-20 timeline, metric).

| # | Vấn đề | Đề xuất |
|---|---|---|
| NOTI-01 | Chủ sở hữu thông báo | **Đã xử lý (đặc tả v2):** Notification Center thuộc MOD-14; template do module nghiệp vụ đăng ký |
| NOTI-02 | Bảng trạng thái giao chung | **Đã xử lý:** `notification_deliveries` của MOD-14; `delivery_status` riêng của MOD-12 chỉ còn tham chiếu |
| NOTI-03 | 22 event ở bảng trên chưa có trong danh sách consume của MOD-14 | MOD-14 bổ sung `dependencies.md` + registry template (mở, chuyển MOD-14) |
| NOTI-04 | Mã template không thống nhất: MOD-05 dùng `WRM_TURN_ARRIVED`, MOD-14 ví dụ `WRM.QUEUE_TURN` (dạng `<CODE>.<TYPE>`) | Chốt một quy ước (đề xuất `<CODE>.<TYPE>` như `TKT.TICKET_ISSUED`) |
| NOTI-05 | Kênh SMS thật và provider email thật | Quyết định mở; hiện SMS mô phỏng, email qua mail catcher |

## 6. Observability

| Đầu ra | Cơ chế | Ghi chú |
|---|---|---|
| Metrics | Prometheus scrape `/metrics` (chặn từ Internet) | Ví dụ `vticket_outbox_lag_seconds` (NFR-031 cảnh báo trong 1 phút khi lag > 10 s, OutboxLagHigh > 30 s trong 5 phút là leo thang) |
| Trace | OpenTelemetry SDK, propagate `traceparent` qua HTTP, WebSocket, outbox, job; `trace_id` lưu vào event và audit | Backend trace (Jaeger/Tempo) là quyết định mở |
| Log | JSON có `X-Request-Id`, `traceId`, `correlationId`; không log token/mật khẩu | — |
| Health | `GET /api/v1/health/live`, `GET /api/v1/health/ready` (API-OPS-001/002, chỉ nội bộ); `GET /api/v1/ops/health` (API-OPS-003, PERM-OPS-001) + WS `ops.health_changed` | — |

## 7. Liên kết

[domain-events](domain-events.md) · [websocket-events](websocket-events.md) · [api-conventions](api-conventions.md) · [event-driven-design](../08-system-design/event-driven-design.md) · [failure-handling](../08-system-design/failure-handling.md)

# MOD-14 OPS — User Stories

> "Người dùng" của MOD-14 là đội kỹ thuật và Operator — story viết cho họ vì đây là nhu cầu thật quyết định thứ tự xây dựng hạ tầng.
> Epic: **EP-OPS Platform Foundation** (US-OPS-001..022, 027..029) và **EP-OPS Notification Center** (US-OPS-023..026, chức năng dùng chung §V.1 đặc tả v2). DoD chung: [definition-of-done.md](../../17-planning/definition-of-done.md) + tài liệu `16-devops` liên quan được cập nhật.

| US | Phase | FEAT | Dependencies |
|---|---|---|---|
| US-OPS-001 | Phase 1 | 001, 002 | Khởi tạo Backend/Frontend |
| US-OPS-002 | Phase 1 | 003 | US-OPS-001 |
| US-OPS-003 | Phase 5 | 003, 004 | US-OPS-002 |
| US-OPS-004 | Phase 1 | 004 | US-OPS-002 |
| US-OPS-005 | Phase 2 | 003 | US-OPS-002 |
| US-OPS-006 | Phase 1 | 006, 007 | ADR-008 (chọn thư viện) |
| US-OPS-007 | Phase 2 | 009, 011 | US-OPS-006 |
| US-OPS-008 | Phase 2 | 007 | US-OPS-006 |
| US-OPS-009 | Phase 2 → Phase 5 | 012 | US-OPS-007 |
| US-OPS-010 | Phase 1 (log) → Phase 5 (trace) | 008, 010 | — |
| US-OPS-011 | Phase 5 | 013, 014 | US-OPS-003 |
| US-OPS-012 | Phase 5 | 015 | PoC-01, benchmark MOD-13 |
| US-OPS-013 | Phase 1 → Phase 5 | 016 | US-OPS-001 |
| US-OPS-014 | Phase 1 → Phase 2 | 017 | US-OPS-001 |
| US-OPS-015 | Phase 2 → Phase 5 | 018 | US-OPS-007 |
| US-OPS-016 | Phase 2 → Phase 5 | 019 | US-OPS-021, ADR-008 |
| US-OPS-017 | Phase 1 → Phase 5 | 020 | FEAT-ACC-008 |
| US-OPS-018 | Phase 1 | 021 | US-OPS-004 |
| US-OPS-019 | Phase 2 | 022 | US-OPS-018 |
| US-OPS-020 | Phase 2 | 023 | US-OPS-024, lịch `sales_phases` của MOD-02 |
| US-OPS-021 | Phase 2 | 024 | US-OPS-018 |
| US-OPS-022 | Phase 5 | 025 | US-OPS-011 |
| US-OPS-023 | Phase 1 → Phase 5 | 026 | US-OPS-006, `notification_preferences` của MOD-01 |
| US-OPS-024 | Phase 1 → Phase 4 | 027 | US-OPS-023, US-OPS-025 |
| US-OPS-025 | Phase 1 → Phase 2 | 028 | US-OPS-018 |
| US-OPS-026 | Phase 1 → Phase 2 | 029 | US-OPS-023 |
| US-OPS-027 | Phase 1 → Phase 5 | 001 | US-OPS-001 |
| US-OPS-028 | Phase 1 → Phase 2 | 004 | US-OPS-004 |
| US-OPS-029 | Phase 5 | 013 | US-OPS-011, US-OPS-014 |

---

### US-OPS-001 — Môi trường local một lệnh

- **As a** developer, **I want** khởi động toàn bộ V-TICKET bằng `docker compose up`, **so that** tôi có ngay một suất diễn mẫu để thử giữ ghế.
- Diễn giải: Developer mới không phải cài PostgreSQL thủ công; dữ liệu seed đủ để chạy luồng giữ ghế → thanh toán mô phỏng → vé.
- AC: **Given** máy có Docker, **When** chạy `docker compose up -d`, **Then** trong ≤ 5 phút (đề xuất) `api` ready và có ít nhất một performance `ON_SALE` với sơ đồ ghế đã publish.

### US-OPS-002 — PR được kiểm chứng tự động

- **As a** developer, **I want** mọi PR chạy lint, typecheck, unit, integration với PostgreSQL thật, **so that** lỗi bán trùng ghế bị phát hiện trước khi merge.
- Diễn giải: Test đồng thời giữ ghế (INV-001) chỉ có ý nghĩa trên DB thật (Testcontainers), không trên mock.
- AC: **Given** PR làm hỏng điều kiện `WHERE status='AVAILABLE'`, **When** CI chạy, **Then** test đồng thời fail và PR không merge được.

### US-OPS-003 — Deploy demo có kiểm soát

- **As a** tech lead (`infra-admin`), **I want** deploy demo chỉ khi có người thứ hai duyệt, **so that** bản trình diễn không bị hỏng bởi một thao tác vội.
- AC: **Given** workflow `deploy-demo` được kích hoạt bởi A, **When** A cố duyệt, **Then** GitHub không cho phép; chỉ B duyệt được.

### US-OPS-004 — Migration an toàn

- **As a** developer, **I want** CI báo lỗi khi migration phá vỡ tương thích mà không theo expand/contract, **so that** phiên bản đang chạy không gãy khi deploy.
- AC: **Given** migration `DROP COLUMN` không có nhãn `migration:contract`, **When** CI chạy migration lint, **Then** job fail kèm hướng dẫn expand/contract.

### US-OPS-005 — Smoke tải trong CI

- **As a** developer, **I want** một bài k6 smoke (vài VU, 1 phút) chạy trên stack CI, **so that** thay đổi làm p95 giữ ghế tăng đột biến được phát hiện sớm.
- Diễn giải: Đây không phải benchmark mục tiêu (50.000 người dùng đồng thời là mục tiêu nghiên cứu, đo ở perf-lab).
- AC: **Given** ngưỡng k6 `http_req_failed < 1%`, **When** smoke chạy, **Then** vi phạm ngưỡng làm job fail.

### US-OPS-006 — Job framework dùng chung

- **As a** developer của module Booking, **I want** enqueue job có `dedupeKey`, retry và dead-letter sẵn, **so that** tôi chỉ viết logic hết hạn hold, không viết lại hạ tầng.
- AC: **Given** job lỗi 5 lần, **When** lần thứ 5 fail, **Then** job `DEAD` và phát `ops.job.dead_lettered`.

### US-OPS-007 — Ops Center: sức khỏe hệ thống

- **As an** Operator, **I want** xem DB, worker, outbox lag, hold success rate trên một màn hình, **so that** tôi biết ngay khi khách không giữ được ghế vì hệ thống chứ không vì hết ghế.
- AC: **Given** worker dừng heartbeat > 30 giây, **When** mở SCR-OPS-001, **Then** thành phần Worker hiển thị `DOWN` màu đỏ kèm thời điểm heartbeat cuối.

### US-OPS-008 — Retry job DEAD có lý do

- **As an** Operator, **I want** retry job phát hành vé bị DEAD sau khi DB phục hồi, **so that** khách đã thanh toán nhận được vé mà không cần đội kỹ thuật can thiệp DB.
- AC: **Given** job `ticket.issue` DEAD, **When** Operator nhập lý do và Retry, **Then** job `QUEUED`, audit có actor + lý do, và vé phát hành đúng một lần (BR-OPS-011).

### US-OPS-009 — Cảnh báo có runbook

- **As an** on-call engineer, **I want** mỗi cảnh báo kèm runbook, **so that** tôi xử lý được "hold không hết hạn" lúc nửa đêm mà không đoán.
- AC: **Given** rule `HoldExpiryStalled` kích hoạt, **When** nhận thông báo, **Then** thông báo chứa severity, performance liên quan (nếu có) và link runbook.

### US-OPS-010 — Truy vết theo correlation id

- **As an** on-call engineer, **I want** lọc mọi log/span của một giao dịch theo `correlationId`, **so that** tôi trả lời "đã trừ tiền nhưng chưa có vé" trong vài phút.
- AC: **Given** một thanh toán thành công, **When** lọc theo `correlationId` của request thanh toán, **Then** thấy log của HTTP, outbox relay và job phát hành vé.

### US-OPS-011 — Khôi phục đã được diễn tập

- **As a** tech lead, **I want** diễn tập khôi phục demo hằng tháng với kiểm tra invariant, **so that** RTO/RPO là số đo thật, không phải giả định.
- AC: **Given** backup mới nhất, **When** restore PITR vào instance mới, **Then** truy vấn kiểm tra INV-001..INV-005 trả 0 vi phạm và RTO đo được được ghi vào nhật ký drill.

### US-OPS-012 — Scale-out không đổi code

- **As an** infra-admin, **I want** tăng số replica `api` mà client WebSocket ở mọi replica vẫn nhận `seat.status_changed`, **so that** chuẩn bị cho đợt mở bán lớn chỉ là thao tác cấu hình.
- AC: **Given** 3 replica `api`, **When** khách A (replica 1) giữ ghế, **Then** khách B (replica 3) nhận `seat.status_changed` trong ≤ 2 giây (đề xuất, cần đo).

### US-OPS-013 — Một cửa vào cho 6 portal

- **As an** infra-admin, **I want** một reverse proxy định tuyến cả 6 portal và API, chặn endpoint nội bộ và cân bằng tải giữa các replica, **so that** thêm replica lúc mở bán không cần đổi client và `/metrics` không bao giờ lộ ra Internet.
- Diễn giải: API Gateway riêng chưa cần vì hệ thống là modular monolith; proxy đảm nhận TLS, routing, giới hạn body và rate limit thô.
- AC: **Given** proxy đang chạy, **When** gọi `https://<host>/metrics` từ Internet, **Then** nhận 404; **Given** một replica `api` trả readiness 503, **When** có request mới, **Then** request đi tới replica ready.

### US-OPS-014 — File đi thẳng vào object storage

- **As a** developer của module hỗ trợ (MOD-09), **I want** xin presigned URL để khách upload ảnh bằng chứng khiếu nại thẳng lên storage, **so that** `api` không phải truyền file lớn và tệp riêng tư không bao giờ public.
- AC: **Given** presigned GET cấp lúc T với TTL 900 giây, **When** dùng URL lúc T + 901 giây, **Then** storage từ chối.

### US-OPS-015 — Dashboard vận hành cho Operator

- **As an** Operator, **I want** xem p95 API theo nhóm route, kết nối DB, độ sâu hàng đợi và tốc độ admission phòng chờ trên một màn hình, **so that** tôi biết nút thắt nằm ở đâu trong 15 phút đầu mở bán mà không cần quyền Grafana.
- AC: **Given** Operator có PERM-OPS-001, **When** mở SCR-OPS-004 với `range=15m`, **Then** thấy 4 nhóm panel API, database, hàng đợi, edge (và Redis nếu bật) với ngưỡng màu theo alert rule.

### US-OPS-016 — Chặn script giữ ghế hàng loạt

- **As an** Operator, **I want** request tạo hold vượt giới hạn mỗi người dùng bị trả 429 ngay ở guard, **so that** script không làm nghẽn PostgreSQL và khách thật vẫn giữ được ghế.
- AC: **Given** `ratelimit.booking_hold.per_minute = N`, **When** một user gửi N + 1 request tạo hold trong 1 phút, **Then** request thứ N + 1 nhận 429 `OPS_RATE_LIMITED` có `Retry-After` và không chạm `performance_seats`.

### US-OPS-017 — Quản trị phải có 2FA

- **As a** Super Admin, **I want** mọi API quản trị yêu cầu token đã xác thực hai lớp, **so that** lộ mật khẩu của một Admin không đủ để bật bảo trì hay đổi giới hạn hệ thống.
- AC: **Given** Admin đăng nhập không có MFA, **When** gọi API-OPS-011, **Then** nhận 403 `OPS_ADMIN_MFA_REQUIRED` và không có thay đổi.

### US-OPS-018 — Audit, idempotency, event log từ Phase 1

- **As a** developer, **I want** bảng `audit_logs`, `domain_events`, `outbox_messages`, `idempotency_records` có sẵn với GRANT append-only ngay từ Phase 1, **so that** chức năng tạo sự kiện, duyệt tổ chức đã có audit và Phase 2 không phải bổ sung ngược.
- AC: **Given** kết nối `vticket_app`, **When** `DELETE FROM audit_logs`, **Then** DB từ chối; **Given** job `ops.prune-kernel` chạy, **Then** chỉ bản ghi idempotency/outbox/processed_events hết hạn bị xóa.

### US-OPS-019 — Tắt nhanh tính năng phụ

- **As an** Admin, **I want** tắt cờ `recommendation.enabled` khi đề xuất ghế làm chậm trang chọn ghế, **so that** khách vẫn chọn ghế thủ công được mà không chờ deploy.
- AC: **Given** cờ đang bật trên 3 replica, **When** Admin tắt kèm lý do, **Then** trong ≤ 5 giây (đề xuất) mọi replica không gọi REC và audit ghi giá trị trước/sau.

### US-OPS-020 — Bảo trì không cắt ngang đợt mở bán

- **As a** Super Admin, **I want** hệ thống từ chối cửa sổ bảo trì trùng sales phase đang mở, **so that** khách đang giữ ghế không mất ghế vì bảo trì.
- AC: **Given** suất diễn có sales phase mở lúc 20:00, **When** tạo cửa sổ 19:30–20:30, **Then** nhận 409 `OPS_MAINTENANCE_CONFLICTS_SALES` kèm suất diễn bị trùng.

### US-OPS-021 — Chỉnh ngưỡng theo benchmark

- **As a** Super Admin, **I want** đổi giá trị trong `system_limits` có kiểm tra khoảng an toàn và audit, **so that** áp dụng kết quả benchmark MOD-13 mà không cần deploy.
- AC: **Given** khóa có khoảng `[1, 6]`, **When** đặt 7, **Then** 422 `OPS_LIMIT_OUT_OF_RANGE`; **When** đặt 4, **Then** hold 6 ghế đang tồn tại không bị đổi.

### US-OPS-022 — RTO là số đo thật

- **As a** tech lead, **I want** mỗi drill và lần khôi phục thật ghi đủ mốc thời gian vào `recovery_runs`, **so that** báo cáo RTO/RPO là số đo, không phải giả định.
- AC: **Given** drill có `detected_at` và `verified_at`, **When** hoàn tất, **Then** SCR-OPS-006 hiển thị `rto_seconds = verified_at − detected_at` và số vi phạm invariant.

### US-OPS-023 — Thông báo không mất khi một kênh lỗi

- **As a** khách hàng, **I want** vẫn thấy thông báo "vé đã phát hành" trong ứng dụng dù email lỗi, và Operator có thể gửi lại email, **so that** tôi luôn biết vé của mình đã sẵn sàng.
- Diễn giải: In-app được tạo cùng lúc với notification; email là delivery riêng có retry và gửi lại.
- AC: **Given** SMTP sink lỗi 3 lần, **When** hết retry, **Then** delivery email `FAILED`, phát `notification.delivery.failed` một lần, in-app vẫn hiển thị; **When** Operator gửi lại với lý do sau khi SMTP hồi phục, **Then** delivery `SENT`.

### US-OPS-024 — Module chỉ cần phát event

- **As a** developer của MOD-08, **I want** chỉ phát `payment.payment.succeeded` và đăng ký template `PAY.PAYMENT_SUCCEEDED`, **so that** tôi không phải tự viết code gửi email/in-app.
- AC: **Given** event `payment.payment.succeeded` được relay giao 2 lần, **When** dispatcher xử lý, **Then** người mua có đúng 1 notification `PAYMENT_SUCCEEDED`.

### US-OPS-025 — Sửa câu chữ không cần deploy

- **As an** Admin, **I want** tạo phiên bản mới của mẫu email "vé đã phát hành", xem trước và kích hoạt, **so that** thêm hướng dẫn giờ mở cổng mà không cần developer.
- AC: **Given** body dùng biến `{{customerPhone}}` không thuộc danh sách cho phép, **When** lưu, **Then** 422 `OPS_TEMPLATE_VARIABLE_NOT_ALLOWED`.

### US-OPS-026 — Hộp thông báo của tôi

- **As a** khách hàng, **I want** xem danh sách thông báo, lọc chưa đọc và đánh dấu tất cả đã đọc, **so that** tôi không bỏ sót thông báo hoàn tiền hay đổi lịch.
- AC: **Given** 3 thông báo chưa đọc, **When** bấm "Đánh dấu tất cả đã đọc", **Then** `unreadCount = 0`; **Given** ID thông báo của người khác, **When** gọi API-OPS-025, **Then** 404.

### US-OPS-027 — Rotate khóa ký không đăng xuất mọi người

- **As an** infra-admin, **I want** rotate khóa ký JWT bằng `kid` chồng lấn, **so that** việc rotate định kỳ không làm khách đang thanh toán bị đăng xuất.
- AC: **Given** access token ký bằng khóa cũ còn hạn, **When** khóa ký chuyển sang `kid` mới, **Then** token cũ vẫn được xác minh đến khi hết hạn.

### US-OPS-028 — Index không khóa bảng ghế

- **As a** developer, **I want** CI chặn `CREATE INDEX` không `CONCURRENTLY` trên bảng nóng, **so that** deploy giữa đợt bán không khóa `performance_seats`.
- AC: **Given** migration `CREATE INDEX ... ON performance_seats` thiếu `CONCURRENTLY`, **When** CI chạy lint migration, **Then** job fail kèm hướng dẫn.

### US-OPS-029 — Backup biết mình thuộc phiên bản nào

- **As a** tech lead, **I want** manifest backup ghi `schemaVersion` và `appSha`, bucket backup có object lock, **so that** khôi phục chọn đúng image và không ai xóa được backup trong retention.
- AC: **Given** backup set có manifest, **When** chạy script restore, **Then** script dùng image `appSha` tương ứng; **When** xóa object trong retention, **Then** storage từ chối.

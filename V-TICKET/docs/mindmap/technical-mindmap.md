> Ghi chú: Mindmap kỹ thuật (Architecture → Data → API → Algorithms → Security → Testing → DevOps → ADR). Nhập vào XMind: File → Import → Markdown (xóa topic ghi chú này nếu XMind tạo ra). Mở rộng mục "How — Kiến trúc" và "Tech Stack" của mindmap gốc v-ticket.md (mindmap gốc dùng đánh số module cũ, không bị sửa). Đồng bộ đặc tả v2 ngày 20/12/2026 (spec-v2-mapping.md, ADR-014). Nguồn: 08-system-design, 11-algorithms, 13-engineering, 14-testing, 15-security, 16-devops, 18-decisions, docs/README.md. Mọi thiết kế là dự kiến (Planned); chưa có code, database hay số đo; mục tiêu quy mô là mục tiêu thiết kế/kiểm thử, chưa đạt.

# V-TICKET 2.0 — Kỹ thuật

## Architecture
### Kiểu kiến trúc
- Modular Monolith (ADR-001 Accepted)
  - Một codebase triển khai thành api + worker, module chỉ ghi bảng mình sở hữu
  - Ranh giới theo bounded context, giao tiếp qua service interface và domain event
- Bounded Context
  - Identity — MOD-01 (kèm engine phê duyệt chung)
  - Catalog — MOD-02 (kèm cấu hình khuyến mãi)
  - Venue & Layout — MOD-03
  - Inventory & Booking — MOD-04, MOD-05, MOD-16
  - Allocation (thư viện thuần) — MOD-06, MOD-15, MOD-17, MOD-18
  - Pricing — MOD-07
  - Payment — MOD-08
  - Ticketing — MOD-09, MOD-10 (kèm Customer Support)
  - Intelligence — MOD-11 (kèm khung báo cáo)
  - Recovery — MOD-12, MOD-20 (kèm tra cứu audit log)
  - Simulation — MOD-19, MOD-13
  - Platform — MOD-14 (kèm Notification Center, feature flag)
### Shared kernel — xây từ Phase 1
- domain_events append-only + outbox_messages
- audit_logs qua AuditService (thêm correlation_id)
- idempotency_records
- processed_events cho consumer idempotent
### Tech stack
- Frontend
  - React + TypeScript
  - Canvas 2D cho sơ đồ ghế (ADR-006 Accepted)
  - TanStack Query, Zustand, Zod
- Backend
  - Node.js + Express + TypeScript, `pg`, Zod (ADR-015 Accepted)
  - REST + WebSocket
- Data
  - PostgreSQL (driver `pg`, không ORM)
  - Redis chờ PoC-01 (ADR-008 Proposed)
- Thuật toán
  - Thư viện allocation TypeScript (vị trí chưa chốt, ADR-009 Proposed)
  - Python + OR-Tools để đối chiếu ngoại tuyến
- Testing: Jest, Playwright, k6, Testcontainers
- DevOps: Docker Compose, GitHub Actions
- Giám sát (đặc tả v2 §IX): OpenTelemetry, Prometheus, Grafana — hoàn thiện Phase 5
### Event-driven
- Domain event log append-only domain_events (INV-013)
- Transactional Outbox trong cùng transaction nghiệp vụ (ADR-007 Proposed)
- At-least-once + consumer idempotent (processed_events)
- Tên event dạng context.aggregate.past_verb
- Event chính
  - booking.hold.created, booking.hold.expired, booking.seat.status_changed, booking.order.paid
  - payment.payment.succeeded, payment.payment.orphaned, payment.refund.succeeded, payment.settlement.completed
  - ticket.ticket.issued, ticket.ticket.checked_in, ticket.ticket.voided, support.case.created
  - identity.approval.requested, identity.approval.approved, identity.approval.rejected
  - venue.seat_map_version.change_requested
  - recovery.incident.reported, recovery.plan.approved, recovery.offer.accepted, recovery.offer.expired
  - twin.config.promotion_requested, ttm.compensation.proposed
  - simulation.run.completed, lab.run.completed, notification.delivery.failed
### Concurrency — điểm tranh chấp
- C1 Nhiều khách giữ cùng một ghế — INV-001, INV-009
- C2 Hai hold chồng lấn một phần — không deadlock
- C3 Bấm Giữ ghế / Thanh toán nhiều lần — idempotency_records
- C4 Hold hết hạn đúng lúc thanh toán thành công — INV-001, INV-004
- C5 Voucher bị dùng đồng thời — bộ đếm pricing_usage_counters của MOD-07 trong transaction tạo đơn
- C6 Hai cổng quét cùng một QR — INV-006
- C7 Hoàn tiền đồng thời cho cùng đơn — INV-005
- C8 Recovery giành ghế thay thế trong khi đang bán — ghế RECOVERY_HOLD, INV-001, INV-011
- C9 Organizer sửa cấu hình ở hai tab — lost update
- Giải pháp đề xuất giữ ghế
  - Conditional UPDATE có thứ tự WHERE status = AVAILABLE trong một transaction
  - Partial unique index làm lớp dự phòng
  - So sánh với Redis lock trong PoC-01 (ADR-012 Proposed)
### Consistency
- Quyết định đề xuất (Proposed)
  - Strong trong một transaction của một module sở hữu (aggregate + domain_events + outbox_messages)
  - Eventual giữa module qua event
  - Không gọi hệ thống ngoài trong transaction giữ khóa ghế
- Saga
  - Saga Checkout — điều phối BKG
  - Saga Resale — điều phối RSL
  - Saga Recovery — điều phối RCV
- Đối soát định kỳ: đơn PAID không có vé (payment.payment.orphaned), hold quá hạn, ledger
### Caching và realtime
- Snapshot trạng thái ghế kèm snapshotSeq + delta có seq đơn điệu qua WebSocket
- Khách hàng thấy 4 nhóm trạng thái, role nội bộ thấy đủ 8
- Cache phân tán chỉ xem xét sau PoC-01
- Fallback polling REST khi WebSocket mất kết nối
### Failure handling
- FM-01 PostgreSQL quá tải
- FM-02 PostgreSQL không khả dụng
- FM-03 Redis down (nếu ADR-008 chấp nhận)
- FM-04 Worker dừng
- FM-05 WebSocket mất kết nối
- FM-06 Outbox lag
- FM-07 Payment provider timeout
- FM-08 Callback thanh toán trùng / sai thứ tự
- FM-09 Allocation vượt thời gian (R05 mindmap gốc)
- FM-10 Simulation chạy nặng ảnh hưởng vận hành

## Data
### Nguyên tắc
- PostgreSQL là nguồn sự thật trạng thái ghế (ADR-002 Accepted)
- Bảng snake_case số nhiều, khóa chính UUID (UUIDv7 đề xuất, chưa có ADR)
- Tiền BIGINT VND, không số thực
- Thời gian timestamptz UTC, hiển thị Asia/Ho_Chi_Minh
- Audit fields created_at, created_by, updated_at, updated_by + version cho optimistic lock
### Schema
- Schema vận hành — dữ liệu nghiệp vụ thật
- Schema sim — Digital Twin (INV-012, ADR-010 Proposed)
- Schema lab — Performance Lab, dry-run GSO
- DB role không có quyền ghi chéo schema
### Trạng thái ghế performance_seats — 8 trạng thái
- AVAILABLE, HELD, PAYMENT_PENDING, SOLD
- BLOCKED — PRODUCTION, INCIDENT, QUOTA, NOT_FOR_SALE, WITHHELD_AFTER_REFUND
- MAINTENANCE, RESERVED, RECOVERY_HOLD
- Che khuất tầm nhìn: thuộc tính map_seats.view_restriction, snapshot performance_seats.view_restricted
### Bảng cốt lõi
- organizations, users, role_assignments, approval_policies, approval_requests, approval_steps
- venues, events, performances, ticket_tiers, event_policies, sales_phases, promotions, vouchers
- seat_maps, seat_map_versions, map_seats, seat_map_change_requests
- performance_seats, seat_holds, seat_hold_items, orders, order_items
- price_locks, pricing_policies, voucher_redemptions, pricing_usage_counters
- wallets, wallet_holds, payments, payment_attempts, refunds, journal_entries, ledger_postings, settlements
- tickets, ticket_ownerships, ticket_transfers, checkins, support_cases
- queue_rooms, queue_entries
- notification_templates, notifications, notification_deliveries
- report_definitions, report_runs, report_exports
- domain_events, outbox_messages, audit_logs, idempotency_records
### Invariant → cơ chế DB
- INV-001 Conditional UPDATE + partial unique trên hold item
- INV-002 Partial unique tickets(performance_seat_id) cho vé hợp lệ
- INV-003 Trigger kiểm tra Σ Nợ = Σ Có, DB role chỉ INSERT
- INV-004 Partial unique payments(order_id) WHERE status = SUCCEEDED; đơn tổng 0 đồng không có payment
- INV-006 Partial unique checkins(ticket_id) WHERE result = ACCEPTED
- INV-008 Trigger chặn UPDATE version PUBLISHED
- INV-012 Schema sim/lab + DB role tách
- INV-013 DB role chỉ INSERT/SELECT trên audit_logs, domain_events
- INV-015 CHECK số dư ≥ 0 trừ tài khoản hệ thống

## API
### REST
- Base /api/v1, JSON camelCase
- Lỗi RFC 9457 problem+json, code dạng CODE_UPPER_SNAKE
  - BKG_SEAT_UNAVAILABLE
  - BKG_MAX_TICKETS_EXCEEDED
  - ACC_INVALID_CREDENTIALS
  - RCV_DRY_RUN_REQUIRED
  - RCV_SOD_VIOLATION
- Idempotency-Key bắt buộc: tạo hold, tạo đơn, thanh toán, hoàn tiền
- Cursor pagination cursor + limit
### Xác thực và phân quyền
- JWT access token khoảng 15 phút, không nhúng permission
- Refresh token opaque xoay vòng, cookie httpOnly (ADR-011 Proposed)
- Permission code resource.action.scope, kiểm tra theo scope
### WebSocket
- Namespace /ws
- seat.status_changed
- hold.expiring
- queue.position_updated
- approval.inbox_updated
- notification.created
### UI route — 6 portal
- Customer Portal: /, /events, /checkout, /me/..., /resale/...
- Organizer Portal: /organizer/...
  - Seat Map Studio /organizer/studio/...
  - Digital Twin /organizer/twin/...
- Staff Portal: /staff/...
- Finance Portal: /finance/... (kèm /finance/simulation, /finance/timeline)
- Operations Center: /ops/...
  - /ops/analytics, /ops/simulation, /ops/lab, /ops/incidents, /ops/optimization/..., /ops/timeline, /ops/system/..., /ops/fairness
- Admin Portal: /admin/... (kèm /admin/audit, /admin/simulation, /admin/fairness)
- Route đã bỏ: /studio, /analytics, /simulation, /lab, /ops/time-machine, /admin/audit-trail, /ops/system-health, /ops/jobs

## Algorithms
### Bài toán kỹ thuật nổi bật (đặc tả v2 §IX)
- Vẽ 50.000 ghế — Canvas, viewport culling — MOD-03, PoC-03
- Xác định ghế khi click — Quadtree, spatial index — MOD-03
- Sinh hàng ghế vòng cung — geometry, trigonometry — MOD-03
- Undo/Redo sơ đồ — Command Pattern — MOD-03
- Nhiều người chọn một ghế — transaction, locking, unique constraint — MOD-04
- Giữ ghế có thời hạn — TTL, background job — MOD-04
- Hàng đợi lớn — FIFO, priority queue, token bucket — MOD-05, MOD-16
- Ghế liền nhau — sliding window, prefix sum — MOD-06
- Phân bổ nhiều nhóm — dynamic programming, constraint programming — MOD-15
- Tái phân bổ — matching, min-cost max-flow — MOD-12
- Dự báo phân mảnh — interval analysis, predictive modeling — MOD-17
- Định giá động — Strategy Pattern, rule engine — MOD-07
- Truy vết giao dịch — event sourcing, snapshot, replay — MOD-20
- Mô phỏng sự kiện — discrete-event simulation — MOD-19
- Dự báo nhu cầu, phát hiện bất thường — time series, regression, anomaly detection — MOD-11
### Optimization
- Seat selection — k ghế liền nhau tốt nhất — MOD-06, PoC-04
  - Baseline brute force
  - Sliding window + prefix sum
  - Chấm điểm: distance, viewing angle, adjacency, price, fragmentation, accessibility
- Global optimization — nhiều nhóm, giảm ghế lẻ — MOD-15, PoC-05
  - Greedy tuần tự
  - Local search
  - ILP OR-Tools đối chiếu
  - Timeout + fallback greedy
- Seat fragmentation — orphan seat — MOD-17; hàm đếm ghế lẻ dùng chung từ Phase 3
### Distribution
- Queue management — tốc độ tiếp nhận, ETA — MOD-05
- Fairness — FIFO, lottery, time window, quota; weighted lottery, hybrid từ Phase 5 — MOD-16
- Dynamic pricing — MOD-07
### Recovery
- Seat reallocation — MOD-12, PoC-06
  - Greedy theo nhóm
  - Hungarian / bipartite matching
  - Min-cost max-flow
### Simulation
- Discrete-event simulation tất định — MOD-19, MOD-13, PoC-07
- Benchmark strategy — đo tái lập, báo cáo thống kê — MOD-13
### Nguyên tắc chung
- Hàm thuần, không phụ thuộc NestJS/Prisma
- Tất định: seed + tie-break cố định
- Luôn có timeout và kết quả fallback

## Security
### Xác thực
- SEC-001 Argon2id cho mật khẩu
- SEC-003 JWT TTL khoảng 15 phút, whitelist alg
- SEC-004 Refresh token opaque xoay vòng, lưu hash
- SEC-005 2FA TOTP bắt buộc cho Super Admin, Admin, Operator, Accountant
- SEC-006 Rate limit và khóa tạm
- SEC-007 Chống dò tài khoản
### Phân quyền
- SEC-008 Deny-by-default cho mọi route
- SEC-009 Object-level authorization, ngoài scope trả 404
- SEC-010 Thực thi SOD-01..07 trong domain, áp cho mọi loại đối tượng của engine phê duyệt
- SEC-011 Chặn tự gán quyền, two-person rule
- SEC-012 Break-glass có thời hạn
### Mối đe dọa ngành vé
- Bot / scalper — SEC-014 admission token gắn user + phiên; anti-abuse MOD-16
- Seat hoarding — SEC-013 giới hạn hold, TTL
- QR forgery, QR replay — SEC-015, SEC-016
- Refund fraud — SEC-017, SOD-01, INV-005
- Callback giả mạo — SEC-018
- Giá từ client — SEC-019 tính lại phía server
### Audit
- audit_logs append-only (INV-013), ghi qua AuditService
- Tra cứu, xuất theo quyền qua MOD-20; nhật ký hoạt động người dùng ở MOD-01 là bộ lọc trên cùng dữ liệu
- Che PII với role nền tảng, Analyst ưu tiên dữ liệu ẩn danh

## Testing
### Test pyramid
- Unit — domain, allocation, simulator, FE logic
- Integration — Express + PostgreSQL thật (CI: service container, D-VS-12)
- Concurrency — nhiều kết nối thật
- Performance k6 / Failure simulation
- E2E Playwright — hành trình chính
- UAT / Acceptance — AC-CODE-NNN
### Kiểm chứng then chốt
- 0 double-sell (KPI-01), mục tiêu 0% bán trùng của đặc tả v2
- 0 duplicate payment (KPI-02)
- Ledger cân (KPI-03)
- Mô phỏng tất định 100% (KPI-12)
- Property test cho thuật toán phân bổ
### Quy ước
- TC-CODE-NNN trong test-cases.md của module
- Mọi test case trạng thái Planned cho tới khi chạy có bằng chứng
- Khung kiểm thử Jest + Testcontainers dựng từ Phase 1

## DevOps
### Môi trường
- local — Docker Compose trên máy dev
- test — Testcontainers trong CI
- staging — kiểm chứng bản main trước demo
- perf-lab — máy riêng cho benchmark, cô lập mạng
- demo — trình diễn và đánh giá
### CI pipeline
- 1 lint
- 2 typecheck
- 3 unit
- 4 integration
- 5 migration-check
- 6 build
- 7 e2e
- 8 k6-smoke
- 9 security
- 10 alert-rules
### Observability
- Phase 1: health check, log tập trung
- Metrics: hold, queue, outbox lag
- Phase 5: tracing, alert rules, dashboards, runbook
### Backup và khôi phục
- demo: RPO ≤ 15 phút, RTO ≤ 1 giờ theo NFR-014 (đề xuất, phải đo qua drill)
- staging: RPO ≤ 24 giờ, RTO ≤ 4 giờ (đề xuất)
- perf-lab, local, test: seed lại
### Hạ tầng
- Docker Compose: api, worker, web, postgres
- Background jobs: thư viện chưa chốt (pg-boss hoặc BullMQ, phụ thuộc ADR-008)
- Notification Center: gửi in-app, email, SMS mô phỏng, push; thử lại khi lỗi
- Horizontal scaling khi hoàn thiện MOD-14 ở Phase 5

## ADR register
### Accepted
- ADR-001 Modular Monolith
- ADR-002 PostgreSQL là nguồn sự thật trạng thái ghế
- ADR-006 Canvas 2D cho sơ đồ ghế
- ADR-014 Đồng bộ đặc tả v2
### Proposed
- ADR-007 Transactional Outbox + domain event log — chờ PoC-01 đo outbox lag
- ADR-008 Phạm vi sử dụng Redis — chờ PoC-01
- ADR-009 Allocation là thư viện thuần — chờ PoC-04, PoC-05
- ADR-010 Cô lập dữ liệu mô phỏng — chờ PoC-07 + test quyền DB
- ADR-011 JWT + refresh token xoay vòng — chờ test bảo mật
- ADR-012 Cơ chế chống tranh chấp giữ ghế — chờ PoC-01
- ADR-013 Payment provider mô phỏng — chờ PoC-02
### Reserved
- ADR-003, ADR-004, ADR-005 — D-003..D-005 của mindmap gốc chưa có nội dung
### Quyết định kỹ thuật còn mở
- Vị trí thư viện allocation (packages/allocation hay module trong Backend)
- Có dùng Redis không, dùng cho việc gì
- Thư viện job queue cho worker
- UUIDv7 làm khóa chính
- Pre-materialize performance_seats khi mở bán (đề xuất) hay sinh lười
- Reverse proxy Caddy hay Nginx; đăng nhập Google thật hay IdP mô phỏng; nguồn GeoIP

# Infrastructure — V-TICKET 2.0

> [Compose hiện tại](../../docker-compose.yml) chạy PostgreSQL, backend và frontend. Các dịch vụ bổ sung là đề xuất.
> Yêu cầu và quy tắc: [MOD-14 Infrastructure & DevOps](../06-modules/14-infrastructure-devops/README.md) — Phase 1 (cơ bản) → Phase 5 (hoàn thiện), phân pha chi tiết tại [technical-design MOD-14 §15](../06-modules/14-infrastructure-devops/technical-design.md#15-phân-pha). Nguyên tắc kiến trúc: [architecture-overview.md](../08-system-design/architecture-overview.md).

## 1. Nguyên tắc

| Nguyên tắc | Hệ quả hạ tầng |
|---|---|
| Modular monolith (ADR-001) | Một image backend, một process `api` chạy cả scheduler + outbox relay (Proposed, ADR-018); process `worker` riêng chỉ là đường nâng cấp khi PoC-01 đo thấy job làm tăng p95 API hoặc khi chạy ≥ 2 instance `api` |
| PostgreSQL là nguồn sự thật (ADR-002) | Không thành phần nào khác giữ trạng thái ghế/hold/đơn/thanh toán |
| AP-08 bắt đầu đơn giản | Phase 1–4: 1 replica mỗi service, không Redis, không PgBouncer; scale ngang và Redis (nếu ADR-008 chấp nhận) ở Phase 5 khi có số đo |
| R07 benchmark trên một máy | Mọi kết quả benchmark ghi cấu hình máy (CPU, RAM, ổ đĩa, phiên bản PostgreSQL, số replica) |
| INV-012 | Schema `sim`/`lab` + DB role riêng; perf-lab là môi trường riêng |

## 2. Topology

```mermaid
flowchart LR
    U["Trình duyệt"] -->|"HTTP(S)"| WEB["web nginx :8080 - SPA + reverse proxy (ADR-022 Accepted)"]
    WEB -->|"/api, /ws"| API["api :8000 + scheduler + outbox relay (ADR-018 Proposed)"]
    API --> PG[("postgres :5432")]
    API -.->|"profile redis"| RD[("redis :6379")]
    PR["prometheus"] -->|"scrape :9464"| API
    API -->|"OTLP :4317"| OC["otel-collector"]
    PG -->|"WAL archive"| OS[("object storage S3-compatible: media, private, backup")]
    API -->|"presigned URL"| OS
    API -->|"email"| MP["SMTP sink (Mailpit)"]
    API -->|"SMS/push"| SIM["adapter SMS/push mô phỏng"]
```

| Thành phần | Vai trò | Có từ | Khi nào thêm |
|---|---|---|---|
| `web` | SPA tĩnh (Nginx) — một frontend, 6 portal theo route prefix; **kiêm reverse proxy** (ADR-022 Accepted; DM-OPEN-08 đã đóng 21/12/2026): định tuyến `/api/*`, `/ws` tới `api`; chặn `/metrics`, `/api/v1/health/*` từ ngoài; rate limit theo IP (FEAT-OPS-016, BR-OPS-024); TLS tại nginx này khi demo | Phase 1 | Service `proxy` riêng (Caddy/Nginx) chỉ khi cần nhiều upstream hoặc TLS tự động mà nginx frontend không đáp ứng |
| `api` | REST `/api/v1` + WebSocket `/ws` | Phase 1 (1 replica) | Scale theo [§6](#6-mở-rộng-ngang) |
| `worker` (đường nâng cấp, chưa có) | Hiện tại (Proposed, ADR-018): jobs, outbox relay, scheduler, Notification dispatcher chạy **trong process `api`**, mỗi job giữ `pg_try_advisory_lock`, lấy việc bằng `FOR UPDATE SKIP LOCKED`; không pg-boss | — | Tách thành process riêng (cùng image, cùng cơ chế khóa) khi PoC-01 đo thấy job làm tăng p95 API hoặc khi chạy ≥ 2 instance `api` |
| `postgres` | PostgreSQL (phiên bản chốt khi khởi tạo; đề xuất 16+) | Phase 1 | Read replica: chỉ khi số đo Phase 5 cần, chỉ cho Analytics/Simulation đọc |
| `pgbouncer` | Pool kết nối (transaction mode) | — | Khi số replica × pool vượt `max_connections` |
| `redis` | Cache/rate limit/WS fan-out | — | Chỉ khi ADR-008 Accepted (Phase 5) |
| Observability stack | OTel Collector, Prometheus, Alertmanager, Loki, Tempo, Grafana | Log tập trung + health check Phase 1; metric + cảnh báo Phase 2; tracing Phase 5 | [monitoring.md](monitoring.md) |
| Object storage | S3-compatible qua port `ObjectStorage` (FEAT-OPS-017): bucket `media` (ảnh sự kiện), `private` (tệp hỗ trợ, hồ sơ tổ chức, file xuất, vé PDF — chỉ presigned URL, BR-OPS-025), `backup` (backup + WAL, versioning + object lock) | `media` Phase 1; `private` Phase 2; `backup` object lock Phase 5 | MinIO trong Compose là đề xuất (quyết định mở); [backup-recovery.md](backup-recovery.md) |
| `mailpit` | SMTP sink cho email ở mọi môi trường dự án — không gửi tới hộp thư thật | Phase 1 | — |

Nếu thử PgBouncer ở transaction mode, kiểm tra vòng đời kết nối và transaction pg trước khi benchmark.

## 3. Cổng và mạng

| Service | Cổng nội bộ | Publish ra host | Ghi chú |
|---|---|---|---|
| web | 8080 (+ 443 khi demo, nginx kiêm proxy — ADR-022 Accepted) | Local: có | |
| api | 8000 (HTTP/WS, khớp `Backend/src/config.ts` và Compose), 9464 (metrics, chưa có) | Local: 8000 | 9464 chỉ mạng `observability` |
| postgres | 5432 | Local: có; demo: **không** | |
| redis | 6379 | Không | |
| grafana | 3001 | Local: có; demo: qua proxy có xác thực Grafana riêng | Tài khoản Grafana ≠ tài khoản V-TICKET |

Mạng Docker: `edge` (web, api), `backend` (api, postgres, pgbouncer, redis), `observability` (collector, prometheus, loki, tempo, grafana, api). Nếu sau này tách `worker` (ADR-018), thêm nó vào `backend` và `observability`.

## 4. Cache và message queue

| Nhu cầu | Mặc định (không Redis) | Nếu ADR-008 chấp nhận Redis |
|---|---|---|
| Hình học sơ đồ ghế đã publish | In-process LRU theo `seatMapVersionId` + `ETag`/`Cache-Control: immutable` | Thêm tầng Redis dùng chung giữa replica |
| Catalog sự kiện công khai | In-process TTL 30 giây | Redis TTL 30 giây |
| Rate limit giữ ghế | In-process (đúng khi 1 replica) | Redis (đúng khi nhiều replica) |
| WS fan-out nhiều replica | PostgreSQL `LISTEN/NOTIFY`, payload delta ≤ 8000 byte | Redis adapter |
| Domain event transport | Outbox + relay (cả hai trường hợp) | Không đổi |
| Job queue | Không dùng thư viện queue (Proposed, ADR-018): scheduler trong process `api`, `pg_try_advisory_lock` + bảng nghiệp vụ/`outbox_messages` lấy việc bằng `FOR UPDATE SKIP LOCKED` | Xem lại pg-boss/BullMQ chỉ khi backlog vượt năng lực một process theo số đo (ADR-018 Conditions to Revisit) |

Không cache: trạng thái `performance_seats`, `seat_holds`, đơn, thanh toán, số dư ví ([caching-strategy.md](../08-system-design/caching-strategy.md)).

## 5. Background jobs

Runtime do MOD-14 cung cấp; **logic và tham số do module sở hữu quyết định**. Danh mục dưới đây là đề xuất để định cỡ hạ tầng.

| Queue | Module sở hữu | Kiểu | Tần suất / trigger (đề xuất) | Retry thủ công | Ghi chú |
|---|---|---|---|---|---|
| `booking.expire-holds` | BKG | Cron | Mỗi 15 giây | Không (chạy theo chu kỳ) | Quét `seat_holds` `ACTIVE` quá `expires_at`; tôn trọng `PAYMENT_PENDING` + grace |
| `booking.materialize-seats` | BKG | Event (`catalog.performance.sales_opened` hoặc trước đó) | Một lần/suất diễn | Có | Sinh `performance_seats` (tới 50.000 dòng — mục tiêu nghiên cứu), chia lô |
| `outbox.relay` | Shared kernel | Vòng lặp liên tục | Poll 200 ms mặc định (cấu hình được) + `LISTEN` | — | Vòng lặp trong process `api`, một relay chủ động nhờ `pg_try_advisory_lock` (Proposed, ADR-018) |
| `ticket.issue` | TKT | Event `booking.order.paid` | Ngay | Có | |
| `payment.refund-batch` | PAY | Lệnh | Theo yêu cầu, lô 200 | Có | Hoàn tiền hàng loạt 10.000 giao dịch (mục tiêu nghiên cứu) = ~50 job |
| `payment.reconcile-daily` | PAY | Cron | 01:00 Asia/Ho_Chi_Minh | Có | |
| `queue.admit-batch` | WRM | Cron | Mỗi 2–5 giây trong cửa sổ bán | Không | Tốc độ admission do Operator/MOD-05 cấu hình |
| `queue.expire-tokens` | WRM | Cron | Mỗi 30 giây | Không | |
| `recovery.offer-expire` | RCV | Cron | Mỗi 1 phút | Có | Áp dụng hành động mặc định đã duyệt |
| `ttm.snapshot` | TTM | Cron | Hằng giờ (đề xuất) | Có | Phase 5 (MOD-20) |
| `simulation.run` | TWN | Lệnh | Theo yêu cầu | Có | Ghi schema `sim` bằng role `vticket_sim` |
| `lab.run` | LAB | Lệnh | Theo yêu cầu | Có | Chỉ ở `perf-lab`/`local` |
| `ops.invariant-check` | OPS | Cron | Mỗi 1 phút | Không | Đếm vi phạm INV-001, INV-002, INV-004 qua view chỉ-đọc → metric `vticket_invariant_violations_total` |
| `ops.prune-jobs` | OPS | Cron | Hằng ngày | Không | Xóa job kết thúc quá retention (`SUCCEEDED`/`CANCELLED` 7 ngày, `DEAD` 30 ngày) — đã cài 21/12/2026 (`prune-jobs.ts`) |
| `identity.maintenance` | ACC | Cron | Mỗi 1 phút | Không | Hết hạn phê duyệt (BR-ACC-055), chuyển quyền sở hữu (BR-ACC-046), kết thúc break-glass (BR-ACC-031); ba việc chạy độc lập, một việc lỗi vẫn báo job lỗi để chạy lại |
| `identity.account-deletion` | ACC | Cron | Hằng ngày | Không | Ẩn danh hóa tài khoản hết thời gian chờ xóa (BR-ACC-042) |
| `ops.prune-kernel` | OPS | Cron | Hằng ngày | Không | Retention bảng kernel (`idempotency_records`, `outbox_messages` đã giao, `processed_events`) — BR-OPS-029 |
| Giao thông báo theo kênh | OPS | Event (notification mới) | Ngay, sau commit (qua outbox) | Có (Operator gửi lại có giới hạn) | Retry tự động tối đa 3 lần, backoff 30 giây / 2 phút / 10 phút (đề xuất, BR-OPS-035); hết lượt → `FAILED` + `notification.delivery.failed`; không bao giờ chặn giao dịch nghiệp vụ (BR-OPS-038). Tên queue chốt tại MOD-14 |
| `ops.prune-notifications` | OPS | Cron | Hằng ngày | Không | Xóa notification quá `expires_at` (đề xuất 180 ngày) |
| `ops.maintenance-tick` | OPS | Cron singleton | Mỗi 15 giây | Không | Chuyển cửa sổ bảo trì `SCHEDULED → ACTIVE → ...`; không bắt đầu nếu có sales phase đang mở |

## 6. Mở rộng ngang

| Thành phần | Cách scale | Điều kiện đúng-sai | Giới hạn đã biết |
|---|---|---|---|
| `api` | `docker compose up --scale api=N`, proxy round-robin | Stateless (BR-OPS-020); JWT xác minh cục bộ; WS fan-out qua NOTIFY/Redis | WS cần sticky session nếu dùng Socket.IO long-polling fallback → đề xuất chỉ dùng transport WebSocket |
| Job / relay (trong `api`, ADR-018 Proposed) | Theo số replica `api`; tách `worker` khi đạt điều kiện ADR-018 | `SKIP LOCKED`, cron singleton bằng `pg_try_advisory_lock` | Outbox relay: một relay chủ động (advisory lock); các replica khác chỉ chạy job |
| `postgres` | Dọc (CPU/RAM/IOPS) → read replica (khi số đo cần) | Ghi luôn vào primary | Nút thắt chính dự kiến; một ghế bị 10.000 người cùng giữ (mục tiêu nghiên cứu) là tranh chấp trên **một dòng** — scale ngang API không giúp, chỉ Waiting Room giảm tải |
| `web` | Static, có thể đặt CDN | — | — |

Công thức kiểm tra kết nối: `(N_api + M_worker [= 0 khi chưa tách, ADR-018]) × DB_POOL_SIZE + kết nối trực tiếp (relay, scheduler, migrate) ≤ PgBouncer default_pool_size` (hoặc `max_connections − 10` khi không có PgBouncer).

Kế hoạch đo và số liệu: [scalability.md](../08-system-design/scalability.md), [performance-testing.md](../14-testing/performance-testing.md), [MOD-13](../06-modules/13-performance-laboratory/README.md).

## 7. Định cỡ tài nguyên ban đầu (đề xuất, chưa đo)

| Môi trường | Host | Ghi chú |
|---|---|---|
| local | Máy developer, ≥ 8 GB RAM cho Docker | Observability bật tùy chọn |
| perf-lab | Một máy riêng, cấu hình ghi vào mọi báo cáo benchmark | Không chạy chung host với demo |
| demo | 1 VM 4 vCPU / 8 GB RAM / SSD (đề xuất khởi điểm) | Điều chỉnh sau benchmark |

## 8. Quyết định còn mở

| Chủ đề | Phương án | Liên quan |
|---|---|---|
| Redis | Có/không, dùng cho gì | [ADR-008](../18-decisions/ADR-008-redis-usage.md), PoC-01 |
| Job library | Proposed (ADR-018): không dùng — scheduler trong process + advisory lock + `SKIP LOCKED`; pg-boss/BullMQ là đường nâng cấp theo số đo | ADR-018, ADR-008 |
| Nơi host demo | VM tự quản vs PaaS | Trước milestone M5 ([milestones](../17-planning/milestones.md)) |
| Reverse proxy | Accepted (ADR-022): dùng lại nginx của frontend, không thêm service; DM-OPEN-08 đã đóng 21/12/2026 theo ADR-022 | Phase 1 |
| Object storage local | MinIO (đề xuất) vs dịch vụ S3-compatible khác | Phase 1 |
| Kênh push | Web Push thật vs chỉ adapter mô phỏng | Phase 5 |

## 9. Hạ tầng Notification Center và cấu hình vận hành (MOD-14)

Đây là hai chức năng dùng chung MOD-14 sở hữu theo đặc tả v2 ([spec-v2-mapping §4](../04-requirements/spec-v2-mapping.md#4-chức-năng-dùng-chung-mục-v-của-đặc-tả)); thiết kế chi tiết: [technical-design MOD-14 §10–§11](../06-modules/14-infrastructure-devops/technical-design.md#10-notification-center-feat-ops-026029).

| Thành phần | Bảng (schema `ops`) | Hạ tầng | Phase |
|---|---|---|---|
| Notification Center (FEAT-OPS-026..029) | `notification_templates`, `notifications`, `notification_deliveries` | Dispatcher trong process `api` (Proposed, ADR-018; chỉ chạy trong `worker` khi đã tách) tiêu thụ domain event qua outbox (idempotent theo `processed_events`); in-app qua WS `notification.created`; email qua SMTP sink (Mailpit) ở mọi môi trường dự án; SMS và push là adapter **mô phỏng**; tùy chọn nhận thông báo đọc từ `notification_preferences` của MOD-01 | In-app + email Phase 1; retry/gửi lại, sửa template Phase 2; SMS/push mô phỏng Phase 5 |
| Feature flags (FEAT-OPS-022) | `feature_flags` | `ConfigService` của shared kernel, cache trong process TTL 5 giây, làm mới sớm qua `ops.feature_flag.changed`; flag **không bao giờ** tắt kiểm soát đúng-sai (khóa ghế, idempotency, kiểm quyền, invariant — BR-OPS-030) | Phase 2 |
| Maintenance mode (FEAT-OPS-023) | `maintenance_windows` | Exclusion constraint chống chồng lấn; không chồng sales phase đang mở (BR-OPS-031); khi `ACTIVE` middleware trả 503 + `Retry-After`, WS `system.maintenance_changed` | Phase 2 |
| System limits (FEAT-OPS-024) | `system_limits` | Trần/sàn cấp nền tảng trong khoảng `[min, max]` của registry, chỉ Super Admin sửa; policy sự kiện/tổ chức không vượt trần (BR-OPS-032) — ví dụ tối đa 6 vé/đơn là trần | Phase 2 |

Màn hình vận hành nằm dưới `/ops/system/...` của Operations Center (route cũ `/ops/system-health`, `/ops/jobs` đã bỏ).

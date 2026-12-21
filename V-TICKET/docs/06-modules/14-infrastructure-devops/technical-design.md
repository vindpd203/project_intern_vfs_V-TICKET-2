# MOD-14 OPS — Technical Design

> Phân biệt rõ: **Đã chốt** (có ADR Accepted hoặc baseline mindmap không tranh cãi) và **Đề xuất** (chờ PoC/ADR). [Compose](../../../docker-compose.yml) và [CI](../../../../.github/workflows/ci.yml) đã có một phần. Job nền (chạy trong process `api` — Proposed, ADR-018), migration và monitoring vẫn là thiết kế.

## 1. Problem

V-TICKET là modular monolith (ADR-001) chạy trên một máy cho benchmark (R07), nhưng phải: hết hạn hold 5 phút đúng giờ, không mất event thanh toán, quan sát được đợt mở bán với mục tiêu nghiên cứu 200.000 người truy cập, và khôi phục được sổ cái. Đặc tả v2 bổ sung: thông báo đa kênh cho mọi module nghiệp vụ (Notification Center), cấu hình vận hành thay đổi được khi chạy (feature flag, giới hạn hệ thống, chế độ bảo trì), cổng vào có rate limit, object storage, và đo thời gian phục hồi. Thêm thành phần hạ tầng (Redis, broker, Kubernetes) làm tăng rủi ro R01 (phạm vi quá lớn).

## 2. Proposed solution (tóm tắt)

| Mảng | Giải pháp | Trạng thái |
|---|---|---|
| Đóng gói | 1 image backend (entrypoint `api`; `worker` chỉ khi tách — Proposed, ADR-018), 1 image frontend Nginx; Docker Compose có profile | Đã chốt (baseline mindmap: Docker Compose) |
| CI/CD | GitHub Actions; GHCR; GitHub Environments cho phê duyệt | Đã chốt (baseline: GitHub Actions); GHCR là đề xuất |
| Migration | Migration có phiên bản + SQL thủ công cho constraint invariant; expand/contract | Runner SQL tự viết, file `NNNN_ten.sql` + `schema_migrations` (ADR-015, ADR-022 Accepted; có code từ Sprint 1); expand/contract là đề xuất |
| Job queue | Không thư viện queue: scheduler trong process `api`, `pg_try_advisory_lock` + `FOR UPDATE SKIP LOCKED` | **Proposed** (ADR-018); pg-boss/BullMQ chỉ xem lại theo số đo (BullMQ chờ ADR-008) |
| Message transport | Transactional Outbox + relay polling/`LISTEN` | Đề xuất (ADR-007 Proposed) |
| Cache | In-process LRU cho dữ liệu bất biến + ETag; Redis tùy PoC-01 | Đề xuất (ADR-008) |
| Observability | OpenTelemetry SDK → Collector → Prometheus/Loki/Tempo → Grafana + Alertmanager | Đề xuất |
| Backup | Base backup + WAL archiving (pgBackRest hoặc WAL-G) lên S3-compatible | Đề xuất; công cụ mở |
| Scale | `--scale` replica sau reverse proxy, PgBouncer, WS fan-out qua `LISTEN/NOTIFY` hoặc Redis | Đề xuất, sau benchmark |
| Edge | Reverse proxy (Caddy hoặc Nginx) làm TLS, định tuyến, cân bằng tải; rate limit 2 tầng (proxy theo IP + ứng dụng theo user/route) | Đề xuất; chọn proxy còn mở |
| Object storage | Port `ObjectStorage` + adapter S3-compatible (MinIO trên Compose), presigned URL | Đề xuất |
| Notification Center | Dispatcher tiêu thụ domain event qua `processed_events`; ghi `notifications` + `notification_deliveries` trong một transaction; job giao theo kênh qua adapter | Đề xuất (dựa trên ADR-007 Proposed) |
| Kênh gửi | In-app (DB + WS `notification.created`); email qua SMTP sink (Mailpit) ở local/staging; SMS và push **mô phỏng** | Đề xuất; Web Push thật là quyết định mở |
| Cấu hình vận hành | Bảng `feature_flags`, `system_limits`, `maintenance_windows`; cache trong process TTL 5 giây + làm mới theo event `ops.*.changed` | Đề xuất |
| Bảo trì | Middleware toàn cục đọc trạng thái cửa sổ `ACTIVE` → `503 OPS_MAINTENANCE_MODE` (trừ allowlist route) | Đề xuất |
| DR | Bảng `recovery_runs` ghi thời điểm bắt đầu/kết thúc mỗi lần khôi phục để tính RTO thực tế | Đề xuất (bảng mới, chưa có trong domain-model) |

Chi tiết cấu hình: [infrastructure.md](../../16-devops/infrastructure.md), [docker.md](../../16-devops/docker.md), [ci-cd.md](../../16-devops/ci-cd.md), [deployment.md](../../16-devops/deployment.md), [monitoring.md](../../16-devops/monitoring.md), [backup-recovery.md](../../16-devops/backup-recovery.md).

## 3. Alternatives và trade-offs

| Quyết định | Phương án A (đề xuất) | Phương án B | Lý do nghiêng về A |
|---|---|---|---|
| Job queue | Không thư viện queue, scheduler trong `api` (Proposed, ADR-018; trước đây đề xuất pg-boss) | BullMQ trên Redis | Enqueue **cùng transaction** với tạo hold → không có hold mà thiếu job hết hạn; không thêm hạ tầng. Đổi lại: throughput thấp hơn Redis — cần đo trong PoC-01 với tải mở bán |
| Event transport | Outbox + relay trong process `api` (Proposed, ADR-018) | Kafka/RabbitMQ | Một máy, một deployable; broker thêm vận hành và vẫn cần outbox để đảm bảo atomic |
| WS fan-out | PostgreSQL `LISTEN/NOTIFY` | Redis pub/sub / Socket.IO Redis adapter | Không thêm Redis; giới hạn payload 8000 byte → chỉ gửi delta `{seatId, status, version}` theo lô. Nếu PoC-01 cho thấy NOTIFY nghẽn ở tải mục tiêu → B |
| Orchestration | Docker Compose | Kubernetes | Phù hợp quy mô nhóm và benchmark một máy (R07); K8s nằm ngoài phạm vi |
| Observability | Tự host Grafana stack (local dùng image all-in-one `grafana/otel-lgtm`) | SaaS APM | Không phụ thuộc tài khoản trả phí; dữ liệu nằm cục bộ |
| Backup | WAL archiving (PITR) | `pg_dump` định kỳ | RPO phút thay vì ngày; `pg_dump` vẫn dùng cho staging |

## 4. Architecture

```mermaid
flowchart TB
    subgraph HOST["Docker host (một máy)"]
        PX["Reverse proxy (Caddy hoặc Nginx)"]
        WEB["web (Nginx, SPA tĩnh)"]
        API["api x N"]
        WRK["worker x M (tùy chọn, chỉ khi tách — ADR-018): jobs, outbox relay, scheduler"]
        PGB["PgBouncer"]
        PG[("PostgreSQL: schema vận hành theo context, kernel, ops, sim, lab")]
        RD[("Redis - optional")]
        subgraph OBS["observability profile"]
            OC["OTel Collector"]
            PR["Prometheus + Alertmanager"]
            LK["Loki"]
            TP["Tempo"]
            GF["Grafana"]
        end
    end
    OS[("Object storage S3-compatible (MinIO): backup, WAL, ảnh, file xuất, vé PDF")]
    SINK["SMTP sink (Mailpit) + adapter SMS/push mô phỏng"]
    PX --> WEB
    PX --> API
    API --> PGB
    WRK --> PGB
    PGB --> PG
    API -.-> RD
    WRK -.-> RD
    API --> OC
    WRK --> OC
    OC --> PR
    OC --> LK
    OC --> TP
    PR --> GF
    LK --> GF
    TP --> GF
    PG --> OS
    API -->|"presigned URL"| OS
    WRK -->|"job giao thông báo"| SINK
```

## 5. Concurrency, transaction, error handling

| Chủ đề | Thiết kế |
|---|---|
| Lấy job | `SELECT ... FOR UPDATE SKIP LOCKED` → nhiều instance chạy job không tranh cùng việc |
| Lease | `lease_expires_at`; reaper mỗi 15 giây |
| Cron singleton | Singleton key của thư viện hoặc `pg_try_advisory_lock(hash(queue))` |
| Transaction | Enqueue trong transaction nghiệp vụ; outbox ghi cùng transaction (ADR-007) |
| Handler độc (poison message) | Relay chuyển message lỗi quá N lần thành job DEAD để không chặn dòng |
| Error handling | Lỗi hạ tầng → problem+json `OPS_*`; không lộ stack/hostname ra client |

## 6. Security

- Secret qua GitHub Secrets (CI) và Docker secrets/`env_file` quyền 600 (host); không bake vào image.
- DB roles tối thiểu ([data-model §5](data-model.md#5-db-roles-đề-xuất-tạo-bằng-migration)); `/metrics`, health không công khai.
- Quyền hạ tầng tách khỏi RBAC ([roles-permissions §4](roles-permissions.md#4-quyền-hạ-tầng-ngoài-rbac-ứng-dụng)); chi tiết: [security-overview.md](../../15-security/security-overview.md).

## 7. Performance và scalability

- Mục tiêu 50.000 người dùng đồng thời / 200.000 truy cập là **mục tiêu nghiên cứu, chưa đo**. MOD-14 cung cấp môi trường perf-lab và metric; MOD-13 sở hữu kế hoạch đo.
- Nút thắt dự kiến theo thứ tự cần đo: kết nối DB (PgBouncer), khóa dòng `performance_seats` khi 10.000 người cùng giữ một ghế, WS fan-out, outbox throughput.
- Overhead observability (tracing sampling) phải được đo trong perf-lab trước khi bật 100 %.

## 8. Patterns và SOLID

| Pattern | Áp dụng |
|---|---|
| Transactional Outbox | Message queue (FEAT-OPS-006) |
| Competing Consumers | Worker `SKIP LOCKED` |
| Health Endpoint Monitoring | Live/ready tách biệt |
| Retry + Dead Letter Channel | Job runtime |
| Port/Adapter | `JobQueue`, `CacheStore`, `EventBus` là interface trong shared kernel; adapter in-process (mặc định, Proposed ADR-018) hoặc pg-boss/BullMQ (đường nâng cấp), in-process/Redis, NOTIFY/Redis thay được mà không sửa module nghiệp vụ (DIP) — điều kiện để hoãn ADR-008 mà không chặn Phase 1–2 |
| Open/Closed | Thêm queue mới = đăng ký vào registry, không sửa runtime |
| Port/Adapter (kênh thông báo, storage) | `NotificationChannel` (EMAIL/SMS/PUSH), `ObjectStorage`; adapter mô phỏng ở local/test, adapter thật thay vào mà không sửa dispatcher |
| Registry | Module nghiệp vụ đăng ký template + resolver người nhận + danh sách biến cho phép; dispatcher không biết nghiệp vụ (OCP) |
| Idempotent Consumer | Dispatcher ghi `processed_events` + `dedupe_key` duy nhất trên `notifications` |

## 9. Observability của chính module

Metric `vticket_job_*`, `vticket_outbox_*`, heartbeat worker; dashboard "Jobs & Outbox". Danh mục: [monitoring.md](../../16-devops/monitoring.md).

Bổ sung theo đặc tả v2: metric `vticket_notification_*` (tạo, giao theo kênh/trạng thái, gửi lại), `vticket_rate_limited_total`, `vticket_maintenance_active`, `vticket_recovery_duration_seconds`; dashboard "Notifications" và "Operations Dashboard" (SCR-OPS-004). Ngưỡng cảnh báo cụ thể chưa chốt — sẽ đặt sau khi có số đo từ perf-lab.

## 10. Notification Center (FEAT-OPS-026..029)

```mermaid
flowchart LR
    BM["Module nghiệp vụ: transaction + outbox"] --> RL["Outbox relay"]
    RL --> DP["Notification Dispatcher"]
    DP -->|"processed_events"| DB[("notifications, notification_deliveries")]
    DP -->|"đọc template ACTIVE, resolver, preferences"| REG["Registry template + resolver"]
    DB --> WS["WS notification.created"]
    DB --> JOB["Job giao theo kênh"]
    JOB --> EM["Adapter EMAIL: SMTP sink"]
    JOB --> SM["Adapter SMS mô phỏng"]
    JOB --> PU["Adapter PUSH mô phỏng"]
    JOB -->|"hết lượt retry"| FL["notification.delivery.failed"]
```

| Chủ đề | Thiết kế | Trạng thái |
|---|---|---|
| Nhận event | Consumer idempotent: `(consumer, event_id)` trong `processed_events`; `dedupe_key` duy nhất trên `notifications` (BR-OPS-034) | Đề xuất |
| Người nhận | Resolver do module nguồn cung cấp qua service interface chỉ đọc (MOD-01 địa chỉ/preferences, MOD-09 chủ vé, MOD-02 người quan tâm mở bán) | Đề xuất; interface cần module nguồn xác nhận |
| Tùy chọn | Đọc `notification_preferences` (MOD-01); loại bắt buộc (`PAYMENT_SUCCEEDED`, `TICKET_ISSUED`, `REFUND`, `EVENT_CHANGED`, `TICKET_TRANSFER`, `ACCOUNT`) luôn có in-app và email, không tắt được; `SALE_OPENING` chỉ gửi khi opt-in (BR-OPS-034) | Đề xuất |
| Render | Template version `ACTIVE`, chỉ biến trong allowlist; render lỗi → delivery `FAILED` với mã `OPS_TEMPLATE_RENDER_FAILED`, in-app dùng tiêu đề dự phòng của loại thông báo (EC-OPS-020) | Đề xuất |
| Giao | Job theo kênh, retry lũy thừa; hết lượt → `FAILED` + event `notification.delivery.failed`; Operator gửi lại có giới hạn (BR-OPS-035) | Đề xuất |
| Thông báo hàng loạt | Hủy/hoãn sự kiện sinh nhiều người nhận → chia lô job, không một transaction lớn (BR-OPS-038) | Đề xuất; kích thước lô chưa đo |
| Không chặn nghiệp vụ | Lỗi thông báo không bao giờ rollback giữ ghế/thanh toán/phát hành vé — dispatcher chạy sau commit | Đã chốt theo ADR-007 (outbox) — nguyên tắc |

## 11. Cấu hình vận hành (FEAT-OPS-022..024)

| Chủ đề | Thiết kế | Trạng thái |
|---|---|---|
| Đọc | `ConfigService` trong shared kernel, cache trong process TTL 5 giây; event `ops.feature_flag.changed` / `ops.system_limit.changed` làm mới sớm | Đề xuất |
| Ghi | Optimistic lock theo `version` (`OPS_VERSION_CONFLICT`), bắt buộc lý do, audit qua AuditService; `system_limits` chỉ Super Admin | Đề xuất |
| Giới hạn an toàn | Registry khai báo khoảng hợp lệ của từng `limitKey` (`OPS_LIMIT_OUT_OF_RANGE`); không giới hạn nào được nới vượt invariant (ví dụ tối đa 6 vé/đơn là trần) | Đề xuất |
| Lỗi đọc DB | Dùng giá trị cache cuối; nếu chưa từng tải → mặc định an toàn trong registry | Đề xuất |
| Bảo trì | Cửa sổ có exclusion constraint chống chồng lấn; kiểm tra lịch mở bán của MOD-02 trước khi lên lịch; khi `ACTIVE`: middleware trả 503 + header `Retry-After`, broadcast WS `system.maintenance_changed`, phát `ops.maintenance_window.started` | Đề xuất |

## 12. Edge, rate limit và quản trị (FEAT-OPS-016, 019, 020)

- Proxy: TLS, định tuyến `/api`, `/ws`, SPA; chặn `/metrics` và health chi tiết từ Internet; rate limit thô theo IP ở proxy.
- Ứng dụng: rate limit theo nhóm route × khóa (`userId` hoặc IP băm) (BR-OPS-027); Phase 2 đếm in-process theo replica, Phase 5 dùng bucket tập trung trên PostgreSQL hoặc Redis tùy ADR-008 — ngưỡng cụ thể đọc từ `system_limits`, giá trị khởi đầu là **đề xuất**, chưa đo. Vượt ngưỡng → `429 OPS_RATE_LIMITED` + `Retry-After`.
- Route `/api/v1/admin/**` và `/api/v1/ops/**`: yêu cầu claim MFA từ MOD-01 (FEAT-ACC-008, `OPS_ADMIN_MFA_REQUIRED`) và tùy chọn allowlist mạng (`OPS_ADMIN_NETWORK_DENIED`).

## 13. Object storage (FEAT-OPS-017)

- Port `ObjectStorage { putPresigned, getPresigned, delete }`; bucket `media` (ảnh công khai qua proxy), `private` (vé PDF, tệp đính kèm, file xuất — chỉ presigned URL TTL ≤ 900 giây), `backup` (credential riêng) (BR-OPS-025).
- Bản backup dùng object lock/retention khi công cụ hỗ trợ (BR-OPS-041). Lỗi storage → `503 OPS_STORAGE_UNAVAILABLE`, không ảnh hưởng luồng nghiệp vụ lõi.

## 14. DR và đo thời gian phục hồi (FEAT-OPS-025)

- Mỗi lần diễn tập/khôi phục thật ghi `recovery_runs` (RUNNING → VERIFYING → SUCCEEDED/FAILED) qua CLI của đội kỹ thuật; theo BR-OPS-033, RTO = `verified_at − detected_at` với drill hoặc `traffic_switched_at − detected_at` khi khôi phục thật. RPO = `detected_at` trừ thời điểm commit cuối thực sự khôi phục được. Thiếu mốc thì chưa thể xác nhận đạt.
- Bước VERIFYING chạy job kiểm tra invariant (INV-001, INV-004) như FEAT-OPS-014. Ops Center chỉ đọc (API-OPS-029, SCR-OPS-006).
- Mục tiêu RTO/RPO là **mục tiêu nghiên cứu**, chưa có số đo.

## 15. Phân pha

| Phase | Phạm vi MOD-14 |
|---|---|
| Phase 1 (cơ bản) | Compose, CI cơ bản, migration, kernel tables (`domain_events`, outbox, `audit_logs`, `idempotency_records`), outbox relay, job runtime, log tập trung, health check, proxy + TLS, bucket `media`, guard quyền quản trị + audit, thông báo in-app + email qua SMTP sink, template seed, inbox cho Organizer |
| Phase 2 | Metric, cảnh báo P1, `pg_dump` staging, cache in-process + ETag, rà soát index, E2E + deploy staging, bucket `private`, Operations Dashboard, rate limit in-process, feature flag, bảo trì, giới hạn hệ thống, retry/gửi lại thông báo, chỉnh sửa template, inbox Customer Portal |
| Phase 3–4 | Không thêm năng lực hạ tầng mới; bổ sung loại thông báo theo danh mục FEAT-OPS-027 khi module nguồn sẵn sàng |
| Phase 5 (hoàn thiện) | Tracing, restore + PITR, `recovery_runs`/RTO, scale ngang + cân bằng tải, Redis nếu ADR-008 chấp nhận, MFA bắt buộc + allowlist, rotate secret, alerting đầy đủ, SMS/push mô phỏng, bucket `backup` object lock |

Phase của từng FEAT là nguồn chính tại [features.md](features.md); bảng trên chỉ tóm tắt.

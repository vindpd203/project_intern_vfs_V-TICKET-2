# MOD-14 — Infrastructure & DevOps (Hạ tầng & Vận hành kỹ thuật)

| Thuộc tính | Giá trị |
|---|---|
| Module ID | MOD-14 |
| Mã | `OPS` |
| Tên EN / VN | Infrastructure & DevOps / Hạ tầng, giám sát và vận hành hệ thống |
| Nhóm | F. Kiểm thử & vận hành |
| Bounded context | Platform — hạ tầng, job, observability, cấu hình vận hành, Notification Center; **không chứa nghiệp vụ** bán vé/thanh toán ([domain-model §1](../../08-system-design/domain-model.md)) |
| Role (đặc tả v2) | Operator, Admin, Super Admin và đội ngũ kỹ thuật được phân quyền; mọi người dùng đã đăng nhập dùng hộp thư thông báo của chính mình |
| Nguồn đặc tả | [product-specification-v2.md](../../04-requirements/product-specification-v2.md) mục M14 (14.1–14.5) và §V.1 Notification Center; quyết định ràng buộc: [spec-v2-mapping.md](../../04-requirements/spec-v2-mapping.md). Mindmap gốc (đánh số cũ) M20 |
| Phase | Phase 1 (cơ bản: Compose, CI, migration, kernel tables, job, log, health, thông báo in-app/email) → Phase 5 (hoàn thiện: tracing, PITR, DR/RTO, scale ngang) — chi tiết từng FEAT tại [features.md](features.md) |
| Trạng thái thực tế | In Progress — Docker Compose và CI ở a73d047. Sprint 1 lát cắt dọc (21/12/2026, chưa commit, CI GitHub chưa chạy): migration runner + service `migrate`, config Zod, API-OPS-001/002, `X-Request-Id` + log JSON, `withTransaction`. [CI/CD](../../16-devops/ci-cd.md) ghi kết quả từng job. Outbox, job, metrics chưa có. |

## 1. Mô tả

MOD-14 cung cấp **nền tảng chạy** cho 19 module còn lại: môi trường, container, pipeline CI/CD, chiến lược migration, cache, hàng đợi thông điệp, background job, logging/metrics/tracing, health check, cảnh báo, sao lưu/khôi phục và mở rộng ngang. Theo đặc tả v2, module còn sở hữu: reverse proxy/rate limit, object storage, bảng kernel dùng chung, cấu hình vận hành (`feature_flags`, `system_limits`, `maintenance_windows`), theo dõi thời gian phục hồi (`recovery_runs`, đề xuất) và **Notification Center** (`notification_templates`, `notifications`, `notification_deliveries`) — kênh in-app, email, SMS mô phỏng, push. Module nghiệp vụ chỉ phát domain event và cung cấp template; tùy chọn nhận thông báo (`notification_preferences`) thuộc MOD-01.

## 2. Mục tiêu nghiệp vụ và vấn đề giải quyết

| Vấn đề của V-TICKET | Đóng góp của MOD-14 |
|---|---|
| Tải đột biến khi mở bán (mục tiêu nghiên cứu: 200.000 người truy cập, 50.000 đồng thời — **chưa đạt, chưa đo**) | Mở rộng ngang API/worker, connection pooling, metric hàng đợi để phát hiện quá tải sớm (FEAT-OPS-015, FEAT-OPS-009) |
| Hold 5 phút phải hết hạn đúng giờ, kể cả khi process khởi động lại | Job trong process API với advisory lock và `SKIP LOCKED`; hết hạn lười khi đọc (FEAT-OPS-007, Proposed ADR-018) |
| Giao dịch dở dang khó truy vết | Correlation id xuyên HTTP → outbox → job; tracing (FEAT-OPS-008, FEAT-OPS-010) |
| Bán trùng ghế (R02), thanh toán trùng (R03) | Cảnh báo P1 khi job kiểm tra invariant phát hiện vi phạm INV-001/INV-004 (FEAT-OPS-012) |
| Mất dữ liệu sổ cái/vé | Backup PITR, diễn tập khôi phục có kiểm tra invariant (FEAT-OPS-013, FEAT-OPS-014) |
| Benchmark trên một máy (R07) | Môi trường perf-lab tách biệt, cấu hình máy được ghi lại (FEAT-OPS-001) |
| Khách cần biết lúc mở bán, đến lượt, hold sắp hết, thanh toán/vé/hoàn tiền/chuyển nhượng | Notification Center theo domain event, đa kênh, có gửi lại (FEAT-OPS-026..029) |
| Cần tắt nhanh tính năng phụ, điều chỉnh giới hạn, bảo trì an toàn mà không deploy | Feature flag, system limits, maintenance mode (FEAT-OPS-022..024) |
| Bot/script làm quá tải cổng vào | Reverse proxy + rate limit (FEAT-OPS-016, FEAT-OPS-019) |

## 3. Đối tượng sử dụng

| Nhóm | Mặt phẳng truy cập | Ghi chú |
|---|---|---|
| Đội kỹ thuật/hạ tầng (`developer`, `infra-admin`, `on-call`, `ci-bot`) | **Ngoài RBAC ứng dụng** — GitHub, registry, host, database, Grafana | Không phải ROLE-NN; xem [roles-permissions.md §4](roles-permissions.md#4-quyền-hạ-tầng-ngoài-rbac-ứng-dụng) |
| ROLE-07 Operator | Operations Center (`/ops/system/...`) | Sức khỏe hệ thống, dashboard, job, nhật ký giao thông báo + gửi lại, lịch sử phục hồi; xem cấu hình vận hành chỉ đọc |
| ROLE-09 Admin, ROLE-10 Super Admin | Admin Portal (`/admin/system/...`, `/admin/notifications`) + Operations Center | Feature flag, bảo trì, template thông báo; `system_limits` chỉ Super Admin; Super Admin thêm retry job có điều kiện |
| Mọi người dùng đã đăng nhập (ROLE-02..10) | Customer Portal `/me/notifications` và chuông thông báo ở mọi portal | Chỉ thông báo của chính mình (PERM-OPS-010, PERM-OPS-011) |

Quyền hạ tầng **không** cấp quyền nghiệp vụ và ngược lại: một Admin của ứng dụng không có quyền vào database; một `infra-admin` không có quyền duyệt hoàn tiền.

## 4. Chức năng chính

| FEAT | Chức năng | Tài liệu nền tảng chi tiết |
|---|---|---|
| FEAT-OPS-001 | Environment Management | [environments.md](../../16-devops/environments.md) |
| FEAT-OPS-002 | Docker (containerization) | [docker.md](../../16-devops/docker.md) |
| FEAT-OPS-003 | CI/CD | [ci-cd.md](../../16-devops/ci-cd.md), [deployment.md](../../16-devops/deployment.md) |
| FEAT-OPS-004 | Database Migration Strategy | [deployment.md §4](../../16-devops/deployment.md#4-chính-sách-migration) |
| FEAT-OPS-005 | Cache Strategy (hạ tầng cache) | [caching-strategy.md](../../08-system-design/caching-strategy.md), [infrastructure.md](../../16-devops/infrastructure.md) |
| FEAT-OPS-006 | Message Queue (outbox relay + bus nội bộ) | [infrastructure.md](../../16-devops/infrastructure.md), [event-driven-design.md](../../08-system-design/event-driven-design.md) |
| FEAT-OPS-007 | Background Jobs | [infrastructure.md §5](../../16-devops/infrastructure.md#5-background-jobs) |
| FEAT-OPS-008 | Logging | [monitoring.md §2](../../16-devops/monitoring.md#2-logging) |
| FEAT-OPS-009 | Metrics | [monitoring.md §3](../../16-devops/monitoring.md#3-metrics) |
| FEAT-OPS-010 | Tracing | [monitoring.md §4](../../16-devops/monitoring.md#4-tracing) |
| FEAT-OPS-011 | Health Check | [monitoring.md §5](../../16-devops/monitoring.md#5-health-check) |
| FEAT-OPS-012 | Alerting | [monitoring.md §6](../../16-devops/monitoring.md#6-alert-rules) |
| FEAT-OPS-013 | Backup | [backup-recovery.md](../../16-devops/backup-recovery.md) |
| FEAT-OPS-014 | Restore | [backup-recovery.md](../../16-devops/backup-recovery.md) |
| FEAT-OPS-015 | Horizontal Scaling | [infrastructure.md §6](../../16-devops/infrastructure.md#6-mở-rộng-ngang), [scalability.md](../../08-system-design/scalability.md) |
| FEAT-OPS-016 | Reverse Proxy, Load Balancer & API Gateway | [technical-design §12](technical-design.md#12-edge-rate-limit-và-quản-trị-feat-ops-016-019-020) |
| FEAT-OPS-017 | Object Storage | [technical-design §13](technical-design.md#13-object-storage-feat-ops-017) |
| FEAT-OPS-018 | Operations Dashboard | [ui-ux.md](ui-ux.md) SCR-OPS-004 |
| FEAT-OPS-019 | Rate Limiting | [validations.md §5](validations.md) |
| FEAT-OPS-020 | Administrative Access Control | [roles-permissions.md](roles-permissions.md) |
| FEAT-OPS-021 | Shared Kernel Platform Tables | [data-model.md](data-model.md) |
| FEAT-OPS-022 | Feature Flags | [technical-design §11](technical-design.md#11-cấu-hình-vận-hành-feat-ops-022024) |
| FEAT-OPS-023 | Maintenance Mode | [state-machine.md](state-machine.md) |
| FEAT-OPS-024 | System Limits | [data-model.md](data-model.md) |
| FEAT-OPS-025 | Disaster Recovery Plan & Recovery Time Tracking | [technical-design §14](technical-design.md#14-dr-và-đo-thời-gian-phục-hồi-feat-ops-025) |
| FEAT-OPS-026 | Notification Channels & Delivery | [technical-design §10](technical-design.md#10-notification-center-feat-ops-026029) |
| FEAT-OPS-027 | Event-driven Notification Dispatch | [features.md](features.md) (danh mục loại thông báo) |
| FEAT-OPS-028 | Notification Template Management | [ui-ux.md](ui-ux.md) SCR-OPS-010, SCR-OPS-011 |
| FEAT-OPS-029 | Notification Inbox | [ui-ux.md](ui-ux.md) SCR-OPS-012 |

Tài liệu module tập trung vào **năng lực và yêu cầu**; cấu hình, tên service, stage pipeline, ngưỡng cảnh báo cụ thể nằm ở nhóm [16-devops](../../16-devops/) và không lặp lại ở đây.

## 5. Phạm vi

| Trong phạm vi | Ngoài phạm vi |
|---|---|
| Docker Compose cho local, test, staging/perf-lab, demo | Kubernetes, service mesh, multi-region |
| Notification Center: in-app, email qua SMTP sink, SMS/push **mô phỏng** | Gửi SMS/email/push tới người thật qua nhà cung cấp thương mại |
| Feature flag bật/tắt tính năng | Thử nghiệm A/B, phân đoạn người dùng theo % |
| GitHub Actions CI/CD, GHCR | Hệ thống CD riêng (ArgoCD, Spinnaker) |
| Migration có phiên bản + quy trình expand/contract | Công cụ migration thứ hai song song |
| Hạ tầng cache/queue/job; job **runtime** | Logic nghiệp vụ trong job (thuộc module sở hữu: BKG hết hạn hold, PAY hoàn tiền…) |
| Observability tự host (OpenTelemetry, Prometheus, Loki, Tempo, Grafana) — đề xuất | APM thương mại trả phí |
| Backup PostgreSQL + diễn tập khôi phục | Backup dữ liệu Redis (không chứa nguồn sự thật) |
| Môi trường demo cao nhất | Production thương mại thật với khách hàng thật |

## 6. Input / Output

| Input | Output |
|---|---|
| Mã nguồn `V-TICKET/Backend`, `V-TICKET/Frontend` (khi có), thư mục migration | Docker image gắn tag theo git SHA, stack Compose theo môi trường |
| Biến môi trường + secret | Ứng dụng khởi động fail-fast nếu cấu hình sai |
| Job do module nghiệp vụ enqueue; message trong `outbox_messages` | Job được thực thi at-least-once; event được giao tới handler/WebSocket |
| Log, metric, span từ API/worker | Dashboard, cảnh báo, truy vết theo correlation id |
| WAL + base backup PostgreSQL | Bản khôi phục PITR đã kiểm chứng |

## 7. Phụ thuộc

- Upstream: hạ tầng bên ngoài (GitHub, GHCR, host Docker, object storage S3-compatible, SMTP sink). Phần hạ tầng không phụ thuộc module nghiệp vụ; Notification Center và cấu hình vận hành đọc có giới hạn từ MOD-01 (tùy chọn thông báo, MFA), MOD-02 (lịch mở bán), MOD-04 (trạng thái hold), MOD-09 (chủ vé) qua service interface và tiêu thụ domain event.
- Downstream: cả 19 module dùng runtime job, logger, metric, health, migration, thông báo, cấu hình vận hành, object storage, rate limit; MOD-09 (hỗ trợ khách) và MOD-20 dùng `notification.delivery.failed`.
- Quyết định đang chờ: [ADR-008](../../18-decisions/ADR-008-redis-usage.md) (Redis, chờ PoC-01) quyết định cache phân tán và WebSocket fan-out. Job nền theo Proposed ADR-018 (trong process API, không pg-boss). [ADR-007](../../18-decisions/ADR-007-transactional-outbox-event-log.md) (outbox).

Chi tiết: [dependencies.md](dependencies.md).

## 8. Bộ tài liệu

| File | Ghi chú |
|---|---|
| [features.md](features.md) | 29 FEAT-OPS (FEAT-OPS-001..029) + bảng ánh xạ đặc tả v2 |
| [roles-permissions.md](roles-permissions.md) | 14 PERM-OPS; hai mặt phẳng quyền: RBAC trong ứng dụng và quyền hạ tầng ngoài RBAC |
| [business-rules.md](business-rules.md) | 41 BR-OPS |
| [use-cases.md](use-cases.md) | 19 UC-OPS; actor là đội kỹ thuật, Operator, Admin, Super Admin, người dùng |
| [user-stories.md](user-stories.md) | 29 US-OPS; viết cho developer, on-call, Operator, Admin và người dùng nhận thông báo |
| [workflows.md](workflows.md) | 12 WF-OPS: CI, deploy + migration, job, outbox, cảnh báo, backup/restore, scale-out, phát/giao thông báo, bảo trì, DR, lan truyền cấu hình; liên kết WF đầu-cuối |
| [state-machine.md](state-machine.md) | Job; Deployment và Backup run; Notification Delivery, trạng thái đọc, Template Version, Maintenance Window, Recovery Run |
| [data-model.md](data-model.md) | `jobs`, `job_schedules`, DB roles, bảng Notification Center, `feature_flags`, `system_limits`, `maintenance_windows`, `recovery_runs` (đề xuất) |
| [api-specification.md](api-specification.md) | 29 API-OPS: health, metrics, job, dashboard, cấu hình vận hành, template, inbox, giao thông báo, phục hồi |
| [ui-ux.md](ui-ux.md) | 13 SCR-OPS trên Operations Center, Admin Portal, Customer Portal + danh mục dashboard Grafana |
| [validations.md](validations.md) | Biến môi trường, tham số API, quy tắc pipeline |
| [edge-cases.md](edge-cases.md) | 30 EC-OPS |
| [dependencies.md](dependencies.md) | Upstream/downstream, lan truyền lỗi |
| [test-cases.md](test-cases.md) | 80 TC-OPS dự kiến (chưa chạy) |
| [acceptance-criteria.md](acceptance-criteria.md) | 35 AC-OPS |
| [technical-design.md](technical-design.md) | Phương án, đánh đổi, đề xuất vs đã chốt |

**File bỏ qua:** `algorithms.md`, `complexity-analysis.md`, `benchmark-plan.md` — MOD-14 không nằm trong danh sách module thuật toán; benchmark hệ thống thuộc [MOD-13](../13-performance-laboratory/README.md).

## 9. Quyết định còn mở

| Chủ đề | Phương án | Phụ thuộc |
|---|---|---|
| Redis có/không | Theo PoC-01 | ADR-008 |
| Thư viện job | Không dùng thư viện: job chạy trong process API (`pg_try_advisory_lock`, `SKIP LOCKED`). Worker riêng hoặc thư viện job chỉ khi đạt trigger của ADR-018 | Proposed ADR-018 |
| WebSocket fan-out nhiều replica | PostgreSQL `LISTEN/NOTIFY` vs Redis adapter | ADR-008 |
| Nơi host môi trường demo | 1 VM chạy Docker Compose (đề xuất) vs PaaS | Trước Phase 5 |
| Công cụ backup | pgBackRest vs WAL-G | Trước Phase 5 |
| Reverse proxy | Caddy vs Nginx; API Gateway riêng chỉ khi có ADR | Phase 1 |
| Object storage local | MinIO (đề xuất) vs dịch vụ S3-compatible khác | Phase 1 |
| Kênh push | Web Push thật vs chỉ adapter mô phỏng | Phase 5 |
| Bảng `recovery_runs` | Bảng mới do MOD-14 đề xuất, chưa có trong [domain-model](../../08-system-design/domain-model.md) | Cần cập nhật tài liệu trung tâm |
| Package manager | npm vs pnpm | [technology-stack §5](../../13-engineering/technology-stack.md#5-quyết-định-còn-mở) |

## 10. Trình tự kiểm chứng theo phase

1. **Phase 1** — Đối chiếu [CI/CD](../../16-devops/ci-cd.md) với workflow ở đúng SHA. Tách kết quả build, smoke, scan và publish. Chạy TC-GEN-017/018, giữ báo cáo đã lọc. Nếu kiểm tra còn thiếu, ghi rõ chưa đạt điều kiện phát hành.
2. **Khi có outbox và worker** — Tạo sự kiện thử, dừng relay, đo từ mốc vượt ngưỡng đến lúc nhận cảnh báo. Thực hiện [TC-OPS-035 và TC-GEN-021](test-cases.md), tách cảnh báo sớm NFR-031 khỏi mức leo thang. Khởi động lại và kiểm sự kiện tồn được xử lý, không phát sinh tác động trùng.
3. **Phase 5** — Khôi phục PostgreSQL demo sang môi trường cô lập theo [runbook](../../16-devops/backup-recovery.md). Ghi mốc thực tế, kiểm invariant rồi so với NFR-014. TC-OPS-063 đánh giá lịch sử và cách tính, TC-GEN-011 đánh giá ngưỡng. Không suy RTO từ thời gian chạy lệnh restore. Không đổi traffic thật trong drill.

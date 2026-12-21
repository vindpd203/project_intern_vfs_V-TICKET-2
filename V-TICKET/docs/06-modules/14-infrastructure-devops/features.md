# MOD-14 OPS — Features

> 29 chức năng của Infrastructure & DevOps (15 từ vòng 1, 14 bổ sung theo [đặc tả v2](../../04-requirements/product-specification-v2.md) mục M14 và chức năng dùng chung §V.1 Notification Center). FEAT-OPS-001..004, 008, 011 đang triển khai một phần (Sprint 1 lát cắt dọc, [CI](../../16-devops/ci-cd.md)). Migration dùng runner SQL tự viết theo ADR-015/ADR-022 (Accepted).
> Ưu tiên ghi theo **Phase** của lộ trình 5 phase ([spec-v2-mapping §2](../../04-requirements/spec-v2-mapping.md#2-ưu-tiên-5-phase-thay-cho-mvpp1p2)): MOD-14 có phần **cơ bản ở Phase 1** và được **hoàn thiện ở Phase 5**; mỗi FEAT ghi rõ lát cắt theo phase.
> FR tương ứng: `FR-OPS-NNN` ↔ `FEAT-OPS-NNN` (cùng số), tổng hợp tại [functional-requirements.md](../../04-requirements/functional-requirements.md).
> Chi tiết cấu hình nền tảng nằm ở [16-devops](../../16-devops/); file này mô tả năng lực và yêu cầu.

**Actor chuẩn của module** (đội kỹ thuật, ngoài RBAC — [roles-permissions.md §4](roles-permissions.md#4-quyền-hạ-tầng-ngoài-rbac-ứng-dụng)): `developer`, `infra-admin`, `on-call`, `ci-bot`. Actor trong ứng dụng: ROLE-07 Operator, ROLE-09 Admin, ROLE-10 Super Admin.

## Ánh xạ đặc tả v2

Nguồn: [product-specification-v2.md](../../04-requirements/product-specification-v2.md) mục **M14. Infrastructure & DevOps** (14.1–14.5) và **§V.1 Notification Center** (chức năng dùng chung, giao cho MOD-14 theo [spec-v2-mapping §4](../../04-requirements/spec-v2-mapping.md#4-chức-năng-dùng-chung-mục-v-của-đặc-tả)). Mỗi gạch đầu dòng của đặc tả xuất hiện đúng một lần.

| Mục | Gạch đầu dòng đặc tả | FEAT | Mức độ |
|---|---|---|---|
| 14.1 | Docker | FEAT-OPS-002 | Đã có |
| 14.1 | Docker Compose | FEAT-OPS-001, FEAT-OPS-002 | Đã có |
| 14.1 | Reverse Proxy | FEAT-OPS-016 | Mới |
| 14.1 | Load Balancer | FEAT-OPS-016 (kết hợp FEAT-OPS-015) | Mới |
| 14.1 | API Gateway khi cần | FEAT-OPS-016 (tiêu chí "khi cần" + ADR) | Mới |
| 14.1 | Database Migration | FEAT-OPS-004 | Đã có |
| 14.1 | Database Indexing | FEAT-OPS-004 | Mở rộng |
| 14.1 | Caching | FEAT-OPS-005 | Đã có |
| 14.1 | Message Queue | FEAT-OPS-006 | Đã có |
| 14.1 | Background Worker | FEAT-OPS-007 (job trong process `api` — Proposed, ADR-018; `worker` riêng là đường nâng cấp) | Đã có |
| 14.1 | Scheduled Jobs | FEAT-OPS-007 (cron singleton, `job_schedules`) | Đã có |
| 14.1 | Object Storage | FEAT-OPS-017 | Mới |
| 14.2 | Tự động kiểm tra source code | FEAT-OPS-003 | Đã có |
| 14.2 | Lint | FEAT-OPS-003 | Đã có |
| 14.2 | Unit Test | FEAT-OPS-003 | Đã có |
| 14.2 | Integration Test | FEAT-OPS-003 | Đã có |
| 14.2 | End-to-End Test | FEAT-OPS-003 | Đã có |
| 14.2 | Build ứng dụng | FEAT-OPS-003 | Đã có |
| 14.2 | Build Docker Image | FEAT-OPS-002, FEAT-OPS-003 | Đã có |
| 14.2 | Deploy môi trường | FEAT-OPS-003 | Đã có |
| 14.2 | Rollback phiên bản | FEAT-OPS-003 (UC-OPS-004) | Đã có |
| 14.3 | Centralized Logging | FEAT-OPS-008 | Đã có |
| 14.3 | Metrics | FEAT-OPS-009 | Đã có |
| 14.3 | Distributed Tracing | FEAT-OPS-010 | Đã có |
| 14.3 | Health Check | FEAT-OPS-011 | Đã có |
| 14.3 | Theo dõi API | FEAT-OPS-018 | Mới |
| 14.3 | Theo dõi database | FEAT-OPS-018 | Mới |
| 14.3 | Theo dõi Redis | FEAT-OPS-018 | Mới |
| 14.3 | Theo dõi hàng đợi | FEAT-OPS-018 | Mới |
| 14.3 | Cảnh báo sự cố | FEAT-OPS-012 | Đã có |
| 14.3 | Dashboard vận hành | FEAT-OPS-018 | Mới |
| 14.4 | Rate Limiting | FEAT-OPS-019 | Mới |
| 14.4 | Quản lý secrets | FEAT-OPS-001 | Mở rộng |
| 14.4 | Quản lý cấu hình môi trường | FEAT-OPS-001 | Đã có |
| 14.4 | Kiểm soát truy cập quản trị | FEAT-OPS-020 | Mới |
| 14.4 | Audit Log | FEAT-OPS-021 (bảng kernel `audit_logs`, ghi qua `AuditService`; tra cứu/xuất thuộc MOD-20) | Mới |
| 14.4 | Feature Flag | FEAT-OPS-022 | Mới |
| 14.4 | Maintenance Mode | FEAT-OPS-023 | Mới |
| 14.4 | Cấu hình giới hạn hệ thống | FEAT-OPS-024 | Mới |
| 14.5 | Sao lưu dữ liệu định kỳ | FEAT-OPS-013 | Đã có |
| 14.5 | Khôi phục dữ liệu | FEAT-OPS-014 | Đã có |
| 14.5 | Kiểm thử bản sao lưu | FEAT-OPS-013 (kiểm chứng hằng đêm), FEAT-OPS-014 (drill) | Đã có |
| 14.5 | Quản lý phiên bản dữ liệu | FEAT-OPS-013 | Mở rộng |
| 14.5 | Kế hoạch phục hồi sau sự cố | FEAT-OPS-025 | Mới |
| 14.5 | Theo dõi thời gian phục hồi | FEAT-OPS-025 | Mới |
| V.1 | Thông báo trong ứng dụng | FEAT-OPS-026 (kênh in-app), FEAT-OPS-029 (hộp thông báo) | Mới |
| V.1 | Email | FEAT-OPS-026 | Mới |
| V.1 | SMS mô phỏng | FEAT-OPS-026 | Mới |
| V.1 | Push Notification | FEAT-OPS-026 | Mới |
| V.1 | Thông báo mở bán | FEAT-OPS-027 (`SALE_OPENING`) | Mới |
| V.1 | Thông báo đến lượt | FEAT-OPS-027 (`QUEUE_TURN`) | Mới |
| V.1 | Thông báo sắp hết hạn giữ ghế | FEAT-OPS-027 (`HOLD_EXPIRING`) | Mới |
| V.1 | Thông báo thanh toán thành công | FEAT-OPS-027 (`PAYMENT_SUCCEEDED`) | Mới |
| V.1 | Thông báo phát hành vé | FEAT-OPS-027 (`TICKET_ISSUED`) | Mới |
| V.1 | Thông báo thay đổi sự kiện | FEAT-OPS-027 (`EVENT_CHANGED`) | Mới |
| V.1 | Thông báo hoàn tiền | FEAT-OPS-027 (`REFUND`) | Mới |
| V.1 | Thông báo chuyển nhượng vé | FEAT-OPS-027 (`TICKET_TRANSFER`) | Mới |
| V.1 | Quản lý mẫu thông báo | FEAT-OPS-028 | Mới |
| V.1 | Đánh dấu đã đọc | FEAT-OPS-029 | Mới |
| V.1 | Gửi lại thông báo thất bại | FEAT-OPS-026 | Mới |

**Tổng:** 60 gạch đầu dòng — 25 `Đã có`, 3 `Mở rộng`, 32 `Mới`, 0 `Thuộc module khác`. Phần tra cứu/xuất Audit Log thuộc MOD-20 TTM và tùy chọn nhận thông báo (`notification_preferences`) thuộc MOD-01 ACC — MOD-14 chỉ tiêu thụ, không định nghĩa lại.

## Tổng hợp

| FEAT | Tên | Phase | Status |
|---|---|---|---|
| FEAT-OPS-001 | Environment Management (+ quản lý secrets) | Phase 1 → Phase 5 (rotate secret theo lịch) | 🔄 In Progress |
| FEAT-OPS-002 | Docker | Phase 1 | 🔄 In Progress |
| FEAT-OPS-003 | CI/CD | Phase 1 (CI) → Phase 2 (E2E, deploy staging) → Phase 5 (deploy demo, rollback) | 🔄 In Progress |
| FEAT-OPS-004 | Database Migration Strategy (+ indexing) | Phase 1 → Phase 2 (rà soát index bảng nóng) | 🔄 In Progress (TASK-031a: runner + `0001`, `0002`; test/shared) |
| FEAT-OPS-005 | Cache Strategy | Phase 2 (in-process + ETag) → Phase 5 (Redis nếu ADR-008) | ⬜ Not Started (Planned) |
| FEAT-OPS-006 | Message Queue | Phase 1 | 🔄 In Progress — outbox relay + `processed_events` + consumer registry (TASK-033b, Jest cục bộ); chưa có consumer nghiệp vụ |
| FEAT-OPS-007 | Background Jobs | Phase 1 | ⬜ Not Started (Planned) |
| FEAT-OPS-008 | Logging | Phase 1 | 🔄 In Progress (TASK-089b: `X-Request-Id`, log JSON che PII; chưa pino, chưa Loki) |
| FEAT-OPS-009 | Metrics | Phase 2 | ⬜ Not Started (Planned) |
| FEAT-OPS-010 | Tracing | Phase 5 | ⬜ Not Started (Planned) |
| FEAT-OPS-011 | Health Check | Phase 1 | 🔄 In Progress (TASK-089a: API-OPS-001/002 Implemented; API-OPS-003 Planned) |
| FEAT-OPS-012 | Alerting | Phase 2 (rule severity P1) → Phase 5 (đầy đủ) | ⬜ Not Started (Planned) |
| FEAT-OPS-013 | Backup (+ quản lý phiên bản dữ liệu) | Phase 2 (`pg_dump`) → Phase 5 (PITR, `VERIFIED`, object lock) | ⬜ Not Started (Planned) |
| FEAT-OPS-014 | Restore | Phase 5 | ⬜ Not Started (Planned) |
| FEAT-OPS-015 | Horizontal Scaling | Phase 5 | ⬜ Not Started (Planned) |
| FEAT-OPS-016 | Reverse Proxy, Load Balancer & API Gateway | Phase 1 → Phase 5 (cân bằng tải nhiều replica) | ⬜ Not Started (Planned) |
| FEAT-OPS-017 | Object Storage | Phase 1 (`media`) → Phase 2 (`private`) → Phase 5 (`backup` object lock) | ⬜ Not Started (Planned) |
| FEAT-OPS-018 | Operations Dashboard (theo dõi API, DB, Redis, hàng đợi) | Phase 2 → Phase 5 | ⬜ Not Started (Planned) |
| FEAT-OPS-019 | Rate Limiting | Phase 2 → Phase 5 (bucket tập trung) | ⬜ Not Started (Planned) |
| FEAT-OPS-020 | Administrative Access Control | Phase 1 (guard + audit) → Phase 5 (MFA bắt buộc, allowlist IP) | ⬜ Not Started (Planned) |
| FEAT-OPS-021 | Shared Kernel Platform Tables (audit, event log, outbox, idempotency) | Phase 1 | ⬜ Not Started (Planned) |
| FEAT-OPS-022 | Feature Flags | Phase 2 | ⬜ Not Started (Planned) |
| FEAT-OPS-023 | Maintenance Mode | Phase 2 | ⬜ Not Started (Planned) |
| FEAT-OPS-024 | System Limits | Phase 2 | ⬜ Not Started (Planned) |
| FEAT-OPS-025 | Disaster Recovery Plan & Recovery Time Tracking | Phase 5 | ⬜ Not Started (Planned) |
| FEAT-OPS-026 | Notification Channels & Delivery | Phase 1 (in-app, email) → Phase 2 (retry, gửi lại) → Phase 5 (SMS mô phỏng, push) | ⬜ Not Started (Planned) |
| FEAT-OPS-027 | Event-driven Notification Dispatch | Theo loại thông báo: Phase 1 → Phase 4 | ⬜ Not Started (Planned) |
| FEAT-OPS-028 | Notification Template Management | Phase 1 (seed, chỉ đọc) → Phase 2 (chỉnh sửa, kích hoạt) | ⬜ Not Started (Planned) |
| FEAT-OPS-029 | Notification Inbox (đánh dấu đã đọc) | Phase 1 → Phase 2 (Customer Portal) | ⬜ Not Started (Planned) |

---

## FEAT-OPS-001 — Environment Management (Quản lý môi trường)

- **Mô tả:** Định nghĩa và vận hành 5 môi trường `local`, `test`, `staging`, `perf-lab`, `demo` với cấu hình, dữ liệu và secret tách biệt; cấu hình được validate khi khởi động.
- **Mục đích:** Developer chạy được toàn hệ thống bằng một lệnh; benchmark không chạm dữ liệu demo; tránh lỗi "chạy được trên máy tôi".
- **Actor:** `developer`, `infra-admin`.
- **Điều kiện trước:** Docker Engine + Compose v2 trên máy; file `.env.example` trong repo.
- **Điều kiện sau:** Môi trường chạy với `APP_ENV` đúng; seed data phù hợp môi trường (local: dữ liệu mẫu; perf-lab: dữ liệu tổng hợp 50.000 ghế; demo: dữ liệu trình diễn).
- **Input:** Biến môi trường (danh mục: [validations.md §1](validations.md#1-biến-môi-trường)), secret.
- **Output:** Stack đang chạy; log khởi động in `APP_ENV`, git SHA, phiên bản schema.
- **Business Rules:** BR-OPS-001, BR-OPS-002, BR-OPS-003, BR-OPS-023.
- **Main Flow:** 1) Copy `.env.example` → `.env`. 2) `docker compose up`. 3) Service `migrate` chạy bước áp dụng migration. 4) Seed theo `APP_ENV`. 5) `api` (kèm job nền — Proposed, ADR-018) validate cấu hình bằng schema Zod, khởi động.
- **Alternative Flow:** Chạy kèm profile `observability` hoặc `redis` (khi ADR-008 chấp nhận); môi trường `test` dựng bằng Testcontainers thay vì Compose.
- **Exception Flow:** Thiếu/sai biến → process thoát mã ≠ 0, log liệt kê **tên** biến lỗi (không in giá trị); seed perf-lab trỏ nhầm DB demo → bị chặn bởi kiểm tra `APP_ENV` của DB đích.
- **Validation:** [validations.md §1](validations.md#1-biến-môi-trường).
- **Permissions:** Ngoài RBAC — `developer` (local), `infra-admin` (staging/perf-lab/demo).
- **Màn hình:** Không có màn hình ứng dụng.
- **API dự kiến:** Không có.
- **Dependencies:** FEAT-OPS-002, FEAT-OPS-004.
- **Phase:** Phase 1 (env, Compose, validate cấu hình, danh mục secret) → Phase 5 (rotate secret theo lịch, diễn tập lộ secret).
- **Acceptance Criteria:** AC-OPS-001, AC-OPS-033.
- **Mở rộng theo đặc tả v2 §14.4 (Quản lý secrets):** Danh mục secret trong repo (chỉ tên, môi trường, người giữ, chu kỳ rotate — không chứa giá trị): `JWT_PRIVATE_KEY` (khóa riêng ES256 ký JWT, ADR-011; bắt buộc ở `staging`/`demo`, thiếu → không khởi động — code hiện còn cho phép khóa tạm, [validations §1](validations.md#1-biến-môi-trường)), khóa ký admission token phòng chờ (BR-WRM-013), khóa ký QR vé (`ticket_signing_keys` của MOD-09 — OPS chỉ cung cấp nơi lưu bí mật gốc), mật khẩu DB role, credential object storage, SMTP. Rotate định kỳ ≤ 90 ngày (đề xuất) và **ngay lập tức** khi nghi lộ; khóa ký dùng `kid` để khóa cũ còn xác minh được đến khi token cuối cùng ký bằng nó hết hạn. Secret `demo` chỉ `infra-admin` đọc (GitHub Environment secrets / Docker secrets). BR-OPS-040; UC-OPS-019; US-OPS-027; AC-OPS-033.
- **Implementation Status:** 🔄 In Progress (khung tại a73d047, chưa nghiệm thu).

## FEAT-OPS-002 — Docker (Đóng gói container)

- **Mô tả:** Dockerfile multi-stage cho Backend (một image, entrypoint `api` gồm job nền và outbox relay — Proposed, ADR-018; entrypoint `worker` chỉ thêm khi đạt điều kiện tách) và Frontend (build tĩnh phục vụ bởi Nginx); Docker Compose với profile theo môi trường.
- **Mục đích:** Cùng một image chạy từ CI đến demo; API và job nền luôn cùng phiên bản code.
- **Actor:** `developer`, `ci-bot`.
- **Điều kiện trước:** Backend/Frontend đã được khởi tạo (chưa có).
- **Điều kiện sau:** Image chạy user không phải root, có `HEALTHCHECK`, tag bằng git SHA.
- **Input:** Mã nguồn, lockfile.
- **Output:** Image `ghcr.io/<owner>/vticket-backend:<sha>`, `ghcr.io/<owner>/vticket-frontend:<sha>`.
- **Business Rules:** BR-OPS-002, BR-OPS-004.
- **Main Flow:** 1) Stage `deps` cài dependency theo lockfile. 2) Stage `build` biên dịch TypeScript, đóng gói SQL. 3) Stage `runtime` chỉ chứa `dist/`, `node_modules` production, `db/`. 4) Compose khởi động `api`, `web`, `postgres` (`worker` chỉ khi đã tách — ADR-018 Proposed).
- **Alternative Flow:** Local dùng bind mount + hot reload thay vì image runtime.
- **Exception Flow:** Build fail do lockfile lệch → CI dừng; image có lỗ hổng CRITICAL (Trivy) → không được push lên tag `main`.
- **Validation:** Không dùng tag `latest` cho image deploy; base image pin theo digest.
- **Permissions:** Ngoài RBAC — `ci-bot` push GHCR; `developer` chỉ build local.
- **Màn hình:** Không.
- **API dự kiến:** Không.
- **Dependencies:** Khởi tạo Backend/Frontend (TASK thuộc [product-backlog.md](../../17-planning/product-backlog.md)).
- **Phase:** Phase 1.
- **Acceptance Criteria:** AC-OPS-002.
- **Implementation Status:** 🔄 In Progress (khung tại a73d047, chưa nghiệm thu). Chi tiết: [docker.md](../../16-devops/docker.md).

## FEAT-OPS-003 — CI/CD

- **Mô tả:** Pipeline GitHub Actions: lint → typecheck → unit → integration (Testcontainers) → migration check → build → e2e (Playwright) → k6 smoke → security scan; CD tự động lên staging, có phê duyệt thủ công lên demo.
- **Mục đích:** Mọi PR được kiểm chứng tự động, đặc biệt test đồng thời giữ ghế (INV-001) và idempotency thanh toán (INV-004) với PostgreSQL thật.
- **Actor:** `developer`, `ci-bot`, `infra-admin` (phê duyệt deploy demo).
- **Điều kiện trước:** Repository trên GitHub, branch protection cho `main`.
- **Điều kiện sau:** PR chỉ merge khi mọi job bắt buộc xanh; image của commit được push; staging chạy SHA mới nhất của `main`.
- **Input:** Commit/PR.
- **Output:** Trạng thái check, artifact (coverage, Playwright trace, k6 summary), image, deployment record.
- **Business Rules:** BR-OPS-004, BR-OPS-005, BR-OPS-006.
- **Main Flow:** PR → `ci.yml` chạy các stage → review → merge `main` → build + push image → `cd-staging` → smoke staging → (thủ công) `deploy-demo` cần người duyệt thứ hai.
- **Alternative Flow:** Chỉ đổi `V-TICKET/docs/**` → bỏ qua stage build/test (path filter), vẫn chạy kiểm tra link Markdown.
- **Exception Flow:** Test flaky → không auto-retry quá 1 lần, đánh dấu và tạo issue; deploy demo lỗi verify → rollback về SHA trước (WF-OPS-002).
- **Validation:** [validations.md §3](validations.md#3-quy-tắc-pipeline).
- **Permissions:** Ngoài RBAC — `infra-admin` là required reviewer của GitHub Environment `demo`; người tạo deploy không tự duyệt (BR-OPS-005).
- **Màn hình:** GitHub Actions UI (công cụ ngoài).
- **API dự kiến:** Không (dùng GitHub API).
- **Dependencies:** FEAT-OPS-002, FEAT-OPS-004.
- **Phase:** Phase 1 (lint, typecheck, unit, integration Testcontainers, build, Docker image) → Phase 2 (E2E Playwright luồng mua vé, k6 smoke, deploy staging tự động) → Phase 5 (deploy demo có phê duyệt, rollback).
- **Acceptance Criteria:** AC-OPS-003.
- **Implementation Status:** 🔄 In Progress (khung tại a73d047, chưa nghiệm thu). Chi tiết: [ci-cd.md](../../16-devops/ci-cd.md), [deployment.md](../../16-devops/deployment.md).

## FEAT-OPS-004 — Database Migration Strategy (Chiến lược migration)

- **Mô tả:** Thay đổi schema qua migration có phiên bản. Các ràng buộc nâng cao (partial unique index INV-002/INV-004/INV-006, trigger INV-003/INV-008, REVOKE cho INV-013) viết bằng SQL trong file migration; thay đổi phá vỡ dùng expand/contract.
- **Mục đích:** Deploy không làm gãy phiên bản đang chạy; invariant luôn được DB bảo vệ.
- **Actor:** `developer`, `ci-bot`.
- **Điều kiện trước:** schema SQL và thư mục migration.
- **Điều kiện sau:** lịch sử migration khớp thư mục migration; app readiness xác nhận schema đủ mới.
- **Input:** Migration file mới.
- **Output:** Schema cập nhật; báo cáo drift trong CI.
- **Business Rules:** BR-OPS-006, BR-OPS-007, BR-OPS-008.
- **Main Flow:** 1) Dev tạo migration bằng công cụ đã chọn (local). 2) CI kiểm tra drift và lint migration phá hủy. 3) Deploy: service `migrate` chạy bước áp dụng migration bằng DB role `vticket_migrator` **trước** khi app mới nhận traffic.
- **Alternative Flow:** Đổi tên/xóa cột → expand (thêm cột mới, ghi cả hai) → migrate dữ liệu bằng job → contract ở release sau.
- **Exception Flow:** Migration lỗi giữa chừng → deploy dừng, app cũ tiếp tục chạy; xử lý theo quy trình khôi phục + runbook (EC-OPS-003).
- **Validation:** Không sửa schema trực tiếp trên môi trường dùng chung; không sửa migration đã merge (checksum).
- **Permissions:** Ngoài RBAC — chỉ `ci-bot` và `infra-admin` có credential `vticket_migrator`.
- **Màn hình:** Không.
- **API dự kiến:** Không (readiness API-OPS-002 phản ánh trạng thái schema).
- **Dependencies:** FEAT-OPS-003; [constraints.md](../../09-database/constraints.md).
- **Phase:** Phase 1 (migration, quy tắc index) → Phase 2 (rà soát index bảng nóng trước khi bán vé).
- **Acceptance Criteria:** AC-OPS-004, AC-OPS-034.
- **Mở rộng theo đặc tả v2 §14.1 (Database Indexing):** Index theo [indexing-strategy.md](../../09-database/indexing-strategy.md); index trên bảng lớn/nóng (`performance_seats`, `seat_holds`, `orders`, `outbox_messages`, `jobs`, `notifications`) tạo bằng `CREATE INDEX CONCURRENTLY` trong migration riêng không bọc transaction; PR thêm truy vấn mới trên bảng nóng phải kèm `EXPLAIN (ANALYZE)` trên dữ liệu seed `perf-50k` (50.000 ghế — quy mô mục tiêu nghiên cứu); rà soát định kỳ index thừa/thiếu qua `pg_stat_user_indexes` và `pg_stat_statements` trước mỗi đợt mở bán lớn. BR-OPS-026; US-OPS-028; AC-OPS-034.
- **Implementation Status:** 🔄 In Progress (Sprint 1, TASK-031a, chưa commit): runner [migrations.ts](../../../Backend/src/shared/infrastructure/database/migrations.ts) (advisory lock, mỗi file một transaction, checksum), `0001_identity.sql`, `0002_app_role.sql`, service Compose `migrate`. Chưa có expand/contract, chưa tách role migrator. Chi tiết: [deployment.md §4](../../16-devops/deployment.md#4-chính-sách-migration).

## FEAT-OPS-005 — Cache Strategy (Hạ tầng cache)

- **Mô tả:** Cung cấp tầng cache cho dữ liệu **ít thay đổi hoặc chấp nhận cũ**: hình học sơ đồ ghế đã publish (bất biến — INV-008), catalog sự kiện công khai, rate limit counter. Phân tầng: in-process LRU (1 node) → Redis (nếu ADR-008 chấp nhận) → HTTP cache/ETag cho asset tĩnh.
- **Mục đích:** Giảm tải PostgreSQL khi 200.000 người (mục tiêu nghiên cứu) cùng tải sơ đồ 50.000 ghế lúc mở bán.
- **Actor:** Module nghiệp vụ (tiêu thụ), `developer`.
- **Điều kiện trước:** Danh sách dữ liệu được phép cache tại [caching-strategy.md](../../08-system-design/caching-strategy.md).
- **Điều kiện sau:** Cache hit/miss được đo (FEAT-OPS-009).
- **Input:** Khóa cache có version (ví dụ `seatmap:{seatMapVersionId}:geometry`).
- **Output:** Dữ liệu cache hoặc miss → đọc DB.
- **Business Rules:** BR-OPS-009, BR-OPS-010.
- **Main Flow:** Đọc cache → miss → đọc DB → ghi cache với TTL/khóa version.
- **Alternative Flow:** Dữ liệu bất biến (seat map version PUBLISHED) dùng khóa version, không cần invalidation.
- **Exception Flow:** Redis mất kết nối → fallback in-process/DB, log cảnh báo, **không** chặn giữ ghế.
- **Validation:** Khóa cache không chứa PII; giá trị ≤ 1 MB/khóa (đề xuất).
- **Permissions:** Không áp dụng (nội bộ).
- **Màn hình:** Không (hit ratio hiển thị trên dashboard Grafana).
- **API dự kiến:** Không.
- **Dependencies:** ADR-008, PoC-01.
- **Phase:** Phase 2 (in-process LRU + ETag cho sơ đồ ghế) → Phase 5 (Redis nếu ADR-008 chấp nhận sau PoC-01).
- **Acceptance Criteria:** AC-OPS-005.
- **Implementation Status:** ⬜ Not Started (Planned).

## FEAT-OPS-006 — Message Queue (Chuyển phát thông điệp)

- **Mô tả:** Outbox relay đọc `outbox_messages` (ghi cùng transaction nghiệp vụ — ADR-007), giao tới handler nội bộ và WebSocket gateway; đề xuất dùng chính PostgreSQL làm transport (bảng outbox + job queue), không thêm broker riêng trong Phase 1–4 (đánh giá lại ở Phase 5 theo số đo).
- **Mục đích:** Không mất `booking.order.paid` hay `payment.refund.succeeded` khi process chết; WebSocket chỉ phát sau commit.
- **Actor:** Module nghiệp vụ (publisher/consumer), `developer`.
- **Điều kiện trước:** Shared kernel Event Publisher; bảng `outbox_messages`.
- **Điều kiện sau:** Message được đánh dấu `published_at`; consumer ghi nhận event id đã xử lý.
- **Input:** Event envelope (`eventId`, `type`, `occurredAt`, `correlationId`, `payload`).
- **Output:** Handler được gọi; WS event `seat.status_changed`… được đẩy.
- **Business Rules:** BR-OPS-011, BR-OPS-010.
- **Main Flow:** WF-OPS-004.
- **Alternative Flow:** Nếu ADR-008 chấp nhận Redis → pub/sub Redis chỉ cho fan-out WebSocket; outbox vẫn là nguồn bền vững.
- **Exception Flow:** Relay chết → message tồn đọng, `outbox_lag_seconds` tăng → cảnh báo; relay khởi động lại giao lại (có thể trùng).
- **Validation:** Envelope bắt buộc `eventId` UUID, `type` thuộc danh mục event chuẩn ([domain-events.md](../../10-api/domain-events.md)).
- **Permissions:** Không áp dụng (nội bộ).
- **Màn hình:** SCR-OPS-001 (outbox lag).
- **API dự kiến:** Không công khai.
- **Dependencies:** ADR-007; FEAT-OPS-007.
- **Phase:** Phase 1 (outbox relay là hạ tầng nền tảng từ Phase 1 — spec-v2-mapping §2).
- **Acceptance Criteria:** AC-OPS-006.
- **Implementation Status:** ⬜ Not Started (Planned).

## FEAT-OPS-007 — Background Jobs (Tác vụ nền)

- **Mô tả:** Runtime job trong process `api` (Proposed, ADR-018: không dùng pg-boss, mỗi job giữ `pg_try_advisory_lock`, lấy việc bằng `FOR UPDATE SKIP LOCKED`; process `worker` riêng chỉ khi đạt điều kiện tách): job theo tên (`booking.expire-holds`, `payment.refund-batch`…), retry backoff, dead-letter, lịch cron singleton, lease khi process chạy job chết. Logic job do module sở hữu cung cấp.
- **Mục đích:** Hold 5 phút hết hạn đúng; hoàn tiền hàng loạt 10.000 giao dịch (mục tiêu nghiên cứu) chạy theo lô có checkpoint.
- **Actor:** Module nghiệp vụ (enqueue), ROLE-07 Operator (retry job DEAD), `on-call`.
- **Điều kiện trước:** Không dùng thư viện queue (Proposed, ADR-018); pg-boss/BullMQ chỉ xem lại theo số đo (BullMQ phụ thuộc ADR-008).
- **Điều kiện sau:** Job ở trạng thái kết thúc `SUCCEEDED`/`DEAD`/`CANCELLED` ([state-machine.md](state-machine.md)).
- **Input:** `queue`, `payload`, `dedupeKey`, `runAt`, `maxAttempts`.
- **Output:** Kết quả job; event nội bộ `ops.job.dead_lettered` khi vào DEAD.
- **Business Rules:** BR-OPS-012, BR-OPS-013, BR-OPS-014.
- **Main Flow:** WF-OPS-003.
- **Alternative Flow:** Operator retry job DEAD có lý do (API-OPS-007).
- **Exception Flow:** Process chạy job (`api`; `worker` nếu đã tách) chết khi đang chạy → lease hết hạn → job quay lại `QUEUED` (EC-OPS-001).
- **Validation:** [validations.md §2](validations.md#2-tham-số-api-và-job).
- **Permissions:** PERM-OPS-002, PERM-OPS-003.
- **Màn hình:** SCR-OPS-002, SCR-OPS-003.
- **API dự kiến:** API-OPS-005, API-OPS-006, API-OPS-007, API-OPS-008.
- **Dependencies:** ADR-018 (Proposed; ADR-008 chỉ nếu chọn BullMQ); FEAT-OPS-004 (bảng `jobs` là mô hình logic, chưa chốt vì ADR-018 lấy việc từ bảng nghiệp vụ/`outbox_messages`; API-OPS-005..008 giữ Planned, xác nhận lại khi ADR-018 được duyệt).
- **Phase:** Phase 1.
- **Acceptance Criteria:** AC-OPS-007, AC-OPS-016.
- **Implementation Status:** ⬜ Not Started (Planned). Danh mục job: [infrastructure.md §5](../../16-devops/infrastructure.md#5-background-jobs).

## FEAT-OPS-008 — Logging (Ghi log)

- **Mô tả:** Log JSON có cấu trúc (pino đề xuất) với `correlationId`, `traceId`, `userId` (dạng ID, không email), `module`, `performanceId` khi có; che PII; gom về Loki.
- **Mục đích:** Truy được toàn bộ hành trình "giữ ghế → đơn → thanh toán → phát hành vé" của một khách khi có khiếu nại.
- **Actor:** `developer`, `on-call`.
- **Điều kiện trước:** Logger dùng chung trong shared kernel.
- **Điều kiện sau:** Mọi request HTTP, job, message có cùng `correlationId` xuyên suốt.
- **Input:** Header `X-Request-Id` (nếu client gửi hợp lệ) hoặc sinh mới.
- **Output:** Log line JSON; header `X-Request-Id` trong response.
- **Business Rules:** BR-OPS-015, BR-OPS-022.
- **Main Flow:** Middleware gán correlation id → lưu vào AsyncLocalStorage → logger tự gắn → outbox/job payload mang theo.
- **Alternative Flow:** Mức log thay đổi qua `LOG_LEVEL` không cần build lại.
- **Exception Flow:** Loki không nhận → log vẫn ra stdout (Docker giữ theo rotation).
- **Validation:** Danh sách field bị che: [monitoring.md §2](../../16-devops/monitoring.md#2-logging).
- **Permissions:** Ngoài RBAC — `on-call`, `developer` đọc log staging/demo qua Grafana; audit nghiệp vụ không nằm ở đây ([audit-logging.md](../../15-security/audit-logging.md)).
- **Màn hình:** Grafana Explore (công cụ ngoài).
- **API dự kiến:** Không.
- **Dependencies:** Không.
- **Phase:** Phase 1 (log tập trung là giám sát cơ bản của Phase 1).
- **Acceptance Criteria:** AC-OPS-008.
- **Implementation Status:** 🔄 In Progress (Sprint 1, TASK-089b, chưa commit): middleware `X-Request-Id` + AsyncLocalStorage, `traceId` trong problem+json, logger JSON tự viết che field nhạy cảm ([logger.ts](../../../Backend/src/shared/infrastructure/observability/logger.ts)). Chưa pino, chưa `traceId`/`spanId` OpenTelemetry, chưa Loki.

## FEAT-OPS-009 — Metrics (Chỉ số)

- **Mô tả:** Xuất metric Prometheus từ `api` (và `worker` nếu đã tách) qua OpenTelemetry: RED (rate, error, duration) cho HTTP, metric nghiệp vụ-kỹ thuật của V-TICKET (hold success rate, hold expiry rate, queue admission rate, outbox lag, job queue depth, seat conflict count, allocation latency).
- **Mục đích:** Biết trong lúc mở bán hệ thống có đang từ chối người dùng sai cách hay không; cung cấp số đo cho benchmark MOD-13.
- **Actor:** `on-call`, ROLE-07 Operator (xem tóm tắt trên SCR-OPS-001).
- **Điều kiện trước:** OTel SDK + endpoint `/metrics` cổng nội bộ.
- **Điều kiện sau:** Prometheus scrape thành công mọi 15 giây (đề xuất).
- **Input:** Sự kiện đo trong code.
- **Output:** Time series; dashboard Grafana.
- **Business Rules:** BR-OPS-022.
- **Main Flow:** Code tăng counter/histogram → Prometheus scrape API-OPS-004 → Grafana/Alertmanager.
- **Alternative Flow:** Benchmark perf-lab đẩy thêm metric k6 vào Prometheus (remote write).
- **Exception Flow:** Prometheus dừng → mất điểm dữ liệu trong khoảng dừng; ứng dụng không bị ảnh hưởng.
- **Validation:** Không label có cardinality cao (`userId`, `seatId`, `orderId`).
- **Permissions:** PERM-OPS-001 (tóm tắt trong ứng dụng); Grafana ngoài RBAC.
- **Màn hình:** SCR-OPS-001.
- **API dự kiến:** API-OPS-004.
- **Dependencies:** FEAT-OPS-002 (stack observability).
- **Phase:** Phase 2.
- **Acceptance Criteria:** AC-OPS-009.
- **Implementation Status:** ⬜ Not Started (Planned). Danh mục metric: [monitoring.md §3](../../16-devops/monitoring.md#3-metrics).

## FEAT-OPS-010 — Tracing (Truy vết phân tán)

- **Mô tả:** OpenTelemetry tracing: span HTTP → truy vấn pg → outbox → job; ngữ cảnh W3C `traceparent` lưu trong outbox/job payload để nối span bất đồng bộ; gửi Tempo.
- **Mục đích:** Tìm nguyên nhân p95 tăng khi giữ ghế (khóa dòng? pool cạn? allocation chậm?).
- **Actor:** `developer`, `on-call`.
- **Điều kiện trước:** FEAT-OPS-008 (correlation id).
- **Điều kiện sau:** Một request giữ ghế có trace đầy đủ gồm span `seat.hold` và câu `UPDATE performance_seats`.
- **Input:** `traceparent` header.
- **Output:** Trace trong Tempo, link từ log (`traceId`).
- **Business Rules:** BR-OPS-015.
- **Main Flow:** Auto-instrumentation HTTP/pg + span thủ công cho allocation và job.
- **Alternative Flow:** Perf-lab dùng sampling 1–5 % để giảm overhead (đề xuất, xác nhận bằng đo).
- **Exception Flow:** Collector quá tải → SDK drop span, không chặn request.
- **Validation:** Span attribute không chứa PII, không chứa body request.
- **Permissions:** Ngoài RBAC.
- **Màn hình:** Grafana/Tempo (công cụ ngoài).
- **API dự kiến:** Không.
- **Dependencies:** FEAT-OPS-008.
- **Phase:** Phase 5.
- **Acceptance Criteria:** AC-OPS-010.
- **Implementation Status:** ⬜ Not Started (Planned).

## FEAT-OPS-011 — Health Check (Kiểm tra sức khỏe)

- **Mô tả:** Liveness (process sống), readiness (DB phản hồi, schema đúng phiên bản, Redis nếu bật), trạng thái chi tiết từng thành phần cho Ops Center.
- **Mục đích:** Docker/reverse proxy chỉ đưa traffic vào replica sẵn sàng; Operator biết ngay khi job hết hạn hold ngừng chạy.
- **Actor:** Docker/reverse proxy, ROLE-07 Operator, ROLE-09 Admin, ROLE-10 Super Admin.
- **Điều kiện trước:** Không.
- **Điều kiện sau:** Kết quả health phản ánh thời điểm gọi (cache tối đa 2 giây — đề xuất).
- **Input:** Không.
- **Output:** `200/503` + JSON thành phần.
- **Business Rules:** BR-OPS-016, BR-OPS-008.
- **Main Flow:** Probe gọi API-OPS-001/002; Ops Center gọi API-OPS-003.
- **Alternative Flow:** `worker` (chỉ khi đã tách — ADR-018 Proposed) không có HTTP công khai → health qua lệnh `node dist/healthcheck.js` đọc heartbeat.
- **Exception Flow:** DB timeout > 500 ms → readiness 503 `OPS_DEPENDENCY_UNAVAILABLE`.
- **Validation:** Endpoint public không trả version chi tiết dependency hay hostname.
- **Permissions:** API-OPS-001/002: không xác thực, chỉ mạng nội bộ/proxy; API-OPS-003: PERM-OPS-001.
- **Màn hình:** SCR-OPS-001.
- **API dự kiến:** API-OPS-001, API-OPS-002, API-OPS-003.
- **Dependencies:** FEAT-OPS-004.
- **Phase:** Phase 1.
- **Acceptance Criteria:** AC-OPS-011.
- **Implementation Status:** 🔄 In Progress (Sprint 1, TASK-089a, chưa commit): API-OPS-001/002 Implemented ([health.routes.ts](../../../Backend/src/modules/platform/presentation/http/health.routes.ts), test/platform/health.spec.ts), SIGTERM tắt êm, healthcheck Dockerfile gọi `/ready`, nginx trả 404. API-OPS-003 Planned.

## FEAT-OPS-012 — Alerting (Cảnh báo)

- **Mô tả:** Prometheus alert rules + Alertmanager gửi tới kênh on-call (email/Discord/Slack — chọn khi triển khai); mỗi rule có severity, owner, runbook.
- **Mục đích:** Phát hiện bán trùng ghế, hold không hết hạn, outbox tắc trước khi khách phát hiện.
- **Actor:** `on-call`, `infra-admin`.
- **Điều kiện trước:** FEAT-OPS-009.
- **Điều kiện sau:** Cảnh báo có link runbook; được acknowledge.
- **Input:** Time series.
- **Output:** Thông báo P1/P2/P3.
- **Business Rules:** BR-OPS-017.
- **Main Flow:** WF-OPS-005.
- **Alternative Flow:** Trong cửa sổ mở bán đã lên lịch, ngưỡng latency có thể nới theo kế hoạch (silence có thời hạn, có người tạo).
- **Exception Flow:** Alertmanager chết → watchdog alert "deadman" không nhận được → kênh dự phòng (email).
- **Validation:** Rule được unit test bằng `promtool test rules` trong CI.
- **Permissions:** Ngoài RBAC — `infra-admin` sửa rule qua PR; `on-call` tạo silence.
- **Màn hình:** Alertmanager/Grafana (công cụ ngoài); cảnh báo active hiển thị tóm tắt trên SCR-OPS-001.
- **API dự kiến:** Không.
- **Dependencies:** FEAT-OPS-009.
- **Phase:** Phase 2 (các rule severity P1: vi phạm invariant, DB/API down) → Phase 5 (đầy đủ, inhibition, deadman).
- **Acceptance Criteria:** AC-OPS-012, AC-OPS-018.
- **Implementation Status:** ⬜ Not Started (Planned). Danh mục rule: [monitoring.md §6](../../16-devops/monitoring.md#6-alert-rules).

## FEAT-OPS-013 — Backup (Sao lưu)

- **Mô tả:** Base backup PostgreSQL hằng ngày + WAL archiving liên tục lên object storage (S3-compatible) cho môi trường demo; `pg_dump` hằng ngày cho staging. Mã hóa, retention, giám sát tuổi backup.
- **Mục đích:** Không mất sổ cái (INV-003), vé, đơn đã thanh toán khi hỏng ổ đĩa hoặc thao tác nhầm.
- **Actor:** `infra-admin`, scheduler hạ tầng.
- **Điều kiện trước:** Bucket backup tách tài khoản/credential khỏi app.
- **Điều kiện sau:** Backup được đánh dấu `VERIFIED` chỉ sau khi kiểm tra khôi phục được (BR-OPS-018).
- **Input:** Cluster PostgreSQL.
- **Output:** Backup set + manifest (thời điểm, kích thước, checksum, WAL range).
- **Business Rules:** BR-OPS-018, BR-OPS-003.
- **Main Flow:** WF-OPS-006 (nhánh backup).
- **Alternative Flow:** Backup thủ công trước migration contract (bắt buộc).
- **Exception Flow:** WAL archive lỗi → `pg_wal` phình → cảnh báo P1 trước khi đầy đĩa (EC-OPS-008).
- **Validation:** Checksum khớp; tuổi backup mới nhất < 26 giờ.
- **Permissions:** Ngoài RBAC — chỉ `infra-admin`.
- **Màn hình:** Không (metric tuổi backup trên Grafana).
- **API dự kiến:** Không.
- **Dependencies:** Công cụ backup (pgBackRest vs WAL-G — mở).
- **Phase:** Phase 2 (`pg_dump` hằng ngày cho staging) → Phase 5 (PITR demo, kiểm chứng `VERIFIED`, manifest phiên bản, object lock).
- **Acceptance Criteria:** AC-OPS-013, AC-OPS-035.
- **Mở rộng theo đặc tả v2 §14.5 (Quản lý phiên bản dữ liệu):** Mỗi backup set có manifest ghi `schemaVersion` (migration cuối trong lịch sử migration), `appSha` (image đang chạy), thời điểm, WAL range, checksum; bucket `backup` (FEAT-OPS-017) bật object versioning + object lock theo retention nên không thể xóa/ghi đè trong retention, kể cả bằng credential ứng dụng; khôi phục chọn image theo `appSha` tương thích `schemaVersion` (EC-OPS-028). Phiên bản dữ liệu nghiệp vụ (event log, cột `version`) thuộc shared kernel/MOD-20, không thuộc phạm vi này. BR-OPS-041; US-OPS-029; AC-OPS-035.
- **Implementation Status:** ⬜ Not Started (Planned). RPO/RTO đề xuất: [backup-recovery.md](../../16-devops/backup-recovery.md).

## FEAT-OPS-014 — Restore (Khôi phục)

- **Mô tả:** Khôi phục PITR vào **instance mới**, chạy bộ truy vấn kiểm tra invariant (INV-001..INV-005, INV-013), xử lý hậu khôi phục (hold quá hạn, outbox phát lại, đối soát thanh toán mô phỏng), rồi mới chuyển traffic; diễn tập hằng tháng. Kiểm INV-002 tách hai pha: tiền kiểm ngay sau restore (mỗi ghế/item có **tối đa một** vé hợp lệ, vé trùng chặn; PAID chưa vé không là lỗi) và hậu hội tụ sau replay outbox cô lập cùng đối soát WF15 (**đúng một** vé cho mỗi ghế `SOLD`); chỉ mở bán lại sau pha hậu hội tụ ([backup-recovery §6–7](../../16-devops/backup-recovery.md#6-bộ-truy-vấn-kiểm-tra-sau-khôi-phục)).
- **Mục đích:** Đảm bảo backup thật sự dùng được và đo RTO thực tế thay vì giả định.
- **Actor:** `infra-admin`, `on-call`.
- **Điều kiện trước:** Backup `VERIFIED`; runbook.
- **Điều kiện sau:** Instance khôi phục đạt kiểm tra invariant; RTO đo được ghi vào nhật ký diễn tập.
- **Input:** Thời điểm mục tiêu (timestamp UTC).
- **Output:** Database đã khôi phục + báo cáo kiểm tra.
- **Business Rules:** BR-OPS-019, BR-OPS-011, BR-OPS-021.
- **Main Flow:** WF-OPS-006 (nhánh restore).
- **Alternative Flow:** Khôi phục một phần (một bảng bị xóa nhầm) → restore vào instance tạm, trích dữ liệu, sửa bằng giao dịch bù trừ MOD-20, không copy đè.
- **Exception Flow:** Kiểm tra invariant thất bại → không chuyển traffic, thử thời điểm sớm hơn, escalate.
- **Validation:** Thời điểm mục tiêu nằm trong WAL range có sẵn.
- **Permissions:** Ngoài RBAC — `infra-admin`; quyết định chuyển traffic sau restore trên demo cần người thứ hai xác nhận.
- **Màn hình:** Không.
- **API dự kiến:** Không.
- **Dependencies:** FEAT-OPS-013; MOD-20 (bù trừ), MOD-08 (đối soát).
- **Phase:** Phase 5.
- **Acceptance Criteria:** AC-OPS-014.
- **Implementation Status:** ⬜ Not Started (Planned).

## FEAT-OPS-015 — Horizontal Scaling (Mở rộng ngang)

- **Mô tả:** Chạy N replica `api` sau reverse proxy (và M replica `worker` chỉ khi đã tách theo ADR-018 Proposed); PgBouncer giới hạn kết nối DB; WebSocket fan-out giữa replica; scheduler singleton.
- **Mục đích:** Hướng tới mục tiêu nghiên cứu 50.000 người dùng đồng thời mà không tăng nguy cơ bán trùng (vẫn dựa vào DB — ADR-002).
- **Actor:** `infra-admin`, `on-call`.
- **Điều kiện trước:** `api` (và `worker` nếu tách) stateless (BR-OPS-020); kết quả benchmark MOD-13 cho biết nút thắt.
- **Điều kiện sau:** Thêm replica không cần đổi code; client WS ở replica khác vẫn nhận `seat.status_changed`.
- **Input:** Số replica (`docker compose up --scale api=N`).
- **Output:** Stack đã scale; metric theo `instance`.
- **Business Rules:** BR-OPS-020, BR-OPS-014, BR-OPS-023.
- **Main Flow:** WF-OPS-007.
- **Alternative Flow:** Không có Redis → fan-out qua PostgreSQL `LISTEN/NOTIFY` (giới hạn payload 8000 byte, chỉ gửi ID/delta).
- **Exception Flow:** Pool kết nối cạn → request chờ, p95 tăng → cảnh báo; không tăng `max_connections` tùy tiện.
- **Validation:** Tổng `DB_POOL_SIZE × số replica` ≤ giới hạn PgBouncer cấu hình.
- **Permissions:** Ngoài RBAC — `infra-admin`.
- **Màn hình:** Không.
- **API dự kiến:** Không.
- **Dependencies:** ADR-008, PoC-01; MOD-13 benchmark.
- **Phase:** Phase 5 (Phase 1–4 chạy 1 replica theo AP-08).
- **Acceptance Criteria:** AC-OPS-015.
- **Implementation Status:** ⬜ Not Started (Planned). Chi tiết: [infrastructure.md §6](../../16-devops/infrastructure.md#6-mở-rộng-ngang).

---

# Chức năng bổ sung theo đặc tả v2

## FEAT-OPS-016 — Reverse Proxy, Load Balancer & API Gateway (Cửa vào hệ thống)

- **Mô tả:** Một reverse proxy (Caddy hoặc Nginx — quyết định mở) là **cửa vào công khai duy nhất**: kết thúc TLS; định tuyến `/api/*` và `/ws` tới `api`, mọi route của 6 portal (`/`, `/organizer`, `/staff`, `/finance`, `/ops`, `/admin` — cùng một frontend) tới `web`; cân bằng tải giữa N replica `api` (least connections, đề xuất); chặn `/metrics` và `/api/v1/health/*` từ Internet; gắn `X-Request-Id`; giới hạn kích thước body, timeout; rate limit thô theo IP (lớp edge của FEAT-OPS-019). **API Gateway riêng không dùng** khi hệ thống còn là modular monolith (ADR-001); chỉ bổ sung qua ADR mới khi xuất hiện một trong các điều kiện "khi cần": tách service ra khỏi monolith, cần API key cho đối tác bên ngoài, hoặc cần định tuyến song song nhiều phiên bản API.
- **Mục đích:** Một điểm kiểm soát traffic lúc mở bán (mục tiêu nghiên cứu 200.000 truy cập — **chưa đo**); thêm replica không đổi client; không lộ endpoint nội bộ.
- **Actor:** `infra-admin`, `developer`; client của 6 portal (gián tiếp).
- **Điều kiện trước:** FEAT-OPS-002 (stack Compose), FEAT-OPS-011 (readiness).
- **Điều kiện sau:** Chỉ cổng 443 (và 80 chuyển hướng) mở ra ngoài; replica có readiness 503 bị loại khỏi vòng cân bằng.
- **Input:** Cấu hình proxy trong repo, danh sách upstream.
- **Output:** Traffic được định tuyến; access log JSON có `requestId`, `upstream`, `status`, `durationMs` (không ghi query string chứa token).
- **Business Rules:** BR-OPS-024, BR-OPS-016, BR-OPS-027.
- **Main Flow:** 1) Client gọi `https://<host>/api/v1/...`. 2) Proxy gắn `X-Request-Id` nếu thiếu, kiểm tra kích thước body, rate limit thô theo IP. 3) Chọn replica `api` đang ready. 4) Với `/ws`: nâng cấp WebSocket, giữ kết nối tại replica đó (fan-out giữa replica do FEAT-OPS-015). 5) Trả response.
- **Alternative Flow:** Phase 1–4 một replica: proxy chỉ định tuyến + TLS; cân bằng tải có tác dụng khi `--scale api=N` (Phase 5). Local dùng HTTP không TLS.
- **Exception Flow:** Không có replica ready → 503 trang lỗi tĩnh của proxy kèm `Retry-After`; upstream timeout → 504 và **không tự retry request POST** (tránh lặp tạo hold; chống trùng vẫn dựa vào `Idempotency-Key` của BKG).
- **Validation:** [validations.md §5](validations.md#5-edge-rate-limit-và-object-storage).
- **Permissions:** Ngoài RBAC — `infra-admin` sửa cấu hình qua PR.
- **Màn hình:** Không (trạng thái upstream hiển thị trên SCR-OPS-004).
- **API dự kiến:** Không.
- **Dependencies:** FEAT-OPS-002, FEAT-OPS-011, FEAT-OPS-015.
- **Phase:** Phase 1 (proxy, TLS, định tuyến portal, chặn endpoint nội bộ) → Phase 5 (cân bằng tải nhiều replica). API Gateway: chỉ khi có ADR.
- **Acceptance Criteria:** AC-OPS-019.
- **Implementation Status:** ⬜ Not Started (Planned).

## FEAT-OPS-017 — Object Storage (Lưu trữ đối tượng)

- **Mô tả:** Lưu trữ S3-compatible (MinIO trong Compose cho local/staging/demo — đề xuất) truy cập qua port `ObjectStorage` của shared kernel. Ba bucket theo mục đích: `media` (ảnh sự kiện, ảnh địa điểm — đọc công khai qua proxy), `private` (tệp đính kèm hỗ trợ của MOD-09, file xuất báo cáo của MOD-11, vé PDF của MOD-09 — chỉ tải bằng presigned URL), `backup` (FEAT-OPS-013, credential riêng, không cấp cho `api`/`worker`).
- **Mục đích:** File không nằm trong PostgreSQL hay ổ đĩa container; module nghiệp vụ không phụ thuộc nhà cung cấp lưu trữ.
- **Actor:** Module nghiệp vụ (gọi port), `infra-admin`.
- **Điều kiện trước:** Bucket và credential theo môi trường (FEAT-OPS-001).
- **Điều kiện sau:** Object có khóa `<module>/<entity>/<uuid>`; bảng của module sở hữu lưu **khóa**, không lưu URL.
- **Input:** `bucket`, `key`, `contentType`, `maxSizeBytes`, `ttlSeconds`.
- **Output:** Presigned URL (PUT/GET), metadata object.
- **Business Rules:** BR-OPS-025, BR-OPS-002.
- **Main Flow:** 1) Module kiểm tra quyền người dùng trên tài nguyên của mình. 2) Gọi `createPresignedPut(key, contentType, maxSizeBytes)`. 3) Client upload thẳng lên storage (không đi qua `api`). 4) Module xác nhận object tồn tại, đúng loại và kích thước, lưu khóa. 5) Tải xuống: module kiểm tra quyền → `createPresignedGet(key, ttl ≤ 900 giây)`.
- **Alternative Flow:** Ảnh công khai (`media`) phục vụ qua proxy có HTTP cache/ETag, không cần presigned URL.
- **Exception Flow:** Storage không sẵn sàng → API của module trả 503 `OPS_STORAGE_UNAVAILABLE`; giữ ghế, đặt vé, thanh toán **không** phụ thuộc storage. Object upload sai loại/vượt kích thước → module xóa object và trả lỗi của module.
- **Validation:** [validations.md §5](validations.md#5-edge-rate-limit-và-object-storage).
- **Permissions:** Không có PERM riêng — module sở hữu dữ liệu kiểm tra quyền trước khi cấp URL; credential storage chỉ nằm ở `api` (và `worker` nếu đã tách; bucket `media`, `private`) và `infra-admin`.
- **Màn hình:** Không.
- **API dự kiến:** Không công khai (port nội bộ).
- **Dependencies:** FEAT-OPS-001, FEAT-OPS-016; tiêu thụ: MOD-02 (ảnh sự kiện), MOD-09 (tệp hỗ trợ, vé PDF), MOD-11 (file xuất CSV/Excel/PDF).
- **Phase:** Phase 1 (bucket `media`) → Phase 2 (bucket `private`) → Phase 5 (bucket `backup` có versioning + object lock).
- **Acceptance Criteria:** AC-OPS-020.
- **Implementation Status:** ⬜ Not Started (Planned).

## FEAT-OPS-018 — Operations Dashboard (Dashboard vận hành: theo dõi API, database, Redis, hàng đợi)

- **Mô tả:** Màn hình Operations Center tổng hợp: **API** (request/giây, tỷ lệ 4xx/5xx, p95/p99 theo nhóm route `booking.*`, `payment.*`, `queue.*`…), **database** (kết nối đang dùng/tối đa qua PgBouncer, lock wait, số truy vấn chậm, tuổi WAL archive), **Redis** (khi bật: bộ nhớ, kết nối, hit ratio), **hàng đợi** (job queue depth, tuổi job cũ nhất, số job `DEAD`, outbox lag; số người chờ và tốc độ admission của phòng chờ MOD-05), **edge** (upstream ready, số request bị rate limit). Dữ liệu lấy từ Prometheus qua backend theo **danh mục truy vấn cố định** — client không gửi PromQL.
- **Mục đích:** Operator thấy nút thắt trong cửa sổ mở bán mà không cần quyền Grafana; đội kỹ thuật vẫn dùng Grafana để phân tích sâu. Đây là "dashboard hệ thống/kỹ thuật" thuộc MOD-14 theo [spec-v2-mapping §4](../../04-requirements/spec-v2-mapping.md#4-chức-năng-dùng-chung-mục-v-của-đặc-tả); dashboard nghiệp vụ thuộc module tương ứng, khung báo cáo thuộc MOD-11.
- **Actor:** ROLE-07 Operator; ROLE-09 Admin, ROLE-10 Super Admin (chỉ đọc).
- **Điều kiện trước:** FEAT-OPS-009; exporter PostgreSQL (và Redis khi bật) trong profile observability.
- **Điều kiện sau:** Panel hiển thị khoảng 15 phút – 24 giờ; ngưỡng màu lấy từ alert rule tương ứng (FEAT-OPS-012).
- **Input:** `range` (`15m`/`1h`/`6h`/`24h`), `group` (`api`/`database`/`redis`/`queues`/`edge`).
- **Output:** Chuỗi thời gian đã tổng hợp (bước ≥ 15 giây) và trạng thái ngưỡng của từng panel.
- **Business Rules:** BR-OPS-039, BR-OPS-022.
- **Main Flow:** UC-OPS-017: 1) Operator mở SCR-OPS-004. 2) FE gọi API-OPS-009 cho từng nhóm. 3) Backend điền tham số vào truy vấn trong danh mục, gọi Prometheus HTTP API, cache 10 giây. 4) Panel vượt ngưỡng có link sang SCR-OPS-001/002 hoặc runbook.
- **Alternative Flow:** Redis tắt → nhóm Redis hiện "Không sử dụng". Stack observability chưa bật (Phase 2 rút gọn) → nhóm `queues` đọc trực tiếp từ DB (queue depth, outbox lag), các nhóm khác hiện "Chưa có nguồn số liệu".
- **Exception Flow:** Prometheus không phản hồi → 503 `OPS_METRICS_BACKEND_UNAVAILABLE`; UI giữ số liệu cũ kèm thời điểm.
- **Validation:** [validations.md §2](validations.md#2-tham-số-api-và-job).
- **Permissions:** PERM-OPS-001.
- **Màn hình:** SCR-OPS-004.
- **API dự kiến:** API-OPS-009.
- **Dependencies:** FEAT-OPS-009, FEAT-OPS-011, FEAT-OPS-012; MOD-05 (metric phòng chờ).
- **Phase:** Phase 2 (API, database, hàng đợi) → Phase 5 (Redis, edge, liên kết trace).
- **Acceptance Criteria:** AC-OPS-021.
- **Implementation Status:** ⬜ Not Started (Planned).

## FEAT-OPS-019 — Rate Limiting (Giới hạn tần suất)

- **Mô tả:** Hai lớp: (1) **edge** — giới hạn thô theo IP tại reverse proxy chống flood; (2) **ứng dụng** — guard theo **nhóm route × khóa** (`userId` khi đã đăng nhập, ngược lại IP đã băm) bằng token bucket; giá trị nằm trong `system_limits` với tiền tố `ratelimit.` (FEAT-OPS-024). Cơ chế dùng chung cho MOD-01 (đăng nhập), MOD-04 (tạo hold), MOD-05 (join phòng chờ — ngưỡng do BR-WRM-012 quy định, OPS chỉ cung cấp cơ chế), MOD-08 (thanh toán).
- **Mục đích:** Chặn script chiếm ghế và bảo vệ PostgreSQL lúc mở bán. Rate limit **không thay thế** điều tốc công bằng của Waiting Room (MOD-05) và Fair Access (MOD-16).
- **Actor:** Hệ thống; `infra-admin` (lớp edge); ROLE-10 Super Admin (giá trị lớp ứng dụng qua FEAT-OPS-024).
- **Điều kiện trước:** Danh mục nhóm route trong registry code.
- **Điều kiện sau:** Request vượt giới hạn nhận 429 và không chạm bảng nghiệp vụ.
- **Input:** Request + khóa; `ratelimit.<group>.per_minute`, `ratelimit.<group>.burst`.
- **Output:** Cho qua, hoặc 429 `OPS_RATE_LIMITED` kèm `Retry-After`, `RateLimit-Limit`, `RateLimit-Remaining`; metric `vticket_rate_limited_total{group}`.
- **Business Rules:** BR-OPS-027, BR-OPS-010, BR-OPS-032.
- **Main Flow:** 1) Proxy kiểm tra giới hạn IP. 2) Guard xác định nhóm route và khóa. 3) Lấy token từ bucket (in-process; Redis nếu ADR-008 chấp nhận). 4) Còn token → xử lý; hết → 429.
- **Alternative Flow:** Sau ADR-008: bucket tập trung trên Redis nên giới hạn đúng trên nhiều replica.
- **Exception Flow:** Kho bucket tập trung lỗi → fallback in-process theo từng replica (BR-OPS-010), ghi cảnh báo; không chặn toàn bộ traffic.
- **Validation:** [validations.md §5](validations.md#5-edge-rate-limit-và-object-storage).
- **Permissions:** Đổi giá trị: PERM-OPS-007; lớp edge ngoài RBAC.
- **Màn hình:** Giá trị trên SCR-OPS-009; số request bị chặn trên SCR-OPS-004.
- **API dự kiến:** Không riêng (API-OPS-018, API-OPS-019).
- **Dependencies:** FEAT-OPS-016, FEAT-OPS-024, ADR-008.
- **Phase:** Phase 2 (in-process cho đăng nhập, giữ ghế, thanh toán) → Phase 5 (bucket tập trung; ngưỡng edge theo kết quả benchmark MOD-13).
- **Acceptance Criteria:** AC-OPS-022.
- **Implementation Status:** ⬜ Not Started (Planned).

## FEAT-OPS-020 — Administrative Access Control (Kiểm soát truy cập quản trị)

- **Mô tả:** Lớp bảo vệ bổ sung cho Admin Portal `/admin/...`, Operations Center `/ops/...` và mặt phẳng hạ tầng: (1) guard API `/api/v1/admin/*`, `/api/v1/ops/*` yêu cầu permission (RBAC của MOD-01) **và** access token đã qua xác thực hai lớp (claim `amr` chứa `mfa` — FEAT-ACC-008) cho ROLE-09/ROLE-10 và cho thao tác ghi của ROLE-07; (2) allowlist IP tùy chọn tại edge cho `/admin` và `/api/v1/admin` (`ADMIN_IP_ALLOWLIST`); (3) mọi thao tác ghi quản trị của MOD-14 ghi `audit_logs` qua `AuditService`; (4) rà soát định kỳ thành viên nhóm hạ tầng (`infra-admin`, `on-call`) và required reviewer của GitHub Environments.
- **Mục đích:** Lộ mật khẩu một tài khoản quản trị không đủ để đổi giới hạn hệ thống, bật bảo trì hay sửa mẫu thông báo.
- **Actor:** Hệ thống (guard); `infra-admin` (allowlist, rà soát); ROLE-10 Super Admin (nhận kết quả rà soát).
- **Điều kiện trước:** FEAT-ACC-008 (2FA) và RBAC của MOD-01.
- **Điều kiện sau:** Request quản trị thiếu MFA hoặc ngoài allowlist bị từ chối trước controller.
- **Input:** JWT (permission, `amr`), IP nguồn (từ header của proxy tin cậy).
- **Output:** Cho qua, hoặc 403 `OPS_ADMIN_MFA_REQUIRED` / 403 `OPS_ADMIN_NETWORK_DENIED`.
- **Business Rules:** BR-OPS-028, BR-OPS-021.
- **Main Flow:** 1) Proxy kiểm tra allowlist (nếu bật). 2) Guard xác thực JWT, kiểm tra permission. 3) Kiểm tra claim MFA theo BR-OPS-028. 4) Controller thực thi, ghi audit.
- **Alternative Flow:** `local`/`test` có thể tắt yêu cầu MFA (`ADMIN_MFA_REQUIRED=false`) — bị cấm ở `staging`, `demo`.
- **Exception Flow:** Token cấp trước khi người dùng bật 2FA → 403 `OPS_ADMIN_MFA_REQUIRED`, FE chuyển tới luồng bật 2FA của MOD-01; break-glass Super Admin ([role-overview §5](../../05-roles-permissions/role-overview.md#5-admin-và-super-admin-không-được)) vẫn phải qua MFA.
- **Validation:** [validations.md §1](validations.md#1-biến-môi-trường) (`ADMIN_MFA_REQUIRED`, `ADMIN_IP_ALLOWLIST`).
- **Permissions:** Áp dụng lên mọi PERM-OPS (trừ PERM-OPS-010/011) và permission quản trị của module khác dưới `/admin`, `/ops`.
- **Màn hình:** Không riêng (trang 403 chuẩn kèm hướng dẫn bật 2FA).
- **API dự kiến:** Không riêng; áp dụng cho API-OPS-003, API-OPS-005..011, API-OPS-013..016, API-OPS-018..023, API-OPS-027..029.
- **Dependencies:** MOD-01 (FEAT-ACC-008, RBAC), FEAT-OPS-016, FEAT-OPS-021.
- **Phase:** Phase 1 (guard permission + audit) → Phase 5 (MFA bắt buộc, allowlist IP, rà soát định kỳ).
- **Acceptance Criteria:** AC-OPS-023.
- **Implementation Status:** ⬜ Not Started (Planned).

## FEAT-OPS-021 — Shared Kernel Platform Tables (Bảng nền tảng dùng chung: audit, event log, outbox, idempotency)

- **Mô tả:** MOD-14 **vận hành** các bảng shared kernel cần từ Phase 1: `domain_events` + `outbox_messages` (ADR-007), `audit_logs` (ghi qua `AuditService` — [audit-logging.md](../../15-security/audit-logging.md)), `idempotency_records` (ghi qua `IdempotencyService`), `processed_events`. Schema và service interface thuộc shared kernel; OPS chịu trách nhiệm migration, GRANT append-only, index, job dọn dữ liệu hết hạn (chỉ `idempotency_records`, `outbox_messages` đã giao, `processed_events`) và giám sát kích thước.
- **Mục đích:** Audit Log, idempotency và event log có từ ngày đầu (ghi chú cuối mục X đặc tả v2, [spec-v2-mapping §2](../../04-requirements/spec-v2-mapping.md#2-ưu-tiên-5-phase-thay-cho-mvpp1p2)) để Phase 2 bán vé không phải bổ sung ngược. Tra cứu/xuất audit thuộc MOD-20 TTM.
- **Actor:** `developer`, `ci-bot`; module nghiệp vụ (ghi qua service).
- **Điều kiện trước:** FEAT-OPS-004.
- **Điều kiện sau:** `vticket_app` chỉ INSERT/SELECT trên `audit_logs`, `domain_events`; job `ops.prune-kernel` chạy theo lịch.
- **Input:** Migration kernel; retention (BR-OPS-029).
- **Output:** Bảng + GRANT + job dọn + metric `vticket_kernel_table_rows{table}`.
- **Business Rules:** BR-OPS-029, BR-OPS-021, BR-OPS-011.
- **Main Flow:** 1) Migration tạo bảng kernel trong schema `kernel`. 2) Migration GRANT theo BR-OPS-021. 3) Job nền trong process `api` (ADR-018 Proposed) đăng ký job `ops.prune-kernel` (hằng giờ, singleton). 4) Metric kích thước và số bản ghi hết hạn.
- **Alternative Flow:** Không có.
- **Exception Flow:** Job dọn lỗi → `idempotency_records` phình nhưng không ảnh hưởng đúng-sai (bản ghi hết hạn bị bỏ qua khi tra cứu); cảnh báo P3.
- **Validation:** CI lint SQL: không có `UPDATE`/`DELETE` trên `audit_logs`, `domain_events` trong mã nguồn.
- **Permissions:** Ngoài RBAC (migration). Tra cứu/xuất audit: permission của MOD-20.
- **Màn hình:** Không (tra cứu audit ở MOD-20).
- **API dự kiến:** Không.
- **Dependencies:** ADR-007, FEAT-OPS-004, FEAT-OPS-007; MOD-20 (đọc).
- **Phase:** Phase 1.
- **Acceptance Criteria:** AC-OPS-024.
- **Implementation Status:** ⬜ Not Started (Planned).

## FEAT-OPS-022 — Feature Flags (Cờ tính năng)

- **Mô tả:** Bảng `feature_flags` cấp nền tảng, hai loại: `RELEASE` (bật tính năng theo phase, ví dụ `resale.marketplace_enabled`, `recommendation.explain_enabled`) và `KILL_SWITCH` (tắt nhanh tính năng không lõi khi sự cố, ví dụ `notification.sms_enabled`, `recommendation.enabled`). Đánh giá phía server qua `FeatureFlagService` (cache tối đa 5 giây mỗi replica, làm mới khi nhận event nội bộ `ops.feature_flag.changed`); cờ `is_public=true` được trả cho frontend để ẩn/hiện giao diện.
- **Mục đích:** Đưa code của phase sau lên mà chưa bật; tắt nhanh chức năng phụ đang lỗi mà không deploy.
- **Actor:** ROLE-09 Admin, ROLE-10 Super Admin (đổi); ROLE-07 Operator (xem).
- **Điều kiện trước:** Cờ khai báo trong registry code (key, loại, giá trị mặc định an toàn, module sở hữu) và được đồng bộ vào bảng khi khởi động.
- **Điều kiện sau:** Giá trị mới có hiệu lực trên mọi replica ≤ 5 giây (đề xuất); audit có lý do.
- **Input:** `flagKey`, `enabled`, `reason`, `version`.
- **Output:** Cờ cập nhật; event nội bộ `ops.feature_flag.changed`.
- **Business Rules:** BR-OPS-030.
- **Main Flow:** UC-OPS-011.
- **Alternative Flow:** Cờ có trong registry nhưng chưa có trong bảng → dùng giá trị mặc định trong code.
- **Exception Flow:** Xung đột version → 409 `OPS_VERSION_CONFLICT`; key không tồn tại → 404 `OPS_FLAG_NOT_FOUND`.
- **Validation:** [validations.md §6](validations.md#6-cấu-hình-vận-hành-feature-flag-bảo-trì-giới-hạn).
- **Permissions:** PERM-OPS-004 (xem), PERM-OPS-005 (đổi).
- **Màn hình:** SCR-OPS-007.
- **API dự kiến:** API-OPS-010, API-OPS-011, API-OPS-012.
- **Dependencies:** FEAT-OPS-021 (audit), FEAT-OPS-006 (event nội bộ), FEAT-OPS-020.
- **Phase:** Phase 2.
- **Acceptance Criteria:** AC-OPS-025.
- **Implementation Status:** ⬜ Not Started (Planned).

## FEAT-OPS-023 — Maintenance Mode (Chế độ bảo trì)

- **Mô tả:** Lên lịch cửa sổ bảo trì (`maintenance_windows`) với phạm vi `READ_ONLY` (cho xem sự kiện, vé, đơn; chặn thao tác ghi) hoặc `FULL` (mọi API nghiệp vụ trả 503, frontend hiện trang bảo trì). Người dùng được báo trước (banner trên 6 portal + thông báo loại `SYSTEM_MAINTENANCE` qua FEAT-OPS-027). Khi cửa sổ bắt đầu/kết thúc, OPS phát event nội bộ `ops.maintenance_window.started` / `ops.maintenance_window.ended` để module nghiệp vụ phản ứng theo quy tắc của chính module (ví dụ MOD-04 xử lý hold đang mở).
- **Mục đích:** Nâng cấp hoặc khôi phục DB mà không để khách giữ ghế rồi mất ghế giữa chừng hay thanh toán dở dang.
- **Actor:** ROLE-10 Super Admin (tạo, kể cả khẩn cấp), ROLE-09 Admin (tạo cửa sổ báo trước), ROLE-07 Operator (xem), mọi người dùng (nhận banner).
- **Điều kiện trước:** Không có sales phase đang mở hoặc sắp mở trong khoảng (BR-OPS-031), hoặc suất diễn liên quan đã được tạm dừng bán qua MOD-02.
- **Điều kiện sau:** Trong cửa sổ `ACTIVE`, middleware chặn request không thuộc allowlist với 503 `OPS_MAINTENANCE_MODE` + `Retry-After` theo `endsAt`.
- **Input:** `title`, `message`, `scope`, `startsAt`, `endsAt`, `reason`, `emergency`.
- **Output:** Cửa sổ `SCHEDULED` → `ACTIVE` → `COMPLETED`; WS `system.maintenance_changed`.
- **Business Rules:** BR-OPS-031.
- **Main Flow:** UC-OPS-012, WF-OPS-010.
- **Alternative Flow:** Bảo trì khẩn cấp (chỉ Super Admin, `emergency=true`, bắt đầu ngay, lý do bắt buộc) — dùng khi khôi phục sau sự cố (FEAT-OPS-025); kết thúc sớm → `COMPLETED` với `ended_at` thực tế.
- **Exception Flow:** Chồng lấn sales phase → 409 `OPS_MAINTENANCE_CONFLICTS_SALES`; chồng lấn cửa sổ khác hoặc `endsAt ≤ startsAt` → 400 `OPS_MAINTENANCE_INVALID_WINDOW`; hủy cửa sổ đã `ACTIVE` → 409 `OPS_MAINTENANCE_INVALID_STATE`.
- **Validation:** [validations.md §6](validations.md#6-cấu-hình-vận-hành-feature-flag-bảo-trì-giới-hạn).
- **Permissions:** PERM-OPS-004 (xem), PERM-OPS-006 (quản lý); API trạng thái hệ thống công khai, không cần xác thực.
- **Màn hình:** SCR-OPS-008 (quản trị), SCR-OPS-013 (trang bảo trì), banner toàn cục.
- **API dự kiến:** API-OPS-013, API-OPS-014, API-OPS-015, API-OPS-016, API-OPS-017.
- **Dependencies:** MOD-02 (lịch `sales_phases`, tạm dừng bán), MOD-04 (phản ứng với hold), MOD-08 (danh sách route hoàn tất thanh toán được phép trong `READ_ONLY`), FEAT-OPS-027, FEAT-OPS-016.
- **Phase:** Phase 2.
- **Acceptance Criteria:** AC-OPS-026.
- **Implementation Status:** ⬜ Not Started (Planned).

## FEAT-OPS-024 — System Limits (Cấu hình giới hạn hệ thống)

- **Mô tả:** Bảng `system_limits` chứa **trần cấp nền tảng** và ngưỡng kỹ thuật, đọc qua `SystemLimitService`: trần số vé/đơn `platform.order.max_tickets_cap` (6 — theo mục tiêu), sàn/trần thời gian giữ ghế `platform.hold.ttl_seconds_min`/`platform.hold.ttl_seconds_max`, số ghế tối đa mỗi sơ đồ `platform.map.max_seats` (50.000 — quy mô mục tiêu nghiên cứu, chưa đo), kích thước upload, số dòng xuất tối đa, kích thước lô thông báo, thời điểm báo trước hết hạn giữ ghế `notification.hold_expiring_lead_seconds`, giá trị rate limit `ratelimit.*`. Policy cấp sự kiện/tổ chức ([domain-model §5](../../08-system-design/domain-model.md#5-chính-sách-cấu-hình-mặc-định-configurable-policy), ví dụ `order.max_tickets`) do module sở hữu lưu và **không được vượt trần**.
- **Mục đích:** Một nơi duy nhất, có audit, để chỉnh ngưỡng kỹ thuật theo kết quả benchmark (MOD-13) mà không deploy.
- **Actor:** ROLE-10 Super Admin (đổi); ROLE-07, ROLE-09 (xem); module nghiệp vụ (đọc qua service).
- **Điều kiện trước:** Khóa khai báo trong registry code với kiểu, đơn vị, khoảng an toàn `[min, max]`, module sở hữu.
- **Điều kiện sau:** Giá trị mới áp dụng cho request mới; hold, đơn, cấu hình sự kiện đã tạo không bị sửa.
- **Input:** `limitKey`, `value`, `reason`, `version`.
- **Output:** Giới hạn cập nhật; event nội bộ `ops.system_limit.changed`.
- **Business Rules:** BR-OPS-032.
- **Main Flow:** UC-OPS-013.
- **Alternative Flow:** Hạ trần thấp hơn policy của sự kiện đang tồn tại → module sở hữu áp dụng `min(policy, trần)` cho request mới và hiển thị cảnh báo trên màn hình cấu hình của mình.
- **Exception Flow:** Ngoài khoảng an toàn → 422 `OPS_LIMIT_OUT_OF_RANGE`; xung đột version → 409 `OPS_VERSION_CONFLICT`; key không tồn tại → 404 `OPS_LIMIT_NOT_FOUND`.
- **Validation:** [validations.md §6](validations.md#6-cấu-hình-vận-hành-feature-flag-bảo-trì-giới-hạn).
- **Permissions:** PERM-OPS-004 (xem), PERM-OPS-007 (đổi).
- **Màn hình:** SCR-OPS-009.
- **API dự kiến:** API-OPS-018, API-OPS-019.
- **Dependencies:** FEAT-OPS-021; tiêu thụ: MOD-02, MOD-03, MOD-04, MOD-11, FEAT-OPS-019, FEAT-OPS-027.
- **Phase:** Phase 2.
- **Acceptance Criteria:** AC-OPS-027.
- **Implementation Status:** ⬜ Not Started (Planned).

## FEAT-OPS-025 — Disaster Recovery Plan & Recovery Time Tracking (Kế hoạch phục hồi sau sự cố và theo dõi thời gian phục hồi)

- **Mô tả:** Kế hoạch phục hồi (DR plan) cho các kịch bản: mất host Docker, hỏng PostgreSQL/đĩa, xóa nhầm dữ liệu, lộ secret, mất object storage — mỗi kịch bản có người chịu trách nhiệm, điều kiện kích hoạt, bước thực hiện, RTO/RPO mục tiêu (**đề xuất**). Mỗi lần kiểm chứng hằng đêm, diễn tập hoặc khôi phục thật được ghi vào `recovery_runs` với các mốc: phát hiện, bắt đầu restore, khôi phục xong, kiểm tra invariant đạt, chuyển traffic — để tính RTO/RPO **đo được** và xem xu hướng qua các lần.
- **Mục đích:** RTO/RPO trong BR-OPS-018 chỉ là đề xuất; chỉ số đo thật từ drill mới được dùng khi báo cáo.
- **Actor:** `infra-admin` (thực hiện, ghi mốc qua CLI runbook); ROLE-10 Super Admin (xác nhận chuyển traffic khi khôi phục thật — người thứ hai); ROLE-07 Operator, ROLE-09 Admin (xem).
- **Điều kiện trước:** FEAT-OPS-013, FEAT-OPS-014; DR plan được review và lưu trong repo ([backup-recovery.md](../../16-devops/backup-recovery.md)).
- **Điều kiện sau:** `recovery_runs` có bản ghi `SUCCEEDED`/`FAILED` với `rto_seconds`, `rpo_seconds`, số vi phạm invariant.
- **Input:** Loại (`NIGHTLY_VERIFY`/`DRILL`/`REAL_RESTORE`), kịch bản, thời điểm mục tiêu, các mốc thời gian.
- **Output:** Lịch sử phục hồi và xu hướng RTO trên SCR-OPS-006; metric `vticket_recovery_rto_seconds{type}`.
- **Business Rules:** BR-OPS-033, BR-OPS-019.
- **Main Flow:** UC-OPS-018, WF-OPS-011.
- **Alternative Flow:** `NIGHTLY_VERIFY` (FEAT-OPS-013) ghi bản ghi tự động, không tính RTO thao tác người.
- **Exception Flow:** Kiểm tra invariant thất bại → `FAILED`, không chuyển traffic, cảnh báo P2; mốc thời gian nhập sai thứ tự → CLI từ chối.
- **Validation:** [validations.md §8](validations.md#8-recovery-runs).
- **Permissions:** PERM-OPS-014 (xem); ghi bằng CLI hạ tầng (ngoài RBAC, `infra-admin`).
- **Màn hình:** SCR-OPS-006.
- **API dự kiến:** API-OPS-029.
- **Dependencies:** FEAT-OPS-013, FEAT-OPS-014, FEAT-OPS-023 (bảo trì khẩn cấp), FEAT-OPS-027 (thông báo người dùng); WF28 (WF-GEN-028).
- **Phase:** Phase 5.
- **Acceptance Criteria:** AC-OPS-028.
- **Implementation Status:** ⬜ Not Started (Planned).

## FEAT-OPS-026 — Notification Channels & Delivery (Kênh gửi, giao và gửi lại thông báo)

- **Mô tả:** Notification Service giao một thông báo tới các kênh: **in-app** (bản ghi `notifications` + WS `notification.created` tới room riêng của người dùng), **email** (SMTP; mọi môi trường của dự án dùng SMTP sink như Mailpit — không gửi tới hộp thư thật), **SMS mô phỏng** (adapter ghi vào sink nội bộ, không qua nhà mạng), **push** (adapter mô phỏng + WS ở Phase 5; Web Push thật là quyết định mở). Mỗi kênh ngoài in-app là một bản ghi `notification_deliveries` có vòng đời riêng, retry tự động theo backoff; thất bại cuối cùng phát `notification.delivery.failed`; Operator **gửi lại** delivery `FAILED`.
- **Mục đích:** Khách không bỏ lỡ "đến lượt mua" hay "vé đã phát hành" khi một kênh lỗi; lỗi gửi có dấu vết và xử lý được.
- **Actor:** Hệ thống (job nền trong `api` — ADR-018 Proposed); ROLE-07 Operator, ROLE-10 Super Admin (xem, gửi lại).
- **Điều kiện trước:** Notification đã được tạo (FEAT-OPS-027); kênh được bật (cờ `notification.<channel>_enabled`) và tùy chọn của người nhận (`notification_preferences`, MOD-01) cho phép.
- **Điều kiện sau:** Delivery ở `SENT`, `FAILED` hoặc `SKIPPED` (người dùng tắt kênh, không có địa chỉ, kênh bị tắt).
- **Input:** `notificationId`, kênh; địa chỉ đích lấy từ MOD-01 **tại thời điểm gửi**.
- **Output:** Trạng thái delivery; event `notification.delivery.failed`; metric `vticket_notification_deliveries_total{channel,status}`.
- **Business Rules:** BR-OPS-035, BR-OPS-038, BR-OPS-034.
- **Main Flow:** WF-OPS-009.
- **Alternative Flow:** Gửi lại thủ công (UC-OPS-016) dùng lại nội dung đã render (snapshot), không render lại theo template mới.
- **Exception Flow:** Adapter lỗi tạm thời → `RETRY_SCHEDULED`; lỗi vĩnh viễn (địa chỉ không hợp lệ) → `FAILED` ngay, không retry; kênh bị tắt bằng kill switch → `SKIPPED` kèm lý do.
- **Validation:** [validations.md §7](validations.md#7-notification-center).
- **Permissions:** PERM-OPS-012 (xem delivery), PERM-OPS-013 (gửi lại).
- **Màn hình:** SCR-OPS-005; chuông thông báo và SCR-OPS-012 (in-app).
- **API dự kiến:** API-OPS-027, API-OPS-028; WS `notification.created`.
- **Dependencies:** FEAT-OPS-007 (job), FEAT-OPS-022 (kill switch kênh), MOD-01 (địa chỉ liên hệ, `notification_preferences`).
- **Phase:** Phase 1 (in-app, email qua SMTP sink) → Phase 2 (retry tự động, gửi lại, `notification.delivery.failed`) → Phase 5 (SMS mô phỏng, push).
- **Acceptance Criteria:** AC-OPS-029.
- **Implementation Status:** ⬜ Not Started (Planned).

## FEAT-OPS-027 — Event-driven Notification Dispatch (Phát thông báo theo domain event)

- **Mô tả:** Notification Dispatcher tiêu thụ domain event qua outbox relay, tra **danh mục loại thông báo** dưới đây để chọn template của module nghiệp vụ, xác định người nhận (từ payload, hoặc qua resolver do module sở hữu template cung cấp qua service interface), kiểm tra `notification_preferences` (MOD-01), render và tạo `notifications` + deliveries. OPS **không chứa luật nghiệp vụ**: điều kiện "có cần báo không" nằm ở module phát event.

| Loại (`notification_type`) | Event kích hoạt | Template + người nhận | Kênh mặc định | Bắt buộc? | Phase |
|---|---|---|---|---|---|
| `SALE_OPENING` — mở bán | `catalog.performance.sales_opened`, `catalog.sales_phase.opened` | MOD-02 EVT; người đã bật nhắc mở bán cho sự kiện (tùy chọn ở MOD-01) | In-app, email, push | Không — chỉ khi người dùng opt-in | Phase 2 |
| `QUEUE_TURN` — đến lượt | `queue.entry.admitted` | MOD-05 WRM; người nhận trong payload | In-app (WS), push, email | Có (in-app) | Phase 2 |
| `HOLD_EXPIRING` — sắp hết hạn giữ ghế | Job hẹn giờ sinh từ `booking.hold.created` | MOD-04 BKG; chủ hold | In-app (WS), push | Có (in-app) | Phase 2 |
| `PAYMENT_SUCCEEDED` — thanh toán thành công | `payment.payment.succeeded` | MOD-08 PAY; người mua | In-app, email | Có | Phase 2 |
| `TICKET_ISSUED` — phát hành vé | `ticket.ticket.issued`, `ticket.ticket.reissued` | MOD-09 TKT; chủ vé | In-app, email | Có | Phase 2 |
| `EVENT_CHANGED` — thay đổi sự kiện | `catalog.event.postponed`, `catalog.event.cancelled`, `catalog.performance.postponed`, `catalog.performance.cancelled`; `recovery.offer.sent` | MOD-02 EVT (chủ vé hợp lệ tra qua MOD-09); MOD-12 RCV cho đề nghị đổi ghế | In-app, email, SMS mô phỏng | Có | Phase 2 (EVT) → Phase 4 (RCV) |
| `REFUND` — hoàn tiền | `payment.refund.approved`, `payment.refund.succeeded`, `payment.refund.failed` | MOD-08 PAY; người mua | In-app, email | Có | Phase 2 (đơn lẻ) → Phase 4 (hàng loạt) |
| `TICKET_TRANSFER` — chuyển nhượng vé | `ticket.transfer.requested`, `ticket.transfer.accepted`, `ticket.ticket.transferred` | MOD-09 TKT; người chuyển và người nhận | In-app, email | Có | Phase 2 |
| `ACCOUNT` — tài khoản & phê duyệt (ngoài danh sách §V.1) | `identity.user.registered`, `identity.organization.verified`, `identity.approval.approved`, `identity.approval.rejected` | MOD-01 ACC | In-app, email | Có | Phase 1 |
| `SYSTEM_MAINTENANCE` — bảo trì (ngoài danh sách §V.1) | `ops.maintenance_window.scheduled` (nội bộ OPS) | MOD-14 OPS; người dùng hoạt động trong 30 ngày gần nhất (đề xuất) | In-app, email | Có (in-app) | Phase 2 |

- **Mục đích:** Một cơ chế thông báo duy nhất cho 20 module; module nghiệp vụ chỉ phát event và cung cấp template.
- **Actor:** Hệ thống; module nghiệp vụ (cung cấp template + resolver).
- **Điều kiện trước:** Template `ACTIVE` cho loại × kênh × locale `vi` (FEAT-OPS-028).
- **Điều kiện sau:** Mỗi (event, loại, người nhận) tạo **tối đa một** notification (BR-OPS-034).
- **Input:** Event envelope (`eventId`, `type`, `correlationId`, `payload`).
- **Output:** `notifications`, `notification_deliveries`; WS `notification.created`.
- **Business Rules:** BR-OPS-034, BR-OPS-011, BR-OPS-012.
- **Main Flow:** WF-OPS-008.
- **Alternative Flow:** `HOLD_EXPIRING` không có domain event riêng: khi nhận `booking.hold.created`, dispatcher enqueue job hẹn giờ tại `expiresAt − notification.hold_expiring_lead_seconds` (system limit, đề xuất 60 giây); khi chạy, hỏi trạng thái hold qua service interface của MOD-04 và chỉ báo nếu hold còn `ACTIVE`. Thông báo hàng loạt (hủy sự kiện, hoàn tiền hàng loạt 10.000 giao dịch — mục tiêu nghiên cứu) chia lô theo `notification.bulk_batch_size`.
- **Exception Flow:** Không có template `ACTIVE` → không tạo notification, log `OPS_TEMPLATE_NOT_FOUND` + metric, cảnh báo P3; render thiếu biến → delivery `FAILED` với `OPS_TEMPLATE_RENDER_FAILED`.
- **Validation:** Event type phải thuộc danh mục; ID người nhận phải tồn tại ở MOD-01 (người dùng đã bị xóa — `identity.user.deleted` — bị bỏ qua).
- **Permissions:** Không áp dụng (nội bộ).
- **Màn hình:** Không riêng (kết quả ở SCR-OPS-012, SCR-OPS-005).
- **API dự kiến:** Không công khai.
- **Dependencies:** FEAT-OPS-006, FEAT-OPS-026, FEAT-OPS-028; module phát event: MOD-01, MOD-02, MOD-04, MOD-05, MOD-08, MOD-09, MOD-12.
- **Phase:** Theo cột Phase của danh mục (Phase 1 → Phase 4).
- **Acceptance Criteria:** AC-OPS-030.
- **Implementation Status:** ⬜ Not Started (Planned).

## FEAT-OPS-028 — Notification Template Management (Quản lý mẫu thông báo)

- **Mô tả:** Template xác định bởi `template_code` (tiền tố mã module, ví dụ `PAY.PAYMENT_SUCCEEDED`) × kênh × locale, có phiên bản. Module nghiệp vụ khai báo template mặc định trong code (seed phiên bản 1) cùng **danh sách biến cho phép**; Admin chỉnh nội dung tạo phiên bản `DRAFT`, xem trước với dữ liệu mẫu, kích hoạt thành `ACTIVE` (phiên bản đang `ACTIVE` chuyển `RETIRED`). Phiên bản đã kích hoạt là bất biến; mỗi notification lưu `template_version` đã dùng.
- **Mục đích:** Sửa câu chữ (ví dụ hướng dẫn check-in, giờ mở cổng) không cần deploy, nhưng không phá vỡ biến dữ liệu.
- **Actor:** ROLE-09 Admin, ROLE-10 Super Admin (quản lý); ROLE-07 Operator (xem); module nghiệp vụ (seed).
- **Điều kiện trước:** `template_code` tồn tại trong registry do module đăng ký.
- **Điều kiện sau:** Đúng một phiên bản `ACTIVE` cho mỗi (template_code, channel, locale).
- **Input:** `channel`, `locale`, `subject`, `body`.
- **Output:** Phiên bản mới; bản xem trước đã render.
- **Business Rules:** BR-OPS-036.
- **Main Flow:** UC-OPS-014.
- **Alternative Flow:** Quay về nội dung cũ = tạo phiên bản mới sao chép từ phiên bản cũ rồi kích hoạt (không mở lại phiên bản `RETIRED`).
- **Exception Flow:** Body dùng biến ngoài danh sách → 422 `OPS_TEMPLATE_VARIABLE_NOT_ALLOWED`; kích hoạt phiên bản không ở `DRAFT` → 409 `OPS_TEMPLATE_VERSION_NOT_DRAFT`; hai người kích hoạt đồng thời → một người nhận 409 `OPS_VERSION_CONFLICT`.
- **Validation:** [validations.md §7](validations.md#7-notification-center).
- **Permissions:** PERM-OPS-008 (xem, preview), PERM-OPS-009 (tạo phiên bản, kích hoạt).
- **Màn hình:** SCR-OPS-010, SCR-OPS-011.
- **API dự kiến:** API-OPS-020, API-OPS-021, API-OPS-022, API-OPS-023.
- **Dependencies:** FEAT-OPS-021 (audit); module nghiệp vụ (seed template).
- **Phase:** Phase 1 (template seed trong code, chỉ đọc) → Phase 2 (Admin chỉnh sửa, xem trước, kích hoạt).
- **Acceptance Criteria:** AC-OPS-031.
- **Implementation Status:** ⬜ Not Started (Planned).

## FEAT-OPS-029 — Notification Inbox (Hộp thông báo và đánh dấu đã đọc)

- **Mô tả:** Mọi người dùng đã đăng nhập có hộp thông báo in-app: chuông + số chưa đọc trên header của 6 portal; trang đầy đủ `/me/notifications` trong Customer Portal (các portal khác mở cùng danh sách dạng panel bên phải). Lọc theo loại, chỉ chưa đọc; đánh dấu một/tất cả đã đọc; mở deep link tới tài nguyên (đơn, vé, sự kiện) — quyền xem tài nguyên vẫn do module sở hữu kiểm tra.
- **Mục đích:** Khách xem lại "vé đã phát hành", "hoàn tiền thành công" kể cả khi email bị lọc thư rác.
- **Actor:** ROLE-02 Customer và mọi role đã đăng nhập (ROLE-03..ROLE-10) — chỉ thông báo của chính mình.
- **Điều kiện trước:** Đã đăng nhập.
- **Điều kiện sau:** `read_at` được ghi; số chưa đọc giảm.
- **Input:** `type`, `unreadOnly`, `cursor`, `limit`; `notificationId`.
- **Output:** Danh sách + `unreadCount`.
- **Business Rules:** BR-OPS-037.
- **Main Flow:** UC-OPS-015.
- **Alternative Flow:** WS `notification.created` cập nhật chuông theo thời gian thực; mất WS → poll API-OPS-024 mỗi 60 giây.
- **Exception Flow:** Notification của người khác → 404 `OPS_NOTIFICATION_NOT_FOUND` (không tiết lộ tồn tại); đánh dấu lại thông báo đã đọc → 200, không đổi `read_at`.
- **Validation:** [validations.md §7](validations.md#7-notification-center).
- **Permissions:** PERM-OPS-010, PERM-OPS-011.
- **Màn hình:** SCR-OPS-012 (+ chuông toàn cục).
- **API dự kiến:** API-OPS-024, API-OPS-025, API-OPS-026.
- **Dependencies:** FEAT-OPS-026, FEAT-OPS-027; MOD-01 (xác thực).
- **Phase:** Phase 1 (Organizer nhận thông báo phê duyệt) → Phase 2 (Customer Portal).
- **Acceptance Criteria:** AC-OPS-032.
- **Implementation Status:** ⬜ Not Started (Planned).

# Technology Stack — V-TICKET 2.0

> Công nghệ dự kiến cho V-TICKET 2.0, lấy từ mindmap gốc ([mindmap/v-ticket.md §6](../mindmap/v-ticket.md)) làm baseline.
> Đã có khung Express, PostgreSQL và 15 route Identity. Phạm vi còn lại theo [tiến độ](../../../PROGRESS.md).
> Phiên bản đang dùng theo package.json và lockfile trong Backend và Frontend. Các thành phần mới chờ kiểm chứng.
> Cập nhật 20/12/2026 (lần 2) theo đặc tả v2: 6 portal, observability (OpenTelemetry/Prometheus/Grafana), object storage, kênh thông báo — đề xuất chi tiết của MOD-14 tại [technical-design MOD-14](../06-modules/14-infrastructure-devops/technical-design.md).

## 1. Quy ước trạng thái lựa chọn

| Trạng thái | Ý nghĩa | Ai được đổi |
|---|---|---|
| **Accepted** | Đã có ADR `Accepted` (từ quyết định D-xxx của mindmap) | Chỉ bằng ADR mới thay thế |
| **Proposed** | Có trong baseline mindmap hoặc đề xuất của tài liệu, chưa có ADR chốt | Có thể đổi khi khởi tạo, cần ghi ADR |
| **Pending PoC** | Chỉ chốt sau khi PoC tương ứng có số đo | Theo kết quả PoC |

## 2. Kiến trúc nền

| Lựa chọn | Lý do (gắn với V-TICKET) | Trạng thái | Tham chiếu |
|---|---|---|---|
| Modular Monolith, một deployable backend | Nhóm nhỏ, 20 module nhưng transaction giữ ghế → đơn → thanh toán cần nhất quán mạnh; tách microservice sớm làm tăng rủi ro R01 (phạm vi) | Accepted | [ADR-001](../18-decisions/ADR-001-modular-monolith.md) |
| PostgreSQL là nguồn sự thật trạng thái ghế | INV-001 (không bán trùng) cần transaction + constraint; Redis không bền vững bằng | Accepted | [ADR-002](../18-decisions/ADR-002-postgresql-seat-source-of-truth.md) |
| Canvas 2D cho sơ đồ ghế | 50.000 ghế/sự kiện (mục tiêu nghiên cứu) — DOM/SVG một node mỗi ghế không khả thi | Accepted | [ADR-006](../18-decisions/ADR-006-canvas-2d-seat-map.md) |
| Domain event log append-only + Transactional Outbox | Không mất sự kiện khi commit đơn/thanh toán; nền tảng cho Time Machine (MOD-20) | Proposed | [ADR-007](../18-decisions/ADR-007-transactional-outbox-event-log.md) |
| Allocation là thư viện hàm thuần | Dùng chung cho chọn ghế/tối ưu (MOD-06, MOD-15, MOD-17, MOD-18), Recovery (MOD-12), Simulation (MOD-19); test được không cần DB | Proposed | [ADR-009](../18-decisions/ADR-009-allocation-pure-library.md) |
| Dữ liệu mô phỏng ở schema `sim`/`lab` | INV-012 | Proposed | [ADR-010](../18-decisions/ADR-010-simulation-data-isolation.md) |
| Kiểm soát đồng thời khi giữ ghế: `UPDATE … WHERE status='AVAILABLE'` trong một transaction | Đơn giản, đúng theo DB; Redis lock là phương án so sánh | Pending PoC (PoC-01) | [ADR-012](../18-decisions/ADR-012-seat-hold-concurrency-control.md) |

## 3. Stack theo tầng

### 3.1. Frontend (`V-TICKET/Frontend`)

| Công nghệ | Vai trò trong V-TICKET | Trạng thái | Ghi chú |
|---|---|---|---|
| React + TypeScript (strict) | 6 portal theo đặc tả v2: Customer (`/`), Organizer (`/organizer/...`, gồm Seat Map Studio `/organizer/studio/...`), Staff (`/staff/...`), Finance (`/finance/...`), Operations Center (`/ops/...`, gồm analytics, simulation, lab), Admin (`/admin/...`) | Proposed (baseline) | Một SPA, phân vùng theo route prefix ([sitemap](../12-ui-ux/sitemap.md)) |
| Canvas 2D | Render sơ đồ ghế, hit-testing, zoom/pan | Accepted (ADR-006) | Đo bằng PoC-03 (render 50k ghế) |
| TanStack Query | Cache dữ liệu server (catalog, đơn, vé). **Không** refetch khi nhận `seat.status_changed`: trạng thái ghế đi qua snapshot + delta vào store riêng ([frontend-architecture.md](../12-ui-ux/frontend-architecture.md)) | Proposed (baseline) | Không dùng làm store trạng thái ghế realtime cho canvas (xem dưới) |
| Zustand | Store client: ghế đang chọn, viewport canvas, giỏ hàng tạm, undo/redo của Studio | Proposed (baseline) | Store ghế realtime dạng `Map<seatId, status>` cập nhật theo delta |
| Zod | Validate form và response API ở FE | Proposed (baseline) | Có thể dùng chung schema với BE — quyết định mở §5 |
| Build tool: Vite | Dev server nhanh, build SPA | Proposed (không có trong mindmap) | Chốt khi khởi tạo |
| Router: React Router | Route theo portal + guard theo role | Proposed (không có trong mindmap) | Chốt khi khởi tạo |
| WebSocket native (client `WebSocket` của trình duyệt) | Kênh `/ws` | Proposed (ADR-019) | Server dùng thư viện `ws`; không Socket.IO |
| WebGL (renderer thay thế) | Chỉ xét khi PoC-03 cho thấy Canvas 2D không đạt mục tiêu render | Ngoài baseline | Cần ADR thay thế ADR-006 — [spatial-indexing](../11-algorithms/spatial-indexing.md) |

### 3.2. Backend (`V-TICKET/Backend`)

| Công nghệ | Vai trò | Trạng thái | Ghi chú |
|---|---|---|---|
| Node.js 24 + Express 5 + TypeScript strict | Router theo module, composition root ở main.ts | Đang dùng | [ADR-015](../18-decisions/ADR-015-backend-express-pg.md) và [ADR-016](../18-decisions/ADR-016-clean-architecture-per-module.md) Accepted 21/12/2026 |
| REST `/api/v1` | API đồng bộ | Proposed (baseline) | [api-conventions](../10-api/api-conventions.md) |
| WebSocket gateway `/ws` | `seat.status_changed`, `queue.position_updated`, `hold.expiring` | Proposed (baseline) | Fan-out nhiều instance cần adapter (Redis/PG) — phụ thuộc ADR-008 |
| pg | SQL tham số hóa, transaction PostgreSQL | Đang dùng | Migration SQL đánh số + runner riêng (`dist/migrate.js`, TASK-031a); `withTransaction` có retry 40001/40P01 và timeout (TASK-089c) |
| Zod | Kiểm tra body, query và params tại HTTP | Đang dùng | Schema strict ở Identity |
| Logger JSON (ví dụ pino) | Log có `traceId`/`correlation_id`, không log PII/secret | Proposed | [monitoring](../16-devops/monitoring.md) |
| OpenTelemetry SDK | Trace, metric, log từ API và worker; metric `/metrics` dạng Prometheus exposition | Proposed (MOD-14) | Trace đầy đủ ở Phase 5 |
| Background jobs (expire hold, outbox relay, refund batch, giao thông báo, gửi lại khi lỗi) | MOD-14 `jobs` | Proposed (ADR-018) | Scheduler + outbox relay trong process API, mỗi job giữ `pg_try_advisory_lock`, lấy việc bằng `FOR UPDATE SKIP LOCKED`; không pg-boss, không worker riêng. Đường nâng cấp: `worker` cùng image khi PoC-01 đo thấy job làm tăng p95 API hoặc chạy ≥ 2 instance API; pg-boss/BullMQ chỉ khi backlog vượt năng lực một process theo số đo |
| Argon2id (`argon2` 0.45) | Hash mật khẩu | Đang dùng (MOD-01) | [authentication-security](../15-security/authentication-security.md) |

### 3.3. Dữ liệu

| Công nghệ | Vai trò | Trạng thái | Ghi chú |
|---|---|---|---|
| PostgreSQL | Nguồn sự thật: `performance_seats`, `seat_holds`, `orders`, sổ cái, `domain_events`, `audit_logs` | Accepted (ADR-002) | Schema `public` (vận hành), `sim`, `lab` (ADR-010) |
| Redis | Ứng viên: cache sơ đồ đã publish, rate limit, hàng đợi WRM, pub/sub WebSocket | Pending PoC (PoC-01, ADR-008) | **Không** là nguồn sự thật trạng thái ghế dù kết quả PoC thế nào |
| Object storage S3-compatible (MinIO trên Compose — đề xuất) | Ảnh sự kiện, tệp đính kèm hỗ trợ (MOD-09), vé PDF, file xuất báo cáo (MOD-11), backup/WAL; bucket riêng tư mặc định, presigned URL (FEAT-OPS-017) | Proposed — chọn sản phẩm là quyết định mở §5 | [technical-design MOD-14 §13](../06-modules/14-infrastructure-devops/technical-design.md#13-object-storage-feat-ops-017) |

### 3.4. Thuật toán

| Công nghệ | Vai trò | Trạng thái |
|---|---|---|
| Thư viện allocation TypeScript (mindmap: `packages/allocation`) | B1′ (quét cửa sổ trực tiếp + DualHeap; prefix sum/window index chỉ khi p95 thư viện trên XL > 50 ms), greedy, local search, Hungarian/Min-Cost Max-Flow cho Recovery | Proposed (ADR-009, B1′); vị trí thư mục là quyết định mở §4 |
| Python + OR-Tools | Giải ILP để **đối chiếu** chất lượng nghiệm của thư viện TS (PoC-04, PoC-05, PoC-06) — không chạy trong luồng bán vé | Proposed (baseline) |
| PRNG có seed | Simulator tất định (PoC-07) | Proposed; chọn thuật toán PRNG khi khởi tạo |

### 3.5. Kiểm thử và DevOps

| Công nghệ | Vai trò | Trạng thái | Chi tiết |
|---|---|---|---|
| Jest | Unit + integration (BE), unit (FE, hoặc Vitest nếu chọn Vite — chốt khi khởi tạo) | Đang dùng ở BE (`jest` + `ts-jest` + `supertest`, 7 file `test/identity`); FE chưa chốt | [unit-testing](../14-testing/unit-testing.md) |
| Testcontainers (PostgreSQL) | Integration test với DB thật, kiểm chứng constraint của INV-001/002/004/006 | Không dùng trong lát cắt (D-VS-12, 21/12/2026) — **Current:** test tích hợp dùng PostgreSQL thật qua `TEST_DATABASE_URL` (service container `postgres:16` trong CI), chưa có Testcontainers; đủ cho Phase 2, chỉ thêm Testcontainers nếu cần DB riêng mỗi test suite chạy song song | [integration-testing](../14-testing/integration-testing.md) |
| Playwright | E2E hành trình chính | Proposed (baseline) | [e2e-testing](../14-testing/e2e-testing.md) |
| k6 | Load/stress/spike/soak theo mục tiêu benchmark | Proposed (baseline) | [performance-testing](../14-testing/performance-testing.md) |
| Docker Compose | Môi trường local: PostgreSQL, (Redis), backend, frontend | Proposed (baseline) | [docker](../16-devops/docker.md) |
| GitHub Actions | CI: lint, typecheck, test, build | Proposed (baseline) | [ci-cd](../16-devops/ci-cd.md) |
| Prometheus + Loki + Tempo + Grafana (+ Alertmanager), qua OpenTelemetry Collector | Metric, log tập trung, trace, dashboard và cảnh báo (ví dụ `vticket_invariant_violations_total` > 0 là cảnh báo mức P1 — BR-OPS-017) | Proposed (MOD-14) | [monitoring](../16-devops/monitoring.md) |
| Reverse proxy (nginx của frontend) | TLS, định tuyến, cân bằng tải, rate limit tầng IP | Accepted (ADR-022) — dùng lại nginx frontend, không thêm service; DM-OPEN-08 đã đóng 21/12/2026 theo ADR-022 | [infrastructure](../16-devops/infrastructure.md) |
| SMTP sink (Mailpit) + adapter SMS/push mô phỏng | Kênh gửi của Notification Center ở `local`/`staging` | Proposed (MOD-14) | Web Push thật là quyết định mở §5 |

## 4. Bố cục repository đề xuất

Cấu trúc đang chạy và trách nhiệm từng lớp xem [README dự án §7](../../README.md). Phần mở rộng xem [domain model](../08-system-design/domain-model.md).

### 4.1. Quyết định mở: vị trí thư viện allocation

| Phương án | Mô tả | Ưu | Nhược |
|---|---|---|---|
| A | `V-TICKET/packages/allocation` (đúng tên mindmap), workspace npm/pnpm | Ranh giới vật lý: không thể import Express/pg; Frontend có thể dùng để preview gợi ý ghế | Thêm thư mục ngoài `Backend`/`Frontend` → thay đổi cấu trúc repo, cần workspace tooling |
| B | `V-TICKET/Backend/libs/allocation` | Không đổi cấu trúc gốc; build cùng backend | FE không dùng trực tiếp; ranh giới thuần phải giữ bằng lint |
| C | `V-TICKET/Backend/src/modules/allocation` | Đơn giản nhất | Dễ vô tình import Express/pg, khó tách sau |

Đề xuất tạm: **B**, kèm luật lint cấm import `express`, `pg`, `zod` trong thư viện; chuyển sang A nếu Frontend cần chạy allocation phía client. Chốt trong [ADR-009](../18-decisions/ADR-009-allocation-pure-library.md). Script Python + OR-Tools đặt cùng nơi với benchmark của MOD-13 — chốt cùng quyết định này.

## 5. Quyết định còn mở

| Chủ đề | Phương án | Khi nào chốt |
|---|---|---|
| Migration | Chọn công cụ quản lý thay đổi schema, có kiểm thử nâng cấp DB cũ | Trước TASK-031 |
| Redis có/không | Theo PoC-01 | ADR-008 |
| Job queue | Proposed (ADR-018): không thư viện queue; BullMQ/pg-boss là đường nâng cấp | Khi ADR-018 được duyệt hoặc gặp điều kiện xem lại |
| Package manager / workspace | npm vs pnpm | Cùng quyết định §4.1 |
| Test runner FE | Jest vs Vitest | Khi khởi tạo Frontend |
| Reverse proxy | Accepted (ADR-022): dùng lại nginx frontend; DM-OPEN-08 đã đóng 21/12/2026 theo ADR-022 | Phase 1 (MOD-14) |
| Object storage local | MinIO (đề xuất) vs dịch vụ S3-compatible khác | Phase 1 (MOD-14) |
| Kênh push | Web Push thật vs chỉ adapter mô phỏng | Phase 5 (MOD-14) |
| Đăng nhập Google | IdP Google thật (sandbox OIDC) vs IdP giả lập | Chờ PO quyết định (FEAT-ACC-017) |

## 6. Liên kết

- [coding-conventions.md](coding-conventions.md) · [design-patterns.md](design-patterns.md) · [code-quality.md](code-quality.md)
- [architecture-overview.md](../08-system-design/architecture-overview.md) · [18-decisions/README.md](../18-decisions/README.md)

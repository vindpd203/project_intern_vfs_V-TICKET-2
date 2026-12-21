# 18 — Architecture Decision Records (ADR)

> Ghi lại các quyết định kiến trúc quan trọng của V-TICKET 2.0 theo phương pháp "Evidence-based Decision (ADR)" trong mindmap gốc.
> Mẫu: [adr-template.md](adr-template.md). Tổng quan kiến trúc: [architecture-overview.md](../08-system-design/architecture-overview.md).

## 1. Khi nào cần ADR

Tạo ADR khi quyết định: (a) khó đảo ngược, (b) ảnh hưởng nhiều module, hoặc (c) liên quan trực tiếp tới invariant
(INV-001 không bán trùng, INV-004 không thu trùng, INV-012 tách dữ liệu mô phỏng…). Ví dụ: chọn cơ chế khóa ghế, dùng Redis hay không.
Không cần ADR cho lựa chọn cục bộ trong một module (tên biến, cấu trúc thư mục con).

## 2. Trạng thái

| Trạng thái | Ý nghĩa | Ai chuyển |
|---|---|---|
| **Proposed** | Đề xuất, chưa đủ bằng chứng; có thể thay đổi. Phải ghi rõ cần PoC/benchmark nào | Người viết ADR |
| **Accepted** | Đã chốt, mọi tài liệu và code phải tuân theo | Product Owner / Solution Architect sau khi có bằng chứng hoặc quyết định của chủ dự án |
| **Superseded** | Bị thay bằng ADR mới (ghi `Superseded by ADR-NNN`) | Khi ADR mới được Accepted |
| **Deprecated** | Không còn áp dụng, không có ADR thay thế | Product Owner |

## 3. Quy trình

1. Sao chép [adr-template.md](adr-template.md) thành `ADR-NNN-slug.md` (số tiếp theo, không tái sử dụng số).
2. Viết Context → Options → Decision (proposed) → Consequences → Validation needed; trạng thái `Proposed`.
3. Thực hiện PoC/benchmark nêu trong "Validation needed", ghi kết quả đo **thực tế** (kèm cấu hình máy) vào ADR.
4. Review; nếu chấp nhận → `Accepted`, ghi ngày và người quyết định; cập nhật [architecture-overview.md](../08-system-design/architecture-overview.md) và tài liệu module liên quan.
5. Không sửa nội dung ADR đã Accepted; muốn đổi → tạo ADR mới và đánh dấu ADR cũ `Superseded`.

## 4. Register

| ADR | Tiêu đề | Trạng thái | Nguồn | Validation |
|---|---|---|---|---|
| [ADR-001](ADR-001-modular-monolith.md) | Modular Monolith | **Accepted** | Mindmap D-001 | — |
| [ADR-002](ADR-002-postgresql-seat-source-of-truth.md) | PostgreSQL là nguồn sự thật trạng thái ghế | **Accepted** | Mindmap D-002 | PoC-01 xác nhận hiệu năng |
| ADR-003 | *Reserved* | Reserved | Mindmap D-003 — không có nội dung | — |
| ADR-004 | *Reserved* | Reserved | Mindmap D-004 — không có nội dung | — |
| ADR-005 | *Reserved* | Reserved | Mindmap D-005 — không có nội dung | — |
| [ADR-006](ADR-006-canvas-2d-seat-map.md) | Canvas 2D cho sơ đồ ghế | **Accepted** | Mindmap D-006 | PoC-03 xác nhận hiệu năng |
| [ADR-007](ADR-007-transactional-outbox-event-log.md) | Transactional Outbox + domain event log | Proposed | Mindmap "Domain event log append-only", "Transactional Outbox" | Duyệt thiết kế trước Sprint 2; PoC-01 (đo outbox lag, ngưỡng do PO chốt) — [gate A/B](../17-planning/dependencies.md#51-gate-quyết-định-outbox-job-và-guard-quyền); PoC-02 đã gộp vào idempotency, không đo lag |
| [ADR-008](ADR-008-redis-usage.md) | Phạm vi sử dụng Redis | Proposed | Mindmap "Redis (chờ PoC)" | PoC-01 |
| [ADR-009](ADR-009-allocation-pure-library.md) | Allocation là thư viện thuần | Proposed | Mindmap "Allocation (thư viện thuần)", `packages/allocation` | PoC-04, PoC-05 |
| [ADR-010](ADR-010-simulation-data-isolation.md) | Cô lập dữ liệu mô phỏng | Proposed | Mindmap "Simulation (dữ liệu tách riêng)" | PoC-07 + test quyền DB |
| [ADR-011](ADR-011-jwt-refresh-rotation.md) | JWT + refresh token xoay vòng | Proposed | Tài liệu này (không có trong mindmap) | Test bảo mật |
| [ADR-012](ADR-012-seat-hold-concurrency-control.md) | Cơ chế chống tranh chấp giữ ghế | Proposed | Mindmap R02 + PoC-01 | PoC-01 |
| [ADR-013](ADR-013-simulated-payment-provider.md) | Payment provider mô phỏng | Proposed | Mindmap "M10 Wallet & Payment [MVP mô phỏng]" | PoC-02 |
| [ADR-014](ADR-014-spec-v2-alignment.md) | Đồng bộ tài liệu theo đặc tả sản phẩm v2 | Accepted | Đặc tả v2 của người dùng (20/12/2026) | — |
| [ADR-015](ADR-015-backend-express-pg.md) | Backend Node.js + Express, driver `pg`, Zod (thay NestJS, Prisma) | **Accepted** (21/12/2026) | Quyết định của chủ dự án khi khởi tạo Backend (20/12/2026) | PoC-01 |
| [ADR-016](ADR-016-clean-architecture-per-module.md) | Clean Architecture 4 lớp bên trong mỗi module backend | **Accepted** (21/12/2026) | Yêu cầu của chủ dự án khi dựng `Backend/src` (20/12/2026) | grep import + Jest |
| [ADR-017](ADR-017-payment-attempt-hold-lifecycle.md) | Vòng đời lần thử thanh toán và hold | Proposed | Phase 3, OD-P3-PAY-01 | Test tích hợp chuỗi attempt |
| [ADR-018](ADR-018-in-process-jobs-outbox-relay.md) | Job nền và outbox relay trong process API, dùng PostgreSQL | Proposed | Phase 3 | Test chạy trùng, PoC-01 đo p95; duyệt thiết kế trước Sprint 2 ([gate A/B](../17-planning/dependencies.md#51-gate-quyết-định-outbox-job-và-guard-quyền)) |
| [ADR-019](ADR-019-realtime-websocket-snapshot-delta.md) | Realtime: WebSocket thuần, snapshot + delta có phiên bản | Proposed | Phase 3 | k6 WebSocket, test mất gói |
| [ADR-020](ADR-020-express-authorization-cross-cutting.md) | Middleware Express: deny-by-default, quyền theo scope, request id, retry transaction | Proposed; phần transaction **Accepted** (21/12/2026) | Phase 3, SEC-008 | Test route ↔ OpenAPI, chéo tổ chức; phần còn lại duyệt trước Sprint 2 ([gate A](../17-planning/dependencies.md#51-gate-quyết-định-outbox-job-và-guard-quyền)) |
| [ADR-021](ADR-021-ticket-qr-verification.md) | QR vé: token ngẫu nhiên mờ, xác thực online | Proposed | Phase 3, QR-OD-1 | Test hai cổng quét đồng thời |
| [ADR-022](ADR-022-single-host-deployment-migrations.md) | Triển khai một host, migration chạy một lần, readiness, tắt êm | **Accepted** (21/12/2026) | Phase 3 | CI áp migration, test SIGTERM |

## 5. Về ADR-003, ADR-004, ADR-005 (Reserved)

Mindmap gốc đánh số quyết định D-001, D-002, D-006 — tức là **có** D-003, D-004, D-005 trong cách đánh số ban đầu,
nhưng **không có bất kỳ nội dung nào được ghi lại** cho ba quyết định này trong repository. Để giữ tương ứng một-một
D-NNN ↔ ADR-NNN, các số ADR-003..ADR-005 được **giữ chỗ (reserved)** và **không được bịa nội dung**.
Khi chủ dự án cung cấp nội dung D-003..D-005, tạo file ADR tương ứng; nếu xác nhận không tồn tại, đánh dấu số đó là
`Deprecated (không sử dụng)` trong bảng trên. ADR mới không thuộc mindmap bắt đầu từ ADR-014.

## 6. Lưu ý về ADR Accepted từ mindmap

ADR-001, ADR-002, ADR-006 có trạng thái **Accepted** vì chủ dự án đã ghi chúng là quyết định (D-001, D-002, D-006) trong mindmap.
Tuy nhiên **bản ghi lý do gốc không tồn tại** — phần Context/Options/Consequences trong ba ADR này được **dựng lại (reconstructed)**
từ mục tiêu dự án, cần chủ dự án xác nhận. Phần dựng lại không làm thay đổi quyết định.

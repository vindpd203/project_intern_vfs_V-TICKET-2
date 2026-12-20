# Project Overview — V-TICKET 2.0

> Tổng quan dự án cho người mới (lập trình viên, reviewer, AI Coding Agent).
> Trạng thái: **Documentation phase** — `V-TICKET/Backend` và `V-TICKET/Frontend` hiện là thư mục rỗng; chưa có source code, database hay API chạy thật.
> Nguồn yêu cầu gốc: [product-specification-v2.md](../04-requirements/product-specification-v2.md) (đặc tả v2, 20/12/2026); cách ánh xạ vào bộ tài liệu: [spec-v2-mapping.md](../04-requirements/spec-v2-mapping.md), [ADR-014](../18-decisions/ADR-014-spec-v2-alignment.md).
> Cập nhật: 20/12/2026 (đồng bộ đặc tả v2).

## 1. Thông tin chung

| Mục | Nội dung |
|---|---|
| Tên đề tài | V-TICKET – Hệ thống đặt vé và tối ưu chỗ ngồi |
| Tên tiếng Anh | V-TICKET – Ticket Booking and Seat Optimization System |
| Tên định hướng (mindmap) | V-TICKET — Intelligent Ticketing & Adaptive Resource Optimization |
| Phiên bản định hướng | 2.0 |
| Loại dự án | Dự án thực tập / nghiên cứu, một lập trình viên, thanh toán **mô phỏng** |
| Ngôn ngữ tài liệu | Tiếng Việt, giữ thuật ngữ kỹ thuật tiếng Anh |
| Trạng thái triển khai | ⬜ Not Started (Planned) cho mọi module, API, màn hình |

## 2. Tóm tắt một đoạn

V-TICKET là nền tảng bán vé sự kiện có **sơ đồ ghế** (ghế có số và khu đứng không số), tập trung giải bài toán khó nhất của bán vé quy mô lớn: hàng chục nghìn người tranh cùng một tập ghế trong vài phút mở bán. Ngoài luồng bán vé chuẩn (sự kiện → suất diễn → phòng chờ → giữ ghế 5 phút → đơn hàng → thanh toán mô phỏng → vé QR → check-in), dự án nghiên cứu ba trụ cột:
**Optimization** (xếp nhóm ngồi liền nhau, giảm ghế lẻ), **Simulation** (bản sao số của một đợt mở bán, chạy tất định bằng random seed) và **Recovery** (khi khu ghế bị đóng hay sơ đồ thay đổi sau khi đã bán: tìm ghế thay thế, giữ nhóm, phê duyệt, phát hành lại vé hoặc hoàn tiền).

## 3. Lĩnh vực áp dụng

Theo đặc tả v2 §I.2 ([spec-v2-mapping.md §9](../04-requirements/spec-v2-mapping.md#9-lĩnh-vực-áp-dụng)):

| Lĩnh vực | Ảnh hưởng đến thiết kế |
|---|---|
| Concert, lễ hội âm nhạc | Tải đột biến khi mở bán (MOD-05, MOD-16); khu đứng không số và ghế có số trong cùng sơ đồ (MOD-03) |
| Sân vận động, sự kiện thể thao | Sơ đồ lớn, khán đài vòng cung (MOD-03); mục tiêu 50.000 ghế/sự kiện |
| Rạp chiếu phim | Suất chiếu lặp nhiều lần mỗi ngày trên cùng sơ đồ (MOD-02) |
| Nhà hát, chương trình biểu diễn nghệ thuật | Ghế hạn chế tầm nhìn (thuộc tính `map_seats.view_restriction`), nhiều hạng vé |
| Hội nghị, hội thảo; triển lãm | Vé theo phiên/khu, có thể không phân ghế |
| Sự kiện nội bộ doanh nghiệp | Vé mời/vé nội bộ không bán công khai — ghế `RESERVED` |
| Khu vui chơi, giải trí có phân bổ chỗ ngồi | Phân bổ chỗ theo nhóm (MOD-06, MOD-15) |

## 4. Ba trụ cột

| Trụ cột | Câu hỏi nghiệp vụ trả lời | Module chính |
|---|---|---|
| Optimization | Xếp k khách của một nhóm vào k ghế liền nhau nào? Phân bổ nhiều nhóm cùng lúc sao cho ít ghế lẻ nhất? Vì sao hệ thống đề xuất ghế này? | MOD-06 SSA, MOD-15 GSO, MOD-17 FRG, MOD-18 REC |
| Simulation | Nếu mở bán với giá/sơ đồ/lịch này, với hành vi người mua này, thì lấp đầy và doanh thu ra sao? Hệ thống chịu sự cố thế nào? | MOD-19 TWN, MOD-13 LAB |
| Recovery | Khu ghế C bị đóng 2 giờ trước giờ diễn: 800 khách bị ảnh hưởng được xếp lại ra sao, ai duyệt, ai được hoàn tiền? Giao dịch dở dang được truy vết thế nào? | MOD-12 RCV, MOD-20 TTM |

Chi tiết tầm nhìn: [product-vision.md](product-vision.md).

## 5. Cấu trúc chức năng: 7 nhóm (A–G), 20 module

Đánh số theo đặc tả v2 §II (mã 3 ký tự giữ nguyên, nên mọi mã `FEAT-/BR-/API-<CODE>-NNN` không đổi). `M01` trong đặc tả ≡ `MOD-01`. Mindmap gốc [`mindmap/v-ticket.md`](../mindmap/v-ticket.md) dùng **đánh số cũ** (ví dụ mindmap gốc M07 là Global Seat Optimization, nay là MOD-15).

| Nhóm (đặc tả v2 §IV) | Module | Phase chính thức |
|---|---|---|
| A. Quản lý nền tảng và sự kiện | MOD-01 ACC Account & Identity Management · MOD-02 EVT Event Management · MOD-03 MAP Seat Map Engine | Phase 1 |
| B. Đặt vé và điều phối truy cập | MOD-04 BKG Real-time Booking Engine · MOD-05 WRM Virtual Waiting Room · MOD-06 SSA Smart Seat Allocation | Phase 2 (BKG, WRM), Phase 3 (SSA) |
| C. Giá vé và tài chính | MOD-07 PRC Dynamic Pricing Engine · MOD-08 PAY Wallet & Payment | Phase 4 (PRC; lát cắt giá tĩnh/voucher ở Phase 2), Phase 2 (PAY) |
| D. Vé điện tử và chuyển nhượng | MOD-09 TKT Ticket Issuance & Check-in · MOD-10 RSL Ticket Resale Marketplace | Phase 2 (TKT), Phase 4 (RSL) |
| E. AI, phân tích và xử lý sự cố | MOD-11 AIM AI & Machine Learning · MOD-12 RCV Adaptive Recovery Engine | Phase 5 (AIM), Phase 4 (RCV) |
| F. Kiểm thử và vận hành | MOD-13 LAB Simulation & Performance Laboratory · MOD-14 OPS Infrastructure & DevOps | Phase 5 (LAB), Phase 1 cơ bản → Phase 5 hoàn thiện (OPS) |
| G. 6 module đặc trưng | MOD-15 GSO Global Seat Optimization · MOD-16 FAE Fair Access Engine · MOD-17 FRG Predictive Seat Fragmentation · MOD-18 REC Explainable Seat Recommendation · MOD-19 TWN Event Digital Twin · MOD-20 TTM Transaction Time Machine | Phase 3 (GSO, FRG, REC), Phase 4 (FAE), Phase 5 (TWN, TTM) |

Danh mục chuẩn (mã, thư mục): [docs/README.md §4](../README.md#4-danh-mục-module-và-mã). Đặc tả từng module: [06-modules](../06-modules/README.md). Số chức năng đếm từ `features.md` của 20 module: **466 dòng FEAT** (FEAT-PRC-010 Deprecated toàn phần theo ADR-014).

## 6. Người dùng, vai trò và 6 portal

10 role theo đặc tả v2 §III; ký hiệu `R01`–`R10` trong đặc tả ≡ `ROLE-01`–`ROLE-10`. Phân quyền RBAC kết hợp phạm vi tài nguyên (scoped RBAC); một người có thể có nhiều role và thuộc nhiều tổ chức. Nguồn gốc: [role-overview.md](../05-roles-permissions/role-overview.md).

| Đặc tả | Role | Vai trò | Portal chính |
|---|---|---|---|
| R01 | ROLE-01 GUEST | Khách chưa đăng nhập | Customer Portal |
| R02 | ROLE-02 CUSTOMER | Khách hàng | Customer Portal |
| R03 | ROLE-03 ORGANIZER | Ban tổ chức | Organizer Portal |
| R04 | ROLE-04 VENUE_MANAGER | Quản lý địa điểm | Organizer Portal |
| R05 | ROLE-05 STAFF | Nhân viên | Staff Portal |
| R06 | ROLE-06 ACCOUNTANT | Kế toán | Finance Portal |
| R07 | ROLE-07 OPERATOR | Nhân viên vận hành | Operations Center |
| R08 | ROLE-08 ANALYST | Chuyên viên phân tích | Operations Center |
| R09 | ROLE-09 ADMIN | Quản trị viên | Admin Portal |
| R10 | ROLE-10 SUPER_ADMIN | Quản trị cấp cao | Admin Portal |

Sáu portal (đặc tả v2 §VIII, [spec-v2-mapping.md §7](../04-requirements/spec-v2-mapping.md#7-sáu-portal-mục-viii)) nằm trong **một frontend**, routing và phân quyền riêng; quyền vẫn kiểm tra theo permission + scope ở backend.

| Portal | Người dùng | Route prefix | Tài liệu giao diện |
|---|---|---|---|
| Customer Portal | Guest, Customer | `/` (`/events`, `/checkout`, `/me/...`, `/resale/...`) | [customer-portal.md](../12-ui-ux/customer-portal.md) |
| Organizer Portal | Organizer, Venue Manager | `/organizer/...` (Seat Map Studio `/organizer/studio/...`, Digital Twin `/organizer/twin/...`) | [organizer-portal.md](../12-ui-ux/organizer-portal.md), [seat-map-studio.md](../12-ui-ux/seat-map-studio.md) |
| Staff Portal | Staff | `/staff/...` | [screen-inventory.md](../12-ui-ux/screen-inventory.md) |
| Finance Portal | Accountant | `/finance/...` | [screen-inventory.md](../12-ui-ux/screen-inventory.md) |
| Operations Center | Operator, Analyst | `/ops/...` (`/ops/analytics`, `/ops/simulation`, `/ops/lab`, `/ops/incidents`, `/ops/optimization`, `/ops/timeline`) | [operations-center.md](../12-ui-ux/operations-center.md), [simulation-studio.md](../12-ui-ux/simulation-studio.md) |
| Admin Portal | Admin, Super Admin | `/admin/...` | [administration-portal.md](../12-ui-ux/administration-portal.md) |

Các prefix cũ `/studio`, `/analytics`, `/simulation`, `/lab` đã bỏ.

## 7. Chức năng dùng chung (đặc tả v2 §V)

Không thêm module mới; mỗi nhóm gắn vào một module sở hữu ([spec-v2-mapping.md §4](../04-requirements/spec-v2-mapping.md#4-chức-năng-dùng-chung-mục-v-của-đặc-tả)).

| Nhóm | Module sở hữu | Bảng chính |
|---|---|---|
| Notification Center (in-app, email, SMS mô phỏng, push; template; gửi lại khi lỗi) | MOD-14 OPS (tùy chọn nhận thông báo: MOD-01 ACC) | `notification_templates`, `notifications`, `notification_deliveries` (`notification_preferences` ở ACC) |
| Customer Support (yêu cầu hỗ trợ, khiếu nại, escalation, đánh giá) | MOD-09 TKT | `support_cases`, `support_messages`, `support_attachments` |
| Dashboard & Reporting (báo cáo ngày/tuần/tháng, xuất CSV/Excel/PDF) | MOD-11 AIM (khung báo cáo); dashboard nghiệp vụ ở từng module; dashboard kỹ thuật ở MOD-14 | `report_definitions`, `report_runs`, `report_exports` |
| Approval Workflow (engine phê duyệt chung, nhiều cấp, lý do từ chối, lịch sử) | MOD-01 ACC | `approval_policies`, `approval_requests`, `approval_steps` |
| Audit & Activity Log | Ghi: shared kernel `audit_logs` qua `AuditService`; tra cứu/xuất: MOD-20 TTM | `audit_logs` |

## 8. Kiến trúc nền tảng (baseline)

| Chủ đề | Quyết định | Trạng thái |
|---|---|---|
| Kiểu kiến trúc | Modular Monolith, bounded context theo domain | Accepted — [ADR-001](../18-decisions/ADR-001-modular-monolith.md) |
| Nguồn sự thật trạng thái ghế | PostgreSQL (`performance_seats`, 8 trạng thái) | Accepted — [ADR-002](../18-decisions/ADR-002-postgresql-seat-source-of-truth.md) |
| Hiển thị sơ đồ ghế | Canvas 2D | Accepted — [ADR-006](../18-decisions/ADR-006-canvas-2d-seat-map.md) |
| Event log + Transactional Outbox | Append-only `domain_events`, `outbox_messages` | Proposed — [ADR-007](../18-decisions/ADR-007-transactional-outbox-event-log.md) |
| Redis | Chờ kết quả PoC-01 | Proposed — [ADR-008](../18-decisions/ADR-008-redis-usage.md) |
| Thuật toán phân bổ | Thư viện thuần TypeScript, đối chiếu Python + OR-Tools | Proposed — [ADR-009](../18-decisions/ADR-009-allocation-pure-library.md) |
| Dữ liệu mô phỏng | Schema riêng `sim`, `lab` (INV-012) | Proposed — [ADR-010](../18-decisions/ADR-010-simulation-data-isolation.md) |
| Đồng bộ đặc tả v2 | Đánh số lại module, 8 trạng thái ghế, 14 trạng thái sự kiện, 6 portal, 5 phase | Accepted — [ADR-014](../18-decisions/ADR-014-spec-v2-alignment.md) |

Tech stack: React + TypeScript, Canvas 2D, TanStack Query, Zustand, Zod · NestJS + TypeScript, REST + WebSocket · PostgreSQL + Prisma, Redis (chờ PoC) · Jest, Playwright, k6, Testcontainers · Docker Compose, GitHub Actions. Chi tiết: [architecture-overview.md](../08-system-design/architecture-overview.md), [technology-stack.md](../13-engineering/technology-stack.md).

## 9. Mục tiêu quy mô (mục tiêu thiết kế/nghiên cứu, CHƯA đạt)

50.000 ghế/sự kiện · 200.000 người truy cập khi mở bán · 50.000 người dùng đồng thời · 10.000 người cùng đặt một ghế · giữ ghế 5 phút · tối đa 6 vé/đơn · 8 hạng vé · 15 chương trình khuyến mãi mỗi sự kiện · tỷ lệ bán trùng ghế cho phép 0% · tái phân bổ 500–5.000 ghế · hoàn tiền hàng loạt 10.000 giao dịch.
Đây là **mục tiêu thiết kế và kiểm thử**, đo trên một máy và ghi rõ cấu hình (rủi ro R07). Chưa có số đo nào. Xem [objectives.md](objectives.md).

## 10. Nguyên tắc không thương lượng

- Không bán trùng ghế (INV-001), không ghi trùng thanh toán (INV-004), sổ cái kép luôn cân (INV-003).
- Không đổi ghế của vé đã xác nhận khi khách chưa chấp nhận (INV-011).
- Dữ liệu mô phỏng không ghi vào schema vận hành (INV-012).
- Người đề xuất không tự phê duyệt (SoD, engine phê duyệt MOD-01).
- Danh sách đầy đủ: [business-invariants.md](../03-business-analysis/business-invariants.md).

## 11. Lộ trình tóm tắt (Phase 0 + 5 phase của đặc tả v2 §X)

Lộ trình MVP/P1/P2 và M1–M5 của mindmap gốc được thay bằng 5 phase của đặc tả v2, thêm Phase 0 chuẩn bị. Thời lượng và mốc chi tiết: [roadmap.md](../17-planning/roadmap.md), [milestones.md](../17-planning/milestones.md), phạm vi từng phase: [mvp-scope.md](../17-planning/mvp-scope.md).

| Phase | Tên | Nội dung chính |
|---|---|---|
| Phase 0 | Tài liệu, nền tảng kỹ thuật & PoC rủi ro cao | Bộ tài liệu (đang thực hiện), PoC-01 concurrency, PoC-02 idempotency, PoC-03 render 50k ghế |
| Phase 1 | Nền tảng quản lý | MOD-01, MOD-02, MOD-03, MOD-14 cơ bản; nền tảng dùng chung: `domain_events` + outbox, `audit_logs`, `idempotency_records`, Jest/Testcontainers, giám sát cơ bản |
| Phase 2 | Hoàn thiện hệ thống bán vé | MOD-04, MOD-05, MOD-08, MOD-09; lát cắt tối thiểu: bảng giá tĩnh, voucher cơ bản, hoàn vé đơn lẻ |
| Phase 3 | Tối ưu chỗ ngồi | MOD-06, MOD-15, MOD-17, MOD-18; PoC-04, PoC-05 đầu phase |
| Phase 4 | Nghiệp vụ nâng cao | MOD-07, MOD-10, MOD-12, MOD-16; PoC-06 đầu phase |
| Phase 5 | Nghiên cứu chuyên sâu | MOD-11, MOD-13, MOD-19, MOD-20, hoàn thiện MOD-14; PoC-07 đầu phase |

Digital Twin (MOD-19) nằm ở Phase 5: trước đó, dry-run phương án phục hồi dùng dry-run nội bộ của MOD-12 / dry-run của MOD-15.

## 12. Đọc tiếp

| Bạn cần | Đọc |
|---|---|
| Hiểu vì sao làm dự án | [problem-statement.md](problem-statement.md) |
| Biết làm gì / không làm gì | [project-scope.md](project-scope.md) |
| Thuật ngữ | [glossary.md](glossary.md) |
| Bối cảnh thị trường | [market-research.md](../02-product-research/market-research.md), [competitor-analysis.md](../02-product-research/competitor-analysis.md) |
| Quy ước mã, API, dữ liệu | [docs/README.md](../README.md) |
| 30 luồng nghiệp vụ WF01–WF30 | [07-workflows](../07-workflows/README.md) |
| Mindmap gốc của tác giả (đánh số cũ) | [mindmap/v-ticket.md](../mindmap/v-ticket.md) |
| Tiến độ thực tế | [PROGRESS.md](../../../PROGRESS.md) |

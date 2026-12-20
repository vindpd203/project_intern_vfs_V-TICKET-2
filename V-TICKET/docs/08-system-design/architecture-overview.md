# Architecture Overview — V-TICKET 2.0

> Tổng quan kiến trúc dự kiến của V-TICKET 2.0. Trạng thái: **chưa có source code** — `V-TICKET/Backend` và
> `V-TICKET/Frontend` hiện là thư mục rỗng. Mọi thành phần dưới đây là **Planned**.
> Quyết định **Accepted** gồm 3 quyết định có trong mindmap gốc (D-001, D-002, D-006) và [ADR-014](../18-decisions/ADR-014-spec-v2-alignment.md) (đồng bộ đặc tả v2); còn lại là **Proposed**.
> Cập nhật 20/12/2026 (lần 2) theo [đặc tả v2](../04-requirements/product-specification-v2.md): 6 portal, chức năng dùng chung, lộ trình 5 phase — ánh xạ tại [spec-v2-mapping.md](../04-requirements/spec-v2-mapping.md).

## 1. Bối cảnh kiến trúc

V-TICKET giải quyết ba nhóm bài toán có đặc tính kỹ thuật khác nhau:

| Trụ cột / năng lực | Đặc tính kỹ thuật chi phối | Hệ quả kiến trúc |
|---|---|---|
| Bán vé (MOD-04, MOD-05, MOD-16) | Tranh chấp ghi cực cao trên cùng một dòng `performance_seats` khi mở bán; tuyệt đối không bán trùng (INV-001) | Source of truth duy nhất trong PostgreSQL, cập nhật có điều kiện trong transaction ngắn |
| Optimization (MOD-06, MOD-15, MOD-17, MOD-18) | CPU-bound, cần tái lập, cần timeout + fallback greedy | Thư viện thuần (pure function), không truy cập DB, chạy được trong API, worker và simulator |
| Simulation (MOD-19, MOD-13) | Tải giả lập lớn, phải tất định theo seed, không được làm bẩn dữ liệu thật (INV-012) | Schema `sim`/`lab` tách riêng, DB role riêng |
| Recovery (MOD-12, MOD-20) | Nhiều bước, cần phê duyệt (SOD-02), cần truy vết và bù trừ | Saga có điều phối, domain event log append-only, Transactional Outbox |

## 2. Kiểu kiến trúc

| Hạng mục | Lựa chọn | Trạng thái | ADR |
|---|---|---|---|
| Kiểu triển khai | Modular Monolith (1 codebase NestJS, nhiều module có ranh giới rõ) | **Accepted** | [ADR-001](../18-decisions/ADR-001-modular-monolith.md) |
| Nguồn sự thật trạng thái ghế | PostgreSQL (`performance_seats`) | **Accepted** | [ADR-002](../18-decisions/ADR-002-postgresql-seat-source-of-truth.md) |
| Render sơ đồ ghế | Canvas 2D | **Accepted** | [ADR-006](../18-decisions/ADR-006-canvas-2d-seat-map.md) |
| Event log + Outbox | `domain_events` append-only + `outbox_messages` ghi cùng transaction | Proposed | [ADR-007](../18-decisions/ADR-007-transactional-outbox-event-log.md) |
| Redis | Chỉ dùng cho dữ liệu phụ trợ (rate limit, pub/sub WS, hàng đợi phòng chờ) nếu PoC-01 chứng minh cần | Proposed (chờ PoC-01) | [ADR-008](../18-decisions/ADR-008-redis-usage.md) |
| Thuật toán phân bổ | Thư viện TypeScript thuần, vị trí package còn mở | Proposed | [ADR-009](../18-decisions/ADR-009-allocation-pure-library.md) |
| Dữ liệu mô phỏng | Schema `sim`, `lab` + DB role riêng | Proposed | [ADR-010](../18-decisions/ADR-010-simulation-data-isolation.md) |
| Xác thực | JWT access ~15 phút + refresh token opaque xoay vòng trong cookie httpOnly | Proposed | [ADR-011](../18-decisions/ADR-011-jwt-refresh-rotation.md) |
| Chống tranh chấp giữ ghế | Conditional `UPDATE … WHERE status='AVAILABLE'` trong 1 transaction | Proposed (chờ PoC-01) | [ADR-012](../18-decisions/ADR-012-seat-hold-concurrency-control.md) |
| Cổng thanh toán | Simulated payment provider nội bộ (MOD-08, mọi phase là mô phỏng) | Proposed | [ADR-013](../18-decisions/ADR-013-simulated-payment-provider.md) |
| Đồng bộ đặc tả v2 | Đánh số module mới, 8 trạng thái ghế, 14 trạng thái sự kiện, chức năng dùng chung gắn vào module sở hữu, 6 portal, 5 phase | **Accepted** | [ADR-014](../18-decisions/ADR-014-spec-v2-alignment.md) |
| Cửa vào (edge) | Một reverse proxy làm TLS, định tuyến `/api/*`, `/ws` và route 6 portal, rate limit theo IP (FEAT-OPS-019); không dùng API Gateway riêng | Proposed (Caddy vs Nginx còn mở) | — (MOD-14 [technical-design](../06-modules/14-infrastructure-devops/technical-design.md)) |
| Object storage | Port `ObjectStorage` + adapter S3-compatible (MinIO đề xuất); bucket `media`, `private`, `backup` | Proposed | — (MOD-14) |

## 3. Bức tranh tổng thể

```mermaid
flowchart TB
    subgraph Clients["Client - một React SPA, 6 portal"]
        CP["Customer Portal /"]
        OPP["Organizer Portal /organizer"]
        STP["Staff Portal /staff"]
        FP["Finance Portal /finance"]
        OC["Operations Center /ops"]
        AP["Admin Portal /admin"]
    end
    PX["Reverse proxy - TLS, rate limit IP"]
    subgraph App["NestJS Modular Monolith"]
        API["REST /api/v1"]
        WS["WebSocket Gateway /ws"]
        MODS["20 module theo bounded context"]
        SHARED["Chức năng dùng chung: Approval MOD-01, Notification MOD-14, Support MOD-09, Report MOD-11, Audit kernel + MOD-20"]
        ALLOC["Allocation library (pure)"]
        WORKER["Worker / Scheduler"]
        RELAY["Outbox Relay"]
    end
    subgraph Data["Data"]
        PG[("PostgreSQL: schema theo context + kernel + ops + sim + lab")]
        RD[("Redis - optional, chờ PoC-01")]
        OS[("Object storage S3-compatible")]
    end
    SINK["SMTP sink + SMS/push mô phỏng"]
    OFF["Python OR-Tools / ML offline jobs"]
    OBS["Observability: OpenTelemetry, metrics, logs, traces"]

    Clients --> PX
    PX --> API
    PX <--> WS
    API --> MODS
    MODS --> SHARED
    MODS --> ALLOC
    MODS --> PG
    SHARED --> OS
    WORKER --> MODS
    RELAY --> PG
    RELAY --> WS
    WORKER --> SINK
    WS -.-> RD
    API -.-> RD
    OFF --> PG
    App --> OBS
```

Chi tiết: [system-context.md](system-context.md) (C4 level 1), [component-diagram.md](component-diagram.md) (C4 level 2/3),
[bounded-context.md](bounded-context.md) (context map), [domain-model.md](domain-model.md) (thực thể, trạng thái).

## 3a. Sáu portal (đặc tả v2 §VIII)

Một frontend React duy nhất, routing và layout riêng từng portal; quyền **luôn** kiểm tra ở backend theo permission + scope, portal chỉ là cách tổ chức giao diện ([spec-v2-mapping.md §7](../04-requirements/spec-v2-mapping.md#7-sáu-portal-mục-viii), [sitemap.md](../12-ui-ux/sitemap.md)).

| Portal | Role chính | Route prefix | Module chính phía sau |
|---|---|---|---|
| Customer Portal | ROLE-01, ROLE-02 | `/` (`/events`, `/checkout`, `/me/...`, `/resale/...`) | MOD-02, 03, 04, 05, 08, 09, 10, 12, 16, 18 |
| Organizer Portal | ROLE-03, ROLE-04 | `/organizer/...` (Seat Map Studio `/organizer/studio/...`, Digital Twin `/organizer/twin/...`) | MOD-02, 03, 07, 15, 17, 19 |
| Staff Portal | ROLE-05 | `/staff/...` | MOD-09 (check-in, hỗ trợ khách) |
| Finance Portal | ROLE-06 | `/finance/...` (kể cả `/finance/simulation`, `/finance/timeline`) | MOD-08, 07, 20 |
| Operations Center | ROLE-07, ROLE-08 | `/ops/...` (`/ops/analytics`, `/ops/simulation`, `/ops/lab`, `/ops/incidents`, `/ops/optimization/...`, `/ops/fairness`, `/ops/timeline`, `/ops/system/...`) | MOD-05, 11, 12, 13, 14, 15, 16, 19, 20 |
| Admin Portal | ROLE-09, ROLE-10 | `/admin/...` (kể cả `/admin/audit`, `/admin/simulation`, `/admin/fairness`) | MOD-01, 14, 20 |

Prefix cũ `/studio`, `/analytics`, `/simulation`, `/lab`, `/ops/time-machine`, `/admin/audit-trail`, `/ops/system-health`, `/ops/jobs` **đã bỏ** (D14). Đường dẫn API (`/api/v1/...`) độc lập với route giao diện.

## 3b. Chức năng dùng chung (đặc tả v2 §V)

Giữ 20 module; mỗi nhóm chức năng dùng chung có **một** module sở hữu. Module nghiệp vụ chỉ gọi service interface in-process hoặc phát domain event — không ghi bảng của nhóm dùng chung ([spec-v2-mapping.md §4](../04-requirements/spec-v2-mapping.md#4-chức-năng-dùng-chung-mục-v-của-đặc-tả)).

| Nhóm | Module sở hữu | Điểm tích hợp | Cách module nghiệp vụ dùng |
|---|---|---|---|
| Approval Workflow | MOD-01 ACC — `approval_policies`, `approval_requests`, `approval_steps` | `ApprovalService.requestApproval(…, tx)` (cùng transaction với module gọi) + `ApprovalSubjectPort` do module sở hữu đối tượng hiện thực; event `identity.approval.requested/approved/rejected` | Module giữ trạng thái `PENDING_APPROVAL` của đối tượng mình và chỉ lưu `approval_request_id`; phản ứng event một cách idempotent. Bảng phê duyệt riêng (`plan_approvals`, quyết định trong `event_reviews`, duyệt lô hoàn tiền) chuyển sang `approval_requests` (D10). SoD: người yêu cầu ≠ người duyệt cho **mọi** loại đối tượng (D9) |
| Notification Center | MOD-14 OPS — `notification_templates`, `notifications`, `notification_deliveries` | Notification Service tiêu thụ domain event, render template, gửi in-app (WS `notification.created`), email (SMTP sink), SMS/push **mô phỏng**; retry theo backoff, thất bại cuối phát `notification.delivery.failed` | Module nghiệp vụ cung cấp template và phát event; tùy chọn nhận thông báo `notification_preferences` thuộc MOD-01 |
| Customer Support | MOD-09 TKT — `support_cases`, `support_messages`, `support_attachments` | `SupportCaseService`; event `support.case.created/resolved`; tệp đính kèm ở bucket `private` | Staff/Operator xử lý; khiếu nại thanh toán chuyển Accountant; liên kết timeline MOD-20 (ẩn đến Phase 5) |
| Dashboard & Reporting | MOD-11 AIM — `report_definitions`, `report_runs`, `report_exports` | `ReportDataProvider` (port do module sở hữu dữ liệu hiện thực); job lập lịch của MOD-14 | Dashboard nghiệp vụ ở từng module; dashboard hệ thống ở MOD-14 |
| Audit & Activity Log | Ghi: shared kernel `audit_logs` qua `AuditService` (có `correlation_id`, D12); đọc/xuất: MOD-20 `AuditQueryPort` | Mọi module ghi trong cùng transaction nghiệp vụ | Nhật ký hoạt động của MOD-01 là bộ lọc gọi `AuditQueryPort`; trước Phase 5 port này là lát cắt tối thiểu trong kernel ([audit-logging.md](../15-security/audit-logging.md)) |

```mermaid
flowchart LR
    BIZ["Module nghiệp vụ (EVT, MAP, PRC, PAY, RCV, TKT, ...)"]
    APR["MOD-01 ApprovalService"]
    NOTI["MOD-14 Notification Service"]
    AUD["Kernel AuditService"]
    AQ["MOD-20 AuditQueryPort"]
    OBX[("domain_events + outbox_messages")]
    BIZ -->|"requestApproval cùng TX"| APR
    APR -->|"identity.approval.approved / rejected"| OBX
    OBX -->|"consumer idempotent"| BIZ
    BIZ -->|"domain event"| OBX
    OBX --> NOTI
    BIZ -->|"ghi cùng TX"| AUD
    APR -->|"approval.decide"| AUD
    AUD --> AQ
```

## 3c. Lộ trình 5 phase và kiến trúc

| Phase | Module | Thành phần kiến trúc bắt buộc có |
|---|---|---|
| Phase 1 | MOD-01, 02, 03, 14 (cơ bản) | Shared kernel: `domain_events` + outbox, `audit_logs`, `idempotency_records`, `processed_events`; engine phê duyệt; Notification Center tối thiểu; reverse proxy; khung kiểm thử (Jest, Testcontainers); health check, log tập trung |
| Phase 2 | MOD-04, 05, 08, 09 | Conditional update giữ ghế (ADR-012), expire job hold/`PAYMENT_PENDING`, provider mô phỏng (ADR-013), lát cắt PRC tối thiểu (giá tĩnh, voucher), job đối soát INV-002 |
| Phase 3 | MOD-06, 15, 17, 18 | Thư viện allocation thuần (ADR-009), worker chạy batch GSO với timeout + fallback |
| Phase 4 | MOD-07, 10, 12, 16 | Saga phục hồi, dry-run nội bộ/GSO (D4), escrow bán lại, chấm điểm rủi ro |
| Phase 5 | MOD-11, 13, 19, 20, hoàn thiện MOD-14 | Schema `sim`/`lab` (ADR-010), replay/snapshot TTM, `AuditQueryPort` chuyển sang MOD-20 |

## 4. Nguyên tắc kiến trúc

| ID nguyên tắc | Nội dung | Lý do cụ thể với V-TICKET |
|---|---|---|
| AP-01 | Mỗi bảng có **một** module sở hữu ghi; module khác đọc qua service interface hoặc phản ứng qua event | Tránh hai module cùng đổi `performance_seats` (rủi ro R02 bán trùng) |
| AP-02 | Invariant được chặn ở DB (constraint, partial unique index, conditional update), không chỉ ở code | Admin/Super Admin cũng không vượt được INV-001..INV-015 |
| AP-03 | Không cache trạng thái ghế làm nguồn quyết định | Xem [caching-strategy.md](caching-strategy.md) |
| AP-04 | Mọi thay đổi trạng thái nghiệp vụ quan trọng phát domain event qua outbox trong cùng transaction | Recovery và Time Machine cần lịch sử đầy đủ |
| AP-05 | Thuật toán là hàm thuần `(snapshot, request, config, seed) → result` | Tái lập được trong simulator và benchmark (PoC-04/05/07) |
| AP-06 | Mọi thao tác tạo hold/đơn/thanh toán/hoàn tiền bắt buộc `Idempotency-Key` | Người dùng bấm lại khi mạng chập chờn lúc mở bán (rủi ro R03) |
| AP-07 | Dữ liệu sim/lab không bao giờ ghi vào schema vận hành | INV-012 |
| AP-08 | Bắt đầu đơn giản (1 node), chỉ thêm thành phần (Redis, replica) khi có số đo chứng minh | Phương pháp "Evidence-based Decision" trong mindmap; rủi ro R01 phạm vi quá lớn |
| AP-09 | Chức năng dùng chung (phê duyệt, thông báo, hỗ trợ, báo cáo, audit) chỉ có một module sở hữu; module khác dùng qua port/event | Tránh 5 bản sao bảng phê duyệt/thông báo rải rác như bản trước ADR-014 |

## 5. Mục tiêu quy mô (research targets — **chưa đạt, chưa đo**)

50.000 ghế/sự kiện · 200.000 người truy cập khi mở bán · 50.000 người dùng đồng thời · 10.000 người cùng đặt một ghế ·
giữ ghế 5 phút · tối đa 6 vé/đơn · tái phân bổ 500–5.000 ghế · hoàn tiền hàng loạt 10.000 giao dịch ·
8 hạng vé · 15 chương trình khuyến mãi mỗi sự kiện · 0% bán trùng ghế (INV-001).

Đây là **mục tiêu nghiên cứu/benchmark**. Chưa có kết quả đo nào. Cách tiếp cận đo và giới hạn khi benchmark trên một máy
(rủi ro R07) xem [scalability.md](scalability.md).

## 6. Tài liệu trong nhóm 08

| File | Nội dung |
|---|---|
| [system-context.md](system-context.md) | C4 level 1: actor, hệ thống ngoài |
| [domain-model.md](domain-model.md) | Thực thể, module sở hữu, trạng thái chuẩn (nguồn gốc) |
| [bounded-context.md](bounded-context.md) | Context map: upstream/downstream, shared kernel, ACL |
| [component-diagram.md](component-diagram.md) | C4 level 2/3: container, component |
| [data-flow.md](data-flow.md) | Luồng dữ liệu chính: mở bán, giữ ghế, thanh toán, phục hồi, mô phỏng |
| [event-driven-design.md](event-driven-design.md) | Domain/integration event, outbox, envelope, versioning |
| [concurrency-strategy.md](concurrency-strategy.md) | Tranh chấp ghế, idempotency, voucher, check-in |
| [consistency-strategy.md](consistency-strategy.md) | Transaction, saga, ánh xạ INV → cơ chế |
| [caching-strategy.md](caching-strategy.md) | Cái gì được/không được cache |
| [scalability.md](scalability.md) | Lộ trình mở rộng, giới hạn benchmark |
| [failure-handling.md](failure-handling.md) | Chế độ lỗi, phát hiện, giảm cấp, phục hồi |

## 7. Quyết định còn mở

- Vị trí thư viện allocation (`packages/allocation` theo mindmap vs thư mục con trong `V-TICKET/Backend`) — ADR-009.
- Có dùng Redis hay không, dùng cho việc gì — ADR-008 sau PoC-01.
- Thư viện job queue cho worker (pg-boss dựa trên PostgreSQL vs BullMQ dựa trên Redis) — phụ thuộc ADR-008.
- UUIDv7 làm khóa chính (đề xuất trong [docs/README.md](../README.md)) — chưa có ADR riêng.
- Reverse proxy Caddy vs Nginx; object storage MinIO vs dịch vụ S3-compatible khác; Web Push thật vs adapter mô phỏng (MOD-14 README §quyết định mở).
- Đăng nhập Google thật vs IdP mô phỏng; nguồn GeoIP cho phát hiện đăng nhập bất thường (MOD-01) — chờ người dùng/PO (D17).
- DM-OPEN-01 (INV-002 khi TKT thu hồi/phát hành lại vé) và DM-OPEN-02 (thời điểm thu hồi vé vs trả ghế khi hoàn tiền) — vẫn mở, xem [consistency-strategy.md](consistency-strategy.md).

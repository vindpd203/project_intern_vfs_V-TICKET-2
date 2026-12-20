# Component Diagram (C4 Level 2/3) — V-TICKET 2.0

> Container và component dự kiến. Trạng thái: **Planned** — chưa có code. Vị trí thư mục trong repo
> (`V-TICKET/Backend`, `V-TICKET/Frontend`) là hiện trạng; cách chia package con là **đề xuất**.

## 1. C4 Level 2 — Containers

```mermaid
flowchart TB
    U["Người dùng (10 role)"]
    subgraph FE["V-TICKET/Frontend"]
        SPA["Web SPA 6 portal: React + TS, Canvas 2D, TanStack Query, Zustand, Zod"]
    end
    PX["Reverse proxy: TLS, rate limit IP (Caddy hoặc Nginx)"]
    subgraph BE["V-TICKET/Backend - một codebase NestJS"]
        APIP["API process: REST /api/v1 + WebSocket /ws"]
        WRK["Worker process: scheduler, jobs, outbox relay"]
        LIB["Allocation library (TS thuần)"]
    end
    subgraph DB["PostgreSQL"]
        PUB[("schema vận hành theo context + kernel + ops")]
        SIMS[("schema sim")]
        LABS[("schema lab")]
    end
    RED[("Redis - optional, ADR-008")]
    PYJ["Python OR-Tools / ML offline jobs"]
    OBS["Observability: OpenTelemetry, Prometheus, Grafana"]
    OST[("Object storage S3-compatible: media, private, backup")]
    SINK["SMTP sink, SMS/push mô phỏng"]

    U --> SPA
    SPA -->|"HTTPS JSON"| PX
    SPA <-->|"WebSocket"| PX
    PX --> APIP
    APIP --> OST
    WRK --> OST
    WRK -->|"Notification Center"| SINK
    APIP --> PUB
    APIP --> LIB
    WRK --> PUB
    WRK --> SIMS
    WRK --> LABS
    WRK --> LIB
    APIP -.->|"pub/sub, rate limit"| RED
    WRK -.-> RED
    PYJ -->|"đọc export, ghi kết quả"| LABS
    APIP --> OBS
    WRK --> OBS
```

| Container | Công nghệ | Trách nhiệm | Scale | Trạng thái |
|---|---|---|---|---|
| Web SPA | React + TypeScript, Canvas 2D ([ADR-006](../18-decisions/ADR-006-canvas-2d-seat-map.md)) | 6 portal theo route prefix (`/`, `/organizer` gồm `/organizer/studio` và `/organizer/twin`, `/staff`, `/finance`, `/ops` gồm `/ops/analytics`, `/ops/simulation`, `/ops/lab`, `/admin`) — [architecture-overview §3a](architecture-overview.md#3a-sáu-portal-đặc-tả-v2-viii) | Static, CDN | Planned |
| Reverse proxy | Caddy hoặc Nginx (quyết định mở, MOD-14) | Cửa vào công khai duy nhất: TLS, định tuyến `/api/*`, `/ws`, route portal; chặn `/metrics`; rate limit theo IP | 1 instance | Planned |
| Object storage | S3-compatible (MinIO đề xuất) | Ảnh sự kiện, tệp đính kèm hỗ trợ, file xuất báo cáo, vé PDF (presigned URL), backup/WAL | 1 instance | Planned |
| API process | NestJS | REST, WebSocket gateway, xác thực, gọi module | Stateless → nhân bản ngang ([scalability.md](scalability.md)) | Planned |
| Worker process | NestJS (cùng codebase, entrypoint khác) | Hết hạn hold/`PAYMENT_PENDING`, outbox relay, gửi thông báo (retry), hoàn tiền hàng loạt, phát hiện payment mồ côi, chạy báo cáo, simulation/lab, đối soát | 1 instance ở Phase 1–2; nhiều instance cần khóa job (`FOR UPDATE SKIP LOCKED`) | Planned |
| PostgreSQL | PostgreSQL + Prisma | Source of truth ([ADR-002](../18-decisions/ADR-002-postgresql-seat-source-of-truth.md)); schema theo context + `kernel`, `ops`; schema `sim`, `lab` tách riêng ([ADR-010](../18-decisions/ADR-010-simulation-data-isolation.md)) | Vertical → read replica → partition | Planned |
| Redis | Redis | **Không** giữ trạng thái ghế. Ứng viên: WS fan-out nhiều node, rate limit, vị trí hàng đợi | Optional | Chờ PoC-01 ([ADR-008](../18-decisions/ADR-008-redis-usage.md)) |
| Allocation library | TypeScript thuần | MOD-06/15/17/18: tìm ghế liền nhau, phân bổ nhiều nhóm, đo phân mảnh, chấm điểm giải thích | In-process | Planned, vị trí mở ([ADR-009](../18-decisions/ADR-009-allocation-pure-library.md)) |
| Python jobs | Python + OR-Tools | Lời giải ILP tham chiếu cho PoC-05, huấn luyện mô hình MOD-11 | Chạy tay/CI, offline | Planned |

## 2. C4 Level 3 — Components trong API/Worker

```mermaid
flowchart LR
    subgraph EDGE["Edge"]
        GW["HTTP Controllers + Guards (JWT, Permission, Scope)"]
        WSG["WebSocket Gateway /ws"]
        IDEM["Idempotency Interceptor"]
        RL["Rate Limiter"]
    end
    subgraph MODULES["NestJS modules"]
        ACC["AccountModule MOD-01"]
        EVT["CatalogModule MOD-02"]
        MAP["SeatMapModule MOD-03"]
        BKG["BookingModule MOD-04"]
        WRM["WaitingRoomModule MOD-05"]
        FAE["FairAccessModule MOD-16"]
        PRC["PricingModule MOD-07"]
        PAY["PaymentModule MOD-08"]
        TKT["TicketModule MOD-09"]
        RSL["ResaleModule MOD-10"]
        RCV["RecoveryModule MOD-12"]
        SSA["AllocationModule MOD-06/15/17/18"]
        AIM["IntelligenceModule MOD-11"]
        OPS["PlatformModule MOD-14"]
        TTM["TimeMachineModule MOD-20"]
        TWN["DigitalTwinModule MOD-19"]
        LABM["LabModule MOD-13"]
    end
    subgraph SHARED["Shared kernel"]
        EVB["Event Publisher: domain_events + outbox_messages"]
        AUD["AuditService - audit_logs có correlation_id"]
        IDS["IdempotencyService"]
        OSP["ObjectStorage port"]
        PRI["Prisma clients theo schema"]
    end
    subgraph SHAREDF["Chức năng dùng chung"]
        APR["ApprovalService MOD-01"]
        NOT["Notification Service MOD-14"]
        SUP["SupportCaseService MOD-09"]
        RPT["Report framework MOD-11"]
        AQP["AuditQueryPort MOD-20"]
    end
    subgraph BG["Worker"]
        SCH["Scheduler: hold/PAYMENT_PENDING expiry, offer expiry, orphan payment"]
        REL["Outbox Relay"]
        JOB["Job runner: refund batch, simulation, reconciliation"]
    end
    ALG["Allocation library"]

    GW --> RL --> IDEM --> BKG
    GW --> ACC
    GW --> EVT
    GW --> MAP
    GW --> WRM
    GW --> PAY
    GW --> TKT
    GW --> RCV
    BKG --> ALG
    RCV --> ALG
    TWN --> ALG
    BKG --> PRC
    BKG --> EVB
    PAY --> EVB
    TKT --> EVB
    RCV --> EVB
    BKG --> PRI
    TWN --> PRI
    LABM --> PRI
    SCH --> BKG
    SCH --> RCV
    REL --> EVB
    REL --> WSG
    REL --> TKT
    JOB --> PAY
    JOB --> TWN
    JOB --> LABM
    TTM --> EVB
    RSL --> TKT
    FAE --> WRM
    GW --> AUD
    EVT --> APR
    MAP --> APR
    PRC --> APR
    PAY --> APR
    RCV --> APR
    TWN --> APR
    REL --> NOT
    TKT --> SUP
    SUP --> OSP
    RPT --> OSP
    AIM --> RPT
    AQP --> AUD
    ACC --> AQP
    BKG --> SSA
    SSA --> ALG
    OPS --> NOT
    BKG --> IDS
```

| Component | Trách nhiệm cụ thể | Ghi chú |
|---|---|---|
| Guards | Kiểm tra theo thứ tự Authentication → Permission → Scope ([role-overview §2.4](../05-roles-permissions/role-overview.md#24-thứ-tự-kiểm-tra-truy-cập)) | State guard và invariant nằm trong module, không ở guard |
| Idempotency Interceptor | Đọc `Idempotency-Key`, tra `idempotency_records`, trả lại response đã lưu cho request lặp | Bắt buộc cho tạo hold/đơn/thanh toán/hoàn tiền |
| Rate Limiter | Giới hạn theo user/IP, đặc biệt `POST` hold khi mở bán | Bộ đếm in-memory (1 node) hoặc Redis (nhiều node) |
| WebSocket Gateway | Room theo `performanceId`; đẩy `seat.status_changed`, `queue.position_updated`, `hold.expiring` | Chỉ phát **sau** khi transaction commit (qua outbox relay) |
| BookingModule | Sở hữu `performance_seats`, `seat_holds`, `orders`; thực thi INV-001, INV-009, INV-014 | Xem [concurrency-strategy.md](concurrency-strategy.md) |
| Event Publisher | Ghi `domain_events` + `outbox_messages` trong cùng transaction nghiệp vụ | [ADR-007](../18-decisions/ADR-007-transactional-outbox-event-log.md) |
| Outbox Relay | Đọc outbox theo thứ tự, gọi handler nội bộ và đẩy WS, đánh dấu đã gửi | At-least-once — [event-driven-design.md](event-driven-design.md) |
| Scheduler | Quét `seat_holds` hết TTL → `EXPIRED`, trả ghế; quét `recovery_offers` hết hạn → hành động mặc định | Chạy ở worker, không chạy trong API process |
| Job runner | Hoàn tiền hàng loạt (mục tiêu nghiên cứu 10.000 giao dịch), simulation, reconciliation, báo cáo định kỳ | Chia lô, có checkpoint |
| ApprovalService (MOD-01) | Tạo approval request cùng transaction với module gọi; khóa request khi quyết định, kiểm SoD người yêu cầu ≠ người duyệt; phát `identity.approval.*` | Module sở hữu đối tượng hiện thực `ApprovalSubjectPort` |
| Notification Service (MOD-14) | Tiêu thụ event qua outbox relay, render `notification_templates`, tạo `notifications` + `notification_deliveries` theo kênh, retry backoff, phát `notification.delivery.failed` | Tôn trọng `notification_preferences` của MOD-01 |
| SupportCaseService (MOD-09) | Yêu cầu hỗ trợ, phân công, trao đổi, tệp đính kèm (bucket `private`, quét mã độc), escalation | Khiếu nại thanh toán chuyển Accountant |
| AuditQueryPort (MOD-20) | Đường đọc/xuất duy nhất của `audit_logs`; MOD-01 dùng cho nhật ký hoạt động | Trước Phase 5: lát cắt tối thiểu trong kernel |

## 3. Schema PostgreSQL theo container

| Schema | Ghi bởi | Đọc bởi | Quy tắc |
|---|---|---|---|
| Schema vận hành theo context (`identity`, `catalog`, `layout`, `booking`, `allocation`, `pricing`, `payment`, `ticketing`, `intelligence`, `recovery`) | Module sở hữu bảng (AP-01) | Module sở hữu + view chỉ-đọc | Phương án dự phòng nếu Prisma `multiSchema` không dùng được: một schema với tiền tố tên bảng (DB-OPEN-01, [database-overview §3](../09-database/database-overview.md)) |
| `kernel` | Mọi module, chỉ INSERT qua service dùng chung | MOD-20 (đọc audit/event), outbox relay | `domain_events`, `outbox_messages`, `processed_events`, `audit_logs`, `idempotency_records` |
| `ops` | MOD-14 | MOD-14 | Thông báo, feature flag, giới hạn hệ thống, cửa sổ bảo trì, jobs |
| `sim` | MOD-19 qua DB role `vticket_sim` | MOD-19, MOD-16 (thử chính sách), Analyst | Không có quyền ghi schema vận hành (INV-012) |
| `lab` | MOD-13 qua DB role `vticket_lab`, Python jobs | MOD-13, Analyst | Lưu `lab.benchmark_results` kèm cấu hình máy |

Chi tiết bảng: [domain-model.md](domain-model.md), [database-overview.md](../09-database/database-overview.md).

## 4. Frontend components chính

| Component | Vai trò | Lưu ý kỹ thuật |
|---|---|---|
| SeatMapCanvas | Vẽ tới 50.000 ghế (mục tiêu PoC-03, chưa đo) bằng Canvas 2D, hit-test qua spatial index (quadtree), viewport culling ([spatial-indexing.md](../11-algorithms/spatial-indexing.md)) | Hình học cache theo `seatMapVersionId`; trạng thái ghế lấy từ snapshot + WS delta; khách thấy 4 nhóm trạng thái, role nội bộ thấy đủ 8 (D15) |
| Seat Map Studio editor | Thiết kế sơ đồ (`/organizer/studio`) với undo/redo dạng Command | [design-patterns.md](../13-engineering/design-patterns.md) |
| Query layer (TanStack Query) | Gọi REST, cache có TTL ngắn, invalidate khi nhận WS event | Không dùng cache này để quyết định ghế còn trống |
| Store (Zustand) | Ghế đang chọn, hold hiện tại, đồng hồ đếm ngược 5 phút | Đồng hồ hiển thị theo `expiresAt` từ server, không tự tính |
| Schemas (Zod) | Validate form và response | Không thay thế validate phía server |

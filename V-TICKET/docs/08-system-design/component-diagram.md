# Component Diagram (C4 Level 2/3) — V-TICKET 2.0

> **Mục đích:** cho developer biết process nào chạy, module nào nằm trong process nào, gọi nhau theo chiều nào.
> **Phạm vi:** §0 là hiện trạng code và mức đề xuất cho Phase 1–2 (Phase 3, 21/12/2026). §1–§4 là **thiết kế đích (Planned)**.
> Vị trí thư mục `V-TICKET/Backend`, `V-TICKET/Frontend` là hiện trạng; cách chia package con là **đề xuất**.

## 0. Hiện trạng và mức Phase 1–2

### 0.1. C4 L2 — hiện trạng (Current Implementation)

```mermaid
flowchart LR
    U["Trình duyệt"]
    subgraph COMPOSE["docker-compose.yml"]
        FE["frontend: nginx, SPA khung Vite, proxy /api/"]
        BE["backend: một process Express 5, chỉ MOD-01 identity"]
        PG[("postgres 16: 27 bảng (identity + kernel), schema public")]
    end
    LOG["MAIL_SINK_DIR: FileMailSink ghi thư ra file"]
    U -->|"HTTP :8080"| FE
    FE -->|"/api/ proxy_pass"| BE
    BE -->|"pg Pool"| PG
    BE --> LOG
```

Bằng chứng: [docker-compose.yml](../../docker-compose.yml), [nginx.conf](../../Frontend/nginx.conf), [main.ts](../../Backend/src/main.ts), [migrations](../../Backend/db/migrations/).

### 0.2. C4 L2 — đề xuất cho Phase 1–2 (Proposed)

```mermaid
flowchart LR
    U["Trình duyệt: 6 portal trong một SPA"]
    FE["frontend nginx: SPA tĩnh, proxy /api/ và /ws"]
    subgraph API["backend: một process Express"]
        HTTP["REST /api/v1 + WS /ws"]
        MODS["Module: identity, catalog, venue-layout, booking, pricing tĩnh, payment, ticketing, platform tối thiểu"]
        JOBS["Scheduler + outbox relay in-process, advisory lock"]
        SIMPAY["Adapter provider thanh toán mô phỏng"]
    end
    PG[("PostgreSQL: bảng nghiệp vụ + kernel outbox, audit, idempotency")]
    MAIL["Mailpit SMTP sink"]
    U --> FE
    FE --> HTTP
    HTTP --> MODS
    JOBS --> MODS
    MODS --> PG
    JOBS --> PG
    MODS --> SIMPAY
    SIMPAY -.->|"callback ký HMAC"| HTTP
    JOBS --> MAIL
```

| Container | Hiện trạng | Đã duyệt | Đề xuất Phase 1–2 | Tách khi nào |
|---|---|---|---|---|
| SPA + nginx | Khung Vite, nginx proxy `/api/` | Canvas 2D (ADR-006) | Thêm `location /ws` khi có WebSocket | — |
| API process | Express, MOD-01 | ADR-001 | Mọi module Phase 1–2 trong một process | — |
| Scheduler, outbox relay | Không có | — | In-process, `pg_try_advisory_lock` mỗi job | Job nặng làm tăng p95 API đo được → worker process cùng codebase |
| Provider thanh toán mô phỏng | Không có | — | Adapter in-process + endpoint callback ký HMAC (ADR-013 Proposed) | Không tách |
| PostgreSQL | 27 bảng (migration `0001`–`0013`), schema `public` | ADR-002 | Thêm bảng theo module, cùng schema. Riêng `sim`/`lab` tách schema | — |
| Mail | Outbox + `FileMailSink` (file, log chỉ ghi người nhận đã che) | — | Mailpit | — |
| Redis, MinIO, OTel stack, Python | Không có | — | Chưa thêm | Theo [architecture-overview §2a](architecture-overview.md) |

### 0.3. C4 L3 — module Identity (Current Implementation)

```mermaid
flowchart TB
    MAIN["main.ts: composition root"]
    subgraph PRES["presentation/http"]
        R1["auth.routes.ts: 9 route"]
        R2["me.routes.ts: 6 route"]
        MW["middleware.ts: requireUser, authContext"]
        SC["schemas.ts: Zod"]
    end
    subgraph APP["application"]
        UC["use-cases: Registration, Authentication, Passwords, Account"]
        PORTS["ports: UserRepository, SessionRepository, VerificationTokenRepository, IdentityUnitOfWork, PasswordHasher, AccessTokenService, Mailer"]
    end
    DOM["domain: user, password-policy, identity-policy"]
    subgraph INFRA["infrastructure"]
        PGR["persistence: Pg repositories + PgIdentityUnitOfWork"]
        SEC["security: Argon2PasswordHasher, JwtAccessTokenService ES256"]
    end
    CM["shared: mail outbox, FileMailSink, problem-handler RFC 9457"]
    R1 --> SC
    R2 --> SC
    R1 --> UC
    R2 --> MW
    MW --> UC
    UC --> DOM
    UC --> PORTS
    PGR -.->|"implements"| PORTS
    SEC -.->|"implements"| PORTS
    CM -.->|"implements Mailer"| PORTS
    MAIN --> PGR
    MAIN --> SEC
    MAIN --> CM
```

Module khác chỉ dùng identity qua [index.ts](../../Backend/src/modules/identity/index.ts) (`requireUser`, `authContext`). Chưa có guard permission/scope: sẽ thuộc MOD-01 và cũng export qua `index.ts`.

## 1. C4 Level 2 — Containers (thiết kế đích)

```mermaid
flowchart TB
    U["Người dùng (10 role)"]
    subgraph FE["V-TICKET/Frontend"]
        SPA["Web SPA 6 portal: React + TS, Canvas 2D, TanStack Query, Zustand, Zod"]
    end
    PX["Reverse proxy: TLS, rate limit IP (Caddy hoặc Nginx)"]
    subgraph BE["V-TICKET/Backend - một codebase Express"]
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
| Reverse proxy | Caddy hoặc Nginx (quyết định mở, MOD-14) | Cửa vào công khai duy nhất: TLS, định tuyến `/api/*`, `/ws`, route portal; chặn `/metrics`; rate limit theo IP | 1 instance | Hiện nginx trong container `frontend` đã proxy `/api/`. Đề xuất dùng tiếp, không thêm container (§0) |
| Object storage | S3-compatible (MinIO đề xuất) | Ảnh sự kiện, tệp đính kèm hỗ trợ, file xuất báo cáo, vé PDF (presigned URL), backup/WAL | 1 instance | Planned |
| API process | Express | REST, WebSocket gateway, xác thực, gọi module | Stateless → nhân bản ngang ([scalability.md](scalability.md)) | Planned |
| Worker process | Node.js (cùng codebase, entrypoint khác) | Hết hạn hold/`PAYMENT_PENDING`, outbox relay, gửi thông báo (retry), hoàn tiền hàng loạt, phát hiện payment mồ côi, chạy báo cáo, simulation/lab, đối soát | 1 instance ở Phase 1–2; nhiều instance cần khóa job (`FOR UPDATE SKIP LOCKED`) | Planned |
| PostgreSQL | PostgreSQL + `pg` | Source of truth ([ADR-002](../18-decisions/ADR-002-postgresql-seat-source-of-truth.md)); schema theo context + `kernel`, `ops`; schema `sim`, `lab` tách riêng ([ADR-010](../18-decisions/ADR-010-simulation-data-isolation.md)) | Vertical → read replica → partition | Planned |
| Redis | Redis | **Không** giữ trạng thái ghế. Ứng viên: WS fan-out nhiều node, rate limit, vị trí hàng đợi | Optional | Chờ PoC-01 ([ADR-008](../18-decisions/ADR-008-redis-usage.md)) |
| Allocation library | TypeScript thuần | MOD-06/15/17/18: tìm ghế liền nhau, phân bổ nhiều nhóm, đo phân mảnh, chấm điểm giải thích | In-process | Planned, vị trí mở ([ADR-009](../18-decisions/ADR-009-allocation-pure-library.md)) |
| Python jobs | Python + OR-Tools | Lời giải ILP tham chiếu cho PoC-05, huấn luyện mô hình MOD-11 | Chạy tay/CI, offline | Planned |

## 2. C4 Level 3 — Components trong API/Worker

```mermaid
flowchart LR
    subgraph EDGE["Edge"]
        GW["Express routes + middleware (JWT, Permission, Scope)"]
        WSG["WebSocket Gateway /ws"]
        IDEM["Idempotency middleware"]
        RL["Rate Limiter"]
    end
    subgraph MODULES["Bounded contexts"]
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
        PRI["Repository pg theo schema"]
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
| Middleware xác thực/phân quyền | Kiểm tra theo thứ tự Authentication → Permission → Scope ([role-overview §2.4](../05-roles-permissions/role-overview.md#24-thứ-tự-kiểm-tra-truy-cập)) | State guard và invariant nằm trong module, không ở guard |
| Idempotency middleware | Đọc `Idempotency-Key`, tra `idempotency_records`, trả lại response đã lưu cho request lặp | Bắt buộc cho tạo hold/đơn/thanh toán/hoàn tiền |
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
| Schema vận hành theo context (`identity`, `catalog`, `layout`, `booking`, `allocation`, `pricing`, `payment`, `ticketing`, `intelligence`, `recovery`) | Module sở hữu bảng (AP-01) | Module sở hữu + view chỉ-đọc | Phương án dự phòng nếu chưa tách schema theo context: một schema với tiền tố tên bảng (DB-OPEN-01, [database-overview §3](../09-database/database-overview.md)) |
| `kernel` | Mọi module, chỉ INSERT qua service dùng chung | MOD-20 (đọc audit/event), outbox relay | `domain_events`, `outbox_messages`, `processed_events`, `audit_logs`, `idempotency_records` |
| `ops` | MOD-14 | MOD-14 | Thông báo, feature flag, giới hạn hệ thống, cửa sổ bảo trì, jobs |
| `sim` | MOD-19 qua DB role `vticket_sim` | MOD-19, MOD-16 (thử chính sách), Analyst | Không có quyền ghi schema vận hành (INV-012) |
| `lab` | MOD-13 qua DB role `vticket_lab`, Python jobs | MOD-13, Analyst | Lưu `lab.benchmark_results` kèm cấu hình máy |

Chi tiết bảng: [domain-model.md](domain-model.md), [database-overview.md](../09-database/database-overview.md).

## 4. Frontend components chính

| Component | Vai trò | Lưu ý kỹ thuật |
|---|---|---|
| SeatMapCanvas | Vẽ tới 50.000 ghế (mục tiêu PoC-03, chưa đo) bằng Canvas 2D, hit-test qua spatial index (lưới đều, [spatial-indexing §4.4](../11-algorithms/spatial-indexing.md)), viewport culling ([spatial-indexing.md](../11-algorithms/spatial-indexing.md)) | Hình học cache theo `seatMapVersionId`; trạng thái ghế lấy từ snapshot + WS delta; khách thấy 4 nhóm trạng thái, role nội bộ thấy đủ 8 (D15) |
| Seat Map Studio editor | Thiết kế sơ đồ (`/organizer/studio`) với undo/redo dạng Command | [design-patterns.md](../13-engineering/design-patterns.md) |
| Query layer (TanStack Query) | Gọi REST, cache có TTL ngắn, invalidate khi nhận WS event | Không dùng cache này để quyết định ghế còn trống |
| Store (Zustand) | Ghế đang chọn, hold hiện tại, đồng hồ đếm ngược 5 phút | Đồng hồ hiển thị theo `expiresAt` từ server, không tự tính |
| Schemas (Zod) | Validate form và response | Không thay thế validate phía server |

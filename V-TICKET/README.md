# V-TICKET 2.0 — Hệ thống đặt vé và tối ưu chỗ ngồi

> **Trạng thái hiện tại:** thư mục này có README, **bộ tài liệu** trong [docs/](docs/) (nghiên cứu sản phẩm, nghiệp vụ, yêu cầu, 10 role, đặc tả 20 module, kiến trúc, database, API, thuật toán, UI/UX, kiểm thử, bảo mật, DevOps, kế hoạch, ADR, mindmap), mindmap top-down và **khung dự án** (backend Node.js + Express, Docker Compose, CI). Đã có 15 route Identity gồm đăng ký, xác minh email, JWT, mật khẩu, quản lý phiên và hồ sơ, cùng nền tảng Sprint 1 của MOD-14 (migration, health live/ready, request id, transaction an toàn); các nghiệp vụ còn lại chưa làm. Audit gần nhất: [Phase 5–7](docs/_audit/00-PHASE-5-6-7-AUDIT-SUMMARY.md) (72/100 trước khi sửa; [kết luận](docs/_audit/15-FINAL-READINESS-VERDICT.md): phát hành NO GO); trạng thái sau đợt đồng bộ ghi ở [PROGRESS.md](../PROGRESS.md). Mọi phần kỹ thuật dưới đây là thiết kế/dự kiến, đánh dấu **[TODO]** nếu chưa làm.

## 1. Bối cảnh và mục tiêu

Nền tảng đặt vé sự kiện có ghế đánh số, quy mô lớn: quản lý sự kiện và suất diễn, thiết kế sơ đồ ghế, giữ ghế và đặt vé đồng thời theo thời gian thực, tối ưu phân bổ ghế cho từng nhóm và nhiều nhóm, mô phỏng vận hành (digital twin), phục hồi giao dịch và tái phân bổ ghế khi có sự cố. Thanh toán là **mô phỏng** (ví giả lập, sổ cái kép). Dự án thực tập cá nhân, mục đích nghiên cứu và benchmark, không phải sản phẩm thương mại.

Mục tiêu, theo ba trụ cột của [mindmap gốc](docs/mindmap/v-ticket.md):

1. **Không bán trùng ghế, không ghi trùng thanh toán** khi nhiều người đặt cùng lúc (giữ ghế có thời hạn, cập nhật có điều kiện trong transaction PostgreSQL, `Idempotency-Key`).
2. **Optimization:** tìm k ghế liền nhau cho một nhóm, phân bổ nhiều nhóm cùng lúc, giảm ghế lẻ, tăng lấp đầy.
3. **Simulation:** mô phỏng hành vi người mua, chính sách bán và sự cố; tái lập được bằng random seed.
4. **Recovery:** khi một khu ghế bị đóng sát giờ diễn, tìm ghế thay thế giữ nguyên nhóm, phê duyệt, phát hành lại vé hoặc hoàn tiền.
5. Truy vết mọi giao dịch (event log append-only, Transactional Outbox).

### Vấn đề cần giải quyết

> Bảy vấn đề lấy từ nhánh "Why" của mindmap gốc. Bằng chứng là bài báo và tài liệu công khai (truy cập 20/12/2026), chưa phải khảo sát có phương pháp. Phân tích đầy đủ: [problem-statement.md](docs/01-overview/problem-statement.md).

| Vấn đề | Tính năng giải quyết | Nguồn |
|---|---|---|
| Tải đột biến khi mở bán | Phòng chờ ảo, điều tiết tốc độ vào, chống bot (MOD-05, MOD-16), kiểm thử tải (MOD-13) | [Thương Gia Online](https://thuonggiaonline.vn/ticketbox-trang-ban-ve-concert-blackpink-sap-ngay-sau-khi-mo-ban-cac-hang-ve-vip-deu-da-sold-out-post58985.html): Ticketbox sập khi mở bán BlackPink (07/07/2023); [VTC News](https://vtcnews.vn/vua-mo-ban-web-ban-ve-concert-anh-trai-vuot-ngan-chong-gai-sap-vi-qua-tai-ar906911.html): web sập, khoảng 150.000 người chờ (12/11/2024) |
| Tranh chấp ghế, nguy cơ bán trùng | Giữ ghế có thời hạn, cập nhật có điều kiện, idempotency (MOD-04, MOD-08) | [Hoa Học Trò](https://hoahoctro.tienphong.vn/gai-con-va-kiep-nan-du-concert-duoc-xac-nhan-mua-ve-thanh-cong-van-mat-luot-post1690906.tpo): khách đã thanh toán vẫn nhận email "hết vé". Nguyên nhân kỹ thuật không được công bố |
| Nhóm không có ghế liền nhau | Tìm k ghế liền nhau, chấm điểm đa tiêu chí, giải thích gợi ý (MOD-06, MOD-18) | [Eventbrite Help](https://www.eventbrite.ca/support/articles/en_US/Q_A/if-multiple-reserved-seating-tickets-are-needed-will-the-best-available-seat-function-place-them-together?lg=en_CA): "best available" chỉ xếp cạnh nhau khi cùng một hàng |
| Ghế lẻ làm giảm doanh thu | Phân bổ nhiều nhóm, dự báo phân mảnh (MOD-15, MOD-17) | **[TODO]** giả thuyết, chưa có số liệu công khai; sẽ đo trên dữ liệu mô phỏng |
| Chính sách bán dựa trên cảm tính | Chạy thử chính sách trên bản sao số, bảng giá minh bạch (MOD-19, MOD-07) | [GOV.UK](https://www.gov.uk/government/calls-for-evidence/putting-fans-first-call-for-evidence-on-pricing-practices-in-the-live-events-sector/outcome/government-response-to-the-call-for-evidence-on-pricing-practices-in-the-live-events-sector): lo ngại về minh bạch giá sau đợt bán vé Oasis 2024 |
| Sự cố sát giờ diễn xử lý thủ công | Adaptive Recovery: phân tích ảnh hưởng, 5 chiến lược, phê duyệt (MOD-12) | **[TODO]** chưa tìm thấy công cụ re-seating công khai ở đối thủ ([feature-comparison.md](docs/02-product-research/feature-comparison.md)) |
| Giao dịch dở dang khó truy vết | Transaction Time Machine, sổ cái kép, đối soát (MOD-20, MOD-08) | [Hoa Học Trò](https://hoahoctro.tienphong.vn/gai-con-va-kiep-nan-du-concert-duoc-xac-nhan-mua-ve-thanh-cong-van-mat-luot-post1690906.tpo): tiền hoàn bị treo trong ví nhiều giờ |

## 2. Chỉ số thành công

Trích từ [objectives.md](docs/01-overview/objectives.md) (KPI-01..14). Các số quy mô dưới đây là **mục tiêu nghiên cứu, chưa đạt được**.

| Mục tiêu | Chỉ số | Ngưỡng |
|---|---|---|
| Đặt vé | Số ghế bán trùng (KPI-01), kể cả 10.000 request cùng một ghế | 0 |
| Thanh toán / sổ cái | Số đơn có hơn 1 thanh toán thành công (KPI-02); số bút toán lệch Nợ/Có (KPI-03) | 0 |
| Tối ưu chỗ ngồi | Tỷ lệ lấp đầy, tỷ lệ ghế lẻ, tỷ lệ nhóm ngồi liền nhau (KPI-06..08) | Tốt hơn baseline greedy trên cùng seed |
| Mô phỏng | Hai lần chạy cùng seed cho event log giống hệt (KPI-12) | 100% |
| Hoàn tiền hàng loạt | Chạy lại batch không tạo refund trùng (KPI-14) | 100% đủ, 0 trùng |
| Quy mô | 50.000 ghế/sự kiện, 200.000 lượt truy cập khi mở bán, giữ ghế 5 phút, tối đa 6 vé/đơn, tái phân bổ 500–5.000 ghế | **[TODO]** chốt p95 và thông lượng sau PoC-01 |

## 3. Phạm vi

Theo 5 phase của đặc tả v2 ([project-scope.md](docs/01-overview/project-scope.md), [ADR-014](docs/18-decisions/ADR-014-spec-v2-alignment.md)).

**Theo phase**
- Phase 0: tài liệu, PoC rủi ro cao (PoC-01 giữ ghế đồng thời, PoC-02 idempotency, PoC-03 render 50.000 ghế), khung dự án
- Phase 1: MOD-01 tài khoản và định danh, MOD-02 sự kiện, MOD-03 sơ đồ ghế, MOD-14 hạ tầng (cơ bản)
- Phase 2: MOD-04 đặt vé realtime, MOD-05 phòng chờ ảo, MOD-08 ví và thanh toán, MOD-09 vé điện tử và check-in
- Phase 3: MOD-06 chọn ghế thông minh, MOD-15 tối ưu toàn cục, MOD-17 dự báo ghế lẻ, MOD-18 gợi ý có giải thích
- Phase 4: MOD-07 giá động, MOD-10 chợ bán lại vé, MOD-12 phục hồi sự cố, MOD-16 truy cập công bằng
- Phase 5: MOD-11 AI, MOD-13 phòng thí nghiệm hiệu năng, MOD-19 digital twin, MOD-20 time machine, hoàn thiện MOD-14

**Ngoài phạm vi**
- Tiền thật, cổng thanh toán thật (dùng provider mô phỏng, [ADR-013](docs/18-decisions/ADR-013-simulated-payment-provider.md))
- App di động native (web responsive; trang check-in tối ưu cho trình duyệt di động)
- Hóa đơn điện tử, kê khai thuế; cổng soát vé phần cứng; KYC thật; SMS/push thật
- Triển khai production nhiều vùng, autoscaling (Docker Compose trên một máy, benchmark quy đổi)

## 4. Phân rã top-down (mindmap)

Dự án được phân rã từ mục tiêu xuống module và tác vụ bằng XMind (xem [báo cáo DAY01](../report/Day1_18_12_2026.md)). Mindmap gốc có 8 nhánh, sau đó được phân rã tiếp thành 5 mindmap chi tiết.

```mermaid
mindmap
  root((V-TICKET))
    1. Why - Vấn đề
      Tải đột biến khi mở bán
      Bán trùng ghế
      Nhóm không ngồi liền
      Ghế lẻ
    2. What - Ba trụ cột
      Optimization
      Simulation
      Recovery
    3. Who - Người dùng
      Customer, Organizer
      Operator, Admin
      5 role mở rộng
    4. Modules
      20 module, 7 nhóm
    5. How - Kiến trúc
      Modular Monolith
      PostgreSQL nguồn sự thật
      Event log, Outbox
    6. Tech Stack
      React, Canvas 2D
      NestJS, Prisma
    7. Phương pháp
      Top-down
      Bottom-up Validation
      Risk-driven
    8. Kiểm chứng
      Không bán trùng
      Mô phỏng tất định
```

File nguồn trong [mindmap-XMind tool/](<mindmap-XMind tool/>) (bản sao của [docs/mindmap/](docs/mindmap/)):
- [v-ticket.xmind](<mindmap-XMind tool/v-ticket.xmind>): file gốc, mở bằng XMind.
- [v-ticket.md](<mindmap-XMind tool/v-ticket.md>): outline văn bản đầy đủ (dùng **đánh số module cũ** M01–M20).
- **[TODO]** chưa có ảnh xuất từ XMind; sơ đồ trên vẽ lại bằng Mermaid.
- Mindmap phân rã trong docs: [project](docs/mindmap/project-mindmap.md), [business](docs/mindmap/business-mindmap.md), [module](docs/mindmap/module-mindmap.md), [technical](docs/mindmap/technical-mindmap.md), [development](docs/mindmap/development-mindmap.md), [phạm vi bắt buộc/làm thêm](docs/mindmap/mindmap.md) (kèm [bản XMind](docs/mindmap/mindmap.xmind), [ảnh PNG](docs/mindmap/mindmap.png)).

| Nhánh | Nội dung chính | Mục liên quan | Trạng thái |
|---|---|---|---|
| 1. Why — Vấn đề | 7 vấn đề: tải đột biến, bán trùng, nhóm không liền ghế, ghế lẻ, chính sách cảm tính, sự cố sát giờ, giao dịch dở dang | Mục 1 | Tài liệu xong |
| 2. What — Ba trụ cột | Optimization (k ghế liền nhau, nhiều nhóm, ILP đối chiếu); Simulation (discrete-event, seed); Recovery (impact analysis, Hungarian / min-cost flow, phê duyệt) | Mục 1, 2 | Chưa làm |
| 3. Who — Người dùng | 10 role: Guest, Customer, Organizer, Venue Manager, Staff, Accountant, Operator, Analyst, Admin, Super Admin | [05-roles-permissions](docs/05-roles-permissions/) | Tài liệu xong |
| 4. Modules | 20 module trong 7 nhóm, 8 module điểm nhấn | Mục 3 | Tài liệu xong; MOD-01 có đăng ký, đăng nhập, hồ sơ (20/12/2026), các module khác chưa code |
| 5. How — Kiến trúc | Modular Monolith, [12 bounded context](docs/08-system-design/domain-model.md#1-bounded-context-và-module), PostgreSQL là nguồn sự thật trạng thái ghế, event log append-only, Transactional Outbox | Mục 5 | Đã có khung và một phần Identity |
| 6. Tech Stack | React + TypeScript, Canvas 2D; NestJS; PostgreSQL + Prisma; Redis (chờ PoC); Python + OR-Tools để đối chiếu | Mục 6 | Một phần: backend dùng Node.js + Express thay NestJS, `pg` thay Prisma ([ADR-015](docs/18-decisions/ADR-015-backend-express-pg.md), Accepted 21/12/2026); PostgreSQL, Zod, Jest, Docker Compose, GitHub Actions đã dùng |
| 7. Phương pháp | Autonomy, top-down, bottom-up validation (PoC), evidence-based (ADR), risk-driven | Mục 11 | Đang áp dụng |
| 8. Kiểm chứng | Không bán trùng, không trùng thanh toán, phục hồi giao dịch dở dang, mô phỏng tất định, benchmark ghi rõ cấu hình máy | Mục 2, 10 | Chưa làm |

## 5. Kiến trúc (dự kiến)

> Hiện trạng: một process Express + PostgreSQL + nginx frontend (Docker Compose). Sơ đồ dưới là thiết kế đích. Phân biệt hiện trạng / đã duyệt / đề xuất ở [architecture-overview §2a](docs/08-system-design/architecture-overview.md); đánh giá Phase 3 ở [TECHNICAL-READINESS-REPORT](docs/_audit/TECHNICAL-READINESS-REPORT.md).

```mermaid
%%{init: {"flowchart": {"curve": "step", "nodeSpacing": 60, "rankSpacing": 70}}}%%
graph TD
    WEB["Web SPA, 6 portal<br/>React + Canvas 2D"] -->|"REST /api/v1"| API["API Express<br/>JWT, phân quyền theo scope"]
    WEB <-->|"WebSocket /ws<br/>seat.status_changed"| API

    subgraph MODULES["Modular monolith: các bounded context"]
        direction LR
        IDN["Identity<br/>tài khoản, role, phê duyệt"]
        CAT["Catalog<br/>sự kiện, suất diễn"]
        VEN["Venue & Layout<br/>sơ đồ ghế"]
        BKG["Inventory & Booking<br/>giữ ghế có thời hạn, đơn hàng"]
        ALLOC["Allocation<br/>thư viện hàm thuần"]
        PAY["Payment<br/>ví mô phỏng, sổ cái kép"]
        TKT["Ticketing<br/>vé QR, check-in"]
        RCV["Recovery<br/>tái phân bổ khi sự cố"]
        SIM["Simulation<br/>digital twin, seed"]

        BKG -->|"chọn ghế"| ALLOC
        RCV --> ALLOC
        SIM --> ALLOC
        BKG <-->|"Saga: giữ ghế + thanh toán"| PAY
        PAY --> TKT
        IDN ~~~ CAT ~~~ VEN
    end

    API --> MODULES
    MODULES -->|"transaction + outbox"| DB[("PostgreSQL<br/>nguồn sự thật trạng thái ghế")]
    MODULES -.->|"cache, hàng đợi (chờ PoC-01)"| REDIS[("Redis")]
    SIM -->|"schema sim, lab tách riêng"| DB
```

Chi tiết: [architecture-overview.md](docs/08-system-design/architecture-overview.md), [bounded-context.md](docs/08-system-design/bounded-context.md), [domain-model.md](docs/08-system-design/domain-model.md). Quyết định đã chốt: [ADR-001](docs/18-decisions/ADR-001-modular-monolith.md) (Modular Monolith), [ADR-002](docs/18-decisions/ADR-002-postgresql-seat-source-of-truth.md) (PostgreSQL), [ADR-006](docs/18-decisions/ADR-006-canvas-2d-seat-map.md) (Canvas 2D). **[TODO]** ADR-008 (Redis), ADR-009 (vị trí thư viện allocation), ADR-012 (cơ chế giữ ghế) chờ số đo PoC.

## 6. Công nghệ

Đã dùng: backend, CSDL, kiểm thử backend, triển khai, CI. Còn lại là đề xuất.

| Thành phần | Công nghệ |
|---|---|
| Backend | Node.js 24 + Express 5 + TypeScript strict, REST `/api/v1`, validation Zod, JWT ES256 `jsonwebtoken`; Clean Architecture 4 lớp trong mỗi module ([ADR-016](docs/18-decisions/ADR-016-clean-architecture-per-module.md), Accepted 21/12/2026); WebSocket `/ws` **[TODO]**. Docs gốc đề xuất NestJS; đổi theo [ADR-015](docs/18-decisions/ADR-015-backend-express-pg.md) (Accepted 21/12/2026) |
| CSDL | PostgreSQL 16 qua driver `pg`, không ORM; migration SQL đánh số trong `Backend/db/migrations/`, áp bằng `dist/migrate.js` trước khi chạy backend (ADR-022) |
| Cache / hàng đợi | Redis (chờ PoC-01; nếu không dùng thì job queue trên PostgreSQL) |
| Frontend | React + TypeScript, Canvas 2D (sơ đồ ghế), TanStack Query, Zustand, Zod |
| Thuật toán | Thư viện allocation TypeScript (hàm thuần); Python + OR-Tools để đối chiếu |
| Kiểm thử | Jest + supertest (backend) trên PostgreSQL service container trong CI (D-VS-12); Playwright, k6 **[TODO]** |
| Triển khai | Docker Compose |
| CI | GitHub Actions mỗi lần push: Backend typecheck/build/test (test tích hợp với service PostgreSQL), Frontend lint/build, smoke test cả stack Docker (file `.github/workflows/ci.yml` ở gốc repo) |
| Giám sát | OpenTelemetry, Prometheus, Grafana (Phase 5) |

Chi tiết: [technology-stack.md](docs/13-engineering/technology-stack.md).

## 7. Cấu trúc thư mục

Nét liền: đã có. Nét đứt: dự kiến, chưa tạo.

Backend theo [ADR-016](docs/18-decisions/ADR-016-clean-architecture-per-module.md): mỗi bounded context là một thư mục trong `Backend/src/modules/`, bên trong chia 4 lớp. Đã có code: `identity` (MOD-01) và `platform` (MOD-14, mới có health live/ready); 10 module còn lại chỉ có README ghi MOD và phase.

```
Backend/src/
├── main.ts, app.ts, config.ts      # composition root, Express app, biến môi trường
├── shared/                         # domain (DomainError), application (port Mailer),
│                                   # infrastructure (pg pool + transaction, mailer console), presentation (problem+json)
└── modules/
    ├── identity/                   # MOD-01
    │   ├── domain/                 # User, chính sách mật khẩu, tham số BR-ACC, mã lỗi ACC_*
    │   ├── application/
    │   │   ├── ports/              # user / verification-token / session repository, security (hasher, JWT), unit of work
    │   │   └── use-cases/          # registration, authentication, passwords, account
    │   ├── infrastructure/
    │   │   ├── persistence/        # Pg*Repository theo aggregate + PgIdentityUnitOfWork
    │   │   └── security/           # Argon2PasswordHasher, JwtAccessTokenService
    │   ├── presentation/http/      # auth.routes, me.routes, middleware (requireUser, cookie), schemas (Zod), views
    │   └── index.ts                # createIdentityModule(deps) → { useCases, requireUser, router }; module khác chỉ import từ đây
    └── catalog, venue-layout, booking, allocation, pricing, payment,
        ticketing, recovery, simulation, intelligence             # chưa làm
    platform/                       # MOD-14: health live/ready (application, infrastructure, presentation)
```

```mermaid
graph LR
    root["V-TICKET/"]
    root --> readme["README.md"]
    root --> topdown["mindmap-XMind tool/<br/>file .xmind, outline .md"]
    root --> docs["docs/<br/>01-overview … 18-decisions, mindmap/"]
    root --> backend["Backend/<br/>src/modules/&lt;context&gt;/ domain, application, infrastructure, presentation; kiểm thử trong Backend/test"]
    root --> frontend["Frontend/<br/>khung Vite, chưa có màn hình nghiệp vụ; dự kiến 6 portal"]
    root -.-> alloc["packages/allocation/<br/>thư viện thuật toán (chờ ADR-009)"]
    root -.-> loadtest["loadtest/<br/>kịch bản k6"]
    root --> compose["docker-compose.yml, .env.example, .gitignore"]
```

## 8. Cách chạy

Trong thư mục `V-TICKET/`:

```bash
cp .env.example .env
docker compose up --build
```

File `.env` tạo trước Sprint 1 phải thêm `APP_DB_PASSWORD` (xem `.env.example`); thiếu biến này thì mọi lệnh `docker compose` dừng với lỗi "đặt trong .env". Volume PostgreSQL tạo từ prototype cũ (bảng `users` có cột `email`, `role`) làm đăng ký trả 500, vì migration `0001` là baseline `IF NOT EXISTS`: xóa một lần bằng `docker compose down -v`.

- Frontend (nginx): http://localhost:8080, gọi API cùng origin qua `/api/`. Backend: http://localhost:8000/api/v1/health/ready (cổng 8080 công khai trả 404 cho health). PostgreSQL: cổng 5433 trên máy. Dừng: `docker compose down` (thêm `-v` để xóa dữ liệu). Chi tiết: [docker.md](docs/16-devops/docker.md), [ci-cd.md](docs/16-devops/ci-cd.md). Service `migrate` áp migration rồi thoát, sau đó `backend` mới chạy; backend kết nối bằng role `vticket_api` (chỉ DML, mật khẩu `APP_DB_PASSWORD` trong `.env`). File `.env` tạo trước 21/12/2026 phải thêm `APP_DB_PASSWORD`. DB tạo từ prototype cũ có bảng `users` khác cấu trúc: migration `0001` dùng `IF NOT EXISTS` nên không sửa bảng đó, cần DB trống. Không đặt `JWT_PRIVATE_KEY` thì backend sinh khóa ES256 tạm (token mất hiệu lực khi restart); triển khai thật phải đặt khóa riêng. Email (link xác minh, đặt lại mật khẩu) đang in ra log backend (`docker compose logs backend`) vì Notification Center (MOD-14) chưa làm.
- Tài khoản (base URL `/api/v1`, JSON camelCase; đặc tả: [api-specification.md](docs/06-modules/01-account-identity/api-specification.md)):

  | API | Đường dẫn | Ghi chú |
  |---|---|---|
  | API-ACC-001 | `POST /auth/register` `{email, password, fullName, acceptTerms:true}` | Luôn 202, email trùng không lộ; mật khẩu 10–128 ký tự, không chứa phần trước `@` (422 `ACC_WEAK_PASSWORD`); gửi link xác minh 24 giờ |
  | API-ACC-002, 003 | `POST /auth/verify-email` `{token}`, `POST /auth/verify-email/resend` `{email}` | Token 1 lần, hết hạn 410; xác minh → `ACTIVE` + role `CUSTOMER`; gửi lại tối đa 5 lần/ngày |
  | API-ACC-004 | `POST /auth/login` `{email, password}` | Access token ES256 15 phút (claim `sub`, `sid`, `ver`) + cookie `vt_refresh` (HttpOnly, Secure, SameSite=Strict, Path=`/api/v1/auth`, 14 ngày); 5 lần sai/15 phút → 423 `ACC_TEMPORARILY_LOCKED`; tối đa 10 phiên |
  | API-ACC-006 | `POST /auth/refresh` (cookie + header `X-Requested-With: vticket`) | Xoay vòng token; dùng lại token cũ trong 10 giây → 409, sau đó → 401 `ACC_REFRESH_REUSED` và thu hồi phiên |
  | API-ACC-007, 049 | `POST /auth/logout`, `POST /auth/logout-all` | 204, xóa cookie |
  | API-ACC-008, 009 | `POST /auth/password/forgot` `{email}`, `POST /auth/password/reset` `{token, newPassword}` | Luôn 202; token 30 phút; đặt lại thu hồi mọi phiên, gỡ khóa tạm |
  | API-ACC-010 | `PUT /me/password` `{currentPassword, newPassword}` | Giữ phiên hiện tại, thu hồi phiên khác; access token cũ hết hiệu lực, gọi refresh để lấy token mới |
  | API-ACC-011, 012 | `GET /me`, `PATCH /me` `{fullName}` | `ETag`/`If-Match` (thiếu → 428, lệch → 409) |
  | API-ACC-016..018 | `GET /me/sessions`, `DELETE /me/sessions/{id}`, `DELETE /me/sessions?scope=others` | Danh sách có cờ `current` |

  API cần đăng nhập dùng header `Authorization: Bearer <accessToken>`; token sai, hết hạn, phiên đã thu hồi hoặc mật khẩu đã đổi → 401 `ACC_UNAUTHENTICATED`.
- Mọi lỗi trả `application/problem+json` (RFC 9457) kèm field `code` theo [error-codes.md](docs/10-api/error-codes.md).
- Chạy backend trên máy với DB trong Docker: `docker compose up -d postgres`, rồi trong `Backend/`: copy `.env.example` thành `.env`, `npm run build`, `npm run migrate`, `npm start` (hai lệnh này tự đọc `Backend/.env` bằng `--env-file-if-exists` của Node; biến đặt sẵn trong shell được ưu tiên). Container `backend` cũng dùng cổng 8000, cần dừng nó trước (`docker compose stop backend frontend`).
- Kiểm thử: test tích hợp cần một database PostgreSQL **riêng** (dữ liệu bị xóa mỗi lần chạy). Ví dụ: `docker compose exec postgres createdb -U vticket vticket_test`, rồi trong `Backend/`: `npm ci` và `TEST_DATABASE_URL=postgresql://vticket:vticket@localhost:5433/vticket_test npm test` (test tự áp migration). `npm run lint` chạy ESLint, gồm luật chặn import sai lớp (ADR-016). CI chạy lint/typecheck/build, áp migration lên DB rỗng, test Backend, lint/build Frontend, rồi dựng cả stack Docker và smoke test với PostgreSQL thật.

Đã kiểm tra (20/12/2026): sau khi chuyển sang Clean Architecture và làm đủ auth: `tsc --noEmit` sạch, `npm run build` thành công, 32/32 kiểm thử Jest đạt 2 lần liên tiếp trên PostgreSQL 18.4 (Node 24, Windows 10); chạy `dist/main.js` với DB thật thì `/health` (endpoint cũ, nay là `/api/v1/health/live|ready`), đăng ký 202, đăng nhập 200 đều đúng. Lần chạy Docker Compose dưới đây là **bản trước** khi đổi auth, chưa chạy lại. `docker compose up -d --build --wait` (20/12/2026): `postgres`, `backend`, `frontend` healthy; đăng ký → đăng nhập → `GET /me` qua cổng 8080 lưu vào PostgreSQL thật. CI trên GitHub (20/12/2026, commit `a73d047`): `backend` (typecheck, build, Jest với PostgreSQL), `frontend`, `compose-smoke` (dựng stack với auth mới) đạt. **[TODO]** Job `publish`: image frontend bị GHCR trả `denied` (backend đẩy được), chưa rõ nguyên nhân.

**[TODO]** Khác với đặc tả MOD-01: chưa có rate limit theo IP/phiên (BR-ACC-029, chờ Redis; mới có giới hạn gửi lại email 5/ngày và quên mật khẩu 3/giờ); chưa MFA/TOTP, thiết bị, đăng nhập SĐT/Google, tổ chức, quản trị; email gửi sau commit chứ chưa qua outbox; lỗi validation trả 400 `GEN_VALIDATION_FAILED` thay vì 422 `ACC_VALIDATION_FAILED`; `PATCH /me` chỉ sửa `fullName`; chưa kiểm tra danh sách mật khẩu phổ biến; id là UUIDv4, chưa phải UUIDv7. ConsoleMailer in email (kèm link chứa token) ra log container, chỉ dùng khi chạy thử.

Đọc tài liệu theo thứ tự: [docs/README.md](docs/README.md) (mục lục, quy ước mã định danh) → [domain-model.md](docs/08-system-design/domain-model.md) → [mvp-scope.md](docs/17-planning/mvp-scope.md) → tài liệu module trong [docs/06-modules/](docs/06-modules/). Mở mindmap bằng XMind: [docs/mindmap/v-ticket.xmind](docs/mindmap/v-ticket.xmind).

## 9. Dữ liệu và giả định

- Không có dữ liệu bán vé thật. Dữ liệu (người mua, hành vi, sự cố) sẽ được **sinh giả lập** bằng simulator có seed để kết quả tái lập được.
- Dữ liệu mô phỏng nằm ở schema `sim`, `lab`, tách khỏi dữ liệu vận hành ([ADR-010](docs/18-decisions/ADR-010-simulation-data-isolation.md)).
- Thanh toán dùng provider mô phỏng có kịch bản thành công, thất bại, timeout, webhook trùng ([ADR-013](docs/18-decisions/ADR-013-simulated-payment-provider.md)).
- Benchmark chạy trên một máy nên phải quy đổi và ghi rõ cấu hình máy, dataset, seed, commit ([benchmark-strategy.md](docs/11-algorithms/benchmark-strategy.md)).
- Vấn đề "ghế lẻ làm giảm doanh thu" và "sự cố sát giờ" mới là **giả thuyết**, chưa có số liệu công khai.

## 10. Kiểm thử và đánh giá

**Đã có:** 52 kiểm thử Jest (52/52 đạt cục bộ trên PostgreSQL 16 qua Compose, 21/12/2026; CI cho bản này chưa chạy): `Backend/test/platform/` (health, request id), `Backend/test/shared/` (cấu hình và logger, migration, transaction) và `Backend/test/identity/`, chia theo nhóm tính năng: `registration`, `login`, `refresh`, `logout`, `passwords`, `account` và `password-and-token`; chạy tuần tự (`maxWorkers: 1`) vì dùng chung một database. `password-and-token.spec.ts` gồm Argon2id, chính sách mật khẩu, JWT ES256 (sai khóa / HS256 bị từ chối). Các file còn lại là test tích hợp HTTP trên PostgreSQL thật: đăng ký và chống lộ email, xác minh email, gửi lại, khóa tạm sau 5 lần sai, cửa sổ 15 phút, tài khoản LOCKED, giới hạn 10 phiên, refresh xoay vòng, 409 trong ân hạn, phát hiện dùng lại, hai refresh đồng thời, đăng xuất, quên/đặt lại/đổi mật khẩu, `If-Match`, quản lý phiên, không thu hồi được phiên người khác. CI chạy chúng với service PostgreSQL. Kiểm tra tài liệu bằng script (mã định danh không trùng, link nội bộ không hỏng). Test case `TC-...` trong docs vẫn là **dự kiến**.

**[TODO]** Chưa có, theo [test-strategy.md](docs/14-testing/test-strategy.md):
- **Đúng đắn:** 10.000 request cùng giữ một ghế chỉ 1 thành công ([concurrency-testing.md](docs/14-testing/concurrency-testing.md)); gửi lại cùng `Idempotency-Key` không tạo thanh toán mới; sổ cái luôn cân.
- **E2E:** Playwright cho 6 portal.
- **Tải:** k6 mô phỏng mở bán, đo thông lượng và p95 ([performance-testing.md](docs/14-testing/performance-testing.md)).
- **Thuật toán:** so sánh với baseline greedy và ILP (OR-Tools) trên cùng seed.
- **Sự cố:** Redis down, DB quá tải, worker dừng ([failure-simulation.md](docs/14-testing/failure-simulation.md)).
- Đã render 610 khối Mermaid trong docs bằng Chrome (`scripts/docs/diagrams.mjs`, 610 sơ đồ, 0 lỗi, 21/12/2026 sau đồng bộ audit Phase 5–7). Chưa thử import vào XMind.

## 11. Lộ trình

Theo [roadmap.md](docs/17-planning/roadmap.md). Thời lượng là ước lượng cho 1 intern, chưa có velocity thực tế.

| Bước | Việc | Module | Trạng thái |
|---|---|---|---|
| 0 | Tài liệu; PoC-01 giữ ghế đồng thời, PoC-02 idempotency, PoC-03 render 50.000 ghế; khung dự án và CI | GEN; PoC trên BKG, PAY, MAP | Đang làm: tài liệu chờ review; khung dự án, Docker Compose, CI xong 20/12/2026; PoC chưa làm |
| 1 | Nền tảng quản lý: tài khoản, sự kiện, sơ đồ ghế, hạ tầng cơ bản | MOD-01, 02, 03, 14 | Một phần: MOD-01 xác thực một phần (đăng ký, xác minh email, đăng nhập, refresh xoay vòng, đăng xuất, mật khẩu, phiên, hồ sơ), chưa MFA/rate limit (20/12/2026) |
| 2 | Bán vé: giữ ghế, phòng chờ, ví và thanh toán, vé và check-in | MOD-04, 05, 08, 09 | Chưa làm |
| 3 | Tối ưu chỗ ngồi: chọn ghế, tối ưu toàn cục, dự báo ghế lẻ, gợi ý có giải thích | MOD-06, 15, 17, 18 | Chưa làm |
| 4 | Nghiệp vụ nâng cao: giá động, bán lại vé, phục hồi sự cố, truy cập công bằng | MOD-07, 10, 12, 16 | Chưa làm |
| 5 | Nghiên cứu chuyên sâu: AI, phòng thí nghiệm hiệu năng, digital twin, time machine | MOD-11, 13, 19, 20, 14 | Chưa làm |

Rủi ro lớn nhất là phạm vi (RISK-001): toàn bộ ước lượng khoảng 125 tuần, chỉ task Must khoảng 71 tuần cho 1 người. Thứ tự cắt giảm: [mvp-scope.md](docs/17-planning/mvp-scope.md). Rủi ro khác: [risk-management.md](docs/17-planning/risk-management.md).

## 12. Tài liệu liên quan

- [docs/README.md](docs/README.md): mục lục 19 nhóm tài liệu, quy ước mã định danh, danh sách module và role.
- [report/Day1_18_12_2026.md](../report/Day1_18_12_2026.md): autonomy, top-down với XMind, nghiên cứu sản phẩm, clean code, SOLID và design pattern.
- [Mindmap](docs/mindmap/): file `.xmind` gốc và các mindmap phân rã (mục 4).
- [PROGRESS.md](../PROGRESS.md): tiến độ và quyết định còn mở. [Worklog.md](../Worklog.md): nhật ký theo ngày.

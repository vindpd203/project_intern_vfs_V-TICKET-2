# Project_Intern_VSF

Repository thực tập tại VSF. Gồm báo cáo học tập hằng ngày và dự án **V-TICKET 2.0**: hệ thống đặt vé và tối ưu chỗ ngồi (dự án nghiên cứu, thanh toán là mô phỏng).

## Tình trạng nhanh (21/12/2026)

| Phần | Đã có | Chưa có |
|---|---|---|
| Tài liệu | [Đặc tả](V-TICKET/docs/README.md), [kết quả rà soát](V-TICKET/docs/_audit/FINAL-READINESS-REPORT.md), [thiết kế kỹ thuật Phase 3](V-TICKET/docs/_audit/TECHNICAL-READINESS-REPORT.md), [kế hoạch lát cắt dọc Phase 4](V-TICKET/docs/_audit/IMPLEMENTATION-PLANNING-REPORT.md), [audit Phase 5–7](V-TICKET/docs/_audit/00-PHASE-5-6-7-AUDIT-SUMMARY.md) (72/100, [kết luận](V-TICKET/docs/_audit/15-FINAL-READINESS-VERDICT.md): phát triển/kiểm thử CONDITIONAL GO, phát hành NO GO) | Phê duyệt của mentor; PoC-01/03/04 chưa đo; ADR-017..021 Proposed (ADR-015/016/022 Accepted 21/12/2026) |
| Backend | Node.js + Express + PostgreSQL, Clean Architecture; **15 API tài khoản / đăng nhập** (MOD-01); nền tảng Sprint 1 của MOD-14 (migration, `/api/v1/health/live\|ready`, request id, transaction an toàn); 52/52 Jest đạt cục bộ (CI cho bản này chưa chạy) | 10 module nghiệp vụ còn lại (sự kiện, ghế, đặt vé, thanh toán…) |
| Frontend | Khung React + Vite + TypeScript, chạy được trong Docker | Chưa có màn hình nào của V-TICKET |
| Hạ tầng | Docker Compose (postgres, migrate, backend, frontend), GitHub Actions CI | CI chỉ có một run (20/12, `a73d047`): build, test, smoke đạt; job `publish` image frontend lên GHCR lỗi `denied`. Thay đổi Sprint 1 chưa chạy CI |

## Cấu trúc repository

```
Project_Intern_VSF/
├── README.md          ← file này
├── AGENTS.md          hướng dẫn cho AI Coding Agent / người mới
├── PROGRESS.md        tiến độ hiện tại, quyết định còn mở
├── Worklog.md         nhật ký công việc theo ngày
├── .github/           CI (workflows/ci.yml)
├── scripts/docs/      kiểm tra tài liệu (check.mjs, diagrams.mjs, prototype.mjs)
├── report/            báo cáo học tập hằng ngày
└── V-TICKET/          dự án chính
    ├── README.md          tổng quan dự án, cách chạy, danh sách API
    ├── docker-compose.yml chạy postgres + migrate + backend + frontend
    ├── .env.example       biến môi trường mẫu cho Docker Compose
    ├── Backend/           API server (xem bên dưới)
    ├── Frontend/          giao diện web (xem bên dưới)
    ├── docs/              toàn bộ tài liệu sản phẩm (01-overview … 18-decisions)
    └── mindmap-XMind tool/  mindmap gốc (.xmind) và outline (.md)
```

## Backend — `V-TICKET/Backend/`

Node.js 24 + Express 5 + TypeScript, PostgreSQL qua `pg`, kiểm tra dữ liệu bằng Zod.

Code chia theo **module nghiệp vụ** (mỗi module là một bounded context). Bên trong mỗi module chia **4 lớp Clean Architecture**. Lớp trong không phụ thuộc lớp ngoài ([ADR-016](V-TICKET/docs/18-decisions/ADR-016-clean-architecture-per-module.md)).

```
Backend/
├── Dockerfile, package.json, tsconfig*.json
├── db/migrations/                 file SQL đánh số 0001, 0002…; `npm run migrate` áp trước khi chạy server
├── src/
│   ├── main.ts                     điểm khởi động: dựng kết nối DB, JWT, mailer rồi nối vào module; tắt êm khi SIGTERM
│   ├── migrate.ts                  áp migration rồi thoát (service `migrate` của Compose)
│   ├── app.ts                      Express app, gắn router các module dưới /api/v1
│   ├── config.ts                   đọc và kiểm tra biến môi trường bằng Zod, sai thì dừng
│   ├── shared/                     phần dùng chung cho mọi module
│   │   ├── domain/                 DomainError (lỗi nghiệp vụ có mã)
│   │   ├── application/            interface Mailer
│   │   ├── infrastructure/         PostgreSQL (pool, transaction có retry, migration), log JSON, mailer in ra console
│   │   └── presentation/http/      request id, trả lỗi dạng application/problem+json
│   └── modules/
│       ├── identity/               MOD-01 Tài khoản & đăng nhập  ← đã có code
│       │   ├── domain/             quy tắc thuần: User, chính sách mật khẩu, tham số khóa/phiên
│       │   ├── application/
│       │   │   ├── ports/          interface: repository user / token / phiên, hash mật khẩu, JWT
│       │   │   └── use-cases/      nghiệp vụ: đăng ký, đăng nhập, mật khẩu, tài khoản
│       │   ├── infrastructure/
│       │   │   ├── persistence/    câu SQL thật (PostgreSQL) cho từng repository
│       │   │   └── security/       Argon2 (băm mật khẩu), JWT ES256
│       │   ├── presentation/http/  route Express /auth/* và /me/*, middleware đăng nhập, schema Zod
│       │   └── index.ts            cửa vào duy nhất của module
│       ├── platform/               MOD-14: mới có /health/live và /health/ready
│       └── catalog, venue-layout, booking, allocation, pricing, payment,
│           ticketing, recovery, simulation, intelligence
│                                   ← 10 module chưa làm, mỗi thư mục chỉ có README
└── test/
    ├── helpers.ts                  dựng app trên PostgreSQL thật cho test
    ├── identity/                   7 file test: registration, login, refresh, logout,
    │                               passwords, account, password-and-token
    ├── platform/                   health, request id
    └── shared/                     migration, transaction (deadlock thật), cấu hình, logger
```

Đọc theo luồng một request: `presentation/http` (nhận và kiểm tra request) → `application/use-cases` (xử lý nghiệp vụ) → `application/ports` (interface) ← `infrastructure` (SQL, thư viện ngoài).

**API đã có** (`/api/v1`): đăng ký, xác minh email, đăng nhập, refresh token, đăng xuất, quên / đặt lại / đổi mật khẩu, xem / sửa hồ sơ, quản lý phiên đăng nhập. Bảng đầy đủ trong [V-TICKET/README.md](V-TICKET/README.md) mục 8.

## Frontend — `V-TICKET/Frontend/`

React 19 + TypeScript + Vite. **Hiện mới là khung (template Vite)**: build được, đóng gói Docker với nginx. Chưa có màn hình V-TICKET, chưa gọi API.

```
Frontend/
├── Dockerfile, nginx.conf          build bằng Node rồi phục vụ file tĩnh bằng nginx; chuyển /api/ sang backend
├── package.json, vite.config.ts, eslint.config.js, tsconfig*.json
├── index.html
├── public/                         favicon, icon
└── src/
    ├── main.tsx                    điểm khởi động React
    ├── App.tsx, App.css, index.css trang mẫu của Vite
    └── assets/                     ảnh mẫu
```

Dự kiến (chưa làm): 6 portal theo vai trò, sơ đồ ghế Canvas 2D, TanStack Query, Zustand. Xem [screen-inventory.md](V-TICKET/docs/12-ui-ux/screen-inventory.md).

## Chạy nhanh

```bash
cd V-TICKET
cp .env.example .env
docker compose up --build
```

- Giao diện: http://localhost:8080
- Backend: http://localhost:8000/api/v1/health/ready (sống: `/api/v1/health/live`)
- Chạy test backend và các cách chạy khác: [V-TICKET/README.md](V-TICKET/README.md) mục 8.

## Tài liệu dự án

- [V-TICKET/README.md](V-TICKET/README.md): tổng quan, kiến trúc, cách chạy, lộ trình.
- [V-TICKET/docs/README.md](V-TICKET/docs/README.md): mục lục tài liệu và quy ước mã định danh.
- [V-TICKET/docs/18-decisions/](V-TICKET/docs/18-decisions/): các quyết định kiến trúc (ADR).

## Báo cáo và nhật ký

- [Báo cáo ngày 1 — 18/12/2026](report/Day1_18_12_2026.md): Autonomy at work, Top-down approach với mind map (XMind), nghiên cứu một sản phẩm, Clean code & Code quality, SOLID và 10 Design patterns.
- [Báo cáo ngày 2 — 20/12/2026](report/Day2_20_12_2026.md).
- [Worklog.md](Worklog.md): công việc từng ngày.
- [PROGRESS.md](PROGRESS.md): tiến độ hiện tại và các quyết định còn mở.
- [AGENTS.md](AGENTS.md): hướng dẫn cho AI Coding Agent làm việc trên dự án.

## CI

[.github/workflows/ci.yml](.github/workflows/ci.yml) chạy khi push `main`, pull request hoặc chạy tay:
- `backend`: lint, typecheck, build, migration hai lần trên DB rỗng, test với PostgreSQL 16.
- `frontend`: lint, build.
- `compose-smoke`: dựng cả stack bằng Docker rồi smoke test.
- `secrets`: quét secret bằng gitleaks.
- `publish`: đẩy image lên GHCR, chỉ chạy sau `compose-smoke` và `secrets` (job `docs` không chặn publish). Chi tiết: [ci-cd.md](V-TICKET/docs/16-devops/ci-cd.md).

# Project_Intern_VSF

Repository thực tập tại VSF. Gồm báo cáo học tập hằng ngày và dự án **V-TICKET 2.0**: hệ thống đặt vé và tối ưu chỗ ngồi (dự án nghiên cứu, thanh toán là mô phỏng).

## Tình trạng nhanh (20/12/2026)

| Phần | Đã có | Chưa có |
|---|---|---|
| Tài liệu | Bộ đặc tả đầy đủ trong `V-TICKET/docs/` (đang chờ review) | Phê duyệt của mentor |
| Backend | Node.js + Express + PostgreSQL, Clean Architecture; **15 API tài khoản / đăng nhập** (MOD-01), 32 test đạt | 11 module nghiệp vụ còn lại (sự kiện, ghế, đặt vé, thanh toán…) |
| Frontend | Khung React + Vite + TypeScript, chạy được trong Docker | Chưa có màn hình nào của V-TICKET |
| Hạ tầng | Docker Compose (postgres, backend, frontend), GitHub Actions CI | CI chưa chạy lần nào (chưa push) |

## Cấu trúc repository

```
Project_Intern_VSF/
├── README.md          ← file này
├── AGENTS.md          hướng dẫn cho AI Coding Agent / người mới
├── PROGRESS.md        tiến độ hiện tại, quyết định còn mở
├── Worklog.md         nhật ký công việc theo ngày
├── .github/           CI (workflows/ci.yml) và dependabot
├── report/            báo cáo học tập hằng ngày
└── V-TICKET/          dự án chính
    ├── README.md          tổng quan dự án, cách chạy, danh sách API
    ├── docker-compose.yml chạy postgres + backend + frontend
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
├── db/schema.sql                   bảng PostgreSQL, tạo khi server khởi động
├── src/
│   ├── main.ts                     điểm khởi động: dựng kết nối DB, JWT, mailer rồi nối vào module
│   ├── app.ts                      Express app, gắn router các module dưới /api/v1
│   ├── config.ts                   đọc biến môi trường
│   ├── shared/                     phần dùng chung cho mọi module
│   │   ├── domain/                 DomainError (lỗi nghiệp vụ có mã)
│   │   ├── application/            interface Mailer
│   │   ├── infrastructure/         kết nối PostgreSQL + transaction, mailer in ra console
│   │   └── presentation/http/      trả lỗi dạng application/problem+json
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
│       └── catalog, venue-layout, booking, allocation, pricing, payment,
│           ticketing, recovery, simulation, intelligence, platform
│                                   ← 11 module chưa làm, mỗi thư mục chỉ có README
└── test/
    ├── helpers.ts                  dựng app trên PostgreSQL thật cho test
    └── identity/                   7 file test: registration, login, refresh, logout,
                                    passwords, account, password-and-token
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
- Backend: http://localhost:8000/health
- Chạy test backend và các cách chạy khác: [V-TICKET/README.md](V-TICKET/README.md) mục 8.

## Tài liệu dự án

- [V-TICKET/README.md](V-TICKET/README.md): tổng quan, kiến trúc, cách chạy, lộ trình.
- [V-TICKET/docs/README.md](V-TICKET/docs/README.md): mục lục tài liệu và quy ước mã định danh.
- [V-TICKET/docs/18-decisions/](V-TICKET/docs/18-decisions/): các quyết định kiến trúc (ADR).

## Báo cáo và nhật ký

- [Báo cáo ngày 1 — 18/12/2026](report/Day1_18_12_2026.md): Autonomy at work, Top-down approach với mind map (XMind), nghiên cứu một sản phẩm, Clean code & Code quality, SOLID và 10 Design patterns.
- [Worklog.md](Worklog.md): công việc từng ngày.
- [PROGRESS.md](PROGRESS.md): tiến độ hiện tại và các quyết định còn mở.
- [AGENTS.md](AGENTS.md): hướng dẫn cho AI Coding Agent làm việc trên dự án.

## CI

[.github/workflows/ci.yml](.github/workflows/ci.yml) chạy mỗi lần push:
- Backend: typecheck, build, test với PostgreSQL.
- Frontend: lint, build.
- Dựng cả stack bằng Docker rồi smoke test.

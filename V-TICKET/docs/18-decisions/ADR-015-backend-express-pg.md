# ADR-015 — Backend Node.js + Express, driver `pg`, Zod

| Trường | Giá trị |
|---|---|
| Status | Accepted |
| Date | 20/12/2026 |
| Deciders | Chủ dự án (chọn Node.js + Express); PO duyệt 21/12/2026 cùng nhóm quyết định Sprint 1 ([D-VS-01](../_audit/IMPLEMENTATION-PLANNING-REPORT.md#9-quyết-định-cần-po)) |
| Nguồn | Khởi tạo `V-TICKET/Backend`; thay đề xuất NestJS + Prisma của [technology-stack.md §3.2](../13-engineering/technology-stack.md) |
| Modules ảnh hưởng | Toàn bộ backend; bắt đầu từ MOD-01 ACC |
| Invariants liên quan | Không đổi |

## Context

[technology-stack.md](../13-engineering/technology-stack.md) đề xuất Node.js LTS + NestJS + TypeScript strict, Prisma ORM, validation bằng class-validator **hoặc** Zod (quyết định mở). Khi khởi tạo ngày 20/12/2026, chủ dự án chọn **Express** thay cho NestJS. Ngoài ra:

- Bản `latest` của Prisma là 8.0.0-rc; Prisma 7 trở lên bắt buộc driver adapter và client sinh ra dạng ESM.
- Câu lệnh giữ ghế (ADR-012) cần SQL có điều kiện chính xác, docs đã dự kiến dùng `$executeRaw` thay vì API của Prisma.
- TypeScript 7 chưa được ts-jest hỗ trợ (`typescript <7`).

## Options

| Option | Mô tả | Advantages | Disadvantages |
|---|---|---|---|
| O1 | NestJS + Prisma (đề xuất cũ) | DI, module, guard có sẵn | Chủ dự án không chọn; Prisma đang rc |
| O2 | Express 5 + `pg` + Zod | Ít lớp trừu tượng, dễ đọc; SQL viết tay kiểm soát chính xác câu lệnh giữ ghế; Zod dùng chung schema được với Frontend | Tự tổ chức module, tiêm phụ thuộc bằng constructor; chưa có migration tự động |

## Decision

O2: Node.js 24 + Express 5 + TypeScript 6 (strict). Mỗi bounded context là một thư mục `src/modules/<context>/`, bên trong chia 4 lớp Clean Architecture theo [ADR-016](ADR-016-clean-architecture-per-module.md); phụ thuộc truyền qua constructor tại composition root `main.ts`. Bảng tạo bằng `Backend/db/schema.sql` khi khởi động (từ Sprint 1 thay bằng migration runner theo ADR-022). Validation tại biên bằng Zod (phương án 2 của [coding-conventions §6](../13-engineering/coding-conventions.md)). Băm mật khẩu Argon2id (`argon2`), JWT ES256 bằng `jsonwebtoken` (khóa `JWT_PRIVATE_KEY`, theo ADR-011). Lỗi trả problem+json qua một middleware lỗi toàn cục. Kiểm thử Jest + supertest.

## Consequences

- Tích cực: khung nhỏ, CI build và test mỗi lần push; giữ đúng Argon2id, problem+json, `/api/v1` như docs.
- Tiêu cực: không có DI container, guard, interceptor của NestJS; các đoạn docs nói "NestJS module", "guard", `$executeRaw` cần đọc thành thư mục module, middleware Express và SQL qua `pg`. Chưa có công cụ migration.
- Tài liệu cập nhật theo ADR này (đã rà 21/12/2026, không còn chỗ ghi NestJS/Prisma là lựa chọn hiện hành): [technology-stack.md](../13-engineering/technology-stack.md), [coding-conventions.md](../13-engineering/coding-conventions.md), [solid-principles.md](../13-engineering/solid-principles.md), `technical-design.md` của các module có nhắc NestJS/Prisma.

## Validation needed

| Bằng chứng cần có | Cách đo | Tiêu chí chấp nhận | Kết quả |
|---|---|---|---|
| Giữ ghế không bán trùng bằng `UPDATE … WHERE status='AVAILABLE'` qua `pg` | PoC-01 | 0 bán trùng | Chưa đo |
| Chọn công cụ migration | Khi có bảng thứ hai trở đi | Chạy lại được, có rollback | 21/12/2026: runner riêng (~90 dòng, không thêm dependency) theo ADR-022; chạy lại không áp thêm, file lỗi rollback cả file; Jest cục bộ, chưa chạy CI |

## Liên kết

- [ADR-001](ADR-001-modular-monolith.md), [ADR-002](ADR-002-postgresql-seat-source-of-truth.md), [ADR-011](ADR-011-jwt-refresh-rotation.md), [ADR-012](ADR-012-seat-hold-concurrency-control.md)

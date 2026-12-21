# ADR-016 — Clean Architecture bên trong từng module backend

| Trường | Giá trị |
|---|---|
| Status | Accepted |
| Date | 20/12/2026 |
| Deciders | Chủ dự án (intern); PO duyệt 21/12/2026 cùng nhóm quyết định Sprint 1 ([D-VS-01](../_audit/IMPLEMENTATION-PLANNING-REPORT.md#9-quyết-định-cần-po)) |
| Nguồn | Yêu cầu của chủ dự án khi dựng `V-TICKET/Backend/src` (20/12/2026) |
| Modules ảnh hưởng | Toàn bộ backend; đã áp dụng cho MOD-01 (`modules/identity`) |
| Invariants liên quan | — |

## Context

[ADR-001](ADR-001-modular-monolith.md) chia backend thành các bounded context; [ADR-015](ADR-015-backend-express-pg.md) chọn Express + `pg`. Bản đầu của mỗi module chỉ có `router.ts` / `service.ts` / `repository.ts`. Nghiệp vụ gọi thẳng `pg`, `argon2` và `jsonwebtoken`. Vì vậy test nghiệp vụ buộc phải kéo theo hạ tầng. Thêm nữa, không có ranh giới nào ngăn lớp HTTP chui vào nghiệp vụ. Chủ dự án yêu cầu cấu trúc "Node.js + Clean Architecture".

## Options

| Option | Mô tả | Advantages | Disadvantages |
|---|---|---|---|
| O1 | Giữ router / service / repository | Ít file | Nghiệp vụ phụ thuộc thư viện hạ tầng |
| O2 | Chia theo lớp ở gốc `src/{domain,application,infrastructure,presentation}`, mỗi lớp chứa mọi module | Giống template Clean Architecture phổ biến | Một module rải ra 4 nơi; trái quy tắc "mỗi thư mục `modules/<context>/` là một bounded context" (AGENTS.md, ADR-001) |
| O3 | Giữ `src/modules/<context>/`, bên trong chia 4 lớp `domain/`, `application/`, `infrastructure/`, `presentation/` | Vừa đúng ADR-001, vừa có quy tắc phụ thuộc rõ | Nhiều file hơn O1 |

## Decision

Chọn **O3**. Cấu trúc:

```
src/
├── main.ts            # composition root: dựng adapter hạ tầng, nối vào module
├── app.ts             # Express app, gắn router của các module dưới /api/v1
├── config.ts
├── shared/            # shared kernel, cùng 4 lớp
│   ├── domain/            DomainError
│   ├── application/       port Mailer
│   ├── infrastructure/    database/postgres.ts (pool, transaction), mail/console-mailer.ts
│   └── presentation/http/ problem-handler.ts (RFC 9457)
└── modules/<context>/
    ├── domain/            entity, quy tắc thuần (không I/O, không thư viện ngoài)
    ├── application/
    │   ├── ports/         interface repository (mỗi aggregate một file), dịch vụ ngoài, unit of work
    │   └── use-cases/     use case gom theo nhóm; tách file khi một nhóm vượt ~150 dòng
    ├── infrastructure/
    │   ├── persistence/   hiện thực repository bằng pg (mỗi aggregate một file)
    │   └── security/ …    adapter thư viện ngoài (argon2, jsonwebtoken…)
    ├── presentation/http/ *.routes.ts, middleware.ts, schemas.ts (Zod), views.ts
    └── index.ts           cửa vào module: create<Context>Module(deps) → { useCases, router, … }
```

Quy tắc phụ thuộc: `presentation → application → domain`; `infrastructure` hiện thực port của `application`. `domain` và `application` không import `express`, `pg`, `argon2`, `jsonwebtoken`, `zod`. Ngoại lệ: `node:crypto` (thư viện chuẩn) dùng trong `application/secure-token.ts`. Module khác chỉ dùng module này qua `index.ts` (ví dụ identity export `requireUser` và `authContext` để các module khác bảo vệ API).

## Consequences

- Tích cực: test được use case bằng adapter giả, và đổi hạ tầng (ví dụ thêm Redis) không phải sửa nghiệp vụ. Kiểm tra quy tắc phụ thuộc chỉ cần grep import.
- Tiêu cực / chi phí: nhiều file và interface hơn. Mỗi module mới phải viết `ports.ts`.
- Tài liệu đã cập nhật: [ADR-015](ADR-015-backend-express-pg.md) (trỏ sang ADR này), AGENTS.md mục Coding Rules, V-TICKET/README.md, README trong từng thư mục `Backend/src/modules/<context>/`.

## Validation needed

| Bằng chứng cần có | Cách đo | Tiêu chí chấp nhận | Kết quả (chỉ điền khi đã đo thật, kèm cấu hình máy) |
|---|---|---|---|
| Không lớp trong nào import hạ tầng | grep import trong `domain/`, `application/` | 0 vi phạm | 20/12/2026: 0 vi phạm (MOD-01) |
| Module identity chạy đúng sau tái cấu trúc | Jest + supertest trên PostgreSQL 18.4 | Toàn bộ test đạt | 20/12/2026: 32/32 test đạt, Windows 10, Node 24; sau khi tách repository/router/test theo aggregate: 7 suite, 32/32 đạt 2 lần |
| Kiểm tra tự động quy tắc phụ thuộc | Lint rule (ví dụ `eslint-plugin-boundaries`) trong CI | CI chặn import sai | 21/12/2026: ESLint `no-restricted-imports` cho `domain/`, `application/` (chặn express, pg, zod, jsonwebtoken, argon2, lớp ngoài); thử file vi phạm thì lint lỗi. Chưa chạy trên CI |

## Đề xuất điều chỉnh Phase 3 (21/12/2026, chờ duyệt)

> Lần duyệt 21/12/2026 chấp nhận phần Decision ở trên (4 lớp, port theo aggregate). Đề xuất nới quy tắc port dưới đây chưa được chọn; muốn áp dụng thì tạo ADR mới thay một phần ADR này.

Bằng chứng: Identity có 27 file, 1.143 dòng cho 15 route. Mỗi repository port chỉ có một implementation. Test chạy trên PostgreSQL thật và chỉ giả lập Mailer ([solid-principles §4](../13-engineering/solid-principles.md)).

Đề xuất: giữ 4 lớp, nhưng chỉ bắt buộc repository port khi aggregate có invariant cần test bằng fake (BKG, PAY) hoặc khi unit test thật sự cần. Port vẫn bắt buộc cho adapter ngoài: mail, payment provider, clock (nếu không dùng clock DB).

Phương án thay thế:
- giữ quy tắc chặt như hiện tại;
- bỏ port, dùng lớp thuần.

Kiểm chứng ranh giới bằng dependency-cruiser hoặc test quét import khi có module thứ hai (TC-GEN-023).

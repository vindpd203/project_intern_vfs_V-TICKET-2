# Coding Conventions — V-TICKET 2.0

> **Đề xuất (Proposed)** — áp dụng khi khởi tạo `V-TICKET/Backend` và `V-TICKET/Frontend`. Chưa có code.
> Mục tiêu: một lập trình viên mới hoặc AI Coding Agent viết code đồng nhất với tài liệu (tên bảng, trạng thái, mã lỗi, event).
> Nền tảng lý thuyết: báo cáo [Day 1 — Clean Code, SOLID, Design Patterns](../../../report/Day1_18_12_2026.md).

## 1. TypeScript

| Quy tắc | Giá trị | Lý do |
|---|---|---|
| `strict` | `true` (gồm `strictNullChecks`, `noImplicitAny`) | Trạng thái ghế/hold sai kiểu là lỗi nghiệp vụ nghiêm trọng |
| `noUncheckedIndexedAccess` | `true` | Truy cập `seatsById[id]` phải xử lý `undefined` |
| `exactOptionalPropertyTypes` | `true` (đề xuất, có thể nới nếu Prisma types gây khó) | Phân biệt "không gửi" và `undefined` trong PATCH |
| `any` | Cấm; dùng `unknown` + narrowing. Ngoại lệ phải có comment lý do | |
| Enum trạng thái | Union string literal hoặc `as const`, giá trị **đúng y** [domain-model §3](../08-system-design/domain-model.md) (`'AVAILABLE' \| 'HELD' \| 'SOLD' \| 'BLOCKED'`) | Không đặt tên khác giữa code, DB và tài liệu |
| Tiền | Trong domain: `bigint` (Prisma trả `BigInt` cho cột BIGINT VND). Tại biên API: số nguyên JSON sau khi kiểm `Number.isSafeInteger` | `JSON.stringify` không serialize `bigint`; số VND thực tế nằm trong vùng an toàn |
| Thời gian | `Date` UTC trong BE; định dạng `Asia/Ho_Chi_Minh` chỉ ở FE | Theo [docs/README §7](../README.md) |
| Floating promise | Cấm (`@typescript-eslint/no-floating-promises`) | Promise bị quên = lỗi bị nuốt ([error-handling](error-handling.md)) |

## 2. Cấu trúc Backend: một NestJS module cho mỗi bounded context

Danh sách context và thư mục: [technology-stack §4](technology-stack.md). Bên trong một context:

| Thư mục | Chứa | Được import |
|---|---|---|
| `domain/` | Entity, value object, bảng chuyển trạng thái, domain error, policy thuần | Không import NestJS, Prisma, HTTP |
| `application/` | Use case service (`HoldSeatsUseCase`), port (interface repository, payment gateway) | `domain/` |
| `infrastructure/` | Prisma repository, adapter cổng thanh toán mô phỏng, outbox writer | `domain/`, `application/` |
| `api/` | Controller REST, WebSocket gateway, DTO, mapping lỗi | `application/` |
| `index.ts` | **Public API** của context (service interface + kiểu dữ liệu xuất ra) | Context khác chỉ import từ đây |

- Context đơn giản kiểu CRUD (ví dụ quản lý `venues`, `sales_phases` của Catalog) **không bắt buộc** đủ 4 tầng: controller → service → Prisma là đủ (KISS, xem [clean-code §1](clean-code.md)).
- Context có invariant (Booking, Payment, Ticketing, Recovery) **bắt buộc** tách `domain/` để test thuần.
- Cấm import chéo vào thư mục con của context khác (`modules/payment/infrastructure/...`); kiểm bằng ESLint `no-restricted-imports` hoặc dependency-cruiser trong CI ([code-quality §2](code-quality.md)).
- Chỉ module sở hữu ghi bảng của mình ([domain-model §2](../08-system-design/domain-model.md)); context khác gọi qua `index.ts` hoặc phản ứng domain event.

## 3. Cấu trúc Frontend

| Thư mục | Quy tắc |
|---|---|
| `portals/<portal>/` | Một thư mục mỗi portal, route prefix theo [sitemap](../12-ui-ux/sitemap.md) — 6 portal: `customer` (`/`), `organizer` (`/organizer`, gồm `/organizer/studio`, `/organizer/twin`), `staff` (`/staff`), `finance` (`/finance`), `ops` (`/ops`, gồm `/ops/analytics`, `/ops/simulation`, `/ops/lab`, `/ops/incidents`, `/ops/optimization`), `admin` (`/admin`) |
| `seat-map/` | Renderer Canvas 2D không phụ thuộc portal; nhận dữ liệu ghế qua props/store |
| `shared/api/` | Client REST + hook TanStack Query; một file mỗi context (`booking.api.ts`) |
| `shared/ui/` | Component dùng chung theo [design-system](../12-ui-ux/design-system.md) |

## 4. Đặt tên

| Đối tượng | Quy ước | Ví dụ |
|---|---|---|
| File | `kebab-case.<loại>.ts` | `seat-hold.service.ts`, `hold-seats.use-case.ts`, `create-hold.dto.ts`, `seat-hold.spec.ts` |
| Class, type, interface | `PascalCase`, không tiền tố `I` | `SeatHold`, `PaymentGateway` |
| Hàm, biến | `camelCase`, động từ cho hàm | `releaseExpiredHolds()`, `heldSeatIds` |
| Hằng số | `UPPER_SNAKE_CASE`, có đơn vị trong tên | `HOLD_TTL_SECONDS`, `MAX_TICKETS_PER_ORDER` |
| Boolean | `is/has/can` | `isSoldOut`, `canCheckIn` |
| Bảng / cột DB | `snake_case`, bảng số nhiều; Prisma model `PascalCase` số ít + `@@map` | model `SeatHold` ↔ bảng `seat_holds` |
| JSON API | `camelCase` | `performanceSeatId`, `expiresAt` |
| Domain event | `<context>.<aggregate>.<past_verb>`, chỉ dùng tên trong danh mục chuẩn | `booking.hold.expired` |
| WebSocket event | `<context>.<topic>` | `seat.status_changed` |
| Permission code | `<resource>.<action>[.<scope>]` | `refund.approve` |
| Mã lỗi | `<CODE>_<UPPER_SNAKE>` | `BKG_SEAT_UNAVAILABLE` |
| Thuật ngữ nghiệp vụ | Dùng đúng từ [glossary](../01-overview/glossary.md): `performance` (suất diễn), `hold` (giữ ghế), `seat map version` | Không dùng `show`, `reservation`, `lock` lẫn lộn |

Cấm đặt tên chung chung: `data`, `info`, `manager`, `helper`, `utils.ts` chứa mọi thứ.

## 5. API và DTO

- DTO đặt tại `api/dto/`, tên `<Action><Resource>Dto` (`CreateHoldDto`, `ApproveRefundDto`).
- Không trả entity Prisma trực tiếp ra API; luôn map sang response DTO (tránh lộ cột nội bộ như `version`, `created_by`, PII).
- `Idempotency-Key` bắt buộc với: tạo hold, tạo đơn, thanh toán, hoàn tiền ([api-conventions](../10-api/api-conventions.md)).
- Phân trang cursor `?cursor=&limit=`; `limit` tối đa đề xuất 100.

## 6. Validation tại biên (quyết định mở)

| Phương án | Cách dùng | Ưu | Nhược |
|---|---|---|---|
| class-validator + `ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true })` | Decorator trên DTO class | Tích hợp sẵn NestJS, Swagger | Không chia sẻ được với FE |
| Zod + pipe tùy biến | Schema `z.object(...)` dùng chung FE/BE | Một nguồn schema cho form checkout và API | Cần tự viết pipe, sinh OpenAPI bằng thư viện bổ sung |

Dù chọn phương án nào: validate **định dạng** ở biên (UUID, `quantity` 1..6, `Idempotency-Key` có mặt); validate **nghiệp vụ** (ghế còn `AVAILABLE`, chưa vượt `order.max_tickets`) ở domain — không lặp lại ở DTO. Bảng field chi tiết ở `validations.md` của từng module.

## 7. Lỗi

- Domain ném lớp lỗi có `code` (`SeatUnavailableError` → `BKG_SEAT_UNAVAILABLE`); exception filter toàn cục map sang problem+json. Chi tiết: [error-handling.md](error-handling.md), danh mục mã: [error-codes.md](../10-api/error-codes.md).
- Không `throw new Error('...')` trần trong domain/application.

## 8. Git

| Hạng mục | Quy ước đề xuất | Ví dụ |
|---|---|---|
| Branch mặc định | `main` (repo hiện ở `master`, chưa có commit — đồng bộ khi khởi tạo) | |
| Tên branch | `<type>/<CODE>-<mô-tả-ngắn>` hoặc `<type>/TASK-NNN-<mô-tả>` | `feat/BKG-hold-seats`, `fix/TASK-042-hold-expiry-race`, `docs/GEN-audit-log` |
| `type` | `feat`, `fix`, `docs`, `test`, `refactor`, `perf`, `chore`, `ci` | |
| Commit message | Conventional Commits, scope = mã module viết thường | `feat(bkg): giữ ghế bằng UPDATE có điều kiện`, `test(pay): replay Idempotency-Key cho payment` |
| Body | Lý do + ID liên quan (`Refs: FR-BKG-002, INV-001, ADR-012`) | |
| Merge | PR + review + CI xanh; squash merge | Xem [code-quality §4](code-quality.md) |

## 9. Comment và tài liệu trong code

- Comment giải thích **tại sao**, dẫn ID: `// INV-001: điều kiện status='AVAILABLE' là thứ chống bán trùng, không bỏ`.
- Không comment-out code; không `TODO` vô chủ — `TODO(TASK-NNN)` mới hợp lệ.

## 10. Liên kết

[clean-code](clean-code.md) · [solid-principles](solid-principles.md) · [design-patterns](design-patterns.md) · [error-handling](error-handling.md) · [code-quality](code-quality.md) · [AGENTS.md](../../../AGENTS.md)

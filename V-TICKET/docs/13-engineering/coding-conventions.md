# Coding Conventions — V-TICKET 2.0

> **Đề xuất (Proposed)** — áp dụng khi khởi tạo `V-TICKET/Backend` và `V-TICKET/Frontend`.
> Mục tiêu: một lập trình viên mới hoặc AI Coding Agent viết code đồng nhất với tài liệu (tên bảng, trạng thái, mã lỗi, event).
> Nền tảng lý thuyết: báo cáo [Day 1 — Clean Code, SOLID, Design Patterns](../../../report/Day1_18_12_2026.md).

## 1. TypeScript

| Quy tắc | Giá trị | Lý do |
|---|---|---|
| `strict` | `true` (gồm `strictNullChecks`, `noImplicitAny`) | Trạng thái ghế/hold sai kiểu là lỗi nghiệp vụ nghiêm trọng |
| `noUncheckedIndexedAccess` | `true` — **Current:** `Backend/tsconfig.json` mới có `strict`; bật khi tạo module MOD-04 (sửa lỗi phát sinh ở Identity cùng lúc) | Truy cập `seatsById[id]` phải xử lý `undefined` |
| `exactOptionalPropertyTypes` | `true` (đề xuất, có thể nới nếu kiểu adapter gây khó) | Phân biệt "không gửi" và `undefined` trong PATCH |
| `any` | Cấm; dùng `unknown` + narrowing. Ngoại lệ phải có comment lý do | |
| Enum trạng thái | Union string literal hoặc `as const`, giá trị **đúng y** [domain-model §3](../08-system-design/domain-model.md) (`'AVAILABLE' \| 'HELD' \| 'SOLD' \| 'BLOCKED'`) | Không đặt tên khác giữa code, DB và tài liệu |
| Tiền | Trong domain: `bigint` (chuyển chuỗi BIGINT từ pg sang bigint ở mapper). Tại biên API: số nguyên JSON sau khi kiểm `Number.isSafeInteger` | `JSON.stringify` không serialize `bigint`; số VND thực tế nằm trong vùng an toàn |
| Thời gian | `Date` UTC trong BE; định dạng `Asia/Ho_Chi_Minh` chỉ ở FE | Theo [docs/README §7](../README.md) |
| Floating promise | Cấm (`@typescript-eslint/no-floating-promises`) | Promise bị quên = lỗi bị nuốt ([error-handling](error-handling.md)) |

## 2. Cấu trúc Backend theo bounded context

Mỗi context ở `Backend/src/modules/<context>/` theo [ADR-016](../18-decisions/ADR-016-clean-architecture-per-module.md). Module khác chỉ import qua `index.ts`. Lắp adapter ở `src/main.ts`.

| Tầng | Trách nhiệm | Phụ thuộc |
|---|---|---|
| domain | Entity, policy, lỗi nghiệp vụ | TypeScript thuần |
| application | Use case, port repository theo aggregate, unit of work | domain |
| infrastructure | Repository pg, adapter bảo mật và email | Port và domain |
| presentation/http | Express router, middleware, Zod, view | Use case và hợp đồng HTTP |

Giữ use case CRUD ngắn. Không để Express, pg hay Zod lọt vào hai tầng trong.

### 2.1. Vòng đời một request — **Current** (đọc từ code MOD-01, 21/12/2026)

| Bước | Nơi thực hiện (Identity) | Ghi chú / khoảng trống |
|---|---|---|
| 1. Parse body | `express.json({ limit: '100kb' })` trong `src/app.ts` | JSON hỏng → `GEN_VALIDATION_FAILED` 400. Chưa giữ `rawBody` (callback HMAC của PAY cần — [PAY technical-design §9.1](../06-modules/08-wallet-payment/technical-design.md#91-hmac-và-raw-body-current-chưa-có)) |
| 2. Authentication | Middleware `requireUser` gắn **theo route** (`identity/presentation/http/middleware.ts`): Bearer → `authenticate()` kiểm JWT + phiên + `ver` trong DB → `res.locals.auth` | Opt-in, **chưa** deny-by-default ([authorization §2](../10-api/authorization.md#2-chuỗi-kiểm-tra-cho-mỗi-request)) |
| 3. Authorization | Chưa có. Identity chỉ có tài nguyên `/me` (scope Own ngầm theo `auth.user.id`) | `requirePermission(code, scopeResolver)` là việc bắt buộc trước module đầu tiên có role khác CUSTOMER — Proposed |
| 4. Validation định dạng | Zod strict trong handler: `schemas.x.parse(req.body)` (`presentation/http/schemas.ts`) | `ZodError` → 400 `errors[]` |
| 5. Use case | Lớp `*UseCases` trong `application/use-cases/` nhận `IdentityDeps` qua constructor | Không import Express/pg/Zod (đã grep: 0 vi phạm) |
| 6. Domain | Hàm/hằng thuần trong `domain/` (`identity-policy.ts`, `password-policy.ts`, `user.ts`) | Lỗi là `DomainError(code, status, detail)` — có rò HTTP status vào domain, chấp nhận có chủ đích (một lớp lỗi, map trực tiếp) |
| 7. Transaction | Use case gọi `uow.transaction(repos => …)`; `PgIdentityUnitOfWork` dùng `withTransaction` (BEGIN/COMMIT/ROLLBACK, READ COMMITTED mặc định) và dựng lại repository trên cùng client | Đọc ngoài TX qua `uow.repos`. Chưa retry `40001/40P01`, chưa `lock_timeout`/`statement_timeout` |
| 8. Response | `views.ts` map entity → JSON; lỗi đi qua `problemHandler` duy nhất (Express 5 tự chuyển promise reject tới error middleware) | Có `traceId` = `X-Request-Id`, log JSON che PII (TASK-089b) |

**Quy tắc cho module mới (theo ADR-016, Accepted 21/12/2026; đề xuất nới quy tắc port còn chờ duyệt):**

| Chủ đề | Quy tắc | Lý do |
|---|---|---|
| Ranh giới transaction | Một use case = tối đa một TX ghi cho mỗi bước nhất quán; TX mở ở **application** qua Unit of Work của module, không ở router hay repository | Giữ được thứ tự khóa (BKG §4) và gói outbox cùng TX |
| Ba tầng validation | Định dạng (Zod, 400) → quy tắc nghiệp vụ/trạng thái (domain, 409/422) → invariant cuối cùng (constraint/partial unique/`UPDATE … WHERE status=` trong DB) | Tầng dưới là lưới an toàn khi tầng trên bị race; không bỏ tầng DB cho INV-001/002/004/005 |
| Repository | Một port mỗi aggregate, phương thức theo ý định (`holdSeats`, `findRefreshForUpdate`) — **không** generic repository `findById/save` | Hot path ghế là một câu `UPDATE` có điều kiện; load-modify-save qua repository chung làm mất tính nguyên tử |
| Gọi chéo module trong TX | Port đồng bộ của module khác chạy TX riêng của module đó (api-conventions §12). Muốn chung TX phải có ADR | Ngoại lệ hiện tại: xem [transaction-strategy §4](../09-database/transaction-strategy.md) |
| Gọi hệ thống ngoài (provider, mail) | Không bao giờ trong TX DB: TX ngắn ghi ý định → gọi ngoài → TX mới ghi kết quả | Không giữ khóa khi chờ mạng ([PAY technical-design §5](../06-modules/08-wallet-payment/technical-design.md)) |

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
| File | `kebab-case[.<loại>].ts` | Current: `pg-user.repository.ts`, `auth.routes.ts`, `use-cases/authentication.ts` (một lớp gom use case cùng nhóm), `test/identity/login.spec.ts` |
| Class, type, interface | `PascalCase`, không tiền tố `I` | `SeatHold`, `PaymentGateway` |
| Hàm, biến | `camelCase`, động từ cho hàm | `releaseExpiredHolds()`, `heldSeatIds` |
| Hằng số | `UPPER_SNAKE_CASE`, có đơn vị trong tên | `HOLD_TTL_SECONDS`, `MAX_TICKETS_PER_ORDER` |
| Boolean | `is/has/can` | `isSoldOut`, `canCheckIn` |
| Bảng / cột DB | `snake_case`, bảng số nhiều; mapper đổi sang camelCase | model `SeatHold` ↔ bảng `seat_holds` |
| JSON API | `camelCase` | `performanceSeatId`, `expiresAt` |
| Domain event | `<context>.<aggregate>.<past_verb>`, chỉ dùng tên trong danh mục chuẩn | `booking.hold.expired` |
| WebSocket event | `<context>.<topic>` | `seat.status_changed` |
| Permission code | `<resource>.<action>[.<scope>]` | `refund.approve` |
| Mã lỗi | `<CODE>_<UPPER_SNAKE>` | `BKG_SEAT_UNAVAILABLE` |
| Thuật ngữ nghiệp vụ | Dùng đúng từ [glossary](../01-overview/glossary.md): `performance` (suất diễn), `hold` (giữ ghế), `seat map version` | Không dùng `show`, `reservation`, `lock` lẫn lộn |

Cấm đặt tên chung chung: `data`, `info`, `manager`, `helper`, `utils.ts` chứa mọi thứ.

## 5. API và DTO

- **Current (Identity):** schema request ở `presentation/http/schemas.ts` (Zod strict), mapper response ở `presentation/http/views.ts`. Module mới theo cùng mẫu; không tạo thư mục `api/dto/` hay lớp DTO riêng khi type suy từ Zod (`z.infer`) đã đủ.
- Không trả dòng SQL trực tiếp ra API; luôn map sang response DTO (tránh lộ cột nội bộ như `version`, `created_by`, PII).
- `Idempotency-Key` bắt buộc với: tạo hold, tạo đơn, thanh toán, hoàn tiền ([api-conventions](../10-api/api-conventions.md)).
- Phân trang cursor `?cursor=&limit=`; `limit` tối đa đề xuất 100.

## 6. Validation tại biên

Dùng Zod strict cho body, query và params, chuẩn hóa trước khi kiểm tra. Kiểm tra quyền và điều kiện nghiệp vụ trong use case và domain. Ví dụ [Identity](../../Backend/src/modules/identity/presentation/http/schemas.ts).

## 7. Lỗi

- Domain ném lớp lỗi có `code` (`SeatUnavailableError` → `BKG_SEAT_UNAVAILABLE`); error middleware `problemHandler` (Express) map sang problem+json. Chi tiết: [error-handling.md](error-handling.md), danh mục mã: [error-codes.md](../10-api/error-codes.md).
- Không `throw new Error('...')` trần trong domain/application.

## 8. Git

| Hạng mục | Quy ước đề xuất | Ví dụ |
|---|---|---|
| Branch mặc định | `main` | Theo CI |
| Tên branch | `<loại>/<NN-module>`, phần sau dấu `/` trùng thư mục module trong [06-modules](../06-modules/README.md) | `feature/01-account-identity`, `fix/01-account-identity`, `feature/04-booking-engine` |
| Loại branch | `feature` (tính năng mới), `fix` (sửa lỗi); thêm `docs`, `test`, `refactor`, `perf`, `chore` khi cần | `docs/02-event-management` |
| Branch ngoài module | Việc không thuộc riêng một module (CI, tài liệu chung, hạ tầng repo): `<loại>/<mô-tả-ngắn>` | `ci/postgres-service`, `docs/audit-log` |
| `type` của commit | `feat`, `fix`, `docs`, `test`, `refactor`, `perf`, `chore`, `ci` | |
| Commit message | Conventional Commits, scope = mã module viết thường | `feat(bkg): giữ ghế bằng UPDATE có điều kiện`, `test(pay): replay Idempotency-Key cho payment` |
| Body | Lý do + ID liên quan (`Refs: FR-BKG-002, INV-001, ADR-012`) | |
| Merge | PR + review + CI xanh; squash merge | Xem [code-quality §4](code-quality.md) |

## 9. Comment và tài liệu trong code

- Comment giải thích **tại sao**, dẫn ID: `// INV-001: điều kiện status='AVAILABLE' là thứ chống bán trùng, không bỏ`.
- Không comment-out code; không `TODO` vô chủ — `TODO(TASK-NNN)` mới hợp lệ.

## 10. Liên kết

[clean-code](clean-code.md) · [solid-principles](solid-principles.md) · [design-patterns](design-patterns.md) · [error-handling](error-handling.md) · [code-quality](code-quality.md) · [AGENTS.md](../../../AGENTS.md)

# ADR-020 — Middleware xuyên suốt cho Express: deny-by-default, quyền theo scope, request id, retry transaction

| Trường | Giá trị |
|---|---|
| Status | Proposed — riêng phần transaction (`withTransaction`) **Accepted** 21/12/2026 |
| Date | 21/12/2026 |
| Deciders | Chủ dự án (intern), Solution Architect. PO duyệt phần transaction 21/12/2026 ([D-VS-01](../_audit/IMPLEMENTATION-PLANNING-REPORT.md#9-quyết-định-cần-po)); phần còn lại chờ duyệt trước Sprint 2 |
| Nguồn | Phase 3 — Technical Design & Architecture Validation ([báo cáo](../_audit/TECHNICAL-READINESS-REPORT.md)) |
| Modules ảnh hưởng | Toàn bộ backend |
| Invariants liên quan | INV liên quan quyền và tách tổ chức (SEC-008) |

## Context và Problem

Code hiện chỉ có `createRequireUser`, gắn tùy từng route ([middleware.ts](../../Backend/src/modules/identity/presentation/http/middleware.ts)). Tài liệu cũ mô tả decorator NestJS (`@Public()`, `@RequirePermission`) không tồn tại trong Express ([ADR-015](ADR-015-backend-express-pg.md)). Hiện chưa có:

- kiểm quyền theo scope tổ chức hoặc sự kiện;
- request id;
- retry khi gặp `40001`/`40P01`;
- `lock_timeout` hoặc `statement_timeout`.

## Constraints

Không đổi framework. Phải có trước khi làm MOD-02/04.

## Options

| Option | Mô tả | Ưu | Nhược |
|---|---|---|---|
| O1 | Mỗi route tự gọi middleware, review thủ công | Đơn giản | Route mới quên kiểm sẽ thành public |
| O2 | Router công khai và router bảo vệ tách riêng; `requirePermission(code, scopeResolver)` trên từng route bảo vệ; test so route với OpenAPI để phát hiện route thiếu kiểm | Deny-by-default kiểm được bằng test | Thêm một test và một quy ước |
| O3 | Thư viện policy (CASL…) | Mạnh | Thêm dependency, quá mức cho nhu cầu hiện tại |

## Decision (proposed)

Chọn **O2**, kèm các phần dùng chung:

- `requestId` (nhận `X-Request-Id` hoặc tự sinh), ghi vào log và `traceId` của problem+json;
- `withTransaction` dùng chung, retry có giới hạn với `40001`/`40P01`, đặt `SET LOCAL lock_timeout/statement_timeout` (**Accepted** 21/12/2026, kèm timeout lấy kết nối từ pool);
- kiểm ownership và scope trong use case, không chỉ ở route.

## Rationale và trade-offs

O2 giữ Express thuần nhưng biến "quên kiểm quyền" thành lỗi test, không phải lỗi bảo mật. Đổi lại phải duy trì OpenAPI đồng bộ.

## Consequences

Cập nhật [authorization.md](../10-api/authorization.md), [error-handling](../13-engineering/error-handling.md) và [security-overview §6](../15-security/security-overview.md). Test TC-GEN-023 được mở rộng.

## Risks

Scope resolver đọc sai tổ chức thì lộ dữ liệu chéo. Có test từ chối chéo tổ chức cho mỗi route.

## Verification Method

- Test route ↔ OpenAPI.
- Test 401/403 cho từng route bảo vệ.
- Test truy cập chéo tổ chức.
  - Kết quả 21/12/2026 (TASK-036a, Jest cục bộ, chưa CI): 401 không token, 403 thiếu quyền trong scope, 404 tổ chức khác, mọi route khai `requirePermission` hoặc `publicRoute` (bỏ nhãn thì test đỏ), 17 route khớp OpenAPI hai chiều ([test](../../Backend/test/shared/authorization.spec.ts)). Biến thể O2: route công khai gắn nhãn `publicRoute` thay vì router tách riêng — test liệt kê route vẫn bắt được route quên khai. Kế thừa scope tổ chức → venue/sự kiện thuộc TASK-036b.
- Test retry khi ép deadlock.
  - Kết quả 21/12/2026 (phần transaction): deadlock thật trên PostgreSQL 16 (Compose) → nạn nhân chạy lại, cả hai commit; `lock_timeout` → 55P03 không retry; `statement_timeout` → 57014; hết số lần retry ném lỗi gốc ([test](../../Backend/test/shared/transaction.spec.ts)). Jest cục bộ, chưa chạy CI.

## Conditions to Revisit

Khi số quy tắc quyền vượt khả năng biểu diễn bằng mã quyền + scope, ví dụ cần điều kiện thuộc tính phức tạp.

## Related Documents

[security-overview](../15-security/security-overview.md), [authorization-security](../15-security/authorization-security.md), [coding-conventions §2.1](../13-engineering/coding-conventions.md).

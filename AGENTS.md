# AGENTS.md — Hướng dẫn cho AI Coding Agent

> Áp dụng cho mọi AI Coding Agent (và lập trình viên mới) tiếp quản dự án **V-TICKET**.
> Đọc file này trước mọi nhiệm vụ.

## 1. Project Context

| Mục | Nội dung |
|---|---|
| Tên dự án | V-TICKET – Hệ thống đặt vé và tối ưu chỗ ngồi (Ticket Booking and Seat Optimization System), phiên bản định hướng 2.0 |
| Bối cảnh | Dự án thực tập (intern) cá nhân, nghiên cứu và benchmark — không phải sản phẩm thương mại; thanh toán là **mô phỏng** |
| Mục tiêu | Đặt vé trực tuyến quy mô lớn, thiết kế sơ đồ ghế, xử lý đặt vé đồng thời, tối ưu phân bổ ghế, mô phỏng vận hành, tự động phục hồi khi sự cố |
| Ba trụ cột | **Optimization** (phân bổ ghế) · **Simulation** (mô phỏng hành vi/kinh doanh/sự cố) · **Recovery** (phục hồi giao dịch, tái phân bổ ghế) |
| Kiến trúc | Modular Monolith ([ADR-001](V-TICKET/docs/18-decisions/ADR-001-modular-monolith.md)); PostgreSQL là nguồn sự thật của trạng thái ghế ([ADR-002](V-TICKET/docs/18-decisions/ADR-002-postgresql-seat-source-of-truth.md)); event log append-only + Transactional Outbox |
| Tech stack (baseline) | React + TypeScript, Canvas 2D, TanStack Query, Zustand, Zod · Node.js + Express + TypeScript (Clean Architecture theo module), REST + WebSocket ([ADR-015](V-TICKET/docs/18-decisions/ADR-015-backend-express-pg.md), [ADR-016](V-TICKET/docs/18-decisions/ADR-016-clean-architecture-per-module.md)) · PostgreSQL (`pg`), Redis (chờ PoC) · thư viện allocation TypeScript, Python + OR-Tools để đối chiếu · Jest (PostgreSQL service container trong CI, D-VS-12), Playwright, k6 · Docker Compose, GitHub Actions |
| Mục tiêu benchmark | 50.000 ghế/sự kiện, 200.000 truy cập khi mở bán, 50.000 đồng thời, 10.000 người cùng một ghế, giữ ghế 5 phút, tối đa 6 vé/đơn, tái phân bổ 500–5.000 ghế, hoàn tiền hàng loạt 10.000 giao dịch — **là mục tiêu nghiên cứu, chưa đạt được** |

### Cấu trúc thư mục thực tế

```
./                             # repository root
├── README.md                  # mục lục repository
├── AGENTS.md                  # file này
├── PROGRESS.md                # tiến độ hiện tại
├── Worklog.md                 # nhật ký làm việc theo ngày
├── .github/workflows/ci.yml   # CI: backend, frontend, compose-smoke, secrets, publish
├── scripts/docs/              # kiểm tra tài liệu (check.mjs, diagrams.mjs, prototype.mjs)
├── report/                    # báo cáo học tập hằng ngày của intern (không phải tài liệu sản phẩm)
└── V-TICKET/
    ├── README.md              # tổng quan dự án
    ├── Backend/               # Node.js + Express + pg (ADR-015), Clean Architecture trong từng module (ADR-016) — test trong Backend/test
    ├── Frontend/              # khung React + TypeScript (Vite), chưa có portal nghiệp vụ
    ├── mindmap-XMind tool/  # bản sao mindmap gốc
    ├── docker-compose.yml, .env.example
    └── docs/                  # toàn bộ tài liệu sản phẩm (đây là "docs/" logic)
        ├── README.md          # mục lục + quy ước mã định danh (nguồn tham chiếu gốc)
        ├── 01-overview/ … 18-decisions/
        └── mindmap/           # mindmap gốc của người dùng (v-ticket.md, .xmind) + mindmap phân rã
```

## 2. Mandatory Reading

Trước mỗi nhiệm vụ:

1. Đọc `AGENTS.md` (file này) và mọi `AGENTS.md` trong thư mục con liên quan (nếu có).
2. Đọc [V-TICKET/README.md](V-TICKET/README.md).
3. Đọc [PROGRESS.md](PROGRESS.md).
4. Đọc các mục gần nhất trong [Worklog.md](Worklog.md).
5. Đọc [V-TICKET/docs/README.md](V-TICKET/docs/README.md) — quy ước mã, API, dữ liệu.
6. Đọc tài liệu module liên quan trong `V-TICKET/docs/06-modules/<NN-module>/`.
7. Đọc Business Rules liên quan (`business-rules.md` của module, [business-invariants.md](V-TICKET/docs/03-business-analysis/business-invariants.md)).
8. Đọc Roles & Permissions liên quan (`roles-permissions.md` của module, [role-overview.md](V-TICKET/docs/05-roles-permissions/role-overview.md)).
9. Đọc source code liên quan (khi đã có).
10. Kiểm tra `git status` để không ghi đè thay đổi chưa commit của người dùng.

Nguồn tham chiếu gốc khi có mâu thuẫn: [docs/README.md](V-TICKET/docs/README.md) → [domain-model.md](V-TICKET/docs/08-system-design/domain-model.md) → [business-invariants.md](V-TICKET/docs/03-business-analysis/business-invariants.md) → [role-overview.md](V-TICKET/docs/05-roles-permissions/role-overview.md).

## 3. Documentation-driven Development

Trước khi triển khai một chức năng, xác định và ghi trong mô tả task/PR:

| Mục | Lấy từ |
|---|---|
| Module ID (`MOD-NN`) | [docs/README.md §4](V-TICKET/docs/README.md) |
| Feature ID (`FEAT-<CODE>-NNN`) | `features.md` của module |
| Actor / Role | `features.md`, `roles-permissions.md` |
| Permissions (`PERM-…`, permission code) | `roles-permissions.md` |
| Business Rules (`BR-…`, `INV-…`) | `business-rules.md`, business-invariants.md |
| Use Cases (`UC-…`) | `use-cases.md` |
| Acceptance Criteria (`AC-…`) | `acceptance-criteria.md` |
| Test Cases (`TC-…`) | `test-cases.md` |
| Dependencies | `dependencies.md`, [module-dependencies.md](V-TICKET/docs/06-modules/module-dependencies.md) |

- Tài liệu thiếu → bổ sung đặc tả phù hợp **trong phạm vi nhiệm vụ** trước khi code.
- Phát hiện mâu thuẫn → ghi nhận (Worklog + PROGRESS "Pending Decisions"), xử lý dựa trên yêu cầu hiện tại, bằng chứng thực tế và phạm vi được giao; quyết định kiến trúc quan trọng → tạo ADR.

## 4. Repository Rules

- Tuân thủ folder hiện tại (`V-TICKET/Backend`, `V-TICKET/Frontend`, `V-TICKET/docs`). Không tự ý đổi tên, di chuyển hoặc tái cấu trúc toàn bộ dự án.
- Không tạo kiến trúc song song, không tạo file/tài liệu trùng chức năng (ví dụ: dùng `V-TICKET/docs/mindmap/`, không tạo `19-mindmap/`).
- Không thay đổi ngoài phạm vi nhiệm vụ; không xóa thay đổi của người dùng; không sửa `report/` trừ khi được yêu cầu.
- Không tự ý `git commit` hoặc `git push` — chỉ khi người dùng yêu cầu.
- Tạo nhánh theo dạng `<loại>/<NN-module>`, `<NN-module>` trùng thư mục `V-TICKET/docs/06-modules/`: tính năng mới `feature/01-account-identity`, sửa lỗi `fix/01-account-identity`; việc không thuộc module nào dùng `<loại>/<mô-tả>` ([coding-conventions §8](V-TICKET/docs/13-engineering/coding-conventions.md#8-git)).
- Không hardcode secrets; không commit file `.env`.

## 5. Coding Rules (cho các nhiệm vụ phát triển)

- Clean Code, SOLID, KISS, DRY, YAGNI — cân nhắc đồng thời, không tối ưu tuyệt đối một nguyên tắc.
- TypeScript strict, Type Safety, validate dữ liệu tại ranh giới tin cậy (API, message consumer).
- Separation of Concerns: mỗi thư mục `Backend/src/modules/<context>/` ứng với một bounded context (danh sách 12 context và module: [domain-model.md §1](V-TICKET/docs/08-system-design/domain-model.md#1-bounded-context-và-module)); module chỉ ghi bảng mình sở hữu ([domain-model.md §2](V-TICKET/docs/08-system-design/domain-model.md)).
- Clean Architecture trong mỗi module ([ADR-016](V-TICKET/docs/18-decisions/ADR-016-clean-architecture-per-module.md)): `domain/` → `application/` (`ports/` mỗi aggregate một repository, `use-cases/`) → `infrastructure/` (`persistence/` pg, `security/`…) → `presentation/http/` (`*.routes.ts`, `middleware.ts`, `schemas.ts`); cửa vào `index.ts` (module khác chỉ import từ đây); dựng adapter ở `src/main.ts`. `domain/` và `application/` không import `express`, `pg`, `zod` hay thư viện hạ tầng.
- Dependency Injection khi phù hợp; thư viện allocation là hàm thuần, không phụ thuộc framework.
- Không over-engineering; không áp dụng Design Pattern máy móc (xem [design-patterns.md](V-TICKET/docs/13-engineering/design-patterns.md)).
- Không role nào (kể cả Admin/Super Admin) được vượt qua invariant `INV-NNN`.
- Mọi thao tác tạo hold/đơn/thanh toán/hoàn tiền phải idempotent (`Idempotency-Key`).
- Ràng buộc đã chốt:
  - PostgreSQL là nguồn sự thật của trạng thái ghế ([ADR-002](V-TICKET/docs/18-decisions/ADR-002-postgresql-seat-source-of-truth.md)). Cache, WebSocket và UI không bao giờ quyết định quyền giữ ghế.
  - Chỉ trả ghế sau khi đã thu hồi vé và tiền hoàn đã chi thành công (DM-OPEN-02, phương án A).
  - Module chỉ ghi các bảng mình sở hữu ([module-dependencies §6–7](V-TICKET/docs/06-modules/module-dependencies.md)).
- ADR-011, ADR-015, ADR-016, ADR-022 và phần transaction của ADR-020 (`withTransaction`: retry `40001`/`40P01`, `SET LOCAL lock_timeout/statement_timeout`, timeout pool) đã **Accepted** 21/12/2026.
- Thiết kế Phase 3 còn lại là **Proposed**. Đọc trước khi code nhưng không coi là đã chốt:
  - thứ tự khóa và clock DB: [transaction-strategy](V-TICKET/docs/09-database/transaction-strategy.md), [ADR-012](V-TICKET/docs/18-decisions/ADR-012-seat-hold-concurrency-control.md);
  - [ADR-017](V-TICKET/docs/18-decisions/ADR-017-payment-attempt-hold-lifecycle.md) … [ADR-021](V-TICKET/docs/18-decisions/ADR-021-ticket-qr-verification.md), phần còn lại của ADR-020;
  - [báo cáo sẵn sàng kỹ thuật](V-TICKET/docs/_audit/TECHNICAL-READINESS-REPORT.md).
- Trước khi nghiệm thu kiểm thử hoặc chuẩn bị triển khai, đọc [audit Phase 5–7](V-TICKET/docs/_audit/00-PHASE-5-6-7-AUDIT-SUMMARY.md) và [kết luận](V-TICKET/docs/_audit/15-FINAL-READINESS-VERDICT.md) (phát hành **NO GO**); issue VT-P567 còn mở và NEEDS_DECISION theo dõi ở [PROGRESS.md](PROGRESS.md).

## 6. Documentation Synchronization

| Khi thay đổi | Cập nhật |
|---|---|
| Chức năng | `features.md`, `use-cases.md`, `acceptance-criteria.md` của module |
| Quyền | `roles-permissions.md` của module, [permission-matrix.md](V-TICKET/docs/05-roles-permissions/permission-matrix.md), file role liên quan |
| Nghiệp vụ | `business-rules.md`, `workflows.md` |
| Database | `data-model.md`, [ERD.md](V-TICKET/docs/09-database/ERD.md), [data-dictionary.md](V-TICKET/docs/09-database/data-dictionary.md) |
| API | `api-specification.md`, [domain-events.md](V-TICKET/docs/10-api/domain-events.md) / [websocket-events.md](V-TICKET/docs/10-api/websocket-events.md) |
| Giao diện | `ui-ux.md`, [screen-inventory.md](V-TICKET/docs/12-ui-ux/screen-inventory.md) |
| Thuật toán | `algorithms.md`, `complexity-analysis.md`, `benchmark-plan.md` |
| Kiến trúc quan trọng | [architecture-overview.md](V-TICKET/docs/08-system-design/architecture-overview.md) + ADR mới trong `18-decisions/` |
| Sau nhiệm vụ **đáng ghi** (xem bên dưới) | [Worklog.md](Worklog.md) và/hoặc [PROGRESS.md](PROGRESS.md) theo kết quả **thực tế** |

**Khi nào ghi Worklog/PROGRESS.** Hai file này là nhật ký tiến độ, không phải lịch sử mọi lần chỉnh sửa (git đã giữ lịch sử đó).

- **Ghi Worklog** khi: xong hoặc dừng một task backlog/feature; có quyết định của PO, ADR đổi trạng thái; có kết quả kiểm thử, benchmark, CI; xong một đợt rà soát/audit; đổi phạm vi hoặc kế hoạch. Mỗi việc **một dòng, 1–3 câu**: đã làm gì, kết quả, còn tồn gì. Không liệt kê từng file đã sửa.
- **Cập nhật PROGRESS** chỉ khi trạng thái thay đổi: task/feature/phase, việc bị chặn, quyết định mở hoặc đã chốt, nợ kỹ thuật. Không thêm dòng PROGRESS chỉ để ghi lại một việc đã làm.
- **Không ghi** việc nhỏ: sửa chữ, link, định dạng, đổi tên file, xuất lại ảnh/sơ đồ, công cụ phụ trợ cho tài liệu, việc người dùng nhờ làm nhanh. Nhiều sửa nhỏ trong cùng ngày gộp thành tối đa một dòng nếu thật sự cần.

Chỉ cập nhật tài liệu bị ảnh hưởng; tránh thay đổi không cần thiết trên toàn bộ docs. Khi đổi trạng thái API/feature từ `Planned` sang `Implemented`, ghi kèm bằng chứng (test, commit).

## 7. Definition of Done

Một nhiệm vụ chỉ hoàn thành khi:

- Đúng yêu cầu và đúng phạm vi.
- Đúng role, permission và scope.
- Đúng business rules và không vi phạm invariant.
- Đáp ứng acceptance criteria liên quan.
- Đã chạy kiểm tra phù hợp (lint, typecheck, test liên quan) và có bằng chứng.
- Tài liệu bị ảnh hưởng đã được đồng bộ.
- Worklog/PROGRESS ghi đúng thực tế — không ghi nhận sai tiến độ, không bịa kết quả kiểm thử hay số liệu benchmark; việc nhỏ không cần ghi (§6).
- Không còn lỗi đã biết làm mất tính đúng đắn của chức năng vừa thực hiện.

Chi tiết: [definition-of-done.md](V-TICKET/docs/17-planning/definition-of-done.md).

## 8. Ghi chú về phạm vi

Nhiệm vụ khởi tạo ngày 20/12/2026 chỉ xây dựng tài liệu (chưa code, chưa framework, chưa database). Giới hạn đó **chỉ áp dụng cho nhiệm vụ khởi tạo**; các nhiệm vụ tương lai được phép phát triển source code theo roadmap và các quy tắc trên.

### Kiểm tra khi tài liệu thay đổi

Chạy `node scripts/docs/check.mjs` từ gốc với dependencies của scripts/docs đã cài, kiểm tra link và neo, render lại Mermaid bị tác động, đối chiếu hợp đồng và ca lỗi. Khi thống kê phạm vi sản phẩm, tách docs/_audit (ảnh chụp đánh giá theo ngày) khỏi tài liệu nguồn. Giữ báo cáo lịch sử, cập nhật tiến độ ở PROGRESS và nối thêm Worklog. Không xem việc kiểm tra tài liệu đạt là bằng chứng test sản phẩm.

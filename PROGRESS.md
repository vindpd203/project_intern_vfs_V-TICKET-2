# PROGRESS — V-TICKET 2.0

> Nguồn tổng hợp tiến độ hiện tại. Chỉ ghi nhận theo bằng chứng thực tế.
> **Hoàn thành tài liệu ≠ hoàn thành chức năng.** Code mới có backend Node.js + Express theo Clean Architecture và phần xác thực của MOD-01.

| Mục | Giá trị |
|---|---|
| Project Status | 🔄 Documentation phase — bộ tài liệu đầu tiên đã tạo, chờ review |
| Current Phase | Phase 00–03 (Discovery, Product & Market Research, Business Analysis, Requirements Engineering) |
| Current Focus | Review bộ tài liệu với mentor; chốt các quyết định mở chặn PoC |
| Last Updated | 20/12/2026 |
| Current Milestone | Discovery gate (trước M1 — Kiểm chứng) — [milestones.md](V-TICKET/docs/17-planning/milestones.md) |

## Trạng thái

⬜ Not Started · 🔄 In Progress · 🔍 In Review · ✅ Completed · 🚧 Blocked · ⏸️ On Hold

## 1. Completed Tasks

| Task | Bằng chứng |
|---|---|
| ✅ Repository audit (20/12/2026) | 4 file root rỗng; `V-TICKET/Backend`, `V-TICKET/Frontend` rỗng; chưa có commit; tài liệu có sẵn duy nhất: `V-TICKET/docs/mindmap/v-ticket.md` (+ `.xmind`) |
| ✅ Khung dự án theo repo mẫu (20/12/2026) | `V-TICKET/Backend` (Express 5, `pg`, Zod), `docker-compose.yml`, `.github/workflows/ci.yml`; build thành công, 20 test Jest đạt trên máy. Chưa chạy Docker, chưa chạy CI. Lệch đề xuất NestJS/Prisma → [ADR-015](V-TICKET/docs/18-decisions/ADR-015-backend-express-pg.md) Proposed |
| ✅ Docker + CI cho db, be, fe (20/12/2026) | `Frontend/Dockerfile` + `nginx.conf`, `Backend/Dockerfile` có healthcheck, `docker-compose.yml` 3 service, `ci.yml` (backend, frontend, compose-smoke, publish GHCR), `dependabot.yml`. Đã chạy `docker compose up --build --wait` trên máy: 3 service healthy, smoke register/login/`/me` qua nginx → PostgreSQL thật đạt. CI chưa chạy trên GitHub (chưa push) |
| ✅ Backend chuyển sang Clean Architecture (20/12/2026) | `Backend/src/modules/<context>/{domain,application,infrastructure,presentation}` + `shared/` cùng 4 lớp, 12 thư mục bounded context (11 module chỉ có README). Sau đó tách tiếp: repository theo aggregate (user, verification-token, session) + unit of work, router thành `auth.routes`/`me.routes`/`middleware`/`schemas`, `requireUser` export qua `index.ts`, test thành 7 file; xóa 3 thư mục rỗng `controllers/`, `routes/`, `services/`. Grep import: 0 vi phạm quy tắc phụ thuộc; 32/32 test đạt. [ADR-016](V-TICKET/docs/18-decisions/ADR-016-clean-architecture-per-module.md) Proposed |
| 🔄 MOD-01 xác thực (20/12/2026) | 15 API (API-ACC-001..004, 006..012, 016..018, 049): xác minh email, khóa tạm, refresh xoay vòng + phát hiện dùng lại, 10 phiên, quên/đặt lại/đổi mật khẩu, `If-Match`, JWT ES256 (`sub`, `sid`, `ver`). `tsc` sạch, build OK, 32/32 Jest đạt 2 lần trên PostgreSQL 18.4. Chưa commit, chưa chạy lại Docker/CI. Thiếu MFA, rate limit, outbox — [V-TICKET/README.md](V-TICKET/README.md) mục 8 |
| ✅ Khởi tạo hệ thống tài liệu (bản nháp 1) | 543 file Markdown mới trong `V-TICKET/docs/`, 4 file root được cập nhật; kiểm tra script: 0 mã trùng, 0 tham chiếu chưa định nghĩa, 0 link nội bộ hỏng, 0 file rỗng |

## 2. In Progress Tasks

| Task | Trạng thái | Ghi chú |
|---|---|---|
| Review tài liệu Phase 00–03 | 🔍 In Review | Chưa có review của mentor. Tài liệu là **đề xuất**, chưa được phê duyệt |

## 3. Pending Tasks (ưu tiên)

| Task | Trạng thái | Liên kết |
|---|---|---|
| Chốt quyết định mở chặn PoC (mục 9) | ⬜ | [17-planning/dependencies.md](V-TICKET/docs/17-planning/dependencies.md) |
| PoC-01 concurrency giữ ghế, PoC-02 idempotency | ⬜ | TASK-010, TASK-011 trong [product-backlog.md](V-TICKET/docs/17-planning/product-backlog.md) |
| PoC-03 render 50k ghế (Canvas 2D) | ⬜ | TASK-012 |
| PoC-04/05 allocation, PoC-07 simulator tất định | ⬜ | TASK-013, 014, 016 |
| Render thử toàn bộ Mermaid, import thử mindmap vào XMind | ⬜ | Chưa thực hiện |

## 4. Blocked Tasks

| Task | Bị chặn bởi |
|---|---|
| Phase 09 Project Initialization | ADR-009 (vị trí thư viện allocation), ADR-008 (Redis) — cần PoC-01 |
| Chốt ADR-012 (cơ chế giữ ghế) | PoC-01 |

## 5. Next Actions

1. Review bộ tài liệu với mentor, bắt đầu từ [docs/README.md](V-TICKET/docs/README.md), [domain-model.md](V-TICKET/docs/08-system-design/domain-model.md), [mvp-scope.md](V-TICKET/docs/17-planning/mvp-scope.md).
2. Quyết định phạm vi MVP vì RISK-001: ước lượng MVP ≈ 321 SP ≈ 54 tuần cho 1 intern ([risk-management.md](V-TICKET/docs/17-planning/risk-management.md)).
3. Chốt DM-OPEN-03 (đưa role STAFF/ACCOUNTANT vào MVP).
4. Bắt đầu Phase 04 với PoC-01 và PoC-02.

## 6. Theo dõi tiến độ tài liệu

"Completed" = số file đã viết có nội dung; **chưa có file nào được review/phê duyệt**, nên không nhóm nào ở trạng thái ✅.

| Document Group | Status | Completed | Remaining | Notes |
|---|---|---|---|---|
| Root (README.MD, AGENTS.md, PROGRESS.md, Worklog.md) | 🔍 In Review | 4/4 | 0 | Giữ tên `README.MD` hiện có |
| docs/README.md | 🔍 In Review | 1/1 | 0 | Mục lục + quy ước mã định danh |
| 01-overview | 🔍 In Review | 6/6 | 0 | Glossary 97 thuật ngữ |
| 02-product-research | 🔍 In Review | 6/6 | 0 | Nguồn thực tế, truy cập 20/12/2026; một số trang chặn truy cập tự động — đã ghi chú |
| 03-business-analysis | 🔍 In Review | 7/7 | 0 | BRQ-001..032, BR-GEN-001..017, INV-001..015 |
| 04-requirements | 🔍 In Review | 9/9 | 0 | 275 FR, 44 NFR, RTM 275 dòng |
| 05-roles-permissions | 🔍 In Review | 16/16 | 0 | 330 PERM; mâu thuẫn MT-01..11 đã xử lý |
| 06-modules | 🔍 In Review | 377/377 | 0 | 4 file tổng + 20 module (11 module × 20 file, 9 module × 17 file) |
| 07-workflows | 🔍 In Review | 15/15 | 0 | 46 workflow WF-GEN |
| 08-system-design | 🔍 In Review | 12/12 | 0 | Domain model có §7 bổ sung + DM-OPEN-01..04 |
| 09-database | 🔍 In Review | 10/10 | 0 | 115 bảng, 14 ERD |
| 10-api | 🔍 In Review | 8/8 | 0 | 557 mã lỗi, 48 WebSocket event, 172 domain event |
| 11-algorithms | 🔍 In Review | 12/12 | 0 | Không có kết quả đo ("Chưa đo") |
| 12-ui-ux | 🔍 In Review | 11/11 | 0 | 197 màn hình; còn soft route collision ghi là UI-OD |
| 13-engineering | 🔍 In Review | 7/7 | 0 | |
| 14-testing | 🔍 In Review | 8/8 | 0 | |
| 15-security | 🔍 In Review | 6/6 | 0 | SEC-001..035; pháp lý cần chuyên gia xác nhận |
| 16-devops | 🔍 In Review | 7/7 | 0 | |
| 17-planning | 🔍 In Review | 8/8 | 0 | 24 phase, TASK-001..086, RISK-001..022 |
| 18-decisions | 🔍 In Review | 12/12 | 0 | ADR-001, 002, 006 Accepted (từ mindmap); 007–013 Proposed; 003–005 để trống có chủ đích |
| 19-mindmap (`mindmap/`) | 🔍 In Review | 5/5 mới + 1 gốc | 0 | Chưa thử import vào XMind |

## 7. Theo dõi tiến độ module

Docs = bộ tài liệu module đã viết (chờ review). Analysis/UI-UX/Database/API ở đây là **mức đặc tả**, không phải thiết kế chi tiết đã chốt. Development/Testing: chưa bắt đầu.

| Module | Analysis | Docs | UI/UX | Database | API | Development | Testing |
|---|---|---|---|---|---|---|---|
| MOD-01 ACC | 🔍 | 🔍 17 file | 🔍 17 SCR | 🔍 | 🔍 43 API | ⬜ | ⬜ (63 TC dự kiến) |
| MOD-02 EVT | 🔍 | 🔍 17 file | 🔍 15 SCR | 🔍 | 🔍 41 API | ⬜ | ⬜ (70 TC) |
| MOD-03 MAP | 🔍 | 🔍 20 file | 🔍 11 SCR | 🔍 | 🔍 20 API | ⬜ | ⬜ (62 TC) |
| MOD-04 BKG | 🔍 | 🔍 17 file | 🔍 8 SCR | 🔍 | 🔍 22 API | ⬜ | ⬜ (61 TC) |
| MOD-05 WRM | 🔍 | 🔍 20 file | 🔍 6 SCR | 🔍 | 🔍 15 API | ⬜ | ⬜ (49 TC) |
| MOD-06 SSA | 🔍 | 🔍 20 file | 🔍 7 SCR | 🔍 | 🔍 11 API | ⬜ | ⬜ (65 TC) |
| MOD-15 GSO | 🔍 | 🔍 20 file | 🔍 8 SCR | 🔍 | 🔍 20 API | ⬜ | ⬜ (61 TC) |
| MOD-16 FAE | 🔍 | 🔍 20 file | 🔍 9 SCR | 🔍 | 🔍 23 API | ⬜ | ⬜ (49 TC) |
| MOD-07 PRC | 🔍 | 🔍 20 file | 🔍 11 SCR | 🔍 | 🔍 25 API | ⬜ | ⬜ (53 TC) |
| MOD-08 PAY | 🔍 | 🔍 17 file | 🔍 15 SCR | 🔍 | 🔍 35 API | ⬜ | ⬜ (62 TC) |
| MOD-09 TKT | 🔍 | 🔍 17 file | 🔍 12 SCR | 🔍 | 🔍 24 API | ⬜ | ⬜ (59 TC) |
| MOD-10 RSL | 🔍 | 🔍 17 file | 🔍 12 SCR | 🔍 | 🔍 25 API | ⬜ | ⬜ (55 TC) |
| MOD-11 AIM | 🔍 | 🔍 20 file | 🔍 12 SCR | 🔍 | 🔍 24 API | ⬜ | ⬜ (56 TC) |
| MOD-17 FRG | 🔍 | 🔍 20 file | 🔍 7 SCR | 🔍 | 🔍 14 API | ⬜ | ⬜ (49 TC) |
| MOD-18 REC | 🔍 | 🔍 20 file | 🔍 7 SCR | 🔍 | 🔍 18 API | ⬜ | ⬜ (52 TC) |
| MOD-19 TWN | 🔍 | 🔍 20 file | 🔍 8 SCR | 🔍 | 🔍 22 API | ⬜ | ⬜ (60 TC) |
| MOD-12 RCV | 🔍 | 🔍 20 file | 🔍 10 SCR | 🔍 | 🔍 25 API | ⬜ | ⬜ (60 TC) |
| MOD-20 TTM | 🔍 | 🔍 17 file | 🔍 9 SCR | 🔍 | 🔍 23 API | ⬜ | ⬜ (53 TC) |
| MOD-13 LAB | 🔍 | 🔍 17 file | 🔍 10 SCR | 🔍 | 🔍 21 API | ⬜ | ⬜ (49 TC) |
| MOD-14 OPS | 🔍 | 🔍 17 file | 🔍 3 SCR | 🔍 | 🔍 8 API | ⬜ | ⬜ (37 TC) |

## 8. Theo dõi tiến độ role

| Role | Defined | Permissions | Use Cases | Screens | Reviewed |
|---|---|---|---|---|---|
| ROLE-01 Guest | ✅ file role | 19 không-Deny | 16 UC | 19 SCR | ⬜ |
| ROLE-02 Customer | ✅ | 75 | 58 | 46 | ⬜ |
| ROLE-03 Organizer | ✅ | 154 | 89 | 84 | ⬜ |
| ROLE-04 Venue Manager | ✅ | 62 | 25 | 41 | ⬜ |
| ROLE-05 Staff | ✅ | 33 | 9 | 15 | ⬜ |
| ROLE-06 Accountant | ✅ | 85 | 32 | 48 | ⬜ |
| ROLE-07 Operator | ✅ | 165 | 88 | 87 | ⬜ |
| ROLE-08 Analyst | ✅ | 95 | 43 | 59 | ⬜ |
| ROLE-09 Admin | ✅ | 108 | 32 | 64 | ⬜ |
| ROLE-10 Super Admin | ✅ | 146 | 31 | 66 | ⬜ |

"Defined ✅" = đã có file đặc tả 16 mục; "Reviewed ⬜" = chưa ai review.

## 9. Development Roadmap

| Phase | Tên | Trạng thái |
|---|---|---|
| 00 | Project Discovery | 🔄 (tài liệu xong, chờ review) |
| 01 | Product & Market Research | 🔄 |
| 02 | Business Analysis | 🔄 |
| 03 | Requirements Engineering | 🔄 |
| 04 | Algorithm Research & Proof of Concept | ⬜ |
| 05 | System Design | ⬜ (đã có đặc tả sơ bộ trong 08-system-design) |
| 06 | Database Design | ⬜ (đã có đặc tả sơ bộ trong 09-database) |
| 07 | API Design | ⬜ (đã có đặc tả sơ bộ trong 10-api) |
| 08 | UI/UX Design | ⬜ (đã có screen inventory; chưa wireframe) |
| 09 | Project Initialization | 🚧 chờ ADR-008/009 |
| 10 | Core Management | ⬜ |
| 11 | Seat Map Engine | ⬜ |
| 12 | Real-time Booking | ⬜ |
| 13 | Waiting Room | ⬜ |
| 14 | Smart Seat Allocation | ⬜ |
| 15 | Global Seat Optimization | ⬜ |
| 16 | Payment & Ticket | ⬜ |
| 17 | Adaptive Recovery | ⬜ |
| 18 | Event Simulation | ⬜ |
| 19 | Advanced Features | ⬜ |
| 20 | Testing & Performance | ⬜ |
| 21 | Security & Reliability | ⬜ |
| 22 | Deployment & Monitoring | ⬜ |
| 23 | Final Evaluation & Documentation | ⬜ |

Chi tiết: [roadmap.md](V-TICKET/docs/17-planning/roadmap.md).

## 10. MVP Scope

MVP theo nhãn của mindmap: MOD-01 (cơ bản), 02, 03 (rút gọn), 04, 05 (nhẹ), 06, 07, 10 (mô phỏng), 11 (cơ bản), 16 (lõi), 17 (1 kịch bản: `SECTION_CLOSURE` — đóng khu vực ghế trước giờ diễn). MOD-13/20 xuyên suốt. P1: MOD-16, 09, 15, 18. P2: MOD-10, 13, 14. Có 171 feature MVP, 64 P1, 40 P2 (theo [functional-requirements.md](V-TICKET/docs/04-requirements/functional-requirements.md)). Đề xuất lát cắt MVP tối thiểu cho PRC (bảng giá tĩnh + khóa giá) và FRG (hàm tính ghế lẻ) — DM-OPEN-04. Chi tiết: [mvp-scope.md](V-TICKET/docs/17-planning/mvp-scope.md).

## 11. Product Backlog, Priority, Dependencies

- Backlog: TASK-001..086 (MoSCoW: 71 Must, 9 Should, 4 Could, 2 Won't; 408 SP **ước lượng**) — [product-backlog.md](V-TICKET/docs/17-planning/product-backlog.md).
- Critical path (kế hoạch): Phase 00–03 → PoC (01, 02, 03, 04, 05, 07) → Phase 05–09 → Phase 10–12 (Core, Seat Map, Booking) → Phase 14–15 → PoC-06 → Phase 17 (Recovery) → Phase 20–23 — [dependencies.md](V-TICKET/docs/17-planning/dependencies.md).

## 12. Risks (cao nhất)

| Risk | Mô tả | Mức |
|---|---|---|
| RISK-001 | Phạm vi quá lớn (MVP ≈ 321 SP ≈ 54 tuần cho 1 intern) | High |
| RISK-002 | Bán trùng ghế khi tranh chấp cao | High |
| RISK-003 | Thanh toán trùng / sát hạn hold | High |
| RISK-005 | Thuật toán tối ưu quá thời gian | High |
| RISK-007 | Benchmark chỉ trên một máy | High |

Đầy đủ: [risk-management.md](V-TICKET/docs/17-planning/risk-management.md).

## 13. Technical Debt

Nợ trong code (MOD-01, 20/12/2026):

- Chưa có rate limit theo IP/phiên (BR-ACC-029), chờ quyết định Redis (PoC-01).
- Email gửi trực tiếp sau commit, chưa qua Transactional Outbox (ADR-007); mailer chỉ in ra console.
- `db/schema.sql` chỉ `CREATE TABLE IF NOT EXISTS`, chưa có công cụ migration; database Docker tạo bằng schema cũ phải `docker compose down -v`.
- Chưa có lint rule tự động chặn import sai lớp (ADR-016).

Nợ tài liệu đã biết:

- Mermaid chưa được render thử; anchor tiếng Việt chỉ kiểm bằng script.
- Một số file module viết trước khi domain model được bổ sung (§7). Domain model ghi rõ phần cần đồng bộ khi triển khai: TWN/LAB `CREATED → CANCELLED`, các chuyển trạng thái Incident của RCV.
- 11 mã lỗi có HTTP status suy luận vì nguồn không ghi ([error-codes.md](V-TICKET/docs/10-api/error-codes.md)).
- Chưa test case nào trích trực tiếp NFR/SEC; RTM ánh xạ thủ công (20/44 NFR và 5/35 SEC có TC liên quan).
- 18 domain event canonical chưa có consumer (dành cho audit/TTM/analytics).
- Mindmap chưa thử import vào XMind.

## 14. Pending Decisions

| ID | Quyết định | Chặn |
|---|---|---|
| ADR-008 | Có dùng Redis không (hold cache, queue, fan-out WebSocket, job queue pg-boss vs BullMQ) | Phase 09, WRM |
| ADR-009 | Vị trí thư viện allocation (`V-TICKET/packages/allocation` theo mindmap vs `Backend/libs/allocation`) | Phase 09 |
| ADR-012 | Cơ chế giữ ghế: conditional UPDATE vs SELECT FOR UPDATE vs Redis lock | PoC-01 |
| DM-OPEN-01 | INV-002: outbox + đối soát hay gọi port BKG trong cùng transaction | Booking/Ticket |
| DM-OPEN-02 | Thứ tự thu hồi vé (refund APPROVED) và trả ghế (refund SUCCEEDED) | Refund |
| DM-OPEN-03 | Đưa STAFF, ACCOUNTANT vào MVP; tạo 2 Super Admin bằng seed (SOD-04) | MVP scope |
| DM-OPEN-04 | Lát cắt MVP của PRC/FRG | MVP scope |
| POL | `payment.grace_seconds` = 120?; `refund_returns_inventory` mặc định; ngưỡng duyệt hoàn tiền; thời hạn phản hồi recovery offer | Booking, Payment, Recovery |
| NOTIF | Chưa có module sở hữu Notification (đề xuất: capability của MOD-14) | Recovery, ACC |
| AUTHZ-02 | Gộp các mã `*_FORBIDDEN` của module thành `GEN_FORBIDDEN`? | API |
| ROLE-OPEN-01..06 | Các điểm phân quyền còn mở (đọc audit theo tổ chức, …) | [permission-matrix.md](V-TICKET/docs/05-roles-permissions/permission-matrix.md) |
| UI-OD | Slug vs UUID trên route, org trong URL, Staff PWA riêng, thư viện UI | [screen-inventory.md](V-TICKET/docs/12-ui-ux/screen-inventory.md) |
| LEGAL | Luật Bảo vệ dữ liệu cá nhân 2025 và Nghị định 13/2023 — cần chuyên gia xác nhận | Security |
| D-003..005 | Nội dung các quyết định D-003..D-005 trong mindmap (ADR-003..005 để trống) | — |

Mỗi module còn danh sách quyết định mở riêng trong README của module (OD-…).

## 15. Definition of Done

Theo [AGENTS.md §7](AGENTS.md) và [definition-of-done.md](V-TICKET/docs/17-planning/definition-of-done.md). Tài liệu chỉ chuyển ✅ khi đã được review; chức năng chỉ chuyển ✅ khi có code, test chạy đạt và bằng chứng.

# PROGRESS — V-TICKET 2.0

> Trạng thái **hiện tại**, chỉ ghi theo bằng chứng (code, test, CI, commit). Lịch sử ở [Worklog.md](Worklog.md).
> Agent cập nhật: sửa đúng ô đổi trạng thái, ghi ngày; không thêm đoạn văn; việc xong thì bỏ khỏi §2 và ghi một dòng Worklog ([AGENTS.md §6](AGENTS.md#6-documentation-synchronization)).

## Tóm tắt (cập nhật 22/12/2026)

| Mục | Trạng thái |
|---|---|
| Phase | Phase 5 quy trình — triển khai [lát cắt dọc](V-TICKET/docs/17-planning/sprint-planning.md#3-sprint-theo-lát-cắt-dọc), **Sprint 1–3** (VS-0). Khác "Phase 5 nghiên cứu" của [roadmap](V-TICKET/docs/17-planning/roadmap.md) |
| Lát cắt dọc | ACC → EVT → MAP tối thiểu → BKG → PAY mô phỏng → TKT + lõi SSA; 70 task, 258 SP, 21 sprint ([backlog §6](V-TICKET/docs/17-planning/product-backlog.md#6-lát-cắt-dọc-phase-1)) |
| Git | GitHub `main` = `0f494e7`, `docs` = `97bbb94`. Code Sprint 1–3 trên `feature/01-account-identity` tại `e10ad6c` |
| Code | MOD-01 (75 route, mọi route khai `requirePermission`/`publicRoute`) + kernel Sprint 1–3. Kiểm 22/12/2026 sau review và sửa lỗi: Jest **196/196** (33 suite), ESLint, `tsc`, `npm run build` sạch, PostgreSQL 16 cục bộ; `check.mjs` 0 lỗi; DB dev `vticket` đã migrate tới 0020 |
| CI | [CI 50959158290](https://github.com/vindpd203/project_intern_vfs_V-TICKET-2/actions/runs/50959158290) trên `e10ad6c` (22/12, chạy thủ công) ❌. Backend (193/193, PostgreSQL 16, migration hai lần), frontend và compose-smoke đạt. Gitleaks báo 16 cảnh báo, publish bỏ qua. [Run main 50763170857](https://github.com/vindpd203/project_intern_vfs_V-TICKET-2/actions/runs/50763170857) đã publish thành công bản `0f494e7`. |
| Tài liệu | `check.mjs`: 618 Markdown, 0 lỗi; 610 sơ đồ render 0 lỗi. Chờ mentor review |
| Sẵn sàng | Rà soát 21/12/2026: **CONDITIONAL GO** cho Sprint 2 (≈ 80/100); phát hành **NO GO** ([kết luận audit](V-TICKET/docs/_audit/15-FINAL-READINESS-VERDICT.md)) |
| Blocker chính | Đã đóng 10/14 task theo phạm vi Sprint 1–3. Còn 031a, 032a, 035a và 110a (§2). Bản sửa MOD-01 và Gitleaks chờ CI trên GitHub. |

## 1. Module

| Module | Trạng thái | Bằng chứng / còn thiếu |
|---|---|---|
| MOD-01 ACC | 🔍 | 28/29 feature có code (MFA hoãn theo PO); chi tiết: bảng dưới. 75 route ([openapi](V-TICKET/docs/10-api/openapi.json)); `requirePermission`, event + audit + mail qua outbox, rate limit in-memory. BR-ACC-024/025 đã sửa cục bộ. |
| MOD-14 OPS | 🔄 | Sprint 1: migration runner, config Zod, `/health/live|ready`, request id + log JSON, `withTransaction` retry. Sprint 2: event log + outbox + audit append-only, `AuditService` có `correlation_id`, `JobRunner` (advisory lock, `SKIP LOCKED`, lease + reaper). Sprint 3: outbox relay + `processed_events` + consumer registry, chạy trong `main.ts`. `JobRunner` chạy trong `main.ts` với queue `mail.send`/`sms.send` (`FileMailSink`). Chưa có consumer nghiệp vụ |
| 18 module còn lại | ⬜ | Chỉ có đặc tả trong [06-modules](V-TICKET/docs/06-modules/README.md) |

⬜ Chưa làm · 🔄 Đang làm · 🔍 Chờ review · ✅ Xong (có bằng chứng) · 🚧 Bị chặn

### MOD-01 ACC — đã làm / chưa làm (đối chiếu code 22/12/2026)

Đã kiểm tra `e10ad6c` trên [backend CI](https://github.com/vindpd203/project_intern_vfs_V-TICKET-2/actions/runs/50959158290/job/157317106321). 72/81 API của [api-specification](V-TICKET/docs/06-modules/01-account-identity/api-specification.md) (còn lại: MFA 005/013/014/015 hoãn theo PO, avatar 050/051 chờ MOD-14, 025/034/035 Deprecated); TC-ACC-049 còn thiếu cặp khóa và thu hồi đồng thời. Rate limit in-memory sau port `RateLimiter` (người dùng chọn, chưa Redis); mail/SMS mô phỏng qua bảng `jobs`. ADR-011 Accepted 21/12/2026.

| Feature | Trạng thái | Chưa làm / shortcut |
|---|---|---|
| 001–007 xác thực, mật khẩu, refresh | 🔍 | Lỗi validation vẫn 400 `GEN_VALIDATION_FAILED`; chưa event `identity.session.revoked` |
| 008 MFA (TOTP) | ⬜ | PO quyết định chưa làm (21/12/2026); API-ACC-039 `mfa` chưa có tác dụng, chuyển quyền tổ chức chưa kiểm 2FA |
| 009 Phiên (giới hạn theo role, DENY_NEW + SESSION_RESCUE), 010 Thiết bị | 🔍 | — |
| 011 Hồ sơ (SĐT, locale, đổi email qua `pending_email`) | 🔍 | Avatar API-ACC-050/051 chờ lưu trữ MOD-14 |
| 012 Tổ chức, 013 Thành viên, 024 Chuyển quyền sở hữu | 🔍 | — |
| 014 Phân quyền (+ break-glass, API-ACC-031) | 🔍 | Kế thừa scope tổ chức → venue/sự kiện (cần bảng EVT/VEN); break-glass chưa gắn cờ vào từng audit |
| 015 Khóa/mở khóa (+ buộc đặt lại mật khẩu, tìm user), 021 Tự khóa/xóa (+ gửi lại link) | 🔍 | Ràng buộc xóa từ MOD-08/09/10 còn stub |
| 016, 022 Lịch sử; 018 OTP; 023 Cảnh báo | 🔍 | Chưa GeoIP |
| 017 Google (+ `returnUrl`) | 🔍 | Chưa thử IdP thật |
| 019 Sở thích, 020 Thông báo | 🔍 | Tỉnh/venue chưa đối chiếu danh mục MOD-02 |
| 025 Role-permission, 026 Lịch sử quyền, 027 Vi phạm | 🔍 | Tín hiệu FAE/AIM gán loại OTHER; WARN mới gửi email |
| 028 Engine phê duyệt (hai cấp, SOD, API-ACC-074 + `ApprovalSubjectPort`, policy 079/080), 029 Hộp phê duyệt (`pendingCount`) | 🔍 | Chưa module thật đăng ký `ApprovalSubjectPort`; chưa mã hóa đủ SOD-01..07; TC-ACC-102/104 (consumer phía module sở hữu) chưa làm |

Job `identity.maintenance` mỗi phút: hết hạn phê duyệt, chuyển quyền sở hữu, kết thúc break-glass.

### Task đã đóng theo phạm vi [backlog §6](V-TICKET/docs/17-planning/product-backlog.md#63-task)

Bằng chứng ngày 22/12/2026 tại `e10ad6c`, [CI 50959158290](https://github.com/vindpd203/project_intern_vfs_V-TICKET-2/actions/runs/50959158290). Trạng thái dưới đây áp dụng cho từng task, các feature liên quan vẫn giữ phạm vi còn thiếu.

| Sprint | Task ✅ | Bằng chứng |
|---|---|---|
| 1 | TASK-030a, 089a, 089b, 089c | Jest `config-and-logger`, `health`, `transaction` (deadlock thật), Compose kiểm tra mất DB và SIGTERM |
| 2 | TASK-033a, 034, 089d, 036a | Jest `event-log`, `audit`, `jobs`, `authorization` kiểm tra append-only, correlation ID, khóa job, dừng êm, quyền và OpenAPI |
| 3 | TASK-033b, 036b | Jest `outbox-relay` T2/T5 mô phỏng gián đoạn và giao trùng, `authorization` T3b chéo tổ chức và TC-ACC-055 |

## 2. In Progress Tasks

| Việc | Trạng thái | Ghi chú |
|---|---|---|
| Sprint 1 · TASK-031a | 🔄 | Migration chạy hai lần trên DB rỗng, lần hai không áp thêm. Compose vẫn dùng chủ DB, chưa tách role migrator riêng. |
| Sprint 1 · TASK-032a | 🔍 | Gitleaks v8.30.1 quét lại bằng Docker cục bộ, 0 cảnh báo sau khi đối chiếu 16 fingerprint cụ thể. Chờ CI GitHub cho bản sửa, kiểm tra migration trên PR và publish trên main. |
| Sprint 3 · TASK-035a | 🔍 | Auth, event và audit đã có test. TC-ACC-011 còn Planned, chờ API giữ ghế BKG để xác nhận 403 khi email chưa xác thực. |
| Sprint 3 · TASK-110a | ⬜ | Kế hoạch có FeeQuote theo BR-PAY-019, chưa tìm thấy triển khai hoặc test. |
| MOD-01 | 🔍 | Đã sửa BR-ACC-024/025 và chạy test hồi quy cục bộ ngày 22/12. MFA hoãn, kế thừa scope, avatar và ràng buộc xóa chờ module liên quan. |
| Phase 3 thiết kế, Phase 4 kế hoạch | 🔍 | [Phase 3](V-TICKET/docs/_audit/TECHNICAL-READINESS-REPORT.md) 59 → 78,5; [Phase 4](V-TICKET/docs/_audit/IMPLEMENTATION-PLANNING-REPORT.md); velocity chưa đo |
| Remediation các audit | 🔍 | Phần tài liệu đã áp dụng ([tracker audit 1](V-TICKET/docs/_audit/REMEDIATION-TRACKER.md)); còn nhóm REVIEW-P1 (§3) |

## 3. Blockers và quyết định chờ (trước đây §14 "Pending Decisions")

| ID | Cần quyết định | Chặn |
|---|---|---|
| PoC-01 | Số đo quyết định ADR-012 (cơ chế giữ ghế), ADR-008 (Redis), ADR-009 (vị trí thư viện allocation); gate B (outbox lag) | Sprint 4–5, BKG |
| REVIEW-P1 | **Trước Sprint 4:** gate B chưa đo được, harness C01, bảng C→TC, điều kiện NFR-003. **Trước Sprint 11:** WF13 vs ADR-017, guard sweeper, mốc BR-PAY-009, QR vs ADR-021, giới hạn vé/đơn và TTL hold lệch BKG/EVT, BKG không nghe `payment.payment.cancelled`, SSA `scoringVersion`, TC-ACC-011 | Sprint 4, 11–16 |
| ADR-013, 017, 018, D-VS-* | HMAC webhook; hold khi thanh toán lỗi; worker; quyết định lát cắt còn lại | [Phase 4 §7](V-TICKET/docs/_audit/IMPLEMENTATION-PLANNING-REPORT.md#7-mâu-thuẫn-phát-hiện) |
| DM-OPEN-01, 03, 04 | Thu hồi/cấp lại vé khi đổi ghế; STAFF/ACCOUNTANT vào MVP; lát cắt PRC/FRG | BKG, MVP |
| POL, OD-REM-01, 03..09 | Grace thanh toán, `refund_returns_inventory`, ngưỡng duyệt hoàn, vé đứng, RTO demo… | [OPEN-DECISIONS](V-TICKET/docs/_audit/OPEN-DECISIONS.md) |
| DR-STORE, CI-DOCS-GATE, PRC-LOCK-ERR | Kho backup ngoài host; job `docs` có chặn `publish`; mã lỗi khóa giá | [backup §8](V-TICKET/docs/16-devops/backup-recovery.md#8-quyết-định-còn-mở), [ci-cd §0](V-TICKET/docs/16-devops/ci-cd.md#0-job-hiện-có-và-tác-động-khi-fail) |
| WS-10/11, QR-OD-1, ROLE-OPEN, UI-OD, AUTHZ-02 | WebSocket, định dạng QR, phân quyền còn mở, route UI, gộp mã `*_FORBIDDEN` | [websocket-events](V-TICKET/docs/10-api/websocket-events.md), [permission-matrix](V-TICKET/docs/05-roles-permissions/permission-matrix.md) |
| LEGAL, D-003..005 | Luật BVDLCN 2025 / NĐ 13/2023 cần chuyên gia; nội dung D-003..005 của mindmap gốc | — |

Quyết định riêng từng module: README module (OD-…).

## 4. Bước tiếp theo

- [x] `APP_DB_PASSWORD` trong `V-TICKET/.env` (21/12/2026); DB dev `vticket` tạo lại và migrate, bản cũ giữ ở `vticket_prototype_20261221`
- [x] Commit Sprint 1–3 tại `e10ad6c` và chạy CI thủ công ngày 22/12/2026.
- [x] Sửa BR-ACC-024/025 và kiểm tra Gitleaks cục bộ.
- [ ] Xác nhận lại trên GitHub Actions và hoàn tất các task còn mở ở §2.
- [x] PO duyệt gate A + DB-OPEN-01 + CORR-ID-01 (21/12/2026) → Sprint 2 code xong cục bộ
- [x] Sprint 3: phần ACC và outbox có code cục bộ (21/12/2026)
- [ ] Sprint 4 theo [sprint-planning](V-TICKET/docs/17-planning/sprint-planning.md); trước Sprint 4 còn REVIEW-P1 (§3)
- [ ] Trong lúc chờ: TASK-012 (PoC-03), 013a, 029, 061a — không phụ thuộc quyết định
- [ ] Mentor review từ [docs/README.md](V-TICKET/docs/README.md), [domain-model](V-TICKET/docs/08-system-design/domain-model.md), [mvp-scope](V-TICKET/docs/17-planning/mvp-scope.md)
- [ ] Đo velocity cuối Sprint 3, lập lại lịch (ước lượng hiện tại ≈ 43 tuần)

## 5. Nợ kỹ thuật đã biết

| Loại | Nợ |
|---|---|
| Bảo mật | `ci.yml` in `docker compose logs` không lọc khi lỗi; `JWT_PRIVATE_KEY` optional ở mọi môi trường; chưa có Trivy, SAST; payload job `mail.send` giữ token tới khi dọn job; Google OIDC chưa thử với IdP thật; `OTP_SECRET` không đặt thì API dùng khóa tạm (OTP mất hiệu lực khi khởi động lại) |
| Code | SOD-01..07 chưa mã hóa đủ (đã có: tự duyệt, trùng người duyệt, SOD-03, two-person SOD-04); API-ACC-074 lặp đồng thời cùng key có thể lỗi thay vì trả lại body; rate limit in-memory (một instance, mất khi khởi động lại; chuyển Redis khi chạy nhiều instance); migration `0001` baseline `IF NOT EXISTS`; chưa tách role migrator; access token phát trước khi thêm `iss`/`aud` bị từ chối (đăng nhập lại) |
| Kiểm chứng | Chưa chạy C01, oracle, drill PITR, k6 — chưa có số liệu benchmark; 46 mã TC MOD-01 có trong tên test Jest |
| Tài liệu | ≈ 118 chỗ còn nhắc Testcontainers (hiện hành: PostgreSQL service container, D-VS-12); 11 mã lỗi có HTTP status suy luận; ngưỡng NFR-003 là đề xuất |

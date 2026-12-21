# 01 PHASE 5 DEVELOPMENT READINESS

21/12/2026 · V-TICKET · [Tổng hợp](00-PHASE-5-6-7-AUDIT-SUMMARY.md) · [Rủi ro](13-TECHNICAL-RISK-REGISTER.md) · Đường dẫn tính từ docs/ trừ khi ghi rõ.

## Từ yêu cầu đến bàn giao

AGENTS §2–7, docs/README §3–7 và 17-planning/definition-of-done §§2–6 xác định đường đọc FR → FEAT → role/scope → BR/INV → UC/AC/TC → backlog → review → bằng chứng. PROGRESS §1–5 xác nhận Phase 5 quy trình, khác Phase 5 nghiên cứu của roadmap. MS-VS đang mở. Dùng §6 của backlog thay các phụ thuộc cũ theo §6.5, tránh kéo toàn bộ 20 module vào MVP.

V-TICKET/README §8 có Compose và DB test tách riêng. Backend native thiếu bước npm ci trước build trong đoạn chạy nhanh, cú pháp gán biến trước npm test là POSIX. Trên PowerShell cần đặt biến môi trường TEST_DATABASE_URL trong phiên cho DB dùng riêng rồi mới npm test. Không dùng DB chứa dữ liệu thật. Kiểm cổng 8000, PostgreSQL host 5433, dừng service tranh cổng theo README. Frontend package có dev/lint/build, chưa có bộ test FE riêng. Typecheck BE theo ci.yml dùng npx tsc --noEmit -p tsconfig.json. Không chạy setup trong audit.

ADR-015/016 chốt Express/pg và ranh giới import. 13-engineering/code-quality §§3–4 hướng dẫn review, ESLint backend có kiểm import nhưng chưa chứng minh mọi quy tắc như no-floating-promises được enforce. Khi review kiểm chủ bảng, deny mặc định, scope, lỗi problem+json, retry, không ghi PII, index và rollback. Tránh tạo repository cho từng bảng và abstract trước khi có nhu cầu. 0001 dùng IF NOT EXISTS, 0002 cấp quyền, runner checksum và transaction từng file. Phải kiểm drift trước baseline, DB rỗng xanh vẫn có thể gặp users prototype gây 500 theo Worklog. Thử cả nâng cấp bản trước, seed, chạy lại, lỗi giữa hai file, rollback app với schema mới.

## Superpowers

Đã kiểm tra 15 SKILL.md cục bộ. Dùng using-superpowers, dispatching-parallel-agents và verification-before-completion. Ba reviewer chỉ đọc chia workflow/lập kế hoạch, QA/thuật toán/tải và vận hành/bảo mật. Agent chính đối chiếu nguồn và tổng hợp. Các skill còn lại là chuẩn tham khảo. Brainstorming phù hợp khi PO chưa chốt ADR, systematic-debugging khi có lỗi lặp được. Không kích hoạt vòng triển khai.

Writing-plans cần đường dẫn sửa/test, từng bước và lệnh có kết quả kỳ vọng. 70 task, 258 SP trong 21 sprint sắp topo được theo mã TASK tường minh. Điểm không phải thời gian. TASK-089c là công việc nền chưa có FEAT riêng, cần cho phép tham chiếu ADR-020/TC thay thế. 033a trước 034, 089d chờ ADR-018, 036a chờ phần quyền ADR-020. Không coi 52/52 local là xong F5 CI hay F10 review. Xem 02 cho TDD.

Đề nghị ghi vào sprint-planning quy trình branch từ base sạch, PR nêu SHA, AC, test, rủi ro migration, review đặc tả trước chất lượng, xác minh phản hồi bằng reproducer rồi sửa và retest. Hotfix thêm regression RED, vẫn qua gate và ghi Worklog. Chưa có quy tắc hợp nhất rõ cho hotfix. using-git-worktrees cần baseline đã lưu và thư mục tách, chưa thích hợp khi tree đang bẩn và cấm tạo folder. subagent-driven-development chỉ cho task độc lập, executing-plans dừng khi gate chưa đóng. finishing-a-development-branch cần CI, duyệt và lựa chọn của chủ repo trước merge. Không tự commit theo mẫu skill.

DoR cần owner, AC, dependency và quyết định đã đóng. DoD tài liệu kiểm link và mã, PoC có fixture và số đo, feature có kiểm thử và review, milestone có hồ sơ tổng hợp và blocker đã xử lý. Dưới đây là các cạnh cần làm rõ trước khi lập sprint.

| Sprint | Task | Cần hoàn thành trước |
|---|---|---|
| 1 | TASK-032a | TASK-031a |
| 1 | TASK-089a | TASK-031a |
| 2 | TASK-034 | TASK-033a |
| 3 | TASK-035a | TASK-033b |
| 4 | TASK-010a | TASK-017a |
| 6 | TASK-091a | TASK-090a |
| 6 | TASK-037a | TASK-091a |
| 7 | TASK-041a | TASK-039a |
| 7 | TASK-042a | TASK-041a |
| 9 | TASK-040a | TASK-039c |
| 9 | TASK-040a | TASK-039d |
| 8 | TASK-039b | TASK-038a |
| 8 | TASK-039b | TASK-041b |
| 9 | TASK-039d | TASK-039c |
| 10 | TASK-045a | TASK-039e |
| 11 | TASK-046b | TASK-046a |
| 11 | TASK-047a | TASK-046b |
| 12 | TASK-107a | TASK-048a |
| 12 | TASK-050a | TASK-048a |
| 15 | TASK-060b | TASK-060a |
| 16 | TASK-063a | TASK-062a |
| 17 | TASK-118a | TASK-043a |
| 19 | TASK-078a | TASK-063b |
| 19 | TASK-078a | TASK-078b |
| 20 | TASK-054a | TASK-053a |
| 20 | TASK-054b | TASK-054a |
| 21 | TASK-055b | TASK-055a |


| Sprint | Task | SP | Tiền nhiệm ghi trong backlog | Gate |
|---|---|---|---|---|
| 1 | TASK-031a | 3 | — | ADR-022 |
| 1 | TASK-030a | 1 | — | — |
| 1 | TASK-032a | 2 | TASK-031a | — |
| 1 | TASK-089a | 2 | TASK-031a | ADR-022 |
| 1 | TASK-089b | 2 | — | — |
| 1 | TASK-089c | 3 | — | ADR-020 |
| 2 | TASK-033a | 3 | TASK-031a | ADR-007 |
| 2 | TASK-034 | 2 | TASK-033a, TASK-089b | — |
| 2 | TASK-089d | 3 | TASK-089a | ADR-018 |
| 3 | TASK-033b | 5 | TASK-033a, TASK-089d | ADR-007, ADR-018 |
| 3 | TASK-035a | 3 | TASK-033b, TASK-034 | ADR-011 |
| 2 | TASK-036a | 5 | TASK-031a | ADR-020 |
| 3 | TASK-036b | 3 | TASK-036a | ADR-020 |
| 4 | TASK-088a | 5 | TASK-031a | — |
| 4 | TASK-017a | 2 | TASK-031a | D-VS-09 |
| 4 | TASK-010a | 5 | TASK-017a, TASK-089c | — |
| 5 | TASK-018a | 2 | TASK-010a | — |
| 5 | TASK-012 | 8 | — | — |
| 5 | TASK-013a | 3 | — | — |
| 3 | TASK-110a | 2 | TASK-031a | — |
| 6 | TASK-090a | 5 | TASK-036b, TASK-033b | D-VS-02 |
| 6 | TASK-091a | 3 | TASK-090a | — |
| 6 | TASK-037a | 5 | TASK-091a | D-VS-06 |
| 7 | TASK-037b | 3 | TASK-037a | D-VS-13 |
| 7 | TASK-039a | 2 | TASK-037a | — |
| 7 | TASK-041a | 5 | TASK-039a, TASK-033b | — |
| 7 | TASK-042a | 2 | TASK-041a | — |
| 8 | TASK-044a | 3 | TASK-042a | — |
| 8 | TASK-041b | 2 | TASK-041a | — |
| 8 | TASK-038a | 5 | TASK-037a | D-VS-05 |
| 9 | TASK-040a | 3 | TASK-038a, TASK-090a, TASK-039c, TASK-039d | D-VS-04 |
| 10 | TASK-039e | 2 | TASK-040a, TASK-089d | — |
| 8 | TASK-039b | 3 | TASK-038a, TASK-041b | — |
| 9 | TASK-041c | 2 | TASK-041b, TASK-039b | WS-10 |
| 9 | TASK-039c | 5 | TASK-039b | — |
| 9 | TASK-039d | 2 | TASK-039c | D-VS-05 |
| 10 | TASK-104a | 3 | TASK-039c | — |
| 10 | TASK-045a | 5 | TASK-039e, TASK-041c | — |
| 11 | TASK-046a | 5 | TASK-045a, TASK-018a | ADR-012 |
| 11 | TASK-046b | 3 | TASK-046a, TASK-088a, TASK-036b, TASK-104a | WS-10, WS-11 |
| 11 | TASK-047a | 5 | TASK-046b, TASK-089d | — |
| 12 | TASK-048a | 5 | TASK-046b, TASK-104a, TASK-110a | — |
| 12 | TASK-107a | 5 | TASK-048a | ADR-017 |
| 13 | TASK-049a | 8 | TASK-046b, TASK-047a, TASK-033b | ADR-019, WS-10, WS-11 |
| 12 | TASK-050a | 3 | TASK-047a, TASK-048a | — |
| 13 | TASK-061a | 3 | TASK-031a | — |
| 14 | TASK-059a | 5 | TASK-088a, TASK-033b | ADR-013 |
| 14 | TASK-060c | 5 | TASK-107a, TASK-047a | ADR-017 |
| 15 | TASK-060a | 5 | TASK-059a, TASK-061a, TASK-060c | ADR-017 |
| 15 | TASK-060b | 5 | TASK-060a | ADR-017 |
| 16 | TASK-060d | 3 | TASK-060c, TASK-060b, TASK-089d | ADR-017 |
| 10 | TASK-113a | 3 | TASK-037b, TASK-039b | — |
| 16 | TASK-062a | 5 | TASK-060c | ADR-021, D-VS-11 |
| 16 | TASK-063a | 5 | TASK-062a, TASK-113a | ADR-021 |
| 15 | TASK-029 | 3 | — | — |
| 17 | TASK-103a | 3 | TASK-029, TASK-036a | D-VS-08 |
| 17 | TASK-043a | 3 | TASK-012, TASK-041c, TASK-029 | — |
| 17 | TASK-118a | 5 | TASK-043a, TASK-049a, TASK-104a | WS-10, WS-11 |
| 18 | TASK-107b | 8 | TASK-107a, TASK-060b, TASK-103a | — |
| 18 | TASK-112a | 3 | TASK-062a, TASK-103a | D-VS-11 |
| 19 | TASK-063b | 3 | TASK-063a, TASK-103a | — |
| 19 | TASK-078b | 3 | TASK-037b, TASK-039e, TASK-113a | — |
| 19 | TASK-078a | 5 | TASK-078b, TASK-118a, TASK-107b, TASK-112a, TASK-063b | — |
| 13 | TASK-021a | 2 | TASK-013a | — |
| 14 | TASK-121a | 3 | TASK-021a | — |
| 20 | TASK-053a | 5 | TASK-121a | ADR-009, OD-REM-09, SC-08b |
| 20 | TASK-054a | 5 | TASK-053a | — |
| 20 | TASK-054b | 3 | TASK-054a | — |
| 21 | TASK-055a | 5 | TASK-054b, TASK-046b | — |
| 21 | TASK-055b | 2 | TASK-055a, TASK-118a | — |

# 09 PHASE 7 CICD REVIEW

21/12/2026 · V-TICKET · [Tổng hợp](00-PHASE-5-6-7-AUDIT-SUMMARY.md) · [Rủi ro](13-TECHNICAL-RISK-REGISTER.md) · Đường dẫn tính từ docs/ trừ khi ghi rõ.

## So sánh 16-devops/ci-cd và .github/workflows/ci.yml

T = pull_request, push main, workflow_dispatch. Concurrency theo ref hủy run cũ. Không thấy lịch nightly hay trigger release tag riêng.

| Pipeline stage | Trigger | Input | Output | Failure behavior | Evidence |
|---|---|---|---|---|---|
| docs | T | scripts/docs lock | check, diagrams, prototype | đỏ riêng, không trực tiếp chặn publish | job docs |
| backend | T | Node, PG service | lint, tsc, build, migrate, Jest | chặn smoke, kiểm file migration cũ riêng PR | job backend |
| frontend | T | npm ci | lint và build | chặn smoke, chưa có test FE | job frontend |
| compose-smoke | T sau BE/FE | Compose build | auth, health, DB down, SIGTERM | logs khi lỗi, cleanup luôn, chặn publish | job compose-smoke |
| secrets | T | git | gitleaks redact | chặn publish | job secrets |
| publish | push main sau smoke và secrets | GHCR | cặp image main và SHA | có thể thành công một phần | job publish |
| CD | kế hoạch | cặp digest đã duyệt | staging rồi demo | dừng hoặc rollback theo §3 | deployment §§2–3 |


Run 50649856347 ở a73d047 đạt backend/frontend/smoke, GHCR frontend denied. Không suy nguyên nhân hoặc dùng run đó xác nhận CI Sprint 1. Kiểm quyền package và liên kết repository, giữ log đã lọc, kiểm đủ hai digest trước promote. Tag main có thể thay đổi. Cần phân biệt build lại khi publish với kiểm đúng artifact triển khai. Xác minh branch protection và phê duyệt môi trường bên ngoài repo NOT VERIFIED.

Vẫn có câu thiếu gitleaks và set -eux ở cuối ci-cd.md dù job đã có và dùng set -eu. Mask biến không lọc nội dung ConsoleMailer khi compose logs. Trước release cần chứng minh xử lý log kể cả lỗi, đặt timeout, phân quyền tối thiểu, scan dependency/image theo kế hoạch, lưu report theo SHA, thử job thất bại và xác nhận gate thực sự chặn. Nightly, Playwright, k6 và CD chưa có bằng chứng workflow thực thi.

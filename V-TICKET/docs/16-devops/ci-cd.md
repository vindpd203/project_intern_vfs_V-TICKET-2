# CI/CD — V-TICKET 2.0

> Pipeline GitHub Actions (FEAT-OPS-003). Phần còn lại của file là **thiết kế đích**.
> **Đã triển khai (20/12/2026)** trong `.github/workflows/ci.yml`: `backend` (typecheck, build, Jest), `frontend` (ESLint, build), `compose-smoke` (dựng `postgres`+`backend`+`frontend` bằng Compose, gọi register/login/`/me` qua nginx), `publish` (chỉ `push` lên `main`: đẩy image `backend`, `frontend` lên GHCR tag git SHA + `main`); `concurrency` hủy run cũ; `.github/dependabot.yml` cho npm, Docker, Actions. **Chưa chạy trên GitHub** (chưa push). Chưa có: integration Testcontainers, migration-check, e2e Playwright, k6, gitleaks/Trivy, CD.
> Mindmap gốc đặt "khởi tạo repo + CI" vào giai đoạn Kiểm chứng (milestone M1 — [milestones](../17-planning/milestones.md)); theo lộ trình 5 phase, CI cơ bản thuộc Phase 1 (MOD-14). Môi trường CI có tên chuẩn `test` ([environments](environments.md)). Deploy: [deployment.md](deployment.md).

## 1. Workflows

| File (dự kiến) | Trigger | Mục đích |
|---|---|---|
| `ci.yml` | `pull_request` → `main`, `push` → `main` | Kiểm chứng mọi thay đổi |
| `cd-staging.yml` | `workflow_run` của `ci.yml` thành công trên `main` | Deploy staging tự động |
| `deploy-demo.yml` | `workflow_dispatch` (input: SHA) | Deploy demo, cần phê duyệt (Environment `demo`) |
| `nightly.yml` | `schedule` hằng đêm | Concurrency suite dài, k6 load profile ở perf-lab, kiểm chứng backup |
| `docs.yml` | Thay đổi `V-TICKET/docs/**`, `*.md` | Kiểm tra link nội bộ, render Mermaid |

## 2. Stage của `ci.yml`

| # | Stage | Công cụ | Nội dung V-TICKET cụ thể | Bắt buộc để merge |
|---|---|---|---|---|
| 1 | lint | ESLint, Prettier | Luật cấm import `@nestjs/*`, `@prisma/*` trong thư viện allocation ([technology-stack §4.1](../13-engineering/technology-stack.md#41-quyết-định-mở-vị-trí-thư-viện-allocation)); hadolint cho Dockerfile | Có |
| 2 | typecheck | `tsc --noEmit` (Backend, Frontend) | TypeScript strict | Có |
| 3 | unit | Jest (FE có thể Vitest) | Allocation (sliding window, greedy), state machine hold/order/refund, tính tiền INV-010 | Có |
| 4 | integration | Jest + Testcontainers PostgreSQL | Giữ ghế đồng thời (N request cùng ghế → đúng 1 thành công, INV-001), payment idempotency (INV-004), partial unique index vé (INV-002), check-in một lần (INV-006), GRANT append-only (INV-013) | Có |
| 5 | migration-check | Prisma | `migrate diff` không drift; checksum migration đã merge; lint thao tác phá hủy cần nhãn `migration:contract`; `migrate deploy` trên DB rỗng thành công | Có |
| 6 | build | Docker Buildx | Build `vticket-backend`, `vticket-frontend` tag SHA; cache layer GitHub Actions; push GHCR chỉ khi `push` lên `main` | Có |
| 7 | e2e | Playwright trên Compose (`api`, `worker`, `web`, `postgres`) | Hành trình: đăng nhập → chọn ghế → giữ ghế → thanh toán mô phỏng → nhận vé; hold hết hạn (TTL rút ngắn qua cấu hình test) | Có |
| 8 | k6-smoke | k6 trên stack e2e | 10 VU, 1 phút: xem sự kiện, tải sơ đồ, giữ/nhả ghế; ngưỡng `http_req_failed < 1%`, p95 giữ ghế < 500 ms (ngưỡng **smoke**, không phải mục tiêu benchmark) | Có |
| 9 | security | gitleaks, `npm audit`/dependency-review, Trivy | Secret, dependency CVE, image CVE CRITICAL | Có (Trivy cảnh báo ở PR, chặn ở `main`) |
| 10 | alert-rules | `promtool check/test rules` | Rule tại [monitoring.md §6](monitoring.md#6-alert-rules) | Có khi thay đổi rule |

```mermaid
flowchart LR
    LT["1 lint"] --> UT["3 unit"]
    TC["2 typecheck"] --> UT
    UT --> IT["4 integration"]
    UT --> MC["5 migration-check"]
    IT --> BD["6 build"]
    MC --> BD
    BD --> E2E["7 e2e"]
    BD --> K6["8 k6-smoke"]
    BD --> SEC["9 security"]
    AR["10 alert-rules"]
```

Stage 1, 2, 10 chạy song song; path filter: chỉ đổi docs → chỉ `docs.yml`.

## 3. Quy tắc pipeline

| Quy tắc | Chi tiết |
|---|---|
| Branch protection `main` | Required checks stage 1–9; ≥ 1 review; cấm force push; squash merge |
| Flaky test | Tối đa 1 lần chạy lại tự động; test fail ngẫu nhiên được gắn nhãn `flaky` và tạo issue — không được skip im lặng |
| Artifact | Coverage, Playwright trace/video khi fail, k6 summary JSON, SBOM của image — giữ 14 ngày |
| Thời gian | Mục tiêu đề xuất PR feedback ≤ 15 phút; đo thực tế khi có pipeline |
| Secrets | Chỉ dùng ở job `push`/`workflow_dispatch`; PR từ fork không có secret |
| Concurrency | `concurrency: group: ${{ github.ref }}`, hủy run cũ của cùng PR |
| Nhánh mặc định | Repo hiện ở nhánh `master` chưa có commit; nhánh chính dự kiến là `main` — đồng bộ khi khởi tạo |

Quy tắc chi tiết dạng bảng kiểm: [MOD-14 validations §3](../06-modules/14-infrastructure-devops/validations.md#3-quy-tắc-pipeline).

## 4. `nightly.yml`

| Job | Nội dung | Môi trường |
|---|---|---|
| concurrency-long | Kịch bản 1.000 request đồng thời giữ cùng một ghế; nhiều ghế liền kề — kiểm chứng INV-001 kéo dài | test (Testcontainers) |
| k6-load | Profile load ngắn (không phải benchmark đầy đủ) để phát hiện suy giảm theo thời gian | perf-lab |
| backup-verify | Restore base backup mới nhất vào container tạm, chạy truy vấn invariant ([backup-recovery.md](backup-recovery.md)) | runner có quyền đọc bucket backup |

Benchmark đầy đủ theo mục tiêu nghiên cứu chạy thủ công bởi MOD-13, không trong CI.

## 5. CD

| Môi trường | Kích hoạt | Phê duyệt | Hành động |
|---|---|---|---|
| staging | Tự động sau `ci.yml` xanh trên `main` | Không | Pull image SHA → `migrate` → `api`/`worker`/`web` → smoke |
| perf-lab | Thủ công | `infra-admin` | Như staging, thêm reset dữ liệu `perf-50k` |
| demo | Thủ công (`workflow_dispatch`) | Required reviewer ≠ người kích hoạt (BR-OPS-005) | Như staging; backup thủ công nếu có migration contract |

Quy trình chi tiết và rollback: [deployment.md](deployment.md).

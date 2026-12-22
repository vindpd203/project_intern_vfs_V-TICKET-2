# CI/CD — V-TICKET 2.0

> Pipeline GitHub Actions (FEAT-OPS-003). §1 (bảng workflow), §2 (stage) và §3–§5 là **thiết kế đích**; trạng thái thật nằm ở §0 bên dưới.
> **Trạng thái thật (đối chiếu `.github/workflows/ci.yml`, 22/12/2026):** trigger `push` (nhánh `main`), `pull_request`, `workflow_dispatch`; có 5 job `backend`, `frontend`, `compose-smoke`, `secrets` (gitleaks), `publish`. Chưa có: e2e Playwright, k6, SAST, scan dependency và image (Trivy), CD, `alert-rules`. [Run main 50763170857](https://github.com/vindpd203/project_intern_vfs_V-TICKET-2/actions/runs/50763170857) publish thành công tại `0f494e7`. [CI 50959158290](https://github.com/vindpd203/project_intern_vfs_V-TICKET-2/actions/runs/50959158290) (workflow_dispatch, `e10ad6c`) đạt backend (193/193, migration hai lần), frontend và compose-smoke. Job `secrets` thất bại với 16 cảnh báo Gitleaks. Kiểm tra migration đã merge chỉ chạy trên PR, publish chỉ chạy khi push lên main. Dependabot đã bỏ. Job `docs` đã bỏ vì `scripts/` không được track (gitignore); kiểm tra tài liệu chỉ chạy trên máy.
> Mindmap gốc đặt "khởi tạo repo + CI" vào giai đoạn Kiểm chứng (milestone M1 — [milestones](../17-planning/milestones.md)); theo lộ trình 5 phase, CI cơ bản thuộc Phase 1 (MOD-14). Môi trường CI có tên chuẩn `test` ([environments](environments.md)). Deploy: [deployment.md](deployment.md).

## 0. Job hiện có và tác động khi fail

`needs` thật: `compose-smoke` ← `backend`, `frontend`; `publish` ← `compose-smoke`, `secrets` (và chỉ chạy khi `push` lên `main`). Branch protection chưa cấu hình trong repo nên "chặn merge" chưa có bằng chứng.

| Job | Kiểm gì | Fail thì chặn gì |
|---|---|---|
| `backend` | `npm ci`, ESLint (luật ranh giới ADR-016), typecheck, build, migration DB rỗng hai lần, chặn sửa migration đã merge (PR), Jest + PostgreSQL service | Chặn `compose-smoke` → chặn `publish` |
| `frontend` | ESLint, build | Chặn `compose-smoke` → chặn `publish` |
| `compose-smoke` | Dựng stack bằng Compose; register/login/`/me` qua nginx; `/ready` công khai 404; health nội bộ; dừng DB → ready 503 + live 200; SIGTERM → exit 0 | Chặn `publish` |
| `secrets` | Gitleaks v8.30.1 quét lịch sử Git. [Danh sách ngoại lệ](../../../.gitleaksignore) giới hạn theo commit, tệp, mã quy tắc và dòng cho 4 dữ liệu thử cùng 12 ví dụ tài liệu. Đã kiểm tra bằng Docker cục bộ ngày 22/12, chờ CI | Chặn `publish` |
| `publish` | Build và đẩy image `backend`, `frontend` lên GHCR (tag git SHA + `main`) | Không chặn gì phía sau; không có CD |

Tag SHA chỉ xác định bản dựng, không chứng minh NFR-023/025.

## 1. Workflows (thiết kế đích, trừ dòng `ci.yml`)

| File | Trigger | Mục đích |
|---|---|---|
| `ci.yml` (**đã có**) | `push` → `main`, `pull_request`, `workflow_dispatch` | Kiểm chứng mọi thay đổi (job thật ở §0) |
| `cd-staging.yml` | `workflow_run` của `ci.yml` thành công trên `main` | Deploy staging tự động |
| `deploy-demo.yml` | `workflow_dispatch` (input: SHA) | Deploy demo, cần phê duyệt (Environment `demo`) |
| `nightly.yml` | `schedule` hằng đêm | Concurrency suite dài, k6 load profile ở perf-lab, kiểm chứng backup |
| Job `docs` trong `ci.yml` (**đã có**) | Như `ci.yml` | Link, mã định danh, OpenAPI, Mermaid và prototype; chưa chặn `publish` |

## 2. Stage của `ci.yml`

> Thiết kế đích, chưa phải job hiện có. Job đang chạy thật xem [§0](#0-job-hiện-có-và-tác-động-khi-fail).

Đã có một phần: stage 1–4 trong job `backend`/`frontend`, 5 trong `backend` (chưa có công cụ drift/lint `migration:contract`), 6 trong `publish`, 9 chỉ phần gitleaks (job `secrets`). Chưa có: 7, 8, 10, SAST, `npm audit`/dependency-review, Trivy.

| # | Stage | Công cụ | Nội dung V-TICKET cụ thể | Bắt buộc để merge |
|---|---|---|---|---|
| 1 | lint | ESLint, Prettier | Luật cấm import `express`, `pg`, `zod` trong thư viện allocation ([technology-stack §4.1](../13-engineering/technology-stack.md#41-quyết-định-mở-vị-trí-thư-viện-allocation)); hadolint cho Dockerfile | Có |
| 2 | typecheck | `tsc --noEmit` (Backend, Frontend) | TypeScript strict | Có |
| 3 | unit | Jest (FE có thể Vitest) | Allocation (sliding window, greedy), state machine hold/order/refund, tính tiền INV-010 | Có |
| 4 | integration | Jest + PostgreSQL service container (D-VS-12) | Giữ ghế đồng thời (N request cùng ghế → đúng 1 thành công, INV-001), payment idempotency (INV-004), partial unique index vé (INV-002), check-in một lần (INV-006), GRANT append-only (INV-013) | Có |
| 5 | migration-check | Công cụ chờ chọn | Schema không drift; checksum migration đã merge; lint thao tác phá hủy cần nhãn `migration:contract`; chạy migration trên DB rỗng thành công | Có |
| 6 | build | Docker Buildx | Build `vticket-backend`, `vticket-frontend` tag SHA; cache layer GitHub Actions; push GHCR chỉ khi `push` lên `main` | Có |
| 7 | e2e | Playwright trên Compose (`api` gồm job theo ADR-018 Proposed, `web`, `postgres`; thêm `worker` chỉ khi đã tách) | Hành trình: đăng nhập → chọn ghế → giữ ghế → thanh toán mô phỏng → nhận vé; hold hết hạn (TTL rút ngắn qua cấu hình test) | Có |
| 8 | k6-smoke | k6 trên stack e2e | 10 VU, 1 phút: xem sự kiện, tải sơ đồ, giữ/nhả ghế; ngưỡng `http_req_failed < 1%`, p95 giữ ghế < 500 ms (ngưỡng **smoke**, không phải mục tiêu benchmark) | Có |
| 9 | security | SAST (công cụ chờ chọn), gitleaks, `npm audit`/dependency-review, Trivy | SEC-025/029, NFR-023/025. Quét secret, mã nguồn, dependency, image | Có trước phát hành. Trivy cảnh báo ở PR, chặn image có Critical ở `main` |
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
    SEC --> REL["Điều kiện phát hành theo SHA"]
    E2E --> REL
    K6 --> REL
```

Stage 1, 2, 10 chạy song song; path filter: chỉ đổi docs → chỉ `docs.yml`.

## 3. Quy tắc pipeline (thiết kế đích)

Chưa cấu hình branch protection, required checks, artifact và SBOM trong repo.

| Quy tắc | Chi tiết |
|---|---|
| Branch protection `main` | Required checks stage 1–9; ≥ 1 review; cấm force push; squash merge |
| Flaky test | Tối đa 1 lần chạy lại tự động; test fail ngẫu nhiên được gắn nhãn `flaky` và tạo issue — không được skip im lặng |
| Artifact | Coverage, Playwright trace/video khi fail, k6 summary JSON, SBOM của image — giữ 14 ngày |
| Thời gian | Mục tiêu đề xuất PR feedback ≤ 15 phút; đo thực tế khi có pipeline |
| Secrets | Chỉ dùng ở job `push`/`workflow_dispatch`; PR từ fork không có secret |
| Concurrency | `concurrency: group: ${{ github.ref }}`, hủy run cũ của cùng PR |
| Nhánh mặc định | `main` |

Quy tắc chi tiết dạng bảng kiểm: [MOD-14 validations §3](../06-modules/14-infrastructure-devops/validations.md#3-quy-tắc-pipeline).

## 4. `nightly.yml`

| Job | Nội dung | Môi trường |
|---|---|---|
| concurrency-long | Kịch bản 1.000 request đồng thời giữ cùng một ghế; nhiều ghế liền kề — kiểm chứng INV-001 kéo dài | test (PostgreSQL service container) |
| k6-load | Profile load ngắn (không phải benchmark đầy đủ) để phát hiện suy giảm theo thời gian | perf-lab |
| backup-verify | Restore base backup mới nhất vào container tạm, chạy truy vấn invariant ([backup-recovery.md](backup-recovery.md)) | runner có quyền đọc bucket backup |

Benchmark đầy đủ theo mục tiêu nghiên cứu chạy thủ công bởi MOD-13, không trong CI.

## 5. CD

| Môi trường | Kích hoạt | Phê duyệt | Hành động |
|---|---|---|---|
| staging | Tự động sau `ci.yml` xanh trên `main` | Không | Pull image SHA → `migrate` → `api` (+ `worker` nếu đã tách, ADR-018) → `web` → smoke |
| perf-lab | Thủ công | `infra-admin` | Như staging, thêm reset dữ liệu `perf-50k` |
| demo | Thủ công (`workflow_dispatch`) | Required reviewer ≠ người kích hoạt (BR-OPS-005) | Như staging; backup thủ công nếu có migration contract |

Quy trình chi tiết và rollback: [deployment.md](deployment.md).

## Kiểm tra tài liệu trên máy

Từ gốc repo, dùng Node 24 và Chrome. CI không chạy bước này (`scripts/` không được track).

```sh
cd scripts/docs
npm ci --ignore-scripts
npm test
node diagrams.mjs
node prototype.mjs
```

- [check.mjs](../../../scripts/docs/check.mjs) kiểm tra file rỗng, đường dẫn Markdown nội bộ (không kiểm tra anchor), cấu trúc module, mã trùng FEAT/FR/TC, ma trận §4, liên kết BR/INV/NFR/SEC với test case, cú pháp OpenAPI và cặp method/path của router Identity khai báo trực tiếp.
- [diagrams.mjs](../../../scripts/docs/diagrams.mjs) dùng Chrome headless để render các khối Mermaid trong docs thành SVG, chặn tải tài nguyên ngoài. Nếu lỗi, xem file và dòng mở khối.
- Kiểm tra tĩnh không xác nhận nội dung nghiệp vụ, schema phản hồi thực tế, độ dễ đọc của sơ đồ hay kết quả benchmark.

[prototype.mjs](../../../scripts/docs/prototype.mjs) thử luồng 0 đồng có lỗi phát hành, R5, check-in và đơn có thu tiền trên Chrome rộng 360 và 1280 px.

## Nghiệm thu an toàn pipeline trước phát hành

**Thiết kế đích, chưa thực thi.** [Workflow](../../../.github/workflows/ci.yml) hiện cho `publish` sau `compose-smoke` và `secrets` (§0). Tag SHA chỉ xác định bản dựng. Không dùng tag để kết luận NFR-023/025 đạt. Kiểm [TC-GEN-017/018](../06-modules/14-infrastructure-devops/test-cases.md) theo cả hai đường sau.

| Bước | Cách kiểm và điều kiện chặn |
|---|---|
| Smoke thành công và lỗi sau login | Dùng dữ liệu thử có dấu nhận biết. Không bật `set -x`; script smoke dùng `set -eu` kèm `::add-mask::` cho token (đã có). Chỉ xuất mã trạng thái và thông tin đã lọc. Không in lệnh có Authorization hoặc toàn bộ log container. Quét stdout, stderr, log lỗi và artifact, không được có token, cookie, mật khẩu, địa chỉ email hay URL xác minh |
| Sink thư cô lập | Trong CI và test, mailer là sink cô lập: ghi nhận có gửi thư (số lượng, loại) nhưng **không bao giờ in nội dung, địa chỉ, link hay token ra stdout/stderr**, kể cả khi bước lỗi. Không dùng `ConsoleMailer` in toàn văn ở CI |
| Log theo allowlist | Log của container và job CI chỉ gồm trường nằm trong allowlist (`time`, `level`, `msg`, `correlationId`, mã trạng thái, tên sự kiện). Mọi trường khác bị loại hoặc che. Cấm xuất body thư, link xác minh/đặt lại mật khẩu, token |
| Bước xử lý lỗi | Bước `if: failure()` chạy `docker compose logs` phải **lọc theo allowlist hoặc bỏ**; không đẩy log thô lên console hay artifact |
| Ca nghiệm thu bắt buộc | Ép smoke lỗi sau khi đăng ký bằng thư giả chứa địa chỉ và link nhận biết được. Đạt khi console, log lỗi và artifact **không chứa địa chỉ hoặc link** đó (quét bằng chuỗi nhận biết); sink thư vẫn ghi nhận đã gửi |
| PR và ứng viên release | Lưu báo cáo quét ứng với đúng SHA và digest image. Kiểm nhánh lỗi bằng báo cáo giả lập chứa High, Critical hoặc secret. Chặn phát hành khi thiếu báo cáo, scan lỗi, phát hiện secret hoặc SAST/dependency còn High hay Critical. Ngoại lệ review PR theo SEC-029 không thay thế điều kiện release NFR-023. Chạy lại trên đúng bản đã sửa trước khi phát hành |

**Hiện trạng và việc còn lại (VT-P567-002, VT-AUDIT-043; việc code/CI, chưa làm).** Smoke đã dùng `set -eu` và `::add-mask::` (không còn `set -eux`), nhưng: (1) đã xử lý ở code 21/12/2026 (chưa commit): [FileMailSink](../../Backend/src/shared/infrastructure/mail/file-mail-sink.ts) ghi thư ra file, log chỉ còn người nhận đã che và tiêu đề; (2) bước `if: failure()` trong `compose-smoke` vẫn chạy `docker compose logs --no-color` không lọc. Điểm (2) vẫn có thể làm lộ link xác minh khi smoke lỗi sau bước đăng ký; `::add-mask::` chỉ che token đăng nhập, không che nội dung log container. Không chia sẻ log chưa lọc làm bằng chứng. Phần gitleaks đã có (job `secrets`, chặn `publish`); SAST, scan dependency, Trivy và báo cáo gắn digest **chưa có** trong workflow.

# Environments — V-TICKET 2.0

> Năm môi trường dự kiến (FEAT-OPS-001). **Chưa môi trường nào tồn tại.** Không có production thương mại; `demo` là môi trường cao nhất (trình diễn, đánh giá cuối).
> **Tên chuẩn** (quyết định đồng bộ spec v2, D11): `local`, `test`, `staging`, `perf-lab`, `demo` — mọi module dùng đúng 5 tên này. Tên cũ trong tài liệu MOD-13 LAB: `ci` → `test`, `perf` → `perf-lab`. Docker Compose profile `perf` ([docker.md](docker.md)) là tên profile chạy k6, không phải tên môi trường.

## 1. Danh mục

| `APP_ENV` | Mục đích | Hạ tầng | Dữ liệu | Thanh toán | Ai truy cập | Vòng đời |
|---|---|---|---|---|---|---|
| `local` | Phát triển hằng ngày | Docker Compose trên máy dev | Seed `local-sample`: 1 tổ chức, 1 venue, 1 sơ đồ ~500 ghế, 1 performance `ON_SALE`, tài khoản mẫu cho 10 role | Provider mô phỏng (ADR-013) | `developer` | Tạo/xóa tự do (`down -v`) |
| `test` | Integration/E2E trong CI | Testcontainers (PostgreSQL) cho integration; Compose cho E2E | Fixture theo từng test, xóa sau job | Mô phỏng, có chế độ lỗi điều khiển được | `ci-bot` | Tạm thời, mỗi job |
| `staging` | Kiểm chứng bản `main` trước demo | Host riêng, Compose, cùng image với demo | Seed `demo` (dữ liệu trình diễn tổng hợp) — **không** sao từ demo | Mô phỏng | `developer` (đọc), `infra-admin` | Lâu dài; reset khi cần |
| `perf-lab` | Benchmark, load/stress/spike/soak, mô phỏng sự cố | Máy riêng, cô lập mạng với demo | Seed `perf-50k`: sự kiện 50.000 ghế (mục tiêu nghiên cứu), người dùng tổng hợp | Mô phỏng, độ trễ cấu hình được | `infra-admin`, người chạy LAB | Reset trước mỗi lượt đo để tái lập |
| `demo` | Trình diễn và đánh giá | VM, Compose, proxy TLS, backup, cảnh báo | Dữ liệu trình diễn; tài khoản thật của người đánh giá | Mô phỏng (không có tiền thật) | Người dùng ứng dụng theo RBAC; `infra-admin` | Lâu dài, có backup (BR-OPS-018) |

## 2. Quy tắc cô lập

| Quy tắc | Thực thi |
|---|---|
| Không sao dữ liệu demo sang môi trường khác (BR-OPS-003) | Không có script export demo → staging/perf-lab; restore drill dùng instance cô lập, hủy sau drill |
| Secret riêng từng môi trường | GitHub Environments `staging`, `perf-lab`, `demo` có secret riêng; `JWT_*` khác nhau → token môi trường này vô hiệu ở môi trường khác |
| k6 chỉ nhắm `local`, `staging`, `perf-lab` (BR-OPS-023) | `LOAD_TEST_ALLOWED_HOSTS` |
| Seed bị giới hạn theo `APP_ENV` | `SEED_PROFILE` validate ([validations §1](../06-modules/14-infrastructure-devops/validations.md#1-biến-môi-trường)) |
| Dữ liệu simulation/lab ở schema `sim`/`lab` mọi môi trường (INV-012) | DB role `vticket_sim`, `vticket_lab` |

## 3. Cấu hình theo môi trường

| Tham số | local | test | staging | perf-lab | demo |
|---|---|---|---|---|---|
| `NODE_ENV` | development | test | production | production | production |
| `LOG_LEVEL` | debug | warn | info | info | info |
| Tracing sampling | 1.0 | 0 | 1.0 | 0.01–0.05 (đo overhead trước) | 0.1 |
| Observability stack | Tùy chọn (profile) | Không | Có | Có (+ k6 → Prometheus) | Có |
| Replica `api` / `worker` (`worker` = 0 khi chưa tách — Proposed, ADR-018) | 1 / 0 | 1 / 0 | 1 / 0 | Theo kịch bản đo | 1 / 0 (Phase 1–4), tăng theo số đo ở Phase 5 |
| Redis | Theo ADR-008 | Theo ADR-008 | Theo ADR-008 | Cả hai cấu hình để so sánh (PoC-01) | Theo ADR-008 |
| Backup | Không | Không | `pg_dump` hằng ngày | Không | PITR (WAL) |
| Cảnh báo | Không | Không | Kênh dev | Không (chỉ dashboard) | Kênh on-call |
| Email (Notification Center) | SMTP sink (Mailpit) | Adapter giả trong test | SMTP sink (Mailpit) | SMTP sink (Mailpit) | SMTP sink — mọi môi trường dự án không gửi tới hộp thư thật ([FEAT-OPS-026](../06-modules/14-infrastructure-devops/features.md)) |
| SMS / push | Adapter mô phỏng | Adapter mô phỏng | Adapter mô phỏng | Adapter mô phỏng | Adapter mô phỏng (Web Push thật: quyết định mở) |
| Đăng nhập Google | IdP giả lập | IdP giả lập | IdP giả lập | IdP giả lập | IdP giả lập; Google thật là quyết định mở (BR-ACC-036) |
| Feature flags, `system_limits` | Seed mặc định | Fixture theo test | Như demo | Như staging | Cấu hình qua `/ops/system/...` (Super Admin cho limits), mọi thay đổi audit |
| Object storage | MinIO (đề xuất) | MinIO container (đề xuất) | MinIO (đề xuất) | MinIO (đề xuất) | Nhà cung cấp chưa chốt ([backup-recovery §8](backup-recovery.md#8-quyết-định-còn-mở)) |
| Cửa sổ bảo trì | Không dùng | Kiểm thử middleware 503 | Diễn tập | Diễn tập trong kịch bản WF28 | Lên lịch ngoài sales phase đang mở (BR-OPS-031) |

## 4. Tệp cấu hình

| Tệp | Nội dung | Commit? |
|---|---|---|
| `.env.example` | Mọi biến với giá trị mẫu không dùng được thật | Có |
| `.env` | Giá trị local | **Không** (`.gitignore`) |
| `compose.yaml` + `compose.<env>.yaml` | Định nghĩa service, override theo môi trường | Có |
| Secret staging/perf-lab/demo | GitHub Environment secrets → ghi file `env` quyền 600 trên host khi deploy | Không bao giờ vào repo |

Danh mục biến và rule validate: [MOD-14 validations §1](../06-modules/14-infrastructure-devops/validations.md#1-biến-môi-trường). Docker chi tiết: [docker.md](docker.md).

## 5. Luồng promote

```mermaid
flowchart LR
    L["local"] -->|"PR"| T["test (CI)"]
    T -->|"merge main, image SHA"| S["staging"]
    S -->|"cùng digest, phê duyệt người thứ hai"| D["demo"]
    S -->|"cùng digest, khi đo"| P["perf-lab"]
```

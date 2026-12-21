# Deployment — V-TICKET 2.0

> Quy trình triển khai và chính sách migration dự kiến (FEAT-OPS-003, FEAT-OPS-004). **Chưa có lần deploy nào.**
> Luồng chi tiết: [WF-OPS-002](../06-modules/14-infrastructure-devops/workflows.md#wf-ops-002--triển-khai-kèm-migration-expandcontract).

## 1. Mô hình triển khai

| Thuộc tính | Lựa chọn | Trạng thái |
|---|---|---|
| Đích | Docker host (VM) chạy Docker Compose | Đề xuất; nơi host mở |
| Chiến lược | Recreate có kiểm soát: `migrate` → thay `api` (job chạy trong `api`, ADR-018 Proposed; nếu đã tách `worker` thì thay `worker` trước) → `web` | Đề xuất (Phase 1–4 chạy 1 replica nên có downtime ngắn) |
| Khi có ≥ 2 replica `api` | Rolling: thay từng replica, readiness phải xanh trước khi thay replica kế | Phase 5 (cùng scale ngang FEAT-OPS-015) |
| Artefact | Image GHCR tag SHA, cùng digest giữa các môi trường | BR-OPS-004 |
| Cấu hình | `compose.yaml` + `compose.<env>.yaml` từ repo tại đúng SHA; secret từ GitHub Environment | — |

## 2. Các bước deploy

| # | Bước | Kiểm tra thành công | Khi thất bại |
|---|---|---|---|
| 1 | Xác nhận CI xanh cho SHA | Check `ci.yml` success | Dừng |
| 2 | Phê duyệt (demo) | Người duyệt ≠ người kích hoạt | Dừng |
| 3 | Backup thủ công nếu release chứa `migration:contract` | Backup `COMPLETED` | Dừng |
| 4 | `docker compose pull` | Image có digest mong đợi | Dừng, giữ bản cũ |
| 5 | Chạy `migrate` (one-shot, role `vticket_migrator`) | Exit 0 | Dừng, bản cũ tiếp tục (expand-only nên tương thích) — [EC-OPS-003](../06-modules/14-infrastructure-devops/edge-cases.md) |
| 6 | Thay `worker` (chỉ khi đã tách theo điều kiện của ADR-018; mặc định bỏ qua) | Heartbeat mới xuất hiện; job tiếp tục | Rollback image |
| 7 | Thay `api` | `/api/v1/health/ready` = 200 | Rollback image |
| 8 | Thay `web` | `GET /` 200 | Rollback image |
| 9 | Smoke | Xem `GET /api/v1/events`, giữ rồi nhả một ghế trên performance smoke riêng, health chi tiết không DOWN | Rollback image |
| 10 | Ghi nhận | GitHub Deployment `SUCCEEDED`; Worklog | — |

**Không deploy trong cửa sổ mở bán** của một performance trên demo (từ 30 phút trước `sales_phases.starts_at` đến 2 giờ sau) — trừ bản sửa lỗi cho cảnh báo mức P1 ([monitoring §6](monitoring.md#6-alert-rules)), có Operator đồng ý. Deploy có downtime trên demo được lên lịch là **cửa sổ bảo trì** (`maintenance_windows`, FEAT-OPS-023): không chồng sales phase đang mở (BR-OPS-031), trong cửa sổ API trả 503 + `Retry-After`, người dùng nhận WS `system.maintenance_changed`.

Tính năng mới rủi ro được bật/tắt bằng **feature flag** (FEAT-OPS-022) thay vì deploy lại; flag không được dùng để tắt kiểm soát đúng-sai (BR-OPS-030).

## 3. Rollback

| Tình huống | Cách xử lý |
|---|---|
| Smoke fail, migration của release là expand-only | Chạy lại deploy với SHA trước (vẫn cần phê duyệt trên demo); **không** chạy migration ngược |
| Release có migration contract | Không rollback code → roll-forward bản sửa (EC-OPS-012) |
| Dữ liệu bị ghi sai bởi bản lỗi | Không sửa tay; giao dịch bù trừ qua MOD-20 hoặc restore một phần vào instance tạm ([backup-recovery.md](backup-recovery.md)) |

## 4. Chính sách migration

### 4.1. Công cụ và quyền

| Hạng mục | Quy định |
|---|---|
| Hiện trạng | Runner riêng ([migrations.ts](../../Backend/src/shared/infrastructure/database/migrations.ts)): file `NNNN_ten.sql`, mỗi file một transaction, bảng `schema_migrations` lưu checksum; file đã áp bị sửa thì dừng (BR-OPS-006). Service `migrate` chạy trước `backend` |
| Trước staging | Chốt công cụ theo ADR-015, kiểm checksum và chạy thử trên DB sạch và DB phiên bản trước |
| Cấm | Reset DB dùng chung hoặc sửa migration đã phát hành |

### 4.2. Ràng buộc PostgreSQL cần SQL riêng

Các ràng buộc bảo vệ invariant phải nằm trong file migration (SQL thủ công) và có integration test tương ứng:

| Invariant | Đối tượng DB (đề xuất) |
|---|---|
| INV-001 | Cập nhật có điều kiện trong code + unique `seat_hold_items(performance_seat_id) WHERE active` (chi tiết do BKG/09-database chốt) |
| INV-002 | Partial unique `tickets(performance_seat_id) WHERE status IN ('ISSUED','LOCKED','CHECKED_IN')` |
| INV-003 | Trigger kiểm tra cân bằng `journal_entries`; REVOKE UPDATE/DELETE |
| INV-004 | Partial unique `payments(order_id) WHERE status = 'SUCCEEDED'` |
| INV-006 | Partial unique `checkins(ticket_id) WHERE result = 'ACCEPTED'` |
| INV-008 | Trigger chặn UPDATE `seat_map_versions` khi `PUBLISHED` |
| INV-012, INV-013 | Schema `sim`/`lab`, GRANT theo role; REVOKE UPDATE/DELETE trên `audit_logs`, `domain_events` |

Nguồn chuẩn của ràng buộc: [constraints.md](../09-database/constraints.md).

### 4.3. Expand/contract

| Loại thay đổi | Cách làm |
|---|---|
| Thêm bảng/cột nullable/index | Một release (expand) |
| Thêm cột NOT NULL | Thêm nullable → backfill bằng job chia lô → `SET NOT NULL` ở release sau |
| Đổi tên/kiểu cột | Cột mới + ghi kép → backfill → chuyển đọc → xóa cột cũ (≥ 2 release, BR-OPS-007) |
| Xóa cột/bảng | Ngừng dùng trong code ở release N → contract ở N+1 với nhãn `migration:contract` + backup thủ công |
| Index trên bảng lớn (`performance_seats`, `domain_events`) | `CREATE INDEX CONCURRENTLY`. PostgreSQL cấm lệnh này trong transaction — cần PoC xác minh cách runner áp dụng file migration; nếu không tương thích, tách thành bước SQL riêng có runbook |
| Thay đổi dữ liệu lớn | Không trong migration; dùng job chia lô có checkpoint |

### 4.4. Kiểm tra trong CI

Drift, checksum, lint phá hủy, chạy migration trên DB rỗng, test phiên bản N-1 trên schema N cho release expand ([ci-cd.md §2](ci-cd.md#2-stage-của-ciyml)).

## 5. Quyết định còn mở

| Chủ đề | Ghi chú |
|---|---|
| Nơi host demo | VM tự quản vs PaaS hỗ trợ Docker |
| Zero-downtime trước Phase 5 | Phase 1–4 chấp nhận downtime ngắn (qua cửa sổ bảo trì) khi deploy ngoài cửa sổ mở bán |
| Migration + `CREATE INDEX CONCURRENTLY` | Cần PoC |

## 6. Thẩm định kiến trúc triển khai (Phase 3 — 21/12/2026)

### 6.1. Hiện trạng và đích

| Hạng mục | Hiện trạng (bằng chứng) | Đích thiết kế | Khoảng cách |
|---|---|---|---|
| Service Compose | `postgres`, `migrate` (one-shot), `backend`, `frontend` ([docker-compose.yml](../../docker-compose.yml)); `backend`/`frontend`/`postgres` có `restart: unless-stopped` | `postgres`, `migrate`, `api` (gồm scheduler + outbox relay — Proposed, ADR-018), `web` (nginx frontend kiêm reverse proxy — ADR-022 Accepted 21/12/2026, DM-OPEN-08 đã đóng) ([docker.md §2](docker.md#2-services-trong-compose)) | Tên service hiện là `backend`/`frontend`; nginx đã proxy `/api/`, chưa có `/ws` (chưa có WS) |
| Cổng API | 8000 (`config.ts`, Dockerfile `EXPOSE 8000`) | Đã sửa [infrastructure §3](infrastructure.md#3-cổng-và-mạng) về 8000 (Phase 3) | Giữ 8000 như code (ADR-022 Accepted) |
| Health | `/api/v1/health/live`, `/api/v1/health/ready` (DB + version schema, timeout 500 ms); Dockerfile `HEALTHCHECK` gọi ready; nginx công khai trả 404 cho `/api/v1/health/` | `/api/v1/health/live` + `/api/v1/health/ready` ([monitoring §5](monitoring.md#5-health-check)) | Đã có (TASK-089a) |
| Schema | Service `migrate` (`node dist/migrate.js`) dùng role chủ DB `POSTGRES_USER`; `backend` chờ `service_completed_successfully` | Runner migration one-shot, role `vticket_migrator` | Đã có runner; chưa tách role `vticket_migrator` riêng khỏi superuser của container |
| Graceful shutdown | SIGTERM/SIGINT: ready 503, `server.close()`, chờ tối đa 10 s, `pool.end()`, exit 0 ([main.ts](../../Backend/src/main.ts)); `stop_grace_period: 15s` | §6.4 | Đã có, chưa thử khi đang có tải (F14) |
| CI/CD | `docs`, `backend` (lint, typecheck, build, migration DB rỗng, Jest), `frontend`, `compose-smoke`, `secrets` (gitleaks), `publish` GHCR | 10 stage + CD ([ci-cd.md](ci-cd.md)) | Thiếu e2e, SAST, scan dependency/image; publish frontend chưa xác nhận đã hết `denied` |

### 6.2. Một host Docker Compose có đủ không

| Câu hỏi | Kết luận | Bằng chứng / điều kiện xem lại |
|---|---|---|
| Single-host Compose cho Phase 1–4 | **Đủ** cho bậc Small, Medium; Large chỉ khi phòng chờ giới hạn admit | [scalability §5](../08-system-design/scalability.md#5-mô-hình-năng-lực) (ước lượng chưa đo) |
| Kubernetes | **Không cần**. Một người vận hành, 1 replica/service, không có yêu cầu tự scale; K8s thêm chi phí học và vận hành lớn hơn lợi ích | Xem lại khi cần ≥ 2 host hoặc autoscale có số đo |
| Tách `worker` khỏi `api` | **Chưa tách** — Proposed (ADR-018): scheduler + outbox relay chạy trong process `api`, mỗi job giữ `pg_try_advisory_lock`, lấy việc bằng `FOR UPDATE SKIP LOCKED`; không dùng pg-boss. Đường nâng cấp: process `worker` cùng image, khác lệnh, cùng cơ chế khóa | Tách khi PoC-01 đo thấy job làm tăng p95 API, hoặc khi chạy ≥ 2 instance `api` |
| Thêm Redis | Chỉ khi ≥ 2 replica `api` cần rate limit/WS fan-out chung **và** `LISTEN/NOTIFY` đo được không đủ (ADR-008) | Event loop lag hoặc NOTIFY payload vượt 8000 byte |
| Thêm broker (RabbitMQ/Kafka) | **Không** trong phạm vi dự án; outbox trong PostgreSQL + relay trong process (ADR-018 Proposed) đủ ở ≈ 280 message/s ước lượng bậc Peak | Outbox lag p95 > 2 s (NFR-020) kéo dài sau khi đã tối ưu relay |
| Tách process WS | Khi L3 ([performance-testing §7](../14-testing/performance-testing.md#7-kế-hoạch-load-test-cho-giai-đoạn-implementation)) cho thấy event loop lag do WS ảnh hưởng p95 REST | Số đo L3 |

### 6.3. Sơ đồ triển khai đích (một host)

```mermaid
flowchart TB
    subgraph HOST["Docker host (VM 4 vCPU / 8 GB, đề xuất)"]
        subgraph EDGE["mạng edge"]
            WEB["web nginx :8080 - SPA + reverse proxy /api, /ws (ADR-022 Accepted)"]
        end
        subgraph BE["mạng backend"]
            API["api :8000 REST + WS + scheduler + outbox relay (ADR-018 Proposed)"]
            MIG["migrate one-shot"]
            PG[("postgres :5432 volume pgdata")]
        end
        subgraph OBS["mạng observability - profile tùy chọn"]
            PROM["prometheus + grafana"]
        end
    end
    USER["Trình duyệt / Staff app"] -->|"HTTP(S)/WS(S)"| WEB
    WEB -->|"/api, /ws"| API
    MIG --> PG
    API --> PG
    PROM -.->|"scrape /metrics"| API
    PG -->|"backup / WAL"| BK[("Lưu trữ backup ngoài host")]
    GH["GitHub Actions"] -->|"image theo SHA"| REG["GHCR"]
    REG -->|"pull theo digest"| HOST
```

### 6.4. Health, readiness và graceful shutdown

| Mục | Thiết kế | Kiểm chứng sau implementation |
|---|---|---|
| Liveness | `/api/v1/health/live`: process phản hồi, **không** chạm DB (tránh restart dây chuyền khi DB chậm). Hiện Docker **chưa** dùng endpoint này | Kiểm `live` 200 khi DB tắt; nếu sau này gắn liveness vào cơ chế restart, phải có drill chứng minh không tạo vòng restart |
| Readiness | `/api/v1/health/ready`: `SELECT 1` ≤ 500 ms + phiên bản schema ≥ mức code cần; trả 503 khi đang shutdown. Dockerfile `HEALTHCHECK` gọi endpoint này (`--retries=5`) và **chỉ đánh dấu container `unhealthy`**; Docker không tự restart vì unhealthy, `restart: unless-stopped` chỉ tác động khi process thoát | Proxy ngừng gửi traffic khi 503; drill "live 200, ready 503" không gây vòng restart ([monitoring §8](monitoring.md#8-runbook)) |
| SIGTERM `api` | (1) readiness → 503; (2) `server.close()` ngừng nhận kết nối mới; (3) chờ request đang chạy tối đa 10 s; (4) đóng WS với mã 1001 để client reconnect; (5) `pool.end()`; (6) exit 0. `stop_grace_period` Compose ≥ 15 s | Test gửi SIGTERM giữa tải k6 nhỏ: 0 response cắt ngang ngoài 503/1001 |
| SIGTERM job trong `api` (ADR-018 Proposed; áp dụng y nguyên cho `worker` nếu tách sau này) | Ngừng lấy job mới, hoàn tất batch đang chạy (transaction ngắn, có `statement_timeout`) hoặc để rollback; relay dừng sau batch hiện tại, nhả advisory lock | F04 ([failure-simulation](../14-testing/failure-simulation.md)) |

### 6.5. Secret và cấu hình

| Secret | Local | staging/demo | Quy tắc |
|---|---|---|---|
| `POSTGRES_PASSWORD`, `DATABASE_URL` | `.env` (không commit, có `.env.example`) | GitHub Environment secret → file env quyền 600 trên host | Ngoài local: thiếu biến → **không khởi động** (fail-closed) |
| `JWT_PRIVATE_KEY` (ES256) | Có thể trống → khóa tạm (token mất khi restart) | **Bắt buộc**; thiếu khóa → process thoát mã 1; xoay bằng `kid`; restart cùng khóa giữ token hợp lệ | Không cho phép khóa tạm khi `NODE_ENV=production` hoặc `APP_ENV` ∈ {staging, demo}. **Hiện `config.ts` cho phép khóa tạm** — việc code chưa làm ([validations §1](../06-modules/14-infrastructure-devops/validations.md#1-biến-môi-trường)) |
| Khóa ký QR (Ed25519), khóa callback PAY | — (chưa có) | Như trên | Khóa công khai QR được phát cho thiết bị Staff; khóa riêng không rời server |

Không đưa secret vào image, build arg hay log; quét secret ở CI (SEC-025).

### 6.6. Backup và rollback — tóm tắt quyết định

- Rollback mặc định = deploy lại image SHA trước; **không** chạy migration ngược (§3).
- Backup: giữ mục tiêu NFR-014 (RPO ≤ 15 phút, RTO ≤ 1 giờ, **đề xuất, chưa đo**) cho demo. `pg_dump` hằng ngày + restore thử chỉ là **mức nền Phase 2**, không đạt 15 phút. Trước demo bắt buộc bật WAL archiving lên kho ngoài host; kho cụ thể là **NEEDS_DECISION**. Drill có mốc commit, đo RPO/RTO, mô phỏng mất host và có người phê duyệt: [backup-recovery.md §2, §5, §8](backup-recovery.md#2-mục-tiêu-rporto-đề-xuất). Chưa có backup hay drill nào.
- Trước mọi migration contract: backup thủ công + restore thử trên instance tạm.

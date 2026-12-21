# Docker — V-TICKET 2.0

> Thiết kế container và Docker Compose (FEAT-OPS-002). Phần còn lại của file là **thiết kế đích**.
> **Đã triển khai (20/12/2026):** `V-TICKET/docker-compose.yml` (tên file giữ như hiện có, chưa đổi sang `compose.yaml`) với 3 service `postgres`, `backend` (thay cho `api`), `frontend` (thay cho `web`); `Backend/Dockerfile` (`node:24-slim`, `USER node`; bản 20/12/2026 có `HEALTHCHECK` gọi `/health`, từ 21/12/2026 gọi `/api/v1/health/ready`); `Frontend/Dockerfile` (`node:24-alpine` build → `nginxinc/nginx-unprivileged`), `Frontend/nginx.conf` (SPA fallback, asset `immutable`, header bảo mật, proxy `/api/` → `backend:8000`). Cổng `postgres`/`backend` chỉ mở trên `127.0.0.1`; log `json-file` giới hạn 10 MB × 3. Đã kiểm tra trên máy (20/12/2026): `docker compose up -d --build --wait` cả 3 service healthy; đăng ký → đăng nhập → `GET /me` qua cổng 8080 lưu vào PostgreSQL thật.
> **Đã có (21/12/2026):** service `migrate` one-shot, `/api/v1/health/live` và `/api/v1/health/ready`, healthcheck gọi ready, tắt êm khi SIGTERM. **Chưa có:** service `seed`, observability, pin digest image, profile theo môi trường. **Không dự kiến:** service `worker` riêng (Proposed; job chạy trong `api`, ADR-018) và service `proxy` riêng (Accepted; dùng lại nginx frontend, ADR-022 Accepted 21/12/2026; DM-OPEN-08 đã đóng). Compose đặt `restart: unless-stopped` cho `postgres`, `backend`, `frontend`: chỉ restart khi process thoát; container `unhealthy` không bị Docker restart ([monitoring §5](monitoring.md#5-health-check)).

## 1. Images

| Image | Nguồn | Entrypoint | Ghi chú |
|---|---|---|---|
| `vticket-backend` | `V-TICKET/Backend` | `node dist/main.js` (api, gồm scheduler + outbox relay — Proposed, ADR-018) · `node dist/worker.js` chỉ khi tách `worker` theo điều kiện ADR-018 | Một image → luôn cùng phiên bản code |
| `vticket-frontend` | `V-TICKET/Frontend` | Nginx phục vụ `dist/` | SPA fallback `try_files $uri /index.html`; asset có hash → `Cache-Control: immutable` |

Tag: git SHA 40 ký tự (BR-OPS-004); `main` thêm tag `main` chỉ để tham khảo, **không** dùng để deploy.

### 1.1. Dockerfile backend (cấu trúc stage)

| Stage | Base (pin digest khi khởi tạo) | Việc làm |
|---|---|---|
| `deps` | `node:<LTS>-alpine` hoặc `-slim` (chốt khi khởi tạo) | Cài dependency theo lockfile (`npm ci` / `pnpm install --frozen-lockfile`) |
| `build` | như trên | `tsc`, prune dev dependency |
| `runtime` | như trên | Copy `dist/`, `node_modules` production, `db/`; `USER node`; `HEALTHCHECK` gọi `/api/v1/health/ready` (`--retries=5`, chỉ đánh dấu `unhealthy`; `GET /health` cũ đã bỏ) |

Quy tắc: không copy `.env`, `.git`, test vào image (`.dockerignore`); không cài công cụ debug vào runtime; kèm schema SQL khởi tạo.

### 1.2. Dockerfile frontend

`node` build stage → `nginx:<stable>-alpine` runtime chạy non-root, cấu hình header bảo mật (CSP, `X-Content-Type-Options`) theo [security-requirements.md](../15-security/security-requirements.md).

## 2. Services trong Compose

| Service | Image | Profile | Depends on | Healthcheck | Volume |
|---|---|---|---|---|---|
| `postgres` | `postgres:<16+>` | mặc định | — | `pg_isready` | `pgdata` |
| `migrate` | `vticket-backend` (`node dist/migrate.js`; tạo role `vticket_api` từ `APP_DB_PASSWORD`) | mặc định | `postgres` healthy | — (one-shot) | — |
| `seed` | `vticket-backend` (lệnh seed theo `SEED_PROFILE`) | `seed` | `migrate` completed | — (one-shot) | — |
| `api` | `vticket-backend` | mặc định | `migrate` completed successfully | `/api/v1/health/ready` | — |
| `worker` (đường nâng cấp, mặc định **không có** — ADR-018 Proposed) | `vticket-backend` (`node dist/worker.js`) | chỉ thêm khi PoC-01 đo thấy job làm tăng p95 API hoặc chạy ≥ 2 instance `api` | `migrate` completed successfully | `node dist/healthcheck.js` (heartbeat) | — |
| `web` | `vticket-frontend` (nginx kiêm reverse proxy `/api`, `/ws` → `api`, TLS khi demo — ADR-022 Accepted; DM-OPEN-08 đã đóng; không có service `proxy` riêng) | mặc định | `api` | `wget /` | — |
| `minio` | `minio/minio` (đề xuất, quyết định mở) | `storage` | — | `/minio/health/live` | `minio_data` — bucket `media`, `private`, `backup` (FEAT-OPS-017) |
| `pgbouncer` | `edoburu/pgbouncer` hoặc tương đương | `pool` | `postgres` | — | — |
| `redis` | `redis:<7+>` | `redis` (chỉ khi ADR-008 Accepted) | — | `redis-cli ping` | Không persist (không giữ nguồn sự thật) |
| `mailpit` | `axllent/mailpit` | `mail` (local, staging, perf-lab, demo) | — | — | — |
| `otel-collector` | `otel/opentelemetry-collector-contrib` | `observability` | — | — | — |
| `prometheus`, `alertmanager` | `prom/*` | `observability` | — | — | `prometheus_data` |
| `loki`, `tempo`, `grafana` | `grafana/*` | `observability` | — | — | `grafana_data` |
| `k6` | `grafana/k6` | `perf` | `api` | — | Mount `perf/` scripts |

`mailpit` là SMTP sink của Notification Center (FEAT-OPS-026): mọi môi trường dự án không gửi email thật; SMS và push đi qua adapter mô phỏng chạy trong job của process `api` (ADR-018 Proposed), không cần container riêng. Local có thể thay bộ observability bằng một image all-in-one (`grafana/otel-lgtm`) cho nhẹ.

## 3. Lệnh dự kiến

| Mục đích | Lệnh |
|---|---|
| Khởi động local | `docker compose --profile seed up -d` |
| Kèm observability | `docker compose --profile observability up -d` |
| Reset dữ liệu local | `docker compose down -v` |
| Chạy k6 smoke | `docker compose --profile perf run --rm k6 run /perf/smoke.js` |
| Scale (perf-lab) | `docker compose up -d --scale api=3` (thêm `--scale worker=N` chỉ khi đã tách `worker`, ADR-018) |

## 4. Quy tắc

| Quy tắc | Lý do |
|---|---|
| Không publish cổng `postgres`, `redis`, metrics ra host ở staging/demo | Giảm bề mặt tấn công |
| `api` (và `worker` nếu tách) phụ thuộc `migrate` với `condition: service_completed_successfully` | BR-OPS-008 |
| Giới hạn tài nguyên (`deploy.resources.limits`) ở perf-lab | Kết quả benchmark tái lập, ghi cùng cấu hình máy (R07) |
| Log driver `json-file` với `max-size`/`max-file` | Tránh đầy đĩa khi Loki lỗi |
| Không mount Docker socket vào container ứng dụng | Bảo mật |

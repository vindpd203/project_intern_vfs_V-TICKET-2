# ADR-022 — Triển khai một host bằng Docker Compose, migration chạy một lần, readiness và tắt êm

| Trường | Giá trị |
|---|---|
| Status | Accepted |
| Date | 21/12/2026 |
| Deciders | Chủ dự án (intern), Solution Architect; PO duyệt 21/12/2026 cùng nhóm quyết định Sprint 1 ([D-VS-01](../_audit/IMPLEMENTATION-PLANNING-REPORT.md#9-quyết-định-cần-po)) |
| Nguồn | Phase 3 — Technical Design & Architecture Validation ([báo cáo](../_audit/TECHNICAL-READINESS-REPORT.md)) |
| Modules ảnh hưởng | MOD-14 OPS, toàn bộ backend |
| Invariants liên quan | — |

## Context và Problem

Hiện trạng có bốn khoảng trống:

- Schema được áp mỗi lần khởi động: `shared/infrastructure/database/postgres.ts` chạy `schema.sql` dưới advisory lock.
- Chỉ có `GET /health`, không kiểm DB; tài liệu lại ghi `/api/v1/health/live|ready`.
- Không bắt SIGTERM.
- Cổng 8000 trong code, nhưng tài liệu infrastructure ghi 3000.

## Constraints

Một intern vận hành, chi phí thấp, demo một máy.

## Options

| Option | Mô tả | Ưu | Nhược |
|---|---|---|---|
| O1 | Giữ nguyên | Không tốn công | Không chịu được module thứ hai đổi schema; không có rollback schema |
| O2 | Compose một host; service `migrate` chạy một lần (file SQL đánh số, bảng `schema_migrations`) trước `backend`; `/api/v1/health/live` và `/api/v1/health/ready` (kiểm pool; code hiện chỉ có `GET /health` không kiểm DB); SIGTERM thì ngừng nhận, chờ request, `pool.end()`; nginx frontend làm reverse proxy | Đủ cho demo, ít thành phần | Không HA |
| O3 | Kubernetes | Mở rộng | Quá mức cho nhu cầu hiện tại |

## Decision

Chọn **O2**, giữ cổng 8000 (sửa tài liệu theo code). Không dùng Kubernetes. Không thêm proxy riêng: dùng lại nginx của frontend (DM-OPEN-08 đóng cùng lần duyệt 21/12/2026).

## Rationale và trade-offs

O2 xử lý các rủi ro có thật (schema, readiness, tắt êm) với chi phí nhỏ nhất. Đổi lại phải chấp nhận downtime khi deploy.

## Consequences

Cập nhật [deployment §6](../16-devops/deployment.md), [docker.md](../16-devops/docker.md) và [monitoring](../16-devops/monitoring.md). Thực hiện ở giai đoạn code.

## Risks

Migration lỗi giữa chừng: mỗi file chạy trong một transaction, có test áp từ đầu trên DB trống trong CI.

## Verification Method

- CI áp toàn bộ migration lên DB trống.
- Smoke `/api/v1/health/ready` đỏ khi DB tắt.
- Test SIGTERM khi đang có tải (F14 trong [failure-simulation](../14-testing/failure-simulation.md)).

Kết quả 21/12/2026 (Compose cục bộ, DB trống): `migrate` exit 0 rồi `backend` healthy; áp migration lần hai không áp thêm; `docker compose stop postgres` → ready 503, live 200; `docker compose stop backend` → exit 0 (không có tải). Các bước này đã thêm vào CI nhưng chưa chạy trên GitHub. Chưa test SIGTERM khi có tải.

## Conditions to Revisit

Cần HA, nhiều instance API, hoặc deploy không downtime.

## Related Documents

[deployment](../16-devops/deployment.md), [architecture-overview §2a](../08-system-design/architecture-overview.md), [ADR-018](ADR-018-in-process-jobs-outbox-relay.md).

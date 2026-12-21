# ADR-018 — Job nền và outbox relay chạy trong process API, dùng PostgreSQL

| Trường | Giá trị |
|---|---|
| Status | Proposed |
| Date | 21/12/2026 |
| Deciders | Chủ dự án (intern), Solution Architect — chờ duyệt |
| Nguồn | Phase 3 — Technical Design & Architecture Validation ([báo cáo](../_audit/TECHNICAL-READINESS-REPORT.md)) |
| Modules ảnh hưởng | Toàn bộ backend (BKG sweeper, PAY reconciler, outbox relay, NTF) |
| Invariants liên quan | INV-001, INV-004, INV-005 |

## Context và Problem

Thiết kế cần các job: hết hạn hold, đối soát thanh toán, phát vé, gửi thông báo, xử lý hoàn tiền, outbox relay. Tài liệu đích vẽ worker riêng, Redis và broker, nhưng thực tế chỉ có một process Express và PostgreSQL ([docker-compose.yml](../../docker-compose.yml)).

## Constraints

- Một intern phát triển và vận hành.
- Một host.
- [ADR-002](ADR-002-postgresql-seat-source-of-truth.md) (PostgreSQL là nguồn sự thật) và [ADR-007](ADR-007-transactional-outbox-event-log.md) (outbox).

## Options

| Option | Mô tả | Ưu | Nhược |
|---|---|---|---|
| O1 | Scheduler trong process API, mỗi job giữ `pg_try_advisory_lock`, lấy việc bằng `FOR UPDATE SKIP LOCKED` | Không thêm hạ tầng; transaction chung với dữ liệu | Job nặng làm chậm API |
| O2 | Process worker riêng, cùng image, cùng cơ chế khóa | Cô lập tải | Thêm một service để deploy và giám sát |
| O3 | pg-boss | Có retry/cron sẵn | Thêm dependency, mô hình bảng riêng |
| O4 | BullMQ + Redis | Thông lượng cao | Thêm Redis (chờ [ADR-008](ADR-008-redis-usage.md)); queue không cùng transaction với DB |

## Decision (proposed)

Bắt đầu với **O1**, viết job sao cho có thể chạy y nguyên ở O2:

- mỗi job là một hàm idempotent nhận clock DB;
- an toàn khi chạy trùng nhờ khóa advisory và `SKIP LOCKED`;
- ghi metric lần chạy.

Không dùng broker.

## Rationale và trade-offs

Đúng đắn đến từ ràng buộc DB và idempotency, không từ hạ tầng queue. O1 rẻ nhất mà vẫn đúng. Đổi lại phải theo dõi ảnh hưởng tới p95 của API.

## Consequences

- Cần migration runner trước module thứ hai ([ADR-022](ADR-022-single-host-deployment-migrations.md)).
- Job phải có giới hạn batch và `statement_timeout`.
- Tài liệu đích "worker riêng" chuyển sang điều kiện kích hoạt.

## Risks

Job chạy trùng khi deploy chồng: khóa advisory xử lý. Process crash giữa batch: transaction rollback, lần chạy sau làm lại.

## Verification Method

- Test chạy song song hai instance job: không xử lý trùng.
- Test kill giữa batch.
- Đo p95 API khi sweeper chạy với 50.000 hold (PoC-01).

## Conditions to Revisit

Tách sang O2 khi job làm p95 API tăng có đo được, hoặc khi chạy nhiều instance API. Cân nhắc O3/O4 khi backlog vượt năng lực một process theo số đo.

## Related Documents

[architecture-overview §2a](../08-system-design/architecture-overview.md), [failure-handling](../08-system-design/failure-handling.md), [event-driven-design §9](../08-system-design/event-driven-design.md), [deployment §6](../16-devops/deployment.md).

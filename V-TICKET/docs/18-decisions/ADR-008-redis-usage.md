# ADR-008 — Phạm vi sử dụng Redis

| Trường | Giá trị |
|---|---|
| Status | Proposed (chờ PoC-01) |
| Date | 20/12/2026 |
| Nguồn | Mindmap mục "6. Tech Stack": "Redis (chờ PoC)"; mục "Mô phỏng sự cố": "Redis down" |
| Modules ảnh hưởng | MOD-04, MOD-05, MOD-14, WebSocket gateway |
| Invariants liên quan | INV-001 (Redis không được là nguồn quyết định) |

## Context

Mindmap để ngỏ Redis cho tới khi có PoC. [ADR-002](ADR-002-postgresql-seat-source-of-truth.md) (Accepted) đã chốt PostgreSQL là
nguồn sự thật trạng thái ghế, nên câu hỏi còn lại là: Redis có cần cho **tối ưu** hay không, và cho việc gì.

## Options

| Option | Advantages | Disadvantages |
|---|---|---|
| O1. Không dùng Redis (MVP) | Ít hạ tầng; rate limit in-memory, pub/sub qua `LISTEN/NOTIFY`, job queue trên PostgreSQL | Rate limit không chia sẻ giữa node; `NOTIFY` giới hạn payload 8 KB |
| O2. Redis cho dữ liệu phụ trợ: rate limit, WS pub/sub nhiều node, vị trí hàng đợi MOD-05, job queue | Hỗ trợ scale ngang (S2) | Thêm điểm lỗi (FM-03); phải có đường giảm cấp |
| O3. Redis giữ khóa/trạng thái ghế | Lọc tranh chấp nhanh | Vi phạm tinh thần ADR-002; hai nguồn sự thật |

## Decision (proposed)

O1 cho MVP một node; chuyển O2 khi PoC-01 hoặc bước scale S2 ([scalability.md](../08-system-design/scalability.md)) chứng minh cần.
**Loại bỏ O3.** Mọi dùng Redis phải có đường giảm cấp khi Redis down (FM-03 trong [failure-handling.md](../08-system-design/failure-handling.md)).

## Consequences

- Thư viện job queue phụ thuộc quyết định này (pg-boss trên PostgreSQL vs BullMQ trên Redis) — quyết định mở.
- Mô phỏng sự cố "Redis down" chỉ có ý nghĩa khi O2 được chọn.

## Validation needed

| Bằng chứng | Cách đo | Tiêu chí |
|---|---|---|
| DB có phải nút cổ chai khi mở bán? | PoC-01, so sánh có/không pre-filter Redis | Chỉ chọn O2 nếu số đo cho thấy cải thiện rõ ràng, ghi số thật |
| Giảm cấp khi Redis down | Test tắt Redis trong Docker Compose | Không lỗi đúng đắn, chỉ giảm hiệu năng |

# ADR-001 — Modular Monolith

| Trường | Giá trị |
|---|---|
| Status | **Accepted** |
| Date | Trước 20/12/2026 (ngày ghi trong mindmap không có) |
| Deciders | Chủ dự án (ghi trong mindmap gốc) |
| Nguồn | Mindmap [v-ticket.md](../mindmap/v-ticket.md) mục "5. How — Kiến trúc": "Modular Monolith (D-001)" |
| Modules ảnh hưởng | Toàn bộ MOD-01..MOD-14 |
| Invariants liên quan | INV-001, INV-004 (transaction cục bộ trong một DB) |

> **Lưu ý:** bản ghi lý do gốc của D-001 **không tồn tại**. Context, Options và Consequences dưới đây được **dựng lại**
> từ mục tiêu và rủi ro trong mindmap; cần chủ dự án xác nhận. Quyết định không thay đổi.

## Context (reconstructed)

- 20 module, 6 nhóm, phạm vi rất lớn so với nguồn lực (rủi ro **R01 phạm vi quá lớn**).
- Lõi nghiệp vụ (giữ ghế, thanh toán, phát hành vé) cần nhất quán mạnh; tách microservice sớm buộc phải xử lý giao dịch phân tán ngay từ MVP.
- Benchmark dự kiến chạy trên một máy (rủi ro **R07**).

## Options

| Option | Advantages | Disadvantages |
|---|---|---|
| O1. Monolith không ranh giới | Nhanh nhất lúc đầu | Module dính chặt, khó kiểm soát quyền ghi bảng (AP-01), khó tách sau |
| O2. **Modular Monolith** (NestJS module theo bounded context, một PostgreSQL) | Transaction cục bộ cho invariant; một lần deploy; ranh giới rõ để tách sau | Phải tự kỷ luật ranh giới (lint import); scale theo cả khối |
| O3. Microservices | Scale độc lập từng phần | Saga và broker ngay từ đầu, chi phí vận hành cao, vượt phạm vi đồ án |

## Decision (accepted)

O2 — Modular Monolith. Bounded context theo [domain-model.md §1](../08-system-design/domain-model.md#1-bounded-context-và-module); context map tại [bounded-context.md](../08-system-design/bounded-context.md).

## Consequences

- Một codebase `V-TICKET/Backend` (NestJS) với entrypoint API và worker; Frontend riêng `V-TICKET/Frontend`.
- Module giao tiếp qua service interface và domain event (outbox — [ADR-007](ADR-007-transactional-outbox-event-log.md)), không truy cập bảng của nhau.
- Lộ trình tách service chỉ khi có số đo ([scalability.md](../08-system-design/scalability.md) bước S5).

## Validation needed

| Bằng chứng | Cách đo | Tiêu chí |
|---|---|---|
| Ranh giới module được giữ | Lint rule ràng buộc import khi có code | 0 import chéo vào repository/entity của module khác |
| Một node đủ cho MVP | PoC-01 | Ghi số đo thực tế, không suy diễn |

## Ghi chú 21/12/2026 (Phase 3, không đổi quyết định)

Các chỗ ghi "NestJS" ở Options O2 và Consequences là bối cảnh lúc viết ADR. Framework thực tế là Express theo [ADR-015](ADR-015-backend-express-pg.md). Quyết định Modular Monolith giữ nguyên.

Kiểm chứng Phase 3 ([architecture-overview §2a](../08-system-design/architecture-overview.md)):
- Đồ thị phụ thuộc đồng bộ có 42 cạnh, không có chu trình.
- Hiện chạy một process Express cùng PostgreSQL. Worker riêng, Redis và broker là điều kiện kích hoạt, chưa phải thành phần đang dùng.

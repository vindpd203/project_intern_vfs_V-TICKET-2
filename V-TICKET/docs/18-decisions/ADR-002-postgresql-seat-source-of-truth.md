# ADR-002 — PostgreSQL là nguồn sự thật trạng thái ghế

| Trường | Giá trị |
|---|---|
| Status | **Accepted** |
| Date | Trước 20/12/2026 (ngày ghi trong mindmap không có) |
| Deciders | Chủ dự án (ghi trong mindmap gốc) |
| Nguồn | Mindmap [v-ticket.md](../mindmap/v-ticket.md): "Source of truth trạng thái ghế: PostgreSQL (D-002)" |
| Modules ảnh hưởng | MOD-04 (sở hữu `performance_seats`), MOD-05, MOD-15, MOD-12 |
| Invariants liên quan | INV-001, INV-002, INV-009 |

> **Lưu ý:** bản ghi lý do gốc của D-002 **không tồn tại**; phần dưới được **dựng lại**, cần chủ dự án xác nhận.

## Context (reconstructed)

Rủi ro số một của hệ thống bán vé là **bán trùng ghế (R02)**. Mục tiêu nghiên cứu "10.000 người cùng đặt một ghế" (chưa đo)
gợi ý dùng Redis cho tốc độ, nhưng hai nơi cùng giữ trạng thái ghế dễ lệch nhau khi crash, lock hết hạn hoặc mất mạng.

## Options

| Option | Advantages | Disadvantages |
|---|---|---|
| O1. **PostgreSQL** (`performance_seats`) | ACID, ràng buộc DB chặn được bán trùng; cùng transaction với hold/đơn/outbox | Tranh chấp dòng nóng; giới hạn thông lượng ghi một node |
| O2. Redis là nguồn sự thật, PostgreSQL ghi sau | Rất nhanh | Mất dữ liệu khi Redis lỗi; đồng bộ hai chiều phức tạp; khó kiểm toán |
| O3. Redis khóa + PostgreSQL ghi (hai nguồn) | Lọc tải tốt | Hai nguồn sự thật, lệch khi lỗi — vẫn cần DB làm trọng tài |

## Decision (accepted)

O1. Trạng thái `AVAILABLE/HELD/SOLD/BLOCKED` chỉ có giá trị khi đọc/ghi từ `performance_seats` trong PostgreSQL.
Redis (nếu có, [ADR-008](ADR-008-redis-usage.md)) và mọi cache chỉ được phép từ chối sớm, không được cấp ghế.

## Consequences

- Cơ chế khóa cụ thể do [ADR-012](ADR-012-seat-hold-concurrency-control.md) quyết định.
- Giảm tải ghi phải đến từ phòng chờ (MOD-05), rate limit, pre-check — xem [concurrency-strategy.md](../08-system-design/concurrency-strategy.md).
- Phân phối trạng thái tới client bằng snapshot + delta WS — [caching-strategy.md](../08-system-design/caching-strategy.md).

## Validation needed

| Bằng chứng | Cách đo | Tiêu chí |
|---|---|---|
| Không bán trùng dưới tải | PoC-01: k6 + Testcontainers, nhiều người dùng ảo cùng giữ một ghế | Đúng 1 hold thành công; 0 vi phạm INV-001 khi đối chiếu DB |
| Thông lượng đủ cho MVP | PoC-01 trên một máy, ghi cấu hình | Ghi số đo thật; nếu không đủ → xem xét ADR-008, không đổi ADR-002 |

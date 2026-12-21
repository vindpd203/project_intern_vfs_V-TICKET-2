# Business Invariants — V-TICKET 2.0

> **Invariant** là điều kiện phải **luôn đúng** với dữ liệu hệ thống, ở mọi thời điểm, với mọi role
> (kể cả Admin và Super Admin). Khác với business rule có thể cấu hình hoặc có ngoại lệ được phê duyệt,
> vi phạm invariant là **lỗi hệ thống**, phải được chặn ở tầng database và/hoặc domain.

## 1. Phân biệt các loại ràng buộc

| Loại | Định nghĩa | Có thể thay đổi? | Ví dụ | Nơi thực thi |
|---|---|---|---|---|
| Business Invariant | Luôn đúng, vi phạm = dữ liệu hỏng | Không | Một ghế không thể bán cho hai đơn | DB constraint + domain |
| Business Rule | Quy tắc nghiệp vụ, có thể có ngoại lệ được phê duyệt | Qua quy trình phê duyệt | Hoàn tiền trên ngưỡng cần Accountant duyệt | Domain service |
| Configurable Policy | Tham số nghiệp vụ có giá trị mặc định | Có, theo cấu hình | Hold TTL = 300 giây | Policy config + domain |
| Technical Constraint | Giới hạn do kỹ thuật/hạ tầng | Theo kiến trúc | Payload WebSocket ≤ 64 KB | Hạ tầng / API gateway |

## 2. Danh sách invariant

| ID | Invariant | Lý do | Enforcement Layer | Module |
|---|---|---|---|---|
| INV-001 | Tại mọi thời điểm, một `performance_seat` thuộc **tối đa một** hold đang hiệu lực (`ACTIVE`/`PAYMENT_PENDING`, kể cả hold `RECOVERY` — ghế `HELD`/`PAYMENT_PENDING`/`RECOVERY_HOLD`) **hoặc** một đơn `PAID` (ghế `SOLD`); tỷ lệ bán trùng cho phép 0% (đặc tả v2) — không đồng thời cả hai, không hai lần | Chống bán trùng ghế (rủi ro R02) | DB: cập nhật có điều kiện `WHERE status='AVAILABLE'` + unique index; Domain: kiểm tra trạng thái | BKG |
| INV-002 | Tại mọi thời điểm, mỗi ghế của suất diễn và mỗi order item có **tối đa một** vé hợp lệ (`ISSUED`, `LOCKED`, `CHECKED_IN`). Khi phát hành hoàn tất, mỗi ghế `SOLD` phải có **đúng một** vé hợp lệ khớp item. | Ghế đang chờ vé vẫn thuộc đơn, không được bán lại. Nếu thiếu vé phải xử lý theo [WF15](../07-workflows/wf15-paid-without-ticket.md), kể cả đơn 0 đồng. | Hai partial unique index chặn trùng. Outbox, inbox và R5 kiểm tra phát hành thiếu. | BKG, TKT |
| INV-003 | Mỗi `journal_entry` của sổ cái có tổng Nợ = tổng Có; posting không bao giờ bị sửa/xóa, chỉ bù trừ bằng entry đảo | Nguyên tắc kế toán kép | DB: trigger/constraint kiểm tra cân bằng; quyền chỉ INSERT | PAY |
| INV-004 | Mỗi đơn hàng có tối đa **một** payment `SUCCEEDED`; đơn tổng tiền 0 (vé miễn phí, vé mời phát hành từ ghế `RESERVED`, đơn được giảm toàn bộ) chuyển `PAID` **không** có payment (ADR-014) | Chống ghi trùng thanh toán (rủi ro R03) | DB: partial unique index `payments(order_id) WHERE status='SUCCEEDED'` + Idempotency-Key | PAY |
| INV-005 | Tổng tiền đã hoàn của một đơn ≤ tổng tiền đã thanh toán của đơn đó | Không hoàn vượt | Domain + kiểm tra trong cùng transaction với khóa dòng đơn | PAY |
| INV-006 | Một vé chỉ được check-in thành công **một lần** cho mỗi suất diễn (trừ khi chính sách re-entry được bật cho sự kiện) | Chống dùng vé nhiều lần | DB: unique `checkins(ticket_id) WHERE result='ACCEPTED'` | TKT |
| INV-007 | Một vé tại một thời điểm có **đúng một** chủ sở hữu hiện tại | Xác định quyền vào cửa, quyền bán lại | DB: `tickets.owner_user_id NOT NULL` + lịch sử `ticket_ownerships` | TKT |
| INV-008 | Phiên bản sơ đồ ghế `PUBLISHED` là bất biến | Vé đã bán tham chiếu ghế cụ thể | Domain + DB trigger chặn UPDATE | MAP |
| INV-009 | Số ghế `HELD` + `PAYMENT_PENDING` + `RECOVERY_HOLD` + `SOLD` của một hạng vé trong một suất diễn ≤ sức chứa hạng vé đó | Không bán vượt sức chứa | Hệ quả của INV-001 với ghế có số; với khu đứng dùng bộ đếm có điều kiện | BKG |
| INV-010 | Tổng tiền đơn = Σ(giá item) − Σ(giảm giá) + Σ(phí) và ≥ 0 | Tính đúng tiền | Domain (tính lại phía server, không tin client) | BKG, PRC |
| INV-011 | Ghế của vé đã xác nhận **không bị đổi** khi chưa có sự chấp nhận của khách hoặc hành động mặc định đã công bố và được phê duyệt | Tôn trọng quyền lợi khách (nguyên tắc Recovery) | Domain workflow MOD-12 | RCV, TKT |
| INV-012 | Dữ liệu mô phỏng/kiểm thử không bao giờ được ghi vào schema vận hành | Tránh làm bẩn dữ liệu thật | Schema riêng `sim`, `lab` + DB role không có quyền ghi chéo | TWN, LAB |
| INV-013 | `audit_logs` và `domain_events` là append-only | Truy vết, kiểm toán | DB role chỉ INSERT/SELECT | Shared kernel |
| INV-014 | Một đơn hàng chứa ghế của **một** suất diễn duy nhất | Đơn giản hóa hold, thanh toán, hoàn tiền | Domain + FK | BKG |
| INV-015 | Tiền trong ví mô phỏng không âm, trừ tài khoản hệ thống được phép âm theo định nghĩa sổ cái | Không chi vượt số dư | Domain + kiểm tra số dư trong transaction có khóa | PAY |

## 3. Nguyên tắc với Admin / Super Admin

- Không role nào được bỏ qua invariant. Không có API "force sell", "edit ledger", "delete audit log".
- Điều chỉnh sai sót được thực hiện bằng **giao dịch bù trừ** (compensating transaction — MOD-20) có lý do, phê duyệt và audit.
- Quyền "override" (ví dụ `booking.override`) chỉ cho phép vượt **business rule có thể cấu hình** (ví dụ vượt giới hạn 6 vé cho đoàn), không vượt invariant.

## 4. Liên kết

- Business rules tổng hợp: [business-rules.md](business-rules.md)
- Chiến lược đảm bảo nhất quán: [consistency-strategy.md](../08-system-design/consistency-strategy.md)
- Chiến lược đồng thời: [concurrency-strategy.md](../08-system-design/concurrency-strategy.md)
- Ràng buộc database: [constraints.md](../09-database/constraints.md)

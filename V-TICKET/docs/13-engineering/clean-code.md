# Clean Code — áp dụng cho V-TICKET 2.0

> 8 nguyên tắc Clean Code trong báo cáo [Day 1 §4](../../../report/Day1_18_12_2026.md) áp vào các điểm cụ thể của V-TICKET.
> Trạng thái: **hướng dẫn cho giai đoạn code** — chưa có code để đối chiếu.
> Nhắc lại: **Clean Code ⊂ Code Quality** — code đẹp chưa chắc đúng invariant. Cổng chất lượng: [code-quality.md](code-quality.md).

## 1. Tám nguyên tắc trong ngữ cảnh V-TICKET

| # | Nguyên tắc | Áp dụng cụ thể | Vi phạm điển hình cần tránh |
|---|---|---|---|
| 1 | Meaningful Naming | Dùng từ của domain: `performanceSeat`, `seatHold`, `admissionToken`, `recoveryOffer` | `seat` cho cả `map_seats` lẫn `performance_seats` → nhầm ghế thiết kế với tồn kho theo suất diễn |
| 2 | Single Responsibility | `HoldSeatsUseCase` chỉ giữ ghế; tính giá thuộc Pricing; phát vé thuộc Ticketing (nhận `booking.order.paid`) | `BookingService` vừa giữ ghế, tính giá, gọi thanh toán, sinh QR |
| 3 | DRY (kiến thức, không phải ký tự) | Quy tắc "tối đa 6 vé" đọc từ `event_policies.max_tickets` ở **một** policy; FE chỉ hiển thị giới hạn từ API | Hard-code `6` ở FE, DTO và domain |
| 4 | KISS | Giữ ghế = một `UPDATE … WHERE status='AVAILABLE'` trong transaction (ADR-012) trước khi nghĩ đến distributed lock | Thêm Redis lock + retry + fencing khi PoC-01 chưa chứng minh cần |
| 5 | YAGNI | Cả 5 phase chỉ VND, một cổng thanh toán mô phỏng, một kịch bản Recovery | Abstraction đa tiền tệ, plugin payment provider khi chưa có provider thật |
| 6 | Guard Clauses | Thứ tự kiểm tra theo [role-overview §2.4](../05-roles-permissions/role-overview.md): auth → permission → scope → state guard → invariant | `if` lồng 5 tầng trong check-in |
| 7 | Comment "tại sao" | `// payment.grace_seconds: hold PAYMENT_PENDING không bị job expire thu hồi` | `// cập nhật trạng thái` |
| 8 | Error Handling | Lỗi nghiệp vụ có mã (`BKG_HOLD_EXPIRED`), không nuốt lỗi, không lộ stack | `catch (e) {}` quanh outbox relay → mất sự kiện |

## 2. Ví dụ ngắn

**Magic number → policy có tên** (giá trị mặc định từ [domain-model §5](../08-system-design/domain-model.md)):

```ts
// ❌
if (Date.now() - hold.createdAt.getTime() > 300000) expire(hold);

// ✅ TTL lấy từ event policy, mặc định 300 giây
if (clock.now() >= hold.expiresAt) expire(hold);
```

`expiresAt` được tính **một lần** khi tạo hold từ `hold.ttl_seconds`; mọi nơi so sánh với `expiresAt`, không tự cộng lại TTL. `clock` được inject để test hết hạn không cần chờ 5 phút.

**Guard clauses cho check-in** (STAFF, INV-006):

```ts
function checkIn(staff: StaffContext, ticket: Ticket, gateId: string): CheckinResult {
  if (!staff.isAssignedTo(ticket.performanceId, gateId)) throw new NotAssignedError();     // scope
  if (ticket.status === 'CHECKED_IN') throw new TicketAlreadyCheckedInError();             // INV-006
  if (ticket.status !== 'ISSUED') throw new TicketNotValidForEntryError(ticket.status);    // LOCKED/VOIDED/REVOKED
  return ticket.markCheckedIn(gateId);
}
```

Kiểm tra trong code là lớp thứ nhất; unique index `checkins(ticket_id) WHERE result='ACCEPTED'` là lớp cuối khi hai cổng quét cùng lúc.

## 3. Code smell đặc thù V-TICKET

| Smell | Biểu hiện trong V-TICKET | Xử lý |
|---|---|---|
| Primitive obsession | `amount: number`, `seatId: string` truyền khắp nơi, lẫn `mapSeatId` và `performanceSeatId` | Type thương hiệu (`PerformanceSeatId`), `Money` dạng `bigint` VND |
| Status spaghetti | `if (order.status === 'PAID' \|\| order.status === 'PARTIALLY_REFUNDED' …)` rải rác | Bảng chuyển trạng thái một chỗ ([design-patterns §2](design-patterns.md)) |
| Shotgun surgery | Đổi TTL hold phải sửa FE countdown, job expire, DTO | FE đọc `expiresAt` từ API; job đọc từ DB |
| Feature envy | Recovery tự đọc/ghi `performance_seats` | Gọi public API của Booking (tạo hold loại `RECOVERY`) |
| God controller | `AdminController` chứa duyệt sự kiện, khóa user, cấu hình hệ thống | Tách theo context sở hữu resource |
| Wrong abstraction | Gộp "giá vé" và "phí bồi hoàn Recovery" vì cùng công thức | Giữ riêng đến lần lặp thứ ba (Rule of Three) |

## 4. Checklist tự review (bổ sung cho checklist trong báo cáo Day 1)

- [ ] Tên dùng đúng thuật ngữ [glossary](../01-overview/glossary.md), trạng thái đúng [domain-model](../08-system-design/domain-model.md).
- [ ] Không hard-code giá trị policy (TTL, max vé, ngưỡng hoàn tiền).
- [ ] Mỗi `catch` hoặc rethrow có ngữ cảnh, hoặc map sang lỗi có mã.
- [ ] Hàm thay đổi trạng thái ghế/đơn/vé có test cho chuyển không hợp lệ.
- [ ] Comment dẫn ID (INV/BR/ADR) ở chỗ code "trông thừa" nhưng bảo vệ invariant.

## 5. Liên kết

[coding-conventions](coding-conventions.md) · [solid-principles](solid-principles.md) · [code-quality](code-quality.md)

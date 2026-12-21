# ADR-017 — Vòng đời lần thử thanh toán và hold

| Trường | Giá trị |
|---|---|
| Status | Proposed |
| Date | 21/12/2026 |
| Deciders | Chủ dự án (intern), Solution Architect — chờ duyệt |
| Nguồn | Phase 3 — Technical Design & Architecture Validation ([báo cáo](../_audit/TECHNICAL-READINESS-REPORT.md)) |
| Modules ảnh hưởng | MOD-04 BKG, MOD-08 PAY |
| Invariants liên quan | INV-001, INV-004 |

## Context và Problem

PAY có hai khái niệm: `payments` (một yêu cầu thanh toán cho đơn) và `payment_attempts` (từng lần gọi provider). Hai nguồn đang mâu thuẫn (OD-P3-PAY-01):

- `08-wallet-payment/workflows.md` (WF-PAY-002) trả hold về `ACTIVE` sau **mỗi** attempt thất bại.
- BKG H4 ([state-machine](../06-modules/04-booking-engine/state-machine.md)) chỉ trả hold khi nhận `payment.payment.failed`, và event này chỉ phát khi đã hết lượt thử.

Hệ quả: nếu theo WF-PAY-002, attempt sau gọi API-BKG-022 `beginPayment` trên một hold không còn `ACTIVE`. Nếu theo BKG, hold có thể kẹt.

## Constraints

- TTL hold 5 phút đã duyệt.
- Không giữ transaction DB trong lúc gọi provider.
- Redirect từ client không được đánh dấu `PAID`.
- Provider là bản mô phỏng ([ADR-013](ADR-013-simulated-payment-provider.md)).

## Options

| Option | Mô tả | Ưu | Nhược |
|---|---|---|---|
| O1 | Mỗi attempt thất bại thì trả hold về `ACTIVE`, attempt sau gọi lại `beginPayment` | Khách thấy ghế trở về "đang giữ" | Hai lượt chuyển trạng thái ghế mỗi lần thử; dễ race với sweeper; BKG phải thêm event cho từng attempt |
| O2 | Hold giữ `PAYMENT_PENDING` qua mọi attempt của **một** payment; chỉ `payment.payment.failed` (hết lượt) hoặc `payment.payment.cancelled` (khách hủy hoặc yêu cầu hết hạn) mới trả hold | Một lần chuyển trạng thái mỗi payment; khớp BKG H4 | BKG cần consumer cho `cancelled`; hạn payment phải ≤ hạn hold cộng grace |

## Decision (proposed)

Chọn **O2**. `beginPayment` chỉ được gọi một lần cho mỗi `paymentId` (idempotent theo `paymentId`). Một attempt `FAILED` hoặc `TIMED_OUT` không đổi trạng thái ghế. `TIMED_OUT` là trạng thái không kết thúc, chờ `getStatus` hoặc đối soát. Payment kết thúc ở `FAILED`/`CANCELLED` thì PAY phát event qua outbox, BKG trả hold nếu TTL còn.

## Rationale và trade-offs

O2 giảm số chuyển trạng thái trên hàng ghế nóng và giữ một nguồn quyết định duy nhất (event kết thúc của payment). Đổi lại, khách không thể "quay lại chọn ghế" giữa các lần thử mà phải hủy payment.

## Consequences

- Sửa WF-PAY-002 trong `08-wallet-payment/workflows.md` khi ADR được duyệt.
- Thêm consumer `payment.payment.cancelled` vào BKG.
- PAY tạo dòng `payments` `PENDING` trước, rồi mới gọi `beginPayment(orderId, paymentId)`.
- H4 chỉ áp dụng khi `seat_holds.payment_id = event.paymentId`, nên event cũ hoặc trùng của payment trước bị bỏ qua.
- Reconciler BKG thêm luật: hold `PAYMENT_PENDING` mà payment không tồn tại hoặc đã kết thúc sau `payment_deadline_at` thì trả hoặc hết hạn hold.
- Checkout cần còn ≥ 15 s trên hold. `beginPayment` chỉ kiểm `decision_at < expires_at`.
- Test: ba attempt thất bại liên tiếp thì ghế vẫn `PAYMENT_PENDING`; hết lượt thì `HELD`; hold đã hết TTL thì không hồi sinh.

## Risks

Payment `PENDING` lâu hơn hold sẽ chiếm ghế. Kiểm soát bằng BR-PAY-039 `expires_at = min(hold.expires_at + grace, …)` và sweeper H5.

## Verification Method

Test tích hợp với PostgreSQL thật: chuỗi attempt FAIL/FAIL/SUCCESS, FAIL×3, cancel, timeout rồi `getStatus` SUCCEEDED; đảo thứ tự event.

## Conditions to Revisit

Khi dùng provider thật có vòng đời attempt khác, hoặc khi PO muốn cho khách đổi ghế giữa các lần thử.

## Related Documents

[PAY state-machine §11–12](../06-modules/08-wallet-payment/state-machine.md), [PAY technical-design §13](../06-modules/08-wallet-payment/technical-design.md), [BKG api-specification §6](../06-modules/04-booking-engine/api-specification.md), [ADR-013](ADR-013-simulated-payment-provider.md).

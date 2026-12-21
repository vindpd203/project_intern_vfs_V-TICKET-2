# Design Patterns — áp dụng cho V-TICKET 2.0

> Danh mục pattern, chi phí và quy trình chọn pattern: báo cáo [Day 1 §5.3–5.7](../../../report/Day1_18_12_2026.md).
> File này chỉ định **pattern nào dùng ở đâu trong V-TICKET, vì sao**, và **chỗ không dùng**.
> Trạng thái: **đề xuất thiết kế**. Câu hỏi đầu tiên luôn là: *"Giải pháp đơn giản nhất có đủ không?"*
> Cập nhật 20/12/2026 (lần 2) theo đặc tả v2: 8 trạng thái ghế, engine phê duyệt chung (MOD-01), Strategy + rule engine cho định giá động (MOD-07), Event Sourcing có giới hạn cho MOD-20, Specification cho điều kiện tư cách.

## 0. Phân loại Phase 3 (21/12/2026)

Bảng này quyết định **khi nào** áp dụng. §1–§12 mô tả **cách** áp dụng. Khi hai nơi lệch nhau, theo bảng này.

| Pattern | Phân loại | Nơi dùng | Lý do |
|---|---|---|---|
| State (dạng **bảng chuyển trạng thái**, không phải mỗi trạng thái một class) | **APPLY NOW** (Phase 2) | `performance_seats`, `seat_holds`, `orders`, `payments`, `refunds`, `tickets` | Chuyển sai trạng thái gây bán trùng, hoàn trùng. Bảng test được toàn bộ cặp trạng thái × hành động |
| Adapter | **APPLY NOW** | `PaymentGateway` + `SimulatedPaymentAdapter` (Phase 2). Đã có mẫu: `PasswordHasher` → `Argon2PasswordHasher`, `Mailer` → `ConsoleMailer` | Cô lập provider mô phỏng; test thay được kịch bản lỗi/timeout |
| Strategy (dạng **kiểu hàm**) | **APPLY NOW** cho lõi allocation | `AllocationStrategy`: baseline brute force và greedy phải cùng hợp đồng ngay từ PoC-04 | Có hai hiện thực ngay từ đầu để benchmark. Recovery, giá động, phân phối công bằng: APPLY WHEN NEEDED (Phase 4–5) |
| Observer qua outbox | **APPLY NOW** từ luồng `booking.order.paid` → TKT (Phase 2) | Kernel `outbox_messages` + relay in-process | Phát vé không được mất khi process chết sau commit. Email của MOD-01 tạm gửi trực tiếp sau commit (shortcut đã ghi trong code) |
| Facade (checkout) | **NOT RECOMMENDED** dưới dạng lớp riêng | Use case `ConfirmCheckout` của BKG đã là điểm vào duy nhất | Thêm lớp `CheckoutFacade` không tạo giá trị. Xem §7 bản đã sửa |
| Chain of Responsibility (validation) | **NOT RECOMMENDED** tự dựng | Chuỗi middleware Express (xác thực → quyền → scope → idempotency) và schema Zod đã là chuỗi xử lý | Một framework chain riêng chỉ lặp lại thứ Express có sẵn. Guard nghiệp vụ nằm trong use case |
| Command | **APPLY WHEN NEEDED** | Undo/redo Seat Map Studio phía frontend, khi làm FEAT-MAP-017 | Backend không dùng command bus (§12) |
| Factory | Đã có dạng **hàm factory**, không thêm | `createIdentityModule(deps)`, `createUseCases(deps)` ([index.ts](../../Backend/src/modules/identity/index.ts)) | Abstract Factory: NOT RECOMMENDED. Composition root ở `main.ts` đã đủ |
| Builder | **APPLY WHEN NEEDED**, chỉ trong test | Dựng suất diễn nhiều ghế cho test và benchmark | Không dùng trong code sản phẩm |
| Decorator | **APPLY WHEN NEEDED** | Retry, timeout, metrics quanh `PaymentGateway` khi có metrics | Chưa có hạ tầng metrics để cần |

### Trước / sau cho các mục APPLY NOW

**State, dạng bảng.** Trước: nhánh `if` rải trong use case, dễ quên một trạng thái.

```ts
// trước
if (order.status === 'PENDING_PAYMENT' || order.status === 'PAID') order.status = 'REFUNDED';
```

Sau: một bảng trong `booking/domain/`, mọi chuyển đổi đi qua một hàm. DB vẫn chặn lần cuối bằng `UPDATE … WHERE status = :from`.

```ts
// sau
const ORDER_TRANSITIONS = {
  pay:       { from: ['PENDING_PAYMENT'], to: 'PAID' },
  refundAll: { from: ['PAID', 'PARTIALLY_REFUNDED'], to: 'REFUNDED' },
} as const;
export function nextOrderStatus(current: OrderStatus, action: OrderAction): OrderStatus {
  const t = ORDER_TRANSITIONS[action];
  if (!t.from.includes(current)) throw new DomainError('BKG_INVALID_STATE_TRANSITION', 409, …);
  return t.to;
}
```

**Adapter.** Trước: use case gọi thẳng provider.

```ts
// trước
const res = await fetch(`${SIM_URL}/charge`, { body: JSON.stringify({ amount }) });
```

Sau: port ở `payment/application/ports`, adapter ở `payment/infrastructure`, dựng ở `main.ts` như `Argon2PasswordHasher`.

```ts
// sau
export interface PaymentGateway {
  charge(paymentId: string, amountVnd: bigint, idempotencyKey: string): Promise<ChargeResult>;
  refund(refundId: string, amountVnd: bigint, idempotencyKey: string): Promise<RefundResult>;
}
// main.ts: createPaymentModule({ gateway: new SimulatedPaymentAdapter(scenarioConfig), … })
```

**Strategy, dạng kiểu hàm.** Trước: `switch (mode)` trong use case giữ ghế. Sau: lõi thuần trả hàm cùng kiểu, caller truyền snapshot vào.

```ts
// sau
export type AllocationStrategy = (snapshot: SeatSnapshot, req: AllocationRequest, seed: number) => AllocationResult;
export const strategies: Record<AllocationMode, AllocationStrategy> = { BRUTE_FORCE: bruteForce, GREEDY: greedy };
// contract test chung: chạy mọi strategy trên cùng bộ input, kiểm không trả ghế ngoài input, không trả ghế không AVAILABLE
```

**Observer qua outbox.** Trước: gọi thẳng module khác sau commit. Process chết giữa hai lệnh thì mất vé.

```ts
// trước
await tx.commit(); await ticketing.issueFor(orderId);
```

Sau: ghi event cùng transaction. Relay gọi handler idempotent của TKT.

```ts
// sau
await uow.transaction(async (r) => {
  await r.orders.markPaid(orderId);
  await r.outbox.add('booking.order.paid', { orderId });
});
// relay: TKT.onOrderPaid(event) bỏ qua nếu event_id đã có trong processed_events
```

## 1. Tổng hợp

| # | Pattern | Nơi áp dụng | Module | Vấn đề được giải quyết | Mức |
|---|---|---|---|---|---|
| 1 | State (bảng chuyển trạng thái) | `performance_seats` (8 trạng thái), `seat_holds`, `orders`, `tickets`, `refunds`, `recovery_plans`, `approval_requests`, `pricing_policies`, `notification_deliveries` | BKG, PAY, TKT, RCV, ACC, PRC, OPS | Chuyển trạng thái sai = bán trùng, hoàn trùng, áp dụng chính sách chưa duyệt | Bắt buộc |
| 2 | Strategy (+ rule engine khai báo cho giá) | 8 chế độ chọn ghế, thuật toán allocation, chiến lược Recovery, chiến lược định giá động, chiến lược phân phối công bằng | SSA, GSO, RCV, PRC, FAE | Nhiều thuật toán/chính sách thay thế nhau, cần so sánh benchmark | Bắt buộc |
| 3 | Command (+ Composite cho thao tác hàng loạt) | Undo/redo trong Seat Map Studio (FEAT-MAP-017) | MAP (FE) | Thao tác thiết kế sơ đồ cần hoàn tác, đồng bộ theo revision với server | Bắt buộc với Studio |
| 4 | Observer / Domain Events | `booking.order.paid` → phát vé, thông báo, analytics | Toàn hệ thống | Một thay đổi báo nhiều context mà không gọi chéo | Bắt buộc |
| 5 | Adapter | Cổng thanh toán mô phỏng | PAY | Cô lập định dạng provider khỏi domain | Bắt buộc |
| 6 | Facade | Checkout | BKG | Client không phải điều phối hold, giá, đơn | Không tạo lớp riêng, dùng use case `ConfirmCheckout` (§0, §7) |
| 7 | Transactional Outbox + Saga | Checkout, thanh toán trễ, đã trả tiền chưa có vé, chuyển nhượng có phí, hoàn tiền hàng loạt, thực thi Recovery, giao dịch bù trừ | BKG, PAY, TKT, RCV, TTM | Nhất quán giữa ghi DB và phát sự kiện; bù trừ khi bước sau lỗi | Bắt buộc (ADR-007) |
| 8 | Repository (qua pg) | Aggregate có invariant | BKG, PAY, TKT, RCV | Domain test được không cần DB | Có chọn lọc |
| 9 | Decorator | Retry/timeout/metrics quanh `PaymentGateway`, đo latency allocation | PAY, SSA | Thêm hành vi không sửa adapter | Khi cần |
| 10 | Builder (test data) | Dựng `performance` 50.000 ghế cho test/simulation | LAB, TWN | Fixture nhiều tham số | Chỉ trong test |
| 11 | Specification | Điều kiện tư cách: promotion/voucher, đợt mở bán (presale, member), quyền mua thành viên, giới hạn mua | PRC, WRM, FAE | Điều kiện kết hợp (AND/OR/NOT) dùng lại ở nhiều nơi, giải thích được lý do từ chối | Khuyến nghị |
| 12 | Event Sourcing có giới hạn (snapshot + replay) | Tái dựng trạng thái tại thời điểm, replay, so sánh trạng thái | TTM (đọc `domain_events`) | Truy vết, điều tra, mô phỏng lại mà không biến event log thành nguồn sự thật | Chỉ MOD-20 (Phase 5) |

## 2. State — bảng chuyển trạng thái

Theo gợi ý trong báo cáo Day 1: dùng **bảng chuyển trạng thái** trước, chỉ nâng lên State pattern đầy đủ (mỗi trạng thái một class) khi hành vi trong từng trạng thái khác nhau đáng kể. Trạng thái chuẩn: [domain-model §3](../08-system-design/domain-model.md).

| Aggregate | Hành động → trạng thái đích (từ domain-model) | Guard bổ sung trong code | Lớp cuối ở DB |
|---|---|---|---|
| Performance Seat (8 trạng thái) | `hold`: AVAILABLE→HELD; `release/expire`: HELD→AVAILABLE; `startPayment`: HELD→PAYMENT_PENDING; `paymentFailed`: PAYMENT_PENDING→HELD (còn TTL); `graceExpired`: PAYMENT_PENDING→AVAILABLE; `pay`: PAYMENT_PENDING→SOLD; `confirmZeroTotal`: HELD→SOLD (đơn 0 đồng); `refundReturn`: SOLD→AVAILABLE; `refundWithhold`/`incidentBlock`: SOLD→BLOCKED; `block/maintain/reserve` và ngược lại: AVAILABLE↔BLOCKED/MAINTENANCE/RESERVED; `issueInvitation`: RESERVED→SOLD; `recoveryHold`: AVAILABLE→RECOVERY_HOLD; `recoveryAccept`: RECOVERY_HOLD→SOLD; `recoveryRelease`: RECOVERY_HOLD→AVAILABLE | `hold_id` khớp hold đang convert; `block_reason`/`reserved_for` bắt buộc theo trạng thái; `version` tăng | `UPDATE … WHERE status='AVAILABLE'` (INV-001) |
| Seat Hold | `submitPayment`: ACTIVE→PAYMENT_PENDING; `convert`: PAYMENT_PENDING→CONVERTED; `release`: ACTIVE→RELEASED; `expire`: ACTIVE/PAYMENT_PENDING→EXPIRED; `paymentFailed`: PAYMENT_PENDING→ACTIVE (còn TTL) | `now < expires_at` (+ `payment.grace_seconds` khi PAYMENT_PENDING) | Cập nhật có điều kiện theo `status` |
| Order | `pay`: PENDING_PAYMENT→PAID; `cancel`→CANCELLED; `expire`→EXPIRED; `refundPartial`: PAID→PARTIALLY_REFUNDED; `refundAll`: PAID/PARTIALLY_REFUNDED→REFUNDED | INV-005, INV-014 | Partial unique `payments(order_id) WHERE status='SUCCEEDED'` (INV-004) |
| Ticket | `checkIn`: ISSUED→CHECKED_IN; `lock/unlock`: ISSUED↔LOCKED (`lock_reason` ∈ `RESALE`, `TRANSFER`, `RECOVERY`); `void`: ISSUED/LOCKED→VOIDED (có vé thay thế); `revoke`: ISSUED/LOCKED→REVOKED | Staff được phân công; chính sách re-entry | Unique `checkins(ticket_id) WHERE result='ACCEPTED'` (INV-006) |
| Approval Request (MOD-01) | `request` → `PENDING`; `approve` từng cấp (một hoặc hai cấp) → `APPROVED`; `reject` → `REJECTED`; `cancel` → `CANCELLED`; hết hạn → `EXPIRED` ([state-machine MOD-01 §9](../06-modules/01-account-identity/state-machine.md)) | Người duyệt ≠ người yêu cầu (SoD) cho mọi `subject_type`; module nghiệp vụ chỉ đổi trạng thái đối tượng của mình khi nhận `identity.approval.approved`/`rejected` | Cập nhật có điều kiện theo `status` của bước |

Quy tắc:
- Bảng chuyển trạng thái nằm trong `domain/` của context sở hữu, là **nơi duy nhất** quyết định chuyển hợp lệ; chuyển không có trong bảng ném lỗi có mã (`BKG_INVALID_STATE_TRANSITION`).
- Bảng này được test toàn bộ (mọi cặp trạng thái × hành động) — [unit-testing §3](../14-testing/unit-testing.md).
- State machine chi tiết (actor, side effect): `state-machine.md` của từng module.

## 3. Strategy

| Điểm biến thiên | Interface (dạng hàm) | Các implementation | Chọn lúc chạy bởi |
|---|---|---|---|
| Tìm k ghế liền nhau (MOD-06) | `(seats, request, weights) => AllocationResult` | Brute force (baseline), Greedy, Sliding window + prefix sum, Local search | Cấu hình + **timeout → fallback greedy** (mindmap) |
| Phân bổ nhiều nhóm (MOD-15) | `(groups, inventory) => BatchAllocation` | Greedy tuần tự, Local search; ILP OR-Tools chỉ để đối chiếu offline | Kích thước bài toán |
| Chiến lược Recovery (MOD-12) | `(affected, candidates) => RecoveryOption` | Minimize Cost, Maximize Satisfaction, Maximize Reallocated, Minimize Group Separation, Balanced; thuật toán bên dưới: greedy theo nhóm, Hungarian, Min-Cost Max-Flow | Operator chọn khi lập phương án, so sánh cạnh nhau |
| Tiêu chí chấm điểm ghế (MOD-06/15) | `(seat, ctx) => score ∈ [0,1]` | Distance, Viewing Angle, Adjacency, Price, Fragmentation, Accessibility | Trọng số trong `recommendation_profiles` |
| Quy tắc giá tĩnh (lát cắt MOD-07 dùng từ Phase 2) | `(item, ctx) => PriceAdjustment` | Giá theo hạng vé, theo đợt mở bán, voucher %, voucher số tiền | `price_rules` theo thứ tự ưu tiên đã công bố |
| Định giá động (MOD-07, Phase 4, FEAT-PRC-017) | `PricingStrategy` theo loại (`SALES_VELOCITY`, `TIME_TO_EVENT`, `OCCUPANCY`, `REMAINING_SEATS`, `ZONE_DEMAND`, `SLOW_ZONE_DISCOUNT`) + **rule engine khai báo** trong `pricing_policies.strategies` (jsonb, validate Zod) | Một strategy mỗi loại; giới hạn tăng giá và khoảng cách thay đổi áp sau cùng | Chính sách `ACTIVE` đã duyệt qua MOD-01 (FEAT-PRC-026) — [technical-design MOD-07](../06-modules/07-dynamic-pricing/technical-design.md) |
| Chế độ chọn ghế (MOD-06) | `(seats, request) => AllocationResult` | 8 chế độ do MOD-06 định nghĩa | `allocation_policies.enabled_modes` — [11-algorithms/seat-selection](../11-algorithms/seat-selection.md) |
| Chiến lược phân phối (MOD-16) | `(entries, policy, seed) => ordering` | FIFO, Lottery, Weighted Lottery, Time Window, Priority Queue, Quota, Hybrid | `access_policies`; Weighted Lottery và Hybrid bật ở Phase 5 |

Ràng buộc chung (LSP): mọi strategy **thuần, tất định với cùng input + seed**, không truy cập DB, cùng hợp đồng kết quả — để Simulation (MOD-19) và Benchmark (MOD-13) chạy lại được. Chi tiết thuật toán: [11-algorithms](../11-algorithms/algorithm-overview.md).

## 4. Command — undo/redo trong Seat Map Studio

- Mỗi thao tác thiết kế (`AddRow`, `MoveSection`, `RenumberSeats`, `SetViewRestriction`, `DeleteElements`) là một object `Command { apply(state), invert(): Command, merge?(next) }` lưu trong hai stack undo/redo giới hạn của store Zustand (giới hạn theo BR-MAP-016). Thuật toán đầy đủ: [algorithms MOD-03 §6](../06-modules/03-seat-map-engine/algorithms.md).
- Undo **không** xóa lịch sử phía server: client gửi lệnh nghịch đảo như một lệnh mới theo `baseRevision`; server trả `MAP_REVISION_CONFLICT` (409) khi revision lệch → xóa hai stack và tải lại bản nháp.
- Lệnh nghịch đảo mang đủ dữ liệu cũ (lệnh xóa lưu cả `seat_key` để khôi phục đúng — BR-MAP-012). Thao tác hàng loạt (tạo 2.000 ghế một lần) là **một** command Composite để undo một bước.
- Ghế che khuất tầm nhìn là thuộc tính `map_seats.view_restriction`, không phải trạng thái ghế ([spec-v2-mapping §3.1](../04-requirements/spec-v2-mapping.md)) — vì vậy lệnh tên `SetViewRestriction`, không phải `MarkObstructed`.
- Chỉ áp dụng cho `seat_map_versions` ở `DRAFT`; publish xóa lịch sử undo vì version `PUBLISHED` bất biến (INV-008).
- Không dùng Command bus ở backend: server chỉ lưu chuỗi lệnh thành revision của bản nháp.

## 5. Observer — Domain Events

- Publisher ghi event vào `outbox_messages` trong transaction nghiệp vụ; relay đọc outbox và gọi handler đăng ký (in-process trong modular monolith).
- Chỉ dùng tên event trong danh mục chuẩn ([domain-events](../10-api/domain-events.md)), ví dụ: `booking.order.paid` → Ticketing phát vé (`ticket.ticket.issued`), Payment không cần biết Ticketing tồn tại.
- Handler phải **idempotent** (lưu `event_id` đã xử lý) vì relay giao ít nhất một lần.
- Không dùng event cho việc cần kết quả đồng bộ (ví dụ Booking cần giá từ Pricing → gọi trực tiếp public API).

## 6. Adapter — cổng thanh toán mô phỏng (ADR-013)

| Thành phần | Vai trò |
|---|---|
| Port `PaymentGateway` | `charge(paymentId, amountVnd, idempotencyKey)`, `refund(...)`, `getStatus(paymentId)` |
| `SimulatedPaymentAdapter` | Mô phỏng thành công/thất bại/timeout/callback trễ theo cấu hình kịch bản (phục vụ test R03 và failure simulation) |
| Callback/webhook mô phỏng | Chuyển thành lệnh nội bộ `confirmPayment`, kiểm chữ ký, xử lý idempotent |

Provider thật (ngoài phạm vi dự án) chỉ cần adapter mới; domain Payment không đổi. Xem [ADR-013](../18-decisions/ADR-013-simulated-payment-provider.md).

## 7. Facade — Checkout

> **Sửa Phase 3 (21/12/2026):** bản trước để Facade gọi Payment tạo payment và chuyển hold sang `PAYMENT_PENDING` ngay lúc checkout. Như vậy có cạnh BKG → PAY sync, cùng với PAY → BKG tạo thành chu trình, vi phạm [L-01](../06-modules/module-dependencies.md). Nó cũng lệch API-BKG-029. Không tạo lớp `CheckoutFacade` riêng (§0).

Use case `ConfirmCheckout` của BKG (API-BKG-029) là điểm vào duy nhất cho controller:

1. Kiểm hold `ACTIVE`, thuộc người gọi, còn đủ thời gian.
2. Gọi Pricing khóa giá trong cùng TX (INV-010). Lỗi khóa giá thì rollback, không dùng giá cũ.
3. Tạo hoặc xác nhận `order` `PENDING_PAYMENT`. Trả `nextAction: PAYMENT` (đơn 0 đồng: chuyển `PAID` luôn).

Sau đó client gọi PAY (API-PAY-004). PAY đọc đơn qua public API của BKG và gọi `beginPayment` (API-BKG-022) (hold → `PAYMENT_PENDING`), rồi mới tạo `payment` `PENDING`. BKG không gọi PAY. Use case **không** chứa luật của Pricing hay Payment, chỉ điều phối. Luồng: [WF-GEN-012](../07-workflows/wf12-order-voucher.md).

## 8. Transactional Outbox + Saga

| Saga | Bước | Bù trừ khi lỗi |
|---|---|---|
| Checkout ([WF-GEN-012](../07-workflows/wf12-order-voucher.md), [WF-GEN-013](../07-workflows/wf13-payment-ticket-issuance.md)) | hold `ACTIVE` (ghế `HELD`) → order → hold `PAYMENT_PENDING` (ghế `PAYMENT_PENDING`) → payment `SUCCEEDED` → order `PAID` + ghế `SOLD` + hold `CONVERTED` → (event) phát vé. Đơn 0 đồng: `PENDING_PAYMENT → PAID` không có payment | Payment `FAILED`: hold về `ACTIVE` (ghế `HELD`) nếu còn TTL, ngược lại `EXPIRED` và order `EXPIRED` |
| Thanh toán trễ sau khi hold hết hạn ([WF-GEN-014](../07-workflows/wf14-late-payment-after-hold-expiry.md)) | Callback `SUCCEEDED` đến sau TTL + `payment.grace_seconds` (đơn đã `EXPIRED`) → PAY ghi nhận tiền; BKG **không** chuyển `PAID`, không đụng ghế | Luôn hoàn tiền tự động `LATE_PAYMENT`, không qua ngưỡng duyệt; không bao giờ giành lại ghế (INV-001) — rủi ro R03 |
| Đã trả tiền nhưng chưa có vé ([WF-GEN-015](../07-workflows/wf15-paid-without-ticket.md)) | `booking.order.paid` → phát vé; job đối soát phát hiện payment không gắn vé → `payment.payment.orphaned` | Phát vé lại idempotent (MOD-09); không được thì hoàn tiền; MOD-20 đề xuất bù trừ `ttm.compensation.proposed` (Phase 5) |
| Chuyển nhượng có phí ([WF-GEN-017](../07-workflows/wf17-ticket-transfer.md)) | Người gửi yêu cầu → vé `LOCKED/TRANSFER` + giữ phí bằng `wallet_holds` (MOD-08) → người nhận chấp nhận → thu phí, vé cũ `VOIDED`, vé mới `ISSUED` | Từ chối/hết hạn: giải phóng `wallet_holds`, vé về `ISSUED` |
| Hoàn tiền hàng loạt (hủy sự kiện, mục tiêu nghiên cứu 10.000 giao dịch) | `refund_batches` → từng `refunds` → ghi sổ cái → vé `REVOKED` | Refund `FAILED` → retry có giới hạn → hàng đợi xử lý thủ công cho Accountant |
| Thực thi Recovery | Plan `APPROVED` (qua `approval_requests` MOD-01) → hold `RECOVERY` ghế thay thế (ghế `RECOVERY_HOLD`) → gửi offer → khách chấp nhận → vé cũ `VOIDED`, vé mới `ISSUED`; từ chối/hết hạn → hoàn tiền mặc định | Lỗi giữa chừng: plan `FAILED`, giải phóng hold `RECOVERY`, vé cũ giữ nguyên (INV-011) |

- Orchestration (một use case điều phối) cho saga trong cùng monolith; choreography qua event chỉ cho bước hậu kỳ (phát vé, thông báo).
- Mỗi bước có trạng thái lưu DB — worker chết giữa chừng vẫn tiếp tục được ([failure-simulation](../14-testing/failure-simulation.md)).

## 9. Repository qua pg

- **Dùng** cho aggregate có invariant: `SeatInventoryRepository.tryHold(performanceId, seatIds, holdId, tx)` trả số dòng cập nhật — đúng bằng số ghế yêu cầu thì thành công, ngược lại rollback.
- Chỉ định nghĩa thao tác mà use case cần trên port của aggregate. Không tạo repository CRUD chung cho mọi bảng.
- Repository trả domain object hoặc DTO đọc; không trả dòng SQL ra ngoài context.

## 10. Specification — điều kiện tư cách

- Mỗi điều kiện là một predicate thuần `isSatisfiedBy(ctx) → { ok, reasonCode }`, kết hợp bằng `and/or/not`; `reasonCode` trả về cho client để giải thích lý do bị từ chối thay vì lỗi chung.
- Nơi dùng: điều kiện promotion/voucher (thời gian, tier, hạng, số vé — [technical-design MOD-07](../06-modules/07-dynamic-pricing/technical-design.md)); tư cách vào hàng đợi theo đợt mở bán (`EligibilityChecker` của MOD-05, lỗi `WRM_NOT_ELIGIBLE` — [technical-design MOD-05](../06-modules/05-virtual-waiting-room/technical-design.md)); quyền mua thành viên và giới hạn mua (FEAT-FAE-012, FEAT-FAE-014).
- Specification chỉ **kiểm tra**; ghi nhận lượt dùng (voucher, hạn mức mua) vẫn là cập nhật có điều kiện trong transaction của module sở hữu (`pricing_usage_counters` của MOD-07; hạn mức của MOD-16).
- Không dựng cây Specification cho điều kiện chỉ có một mệnh đề — một hàm kiểm tra là đủ.

## 11. Event Sourcing có giới hạn — snapshot và replay (MOD-20)

| Thành phần | Cách làm | Tham chiếu |
|---|---|---|
| Nguồn | `domain_events` (append-only, shared kernel), có `schema_version` | ADR-007 |
| Snapshot | Tự động mỗi `ttm.snapshot_every_n_events` = 500 event/aggregate; snapshot là **cache**, xóa/tạo lại được | BR-TTM-012, FEAT-TTM-003 |
| Tái dựng | Snapshot gần nhất + áp các event sau đó bằng projector có phiên bản; tất định: cùng (aggregate, sequence, projectorVersion) → cùng `stateHash` | BR-TTM-011, FEAT-TTM-004 |
| Upcaster | Event cũ được nâng version theo chuỗi upcaster (kể cả giá trị trạng thái ghế cũ → 8 trạng thái chuẩn); thiếu upcaster → phiên `FAILED` | BR-TTM-017, BR-TTM-021 |
| Replay | Chạy lại chuỗi event trong môi trường cô lập, **không** ghi vào bảng vận hành | FEAT-TTM-006, FEAT-TTM-016 |

Đây không phải Event Sourcing của aggregate vận hành: bảng vẫn là nguồn sự thật (ADR-002); MOD-20 chỉ đọc log để điều tra và đề xuất giao dịch bù trừ (`ttm.compensation.proposed`), việc bù trừ thực hiện qua module sở hữu sau phê duyệt MOD-01.

## 12. Khi KHÔNG dùng pattern

| Không dùng | Ở đâu | Lý do |
|---|---|---|
| Abstract Factory, Service Factory | Mọi nơi (Phase 1–5) | Composition root đã giải quyết khởi tạo |
| CQRS tách DB đọc/ghi | Phase 1–4 | Một PostgreSQL đủ; đọc nặng (sơ đồ ghế đã publish) giải bằng cache khi có số đo |
| Event Sourcing toàn phần | Booking, Payment | `domain_events` là log append-only để truy vết/replay (MOD-20, §11), **không** phải nguồn tái tạo trạng thái vận hành; nguồn sự thật vẫn là bảng (ADR-002) |
| Command bus / Mediator | Backend | Controller gọi use case trực tiếp là đủ |
| Strategy cho quy tắc chỉ có một biến thể | Ví dụ `order.max_tickets` | Một policy đọc cấu hình là đủ |
| Microservice cho Allocation | Phase 1–5 | Thư viện thuần trong monolith (ADR-001, ADR-009) |
| Redis distributed lock | Trước PoC-01 | Premature optimization: Measure → Bottleneck → Design → Benchmark → Verify |

## 13. Liên kết

[solid-principles](solid-principles.md) · [error-handling](error-handling.md) · [event-driven-design](../08-system-design/event-driven-design.md) · [concurrency-strategy](../08-system-design/concurrency-strategy.md)

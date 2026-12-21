# SOLID Principles — áp dụng cho V-TICKET 2.0

> Định nghĩa SOLID và dấu hiệu vi phạm tổng quát: báo cáo [Day 1 §5.2](../../../report/Day1_18_12_2026.md).
> File này chỉ ra **chỗ cụ thể** trong V-TICKET mỗi nguyên tắc đáng tiền, và chỗ không nên cố áp dụng.
> Trạng thái: **đề xuất thiết kế**.

## 1. Bảng áp dụng

| | Nguyên tắc | Nơi áp dụng trong V-TICKET | Vi phạm cần tránh | Kiểm chứng |
|---|---|---|---|---|
| **S** | Single Responsibility — một lý do để thay đổi | Booking giữ ghế/đơn; Pricing tính tiền (INV-010); Payment ghi sổ cái; Ticketing phát vé. Mỗi context là một module độc lập | `CheckoutService` tự tính giảm giá, ghi `journal_entries`, sinh QR → đổi chính sách voucher phải sửa code thanh toán | Review: một PR đổi chính sách giá không chạm `modules/payment` |
| **O** | Open/Closed | Chiến lược Recovery (Minimize Cost, Maximize Satisfaction, Maximize Reallocated, Minimize Group Separation, Balanced) và tiêu chí chấm điểm ghế (Distance, Viewing Angle, Adjacency, Price, Fragmentation, Accessibility) là các implementation cùng interface | Thêm chiến lược mới = thêm nhánh `switch` trong `RecoveryPlanner` | Thêm chiến lược chỉ thêm file + đăng ký, test cũ không đổi |
| **L** | Liskov Substitution | Mọi `AllocationStrategy` phải tôn trọng cùng hợp đồng: không trả ghế ngoài input, không trả ghế không `AVAILABLE`, trả đúng `k` ghế hoặc kết quả rỗng có lý do; `PaymentGateway` mô phỏng và (tương lai) thật cùng ngữ nghĩa idempotent | Greedy fallback trả `k-1` ghế "gần đủ" trong khi ILP trả rỗng → caller xử lý sai | **Contract test** chạy chung cho mọi strategy ([unit-testing §4](../14-testing/unit-testing.md)) |
| **I** | Interface Segregation | Booking chỉ cần `PriceQuote quote(items)` từ Pricing; Staff app chỉ cần `verify/checkIn` từ Ticketing | Một `TicketingService` 25 method được inject vào Recovery chỉ để gọi `reissue` | Public API (`index.ts`) mỗi context tách theo consumer |
| **D** | Dependency Inversion | Use case phụ thuộc port: `SeatInventoryRepository`, `PaymentGateway`, `Clock`, `IdGenerator`, `EventPublisher` (ghi outbox); Composition root inject implementation | `HoldSeatsUseCase` gọi `new Pool()` hoặc `Date.now()` trực tiếp → không test được hết hạn hold, không test được race | Unit test domain chạy không cần DB, không cần Express |

## 2. DIP trong luồng giữ ghế (minh họa)

```mermaid
flowchart LR
    C["HoldsController (api)"] --> U["HoldSeatsUseCase (application)"]
    U --> P1["SeatInventoryRepository (port)"]
    U --> P2["EventPublisher (port)"]
    U --> P3["Clock (port)"]
    I1["PgSeatInventoryRepository (infrastructure)"] -.implements.-> P1
    I2["OutboxEventPublisher (infrastructure)"] -.implements.-> P2
    I3["SystemClock / FakeClock"] -.implements.-> P3
```

`OutboxEventPublisher` ghi `outbox_messages` **trong cùng transaction** với `UPDATE performance_seats` — DIP không được làm mất ranh giới transaction: port nhận `tx` hoặc chạy trong unit-of-work do use case mở ([design-patterns §8](design-patterns.md)).

## 3. Khi KHÔNG cố áp dụng SOLID

| Tình huống | Lý do | Cách làm |
|---|---|---|
| CRUD đơn giản | Tránh lớp trung gian không có trách nhiệm | Route gọi use case ngắn, persistence qua port |
| Chỉ có **một** implementation và không cần fake trong test | Interface thừa = thêm một file phải đồng bộ | Dùng class cụ thể; tách interface khi có implementation thứ hai hoặc khi test cần |
| Thuật toán allocation | Là hàm thuần nhận dữ liệu, trả kết quả — không cần class/DI | Export function; Strategy chỉ là kiểu hàm `(input) => result` |
| Báo cáo Analytics đọc tổng hợp | Truy vấn SQL/view là cách rõ nhất | Repository đọc trả DTO, không dựng domain object |

Nguyên tắc chung (từ báo cáo Day 1): SOLID là công cụ kiểm soát **chi phí thay đổi**, không phải mục tiêu. Chỉ áp dụng ở nơi đã biết sẽ thay đổi (chiến lược, cổng thanh toán, nguồn thời gian) hoặc cần test cô lập (invariant).

## 4. Đối chiếu với code MOD-01 (Phase 3, 21/12/2026)

Đường dẫn tương đối từ `V-TICKET/Backend/src/modules/identity/`.

| | Quan sát (bằng chứng) | Đánh giá | Hành động |
|---|---|---|---|
| **S** | Use case gom theo nhóm: `RegistrationUseCases`, `AuthenticationUseCases` (login, refresh, logout, authenticate), `PasswordUseCases`, `AccountUseCases` (`application/use-cases/`). `UserRepository` phục vụ 4 bảng `users`, `user_credentials`, `role_assignments`, `login_history` với 12 method (`application/ports/user.repository.ts:19-37`) | Đạt. Gom theo nhóm đúng ADR-016. `UserRepository` đang lớn dần | Tách `LoginHistoryRepository` khi thêm thiết bị, GeoIP (FEAT-ACC) |
| **O** | Chưa có điểm biến thiên nào cần mở rộng | Không áp dụng. Đúng theo §3 | — |
| **L** | Mỗi port có đúng một hiện thực production. Hợp đồng ghi bằng comment (`null` nếu sai chữ ký, `false` nếu lệch version) ở `application/ports/security.ts`, `user.repository.ts` | Chưa kiểm chứng được vì chưa có hiện thực thứ hai | Khi có `PaymentGateway` mô phỏng, viết contract test chung cho port |
| **I** | `IdentityDeps` (`application/ports/index.ts:26-33`) được truyền nguyên khối vào mọi lớp use case. `AccountUseCases` không dùng `hasher`, `tokens`, `mailer`, `appUrl` | Vi phạm nhẹ, chấp nhận ở quy mô 4 lớp use case | Truyền deps hẹp khi một module có hơn khoảng 6 phụ thuộc |
| **D** | `domain/` và `application/` không import `express`, `pg`, `argon2`, `jsonwebtoken`, `zod`. Chỉ có `node:crypto` (`application/secure-token.ts:1`, `authentication.ts:1`), đúng ngoại lệ ADR-016. Adapter được dựng ở `src/main.ts:11-20` | Đạt về hướng phụ thuộc | Thêm lint import khi có module thứ hai |
| **D (lợi ích thực tế)** | Test dựng module với Pg, Argon2, JWT thật; chỉ thay `Mailer` bằng `CapturingMailer` (`test/helpers.ts`). Không có bản giả repository | Port repository chưa được dùng để test cô lập. Theo §3 dòng "chỉ có một implementation", đây là chi phí chưa thu hồi | Giữ cho MOD-01 (đã viết). Module mới chỉ thêm port repository khi có unit test dùng bản giả ([architecture-overview §2b](../08-system-design/architecture-overview.md)) |
| Luật nằm ở hạ tầng | Đếm lần đăng nhập sai và khóa tạm nằm trong SQL (`infrastructure/persistence/pg-user.repository.ts:111-132`), tham số lấy từ `domain/identity-policy.ts`. Mọi so sánh thời gian dùng `now()` của PostgreSQL | Chấp nhận: cần nguyên tử dưới `FOR UPDATE`, và DB là đồng hồ duy nhất. Hệ quả: luật này chỉ test được qua DB | Ghi rõ trong test-cases MOD-01 là test tích hợp |

**Đồng hồ.** Bảng §1 dòng D nêu port `Clock` cho hết hạn hold. Đối chiếu [concurrency-strategy](../08-system-design/concurrency-strategy.md): quyết định hết hạn hold dùng `clock_timestamp()` của PostgreSQL trong transaction. Vậy `Clock` port chỉ dùng cho phần thuần (lõi allocation, tính hiển thị). Không dùng đồng hồ của process để quyết định hold còn hạn.

## 5. Liên kết

[design-patterns](design-patterns.md) · [clean-code](clean-code.md) · [technical-design của Booking](../06-modules/04-booking-engine/technical-design.md) · [technical-design của Recovery](../06-modules/12-adaptive-recovery/technical-design.md)

# SOLID Principles — áp dụng cho V-TICKET 2.0

> Định nghĩa SOLID và dấu hiệu vi phạm tổng quát: báo cáo [Day 1 §5.2](../../../report/Day1_18_12_2026.md).
> File này chỉ ra **chỗ cụ thể** trong V-TICKET mỗi nguyên tắc đáng tiền, và chỗ không nên cố áp dụng.
> Trạng thái: **đề xuất thiết kế**, chưa có code.

## 1. Bảng áp dụng

| | Nguyên tắc | Nơi áp dụng trong V-TICKET | Vi phạm cần tránh | Kiểm chứng |
|---|---|---|---|---|
| **S** | Single Responsibility — một lý do để thay đổi | Booking giữ ghế/đơn; Pricing tính tiền (INV-010); Payment ghi sổ cái; Ticketing phát vé. Mỗi context là một Nest module | `CheckoutService` tự tính giảm giá, ghi `journal_entries`, sinh QR → đổi chính sách voucher phải sửa code thanh toán | Review: một PR đổi chính sách giá không chạm `modules/payment` |
| **O** | Open/Closed | Chiến lược Recovery (Minimize Cost, Maximize Satisfaction, Maximize Reallocated, Minimize Group Separation, Balanced) và tiêu chí chấm điểm ghế (Distance, Viewing Angle, Adjacency, Price, Fragmentation, Accessibility) là các implementation cùng interface | Thêm chiến lược mới = thêm nhánh `switch` trong `RecoveryPlanner` | Thêm chiến lược chỉ thêm file + đăng ký, test cũ không đổi |
| **L** | Liskov Substitution | Mọi `AllocationStrategy` phải tôn trọng cùng hợp đồng: không trả ghế ngoài input, không trả ghế không `AVAILABLE`, trả đúng `k` ghế hoặc kết quả rỗng có lý do; `PaymentGateway` mô phỏng và (tương lai) thật cùng ngữ nghĩa idempotent | Greedy fallback trả `k-1` ghế "gần đủ" trong khi ILP trả rỗng → caller xử lý sai | **Contract test** chạy chung cho mọi strategy ([unit-testing §4](../14-testing/unit-testing.md)) |
| **I** | Interface Segregation | Booking chỉ cần `PriceQuote quote(items)` từ Pricing; Staff app chỉ cần `verify/checkIn` từ Ticketing | Một `TicketingService` 25 method được inject vào Recovery chỉ để gọi `reissue` | Public API (`index.ts`) mỗi context tách theo consumer |
| **D** | Dependency Inversion | Use case phụ thuộc port: `SeatInventoryRepository`, `PaymentGateway`, `Clock`, `IdGenerator`, `EventPublisher` (ghi outbox); NestJS DI inject implementation | `HoldSeatsUseCase` gọi `new PrismaClient()` hoặc `Date.now()` trực tiếp → không test được hết hạn hold, không test được race | Unit test domain chạy không cần DB, không cần NestJS |

## 2. DIP trong luồng giữ ghế (minh họa)

```mermaid
flowchart LR
    C["HoldsController (api)"] --> U["HoldSeatsUseCase (application)"]
    U --> P1["SeatInventoryRepository (port)"]
    U --> P2["EventPublisher (port)"]
    U --> P3["Clock (port)"]
    I1["PrismaSeatInventoryRepository (infrastructure)"] -.implements.-> P1
    I2["OutboxEventPublisher (infrastructure)"] -.implements.-> P2
    I3["SystemClock / FakeClock"] -.implements.-> P3
```

`OutboxEventPublisher` ghi `outbox_messages` **trong cùng transaction** với `UPDATE performance_seats` — DIP không được làm mất ranh giới transaction: port nhận `tx` hoặc chạy trong unit-of-work do use case mở ([design-patterns §8](design-patterns.md)).

## 3. Khi KHÔNG cố áp dụng SOLID

| Tình huống | Lý do | Cách làm |
|---|---|---|
| CRUD `venues`, `gates`, `sales_phases` | Không có invariant phức tạp; tạo port + adapter + mapper là overengineering | Controller → service → Prisma |
| Chỉ có **một** implementation và không cần fake trong test | Interface thừa = thêm một file phải đồng bộ | Dùng class cụ thể; tách interface khi có implementation thứ hai hoặc khi test cần |
| Thuật toán allocation | Là hàm thuần nhận dữ liệu, trả kết quả — không cần class/DI | Export function; Strategy chỉ là kiểu hàm `(input) => result` |
| Báo cáo Analytics đọc tổng hợp | Truy vấn SQL/view là cách rõ nhất | Repository đọc trả DTO, không dựng domain object |

Nguyên tắc chung (từ báo cáo Day 1): SOLID là công cụ kiểm soát **chi phí thay đổi**, không phải mục tiêu. Chỉ áp dụng ở nơi đã biết sẽ thay đổi (chiến lược, cổng thanh toán, nguồn thời gian) hoặc cần test cô lập (invariant).

## 4. Liên kết

[design-patterns](design-patterns.md) · [clean-code](clean-code.md) · [technical-design của Booking](../06-modules/04-booking-engine/technical-design.md) · [technical-design của Recovery](../06-modules/12-adaptive-recovery/technical-design.md)

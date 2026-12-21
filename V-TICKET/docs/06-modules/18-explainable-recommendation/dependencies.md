# Dependencies — MOD-18 REC

> Đồ thị toàn hệ thống: [module-dependencies.md](../module-dependencies.md).

```mermaid
flowchart LR
    SSA["MOD-06 SSA"] -->|"bộ sinh ứng viên, hàm chấm điểm, đại lượng thực (in-process)"| REC["MOD-18 REC"]
    FRG["MOD-17 FRG"] -->|"tiêu chí Fragmentation, đếm ghế lẻ (qua SSA)"| SSA
    MAP["MOD-03 MAP"] -->|"hình học, tiếp cận"| SSA
    BKG["MOD-04 BKG"] -->|"trạng thái ghế, seat.status_changed"| REC
    PRC["MOD-07 PRC"] -->|"giá, pricing.price.changed"| REC
    EVT["MOD-02 EVT"] -->|"performance, tier, order.max_tickets, suất ON_SALE cho What-if"| REC
    WRM["MOD-05 WRM"] -->|"admission token"| REC
    ACC["MOD-01 ACC"] -->|"authn/authz, xóa tài khoản, engine phê duyệt preset"| REC
    REC -->|"seatIds để giữ ghế (qua client)"| BKG
    REC -->|"log ẩn danh (Phase 5)"| AIM["MOD-11 AIM"]
    REC -->|"đánh giá offline, benchmark"| LAB["MOD-13 LAB"]
    REC -->|"thư viện cho khách mô phỏng"| TWN["MOD-19 TWN"]
    OPS["MOD-14 OPS"] -->|"rate limit, metrics, jobs, Notification Center"| REC
```

## 1. Upstream

| Module | Dữ liệu | Sync/Async | Khi lỗi | Fallback |
|---|---|---|---|---|
| MOD-06 SSA | Ứng viên, c_i, `scoringVersion`, kết quả greedy | Sync in-process | Lỗi thư viện → 500 nội bộ (bug) | Không có fallback riêng — REC không tự chấm điểm (BR-REC-006) |
| MOD-17 FRG | c_fragmentation (qua SSA) | Sync | Timeout | Dùng Δ cục bộ từ SSA, `fragmentationSource=LOCAL` (EC-REC-005) |
| MOD-04 BKG | Trạng thái ghế; `seat.status_changed`; `booking.*` | Sync read + Async | Đọc lỗi → 503 tạm; event trễ → dữ liệu cũ | BKG kiểm tra lại khi giữ ghế (nguồn sự thật) |
| MOD-07 PRC | Giá | Sync read + Async | Timeout | Giá tier từ EVT + `priceFallback` trong response |
| MOD-02 EVT | Trạng thái performance, tier mở bán, `order.max_tickets`; danh sách suất diễn `ON_SALE` cùng sự kiện (What-if `OTHER_PERFORMANCE`) | Sync + Async | Lỗi → từ chối gợi ý; What-if suất khác → `NOT_EVALUATED` | — |
| MOD-05 WRM | Xác nhận admission token; What-if suất khác dẫn khách vào phòng chờ của suất đó (REC không cấp token) | Sync | WRM lỗi → từ chối (fail-closed) để không vượt hàng đợi | — |
| MOD-01 ACC | Danh tính, role; `identity.user.deleted` (xóa tài khoản), `identity.user.locked`; **engine phê duyệt chung** (tạo approval request cho preset, nhận `identity.approval.approved`/`rejected`) | Sync + Async | Engine lỗi → không gửi duyệt được (preset giữ `DRAFT`); không ảnh hưởng khách | — |
| MOD-14 OPS | Rate limit, metrics, job ẩn danh hóa/retention; Notification Center gửi thông báo duyệt preset (qua engine phê duyệt) | — | — | — |
| MOD-06 SSA (đại lượng thực) | `distanceMeters`, `orphanDelta`, `isSplit` (đã có); độ lệch góc trung bình và số ghế che khuất (REC yêu cầu SSA trả kèm) | Sync in-process | Thiếu đại lượng → câu "Không áp dụng" (EC-REC-023) | Không suy đoán số |

## 2. Downstream

| Module | Dùng gì | Nếu REC lỗi |
|---|---|---|
| Customer portal | Panel, giải thích, so sánh | Chọn ghế thủ công trên sơ đồ vẫn hoạt động (REC không trên đường găng) |
| MOD-04 BKG | Nhận `seatIds` từ client để giữ ghế | Không ảnh hưởng BKG |
| MOD-11 AIM (Phase 5) | Log ẩn danh làm dữ liệu huấn luyện; khung báo cáo định kỳ dùng tổng hợp API-REC-014 | Thiếu dữ liệu |
| MOD-13 LAB (Phase 5) | Đánh giá offline, benchmark Top-K/What-if | Không chạy được đánh giá |
| MOD-19 TWN | Mô phỏng khách dùng gợi ý (thư viện, dữ liệu `sim`) | Mô phỏng bỏ hành vi "dùng gợi ý" |

## 3. Events

| Published | Consumed |
|---|---|
| `recommendation.preset.activated`, `recommendation.setting.changed` (nội bộ, outbox); WS `recommendation.updated`, `recommendation.closed` | WS/kênh nội bộ `seat.status_changed`; `booking.hold.created`, `booking.hold.released`, `booking.hold.expired`, `booking.seat.blocked`, `booking.seat.unblocked`, `booking.order.cancelled`; `booking.seat.status_changed`; `catalog.performance.sales_opened`, `catalog.performance.sales_paused`, `catalog.performance.sales_closed`, `catalog.performance.cancelled`, `catalog.performance.postponed`, `catalog.performance.started`; `pricing.price.changed`; `venue.seat_map_version.published`; `identity.user.locked`; `identity.user.deleted` (xóa `recommendation_profiles` của user); `identity.approval.approved`, `identity.approval.rejected` (preset) |

## 4. Failure propagation

- REC **không** nằm trên đường găng giữ ghế/thanh toán; mọi lỗi REC suy giảm về chọn thủ công.
- WRM lỗi → REC fail-closed (không cho đi vòng hàng đợi).
- BKG luôn là nguồn sự thật: dữ liệu REC cũ chỉ gây một lần giữ ghế thất bại, được xử lý bởi WF-REC-003.

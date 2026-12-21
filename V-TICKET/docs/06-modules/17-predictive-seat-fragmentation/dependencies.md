# Dependencies — MOD-17 FRG

> Đồ thị toàn hệ thống: [module-dependencies.md](../module-dependencies.md).

```mermaid
flowchart LR
    MAP["MOD-03 MAP"] -->|"adjacency, lối đi (sync)"| FRG["MOD-17 FRG"]
    BKG["MOD-04 BKG"] -->|"trạng thái ghế read-only (sync), booking.* (async)"| FRG
    EVT["MOD-02 EVT"] -->|"trạng thái suất, order.max_tickets"| FRG
    PRC["MOD-07 PRC"] -->|"giá (sync), pricing.price.changed"| FRG
    AIM["MOD-11 AIM (Phase 5)"] -.->|"dự báo nhu cầu"| FRG
    ACC["MOD-01 ACC"] -->|"authz"| FRG
    FRG -->|"evaluateImpact (in-process)"| SSA["MOD-06 SSA"]
    FRG -->|"evaluateImpact, chỉ số orphan"| GSO["MOD-15 GSO"]
    FRG -->|"dữ liệu heatmap"| MAP
    FRG -.->|"đề xuất (deep link)"| PRC
    FRG -->|"thư viện trong mô phỏng"| TWN["MOD-19 TWN"]
    FRG -->|"metric orphan rate"| LAB["MOD-13 LAB"]
    OPS["MOD-14 OPS"] -->|"job runner, metrics"| FRG
    FRG -->|"fragmentation.alert.raised, recommendation.proposed"| OPS
    FRG -->|"compareOptions, suggest (in-process)"| REC["MOD-18 REC"]
    RCV["MOD-12 RCV"] -->|"requestContextSnapshot, recovery.plan.executed"| FRG
    GSO -->|"requestContextSnapshot, allocation.batch.completed"| FRG
```

## 1. Upstream (FRG cần)

| Module | Dữ liệu | Sync/Async | Khi lỗi | Fallback |
|---|---|---|---|---|
| MOD-03 MAP | Thứ tự ghế trong hàng, gap, `AISLE`, `is_accessible`, GA flag | Sync qua `SeatMapReadPort`, cache theo version | Không dựng được adjacency → snapshot `FAILED` | Dùng cache version đã có |
| MOD-04 BKG | `performance_seats` status/version; đếm vé đơn `PAID` | Sync read-only; Async `booking.*` | DB đọc lỗi → `FAILED` (`DB_READ_ERROR`) | Retry ≤ 3; UI hiển thị snapshot trước + "Dữ liệu cũ" |
| MOD-02 EVT | Trạng thái performance, `order.max_tickets`, thời điểm đóng bán; `catalog.performance.*` | Sync + Async | Không đọc được → từ chối tạo snapshot (503 chung) | — |
| MOD-07 PRC | Giá theo ghế/tier | Sync (1 lần/snapshot); Async `pricing.price.changed` | Timeout | Giá tier gốc từ EVT + cờ `PRICE_FALLBACK` |
| MOD-11 AIM (Phase 5) | Dự báo cầu còn lại (λ), dự báo nhu cầu theo suất diễn (FEAT-AIM-005) quy về số nhóm theo cỡ | Sync khi có model `PROMOTED`/`PRODUCTION` | Lỗi/không có model | Ước lượng thống kê nội bộ (`STATISTICAL`) hoặc `ASSUMED` (BR-FRG-029) |
| MOD-01 ACC | Role assignment, scope | Sync (guard) | — | Từ chối truy cập |
| MOD-14 OPS | Job runner, scheduler, metrics | — | Scheduler ngừng → snapshot stale | Cảnh báo `frg_snapshot_staleness_seconds` |
| MOD-15 GSO | `allocation.batch.completed`; gọi `requestContextSnapshot(PRE_CHANGE)` trước lô | Async + port in-process | Không gọi port | Baseline gần nhất, `baselineApproximate` (BR-FRG-028) |
| MOD-12 RCV (Phase 4) | `recovery.plan.executed`; gọi `requestContextSnapshot(PRE_CHANGE)` trước khi thực thi phương án | Async + port in-process | Như trên | Như trên |

## 2. Downstream (dùng FRG)

| Module | Dùng gì | Cách | Nếu FRG lỗi |
|---|---|---|---|
| MOD-06 SSA | `deltaOrphanSeats`, `orphanPiecesCreated` và dữ liệu cho khóa hòa | Hàm thuần khi quét, đối chiếu qua port tối đa K′≤20 khối (Phase 3) | Lỗi cổng hoặc quá hạn → `orphanDelta` cục bộ cho toàn pool và `fragmentationSource=LOCAL` (EC-FRG-013) |
| MOD-15 GSO | Δ orphan / ΔU / năng lực nhóm làm mục tiêu phụ; orphan rate sau phân bổ; so sánh trước/sau lô (WF10) | Hàm thuần + API-FRG-022 | Như trên |
| MOD-18 REC | Tiêu chí Fragmentation (qua SSA); `compareOptions`/`suggest` để giải thích "vì sao gợi ý phương án B" và hiển thị vị trí thay thế (WF09) | In-process | Không hiển thị gợi ý thay thế; giải thích bỏ phần phân mảnh |
| MOD-12 RCV | Chỉ số phân mảnh của phương án tái phân bổ (thư viện), so sánh trước/sau (WF22) | Thư viện + API-FRG-022 | Phương án vẫn thực thi; thiếu số liệu so sánh |
| MOD-14 OPS (Notification Center) | `fragmentation.alert.raised`/`resolved`, `fragmentation.recommendation.proposed` → gửi in-app/email theo template FRG | Async (outbox) | Thông báo trễ; cảnh báo vẫn xem được trên SCR-FRG-008 |
| MOD-11 AIM (khung báo cáo) | Read model chỉ số phân mảnh cho báo cáo ngày/tuần/tháng, xuất Excel/PDF | Đọc `summary` qua API/sự kiện `fragmentation.snapshot.completed` | Báo cáo thiếu mục phân mảnh |
| MOD-03 MAP | Dữ liệu lớp heatmap | API-FRG-009 + WS | Lớp heatmap tắt, sơ đồ vẫn hoạt động |
| MOD-07 PRC / SSA / GSO / BKG | Đề xuất tư vấn | Deep link UI, không gọi API ghi | Không ảnh hưởng — đề xuất không bắt buộc |
| MOD-19 TWN | Chỉ số phân mảnh trong mô phỏng | Thư viện, ghi `sim` schema | Run mô phỏng ghi lỗi chỉ số |
| MOD-13 LAB | Orphan rate, fragmentationScore cho benchmark thuật toán | Thư viện + `fragmentation.snapshot.completed` | Benchmark thiếu chỉ số |

## 3. Events

| Published | Consumed |
|---|---|
| `fragmentation.alert.raised` (sự kiện chuẩn), `fragmentation.alert.resolved`, `fragmentation.snapshot.completed`, `fragmentation.recommendation.proposed`, `fragmentation.recommendation.decided` (nội bộ, qua outbox) | `booking.hold.created`, `booking.hold.released`, `booking.hold.expired`, `booking.hold.converted`, `booking.order.cancelled`, `booking.seat.blocked`, `booking.seat.unblocked`, `booking.seat.status_changed`, `booking.hold.payment_started`, `catalog.performance.sales_opened`, `catalog.performance.sales_paused`, `catalog.performance.sales_closed`, `catalog.performance.cancelled`, `catalog.performance.postponed`, `catalog.performance.started`, `catalog.performance.completed`, `venue.seat_map_version.published`, `pricing.price.changed`, `allocation.batch.completed`, `recovery.plan.executed`, `ml.model.promoted` (Phase 5) |

## 4. Failure propagation

- FRG **không nằm trên đường găng** của giữ ghế/thanh toán: mọi lỗi FRG chỉ làm giảm chất lượng phân tích, không chặn bán vé.
- Hàm thuần dùng bởi SSA không truy cập DB → không thể lan lỗi I/O sang luồng booking.
- Consumer FRG idempotent theo `event_id`; tồn đọng event chỉ làm snapshot muộn hơn.
- Gợi ý vị trí thay thế là tùy chọn: lỗi/timeout ở FRG chỉ làm SSA/REC bỏ phần gợi ý, khách vẫn giữ ghế bình thường.
- Notification Center lỗi không làm mất cảnh báo (bản ghi `fragmentation_alerts` là nguồn sự thật).
- Workflow đầu-cuối liên quan: WF09, WF10, WF22, WF27 ([workflows.md](workflows.md)).

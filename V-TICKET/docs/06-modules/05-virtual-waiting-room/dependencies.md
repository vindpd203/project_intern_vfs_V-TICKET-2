# Dependencies — MOD-05 Virtual Waiting Room (WRM)

> Trạng thái: Tài liệu dự kiến (Planned) — chưa triển khai. Module: [README](README.md).

Đồ thị toàn hệ thống: [module-dependencies.md](../module-dependencies.md).

```mermaid
flowchart LR
    ACC["MOD-01 ACC"] -->|"JWT, user_id (sync)"| WRM["MOD-05 WRM"]
    EVT["MOD-02 EVT"] -->|"catalog.performance.*, catalog.sales_phase.* (async)"| WRM
    EVT -->|"performance, sales_phases, mã mời (sync read)"| WRM
    BKG["MOD-04 BKG"] -->|"booking.hold.*, booking.order.paid (async), ghế còn, p95 hold (sync read)"| WRM
    FAE["MOD-16 FAE (Phase 4)"] -->|"ordering key, batch plan, eligibility (sync in-process), access.draw.completed (async)"| WRM
    WRM -->|"queue.entry.admitted / skipped / max_wait_warned (async)"| NOTI["MOD-14 Notification Center"]
    WRM -->|"queue_room_metrics (read)"| AIM["MOD-11 AIM báo cáo"]
    WRM -->|"verify token (sync in-process)"| BKG
    WRM -->|"queue.entry.* (async)"| TWN["MOD-19 TWN"]
    WRM -->|"queue.entry.* (async)"| LAB["MOD-13 LAB"]
    WRM -->|"metrics, logs"| OPS["MOD-14 OPS"]
    OPS -->|"WS gateway, edge rate limit, secrets"| WRM
```

## 1. Upstream (WRM cần)

| Module | Dữ liệu/dịch vụ | Kiểu | Khi lỗi | Fallback |
|---|---|---|---|---|
| [MOD-01 ACC](../01-account-identity/README.md) | Xác thực JWT, `user_id` | Sync (middleware) | Không xác thực được | Guest vẫn join (nếu cho phép); claim trả 401 — khách chờ tiếp, không mất lượt cho đến `exp` |
| [MOD-02 EVT](../02-event-management/README.md) | Performance, `salesOpenAt`, organization; `sales_phases` (`eligibility`, `queue_enabled`, hash mã mời, `access_policy_id`); `catalog.performance.sales_opened/sales_paused/sales_closed/cancelled/postponed`, `catalog.sales_phase.opened/closed` | Sync read + async | Event đến trễ | Scheduler đối chiếu trạng thái performance/đợt mỗi 30 giây (reconcile) |
| [MOD-04 BKG](../04-booking-engine/README.md) | Số ghế `AVAILABLE`, số hold đang hoạt động, độ trễ/lỗi tạo hold (tín hiệu ADAPTIVE và bảo vệ quá tải); `booking.hold.created/converted/expired/released`, `booking.order.paid` | Sync read (snapshot 1–5 giây) + async | Không đọc được | MANUAL: giữ tốc độ cấu hình; ADAPTIVE: rơi về `rate_min` + cảnh báo; guard: factor ≤ 0,5 |
| [MOD-16 FAE](../16-fair-access-engine/README.md) (Phase 4) | API-FAE-020 `getOrderingKey` (khóa/lớp khi join), API-FAE-021 `checkEligibility` (tư cách đợt/thành viên), API-FAE-022 `planAdmissionBatch` (lô theo lớp); `access.draw.completed` | Sync in-process + async | Timeout/lỗi; kết quả draw chưa có | Khóa: rơi về FIFO có đánh dấu `ordering_fallback` (khớp FEAT-FAE-001). Tư cách: fail-closed 503. Kế hoạch lô/draw: room không tiếp nhận đến khi có kết quả (không tự đổi luật giữa chừng). Trước Phase 4: chỉ `FIFO`, `eligibility ∈ {ALL, PRESALE_CODE}` |
| [MOD-14 OPS](../14-infrastructure-devops/README.md) | WebSocket gateway, edge/CDN rate limit, quản lý secret khóa ký, scheduler/job; metrics pool DB/WS cho bảo vệ quá tải; Notification Center (gửi thông báo theo template WRM) | Hạ tầng + async | WS lỗi; Notification Center lỗi | Polling API-WRM-002; thông báo trễ không ảnh hưởng thứ tự (WS + trang phòng chờ vẫn báo) |
| [MOD-01 ACC](../01-account-identity/README.md) | `notification_preferences` (MOD-14 đọc khi gửi) | Gián tiếp | — | Mặc định in-app |

## 2. Downstream (WRM cung cấp)

| Module | Dữ liệu/dịch vụ | Kiểu | Ảnh hưởng khi WRM lỗi |
|---|---|---|---|
| MOD-04 BKG | API-WRM-014 xác minh token | Sync in-process | MOD-04 không tạo được hold cho performance có room → bán dừng (fail-closed, đúng mục tiêu bảo vệ). Operator có thể đóng room để chuyển performance sang bán không phòng chờ — quyết định mở |
| [MOD-19 TWN](../19-event-digital-twin/README.md) | `queue.entry.*` làm dữ liệu hiệu chỉnh mô phỏng; dùng lại thuật toán điều tốc/ETA | Async | Không ảnh hưởng vận hành |
| [MOD-13 LAB](../13-performance-laboratory/README.md) | Kịch bản tải hàng đợi, số liệu benchmark | Async | Không |
| [MOD-11 AIM](../11-ai-machine-learning/README.md) | `queue_room_metrics` cho báo cáo ngày/tuần/tháng, xuất file (khung báo cáo dùng chung); tín hiệu phiên bất thường cho phát hiện bất thường (WF26) | Async / read model | Không |
| [MOD-14 OPS](../14-infrastructure-devops/README.md) Notification Center | `queue.entry.admitted`, `queue.entry.skipped`, `queue.entry.max_wait_warned` + template `WRM_TURN_ARRIVED`, `WRM_TURN_MISSED`, `WRM_MAX_WAIT_WARNING` | Async | Khách không nhận thông báo ngoài WS |
| [MOD-16 FAE](../16-fair-access-engine/README.md) | Thời gian chờ tổng hợp theo cohort (đánh giá công bằng, FEAT-FAE-010) | Read model | Không |
| Client | WS events, API khách | Sync | Khách không vào được trang chọn ghế |

## 3. Events

| Published | Consumed |
|---|---|
| `queue.entry.joined`, `queue.entry.admitted`, `queue.entry.expired` (canonical); `queue.entry.used/abandoned/rejected/skipped/recalled/max_wait_warned`, `queue.room.opened/paused/closed/rate_changed/overload_changed` (nội bộ) | `catalog.performance.sales_opened`, `catalog.performance.sales_paused`, `catalog.performance.sales_closed`, `catalog.performance.cancelled`, `catalog.performance.postponed`, `catalog.sales_phase.opened`, `catalog.sales_phase.closed`, `booking.hold.created`, `booking.hold.converted`, `booking.hold.expired`, `booking.hold.released`, `booking.order.paid`, `access.draw.completed` (MOD-16, Phase 4) |

## 4. Failure propagation

| Sự cố | Lan truyền | Chặn lan truyền |
|---|---|---|
| WRM DB chậm | Join/poll chậm → client retry → tải tăng | Rate limit + `Retry-After` jitter; poll interval do server điều khiển (`pollAfterSeconds` tăng khi tải cao) |
| MOD-04 chậm | Phiên admitted không tạo được hold → token hết hạn hàng loạt | Bảo vệ quá tải tự giảm `overload_factor` (FEAT-WRM-015); Operator/ADAPTIVE giảm tốc độ; `max_concurrent_admitted` giới hạn tổn thất |
| MOD-16 chậm khi join | Join chậm theo | Timeout 50 ms + khóa FIFO fallback; kiểm tư cách fail-closed |
| WS gateway sập | 200.000 client (mục tiêu) chuyển sang poll | `pollAfterSeconds` tối thiểu 10 giây khi WS down; API-WRM-002 chỉ đọc theo PK |
| Outbox relay dừng | Event `queue.*` trễ | Không ảnh hưởng luồng chính (WRM không chờ consumer) |

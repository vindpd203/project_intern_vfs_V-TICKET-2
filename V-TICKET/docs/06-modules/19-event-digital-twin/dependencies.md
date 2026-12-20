# Dependencies — MOD-19 Event Digital Twin (TWN)

> Đồ thị toàn hệ thống: [module-dependencies.md](../module-dependencies.md).

## 1. Sơ đồ

```mermaid
flowchart LR
    ACC["MOD-01 ACC"] -->|"auth, scope, engine phê duyệt (sync)"| TWN["MOD-19 TWN"]
    EVT["MOD-02 EVT"] -->|"event, policy, tier, sales phase, khuyến mãi (sync, đọc)"| TWN
    MAP["MOD-03 MAP"] -->|"seat map version (sync, đọc)"| TWN
    BKG["MOD-04 BKG"] -->|"snapshot performance_seats (sync, chỉ-đọc)"| TWN
    SSA["MOD-06 SSA / MOD-15 GSO"] -->|"thư viện allocation (in-process)"| TWN
    FRG["MOD-17 FRG"] -->|"hàm đếm ghế lẻ (in-process)"| TWN
    WRM["MOD-05 WRM / MOD-16 FAE"] -->|"cấu hình hàng đợi, access policy (sync, đọc)"| TWN
    PRC["MOD-07 PRC"] -->|"bảng giá, evaluate giá thuần (in-process)"| TWN
    OPS["MOD-14 OPS"] -->|"job queue, worker, metrics"| TWN
    RCV["MOD-12 RCV"] -->|"requestRecoveryDryRun (sync)"| TWN
    TWN -->|"simulation.run.completed (async)"| RCV
    TWN -->|"simulation.run.completed (async)"| FAE["MOD-16 FAE"]
    TWN -->|"tái lập PoC-07, benchmark engine"| LAB["MOD-13 LAB"]
    TWN -->|"tạo approval request (sync)"| ACC
    TWN -->|"twin.config.promotion_requested (async)"| TGT["Module đích: EVT, PRC, WRM, FAE, GSO, SSA"]
    TGT -->|"reportPromotionResult (sync)"| TWN
    TWN -->|"simulation.run.completed, twin.config.promotion_* (async)"| NTF["MOD-14 OPS Notification"]
    TWN -->|"twin.config.promotion_* (async)"| TTM["MOD-20 TTM"]
```

## 2. Upstream

| Module | Dữ liệu cần | Kiểu | Khi lỗi | Fallback |
|---|---|---|---|---|
| MOD-01 ACC | Xác thực, role assignment, scope; **engine phê duyệt** (tạo/hủy approval request, event `identity.approval.approved`/`rejected`) | Sync (guard, service interface) + async event | Không xác thực được → 401; engine phê duyệt lỗi → không tạo yêu cầu chuyển cấu hình (503, transaction rollback) | Không (không có đường chuyển cấu hình bỏ qua phê duyệt) |
| MOD-02 EVT | `events`, `performances` (trạng thái), `event_policies`, `ticket_tiers`, `sales_phases`, `promotions` (cấu hình chương trình), giá cơ bản, version nguồn | Sync, service interface chỉ-đọc | Tạo scenario thất bại 503 | Cho nhập tay policy khi tạo từ seat map version (A1 của FEAT-TWN-001) |
| MOD-03 MAP | `seat_map_versions`, `map_sections/rows/seats` | Sync, chỉ-đọc | 503 | Không |
| MOD-04 BKG | Trạng thái `performance_seats` tại thời điểm snapshot | Sync, transaction READ ONLY | 503 `TWN_SNAPSHOT_UNAVAILABLE` | Tạo scenario "mọi ghế AVAILABLE" (người dùng chọn rõ) |
| MOD-06 SSA, MOD-15 GSO | Hàm thuần chọn/phân bổ ghế + version | In-process (ADR-009) | Exception → run `FAILED` (`WORKER_ERROR`) | Không — không được thay bằng thuật toán khác (BR-TWN-005) |
| MOD-05 WRM, MOD-16 FAE | Tham số phòng chờ, access policy | Sync, chỉ-đọc | Dùng giá trị mặc định domain model (`queue.admission_token_ttl_seconds`=600) và cảnh báo | Có |
| MOD-07 PRC | `price_tables`, `pricing_policies` (đọc khi snapshot); đánh giá quy tắc giá ở chế độ thuần | Sync chỉ-đọc + in-process | Run `FAILED` | Dùng lịch giá tĩnh |
| MOD-17 FRG | Hàm đếm/chấm điểm ghế lẻ thuần + version | In-process | Run `FAILED` (`WORKER_ERROR`) | Tắt `fragmentationPenalty` (người dùng chọn rõ) |
| MOD-11 AIM | Phân phối tổng hợp đã ẩn danh cho tập khách/hành vi (tùy chọn) | Sync chỉ-đọc | Bỏ qua, dùng preset | Có |
| MOD-12 RCV | Plan `DRAFT`, phạm vi ảnh hưởng incident | Sync (gọi vào TWN) | — | — |
| MOD-14 OPS | Job queue, worker, monitoring, log | Hạ tầng | Không enqueue được → 503 khi tạo run | Job giám sát enqueue lại run `CREATED` |

## 3. Downstream

| Module | Dữ liệu cung cấp | Kiểu | Ảnh hưởng khi TWN lỗi |
|---|---|---|---|
| MOD-12 RCV | Kết quả dry-run qua `simulation.run.completed` / `simulation.run.failed` | Async event | Plan ở lại `DRAFT`; Operator có thể gửi duyệt **không có** dry-run chỉ khi chính sách MOD-12 cho phép (quyết định mở thuộc MOD-12). **Lệch phase:** MOD-12 ở Phase 4 còn TWN ở Phase 5 — trong Phase 4 chưa có dry-run, nên MOD-12 cần đường đi `DRAFT → PENDING_APPROVAL` không qua `SIMULATED` cho đến khi TWN sẵn sàng (đề nghị MOD-12/domain-model xác nhận) |
| MOD-16 FAE | Kết quả mô phỏng chính sách phân phối | Async event + đọc API | FAE vẫn hoạt động, chỉ thiếu dữ liệu đánh giá |
| MOD-13 LAB | Engine TWN là đối tượng của algorithm benchmark và kiểm tra tất định | LAB gọi engine trong môi trường test | Không ảnh hưởng vận hành |
| MOD-02 EVT, MOD-07 PRC, MOD-05 WRM, MOD-16 FAE, MOD-15 GSO, MOD-06 SSA (module đích) | Yêu cầu chuyển cấu hình qua `twin.config.promotion_requested`; mỗi module tự lưu thay đổi chờ duyệt, áp dụng sau `identity.approval.approved`, báo kết quả qua API-TWN-034 | Async event + service interface | Không có yêu cầu mới; cấu hình thật không đổi |
| MOD-14 OPS (Notification Center) | Event để gửi thông báo "mô phỏng hoàn tất", "yêu cầu chuyển cấu hình được duyệt/từ chối/áp dụng" | Async event | Người dùng không nhận thông báo; trạng thái vẫn xem được trên SCR-TWN-011/012 |
| MOD-20 TTM | Event `twin.config.promotion_*` cho timeline truy vết; tra cứu/xuất `audit_logs` của TWN | Async event | Thiếu mục trong timeline |

## 4. Events

| Hướng | Event |
|---|---|
| Published | `simulation.run.completed`, `twin.config.promotion_requested` (canonical); nội bộ: `simulation.scenario.created`, `simulation.run.started`, `simulation.run.paused`, `simulation.run.resumed`, `simulation.run.cancelled`, `simulation.run.failed`, `twin.config.promotion_applied`, `twin.config.promotion_failed`, `twin.config.promotion_rejected`, `twin.config.promotion_cancelled`, `twin.config.promotion_expired` |
| Consumed | `recovery.plan.submitted` (đánh dấu stale), `venue.seat_map_version.published` (tùy chọn), `identity.approval.approved`, `identity.approval.rejected` (subject `TWIN_CONFIG_PROMOTION`), `catalog.performance.sales_opened`, `catalog.performance.sales_closed`, `catalog.performance.cancelled`, `catalog.performance.postponed`, `catalog.event.cancelled`, `catalog.event.postponed` (hết hạn yêu cầu chuyển cấu hình) |

## 5. Lan truyền lỗi

- TWN **không nằm trên đường găng bán vé**: lỗi TWN không được làm chậm hay chặn BKG/PAY. Worker mô phỏng chạy trong pool job riêng, giới hạn CPU/bộ nhớ (đề xuất tách queue `simulation` khỏi queue nghiệp vụ — [technical-design.md](technical-design.md)).
- Đọc snapshot dùng transaction ngắn, chỉ-đọc, ưu tiên read replica khi có ([scalability.md](../../08-system-design/scalability.md)), để không cạnh tranh khóa với hold.

## 6. Phase và luồng liên module

- MOD-19 TWN thuộc **Phase 5**; mọi upstream (MOD-01..09, 12, 15, 16, 17 ở Phase 1–4) đã có trước, nên TWN không chặn phase nào. Ngoại lệ là dry-run cho MOD-12 (Phase 4) — xem §3.
- Luồng liên module chính: WF27 (WF-GEN-027) [Mô phỏng chiến lược bán vé](../../07-workflows/wf27-sales-strategy-simulation.md) (M07, M15, M17, M19); TWN đóng góp vào WF05, WF21, WF22, WF23 như mô tả trong [workflows.md](workflows.md).

# Dependencies — MOD-12 Adaptive Recovery Engine (RCV)

> Đồ thị toàn hệ thống: [module-dependencies.md](../module-dependencies.md). RCV gọi module khác qua **service interface nội bộ** (Modular Monolith, ADR-001) hoặc phản ứng qua domain event (Outbox, ADR-007). RCV không ghi bảng của module khác.

```mermaid
flowchart LR
    EVT["MOD-02 EVT"] -->|"performance, policy (sync)"| RCV["MOD-12 RCV"]
    MAP["MOD-03 MAP"] -->|"section, seat geometry (sync)"| RCV
    BKG["MOD-04 BKG"] <-->|"block, hold RECOVERY, convert (sync + events)"| RCV
    TKT["MOD-09 TKT"] <-->|"lock, void, issue, revoke (sync + events)"| RCV
    PAY["MOD-08 PAY"] <-->|"refund, credit (sync + events)"| RCV
    LIB["MOD-06 SSA / MOD-15 GSO / MOD-17 FRG library"] -->|"scoring, sliding window, MCMF, orphan count (in-process)"| RCV
    TWN["MOD-19 TWN (Phase 5, tùy chọn)"] <-->|"dry-run (async)"| RCV
    ACC["MOD-01 ACC"] <-->|"user, role, approval engine (sync + events)"| RCV
    RCV -->|"recovery.* events"| TTM["MOD-20 TTM"]
    RCV -->|"recovery.* events"| LAB["MOD-13 LAB"]
    RCV -->|"notification requests (Outbox)"| NTF["MOD-14 OPS Notification Center"]
    MAP -->|"seat_map_version.change_requested (event)"| RCV
    TTM -->|"investigation (sync + event)"| RCV
    SUP["MOD-09 TKT Support"] -->|"khiếu nại, liên kết incident"| RCV
```

## 1. Upstream (RCV phụ thuộc)

| Module | Dữ liệu / thao tác cần | Kiểu | Khi lỗi | Fallback |
|---|---|---|---|---|
| MOD-02 EVT | Trạng thái, `startAt` của performance; `event_policies` (recovery.*); `ticket_tiers.rank`; tạm dừng/mở lại bán (API-EVT-025/026, `incidentId`); suất đích khi đổi địa điểm; events hủy/hoãn/`sales_paused`/`started` | Sync read + command + events | Không tạo incident/plan (503); tạm dừng bán lỗi → `sales_pause_state=REQUESTED`, retry + cảnh báo | Không — dữ liệu bắt buộc |
| MOD-03 MAP | Section/row/seat của `seat_map_version`, tọa độ, adjacency, cờ accessibility, `view_restriction`; `seat_key` của version cũ và mới; event `venue.seat_map_version.change_requested` (WF21) | Sync read (cache theo version bất biến — INV-008) + event | Dùng cache version nếu có | Cache in-process theo `seatMapVersionId` |
| MOD-04 BKG | Đọc `performance_seats`, order/order_items `PAID`; lệnh block/unblock INCIDENT, release hold khách, tạo/gia hạn/release hold RECOVERY, convert hold + đổi ghế order item | Sync command (idempotent) + events | Lệnh thất bại → bước RCV không chuyển trạng thái; retry | Không — BKG là nguồn sự thật ghế (ADR-002) |
| MOD-09 TKT | Vé hợp lệ + chủ hiện tại; lock/unlock, void+issue, revoke | Sync command + events | Saga retry (WF-RCV-005) | Ghế giữ bằng hold RECOVERY đến khi xong |
| MOD-08 PAY | Tạo refund type RECOVERY (đã duyệt), credit ví bồi hoàn; lô hoàn tiền `source=RECOVERY` (API-PAY-014); liên kết lô hủy sự kiện; events `payment.payment.orphaned`, `payment.reconciliation.discrepancy_found`, `payment.refund_batch.completed` | Sync command + events kết quả | `RESOLUTION_FAILED` sau khi PAY hết retry | Operator/Accountant xử lý |
| MOD-06 SSA, MOD-15 GSO, MOD-17 FRG | Hàm chấm điểm ghế, tìm khối k ghế liền nhau (SSA); bộ giải min-cost flow dùng chung (GSO); hàm đếm ghế lẻ cho phạt phân mảnh (FRG) — thư viện thuần, [ADR-009](../../18-decisions/ADR-009-allocation-pure-library.md) | In-process | Lỗi thư viện → option `INFEASIBLE`; FRG lỗi → bỏ tie-break phân mảnh, gắn cờ | Greedy nội bộ RCV |
| MOD-19 TWN (Phase 5, tùy chọn) | Chạy kịch bản dry-run trên bản sao tồn kho ở schema `sim` (INV-012) | Async (command + `simulation.run.completed`) | Dùng dry-run nội bộ | Phase 4 luôn dùng dry-run nội bộ (`dryRunEngine=INTERNAL`, BR-RCV-011) — RCV không phụ thuộc cứng vào TWN |
| MOD-01 ACC | Xác thực, role assignment, kiểm tra quyền người được gán; engine phê duyệt chung (API-ACC-074/077, `subject_type` `RECOVERY_PLAN` (gồm nâng hạng miễn phí), `REFUND_BATCH`; events `identity.approval.approved/rejected`) | Sync + events | 503; request phê duyệt không tạo được → plan giữ `SIMULATED` | — |
| MOD-14 OPS Notification Center | Gửi email/in-app/SMS mô phỏng theo template RCV (thông báo sự cố, offer, nhắc hạn, kết quả) | Async (domain event / Outbox) | `delivery_status=FAILED` | Gửi lại thủ công (API-RCV-020) |
| MOD-20 TTM | Truy vết giao dịch cho incident sai lệch dữ liệu (`ttm.investigation.completed`) | Sync link + event | Incident vẫn xử lý thủ công | — |
| MOD-09 TKT (Support) | Ticket hỗ trợ/khiếu nại liên kết incident (`linkRef`) | Sync read | — | — |

~~Quyết định mở: chủ sở hữu "Notification service"~~ — **đã giải quyết** theo [spec-v2-mapping.md](../../04-requirements/spec-v2-mapping.md): Notification Center thuộc MOD-14 OPS; RCV cung cấp template và phát yêu cầu thông báo.

## 2. Downstream (phụ thuộc RCV)

| Module | Dữ liệu cung cấp | Kiểu |
|---|---|---|
| MOD-20 TTM | `recovery.*` events (gồm `recovery.incident.closed` canonical), bảng RCV (đọc) cho Recovery History | Async events + read API |
| MOD-13 LAB | Kịch bản benchmark PoC-06 dùng bộ solver RCV | In-process / batch |
| MOD-04 BKG | Hold type RECOVERY (ghế `RECOVERY_HOLD`), lý do block INCIDENT, chuyển `BLOCKED → MAINTENANCE`; đơn thay thế khi đổi địa điểm (INV-014) | Lệnh từ RCV |
| MOD-14 OPS | Yêu cầu thông báo, `recovery.incident.closed` | Events |
| MOD-03 MAP | Kết quả xử lý tác động thay đổi sơ đồ (cho phép gắn version mới) | Event / read API-RCV-033 |
| Analytics workspace (`/ops/analytics`, role Analyst; khung báo cáo MOD-11 AIM) | Báo cáo sau sự cố ẩn danh, chỉ số dashboard tổng hợp | Read (API-RCV-022, API-RCV-030) |

## 3. Events

| Hướng | Event |
|---|---|
| Published | `recovery.incident.reported`, `recovery.incident.closed` (canonical, đặc tả v2), `recovery.offer.alternative_requested` (canonical, đặc tả v2), `recovery.plan.submitted`, `recovery.plan.approved`, `recovery.plan.rejected`, `recovery.plan.executed`, `recovery.offer.sent`, `recovery.offer.accepted`, `recovery.offer.declined`, `recovery.offer.expired` (+ nội bộ: `recovery.incident.confirmed/dismissed/resolved/assigned/reclassified`, `recovery.plan.simulated/superseded/failed/completed/revised`) |
| Consumed | `booking.seat.blocked`, `booking.seat.unblocked`, `booking.hold.expired`, `booking.hold.released`, `catalog.performance.cancelled`, `catalog.performance.postponed`, `catalog.event.postponed`, `catalog.event.cancelled`, `simulation.run.completed`, `ticket.ticket.issued`, `ticket.ticket.voided`, `ticket.ticket.revoked`, `payment.refund.succeeded`, `payment.refund.failed`, `resale.listing.cancelled`; đặc tả v2: `identity.approval.approved`, `identity.approval.rejected`, `venue.seat_map_version.change_requested`, `payment.payment.orphaned`, `payment.reconciliation.discrepancy_found`, `payment.refund_batch.completed`, `catalog.performance.sales_paused`, `catalog.performance.sales_opened`, `catalog.performance.started`, `booking.seat.status_changed`, `ttm.investigation.completed` |

## 4. Failure propagation

| Lỗi | Lan truyền | Chặn lan truyền bằng |
|---|---|---|
| BKG chậm/lỗi khi phong tỏa | Incident kẹt `REPORTED` → ghế lỗi vẫn bán được | Cảnh báo mức cao cho Operator; Operator tạm dừng bán performance qua API-RCV-031 → MOD-02 (`SALES_PAUSED`) |
| Solver quá thời gian | Chậm lập phương án | Timeout 30 s + greedy fallback (BR-RCV-022) |
| TWN không phản hồi (Phase 5) | Không trình được plan với `TWIN` | Timeout dry-run 5 phút → plan về `DRAFT`, cảnh báo; chạy lại bằng dry-run nội bộ |
| MOD-01 engine phê duyệt lỗi | Plan kẹt `SIMULATED`/`PENDING_APPROVAL` | Retry tạo request; hold RECOVERY có TTL (EC-RCV-010) |
| PAY chậm phát `payment.payment.orphaned` | Khách trả tiền chưa có vé lâu hơn | Đối soát MOD-08 (WF25) bắt lại; sau `recovery.paid_no_ticket.resolution_minutes` trả về hoàn tiền tự động |
| TKT/PAY lỗi khi giải quyết | Khách chưa có vé mới/tiền | Saga retry, hold RECOVERY giữ ghế, incident không đóng |
| RCV lỗi | Không ảnh hưởng luồng bán vé thường (RCV không nằm trên đường đi của checkout) | Cô lập module |

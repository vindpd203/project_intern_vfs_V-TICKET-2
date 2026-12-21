# Dependencies — MOD-03 Seat Map Engine (MAP)

> Trạng thái: Tài liệu dự kiến (Planned) — chưa triển khai. Module: [README](README.md).
> Đồ thị toàn hệ thống: [module-dependencies.md](../module-dependencies.md).

```mermaid
flowchart LR
    ACC["MOD-01 ACC"] -->|"JWT, role assignment, engine phê duyệt"| MAP["MOD-03 MAP"]
    MAP -->|"approval request"| ACC
    EVT["MOD-02 EVT"] -->|"snapshot do lớp điều phối truyền vào"| MAP
    MAP -->|"cung cấp checkBindable, event published, yêu cầu thay đổi đã duyệt (EVT gọi/tiêu thụ; MAP không gọi EVT — L-08)"| EVT
    PRC["MOD-07 PRC"] -->|"bảng giá theo vùng giá (viewer, readiness)"| MAP
    MAP -->|"listSeats, mapSeatKeys"| BKG["MOD-04 BKG"]
    BKG -->|"trạng thái ghế (heatmap, impact)"| MAP
    MAP -->|"getLayout"| ALG["MOD-06 SSA / MOD-15 GSO / MOD-17 FRG / MOD-18 REC"]
    ALG -->|"phương án ghế đề xuất (viewer)"| MAP
    MAP -->|"impact report, change_requested"| RCV["MOD-12 RCV"]
    MAP -->|"layout JSON (dataset)"| SIM["MOD-19 TWN / MOD-13 LAB"]
    MAP -->|"event log"| TTM["MOD-20 TTM"]
    OPS["MOD-14 OPS"] -->|"outbox relay, rate limit, monitoring, Notification Center"| MAP
    MAP -->|"display_label, gate_code"| TKT["MOD-09 TKT"]
```

## 1. Upstream (MAP cần)

| Module | Dữ liệu/dịch vụ | Kiểu | Khi nào | Nếu lỗi |
|---|---|---|---|---|
| [MOD-01 ACC](../01-account-identity/README.md) | Xác thực JWT, role assignment scope Organization/Venue; **engine phê duyệt** (`approval_requests`, `subject_type=SEAT_MAP_CHANGE`) và event `identity.approval.approved/rejected/expired` | Sync (guard + service in-process) + Async | Mọi API trừ API-MAP-016; API-MAP-025/027 | 401/403; tạo yêu cầu thay đổi khi engine lỗi → 503, rollback |
| [MOD-02 EVT](../02-event-management/README.md) | `venues` (thuộc tổ chức nào, sức chứa), `venue_gates` (mã cổng), `ticket_tiers` (ánh xạ hạng → tier khi kiểm tra sẵn sàng), policy `order.max_tickets` (viewer), danh sách performance dùng version + trạng thái | Snapshot đầu vào do lớp điều phối lấy qua port EVT, không có cạnh MAP → EVT | Tạo sơ đồ, gắn cổng (FEAT-MAP-028), kiểm tra sức chứa/sẵn sàng (FEAT-MAP-033), archive, API-MAP-016, API-MAP-018, API-MAP-025 | Archive/impact/yêu cầu thay đổi → 503 fail-closed; API-MAP-016 → 503; cổng không kiểm được → 503 `MAP_DEPENDENCY_UNAVAILABLE` |
| [MOD-04 BKG](../04-booking-engine/README.md) | Trạng thái `performance_seats` (8 trạng thái) theo `map_seat_id`, số liệu hold/tranh chấp; snapshot + WS `seat.status_changed` cho viewer | Sync (port read-only) + WS ở client | Heatmap/dashboard, impact, yêu cầu thay đổi, viewer realtime | Heatmap: trả dữ liệu cũ + stale; impact: 503, không quyết định; viewer: khóa chọn ghế |
| [MOD-07 PRC](../07-dynamic-pricing/README.md) | Bảng giá theo vùng giá/hạng của performance (giá tham khảo cho viewer); kiểm tra mọi vùng giá có giá | Snapshot do điều phối lấy từ PRC, viewer gọi API MOD-07 | Viewer (FEAT-MAP-037), kiểm tra sẵn sàng (FEAT-MAP-033) | Viewer: ẩn giá, khóa lọc ngân sách; readiness: 503 `MAP_DEPENDENCY_UNAVAILABLE` (fail-closed) |
| [MOD-06 SSA](../06-smart-seat-allocation/README.md), [MOD-18 REC](../18-explainable-recommendation/README.md) | Phương án ghế đề xuất (danh sách `seat_key` + giải thích) | Client gọi API của module đó | Lớp đề xuất trên viewer (FEAT-MAP-039) | Ẩn lớp đề xuất; chọn ghế thủ công vẫn dùng được |
| [MOD-14 OPS](../14-infrastructure-devops/README.md) | Outbox relay, body size limit, rate limit API công khai, metrics; Notification Center (thông báo yêu cầu thay đổi được duyệt/từ chối/hủy) | Hạ tầng + Async | Liên tục | Outbox chậm → event trễ, không mất (at-least-once); thông báo lỗi không ảnh hưởng trạng thái yêu cầu |

## 2. Downstream (dùng MAP)

| Module | Dữ liệu MAP cung cấp | Kiểu | Ghi chú |
|---|---|---|---|
| MOD-02 EVT | `checkBindable`, `getApprovedChangeRequest`/`confirmChangeApplied`, `checkReadiness`, event `venue.seat_map_version.published`, `venue.seat_map_version.archived`, `venue.seat_map_change_request.approved` | Sync + Async | Gắn version vào performance; ánh xạ `category` → `ticket_tiers`; rebind sau khi bán chỉ khi yêu cầu `APPROVED` (BR-MAP-038) |
| MOD-04 BKG | `listSeats(versionId)` (gồm `defaultStatus`, `maintenanceReason`, `reservedFor`, `priceZone`, `viewRestriction`, `companionGroup`), `mapSeatKeys` (rebind) | Sync (stream) | Sinh `performance_seats` khi `ON_SALE` (pre-materialize theo domain-model §6) với trạng thái khởi tạo theo `default_status` (BR-MAP-031) |
| MOD-07 PRC | `getPriceZones(versionId)` (danh mục vùng giá + số ghế mỗi vùng) | Sync | Lập bảng giá theo vùng giá; MAP không lưu giá |
| [MOD-06 SSA](../06-smart-seat-allocation/README.md), [MOD-15 GSO](../15-global-seat-optimization/README.md) | Hàng, `sort_index`, `is_aisle`, `seat_type`, tọa độ | Sync | Liền kề = cùng hàng, `sort_index` liên tiếp, không có ngắt lối đi |
| [MOD-17 FRG](../17-predictive-seat-fragmentation/README.md) | Cấu trúc hàng | Sync | Tính ghế lẻ |
| [MOD-18 REC](../18-explainable-recommendation/README.md) | Tọa độ ghế, STAGE primary, `view_restriction` (thay `is_obstructed_view` — Deprecated (ADR-014)), `distance_to_stage`, `view_angle_deg` | Sync | Dùng giá trị dẫn xuất của MAP thay vì tự tính lại |
| [MOD-19 TWN](../19-event-digital-twin/README.md), [MOD-13 LAB](../13-performance-laboratory/README.md) | JSON export, `getLayout` | Sync / file | Dataset mô phỏng, benchmark (schema `sim`/`lab`, INV-012) |
| [MOD-12 RCV](../12-adaptive-recovery/README.md) | Báo cáo tác động, event `venue.seat_map_version.change_requested` (WF21), tạo incident khi `RECOVERY_REQUIRED`; `getLayout` để tìm ghế thay thế (tiếp cận, liền kề, nhóm đi kèm) | Sync + Async | MAP không thực thi đổi ghế; tái phân bổ theo WF22 |
| [MOD-20 TTM](../20-transaction-time-machine/README.md) | Domain events; `audit_logs` (kernel) của MAP | Async / đọc | Truy vết, tra cứu và xuất audit |
| [MOD-11 AIM](../11-ai-machine-learning/README.md) | Event `venue.seat_map_version.published` | Async | Reporting / phân tích |
| [MOD-09 TKT](../09-ticket-checkin/README.md) | `display_label` (qua MOD-04 → vé); `gate_code` của `ENTRANCE`/`preferred_gate_code` của section | Gián tiếp / Sync | In nhãn ghế và cổng gợi ý trên vé, điều hướng check-in |

## 3. Events

| Event | Hướng | Đối tác |
|---|---|---|
| `venue.seat_map_version.published` | Publish | MOD-02, MOD-11, MOD-19, MOD-20 |
| `venue.seat_map_version.archived` | Publish (nội bộ) | MOD-02 |
| `venue.seat_map_version.impact_assessed` | Publish (nội bộ) | MOD-02, MOD-12 |
| `venue.seat_map_version.change_requested` | Publish (canonical) | MOD-12, MOD-20 |
| `venue.seat_map_change_request.approved` / `.rejected` / `.cancelled` / `.applied` | Publish (nội bộ) | MOD-02, MOD-12, MOD-14 (thông báo) |
| `venue.seat_map_version.restored` | Publish (nội bộ) | Audit/analytics |
| `identity.approval.approved` / `.rejected` / `.expired` (`subject_type=SEAT_MAP_CHANGE`) | Consume | Chuyển trạng thái yêu cầu thay đổi |
| `catalog.performance.started` | Consume | Hủy yêu cầu thay đổi còn mở của suất |
| `venue.seat_map.created` | Publish (nội bộ) | Audit/analytics |
| `catalog.performance.cancelled`, `catalog.event.completed` | Consume | Làm mới cache `usedByPerformanceCount`; hủy yêu cầu thay đổi còn mở |
| `seat.status_changed` (WS, MOD-04) | Consume ở client | Viewer (Customer Seat Viewer), heatmap |

## 4. Lan truyền lỗi & fallback

| Lỗi | Ảnh hưởng | Fallback |
|---|---|---|
| MAP API công khai lỗi | Khách không thấy sơ đồ | Client dùng layout đã cache theo checksum (IndexedDB); MOD-04 vẫn cho phép "chọn ghế tốt nhất" (MOD-06) không cần sơ đồ |
| MOD-04 lỗi | Heatmap stale, impact không quyết định | Fail-closed cho impact (không bao giờ đoán `REBIND_ALLOWED`) |
| MOD-02 lỗi | Không archive, không tải sơ đồ công khai | 503; editor vẫn dùng được |
| MOD-01 (engine phê duyệt) lỗi | Không tạo được yêu cầu thay đổi | 503, rollback; không bao giờ rebind khi chưa `APPROVED` |
| MOD-07 lỗi | Viewer không có giá; readiness không kết luận | Ẩn giá, khóa lọc ngân sách; readiness 503 fail-closed |
| MOD-06/MOD-18 lỗi | Không có ghế đề xuất | Ẩn lớp đề xuất; chọn thủ công vẫn dùng được |
| Outbox chậm | MOD-02 thấy version mới trễ | MOD-02 có thể đọc trực tiếp qua `checkBindable` (sync) |
| MAP lỗi khi MOD-04 sinh tồn kho | Không mở bán được | MOD-04 retry idempotent; MOD-02 không chuyển `ON_SALE` khi chưa có tồn kho |

## 5. Nguyên tắc

- MAP **không** ghi bảng của module khác; module khác **không** ghi `map_*` (domain-model §2).
- Thuật toán MOD-06/15/17/18 là hàm thuần nhận layout qua port, không truy cập bảng MAP trực tiếp ([ADR-009](../../18-decisions/ADR-009-allocation-pure-library.md)).
- Điều phối lấy snapshot qua cổng owner, không để lõi MAP gọi EVT hoặc gọi lồng ngược. Xem [L-08](../module-dependencies.md).
- Chức năng dùng chung (mục V đặc tả v2): Approval → engine MOD-01; Notification → MOD-14; Audit → kernel `audit_logs` qua `AuditService`, tra cứu/xuất → MOD-20; Reporting → MOD-11; Dashboard sơ đồ ghế → FEAT-MAP-022 của MAP.

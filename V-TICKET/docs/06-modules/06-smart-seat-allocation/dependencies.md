# Dependencies — MOD-06 SSA

> Đồ thị tổng thể: [module-dependencies.md](../module-dependencies.md).

```mermaid
flowchart LR
    ACC["MOD-01 ACC"] -->|"JWT, role, scope"| SSA["MOD-06 SSA"]
    EVT["MOD-02 EVT"] -->|"trạng thái performance, ticket_tiers, order.max_tickets"| SSA
    MAP["MOD-03 MAP"] -->|"hình học ghế, đoạn hàng, khu, STAGE, seat_type, tầm nhìn hạn chế"| SSA
    BKG["MOD-04 BKG"] -->|"snapshot performance_seats, booking.hold.created"| SSA
    WRM["MOD-05 WRM"] -->|"xác thực admission token"| SSA
    PRC["MOD-07 PRC (Phase 4; giá tĩnh từ Phase 2)"] -->|"giá tham khảo theo ghế"| SSA
    FRG2["MOD-17 FRG"] -->|"FragmentationImpactPort (FEAT-FRG-006)"| SSA
    SSA -->|"phương án → hold (qua Customer)"| BKG
    SSA -->|"thư viện: findCandidateBlocks, scoreBlock, countOrphans"| GSO["MOD-15 GSO"]
    SSA -->|"hàm điểm dùng chung, mã lý do để giải thích"| REC["MOD-18 REC"]
    SSA -->|"ứng viên ghế thay thế"| RCV["MOD-12 RCV"]
    SSA -->|"thư viện trong mô phỏng"| TWN["MOD-19 TWN"]
    SSA -->|"snapshot ghế cho đánh giá tác động"| FRG2
    SSA -->|"log allocation_requests"| AIM["MOD-11 AIM"]
    SSA -->|"metrics, alert"| OPS["MOD-14 OPS"]
    LAB["MOD-13 LAB"] -->|"benchmark PoC-04"| SSA
```

## 1. Upstream (SSA cần)

| Module | Dữ liệu/dịch vụ | Kiểu | Khi lỗi | Fallback |
|---|---|---|---|---|
| MOD-01 ACC | Xác thực JWT, role assignment | Sync (guard) | 401/403 | Không |
| MOD-02 EVT | Trạng thái performance, sales phase, `ticket_tiers` (giá cơ sở khi chưa có bảng giá theo ghế), `order.max_tickets`, `hold.max_active_per_user_per_performance` | Sync đọc (cache 30 giây) + event `catalog.performance.*` | Không đọc được → 503 `SSA_SNAPSHOT_UNAVAILABLE` | Dùng cache còn hạn |
| MOD-03 MAP | Seat map version PUBLISHED: tọa độ (+ tỉ lệ quy đổi mét), section/row/`order_index`, lối đi (`map_elements` `AISLE`, `map_rows.breaks`), `STAGE`, `seat_type` (`WHEELCHAIR`/`COMPANION`/`EASY_ACCESS`), thuộc tính tầm nhìn hạn chế | Sync đọc 1 lần/version + event `venue.seat_map_version.published` | Không có hình học → không gợi ý | Static score cache (bất biến) |
| MOD-04 BKG | Snapshot `performance_seats` (status 8 giá trị, tier) | Sync đọc trực tiếp DB qua repository chỉ đọc của BKG | Quá 500 ms → 503 | Cache ≤ 1 giây |
| MOD-04 BKG | Đọc trạng thái k ghế theo khóa chính, không cache (API-SSA-013) | Sync, repository chỉ đọc | Quá 500 ms → 503 | FE gọi hold trực tiếp |
| MOD-04 BKG | `booking.hold.created` (cần `allocationRequestId`) | Async (outbox) | Chậm → chỉ số trễ | Retry consumer |
| MOD-05 WRM | Kiểm tra admission token | Sync in-process | Lỗi → 503 (fail-closed, không cho vượt hàng chờ) | Không |
| MOD-07 PRC (Phase 4; lát cắt bảng giá tĩnh theo hạng/khu dùng từ Phase 2) | Giá hiện hành theo ghế/hạng/khu | Sync in-process | Lỗi → dùng giá `ticket_tiers` + cờ `priceSource=TIER_BASE` | Giá cơ sở |
| MOD-17 FRG (Phase 3) | `FragmentationImpactPort.evaluate` (FEAT-FRG-006) — tác động phân mảnh chính thức cho s_frag; định nghĩa ghế lẻ (spec-v2-mapping §2) | Sync in-process, timeout `allocation.frg_timeout_ms` (20) | Lỗi/timeout → `orphanDelta` cục bộ, `fragmentationSource=LOCAL` | O(1) cục bộ |
| MOD-01 ACC | `identity.user.deleted` | Async | — | — |

## 2. Downstream (dùng SSA)

| Module | Dùng gì | Kiểu | Ảnh hưởng khi SSA lỗi |
|---|---|---|---|
| MOD-04 BKG | Nhận hold với `allocationRequestId` (khách tự chọn phương án) | Gián tiếp qua FE | Không — khách chọn tay |
| MOD-15 GSO | `findCandidateBlocks`, `scoreBlock`, `countOrphans`; bảng `allocation_requests/results`, `allocation_policies` | Thư viện in-process | GSO đánh dấu nhóm lỗi, fallback ([dependencies MOD-15](../15-global-seat-optimization/dependencies.md)) |
| MOD-18 REC | `scoreBlock` + trọng số; `reasonCodes`, `scoreBreakdown` của API-SSA-001/012/004 để sinh câu giải thích hiển thị trên SCR-SSA-002/003 (WF09) | Thư viện + dữ liệu response | REC không xếp hạng/giải thích được; SSA vẫn hiển thị breakdown dạng số |
| MOD-12 RCV | `findCandidateBlocks` cho ứng viên ghế thay thế giữ nhóm | Thư viện | RCV dùng thuật toán matching không cần SSA cho ứng viên lẻ |
| MOD-19 TWN | Toàn bộ thư viện trên snapshot schema `sim` | Thư viện | Mô phỏng không chạy được kịch bản gợi ý |
| MOD-17 FRG | Snapshot trạng thái hàng do SSA truyền vào cổng đánh giá tác động; `countOrphans` của SSA chỉ còn là lớp chuyển tiếp (Deprecated (ADR-014) → hàm của MOD-17) | Thư viện | — |
| MOD-11 AIM | Log `allocation_requests` (export ẩn danh) | Batch | — |

## 3. Events

| Hướng | Event | Đối tác |
|---|---|---|
| Publish | `allocation.policy.updated` | MOD-18, MOD-15 (vô hiệu cache trọng số) |
| Publish | `allocation.suggestion.suspended`, `allocation.suggestion.resumed` | Notification (Organizer), MOD-14 |
| Consume | `booking.hold.created` | MOD-04 |
| Consume | `venue.seat_map_version.published` | MOD-03 |
| Consume | `catalog.performance.sales_opened`, `sales_paused`, `sales_closed`, `cancelled` | MOD-02 |
| Consume | `identity.user.deleted` | MOD-01 |

## 4. Lan truyền lỗi & nguyên tắc

| Nguyên tắc | Mô tả |
|---|---|
| SSA không nằm trên đường giữ ghế | Mọi lỗi SSA chỉ làm mất tính năng gợi ý; hold/đơn/thanh toán không phụ thuộc SSA |
| Fail-closed với hàng chờ | Không xác thực được admission → không gợi ý (tránh vượt hàng chờ) |
| Thư viện thuần | Không gọi I/O trong thư viện; module gọi cung cấp snapshot → dễ test, dùng lại trong mô phỏng (INV-012 do module gọi đảm bảo) |
| Không phụ thuộc vòng | SSA không gọi MOD-15/18/12; chỉ bị gọi. Ngoại lệ có chủ đích: SSA gọi cổng đánh giá tác động của MOD-17, còn MOD-17 chỉ nhận snapshot qua tham số (không gọi ngược SSA) |
| Luồng liên module | WF09 (WF-GEN-009), WF10 (WF-GEN-010) — [workflows.md](workflows.md) |

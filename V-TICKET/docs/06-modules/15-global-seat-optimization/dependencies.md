# Dependencies — MOD-15 GSO

> Đồ thị toàn hệ thống: [module-dependencies.md](../module-dependencies.md).

## 1. Sơ đồ

```mermaid
flowchart LR
    EVT["MOD-02 Event Management"] -->|performance, tier, policy| GSO["MOD-15 GSO"]
    MAP["MOD-03 Seat Map Engine"] -->|tọa độ, hàng, lối đi| GSO
    SSA["MOD-06 Smart Seat Allocation"] -->|thư viện ứng viên + hàm điểm| GSO
    BKG["MOD-04 Booking Engine"] -->|snapshot ghế, hold/order| GSO
    WRM["MOD-05 Waiting Room"] -->|admission token| GSO
    FAE["MOD-16 Fair Access (Phase 4)"] -->|access.draw.completed| GSO
    PRC["MOD-07 Pricing"] -->|"giá theo ghế (bảng giá tĩnh, giá động Phase 4)"| GSO
    FRG["MOD-17 Fragmentation"] -->|"computeSegments, detectOrphans"| GSO
    ACC["MOD-01 Account"] -->|user, scope, identity.user.locked| GSO
    GSO -->|createAllocationHold, createOrderFromHold, releaseHold| BKG
    GSO -->|allocation.batch.completed| TWN["MOD-19 Digital Twin"]
    GSO -->|runs, dry-run| LAB["MOD-13 Performance Lab"]
    GSO -.->|dùng chung hàm điểm| REC["MOD-18 Recommendation"]
    OPS["MOD-14 Infra and DevOps"] -->|job queue, worker, metrics| GSO
    GSO -->|"allocation.item.resolved, allocation.batch.cancelled"| NOTI["MOD-14 Notification Center"]
    GSO -->|"allocation.batch.finalized (đánh giá)"| AIM["MOD-11 Reporting"]
    RCV["MOD-12 Adaptive Recovery"] -->|"GsoLibrary.optimize (WF21, WF22)"| GSO
    TWN -->|"GsoLibrary.optimize, hồ sơ trọng số (WF27)"| GSO
```

## 2. Upstream

| Module | Dữ liệu cần | Kiểu | Khi lỗi | Fallback |
|---|---|---|---|---|
| MOD-06 SSA | `findCandidateBlocks`, `scoreBlock`, `countOrphans`; `allocation_policies` (trọng số điểm); AllocationHistoryPort (nguồn GSO_BATCH, cùng unit of work) | Sync (thư viện in-process) | Lỗi thư viện với nhóm → `UNASSIGNED/CANDIDATE_ERROR` | > 5% nhóm lỗi → run FAILED → greedy |
| MOD-04 BKG | Snapshot `performance_seats` AVAILABLE; đếm ghế theo 8 trạng thái và histogram số vé/đơn (phân tích — yêu cầu bổ sung interface); kiểm tra hold CUSTOMER hiện có; tạo hold `ALLOCATION`; tạo order từ hold; release | Sync (service interface) + Async (event) | Snapshot lỗi → batch FAILED; tạo hold lỗi → retry backoff 3 lần → item UNASSIGNED/CONFLICT | Không có fallback ghi trạng thái ghế (nguồn sự thật duy nhất — ADR-002) |
| MOD-02 EVT | Performance status, ticket tiers, `order.max_tickets`, event/organization | Sync đọc + Async `catalog.performance.*` (gồm `postponed`) | Không đọc được → 503 khi submit | — |
| MOD-03 MAP | Seat map version `PUBLISHED`: hàng, số ghế, lối đi, tọa độ, cờ accessible, `view_restriction`, section (khu); event `venue.seat_map_version.change_requested` | Sync đọc (cache theo version — bất biến INV-008) | Cache miss + lỗi → batch FAILED | Cache theo `seat_map_version_id` (bất biến nên an toàn) |
| MOD-05 WRM | Xác minh admission token | Sync | Lỗi → 503 (fail closed, không cho vượt hàng đợi) | — |
| MOD-16 FAE (Phase 4) | `access.draw.completed` (winners, rank, yêu cầu nhóm) | Async | Event trễ → batch tạo trễ | Consumer idempotent theo `source_draw_id` |
| MOD-07 PRC | Giá theo ghế tại snapshot và tại commit theo chính sách giá | Sync | Không có giá → loại ghế khỏi snapshot | Phase 3 dùng bảng giá tĩnh theo hạng/khu (lát cắt MOD-07, spec-v2-mapping §2); giá động khi MOD-07 hoàn thiện (Phase 4) |
| MOD-17 FRG | `computeSegments`, `detectOrphans` (thư viện thuần, cùng Phase 3) | Sync in-process | Lỗi → batch dùng đếm ghế lẻ nội bộ của run bị đánh dấu `FAILED` | Không có fallback riêng: hai module phải cùng định nghĩa ghế lẻ |
| MOD-01 ACC | Xác thực, role/scope, `identity.user.locked` | Sync + Async | — | — |
| MOD-14 OPS | Job queue, worker, lease, metrics, alert | Hạ tầng | Queue down → batch kẹt CLOSED | Job quét định kỳ re-enqueue batch CLOSED quá 30 giây |

## 3. Downstream

| Module | Dữ liệu cung cấp | Kiểu | Ảnh hưởng khi GSO lỗi |
|---|---|---|---|
| MOD-04 BKG | Yêu cầu tạo hold `ALLOCATION`/order/release | Sync | GSO lỗi không làm hỏng tồn kho ghế; khách vẫn chọn ghế thủ công |
| MOD-19 TWN | Thư viện tối ưu (chạy trong mô phỏng), `allocation.batch.completed` | In-process + Async | Mô phỏng chính sách phân phối thiếu dữ liệu |
| MOD-13 LAB | Kết quả dry-run, runs, benchmark | Async + đọc schema `lab` | Thiếu bằng chứng PoC-05 |
| MOD-18 REC | Không phụ thuộc trực tiếp; cùng dùng hàm điểm của MOD-06 | — | — |
| MOD-12 RCV | `GsoLibrary.optimize` cho tái phân bổ (WF21, WF22) | In-process | RCV dùng fallback greedy nội bộ |
| MOD-14 Notification Center | `allocation.item.resolved`, `allocation.batch.cancelled`, `allocation.batch.completed` (chờ duyệt) để gửi thông báo theo template | Async | Khách không nhận thông báo đẩy; vẫn xem được kết quả ở SCR-GSO-002 |
| MOD-11 AIM (Reporting) | `allocation.batch.finalized` kèm đánh giá | Async | Báo cáo định kỳ thiếu số liệu tối ưu |
| MOD-20 TTM | Đọc `audit_logs` của thao tác GSO để tra cứu/xuất | Đọc | — |
| Analytics / Accountant | Chỉ số occupancy, orphan, revenue | Đọc | Báo cáo thiếu |

## 4. Events

| Event | Hướng | Producer | Consumer |
|---|---|---|---|
| `allocation.batch.completed` | Publish | GSO | MOD-19, MOD-13, analytics |
| `allocation.batch.opened`, `.closed`, `.committed`, `.finalized`, `.failed`, `.cancelled` | Publish (nội bộ) | GSO | GSO (UI realtime), MOD-14 observability và Notification Center, MOD-11 (`.finalized`) |
| `booking.hold.converted`, `booking.hold.expired`, `booking.hold.released` | Consume | MOD-04 | GSO |
| `booking.hold.created` | (không consume — GSO nhận `holdId` đồng bộ) | MOD-04 | — |
| `access.draw.completed` | Consume (Phase 4) | MOD-16 | GSO |
| `allocation.item.resolved` | Publish (nội bộ) | GSO | MOD-14 Notification Center |
| `venue.seat_map_version.change_requested` | Consume | MOD-03 | GSO |
| `catalog.performance.sales_paused`, `sales_closed`, `cancelled`, `postponed` | Consume | MOD-02 | GSO |
| `identity.user.locked` | Consume | MOD-01 | GSO |

## 5. Lan truyền lỗi (failure propagation)

| Lỗi | Lan truyền | Chặn bằng |
|---|---|---|
| Solver chậm | Khách chờ lâu | Timeout + fallback (BR-GSO-016, 017) |
| GSO worker down | Batch kẹt | Lease + job quét; khách luôn có lối chọn thủ công qua MOD-04 |
| MOD-04 quá tải khi commit | Commit chậm, hold tạo trễ | Commit tuần tự theo rank với concurrency giới hạn (đề xuất 20 song song), backoff |
| Commit tạo hold hàng loạt làm tăng tranh chấp | Khách chọn thủ công gặp `BKG_SEAT_UNAVAILABLE` nhiều hơn | Có thể giới hạn batch theo tier/khu (`tier_ids`) để tách nguồn cung thủ công và batch — quyết định vận hành của Organizer |
| Event `booking.hold.*` mất | Item không đến trạng thái cuối | Job reconcile 5 phút (state-machine §1.3) |

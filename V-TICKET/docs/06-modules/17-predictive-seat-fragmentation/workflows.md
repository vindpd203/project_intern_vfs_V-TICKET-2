# Workflows — MOD-17 FRG

> Luồng đầu-cuối liên module (đặc tả v2 mục VI, mã WF-GEN-0NN ↔ WFNN) có sự tham gia của M17:

| WF đặc tả | Mã | Vai trò của FRG | Luồng nội bộ FRG |
|---|---|---|---|
| WF09 Đề xuất ghế tự động | WF09 (WF-GEN-009) — [wf09-seat-recommendation.md](../../07-workflows/wf09-seat-recommendation.md) | Cung cấp tiêu chí Fragmentation cho chấm điểm SSA, quy tắc hòa A/B, phương án thay thế cho REC hiển thị | WF-FRG-002, WF-FRG-008 |
| WF10 Tối ưu phân bổ ghế toàn cục | WF10 (WF-GEN-010) — [wf10-global-seat-optimization.md](../../07-workflows/wf10-global-seat-optimization.md) | Mục tiêu phụ tránh ghế lẻ cho GSO; snapshot `PRE_CHANGE`/`POST_CHANGE` quanh lô và so sánh hiệu quả | WF-FRG-002, WF-FRG-007 |
| WF22 Tái phân bổ ghế hàng loạt | WF22 (WF-GEN-022) — [wf22-bulk-reallocation.md](../../07-workflows/wf22-bulk-reallocation.md) | Đánh giá phân mảnh của phương án tái phân bổ RCV/GSO; so sánh trước/sau khi thực thi | WF-FRG-007 |
| WF27 Mô phỏng chiến lược bán vé | WF27 (WF-GEN-027) — [wf27-sales-strategy-simulation.md](../../07-workflows/wf27-sales-strategy-simulation.md) | Thư viện FRG chạy trong mô phỏng TWN (trigger `SIMULATION`, schema `sim`), đo phân mảnh/năng lực nhóm theo chiến lược | WF-FRG-001 (nhánh `SIMULATION`), WF-FRG-007 |

| WF | Tên | Actor / Trigger | Loại |
|---|---|---|---|
| WF-FRG-001 | Tạo snapshot phân mảnh | Scheduler, Organizer/Operator, `sales_closed` | Async job |
| WF-FRG-002 | Đánh giá tác động trong luồng chấm điểm SSA | SSA (in-process) | Sync |
| WF-FRG-003 | Sinh và xử lý đề xuất | Hệ thống sau snapshot; Organizer | Async + UI |
| WF-FRG-004 | Cập nhật heatmap thời gian thực | Domain events BKG | Event-driven |
| WF-FRG-005 | Phục hồi job lỗi và snapshot cũ | Job giám sát | Recovery |
| WF-FRG-006 | Đánh giá và vòng đời cảnh báo khu vực | `fragmentation.snapshot.completed`; Operator/Organizer | Event-driven + UI |
| WF-FRG-007 | Snapshot ngữ cảnh và so sánh trước/sau tối ưu | GSO, RCV, `allocation.batch.completed`, `recovery.plan.executed` | Async + UI |
| WF-FRG-008 | Phương án thay thế trong luồng đề xuất ghế | SSA/REC khi khách chọn ghế (WF09) | Sync |

## WF-FRG-001 — Tạo snapshot phân mảnh

```mermaid
flowchart TD
    T["Trigger: định kỳ / on-demand / sales_closed / PRE_CHANGE / POST_CHANGE"] --> G{"Performance phân tích được theo BR-FRG-012?"}
    G -- Không --> X1["409 FRG_PERFORMANCE_NOT_ANALYZABLE"]
    G -- Có --> R{"Đã có snapshot PENDING/RUNNING?"}
    R -- Có --> X2["Trả snapshot đang chạy (202)"]
    R -- Không --> D{"Trigger định kỳ và không dirty?"}
    D -- Có --> X3["Bỏ qua, không tạo bản ghi"]
    D -- Không --> P["INSERT snapshot PENDING"]
    P --> RUN["Worker: RUNNING, mở tx REPEATABLE READ READ ONLY"]
    RUN --> A["Nạp adjacency theo seat_map_version (cache)"]
    A --> S["Quét run-length từng hàng"]
    S --> O["Đánh dấu orphan, thống kê"]
    O --> F["Phân bố nhóm, DP E(L), ELR, khu vực, năng lực nhóm, hàng bị chia, heatmap"]
    F --> C["UPDATE COMPLETED, snapshot trước SUPERSEDED, outbox event"]
    RUN -- "Lỗi / timeout" --> FL["FAILED + failure_reason, retry ≤ 3"]
```

| Bước | DB changes | Events | Failure handling |
|---|---|---|---|
| INSERT `PENDING` | `fragmentation_snapshots` (status, trigger, policy_version) | — | Unique partial index chặn bản ghi thứ hai `PENDING/RUNNING` → trả bản hiện có |
| `RUNNING` | `started_at`, `heartbeat_at` mỗi 10 s | — | Heartbeat > `run_timeout_seconds` (mặc định 120) → WF-FRG-005 |
| Đọc tồn kho | Không ghi; đọc `performance_seats` | — | Lỗi kết nối → `FAILED` (`DB_READ_ERROR`) |
| `COMPLETED` | Ghi `summary`, `segments`, `forecast`, `heatmap` (JSONB); snapshot trước → `SUPERSEDED`; cùng transaction ghi `outbox_messages` | `fragmentation.snapshot.completed` | Outbox bảo đảm event không mất |
| Hủy | Nhận `catalog.performance.cancelled` khi đang chạy → `FAILED` (`PERFORMANCE_CANCELLED`) | — | Không sinh đề xuất |

Trigger `SIMULATION` (TWN): cùng luồng nhưng đọc trạng thái mô phỏng và ghi vào `sim.fragmentation_snapshots` (BR-FRG-017).

## WF-FRG-002 — Đánh giá tác động trong luồng chấm điểm SSA

```mermaid
sequenceDiagram
    participant C as Customer
    participant SSA as MOD-06 SSA
    participant FRG as FRG (thư viện)
    participant BKG as MOD-04 BKG
    C->>SSA: Yêu cầu k ghế liền nhau
    SSA->>BKG: Đọc trạng thái hàng ứng viên (read-only)
    SSA->>SSA: Tính Δ cục bộ khi quét và chọn pool theo AVOID
    loop Đối chiếu tối đa K′ khối trong ngân sách chung
        SSA->>FRG: evaluateImpact(rowState, candidate, policy)
        FRG-->>SSA: deltaOrphanSeats, orphanPiecesCreated, dữ liệu khóa hòa
    end
    SSA-->>C: Phương án đã xếp hạng (chưa giữ ghế)
    C->>SSA: Kiểm tra lại API-SSA-013
    SSA-->>C: ALL_AVAILABLE (nhánh còn ghế)
    C->>BKG: Tạo hold (Idempotency-Key)
```

| Nhánh | Hành vi |
|---|---|
| Thành công | SSA dùng `deltaOrphanSeats` làm Δ trong s_frag theo [SSA §7](../06-smart-seat-allocation/algorithms.md). `orphanPiecesCreated` phục vụ khóa hòa. Ghi `fragmentationSource=FRG` khi cả pool khớp |
| Ngân sách đối chiếu vượt | Dừng gọi cổng, dùng `orphanDelta` và khóa hòa cục bộ cho toàn pool. Ghi `fragmentationSource=LOCAL` và tăng `ssa_frg_fallback_total` một lần cho request (EC-FRG-013) |
| Ứng viên không hợp lệ | `FRG_CANDIDATE_INVALID` → SSA loại ứng viên |
| DB changes | Không có |

## WF-FRG-003 — Sinh và xử lý đề xuất

```mermaid
flowchart TD
    S["fragmentation.snapshot.completed"] --> E["Đánh giá luật: orphan HIGH gần đóng bán, tỷ lệ orphan mới cao, ghế QUOTA tạo orphan"]
    E --> N{"Có đề xuất mới ngoài cooldown?"}
    N -- Không --> END1["Kết thúc"]
    N -- Có --> I["INSERT fragmentation_recommendations PROPOSED"]
    I --> EV["Event fragmentation.recommendation.proposed, thông báo Organizer"]
    EV --> U{"Organizer quyết định"}
    U -- ACCEPT --> A["ACCEPTED, audit, deep link sang module đích"]
    U -- DISMISS --> D["DISMISSED + lý do, cooldown"]
    U -- "Không phản hồi" --> X["Hết TTL: EXPIRED"]
    A --> M{"Module đích phát sự kiện áp dụng trước TTL?"}
    M -- Có --> AP["APPLIED"]
    M -- Không --> X
```

| Loại đề xuất | Module đích | Sự kiện xác nhận `APPLIED` |
|---|---|---|
| `ORPHAN_DISCOUNT` | PRC | `pricing.price.changed` có ghế/section thuộc phạm vi đề xuất |
| `ALLOCATION_WEIGHT` | SSA | Sự kiện cấu hình của SSA (do MOD-06 định nghĩa) |
| `GLOBAL_OPTIMIZATION_MODE` | GSO | `allocation.batch.completed` chạy với chế độ tránh ghế lẻ |
| `QUOTA_RELEASE_REVIEW` | BKG | `booking.seat.unblocked` cho ghế thuộc phạm vi |

Với mọi loại, snapshot mới cho thấy ghế mục tiêu không còn `AVAILABLE` → `EXPIRED` (BR-FRG-015).

## WF-FRG-004 — Cập nhật heatmap thời gian thực

```mermaid
sequenceDiagram
    participant BKG as BKG (outbox)
    participant FRG as FRG consumer
    participant SCH as Scheduler
    participant WS as Realtime /ws
    participant UI as Ops Center / Analytics
    BKG->>FRG: booking.hold.* (kể cả payment_started), booking.seat.blocked/unblocked, booking.seat.status_changed
    FRG->>FRG: Đánh dấu performance dirty (idempotent theo event id)
    SCH->>FRG: Tick snapshot_interval_seconds
    FRG->>FRG: WF-FRG-001
    FRG->>WS: fragmentation.heatmap_updated {performanceId, snapshotId}
    WS->>UI: Đẩy tới room performance:{id}:fragmentation
    UI->>FRG: GET heatmap (API-FRG-009)
```

Không đẩy heatmap đầy đủ qua WS (giới hạn payload); chỉ đẩy con trỏ `snapshotId`.

## WF-FRG-005 — Phục hồi job lỗi và snapshot cũ

| Tình huống | Phát hiện | Hành động | Kết quả |
|---|---|---|---|
| Worker chết khi `RUNNING` | `heartbeat_at` cũ hơn `run_timeout_seconds` | Job giám sát đặt `FAILED` (`WORKER_TIMEOUT`), tạo lại `PENDING` nếu `attempt < 3` | Không có snapshot "treo"; unique index được giải phóng |
| Event trùng/không theo thứ tự | `event_id` đã xử lý | Bỏ qua (cờ dirty là idempotent) | Không phân tích sai |
| Snapshot quá cũ trong khi đang bán | `as_of` cũ hơn 3 × interval và performance dirty | Cảnh báo metric `frg_snapshot_staleness_seconds`; UI hiển thị "Dữ liệu cũ" | Operator có thể chạy on-demand |
| Giá đổi | `pricing.price.changed` | Tạo snapshot trigger `PRICE_CHANGED` (tái dùng segments, tính lại ELR) | Doanh thu mất cập nhật |
| Retention | Job hằng ngày | Xóa snapshot định kỳ quá hạn, giữ snapshot `SALES_CLOSED` | BR-FRG-020 |

## WF-FRG-006 — Đánh giá và vòng đời cảnh báo khu vực

```mermaid
flowchart TD
    S["fragmentation.snapshot.completed (không phải SIMULATION)"] --> Z["Tính mức từng khu vực từ summary.zones"]
    Z --> H{"Khu vực HIGH đủ N snapshot liên tiếp và còn đủ ghế trống?"}
    H -- Có --> O{"Đã có cảnh báo OPEN/ACKNOWLEDGED?"}
    O -- Không --> I["INSERT OPEN + outbox fragmentation.alert.raised"]
    O -- Có --> U["Cập nhật last_snapshot_id, metrics"]
    H -- Không --> R{"Có cảnh báo mở và chỉ số dưới ngưỡng trừ biên?"}
    R -- Có --> RS["RESOLVED + fragmentation.alert.resolved"]
    R -- Không --> K["Giữ nguyên"]
    I --> N["Notification Center MOD-14 gửi in-app/email; WS fragmentation.alert_raised"]
    N --> A{"Operator/Organizer xác nhận?"}
    A -- Có --> AK["ACKNOWLEDGED + audit FRG_ALERT_ACKNOWLEDGED"]
    C["catalog.performance.sales_closed / postponed / cancelled"] --> EX["Mọi cảnh báo mở: EXPIRED"]
```

| Bước | DB changes | Events | Failure handling |
|---|---|---|---|
| Đánh giá khu vực | Không | — | Consumer idempotent theo `snapshotId` |
| Mở cảnh báo | INSERT `fragmentation_alerts` + `outbox_messages` (một tx) | `fragmentation.alert.raised` | Vi phạm `ux_frg_alert_open` (xử lý song song) → chuyển sang UPDATE bản đang mở (EC-FRG-022) |
| Gửi thông báo | Không (MOD-14 ghi `notifications`) | — | MOD-14 retry; lỗi cuối → `notification.delivery.failed`, cảnh báo không đổi |
| Xác nhận | UPDATE có `version` + `audit_logs` | — | 409 khi trùng/đã đóng |
| Tự đóng / hết hạn | UPDATE `status`, `close_reason` + outbox | `fragmentation.alert.resolved` | Event đến trễ/trùng → so `last_snapshot_id`, bỏ qua bản cũ |

Hành động tiếp theo nằm ở module khác: xem đề xuất (WF-FRG-003), Organizer chỉnh trọng số Fragmentation ở SSA, Operator lên lô GSO (WF10).

## WF-FRG-007 — Snapshot ngữ cảnh và so sánh trước/sau tối ưu

```mermaid
sequenceDiagram
    participant GSO as MOD-15 GSO / MOD-12 RCV
    participant FRG as FRG
    participant BKG as MOD-04 BKG
    participant UI as Ops Center / Organizer Portal
    GSO->>FRG: requestContextSnapshot(PRE_CHANGE, contextRef)
    FRG->>BKG: Đọc tồn kho (tx read-only)
    FRG-->>FRG: Snapshot PRE_CHANGE COMPLETED
    GSO->>BKG: Thực thi lô / phương án (giữ, đổi ghế theo module sở hữu)
    BKG-->>GSO: Kết quả
    GSO->>FRG: allocation.batch.completed / recovery.plan.executed (outbox)
    alt Đang có snapshot RUNNING
        FRG-->>FRG: Ghi followup_request, chờ bản đang chạy kết thúc
    else Đang có snapshot PENDING
        FRG-->>FRG: Nâng bản PENDING thành POST_CHANGE
    else Không có
        FRG-->>FRG: INSERT PENDING POST_CHANGE
    end
    FRG->>BKG: Đọc tồn kho sau thay đổi
    FRG-->>FRG: Snapshot POST_CHANGE COMPLETED
    UI->>FRG: API-FRG-022 (contextRef)
    FRG-->>UI: before / after / delta, mapVersionChanged
```

| Nhánh | Hành vi |
|---|---|
| Thành công | Cặp snapshot cùng `context_ref`; SCR-FRG-009 hiển thị chênh lệch số cụm, ghế lẻ, năng lực nhóm 2–6, doanh thu kỳ vọng mất |
| Không có `PRE_CHANGE` (GSO/RCV không gọi port) | Baseline = snapshot hoàn tất gần nhất trước `POST_CHANGE`, `baselineApproximate = true` |
| Phương án RCV đổi seat map version (WF21 → WF22) | Chỉ so chỉ số tổng, `mapVersionChanged = true` (EC-FRG-024) |
| Lô GSO bị hủy/không thực thi | Không có sự kiện hoàn tất → không tạo `POST_CHANGE`; `PRE_CHANGE` vẫn là snapshot hợp lệ thông thường |
| Worker chết khi chạy `POST_CHANGE` | WF-FRG-005 retry (≤ 3); `context_ref` giữ nguyên |
| Mô phỏng (WF27) | TWN gọi thư viện trên trạng thái mô phỏng, ghi `sim.fragmentation_snapshots`; so sánh trong cùng schema `sim` (BR-FRG-017, BR-FRG-028) |
| DB changes | `fragmentation_snapshots` (`trigger`, `context_type`, `context_ref`, `followup_request`) |

## WF-FRG-008 — Phương án thay thế trong luồng đề xuất ghế (WF09)

```mermaid
sequenceDiagram
    participant C as Customer
    participant SSA as MOD-06 SSA / MOD-18 REC
    participant FRG as FRG (thư viện)
    participant BKG as MOD-04 BKG
    C->>SSA: Chọn tay ghế 3-6 (hàng 8 ghế trống), hoặc yêu cầu đề xuất 4 ghế
    SSA->>BKG: Đọc trạng thái hàng trong phạm vi (read-only)
    SSA->>FRG: compareOptions / suggest(candidate, scope SECTION, max 3)
    FRG-->>SSA: Phương án 1-4 tốt hơn (1 cụm 4 ghế còn lại), tieBreakKey
    SSA-->>SSA: Lọc theo ngưỡng chất lượng ε
    SSA-->>C: "Gợi ý ghế 1-4: vẫn còn chỗ cho một nhóm 4 người" (giải thích do REC)
    C->>BKG: Giữ ghế đã chọn (Idempotency-Key)
```

| Nhánh | Hành vi |
|---|---|
| Khách giữ lựa chọn ban đầu | Không bị chặn; FRG không có quyền từ chối giữ ghế |
| Ghế thay thế vừa bị người khác giữ | BKG từ chối (INV-001); SSA/REC gọi lại `suggest()` (EC-FRG-023) |
| Phương án gốc đã tốt nhất | `ORIGINAL_IS_BEST`, không hiển thị gợi ý |
| SSA vượt ngân sách thời gian | SSA bỏ qua bước gợi ý thay thế (do SSA quyết định), luồng giữ ghế không bị ảnh hưởng |
| DB changes | Không có |

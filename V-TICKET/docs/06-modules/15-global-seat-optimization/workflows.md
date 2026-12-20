# Workflows — MOD-15 GSO

> Luồng đầu–cuối liên module (đặc tả v2 mục VI) có sự tham gia của MOD-15: WF10 ([WF-GEN-010](../../07-workflows/wf10-global-seat-optimization.md)) tối ưu phân bổ ghế toàn cục, WF21 ([WF-GEN-021](../../07-workflows/wf21-seat-map-change-after-sale.md)) thay đổi sơ đồ sau khi bán, WF22 ([WF-GEN-022](../../07-workflows/wf22-bulk-reallocation.md)) tái phân bổ hàng loạt, WF27 ([WF-GEN-027](../../07-workflows/wf27-sales-strategy-simulation.md)) mô phỏng chiến lược bán vé. Bảng ánh xạ ở §Liên kết luồng đầu–cuối cuối file.
> Trạng thái: ⬜ Not Started (Planned).

| WF | Tên | Loại |
|---|---|---|
| WF-GSO-001 | Batch "chỗ tốt nhất" end-to-end | Thành công + liên module |
| WF-GSO-002 | Timeout và fallback | Thất bại / phục hồi |
| WF-GSO-003 | Commit có xung đột và repair | Thay thế / phục hồi |
| WF-GSO-004 | Khách phản hồi kết quả | Thành công / hủy / hết hạn |
| WF-GSO-005 | Dry-run so sánh thuật toán | Thành công |
| WF-GSO-006 | Hủy batch / performance tạm dừng | Hủy |
| WF-GSO-007 | Batch từ kết quả bốc thăm (Phase 4) | Liên module |
| WF-GSO-008 | Phân tích, chạy thử và áp dụng chiến lược | Thành công / hết hạn |
| WF-GSO-009 | Đánh giá kết quả batch | Thành công |
| WF-GSO-010 | Bộ giải đa nhóm cho tái phân bổ và mô phỏng (gọi từ MOD-12, MOD-19) | Liên module |

## WF-GSO-001 — Batch "chỗ tốt nhất" end-to-end

Là phần lõi của WF10 ([WF-GEN-010](../../07-workflows/wf10-global-seat-optimization.md)).

| Mục | Nội dung |
|---|---|
| Actor | Organizer, Customer, System |
| Trigger | Organizer mở batch |
| Input | Cấu hình batch, yêu cầu khách |
| Output | Hold `ALLOCATION` cho nhóm được gán; event `allocation.batch.completed`, `allocation.batch.committed` |
| DB changes | `allocation_batches` (DRAFT→…→COMMITTED), `allocation_requests`, `allocation_batch_items`, `allocation_batch_runs`, `allocation_results`; MOD-04: `seat_holds`, `seat_hold_items`, `performance_seats` (AVAILABLE→HELD) |
| Failure handling | WF-GSO-002, WF-GSO-003, WF-GSO-006 |

```mermaid
sequenceDiagram
    actor ORG as Organizer
    actor CU as Customer
    participant API as GSO API
    participant WRM as MOD-05
    participant W as GSO worker
    participant LIB as Allocation library
    participant BKG as MOD-04 Booking
    ORG->>API: API-GSO-008 open
    API-->>ORG: batch OPEN
    CU->>API: API-GSO-001 (Idempotency-Key, admission)
    API->>WRM: verifyAdmission
    API->>BKG: kiểm tra hold CUSTOMER hiện có
    API-->>CU: 201 QUEUED
    Note over API: Hết cửa sổ hoặc đủ size
    API->>BKG: snapshotAvailableSeats
    API->>API: batch CLOSED, lưu snapshot, enqueue job
    W->>LIB: candidates, greedy, local search, validate
    W->>API: ghi runs/results, batch SOLVED, outbox allocation.batch.completed
    W->>BKG: createAllocationHold (theo rank, mỗi nhóm)
    BKG-->>W: holdId hoặc BKG_SEAT_UNAVAILABLE
    W->>API: items HELD, batch COMMITTED
    API-->>CU: WebSocket allocation.result_ready
```

| Bước | Mô tả | Rẽ nhánh |
|---|---|---|
| 1 | Organizer mở batch | performance không ON_SALE → 409 |
| 2 | Khách gửi yêu cầu | Sai → 4xx (validations §1–2) |
| 3 | Đóng batch, chụp snapshot | 0 item → FINALIZED (EC-GSO-001) |
| 4 | Worker tối ưu | Timeout → WF-GSO-002 |
| 5 | AUTO commit / MANUAL duyệt | MANUAL quá hạn → WF-GSO-006 |
| 6 | Tạo hold theo rank | Xung đột → WF-GSO-003 |
| 7 | Thông báo khách | → WF-GSO-004 |

## WF-GSO-002 — Timeout và fallback

```mermaid
flowchart TD
    A["SOLVING: greedy xong (run 1)"] --> B["Local search đến deadline"]
    B --> C{"Hết giờ hoặc lỗi?"}
    C -->|Không, hội tụ| D["Validator run 2"]
    C -->|Có| E["Lấy incumbent tốt nhất"]
    E --> D
    D --> F{"Run 2 hợp lệ và F lớn hơn?"}
    F -->|Có| G["Chọn run 2"]
    F -->|Không| H{"Greedy hợp lệ?"}
    H -->|Có| I["Chọn greedy, fallbackUsed = true"]
    H -->|Không| J["Batch FAILED, items UNASSIGNED SOLVER_FAILED"]
    G --> K["SOLVED"]
    I --> K
    J --> L["Thông báo khách: chọn ghế thủ công"]
    OP["Operator: force-fallback"] --> I
```

| Mục | Nội dung |
|---|---|
| Actor | System, Operator |
| Trigger | Deadline `closed_at + solver_timeout_ms`; lỗi solver; API-GSO-015 |
| DB changes | `allocation_batch_runs` (status TIMED_OUT/FALLBACK_GREEDY), `allocation_batches.metrics.fallbackUsed` |
| Events | `allocation.batch.completed` hoặc `allocation.batch.failed` |
| Recovery | Worker chết → lease → chạy lại (state-machine §1.3) |

## WF-GSO-003 — Commit có xung đột và repair

```mermaid
flowchart TD
    S["COMMITTING"] --> L["Lấy item ASSIGNED theo priority_rank"]
    L --> C["BKG.createAllocationHold (key gso:batch:item)"]
    C --> R{"Kết quả"}
    R -->|OK| H["Item HELD"]
    R -->|Ghế không còn hoặc vượt ngân sách| X["Item CONFLICTED"]
    H --> N{"Còn item?"}
    X --> N
    N -->|Có| L
    N -->|Không| Q{"Có CONFLICTED và repair_round nhỏ hơn max?"}
    Q -->|Có| SN["Snapshot mới, greedy cho nhóm CONFLICTED theo rank"]
    SN --> A2["Item ASSIGNED mới hoặc UNASSIGNED"]
    A2 --> L
    Q -->|Không| U["CONFLICTED còn lại thành UNASSIGNED CONFLICT"]
    U --> D["Batch COMMITTED, event allocation.batch.committed"]
```

| Mục | Nội dung |
|---|---|
| Trigger | Batch vào `COMMITTING` |
| Ràng buộc | Mỗi nhóm all-or-nothing; INV-001 do MOD-04 đảm bảo bằng cập nhật có điều kiện |
| DB changes | Items HELD/CONFLICTED/UNASSIGNED; `allocation_batch_runs` thêm run `REPAIR_GREEDY`; `allocation_results` rank mới |
| Failure handling | Worker chết → resume idempotent (EC-GSO-007); MOD-04 không phản hồi → retry có backoff 3 lần, sau đó item `UNASSIGNED/CONFLICT` |

## WF-GSO-004 — Khách phản hồi kết quả

```mermaid
sequenceDiagram
    actor CU as Customer
    participant API as GSO API
    participant BKG as MOD-04
    participant PAY as MOD-08
    CU->>API: API-GSO-003 xem kết quả
    alt Chấp nhận
        CU->>API: API-GSO-004 (Idempotency-Key)
        API->>BKG: createOrderFromHold
        BKG-->>API: orderId (PENDING_PAYMENT)
        API-->>CU: checkoutUrl
        CU->>PAY: thanh toán
        BKG-->>API: event booking.hold.converted
        API->>API: item CONVERTED
    else Từ chối
        CU->>API: API-GSO-005
        API->>BKG: releaseHold
        API->>API: item DECLINED
    else Không phản hồi
        BKG-->>API: event booking.hold.expired
        API->>API: item EXPIRED
    end
```

| Mục | Nội dung |
|---|---|
| Output | Item ở trạng thái cuối; khi mọi item cuối → batch `FINALIZED`, tính `revenueRealizedVnd` |
| Hết hạn | Ghế về AVAILABLE (MOD-04), không phân bổ lại trong batch (BR-GSO-022) |
| Failure | Thanh toán lỗi → theo hold `PAYMENT_PENDING → ACTIVE/EXPIRED` của MOD-04 (ghế `PAYMENT_PENDING → HELD/AVAILABLE`, domain-model §3.4) |

## WF-GSO-005 — Dry-run so sánh thuật toán

```mermaid
flowchart LR
    A["Analyst: API-GSO-017"] --> B["Tạo batch DRY_RUN trong schema lab"]
    B --> C["Nạp snapshot ẩn danh hoặc sinh dataset theo seed"]
    C --> D["Với mỗi thuật toán x seed"]
    D --> E["GREEDY, LOCAL_SEARCH (TS)"]
    D --> F["ILP_CPSAT (Python OR-Tools)"]
    E --> G["Ghi lab.allocation_batch_runs"]
    F --> G
    G --> H["FINALIZED, allocation.batch.completed type DRY_RUN"]
    H --> I["API-GSO-018 báo cáo so sánh"]
```

| Mục | Nội dung |
|---|---|
| DB changes | Chỉ schema `lab` (INV-012) |
| Failure | Runner Python lỗi → run ILP FAILED, các run khác giữ nguyên (EC-GSO-017) |

## WF-GSO-006 — Hủy batch / performance tạm dừng

| Bước | Mô tả |
|---|---|
| 1 | Trigger: API-GSO-014 (Organizer/Operator, có lý do), `catalog.performance.sales_paused/sales_closed/cancelled/postponed`, `venue.seat_map_version.change_requested` (WF21), quá `approval_deadline` |
| 2 | Kiểm tra trạng thái: ∈ {DRAFT, OPEN, CLOSED, SOLVING, SOLVED, PENDING_APPROVAL} → tiếp; `COMMITTING` → dừng tạo hold mới, item chưa commit `CANCELLED`, batch vẫn `COMMITTED`; trạng thái sau → bỏ qua |
| 3 | `UPDATE … SET status='CANCELLED' WHERE id=? AND status IN (...)` (worker kiểm tra lại trước khi ghi kết quả) |
| 4 | Items chưa cuối → `CANCELLED`; outbox `allocation.batch.cancelled`; audit |
| 5 | Thông báo khách có item qua Notification Center MOD-14 (event `allocation.item.resolved`, template `gso.batch_cancelled`): "Đợt phân bổ đã bị hủy" + liên kết chọn ghế thủ công |

## WF-GSO-007 — Batch từ kết quả bốc thăm (Phase 4)

```mermaid
sequenceDiagram
    participant FAE as MOD-16 Fair Access
    participant API as GSO consumer
    participant W as GSO worker
    actor ORG as Organizer
    FAE-->>API: access.draw.completed (drawId, winners theo rank)
    API->>API: tạo batch LOTTERY CLOSED (unique source_draw_id), items theo rank
    API->>W: enqueue job
    W->>W: tối ưu với max inversions = 0
    W->>API: SOLVED, PENDING_APPROVAL
    ORG->>API: API-GSO-013 duyệt
    API->>W: commit (như WF-GSO-003)
```

| Mục | Nội dung |
|---|---|
| Ràng buộc | Rank bất biến (BR-GSO-030); event trùng bị bỏ qua nhờ unique `source_draw_id` |
| Failure | Thiếu thông tin nhóm → item `UNASSIGNED/INVALID_REQUEST` |

## WF-GSO-008 — Phân tích, chạy thử và áp dụng chiến lược

| Mục | Nội dung |
|---|---|
| Actor | Organizer (chính), Operator, Analyst |
| Trigger | Chuẩn bị đợt bán "chỗ tốt nhất" cho một suất diễn |
| Input | Kho ghế hiện tại, nhu cầu (item đang chờ / phân bố / nhập tay), các chiến lược (thuật toán × hồ sơ trọng số) |
| Output | Báo cáo so sánh; nếu áp dụng: batch `DRAFT` có `source_dry_run_id` |
| DB changes | Chỉ `lab.allocation_batches`, `lab.allocation_batch_runs` khi chạy thử (INV-012); khi áp dụng: INSERT `allocation_batches` (`DRAFT`). Không ghi `performance_seats`, `seat_holds` |
| Events | WebSocket `allocation.dry_run_status_changed`; `allocation.batch.completed` (type `DRY_RUN`) |

```mermaid
flowchart TD
    A["Organizer mở SCR-GSO-011"] --> B["Phân tích kho ghế và nhu cầu (API-GSO-021, 022)"]
    B --> C{"Thiếu khối cho cỡ nhóm nào?"}
    C --> D["Chọn hoặc tạo hồ sơ trọng số (API-GSO-024)"]
    D --> E["Chạy thử LIVE_INVENTORY nhiều chiến lược (API-GSO-017)"]
    E --> F["Snapshot ghế AVAILABLE, chỉ đọc, lưu vào lab"]
    F --> G["Worker chạy chiến lược x seed, validator"]
    G --> H["Báo cáo so sánh, baseline GREEDY, Pareto (API-GSO-018)"]
    H --> I{"Áp dụng?"}
    I -->|"Không"| J["Hết hạn sau 24 giờ, không ảnh hưởng gì"]
    I -->|"Có, chiến lược live"| K["API-GSO-026: tạo batch DRAFT, chỉ cấu hình"]
    I -->|"Có, chiến lược chỉ-offline"| L["422 GSO_STRATEGY_NOT_ALLOWED_LIVE"]
    K --> M["WF-GSO-001 từ bước mở batch"]
```

| Bước | Rẽ nhánh / thất bại |
|---|---|
| Phân tích | Chưa có sơ đồ → 409; không dữ liệu nhu cầu → `insufficientData` |
| Chạy thử | Vượt kích thước → 422; runner OR-Tools lỗi → các chiến lược Python `FAILED`, phần còn lại vẫn báo cáo (EC-GSO-017) |
| Áp dụng | Hết hạn → 409 `GSO_DRY_RUN_EXPIRED`; kho ghế đã đổi nhiều so với lúc chạy thử → vẫn cho áp dụng, hiển thị cảnh báo vì lời giải sẽ được tính lại (EC-GSO-022) |
| Hủy | Organizer bỏ qua; không có dữ liệu vận hành nào bị tạo |

## WF-GSO-009 — Đánh giá kết quả batch

| Mục | Nội dung |
|---|---|
| Actor | System (ghi đánh giá), Operator/Organizer/Analyst (xem) |
| Trigger | Batch `SOLVED` (xem sơ bộ); batch `FINALIZED` (ghi đánh giá cuối) |
| DB changes | UPDATE `allocation_batches.evaluation` một lần trong transaction T5 khi `COMMITTED → FINALIZED` |
| Events | `allocation.batch.finalized` kèm tóm tắt đánh giá → khung báo cáo MOD-11 |

```mermaid
sequenceDiagram
    participant BKG as MOD-04 Booking
    participant C as GSO consumer
    participant DB as PostgreSQL
    participant RPT as MOD-11 Reporting
    actor OP as Operator
    BKG-->>C: booking.hold.converted / expired / released
    C->>DB: cập nhật item; nếu mọi item cuối
    C->>DB: tính uplift (run chọn - run GREEDY) và kết quả thực, ghi evaluation, batch FINALIZED
    C->>DB: outbox allocation.batch.finalized
    DB-->>RPT: allocation.batch.finalized (qua outbox)
    OP->>C: API-GSO-027
    C-->>OP: evaluation stage FINAL
```

| Mục | Nội dung |
|---|---|
| Thất bại | Mất event `booking.hold.*` → job reconcile 5 phút (state-machine §1.3) trước khi chốt đánh giá |
| Phục hồi | Đánh giá chỉ đọc dữ liệu đã lưu (runs, items) nên tính lại được nếu transaction T5 lỗi |

## WF-GSO-010 — Bộ giải đa nhóm cho tái phân bổ và mô phỏng

GSO cung cấp `GsoLibrary.optimize` (hàm thuần, ADR-009) cho module khác gọi in-process; GSO không sở hữu sự cố, phương án hay kịch bản của các luồng này.

| Luồng đầu–cuối | Module gọi | Tập ứng viên do module gọi truyền vào | Chiến lược gợi ý | GSO đảm bảo |
|---|---|---|---|---|
| WF21 ([WF-GEN-021](../../07-workflows/wf21-seat-map-change-after-sale.md)) | MOD-12 RCV (sau khi MOD-03 đánh giá tác động) | Ghế `AVAILABLE` của sơ đồ mới ngoài khu bị ảnh hưởng + ghế `RECOVERY_HOLD` của chính phương án | `MCMF_ZONE_BALANCE`, `LOCAL_SEARCH` có timeout | Không đưa ghế `SOLD`/đang giữ của người khác vào lời giải (BR-GSO-033); validator; timeout + fallback (BR-GSO-016, 017) |
| WF22 ([WF-GEN-022](../../07-workflows/wf22-bulk-reallocation.md)) | MOD-12 RCV | Như trên, 500–5.000 ghế cần tái phân bổ (mục tiêu nghiên cứu, chưa đo) | `MCMF_ZONE_BALANCE`, `ILP_CPSAT` (offline đối chiếu), heuristic | Như trên; điểm ghế lẻ qua MOD-17 |
| WF27 ([WF-GEN-027](../../07-workflows/wf27-sales-strategy-simulation.md)) | MOD-19 TWN | Snapshot mô phỏng trong schema `sim` | Mọi chiến lược, tham số theo hồ sơ trọng số (`GsoProfileReader`) | Tất định theo seed (BR-GSO-025); không ghi schema vận hành (INV-012) |

```mermaid
sequenceDiagram
    participant RCV as MOD-12 RCV hoặc MOD-19 TWN
    participant LIB as GsoLibrary (in-process)
    participant FRG as MOD-17 detectOrphans
    RCV->>LIB: optimize(instance, strategy, config, deadline, seed)
    LIB->>LIB: kiểm tra ứng viên chỉ gồm ghế được phép
    LIB->>FRG: đếm ghế lẻ trước và sau
    LIB-->>RCV: lời giải + chỉ số + run log, hoặc INFEASIBLE
```

| Mục | Nội dung |
|---|---|
| DB changes | Không (thư viện thuần); module gọi tự ghi log (`allocation_requests`/`allocation_results` theo MOD-06, hoặc bảng của RCV/TWN) |
| Failure | Hết deadline → trả incumbent tốt nhất hoặc kết quả greedy; lỗi → `INFEASIBLE`, module gọi dùng fallback riêng |

## Liên kết luồng đầu–cuối

| WF đặc tả v2 | Mã | Vai trò của MOD-15 | Luồng nội bộ |
|---|---|---|---|
| WF10 Tối ưu phân bổ ghế toàn cục | [WF-GEN-010](../../07-workflows/wf10-global-seat-optimization.md) | Gom yêu cầu, tối ưu nhiều nhóm, commit hold `ALLOCATION`, đánh giá | WF-GSO-001 → 007, 008, 009 |
| WF21 Thay đổi sơ đồ sau khi bán vé | [WF-GEN-021](../../07-workflows/wf21-seat-map-change-after-sale.md) | Hủy batch chưa commit của suất; bộ giải ghép ghế thay thế | WF-GSO-006, WF-GSO-010 |
| WF22 Tái phân bổ ghế hàng loạt | [WF-GEN-022](../../07-workflows/wf22-bulk-reallocation.md) | Bộ giải ghép đồng thời nhiều booking | WF-GSO-002, WF-GSO-010 |
| WF27 Mô phỏng chiến lược bán vé | [WF-GEN-027](../../07-workflows/wf27-sales-strategy-simulation.md) | Chiến lược phân bổ, hồ sơ trọng số, so sánh chiến lược | WF-GSO-005, WF-GSO-008, WF-GSO-010 |

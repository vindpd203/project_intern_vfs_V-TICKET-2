# WF-GEN-010 — Tối ưu phân bổ ghế toàn cục (spec WF10)

> Nguồn yêu cầu: [đặc tả v2 §VI, §IV M15, M06 6.3, M17](../04-requirements/product-specification-v2.md) (WF10) · ánh xạ: [spec-v2-mapping.md §1, §2](../04-requirements/spec-v2-mapping.md) · trạng thái ghế và hold: [domain-model.md §3.4, §3.5, §7](../08-system-design/domain-model.md) · danh mục: [README.md](README.md).
> Luồng nội bộ: [MOD-15](../06-modules/15-global-seat-optimization/workflows.md), [MOD-17](../06-modules/17-predictive-seat-fragmentation/workflows.md), [MOD-06](../06-modules/06-smart-seat-allocation/workflows.md). Thuật toán: [global-optimization.md](../11-algorithms/global-optimization.md), [seat-fragmentation.md](../11-algorithms/seat-fragmentation.md). Thư viện thuần: [ADR-009](../18-decisions/ADR-009-allocation-pure-library.md); dữ liệu thử nghiệm tách riêng: [ADR-010](../18-decisions/ADR-010-simulation-data-isolation.md).
>
> Trạng thái triển khai: **⬜ Not Started (Planned)**. Mọi chỉ số (số khách được phục vụ, tỷ lệ nhóm ngồi cạnh nhau, tỷ lệ ghế lẻ, thời gian giải) là **mục tiêu đo trong PoC-05**, chưa có kết quả.

## 1. Tổng quan

| Mục | Nội dung |
|---|---|
| ID | WF-GEN-010 = spec **WF10** |
| Module | MOD-15 GSO (gom yêu cầu, giải bài toán nhiều nhóm, validator, commit, theo dõi phản hồi) · MOD-06 SSA (định nghĩa "liền nhau", hàm chấm điểm dùng chung) · MOD-17 FRG (phạt/giới hạn ghế lẻ, snapshot phân mảnh trước–sau) · hỗ trợ: MOD-04 BKG (snapshot ghế, hold `ALLOCATION`, đơn), MOD-05 WRM (admission token), MOD-08 PAY (thanh toán khi khách chấp nhận) |
| Phase | Phase 3 — Tối ưu chỗ ngồi. Batch từ kết quả bốc thăm (MOD-16) thêm ở Phase 4 |
| Actor | ROLE-03 Organizer (cấu hình, mở batch, duyệt commit ở chế độ thủ công); ROLE-07 Operator (giám sát, ép fallback, hủy batch có lý do); ROLE-08 Analyst (dry-run so sánh chiến lược trên schema `lab`); ROLE-02 Customer (gửi yêu cầu "chỗ tốt nhất", chấp nhận/từ chối kết quả); hệ thống: GSO worker |
| Trigger | Organizer mở batch cho một suất đang bán (API-GSO-008), ví dụ đợt mở bán cho khách đi nhóm hoặc cửa sổ "chỗ tốt nhất"; hoặc `access.draw.completed` tạo batch cho người trúng bốc thăm (WF-GSO-007) |
| Input | **Batch:** cửa sổ nhận yêu cầu (đóng theo thời gian hoặc số yêu cầu), trọng số mục tiêu (Σ = 1: số khách được phục vụ, số nhóm ngồi cạnh nhau, giảm ghế lẻ, cân bằng lấp đầy giữa khu, doanh thu theo chính sách), timeout solver, chế độ commit `AUTO`/`MANUAL`, quy tắc tách nhóm, TTL hold `ALLOCATION`. **Yêu cầu khách:** số vé (≤ 6), hạng, ngân sách, chỗ tiếp cận, cho phép tách, admission token |
| Preconditions | Suất `ON_SALE`; một batch chỉ cho một suất (BR-GSO-031); cấu hình bất biến khi batch `OPEN` (BR-GSO-024); khách tối đa một item hiệu lực mỗi batch và không đồng thời có hold `CUSTOMER` (BR-GSO-002) |
| Output / Postconditions | Batch `FINALIZED`; mỗi item ở trạng thái cuối: được giữ ghế bằng hold `ALLOCATION` rồi `CONVERTED`/`DECLINED`/`EXPIRED`, hoặc `UNASSIGNED` kèm lý do; số liệu đánh giá (khách được phục vụ, nhóm ngồi cạnh nhau, ghế lẻ trước–sau) |
| Portal | Customer Portal: SCR-GSO-001, SCR-GSO-002 · Organizer Portal: SCR-GSO-003, SCR-GSO-004, SCR-GSO-005, SCR-FRG-004 · Operations Center (`/ops/optimization`): SCR-GSO-006, SCR-GSO-007, SCR-FRG-001, SCR-FRG-002 |

## 2. Các bước chính

1. **Chạy thử (khuyến nghị).** Analyst/Organizer tạo dry-run (API-GSO-017) trên snapshot ẩn danh hoặc dataset sinh theo seed, so sánh `GREEDY`, `LOCAL_SEARCH` (TypeScript) và `ILP_CPSAT` (Python + OR-Tools, chỉ để đối chiếu) — kết quả chỉ ghi schema `lab` (BR-GSO-023, INV-012); báo cáo so sánh qua API-GSO-018 (WF-GSO-005).
2. **Cấu hình và mở batch.** API-GSO-006/007 tạo `allocation_batches` `DRAFT`; API-GSO-008 → `OPEN` (chỉ khi suất `ON_SALE` — BR-GSO-001).
3. **Nhận yêu cầu.** Customer gửi tại SCR-GSO-001 (API-GSO-001, `Idempotency-Key`, admission token nếu có phòng chờ — BR-GSO-032). MOD-15 kiểm tra khách chưa có hold `CUSTOMER` cho suất (hỏi MOD-04), INSERT `allocation_requests` + `allocation_batch_items` (`QUEUED`).
4. **Đóng và chụp snapshot.** Hết cửa sổ hoặc đủ số yêu cầu → `CLOSED`; MOD-04 trả snapshot ghế `AVAILABLE` nhất quán tại thời điểm đóng (BR-GSO-005). Ràng buộc gốc của đặc tả: **không** di chuyển ghế `SOLD` hay ghế đang được giữ hợp lệ để đạt mục tiêu tối ưu — chỉ ghế `AVAILABLE` trong snapshot là đầu vào.
5. **Giải (`SOLVING`).** GSO worker gọi thư viện allocation (hàm thuần):
   - Sinh ứng viên cho từng nhóm theo định nghĩa liền nhau/tách nhóm của MOD-06 (BR-GSO-010, BR-GSO-009); ràng buộc cứng gán trọn hoặc không (BR-GSO-007), không vượt ngân sách (BR-GSO-008), ghế tiếp cận ưu tiên nhóm cần tiếp cận (BR-GSO-029).
   - Hàm mục tiêu đa mục tiêu theo trọng số (BR-GSO-011); MOD-17 cung cấp phạt/giới hạn ghế lẻ cho từng phương án (BR-GSO-013).
   - Run 1 greedy (baseline) → local search tới deadline → validator bắt buộc (BR-GSO-018) → chọn nghiệm hợp lệ tốt nhất. Ví dụ đặc tả: hàng A còn 6 ghế liền, hàng B còn 4; nhóm 4 và nhóm 6 — phân bổ lần lượt cho nhóm 4 vào hàng A chỉ phục vụ 4 người, tối ưu toàn cục xếp nhóm 4 vào B, nhóm 6 vào A, phục vụ đủ 10 người.
   - Ghi `allocation_batch_runs`, `allocation_results`; batch `SOLVED`; outbox `allocation.batch.completed`.
6. **Duyệt (chế độ thủ công).** `MANUAL` → `PENDING_APPROVAL`; Organizer xem kết quả, so sánh chỉ số tại SCR-GSO-005 và duyệt (API-GSO-013) trước hạn (BR-GSO-020). `AUTO` → commit ngay.
7. **Commit (`COMMITTING`).** Theo thứ tự `priority_rank`, MOD-15 gọi `SeatHoldService.createSystemHold` (API-BKG-020) tạo hold loại `ALLOCATION` cho từng nhóm: UPDATE có điều kiện `AVAILABLE → HELD`, all-or-nothing theo nhóm (BR-GSO-019); khóa idempotency `gso:batch:item`. Nhóm xung đột (ghế đổi sau snapshot) → `CONFLICTED` → vòng repair greedy trên snapshot mới cho các nhóm xung đột; hết số vòng → `UNASSIGNED` lý do `CONFLICT` (WF-GSO-003). Batch `COMMITTED`.
8. **Thông báo khách.** WS `allocation.result_ready` + Notification Center: ghế được gán, thời hạn hold (TTL `ALLOCATION` — BR-GSO-021, mặc định theo `hold.ttl_seconds`).
9. **Khách phản hồi** (WF-GSO-004):
   - **Chấp nhận** (API-GSO-004): MOD-04 tạo đơn `PENDING_PAYMENT` từ hold `ALLOCATION` → thanh toán ([WF-GEN-013](wf13-payment-ticket-issuance.md)): hold `ACTIVE → PAYMENT_PENDING → CONVERTED`, ghế `HELD → PAYMENT_PENDING → SOLD`; item `CONVERTED`.
   - **Từ chối** (API-GSO-005): MOD-04 nhả hold (`RELEASED`), ghế `HELD → AVAILABLE`; item `DECLINED`.
   - **Không phản hồi:** hold `EXPIRED`, ghế `HELD → AVAILABLE`; item `EXPIRED`. Ghế trả về **không** được phân bổ lại trong cùng batch (BR-GSO-022).
10. **Kết thúc và đánh giá.** Khi mọi item ở trạng thái cuối → batch `FINALIZED`. MOD-17 chụp snapshot phân mảnh sau batch để so sánh trước–sau (số cụm ghế trống, kích thước cụm trung bình, tỷ lệ ghế đơn, số nhóm 2–6 người còn phục vụ được); vùng rủi ro cao → `fragmentation.alert.raised` cho Organizer/Operator.

## 3. Sơ đồ tuần tự

```mermaid
sequenceDiagram
    autonumber
    actor ORG as Organizer
    actor CU as Customer
    participant GSO as MOD-15 GSO
    participant W as GSO worker
    participant LIB as Thư viện allocation
    participant FRG as MOD-17 FRG
    participant BKG as MOD-04 BKG
    ORG->>GSO: API-GSO-008 mở batch
    GSO-->>ORG: Batch OPEN
    CU->>GSO: API-GSO-001 yêu cầu chỗ tốt nhất, Idempotency-Key
    GSO->>BKG: Khách đã có hold CUSTOMER?
    BKG-->>GSO: Chưa
    GSO-->>CU: 201 item QUEUED
    Note over GSO: Hết cửa sổ hoặc đủ số yêu cầu
    GSO->>BKG: Snapshot ghế AVAILABLE tại thời điểm đóng
    GSO->>GSO: Batch CLOSED, đưa job vào hàng
    W->>LIB: Ứng viên theo định nghĩa liền nhau của MOD-06
    LIB->>FRG: Phạt ghế lẻ cho từng phương án
    FRG-->>LIB: Mảnh lẻ, nhóm còn phục vụ được
    W->>LIB: Greedy, local search, validator
    LIB-->>W: Nghiệm hợp lệ tốt nhất
    W->>GSO: Batch SOLVED, outbox allocation.batch.completed
    opt Chế độ MANUAL
        ORG->>GSO: API-GSO-013 duyệt kết quả
    end
    loop Mỗi nhóm theo priority_rank
        W->>BKG: API-BKG-020 createSystemHold ALLOCATION
        alt Ghế còn AVAILABLE
            BKG-->>W: holdId, ghế HELD
        else Xung đột
            BKG-->>W: BKG_SEAT_UNAVAILABLE, item CONFLICTED
        end
    end
    W->>GSO: Repair nhóm xung đột, batch COMMITTED
    GSO-->>CU: WS allocation.result_ready
    alt Chấp nhận
        CU->>GSO: API-GSO-004
        GSO->>BKG: Tạo đơn từ hold ALLOCATION
        BKG-->>CU: Đơn PENDING_PAYMENT, chuyển thanh toán
    else Từ chối
        CU->>GSO: API-GSO-005
        GSO->>BKG: Nhả hold, ghế AVAILABLE
    end
```

## 4. Điểm quyết định

```mermaid
flowchart TD
    A["Organizer cấu hình batch"] --> B{"Chạy thử trước?"}
    B -- "Có" --> B1["Dry-run trên schema lab, so sánh chiến lược"]
    B1 --> A
    B -- "Không" --> C{"Suất ON_SALE?"}
    C -- "Không" --> C1["409, không mở batch"]
    C -- "Có" --> D["OPEN, nhận yêu cầu"]
    D --> E{"Hết cửa sổ hoặc đủ yêu cầu?"}
    E -- "Chưa" --> D
    E -- "Có" --> F{"Có item nào?"}
    F -- "Không" --> F1["FINALIZED rỗng"]
    F -- "Có" --> G["CLOSED, snapshot, SOLVING"]
    G --> H{"Hết thời gian hoặc lỗi solver?"}
    H -- "Không" --> I["Local search hội tụ, validator"]
    H -- "Có" --> J{"Greedy hợp lệ?"}
    J -- "Có" --> J1["Dùng greedy, fallbackUsed"]
    J -- "Không" --> J2["FAILED, khách chọn ghế thủ công"]
    I --> K{"Chế độ commit"}
    J1 --> K
    K -- "MANUAL" --> L{"Organizer duyệt trước hạn?"}
    L -- "Không" --> L1["CANCELLED, thông báo khách"]
    L -- "Có" --> M
    K -- "AUTO" --> M["COMMITTING: hold ALLOCATION theo rank"]
    M --> N{"Có nhóm xung đột và còn vòng repair?"}
    N -- "Có" --> N1["Greedy trên snapshot mới cho nhóm xung đột"]
    N1 --> M
    N -- "Không" --> O["COMMITTED, thông báo khách"]
    O --> P{"Phản hồi của khách"}
    P -- "Chấp nhận" --> Q["Đơn, thanh toán, ghế SOLD"]
    P -- "Từ chối hoặc hết hạn" --> R["Ghế AVAILABLE, không phân bổ lại trong batch"]
    Q --> S["Mọi item kết thúc: FINALIZED, so sánh phân mảnh trước và sau"]
    R --> S
```

## 5. Rẽ nhánh

| Nhánh | Điều kiện | Xử lý | Kết quả |
|---|---|---|---|
| Success | Giải xong trong timeout, commit không xung đột, khách chấp nhận | Bước 2–10 | Ghế `SOLD`, batch `FINALIZED` |
| Alternative — duyệt thủ công | `MANUAL` | `PENDING_APPROVAL` → Organizer duyệt | Commit sau khi duyệt |
| Alternative — batch từ bốc thăm | `access.draw.completed` (Phase 4) | WF-GSO-007: rank theo kết quả bốc thăm, bất biến, không đảo thứ tự ưu tiên (BR-GSO-030) | Người trúng nhận ghế theo thứ tự |
| Alternative — tách nhóm | Nhóm cho phép tách, không đủ khối liền | Gán theo dạng tách cho phép (BR-GSO-009) | Nhóm được phục vụ thay vì bị loại |
| Failure — timeout solver | Vượt `solver_timeout_ms` hoặc lỗi | Dùng nghiệm tốt nhất đã có nếu qua validator, nếu không thì greedy (`fallbackUsed = true`); greedy không hợp lệ → `FAILED`, item `UNASSIGNED SOLVER_FAILED` (WF-GSO-002) | Khách được mời chọn ghế thủ công |
| Failure — Operator ép fallback | Solver chạy lâu ảnh hưởng mở bán | API-GSO-015 | Dùng greedy |
| Failure — xung đột khi commit | Ghế đổi trạng thái sau snapshot | Repair theo vòng; còn xung đột → `UNASSIGNED CONFLICT` | Không giữ một phần nhóm |
| Failure — không đạt ngưỡng hài lòng | Phương án dưới ngưỡng satisfaction (BR-GSO-015) | Item `UNASSIGNED` | Khách chọn ghế thủ công |
| Cancellation | Organizer/Operator hủy có lý do (API-GSO-014), quá hạn duyệt, hoặc `catalog.performance.sales_paused`/`sales_closed`/`cancelled` | WF-GSO-006: batch `CANCELLED` nếu chưa commit; đang `COMMITTING` thì dừng tạo hold mới, item chưa commit `CANCELLED` | Hold đã tạo vẫn theo vòng đời hold |
| Cancellation — khách rút yêu cầu | Trước khi batch đóng | API-GSO-002 | Item bị hủy |
| Expiry | Khách không phản hồi trong TTL hold `ALLOCATION` | Hold `EXPIRED`, ghế `AVAILABLE`, item `EXPIRED` | Không phân bổ lại trong batch |
| Recovery — worker chết | Worker dừng giữa `SOLVING`/`COMMITTING` | Lease hết hạn → worker khác chạy lại; commit resume idempotent theo khóa `gso:batch:item` | Không tạo hold trùng |
| Recovery — MOD-04 không phản hồi | Lỗi khi tạo hold | Retry có backoff 3 lần, sau đó item `UNASSIGNED CONFLICT` | Batch vẫn kết thúc |
| Recovery — thanh toán lỗi | Khách chấp nhận nhưng thanh toán thất bại | Theo vòng đời hold: `PAYMENT_PENDING → ACTIVE` (còn TTL) hoặc `→ EXPIRED` | Ghế trả về khi hết hạn |

## 6. Thay đổi dữ liệu

| Bước | Bảng (module sở hữu) | Thay đổi |
|---|---|---|
| 1 | `lab.*` (dry-run của GSO trong schema `lab`) | INSERT batch `DRY_RUN`, runs — không chạm schema vận hành |
| 2 | `allocation_batches` (GSO) | INSERT `DRAFT`; UPDATE `OPEN` |
| 3 | `allocation_requests`, `allocation_batch_items` (GSO) | INSERT item `QUEUED` |
| 4–5 | `allocation_batches`, `allocation_batch_runs`, `allocation_results` (GSO) | UPDATE `CLOSED → SOLVING → SOLVED`; INSERT runs, kết quả |
| 6 | `allocation_batches` (GSO) | UPDATE `PENDING_APPROVAL` → duyệt |
| 7 | `seat_holds` (BKG) | INSERT `ACTIVE`, loại `ALLOCATION` |
| 7 | `seat_hold_items`, `performance_seats` (BKG) | INSERT items; UPDATE ghế `AVAILABLE → HELD` |
| 7 | `allocation_batch_items` (GSO) | UPDATE `HELD`/`CONFLICTED`/`UNASSIGNED`; batch `COMMITTED` |
| 9 | `orders`, `order_items`, `seat_holds`, `performance_seats` (BKG) | Chấp nhận: đơn `PENDING_PAYMENT`, hold `→ PAYMENT_PENDING → CONVERTED`, ghế `HELD → PAYMENT_PENDING → SOLD`. Từ chối/hết hạn: hold `RELEASED`/`EXPIRED`, ghế `HELD → AVAILABLE` |
| 10 | `allocation_batches` (GSO), `fragmentation_snapshots` (FRG) | UPDATE `FINALIZED`; INSERT snapshot sau batch |
| Mọi bước | `outbox_messages`, `audit_logs`, `idempotency_records` (Shared kernel) | INSERT |

## 7. Domain events

| Event | Phát bởi | Tiêu thụ | Khi |
|---|---|---|---|
| `allocation.batch.completed` | MOD-15 GSO | MOD-14 OPS (thông báo Organizer), MOD-13 LAB (số liệu benchmark) | Bước 5 (và cuối dry-run) |
| `booking.hold.created` | MOD-04 BKG | MOD-15 GSO (item `HELD`), MOD-17 FRG | Bước 7 |
| `booking.order.created` | MOD-04 BKG | MOD-08 PAY | Bước 9 — chấp nhận |
| `booking.hold.converted` | MOD-04 BKG | MOD-15 GSO (item `CONVERTED`) | Thanh toán thành công |
| `booking.hold.released`, `booking.hold.expired` | MOD-04 BKG | MOD-15 GSO (item `DECLINED`/`EXPIRED`), MOD-05 WRM (năng lực tiếp nhận) | Bước 9 |
| `fragmentation.alert.raised` | MOD-17 FRG | MOD-14 OPS (cảnh báo Organizer/Operator) | Bước 10, vùng rủi ro phân mảnh cao |
| `catalog.performance.sales_paused`, `catalog.performance.sales_closed`, `catalog.performance.cancelled` | MOD-02 EVT | MOD-15 GSO (hủy/dừng batch) | Bất kỳ lúc nào trước `FINALIZED` |
| `access.draw.completed` | MOD-16 FAE | MOD-15 GSO (tạo batch từ kết quả bốc thăm) | Phase 4 |

MOD-15 có thêm sự kiện nội bộ cho các trạng thái batch (xem WF-GSO-001 … WF-GSO-006). WebSocket: `allocation.result_ready` (MOD-15 → khách).

## 8. Xử lý lỗi và bù trừ

- Giải bài toán chạy **ngoài** mọi transaction giữ ghế; chỉ bước commit chạm `performance_seats`, qua UPDATE có điều kiện của MOD-04 — INV-001 do MOD-04 đảm bảo dù lời giải đã cũ.
- Mỗi nhóm commit trong một transaction riêng (all-or-nothing theo nhóm); batch không cần một transaction khổng lồ cho mọi nhóm.
- Bù trừ khi batch bị hủy giữa `COMMITTING`: không xóa hold đã tạo; khách vẫn có quyền chấp nhận/từ chối, hold hết hạn tự trả ghế. Không có giao dịch tiền trước khi khách chấp nhận.
- Không role nào được gán ghế tay, sửa lời giải hay vượt validator (BR-GSO-026).

## 9. Ràng buộc liên quan

| Loại | ID | Áp dụng |
|---|---|---|
| Invariant | INV-001, INV-009, INV-014 | Một ghế tối đa một nhóm (BR-GSO-006); không vượt sức chứa hạng; một batch một suất |
| Invariant | INV-011, INV-012 | Không đổi ghế đã bán; dry-run chỉ ghi schema `lab` |
| Business rule | BR-GSO-001 … BR-GSO-011, BR-GSO-013, BR-GSO-015 … BR-GSO-026, BR-GSO-028 … BR-GSO-032 | Điều kiện mở/nhận yêu cầu, snapshot, ràng buộc cứng, ngân sách, tách nhóm, định nghĩa liền nhau, hàm mục tiêu, phạt ghế lẻ, ngưỡng hài lòng, timeout, fallback, validator, commit, chế độ duyệt, TTL, phản hồi khách, dry-run, cấu hình bất biến, tất định, không can thiệp tay, phản ứng khi tạm dừng/hủy, tiếp cận, bốc thăm, một suất, admission |
| Business rule | BR-FRG-001, BR-FRG-004, BR-FRG-010, BR-FRG-019 | Chỉ đọc tồn kho; ngưỡng ghế lẻ; hàm thuần; mức rủi ro |
| Business rule | BR-BKG-023 | Hold `ALLOCATION` không tính vào giới hạn hold của khách; TTL do bên gọi đặt |

## 10. Truy vết

| Loại | ID |
|---|---|
| Workflow nội bộ | WF-GSO-001 … WF-GSO-007; WF-FRG-001 (tạo snapshot), WF-FRG-003 (sinh và xử lý đề xuất), WF-FRG-004 (heatmap) |
| Feature | FEAT-GSO-001 … FEAT-GSO-013; FEAT-SSA-004 Tìm ghế liền nhau, FEAT-SSA-007 Tính điểm ghế; FEAT-FRG-001, FEAT-FRG-002, FEAT-FRG-003, FEAT-FRG-006, FEAT-FRG-007, FEAT-FRG-008; FEAT-BKG-017 Hold hệ thống |
| API | API-GSO-001 … API-GSO-018; API-BKG-020; API-FRG-001, API-FRG-004, API-FRG-008, API-FRG-009 |
| Screen | SCR-GSO-001 … SCR-GSO-007; SCR-FRG-001, SCR-FRG-002, SCR-FRG-004 |
| Chưa có ID (mô tả theo module) | MOD-15: cân bằng tỷ lệ lấp đầy giữa các khu vực (mục tiêu riêng trong hàm mục tiêu). MOD-17: so sánh hiệu quả trước và sau tối ưu, dự báo nhu cầu đặt vé theo nhóm cho cấu hình batch |

## 11. Ghi chú và quyết định mở

- Có kéo dài TTL hold `ALLOCATION` so với hold `CUSTOMER` (khách cần thời gian xem kết quả) hay không — quyết định mở (BR-GSO-021).
- Route màn hình so sánh thuật toán (SCR-GSO-007) chuyển từ `/lab/...` sang Operations Center `/ops/...` theo [spec-v2-mapping §7](../04-requirements/spec-v2-mapping.md); tài liệu UI MOD-15 cập nhật.
- MOD-06 và MOD-15 là hai mức của cùng thư viện: MOD-06 tối ưu cho một khách tức thời ([WF-GEN-009](wf09-seat-recommendation.md)), MOD-15 tối ưu cho nhiều khách theo lô — dùng chung định nghĩa liền nhau và hàm điểm để kết quả nhất quán.

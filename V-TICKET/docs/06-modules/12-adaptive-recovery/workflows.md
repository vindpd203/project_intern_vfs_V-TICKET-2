# Workflows — MOD-12 Adaptive Recovery Engine (RCV)

> Luồng liên module end-to-end theo đặc tả v2 (WF01–WF30 = WF-GEN-001..030): WF14 (WF-GEN-014) [wf14-late-payment-after-hold-expiry.md](../../07-workflows/wf14-late-payment-after-hold-expiry.md), WF15 (WF-GEN-015) [wf15-paid-without-ticket.md](../../07-workflows/wf15-paid-without-ticket.md), WF21 (WF-GEN-021) [wf21-seat-map-change-after-sale.md](../../07-workflows/wf21-seat-map-change-after-sale.md), WF22 (WF-GEN-022) [wf22-bulk-reallocation.md](../../07-workflows/wf22-bulk-reallocation.md), WF23 (WF-GEN-023) [wf23-event-postpone-cancel.md](../../07-workflows/wf23-event-postpone-cancel.md), WF24 (WF-GEN-024) [wf24-bulk-refund.md](../../07-workflows/wf24-bulk-refund.md), WF29 (WF-GEN-029) [wf29-transaction-trace-complaint.md](../../07-workflows/wf29-transaction-trace-complaint.md). File này mô tả các luồng bên trong RCV. Phê duyệt đi qua engine MOD-01; thông báo đi qua MOD-14.

| WF | Tên | Loại |
|---|---|---|
| WF-RCV-001 | Luồng chính: đóng khu vực → phục hồi → đóng sự cố | Thành công, liên module |
| WF-RCV-002 | Lập phương án, dry-run và phê duyệt | Thành công / thay thế / từ chối |
| WF-RCV-003 | Phản hồi đề xuất (chấp nhận / từ chối / hết hạn) | Thành công / hết hạn |
| WF-RCV-004 | Tính toán lại có giới hạn vòng (tăng dần, bảo toàn lựa chọn đã xác nhận) | Thay thế |
| WF-RCV-005 | Lỗi khi thực thi và phục hồi saga | Thất bại / phục hồi |
| WF-RCV-006 | Hủy bỏ sự cố và hủy suất diễn giữa chừng | Hủy |
| WF-RCV-007 | Ghế hỏng → bảo trì | Thành công, liên module (đặc tả v2) |
| WF-RCV-008 | Thay đổi sơ đồ sau mở bán — WF21 (WF-GEN-021) | Liên module (đặc tả v2) |
| WF-RCV-009 | Hoãn / hủy / đổi địa điểm — WF23 (WF-GEN-023), WF24 (WF-GEN-024) | Liên module (đặc tả v2) |
| WF-RCV-010 | Thanh toán thành công nhưng chưa có vé — WF14 (WF-GEN-014), WF15 (WF-GEN-015) | Phục hồi (đặc tả v2) |
| WF-RCV-011 | Sai lệch dữ liệu đặt vé và truy vết — WF29 (WF-GEN-029) | Phục hồi (đặc tả v2) |

WF-RCV-001 và WF-RCV-002 là phần RCV của WF22 (WF-GEN-022) [wf22-bulk-reallocation.md](../../07-workflows/wf22-bulk-reallocation.md).

---

## WF-RCV-001 — Luồng chính

| Mục | Nội dung |
|---|---|
| Actor | Operator, Organizer, Accountant, Customer, System |
| Trigger | Báo cáo sự cố `SECTION_CLOSURE` (luồng mẫu; loại khác theo hồ sơ [business-rules.md §1.1](business-rules.md)) |
| Input | performanceId, sectionIds |
| Output | Mọi khách bị ảnh hưởng có vé mới hoặc được hoàn tiền; báo cáo sau sự cố |
| Failure handling | Xem WF-RCV-005; mọi bước gọi module khác idempotent |

```mermaid
sequenceDiagram
    autonumber
    participant OP as Operator
    participant RCV as RCV
    participant BKG as BKG
    participant TKT as TKT
    participant TWN as TWN
    participant ACC as ACC
    participant OR as Organizer
    participant CU as Customer
    participant PAY as PAY
    OP->>RCV: POST incidents (SECTION_CLOSURE)
    RCV-->>OP: incident REPORTED
    OP->>RCV: POST confirm
    RCV->>BKG: block seats INCIDENT, release customer holds
    RCV->>TKT: lock tickets (reason RECOVERY)
    RCV->>RCV: impact assessment + affected bookings
    OP->>RCV: POST plans (5 strategies)
    RCV->>RCV: candidates + solver + cost
    OP->>RCV: POST dry-run
    RCV->>RCV: dry-run INTERNAL (Phase 4)
    opt Phase 5
        RCV->>TWN: run scenario (schema sim)
        TWN-->>RCV: simulation.run.completed
    end
    OP->>RCV: POST submit
    RCV->>BKG: create RECOVERY holds (all-or-nothing)
    RCV->>ACC: create approval request RECOVERY_PLAN
    OR->>ACC: decide APPROVE (MOD-01)
    ACC-->>RCV: identity.approval.approved
    OP->>RCV: POST execute
    RCV-->>CU: offer (email, in-app)
    CU->>RCV: POST response ACCEPT
    RCV->>BKG: convert RECOVERY hold, swap order item seat
    RCV->>TKT: void old, issue new
    RCV->>PAY: refund price diff (if any)
    RCV->>RCV: all resolved, plan COMPLETED, incident RESOLVED
    OP->>RCV: generate report, close
```

| Bước | DB changes (bảng RCV) | Events phát |
|---|---|---|
| Báo cáo | INSERT `incidents` (REPORTED) | `recovery.incident.reported` |
| Xác nhận | UPDATE `incidents` → ASSESSING | `recovery.incident.confirmed` |
| Đánh giá | INSERT `impact_assessments`, `affected_bookings` | — |
| Tạo plan | INSERT `recovery_plans` (DRAFT), `recovery_options`; incident → PLANNING | — |
| Dry-run | UPDATE plan → SIMULATED | `recovery.plan.simulated` |
| Trình | UPDATE plan → PENDING_APPROVAL | `recovery.plan.submitted` |
| Duyệt | ~~INSERT `plan_approvals`~~ (Deprecated (ADR-014)); nhận `identity.approval.approved` → plan APPROVED, lưu `approved_envelope` | `recovery.plan.approved` |
| Thực thi | plan → EXECUTING; incident → RESOLVING; INSERT `recovery_offers` | `recovery.plan.executed`, `recovery.offer.sent` |
| Phản hồi | UPDATE offer; UPDATE `affected_bookings.resolution_status` | `recovery.offer.accepted` / `declined` / `expired` |
| Hoàn tất | plan → COMPLETED; incident → RESOLVED → CLOSED | `recovery.plan.completed`, `recovery.incident.resolved`, `recovery.incident.closed` |

## WF-RCV-002 — Lập phương án, dry-run, phê duyệt

```mermaid
flowchart TD
    A["Operator chọn chiến lược"] --> B{"startAt - now >= min_lead_time?"}
    B -- "Không" --> B2["Chỉ REFUND_ONLY"]
    B -- "Có" --> C["Sinh ứng viên + solver từng chiến lược"]
    B2 --> D
    C --> D["Plan DRAFT với các option"]
    D --> E["Operator chọn option, chạy dry-run (Phase 4 nội bộ, Phase 5 MOD-19)"]
    E --> F{"Dry-run khả thi?"}
    F -- "Không" --> D
    F -- "Có" --> G["Plan SIMULATED"]
    G --> H{"Tồn kho đổi kể từ dry-run?"}
    H -- "Có" --> E
    H -- "Không" --> I["BKG tạo hold RECOVERY"]
    I --> J{"Hold đủ?"}
    J -- "Không" --> K["Rollback hold, báo RCV_CANDIDATE_UNAVAILABLE"]
    K --> C
    J -- "Có" --> L["Plan PENDING_APPROVAL, tạo approval request MOD-01"]
    L --> M{"Organizer quyết định (engine MOD-01)"}
    M -- "Từ chối" --> N["Plan REJECTED, release hold"]
    M -- "Duyệt" --> O{"Cần duyệt tài chính?"}
    O -- "Không" --> P["Plan APPROVED"]
    O -- "Có" --> Q{"Accountant quyết định"}
    Q -- "Duyệt" --> P
    Q -- "Từ chối" --> N
```

Từ đặc tả v2, hai nút quyết định trên là các bước của approval request MOD-01 (`RECOVERY_PLAN` 1 hoặc 2 cấp theo ngưỡng, SOD-02 do engine kiểm tra); RCV chỉ nhận `identity.approval.approved`/`rejected`.

Rẽ nhánh hết hạn: hold RECOVERY có TTL; nếu plan nằm `PENDING_APPROVAL` quá lâu đến mức cửa sổ phản hồi < 60 phút, hệ thống cảnh báo Organizer/Admin và Operator phải supersede bằng plan `REFUND_ONLY` (EC-RCV-010).

## WF-RCV-003 — Phản hồi đề xuất

```mermaid
stateDiagram-v2
    [*] --> OFFERED
    OFFERED --> ACCEPTED: khach chap nhan truoc han
    OFFERED --> DECLINED: khach tu choi
    OFFERED --> EXPIRED: qua han
    ACCEPTED --> [*]
    DECLINED --> [*]
    EXPIRED --> [*]
```

| Kết quả | Hành động tiếp theo | Resolution |
|---|---|---|
| `ACCEPTED` | Saga reissue (FEAT-RCV-016) | `REISSUED` |
| `DECLINED` (reason `REFUND`) | Refund (FEAT-RCV-017) | `REFUNDED` |
| `DECLINED` (reason `ALTERNATIVE_REQUESTED`) | WF-RCV-004 (tính lại tăng dần) | `OFFERED` (offer mới) hoặc `PENDING` khi chờ duyệt |
| `ACCEPTED` (`POSTPONEMENT_CHOICE`, `KEEP_TICKET`) | Không đổi vé | `KEPT` |
| `EXPIRED` + default `KEEP_TICKET` | Không đổi vé | `KEPT` |
| `EXPIRED` + default `REFUND` | Refund | `REFUNDED` |
| `EXPIRED` + default `ACCEPT_REPLACEMENT` | Reissue | `REISSUED` |

Race: phản hồi và expiry job cùng cập nhật bằng `UPDATE … WHERE status='OFFERED' AND deadline_at > now()` (job dùng `deadline_at <= now()`), chỉ một câu lệnh ảnh hưởng 1 dòng.

## WF-RCV-004 — Tính toán lại

```mermaid
flowchart TD
    A["Khách chọn muốn phương án khác"] --> A1{"Còn lượt yêu cầu và đủ lead time?"}
    A1 -- "Không" --> C["Áp dụng REFUND"]
    A1 -- "Có" --> R1["Tính lại tăng dần: cố định gán ACCEPTED và hold RECOVERY đang OFFERED"]
    R1 --> R2{"Có ghế trong ngưỡng chất lượng?"}
    R2 -- "Không" --> R5["Offer mới chỉ có REFUND"]
    R2 -- "Có" --> R3{"Trong phạm vi đã duyệt?"}
    R3 -- "Có" --> R4["Plan revision + 1, offer mới"]
    R3 -- "Không" --> R6["Approval request MOD-01 cho phần vượt"]
    R6 --> R4
    R4 --> G{"Phản hồi"}
    R5 --> G
    G -- "Chấp nhận" --> H["Reissue"]
    G -- "Từ chối / hết hạn" --> A1
    O["Operator tính lại thủ công (FEAT-RCV-015)"] --> B{"round < max_recompute_rounds và đủ lead time?"}
    B -- "Không" --> C
    B -- "Có" --> D["Plan con DRAFT, round + 1"]
    D --> E["Dry-run, trình, duyệt lại (SOD-02)"]
    E --> F["Offer mới cho booking"]
    F --> G
```

## WF-RCV-005 — Lỗi khi thực thi và phục hồi saga

```mermaid
flowchart TD
    A["Bước saga: BKG convert / TKT reissue / PAY refund"] --> B{"Thành công?"}
    B -- "Có" --> C["Ghi kết quả bước, bước tiếp"]
    B -- "Lỗi tạm thời" --> D["Retry backoff 1s, 5s, 30s, 2m, 10m"]
    D --> B
    B -- "Quá 5 lần / lỗi nghiệp vụ" --> E["affected_booking RESOLUTION_FAILED"]
    E --> F["Cảnh báo Operator trên SCR-RCV-007"]
    F --> G{"Operator xử lý"}
    G -- "Thử lại" --> A
    G -- "Chuyển hoàn tiền" --> H["Refund qua PAY"]
    G -- "Điều tra" --> I["MOD-20 Time Machine"]
```

- Mỗi bước gửi kèm khóa idempotent `rcv-offer-{offerId}-{step}`; module đích trả kết quả cũ nếu nhận lại.
- Plan → `FAILED` chỉ khi lỗi hệ thống không thể tiếp tục cho toàn bộ plan (ví dụ BKG từ chối mọi convert do hold RECOVERY đã mất); khi đó Operator tạo plan mới.

## WF-RCV-006 — Hủy bỏ sự cố / hủy suất diễn giữa chừng

```mermaid
flowchart TD
    A{"Sự kiện kích hoạt"} -- "Operator dismiss" --> B["Incident DISMISSED"]
    B --> C["BKG gỡ BLOCKED INCIDENT về trạng thái trước"]
    C --> D["TKT mở khóa vé"]
    D --> E["Supersede plan DRAFT/SIMULATED"]
    A -- "catalog.performance.cancelled" --> F["Plan non-terminal SUPERSEDED"]
    F --> G["Offer OFFERED chuyển EXPIRED (reason PERFORMANCE_CANCELLED)"]
    G --> H["Không tạo refund RCV - luồng hủy sự kiện hoàn tiền"]
    H --> I["Release hold RECOVERY, incident RESOLVED, báo cáo"]
```

Lưu ý: incident đang `ASSESSING` khi suất diễn bị hủy → `DISMISSED` (reason `PERFORMANCE_CANCELLED`); đang `RESOLVING` → `RESOLVED`; đang `PLANNING` → `PLANNING → RESOLVED` (đã có trong domain-model §3.12). Từ đặc tả v2, việc hủy còn tạo incident hủy riêng theo WF-RCV-009.

## WF-RCV-007 — Ghế hỏng → bảo trì (đặc tả v2)

| Mục | Nội dung |
|---|---|
| Actor | Staff/Venue Manager (báo cáo), Operator, Customer, System |
| Trigger | Báo cáo `SEAT_DAMAGE` với `scopeType=SEATS` |
| Output | Ghế hỏng ở `MAINTENANCE`, khách của ghế có ghế khác hoặc được hoàn tiền |
| BR / FEAT | BR-RCV-030, FEAT-RCV-022 |

```mermaid
flowchart TD
    A["Báo cáo SEAT_DAMAGE (seatIds)"] --> B["Operator xác nhận"]
    B --> C{"Trạng thái ghế"}
    C -- "AVAILABLE" --> D["BKG: AVAILABLE sang MAINTENANCE"]
    C -- "HELD" --> E["Release hold khách, sang MAINTENANCE"]
    C -- "PAYMENT_PENDING" --> F["Chờ kết quả thanh toán (EC-RCV-019)"]
    C -- "SOLD" --> G["BKG: SOLD sang BLOCKED (INCIDENT), TKT khóa vé"]
    F --> C
    G --> H["Plan nhỏ: ghế thay thế cùng hạng (WF-RCV-002)"]
    H --> I["Offer, phản hồi, reissue hoặc refund (WF-RCV-003)"]
    I --> J{"Mọi booking kết thúc?"}
    J -- "Chưa" --> I
    J -- "Rồi" --> K["Bàn giao bảo trì: BLOCKED sang MAINTENANCE"]
    K --> L["Incident RESOLVED, báo cáo, CLOSED"]
```

Ghế trở lại bán (`MAINTENANCE → AVAILABLE`) do MOD-03/MOD-04 thực hiện sau khi sửa xong — ngoài phạm vi RCV.

## WF-RCV-008 — Thay đổi sơ đồ sau mở bán — WF21 (WF-GEN-021)

Luồng tổng: [wf21-seat-map-change-after-sale.md](../../07-workflows/wf21-seat-map-change-after-sale.md).

```mermaid
sequenceDiagram
    autonumber
    participant MAP as MAP
    participant RCV as RCV
    participant ACC as ACC
    participant OR as Organizer
    participant BKG as BKG
    participant CU as Customer
    MAP->>RCV: venue.seat_map_version.change_requested
    RCV->>RCV: incident SEAT_MAP_CHANGE (SYSTEM), diff theo seat_key
    RCV->>RCV: assessment + map_diff + dự toán chi phí
    OR->>RCV: xem tác động (API-RCV-033)
    OR->>ACC: quyết định change request (MOD-01)
    alt Từ chối
        ACC-->>RCV: identity.approval.rejected
        RCV->>RCV: incident DISMISSED (CHANGE_REJECTED)
    else Duyệt
        ACC-->>RCV: identity.approval.approved
        RCV->>BKG: block ghế bị xóa/đổi hạng có khách (INCIDENT)
        RCV->>RCV: plan, dry-run, phê duyệt (WF-RCV-002)
        RCV-->>CU: offer qua MOD-14
        RCV->>MAP: thông báo có thể gắn version mới khi hết ghế bán bị ảnh hưởng
    end
```

| Bước | DB changes (bảng RCV) | Events |
|---|---|---|
| Nhận change request | INSERT `incidents` (`source=SYSTEM`, `source_ref=changeRequestId`), `impact_assessments.map_diff` | `recovery.incident.reported` |
| Từ chối | incident → DISMISSED | `recovery.incident.dismissed` |
| Duyệt | Như WF-RCV-001 từ bước Xác nhận | Như WF-RCV-001 |

## WF-RCV-009 — Hoãn / hủy / đổi địa điểm — WF23 (WF-GEN-023), WF24 (WF-GEN-024)

Luồng tổng: [wf23-event-postpone-cancel.md](../../07-workflows/wf23-event-postpone-cancel.md), [wf24-bulk-refund.md](../../07-workflows/wf24-bulk-refund.md).

```mermaid
flowchart TD
    A{"Nguồn"} -- "catalog.*.postponed" --> P1["Incident EVENT_POSTPONEMENT (SYSTEM)"]
    A -- "catalog.*.cancelled" --> C1["Incident EVENT_CANCELLATION / PERFORMANCE_CANCELLATION (SYSTEM)"]
    A -- "Operator báo cáo VENUE_CHANGE" --> V1["Incident VENUE_CHANGE + suất đích + ánh xạ hạng"]
    P1 --> P2["Offer POSTPONEMENT_CHOICE: KEEP_TICKET hoặc REFUND"]
    P2 --> P3{"Phản hồi trước refundDeadline"}
    P3 -- "Giữ vé / hết hạn" --> P4["Booking KEPT"]
    P3 -- "Hoàn tiền" --> P5["Refund 100% qua MOD-08 (lô nếu vượt ngưỡng)"]
    C1 --> C2["Liên kết lô hoàn tiền MOD-08 (không tạo refund RCV)"]
    C2 --> C3{"Bồi hoàn thêm?"}
    C3 -- "Có" --> C4["Plan REFUND_ONLY có phê duyệt MOD-01"]
    C3 -- "Không" --> C5["Chờ payment.refund_batch.completed"]
    C4 --> C5
    V1 --> V2["Solver xếp ghế ở suất đích theo phân vị chất lượng"]
    V2 --> V3["Phê duyệt, offer đổi địa điểm"]
    V3 --> V4{"Chấp nhận?"}
    V4 -- "Có" --> V5["BKG đơn thay thế ở suất đích, TKT vé mới"]
    V4 -- "Không / thiếu ghế" --> P5
    P4 --> Z["Incident RESOLVED, báo cáo, CLOSED"]
    P5 --> Z
    C5 --> Z
    V5 --> Z
```

## WF-RCV-010 — Thanh toán thành công nhưng chưa có vé — WF14 (WF-GEN-014), WF15 (WF-GEN-015)

Luồng tổng: [wf14-late-payment-after-hold-expiry.md](../../07-workflows/wf14-late-payment-after-hold-expiry.md), [wf15-paid-without-ticket.md](../../07-workflows/wf15-paid-without-ticket.md).

```mermaid
flowchart TD
    A["payment.payment.orphaned"] --> B{"Đã có affected booking cho paymentId?"}
    B -- "Có" --> X["Bỏ qua (idempotent, EC-RCV-022)"]
    B -- "Không" --> C["Ghép vào incident PAID_NO_TICKET mở của suất (hoặc tạo mới)"]
    C --> D{"Đơn PAID nhưng thiếu vé?"}
    D -- "Có" --> E["Yêu cầu MOD-09 phát hành vé"]
    D -- "Không, đơn EXPIRED" --> F{"Ghế gốc còn AVAILABLE?"}
    F -- "Có" --> G["Hold RECOVERY, BKG hoàn tất đơn, phát hành vé"]
    F -- "Không" --> H["Offer ghế tương đương cùng hạng hoặc hoàn tiền"]
    G --> I{"Thắng tranh chấp ghế?"}
    I -- "Không (EC-RCV-021)" --> H
    I -- "Có" --> J["Booking FULFILLED"]
    E --> J
    H --> K["Phản hồi: REISSUED hoặc REFUNDED"]
    C --> T{"Quá resolution_minutes?"}
    T -- "Có" --> U["Trả về MOD-08 hoàn tiền tự động"]
```

## WF-RCV-011 — Sai lệch dữ liệu đặt vé và truy vết — WF29 (WF-GEN-029)

Luồng tổng: [wf29-transaction-trace-complaint.md](../../07-workflows/wf29-transaction-trace-complaint.md).

```mermaid
flowchart TD
    A{"Nguồn phát hiện"} -- "payment.reconciliation.discrepancy_found" --> B["Gợi ý incident BOOKING_DATA_MISMATCH"]
    A -- "Khiếu nại qua MOD-09 / Operator" --> B
    B --> C["Operator xác nhận, đối soát đơn, ghế, vé, thanh toán"]
    C --> D{"Nguồn lỗi rõ?"}
    D -- "Không" --> E["Mở điều tra MOD-20 Time Machine"]
    E --> F["ttm.investigation.completed gắn vào incident"]
    D -- "Có" --> G["Chọn hành động khắc phục (API-RCV-036)"]
    F --> G
    G --> H{"Hành động liên quan tiền?"}
    H -- "Có" --> I["Approval request MOD-01 (Accountant)"]
    H -- "Không" --> J["Gọi API module sở hữu (TKT/BKG)"]
    I --> J
    J --> K["Booking CORRECTED, activity + audit"]
    K --> L["Incident RESOLVED, báo cáo, CLOSED"]
```

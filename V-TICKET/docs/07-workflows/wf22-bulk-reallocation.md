# WF-GEN-022 — Tái phân bổ ghế hàng loạt

> Đặc tả v2: **WF22** ([product-specification-v2.md §VI](../04-requirements/product-specification-v2.md), chi tiết M12 §12.1–12.5 và luồng tổng thể §VII.3). Module theo đặc tả: M12, M15, M17.
> Trạng thái: **⬜ Not Started (Planned)**. "Tái phân bổ 500–5.000 ghế" là **mục tiêu nghiên cứu**, chưa đo, chưa đạt được.
> Trụ cột **Recovery**: không tự ý đổi ghế đã xác nhận (INV-011), giới hạn vòng tính lại, phương án cuối là hoàn tiền.

## 1. Tổng quan

| Mục | Nội dung |
|---|---|
| ID | WF-GEN-022 (spec WF22) |
| Module chính | MOD-12 RCV (sự cố, phương án, offer), MOD-15 GSO (bộ giải ghép nhiều booking với ghế thay thế), MOD-17 FRG (đánh giá ghế lẻ phát sinh) |
| Module liên quan | MOD-01 ACC (engine phê duyệt FEAT-ACC-028: plan gồm nâng hạng miễn phí), MOD-04 BKG (khóa ghế, hold `RECOVERY`), MOD-09 TKT (khóa/phát hành lại/thu hồi vé), MOD-08 PAY (hoàn chênh lệch, hoàn tiền, lô hoàn tiền, bồi hoàn), MOD-19 TWN (dry-run tùy chọn, Phase 5), MOD-02 EVT (tạm dừng bán), MOD-14 OPS (Notification Center) |
| Actor | ROLE-07 Operator (tạo, trình, thực thi); ROLE-03 Organizer (duyệt nghiệp vụ, gồm nâng hạng miễn phí); ROLE-06 Accountant (duyệt tài chính khi vượt ngưỡng); ROLE-02 Customer (phản hồi); ROLE-04 Venue Manager, ROLE-05 Staff (báo sự cố) |
| Trigger | Incident được xác nhận có ghế `SOLD` bị ảnh hưởng: ghế hỏng, khu không dùng được, đổi vị trí sân khấu, đổi sơ đồ ([WF-GEN-021](wf21-seat-map-change-after-sale.md)), giảm sức chứa, đổi địa điểm |
| Input | `performanceId`, loại sự cố, phạm vi (section/row/seat), thời điểm hiệu lực, bằng chứng; chiến lược (`MINIMIZE_COST`, `MAXIMIZE_SATISFACTION`, `MAXIMIZE_REALLOCATED`, `MINIMIZE_GROUP_SEPARATION`, `BALANCED`); hành động mặc định khi hết hạn |
| Điều kiện trước | Suất diễn chưa bắt đầu; `startAt − now ≥ recovery.min_lead_time_minutes` (180) để có phương án đổi ghế, ngược lại chỉ `REFUND_ONLY` (BR-RCV-004); một incident có tối đa một plan non-terminal (BR-RCV-013) |
| Output | Mỗi booking bị ảnh hưởng kết thúc ở `REISSUED`, `REFUNDED` hoặc `NO_ACTION`; plan `COMPLETED`; incident `RESOLVED → CLOSED` kèm báo cáo sau sự cố |
| Phase | **Phase 4** (MOD-12, dry-run nội bộ). Bộ giải MOD-15, MOD-17: Phase 3. Dry-run qua MOD-19: Phase 5, tùy chọn (quyết định D4, BR-RCV-011) |
| Trạng thái | ⬜ Not Started (Planned) |

## 2. Các bước

1. **Phát hiện và xác nhận.** Operator (hoặc Staff/Venue Manager qua SCR-RCV-002) tạo incident `REPORTED` (API-RCV-001, `recovery.incident.reported`); Operator xác nhận (API-RCV-004) → `ASSESSING`.
2. **Khóa khu vực ảnh hưởng** (BR-RCV-002): BKG chuyển ghế trong phạm vi `AVAILABLE → BLOCKED` và `SOLD → BLOCKED` lý do `INCIDENT` (`booking.seat.blocked`), nhả hold `CUSTOMER` (`booking.hold.released`); TKT khóa vé `ISSUED → LOCKED` lý do `RECOVERY` (`ticket.ticket.locked`) — vé **vẫn hợp lệ**. Khi ghế trống không đủ làm ghế thay thế, Operator tạm dừng bán (`catalog.performance.sales_paused`).
3. **Phân tích tác động** (M12 §12.3, API-RCV-006): số ghế, đơn, chủ vé hiện tại (INV-007, BR-RCV-005), nhóm đi cùng (cùng đơn), nhu cầu tiếp cận, tổng giá trị vé, dự toán bồi hoàn, số ghế thay thế khả dụng → `impact_assessments`, `affected_bookings`; incident `PLANNING`.
4. **Sinh phương án** (API-RCV-008): ứng viên = ghế `AVAILABLE` ngoài mọi khu bị ảnh hưởng, không `MAINTENANCE`/`RESERVED` (BR-RCV-007; khi tính lại được dùng lại ghế `RECOVERY_HOLD` của chính plan), chất lượng tương đương và phạt ghế lẻ (BR-RCV-041). Bộ giải MOD-15 ghép **đồng thời** mọi booking (Min-Cost Max-Flow / Integer Programming / heuristic, timeout 30 giây rồi fallback greedy — BR-RCV-022, WF-GSO-002), không chạm ghế `SOLD`/`HELD` hợp lệ khác. MOD-17 chấm ghế lẻ phát sinh cho từng phương án (WF-FRG-002). Mỗi booking nhận một option: cùng hạng, nâng hạng miễn phí (≤ 1 bậc, BR-RCV-025), hạ hạng + hoàn chênh lệch (BR-RCV-008), hoặc hoàn tiền + bồi hoàn (BR-RCV-009). Khách **không bao giờ trả thêm**.
5. **Dry-run** (API-RCV-011, BR-RCV-011, quyết định D4): Phase 4 dùng dry-run nội bộ (`dryRunEngine=INTERNAL`: validator thư viện allocation/dry-run MOD-15 trên snapshot tồn kho, không ghi bảng vận hành); từ Phase 5 có thể chọn dry-run qua MOD-19 (`TWIN`, schema `sim`, seed cố định — WF-TWN-003) → plan `SIMULATED`. Dry-run hết hiệu lực khi `inventoryVersionHash` đổi hoặc sau 30 phút.
6. **Trình và giữ ghế thay thế** (API-RCV-012): BKG tạo hold loại `RECOVERY` all-or-nothing cho mọi ghế trong plan: `AVAILABLE → RECOVERY_HOLD` (BR-RCV-014). Không đủ → rollback, `RCV_CANDIDATE_UNAVAILABLE`, quay lại bước 4. Plan `PENDING_APPROVAL`; RCV tạo approval request MOD-01 `RECOVERY_PLAN` (BR-RCV-039, §8).
7. **Phê duyệt** (API-ACC-077 tại SCR-ACC-029 / SCR-ACC-028; chi tiết phương án ở SCR-RCV-005, SCR-RCV-006): Organizer duyệt nghiệp vụ và **nâng hạng miễn phí**; Accountant duyệt khi tổng chi phí > `recovery.compensation_approval_threshold_vnd` hoặc số refund ≥ `recovery.bulk_refund_approval_min_count` (BR-RCV-010, BR-RCV-039). `identity.approval.approved` → plan `APPROVED` (`recovery.plan.approved`); `identity.approval.rejected` → `REJECTED` (nhả hold `RECOVERY`, ghế `RECOVERY_HOLD → AVAILABLE`).
8. **Thực thi** (API-RCV-014): plan `EXECUTING`, incident `RESOLVING`; RCV tạo `recovery_offers OFFERED`, MOD-14 gửi email + in-app (`recovery.offer.sent`). Hạn `deadlineAt = min(sentAt + 24h, startAt − 2h)` (BR-RCV-015). Khách xem ghế cũ/ghế mới tại SCR-RCV-008.
9. **Phản hồi của khách** (API-RCV-019, một phản hồi mỗi offer — BR-RCV-021):
   - **Đồng ý** (`recovery.offer.accepted`): saga — BKG chuyển hold `RECOVERY → CONVERTED`, ghế mới `RECOVERY_HOLD → SOLD`, `order_items` trỏ ghế mới (`booking.hold.converted`); TKT vé cũ `LOCKED → VOIDED`, vé mới `ISSUED` (`ticket.ticket.reissued`); PAY hoàn chênh lệch hạ hạng và ghi tín dụng bồi hoàn nếu có. Ghế cũ giữ `BLOCKED INCIDENT` (BR-RCV-018).
   - **Yêu cầu phương án khác** (`recovery.offer.alternative_requested`): xem bước 10.
   - **Hoàn tiền / từ chối** (`recovery.offer.declined`): PAY hoàn tiền type `RECOVERY`, đã duyệt cùng plan (`REQUESTED → APPROVED`, BR-RCV-019); TKT vé `LOCKED → REVOKED`; BKG ghế thay thế `RECOVERY_HOLD → AVAILABLE`. Số refund của plan ≥ `recovery.bulk_refund_batch_min_count` → RCV yêu cầu lô hoàn tiền MOD-08 `source=RECOVERY` (API-RCV-034, BR-RCV-043, [WF-GEN-024](wf24-bulk-refund.md)); dưới ngưỡng dùng refund lẻ.
   - **Hết hạn** (`recovery.offer.expired`): áp dụng `defaultActionOnExpiry` đã duyệt và đã công bố trong thông báo — mặc định `REFUND`; `ACCEPT_REPLACEMENT` chỉ khi ghế cùng/hơn hạng và không tách nhóm (BR-RCV-016).
10. **Tính lại phương án** (M12 §12.5, WF-RCV-004, API-RCV-016, BR-RCV-038): chỉ booking còn mở được tính lại; gán đã `ACCEPTED` và ghế `RECOVERY_HOLD` của offer đang `OFFERED` được **cố định** (bảo toàn phương án khách đã xác nhận). Mỗi booking tối đa `recovery.max_alternative_requests_per_booking` lần. Kết quả nằm trong `approved_envelope` của plan (chi phí tăng ≤ ngân sách còn lại đã duyệt, số nâng hạng ≤ số đã duyệt) → gửi offer mới **không duyệt lại**; vượt phạm vi → plan con (`round + 1`, tối đa `recovery.max_recompute_rounds` = 2, BR-RCV-017) đi lại bước 4–8 với approval request mới. Hết lượt hoặc hết ghế → hoàn tiền.
11. **Hoàn tất**: mọi `affected_bookings` ở `REISSUED`/`REFUNDED`/`NO_ACTION` → plan `COMPLETED`, incident `RESOLVED`. Ghế cũ `BLOCKED INCIDENT → MAINTENANCE` nếu là ghế hỏng, hoặc giữ `BLOCKED` nếu khu vực bị bỏ.
12. **Đối soát kết quả** ([WF-GEN-025](wf25-reconciliation-settlement.md)): số ghế `SOLD` ↔ vé hợp lệ (INV-002), tổng hoàn ≤ đã trả (INV-005), tổng bồi hoàn khớp plan đã duyệt.
13. **Báo cáo và đóng** (API-RCV-021, API-RCV-023): báo cáo sau sự cố (FEAT-RCV-018, SCR-RCV-009) → incident `CLOSED` (`recovery.incident.closed`) — chỉ khi đủ điều kiện BR-RCV-023.

## 3. Ví dụ 500 ghế (giả định, theo đặc tả M12)

Ban tổ chức đổi vị trí sân khấu, **500 ghế đã bán** không còn dùng được. Kết quả xử lý **giả định** (số liệu minh họa của đặc tả, không phải kết quả đo):

| Phương án | Số ghế | Trạng thái ghế thay thế khi trình plan | Kết thúc khi khách đồng ý |
|---|---|---|---|
| Chuyển sang ghế cùng hạng | 350 | 350 ghế `AVAILABLE → RECOVERY_HOLD` | `RECOVERY_HOLD → SOLD`, vé mới `ISSUED` |
| Nâng hạng miễn phí | 80 | 80 ghế hạng cao hơn `→ RECOVERY_HOLD` | Như trên; cần Organizer duyệt nâng hạng |
| Hạ hạng và hoàn chênh lệch | 40 | 40 ghế hạng thấp hơn `→ RECOVERY_HOLD` | Như trên + PAY hoàn chênh lệch theo item |
| Hoàn tiền toàn bộ | 30 | Không giữ ghế | Refund `RECOVERY`, vé `REVOKED` |
| **Tổng** | **500** | **470 ghế `RECOVERY_HOLD`** | |

Ở trạng thái này, 500 ghế gốc đang `BLOCKED INCIDENT` với 500 vé `LOCKED` (vẫn hợp lệ). Nếu một số khách (giả định) yêu cầu phương án khác, chỉ booking của họ vào vòng tính lại; các phương án đã được chấp nhận giữ nguyên.

## 4. Sơ đồ tuần tự

```mermaid
sequenceDiagram
    autonumber
    actor OP as Operator
    participant RCV as MOD-12 RCV
    participant BKG as MOD-04 BKG
    participant TKT as MOD-09 TKT
    participant GSO as MOD-15 GSO solver
    participant FRG as MOD-17 FRG
    participant TWN as MOD-19 TWN
    participant ACC as MOD-01 Approval
    actor ORG as Organizer
    actor AC as Accountant
    actor C as Customer
    participant PAY as MOD-08 PAY
    OP->>RCV: Tạo và xác nhận incident
    RCV->>BKG: Khóa ghế BLOCKED INCIDENT, nhả hold CUSTOMER
    RCV->>TKT: Khóa vé LOCKED lý do RECOVERY
    RCV->>RCV: impact_assessments, affected_bookings
    OP->>RCV: Tạo plan, chọn chiến lược
    RCV->>GSO: Ghép toàn bộ booking với ghế ứng viên
    GSO-->>RCV: Phương án, có timeout và fallback
    RCV->>FRG: Đánh giá ghế lẻ phát sinh
    alt Phase 4: dry-run nội bộ
        RCV->>RCV: Kiểm tra khả thi trên snapshot tồn kho
    else Phase 5 tùy chọn: TWN
        RCV->>TWN: Dry-run với seed cố định
        TWN-->>RCV: simulation.run.completed
    end
    OP->>RCV: Trình plan
    RCV->>BKG: Hold RECOVERY all-or-nothing
    BKG-->>RCV: Ghế RECOVERY_HOLD
    RCV->>ACC: Approval request RECOVERY_PLAN
    ACC->>ORG: Duyệt nghiệp vụ và nâng hạng
    ORG->>ACC: Duyệt
    opt Chi phí vượt ngưỡng
        ACC->>AC: Duyệt tài chính
        AC->>ACC: Duyệt
    end
    ACC-->>RCV: identity.approval.approved
    OP->>RCV: Thực thi
    RCV->>C: recovery.offer.sent
    alt Đồng ý
        C->>RCV: ACCEPT
        RCV->>BKG: Hold RECOVERY CONVERTED, ghế mới SOLD
        RCV->>TKT: Vé cũ VOIDED, vé mới ISSUED
        opt Hạ hạng hoặc bồi hoàn
            RCV->>PAY: Hoàn chênh lệch, tín dụng bồi hoàn
        end
    else Yêu cầu phương án khác
        C->>RCV: ALTERNATIVE_REQUESTED
        RCV->>BKG: Nhả hold RECOVERY của offer cũ
        RCV->>RCV: Tính lại trong approved_envelope, vượt thì plan con
    else Hoàn tiền hoặc hết hạn
        C-->>RCV: DECLINE hoặc không phản hồi
        RCV->>PAY: Refund RECOVERY đã duyệt
        RCV->>TKT: Vé REVOKED
        RCV->>BKG: Ghế thay thế về AVAILABLE
    end
    RCV->>RCV: Plan COMPLETED, incident RESOLVED
    OP->>RCV: Báo cáo, đóng incident
```

## 5. Điểm quyết định

```mermaid
flowchart TD
    A["Incident xác nhận"] --> B["Khóa khu vực, khóa vé"]
    B --> C["Phân tích tác động"]
    C --> D{"Đủ lead time 180 phút?"}
    D -- "Không" --> R["Chỉ REFUND_ONLY"]
    D -- "Có" --> E["GSO ghép toàn cục, FRG chấm ghế lẻ"]
    E --> F{"Có phương án cho booking?"}
    F -- "Không" --> R
    F -- "Có" --> G["Dry-run, plan SIMULATED"]
    R --> G
    G --> H{"Giữ đủ ghế RECOVERY_HOLD?"}
    H -- "Không" --> E
    H -- "Có" --> I{"Phê duyệt?"}
    I -- "Từ chối" --> J["REJECTED, nhả hold"]
    J --> E
    I -- "Duyệt" --> K["Gửi offer"]
    K --> L{"Phản hồi"}
    L -- "Đồng ý" --> M["Đổi ghế, phát hành lại vé"]
    L -- "Phương án khác" --> N{"Còn lượt và trong phạm vi đã duyệt?"}
    N -- "Có" --> K
    N -- "Vượt phạm vi, round nhỏ hơn 2" --> E
    N -- "Không" --> P["Hoàn tiền"]
    L -- "Hoàn tiền" --> P
    L -- "Hết hạn" --> Q["Hành động mặc định đã duyệt"]
    Q --> P
    Q --> M
    M --> S["Đối soát kết quả"]
    P --> S
    S --> T["Báo cáo, đóng incident"]
```

## 6. Rẽ nhánh

| Nhánh | Điều kiện | Xử lý |
|---|---|---|
| Success | Mọi offer kết thúc | Plan `COMPLETED`, incident `RESOLVED → CLOSED` |
| Alternative — không đủ ghế | Bộ giải không tìm được ghế cho một số booking | Option của booking đó = hoàn tiền + bồi hoàn |
| Alternative — tách nhóm | Chỉ còn phương án tách nhóm | Gắn cờ, khách phải xác nhận rõ, **không** dùng làm hành động mặc định (BR-RCV-006) |
| Alternative — tính lại | Khách yêu cầu phương án khác | Trong `approved_envelope`: offer mới không duyệt lại; vượt phạm vi: plan con, tối đa 2 vòng, duyệt lại (BR-RCV-038) |
| Failure — solver quá thời gian | > 30 giây | Fallback greedy, plan gắn cờ "xấp xỉ" |
| Failure — ghế ứng viên bị bán trước khi giữ | Hold `RECOVERY` không đủ | Rollback toàn bộ hold, tính lại |
| Failure — bước saga lỗi | BKG/TKT/PAY lỗi | Retry backoff 1s, 5s, 30s, 2m, 10m; quá 5 lần → `RESOLUTION_FAILED`, Operator xử lý (WF-RCV-005) |
| Cancellation | Sự cố được khắc phục trước thực thi | Incident `DISMISSED`, ghế `BLOCKED → SOLD`/`AVAILABLE`, vé `LOCKED → ISSUED`, nhả hold `RECOVERY` (WF-RCV-006) |
| Cancellation — suất bị hủy giữa chừng | `catalog.performance.cancelled` | Plan `SUPERSEDED`, offer `EXPIRED`, hoàn tiền theo [WF-GEN-023](wf23-event-postpone-cancel.md) |
| Expiry — plan chờ duyệt quá lâu | Cửa sổ phản hồi < 60 phút | Cảnh báo, Operator supersede bằng plan `REFUND_ONLY` |
| Recovery | Lệch dữ liệu sau thực thi | Điều tra MOD-20 ([WF-GEN-029](wf29-transaction-trace-complaint.md)), bù trừ có duyệt (SOD-06) |

## 7. Thay đổi dữ liệu

| Module | Bảng | Thay đổi |
|---|---|---|
| RCV | `incidents`, `impact_assessments`, `affected_bookings`, `recovery_plans`, `recovery_options`, `recovery_offers` | Vòng đời incident/plan/offer theo domain-model §3.12 |
| ACC | `approval_requests`, `approval_steps` | Yêu cầu `RECOVERY_PLAN`; `recovery_plans` chỉ giữ `approval_request_id` (bảng `plan_approvals` Deprecated, ADR-014) |
| BKG | `performance_seats`, `seat_holds`, `seat_hold_items`, `order_items` | `BLOCKED INCIDENT`; `AVAILABLE ↔ RECOVERY_HOLD → SOLD`; hold `RECOVERY`; đổi ghế của item |
| TKT | `tickets`, `ticket_ownerships` | `LOCKED`, `VOIDED`, `ISSUED`, `REVOKED` |
| PAY | `refunds`, `journal_entries`, `ledger_postings`, `wallets` | Hoàn tiền, hoàn chênh lệch, tín dụng bồi hoàn |
| GSO | `allocation_requests`, `allocation_results` | Log đầu vào/kết quả bộ giải |
| FRG | `fragmentation_snapshots` | Snapshot trước/sau |
| TWN | `sim.scenarios`, `sim.runs`, `sim.run_events` | Chỉ khi dry-run qua TWN (Phase 5, schema `sim`, INV-012) |
| OPS | `notifications`, `notification_deliveries` | Offer, nhắc hạn |

## 8. Phê duyệt (MOD-01)

- Subject `RECOVERY_PLAN` (registry MOD-01, D9) qua engine chung (FEAT-ACC-028, WF-ACC-013, API-ACC-077), BR-RCV-039: cấp 1 ROLE-03 Organizer của sự kiện — duyệt nghiệp vụ, **bao gồm danh sách nâng hạng miễn phí** (đặc tả V.4), hộp SCR-ACC-029; cấp 2 (vượt ngưỡng chi phí hoặc số refund): ROLE-06 Accountant, hộp SCR-ACC-028.
- SOD-02: Operator tạo/trình/thực thi, không duyệt; RCV truyền người bị loại trừ (`created_by`, `submitted_by`) và kiểm tra lại khi thực thi (BR-RCV-012, BR-ACC-053).
- Tính lại vượt `approved_envelope` → plan con với approval request mới; tính lại trong phạm vi không cần duyệt lại (BR-RCV-038 — còn chờ PO xác nhận, §12).

## 9. Xử lý lỗi và bù trừ

- Mỗi bước saga gửi khóa idempotent `rcv-offer-{offerId}-{step}`; module đích trả lại kết quả cũ nếu nhận trùng.
- Thứ tự an toàn khi đồng ý: chuyển ghế mới `SOLD` → phát hành vé mới → `VOIDED` vé cũ. Lỗi giữa chừng: ghế mới quay lại hold `RECOVERY`, vé cũ vẫn `LOCKED` hợp lệ; không có thời điểm khách mất quyền vào cửa.
- Mất hold `RECOVERY` hàng loạt → plan `FAILED`; offer đã `ACCEPTED` được tôn trọng, phần còn lại sang plan mới.
- Bồi hoàn sai → giao dịch bù trừ MOD-20 có duyệt (SOD-06), không sửa bút toán (INV-003).

## 10. Quy tắc và invariant liên quan

INV-001, INV-002, INV-005, INV-007, INV-009, INV-011, INV-012, INV-013 · SOD-02 · BR-RCV-002, 004, 005, 006, 007, 008, 009, 010, 011, 012, 014, 015, 016, 017, 018, 019, 021, 022, 023, 025, 038, 039, 040, 041, 042, 043 · BR-ACC-053 · BR-GSO-016, BR-GSO-017, BR-GSO-026.

## 11. Truy vết

| Loại | ID |
|---|---|
| Workflow nội bộ | WF-RCV-001, WF-RCV-002, WF-RCV-003, WF-RCV-004, WF-RCV-005, WF-RCV-006, WF-GSO-002, WF-FRG-002, WF-TWN-003, WF-BKG-009, WF-TKT-004, WF-TKT-005, WF-PAY-004 |
| Feature | FEAT-RCV-001 → FEAT-RCV-023, FEAT-ACC-028, FEAT-GSO-003, FEAT-GSO-006, FEAT-GSO-007, FEAT-GSO-011, FEAT-FRG-006, FEAT-BKG-016, FEAT-BKG-017, FEAT-TKT-009, FEAT-PAY-005, FEAT-PAY-006 |
| API | API-RCV-001, API-RCV-004, API-RCV-006, API-RCV-007, API-RCV-008, API-RCV-011, API-RCV-012, API-RCV-014, API-RCV-016, API-RCV-017, API-RCV-019, API-RCV-021, API-RCV-023, API-RCV-026, API-RCV-027, API-RCV-030, API-RCV-031, API-RCV-034, API-ACC-077, API-FRG-008 (API-RCV-013 Deprecated → API-ACC-077) |
| Màn hình | SCR-RCV-001 → SCR-RCV-009, SCR-RCV-011, SCR-RCV-013, SCR-ACC-028, SCR-ACC-029 |
| Thuật toán | [seat-reallocation.md](../11-algorithms/seat-reallocation.md), [global-optimization.md](../11-algorithms/global-optimization.md), [seat-fragmentation.md](../11-algorithms/seat-fragmentation.md) |

## 12. Quyết định mở

- **D17 (chờ PO):** tính lại trong `approved_envelope` gửi offer mới không duyệt lại (BR-RCV-038) có thỏa SOD-02 không.
- Hoàn chênh lệch hạ hạng làm đơn thành `PARTIALLY_REFUNDED` dù mọi vé vẫn hợp lệ — cần PAY/BKG xác nhận ý nghĩa trạng thái.

## Liên kết

[overall-flows.md](overall-flows.md) · [WF-GEN-021](wf21-seat-map-change-after-sale.md) · [WF-GEN-024](wf24-bulk-refund.md) · [MOD-12 workflows](../06-modules/12-adaptive-recovery/workflows.md) · [MOD-15 workflows](../06-modules/15-global-seat-optimization/workflows.md) · [role-overview.md](../05-roles-permissions/role-overview.md)

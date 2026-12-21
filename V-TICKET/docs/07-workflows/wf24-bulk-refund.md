# WF-GEN-024 — Hoàn tiền hàng loạt

> Đặc tả v2: **WF24** ([product-specification-v2.md §VI](../04-requirements/product-specification-v2.md), M08 §8.3–8.4). Module theo đặc tả: M08, M12.
> Trạng thái: **⬜ Not Started (Planned)**. "Hoàn tiền hàng loạt 10.000 giao dịch" là **mục tiêu nghiên cứu**, chưa đo, chưa đạt được. Thanh toán và hoàn tiền là **mô phỏng** ([ADR-013](../18-decisions/ADR-013-simulated-payment-provider.md)).

## 1. Tổng quan

| Mục | Nội dung |
|---|---|
| ID | WF-GEN-024 (spec WF24) |
| Module chính | MOD-08 PAY (lô hoàn tiền, sổ cái kép), MOD-12 RCV (nguồn hoàn tiền từ phương án phục hồi) |
| Module liên quan | MOD-01 ACC (engine phê duyệt FEAT-ACC-028, loại `REFUND_BATCH`), MOD-02 EVT (nguồn hủy, chính sách hoàn tiền, trạng thái `REFUND_PROCESSING`), MOD-04 BKG (trạng thái đơn, ghế), MOD-09 TKT (thu hồi vé), MOD-14 OPS (job, thông báo), MOD-13 LAB (đo mục tiêu 10.000), MOD-20 TTM (bù trừ khi lệch) |
| Actor | Hệ thống (job xử lý lô); ROLE-06 Accountant (tạo lô thủ công, duyệt lô, xử lý ngoại lệ); ROLE-07 Operator (tạm dừng/tiếp tục, thử lại refund lỗi, giám sát); ROLE-03 Organizer (xem tiến độ của tổ chức); ROLE-02 Customer (nhận tiền và thông báo) |
| Trigger | (1) `catalog.performance.cancelled` từ [WF-GEN-023](wf23-event-postpone-cancel.md); (2) plan phục hồi đã duyệt có nhiều booking chọn/được mặc định hoàn tiền ([WF-GEN-022](wf22-bulk-reallocation.md)); (3) Accountant/Operator tạo lô thủ công (API-PAY-014), ví dụ hoàn chênh lệch giá cho một hạng vé; (4) `catalog.event.refund_processing_started` (BR-PAY-054) |
| Input | `source_type` + `source_ref` (performance bị hủy, recovery plan, yêu cầu thủ công), lý do (`EVENT_CANCELLED`, `RECOVERY`, …), chính sách hoàn (tỷ lệ, phí có hoàn không), `Idempotency-Key` |
| Điều kiện trước | Không có lô hoạt động khác cùng `source_ref`; đơn thuộc nguồn có payment `SUCCEEDED` (INV-004); escrow của suất diễn tồn tại (có thể `FROZEN` — vẫn cho ghi Nợ hoàn tiền, BR-PAY-033) |
| Output | `refund_batches` `COMPLETED` (hoặc `COMPLETED_WITH_ERRORS` + danh sách ngoại lệ); mỗi đơn `REFUNDED`/`PARTIALLY_REFUNDED`; vé liên quan `REVOKED`; bút toán cân bằng; báo cáo lô cho Accountant |
| Phase | **Phase 2** (lô hoàn tiền của PAY cho hủy sự kiện) · Phase 4 (nguồn từ MOD-12) · Phase 5 (đo mục tiêu 10.000 giao dịch trong MOD-13) |
| Trạng thái | ⬜ Not Started (Planned) |

## 2. Nguồn tạo lô

| Nguồn | Ai tạo | Phê duyệt | Lý do refund | Phí nền tảng |
|---|---|---|---|---|
| Hủy sự kiện/suất diễn | Hệ thống (consumer `catalog.performance.cancelled` / `catalog.event.cancelled`, idempotent theo nguồn — BR-PAY-054) | `REFUND_BATCH` qua engine MOD-01 | `EVENT_CANCELLED` | Hoàn (BR-PAY-020) |
| Phương án phục hồi | RCV yêu cầu lô `source=RECOVERY`, `sourceRef=planId` khi số refund của plan ≥ `recovery.bulk_refund_batch_min_count` (API-RCV-034, BR-RCV-043); dưới ngưỡng dùng refund lẻ | `REFUND_BATCH` (FEAT-PAY-007); refund đã được duyệt trong plan `RECOVERY_PLAN` (BR-RCV-039) — xem §12 | `RECOVERY` | Hoàn |
| Thủ công | Accountant/Operator A | Người duyệt ≠ A (SOD-01, BR-PAY-016, BR-ACC-053) | Theo yêu cầu | Theo chính sách |

## 3. Các bước

1. **Tạo lô.** PAY INSERT `refund_batches` `PENDING_APPROVAL` với snapshot `total_orders`, `total_amount`, `source_ref` (unique theo nguồn đang hoạt động) và, cùng transaction, approval request MOD-01 `subject_type = REFUND_BATCH` (`identity.approval.requested`, BR-PAY-044); `refund_batches` chỉ giữ `approval_request_id`.
2. **Phê duyệt** (quyết định D9/D10). Người duyệt theo policy `REFUND_BATCH` (BR-ACC-054 đề xuất 2 cấp Organizer → Accountant, loại rủi ro cao) xem lô tại SCR-PAY-007/SCR-PAY-008 và quyết định qua API-ACC-077 (hộp SCR-ACC-028). `identity.approval.approved` → `APPROVED`; `identity.approval.rejected` → `REJECTED` kèm lý do (lưu ở `approval_steps`). API-PAY-015 Deprecated (ADR-014).
3. **Chạy theo chunk.** Job (MOD-14) chuyển lô `RUNNING`, xử lý từng chunk **200 đơn** (`refund_batch.chunk_size`, BR-PAY-022) theo `order_id` lớn hơn checkpoint. Mỗi chunk là **một transaction**:
   - tạo `refunds` unique `(batch_id, order_id)` ở `APPROVED` (refund tự động theo chính sách đi thẳng `REQUESTED → APPROVED`, domain-model §3.8);
   - số tiền = đã trả − đã hoàn trước đó, kiểm INV-005 với khóa dòng; đơn đã hoàn hết → `skipped` lý do `ALREADY_REFUNDED`;
   - bút toán: Nợ escrow suất diễn (2020) — hoặc Nợ phải trả BTC (2030) + chi phí (5010) nếu đã quyết toán — / Có tài khoản hoàn tiền chờ chi; cân bằng (INV-003);
   - cập nhật checkpoint + bộ đếm; outbox `payment.refund.approved`.
4. **Thu hồi vé.** TKT tiêu thụ `payment.refund.approved` → vé `ISSUED → REVOKED` (`ticket.ticket.revoked`); vé đã thu hồi ở WF-GEN-023 → no-op.
5. **Chi tiền.** Mỗi refund chỉ chuyển `APPROVED → PROCESSING` sau khi kiểm đủ bằng chứng từng item theo [WF16](wf16-order-cancellation-refund.md). Thiếu xác nhận thì cô lập refund đó để đối soát. Khi đủ điều kiện, gọi ví mô phỏng hoặc provider mô phỏng theo phương thức gốc (BR-PAY-014) với khóa idempotent = `refunds.id` → `SUCCEEDED` (`payment.refund.succeeded`) hoặc `FAILED` (`payment.refund.failed`).
6. **Cập nhật đơn và ghế.** BKG tiêu thụ `payment.refund.succeeded` → đơn `REFUNDED` hoặc `PARTIALLY_REFUNDED` (BR-PAY-018); ghế `SOLD → AVAILABLE` hoặc `SOLD → BLOCKED (WITHHELD_AFTER_REFUND)` theo `event_policies.refund_returns_inventory`. Với suất `CANCELLED` không thể tạo hold mới nên cả hai đều an toàn.
7. **Thử lại.** Refund `FAILED` thử lại tối đa 5 lần, backoff 1/2/4/8/16 phút (BR-PAY-025); hết lượt → ngoại lệ cho Accountant, cảnh báo Operator.
8. **Tiến độ và kết thúc.** WebSocket `refund_batch.progress` cho SCR-PAY-008, dashboard SCR-PAY-020, tiến độ phía sự cố API-RCV-035 / SCR-RCV-013; lô `COMPLETED` hoặc `COMPLETED_WITH_ERRORS` (event nội bộ PAY `payment.refund_batch.completed`).
9. **Thông báo.** MOD-14 gửi thông báo hoàn tiền theo lô; gửi lỗi phát `notification.delivery.failed` và được gửi lại — không chặn hoàn tiền.
10. **Đối soát lô** ([WF-GEN-025](wf25-reconciliation-settlement.md)): tổng refund `SUCCEEDED` = tổng bút toán; không đơn nào hoàn vượt; không vé hợp lệ nào còn lại cho suất đã hủy (INV-002). Sau đó EVT chuyển sự kiện `REFUND_PROCESSING → ARCHIVED` (WF-GEN-023).

## 4. Sơ đồ tuần tự

```mermaid
sequenceDiagram
    autonumber
    participant EVT as MOD-02 EVT
    participant PAY as MOD-08 PAY
    participant ACC as MOD-01 Approval
    actor AC as Accountant
    participant JOB as Job worker MOD-14
    participant TKT as MOD-09 TKT
    participant SIM as Provider mô phỏng
    participant BKG as MOD-04 BKG
    EVT-->>PAY: catalog.performance.cancelled
    PAY->>PAY: refund_batches PENDING_APPROVAL, snapshot
    PAY->>ACC: Approval request REFUND_BATCH
    ACC->>AC: identity.approval.requested
    AC->>ACC: API-ACC-077 duyệt
    ACC-->>PAY: identity.approval.approved
    PAY->>PAY: Lô APPROVED
    loop Mỗi chunk 200 đơn
        JOB->>PAY: Xử lý chunk sau checkpoint
        PAY->>PAY: TX refunds APPROVED, bút toán, checkpoint, outbox
        PAY-->>TKT: payment.refund.approved
        TKT->>TKT: Vé REVOKED
        PAY->>SIM: Sau khi xác nhận từng item, chi tiền, khóa idempotent refunds.id
        alt Thành công
            SIM-->>PAY: OK
            PAY-->>BKG: payment.refund.succeeded
            BKG->>BKG: Đơn REFUNDED, ghế theo chính sách
        else Lỗi
            SIM-->>PAY: Lỗi
            PAY->>PAY: Refund FAILED, lịch retry
        end
    end
    PAY->>AC: Lô COMPLETED hoặc COMPLETED_WITH_ERRORS
    PAY-->>EVT: payment.refund_batch.completed
```

## 5. Điểm quyết định (một refund)

```mermaid
flowchart TD
    A["Refund APPROVED đủ bằng chứng WF16 trong chunk"] --> B["PROCESSING, gọi provider với khóa refunds.id"]
    B --> C{"Kết quả"}
    C -- "Thành công" --> D["SUCCEEDED, payment.refund.succeeded"]
    C -- "Timeout không rõ" --> E["Hỏi trạng thái provider trước khi gửi lại"]
    E --> C
    C -- "Lỗi tạm thời" --> F{"Còn lượt, tối đa 5?"}
    F -- "Có" --> G["FAILED, chờ backoff"]
    G --> B
    F -- "Không" --> H["FAILED cuối, hàng ngoại lệ Accountant"]
    H --> I{"Accountant xử lý"}
    I -- "Thử lại" --> B
    I -- "Xử lý thủ công" --> J["Đánh dấu đã xử lý, audit"]
    I -- "Lệch dữ liệu" --> K["Bù trừ MOD-20, SOD-06"]
```

## 6. Rẽ nhánh

| Nhánh | Điều kiện | Xử lý |
|---|---|---|
| Success | Mọi refund `SUCCEEDED` | Lô `COMPLETED`, báo cáo, đối soát |
| Alternative — đơn đã hoàn một phần trước đó | Khách đã tự hoàn một số vé | Chỉ hoàn phần còn lại; đơn hoàn hết → `skipped` |
| Alternative — sau quyết toán | Escrow đã `CLOSED` | Ghi Nợ 2030 (phải thu BTC) + 5010 (BR-PAY-027 cho phép âm) |
| Failure — một phần refund lỗi | Provider lỗi quá lượt | Lô `COMPLETED_WITH_ERRORS`; Operator retry danh sách lỗi (API-PAY-034) → lô `RUNNING` lại chỉ với refund lỗi |
| Failure — worker crash giữa chunk | Transaction chunk rollback | Job đọc checkpoint và chạy tiếp; unique `(batch_id, order_id)` chặn hoàn trùng |
| Cancellation — tạm dừng | Operator/Accountant pause (API-PAY-016) | Lô `PAUSED` sau chunk hiện tại; resume (API-PAY-017) |
| Cancellation — từ chối lô | Accountant từ chối | Lô `REJECTED`; nguồn hủy sự kiện cần lô mới có chính sách đã sửa — sự kiện giữ `REFUND_PROCESSING` |
| Expiry | Refund treo `PROCESSING` > timeout + 5 phút | Job phục hồi hỏi `getStatus` (WF-PAY-008) |
| Recovery | Lệch tiền sau lô | Đối soát phát hiện → bù trừ MOD-20 ([WF-GEN-029](wf29-transaction-trace-complaint.md)) |

## 7. Thay đổi dữ liệu

| Module | Bảng | Thay đổi |
|---|---|---|
| PAY | `refund_batches` | `PENDING_APPROVAL → APPROVED → RUNNING ↔ PAUSED → COMPLETED / COMPLETED_WITH_ERRORS`; `REJECTED`; tham chiếu `approval_request_id` |
| PAY | `refunds`, `refund_items` | `APPROVED → PROCESSING → SUCCEEDED / FAILED` |
| PAY | `journal_entries`, `ledger_postings`, `wallets` | Bút toán hoàn, cộng ví khách |
| ACC | `approval_requests`, `approval_steps` | `REFUND_BATCH` |
| TKT | `tickets` | `REVOKED` |
| BKG | `orders`, `performance_seats` | `REFUNDED`/`PARTIALLY_REFUNDED`; ghế theo chính sách |
| EVT | `events` | `REFUND_PROCESSING → ARCHIVED` khi xong |
| OPS | `jobs`, `notifications`, `notification_deliveries` | Job, thông báo |
| Shared kernel | `idempotency_records`, `processed_events`, `audit_logs` | Chống trùng, audit phê duyệt |

## 8. Domain events

| Event | Phát bởi | Tiêu thụ |
|---|---|---|
| `identity.approval.requested` / `approved` / `rejected` | ACC | PAY |
| `payment.refund.approved` | PAY | TKT, RCV |
| `payment.refund.succeeded` / `payment.refund.failed` | PAY | BKG, EVT (projection), RCV, OPS |
| `ticket.ticket.revoked` | TKT | RSL, OPS |
| `notification.delivery.failed` | OPS | OPS (gửi lại) |
| `payment.refund_batch.completed` (nội bộ PAY) | PAY | EVT, RCV, OPS |

## 9. Hiệu năng — mục tiêu nghiên cứu

| Mục tiêu | Trạng thái | Cách đo |
|---|---|---|
| 10.000 refund trong một lô | **TARGET**, chưa đo | TC-PAY-053 trong MOD-13 ([WF-GEN-028](wf28-load-test-failure-recovery.md)), ghi rõ cấu hình máy; tiêu chí bắt buộc: 0 refund trùng, 0 đơn hoàn vượt, bút toán cân bằng |

Kích thước chunk 200 là giá trị đề xuất của MOD-08, chỉ chốt sau đo.

## 10. Quy tắc và invariant liên quan

INV-002, INV-003, INV-004, INV-005, INV-013, INV-015 · SOD-01 · BR-PAY-004, BR-PAY-006, BR-PAY-014, BR-PAY-016, BR-PAY-018, BR-PAY-020, BR-PAY-022, BR-PAY-023, BR-PAY-025, BR-PAY-027, BR-PAY-033, BR-PAY-044, BR-PAY-045, BR-PAY-054 · BR-ACC-053, BR-ACC-054 · BR-RCV-019, BR-RCV-035, BR-RCV-043 · BR-EVT-012.

## 11. Truy vết

| Loại | ID |
|---|---|
| Workflow nội bộ | WF-ACC-013, WF-RCV-009, WF-PAY-004, WF-PAY-005, WF-PAY-008, WF-TKT-005, WF-BKG-007, WF-OPS-003, WF-TTM-003 |
| Feature | FEAT-PAY-005, FEAT-PAY-006, FEAT-PAY-007, FEAT-PAY-010, FEAT-PAY-013, FEAT-PAY-021, FEAT-ACC-028, FEAT-TKT-008, FEAT-RCV-017, FEAT-RCV-026 |
| API | API-PAY-012, API-PAY-013, API-PAY-014, API-PAY-016, API-PAY-017, API-PAY-018, API-PAY-034, API-PAY-035, API-ACC-077, API-RCV-034, API-RCV-035 (API-PAY-015 Deprecated → API-ACC-077) |
| Màn hình | SCR-PAY-005, SCR-PAY-007, SCR-PAY-008, SCR-PAY-020, SCR-ACC-028, SCR-RCV-007, SCR-RCV-013 |
| Test (planned) | TC-PAY-053 |

## 12. Quyết định mở

- Lô nguồn `RECOVERY`: FEAT-PAY-007 yêu cầu `REFUND_BATCH` cho mọi lô, trong khi BR-RCV-039 đã đưa Accountant vào bước 2 của `RECOVERY_PLAN` khi số refund ≥ `recovery.bulk_refund_approval_min_count` — có thể duyệt hai lần cùng khoản tiền; cần PAY/RCV thống nhất (bỏ qua `REFUND_BATCH` khi `sourceRef` là plan đã `APPROVED`, hay giữ cả hai).
- Thời điểm trả ghế sau hoàn tiền (bước 6) — DM-OPEN-02, D8 đã chốt phương án A (21/12/2026): chỉ trả ghế sau `payment.refund.succeeded` của từng item, theo [WF16](wf16-order-cancellation-refund.md).

## Liên kết

[WF-GEN-023](wf23-event-postpone-cancel.md) · [WF-GEN-022](wf22-bulk-reallocation.md) · [WF-GEN-016](wf16-order-cancellation-refund.md) · [MOD-08 workflows](../06-modules/08-wallet-payment/workflows.md) · [failure-handling.md](../08-system-design/failure-handling.md)

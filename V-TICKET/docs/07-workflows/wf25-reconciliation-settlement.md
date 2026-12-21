# WF-GEN-025 — Đối soát và thanh quyết toán

> Đặc tả v2: **WF25** ([product-specification-v2.md §VI](../04-requirements/product-specification-v2.md), M08 §8.4–8.5, M20 §20.3). Module theo đặc tả: M08, M20.
> Trạng thái: **⬜ Not Started (Planned)**. Tiền và cổng thanh toán là **mô phỏng**; "chi trả" cho ban tổ chức chỉ là bút toán, không chuyển tiền thật.

## 1. Tổng quan

| Mục | Nội dung |
|---|---|
| ID | WF-GEN-025 (spec WF25) |
| Module chính | MOD-08 PAY (đối soát, sổ cái kép, escrow, quyết toán), MOD-20 TTM (truy vết chênh lệch, tái dựng số dư, giao dịch bù trừ) |
| Module liên quan | MOD-01 ACC (engine phê duyệt FEAT-ACC-028: `SETTLEMENT`, `TTM_COMPENSATION`), MOD-04 BKG (đơn `PAID`), MOD-09 TKT (vé hợp lệ), MOD-02 EVT (suất diễn `COMPLETED`), MOD-12 RCV (incident sai lệch dữ liệu), MOD-14 OPS (job, cảnh báo) |
| Actor | Hệ thống (job đối soát cuối ngày, job đóng escrow); ROLE-06 Accountant (chạy thủ công, đề xuất/duyệt xử lý chênh lệch, lập bảng quyết toán, chi trả mô phỏng); người duyệt `SETTLEMENT` theo policy (Accountant khác người lập → Admin); ROLE-03 Organizer (xem bảng quyết toán của tổ chức); ROLE-07 Operator (điều tra bằng MOD-20) |
| Trigger | Đối soát: lịch cuối ngày, sau mỗi lô hoàn tiền ([WF-GEN-024](wf24-bulk-refund.md)), sau sự cố ([WF-GEN-022](wf22-bulk-reallocation.md)), hoặc Accountant chạy (API-PAY-025). Đóng escrow: suất diễn `COMPLETED` đủ `settlement.delay_hours` (72 giờ, đề xuất — BR-PAY-013). Thanh quyết toán: Accountant lập khi mọi suất của sự kiện `COMPLETED`/`CANCELLED` (BR-PAY-050) |
| Input | Phạm vi (ngày nghiệp vụ, tổ chức, suất diễn), loại kiểm tra; với quyết toán: `eventId` (theo tổ chức), chính sách phí đã snapshot vào đơn |
| Điều kiện trước | Đóng escrow: escrow `ACTIVE` (không `FROZEN`), không refund đang mở. Quyết toán: mọi suất `COMPLETED`/`CANCELLED`, mọi escrow của sự kiện `CLOSED`, không refund mở, không chênh lệch nghiêm trọng `OPEN` |
| Output | `reconciliation_runs` + danh sách chênh lệch đã xử lý; escrow `CLOSED` (bút toán `SETTLEMENT`); `settlements` `COMPLETED` (bút toán `PAYOUT`); báo cáo CSV/Excel |
| Phase | **Phase 2** (đối soát và quyết toán của PAY) · Phase 5 (truy vết, tái dựng, bù trừ đầy đủ của MOD-20). Trước Phase 5, chênh lệch chỉ xử lý bằng hành động có kiểm soát của PAY (BR-PAY-026) |
| Trạng thái | ⬜ Not Started (Planned) |

## 2. Phần A — Đối soát

1. Job đối soát cuối ngày (`DAILY_CLOSE`, ngày nghiệp vụ cắt 00:00 Asia/Ho_Chi_Minh, chạy lúc `reconciliation.daily_close_at` — BR-PAY-048, WF-PAY-013) hoặc Accountant (API-PAY-025, SCR-PAY-009) tạo `reconciliation_runs` `RUNNING`. Ngày đã đóng → 409 `PAY_RECONCILIATION_ALREADY_CLOSED`.
2. Chạy các kiểm tra chỉ-đọc (WF-PAY-007, WF-PAY-013):

   | Kiểm tra | So khớp | Chênh lệch điển hình |
   |---|---|---|
   | `ORDER_PAYMENT` | Payment `SUCCEEDED` ↔ đơn `PAID` (INV-004) | Payment không có đơn (orphan), đơn `PAID` không có payment |
   | Đơn ↔ vé | Đơn `PAID` ↔ vé hợp lệ cho mỗi ghế `SOLD` (INV-002; đọc qua service TKT/BKG) | Đã thanh toán nhưng chưa có vé |
   | `PAYMENT_LEDGER` | Payment/refund ↔ `journal_entries` | Thiếu bút toán, bút toán trùng |
   | `PROVIDER` | Bản ghi provider mô phỏng / `provider_webhook_events` ↔ `payment_attempts` | `MISSING_IN_SYSTEM`, `MISSING_IN_PROVIDER`, `DUPLICATE_RECORDING` (BR-PAY-049) |
   | `BALANCE` | Số dư ví (cache) ↔ tổng `ledger_postings` (INV-015) | Trôi số dư |

3. Mỗi chênh lệch thành `reconciliation_items` `OPEN`; mỗi mục `WARNING`/`CRITICAL` → `payment.reconciliation.discrepancy_found`. Hết kiểm tra → `payment.reconciliation.completed`. Đối chiếu xuyên module chỉ-đọc của MOD-20 (FEAT-TTM-015, API-TTM-026, SCR-TTM-013) bổ sung bằng chứng, không tạo `reconciliation_items` (BR-TTM-023).
4. Xử lý theo loại:
   - **Thu muộn** (thành công nhưng đơn đã `EXPIRED`/`CANCELLED`): tự hoàn lý do `LATE_PAYMENT` theo [WF-GEN-014](wf14-late-payment-after-hold-expiry.md), **không** phát `payment.payment.orphaned`.
   - **Payment orphan** (đơn `PAID` nhưng thiếu vé hợp lệ): `payment.payment.orphaned` (FEAT-PAY-018, WF-PAY-011, API-PAY-061/062) → phục hồi vé hoặc bồi hoàn theo [WF-GEN-015](wf15-paid-without-ticket.md).
   - **Đã thanh toán nhưng chưa có vé**: chuyển [WF-GEN-015](wf15-paid-without-ticket.md) (phát lại `booking.order.paid` để TKT phát hành, hoặc hoàn tiền).
   - **Giao dịch thiếu**: `MISSING_IN_SYSTEM` → tự `RECOVER_PAYMENT` (API-PAY-033); `MISSING_IN_PROVIDER` → `CRITICAL`, chỉ `ACCEPT`/`REVERSAL` có duyệt hai người (BR-PAY-049).
   - **Ghi nhận trùng / thiếu bút toán**: khoản thu thừa → refund `DUPLICATE_CHARGE` tự duyệt; entry trùng → Accountant A đề xuất `REVERSAL` (API-PAY-027), Accountant B ≠ A duyệt (API-PAY-028, BR-PAY-032) → thực thi.
   - **Trôi số dư**: tái dựng số dư từ lịch sử bút toán (FEAT-PAY-022, WF-PAY-014, API-PAY-049/050): `DRY_RUN` rồi `APPLY`, chỉ ghi cache (BR-PAY-046, đặc tả §8.4).
   - **Chênh lệch nhiều module** (ví dụ ghế, vé, tiền lệch nhau): Operator mở hồ sơ điều tra MOD-20 (API-TTM-028, WF-TTM-006/WF-TTM-007; timeline, tái dựng trạng thái tại thời điểm T — API-TTM-001, API-TTM-005) → RCA `ttm.investigation.completed` → giao dịch bù trừ `ttm.compensation.proposed` (WF-TTM-003, SOD-06), duyệt `TTM_COMPENSATION`; khi cần đổi ghế khách, incident `BOOKING_DATA_MISMATCH` của MOD-12 (FEAT-RCV-028).
5. Không có hành động nào sửa trực tiếp bút toán đã ghi (INV-003, BR-PAY-002).

## 3. Phần B — Thanh quyết toán

1. **Đóng escrow theo suất** (WF-PAY-006, BR-PAY-013): job hằng giờ chọn suất diễn `COMPLETED` ≥ 72 giờ, escrow `ACTIVE`, không refund mở → bút toán `SETTLEMENT` (Nợ escrow 2020; Có phải trả BTC 2030 phần ròng; Có doanh thu phí 4010), idempotent theo `performance_id`; escrow `ACTIVE → CLOSED`; event nội bộ `payment.escrow.settled`. Chỉ là chuyển sổ nội bộ, chưa chi trả.
2. **Lập bảng quyết toán theo sự kiện** (FEAT-PAY-024, WF-PAY-012, BR-PAY-050): Accountant A gọi API-PAY-054 (SCR-PAY-023) khi mọi suất `COMPLETED`/`CANCELLED`, mọi escrow `CLOSED`, không refund mở; PAY tính `settlement_lines` từ sổ cái (doanh thu gộp, đã hoàn, phí nền tảng BR-PAY-019, phí chuyển nhượng, khoản bồi hoàn do sự cố nếu tính cho BTC, số phải trả ròng) và `figures_hash` → `settlements` `DRAFT`. Chưa đủ điều kiện → `PAY_SETTLEMENT_NOT_READY`; đã có settlement hiệu lực → `PAY_SETTLEMENT_ALREADY_EXISTS`.
3. **Trình duyệt** (API-PAY-057): PAY tạo approval request MOD-01 `subject_type = SETTLEMENT` (đặc tả V.4 "Phê duyệt thanh quyết toán", BR-PAY-044). Người duyệt theo policy (BR-ACC-054 đề xuất 2 cấp Accountant → Admin, loại rủi ro cao) quyết định qua API-ACC-077 (hộp SCR-ACC-028); người lập ≠ người duyệt. Organizer xem bảng tại SCR-PAY-013 (chỉ đọc).
4. **Duyệt** (`identity.approval.approved`) → `APPROVED`. **Chi trả mô phỏng** (API-PAY-058, SCR-PAY-024): so lại `figures_hash`, một transaction ghi bút toán `PAYOUT` (Nợ 2030 / Có 1020) → `COMPLETED`; `payment.settlement.completed`.
5. **Từ chối** (`identity.approval.rejected`) → `REJECTED`, Accountant lập settlement mới. Số liệu đổi trước chi trả (refund/điều chỉnh mới) → `VOIDED`, `PAY_SETTLEMENT_STALE`.
6. Refund phát sinh **sau** quyết toán: Nợ 2030 (phải thu BTC) + 5010, trừ vào kỳ sau — xem [WF-GEN-024](wf24-bulk-refund.md).
7. Xuất báo cáo doanh thu theo sự kiện (FEAT-PAY-023, API-PAY-053, SCR-PAY-022), phí nền tảng, quyết toán (CSV/Excel) qua export tài chính của MOD-08 (FEAT-PAY-025, API-PAY-059/060, SCR-PAY-025; ≤ 100.000 dòng/file, PII che theo role — BR-PAY-051).

## 4. Sơ đồ tuần tự

```mermaid
sequenceDiagram
    autonumber
    participant JOB as Job MOD-14
    participant PAY as MOD-08 PAY
    participant TTM as MOD-20 TTM
    actor A1 as Accountant A
    actor A2 as Accountant B
    actor OP as Operator
    participant ACC as MOD-01 Approval
    actor ORG as Organizer
    JOB->>PAY: Chạy đối soát cuối ngày
    PAY->>PAY: Kiểm tra ORDER_PAYMENT, PAYMENT_LEDGER, PROVIDER, BALANCE
    alt Không chênh lệch
        PAY-->>A1: payment.reconciliation.completed
    else Có chênh lệch
        PAY-->>A1: payment.reconciliation.discrepancy_found
        opt Lệch nhiều module
            A1->>OP: Yêu cầu điều tra
            OP->>TTM: Timeline và tái dựng trạng thái tại T
            TTM-->>OP: ttm.investigation.completed
            OP->>TTM: Đề xuất bù trừ
            TTM-->>A2: ttm.compensation.proposed
        end
        A1->>PAY: Đề xuất REVERSAL hoặc RECOVER_PAYMENT
        A2->>PAY: Duyệt, A2 khác A1
        PAY->>PAY: Thực thi, item RESOLVED
    end
    JOB->>PAY: Đóng escrow suất COMPLETED quá 72 giờ
    PAY->>PAY: Bút toán SETTLEMENT, escrow CLOSED
    A1->>PAY: API-PAY-054 lập settlement cho sự kiện
    PAY->>PAY: settlement_lines, figures_hash, DRAFT
    A1->>PAY: API-PAY-057 trình duyệt
    PAY->>ACC: Approval request SETTLEMENT
    PAY-->>ORG: Bảng quyết toán chỉ đọc
    ACC->>A2: identity.approval.requested
    A2->>ACC: API-ACC-077 duyệt
    ACC-->>PAY: identity.approval.approved
    A1->>PAY: API-PAY-058 chi trả mô phỏng
    PAY->>PAY: Bút toán PAYOUT, COMPLETED
    PAY-->>ORG: payment.settlement.completed
```

## 5. Điểm quyết định

```mermaid
flowchart TD
    A["Run đối soát"] --> B{"Có chênh lệch?"}
    B -- "Không" --> C["Run COMPLETED sạch"]
    B -- "Có" --> D{"Loại chênh lệch"}
    D -- "Thu muộn (LATE_PAYMENT)" --> E["Tự hoàn LATE_PAYMENT, WF-GEN-014"]
    D -- "Payment orphan (đơn PAID thiếu vé)" --> F["WF-GEN-015"]
    D -- "Thiếu giao dịch" --> G["RECOVER_PAYMENT sau xác minh"]
    D -- "Trùng hoặc thiếu bút toán" --> H["Đề xuất REVERSAL"]
    D -- "Trôi số dư" --> I["REBUILD_BALANCE_CACHE"]
    D -- "Lệch nhiều module" --> J["Điều tra MOD-20, bù trừ"]
    H --> K{"Accountant thứ hai duyệt?"}
    I --> K
    J --> K
    K -- "Duyệt" --> L["Thực thi, RESOLVED"]
    K -- "Từ chối" --> D
    C --> M{"Mọi suất COMPLETED hoặc CANCELLED, mọi escrow CLOSED, không refund mở?"}
    L --> M
    M -- "Chưa" --> N["Chờ lần chạy sau"]
    M -- "Rồi" --> O["Bảng quyết toán, phê duyệt SETTLEMENT"]
    O --> P{"Duyệt?"}
    P -- "Có" --> Q["Chi trả mô phỏng PAYOUT, COMPLETED"]
    P -- "Không" --> N
```

## 6. Rẽ nhánh

| Nhánh | Điều kiện | Xử lý |
|---|---|---|
| Success | Không chênh lệch, quyết toán được duyệt | Escrow `CLOSED`, báo cáo |
| Alternative — escrow bị đóng băng | Có sự cố MOD-12 mở (`recovery.incident.reported`) | Escrow không đóng, quyết toán chờ; chỉ Accountant mở băng sau khi sự cố đóng (API-PAY-031, BR-PAY-033) |
| Alternative — số liệu đổi trước chi trả | Refund/điều chỉnh mới sau khi duyệt | Settlement `VOIDED` (`PAY_SETTLEMENT_STALE`), lập lại |
| Alternative — sự kiện bị hủy | Mọi đơn được hoàn | Không có số phải trả; escrow về 0, đóng sau đối soát lô hoàn tiền |
| Failure — run lỗi giữa chừng | Job lỗi | Run `FAILED`; chạy lại an toàn vì kiểm tra chỉ đọc |
| Failure — thực thi xử lý chênh lệch lỗi | Lệnh `REVERSAL`/bù trừ lỗi | Retry cùng `Idempotency-Key`; lỗi nghiệp vụ → bù trừ `FAILED`, tạo bù trừ mới có duyệt (WF-TTM-004) |
| Cancellation | Accountant hủy đề xuất trước khi duyệt | Item trở lại `OPEN` |
| Expiry | Mục chênh lệch `OPEN` quá hạn xử lý (ngưỡng chưa chốt, §12) | Cảnh báo Accountant và Operator, chặn quyết toán của sự kiện liên quan |
| Recovery | Phát hiện sai sau quyết toán | Không sửa bút toán `SETTLEMENT`; tạo bút toán đảo + bút toán mới qua bù trừ có duyệt |

## 7. Thay đổi dữ liệu

| Module | Bảng | Thay đổi |
|---|---|---|
| PAY | `reconciliation_runs`, `reconciliation_items` | `RUNNING → COMPLETED/FAILED`; item `OPEN → PROPOSED → RESOLVED` (đề xuất của MOD-08) |
| PAY | `journal_entries`, `ledger_postings`, `ledger_accounts`, `wallets` | `REVERSAL`, `SETTLEMENT`; cache số dư |
| PAY | `payments`, `payment_attempts`, `provider_webhook_events`, `refunds`, escrow | `RECOVER_PAYMENT`, refund `LATE_PAYMENT`/`DUPLICATE_CHARGE`, escrow `CLOSED` |
| PAY | `settlements`, `settlement_lines` | `DRAFT → PENDING_APPROVAL → APPROVED → COMPLETED`; `REJECTED`, `VOIDED`; `approval_request_id` |
| PAY | `ledger_rebuild_runs`, `finance_exports` | Tái dựng số dư; export CSV/Excel |
| ACC | `approval_requests`, `approval_steps` | `SETTLEMENT`, `TTM_COMPENSATION` |
| TTM | `investigations`, `consistency_checks`, `replay_sessions`, `state_snapshots`, `compensations` | Điều tra, đối chiếu, bù trừ |
| Shared kernel | `audit_logs`, `domain_events` | Đọc (TTM) và ghi audit |

## 8. Domain events

`payment.reconciliation.completed`, `payment.reconciliation.discrepancy_found`, `payment.payment.orphaned`, `payment.settlement.completed`, `identity.approval.requested`, `identity.approval.approved`, `identity.approval.rejected`, `ttm.investigation.completed`, `ttm.compensation.proposed`, `payment.refund.requested`, `payment.refund.succeeded`; nội bộ MOD-08: `payment.escrow.settled`.

## 9. Phê duyệt (MOD-01)

| Subject | Người lập | Người duyệt | Ràng buộc |
|---|---|---|---|
| `SETTLEMENT` (engine MOD-01) | Accountant A | Theo policy BR-ACC-054 (đề xuất: Accountant B → Admin) | Người lập ≠ người duyệt (BR-PAY-044, BR-PAY-050, BR-ACC-053) |
| Xử lý chênh lệch có bút toán | Accountant A | Accountant B | BR-PAY-032 (bước duyệt nội bộ PAY, API-PAY-028) |
| `TTM_COMPENSATION` (engine MOD-01) | Operator | Accountant (tài chính), Admin (phi tài chính); vượt `ttm.compensation_dual_approval_vnd` (50.000.000 VND, đề xuất) thêm Super Admin | SOD-06, BR-TTM-004, BR-TTM-007, BR-TTM-028 |

## 10. Quy tắc và invariant liên quan

INV-002, INV-003, INV-004, INV-005, INV-013, INV-015 · SOD-06 · BR-PAY-001, BR-PAY-002, BR-PAY-003, BR-PAY-012, BR-PAY-013, BR-PAY-019, BR-PAY-026, BR-PAY-027, BR-PAY-032, BR-PAY-033, BR-PAY-044, BR-PAY-046, BR-PAY-048, BR-PAY-049, BR-PAY-050, BR-PAY-051 · BR-ACC-053, BR-ACC-054 · BR-TTM-003, BR-TTM-004, BR-TTM-006, BR-TTM-011, BR-TTM-023, BR-TTM-028.

## 11. Truy vết

| Loại | ID |
|---|---|
| Workflow nội bộ | WF-PAY-006, WF-PAY-007, WF-PAY-008, WF-PAY-011, WF-PAY-012, WF-PAY-013, WF-PAY-014, WF-ACC-013, WF-BKG-008, WF-TTM-001, WF-TTM-003, WF-TTM-004, WF-TTM-006, WF-TTM-007 |
| Feature | FEAT-PAY-003, FEAT-PAY-004, FEAT-PAY-008, FEAT-PAY-010, FEAT-PAY-011, FEAT-PAY-012, FEAT-PAY-018, FEAT-PAY-022, FEAT-PAY-023, FEAT-PAY-024, FEAT-PAY-025, FEAT-ACC-028, FEAT-TTM-001, FEAT-TTM-004, FEAT-TTM-010, FEAT-TTM-015, FEAT-TTM-017 |
| API | API-PAY-022, API-PAY-023, API-PAY-024, API-PAY-025, API-PAY-026, API-PAY-027, API-PAY-028, API-PAY-029, API-PAY-030, API-PAY-031, API-PAY-033, API-PAY-049, API-PAY-050, API-PAY-053, API-PAY-054, API-PAY-055, API-PAY-056, API-PAY-057, API-PAY-058, API-PAY-059, API-PAY-060, API-PAY-061, API-PAY-062, API-ACC-077, API-TTM-001, API-TTM-002, API-TTM-005, API-TTM-013, API-TTM-014, API-TTM-016, API-TTM-026, API-TTM-028 (API-TTM-015 Deprecated → API-ACC-077) |
| Màn hình | SCR-PAY-009, SCR-PAY-010, SCR-PAY-011, SCR-PAY-012, SCR-PAY-013, SCR-PAY-021, SCR-PAY-022, SCR-PAY-023, SCR-PAY-024, SCR-PAY-025, SCR-ACC-028, SCR-TTM-001, SCR-TTM-006, SCR-TTM-007, SCR-TTM-013 |

## 12. Quyết định mở

- Ngưỡng thời gian xử lý mục chênh lệch `OPEN` trước khi chặn quyết toán (MOD-08 chưa định nghĩa).

## Liên kết

[WF-GEN-015](wf15-paid-without-ticket.md) · [WF-GEN-024](wf24-bulk-refund.md) · [WF-GEN-029](wf29-transaction-trace-complaint.md) · [WF-GEN-030](wf30-post-event-analysis.md) · [MOD-08 workflows](../06-modules/08-wallet-payment/workflows.md) · [MOD-20 workflows](../06-modules/20-transaction-time-machine/workflows.md)

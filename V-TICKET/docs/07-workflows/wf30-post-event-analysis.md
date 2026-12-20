# WF-GEN-030 — Tổng kết và phân tích sau sự kiện

> Đặc tả v2: **WF30** ([product-specification-v2.md §VI](../04-requirements/product-specification-v2.md), bước "Đối soát doanh thu → Phân tích và tổng kết" của luồng ban tổ chức §VII.2; M11 §11.1–11.3, mục V.3 Dashboard & Reporting). Module theo đặc tả: M02, M08, M09, M11.
> Trạng thái: **⬜ Not Started (Planned)**. Báo cáo chỉ chứa số liệu tổng hợp; không có số liệu thật nào trong tài liệu này.

## 1. Tổng quan

| Mục | Nội dung |
|---|---|
| ID | WF-GEN-030 (spec WF30) |
| Module chính | MOD-02 EVT (kết thúc, lưu trữ sự kiện; báo cáo bán vé), MOD-08 PAY (doanh thu, hoàn tiền, phí, quyết toán), MOD-09 TKT (thống kê check-in), MOD-11 AIM (khung báo cáo dùng chung, so sánh dự báo với thực tế, dữ liệu huấn luyện) |
| Module liên quan | MOD-05 WRM (hàng đợi), MOD-07 PRC (lịch sử giá), MOD-12 RCV (báo cáo sự cố), MOD-16 FAE (báo cáo công bằng), MOD-17 FRG (ghế lẻ còn lại), MOD-19 TWN (đối chiếu mô phỏng trước mở bán, nếu có), MOD-14 OPS (job, thông báo) |
| Actor | Hệ thống (job sau sự kiện); ROLE-03 Organizer (xem, xuất báo cáo tổ chức); ROLE-08 Analyst (phân tích, đánh giá mô hình); ROLE-06 Accountant (doanh thu, quyết toán); ROLE-07 Operator (vận hành, sự cố); ROLE-09 Admin |
| Trigger | `catalog.event.completed` (mọi suất `COMPLETED`/`CANCELLED`, ≥ 1 suất `COMPLETED` — WF-EVT-007) |
| Input | `eventId`; read model của các module; dự báo đã lưu (`predictions`); định nghĩa báo cáo "Tổng kết sự kiện" (`report_definitions`) |
| Điều kiện trước | Sự kiện `COMPLETED`; projection bán vé đã cập nhật (`as_of`); đối soát cuối của các suất đã chạy |
| Output | Báo cáo tổng kết (dashboard + CSV/Excel/PDF), đánh giá dự báo, dữ liệu tổng hợp ẩn danh cho huấn luyện; sau đó sự kiện `ARCHIVED` theo BR-EVT-033 |
| Phase | **Phase 1–2** (tổng kết cơ bản: báo cáo sự kiện EVT FEAT-EVT-016/SCR-EVT-013 — Phase 1; thống kê check-in FEAT-TKT-011, thanh quyết toán FEAT-PAY-024 và xuất báo cáo tài chính FEAT-PAY-025 — Phase 2) · Phase 5 (khung báo cáo MOD-11 FEAT-AIM-024/025/026, WF-AIM-009; so sánh dự báo; dữ liệu huấn luyện) |
| Trạng thái | ⬜ Not Started (Planned) |

## 2. Nội dung báo cáo tổng kết

| Nhóm | Chỉ số | Nguồn (module sở hữu) |
|---|---|---|
| Bán vé | Vé bán theo hạng/khu/suất/đợt mở bán, tỷ lệ lấp đầy, tốc độ bán, thời điểm bán hết | EVT (`performance_sales_stats`), BKG |
| Doanh thu | Doanh thu gộp, hoàn tiền, phí nền tảng, phí chuyển nhượng, số phải trả ròng | PAY |
| Khuyến mãi, giá | Hiệu quả voucher, lịch sử biến động giá, chuyển đổi theo giá | EVT (cấu hình khuyến mãi), PRC |
| Tham dự | Số vé check-in / tổng vé, tỷ lệ vắng mặt, lượt theo cổng, tốc độ check-in, cổng quá tải, quét bị từ chối | TKT |
| Hàng đợi, công bằng | Thời gian chờ, tỷ lệ bỏ hàng đợi, tỷ lệ mua thành công theo nhóm, phân bố vé/tài khoản | WRM, FAE |
| Chỗ ngồi | Ghế lẻ còn lại, số nhóm bị tách, hiệu quả tối ưu toàn cục | FRG, GSO |
| Sự cố | Số sự cố, khách bị ảnh hưởng, đổi ghế/hoàn tiền, chi phí bồi hoàn | RCV |
| Dự báo | Dự báo nhu cầu/doanh thu/thời điểm bán hết (P10/P50/P90) so với thực tế | AIM |
| Mô phỏng (nếu có) | KPI kịch bản đã áp dụng so với thực tế | TWN |

## 3. Các bước

1. **Kết thúc sự kiện.** Job EVT chuyển suất `SALES_CLOSED → COMPLETED` sau giờ kết thúc + 6 giờ; khi đủ điều kiện, sự kiện `IN_PROGRESS → COMPLETED` (`catalog.performance.completed`, `catalog.event.completed`).
2. **Chốt check-in.** TKT đóng check-in cho suất, chốt thống kê (FEAT-TKT-011, API-TKT-020); hết hạn phân công Staff (WF-TKT-007).
3. **Chốt tài chính.** PAY chạy đối soát cuối ([WF-GEN-025](wf25-reconciliation-settlement.md)); escrow từng suất tự giải phóng (BR-PAY-013, WF-PAY-006); Accountant lập thanh quyết toán theo sự kiện (FEAT-PAY-024, WF-PAY-012, API-PAY-054, API-PAY-057), duyệt loại `SETTLEMENT` qua engine MOD-01 (API-ACC-077) → chi trả mô phỏng (entry `PAYOUT`) → `payment.reconciliation.completed`, `payment.settlement.completed`. Báo cáo được phép chạy trước khi quyết toán xong nhưng gắn nhãn "tạm tính"; khi nhận `payment.settlement.completed`, AIM chạy lại và đánh dấu run cũ `is_superseded` (BR-AIM-047, WF-AIM-009).
4. **Chạy báo cáo.** MOD-11 tạo `report_runs` mẫu `EVENT_POST_MORTEM` (trigger EVENT; FEAT-AIM-026, WF-AIM-009): đọc dữ liệu qua `ReportDataProvider` do từng module sở hữu triển khai (API-AIM-046, không đọc chéo bảng), áp phạm vi tổ chức (BR-AIM-028), chỉ số tổng hợp, không PII (BR-AIM-046, BR-EVT-022), định nghĩa chỉ số dùng chung theo BR-AIM-051 → `report.run.completed`. Run `SUCCEEDED` là snapshot bất biến (BR-AIM-047). Trước Phase 5: báo cáo sự kiện của EVT (API-EVT-039, SCR-EVT-013).
5. **Đánh giá dự báo.** AIM so sánh `predictions` với thực tế, tính sai số và độ phủ khoảng P10–P90 (BR-AIM-016), ghi vào đánh giá mô hình (FEAT-AIM-012) — phục vụ quyết định giữ/rollback mô hình. Suất bị hủy không đưa vào so sánh dự báo–thực tế; báo cáo hiển thị nhãn trạng thái suất (EC-AIM-018).
6. **Báo cáo chuyên đề**: báo cáo công bằng (WF-FAE-006, API-FAE-018), báo cáo sau sự cố (RCV), snapshot phân mảnh cuối (WF-FRG-001).
7. **Xem và xuất.** Organizer xem báo cáo sự kiện và sau sự kiện (SCR-AIM-014 `/organizer/reports/events/{eventId}`, API-AIM-043), Accountant xem báo cáo tài chính (SCR-AIM-015 `/finance/reports`); xuất CSV/Excel/PDF qua `report_exports` (FEAT-AIM-025, API-AIM-040, API-AIM-041; giới hạn dòng, thời hạn lưu file và link tải có TTL theo BR-AIM-049). Trước Phase 5: xuất qua EVT (API-EVT-040); báo cáo tài chính xuất qua PAY (FEAT-PAY-025).
8. **Dữ liệu huấn luyện.** Pipeline AIM đưa đặc trưng tổng hợp, ẩn danh vào dataset (WF-AIM-001), tuân theo consent và thời hạn lưu (BR-AIM-017, BR-AIM-023).
9. **Lưu trữ.** Theo BR-EVT-033: job chuyển `COMPLETED → ARCHIVED` sau `event.archive_after_days` = 30 ngày (đề xuất, đủ cho đối soát WF-GEN-025), hoặc Organizer lưu trữ sớm (API-EVT-090) khi không còn refund/khiếu nại mở; sai điều kiện → 409 `EVT_INVALID_STATE_TRANSITION` → `catalog.event.archived`. Dữ liệu không bị xóa; báo cáo và đối soát vẫn đọc được sau lưu trữ.

## 4. Sơ đồ tuần tự

```mermaid
sequenceDiagram
    autonumber
    participant JOB as Job MOD-14
    participant EVT as MOD-02 EVT
    participant TKT as MOD-09 TKT
    participant PAY as MOD-08 PAY
    participant AIM as MOD-11 AIM
    participant SRC as Read model WRM FAE FRG RCV
    actor ORG as Organizer
    actor AN as Analyst
    JOB->>EVT: Kiểm tra suất đã kết thúc
    EVT->>EVT: Suất và event COMPLETED
    EVT-->>TKT: catalog.event.completed
    EVT-->>PAY: catalog.event.completed
    EVT-->>AIM: catalog.event.completed
    TKT->>TKT: Chốt thống kê check-in
    AIM->>AIM: Run EVENT_POST_MORTEM, nhãn tạm tính nếu chưa quyết toán
    PAY->>PAY: Đối soát cuối, settlement duyệt SETTLEMENT, PAYOUT
    PAY-->>AIM: payment.settlement.completed
    AIM->>AIM: Chạy lại, run cũ is_superseded
    AIM->>EVT: ReportDataProvider số liệu bán vé
    AIM->>PAY: ReportDataProvider doanh thu, hoàn tiền, phí
    AIM->>TKT: ReportDataProvider thống kê tham dự
    AIM->>SRC: ReportDataProvider hàng đợi, công bằng, ghế lẻ, sự cố
    AIM->>AIM: So sánh dự báo với thực tế
    AIM-->>ORG: report.run.completed
    ORG->>AIM: Xuất CSV, Excel, PDF
    AN->>AIM: Đánh giá mô hình, tạo dataset ẩn danh
    JOB->>EVT: Sau 30 ngày hoặc Organizer lưu trữ sớm
    EVT->>EVT: Event ARCHIVED, catalog.event.archived
```

## 5. Điểm quyết định

```mermaid
flowchart TD
    A["catalog.event.completed"] --> B["Chốt check-in"]
    B --> C{"Quyết toán xong?"}
    C -- "Chưa" --> D["Báo cáo nhãn tạm tính"]
    C -- "Rồi" --> E["Báo cáo chính thức"]
    D --> D2["payment.settlement.completed: chạy lại, run cũ is_superseded"]
    D2 --> F{"Projection đã bắt kịp?"}
    E --> F
    F -- "Chưa" --> G["Chờ hoặc dựng lại projection, ghi as_of"]
    G --> F
    F -- "Rồi" --> H["report.run.completed"]
    H --> I{"Có dự báo đã lưu?"}
    I -- "Có" --> J["Đánh giá sai số dự báo"]
    I -- "Không" --> K["Bỏ qua phần dự báo"]
    J --> L{"Đủ 30 ngày hoặc Organizer lưu trữ, không còn refund hoặc khiếu nại mở?"}
    K --> L
    L -- "Chưa" --> M["Giữ COMPLETED"]
    L -- "Rồi" --> N["Event ARCHIVED"]
```

## 6. Rẽ nhánh

| Nhánh | Điều kiện | Xử lý |
|---|---|---|
| Success | Đủ dữ liệu, quyết toán xong | Báo cáo chính thức; `ARCHIVED` theo BR-EVT-033 |
| Alternative — sự kiện nhiều suất | Một số suất `CANCELLED` | Báo cáo tách suất đã diễn ra và suất đã hủy (hoàn tiền ở WF-GEN-024); suất hủy không vào so sánh dự báo (EC-AIM-018) |
| Alternative — sự kiện bị hủy toàn bộ | Đi `CANCELLED → REFUND_PROCESSING → ARCHIVED` (BR-EVT-034) | Không chạy luồng này; chỉ có báo cáo hoàn tiền ([WF-GEN-023](wf23-event-postpone-cancel.md)) |
| Failure — run báo cáo lỗi | Lỗi đọc read model | `report_runs` lỗi, retry; không ảnh hưởng dữ liệu nguồn |
| Failure — projection lệch | Số bán EVT khác BKG/PAY | Dựng lại projection từ nguồn sự thật (WF-EVT-008) |
| Cancellation | Organizer hủy một lần xuất | Hủy export, giữ run |
| Expiry | File xuất, dataset quá hạn lưu | Xóa theo chính sách lưu (BR-AIM-023) |
| Recovery | Phát hiện sai số liệu tài chính sau khi lưu trữ | Không sửa sự kiện `ARCHIVED`; bù trừ tài chính qua [WF-GEN-029](wf29-transaction-trace-complaint.md), báo cáo được chạy lại thành run mới (BR-AIM-047) |

## 7. Thay đổi dữ liệu

| Module | Bảng | Thay đổi |
|---|---|---|
| EVT | `events`, `performances`, `performance_sales_stats` (projection của MOD-02) | `COMPLETED → ARCHIVED`; projection chốt |
| TKT | `checkins`, `gates`, `staff_assignments` | Chốt thống kê, hết hạn phân công |
| PAY | `reconciliation_runs`, `journal_entries`, `settlements`, `settlement_lines` (đề xuất bổ sung theo đặc tả v2) | Đối soát cuối; escrow giải phóng; settlement `APPROVED` → entry `PAYOUT` |
| AIM | `report_definitions`, `report_runs`, `report_exports`, `predictions`, `ml_datasets` | Báo cáo, đánh giá, dataset |
| FRG | `fragmentation_snapshots` | Snapshot cuối |

## 8. Domain events

`catalog.performance.completed`, `catalog.event.completed`, `payment.reconciliation.completed`, `payment.settlement.completed`, `report.run.completed`, `report.export.ready`, `catalog.event.archived`.

## 9. Phê duyệt

Không cần phê duyệt riêng; thanh quyết toán đi kèm được duyệt ở WF-GEN-025 với loại `SETTLEMENT` qua engine MOD-01 (`approval_requests`). Truy cập báo cáo theo phạm vi tổ chức; xuất file ghi `audit_logs`.

## 10. Quy tắc và invariant liên quan

INV-013 · BR-EVT-019, BR-EVT-022, BR-EVT-030, BR-EVT-033, BR-EVT-034 · BR-PAY-013 · BR-AIM-016, BR-AIM-017, BR-AIM-020, BR-AIM-023, BR-AIM-028, BR-AIM-046, BR-AIM-047, BR-AIM-049, BR-AIM-050, BR-AIM-051 · BR-FAE-017.

## 11. Truy vết

| Loại | ID |
|---|---|
| Workflow nội bộ | WF-EVT-007, WF-EVT-008, WF-TKT-007, WF-PAY-006, WF-PAY-007, WF-PAY-012, WF-AIM-001, WF-AIM-002, WF-AIM-004, WF-AIM-008, WF-AIM-009, WF-FAE-006, WF-FRG-001 |
| Feature | FEAT-EVT-015, FEAT-EVT-016, FEAT-TKT-011, FEAT-PAY-004, FEAT-PAY-011, FEAT-PAY-012, FEAT-PAY-024, FEAT-PAY-025, FEAT-AIM-001, FEAT-AIM-005, FEAT-AIM-006, FEAT-AIM-007, FEAT-AIM-012, FEAT-AIM-024, FEAT-AIM-025, FEAT-AIM-026, FEAT-FAE-010 |
| API | API-EVT-013, API-EVT-039, API-EVT-040, API-EVT-090, API-TKT-020, API-PAY-026, API-PAY-029, API-PAY-054, API-PAY-057, API-ACC-077, API-AIM-016, API-AIM-024, API-AIM-038, API-AIM-039, API-AIM-040, API-AIM-041, API-AIM-043, API-AIM-046, API-FAE-018 |
| Màn hình | SCR-EVT-013, SCR-TKT-006, SCR-PAY-013, SCR-AIM-007, SCR-AIM-013, SCR-AIM-014, SCR-AIM-015, SCR-AIM-017, SCR-FAE-007, SCR-FRG-001 |

## 12. Quyết định mở

Không còn quyết định mở riêng cho luồng này (khung báo cáo đã có ở FEAT-AIM-024..026; điều kiện lưu trữ theo BR-EVT-033).

## Liên kết

[overall-flows.md](overall-flows.md) · [WF-GEN-025](wf25-reconciliation-settlement.md) · [WF-GEN-019](wf19-checkin.md) · [MOD-02 workflows](../06-modules/02-event-management/workflows.md) · [MOD-11 workflows](../06-modules/11-ai-machine-learning/workflows.md)

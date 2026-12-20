# Finance Portal — V-TICKET 2.0

> Backoffice tài chính cho Accountant (đặc tả v2 mục VIII: "Thanh toán, đối soát, hoàn tiền"): hoàn tiền đơn lẻ và hàng loạt, sổ cái kép, đối soát, thanh quyết toán, escrow, ví, doanh thu, khiếu nại thanh toán, duyệt tài chính (giá, khuyến mãi, phục hồi, bù trừ), báo cáo và xuất file.
> Màn hình chỉ **tham chiếu** bằng mã SCR. Tất cả: **⬜ Not Started (Planned)**. Prefix `/finance`; cây route: [sitemap §3.4](sitemap.md#34-finance-portal--finance). Module chính: [MOD-08 Wallet & Payment](../06-modules/08-wallet-payment/ui-ux.md) (Phase 2).
> Thanh toán là **mô phỏng** (ADR-013 đề xuất). Mục tiêu nghiên cứu "hoàn tiền hàng loạt 10.000 giao dịch" là **mục tiêu, chưa đo**. Trước đặc tả v2 khu vực này là "Finance workspace" mô tả trong administration-portal; nay là portal riêng.

## 1. Mục đích

- Cho Accountant xử lý **tiền ra/vào chính xác và truy vết được**: mọi thay đổi số dư đi qua sổ cái kép (INV-003), tổng hoàn của một đơn không vượt tổng đã trả (INV-005), mỗi đơn tối đa một payment `SUCCEEDED` (INV-004; đơn tổng 0 đồng không có payment — D7).
- Làm cấp duyệt tài chính trong engine phê duyệt chung: hoàn tiền hàng loạt (cấp 2), thanh quyết toán (cấp 1), phần tài chính của phục hồi/nâng hạng, bù trừ TTM.
- Desktop-first (≥ 1280 px); số tiền VND nguyên (`1.250.000 ₫`), số âm có dấu "−" và chữ ("hoàn"), không chỉ màu đỏ.

## 2. Người dùng

| Role | Phạm vi | Ghi chú |
|---|---|---|
| ROLE-06 ACCOUNTANT (scope `ORGANIZATION`) | Dữ liệu tài chính của tổ chức | Không thấy dữ liệu tổ chức khác (G4 → 404); dùng `/finance/simulation` (TWN-C2) |
| ROLE-06 ACCOUNTANT (scope `PLATFORM`) | Toàn nền tảng ở module ghi rõ mở rộng (MOD-07, MOD-08, MOD-10); tái dựng số dư SCR-PAY-021 | Ô `Organization` không kèm giải thích ở module khác → Deny với assignment nền tảng (ROLE-OPEN-01) |
| ROLE-07 OPERATOR, ROLE-09 ADMIN, ROLE-03 ORGANIZER | Không dùng Finance Portal; đọc cùng component qua alias (`/ops/refunds`, `/ops/reconciliation`, `/admin/refunds`, `/admin/wallets`, `/organizer/refunds`…) | [screen-inventory §4.1](screen-inventory.md#41-route-alias-cùng-component-portal-khác) |
| ROLE-09 ADMIN, ROLE-10 SUPER_ADMIN | Bù trừ TTM ở `/admin/compensations` (SCR-TTM-007); cấp 2 `SETTLEMENT` ở hộp Admin | Không vào `/finance` |

## 3. Cây điều hướng

- **Phê duyệt** `/finance/approvals` — SCR-ACC-028 (badge); panel chính sách giá `/finance/approvals/pricing/:approvalRequestId` — SCR-PRC-006 (Phase 4)
- **Hoàn tiền** `/finance/refunds` — SCR-PAY-005 (trang mặc định) → `/:refundId` SCR-PAY-006
  - Hoàn tiền hàng loạt `/finance/refund-batches` — SCR-PAY-007 → `/:batchId` SCR-PAY-008
  - Dashboard hoàn tiền `/finance/dashboards/refunds` — SCR-PAY-020
- **Sổ cái & đối soát**
  - Sổ cái `/finance/ledger` — SCR-PAY-009; tái dựng số dư `/finance/ledger/rebuild` — SCR-PAY-021 (chỉ cấp nền tảng)
  - Đối soát `/finance/reconciliation` — SCR-PAY-010 → `/:runId` SCR-PAY-011 → truy vết chênh lệch `/trace/:checkId` SCR-TTM-013 (Phase 5)
- **Quyết toán & escrow** — thanh quyết toán `/finance/settlements` SCR-PAY-023 → `/:settlementId` SCR-PAY-024; escrow `/finance/escrows` SCR-PAY-012; escrow bán lại `/finance/resale` SCR-RSL-011 (Phase 4)
- **Ví** `/finance/wallets` — SCR-PAY-016
- **Doanh thu & giá** — doanh thu `/finance/revenue` SCR-PAY-022; giá `/finance/pricing` SCR-PRC-017 (Phase 4); khuyến mãi chờ duyệt ngân sách `/finance/promotions/:promotionId/review` SCR-EVT-026; doanh thu mất do phân mảnh SCR-FRG-003 (Phase 3)
- **Phục hồi & bù trừ** — duyệt tài chính phục hồi `/finance/recovery-approvals` SCR-RCV-006 (Phase 4); bù trừ `/finance/compensations` SCR-TTM-007 (Phase 5)
- **Hỗ trợ** `/finance/support` — SCR-TKT-024 (khiếu nại thanh toán/hoàn tiền)
- **Báo cáo** `/finance/reports` — SCR-AIM-015, thư viện `/finance/reports/library` SCR-AIM-017 (Phase 5); xuất file `/finance/exports` — SCR-PAY-025
- **Mô phỏng (chỉ đọc)** `/finance/simulation` — SCR-TWN-001, 005, 010 (Phase 5, chỉ Accountant cấp tổ chức)

## 4. Màn hình (theo ID)

<!-- GEN:screens-Finance:start -->
**31 màn hình đang hiệu lực** (+0 Deprecated) có mặt ở portal này — sinh bằng script từ `06-modules/*/ui-ux.md`, chỉ liệt kê route thuộc prefix của portal.

| SCR | Tên | Route | Roles | Module | Phase | Trạng thái |
|---|---|---|---|---|---|---|
| SCR-ACC-028 | Hộp phê duyệt tài chính | `/finance/approvals` | AC | [MOD-01](../06-modules/01-account-identity/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-EVT-026 | Chi tiết khuyến mãi chờ phê duyệt ngân sách (subject detail) | `/finance/promotions/:promotionId/review` | AC | [MOD-02](../06-modules/02-event-management/ui-ux.md) | Phase 1 | ⬜ Planned |
| SCR-PRC-006 | Chi tiết phê duyệt giá (panel trong hộp duyệt MOD-01) | `/finance/approvals/pricing/:approvalRequestId` (nhúng) | AC, AD | [MOD-07](../06-modules/07-dynamic-pricing/ui-ux.md) | Phase 4 | ⬜ Planned |
| SCR-PRC-017 | Giá và doanh thu (Finance) | `/finance/pricing` | AC | [MOD-07](../06-modules/07-dynamic-pricing/ui-ux.md) | Phase 4 | ⬜ Planned |
| SCR-PAY-005 | Hàng đợi hoàn tiền | `/finance/refunds` | OR, AC, OP, AD | [MOD-08](../06-modules/08-wallet-payment/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-PAY-006 | Chi tiết & duyệt hoàn tiền | `/finance/refunds/:refundId` | OR, AC, OP, AD | [MOD-08](../06-modules/08-wallet-payment/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-PAY-007 | Batch hoàn tiền | `/finance/refund-batches` | AC, OP | [MOD-08](../06-modules/08-wallet-payment/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-PAY-008 | Batch hoàn tiền | `/finance/refund-batches/:batchId` | AC, OP | [MOD-08](../06-modules/08-wallet-payment/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-PAY-009 | Sổ cái | `/finance/ledger` | AC | [MOD-08](../06-modules/08-wallet-payment/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-PAY-010 | Đối soát | `/finance/reconciliation` | AC, OP | [MOD-08](../06-modules/08-wallet-payment/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-PAY-011 | Đối soát | `/finance/reconciliation/:runId` | AC, OP | [MOD-08](../06-modules/08-wallet-payment/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-PAY-012 | Escrow | `/finance/escrows` | AC | [MOD-08](../06-modules/08-wallet-payment/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-PAY-016 | Tra cứu và khóa ví | `/finance/wallets` | AC, OP, AD | [MOD-08](../06-modules/08-wallet-payment/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-PAY-020 | Dashboard hoàn tiền | `/finance/dashboards/refunds` | OR, AC, OP | [MOD-08](../06-modules/08-wallet-payment/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-PAY-021 | Tái dựng số dư | `/finance/ledger/rebuild` | AC | [MOD-08](../06-modules/08-wallet-payment/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-PAY-022 | Doanh thu theo sự kiện | `/finance/revenue` | AC, AN | [MOD-08](../06-modules/08-wallet-payment/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-PAY-023 | Thanh quyết toán | `/finance/settlements` | AC | [MOD-08](../06-modules/08-wallet-payment/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-PAY-024 | Thanh quyết toán | `/finance/settlements/:settlementId` | OR, AC | [MOD-08](../06-modules/08-wallet-payment/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-PAY-025 | Xuất báo cáo | `/finance/exports` | OR, AC | [MOD-08](../06-modules/08-wallet-payment/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-TKT-024 | Khiếu nại thanh toán (Finance) | `/finance/support` | AC | [MOD-09](../06-modules/09-ticket-checkin/ui-ux.md) | Phase 2 | ⬜ Planned |
| SCR-RSL-011 | Escrow & tranh chấp chờ duyệt | `/finance/resale` | AC | [MOD-10](../06-modules/10-resale-marketplace/ui-ux.md) | Phase 4 | ⬜ Planned |
| SCR-AIM-007 | Dashboard dự báo sự kiện | nhúng | OR, AC, AN | [MOD-11](../06-modules/11-ai-machine-learning/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-AIM-015 | Báo cáo tài chính | `/finance/reports` | AC | [MOD-11](../06-modules/11-ai-machine-learning/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-AIM-017 | Thư viện báo cáo & lịch gửi | `/finance/reports/library` | OR, AC, OP, AN | [MOD-11](../06-modules/11-ai-machine-learning/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-RCV-006 | Duyệt tài chính (Accountant) | `/finance/recovery-approvals` | AC | [MOD-12](../06-modules/12-adaptive-recovery/ui-ux.md) | Phase 4 | ⬜ Planned |
| SCR-FRG-003 | Group Size, Group Demand & Forecast | `/finance/events/:eventId/performances/:performanceId/fragmentation-revenue` | OR, AC, OP, AN | [MOD-17](../06-modules/17-predictive-seat-fragmentation/ui-ux.md) | Phase 3 | ⬜ Planned |
| SCR-TWN-001 | Simulation Dashboard | `/finance/simulation` | OR, VM, AC, OP, AN, AD, SA | [MOD-19](../06-modules/19-event-digital-twin/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-TWN-005 | Run Results & Event Log | `/finance/simulation/runs/:runId` | OR, VM, AC, OP, AN, AD, SA | [MOD-19](../06-modules/19-event-digital-twin/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-TWN-010 | Decision Support | `/finance/simulation/decisions/:analysisId` | OR, VM, AC, OP, AN, AD, SA | [MOD-19](../06-modules/19-event-digital-twin/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-TTM-007 | Hàng đợi duyệt bù trừ | `/finance/compensations` | AC, AD, SA | [MOD-20](../06-modules/20-transaction-time-machine/ui-ux.md) | Phase 5 | ⬜ Planned |
| SCR-TTM-013 | Truy vết đối chiếu (reconciliation trace) | `/finance/reconciliation/trace/:checkId` | AC, OP, AD, SA | [MOD-20](../06-modules/20-transaction-time-machine/ui-ux.md) | Phase 5 | ⬜ Planned |
<!-- GEN:screens-Finance:end -->

## 5. Hành trình chính

| Hành trình | Luồng | Màn hình | Phase |
|---|---|---|---|
| Hoàn tiền đơn lẻ theo chính sách | [WF-GEN-016](../07-workflows/wf16-order-cancellation-refund.md) | SCR-PAY-005 → SCR-PAY-006 (form hiển thị "Có thể hoàn tối đa" — INV-005) | 2 |
| Thanh toán đến sau khi hết hold / đã trả chưa có vé | [WF-GEN-014](../07-workflows/wf14-late-payment-after-hold-expiry.md), [WF-GEN-015](../07-workflows/wf15-paid-without-ticket.md) | Hoàn tự động hiện ở SCR-PAY-005; payment mồ côi (`payment.payment.orphaned`) theo dõi ở SCR-PAY-010/011 | 2 |
| Hoàn tiền hàng loạt | [WF-GEN-024](../07-workflows/wf24-bulk-refund.md) | Organizer duyệt cấp 1 → SCR-ACC-028 cấp 2 → SCR-PAY-008 tiến độ (WS `refund_batch.progress`) | 2 |
| Hoãn/hủy sự kiện | [WF-GEN-023](../07-workflows/wf23-event-postpone-cancel.md) | `REFUND_BATCH` của sự kiện bị hủy → như trên; theo dõi SCR-PAY-020 | 2 |
| Đối soát và thanh quyết toán | [WF-GEN-025](../07-workflows/wf25-reconciliation-settlement.md) | SCR-PAY-010 → SCR-PAY-011 (chênh lệch `payment.reconciliation.discrepancy_found`) → SCR-PAY-023 → `SETTLEMENT` (Accountant cấp 1 → Admin cấp 2) → SCR-PAY-024 | 2 |
| Duyệt tài chính phương án phục hồi | [WF-GEN-022](../07-workflows/wf22-bulk-reallocation.md) | SCR-ACC-028 → SCR-RCV-006 (khi chi phí bồi hoàn ≥ ngưỡng `recovery.compensation_approval_threshold_vnd`) | 4 |
| Khiếu nại thanh toán, truy vết | [WF-GEN-029](../07-workflows/wf29-transaction-trace-complaint.md) | SCR-TKT-024 → "Mở timeline" (MOD-20) → khắc phục ở màn hình MOD-08 → ghi tham chiếu vào case; bù trừ SCR-TTM-007 | 2 / 5 |
| Tổng kết doanh thu sau sự kiện | [WF-GEN-030](../07-workflows/wf30-post-event-analysis.md) | SCR-PAY-022 → SCR-AIM-015 → SCR-PAY-025 / SCR-AIM-017 | 2 / 5 |

## 6. Hộp phê duyệt

SCR-ACC-028 `/finance/approvals` ("Hộp phê duyệt tài chính"; component `ApprovalInbox`). Loại yêu cầu theo policy mặc định đề xuất (BR-ACC-054) và module sở hữu:

| `subject_type` | Vai trò của Accountant | Trang đối tượng |
|---|---|---|
| `REFUND_BATCH` | Cấp 2 (sau Organizer) — loại `high_risk` | SCR-PAY-008 |
| `SETTLEMENT` | Cấp 1 (cấp 2 Admin) — loại `high_risk` | SCR-PAY-024 |
| `RECOVERY_PLAN` (phần tài chính, gồm nâng hạng miễn phí vượt ngưỡng) | Cấp 2 | SCR-RCV-006 |
| `PRICE_TABLE` / `PRICING_POLICY` (panel tài chính) | Theo policy MOD-07 | SCR-PRC-006 |
| `PROMOTION_BUDGET` (khuyến mãi ngân sách lớn, BR-EVT-059) | Người duyệt Accountant khác người gửi (PERM-EVT-036) | SCR-EVT-026 |
| `TTM_COMPENSATION` | Người duyệt khác người đề xuất (SOD-06) | SCR-TTM-007 |
| `REFUND` | Hoàn tiền thủ công ngoài chính sách (SOD-01) | SCR-PAY-006 |

SoD hiển thị rõ: người tạo yêu cầu không thấy nút "Duyệt" (SOD-01, SOD-06); server vẫn kiểm tra.

## 7. Hộp thông báo và hỗ trợ

| Thành phần | Màn hình | Ghi chú |
|---|---|---|
| Chuông thông báo | SCR-OPS-012 | Loại thường gặp: yêu cầu chờ duyệt, batch hoàn tiền xong/lỗi, chênh lệch đối soát, file xuất sẵn sàng (WS `finance_export.status_changed`) |
| Khiếu nại thanh toán | SCR-TKT-024 | Chỉ case thanh toán/hoàn tiền được định tuyến cho Accountant (BR-TKT-041); `CaseContextPanel` có payment/refund/ledger; hành động khắc phục mở màn hình MOD-08, không thực hiện trong TKT |

## 8. Trạng thái empty / error / permission

| Trạng thái | Quy ước |
|---|---|
| Empty | "Không có yêu cầu hoàn tiền chờ xử lý"; "Đối soát gần nhất không có chênh lệch" kèm thời điểm chạy |
| Error | `code` problem+json + `traceId`; lỗi SoD diễn giải bằng lời ("Bạn không thể duyệt yêu cầu do chính mình tạo") |
| Tác vụ dài | Batch hoàn tiền, đối soát, tái dựng số dư, xuất file: tiến độ + ước lượng, không chặn điều hướng |
| Chỉ đọc | Sổ cái SCR-PAY-009 luôn chỉ đọc (không sửa/xóa posting — INV-003; điều chỉnh bằng bút toán đảo/bù trừ); `/finance/simulation` có `SimulationBanner` |
| Permission | Dữ liệu tổ chức khác → 404; Accountant cấp tổ chức mở SCR-PAY-021 → `ForbiddenState`; xuất > 100.000 dòng bị chặn kèm gợi ý chia khoảng (SCR-PAY-025) |

## 9. Chuyển đổi giữa các portal

- Accountant cấp tổ chức thường có thêm Organizer Portal (báo cáo sự kiện, tồn kho, giá — chỉ đọc) và Operations Center qua link ngữ cảnh (Time Machine SCR-TTM-001..004, chi tiết sự cố SCR-RCV-003). Khi có quyết định D14 về `/finance/timeline` (GAP-6, UI-OD-28) có thể không cần sang Ops.
- Một người là Accountant ở hai tổ chức: `ContextSwitcher` đổi tổ chức; số dư, sổ cái, báo cáo tải lại theo scope mới.
- Accountant cũng là CUSTOMER khi tự mua vé; hoàn tiền cho đơn của **chính mình** không được tự duyệt (SoD).

## 10. Quyết định mở

| ID | Nội dung |
|---|---|
| UI-OD-28 | Thêm route `/finance/timeline` cho Time Machine hay giữ link sang `/ops/timeline` ([screen-inventory §7](screen-inventory.md#7-khoảng-trống-phát-hiện-khi-tổng-hợp)) |
| UI-OD-33 | Trang mặc định của Finance Portal: hàng chờ hoàn tiền (SCR-PAY-005, đề xuất hiện tại) hay hộp phê duyệt (SCR-ACC-028) |

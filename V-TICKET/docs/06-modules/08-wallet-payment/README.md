# MOD-08 — Wallet & Payment (PAY)

> Module tài chính **mô phỏng** của V-TICKET 2.0: ví giả lập (số dư khả dụng / đang giữ, khóa ví), yêu cầu thanh toán qua cổng sandbox, voucher, biên nhận, sổ cái kép (double-entry ledger), giữ tiền (escrow), hoàn tiền (lẻ, theo vé, hàng loạt, phí hủy), phí, đối soát cuối ngày, thanh quyết toán với ban tổ chức, xuất báo cáo tài chính và phục hồi giao dịch.
> Đặc tả nguồn: [product-specification-v2.md](../../04-requirements/product-specification-v2.md) mục **M08 Wallet & Payment** (8.1–8.5); ánh xạ từng gạch đầu dòng tại [features.md § Ánh xạ đặc tả v2](features.md#ánh-xạ-đặc-tả-v2).
> Trạng thái: **⬜ Not Started (Planned)** — mới có tài liệu; chưa có source code, chưa có database, chưa có API chạy thật. **Không xử lý tiền thật, không nhận dữ liệu thẻ thật** (ADR-013).

## 1. Định danh

| Thuộc tính | Giá trị |
|---|---|
| Module ID | MOD-08 |
| Mã | `PAY` |
| Tên tiếng Anh | Wallet & Payment |
| Tên tiếng Việt | Ví & Thanh toán |
| Nhóm | C. Giá vé & tài chính |
| Bounded Context | Payment — xem [domain-model.md](../../08-system-design/domain-model.md) |
| Ưu tiên | **Phase 2** — Hoàn thiện hệ thống bán vé ([docs/README.md §4](../../README.md)); mindmap gốc (đánh số cũ) M10 "Wallet & Payment [MVP mô phỏng]" |
| MOD cũ | MOD-10 (trước khi đánh số lại theo đặc tả v2 — [ADR-014](../../18-decisions/ADR-014-spec-v2-alignment.md)) |
| Portal | Customer Portal (`/me/wallet`, `/me/receipts`, `/me/refunds`, checkout), Finance Portal (`/finance/...`), Organizer Portal (`/organizer/...`), Admin Portal, Operations Center |
| Trạng thái thực tế | ⬜ Not Started (Planned) — 0/25 feature được triển khai |

## 2. What / Why / Who / When / How

| Câu hỏi | Trả lời |
|---|---|
| **What** | Thu tiền đơn hàng của MOD-04 qua ví giả lập hoặc provider giả lập; ghi **mọi** chuyển động tiền thành bút toán kép cân bằng; giữ tiền trong escrow theo suất diễn tới khi settlement; hoàn tiền theo chính sách/phê duyệt; thu phí nền tảng, phí chuyển nhượng; đối soát payment ↔ ledger ↔ order; phục hồi payment/refund treo. |
| **Why** | Rủi ro R03 (thanh toán trùng, thanh toán sát hạn hold) trong mindmap; yêu cầu kiểm chứng "Không ghi trùng thanh toán", "Phục hồi giao dịch dở dang"; trụ cột Recovery kết thúc bằng phát hành lại vé **hoặc hoàn tiền**; hủy suất diễn 50.000 ghế cần hoàn tiền hàng loạt (mục tiêu 10.000 giao dịch). |
| **Who** | Theo đặc tả v2: Customer (ROLE-02), Accountant (ROLE-06), Organizer (ROLE-03: doanh thu, phí hủy, settlement, export của tổ chức), Admin (ROLE-09). Thêm theo vòng 1: Operator (ROLE-07: phục hồi, batch, orphan), Super Admin (trần phí, cấu hình phí). Hệ thống: MOD-01 (engine phê duyệt), MOD-04 (đơn/hold), MOD-07 (giá/voucher), MOD-09 (vé, phí chuyển nhượng), MOD-12 (hoàn tiền phục hồi), MOD-10 (giữ tiền bán lại — Phase 4), MOD-20 (giao dịch bù trừ — Phase 5). |
| **When** | Khi khách tạo/xác nhận yêu cầu thanh toán cho đơn `PENDING_PAYMENT`; khi nạp ví; khi đơn hết hạn mà provider báo thành công muộn; khi khách/Operator yêu cầu hoàn; khi suất diễn/sự kiện bị hủy; khi suất diễn hoàn tất (settlement); theo lịch đối soát cuối ngày; khi Accountant lập thanh quyết toán sau sự kiện; khi đơn đã trả tiền mà chưa có vé; job phục hồi mỗi phút. |
| **How** | Provider adapter interface (`PaymentProviderAdapter`) với implementation `SimulatedProvider` (ADR-013); `Idempotency-Key` cho nạp/thanh toán/hoàn; ledger append-only, bút toán cân bằng kiểm tra ở DB (INV-003); partial unique index chống 2 payment `SUCCEEDED`/đơn (INV-004); khóa dòng ví/payment trong transaction (INV-005, INV-015); Transactional Outbox (ADR-007); job theo chunk có checkpoint cho hoàn tiền hàng loạt. |
| **Giá trị** | Không ghi trùng thanh toán, không hoàn vượt, không âm ví, mọi đồng tiền truy vết được tới bút toán và sự kiện; hoàn tiền hàng loạt chạy lại được an toàn sau sự cố. |

## 3. Chức năng chính

| FEAT | Chức năng | Phase | Nguồn |
|---|---|---|---|
| FEAT-PAY-001 | Nạp tiền giả lập | Phase 2 | Vòng 1 (mở rộng theo đặc tả v2) |
| FEAT-PAY-002 | Thanh toán | Phase 2 | Vòng 1 (mở rộng theo đặc tả v2) |
| FEAT-PAY-003 | Giữ tiền (escrow theo suất diễn) | Phase 2 | Vòng 1 |
| FEAT-PAY-004 | Giải phóng tiền (settlement escrow theo suất diễn) | Phase 2 | Vòng 1 (mở rộng theo đặc tả v2) |
| FEAT-PAY-005 | Hoàn tiền toàn phần | Phase 2 | Vòng 1 (mở rộng theo đặc tả v2) |
| FEAT-PAY-006 | Hoàn tiền một phần | Phase 2 | Vòng 1 (mở rộng theo đặc tả v2) |
| FEAT-PAY-007 | Hoàn tiền hàng loạt | Phase 2 | Vòng 1 (mở rộng theo đặc tả v2) |
| FEAT-PAY-008 | Phí nền tảng | Phase 2 | Vòng 1 (mở rộng theo đặc tả v2) |
| FEAT-PAY-009 | Phí chuyển nhượng | Phase 2 | Vòng 1 |
| FEAT-PAY-010 | Double-entry Ledger | Phase 2 | Vòng 1 (mở rộng theo đặc tả v2) |
| FEAT-PAY-011 | Đối soát | Phase 2 | Vòng 1 (mở rộng theo đặc tả v2) |
| FEAT-PAY-012 | Lịch sử giao dịch | Phase 2 | Vòng 1 (mở rộng theo đặc tả v2) |
| FEAT-PAY-013 | Phục hồi giao dịch | Phase 2 | Vòng 1 (mở rộng theo đặc tả v2) |
| FEAT-PAY-014 | Quản lý ví và số dư (khả dụng / đang giữ) | Phase 2 | Đặc tả v2 |
| FEAT-PAY-015 | Khóa / mở khóa ví | Phase 2 | Đặc tả v2 |
| FEAT-PAY-016 | Thanh toán kết hợp voucher | Phase 2 | Đặc tả v2 |
| FEAT-PAY-017 | Yêu cầu thanh toán: tạo, xác nhận, trạng thái, hết hạn | Phase 2 | Đặc tả v2 |
| FEAT-PAY-018 | Thanh toán thành công nhưng chưa có vé | Phase 2 | Đặc tả v2 |
| FEAT-PAY-019 | Biên nhận giao dịch | Phase 2 | Đặc tả v2 |
| FEAT-PAY-020 | Điều kiện hoàn vé và phí hủy | Phase 2 | Đặc tả v2 |
| FEAT-PAY-021 | Theo dõi tiến độ hoàn tiền | Phase 2 | Đặc tả v2 |
| FEAT-PAY-022 | Tái dựng số dư từ lịch sử bút toán | Phase 2 | Đặc tả v2 |
| FEAT-PAY-023 | Tổng hợp doanh thu theo sự kiện | Phase 2 | Đặc tả v2 |
| FEAT-PAY-024 | Thanh quyết toán với ban tổ chức | Phase 2 | Đặc tả v2 |
| FEAT-PAY-025 | Xuất báo cáo tài chính CSV/Excel | Phase 2 | Đặc tả v2 |

Chi tiết: [features.md](features.md). FR tương ứng: `FR-PAY-NNN` ↔ `FEAT-PAY-NNN` (cùng số), liệt kê tập trung tại [functional-requirements.md](../../04-requirements/functional-requirements.md).

## 4. Phạm vi

| Trong phạm vi | Ngoài phạm vi (module chịu trách nhiệm) |
|---|---|
| Ví giả lập VND, nạp tiền giả lập | Tiền thật, cổng thanh toán thật, lưu số thẻ (không làm — chỉ chuẩn bị adapter) |
| Payment, payment attempt, callback provider giả lập | Tính tổng tiền đơn, giữ ghế, chuyển trạng thái đơn (MOD-04) |
| Sổ cái kép, hệ thống tài khoản (chart of accounts) | Tính giá vé, kiểm tra và ghi nhận lượt voucher (MOD-07 — Phase 4 cho định giá động; voucher cơ bản áp dụng ở Phase 2); quản lý chương trình/mã (MOD-02) |
| Escrow theo suất diễn, settlement cho tổ chức (ghi sổ) | Chi trả thật ra ngân hàng của BTC (ngoài phạm vi — settlement chỉ ghi sổ `PAYOUT` vào 1020) |
| Refund lẻ/một phần/theo vé/hàng loạt, phí hủy, gửi phê duyệt theo ngưỡng | Engine phê duyệt (MOD-01 Approval Workflow) | Thu hồi vé (MOD-09), trả ghế về bán (MOD-04) |
| Phí nền tảng, phí chuyển nhượng, phí hủy | Quy trình chuyển nhượng vé (MOD-09), bán lại (MOD-10 — Phase 4) |
| Đối soát payment ↔ ledger ↔ order, đối soát cuối ngày, thanh quyết toán với BTC | Giao dịch bù trừ tổng quát, replay (MOD-20 — Phase 5) |
| Biên nhận, xuất CSV/Excel tài chính (PAY sở hữu dữ liệu và export) | Khung Dashboard & Reporting (MOD-11), gửi thông báo (Notification Center MOD-14), hỗ trợ khách hàng (MOD-09), tra cứu Audit (MOD-20) |
| Phục hồi payment/refund treo, bồi hoàn đơn đã trả tiền mà chưa có vé | Quyết định phương án phục hồi sự cố (MOD-12), phát hành lại vé (MOD-09) |
| Trạng thái thanh toán của ghế được yêu cầu qua port | Ghi trạng thái ghế `PAYMENT_PENDING`/`SOLD` (MOD-04) |

## 5. Input / Output

| Input | Nguồn |
|---|---|
| Đơn `PENDING_PAYMENT` (id, `total_amount`, `fee_amount`, `performance_id`, `organization_id`), trạng thái hold | MOD-04 BKG (service interface đồng bộ) |
| `booking.order.expired`, `booking.order.cancelled`, `booking.order.paid` | MOD-04 BKG |
| `identity.approval.approved/rejected`, `identity.user.locked` | MOD-01 ACC |
| `ticket.ticket.issued` | MOD-09 TKT |
| `catalog.performance.completed`, `catalog.event.refund_processing_started` | MOD-02 EVT |
| `catalog.performance.cancelled`, `catalog.event.cancelled`, `catalog.event.completed`, `event_policies` (refund window, `refund_returns_inventory`) | MOD-02 EVT |
| Yêu cầu hoàn tiền phục hồi (`recovery.plan.executed`, offer hết hạn → hoàn tiền) | MOD-12 RCV |
| Yêu cầu thu/hoàn phí chuyển nhượng; trạng thái vé (đã check-in hay chưa) | MOD-09 TKT |
| Callback ký HMAC của provider giả lập | `SimulatedProvider` |

| Output | Đích |
|---|---|
| `payment.payment.succeeded`, `payment.payment.failed` | MOD-04 (chuyển đơn `PAID`), MOD-20, MOD-11 |
| `payment.refund.requested/approved/succeeded/failed` | MOD-04 (đơn `PARTIALLY_REFUNDED/REFUNDED`, trả ghế), MOD-09 (thu hồi vé), MOD-12, MOD-07 (hoàn lượt voucher) |
| `payment.wallet.topped_up`, `payment.payment.orphaned`, `payment.reconciliation.completed`, `payment.reconciliation.discrepancy_found`, `payment.settlement.completed` (đặc tả v2) | MOD-09, MOD-12, MOD-20, MOD-02, MOD-11 |
| WebSocket `payment.status_changed`, `refund.status_changed`, `refund_batch.progress`, `wallet.balance_changed`, `finance_export.status_changed` | Customer Portal, Finance Portal |
| Báo cáo đối soát, sổ cái, số dư escrow, doanh thu theo sự kiện, settlement, biên nhận, file CSV/Excel | Accountant, Organizer, Customer (biên nhận) |

## 6. Dependencies (tóm tắt)

Upstream: MOD-01 (xác thực, role, engine phê duyệt), MOD-02 (policy, trạng thái suất diễn/sự kiện), MOD-04 (đơn, hold), MOD-07 (snapshot giá/voucher qua MOD-04), MOD-09 (trạng thái vé), MOD-14 (job, outbox relay, Notification Center). Downstream: MOD-02, MOD-04, MOD-07, MOD-09, MOD-10 (Phase 4), MOD-11, MOD-12, MOD-20 (Phase 5), MOD-19/MOD-13 (chỉ dùng bản sao mô phỏng). Chi tiết: [dependencies.md](dependencies.md).

## 7. Mục tiêu benchmark (TARGET — chưa đạt, chưa đo)

| Kịch bản | Mục tiêu nghiên cứu |
|---|---|
| Hoàn tiền hàng loạt | 10.000 giao dịch / một batch, chạy lại được sau crash, 0 hoàn trùng |
| Thanh toán trùng | 100 request cùng `Idempotency-Key` → đúng 1 payment, 1 bút toán |
| Thanh toán sát hạn | Payment thành công trong grace 120 s → đơn `PAID`; sau grace → hoàn tiền tự động |

Các con số trên là **mục tiêu nghiên cứu/benchmark** (kiểm chứng qua PoC-02 idempotency và MOD-13), không phải kết quả đã đạt.

## 8. Quyết định còn mở

| # | Quyết định | Đề xuất mặc định | Liên quan |
|---|---|---|---|
| OD-PAY-1 | Mức phí nền tảng | 5% giá vé, tối thiểu 5.000 VND/vé, phí do khách trả | BR-PAY-019 |
| OD-PAY-2 | Phí nền tảng có hoàn khi khách tự hủy | Không hoàn; hoàn khi hủy suất/sự cố | BR-PAY-020 |
| OD-PAY-3 | `settlement.delay_hours` sau khi suất diễn hoàn tất | 72 giờ | BR-PAY-013 |
| OD-PAY-4 | Ngưỡng duyệt hoàn tiền mặc định khi tổ chức chưa cấu hình | 2.000.000 VND | BR-PAY-015 |
| OD-PAY-5 | Phí chuyển nhượng | 20.000 VND/vé, chỉ trả bằng ví | BR-PAY-021 |
| OD-PAY-6 | Thêm bảng `refund_items`, `reconciliation_items`, `fee_policies` | **Đã nhận** vào domain-model §7 | [data-model.md](data-model.md) |
| OD-PAY-7 | Trạng thái `refund_batches` (domain-model chưa định nghĩa) | Theo [state-machine.md](state-machine.md) §3 | domain-model §3.8 |
| OD-PAY-8 | Thanh toán thành công muộn: chỉ hoàn tiền hay thử giữ lại ghế | Hoàn tiền tự động (đồng bộ OD-BKG-3) | BR-PAY-010 |
| OD-PAY-9 | Chọn gateway thật trong tương lai | Ngoài phạm vi; adapter đã tách | [ADR-013](../../18-decisions/ADR-013-simulated-payment-provider.md) |
| OD-PAY-10 | Bảng mới của đặc tả v2 (`wallet_holds`, `payment_receipts`, `provider_webhook_events`, `settlements`, `settlement_lines`, `ledger_rebuild_runs`, `finance_exports`) và tài khoản 1020, 2011 | Thêm, thuộc PAY — chờ cập nhật domain-model/ERD/data-dictionary | [data-model.md](data-model.md) §6 |
| OD-PAY-11 | Bậc phí hủy mặc định | ≥ 168 h: 10%, ≥ 48 h: 20%, trần `fee.cancellation_max_bps` 3.000 | BR-PAY-043 |
| OD-PAY-12 | Thời gian chờ đơn đã trả tiền mà chưa có vé | Phát hiện sau 10 phút, bồi hoàn sau 60 phút | BR-PAY-036 |
| OD-PAY-13 | Voucher do nền tảng tài trợ (ảnh hưởng phân bổ doanh thu BTC) | Ngoài phạm vi Phase 2: giảm giá voucher trừ vào doanh thu BTC | BR-PAY-040 |
| OD-PAY-14 | Payment `VOUCHER_ONLY` 0 ₫ trong khi domain-model yêu cầu `amount > 0` | **Đã chốt (D7):** không cần payment 0 ₫ — đơn giảm 100% là đơn 0 đồng, MOD-04 chuyển `PAID` không có payment (BR-BKG-040); `VOUCHER_ONLY` — Deprecated (ADR-014); giữ `amount > 0` | BR-PAY-028, BR-PAY-040 |

## 9. Danh mục file

| File | Nội dung |
|---|---|
| [features.md](features.md) | 25 feature, đủ template; ánh xạ đặc tả v2 (54 gạch đầu dòng) |
| [roles-permissions.md](roles-permissions.md) | 35 permission × 10 role |
| [business-rules.md](business-rules.md) | 55 business rule có phân loại |
| [use-cases.md](use-cases.md) | 27 use case |
| [user-stories.md](user-stories.md) | 34 user story |
| [workflows.md](workflows.md) | 15 workflow nội bộ + liên kết WF12–WF17, WF23–WF25, WF29, WF30 |
| [state-machine.md](state-machine.md) | `payments` (+ yêu cầu thanh toán, orphan), `refunds`, `refund_batches`, escrow account, đối soát, `settlements`, `wallets`, `wallet_holds`, trạng thái phụ trợ, tham chiếu trạng thái ghế |
| [data-model.md](data-model.md) | 19 bảng (9 theo domain-model + 3 đã nhận vào domain-model §7 + 7 đề xuất theo đặc tả v2) + chart of accounts + ER |
| [api-specification.md](api-specification.md) | 63 API (3 Deprecated), WebSocket, domain events |
| [ui-ux.md](ui-ux.md) | 26 màn hình |
| [validations.md](validations.md) | Validation 4 tầng |
| [edge-cases.md](edge-cases.md) | 35 edge case |
| [dependencies.md](dependencies.md) | Upstream/downstream, events, fallback |
| [test-cases.md](test-cases.md) | 120 test case dự kiến |
| [acceptance-criteria.md](acceptance-criteria.md) | 74 AC |
| [technical-design.md](technical-design.md) | Adapter, ledger, idempotency, concurrency, bulk refund, recovery |

## 10. File không tạo

| File | Lý do |
|---|---|
| `algorithms.md`, `complexity-analysis.md`, `benchmark-plan.md` | MOD-08 không thuộc danh sách module thuật toán ([06-modules/README.md §2](../README.md)). Không có thuật toán tối ưu; logic chunking/idempotency/đối soát mô tả trong [technical-design.md](technical-design.md); đo tải hoàn tiền hàng loạt dùng MOD-13 và [performance-testing.md](../../14-testing/performance-testing.md). |

## 11. Liên kết

- Luồng liên module (đặc tả v2): [WF12 (WF-GEN-012)](../../07-workflows/wf12-order-voucher.md), [WF13 (WF-GEN-013)](../../07-workflows/wf13-payment-ticket-issuance.md), [WF14 (WF-GEN-014)](../../07-workflows/wf14-late-payment-after-hold-expiry.md), [WF15 (WF-GEN-015)](../../07-workflows/wf15-paid-without-ticket.md), [WF16 (WF-GEN-016)](../../07-workflows/wf16-order-cancellation-refund.md), [WF17 (WF-GEN-017)](../../07-workflows/wf17-ticket-transfer.md), [WF23 (WF-GEN-023)](../../07-workflows/wf23-event-postpone-cancel.md), [WF24 (WF-GEN-024)](../../07-workflows/wf24-bulk-refund.md), [WF25 (WF-GEN-025)](../../07-workflows/wf25-reconciliation-settlement.md), [WF29 (WF-GEN-029)](../../07-workflows/wf29-transaction-trace-complaint.md), [WF30 (WF-GEN-030)](../../07-workflows/wf30-post-event-analysis.md)
- Kiến trúc: [consistency-strategy.md](../../08-system-design/consistency-strategy.md), [event-driven-design.md](../../08-system-design/event-driven-design.md), [ADR-007](../../18-decisions/ADR-007-transactional-outbox-event-log.md), [ADR-013](../../18-decisions/ADR-013-simulated-payment-provider.md)
- Invariant: [business-invariants.md](../../03-business-analysis/business-invariants.md) (INV-003, INV-004, INV-005, INV-010, INV-012, INV-015)
- Module liên quan: [MOD-01 Identity](../01-account-identity/README.md), [MOD-04 Booking](../04-booking-engine/README.md), [MOD-07 Pricing](../07-dynamic-pricing/README.md), [MOD-09 Ticket](../09-ticket-checkin/README.md), [MOD-12 Recovery](../12-adaptive-recovery/README.md)

## Kiểm tra trước triển khai

Kiểm chứng khoản thu muộn, hoàn và thiếu vé. Đọc [quy tắc](business-rules.md), đối chiếu [chuyển trạng thái](state-machine.md) và chạy [ca kiểm thử](test-cases.md) theo chuỗi BR-PAY-010/036 → TC-PAY-049, TC-PAY-079–081. WF14 khác WF15. Chờ PO chốt SLA và quyền lợi khi hoàn bị gián đoạn trước khi tự động hóa. Đối chiếu kết quả liên module với [bảng nghiệm thu](../../07-workflows/README.md).

# MOD-10 — Ticket Resale Marketplace (RSL)

> Sàn giao dịch và chuyển nhượng vé nội bộ (đặc tả v2, M10): thị trường bán lại vé **chính thức trên nền tảng** và **chủ sở hữu chính sách chuyển nhượng** áp dụng cho cả chuyển nhượng/tặng vé của MOD-09; người mua nhận vé **mới** do hệ thống phát hành, vé cũ bị vô hiệu hóa, tiền đi qua ký quỹ (escrow) mô phỏng.
> Trạng thái thực tế: **⬜ Not Started (Planned)** — chưa có code, bảng, API. Ưu tiên: **Phase 4 — Nghiệp vụ nâng cao** ([spec-v2-mapping §2](../../04-requirements/spec-v2-mapping.md#2-ưu-tiên-5-phase-thay-cho-mvpp1p2)); mindmap gốc (đánh số cũ) M12 xếp module này sau MVP.

## 1. Thông tin module

| Mục | Nội dung |
|---|---|
| Module ID | MOD-10 |
| Mã | RSL |
| Tên EN | Ticket Resale Marketplace |
| Tên VN | Sàn giao dịch và chuyển nhượng vé nội bộ (Thị trường bán lại vé) |
| Nhóm | C. Thương mại & tài chính |
| Đặc tả v2 | [product-specification-v2.md — M10](../../04-requirements/product-specification-v2.md) mục 10.1–10.4; ánh xạ: [features.md — Ánh xạ đặc tả v2](features.md#ánh-xạ-đặc-tả-v2) |
| Role theo đặc tả | Customer, Organizer, Accountant, Admin (tài liệu bổ sung Guest — xem marketplace; Operator — phục hồi saga; Super Admin — chính sách nền tảng) |
| Bounded context | Ticketing (cùng MOD-09 TKT) — xem [domain-model §1](../../08-system-design/domain-model.md) |
| Bảng sở hữu | `resale_listings`, `resale_transactions`, `disputes`, `resale_risk_cases` (bổ sung đặc tả v2 — đề xuất đưa vào domain-model) |
| Ưu tiên | Phase 4 |
| Trạng thái | ⬜ Not Started (Planned) |

## 2. 5W1H của module

| Câu hỏi | Trả lời |
|---|---|
| What | Cho phép chủ vé niêm yết vé đã mua, người khác mua lại với giá bị giới hạn; hệ thống hoán đổi quyền sở hữu nguyên tử |
| Why | Khách không đi được cần thu hồi tiền; chống phe vé (giá trần, vé cũ vô hiệu, không chuyển QR ngoài nền tảng); BTC kiểm soát thị trường thứ cấp |
| Who | Customer (người bán/người mua), Organizer (cấu hình trần giá, chính sách chuyển nhượng, dashboard), Accountant (escrow, duyệt hoàn tiền tranh chấp), Operator (phục hồi saga), Admin (xử lý tranh chấp, hồ sơ đầu cơ, tạm ngừng giao dịch), Super Admin (trần giá, trần số lần chuyển nhượng nền tảng) |
| When | Từ khi vé `ISSUED` đến **cutoff** trước giờ diễn (mặc định 120 phút); giải ngân sau giờ kết thúc suất diễn + cửa sổ tranh chấp |
| How | Saga điều phối (orchestration) trong RSL: giữ listing → thanh toán vào escrow (MOD-08) → hoán đổi vé (MOD-09, một transaction) → giải ngân; bù trừ khi lỗi |
| Input | Vé của người bán, giá niêm yết, chính sách sự kiện, thanh toán của người mua |
| Output | Listing, giao dịch bán lại, vé mới cho người mua, bút toán sổ cái (escrow, payout, phí), tranh chấp |
| Permission | `resale_listing.*`, `resale_transaction.*`, `dispute.*`, `resale_saga.*`, `transfer_eligibility.*`, `resale_risk_case.*` — xem [roles-permissions.md](roles-permissions.md) |
| Constraint | INV-002, INV-003, INV-004 (tương tự), INV-005 (tương tự), INV-007; trần giá; buyer ≠ seller; vé đã check-in không được bán |
| Exception | Thanh toán thất bại/trễ, vé bị thu hồi khi đang niêm yết, sự cố MOD-12, hủy/hoãn suất diễn, worker chết giữa saga |
| Recovery | Bù trừ ngược trước bước hoán đổi; chỉ phục hồi tiến (retry) sau hoán đổi; Operator can thiệp saga kẹt |
| Testing | [test-cases.md](test-cases.md) — concurrency (nhiều người mua một listing), fault injection giữa các bước saga |
| Dependency | TKT, PAY, EVT, BKG, ACC, RCV, OPS — xem [dependencies.md](dependencies.md) |

## 3. Vấn đề và giá trị

| Vấn đề | Giá trị mang lại |
|---|---|
| Khách bán vé qua mạng xã hội, bị lừa vì QR đã bị dùng/chia sẻ | Vé cũ `VOIDED` ngay khi hoán đổi, người mua nhận QR mới — không thể dùng hai lần |
| Phe vé thổi giá | Trần giá `resale.max_price_ratio` (mặc định 1.10 × mệnh giá, trần nền tảng 1.20), giới hạn số vé mua lại/suất diễn |
| Phe vé quay vòng vé qua nhiều tài khoản, bán vé mời | Giới hạn số lần đổi chủ theo chuỗi vé, thời hạn chuyển nhượng, cấm loại vé — áp cho cả bán lại, chuyển nhượng, tặng; phát hiện đầu cơ và tạm ngừng giao dịch |
| Người bán không nhận tiền / người mua mất tiền | Escrow mô phỏng, giải ngân sau suất diễn + cửa sổ tranh chấp |
| Giao dịch dở dang khi lỗi hệ thống | Saga có trạng thái bền vững, idempotency theo bước, bù trừ có kiểm toán |

## 4. Chức năng chính (18 feature)

| # | FEAT | Chức năng | Ưu tiên | Đặc tả v2 |
|---|---|---|---|---|
| 1 | FEAT-RSL-001 | Đăng bán vé (giá, phí, sửa tin) | Phase 4 — lõi | 10.1 |
| 2 | FEAT-RSL-002 | Tìm kiếm vé bán lại (toàn sàn, lọc giá/khu/sự kiện) | Phase 4 — lõi | 10.2 |
| 3 | FEAT-RSL-003 | Thiết lập giới hạn giá | Phase 4 — lõi | 10.4 |
| 4 | FEAT-RSL-004 | Khóa vé khi niêm yết | Phase 4 — lõi | 10.3 |
| 5 | FEAT-RSL-005 | Giữ tiền trung gian (escrow) mô phỏng, thu phí, giải ngân | Phase 4 — lõi | 10.1, 10.3 |
| 6 | FEAT-RSL-006 | Thanh toán mua lại | Phase 4 — lõi | 10.2, 10.3 |
| 7 | FEAT-RSL-007 | Chuyển quyền sở hữu | Phase 4 — lõi | 10.3 |
| 8 | FEAT-RSL-008 | Vô hiệu hóa vé cũ | Phase 4 — lõi | 10.3 |
| 9 | FEAT-RSL-009 | Phát hành vé mới | Phase 4 — lõi | 10.2, 10.3 |
| 10 | FEAT-RSL-010 | Hủy listing / hủy giao dịch | Phase 4 — lõi | 10.1 |
| 11 | FEAT-RSL-011 | Xử lý tranh chấp (nhận từ khiếu nại MOD-09, duyệt qua MOD-01) | Phase 4 — mở rộng | 10.4 |
| 12 | FEAT-RSL-012 | Phục hồi giao dịch (saga recovery) | Phase 4 — lõi | 10.3 |
| 13 | FEAT-RSL-013 | Kiểm tra điều kiện chuyển nhượng | Phase 4 — lõi | 10.1 |
| 14 | FEAT-RSL-014 | Theo dõi trạng thái và lịch sử giao dịch | Phase 4 — lõi | 10.1, 10.2 |
| 15 | FEAT-RSL-015 | Chính sách chuyển nhượng (số lần, thời hạn, loại vé bị cấm) | Phase 4 — lõi | 10.4 |
| 16 | FEAT-RSL-016 | Phát hiện hành vi đầu cơ | Phase 4 — mở rộng | 10.4 |
| 17 | FEAT-RSL-017 | Tạm ngừng giao dịch bất thường | Phase 4 — mở rộng | 10.4 |
| 18 | FEAT-RSL-018 | Dashboard chuyển nhượng | Phase 4 — mở rộng | V.3 |

Chi tiết: [features.md](features.md).

## 5. Phạm vi

| Trong phạm vi | Ngoài phạm vi |
|---|---|
| 1 listing = 1 vé có số ghế | Bán theo cụm nhiều ghế (bundle) — quyết định mở |
| Giá cố định do người bán đặt (≤ trần) | Đấu giá, trả giá (offer/counter-offer) |
| Thanh toán qua PAY mô phỏng (ADR-013) | Cổng thanh toán thật, rút tiền ra ngân hàng |
| Phí chuyển nhượng do người bán chịu | Phí người mua, chia doanh thu cho BTC (royalty) — quyết định mở |
| Tranh chấp xử lý thủ công bởi Admin | Phân xử tự động, chargeback ngân hàng |
| Vé khu đứng không có số ghế | Không hỗ trợ trong Phase 4 (chưa có mô hình tồn kho phù hợp) |

## 6. Input / Output

| Loại | Nội dung |
|---|---|
| Input đồng bộ | Thông tin vé (TKT), mệnh giá item gốc (BKG `order_items`), chính sách sự kiện & trạng thái suất diễn (EVT), kết quả thanh toán (PAY) |
| Input bất đồng bộ | `payment.payment.succeeded/failed`, `payment.refund.*`, `ticket.ticket.revoked`, `ticket.ticket.checked_in`, `ticket.ticket.issued`, `catalog.performance.cancelled`, `catalog.performance.postponed`, `catalog.event.cancelled`, `catalog.event.postponed`, `identity.user.locked`, `identity.approval.approved/rejected`, `ml.anomaly.detected`, `access.risk.flagged` (thời điểm giải ngân tính từ giờ kết thúc suất diễn do EVT cung cấp, không cần event riêng) |
| Output | `resale.listing.created`, `resale.listing.reserved`, `resale.listing.sold`, `resale.listing.cancelled`, `resale.transaction.completed` + event nội bộ module; `TransferPolicyService` cho MOD-09; approval request tới MOD-01; template thông báo cho MOD-14; lệnh tới TKT (lock/unlock/reissue), PAY (payment, escrow posting, refund) |

## 7. Dependencies (tóm tắt)

Upstream: MOD-09 TKT, MOD-08 PAY, MOD-02 EVT, MOD-04 BKG, MOD-01 ACC (kể cả engine phê duyệt), MOD-11 AIM và MOD-16 FAE (tín hiệu đầu cơ). Downstream: MOD-09 TKT dùng chính sách chuyển nhượng (WF17, WF18). Ngang hàng: MOD-12 RCV (khóa vé do sự cố được ưu tiên). Hạ tầng: MOD-14 OPS (job hết hạn, retry saga). Chi tiết: [dependencies.md](dependencies.md).

## 8. Quyết định còn mở

| # | Quyết định | Đề xuất mặc định |
|---|---|---|
| OD-RSL-1 | Trần giá nền tảng `resale.platform_max_price_ratio` | 1.20 (BTC chỉ cấu hình ≤ giá trị này; mặc định sự kiện 1.10) |
| OD-RSL-2 | Phí chuyển nhượng `resale.transfer_fee_bps` | 500 bps (5%) người bán chịu |
| OD-RSL-3 | Thời điểm giải ngân | Giờ kết thúc suất diễn + 48 giờ (`resale.payout_release_hours`) |
| OD-RSL-4 | "Mệnh giá" dùng tính trần | `order_items.unit_price` trước voucher, không gồm phí |
| OD-RSL-5 | Nơi lưu chính sách | Mức sự kiện trong `event_policies` (MOD-02); mức nền tảng trong cấu hình nền tảng (chủ sở hữu chưa chốt) |
| OD-RSL-6 | Mô hình `payments` của MOD-08 phải hỗ trợ tham chiếu `RESALE_TRANSACTION` ngoài `order_id` | Thêm `reference_type`, `reference_id` — cần MOD-08 xác nhận |
| OD-RSL-7 | Resale bật mặc định hay không | Tắt (`resale.enabled=false`), BTC bật từng sự kiện |
| OD-RSL-8 | Bán theo cụm ghế | Ngoài phạm vi Phase 4 |
| OD-RSL-9 | MOD-09 (Phase 2) cần chính sách chuyển nhượng trước khi RSL (Phase 4) có mặt | MOD-09 dùng cài đặt tối thiểu cùng interface `TransferPolicyService` với 3 khóa `transfer.*`; RSL thay thế ở Phase 4 (technical-design §14.1) |
| OD-RSL-10 | Trọng số, ngưỡng điểm đầu cơ và tạm ngừng tự động | Ngưỡng 60, tự động tắt (BR-RSL-041) — hiệu chỉnh bằng mô phỏng trước khi bật |
| OD-RSL-11 | Bán lại có tính vào `transfer_count` không | Có (BR-RSL-037) — cần MOD-09 xác nhận |

## 9. Tài liệu trong module

| File | Nội dung |
|---|---|
| [features.md](features.md) | Ánh xạ đặc tả v2 (33 mục) + 18 feature đầy đủ template |
| [roles-permissions.md](roles-permissions.md) | Ma trận 10 role, PERM-RSL-001..023 |
| [business-rules.md](business-rules.md) | BR-RSL-001..048 + bảng tham số chính sách resale/chuyển nhượng |
| [use-cases.md](use-cases.md) | UC-RSL-001..013 |
| [user-stories.md](user-stories.md) | US-RSL-001..025 |
| [workflows.md](workflows.md) | WF-RSL-001..009 + liên kết WF17, WF18, WF23, WF26, WF29 |
| [state-machine.md](state-machine.md) | Listing, Resale Transaction (cờ `review_hold`), Dispute, Resale Risk Case |
| [data-model.md](data-model.md) | 4 bảng sở hữu + tham chiếu |
| [api-specification.md](api-specification.md) | API-RSL-001..031 (API-RSL-020 Deprecated), WebSocket, events |
| [ui-ux.md](ui-ux.md) | SCR-RSL-001..016 (Customer, Organizer, Finance, Operations, Admin portal) |
| [validations.md](validations.md) | Kiểm tra theo tầng |
| [edge-cases.md](edge-cases.md) | EC-RSL-001..024 |
| [dependencies.md](dependencies.md) | Phụ thuộc, lan truyền lỗi, yêu cầu gửi module khác |
| [test-cases.md](test-cases.md) | TC-RSL-001..075 (dự kiến) |
| [acceptance-criteria.md](acceptance-criteria.md) | AC-RSL-001..049 |
| [technical-design.md](technical-design.md) | Saga, concurrency, ledger, chính sách chuyển nhượng, phát hiện đầu cơ, observability |

**File không tạo:** `algorithms.md`, `complexity-analysis.md`, `benchmark-plan.md` — MOD-10 không có thuật toán chuyên biệt (quy trình giao dịch, tìm kiếm có chỉ mục, chấm điểm đầu cơ bằng tổng trọng số quy tắc — mô tả ở BR-RSL-041 và technical-design §14.2). Phần hiệu năng (tìm kiếm, mua đồng thời) nằm trong [technical-design.md](technical-design.md) và test hiệu năng TC-RSL-049, TC-RSL-050.

## 10. Liên kết

- Luồng liên module (đặc tả v2): [WF17 Chuyển nhượng vé](../../07-workflows/wf17-ticket-transfer.md), [WF18 Tặng vé](../../07-workflows/wf18-ticket-gift.md), [WF29 Truy vết và khiếu nại](../../07-workflows/wf29-transaction-trace-complaint.md)
- Vé & check-in: [MOD-09](../09-ticket-checkin/README.md) · Thanh toán & sổ cái: [MOD-08](../08-wallet-payment/README.md) · Phục hồi: [MOD-12](../12-adaptive-recovery/README.md)
- Invariant: [business-invariants.md](../../03-business-analysis/business-invariants.md) · Role/SoD: [role-overview.md](../../05-roles-permissions/role-overview.md)
- ADR: [ADR-007 Outbox](../../18-decisions/ADR-007-transactional-outbox-event-log.md), [ADR-013 Simulated payment](../../18-decisions/ADR-013-simulated-payment-provider.md)

### Nghiệm thu lát cắt đầu tiên

Từ TC-RSL-001/002, thử đăng lại cùng ticketId và đồng thời chuyển nhượng. Chỉ chấp nhận một khóa còn hiệu lực do TKT quản lý. Khi PAY timeout, tra cứu kết quả trước khi mở khóa, không bán lại vé lần nữa.

Tra [quyền](roles-permissions.md), [ca kiểm thử](test-cases.md) và [điều kiện hoàn thành](../../17-planning/definition-of-done.md).

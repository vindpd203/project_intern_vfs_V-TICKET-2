# MOD-04 — Real-time Booking Engine (BKG)

> Module **quan trọng nhất** của V-TICKET 2.0: sở hữu tồn kho ghế theo suất diễn, lượt giữ ghế có thời hạn và đơn hàng.
> Trạng thái: **⬜ Not Started (Planned)** — mới có tài liệu; chưa có source code, chưa có database, chưa có API chạy thật.

## 1. Định danh

| Thuộc tính | Giá trị |
|---|---|
| Module ID | MOD-04 |
| Mã | `BKG` |
| Tên tiếng Anh | Real-time Booking Engine |
| Tên tiếng Việt | Bộ máy đặt vé thời gian thực |
| Nhóm | B. Đặt vé và điều phối truy cập (đặc tả v2: "NHÓM B — ĐẶT VÉ VÀ ĐIỀU PHỐI TRUY CẬP") |
| Bounded Context | Inventory & Booking (chung với MOD-05 WRM, MOD-16 FAE) — xem [domain-model.md](../../08-system-design/domain-model.md) |
| Phase | **Phase 2** — Hoàn thiện hệ thống bán vé ([spec-v2-mapping.md](../../04-requirements/spec-v2-mapping.md) §2). Nguồn cũ: mindmap gốc (đánh số cũ) M04 "Real-time Booking [MVP]", giai đoạn M2 "Booking - giữ ghế, chống bán trùng" |
| Role theo đặc tả v2 | Customer, Operator, Admin (đặc tả v2 M04). Role phụ trong tài liệu module: Guest (xem sơ đồ), Organizer (tồn kho, khóa/để dành, vé mời), Venue Manager (khóa/bảo trì), Accountant/Analyst (đọc), Super Admin (break-glass) |
| Đặc tả nguồn | [product-specification-v2.md](../../04-requirements/product-specification-v2.md) M04 §4.1–4.5; ánh xạ từng gạch đầu dòng: [features.md — Ánh xạ đặc tả v2](features.md#ánh-xạ-đặc-tả-v2); quyết định: [ADR-014](../../18-decisions/ADR-014-spec-v2-alignment.md) |
| Trạng thái thực tế | ⬜ Not Started (Planned) — 0 feature được triển khai |

## 2. Mô tả, mục tiêu, vấn đề, giá trị

| Câu hỏi | Trả lời |
|---|---|
| **What** | Quản lý vòng đời `performance_seats` theo 8 trạng thái (`AVAILABLE`, `HELD`, `PAYMENT_PENDING`, `SOLD`, `BLOCKED`, `MAINTENANCE`, `RESERVED`, `RECOVERY_HOLD`; che khuất tầm nhìn là thuộc tính `view_restricted`), bộ đếm vé khu đứng, `seat_holds` (giỏ hàng = hold có TTL), `orders` (checkout: người tham dự, voucher, phí dịch vụ, xác nhận; PENDING_PAYMENT → PAID…), đơn bất thường, vé mời; đảm bảo không bán trùng ghế và đồng bộ trạng thái ghế tới hàng chục nghìn client theo thời gian thực. |
| **Why** | Rủi ro R02 (bán trùng ghế) và R03 (thanh toán trùng, sát hạn) trong mindmap là hai rủi ro nghiệp vụ nặng nhất; khi mở bán, hàng nghìn người tranh cùng một ghế. |
| **Who** | Chính: Customer (ROLE-02), Organizer (ROLE-03), Operator (ROLE-07). Phụ: Guest (xem sơ đồ), Venue Manager (khóa/bảo trì ghế), Accountant/Analyst (đọc), Admin/Super Admin (đọc hỗ trợ, break-glass). Hệ thống: MOD-15, MOD-12 (hold hệ thống), MOD-08 (thanh toán), MOD-09 (phát hành vé). |
| **When** | Từ lúc suất diễn chuẩn bị mở bán (khởi tạo tồn kho) đến khi suất diễn kết thúc/hủy; cao điểm là thời điểm mở bán. |
| **How** | PostgreSQL là nguồn sự thật (ADR-002); giữ ghế bằng `UPDATE … WHERE status='AVAILABLE'` cho toàn bộ ghế trong **một transaction** (all-or-nothing, ADR-012 đề xuất); Idempotency-Key; Transactional Outbox (ADR-007) → WebSocket `seat.status_changed`; sweeper job + lazy check cho hết hạn; reconciler phục hồi giao dịch dở dang. |
| **Giá trị** | Không bán trùng ghế (INV-001), không tạo đơn trùng, hold tự trả ghế khi khách bỏ dở, khách thấy ghế cập nhật gần thời gian thực, giao dịch dở dang được tự động phục hồi. |

## 3. Chức năng chính

| FEAT | Chức năng | Phase | Trạng thái |
|---|---|---|---|
| FEAT-BKG-001 | Chọn ghế | Phase 2 | ⬜ Not Started (Planned) |
| FEAT-BKG-002 | Giữ ghế | Phase 2 | ⬜ Not Started (Planned) |
| FEAT-BKG-003 | Giải phóng ghế | Phase 2 | ⬜ Not Started (Planned) |
| FEAT-BKG-004 | Đếm ngược | Phase 2 | ⬜ Not Started (Planned) |
| FEAT-BKG-005 | Hết hạn giữ ghế | Phase 2 | ⬜ Not Started (Planned) |
| FEAT-BKG-006 | Đồng bộ thời gian thực | Phase 2 | ⬜ Not Started (Planned) |
| FEAT-BKG-007 | Tạo đơn hàng | Phase 2 | ⬜ Not Started (Planned) |
| FEAT-BKG-008 | Hủy đơn hàng | Phase 2 | ⬜ Not Started (Planned) |
| FEAT-BKG-009 | Kiểm tra trạng thái | Phase 2 | ⬜ Not Started (Planned) |
| FEAT-BKG-010 | Xử lý nhiều tab | Phase 2 | ⬜ Not Started (Planned) |
| FEAT-BKG-011 | Chống đặt trùng | Phase 2 | ⬜ Not Started (Planned) |
| FEAT-BKG-012 | Chống tạo đơn trùng | Phase 2 | ⬜ Not Started (Planned) |
| FEAT-BKG-013 | Xử lý mất kết nối | Phase 2 | ⬜ Not Started (Planned) |
| FEAT-BKG-014 | Xử lý thanh toán sát thời hạn | Phase 2 | ⬜ Not Started (Planned) |
| FEAT-BKG-015 | Phục hồi giao dịch | Phase 2 | ⬜ Not Started (Planned) |
| FEAT-BKG-016 | Khóa / mở khóa ghế suất diễn | Phase 2 | ⬜ Not Started (Planned) |
| FEAT-BKG-017 | Hold hệ thống (RECOVERY / ALLOCATION) | Phase 2 | ⬜ Not Started (Planned) |
| FEAT-BKG-018 | Khởi tạo tồn kho ghế suất diễn | Phase 2 | ⬜ Not Started (Planned) |
| FEAT-BKG-019 | Vé không phân ghế (khu đứng) | Phase 2 | ⬜ Not Started (Planned) |
| FEAT-BKG-020 | Đồng bộ và đối soát kho vé | Phase 2 | ⬜ Not Started (Planned) |
| FEAT-BKG-021 | Phân bổ ghế theo đợt mở bán | Phase 2 | ⬜ Not Started (Planned) |
| FEAT-BKG-022 | Giữ nguyên nhóm ghế theo yêu cầu | Phase 2 | ⬜ Not Started (Planned) |
| FEAT-BKG-023 | Thay đổi lựa chọn ghế (đổi ghế nguyên tử) | Phase 2 | ⬜ Not Started (Planned) |
| FEAT-BKG-024 | Thông tin người tham dự | Phase 2 | ⬜ Not Started (Planned) |
| FEAT-BKG-025 | Áp dụng voucher vào đơn | Phase 2 | ⬜ Not Started (Planned) |
| FEAT-BKG-026 | Xác nhận thông tin và chuyển sang thanh toán | Phase 2 | ⬜ Not Started (Planned) |
| FEAT-BKG-027 | Lịch sử mua vé và tìm kiếm đơn hàng | Phase 2 | ⬜ Not Started (Planned) |
| FEAT-BKG-028 | Xử lý đơn hàng bất thường | Phase 2 | ⬜ Not Started (Planned) |
| FEAT-BKG-029 | Phát hành vé mời từ ghế RESERVED | Phase 2 | ⬜ Not Started (Planned) |

FEAT-BKG-016..018 được bổ sung vì BKG **sở hữu** `performance_seats` và các loại hold `RECOVERY`/`ALLOCATION` theo domain model — không module nào khác được ghi các bảng này. FEAT-BKG-019..029 bổ sung theo đặc tả v2 (45 gạch đầu dòng M04: 16 đã có, 16 mở rộng, 12 mới, 1 thuộc MOD-08 — yêu cầu hoàn vé). Chi tiết: [features.md](features.md).

## 4. Phạm vi

| Trong phạm vi | Ngoài phạm vi (module chịu trách nhiệm) |
|---|---|
| Tồn kho ghế có số theo suất diễn (`performance_seats`, 8 trạng thái) và vé khu đứng (`performance_zone_inventories`, INV-009) | Thiết kế sơ đồ, render Canvas 50k ghế (MOD-03) |
| Hold `CUSTOMER`/`RECOVERY`/`ALLOCATION`, TTL, hết hạn | Hàng đợi, cấp admission token (MOD-05) |
| Giỏ hàng, đơn hàng, người tham dự, áp voucher, phí dịch vụ, tổng tiền, xác nhận checkout, hủy đơn chờ thanh toán | Thanh toán, ví, sổ cái, fee policy, hoàn tiền và yêu cầu hoàn vé (MOD-08) |
| Idempotency cho mọi thao tác có hiệu ứng tiền/vé; kiểm soát sửa đơn đồng thời | Tính giá động và quy tắc voucher (MOD-07; Phase 2 dùng bảng giá tĩnh + voucher cơ bản); cấu hình chương trình khuyến mãi (MOD-02) |
| WebSocket `seat.status_changed`, `zone.availability_changed` (snapshot + delta, `seq`, `epoch`) | Phát hành vé, QR, check-in, hỗ trợ khách hàng (MOD-09) |
| Reconcile hold/đơn/thanh toán kẹt, đồng bộ kho vé, đơn bất thường, lịch sử/tìm kiếm đơn | Thuật toán chọn ghế liền nhau / phân bổ lô (MOD-06/15) |
| Khóa/bảo trì/để dành/mở khóa ghế; phân bổ ghế theo đợt mở bán; vé mời từ ghế `RESERVED` | Quy trình sự cố, đổi ghế đã bán (MOD-12) |
| Phát domain event làm nguồn thông báo | Gửi thông báo (Notification Center — MOD-14); báo cáo (MOD-11); phê duyệt (engine MOD-01); tra cứu audit (MOD-20) |

## 5. Input / Output

| Input | Nguồn |
|---|---|
| `performances`, `event_policies`, `ticket_tiers`, `sales_phases`, `tier_quotas` | MOD-02 EVT |
| `map_seats`, khu `STANDING` của `seat_map_version` đã publish | MOD-03 MAP |
| Giá, áp voucher (`applyOffers`) | MOD-07 PRC |
| Quota truy cập công bằng (`reserveQuota`) | MOD-16 FAE |
| Kết quả phê duyệt (`identity.approval.*`) | MOD-01 ACC |
| Admission token (khi phòng chờ bật) | MOD-05 WRM |
| `payment.payment.succeeded` / `payment.payment.failed` / `payment.refund.succeeded`, fee policy | MOD-08 PAY |
| Yêu cầu hold hệ thống | MOD-15 GSO, MOD-12 RCV |

| Output | Đích |
|---|---|
| Domain events `booking.hold.*`, `booking.order.*`, `booking.seat.*` (qua outbox) | MOD-08, MOD-09, MOD-05, MOD-12, MOD-14, MOD-20, MOD-11 |
| WebSocket `seat.status_changed`, `zone.availability_changed`, `hold.expiring`, `hold.status_changed`, `order.status_changed` | Client (Customer Portal; room ops cho Organizer Portal / Operations Center) |
| Snapshot trạng thái ghế | Client, MOD-06/15/17/18 |

## 6. Dependencies (tóm tắt)

Upstream: MOD-01, MOD-02, MOD-03, MOD-05, MOD-07, MOD-08, MOD-14, MOD-16. Downstream: MOD-06, MOD-15, MOD-08, MOD-09, MOD-19, MOD-12, MOD-20, MOD-13. Chi tiết: [dependencies.md](dependencies.md).

## 7. Mục tiêu benchmark (TARGET — chưa đạt, chưa đo)

| Kịch bản | Mục tiêu nghiên cứu |
|---|---|
| Số ghế / suất diễn | 50.000 |
| Người dùng đồng thời | 50.000 |
| Người cùng yêu cầu một ghế | 10.000 → **đúng 1** hold thành công |
| Hold TTL | 300 giây (mặc định) |
| Vé / đơn | tối đa 6 (mặc định) |

Các con số trên là **mục tiêu nghiên cứu/benchmark**, kiểm chứng qua PoC-01, PoC-02 và MOD-13; không phải kết quả đã đạt.

## 8. Quyết định còn mở

| # | Quyết định | Đề xuất mặc định | Liên quan |
|---|---|---|---|
| OD-BKG-1 | Chiến lược khóa: conditional UPDATE vs `SELECT … FOR UPDATE` vs Redis lock | Conditional UPDATE (chờ PoC-01) | [ADR-012](../../18-decisions/ADR-012-seat-hold-concurrency-control.md), [ADR-008](../../18-decisions/ADR-008-redis-usage.md) |
| OD-BKG-2 | `payment.grace_seconds` | 120 giây | domain-model §6 |
| OD-BKG-3 | Thanh toán thành công sau khi hold hết hạn: chỉ hoàn tiền hay thử giữ lại ghế nếu còn AVAILABLE | Hoàn tiền tự động | FEAT-BKG-014 |
| OD-BKG-4 | Hold đang có khi suất diễn `SALES_PAUSED` | Cho chạy tiếp tới hết TTL, chặn hold mới | BR-BKG-009 |
| OD-BKG-5 | Ngữ nghĩa tiêu thụ admission token (dùng một lần hay dùng lại trong TTL) | Dùng lại trong TTL cho tới khi hold được tạo thành công | MOD-05 |
| OD-BKG-6 | Hoàn vé có trả ghế về AVAILABLE | Theo `event_policies.refund_returns_inventory` | domain-model §6 |
| OD-BKG-7 | Thời điểm khởi tạo `performance_seats` | Pre-materialize, đồng bộ trước khi `ON_SALE` | domain-model §6 |
| OD-BKG-8 | Nơi lưu buffer delta + fan-out WebSocket nhiều instance | Phase 2: bộ nhớ 1 instance; scale-out: Redis Streams/pub-sub (chờ PoC-01) | ADR-008 |
| OD-BKG-9 | Chuyển `ACTIVE → CONVERTED` cho hold `RECOVERY` (không qua thanh toán) | Đã bổ sung vào domain-model §3.5 (20/12/2026) | [state-machine.md](state-machine.md) |
| OD-BKG-10 | Ngưỡng mới theo đặc tả v2: `hold.max_swaps`, `order.max_vouchers`, `invitation.approval_threshold_seats`, `invitation.max_seats_per_order`, `invitation.approval_ttl_hours`, `recovery.startup_window_minutes` | 10, 1, 20, 50, 72 giờ, 30 phút | BR-BKG-036, 038, 041, 045 |
| OD-BKG-11 | `attendee_info_mode` (`NONE`/`BUYER_ONLY`/`PER_TICKET`) đặt ở `event_policies` của MOD-02 | Mặc định `NONE`; cần MOD-02 bổ sung cột | BR-BKG-037 |
| OD-BKG-12 | Đơn 0 đồng (vé miễn phí, voucher 100%, vé mời) chuyển `PAID` không có payment — cần diễn đạt lại INV-004 cho trường hợp tổng tiền = 0 | **Đã chốt (D7):** cho phép khi `total_amount = 0` (CHECK `orders`); không vi phạm INV-004 (≤ 1 payment `SUCCEEDED`/đơn), INV-004 được bổ sung diễn giải; PAY không tạo payment 0 ₫ | BR-BKG-025, BR-BKG-040, BR-BKG-041 |
| OD-BKG-13 | Dòng khu đứng là điểm nóng khi mở bán | Một dòng/khu; chia bucket nếu PoC-01 không đạt | technical-design §20 |

## 9. Danh mục file

| File | Nội dung |
|---|---|
| [features.md](features.md) | 29 feature, đủ template; mục Ánh xạ đặc tả v2 (45 dòng) |
| [roles-permissions.md](roles-permissions.md) | Ma trận 21 permission × 10 role |
| [business-rules.md](business-rules.md) | 48 business rule có phân loại |
| [use-cases.md](use-cases.md) | 22 use case |
| [user-stories.md](user-stories.md) | 39 user story |
| [workflows.md](workflows.md) | 15 workflow (hold → order → payment → ticket, race condition, checkout, khu đứng, vé mời, đơn bất thường, phục hồi khi khởi động) |
| [state-machine.md](state-machine.md) | `performance_seats` (8 trạng thái), `seat_holds`, `orders`, bộ đếm khu đứng, `order_anomalies` |
| [data-model.md](data-model.md) | 7 bảng sở hữu (2 bảng đề xuất mới) + ER; `idempotency_records` thuộc Shared Kernel |
| [api-specification.md](api-specification.md) | 32 API (29 REST + 3 internal), WebSocket, domain events, mã lỗi |
| [ui-ux.md](ui-ux.md) | 11 màn hình (Customer Portal, Organizer Portal, Operations Center) |
| [validations.md](validations.md) | Validation 4 tầng |
| [edge-cases.md](edge-cases.md) | 33 edge case |
| [dependencies.md](dependencies.md) | Upstream/downstream, events, fallback |
| [test-cases.md](test-cases.md) | 107 test case dự kiến (Planned) |
| [acceptance-criteria.md](acceptance-criteria.md) | 60 AC |
| [technical-design.md](technical-design.md) | Concurrency, transaction, idempotency, expiry, realtime, recovery, sửa đơn đồng thời, đồng bộ kho, `epoch`, khu đứng |

## 10. File không tạo

| File | Lý do |
|---|---|
| `algorithms.md`, `complexity-analysis.md`, `benchmark-plan.md` | MOD-04 không thuộc danh sách module thuật toán ([06-modules/README.md §2](../README.md)). Điều khiển đồng thời (concurrency control), idempotency, expiry được đặc tả trong [technical-design.md](technical-design.md); kế hoạch đo tải dùng chung MOD-13 và [concurrency-testing.md](../../14-testing/concurrency-testing.md). |

## 11. Liên kết

- Luồng liên module (đặc tả v2): WF08 ([WF-GEN-008](../../07-workflows/wf08-manual-seat-selection.md)), WF11 ([WF-GEN-011](../../07-workflows/wf11-seat-hold-release.md)), WF12 ([WF-GEN-012](../../07-workflows/wf12-order-voucher.md)), WF13 ([WF-GEN-013](../../07-workflows/wf13-payment-ticket-issuance.md)), WF14 ([WF-GEN-014](../../07-workflows/wf14-late-payment-after-hold-expiry.md)), WF15 ([WF-GEN-015](../../07-workflows/wf15-paid-without-ticket.md)), WF16 ([WF-GEN-016](../../07-workflows/wf16-order-cancellation-refund.md))
- Kiến trúc: [concurrency-strategy.md](../../08-system-design/concurrency-strategy.md), [consistency-strategy.md](../../08-system-design/consistency-strategy.md)
- Invariant: [business-invariants.md](../../03-business-analysis/business-invariants.md) (INV-001, INV-002, INV-009, INV-010, INV-014)

## Kiểm tra trước triển khai

Thử giữ nhóm, thanh toán sát hạn và phát lặp. Đọc [quy tắc](business-rules.md), đối chiếu [chuyển trạng thái](state-machine.md) và chạy [ca kiểm thử](test-cases.md) theo chuỗi BR-BKG-014/015 → AC-BKG-023 → TC-BKG-039. H2 dùng giờ sau khóa, WF14 gửi command qua outbox. Đơn miễn phí chưa được tự động thu hồi quyền. Đối chiếu kết quả liên module với [bảng nghiệm thu](../../07-workflows/README.md).

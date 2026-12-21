# MOD-09 — Ticket Issuance & Check-in (TKT)

> Module phát hành vé điện tử sau khi đơn đã thanh toán, mã QR ký số (không chứa PII), "Vé của tôi", người tham dự, quản lý chủ sở hữu, tặng/chuyển nhượng có người nhận chấp nhận, cấp lại, thu hồi, soát vé/check-in tại cổng (QR, mã thủ công, ngoại lệ có phê duyệt), quản lý cổng và điều phối khi quá tải, bảo mật vé, kèm chức năng dùng chung **Customer Support** (yêu cầu hỗ trợ, khiếu nại).
> Đặc tả nguồn: [product-specification-v2.md](../../04-requirements/product-specification-v2.md) mục **M09** (9.1–9.5) và §V.2 Customer Support.
> Trạng thái: **⬜ Not Started (Planned)** — mới có tài liệu; chưa có source code, chưa có database, chưa có API chạy thật.

## 1. Định danh

| Thuộc tính | Giá trị |
|---|---|
| Module ID | MOD-09 |
| Mã | `TKT` |
| Tên tiếng Anh | Ticket Issuance & Check-in |
| Tên tiếng Việt | Phát hành vé và kiểm soát vào cửa |
| Nhóm | D. Vé điện tử & chuyển nhượng (theo [docs/README.md §4](../../README.md)) |
| Phase | **Phase 2** (tặng/chuyển nhượng cơ bản, check-in online, Customer Support); mở rộng trong Phase 2: PDF, offline, điều phối cổng; **Phase 4**: QR động, chính sách chuyển nhượng tập trung ở MOD-10, đổi ghế do MOD-12 |
| Role (đặc tả) | Customer, Staff, Organizer, Operator; thêm Accountant cho khiếu nại thanh toán (Customer Support) |
| Bounded Context | Ticketing (chung với MOD-10 RSL) — xem [domain-model.md](../../08-system-design/domain-model.md) |
| Ưu tiên | **Phase 2** theo lộ trình 5 phase của đặc tả v2. Nguồn cũ: mindmap gốc (đánh số cũ) M11 "Ticket & Check-in [MVP cơ bản]" — nhãn MVP/P1/P2 cũ đã quy đổi sang Phase (xem đầu [features.md](features.md)) |
| Trạng thái thực tế | ⬜ Not Started (Planned) — 0/27 feature được triển khai |

## 2. What / Why / Who / When / How

| Câu hỏi | Trả lời |
|---|---|
| **What** | Tạo đúng một vé cho mỗi item đã bán khi nhận `booking.order.paid`; email vé qua Notification Center (MOD-14); cấp QR ký Ed25519 (tĩnh ở Phase 2, động xoay 60 s ở Phase 4); quản lý chủ sở hữu (INV-007); chuyển nhượng, cấp lại (VOID vé cũ + vé mới), thu hồi; soát vé và check-in một lần (INV-006) bởi Staff tại cổng được phân công (QR, mã thủ công, ngoại lệ duyệt qua MOD-01); cổng theo suất từ `venue_gates`, cảnh báo quá tải và điều phối; lịch sử xác thực, quét bất thường; thống kê check-in realtime; Customer Support (case, trao đổi, định tuyến Staff/Accountant/Operator, SLA, đánh giá). |
| **Why** | Vé là bằng chứng quyền vào cửa: phải khớp ghế đã bán khi hoàn tất phát hành (INV-002), không bị dùng hai lần, không bị chia sẻ bằng ảnh chụp; là điểm cuối của trụ cột Recovery ("phát hành lại vé hoặc hoàn tiền"). |
| **Who** | Chính: Customer (ROLE-02), Staff (ROLE-05), Organizer (ROLE-03), Operator (ROLE-07). Phụ: Venue Manager (cổng của địa điểm), Analyst (thống kê tổng hợp), Admin (tranh chấp), Super Admin (khóa ký QR). Accountant (ROLE-06, khiếu nại thanh toán). Hệ thống: MOD-04, MOD-08, MOD-12, MOD-10 (Phase 4), MOD-01 (phê duyệt), MOD-14 (thông báo). |
| **When** | Ngay sau khi đơn `PAID`; khi khách mở vé; trước giờ diễn (chuyển nhượng, cấp lại); trong cửa sổ check-in (mặc định từ 120 phút trước đến 180 phút sau giờ bắt đầu); khi hoàn tiền/hủy suất/sự cố. |
| **How** | Consumer idempotent cho `booking.order.paid`; partial unique index bảo đảm INV-002/006/007; token QR mờ ngẫu nhiên ≥128 bit lưu băm, xác thực online (Proposed, ADR-021; định dạng ký Ed25519 `VT1.<payload>.<sig>` chỉ là phương án offline chờ QR-OD-1), không PII; check-in bằng cập nhật có điều kiện `WHERE status='ISSUED'` + unique `checkins(ticket_id) WHERE result='ACCEPTED'`; thao tác ảnh hưởng ghế chạy cùng transaction với port của MOD-04; WebSocket `checkin.stats_updated`. |
| **Giá trị** | Không vé trùng ghế, không vào cửa hai lần, khách nhận vé tức thì, BTC thấy tiến độ vào cửa theo cổng để điều phối. |

## 3. Chức năng chính

| FEAT | Chức năng | Phase |
|---|---|---|
| FEAT-TKT-001 | Phát hành vé | Phase 2 |
| FEAT-TKT-002 | QR Code (tĩnh ký số; động ở Phase 4) | Phase 2 |
| FEAT-TKT-003 | Vé PDF | Phase 2 (mở rộng) |
| FEAT-TKT-004 | Quản lý chủ sở hữu | Phase 2 |
| FEAT-TKT-005 | Kiểm tra vé | Phase 2 |
| FEAT-TKT-006 | Check-in | Phase 2 |
| FEAT-TKT-007 | Chống sử dụng vé nhiều lần | Phase 2 (online); Phase 2 mở rộng (offline) |
| FEAT-TKT-008 | Thu hồi vé | Phase 2 |
| FEAT-TKT-009 | Cấp lại vé | Phase 2 (Operator); Phase 2 mở rộng (khách tự yêu cầu); Phase 4 (đổi ghế MOD-12) |
| FEAT-TKT-010 | Tặng/chuyển quyền sở hữu có người nhận chấp nhận | Phase 2 (mở rộng) |
| FEAT-TKT-011 | Thống kê check-in | Phase 2 |
| FEAT-TKT-012 | Cổng & phân công Staff | Phase 2 |
| FEAT-TKT-013 | Thông tin người tham dự | Phase 2 |
| FEAT-TKT-014 | Gửi vé qua email (Notification Center) | Phase 2 |
| FEAT-TKT-015 | Nhóm "Vé của tôi" | Phase 2 |
| FEAT-TKT-016 | Hướng dẫn vào cửa | Phase 2 |
| FEAT-TKT-017 | Yêu cầu hoàn vé từ "Vé của tôi" | Phase 2 |
| FEAT-TKT-018 | Check-in bằng mã vé thủ công | Phase 2 |
| FEAT-TKT-019 | Ngoại lệ check-in có phê duyệt | Phase 2 |
| FEAT-TKT-020 | Phát hiện cổng quá tải và điều phối khách | Phase 2 (mở rộng) |
| FEAT-TKT-021 | Lịch sử xác thực vé và quét bất thường | Phase 2 |
| FEAT-TKT-022 | Tạo và phân loại yêu cầu hỗ trợ | Phase 2 |
| FEAT-TKT-023 | Phân công người xử lý hỗ trợ | Phase 2 |
| FEAT-TKT-024 | Trao đổi và đính kèm bằng chứng | Phase 2 |
| FEAT-TKT-025 | Khiếu nại thanh toán, vé, chuyển nhượng | Phase 2 |
| FEAT-TKT-026 | Theo dõi tiến độ và chuyển cấp xử lý | Phase 2 |
| FEAT-TKT-027 | Đóng yêu cầu và đánh giá chất lượng hỗ trợ | Phase 2 |

Phase chính xác của từng feature xem bảng tổng quan [features.md](features.md); ánh xạ từng gạch đầu dòng đặc tả v2 ở mục "Ánh xạ đặc tả v2" của features.md.

FEAT-TKT-012 là feature **bổ trợ** được thêm vì TKT sở hữu `gates`, `staff_assignments` (domain-model §2) và check-in cần phạm vi Assigned (SOD-05). Chi tiết: [features.md](features.md). `FR-TKT-NNN` ↔ `FEAT-TKT-NNN`.

## 4. Phạm vi

| Trong phạm vi | Ngoài phạm vi (module chịu trách nhiệm) |
|---|---|
| Vé theo item của ghế có số hoặc khu đứng khi mở bán loại này (Phase 2 mở rộng) | Cập nhật bộ đếm khu đứng thuộc MOD-04, INV-009 |
| QR tĩnh/động, khóa ký, xác minh | Gửi email/push — Notification Center MOD-14 (TKT cung cấp template, dữ liệu và event) |
| Chủ sở hữu, người tham dự, tặng/chuyển nhượng giữa tài khoản đã xác thực (người nhận chấp nhận) | Bán lại có giá và chính sách chuyển nhượng (MOD-10 — Phase 4; dùng `LOCKED(RESALE)` của TKT) |
| Cấp lại, thu hồi vé | Tiền hoàn, phí chuyển nhượng (MOD-08) |
| Check-in online (QR, mã thủ công, ngoại lệ); offline có đồng bộ (Phase 2 mở rộng) | Thiết bị phần cứng cửa xoay (turnstile); engine phê duyệt (MOD-01) |
| Cổng theo suất (sinh từ `venue_gates`), phân công Staff, điều phối cổng, quét bất thường | Tạo tài khoản Staff, role assignment (MOD-01); danh mục cổng địa điểm (MOD-02) |
| Thống kê check-in | Dashboard phân tích tổng hợp đa sự kiện (MOD-11) |
| Customer Support: case, tin nhắn, tệp, định tuyến, SLA, đánh giá | Thực hiện hoàn tiền (MOD-08), tra cứu timeline giao dịch (MOD-20), tranh chấp bán lại (MOD-10) |
| Đổi ghế khi MOD-12 yêu cầu (đã có chấp thuận) | Quyết định phương án phục hồi (MOD-12) |

## 5. Input / Output

| Input | Nguồn |
|---|---|
| `booking.order.paid` (orderId, items: orderItemId, performanceSeatId hoặc zoneInventoryId, userId) | MOD-04 BKG |
| `payment.refund.approved` (orderItemIds) | MOD-08 PAY |
| `catalog.performance.cancelled`, `catalog.performance.postponed`, `catalog.performance.completed`, giờ bắt đầu/kết thúc, `event_policies` (transfer, static QR, check-in window), `venue_gates`, quyền chuyển theo hạng vé | MOD-02 EVT |
| `identity.approval.approved/rejected` (ngoại lệ check-in), `identity.user.locked` | MOD-01 ACC |
| `notification.delivery.failed` | MOD-14 Notification Center |
| Chính sách chuyển nhượng (Phase 4) | MOD-10 RSL |
| Yêu cầu cấp lại có đổi ghế (`recovery.offer.accepted` → lệnh reissue) | MOD-12 RCV |
| Người dùng, role STAFF scope PERFORMANCE | MOD-01 ACC |
| Section của ghế (`map_sections`) | MOD-03 MAP |

| Output | Đích |
|---|---|
| `ticket.ticket.issued/checked_in/locked/voided/revoked/transferred/reissued`, `ticket.transfer.requested/accepted`, `ticket.checkin.rejected` | MOD-04, MOD-08, MOD-10, MOD-12, MOD-14, MOD-20, MOD-11 |
| `support.case.created/resolved` | MOD-14, MOD-20, MOD-11 |
| WebSocket `ticket.status_changed`, `ticket.transfer_updated`, `checkin.stats_updated`, `checkin.gate_load_alert`, `checkin.dispatch_updated`, `checkin.exception_decided`, `checkin.anomaly_detected`, `support.case_updated` | Customer Portal, Staff Portal, Organizer Portal, Operations Center, Finance Portal |
| QR token, PDF | Customer |

## 6. Dependencies (tóm tắt)

Upstream: MOD-01, MOD-02, MOD-03, MOD-04, MOD-08, MOD-10 (Phase 4), MOD-12, MOD-14, MOD-20 (Phase 5). Downstream: MOD-04, MOD-08, MOD-10, MOD-11, MOD-12, MOD-14, MOD-20. Chi tiết: [dependencies.md](dependencies.md).

## 7. Mục tiêu benchmark (TARGET — chưa đạt, chưa đo)

| Kịch bản | Mục tiêu nghiên cứu |
|---|---|
| Phát hành vé | Vé hiển thị cho khách ≤ 5 s sau khi đơn `PAID` (p95) |
| Check-in | Phản hồi quét ≤ 300 ms p95 trong mạng nội bộ; 50.000 vé vào cửa qua 40 cổng trong 60 phút (≈ 14 lượt/giây toàn hệ thống) |
| Quét trùng đồng thời | 2+ cổng quét cùng vé → đúng 1 `ACCEPTED` |
| Thống kê | Độ trễ cập nhật dashboard ≤ 5 s |

Các con số trên là **mục tiêu nghiên cứu/benchmark** (kiểm chứng qua MOD-13), không phải kết quả đã đạt.

## 8. Quyết định còn mở

| # | Quyết định | Đề xuất mặc định | Liên quan |
|---|---|---|---|
| OD-TKT-1 | Check-in offline (Phase 2 mở rộng) — chấp nhận rủi ro vào cửa hai lần trong cửa sổ offline | Tắt mặc định; Operator bật theo cổng; cửa sổ ≤ 30 phút | BR-TKT-022 |
| OD-TKT-2 | Cho phép QR tĩnh (PDF) | Bật mặc định Phase 2; BTC tắt cho sự kiện rủi ro cao | BR-TKT-008 |
| OD-TKT-3 | Chuyển nhượng cần người nhận chấp nhận hay tức thì | **Đã giải quyết (ADR-014):** người nhận phải chấp nhận (đặc tả 9.2, domain-model §3.9) | BR-TKT-017, BR-TKT-033 |
| OD-TKT-4 | `transfer.max_count`, `transfer.cutoff_hours` (D5; tên cũ `ticket.max_transfers`, `ticket.transfer_cutoff_hours`) | 2 lần, 24 giờ — giá trị mặc định; Phase 4 lấy từ chính sách chuyển nhượng MOD-10 | BR-TKT-017, BR-TKT-033 |
| OD-TKT-5 | Chính sách re-entry (ngoại lệ INV-006) | Không hỗ trợ trong Phase 2 | INV-006 |
| OD-TKT-6 | Bảng `ticket_signing_keys` (chưa có trong domain-model §2) | Thêm, thuộc TKT | [data-model.md](data-model.md) |
| OD-TKT-7 | Dùng `LOCKED` cho chờ hoàn tiền | **Không** — thu hồi khi refund `APPROVED`, giữ đúng nghĩa `LOCKED` của domain-model §3.9 | BR-TKT-019 |
| OD-TKT-8 | Vé đã chuyển nhượng khi suất bị hủy: tiền hoàn cho người thanh toán gốc | Theo [business-rules MOD-08](../08-wallet-payment/business-rules.md); người nhận chỉ được thông báo | EC-TKT-018 |
| OD-TKT-9 | Ghi `checkins` cả lượt chỉ xác minh (VERIFY) | Có — phục vụ phát hiện chia sẻ QR; xem xét lấy mẫu nếu tải cao | BR-TKT-014 |
| OD-TKT-10 | Thời điểm thu phí chuyển nhượng | **Đã chốt (D6):** giữ phí (wallet hold MOD-08) khi tạo yêu cầu, chốt khi người nhận chấp nhận, nhả khi từ chối/hủy/hết hạn/thất bại | BR-TKT-018, BR-TKT-033 |
| OD-TKT-11 | Ngưỡng quá tải, quy tắc bất thường, SLA hỗ trợ | Giá trị đề xuất trong BR-TKT-036/038/042, chưa có số đo thực tế | BR-TKT-036, 038, 042 |
| OD-TKT-12 | Bảng mới đề xuất (`ticket_transfers`, `checkin_exceptions`, `gate_dispatches`, `scan_anomalies`) chưa có trong domain-model §2 | Thêm, thuộc TKT | [data-model.md](data-model.md) |

## 9. Danh mục file

| File | Nội dung |
|---|---|
| [features.md](features.md) | 27 feature, đủ template, ánh xạ đặc tả v2 |
| [roles-permissions.md](roles-permissions.md) | 32 permission × 10 role |
| [business-rules.md](business-rules.md) | 48 business rule có phân loại |
| [use-cases.md](use-cases.md) | 19 use case |
| [user-stories.md](user-stories.md) | 32 user story, 5 epic |
| [workflows.md](workflows.md) | 13 workflow nội bộ (1 Deprecated) + ánh xạ WF-GEN |
| [state-machine.md](state-machine.md) | `tickets`, `staff_assignments`, `gates`, `ticket_signing_keys`, `ticket_transfers`, `checkin_exceptions`, `gate_dispatches`, `scan_anomalies`, `support_cases` |
| [data-model.md](data-model.md) | 13 bảng (5 theo domain-model + 8 đề xuất) + ER |
| [api-specification.md](api-specification.md) | 56 API (2 Deprecated), 8 WebSocket event, domain events |
| [ui-ux.md](ui-ux.md) | 24 màn hình (6 portal) + mẫu vé PDF |
| [validations.md](validations.md) | Validation 4 tầng |
| [edge-cases.md](edge-cases.md) | 32 edge case |
| [dependencies.md](dependencies.md) | Upstream/downstream, events, fallback |
| [test-cases.md](test-cases.md) | 104 test case dự kiến |
| [acceptance-criteria.md](acceptance-criteria.md) | 61 AC |
| [technical-design.md](technical-design.md) | QR ký số, check-in đồng thời, offline, issuance, chuyển nhượng có chấp nhận, ngoại lệ, tải cổng, Customer Support |

## 10. File không tạo

| File | Lý do |
|---|---|
| `algorithms.md`, `complexity-analysis.md`, `benchmark-plan.md` | MOD-09 không thuộc danh sách module thuật toán ([06-modules/README.md §2](../README.md)). Thiết kế token QR, chống quét trùng và đồng bộ offline là thiết kế kỹ thuật, mô tả ở [technical-design.md](technical-design.md); đo tải check-in dùng MOD-13 và [performance-testing.md](../../14-testing/performance-testing.md). |

## 11. Liên kết

- Luồng liên module (đặc tả v2): [WF-GEN-013](../../07-workflows/wf13-payment-ticket-issuance.md), [WF-GEN-015](../../07-workflows/wf15-paid-without-ticket.md), [WF-GEN-016](../../07-workflows/wf16-order-cancellation-refund.md), [WF-GEN-017](../../07-workflows/wf17-ticket-transfer.md), [WF-GEN-018](../../07-workflows/wf18-ticket-gift.md), [WF-GEN-019](../../07-workflows/wf19-checkin.md), [WF-GEN-020](../../07-workflows/wf20-used-ticket-handling.md), [WF-GEN-023](../../07-workflows/wf23-event-postpone-cancel.md), [WF-GEN-026](../../07-workflows/wf26-anomaly-detection.md), [WF-GEN-029](../../07-workflows/wf29-transaction-trace-complaint.md), [WF-GEN-030](../../07-workflows/wf30-post-event-analysis.md)
- Invariant: [business-invariants.md](../../03-business-analysis/business-invariants.md) (INV-002, INV-006, INV-007, INV-011)
- Bảo mật: [data-protection.md](../../15-security/data-protection.md), [authorization-security.md](../../15-security/authorization-security.md)
- Module liên quan: [MOD-01 Identity](../01-account-identity/README.md), [MOD-02 Event](../02-event-management/README.md), [MOD-04 Booking](../04-booking-engine/README.md), [MOD-08 Payment](../08-wallet-payment/README.md), [MOD-10 Resale](../10-resale-marketplace/README.md), [MOD-12 Recovery](../12-adaptive-recovery/README.md), [MOD-14 Infrastructure](../14-infrastructure-devops/README.md), [MOD-20 Time Machine](../20-transaction-time-machine/README.md)

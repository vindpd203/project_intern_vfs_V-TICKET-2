# 07 — Workflows (luồng nghiệp vụ liên module)

> Đặc tả v2 ([product-specification-v2.md §VI–VII](../04-requirements/product-specification-v2.md)) yêu cầu tối thiểu **30 luồng nghiệp vụ** `WF01` … `WF30` và **3 luồng tổng thể**. Thư mục này mô tả các luồng đó, mã `WF-GEN-001` … `WF-GEN-030`, tương ứng **một-một** với `WF01` … `WF30` ([spec-v2-mapping.md §6](../04-requirements/spec-v2-mapping.md)).
> Mọi workflow: đặc tả mục tiêu. MOD-01 đã có một phần. Số liệu quy mô (50.000 ghế/sự kiện, 200.000 truy cập khi mở bán, 50.000 người dùng đồng thời, 10.000 người cùng một ghế, tái phân bổ 500–5.000 ghế, hoàn tiền hàng loạt 10.000 giao dịch) là **mục tiêu nghiên cứu, chưa đạt được**.

## 1. Mục đích

- Mô tả **phối hợp giữa các module** cho từng luồng nghiệp vụ end-to-end: ai làm gì, module nào ghi bảng nào, event nào được phát, phê duyệt ở đâu, lỗi được xử lý ra sao.
- Luồng **nội bộ** của một module (`WF-<CODE>-NNN`) nằm trong `06-modules/<module>/workflows.md`; file ở đây chỉ liên kết tới đó, không lặp lại chi tiết.
- Nguồn tham chiếu khi có mâu thuẫn: [domain-model.md](../08-system-design/domain-model.md) (tên bảng, trạng thái) → [business-invariants.md](../03-business-analysis/business-invariants.md) → [role-overview.md](../05-roles-permissions/role-overview.md). Tên domain event theo danh mục chuẩn trong [domain-events.md](../10-api/domain-events.md).

## 2. Cấu trúc mỗi workflow

Mỗi file `wfNN-*.md` chứa một workflow với các mục:

| Mục | Nội dung |
|---|---|
| Tổng quan | ID + số spec, module (đánh số mới), actor (`ROLE-NN`), trigger, input, điều kiện trước, output, phase, trạng thái |
| Các bước | Danh sách đánh số |
| Sơ đồ | Mermaid `sequenceDiagram` cho tương tác liên module, `flowchart` cho điểm quyết định |
| Rẽ nhánh | Success / alternative / failure / cancellation / expiry / recovery |
| Thay đổi dữ liệu | Bảng và trạng thái theo domain-model, theo module sở hữu |
| Domain events | Tên chuẩn, module phát, module tiêu thụ |
| Phê duyệt | Qua engine phê duyệt chung MOD-01 (`approval_requests`) khi đặc tả yêu cầu; quy tắc SoD |
| Xử lý lỗi và bù trừ | Idempotency, retry, giao dịch bù trừ |
| Quy tắc liên quan | `INV-NNN`, `BR-<CODE>-NNN`, `SOD-NN` |
| Truy vết | `WF-<CODE>-NNN`, `FEAT-`, `API-`, `SCR-` hiện có |
| Quyết định mở | Mâu thuẫn và điểm chưa chốt |

## 3. Danh mục WF-GEN-001 … WF-GEN-030

Phase theo lộ trình 5 phase ([spec-v2-mapping.md §2](../04-requirements/spec-v2-mapping.md)): phase in đậm là phase luồng chạy được ở dạng lõi; phase trong ngoặc là phần mở rộng. Chi tiết phase của từng bước nằm trong file workflow.

| ID | Spec | Workflow | File | Module (đặc tả) | Phase |
|---|---|---|---|---|---|
| WF-GEN-001 | WF01 | Đăng ký và xác thực tài khoản | [wf01-account-registration.md](wf01-account-registration.md) | MOD-01 | **1** |
| WF-GEN-002 | WF02 | Đăng ký và phê duyệt tổ chức | [wf02-organization-onboarding.md](wf02-organization-onboarding.md) | MOD-01 | **1** |
| WF-GEN-003 | WF03 | Tạo và kiểm duyệt sự kiện | [wf03-event-creation-review.md](wf03-event-creation-review.md) | MOD-01, MOD-02 | **1** |
| WF-GEN-004 | WF04 | Tạo địa điểm và thiết kế sơ đồ ghế | [wf04-venue-seat-map-design.md](wf04-venue-seat-map-design.md) | MOD-02, MOD-03 | **1** |
| WF-GEN-005 | WF05 | Cấu hình và mở bán vé | [wf05-sales-configuration.md](wf05-sales-configuration.md) | MOD-02, MOD-03, MOD-07 | **1** (bảng giá tĩnh: 2; giá động: 4) |
| WF-GEN-006 | WF06 | Tìm kiếm và khám phá sự kiện | [wf06-event-discovery.md](wf06-event-discovery.md) | MOD-02, MOD-11 | **1** (gợi ý AI: 5) |
| WF-GEN-007 | WF07 | Tham gia phòng chờ | [wf07-waiting-room.md](wf07-waiting-room.md) | MOD-05, MOD-16 | **2** (công bằng: 4) |
| WF-GEN-008 | WF08 | Chọn ghế thủ công | [wf08-manual-seat-selection.md](wf08-manual-seat-selection.md) | MOD-03, MOD-04 | **2** (viewer sơ đồ: 1) |
| WF-GEN-009 | WF09 | Đề xuất ghế tự động | [wf09-seat-recommendation.md](wf09-seat-recommendation.md) | MOD-06, MOD-17, MOD-18 | **3** |
| WF-GEN-010 | WF10 | Tối ưu phân bổ ghế toàn cục | [wf10-global-seat-optimization.md](wf10-global-seat-optimization.md) | MOD-06, MOD-15, MOD-17 | **3** |
| WF-GEN-011 | WF11 | Giữ ghế và giải phóng ghế | [wf11-seat-hold-release.md](wf11-seat-hold-release.md) | MOD-04 | **2** |
| WF-GEN-012 | WF12 | Tạo đơn hàng và áp dụng voucher | [wf12-order-voucher.md](wf12-order-voucher.md) | MOD-02, MOD-04, MOD-07 | **2** (lát cắt giá tĩnh + voucher cơ bản; PRC đầy đủ: 4) |
| WF-GEN-013 | WF13 | Thanh toán và phát hành vé | [wf13-payment-ticket-issuance.md](wf13-payment-ticket-issuance.md) | MOD-04, MOD-08, MOD-09 | **2** |
| WF-GEN-014 | WF14 | Thanh toán thành công khi hết hạn giữ ghế | [wf14-late-payment-after-hold-expiry.md](wf14-late-payment-after-hold-expiry.md) | MOD-04, MOD-08, MOD-12 | **2** (MOD-12: 4) |
| WF-GEN-015 | WF15 | Thanh toán thành công nhưng chưa có vé | [wf15-paid-without-ticket.md](wf15-paid-without-ticket.md) | MOD-08, MOD-09, MOD-12, MOD-20 | **2** (MOD-12: 4, MOD-20: 5) |
| WF-GEN-016 | WF16 | Hủy đơn và hoàn vé | [wf16-order-cancellation-refund.md](wf16-order-cancellation-refund.md) | MOD-04, MOD-08, MOD-09 | **2** |
| WF-GEN-017 | WF17 | Chuyển nhượng vé | [wf17-ticket-transfer.md](wf17-ticket-transfer.md) | MOD-08, MOD-09, MOD-10 | **4** |
| WF-GEN-018 | WF18 | Tặng vé | [wf18-ticket-gift.md](wf18-ticket-gift.md) | MOD-09, MOD-10 | **2** (MOD-10: 4) |
| WF-GEN-019 | WF19 | Check-in tại sự kiện | [wf19-checkin.md](wf19-checkin.md) | MOD-09 | **2** |
| WF-GEN-020 | WF20 | Xử lý vé đã được sử dụng | [wf20-used-ticket-handling.md](wf20-used-ticket-handling.md) | MOD-09, MOD-20 | **2** (MOD-20: 5) |
| WF-GEN-021 | WF21 | Thay đổi sơ đồ sau khi bán vé | [wf21-seat-map-change-after-sale.md](wf21-seat-map-change-after-sale.md) | MOD-03, MOD-12, MOD-15 | **4** (phát hiện tác động: 1) |
| WF-GEN-022 | WF22 | Tái phân bổ ghế hàng loạt | [wf22-bulk-reallocation.md](wf22-bulk-reallocation.md) | MOD-12, MOD-15, MOD-17 | **4** (dry-run MOD-19: 5) |
| WF-GEN-023 | WF23 | Hoãn hoặc hủy sự kiện | [wf23-event-postpone-cancel.md](wf23-event-postpone-cancel.md) | MOD-02, MOD-08, MOD-09, MOD-12 | **2** (chưa có vé: 1; MOD-12: 4) |
| WF-GEN-024 | WF24 | Hoàn tiền hàng loạt | [wf24-bulk-refund.md](wf24-bulk-refund.md) | MOD-08, MOD-12 | **2** (nguồn MOD-12: 4; đo 10.000: 5) |
| WF-GEN-025 | WF25 | Đối soát và thanh quyết toán | [wf25-reconciliation-settlement.md](wf25-reconciliation-settlement.md) | MOD-08, MOD-20 | **2** (MOD-20: 5) |
| WF-GEN-026 | WF26 | Phát hiện hành vi bất thường | [wf26-anomaly-detection.md](wf26-anomaly-detection.md) | MOD-11, MOD-16 | **4** (mô hình AIM: 5) |
| WF-GEN-027 | WF27 | Mô phỏng chiến lược bán vé | [wf27-sales-strategy-simulation.md](wf27-sales-strategy-simulation.md) | MOD-07, MOD-15, MOD-17, MOD-19 | **5** |
| WF-GEN-028 | WF28 | Kiểm thử tải và phục hồi sự cố | [wf28-load-test-failure-recovery.md](wf28-load-test-failure-recovery.md) | MOD-13, MOD-14 | **5** (khung kiểm thử, giám sát cơ bản: 1) |
| WF-GEN-029 | WF29 | Truy vết giao dịch và xử lý khiếu nại | [wf29-transaction-trace-complaint.md](wf29-transaction-trace-complaint.md) | MOD-12, MOD-20 (hỗ trợ: MOD-09) | **5** (hỗ trợ khách hàng: 2) |
| WF-GEN-030 | WF30 | Tổng kết và phân tích sau sự kiện | [wf30-post-event-analysis.md](wf30-post-event-analysis.md) | MOD-02, MOD-08, MOD-09, MOD-11 | **2** (khung báo cáo, dự báo: 5) |

Tổng: **30 workflow**, 30 file + [overall-flows.md](overall-flows.md).

## 4. Luồng tổng thể

[overall-flows.md](overall-flows.md) mô tả 3 luồng của đặc tả §VII bằng Mermaid, mỗi bước liên kết tới workflow chi tiết:

1. Luồng khách hàng mua vé — WF-GEN-006 → 001 → 007 → 008/009/010 → 011 → 012 → 013 → 019 (nhánh lỗi: 014, 015, 025).
2. Luồng ban tổ chức — WF-GEN-002 → 003 → 004 → 005 → 027 → 003 → 005 → (021, 023, 026, 028) → 019 → 025 → 030.
3. Luồng xử lý sự cố thay đổi chỗ ngồi — WF-GEN-022 (nguồn: 021, 023) → 024 → 025.

```mermaid
flowchart LR
    A["WF-GEN-007 Phòng chờ"] --> B["WF-GEN-008 hoặc 009 Chọn ghế"]
    B --> C["WF-GEN-011 Giữ ghế"]
    C --> D["WF-GEN-012 Đơn hàng"]
    D --> E["WF-GEN-013 Thanh toán, phát vé"]
    E --> F["WF-GEN-019 Check-in"]
    E --> G["WF-GEN-016 Hoàn vé"]
    E --> H["WF-GEN-017 Chuyển nhượng"]
    E --> I["WF-GEN-022 Sự cố, tái phân bổ"]
    I --> J["WF-GEN-024 Hoàn tiền hàng loạt"]
    J --> K["WF-GEN-025 Đối soát"]
```

## 5. Quy ước chung cho mọi workflow

- Mọi thao tác tạo hold, đơn, thanh toán, hoàn tiền gửi `Idempotency-Key`; consumer domain event idempotent theo `event_id` (`processed_events`).
- Domain event phát qua Transactional Outbox ([ADR-007](../18-decisions/ADR-007-transactional-outbox-event-log.md)); `domain_events`, `audit_logs` append-only (INV-013).
- Phê duyệt dùng engine chung MOD-01 (`approval_requests`, `approval_steps`); module nghiệp vụ giữ trạng thái chờ duyệt của đối tượng mình và phản ứng với `identity.approval.approved` / `identity.approval.rejected`.
- Thông báo do Notification Center (MOD-14) gửi khi tiêu thụ domain event; lỗi gửi không làm hỏng luồng nghiệp vụ.
- Không role nào (kể cả Admin/Super Admin) vượt invariant `INV-NNN`.

## 6. Ánh xạ từ bản trước

Bản trước (cùng ngày 20/12/2026, chưa từng baseline) dùng 14 file theo chủ đề và mã `WF-GEN-001` … `WF-GEN-132` đánh số theo khối 10. Các file đó được thay bằng file `wfNN-*.md` ở trên và sẽ bị xóa sau vòng này. **Mã cũ không còn hiệu lực**; nếu gặp trong tài liệu khác, đọc theo bảng sau.

| Mã cũ | Tên cũ (file cũ) | Mã mới bao phủ |
|---|---|---|
| WF-GEN-001 | Đăng ký và xác thực email (authentication-flow) | WF-GEN-001 |
| WF-GEN-002 | Đăng nhập (kèm MFA) và khóa tài khoản | WF-GEN-001 |
| WF-GEN-003 | Xoay vòng refresh token và phát hiện tái sử dụng | WF-GEN-001 |
| WF-GEN-004 | Tạo tổ chức và gán role có phạm vi | WF-GEN-002 |
| WF-GEN-010 | Tạo, duyệt và công bố sự kiện (event-lifecycle) | WF-GEN-003 |
| WF-GEN-011 | Mở bán, tạm dừng và đóng bán suất diễn | WF-GEN-005 |
| WF-GEN-012 | Hoãn sự kiện/suất diễn | WF-GEN-023 |
| WF-GEN-013 | Hủy sự kiện/suất diễn | WF-GEN-023 |
| WF-GEN-014 | Kết thúc sự kiện | WF-GEN-030 (đối soát cuối: WF-GEN-025) |
| WF-GEN-020 | Thiết kế và publish phiên bản sơ đồ (seat-map-flow) | WF-GEN-004 |
| WF-GEN-021 | Gắn sơ đồ cho suất diễn và sinh tồn kho ghế | WF-GEN-005 (gắn lại sau khi đã bán: WF-GEN-021) |
| WF-GEN-022 | Hiển thị sơ đồ và cập nhật trạng thái realtime | WF-GEN-008 |
| WF-GEN-030 | Đặt vé end-to-end (booking-flow) | Tách thành WF-GEN-008, 011, 012, 013; tổng thể ở overall-flows §1 |
| WF-GEN-031 | Tranh chấp giữ ghế đồng thời | WF-GEN-011 |
| WF-GEN-032 | Nhả ghế và hết hạn hold | WF-GEN-011 |
| WF-GEN-040 | Xếp hàng và cấp admission token (waiting-room-flow) | WF-GEN-007 |
| WF-GEN-041 | Lottery/presale theo Fair Access | WF-GEN-007 |
| WF-GEN-042 | Token hết hạn, rời hàng và gián đoạn | WF-GEN-007 |
| WF-GEN-050 | Gợi ý ghế cho một nhóm (seat-allocation-flow) | WF-GEN-009 |
| WF-GEN-051 | Phân bổ ghế theo lô toàn cục | WF-GEN-010 |
| WF-GEN-052 | Timeout thuật toán và fallback | WF-GEN-009, WF-GEN-010 |
| WF-GEN-060 | Tạo đơn từ hold (checkout-flow) | WF-GEN-012 |
| WF-GEN-061 | Khách hủy đơn chưa thanh toán | WF-GEN-016 |
| WF-GEN-062 | Đơn hết hạn theo hold | WF-GEN-011 |
| WF-GEN-070 | Thanh toán đơn hàng có idempotency (payment-flow) | WF-GEN-013 |
| WF-GEN-071 | Thanh toán sát hạn hold (grace period) | WF-GEN-014 |
| WF-GEN-072 | Thanh toán thành công muộn, hoàn tiền bù trừ | WF-GEN-014 |
| WF-GEN-073 | Đối soát thanh toán định kỳ | WF-GEN-025 |
| WF-GEN-080 | Phát hành vé sau thanh toán (ticket-issuance-flow) | WF-GEN-013 |
| WF-GEN-081 | Chuyển nhượng vé (tặng) | WF-GEN-018 (chuyển nhượng có phí/qua sàn: WF-GEN-017) |
| WF-GEN-082 | Phát hành lại vé (thay thế) | WF-GEN-022 (phục hồi), WF-GEN-017 (bán lại) |
| WF-GEN-090 | Check-in trực tuyến (checkin-flow) | WF-GEN-019 |
| WF-GEN-091 | Check-in offline và đồng bộ | WF-GEN-019 (quét trùng sau đồng bộ: WF-GEN-020) |
| WF-GEN-100 | Khách yêu cầu hoàn vé (refund-flow) | WF-GEN-016 |
| WF-GEN-101 | Hủy sự kiện → hoàn tiền hàng loạt và thu hồi vé | WF-GEN-023, WF-GEN-024 |
| WF-GEN-102 | Xử lý hoàn tiền và thử lại khi lỗi | WF-GEN-024 (hoàn lẻ: WF-GEN-016) |
| WF-GEN-110 | Niêm yết vé bán lại (resale-flow) | WF-GEN-017 |
| WF-GEN-111 | Mua vé bán lại: escrow và atomic swap | WF-GEN-017 |
| WF-GEN-112 | Hủy, hết hạn niêm yết và tranh chấp | WF-GEN-017 (tranh chấp, khiếu nại: WF-GEN-029) |
| WF-GEN-120 | Ghi nhận sự cố và phân tích tác động (incident-recovery-flow) | WF-GEN-022 (nguồn đổi sơ đồ: WF-GEN-021) |
| WF-GEN-121 | Lập phương án, dry-run và phê duyệt | WF-GEN-022 |
| WF-GEN-122 | Gửi đề xuất cho khách và thực thi | WF-GEN-022 |
| WF-GEN-123 | Thất bại khi thực thi và báo cáo sau sự cố | WF-GEN-022 (truy vết: WF-GEN-029) |
| WF-GEN-130 | Kịch bản → chạy có seed → so sánh (simulation-flow) | WF-GEN-027 |
| WF-GEN-131 | Dry-run phương án phục hồi | WF-GEN-022 |
| WF-GEN-132 | Benchmark trong Performance Lab | WF-GEN-028 |

**Lưu ý trùng mã:** các mã `WF-GEN-001` … `WF-GEN-004`, `WF-GEN-010` … `WF-GEN-014`, `WF-GEN-020` … `WF-GEN-022` và `WF-GEN-030` tồn tại ở cả hai bản với **nghĩa khác nhau**. Tài liệu viết sau vòng đồng bộ spec v2 chỉ dùng nghĩa mới (bảng §3).

## Liên kết

- [overall-flows.md](overall-flows.md) · [spec-v2-mapping.md](../04-requirements/spec-v2-mapping.md) · [product-specification-v2.md](../04-requirements/product-specification-v2.md)
- [business-processes.md](../03-business-analysis/business-processes.md) · [user-journeys.md](../03-business-analysis/user-journeys.md)
- [event-driven-design.md](../08-system-design/event-driven-design.md) · [consistency-strategy.md](../08-system-design/consistency-strategy.md) · [domain-model.md](../08-system-design/domain-model.md)

## Mục tiêu, biên giao dịch và nghiệm thu liên module

Mỗi hàng bổ sung cho actor, trigger, điều kiện, bước chính, nhánh lỗi, dữ liệu và cách khôi phục ở workflow liên kết. TX là giao dịch PostgreSQL cục bộ. Khi ghi sự kiện, outbox commit cùng thay đổi nguồn. Consumer có TX riêng và phải chịu được giao lại. Trường hợp kiểm thử dưới đây là tiêu chí thiết kế, chưa phải kết quả chạy.

| Luồng | Mục tiêu | Biên giao dịch | Nghiệm thu |
|---|---|---|---|
| [WF-GEN-001](wf01-account-registration.md) | Xác thực đúng người | Tạo user và token cùng TX, xác thực bằng TX riêng | Xác thực lần đầu 200, replay 400, hết hạn khi chưa dùng 410. Yêu cầu gửi lại hợp lệ 202, token thứ sáu trong 24 giờ không sinh. |
| [WF-GEN-002](wf02-organization-onboarding.md) | Giới hạn quyền quản trị tổ chức | Nộp hồ sơ và áp dụng quyết định ở hai TX ACC | Giao quyết định duyệt hai lần chỉ có một membership đúng tổ chức. Hồ sơ bị bác không cấp quyền. |
| [WF-GEN-003](wf03-event-creation-review.md) | Chỉ công bố nội dung đã duyệt | EVT khóa version khi gửi và kiểm lại khi nhận quyết định | Sửa trọng yếu buộc duyệt lại, quyết định version cũ không publish. |
| [WF-GEN-004](wf04-venue-seat-map-design.md) | Giữ nguyên sơ đồ đã phát hành | Lưu địa điểm, nháp và publish theo lệnh riêng | Tọa độ hoặc ghế không hợp lệ chặn publish. Sửa sau publish giữ nguyên version cũ. |
| [WF-GEN-005](wf05-sales-configuration.md) | Mở đúng đợt | Khóa Event, cập nhật suất và Event cùng TX | Job mở đợt lặp không nhân tồn kho, TC-EVT-115 kiểm hai suất. |
| [WF-GEN-006](wf06-event-discovery.md) | Tìm sự kiện công khai | Đọc danh mục, kiểm lại suất ở bước mua | Tài khoản khách không thấy DRAFT. Cache cũ không cho phép giữ suất đã hủy. |
| [WF-GEN-007](wf07-waiting-room.md) | Điều tiết lượt vào | Cấp entry và admit theo từng TX WRM | Hai tab cùng người không chiếm hai entry hiệu lực, token hết hạn không dùng lại. |
| [WF-GEN-008](wf08-manual-seat-selection.md) | Đặt đúng ghế đã chọn | Chọn trên UI chưa ghi tồn, BKG ghi khi giữ | Đổi trạng thái một ghế sau snapshot thì không giữ dở nhóm. |
| [WF-GEN-009](wf09-seat-recommendation.md) | Chọn nhóm ghế phù hợp | Gợi ý đọc snapshot, giữ bằng lệnh BKG riêng | Mọi ghế đúng suất, hạng và số lượng. Gợi ý cũ không vượt qua kiểm tra khi giữ. |
| [WF-GEN-010](wf10-global-seat-optimization.md) | Phân bổ không chồng lấn | Tính ngoài TX, kiểm lại và ghi qua BKG | Hai yêu cầu không có chung ghế được giữ, nhóm thất bại không giữ một phần. |
| [WF-GEN-011](wf11-seat-hold-release.md) | Giải phóng đúng hạn | Khóa hold và cập nhật tồn cùng TX | Sweeper chạy lặp không nhả ghế đã thuộc hold mới. |
| [WF-GEN-012](wf12-order-voucher.md) | Tính đúng tiền | Ghi đơn và item cùng TX, nhả voucher theo kết quả đơn | Thử checkout lặp, một đơn và một lượt giữ voucher, tổng bằng tổng final_amount. |
| [WF-GEN-013](wf13-payment-ticket-issuance.md) | Phát đủ vé sau xác nhận | PAY ghi thu, BKG chuyển đổi, TKT phát qua các TX riêng | Callback lặp chỉ một khoản thu, một vé mỗi item. Lỗi gửi thông báo không làm phát lại vé. |
| [WF-GEN-014](wf14-late-payment-after-hold-expiry.md) | Bù khoản thu muộn | BKG commit outbox trước khi PAY nhận lệnh | Giao lại sau mất ACK, một refund và không đổi chủ ghế. |
| [WF-GEN-015](wf15-paid-without-ticket.md) | Phục hồi quyền vào cửa | Kiểm tra quyết định khi phát hoặc hoàn từng item | Chạy đồng thời phát bù và đối soát, mỗi item chỉ một kết quả, đơn miễn phí không có bút toán. |
| [WF-GEN-016](wf16-order-cancellation-refund.md) | Trả đúng quyền và tiền | Hủy chưa trả trong TX BKG, sau trả theo cổng kiểm tra TKT và PAY | Kiểm cả hai thứ tự check-in và thu hồi, không chi khi thiếu bằng chứng, không trả ghế hai lần. |
| [WF-GEN-017](wf17-ticket-transfer.md) | Bảo toàn chủ vé khi chuyển | Khóa vé, kết thúc chuyển bằng TX thay quyền | Chuyển thành công chỉ chủ mới có vé hợp lệ, từ chối không đổi chủ. |
| [WF-GEN-018](wf18-ticket-gift.md) | Tặng đúng người | Đề nghị và chấp nhận là hai lệnh riêng | Hết hạn không đổi chủ. Chấp nhận lặp không tạo thêm quyền. |
| [WF-GEN-019](wf19-checkin.md) | Chỉ cho vào một lần | TKT kiểm trạng thái và ghi lượt online cùng TX | Hai cổng cùng quét online, một ACCEPTED, một REJECTED_ALREADY_CHECKED_IN. |
| [WF-GEN-020](wf20-used-ticket-handling.md) | Giải thích từ chối | Đọc lượt trước và ghi lần thử mới, không sửa log cũ | Quét lại không thay giờ và cổng lần đầu, đồng bộ offline trùng có cảnh báo. |
| [WF-GEN-021](wf21-seat-map-change-after-sale.md) | Bảo vệ quyền khi đổi bản đồ | Duyệt version mới trước khi áp dụng thay đổi | Bị bác thì giữ nguyên bản đã bán. Không đổi ghế xác nhận thiếu căn cứ theo INV-011. |
| [WF-GEN-022](wf22-bulk-reallocation.md) | Thay chỗ theo phương án | Giữ thay thế theo plan, xử lý từng offer | Dry-run hết hiệu lực phải tính lại, phản hồi lặp không phát thêm vé. |
| [WF-GEN-023](wf23-event-postpone-cancel.md) | Dừng bán và xử lý quyền lợi | EVT ghi thay đổi và outbox trước khi xử lý từng đơn | Sau hủy không có hold mới, đối soát khoản đang thu, lặp thông báo hủy không nhân batch. |
| [WF-GEN-024](wf24-bulk-refund.md) | Hoàn hàng loạt có thể tiếp tục | TX mỗi refund, ngoài TX mới gọi provider | Dừng giữa lô rồi chạy lại, chỉ chi mục chưa xong và đối soát tổng. |
| [WF-GEN-025](wf25-reconciliation-settlement.md) | Quyết toán có chứng cứ | Đối soát theo mục, duyệt tách khỏi ghi sổ | Chạy lại kỳ đã xử lý không tạo journal trùng, lệch tiền có item điều tra. |
| [WF-GEN-026](wf26-anomaly-detection.md) | Phân loại bất thường | Ghi cảnh báo tách khỏi quyết định hạn chế | Cùng tín hiệu giao lại không nhân chế tài, có lịch sử người xét. |
| [WF-GEN-027](wf27-sales-strategy-simulation.md) | So sánh chiến lược | Ghi run trong sim, chỉ đọc snapshot vận hành | Cùng seed và đầu vào cho cùng kết quả nghiệp vụ, không đổi đơn thật. |
| [WF-GEN-028](wf28-load-test-failure-recovery.md) | Đánh giá chịu tải | Tách run lab và lưu số đo theo lần chạy | Dừng khi chạm ngưỡng an toàn, ghi cấu hình và xác minh không ghi vào schema vận hành. |
| [WF-GEN-029](wf29-transaction-trace-complaint.md) | Giải quyết khiếu nại có truy vết | Replay cô lập, chỉ TX bù đã duyệt mới thay đổi nghiệp vụ | Tra cùng correlationId không đổi dữ liệu gốc. Lệnh bù lặp không nhân posting. |
| [WF-GEN-030](wf30-post-event-analysis.md) | Báo cáo kết quả đúng kỳ | Đọc dữ liệu theo mốc, ghi kết quả báo cáo riêng | Cùng kỳ và snapshot cho cùng tổng, khoản hoàn khớp sổ và xuất đúng scope. |

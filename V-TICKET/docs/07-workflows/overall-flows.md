# Luồng hoạt động tổng thể

> Ba luồng tổng thể của đặc tả v2 ([product-specification-v2.md §VII](../04-requirements/product-specification-v2.md)): khách hàng mua vé, ban tổ chức, xử lý sự cố thay đổi chỗ ngồi.
> Mỗi bước được gắn với workflow `WF-GEN-0NN` mô tả chi tiết. Sơ đồ giữ cấu trúc của đặc tả; nhãn workflow được thêm vào từng bước.
> Trạng thái: **⬜ Not Started (Planned)** — chưa có code.

## 1. Luồng khách hàng mua vé

```mermaid
flowchart TD
    A["Tìm kiếm sự kiện - WF-GEN-006"] --> B["Xem chi tiết - WF-GEN-006"] --> C["Đăng nhập - WF-GEN-001"] --> D{"Cần xếp hàng?"}
    D -- "Có" --> E["Phòng chờ - WF-GEN-007"] --> F["Kiểm tra quyền mua - WF-GEN-007"]
    D -- "Không" --> F
    F --> G{"Cách chọn ghế"}
    G -- "Thủ công" --> H["Chọn trên sơ đồ - WF-GEN-008"]
    G -- "Tự động" --> I["Nhập nhu cầu - WF-GEN-009"] --> J["Tối ưu và đề xuất ghế - WF-GEN-009, WF-GEN-010"] --> K["So sánh phương án - WF-GEN-009"]
    H --> L["Giữ ghế - WF-GEN-011"]
    K --> L
    L --> M["Tạo đơn hàng - WF-GEN-012"] --> N["Áp dụng khuyến mãi - WF-GEN-012"] --> O["Thanh toán - WF-GEN-013"] --> P{"Kết quả"}
    P -- "Thành công" --> Q["Phát hành vé - WF-GEN-013"] --> R["Nhận QR Code - WF-GEN-013"] --> S["Check-in - WF-GEN-019"]
    P -- "Thất bại" --> T{"Còn thời hạn giữ ghế?"}
    T -- "Có" --> O
    T -- "Không" --> U["Giải phóng ghế - WF-GEN-011"]
    P -- "Chưa xác định" --> V["Đối soát giao dịch - WF-GEN-014, WF-GEN-015, WF-GEN-025"]
```

| Bước | Workflow | Ghi chú |
|---|---|---|
| Tìm kiếm, xem chi tiết | [WF-GEN-006](wf06-event-discovery.md) | Guest xem được; gợi ý sự kiện của MOD-11 ở Phase 5 |
| Đăng nhập | [WF-GEN-001](wf01-account-registration.md) | Guest phải đăng nhập trước khi giữ ghế |
| Phòng chờ, kiểm tra quyền mua | [WF-GEN-007](wf07-waiting-room.md) | Admission token (MOD-05), chính sách công bằng/hạn ngạch (MOD-16); kiểm tra hành vi bất thường ở [WF-GEN-026](wf26-anomaly-detection.md) |
| Chọn thủ công | [WF-GEN-008](wf08-manual-seat-selection.md) | Sơ đồ Canvas, trạng thái ghế realtime |
| Chọn tự động, so sánh | [WF-GEN-009](wf09-seat-recommendation.md), [WF-GEN-010](wf10-global-seat-optimization.md) | MOD-06 cho một khách, MOD-15 khi gom nhiều yêu cầu, MOD-17 hạn chế ghế lẻ, MOD-18 giải thích |
| Giữ ghế, giải phóng ghế | [WF-GEN-011](wf11-seat-hold-release.md) | Hold 5 phút (300 giây), tối đa 6 vé/đơn |
| Tạo đơn, khuyến mãi | [WF-GEN-012](wf12-order-voucher.md) | Giá khóa trong hold, voucher áp dụng phía server |
| Thanh toán, phát hành vé, QR | [WF-GEN-013](wf13-payment-ticket-issuance.md) | `Idempotency-Key` bắt buộc |
| Thất bại, còn thời hạn | [WF-GEN-013](wf13-payment-ticket-issuance.md) | Thử lại trong thời hạn hold |
| Chưa xác định | [WF-GEN-014](wf14-late-payment-after-hold-expiry.md), [WF-GEN-015](wf15-paid-without-ticket.md), [WF-GEN-025](wf25-reconciliation-settlement.md) | Thanh toán sát hạn/muộn, đã trả chưa có vé, đối soát |
| Check-in | [WF-GEN-019](wf19-checkin.md), [WF-GEN-020](wf20-used-ticket-handling.md) | Vé đã dùng, quét trùng |

Sau khi có vé, khách có thể đi tiếp: [WF-GEN-016](wf16-order-cancellation-refund.md) (hủy/hoàn vé), [WF-GEN-017](wf17-ticket-transfer.md) (chuyển nhượng), [WF-GEN-018](wf18-ticket-gift.md) (tặng vé), [WF-GEN-029](wf29-transaction-trace-complaint.md) (khiếu nại).

## 2. Luồng ban tổ chức

```mermaid
flowchart TD
    A["Đăng ký tổ chức - WF-GEN-002"] --> B["Xác minh tổ chức - WF-GEN-002"] --> C["Tạo sự kiện - WF-GEN-003"] --> D["Chọn địa điểm - WF-GEN-004"] --> E["Thiết kế sơ đồ - WF-GEN-004"]
    E --> F["Cấu hình hạng vé - WF-GEN-005"] --> G["Cấu hình giá và chính sách - WF-GEN-005"] --> H["Mô phỏng sự kiện - WF-GEN-027"] --> I{"Phương án phù hợp?"}
    I -- "Chưa" --> G
    I -- "Có" --> J["Gửi kiểm duyệt - WF-GEN-003"] --> K["Phê duyệt - WF-GEN-003"] --> L["Mở bán - WF-GEN-005"] --> M["Theo dõi vận hành - WF-GEN-021, 023, 026"]
    M --> N["Tổ chức sự kiện"] --> O["Check-in - WF-GEN-019"] --> P["Đối soát doanh thu - WF-GEN-025"] --> Q["Phân tích và tổng kết - WF-GEN-030"]
```

| Bước | Workflow | Ghi chú |
|---|---|---|
| Đăng ký, xác minh tổ chức | [WF-GEN-002](wf02-organization-onboarding.md) | Phê duyệt tổ chức qua engine MOD-01 |
| Tạo sự kiện, gửi kiểm duyệt, phê duyệt | [WF-GEN-003](wf03-event-creation-review.md) | Người duyệt không thuộc tổ chức (SOD-03) |
| Chọn địa điểm, thiết kế sơ đồ | [WF-GEN-004](wf04-venue-seat-map-design.md) | Seat Map Studio trong Organizer Portal |
| Cấu hình hạng vé, giá, chính sách, mở bán | [WF-GEN-005](wf05-sales-configuration.md) | Đợt mở bán, quota, bảng giá |
| Mô phỏng sự kiện | [WF-GEN-027](wf27-sales-strategy-simulation.md) | MOD-19 thuộc Phase 5 — trước đó bước này được bỏ qua |
| Theo dõi vận hành | [WF-GEN-021](wf21-seat-map-change-after-sale.md), [WF-GEN-023](wf23-event-postpone-cancel.md), [WF-GEN-026](wf26-anomaly-detection.md), [WF-GEN-028](wf28-load-test-failure-recovery.md) | Đổi sơ đồ sau mở bán, hoãn/hủy, hành vi bất thường, diễn tập tải trước đợt bán lớn |
| Check-in | [WF-GEN-019](wf19-checkin.md) | Staff Portal |
| Đối soát doanh thu | [WF-GEN-025](wf25-reconciliation-settlement.md) | Đối soát, quyết toán có phê duyệt |
| Phân tích, tổng kết | [WF-GEN-030](wf30-post-event-analysis.md) | Báo cáo, so sánh dự báo với thực tế |

## 3. Luồng xử lý sự cố thay đổi chỗ ngồi

```mermaid
flowchart TD
    A["Phát hiện sự cố - WF-GEN-022"] --> B["Khóa khu vực ảnh hưởng - WF-GEN-022"] --> C["Xác định vé và khách hàng - WF-GEN-022"] --> D["Phân tích ghế thay thế - WF-GEN-022"]
    D --> E["Tối ưu tái phân bổ - WF-GEN-022"] --> F{"Có phương án?"}
    F -- "Không" --> G["Đề xuất hoàn tiền - WF-GEN-022"]
    F -- "Có" --> H["Phê duyệt phương án - WF-GEN-022"] --> I["Gửi khách hàng - WF-GEN-022"] --> J{"Khách hàng phản hồi"}
    J -- "Đồng ý" --> K["Đổi ghế và phát hành lại vé - WF-GEN-022"]
    J -- "Yêu cầu phương án khác" --> E
    J -- "Hoàn tiền" --> L["Xử lý hoàn tiền - WF-GEN-024"]
    G --> L
    K --> M["Đối soát kết quả - WF-GEN-025"]
    L --> M
    M --> N["Đóng sự cố - WF-GEN-022"]
```

| Bước | Workflow | Ghi chú |
|---|---|---|
| Phát hiện sự cố | [WF-GEN-022](wf22-bulk-reallocation.md); nguồn từ đổi sơ đồ: [WF-GEN-021](wf21-seat-map-change-after-sale.md); từ hoãn đổi địa điểm: [WF-GEN-023](wf23-event-postpone-cancel.md) | Incident `REPORTED → ASSESSING` |
| Khóa khu vực, xác định vé và khách | WF-GEN-022 | Ghế `BLOCKED` lý do `INCIDENT`, vé `LOCKED` nhưng vẫn hợp lệ |
| Phân tích ghế thay thế, tối ưu tái phân bổ | WF-GEN-022 | MOD-15 ghép toàn cục, MOD-17 hạn chế ghế lẻ |
| Phê duyệt phương án | WF-GEN-022 | Engine MOD-01; Organizer duyệt (gồm nâng hạng miễn phí), Accountant khi vượt ngưỡng (SOD-02) |
| Gửi khách, phản hồi, tính lại | WF-GEN-022 | Phương án đã được chấp nhận được bảo toàn; tối đa 2 vòng tính lại |
| Xử lý hoàn tiền | [WF-GEN-024](wf24-bulk-refund.md) | Một refund hoặc theo lô |
| Đối soát kết quả | [WF-GEN-025](wf25-reconciliation-settlement.md) | INV-002, INV-005 |
| Đóng sự cố | WF-GEN-022 | Báo cáo sau sự cố; lệch dữ liệu điều tra ở [WF-GEN-029](wf29-transaction-trace-complaint.md) |

**Khác biệt so với sơ đồ đặc tả (bổ sung, không mâu thuẫn):** giữa "Tối ưu tái phân bổ" và "Phê duyệt phương án", V-TICKET thêm dry-run (MOD-19) và giữ ghế thay thế ở trạng thái `RECOVERY_HOLD` để ghế không bị bán mất trong lúc chờ duyệt. Hành động mặc định khi khách không phản hồi (mặc định hoàn tiền) cũng phải nằm trong phương án đã duyệt (INV-011).

## Liên kết

[README.md](README.md) · [spec-v2-mapping.md](../04-requirements/spec-v2-mapping.md) · [user-journeys.md](../03-business-analysis/user-journeys.md) · [business-processes.md](../03-business-analysis/business-processes.md)

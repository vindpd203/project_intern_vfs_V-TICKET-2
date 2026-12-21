# User Journeys — V-TICKET 2.0

> Hành trình người dùng **TO-BE** (mong muốn) theo persona tại [user-personas.md](user-personas.md).
> Mã `J-NN` chỉ dùng nội bộ nhóm tài liệu 03-business-analysis. Điểm cảm xúc trong sơ đồ (1 = rất tệ, 5 = rất tốt)
> là **giả định thiết kế**, chưa đo trên người dùng thật. Route màn hình theo quy ước tại [docs/README.md](../README.md).

## Danh mục

| ID | Journey | Persona | Portal | Trụ cột | Phase (dạng lõi) | Workflow liên module |
|---|---|---|---|---|---|---|
| J-01 | Săn vé giờ mở bán | PER-01 | Customer Portal | Core + Distribution | 2 (công bằng: 4) | [WF-GEN-006](../07-workflows/wf06-event-discovery.md), [WF-GEN-007](../07-workflows/wf07-waiting-room.md), [WF-GEN-008](../07-workflows/wf08-manual-seat-selection.md), [WF-GEN-011](../07-workflows/wf11-seat-hold-release.md), [WF-GEN-012](../07-workflows/wf12-order-voucher.md), [WF-GEN-013](../07-workflows/wf13-payment-ticket-issuance.md) |
| J-02 | Mua vé cho nhóm 5 người ngồi liền nhau | PER-02 | Customer Portal | Optimization | 3 | [WF-GEN-009](../07-workflows/wf09-seat-recommendation.md), [WF-GEN-011](../07-workflows/wf11-seat-hold-release.md), [WF-GEN-012](../07-workflows/wf12-order-voucher.md), [WF-GEN-018](../07-workflows/wf18-ticket-gift.md) |
| J-03 | Mua vé ghế tiếp cận | PER-03 | Customer Portal | Optimization | 2 (ràng buộc SSA: 3) | [WF-GEN-008](../07-workflows/wf08-manual-seat-selection.md), [WF-GEN-009](../07-workflows/wf09-seat-recommendation.md), [WF-GEN-019](../07-workflows/wf19-checkin.md) |
| J-04 | Khách bị ảnh hưởng khi đóng khu vực ghế | PER-02, PER-03 | Customer Portal | Recovery | 4 | [WF-GEN-021](../07-workflows/wf21-seat-map-change-after-sale.md), [WF-GEN-022](../07-workflows/wf22-bulk-reallocation.md), [WF-GEN-024](../07-workflows/wf24-bulk-refund.md) |
| J-05 | Tạo, mô phỏng và mở bán sự kiện | PER-04, PER-05 | Organizer Portal, Admin Portal | Core + Simulation | 1 (mô phỏng: 5) | [WF-GEN-002](../07-workflows/wf02-organization-onboarding.md), [WF-GEN-003](../07-workflows/wf03-event-creation-review.md), [WF-GEN-004](../07-workflows/wf04-venue-seat-map-design.md), [WF-GEN-005](../07-workflows/wf05-sales-configuration.md), [WF-GEN-027](../07-workflows/wf27-sales-strategy-simulation.md) |
| J-06 | Soát vé ngày diễn | PER-06 | Staff Portal | Core | 2 | [WF-GEN-019](../07-workflows/wf19-checkin.md), [WF-GEN-020](../07-workflows/wf20-used-ticket-handling.md) |
| J-07 | Vận hành viên xử lý sự cố | PER-08 | Operations Center | Recovery | 4 | [WF-GEN-021](../07-workflows/wf21-seat-map-change-after-sale.md), [WF-GEN-022](../07-workflows/wf22-bulk-reallocation.md), [WF-GEN-023](../07-workflows/wf23-event-postpone-cancel.md), [WF-GEN-029](../07-workflows/wf29-transaction-trace-complaint.md) |
| J-08 | Kế toán duyệt hoàn tiền và đối soát | PER-07 | Finance Portal | Core | 2 | [WF-GEN-014](../07-workflows/wf14-late-payment-after-hold-expiry.md), [WF-GEN-015](../07-workflows/wf15-paid-without-ticket.md), [WF-GEN-016](../07-workflows/wf16-order-cancellation-refund.md), [WF-GEN-024](../07-workflows/wf24-bulk-refund.md), [WF-GEN-025](../07-workflows/wf25-reconciliation-settlement.md) |
| J-09 | Phân tích viên so sánh chính sách bằng mô phỏng | PER-09 | Operations Center | Simulation | 5 | [WF-GEN-027](../07-workflows/wf27-sales-strategy-simulation.md), [WF-GEN-028](../07-workflows/wf28-load-test-failure-recovery.md), [WF-GEN-030](../07-workflows/wf30-post-event-analysis.md) |

Ánh xạ đầy đủ 30 workflow `WF-GEN-001`…`WF-GEN-030` (WF01…WF30 của đặc tả v2 §VI) sang portal, journey và quy trình: [business-processes.md §1](business-processes.md#1-ba-mươi-luồng-nghiệp-vụ-theo-portal). Sáu portal và route prefix: [spec-v2-mapping.md §7](../04-requirements/spec-v2-mapping.md#7-sáu-portal-mục-viii). Phase theo [07-workflows/README.md](../07-workflows/README.md).

---|---|---|---|---|
| J-01 | Săn vé giờ mở bán | PER-01 | Core + Distribution | [waiting-room-flow](../07-workflows/wf07-waiting-room.md), [booking-flow](../07-workflows/wf11-seat-hold-release.md) |
| J-02 | Mua vé cho nhóm 5 người ngồi liền nhau | PER-02 | Optimization | [seat-allocation-flow](../07-workflows/wf09-seat-recommendation.md), [checkout-flow](../07-workflows/wf12-order-voucher.md) |
| J-03 | Mua vé ghế tiếp cận | PER-03 | Optimization | [seat-allocation-flow](../07-workflows/wf09-seat-recommendation.md) |
| J-04 | Khách bị ảnh hưởng khi đóng khu vực ghế | PER-02, PER-03 | Recovery | [incident-recovery-flow](../07-workflows/wf22-bulk-reallocation.md) |
| J-05 | Tạo, mô phỏng và mở bán sự kiện | PER-04, PER-05 | Core + Simulation | [event-lifecycle](../07-workflows/wf03-event-creation-review.md), [seat-map-flow](../07-workflows/wf04-venue-seat-map-design.md) |
| J-06 | Soát vé ngày diễn | PER-06 | Core | [checkin-flow](../07-workflows/wf19-checkin.md) |
| J-07 | Vận hành viên xử lý sự cố | PER-08 | Recovery | [incident-recovery-flow](../07-workflows/wf22-bulk-reallocation.md) |
| J-08 | Kế toán duyệt hoàn tiền và đối soát | PER-07 | Core | [refund-flow](../07-workflows/wf16-order-cancellation-refund.md) |
| J-09 | Phân tích viên so sánh chính sách bằng mô phỏng | PER-09 | Simulation | [simulation-flow](../07-workflows/wf27-sales-strategy-simulation.md) |

---

## J-01 — Săn vé giờ mở bán (PER-01)

```mermaid
journey
    title J-01 Săn vé giờ mở bán
    section Chờ mở bán
      Xem trang sự kiện và đếm ngược: 4: Huy
      Vào phòng chờ trước giờ mở: 3: Huy
    section Xếp hàng
      Nhận vị trí và thời gian chờ ước tính: 4: Huy
      Chờ được cho vào: 2: Huy
    section Chọn và giữ ghế
      Chọn 2 ghế trên sơ đồ: 4: Huy
      Giữ ghế thành công và thấy đếm ngược 5 phút: 5: Huy
    section Thanh toán
      Thanh toán mô phỏng: 3: Huy
      Nhận vé QR: 5: Huy
```

| Giai đoạn | Hành động | Touchpoint | Cảm xúc / Pain point | Cơ hội | Module |
|---|---|---|---|---|---|
| Chờ mở bán | Xem sự kiện, giá, sơ đồ tổng quan | `/events/:eventSlug` | Hồi hộp, sợ hết vé | Hiển thị rõ giờ mở bán, chính sách tối đa 6 vé/đơn | EVT, MAP |
| Xếp hàng | Vào phòng chờ, nhận vị trí | Phòng chờ `/events/:eventSlug/performances/:performanceId/queue`, WS `queue.position_updated` | Lo lắng khi không thấy tiến triển; mở nhiều tab; lỡ lượt khi rời máy | Cập nhật vị trí liên tục; một lượt/người (chống nhiều tab); lỡ lượt được đánh dấu `SKIPPED` và có thể gọi lại | WRM, FAE |
| Chọn ghế | Được cho vào bằng admission token, chọn ghế | Sơ đồ Canvas, WS `seat.status_changed` | Thất vọng nếu ghế vừa bị giữ | Ghế bị giữ đổi màu ngay; gợi ý ghế tương đương | MAP, BKG, SSA |
| Giữ ghế | Giữ 2 ghế | Thanh đếm ngược, WS `hold.expiring` | Áp lực thời gian | Đếm ngược rõ, cảnh báo trước khi hết hạn | BKG |
| Thanh toán | Thanh toán, mạng chập chờn bấm lại | `/checkout` | Sợ bị trừ tiền hai lần; sợ trừ tiền mà không có vé | `Idempotency-Key` → bấm lại trả cùng kết quả; ghế ở `PAYMENT_PENDING` không bị thu hồi trong grace period; thanh toán đến sau khi hold hết hạn được hoàn tự động (WF-GEN-014) | PAY, BKG |
| Nhận vé | Xem vé QR | `/me/tickets` | Nhẹ nhõm | Thông báo email + in-app qua Notification Center (MOD-14); nếu đã trừ tiền mà chưa có vé thì được xử lý theo WF-GEN-015 và có thể mở yêu cầu hỗ trợ `/me/support` | TKT, OPS |

## J-02 — Mua vé nhóm ngồi liền nhau (PER-02)

```mermaid
journey
    title J-02 Nhóm 5 người ngồi liền nhau
    section Tìm ghế
      Nhập số người 5 và ngân sách: 4: Minh
      Xem 3 phương án ghế liền nhau kèm lý do: 5: Minh
    section Giữ ghế
      Giữ cả 5 ghế trong một thao tác: 5: Minh
      Một ghế vừa bị người khác giữ nên phải chọn lại: 2: Minh
    section Thanh toán
      Thanh toán đơn 5 vé: 4: Minh
      Chia sẻ vé cho bạn: 4: Minh
```

| Giai đoạn | Hành động | Touchpoint | Cảm xúc / Pain point | Cơ hội | Module |
|---|---|---|---|---|---|
| Tìm ghế | Nhập số người, hạng vé, ngân sách, chế độ chọn ghế | Panel gợi ý trên `/events/:eventSlug/performances/:performanceId/seats` | Mệt khi phải dò sơ đồ thủ công | Smart allocation trả top-k phương án kèm giải thích (MOD-18) và so sánh phương án | SSA, REC, FRG |
| Giữ ghế | Giữ nguyên khối ghế | Nút "Giữ nhóm ghế" | Thất vọng nếu một ghế bị lấy | Hold nguyên tử: giữ cả nhóm hoặc không giữ ghế nào; đề xuất phương án kế tiếp | BKG, SSA |
| Thanh toán | Một đơn ≤ 6 vé, áp voucher | `/checkout` | Lo vượt ngân sách | Giá khóa tại thời điểm giữ (bảng giá tĩnh từ Phase 2), tổng tính lại ở server | PAY, PRC |
| Sau mua | Tặng vé cho thành viên nhóm (Phase 2, giao diện chính sách tối thiểu) | `/me/tickets/transfers` | Muốn mỗi người tự cầm vé | Người nhận chấp nhận → vé mới `ISSUED`, vé cũ `VOIDED`; vé `LOCKED(TRANSFER)` trong lúc chờ | TKT, RSL |

## J-03 — Mua vé ghế tiếp cận (PER-03)

```mermaid
journey
    title J-03 Khách cần hỗ trợ tiếp cận
    section Tìm ghế
      Bật bộ lọc ghế tiếp cận: 4: Cô Lan
      Chọn ghế bằng danh sách và bàn phím: 4: Cô Lan
    section Đặt vé
      Giữ vị trí xe lăn và ghế người đi kèm: 5: Cô Lan
      Thanh toán với cỡ chữ lớn: 4: Cô Lan
    section Ngày diễn
      Được hướng dẫn lối vào phù hợp: 4: Cô Lan
```

| Giai đoạn | Hành động | Touchpoint | Cảm xúc / Pain point | Cơ hội | Module |
|---|---|---|---|---|---|
| Tìm ghế | Lọc ghế tiếp cận | Chế độ danh sách thay thế canvas | Canvas khó thao tác với trình đọc màn hình | Chế độ danh sách đạt WCAG 2.1 AA | MAP, SSA |
| Giữ ghế | Giữ vị trí xe lăn + ghế đi kèm | Panel gợi ý | Sợ bị tách người đi kèm | Ràng buộc cứng accessibility + adjacency trong thuật toán | SSA, BKG |
| Ngày diễn | Check-in cổng phù hợp | Vé ghi chú cổng/lối đi | Lo không vào được | Thông tin lối đi trên vé | TKT |

## J-04 — Khách bị ảnh hưởng khi đóng khu vực ghế (PER-02, PER-03)

```mermaid
journey
    title J-04 Nhận đề nghị phục hồi
    section Nhận thông báo
      Nhận thông báo khu vực ghế bị đóng: 1: Minh
      Đọc lý do và các lựa chọn: 3: Minh
    section Quyết định
      Xem ghế thay thế vẫn liền nhau cho cả nhóm: 4: Minh
      Chấp nhận đề nghị trong thời hạn: 4: Minh
    section Hoàn tất
      Nhận vé mới, vé cũ bị vô hiệu: 4: Minh
      Hoặc chọn hoàn tiền: 3: Cô Lan
```

| Giai đoạn | Hành động | Touchpoint | Cảm xúc / Pain point | Cơ hội | Module |
|---|---|---|---|---|---|
| Nhận thông báo | Đọc thông báo sự cố | Email + in-app (Notification Center), `/me/recovery-offers` | Bực bội, mất niềm tin | Giải thích minh bạch, nêu rõ hạn phản hồi (mặc định 24h, ≥ 2h trước giờ diễn) | RCV, OPS |
| Xem đề nghị | So sánh ghế cũ – ghế mới | Sơ đồ highlight ghế mới | Sợ bị đổi xuống hạng thấp | Ghế thay thế cùng/tốt hơn hạng, giữ nhóm, giữ tiếp cận | RCV, GSO |
| Quyết định | Chấp nhận / yêu cầu phương án khác / hoàn tiền | `/me/recovery-offers/:offerId` | Áp lực thời gian | Ghế thay thế được giữ ở `RECOVERY_HOLD`; yêu cầu phương án khác quay lại bước tối ưu; hết hạn → hành động mặc định đã duyệt (hoàn tiền), không tự đổi ghế (INV-011) | RCV |
| Hoàn tất | Nhận vé mới hoặc tiền hoàn | `/me/tickets`, `/me/orders` | Nhẹ nhõm nếu xử lý nhanh | Vé cũ `VOIDED`, vé mới `ISSUED`; hoàn tiền idempotent | TKT, PAY |

## J-05 — Tạo, mô phỏng và mở bán sự kiện (PER-04, PER-05)

```mermaid
journey
    title J-05 Ban tổ chức mở bán sự kiện
    section Chuẩn bị
      Quản lý địa điểm publish sơ đồ ghế: 4: Anh Khoa
      Tạo sự kiện suất diễn hạng vé: 3: Chị Thảo
    section Mô phỏng
      Chạy mô phỏng chính sách mở bán: 4: Chị Thảo
      Điều chỉnh giá và đợt mở bán: 4: Chị Thảo
    section Duyệt và mở bán
      Gửi duyệt và chờ Admin: 2: Chị Thảo
      Mở bán và theo dõi doanh số: 5: Chị Thảo
```

| Giai đoạn | Hành động | Touchpoint | Cảm xúc / Pain point | Cơ hội | Module |
|---|---|---|---|---|---|
| Sơ đồ | Sinh khu/hàng/ghế (cả vòng cung), khai báo khu đứng, đánh dấu ghế hạn chế tầm nhìn (thuộc tính), trạng thái mặc định (bảo trì, dành riêng, không bán), publish | Seat Map Studio `/organizer/studio/...` | Tốn công vẽ lại mỗi show | Nhân bản sơ đồ, sinh ghế tự động, kiểm tra hợp lệ trước khi publish | MAP |
| Tạo sự kiện | Event, performance, tier, sales phase, khuyến mãi, policy | `/organizer/events/...` | Nhiều bước, sợ cấu hình sai | Wizard + kiểm tra hợp lệ trước khi gửi duyệt | EVT |
| Mô phỏng (Phase 5) | Chạy kịch bản có seed, xin duyệt đẩy cấu hình sang sự kiện thật | Digital Twin `/organizer/twin/...` | Không tin quyết định cảm tính | So sánh orphan rate, occupancy, doanh thu giữa chính sách; config promotion có phê duyệt | TWN, ACC |
| Duyệt | Gửi duyệt, Admin duyệt qua engine phê duyệt chung | Admin Portal `/admin/approvals` | Chờ đợi không rõ tiến độ | Hiển thị trạng thái `PENDING_REVIEW`, lý do từ chối, lịch sử phê duyệt | EVT, ACC |
| Mở bán | Mở bán theo đợt, theo dõi | `/organizer/...` dashboard | Lo hệ thống sập | Phòng chờ, dashboard thời gian thực | WRM, BKG |

## J-06 — Soát vé ngày diễn (PER-06)

```mermaid
journey
    title J-06 Soát vé tại cổng
    section Bắt đầu ca
      Đăng nhập và thấy cổng được phân công: 4: Tuấn
    section Soát vé
      Quét QR hợp lệ: 5: Tuấn
      Quét vé đã check-in và báo đỏ có lý do: 3: Tuấn
      Mạng chập chờn khi quét: 2: Tuấn
    section Kết thúc ca
      Xem số lượt check-in của cổng: 4: Tuấn
```

| Giai đoạn | Hành động | Touchpoint | Cảm xúc / Pain point | Cơ hội | Module |
|---|---|---|---|---|---|
| Bắt đầu ca | Đăng nhập, chọn cổng | `/staff/...` | Nhầm cổng/nhầm suất diễn | Chỉ hiển thị performance/gate được phân công | ACC, TKT |
| Soát vé | Quét QR | Camera điện thoại | Áp lực hàng dài | Phản hồi xanh/đỏ kèm lý do (`CHECKED_IN`, `REVOKED`, `VOIDED`, sai suất) | TKT |
| Sự cố mạng | Quét khi mất mạng hoặc QR hỏng | Staff Portal, nhập mã thủ công `/staff/scan/manual` | Không biết vé thật hay giả | Check-in bằng mã vé thủ công; ngoại lệ check-in có phê duyệt `/staff/exceptions`; chế độ offline là quyết định mở (xem PRD) | TKT |

## J-07 — Vận hành viên xử lý sự cố (PER-08)

```mermaid
journey
    title J-07 Xử lý sự cố đóng khu vực ghế
    section Phát hiện
      Nhận báo cáo khu C bị hư hỏng: 2: Long
      Tạo incident và khóa ghế khu C: 3: Long
    section Lập phương án
      Xem phân tích tác động 800 ghế: 4: Long
      Sinh và dry-run 3 phương án: 4: Long
    section Duyệt và thực thi
      Trình ban tổ chức duyệt: 3: Long, Chị Thảo
      Thực thi và gửi đề nghị cho khách: 4: Long
      Theo dõi phản hồi và báo cáo sau sự cố: 4: Long
```

| Giai đoạn | Hành động | Touchpoint | Cảm xúc / Pain point | Cơ hội | Module |
|---|---|---|---|---|---|
| Phát hiện | Tạo incident, chặn bán khu vực | `/ops/incidents` | Căng thẳng, cần hành động nhanh | Ghế `AVAILABLE` → `BLOCKED(INCIDENT)` ngay; ghế `SOLD` → `BLOCKED(INCIDENT)` nhưng vé vẫn hợp lệ | RCV, BKG |
| Phân tích | Xem đơn/nhóm/khách bị ảnh hưởng | Impact assessment | Trước đây phải truy vấn DB | Tự động gom nhóm theo đơn | RCV |
| Lập phương án | Chọn chiến lược (Minimize Cost, Maximize Satisfaction, Balanced…) | `/ops/incidents/:incidentId/plans/:planId` | Khó so sánh | Dry-run nội bộ MOD-12 / dry-run MOD-15 (Phase 4), mô phỏng MOD-19 tùy chọn từ Phase 5; bảng so sánh chỉ số | RCV, GSO, TWN |
| Duyệt | Organizer duyệt nghiệp vụ; Accountant duyệt phần tài chính khi vượt ngưỡng | Hộp phê duyệt ở Organizer Portal / Finance Portal (`approval_requests` loại `RECOVERY_PLAN`) | Chờ duyệt | SOD-02, thông báo realtime cho người duyệt | RCV, ACC |
| Thực thi | Gửi offer, theo dõi | `/ops/incidents/:incidentId/execution` | Lo sai sót hàng loạt | Thực thi idempotent theo lô, có báo cáo; khiếu nại sau xử lý truy vết qua timeline (WF-GEN-029) | RCV, TKT, PAY, TTM |

## J-08 — Kế toán duyệt hoàn tiền và đối soát (PER-07)

```mermaid
journey
    title J-08 Duyệt hoàn tiền và đối soát
    section Duyệt
      Xem hàng đợi hoàn tiền vượt ngưỡng: 3: Chị Hạnh
      Xem lịch sử đơn và duyệt: 4: Chị Hạnh
    section Hoàn tiền hàng loạt
      Theo dõi lô hoàn tiền khi hủy suất diễn: 3: Chị Hạnh
      Xử lý các giao dịch thất bại để chạy lại: 3: Chị Hạnh
    section Đối soát
      Chạy đối soát và thấy sổ cái cân bằng: 5: Chị Hạnh
```

| Giai đoạn | Hành động | Touchpoint | Cảm xúc / Pain point | Cơ hội | Module |
|---|---|---|---|---|---|
| Duyệt | Duyệt/từ chối có lý do | `/finance/refunds` | Thiếu căn cứ | Hiển thị chuỗi sự kiện của đơn, chính sách áp dụng | PAY, TTM |
| Hàng loạt | Theo dõi `refund_batches` | `/finance/refund-batches` | Sợ hoàn trùng | Refund idempotent, retry chỉ phần `FAILED` | PAY |
| Đối soát | Chạy reconciliation, thanh quyết toán cho BTC | `/finance/reconciliation`, `/finance/settlements` | Lệch số khó giải thích | Sổ cái kép, báo cáo chênh lệch (`payment.reconciliation.discrepancy_found`), settlement có phê duyệt, bù trừ có duyệt (SOD-06) | PAY, TTM |

## J-09 — Phân tích viên so sánh chính sách bằng mô phỏng (PER-09)

```mermaid
journey
    title J-09 So sánh chính sách bằng mô phỏng
    section Thiết lập
      Chọn sơ đồ và hồ sơ hành vi khách: 4: Vy
      Đặt seed và tham số chính sách: 4: Vy
    section Chạy
      Chạy mô phỏng tất định: 4: Vy
      Chạy lại cùng seed và nhận kết quả trùng khớp: 5: Vy
    section Báo cáo
      So sánh orphan rate occupancy doanh thu: 5: Vy
```

| Giai đoạn | Hành động | Touchpoint | Cảm xúc / Pain point | Cơ hội | Module |
|---|---|---|---|---|---|
| Thiết lập | Chọn kịch bản, seed | `/ops/simulation/scenarios/new` | Sợ dữ liệu lẫn dữ liệu thật | Schema `sim` tách biệt (INV-012) | TWN |
| Chạy | Discrete-event simulation | `/ops/simulation/runs/:runId` | Mô phỏng chậm | Tạm dừng/tiếp tục, tiến độ realtime | TWN, LAB |
| Báo cáo | So sánh chỉ số, xuất báo cáo | `/ops/simulation/runs/:runId/results`, `/ops/analytics/...` | Khó trình bày cho BTC | Biểu đồ so sánh, xuất báo cáo kèm seed và cấu hình qua khung báo cáo MOD-11 | TWN, LAB, AIM |

## Liên kết

- [Business Processes](business-processes.md) · [07-workflows](../07-workflows/README.md) · [overall-flows.md](../07-workflows/overall-flows.md) · [Screen Inventory](../12-ui-ux/screen-inventory.md) · [Sitemap](../12-ui-ux/sitemap.md)

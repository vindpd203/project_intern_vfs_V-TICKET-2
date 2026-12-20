# ADR-014 — Đồng bộ bộ tài liệu theo đặc tả sản phẩm v2

| Trường | Giá trị |
|---|---|
| Status | Accepted (người dùng chọn phương án "Đồng bộ toàn bộ" ngày 20/12/2026) |
| Date | 20/12/2026 |
| Nguồn | [product-specification-v2.md](../04-requirements/product-specification-v2.md) |
| Modules ảnh hưởng | Toàn bộ 20 module |
| Invariants liên quan | INV-001, INV-002, INV-009 (cập nhật theo 8 trạng thái ghế) |

## Context

Sau khi bộ tài liệu đầu tiên hoàn thành, người dùng cung cấp đặc tả v2. Đặc tả này khác bộ tài liệu hiện có ở các điểm sau:

- Đánh số lại module: ví dụ Global Seat Optimization từ M07 thành M15, Dynamic Pricing thành M07.
- Mở rộng chức năng mỗi module.
- Ghế có 8 trạng thái, sự kiện có 14 trạng thái.
- 30 luồng nghiệp vụ WF01–WF30.
- 6 portal.
- Lộ trình 5 phase thay cho MVP/P1/P2.
- 5 nhóm chức năng dùng chung nhưng vẫn giữ 20 module.

Cần đồng bộ mà không làm gãy hàng nghìn mã định danh đã tham chiếu chéo.

## Options

| Option | Advantages | Disadvantages |
|---|---|---|
| O1. Giữ mã 3 ký tự, chỉ đổi `MOD-NN` + thư mục; mở rộng chức năng trong module hiện có | Mã FEAT/BR/… không đổi, đổi số bằng script một lượt | Mã 3 ký tự `PRC` không còn gợi "Promotion" |
| O2. Đổi cả mã 3 ký tự theo tên mới | Tên mã khớp tên module | Phải đổi hàng nghìn mã, rủi ro tham chiếu sai cao |
| O3. Tạo module thứ 21+ cho Notification, Support, Approval | Ranh giới rõ | Trái đặc tả ("giữ 20 module") |

## Decision

Chọn **O1**. Chi tiết ánh xạ tại [spec-v2-mapping.md](../04-requirements/spec-v2-mapping.md):

1. Đổi `MOD-NN` và tên thư mục theo M01–M20 mới, giữ mã 3 ký tự.
2. Ghế dùng 8 trạng thái (`AVAILABLE`, `HELD`, `PAYMENT_PENDING`, `SOLD`, `BLOCKED`, `MAINTENANCE`, `RESERVED`, `RECOVERY_HOLD`); sự kiện dùng 14 trạng thái.
3. Chức năng dùng chung gắn vào module sở hữu:
   - Notification → MOD-14.
   - Support → MOD-09.
   - Reporting → MOD-11.
   - Approval engine → MOD-01.
   - Audit: ghi vào shared kernel; tra cứu ở MOD-20.
4. Quản lý khuyến mãi chuyển sang MOD-02; áp dụng khuyến mãi ở MOD-07.
5. Workflow liên module viết lại thành `WF-GEN-001..030` (= WF01–WF30).
6. Giao diện tổ chức thành 6 portal.
7. Lộ trình gồm 5 phase.

## Consequences

- Trạng thái ghế `PAYMENT_PENDING` tách khỏi `HELD`. Job hết hạn hold chỉ thu hồi ghế `HELD`; ghế `PAYMENT_PENDING` được thu hồi sau grace period (`payment.grace_seconds`).
- `RECOVERY_HOLD` là trạng thái ghế riêng. MOD-12 không còn dùng `BLOCKED/RECOVERY_RESERVED`.
- Notification có module sở hữu. Approval có engine chung, nên các module bỏ bảng phê duyệt riêng.
- Các tài liệu trích mindmap gốc phải ghi "đánh số cũ" khi dùng ký hiệu `Mxx` của mindmap.
- Chưa có code, nên không có chi phí migration dữ liệu.

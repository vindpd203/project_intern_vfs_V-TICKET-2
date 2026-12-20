# ADR-006 — Canvas 2D cho sơ đồ ghế

| Trường | Giá trị |
|---|---|
| Status | **Accepted** |
| Date | Trước 20/12/2026 (ngày ghi trong mindmap không có) |
| Deciders | Chủ dự án (ghi trong mindmap gốc) |
| Nguồn | Mindmap [v-ticket.md](../mindmap/v-ticket.md) mục "6. Tech Stack": "Canvas 2D cho sơ đồ ghế (D-006)" |
| Modules ảnh hưởng | MOD-03 (Seat Map Engine), MOD-04 (chọn ghế), MOD-19, MOD-12 (hiển thị khu bị ảnh hưởng) |
| Invariants liên quan | INV-008 (hình học bất biến theo version → cache được) |

> **Lưu ý:** bản ghi lý do gốc của D-006 **không tồn tại**; phần dưới được **dựng lại**, cần chủ dự án xác nhận.

## Context (reconstructed)

Mục tiêu nghiên cứu 50.000 ghế/sự kiện (chưa đo). Trang chọn ghế phải zoom/pan mượt, tô màu theo trạng thái cập nhật liên tục
qua WebSocket khi mở bán, và hit-test chính xác khi khách bấm chọn.

## Options

| Option | Advantages | Disadvantages |
|---|---|---|
| O1. SVG/DOM, mỗi ghế một phần tử | Dễ làm, sự kiện chuột và a11y sẵn có | 50.000 node DOM → layout/paint chậm, tốn bộ nhớ |
| O2. **Canvas 2D** | Vẽ hàng loạt nhanh, chỉ vẽ lại vùng đổi; không phụ thuộc thư viện nặng | Tự làm hit-test (spatial index), tự làm accessibility |
| O3. WebGL (PixiJS…) | Nhanh nhất với số lượng rất lớn | Phức tạp, khó debug, thừa cho 2D đơn giản |

## Decision (accepted)

O2 — Canvas 2D. Hình học tải một lần theo `seatMapVersionId` và cache dài hạn; trạng thái ghế áp từ snapshot + delta WS.

## Consequences

- Cần spatial index ở client cho hit-test — [spatial-indexing.md](../11-algorithms/spatial-indexing.md).
- **Accessibility:** Canvas không đọc được bằng screen reader → phải có chế độ chọn ghế thay thế dạng danh sách/bảng theo khu-hàng-số và hỗ trợ bàn phím (đặc tả ở [design-principles.md](../12-ui-ux/design-principles.md)). Đây là hệ quả bắt buộc, không phải tùy chọn, vì mindmap nêu nhóm "Khách cần hỗ trợ tiếp cận".
- Seat Map Studio (`/studio`) dùng cùng renderer.

## Validation needed

| Bằng chứng | Cách đo | Tiêu chí (đề xuất) |
|---|---|---|
| Render 50.000 ghế | PoC-03 trên máy/trình duyệt ghi rõ cấu hình | Đo thời gian vẽ lần đầu, FPS khi pan/zoom, thời gian áp 1.000 delta; ghi số thật |
| Hit-test chính xác | Test tự động với tọa độ biên | 0 chọn nhầm ghế |

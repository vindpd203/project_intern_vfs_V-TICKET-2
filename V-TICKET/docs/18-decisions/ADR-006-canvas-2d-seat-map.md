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

## Validation notes — Phase 3 (21/12/2026)

Rà soát thiết kế, **không** đổi Status/Decision. Chi tiết: [frontend-architecture §7](../12-ui-ux/frontend-architecture.md#7-seat-map).

| Điểm | Kết luận | Mức bằng chứng |
|---|---|---|
| Canvas 2D vs DOM/SVG/WebGL ở 100 / 1.000 / 10.000 / 50.000 ghế | Canvas 2D vẫn hợp lý; DOM/SVG không phù hợp ở 50.000 ghế trên mobile; WebGL giữ làm dự phòng | Ước lượng có giả định, **chưa đo** |
| Nút cổ chai | Vẽ (ước lượng 10–50 ms vẽ toàn bộ 50.000 ghế trên laptop, 50–250 ms trên mobile) chứ không phải hit-test (< 1 ms quét tuyến tính) → LOD + viewport culling là bắt buộc | Ước lượng, chưa đo |
| Đơn giản hóa | MVP vẽ lại vùng nhìn thấy mỗi frame có thay đổi; dirty-rect, layer offscreen, Web Worker chỉ thêm khi PoC-03 có frame p95 > 16,7 ms | Quyết định thiết kế |
| Accessibility | Chế độ danh sách theo khu → hàng → ghế đọc cùng store, chỉ dựng DOM cho một hàng | Thiết kế |
| Chặn implementation | Snapshot MOD-04 chưa ghép được với tọa độ layout MOD-03 ([WS-10](../10-api/websocket-events.md#5-điểm-chưa-thống-nhất)) | Phát hiện khi rà soát tài liệu |
| Bổ sung tiêu chí PoC-03 | Thêm: thiết bị mobile tầm trung (ghi model), thời gian parse layout + snapshot 50.000 ghế, heap đỉnh, frame time khi áp 1.000 delta/giây trong lúc pan | Đề xuất |

PoC-03 **chưa chạy**; mọi số trên là ước lượng để định hướng, không phải kết quả.

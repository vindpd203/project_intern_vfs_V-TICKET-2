# Spatial Indexing — Hit-testing và viewport culling cho 50.000 ghế

> Lý thuyết gốc cho chỉ mục không gian của sơ đồ ghế render bằng **Canvas 2D** ([ADR-006](../18-decisions/ADR-006-canvas-2d-seat-map.md)).
> Module sử dụng: [MOD-03 Seat Map Engine](../06-modules/03-seat-map-engine/README.md) (Studio + viewer khách hàng),
> [MOD-19 Event Digital Twin](../06-modules/19-event-digital-twin/README.md) (hiển thị trạng thái mô phỏng).
> Phase 1 (Seat Map Studio) và Phase 2 (sơ đồ cho khách). Áp dụng chi tiết: [MOD-03 algorithms.md §5, §9, §13](../06-modules/03-seat-map-engine/algorithms.md), [complexity-analysis.md](../06-modules/03-seat-map-engine/complexity-analysis.md), [benchmark-plan.md](../06-modules/03-seat-map-engine/benchmark-plan.md).
> Kiểm chứng tại **PoC-03 render 50k ghế**. Trạng thái: **⬜ Not Started (Planned)**.

## 1. Problem Statement

Canvas 2D không có DOM cho từng ghế, nên ứng dụng phải tự trả lời ba câu hỏi với $N$ tới **50.000 ghế** (mục tiêu):

1. **Hit-testing (point query):** con trỏ/ngón tay tại điểm màn hình $q$ trúng ghế nào? Gọi trên mỗi `pointermove` (tới ~60 lần/giây) và `click`.
2. **Viewport culling (range query):** ghế nào nằm trong khung nhìn hiện tại để vẽ? Gọi mỗi khung hình khi pan/zoom.
3. **Box selection (range query):** Venue Manager kéo vùng chọn trong Studio để gán hạng vé, khóa ghế.

Đồng thời, trạng thái ghế thay đổi liên tục qua WebSocket `seat.status_changed`; vị trí ghế **không** đổi sau khi version `PUBLISHED` (INV-008),
nên chỉ mục có thể xây một lần cho viewer khách hàng; chỉ Studio (`DRAFT`) mới cần cập nhật động.

### 1.1. Đối chiếu đặc tả v2 mục IX

| Đặc tả nêu | Lựa chọn trong tài liệu | Lý do |
|---|---|---|
| Vẽ 50.000 ghế: Canvas, **WebGL**, Viewport Culling | Canvas 2D + viewport culling + LOD (§4.5); WebGL là **phương án dự phòng** nếu PoC-03 không đạt mục tiêu khung hình | ADR-006 (Accepted) chốt Canvas 2D; chỉ mục không gian độc lập với lớp vẽ nên đổi sang WebGL không ảnh hưởng thuật toán |
| Xác định ghế khi click: **Quadtree**, Spatial Index | Uniform grid làm mặc định cho ghế kích thước gần đều; quadtree cho Studio khi mật độ rất không đều; R-tree STR cho phần tử tĩnh kích thước khác nhau (§4.4) | Grid cho point query $O(1)$ kỳ vọng, mảng phẳng ít áp lực GC; lựa chọn cuối chốt sau benchmark (OD-MAP-2) |
| Đồng bộ trạng thái ghế (WebSocket) | Viewer giữ mảng trạng thái 8 giá trị (`Uint8Array`), áp delta `seat.status_changed` theo `seq`, chỉ vẽ lại các ô lưới bẩn (dirty cells) | Tránh vẽ lại toàn bộ 50.000 ghế mỗi delta |

Khách hàng chỉ thấy 4 nhóm trạng thái (Còn trống / Đang được giữ / Đã bán / Không bán); vai trò nội bộ thấy đủ 8 trạng thái — ánh xạ nhóm là bước tô màu, không ảnh hưởng chỉ mục.
Ghế tầm nhìn hạn chế (`map_seats.view_restriction`) là thuộc tính hiển thị bằng biểu tượng/lớp phủ, không phải trạng thái.

## 2. Mô hình

- Mỗi ghế là hình chữ nhật bao (AABB) $[x_s - w/2, x_s + w/2] \times [y_s - h/2, y_s + h/2]$ trong hệ tọa độ thế giới.
- Camera là phép affine $M$ (scale $z$, translate $t$, có thể xoay); điểm màn hình $q$ đổi sang thế giới: $q_w = M^{-1} q$.
- Viewport thế giới: $V = M^{-1}(\text{khung canvas})$, mở rộng thêm lề $\epsilon$ để tránh nhấp nháy mép.
- Point query trả ghế có AABB chứa $q_w$ (nếu chồng lấn — chỉ trong Studio — chọn ghế có tâm gần nhất).
- Range query trả mọi ghế có AABB giao $V$.

Ràng buộc: thời gian truy vấn phải nhỏ so với ngân sách khung hình 16,7 ms (60 fps); bộ nhớ chỉ mục phải nhỏ so với dữ liệu ghế; build không chặn UI quá lâu
(có thể build trong Web Worker).

## 3. Baseline Algorithm — Linear scan

Duyệt toàn bộ $N$ ghế cho mỗi truy vấn: $O(N)$ time, $O(1)$ space thêm. Với 50.000 ghế, mỗi `pointermove` tốn 50.000 phép so sánh;
đơn giản và đúng tuyệt đối → dùng làm **oracle** cho kiểm thử tính đúng.

## 4. Improved Algorithms

### 4.1. Uniform grid (đề xuất mặc định cho ghế)

Chia mặt phẳng thành ô kích thước $c$ (đề xuất $c \approx 4$–$8$ lần seat pitch). Mỗi ô giữ danh sách id ghế có AABB giao ô.
Lưu dạng **CSR** (mảng `cellStart` + mảng `seatIds` liền khối, kiểu `Int32Array`) để thân thiện bộ nhớ đệm.

- Point query: ô chứa $q_w$ → kiểm tra $m$ ghế trong ô: $O(1 + m)$.
- Range query: duyệt các ô giao $V$: $O(c_V + K)$ với $c_V$ số ô, $K$ số ghế trả về.
- Phù hợp vì ghế có **kích thước đồng đều, mật độ gần đều** trong khu.

### 4.2. Quadtree

Chia đệ quy ô có hơn $B$ phần tử (bucket, ví dụ 32). Thích nghi với mật độ không đều (sân vận động có khoảng trống lớn ở sân cỏ).
Point query $O(\log N + m)$ kỳ vọng; build $O(N \log N)$; cập nhật động dễ (Studio).

### 4.3. R-tree (packed, bulk-load STR)

Phù hợp cho **đối tượng có kích thước khác nhau**: đa giác khu (section), nhãn, phần tử sân khấu.
Bulk-load Sort-Tile-Recursive $O(N \log N)$; truy vấn $O(\log_B N + K)$. Có thể dùng thư viện có sẵn — **chưa chốt thư viện**, ghi nhận tại `technical-design.md` của MOD-03.

### 4.4. Kết hợp đề xuất

| Lớp đối tượng | Chỉ mục | Lý do |
|---|---|---|
| Ghế (viewer khách hàng, version `PUBLISHED`) | Uniform grid tĩnh (CSR) | Build $O(N)$, truy vấn hằng số, không cần cập nhật |
| Ghế (Studio, version `DRAFT`) | Uniform grid có cập nhật ô (xóa/chèn $O(m)$) hoặc quadtree | Ghế bị di chuyển/xóa thường xuyên |
| Section, phần tử, nhãn | R-tree hoặc danh sách AABB (số lượng nhỏ, vài trăm) | Kích thước khác nhau |

### 4.5. Level of Detail (LOD) và vẽ theo lớp

- Zoom thấp ($z < z_1$): chỉ vẽ đa giác section tô màu theo **tỷ lệ còn trống** (tổng hợp), không vẽ ghế; hit-test trên section.
- Zoom trung bình: vẽ ghế dạng điểm/hình vuông 1 lệnh `fillRect`, gom theo màu trạng thái (batch theo `fillStyle` để giảm đổi state).
- Zoom cao: vẽ ghế đầy đủ + số ghế.
- Hai lớp canvas: **lớp tĩnh** (nền, section, sân khấu) vẽ vào offscreen canvas và cache; **lớp động** (trạng thái ghế) chỉ vẽ lại *dirty rect*.
- Sự kiện `seat.status_changed` được gom (coalesce) và áp dụng **một lần mỗi `requestAnimationFrame`**: tra ô grid của ghế đổi trạng thái → đánh dấu dirty.

```text
function onPointerMove(screenPoint):
    q = inverse(camera) * screenPoint
    if camera.zoom < Z1: return sectionIndex.pointQuery(q)
    cell = grid.cellOf(q)
    best = null
    for id in grid.seatsIn(cell):                         // CSR slice
        if aabb(id).contains(q) and (best == null or dist(center(id), q) < dist(center(best), q)):
            best = id
    return best

function renderFrame():
    applyCoalescedStatusUpdates()                         // từ WebSocket, gom theo frame
    V = inverse(camera) * canvasRect expanded by margin
    for cell in grid.cellsIntersecting(V):
        for id in grid.seatsIn(cell): if dirty(cell) or cameraChanged: drawSeat(id, styleOf(status[id]))
```

Lưu ý: một ghế có AABB giao nhiều ô sẽ xuất hiện nhiều lần trong range query — khử trùng bằng **chỉ thêm ghế vào ô chứa tâm**
và mở rộng truy vấn thêm nửa kích thước ghế.

## 5. Độ phức tạp

| Cấu trúc | Build | Point query | Range query | Update | Space |
|---|---|---|---|---|---|
| Linear scan | — | $O(N)$ | $O(N)$ | $O(1)$ | $O(1)$ |
| Uniform grid (CSR) | $O(N + C)$ | $O(1 + m)$ | $O(c_V + K)$ | $O(m)$ (bản động) | $O(N + C)$ |
| Quadtree | $O(N \log N)$ | $O(\log N + m)$ | $O(\log N + K)$ | $O(\log N)$ | $O(N)$ |
| R-tree (STR) | $O(N \log N)$ | $O(\log_B N + m)$ | $O(\log_B N + K)$ | $O(\log_B N)$ amortized | $O(N)$ |

$C$: số ô grid; $m$: số ghế trong ô/lá; $K$: số kết quả; $B$: fan-out.

## 6. Trade-offs

- Grid đơn giản, nhanh nhất cho dữ liệu đồng đều, nhưng lãng phí ô rỗng với sân vận động rộng — giảm bằng cách lưu CSR chỉ ô khác rỗng (hash ô → slice).
- Quadtree/R-tree tốn thời gian build và cấp phát đối tượng (áp lực GC trên trình duyệt) — ưu tiên mảng phẳng.
- Canvas 2D vs WebGL: ADR-006 đã chốt Canvas 2D; nếu PoC-03 không đạt mục tiêu khung hình, chỉ mục không gian vẫn giữ nguyên, chỉ thay lớp vẽ.
- Gửi tọa độ ghế xuống client dưới dạng mảng nhị phân/nén thay vì JSON từng ghế giảm băng thông và thời gian parse — thuộc thiết kế API của MOD-03.

## 7. Edge Cases

- Màn hình HiDPI (`devicePixelRatio` > 1): phải nhân tỷ lệ khi đổi tọa độ, nếu không hit-test lệch.
- Ghế xoay (hàng cong): AABB rộng hơn hình thật → hit-test hai pha: AABB rồi kiểm tra hình chữ nhật xoay.
- Chạm trên mobile: mở rộng bán kính hit (ví dụ 8 px màn hình) và chọn ghế `AVAILABLE` gần nhất.
- Cập nhật trạng thái tới trước khi chỉ mục build xong → đệm cập nhật, áp dụng sau build.
- Hai bản sơ đồ khác version (khách đang xem version cũ khi version mới publish cho suất khác): chỉ mục gắn với `seat_map_version_id`.

## 8. Benchmark Plan (PoC-03)

| Hạng mục | Thiết lập |
|---|---|
| Dataset | `fx-venue-1k`, `fx-venue-10k`, `fx-venue-25k`, `fx-venue-50k-grid`, `fx-venue-50k-arc` ([benchmark-strategy.md §3](benchmark-strategy.md#3-dataset-chuẩn)) |
| Kịch bản | (a) 10.000 point query ngẫu nhiên; (b) pan/zoom theo vết thao tác ghi sẵn 30 giây; (c) luồng 1.000 `seat.status_changed`/giây |
| Metrics | Build time, point/range query p50/p95/p99, frame time p95, số frame > 16,7 ms, heap đỉnh, độ đúng so với linear scan (100%) |
| Seeds | Điểm truy vấn ngẫu nhiên sinh từ seed set S10 |
| Môi trường | Ghi rõ trình duyệt + phiên bản, CPU, GPU, `devicePixelRatio`; laptop tầm trung làm cấu hình tham chiếu |
| Kết quả | Chưa đo |

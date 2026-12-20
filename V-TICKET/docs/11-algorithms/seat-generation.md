# Seat Generation — Sinh ghế và đánh số

> Lý thuyết gốc cho việc sinh ghế trong Seat Map Studio (Organizer Portal, route `/organizer/studio/...`). Module sử dụng: [MOD-03 Seat Map Engine](../06-modules/03-seat-map-engine/README.md) (Phase 1).
> Áp dụng chi tiết: [MOD-03 algorithms.md §2, §3, §7, §11](../06-modules/03-seat-map-engine/algorithms.md), [complexity-analysis.md](../06-modules/03-seat-map-engine/complexity-analysis.md), [benchmark-plan.md](../06-modules/03-seat-map-engine/benchmark-plan.md).
> Trạng thái: **⬜ Not Started (Planned)**. Ký hiệu chung: [algorithm-overview.md §3](algorithm-overview.md#3-ký-hiệu-dùng-chung).

## 1. Problem Statement

Venue Manager cần tạo nhanh sơ đồ tới **50.000 ghế** (mục tiêu nghiên cứu) bằng cách khai báo **khối ghế (seat block)**
thay vì đặt từng ghế: khối hàng thẳng (khán phòng, sân khấu hộp) và khối hàng cong (nhà hát hình quạt, sân vận động).
Kết quả phải là các bản ghi `map_rows`, `map_seats` của một `seat_map_version` ở trạng thái `DRAFT`, có tọa độ, nhãn hàng,
số ghế **duy nhất** và thông tin kề nhau (row segment) mà thuật toán chọn ghế dùng lại.

## 2. Mô hình toán

### 2.1. Hàng thẳng

Tham số khối: gốc $O=(x_0,y_0)$, góc xoay $\theta$, số hàng $R$, số ghế hàng $j$ là $n_j$ (hằng số hoặc tăng/giảm $\Delta n$ mỗi hàng),
khoảng cách ghế (seat pitch) $d_x$, khoảng cách hàng (row pitch) $d_y$, độ lệch hàng $o_j$ (stagger, cho phép so le nửa ghế).

Ghế thứ $i$ ($0 \le i < n_j$) của hàng $j$ trong hệ cục bộ: $\ell_{j,i} = (o_j + i\,d_x,\; j\,d_y)$.
Tọa độ thế giới: $P_{j,i} = O + \mathbf{R}(\theta)\,\ell_{j,i}$, với $\mathbf{R}(\theta)$ là ma trận quay 2×2. Hướng ghế = $\theta$.

### 2.2. Hàng cong (arc)

Tham số: tâm cung $C=(c_x,c_y)$ (thường là tâm sân khấu), bán kính hàng đầu $\rho_0$, bước bán kính $\Delta\rho$,
góc bắt đầu/kết thúc $[\varphi_s, \varphi_e]$, seat pitch $d_x$ đo theo cung.

- Bán kính hàng $j$: $\rho_j = \rho_0 + j\,\Delta\rho$.
- Số ghế tối đa: $n_j = \left\lfloor \rho_j (\varphi_e - \varphi_s) / d_x \right\rfloor + 1$ (hoặc người dùng cố định $n_j$, khi đó bước góc tính lại).
- Bước góc: $\delta_j = (\varphi_e - \varphi_s)/(n_j - 1)$; căn giữa phần dư để hai mép đối xứng.
- Ghế $i$: $\varphi_{j,i} = \varphi_s + i\,\delta_j$, $P_{j,i} = C + \rho_j(\cos\varphi_{j,i}, \sin\varphi_{j,i})$, hướng ghế quay về $C$: $\varphi_{j,i} + \pi$.

### 2.3. Ràng buộc

| Loại | Ràng buộc |
|---|---|
| Hard | Không hai ghế chồng lấn: $\lVert P_a - P_b\rVert \ge d_{\min}$ (mặc định $0{,}9\,d_x$) |
| Hard | Khóa nghiệp vụ duy nhất trong version: (`section_code`, `row_label`, `seat_number`) |
| Hard | Ghế không nằm trong đa giác phần tử cấm (sân khấu, lối đi, vật cản trong `map_elements`) — ghế vi phạm bị loại hoặc đánh dấu |
| Hard | Chỉ sửa được version `DRAFT` (INV-008: version `PUBLISHED` bất biến) |
| Soft | Hai mép khối đối xứng; số ghế giữa các hàng thay đổi đều |

## 3. Đánh số (numbering)

| Lược đồ | Quy tắc | Ví dụ hàng 10 ghế |
|---|---|---|
| Tuần tự trái→phải | $1..n$ theo $i$ tăng | 1 2 3 … 10 |
| Tuần tự phải→trái | $n..1$ | 10 9 … 1 |
| Lẻ/chẵn (odd/even) | Lẻ một bên, chẵn bên kia, tăng từ giữa ra | 9 7 5 3 1 \| 2 4 6 8 10 |
| Từ giữa ra (center-out) | Ghế gần trục giữa nhận số nhỏ | 9 7 5 3 1 2 4 6 8 10 |
| Bắt đầu tùy chỉnh / bỏ số | Số bắt đầu $s_0$, danh sách số bỏ qua (ví dụ 13) | 101 102 … |

Nhãn hàng: `A..Z`, sau đó `AA, AB, …` (cơ số 26 bijective); tùy chọn bỏ `I`, `O` để tránh nhầm với 1, 0; hoặc số `1..R`.

**Chỉ số kề nhau $i(s)$ tách biệt với số in trên ghế:** $i$ luôn tăng theo vị trí hình học, còn `seat_number` chỉ là nhãn.
Thuật toán chọn ghế chỉ dùng $i$ và row segment, không suy kề nhau từ số ghế (lược đồ lẻ/chẵn làm số ghế liền nhau cách 2).

## 4. Baseline Algorithm

Sinh tuần tự từng hàng, từng ghế; kiểm tra chồng lấn bằng so sánh mọi cặp ghế — $O(N^2)$, chấp nhận được với khối nhỏ
nhưng $N = 50.000$ cho $\approx 1{,}25 \times 10^9$ cặp.

## 5. Improved Algorithm

1. Sinh tọa độ $O(N)$ theo công thức đóng ở §2.
2. Kiểm tra chồng lấn bằng **uniform grid** kích thước ô $= d_{\min}$ ([spatial-indexing.md](spatial-indexing.md)):
   mỗi ghế chỉ so với ghế trong 9 ô lân cận ⇒ kỳ vọng $O(N)$.
3. Cắt hàng thành **row segment** tại giao điểm với phần tử lối đi/vật cản (point-in-polygon, đa giác $\le$ vài chục đỉnh).
4. Gán nhãn và số theo lược đồ; kiểm tra trùng khóa bằng hash set $O(N)$.
5. Làm tròn tọa độ về 1 chữ số thập phân (0,1 cm) **trước** khi lưu để render và hit-test ổn định giữa các nền tảng.

```text
function generateBlock(params, numbering):
    seats = []
    for j in 0 .. params.rows - 1:
        positions = params.kind == STRAIGHT ? straightRow(params, j) : arcRow(params, j)   // §2
        for each (i, P, heading) in positions:
            if insideForbiddenElement(P): continue
            seats.append({row: j, index: i, x: round1(P.x), y: round1(P.y), heading})
    grid = buildUniformGrid(seats, cellSize = params.minDistance)
    conflicts = [ (a,b) for a in seats for b in grid.neighbors(a) if dist(a,b) < params.minDistance and a.id < b.id ]
    splitRowsIntoSegments(seats, aisleElements)
    applyNumbering(seats, numbering)          // nhãn hàng + số ghế, tất định
    assertUnique(seats, key = (section, rowLabel, seatNumber))
    return {seats, conflicts}
```

## 6. Độ phức tạp

| Bước | Time | Space |
|---|---|---|
| Sinh tọa độ | $O(N)$ | $O(N)$ |
| Kiểm tra chồng lấn (grid) | $O(N)$ kỳ vọng, $O(N^2)$ xấu nhất (mọi ghế dồn vào một ô — chỉ khi tham số sai) | $O(N + \text{số ô})$ |
| Cắt row segment | $O(N \cdot E)$, $E$ = số đỉnh phần tử lối đi gần hàng | $O(N)$ |
| Đánh số + kiểm tra trùng | $O(N)$ | $O(N)$ |

## 7. Trade-offs

- **Lưu tọa độ tuyệt đối** (đề xuất) thay vì chỉ lưu tham số khối: tăng dung lượng nhưng cho phép sửa tay từng ghế; tham số khối
  vẫn được lưu để sinh lại.
- Hàng cong có $n_j$ tăng theo bán kính → tổng ghế khó đoán trước; UI phải hiển thị tổng trước khi xác nhận.
- Làm tròn 0,1 cm có thể làm hai ghế sát giới hạn $d_{\min}$ bị báo chồng lấn — kiểm tra sau khi làm tròn.

## 8. Edge Cases

- $\varphi_e - \varphi_s \ge 2\pi$ (vòng tròn kín): ghế đầu và cuối trùng nhau → bỏ ghế cuối, row segment nối vòng **không** coi là kề nhau qua điểm nối trừ khi khai báo.
- $n_j \le 0$ do $\rho_j$ quá nhỏ → bỏ hàng, cảnh báo.
- Số ghế bỏ qua làm hết dải số → báo lỗi thay vì sinh trùng.
- Nhãn hàng vượt `ZZ` → chuyển sang 3 ký tự; giới hạn độ dài nhãn theo `validations.md` của MOD-03.
- Khối chồng lên khối khác của cùng version → báo xung đột chéo khối, không tự dời.

## 8a. Hình khu vực tham số và khu đứng (đặc tả v2)

Đặc tả v2 mục IX ghép "Sinh hàng ghế vòng cung" với Geometry + Trigonometry; MOD-03 mở rộng thêm **khu vực theo hình dạng** (FEAT-MAP-027): chữ nhật, tròn, vòng cung.

| Hình (`shape`) | Tham số | Đa giác sinh ra |
|---|---|---|
| `RECT` | tâm, rộng, cao, góc xoay | 4 đỉnh, xoay quanh tâm |
| `CIRCLE` | tâm, bán kính $r$ | $n = \mathrm{clamp}(\lceil \pi / \arccos(1 - \varepsilon/r) \rceil, 8, 64)$ đỉnh, sai số dây cung $r(1-\cos(\pi/n)) \le \varepsilon$ |
| `ARC` | tâm, $r_{in}$, $r_{out}$, góc đầu/cuối | Cung ngoài + cung trong đi ngược chiều, tổng ≤ 64 đỉnh; $r_{in} = 0$ ⇒ hình quạt |

- Đa giác là đầu vào chung cho kiểm tra "ghế trong khu" (ray casting), va chạm giữa các khu và LOD; khi phải giảm đỉnh để giữ ≤ 64, sai số vượt $\varepsilon$ chỉ là cảnh báo `SHAPE_APPROXIMATED`, không phải lỗi. Độ phức tạp $O(V)$ mỗi khu. Mã giả: [MOD-03 algorithms.md §11](../06-modules/03-seat-map-engine/algorithms.md#11-hình-khu-vực-tham-số-chữ-nhật-tròn-vòng-cung).
- Khu **đứng/không số** (`map_sections.kind = STANDING`) không sinh hàng/ghế (tạo hàng trong khu đứng bị chặn, `MAP_SECTION_KIND_MISMATCH`); khu chỉ có sức chứa. Tồn kho khu đứng do MOD-04 quản lý bằng bộ đếm theo khu (`performance_zone_inventories`), không qua seat-selection.
- Trạng thái mặc định của ghế (hỏng/bảo trì, dành riêng, không bán — FEAT-MAP-032) gắn ở mức sơ đồ; khi mở bán, MOD-04 dựng `performance_seats` với trạng thái ban đầu tương ứng (`MAINTENANCE`, `RESERVED`, `BLOCKED` lý do `NOT_FOR_SALE`). Thuộc tính tầm nhìn hạn chế `view_restriction` được tính từ vật cản (MOD-03 §9) và chụp vào `performance_seats.view_restricted` — không phải trạng thái.

## 9. Benchmark Plan

| Hạng mục | Thiết lập |
|---|---|
| Dataset | `fx-venue-1k`, `fx-venue-10k`, `fx-venue-50k-grid` (hàng thẳng), `fx-venue-50k-arc` (hàng cong) — định nghĩa tại [benchmark-strategy.md §3](benchmark-strategy.md#3-dataset-chuẩn) |
| Metrics | Thời gian sinh (p50/p95), thời gian kiểm tra chồng lấn, bộ nhớ đỉnh, số xung đột phát hiện so với oracle $O(N^2)$ trên 1k–10k (phải bằng nhau) |
| Seeds | Không cần seed (thuật toán tất định); dataset nhiễu tham số dùng seed set S10 |
| Môi trường | Node.js (server) và trình duyệt (Studio) — ghi cấu hình máy theo benchmark-strategy |
| Kết quả | Chưa đo |

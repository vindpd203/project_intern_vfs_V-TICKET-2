# Algorithms — MOD-03 Seat Map Engine (MAP)

> Trạng thái: Tài liệu dự kiến (Planned) — chưa cài đặt, chưa đo. Module: [README](README.md).
> Lý thuyết dùng chung (không lặp lại ở đây): [seat-generation.md](../../11-algorithms/seat-generation.md), [spatial-indexing.md](../../11-algorithms/spatial-indexing.md), [algorithm-overview.md](../../11-algorithms/algorithm-overview.md).
> Độ phức tạp tổng hợp: [complexity-analysis.md](complexity-analysis.md). Kế hoạch đo: [benchmark-plan.md](benchmark-plan.md).

## 1. Tổng quan & ký hiệu

| Thuật toán | Bài toán | Nơi chạy | Feature |
|---|---|---|---|
| A1 Sinh hàng thẳng | Đặt n ghế đều trên đoạn thẳng | FE (preview) + BE (lưu), cùng mã | FEAT-MAP-003, 004 |
| A2 Sinh hàng cung | Đặt ghế đều trên cung tròn đồng tâm | FE + BE | FEAT-MAP-006 |
| A3 Đánh số | Gán nhãn theo scheme | FE + BE | FEAT-MAP-005 |
| A4 Collision detection | Tìm cặp đối tượng chồng lấn | BE (validate, bắt buộc) + FE (khi kéo, hỗ trợ trực quan) | FEAT-MAP-018 |
| A5 Spatial index | Hit-test, viewport culling, marquee | FE (+ BE trong A4) | FEAT-MAP-012, 013, 015 |
| A6 Undo/redo | Hoàn tác bằng lệnh nghịch đảo | FE | FEAT-MAP-017 |
| A7 Diff version | So khớp ghế theo `seat_key` | BE | FEAT-MAP-019, 025 |
| A8 Bóng khuất & lối đi | `view_restriction` (COMPUTED), `is_aisle` | BE (validate) | FEAT-MAP-009, 010 |
| A9 LOD render | Chọn mức chi tiết theo zoom | FE | FEAT-MAP-013 |
| A10 Hình khu tham số | Sinh đa giác từ RECT/CIRCLE/ARC | FE (preview) + BE (lưu), cùng mã | FEAT-MAP-027 |
| A11 Khoảng cách & góc nhìn | `distance_to_stage`, `view_angle_deg` | BE (validate/publish) | FEAT-MAP-038 |
| A12 Căn chỉnh & phân bố | Tịnh tiến tập chọn theo hộp bao | FE (tính) → BE (áp lệnh `move`) | FEAT-MAP-029 |
| A13 Viewer realtime, lọc, tìm | Áp delta trạng thái theo `seq`, lọc ngân sách/hạng, tìm theo nhãn | FE | FEAT-MAP-036, 037, 038 |

Ký hiệu: `n` số ghế của version (≤ 50.000 — mục tiêu), `m` số element/section polygon, `v` số đỉnh tối đa của polygon (≤ 64), `k` số kết quả truy vấn, `w` bề rộng ghế, `s` khoảng cách tâm ghế, `L` giới hạn undo.

Tính tất định: mọi thuật toán sinh dùng số học làm tròn 2 chữ số thập phân ở bước cuối, không dùng ngẫu nhiên → preview client và kết quả server **trùng khớp** (BR-MAP-021).

## 2. Sinh ghế hàng thẳng

**Problem.** Cho section, sinh `R` hàng, hàng `j` có `n_j = n_0 + j·Δn` ghế cách đều `s`, hàng cách nhau `d_r`, căn trái/giữa/phải, chèn khoảng lối đi `g` sau mỗi `a` ghế.

**Mô hình.** Gốc `O`, vector đơn vị dọc hàng `u`, pháp tuyến `v` (hướng xa sân khấu). Độ rộng hàng dài nhất `W = (n_max − 1)·s + ⌊(n_max − 1)/a⌋·g`.

```
p(i, j) = O + j·d_r·v + (off_j + i·s + ⌊i/a⌋·g)·u
off_j   = 0 (LEFT) | (W − W_j)/2 (CENTER) | W − W_j (RIGHT)
rotation = atan2(u.y, u.x)  (ghế quay về phía −v)
```

**Ràng buộc.** `s ≥ w > 0`, `n_j ≥ 1`, `Σ n_j + seat_count ≤ max_seats_per_version`, mọi `p` trong biên canvas (BR-MAP-005, 021, 024).

**Baseline vs cải tiến.** Baseline: người dùng đặt từng ghế (O(n) thao tác thủ công). Cải tiến: công thức đóng → O(n) tính toán, một request.

```text
function generateStraight(params):
  assert params.s >= params.w > 0
  total = sum(n0 + j*dn for j in 0..R-1)
  if seatCount + total > limit: fail MAP_SEAT_LIMIT_EXCEEDED
  seats = []
  for j in 0..R-1:
    nj = n0 + j*dn ; Wj = (nj-1)*s + floor((nj-1)/a)*g
    off = align(W, Wj)
    for i in 0..nj-1:
      p = O + j*dr*v + (off + i*s + floor(i/a)*g)*u
      if outOfBounds(p): fail MAP_OUT_OF_BOUNDS
      seats.push({row: j, sortIndex: i, x: round2(p.x), y: round2(p.y), rot})
  return seats            // nhãn gán ở A3
```

**Độ phức tạp.** Thời gian O(n), bộ nhớ O(n).

## 3. Sinh ghế vòng cung

**Problem.** Khán đài cong quanh tâm `C` (thường là tâm sân khấu), góc `[θs, θe]`, `φ = θe − θs` (radian, `0 < φ ≤ 2π`), hàng `j` bán kính `r_j = r_0 + j·Δr`.

**Mô hình (mode `FIXED_SPACING`, mặc định).**

```
δ_j  = 2·asin(s / (2·r_j))            // bước góc để DÂY CUNG giữa hai ghế = s (không phải độ dài cung)
n_j  = ⌊φ / δ_j⌋ + 1        nếu φ < 2π
n_j  = ⌊2π / δ_j⌋, δ_j = 2π / n_j     nếu φ = 2π  (vòng kín, ghế đầu ≠ ghế cuối — EC-MAP-008)
θ_ij = θs + (φ − (n_j − 1)·δ_j)/2 + i·δ_j      // căn giữa phần dư
p_ij = C + r_j·(cos θ_ij, sin θ_ij)
rotation_ij = θ_ij + π  (quay mặt về tâm)
```

Dùng dây cung thay vì độ dài cung vì va chạm đo bằng khoảng cách Euclid; với `r ≫ s` hai đại lượng gần bằng nhau, với `r` nhỏ dùng cung sẽ làm ghế chồng nhau. Điều kiện tồn tại: `s ≤ 2·r_j` (ngược lại `asin` không xác định → 422, EC-MAP-009).

**Mode `FIXED_COUNT`.** `n` cố định: `δ_j = φ/(n − 1)`; kiểm tra `2·r_j·sin(δ_j/2) ≥ w`, vi phạm → 422.

```text
function generateArc(params):
  for j in 0..R-1:
    r = r0 + j*dr
    if s > 2*r: fail MAP_INVALID_GEOMETRY
    d = 2*asin(s/(2*r))
    if phi >= 2*PI: n = floor(2*PI/d); d = 2*PI/n
    else:           n = floor(phi/d) + 1
    start = thetaS + (phi - (n-1)*d)/2
    for i in 0..n-1:
      t = start + i*d
      emit seat(row j, sortIndex i, C + r*(cos t, sin t), rot = t + PI)
```

Thứ tự `sortIndex` theo chiều kim đồng hồ khi nhìn từ sân khấu để "trái→phải" nhất quán cho A3 và MOD-06. Độ phức tạp O(n) thời gian và bộ nhớ.

## 4. Collision detection

**Problem.** Tìm mọi cặp vi phạm: ghế–ghế (`‖p_a − p_b‖ < w + gap`), ghế ∈ element (STAGE/AISLE/OBSTACLE), tâm ghế ∉ section, section SEATED giao nhau (BR-MAP-006, 007).

**Mô hình.** Ghế = đường tròn bán kính `w/2` (xấp xỉ bảo thủ; ghế WHEELCHAIR dùng hình chữ nhật xoay → SAT). Element/section = polygon ≤ 64 đỉnh (hoặc polyline có bề rộng → polygon bao).

**Baseline.** So mọi cặp ghế: `n(n−1)/2` phép so — với n = 50.000 là ≈ 1,25·10⁹ (chỉ dùng làm mốc so sánh trong benchmark).

**Cải tiến — lưới đều (broad-phase) + narrow-phase.**

```text
function validateSeats(seats, d = w + gap):
  cell = d                                // ghế hợp lệ không thể chồng ghế cách > 1 ô
  grid = HashMap<(cx,cy), list>
  for s in seats: grid[floor(s.x/cell), floor(s.y/cell)].push(s)
  violations = []
  for each (cx,cy), list in grid:
    for neighbor cell (dx,dy) in {(0,0),(1,0),(0,1),(1,1),(1,-1)}:   // nửa lân cận → mỗi cặp xét 1 lần
      for a in list, b in grid[cx+dx, cy+dy] (a<b nếu cùng ô):
        if dist2(a,b) < d*d: violations.push(SEAT_OVERLAP(a,b))
        if violations.size >= MAX_REPORT: return truncated   // chặn bùng nổ khi dữ liệu xấu
  return violations

function validateElements(seats, polygons):
  for poly in polygons:
    for s in grid.query(aabb(poly) expanded by w/2):
      if circleIntersectsPolygon(s, poly): SEAT_ON_ELEMENT
  for each section: for s in its seats: if !pointInPolygon(s, section.polygon): SEAT_OUTSIDE_SECTION
  for pairs of SEATED sections with overlapping AABB: if polygonsIntersect: SECTION_OVERLAP
```

`MAX_REPORT` đề xuất 1.000 vi phạm (báo cáo "và N vi phạm khác"). `pointInPolygon` = ray casting O(v); `polygonsIntersect` = kiểm tra cạnh cắt cạnh O(v²) (m nhỏ nên đủ), polygon lõm được hỗ trợ vì không dùng SAT cho section.

**Độ phức tạp.** Ghế–ghế: O(n) kỳ vọng khi mật độ mỗi ô bị chặn (đúng với layout hợp lệ: ≤ ~4 ghế/ô); xấu nhất O(n²) khi nhiều ghế trùng một điểm — được chặn bởi `MAX_REPORT` và `seat_map.validate_timeout_ms`. Ghế–element: O(Σ_e (k_e · v)). Bộ nhớ O(n).

**Kiểm tra trực tiếp khi kéo (client, Phase 1).** Chỉ kiểm các đối tượng đang kéo (`q`) với lưới tĩnh của phần còn lại: O(q) kỳ vọng mỗi frame.

## 5. Spatial index

**Problem.** Ba truy vấn lặp lại: hit-test điểm (click/hover), truy vấn hình chữ nhật (viewport culling mỗi frame, marquee), lân cận (snap). Dữ liệu: viewer — tĩnh (PUBLISHED); editor — có cập nhật.

| Cấu trúc | Build | Query rect | Point | Cập nhật | Phù hợp |
|---|---|---|---|---|---|
| Duyệt tuyến tính (baseline) | O(1) | O(n) | O(n) | O(1) | n nhỏ |
| Uniform grid (ô = c) | O(n) | O(ô phủ + k) | O(1) kỳ vọng | O(1) | Ghế kích thước gần đều — **mặc định đề xuất** |
| Quadtree | O(n log n) | O(log n + k) | O(log n) | O(log n) | Mật độ rất không đều |
| R-tree đóng gói STR | O(n log n) | O(log_B n + k) | O(log_B n) | Kém (cần rebuild) | Viewer tĩnh, phần tử kích thước khác nhau |

Chi tiết lý thuyết và tham số: [spatial-indexing.md](../../11-algorithms/spatial-indexing.md).

```text
// Viewport culling mỗi frame (viewer)
visibleRect = inverse(viewMatrix) * canvasRect
if zoom < LOD_SECTION: drawSections(); return          // A9
seats = index.queryRect(visibleRect expanded by w)
for s in seats: drawSeat(s, status[s.key], overlay[s.key])

// Hit-test
function hitTest(screenPt):
  p = inverse(viewMatrix) * screenPt
  for s in index.queryRect(square(p, w/2)): if dist(p, s) <= w/2: return s
  return null
```

Kích thước ô lưới đề xuất `c = 2·w` cho viewer (cân bằng số ô phủ và số ứng viên); `c = w + gap` cho validate (A4). Lựa chọn cuối cùng (grid vs R-tree) chốt sau benchmark (OD-MAP-2).

## 6. Undo/Redo command stack

**Problem.** Hoàn tác tới `L = 100` thao tác (BR-MAP-016) trên layout tới 50.000 ghế mà không chụp toàn bộ trạng thái; đồng bộ với server theo revision.

**Mô hình.** Mỗi `Command` có `apply(state)`, `invert(): Command`, `ids` và tùy chọn `merge(next)`. Hai stack giới hạn `U` (undo), `R` (redo).

```text
on execute(cmd):
  cmd.apply(store); send(cmd, baseRevision)              // API-MAP-006
  if U.top && U.top.merge(cmd) within 500ms: U.top = merged   // gộp chuỗi move khi kéo
  else: U.push(cmd); if U.size > L: U.dropBottom()
  R.clear()

on undo():
  cmd = U.pop(); inv = cmd.invert()
  inv.apply(store); send(inv, baseRevision)              // server chỉ thấy lệnh mới
  R.push(cmd)

on redo():
  cmd = R.pop(); cmd.apply(store); send(cmd, baseRevision); U.push(cmd)

on server 409 (MAP_REVISION_CONFLICT): U.clear(); R.clear(); reloadDraft()
```

Lệnh nghịch đảo phải mang **đủ dữ liệu cũ**: `delete` lưu toàn bộ đối tượng (kể cả `seat_key`) để `invert = create` khôi phục đúng `seat_key` (BR-MAP-012); `move(dx,dy)` → `move(−dx,−dy)`; `rotate(θ, pivot)` → `rotate(−θ, pivot)`; batch → Composite đảo thứ tự con.

**Độ phức tạp.** execute/undo/redo O(|cmd|); bộ nhớ O(Σ|cmd|) ≤ L × `max_batch_ops` đối tượng (trường hợp xấu: lưu các lệnh delete lớn — được giới hạn bởi BR-MAP-016).

## 7. Đánh số ghế

Đầu vào: ghế của phạm vi sắp theo `(row.sort_order, sort_index)` (trái→phải nhìn từ sân khấu). Dãy số khả dụng `N = start, start+1, …` bỏ các giá trị trong `skipNumbers` (Set → O(1) kiểm tra).

| Scheme | Quy tắc | Ví dụ 10 ghế, start = 1 |
|---|---|---|
| `ASC_LTR` | Ghế thứ i nhận phần tử thứ i của N | 1 2 3 … 10 |
| `ASC_RTL` | Đảo chiều | 10 9 … 1 |
| `ODD_EVEN_CENTER` | Nửa trái `⌈n/2⌉` ghế nhận số lẻ tăng dần từ giữa ra ngoài; nửa phải nhận số chẵn tăng dần từ giữa ra ngoài | 9 7 5 3 1 2 4 6 8 10 |
| `CONTINUOUS` | Bộ đếm tiếp nối qua các hàng của phạm vi | Hàng A: 1–10, hàng B: 11–20 |
| `CUSTOM` | Danh sách nhãn do người dùng cung cấp, độ dài = số ghế | — |

`display_label = prefix + row_label + "-" + seat_number`. Sau khi gán, kiểm tra trùng bằng HashSet theo `(row, number)` và `(section, display_label)` → O(n). Đánh số lại chỉ đổi nhãn, **không** đổi `seat_key`.

## 8. Diff version (A7)

```text
function diff(base, target):          // theo seat_key
  B = Map(seat_key -> seat) of base
  for t in target.seats:
    b = B.remove(t.key)
    if !b: added.push(t.key)
    else:
      if dist(b,t) > 0.01: moved.push(...)
      if b.label != t.label: relabeled.push(...)
      if b.category != t.category or b.seatType != t.seatType or b.defaultStatus != t.defaultStatus
         or b.priceZone != t.priceZone or b.companionGroup != t.companionGroup: attributeChanged.push(...)
  removed = keys remaining in B
```

O(n_base + n_target) thời gian và bộ nhớ. Đánh giá tác động (FEAT-MAP-025) = diff ∩ trạng thái MOD-04 theo `seat_key`: `affected = removed ∪ moved ∪ relabeled ∪ attributeChanged(category, priceZone, defaultStatus)`; có phần tử ở `HELD`, `PAYMENT_PENDING`, `SOLD` hoặc `RECOVERY_HOLD` → `RECOVERY_REQUIRED`, chỉ có `AVAILABLE`/`BLOCKED`/`MAINTENANCE`/`RESERVED` → `REBIND_ALLOWED` (BR-MAP-013). `sellable` cũ được thay bằng `defaultStatus` (cột `sellable` chỉ còn là cột generated).

## 9. Bóng khuất, lối đi, LOD (A8, A9)

| Bài toán | Cách làm | Độ phức tạp |
|---|---|---|
| `view_restriction` (COMPUTED; thay `is_obstructed_view` — Deprecated (ADR-014)) | Với mỗi ghế, đoạn `seat → tâm STAGE primary`; cắt OBSTACLE `blocks_view` → `OBSTRUCTED`; tâm ghế nằm trong `RESTRICTED_VIEW_ZONE` → `PARTIAL` (giá trị cao hơn thắng). Loại nhanh bằng khoảng góc của obstacle nhìn từ tâm sân khấu; ghế `view_restriction_source=MANUAL` bỏ qua | O(n·m_o·v), m_o nhỏ (thường < 50) |
| `is_aisle` | Ghế kề nhau theo `sort_index` trong hàng có khoảng cách > `s + ε`, có `row.breaks`, hoặc đoạn nối cắt AISLE → đánh dấu cả hai | O(n + Σ cắt) |
| LOD | `zoom < z1`: polygon section + màu category; `z1 ≤ zoom < z2`: chấm ghế không nhãn; `zoom ≥ z2`: ghế + nhãn + biểu tượng. Lớp tĩnh vẽ vào offscreen canvas theo tile, lớp trạng thái vẽ đè | O(k) mỗi frame, k = số ghế trong viewport |

Ngưỡng `z1`, `z2` xác định trong PoC-03 dựa trên số ghế hiển thị tối đa mỗi frame.

## 10. Edge cases thuật toán

| Trường hợp | Xử lý | Liên kết |
|---|---|---|
| `s > 2r` ở hàng cung | 422, không sinh | EC-MAP-009 |
| Vòng kín 360° | `n = ⌊2π/δ⌋`, phân bố lại `δ = 2π/n` | EC-MAP-008 |
| Nhiều ghế trùng một tọa độ (file import lỗi) | Grid ô nặng → chặn bởi `MAX_REPORT`/timeout | EC-MAP-018 |
| Polygon tự cắt | Bị từ chối ở validation đầu vào | [validations.md](validations.md) |
| Sai số float sau xoay nhiều lần | Lưu tọa độ tuyệt đối làm tròn 2 chữ số; xoay tính từ tọa độ gốc của lệnh, không cộng dồn | BR-MAP-021 |
| Undo sau khi người khác sửa | Xóa stack, tải lại | EC-MAP-001 |
| Hình tròn/cung bán kính quá nhỏ so với bề rộng ghế | Đa giác vẫn sinh được nhưng sinh hàng ghế bên trong sẽ lỗi A2 → 422 ở bước sinh ghế | EC-MAP-032 |
| Không có STAGE primary | `distance_to_stage`, `view_angle_deg` = null; viewer ẩn hai trường | BR-MAP-041 |
| Tìm kiếm khớp nhiều ghế | Khớp chính xác ưu tiên; tiền tố trả danh sách gợi ý | EC-MAP-031 |
| Delta WS lệch `seq` | Bỏ áp dụng, tải lại snapshot | EC-MAP-026 |

## 11. Hình khu vực tham số (chữ nhật, tròn, vòng cung)

**Problem.** Sinh đa giác `polygon` (dùng cho mọi phép hình học: chứa ghế, va chạm section, LOD) từ `shape_params` của khu `RECT`/`CIRCLE`/`ARC` (FEAT-MAP-027, BR-MAP-027) với tối đa `V = 64` đỉnh và sai số dây cung `ε` (đề xuất 1 unit).

**Mô hình.**

```
RECT  {x,y,width,height,rotation}: 4 đỉnh = R(rotation)·góc ± (width/2, height/2) + tâm
CIRCLE {cx,cy,r}: chia đều N đỉnh, N = clamp(⌈π / acos(1 − ε/r)⌉, 8, 64)
       // sai số dây cung (sagitta) của một cạnh = r·(1 − cos(π/N)) ≤ ε
ARC {cx,cy,innerR,outerR,startAngle,endAngle}, φ = endAngle − startAngle:
       cung ngoài N_o đỉnh, cung trong N_i đỉnh (đi ngược chiều), N_o + N_i ≤ 64
       N_o = clamp(⌈(φ/2π)·π / acos(1 − ε/outerR)⌉ + 1, 2, 64 − N_i)
       innerR = 0 → cung trong suy biến thành 1 đỉnh tại tâm (hình quạt)
```

```text
function tessellate(shape, p, eps = 1, V = 64):
  switch shape:
    RECT:   return rotate(rectCorners(p), p.rotation, center(p))
    CIRCLE: assert p.r > 0
            n = clamp(ceil(PI / acos(1 - min(eps, p.r)/p.r)), 8, V)
            return [ (p.cx + p.r*cos(2*PI*i/n), p.cy + p.r*sin(2*PI*i/n)) for i in 0..n-1 ]
    ARC:    assert 0 <= p.innerR < p.outerR and 0 < phi <= 2*PI
            no = arcPoints(p.outerR, phi, eps); ni = p.innerR > 0 ? arcPoints(p.innerR, phi, eps) : 1
            scale down no, ni proportionally while no + ni > V
            outer = points on outerR from startAngle to endAngle (no points)
            inner = p.innerR > 0 ? points on innerR from endAngle to startAngle (ni points) : [center]
            return round2(outer ++ inner)
```

Khi phải giảm số đỉnh để giữ `≤ 64`, sai số thực tế lớn hơn `ε` và được báo cảnh báo `SHAPE_APPROXIMATED` trong báo cáo validate (không phải lỗi). `φ = 2π` với `innerR > 0` tạo vành khuyên — biểu diễn bằng đa giác có một cạnh nối trùng (seam), chấp nhận vì phép "điểm trong đa giác" vẫn đúng với ray casting.

**Độ phức tạp.** O(V) thời gian và bộ nhớ mỗi khu; toàn sơ đồ O(m·V).

## 12. Khoảng cách tới sân khấu và góc nhìn ước tính

**Problem.** Với mỗi ghế, tính `distance_to_stage` và `view_angle_deg` (FEAT-MAP-038, BR-MAP-041) từ STAGE primary để viewer hiển thị và MOD-18 dùng lại.

**Mô hình.** STAGE primary là đa giác `S` (v đỉnh), tâm `c_S`, trục chính `a` = pháp tuyến của cạnh sân khấu hướng về khán phòng (mặc định: vector từ `c_S` tới trọng tâm các section SEATED; người dùng có thể đặt `frontAngle` cho STAGE).

```
distance(p) = 0                                   nếu p ∈ S
            = min_{cạnh e ∈ S} dist(p, e)         ngược lại   (đơn vị tọa độ)
distance_m  = distance · unitToMeter               (1 unit = 1 cm → /100, OD-MAP-10)
view_angle  = acos( clamp( (p − c_S)·a / (‖p − c_S‖·‖a‖), −1, 1 ) ) · 180/π   ∈ [0°, 180°]
```

`view_angle = 0°` là chính diện; `90°` là ngang sân khấu; `> 90°` là phía sau sân khấu (sân khấu trung tâm). Lưu `distance_to_stage` theo đơn vị tọa độ (2 chữ số), viewer đổi sang mét khi hiển thị.

```text
function computeViewMetrics(seats, stage):
  if stage == null: for s in seats: s.distance = null; s.angle = null; return
  a = stage.frontAxis ?? normalize(centroid(seatedSections) - stage.center)
  for s in seats:
    s.distance = pointInPolygon(s, stage.polygon) ? 0 : min(distPointSegment(s, e) for e in edges(stage.polygon))
    d = s - stage.center
    s.angle = |d| == 0 ? 0 : deg(acos(clamp(dot(d, a)/(|d|*|a|), -1, 1)))
    round2(s.distance); round2(s.angle)
```

**Baseline vs cải tiến.** Baseline: tính ở client mỗi lần mở thẻ ghế — mỗi module (viewer, MOD-18, bộ lọc) tự tính, có thể lệch nhau. Cải tiến: tính một lần khi validate/publish, lưu cột dẫn xuất — một nguồn sự thật, chi phí O(n·v) chỉ trả một lần cho mỗi version.

**Độ phức tạp.** O(n·v), v ≤ 64; bộ nhớ O(1) thêm mỗi ghế (2 cột). Đo ở BM-11.

## 13. Viewer: áp delta trạng thái, lọc và tìm ghế

**Problem.** Customer Seat Viewer (FEAT-MAP-036, 037, 038) nhận snapshot trạng thái 8 giá trị từ MOD-04 rồi delta WS `seat.status_changed` liên tục khi mở bán; khách lọc theo ngân sách/hạng và tìm ghế theo mã. Phải cập nhật mà không vẽ lại toàn bộ 50.000 ghế.

**Mô hình.**

```
idx: HashMap<seat_key, i>            // dựng một lần từ layout, i = chỉ số trong mảng cột
status: Uint8Array(n)                // mã 0..7 cho 8 trạng thái
price: Float64Array(n)               // giá tham khảo theo vùng giá/hạng (MOD-07); NaN = chưa có giá
filterMask: Uint8Array(n)            // 1 = khớp bộ lọc
labelIdx: HashMap<normalize(display_label), i>; prefix: mảng nhãn đã sắp để tìm tiền tố bằng nhị phân
dirtyCells: Set<cellId>              // ô lưới spatial index cần vẽ lại
```

```text
on snapshot(statuses, seq0): status = fill(statuses); lastSeq = seq0; markAllDirty()

on delta(evt):                               // { seq, changes: [{seatKey, status}] }
  if evt.seq <= lastSeq: return              // trùng, bỏ qua
  if evt.seq != lastSeq + 1: markStale(); reloadSnapshot(); return
  for c in evt.changes:
    i = idx[c.seatKey]; status[i] = code(c.status)
    dirtyCells.add(cellOf(i))
    if selected.has(i) and status[i] != AVAILABLE and !heldByMe(i): deselect(i); toast()
  lastSeq = evt.seq; requestAnimationFrame(redrawDirty)

function applyFilter(budgetMin, budgetMax, tiers):
  for i in 0..n-1:
    filterMask[i] = (price[i] in [budgetMin, budgetMax]) and (tiers.empty or tierOf(i) in tiers)
  markAllDirty()

function search(q):
  k = normalize(q)                           // bỏ khoảng trắng, đổi hoa, chuẩn hóa dấu gạch
  if labelIdx.has(k): return [labelIdx[k]]
  return prefixRange(prefix, k).take(10)     // gợi ý
```

Màu theo `audience`: chế độ khách ánh xạ `status[i]` qua bảng gộp 4 nhóm (BR-MAP-039), chế độ nội bộ dùng đủ 8. Ghế ngoài bộ lọc vẽ mờ, không ẩn (giữ ngữ cảnh). Chọn ghế kiểm `status[i] = AVAILABLE`, `price[i]` có giá và số ghế đã chọn `< order.max_tickets` (BR-MAP-040); MOD-04 vẫn kiểm tra lại khi giữ ghế.

**Baseline vs cải tiến.** Baseline: mỗi delta vẽ lại toàn bộ canvas (O(n) mỗi sự kiện) và lọc bằng duyệt đối tượng JS. Cải tiến: áp delta O(1)/ghế, vẽ lại chỉ các ô bẩn trong viewport (gộp theo frame), lọc trên mảng định kiểu O(n) chỉ khi đổi bộ lọc, tìm chính xác O(1).

**Độ phức tạp.** Delta O(c) với c số ghế trong sự kiện; vẽ lại O(k_dirty) mỗi frame; lọc O(n); tìm chính xác O(1) kỳ vọng, tiền tố O(log n + r). Bộ nhớ O(n) (vài byte/ghế cho mảng định kiểu). Đo ở BM-10.

## 14. Căn chỉnh và phân bố đều (A12)

**Problem.** `align` và `distribute` cho tập chọn `q` section/element (FEAT-MAP-029).

```text
function align(objs, mode, anchor = null):
  B = anchor ? bbox(anchor) : unionBBox(objs)
  for o in objs (bỏ qua o.isLocked → lỗi MAP_OBJECT_LOCKED cho cả lệnh):
    b = bbox(o)
    dx = mode in {LEFT, CENTER_H, RIGHT} ? target(B, b, mode) : 0
    dy = mode in {TOP, CENTER_V, BOTTOM} ? target(B, b, mode) : 0
    ops.push(move(o.id, dx, dy))
  return composite(ops)                     // một lệnh, một revision

function distribute(objs, axis):            // cần ≥ 3 đối tượng
  sort objs by bbox min on axis
  gap = (span(unionBBox) − Σ size(o)) / (q − 1)
  cursor = first.min
  for o in objs: ops.push(move(o.id, cursor − bbox(o).min on axis)); cursor += size(o) + gap
  return composite(ops)
```

Tính ở client, gửi composite `move` để server áp tất định (làm tròn 2 chữ số, BR-MAP-021). Độ phức tạp O(q log q) (sắp xếp) và O(q) bộ nhớ.


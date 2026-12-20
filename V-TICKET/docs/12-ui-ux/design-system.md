# Design System — V-TICKET 2.0 (đề xuất)

> **Trạng thái: Proposal** — chưa có thư viện component, chưa có Figma, chưa có code. Token và component dưới đây là đề xuất để các module dùng chung tên gọi; giá trị có thể đổi khi làm wireframe và kiểm thử khả năng tiếp cận thật.
> Nguyên tắc nền: [design-principles.md](design-principles.md) (DP-01..DP-11). Stack frontend theo mindmap: React + TypeScript, Canvas 2D cho sơ đồ ghế ([ADR-006](../18-decisions/ADR-006-canvas-2d-seat-map.md)), TanStack Query, Zustand, Zod. Chưa chọn thư viện UI nền (headless) — xem §7.
> Tỉ lệ tương phản trong file được tính bằng công thức WCAG 2.1 trên mã màu đề xuất; **chưa** kiểm chứng trên thiết bị thật.

## 1. Cấu trúc token

Token đặt tên theo 3 tầng: `primitive` (giá trị thô) → `semantic` (ý nghĩa) → `component` (dùng trong component). Module chỉ được dùng tầng semantic/component, không dùng mã màu trực tiếp.

```
color.primitive.blue.600 = #0072B2
color.semantic.info.fg   = color.primitive.blue.700
color.seat.available.border = color.primitive.gray.700
```

## 2. Màu

### 2.1. Màu ngữ nghĩa (giao diện chung)

| Token | Giá trị | Tương phản trên nền trắng | Dùng cho |
|---|---|---|---|
| `color.text.primary` | `#1A1A1A` | 17.40:1 | Văn bản chính |
| `color.text.secondary` | `#4A4A4A` | 8.86:1 | Văn bản phụ, nhãn |
| `color.text.disabled` | `#8A8A8A` | 3.45:1 | Chỉ cho thành phần vô hiệu hóa (được miễn 1.4.3) |
| `color.border.default` | `#C8C8C8` | — | Viền trang trí (không mang thông tin) |
| `color.border.strong` | `#4A4A4A` | 8.86:1 | Viền input, viền ghế |
| `color.surface.base` | `#FFFFFF` | — | Nền trang |
| `color.surface.canvas` | `#F5F5F2` | — | Nền vùng sơ đồ ghế |
| `color.surface.sim` | `#EEF3F8` (đề xuất) | — | Nền khung Simulation Studio / Performance Lab (DP-10) |
| `color.success.fg` | `#00734F` | 5.89:1 | "Đã giữ ghế", "HỢP LỆ", thanh toán thành công |
| `color.warning.fg` | `#8A5A00` | 5.93:1 | Countdown ≤ 60 giây, dữ liệu cũ, cảnh báo |
| `color.danger.fg` | `#B3261E` | 6.54:1 | Lỗi, hết hạn, "VÉ ĐÃ BỊ THU HỒI" |
| `color.info.fg` | `#005A8C` | 7.39:1 | Thông tin, link |
| `color.brand.primary` | `#0072B2` | 5.19:1 | Nút chính, focus ring |
| `color.focus.ring` | `#0072B2`, 2 px + offset 2 px | ≥ 3:1 với nền trắng và canvas | Mọi phần tử focus được |

Màu trạng thái **luôn đi kèm biểu tượng + chữ** (DP-05), ví dụ `StatusBadge` hiển thị "✓ Đã thanh toán" chứ không chỉ chấm xanh.

### 2.2. Bảng màu trạng thái ghế (seat-status palette)

Nguồn trạng thái: `performance_seats.status` — **8 trạng thái** chuẩn ([spec-v2-mapping §3.1](../04-requirements/spec-v2-mapping.md#31-ghế-theo-suất-diễn-performance_seatsstatus--8-trạng-thái), [domain-model §3](../08-system-design/domain-model.md)), chỉ do MOD-04 cung cấp qua snapshot + WS `seat.status_changed` có `seq`. Ký hiệu khớp bảng màu viewer của MOD-03 ([MOD-03 ui-ux](../06-modules/03-seat-map-engine/ui-ux.md)). Thiết kế theo hai trục để người mù màu vẫn phân biệt được:

1. **Còn chọn được hay không** → phân biệt bằng **độ sáng + hoa văn/biểu tượng** (không dựa vào sắc độ).
2. **Hạng vé** (chỉ với ghế còn trống) → màu theo §2.3 **kèm chữ cái hạng** khi zoom đủ lớn và legend có nhãn.

#### 2.2.1. Chế độ nội bộ — đủ 8 trạng thái

Dùng cho Organizer, Venue Manager, Staff (theo scope được phân công), Operator, Admin/Super Admin (chỉ đọc) — BR-MAP-039.

| Trạng thái (`performance_seats.status`) | Fill | Viền | Hoa văn / biểu tượng (bắt buộc) | Nhãn đọc màn hình / tooltip |
|---|---|---|---|---|
| `AVAILABLE` | Màu hạng vé (§2.3) | `#4A4A4A` 1.5 px (8.11:1 trên canvas) | Chữ cái hạng (A, B, C…) khi bán kính ≥ 10 px | "Khu B, hàng F, ghế 12 — hạng VIP — 1.500.000 ₫ — còn trống" |
| `HELD` | `#E3DDD3` (xám ấm) | `#7A6E5D` 1 px (4.56:1) | Chấm tròn giữa ghế | "… — đang được giữ (hold khách hoặc batch phân bổ)" |
| `PAYMENT_PENDING` | `#E3DDD3` | `#7A6E5D` 1 px | Biểu tượng đồng hồ | "… — đang thanh toán" |
| `SOLD` | `#5C5C5C` (xám đậm, đặc) | không | Không hoa văn (nền đặc là tín hiệu) | "… — đã bán" |
| `BLOCKED` | `#A8A8A8` | không | Gạch chéo × (`#1A1A1A`, 7.32:1 trên fill) | "… — khóa: <lý do>" (`PRODUCTION`, `INCIDENT`, `QUOTA`, `NOT_FOR_SALE`, `WITHHELD_AFTER_REFUND`) |
| `MAINTENANCE` | `#A8A8A8` | không | Biểu tượng cờ lê | "… — bảo trì, không bán" |
| `RESERVED` | `#FFFFFF` | `#4A4A4A` 2 px | Ngôi sao ★ | "… — để dành (vé mời/nhà tài trợ/nội bộ)" |
| `RECOVERY_HOLD` | `#FFFFFF` | `#005A8C` 2 px **đứt nét** (6.77:1) | Biểu tượng khiên | "… — giữ cho phương án phục hồi <mã sự cố>" |

#### 2.2.2. Chế độ khách — 4 nhóm (quyết định D15)

Guest/Customer **không** thấy trạng thái nội bộ: viewer gộp 8 trạng thái thành 4 nhóm theo BR-MAP-039 (OD-MAP-11 đã chấp nhận), server MOD-04 không trả lý do khóa cho khách.

| Nhóm hiển thị cho khách | Gồm trạng thái | Fill | Hoa văn / biểu tượng | Nhãn |
|---|---|---|---|---|
| Còn trống | `AVAILABLE` | Màu hạng vé | Chữ cái hạng | "… — còn trống" |
| Đang được giữ | `HELD`, `PAYMENT_PENDING` | `#E3DDD3`, viền `#7A6E5D` | Chấm tròn | "… — đang được giữ, có thể trống lại" |
| Đã bán | `SOLD` | `#5C5C5C` | Nền đặc, thu nhỏ 80% | "… — đã bán" |
| Không mở bán | `BLOCKED`, `MAINTENANCE`, `RESERVED`, `RECOVERY_HOLD` | `#A8A8A8` | Gạch chéo × | "… — không mở bán" (không nêu lý do) |

Đã thống nhất (vòng 2, UI-OD-30): legend SCR-BKG-001 ([MOD-04 ui-ux](../06-modules/04-booking-engine/ui-ux.md)) xếp `RECOVERY_HOLD` vào "Không mở bán" theo BR-MAP-039 (least privilege: không để khách suy ra ghế đang giữ cho phục hồi).

#### 2.2.3. Lớp phủ và thuộc tính (không phải trạng thái)

| Lớp | Nguồn dữ liệu | Hiển thị | Nhãn |
|---|---|---|---|
| Ghế đang chọn (selection cục bộ) | Zustand selection | Viền `#1A1A1A` 3 px (vòng đôi) + dấu ✓ | "… — bạn đang chọn" |
| Ghế của bạn (hold của chính khách) | Hold của người xem | Fill `#1A1A1A` + ✓ trắng | "… — bạn đang giữ, còn 03:12" |
| Tầm nhìn hạn chế | Thuộc tính `map_seats.view_restriction` ∈ {`PARTIAL`, `OBSTRUCTED`} (D3; snapshot `performance_seats.view_restricted`) — **không** phải trạng thái | Viền đứt + ký hiệu "!" nhỏ; ghế vẫn bán được | "… — tầm nhìn bị che một phần" |
| Ghế xe lăn / người đi kèm / dễ tiếp cận | Loại ghế `WHEELCHAIR`, `COMPANION`, `EASY_ACCESS` (MOD-03) | Biểu tượng ISO 7001 thay chữ cái hạng; màu theo trạng thái | "… — ghế dành cho xe lăn" |
| Ghế gợi ý | Kết quả MOD-06 SSA, MOD-15 GSO, MOD-18 REC | Vòng ngoài `#0072B2` 3 px, nhấp nháy 1 lần (tắt khi reduced-motion) + số thứ tự phương án | "Phương án 1 — ghế …" |
| Ghế cũ trong offer phục hồi | MOD-12 (SCR-RCV-008) | Fill `#DEDEDE`, viền `#B3261E`, gạch chéo đỏ + chữ "Cũ" | "Ghế cũ — khu vực bị đóng" |
| Ghế thay thế đề xuất | MOD-12 | Màu hạng vé, viền `#00734F` 3 px + chữ "Mới" (không dùng ★ để tránh nhầm `RESERVED`) | "Ghế mới đề xuất" |
| Rủi ro phân mảnh | MOD-17 FRG | Thang sequential §2.4 + sọc cho mức HIGH | "Rủi ro ghế lẻ: cao" |

Quy tắc:

- **Không bao giờ** truyền đạt trạng thái chỉ bằng màu; mỗi dòng trên có ít nhất một ký hiệu/hoa văn khác biệt (WCAG 1.4.1). `HELD` và `PAYMENT_PENDING` cùng fill nên phân biệt bằng biểu tượng (chấm vs đồng hồ).
- Ghế không chọn được là thành phần vô hiệu hóa nên được miễn yêu cầu tương phản 1.4.11 (ví dụ fill `#A8A8A8` chỉ 2.18:1 trên canvas); vẫn cần biểu tượng và nhãn.
- Chế độ "tương phản cao" (`prefers-contrast: more` hoặc tùy chọn ở SCR-ACC-018): fill ghế trống chuyển trắng, chỉ dùng chữ cái hạng + viền đen 2 px.
- Tên trạng thái cũ `OBSTRUCTED` (lý do khóa) và `RECOVERY_RESERVED` **không** còn dùng (D16): tầm nhìn là thuộc tính, ghế giữ cho phục hồi là trạng thái `RECOVERY_HOLD`.

### 2.3. Màu hạng vé (categorical)

Đặc tả v2 đặt mục tiêu cấu hình **8 hạng vé** mỗi sự kiện ([spec-v2-mapping §8](../04-requirements/spec-v2-mapping.md#8-mục-tiêu-quy-mô-bổ-sung) — mục tiêu, chưa đo). Bảng có 8 màu: 7 màu Okabe-Ito (bỏ màu đen để không trùng ghế "của bạn") + `#882255`. Hạng thứ 9 trở đi (nếu MOD-02 cho phép) dùng màu lặp lại + chữ cái hạng bắt buộc.

| Thứ tự | Token | Giá trị | Tương phản với `#1A1A1A` (chữ cái hạng) | Ghi chú |
|---|---|---|---|---|
| 1 | `color.tier.1` | `#0072B2` | 3.36:1 | Dùng chữ cái hạng màu trắng (5.19:1) |
| 2 | `color.tier.2` | `#E69F00` | 7.73:1 | |
| 3 | `color.tier.3` | `#009E73` | 5.09:1 | |
| 4 | `color.tier.4` | `#CC79A7` | 5.69:1 | |
| 5 | `color.tier.5` | `#56B4E9` | 7.54:1 | |
| 6 | `color.tier.6` | `#D55E00` | 4.50:1 | |
| 7 | `color.tier.7` | `#F0E442` | 13.16:1 | |
| 8 | `color.tier.8` | `#882255` | 1.99:1 | Dùng chữ cái hạng màu trắng (8.73:1) |

Legend (`SeatLegend`) luôn ghi tên hạng + khoảng giá; Canvas có bảng thay thế liệt kê khu/hạng cho trình đọc màn hình (đã quy định ở SCR-MAP-009, MOD-02 UI).

### 2.4. Màu dữ liệu (heatmap, biểu đồ)

| Loại | Đề xuất | Dùng tại |
|---|---|---|
| Sequential (mật độ bán, rủi ro phân mảnh) | Thang `viridis` 5 bậc | SCR-MAP-008, SCR-FRG-002, heatmap mô phỏng SCR-TWN-004 |
| Diverging (chênh lệch so với baseline) | Xanh dương ↔ cam (Okabe-Ito), trung tâm xám | SCR-TWN-006, SCR-LAB-007 |
| Mức rủi ro HIGH | Thêm hoa văn sọc (đã quy định ở MOD-17) | SCR-FRG-002 |

## 3. Typography

| Token | Giá trị đề xuất | Ghi chú |
|---|---|---|
| `font.family.sans` | `"Be Vietnam Pro", "Segoe UI", Roboto, system-ui, sans-serif` | Font thiết kế cho dấu tiếng Việt, tránh dấu chồng bị cắt |
| `font.family.mono` | `"JetBrains Mono", Consolas, monospace` | Mã đơn, mã vé, `traceId`, ID kỹ thuật ở Ops |
| `font.feature.numeric` | `font-variant-numeric: tabular-nums` | Bắt buộc cho countdown, tiền, số thứ tự hàng đợi (không nhảy bề rộng) |
| `font.size.xs / sm / md / lg / xl / 2xl / 3xl` | 12 / 14 / 16 / 20 / 24 / 32 / 40 px | Thân văn bản tối thiểu 16 px trên mobile |
| `font.lineHeight.body` | 1.5 | Dấu tiếng Việt cần khoảng dòng rộng |
| `font.weight.regular / medium / bold` | 400 / 500 / 700 | |
| Số thứ tự hàng đợi | `3xl` bold, ≥ 32 px | SCR-WRM-001 |
| Kết quả quét vé | ≥ 40 px bold, chữ hoa | SCR-TKT-005 |

## 4. Spacing, layout, elevation

| Nhóm | Token | Giá trị |
|---|---|---|
| Spacing (bội số 4 px) | `space.0..10` | 0, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64 |
| Radius | `radius.sm / md / lg / full` | 4 / 8 / 12 / 9999 px |
| Breakpoint | `bp.sm / md / lg / xl` | 360 / 768 / 1024 / 1280 px |
| Lưới | Customer/Staff: 4 cột (mobile) → 12 cột (≥ 1024); Organizer/Ops/Admin: tối ưu ≥ 1280 px | Theo module: "Customer/Staff mobile-first ≥ 360 px; Organizer/Ops/Admin desktop ≥ 1280 px" (MOD-09) |
| Đích chạm | `size.touch.min` | 44 px (nút), ghế ≥ 24 px sau zoom |
| Elevation | `elevation.0..3` | phẳng, card, dropdown, modal |
| Z-index | `z.base 0`, `z.sticky 100` (thanh countdown), `z.dropdown 200`, `z.toast 300`, `z.modal 400`, `z.critical 500` (modal hết hạn hold, màn hình kết quả quét) | Countdown hiển thị lại trong header của mọi modal khi đang có hold (DP-01) |
| Motion | `motion.fast 150ms`, `motion.base 300ms`; tắt khi `prefers-reduced-motion` | |

## 5. Trạng thái chung (dùng cho mọi màn hình)

| Trạng thái | Quy ước | Component |
|---|---|---|
| Loading | Skeleton đúng hình dạng nội dung; không spinner toàn trang trừ khi chờ thanh toán | `Skeleton`, `InlineSpinner` |
| Empty | Câu nói **vì sao trống + việc nên làm** ("Bạn chưa có vé nào cho sự kiện sắp tới" + nút "Khám phá sự kiện") | `EmptyState` |
| Error | Customer: thông điệp tiếng Việt + hành động; nội bộ: thêm `code` problem+json và `traceId` có nút sao chép | `ErrorState`, `ProblemDetails` |
| Mất kết nối realtime | Banner không chặn, nói rõ dữ liệu có thể cũ, khóa hành động phụ thuộc trạng thái | `ConnectionBanner` |
| Không có quyền (403) | Trang dùng chung "Bạn không có quyền truy cập trang này" + role hiện tại + link về portal mặc định | `ForbiddenState` |
| Không tìm thấy (404) | Trang dùng chung, gợi ý tìm kiếm | `NotFoundState` |
| Tải cao (429/503) | Đếm ngược tự thử lại theo `Retry-After` | `RetryCountdown` |
| Dữ liệu cũ | Nhãn "Dữ liệu cũ — cập nhật lúc hh:mm:ss" | `AsOfLabel` |
| Mô phỏng | Dải nhãn cố định "MÔ PHỎNG" ở `/ops/simulation`, `/ops/lab`, `/organizer/twin`, `/admin/simulation`, `/finance/simulation` | `SimulationBanner` |
| Tính năng chưa mở theo phase | "Tính năng chưa mở trong giai đoạn này" + link về trang mặc định (guard G0, [navigation.md §4](navigation.md#4-route-guard-và-redirect)) | `FeatureUnavailableState` |
| Bảo trì | Banner đếm ngược trước cửa sổ bảo trì; trang `/maintenance` khi đang bảo trì (SCR-OPS-013) — hiển thị trên cả 6 portal | `MaintenanceBanner` |
| Chỉ đọc | Nhãn "Chế độ chỉ đọc" đầu trang; nút ghi bị **ẩn** | `ReadOnlyBanner` |

## 6. Danh mục component (inventory)

Tên component dùng PascalCase. Cột "Tên đang dùng trong module" ghi lại tên mà `ui-ux.md` của module đã dùng để khi hiện thực thống nhất về một component.

### 6.1. Component đặc thù ticketing

| Component | Mục đích | Hành vi bắt buộc | Tên đang dùng trong module | Màn hình chính |
|---|---|---|---|---|
| `SeatCanvas` | Lớp render Canvas 2D thuần: vẽ ghế, zoom/pan, hit-test, culling theo viewport | Render ≥ mục tiêu 50.000 ghế (PoC-03 chưa thực hiện); hit-test qua spatial index; không DOM mỗi ghế | `SeatMapCanvas` (MOD-03/04), `SimSeatHeatmapCanvas` (MOD-19) là biến thể dựng trên `SeatCanvas` | SCR-MAP-002, SCR-MAP-009, SCR-BKG-001 |
| `SeatListAlternative` | Chế độ danh sách thay thế Canvas cho bàn phím/trình đọc màn hình (khu → hàng → ghế) | Đồng bộ selection hai chiều với `SeatCanvas` | (mô tả trong SCR-MAP-009) | SCR-BKG-001, SCR-RCV-008 |
| `SeatLegend` | Chú giải trạng thái + hạng vé | Hai chế độ: khách (4 nhóm, §2.2.2) và nội bộ (8 trạng thái, §2.2.1); bộ lọc "Chỉ ghế tiếp cận" | `SeatLegend` | SCR-BKG-001, SCR-MAP-007, SCR-BKG-007 |
| `SeatTooltip` | Thông tin ghế khi hover/focus/tap | Khu, hàng, số ghế, hạng, giá, tiếp cận, khuất tầm nhìn | (tooltip trong SCR-MAP-009) | Mọi sơ đồ |
| `CountdownTimer` | Đếm ngược theo giờ server | `role="timer"`, tabular-nums, ngưỡng cảnh báo cấu hình được, `aria-live` chỉ ở mốc | `CountdownTimer`, `Countdown`, `HoldCountdownBar` (biến thể thanh toàn cục) | SCR-BKG-005, SCR-WRM-002, SCR-GSO-001, SCR-RCV-008 |
| `HoldCountdownBar` | Thanh countdown hold toàn cục + modal hết hạn + xung đột tab | Dùng `CountdownTimer`; BroadcastChannel; giữ selection khi hết hạn | `HoldCountdownBar`, `HoldExpiredModal`, `TabConflictModal` | SCR-BKG-005 |
| `QueuePosition` | Số thứ tự, số người phía trước, ETA dạng khoảng, tiến độ | Không thanh tiến độ giả; đọc màn hình tối đa 1 lần/30 giây | `QueueStatusCard`, `ProgressBar`, `EtaBadge` | SCR-WRM-001 |
| `PriceBreakdown` | Giá từng ghế, giảm giá, phí, tổng (server) | Hiển thị "tạm tính" khi chưa có hold; thay đổi tổng đọc qua `aria-live` | `PriceSummary`, `TierPriceTable` | SCR-BKG-002, SCR-PRC-007, SCR-PAY-002 |
| `RecommendationCard` | Một phương án ghế gợi ý + lý do ngắn | Điểm theo 6 tiêu chí, nút "Vì sao?", nút "Giữ các ghế này" | (thẻ phương án SCR-SSA-001, SCR-REC-001) | SCR-SSA-001, SCR-REC-001, SCR-GSO-001 |
| `ExplanationDrawer` | Giải thích chi tiết một phương án | Liệt kê đóng góp từng tiêu chí, đánh đổi, ràng buộc cứng đã thỏa | (SCR-REC-002) | SCR-REC-002 |
| `ConnectionBanner` | Trạng thái WebSocket | Không chặn; khóa hành động phụ thuộc trạng thái | `ConnectionBanner` | SCR-BKG-001, SCR-WRM-001 |
| `QrTicket` | QR động của vé | Nút tăng độ sáng, làm mới theo chu kỳ, hiển thị mã dự phòng | `QrCode` | SCR-TKT-002 |
| `ScanResultScreen` | Kết quả quét toàn màn hình cho Staff | Màu + biểu tượng ✓/✗ + chữ ≥ 40 px + âm thanh + rung; tự sẵn sàng sau 1,5 s | (SCR-TKT-005) | SCR-TKT-005 |
| `OfferComparison` | So sánh ghế cũ/ghế mới trong offer phục hồi | Mô tả bằng văn bản "Khu A, hàng F, ghế 12–15"; countdown hạn; nêu hành động mặc định | (SCR-RCV-008) | SCR-RCV-008 |
| `ImpactSummary` | Phạm vi tác động của hành động hàng loạt | Số vé, số đơn, số khách, tổng tiền | `IncidentImpactPanel`, `InventorySummary` | SCR-RCV-003, SCR-BKG-008 |

### 6.2. Component quy trình & phê duyệt

| Component | Mục đích | Hành vi bắt buộc | Tên đang dùng | Màn hình chính |
|---|---|---|---|---|
| `StatusBadge` | Hiển thị trạng thái aggregate (đơn, vé, hold, refund, run…) | Biểu tượng + chữ tiếng Việt; ánh xạ từ trạng thái chuẩn trong [domain-model](../08-system-design/domain-model.md) | `StatusBadge`, `RunStatusChip` | Hầu hết màn hình danh sách |
| `ApprovalPanel` | Khối "Gửi duyệt / trạng thái duyệt" trên trang đối tượng (subject detail) của module | Hiện `approval_request_id`, cấp hiện tại, người đề xuất, người duyệt yêu cầu; nút "Mở trong hộp phê duyệt"; ẩn nút "Duyệt" nếu người xem là người đề xuất (SOD-01/02/06, BR-ACC-053) | `DecisionForm`, `ApproveDialog` | SCR-RCV-005, SCR-RCV-006, SCR-PAY-006, SCR-TTM-007, SCR-EVT-011, SCR-EVT-015, SCR-EVT-026, SCR-PRC-006, SCR-MAP-016 |
| `ReasonDialog` | Xác nhận hành động rủi ro cao | Nhập lý do 10..500 ký tự, nêu phạm vi tác động, có thể yêu cầu `incidentId` | `ConfirmDialog`, `LockDialog`, `EmergencyPauseDialog`, `ForceResetDialog`, `CancelDialog` | SCR-BKG-008, SCR-EVT-014, SCR-ACC-015 |
| `Stepper` | Wizard nhiều bước | Lưu nháp, cho quay lại | `Stepper` | SCR-TWN-002, SCR-EVT-004 |
| `ChecklistPanel` | Danh sách điều kiện trước khi nộp/publish | Mục lỗi click → nhảy tới vị trí | `ChecklistPanel` | SCR-EVT-004, SCR-MAP-004 |
| `VersionTimeline` | Lịch sử phiên bản/thay đổi | Phiên bản PUBLISHED đánh dấu bất biến (INV-008) | `VersionHistory`, `VersionTimeline`, `ActivityTimeline` | SCR-MAP-005, SCR-EVT-007 |
| `DiffView` | So sánh hai phiên bản/trạng thái | Chỉ đọc | `DiffPanel`, `ConfigDiffView` | SCR-MAP-005, SCR-TTM-003 |

### 6.3. Component dữ liệu & khung

| Component | Mục đích | Hành vi bắt buộc | Tên đang dùng |
|---|---|---|---|
| `DataTable` | Bảng dữ liệu nội bộ | Cursor pagination `?cursor=&limit=`, sort, cột ẩn/hiện, PII che mặc định, xuất CSV khi có quyền | `DataTable`, `ReviewQueueTable`, `AlertTable`, `RunTable`, `ScenarioTable`, `DatasetTable`, `PerformanceTable` |
| `FilterBar` | Bộ lọc đồng bộ với query string | Giữ bộ lọc trong URL để deep link | `FilterBar`, `StatusFilter`, `SearchInput` |
| `KpiTile` | Chỉ số đơn | Giá trị + đơn vị + `asOf` + xu hướng (mũi tên kèm chữ) | `KpiTile`, `KpiTiles`, `MetricTile`, `KpiSummary` |
| `TimeSeriesChart` | Biểu đồ theo thời gian | Bảng dữ liệu thay thế cho trình đọc màn hình | `SalesChart`, `QueueLengthChart`, `OverlayCharts` |
| `AsOfLabel` | Thời điểm dữ liệu | Nhãn "Dữ liệu cũ" khi quá ngưỡng | `AsOfLabel` |
| `SimulationBanner` | Dải nhãn môi trường mô phỏng/lab | Cố định đầu trang, không đóng được | (mới) |
| `SeedBadge` | Seed + dataset + cấu hình của run | Sao chép được để tái lập | `SeedBadge`, `ReproducibilityCard` |
| `PortalShell` | Khung chung của 6 portal: header, điều hướng, vùng nội dung | Biến thể mobile-first (Customer, Staff) và desktop (Organizer, Finance, Ops, Admin) — [navigation.md §1](navigation.md#1-khung-điều-hướng-portalshell) | (mới) |
| `PortalSwitcher` | Chuyển giữa các portal mà tài khoản được dùng | Chỉ liệt kê portal theo role assignment hiệu lực; chấm phụ khi portal khác có yêu cầu chờ duyệt — [navigation.md §5](navigation.md#5-người-dùng-nhiều-role--chuyển-portal-và-ngữ-cảnh) | (mới) |
| `ContextSwitcher` | Đổi tổ chức hoạt động trong portal theo scope tổ chức | Xóa cache TanStack Query của scope cũ khi đổi | (mới) |
| Form primitives | `TextField`, `PasswordField`, `PhoneField`, `OtpInput`, `Select`, `MultiSelect`, `Checkbox`, `DateTimePicker`, `MoneyInput` | Label luôn hiển thị, lỗi liên kết `aria-describedby`, focus vào lỗi đầu tiên; validate bằng Zod dùng chung schema với API | Đã dùng ở MOD-01, MOD-02 |

### 6.4. Component chức năng dùng chung (đặc tả v2 mục V)

Các nhóm chức năng dùng chung có module sở hữu riêng ([spec-v2-mapping §4](../04-requirements/spec-v2-mapping.md#4-chức-năng-dùng-chung-mục-v-của-đặc-tả)); component dưới đây dùng **giống nhau ở mọi portal**, cấu hình theo portal bằng props (bộ lọc loại, cột, hành động được phép).

| Component | Nhóm (module sở hữu) | Mục đích | Hành vi bắt buộc | Tên đang dùng trong module | Màn hình |
|---|---|---|---|---|---|
| `ApprovalInbox` | Approval Workflow (MOD-01) | Hộp phê duyệt theo portal | Tab "Chờ tôi duyệt" / "Yêu cầu của tôi" / "Lịch sử"; lọc `subjectType`; badge cập nhật qua WS `approval.inbox_updated`, mất kết nối → refetch 60 giây | `ApprovalInbox` | SCR-ACC-027 (Admin), SCR-ACC-028 (Finance), SCR-ACC-029 (Organizer), SCR-ACC-030 (Ops) |
| `ApprovalCard` | MOD-01 | Một yêu cầu trong danh sách | Loại, tiêu đề, số tiền / số khách bị ảnh hưởng, hạn, cấp hiện tại; nhãn "Rủi ro cao" với `REFUND_BATCH`, `SETTLEMENT`, `SEAT_MAP_CHANGE` | `ApprovalCard` | SCR-ACC-027..030 |
| `StepTimeline` | MOD-01 | Các cấp duyệt và người quyết định | Cấp 1, cấp 2, người quyết định, thời điểm, lý do | `StepTimeline` | SCR-ACC-027..030, `ApprovalPanel` |
| `DecisionDialog` | MOD-01 | Duyệt / từ chối | Lý do bắt buộc khi từ chối; step-up OTP với loại `ROLE_ASSIGNMENT`; nút tắt kèm tooltip khi người xem là người tạo yêu cầu hoặc đã quyết định cấp trước; 409 người khác vừa quyết định → tải lại | `DecisionDialog` | SCR-ACC-027..030 |
| `ApprovalBadge` | MOD-01 | Số yêu cầu chờ tôi duyệt trên header/menu | Đếm theo portal hiện tại; chấm phụ cho portal khác | (badge `pendingCount`) | Header 4 portal nội bộ |
| `NotificationBell` | Notification Center (MOD-14) | Chuông + dropdown 5 thông báo mới nhất | Badge số chưa đọc (tối đa "99+"); `aria-label` "Thông báo, N chưa đọc"; thông báo mới qua `aria-live="polite"`; WS `notification.created`, fallback poll 60 giây | `NotificationBell` | Header cả 6 portal |
| `NotificationItem` | MOD-14 | Một thông báo | Icon loại, tiêu đề, tóm tắt, thời gian tương đối; click → đánh dấu đã đọc + deep link; đánh dấu đã đọc optimistic, hoàn tác nếu API lỗi | `NotificationItem` | SCR-OPS-012 |
| `PreferenceMatrix` | MOD-01 (tùy chọn thông báo) | Bật/tắt theo loại × kênh (in-app, email, SMS mô phỏng, push) | Ô `IN_APP` của loại bắt buộc luôn bật, không bấm được (biểu tượng khóa + tooltip lý do); ô `SMS` tắt khi chưa xác minh SĐT; nút "Tắt mọi khuyến mãi" | `PreferenceMatrix` | SCR-ACC-019 |
| `SupportCaseList` | Customer Support (MOD-09) | Danh sách/hàng đợi case | Mã, tiêu đề, loại, trạng thái, SLA (cam khi sắp quá hạn, đỏ khi quá hạn + nhãn "Đã tự chuyển cấp"), số tin chưa đọc; WS `support.case_updated` | (bảng hàng đợi SCR-TKT-019/022/023/024) | SCR-TKT-019, 022, 023, 024 |
| `SupportThread` | MOD-09 | Hội thoại hỗ trợ dạng chat | Tin nhắn theo thời gian, đính kèm (JPG/PNG/PDF ≤ 5 MB, ≤ 10 tệp), **ghi chú nội bộ chỉ hiện ở portal nội bộ** (không bao giờ ở Customer Portal); ô trả lời giữ bản nháp khi mất kết nối | (luồng tin nhắn SCR-TKT-021/022/023) | SCR-TKT-021, 022, 023, 024 |
| `SupportCaseForm` | MOD-09 | Tạo yêu cầu / khiếu nại 3 bước | Chọn loại → chọn đối tượng (đơn/vé/giao dịch, bắt buộc với khiếu nại) → tiêu đề, mô tả, đính kèm; 409 trùng khiếu nại → link case cũ | (SCR-TKT-020) | SCR-TKT-020, SCR-TKT-022 (Staff tạo hộ) |
| `CaseContextPanel` | MOD-09 + MOD-20 | Ngữ cảnh đối tượng liên kết của case | Đơn, payment, refund, vé, lịch sử sở hữu/xác thực; nút "Mở timeline" (MOD-20) theo quyền | (chi tiết SCR-TKT-023/024) | SCR-TKT-023, SCR-TKT-024 |
| `SatisfactionRating` | MOD-09 | Đánh giá 1–5 sao sau khi giải quyết | Chỉ một lần, không sửa | (SCR-TKT-021) | SCR-TKT-021 |
| `ReportExportDialog` | Dashboard & Reporting (MOD-11), xuất tài chính (MOD-08) | Xuất báo cáo | Chọn kỳ (ngày/tuần/tháng/tùy chọn), định dạng CSV/XLSX/PDF theo loại báo cáo, ước lượng số dòng, chặn khi vượt giới hạn (ví dụ > 100.000 dòng ở SCR-PAY-025) và gợi ý chia khoảng; nút chỉ hiện khi có PERM xuất | (nút "Xuất" SCR-AIM-013/015, form SCR-PAY-025) | SCR-AIM-013..015, SCR-PAY-025 |
| `ExportJobList` | MOD-11, MOD-08 | Theo dõi file xuất | Trạng thái, số dòng, hạn link, nút "Tải"; file hết hạn lưu trữ hiển thị "Đã hết hạn"; WS `finance_export.status_changed` (MOD-08) | (bảng export SCR-PAY-025, thư viện SCR-AIM-017) | SCR-PAY-025, SCR-AIM-017 |
| `ReportScheduleForm` | MOD-11 | Lên lịch gửi báo cáo định kỳ | Tần suất ngày/tuần/tháng, người nhận trong phạm vi quyền | (SCR-AIM-017) | SCR-AIM-017 |
| `AuditLogTable` | Audit (kernel `audit_logs`, tra cứu MOD-20) | Nhật ký hoạt động | Ai, lúc nào, tài nguyên, trước/sau, lý do, kết quả, `correlation_id`; lọc và xuất theo quyền | (SCR-ACC-032, SCR-TTM-009) | SCR-ACC-009, SCR-ACC-032, SCR-TTM-009 |

## 7. Quyết định mở

| ID | Câu hỏi | Lựa chọn | Ghi chú |
|---|---|---|---|
| UI-OD-05 | Thư viện component nền | Headless (Radix UI / React Aria) + style riêng · Bộ component có sẵn (MUI/Ant Design) | React Aria hỗ trợ tiếp cận tốt; cần ADR khi chọn |
| UI-OD-06 | Font chính | Be Vietnam Pro · system font | Tự host font hay dùng system để giảm tải trang phòng chờ |
| UI-OD-07 | Có dark mode trong Phase 2 (lần đầu có Customer Portal mua vé) không | Có · Không | Bảng màu ghế phải kiểm lại tương phản trên nền tối |
| UI-OD-08 | Hợp nhất tên component đang khác nhau giữa module (`SeatMapCanvas`/`SeatCanvas`, `Countdown`/`CountdownTimer`/`HoldCountdownBar`) | Theo §6 | Cập nhật `ui-ux.md` của module khi khởi tạo frontend |
| UI-OD-30 | Nhóm hiển thị cho khách của `RECOVERY_HOLD` | "Không mở bán" (BR-MAP-039) | **Đã xử lý (vòng 2):** MOD-04 đã sửa legend SCR-BKG-001 |

# UI/UX — MOD-17 FRG

> Design system: [design-system.md](../../12-ui-ux/design-system.md). Danh mục màn hình: [screen-inventory.md](../../12-ui-ux/screen-inventory.md). Seat map render bằng Canvas 2D (ADR-006) do MOD-03 cung cấp; FRG chỉ cấp dữ liệu lớp heatmap.
> Trạng thái mọi màn hình: **⬜ Not Started (Planned)**. Màn hình FRG không dành cho Customer/Guest.

## 1. Danh sách

Route theo 6 portal của đặc tả v2 ([spec-v2-mapping.md §7](../../04-requirements/spec-v2-mapping.md#7-sáu-portal-mục-viii)). Route `/analytics/...` của bản trước đã bỏ — Analyst và Operator dùng Operations Center (`/ops/optimization/fragmentation/...`); Organizer và Venue Manager dùng Organizer Portal; Accountant dùng Finance Portal.

| SCR | Tên | Portal | Route | Roles | API |
|---|---|---|---|---|---|
| SCR-FRG-001 | Fragmentation Dashboard (tab Tổng quan, Khu vực & nhóm) | Operations Center · Organizer Portal | `/ops/optimization/fragmentation/:performanceId` · `/organizer/events/:eventId/performances/:performanceId/fragmentation` | Operator, Analyst · Organizer, Venue Manager¹ (Admin, Super Admin đọc qua Admin Portal liên kết sang Ops) | API-FRG-001, 004, 005, 015, 016 |
| SCR-FRG-002 | Fragmentation Heatmap | Operations Center · Organizer Portal | `/ops/optimization/fragmentation/:performanceId/heatmap` (lớp nhúng tại `/ops/performances/:performanceId/seat-map`) · `/organizer/events/:eventId/performances/:performanceId/fragmentation/heatmap` | Operator, Analyst · Organizer, Venue Manager¹ | API-FRG-004, 009, WS |
| SCR-FRG-003 | Group Size, Group Demand & Forecast | Operations Center · Organizer Portal · Finance Portal | `/ops/optimization/fragmentation/:performanceId/forecast` · `/organizer/events/:eventId/performances/:performanceId/fragmentation/forecast` · `/finance/events/:eventId/performances/:performanceId/fragmentation-revenue` | Analyst, Operator · Organizer · Accountant (view rút gọn) | API-FRG-006, 007, 014, 017 |
| SCR-FRG-004 | Recommendations | Organizer Portal · Operations Center | `/organizer/events/:eventId/performances/:performanceId/fragmentation/recommendations` · `/ops/optimization/fragmentation/:performanceId/recommendations` | Organizer · Operator (ALLOCATION_*) | API-FRG-010, 011 |
| SCR-FRG-005 | Impact What-if, Option Comparison & Alternatives | Operations Center · Organizer Portal | `/ops/optimization/fragmentation/:performanceId/what-if` · `/organizer/events/:eventId/performances/:performanceId/fragmentation/what-if` | Analyst, Operator · Organizer | API-FRG-008, 018, 019 |
| SCR-FRG-006 | Fragmentation Policy | Organizer Portal · Admin Portal | `/organizer/events/:eventId/settings/fragmentation` · `/admin/settings/fragmentation` | Organizer · Super Admin | API-FRG-012, 013 |
| SCR-FRG-007 | Snapshot History | Operations Center · Organizer Portal | `/ops/optimization/fragmentation/:performanceId/snapshots` · `/organizer/events/:eventId/performances/:performanceId/fragmentation/snapshots` | Analyst, Operator · Organizer | API-FRG-002, 003 |
| SCR-FRG-008 | Fragmentation Alerts | Operations Center · Organizer Portal | `/ops/optimization/fragmentation/alerts` · `/organizer/events/:eventId/fragmentation/alerts` | Operator, Analyst (chỉ xem) · Organizer, Venue Manager¹ (chỉ xem) | API-FRG-020, 021, WS |
| SCR-FRG-009 | Before/After Comparison | Operations Center · Organizer Portal | `/ops/optimization/fragmentation/:performanceId/comparisons?base=&target=` · `/organizer/events/:eventId/performances/:performanceId/fragmentation/comparisons` | Analyst, Operator · Organizer | API-FRG-022, 002 |

¹ Venue Manager: chỉ đọc, performance tại venue trong scope.

## 2. Chi tiết màn hình

### SCR-FRG-001 — Fragmentation Dashboard
| Mục | Nội dung |
|---|---|
| Mục đích | Tổng quan phân mảnh của một suất diễn |
| Portal | Operations Center (`/ops/optimization/fragmentation/...`); Organizer Portal (`/organizer/events/.../fragmentation`) |
| Entry points | Organizer Portal → Sự kiện → Suất diễn → tab "Phân mảnh"; Operations Center → Optimization → Fragmentation → danh sách suất diễn đang bán (sắp theo số cảnh báo mở) |
| Layout | Header (tên suất, trạng thái bán, `asOf`, badge "Dữ liệu cũ" nếu stale) · Hàng KPI: Ghế trống đủ điều kiện, Số cụm, Độ dài TB, Ghế lẻ, Tỷ lệ ghế lẻ, Tỷ lệ ghế đơn, Hàng bị chia, Ghế kỳ vọng tồn, Doanh thu có nguy cơ mất · Histogram độ dài segment · Bảng section (sắp theo orphanRate) · Bảng orphan (cursor) · Tab "Khu vực & nhóm" (đặc tả 17.2, 17.6, 17.7): bảng khu vực (section/tier) với số cụm, kích thước TB, cụm dài nhất, ghế đơn, `FI_zone`, mức, cột "Nhóm 2/3/4/5/6 còn phục vụ", badge cảnh báo mở; danh sách hàng bị chia sắp theo `splitSeverity`; banner "Còn N ghế trống nhưng không xếp được nhóm từ 2 người" khi `servableGroups[2] = 0` |
| Components | KPI card, bar chart, data table có filter section, nút "Phân tích ngay" |
| Actions | Phân tích ngay (PERM-FRG-002); mở heatmap tại ghế; xem lịch sử |
| States | Loading: skeleton KPI · Empty: "Chưa có snapshot cho suất diễn này" + nút chạy (nếu có quyền) · Running: progress "Đang phân tích…" (poll 3 s) · Error: problem+json `detail` + nút thử lại · Disabled: nút chạy khi throttled hiển thị đếm ngược `Retry-After` · Permission: 403 → trang "Bạn không có quyền xem dữ liệu tổ chức này" · `availableEligible = 0` → "Hết ghế trống" |
| Responsive | ≥ 1280: 2 cột (bảng + chart); 768–1279: xếp dọc; < 768: chỉ KPI + bảng section |

### SCR-FRG-002 — Risk Heatmap
| Mục | Nội dung |
|---|---|
| Mục đích | Tô màu rủi ro tồn ghế lên sơ đồ Canvas |
| Portal | Operations Center; Organizer Portal |
| Layout | Canvas sơ đồ (MOD-03) + bộ chọn lớp `metric` (Rủi ro tồn ghế / Ghế lẻ / Chỉ số khu vực) + legend LOW/MEDIUM/HIGH + viền khu vực có cảnh báo mở + toggle "Coi ghế đang giữ là đã bán" (chỉ hiển thị, áp dụng khi chạy snapshot mới) + tooltip ghế (độ dài cụm, risk, giá) |
| Data | `cells` theo granularity: zoom < 0.5 → SECTION, ngược lại SEAT |
| Accessibility | Không chỉ dùng màu: HIGH có hoa văn sọc; legend có nhãn chữ; tương phản ≥ 4.5:1 |
| States | Loading: sơ đồ xám + spinner lớp · Empty: lớp tắt + thông báo chưa có snapshot · Error WS: banner "Mất kết nối thời gian thực — đang thử lại" (poll 30 s) · Success: toast nhỏ "Cập nhật lúc hh:mm:ss" |
| Responsive | Desktop/tablet; mobile chỉ xem SECTION |

### SCR-FRG-003 — Group Size & Forecast
| Mục | Nội dung |
|---|---|
| Portal | Operations Center; Organizer Portal; Finance Portal (Accountant) |
| Layout | Tab "Quy mô nhóm": bar p₁..p₆ so với prior, `sampleSize`, badge `LOW_CONFIDENCE` · Tab "Nhu cầu theo nhóm" (17.9): bảng cỡ nhóm 1–6 — số nhóm kỳ vọng còn đến, năng lực phục vụ, thiếu hụt; nhãn nguồn `STATISTICAL`/`ASSUMED`/`AIM_MODEL` · Tab "Dự báo": biểu đồ E(L)/L theo L, bảng section/tier (ghế trống, ghế kỳ vọng tồn, doanh thu có nguy cơ mất — định dạng `1.250.000 ₫`) · Nút "Xuất CSV" |
| Nhãn bắt buộc | "Dự báo — không phải số liệu kế toán" (BR-FRG-008); ghi chú `PRICE_FALLBACK`, `ASSUMED_DEMAND` |
| Accountant | Chỉ bảng tiền tổng hợp; ẩn tab Quy mô nhóm và Nhu cầu theo nhóm |
| States | Empty: "Chưa đủ dữ liệu dự báo" · Error · Disabled export khi snapshot chưa COMPLETED |

### SCR-FRG-004 — Recommendations
| Mục | Nội dung |
|---|---|
| Portal | Organizer Portal; Operations Center (Operator) |
| Layout | Danh sách card theo `expectedRecoverableRevenueVnd` giảm dần: loại, lý do (tiếng Việt, ví dụ "12 ghế lẻ rủi ro cao ở Khu B, còn 48 giờ tới đóng bán"), module đích, hạn, nút "Chấp nhận" / "Bỏ qua" |
| Interaction | Chấp nhận → modal xác nhận "Thao tác này chưa thay đổi giá. Bạn sẽ được chuyển tới màn hình Chính sách giá (MOD-07) để tạo điều chỉnh, điều chỉnh cần được phê duyệt" → điều hướng deep link · Bỏ qua → modal nhập lý do (5–500 ký tự) |
| States | Empty: "Không có đề xuất mới" · Expired card: xám, nhãn "Hết hạn" · Conflict 409 → toast "Đề xuất đã được xử lý bởi người khác" + làm mới · Permission: Operator thấy nút cho loại ALLOCATION_* , loại khác disabled kèm tooltip |

### SCR-FRG-005 — Impact What-if
| Mục | Nội dung |
|---|---|
| Portal | Operations Center; Organizer Portal |
| Layout | Ba chế độ. (1) **Một phương án**: sơ đồ Canvas chọn 1–6 ghế trống · panel kết quả: ghế lẻ mới, ghế lẻ được lấp, ΔU, Δ doanh thu kỳ vọng, `fragmentationCriterion` (thanh 0–1). (2) **So sánh phương án** (17.8): chọn 2–10 phương án cùng số ghế, bảng trước/sau theo ví dụ đặc tả (số ghế còn lại, số cụm, dãy dài nhất, "phục vụ thêm nhóm k": Có/Không) và nhãn "Ưu tiên" cho phương án được chọn theo phân mảnh kèm lý do. (3) **Phương án thay thế** (17.11): chọn một phương án gốc, hiển thị tối đa 3 phương án thay thế tô viền trên sơ đồ, nút "Xem trên sơ đồ" |
| Validation | Chỉ chọn ghế `AVAILABLE`; > `order.max_tickets` → chặn chọn thêm, thông báo |
| States | Loading panel · Error 422 → highlight ghế/phương án không hợp lệ · Empty (chế độ 3): "Phương án đã chọn là tốt nhất về phân mảnh" · Success · Ghi chú cố định: "Mô phỏng — không giữ ghế" |

### SCR-FRG-006 — Fragmentation Policy
| Mục | Nội dung |
|---|---|
| Portal | Organizer Portal (cấp sự kiện); Admin Portal (mặc định nền tảng) |
| Layout | Form nhóm: Định nghĩa (k_min, held_as_taken, split_by_tier) · Lịch (interval, retention) · Dự báo (min_sample_orders, prior, demand factor) · Rủi ro & đề xuất (ngưỡng, discount window, max discount, TTL, cooldown) · Cảnh báo (ngưỡng chỉ số khu vực, số snapshot liên tiếp, số ghế trống tối thiểu, biên trễ) · Phương án thay thế (tiebreak_group_size, alternative_scope, max_alternatives). Mỗi field hiện giá trị kế thừa + nút "Khôi phục mặc định" |
| Validation | Inline theo [validations.md](validations.md); prior hiển thị tổng realtime phải = 100% |
| States | Saving · 409 version conflict → "Cấu hình đã thay đổi, tải lại?" · Success: "Áp dụng từ lần phân tích kế tiếp" |

### SCR-FRG-007 — Snapshot History
| Mục | Nội dung |
|---|---|
| Portal | Operations Center; Organizer Portal |
| Layout | Bảng (asOf, trigger, contextRef, status, orphanRate, singleSeatRatio, ELR, policyVersion) + line chart orphanRate theo thời gian + chọn 2 snapshot → mở SCR-FRG-009 |
| States | `FAILED` hiển thị `failureReason`; `PURGED` hiển thị chỉ summary |

### SCR-FRG-008 — Fragmentation Alerts
| Mục | Nội dung |
|---|---|
| Portal | Operations Center (toàn nền tảng theo scope); Organizer Portal (theo sự kiện) |
| Mục đích | Theo dõi và xác nhận cảnh báo khu vực có nguy cơ phân mảnh cao (đặc tả 17.10) |
| Entry points | Thông báo in-app từ Notification Center (MOD-14); badge trên SCR-FRG-001/002; menu Optimization của Ops |
| Layout | Bộ lọc (sự kiện, suất diễn, trạng thái) · Bảng: khu vực, suất diễn, mức, chỉ số (`zoneFragmentationScore`, `FI_zone`, ghế đơn, nhóm 4 còn phục vụ), mở lúc, số snapshot kéo dài, trạng thái · Panel chi tiết: sparkline chỉ số qua các snapshot, nút "Mở heatmap khu vực", "Xem đề xuất", "Xác nhận" |
| Actions | Xác nhận (PERM-FRG-011) → modal ghi chú (0–500 ký tự) |
| States | Loading skeleton · Empty: "Không có cảnh báo đang mở" · Realtime: dòng mới xuất hiện qua `fragmentation.alert_raised` · 409 → toast "Cảnh báo đã được xử lý hoặc đã đóng" + làm mới · Permission: Analyst/Venue Manager không thấy nút Xác nhận |
| Accessibility | Mức hiển thị bằng chữ + biểu tượng, không chỉ màu; bảng điều hướng được bằng bàn phím |
| Responsive | Desktop/tablet; mobile chỉ danh sách + chi tiết, không heatmap |

### SCR-FRG-009 — Before/After Comparison
| Mục | Nội dung |
|---|---|
| Portal | Operations Center; Organizer Portal |
| Mục đích | So sánh hiệu quả trước và sau tối ưu (đặc tả 17.13): lô GSO (WF10), tái phân bổ RCV (WF22) hoặc hai snapshot bất kỳ |
| Entry points | SCR-FRG-007 (chọn 2 snapshot); liên kết "Hiệu quả phân mảnh" từ trang chi tiết lô GSO/phương án RCV (truyền `contextRef`) |
| Layout | Header: hai snapshot (asOf, trigger, contextRef) + cờ `baselineApproximate`/`mapVersionChanged` · Bảng chỉ số: Trước · Sau · Chênh lệch (mũi tên + màu + dấu ±) · Biểu đồ cột nhóm 2–6 còn phục vụ trước/sau · Bảng khu vực (ẩn khi `mapVersionChanged`) |
| Nhãn bắt buộc | "Dự báo" cho `fragmentationScore`, doanh thu kỳ vọng mất |
| States | Loading · Error 409 incompatible → "Hai lần phân tích không cùng suất diễn hoặc khác môi trường (thật/mô phỏng)" · Snapshot chưa xong → "Đang phân tích sau tối ưu…" (poll) · Permission: thiếu PERM-FRG-005 → ẩn cột tiền |
| Responsive | ≥ 1024: bảng + biểu đồ cạnh nhau; nhỏ hơn: xếp dọc |

## 3. Điều hướng

- **Organizer Portal**: Sự kiện → Suất diễn → tab "Phân mảnh" (SCR-FRG-001) → Heatmap (002) / Dự báo & nhu cầu nhóm (003) / Đề xuất (004) / What-if & phương án (005) / Lịch sử (007) / So sánh (009); Sự kiện → "Cảnh báo phân mảnh" (008); Cài đặt sự kiện → Phân mảnh (006).
- **Operations Center**: Optimization → Fragmentation → danh sách suất diễn → cùng bộ màn hình theo route `/ops/optimization/fragmentation/...`; Cảnh báo (008) ở cấp nền tảng; lớp heatmap bật trong sơ đồ vận hành `/ops/performances/:performanceId/seat-map`; từ trang lô GSO/phương án RCV mở SCR-FRG-009.
- **Finance Portal**: Sự kiện → Suất diễn → "Doanh thu có nguy cơ mất" (SCR-FRG-003 view rút gọn).
- **Admin Portal**: Cài đặt nền tảng → Phân mảnh (SCR-FRG-006).
- **Customer Portal**: không có màn hình FRG; gợi ý vị trí thay thế hiển thị trong màn hình chọn ghế của MOD-06/MOD-18 (WF09).

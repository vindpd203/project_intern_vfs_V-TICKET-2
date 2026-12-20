# UI/UX — MOD-06 SSA

> Design system: [design-system.md](../../12-ui-ux/design-system.md) · Customer Portal: [customer-portal.md](../../12-ui-ux/customer-portal.md) · Organizer Portal: [organizer-portal.md](../../12-ui-ux/organizer-portal.md) · Operations Center: [operations-center.md](../../12-ui-ux/operations-center.md) · Admin Portal: [administration-portal.md](../../12-ui-ux/administration-portal.md) · Inventory: [screen-inventory.md](../../12-ui-ux/screen-inventory.md).
> Route theo 6 portal của đặc tả v2 mục VIII ([spec-v2-mapping §7](../../04-requirements/spec-v2-mapping.md#7-sáu-portal-mục-viii)); prefix `/analytics` cũ đã chuyển sang `/ops/analytics`.
> Mọi màn hình: **⬜ Planned**. Stack: React + TypeScript, Canvas 2D cho sơ đồ (ADR-006), TanStack Query, Zustand, Zod.

| SCR | Tên | Portal | Route | Roles | APIs |
|---|---|---|---|---|---|
| SCR-SSA-001 | Panel "Gợi ý chỗ ngồi" | Customer Portal | `/events/{eventId}/performances/{performanceId}/seats?panel=suggest` | Customer | API-SSA-001, 010 |
| SCR-SSA-002 | Phương án trên sơ đồ | Customer Portal | cùng route, `&requestId={id}` | Customer | API-SSA-003, 012, 013, hold MOD-04 |
| SCR-SSA-003 | So sánh phương án | Customer Portal | `/events/{eventId}/performances/{performanceId}/seats/compare?requestId=&options=` | Customer | API-SSA-002, 004, 013 |
| SCR-SSA-004 | Chính sách phân bổ sự kiện | Organizer Portal | `/organizer/events/{eventId}/allocation-policy` | Organizer (sửa); Venue Manager, Analyst, Operator (xem) | API-SSA-005, 006, 011 |
| SCR-SSA-005 | Nhật ký & chỉ số gợi ý | Organizer Portal; Operations Center | `/organizer/events/{eventId}/allocation-insights`; Analyst/Operator: `/ops/analytics/allocation?performanceId=` | Organizer, Analyst, Operator | API-SSA-008, 009 |
| SCR-SSA-006 | Điều khiển gợi ý (kill switch) | Operations Center | `/ops/performances/{performanceId}/allocation` | Operator; Organizer (qua SCR-SSA-004 tab "Vận hành") | API-SSA-007, 009 |
| SCR-SSA-007 | Mặc định nền tảng | Admin Portal | `/admin/settings/allocation-policy` | Super Admin | API-SSA-005 (biến thể platform), 006 |
| SCR-SSA-008 | Dialog "Ghế vừa thay đổi" (kiểm tra lại & phương án thay thế) | Customer Portal | Dialog trên route của SCR-SSA-002/003 (`&dialog=recheck`) | Customer | API-SSA-013, 012, hold MOD-04 |

---

## SCR-SSA-001 — Panel "Gợi ý chỗ ngồi"

| Trường | Nội dung |
|---|---|
| Portal | Customer Portal (`/events/...`) |
| Mục đích | Thu thập số vé, ngân sách, sở thích để gọi gợi ý |
| Entry points | Nút "Gợi ý ghế cho nhóm" trên trang chọn ghế; deep link `?panel=suggest` |
| Layout | Desktop: side panel phải 360 px cạnh Canvas. Mobile: bottom sheet 2 mức (nửa/full) |
| Components | Stepper số vé (1..`maxTickets`), ô ngân sách tổng và ô "ngân sách mỗi vé" (định dạng VND, nút xóa = không giới hạn), chip chọn hạng vé (kèm giá), **lưới 8 chế độ** (Best Available, Rẻ nhất, Góc nhìn đẹp nhất, Gần sân khấu nhất, Gia đình, Nhóm đông, Hỗ trợ tiếp cận, Cân bằng — tooltip mô tả mục tiêu và ràng buộc; chế độ bị tắt không hiển thị; chế độ không thỏa điều kiện số vé hiển thị mờ kèm lý do), mục thu gọn "Nhu cầu chi tiết": chọn khu vực trên mini-map, thanh trượt "Cách sân khấu tối đa (m)", 3 toggle "Ưu tiên trung tâm" / "Ưu tiên gần lối đi" / "Ưu tiên ngồi cạnh nhau" (mặc định bật); stepper "Số ghế hỗ trợ tiếp cận" (0..k) + chọn loại (Xe lăn / Ít bậc thang); toggle "Cho phép tách nhóm" (ẩn với Gia đình, Hỗ trợ tiếp cận); nút "Tìm ghế". Bản hồ sơ sở thích 5 lựa chọn: Deprecated (ADR-014) → lưới chế độ |
| Data | Danh sách hạng vé + giá (MOD-02), hồ sơ (API-SSA-010), `maxTickets` |
| Validation (FE, Zod) | k ∈ [1, maxTickets]; ngân sách tổng/mỗi vé số nguyên ≥ 0; khoảng cách (0, 1000]; a ≤ k; điều kiện chế độ (Gia đình k ≥ 2, Nhóm đông k ≥ 4, Hỗ trợ tiếp cận a ≥ 1); ≥ 1 hạng vé/khu hợp lệ nếu có chọn |
| Loading | Nút "Tìm ghế" spinner; Canvas mờ 30%; nếu > 1 giây hiện "Đang tìm phương án tốt nhất…" |
| Empty (`NO_RESULT`) | Thẻ "Không tìm thấy k ghế liền nhau" + nút áp dụng từng `relaxationHints` ("Tăng ngân sách lên 4.200.000 đ", "Tăng giá mỗi vé lên 1.100.000 đ", "Thử hạng Standard", "Thử khu B", "Nới khoảng cách lên 25 m", "Cho phép tách nhóm") |
| Error | 429: đếm ngược `Retry-After`; 403 admission: chuyển phòng chờ; 409 not on sale: banner; 503: ẩn panel, toast "Gợi ý tạm thời không khả dụng — bạn vẫn có thể chọn ghế trên sơ đồ" |
| Success | Chuyển sang SCR-SSA-002 |
| Disabled | Nút "Tìm ghế" disable khi form lỗi hoặc đang gọi |
| Permission | Guest thấy nút nhưng bấm → đăng nhập, quay lại đúng performance |
| Responsive | ≥ 1024 px side panel; < 1024 px bottom sheet; target chạm ≥ 44 px |
| Accessibility | Label rõ cho mọi input; stepper dùng được bằng phím; lỗi đọc bởi screen reader (`aria-live=polite`) |

## SCR-SSA-002 — Phương án trên sơ đồ

| Trường | Nội dung |
|---|---|
| Portal | Customer Portal (`/events/...`) |
| Mục đích | Hiển thị top-K phương án trên Canvas và cho phép giữ ghế |
| Entry points | Kết quả SCR-SSA-001; reload với `requestId` (API-SSA-003) |
| Layout | Canvas tô viền phương án theo màu rank (1 đậm nhất); danh sách thẻ phương án trong panel |
| Components | Thẻ phương án: nhãn A/B/C, vị trí (Khu B · Hàng F · 11–14), tổng giá "tham khảo", giá mỗi vé, ngân sách còn lại, điểm /100 (`displayScore`), thanh breakdown 6 tiêu chí, dòng giải thích ngắn do MOD-18 REC sinh từ `reasonCodes`, nhãn "Ghế liền"/"Cùng hàng, cách lối đi"/"2 hàng liền kề"/"3 hàng liền kề", nhãn "Để lại 1 ghế trống" nếu orphanDelta > 0, nhãn "Tầm nhìn bị che một phần" nếu có; nhãn loại thay thế ("Rẻ hơn", "Gần sân khấu hơn", "Khu khác") cho phương án từ API-SSA-012; checkbox "So sánh"; nút "Giữ ghế này"; nút "Xem phương án khác"; đồng hồ "Gợi ý có hiệu lực ~30 giây" |
| Data | Response API-SSA-001; WebSocket `seat.status_changed` |
| Actions | Hover thẻ → zoom/pan Canvas tới khối; chọn 2–3 checkbox → "So sánh" (SCR-SSA-003); "Giữ ghế này" → API-SSA-013 kiểm tra lại → `ALL_AVAILABLE`: hold MOD-04 với `allocationRequestId`, `optionId`, `Idempotency-Key`; `SOME_UNAVAILABLE`: mở SCR-SSA-008; "Xem phương án khác" → API-SSA-012 (ẩn khi đạt độ sâu 3) |
| Loading | Nút giữ spinner, các nút khác disable để tránh double submit |
| Error | `BKG_SEAT_UNAVAILABLE` → toast "Ghế vừa có người giữ", tự gợi ý lại 1 lần (WF-SSA-003); `activeHoldWarning` → dialog xác nhận nhả hold cũ |
| Success | Chuyển `/checkout` của MOD-04 |
| Disabled | Thẻ có ghế đổi trạng thái qua WebSocket → xám + "Không còn khả dụng" |
| Stale | Quá `expiresAt` → banner "Có thể đã thay đổi" + nút "Làm mới gợi ý" |
| Responsive | Mobile: thẻ dạng carousel ngang dưới Canvas |
| Accessibility | Mỗi phương án có mô tả văn bản đầy đủ (không chỉ màu); thứ tự tab theo rank |

## SCR-SSA-003 — So sánh phương án

| Trường | Nội dung |
|---|---|
| Portal | Customer Portal (`/events/...`) |
| Mục đích | So sánh 2–3 phương án (gợi ý hoặc lựa chọn thủ công) |
| Entry points | Nút "So sánh" SCR-SSA-002; nút "Đánh giá lựa chọn của tôi" khi khách tự chọn ghế (API-SSA-002) |
| Layout | Desktop modal 2–3 cột; mobile full-screen, cột cuộn ngang, hàng tiêu chí cố định trái |
| Components | Cột: nhãn A/B/C + ghế (ví dụ đặc tả v2 mục 6.4: A12–A15 · B20–B23 · C08–C11). Hàng: tổng giá, giá mỗi vé, ngân sách còn lại (khi có ngân sách), điểm /100, 6 tiêu chí (thanh + số), khoảng cách tới sân khấu (m), ghế lẻ tạo ra, tách nhóm, giải thích (MOD-18), tình trạng hiện tại; ô tốt nhất mỗi hàng được đánh dấu; delta so với cột cao nhất ("+0,07 góc nhìn", "−400.000 đ"). Điểm trong ví dụ đặc tả (95/91/84) chỉ là minh họa; màn hình hiển thị `displayScore` thật của từng phương án |
| Actions | "Giữ phương án này" mỗi cột (kiểm tra lại qua API-SSA-013 rồi hold MOD-04); "Xem phương án thay thế" trên cột không còn khả dụng; "Quay lại" |
| Loading | Skeleton bảng |
| Error | 404 → "Gợi ý đã hết hạn" + nút gợi ý lại; 422 → quay lại SCR-SSA-002 |
| Disabled | Cột `currentlyAvailable=false` → nút giữ disable |
| Permission | Chỉ chủ request; người khác → 404 |
| APIs | API-SSA-004, API-SSA-002, API-SSA-013 |

## SCR-SSA-004 — Chính sách phân bổ sự kiện

| Trường | Nội dung |
|---|---|
| Portal | Organizer Portal (`/organizer/...`) |
| Mục đích | Organizer cấu hình trọng số, chế độ ghế lẻ, số phương án, hồ sơ, tiêu điểm; xem trước |
| Entry points | Organizer portal → Sự kiện → tab "Phân bổ chỗ ngồi" |
| Layout | Trái: form; phải: preview (danh sách phương án hiện hành vs nháp cho k = 2, 4) + mini Canvas |
| Components | 6 slider trọng số của chế độ Cân bằng (hiển thị %, tổng luôn = 100%, khóa/tự cân bằng), radio orphan policy (giải thích từng chế độ), stepper `maxOptions` (1–5), checkbox 8 chế độ lựa chọn (Best Available và Cân bằng luôn bật, không bỏ chọn được), bảng chỉ đọc trọng số của 7 chế độ cố định, picker tiêu điểm trên mini Canvas, ô lý do (bắt buộc khi có suất đang bán), nút "Xem trước", "Lưu", "Hủy", badge "Đang kế thừa mặc định nền tảng" |
| Validation | Tổng trọng số = 100%; lý do 10–500 ký tự khi bắt buộc |
| Loading/Empty | Preview trống khi performance chưa có tồn kho: "Chưa khởi tạo tồn kho ghế" |
| Error | 409 `SSA_VERSION_CONFLICT` → dialog "Đã có thay đổi mới" + tải lại; 422 → highlight trường |
| Success | Toast "Đã lưu phiên bản v{n}, áp dụng cho yêu cầu mới" |
| Permission | Venue Manager/Analyst/Operator: chế độ chỉ đọc (Analyst/Operator vẫn dùng "Xem trước") |
| Responsive | Desktop-first (≥ 1280 px); tablet xếp dọc |

## SCR-SSA-005 — Nhật ký & chỉ số gợi ý

| Trường | Nội dung |
|---|---|
| Portal | Organizer Portal (`/organizer/...`) cho Organizer; Operations Center (`/ops/analytics/...`) cho Analyst, Operator |
| Mục đích | Đo chất lượng gợi ý |
| Components | Bộ lọc performance/khoảng thời gian/status/chế độ; thẻ KPI (số request, acceptance rate, stale rate, NO_RESULT rate, p95 latency, tỉ lệ kiểm tra lại thất bại, tỉ lệ dùng phương án thay thế); biểu đồ theo thời gian; histogram rank được giữ; phân bố chế độ lựa chọn; bảng log phân trang cursor (user che/pseudonym) |
| Empty | "Chưa có yêu cầu gợi ý trong khoảng thời gian này" |
| Error | 422 khoảng > 31 ngày → thông báo giới hạn |
| Permission | Organizer: tổ chức mình; Analyst: pseudonym; Operator: mọi tổ chức (che user) |
| APIs | API-SSA-008, 009 |

## SCR-SSA-006 — Điều khiển gợi ý (kill switch)

| Trường | Nội dung |
|---|---|
| Portal | Operations Center (`/ops/...`) |
| Mục đích | Tạm dừng/mở lại gợi ý cho performance |
| Components | Trạng thái hiện tại (badge Bật/Tạm dừng), p95 latency + PARTIAL rate 15 phút gần nhất, nút "Tạm dừng gợi ý" (đỏ) / "Mở lại", dialog xác nhận nhập lý do + `autoResumeAt`, lịch sử tạm dừng |
| Error | 409 → làm mới trạng thái |
| Success | Toast + audit id |
| Permission | Operator, Super Admin, Organizer của tổ chức |

## SCR-SSA-007 — Mặc định nền tảng

| Trường | Nội dung |
|---|---|
| Portal | Admin Portal (`/admin/...`) |
| Mục đích | Super Admin đặt policy mặc định cho mọi sự kiện chưa cấu hình |
| Components | Như form SCR-SSA-004 (không có preview theo sự kiện, lý do luôn bắt buộc), số sự kiện đang kế thừa |
| Permission | Chỉ Super Admin |

## SCR-SSA-008 — Dialog "Ghế vừa thay đổi"

| Trường | Nội dung |
|---|---|
| Portal | Customer Portal (dialog trên route của SCR-SSA-002/003) |
| Mục đích | Báo kết quả kiểm tra lại trước khi giữ và đưa phương án thay thế (FEAT-SSA-018, FEAT-SSA-017) |
| Entry points | API-SSA-013 trả `SOME_UNAVAILABLE` |
| Layout | Desktop modal 480 px; mobile bottom sheet full |
| Components | Thông báo "Một số ghế vừa không còn khả dụng" (không nêu lý do), mini Canvas: ghế mất gạch chéo, phương án thay thế tô viền; thẻ phương án thay thế (vị trí, tổng giá, chênh lệch giá và điểm so với phương án cũ, giải thích MOD-18); nút "Giữ phương án này", "Xem phương án khác", "Chọn ghế trên sơ đồ" |
| Data | Response API-SSA-013 (`unavailableSeatIds`, `replacement`) |
| Actions | "Giữ phương án này" → API-SSA-013 cho option mới → hold MOD-04; "Xem phương án khác" → API-SSA-012 |
| Loading | Nút giữ spinner, các nút khác disable |
| Empty | `replacement=null` (gợi ý tạm dừng hoặc hết ứng viên) → chỉ còn nút "Chọn ghế trên sơ đồ" |
| Error | 429 → đếm ngược; `BKG_SEAT_UNAVAILABLE` khi giữ → WF-SSA-003 |
| Permission | Chủ request |
| Responsive | ≥ 1024 px modal; < 1024 px bottom sheet; target chạm ≥ 44 px |
| Accessibility | Focus trap trong dialog; thông báo đọc bằng `aria-live=assertive`; mô tả văn bản ghế mất/thay thế (không chỉ màu) |

## Điều hướng

```mermaid
flowchart LR
    SEATS["Trang chọn ghế"] --> S1["SCR-SSA-001 Panel gợi ý"]
    S1 --> S2["SCR-SSA-002 Phương án trên sơ đồ"]
    S2 --> S3["SCR-SSA-003 So sánh"]
    S2 --> S8["SCR-SSA-008 Ghế vừa thay đổi"]
    S8 --> CO
    S2 --> CO["Checkout (MOD-04)"]
    S3 --> CO
    ORGEV["Organizer: Sự kiện"] --> S4["SCR-SSA-004 Chính sách"]
    ORGEV --> S5["SCR-SSA-005 Chỉ số"]
    OPS["Operations Center"] --> S6["SCR-SSA-006 Kill switch"]
    OPS --> S5
    ADM["Admin Portal"] --> S7["SCR-SSA-007 Mặc định nền tảng"]
```

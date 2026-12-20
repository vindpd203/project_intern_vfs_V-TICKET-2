# UI/UX — MOD-15 GSO

> Màn hình dự kiến (⬜ Not Started). Design system và điều hướng: [design-system.md](../../12-ui-ux/design-system.md),
> [screen-inventory.md](../../12-ui-ux/screen-inventory.md). Sơ đồ ghế render bằng Canvas 2D (ADR-006) dùng chung component của MOD-03.
> Portal theo đặc tả v2 (spec-v2-mapping §7): Customer Portal `/`, Organizer Portal `/organizer/...`, Operations Center `/ops/...` (khu tối ưu `/ops/optimization/...`), Admin Portal `/admin/...`. Route cũ `/ops/allocation`, `/lab/allocation-compare` đã bỏ.

## 1. Danh sách màn hình

| SCR | Tên | Route | Portal | Roles | API |
|---|---|---|---|---|---|
| SCR-GSO-001 | Yêu cầu "Chỗ tốt nhất" | `/events/{eventId}/performances/{performanceId}/best-available` | Customer Portal | CUSTOMER | API-GSO-001 |
| SCR-GSO-002 | Kết quả phân bổ của tôi | `/me/allocations/{itemId}` | Customer Portal | CUSTOMER | API-GSO-002, 003, 004, 005 |
| SCR-GSO-003 | Danh sách batch phân bổ | `/organizer/events/{eventId}/allocation-batches` | Organizer Portal | ORGANIZER | API-GSO-006, 011 |
| SCR-GSO-004 | Cấu hình batch | `/organizer/events/{eventId}/allocation-batches/{batchId}/settings` | Organizer Portal | ORGANIZER | API-GSO-007, 008, 023 |
| SCR-GSO-005 | Kết quả và duyệt batch | `/organizer/events/{eventId}/allocation-batches/{batchId}` | Organizer Portal | ORGANIZER | API-GSO-009, 010, 012, 013, 014, 016, 027 |
| SCR-GSO-006 | Giám sát phân bổ | `/ops/optimization/batches` | Operations Center | OPERATOR (ANALYST chỉ đọc) | API-GSO-009, 010, 011, 014, 015 |
| SCR-GSO-007 | So sánh chiến lược và chạy thử | `/ops/optimization/compare` | Operations Center | OPERATOR, ANALYST | API-GSO-017, 018, 023 |
| SCR-GSO-008 | Giới hạn solver | `/admin/settings/allocation-solver` | Admin Portal | SUPER_ADMIN | API-GSO-019, 020 |
| SCR-GSO-009 | Phân tích kho ghế và nhu cầu | `/ops/optimization/analysis/{performanceId}` | Operations Center | OPERATOR, ANALYST | API-GSO-021, 022 |
| SCR-GSO-010 | Hồ sơ trọng số mục tiêu | `/organizer/events/{eventId}/optimization/profiles` | Organizer Portal | ORGANIZER | API-GSO-023, 024, 025 |
| SCR-GSO-011 | Không gian tối ưu của sự kiện | `/organizer/events/{eventId}/optimization` | Organizer Portal | ORGANIZER | API-GSO-017, 018, 021, 022, 023, 026, 027 |
| SCR-GSO-012 | Đánh giá kết quả batch | `/ops/optimization/batches/{batchId}/evaluation` | Operations Center | OPERATOR, ANALYST | API-GSO-016, 027 |

Accountant đọc chỉ số doanh thu tổng hợp của batch qua báo cáo của Finance Portal (khung báo cáo MOD-11, dữ liệu từ API-GSO-010/027 theo scope doanh thu), không có màn hình GSO riêng. Admin/Super Admin giữ quyền đọc API (PERM-GSO-009, 014, 019) để hỗ trợ; chỉ SCR-GSO-008 thuộc Admin Portal.

## 2. Chi tiết

### SCR-GSO-001 — Yêu cầu "Chỗ tốt nhất"

| Mục | Nội dung |
|---|---|
| Portal | Customer Portal |
| Mục đích | Khách khai nhu cầu thay vì chọn từng ghế |
| Entry points | Nút "Để hệ thống chọn chỗ tốt nhất" trên trang suất diễn (chỉ hiện khi có batch `OPEN`); từ phòng chờ sau khi được admit |
| Layout | Cột trái: form; cột phải: sơ đồ thu nhỏ tô màu các hạng vé + đồng hồ "Đợt phân bổ đóng sau 00:42" |
| Components | Stepper số vé (1–6), chip chọn hạng vé (kèm khoảng giá), ô ngân sách VND (định dạng `4.000.000 ₫`), chọn khu ưu tiên, toggle "Ưu tiên trung tâm", stepper "Số ghế tiếp cận", toggle "Cho phép tách thành 2 hàng sát nhau", tóm tắt ước tính giá min–max |
| Data | Batch hiện tại (window, tier áp dụng), giá tier, policy `order.max_tickets` |
| Validation | Client (Zod) theo [validations.md](validations.md) §1; ngân sách < giá tối thiểu → cảnh báo inline "Ngân sách thấp hơn giá thấp nhất (… ₫)" |
| Actions | "Gửi yêu cầu" (sinh `Idempotency-Key` một lần cho form, giữ khi retry) |
| States | Loading: skeleton form. Empty: không có batch OPEN → thông báo + nút "Chọn ghế thủ công". Error: problem+json `detail`. Success: chuyển SCR-GSO-002 trạng thái "Đang chờ". Disabled: nút gửi khóa khi đang gửi hoặc batch sắp đóng < 1 giây. Permission: chưa đăng nhập → chuyển đăng nhập rồi quay lại |
| Responsive | Mobile: form một cột, sơ đồ thu gọn thành legend hạng vé |
| Accessibility | Label cho mọi control, đồng hồ đếm ngược có `aria-live="polite"` mỗi 10 giây |

### SCR-GSO-002 — Kết quả phân bổ của tôi

| Mục | Nội dung |
|---|---|
| Portal | Customer Portal |
| Mục đích | Xem trạng thái/kết quả, chấp nhận hoặc từ chối |
| Entry points | Redirect sau khi gửi; thông báo WebSocket `allocation.result_ready`; email; `/me` |
| Layout | Header trạng thái; sơ đồ Canvas highlight ghế được gán; thẻ chi tiết (khu, hàng, số ghế, giá từng ghế, tổng); breakdown điểm 6 tiêu chí (thanh ngang); đồng hồ TTL hold |
| Actions | "Chấp nhận và thanh toán" → API-GSO-004 → `/checkout/{orderId}`; "Từ chối"; "Rút yêu cầu" (khi QUEUED) |
| States | QUEUED: spinner + "Kết quả dự kiến lúc 12:01". HELD: hai nút chính. UNASSIGNED: lý do dễ hiểu (ví dụ "Không còn 6 ghế liền nhau trong ngân sách") + "Chọn ghế thủ công". EXPIRED/DECLINED: thông báo, ghế đã trả lại. Error 404: "Không tìm thấy yêu cầu". Disabled: nút accept khóa khi TTL < 5 giây |
| Responsive | Mobile: sơ đồ phóng to tự động vào khu chứa ghế được gán |
| Navigation | Checkout (MOD-04/MOD-08), trang suất diễn |

### SCR-GSO-003 — Danh sách batch

| Mục | Nội dung |
|---|---|
| Portal | Organizer Portal |
| Layout | Bảng: performance, type, status (badge), window, số item, occupancy, fallback, cập nhật lúc; bộ lọc status/type/performance |
| Actions | "Tạo batch" (API-GSO-006), mở chi tiết |
| States | Empty: "Chưa có đợt phân bổ — tạo đợt đầu tiên". Loading: skeleton rows. Permission: không thuộc tổ chức → 403 page |

### SCR-GSO-004 — Cấu hình batch

| Mục | Nội dung |
|---|---|
| Portal | Organizer Portal |
| Components | Cửa sổ (giây), số yêu cầu tối đa, auto rollover, M, timeout (slider trong giới hạn nền tảng), chế độ mục tiêu, hồ sơ trọng số, 7 slider trọng số (thêm `balance`) với tổng hiển thị = 1.00 (tự chuẩn hóa khi kéo), giới hạn tách, giới hạn ghế lẻ, inversion tối đa (cảnh báo đỏ khi > 0), ngưỡng satisfaction, commit mode, tier áp dụng |
| Actions | Lưu (API-GSO-007 với `If-Match`), "Mở batch" (API-GSO-008, hộp xác nhận "Cấu hình sẽ bị khóa") |
| States | Disabled toàn form khi status ≠ DRAFT (banner "Cấu hình đã khóa"). Error 409 `GSO_VERSION_CONFLICT`: "Cấu hình đã bị người khác thay đổi, tải lại". Trọng số revenue giới hạn 0.5 (tooltip "Trần doanh thu theo chính sách nền tảng"). Chọn "Hồ sơ trọng số" (dropdown API-GSO-023) sẽ điền trọng số/khu và khóa slider (nút "Tùy chỉnh" để tách khỏi hồ sơ); chiến lược live: GREEDY (bắt buộc), LOCAL_SEARCH, LARGEST_FIRST_GREEDY |

### SCR-GSO-005 — Kết quả và duyệt batch

| Mục | Nội dung |
|---|---|
| Portal | Organizer Portal |
| Layout | Header status + timeline chuyển trạng thái; thẻ KPI: khách được phục vụ, nhóm ngồi cạnh nhau, occupancy, orphan rate, satisfaction rate, min satisfaction, inversions, split rate, cân bằng khu, doanh thu tiềm năng/thực, latency, fallback; tabs: Sơ đồ (heatmap ghế được gán theo nhóm), Items (bảng masked), Runs (so sánh run trong batch), Doanh thu, Đánh giá (API-GSO-027) |
| Actions | "Duyệt và giữ chỗ" (PENDING_APPROVAL, API-GSO-013, hộp xác nhận ghi số nhóm/số ghế), "Hủy batch" (nhập lý do), "Đóng sớm" (OPEN) |
| States | PENDING_APPROVAL: đồng hồ đến `approval_deadline`. COMMITTING: progress bar (HELD/CONFLICTED/UNASSIGNED) qua WebSocket. FAILED: lý do + gợi ý. CANCELLED: hiển thị `cancel_reason` (ví dụ "Sơ đồ đang chờ duyệt thay đổi"). Tab Đánh giá: "Chưa có lời giải" khi 409 `GSO_EVALUATION_NOT_READY` |

### SCR-GSO-006 — Giám sát phân bổ

| Mục | Nội dung |
|---|---|
| Portal | Operations Center |
| Layout | Bảng batch đang hoạt động toàn nền tảng (OPEN/CLOSED/SOLVING/COMMITTING), thời gian ở trạng thái hiện tại, attempt, cảnh báo (SOLVING > timeout, conflict rate cao), biểu đồ latency p95 24 giờ |
| Actions | Đóng sớm, Hủy, Ép fallback (đều yêu cầu lý do, hộp xác nhận) |
| States | Analyst: các nút ẩn (chỉ đọc). Empty: "Không có batch đang chạy" |

### SCR-GSO-007 — So sánh chiến lược và chạy thử

| Mục | Nội dung |
|---|---|
| Portal | Operations Center |
| Components | Chọn nguồn (batch đã FINALIZED / generator / kho ghế hiện tại của một suất — `LIVE_INVENTORY`), tham số generator (số ghế, số nhóm, phân bố cỡ nhóm, seed), nguồn nhu cầu cho `LIVE_INVENTORY` (item đang chờ / phân bố nhu cầu / nhập tay), danh sách chiến lược (thuật toán × hồ sơ trọng số, tối đa 10; nhãn "Chỉ offline" cho chiến lược không dùng được ở batch thật), seeds, timeout, iteration limit |
| Output | Bảng so sánh (chiến lược × seed) gồm khách được phục vụ, nhóm ngồi cạnh nhau, ghế lẻ, cân bằng khu, doanh thu, uplift so với GREEDY; biểu đồ cột F/occupancy/orphan, scatter latency vs F, biểu đồ Pareto (điểm không bị trội tô đậm), cột `gapToIlpBound`, thông tin môi trường (CPU, RAM, phiên bản). Không có nút "Áp dụng" (chỉ Organizer áp dụng ở SCR-GSO-011) |
| States | Running: progress theo chiến lược qua WebSocket `allocation.dry_run_status_changed`. ILP FAILED: badge "Runner không khả dụng". Error 422 quá lớn. `LIVE_INVENTORY` quá 24 giờ: banner "Kết quả chạy thử đã hết hạn" |
| Ghi chú | Mọi số liệu hiển thị kèm nhãn "Dry-run — không ảnh hưởng dữ liệu thật" |

### SCR-GSO-008 — Giới hạn solver

| Mục | Nội dung |
|---|---|
| Portal | Admin Portal |
| Components | Form 5 giới hạn, hiển thị giá trị hiện tại, lịch sử thay đổi (audit) |
| Actions | Lưu (API-GSO-020, `If-Match`), hộp xác nhận nêu ảnh hưởng ("Áp dụng cho batch tạo sau thời điểm này") |
| States | Non-SA: 403 page. Error 422 hiển thị theo field |

### SCR-GSO-009 — Phân tích kho ghế và nhu cầu

| Mục | Nội dung |
|---|---|
| Portal | Operations Center |
| Mục đích | Xem kho ghế còn phục vụ được bao nhiêu nhóm mỗi cỡ và nhu cầu theo nhóm của một suất diễn |
| Entry points | SCR-GSO-006 (chọn suất), menu Operations Center → Tối ưu → Phân tích |
| Layout | Header suất diễn + `asOf` + nút làm mới; hàng thẻ tổng: ghế theo 8 trạng thái; bảng khu (sức chứa bán được, lấp đầy, ghế lẻ, `blockCapacity` k = 1..6); histogram độ dài đoạn; biểu đồ cung–cầu theo k (cột nhu cầu, cột năng lực, cảnh báo đỏ khi thiếu); lớp heatmap trên sơ đồ Canvas (ghế trống theo độ dài đoạn) |
| Inputs | Lọc hạng vé, nhóm theo Section/Tier/Zone (chọn hồ sơ), nguồn nhu cầu |
| Actions | Làm mới; "Chạy thử với kho ghế này" → SCR-GSO-007 nguồn `LIVE_INVENTORY` |
| States | Loading: skeleton. Empty: "Chưa có sơ đồ phát hành" (409). Nhu cầu `insufficientData`: "Chưa đủ dữ liệu nhu cầu". 429: "Thao tác quá nhanh, thử lại sau". Permission: 403 page |
| Responsive | Desktop-first (Operations Center); tablet: bảng cuộn ngang |
| APIs | API-GSO-021, API-GSO-022 |

### SCR-GSO-010 — Hồ sơ trọng số mục tiêu

| Mục | Nội dung |
|---|---|
| Portal | Organizer Portal |
| Mục đích | Tạo, sửa, lưu trữ hồ sơ trọng số dùng cho batch, chạy thử và mô phỏng |
| Entry points | SCR-GSO-011, SCR-GSO-004 (link "Quản lý hồ sơ") |
| Layout | Danh sách hồ sơ (5 hồ sơ mẫu có nhãn "Mẫu", hồ sơ của tổ chức/sự kiện); panel chi tiết: tên, phạm vi, chế độ, 7 slider trọng số với tổng = 1.00 (tự chuẩn hóa), trình chọn khu trên sơ đồ, `zoneTargets` |
| Validation | Zod: tổng = 1, `revenue` ≤ 0.5, mỗi section thuộc một khu, target 0..1 |
| Actions | Tạo (từ mẫu), Lưu (`If-Match`), Lưu trữ |
| States | Hồ sơ mẫu: chỉ đọc, nút "Sao chép". 409 `GSO_VERSION_CONFLICT`: "Hồ sơ đã bị thay đổi, tải lại". 409 tên trùng: lỗi inline. Empty (chưa có hồ sơ riêng): gợi ý sao chép từ mẫu |
| APIs | API-GSO-023, 024, 025 |

### SCR-GSO-011 — Không gian tối ưu của sự kiện

| Mục | Nội dung |
|---|---|
| Portal | Organizer Portal |
| Mục đích | Nơi Organizer phân tích, chạy thử, so sánh chiến lược, áp dụng và xem đánh giá cho sự kiện của mình (đọc + chạy thử; không thao tác ghế) |
| Entry points | Menu sự kiện → "Tối ưu chỗ ngồi"; SCR-GSO-003 |
| Layout | Chọn suất diễn; tabs: **Phân tích** (component của SCR-GSO-009), **Chạy thử** (form `LIVE_INVENTORY` + bảng so sánh như SCR-GSO-007), **Đánh giá** (danh sách batch đã `SOLVED`/`FINALIZED` + component của SCR-GSO-012) |
| Actions | "Chạy thử" (API-GSO-017); "Áp dụng chiến lược này" (API-GSO-026, hộp xác nhận "Chỉ cấu hình được chuyển sang batch mới; kết quả thật được tính lại khi batch đóng") → SCR-GSO-004 |
| States | Nút "Áp dụng" disabled khi chiến lược chỉ-offline (tooltip) hoặc dry-run hết hạn. Running: progress theo chiến lược. 422 `GSO_STRATEGY_NOT_ALLOWED_LIVE`, 409 `GSO_DRY_RUN_EXPIRED`: thông báo theo `detail` |
| Ghi chú | Mọi số liệu chạy thử gắn nhãn "Chạy thử — không giữ ghế" |
| APIs | API-GSO-017, 018, 021, 022, 023, 026, 027 |

### SCR-GSO-012 — Đánh giá kết quả batch

| Mục | Nội dung |
|---|---|
| Portal | Operations Center |
| Mục đích | Đánh giá batch so với phân bổ lần lượt và theo phản hồi thực của khách |
| Entry points | SCR-GSO-006 (dòng batch), thông báo batch `FINALIZED` |
| Layout | Thẻ so sánh GREEDY vs run được chọn (khách phục vụ, nhóm ngồi cạnh nhau, ghế lẻ, cân bằng khu, doanh thu) với Δ; khối chất lượng (min satisfaction, inversions, fallback, latency theo pha); khối thực tế (chấp nhận, chuyển đổi, từ chối, hết hạn, xung đột commit, doanh thu thực); bảng lấp đầy theo khu trước/sau |
| States | `stage = SOLUTION_ONLY`: khối thực tế hiển thị "Chờ khách phản hồi". 409: "Batch chưa có lời giải". Uplift = 0 do fallback: ghi chú lý do |
| APIs | API-GSO-016, API-GSO-027 |

## 3. Luồng điều hướng

```mermaid
flowchart LR
    P["Trang suất diễn"] --> S1["SCR-GSO-001 Yêu cầu chỗ tốt nhất"]
    S1 --> S2["SCR-GSO-002 Kết quả của tôi"]
    S2 -->|Chấp nhận| CO["Checkout (MOD-04/MOD-08)"]
    S2 -->|UNASSIGNED| MAN["Chọn ghế thủ công (MOD-04)"]
    O3["SCR-GSO-003 Danh sách batch"] --> O4["SCR-GSO-004 Cấu hình"]
    O3 --> O5["SCR-GSO-005 Kết quả và duyệt"]
    OPS["SCR-GSO-006 Giám sát"] --> O5
    OPS --> EV["SCR-GSO-012 Đánh giá kết quả"]
    AN9["SCR-GSO-009 Phân tích kho ghế và nhu cầu"] --> LAB["SCR-GSO-007 So sánh chiến lược và chạy thử"]
    O11["SCR-GSO-011 Không gian tối ưu"] --> O10["SCR-GSO-010 Hồ sơ trọng số"]
    O11 -->|"Áp dụng chạy thử"| O4
    O3 --> O11
    ADM["SCR-GSO-008 Giới hạn solver"]
```

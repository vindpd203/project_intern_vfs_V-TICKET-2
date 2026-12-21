# Use Cases — MOD-17 FRG

> Danh mục toàn hệ thống: [use-case-catalog.md](../../04-requirements/use-case-catalog.md). Requirement FR-FRG-NNN = FEAT-FRG-NNN cùng số.

## Sơ đồ tổng quan

```mermaid
flowchart LR
    ORG["Organizer"] --> UC1["UC-FRG-001 Chạy phân tích phân mảnh"]
    OP["Operator"] --> UC1
    SCH["Scheduler"] --> UC1
    ORG --> UC2["UC-FRG-002 Xem ghế lẻ và cụm ghế"]
    AN["Analyst"] --> UC3["UC-FRG-003 Phân tích quy mô nhóm"]
    ORG --> UC4["UC-FRG-004 Xem dự báo bán và doanh thu mất"]
    ACC["Accountant"] --> UC4
    SSA["MOD-06 SSA"] --> UC5["UC-FRG-005 Đánh giá tác động lượt đặt"]
    AN --> UC5
    OP --> UC6["UC-FRG-006 Xem heatmap rủi ro"]
    VM["Venue Manager"] --> UC6
    ORG --> UC7["UC-FRG-007 Xử lý đề xuất tối ưu"]
    ORG --> UC8["UC-FRG-008 Cấu hình chính sách"]
    SA["Super Admin"] --> UC8
    SSA --> UC9["UC-FRG-009 So sánh phương án và vị trí thay thế"]
    REC["MOD-18 REC"] --> UC9
    AN --> UC9
    OP --> UC10["UC-FRG-010 Xử lý cảnh báo khu vực"]
    ORG --> UC10
    AN --> UC11["UC-FRG-011 So sánh trước và sau tối ưu"]
    GSO["MOD-15 GSO"] --> UC11
    RCV["MOD-12 RCV"] --> UC11
    ORG --> UC12["UC-FRG-012 Xem khu vực, năng lực nhóm, nhu cầu nhóm"]
    OP --> UC12
```

## UC-FRG-001 — Chạy phân tích phân mảnh (tạo snapshot)

| Mục | Nội dung |
|---|---|
| Actors | Organizer, Operator (on-demand); Scheduler (định kỳ); TWN (mô phỏng). Analyst **không** tạo snapshot (snapshot thuộc schema vận hành, là đầu vào của đề xuất — MT-08); Analyst đọc snapshot qua PERM-FRG-001 và dùng what-if PERM-FRG-004 |
| Trigger | Bấm "Phân tích ngay" (SCR-FRG-001) / tới chu kỳ và performance dirty / `catalog.performance.sales_closed` |
| Preconditions | Performance `ON_SALE`/`SALES_PAUSED`/`SALES_CLOSED` (on-demand thêm `IN_PROGRESS`, `POSTPONED` — BR-FRG-012); actor có PERM-FRG-002 trong scope |
| Postconditions | Snapshot `COMPLETED` (hoặc `FAILED` có `failure_reason`); snapshot trước `SUPERSEDED`; đề xuất và cảnh báo khu vực được đánh giá lại (WF-FRG-003, WF-FRG-006) |
| Main flow | 1. Actor gửi API-FRG-001. 2. Hệ thống kiểm tra trạng thái, throttling. 3. Tạo snapshot `PENDING`, trả 202 + `snapshotId`. 4. Worker chạy WF-FRG-001. 5. UI nhận `fragmentation.heatmap_updated` hoặc poll API-FRG-003. |
| Alternative | A1. Đang có snapshot chạy → trả 202 với snapshot hiện có. A2. Trigger định kỳ, watermark không đổi → bỏ qua. |
| Exception | E1. 409 `FRG_PERFORMANCE_NOT_ANALYZABLE`. E2. 429 `FRG_SNAPSHOT_THROTTLED`. E3. Worker timeout → `FAILED`, retry (EC-FRG-007). |
| BR | BR-FRG-001, 011, 012, 013, 017, 018, 022 |
| Permissions | PERM-FRG-002 |
| Requirements | FR-FRG-001 |
| AC | AC-FRG-001, AC-FRG-002, AC-FRG-003 |

## UC-FRG-002 — Xem ghế lẻ và cụm ghế trống

| Mục | Nội dung |
|---|---|
| Actors | Organizer, Analyst, Operator, Venue Manager (theo venue), Admin/Super Admin (đọc) |
| Trigger | Mở SCR-FRG-001 |
| Preconditions | Có snapshot `COMPLETED` |
| Postconditions | Không thay đổi dữ liệu |
| Main flow | 1. Gọi API-FRG-004 (tóm tắt mới nhất). 2. Hiển thị KPI: `orphanSeats`, `orphanRate`, `segmentCount`, histogram độ dài. 3. Chọn section → API-FRG-005 `type=ORPHAN` (cursor). 4. Bấm một orphan → mở SCR-FRG-002 tại vị trí ghế. |
| Alternative | A1. Chọn snapshot cũ từ SCR-FRG-007 để so sánh theo thời gian. |
| Exception | E1. Chưa có snapshot → trạng thái empty + nút chạy (nếu có quyền). E2. Ngoài scope → 404 `FRG_PERFORMANCE_NOT_FOUND`. |
| BR | BR-FRG-002, 004, 005, 006 |
| Permissions | PERM-FRG-001 |
| Requirements | FR-FRG-001, FR-FRG-002 |
| AC | AC-FRG-004, AC-FRG-005, AC-FRG-006, AC-FRG-020 |

## UC-FRG-003 — Phân tích quy mô nhóm khách hàng

| Mục | Nội dung |
|---|---|
| Actors | Analyst, Organizer |
| Trigger | Mở tab "Quy mô nhóm" (SCR-FRG-003) |
| Preconditions | Snapshot có `groupSizeDistribution` |
| Postconditions | Không thay đổi dữ liệu |
| Main flow | 1. API-FRG-006. 2. Biểu đồ cột p_1..p_6, `sampleSize`, `source`. 3. So sánh với prior. |
| Alternative | A1. `LOW_CONFIDENCE` → banner cảnh báo "Mẫu < 200 đơn". |
| Exception | E1. Không có đơn và không prior event → dùng prior nền tảng, `source=PRIOR`. |
| BR | BR-FRG-007, BR-FRG-016 |
| Permissions | PERM-FRG-005 |
| Requirements | FR-FRG-003 |
| AC | AC-FRG-007, AC-FRG-008 |

## UC-FRG-004 — Xem dự báo khả năng bán và doanh thu bị mất

| Mục | Nội dung |
|---|---|
| Actors | Organizer, Analyst, Accountant (chỉ tổng tiền) |
| Trigger | Mở tab "Dự báo" (SCR-FRG-003) hoặc xuất CSV |
| Preconditions | Snapshot có forecast |
| Postconditions | Export ghi audit `FRG_REPORT_EXPORTED` |
| Main flow | 1. API-FRG-007. 2. Bảng theo section: ghế trống, `expectedUnsoldSeats`, `expectedLostRevenueVnd`. 3. Biểu đồ E(L)/L theo L. 4. (Tùy chọn) API-FRG-014 xuất CSV. |
| Alternative | A1. Accountant → chỉ cột tiền tổng hợp theo section/tier. |
| Exception | E1. `PRICE_FALLBACK` → chú thích "giá theo hạng gốc". E2. `ASSUMED_DEMAND` → chú thích giả định cầu. |
| BR | BR-FRG-006, 008, 009 |
| Permissions | PERM-FRG-005, PERM-FRG-009 |
| Requirements | FR-FRG-004, FR-FRG-005 |
| AC | AC-FRG-009, AC-FRG-010, AC-FRG-011, AC-FRG-012 |

## UC-FRG-005 — Đánh giá tác động phân mảnh của một lượt đặt

| Mục | Nội dung |
|---|---|
| Actors | MOD-06 SSA, MOD-15 GSO (system, in-process); Analyst/Organizer/Operator (what-if qua API) |
| Trigger | SSA chấm điểm ứng viên; Analyst chọn ghế trên SCR-FRG-005 |
| Preconditions | Ghế ứng viên `AVAILABLE`, cùng performance, 1..6 ghế |
| Postconditions | Không thay đổi dữ liệu |
| Main flow | 1. Caller truyền trạng thái hàng + ứng viên. 2. FRG tìm segment bị ảnh hưởng, tách, tính Δ. 3. Trả `fragmentationCriterion` và chi tiết Δ. |
| Alternative | A1. Ứng viên tách → cộng Δ từng run bị ảnh hưởng đúng một lần. |
| Exception | E1. Ghế không `AVAILABLE` → `FRG_CANDIDATE_INVALID`. E2. Cổng quá hạn → SSA dùng `orphanDelta` cục bộ cho toàn pool, `fragmentationSource=LOCAL` (EC-FRG-013). |
| BR | BR-FRG-001, 004, 010 |
| Permissions | In-process: không; API: PERM-FRG-004 |
| Requirements | FR-FRG-006 |
| AC | AC-FRG-013, AC-FRG-014, AC-FRG-015 |

## UC-FRG-006 — Xem heatmap rủi ro trên sơ đồ ghế

| Mục | Nội dung |
|---|---|
| Actors | Operator, Organizer, Venue Manager, Analyst |
| Trigger | Bật lớp "Rủi ro tồn ghế" trên sơ đồ (SCR-FRG-002 hoặc Ops Center) |
| Preconditions | Snapshot `COMPLETED` |
| Postconditions | Client đăng ký room WS của performance |
| Main flow | 1. API-FRG-009 (`SEAT` hoặc `SECTION` theo zoom). 2. MAP tô màu theo `level`. 3. Nhận `fragmentation.heatmap_updated` → tải lại. |
| Alternative | A1. Zoom xa → tổng hợp section. |
| Exception | E1. WS ngắt → poll API-FRG-004 mỗi 30 s đến khi kết nối lại. |
| BR | BR-FRG-012, BR-FRG-019 |
| Permissions | PERM-FRG-003 |
| Requirements | FR-FRG-007 |
| AC | AC-FRG-016, AC-FRG-017 |

## UC-FRG-007 — Xử lý đề xuất tối ưu

| Mục | Nội dung |
|---|---|
| Actors | Organizer; Operator (chỉ loại ALLOCATION_*) |
| Trigger | Thông báo "Có N đề xuất mới" hoặc mở SCR-FRG-004 |
| Preconditions | Đề xuất `PROPOSED`, chưa hết hạn |
| Postconditions | `ACCEPTED` (kèm deep link) hoặc `DISMISSED` (kèm lý do); audit `FRG_RECOMMENDATION_DECIDED` |
| Main flow | 1. API-FRG-010. 2. Xem lý do, ghế mục tiêu, doanh thu có thể thu hồi (dự báo). 3. Chấp nhận → API-FRG-011 `ACCEPT`. 4. Hệ thống mở màn hình module đích (ví dụ tạo khuyến mãi PRC) với tham số điền sẵn. 5. Module đích áp dụng theo quy trình riêng; khi FRG nhận sự kiện tương ứng → `APPLIED`. |
| Alternative | A1. Bỏ qua kèm lý do → `DISMISSED`, cooldown 3600 s. |
| Exception | E1. 409 `FRG_RECOMMENDATION_EXPIRED`. E2. 409 `FRG_RECOMMENDATION_ALREADY_DECIDED`. E3. Không có quyền ở module đích → module đích trả 403; đề xuất vẫn `ACCEPTED` nhưng không `APPLIED` (hết TTL → `EXPIRED`). |
| BR | BR-FRG-014, BR-FRG-015, BR-FRG-019 |
| Permissions | PERM-FRG-006, PERM-FRG-007 |
| Requirements | FR-FRG-008 |
| AC | AC-FRG-018, AC-FRG-019 |

## UC-FRG-008 — Cấu hình chính sách phân mảnh

| Mục | Nội dung |
|---|---|
| Actors | Organizer (cấp event), Super Admin (cấp platform) |
| Trigger | Mở SCR-FRG-006 |
| Preconditions | Có PERM-FRG-008 trong scope |
| Postconditions | `fragmentation_policies` tăng `policy_version`; audit giá trị cũ/mới |
| Main flow | 1. API-FRG-012 xem giá trị hiệu lực (kế thừa platform → event). 2. Sửa, xem trước ảnh hưởng (chạy hàm trên snapshot mới nhất phía client không lưu). 3. API-FRG-013 lưu. |
| Alternative | A1. "Khôi phục mặc định" → xóa override cấp event. |
| Exception | E1. 422 `FRG_POLICY_INVALID` (ví dụ ngưỡng không tăng dần). E2. 409 `FRG_VERSION_CONFLICT` khi `version` gửi lên cũ. |
| BR | BR-FRG-003, 004, 012, 015, 019, 022 |
| Permissions | PERM-FRG-008 |
| Requirements | FR-FRG-001, FR-FRG-002, FR-FRG-007, FR-FRG-008 |
| AC | AC-FRG-022 |

## UC-FRG-009 — So sánh phương án đặt ghế và đề xuất vị trí thay thế

| Mục | Nội dung |
|---|---|
| Actors | MOD-06 SSA, MOD-18 REC, MOD-15 GSO (system, in-process); Analyst, Organizer, Operator (what-if qua API) |
| Trigger | SSA xếp hạng các phương án có chất lượng tương đương; khách chọn tay một phương án (WF09); Analyst nhập 2–10 phương án trên SCR-FRG-005 |
| Preconditions | Mọi ghế trong phương án `AVAILABLE`, cùng performance, mỗi phương án cùng số ghế 1..`order.max_tickets` |
| Postconditions | Không thay đổi dữ liệu, không tạo hold |
| Main flow | 1. Caller gửi các phương án (API-FRG-018) hoặc một phương án gốc (API-FRG-019). 2. FRG tính `metricsBefore`/`metricsAfter` và `tieBreakKey` từng phương án. 3. API-FRG-018: trả phương án ưu tiên theo phân mảnh (BR-FRG-023). 4. API-FRG-019: tìm cửa sổ cùng số ghế, cùng tier, giá ≤ gốc, tốt hơn gốc (BR-FRG-027), trả tối đa `maxAlternatives`. 5. SSA/REC lọc theo ngưỡng chất lượng ε và hiển thị cho khách kèm giải thích ("còn chỗ cho một nhóm 4 người"). |
| Alternative | A1. Phương án gốc đã tốt nhất → danh sách rỗng, `ORIGINAL_IS_BEST`. A2. Các phương án chênh chất lượng vượt ε (do SSA báo) → FRG chỉ trả chỉ số, không chọn phương án ưu tiên. |
| Exception | E1. 422 `FRG_CANDIDATE_INVALID`. E2. 422 `FRG_OPTIONS_INVALID` (ít hơn 2 hoặc quá 10 phương án, khác số ghế). E3. Ghế thay thế bị giữ trước khi khách bấm giữ → BKG từ chối, SSA/REC gợi ý lại (EC-FRG-023). |
| BR | BR-FRG-003, BR-FRG-010, BR-FRG-023, BR-FRG-024, BR-FRG-027 |
| Permissions | In-process: không; API: PERM-FRG-004 |
| Requirements | FR-FRG-006, FR-FRG-011 |
| AC | AC-FRG-027, AC-FRG-028, AC-FRG-034, AC-FRG-035 |

## UC-FRG-010 — Xử lý cảnh báo khu vực phân mảnh cao

| Mục | Nội dung |
|---|---|
| Actors | Operator, Organizer (xác nhận); Analyst, Venue Manager (xem); System (sinh, tự đóng) |
| Trigger | Thông báo từ Notification Center (MOD-14) hoặc WS `fragmentation.alert_raised`; mở SCR-FRG-008 |
| Preconditions | Cảnh báo `OPEN`; actor có PERM-FRG-010 (xem), PERM-FRG-011 (xác nhận) trong scope |
| Postconditions | `ACKNOWLEDGED` kèm ghi chú và audit `FRG_ALERT_ACKNOWLEDGED`; hệ thống tự `RESOLVED`/`EXPIRED` |
| Main flow | 1. API-FRG-020 lấy danh sách cảnh báo mở. 2. Mở chi tiết: chỉ số khu vực, năng lực nhóm, lịch sử snapshot. 3. Mở heatmap khu vực (SCR-FRG-002, `metric = ZONE_INDEX`). 4. Chọn hành động ở module khác: xem đề xuất (SCR-FRG-004), yêu cầu Organizer chỉnh trọng số SSA, lên lô GSO. 5. Xác nhận cảnh báo (API-FRG-021). |
| Alternative | A1. Không xác nhận; snapshot sau cho thấy chỉ số dưới ngưỡng − biên → `RESOLVED` tự động. A2. Đóng bán/hoãn/hủy suất diễn → `EXPIRED`. |
| Exception | E1. 409 `FRG_ALERT_ALREADY_CLOSED` khi cảnh báo đã `RESOLVED`/`EXPIRED`. E2. 409 `FRG_VERSION_CONFLICT` khi hai người xác nhận cùng lúc. E3. 404 `FRG_ALERT_NOT_FOUND` (ngoài scope). |
| BR | BR-FRG-019, BR-FRG-026 |
| Permissions | PERM-FRG-010, PERM-FRG-011 |
| Requirements | FR-FRG-010 |
| AC | AC-FRG-032, AC-FRG-033 |

## UC-FRG-011 — So sánh hiệu quả trước và sau tối ưu

| Mục | Nội dung |
|---|---|
| Actors | Analyst, Organizer, Operator; System: MOD-15 GSO, MOD-12 RCV (yêu cầu snapshot ngữ cảnh), MOD-19 TWN (thư viện) |
| Trigger | Lô GSO hoàn tất (`allocation.batch.completed`), phương án tái phân bổ thực thi (`recovery.plan.executed`); người dùng chọn hai snapshot trên SCR-FRG-007/SCR-FRG-009 |
| Preconditions | Hai snapshot đã hoàn tất cùng performance, cùng schema |
| Postconditions | Không thay đổi dữ liệu (snapshot `POST_CHANGE` do hệ thống tạo theo WF-FRG-007) |
| Main flow | 1. Trước khi thực thi, GSO/RCV gọi `requestContextSnapshot(PRE_CHANGE, contextRef)`. 2. Khi nhận sự kiện hoàn tất, FRG tạo snapshot `POST_CHANGE` cùng `contextRef`. 3. Người dùng mở SCR-FRG-009 từ trang lô/phương án hoặc chọn tay hai snapshot. 4. API-FRG-022 trả before/after/delta tổng và theo khu vực. |
| Alternative | A1. Không có `PRE_CHANGE` → baseline gần nhất, `baselineApproximate = true`. A2. Khác seat map version (sau WF21) → chỉ so chỉ số tổng, `mapVersionChanged = true`. |
| Exception | E1. 409 `FRG_COMPARISON_INCOMPATIBLE` (khác performance/schema). E2. 409 `FRG_SNAPSHOT_NOT_READY`. |
| BR | BR-FRG-008, BR-FRG-017, BR-FRG-028 |
| Permissions | PERM-FRG-001 (+ PERM-FRG-005 cho trường tiền) |
| Requirements | FR-FRG-012 |
| AC | AC-FRG-036, AC-FRG-037 |

## UC-FRG-012 — Xem phân mảnh theo khu vực, năng lực phục vụ nhóm và nhu cầu theo nhóm

| Mục | Nội dung |
|---|---|
| Actors | Organizer, Operator, Analyst; Venue Manager (theo venue, chỉ phần không có dự báo tiền) |
| Trigger | Mở tab "Khu vực & nhóm" (SCR-FRG-001) hoặc tab "Nhu cầu theo nhóm" (SCR-FRG-003) |
| Preconditions | Snapshot `COMPLETED` |
| Postconditions | Không thay đổi dữ liệu |
| Main flow | 1. API-FRG-015 (`zoneType = SECTION` hoặc `TIER`): ghế trống, số cụm, kích thước TB, cụm dài nhất, `singleSeatRatio`, `FI_zone`, năng lực nhóm 2–6, mức rủi ro. 2. API-FRG-016 liệt kê hàng bị chia của khu vực đã chọn. 3. API-FRG-017: số nhóm kỳ vọng theo cỡ, so với năng lực phục vụ, `shortfall_k`. 4. Bấm một hàng → SCR-FRG-002 tại vị trí hàng. |
| Alternative | A1. Chỉ còn ghế đơn → banner "Còn N ghế trống nhưng không xếp được nhóm từ 2 người" (EC-FRG-019). |
| Exception | E1. 404 `FRG_SNAPSHOT_NOT_FOUND`. E2. 400 `FRG_INVALID_QUERY` (`zoneType` sai). |
| BR | BR-FRG-024, BR-FRG-025, BR-FRG-029 |
| Permissions | PERM-FRG-001 (khu vực, hàng), PERM-FRG-005 (nhu cầu theo nhóm) |
| Requirements | FR-FRG-001, FR-FRG-002, FR-FRG-003, FR-FRG-009 |
| AC | AC-FRG-023, AC-FRG-024, AC-FRG-025, AC-FRG-026, AC-FRG-030 |

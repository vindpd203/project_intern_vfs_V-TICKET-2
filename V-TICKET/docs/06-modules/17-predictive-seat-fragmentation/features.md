# Features — MOD-17 FRG

> Mỗi FEAT-FRG-NNN tương ứng requirement FR-FRG-NNN (cùng số) trong [functional-requirements.md](../../04-requirements/functional-requirements.md).
> Implementation Status của mọi feature: **⬜ Not Started (Planned)**.
> Ký hiệu chung: *segment* (= *cụm ghế trống*, free cluster) = dãy tối đa ghế `AVAILABLE` liền nhau trong một hàng; *orphan* = ghế lẻ (BR-FRG-004).
> Phân loại 8 trạng thái ghế (BR-FRG-003): `HELD`, `PAYMENT_PENDING`, `RECOVERY_HOLD` được coi là **đã chiếm** khi dự báo; `MAINTENANCE`, `BLOCKED`, `RESERVED` là **không bán được** (đóng vai trò biên, không tính vào ghế trống).
> Role theo đặc tả v2: Organizer, Analyst, Operator. Phase: **Phase 3 — Tối ưu chỗ ngồi** ([spec-v2-mapping.md §2](../../04-requirements/spec-v2-mapping.md#2-ưu-tiên-5-phase-thay-cho-mvpp1p2)); phần dùng mô hình MOD-11 thuộc Phase 5.

## Ánh xạ đặc tả v2

Nguồn: [product-specification-v2.md](../../04-requirements/product-specification-v2.md) mục **M17. Predictive Seat Fragmentation** (danh sách "Chức năng" và "Ví dụ minh họa"). Đặc tả không đánh số con cho M17; cột "#" đánh số theo thứ tự bullet (17.1–17.13).

| # | Bullet đặc tả | FEAT | Độ phủ | Ghi chú |
|---|---|---|---|---|
| 17.1 | Phát hiện ghế lẻ | FEAT-FRG-002 | Đã có | Orphan theo `k_min` (BR-FRG-004, BR-FRG-005) |
| 17.2 | Phát hiện dãy ghế bị chia nhỏ | FEAT-FRG-001 | Mở rộng | Hàng bị chia (`splitRows`, `splitSeverity`) — BR-FRG-025, API-FRG-016 |
| 17.3 | Đếm số cụm ghế trống | FEAT-FRG-001 | Đã có | `segmentCount` |
| 17.4 | Tính kích thước cụm ghế trung bình | FEAT-FRG-001 | Đã có | `meanSegmentLength` |
| 17.5 | Tính tỷ lệ ghế đơn | FEAT-FRG-002 | Mở rộng | `singleSeatRatio` (BR-FRG-025), phân biệt với `orphanRate` |
| 17.6 | Tính số nhóm 2, 3, 4, 5, 6 người còn có thể phục vụ | FEAT-FRG-009 | Mới | `servableGroups[k]` — BR-FRG-024 |
| 17.7 | Tính mức độ phân mảnh theo khu vực | FEAT-FRG-001 | Mở rộng | Bảng khu vực (section/tier): `FI_zone`, `zoneFragmentationScore`, mức rủi ro — API-FRG-015 |
| 17.8 | Dự báo phân mảnh sau mỗi lựa chọn | FEAT-FRG-006 | Mở rộng | Chỉ số trước/sau cho từng phương án, so sánh 2–10 phương án — API-FRG-018 |
| 17.9 | Dự báo nhu cầu đặt vé theo nhóm | FEAT-FRG-003 | Mở rộng | Số nhóm kỳ vọng theo cỡ trong thời gian bán còn lại; nguồn mô hình MOD-11 (Phase 5) hoặc thống kê — BR-FRG-029, API-FRG-017 |
| 17.10 | Cảnh báo khu vực có nguy cơ phân mảnh cao | FEAT-FRG-010 | Mới | `fragmentation.alert.raised`, BR-FRG-026 |
| 17.11 | Đề xuất vị trí thay thế | FEAT-FRG-011 | Mới | BR-FRG-027 |
| 17.12 | Hiển thị bản đồ nhiệt phân mảnh | FEAT-FRG-007 | Mở rộng | Tham số `metric` (`RISK`/`ORPHAN`/`ZONE_INDEX`), viền khu vực có cảnh báo |
| 17.13 | So sánh hiệu quả trước và sau tối ưu | FEAT-FRG-012 | Mới | Snapshot `PRE_CHANGE`/`POST_CHANGE` quanh lô GSO, phương án RCV — BR-FRG-028 |
| Ví dụ | Hàng 8 ghế trống, mua 4: A (ghế 3–6) để lại 2 cụm 2 ghế; B (ghế 1–4) để lại 1 cụm 4 ghế; ưu tiên B khi chất lượng tương đương | FEAT-FRG-006, FEAT-FRG-011 | Mở rộng | BR-FRG-023, AC-FRG-027, AC-FRG-028, [algorithms.md §2.8](algorithms.md#28-so-sánh-phương-án-và-quy-tắc-hòa-feat-frg-006-feat-frg-011) |

Tổng: **13 bullet** — Đã có 3 · Mở rộng 6 · Mới 4 · Thuộc module khác 0. Chức năng dùng chung liên quan (không phải bullet của M17): thông báo cảnh báo/đề xuất gửi qua Notification Center MOD-14 (FRG phát domain event + cung cấp template); báo cáo định kỳ và xuất Excel/PDF qua khung báo cáo MOD-11 (FRG giữ xuất CSV API-FRG-014); audit qua `AuditService` (kernel `audit_logs`), tra cứu ở MOD-20. FRG không có luồng phê duyệt.

## Tổng quan

| FEAT | Tên | Actor chính | Phase | API | Màn hình |
|---|---|---|---|---|---|
| FEAT-FRG-001 | Phát hiện cụm ghế trống, hàng bị chia, phân mảnh theo khu vực | Analyst, Organizer, Operator, System | Phase 3 | API-FRG-001..005, 015, 016 | SCR-FRG-001, SCR-FRG-007 |
| FEAT-FRG-002 | Phát hiện ghế lẻ, tỷ lệ ghế đơn | Organizer, Analyst, Operator | Phase 3 | API-FRG-005 | SCR-FRG-001 |
| FEAT-FRG-003 | Phân tích quy mô nhóm và dự báo nhu cầu theo nhóm | Analyst, Organizer | Phase 3 (mô hình MOD-11: Phase 5) | API-FRG-006, 017 | SCR-FRG-003 |
| FEAT-FRG-004 | Dự báo khả năng bán ghế | Organizer, Analyst | Phase 3 | API-FRG-007 | SCR-FRG-003 |
| FEAT-FRG-005 | Dự báo doanh thu bị mất | Organizer, Accountant, Analyst | Phase 3 | API-FRG-007, API-FRG-014 | SCR-FRG-003 |
| FEAT-FRG-006 | Đánh giá ảnh hưởng và dự báo phân mảnh sau mỗi lựa chọn | SSA/GSO (system), Analyst | Phase 3 | API-FRG-008, 018 + service nội bộ | SCR-FRG-005 |
| FEAT-FRG-007 | Bản đồ nhiệt phân mảnh | Operator, Organizer, Venue Manager | Phase 3 | API-FRG-009 + WS | SCR-FRG-002 |
| FEAT-FRG-008 | Đề xuất phương án tối ưu | Organizer, Operator | Phase 3 | API-FRG-010, API-FRG-011 | SCR-FRG-004 |
| FEAT-FRG-009 | Năng lực phục vụ nhóm 2–6 người | Organizer, Analyst, Operator, System | Phase 3 | API-FRG-004, 015 | SCR-FRG-001, SCR-FRG-009 |
| FEAT-FRG-010 | Cảnh báo khu vực có nguy cơ phân mảnh cao | Operator, Organizer, System | Phase 3 | API-FRG-020, 021 + WS | SCR-FRG-008 |
| FEAT-FRG-011 | Đề xuất vị trí thay thế | SSA/REC (system), Analyst, Organizer, Operator | Phase 3 | API-FRG-019 + service nội bộ | SCR-FRG-005 |
| FEAT-FRG-012 | So sánh hiệu quả trước và sau tối ưu | Analyst, Organizer, Operator, System | Phase 3 (dữ liệu từ RCV: Phase 4; TWN: Phase 5) | API-FRG-022 | SCR-FRG-009 |

Chính sách cấu hình (API-FRG-012/013, SCR-FRG-006) phục vụ FEAT-FRG-001, 002, 007, 008, 010, 011.

---

## FEAT-FRG-001 — Phát hiện cụm ghế trống

| Mục | Nội dung |
|---|---|
| Mô tả | Duyệt mọi hàng ghế có số của suất diễn, nhóm ghế `AVAILABLE` liền nhau thành segment (dừng tại lối đi, khoảng trống, ranh giới section/tier, ghế không trống); lưu kết quả vào một snapshot bất biến |
| Mục đích | Nền tảng cho mọi phân tích khác (orphan, dự báo, heatmap, Δ tác động) |
| Actor | Analyst, Organizer, Operator (theo yêu cầu); System scheduler (định kỳ) |
| Điều kiện trước | Performance ở `ON_SALE`, `SALES_PAUSED`, `SALES_CLOSED`; hoặc `IN_PROGRESS`/`POSTPONED` với trigger on-demand, `PRE_CHANGE`, `POST_CHANGE` (BR-FRG-012); `performance_seats` đã sinh; seat map version `PUBLISHED` |
| Điều kiện sau | 1 bản ghi `fragmentation_snapshots` trạng thái `COMPLETED` (hoặc `FAILED` có lý do); snapshot cũ cùng performance → `SUPERSEDED`; phát `fragmentation.snapshot.completed` |
| Input | `performanceId`, `trigger` (`SCHEDULED`/`ON_DEMAND`/`SALES_CLOSED`/`PRICE_CHANGED`/`PRE_CHANGE`/`POST_CHANGE`/`SIMULATION`), `contextType`/`contextRef` (với `PRE_CHANGE`/`POST_CHANGE`), policy hiệu lực |
| Output | Danh sách segment `{sectionId, rowId, startSeatId, endSeatId, length, tierId}`; thống kê `segmentCount`, `availableEligible`, `meanSegmentLength`, histogram độ dài; `inventoryWatermark`, `asOf` |
| Business Rules | BR-FRG-001, 002, 003, 005, 011, 012, 013, 018, 022 |
| Main Flow | 1. Nhận trigger → kiểm tra trạng thái performance. 2. Tạo snapshot `PENDING` → `RUNNING`. 3. Mở transaction chỉ đọc `REPEATABLE READ`, ghi `inventoryWatermark`. 4. Nạp đồ thị kề (cache theo seat map version). 5. Quét từng hàng (run-length). 6. Tính thống kê, lưu JSONB. 7. `COMPLETED`, đánh dấu snapshot trước `SUPERSEDED`. |
| Alternative Flow | A1. Đã có snapshot `RUNNING` cùng performance → trả snapshot đó (dedupe). A2. Không có thay đổi tồn kho từ snapshot trước (watermark không đổi) với trigger `SCHEDULED` → bỏ qua, không tạo bản ghi. |
| Exception Flow | E1. Performance `SCHEDULED`/`CANCELLED`/`COMPLETED` → 409 `FRG_PERFORMANCE_NOT_ANALYZABLE`. E2. Gọi on-demand < 60 giây sau lần trước → 429 `FRG_SNAPSHOT_THROTTLED`. E3. Worker chết → snapshot quá `fragmentation.run_timeout_seconds` → `FAILED` (`WORKER_TIMEOUT`), retry tối đa 3 lần. E4. Performance bị hủy giữa chừng → `FAILED` (`PERFORMANCE_CANCELLED`). |
| Validation | `performanceId` UUID tồn tại, trong scope của người gọi; `trigger` thuộc enum; xem [validations.md](validations.md) |
| Permissions | PERM-FRG-001 (đọc), PERM-FRG-002 (tạo theo yêu cầu) |
| Màn hình | SCR-FRG-001, SCR-FRG-007 |
| API | API-FRG-001, 002, 003, 004, 005, 015, 016 |
| Dependencies | BKG (đọc tồn kho), MAP (hình học), EVT (trạng thái performance), OPS (job runner) |
| Mở rộng (đặc tả v2) | (a) **Hàng bị chia nhỏ** (17.2): hàng có ≥ 2 segment được đánh dấu `split`, kèm `freeInRow`, `segmentsInRow`, `longestRun`, `splitSeverity = 1 − longestRun/freeInRow`; `summary.splitRowCount` (BR-FRG-025), liệt kê qua API-FRG-016. (b) **Phân mảnh theo khu vực** (17.7): `summary.zones[]` theo section (mặc định) và theo tier — ghế trống, số cụm, kích thước TB, cụm dài nhất, `FI_zone`, `singleSeatRatio`, năng lực nhóm (FEAT-FRG-009), `zoneFragmentationScore`, mức LOW/MEDIUM/HIGH (BR-FRG-019, BR-FRG-025) — API-FRG-015. (c) Phân loại 8 trạng thái ghế theo BR-FRG-003. (d) Trigger `PRE_CHANGE`/`POST_CHANGE` phục vụ so sánh trước/sau (FEAT-FRG-012) |
| Priority | Phase 3 — cả hàm thư viện `computeSegments` (SSA cần trong cùng phase, [spec-v2-mapping.md §2](../../04-requirements/spec-v2-mapping.md#2-ưu-tiên-5-phase-thay-cho-mvpp1p2)) lẫn snapshot, API, UI |
| Acceptance Criteria | AC-FRG-001, AC-FRG-002, AC-FRG-003, AC-FRG-022, AC-FRG-023, AC-FRG-024, AC-FRG-031 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-FRG-002 — Phát hiện ghế lẻ

| Mục | Nội dung |
|---|---|
| Mô tả | Từ segment, đánh dấu orphan: segment có độ dài < `fragmentation.k_min` (mặc định 2) nằm giữa hai "biên đóng" (ghế đã giữ/bán, lối đi, đầu/cuối hàng). Loại trừ ghế đơn cấu trúc (hàng/box 1 chỗ) và chỗ xe lăn |
| Mục đích | Đo `orphanRate` (chỉ số kiểm chứng mindmap) và chỉ ra ghế khó bán |
| Actor | Organizer, Analyst, Operator |
| Điều kiện trước | Snapshot `COMPLETED` (hoặc gọi hàm thư viện với trạng thái ghế trong bộ nhớ) |
| Điều kiện sau | Snapshot chứa `orphanSeats`, `orphanRate`, danh sách orphan theo section |
| Input | Segments, policy (`k_min`, `held_as_taken`) |
| Output | `orphans[] {seatId, sectionId, rowId, boundaryLeft, boundaryRight, tierId, priceVnd}`; `orphanSeats`, `orphanRate = orphanSeats / N_sell` (BR-FRG-006) |
| Business Rules | BR-FRG-003, 004, 005, 006 |
| Main Flow | 1. Với mỗi segment, nếu `length < k_min` và không thuộc loại trừ → orphan. 2. Ghi lý do biên (`SOLD`, `HELD`, `PAYMENT_PENDING`, `RECOVERY_HOLD`, `BLOCKED`, `MAINTENANCE`, `RESERVED`, `AISLE`, `ROW_END`). 3. Tổng hợp theo section. |
| Alternative Flow | A1. `held_as_taken=false` → ghế `HELD` (hold `ACTIVE`) coi như trống khi tính segment (xem phân mảnh "nếu mọi hold hết hạn"); ghế `PAYMENT_PENDING`, `RECOVERY_HOLD` vẫn là đã chiếm. |
| Exception Flow | E1. `availableEligible = 0` → `orphanRate = 0`, UI hiển thị "Hết ghế trống". |
| Validation | `k_min` ∈ {2, 3, 4} |
| Permissions | PERM-FRG-001 |
| Màn hình | SCR-FRG-001 |
| API | API-FRG-005 (`type=ORPHAN`) |
| Dependencies | FEAT-FRG-001 |
| Mở rộng (đặc tả v2) | **Tỷ lệ ghế đơn** (17.5): `singleSeatRatio = #{segment có L = 1} / availableEligible` — đo mọi ghế trống đứng một mình (kể cả khi `k_min` = 3–4 hoặc ghế cạnh lối đi), khác `orphanRate` (mẫu số N_sell, theo `k_min`, loại trừ BR-FRG-005). Dashboard hiển thị cả hai, ghi rõ mẫu số (BR-FRG-025). Tình huống đặc tả "100 ghế trống đều là ghế đơn" → `singleSeatRatio = 1`, `servableGroups[k≥2] = 0` |
| Priority | Phase 3 (hàm `detectOrphans` dùng cho SSA cùng phase) |
| Acceptance Criteria | AC-FRG-004, AC-FRG-005, AC-FRG-006, AC-FRG-025 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-FRG-003 — Phân tích quy mô nhóm khách hàng

| Mục | Nội dung |
|---|---|
| Mô tả | Ước lượng phân bố `p_k` = xác suất một lượt mua có k vé (k = 1..`order.max_tickets`) từ đơn `PAID` của suất diễn hiện tại và các suất cùng sự kiện, trộn với phân bố tiên nghiệm khi mẫu nhỏ |
| Mục đích | Đầu vào cho dự báo khả năng bán (FEAT-FRG-004) và đề xuất (FEAT-FRG-008) |
| Actor | Analyst, Organizer |
| Điều kiện trước | Có ít nhất 1 đơn `PAID` hoặc có phân bố tiên nghiệm cấu hình |
| Điều kiện sau | `groupSizeDistribution` lưu trong snapshot kèm `sampleSize`, `confidence` (`NORMAL`/`LOW_CONFIDENCE`) |
| Input | Số vé mỗi đơn `PAID` (chỉ số đếm, không định danh khách), `fragmentation.prior_distribution`, `fragmentation.min_sample_orders` |
| Output | `{k: p_k}` với Σp_k = 1, `sampleSize`, `confidence`, `source` (`OBSERVED`/`BLENDED`/`PRIOR`) |
| Business Rules | BR-FRG-007, BR-FRG-016 |
| Main Flow | 1. Đếm `n_k` theo số vé đơn. 2. Gộp bucket < 10 đơn vào bucket kề. 3. `p_k = (n_k + α·π_k)/(n + α)`. 4. Gắn `confidence`. |
| Alternative Flow | A1. `n < min_sample_orders` → `confidence = LOW_CONFIDENCE`, α tăng (xem [algorithms.md](algorithms.md) §2.1). A2. Phase 5: thay bằng dự báo từ mô hình AIM khi có model `PROMOTED`. |
| Exception Flow | E1. Không có đơn và không có prior → dùng prior mặc định nền tảng (fixture `fx-groupsize-default` của [benchmark-strategy.md](../../11-algorithms/benchmark-strategy.md): 1:0.25, 2:0.40, 3:0.10, 4:0.15, 5:0.05, 6:0.05 — giả định, cần hiệu chỉnh). |
| Validation | Prior: 6 giá trị ≥ 0, tổng = 1 ± 1e-6 |
| Permissions | PERM-FRG-005 |
| Màn hình | SCR-FRG-003 |
| API | API-FRG-006, API-FRG-017 |
| Dependencies | BKG (đếm đơn, chỉ đọc), EVT (`order.max_tickets`, thời điểm đóng bán), AIM (Phase 5 — dự báo nhu cầu FEAT-AIM-005) |
| Mở rộng (đặc tả v2) | **Dự báo nhu cầu đặt vé theo nhóm** (17.9): số nhóm kỳ vọng mỗi cỡ k còn đến trước khi đóng bán `D_k = Ô_rem · p_k`, `Ô_rem` = số đơn kỳ vọng còn lại. Nguồn: (a) Phase 3 — tốc độ bán gần đây × thời gian còn lại (`source = STATISTICAL`); (b) chưa có lịch sử bán → `default_demand_factor` (`source = ASSUMED`); (c) Phase 5 — dự báo nhu cầu của MOD-11 (FEAT-AIM-005, model `PRODUCTION`) quy về số đơn (`source = AIM_MODEL`). So với năng lực phục vụ (FEAT-FRG-009): `shortfall_k = max(0, D_k − servableGroups[k])` là chỉ báo từng k, không cộng dồn. Luôn gắn nhãn "Dự báo", không PII (BR-FRG-008, BR-FRG-016, BR-FRG-029) — API-FRG-017 |
| Priority | Phase 3 (nguồn mô hình MOD-11: Phase 5) |
| Acceptance Criteria | AC-FRG-007, AC-FRG-008, AC-FRG-026 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-FRG-004 — Dự báo khả năng bán ghế

| Mục | Nội dung |
|---|---|
| Mô tả | Với mỗi segment độ dài L, tính số ghế kỳ vọng bán được `E(L)` và xác suất lấp đầy `P_full(L)` bằng quy hoạch động trên phân bố nhóm và hệ số cầu λ |
| Mục đích | Biết cụm nào sẽ tồn; phân biệt "ghế trống" và "ghế khó bán" |
| Actor | Organizer, Analyst |
| Điều kiện trước | Snapshot `COMPLETED` có segments và group-size distribution |
| Điều kiện sau | Snapshot có `forecast.segments[] {segmentId, L, expectedSold, pFull, risk}` và `forecast.expectedUnsoldSeats`, `fragmentationScore` |
| Input | Segments, `p_k`, λ (từ cầu còn lại ước tính / số segment mở, giới hạn [0,1]) |
| Output | `E(L)`, `P_full(L)`, `risk = 1 − E(L)/L`, `modelVersion`, nhãn "Dự báo" |
| Business Rules | BR-FRG-006, BR-FRG-008 |
| Main Flow | 1. Tính bảng DP E(L), P_full(L) cho L = 1..L_max một lần. 2. Tra bảng cho từng segment. 3. Tổng hợp theo section và toàn suất. |
| Alternative Flow | A1. `confidence = LOW_CONFIDENCE` → hiển thị cảnh báo độ tin cậy thấp. |
| Exception Flow | E1. λ không ước tính được (chưa có lịch sử bán) → λ = `fragmentation.default_demand_factor` (mặc định 1.0) và gắn cờ `ASSUMED_DEMAND`. |
| Validation | 0 ≤ E(L) ≤ L; 0 ≤ P_full ≤ 1 (assert trong thư viện) |
| Permissions | PERM-FRG-005 |
| Màn hình | SCR-FRG-003 |
| API | API-FRG-007 |
| Dependencies | FEAT-FRG-001, FEAT-FRG-003; AIM (Phase 5, ước tính cầu) |
| Priority | Phase 3 |
| Acceptance Criteria | AC-FRG-009, AC-FRG-010 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-FRG-005 — Dự báo doanh thu bị mất

| Mục | Nội dung |
|---|---|
| Mô tả | Doanh thu kỳ vọng mất `ELR = Σ_segment avgPrice(seg) × (L − E(L))`, theo VND nguyên, tổng hợp theo section/tier/suất diễn |
| Mục đích | Lượng hóa tác động tài chính của phân mảnh để ưu tiên hành động |
| Actor | Organizer, Accountant (chỉ số tổng), Analyst |
| Điều kiện trước | FEAT-FRG-004 đã tính; giá hiện hành lấy được từ PRC |
| Điều kiện sau | `forecast.expectedLostRevenueVnd`, breakdown theo section/tier; `priceAsOf` |
| Input | Forecast segment, giá theo ghế/tier tại `asOf` |
| Output | `expectedLostRevenueVnd` (BIGINT), `orphanRevenueAtRiskVnd` (tổng giá các orphan) |
| Business Rules | BR-FRG-008, BR-FRG-009 |
| Main Flow | 1. Lấy giá theo tier/ghế từ PRC (một lần cho snapshot). 2. Nhân, làm tròn xuống từng segment. 3. Tổng hợp. |
| Alternative Flow | A1. Nhận `pricing.price.changed` cho performance → tính lại phần doanh thu trên snapshot mới nhất (không đổi segments), ghi `priceAsOf` mới vào bản tính lại (snapshot mới với trigger `PRICE_CHANGED`). |
| Exception Flow | E1. PRC không phản hồi → dùng giá tier gốc từ EVT, gắn cờ `PRICE_FALLBACK`. |
| Validation | Giá ≥ 0, số nguyên VND |
| Permissions | PERM-FRG-005, PERM-FRG-009 |
| Màn hình | SCR-FRG-003 |
| API | API-FRG-007, API-FRG-014 |
| Dependencies | PRC, EVT, FEAT-FRG-004 |
| Priority | Phase 3 (giá động MOD-07 có từ Phase 4; trước đó dùng bảng giá tĩnh — lát cắt tối thiểu của PRC) |
| Acceptance Criteria | AC-FRG-011, AC-FRG-012 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-FRG-006 — Đánh giá ảnh hưởng của từng lượt đặt

| Mục | Nội dung |
|---|---|
| Mô tả | Hàm thuần `evaluateImpact(rowState, candidateSeats, policy, model)` tính chênh lệch phân mảnh trước/sau khi ứng viên (tập ghế sắp giữ) chuyển sang "taken": số phần dư thành ghế lẻ Δ⁺_orph (tiêu chí cơ bản, theo số đoạn dư của FRG, khác Δ ròng SSA sử dụng), ΔU và Δ ELR (tiêu chí mở rộng, lý thuyết chung §3.4); trả `fragmentationCriterion ∈ [0,1]` |
| Mục đích | Cung cấp tiêu chí Fragmentation cho chấm điểm của SSA (MOD-06), mục tiêu phụ của GSO (MOD-15), và what-if cho Analyst |
| Actor | System (SSA, GSO, REC gián tiếp qua SSA, TWN); Analyst (what-if qua API) |
| Điều kiện trước | Ứng viên gồm ghế `AVAILABLE` cùng performance; trạng thái hàng liên quan được nạp |
| Điều kiện sau | Không thay đổi dữ liệu nào (hàm thuần); what-if API ghi log truy cập, không ghi snapshot |
| Input | `candidateSeatIds[]` (1..`order.max_tickets`), trạng thái các hàng chứa ứng viên, policy, bảng E(L) (khi có forecast) |
| Output | `{orphanPiecesCreated, deltaOrphanSeats, deltaExpectedUnsold, deltaExpectedLostRevenueVnd, fragmentationCriterion}`; tiêu chí cơ bản `fragmentationCriterion = 1 − orphanPiecesCreated/2` ([algorithms.md](algorithms.md) §2.4) |
| Business Rules | BR-FRG-001, BR-FRG-004, BR-FRG-010 |
| Main Flow | 1. Xác định segment chứa từng ghế ứng viên (tìm nhị phân trên chỉ mục segment theo hàng). 2. Tách segment thành các phần còn lại. 3. Tính chỉ số trước/sau chỉ trên segment bị ảnh hưởng. 4. Trả Δ. |
| Alternative Flow | A1. Ứng viên tách → cộng Δ từng run bị ảnh hưởng đúng một lần, kể cả hai đoạn qua lối đi và ba hàng GROUP. |
| Exception Flow | E1. Ghế ứng viên không `AVAILABLE` trong trạng thái truyền vào → lỗi `FRG_CANDIDATE_INVALID` (API 422; thư viện ném lỗi domain). E2. Cổng đối chiếu vượt ngân sách → SSA dùng `orphanDelta` và khóa hòa cục bộ cho toàn pool, ghi `fragmentationSource=LOCAL` theo [BR-SSA-032](../06-smart-seat-allocation/business-rules.md). |
| Validation | 1 ≤ `size(C)` ≤ `order.max_tickets`; ghế không trùng; cùng performance |
| Permissions | Gọi trong process: không cần permission (service nội bộ). API what-if: PERM-FRG-004 |
| Màn hình | SCR-FRG-005 |
| API | API-FRG-008, API-FRG-018; interface nội bộ `FragmentationImpactPort.evaluate()`, `FragmentationImpactPort.compareOptions()` |
| Dependencies | FEAT-FRG-001, 002, 004, 009 |
| Mở rộng (đặc tả v2) | **Dự báo phân mảnh sau mỗi lựa chọn** (17.8): hàm trả thêm `metricsBefore`/`metricsAfter` trên hàng bị ảnh hưởng và khu vực chứa ứng viên — số cụm, cụm dài nhất, ghế lẻ, ghế đơn, năng lực phục vụ nhóm 2–6 — và `tieBreakKey` (BR-FRG-023). API-FRG-018 nhận 2–10 phương án cùng số ghế và trả chỉ số từng phương án + phương án ưu tiên theo phân mảnh. Ví dụ đặc tả (hàng 8 ghế trống, mua 4): A (ghế 3–6) → 2 cụm, dài nhất 2, không phục vụ thêm nhóm 4; B (ghế 1–4) → 1 cụm, dài nhất 4, phục vụ được nhóm 4 → ưu tiên B. Với `k_min = 2`, tiêu chí cơ bản của cả A và B đều = 1 nên phân biệt bằng `tieBreakKey` ([algorithms.md §2.8](algorithms.md#28-so-sánh-phương-án-và-quy-tắc-hòa-feat-frg-006-feat-frg-011)) |
| Priority | Phase 3 |
| Acceptance Criteria | AC-FRG-013, AC-FRG-014, AC-FRG-015, AC-FRG-027, AC-FRG-028 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-FRG-007 — Heatmap rủi ro

| Mục | Nội dung |
|---|---|
| Mô tả | Mỗi ghế `AVAILABLE` nhận `risk = 1 − E(L)/L` của segment chứa nó (chế độ cơ bản khi chưa có forecast: orphan = 1, còn lại 0) và `level` LOW/MEDIUM/HIGH theo ngưỡng; tổng hợp theo section cho mức zoom xa. Dữ liệu cấp cho lớp heatmap của MOD-03 |
| Mục đích | Nhìn trực quan khu vực tồn ghế trên sơ đồ Canvas |
| Actor | Operator (Ops Center), Organizer, Venue Manager (theo venue) |
| Điều kiện trước | Snapshot `COMPLETED` |
| Điều kiện sau | Client nhận heatmap; khi snapshot mới hoàn tất, server đẩy `fragmentation.heatmap_updated` qua `/ws` |
| Input | `snapshotId` hoặc `performanceId` (latest), `granularity` (`SEAT`/`SECTION`) |
| Output | `cells[] {seatId\|sectionId, risk, level}` (nén: chỉ ghế risk > 0), `thresholds`, `asOf` |
| Business Rules | BR-FRG-012, BR-FRG-019 |
| Main Flow | 1. Client mở lớp heatmap. 2. Gọi API-FRG-009. 3. Đăng ký room WS `performance:{id}:fragmentation`. 4. Nhận cập nhật khi có snapshot mới. |
| Alternative Flow | A1. Zoom xa → `granularity=SECTION`. |
| Exception Flow | E1. Chưa có snapshot → 404 `FRG_SNAPSHOT_NOT_FOUND`, UI hiện nút "Phân tích ngay" (nếu có PERM-FRG-002). E2. WS mất kết nối → client gọi lại API-FRG-004 để so `snapshotId`. |
| Validation | `granularity` ∈ enum |
| Permissions | PERM-FRG-003 |
| Màn hình | SCR-FRG-002 |
| API | API-FRG-009, API-FRG-004; WS `fragmentation.heatmap_updated` |
| Dependencies | FEAT-FRG-004, MAP (render), Realtime gateway |
| Mở rộng (đặc tả v2) | **Bản đồ nhiệt phân mảnh** (17.12): tham số `metric` = `RISK` (mặc định, như trên) \| `ORPHAN` (ghế lẻ = 1, còn lại 0) \| `ZONE_INDEX` (tô cả khu vực theo `zoneFragmentationScore`/mức, dùng khi zoom xa); khu vực có cảnh báo mở (FEAT-FRG-010) được viền nổi bật kèm nhãn chữ. Route theo portal mới (SCR-FRG-002) |
| Priority | Phase 3 |
| Acceptance Criteria | AC-FRG-016, AC-FRG-017, AC-FRG-029 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-FRG-008 — Đề xuất phương án tối ưu

| Mục | Nội dung |
|---|---|
| Mô tả | Sinh đề xuất tư vấn theo luật sau mỗi snapshot: `ORPHAN_DISCOUNT` (gửi PRC), `ALLOCATION_WEIGHT` (tăng trọng số Fragmentation ở SSA), `GLOBAL_OPTIMIZATION_MODE` (bật chế độ tránh ghế lẻ ở GSO), `QUOTA_RELEASE_REVIEW` (xem lại ghế `BLOCKED/QUOTA` tạo ghế lẻ — BKG). Organizer chấp nhận/bỏ qua; việc áp dụng thực hiện tại module đích |
| Mục đích | Chuyển phân tích thành hành động có thể đo, không tự động can thiệp tồn kho |
| Actor | Organizer (quyết định), Operator (chỉ loại ALLOCATION_*), System (sinh đề xuất) |
| Điều kiện trước | Snapshot `COMPLETED` có forecast; performance `ON_SALE`/`SALES_PAUSED` |
| Điều kiện sau | Bản ghi `fragmentation_recommendations` `PROPOSED`; quyết định chuyển `ACCEPTED`/`DISMISSED`; khi module đích phát sự kiện áp dụng tương ứng → `APPLIED` |
| Input | Snapshot, thời gian còn lại tới `SALES_CLOSED`, ngưỡng rủi ro |
| Output | `{type, targetModule, scope (seatIds/sectionId), rationale, expectedRecoverableRevenueVnd, expiresAt, deepLink}` |
| Business Rules | BR-FRG-014, BR-FRG-015, BR-FRG-019 |
| Main Flow | 1. Áp luật sinh đề xuất. 2. Xếp hạng theo `expectedRecoverableRevenueVnd`. 3. Phát `fragmentation.recommendation.proposed`; Notification Center (MOD-14) gửi thông báo Organizer theo template FRG. 4. Organizer chấp nhận → hệ thống mở deep link sang màn hình module đích đã điền sẵn tham số. |
| Alternative Flow | A1. Organizer bỏ qua kèm lý do → `DISMISSED`, luật không sinh lại cùng phạm vi trong `fragmentation.dismiss_cooldown_seconds` (mặc định 3600). |
| Exception Flow | E1. Hết TTL hoặc ghế mục tiêu không còn `AVAILABLE` ở snapshot mới → `EXPIRED`; quyết định trên đề xuất hết hạn → 409 `FRG_RECOMMENDATION_EXPIRED`. E2. Đã quyết định → 409 `FRG_RECOMMENDATION_ALREADY_DECIDED`. |
| Validation | `decision` ∈ {`ACCEPT`,`DISMISS`}; `reason` bắt buộc khi DISMISS (5–500 ký tự) |
| Permissions | PERM-FRG-006 (đọc), PERM-FRG-007 (quyết định) |
| Màn hình | SCR-FRG-004 |
| API | API-FRG-010, API-FRG-011 |
| Dependencies | PRC, SSA, GSO, BKG (module đích); EVT (thời điểm đóng bán); MOD-14 (gửi thông báo). `ORPHAN_DISCOUNT` dẫn tới chính sách giá của MOD-07 (phải được duyệt qua engine phê duyệt của MOD-01), không phải chương trình khuyến mãi/voucher của MOD-02 |
| Priority | Phase 3 (áp dụng `ORPHAN_DISCOUNT` cần MOD-07 Phase 4) |
| Acceptance Criteria | AC-FRG-018, AC-FRG-019 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-FRG-009 — Năng lực phục vụ nhóm 2–6 người

| Mục | Nội dung |
|---|---|
| Mô tả | Từ segment (snapshot hoặc trạng thái hàng trong bộ nhớ), với mỗi k = 2..`order.max_tickets` (mặc định 6) tính `servableGroups[k] = Σ_g ⌊L_g / k⌋` — số nhóm k người tối đa còn xếp được liền nhau nếu toàn bộ cầu còn lại là nhóm k — và `segmentsFitting[k]` = số segment có L ≥ k; tổng hợp theo performance và theo khu vực |
| Mục đích | Trả lời trực tiếp bài toán đặc tả: "còn 100 ghế trống nhưng có phục vụ được nhóm 4 người không?"; đầu vào cho cảnh báo (FEAT-FRG-010), quy tắc hòa (BR-FRG-023), dự báo thiếu chỗ theo nhóm (FEAT-FRG-003) và so sánh trước/sau (FEAT-FRG-012) |
| Actor | Organizer, Analyst, Operator (xem); System: SSA, GSO, RCV, TWN (gọi hàm thư viện) |
| Điều kiện trước | Snapshot `COMPLETED`, hoặc trạng thái hàng truyền vào hàm thư viện |
| Điều kiện sau | `summary.servableGroups`, `summary.segmentsFitting`, `summary.longestRun` và các trường tương ứng trong `summary.zones[]`; không ghi dữ liệu khác |
| Input | Segments đủ điều kiện (BR-FRG-002, 003, 005), `order.max_tickets`, `zoneType` |
| Output | `{servableGroups:{"2":…,"6":…}, segmentsFitting:{…}, longestRun, byZone:[{zoneId, servableGroups, segmentsFitting, longestRun}]}` |
| Business Rules | BR-FRG-003, BR-FRG-024 |
| Main Flow | 1. Lấy segments đủ điều kiện. 2. Với mỗi k, cộng ⌊L/k⌋ và đếm L ≥ k. 3. Tổng hợp theo khu vực. 4. Ghi vào `summary` của snapshot. |
| Alternative Flow | A1. `split_by_tier = false` → segment có thể vượt ranh giới hạng; UI chú thích "nhóm có thể phải mua hai hạng". A2. `order.max_tickets` < 6 → chỉ trả k ≤ giới hạn. A3. Ví dụ: segments [4], [2], [2] → k=2: 4, k=3: 1, k=4: 1, k=5: 0, k=6: 0. |
| Exception Flow | E1. Không còn ghế trống → mọi giá trị 0 (EC-FRG-001). E2. Chỉ còn ghế đơn → `servableGroups[k] = 0` ∀k ≥ 2 (EC-FRG-019). |
| Validation | Giá trị nguyên ≥ 0, không tăng theo k (assert thư viện) |
| Permissions | PERM-FRG-001 |
| Màn hình | SCR-FRG-001 (tab "Khu vực & nhóm"), SCR-FRG-009 |
| API | API-FRG-004 (`summary`), API-FRG-015; hàm thư viện `servableGroups()` |
| Dependencies | FEAT-FRG-001; EVT (`order.max_tickets`) |
| Priority | Phase 3 |
| Acceptance Criteria | AC-FRG-025, AC-FRG-030, AC-FRG-031 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-FRG-010 — Cảnh báo khu vực có nguy cơ phân mảnh cao

| Mục | Nội dung |
|---|---|
| Mô tả | Sau mỗi snapshot `COMPLETED` (không phải `SIMULATION`), đánh giá từng khu vực: đạt mức `HIGH` khi `zoneFragmentationScore ≥ risk_threshold_high` hoặc `FI_zone ≥ alert_zone_index_threshold`, khu vực còn ≥ `alert_min_free_seats` ghế trống, kéo dài `alert_consecutive_snapshots` snapshot liên tiếp → tạo `fragmentation_alerts` `OPEN` và phát `fragmentation.alert.raised`; tự `RESOLVED` khi chỉ số xuống dưới ngưỡng trừ biên trễ `alert_resolve_margin` (BR-FRG-026) |
| Mục đích | Cảnh báo sớm để Organizer/Operator hành động (đề xuất FEAT-FRG-008, tăng trọng số Fragmentation ở SSA, chạy lô GSO) trước khi khu vực chỉ còn ghế lẻ |
| Actor | System (sinh, tự đóng); Operator, Organizer (xác nhận); Analyst, Venue Manager (xem) |
| Điều kiện trước | Performance `ON_SALE`/`SALES_PAUSED`; snapshot `COMPLETED` có `summary.zones[]` |
| Điều kiện sau | Tối đa 1 cảnh báo `OPEN`/`ACKNOWLEDGED` mỗi (performance, loại khu vực, khu vực); outbox `fragmentation.alert.raised` cùng transaction; WS `fragmentation.alert_raised`; Notification Center (MOD-14) gửi in-app/email theo template `FRG_ZONE_ALERT` |
| Input | `summary.zones[]` của snapshot hiện tại và các snapshot `COMPLETED`/`SUPERSEDED` trước đó cùng performance; policy |
| Output | `{alertId, performanceId, zoneType, zoneId, severity:"HIGH", metrics:{zoneFragmentationScore, fi, singleSeatRatio, servableGroups, availableSeats}, firstSnapshotId, lastSnapshotId, status}` |
| Business Rules | BR-FRG-019, BR-FRG-025, BR-FRG-026 |
| Main Flow | 1. Nhận `fragmentation.snapshot.completed`. 2. Tính mức từng khu vực. 3. Khu vực đạt điều kiện, chưa có cảnh báo mở → INSERT `OPEN` + outbox `fragmentation.alert.raised` (một transaction). 4. Khu vực đã có cảnh báo mở → cập nhật `last_snapshot_id`, `metrics` (không phát lại event). 5. Khu vực có cảnh báo mở nhưng đã dưới ngưỡng − margin → `RESOLVED`, phát `fragmentation.alert.resolved`. |
| Alternative Flow | A1. Operator/Organizer xác nhận (API-FRG-021) kèm ghi chú → `ACKNOWLEDGED` (vẫn tự `RESOLVED` khi hết điều kiện). A2. Performance rời `ON_SALE`/`SALES_PAUSED` (`sales_closed`, `postponed`, `cancelled`) → mọi cảnh báo mở `EXPIRED`. |
| Exception Flow | E1. Hai snapshot hoàn tất gần nhau được xử lý song song → unique partial index chặn cảnh báo trùng; giao dịch thua chuyển sang cập nhật bản đang mở (EC-FRG-022). E2. Gửi thông báo lỗi → MOD-14 tự retry/phát `notification.delivery.failed`; trạng thái cảnh báo không đổi. |
| Validation | `note` 0–500 ký tự khi xác nhận; `version` khớp |
| Permissions | PERM-FRG-010 (xem), PERM-FRG-011 (xác nhận) |
| Màn hình | SCR-FRG-008; badge trên SCR-FRG-001, viền khu vực trên SCR-FRG-002 |
| API | API-FRG-020, API-FRG-021; WS `fragmentation.alert_raised`, `fragmentation.alert_resolved` |
| Dependencies | FEAT-FRG-001, 004, 009; MOD-14 (Notification Center, job runner); EVT (trạng thái performance) |
| Priority | Phase 3 |
| Acceptance Criteria | AC-FRG-032, AC-FRG-033 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-FRG-011 — Đề xuất vị trí thay thế

| Mục | Nội dung |
|---|---|
| Mô tả | Cho một phương án ứng viên k ghế (khách chọn tay hoặc SSA/REC đề xuất), tìm tối đa `max_alternatives` (mặc định 3) phương án cùng số ghế, cùng tier, trong phạm vi `alternative_scope` (mặc định cùng section), tổng giá niêm yết không cao hơn phương án gốc và **tốt hơn về phân mảnh** theo khóa so sánh BR-FRG-023. FRG chỉ xếp hạng theo phân mảnh; "chất lượng tương đương với khách" (khoảng cách, góc nhìn, liền kề…) do SSA đánh giá theo ngưỡng ε của SSA |
| Mục đích | Hiện thực ví dụ đặc tả: khách định chọn ghế 3–6 (để lại 2 cụm 2 ghế) được gợi ý ghế 1–4 (để lại 1 cụm 4 ghế) |
| Actor | System: MOD-06 SSA, MOD-18 REC (in-process qua `FragmentationAlternativesPort`), MOD-15 GSO; Analyst, Organizer, Operator (what-if qua API) |
| Điều kiện trước | Ghế ứng viên `AVAILABLE`, liền nhau trong một hàng hoặc theo mẫu tách hàng SSA cho phép; cùng performance |
| Điều kiện sau | Không ghi dữ liệu, không tạo hold; khách vẫn tự quyết định và giữ ghế qua BKG (`Idempotency-Key`) |
| Input | `candidateSeatIds[]`, `scope` (`SECTION`/`TIER`), `maxAlternatives` (1–10), trạng thái các hàng trong phạm vi, bảng E(L) nếu có |
| Output | `{original:{metricsAfter, tieBreakKey}, alternatives:[{seatIds, rowId, metricsAfter, tieBreakKey, deltaVsOriginal:{clusters, longestRun, servableGroupsTarget, orphanPiecesCreated}, listPriceTotalVnd}], reasonIfEmpty}` |
| Business Rules | BR-FRG-023, BR-FRG-027 |
| Main Flow | 1. Tính chỉ số sau đặt của phương án gốc. 2. Sinh cửa sổ k ghế liền nhau trên các hàng trong phạm vi (cùng tier, giá ≤ gốc). 3. Tính chỉ số sau đặt cho từng cửa sổ (cục bộ trên segment chứa nó). 4. Giữ cửa sổ có `tieBreakKey` tốt hơn gốc. 5. Sắp xếp theo khóa, khi bằng nhau ưu tiên cùng hàng rồi gần phương án gốc; cắt `maxAlternatives`. |
| Alternative Flow | A1. Phương án gốc đã tốt nhất → `alternatives = []`, `reasonIfEmpty = ORIGINAL_IS_BEST`. A2. Không còn cửa sổ hợp lệ trong phạm vi → `reasonIfEmpty = NO_CANDIDATE_IN_SCOPE`. A3. Gọi từ SSA/REC: SSA lọc lại theo ngưỡng chất lượng ε rồi mới hiển thị cho khách (WF09). |
| Exception Flow | E1. Ứng viên không hợp lệ → `FRG_CANDIDATE_INVALID`. E2. Ghế thay thế bị người khác giữ trước khi khách bấm giữ → BKG trả lỗi ghế không còn trống, SSA/REC gợi ý lại (EC-FRG-023). |
| Validation | 1 ≤ k ≤ `order.max_tickets`; `maxAlternatives` 1–10; `scope` ∈ {`SECTION`,`TIER`} |
| Permissions | In-process: không cần permission; API: PERM-FRG-004 |
| Màn hình | SCR-FRG-005 (chế độ "Phương án thay thế"); phần hiển thị cho khách thuộc màn hình chọn ghế của MOD-06/MOD-18 |
| API | API-FRG-019; port `FragmentationAlternativesPort.suggest()` |
| Dependencies | FEAT-FRG-006, 009; MAP (adjacency), PRC (giá niêm yết để lọc), SSA (ngưỡng chất lượng) |
| Priority | Phase 3 |
| Acceptance Criteria | AC-FRG-028, AC-FRG-034, AC-FRG-035 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-FRG-012 — So sánh hiệu quả trước và sau tối ưu

| Mục | Nội dung |
|---|---|
| Mô tả | So sánh hai snapshot cùng performance theo bộ chỉ số: số cụm, kích thước cụm TB, cụm dài nhất, ghế lẻ, `orphanRate`, `singleSeatRatio`, số hàng bị chia, năng lực phục vụ nhóm 2–6, `fragmentationScore`, `expectedLostRevenueVnd` — tổng và theo khu vực. Hệ thống tự tạo snapshot `PRE_CHANGE`/`POST_CHANGE` quanh lô phân bổ GSO (WF10) và phương án tái phân bổ RCV (WF22); TWN dùng cùng hàm trên snapshot `SIMULATION` (WF27) |
| Mục đích | Đo "hiệu quả trước và sau tối ưu" bằng số liệu tái lập được |
| Actor | Analyst, Organizer, Operator (xem); System: GSO, RCV (yêu cầu snapshot ngữ cảnh qua port), TWN (thư viện) |
| Điều kiện trước | Hai snapshot đã hoàn tất (`COMPLETED`, `SUPERSEDED` hoặc `PURGED` — `summary` còn giữ) cùng performance và cùng schema (vận hành hoặc `sim`) |
| Điều kiện sau | Không ghi dữ liệu (kết quả tính lại tất định từ hai snapshot bất biến) |
| Input | `baseSnapshotId`, `targetSnapshotId`, `zoneType` |
| Output | `{base:{snapshotId, asOf, trigger, contextType, contextRef}, target:{…}, totals:{<metric>:{before, after, delta}}, byZone:[…], mapVersionChanged, baselineApproximate, label:"FORECAST" cho chỉ số dự báo}` |
| Business Rules | BR-FRG-008, BR-FRG-028 |
| Main Flow | 1. Kiểm tra cùng performance, cùng schema, cả hai đã hoàn tất. 2. Đọc `summary`. 3. Tính before/after/delta. 4. Khác `seat_map_version_id` → chỉ so chỉ số tổng, ẩn theo khu vực, `mapVersionChanged = true`. |
| Alternative Flow | A1. Từ chi tiết lô GSO/phương án RCV: hệ thống tự chọn cặp `PRE_CHANGE`/`POST_CHANGE` cùng `context_ref`. A2. Không có `PRE_CHANGE` → dùng snapshot hoàn tất gần nhất trước `POST_CHANGE`, gắn `baselineApproximate = true`. |
| Exception Flow | E1. Khác performance hoặc khác schema → 409 `FRG_COMPARISON_INCOMPATIBLE`. E2. Snapshot `PENDING`/`RUNNING`/`FAILED` → 409 `FRG_SNAPSHOT_NOT_READY`. |
| Validation | Hai `snapshotId` UUID khác nhau, trong scope |
| Permissions | PERM-FRG-001; trường tiền (`expectedLostRevenueVnd`) cần thêm PERM-FRG-005 |
| Màn hình | SCR-FRG-009 |
| API | API-FRG-022; port `FragmentationSnapshotPort.requestContextSnapshot()` |
| Dependencies | FEAT-FRG-001, 002, 004, 005, 009; GSO (`allocation.batch.completed`), RCV (`recovery.plan.executed`), TWN |
| Priority | Phase 3 (dữ liệu từ RCV có khi MOD-12 hoàn thành ở Phase 4; từ TWN ở Phase 5) |
| Acceptance Criteria | AC-FRG-036, AC-FRG-037 |
| Implementation Status | ⬜ Not Started (Planned) |

# Test Cases — MOD-17 FRG

> **Dự kiến — chưa thực thi.** Cột "Kết quả" chỉ được điền khi đã chạy và có bằng chứng. Chiến lược: [test-strategy.md](../../14-testing/test-strategy.md). Công cụ: Jest (unit/property), Testcontainers PostgreSQL (integration), k6 (performance), Playwright (UI).
> Ký hiệu hàng: `S` = SOLD, `H` = HELD, `P` = PAYMENT_PENDING, `R` = RECOVERY_HOLD, `B` = BLOCKED, `M` = MAINTENANCE, `V` = RESERVED, `.` = AVAILABLE, `|` = lối đi.

| TC | Loại | Tiêu đề | Tiền điều kiện / Dữ liệu | Bước | Kết quả mong đợi | Liên kết | Kết quả |
|---|---|---|---|---|---|---|---|
| TC-FRG-001 | Positive | Tách segment cơ bản | Hàng 10 ghế `...S..S...` | Chạy `computeSegments` | Segments [1–3],[5–6],[8–10] | FEAT-FRG-001, BR-FRG-002, AC-FRG-001 | Chưa chạy |
| TC-FRG-002 | Positive | Lối đi cắt segment | `...S.\|.S...` (lối đi sau ghế 5) | Chạy | [1–3],[5],[6],[8–10]; ghế 5, 6 có biên `AISLE` | BR-FRG-002, AC-FRG-001 | Chưa chạy |
| TC-FRG-003 | Boundary | Hàng trống hoàn toàn | Hàng 40 ghế `.` | Chạy | 1 segment L = 40, 0 orphan | BR-FRG-002 | Chưa chạy |
| TC-FRG-004 | Boundary | Hàng/suất hết ghế | Mọi ghế `S` | Chạy snapshot | 0 segment, `orphanRate = 0` | BR-FRG-002, BR-FRG-006, EC-FRG-001 | Chưa chạy |
| TC-FRG-005 | Positive | Orphan giữa hai ghế bán | `S.S` | Chạy | Ghế giữa là orphan, biên `SOLD\|SOLD` | BR-FRG-004, AC-FRG-004 | Chưa chạy |
| TC-FRG-006 | Positive | Orphan giữa ghế bán và lối đi | `S.\|` | Chạy | Orphan, biên `SOLD\|AISLE` | BR-FRG-004, AC-FRG-004 | Chưa chạy |
| TC-FRG-007 | Boundary | `k_min = 3` | `S..S` | Chạy với k_min 2 rồi 3 | k_min 2: 0 orphan; k_min 3: 2 ghế orphan | BR-FRG-004 | Chưa chạy |
| TC-FRG-008 | Business rule | Ghế đơn cấu trúc và chỗ xe lăn | Box 1 ghế trống; chỗ xe lăn trống giữa 2 ghế `S` | Chạy | Không tính orphan; `accessibleAvailable` = 1 | BR-FRG-005, EC-FRG-003, EC-FRG-004, AC-FRG-005 | Chưa chạy |
| TC-FRG-009 | Business rule | Ghế HELD | `.H.` | Chạy với `held_as_taken` true/false | true: 2 orphan; false: 1 segment L = 3 | BR-FRG-003, EC-FRG-005, AC-FRG-006 | Chưa chạy |
| TC-FRG-010 | Business rule | Ghế BLOCKED | `..B..` | Chạy | 2 segment L = 2; ghế B không tính vào `availableEligible` | BR-FRG-003 | Chưa chạy |
| TC-FRG-011 | Business rule | Ranh giới tier | 6 ghế trống: 3 VIP + 3 Standard | `split_by_tier` true/false | true: 2 segment; false: 1 segment | BR-FRG-003, EC-FRG-011 | Chưa chạy |
| TC-FRG-012 | Business rule | Khu đứng | Section GA 2.000 chỗ | Chạy snapshot | Không xuất hiện trong segments/orphan/heatmap | BR-FRG-005, EC-FRG-012 | Chưa chạy |
| TC-FRG-013 | Positive | Phân bố nhóm | 1.000 đơn PAID với số vé 1..6 | Tính phân bố | Σp = 1 ± 1e-9; khóa chỉ 1..6; `source=OBSERVED` | FEAT-FRG-003, BR-FRG-007, AC-FRG-007 | Chưa chạy |
| TC-FRG-014 | Boundary | Ngưỡng cỡ mẫu | 199 đơn, rồi 200 đơn; 0 đơn | Tính | 199: `LOW_CONFIDENCE`,`BLENDED`; 200: `NORMAL`; 0: `PRIOR` | BR-FRG-007, EC-FRG-008, AC-FRG-008 | Chưa chạy |
| TC-FRG-015 | Business rule | Gộp bucket nhỏ | Bucket k = 5 có 4 đơn | Tính | Bucket 5 gộp với bucket kề; không bucket nào < 10 đơn | BR-FRG-016 | Chưa chạy |
| TC-FRG-016 | Positive | DP E(L) ví dụ tay | p₁ = 0.2, p₂ = 0.4, còn lại theo prior; λ = 1 và λ = 0.5 | Tính E(1), E(2) | λ = 1: E(1) = 1, E(2) = 2 (trùng V(L) chung); λ = 0.5: E(1) = 0.5, E(2) ≈ 0.9167 | FEAT-FRG-004, BR-FRG-006, AC-FRG-009 | Chưa chạy |
| TC-FRG-017 | Boundary | p₁ = 0 | p₁ = 0 | Tính E(1) | E(1) = 0, risk = 1, level HIGH | BR-FRG-008, EC-FRG-018, AC-FRG-010 | Chưa chạy |
| TC-FRG-018 | Property | Ràng buộc forecast | 1.000 phân bố ngẫu nhiên, L = 1..200 | Tính bảng | 0 ≤ E(L) ≤ L, 0 ≤ P_full ≤ 1; response có `label=FORECAST`, `confidence` | BR-FRG-008, AC-FRG-009 | Chưa chạy |
| TC-FRG-019 | Positive | ELR làm tròn xuống | Segment L = 3, giá 333.333 ₫, E(3) = 1.5 | Tính | ELR = floor(333.333 × 1.5) = 499.999 ₫, kiểu BIGINT | BR-FRG-009, AC-FRG-011 | Chưa chạy |
| TC-FRG-020 | Integration | Đổi giá | Snapshot COMPLETED; phát `pricing.price.changed` | Consumer xử lý | Snapshot `PRICE_CHANGED` mới với `priceAsOf` mới; segments giống snapshot trước | BR-FRG-009, EC-FRG-009 | Chưa chạy |
| TC-FRG-021 | Positive | Ứng viên tạo orphan | Hàng 5 ghế trống, tiêu chí cơ bản | Đánh giá ứng viên ghế 1–4 | `orphanPiecesCreated = 1`, `fragmentationCriterion = 0.5` | FEAT-FRG-006, BR-FRG-010, AC-FRG-013 | Chưa chạy |
| TC-FRG-022 | Positive | Ứng viên lấp kín segment | `S...S`, ứng viên 3 ghế giữa | Đánh giá | `orphanPiecesCreated = 0`, ΔU = 0, criterion = 1 | FEAT-FRG-006, BR-FRG-010 | Chưa chạy |
| TC-FRG-023 | Property | Δ cục bộ = Δ toàn cục | 10.000 hàng + ứng viên ngẫu nhiên | So `evaluateImpact` với (full recompute sau − trước) và với công thức lý thuyết chung | `deltaOrphanSeats` bằng tuyệt đối; ΔU khớp §3.4 lý thuyết chung, sai số ≤ 1e-9 | BR-FRG-010, AC-FRG-014 | Chưa chạy |
| TC-FRG-024 | Business rule | Tất định, không I/O | Cùng input 1.000 lần; mock DB/clock ném lỗi nếu bị gọi | Chạy | Output giống hệt; không lời gọi I/O | BR-FRG-010, AC-FRG-014 | Chưa chạy |
| TC-FRG-025 | Integration | Timeout giữa lượt đối chiếu | Hàng 500 ghế, k_min=3, ≥2 khối, cố định seed và snapshot. Dùng đồng hồ giả với ngân sách cổng 1 ms | So lần thành công với lần trả đúng khối đầu rồi quá hạn ở khối thứ hai | Toàn pool `fragmentationSource=LOCAL`, tăng `ssa_frg_fallback_total` một lần. Δ, AVOID, khóa hòa và thứ tự giống lần thành công. Không chặn giữ ghế | EC-FRG-013, AC-FRG-015, TC-SSA-095 | Chưa chạy |
| TC-FRG-026 | Positive | Mức rủi ro | Ghế risk 0.29, 0.30, 0.59, 0.60 | Tạo heatmap | LOW, MEDIUM, MEDIUM, HIGH | BR-FRG-019, AC-FRG-016 | Chưa chạy |
| TC-FRG-027 | Integration | Heatmap realtime | Client đăng ký room; phát `booking.hold.created` | Đợi tick | Snapshot mới; client nhận `fragmentation.heatmap_updated` ≤ interval + thời gian chạy | BR-FRG-012, AC-FRG-017 | Chưa chạy |
| TC-FRG-028 | Positive | Sinh ORPHAN_DISCOUNT | 12 orphan HIGH, còn 48 giờ tới đóng bán | Snapshot hoàn tất | 1 đề xuất `PROPOSED`, mức giảm ≤ 30%, có `rationale` | FEAT-FRG-008, BR-FRG-014 | Chưa chạy |
| TC-FRG-029 | Business rule | Chấp nhận không đổi giá | Đề xuất `PROPOSED` | Organizer ACCEPT | Status `ACCEPTED`, trả `deepLink`; giá ở PRC không đổi; không request ghi nào tới PRC | BR-FRG-014, AC-FRG-018 | Chưa chạy |
| TC-FRG-030 | Business rule | Hết hạn đề xuất | (a) quá TTL; (b) ghế mục tiêu bán ở snapshot mới | Job/consumer chạy; rồi ACCEPT | `EXPIRED`; ACCEPT → 409 `FRG_RECOMMENDATION_EXPIRED` | BR-FRG-015, EC-FRG-009, EC-FRG-010, AC-FRG-019 | Chưa chạy |
| TC-FRG-031 | Permission | Role không được phép | Token Guest, Customer, Staff | Gọi API-FRG-001..022 | 401 (Guest) / 403 (Customer, Staff) | PERM-FRG-001..009, AC-FRG-020 | Chưa chạy |
| TC-FRG-032 | Permission | Ngoài scope tổ chức | Organizer org A, performance org B | GET API-FRG-004 | 404 `FRG_PERFORMANCE_NOT_FOUND` | PERM-FRG-001 | Chưa chạy |
| TC-FRG-033 | Permission | Projection Accountant | Accountant org A | API-FRG-007, API-FRG-014, API-FRG-005 | 007/014 chỉ trường tiền tổng hợp; 005 → 403 | PERM-FRG-005, PERM-FRG-009, AC-FRG-012 | Chưa chạy |
| TC-FRG-034 | Permission | Không ai sửa được snapshot | Token Admin, Super Admin | PUT/PATCH/DELETE `/fragmentation/snapshots/{id}`; UPDATE trực tiếp bằng DB role ứng dụng | 405/404; DB từ chối UPDATE nội dung `COMPLETED` (trigger) | BR-FRG-011, BR-FRG-021, AC-FRG-021 | Chưa chạy |
| TC-FRG-035 | Concurrency | On-demand đồng thời | 20 request song song cùng performance | Gửi API-FRG-001 | Đúng 1 bản ghi `PENDING/RUNNING`; 19 response `deduplicated: true` cùng `snapshotId` | BR-FRG-013, EC-FRG-015, AC-FRG-003 | Chưa chạy |
| TC-FRG-036 | Concurrency | Không ảnh hưởng BKG | Tải k6 tạo hold liên tục; chạy snapshot 50.000 ghế song song | So latency hold có/không có snapshot | Không có lock wait do FRG (`pg_locks`); FRG không giữ khóa ghi; chênh lệch latency được ghi nhận vào báo cáo LAB | BR-FRG-001 | Chưa chạy |
| TC-FRG-037 | Concurrency | Nhất quán snapshot | Cập nhật ghế liên tục trong khi snapshot | So segments với trạng thái tại `inventoryWatermark` | Khớp hoàn toàn; tổng đếm = `availableEligible` | BR-FRG-011, EC-FRG-006, AC-FRG-002 | Chưa chạy |
| TC-FRG-038 | Recovery | Worker chết | Kill worker khi `RUNNING` | Đợi job giám sát | `FAILED` `WORKER_TIMEOUT`; bản ghi `PENDING` mới `attempt = 2`; sau 3 lần thì dừng + cảnh báo | EC-FRG-007 | Chưa chạy |
| TC-FRG-039 | Recovery | Hủy suất diễn khi đang chạy | Snapshot `RUNNING` | Phát `catalog.performance.cancelled` | `FAILED` `PERFORMANCE_CANCELLED`; không đề xuất; lịch dừng | EC-FRG-014 | Chưa chạy |
| TC-FRG-040 | Integration | Cách ly mô phỏng | TWN run gọi snapshot `SIMULATION` | Chạy | Ghi `sim.fragmentation_snapshots`; schema vận hành không đổi | BR-FRG-017 | Chưa chạy |
| TC-FRG-041 | Performance | Snapshot 50.000 ghế | Dataset D4 ([benchmark-plan.md](benchmark-plan.md)) | Đo theo benchmark plan | Ghi p50/p95/p99, bộ nhớ, cấu hình máy; so với mục tiêu ≤ 2 s (mục tiêu nghiên cứu) | EC-FRG-017 | Chưa chạy |
| TC-FRG-042 | Performance | Latency `evaluateImpact` | Hàng 20–100 ghế, 1–6 ghế ứng viên | Đo 1.000.000 lần gọi | Ghi p50/p95/p99; so với mục tiêu ≤ 1 ms p95 | BR-FRG-010 | Chưa chạy |
| TC-FRG-043 | Business rule | Policy không hồi tố | Snapshot S1 với policy v1 | Đổi `k_min` 2→3 (v2), chạy S2 | S1 giữ nguyên số liệu, `policy_version = 1`; S2 có `policy_version = 2` | BR-FRG-022, AC-FRG-022 | Chưa chạy |
| TC-FRG-044 | Integration | Adjacency theo seat map version | Version có số ghế chẵn/lẻ và hàng cong; publish version mới | Chạy snapshot trước/sau | Segment theo thứ tự hình học; cache khóa theo version; snapshot cũ giữ version cũ | BR-FRG-018, EC-FRG-002, EC-FRG-016 | Chưa chạy |
| TC-FRG-045 | Negative | Policy sai | `k_min = 1`; `risk_threshold_medium = 0.7 > high = 0.6`; prior tổng 0.9; khóa lạ | PUT API-FRG-013 | 422 `FRG_POLICY_INVALID`, `errors[]` đúng field | validations | Chưa chạy |
| TC-FRG-046 | Negative | Performance không phân tích được | Performance `SCHEDULED`, `CANCELLED` | POST API-FRG-001 | 409 `FRG_PERFORMANCE_NOT_ANALYZABLE`; `SALES_CLOSED` → 202 | BR-FRG-012 | Chưa chạy |
| TC-FRG-047 | Negative | Ứng viên không hợp lệ | Ghế `SOLD`; 7 ghế; ghế trùng; ghế khác performance | POST API-FRG-008 | 422 `FRG_CANDIDATE_INVALID` | FEAT-FRG-006 | Chưa chạy |
| TC-FRG-048 | Business rule | Không PII | Snapshot + export | Quét JSON/CSV theo danh sách trường cấm (`userId`, `orderId`, `email`, `phone`) | Không xuất hiện | BR-FRG-016 | Chưa chạy |
| TC-FRG-049 | Recovery | Retention | Snapshot định kỳ 31 ngày sau `COMPLETED` + snapshot `SALES_CLOSED` | Chạy job | Định kỳ → `PURGED` (giữ summary); `SALES_CLOSED` giữ nguyên | BR-FRG-020 | Chưa chạy |
| TC-FRG-050 | Business rule | Hàng bị chia | Hàng 9 ghế `..S...S..`; hàng 6 ghế `......` | Chạy `computeSegments` + thống kê hàng | Hàng 1: `split`, 3 cụm, `longestRun = 3`, `splitSeverity ≈ 0.571`; hàng 2: không `split`, `splitSeverity = 0` | FEAT-FRG-001, BR-FRG-025, AC-FRG-023 | Chưa chạy |
| TC-FRG-051 | Positive | Phân mảnh theo khu vực | Dataset D2 2 section, 3 tier | Tính `zones[]` với `SECTION` và `TIER` | Tổng ghế trống/cụm/ghế lẻ theo khu vực = tổng toàn suất; `FI_zone` khớp công thức chung; mức theo ngưỡng 0.3/0.6 | BR-FRG-025, AC-FRG-024 | Chưa chạy |
| TC-FRG-052 | Boundary | Tình huống đặc tả 100 ghế đơn | 100 hàng mỗi hàng `S.S` (100 ghế trống đơn lẻ) | Chạy snapshot | `singleSeatRatio = 1`; `servableGroups[2..6] = 0`; thông điệp "không xếp được nhóm từ 2 người" | BR-FRG-024, BR-FRG-025, EC-FRG-019, AC-FRG-025 | Chưa chạy |
| TC-FRG-053 | Positive | Dự báo nhu cầu theo nhóm — thống kê | Không có mô hình MOD-11; lịch sử bán 2 giờ, còn 10 giờ tới đóng bán | Gọi API-FRG-017 | `source = STATISTICAL`; `D_k = Ô_rem·p_k`; `shortfall_k = max(0, D_k − servableGroups[k])`; nhãn "Dự báo"; chưa có đơn nào → `source = ASSUMED` | FEAT-FRG-003, BR-FRG-029, AC-FRG-026 | Chưa chạy |
| TC-FRG-054 | Integration | Dự báo nhu cầu theo nhóm — mô hình MOD-11 | Fake `DemandForecastPort` trả dự báo của model `PRODUCTION`; sau đó port lỗi | Gọi API-FRG-017 hai lần | Lần 1 `source = AIM_MODEL`; lần 2 fallback `STATISTICAL`, không lỗi 5xx | BR-FRG-029, AC-FRG-026 | Chưa chạy |
| TC-FRG-055 | Positive | Ví dụ đặc tả A/B | Hàng 8 ghế trống, k = 4, `k_min = 2` | `compareOptions([3–6], [1–4])` | A: còn 4, 2 cụm, dài nhất 2, `servableGroups[4] = 0`; B: còn 4, 1 cụm, dài nhất 4, `servableGroups[4] = 1`; cả hai criterion = 1 | FEAT-FRG-006, BR-FRG-023, AC-FRG-027 | Chưa chạy |
| TC-FRG-056 | Business rule | Quy tắc hòa chọn B | Như TC-FRG-055, SSA đánh dấu A và B tương đương | API-FRG-018 | `preferredOptionId = B`; thứ tự khóa: (1) bằng, (2) B > A | BR-FRG-023, AC-FRG-028 | Chưa chạy |
| TC-FRG-057 | Negative | Không đảo thứ hạng chất lượng | A có điểm chất lượng SSA cao hơn B vượt ε | SSA gọi xếp hạng | Thứ hạng SSA giữ nguyên (A trước); FRG chỉ trả chỉ số, `preferredOptionId` không được dùng để đảo | BR-FRG-023, AC-FRG-028 | Chưa chạy |
| TC-FRG-058 | Positive | Heatmap theo `metric` | Snapshot có 5 ghế lẻ, khu vực B HIGH có cảnh báo mở | API-FRG-009 `metric = ORPHAN`, `ZONE_INDEX`, giá trị sai `FOO` | ORPHAN: đúng 5 ô giá trị 1; ZONE_INDEX: ô theo khu vực, B có `hasOpenAlert = true`; `FOO` → 400 `FRG_INVALID_QUERY` | FEAT-FRG-007, AC-FRG-029 | Chưa chạy |
| TC-FRG-059 | Positive | Năng lực phục vụ nhóm | Cụm [4], [2], [2] | `servableGroups` | 2: 4, 3: 1, 4: 1, 5: 0, 6: 0; `segmentsFitting[2] = 3`, `[4] = 1` | FEAT-FRG-009, BR-FRG-024, AC-FRG-030 | Chưa chạy |
| TC-FRG-060 | Property | Năng lực nhóm so với brute force | 10.000 hàng ngẫu nhiên | So `servableGroups[k]` với xếp tham lam từng cụm và kiểm tra tính không tăng theo k | Khớp tuyệt đối; `servableGroups[k+1] ≤ servableGroups[k]` | BR-FRG-024 | Chưa chạy |
| TC-FRG-061 | Business rule | 8 trạng thái ghế | Hàng `..P..R..M..V..H..` | Chạy với `held_as_taken` true/false | true: 6 cụm L = 2, `availableEligible = 12`; false: 5 cụm, cụm cuối L = 5, `availableEligible = 13`; P/R/M/V luôn là biên | BR-FRG-003, AC-FRG-031 | Chưa chạy |
| TC-FRG-062 | Concurrency | Cảnh báo không trùng | Khu vực B HIGH ở snapshot n−1; hai consumer xử lý snapshot n song song | Chạy WF-FRG-006 | Đúng 1 bản ghi `OPEN` (unique partial index); đúng 1 outbox `fragmentation.alert.raised`; HIGH chỉ ở 1 snapshot → chưa cảnh báo | BR-FRG-026, EC-FRG-022, AC-FRG-032 | Chưa chạy |
| TC-FRG-063 | Business rule | Vòng đời cảnh báo | Cảnh báo `OPEN` | Xác nhận; snapshot dưới ngưỡng − 0.05; snapshot chỉ dưới ngưỡng nhưng trong biên; `catalog.performance.sales_closed` | `ACKNOWLEDGED`; trong biên → vẫn mở; dưới biên → `RESOLVED`; đóng bán → cảnh báo còn lại `EXPIRED`; xác nhận cảnh báo đã đóng → 409 `FRG_ALERT_ALREADY_CLOSED` | BR-FRG-026, AC-FRG-033 | Chưa chạy |
| TC-FRG-064 | Permission | Quyền cảnh báo | Token Customer; Analyst; Organizer org B; Operator | API-FRG-020, API-FRG-021 | Customer 403; Analyst đọc được, xác nhận 403; Organizer org B → 404 `FRG_ALERT_NOT_FOUND`; Operator xác nhận 200 | PERM-FRG-010, PERM-FRG-011, AC-FRG-033 | Chưa chạy |
| TC-FRG-065 | Positive | Phương án thay thế | Hàng 8 ghế trống cùng tier/giá; gốc 3–6 | API-FRG-019 `maxAlternatives = 3` | Phần tử đầu 1–4, kế tiếp 5–8; không có 2–5, 4–7 (tạo ghế lẻ); không bản ghi `seat_holds` mới | FEAT-FRG-011, BR-FRG-027, AC-FRG-034 | Chưa chạy |
| TC-FRG-066 | Boundary | Gốc đã tốt nhất | Gốc 1–4 trên hàng 8 ghế trống | API-FRG-019 | `alternatives = []`, `reasonIfEmpty = ORIGINAL_IS_BEST` | BR-FRG-027, AC-FRG-035 | Chưa chạy |
| TC-FRG-067 | Negative | Lọc và validation phương án thay thế | Cửa sổ tốt hơn nhưng khác tier, đắt hơn, hoặc có chỗ xe lăn; request `maxAlternatives = 11`; 7 ghế; ghế `SOLD` | API-FRG-019 | Cửa sổ vi phạm bị loại; request sai → 422 `FRG_CANDIDATE_INVALID` hoặc `FRG_OPTIONS_INVALID` đúng field | BR-FRG-027 | Chưa chạy |
| TC-FRG-068 | Positive | So sánh trước/sau lô GSO | Snapshot `PRE_CHANGE`/`POST_CHANGE` cùng `context_ref` | API-FRG-022 | before/after/delta mọi chỉ số tổng và theo khu vực; delta = after − before; trường tiền ẩn với user thiếu PERM-FRG-005 | FEAT-FRG-012, BR-FRG-028, AC-FRG-036 | Chưa chạy |
| TC-FRG-069 | Negative | So sánh không tương thích | (a) hai performance khác nhau; (b) snapshot vận hành vs `sim`; (c) khác seat map version; (d) một snapshot `RUNNING` | API-FRG-022 | (a), (b) 409 `FRG_COMPARISON_INCOMPATIBLE`; (c) 200, chỉ chỉ số tổng, `mapVersionChanged = true`; (d) 409 `FRG_SNAPSHOT_NOT_READY` | BR-FRG-028, EC-FRG-024, AC-FRG-036 | Chưa chạy |
| TC-FRG-070 | Integration | `POST_CHANGE` khi đang có snapshot chạy | Snapshot `RUNNING`; phát `allocation.batch.completed` (lô X), sau đó `recovery.plan.executed` khi đang có `PENDING` | Consumer xử lý | Lô X: `followup_request` ghi vào bản RUNNING, `PENDING` `POST_CHANGE` tạo sau khi bản đó kết thúc; phương án RCV: bản `PENDING` được nâng thành `POST_CHANGE` với `context_type = RECOVERY_PLAN` | BR-FRG-028, EC-FRG-021, AC-FRG-037 | Chưa chạy |
| TC-FRG-071 | Negative | Validation so sánh phương án | 1 phương án; 11 phương án; phương án khác số ghế; ghế trùng giữa các phương án được phép | API-FRG-018 | 3 trường hợp đầu → 422 `FRG_OPTIONS_INVALID`; ghế trùng giữa phương án → 200 (mỗi phương án đánh giá độc lập) | FEAT-FRG-006 | Chưa chạy |
| TC-FRG-072 | Performance | Latency tìm phương án thay thế | Section 50 hàng × 500 ghế (D5), k = 1..6 | Đo 10.000 lời gọi `suggest()` | Ghi p50/p95/p99 và số cửa sổ đã xét; chưa đặt mục tiêu — dùng để quyết định giới hạn phạm vi tìm kiếm | BR-FRG-027 | Chưa chạy |
| TC-FRG-073 | Integration | Cảnh báo tới Notification Center | Outbox thật (Testcontainers) + consumer giả lập MOD-14 | Tạo cảnh báo | Consumer nhận `fragmentation.alert.raised` đúng 1 lần với `{alertId, performanceId, zoneId, severity}`, không PII | BR-FRG-026, AC-FRG-032 | Chưa chạy |

## Độ phủ

| Loại | TC |
|---|---|
| Positive | 001, 002, 005, 006, 013, 016, 019, 021, 022, 026, 028, 051, 053, 055, 058, 059, 065, 068 |
| Negative | 045, 046, 047, 057, 067, 069, 071 |
| Boundary | 003, 004, 007, 014, 017, 052, 066 |
| Permission | 031, 032, 033, 034, 064 |
| Business rule | 008, 009, 010, 011, 012, 015, 024, 029, 030, 043, 048, 050, 056, 061, 063 |
| Integration | 020, 025, 027, 040, 044, 054, 070, 073 |
| Concurrency | 035, 036, 037, 062 |
| Recovery | 038, 039, 049 |
| Performance | 041, 042, 072 |
| Property | 018, 023, 060 |

# Features — MOD-15 Global Seat Optimization (GSO)

> 19 feature (FEAT-GSO-001..013 bản đầu, FEAT-GSO-014..019 thêm theo đặc tả v2). Requirement tương ứng: `FR-GSO-NNN` ↔ `FEAT-GSO-NNN` (cùng số), liệt kê tập trung tại
> [functional-requirements.md](../../04-requirements/functional-requirements.md).
> Mọi feature: **Implementation Status = ⬜ Not Started (Planned)**.
> Chính sách cấu hình `gso.*` định nghĩa tại [business-rules.md](business-rules.md) §3.
> Phase: module thuộc **Phase 3 — Tối ưu chỗ ngồi** ([docs/README.md §4](../../README.md)); nhãn `MVP/P1/P2` bản trước được thay bằng Phase.
> Role theo đặc tả v2: Organizer, Operator, Analyst. Customer là người hưởng lợi (gửi yêu cầu, nhận kết quả) qua Customer Portal.

## Ánh xạ đặc tả v2

Nguồn: [product-specification-v2.md](../../04-requirements/product-specification-v2.md) mục "M15. Global Seat Optimization"; quyết định chung: [spec-v2-mapping.md](../../04-requirements/spec-v2-mapping.md).
Đặc tả không đánh số con nên bảng dùng thứ tự gạch đầu dòng: `15.Fn` = chức năng thứ n, `15.EX` = ví dụ, `15.C` = ràng buộc, `15.An` = thuật toán nghiên cứu thứ n.

| # | Gạch đầu dòng đặc tả v2 | FEAT | Mức độ | Ghi chú |
|---|---|---|---|---|
| 15.F1 | Phân tích toàn bộ ghế còn trống | FEAT-GSO-014 | Mới | Đếm ghế theo 8 trạng thái, theo khu và hạng vé |
| 15.F2 | Phân tích cấu trúc các dãy ghế | FEAT-GSO-014 | Mới | Đoạn ghế trống liền (dùng `computeSegments` của MOD-17), năng lực cắt khối k ghế |
| 15.F3 | Phân tích nhu cầu theo nhóm | FEAT-GSO-015 | Mới | Phân bố cỡ nhóm, đối chiếu cung–cầu |
| 15.F4 | Tối ưu nhiều yêu cầu đặt vé cùng lúc | FEAT-GSO-001, 002, 003 | Đã có | Batch + set packing đa mục tiêu |
| 15.F5 | Tối đa hóa số khách hàng được phục vụ | FEAT-GSO-004 | Mở rộng | Thêm chỉ số `customersServed`, `groupsServed` |
| 15.F6 | Tối đa hóa số nhóm được ngồi cạnh nhau | FEAT-GSO-006 | Mở rộng | Thêm chỉ số `groupsSeatedTogether`, `togetherRate` |
| 15.F7 | Giảm số ghế lẻ | FEAT-GSO-007 | Mở rộng | Đếm ghế lẻ theo định nghĩa và hàm của MOD-17 (FEAT-FRG-002) |
| 15.F8 | Cân bằng tỷ lệ lấp đầy giữa các khu vực | FEAT-GSO-016 | Mới | Thành phần mục tiêu `f_bal` |
| 15.F9 | Tối ưu doanh thu theo chính sách | FEAT-GSO-005 | Mở rộng | Trọng số doanh thu chỉnh được trong trần; giá theo chính sách giá |
| 15.F10 | So sánh nhiều chiến lược phân bổ | FEAT-GSO-010 | Mở rộng | Chiến lược = thuật toán × hồ sơ trọng số × tham số |
| 15.F11 | Cấu hình trọng số từng mục tiêu | FEAT-GSO-017 | Mới | Hồ sơ trọng số dùng lại cho batch, chạy thử, mô phỏng |
| 15.F12 | Chạy thử trước khi áp dụng | FEAT-GSO-018 | Mới | Chạy trên kho ghế hiện tại, không tạo hold; áp dụng = tạo batch `DRAFT` |
| 15.F13 | Đánh giá kết quả tối ưu | FEAT-GSO-019 | Mới | So với phân bổ lần lượt trên cùng snapshot + kết quả thực |
| 15.EX | Ví dụ hàng A (6 ghế), hàng B (4 ghế); nhóm 4 và nhóm 6 | FEAT-GSO-003, 004 | Mở rộng | Lời giải mẫu: FEAT-GSO-003, [algorithms.md](algorithms.md) §11; AC-GSO-036 |
| 15.C | Không tự ý di chuyển ghế đã bán hoặc ghế đang được giữ hợp lệ | FEAT-GSO-002, 003, 012 | Mở rộng | BR-GSO-033 |
| 15.A1 | Dynamic Programming | FEAT-GSO-010, 014, 015 | Mở rộng | `DP_SEGMENT_MATCHING`; DP lấp đoạn không để ghế lẻ |
| 15.A2 | Bipartite Matching | FEAT-GSO-010 | Mở rộng | Bước gán nhóm ↔ khối của `DP_SEGMENT_MATCHING` |
| 15.A3 | Min-Cost Max-Flow | FEAT-GSO-010, 016 | Mở rộng | `MCMF_ZONE_BALANCE` |
| 15.A4 | Integer Programming | FEAT-GSO-010 | Đã có | `ILP_CPSAT` |
| 15.A5 | Constraint Programming | FEAT-GSO-010 | Mở rộng | `CP_SAT_INTERVAL` (mô hình khoảng trên hàng, không giới hạn M) |
| 15.A6 | Multi-objective Optimization | FEAT-GSO-003, 010, 017 | Mở rộng | Weighted sum/lexicographic đã có; thêm `PARETO_EPSILON` |
| 15.A7 | Heuristic Optimization | FEAT-GSO-003, 010 | Mở rộng | Greedy + local search đã có; thêm `LARGEST_FIRST_GREEDY` |

Tổng: 22 gạch đầu dòng — Đã có 2 · Mở rộng 13 · Mới 7 · Thuộc module khác 0.

Chức năng dùng chung (spec-v2-mapping §4): thông báo kết quả cho khách và Organizer gửi qua Notification Center MOD-14 (tiêu thụ event của GSO); audit ghi `audit_logs` qua `AuditService`; báo cáo định kỳ dùng khung báo cáo MOD-11; tra cứu/xuất nhật ký ở MOD-20. Duyệt commit `MANUAL_APPROVAL` là quyết định nội bộ của Organizer trong module (đặc tả mục V không liệt kê vào Approval Workflow) nên không đi qua engine phê duyệt MOD-01.

## Tổng quan

| FEAT | Tên | Actor chính | Phase | API | SCR | Status |
|---|---|---|---|---|---|---|
| FEAT-GSO-001 | Gom yêu cầu phân bổ | Customer, Organizer, System | Phase 3 (nguồn LOTTERY: Phase 4) | API-GSO-001,002,006,007,008,009 | SCR-GSO-001,003,004 | ⬜ Not Started (Planned) |
| FEAT-GSO-002 | Tạo danh sách phương án | System | Phase 3 | (nội bộ) API-GSO-016 | SCR-GSO-005 | ⬜ Not Started (Planned) |
| FEAT-GSO-003 | Tối ưu nhiều nhóm khách hàng | System, Operator | Phase 3 | API-GSO-010,011,012,016 | SCR-GSO-005,006 | ⬜ Not Started (Planned) |
| FEAT-GSO-004 | Tối ưu tỷ lệ lấp đầy và số khách được phục vụ | System, Organizer | Phase 3 | API-GSO-007,010 | SCR-GSO-004,005 | ⬜ Not Started (Planned) |
| FEAT-GSO-005 | Tối ưu doanh thu theo chính sách | System, Organizer | Phase 3 | API-GSO-007,010,024 | SCR-GSO-004,005,010 | ⬜ Not Started (Planned) |
| FEAT-GSO-006 | Hạn chế tách nhóm (tối đa nhóm ngồi cạnh nhau) | System, Customer | Phase 3 | API-GSO-001,007 | SCR-GSO-001,004 | ⬜ Not Started (Planned) |
| FEAT-GSO-007 | Hạn chế ghế lẻ | System, Organizer | Phase 3 | API-GSO-007,010 | SCR-GSO-004,005 | ⬜ Not Started (Planned) |
| FEAT-GSO-008 | Đảm bảo ngân sách | System, Customer | Phase 3 | API-GSO-001,013 | SCR-GSO-001,002 | ⬜ Not Started (Planned) |
| FEAT-GSO-009 | Kiểm soát tính công bằng | System, Organizer | Phase 3 | API-GSO-007,010 | SCR-GSO-004,005 | ⬜ Not Started (Planned) |
| FEAT-GSO-010 | So sánh chiến lược phân bổ | Analyst, Organizer, Operator | Phase 3 (PoC-05) | API-GSO-017,018 | SCR-GSO-007,011 | ⬜ Not Started (Planned) |
| FEAT-GSO-011 | Timeout và Fallback | System, Operator, Super Admin | Phase 3 | API-GSO-015,019,020 | SCR-GSO-006,008 | ⬜ Not Started (Planned) |
| FEAT-GSO-012 | Commit kết quả (hold ALLOCATION) | Organizer, System, Operator | Phase 3 | API-GSO-013,014 | SCR-GSO-005,006 | ⬜ Not Started (Planned) |
| FEAT-GSO-013 | Khách xem/xác nhận kết quả phân bổ | Customer | Phase 3 | API-GSO-003,004,005 | SCR-GSO-002 | ⬜ Not Started (Planned) |
| FEAT-GSO-014 | Phân tích kho ghế trống và cấu trúc dãy | Organizer, Operator, Analyst | Phase 3 | API-GSO-021 | SCR-GSO-009,011 | ⬜ Not Started (Planned) |
| FEAT-GSO-015 | Phân tích nhu cầu theo nhóm | Organizer, Operator, Analyst | Phase 3 | API-GSO-022 | SCR-GSO-009,011 | ⬜ Not Started (Planned) |
| FEAT-GSO-016 | Cân bằng lấp đầy giữa các khu vực | System, Organizer | Phase 3 | API-GSO-006,007,010,024 | SCR-GSO-004,005,010 | ⬜ Not Started (Planned) |
| FEAT-GSO-017 | Hồ sơ trọng số mục tiêu | Organizer; Operator, Analyst (đọc) | Phase 3 | API-GSO-023,024,025 | SCR-GSO-010 | ⬜ Not Started (Planned) |
| FEAT-GSO-018 | Chạy thử trước khi áp dụng | Organizer, Operator, Analyst | Phase 3 | API-GSO-017,018,026 | SCR-GSO-007,011 | ⬜ Not Started (Planned) |
| FEAT-GSO-019 | Đánh giá kết quả tối ưu | Organizer, Operator, Analyst; Accountant (doanh thu) | Phase 3 | API-GSO-027 | SCR-GSO-005,011,012 | ⬜ Not Started (Planned) |
---

## FEAT-GSO-001 — Gom yêu cầu phân bổ

| Mục | Nội dung |
|---|---|
| Tên chức năng | Gom yêu cầu phân bổ (Request batching) |
| Mô tả | Organizer tạo batch `BEST_AVAILABLE` cho một suất diễn với cửa sổ thời gian; khi batch `OPEN`, Customer gửi yêu cầu "chỗ tốt nhất" (số vé, hạng vé, ngân sách, sở thích). Batch đóng khi hết cửa sổ hoặc đủ số yêu cầu tối đa; yêu cầu tràn chuyển sang batch kế tiếp. Nguồn `LOTTERY` (Phase 4, phụ thuộc MOD-16): batch tự tạo từ `access.draw.completed` với thứ tự theo rank bốc thăm |
| Mục đích | Có đủ nhiều nhóm trong một lần giải để tối ưu toàn cục thay vì xếp tham lam từng người |
| Actor | Customer (gửi/rút yêu cầu), Organizer (tạo/cấu hình/mở/đóng), Operator (đóng sớm), System (đóng theo timer/size) |
| Điều kiện trước | Performance `ON_SALE`; batch `OPEN`; Customer đã xác thực, có admission token hợp lệ nếu phòng chờ MOD-05 đang bật; Customer chưa có item hiệu lực trong batch và không có hold `CUSTOMER` hiệu lực cùng suất diễn |
| Điều kiện sau | `allocation_requests` (source `GSO_BATCH`, status `BATCHED`) + `allocation_batch_items` (`QUEUED`, `priority_rank` theo thời điểm nhận hợp lệ); khi đóng: batch `CLOSED`, snapshot ghế được chụp |
| Input | `quantity` (1..`order.max_tickets`), `tierIds[]`, `budgetVnd` (tùy chọn), `preferences` (section ưu tiên, tầng, ưu tiên trung tâm), `accessibilityCount`, `allowSplit`, header `Idempotency-Key`, admission token |
| Output | `itemId`, `batchId`, `status=QUEUED`, `estimatedResultAt` (= `window_closes_at` + timeout) |
| Business Rules | BR-GSO-001, 002, 003, 004, 024, 028, 030, 032 |
| Main Flow | 1. Customer mở SCR-GSO-001 → 2. nhập thông tin → 3. API-GSO-001 → 4. kiểm tra trạng thái batch/performance, admission, trùng lặp → 5. tạo request + item `QUEUED` trong 1 transaction → 6. trả 201 → 7. timer `window_closes_at` hoặc đủ `gso.batch_max_requests` → batch `CLOSED` → kích hoạt FEAT-GSO-003 |
| Alternative Flow | A1. Customer rút yêu cầu trước khi đóng (API-GSO-002) → item `WITHDRAWN`. A2. Batch đầy → hệ thống tự mở batch kế tiếp (nếu Organizer bật `gso.auto_rollover`) và nhận yêu cầu vào đó. A3. (Phase 4) `access.draw.completed` → tạo batch `LOTTERY` đã `CLOSED`, items theo rank. A4. Organizer/Operator đóng sớm (API-GSO-009) |
| Exception Flow | E1. Batch không `OPEN` → 409 `GSO_BATCH_NOT_OPEN`. E2. Performance không `ON_SALE` → 409 `GSO_PERFORMANCE_NOT_ON_SALE`. E3. Đã có item hiệu lực → 409 `GSO_DUPLICATE_REQUEST`. E4. Có hold CUSTOMER hiệu lực → 409 `GSO_ACTIVE_HOLD_EXISTS`. E5. Thiếu admission → 403 `GSO_ADMISSION_REQUIRED`. E6. `catalog.performance.sales_paused` / `postponed` hoặc yêu cầu đổi sơ đồ (`venue.seat_map_version.change_requested`) → batch `CANCELLED` (BR-GSO-028) |
| Validation | Xem [validations.md](validations.md) §1, §2 |
| Permissions | PERM-GSO-001, 002 (Customer); PERM-GSO-005, 006, 007, 008 (Organizer/Operator) |
| Màn hình liên quan | SCR-GSO-001, SCR-GSO-003, SCR-GSO-004 |
| API dự kiến | API-GSO-001, 002, 006, 007, 008, 009 |
| Dependencies | MOD-02 (performance, tier, policy), MOD-05 (admission token), MOD-04 (kiểm tra hold hiện có), MOD-16 (Phase 4), MOD-06 (bảng `allocation_requests`) |
| Phase | Phase 3 (A3 LOTTERY: Phase 4) |
| Acceptance Criteria | AC-GSO-001, 002, 003, 004, 005, 006, 034, 035 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-GSO-002 — Tạo danh sách phương án

| Mục | Nội dung |
|---|---|
| Tên chức năng | Tạo danh sách phương án (Candidate generation) |
| Mô tả | Với mỗi nhóm trong batch, gọi thư viện SSA `findCandidateBlocks(snapshot, groupRequest, policy, topM)` để lấy tối đa M khối ghế khả thi (đã lọc ràng buộc cứng: số vé, hạng vé, ngân sách, tiếp cận, liền nhau hoặc tách hợp lệ), mỗi khối có điểm S và breakdown theo hàm chấm điểm dùng chung (BR-SSA-008) |
| Mục đích | Thu hẹp không gian tìm kiếm từ tổ hợp ghế sang M khối/nhóm để solver chạy trong timeout |
| Actor | System (worker tối ưu) |
| Điều kiện trước | Batch `SOLVING`; snapshot ghế đã chụp (BR-GSO-005), chỉ chứa ghế `AVAILABLE` (BR-GSO-033) |
| Điều kiện sau | Tập ứng viên `C_g` (|C_g| ≤ M) cho mỗi nhóm g trong bộ nhớ worker; thống kê `candidateCount` theo nhóm lưu vào `allocation_batch_runs.metrics`; nhóm có `C_g = ∅` được đánh dấu `UNASSIGNED` lý do `NO_FEASIBLE_BLOCK` |
| Input | Snapshot (bitmap ghế AVAILABLE, giá theo ghế, tọa độ, cờ accessible), nhóm (quantity, tier, budget, preferences, accessibilityCount, allowSplit), `gso.candidates_per_group` (M, mặc định 20), trọng số điểm của sự kiện (`allocation_policies` của SSA) |
| Output | `C_g = [{seatIds, totalPriceVnd, score S, breakdown, isSplit, orphanDelta}]` sắp theo S giảm dần, tie-break theo seat id nhỏ nhất |
| Business Rules | BR-GSO-005, 007, 008, 009, 010, 025, 029, 033 |
| Main Flow | 1. Nạp snapshot → 2. với mỗi nhóm: gọi `findCandidateBlocks` cho khối liền nhau → 3. nếu `allowSplit` và số khối liền < M: sinh thêm khối tách 2 phần hợp lệ → 4. loại khối vượt ngân sách, sai tier, thiếu ghế tiếp cận → 5. giữ top-M |
| Alternative Flow | A1. Nhóm có `accessibilityCount > 0`: chỉ khối chứa ≥ `accessibilityCount` ghế accessible. A2. Khi solver cần (greedy hết ứng viên), sinh lại ứng viên trên **phần ghế còn lại** (residual) cho nhóm đó |
| Exception Flow | E1. Không có ứng viên → `UNASSIGNED/NO_FEASIBLE_BLOCK`. E2. Lỗi thư viện SSA với một nhóm → nhóm `UNASSIGNED/CANDIDATE_ERROR`, batch tiếp tục; > 5% nhóm lỗi → run `FAILED` → fallback (FEAT-GSO-011) |
| Validation | `M` ∈ [1, `allocation_solver_limits.max_candidates_per_group`]; snapshot hash khớp batch |
| Permissions | Không có permission người dùng (tác vụ hệ thống); xem kết quả qua PERM-GSO-009 |
| Màn hình liên quan | SCR-GSO-005 (tab "Ứng viên" tổng hợp) |
| API dự kiến | Nội bộ (service interface); thống kê qua API-GSO-016 |
| Dependencies | MOD-06 SSA (thư viện + hàm điểm), MOD-04 (snapshot), MOD-03 (tọa độ, lối đi), MOD-07/MOD-02 (giá) |
| Phase | Phase 3 |
| Acceptance Criteria | AC-GSO-007, 008 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-GSO-003 — Tối ưu nhiều nhóm khách hàng

| Mục | Nội dung |
|---|---|
| Tên chức năng | Tối ưu nhiều nhóm khách hàng (Multi-group optimization) |
| Mô tả | Chọn cho mỗi nhóm tối đa một khối từ `C_g` sao cho không ghế nào bị dùng hai lần và hàm mục tiêu đa tiêu chí F lớn nhất. Pipeline mặc định: greedy theo thứ tự ưu tiên → local search (swap/relocate) trong thời gian còn lại → validator → chọn run tốt nhất hợp lệ |
| Mục đích | Tăng lấp đầy, giảm ghế lẻ và tách nhóm so với xếp tuần tự |
| Actor | System; Operator giám sát |
| Điều kiện trước | Batch `CLOSED` (hoặc `LOTTERY` tạo từ draw), có ≥ 1 item `QUEUED` |
| Điều kiện sau | Batch `SOLVED`; mỗi item `ASSIGNED` (có `assigned_result_id` → `allocation_results`) hoặc `UNASSIGNED` + lý do; ≥ 1 `allocation_batch_runs` với `is_selected = true`; publish `allocation.batch.completed` |
| Input | `C_g` mọi nhóm, priority rank, cấu hình mục tiêu (`gso.objective_mode`, `gso.objective_weights`), timeout |
| Output | Lời giải + chỉ số: occupancy, orphan rate, satisfaction rate, revenue, inversion count, latency |
| Business Rules | BR-GSO-006, 007, 011, 014, 015, 016, 017, 018, 025, 031, 033 |
| Main Flow | 1. Batch `CLOSED → SOLVING`, worker nhận job (lease) → 2. FEAT-GSO-002 → 3. Greedy (run 1) → 4. Local search khởi tạo từ greedy (run 2) đến khi hết `gso.solver_timeout_ms` hoặc hội tụ → 5. Validator cả hai → 6. chọn run có F lớn nhất đã qua validator → 7. ghi `allocation_results`, cập nhật items → 8. `SOLVED`, publish event |
| Alternative Flow | A1. Batch 0 item → `FINALIZED` ngay, không chạy solver. A2. Batch 1 nhóm → chỉ greedy (tương đương SSA). A3. `gso.objective_mode = LEXICOGRAPHIC`: so sánh theo thứ tự (fairness → occupancy → satisfaction → orphan → revenue) |
| Exception Flow | E1. Timeout → FEAT-GSO-011. E2. Worker chết (lease hết hạn) → job chạy lại từ snapshot đã lưu (tất định, BR-GSO-025). E3. Validator fail ở mọi run → batch `FAILED`, items `UNASSIGNED/SOLVER_FAILED`, khách được thông báo chuyển sang chọn ghế thủ công |
| Validation | Validator: không trùng ghế, đủ số ghế, đúng tier, ngân sách, accessible, mọi ghế thuộc snapshot AVAILABLE |
| Permissions | PERM-GSO-009 (xem), PERM-GSO-011 (hủy) |
| Màn hình liên quan | SCR-GSO-005, SCR-GSO-006 |
| API dự kiến | API-GSO-010, 011, 012, 016 |
| Dependencies | FEAT-GSO-002, MOD-14 (job queue/worker), MOD-06 |
| Phase | Phase 3 |
| Acceptance Criteria | AC-GSO-009, 010, 033, 036, 039 |
| Ví dụ (đặc tả v2, 15.EX) | Hàng A còn 6 ghế liền, hàng B còn 4; nhóm 4 vé (rank 1) và nhóm 6 vé (rank 2). Phân bổ lần lượt (run `GREEDY`): nhóm 4 lấy khối điểm cao nhất ở hàng A → hàng A chỉ còn 2 ghế, nhóm 6 `UNASSIGNED` → phục vụ 4 khách. Tối ưu toàn cục: move `EJECT` của local search (nhóm 6 nhận hàng A, nhóm 4 chuyển sang hàng B) → phục vụ 10 khách, 0 inversion; `DP_SEGMENT_MATCHING` cho cùng kết quả. Tính F chi tiết: [algorithms.md](algorithms.md) §11 |
| Ràng buộc (đặc tả v2, 15.C) | Không di chuyển ghế `SOLD` hay ghế đang giữ hợp lệ (`HELD`, `PAYMENT_PENDING`, `RECOVERY_HOLD`) để đạt mục tiêu: ứng viên chỉ gồm ghế `AVAILABLE` của snapshot; không move nào tác động ghế ngoài lời giải của chính batch (BR-GSO-033, INV-001, INV-011) |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-GSO-004 — Tối ưu tỷ lệ lấp đầy và số khách được phục vụ

| Mục | Nội dung |
|---|---|
| Tên chức năng | Tối ưu tỷ lệ lấp đầy và số khách được phục vụ (Occupancy / customers served) |
| Mô tả | Thành phần mục tiêu `F_occ = Σ_g k_g·assigned_g / N_avail` (số ghế được gán / số ghế AVAILABLE trong phạm vi batch). Trọng số `occupancy` mặc định 0.30. Báo cáo occupancy của batch và của suất diễn sau commit |
| Mục đích | Bán được nhiều ghế hơn trong cùng nguồn cung, giảm ghế trống không bán được |
| Actor | System; Organizer cấu hình trọng số (trong giới hạn) |
| Điều kiện trước | Batch `DRAFT` (cấu hình) / `SOLVING` (tính) |
| Điều kiện sau | `allocation_batch_runs.metrics.occupancyRate` được ghi |
| Input | Lời giải, `N_avail` của snapshot trong phạm vi tier của batch |
| Output | `occupancyRate` ∈ [0,1], `seatsAssigned`, `customersServed`, `groupsServed` |
| Business Rules | BR-GSO-011 |
| Main Flow | 1. Solver đánh giá F với thành phần occupancy → 2. move local search ưu tiên xếp thêm nhóm `UNASSIGNED` (relocate để giải phóng đoạn ghế liền) → 3. ghi metric |
| Alternative Flow | A1. Organizer tăng trọng số occupancy (vẫn Σ=1) cho đêm diễn ít khách |
| Exception Flow | E1. Trọng số không hợp lệ (âm, Σ≠1) → 422 `GSO_WEIGHTS_INVALID` |
| Validation | Mỗi trọng số ∈ [0,1], tổng = 1 (sai số 1e-6) |
| Permissions | PERM-GSO-006 (cấu hình), PERM-GSO-009 (xem) |
| Màn hình liên quan | SCR-GSO-004, SCR-GSO-005 |
| API dự kiến | API-GSO-007, API-GSO-010 |
| Dependencies | FEAT-GSO-003 |
| Phase | Phase 3 |
| Acceptance Criteria | AC-GSO-011, 012, 036, 037 |
| Mở rộng (đặc tả v2, 15.F5) | Chỉ số `customersServed = Σ_g k_g·y_g` (mỗi vé một khách nên bằng số ghế được gán) và `groupsServed = Σ_g y_g`; `f_occ` có cùng tử số nên tối đa hóa `f_occ` là tối đa hóa số khách được phục vụ. Hồ sơ mẫu `MAX_SERVED` (FEAT-GSO-017) đặt trọng số occupancy cao. Ví dụ đặc tả: phân bổ lần lượt phục vụ 4, tối ưu toàn cục phục vụ 10 (FEAT-GSO-003) |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-GSO-005 — Tối ưu doanh thu theo chính sách

| Mục | Nội dung |
|---|---|
| Tên chức năng | Tối ưu doanh thu theo chính sách (Policy-based revenue) |
| Mô tả | Thành phần mục tiêu `F_rev = Σ_g price(b_g) / Σ_g budgetCap_g` (doanh thu tiềm năng chuẩn hóa). GSO **không đổi giá**; chỉ ưu tiên tổ hợp khối giúp bán nhiều ghế giá cao **trong ngân sách và hạng vé khách đã chọn**. Báo cáo doanh thu tiềm năng (khi commit) và doanh thu thực (khi hold `CONVERTED`) |
| Mục đích | Cho Organizer đánh đổi giữa doanh thu và trải nghiệm có kiểm soát |
| Actor | System; Organizer (chỉnh trọng số `revenue` trong trần `gso.max_revenue_weight`); Accountant (đọc) |
| Điều kiện trước | Giá theo ghế có trong snapshot |
| Điều kiện sau | `metrics.revenuePotentialVnd`; sau khi khách phản hồi: `metrics.revenueRealizedVnd` |
| Input | Giá ghế (BIGINT VND), ngân sách nhóm |
| Output | Doanh thu tiềm năng/thực (VND) |
| Business Rules | BR-GSO-008, 011, 012 |
| Main Flow | 1. Tính F với trọng số `revenue` (mặc định 0.10) → 2. ghi metric → 3. cập nhật realized từ `booking.hold.converted` |
| Alternative Flow | A1. Organizer chọn hồ sơ `REVENUE_POLICY` hoặc chỉnh trọng số `revenue` ∈ [0, 0.5] (FEAT-GSO-017) |
| Exception Flow | E1. Giá thiếu cho ghế trong snapshot → ghế bị loại khỏi snapshot (không bán ghế không có giá), log cảnh báo |
| Validation | `budgetCap_g` = ngân sách hoặc `quantity × max giá tier` khi không nhập ngân sách |
| Permissions | PERM-GSO-006, PERM-GSO-009 (Accountant: Conditional) |
| Màn hình liên quan | SCR-GSO-004, SCR-GSO-005 |
| API dự kiến | API-GSO-007, API-GSO-010 |
| Dependencies | MOD-07 PRC (bảng giá tĩnh theo hạng/khu — lát cắt tối thiểu dùng từ Phase 2; giá động Phase 4), MOD-04 (`booking.hold.converted`) |
| Phase | Phase 3 |
| Acceptance Criteria | AC-GSO-013, 047 |
| Mở rộng (đặc tả v2, 15.F9) | "Theo chính sách": giá mỗi ghế do chính sách giá quyết định — Phase 3 dùng bảng giá tĩnh theo hạng/khu (lát cắt MOD-07, spec-v2-mapping §2), từ Phase 4 dùng báo giá MOD-07 tại thời điểm snapshot; GSO không đổi giá, không gán ngoài hạng vé/ngân sách (BR-GSO-012), không tính khuyến mãi (voucher áp dụng ở MOD-07 khi tạo đơn). Trọng số `revenue` chỉnh được trong [0, `gso.max_revenue_weight` = 0.5] để doanh thu không lấn át trải nghiệm (BR-GSO-036) |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-GSO-006 — Hạn chế tách nhóm (tối đa nhóm ngồi cạnh nhau)

| Mục | Nội dung |
|---|---|
| Tên chức năng | Hạn chế tách nhóm (Group split minimization) |
| Mô tả | Mặc định nhóm phải ngồi liền nhau một khối. Nếu khách bật `allowSplit`, khối có thể tách tối đa `gso.max_split_parts` (mặc định 2) phần, cùng section, hai hàng liền kề (lệch cột ≤ 2 ghế); mỗi khối tách chịu phạt `split` trong F |
| Mục đích | Giữ trải nghiệm nhóm, chỉ tách khi đổi lại được ghế cho nhóm thay vì `UNASSIGNED` |
| Actor | Customer (chọn `allowSplit`), System |
| Điều kiện trước | Nhóm `quantity ≥ 2` |
| Điều kiện sau | `allocation_results.is_split` đúng; `metrics.splitRate` |
| Input | `allowSplit`, `gso.max_split_parts`, trọng số `split` |
| Output | Khối liền hoặc tách hợp lệ |
| Business Rules | BR-GSO-007, 009, 010 |
| Main Flow | 1. Sinh khối liền → 2. nếu cho phép, sinh khối tách → 3. solver phạt khối tách → 4. ưu tiên khối liền khi F tương đương |
| Alternative Flow | A1. `quantity = 1`: không áp dụng |
| Exception Flow | E1. `allowSplit=false` và không có khối liền → `UNASSIGNED/NO_CONTIGUOUS_BLOCK` |
| Validation | `allowSplit` boolean; tách khác section bị loại |
| Permissions | PERM-GSO-001 (Customer), PERM-GSO-006 (Organizer chỉnh trọng số) |
| Màn hình liên quan | SCR-GSO-001, SCR-GSO-004 |
| API dự kiến | API-GSO-001, API-GSO-007 |
| Dependencies | MOD-06 (định nghĩa liền nhau), MOD-03 (hàng, lối đi) |
| Phase | Phase 3 |
| Acceptance Criteria | AC-GSO-014, 015, 037 |
| Mở rộng (đặc tả v2, 15.F6) | Chỉ số `groupsSeatedTogether = Σ_g y_g·(1 − split(b_g))` và `togetherRate = groupsSeatedTogether / G` (tính trên **tổng số nhóm**, khác `splitRate` tính trên nhóm được gán) — nhóm `UNASSIGNED` không được tính là ngồi cạnh nhau. Hồ sơ mẫu `GROUP_FIRST` (FEAT-GSO-017) |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-GSO-007 — Hạn chế ghế lẻ

| Mục | Nội dung |
|---|---|
| Tên chức năng | Hạn chế ghế lẻ (Orphan seat minimization) |
| Mô tả | Ghế lẻ = ghế còn AVAILABLE sau phân bổ mà hai bên (cùng hàng) là ghế không AVAILABLE, lối đi hoặc biên hàng (định nghĩa chung: [seat-fragmentation.md](../../11-algorithms/seat-fragmentation.md); đếm bằng `countOrphans` của SSA). Phạt trong F theo số ghế lẻ **sau toàn bộ lời giải** (không chỉ từng nhóm); tùy chọn giới hạn cứng `gso.max_orphans_created_per_group` |
| Mục đích | Ghế lẻ khó bán → giảm doanh thu (vấn đề trong mindmap) |
| Actor | System; Organizer cấu hình |
| Điều kiện trước | Snapshot có thông tin hàng/lối đi |
| Điều kiện sau | `metrics.orphanSeats`, `metrics.orphanRate`, `allocation_results.orphan_created` |
| Input | Lời giải, snapshot |
| Output | Số ghế lẻ, tỷ lệ |
| Business Rules | BR-GSO-013 |
| Main Flow | 1. Tính orphan delta khi đánh giá move (tăng dần theo hàng bị ảnh hưởng) → 2. phạt trong F → 3. ghi metric |
| Alternative Flow | A1. Bật giới hạn cứng → khối tạo nhiều hơn giới hạn bị loại khỏi `C_g` |
| Exception Flow | E1. Giới hạn cứng khiến nhóm không còn ứng viên → `UNASSIGNED/ORPHAN_LIMIT` (hiển thị cho Organizer để cân nhắc nới) |
| Validation | `gso.max_orphans_created_per_group` null hoặc số nguyên 0..6 |
| Permissions | PERM-GSO-006, PERM-GSO-009 |
| Màn hình liên quan | SCR-GSO-004, SCR-GSO-005 |
| API dự kiến | API-GSO-007, API-GSO-010 |
| Dependencies | MOD-17 FRG (hàm `detectOrphans`, Phase 3 — cùng phase), MOD-06 (`countOrphans` bản trước, nay ủy quyền cho MOD-17) |
| Phase | Phase 3 |
| Acceptance Criteria | AC-GSO-016, 038 |
| Mở rộng (đặc tả v2, 15.F7) | Định nghĩa và hàm đếm ghế lẻ thống nhất với MOD-17 (`detectOrphans`, ngưỡng `fragmentation.k_min`, FEAT-FRG-002) để `orphanSeats`/`orphanRate` của GSO trùng với dashboard phân mảnh; báo cáo thêm `orphanSeatsBefore` (snapshot) và `orphanSeatsAfter` (sau lời giải). Đề xuất `GLOBAL_OPTIMIZATION_MODE` của MOD-17 (FEAT-FRG-008) được Organizer áp dụng bằng cách chọn hồ sơ trọng số có `orphan` cao |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-GSO-008 — Đảm bảo ngân sách

| Mục | Nội dung |
|---|---|
| Tên chức năng | Đảm bảo ngân sách (Budget guarantee) |
| Mô tả | Ràng buộc cứng: tổng giá khối gán cho nhóm ≤ `budgetVnd`. Kiểm tra 3 lần: lúc sinh ứng viên, ở validator, và khi commit (giá có thể đổi giữa snapshot và commit). Không có ngân sách → chỉ ràng buộc hạng vé |
| Mục đích | Không bao giờ giữ ghế đắt hơn khách chấp nhận |
| Actor | Customer, System |
| Điều kiện trước | `budgetVnd` (nếu có) ≥ `quantity × giá thấp nhất` của tier đã chọn |
| Điều kiện sau | Mọi item `ASSIGNED/HELD` có `total_price_vnd ≤ budget_vnd` |
| Input | `budgetVnd` (BIGINT VND), giá theo ghế |
| Output | Khối trong ngân sách hoặc `UNASSIGNED/BUDGET_TOO_LOW` |
| Business Rules | BR-GSO-008, 012, 019 |
| Main Flow | 1. Validate ngân sách khi gửi → 2. lọc ứng viên → 3. validator → 4. commit: BKG trả giá hiện hành, GSO so lại |
| Alternative Flow | A1. Giá giảm khi commit → giữ giá thấp hơn (giá chính thức do MOD-04/MOD-07 tính khi tạo order) |
| Exception Flow | E1. Giá tăng vượt ngân sách khi commit → item `CONFLICTED` → vòng sửa (repair) BR-GSO-019. E2. Ngân sách < giá tối thiểu → 422 `GSO_BUDGET_INVALID` khi gửi |
| Validation | `budgetVnd` số nguyên ≥ 0, ≤ 1.000.000.000 |
| Permissions | PERM-GSO-001 |
| Màn hình liên quan | SCR-GSO-001, SCR-GSO-002 |
| API dự kiến | API-GSO-001, API-GSO-013 |
| Dependencies | MOD-02/MOD-07 (giá), MOD-04 (giá tại commit) |
| Phase | Phase 3 |
| Acceptance Criteria | AC-GSO-017, 018 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-GSO-009 — Kiểm soát tính công bằng

| Mục | Nội dung |
|---|---|
| Tên chức năng | Kiểm soát tính công bằng (Fairness control) |
| Mô tả | Mỗi item có `priority_rank` (thời điểm gửi hợp lệ, hoặc rank bốc thăm với LOTTERY). Hai chỉ số: (1) **priority inversion** — cặp (i, j) với i ưu tiên cao hơn bị `UNASSIGNED` trong khi j ưu tiên thấp hơn được gán và một ứng viên của i chỉ bị chặn bởi ghế của j; (2) **satisfaction floor** — nhóm được gán phải có `sat_g ≥ gso.min_group_satisfaction`. Ràng buộc: inversion ≤ `gso.max_priority_inversions` (mặc định 0) |
| Mục đích | Tối ưu toàn cục không được hy sinh người đến trước / trúng thăm trước |
| Actor | System; Organizer cấu hình (BEST_AVAILABLE); LOTTERY cố định = 0 |
| Điều kiện trước | Items có `priority_rank` duy nhất trong batch |
| Điều kiện sau | `metrics.priorityInversions`, `metrics.minSatisfaction`, `allocation_batch_items.satisfaction` |
| Input | Lời giải, rank, `C_g` |
| Output | Số inversion, satisfaction từng nhóm |
| Business Rules | BR-GSO-014, 015, 030 |
| Main Flow | 1. Greedy xử lý theo rank (inversion = 0 theo cấu trúc) → 2. local search từ chối move làm inversion vượt giới hạn hoặc sat dưới floor → 3. validator đếm lại |
| Alternative Flow | A1. Organizer cho phép inversion > 0 với BEST_AVAILABLE để tăng lấp đầy (hiển thị cảnh báo, audit) |
| Exception Flow | E1. Run vi phạm → validator loại run → dùng run hợp lệ khác (luôn có greedy) |
| Validation | `gso.max_priority_inversions` ∈ [0, 50]; `gso.min_group_satisfaction` ∈ [0, 1] |
| Permissions | PERM-GSO-006, PERM-GSO-009 |
| Màn hình liên quan | SCR-GSO-004, SCR-GSO-005 |
| API dự kiến | API-GSO-007, API-GSO-010 |
| Dependencies | MOD-16 FAE (rank, Phase 4), [fairness.md](../../11-algorithms/fairness.md) |
| Phase | Phase 3 |
| Acceptance Criteria | AC-GSO-019, 020 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-GSO-010 — So sánh chiến lược phân bổ

| Mục | Nội dung |
|---|---|
| Tên chức năng | So sánh chiến lược phân bổ (Strategy comparison / dry-run) |
| Mô tả | Tạo batch `DRY_RUN` từ (a) snapshot ẩn danh của batch thật đã kết thúc, hoặc (b) dataset sinh tổng hợp có seed; chạy nhiều thuật toán (GREEDY, LOCAL_SEARCH, ILP_CPSAT qua runner Python + OR-Tools) với cùng input; báo cáo chỉ số và **optimality gap** so với cận trên của ILP. Dữ liệu nằm ở schema `lab`, không bao giờ commit |
| Mục đích | Bằng chứng cho ADR (PoC-05), chọn tham số M/timeout, tái lập kết quả |
| Actor | Analyst, Organizer, Operator |
| Điều kiện trước | Dataset ≤ `allocation_solver_limits.max_dry_run_seats`; batch nguồn đã `FINALIZED` (nếu dùng snapshot thật) |
| Điều kiện sau | Batch `DRY_RUN` `FINALIZED`; `lab.allocation_batch_runs` mỗi thuật toán × seed; GSO publish `allocation.batch.completed` với `type=DRY_RUN` |
| Input | `sourceBatchId` hoặc `generator {seats, groups, groupSizeDist, seed}`, `algorithms[]`, `seeds[]`, `timeoutMs`, trọng số |
| Output | Bảng so sánh: F, occupancy, orphan, satisfaction, revenue, inversion, latency, gap |
| Business Rules | BR-GSO-023, 025, 027 |
| Main Flow | 1. Analyst gửi API-GSO-017 → 2. tạo batch DRY_RUN (schema `lab`) → 3. job chạy từng thuật toán × seed → 4. lưu runs → 5. API-GSO-018 trả bảng so sánh |
| Alternative Flow | A1. MOD-13 LAB/MOD-19 TWN gọi thư viện trực tiếp trong simulation (không qua API) |
| Exception Flow | E1. Runner Python/OR-Tools không khả dụng → run ILP `FAILED/SOLVER_UNAVAILABLE`, các run khác vẫn có kết quả. E2. Dataset vượt giới hạn → 422 `GSO_DRY_RUN_TOO_LARGE` |
| Validation | `algorithms` ⊆ {GREEDY, LOCAL_SEARCH, LARGEST_FIRST_GREEDY, DP_SEGMENT_MATCHING, MCMF_ZONE_BALANCE, ILP_CPSAT, CP_SAT_INTERVAL, PARETO_EPSILON}; `seeds` 1..10 phần tử; `timeoutMs` ≤ giới hạn nền tảng dry-run ([validations.md](validations.md) §4) |
| Permissions | PERM-GSO-013, PERM-GSO-014 |
| Màn hình liên quan | SCR-GSO-007, SCR-GSO-011 |
| API dự kiến | API-GSO-017, API-GSO-018 |
| Dependencies | MOD-13 LAB (lưu trữ `lab`, báo cáo), MOD-19 TWN, Python + OR-Tools runner |
| Phase | Phase 3 (PoC-05) |
| Acceptance Criteria | AC-GSO-021, 022, 023, 046 |
| Mở rộng (đặc tả v2, 15.F10, 15.A1–A7) | **Chiến lược** = (thuật toán, hồ sơ trọng số hoặc trọng số, tham số M/timeout/iterLimit). Thuật toán thêm: `LARGEST_FIRST_GREEDY`, `DP_SEGMENT_MATCHING` (DP + bipartite matching), `MCMF_ZONE_BALANCE` (min-cost max-flow), `CP_SAT_INTERVAL` (constraint programming), `PARETO_EPSILON` (đa mục tiêu ε-constraint) — [algorithms.md](algorithms.md) §12. Báo cáo thêm `customersServed`, `groupsSeatedTogether`, `balanceScore`, uplift so với `GREEDY` và tập Pareto (không bị trội). Nguồn thêm `LIVE_INVENTORY` (FEAT-GSO-018). Chỉ `GREEDY`, `LOCAL_SEARCH`, `LARGEST_FIRST_GREEDY` được dùng cho batch thật; các chiến lược khác chỉ offline (BR-GSO-039). Tối đa 10 chiến lược/dry-run |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-GSO-011 — Timeout và Fallback

| Mục | Nội dung |
|---|---|
| Tên chức năng | Timeout và Fallback |
| Mô tả | Mọi run live bị chặn bởi `gso.solver_timeout_ms` (mặc định 5.000 ms, ≤ giới hạn nền tảng 30.000 ms). Khi hết giờ hoặc lỗi: dùng incumbent tốt nhất của local search nếu qua validator; nếu không, dùng greedy baseline (luôn khả thi); nếu greedy lỗi → batch `FAILED`. Operator có thể ép fallback ngay (API-GSO-015). Super Admin đặt giới hạn nền tảng |
| Mục đích | Khách luôn nhận kết quả trong thời gian chặn trên (rủi ro R05) |
| Actor | System, Operator, Super Admin |
| Điều kiện trước | Batch `SOLVING` |
| Điều kiện sau | Run `TIMED_OUT` hoặc `FALLBACK_GREEDY` được ghi; batch `SOLVED` với `metrics.fallbackUsed = true` hoặc `FAILED` |
| Input | Timeout, deadline tuyệt đối = `closed_at + timeout + 1.000 ms` (biên ghi kết quả) |
| Output | Lời giải hợp lệ hoặc thất bại có lý do |
| Business Rules | BR-GSO-016, 017, 018 |
| Main Flow | 1. Solver kiểm tra deadline mỗi vòng → 2. hết giờ: dừng, lấy incumbent → 3. validator → 4. ghi run, `SOLVED` |
| Alternative Flow | A1. Operator ép fallback → hủy local search, dùng greedy. A2. Super Admin cập nhật giới hạn (áp dụng cho batch tạo sau đó) |
| Exception Flow | E1. Không có incumbent và greedy lỗi → `FAILED`, items `UNASSIGNED/SOLVER_FAILED`, thông báo khách |
| Validation | Timeout ∈ [500, `max_timeout_ms`]; Super Admin: `max_timeout_ms` ∈ [1.000, 30.000] |
| Permissions | PERM-GSO-012 (Operator), PERM-GSO-015 (Super Admin), PERM-GSO-006 (Organizer chọn timeout trong giới hạn) |
| Màn hình liên quan | SCR-GSO-006, SCR-GSO-008 |
| API dự kiến | API-GSO-015, API-GSO-019, API-GSO-020 |
| Dependencies | MOD-14 (job timeout, metrics) |
| Phase | Phase 3 |
| Acceptance Criteria | AC-GSO-024, 025, 026 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-GSO-012 — Commit kết quả (hold ALLOCATION)

| Mục | Nội dung |
|---|---|
| Tên chức năng | Commit kết quả phân bổ thành hold `ALLOCATION` |
| Mô tả | Batch `SOLVED` được commit: chế độ `AUTO` (hệ thống commit ngay khi validator pass) hoặc `MANUAL_APPROVAL` (Organizer duyệt). Với mỗi item `ASSIGNED`, GSO gọi service nội bộ MOD-04 tạo hold loại `ALLOCATION` (TTL `gso.allocation_hold_ttl_seconds`), mỗi nhóm một transaction riêng (all-or-nothing cho nhóm). MOD-04 kiểm tra lại ghế `AVAILABLE` (INV-001). Nhóm xung đột → `CONFLICTED` → chạy sửa trên phần còn lại tối đa `gso.max_repair_rounds` vòng → còn lại `UNASSIGNED/CONFLICT` |
| Mục đích | Biến lời giải thành giữ chỗ thật mà không vi phạm nguồn sự thật ghế |
| Actor | System (AUTO), Organizer (MANUAL_APPROVAL), Operator (hủy khẩn cấp — không duyệt) |
| Điều kiện trước | Batch `SOLVED` (hoặc `PENDING_APPROVAL` với MANUAL); performance `ON_SALE` |
| Điều kiện sau | Batch `COMMITTED`; items `HELD` (có `hold_id`) hoặc `UNASSIGNED`; publish `allocation.batch.committed`; MOD-04 publish `booking.hold.created` |
| Input | Batch id, `Idempotency-Key` (MANUAL), idempotency nội bộ mỗi item = `gso:{batchId}:{itemId}` |
| Output | Số item `HELD`, `CONFLICTED`, `UNASSIGNED` |
| Business Rules | BR-GSO-018, 019, 020, 021, 026, 031, 033 |
| Main Flow | 1. `SOLVED → COMMITTING` → 2. lần lượt theo `priority_rank` gọi BKG `createAllocationHold(itemId, seatIds, ttl)` → 3. thành công: item `HELD` → 4. xung đột: item `CONFLICTED` → 5. sau vòng: repair cho nhóm `CONFLICTED` trên snapshot mới (greedy) → 6. `COMMITTED`, thông báo khách |
| Alternative Flow | A1. MANUAL: `SOLVED → PENDING_APPROVAL` → Organizer duyệt (API-GSO-013) → bước 1. A2. Quá `gso.approval_timeout_seconds` → batch `CANCELLED`, items `CANCELLED` |
| Exception Flow | E1. Worker chết giữa chừng → chạy lại commit; item đã `HELD` bỏ qua nhờ idempotency key. E2. `catalog.performance.sales_paused` khi `COMMITTING` → dừng tạo hold mới, item chưa commit `CANCELLED`; hold đã tạo do MOD-04 xử lý theo chính sách tạm dừng |
| Validation | Validator pass; batch `type ≠ DRY_RUN`; người duyệt có role Organizer của tổ chức sở hữu sự kiện; Operator không được duyệt (BR-GSO-020) |
| Permissions | PERM-GSO-010 (duyệt), PERM-GSO-011 (hủy) |
| Màn hình liên quan | SCR-GSO-005, SCR-GSO-006 |
| API dự kiến | API-GSO-013, API-GSO-014 |
| Dependencies | MOD-04 BKG (tạo hold `ALLOCATION`, re-validate), MOD-02 (trạng thái performance), Notification Center MOD-14 (tiêu thụ `allocation.item.resolved`, template `gso.result_ready`, `gso.unassigned`) |
| Phase | Phase 3 |
| Acceptance Criteria | AC-GSO-027, 028, 029, 034 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-GSO-013 — Khách xem/xác nhận kết quả phân bổ

| Mục | Nội dung |
|---|---|
| Tên chức năng | Khách xem và xác nhận/từ chối kết quả phân bổ |
| Mô tả | Customer nhận thông báo (WebSocket `allocation.result_ready` + in-app/email qua Notification Center MOD-14), xem vị trí ghế trên sơ đồ, giá, đồng hồ đếm ngược TTL hold. Chấp nhận → GSO gọi MOD-04 tạo order `PENDING_PAYMENT` từ hold rồi chuyển sang checkout (khi bắt đầu thanh toán, hold chuyển `PAYMENT_PENDING` và ghế `PAYMENT_PENDING` — domain-model §3.4; item vẫn `ACCEPTED`); từ chối → hold `RELEASED`; không phản hồi → hold `EXPIRED`. Ghế trả về `AVAILABLE`, **không** tự phân bổ lại trong cùng batch |
| Mục đích | Khách giữ quyền quyết định; ghế không dùng được trả lại bán |
| Actor | Customer |
| Điều kiện trước | Item thuộc khách (Own); item `HELD`, hold chưa hết hạn |
| Điều kiện sau | Accept: item `ACCEPTED`, có `order_id`; sau `booking.hold.converted` → `CONVERTED`. Decline: `DECLINED`. Hết hạn: `EXPIRED` |
| Input | `itemId`, `Idempotency-Key` (accept) |
| Output | Accept: `orderId`, URL checkout; Decline: 204 |
| Business Rules | BR-GSO-021, 022, 027 |
| Main Flow | 1. Nhận thông báo → 2. SCR-GSO-002 (API-GSO-003) → 3. Accept (API-GSO-004) → 4. MOD-04 tạo order → 5. checkout/payment MOD-08 → 6. `booking.hold.converted` → item `CONVERTED` |
| Alternative Flow | A1. Decline (API-GSO-005) → MOD-04 release hold → `DECLINED`. A2. Item `UNASSIGNED`: hiển thị lý do + nút "Chọn ghế thủ công" (SCR của MOD-04) |
| Exception Flow | E1. Hold đã hết hạn → 409 `GSO_HOLD_EXPIRED`. E2. Accept trùng (cùng key) → trả lại order cũ. E3. Thanh toán thất bại → xử lý theo hold/payment MOD-04/MOD-08 |
| Validation | Item thuộc user hiện tại; trạng thái `HELD` (accept/decline) |
| Permissions | PERM-GSO-003, PERM-GSO-004 |
| Màn hình liên quan | SCR-GSO-002 |
| API dự kiến | API-GSO-003, 004, 005 |
| Dependencies | MOD-04 (order, release), MOD-08 (thanh toán), MOD-03 (render sơ đồ) |
| Phase | Phase 3 |
| Acceptance Criteria | AC-GSO-030, 031, 032 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-GSO-014 — Phân tích kho ghế trống và cấu trúc dãy

| Mục | Nội dung |
|---|---|
| Tên chức năng | Phân tích kho ghế trống và cấu trúc dãy (Inventory & row-structure analysis) |
| Mô tả | Với một suất diễn, đọc trạng thái hiện tại của `performance_seats` (chỉ đọc) và cấu trúc sơ đồ (phiên bản `PUBLISHED`) để báo cáo: (1) số ghế theo 8 trạng thái (`AVAILABLE`, `HELD`, `PAYMENT_PENDING`, `SOLD`, `BLOCKED`, `MAINTENANCE`, `RESERVED`, `RECOVERY_HOLD`) theo khu và hạng vé, tỷ lệ lấp đầy từng khu; (2) cấu trúc dãy: các đoạn ghế `AVAILABLE` liền nhau tối đa (segment — dùng `computeSegments` của MOD-17, FEAT-FRG-001), histogram độ dài đoạn, số ghế lẻ hiện tại (FEAT-FRG-002); (3) **năng lực khối**: với mỗi k = 1..6, số khối k ghế liền rời nhau tối đa `blockCapacity[k] = Σ_seg ⌊L/k⌋` và số đoạn lấp kín được mà không để ghế lẻ (DP — [algorithms.md](algorithms.md) §12.1); số ghế trống bị che khuất tầm nhìn (`map_seats.view_restriction` là thuộc tính, không phải trạng thái) |
| Mục đích | Organizer/Operator biết kho ghế còn phục vụ được bao nhiêu nhóm mỗi cỡ trước khi mở batch hay chọn chiến lược; nền cho FEAT-GSO-015 (đối chiếu cung–cầu) và FEAT-GSO-018 (chạy thử) |
| Actor | Organizer (sự kiện của tổ chức), Operator, Analyst (dữ liệu tổng hợp, không PII) |
| Điều kiện trước | Performance thuộc scope; performance đã gán seat map version `PUBLISHED` |
| Điều kiện sau | Không ghi dữ liệu vận hành; kết quả kèm `asOf`, `seatMapVersionId` |
| Input | `performanceId`, `tierIds[]` (tùy chọn), `groupBy` ∈ {`SECTION`, `TIER`, `ZONE`} (`ZONE` = nhóm khu theo hồ sơ trọng số, FEAT-GSO-016) |
| Output | `{ asOf, seatMapVersionId, totals.byStatus, zones[{zoneId, sellableCapacity, byStatus, occupancyRate, segmentHistogram, orphanSeats, blockCapacity[1..6], orphanFreeSegments}], restrictedViewAvailable }` |
| Business Rules | BR-GSO-033, BR-GSO-035 |
| Main Flow | 1. Mở SCR-GSO-009 hoặc tab Phân tích của SCR-GSO-011 → 2. API-GSO-021 → 3. kiểm tra scope → 4. đọc trạng thái ghế qua service MOD-04 (read-only, không khóa) → 5. gọi `computeSegments`/`detectOrphans` (MOD-17) → 6. tính `blockCapacity`, DP lấp đoạn → 7. trả kết quả |
| Alternative Flow | A1. Lọc theo hạng vé. A2. Khu đứng/không số (MOD-03): chỉ báo cáo sức chứa và số chỗ còn lại, không có segment |
| Exception Flow | E1. Performance ngoài scope → 404 `GSO_NOT_FOUND`. E2. Chưa có sơ đồ `PUBLISHED` → 409 `GSO_SEAT_MAP_NOT_READY`. E3. Vượt rate limit → 429 |
| Validation | [validations.md](validations.md) §7 |
| Permissions | PERM-GSO-016 |
| Màn hình liên quan | SCR-GSO-009, SCR-GSO-011 |
| API dự kiến | API-GSO-021 |
| Dependencies | MOD-04 (trạng thái ghế), MOD-03 (hàng, lối đi, `view_restriction`), MOD-17 (segment, ghế lẻ) |
| Phase | Phase 3 |
| Acceptance Criteria | AC-GSO-040 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-GSO-015 — Phân tích nhu cầu theo nhóm

| Mục | Nội dung |
|---|---|
| Tên chức năng | Phân tích nhu cầu theo nhóm (Group demand analysis) |
| Mô tả | Tổng hợp nhu cầu theo cỡ nhóm k = 1..6 (và theo hạng vé) từ: (a) item `QUEUED` của batch đang `OPEN` (nhu cầu đang chờ), (b) phân bố số vé/đơn của các đơn đã tạo cho suất diễn hoặc sự kiện (dữ liệu tổng hợp đọc qua service MOD-04). Đối chiếu với năng lực khối của FEAT-GSO-014: với mỗi k trả `demandGroups[k]`, `blockCapacity[k]`, `maxServableGroups[k]` (ước lượng khi bỏ qua sở thích, tính bằng DP/MCMF ở mức tổng hợp — [algorithms.md](algorithms.md) §12.1, §12.3) và `unmetDemandEstimate[k]` |
| Mục đích | Biết cỡ nhóm nào sẽ thiếu chỗ liền để chọn hồ sơ trọng số, chiến lược hoặc mở batch; cung cấp phân bố nhu cầu cho chạy thử (FEAT-GSO-018) và mô phỏng (MOD-19, WF27) |
| Actor | Organizer, Operator, Analyst |
| Điều kiện trước | Performance thuộc scope |
| Điều kiện sau | Không ghi dữ liệu vận hành |
| Input | `performanceId`, `sources[]` ⊆ {`QUEUED_ITEMS`, `ORDER_HISTORY`}, `historyScope` ∈ {`PERFORMANCE`, `EVENT`}, `tierIds[]` |
| Output | `{ asOf, sources, demand[{k, groups, seats, byTier}], supplyFit[{k, blockCapacity, maxServableGroups, unmetDemandEstimate}], insufficientData }` |
| Business Rules | BR-GSO-035 |
| Main Flow | 1. API-GSO-022 → 2. đếm item `QUEUED` theo `quantity` → 3. lấy histogram số vé/đơn từ MOD-04 → 4. gọi FEAT-GSO-014 để có năng lực khối → 5. tính `maxServableGroups` → 6. trả kết quả |
| Alternative Flow | A1. Chỉ một nguồn. A2. Sự kiện mới chưa có đơn → chỉ dùng item `QUEUED` |
| Exception Flow | E1. Không có dữ liệu nhu cầu → 200 với `insufficientData = true`, mảng rỗng (EC-GSO-025). E2. Ngoài scope → 404 `GSO_NOT_FOUND` |
| Validation | [validations.md](validations.md) §7 |
| Permissions | PERM-GSO-016 |
| Màn hình liên quan | SCR-GSO-009, SCR-GSO-011 |
| API dự kiến | API-GSO-022 |
| Dependencies | MOD-04 (histogram số vé/đơn), FEAT-GSO-014 |
| Phase | Phase 3 |
| Acceptance Criteria | AC-GSO-041 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-GSO-016 — Cân bằng lấp đầy giữa các khu vực

| Mục | Nội dung |
|---|---|
| Tên chức năng | Cân bằng tỷ lệ lấp đầy giữa các khu vực (Zone occupancy balancing) |
| Mô tả | Thành phần mục tiêu mới `f_bal`: với mỗi khu z, `occ_z` = (ghế không `AVAILABLE` + ghế được gán trong lời giải) / sức chứa bán được của z (loại `BLOCKED`, `MAINTENANCE`, `RESERVED` khỏi sức chứa bán được); `f_bal = clamp(1 − 2·Σ_z w_z·\|occ_z − target_z\|, 0, 1)` với `w_z = cap_z / Σ cap`, `target_z` mặc định = tỷ lệ lấp đầy chung sau gán, hoặc mục tiêu riêng do Organizer đặt (`zoneTargets`). Khu = section (mặc định) hoặc nhóm section khai báo trong hồ sơ trọng số. Trọng số `balance` mặc định 0 nên hành vi cũ không đổi. Chiến lược offline `MCMF_ZONE_BALANCE` mô hình hóa cân bằng bằng chi phí lồi theo khu |
| Mục đích | Tránh khu trước kín, khu sau trống (trải nghiệm, hình ảnh truyền hình, phân luồng ra vào) hoặc đạt mục tiêu lấp đầy theo khu của ban tổ chức |
| Actor | System; Organizer (cấu hình qua batch hoặc hồ sơ trọng số) |
| Điều kiện trước | Batch `DRAFT` (cấu hình) / `SOLVING` (tính) |
| Điều kiện sau | `metrics.zoneOccupancy[]` (trước/sau), `metrics.balanceScore` |
| Input | `zones` (danh sách section mỗi khu), `zoneTargets` (tùy chọn), trọng số `balance` |
| Output | `balanceScore` = f_bal, lấp đầy từng khu trước/sau |
| Business Rules | BR-GSO-011, BR-GSO-034 |
| Main Flow | 1. Organizer chọn hồ sơ có `balance > 0` (ví dụ `ZONE_BALANCE`) hoặc chỉnh cấu hình batch → 2. solver tính Δf_bal tăng dần, chỉ trên các khu bị move chạm tới → 3. ghi metric |
| Alternative Flow | A1. `zoneTargets` riêng, ví dụ khu sát sân khấu 0.95, khu tầng cao 0.60 |
| Exception Flow | E1. `zoneTargets` ngoài [0,1], khu chứa section không thuộc sơ đồ hoặc một section thuộc hai khu → 422 `GSO_ZONE_TARGETS_INVALID`. E2. Khu có sức chứa bán được = 0 → loại khỏi f_bal (EC-GSO-023) |
| Validation | [validations.md](validations.md) §3, §8 |
| Permissions | PERM-GSO-006, PERM-GSO-017 (cấu hình), PERM-GSO-009 (xem) |
| Màn hình liên quan | SCR-GSO-004, SCR-GSO-005, SCR-GSO-010 |
| API dự kiến | API-GSO-006, 007, 010, 024 |
| Dependencies | MOD-03 (section), MOD-04 (trạng thái ghế), FEAT-GSO-003 |
| Phase | Phase 3 |
| Acceptance Criteria | AC-GSO-042 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-GSO-017 — Hồ sơ trọng số mục tiêu

| Mục | Nội dung |
|---|---|
| Tên chức năng | Cấu hình trọng số từng mục tiêu bằng hồ sơ (Objective weight profiles) |
| Mô tả | Organizer tạo hồ sơ có tên (`allocation_objective_profiles`) ở phạm vi tổ chức hoặc sự kiện: chế độ (`WEIGHTED_SUM` / `LEXICOGRAPHIC` + thứ tự), 7 trọng số (`occupancy`, `satisfaction`, `orphan`, `split`, `fairness`, `revenue`, `balance`), định nghĩa khu và `zoneTargets`. Hệ thống có 5 hồ sơ mẫu chỉ đọc: `BALANCED` (= mặc định BR-GSO-011), `MAX_SERVED`, `GROUP_FIRST`, `REVENUE_POLICY`, `ZONE_BALANCE` (giá trị tại BR-GSO-036). Batch, chạy thử, so sánh chiến lược và mô phỏng của MOD-19 (WF27) tham chiếu hồ sơ; batch **sao chép giá trị** vào `config` khi tạo/sửa ở `DRAFT` và đóng băng khi `OPEN`, nên sửa hồ sơ sau đó không ảnh hưởng batch đang chạy |
| Mục đích | Cấu hình trọng số một lần, dùng nhất quán giữa chạy thử, batch thật và mô phỏng; so sánh chiến lược theo tên hồ sơ thay vì bộ số rời rạc |
| Actor | Organizer (tạo/sửa/lưu trữ); Operator, Analyst (đọc); System (hồ sơ mẫu) |
| Điều kiện trước | Organizer thuộc tổ chức sở hữu (scope Organization); với phạm vi sự kiện, sự kiện thuộc tổ chức |
| Điều kiện sau | Hồ sơ `ACTIVE` với `version` tăng; audit before/after qua `AuditService` |
| Input | `name` (3..80), `scope` (`ORGANIZATION` \| `EVENT` + `eventId`), `objectiveMode`, `lexicographicOrder`, `weights`, `zones`, `zoneTargets` |
| Output | Hồ sơ (id, version, status) |
| Business Rules | BR-GSO-011, BR-GSO-034, BR-GSO-036 |
| Main Flow | 1. SCR-GSO-010 → "Tạo hồ sơ" (có thể sao chép từ hồ sơ mẫu) → 2. kéo trọng số (tổng hiển thị = 1.00) → 3. API-GSO-024 → 4. validate → 5. lưu + audit |
| Alternative Flow | A1. Sửa (API-GSO-025, `If-Match`). A2. Lưu trữ (`status = ARCHIVED`): không chọn được cho batch/chạy thử mới; batch đã sao chép giữ nguyên |
| Exception Flow | E1. Σ trọng số ≠ 1, trọng số âm hoặc `revenue` > `gso.max_revenue_weight` → 422 `GSO_WEIGHTS_INVALID`. E2. Trùng tên trong cùng phạm vi → 409 `GSO_PROFILE_NAME_TAKEN`. E3. Sửa hồ sơ mẫu → 409 `GSO_PROFILE_READ_ONLY`. E4. `version` lệch → 409 `GSO_VERSION_CONFLICT` |
| Validation | [validations.md](validations.md) §8 |
| Permissions | PERM-GSO-017 (quản lý), PERM-GSO-018 (đọc) |
| Màn hình liên quan | SCR-GSO-010 |
| API dự kiến | API-GSO-023, 024, 025 |
| Dependencies | FEAT-GSO-003, 010, 016, 018; MOD-19 TWN đọc hồ sơ (WF27) |
| Phase | Phase 3 |
| Acceptance Criteria | AC-GSO-043 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-GSO-018 — Chạy thử trước khi áp dụng

| Mục | Nội dung |
|---|---|
| Tên chức năng | Chạy thử trên kho ghế hiện tại trước khi áp dụng (Live-inventory dry run) |
| Mô tả | Tạo dry-run với nguồn `LIVE_INVENTORY`: chụp snapshot ghế `AVAILABLE` hiện tại của suất diễn (cùng quy tắc BR-GSO-005, BR-GSO-033) và nhu cầu lấy từ (a) item `QUEUED` của batch đang `OPEN` (ẩn danh), (b) phân bố nhu cầu của FEAT-GSO-015 với seed, hoặc (c) danh sách nhóm nhập tay; chạy một hoặc nhiều chiến lược; trả chỉ số như batch thật kèm baseline phân bổ lần lượt (`GREEDY`). Không tạo hold, chỉ ghi schema `lab`, hết hiệu lực sau `gso.dry_run_ttl_hours` (24 giờ). Organizer có thể **áp dụng** (API-GSO-026): tạo batch `BEST_AVAILABLE` ở `DRAFT` với cấu hình và hồ sơ của chiến lược được chọn. Áp dụng chỉ chuyển **cấu hình**, không chuyển ghế: lời giải thật được tính lại khi batch đóng vì kho ghế và nhu cầu đã thay đổi |
| Mục đích | Thấy trước tác động (khách được phục vụ, nhóm ngồi cạnh nhau, ghế lẻ, cân bằng khu, doanh thu) trước khi mở batch thật |
| Actor | Organizer (tạo, áp dụng), Operator (tạo, xem), Analyst (tạo, xem — dữ liệu ẩn danh) |
| Điều kiện trước | Performance trong scope, trạng thái `SCHEDULED`, `ON_SALE` hoặc `SALES_PAUSED`; số ghế ≤ `allocation_solver_limits.max_dry_run_seats` |
| Điều kiện sau | `lab.allocation_batches` type `DRY_RUN`, `source_kind = LIVE_INVENTORY`, các run; áp dụng → batch `DRAFT` có `source_dry_run_id` |
| Input | `source.liveInventory {performanceId, demand: {kind: QUEUED_ITEMS \| DEMAND_PROFILE \| MANUAL, groups[], seed}}`, `strategies[]`, `seeds[]`, `timeoutMs` |
| Output | `dryRunId`; báo cáo (API-GSO-018) có dòng `GREEDY` làm baseline; áp dụng → `batchId` |
| Business Rules | BR-GSO-023, 025, 033, 037, 039 |
| Main Flow | 1. Tab Chạy thử của SCR-GSO-011 → 2. API-GSO-017 (`source.liveInventory`) → 3. snapshot read-only vào `lab` → 4. job chạy các chiến lược → 5. API-GSO-018 hiển thị so sánh → 6. Organizer chọn một chiến lược "Áp dụng" → API-GSO-026 → batch `DRAFT` → tiếp UC-GSO-002/003 |
| Alternative Flow | A1. Operator/Analyst chạy thử ở SCR-GSO-007 (không có nút áp dụng). A2. Chiến lược chỉ-offline → xem được, không áp dụng được |
| Exception Flow | E1. Quá `expires_at` → 409 `GSO_DRY_RUN_EXPIRED`. E2. Áp dụng chiến lược chỉ-offline → 422 `GSO_STRATEGY_NOT_ALLOWED_LIVE`. E3. Dry-run chưa `FINALIZED` → 409 `GSO_DRY_RUN_NOT_READY`. E4. Vượt kích thước → 422 `GSO_DRY_RUN_TOO_LARGE` |
| Validation | [validations.md](validations.md) §4 |
| Permissions | PERM-GSO-013 (tạo), PERM-GSO-014 (xem), PERM-GSO-005 (áp dụng = tạo batch) |
| Màn hình liên quan | SCR-GSO-007, SCR-GSO-011 |
| API dự kiến | API-GSO-017, 018, 026 |
| Dependencies | MOD-04 (snapshot), MOD-13 LAB (schema `lab`), FEAT-GSO-015, 017 |
| Phase | Phase 3 |
| Acceptance Criteria | AC-GSO-044 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-GSO-019 — Đánh giá kết quả tối ưu

| Mục | Nội dung |
|---|---|
| Tên chức năng | Đánh giá kết quả tối ưu của batch (Optimization evaluation) |
| Mô tả | Báo cáo đánh giá cho một batch thật (từ `SOLVED`; đủ phần thực tế khi `FINALIZED`): (1) **uplift so với phân bổ lần lượt** — so run được chọn với run `GREEDY` (baseline theo thứ tự ưu tiên, luôn chạy trong mọi batch) trên **cùng snapshot**: Δ khách được phục vụ, Δ nhóm ngồi cạnh nhau, Δ ghế lẻ, Δ `balanceScore`, Δ doanh thu tiềm năng; (2) chất lượng: min satisfaction, inversion, split rate, fallback, latency theo pha; (3) kết quả thực: tỷ lệ chấp nhận, chuyển đổi (`CONVERTED`/`HELD`), từ chối, hết hạn, xung đột commit, doanh thu thực; (4) lấp đầy theo khu trước/sau. Lưu `allocation_batches.evaluation` khi `FINALIZED` (không sửa sau đó); dữ liệu cấp cho báo cáo MOD-11 qua `allocation.batch.finalized` |
| Mục đích | Chứng minh giá trị của tối ưu toàn cục bằng số liệu của chính batch, không bằng tuyên bố |
| Actor | Organizer, Operator, Analyst (ẩn danh); Accountant (chỉ phần doanh thu tổng hợp) |
| Điều kiện trước | Batch thật (không phải `DRY_RUN` — dry-run có báo cáo so sánh riêng) ở `SOLVED` trở đi |
| Điều kiện sau | `evaluation` được ghi một lần khi `FINALIZED` |
| Input | `batchId` |
| Output | `{ batchId, stage: SOLUTION_ONLY \| FINAL, baseline, selected, uplift, realized, zones[], notes[] }` |
| Business Rules | BR-GSO-038 |
| Main Flow | 1. SCR-GSO-012 / tab Đánh giá của SCR-GSO-005, SCR-GSO-011 → 2. API-GSO-027 → 3. `stage = SOLUTION_ONLY` khi batch chưa `FINALIZED` (tính từ runs), `FINAL` khi đã lưu → 4. hiển thị |
| Alternative Flow | A1. Run được chọn chính là `GREEDY` (fallback hoặc batch 1 nhóm) → uplift = 0, ghi chú lý do |
| Exception Flow | E1. Batch chưa `SOLVED` hoặc `FAILED`/`CANCELLED` trước khi có lời giải → 409 `GSO_EVALUATION_NOT_READY`. E2. `snapshot_payload` đã bị xóa theo retention → vẫn trả `evaluation` đã lưu (EC-GSO-027) |
| Validation | `batchId` uuid, batch thuộc scope |
| Permissions | PERM-GSO-019 |
| Màn hình liên quan | SCR-GSO-005, SCR-GSO-011, SCR-GSO-012 |
| API dự kiến | API-GSO-027 |
| Dependencies | MOD-04 (`booking.hold.*`), MOD-11 (khung báo cáo) |
| Phase | Phase 3 |
| Acceptance Criteria | AC-GSO-045 |
| Implementation Status | ⬜ Not Started (Planned) |

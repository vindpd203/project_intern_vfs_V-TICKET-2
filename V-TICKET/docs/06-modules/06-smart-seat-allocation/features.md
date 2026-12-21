# Features — MOD-06 Smart Seat Allocation (SSA)

> Mỗi `FEAT-SSA-NNN` có requirement tương ứng `FR-SSA-NNN` (cùng số) tại [functional-requirements.md](../../04-requirements/functional-requirements.md).
> Implementation Status của mọi feature: **⬜ Not Started (Planned)**.
> Ký hiệu chung: k = số vé, B = ngân sách (VND), T = tập hạng vé, a = số ghế tiếp cận cần, S = điểm khối ghế ([algorithms.md §3](algorithms.md#3-hàm-chấm-điểm)).

## Ánh xạ đặc tả v2

Nguồn: [product-specification-v2.md — M06 Smart Seat Allocation](../../04-requirements/product-specification-v2.md) mục 6.1–6.4 (Role theo đặc tả: Customer, Organizer, Analyst). Quyết định đồng bộ: [spec-v2-mapping.md](../../04-requirements/spec-v2-mapping.md), [ADR-014](../../18-decisions/ADR-014-spec-v2-alignment.md). Mỗi gạch đầu dòng của đặc tả xuất hiện đúng một lần.

| Mục | Gạch đầu dòng đặc tả | FEAT | Mức độ |
|---|---|---|---|
| 6.1 | Số lượng người | FEAT-SSA-002 | Đã có |
| 6.1 | Tổng ngân sách | FEAT-SSA-001 | Đã có |
| 6.1 | Ngân sách mỗi vé | FEAT-SSA-014 | Mới |
| 6.1 | Hạng vé mong muốn | FEAT-SSA-003 | Đã có |
| 6.1 | Khu vực mong muốn | FEAT-SSA-014 | Mới |
| 6.1 | Khoảng cách tới sân khấu | FEAT-SSA-014 (lọc cứng) + FEAT-SSA-005 (cách tính) | Mới |
| 6.1 | Ưu tiên vị trí trung tâm | FEAT-SSA-014 | Mới |
| 6.1 | Ưu tiên gần lối đi | FEAT-SSA-014 | Mới |
| 6.1 | Ưu tiên ngồi cạnh nhau | FEAT-SSA-014 | Mới |
| 6.1 | Yêu cầu hỗ trợ tiếp cận | FEAT-SSA-003 (thêm loại nhu cầu `WHEELCHAIR`/`EASY_ACCESS` theo `seat_type` MOD-03) | Mở rộng |
| 6.1 | Cho phép hoặc không cho phép tách nhóm | FEAT-SSA-009 (`allowSplit`) | Đã có |
| 6.2 | Best Available — phương án tổng thể tốt nhất | FEAT-SSA-015 | Mới |
| 6.2 | Cheapest — tổng chi phí thấp nhất | FEAT-SSA-015 (thay hồ sơ `BUDGET` cũ) | Mới |
| 6.2 | Best View — góc nhìn tốt nhất theo dữ liệu sơ đồ | FEAT-SSA-015 (thay hồ sơ `CENTER` cũ) | Mới |
| 6.2 | Closest to Stage — gần sân khấu nhất | FEAT-SSA-015 (thay hồ sơ `FRONT` cũ) | Mới |
| 6.2 | Family Mode — ưu tiên nhóm gia đình | FEAT-SSA-015 | Mới |
| 6.2 | Group Mode — ưu tiên nhóm đông người | FEAT-SSA-015 (+ dạng tách `MULTI_ROW` của FEAT-SSA-016) | Mới |
| 6.2 | Accessibility Mode — đáp ứng nhu cầu tiếp cận | FEAT-SSA-015 | Mới |
| 6.2 | Balanced Mode — cân bằng giá và chất lượng vị trí | FEAT-SSA-015 (thay hồ sơ `BALANCED` cũ, dùng trọng số sự kiện) | Mới |
| 6.3 | Tìm dãy ghế liên tiếp | FEAT-SSA-004 | Đã có |
| 6.3 | Tìm ghế cùng hàng | FEAT-SSA-016 (dạng `SAME_ROW_AISLE`) | Mới |
| 6.3 | Tìm ghế gần nhau giữa nhiều hàng | FEAT-SSA-016 (dạng `TWO_ROWS`, `MULTI_ROW`) | Mới |
| 6.3 | Tính khoảng cách | FEAT-SSA-005 | Đã có |
| 6.3 | Tính góc nhìn | FEAT-SSA-006 (dùng thuộc tính tầm nhìn hạn chế của ghế MOD-03) | Mở rộng |
| 6.3 | Tính tổng chi phí | FEAT-SSA-001 (giá theo từng ghế, tổng và trung bình mỗi vé) | Mở rộng |
| 6.3 | Tính mức độ liền kề | FEAT-SSA-007 (s_adj phân bậc theo dạng tách) | Mở rộng |
| 6.3 | Đánh giá mức độ phân mảnh | FEAT-SSA-008 (lấy tác động phân mảnh từ MOD-17 FRG, FEAT-FRG-006) | Mở rộng |
| 6.3 | Xếp hạng phương án | FEAT-SSA-009 (quy tắc xếp hạng theo chế độ, mã lý do cho MOD-18) | Mở rộng |
| 6.3 | Tìm phương án thay thế | FEAT-SSA-017 | Mới |
| 6.3 | Kiểm tra lại tình trạng ghế trước khi giữ | FEAT-SSA-018 | Mới |
| 6.4 | Ví dụ 4 vé, ngân sách 5.000.000đ, ba phương án A/B/C có tổng tiền và điểm minh họa | FEAT-SSA-010 (nhãn A/B/C, giá mỗi vé, ngân sách còn lại, điểm /100) | Mở rộng |
| 6.4 | Khách hàng được quyền lựa chọn giữa các phương án phù hợp | FEAT-SSA-010 | Đã có |

Tổng: 32 gạch đầu dòng — Đã có 7, Mở rộng 7, Mới 18, Thuộc module khác 0. Diễn giải lời giải thích bằng ngôn ngữ tự nhiên do MOD-18 REC hiển thị từ mã lý do SSA trả về (FEAT-SSA-009); luồng liên module: WF09 (WF-GEN-009) và WF10 (WF-GEN-010) — xem [workflows.md](workflows.md).

## Tổng quan

| FEAT | Tên | Actor chính | Phase | API | Màn hình |
|---|---|---|---|---|---|
| FEAT-SSA-001 | Nhập ngân sách | Customer | Phase 3 | API-SSA-001 | SCR-SSA-001 |
| FEAT-SSA-002 | Nhập số lượng vé | Customer | Phase 3 | API-SSA-001 | SCR-SSA-001 |
| FEAT-SSA-003 | Chọn sở thích (hạng vé, nhu cầu tiếp cận; hồ sơ sở thích cũ → FEAT-SSA-015) | Customer | Phase 3 | API-SSA-001, API-SSA-010 | SCR-SSA-001 |
| FEAT-SSA-004 | Tìm ghế liền nhau | Hệ thống (cho Customer) | Phase 3 | API-SSA-001 | SCR-SSA-002 |
| FEAT-SSA-005 | Tính khoảng cách | Hệ thống | Phase 3 | nội bộ (`scoreBlock`) | SCR-SSA-002, SCR-SSA-003 |
| FEAT-SSA-006 | Tính góc nhìn | Hệ thống | Phase 3 | nội bộ (`scoreBlock`) | SCR-SSA-002, SCR-SSA-003 |
| FEAT-SSA-007 | Tính điểm ghế | Hệ thống, Customer | Phase 3 | API-SSA-001, API-SSA-002 | SCR-SSA-002, SCR-SSA-003 |
| FEAT-SSA-008 | Hạn chế ghế lẻ | Hệ thống, Organizer | Phase 3 | API-SSA-001, API-SSA-006 | SCR-SSA-002, SCR-SSA-004 |
| FEAT-SSA-009 | Gợi ý nhóm ghế | Customer | Phase 3 | API-SSA-001, API-SSA-003 | SCR-SSA-001, SCR-SSA-002 |
| FEAT-SSA-010 | So sánh phương án | Customer | Phase 3 | API-SSA-002, API-SSA-004 | SCR-SSA-003 |
| FEAT-SSA-011 | Cấu hình chính sách phân bổ | Organizer, Super Admin | Phase 3 | API-SSA-005, 006, 011 | SCR-SSA-004, SCR-SSA-007 |
| FEAT-SSA-012 | Tạm dừng/mở lại gợi ý | Operator, Organizer | Phase 3 | API-SSA-007 | SCR-SSA-006 |
| FEAT-SSA-013 | Nhật ký & chỉ số phân bổ | Organizer, Analyst, Operator | Phase 3 | API-SSA-008, 009 | SCR-SSA-005 |
| FEAT-SSA-014 | Khai báo nhu cầu chi tiết | Customer | Phase 3 | API-SSA-001 | SCR-SSA-001 |
| FEAT-SSA-015 | Chế độ lựa chọn ghế (8 chế độ) | Customer; Organizer (bật/tắt) | Phase 3 | API-SSA-001, 006, 010 | SCR-SSA-001, SCR-SSA-004 |
| FEAT-SSA-016 | Tìm ghế gần nhau khi không có khối liền | Hệ thống (cho Customer) | Phase 3 | API-SSA-001; service `findCandidateBlocks` | SCR-SSA-002 |
| FEAT-SSA-017 | Tìm phương án thay thế | Customer | Phase 3 | API-SSA-012 | SCR-SSA-002, SCR-SSA-008 |
| FEAT-SSA-018 | Kiểm tra lại tình trạng ghế trước khi giữ | Customer | Phase 3 | API-SSA-013 | SCR-SSA-002, SCR-SSA-003, SCR-SSA-008 |

---

## FEAT-SSA-001 — Nhập ngân sách

| Trường | Nội dung |
|---|---|
| Tên chức năng | Nhập ngân sách tối đa cho cả nhóm |
| Mô tả | Khách nhập tổng ngân sách B (VND) cho toàn bộ k vé; SSA chỉ trả phương án có tổng giá tham khảo ≤ B. **Mở rộng v2 (Tính tổng chi phí):** tổng chi phí P(b) cộng giá tham khảo **của từng ghế** (hai ghế cùng hạng có thể khác giá nếu bảng giá theo khu/ghế), trả kèm `avgPricePerTicketVnd` = P(b)/k và `budgetRemainingVnd` = B − P(b) khi có B. Phí dịch vụ (MOD-08) không nằm trong P(b) |
| Mục đích | Không gợi ý ghế vượt khả năng chi trả; giảm thao tác dò giá trên sơ đồ |
| Actor | Customer |
| Điều kiện trước | Đã đăng nhập; performance `ON_SALE` (BR-SSA-015); qua hàng chờ nếu có (BR-SSA-016) |
| Điều kiện sau | Ngân sách lưu trong `allocation_requests.budget_vnd`; không thay đổi tồn kho |
| Input | `budgetVnd` (integer ≥ 0, tùy chọn; bỏ trống = không giới hạn) |
| Output | Phương án thỏa `totalPriceVnd ≤ budgetVnd`, kèm `avgPricePerTicketVnd`, `budgetRemainingVnd`; nếu rỗng: `relaxationHints.minBudgetVnd` |
| Business Rules | BR-SSA-002, BR-SSA-003 |
| Main Flow | 1. Khách nhập B tại SCR-SSA-001 → 2. FE validate (Zod) → 3. API-SSA-001 → 4. Lọc cửa sổ có tổng giá ≤ B bằng prefix sum giá → 5. Trả phương án |
| Alternative Flow | A1. Không nhập B → bỏ lọc giá, thành phần Price chuẩn hóa theo khoảng giá hạng vé. A2. B nhỏ hơn giá rẻ nhất → `NO_RESULT` + `minBudgetVnd` = tổng giá khối liền rẻ nhất |
| Exception Flow | E1. B âm/không phải số nguyên → 422 `SSA_INVALID_BUDGET`. E2. B > 10^12 → 422 `SSA_INVALID_BUDGET` |
| Validation | [validations.md §1](validations.md#1-suggestion-request-api-ssa-001) |
| Permissions | PERM-SSA-001 |
| Màn hình liên quan | SCR-SSA-001 |
| API dự kiến | API-SSA-001 |
| Dependencies | Giá tham khảo theo ghế: bảng giá tĩnh theo hạng/khu (lát cắt MOD-07 PRC dùng từ Phase 2), giá động khi MOD-07 hoàn thiện (Phase 4) |
| Phase | Phase 3 |
| Acceptance Criteria | AC-SSA-001, AC-SSA-002, AC-SSA-003, AC-SSA-050 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-SSA-002 — Nhập số lượng vé

| Trường | Nội dung |
|---|---|
| Tên chức năng | Nhập số lượng vé của nhóm |
| Mô tả | Khách chọn k ∈ [1, `order.max_tickets`] (mặc định 6); mọi phương án có đúng k ghế |
| Mục đích | Xác định kích thước khối cần tìm; đồng bộ giới hạn vé/đơn với MOD-04 |
| Actor | Customer |
| Điều kiện trước | Như FEAT-SSA-001 |
| Điều kiện sau | `allocation_requests.quantity = k` |
| Input | `quantity` (integer) |
| Output | Phương án có `seatIds.length = k` |
| Business Rules | BR-SSA-001, BR-SSA-023 |
| Main Flow | 1. Khách chọn k bằng stepper (giới hạn theo policy sự kiện) → 2. API-SSA-001 → 3. Sliding window kích thước k |
| Alternative Flow | A1. k = 1 → mọi ghế eligible là ứng viên; Fragmentation thưởng việc lấp ghế lẻ (Δ = −1) |
| Exception Flow | E1. k < 1 hoặc k > `order.max_tickets` → 422 `SSA_INVALID_QUANTITY` (thông báo giới hạn hiện hành) |
| Validation | [validations.md §1](validations.md#1-suggestion-request-api-ssa-001) |
| Permissions | PERM-SSA-001 |
| Màn hình liên quan | SCR-SSA-001 |
| API dự kiến | API-SSA-001 |
| Dependencies | `event_policies.order.max_tickets` (MOD-02) |
| Phase | Phase 3 |
| Acceptance Criteria | AC-SSA-004, AC-SSA-005 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-SSA-003 — Chọn sở thích

| Trường | Nội dung |
|---|---|
| Tên chức năng | Chọn sở thích vị trí, hạng vé, nhu cầu tiếp cận |
| Mô tả | Khách lọc hạng vé T, khai báo số ghế tiếp cận a và **loại nhu cầu tiếp cận** `accessibilityType` ∈ {`WHEELCHAIR` (chỗ xe lăn, ghế còn lại ưu tiên `COMPANION` liền kề), `EASY_ACCESS` (ít bậc thang)} ánh xạ sang `map_seats.seat_type` của MOD-03, cho phép tách nhóm hay không. Phần hồ sơ sở thích `BALANCED`/`FRONT`/`CENTER`/`BUDGET`/`AISLE` của bản trước: **Deprecated (ADR-014) → `selectionMode` của FEAT-SSA-015** (ưu tiên lối đi chuyển thành cờ `preferAisle` của FEAT-SSA-014) |
| Mục đích | Biến sở thích định tính thành trọng số định lượng (ràng buộc mềm) và bộ lọc (ràng buộc cứng) |
| Actor | Customer |
| Điều kiện trước | Như FEAT-SSA-001; danh sách hồ sơ lấy từ API-SSA-010 |
| Điều kiện sau | `preferences` JSON lưu trong `allocation_requests` cùng `policy_snapshot` (trọng số thực dùng) |
| Input | `tierIds[]` (tùy chọn, rỗng = mọi hạng đang bán), `accessibilityCount` a ∈ [0, k], `accessibilityType` (mặc định `WHEELCHAIR`, chỉ có nghĩa khi a > 0), `allowSplit` (bool, mặc định false). `preferenceProfile`: Deprecated (ADR-014) → `selectionMode` |
| Output | Trọng số áp dụng được trả trong `appliedWeights` để minh bạch |
| Business Rules | BR-SSA-004, BR-SSA-005, BR-SSA-006, BR-SSA-009 |
| Main Flow | 1. Khách chọn hạng vé + a + `accessibilityType` + allowSplit (và chế độ — FEAT-SSA-015) → 2. Server lấy trọng số theo chế độ → 3. Lọc cứng T, a (ghế tiếp cận: `seat_type` = `WHEELCHAIR` khi loại `WHEELCHAIR`; `WHEELCHAIR` hoặc `EASY_ACCESS` khi loại `EASY_ACCESS`) → 4. Chấm điểm |
| Alternative Flow | A1. `tierIds` chứa hạng không bán ở performance → bỏ qua hạng đó, trả cảnh báo `ignoredTierIds`. A2. Organizer tắt chế độ (policy `enabledModes`) → chế độ không hiển thị (FEAT-SSA-015) |
| Exception Flow | E1. Chế độ không tồn tại/đã tắt → 422 `SSA_INVALID_MODE` (mã `SSA_INVALID_PREFERENCE` cũ: Deprecated (ADR-014) → `SSA_INVALID_MODE`). E2. a > k → 422 `SSA_ACCESSIBILITY_EXCEEDS_QUANTITY`. E3. Mọi `tierIds` không hợp lệ → 422 `SSA_INVALID_TIER`. E4. `accessibilityType` ngoài enum → 422 `SSA_INVALID_REQUEST` |
| Validation | [validations.md §1](validations.md#1-suggestion-request-api-ssa-001) |
| Permissions | PERM-SSA-001 |
| Màn hình liên quan | SCR-SSA-001 |
| API dự kiến | API-SSA-001, API-SSA-010 |
| Dependencies | MOD-02 (`ticket_tiers`), MOD-03 (`map_seats.seat_type`: `WHEELCHAIR`, `COMPANION`, `EASY_ACCESS`) |
| Phase | Phase 3 (hồ sơ cá nhân hóa thuộc MOD-18 REC, cùng Phase 3) |
| Acceptance Criteria | AC-SSA-006, AC-SSA-007, AC-SSA-008, AC-SSA-009, AC-SSA-053 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-SSA-004 — Tìm ghế liền nhau

| Trường | Nội dung |
|---|---|
| Tên chức năng | Tìm khối k ghế liền nhau khả thi |
| Mô tả | Trên mỗi **đoạn hàng** (row segment: ghế cùng hàng, cùng section, sắp theo `sort_index`, cắt tại lối đi/vật cản), trượt cửa sổ k ghế; cửa sổ khả thi khi cả k ghế eligible (AVAILABLE, thuộc T), tổng giá ≤ B, số ghế accessible ≥ a — kiểm tra O(1) bằng prefix sum |
| Mục đích | Giải bài toán "nhóm không có ghế liền nhau" (PoC-04) |
| Actor | Hệ thống (phục vụ Customer, GSO, RCV, TWN) |
| Điều kiện trước | Snapshot tồn kho tuổi ≤ `allocation.snapshot_max_age_ms`; hình học seat map version đã nạp |
| Điều kiện sau | Danh sách cửa sổ khả thi (chưa xếp hạng) trong bộ nhớ; không ghi DB |
| Input | Snapshot, k, T, B, a |
| Output | Tập cửa sổ `{segmentId, startIndex, seatIds, totalPrice, accessibleCount}` |
| Business Rules | BR-SSA-006, BR-SSA-007, BR-SSA-022 |
| Main Flow | 1. Lấy đoạn hàng thuộc T → 2. Dựng mảng eligible/price/accessible → 3. Tổng cửa sổ E, P, C: baseline B1′ cộng/trừ dần khi trượt; prefix sum chỉ dùng ở biến thể I1 khi p95 đo được > 50 ms (ADR-009 Proposed) → 4. Với i ∈ [0, L−k]: khả thi nếu tổng cửa sổ E = k ∧ P ≤ B ∧ C ≥ a ([algorithms.md §5](algorithms.md#5-thuật-toán-cải-tiến-sliding-window--prefix-sum)) |
| Alternative Flow | A1. Không có cửa sổ liền & `allowSplit=true` → các dạng tách của FEAT-SSA-016 (BR-SSA-006, BR-SSA-031). A2. Đoạn hàng ngắn hơn k → bỏ qua |
| Exception Flow | E1. Snapshot không nạp được → 503 `SSA_SNAPSHOT_UNAVAILABLE`. E2. Vượt `allocation.ssa_timeout_ms` → dừng quét, trả kết quả tốt nhất đã có (`PARTIAL`, BR-SSA-014) |
| Validation | Ghế không được vượt lối đi; chỉ ghế `AVAILABLE` là eligible — `HELD`, `PAYMENT_PENDING`, `SOLD`, `BLOCKED` (mọi `block_reason`), `MAINTENANCE`, `RESERVED`, `RECOVERY_HOLD` đều non-eligible (BR-SSA-007) |
| Permissions | PERM-SSA-001 (qua API); thư viện nội bộ không kiểm tra quyền (module gọi chịu trách nhiệm) |
| Màn hình liên quan | SCR-SSA-002 |
| API dự kiến | API-SSA-001; service `findCandidateBlocks` |
| Dependencies | MOD-03 (đoạn hàng, lối đi), MOD-04 (trạng thái ghế) |
| Phase | Phase 3 |
| Acceptance Criteria | AC-SSA-008, AC-SSA-010, AC-SSA-011 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-SSA-005 — Tính khoảng cách

| Trường | Nội dung |
|---|---|
| Tên chức năng | Tính điểm khoảng cách tới tiêu điểm sân khấu |
| Mô tả | s_dist(s) = 1 − (d_s − d_min)/(d_max − d_min), d_s = khoảng cách Euclid từ tâm ghế tới tiêu điểm F; chuẩn hóa trên toàn bộ ghế của seat map version; điểm khối = trung bình ghế |
| Mục đích | Tiêu chí Distance của hàm chấm điểm |
| Actor | Hệ thống |
| Điều kiện trước | Seat map version `PUBLISHED` có tọa độ ghế; F lấy từ phần tử `STAGE` (tâm cạnh trước) hoặc `focalPoint` trong policy |
| Điều kiện sau | Mảng `staticDist[seat]` cache theo `seat_map_version_id` (bất biến — INV-008) |
| Input | Tọa độ ghế (x, y), F |
| Output | s_dist ∈ [0, 1] mỗi ghế |
| Business Rules | BR-SSA-008, BR-SSA-022 |
| Main Flow | 1. Nhận `venue.seat_map_version.published` hoặc lần dùng đầu → 2. Tính d_s mọi ghế O(N) → 3. Chuẩn hóa → 4. Lưu cache |
| Alternative Flow | A1. d_max = d_min (một ghế/đồng tâm) → s_dist = 1 cho mọi ghế |
| Exception Flow | E1. Không có `STAGE` và không có `focalPoint` → bỏ tiêu chí Distance và Viewing Angle, phân bổ lại trọng số theo tỉ lệ cho tiêu chí còn lại, trả `degradedCriteria=["distance","viewingAngle"]` (EC-SSA-009) |
| Validation | Tọa độ hữu hạn (không NaN/∞) |
| Permissions | Không áp dụng (tính toán nội bộ) |
| Màn hình liên quan | SCR-SSA-002, SCR-SSA-003 (cột "Khoảng cách") |
| API dự kiến | Nội bộ `scoreBlock`; giá trị lộ ra trong `scoreBreakdown.distance` của API-SSA-001/002 |
| Dependencies | MOD-03 |
| Phase | Phase 3 |
| Acceptance Criteria | AC-SSA-012, AC-SSA-013 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-SSA-006 — Tính góc nhìn

| Trường | Nội dung |
|---|---|
| Tên chức năng | Tính điểm góc nhìn |
| Mô tả | θ_s = góc giữa vector (p_s − F) và pháp tuyến sân khấu n; s_angle(s) = max(0, cos θ_s); nhân hệ số `allocation.partial_view_factor` (mặc định 0.5) nếu ghế có **thuộc tính** tầm nhìn hạn chế trong sơ đồ MOD-03 (obstructed view là thuộc tính của ghế, không phải trạng thái — [spec-v2-mapping §3.1](../../04-requirements/spec-v2-mapping.md#31-ghế-theo-suất-diễn-performance_seatsstatus--8-trạng-thái)); điểm khối = trung bình. Chế độ `BEST_VIEW` loại hẳn ghế tầm nhìn hạn chế (BR-SSA-030) |
| Mục đích | Tiêu chí Viewing Angle — ghế chính diện được ưu tiên hơn ghế lệch cạnh |
| Actor | Hệ thống |
| Điều kiện trước | Như FEAT-SSA-005; n = pháp tuyến cạnh trước `STAGE`, mặc định hướng từ F tới trọng tâm các ghế |
| Điều kiện sau | `staticAngle[seat]` cache theo seat map version |
| Input | Tọa độ ghế, F, n, thuộc tính tầm nhìn hạn chế của `map_seats` |
| Output | s_angle ∈ [0, 1] |
| Business Rules | BR-SSA-008, BR-SSA-022 |
| Main Flow | Tính cùng lượt với FEAT-SSA-005 |
| Alternative Flow | A1. Sân khấu trung tâm (sân khấu 360°, n không xác định) → s_angle = 1 mọi ghế, ghi `degradedCriteria=["viewingAngle"]` |
| Exception Flow | E1. Như FEAT-SSA-005 E1 |
| Validation | θ trong [0°, 180°] |
| Permissions | Không áp dụng |
| Màn hình liên quan | SCR-SSA-002, SCR-SSA-003 |
| API dự kiến | Nội bộ; `scoreBreakdown.viewingAngle` |
| Dependencies | MOD-03 |
| Phase | Phase 3 |
| Acceptance Criteria | AC-SSA-013, AC-SSA-014, AC-SSA-040 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-SSA-007 — Tính điểm ghế

| Trường | Nội dung |
|---|---|
| Tên chức năng | Hàm chấm điểm đa tiêu chí dùng chung |
| Mô tả | S(b) = Σ w_i·s_i(b), 6 tiêu chí Distance, Viewing Angle, Adjacency, Price, Fragmentation, Accessibility; s_i ∈ [0,1], Σw_i = 1 → S ∈ [0,1]. **Đây là định nghĩa gốc** của hàm điểm; MOD-15 GSO dùng để tính độ hài lòng nhóm, MOD-18 REC dùng lại và bổ sung hồ sơ cá nhân + giải thích |
| Mục đích | Xếp hạng phương án minh bạch, tái lập được, nhất quán giữa SSA/GSO/REC/RCV/TWN |
| Actor | Hệ thống; Customer xem breakdown |
| Điều kiện trước | Trọng số hợp lệ (BR-SSA-019) |
| Điều kiện sau | Không đổi trạng thái |
| Input | Khối ghế b, ngữ cảnh (snapshot, B, k, a), trọng số w |
| Output | `{score, breakdown{distance, viewingAngle, adjacency, price, fragmentation, accessibility}, appliedWeights, orphanDelta}` |
| Business Rules | BR-SSA-008, BR-SSA-013, BR-SSA-025 |
| Main Flow | 1. Lấy static score từ cache (prefix sum theo đoạn hàng) → 2. Tính Price, Fragmentation, Accessibility, Adjacency O(1) → 3. Tổng có trọng số → 4. Làm tròn 4 chữ số khi trả API (giữ đủ độ chính xác khi so sánh nội bộ) |
| Alternative Flow | A1. API-SSA-002 chấm điểm một lựa chọn thủ công (ghế bất kỳ khách tự chọn) — Adjacency = 0 nếu không liền và không phải dạng tách hợp lệ. A2. **Mở rộng v2 (mức độ liền kề):** s_adj phân bậc theo `splitShape` — `NONE` 1; `TWO_ROWS`, `SAME_ROW_AISLE` 0.5; `MULTI_ROW` 0.25 (BR-SSA-031) |
| Exception Flow | E1. Trọng số lỗi trong policy (dữ liệu hỏng) → dùng mặc định nền tảng + log lỗi + cảnh báo Operator |
| Validation | Σw = 1 ± 0.001; mỗi w ∈ [0,1] |
| Permissions | PERM-SSA-001, PERM-SSA-002 |
| Màn hình liên quan | SCR-SSA-002, SCR-SSA-003 |
| API dự kiến | API-SSA-001, API-SSA-002; service `scoreBlock` |
| Dependencies | FEAT-SSA-005, 006, 008 |
| Phase | Phase 3 |
| Acceptance Criteria | AC-SSA-015, AC-SSA-016, AC-SSA-017, AC-SSA-044 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-SSA-008 — Hạn chế ghế lẻ

| Trường | Nội dung |
|---|---|
| Tên chức năng | Phát hiện và hạn chế ghế lẻ (orphan seat) |
| Mô tả | Theo [algorithms §7](algorithms.md), orphanDelta = số ghế lẻ sau trừ trước trên run đủ điều kiện theo k_min MOD-17, mặc định 2. Ba chế độ policy: `PENALIZE` (mặc định — giảm s_frag), `AVOID` (loại khối tạo ghế lẻ nếu còn khối không tạo ghế lẻ có S ≥ S_best − `allocation.orphan_avoid_tolerance`), `ALLOW` (s_frag = 1) |
| Mục đích | Giảm ghế khó bán, tăng lấp đầy (chỉ số Orphan seat rate). **Mở rộng v2 (Đánh giá mức độ phân mảnh):** Δ dùng để tính s_frag lấy từ cổng đánh giá tác động phân mảnh của MOD-17 FRG (`FragmentationImpactPort.evaluate`, FEAT-FRG-006) — định nghĩa ghế lẻ thuộc MOD-17 theo [spec-v2-mapping §2](../../04-requirements/spec-v2-mapping.md#2-ưu-tiên-5-phase-thay-cho-mvpp1p2); hàm O(1) `orphanDelta` của SSA là đường nhanh/dự phòng và phải cho cùng kết quả (BR-SSA-032) |
| Actor | Hệ thống; Organizer chọn chế độ |
| Điều kiện trước | Snapshot có trạng thái hàng xóm của khối |
| Điều kiện sau | `allocation_results.orphan_created` = max(0, orphanDelta) |
| Input | Khối b, snapshot, `orphanPolicy` |
| Output | `orphanDelta`, s_frag = 1 − clamp(orphanDelta, 0, 2)/2 |
| Business Rules | BR-SSA-011 |
| Main Flow | 1. Với khối [i, i+k): xét ghế i−1, i−2 và i+k, i+k+1 → 2. Đếm ghế lẻ mới/được lấp → 3. Áp chế độ policy |
| Alternative Flow | A1. k = 1 lấp đúng một ghế lẻ → orphanDelta = −1 → s_frag = 1. A2. Chế độ `AVOID` nhưng mọi khối đều tạo ghế lẻ → vẫn trả (không để khách trắng tay), gắn cờ `orphanUnavoidable` |
| Exception Flow | Không có (hàm thuần, dữ liệu đã validate) |
| Validation | `orphanPolicy` ∈ {PENALIZE, AVOID, ALLOW} |
| Permissions | Tính toán: không áp dụng; đổi chế độ: PERM-SSA-005 |
| Màn hình liên quan | SCR-SSA-002 (nhãn "để lại 1 ghế trống"), SCR-SSA-004 |
| API dự kiến | API-SSA-001, API-SSA-006; service `countOrphans` (dùng chung với MOD-15) |
| Dependencies | [seat-fragmentation.md](../../11-algorithms/seat-fragmentation.md); MOD-17 FRG (FEAT-FRG-006) |
| Phase | Phase 3 |
| Acceptance Criteria | AC-SSA-018, AC-SSA-019, AC-SSA-052 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-SSA-009 — Gợi ý nhóm ghế

| Trường | Nội dung |
|---|---|
| Tên chức năng | Trả danh sách phương án ghế cho nhóm |
| Mô tả | Điều phối FEAT-001..008 và FEAT-014..016: lọc cứng → sliding window → chấm điểm → xếp hạng theo **quy tắc của chế độ** (`SCORE`, hoặc từ điển thứ tự `PRICE_ASC`/`DISTANCE_ASC` — BR-SSA-030) → top-K (K = `maxOptions`, mặc định 3, tối đa 5) → đa dạng hóa trong ngưỡng ε → gắn nhãn A/B/C…, `displayScore` (0–100) và **mã lý do** `reasonCodes[]` (BR-SSA-035) → ghi log → trả kết quả kèm `snapshotAt`, `expiresAt`. SSA chỉ trả mã lý do có cấu trúc; câu giải thích tiếng Việt do MOD-18 REC sinh và hiển thị |
| Mục đích | Chức năng chính khách hàng dùng; đầu vào cho giữ ghế qua MOD-04 |
| Actor | Customer |
| Điều kiện trước | BR-SSA-015, BR-SSA-016, BR-SSA-017, BR-SSA-021 thỏa |
| Điều kiện sau | 1 dòng `allocation_requests` (status `SUGGESTED`/`PARTIAL`/`NO_RESULT`/`FAILED`) + ≤ K dòng `allocation_results`; **không** hold ghế (BR-SSA-010) |
| Input | Body API-SSA-001 |
| Output | `requestId`, `status`, `options[]{optionId, label, rank, seats[{seatId, section, row, number}], totalPriceVnd, avgPricePerTicketVnd, budgetRemainingVnd, score, displayScore, scoreBreakdown, orphanDelta, isSplit, splitShape, reasonCodes[]}`, `selectionMode`, `relaxationHints`, `snapshotAt`, `expiresAt`, `partial` |
| Business Rules | BR-SSA-001..BR-SSA-018, BR-SSA-021, BR-SSA-023, BR-SSA-025 |
| Main Flow | Xem [UC-SSA-001](use-cases.md#uc-ssa-001--nhận-gợi-ý-ghế-cho-nhóm) và [WF-SSA-001](workflows.md#wf-ssa-001--gợi-ý-thành-công-và-giữ-ghế) |
| Alternative Flow | A1. Không có khối liền → split (nếu cho phép) → nếu vẫn rỗng: `NO_RESULT` + `relaxationHints` (`minBudgetVnd`, `alternativeTierIds`, `allowSplitWouldHelp`, `maxContiguousAvailable`). A2. Timeout → `PARTIAL` |
| Exception Flow | E1. Performance không `ON_SALE` → 409 `SSA_PERFORMANCE_NOT_ON_SALE`. E2. Thiếu admission token khi phòng chờ hoạt động → 403 `SSA_ADMISSION_REQUIRED`. E3. Vượt rate limit → 429 `SSA_RATE_LIMITED`. E4. Gợi ý đang tạm dừng → 503 `SSA_SUGGESTION_SUSPENDED`. E5. Lỗi không mong đợi → 500, request `FAILED` |
| Validation | [validations.md §1](validations.md#1-suggestion-request-api-ssa-001) |
| Permissions | PERM-SSA-001 |
| Màn hình liên quan | SCR-SSA-001, SCR-SSA-002 |
| API dự kiến | API-SSA-001, API-SSA-003 |
| Dependencies | MOD-04 (snapshot, hold sau đó), MOD-05 (admission), MOD-02 (trạng thái performance) |
| Phase | Phase 3 |
| Acceptance Criteria | AC-SSA-003, AC-SSA-020, AC-SSA-021, AC-SSA-022, AC-SSA-023, AC-SSA-051 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-SSA-010 — So sánh phương án

| Trường | Nội dung |
|---|---|
| Tên chức năng | So sánh 2–3 phương án (gợi ý và/hoặc lựa chọn thủ công) |
| Mô tả | Bảng song song: nhãn phương án (A/B/C), ghế, tổng giá, giá trung bình mỗi vé, ngân sách còn lại, điểm hiển thị /100 (và S), 6 thành phần, chênh lệch (delta) so với phương án tốt nhất, khoảng cách tới sân khấu (m), ghế lẻ tạo ra, tách nhóm; **kiểm tra lại** trạng thái ghế hiện tại (`currentlyAvailable`) vì gợi ý có thể lỗi thời. Khách hàng **tự chọn** phương án; SSA không tự giữ phương án nào |
| Mục đích | Giúp khách quyết định có căn cứ trước khi giữ ghế; minh bạch đánh đổi giá ↔ vị trí |
| Actor | Customer |
| Điều kiện trước | Có `requestId` của chính khách, chưa quá `allocation.result_retention_hours` (24 giờ) |
| Điều kiện sau | Không đổi trạng thái; cập nhật `allocation_requests.compared_at` |
| Input | `requestId`, `optionIds[]` (2–3), tùy chọn `evaluationId` (từ API-SSA-002) |
| Output | `comparison{columns[], deltas[], availability[]}`, `stale` (true nếu quá `allocation.suggestion_ttl_seconds`) |
| Business Rules | BR-SSA-018, BR-SSA-010 |
| Main Flow | 1. Khách tích chọn 2–3 phương án → 2. API-SSA-004 → 3. Server đọc `allocation_results`, kiểm tra trạng thái ghế trên snapshot mới → 4. Trả bảng → 5. Khách bấm "Giữ các ghế này" → MOD-04 |
| Alternative Flow | A1. Khách tự chọn ghế trên sơ đồ → API-SSA-002 chấm điểm → đưa vào so sánh như một cột. A2. Phương án có ghế không còn AVAILABLE → cột gắn nhãn "Không còn khả dụng", nút giữ bị vô hiệu, gợi ý "Xem phương án thay thế" (FEAT-SSA-017). A3. Khách bấm "Giữ phương án này" → kiểm tra lại (FEAT-SSA-018) rồi mới gọi hold MOD-04 |
| Ví dụ (đặc tả v2 mục 6.4) | Khách cần 4 vé, `budgetVnd` = 5.000.000. Bảng so sánh: **A** A12–A15, 4.800.000đ (1.200.000đ/vé, còn 200.000đ), 95/100; **B** B20–B23, 4.400.000đ (1.100.000đ/vé, còn 600.000đ), 91/100; **C** C08–C11, 3.600.000đ (900.000đ/vé, còn 1.400.000đ), 84/100. Điểm là **minh họa** của đặc tả, không phải kết quả đo hay đầu ra đã tính của thuật toán; trong hệ thống, `displayScore` = round(100·S) (BR-SSA-035). Khách có thể chọn C dù điểm thấp hơn vì còn dư ngân sách |
| Exception Flow | E1. `requestId` không tồn tại/không thuộc khách → 404 `SSA_REQUEST_NOT_FOUND`. E2. < 2 hoặc > 3 option, option không thuộc request → 422 `SSA_COMPARE_INVALID_OPTIONS` |
| Validation | [validations.md §3](validations.md#3-comparison-api-ssa-004) |
| Permissions | PERM-SSA-002, PERM-SSA-003 |
| Màn hình liên quan | SCR-SSA-003 |
| API dự kiến | API-SSA-002, API-SSA-004 |
| Dependencies | MOD-04 (trạng thái ghế hiện tại) |
| Phase | Phase 3 |
| Acceptance Criteria | AC-SSA-023, AC-SSA-024, AC-SSA-025, AC-SSA-034, AC-SSA-050 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-SSA-011 — Cấu hình chính sách phân bổ

| Trường | Nội dung |
|---|---|
| Tên chức năng | Cấu hình trọng số, chế độ ghế lẻ, số phương án, hồ sơ được bật — theo sự kiện; mặc định nền tảng |
| Mô tả | Organizer đặt `weights` (trọng số của chế độ `BALANCED`), `orphanPolicy`, `maxOptions`, `enabledModes` (cột `enabled_profiles` cũ: Deprecated (ADR-014) → `enabled_modes`), `focalPoint` cho sự kiện; xem trước kết quả trên snapshot thật (không log như khách, không hold). Super Admin đặt mặc định nền tảng (`event_id = null`). Ràng buộc cứng **không** cấu hình được (BR-SSA-009) |
| Mục đích | Cho phép ban tổ chức điều chỉnh ưu tiên theo loại sự kiện (concert ưu tiên chính diện, hội nghị ưu tiên giá) có kiểm soát |
| Actor | Organizer (sự kiện của tổ chức), Super Admin (mặc định nền tảng), Analyst/Operator (chỉ xem trước) |
| Điều kiện trước | Sự kiện thuộc tổ chức của Organizer; sự kiện không ở `COMPLETED`, `ARCHIVED`, `CANCELLED`, `REFUND_PROCESSING` (14 trạng thái sự kiện — domain-model §3.1) |
| Điều kiện sau | `allocation_policies.version` +1; audit log; event `allocation.policy.updated`; chỉ request **mới** dùng policy mới |
| Input | `weights{6}`, `orphanPolicy`, `maxOptions` (1–5), `enabledModes[]` (luôn chứa `BEST_AVAILABLE`, `BALANCED`), `focalPoint{x,y}` (tùy chọn), header `If-Match: <version>` |
| Output | Policy mới + version; preview: danh sách phương án mẫu cho k = 1..6 |
| Business Rules | BR-SSA-009, BR-SSA-011, BR-SSA-012, BR-SSA-019 |
| Main Flow | Xem [UC-SSA-004](use-cases.md#uc-ssa-004--cấu-hình-và-xem-trước-chính-sách-phân-bổ) |
| Alternative Flow | A1. Sự kiện chưa có policy → dùng mặc định nền tảng (đọc trả `inherited=true`). A2. Đổi policy khi performance đang `ON_SALE` → cho phép, yêu cầu nhập `reason`, cảnh báo ảnh hưởng |
| Exception Flow | E1. Σw ≠ 1 → 422 `SSA_POLICY_INVALID_WEIGHTS`. E2. Version cũ → 409 `SSA_VERSION_CONFLICT`. E3. Sự kiện ngoài tổ chức → 404 `SSA_EVENT_NOT_FOUND` |
| Validation | [validations.md §4](validations.md#4-allocation-policy-api-ssa-006-api-ssa-011) |
| Permissions | PERM-SSA-004, PERM-SSA-005, PERM-SSA-006, PERM-SSA-007 |
| Màn hình liên quan | SCR-SSA-004, SCR-SSA-007 |
| API dự kiến | API-SSA-005, API-SSA-006, API-SSA-011 |
| Dependencies | MOD-02 (sở hữu sự kiện), audit logging |
| Phase | Phase 3 (khi chưa cấu hình, sự kiện kế thừa mặc định nền tảng) |
| Acceptance Criteria | AC-SSA-026, AC-SSA-027, AC-SSA-028, AC-SSA-029 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-SSA-012 — Tạm dừng/mở lại gợi ý (kill switch)

| Trường | Nội dung |
|---|---|
| Tên chức năng | Tạm dừng/mở lại tính năng gợi ý cho một performance |
| Mô tả | Khi tải đột biến (mở bán 200.000 người truy cập — mục tiêu nghiên cứu) hoặc phát hiện lỗi chấm điểm, Operator/Organizer tắt gợi ý; khách vẫn chọn ghế thủ công qua MOD-04 (degrade gracefully) |
| Mục đích | Bảo vệ đường giữ ghế cốt lõi; phục hồi nhanh khi thuật toán có lỗi |
| Actor | Operator (mọi performance), Organizer (performance của tổ chức) |
| Điều kiện trước | Performance tồn tại; nhập `reason` (≥ 10 ký tự) |
| Điều kiện sau | Dòng `allocation_suspensions` ACTIVE/LIFTED; audit; API-SSA-001 trả 503 khi ACTIVE |
| Input | `enabled` (bool), `reason`, `autoResumeAt` (tùy chọn) |
| Output | Trạng thái hiện tại + lịch sử |
| Business Rules | BR-SSA-021 |
| Main Flow | Xem [WF-SSA-006](workflows.md#wf-ssa-006--tạm-dừng-và-mở-lại-gợi-ý) |
| Alternative Flow | A1. `autoResumeAt` đến hạn → job mở lại, audit actor `SYSTEM` |
| Exception Flow | E1. Tạm dừng khi đã tạm dừng → 409 `SSA_ALREADY_SUSPENDED`. E2. Mở lại khi không tạm dừng → 409 `SSA_NOT_SUSPENDED` |
| Validation | `reason` 10–500 ký tự; `autoResumeAt` > now và ≤ now + 24h |
| Permissions | PERM-SSA-008 |
| Màn hình liên quan | SCR-SSA-006 |
| API dự kiến | API-SSA-007 |
| Dependencies | MOD-14 (cảnh báo/metrics kích hoạt quyết định) |
| Phase | Phase 3 |
| Acceptance Criteria | AC-SSA-030, AC-SSA-031 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-SSA-013 — Nhật ký & chỉ số phân bổ

| Trường | Nội dung |
|---|---|
| Tên chức năng | Ghi log yêu cầu/kết quả và tính chỉ số gợi ý |
| Mô tả | Mỗi request ghi `allocation_requests` + `allocation_results`; liên kết `hold_id` khi MOD-04 phát `booking.hold.created` có `allocationRequestId`. Chỉ số: tỉ lệ gợi ý → hold (acceptance), tỉ lệ hold thất bại do lỗi thời (stale rate), tỉ lệ NO_RESULT, latency p50/p95/p99, phân bố rank được chọn, orphanDelta trung bình |
| Mục đích | Đo chất lượng thuật toán (Bottom-up Validation), dữ liệu cho MOD-11/18/19 |
| Actor | Organizer (tổ chức), Analyst (ẩn danh), Operator |
| Điều kiện trước | Có request trong phạm vi |
| Điều kiện sau | Không đổi dữ liệu vận hành |
| Input | `performanceId`, khoảng thời gian, bộ lọc `status`, cursor |
| Output | Danh sách log (user ẩn danh/che), chỉ số tổng hợp |
| Business Rules | BR-SSA-020 |
| Main Flow | 1. Mở SCR-SSA-005 → 2. API-SSA-009 (chỉ số) + API-SSA-008 (log) → 3. Hiển thị |
| Alternative Flow | A1. Analyst xem qua Operations Center `/ops/analytics/allocation` — `userId` thay bằng pseudonym HMAC. A2. Chỉ số bổ sung v2: phân bố `selectionMode`, tỉ lệ kiểm tra lại thất bại (recheck fail rate), tỉ lệ dùng phương án thay thế |
| Exception Flow | E1. Ngoài phạm vi tổ chức → 404 `SSA_EVENT_NOT_FOUND`. E2. Khoảng thời gian > 31 ngày → 422 `SSA_INVALID_RANGE` |
| Validation | `from` < `to`; `limit` 1–200 |
| Permissions | PERM-SSA-009, PERM-SSA-010 |
| Màn hình liên quan | SCR-SSA-005 |
| API dự kiến | API-SSA-008, API-SSA-009 |
| Dependencies | MOD-04 (event `booking.hold.created`), MOD-11 (tiêu thụ log) |
| Phase | Phase 3 (log + chỉ số cơ bản trước, dashboard đầy đủ sau trong cùng phase) |
| Acceptance Criteria | AC-SSA-032, AC-SSA-033, AC-SSA-034 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-SSA-014 — Khai báo nhu cầu chi tiết

| Trường | Nội dung |
|---|---|
| Tên chức năng | Khai báo ngân sách mỗi vé, khu vực mong muốn, khoảng cách tới sân khấu, ưu tiên trung tâm / gần lối đi / ngồi cạnh nhau |
| Mô tả | Bổ sung vào API-SSA-001: `perTicketBudgetVnd` (ràng buộc cứng — mọi ghế của phương án có giá tham khảo ≤ giá trị này), `sectionIds[]` (khu vực mong muốn — lọc cứng theo `map_sections` của seat map version; rỗng = mọi khu), `maxStageDistanceM` (khoảng cách tối đa từ mỗi ghế tới tiêu điểm sân khấu, mét — ràng buộc cứng), và 3 cờ ưu tiên mềm `preferCenter`, `preferAisle`, `preferTogether`. Cờ ưu tiên **chỉ điều chỉnh trọng số** theo quy tắc cố định ([algorithms.md §3.6](algorithms.md#36-cờ-ưu-tiên-preference-flags)), không thêm tiêu chí vào hàm điểm 6 tiêu chí dùng chung |
| Mục đích | Phủ đủ nhu cầu ở mục 6.1 đặc tả v2 mà không phá hợp đồng `scoreBlock` với MOD-15/MOD-18 |
| Actor | Customer |
| Điều kiện trước | Như FEAT-SSA-001 |
| Điều kiện sau | Lưu ở `allocation_requests` (`per_ticket_budget_vnd`, `section_ids`, `max_stage_distance_m`, `preference_flags`); tồn kho không đổi |
| Input | `perTicketBudgetVnd` (int ≥ 0, tùy chọn), `sectionIds` (uuid[], tùy chọn), `maxStageDistanceM` (number > 0, tùy chọn), `preferCenter` (bool, mặc định false), `preferAisle` (bool, mặc định false), `preferTogether` (bool, mặc định true) |
| Output | Phương án thỏa mọi lọc cứng; `appliedWeights` phản ánh cờ; `ignoredSectionIds[]`, `ignoredFilters[]`; khi `NO_RESULT`: hint `minPerTicketBudgetVnd`, `alternativeSectionIds`, `minStageDistanceM` |
| Business Rules | BR-SSA-026, BR-SSA-027, BR-SSA-028, BR-SSA-029 |
| Main Flow | 1. Khách mở mục "Nhu cầu chi tiết" ở SCR-SSA-001 → 2. FE validate (Zod) → 3. API-SSA-001 → 4. Server lọc cứng: hạng vé ∩ khu vực ∩ giá ghế ≤ `perTicketBudgetVnd` ∩ d_s ≤ `maxStageDistanceM` (gộp vào mảng eligible trước khi dựng prefix sum) → 5. Điều chỉnh trọng số theo cờ rồi chuẩn hóa Σ = 1 → 6. Quét như FEAT-SSA-004 |
| Alternative Flow | A1. Có cả `budgetVnd` và `perTicketBudgetVnd` → áp cả hai. A2. `preferTogether=false` và `allowSplit=true` → khối liền và khối tách cùng cạnh tranh bằng điểm (BR-SSA-029); `preferTogether=true` (mặc định) → chỉ tách khi không còn khối liền (hành vi BR-SSA-006). A3. Sơ đồ thiếu tiêu điểm → bỏ lọc `maxStageDistanceM`, trả `ignoredFilters=["maxStageDistanceM"]` và `degradedCriteria` (EC-SSA-009). A4. `preferCenter` và chế độ `BEST_VIEW` cùng bật → không cộng dồn quá giới hạn (trọng số sau điều chỉnh chặn ở 0.6) |
| Exception Flow | E1. `perTicketBudgetVnd` âm, thập phân hoặc > 10^10 → 422 `SSA_INVALID_BUDGET`. E2. Mọi `sectionIds` không thuộc seat map version của performance → 422 `SSA_INVALID_SECTION` (một phần không hợp lệ → bỏ qua + `ignoredSectionIds`). E3. `maxStageDistanceM` ≤ 0 hoặc > 1000 → 422 `SSA_INVALID_DISTANCE` |
| Validation | [validations.md §1](validations.md#1-suggestion-request-api-ssa-001) |
| Permissions | PERM-SSA-001 |
| Màn hình liên quan | SCR-SSA-001 |
| API dự kiến | API-SSA-001 |
| Dependencies | MOD-03 (`map_sections`, tọa độ và tỉ lệ quy đổi mét của seat map version), MOD-07 PRC (giá theo ghế/khu — lát cắt bảng giá tĩnh dùng từ Phase 2) |
| Phase | Phase 3 |
| Acceptance Criteria | AC-SSA-035, AC-SSA-036, AC-SSA-037, AC-SSA-038 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-SSA-015 — Chế độ lựa chọn ghế (8 chế độ)

| Trường | Nội dung |
|---|---|
| Tên chức năng | Chọn chế độ Best Available, Cheapest, Best View, Closest to Stage, Family, Group, Accessibility, Balanced |
| Mô tả | `selectionMode` ∈ {`BEST_AVAILABLE`, `CHEAPEST`, `BEST_VIEW`, `CLOSEST_TO_STAGE`, `FAMILY`, `GROUP`, `ACCESSIBILITY`, `BALANCED`} (mặc định `BALANCED`). Mỗi chế độ là bộ ba **(trọng số, ràng buộc cứng bổ sung, quy tắc xếp hạng)** định nghĩa cố định ở [algorithms.md §3.3](algorithms.md#33-chế-độ-lựa-chọn-selection-mode); chỉ `BALANCED` dùng trọng số sự kiện (`allocation_policies`). Thay thế 5 hồ sơ sở thích của FEAT-SSA-003 (Deprecated (ADR-014)) |
| Mục đích | Đáp ứng bảng chế độ mục 6.2 đặc tả v2; cho khách đổi mục tiêu tối ưu bằng một lựa chọn dễ hiểu |
| Actor | Customer (chọn); Organizer (bật/tắt theo sự kiện qua FEAT-SSA-011) |
| Điều kiện trước | Như FEAT-SSA-001; chế độ thuộc `enabledModes` của sự kiện |
| Điều kiện sau | `allocation_requests.selection_mode`; `policy_snapshot` lưu trọng số và quy tắc xếp hạng thực dùng |
| Input | `selectionMode` |
| Output | `appliedWeights`, `rankingRule` (`SCORE` / `PRICE_ASC` / `DISTANCE_ASC`), các ràng buộc cứng của chế độ đã áp (`modeConstraints[]`) |
| Business Rules | BR-SSA-030, BR-SSA-009 |
| Main Flow | 1. SCR-SSA-001 hiển thị chế độ từ API-SSA-010 (đã lọc theo sự kiện) → 2. Khách chọn → 3. API-SSA-001 → 4. Server áp ràng buộc cứng của chế độ (ví dụ `FAMILY` buộc `allowSplit=false`, loại ghế tầm nhìn hạn chế) → 5. Chấm điểm với trọng số chế độ → 6. Xếp hạng theo `rankingRule` |
| Alternative Flow | A1. `CHEAPEST`: xếp theo tổng giá tăng dần, bằng giá thì theo S. A2. `CLOSEST_TO_STAGE`: xếp theo khoảng cách trung bình tăng dần, bằng thì theo S. A3. `GROUP` và `allowSplit=true` → được dùng dạng tách `MULTI_ROW` (FEAT-SSA-016). A4. `ACCESSIBILITY` → bắt buộc a ≥ 1, không tách nhóm |
| Exception Flow | E1. Chế độ không tồn tại hoặc bị tắt → 422 `SSA_INVALID_MODE`. E2. Vi phạm điều kiện chế độ (`FAMILY` với k < 2; `GROUP` với k < `allocation.group_mode_min_quantity` (4); `ACCESSIBILITY` với a = 0) → 422 `SSA_MODE_CONSTRAINT_VIOLATION` kèm điều kiện |
| Validation | [validations.md §1](validations.md#1-suggestion-request-api-ssa-001) |
| Permissions | PERM-SSA-001 (chọn); PERM-SSA-005 (bật/tắt theo sự kiện) |
| Màn hình liên quan | SCR-SSA-001, SCR-SSA-004 |
| API dự kiến | API-SSA-001, API-SSA-006, API-SSA-010 |
| Dependencies | MOD-03 (`seat_type`, thuộc tính tầm nhìn hạn chế) |
| Phase | Phase 3 |
| Acceptance Criteria | AC-SSA-039, AC-SSA-040, AC-SSA-041, AC-SSA-042 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-SSA-016 — Tìm ghế gần nhau khi không có khối liền

| Trường | Nội dung |
|---|---|
| Tên chức năng | Tìm ghế cùng hàng qua lối đi và ghế gần nhau giữa nhiều hàng |
| Mô tả | Mở rộng fallback tách nhóm từ một dạng thành ba `splitShape`: `TWO_ROWS` (đã có — 2 hàng liền kề cùng section, lệch cột ≤ 2), `SAME_ROW_AISLE` (**cùng hàng**, hai đoạn hàng kề nhau qua đúng một lối đi, mỗi cửa sổ sát lối đi), `MULTI_ROW` (3 hàng liền kề cùng section, mỗi hàng ≥ 1 ghế, lệch cột giữa hai hàng kế tiếp ≤ 2; chỉ ở chế độ `GROUP`). s_adj: `TWO_ROWS`/`SAME_ROW_AISLE` = 0.5, `MULTI_ROW` = 0.25 |
| Mục đích | Đáp ứng "tìm ghế cùng hàng" và "tìm ghế gần nhau giữa nhiều hàng" (mục 6.3) khi sơ đồ không còn khối k ghế liền |
| Actor | Hệ thống (phục vụ Customer); MOD-15/MOD-12 gọi thư viện với tập dạng tách riêng |
| Điều kiện trước | `allowSplit=true`, k ≥ 2; không có khối liền khả thi (khi `preferTogether=true`) |
| Điều kiện sau | Phương án có `isSplit=true`, `splitShape` ≠ `NONE` |
| Input | Snapshot, request, `splitShapes` cho phép (API khách: theo chế độ; thư viện mặc định chỉ `TWO_ROWS` để giữ tương thích với MOD-15) |
| Output | Khối tách đã chấm điểm |
| Business Rules | BR-SSA-006, BR-SSA-031 |
| Main Flow | 1. Không có khối liền → 2. Sinh ứng viên `SAME_ROW_AISLE` (mỗi lối đi một cặp đoạn) → 3. Sinh `TWO_ROWS` → 4. Nếu `GROUP`: sinh `MULTI_ROW` → 5. Kiểm tra B, `perTicketBudgetVnd`, a → 6. Chấm điểm, đưa vào heap ([algorithms.md §5.3](algorithms.md#53-fallback-tách-nhóm)) |
| Alternative Flow | A1. k = 2 → `MULTI_ROW` không áp dụng (cần ≥ 3 ghế). A2. Không dạng nào khả thi → `NO_RESULT` + hints |
| Exception Flow | Không có (hàm thuần); hết thời gian → `PARTIAL` (BR-SSA-014) |
| Validation | Các cửa sổ không giao nhau; tổng đúng k ghế |
| Permissions | PERM-SSA-001 (qua API) |
| Màn hình liên quan | SCR-SSA-002 (nhãn "Cùng hàng, cách lối đi", "2 hàng liền kề", "3 hàng liền kề") |
| API dự kiến | API-SSA-001; service `findCandidateBlocks(…, {splitShapes})` |
| Dependencies | MOD-03 (lối đi `map_elements` `AISLE`, `map_rows.breaks`) |
| Phase | Phase 3 |
| Acceptance Criteria | AC-SSA-043, AC-SSA-044 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-SSA-017 — Tìm phương án thay thế

| Trường | Nội dung |
|---|---|
| Tên chức năng | Xem phương án thay thế cho một lần gợi ý |
| Mô tả | Từ một request đã có, khách bấm "Xem phương án khác": API-SSA-012 tạo request mới (`alternative_of_request_id`) cùng nhu cầu, **loại trừ** ghế của mọi phương án đã hiển thị trong chuỗi, và trả ≤ `maxOptions` phương án, mỗi phương án gắn `alternativeKind` ∈ {`NEXT_BEST` (điểm cao kế tiếp), `CHEAPER` (tổng giá thấp hơn phương án hạng 1 của request gốc), `CLOSER` (khoảng cách trung bình nhỏ hơn), `OTHER_SECTION` (khu khác)}. Khi FEAT-SSA-018 phát hiện phương án mất ghế, SSA trả một phương án loại `REPLACEMENT` (gần nhất với phương án bị mất: ưu tiên cùng section, rồi chênh lệch S nhỏ nhất) |
| Mục đích | Đáp ứng "Tìm phương án thay thế" (mục 6.3); giảm việc khách phải nhập lại nhu cầu |
| Actor | Customer |
| Điều kiện trước | Request gốc thuộc khách, chưa quá `allocation.result_retention_hours`; các guard như FEAT-SSA-009 |
| Điều kiện sau | 1 dòng `allocation_requests` mới (`alternative_of_request_id`) + kết quả; request gốc giữ nguyên trạng thái |
| Input | `requestId` (path), `kinds[]` (tùy chọn, mặc định cả 4 loại) |
| Output | Như API-SSA-001 + `alternativeKind` mỗi phương án |
| Business Rules | BR-SSA-033, BR-SSA-017 |
| Main Flow | Xem [UC-SSA-009](use-cases.md#uc-ssa-009--xem-phương-án-thay-thế) và [WF-SSA-008](workflows.md#wf-ssa-008--phương-án-thay-thế) |
| Alternative Flow | A1. Một loại không có ứng viên → bỏ loại đó. A2. Không còn ứng viên nào → `NO_RESULT` + `relaxationHints` |
| Exception Flow | E1. Request không tồn tại/của người khác → 404 `SSA_REQUEST_NOT_FOUND`. E2. Chuỗi thay thế đã đạt `allocation.max_alternative_depth` (3) → 409 `SSA_ALTERNATIVE_LIMIT_REACHED`. E3. Guard như API-SSA-001 (403/409/429/503) |
| Validation | [validations.md §8](validations.md#8-alternatives-và-kiểm-tra-lại-api-ssa-012-api-ssa-013) |
| Permissions | PERM-SSA-001 (tạo tính toán mới), PERM-SSA-003 (sở hữu request gốc) |
| Màn hình liên quan | SCR-SSA-002, SCR-SSA-008 |
| API dự kiến | API-SSA-012 |
| Dependencies | MOD-04 (snapshot) |
| Phase | Phase 3 |
| Acceptance Criteria | AC-SSA-045, AC-SSA-046 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-SSA-018 — Kiểm tra lại tình trạng ghế trước khi giữ

| Trường | Nội dung |
|---|---|
| Tên chức năng | Kiểm tra lại ghế của phương án ngay trước khi gọi hold MOD-04 |
| Mô tả | Khi khách bấm "Giữ ghế này", FE gọi API-SSA-013 trước API hold của MOD-04. SSA đọc trạng thái **trực tiếp từ PostgreSQL** (bỏ qua cache snapshot) cho đúng k ghế của phương án, không khóa dòng. Chỉ ghế `AVAILABLE` đạt; `HELD`, `PAYMENT_PENDING`, `SOLD`, `BLOCKED`, `MAINTENANCE`, `RESERVED`, `RECOVERY_HOLD` đều không đạt. Kết quả `ALL_AVAILABLE` → FE gọi hold ngay; `SOME_UNAVAILABLE` → trả danh sách ghế không còn (không lộ trạng thái cụ thể) + một phương án `REPLACEMENT` (FEAT-SSA-017), request cũ → `STALE` |
| Mục đích | Đáp ứng "Kiểm tra lại tình trạng ghế trước khi giữ" (mục 6.3); giảm hold thất bại do gợi ý lỗi thời |
| Actor | Customer |
| Điều kiện trước | Request + option thuộc khách; performance `ON_SALE`; admission token hợp lệ nếu có phòng chờ |
| Điều kiện sau | `allocation_requests.rechecked_at`, `recheck_count` cập nhật; nếu không đạt: request → `STALE` và request thay thế được ghi |
| Input | `requestId`, `optionId` |
| Output | `result` (`ALL_AVAILABLE` / `SOME_UNAVAILABLE`), `unavailableSeatIds[]`, `checkedAt`, `replacement` (phương án hoặc null) |
| Business Rules | BR-SSA-034, BR-SSA-010 |
| Main Flow | Xem [UC-SSA-010](use-cases.md#uc-ssa-010--kiểm-tra-lại-và-giữ-phương-án) và [WF-SSA-007](workflows.md#wf-ssa-007--kiểm-tra-lại-trước-khi-giữ) |
| Alternative Flow | A1. Gợi ý đang tạm dừng (BR-SSA-021) → vẫn kiểm tra (truy vấn nhẹ, bảo vệ đường giữ ghế) nhưng `replacement=null`. A2. Kiểm tra đạt nhưng hold vẫn thất bại do tranh chấp trong khoảng giữa hai lời gọi → `BKG_SEAT_UNAVAILABLE`, xử lý theo WF-SSA-003 |
| Exception Flow | E1. Request/option không thuộc khách → 404 `SSA_REQUEST_NOT_FOUND` / `SSA_OPTION_NOT_FOUND`. E2. Performance không `ON_SALE` → 409 `SSA_PERFORMANCE_NOT_ON_SALE`. E3. Vượt `allocation.recheck_rate_limit_per_minute` (20) → 429 `SSA_RATE_LIMITED`. E4. DB không phản hồi trong 500 ms → 503 `SSA_SNAPSHOT_UNAVAILABLE` (FE vẫn có thể gọi hold — MOD-04 là nơi quyết định) |
| Validation | [validations.md §8](validations.md#8-alternatives-và-kiểm-tra-lại-api-ssa-012-api-ssa-013) |
| Permissions | PERM-SSA-003 |
| Màn hình liên quan | SCR-SSA-002, SCR-SSA-003, SCR-SSA-008 |
| API dự kiến | API-SSA-013 |
| Dependencies | MOD-04 (repository chỉ đọc `performance_seats`; kiểm tra nguyên tử cuối cùng khi hold — INV-001, ADR-012) |
| Phase | Phase 3 |
| Acceptance Criteria | AC-SSA-047, AC-SSA-048, AC-SSA-049 |
| Implementation Status | ⬜ Not Started (Planned) |

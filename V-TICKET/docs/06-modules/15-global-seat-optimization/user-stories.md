# User Stories — MOD-15 GSO

> Epic: **EP-GSO — Phân bổ chỗ ngồi theo lô (Global Seat Optimization)**. Mọi story: ⬜ Not Started (Planned).
> AC chi tiết (Given/When/Then) tại [acceptance-criteria.md](acceptance-criteria.md).

## Definition of Done chung

- Code + unit test (Jest) cho logic thư viện; integration test (Testcontainers PostgreSQL) cho commit/hold.
- Mọi AC liên kết có test tự động tương ứng (TC-GSO) và pass trên CI.
- Validator chạy trong mọi đường commit; không có đường code nào ghi `performance_seats` từ GSO.
- Audit log cho hành động nhạy cảm; metrics xuất ra observability (MOD-14).
- Tài liệu module, API và [functional-requirements.md](../../04-requirements/functional-requirements.md) đồng bộ.

## Danh sách

| US | Role | Feature | Priority | AC | Dependencies |
|---|---|---|---|---|---|
| US-GSO-001 | Customer | FEAT-GSO-001, 006, 008 | Phase 3 | AC-GSO-001, 002, 003, 035 | MOD-05, MOD-02 |
| US-GSO-002 | Customer | FEAT-GSO-001 | Phase 3 | AC-GSO-004 | US-GSO-001 |
| US-GSO-003 | Organizer | FEAT-GSO-001, 004 | Phase 3 | AC-GSO-005, 006, 012 | — |
| US-GSO-004 | Organizer | FEAT-GSO-002 | Phase 3 | AC-GSO-007, 008 | MOD-06 |
| US-GSO-005 | Organizer | FEAT-GSO-003 | Phase 3 | AC-GSO-009, 010 | US-GSO-004 |
| US-GSO-006 | Organizer | FEAT-GSO-004 | Phase 3 | AC-GSO-011, 012 | US-GSO-005 |
| US-GSO-007 | Organizer | FEAT-GSO-005 | Phase 3 | AC-GSO-013 | US-GSO-005, MOD-07 |
| US-GSO-008 | Customer | FEAT-GSO-006 | Phase 3 | AC-GSO-014, 015 | US-GSO-004 |
| US-GSO-009 | Organizer | FEAT-GSO-007 | Phase 3 | AC-GSO-016 | US-GSO-005 |
| US-GSO-010 | Customer | FEAT-GSO-008 | Phase 3 | AC-GSO-017, 018 | US-GSO-004, US-GSO-014 |
| US-GSO-011 | Customer | FEAT-GSO-009 | Phase 3 | AC-GSO-019, 020 | US-GSO-005 |
| US-GSO-012 | Analyst | FEAT-GSO-010 | Phase 3 | AC-GSO-021, 022, 023 | MOD-13 |
| US-GSO-013 | Operator | FEAT-GSO-011 | Phase 3 | AC-GSO-024, 025 | US-GSO-005 |
| US-GSO-014 | Organizer | FEAT-GSO-012 | Phase 3 | AC-GSO-027, 028, 029 | MOD-04 |
| US-GSO-015 | Customer | FEAT-GSO-013 | Phase 3 | AC-GSO-030, 031, 032 | US-GSO-014, MOD-08 |
| US-GSO-016 | Super Admin | FEAT-GSO-011 | Phase 3 | AC-GSO-026 | — |
| US-GSO-017 | Operator | FEAT-GSO-003, 012 | Phase 3 | AC-GSO-033, 034, 048 | US-GSO-005 |
| US-GSO-018 | Organizer | FEAT-GSO-014 | Phase 3 | AC-GSO-040 | MOD-04, MOD-17 |
| US-GSO-019 | Analyst | FEAT-GSO-015 | Phase 3 | AC-GSO-041 | US-GSO-018 |
| US-GSO-020 | Organizer | FEAT-GSO-004, 006 | Phase 3 | AC-GSO-036, 037 | US-GSO-005 |
| US-GSO-021 | Organizer | FEAT-GSO-016 | Phase 3 | AC-GSO-042 | US-GSO-005 |
| US-GSO-022 | Organizer | FEAT-GSO-017 | Phase 3 | AC-GSO-043 | US-GSO-003 |
| US-GSO-023 | Organizer | FEAT-GSO-018 | Phase 3 | AC-GSO-044 | US-GSO-019, US-GSO-022 |
| US-GSO-024 | Operator | FEAT-GSO-019 | Phase 3 | AC-GSO-045 | US-GSO-014 |
| US-GSO-025 | Analyst | FEAT-GSO-010 | Phase 3 | AC-GSO-046 | US-GSO-012, MOD-13 |
| US-GSO-026 | Customer | FEAT-GSO-002, 003, 012 | Phase 3 | AC-GSO-039 | MOD-04 |
| US-GSO-027 | Organizer | FEAT-GSO-005 | Phase 3 | AC-GSO-047 | US-GSO-022, MOD-07 |
| US-GSO-028 | Organizer | FEAT-GSO-007 | Phase 3 | AC-GSO-038 | MOD-17 |

## Chi tiết

### US-GSO-001 — Gửi yêu cầu chỗ tốt nhất
- **As a** Customer, **I want** to submit how many tickets, which tiers and my budget, **so that** the system picks good seats for my group without me competing seat-by-seat.
- Diễn giải: Khách mua nhóm không phải tranh từng ghế trên sơ đồ lúc mở bán; chỉ khai nhu cầu và chờ kết quả trong khoảng 1–2 phút.
- AC: AC-GSO-001, AC-GSO-002, AC-GSO-003, AC-GSO-035.

### US-GSO-002 — Rút yêu cầu
- **As a** Customer, **I want** to withdraw my request before the batch closes, **so that** I can switch to manual seat selection.
- Diễn giải: Khách đổi ý trước khi lô đóng, không bị giữ chỗ ngoài ý muốn.
- AC: AC-GSO-004.

### US-GSO-003 — Cấu hình batch
- **As an** Organizer, **I want** to set the batch window, size and objective weights before opening, **so that** allocation matches my sales strategy.
- Diễn giải: BTC chọn cửa sổ gom (mặc định 60 giây) và ưu tiên (lấp đầy hay giữ nhóm); cấu hình bị khóa khi đã mở.
- AC: AC-GSO-005, AC-GSO-006, AC-GSO-012.

### US-GSO-004 — Phương án hợp lệ cho từng nhóm
- **As an** Organizer, **I want** every candidate block to satisfy tickets count, tier, budget, accessibility and contiguity, **so that** no customer is offered an invalid allocation.
- Diễn giải: Ràng buộc cứng lọc ngay từ khâu sinh ứng viên.
- AC: AC-GSO-007, AC-GSO-008.

### US-GSO-005 — Tối ưu nhiều nhóm
- **As an** Organizer, **I want** all groups in a batch to be allocated together, **so that** the result is better than first-come greedy placement.
- Diễn giải: Kết quả lô phải hợp lệ và không kém hơn greedy theo hàm mục tiêu.
- AC: AC-GSO-009, AC-GSO-010.

### US-GSO-006 — Lấp đầy
- **As an** Organizer, **I want** to see and prioritize occupancy, **so that** fewer seats stay empty.
- Diễn giải: Báo cáo tỷ lệ lấp đầy lô và cho chỉnh trọng số.
- AC: AC-GSO-011, AC-GSO-012.

### US-GSO-007 — Doanh thu
- **As an** Organizer, **I want** revenue to be one of the objectives without changing prices, **so that** I can balance revenue and customer experience.
- Diễn giải: Doanh thu tiềm năng/thực được báo cáo; không ép khách vượt ngân sách.
- AC: AC-GSO-013.

### US-GSO-008 — Không bị tách nhóm
- **As a** Customer going in a group, **I want** my group seated together unless I allow a split, **so that** we can enjoy the show together.
- Diễn giải: Mặc định ngồi liền; nếu cho phép tách thì tối đa 2 phần ở hai hàng sát nhau.
- AC: AC-GSO-014, AC-GSO-015.

### US-GSO-009 — Giảm ghế lẻ
- **As an** Organizer, **I want** the allocation to avoid leaving single isolated seats, **so that** remaining inventory is still sellable.
- AC: AC-GSO-016.

### US-GSO-010 — Đúng ngân sách
- **As a** Customer, **I want** my allocated seats never to exceed my budget, **so that** I am not surprised by the price.
- Diễn giải: Kể cả khi giá thay đổi lúc commit, hệ thống không giữ ghế vượt ngân sách.
- AC: AC-GSO-017, AC-GSO-018.

### US-GSO-011 — Công bằng
- **As a** Customer who submitted earlier (or won the draw earlier), **I want** not to lose seats to later requests, **so that** the process is fair.
- AC: AC-GSO-019, AC-GSO-020.

### US-GSO-012 — So sánh thuật toán
- **As an** Analyst, **I want** to run greedy, local search and ILP on the same anonymized snapshot with fixed seeds, **so that** algorithm decisions are evidence-based and reproducible.
- Diễn giải: Kết quả dùng cho PoC-05 và ADR; không ảnh hưởng dữ liệu thật.
- AC: AC-GSO-021, AC-GSO-022, AC-GSO-023.

### US-GSO-013 — Timeout và fallback
- **As an** Operator, **I want** each batch to finish within a bounded time with a greedy fallback, **so that** customers are never stuck waiting during a sale.
- AC: AC-GSO-024, AC-GSO-025.

### US-GSO-014 — Duyệt và commit
- **As an** Organizer, **I want** to review and approve the batch result (when manual approval is configured) and have seats held for customers, **so that** the allocation becomes real reservations safely.
- AC: AC-GSO-027, AC-GSO-028, AC-GSO-029.

### US-GSO-015 — Xem và xác nhận kết quả
- **As a** Customer, **I want** to see my allocated seats on the map and accept or decline before the hold expires, **so that** I stay in control of my purchase.
- AC: AC-GSO-030, AC-GSO-031, AC-GSO-032.

### US-GSO-016 — Giới hạn solver
- **As a** Super Admin, **I want** to set platform-wide solver limits, **so that** no batch configuration can overload the system.
- AC: AC-GSO-026.

### US-GSO-017 — Giám sát và hủy
- **As an** Operator, **I want** to monitor running batches and cancel or close them with a reason, **so that** I can react to incidents.
- AC: AC-GSO-033, AC-GSO-034, AC-GSO-048.

### US-GSO-018 — Phân tích kho ghế trống
- **As an** Organizer, **I want** to see how many seats are free per zone and how many contiguous blocks of each size remain, **so that** I know which group sizes the remaining inventory can still serve.
- Diễn giải: Trước khi mở đợt "chỗ tốt nhất", ban tổ chức xem khu nào còn đoạn 6 ghế liền, khu nào chỉ còn ghế lẻ.
- AC: AC-GSO-040.

### US-GSO-019 — Phân tích nhu cầu theo nhóm
- **As an** Analyst, **I want** the distribution of requested group sizes compared with the available block capacity, **so that** I can tell which group sizes will be under-served.
- Diễn giải: Ví dụ có 40 nhóm 6 người đang chờ nhưng chỉ còn 25 đoạn ≥ 6 ghế liền → cảnh báo thiếu chỗ cho nhóm lớn.
- AC: AC-GSO-041.

### US-GSO-020 — Phục vụ nhiều khách và nhiều nhóm ngồi cạnh nhau nhất
- **As an** Organizer, **I want** the batch to maximize the number of customers served and groups seated together, **so that** cases like "rows A=6, B=4 with groups of 4 and 6" serve all 10 people instead of 4.
- Diễn giải: Đúng ví dụ của đặc tả v2 — tối ưu toàn cục đặt nhóm 6 vào hàng A, nhóm 4 vào hàng B.
- AC: AC-GSO-036, AC-GSO-037.

### US-GSO-021 — Cân bằng lấp đầy giữa các khu
- **As an** Organizer, **I want** to balance occupancy across zones (or reach per-zone targets), **so that** the venue does not look full in front and empty in the back.
- AC: AC-GSO-042.

### US-GSO-022 — Hồ sơ trọng số mục tiêu
- **As an** Organizer, **I want** named weight profiles for the optimization objectives, **so that** I can reuse the same strategy for dry runs, real batches and simulations.
- Diễn giải: Chọn sẵn "Phục vụ nhiều khách nhất" hay "Ưu tiên nhóm ngồi cùng nhau" thay vì nhập 7 con số mỗi lần.
- AC: AC-GSO-043.

### US-GSO-023 — Chạy thử trước khi áp dụng
- **As an** Organizer, **I want** to dry-run strategies on the current inventory and then apply the chosen one to a new batch, **so that** I see the impact before any seat is held.
- Diễn giải: Chạy thử không giữ ghế nào; áp dụng chỉ mang cấu hình sang batch mới, lời giải được tính lại khi batch đóng.
- AC: AC-GSO-044.

### US-GSO-024 — Đánh giá kết quả tối ưu
- **As an** Operator, **I want** an evaluation of each batch against sequential allocation on the same snapshot and against real customer responses, **so that** the value of global optimization is measured, not assumed.
- AC: AC-GSO-045.

### US-GSO-025 — So sánh chiến lược
- **As an** Analyst, **I want** to compare DP + matching, min-cost flow, ILP, CP, Pareto and heuristic strategies on the same dataset, **so that** the choice of live strategy is backed by PoC-05 evidence.
- AC: AC-GSO-046.

### US-GSO-026 — Ghế đã mua/đang giữ không bị di chuyển
- **As a** Customer who already paid or is holding seats, **I want** my seats never moved by the optimizer, **so that** my purchase is safe.
- Diễn giải: Ràng buộc của đặc tả v2 — tối ưu chỉ dùng ghế còn trống.
- AC: AC-GSO-039.

### US-GSO-027 — Doanh thu theo chính sách
- **As an** Organizer, **I want** revenue to be an objective within the pricing policy and a weight cap, **so that** revenue improves without overcharging customers or changing prices.
- AC: AC-GSO-047.

### US-GSO-028 — Ghế lẻ đo thống nhất với MOD-17
- **As an** Organizer, **I want** orphan seats counted the same way as the fragmentation dashboard, **so that** numbers from optimization and fragmentation analysis can be compared directly.
- AC: AC-GSO-038.

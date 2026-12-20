# User Stories — MOD-18 REC

> Epic: **EP-REC "Gợi ý chỗ ngồi minh bạch"** (trụ cột Optimization). Danh mục: [user-story-catalog.md](../../04-requirements/user-story-catalog.md). DoD chung: [definition-of-done.md](../../17-planning/definition-of-done.md). Mọi story: ⬜ Not Started; cột Priority ghi phase theo [docs/README.md §4](../../README.md#4-danh-mục-module-và-mã) (thay nhãn P1/P2 bản trước).

| US | Role | Feature | Priority | AC |
|---|---|---|---|---|
| US-REC-001 | Customer | FEAT-REC-001 | Phase 3 | AC-REC-001, AC-REC-002 |
| US-REC-002 | Customer | FEAT-REC-002 | Phase 3 | AC-REC-003, AC-REC-004 |
| US-REC-003 | Analyst | FEAT-REC-002 | Phase 3 | AC-REC-005 |
| US-REC-004 | Customer | FEAT-REC-003 | Phase 3 | AC-REC-006, AC-REC-008 |
| US-REC-005 | Customer | FEAT-REC-004 | Phase 3 | AC-REC-009, AC-REC-010, AC-REC-011 |
| US-REC-006 | Customer | FEAT-REC-005 | Phase 3 | AC-REC-012, AC-REC-013 |
| US-REC-007 | Customer | FEAT-REC-006 | Phase 3 | AC-REC-014, AC-REC-015 |
| US-REC-008 | Customer | FEAT-REC-007 | Phase 3 | AC-REC-016, AC-REC-017 |
| US-REC-009 | Customer | FEAT-REC-008 | Phase 3 | AC-REC-018, AC-REC-019, AC-REC-020 |
| US-REC-010 | Analyst | FEAT-REC-005 | Phase 5 (đánh giá offline cần MOD-13 LAB) | AC-REC-023 |
| US-REC-011 | Operator | FEAT-REC-004 | Phase 3 | AC-REC-021, AC-REC-022 |
| US-REC-012 | Customer (cần hỗ trợ tiếp cận) | FEAT-REC-001, FEAT-REC-003 | Phase 3 | AC-REC-007 |
| US-REC-013 | Organizer | FEAT-REC-002 | Phase 3 | AC-REC-005 |
| US-REC-014 | Guest | FEAT-REC-004 | Phase 3 | AC-REC-024 |
| US-REC-015 | Customer | FEAT-REC-006 | Phase 3 | AC-REC-025, AC-REC-026, AC-REC-027, AC-REC-028 |
| US-REC-016 | Customer | FEAT-REC-009 | Phase 3 | AC-REC-029, AC-REC-030 |
| US-REC-017 | Customer | FEAT-REC-007 | Phase 3 | AC-REC-031 |
| US-REC-018 | Customer | FEAT-REC-010 | Phase 3 | AC-REC-032, AC-REC-033 |
| US-REC-019 | Customer | FEAT-REC-011 | Phase 3 | AC-REC-034 |
| US-REC-020 | Customer | FEAT-REC-011 | Phase 3 | AC-REC-035 |
| US-REC-021 | Customer | FEAT-REC-011 | Phase 3 | AC-REC-036 |
| US-REC-022 | Customer | FEAT-REC-011 | Phase 3 | AC-REC-037 |
| US-REC-023 | Analyst, Organizer | FEAT-REC-005 | Phase 3 | AC-REC-038 |

---

### US-REC-001 — Lưu sở thích chỗ ngồi
- **As a** Customer, **I want** to save my usual group size, budget and seating priorities, **so that** I don't re-enter them for every event.
- Diễn giải: Khách lưu số người, ngân sách, ưu tiên để lần sau gợi ý dùng ngay.
- AC: **Given** hồ sơ hợp lệ, **When** lưu, **Then** lần gợi ý sau tự điền giá trị (AC-REC-001); **Given** xóa hồ sơ, **Then** lịch sử gợi ý không còn gắn tài khoản (AC-REC-002).
- DoD riêng: kiểm thử xóa hồ sơ ẩn danh hóa log.

### US-REC-002 — Tùy chỉnh mức ưu tiên
- **As a** Customer, **I want** to adjust how much I care about price versus view, **so that** recommendations fit my trade-off.
- Diễn giải: Khách kéo thanh trượt ưu tiên giá/khoảng cách/góc nhìn…; hệ thống tự chuẩn hóa thành tỷ lệ %.
- AC: **Given** thanh trượt (0.5, 0.5, 0.5, 0, 0, 0), **When** áp dụng, **Then** trọng số = (0.334, 0.333, 0.333, 0, 0, 0) (AC-REC-003).

### US-REC-003 — Tạo preset trọng số
- **As an** Analyst, **I want** to create weight presets from offline evaluation, **so that** customers get better defaults, subject to approval.
- Diễn giải: Analyst tạo preset, gửi duyệt; không tự kích hoạt được.
- AC: **Given** preset do Analyst A tạo, **When** A tự kích hoạt, **Then** 403 `REC_PRESET_SELF_ACTIVATION` (AC-REC-005).

### US-REC-004 — Xem danh sách phương án đã xếp hạng
- **As a** Customer, **I want** all valid seat options ranked by my preferences, **so that** I can browse beyond the top suggestions.
- Diễn giải: Khách xem toàn bộ phương án hợp lệ theo thứ tự điểm, phân trang.
- AC: Chỉ ghế `AVAILABLE` (AC-REC-006); thứ tự tất định khi bằng điểm (AC-REC-008).

### US-REC-005 — Nhận 5 phương án tốt nhất cho nhóm
- **As a** Customer buying for 4 people, **I want** the best 5 options of 4 adjacent seats within my budget, **so that** I can choose quickly within the 5-minute hold window.
- Diễn giải: Khách đi nhóm 4 người nhận 5 phương án 4 ghế liền nhau hợp ngân sách.
- AC: ≤ K phương án, sắp xếp giảm dần, đa dạng (AC-REC-009); không có phương án → gợi ý nới ràng buộc (AC-REC-010); phòng chờ bật mà thiếu token → 403 (AC-REC-011).

### US-REC-006 — Xem điểm từng tiêu chí
- **As a** Customer, **I want** to see how each criterion contributes to an option's score, **so that** I understand the ranking.
- Diễn giải: Khách thấy điểm đóng góp của 6 tiêu chí, tổng khớp điểm hiển thị.
- AC: Tổng đóng góp = điểm (AC-REC-012); điểm hiển thị cộng đúng bằng tổng (AC-REC-013).

### US-REC-007 — Hiểu "vì sao ghế này được đề xuất"
- **As a** Customer, **I want** a plain-Vietnamese explanation of why an option is recommended and what I trade off, **so that** I trust the suggestion.
- Diễn giải: Câu giải thích nêu 2 điểm mạnh, 1 đánh đổi, không nhắc tới khách khác.
- AC: AC-REC-014, AC-REC-015.

### US-REC-008 — So sánh phương án
- **As a** Customer, **I want** to compare 2–4 options side by side, **so that** I can decide between close alternatives.
- AC: AC-REC-016, AC-REC-017.

### US-REC-009 — Gợi ý luôn cập nhật
- **As a** Customer, **I want** recommendations to update when seats are taken, **so that** I don't pick an option that's gone.
- Diễn giải: Khi ghế trong phương án bị người khác giữ, phương án biến mất và được thay thế trong vòng 1 giây.
- AC: AC-REC-018, AC-REC-019, AC-REC-020.

### US-REC-010 — Đánh giá hiệu quả gợi ý (Phase 5)
- **As an** Analyst, **I want** aggregated, pseudonymized recommendation logs and offline replay, **so that** I can tune presets without accessing personal data.
- AC: AC-REC-023.

### US-REC-011 — Tắt gợi ý khi quá tải
- **As an** Operator, **I want** to disable or degrade recommendations for a performance during overload, **so that** ticket sales keep working.
- AC: Tắt → 503 `REC_DISABLED`, chọn ghế thủ công vẫn chạy (AC-REC-021); vượt ngân sách thời gian → `degraded=true` (AC-REC-022).

### US-REC-012 — Gợi ý cho khách cần hỗ trợ tiếp cận
- **As a** Customer using a wheelchair, **I want** only accessible options that keep my companion next to me, **so that** I never get an unusable seat.
- Diễn giải: Nhu cầu tiếp cận là ràng buộc cứng; chỉ lưu khi khách đồng ý.
- AC: AC-REC-007.

### US-REC-013 — Duyệt preset cho sự kiện của tổ chức
- **As an** Organizer, **I want** to review and activate presets proposed by analysts, **so that** defaults for my events are controlled.
- AC: AC-REC-005.

### US-REC-014 — Khách vãng lai thử gợi ý
- **As a** Guest, **I want** to try seat recommendations with the default preset, **so that** I can see good options before signing in.
- Diễn giải: Guest dùng preset mặc định, không lưu hồ sơ; giữ ghế cần đăng nhập.
- AC: AC-REC-024.

### US-REC-015 — Hiểu điểm mạnh từng tiêu chí bằng con số thực
- **As a** Customer buying 4 tickets with a 5.000.000đ budget, **I want** the explanation to tell me in metres, degrees and VND why an option fits, **so that** I can judge it without reading scores.
- Diễn giải: Giải thích nêu ngồi liền nhau đủ người, tổng giá, còn dư bao nhiêu so với ngân sách, cách sân khấu bao nhiêu mét, lệch góc bao nhiêu độ, có tạo ghế lẻ không, và một phương án đối chiếu (ví dụ minh họa của đặc tả: B12–B15, 94/100).
- Epic: EP-REC · Dependencies: MOD-06 SSA (đại lượng thực), MOD-17 FRG (đếm ghế lẻ qua SSA).
- AC: **Given** phương án B12–B15 trong dữ liệu minh họa, **When** mở "Vì sao?", **Then** thấy đủ 6 dòng tiêu chí và dòng đối chiếu A12–A15 (AC-REC-025); ngân sách (AC-REC-026); ghế che khuất/không áp dụng (AC-REC-027); phương án đối chiếu vượt ngân sách được ghi rõ (AC-REC-028).
- DoD riêng: property test "mọi số trong câu thuộc breakdown ∪ metrics".

### US-REC-016 — Biết vì sao không có ghế phù hợp
- **As a** Customer, **I want** to know why no option matches my request, **so that** I know which constraint to relax.
- Diễn giải: Khi không có phương án, hệ thống nói rõ do hết ghế liền nhau, vượt ngân sách, hết chỗ tiếp cận hay tier chưa mở, kèm gợi ý nới ràng buộc và kịch bản What-if.
- AC: AC-REC-029 (lý do đúng theo phễu), AC-REC-030 (không lộ thông tin khách khác).

### US-REC-017 — So sánh ưu nhược điểm và khoảng cách thực
- **As a** Customer, **I want** the comparison to show real distance to the stage and pros/cons of each option, **so that** I can decide between close options.
- AC: AC-REC-031.

### US-REC-018 — Đổi mức ưu tiên và tính lại ngay
- **As a** Customer comparing options, **I want** to change my priorities and recompute without losing the options I'm comparing, **so that** I can see how the ranking reacts.
- Diễn giải: Kéo thanh trượt trên màn so sánh, bấm "Tính lại", phương án đang so sánh vẫn ở lại với thứ hạng mới. Guest chỉ đổi preset.
- AC: AC-REC-032, AC-REC-033.

### US-REC-019 — Thử tăng ngân sách
- **As a** Customer, **I want** to see whether 500.000đ more would get me a better option, **so that** I decide if the upgrade is worth it.
- AC: AC-REC-034.

### US-REC-020 — Thử ngồi xa hơn để tiết kiệm
- **As a** Customer on a budget, **I want** to see how much I save by sitting farther away, **so that** I can trade view for price consciously.
- AC: AC-REC-035.

### US-REC-021 — Thử tách nhóm thành hai
- **As a** Customer with a group of 6, **I want** to see options if we split into two groups, **so that** we still get good seats when no 6 adjacent seats remain.
- AC: AC-REC-036.

### US-REC-022 — Thử suất diễn khác
- **As a** Customer flexible on date, **I want** to know whether another performance of the same event has better seats, **so that** I can switch before holding seats.
- Diễn giải: Chỉ thấy tóm tắt (điểm, giá, khu/hàng); muốn chọn phải vào suất đó và qua phòng chờ nếu có.
- AC: AC-REC-037.

### US-REC-023 — Xem nhật ký giải thích đã bút danh hóa
- **As an** Analyst (or Organizer for own events), **I want** to browse pseudonymized explanation logs and no-result reasons, **so that** I can improve presets and spot inventory problems without seeing personal data.
- AC: AC-REC-038.

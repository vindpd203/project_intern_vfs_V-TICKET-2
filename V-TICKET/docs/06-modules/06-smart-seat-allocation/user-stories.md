# User Stories — MOD-06 SSA

> Catalog tổng hợp: [user-story-catalog.md](../../04-requirements/user-story-catalog.md). AC chi tiết (Given/When/Then đầy đủ): [acceptance-criteria.md](acceptance-criteria.md).
> **Epic:** "Gợi ý chỗ ngồi thông minh cho nhóm" (trụ cột Optimization, MOD-06).
> **Definition of Done chung** (áp dụng mọi story, bổ sung cho [definition-of-done.md](../../17-planning/definition-of-done.md)): unit test thư viện ≥ 90% nhánh cho hàm thuần; integration test API với Testcontainers PostgreSQL; AC liên quan pass; OpenAPI cập nhật; không ghi vào `performance_seats`; tài liệu module đồng bộ; trạng thái chỉ chuyển ✅ khi có bằng chứng.

| US | Tiêu đề | Feature | Phase | Dependencies | AC |
|---|---|---|---|---|---|
| US-SSA-001 | Lọc theo ngân sách | FEAT-SSA-001 | Phase 3 | MOD-02 giá hạng vé | AC-SSA-001, 002, 003 |
| US-SSA-002 | Chọn số vé | FEAT-SSA-002 | Phase 3 | MOD-02 policy | AC-SSA-004, 005 |
| US-SSA-003 | Chọn hồ sơ sở thích (Deprecated (ADR-014) → US-SSA-020) | FEAT-SSA-003 | Phase 3 | API-SSA-010 | AC-SSA-006, 007 |
| US-SSA-004 | Ghế cho người khuyết tật | FEAT-SSA-003, 004 | Phase 3 | MOD-03 `seat_type` | AC-SSA-008, 009, 053 |
| US-SSA-005 | Ghế liền nhau cho nhóm | FEAT-SSA-004 | Phase 3 | MOD-03 đoạn hàng | AC-SSA-010, 011 |
| US-SSA-006 | Ưu tiên gần sân khấu | FEAT-SSA-005 | Phase 3 | MOD-03 tọa độ | AC-SSA-012, 013 |
| US-SSA-007 | Ưu tiên góc nhìn chính diện | FEAT-SSA-006 | Phase 3 | MOD-03 | AC-SSA-013, 014 |
| US-SSA-008 | Hiểu vì sao phương án được xếp hạng | FEAT-SSA-007 | Phase 3 | US-SSA-006, 007 | AC-SSA-015, 016 |
| US-SSA-009 | Tái sử dụng hàm điểm | FEAT-SSA-007 | Phase 3 | ADR-009 | AC-SSA-017 |
| US-SSA-010 | Hạn chế ghế lẻ | FEAT-SSA-008 | Phase 3 | — | AC-SSA-018, 019 |
| US-SSA-011 | Nhận danh sách phương án cho nhóm | FEAT-SSA-009 | Phase 3 | US-SSA-001..005 | AC-SSA-003, 020, 021, 022 |
| US-SSA-012 | So sánh phương án trước khi giữ | FEAT-SSA-010 | Phase 3 | MOD-04 hold | AC-SSA-023, 024, 025 |
| US-SSA-013 | Cấu hình trọng số sự kiện | FEAT-SSA-011 | Phase 3 | MOD-02 | AC-SSA-026, 027, 028 |
| US-SSA-014 | Tạm dừng gợi ý khi quá tải | FEAT-SSA-012 | Phase 3 | MOD-14 alert | AC-SSA-030, 031 |
| US-SSA-015 | Đo chất lượng gợi ý | FEAT-SSA-013 | Phase 3 | MOD-04 event | AC-SSA-032, 033, 034 |
| US-SSA-016 | Trọng số mặc định nền tảng | FEAT-SSA-011 | Phase 3 | — | AC-SSA-029 |
| US-SSA-017 | Ngân sách mỗi vé | FEAT-SSA-014 | Phase 3 | Bảng giá theo ghế/khu (MOD-07 lát cắt) | AC-SSA-035 |
| US-SSA-018 | Chọn khu vực và khoảng cách tới sân khấu | FEAT-SSA-014 | Phase 3 | MOD-03 `map_sections`, tỉ lệ mét | AC-SSA-036, 037 |
| US-SSA-019 | Ưu tiên trung tâm, gần lối đi, ngồi cạnh nhau | FEAT-SSA-014 | Phase 3 | US-SSA-011 | AC-SSA-038 |
| US-SSA-020 | Chọn chế độ lựa chọn ghế | FEAT-SSA-015 | Phase 3 | API-SSA-010 | AC-SSA-039, 040, 042 |
| US-SSA-021 | Chế độ gia đình và nhóm đông người | FEAT-SSA-015, 016 | Phase 3 | US-SSA-020 | AC-SSA-041, 044 |
| US-SSA-022 | Chế độ hỗ trợ tiếp cận | FEAT-SSA-015, 003 | Phase 3 | MOD-03 `seat_type` | AC-SSA-041, 053 |
| US-SSA-023 | Ngồi gần nhau khi không còn khối liền | FEAT-SSA-016 | Phase 3 | MOD-03 lối đi | AC-SSA-043, 044 |
| US-SSA-024 | Xem phương án thay thế | FEAT-SSA-017 | Phase 3 | US-SSA-011 | AC-SSA-045, 046 |
| US-SSA-025 | Kiểm tra lại ghế trước khi giữ | FEAT-SSA-018 | Phase 3 | MOD-04 hold | AC-SSA-047, 048, 049 |
| US-SSA-026 | So sánh phương án theo ngân sách | FEAT-SSA-010, 009 | Phase 3 | MOD-18 giải thích | AC-SSA-050, 051 |
| US-SSA-027 | Phân mảnh nhất quán với MOD-17 | FEAT-SSA-008 | Phase 3 | MOD-17 FEAT-FRG-006 | AC-SSA-052 |

---

### US-SSA-001 — Lọc theo ngân sách
- **As a** customer **I want** to enter a total budget for my group **so that** I only see seat options I can afford.
- Diễn giải: Khách nhập tổng ngân sách cho cả nhóm; hệ thống chỉ đưa phương án có tổng giá tham khảo ≤ ngân sách, và nói rõ cần thêm bao nhiêu tiền nếu không có phương án.
- AC: Given ngân sách 3.000.000 VND, k=2, When tìm ghế, Then mọi phương án có tổng ≤ 3.000.000 (AC-SSA-001); Given ngân sách thấp hơn khối rẻ nhất, Then nhận `minBudgetVnd` (AC-SSA-003).

### US-SSA-002 — Chọn số vé
- **As a** customer **I want** to choose how many tickets my group needs (up to the event limit) **so that** every option fits my whole group.
- Diễn giải: Stepper số vé bị giới hạn theo `order.max_tickets` của sự kiện; mọi phương án đúng k ghế.
- AC: Given k=4, Then mọi phương án có 4 ghế (AC-SSA-004); Given k=7 với giới hạn 6, Then 422 (AC-SSA-005).

### US-SSA-003 — Chọn hồ sơ sở thích
- **As a** customer **I want** to pick a preference such as "gần sân khấu" or "tiết kiệm" **so that** the ranking reflects what matters to me.
- Diễn giải: 5 hồ sơ chuẩn ánh xạ sang bộ trọng số; trọng số thực dùng được trả về để minh bạch. Đặc tả v2 thay hồ sơ bằng 8 chế độ — xem US-SSA-020.
- AC: AC-SSA-006, AC-SSA-007.

### US-SSA-004 — Ghế cho người khuyết tật
- **As a** customer using a wheelchair **I want** options that include accessible spaces next to my companions **so that** my group can sit together.
- Diễn giải: a ghế accessible là ràng buộc cứng, không bao giờ bị nới tự động.
- AC: AC-SSA-008, AC-SSA-009.

### US-SSA-005 — Ghế liền nhau cho nhóm
- **As a** customer buying for a group **I want** seats side by side in the same row **so that** we are not separated.
- Diễn giải: không vượt lối đi, không chứa ghế đã giữ/bán/khóa.
- AC: AC-SSA-010, AC-SSA-011.

### US-SSA-006 — Ưu tiên gần sân khấu
- **As a** customer **I want** closer seats to rank higher **so that** I can see performers clearly.
- AC: AC-SSA-012, AC-SSA-013.

### US-SSA-007 — Ưu tiên góc nhìn chính diện
- **As a** customer **I want** seats facing the stage to rank higher than side seats **so that** my view is not angled.
- AC: AC-SSA-013, AC-SSA-014.

### US-SSA-008 — Hiểu vì sao phương án được xếp hạng
- **As a** customer **I want** to see the score breakdown of each option **so that** I trust the suggestion.
- Diễn giải: 6 thành phần + trọng số; kết quả tái lập được.
- AC: AC-SSA-015, AC-SSA-016.

### US-SSA-009 — Tái sử dụng hàm điểm
- **As a** developer of MOD-15/MOD-18 **I want** to call the same `scoreBlock` function **so that** group satisfaction and explanations are consistent with SSA rankings.
- Diễn giải: một định nghĩa hàm điểm cho toàn hệ thống; REC chỉ thêm hồ sơ cá nhân và giải thích.
- AC: AC-SSA-017.

### US-SSA-010 — Hạn chế ghế lẻ
- **As an** organizer **I want** suggestions to avoid leaving single isolated seats **so that** fewer seats remain unsold.
- AC: AC-SSA-018, AC-SSA-019.

### US-SSA-011 — Nhận danh sách phương án cho nhóm
- **As a** customer **I want** the top 3 seat options for my group within a fraction of a second **so that** I can book quickly during a busy sale.
- Diễn giải: tách nhóm chỉ khi khách cho phép và không còn khối liền; khi không có kết quả, hệ thống gợi ý nới điều kiện.
- AC: AC-SSA-003, AC-SSA-020, AC-SSA-021, AC-SSA-022.

### US-SSA-012 — So sánh phương án trước khi giữ
- **As a** customer **I want** to compare 2–3 options side by side and see if they are still available **so that** I hold the right seats without surprises.
- AC: AC-SSA-023, AC-SSA-024, AC-SSA-025.

### US-SSA-013 — Cấu hình trọng số sự kiện
- **As an** organizer **I want** to adjust scoring weights and preview their effect **so that** suggestions match my event type.
- AC: AC-SSA-026, AC-SSA-027, AC-SSA-028.

### US-SSA-014 — Tạm dừng gợi ý khi quá tải
- **As an** operator **I want** to switch off suggestions for a performance **so that** core seat holding stays fast during overload.
- AC: AC-SSA-030, AC-SSA-031.

### US-SSA-015 — Đo chất lượng gợi ý
- **As an** analyst **I want** anonymized suggestion logs and metrics **so that** I can evaluate the algorithm without seeing personal data.
- AC: AC-SSA-032, AC-SSA-033, AC-SSA-034.

### US-SSA-016 — Trọng số mặc định nền tảng
- **As a** super admin **I want** to set platform default weights **so that** new events get sensible suggestions without configuration.
- AC: AC-SSA-029.

### US-SSA-017 — Ngân sách mỗi vé
- **As a** customer splitting the cost with friends **I want** to set a maximum price per ticket **so that** no seat in the option costs more than each person agreed to pay.
- Diễn giải: lọc cứng trên từng ghế, dùng được cùng ngân sách tổng; không có kết quả thì biết giá mỗi vé tối thiểu cần có.
- AC: AC-SSA-035.

### US-SSA-018 — Chọn khu vực và khoảng cách tới sân khấu
- **As a** customer **I want** to limit suggestions to the sections I like and to a maximum distance from the stage **so that** I never get an option in an area I would not buy.
- AC: AC-SSA-036, AC-SSA-037.

### US-SSA-019 — Ưu tiên trung tâm, gần lối đi, ngồi cạnh nhau
- **As a** customer **I want** to say I prefer central seats, seats near the aisle, or sitting together **so that** the ranking reflects these soft wishes without excluding other options.
- Diễn giải: cờ chỉ thay đổi trọng số; "ngồi cạnh nhau" tắt đi thì khối tách được cạnh tranh với khối liền.
- AC: AC-SSA-038.

### US-SSA-020 — Chọn chế độ lựa chọn ghế
- **As a** customer **I want** to choose a mode such as Best Available, Cheapest, Best View or Closest to Stage **so that** the system optimizes for what I care about most.
- Diễn giải: 8 chế độ theo đặc tả v2 mục 6.2; Organizer có thể tắt chế độ (trừ Best Available và Balanced).
- AC: AC-SSA-039, AC-SSA-040, AC-SSA-042.

### US-SSA-021 — Chế độ gia đình và nhóm đông người
- **As a** parent buying for my family **I want** seats that are always together with a clear view **so that** children are not separated or seated behind a pillar; **as a** group organizer **I want** a compact block across up to three rows when one row is not enough.
- AC: AC-SSA-041, AC-SSA-044.

### US-SSA-022 — Chế độ hỗ trợ tiếp cận
- **As a** customer with a wheelchair or limited mobility **I want** a dedicated mode that only returns options with suitable seats and companions next to me **so that** I do not have to check the map myself.
- AC: AC-SSA-041, AC-SSA-053.

### US-SSA-023 — Ngồi gần nhau khi không còn khối liền
- **As a** customer **I want** options in the same row across an aisle, or in adjacent rows, when no full block is left **so that** my group still sits close together.
- AC: AC-SSA-043, AC-SSA-044.

### US-SSA-024 — Xem phương án thay thế
- **As a** customer **I want** to ask for other options (cheaper, closer, another section) **so that** I can explore without re-entering my needs.
- AC: AC-SSA-045, AC-SSA-046.

### US-SSA-025 — Kiểm tra lại ghế trước khi giữ
- **As a** customer **I want** the system to re-check my chosen option right before holding it and offer a replacement if seats are gone **so that** I am not surprised by a failed hold.
- Diễn giải: kiểm tra lại không thay thế kiểm tra nguyên tử của MOD-04; hold vẫn có thể thất bại trong trường hợp tranh chấp sát nút.
- AC: AC-SSA-047, AC-SSA-048, AC-SSA-049.

### US-SSA-026 — So sánh phương án theo ngân sách
- **As a** customer with a budget of 5.000.000đ for 4 tickets **I want** to see options A, B, C with total price, price per ticket, money left and a score out of 100, plus a short explanation **so that** I can trade seat quality against cost myself.
- Diễn giải: ví dụ đặc tả v2 mục 6.4; điểm trong ví dụ là minh họa; câu giải thích do MOD-18 sinh từ mã lý do của SSA.
- AC: AC-SSA-050, AC-SSA-051.

### US-SSA-027 — Phân mảnh nhất quán với MOD-17
- **As an** organizer **I want** seat suggestions to evaluate fragmentation the same way as the fragmentation dashboard **so that** the two modules never disagree about which options leave orphan seats.
- AC: AC-SSA-052.

# User Stories — MOD-17 FRG

> Epic: **EP-FRG "Giảm ghế lẻ, tăng lấp đầy"** (trụ cột Optimization). Danh mục chung: [user-story-catalog.md](../../04-requirements/user-story-catalog.md).
> DoD chung: [definition-of-done.md](../../17-planning/definition-of-done.md) + DoD riêng từng story bên dưới. Mọi story: ⬜ Not Started.

## Tổng quan

| US | Role | Feature | Phase | AC |
|---|---|---|---|---|
| US-FRG-001 | Analyst | FEAT-FRG-001 | Phase 3 | AC-FRG-001, AC-FRG-002 |
| US-FRG-002 | Organizer | FEAT-FRG-002 | Phase 3 | AC-FRG-004, AC-FRG-005, AC-FRG-006 |
| US-FRG-003 | Analyst | FEAT-FRG-003 | Phase 3 | AC-FRG-007, AC-FRG-008 |
| US-FRG-004 | Organizer | FEAT-FRG-004 | Phase 3 | AC-FRG-009, AC-FRG-010 |
| US-FRG-005 | Organizer / Accountant | FEAT-FRG-005 | Phase 3 | AC-FRG-011, AC-FRG-012 |
| US-FRG-006 | Analyst | FEAT-FRG-006 | Phase 3 | AC-FRG-013, AC-FRG-014, AC-FRG-015 |
| US-FRG-007 | Operator | FEAT-FRG-007 | Phase 3 | AC-FRG-016, AC-FRG-017 |
| US-FRG-008 | Organizer | FEAT-FRG-008 | Phase 3 | AC-FRG-018, AC-FRG-019 |
| US-FRG-009 | Organizer | FEAT-FRG-001, 002, 007 | Phase 3 | AC-FRG-022 |
| US-FRG-010 | Analyst | FEAT-FRG-005 | Phase 3 | AC-FRG-012, AC-FRG-020 |
| US-FRG-011 | Operator | FEAT-FRG-001 | Phase 3 | AC-FRG-003, AC-FRG-021 |
| US-FRG-012 | Organizer | FEAT-FRG-009 | Phase 3 | AC-FRG-025, AC-FRG-030 |
| US-FRG-013 | Operator | FEAT-FRG-010 | Phase 3 | AC-FRG-032, AC-FRG-033 |
| US-FRG-014 | Organizer | FEAT-FRG-006, FEAT-FRG-011 | Phase 3 | AC-FRG-027, AC-FRG-028, AC-FRG-034, AC-FRG-035 |
| US-FRG-015 | Analyst | FEAT-FRG-012 | Phase 3 | AC-FRG-036, AC-FRG-037 |
| US-FRG-016 | Organizer | FEAT-FRG-003 | Phase 3 (mô hình MOD-11: Phase 5) | AC-FRG-026 |
| US-FRG-017 | Operator | FEAT-FRG-001, FEAT-FRG-002, FEAT-FRG-007 | Phase 3 | AC-FRG-023, AC-FRG-024, AC-FRG-029, AC-FRG-031 |

---

### US-FRG-001 — Xem cụm ghế trống theo khu và hàng
- **As an** Analyst, **I want** a consistent snapshot of empty seat segments per row for a performance, **so that** I can measure how fragmented the inventory is.
- Diễn giải: Analyst cần một ảnh chụp nhất quán các cụm ghế trống liền nhau theo từng hàng (cắt tại lối đi) để đo mức phân mảnh và so sánh thuật toán SSA/GSO.
- Dependencies: MAP (adjacency), BKG (đọc tồn kho).
- AC: **Given** hàng A có 10 ghế, ghế 4 và 7 đã bán, lối đi sau ghế 5, **When** snapshot chạy, **Then** segments là [1–3], [5], [6], [8–10] (AC-FRG-001).
- DoD riêng: property test so với brute force trên 10.000 hàng ngẫu nhiên; không có quyền ghi bảng BKG.

### US-FRG-002 — Thấy danh sách ghế lẻ
- **As an** Organizer, **I want** to see which seats are orphan seats and why, **so that** I can decide whether to promote them.
- Diễn giải: BTC xem ghế đơn bị kẹp giữa ghế đã bán/lối đi, kèm lý do biên, để quyết định khuyến mãi.
- AC: **Given** ghế B5 trống, B4 `SOLD`, B6 là lối đi, **When** xem SCR-FRG-001, **Then** B5 có trong danh sách orphan với biên `SOLD|AISLE` (AC-FRG-004).
- DoD riêng: hiển thị `orphanRate` với mẫu số rõ ràng; ghế box 1 chỗ không bị tính.

### US-FRG-003 — Phân tích phân bố quy mô nhóm
- **As an** Analyst, **I want** the distribution of tickets per order (1–6), **so that** forecasts reflect how customers actually buy.
- Diễn giải: Analyst xem tỷ lệ đơn 1, 2, …, 6 vé và độ tin cậy của ước lượng.
- AC: **Given** 150 đơn `PAID`, **When** xem phân bố, **Then** thấy nhãn `LOW_CONFIDENCE` và `source=BLENDED` (AC-FRG-008).
- DoD riêng: không trả bất kỳ định danh đơn/khách nào.

### US-FRG-004 — Biết cụm nào khó bán
- **As an** Organizer, **I want** a sellability forecast per segment, **so that** I know which empty seats are likely to remain unsold.
- Diễn giải: BTC biết khả năng bán (dự báo) của từng cụm để ưu tiên hành động.
- AC: **Given** không có đơn 1 vé nào (p₁ = 0), **When** dự báo, **Then** orphan có số ghế kỳ vọng bán = 0 và risk = 1 (AC-FRG-010).
- DoD riêng: nhãn "Dự báo" + `confidence` luôn hiển thị.

### US-FRG-005 — Ước tính doanh thu có nguy cơ mất
- **As an** Organizer (or Accountant), **I want** the expected lost revenue in VND by section and tier, **so that** I can weigh the cost of fragmentation.
- Diễn giải: BTC/Kế toán xem số tiền kỳ vọng mất do phân mảnh, theo VND nguyên.
- AC: **Given** forecast có ELR, **When** Accountant mở báo cáo, **Then** chỉ thấy tổng tiền theo section/tier, không thấy danh sách ghế (AC-FRG-012).
- DoD riêng: tiền BIGINT, làm tròn xuống, có `priceAsOf`.

### US-FRG-006 — What-if tác động của một lượt đặt
- **As an** Analyst, **I want** to evaluate how a candidate hold changes fragmentation, **so that** I can tune the Fragmentation weight of Smart Seat Allocation.
- Diễn giải: Analyst chọn thử một tập ghế và xem lượt đặt đó tạo bao nhiêu ghế lẻ mới, ΔU, Δ doanh thu kỳ vọng.
- AC: **Given** hàng trống 5 ghế, **When** đánh giá ứng viên 4 ghế đầu, **Then** `orphanPiecesCreated = 1` và `fragmentationCriterion = 0.5` (AC-FRG-013).
- DoD riêng: hàm thuần, tất định, benchmark theo [benchmark-plan.md](benchmark-plan.md).

### US-FRG-007 — Heatmap rủi ro trong Operations Center
- **As an** Operator, **I want** a risk heatmap layer on the live seat map, **so that** I can spot areas likely to stay empty after closing a section.
- Diễn giải: Vận hành viên bật lớp heatmap rủi ro trên sơ đồ, tự cập nhật khi có snapshot mới.
- AC: **Given** đang xem heatmap, **When** snapshot mới hoàn tất, **Then** lớp được cập nhật mà không cần tải lại trang (AC-FRG-017).

### US-FRG-008 — Nhận và xử lý đề xuất
- **As an** Organizer, **I want** actionable, explainable recommendations (e.g. discount orphan seats), **so that** I can recover revenue without the system changing prices on its own.
- Diễn giải: BTC nhận đề xuất kèm lý do, chấp nhận thì được dẫn sang module Giá để tự áp dụng.
- AC: **Given** đề xuất `ORPHAN_DISCOUNT`, **When** chấp nhận, **Then** giá ghế không đổi cho tới khi điều chỉnh giá được tạo và duyệt ở MOD-07 PRC (AC-FRG-018).

### US-FRG-009 — Cấu hình ngưỡng phân mảnh cho sự kiện
- **As an** Organizer, **I want** to set orphan length and risk thresholds for my event, **so that** analysis matches my venue and audience.
- Diễn giải: BTC chỉnh `k_min`, ngưỡng rủi ro, `held_as_taken` cho sự kiện của mình.
- AC: **Given** đổi `k_min` từ 2 thành 3, **When** xem snapshot cũ, **Then** số liệu cũ không đổi; snapshot kế tiếp ghi `policy_version` mới (AC-FRG-022).

### US-FRG-010 — Xuất báo cáo phân mảnh
- **As an** Analyst, **I want** to export snapshot metrics as CSV, **so that** I can compare allocation algorithms offline.
- Diễn giải: Analyst xuất CSV chỉ chứa dữ liệu tổng hợp để phân tích ngoài hệ thống.
- AC: **Given** Customer gọi API export, **Then** nhận 403 (AC-FRG-020); **Given** Accountant xuất, **Then** file chỉ có cột tiền tổng hợp (AC-FRG-012).

### US-FRG-011 — Phân tích ngay sau sự cố đóng khu ghế
- **As an** Operator, **I want** to trigger a snapshot on demand after blocking a section, **so that** I immediately see the new fragmentation, while nobody can alter past snapshots.
- Diễn giải: Sau khi BKG khóa một khu do sự cố, Operator chạy phân tích ngay; snapshot cũ vẫn giữ nguyên làm bằng chứng.
- AC: **Given** hai yêu cầu đồng thời, **Then** chỉ một snapshot được tạo (AC-FRG-003); **Given** Super Admin gọi sửa snapshot, **Then** không có thao tác nào được phép (AC-FRG-021).

### US-FRG-012 — Biết còn phục vụ được nhóm mấy người
- **As an** Organizer, **I want** to see how many groups of 2, 3, 4, 5 and 6 people can still be seated together, **so that** I know whether "100 empty seats" can actually be sold to families and friend groups.
- Diễn giải: BTC xem số nhóm 2–6 người còn xếp được liền nhau theo toàn suất và từng khu vực; nhận ra tình huống còn nhiều ghế trống nhưng toàn ghế đơn.
- Dependencies: FEAT-FRG-001 (segments), EVT (`order.max_tickets`).
- AC: **Given** 100 ghế trống đều là ghế đơn, **When** mở tab "Khu vực & nhóm", **Then** `singleSeatRatio = 1` và năng lực nhóm 2–6 đều bằng 0 (AC-FRG-025); **Given** các cụm [4], [2], [2], **Then** nhóm 2: 4, nhóm 3: 1, nhóm 4: 1, nhóm 5–6: 0 (AC-FRG-030).
- DoD riêng: chú thích "cận trên, các cỡ nhóm không cộng dồn"; số liệu khớp hàm thư viện dùng chung với SSA.

### US-FRG-013 — Nhận cảnh báo khu vực sắp vụn
- **As an** Operator, **I want** to be alerted when a zone becomes highly fragmented for several consecutive snapshots, **so that** I can act (re-weight allocation, run a batch optimization) before only single seats remain.
- Diễn giải: Vận hành viên nhận cảnh báo (in-app/email qua Notification Center) khi một khu vực có nguy cơ phân mảnh cao kéo dài, xác nhận đã xem và theo dõi tới khi tự đóng.
- Dependencies: FEAT-FRG-001, 004, 009; MOD-14 Notification Center.
- AC: **Given** khu vực B đạt HIGH ở 2 snapshot liên tiếp, **Then** đúng một cảnh báo `OPEN` và một sự kiện `fragmentation.alert.raised` (AC-FRG-032); **Given** cảnh báo đã xác nhận, **When** snapshot mới cho thấy chỉ số dưới ngưỡng − biên, **Then** cảnh báo `RESOLVED` (AC-FRG-033).
- DoD riêng: không có cảnh báo trùng khi xử lý song song; thông báo không chứa PII.

### US-FRG-014 — Ưu tiên phương án giữ chỗ cho nhóm sau
- **As an** Organizer, **I want** seat suggestions to prefer, among equally good options, the one that leaves room for another group, **so that** my event can still sell to groups later.
- Diễn giải: Với ví dụ đặc tả (hàng 8 ghế trống, khách mua 4), hệ thống ưu tiên ghế 1–4 thay vì 3–6 vì còn lại một cụm 4 ghế; khách chọn tay 3–6 được gợi ý vị trí thay thế 1–4 nhưng vẫn có quyền giữ lựa chọn của mình.
- Dependencies: MOD-06 SSA (ngưỡng chất lượng ε), MOD-18 REC (hiển thị giải thích).
- AC: **Given** hàng 8 ghế trống, **When** so sánh A (3–6) và B (1–4), **Then** A: 2 cụm, dài nhất 2, không phục vụ thêm nhóm 4; B: 1 cụm, dài nhất 4, phục vụ được (AC-FRG-027); **Given** SSA đánh giá A, B tương đương, **Then** B được ưu tiên (AC-FRG-028); **Given** khách chọn A, **Then** B xuất hiện trong danh sách thay thế, không có hold nào được tạo (AC-FRG-034).
- DoD riêng: FRG không đảo thứ hạng chất lượng của SSA; phương án thay thế không đắt hơn, không khác hạng.

### US-FRG-015 — Đo hiệu quả trước và sau tối ưu
- **As an** Analyst, **I want** to compare fragmentation metrics before and after a global optimization batch or a bulk reallocation, **so that** I can prove (or disprove) that the optimization helped.
- Diễn giải: Analyst chọn cặp snapshot `PRE_CHANGE`/`POST_CHANGE` của một lô GSO hoặc phương án RCV và xem chênh lệch số cụm, ghế lẻ, năng lực nhóm, doanh thu kỳ vọng mất.
- Dependencies: MOD-15 GSO (`allocation.batch.completed`), MOD-12 RCV (`recovery.plan.executed`), MOD-19 TWN (mô phỏng, Phase 5).
- AC: **Given** cặp snapshot của lô GSO, **When** mở SCR-FRG-009, **Then** thấy before/after/delta tổng và theo khu vực (AC-FRG-036); **Given** lô GSO hoàn tất khi đang có snapshot chạy, **Then** snapshot `POST_CHANGE` được tạo sau đó và gắn `context_ref` của lô (AC-FRG-037).
- DoD riêng: kết quả tái lập được từ hai snapshot bất biến; chỉ số dự báo mang nhãn "Dự báo".

### US-FRG-016 — Dự báo nhu cầu theo nhóm
- **As an** Organizer, **I want** a forecast of how many groups of each size are still expected before sales close, **so that** I can see which group sizes will run out of contiguous seats.
- Diễn giải: BTC xem số nhóm 1–6 người kỳ vọng còn mua và so với năng lực phục vụ hiện có để biết cỡ nhóm nào sắp thiếu chỗ.
- Dependencies: FEAT-FRG-003, FEAT-FRG-009; MOD-11 (dự báo nhu cầu, Phase 5).
- AC: **Given** chưa có mô hình MOD-11 ở `PRODUCTION`, **When** xem dự báo, **Then** `source = STATISTICAL` (hoặc `ASSUMED` khi chưa bán vé nào) và nhãn "Dự báo" (AC-FRG-026).
- DoD riêng: không chứa định danh đơn/khách; hiển thị nguồn dự báo.

### US-FRG-017 — Xem phân mảnh theo khu vực và hàng bị chia
- **As an** Operator, **I want** per-zone fragmentation metrics, the list of split rows and a heatmap by metric, **so that** I can locate exactly where inventory is breaking up.
- Diễn giải: Vận hành viên xem bảng khu vực (số cụm, kích thước TB, ghế đơn, chỉ số phân mảnh), danh sách hàng bị chia nhỏ, và đổi lớp bản đồ nhiệt giữa rủi ro, ghế lẻ, chỉ số khu vực.
- Dependencies: FEAT-FRG-001, 002, 007; MOD-03 (render).
- AC: **Given** hàng `..S...S..`, **Then** hàng được đánh dấu bị chia với 3 cụm, dài nhất 3 (AC-FRG-023); **Given** 2 section, **Then** tổng theo khu vực khớp tổng toàn suất (AC-FRG-024); **Given** chọn `metric = ORPHAN`, **Then** chỉ ghế lẻ được tô (AC-FRG-029); **Given** hàng có ghế `PAYMENT_PENDING`, `RECOVERY_HOLD`, `MAINTENANCE`, `RESERVED`, **Then** các ghế đó là biên, không tính ghế trống (AC-FRG-031).

# Features — MOD-07 Dynamic Pricing Engine (PRC)

> `FEAT-PRC-NNN` ↔ `FR-PRC-NNN` cùng số ([functional-requirements.md](../../04-requirements/functional-requirements.md)).
> Tất cả: **Implementation Status = ⬜ Not Started (Planned)**.
> Thuật ngữ: **list price** = giá niêm yết của một ghế sau khi phân giải độ chi tiết (hạng → khu → hàng → ghế), đợt mở bán, biến thể (thành viên/nhóm/Early Bird), chính sách động và kẹp trần/sàn; **discount** = giảm từ voucher/khuyến mãi; tổng đơn = Σ list price − Σ discount + Σ fee (INV-010; fee do MOD-08 PAY tính theo `fee_policies`, PRC chỉ hiển thị trong báo giá).
> **Tách khuyến mãi (ADR-014, [spec-v2-mapping §5](../../04-requirements/spec-v2-mapping.md#5-khuyến-mãi-tách-quản-lý-và-áp-dụng)):** cấu hình chương trình khuyến mãi/mã giảm giá (tạo, loại giảm, giới hạn lượt/ngân sách, điều kiện kết hợp, thống kê) thuộc MOD-02 EVT §2.7 Promotion Management (`promotions`, `vouchers`). PRC giữ phần **áp dụng**: kiểm tra điều kiện, tính giảm vào báo giá, ghi nhận lượt dùng (`voucher_redemptions`) và phát `pricing.voucher.redeemed`.

## Ánh xạ đặc tả v2

Nguồn: [product-specification-v2.md](../../04-requirements/product-specification-v2.md) mục M07 (7.1–7.4), 29 bullet. Mỗi bullet xuất hiện đúng một lần.

| Mục | Bullet đặc tả | FEAT | Bao phủ |
|---|---|---|---|
| 7.1 | Thiết lập giá gốc | FEAT-PRC-001 | Đã có |
| 7.1 | Giá theo khu vực | FEAT-PRC-015 | Mới |
| 7.1 | Giá theo hàng ghế | FEAT-PRC-015 | Mới |
| 7.1 | Giá theo từng ghế | FEAT-PRC-015 | Mới |
| 7.1 | Giá theo suất diễn | FEAT-PRC-001 | Mở rộng (bảng giá theo từng suất, sao chép giữa các suất) |
| 7.1 | Giá theo đợt mở bán | FEAT-PRC-016 | Mới |
| 7.1 | Giá thành viên | FEAT-PRC-012 | Mở rộng (đổi từ "khuyến mãi thành viên" sang biến thể giá công khai) |
| 7.1 | Giá nhóm | FEAT-PRC-009 | Mở rộng (đổi từ "giảm giá nhóm" sang biến thể giá nhóm) |
| 7.1 | Giá Early Bird | FEAT-PRC-011 | Mở rộng (đổi sang biến thể giá có hạn ngày/số lượng) |
| 7.1 | Giá trần và giá sàn | FEAT-PRC-005 | Mở rộng (duyệt qua engine phê duyệt MOD-01) |
| 7.2 | Điều chỉnh giá theo tỷ lệ lấp đầy | FEAT-PRC-004 | Mở rộng |
| 7.2 | Điều chỉnh giá theo tốc độ bán | FEAT-PRC-002 | Mở rộng (cấu hình chuyển sang `pricing_policies`) |
| 7.2 | Điều chỉnh giá theo số ghế còn lại | FEAT-PRC-004 | Mở rộng |
| 7.2 | Điều chỉnh giá theo thời gian tới sự kiện | FEAT-PRC-003 | Mở rộng |
| 7.2 | Điều chỉnh giá theo nhu cầu từng khu vực | FEAT-PRC-018 | Mới |
| 7.2 | Giảm giá khu vực bán chậm | FEAT-PRC-019 | Mới |
| 7.2 | Thiết lập giới hạn mức tăng giá | FEAT-PRC-017 | Mới |
| 7.2 | Cấu hình khoảng thời gian giữa hai lần thay đổi | FEAT-PRC-017 | Mới |
| 7.3 | Khóa giá trong thời gian giữ ghế hợp lệ | FEAT-PRC-006 | Đã có |
| 7.3 | Không thay đổi giá đơn hàng đã xác nhận | FEAT-PRC-020 | Mới |
| 7.3 | Lưu ảnh chụp thông tin giá tại thời điểm mua | FEAT-PRC-020 | Mới |
| 7.3 | Hiển thị chi tiết phí trước thanh toán | FEAT-PRC-021 | Mới |
| 7.3 | Lưu lý do thay đổi giá | FEAT-PRC-007 | Mở rộng |
| 7.4 | Lịch sử biến động giá | FEAT-PRC-007 | Đã có |
| 7.4 | So sánh hiệu quả các chính sách | FEAT-PRC-022 | Mới |
| 7.4 | Dự báo doanh thu | FEAT-PRC-023 | Mới |
| 7.4 | Mô phỏng thay đổi giá | FEAT-PRC-024 | Mới |
| 7.4 | Đánh giá tỷ lệ chuyển đổi theo giá | FEAT-PRC-025 | Mới |
| 7.4 | Phê duyệt chính sách giá trước khi áp dụng | FEAT-PRC-026 | Mới |

Tổng: 3 `Đã có`, 10 `Mở rộng`, 16 `Mới`, 0 `Thuộc module khác`. Mục V của đặc tả ("Phê duyệt thay đổi chính sách giá") dùng engine phê duyệt chung của MOD-01, phía PRC là FEAT-PRC-026. Luồng liên module: WF05 (WF-GEN-005), WF12 (WF-GEN-012), WF27 (WF-GEN-027) — xem [workflows.md](workflows.md).

### Phần khuyến mãi chuyển sang MOD-02 (không thuộc mục 7 của đặc tả)

| FEAT PRC (bản trước) | Xử lý |
|---|---|
| FEAT-PRC-008 Voucher | Thu hẹp: chỉ còn **áp dụng voucher/khuyến mãi** (kiểm tra, tính giảm, redemption). Tạo khuyến mãi, phát mã, duyệt, đình chỉ, báo cáo: `Deprecated (ADR-014) → MOD-02 §2.7 Promotion Management` |
| FEAT-PRC-009 Giảm giá nhóm | Cấu hình "khuyến mãi theo nhóm" → MOD-02 §2.7; FEAT giữ số, đổi nghĩa thành **Giá nhóm** (7.1) |
| FEAT-PRC-010 Flash Sale | `Deprecated (ADR-014) → MOD-02 §2.7 Promotion Management` (khuyến mãi có khung giờ và giới hạn lượt) |
| FEAT-PRC-011 Early Bird | Đổi nghĩa thành **Giá Early Bird** (biến thể giá, 7.1) |
| FEAT-PRC-012 Khuyến mãi thành viên | Cấu hình "khuyến mãi theo thành viên" → MOD-02 §2.7; FEAT giữ số, đổi nghĩa thành **Giá thành viên** (7.1) |
| FEAT-PRC-013 Xử lý xung đột ưu đãi | Cấu hình điều kiện kết hợp → MOD-02 §2.7; PRC giữ phần **thực thi** luật kết hợp khi áp dụng |
| FEAT-PRC-014 Tìm tổ hợp ưu đãi | Giữ nguyên ở PRC (phần áp dụng) |

## Tổng quan

| FEAT | Tên | Actor chính | Phase | UC | US | AC |
|---|---|---|---|---|---|---|
| FEAT-PRC-001 | Quản lý bảng giá (giá gốc, theo suất diễn) | Organizer | Phase 4 (lát cắt Phase 2) | UC-PRC-001, UC-PRC-013 | US-PRC-001, US-PRC-034 | AC-PRC-001, AC-PRC-002, AC-PRC-056 |
| FEAT-PRC-002 | Định giá theo tốc độ bán (nhu cầu) | Organizer, System, Operator | Phase 4 | UC-PRC-002, UC-PRC-010, UC-PRC-012, UC-PRC-014 | US-PRC-002, US-PRC-016 | AC-PRC-003, AC-PRC-004, AC-PRC-028 |
| FEAT-PRC-003 | Định giá theo thời gian tới sự kiện | Organizer, System | Phase 4 | UC-PRC-002, UC-PRC-012, UC-PRC-014 | US-PRC-003, US-PRC-023 | AC-PRC-005, AC-PRC-006, AC-PRC-045 |
| FEAT-PRC-004 | Định giá theo tỷ lệ lấp đầy và số ghế còn lại | Organizer, System | Phase 4 | UC-PRC-002, UC-PRC-012, UC-PRC-014 | US-PRC-004, US-PRC-022 | AC-PRC-007, AC-PRC-044 |
| FEAT-PRC-005 | Giá trần và giá sàn | Organizer, Accountant | Phase 4 | UC-PRC-001, UC-PRC-003, UC-PRC-015 | US-PRC-005 | AC-PRC-008, AC-PRC-009, AC-PRC-032 |
| FEAT-PRC-006 | Khóa giá | Customer, System (BKG) | Phase 4 (lát cắt Phase 2) | UC-PRC-004 | US-PRC-006 | AC-PRC-010, AC-PRC-011, AC-PRC-012, AC-PRC-030 |
| FEAT-PRC-007 | Lịch sử giá và lý do thay đổi | Customer, Organizer, Accountant, Analyst | Phase 4 | UC-PRC-005 | US-PRC-007, US-PRC-017, US-PRC-028 | AC-PRC-013, AC-PRC-014, AC-PRC-051 |
| FEAT-PRC-008 | Áp dụng voucher và khuyến mãi (phần cấu hình: Deprecated → MOD-02) | Customer, System | Phase 4 (lát cắt Phase 2: voucher cơ bản) | UC-PRC-008, UC-PRC-009 | US-PRC-008, US-PRC-009 | AC-PRC-015, AC-PRC-016, AC-PRC-017, AC-PRC-018 |
| FEAT-PRC-009 | Giá nhóm | Organizer, Customer | Phase 4 | UC-PRC-013, UC-PRC-004 | US-PRC-010 | AC-PRC-036 |
| FEAT-PRC-010 | Flash Sale — Deprecated (ADR-014) → MOD-02 §2.7 Promotion Management | — | — | — | US-PRC-011 | AC-PRC-019 |
| FEAT-PRC-011 | Giá Early Bird | Organizer, Customer | Phase 4 | UC-PRC-013, UC-PRC-004 | US-PRC-012 | AC-PRC-020, AC-PRC-037 |
| FEAT-PRC-012 | Giá thành viên | Organizer, Customer | Phase 4 | UC-PRC-013, UC-PRC-004 | US-PRC-013 | AC-PRC-021, AC-PRC-038 |
| FEAT-PRC-013 | Thực thi luật kết hợp ưu đãi | System | Phase 4 | UC-PRC-008 | US-PRC-014 | AC-PRC-022, AC-PRC-023, AC-PRC-024 |
| FEAT-PRC-014 | Tìm tổ hợp ưu đãi phù hợp | Customer, System | Phase 4 | UC-PRC-008 | US-PRC-015 | AC-PRC-025, AC-PRC-026, AC-PRC-027 |
| FEAT-PRC-015 | Giá theo khu vực, hàng ghế và từng ghế | Organizer | Phase 4 (lát cắt Phase 2: giá theo khu) | UC-PRC-013 | US-PRC-019 | AC-PRC-033, AC-PRC-034 |
| FEAT-PRC-016 | Giá theo đợt mở bán | Organizer, System | Phase 4 | UC-PRC-013, UC-PRC-004 | US-PRC-020 | AC-PRC-035 |
| FEAT-PRC-017 | Chính sách định giá động (giới hạn tăng giá, khoảng cách thay đổi) | Organizer, System | Phase 4 | UC-PRC-014, UC-PRC-012 | US-PRC-021 | AC-PRC-042, AC-PRC-043 |
| FEAT-PRC-018 | Điều chỉnh giá theo nhu cầu từng khu vực | Organizer, System | Phase 4 | UC-PRC-014, UC-PRC-012 | US-PRC-024 | AC-PRC-046 |
| FEAT-PRC-019 | Giảm giá khu vực bán chậm | Organizer, System | Phase 4 | UC-PRC-014, UC-PRC-012 | US-PRC-025 | AC-PRC-047 |
| FEAT-PRC-020 | Ảnh chụp giá và bảo vệ giá đơn đã xác nhận | System (BKG), Customer, Accountant | Phase 4 (lát cắt Phase 2) | UC-PRC-017 | US-PRC-026 | AC-PRC-048, AC-PRC-049, AC-PRC-057 |
| FEAT-PRC-021 | Chi tiết giá và phí trước thanh toán | Customer | Phase 4 (lát cắt Phase 2: tạm tính, phí, tổng) | UC-PRC-016 | US-PRC-027 | AC-PRC-050 |
| FEAT-PRC-022 | So sánh hiệu quả chính sách giá | Analyst, Organizer | Phase 4 | UC-PRC-018 | US-PRC-029 | AC-PRC-052 |
| FEAT-PRC-023 | Dự báo doanh thu | Organizer, Accountant, Analyst | Phase 4 (cần MOD-11, Phase 5 — xem FEAT) | UC-PRC-019 | US-PRC-030 | AC-PRC-053 |
| FEAT-PRC-024 | Mô phỏng thay đổi giá | Organizer, Analyst | Phase 4 | UC-PRC-019 | US-PRC-031 | AC-PRC-054 |
| FEAT-PRC-025 | Tỷ lệ chuyển đổi theo giá | Analyst, Organizer | Phase 4 | UC-PRC-018 | US-PRC-032 | AC-PRC-055, AC-PRC-057 |
| FEAT-PRC-026 | Phê duyệt chính sách giá trước khi áp dụng | Organizer, Accountant, System | Phase 4 | UC-PRC-014, UC-PRC-015 | US-PRC-033 | AC-PRC-039, AC-PRC-040, AC-PRC-041 |

---

## FEAT-PRC-001 — Quản lý bảng giá

| Trường | Nội dung |
|---|---|
| Tên chức năng | Quản lý bảng giá (giá gốc, giá theo suất diễn) |
| Mô tả | Mỗi `(performance, ticket_tier)` có chuỗi phiên bản bảng giá: `base_price_vnd` (giá gốc), `floor_price_vnd`, `ceiling_price_vnd`, `pricing_mode` (`STATIC`/`DYNAMIC`). Bảng giá lập **theo từng suất diễn** (giá theo suất diễn — đặc tả 7.1) và có thể sao chép toàn bộ từ suất khác cùng sự kiện. Độ chi tiết khu/hàng/ghế, đợt mở bán và biến thể giá (thành viên, nhóm, Early Bird) là `price_rules` tĩnh của phiên bản (FEAT-PRC-015, 016, 009, 011, 012). Phiên bản `PUBLISHED` bất biến; thay đổi = phiên bản mới kèm lý do |
| Mục đích | Một nguồn giá duy nhất, truy vết được |
| Actor | Organizer |
| Điều kiện trước | Performance thuộc tổ chức; tier tồn tại (MOD-02) |
| Điều kiện sau | Đúng một phiên bản `PUBLISHED` mỗi `(performance, tier)`; giá hiện hành = bản ghi `price_history` mới nhất |
| Input | `ticketTierId`, `basePriceVnd`, `floorPriceVnd`, `ceilingPriceVnd`, `pricingMode`, `copyFromPriceTableId?` / `copyFromPerformanceId?`; publish: `changeReason` (bắt buộc khi thay phiên bản `PUBLISHED` của suất đang bán — BR-PRC-042) |
| Output | `priceTableId`, `version`, `status` |
| Business Rules | BR-PRC-002, BR-PRC-012, BR-PRC-013, BR-PRC-027, BR-PRC-028, BR-PRC-030, BR-PRC-042 |
| Main Flow | 1. Tạo DRAFT (API-PRC-001). 2. Sửa (API-PRC-003). 3. Publish (API-PRC-004): STATIC và trần/sàn không đổi so với bản trước → `PUBLISHED`, bản cũ `SUPERSEDED`; ghi `price_history` (lý do `PUBLISH`); phát `pricing.price.changed` nếu giá đổi |
| Alternative Flow | A1. Bật DYNAMIC hoặc đổi trần/sàn → `PENDING_APPROVAL`, tạo approval request ở engine phê duyệt MOD-01 (FEAT-PRC-005). A2. Sao chép bảng giá từ suất diễn khác (`copyFromPerformanceId`): tạo DRAFT cho mọi hạng; rule ZONE/ROW/SEAT tham chiếu khu/hàng/ghế không có trong phiên bản sơ đồ của suất đích bị loại và liệt kê trong cảnh báo |
| Exception Flow | E1. Sửa bản PUBLISHED → `PRC_PRICE_TABLE_IMMUTABLE`. E2. `base` ngoài [floor, ceiling] → `PRC_PRICE_OUT_OF_BOUNDS`. E3. Publish lại trong khoảng `pricing.manual_change_min_interval_seconds` khi đang bán → `PRC_RATE_LIMITED`. E4. Thiếu `changeReason` khi thay giá đang bán → `PRC_REASON_REQUIRED` |
| Validation | [validations.md](validations.md) §1 |
| Permissions | PERM-PRC-002, PERM-PRC-003, PERM-PRC-004 |
| Màn hình liên quan | SCR-PRC-001 |
| API dự kiến | API-PRC-001, API-PRC-002, API-PRC-003, API-PRC-004, API-PRC-008 |
| Dependencies | MOD-02 EVT (suất diễn, hạng vé), MOD-03 MAP (khu/hàng/ghế của phiên bản sơ đồ), MOD-01 ACC (engine phê duyệt) |
| Phase | Phase 4; lát cắt Phase 2: giá tĩnh theo hạng/khu ([spec-v2-mapping §2](../../04-requirements/spec-v2-mapping.md#2-ưu-tiên-5-phase-thay-cho-mvpp1p2)) |
| Acceptance Criteria | AC-PRC-001, AC-PRC-002, AC-PRC-056 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-PRC-002 — Định giá theo tốc độ bán (nhu cầu)

| Trường | Nội dung |
|---|---|
| Tên chức năng | Định giá theo tốc độ bán (demand-based) |
| Mô tả | Strategy `SALES_VELOCITY` của chính sách định giá (FEAT-PRC-017): hệ số `m_velocity = 1 + α·clip((v̂ − v_exp)/v_exp, −1, 1)`; `v̂` là EWMA tốc độ bán (vé/giờ) của hạng, `v_exp` tốc độ kỳ vọng Organizer khai báo; tùy chọn tín hiệu độ dài hàng đợi WRM (tổng hợp). `α` ≤ `pricing.demand_alpha_max` (0,2). Từ đặc tả v2, tham số nằm trong `pricing_policies.strategies` thay cho `price_rules` loại `DEMAND` (loại rule này Deprecated (ADR-014) → `pricing_policies`) |
| Mục đích | Phản ánh cung–cầu thực, giảm chênh lệch với chợ đen |
| Actor | Organizer (cấu hình), System (job tính lại), Operator (đóng băng) |
| Điều kiện trước | Chính sách định giá `ACTIVE` (đã phê duyệt — FEAT-PRC-026); bảng giá `DYNAMIC`; performance `ON_SALE`; không bị đóng băng |
| Điều kiện sau | Giá mới (nếu đổi) ghi `price_history`, phát `pricing.price.changed` |
| Input | Strategy `{type: SALES_VELOCITY, alphaBp, expectedVelocityPerHour, useQueueSignal, ewmaHalfLifeMinutes}` |
| Output | `listPriceVnd` mới hoặc giữ nguyên |
| Business Rules | BR-PRC-003, BR-PRC-008, BR-PRC-009, BR-PRC-012, BR-PRC-036, BR-PRC-044 |
| Main Flow | 1. Job theo `evaluation_interval_seconds` của chính sách (mặc định 300 s — UC-PRC-012). 2. Đọc tín hiệu tổng hợp. 3. Pipeline A6 ([algorithms.md](algorithms.md)): giá tĩnh đã phân giải → các strategy theo thứ tự cố định → giới hạn tăng tích lũy → kẹp trần/sàn → giới hạn bước → làm tròn. 4. Nếu khác giá hiện hành và đủ khoảng cách thời gian → ghi `price_adjustments` + `price_history` |
| Alternative Flow | A1. Thay đổi < 1 đơn vị làm tròn → bỏ qua (không ghi). A2. Đã đổi trong `min_change_interval_seconds` của chính sách (≥ 900 s) → ghi `price_adjustments` với `outcome = SKIPPED_INTERVAL`, hoãn đến lượt sau |
| Exception Flow | E1. Không đọc được tín hiệu → giữ giá, ghi cảnh báo. E2. Tín hiệu đột biến do bot → EWMA làm mượt; FAE/WRM loại bot (EC-PRC-004) |
| Validation | `alpha` ∈ [0, 0,2]; `expectedVelocityPerHour` > 0 |
| Permissions | PERM-PRC-006, PERM-PRC-007 |
| Màn hình liên quan | SCR-PRC-002, SCR-PRC-003, SCR-PRC-010 |
| API dự kiến | API-PRC-011, API-PRC-012, API-PRC-026, API-PRC-028, API-PRC-031 (API-PRC-006/007 với `ruleType = DEMAND`: Deprecated (ADR-014) → API-PRC-026/028) |
| Dependencies | MOD-04 BKG, MOD-05 WRM (tín hiệu tổng hợp), MOD-14 OPS (job) |
| Phase | Phase 4 |
| Acceptance Criteria | AC-PRC-003, AC-PRC-004, AC-PRC-028 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-PRC-003 — Định giá theo thời gian tới sự kiện

| Trường | Nội dung |
|---|---|
| Tên chức năng | Định giá theo thời gian tới sự kiện (time-based) |
| Mô tả | Strategy `TIME_TO_EVENT`: các đoạn không chồng lấn theo **số giờ trước giờ bắt đầu suất diễn** `[hoursBeforeStartFrom, hoursBeforeStartTo)` hoặc theo mốc tuyệt đối `[from, to)` (bản trước), mỗi đoạn có hệ số hoặc giá tuyệt đối (ví dụ 168 giờ cuối +10%). Đoạn tương đối tự dịch theo khi suất diễn bị hoãn (`catalog.performance.postponed`). Loại `price_rules` `TIME` Deprecated (ADR-014) → strategy trong `pricing_policies` |
| Mục đích | Giá theo lịch đã công bố trước, dễ dự đoán |
| Actor | Organizer, System |
| Điều kiện trước | Như FEAT-PRC-002 (chính sách `ACTIVE`, bảng DYNAMIC) |
| Điều kiện sau | Tại biên đoạn, giá đổi trong ≤ 1 chu kỳ job |
| Input | `segments[]: {from?, to?, hoursBeforeStartFrom?, hoursBeforeStartTo?, multiplierBp?, absolutePriceVnd?}` — mỗi đoạn dùng đúng một kiểu mốc |
| Output | `m_time` |
| Business Rules | BR-PRC-003, BR-PRC-010, BR-PRC-012 |
| Main Flow | 1. Cấu hình trong chính sách (API-PRC-026/028). 2. Job xác định đoạn hiện hành theo thời gian DB và `performances.starts_at`. 3. Áp vào pipeline |
| Alternative Flow | A1. Ngoài mọi đoạn → `m_time = 1` |
| Exception Flow | E1. Chồng lấn → `PRC_RULE_OVERLAP` |
| Validation | `from < to`; multiplier ∈ [0,5; 2,0] |
| Permissions | PERM-PRC-006 |
| Màn hình liên quan | SCR-PRC-002, SCR-PRC-008 |
| API dự kiến | API-PRC-026, API-PRC-028 |
| Dependencies | MOD-14 OPS (job) |
| Phase | Phase 4 |
| Acceptance Criteria | AC-PRC-005, AC-PRC-006, AC-PRC-045 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-PRC-004 — Định giá theo tỷ lệ lấp đầy và số ghế còn lại

| Trường | Nội dung |
|---|---|
| Tên chức năng | Định giá theo tỷ lệ lấp đầy và số ghế còn lại (inventory-based) |
| Mô tả | Strategy `OCCUPANCY`: bậc theo tỷ lệ lấp đầy `o = (SOLD + HELD + PAYMENT_PENDING) / sellable` của hạng, với `sellable` = sức chứa hạng − ghế `BLOCKED`, `MAINTENANCE`, `RESERVED`, `RECOVERY_HOLD`; ví dụ `o ≥ 0,5 → ×1,05`, `o ≥ 0,8 → ×1,15`. Strategy `REMAINING_SEATS`: bậc theo số ghế `AVAILABLE` tuyệt đối (ví dụ còn ≤ 50 ghế → ×1,10). Hệ số không giảm khi lấp đầy tăng/ghế còn giảm. Bản trước dùng `r = AVAILABLE / capacity` trong `price_rules` loại `INVENTORY` (Deprecated (ADR-014) → strategy `OCCUPANCY`) |
| Mục đích | Tăng doanh thu khi hạng vé sắp hết, phản ánh khan hiếm theo cả tỷ lệ và số tuyệt đối |
| Actor | Organizer, System |
| Điều kiện trước | Chính sách `ACTIVE`, bảng DYNAMIC |
| Điều kiện sau | `m_occupancy`, `m_remaining` |
| Input | `occupancySteps[]: {occupancyAtLeastBp, multiplierBp}`, `remainingSteps[]: {remainingAtMost, multiplierBp}` |
| Output | `m_occupancy`, `m_remaining` |
| Business Rules | BR-PRC-003, BR-PRC-011, BR-PRC-012, BR-PRC-044 |
| Main Flow | 1. Job đọc đếm ghế theo hạng và trạng thái (BKG, tổng hợp). 2. Chọn bậc mỗi strategy. 3. Áp pipeline |
| Alternative Flow | A1. Ghế trả về (hoàn vé) làm `r` tăng → hệ số giảm theo bậc, vẫn chịu giới hạn bước |
| Exception Flow | E1. Bậc không đơn điệu → `PRC_POLICY_INVALID`. E2. `sellable = 0` (mọi ghế bị khóa/bảo trì/để dành) → hệ số trung tính 1,0 (EC-PRC-023) |
| Validation | Tối đa 5 bậc mỗi strategy; `occupancyAtLeastBp` ∈ (0, 10.000) tăng dần và multiplier không giảm; `remainingAtMost` ≥ 1 giảm dần và multiplier không giảm |
| Permissions | PERM-PRC-006 |
| Màn hình liên quan | SCR-PRC-002 |
| API dự kiến | API-PRC-026, API-PRC-028 |
| Dependencies | MOD-04 BKG |
| Phase | Phase 4 |
| Acceptance Criteria | AC-PRC-007, AC-PRC-044 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-PRC-005 — Giá trần và giá sàn

| Trường | Nội dung |
|---|---|
| Tên chức năng | Giá trần và giá sàn |
| Mô tả | Mọi list price luôn trong `[floor, ceiling]` sau pipeline. Thay đổi trần/sàn hoặc bật DYNAMIC tạo approval request (subject `PRICE_TABLE`) ở **engine phê duyệt chung của MOD-01**; PRC giữ trạng thái `PENDING_APPROVAL` của phiên bản và phản ứng với `identity.approval.approved`/`identity.approval.rejected`. Người duyệt ≠ người gửi (engine thực thi, PRC kiểm tra lại khi nhận kết quả) |
| Mục đích | Kiểm soát tài chính, bảo vệ khách khỏi tăng giá quá mức |
| Actor | Organizer (đề xuất), Accountant (duyệt) |
| Điều kiện trước | Phiên bản bảng giá `PENDING_APPROVAL` |
| Điều kiện sau | `PUBLISHED` hoặc trả về `DRAFT` kèm nhận xét |
| Input | Quyết định từ engine phê duyệt MOD-01: `approvalRequestId`, `decision`, `reason` |
| Output | Trạng thái mới |
| Business Rules | BR-PRC-002, BR-PRC-013, BR-PRC-030, BR-PRC-034 |
| Main Flow | 1. Organizer publish → `PENDING_APPROVAL`; PRC tạo approval request ở MOD-01 (lưu `approval_request_id`). 2. Accountant mở hộp duyệt của MOD-01; chi tiết diff và dải giá do PRC cung cấp (SCR-PRC-006). 3. `identity.approval.approved` → PRC chuyển `PUBLISHED` (API-PRC-037) |
| Alternative Flow | A1. `identity.approval.rejected` → `DRAFT` + lý do từ chối. A2. Organizer rút yêu cầu trước khi duyệt → `DRAFT`, request bị hủy ở MOD-01 |
| Exception Flow | E1. Người duyệt trùng người gửi → engine từ chối; nếu vẫn nhận kết quả như vậy, PRC bỏ qua và ghi cảnh báo (`PRC_SELF_APPROVAL_FORBIDDEN`). E2. `floor > ceiling` → `PRC_INVALID_BOUNDS`. E3. Kết quả phê duyệt đến khi phiên bản đã bị thay → bỏ qua, ghi log |
| Validation | `0 < floor ≤ base ≤ ceiling`; `ceiling ≤ pricing.max_ceiling_ratio (2,0) × base` |
| Permissions | PERM-PRC-004, PERM-PRC-005 |
| Màn hình liên quan | SCR-PRC-001, SCR-PRC-006 |
| API dự kiến | API-PRC-004, API-PRC-037 (API-PRC-005: Deprecated (ADR-014) → engine phê duyệt MOD-01) |
| Dependencies | MOD-01 ACC (engine phê duyệt chung, role Accountant của tổ chức) |
| Phase | Phase 4 |
| Acceptance Criteria | AC-PRC-008, AC-PRC-009, AC-PRC-032 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-PRC-006 — Khóa giá

| Trường | Nội dung |
|---|---|
| Tên chức năng | Khóa giá (price lock) |
| Mô tả | Khi BKG tạo hold, PRC ghi `price_locks` cho từng `seat_hold_item` với list price hiện hành; giá này được dùng cho đơn đến khi hold kết thúc (`CONVERTED`/`RELEASED`/`EXPIRED`), kể cả trong `PAYMENT_PENDING` grace |
| Mục đích | Khách không bị đổi giá khi đang thanh toán; tổng tiền tính phía server |
| Actor | Customer (gián tiếp), System (BKG gọi) |
| Điều kiện trước | Hold đang tạo trong transaction BKG; client gửi `expectedPriceVersion` theo tier (giá đã xem) |
| Điều kiện sau | Mỗi đơn vị vé trong hold item có đúng một lock ACTIVE |
| Input | `holdId`, `items[{holdItemId, quantity, performanceSeatId?, zoneInventoryId?, ticketTierId}]`, `expectedPriceVersions{tierId: priceHistoryId}` |
| Output | `locks[{holdItemId, unitIndex, listPriceVnd, priceHistoryId}]` hoặc `PRC_PRICE_CHANGED` kèm giá mới |
| Business Rules | BR-PRC-001, BR-PRC-005, BR-PRC-006, BR-PRC-007 |
| Main Flow | 1. Khách chọn ghế, thấy giá. 2. BKG tạo hold, gọi API-PRC-023 `lockPrices` trong cùng transaction. 3. So `expectedPriceVersion` với giá hiện hành. 4. Khớp → INSERT locks. 5. Hold `CONVERTED` → `consumeLocks`; `RELEASED/EXPIRED` → `releaseLocks` (cùng transaction BKG) |
| Alternative Flow | A1. Giá đổi giữa lúc xem và giữ → `PRC_PRICE_CHANGED` (409) với giá mới; BKG rollback; khách xác nhận lại |
| Exception Flow | E1. Bảng giá bị đóng băng → vẫn khóa theo giá hiện hành (đóng băng chỉ dừng thay đổi giá). E2. Không có bảng giá PUBLISHED → `PRC_PRICE_TABLE_NOT_FOUND`, hold bị từ chối |
| Validation | Mọi item thuộc cùng performance (INV-014); không nhận giá từ client |
| Permissions | Internal; báo giá: PERM-PRC-010 |
| Màn hình liên quan | SCR-PRC-007 |
| API dự kiến | API-PRC-010, API-PRC-023 |
| Dependencies | MOD-04 BKG |
| Phase | Phase 4; lát cắt Phase 2 (khóa giá trong hold) |
| Acceptance Criteria | AC-PRC-010, AC-PRC-011, AC-PRC-012, AC-PRC-030 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-PRC-007 — Lịch sử giá và lý do thay đổi

| Trường | Nội dung |
|---|---|
| Tên chức năng | Lịch sử giá và lý do thay đổi |
| Mô tả | `price_history` append-only: mỗi lần list price của một điểm giá (hạng hoặc hạng × khu) đổi → 1 bản ghi (giá cũ, giá mới, mã lý do `PUBLISH`/`TIME`/`INVENTORY`/`DEMAND`/`POLICY`/`SALES_PHASE`/`FREEZE`/`UNFREEZE`, `change_reason` văn bản, actor/job, tham chiếu `price_adjustments`). Thay đổi thủ công (publish phiên bản mới khi đang bán, đóng băng, gỡ đóng băng, ngừng chính sách) **bắt buộc** lý do ≥ 20 ký tự; thay đổi tự động lưu mã lý do + nhân tố. Đề xuất điều chỉnh bị bỏ qua (khoảng cách, giới hạn, đóng băng) ghi `price_adjustments` với `outcome` tương ứng (đặc tả 7.3 "Lưu lý do thay đổi giá"). Bản công khai: thời điểm + giá + nhóm lý do; bản nội bộ: thêm lý do chi tiết, nhân tố, tín hiệu |
| Mục đích | Minh bạch với khách, kiểm toán, phân tích |
| Actor | Customer, Guest (công khai), Organizer, Accountant, Analyst, Operator (nội bộ) |
| Điều kiện trước | — |
| Điều kiện sau | — |
| Input | `performanceId`, `ticketTierId?`, `zoneId?`, `from`, `to`, cursor |
| Output | Danh sách thay đổi giá |
| Business Rules | BR-PRC-004, BR-PRC-007, BR-PRC-042 |
| Main Flow | 1. API-PRC-009 (thay đổi đã áp dụng) hoặc API-PRC-031 (mọi đề xuất điều chỉnh kèm `outcome`). 2. Lọc trường theo permission (công khai vs nội bộ) |
| Alternative Flow | A1. Xuất CSV/Excel qua khung báo cáo MOD-11 (nội bộ) |
| Exception Flow | E1. Ngoài scope → chỉ trả bản công khai |
| Validation | Khoảng thời gian ≤ 400 ngày |
| Permissions | PERM-PRC-008, PERM-PRC-009, PERM-PRC-026 |
| Màn hình liên quan | SCR-PRC-003, SCR-PRC-008 |
| API dự kiến | API-PRC-009, API-PRC-031 |
| Dependencies | — |
| Phase | Phase 4 |
| Acceptance Criteria | AC-PRC-013, AC-PRC-014, AC-PRC-051 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-PRC-008 — Áp dụng voucher và khuyến mãi

| Trường | Nội dung |
|---|---|
| Tên chức năng | Áp dụng voucher và khuyến mãi |
| Mô tả | PRC áp dụng khuyến mãi/voucher do MOD-02 cấu hình (`promotions`, `vouchers` thuộc EVT, PRC đọc qua port đọc của EVT): kiểm tra điều kiện (hiệu lực, trạng thái `ACTIVE`, phạm vi suất/hạng, tư cách, giới hạn mỗi khách, mã cá nhân), tính giảm vào báo giá, ghi nhận lượt dùng trong `voucher_redemptions` và bộ đếm `pricing_usage_counters` (giới hạn lượt/số lượng/ngân sách đảm bảo trong transaction tạo đơn). Redemption: `RESERVED` khi tạo đơn, `COMMITTED` khi `booking.order.paid`, `RELEASED` khi đơn hủy/hết hạn. **Deprecated (ADR-014) → MOD-02 §2.7 Promotion Management:** tạo/sửa/gửi duyệt/duyệt/đình chỉ khuyến mãi, phát mã, "voucher của tôi", báo cáo khuyến mãi (API-PRC-013…022, SCR-PRC-004, 005, 009, 011, PERM-PRC-011…015, 017…019) |
| Mục đích | Áp đúng ưu đãi, không vượt giới hạn lượt/ngân sách dưới tải đồng thời |
| Actor | Customer (nhập mã), System (BKG gọi trong transaction) |
| Điều kiện trước | Khuyến mãi `ACTIVE` theo MOD-02; voucher còn lượt; khách đủ điều kiện |
| Điều kiện sau | Bộ đếm lượt/ngân sách chính xác, không vượt |
| Input | `codes[]` trong yêu cầu báo giá/tạo đơn |
| Output | Breakdown giảm giá theo item; `redemptionId` |
| Business Rules | BR-PRC-014, BR-PRC-015, BR-PRC-016, BR-PRC-025 (BR-PRC-026: Deprecated → MOD-02) |
| Main Flow | 1. Khách nhập mã ở checkout, xem trước (API-PRC-010). 2. BKG tạo đơn với `Idempotency-Key` → gọi API-PRC-024 `applyOffers` trong transaction → reserve bộ đếm. 3. `booking.order.paid` → commit, phát `pricing.voucher.redeemed` |
| Alternative Flow | A1. Gửi lại cùng `Idempotency-Key` → BKG trả đơn cũ, không reserve thêm. A2. Đơn hết hạn/hủy → release, trả lượt |
| Exception Flow | E1. Hết lượt → `PRC_VOUCHER_EXHAUSTED`. E2. Hết hạn → `PRC_VOUCHER_EXPIRED`. E3. Quá giới hạn mỗi user → `PRC_VOUCHER_USER_LIMIT`. E4. Không đủ điều kiện → `PRC_VOUCHER_NOT_ELIGIBLE` |
| Validation | Mã `^[A-Z0-9-]{6,32}$`, không phân biệt hoa thường khi nhập |
| Permissions | PERM-PRC-016 (PERM-PRC-011, 013, 015, 017: Deprecated → MOD-02) |
| Màn hình liên quan | SCR-PRC-007 |
| API dự kiến | API-PRC-010, API-PRC-024, API-PRC-025 |
| Dependencies | MOD-04 BKG, MOD-02 EVT (cấu hình khuyến mãi — port đọc), MOD-01 ACC |
| Phase | Phase 4; lát cắt Phase 2: voucher cơ bản (giảm %/số tiền, giới hạn lượt — [spec-v2-mapping §2](../../04-requirements/spec-v2-mapping.md#2-ưu-tiên-5-phase-thay-cho-mvpp1p2)) |
| Acceptance Criteria | AC-PRC-015, AC-PRC-016, AC-PRC-017, AC-PRC-018 (AC-PRC-029, AC-PRC-031: Deprecated → MOD-02) |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-PRC-009 — Giá nhóm

| Trường | Nội dung |
|---|---|
| Tên chức năng | Giá nhóm |
| Mô tả | Biến thể giá `GROUP` (rule tĩnh của phiên bản bảng giá): khi một hold có số ghế cùng hạng ≥ `minQuantity` (mặc định 4, ≤ `order.max_tickets` = 6), mọi ghế cùng hạng trong hold được khóa ở giá nhóm (hệ số hoặc giá tuyệt đối/vé, có thể bậc: 4 vé ×0,95, 6 vé ×0,92). Là **giá niêm yết công khai**, không có ngân sách/giới hạn lượt. "Khuyến mãi theo nhóm" có ngân sách/giới hạn lượt do MOD-02 §2.7 cấu hình và được áp qua FEAT-PRC-008 |
| Mục đích | Khuyến khích mua nhóm, khớp năng lực chọn ghế liền nhau (MOD-06) |
| Actor | Organizer (cấu hình), Customer |
| Điều kiện trước | Phiên bản bảng giá `PUBLISHED` có rule `GROUP` |
| Điều kiện sau | `price_locks.variant = GROUP` cho các ghế đạt điều kiện |
| Input | `tiers[]: {minQuantity, multiplierBp | priceVnd}` |
| Output | List price nhóm trong lock |
| Business Rules | BR-PRC-017, BR-PRC-033 |
| Main Flow | 1. Organizer thêm rule `GROUP` (API-PRC-006). 2. Khi tạo hold, `lockPrices` đếm ghế cùng hạng trong hold, chọn bậc cao nhất đạt, so với các biến thể khác theo BR-PRC-033 |
| Alternative Flow | A1. Gợi ý "thêm 1 vé để đạt giá nhóm" ở sơ đồ ghế/checkout (chỉ hiển thị). A2. Khách bỏ bớt ghế dưới ngưỡng → BKG tạo hold mới, khóa lại giá thường |
| Exception Flow | E1. `minQuantity > order.max_tickets` → `PRC_VARIANT_INVALID` |
| Validation | 2 ≤ minQuantity ≤ 6; giá nhóm ∈ [floor, ceiling] |
| Permissions | PERM-PRC-006 |
| Màn hình liên quan | SCR-PRC-001, SCR-PRC-007, SCR-PRC-008 |
| API dự kiến | API-PRC-006, API-PRC-007, API-PRC-010, API-PRC-023 |
| Dependencies | MOD-02 EVT (`order.max_tickets`), MOD-04 BKG |
| Phase | Phase 4 |
| Acceptance Criteria | AC-PRC-036 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-PRC-010 — Flash Sale (Deprecated)

| Trường | Nội dung |
|---|---|
| Tên chức năng | Flash Sale |
| Mô tả | **Deprecated (ADR-014) → MOD-02 §2.7 Promotion Management.** Flash sale là khuyến mãi có khung giờ và giới hạn lượt, do MOD-02 cấu hình; PRC chỉ áp dụng qua FEAT-PRC-008 (bộ đếm `pricing_usage_counters`). Nội dung bên dưới giữ để truy vết. Bản trước: promotion `FLASH_SALE` khung giờ `[startsAt, endsAt)` với `quantityLimit` vé giảm giá |
| Mục đích | Kích cầu ngắn hạn có kiểm soát |
| Actor | Organizer, Customer |
| Điều kiện trước | Promotion được duyệt (nếu vượt ngưỡng); khuyến nghị bật phòng chờ MOD-05 khi dự kiến cầu cao |
| Điều kiện sau | `quantity_used ≤ quantity_limit` |
| Input | `startsAt`, `endsAt` (≤ 24h), `quantityLimit`, `percent|fixedPricePerTicketVnd`, tiers áp dụng |
| Output | Discount item-level |
| Business Rules | BR-PRC-015, BR-PRC-016, BR-PRC-018 |
| Main Flow | 1. Cấu hình. 2. Tại `startsAt` (thời gian DB) → `ACTIVE`. 3. Mỗi đơn reserve số vé được giảm bằng UPDATE có điều kiện |
| Alternative Flow | A1. Còn ít hơn số vé trong đơn → chỉ một phần vé được giảm (phân bổ cho vé giá cao nhất — FEAT-PRC-014) |
| Exception Flow | E1. Hết số lượng → ưu đãi không còn trong danh sách ứng viên (không lỗi đơn) |
| Validation | `endsAt − startsAt` ∈ [5 phút, 24 giờ] |
| Permissions | PERM-PRC-011, PERM-PRC-013 |
| Màn hình liên quan | SCR-PRC-005, SCR-PRC-007, SCR-PRC-008 |
| API dự kiến | API-PRC-013, API-PRC-024 |
| Dependencies | MOD-05 WRM (khuyến nghị) |
| Phase | — (Deprecated) |
| Acceptance Criteria | AC-PRC-019 |
| Implementation Status | Deprecated (ADR-014) — không triển khai ở PRC |

## FEAT-PRC-011 — Giá Early Bird

| Trường | Nội dung |
|---|---|
| Tên chức năng | Giá Early Bird |
| Mô tả | Biến thể giá `EARLY_BIRD` (rule tĩnh của phiên bản bảng giá): giá ưu đãi niêm yết công khai, hiệu lực đến `validUntil` **hoặc** hết `quantityLimit` ghế đầu tiên — điều kiện nào đến trước. Đếm theo ghế đã khóa ở giá Early Bird (`pricing_usage_counters`, subject `EARLY_BIRD`): +1 khi lock, −1 khi lock `RELEASED` |
| Mục đích | Thưởng người mua sớm, tạo dòng tiền sớm |
| Actor | Organizer (cấu hình), Customer |
| Điều kiện trước | Phiên bản bảng giá `PUBLISHED` có rule `EARLY_BIRD` |
| Điều kiện sau | Bộ đếm = số lock `ACTIVE` + `CONSUMED` ở biến thể Early Bird, không vượt `quantityLimit` |
| Input | `validUntil?`, `quantityLimit?`, `multiplierBp | priceVnd`, `ticketTierIds?` |
| Output | List price Early Bird trong lock |
| Business Rules | BR-PRC-015, BR-PRC-019, BR-PRC-033 |
| Main Flow | 1. Organizer thêm rule `EARLY_BIRD` (API-PRC-006). 2. `lockPrices` tăng bộ đếm có điều kiện; thành công → lock variant `EARLY_BIRD`; hết suất/hết hạn → giá thường |
| Alternative Flow | A1. Hold hết hạn → lock `RELEASED`, trả suất (hiển thị đúng số còn). A2. Khách đã thấy giá Early Bird nhưng suất cuối vừa bị lấy → `PRC_PRICE_CHANGED` kèm giá thường (EC-PRC-022) |
| Exception Flow | E1. `validUntil` sau giờ diễn → `PRC_VARIANT_INVALID` |
| Validation | Ít nhất một trong `validUntil`, `quantityLimit` |
| Permissions | PERM-PRC-006 |
| Màn hình liên quan | SCR-PRC-001, SCR-PRC-007, SCR-PRC-008 |
| API dự kiến | API-PRC-006, API-PRC-008, API-PRC-023 |
| Dependencies | — |
| Phase | Phase 4 |
| Acceptance Criteria | AC-PRC-020, AC-PRC-037 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-PRC-012 — Giá thành viên

| Trường | Nội dung |
|---|---|
| Tên chức năng | Giá thành viên |
| Mô tả | Biến thể giá `MEMBER`: giá niêm yết **công khai** cho các hạng hội viên trong `eligibleTiers` (ví dụ GOLD ×0,90). Tư cách đọc từ MOD-01 tại thời điểm khóa giá và lưu vào lock (`eligibility_snapshot`). Pipeline giá động không nhận định danh khách; chỉ bộ chọn biến thể nhận dữ kiện tư cách (BR-PRC-033). "Khuyến mãi theo thành viên" có ngân sách/giới hạn lượt do MOD-02 §2.7 cấu hình, áp qua FEAT-PRC-008 |
| Mục đích | Giữ chân khách thân thiết (công khai, không phải định giá ẩn — BR-PRC-009) |
| Actor | Organizer (cấu hình), Customer |
| Điều kiện trước | User đăng nhập; hạng hội viên từ MOD-01; phiên bản có rule `MEMBER` |
| Điều kiện sau | Lock ghi `variant = MEMBER` và `eligibility_snapshot` |
| Input | `eligibleTiers[]`, `multiplierBp | priceVnd` |
| Output | List price thành viên trong lock |
| Business Rules | BR-PRC-009, BR-PRC-020, BR-PRC-033 |
| Main Flow | 1. Organizer thêm rule `MEMBER` (API-PRC-006). 2. `lockPrices` đọc hạng hội viên, chọn biến thể có giá thấp nhất mà khách đủ điều kiện |
| Alternative Flow | A1. Hạ hạng sau khi tạo đơn → giữ ưu đãi tới khi đơn kết thúc (EC-PRC-011) |
| Exception Flow | E1. Không đọc được tier → coi như không đủ điều kiện, không chặn đơn |
| Validation | `eligibleTiers` không rỗng |
| Permissions | PERM-PRC-006 |
| Màn hình liên quan | SCR-PRC-001, SCR-PRC-007, SCR-PRC-008 |
| API dự kiến | API-PRC-006, API-PRC-023 |
| Dependencies | MOD-01 ACC |
| Phase | Phase 4 |
| Acceptance Criteria | AC-PRC-021, AC-PRC-038 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-PRC-013 — Thực thi luật kết hợp ưu đãi

| Trường | Nội dung |
|---|---|
| Tên chức năng | Thực thi luật kết hợp ưu đãi |
| Mô tả | Thuộc tính kết hợp (`stackable`, `exclusivityGroup`, `scope` ITEM/ORDER) do MOD-02 cấu hình trên khuyến mãi (cấu hình: Deprecated (ADR-014) → MOD-02 §2.7). PRC thực thi khi áp dụng: tối đa `promotion.max_stack` (2) ưu đãi/đơn; ≤ 1 ưu đãi mỗi nhóm loại trừ; ưu đãi non-stackable đứng một mình; mỗi vé nhận ≤ 1 ưu đãi ITEM; tổng giảm ≤ `promotion.max_total_discount_ratio` (50%) × Σ list price; tổng ≥ 0 |
| Mục đích | Tránh "cộng dồn" sai, thất thoát ngân sách |
| Actor | System (áp dụng) |
| Điều kiện trước | — |
| Điều kiện sau | Tổ hợp hợp lệ |
| Input | Thuộc tính kết hợp của khuyến mãi (đọc từ MOD-02) |
| Output | Quyết định hợp lệ/không hợp lệ cho tổ hợp |
| Business Rules | BR-PRC-021, BR-PRC-022 |
| Main Flow | Engine lọc tổ hợp không hợp lệ khi tìm kiếm (FEAT-PRC-014) |
| Alternative Flow | A1. Khách nhập 2 mã cùng nhóm → hệ thống chọn mã có lợi hơn, báo mã kia không áp dụng kèm lý do |
| Exception Flow | E1. Khách bắt buộc mã không hợp lệ → `PRC_OFFER_CONFLICT` kèm giải thích |
| Validation | `exclusivityGroup` `^[A-Z0-9_]{1,32}$` |
| Permissions | Internal; báo giá PERM-PRC-010 |
| Màn hình liên quan | SCR-PRC-007 |
| API dự kiến | API-PRC-010, API-PRC-024 |
| Dependencies | MOD-02 EVT (cấu hình kết hợp) |
| Phase | Phase 4 |
| Acceptance Criteria | AC-PRC-022, AC-PRC-023, AC-PRC-024 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-PRC-014 — Tìm tổ hợp ưu đãi phù hợp

| Trường | Nội dung |
|---|---|
| Tên chức năng | Tìm tổ hợp ưu đãi phù hợp (best combination) |
| Mô tả | Từ tập ưu đãi ứng viên (tự động + mã khách nhập), tìm tổ hợp hợp lệ cho **tổng giảm lớn nhất** cho khách; liệt kê có giới hạn (≤ `max_stack` phần tử, ≤ `promotion.search_max_candidates` ứng viên) + gán ưu đãi ITEM cho vé (≤ 6 vé); tie-break tất định; quá ngân sách thời gian → fallback greedy |
| Mục đích | Khách luôn nhận ưu đãi tốt nhất, giải thích được |
| Actor | Customer, System |
| Điều kiện trước | Đã có price locks cho hold |
| Điều kiện sau | Breakdown item-level + danh sách ưu đãi bị loại kèm lý do |
| Input | Items (list price), user context, codes |
| Output | `{applied[], rejected[{promotionId, reason}], itemDiscounts[], totalDiscountVnd, searchMode: EXACT|GREEDY_FALLBACK}` |
| Business Rules | BR-PRC-021, BR-PRC-022, BR-PRC-023, BR-PRC-024 |
| Main Flow | 1. Lọc ứng viên đủ điều kiện. 2. Nếu > 12 ứng viên → giữ 12 có giảm đơn lẻ lớn nhất. 3. Liệt kê tổ hợp ≤ 2 phần tử, kiểm tra luật, gán ITEM tối ưu. 4. Chọn theo tie-break. 5. Trả breakdown |
| Alternative Flow | A1. Không ưu đãi nào → breakdown rỗng |
| Exception Flow | E1. Vượt 50 ms → kết quả greedy, `searchMode=GREEDY_FALLBACK`, ghi metric |
| Validation | — |
| Permissions | PERM-PRC-010 (báo giá); internal khi tạo đơn |
| Màn hình liên quan | SCR-PRC-007 |
| API dự kiến | API-PRC-010, API-PRC-024 |
| Dependencies | — |
| Phase | Phase 4 (lát cắt Phase 2 dùng luật chọn ưu đãi đơn lẻ tốt nhất) |
| Acceptance Criteria | AC-PRC-025, AC-PRC-026, AC-PRC-027 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-PRC-015 — Giá theo khu vực, hàng ghế và từng ghế

| Trường | Nội dung |
|---|---|
| Tên chức năng | Giá theo khu vực, hàng ghế và từng ghế (price granularity) |
| Mô tả | Rule tĩnh của phiên bản bảng giá: `ZONE` (giá gốc riêng của khu — `map_sections` của phiên bản sơ đồ gắn với suất diễn), `ROW` (điều chỉnh theo hàng: hệ số hoặc chênh lệch VND so với giá khu/hạng), `SEAT` (điều chỉnh hoặc giá cố định cho từng ghế, ví dụ ghế bị che tầm nhìn `view_restriction` giảm 20%). Giá ghế phân giải theo thứ tự **SEAT > ROW > ZONE > hạng** (BR-PRC-031). Điểm giá động là hạng hoặc hạng × khu; ROW/SEAT là chênh lệch nên đi theo biến động của điểm giá, trừ ghế có giá cố định (`fixed = true`, không tham gia giá động) |
| Mục đích | Phản ánh chất lượng vị trí (gần sân khấu, góc nhìn) mà không phải tách thành nhiều hạng vé |
| Actor | Organizer |
| Điều kiện trước | Phiên bản bảng giá `DRAFT`; suất diễn gắn phiên bản sơ đồ `PUBLISHED` (MOD-03) |
| Điều kiện sau | Mỗi ghế bán được có đúng một giá phân giải trong [floor, ceiling] của hạng |
| Input | `ZONE: {zones:[{zoneId, basePriceVnd}]}`; `ROW: {rows:[{rowId, deltaBp? , deltaVnd?}]}`; `SEAT: {seats:[{mapSeatId, deltaBp?, deltaVnd?, fixedPriceVnd?}]}` |
| Output | Bảng giá phân giải theo ghế (dùng cho tô màu sơ đồ, báo giá, khóa giá) |
| Business Rules | BR-PRC-002, BR-PRC-031 |
| Main Flow | 1. Organizer mở trình tô giá trên sơ đồ (SCR-PRC-014), chọn khu/hàng/ghế. 2. Nhập giá/chênh lệch (API-PRC-006/007). 3. Xem trước giá phân giải từng ghế, cảnh báo ghế bị kẹp trần/sàn. 4. Publish cùng phiên bản (FEAT-PRC-001) |
| Alternative Flow | A1. Áp hàng loạt theo lựa chọn hình chữ nhật/lasso trên sơ đồ. A2. Sơ đồ đổi phiên bản sau mở bán (WF21) → rule tham chiếu ghế không còn bị loại khỏi phiên bản bảng giá mới, lock hiện có giữ nguyên (EC-PRC-017) |
| Exception Flow | E1. Khu/hàng/ghế không thuộc phiên bản sơ đồ của suất → `PRC_PRICE_POINT_INVALID`. E2. Vượt `pricing.max_seat_overrides` (5.000 ghế/phiên bản) → `PRC_SEAT_OVERRIDE_LIMIT` (dùng ROW/ZONE cho vùng lớn) |
| Validation | [validations.md](validations.md) §6 |
| Permissions | PERM-PRC-006 |
| Màn hình liên quan | SCR-PRC-001, SCR-PRC-014, SCR-PRC-008 |
| API dự kiến | API-PRC-006, API-PRC-007, API-PRC-008 |
| Dependencies | MOD-03 MAP (khu, hàng, ghế, `view_restriction`), MOD-02 EVT (hạng vé ánh xạ ghế) |
| Phase | Phase 4; lát cắt Phase 2: giá tĩnh theo khu ([spec-v2-mapping §2](../../04-requirements/spec-v2-mapping.md#2-ưu-tiên-5-phase-thay-cho-mvpp1p2)) |
| Acceptance Criteria | AC-PRC-033, AC-PRC-034 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-PRC-016 — Giá theo đợt mở bán

| Trường | Nội dung |
|---|---|
| Tên chức năng | Giá theo đợt mở bán (sales phase) |
| Mô tả | Rule tĩnh `SALES_PHASE`: mỗi đợt mở bán (`sales_phases` của MOD-02: presale, public, member, invite code) có hệ số hoặc giá tuyệt đối riêng theo hạng. Đợt đang mở xác định tại thời điểm khóa giá theo `catalog.sales_phase.opened/closed`; khi đợt chuyển, PRC ghi `price_history` lý do `SALES_PHASE` và phát `pricing.price.changed` |
| Mục đích | Giá presale khác giá công khai mà không phải tạo nhiều bảng giá |
| Actor | Organizer (cấu hình), System (chuyển đợt) |
| Điều kiện trước | Đợt mở bán tồn tại ở MOD-02; phiên bản bảng giá `DRAFT` |
| Điều kiện sau | Ghế được khóa ở giá của đợt đang mở; `price_locks.sales_phase_id` ghi lại |
| Input | `{phases:[{salesPhaseId, multiplierBp? , absolutePriceVnd?, ticketTierIds?}]}` |
| Output | Giá theo đợt |
| Business Rules | BR-PRC-032, BR-PRC-002 |
| Main Flow | 1. Organizer khai báo giá theo đợt (API-PRC-006). 2. Consumer `catalog.sales_phase.opened` → cập nhật đợt hiện hành, ghi lịch sử, phát `pricing.price.changed`. 3. `lockPrices` dùng giá đợt hiện hành |
| Alternative Flow | A1. Không có đợt nào mở (giữa hai đợt) → giá gốc của phiên bản. A2. Hai đợt chồng thời gian (ví dụ member presale và public) → khách chỉ được giá của đợt mà mình được vào (quyền vào đợt do MOD-02/MOD-16 kiểm tra), PRC nhận `salesPhaseId` từ BKG |
| Exception Flow | E1. `salesPhaseId` không thuộc sự kiện → `PRC_SALES_PHASE_INVALID`. E2. Đợt đóng khi hold đang mở → lock giữ giá đợt cũ (EC-PRC-018) |
| Validation | Một dòng mỗi `(salesPhaseId, ticketTierId)`; giá trong [floor, ceiling] |
| Permissions | PERM-PRC-006 |
| Màn hình liên quan | SCR-PRC-001, SCR-PRC-008 |
| API dự kiến | API-PRC-006, API-PRC-007, API-PRC-008, API-PRC-023 |
| Dependencies | MOD-02 EVT (`sales_phases`, `catalog.sales_phase.opened/closed`), MOD-04 BKG (truyền `salesPhaseId` khi tạo hold) |
| Phase | Phase 4 |
| Acceptance Criteria | AC-PRC-035 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-PRC-017 — Chính sách định giá động

| Trường | Nội dung |
|---|---|
| Tên chức năng | Chính sách định giá động (pricing policy — Strategy + rule engine) |
| Mô tả | `pricing_policies`: một chính sách có phiên bản cho một suất diễn (hoặc mọi suất của sự kiện), gồm danh sách strategy (`SALES_VELOCITY`, `TIME_TO_EVENT`, `OCCUPANCY`, `REMAINING_SEATS`, `ZONE_DEMAND`, `SLOW_ZONE_DISCOUNT`) và tham số chung: **giới hạn mức tăng giá** `maxIncreaseRatioBp` (tăng tích lũy so với giá tĩnh đã phân giải, ≤ `pricing.max_increase_ratio` nền tảng 3.000 bp), giới hạn bước `maxStepRatioBp` (≤ 1.000 bp), **khoảng thời gian tối thiểu giữa hai lần thay đổi** `minChangeIntervalSeconds` (≥ `pricing.min_change_interval_seconds` 900 s), chu kỳ đánh giá `evaluationIntervalSeconds`. Chỉ áp dụng sau khi được phê duyệt (FEAT-PRC-026) |
| Mục đích | Gom cấu hình giá động thành một đơn vị có thể duyệt, so sánh, mô phỏng và truy vết |
| Actor | Organizer (soạn), System (job áp dụng) |
| Điều kiện trước | Suất diễn có bảng giá `DYNAMIC` `PUBLISHED` |
| Điều kiện sau | Một chính sách `ACTIVE` tối đa cho mỗi suất diễn |
| Input | `{ scope: {performanceId} | {eventId}, strategies:[{type, config, enabled}], maxIncreaseRatioBp, maxStepRatioBp, minChangeIntervalSeconds, evaluationIntervalSeconds, effectiveFrom, effectiveUntil?, changeReason }` |
| Output | `policyId`, `policyVersion`, `status` |
| Business Rules | BR-PRC-003, BR-PRC-035, BR-PRC-036, BR-PRC-044, BR-PRC-034 |
| Main Flow | 1. Tạo DRAFT (API-PRC-026), có thể sao chép chính sách khác. 2. Sửa strategy, xem trước đường giá (FEAT-PRC-024). 3. Gửi duyệt (API-PRC-029) → FEAT-PRC-026. 4. Khi `ACTIVE`: job đánh giá mỗi `evaluationIntervalSeconds`, áp pipeline A6, ghi `price_adjustments` |
| Alternative Flow | A1. Chính sách mới được kích hoạt → chính sách cũ `SUPERSEDED`. A2. Organizer ngừng chính sách (API-PRC-030, có lý do) → `RETIRED`, giá giữ ở mức hiện hành |
| Exception Flow | E1. `maxIncreaseRatioBp` vượt giới hạn nền tảng → `PRC_INCREASE_CAP_EXCEEDED`. E2. `minChangeIntervalSeconds` < mức nền tảng → `PRC_INTERVAL_TOO_SHORT`. E3. Sửa khi ≠ DRAFT → `PRC_POLICY_NOT_EDITABLE`. E4. Strategy sai cấu hình → `PRC_POLICY_INVALID` |
| Validation | [validations.md](validations.md) §7 |
| Permissions | PERM-PRC-021, PERM-PRC-022, PERM-PRC-024, PERM-PRC-025 |
| Màn hình liên quan | SCR-PRC-012, SCR-PRC-013 |
| API dự kiến | API-PRC-026, API-PRC-027, API-PRC-028, API-PRC-029, API-PRC-030 |
| Dependencies | MOD-01 ACC (phê duyệt), MOD-04 BKG (tín hiệu), MOD-14 OPS (scheduler) |
| Phase | Phase 4 |
| Acceptance Criteria | AC-PRC-042, AC-PRC-043 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-PRC-018 — Điều chỉnh giá theo nhu cầu từng khu vực

| Trường | Nội dung |
|---|---|
| Tên chức năng | Điều chỉnh giá theo nhu cầu từng khu vực (zone demand) |
| Mô tả | Strategy `ZONE_DEMAND`: với mỗi khu `z` của hạng, chỉ số nhu cầu `dz = (holds + bán trong cửa sổ W của khu)/sellable_z` so với trung bình của hạng; hệ số khu `m_zone = 1 + β·clip((dz − d̄)/d̄, −1, 1)`, `β ≤ 1.500 bp`. Chỉ tính khi khu có ≥ `minSamples` lượt giữ/bán trong cửa sổ (BR-PRC-037); không đủ mẫu → hệ số 1,0. Kết quả là giá điểm giá hạng × khu |
| Mục đích | Khu "nóng" (gần sân khấu) tăng giá, khu ít quan tâm không tăng theo — thay cho một hệ số chung cả hạng |
| Actor | Organizer (cấu hình), System |
| Điều kiện trước | Chính sách `ACTIVE` có strategy `ZONE_DEMAND`; hạng có ≥ 2 khu |
| Điều kiện sau | `price_history` theo điểm giá hạng × khu khi giá đổi |
| Input | `{betaBp, windowMinutes, minSamples}` |
| Output | `m_zone` theo khu |
| Business Rules | BR-PRC-009, BR-PRC-037, BR-PRC-044 |
| Main Flow | 1. Job đọc đếm hold/bán theo khu (BKG, tổng hợp). 2. Tính `dz`, `m_zone`. 3. Áp pipeline cho từng điểm giá hạng × khu |
| Alternative Flow | A1. Khu không đủ mẫu → trung tính, ghi `price_adjustments.outcome = SKIPPED_INSUFFICIENT_DATA` một lần mỗi chu kỳ đổi trạng thái |
| Exception Flow | E1. Khu `sellable = 0` → trung tính (EC-PRC-023) |
| Validation | `betaBp` ∈ [0, 1.500]; `windowMinutes` ∈ [15, 1.440]; `minSamples` ∈ [5, 10.000] |
| Permissions | PERM-PRC-021 |
| Màn hình liên quan | SCR-PRC-013, SCR-PRC-014 (bản đồ nhiệt giá theo khu) |
| API dự kiến | API-PRC-026, API-PRC-028, API-PRC-031 |
| Dependencies | MOD-04 BKG (đếm theo khu), MOD-03 MAP (khu) |
| Phase | Phase 4 |
| Acceptance Criteria | AC-PRC-046 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-PRC-019 — Giảm giá khu vực bán chậm

| Trường | Nội dung |
|---|---|
| Tên chức năng | Giảm giá khu vực bán chậm (slow-zone discount) |
| Mô tả | Strategy `SLOW_ZONE_DISCOUNT`: khu có tỷ lệ bán (sell-through) thấp hơn `thresholdBp` so với đường kỳ vọng tại thời điểm hiện tại (theo thời gian đã mở bán), sau ít nhất `minHoursOnSale`, được giảm hệ số từng bước `stepBp` tới tối đa `maxDiscountBp`, **không thấp hơn giá sàn**. Có độ trễ (hysteresis): chỉ gỡ giảm khi sell-through vượt `thresholdBp + recoveryMarginBp`. Đây là thay đổi list price công khai, không phải voucher |
| Mục đích | Kích cầu khu ế, giảm ghế trống, không cần tạo khuyến mãi thủ công |
| Actor | Organizer (cấu hình), System |
| Điều kiện trước | Chính sách `ACTIVE` có strategy `SLOW_ZONE_DISCOUNT` |
| Điều kiện sau | Giá khu giảm theo bước, ghi lý do `POLICY` + nhân tố `slowZone` |
| Input | `{thresholdBp, minHoursOnSale, stepBp, maxDiscountBp, recoveryMarginBp}` |
| Output | `m_slow` theo khu (≤ 1,0) |
| Business Rules | BR-PRC-038, BR-PRC-002, BR-PRC-036 |
| Main Flow | 1. Job tính sell-through khu và đường kỳ vọng (tuyến tính theo thời gian bán, hoặc đường dự báo MOD-11 nếu được chọn). 2. Dưới ngưỡng → giảm thêm một bước (tôn trọng khoảng cách tối thiểu). 3. Ghi `price_adjustments` |
| Alternative Flow | A1. Khu hồi phục vượt ngưỡng + biên → tăng lại từng bước, vẫn chịu giới hạn bước và giới hạn tăng tích lũy (EC-PRC-024) |
| Exception Flow | E1. Giảm chạm sàn → dừng, `outcome = CAPPED` |
| Validation | `maxDiscountBp` ≤ 5.000; `stepBp` ≤ `maxStepRatioBp` của chính sách; `minHoursOnSale` ≥ 1 |
| Permissions | PERM-PRC-021 |
| Màn hình liên quan | SCR-PRC-013, SCR-PRC-014 |
| API dự kiến | API-PRC-026, API-PRC-028, API-PRC-031 |
| Dependencies | MOD-04 BKG; MOD-11 AIM (tùy chọn đường dự báo) |
| Phase | Phase 4 |
| Acceptance Criteria | AC-PRC-047 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-PRC-020 — Ảnh chụp giá và bảo vệ giá đơn đã xác nhận

| Trường | Nội dung |
|---|---|
| Tên chức năng | Ảnh chụp giá (price snapshot) và bảo vệ giá đơn đã xác nhận |
| Mô tả | Khi BKG tạo đơn (`PENDING_PAYMENT`) từ hold, `attachOrderSnapshot` ghi vào từng `price_locks` của hold ảnh chụp bất biến (lock vẫn `ACTIVE` tới khi hold `CONVERTED` thì `CONSUMED`): giá tĩnh đã phân giải (hạng/khu/hàng/ghế), đợt mở bán, biến thể, phiên bản bảng giá, chính sách `ACTIVE` và nhân tố tại thời điểm khóa, list price, discount phân bổ (theo khuyến mãi), phần phí phân bổ (từ PAY), final_amount sau khi loại phí không được hoàn theo BR-PAY-020. Mọi thay đổi giá/chính sách/khuyến mãi sau đó **không** sửa đơn hoặc ảnh chụp; hoàn tiền, đổi ghế phục hồi, đối soát dùng ảnh chụp (BR-PRC-039, BR-PRC-040) |
| Mục đích | Bằng chứng giá tại thời điểm mua cho khách, kế toán, khiếu nại (MOD-09 Support) và truy vết (MOD-20) |
| Actor | System (BKG gọi trong transaction tạo đơn), Customer/Accountant (xem) |
| Điều kiện trước | Hold có lock `ACTIVE` cho mọi item |
| Điều kiện sau | Mỗi `order_item` có đúng một ảnh chụp; ảnh chụp không UPDATE được (trigger) |
| Input | `orderId`, `holdId`, breakdown từ `applyOffers`, phí từ PAY |
| Output | Ảnh chụp theo item; API-PRC-036 trả cho người có quyền |
| Business Rules | BR-PRC-029, BR-PRC-039, BR-PRC-040 |
| Main Flow | 1. BKG tạo đơn → `applyOffers` (API-PRC-024) → `attachOrderSnapshot(tx, holdId, orderId, breakdown)` (API-PRC-023) ghi ảnh chụp. 2. BKG ghi `order_items.unit_price`, `discount_amount`, `fee_amount`, `final_amount` từ cùng breakdown. 3. Khách/Accountant xem qua API-PRC-036 |
| Alternative Flow | A1. Đơn `EXPIRED`/`CANCELLED` → ảnh chụp giữ lại làm lịch sử (không xóa). A2. Recovery đổi ghế (MOD-12) → ghế mới gắn đơn gốc, giá áp dụng theo phương án được duyệt; ảnh chụp gốc giữ nguyên, chênh lệch xử lý qua PAY |
| Exception Flow | E1. Yêu cầu sửa giá đơn đã xác nhận (API nội bộ bất kỳ) → `PRC_ORDER_PRICE_IMMUTABLE`. E2. Không tìm thấy ảnh chụp → `PRC_SNAPSHOT_NOT_FOUND` |
| Validation | Σ `final_amount` item = tổng đơn (INV-010) |
| Permissions | PERM-PRC-030 |
| Màn hình liên quan | SCR-PRC-018, SCR-PRC-017 |
| API dự kiến | API-PRC-023, API-PRC-024, API-PRC-036 |
| Dependencies | MOD-04 BKG, MOD-08 PAY (phí), MOD-20 TTM (truy vết), MOD-09 TKT (hỗ trợ khiếu nại) |
| Phase | Phase 4; lát cắt Phase 2 (snapshot giá vào đơn) |
| Acceptance Criteria | AC-PRC-048, AC-PRC-049, AC-PRC-057 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-PRC-021 — Chi tiết giá và phí trước thanh toán

| Trường | Nội dung |
|---|---|
| Tên chức năng | Chi tiết giá và phí trước thanh toán (checkout breakdown) |
| Mô tả | Báo giá (API-PRC-010) với `holdId` trả đầy đủ: list price từng ghế (kèm nguồn giá: hạng/khu/hàng/ghế, biến thể, đợt), từng discount (tên ưu đãi), **từng dòng phí** do MOD-08 tính theo `fee_policies` (phí dịch vụ, phí nền tảng — kèm `feePolicyVersion`), tạm tính, tổng. Tổng hiển thị phải bằng tổng đơn BKG tạo nếu không có gì thay đổi; nếu phí/ưu đãi đổi giữa báo giá và tạo đơn → BKG trả `PRC_QUOTE_STALE` kèm breakdown mới để khách xác nhận lại |
| Mục đích | Không có phí ẩn; khách biết chính xác số tiền trước khi thanh toán (INV-010) |
| Actor | Customer |
| Điều kiện trước | Hold `ACTIVE` của chính khách |
| Điều kiện sau | Không đổi dữ liệu (báo giá không reserve) |
| Input | `holdId`, `codes[]` |
| Output | `{ items[], discounts[], fees:[{feeType, amountVnd, feePolicyVersion}], subtotalVnd, totalDiscountVnd, totalFeeVnd, totalVnd, quoteHash }` |
| Business Rules | BR-PRC-001, BR-PRC-007, BR-PRC-041 |
| Main Flow | 1. Checkout gọi API-PRC-010 với `holdId`. 2. PRC lấy giá khóa, tính ưu đãi (không reserve), gọi port tính phí của MOD-08. 3. Trả breakdown + `quoteHash`. 4. BKG tạo đơn kèm `quoteHash`; lệch → `PRC_QUOTE_STALE` |
| Alternative Flow | A1. Đơn 0 đồng (vé miễn phí) → không có dòng phí nếu chính sách phí miễn |
| Exception Flow | E1. MOD-08 không tính được phí → báo giá lỗi 503 `GEN_SERVICE_UNAVAILABLE`, checkout không cho thanh toán (không hiển thị tổng thiếu phí) |
| Validation | `totalVnd = subtotal − discount + fee ≥ 0` |
| Permissions | PERM-PRC-010 |
| Màn hình liên quan | SCR-PRC-007 |
| API dự kiến | API-PRC-010 |
| Dependencies | MOD-08 PAY (port tính phí), MOD-04 BKG |
| Phase | Phase 4; lát cắt Phase 2: tạm tính, phí, tổng |
| Acceptance Criteria | AC-PRC-050 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-PRC-022 — So sánh hiệu quả chính sách giá

| Trường | Nội dung |
|---|---|
| Tên chức năng | So sánh hiệu quả các chính sách giá |
| Mô tả | So sánh hai hay nhiều chính sách (các phiên bản đã `ACTIVE` trên cùng hoặc khác suất diễn) theo cùng bộ chỉ số trong khoảng thời gian chúng có hiệu lực: doanh thu (Σ giá sau giảm trước phí từ ảnh chụp), số vé, giá bình quân, tốc độ bán, tỷ lệ lấp đầy, tỷ lệ hold → đơn đã thanh toán, số lần đổi giá, biên độ đổi. Dữ liệu từ `price_locks`, `price_history`, `price_adjustments` và read model phân tích của MOD-11. Kết quả mang cờ `insufficientData` khi mỗi bên < `pricing.analytics_min_orders` (30) đơn |
| Mục đích | Chọn chính sách dựa trên dữ liệu, không cảm tính |
| Actor | Analyst, Organizer, Accountant |
| Điều kiện trước | Có ≥ 2 chính sách đã từng `ACTIVE` trong scope |
| Điều kiện sau | Không đổi dữ liệu |
| Input | `policyIds[]` (2–4), `metrics[]?`, `from?`, `to?` |
| Output | Bảng chỉ số theo chính sách + chênh lệch + cờ dữ liệu |
| Business Rules | BR-PRC-043 |
| Main Flow | 1. API-PRC-032. 2. Tổng hợp theo khoảng hiệu lực mỗi chính sách. 3. Hiển thị bảng/biểu đồ (SCR-PRC-015/016) |
| Alternative Flow | A1. Xuất báo cáo qua khung báo cáo MOD-11 |
| Exception Flow | E1. Chính sách ngoài scope → 404 `GEN_NOT_FOUND`. E2. Khoảng thời gian > 400 ngày → `PRC_RANGE_TOO_LARGE` |
| Validation | 2 ≤ `policyIds` ≤ 4 |
| Permissions | PERM-PRC-027 |
| Màn hình liên quan | SCR-PRC-015, SCR-PRC-016 |
| API dự kiến | API-PRC-032 |
| Dependencies | MOD-11 AIM (read model phân tích, xuất báo cáo) |
| Phase | Phase 4 |
| Acceptance Criteria | AC-PRC-052 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-PRC-023 — Dự báo doanh thu

| Trường | Nội dung |
|---|---|
| Tên chức năng | Dự báo doanh thu (revenue forecast) |
| Mô tả | Ước lượng doanh thu đến khi đóng bán của một suất diễn theo chính sách hiện hành hoặc một chính sách DRAFT: PRC gửi giá hiện hành, đường giá dự kiến (pipeline A6 chạy trên tín hiệu dự báo) và tồn kho tới dịch vụ dự báo nhu cầu của MOD-11; nhận khoảng ước lượng (P10/P50/P90) kèm phiên bản mô hình. Khi MOD-11 chưa có mô hình được duyệt (MOD-11 thuộc Phase 5), dùng **baseline** ngoại suy tốc độ bán EWMA và ghi rõ `method = BASELINE_EWMA` |
| Mục đích | Organizer/Accountant đánh giá kế hoạch doanh thu trước khi đổi chính sách |
| Actor | Organizer, Accountant, Analyst |
| Điều kiện trước | Suất diễn `ON_SALE` hoặc `SCHEDULED` có bảng giá `PUBLISHED` |
| Điều kiện sau | Kết quả lưu ở `predictions` của MOD-11 (khi dùng mô hình) hoặc trả trực tiếp (baseline) |
| Input | `performanceId`, `policyId?`, `horizon` (đến đóng bán) |
| Output | `{ method, modelVersion?, revenueP10Vnd, revenueP50Vnd, revenueP90Vnd, ticketsP50, assumptions[] }` |
| Business Rules | BR-PRC-043, BR-PRC-045 |
| Main Flow | 1. API-PRC-033. 2. PRC dựng đường giá theo chính sách. 3. Gọi dịch vụ dự báo MOD-11. 4. Trả kết quả gắn nhãn "ước lượng" |
| Alternative Flow | A1. MOD-11 chưa sẵn sàng → baseline EWMA |
| Exception Flow | E1. MOD-11 lỗi khi đã chọn mô hình → 503 `PRC_FORECAST_UNAVAILABLE`, không ảnh hưởng giá đang bán |
| Validation | `horizon` ≤ thời điểm đóng bán |
| Permissions | PERM-PRC-028 |
| Màn hình liên quan | SCR-PRC-015, SCR-PRC-016, SCR-PRC-017 |
| API dự kiến | API-PRC-033 |
| Dependencies | MOD-11 AIM (dự báo nhu cầu, Phase 5) |
| Phase | Phase 4 (baseline EWMA); dự báo bằng mô hình khi MOD-11 sẵn sàng (Phase 5) |
| Acceptance Criteria | AC-PRC-053 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-PRC-024 — Mô phỏng thay đổi giá

| Trường | Nội dung |
|---|---|
| Tên chức năng | Mô phỏng thay đổi giá (what-if) |
| Mô tả | Chạy pipeline giá thuần (`pricing-core`) trên một chính sách DRAFT/so sánh với chính sách hiện hành, với chuỗi tín hiệu lịch sử của suất (hoặc chuỗi tổng hợp), trả đường giá theo thời gian, số lần đổi, biên độ, doanh thu ước tính theo độ co giãn ước lượng từ dữ liệu chuyển đổi (FEAT-PRC-025). Kịch bản lớn (mô phỏng hành vi khách, hàng đợi) chuyển sang MOD-19 Event Digital Twin — luồng WF27 (WF-GEN-027). **Không ghi** vào `price_tables`, `price_history`, `price_adjustments` thật (BR-PRC-043, INV-012) |
| Mục đích | Thử chính sách trước khi gửi duyệt |
| Actor | Organizer, Analyst |
| Điều kiện trước | Chính sách DRAFT hoặc `ACTIVE` trong scope |
| Điều kiện sau | Không đổi dữ liệu vận hành |
| Input | `policyId` hoặc `policyDraft`, `baselinePolicyId?`, `signalSource: HISTORICAL | SYNTHETIC`, `seed` |
| Output | `{ pricePaths[], changesCount, maxStepObservedBp, estRevenueVnd, elasticityUsed, deterministicSeed }` |
| Business Rules | BR-PRC-043, BR-PRC-044 |
| Main Flow | 1. API-PRC-034. 2. Chạy pipeline A6 trong bộ nhớ trên chuỗi tín hiệu theo seed. 3. Trả kết quả; cùng seed và đầu vào → cùng kết quả |
| Alternative Flow | A1. "Mô phỏng đầy đủ" → tạo kịch bản ở MOD-19 với chính sách làm tham số (gọi API của MOD-19) |
| Exception Flow | E1. Chuỗi tín hiệu > 10.000 điểm → `PRC_SIMULATION_TOO_LARGE` (dùng MOD-19) |
| Validation | `seed` số nguyên; chuỗi ≤ 10.000 điểm |
| Permissions | PERM-PRC-029 |
| Màn hình liên quan | SCR-PRC-013, SCR-PRC-015 |
| API dự kiến | API-PRC-034 |
| Dependencies | MOD-19 TWN (mô phỏng đầy đủ), MOD-11 AIM (tùy chọn) |
| Phase | Phase 4 (mô phỏng nhanh); mô phỏng đầy đủ cần MOD-19 (Phase 5) |
| Acceptance Criteria | AC-PRC-054 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-PRC-025 — Tỷ lệ chuyển đổi theo giá

| Trường | Nội dung |
|---|---|
| Tên chức năng | Đánh giá tỷ lệ chuyển đổi theo giá |
| Mô tả | Tỷ lệ chuyển đổi theo dải giá (bậc 5% quanh giá gốc) và theo điểm giá: `hold → đã thanh toán` = lock `CONSUMED` của đơn `PAID` / lock tạo ra; tùy chọn `xem → giữ` khi MOD-11 có số liệu lượt xem sơ đồ. Ước lượng độ co giãn đơn giản (hồi quy log-log trên các dải đủ mẫu) dùng cho FEAT-PRC-024. Chỉ dữ liệu tổng hợp, không PII |
| Mục đích | Biết mức giá nào làm khách bỏ giỏ |
| Actor | Analyst, Organizer |
| Điều kiện trước | Suất có dữ liệu bán |
| Điều kiện sau | Không đổi dữ liệu |
| Input | `performanceId`, `ticketTierId?`, `zoneId?`, `from`, `to`, `bandBp?` |
| Output | `{ bands:[{priceFromVnd, priceToVnd, holds, paidOrders, conversionBp, insufficientData}], elasticity?, confidence? }` |
| Business Rules | BR-PRC-043 |
| Main Flow | 1. API-PRC-035. 2. Tổng hợp từ `price_locks` + trạng thái đơn (read model). 3. Trả dải + độ co giãn nếu đủ ≥ 3 dải có ≥ 30 lock |
| Alternative Flow | A1. Không đủ dữ liệu → chỉ trả dải, `elasticity = null` |
| Exception Flow | E1. Khoảng thời gian > 400 ngày → `PRC_RANGE_TOO_LARGE` |
| Validation | `bandBp` ∈ [100, 2.000] |
| Permissions | PERM-PRC-027 |
| Màn hình liên quan | SCR-PRC-015, SCR-PRC-016 |
| API dự kiến | API-PRC-035 |
| Dependencies | MOD-04 BKG (trạng thái đơn qua read model), MOD-11 AIM (lượt xem — tùy chọn) |
| Phase | Phase 4 |
| Acceptance Criteria | AC-PRC-055, AC-PRC-057 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-PRC-026 — Phê duyệt chính sách giá trước khi áp dụng

| Trường | Nội dung |
|---|---|
| Tên chức năng | Phê duyệt chính sách giá trước khi áp dụng |
| Mô tả | Gửi duyệt chính sách (API-PRC-029) → PRC đặt `PENDING_APPROVAL` và tạo approval request (subject `PRICING_POLICY`, kèm tóm tắt: strategy, giới hạn tăng, khoảng cách, kết quả mô phỏng gần nhất) ở **engine phê duyệt chung của MOD-01**. PRC phản ứng `identity.approval.approved` → `APPROVED` (rồi `ACTIVE` tại `effectiveFrom` khi suất `ON_SALE`) và phát `pricing.policy.approved`; `identity.approval.rejected` → `DRAFT` kèm lý do. Chính sách vượt ngưỡng nền tảng (ví dụ giới hạn tăng > 2.000 bp) cần thêm bước duyệt của Admin (cấu hình `approval_policies` hai cấp ở MOD-01) |
| Mục đích | Không chính sách giá nào chạy trên giá thật mà chưa được người thứ hai duyệt |
| Actor | Organizer (gửi), Accountant (duyệt qua MOD-01), Admin (bước 2 khi vượt ngưỡng), System |
| Điều kiện trước | Chính sách DRAFT hợp lệ |
| Điều kiện sau | Chỉ chính sách `APPROVED`/`ACTIVE` được job áp dụng |
| Input | `policyId`, `submitNote?`; kết quả từ MOD-01 |
| Output | Trạng thái chính sách; `pricing.policy.approved` |
| Business Rules | BR-PRC-034, BR-PRC-030 |
| Main Flow | 1. Organizer gửi duyệt. 2. MOD-01 điều phối duyệt, thông báo qua Notification Center MOD-14. 3. Approved → PRC chuyển trạng thái, phát event (outbox), audit |
| Alternative Flow | A1. Organizer rút yêu cầu → `DRAFT`, hủy request. A2. `effectiveFrom` đã qua khi duyệt → kích hoạt ngay nếu suất `ON_SALE` |
| Exception Flow | E1. Kích hoạt khi chưa duyệt → `PRC_POLICY_NOT_APPROVED`. E2. Kết quả duyệt trùng/sai thứ tự → chuyển có điều kiện, bỏ qua (EC-PRC-020). E3. Suất đã kết thúc khi duyệt → `RETIRED` (EC-PRC-019) |
| Validation | Chính sách phải qua validation §7 trước khi gửi |
| Permissions | PERM-PRC-022, PERM-PRC-023 |
| Màn hình liên quan | SCR-PRC-013, SCR-PRC-006 |
| API dự kiến | API-PRC-029, API-PRC-037 |
| Dependencies | MOD-01 ACC (engine phê duyệt `approval_requests`), MOD-14 OPS (thông báo) |
| Phase | Phase 4 |
| Acceptance Criteria | AC-PRC-039, AC-PRC-040, AC-PRC-041 |
| Implementation Status | ⬜ Not Started (Planned) |

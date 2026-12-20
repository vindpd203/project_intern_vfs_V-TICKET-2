# User Stories — MOD-07 Dynamic Pricing Engine (PRC)

> AC chi tiết tại [acceptance-criteria.md](acceptance-criteria.md).

## Epic

| Epic | Mô tả | User stories |
|---|---|---|
| EP-PRC-A Cấu hình giá | Bảng giá, giá gốc, theo suất, khu/hàng/ghế, đợt mở bán, biến thể, trần/sàn, khóa giá, lịch sử | US-PRC-001, US-PRC-005 … US-PRC-007, US-PRC-010, US-PRC-012, US-PRC-013, US-PRC-017, US-PRC-019, US-PRC-020, US-PRC-034 |
| EP-PRC-B Áp dụng ưu đãi | Áp voucher/khuyến mãi do MOD-02 cấu hình (phần cấu hình: Deprecated → MOD-02 §2.7) | US-PRC-008, US-PRC-009, US-PRC-011, US-PRC-018 |
| EP-PRC-C Kết hợp ưu đãi | Thực thi luật kết hợp, tổ hợp tốt nhất | US-PRC-014, US-PRC-015 |
| EP-PRC-D Định giá động | Chính sách, nhân tố, giới hạn, đóng băng | US-PRC-002 … US-PRC-004, US-PRC-016, US-PRC-021 … US-PRC-025 |
| EP-PRC-E Bảo vệ giá | Ảnh chụp giá, phí trước thanh toán, lý do thay đổi | US-PRC-026 … US-PRC-028 |
| EP-PRC-F Phân tích và phê duyệt | So sánh, dự báo, mô phỏng, chuyển đổi, phê duyệt chính sách | US-PRC-029 … US-PRC-033 |

## Definition of Done (chung)

1. Unit test (Jest) cho pipeline giá và engine tổ hợp, gồm property-based test so với brute force.
2. Integration test PostgreSQL (Testcontainers) cho mọi bộ đếm có điều kiện và trigger bất biến.
3. Concurrency test cho bộ đếm voucher/Early Bird trước khi bật trên môi trường staging.
4. Mọi số tiền là BIGINT VND; không có float trong code tính tiền (lint rule).
5. Audit qua `AuditService` (bảng kernel `audit_logs`) cho hành động quản trị; tài liệu API/permission cập nhật.
6. Chức năng phân tích/mô phỏng không ghi vào bảng giá vận hành (BR-PRC-043).

## Danh sách

| US | As a | I want | So that | Diễn giải | Epic | Feature | Phase | Dependencies | AC |
|---|---|---|---|---|---|---|---|---|---|
| US-PRC-001 | Organizer | to define a versioned price per ticket tier | every sale uses one auditable price source | Bảng giá theo tier, có phiên bản | EP-PRC-A | FEAT-PRC-001 | Phase 4 (lát cắt Phase 2) | MOD-02 EVT | AC-PRC-001, AC-PRC-002 |
| US-PRC-002 | Organizer | prices to follow aggregated demand within limits | revenue reflects real demand without shocking buyers | Giá theo tốc độ bán, có giới hạn bước | EP-PRC-D | FEAT-PRC-002 | Phase 4 | MOD-04, MOD-05 | AC-PRC-003, AC-PRC-004 |
| US-PRC-003 | Organizer | a published time schedule of prices | buyers can plan when to buy | Giá theo lịch công bố | EP-PRC-D | FEAT-PRC-003 | Phase 4 | — | AC-PRC-005, AC-PRC-006 |
| US-PRC-004 | Organizer | prices to step up as a tier sells out | scarce seats earn more | Giá theo tồn kho, bậc đơn điệu | EP-PRC-D | FEAT-PRC-004 | Phase 4 | MOD-04 | AC-PRC-007 |
| US-PRC-005 | Accountant | to approve floor/ceiling and dynamic pricing set by someone else | pricing risk is controlled | Duyệt trần/sàn, không tự duyệt | EP-PRC-A | FEAT-PRC-005 | Phase 4 | MOD-01 | AC-PRC-008, AC-PRC-009, AC-PRC-032 |
| US-PRC-006 | Customer | the price I saw when holding seats to stay the same until my hold ends | I am not surprised at payment | Khóa giá theo hold | EP-PRC-A | FEAT-PRC-006 | Phase 4 (lát cắt Phase 2) | MOD-04 | AC-PRC-010, AC-PRC-011, AC-PRC-012, AC-PRC-030 |
| US-PRC-007 | Customer | to see when and why prices changed | I trust the price is not arbitrary | Lịch sử giá công khai | EP-PRC-A | FEAT-PRC-007 | Phase 4 | — | AC-PRC-013, AC-PRC-014 |
| US-PRC-008 | Customer | to apply a voucher once even if I retry | I am charged correctly | Áp voucher idempotent, trả lượt khi đơn hết hạn | EP-PRC-B | FEAT-PRC-008 | Phase 4 | MOD-04 | AC-PRC-015, AC-PRC-017 |
| US-PRC-009 | Organizer | the usage limit and budget I configured in MOD-02 to be enforced exactly at checkout | promotion cost never exceeds plan | Giới hạn lượt/ngân sách được thực thi chính xác khi tải cao (cấu hình và duyệt khuyến mãi: Deprecated (ADR-014) → MOD-02 §2.7) | EP-PRC-B | FEAT-PRC-008 | Phase 4 | MOD-02 | AC-PRC-016 |
| US-PRC-010 | Customer đi nhóm | a published group price when I hold 4–6 seats of the same tier | going together is cheaper | Giá nhóm công khai tự áp khi giữ đủ số ghế (khuyến mãi nhóm do MOD-02 cấu hình áp qua FEAT-PRC-008, AC-PRC-018) | EP-PRC-A | FEAT-PRC-009 | Phase 4 | MOD-06 | AC-PRC-036 |
| US-PRC-011 | Organizer | a short flash sale with a fixed number of discounted tickets | I can boost demand at a controlled cost | **Deprecated (ADR-014) → MOD-02 §2.7 Promotion Management** (flash sale là khuyến mãi) | EP-PRC-B | FEAT-PRC-010 | — | MOD-02 | AC-PRC-019 |
| US-PRC-012 | Customer | an early-bird price until a date or the first N seats | buying early is rewarded | Giá Early Bird (biến thể giá công khai, đếm suất chính xác) | EP-PRC-A | FEAT-PRC-011 | Phase 4 | MOD-04 | AC-PRC-020, AC-PRC-037 |
| US-PRC-013 | Customer hội viên | the published member price applied automatically when I hold seats | my loyalty is recognised | Giá thành viên công khai, không cộng dồn với biến thể khác | EP-PRC-A | FEAT-PRC-012 | Phase 4 | MOD-01 | AC-PRC-021, AC-PRC-038 |
| US-PRC-014 | Organizer | the stacking rules I declared in MOD-02 to be enforced at checkout | offers never combine in ways I did not intend | Thực thi cộng dồn, nhóm loại trừ, trần 50% (khai báo: Deprecated (ADR-014) → MOD-02 §2.7) | EP-PRC-C | FEAT-PRC-013 | Phase 4 | MOD-02 | AC-PRC-022, AC-PRC-023, AC-PRC-024 |
| US-PRC-015 | Customer | the system to pick the best valid combination of my offers | I don't have to calculate it myself | Tự chọn tổ hợp tốt nhất, tất định | EP-PRC-C | FEAT-PRC-014 | Phase 4 | — | AC-PRC-025, AC-PRC-026, AC-PRC-027 |
| US-PRC-016 | Operator | to freeze dynamic pricing during an incident | prices don't react to corrupted signals | Đóng băng giá động | EP-PRC-D | FEAT-PRC-002 | Phase 4 | — | AC-PRC-028 |
| US-PRC-017 | Analyst | internal price history with rule and signal details | I can evaluate pricing strategies | Lịch sử giá nội bộ | EP-PRC-A | FEAT-PRC-007 | Phase 4 | — | AC-PRC-013 |
| US-PRC-018 | Admin | to suspend a promotion that violates platform policy | abuse stops without breaking orders in progress | **Deprecated (ADR-014) → MOD-02 §2.7 Promotion Management**; PRC chỉ giữ hành vi "redemption `RESERVED` hoàn tất bình thường" | EP-PRC-B | FEAT-PRC-008 | — | MOD-02 | AC-PRC-031 |
| US-PRC-019 | Organizer | to price zones, rows and individual seats on the seat map | better locations earn more without creating extra ticket tiers | Giá theo khu, hàng, ghế; ưu tiên ghế > hàng > khu > hạng | EP-PRC-A | FEAT-PRC-015 | Phase 4 (lát cắt Phase 2: theo khu) | MOD-03 | AC-PRC-033, AC-PRC-034 |
| US-PRC-020 | Organizer | a different price for each sales phase | presale and public sale are priced on purpose | Giá theo đợt mở bán, chuyển giá tự động khi đợt mở | EP-PRC-A | FEAT-PRC-016 | Phase 4 | MOD-02 | AC-PRC-035 |
| US-PRC-021 | Organizer | to cap the total price increase and the minimum time between changes in my policy | buyers are never shocked by runaway prices | Giới hạn mức tăng tích lũy, khoảng cách tối thiểu giữa hai lần đổi | EP-PRC-D | FEAT-PRC-017 | Phase 4 | MOD-01 | AC-PRC-042, AC-PRC-043 |
| US-PRC-022 | Organizer | prices to react to occupancy and to the absolute number of seats left | the last seats are priced for their scarcity | Giá theo tỷ lệ lấp đầy và số ghế còn lại | EP-PRC-D | FEAT-PRC-004 | Phase 4 | MOD-04 | AC-PRC-044 |
| US-PRC-023 | Organizer | price steps defined relative to the performance start time | the schedule still holds if the show is postponed | Giá theo thời gian tới sự kiện | EP-PRC-D | FEAT-PRC-003 | Phase 4 | MOD-02 | AC-PRC-045 |
| US-PRC-024 | Organizer | hot zones to be priced separately from cold zones of the same tier | demand is captured where it really is | Giá theo nhu cầu từng khu, đủ mẫu mới điều chỉnh | EP-PRC-D | FEAT-PRC-018 | Phase 4 | MOD-04, MOD-03 | AC-PRC-046 |
| US-PRC-025 | Organizer | slow-selling zones to be discounted automatically within limits | fewer seats stay empty | Giảm giá khu bán chậm, không dưới giá sàn | EP-PRC-D | FEAT-PRC-019 | Phase 4 | MOD-04 | AC-PRC-047 |
| US-PRC-026 | Customer | the price of my confirmed order never to change and to be able to see what I paid for | I can trust the purchase and claim refunds correctly | Không đổi giá đơn đã xác nhận, ảnh chụp giá | EP-PRC-E | FEAT-PRC-020 | Phase 4 (lát cắt Phase 2) | MOD-04, MOD-08 | AC-PRC-048, AC-PRC-049, AC-PRC-057 |
| US-PRC-027 | Customer | every fee listed before I pay | there are no hidden charges | Chi tiết giá và phí trước thanh toán | EP-PRC-E | FEAT-PRC-021 | Phase 4 (lát cắt Phase 2) | MOD-08 | AC-PRC-050 |
| US-PRC-028 | Accountant | a recorded reason for every price change | I can explain any price to auditors and customers | Lý do thay đổi giá bắt buộc, đề xuất bị bỏ qua cũng được ghi | EP-PRC-E | FEAT-PRC-007 | Phase 4 | — | AC-PRC-051 |
| US-PRC-029 | Analyst | to compare pricing policies on the same metrics | we keep the policy that works | So sánh hiệu quả chính sách, cờ thiếu dữ liệu | EP-PRC-F | FEAT-PRC-022 | Phase 4 | MOD-11 | AC-PRC-052 |
| US-PRC-030 | Accountant | a revenue forecast range for a performance under a policy | I can plan cash flow | Dự báo doanh thu P10/P50/P90, ghi phương pháp | EP-PRC-F | FEAT-PRC-023 | Phase 4 | MOD-11 | AC-PRC-053 |
| US-PRC-031 | Organizer | to simulate a price change before submitting it | I see the price path and revenue impact first | Mô phỏng thay đổi giá, không ghi giá thật | EP-PRC-F | FEAT-PRC-024 | Phase 4 | MOD-19 | AC-PRC-054 |
| US-PRC-032 | Analyst | conversion rates by price band | I know at which price buyers abandon | Tỷ lệ chuyển đổi theo giá, chỉ dữ liệu tổng hợp | EP-PRC-F | FEAT-PRC-025 | Phase 4 | — | AC-PRC-055, AC-PRC-057 |
| US-PRC-033 | Accountant | to approve a pricing policy before it touches real prices | pricing risk is reviewed by a second person | Phê duyệt chính sách qua engine MOD-01 | EP-PRC-F | FEAT-PRC-026 | Phase 4 | MOD-01 | AC-PRC-039, AC-PRC-040, AC-PRC-041 |
| US-PRC-034 | Organizer | to copy a performance's price table to another performance | repeated shows are priced quickly and consistently | Giá theo suất diễn, sao chép giữa các suất | EP-PRC-A | FEAT-PRC-001 | Phase 4 | MOD-02, MOD-03 | AC-PRC-056 |

# Business Rules — MOD-07 Dynamic Pricing Engine (PRC)

> Phân loại theo [business-invariants.md](../../03-business-analysis/business-invariants.md) §1. Các tham số "Configurable Policy" có mặc định đề xuất, cấu hình theo nền tảng (Super Admin, PERM-PRC-020), theo chính sách định giá hoặc theo event. Tham số khuyến mãi (ngưỡng duyệt, `restore_on_refund`) thuộc MOD-02 từ ADR-014.

## 1. Tóm tắt

| BR | Tên | Loại | Features | Test cases |
|---|---|---|---|---|
| BR-PRC-001 | Giá tính phía server | Invariant ref (INV-010) | FEAT-PRC-006 | TC-PRC-017 |
| BR-PRC-002 | Sàn ≤ list price ≤ trần | Business Rule | FEAT-PRC-001, 005 | TC-PRC-003, TC-PRC-004, TC-PRC-011 |
| BR-PRC-003 | Giới hạn tần suất và biên độ đổi giá | Configurable Policy | FEAT-PRC-001…004 | TC-PRC-006, TC-PRC-007 |
| BR-PRC-004 | Mọi thay đổi giá ghi lịch sử append-only | Business Rule | FEAT-PRC-007 | TC-PRC-019 |
| BR-PRC-005 | Giá khóa tại thời điểm tạo hold | Business Rule | FEAT-PRC-006 | TC-PRC-015, TC-PRC-016 |
| BR-PRC-006 | Giá đổi giữa lúc xem và giữ → xác nhận lại | Business Rule | FEAT-PRC-006 | TC-PRC-018 |
| BR-PRC-007 | Minh bạch giá với khách | Business Rule | FEAT-PRC-006, 007 | TC-PRC-020 |
| BR-PRC-008 | Dừng giá động khi không bán hoặc bị đóng băng | Business Rule | FEAT-PRC-002…004 | TC-PRC-041, TC-PRC-050 |
| BR-PRC-009 | Cấm định giá cá nhân hóa | Business Rule | FEAT-PRC-002, 012 | TC-PRC-051 |
| BR-PRC-010 | Đoạn thời gian không chồng lấn | Business Rule | FEAT-PRC-003 | TC-PRC-008, TC-PRC-009 |
| BR-PRC-011 | Bậc tồn kho đơn điệu | Business Rule | FEAT-PRC-004 | TC-PRC-010 |
| BR-PRC-012 | Thứ tự pipeline và làm tròn | Technical Constraint | FEAT-PRC-001…005 | TC-PRC-052 |
| BR-PRC-013 | Trần/sàn và DYNAMIC cần duyệt qua engine MOD-01 | Business Rule | FEAT-PRC-001, 005 | TC-PRC-012, TC-PRC-013 |
| BR-PRC-014 | Áp voucher idempotent | Business Rule | FEAT-PRC-008 | TC-PRC-022, TC-PRC-023 |
| BR-PRC-015 | Bộ đếm lượt/số lượng/ngân sách không vượt giới hạn | Technical Constraint | FEAT-PRC-008, 011 | TC-PRC-024, TC-PRC-044, TC-PRC-059 |
| BR-PRC-016 | Vòng đời reservation gắn vòng đời đơn | Business Rule | FEAT-PRC-008 | TC-PRC-027, TC-PRC-028, TC-PRC-029 |
| BR-PRC-017 | Điều kiện số lượng nhóm (giá nhóm và khuyến mãi nhóm) | Configurable Policy | FEAT-PRC-008, 009 | TC-PRC-030, TC-PRC-058 |
| BR-PRC-018 | Flash sale: khung giờ + số lượng — **Deprecated (ADR-014) → MOD-02 §2.7** | Business Rule | FEAT-PRC-010 | TC-PRC-031 |
| BR-PRC-019 | Giá Early Bird: hạn ngày hoặc N ghế đầu | Business Rule | FEAT-PRC-011 | TC-PRC-032, TC-PRC-059, TC-PRC-060 |
| BR-PRC-020 | Tư cách hội viên xác định phía server, chụp tại lúc khóa giá | Business Rule | FEAT-PRC-012 | TC-PRC-033, TC-PRC-061 |
| BR-PRC-021 | Luật cộng dồn ưu đãi | Configurable Policy | FEAT-PRC-013, 014 | TC-PRC-034, TC-PRC-035 |
| BR-PRC-022 | Trần tổng giảm và tổng ≥ 0 | Configurable Policy (+ INV-010) | FEAT-PRC-013 | TC-PRC-036, TC-PRC-037 |
| BR-PRC-023 | Tự chọn tổ hợp tốt nhất, tie-break tất định | Business Rule | FEAT-PRC-014 | TC-PRC-038, TC-PRC-039 |
| BR-PRC-024 | Tìm kiếm có giới hạn và fallback | Technical Constraint | FEAT-PRC-014 | TC-PRC-040 |
| BR-PRC-025 | Ngân sách khuyến mãi được thực thi khi áp dụng | Business Rule | FEAT-PRC-008 | TC-PRC-044 |
| BR-PRC-026 | Ngưỡng duyệt khuyến mãi — **Deprecated (ADR-014) → MOD-02 §2.7** | Configurable Policy | FEAT-PRC-008…012 | TC-PRC-043 |
| BR-PRC-027 | Bảng giá đã công bố bất biến | Business Rule | FEAT-PRC-001 | TC-PRC-002 |
| BR-PRC-028 | Tiền là số nguyên VND | Technical Constraint | FEAT-PRC-001, 013 | TC-PRC-049 |
| BR-PRC-029 | Hoàn tiền theo giá đã trả, phân bổ giảm theo item | Business Rule | FEAT-PRC-006, 013 | TC-PRC-048 |
| BR-PRC-030 | Audit hành động quản trị giá (qua `AuditService`) | Invariant ref (INV-013) | FEAT-PRC-001, 005, 017, 026 | TC-PRC-053 |
| BR-PRC-031 | Thứ tự phân giải giá SEAT > ROW > ZONE > hạng | Business Rule | FEAT-PRC-015, 001 | TC-PRC-054, TC-PRC-055, TC-PRC-056 |
| BR-PRC-032 | Giá theo đợt mở bán đang mở | Business Rule | FEAT-PRC-016 | TC-PRC-057 |
| BR-PRC-033 | Biến thể giá công khai, không cộng dồn, không nhận định danh | Business Rule | FEAT-PRC-009, 011, 012 | TC-PRC-061, TC-PRC-062 |
| BR-PRC-034 | Chính sách giá chỉ áp dụng sau phê duyệt | Business Rule | FEAT-PRC-005, 017, 026 | TC-PRC-063, TC-PRC-064, TC-PRC-066 |
| BR-PRC-035 | Giới hạn mức tăng giá tích lũy | Configurable Policy | FEAT-PRC-017 | TC-PRC-067 |
| BR-PRC-036 | Khoảng cách tối thiểu giữa hai lần thay đổi theo chính sách | Configurable Policy | FEAT-PRC-002…004, 017…019 | TC-PRC-068, TC-PRC-069, TC-PRC-085 |
| BR-PRC-037 | Nhu cầu theo khu chỉ dùng khi đủ mẫu | Business Rule | FEAT-PRC-018 | TC-PRC-072 |
| BR-PRC-038 | Giảm giá khu bán chậm có giới hạn và độ trễ | Configurable Policy | FEAT-PRC-019 | TC-PRC-073 |
| BR-PRC-039 | Không thay đổi giá đơn đã xác nhận | Business Rule (hỗ trợ INV-010) | FEAT-PRC-020 | TC-PRC-074, TC-PRC-075 |
| BR-PRC-040 | Ảnh chụp giá đầy đủ và bất biến | Business Rule | FEAT-PRC-020 | TC-PRC-076, TC-PRC-084 |
| BR-PRC-041 | Hiển thị đầy đủ phí trước thanh toán | Business Rule (hỗ trợ INV-010) | FEAT-PRC-021 | TC-PRC-077 |
| BR-PRC-042 | Lý do thay đổi giá bắt buộc | Business Rule | FEAT-PRC-001, 007 | TC-PRC-078 |
| BR-PRC-043 | Phân tích và mô phỏng không ghi giá vận hành | Business Rule (hỗ trợ INV-012) | FEAT-PRC-022…025 | TC-PRC-079, TC-PRC-081, TC-PRC-082 |
| BR-PRC-044 | Thứ tự hợp thành strategy trong pipeline chính sách | Technical Constraint | FEAT-PRC-002…004, 017…019 | TC-PRC-070, TC-PRC-052 |
| BR-PRC-045 | Dự báo là ước lượng, ghi phương pháp và phiên bản mô hình | Business Rule | FEAT-PRC-023 | TC-PRC-080 |

## 2. Chi tiết

### BR-PRC-001 — Giá tính phía server
- **Loại:** Invariant ref **INV-010**. **Trigger:** báo giá, khóa giá, tạo đơn.
- **Mô tả:** List price và discount chỉ lấy từ PRC; mọi trường giá client gửi bị bỏ qua (không báo lỗi, ghi log nếu lệch).
- **Enforcement:** Domain (API schema không có trường giá cho khách); BKG tính tổng từ kết quả PRC.

### BR-PRC-002 — Sàn ≤ list price ≤ trần
- **Loại:** Business Rule. **Mô tả:** Sau mọi hệ số động, `listPrice = clamp(p, floor, ceiling)`. Trần/sàn ràng buộc **list price**; discount áp sau và bị ràng buộc bởi BR-PRC-022 (không bởi sàn).
- **Kết quả lỗi cấu hình:** `PRC_PRICE_OUT_OF_BOUNDS` / `PRC_INVALID_BOUNDS` (422).
- **Enforcement:** Domain + DB `CHECK (floor_price_vnd > 0 AND floor_price_vnd <= base_price_vnd AND base_price_vnd <= ceiling_price_vnd)`; `price_history` CHECK giá mới trong [floor, ceiling] của phiên bản.

### BR-PRC-003 — Giới hạn tần suất và biên độ
- **Loại:** Configurable Policy: `pricing.min_change_interval_seconds` = 900 (giá động); `pricing.max_step_ratio` = 0,10 (mỗi lần đổi ≤ ±10% so với giá hiện hành); `pricing.manual_change_min_interval_seconds` = 3600 (publish thủ công khi đang bán).
- **Kết quả:** Giá động vượt bước → cắt ở ±10%; đổi quá sớm → hoãn; publish thủ công quá sớm → `PRC_RATE_LIMITED` (429).

### BR-PRC-004 — Lịch sử append-only
- **Loại:** Business Rule. Mỗi lần list price của một `(performance, tier)` đổi → đúng một dòng `price_history`. DB role ứng dụng chỉ INSERT/SELECT (cùng cơ chế INV-013).

### BR-PRC-005 — Giá khóa tại thời điểm tạo hold
- **Loại:** Business Rule (hỗ trợ INV-010). **Trigger:** BKG tạo hold.
- **Mô tả:** `price_locks` ghi list price cho từng đơn vị vé (seat_hold_item_id, unit_index); giữ nguyên tới khi hold `CONVERTED` (lock `CONSUMED`) hoặc `RELEASED/EXPIRED` (lock `RELEASED`), bao gồm `PAYMENT_PENDING` grace. Hold mới → giá mới. Với hạng FREE theo BR-EVT-048, lưu khóa tĩnh 0, không dùng bảng giá động, kiểm đăng nhập, quota và miễn phí dịch vụ. Tách trường hợp giảm 100% từ giá dương và vé mời từ tồn RESERVED theo BR-BKG-041. Thay đổi trần/sàn, phiên bản, đóng băng không ảnh hưởng lock.
- **Enforcement:** Domain; unique `price_locks(seat_hold_item_id, unit_index)`.

### BR-PRC-006 — Xác nhận lại khi giá đổi
- **Loại:** Business Rule. Khi tạo hold, client gửi `expectedPriceVersion` (id `price_history` đã hiển thị). Nếu khác giá hiện hành → 409 `PRC_PRICE_CHANGED` kèm giá mới; không tự áp giá cao hơn khách chưa thấy.

### BR-PRC-007 — Minh bạch giá
- **Loại:** Business Rule. Checkout hiển thị: list price từng vé, từng discount (tên ưu đãi), phí, tổng; nhãn "Giá thay đổi theo nhu cầu/thời gian" khi tier DYNAMIC; thời điểm đổi giá gần nhất; lịch sử công khai (thời điểm, giá, nhóm lý do).

### BR-PRC-008 — Dừng giá động
- **Loại:** Business Rule. Job bỏ qua performance khác `ON_SALE` (bao gồm `SALES_PAUSED`) hoặc `pricing_frozen = true`. Gỡ đóng băng không "bù" các lần đổi bị bỏ lỡ — chỉ tính lại từ trạng thái hiện tại, vẫn chịu BR-PRC-003.

### BR-PRC-009 — Cấm định giá cá nhân hóa
- **Loại:** Business Rule. List price chỉ phụ thuộc `(performance, tier, thời điểm)` và tín hiệu **tổng hợp**; không dùng `userId`, thiết bị, lịch sử mua, vị trí của từng khách. Ưu đãi hội viên là **promotion công khai** (có tên, điều kiện) — không phải giá ẩn.
- **Enforcement:** Interface pipeline không nhận user context (kiểm tra bằng test kiến trúc).

### BR-PRC-010 — Đoạn thời gian không chồng lấn
- **Loại:** Business Rule. Mỗi phiên bản: các `[from, to)` của rule TIME không giao nhau. Lỗi `PRC_RULE_OVERLAP` (422). Biên: tại đúng `to`, đoạn kế (nếu có) có hiệu lực.

### BR-PRC-011 — Bậc tồn kho đơn điệu
- **Loại:** Business Rule. `remainingRatioAtMost` giảm dần thì `multiplier` không giảm. Lỗi `PRC_RULE_INVALID`.

### BR-PRC-012 — Pipeline và làm tròn
- **Loại:** Technical Constraint. `p = base × m_time × m_inventory × m_demand` (tính bằng số nguyên basis point) → `clamp(floor, ceiling)` → giới hạn bước BR-PRC-003 → làm tròn xuống bội `pricing.rounding_unit_vnd` (1.000) → `clamp` lần nữa. Thứ tự cố định để kết quả tất định.

### BR-PRC-013 — Duyệt bảng giá qua engine phê duyệt
- **Loại:** Business Rule. Publish phiên bản có `pricing_mode = DYNAMIC` lần đầu, hoặc trần/sàn khác phiên bản trước → `PENDING_APPROVAL` và PRC tạo approval request (subject `PRICE_TABLE`) ở engine phê duyệt chung MOD-01; chuyển `PUBLISHED`/`DRAFT` khi nhận `identity.approval.approved`/`rejected`. Người duyệt ≠ người gửi (engine thực thi; PRC kiểm tra lại, lệch → bỏ qua + cảnh báo `PRC_SELF_APPROVAL_FORBIDDEN`).

### BR-PRC-014 — Áp voucher idempotent
- **Loại:** Business Rule. Unique `voucher_redemptions(order_id, voucher_id)`; gọi `applyOffers` lặp lại cho cùng đơn (cùng `Idempotency-Key` tạo đơn ở BKG) trả về cùng redemption, không tăng bộ đếm. Cùng mã nhập 2 lần trong một đơn → `PRC_VOUCHER_ALREADY_APPLIED`.

### BR-PRC-015 — Bộ đếm không vượt giới hạn
- **Loại:** Technical Constraint. Giới hạn (`max_redemptions` của voucher, `quantity_limit`, `budget_vnd` của khuyến mãi) do MOD-02 cấu hình và PRC đọc trong cùng transaction; **bộ đếm thuộc PRC** (`pricing_usage_counters`, vì `promotions`/`vouchers` thuộc EVT): `UPDATE pricing_usage_counters SET used_count = used_count + 1, used_quantity = used_quantity + $q, used_budget_vnd = used_budget_vnd + $d WHERE subject_type = $t AND subject_id = $id AND ($maxCount IS NULL OR used_count + 1 <= $maxCount) AND ($maxQty IS NULL OR used_quantity + $q <= $maxQty) AND ($budget IS NULL OR used_budget_vnd + $d <= $budget)`. 0 dòng → hết. Cùng cơ chế cho suất Early Bird (subject `EARLY_BIRD`). Thứ tự khóa cố định: PROMOTION → VOUCHER (tránh deadlock).

### BR-PRC-016 — Vòng đời reservation
- **Loại:** Business Rule. `RESERVED` khi tạo đơn; `COMMITTED` khi `booking.order.paid`; `RELEASED` khi `booking.order.cancelled/expired` (trả bộ đếm, ngân sách trong `pricing_usage_counters`). `COMMITTED` không trả lượt khi hoàn tiền trừ khi khuyến mãi bật `restore_on_refund` (cấu hình ở MOD-02, D-PRC-03) → `REVERSED`. Khuyến mãi bị MOD-02 đình chỉ/kết thúc: redemption `RESERVED` vẫn hoàn tất.

### BR-PRC-017 — Điều kiện số lượng nhóm
- **Loại:** Configurable Policy: `group.min_size` mặc định 4; ≤ `order.max_tickets` (6). Giá nhóm (FEAT-PRC-009) đếm số ghế cùng hạng trong **một hold**; khuyến mãi nhóm do MOD-02 cấu hình (áp qua FEAT-PRC-008) đếm số vé trong **một đơn** (INV-014: một suất diễn).

### BR-PRC-018 — Flash sale (Deprecated)
- **Deprecated (ADR-014) → MOD-02 §2.7 Promotion Management.** Bản trước: hiệu lực `[startsAt, endsAt)` theo thời gian DB; `quantity_used ≤ quantity_limit`; thời lượng 5 phút – 24 giờ. PRC vẫn thực thi giới hạn qua BR-PRC-015 khi áp dụng.

### BR-PRC-019 — Giá Early Bird
- **Loại:** Business Rule. Biến thể `EARLY_BIRD` hết hiệu lực khi `now ≥ validUntil` (thời gian DB) **hoặc** `used_quantity = quantityLimit`, điều kiện nào đến trước. Đếm theo ghế đã khóa (+1 khi lock `ACTIVE`, −1 khi lock `RELEASED`, giữ khi `CONSUMED`).

### BR-PRC-020 — Tư cách hội viên
- **Loại:** Business Rule. Đọc `membershipTier` từ MOD-01 tại `lockPrices` (giá thành viên) hoặc `applyOffers` (khuyến mãi thành viên do MOD-02 cấu hình); lưu `eligibility_snapshot`; thay đổi hạng sau đó không ảnh hưởng hold/đơn đang mở. Không đọc được hạng → coi như không đủ điều kiện, không chặn hold/đơn.

### BR-PRC-021 — Luật cộng dồn
- **Loại:** Configurable Policy: `promotion.max_stack` = 2. Mỗi `exclusivity_group` ≤ 1 ưu đãi; `stackable = false` ⇒ đứng một mình; mỗi vé ≤ 1 ưu đãi phạm vi ITEM; ≤ 1 ưu đãi ORDER dạng phần trăm.

### BR-PRC-022 — Trần tổng giảm
- **Loại:** Configurable Policy `promotion.max_total_discount_ratio` = 0,5 + Invariant ref INV-010. `Σ discount ≤ 0,5 × Σ list price`; tổng đơn ≥ 0; mỗi item discount ≤ list price của item.

### BR-PRC-023 — Tổ hợp tốt nhất
- **Loại:** Business Rule. Hệ thống tự chọn tổ hợp hợp lệ có tổng giảm lớn nhất; tie-break: (1) ít ưu đãi hơn, (2) ưu đãi hết hạn sớm hơn trước, (3) chuỗi `promotionId` tăng dần. Khách có thể bỏ chọn ưu đãi tự động, không thể ép tổ hợp không hợp lệ.

### BR-PRC-024 — Tìm kiếm có giới hạn
- **Loại:** Technical Constraint: `promotion.search_max_candidates` = 12 (prefilter theo giảm đơn lẻ), `promotion.search_time_budget_ms` = 50; vượt → greedy, `searchMode = GREEDY_FALLBACK`, metric + log.

### BR-PRC-025 — Ngân sách
- **Loại:** Business Rule. Ngân sách khuyến mãi do MOD-02 cấu hình; PRC đảm bảo `used_budget_vnd ≤ budget_vnd` (reserve khi tạo đơn, trả khi release) qua BR-PRC-015. Hết ngân sách → ưu đãi bị loại khỏi ứng viên.

### BR-PRC-026 — Ngưỡng duyệt khuyến mãi (Deprecated)
- **Deprecated (ADR-014) → MOD-02 §2.7 Promotion Management.** Bản trước: cần Accountant duyệt khi giảm > 30% hoặc ngân sách vượt ngưỡng/không giới hạn.

### BR-PRC-027 — Bảng giá đã công bố bất biến
- **Loại:** Business Rule. Cột giá/trần/sàn/mode/rule của phiên bản `PUBLISHED` không UPDATE (trigger); thay đổi tạo phiên bản mới. Cột vận hành được phép đổi: `status`, `pricing_frozen*`.

### BR-PRC-028 — Tiền nguyên VND
- **Loại:** Technical Constraint. BIGINT VND; phần trăm lưu basis point (1% = 100 bp); `discount = floor(price × bp / 10.000)`; không float.

### BR-PRC-029 — Hoàn tiền theo giá đã trả
- **Loại:** Business Rule. Discount ORDER phân bổ về item theo tỉ lệ list price (largest-remainder để tổng khớp đúng); PAY hoàn theo final_amount sau khi loại phí không được hoàn theo BR-PAY-020 từng item (lưu ở `order_items`), không theo giá hiện hành.

### BR-PRC-030 — Audit
- **Loại:** Invariant ref **INV-013**. Ghi qua `AuditService` (bảng kernel `audit_logs`; tra cứu/xuất ở MOD-20): tạo/sửa/publish bảng giá, kết quả phê duyệt, đổi rule, tạo/sửa/gửi/rút/ngừng chính sách định giá, đóng băng/gỡ, đọc ảnh chụp giá đơn của người khác, thay đổi giới hạn nền tảng.

### BR-PRC-031 — Thứ tự phân giải giá
- **Loại:** Business Rule. **Trigger:** tô màu sơ đồ, báo giá, khóa giá. **Mô tả:** giá tĩnh của ghế = `SEAT.fixedPriceVnd` nếu có; ngược lại `điểm giá` (giá khu nếu có rule `ZONE` cho khu, nếu không thì giá gốc hạng) điều chỉnh bởi `ROW` rồi `SEAT` (`deltaBp` trước, `deltaVnd` sau) → kẹp `[floor, ceiling]` của hạng. Biến động động áp lên điểm giá (hạng hoặc hạng × khu); ROW/SEAT là chênh lệch đi theo. **Lý do:** một nguồn giá tất định cho 50.000 ghế (mục tiêu nghiên cứu) mà không nhân bản lịch sử theo ghế. **Kết quả lỗi:** `PRC_PRICE_POINT_INVALID`, `PRC_SEAT_OVERRIDE_LIMIT` (422). **Enforcement:** Domain; validate theo phiên bản sơ đồ của suất.

### BR-PRC-032 — Giá theo đợt mở bán
- **Loại:** Business Rule. **Trigger:** `catalog.sales_phase.opened/closed`, khóa giá. Đợt áp dụng cho một hold là đợt mà BKG xác nhận khách đang mua (`salesPhaseId`); không có đợt mở → giá gốc. Chuyển đợt tạo `price_history` lý do `SALES_PHASE` cho mọi điểm giá bị ảnh hưởng; không áp giới hạn bước BR-PRC-003 (giá đợt là giá đã công bố trước). Lock hiện có giữ giá đợt cũ (BR-PRC-005).

### BR-PRC-033 — Biến thể giá
- **Loại:** Business Rule. **Mô tả:** Biến thể `MEMBER`, `GROUP`, `EARLY_BIRD` là giá **công khai** (hiển thị trên bảng giá kèm điều kiện). Mỗi ghế nhận **tối đa một** biến thể — biến thể đủ điều kiện có giá thấp nhất; hòa → thứ tự `EARLY_BIRD`, `MEMBER`, `GROUP`. Biến thể áp sau giá động và trước khuyến mãi; kết quả vẫn trong `[floor, ceiling]`. Bộ chọn biến thể nhận **dữ kiện tư cách** (hạng hội viên, số ghế cùng hạng trong hold, thời điểm), không nhận `userId`, lịch sử mua, thiết bị (BR-PRC-009). **Enforcement:** Domain + test kiến trúc.

### BR-PRC-034 — Phê duyệt trước khi áp dụng
- **Loại:** Business Rule. Chính sách định giá chỉ được job áp dụng khi `ACTIVE`, và chỉ tới `ACTIVE` từ `APPROVED` (đã nhận `identity.approval.approved` cho đúng `approval_request_id`). Người duyệt ≠ người gửi. Chính sách vượt ngưỡng nền tảng (`pricing.policy_two_step_increase_bp` = 2.000) cần thêm bước Admin (cấu hình engine MOD-01). Mọi thay đổi nội dung sau khi gửi → tạo phiên bản mới, gửi lại. **Kết quả lỗi:** `PRC_POLICY_NOT_APPROVED` (409), `PRC_POLICY_NOT_EDITABLE` (409).

### BR-PRC-035 — Giới hạn mức tăng tích lũy
- **Loại:** Configurable Policy: `pricing.max_increase_ratio` nền tảng = 0,30 (Super Admin, PERM-PRC-020); chính sách khai báo `maxIncreaseRatioBp` ≤ mức nền tảng. Giá động của một điểm giá ≤ `giá tĩnh × (1 + maxIncrease)` và ≤ trần. Không giới hạn giảm ngoài giá sàn. **Kết quả lỗi cấu hình:** `PRC_INCREASE_CAP_EXCEEDED` (422).

### BR-PRC-036 — Khoảng cách tối thiểu theo chính sách
- **Loại:** Configurable Policy: `minChangeIntervalSeconds` của chính sách ≥ `pricing.min_change_interval_seconds` (900). Áp theo từng điểm giá; đề xuất đến sớm ghi `price_adjustments.outcome = SKIPPED_INTERVAL`. Đổi giá thủ công (publish phiên bản) theo `pricing.manual_change_min_interval_seconds` (BR-PRC-003). Chuyển đợt mở bán (BR-PRC-032) không bị chặn. **Kết quả lỗi:** `PRC_INTERVAL_TOO_SHORT` (422).

### BR-PRC-037 — Nhu cầu theo khu đủ mẫu
- **Loại:** Business Rule. Hệ số khu chỉ khác 1,0 khi khu có ≥ `minSamples` lượt giữ/bán trong cửa sổ `windowMinutes`; tín hiệu là số đếm tổng hợp theo khu (không theo khách); `β` ≤ 1.500 bp; khu `sellable = 0` → 1,0.

### BR-PRC-038 — Giảm giá khu bán chậm
- **Loại:** Configurable Policy (theo chính sách). Chỉ xét sau `minHoursOnSale`; giảm từng bước `stepBp`, tổng giảm ≤ `maxDiscountBp` (≤ 5.000) và không dưới sàn; gỡ giảm khi sell-through ≥ ngưỡng + `recoveryMarginBp` (chống dao động). Mọi bước chịu BR-PRC-036.

### BR-PRC-039 — Không thay đổi giá đơn đã xác nhận
- **Loại:** Business Rule (hỗ trợ INV-010). Từ khi đơn được tạo (`PENDING_PAYMENT`) và sau `PAID`: list price, discount, phí, final_amount sau khi loại phí không được hoàn theo BR-PAY-020 của item không đổi bởi bất kỳ thay đổi giá, chính sách, khuyến mãi, biến thể hay phí nào sau đó. Hoàn tiền, đổi ghế phục hồi, đối soát dùng ảnh chụp. Điều chỉnh sai sót chỉ qua giao dịch bù trừ (MOD-20) — không sửa đơn. **Kết quả lỗi:** `PRC_ORDER_PRICE_IMMUTABLE` (409).

### BR-PRC-040 — Ảnh chụp giá
- **Loại:** Business Rule. Ảnh chụp (`price_locks.snapshot`, ghi một lần khi BKG tạo đơn) gồm: điểm giá và nguồn (hạng/khu/hàng/ghế), `price_table_id` + `table_version`, `sales_phase_id`, biến thể + `eligibility_snapshot`, `pricing_policy_id` + nhân tố, list price, discount theo khuyến mãi (`promotionId`, tên, điều khoản tại lúc áp), phần phí (`feePolicyVersion`), `final_amount`. Bất biến (trigger chặn UPDATE); giữ theo thời hạn chứng từ kế toán.

### BR-PRC-041 — Phí trước thanh toán
- **Loại:** Business Rule (hỗ trợ INV-010). Checkout phải hiển thị từng dòng phí do MOD-08 tính trước khi khách bấm thanh toán; tổng hiển thị = tổng đơn. Báo giá mang `quoteHash`; BKG tạo đơn với hash khác kết quả tính lại → `PRC_QUOTE_STALE` (409) và breakdown mới, không âm thầm tính tiền khác.

### BR-PRC-042 — Lý do thay đổi giá
- **Loại:** Business Rule. Thay đổi thủ công khi suất đang bán (publish phiên bản thay thế, đóng băng/gỡ, ngừng chính sách) bắt buộc `changeReason` 20–500 ký tự; thay đổi tự động ghi mã lý do + nhân tố + `pricing_policy_id`. Lý do lưu ở `price_adjustments`/`price_history`, append-only. **Kết quả lỗi:** `PRC_REASON_REQUIRED` (422).

### BR-PRC-043 — Phân tích không ghi giá vận hành
- **Loại:** Business Rule (hỗ trợ INV-012). So sánh, chuyển đổi, dự báo, mô phỏng chỉ đọc; mô phỏng chạy trong bộ nhớ hoặc trong schema `sim` của MOD-19, không INSERT/UPDATE `price_tables`, `price_rules`, `price_history`, `price_adjustments`, `price_locks`, `pricing_policies`. Kết quả phân tích chỉ chứa số tổng hợp, không PII; nhóm < `pricing.analytics_min_orders` (30) gắn cờ `insufficientData`.

### BR-PRC-044 — Thứ tự hợp thành strategy
- **Loại:** Technical Constraint. Pipeline A6: giá tĩnh đã phân giải theo điểm giá (BR-PRC-031, BR-PRC-032) × `TIME_TO_EVENT` × `OCCUPANCY` × `REMAINING_SEATS` × `SALES_VELOCITY` × `ZONE_DEMAND` × `SLOW_ZONE_DISCOUNT` (số nguyên bp) → giới hạn tăng tích lũy (BR-PRC-035) → kẹp `[floor, ceiling]` → giới hạn bước → làm tròn → kẹp lại → khoảng cách (BR-PRC-036). Strategy tắt = hệ số 1,0. Thứ tự cố định để kết quả tất định và giống nhau giữa job, mô phỏng và Python đối chiếu. Mở rộng BR-PRC-012.

### BR-PRC-045 — Dự báo là ước lượng
- **Loại:** Business Rule. Mọi dự báo doanh thu hiển thị dạng khoảng (P10/P50/P90) kèm `method` (`BASELINE_EWMA` hoặc mô hình MOD-11) và `modelVersion`; không dùng làm số liệu kế toán; không tự động thay đổi giá. MOD-11 lỗi → `PRC_FORECAST_UNAVAILABLE` (503), không ảnh hưởng bán vé.

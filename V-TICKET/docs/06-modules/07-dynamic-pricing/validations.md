# Validations — MOD-07 Dynamic Pricing Engine (PRC)

> Tầng: **FE** (Zod), **BE** (Zod dùng chung), **BIZ** (domain), **DB** (constraint/trigger). Mọi số tiền: số nguyên VND, bội của `pricing.rounding_unit_vnd` (1.000) cho giá niêm yết.

## 1. Bảng giá (API-PRC-001/003)

| Field | Type | Required | Min | Max | Rule | Error message | Tầng |
|---|---|---|---|---|---|---|---|
| `ticketTierId` | uuid | Có | — | — | Thuộc performance; chưa có DRAFT khác cho tier | "Hạng vé không hợp lệ" | BE, BIZ |
| `basePriceVnd` | int64 | Có | 1.000 | 1.000.000.000 | Bội 1.000; floor ≤ base ≤ ceiling | "Giá phải trong khoảng sàn–trần" (`PRC_PRICE_OUT_OF_BOUNDS`) | FE, BE, DB |
| `floorPriceVnd` | int64 | Có | 1.000 | base | > 0 | "Giá sàn không hợp lệ" (`PRC_INVALID_BOUNDS`) | FE, BE, DB |
| `ceilingPriceVnd` | int64 | Có | base | 2 × base (`pricing.max_ceiling_ratio`) | | "Giá trần tối đa gấp 2 giá cơ bản" (`PRC_INVALID_BOUNDS`) | FE, BE, BIZ |
| `pricingMode` | enum | Có | — | — | `STATIC`/`DYNAMIC` | "Chế độ giá không hợp lệ" | FE, BE, DB |
| `If-Match` | int | PATCH | — | — | = version | "Bảng giá đã thay đổi, tải lại" (`PRC_VERSION_CONFLICT`) | BE |

## 2. Tham số nhân tố động

> Từ ADR-014, các tham số dưới đây nằm trong `strategies[].config` của chính sách định giá (API-PRC-026/028, §7) thay cho `price_rules` loại `TIME`/`INVENTORY`/`DEMAND` (Deprecated). Ràng buộc giữ nguyên.

| Field | Type | Required | Min | Max | Rule | Error message | Tầng |
|---|---|---|---|---|---|---|---|
| `segments[]` (TIME) | array | TIME | 1 | 10 | `from < to`; không chồng lấn; nằm trong khoảng mở bán | "Các khoảng thời gian bị chồng lấn" (`PRC_RULE_OVERLAP`) | FE, BE, BIZ |
| `segments[].multiplierBp` | int | Một trong hai | 5.000 | 20.000 | | "Hệ số 0,5–2,0" (`PRC_RULE_INVALID`) | FE, BE |
| `segments[].absolutePriceVnd` | int64 | Một trong hai | floor | ceiling | Bội 1.000 | "Giá phải trong sàn–trần" | FE, BE |
| `steps[]` (INVENTORY) | array | INVENTORY | 1 | 5 | `remainingRatioAtMostBp` giảm dần (1–9.999), `multiplierBp` không giảm (10.000–20.000) | "Bậc tồn kho phải đơn điệu" (`PRC_RULE_INVALID`) | FE, BE, BIZ |
| `alphaBp` (DEMAND) | int | DEMAND | 0 | 2.000 (`pricing.demand_alpha_max`) | | "Biên độ theo nhu cầu tối đa 20%" | FE, BE |
| `expectedVelocityPerHour` | int | DEMAND | 1 | 100.000 | | "Tốc độ kỳ vọng phải > 0" | FE, BE |
| `ewmaHalfLifeMinutes` | int | Không | 5 | 240 | Mặc định 15 | | BE |

## 3. Khuyến mãi (API-PRC-013/015) — Deprecated (ADR-014) → MOD-02 §2.7

> Validation cấu hình khuyến mãi chuyển sang MOD-02. Bảng dưới giữ để truy vết; PRC chỉ còn kiểm tra điều kiện **áp dụng** ở §4.

| Field | Type | Required | Min | Max | Rule | Error message | Tầng |
|---|---|---|---|---|---|---|---|
| `type` | enum | Có | — | — | 5 loại | "Loại khuyến mãi không hợp lệ" | FE, BE, DB |
| `name` | string | Có | 3 | 120 | | "Tên 3–120 ký tự" | FE, BE |
| `publicDescription` | string | Có | 10 | 500 | | "Cần mô tả hiển thị cho khách" | FE, BE |
| `benefitType` + `benefitValue` | enum + int | Có | 1 | PERCENT: 10.000 bp; khác: ≤ base lớn nhất của tier áp dụng | | "Giá trị ưu đãi không hợp lệ" (`PRC_PROMOTION_INVALID`) | FE, BE, BIZ |
| `groupTiers[].minQuantity` | int | GROUP | 2 | `order.max_tickets` (6) | Tăng dần, benefit không giảm | "Số vé nhóm từ 2 đến 6" | FE, BE, BIZ |
| `validFrom`, `validUntil` | datetime | Có / Có (trừ EARLY_BIRD có `quantityLimit`) | now | Giờ diễn của performance cuối | `validFrom < validUntil` | "Thời gian hiệu lực không hợp lệ" | FE, BE, DB |
| Thời lượng FLASH_SALE | — | FLASH_SALE | 5 phút | 24 giờ | | "Flash sale từ 5 phút đến 24 giờ" | FE, BE |
| `quantityLimit` | int | FLASH_SALE bắt buộc | 1 | Σ sức chứa tier áp dụng | | "Số lượng vượt sức chứa" | BE, BIZ |
| `budgetVnd` | int64 | Không | 1.000 | — | Không ngân sách ⇒ cần duyệt (BR-PRC-026) | — | BE, BIZ |
| `maxPerUser` | int | Có | 1 | 10 | | "Giới hạn mỗi khách 1–10" | FE, BE |
| `exclusivityGroup` | string | Không | 1 | 32 | `^[A-Z0-9_]+$` | "Mã nhóm loại trừ không hợp lệ" | FE, BE |
| `eligibleMemberTiers` | string[] | MEMBER | 1 | 10 | Thuộc danh mục hạng của ACC | "Chọn ít nhất một hạng hội viên" | BE |

## 4. Voucher và báo giá

| Field | Type | Required | Min | Max | Rule | Error message | Tầng |
|---|---|---|---|---|---|---|---|
| `codes[]` (báo giá/tạo đơn) | string[] | Không | 0 | 3 | Mỗi mã `^[A-Za-z0-9-]{6,32}$`, chuẩn hóa chữ hoa; không trùng | "Mã không hợp lệ" (`PRC_VOUCHER_NOT_FOUND`) | FE, BE |
| Mã còn hiệu lực | — | — | — | — | `valid_from ≤ now < valid_until`; khuyến mãi `ACTIVE` theo port đọc MOD-02 | "Mã đã hết hạn" (`PRC_VOUCHER_EXPIRED`) | BIZ |
| Còn lượt | — | — | — | — | `used_count < max_redemptions` (bộ đếm `pricing_usage_counters`, giới hạn đọc từ MOD-02) | "Mã đã hết lượt" (`PRC_VOUCHER_EXHAUSTED`) | BIZ, DB |
| Giới hạn mỗi khách | — | — | — | — | Số RESERVED+COMMITTED < `max_per_user` | "Bạn đã dùng hết lượt cho ưu đãi này" (`PRC_VOUCHER_USER_LIMIT`) | BIZ |
| Mã cá nhân | — | — | — | — | `assigned_user_id` null hoặc = user | "Mã không dành cho tài khoản này" (`PRC_VOUCHER_NOT_ELIGIBLE`) | BIZ |
| `seats[]` (báo giá) | uuid[] | Khi không có holdId | 1 | `order.max_tickets` | Cùng performance (INV-014) | "Ghế không cùng suất diễn" (`PRC_QUOTE_INVALID`) | BE, BIZ |
| `expectedPriceVersions` (hold) | map | Có | — | — | Khóa theo `pricePointKey` (hạng hoặc hạng × khu); mỗi điểm giá trong hold có đúng 1 phiên bản | "Giá đã thay đổi" (`PRC_PRICE_CHANGED`) | BIZ |
| `quoteHash` (tạo đơn) | string | Có khi có báo giá | 64 | 64 | Khớp breakdown tính lại | "Tổng tiền đã thay đổi, vui lòng xác nhận lại" (`PRC_QUOTE_STALE`) | BE, BIZ |

## 5. Vận hành

| Field | Type | Required | Min | Max | Rule | Error message | Tầng |
|---|---|---|---|---|---|---|---|
| `reason` (freeze, retire), `changeReason` (publish thay giá đang bán, chính sách) | string | Có | 20 | 500 | | "Lý do tối thiểu 20 ký tự" (`PRC_REASON_REQUIRED`) | FE, BE |
| `comment` (reject) — nhập trên engine phê duyệt MOD-01 | string | Khi REJECT | 1 | 1000 | | "Cần lý do từ chối" | FE, BE (MOD-01) |
| Khoảng lịch sử giá | datetime | Không | — | 400 ngày | | "Khoảng thời gian quá dài" (`PRC_RANGE_TOO_LARGE`) | BE |

## 6. Giá chi tiết, đợt mở bán, biến thể (API-PRC-006/007)

| Field | Type | Required | Min | Max | Rule | Error message | Tầng |
|---|---|---|---|---|---|---|---|
| `ruleType` | enum | Có | — | — | `ZONE`, `ROW`, `SEAT`, `SALES_PHASE`, `MEMBER`, `GROUP`, `EARLY_BIRD` (`TIME`/`INVENTORY`/`DEMAND`: Deprecated → §7) | "Loại quy tắc không hợp lệ" (`PRC_RULE_INVALID`) | FE, BE, DB |
| `zones[].zoneId` | uuid | ZONE | 1 | số khu của sơ đồ | Thuộc phiên bản sơ đồ của suất; không trùng | "Khu không thuộc sơ đồ" (`PRC_PRICE_POINT_INVALID`) | BE, BIZ |
| `zones[].basePriceVnd` | int64 | ZONE | floor | ceiling | Bội 1.000 | "Giá khu phải trong sàn–trần" (`PRC_PRICE_OUT_OF_BOUNDS`) | FE, BE, BIZ |
| `rows[].rowId`, `seats[].mapSeatId` | uuid | ROW / SEAT | — | — | Thuộc phiên bản sơ đồ của suất | "Hàng/ghế không thuộc sơ đồ" (`PRC_PRICE_POINT_INVALID`) | BE, BIZ |
| `deltaBp` | int | Một trong ba | −5.000 | 5.000 | | "Điều chỉnh tối đa ±50%" (`PRC_RULE_INVALID`) | FE, BE |
| `deltaVnd` | int64 | Một trong ba | −ceiling | ceiling | Bội 1.000 | "Chênh lệch không hợp lệ" | FE, BE |
| `fixedPriceVnd` (SEAT) | int64 | Một trong ba | floor | ceiling | Bội 1.000; ghế cố định không tham gia giá động | "Giá ghế phải trong sàn–trần" | FE, BE, BIZ |
| Số điều chỉnh SEAT | int | — | 0 | 5.000 (`pricing.max_seat_overrides`) | | "Quá nhiều giá theo ghế, hãy dùng giá theo hàng/khu" (`PRC_SEAT_OVERRIDE_LIMIT`) | FE, BE |
| `phases[].salesPhaseId` | uuid | SALES_PHASE | 1 | 20 | Thuộc sự kiện (MOD-02); một dòng mỗi `(salesPhaseId, ticketTierId)` | "Đợt mở bán không hợp lệ" (`PRC_SALES_PHASE_INVALID`) | BE, BIZ |
| `GROUP.tiers[].minQuantity` | int | GROUP | 2 | `order.max_tickets` (6) | Tăng dần, giá không tăng | "Số ghế nhóm từ 2 đến 6" (`PRC_VARIANT_INVALID`) | FE, BE, BIZ |
| `EARLY_BIRD.validUntil` / `quantityLimit` | datetime / int | Ít nhất một | now / 1 | giờ bắt đầu suất / sức chứa hạng | | "Điều kiện Early Bird không hợp lệ" (`PRC_VARIANT_INVALID`) | FE, BE, BIZ |
| `MEMBER.eligibleTiers` | string[] | MEMBER | 1 | 10 | Thuộc danh mục hạng của MOD-01 | "Chọn ít nhất một hạng hội viên" (`PRC_VARIANT_INVALID`) | BE |
| Giá biến thể / đợt | int64 / bp | Có | — | — | `multiplierBp` ∈ [5.000, 20.000] hoặc `priceVnd` ∈ [floor, ceiling] | "Giá phải trong sàn–trần" | FE, BE, BIZ |

## 7. Chính sách định giá (API-PRC-026/028/029)

| Field | Type | Required | Min | Max | Rule | Error message | Tầng |
|---|---|---|---|---|---|---|---|
| `scope` | object | Có | — | — | Đúng một trong `performanceId`, `eventId`; thuộc tổ chức | "Phạm vi chính sách không hợp lệ" (`PRC_POLICY_INVALID`) | BE, BIZ |
| `strategies[]` | array | Có | 1 | 6 | Mỗi `type` tối đa một lần; ràng buộc config theo §2 và các dòng dưới | "Cấu hình nhân tố không hợp lệ" (`PRC_POLICY_INVALID`) | FE, BE, BIZ |
| `OCCUPANCY.occupancySteps[]` | array | OCCUPANCY | 1 | 5 | `occupancyAtLeastBp` tăng dần (1–9.999), `multiplierBp` không giảm (10.000–20.000) | "Bậc lấp đầy phải đơn điệu" | FE, BE |
| `REMAINING_SEATS.remainingSteps[]` | array | REMAINING_SEATS | 1 | 5 | `remainingAtMost` giảm dần (≥ 1), `multiplierBp` không giảm | "Bậc ghế còn lại phải đơn điệu" | FE, BE |
| `TIME_TO_EVENT.segments[]` | array | TIME_TO_EVENT | 1 | 10 | Mỗi đoạn dùng đúng một kiểu mốc; không chồng lấn | "Các khoảng thời gian bị chồng lấn" (`PRC_RULE_OVERLAP`) | FE, BE |
| `ZONE_DEMAND` | object | ZONE_DEMAND | — | — | `betaBp` 0–1.500; `windowMinutes` 15–1.440; `minSamples` 5–10.000 | "Tham số nhu cầu khu không hợp lệ" | FE, BE |
| `SLOW_ZONE_DISCOUNT` | object | SLOW_ZONE_DISCOUNT | — | — | `maxDiscountBp` ≤ 5.000; `stepBp` ≤ `maxStepRatioBp`; `minHoursOnSale` ≥ 1; `recoveryMarginBp` ≥ 100 | "Tham số giảm giá khu bán chậm không hợp lệ" | FE, BE |
| `maxIncreaseRatioBp` | int | Có | 0 | `pricing.max_increase_ratio` (3.000) | | "Vượt giới hạn tăng giá của nền tảng" (`PRC_INCREASE_CAP_EXCEEDED`) | FE, BE, BIZ |
| `maxStepRatioBp` | int | Có | 100 | 1.000 (`pricing.max_step_ratio`) | | "Bước đổi giá tối đa 10%" (`PRC_POLICY_INVALID`) | FE, BE |
| `minChangeIntervalSeconds` | int | Có | 900 (`pricing.min_change_interval_seconds`) | 86.400 | | "Khoảng cách tối thiểu 15 phút" (`PRC_INTERVAL_TOO_SHORT`) | FE, BE, BIZ |
| `evaluationIntervalSeconds` | int | Có | 60 | 3.600 | ≤ `minChangeIntervalSeconds` | "Chu kỳ đánh giá không hợp lệ" | FE, BE |
| `effectiveFrom` / `effectiveUntil` | datetime | Có / Không | now | giờ bắt đầu suất | `effectiveFrom < effectiveUntil` | "Thời gian hiệu lực không hợp lệ" | FE, BE |
| Trạng thái khi sửa | — | — | — | — | Chỉ `DRAFT`; `If-Match` = `version` | "Chính sách không còn sửa được" (`PRC_POLICY_NOT_EDITABLE`) / `PRC_VERSION_CONFLICT` | BE, DB |

## 8. Phân tích, dự báo, mô phỏng (API-PRC-031…035)

| Field | Type | Required | Min | Max | Rule | Error message | Tầng |
|---|---|---|---|---|---|---|---|
| `policyIds[]` (so sánh) | uuid[] | Có | 2 | 4 | Cùng tổ chức, đã từng `ACTIVE` | "Chọn 2–4 chính sách" | FE, BE |
| `from`, `to` | datetime | Không | — | 400 ngày | `from < to` | "Khoảng thời gian quá dài" (`PRC_RANGE_TOO_LARGE`) | FE, BE |
| `bandBp` (chuyển đổi) | int | Không | 100 | 2.000 | Mặc định 500 | "Độ rộng dải giá không hợp lệ" | FE, BE |
| `seed` (mô phỏng) | int64 | Có | 0 | 2^53 − 1 | | "Seed không hợp lệ" | BE |
| Độ dài chuỗi tín hiệu | int | — | 1 | 10.000 điểm | | "Kịch bản quá lớn, hãy dùng Digital Twin" (`PRC_SIMULATION_TOO_LARGE`) | BE |
| `horizon` (dự báo) | datetime | Không | now | thời điểm đóng bán | | "Mốc dự báo không hợp lệ" | BE |

### Khóa cho hạng FREE

BR-EVT-048 là nguồn loại hạng. Server kiểm tra lại hạng và suất trong TX, không chấp nhận client tự đặt FREE. Không tạo bảng giá 0 qua API-PRC-001. Với variant FREE ghi list_price_vnd = 0, price_table_id và price_history_id null, lưu định danh hạng và loại trong eligibility_snapshot. Mọi loại trả tiền vẫn yêu cầu lịch sử giá dương. Thử FREE hợp lệ, vượt maxPerUser, giả mạo giá 0 cho vé thường và hạng đổi giữa lúc xem và giữ.

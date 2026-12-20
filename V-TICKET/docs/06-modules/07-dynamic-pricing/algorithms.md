# Algorithms — MOD-07 Dynamic Pricing Engine (PRC)

> Lý thuyết chung (mô hình cầu, độ co giãn, các họ chiến lược định giá): [11-algorithms/dynamic-pricing.md](../../11-algorithms/dynamic-pricing.md). File này đặc tả phần cụ thể của PRC. Chưa cài đặt.

## A1 — Pipeline tính list price

> Bản đầu (một hệ số chung theo hạng, tham số trong `price_rules`). Từ đặc tả v2, pipeline tổng quát theo chính sách và điểm giá là **A6**; A1 là trường hợp riêng của A6 với `TIME_TO_EVENT`, `OCCUPANCY` (thay INVENTORY) và `SALES_VELOCITY` (thay DEMAND).

### Problem statement
Với mỗi `(performance, tier)` DYNAMIC, tại thời điểm `t`, tính list price mới từ base và tín hiệu tổng hợp sao cho: nằm trong [floor, ceiling], đổi không quá nhanh, tất định, giải thích được, không phụ thuộc người mua cụ thể.

### Mô hình toán (số nguyên, basis point bp, 10.000 bp = 1)

| Ký hiệu | Định nghĩa |
|---|---|
| `mT(t)` | bp của đoạn TIME chứa `t`, mặc định 10.000 |
| `mI(r)` | bp của bậc INVENTORY có `remainingRatioAtMostBp ≥ r` nhỏ nhất, mặc định 10.000; `r = AVAILABLE·10.000 / capacity` |
| `v̂ₜ` | EWMA tốc độ bán: `v̂ₜ = λ·vₜ + (1 − λ)·v̂ₜ₋₁`, `λ = 1 − 2^(−Δt / halfLife)` |
| `mD` | `10.000 + αbp · clip((v̂ − v_exp)·10.000 / v_exp, −10.000, 10.000) / 10.000` |
| `raw` | `base · mT · mI · mD / 10.000³` (BIGINT, làm tròn xuống) |
| `cur` | List price hiện hành |
| `s` | `pricing.max_step_ratio` (1.000 bp) |

`p = clamp(roundDown(clamp(clamp(raw, floor, ceiling), cur·(1−s), cur·(1+s)), unit), floor, ceiling)`; chỉ ghi khi `|p − cur| ≥ unit` và `t − lastChangedAt ≥ minInterval`.

### Ràng buộc
Hard: `floor ≤ p ≤ ceiling`; bước ≤ s; khoảng cách ≥ 900 s; đầu vào không chứa user context (BR-PRC-009). Soft: mượt (EWMA), không dao động (ngưỡng thay đổi ≥ 1 đơn vị làm tròn).

### Baseline vs cải tiến

| | Baseline | Cải tiến (chọn) |
|---|---|---|
| Tín hiệu | Tốc độ bán thô trong 5 phút | EWMA (half-life 15 phút) — giảm nhiễu, bot spike |
| Thay đổi | Áp ngay giá tính được | Giới hạn bước + khoảng cách + ngưỡng → tránh dao động |
| Số học | Float | Số nguyên bp — tất định giữa Node/Python |

```text
function computeListPrice(table, rules, signals, now, cur, lastChangedAt, policy):
    if now - lastChangedAt < policy.minInterval: return cur
    mT = timeMultiplier(rules.TIME, now)
    mI = inventoryMultiplier(rules.INVENTORY, signals.remainingRatioBp)
    mD = demandMultiplier(rules.DEMAND, signals.ewmaVelocity)
    raw = table.base * mT * mI * mD / 10000^3            # BIGINT
    p = clamp(raw, table.floor, table.ceiling)
    p = clamp(p, cur * (10000 - policy.stepBp) / 10000, cur * (10000 + policy.stepBp) / 10000)
    p = clamp(roundDown(p, policy.unit), table.floor, table.ceiling)
    return (abs(p - cur) >= policy.unit) ? p : cur
```

Edge cases: `capacity = 0` → `mI = 10.000`; thiếu tín hiệu → giữ `cur`; `cur` chưa có (bản ghi đầu) → bỏ giới hạn bước, dùng `clamp(base·mT·mI)`.

## A2 — Khóa giá
Với mỗi item (≤ 6): phân giải giá ghế theo A7, chọn biến thể theo A8, so `expectedPriceVersions[pricePointKey]`, INSERT. O(k), k ≤ 6. Khi tạo đơn: `attachOrderSnapshot` ghi ảnh chụp O(k) — không tính lại giá.

## A3 — Bộ đếm giới hạn (voucher, early bird, ngân sách)

> Từ ADR-014, `promotions`/`vouchers` thuộc MOD-02 (PRC chỉ đọc giới hạn); bộ đếm nằm ở `pricing_usage_counters` do PRC sở hữu. Bản trước cập nhật cột đếm trên bảng khuyến mãi — thay bằng:

```sql
-- $limitQty, $limitBudget đọc từ promotions (MOD-02) trong cùng transaction
UPDATE pricing_usage_counters
   SET used_quantity = used_quantity + $q, used_budget_vnd = used_budget_vnd + $d, version = version + 1
 WHERE subject_type = 'PROMOTION' AND subject_id = $id
   AND ($limitQty IS NULL OR used_quantity + $q <= $limitQty)
   AND ($limitBudget IS NULL OR used_budget_vnd + $d <= $limitBudget);
UPDATE pricing_usage_counters SET used_count = used_count + 1, version = version + 1
 WHERE subject_type = 'VOUCHER' AND subject_id = $vid AND used_count < $maxRedemptions;
```
Dòng bộ đếm được tạo (INSERT … ON CONFLICT DO NOTHING) khi PRC nhận `catalog.promotion.activated` hoặc lần dùng đầu. 0 dòng → ứng viên bị loại, tính lại tổ hợp với tập còn lại (tối đa `max_stack` lần lặp). Nguyên tử nhờ khóa dòng PostgreSQL; thứ tự khóa PROMOTION → VOUCHER → EARLY_BIRD. Trạng thái khuyến mãi `ACTIVE` kiểm tra bằng bản đọc từ MOD-02 trong cùng transaction.

## A4 — Tìm tổ hợp ưu đãi tốt nhất

### Problem statement
Đơn có `t ≤ 6` vé với list price `p₁…pₜ`. Tập ứng viên `P` (m phần tử) đã lọc tư cách. Chọn tập `S ⊆ P` và phép gán ưu đãi ITEM cho vé để **tối đa tổng giảm** `D`, thỏa luật cộng dồn.

### Mô hình toán
- Biến: `S ⊆ P`; `a: {1..t} → S_ITEM ∪ {∅}`.
- Ràng buộc: `|S| ≤ L` (`max_stack` = 2); `|S ∩ Gₖ| ≤ 1` mỗi nhóm loại trừ; `∃i∈S: stackable(i)=false ⇒ |S| = 1`; `|{j : a(j) = i}| ≤ Qᵢ` (số lượng còn lại); `|S ∩ ORDER_PERCENT| ≤ 1`; mỗi `i ∈ S` thực sự tạo giảm > 0.
- Giảm: `dⱼ = benefit_{a(j)}(pⱼ)` (≤ pⱼ); `R = Σ(pⱼ − dⱼ)`; `D_pct = ⌊R·bp/10⁴⌋`; `D_fix = min(value, R − D_pct)`; `D = min(Σdⱼ + D_pct + D_fix, ⌊0,5·Σpⱼ⌋)`; mỗi ưu đãi ≤ ngân sách còn lại của nó.
- Mục tiêu: `max D`; tie-break: ít ưu đãi hơn → hết hạn sớm hơn → `promotionId` tăng dần.

**Nhận xét giúp tách bài toán:** với `S` cố định, `D` (trước khi cắt trần) = `Σp·bp/10⁴ + (1 − bp/10⁴)·Σdⱼ + D_fix` là hàm không giảm theo `Σdⱼ` → chỉ cần tìm phép gán ITEM tối đa `Σdⱼ`, rồi áp ORDER.

### Baseline
Liệt kê mọi `S ⊆ P` (2^m) × mọi phép gán ((|S_ITEM| + 1)^t) → O(2^m · (m+1)^t · t). Với m = 12, t = 6: ≈ 4.096 × 4,8·10⁶ — không khả thi trong 50 ms. Dùng làm **oracle** cho test với m ≤ 10 và giới hạn |S| (TC-PRC-038).

### Cải tiến (chọn) — liệt kê có giới hạn + branch & bound
1. Prefilter: nếu m > 12, giữ 12 ứng viên có giảm đơn lẻ lớn nhất (`standalone(i)`).
2. Sắp ứng viên theo `standalone` giảm dần; liệt kê tổ hợp kích thước 1..L theo thứ tự đó.
3. Cắt nhánh: vi phạm nhóm/stackable/ORDER_PERCENT; `UB(S) = min(Σ standalone(i), ⌊0,5·Σp⌋) ≤ best` → bỏ.
4. Gán ITEM: liệt kê `(|S_ITEM| + 1)^t ≤ 3⁶ = 729` phép gán, kiểm tra `Qᵢ`, giữ `max Σdⱼ`.
5. Tính `D`, so với best theo tie-break.
6. Quá `search_time_budget_ms` → trả best hiện có nếu đã duyệt hết tổ hợp kích thước 1, ngược lại chạy greedy.

```text
function bestCombination(items, candidates, policy):
    cands = topK(candidates, 12, by = standalone desc, then id asc)
    best = EMPTY
    for S in combinationsUpTo(cands, policy.maxStack):          # theo thứ tự xác định
        if violatesStacking(S): continue
        if upperBound(S, items) <= best.D: continue
        a = bestItemAssignment(items, itemPromos(S))             # ≤ 729 phép gán
        D = applyOrderLevel(items, a, orderPromos(S), policy.capRatio)
        if better(D, S, best): best = (S, a, D)
        if elapsed() > policy.timeBudgetMs: return greedy(items, cands, policy) if best is EMPTY else best
    return best

function greedy(items, cands, policy):
    S = []
    for c in cands sorted by standalone desc, id asc:
        if compatible(S + c) and D(S + c) > D(S): S = S + c
        if |S| == policy.maxStack: break
    return S
```

### Liên hệ knapsack
Khi chỉ có ưu đãi FIXED cấp ORDER với ngân sách riêng và trần 50%: chọn ≤ L voucher tối đa tổng ≤ trần là **knapsack có ràng buộc số phần tử**; L nhỏ nên liệt kê đủ. Phương án DP `O(m · L · cap/1.000)` (cap tính theo đơn vị 1.000 ₫) được giữ làm lựa chọn nếu sau này `max_stack` tăng.

### Trade-offs

| Lựa chọn | Ưu | Nhược |
|---|---|---|
| Giới hạn L = 2 | Không gian tìm kiếm nhỏ, dễ giải thích cho khách | Có thể không khai thác hết ưu đãi Organizer muốn cộng |
| Prefilter 12 | Thời gian chặn trên | Có thể bỏ sót tổ hợp tốt hơn khi > 12 ứng viên (báo `searchMode`) |
| Liệt kê gán ITEM | Chính xác, đơn giản | Mũ theo t — chỉ ổn vì `t ≤ 6` (INV-014 + `order.max_tickets`) |
| ILP OR-Tools | Tối ưu tổng quát | Không chạy trong tx; chỉ đối chiếu offline |

### Edge cases thuật toán
Không ứng viên → D = 0; ưu đãi giảm ≥ giá vé → `dⱼ = pⱼ` rồi bị trần 50% cắt; hai tổ hợp bằng nhau → tie-break; ứng viên hết lượt khi reserve → loại và chạy lại (≤ L lần).

## A5 — Phân bổ giảm cấp ORDER về item (largest remainder)
`shareⱼ = D_order · (pⱼ − dⱼ) / R`; lấy `⌊shareⱼ⌋`, phần dư `D_order − Σ⌊shareⱼ⌋` cộng 1 ₫ cho các item có phần thập phân lớn nhất (hòa → chỉ số item nhỏ hơn). Đảm bảo Σ item = tổng (BR-PRC-029, EC-PRC-016).

## A6 — Pipeline chính sách định giá theo điểm giá (đặc tả v2)

### Problem statement
Với mỗi điểm giá `k` (hạng hoặc hạng × khu) của một suất có chính sách `ACTIVE`, tại thời điểm `t`, tính giá đề xuất từ giá tĩnh đã phân giải và các strategy bật sao cho: trong `[floor, ceiling]`, không vượt giới hạn tăng tích lũy so với giá tĩnh, đổi không quá bước và không sớm hơn khoảng cách tối thiểu, tất định, giải thích được (mỗi hệ số được ghi vào `price_adjustments.factors`).

### Mô hình (số nguyên bp)

| Ký hiệu | Định nghĩa |
|---|---|
| `b_k` | Giá tĩnh của điểm giá (A7 bước 1–2, theo đợt mở bán hiện hành) |
| `mT` | Đoạn `TIME_TO_EVENT` chứa `h = (startsAt − t)` giờ |
| `mO` | Bậc `OCCUPANCY` theo `o = (SOLD + HELD + PAYMENT_PENDING)·10.000 / sellable`, `sellable` = sức chứa − `BLOCKED`, `MAINTENANCE`, `RESERVED`, `RECOVERY_HOLD`; `sellable = 0` → 10.000 |
| `mR` | Bậc `REMAINING_SEATS` theo số ghế `AVAILABLE` |
| `mV` | `SALES_VELOCITY`: `10.000 + α·clip((v̂ − v_exp)·10.000 / v_exp, −10.000, 10.000) / 10.000` (EWMA như A1) |
| `mZ` | `ZONE_DEMAND`: `10.000 + β·clip((d_z − d̄)·10.000 / d̄, −10.000, 10.000) / 10.000` nếu đủ mẫu (BR-PRC-037), ngược lại 10.000 |
| `mS` | `SLOW_ZONE_DISCOUNT`: `10.000 − δ_z`, `δ_z` là mức giảm hiện tại của khu (A6.1) |
| `cap` | `b_k · (10.000 + maxIncreaseRatioBp) / 10.000` |

`raw = b_k · mT · mO · mR · mV · mZ · mS / 10.000⁶` (BIGINT, làm tròn xuống; nhân chia xen kẽ để không tràn 64 bit)
`p = clamp(roundDown(clamp(clamp(min(raw, cap), floor, ceiling), cur·(1 − s), cur·(1 + s)), unit), floor, ceiling)`
Ghi đề xuất với `outcome`: `CAPPED` nếu `raw > cap`, `APPLIED` nếu `|p − cur| ≥ unit` và `t − lastChangedAt_k ≥ minInterval`, `SKIPPED_INTERVAL` nếu chưa đủ khoảng cách, không ghi nếu `|p − cur| < unit`.

```text
function evaluatePolicy(policy, point, signals, now, cur, lastChangedAt):
    if signals.missing: return Adjustment(SKIPPED_INSUFFICIENT_DATA, cur)
    f = {}
    for st in [TIME_TO_EVENT, OCCUPANCY, REMAINING_SEATS, SALES_VELOCITY, ZONE_DEMAND, SLOW_ZONE_DISCOUNT]:
        f[st] = policy.enabled(st) ? factor(st, policy.params[st], point, signals, now) : 10000
    raw = mulBp(point.staticPrice, f)                          # BIGINT, thứ tự cố định (BR-PRC-044)
    cap = point.staticPrice * (10000 + policy.maxIncreaseRatioBp) / 10000
    p = clamp(min(raw, cap), point.floor, point.ceiling)
    p = clamp(p, cur * (10000 - policy.maxStepRatioBp) / 10000, cur * (10000 + policy.maxStepRatioBp) / 10000)
    p = clamp(roundDown(p, unit), point.floor, point.ceiling)
    if abs(p - cur) < unit: return NONE
    if now - lastChangedAt < policy.minChangeIntervalSeconds: return Adjustment(SKIPPED_INTERVAL, p, f)
    return Adjustment(raw > cap ? CAPPED : APPLIED, p, f)
```

### A6.1 — Trạng thái giảm khu bán chậm (hysteresis)
`st_z = sold_z·10.000 / sellable_z`; đường kỳ vọng `e(t) = elapsedOnSale / totalSaleWindow · 10.000`. Nếu `t − salesOpenedAt ≥ minHoursOnSale` và `st_z < e(t)·thresholdBp/10.000` → `δ_z = min(δ_z + stepBp, maxDiscountBp)`; nếu `st_z ≥ e(t)·(thresholdBp + recoveryMarginBp)/10.000` → `δ_z = max(δ_z − stepBp, 0)`; ngược lại giữ. `δ_z` lưu trong `price_adjustments.factors` của lần áp gần nhất nên job không cần trạng thái riêng. Giá sau giảm vẫn ≥ floor (BR-PRC-038).

### Baseline vs cải tiến

| | Baseline | Cải tiến (chọn) |
|---|---|---|
| Đơn vị định giá | Một giá cho cả hạng | Điểm giá hạng × khu; ghế/hàng là chênh lệch (A7) — số điểm giá nhỏ, không nhân bản theo ghế |
| Kết hợp strategy | Cộng phần trăm | Nhân bp theo thứ tự cố định + giới hạn tăng tích lũy — dễ chứng minh chặn trên |
| Khu bán chậm | Voucher thủ công | Hệ số công khai có hysteresis — không dao động quanh ngưỡng |
| Giải thích | Chỉ giá cuối | Lưu từng hệ số + outcome trong `price_adjustments` |

### Edge cases
Chính sách bật strategy nhưng thiếu tham số → bị chặn ở validation §7; hoãn suất → `h` tính theo giờ mới; khu có `sellable_z = 0` → `mZ = mS = 10.000`; giá tĩnh đổi (publish phiên bản mới) → `cap` tính theo giá tĩnh mới; đóng băng → `SKIPPED_FROZEN`.

## A7 — Phân giải giá ghế (SEAT > ROW > ZONE > hạng)

1. `k = zoneRule(zone) ? T:tier/Z:zone : T:tier`; `base_k` = giá hiện hành của điểm giá `k` (sau A6 nếu có chính sách, nếu không là giá tĩnh/đợt).
2. Nếu ghế có `SEAT.fixedPriceVnd` → dùng giá đó (không chịu biến động động).
3. Ngược lại `p = base_k · (10.000 + rowDeltaBp) · (10.000 + seatDeltaBp) / 10.000² + rowDeltaVnd + seatDeltaVnd`.
4. `p = clamp(roundDown(p, unit), floor_tier, ceiling_tier)`.

Cấu trúc: `Map<seatId, override>` (≤ 5.000), `Map<rowId, rule>`, `Map<zoneId, rule>` → O(1) mỗi ghế; tô màu toàn sơ đồ O(n), n = số ghế (mục tiêu nghiên cứu 50.000).

## A8 — Chọn biến thể giá

Đầu vào: giá ghế `p` (A7), danh sách biến thể `MEMBER`, `GROUP`, `EARLY_BIRD` với điều kiện, dữ kiện tư cách `{membershipTier?, sameTierSeatsInHold, now}` (không có `userId` — BR-PRC-033). Lọc biến thể đủ điều kiện (EARLY_BIRD còn suất theo `pricing_usage_counters` và trong thời gian); tính giá mỗi biến thể, kẹp `[floor, ceiling]`; chọn min, hòa theo thứ tự `EARLY_BIRD`, `MEMBER`, `GROUP`. O(v), v ≤ 3.

## A9 — Phân tích: chuyển đổi, co giãn, dự báo baseline

| Bài toán | Phương pháp | Ghi chú |
|---|---|---|
| Chuyển đổi theo dải giá | Gom lock theo dải 5% quanh giá gốc: `conv_b = #lock CONSUMED của đơn PAID / #lock` | Dải < `pricing.analytics_min_orders` → `insufficientData` |
| Độ co giãn | Hồi quy log-log `ln(conv_b) = a + ε·ln(p_b)` trên các dải đủ mẫu (bình phương tối thiểu, O(B)) | Ước lượng thô, kèm số dải dùng; không đủ ≥ 3 dải → không trả `ε` |
| Dự báo baseline (`BASELINE_EWMA`) | `tickets = min(AVAILABLE, v̂·H)`; doanh thu = Σ theo đường giá A6 chạy trên tín hiệu ngoại suy; dải P10/P90 từ phân vị sai số dự báo một bước của chính suất (nếu chưa có → dải theo `±` độ lệch chuẩn của `v`) | Luôn gắn nhãn ước lượng, ghi `method` (BR-PRC-045) |
| So sánh chính sách | Tổng hợp theo khoảng hiệu lực từng phiên bản: doanh thu từ ảnh chụp, số vé, giá bình quân, số lần đổi | Chuẩn hóa theo số giờ mở bán |
| Mô phỏng | Chạy A6 trong bộ nhớ trên chuỗi tín hiệu (lịch sử hoặc tổng hợp theo `seed`), nhu cầu điều chỉnh theo `ε` | Tất định theo `seed`; không ghi bảng vận hành (BR-PRC-043) |

Độ phức tạp: [complexity-analysis.md](complexity-analysis.md). Kế hoạch đo: [benchmark-plan.md](benchmark-plan.md).

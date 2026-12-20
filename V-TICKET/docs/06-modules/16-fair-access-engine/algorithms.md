# Algorithms — MOD-16 Fair Access Engine (FAE)

> Lý thuyết chung (định nghĩa công bằng, mô hình hàng đợi): [11-algorithms/fairness.md](../../11-algorithms/fairness.md), [11-algorithms/queue-management.md](../../11-algorithms/queue-management.md). File này chỉ đặc tả phần áp dụng cho FAE. Chưa cài đặt.

## 1. Problem statement

Cho một đợt bán với cung `S` vé và tập người tham gia `E = {e₁…eₙ}` (n tới 200.000 ở mức target nghiên cứu), mỗi `eᵢ` có `qᵢ ∈ [1,6]` vé yêu cầu, trọng số `wᵢ ≥ 1`, lớp `cᵢ`, thời điểm đến `tᵢ`. Tìm **thứ tự** (hoặc tập người trúng) sao cho:
1. Tuân luật đã công bố (chiến lược + tham số);
2. Tất định với seed đã cam kết, tái lập được bởi bên thứ ba;
3. Không vượt cung/quota;
4. Tối đa chỉ số công bằng đã chọn trong ràng buộc trên.

## 2. Mô hình toán

| Ký hiệu | Ý nghĩa |
|---|---|
| `H(x)` | SHA-256 |
| `PRF(k, x)` | HMAC-SHA256(k, x) |
| `uᵢ = (int(PRF(finalSeed, entryIdᵢ)[0..7]) + 0.5) / 2⁶⁴` | Số đều trong (0,1), độc lập theo entry, không phụ thuộc thứ tự DB |
| `finalSeed = H(seed ‖ entriesHash ‖ beacon?)` | Seed dẫn xuất sau khi chốt tập entry |
| `kᵢ = −ln(uᵢ) / wᵢ` | Key Exponential (Efraimidis–Spirakis); w=1 → Lottery đều |

**Chọn người trúng (fill theo thứ hạng):** sắp `kᵢ` tăng dần → `rank`. Duyệt theo rank: nếu `qᵢ ≤ S_còn` → WON, `S_còn −= qᵢ`; ngược lại → WAITLISTED (không bỏ qua để giữ tính đơn điệu "rank nhỏ hơn không thua rank lớn hơn" — xem trade-off §6). Dừng khi `S_còn = 0`; còn lại WAITLISTED.

**Chỉ số công bằng** (đặc tả ở fairness.md, áp dụng):
- Success rate cohort `c`: `s_c = |{WON hoặc CLAIMED} ∩ c| / |c|`.
- Jain's index trên `s_c`: `J = (Σ s_c)² / (m · Σ s_c²)`, `J ∈ [1/m, 1]`.
- Exclusion rate = `EXCLUDED / (REGISTERED + EXCLUDED + …)`.
- Time Window: Spearman ρ giữa `tᵢ` và rank trong cửa sổ (kỳ vọng ≈ 0).
- Lottery: chi-square đồng đều của rank theo bucket qua nhiều seed (chỉ trong mô phỏng/kiểm thử).

## 3. Ràng buộc

| Loại | Ràng buộc |
|---|---|
| Hard | Σ qᵢ (WON) ≤ S; `used ≤ capacity` mỗi bucket; 1 entry/người/draw; seed cam kết trước; kết quả bất biến sau công bố |
| Hard | Tất định: không dùng `Math.random`, thời gian, thứ tự trả về DB; sort ổn định với tie-break `entryId` |
| Soft | Lớp GENERAL ≥ min share; tối thiểu hóa tương quan tốc độ – thứ hạng |
| Kỹ thuật | Float: `ln` dùng IEEE-754 double — để tái lập đa ngôn ngữ, so sánh key bằng `(−ln u)/w` với cùng phép tính; tie-break `entryId`. Thư viện tham chiếu Python phải dùng cùng công thức |

## 4. Thuật toán

### A1 — FIFO / ordering key
`key = lpad(joinedAtMicros, 16) + ":" + queueEntryId`. So sánh chuỗi = so sánh thời gian rồi UUIDv7.

### A2 — Lottery đều và A3 — Weighted Lottery

| | Baseline | Cải tiến (chọn) |
|---|---|---|
| Phương pháp | Roulette wheel lặp: K lần chọn ngẫu nhiên tỉ lệ w, loại phần tử đã chọn, cập nhật tổng | Efraimidis–Spirakis: key `−ln(u)/w`, sort 1 lần |
| Đều (w=1) | Fisher–Yates trên mảng đã sort theo `entryId` | Cùng công thức key (w=1) — một code path |
| Tất định theo entry | Không (phụ thuộc thứ tự lấy mẫu) | Có — key của entry chỉ phụ thuộc seed + entryId |
| Độ phức tạp | O(n·K) hoặc O(K log n) với cây Fenwick | O(n log n) |

Pseudocode:
```text
function drawLottery(seed, entriesHash, entries, supply, beacon = ""):
    finalSeed = SHA256(seed || entriesHash || beacon)
    for e in entries:                       # entries đã chốt, mọi thứ tự
        u = (uint64(HMAC(finalSeed, e.id)[0..7]) + 0.5) / 2^64
        e.key = -ln(u) / e.weight
    sort entries by (key asc, id asc)
    remaining = supply
    for rank, e in enumerate(entries, start = 1):
        e.rank = rank
        if remaining > 0 and e.qty <= remaining:
            e.outcome = WON; remaining -= e.qty
        else:
            e.outcome = WAITLISTED
    resultHash = SHA256(join(e.id || e.rank || e.outcome for e in entries))
    return entries, resultHash
```

### A4 — Time Window
```text
function timeWindowKey(windowSeed, T0, W, entry):
    if T0 <= entry.joinedAt < T0 + W:
        return "0:" + hex(HMAC(windowSeed, entry.userId))
    return "1:" + lpad(entry.joinedAtMicros, 16) + ":" + entry.queueEntryId
```

### A5 — Priority Queue: lập kế hoạch lô (Deficit/Weighted Round Robin)
```text
function planBatch(classes, backlog, n, minGeneral):
    alloc = {c: floor(n * c.share) for c in classes}
    alloc[GENERAL] = max(alloc[GENERAL], ceil(n * minGeneral))
    # cắt theo backlog, phân phối phần dư theo thứ tự share giảm dần
    spare = n - sum(min(alloc[c], backlog[c]) for c)
    alloc = {c: min(alloc[c], backlog[c])}
    for c in classes sorted by (share desc, name asc):
        add = min(spare, backlog[c] - alloc[c]); alloc[c] += add; spare -= add
    return alloc
```
Không cần hàng đợi ưu tiên toàn cục: trong lớp, WRM lấy theo key FIFO (index B-tree trên `(class, orderingKey)`).

### A6 — Quota (counter có điều kiện)
`UPDATE … SET used = used + q WHERE id = :b AND used + q <= capacity` — O(1), nguyên tử nhờ khóa dòng của PostgreSQL. Release tại `releaseAt`: một transaction chuyển `capacity − used` sang GENERAL.

### A7 — Hybrid
`key = stageOrder + ":" + key_stage(entry)`; stage `i+1` chỉ nhận vé dư sau `endCondition` của stage `i`. Composite của A1–A5.

### A8 — Đôn danh sách chờ
Mỗi suất bị FORFEITED: chọn WAITLISTED có `rank` nhỏ nhất mà `qty ≤ suất trống`; index `(draw_id, status, rank)` → O(log n).

## 5. Edge cases thuật toán

| Trường hợp | Xử lý |
|---|---|
| `u` = 0 | Cộng 0.5 trước khi chia 2⁶⁴ ⇒ u ∈ (0,1) |
| Hòa key | Xác suất ≈ 0 nhưng vẫn tie-break `entryId` |
| Mọi w bằng nhau | Tương đương Lottery đều (EC-FAE-012) |
| n = 0, hoặc Σq ≤ S | EC-FAE-002, EC-FAE-001 |
| Entry lớn (q=6) bị WAITLISTED trong khi entry nhỏ phía sau có thể vừa | Giữ quy tắc thứ hạng nghiêm ngặt (§6) |

## 6. Trade-offs

| Lựa chọn | Ưu | Nhược |
|---|---|---|
| Dừng nghiêm theo rank (không "nhảy" entry nhỏ) | Đơn điệu, dễ giải thích, không khuyến khích chia nhỏ yêu cầu | Có thể dư tối đa 5 vé chưa phân → đưa vào đôn hạng/stage kế |
| Key theo entry thay vì shuffle toàn cục | Tái lập độc lập thứ tự, song song được | Phụ thuộc `ln` double — cần thư viện tham chiếu cùng công thức |
| Commit-reveal thuần | Đơn giản | Insider có khóa có thể tính trước — giảm bằng beacon (D-FAE-01) |
| Weighted bounded `w ≤ 3` | Hạn chế phân biệt đối xử | Ưu tiên yếu hơn mong muốn của Organizer |

Độ phức tạp chi tiết: [complexity-analysis.md](complexity-analysis.md). Kế hoạch đo: [benchmark-plan.md](benchmark-plan.md).

## 7. Thuật toán bổ sung theo đặc tả v2

### A9 — Chấm điểm rủi ro có suy giảm (decayed weighted score)

Cho tập tín hiệu còn hiệu lực `G = {g₁…g_k}` của (user, event), mỗi tín hiệu có detector `dⱼ`, `severityⱼ ∈ [1,5]`, thời điểm `tⱼ`; bộ luật cho trọng số `w_d ∈ [0,100]`, nửa đời `h` giờ.

```text
function riskScore(signals, ruleSet, now):
    contrib = {}                                  # theo detector
    for g in signals sorted by (occurredAt, id):  # thứ tự cố định → tất định
        decay = 2 ^ (-(now - g.occurredAt) / ruleSet.halfLifeHours)
        c = ruleSet.weights[g.detector] * (g.severity / 5) * decay
        contrib[g.detector] = max(contrib.get(g.detector, 0), c)   # một detector không cộng dồn vô hạn
    raw = sum(contrib.values())
    score = min(100, round(raw))
    level = LOW if score < t.medium else MEDIUM if score < t.high else HIGH if score < t.critical else CRITICAL
    reasons = top 3 detectors by contrib desc, tie-break detector name
    return score, level, reasons
```

- Lấy **max theo detector** thay vì tổng: 50 lần hold hết hạn không tạo điểm gấp 50 lần — số lần đã phản ánh trong `severity` của detector (ngưỡng nhiều mức).
- Tất định: không phụ thuộc thứ tự nhận event; `now` truyền vào (không đọc đồng hồ trong hàm) để test và tái lập (BR-FAE-030).
- Độ phức tạp: O(k log k), k nhỏ (số tín hiệu còn hiệu lực của một người trong một sự kiện).

### A10 — Bộ phát hiện cửa sổ trượt (D1–D5)

```text
function slidingWindowDetector(events, key, windowMinutes, thresholds):
    # events: các event cùng key (user, event, loại) trong [now - window, now], đọc từ domain_events
    n = count(events)
    severity = max(s for (limit, s) in thresholds if n >= limit) or 0   # ví dụ [(5,2),(10,4),(20,5)]
    return severity > 0 ? Signal(detector, severity, occurrences = n, evidence = ids(events)) : none
```

- D2 `HOLD_CYCLING`: đếm cặp `booking.hold.created` → `released/expired` của cùng user trên cùng `performanceId`.
- D3 cadence: hệ số biến thiên `CV = σ/μ` của khoảng cách giữa các yêu cầu; `CV < cadenceJitterMs/μ` với ≥ `minRequests` yêu cầu → nghi tự động (người thật có CV lớn). Không dùng IP một mình (BR-FAE-029).
- D5 đầu cơ: điều kiện hợp (mua ≥ 80% hạn mức ở ≥ `nearLimitEvents` sự kiện trong 30 ngày) ∨ (`resale.listing.created` trong `listingWithinHours` sau phát hành với `price / faceValue ≥ markupRatio`) ∨ (cụm ≥ 3 tài khoản cùng mua một sự kiện).
- Độ phức tạp mỗi event: O(m) với m số event trong cửa sổ của key (đọc qua index); khử trùng 10 phút làm số tín hiệu ghi ra ≤ 1 / (user, detector, 10 phút).

### A11 — Chỉ số tập trung vé

Cho `x₁ ≤ … ≤ x_n` số vé `SOLD` của các tài khoản có mua (n tài khoản):
- **Gini:** `G = (2·Σᵢ i·xᵢ) / (n·Σ xᵢ) − (n+1)/n`, G ∈ [0, 1 − 1/n]. Sort O(n log n).
- **Top 1% share:** tổng vé của ⌈0,01·n⌉ tài khoản nhiều nhất / Σ xᵢ. Dùng chọn top-K O(n log K).
- **HHI theo cụm:** `Σ_c (s_c)²` với `s_c` tỷ trọng vé của cụm danh tính c; HHI = 1/n_c khi đều.
- Histogram số vé/tài khoản: O(n).
- Ví dụ kiểm thử (AC-FAE-045): 100 tài khoản × 1 vé + 1 tài khoản × 100 vé (n = 101, Σ = 200) → top 1% gồm ⌈0,01 × 101⌉ = 2 tài khoản (100 vé và 1 vé) → share = 101/200 = 0,505.

### A12 — Khóa cụm và vị trí duy nhất

`clusterKey = HMAC-SHA256(kSystem, phoneHash ‖ "|" ‖ deviceHash)` khi có cả hai; chỉ một trong hai → HMAC của phần có. INSERT `access_positions` với unique partial `(sales_phase_id, cluster_key) WHERE status='ACTIVE'`; xung đột (SQLSTATE 23505) → áp `clusterPolicy`: `DEMOTE` → `orderingKey = "9:" + keyGốc` (luôn lớn hơn mọi key hợp lệ có tiền tố `0:`/`1:` hoặc stage `1..3`). O(log n) qua index.

### A13 — So sánh chính sách chuẩn hóa theo cầu/cung

`demandRatio = participants / ticketSupply`. Với mỗi chỉ số m, hiển thị giá trị thô và nhóm chính sách theo dải `demandRatio` (≤ 1, 1–3, 3–10, > 10) — chỉ so trực tiếp các chính sách cùng dải; khác dải → kèm cảnh báo. Không suy luận nhân quả (BR-FAE-039).

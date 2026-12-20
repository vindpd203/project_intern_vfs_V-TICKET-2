# Thuật toán — MOD-05 Virtual Waiting Room (WRM)

> Trạng thái: Tài liệu dự kiến (Planned) — chưa triển khai. Module: [README](README.md).

Lý thuyết chung về hàng đợi (Little's law, token bucket, AIMD, FIFO/lottery) nằm ở [queue-management.md](../../11-algorithms/queue-management.md) — file này chỉ mô tả **cách áp dụng cụ thể** cho WRM. Chính sách thứ tự ngoài FIFO thuộc [MOD-16 FAE](../16-fair-access-engine/README.md) ([fairness.md](../../11-algorithms/fairness.md)). Độ phức tạp: [complexity-analysis.md](complexity-analysis.md). Kế hoạch đo: [benchmark-plan.md](benchmark-plan.md).

| § | Thuật toán | Feature | Phase |
|---|---|---|---|
| 2 | Điều tốc tiếp nhận (token bucket → adaptive) | FEAT-WRM-005, FEAT-WRM-009 | Phase 2 |
| 3 | Vị trí và ước tính thời gian chờ | FEAT-WRM-003, FEAT-WRM-004 | Phase 2 |
| 4 | Phát hiện phiên trùng | FEAT-WRM-008 | Phase 2 |
| 5 | Admission token ký số | FEAT-WRM-005, FEAT-WRM-012 | Phase 2 |
| 6 | Bảo vệ quá tải (overload factor) | FEAT-WRM-015 | Phase 2 |
| 7 | Tiếp nhận theo khóa/lớp của MOD-16 và xếp hạng sau cửa sổ ngẫu nhiên | FEAT-WRM-016 | Phase 2 (khung) · MOD-16 Phase 4 |
| 8 | Bỏ lượt và thời gian chờ tối đa (kế toán thời gian dừng) | FEAT-WRM-014, FEAT-WRM-018 | Phase 2 |

## 1. Ký hiệu

| Ký hiệu | Ý nghĩa |
|---|---|
| `n` | Số entry `WAITING` trong room |
| `nᵢ` | `queue_number` của entry i |
| `h` | `head_queue_number` (số lớn nhất tick đã xử lý) |
| `S(t)` | Phiên đang mở: entry `ADMITTED` + `USED` chưa quá `exp` |
| `C` | `max_concurrent_admitted` |
| `A(t)` | Ghế `AVAILABLE` (MOD-04) |
| `q̄` | Số vé trung bình / đơn (EWMA, ≤ `order.max_tickets` = 6) |
| `p_buy` | Tỉ lệ phiên tạo được đơn `PAID` (EWMA từ `booking.hold.converted` / phiên kết thúc) |
| `W` | Thời gian trung bình một phiên (từ `admitted_at` đến kết thúc) |
| `r` | Tốc độ tiếp nhận (entry/giây); `r_min`, `r_max` biên của room |
| `L`, `L*` | p95 độ trễ tạo hold của MOD-04, ngưỡng mục tiêu |
| `a` | Tỉ lệ entry bị bỏ qua/rời trước khi đến lượt (EWMA) |

## 2. Điều tốc tiếp nhận

### 2.1. Bài toán

Chọn số entry Q(t) được tiếp nhận ở mỗi tick sao cho: (1) MOD-04 không quá tải, (2) không cấp lượt vô ích khi ghế không đủ, (3) xả hàng nhanh nhất có thể khi hệ thống khỏe.

### 2.2. Mô hình

- Little's law: ở trạng thái ổn định `S = r · W` ⇒ để duy trì `S ≈ C_target` cần `r ≈ C_target / W`.
- Giới hạn theo ghế: số phiên cần để bán hết `A` ghế ≈ `A / (p_buy · q̄)` ⇒ `C_target = min(C, ⌈κ · A / (p_buy · q̄)⌉)`, `κ ∈ [1; 1,5]` (dư để bù phiên không mua).
- Quota tick: `Q(t) = min(⌊B(t)⌋, C_target − S(t))⁺`, với token bucket `B` nạp `r · Δt`, sức chứa `B_max = r · 2 giây`.

### 2.3. Ràng buộc

| Loại | Ràng buộc |
|---|---|
| Hard | `S(t) ≤ C`; `r_min ≤ r ≤ r_max ≤ hard cap` (BR-WRM-020); quota = 0 khi room không `OPEN`, performance không `ON_SALE` hoặc `SOLD_OUT` (BR-WRM-008, BR-WRM-017); thứ tự FIFO (BR-WRM-003) |
| Soft | Độ trễ MOD-04 `L ≤ L*`; tỉ lệ token hết hạn thấp; dao động `r` nhỏ |

### 2.4. Baseline — Fixed-rate token bucket (`MANUAL`)

`r` do Operator/Organizer đặt (MANUAL), `C_target = C`.

### 2.5. Cải tiến — Capacity-aware AIMD (`ADAPTIVE`, Phase 2 theo đặc tả v2 §5.2)

Mỗi cửa sổ 10 giây: nếu `L > L*` hoặc tỉ lệ lỗi tạo hold > `e*` → giảm nhân `r ← max(r_min, β·r)` (β = 0,5); ngược lại tăng cộng `r ← min(r_max, r + α)` (α = 2% `r_max`). `C_target` tính lại theo §2.2. Mất tín hiệu MOD-04 > 30 giây → `r = r_min`.

### 2.6. Pseudocode

```text
function tick(room, now):
    if not tryAdvisoryXactLock(room.id): return
    if room.status != OPEN or not performanceOnSale(room) or soldOut(room): 
        setHalted(room, reason); return
    rateEff = room.rate * room.overloadFactor                 -- §6
    bucket = min(bucket + rateEff * (now - lastTick), rateEff * 2)
    active = countActiveAdmitted(room, now)                  -- index range scan
    target = room.mode == ADAPTIVE ? min(room.C, ceil(kappa * A / (pBuy * qBar))) : room.C
    quota  = max(0, min(floor(bucket), target - active))
    admitted = 0
    while admitted < quota:
        batch = selectWaiting(room, limit = quota - admitted)  -- ORDER BY queue_number FOR UPDATE SKIP LOCKED
        if batch is empty: break
        for e in batch:
            if now - e.last_seen_at > room.grace:
                if e.recall_count < room.maxRecalls: markSkipped(e, now)   -- §8, không trừ quota
                else: markAbandoned(e, DISCONNECTED)
            else:
                markAdmitted(e, now); insertToken(e, now + room.ttl); outbox(queue.entry.admitted)
                admitted += 1
        room.head = max(room.head, last(batch).queue_number)
    bucket -= admitted
    updateStats(room, admitted, abandonedCount)
    commit(); publishAdmitted()

function adapt(room, window):                                -- ADAPTIVE, mỗi 10 giây
    if window.signalAge > 30s: room.rate = room.rMin; alert(); return
    if window.p95HoldLatency > Lstar or window.holdErrorRate > eStar:
        room.rate = max(room.rMin, beta * room.rate)
    else:
        room.rate = min(room.rMax, room.rate + alpha)
```

### 2.7. Trade-offs và edge cases

| Chủ đề | Ghi chú |
|---|---|
| Bucket nhỏ (2 giây) | Tránh bùng nổ sau tạm dừng/restart (bucket bắt đầu 0) — đổi lại xả chậm hơn vài giây |
| AIMD | Ổn định, đơn giản; dao động răng cưa — chấp nhận được; PID là phương án thay thế nếu benchmark cho thấy dao động lớn |
| Ước lượng `p_buy`, `q̄` lúc mới mở | Chưa có dữ liệu → dùng giá trị prior (`p_buy=0,5`, `q̄=2`) cấu hình, cập nhật EWMA sau mỗi phút |
| Entry mất kết nối đầu hàng | Vòng `while` lấy thêm nên quota không bị phí |
| `A` giảm nhanh do hold | `C_target` giảm, quota có thể 0 dù còn ghế — đúng, vì hold có thể trả ghế về |

## 3. Vị trí và ước tính thời gian chờ

### 3.1. Bài toán

Cho mỗi entry `WAITING` vị trí `pᵢ = |{j ∈ WAITING : nⱼ < nᵢ}|` và ETA, cập nhật thường xuyên cho tới 200.000 entry (mục tiêu) mà không quét toàn bảng cho mỗi request.

### 3.2. Baseline — đếm chính xác theo request

`SELECT count(*) FROM queue_entries WHERE room_id=? AND status='WAITING' AND queue_number < ?` qua partial index: O(pᵢ) mỗi poll — với n = 200.000 client poll 10 giây/lần, tổng chi phí ~ O(n²) mỗi chu kỳ → **không dùng** khi tải cao.

### 3.3. Cải tiến (mặc định cho FIFO) — ước tính O(1) từ snapshot

`p̂ᵢ = max(0, (nᵢ − h)) · (1 − a_gap)` trong đó `a_gap` = tỉ lệ số bị bỏ (rời/ABANDONED/REJECTED/khoảng trống sequence) trên đoạn đã xử lý, EWMA. Đảm bảo hiển thị không tăng: `display = min(lastDisplayed, ⌈p̂ᵢ⌉)`.

### 3.4. Cải tiến (tùy chọn, chờ benchmark B3) — xếp hạng chính xác theo chu kỳ

Mỗi 5 giây, publisher quét một lần các entry `WAITING` theo `queue_number` (index-only scan) và gán `pᵢ = thứ tự trong lần quét` ⇒ O(n) / chu kỳ cho **cả phòng** thay vì O(n) / request. Phương án Redis `ZRANK` O(log n) chỉ xét sau PoC-01.

### 3.5. ETA

```text
lambdaEff = EWMA(admittedPerMinute, alpha = 0.3)        -- cập nhật mỗi 30 giây
if room halted or lambdaEff == 0: return null
eta = p * (1 - aAhead) / lambdaEff                       -- phút
if p <= lambdaEff: return "< 1 phút"
return [round(0.8 * eta), round(1.3 * eta)] capped at 24h
```

Trước giờ bán, `lambdaEff` = tốc độ cấu hình (nhãn "dự kiến"). Độ chính xác được đo bằng MAPE và tỉ lệ thời gian thực nằm trong khoảng (TC-WRM-046) — chưa có kết quả.

| Edge case | Xử lý |
|---|---|
| Tạm dừng / hết vé | `null` + lý do |
| Tốc độ đổi đột ngột | EWMA làm trễ phản ứng ~1–2 phút; chấp nhận, khoảng ETA rộng che sai số |
| Thứ tự theo khóa MOD-16 | Không dùng `h`; vị trí lấy từ xếp hạng theo chu kỳ §3.4 trên `ordering_key` (§7) |

## 4. Phát hiện phiên trùng

### 4.1. Bài toán và mô hình

Danh tính `id(e) = user_id` nếu có, ngược lại `visitor_id`. Bất biến cần giữ: với mỗi room R và danh tính d, `|{e ∈ R : id(e)=d ∧ status(e) ∈ {WAITING, ADMITTED}}| ≤ 1`.

### 4.2. Baseline — ràng buộc unique + gộp khi đăng nhập

```text
function join(room, identity, clientSession):
    existing = findActive(room, identity.userId) or findActive(room, identity.visitorId)
    if existing: existing.clientSession = clientSession; notifyReplaced(old); return existing
    try: return insertWaiting(room, identity, nextval(room.seq))
    on uniqueViolation: return findActive(room, identity)     -- race: bên thắng

function bindOnClaim(guestEntry, userId):
    other = findActive(guestEntry.room, userId)
    if other is null: guestEntry.userId = userId; return guestEntry
    keep, drop = (guestEntry, other) if guestEntry.n < other.n else (other, guestEntry)
    drop.status = REJECTED(DUPLICATE); revoke(drop.token); keep.userId = userId
    return keep
```

### 4.3. Cải tiến — tín hiệu cụm (nguồn của chỉ số `abnormalSessions`)

Cửa sổ trượt 5 phút: `k(ip_hash) = |distinct visitor_id|`, `k(ip_hash, ua_hash)`. Nếu `k > θ` (θ cấu hình, đề xuất 50 cho IP, 20 cho IP+UA) → gắn `risk_flags`. **Không tự loại** (NAT trường học/văn phòng) — Operator quyết định (PERM-WRM-011). Claim bắt buộc đăng nhập là hàng rào chính: mỗi tài khoản 1 lượt.

| Trade-off | Ghi chú |
|---|---|
| Giữ số nhỏ hơn khi gộp | Không phạt người dùng hợp lệ dùng 2 thiết bị; bot có nhiều visitor cũng chỉ giữ được 1 lượt/tài khoản |
| Không fingerprint xâm lấn | Chỉ hash UA + IP, tôn trọng dữ liệu cá nhân |

## 5. Admission token ký số

### 5.1. Bài toán

MOD-04 cần xác minh nhanh (không gọi mạng) rằng người gọi đã được tiếp nhận cho đúng suất diễn, token không thể giả mạo, chia sẻ hay dùng sau hạn.

### 5.2. Thiết kế

| Thành phần | Giá trị |
|---|---|
| Định dạng | JWS compact, `alg=EdDSA` (Ed25519) đề xuất; `HS256` là phương án đơn giản trong monolith |
| Header | `kid` |
| Claims | `iss=vticket-wrm`, `aud=vticket-bkg`, `sub`, `pid`, `rid`, `eid`, `jti` (= `admission_tokens.id`), `iat` (= `admitted_at`), `exp` |
| Kích thước | ~300–400 byte |

```text
function verify(token, performanceId, userId, now):
    header, claims, sig = parse(token)                         -- lỗi cú pháp -> INVALID
    if header.alg not in ALLOWED or header.kid not in keyring: return INVALID
    if not signatureValid(keyring[header.kid], header, claims, sig): return INVALID
    if claims.aud != "vticket-bkg" or claims.iss != "vticket-wrm": return INVALID
    if now > claims.exp + 5s: return EXPIRED
    if claims.pid != performanceId: return PERFORMANCE_MISMATCH
    if claims.sub != userId: return SUBJECT_MISMATCH
    row = admissionTokens.get(claims.jti)                      -- PK lookup
    if row is null or row.revoked_at is not null: return REVOKED
    return VALID(claims.eid, claims.exp)
```

### 5.3. Baseline vs cải tiến

| Phương án | Mô tả | Ưu | Nhược |
|---|---|---|---|
| Baseline: opaque token + tra DB | Token ngẫu nhiên, MOD-04 tra `admission_tokens` | Thu hồi tức thì, đơn giản | Mỗi hold 1 lookup + không tự mô tả |
| Đề xuất: JWS + tra thu hồi theo PK | Như trên | Không giả mạo được, kiểm claims không cần DB, lookup chỉ 1 PK | Quản lý khóa, xoay khóa |
| Thay thế: JWS không tra DB | Chỉ chữ ký + `exp` | Nhanh nhất | Không thu hồi được khi gộp trùng/loại — **loại** |

| Edge case | Xử lý |
|---|---|
| Xoay khóa | Keyring giữ khóa cũ ≥ TTL tối đa (1800 giây) — BR-WRM-013 |
| Lệch đồng hồ server | Leeway 5 giây |
| Token bị lộ | Ràng buộc `sub` ⇒ vô dụng với tài khoản khác |

## 6. Bảo vệ quá tải (overload factor)

### 6.1. Bài toán

Giảm tốc độ tiếp nhận tự động khi hệ thống phía sau (MOD-04, PostgreSQL, WS gateway) quá tải, kể cả ở chế độ `MANUAL`, sau đó hồi phục mà không dao động mạnh.

### 6.2. Mô hình

Tín hiệu mỗi cửa sổ 10 giây: `L` (p95 tạo hold), `E` (tỉ lệ lỗi tạo hold), `P` (mức dùng pool DB), `K` (kết nối WS / sức chứa gateway). Mỗi tín hiệu có ngưỡng cảnh báo `θw` và nghiêm trọng `θc` ([business-rules.md §3](business-rules.md), BR-WRM-025). Trạng thái: `f ∈ [0, 1]`, `healthyStreak`.

```text
function nextFactor(f, streak, s, th, signalAgeMod04):
    reasons = [x for x in s if x.value > th[x].warn]
    critical = any(x.value > th[x].crit for x in s)
    if critical:            return 0, 0, reasons
    if signalAgeMod04 > 30s: return min(f, 0.5), 0, ["SIGNAL_LOST"]
    if reasons not empty:
        f2 = f * 0.5
        return (0 if f2 < 0.25 else f2), 0, reasons
    streak += 1
    if streak >= 3 and f < 1: return min(1, f + 0.1), 0, []
    return f, streak, []
```

Tốc độ hiệu lực `r_eff = r · f`; tick dùng `r_eff` cho token bucket (§2.6). `f = 0` ⇒ `admission_halted_reason = OVERLOAD`.

### 6.3. Trade-offs

| Chủ đề | Ghi chú |
|---|---|
| Giảm nhân, tăng cộng chậm | Phản ứng nhanh khi xấu, hồi phục thận trọng (~30 giây mỗi +0,1) — đổi lại xả hàng chậm sau sự cố |
| Mất tín hiệu ≠ quá tải | Không về 0 chỉ vì thiếu số liệu (tránh tự dừng bán do lỗi giám sát), nhưng giới hạn 0,5 |
| Chồng với `ADAPTIVE` | AIMD tối ưu `r` trong biên; guard áp trần độc lập — hai vòng điều khiển có thể cùng giảm, chấp nhận vì an toàn hơn; đo dao động ở benchmark B9 |
| Tín hiệu sai | Operator tắt guard có lý do (EC-WRM-021) |

## 7. Tiếp nhận theo khóa/lớp của MOD-16

### 7.1. Khóa thứ tự

Mọi entry có `ordering_key` dạng chuỗi so sánh từ điển: FIFO → `lpad(queue_number, 20)`; chế độ MOD-16 → khóa do API-FAE-020 trả (ví dụ `<stageOrder>:<key>` của FEAT-FAE-007; khóa HMAC của cửa sổ ngẫu nhiên FEAT-FAE-004). Khóa ghi một lần (BR-WRM-026), nên chọn đầu hàng chỉ là range scan trên index `(room_id, access_class, ordering_key) WHERE status='WAITING'`.

### 7.2. Lô theo lớp (`PRIORITY`)

```text
function tickPriority(room, quota):
    backlog = countWaitingByClass(room)                        -- GROUP BY access_class, dùng index
    plan = FAE.planAdmissionBatch(room.phase, quota, backlog)  -- API-FAE-022, Σ plan ≤ quota
    if not plan.admissionAllowed: setHalted(room, POLICY_PAUSED); return
    for cls, n in plan.allocations:
        admitTop(room, cls, n)                                 -- ORDER BY ordering_key LIMIT n FOR UPDATE SKIP LOCKED
```

Entry bỏ lượt trong lớp không tiêu phần của lớp (giống §2.6). Phần dư của lớp rỗng do MOD-16 dồn sang lớp khác (BR-FAE-010).

### 7.3. Cửa sổ ngẫu nhiên trước giờ mở bán

Trước khi cửa sổ đóng: quota 0, không tính vị trí. Khi đóng: publisher quét một lần `ORDER BY ordering_key` (index-only) gán `pᵢ` = thứ hạng, rồi chuyển sang chế độ xếp hạng theo chu kỳ §3.4 (5 giây). Người join sau cửa sổ nhận khóa có tiền tố lớn hơn mọi khóa trong cửa sổ (do MOD-16 cấp), nên luôn xếp sau. Kiểm chứng tính ngẫu nhiên (công bố seed/commitment) thuộc MOD-16 (FEAT-FAE-011).

| Edge case | Xử lý |
|---|---|
| MOD-16 timeout khi join | Khóa FIFO + `ordering_fallback` — entry fallback xếp theo khóa FIFO; với `RANDOMIZED_PRE_OPEN` tiền tố FIFO được chọn để đứng **sau** nhóm cửa sổ (không cho lợi thế từ lỗi) |
| Cửa sổ đóng với n lớn | Một lần O(n) quét; tick tiếp nhận không chờ đẩy vị trí xong (EC-WRM-023) |

## 8. Bỏ lượt và thời gian chờ tối đa

### 8.1. Bỏ lượt

Entry `SKIPPED` giữ khóa ⇒ sau recall nó có khóa nhỏ hơn mọi entry `WAITING` còn lại (vì đã từng ở đầu hàng), nên tick kế tiếp chọn nó trước — không cần cơ chế chèn. Số lượt người phía sau bị lùi bị chặn bởi `max_recalls = 1` mỗi entry. Bất biến: `recall_count ≤ max_recalls`; `SKIPPED` tính là entry hiệu lực của danh tính.

### 8.2. Kế toán thời gian dừng cho chờ tối đa

Tick cộng `Δt` vào `room.halted_seconds_total` khi room `PAUSED` hoặc quota bị ép 0 vì `admission_halted_reason` (không cộng khi quota 0 chỉ vì `max_concurrent` đầy — đó là chờ bình thường). Thời gian chờ tính được của entry: `w = (now − joined_at) − (H_now − H_join)` với `H` = `halted_seconds_total`. O(1) mỗi entry; expiry job quét `(room_id, joined_at) WHERE WAITING` theo thứ tự `joined_at` và dừng sớm khi `now − joined_at < max − warning` (chặn dưới vì `w ≤ now − joined_at`).

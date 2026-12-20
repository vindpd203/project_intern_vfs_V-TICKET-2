# Algorithms — MOD-19 Event Digital Twin (TWN)

> Tổng quan thuật toán mô phỏng toàn hệ thống: [11-algorithms/simulation.md](../../11-algorithms/simulation.md).
> File này đặc tả thuật toán **riêng của engine TWN**. Thuật toán chọn/phân bổ ghế **không** định nghĩa ở đây — engine gọi thư viện allocation
> của [MOD-06](../06-smart-seat-allocation/algorithms.md) / [MOD-15](../15-global-seat-optimization/algorithms.md) (BR-TWN-005).
> Trạng thái: đề xuất, chờ kiểm chứng bằng PoC-07.

## 1. Discrete-event simulation (DES) — vòng lặp chính

```text
init(spec, seed):
  rng      = Prng(seed)                     # xem §2
  clock    = 0
  queue    = MinHeap<(simTime, priority, seq, event)>
  seats    = Uint8Array(spec.seatCount) ← spec.inventorySnapshot
  schedule(arrivals(spec.arrival, rng.sub("arrival")))   # §3
  schedule(incidents(spec.incidents))                    # §6
  schedule(kpiSnapshots every 60_000 ms)

step(maxEvents):
  while n < maxEvents and queue not empty and queue.peek.simTime ≤ horizon:
    e = queue.pop(); clock = e.simTime
    out = handle(e)            # cập nhật trạng thái, có thể schedule sự kiện mới
    assertModelInvariants()    # INV-001/009/010/014 trong mô hình
    emit(out); hasher.update(canonical(out)); n++
  return emitted
```

- `priority` cố định theo loại sự kiện (ví dụ `INCIDENT_STARTED` < `HOLD_EXPIRED` < `AGENT_ARRIVED`) để tie-break khi cùng `simTime`; `seq` tăng dần khi schedule.
- Dừng khi: hết sự kiện, vượt horizon, hoặc sold out và không còn hold nào có thể hết hạn (EC-TWN-004).

## 2. PRNG có seed và substream

| Mục | Đề xuất |
|---|---|
| Generator | `xoshiro256**` (chu kỳ 2^256−1, nhanh, tất định trên mọi nền tảng vì chỉ dùng phép toán số nguyên 64-bit qua `BigInt`/cặp `uint32`) |
| Khởi tạo | `splitmix64(seed)` sinh 4 word trạng thái |
| Substream | `rng.sub(name)` = generator mới seed bằng `splitmix64(seed XOR fnv1a64(name))`. Các substream: `arrival`, `behavior`, `choice`, `payment`, `incident`, `recovery_response`, `tiebreak`; bổ sung v2: `population`, `queue`, `refund`, `capacity` |
| Lý do substream | Common random numbers: what-if đổi tham số thanh toán không làm lệch chuỗi lượt đến (BR-TWN-013) |
| Phân phối | Uniform [0,1) từ 53 bit cao; Exponential = −ln(U)/λ; Lognormal qua Box–Muller (dùng cặp U cố định thứ tự); Rời rạc qua bảng tích lũy + tìm nhị phân; Poisson thinning (§3) |

## 3. Arrival process

- Non-homogeneous Poisson process với cường độ λ(t) theo `arrivalConfig.profile`:
  - `PEAK_AT_OPEN`: λ(t) = λ_peak · e^(−t/τ) + λ_base (đỉnh tại mở bán, mô phỏng "200.000 người truy cập khi mở bán" — **mục tiêu**).
  - `UNIFORM`: λ hằng; `CUSTOM`: mảng cường độ theo phút.
- Sinh bằng **thinning** (Lewis–Shedler): sinh ứng viên với λ_max, chấp nhận với xác suất λ(t)/λ_max. Dừng khi đạt `totalAgents` hoặc hết horizon.
- Mỗi agent khi đến: chọn phân khúc theo `sharePct` (rời rạc), lấy cỡ nhóm, ngân sách, kiên nhẫn từ phân phối của phân khúc.

## 4. Mô hình hành vi agent

| Giai đoạn | Quy tắc |
|---|---|
| Hàng đợi | Có `queueConfig` → `QUEUE_JOINED`; schedule `QUEUE_ABANDONED` tại `t + patience`; admission theo token bucket `admissionRatePerSecond` (FIFO hoặc ngẫu nhiên có seed); token hết hạn sau `admissionTokenTtlSeconds` nếu agent không vào |
| Chọn ghế | Agent `VIP`/nhạy vị trí cao: gọi `SeatChoiceStrategy`. Mặc định gọi allocation library với yêu cầu (k = cỡ nhóm/đơn, tier, ngân sách, accessibility). Utility của phương án: `U = w_loc · score_seat − w_price · price/budget + ε`, với `w_loc = locationSensitivity`, `w_price = priceSensitivity`, `ε ~ Gumbel` từ substream `choice` (logit). Không có phương án U > ngưỡng từ bỏ → agent rời đi (`CART_ABANDONED`, lý do `NO_ACCEPTABLE_SEAT`) |
| Giữ ghế | Ghế trong mô hình `AVAILABLE → HELD`; schedule `HOLD_EXPIRED` tại `t + holdTtlSeconds` |
| Bỏ giỏ | Với xác suất `cartAbandonProb` → `HOLD_RELEASED` tại thời điểm ngẫu nhiên trong TTL |
| Thanh toán | Bắt đầu thanh toán: ghế `HELD → PAYMENT_PENDING` (`PAYMENT_STARTED`); thời gian thanh toán ~ phân phối cấu hình; thất bại với `paymentFailureProb` → ghế `PAYMENT_PENDING → HELD` (hold `PAYMENT_PENDING → ACTIVE` của domain model) và thử lại tối đa `maxPaymentRetries` nếu còn TTL; hết TTL khi đang thanh toán → `AVAILABLE`; thành công → `ORDER_PAID`, ghế `PAYMENT_PENDING → SOLD` |
| Hết hạn | `HOLD_EXPIRED` → ghế `AVAILABLE`, agent quay lại chọn ghế với xác suất cấu hình hoặc rời đi |
| Bỏ hàng đợi (v2) | `PATIENCE_DISTRIBUTION`: như trên. `TARGET_RATE`: mỗi phút chờ mô phỏng, agent rời với xác suất `r = ratePerMinuteWaited` — tương đương thời gian kiên nhẫn ~ Geometric(r) theo phút, sinh một lần khi `QUEUE_JOINED` từ substream `queue` (không lấy mẫu mỗi phút để giữ số sự kiện thấp) |
| Nhu cầu theo nhóm (v2) | Hạng vé yêu cầu khi chọn ghế lấy theo `tierPreference` của phân khúc (rời rạc); không còn ghế hạng đó → thử hạng kế tiếp theo thứ tự ưu tiên với xác suất `1 − priceSensitivity`, ngược lại rời đi (`NO_ACCEPTABLE_SEAT`) |
| Nhóm lớn | Theo `groupSplitPolicy` (EC-TWN-003) |

Các xác suất là **tham số đầu vào** do người dùng cấu hình (hoặc MOD-11 cung cấp dưới dạng phân phối tổng hợp, cùng Phase 5) — engine không tự "học".

## 5. Mô hình doanh thu và giá

- Giá tại thời điểm `HOLD_CREATED` được khóa cho hold đó (mô phỏng `price_locks`); doanh thu ghi nhận tại `ORDER_PAID`.
- Lịch đổi giá (`pricingConfig`) là sự kiện `PRICE_CHANGED` theo `atSimMinute` hoặc trigger khi `soldPct ≥ whenSoldPct` (kiểm tra sau mỗi `ORDER_PAID`).
- Dynamic pricing: gọi `PricingPort.evaluate(stateSummary)` — hàm thuần của MOD-07 (tham số lấy từ `pricing_snapshot` hoặc `pricingConfig`).
- `orphanSeatValueVnd` = Σ giá ghế `AVAILABLE` bị cô lập (định nghĩa orphan seat theo MOD-06) khi kết thúc.

## 6. Mô hình sự cố

| Loại | Hiệu ứng trong mô hình |
|---|---|
| `SECTION_CLOSURE` | Ghế các khu → `BLOCKED` (`INCIDENT`); hold đang có ở khu đó bị hủy, đơn `PAID` đánh dấu "bị ảnh hưởng" và đi vào mô hình hoàn tiền (§12) |
| `PERFORMANCE_CANCELLATION` (v2) | Dừng bán; mọi đơn `PAID` → `REFUND_REQUESTED` (100%); hold đang có bị hủy |
| `PERFORMANCE_POSTPONEMENT` (v2) | Tạm dừng bán trong `durationMinutes`; mỗi đơn `PAID` xin hoàn với xác suất `refundRequestRate` (substream `refund`), còn lại giữ vé; sau thời lượng bán tiếp với cầu giảm theo `refundRequestRate` |
| `REDIS_DOWN` | (Giả định kiến trúc dùng Redis cho hàng đợi/rate limit — chờ PoC-01) admission rate × `throughputFactor`; độ trễ thao tác × `latencyMultiplier` |
| `DB_OVERLOAD` | Thời gian phục vụ hold/thanh toán × `latencyMultiplier`; tỷ lệ lỗi `errorRate` → agent thử lại hoặc bỏ |
| `WORKER_STOPPED` | Sự kiện nền (hết hạn hold, phát hành vé) bị hoãn tới khi sự cố kết thúc → ghế `HELD` lâu hơn TTL |
| `WS_DISCONNECT` | Agent không nhận cập nhật trạng thái ghế → tăng tỷ lệ chọn ghế đã mất (xung đột) theo `errorRate` |

Nhiều sự cố chồng nhau: hệ số nhân lại với nhau, `throughputFactor` lấy tích.

## 7. Dry-run phục hồi

1. Đầu vào: snapshot ghế + danh sách đơn bị ảnh hưởng (ẩn danh, chỉ cỡ nhóm, tier, giá, vị trí) do MOD-12 cung cấp; chiến lược phục hồi (Minimize Cost, Maximize Satisfaction, Maximize Reallocated, Minimize Group Separation, Balanced).
2. Gọi thuật toán matching phục hồi của MOD-12 (Greedy theo nhóm / Hungarian / Min-Cost Max-Flow — sở hữu bởi MOD-12, PoC-06) qua port thuần.
3. Mô hình phản hồi khách: xác suất chấp nhận `p = σ(a − b·Δquality − c·Δprice)` với tham số cấu hình; thời gian phản hồi trong `recovery.offer_response_hours`; hết hạn → hành động mặc định (hoàn tiền).
4. KPI: `reallocatedSeats`, `splitGroups`, `accepted/declined/expired`, `estimatedRefundVnd`.

## 8. KPI

| KPI | Công thức |
|---|---|
| Occupancy rate | ghế `SOLD` / sức chứa bán được, với sức chứa bán được = tổng ghế − `MAINTENANCE` − `RESERVED` − `RECOVERY_HOLD` − `BLOCKED` (mọi lý do), tính theo thời điểm cuối sau thay đổi sức chứa (§10). Ghế che khuất (`view_restriction`) là thuộc tính, vẫn tính vào sức chứa |
| Orphan seats / rate | `orphanSeats` = số ghế `AVAILABLE` cô lập (định nghĩa theo hàm của MOD-17, cùng định nghĩa MOD-06 dùng); `orphanSeatRate` = `orphanSeats` / sức chứa bán được |
| Conversion rate | agent mua thành công / agent được vào bán |
| Group satisfaction rate | nhóm được ngồi liền đủ người / nhóm mua thành công |
| Queue wait mean/p50/p95 | Trung bình (`waitMeanSimSeconds`, cộng nguyên mili-giây rồi chia) và phân vị thời gian từ `QUEUE_JOINED` đến `QUEUE_ADMITTED` (thời gian mô phỏng) |
| Abandon rates | `QUEUE_ABANDONED`/agent vào hàng; `CART_ABANDONED`/agent có hold |

Phân vị tính bằng sắp xếp toàn bộ mẫu (tất định), không dùng sketch xấp xỉ trong Phase 5.

## 9. Sinh tập khách hàng giả lập (FEAT-TWN-015)

```text
generatePopulation(config, seed):
  rng = Prng(config.populationSeed ?? seed).sub("population")
  for i in 0 .. populationSize-1:            # thứ tự cố định theo index
    seg[i]    = discrete(rng, segmentShares)
    group[i]  = discrete(rng, profiles[seg].groupSizeDist)   # 1 với SINGLE
    budget[i] = sampleInt(rng, budgetVnd)                     # số nguyên VND
    tier[i]   = discrete(rng, preferredTierShare ?? profiles[seg].tierPreference)
    member[i] = rng.uniform() < memberShare
    voucher[i]= rng.uniform() < voucherHolderShare
  populationHash = sha256(canonical(seg, group, budget, tier, member, voucher))
```

- Thuộc tính lưu dạng struct-of-arrays (`Uint8Array`/`Int32Array`, ngân sách `BigInt64Array`) theo index agent; agent id = index (không liên quan user thật — BR-TWN-024).
- Thời điểm đến của agent vẫn sinh bởi arrival process (§3) với substream `arrival` — tách khỏi `population` để đổi lịch đến không làm đổi tập khách.
- Preview: histogram tính trên toàn bộ mảng (O(P)); `demandTickets = Σ group[i]`.

## 10. Thay đổi sức chứa (FEAT-TWN-016)

- Mỗi thay đổi là sự kiện `CAPACITY_CHANGED` lập lịch tại `atSimMinute` (priority trước `AGENT_ARRIVED` cùng thời điểm) hoặc kích hoạt khi `soldPct ≥ whenSoldPct` (kiểm tra sau mỗi `ORDER_PAID`, như trigger đổi giá §5).
- `RELEASE_SEATS`: `RESERVED → AVAILABLE`, `BLOCKED(NOT_FOR_SALE|QUOTA) → AVAILABLE` (đúng chuyển hợp lệ của domain-model §3.4). `WITHHOLD_SEATS`: `AVAILABLE → RESERVED` (giữ lại, không bán công khai); ghế không còn `AVAILABLE` tại thời điểm áp dụng (đã bị giữ/bán trong run) được bỏ qua và đếm vào `capacity.skipped`.
- Khu đứng: bộ đếm sức chứa `capacity[zone]`; giảm không thấp hơn số vé đã bán trong mô hình tại thời điểm áp dụng (nếu thấp hơn → giảm tới mức vé đã bán, ghi `capacity.skipped`).
- Kiểm tra hợp lệ tĩnh (BR-TWN-025) khi lưu cấu hình; kiểm tra động khi áp dụng như trên.

## 11. Chiến lược tối ưu ghế (FEAT-TWN-017)

| Chiến lược | Thuật toán trong mô hình |
|---|---|
| `CUSTOMER_PICK` | Agent chọn trong tập phương án khả thi lấy mẫu (k ghế liền theo hàng, hạng ưa thích) theo utility logit (§4); không gọi tối ưu |
| `SSA_RECOMMEND` | Gọi `AllocationPort.recommend(request, seatState)` (MOD-06); agent chấp nhận phương án đầu với xác suất `recommendationAcceptanceProb`, ngược lại quay về `CUSTOMER_PICK` |
| `GSO_BATCH` | Yêu cầu chờ trong cửa sổ `batchWindowSeconds` (sự kiện `BATCH_ALLOCATED` ở cuối cửa sổ); gọi `GlobalOptimizerPort.optimize(requests, seatState, objectiveWeights)` (MOD-15) một lần; kết quả thành hold mô phỏng loại `ALLOCATION` (ghế `HELD`) |
| `fragmentationPenalty` | Thêm `−w_orphan · Δorphan` vào điểm phương án, Δorphan do hàm thuần của MOD-17 tính |

- Ngân sách tính của thư viện truyền dưới dạng **số bước tối đa**; vượt → fallback greedy của chính thư viện, ghi `ALLOCATION_FALLBACK` (tất định — BR-TWN-026).

## 12. Mô hình hoàn tiền (FEAT-TWN-007 mở rộng)

1. Đơn bị ảnh hưởng (do `SECTION_CLOSURE`, hủy, hoặc khách xin hoàn khi hoãn) sinh `REFUND_REQUESTED` tại thời điểm sự cố (+ trễ phản hồi lấy mẫu từ substream `refund`).
2. `ALTERNATIVE_FIRST`: thử tìm ghế thay thế cùng hạng hoặc cao hơn qua `AllocationPort` (ghế mô hình `AVAILABLE → RECOVERY_HOLD`); khách chấp nhận với `alternativeAcceptanceProb` → `RECOVERY_HOLD → SOLD`, `ALTERNATIVE_ACCEPTED`; từ chối → ghế `RECOVERY_HOLD → AVAILABLE` và hoàn tiền.
3. Số tiền hoàn: `FULL` = giá đơn; `PARTIAL_PCT` = ⌊giá × pct / 100⌋ (số nguyên VND). `REFUND_COMPLETED` tại `t + refundProcessingMinutes` (lấy mẫu).
4. KPI: `refundCount`, `refundAmountVnd`, `refundCompletionP95SimMinutes`, `alternativesAccepted`, `revenueRetainedVnd = grossRevenueVnd − refundAmountVnd`.

## 13. Chạy lặp và thống kê rủi ro (FEAT-TWN-019)

- Seed con: `seed_i = splitmix64(masterSeed + i)`, i = 0..N−1 (BR-TWN-029). Mỗi replication là một run độc lập, tất định.
- Thống kê trên các replication `COMPLETED` (n ≥ 2): mean, độ lệch chuẩn mẫu (chia n−1), p5/p50/p95 theo phương pháp nearest-rank trên mẫu đã sắp (tất định).
- Ngưỡng rủi ro `{metric, operator, value}` → `exceedRate = #{replication vượt ngưỡng} / n`. Ước lượng thô với n nhỏ — UI hiển thị kèm n.
- Không suy diễn "xác suất thật"; kết quả phụ thuộc giả định mô hình (BR-TWN-035).

## 14. Chi phí – lợi ích, tác động khách và đề xuất (FEAT-TWN-018/020)

```text
for c in candidates:                         # c là run hoặc nhóm (dùng mean của nhóm)
  revenue  = c.grossRevenueVnd − c.refund.refundAmountVnd
  cost     = fixedCostVnd[c] + floor(revenue * paymentFeeBps / 10_000)
             + refundHandlingCostVnd * c.refund.refundCount
             + compensationPerAffectedVnd * c.incident.affectedAgents
  net[c]   = revenue − cost                  # BigInt, VND
impact[c]  = { waitMean, waitP95, queueAbandonRate, unservedRate, splitGroupRate, affectedCustomers }

feasible = [c for c in candidates if all(constraint(c))]
for metric m in weights:                     # chuẩn hóa min–max trên feasible
  x̂[c][m] = (x − min) / (max − min)  (đảo chiều với metric "càng thấp càng tốt"); max = min → 1
score[c] = Σ weights[m] · x̂[c][m]
ranking  = sort(feasible, by score desc, then label asc)
```

- `customerImpact` tổng hợp = trung bình chuẩn hóa của các chỉ số tác động (cùng chiều "thấp là tốt").
- Giải thích: với ứng viên đứng đầu, liệt kê `weights[m] · x̂[c][m]` từng tiêu chí và chênh lệch với ứng viên thứ hai; ứng viên bị loại kèm ràng buộc vi phạm.
- Ví dụ 19.3 của đặc tả (A/B/C) là dữ liệu giả định — chỉ dùng làm ca kiểm thử minh họa (TC-TWN-080), không phải kết quả.

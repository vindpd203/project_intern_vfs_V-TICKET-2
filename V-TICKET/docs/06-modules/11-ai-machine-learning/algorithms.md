# Algorithms — MOD-11 AI & Machine Learning (AIM)

> Bảy bài toán round 1 (A1–A7) + tám bài toán bổ sung theo đặc tả v2 (A8–A15, mở rộng A1+), mỗi bài có: phát biểu, mô hình toán, baseline vs cải tiến, pseudocode, độ phức tạp (tóm tắt — chi tiết [complexity-analysis.md](complexity-analysis.md)), trade-off, edge case, kế hoạch đánh giá (chi tiết [benchmark-plan.md](benchmark-plan.md)).
> **Chưa có kết quả đo.** Mọi lựa chọn là đề xuất; quyết định cuối dựa trên benchmark so baseline (BR-AIM-010).
> Ký hiệu: p suất diễn, t hạng vé, d ngày (hoặc giờ) tính đến giờ diễn, C_{p,t} ghế còn bán được, τ mức quantile.

## 0. Giao thức đánh giá chung

- **Chia theo thời gian (rolling-origin backtest):** fold k huấn luyện trên dữ liệu trước mốc o_k, đánh giá trên (o_k, o_k + H]. Không chia ngẫu nhiên với dữ liệu chuỗi thời gian (BR-AIM-009).
- Baseline và mô hình cải tiến chạy trên **cùng** fold, cùng feature as-of.
- Báo cáo tách `REAL` / `SYNTHETIC`; với dữ liệu mô phỏng, các run huấn luyện và đánh giá dùng **seed khác nhau** để tránh mô hình "học thuộc" một quỹ đạo PRNG.
- Seed cố định cho mọi thuật toán ngẫu nhiên; ghi `random_seed`.

---

## A1. Dự báo nhu cầu (FEAT-AIM-005)

**Phát biểu.** Dự báo y_{p,t,d} = số vé hạng t của suất p bán trong ngày d, cho mọi d từ hiện tại đến giờ diễn, kèm quantile τ ∈ {0.1, 0.5, 0.9}.

**Mô hình toán.** Tìm f_τ tối thiểu hóa pinball loss:

```
L_τ(y, ŷ) = max( τ·(y − ŷ), (τ − 1)·(y − ŷ) )
f_τ = argmin_f Σ_{p,t,d} L_τ(y_{p,t,d}, f(x_{p,t,d}))
Ràng buộc hậu xử lý: 0 ≤ ŷ_{0.1} ≤ ŷ_{0.5} ≤ ŷ_{0.9},  Σ_d ŷ_{τ,p,t,d} ≤ C_{p,t}
```

Feature x (as-of): `days_to_show`, `hours_since_sales_open`, `sold_ratio` (đã bán/sức chứa), `sales_last_24h`, `holds_last_1h`, `queue_peak_len`, `price_vnd`, `price_ratio_to_category_median`, `day_of_week`, `is_holiday`, `venue_capacity_bucket`, `category`, `sales_phase`.

| | Baseline | Cải tiến |
|---|---|---|
| Thuật toán | **B1 Seasonal naive**: ŷ_d = y_{d−7} (cùng thứ tuần trước) khi suất diễn có ≥ 7 ngày bán. **B2 Template curve** (cold start): đường cong tỷ lệ bán tích lũy F_g(h) của nhóm g (thể loại × cỡ địa điểm) học từ dữ liệu sẵn có (ban đầu là mô phỏng) | **HistGradientBoostingRegressor(loss="quantile")**, một mô hình cho mỗi τ |
| Ưu | Không cần huấn luyện, dễ giải thích | Dùng nhiều feature, học tương tác giá × thời gian |
| Nhược | Không phản ứng với giá, hàng đợi; B1 vô dụng lúc mới mở bán | Cần dữ liệu; rủi ro học giả định mô phỏng |

Quantile cho B2: từ phân phối thực nghiệm của F_g giữa các sự kiện trong nhóm (percentile 10/50/90).

**Pseudocode.**
```
function forecastDemand(p, t, asOf):
    rem ← remainingSellable(p, t, asOf)              # từ BKG, theo 8 trạng thái ghế (BR-AIM-031)
    if realObservations(p) < MIN_OBS or hoursSinceOpen(p) < 24:
        q ← templateCurve(group(p), hoursSinceOpen(p), rem)   # B2
        flag ← INSUFFICIENT_DATA
    else:
        X ← buildFeaturesAsOf(p, t, asOf, days = asOf..showDate)
        q ← { τ: model_τ.predict(X) for τ in {0.1, 0.5, 0.9} }
        flag ← OK (hoặc SYNTHETIC_ONLY theo version)
    q ← sortPerRow(q)                                  # đảm bảo đơn điệu
    q ← capCumulative(q, rem)                          # Σ_d ≤ rem cho từng τ
    return q, flag
```

**Độ phức tạp (tóm tắt).** Huấn luyện O(T·n·m) mỗi quantile (T cây, n dòng, m feature, histogram binning); suy luận O(T·D) mỗi dòng (D độ sâu).

**Trade-off.** Một mô hình mỗi τ đơn giản nhưng có thể "cắt chéo" quantile → hậu xử lý sắp xếp. Gộp mọi sự kiện vào một mô hình toàn cục (global model) tốt hơn mô hình riêng từng sự kiện khi mỗi sự kiện ít dữ liệu.

**Edge cases.** Ngày không bán (y = 0 nhiều) → không dùng MAPE làm metric chính; sức chứa giảm do sự cố → `capCumulative` theo `rem` mới (EC-AIM-014); giá đổi giữa kỳ → feature giá as-of.

**Đánh giá.** Metric chính **WAPE** = Σ|y − ŷ_{0.5}| / Σy; phụ: MAE, MAPE (chỉ ngày y > 0), pinball loss trung bình; guardrail: coverage P10–P90 ∈ [70%, 90%].

---

## A2. Dự báo doanh thu (FEAT-AIM-006)

**Phát biểu.** Doanh thu gộp còn lại R_p = Σ_t Σ_d y_{p,t,d} · price_{t,d}, với quantile.

**Mô hình.** Mô phỏng Monte Carlo S kịch bản từ quantile nhu cầu. Hàm quantile Q_{t,d}(u) nội suy tuyến tính từng đoạn qua (0.1, ŷ_{0.1}), (0.5, ŷ_{0.5}), (0.9, ŷ_{0.9}), ngoại suy đuôi bị chặn [0, rem]. Dùng **một** u_t ~ U(0,1) cho mỗi hạng trong mỗi kịch bản (giả định đồng biến giữa các ngày: một sự kiện "hot" thì hot suốt kỳ) — cho khoảng rộng, thận trọng.

```
R^(s) = realized + Σ_t Σ_d Q_{t,d}(u_t^(s)) · price_{t,d},   s = 1..S
R_τ = quantile_τ({R^(s)})
```

| | Baseline | Cải tiến |
|---|---|---|
| Thuật toán | R = realized + Σ ŷ_{0.5} · price (điểm, không khoảng) | Monte Carlo S = 1.000 từ quantile nhu cầu |
| Trade-off | Không có bất định | Giả định đồng biến có thể làm khoảng quá rộng; thay bằng copula khi có dữ liệu thật |

**Pseudocode.**
```
function forecastRevenue(p, S = 1000, seed):
    rng ← PRNG(seed)
    for s in 1..S:
        total ← realizedRevenue(p)
        for t in tiers(p):
            u ← rng.uniform()
            cum ← 0
            for d in days(p):
                q ← min(interpQuantile(t, d, u), rem(t) − cum)
                cum ← cum + q
                total ← total + q · price(t, d)
        R[s] ← total
    return quantile(R, 0.1), quantile(R, 0.5), quantile(R, 0.9)
```

**Độ phức tạp.** O(S · |tiers| · |days|).
**Edge cases.** Giá đổi (`pricing.price.changed`) → dự báo cũ gắn nhãn đến batch sau; voucher/giảm giá không mô hình hóa (doanh thu gộp theo bảng giá).
**Đánh giá.** APE của doanh thu cuối cùng tại các mốc T−30, T−7, T−1 ngày; coverage khoảng.

---

## A3. Dự báo thời điểm bán hết (FEAT-AIM-007)

**Phát biểu.** T_sell(p,t) = min{ d : Σ_{k ≤ d} y_{p,t,k} ≥ C_{p,t} }; dự báo P(T_sell ≤ giờ diễn) và quantile của T_sell.

**Mô hình.** Dùng lại kịch bản của A2: với mỗi kịch bản s, tính T_sell^(s) (∞ nếu không bán hết).

```
P_sellout = (1/S) · Σ_s 1[T_sell^(s) ≤ showTime]
T_τ = quantile_τ({T_sell^(s) : T_sell^(s) < ∞})   # chỉ báo khi P_sellout ≥ 0.1
```

| | Baseline | Cải tiến |
|---|---|---|
| Thuật toán | Ngoại suy vận tốc: v = vé bán 24 h gần nhất; T = now + rem / v | Phân phối từ kịch bản Monte Carlo |
| Ưu/nhược | Phản ứng nhanh nhưng nhiễu cao, không có xác suất | Nhất quán với A1/A2, có xác suất |

**Edge cases.** Đã bán hết → `alreadySoldOut` (xác suất 1); v = 0 → baseline trả "không bán hết"; ghế trả lại do hoàn vé làm "hết" rồi "còn" → dùng định nghĩa lần đầu chạm 0.
**Đánh giá.** Brier score cho P_sellout; MAE (giờ) của T_{0.5} trên các trường hợp thực sự bán hết; biểu đồ calibration.

---

## A4. Phát hiện bất thường (FEAT-AIM-008)

**Phát biểu.** Với mỗi thực thể e (user_pseudo_id hoặc device hash) trong cửa sổ 15 phút, chấm điểm bất thường s(e) ∈ [0,1]; cảnh báo khi s(e) ≥ θ.

Feature x_e: `holds_per_min`, `hold_release_ratio`, `hold_expire_ratio`, `distinct_seats_touched`, `distinct_performances`, `payment_fail_ratio`, `queue_rejoin_count`, `median_interaction_interval_ms`, `ip_entity_fanout` (số tài khoản trên cùng IP hash). Chuẩn hóa: chia cho median cửa sổ để giảm báo động giả khi toàn hệ thống cùng tăng (EC-AIM-013).

| | Baseline | Cải tiến |
|---|---|---|
| Thuật toán | **Robust z-score**: z_j = (x_j − med_j) / (1.4826 · MAD_j); s = max_j |z_j|, chuẩn về [0,1] bằng hàm logistic | **Isolation Forest**: s(x) = 2^(−E[h(x)] / c(ψ)), c(ψ) = 2H(ψ−1) − 2(ψ−1)/ψ, ψ = 256, 200 cây |
| Ưu | Giải thích trực tiếp feature nào lệch | Bắt bất thường đa chiều (kết hợp nhiều feature bình thường) |
| Nhược | Bỏ sót bất thường kết hợp | Khó giải thích → bổ sung top feature theo z-score kèm điểm IF |

**Pseudocode.**
```
function detectAnomalies(window):
    X ← aggregateFeatures(events in window, by entity)
    X ← X / median(X, axis = entities)               # chuẩn hóa theo mặt bằng
    s ← isolationForest.score(X)
    θ ← calibratedThreshold(version)                 # percentile trên dữ liệu huấn luyện
    alerts ← [e for e in X if s[e] ≥ θ and not alertedWithin(e, 30 min)]
    if |alerts| > MAX_ALERTS: return [systemWideAlert(window, |alerts|)]
    return [(e, s[e], topFeaturesByRobustZ(X[e])) for e in alerts]
```

**Trade-off.** Không có nhãn thật → huấn luyện không giám sát; ngưỡng θ chọn theo tỷ lệ cảnh báo Operator xử lý được, không theo "độ chính xác" giả định.
**Edge cases.** Mở bán hot hợp lệ; một IP NAT chung nhiều người thật (ký túc xá) → `ip_entity_fanout` không đủ để cảnh báo một mình.
**Đánh giá.** Dữ liệu mô phỏng có bot gắn nhãn (benchmark DS-AIM-02): precision, recall, F1, PR-AUC; số cảnh báo/cửa sổ; khi có dữ liệu thật: precision theo nhãn ack/dismiss của Operator.

---

## A5. Gợi ý sự kiện (FEAT-AIM-009)

**Phát biểu.** Với khách u, xếp hạng sự kiện j còn mua được, trả top-N.

**Đặc thù:** sự kiện là "item sống ngắn" (vài tuần) — **cold start item là mặc định**, nên phần nội dung (content) bắt buộc.

**Mô hình.** Tương tác ngầm w_{u,i} = Σ trọng số hành vi (xem = 1, giữ ghế = 3, mua = 5) · e^(−Δt/30 ngày).

```
CF:       sim(i, j) = |U_i ∩ U_j| / sqrt(|U_i| · |U_j|)        (cosine trên tập người mua/giữ ghế)
          score_cf(u, j) = Σ_{i ∈ H_u} w_{u,i} · sim(i, j)
Content:  score_ct(u, j) = cos(profile_u, v_j),  v_j = one-hot(thể loại, thành phố, ban tổ chức, khoảng giá)
          profile_u = Σ_{i ∈ H_u} w_{u,i} · v_i
Hybrid:   score(u, j) = α · norm(score_cf) + (1 − α) · norm(score_ct),  α = 0 nếu j chưa có tương tác
```

| | Baseline | Cải tiến |
|---|---|---|
| Thuật toán | Phổ biến theo (thành phố, thể loại) trong 14 ngày: đếm hold+mua | Hybrid item-item co-occurrence + content |
| Ưu/nhược | Không cá nhân hóa, mạnh với khách mới | Cá nhân hóa; cần đủ khách có lịch sử, nhạy với dữ liệu mô phỏng (BR-AIM-007) |

**Pseudocode.**
```
function recommend(u, N):
    if not consent(u): return popular(city(u), N)
    H ← history(u)                                   # bút danh
    if H empty: return popular(city(u), N)
    cand ← eligibleEvents()                          # PUBLISHED, chưa qua, còn ghế
    for j in cand:
        s_cf ← Σ_{i∈H} w(u,i) · topKSim(i).get(j, 0)
        s_ct ← cosine(profile(H), contentVector(j))
        score[j] ← α(j) · s_cf + (1 − α(j)) · s_ct
    return topN(score, N) ∪ fillWith(popular, N)
```

**Edge cases.** Khách chỉ mua một lần; sự kiện bị hủy sau khi tính (lọc khi phục vụ); xoay salt (EC-AIM-007).
**Đánh giá.** Temporal leave-last-out: ẩn tương tác cuối của mỗi khách; precision@10, recall@10, NDCG@10, catalog coverage, tỷ lệ gợi ý sự kiện mới (novelty).

---

## A6. Phân nhóm khách hàng (FEAT-AIM-010)

**Phát biểu.** Gán mỗi khách (bút danh) vào một trong k nhóm có ý nghĩa marketing.

Feature: recency (ngày từ lần mua cuối), frequency (số đơn 12 tháng), monetary (tổng chi), `group_purchase_ratio` (đơn ≥ 2 vé), `avg_price_band`, `queue_abandon_rate`, `lead_time_days` (mua trước giờ diễn bao lâu). Biến đổi log1p + chuẩn hóa z-score.

```
k-means: min_{μ_1..μ_k} Σ_i min_c ||x_i − μ_c||²
Chọn k ∈ {3..8}: max silhouette s = mean_i (b_i − a_i) / max(a_i, b_i)
```

| | Baseline | Cải tiến |
|---|---|---|
| Thuật toán | RFM ngũ phân vị: R, F, M ∈ {1..5}; luật gán nhãn (ví dụ "Trung thành" = R≥4, F≥4) | k-means++ (n_init = 10, seed cố định) trên RFM + hành vi |
| Ưu/nhược | Dễ hiểu, ổn định | Phát hiện nhóm phi tuyến hơn (ví dụ "đi nhóm, mua sát giờ"); nhãn nhóm cần người đặt |

**Pseudocode.**
```
function segment(X, seed):
    Z ← standardize(log1p(X))
    best ← argmax_{k in 3..8} silhouette(kmeans(Z, k, seed))
    model ← kmeans(Z, best, seed)
    report ← aggregateBySegment(model.labels, minGroup = 10)   # BR-AIM-004
    return model, report
```

**Edge cases.** Khách chỉ có 1 đơn (đa số khi mới có dữ liệu); nhóm < 10 bị gộp; dữ liệu mô phỏng tạo cụm "đẹp" giả tạo (do phân phối kịch bản) → báo cáo phải ghi nguồn.
**Đánh giá.** Silhouette, Davies–Bouldin, độ ổn định ARI giữa 20 bootstrap, kích thước nhóm nhỏ nhất.

---

## A7. Dự báo bỏ hàng đợi (FEAT-AIM-011)

**Phát biểu.** Với lượt chờ i ở trạng thái `WAITING` tại thời điểm quan sát, dự báo y_i = 1 nếu chuyển `ABANDONED` trong 10 phút tới; tổng hợp theo phòng.

Feature x_i: `position`, `position / initial_position`, `minutes_waited`, `displayed_eta_minutes`, `position_change_rate_per_min`, `device_type`, `reconnect_count`, `event_popularity` (tỷ lệ lượt chờ/sức chứa).

```
p_i = σ(wᵀx_i + b),  min_w Σ_i −[y_i log p_i + (1 − y_i) log(1 − p_i)] + λ||w||²
Tổng hợp phòng: E[N] = Σ_i p_i,  Var[N] = Σ_i p_i(1 − p_i)
Khoảng 80% ≈ E[N] ± 1.2816 · sqrt(Var[N])   (xấp xỉ chuẩn cho Poisson-binomial, giả định độc lập)
```

| | Baseline | Cải tiến |
|---|---|---|
| Thuật toán | Tỷ lệ bỏ lịch sử theo thập phân vị vị trí × khoảng thời gian chờ | Logistic regression L2, `class_weight="balanced"`, hiệu chỉnh xác suất (Platt nếu cần) |
| Ưu/nhược | Đơn giản | Kết hợp nhiều tín hiệu, hệ số dễ giải thích, chấm điểm O(m) mỗi lượt trong Express |

**Pseudocode.**
```
function abandonmentForecast(room):
    entries ← waitingEntries(room)
    if |entries| > SAMPLE_LIMIT: entries ← sample(entries, 10%); scale ← 10; flag ← SAMPLED
    sum, var ← 0, 0
    for e in entries:
        p ← sigmoid(dot(w, features(e)) + b)
        sum ← sum + p;  var ← var + p · (1 − p)
    E ← scale · sum;  sd ← scale · sqrt(var)      # khi lấy mẫu, sd xấp xỉ
    return E, max(0, E − 1.2816·sd), E + 1.2816·sd
```

**Edge cases.** Giả định độc lập sai khi có sự kiện chung (thông báo "hết vé" làm nhiều người bỏ cùng lúc) → khoảng quá hẹp; ghi rõ trong model card. Không dùng p_i để sắp xếp lại hàng đợi (BR-AIM-026).
**Đánh giá.** AUC-ROC, PR-AUC, Brier, ECE (calibration); MAE của E[N] so với số bỏ thực tế mỗi 10 phút.

---

## 8. Danh sách thuật toán cho phép theo họ (allowlist)

| Họ | Baseline | Cải tiến | Metric chính | Guardrail |
|---|---|---|---|---|
| DEMAND_FORECAST | `SEASONAL_NAIVE`, `TEMPLATE_CURVE` | `HIST_GRADIENT_BOOSTING_QUANTILE` | WAPE | Coverage P10–P90 70–90% |
| REVENUE_FORECAST | `POINT_FROM_DEMAND` | `MONTE_CARLO_FROM_DEMAND` | APE (T−7) | Coverage |
| SELLOUT_TIME | `VELOCITY_EXTRAPOLATION` | `MONTE_CARLO_FROM_DEMAND` | Brier | MAE giờ |
| ANOMALY_DETECTION | `ROBUST_ZSCORE` | `ISOLATION_FOREST` | F1 (dữ liệu có nhãn mô phỏng) | Cảnh báo/cửa sổ ≤ 50 |
| EVENT_RECOMMENDATION | `POPULARITY` | `ITEM_ITEM_COOCCURRENCE_HYBRID` | NDCG@10 | Coverage ≥ 30% catalog |
| CUSTOMER_SEGMENTATION | `RFM_QUINTILE` | `KMEANS` | Silhouette | Nhóm nhỏ nhất ≥ 10, ARI ≥ 0.7 |
| QUEUE_ABANDONMENT | `POSITION_BUCKET_RATE` | `LOGISTIC_REGRESSION` | AUC-ROC | ECE ≤ 0.05 |

Ngưỡng guardrail là **đề xuất**, sẽ hiệu chỉnh sau benchmark đầu tiên.

---

## Bổ sung theo đặc tả v2 (Phase 5)

> Ký hiệu thêm: z khu vực, Z_p tập khu của suất p, q số vé yêu cầu (1..6), π chương trình khuyến mãi. **Ghế còn bán** C theo 8 trạng thái (BR-AIM-031): `AVAILABLE` + phần `HELD`/`PAYMENT_PENDING` có thể hết hạn; loại `SOLD`, `BLOCKED` (mọi lý do), `MAINTENANCE`, `RESERVED`, `RECOVERY_HOLD`. Chưa có kết quả đo.

## A1+. Mở rộng dự báo nhu cầu theo khu vực (FEAT-AIM-005)

**Hòa giải (reconciliation) top-down.** Dự báo cấp (p, t) như A1, phân bổ xuống khu theo tỷ trọng lịch sử w_{z|t} (template theo loại khu, làm trơn Laplace):

```
ŷ_{τ,p,z,t} = min( C_{p,z,t},  ŷ_{τ,p,t} · w_{z|t} )
dư = ŷ_{τ,p,t} − Σ_z ŷ_{τ,p,z,t}  → phân bổ lại cho khu còn chỗ theo w (lặp ≤ |Z_p| lần)
```
Trả cả `unconstrained` (trước khi chặn C) và `expectedSold` (sau khi chặn) — BR-AIM-032. Độ phức tạp O(|Z_p| · |T| · |Z_p|) mỗi suất (lặp phân bổ lại). Đánh giá: WAPE cấp khu, tổng khu khớp tổng suất (TC-AIM-057).

## A8. Dự báo lưu lượng truy cập khi mở bán (FEAT-AIM-014)

**Phát biểu.** Với đợt bán s, dự báo Q_s = số người vào phòng chờ trong 60 phút đầu và đường cong theo phút, quantile 0.1/0.5/0.9. Chỉ dùng bộ đếm tổng hợp (BR-AIM-052).
**Baseline.** `ANALOG_EVENTS`: trung vị Q của k = 5 đợt bán tương tự (cùng thể loại, cỡ địa điểm) nhân hệ số quy mô (số người theo dõi/đăng ký bốc thăm hiện tại ÷ của sự kiện tương tự).
**Cải tiến.** `HIST_GRADIENT_BOOSTING_QUANTILE` trên log Q với feature: số đăng ký bốc thăm, lượt xem trang 7 ngày (từ MOD-14, nếu có), số người theo dõi, giá trung vị, sức chứa, giờ mở bán, ngày trong tuần, khoảng cách tới giờ diễn. Đường cong theo phút: hình dạng chuẩn hóa từ đợt tương tự × Q dự báo.
**Edge.** Sự kiện mới không có tương tự → template theo thể loại + cờ `INSUFFICIENT_DATA`. Dự báo chỉ để Operator chuẩn bị; không tự đổi cấu hình hàng đợi (TC-AIM-063).
**Đánh giá.** WAPE trên Q, coverage P10–P90.

## A9. Gợi ý khu vực & tín hiệu sở thích chỗ ngồi (FEAT-AIM-015, 016)

**Gợi ý khu (A9a).** Cho suất p và q:
```
function recommendZones(p, q, user?):
    cand ← { z ∈ Z_p : contiguousBlocks(z, q) ≥ 1 }         # từ snapshot ghế AVAILABLE (đọc qua BKG)
    for z in cand:
        u(z) ← α·valueScore(z) + β·availabilityScore(z, q) + γ·pref(user, z)   # pref = 0 nếu không consent/không có tín hiệu
    return top-3 theo u, kèm lý do từ thành phần đóng góp lớn nhất
```
`availabilityScore` = log(1 + số khối q ghế liền kề); `valueScore` = vị trí (khoảng cách sân khấu chuẩn hóa) ÷ giá. Hệ số α, β, γ là tham số đề xuất. Không giữ ghế, số ghế là snapshot (BR-AIM-035).

**Sở thích chỗ ngồi (A9b).** Mô hình **conditional logit** trên lịch sử chọn ghế: với mỗi lần mua, tập lựa chọn là các khối ghế còn trống lúc chọn, xác suất chọn khối j:
```
P(j) = exp(θᵀ x_j) / Σ_k exp(θᵀ x_k),   x = [stageDistance, centerOffset, aisle, rowDepth, priceBand, viewRestriction]
θ_user = (n_u · θ̂_u + λ · θ_global) / (n_u + λ)      # co về mức chung khi ít đơn (shrinkage)
```
Baseline `GLOBAL_POPULARITY` (θ_global cho mọi người). Chỉ người có consent (BR-AIM-034) và ≥ `ml.seat_pref_min_orders` đơn `PAID` (BR-AIM-036); ngược lại API-AIM-028 trả `null`. Tín hiệu là trọng số mềm cho MOD-18/MOD-06, không vượt ràng buộc cứng (liền kề, tiếp cận, 6 vé/đơn). Đánh giá: log-loss và hit-rate@3 trên lần mua kế tiếp.

## A10. Dự báo tác động khuyến mãi (FEAT-AIM-017)

**Mô hình.** Uplift so với kịch bản không khuyến mãi:
```
demand_with(π) = demand_base · (1 + ε_disc · discountPct(π)) · exposure(π, t)
incremental = demand_with − demand_base
cannibalization = redemptions(π) − incremental      # khách lẽ ra vẫn mua giá đầy đủ
netRevenueDelta = incremental · netPrice − redemptions · discountVnd
```
ε_disc từ A11 (nếu có) hoặc ước lượng từ lịch sử voucher cùng thể loại (`PROMOTION_IMPACT`, baseline `HISTORICAL_REDEMPTION_RATE`, cải tiến `HIST_GRADIENT_BOOSTING_QUANTILE` trên tỷ lệ dùng). Nhiều chương trình: mô phỏng Monte Carlo S kịch bản, mỗi khách dùng tối đa một chương trình không `combinable` (lấy chương trình có lợi nhất) — không cộng tuyến tính (EC-AIM-019). Ngân sách/`usageLimit` cắt tại thời điểm cạn → `budgetExhaustedAtP50`.
**Đánh giá.** Sai số số lượt dùng dự báo vs thực tế khi chương trình kết thúc.

## A11. Độ co giãn & hiệu quả giá vé (FEAT-AIM-018)

**Mô hình.** Hồi quy log-log có hiệu ứng cố định theo suất và theo ngày-tới-giờ-diễn:
```
log(sales_{p,t,d} + 1) = a_{p,t} + g(d) + ε_t · log(price_{p,t,d}) + δ·promoActive_{p,d} + u
```
ε_t = độ co giãn hạng t, khoảng tin cậy 95% bằng bootstrap theo suất (B = 200 mẫu). Hiệu quả mỗi lần đổi giá: so `actualSoldAfter` với `counterfactualP50` (A1 với giá cũ). Chỉ kết luận khi ≥ `ml.price_eval_min_days` ngày bán và ≥ 2 mức giá; giá đổi > 1 lần/ngày hoặc trùng thời gian khuyến mãi → nhãn nhiễu (EC-AIM-020). Không phải định giá tối ưu (thuộc MOD-07) — BR-AIM-038.

## A12. Dự báo tỷ lệ lấp đầy (FEAT-AIM-019)

```
occupancySold_p = Σ_t expectedSold_{p,t} / sellableBase_p        # sellableBase theo BR-AIM-039
attendance_p   = occupancySold_p · showUp_p
showUp_p       = Beta-Binomial hậu nghiệm: (α0 + checkins_hist) / (α0 + β0 + tickets_hist), tiên nghiệm theo thể loại, mặc định ml.default_show_up_rate
```
Quantile từ Monte Carlo chung với A2/A3. Vé mời phát hành từ `RESERVED` tính riêng (`invitationSeats`).

## A13. Bộ phát hiện bất thường nghiệp vụ (FEAT-AIM-020)

Quy tắc thuần, chạy cùng chu kỳ A4 (in-process), cửa sổ trượt W = 15 phút (hoặc dài hơn với chuyển nhượng):

| Mã quy tắc | Điều kiện (ngưỡng từ `ml.anomaly.*`) | Mức độ |
|---|---|---|
| `HOLD_CYCLE` | Số hold `EXPIRED`/`RELEASED` của chủ thể cùng suất trong W ≥ `hold_cycle_threshold` | MEDIUM; HIGH nếu ≥ 2× |
| `SAME_SEAT_REHOLD` | Cùng ghế bị một chủ thể giữ lại ≥ `same_seat_rehold_threshold` lần | HIGH |
| `PAYMENT_FAIL_BURST` | `payment.payment.failed` của chủ thể ≥ `payment_fail_threshold` trong 10 phút | MEDIUM |
| `ORPHAN_SPIKE` | `payment.payment.orphaned` theo suất vượt ngưỡng → `SYSTEM_WIDE` | HIGH |
| `REFUND_BURST` | Yêu cầu hoàn của chủ thể ≥ `refund_request_threshold` trong 24 giờ | MEDIUM |
| `TRANSFER_CHAIN` | Một vé chuyển ≥ `transfer_chain_threshold` lần trong 48 giờ | HIGH |
| `TRANSFER_FANOUT` | Chủ thể chuyển cho ≥ `transfer_recipients_threshold` người nhận khác nhau / ≥ `transfer_count_threshold` vé trong 24 giờ | MEDIUM |
| `QUICK_FLIP` | `resale.listing.created` trong ≤ `quick_flip_minutes` sau khi mua | LOW; MEDIUM nếu lặp |

Độ phức tạp O(E_W) mỗi chu kỳ với E_W số event trong cửa sổ (đếm theo khóa băm). Điểm `score` = min(1, giá trị ÷ (2 × ngưỡng)). Chỉ dựa IP → tối đa MEDIUM (EC-AIM-021).

## A14. Giám sát sai số & drift (FEAT-AIM-022)

```
liveMetric_v = metric(primary, { (ŷ_i, y_i) : i ∈ window, y_i quan sát được })
degradation = (liveMetric_v − liveMetric_baseline) / liveMetric_baseline     # chiều "xấu đi" theo loại metric
PSI_f = Σ_bins (a_b − e_b) · ln(a_b / e_b)      # e: phân phối lúc huấn luyện, a: phân phối live, 10 bin theo phân vị
DEGRADED ⇔ (n ≥ 30 ∧ degradation > ml.monitoring_degradation_pct) ∨ max_f PSI_f > ml.drift_psi_threshold
```
O(n_window + m · bins) mỗi version. Baseline live tính lại trên cùng cửa sổ.

## A15. Registry quy tắc dự phòng (FEAT-AIM-023)

| Họ | `fallback_rule_code` | Quy tắc |
|---|---|---|
| DEMAND_FORECAST | `TEMPLATE_CURVE_V1` | B2 của A1 |
| REVENUE_FORECAST | `POINT_FROM_DEMAND_V1` | Nhu cầu × giá hiện hành |
| SELLOUT_TIME | `VELOCITY_EXTRAPOLATION_V1` | Tốc độ 24 giờ gần nhất |
| ANOMALY_DETECTION | `BUSINESS_RULES_V1` | Chỉ A13 |
| EVENT_RECOMMENDATION | `POPULARITY_V1` | Phổ biến theo thể loại/thành phố |
| CUSTOMER_SEGMENTATION | `RFM_QUINTILE_V1` | RFM |
| QUEUE_ABANDONMENT | `POSITION_BUCKET_RATE_V1` | Tỷ lệ theo nhóm vị trí |
| TRAFFIC_FORECAST | `ANALOG_EVENTS_V1` | Baseline A8 |
| OCCUPANCY_FORECAST | `DEFAULT_SHOW_UP_V1` | A12 với `ml.default_show_up_rate` |
| SEAT_PREFERENCE | `NO_SIGNAL_V1` | Trả `null` |
| PROMOTION_IMPACT | `HISTORICAL_REDEMPTION_RATE_V1` | Tỷ lệ dùng trung vị cùng thể loại |
| PRICE_ELASTICITY | `NO_ESTIMATE_V1` | Không kết luận, nhãn `INSUFFICIENT_DATA` |

Thiếu đầu vào cho quy tắc → `NO_FORECAST` (EC-AIM-029).

## 8b. Allowlist bổ sung (5 họ mới)

| Họ | Baseline | Cải tiến | Metric chính | Guardrail |
|---|---|---|---|---|
| TRAFFIC_FORECAST | `ANALOG_EVENTS` | `HIST_GRADIENT_BOOSTING_QUANTILE` | WAPE | Coverage P10–P90 70–90% |
| OCCUPANCY_FORECAST | `DEFAULT_SHOW_UP` | `BETA_BINOMIAL_SHOW_UP` | MAE (điểm %) | Coverage |
| SEAT_PREFERENCE | `GLOBAL_POPULARITY` | `CONDITIONAL_LOGIT_SHRINKAGE` | Log-loss | Hit-rate@3 không thấp hơn baseline |
| PROMOTION_IMPACT | `HISTORICAL_REDEMPTION_RATE` | `HIST_GRADIENT_BOOSTING_QUANTILE` | WAPE lượt dùng | Coverage |
| PRICE_ELASTICITY | `NO_ESTIMATE` | `LOG_LOG_FIXED_EFFECTS` | RMSE log-sales (holdout) | Dấu ε ≤ 0 trên ≥ 80% hạng |

Ngưỡng guardrail là **đề xuất**, chưa có benchmark.

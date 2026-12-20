# Dynamic Pricing — Định giá động và tìm tổ hợp ưu đãi

> Lý thuyết gốc cho **Dynamic Pricing** và phần **áp dụng** khuyến mãi. Module sử dụng: [MOD-07 Dynamic Pricing Engine](../06-modules/07-dynamic-pricing/README.md)
> (Phase 4; lát cắt bảng giá tĩnh + khóa giá + voucher cơ bản dùng từ Phase 2). **Cấu hình** chương trình khuyến mãi/voucher thuộc MOD-02 (`promotions`, `vouchers`);
> bộ đếm lượt/ngân sách thuộc MOD-07 (`pricing_usage_counters`, `voucher_redemptions`) — [spec-v2-mapping §5](../04-requirements/spec-v2-mapping.md#5-khuyến-mãi-tách-quản-lý-và-áp-dụng).
> Tín hiệu dự báo nhu cầu có thể đến từ [MOD-11 AI & ML](../06-modules/11-ai-machine-learning/README.md) (Phase 5);
> chính sách giá được thử trước trong [MOD-19 Event Digital Twin](../06-modules/19-event-digital-twin/README.md) (Phase 5).
> Áp dụng chi tiết: [MOD-07 algorithms.md](../06-modules/07-dynamic-pricing/algorithms.md), [complexity-analysis.md](../06-modules/07-dynamic-pricing/complexity-analysis.md), [benchmark-plan.md](../06-modules/07-dynamic-pricing/benchmark-plan.md). Trạng thái: **⬜ Not Started (Planned)**.

## 1. Problem Statement

Organizer muốn giá vé phản ánh nhu cầu (bán chậm → giảm, bán nhanh → tăng), thời gian (early-bird, sát ngày) và tồn kho còn lại,
**nhưng** trong giới hạn sàn/trần đã công bố, không thay đổi giá ghế khách đang giữ, và không dao động liên tục.
Song song, khi khách thanh toán, hệ thống phải chọn **tổ hợp khuyến mãi/voucher hợp lệ** cho giỏ hàng theo quy tắc cộng dồn.

Thay đổi giá ghi `price_history` và phát `pricing.price.changed`; giá tại thời điểm giữ ghế được chốt trong `price_locks`.

## 2. Mô hình định giá

### 2.1. Ký hiệu

| Ký hiệu | Ý nghĩa |
|---|---|
| $\tau$ | Hạng vé, hoặc điểm giá hạng × khu; giá theo ghế/hàng chỉ là chênh lệch cấu hình (MOD-07 A7), không định giá động từng ghế |
| $p_0(\tau)$ | Giá gốc (VND, nguyên) |
| $[p_{\min}(\tau), p_{\max}(\tau)]$ | Sàn/trần Organizer công bố |
| $t$, $T$ | Thời điểm hiện tại, thời điểm diễn |
| $I(\tau,t)$ | Tỷ lệ tồn kho còn lại $= \frac{\#AVAILABLE}{\#\text{ghế bán được}}$ của hạng |
| $v(\tau,t)$ | Tốc độ bán quan sát (ghế/giờ, EWMA); $\hat v(\tau,t)$ tốc độ kỳ vọng theo kế hoạch hoặc dự báo |
| $\delta$ | Biên độ thay đổi tối đa mỗi lần (ví dụ 10%) |
| $\Delta t_{\min}$ | Khoảng cách tối thiểu giữa hai lần đổi giá (ví dụ 6 giờ) |

### 2.2. Hệ số

- **Demand-based:** $m_D = 1 + \kappa_D\left(\frac{v}{\hat v} - 1\right)$, $\kappa_D \in [0, 0{,}5]$.
- **Time-based:** $m_T = $ bảng bậc thang theo $T - t$ (early-bird $< 1$, sát ngày có thể $>1$ hoặc $<1$ tùy chiến lược) — do Organizer cấu hình.
- **Inventory-based:** $m_I = 1 + \kappa_I\left(\frac{1 - I}{1 - \hat I(t)} - 1\right)$, $\hat I(t)$ tồn kho kế hoạch tại thời điểm $t$.

Giá đề xuất: $\tilde p = p_0 \cdot m_D \cdot m_T \cdot m_I$.

### 2.3. Ràng buộc (kẹp và giới hạn tốc độ)

$$p_{new} = \mathrm{round}_{1000}\Big(\mathrm{clamp}\big(\tilde p,\; \max(p_{\min}, p_{cur}(1-\delta)),\; \min(p_{\max}, p_{cur}(1+\delta))\big)\Big)$$

| Loại | Ràng buộc |
|---|---|
| Hard | $p_{\min} \le p \le p_{\max}$; làm tròn tới 1.000 VND; số nguyên (BIGINT) |
| Hard | Chỉ đổi khi $t - t_{last} \ge \Delta t_{\min}$ và $\lvert p_{new} - p_{cur}\rvert \ge$ ngưỡng tối thiểu (tránh đổi lặt vặt) |
| Hard | Hold `ACTIVE`/`PAYMENT_PENDING` giữ giá trong `price_locks` (INV-010 tính trên giá đã khóa) |
| Hard | Không đổi giá trong khi `SALES_PAUSED` do sự cố; không đổi giá hạng đang có quota phát hành |
| Soft | Không giảm giá dưới mức người mua gần nhất đã trả trong cửa sổ ngắn (giảm cảm giác bất công) — cấu hình |

## 3. Baseline Algorithm

Giá cố định theo hạng + bảng early-bird theo thời gian (chỉ $m_T$). Không cần dữ liệu nhu cầu, dễ giải thích; không phản ứng với cầu thực.

## 4. Improved Algorithm — Rule-based multiplicative có kẹp

```text
every pricing tick (e.g. 15 min) for each tier τ with dynamic pricing enabled:
    if performance.status != ON_SALE: continue
    if now - lastChange(τ) < minInterval: continue
    v = ewmaSalesRate(τ); vHat = plannedRate(τ, now)            // hoặc dự báo MOD-11 nếu đã promote
    I = remainingRatio(τ); IHat = plannedRemaining(τ, now)
    pTilde = p0(τ) * mD(v, vHat) * mT(T - now) * mI(I, IHat)
    pNew = round1000(clamp(pTilde, max(pMin, pCur*(1-δ)), min(pMax, pCur*(1+δ))))
    if abs(pNew - pCur) >= minStep:
        insert price_history(τ, pCur, pNew, reason = factors{mD, mT, mI}); publish pricing.price.changed
```

Mọi hệ số được lưu cùng lần đổi giá để giải thích và kiểm toán. Chính sách được đánh giá trước bằng mô phỏng (doanh thu, occupancy, số lần đổi giá)
trên MOD-19 — **không** tối ưu trực tuyến bằng thử nghiệm trên khách thật trong phạm vi dự án.

## 5. Tìm tổ hợp ưu đãi (offer-combination search)

### 5.1. Mô hình

Giỏ hàng gồm item $j$ (vé, giá đã khóa $p_j$). Tập ưu đãi áp dụng được $O = \{o_1..o_P\}$ (promotion tự động + voucher khách nhập). Mỗi $o$ có:
điều kiện (hạng, số lượng tối thiểu, giá trị đơn tối thiểu, thời gian), loại giảm (% / số tiền cố định, có trần), **nhóm loại trừ** (exclusive group) và cờ cộng dồn.

Chọn $X \subseteq O$ tối đa tổng giảm $D(X)$ sao cho: tối đa một ưu đãi mỗi nhóm loại trừ; mọi $o \in X$ thỏa điều kiện **sau khi** áp các ưu đãi đứng trước theo thứ tự áp dụng chuẩn
(phần trăm trước, số tiền cố định sau); tổng đơn $\ge 0$ (INV-010); mỗi voucher dùng một lần (`voucher_redemptions`); giới hạn lượt/ngân sách kiểm tra bằng UPDATE có điều kiện trên `pricing_usage_counters` trong transaction (MOD-07 A3), không ghi vào bảng cấu hình của MOD-02.

### 5.2. Thuật toán

- **Baseline:** áp từng ưu đãi theo độ ưu tiên cấu hình, bỏ qua ưu đãi xung đột — $O(P)$, có thể không tối ưu cho khách.
- **Cải tiến:** vì $P$ nhỏ (thực tế $\le 10$), duyệt tích các nhóm loại trừ $\prod_{e}(\lvert O_e\rvert + 1)$ với **cắt tỉa nhánh cận** (bound = giảm hiện tại + tổng trần còn lại $\le$ tốt nhất ⇒ cắt). Đặt giới hạn cứng $P \le 16$; vượt ⇒ fallback baseline.
- Tie-break tất định: ít ưu đãi hơn, rồi theo `promotion_id`.

## 6. Độ phức tạp

| Thuật toán | Time | Space |
|---|---|---|
| Pricing tick | $O(\lvert\text{hạng}\rvert)$ mỗi suất diễn | $O(1)$ |
| Offer baseline | $O(P \cdot J)$, $J$ = số item ($\le 6$) | $O(P)$ |
| Offer search | $O\big(J \cdot \prod_e(\lvert O_e\rvert+1)\big) \le O(J \cdot 2^P)$ xấu nhất | $O(P)$ đệ quy |

## 7. Trade-offs

- Rule-based minh bạch, dễ giải thích cho Organizer và khách, nhưng không tối ưu doanh thu như mô hình học tăng cường — chấp nhận trong phạm vi dự án.
- $\delta$ và $\Delta t_{\min}$ nhỏ → phản ứng nhanh nhưng giá "nhảy", ảnh hưởng niềm tin; lớn → phản ứng chậm.
- Định giá theo hạng (không theo ghế) đơn giản cho `price_locks` và tránh xung đột với tối ưu chỗ ngồi.

## 8. Edge Cases

- Giá đổi khi khách đang giữ ghế: khách thanh toán giá đã khóa; hold hết hạn và giữ lại → giá mới.
- Thiếu dữ liệu bán (vừa mở bán): $v$ chưa ổn định → tắt $m_D$ trong cửa sổ khởi động (ví dụ 1 giờ đầu).
- $\hat v = 0$: không chia; $m_D = 1$.
- Hai ưu đãi cho cùng mức giảm: tie-break tất định §5.2.
- Voucher hết lượt giữa lúc tính và lúc thanh toán: tính lại trong transaction thanh toán; báo lỗi dạng `PRC_VOUCHER_EXHAUSTED` (tên mã chốt tại `api-specification.md` của MOD-07).
- Hoàn tiền một phần đơn có ưu đãi theo đơn: phân bổ giảm giá theo tỷ lệ giá item — quy tắc chi tiết thuộc MOD-07/MOD-08.

## 9. Benchmark Plan

| Hạng mục | Thiết lập |
|---|---|
| Phương pháp | Mô phỏng MOD-19: cùng kịch bản nhu cầu, so sánh giá cố định vs early-bird vs rule-based động |
| Dataset | `fx-venue-10k`, 4 hạng vé; kịch bản cầu thấp/vừa/cao (độ nhạy giá khách mô phỏng theo [simulation.md](simulation.md)) |
| Metrics | Doanh thu, occupancy, số lần đổi giá, biên độ giá trung bình, tỷ lệ khách bỏ do giá; offer search: latency p95 với $P \in \{4, 8, 16\}$, đúng so với duyệt toàn bộ $2^P$ |
| Seeds | Seed set S10 |
| Kết quả | Chưa đo |

## 10. Chính sách định giá động theo đặc tả v2 (Strategy + Rule Engine)

Đặc tả v2 mục IX ghép "Định giá động" với **Strategy Pattern + Rule Engine**. MOD-07 hiện thực như sau (chi tiết: [MOD-07 algorithms.md A6](../06-modules/07-dynamic-pricing/algorithms.md#a6--pipeline-chính-sách-định-giá-theo-điểm-giá-đặc-tả-v2), [technical-design.md](../06-modules/07-dynamic-pricing/technical-design.md)):

| Khía cạnh | Thiết kế | Liên hệ mô hình §2–§4 |
|---|---|---|
| Strategy | Sáu loại: `TIME_TO_EVENT`, `OCCUPANCY`, `REMAINING_SEATS`, `SALES_VELOCITY`, `ZONE_DEMAND`, `SLOW_ZONE_DISCOUNT` — mỗi loại trả một hệ số basis point | Mở rộng các hệ số $m$ của §2.2; thêm cầu theo khu và giảm khu bán chậm có hysteresis |
| Rule engine | Khai báo trong `pricing_policies.strategies` (jsonb, validate tại ranh giới); thứ tự hợp thành cố định (BR-PRC-044) | Thay "nhân các hệ số" bằng nhân số nguyên bp, tất định |
| Kẹp | Sàn/trần, giới hạn tăng tích lũy so với giá tĩnh, bước tối đa mỗi lần, khoảng cách tối thiểu (BR-PRC-036) | Chính là ràng buộc §2.3 |
| Occupancy | Mẫu số = sức chứa trừ `BLOCKED`, `MAINTENANCE`, `RESERVED`, `RECOVERY_HOLD`; tử số gồm `SOLD`, `HELD`, `PAYMENT_PENDING` | Dùng 8 trạng thái ghế của domain-model §3.4 |
| Giải thích | Mỗi lần đề xuất ghi `price_adjustments` (hệ số, outcome `APPLIED`/`CAPPED`/`SKIPPED_INTERVAL`/`SKIPPED_INSUFFICIENT_DATA`) | Truy vết được mọi lần đổi giá |

**Phê duyệt:** chính sách đi `DRAFT → PENDING_APPROVAL → APPROVED → ACTIVE → SUPERSEDED/RETIRED` (`DRAFT → DISCARDED`); bước duyệt là approval request subject `PRICING_POLICY` trong engine phê duyệt chung của MOD-01 (người duyệt ≠ người gửi; thêm cấp 2 Admin khi trần điều chỉnh > 2000 bp). Bảng giá tĩnh dùng subject `PRICE_TABLE`. Thuật toán chỉ **đề xuất** giá; giá đơn đã xác nhận không bao giờ đổi (BR-PRC-039, INV-010), giá trong hold đã khóa (`price_locks`).

Phân tích và mô phỏng giá (độ co giãn, dự báo) không ghi giá vận hành (BR-PRC-043); mọi tham số ($\alpha$, $\beta$, ngưỡng khu chậm) là đề xuất cấu hình, chưa hiệu chỉnh bằng dữ liệu thật.

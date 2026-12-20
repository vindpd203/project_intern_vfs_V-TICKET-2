# Queue Management — Điều tiết cho vào bán và ước lượng thời gian chờ

> Lý thuyết gốc cho **Virtual Waiting Room**. Module sử dụng: [MOD-05 Virtual Waiting Room](../06-modules/05-virtual-waiting-room/README.md);
> thứ tự trong hàng đợi do [MOD-16 Fair Access Engine](../06-modules/16-fair-access-engine/README.md) quyết định ([fairness.md](fairness.md)).
> Phase 2. Áp dụng chi tiết: [MOD-05 algorithms.md](../06-modules/05-virtual-waiting-room/algorithms.md), [complexity-analysis.md](../06-modules/05-virtual-waiting-room/complexity-analysis.md), [benchmark-plan.md](../06-modules/05-virtual-waiting-room/benchmark-plan.md).
> Trạng thái: **⬜ Not Started (Planned)**.

## 1. Problem Statement

Khi mở bán, mục tiêu nghiên cứu là **200.000 người truy cập** đổ vào trong vài phút, trong khi Booking Engine chỉ xử lý được một số lượng
người mua đồng thời có hạn (mục tiêu **50.000 người dùng đồng thời**, con số thực tế phải đo bằng PoC-01). Phòng chờ phải:

1. Giữ người dùng ngoài khu mua vé, cho vào với **tốc độ $r(t)$** sao cho hệ thống phía sau không quá tải;
2. Cấp `admission_tokens` một lần, có TTL (mặc định `queue.admission_token_ttl_seconds` = 600);
3. Ước lượng và cập nhật **thời gian chờ** cho từng người (`queue.position_updated` qua WebSocket);
4. Dừng cho vào khi suất diễn `SALES_PAUSED` hoặc hết ghế (sold out là thuộc tính dẫn xuất).

Trạng thái lượt xếp hàng theo [domain-model §3.10](../08-system-design/domain-model.md) và bổ sung của MOD-05 ([state-machine.md](../06-modules/05-virtual-waiting-room/state-machine.md)): `WAITING → ADMITTED → USED`, `WAITING | ADMITTED → ABANDONED | REJECTED`, `ADMITTED → EXPIRED`; đặc tả v2 thêm:

- `SKIPPED` (bỏ lượt, FEAT-WRM-014): `WAITING | ADMITTED → SKIPPED` khi đến lượt mà khách không có mặt (hoặc token hết hạn chưa dùng), `SKIPPED → WAITING` khi khách gọi lại (recall) trước `recall_deadline`, `SKIPPED → ABANDONED | REJECTED` khi quá hạn. `SKIPPED` vẫn chiếm chỗ của danh tính, không tiêu quota cho vào.
- `WAITING → EXPIRED`: vượt thời gian chờ tối đa (FEAT-WRM-018).

Các chuyển này chưa có trong domain-model §3.10 — cần đồng bộ ở domain-model (ngoài phạm vi file này).

## 2. Mô hình

### 2.1. Ký hiệu

| Ký hiệu | Ý nghĩa |
|---|---|
| $\lambda(t)$ | Tốc độ người vào hàng đợi (người/giây), đỉnh tại thời điểm mở bán |
| $Q(t)$ | Số lượt `WAITING` |
| $A(t)$ | Số người đang ở khu mua (`ADMITTED` chưa `USED`/`EXPIRED`, hoặc có hold `ACTIVE`) |
| $A_{\max}$ | Sức chứa khu mua — tham số, hiệu chỉnh từ PoC-01 |
| $r(t)$ | Tốc độ cho vào (người/giây) — biến điều khiển |
| $\mu$ | Tốc độ người rời khu mua (hoàn tất, bỏ, hết hạn token) |
| $h(t)$ | Tín hiệu sức khỏe: p95 latency giữ ghế, tỷ lệ lỗi 5xx, tỷ lệ xung đột `BKG_SEAT_UNAVAILABLE`, độ sâu outbox |

### 2.2. Mục tiêu và ràng buộc

- **Mục tiêu:** tối đa thông lượng mua thành công, đồng thời giữ $h(t)$ dưới ngưỡng SLO và giữ thứ tự do MOD-16 quyết định.
- **Hard:** $A(t) \le A_{\max}$; không cấp token khi suất diễn không `ON_SALE`; mỗi người tối đa một lượt `WAITING`/`ADMITTED` mỗi suất diễn; token gắn `user_id` + `performance_id`, dùng một lần.
- **Soft:** $r(t)$ thay đổi mượt (tránh dao động); ETA hiển thị không "nhảy lùi" quá thường xuyên.

Định luật Little cho khu mua ở trạng thái ổn định: $A \approx r \cdot \bar T_{shop}$, với $\bar T_{shop}$ là thời gian trung bình một người ở khu mua ⇒ $r_{\max} \approx A_{\max} / \bar T_{shop}$. Với hàng đợi: $Q \approx \lambda \cdot \bar W$ khi $\lambda < r$; khi $\lambda > r$ (đỉnh mở bán), $Q$ tăng tuyến tính với tốc độ $\lambda - r$.

## 3. Baseline Algorithm — Tốc độ cố định

$r(t) = r_0$ hằng số do Operator cấu hình; mỗi tick $\Delta t$ (ví dụ 1 giây) cho vào $\lfloor r_0 \Delta t \rfloor$ người đầu hàng.
Đơn giản, tất định, nhưng không phản ứng khi DB chậm hoặc khi nhiều người bỏ khu mua sớm (lãng phí công suất).

## 4. Improved Algorithms

### 4.1. Cho vào theo chỗ trống (slot-based)

Mỗi tick: $n_{admit} = \min\big(Q,\; A_{\max} - A(t),\; \lfloor r_{cap}\Delta t \rfloor\big)$. Token hết hạn/USED giải phóng chỗ ngay. Giữ $A(t)$ sát $A_{\max}$.

### 4.2. Điều khiển phản hồi AIMD theo sức khỏe hệ thống

$$A_{\max}(t+1) = \begin{cases} A_{\max}(t) + a & \text{nếu } h(t) \text{ dưới mọi ngưỡng} \\ \lfloor A_{\max}(t)\cdot \beta \rfloor & \text{nếu bất kỳ ngưỡng nào bị vượt} \end{cases}$$

với $a$ (ví dụ +2% sức chứa ban đầu mỗi chu kỳ 5 giây), $\beta$ (ví dụ 0,7), kẹp trong $[A_{\min}, A_{cap}]$ do Operator đặt.
AIMD hội tụ ổn định và đơn giản để giải thích; PI controller là phương án thay thế nếu dao động lớn (đánh giá bằng mô phỏng MOD-19).

### 4.3. Token bucket ở biên

Tốc độ thực thi cho vào được làm mượt bằng token bucket dung lượng $b$ ⇒ không có đợt cho vào dồn cục làm DB tăng tải đột ngột.

```text
every tick Δt for each queue_room in OPEN state:
    if performance.status != ON_SALE or performance.soldOut: continue
    h = readHealthSignals(window = 10s)
    capacity = aimd.update(capacity, h)                         // §4.2
    free = capacity - activeShoppers(room)
    n = min(waitingCount(room), max(0, free), bucket.take(rCap * Δt))
    entries = nextInOrder(room, n)                              // thứ tự MOD-16, theo con trỏ head
    for e in entries (one transaction per batch):
        e.status = ADMITTED; issueToken(e, ttl = admission_token_ttl_seconds)
    publish queue.entry.admitted for each; advance headSeq
    rHat = ewma(rHat, n / Δt, alpha = 0.2)                     // dùng cho ETA
```

## 5. Ước lượng thời gian chờ

- Mỗi lượt có số thứ tự tăng dần `seq` (gán khi vào hàng hoặc khi MOD-16 công bố thứ tự sau draw). Hàng đợi giữ con trỏ `headSeq` (lượt kế tiếp được cho vào).
- Vị trí: $pos = seq - headSeq - \hat d$, với $\hat d$ ước lượng số lượt phía trước đã bỏ (`ABANDONED`) — lấy tỷ lệ bỏ quan sát $\hat q$: $\hat d \approx \hat q \cdot (seq - headSeq)$. Tránh đếm chính xác $O(Q)$ cho mỗi người.
- ETA: $\widehat{W} = pos / \hat r$, với $\hat r$ là EWMA của tốc độ cho vào thực tế.
- Khoảng tin cậy hiển thị: $[pos/\hat r_{hi},\; pos/\hat r_{lo}]$, $\hat r_{lo/hi}$ = phân vị 10/90 của tốc độ trong 60 giây gần nhất. UI hiển thị theo khoảng ("khoảng 8–12 phút"), không hiển thị số giây chính xác.
- Tần suất đẩy `queue.position_updated`: mỗi 10–30 giây hoặc khi ETA đổi > 20%, để tránh bão WebSocket với 200.000 kết nối.

## 5a. Bỏ lượt, gọi lại và thời gian chờ tối đa (đặc tả v2)

- **Recall không cần chèn:** entry `SKIPPED` giữ nguyên khóa thứ tự (`ordering_key`/`queue_number`); vì nó từng ở đầu hàng nên sau khi gọi lại có khóa nhỏ hơn mọi entry `WAITING` còn lại, tick kế tiếp chọn nó trước. Độ trễ gây cho người phía sau bị chặn bởi `max_recalls` (đề xuất 1 lần/entry); bất biến `recall_count ≤ max_recalls`. Có nên đặt trần recall theo phòng hay không là quyết định mở OD-WRM-9 (OD-9 trong [MOD-05 technical-design.md §9](../06-modules/05-virtual-waiting-room/technical-design.md#9-quyết-định-mở)).
- **Thời gian chờ tối đa tính trừ thời gian dừng:** $w = (now - joined\_at) - (H_{now} - H_{join})$, với $H$ là tổng giây phòng bị tạm dừng/ép quota 0 — khách không bị hết hạn vì sự cố phía hệ thống. Job hết hạn quét theo `joined_at` và dừng sớm, chi phí $O(1)$ mỗi entry ([MOD-05 algorithms.md §8](../06-modules/05-virtual-waiting-room/algorithms.md#8-bỏ-lượt-và-thời-gian-chờ-tối-đa)).
- Giữ lượt khi chuyển giữa các đợt mở bán (carry-over) là quyết định mở OD-WRM-8 (OD-8 trong [MOD-05 technical-design.md §9](../06-modules/05-virtual-waiting-room/technical-design.md#9-quyết-định-mở)); Phase 2 đề xuất không chuyển (BR-WRM-028).

## 6. Độ phức tạp

| Thao tác | Time | Space |
|---|---|---|
| Vào hàng (gán seq) | $O(1)$ (sequence) hoặc $O(\log Q)$ nếu dùng sorted set | $O(1)$ mỗi lượt |
| Cho vào $n$ lượt | $O(n)$ với index trên `(room_id, status, seq)` | — |
| Tính vị trí/ETA | $O(1)$ nhờ `headSeq` | — |
| Phát cập nhật vị trí | $O(Q)$ mỗi chu kỳ, phân lô | $O(Q)$ kết nối |

Lưu trữ: PostgreSQL `queue_entries` là nguồn sự thật; Redis sorted set là phương án tăng tốc **chờ PoC-01** ([ADR-008](../18-decisions/ADR-008-redis-usage.md), Proposed).

## 7. Trade-offs

- AIMD phản ứng chậm hơn PI nhưng ít khả năng dao động mạnh; tham số $a, \beta$ phải hiệu chỉnh bằng mô phỏng, không suy diễn.
- ETA ước lượng $O(1)$ kém chính xác khi tỷ lệ bỏ thay đổi nhanh; đếm chính xác quá đắt ở 200.000 lượt.
- Token TTL dài (600 s) công bằng hơn với người mua chậm nhưng giữ chỗ khu mua lâu hơn → giảm thông lượng.

## 8. Edge Cases

- Người dùng mở nhiều tab/thiết bị: một lượt duy nhất theo `(user_id, performance_id)`; tab sau tham gia lại lượt cũ.
- Mất kết nối WebSocket: lượt vẫn giữ; client poll REST lấy vị trí khi kết nối lại.
- Token `ADMITTED` hết hạn khi khách đang thanh toán: hold `PAYMENT_PENDING` không bị thu hồi bởi phòng chờ (ownership thuộc MOD-04).
- `SALES_PAUSED`: ngừng cho vào, ETA hiển thị "tạm dừng"; khi `ON_SALE` lại, tiếp tục từ `headSeq`, không xáo trộn.
- Sold out: chuyển toàn bộ `WAITING` → `REJECTED` theo lô, phát thông báo.
- Bot đăng ký hàng loạt: chặn chính ở MOD-16 (định danh đã xác thực, một vị trí mỗi cụm danh tính, điểm rủi ro — [fairness.md §10](fairness.md#10-chấm-điểm-rủi-ro-và-chống-lạm-dụng-đặc-tả-v2-mục-162)); phòng chờ chỉ phát tín hiệu phiên trùng/cụm (MOD-05 algorithms §4.3), không tự quyết định hạn chế.

## 9. Benchmark Plan

| Hạng mục | Thiết lập |
|---|---|
| Phương pháp | Mô phỏng DES (MOD-19, [simulation.md](simulation.md)) để chọn tham số; k6 open-model (arrival-rate) để đo hệ thống thật theo [benchmark-strategy.md](benchmark-strategy.md) |
| Workload | Đỉnh đến 10.000 / 50.000 / 200.000 người trong 60 giây (mục tiêu), tỷ lệ bỏ hàng 5% / 20% |
| Metrics | Thông lượng cho vào thực tế, $A(t)$ so với $A_{\max}$, sai số ETA (MAPE giữa ETA dự báo và thời gian chờ thật), p95 latency giữ ghế khi có/không có phòng chờ, số lần AIMD giảm |
| Seeds | Seed set S10 cho phân phối đến và hành vi bỏ |
| Kết quả | Chưa đo |

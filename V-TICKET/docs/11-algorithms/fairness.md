# Fairness — Chính sách phân phối công bằng và ngẫu nhiên kiểm chứng được

> Lý thuyết gốc cho **Fair Access Engine**. Module sử dụng: [MOD-16 Fair Access Engine](../06-modules/16-fair-access-engine/README.md) (Phase 4: FIFO, Lottery, Time Window + pre-queue, Priority, Quota; **Weighted Lottery và Hybrid chỉ kích hoạt ở Phase 5** khi có mô phỏng MOD-19 — BR-FAE-016, D-FAE-06);
> thứ tự đầu ra được [MOD-05 Virtual Waiting Room](../06-modules/05-virtual-waiting-room/README.md) dùng để cho vào bán ([queue-management.md](queue-management.md))
> và được [global-optimization.md](global-optimization.md) dùng làm ràng buộc ưu tiên. Trạng thái: **⬜ Not Started (Planned)**.

## 1. Problem Statement

Khi cầu vượt cung nhiều lần (200.000 người truy cập cho 50.000 ghế — mục tiêu nghiên cứu), "ai nhanh tay hơn" ưu tiên người có mạng tốt và bot.
MOD-16 cần các chính sách phân phối (`access_policies`) có thể **công bố trước, không đổi khi đang bán** (SOD-07 tại
[role-overview.md](../05-roles-permissions/role-overview.md)), và cho phép bất kỳ ai **kiểm chứng** rằng kết quả rút thăm không bị can thiệp.
Đầu ra: thứ tự cho vào (permutation) của các lượt hợp lệ + phân bổ quota; phát `access.draw.completed`.

## 2. Mô hình

- $E = \{e_1..e_n\}$: lượt đăng ký hợp lệ (đã xác thực, đã lọc trùng/bot); mỗi lượt có thời điểm đến $t_e$, phân khúc $seg(e)$, trọng số $\omega_e > 0$, số vé yêu cầu $k_e$.
- Đầu ra: hoán vị $\rho$ trên $E$ (thứ tự cho vào) và, với quota, ánh xạ lượt → bucket.
- Quota bucket $Q_j$ (`quota_buckets`): sức chứa $cap_j$ ghế, điều kiện đủ tư cách (ví dụ khách cần hỗ trợ tiếp cận, hội viên, khách mua lần đầu). Ghế quota ở trạng thái `BLOCKED` lý do `QUOTA` cho tới khi phát hành cho bucket hoặc trả về bán chung.

### 2.1. Chính sách

| Chính sách | Thứ tự $\rho$ | Phù hợp |
|---|---|---|
| FIFO | Tăng dần theo $t_e$ (server time khi vào hàng), tie-break `entry_id` | Cầu ≈ cung, sự kiện nhỏ |
| Lottery (uniform) | Hoán vị ngẫu nhiên đều | Cầu ≫ cung, đăng ký trong khung giờ |
| Weighted lottery | Xác suất đứng trước tỷ lệ với $\omega_e$ (Efraimidis–Spirakis) | Ưu tiên hội viên nhưng không tuyệt đối |
| Quota | Chia $E$ theo bucket; trong bucket dùng FIFO hoặc lottery | Bảo đảm suất cho nhóm đặc thù |
| Hybrid (đề xuất mặc định) | Người vào **trước giờ mở bán** trong cửa sổ pre-queue được xếp bằng lottery; người đến **sau giờ mở bán** xếp FIFO phía sau; quota áp lên trên | Giảm lợi thế "canh giây" và bot, vẫn thưởng người đến sớm có mặt |

### 2.2. Ràng buộc

- **Hard:** chính sách và tham số bất biến từ khi `catalog.performance.sales_opened` (SOD-07); seed được **cam kết trước** khi đóng đăng ký; một người tối đa một lượt mỗi suất diễn; $\sum_j cap_j \le$ số ghế bán được.
- **Hard:** trọng số bị chặn $\omega_e \in [1, \omega_{\max}]$ (ví dụ $\omega_{\max} = 3$) để không biến lottery thành ưu tiên tuyệt đối.
- **Soft:** quota không dùng hết được trả về bán chung tại thời điểm công bố trước (ví dụ T+30 phút).

## 3. Ngẫu nhiên kiểm chứng được (verifiable randomness)

Giao thức **commit–reveal**:

1. Trước khi đóng đăng ký: hệ thống sinh `serverSeed` 256-bit (CSPRNG), công bố $c = \mathrm{SHA256}(serverSeed)$ trên trang sự kiện và lưu vào `lottery_draws`.
2. Đóng đăng ký: công bố danh sách lượt đã đăng ký dưới dạng ẩn danh (`entry_id` + hash) và **Merkle root** của danh sách.
3. Lấy **giá trị công khai** không biết trước tại thời điểm cam kết (ví dụ giá trị beacon công khai tại thời điểm định trước — nguồn cụ thể là quyết định mở), $pub$.
4. Seed rút thăm: $seed = \mathrm{SHA256}(serverSeed \,\|\, pub \,\|\, merkleRoot)$.
5. Khóa sắp xếp: $key_e = \mathrm{HMAC\text{-}SHA256}(seed, entry\_id_e)$ hiểu như số nguyên 256-bit; thứ tự = tăng dần $key_e$.
6. Công bố `serverSeed`; bất kỳ ai tính lại được $c$, $seed$ và thứ tự của mình.

Tính chất: server không thể chọn seed có lợi sau khi biết danh sách (đã cam kết $c$ trước), và không thể thêm/bớt lượt sau khi biết $pub$ (Merkle root).

### 3.1. Weighted lottery (Efraimidis–Spirakis)

Từ $key_e$ suy ra $U_e = (key_e + 0{,}5)/2^{256} \in (0,1)$; khóa có trọng số $K_e = U_e^{1/\omega_e}$; thứ tự **giảm dần** $K_e$.
Đây là lấy mẫu không hoàn lại tỷ lệ với trọng số. Để tránh sai số dấu phẩy động, so sánh bằng $\ln U_e / \omega_e$ (tất định khi dùng cùng runtime).

```text
function orderEntries(entries, policy, serverSeed, pub):
    entries = dedupe(entries, key = userId)                       // một lượt/người
    root = merkleRoot(sortBy(entries, entryId).map(hashEntry))
    seed = sha256(serverSeed || pub || root)
    for e in entries: e.u = (hmacSha256(seed, e.entryId) + 0.5) / 2^256
    switch policy.kind:
        FIFO:     return sortBy(entries, (e.arrivedAt, e.entryId))
        LOTTERY:  return sortBy(entries, e.u)
        WEIGHTED: return sortByDesc(entries, ln(e.u) / clamp(e.weight, 1, wMax))
        HYBRID:   pre = entries where arrivedAt < salesOpenAt; post = rest
                  return sortBy(pre, e.u) ++ sortBy(post, (e.arrivedAt, e.entryId))
    // quota: chạy cùng hàm cho từng bucket với tập lượt đủ tư cách, rồi ghép theo lịch phát hành bucket
```

## 4. Baseline và cải tiến

| | Baseline | Cải tiến |
|---|---|---|
| Thứ tự | FIFO thuần theo thời điểm request | Hybrid + commit–reveal |
| Ngẫu nhiên | PRNG phía server không công bố | Seed cam kết + beacon công khai + HMAC theo `entry_id` (không phụ thuộc thứ tự lưu trữ) |
| Quota | Khóa tay ghế | `quota_buckets` + ghế `BLOCKED(QUOTA)` + thời điểm trả về công bố trước |

## 5. Chỉ số công bằng

| Chỉ số | Định nghĩa | Kỳ vọng |
|---|---|---|
| Kiểm định đồng đều (lottery) | Chi-square/KS của vị trí chuẩn hóa $\rho(e)/n$ so với $U(0,1)$ trên nhiều seed | Không bác bỏ $H_0$ ở mức 5% (trên dữ liệu mô phỏng) |
| Tỷ lệ thành công theo phân khúc | $SR_{seg} = $ số người mua được / số người đăng ký trong phân khúc | Chênh lệch giữa phân khúc khớp với trọng số đã công bố |
| Jain's fairness index | $J = (\sum_j x_j)^2 / (n_s \sum_j x_j^2)$, $x_j$ = $SR$ của phân khúc $j$ đã chia trọng số | Gần 1 |
| Kendall $\tau$ (FIFO) | Tương quan giữa thứ tự đến và thứ tự cho vào | $\tau = 1$ cho phần FIFO |
| Tỷ lệ bot thắng | Tỷ lệ lượt bị gắn cờ sau sự kiện trong nhóm mua được | Giảm so với FIFO (đo bằng mô phỏng) |
| Quota fill rate | Ghế quota được dùng / $cap_j$ | Theo dõi để điều chỉnh $cap$ lần sau |

## 6. Độ phức tạp

| Bước | Time | Space |
|---|---|---|
| Lọc trùng | $O(n)$ kỳ vọng (hash) | $O(n)$ |
| Merkle root | $O(n \log n)$ (sắp xếp) + $O(n)$ hash | $O(n)$ |
| Tính khóa HMAC | $O(n)$ | $O(n)$ |
| Sắp xếp | $O(n \log n)$ | $O(n)$ |

Với $n = 200.000$ lượt (mục tiêu), các bước đều là $O(n \log n)$ — ước lượng lý thuyết, chưa đo.

## 7. Trade-offs

- Lottery loại bỏ lợi thế tốc độ nhưng người đến sớm có thể thấy "bất công" — hybrid và truyền thông trước là giải pháp nghiệp vụ.
- Weighted lottery tạo ưu tiên có thể bị coi là phân biệt nếu trọng số không minh bạch → bắt buộc công bố $\omega$ theo phân khúc.
- Commit–reveal cần nguồn công khai đáng tin; nếu không có, vẫn chống được server chọn seed sau nhưng không chống được việc server biết trước $pub$.
- Quota bảo vệ nhóm đặc thù nhưng làm giảm ghế bán chung và tăng phân mảnh nếu ghế quota rải rác → nên gom ghế quota theo khối liền nhau.

## 8. Edge Cases

- Lượt bị phát hiện gian lận **sau** khi rút thăm: loại lượt, **không** rút lại toàn bộ; người kế tiếp tiến lên — thứ tự còn lại giữ nguyên.
- Người đứng trước không mua (hết token): vị trí kế tiếp được cho vào, không có "vòng hai" trừ khi chính sách công bố.
- Hai lượt cùng `arrivedAt` (FIFO): tie-break theo `entry_id` (UUIDv7 nên gần thứ tự thời gian).
- Khẩn cấp cần tạm dừng: chỉ Operator, có audit (SOD-07); tạm dừng không đổi thứ tự đã công bố.
- Danh sách rỗng hoặc ít hơn số ghế: bỏ qua rút thăm, mở bán FIFO; vẫn lưu bản ghi `lottery_draws` để kiểm toán.

## 9. Benchmark Plan

| Hạng mục | Thiết lập |
|---|---|
| Dataset | Lượt đăng ký mô phỏng $n \in \{10.000, 50.000, 200.000\}$, 3 phân khúc (thường, hội viên $\omega=2$, cần hỗ trợ tiếp cận có quota), 2% bot giả lập |
| Metrics | Thời gian `orderEntries` p50/p95; các chỉ số công bằng §5 trên 100 seed rút thăm; tính tái lập (chạy lại cùng `serverSeed`, `pub` ⇒ hoán vị giống hệt) |
| Seeds | Seed set S10 cho sinh dữ liệu; 100 `serverSeed` cố định ghi trong fixture cho kiểm định đồng đều |
| Kết quả | Chưa đo |

## 10. Chấm điểm rủi ro và chống lạm dụng (đặc tả v2 mục 16.2)

Phần áp dụng đầy đủ (mã giả, ngưỡng, độ phức tạp): [MOD-16 algorithms.md §7 (A9–A13)](../06-modules/16-fair-access-engine/algorithms.md#7-thuật-toán-bổ-sung-theo-đặc-tả-v2),
[complexity-analysis.md](../06-modules/16-fair-access-engine/complexity-analysis.md), [benchmark-plan.md](../06-modules/16-fair-access-engine/benchmark-plan.md).

| Thành phần | Kỹ thuật | Feature / BR | Điểm cần giữ ở mức lý thuyết |
|---|---|---|---|
| Bộ phát hiện (nhiều tab, giữ–thả ghế liên tục, nhịp yêu cầu tự động, đơn không thanh toán, đầu cơ) | Đếm cửa sổ trượt trên `domain_events`, ngưỡng nhiều mức → `severity` | FEAT-FAE-015, BR-FAE-029 | Mỗi tín hiệu phải có bằng chứng (id event); không dùng IP làm căn cứ duy nhất |
| Điểm rủi ro | Tổng có trọng số, suy giảm theo nửa đời $h$: $c_j = w_{d_j}\cdot\frac{sev_j}{5}\cdot 2^{-(t_{now}-t_j)/h}$, lấy **max theo detector** rồi cộng, kẹp 100 → mức `LOW`/`MEDIUM`/`HIGH`/`CRITICAL` | FEAT-FAE-016, BR-FAE-030 | Tất định (cùng tín hiệu + cùng phiên bản bộ luật + cùng `now` ⇒ cùng điểm), luôn kèm lý do cho người bị ảnh hưởng |
| Hành động | Theo mức: xác minh bổ sung, hạn chế tạm thời có thời hạn; khiếu nại và xem xét lại | FEAT-FAE-017, FEAT-FAE-018, BR-FAE-031..034 | Không đụng vé đã phát hành (INV-007, INV-011); người xét khiếu nại ≠ người ra quyết định |
| Một vị trí mỗi cụm danh tính | Khóa cụm HMAC + unique partial index trên `access_positions` | FEAT-FAE-019, BR-FAE-035 | Chi phí $O(\log n)$ qua index; xung đột xử lý theo `clusterPolicy` |
| Chỉ số tập trung vé | Gini, top 1% share, HHI theo cụm | FEAT-FAE-010, BR-FAE-039 | Chỉ so sánh chính sách trong cùng dải cầu/cung (FEAT-FAE-020); không suy luận nhân quả |

- Tín hiệu ML từ MOD-11 (`ml.anomaly.detected`) là **nguồn bổ sung từ Phase 5**; trước đó chỉ dùng bộ phát hiện theo luật.
- `ml.anomaly.detected` chỉ là tín hiệu rủi ro; hạn chế cứng do MOD-11 đề xuất cần Operator xác nhận (BR-AIM-043), quyết định cuối thuộc MOD-16.
- Trọng số $w_d$, nửa đời $h$ và ngưỡng mức là **đề xuất cấu hình**, chưa được hiệu chỉnh bằng dữ liệu; tỷ lệ cảnh báo nhầm phải đo từ kết quả khiếu nại (FEAT-FAE-018) sau khi chạy thật.

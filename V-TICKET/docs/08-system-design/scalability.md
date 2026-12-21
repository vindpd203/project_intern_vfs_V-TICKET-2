# Scalability — V-TICKET 2.0

> Lộ trình mở rộng từ một máy tới nhiều node. **Mọi con số quy mô là mục tiêu nghiên cứu, chưa đo, chưa đạt.**
> Trạng thái: **Proposed**; mỗi bước chỉ thực hiện khi có số đo chứng minh bước trước không đủ (AP-08).

## 1. Mục tiêu nghiên cứu và phân tích tải

| Mục tiêu (research target) | Tải kỹ thuật suy ra | Thành phần chịu tải |
|---|---|---|
| 50.000 ghế/sự kiện | 50.000 dòng `performance_seats` mỗi suất diễn; snapshot vài trăm KB nếu nén | PostgreSQL, Canvas 2D (PoC-03) |
| 200.000 người truy cập khi mở bán | Đỉnh request tĩnh + vào phòng chờ | CDN, MOD-05 |
| 50.000 người dùng đồng thời | 50.000 kết nối WebSocket giữ lâu | WS Gateway |
| 10.000 người cùng đặt một ghế | Tranh chấp một dòng | PostgreSQL — [concurrency-strategy.md §2](concurrency-strategy.md#2-c1c2--giữ-ghế) |
| Giữ ghế 5 phút, ≤ 6 vé/đơn | Lượng hold `ACTIVE` đồng thời ≈ tốc độ vào × 300 giây | Scheduler expire |
| Tái phân bổ 500–5.000 ghế | Bài toán matching CPU-bound | Allocation library (PoC-06), worker |
| Hoàn tiền hàng loạt 10.000 giao dịch | Job chia lô, sổ cái append | Worker, PAY |
| 8 hạng vé, 15 chương trình khuyến mãi/sự kiện (đặc tả v2) | Báo giá phải đánh giá nhiều luật; bộ đếm khuyến mãi là dòng nóng | PRC (cache bảng giá, C5 tại [concurrency-strategy.md](concurrency-strategy.md#5-c5--số-lượt-voucher--khuyến-mãi-mod-07-lát-cắt-phase-2)) |
| Thông báo mở bán cho người đăng ký (`sale_subscriptions`) | Đỉnh gửi thông báo ngay trước giờ mở bán | Worker Notification Center (MOD-14), gửi theo lô có giới hạn tốc độ |

## 2. Lộ trình mở rộng

```mermaid
flowchart LR
    S0["S0: 1 máy - Docker Compose, 1 API + 1 worker + PostgreSQL"] --> S1["S1: tối ưu trong 1 node - pool, index, phòng chờ, cache snapshot"]
    S1 --> S2["S2: nhiều API node stateless + WS fan-out qua pub/sub"]
    S2 --> S3["S3: read replica cho đọc nặng"]
    S3 --> S4["S4: partition performance_seats theo performance_id"]
    S4 --> S5["S5: tách module nóng thành service riêng - chỉ khi có bằng chứng"]
```

| Bước | Thay đổi | Điều kiện kích hoạt (cần đo) | Rủi ro / chi phí |
|---|---|---|---|
| S0 | Baseline Phase 1–2 | — | Benchmark trên một máy (R07) |
| S1 | Giới hạn connection pool, `lock_timeout`, index đúng, phòng chờ nhả theo tốc độ, snapshot single-flight | Luôn làm trước | Thấp |
| S2 | Load balancer + N API node; WS room cần pub/sub chung (Redis Pub/Sub hoặc PostgreSQL `LISTEN/NOTIFY`) | CPU API hoặc số kết nối WS vượt khả năng 1 node | Cần ADR-008; sticky session cho WS |
| S3 | Read replica cho `/events`, analytics, snapshot sơ đồ | Đọc chiếm phần lớn tải DB | Replica lag → **không** dùng replica cho hold/đơn/thanh toán |
| S4 | Partition `performance_seats` (và có thể `seat_hold_items`) theo `performance_id` | Bảng quá lớn làm chậm vacuum/index (tích lũy nhiều suất diễn) | Không giảm tranh chấp trên **một** dòng nóng; khóa chính cần chứa khóa partition |
| S5 | Tách Booking/WS thành service | Module này cần scale độc lập rõ rệt | Phá vỡ transaction cục bộ; cần broker — mâu thuẫn ADR-001 nếu làm sớm |

## 3. Từng thành phần

### 3.1. API
Stateless (JWT), scale ngang. Idempotency nằm trong DB nên retry sang node khác vẫn đúng.

### 3.2. WebSocket fan-out
- Một room cho mỗi performance; delta `seat.status_changed` gộp theo cửa sổ ngắn (đề xuất 100–250 ms) để giảm số frame khi mở bán.
- Nhiều node: relay publish một lần lên pub/sub, mỗi node đẩy cho client của mình.
- Giới hạn payload WS ≤ 64 KB (Technical Constraint ví dụ trong business-invariants §1) → snapshot lớn đi qua REST, không qua WS.

### 3.3. PostgreSQL
- Ghi nóng chỉ tập trung ở `performance_seats`, `seat_holds`, `outbox_messages`, `idempotency_records`.
- Dọn định kỳ `outbox_messages` đã gửi và `idempotency_records` hết hạn để bảng nóng nhỏ.
- `domain_events` tăng vô hạn → partition theo thời gian (đề xuất theo tháng).

### 3.4. Worker
Expire hold/`PAYMENT_PENDING`, outbox relay, gửi thông báo (retry), refund batch, báo cáo định kỳ dùng `FOR UPDATE SKIP LOCKED` → chạy được nhiều instance song song mà không xử lý trùng.
Khi tải mở bán cao, MOD-14 dùng `system_limits` (giới hạn hệ thống) và feature flag để tắt tạm chức năng không thiết yếu (ví dụ gợi ý ghế MOD-18) thay vì thêm node.

### 3.5. Allocation
CPU-bound; chạy trong API cho một nhóm (MOD-06, có timeout + fallback greedy — R05) và trong worker cho lô lớn (MOD-15, MOD-12). Không chặn event loop: lô lớn chạy ở worker thread hoặc worker process.

## 4. Rủi ro R07 — benchmark trên một máy

Mindmap ghi rõ rủi ro "R07 benchmark trên một máy". Hệ quả trung thực:

| Vấn đề | Tác động | Cách xử lý |
|---|---|---|
| k6 và hệ thống chạy cùng máy, tranh CPU | Số đo thấp/không ổn định | Tách máy sinh tải nếu có; nếu không, ghi rõ và giới hạn CPU bằng Docker |
| Không thể mở thật 50.000 WebSocket trên một máy dev | Mục tiêu 50.000 người dùng đồng thời không kiểm chứng được trực tiếp | Đo trên quy mô nhỏ hơn, **quy đổi** có giải thích, ghi "chưa kiểm chứng ở quy mô mục tiêu" |
| Không có mạng thật (độ trễ ~0) | Lạc quan quá mức về thời gian giữ khóa | Thêm độ trễ giả lập (toxiproxy hoặc `tc`) — đề xuất |
| Kết quả không tái lập | Không so sánh được giữa các lần | Ghi cấu hình máy, version, seed vào `lab.benchmark_results` (MOD-13) |

Mọi báo cáo benchmark phải ghi: cấu hình máy, số node, dữ liệu đầu vào, seed, và câu "kết quả trên một máy, không đại diện cho môi trường production".
Kế hoạch đo: [performance-testing.md](../14-testing/performance-testing.md), [benchmark-strategy.md](../11-algorithms/benchmark-strategy.md).

## 5. Mô hình năng lực

> Phase 3 (21/12/2026). **Ước lượng thiết kế, chưa đo.** Mục đích: chọn kiến trúc và kịch bản k6, không phải cam kết. Mỗi giả định phải được thay bằng số đo của [performance-testing §7](../14-testing/performance-testing.md#7-kế-hoạch-load-test-cho-giai-đoạn-implementation).
> **Người dùng đồng thời ≠ RPS.** RPS = người đang hoạt động × tần suất request × hệ số đột biến.

### 5.1. Giả định

| Mã | Giả định | Giá trị | Độ bất định |
|---|---|---|---|
| A1 | Tần suất request API của một người đang mua (không tính tài nguyên tĩnh) | 0,1 req/s (1 request / 10 s) | ±2× |
| A2 | Hệ số đột biến phút đầu mở bán | B = 3 | 2–10× |
| A3 | Tỷ lệ đọc/ghi theo request | 80/20 (khi cháy vé, phần lớn ghi là hold thất bại 409) | ±10 điểm |
| A4 | Lệnh SQL mỗi request | Đọc ≈ 2 (nạp role + dữ liệu); ghi ≈ 7 (BEGIN, idempotency, UPDATE ghế có điều kiện, INSERT hold/items, outbox, COMMIT) | ±50% |
| A5 | Hình học sơ đồ JSON | ≈ 60 B/ghế thô; gzip ≈ 5× | 3–8× |
| A6 | Trạng thái ghế dạng mảng `uint8` theo chỉ số ghế | 1 B/ghế thô | Nén tốt hơn khi nhiều ghế cùng trạng thái |
| A7 | Vé/đơn trung bình; hold thành công chuyển thành đơn trả tiền | 2,5; 60% | ±30% |
| A8 | Thời gian bán hết (cháy vé) | 10 phút | 1–60 phút |
| A9 | Bộ nhớ mỗi kết nối WS trong Node (`ws`) gồm buffer | 20–50 KB | Chưa đo — rủi ro lớn nhất |
| A10 | Cửa sổ gộp delta WS | 250 ms → ≤ 4 frame/s/kết nối | Theo cấu hình |

### 5.2. Kết quả theo bậc

U = người dùng đồng thời đang ở trang suất diễn; S = số ghế.

| Đại lượng | Công thức | Small U=100, S=500 | Medium 1k / 5k | Large 10k / 20k | Peak 50k / 50k |
|---|---|---|---|---|---|
| RPS trung bình | U × A1 | 10 | 100 | 1.000 | 5.000 |
| RPS đỉnh | U × A1 × B | 30 | 300 | 3.000 | 15.000 (không qua phòng chờ) |
| RPS vào booking sau phòng chờ | min(đỉnh, tốc độ admit) | 30 | 300 | ≤ 1.000 (NFR-001) | ≤ 1.000 (NFR-001) |
| Đọc / ghi đỉnh (RPS) | × A3 | 24 / 6 | 240 / 60 | 800 / 200 | 800 / 200 |
| Lệnh SQL/s | đọc×2 + ghi×7 | ≈ 90 | ≈ 900 | ≈ 3.000 | ≈ 3.000 (≈ 45.000 nếu không giới hạn admit) |
| Kết nối DB cần (Little) | lệnh/s × ~1 ms + tx ghi/s × 5 ms | < 5 | ≈ 3 | ≈ 5–10 | ≈ 5–10 khi admit ≤ 1.000; pool 20 đủ nếu tx ngắn |
| Hình học sơ đồ (gzip) | S × 60 B / 5 | ≈ 6 KB | ≈ 60 KB | ≈ 240 KB | ≈ 600 KB (3 MB thô) |
| Snapshot trạng thái | S × 1 B | 0,5 KB | 5 KB | 20 KB | 50 KB thô (JSON `{id:status}` ≈ 1 MB — **tránh**) |
| Băng thông tải sơ đồ | U × hình học / thời gian vào (10 phút) | không đáng kể | ≈ 0,1 MB/s | ≈ 4 MB/s (32 Mbit/s) | ≈ 50 MB/s (400 Mbit/s) — cần cache trình duyệt/CDN `immutable` |
| Kết nối WS | ≈ U | 100 | 1.000 | 10.000 | 50.000 |
| Frame WS/s ra (tối đa) | U × 4 | 400 | 4.000 | 40.000 | 200.000 |
| Bộ nhớ WS | U × A9 | ≤ 5 MB | ≤ 50 MB | 0,2–0,5 GB | 1–2,5 GB — vượt một process Node an toàn |
| Hold tổng / hết hạn tổng | S / 0,6 ; × 0,4 | ≈ 830 / 330 | 8,3k / 3,3k | 33k / 13k | 83k / 33k |
| Hold `ACTIVE` đồng thời (Little) | tốc độ hold × 300 s, trần S | ≤ 500 | ≤ 5.000 | ≤ 20.000 | ≤ 50.000 |
| Hết hạn/s trung bình | hết hạn / A8 | 0,6 | 6 | 22 | 55 (đỉnh tới 5.000 trong 1 giây — TC-BKG-052) |
| Đơn / thanh toán mỗi giây | S / 2,5 / A8 | 0,3 | 3,3 | 13 | 33 |
| Outbox message trong cửa sổ | ≈ 6 / đơn + 1 delta / ghế đổi trạng thái | ≈ 1.700 | ≈ 17.000 | ≈ 70.000 | ≈ 170.000 (≈ 280/s) |
| Bộ nhớ API (ngoài WS) | nền + cache hình học | ~150 MB | ~160 MB | ~170 MB | ~200 MB (≈ 10 MB/phiên bản sơ đồ 50k ghế, chưa đo) |

Kết luận thiết kế:

1. **Small, Medium**: một host Docker Compose (1 `api`, 1 `worker`, PostgreSQL) đủ theo ước lượng; không cần Redis, broker hay replica.
2. **Large**: một host vẫn khả thi cho HTTP **nếu** phòng chờ giới hạn admit ≤ 1.000 req/s và hình học sơ đồ được cache; WS 10.000 kết nối là điểm cần đo đầu tiên.
3. **Peak**: không chứng minh được trên một máy dev (R07). Thanh toán (≈ 33/s) **không** phải nút cổ chai; nút cổ chai là WS fan-out, băng thông tải sơ đồ và tranh chấp dòng nóng. Kết quả phải ghi "quy đổi, chưa kiểm chứng ở quy mô mục tiêu".

## 6. Nút cổ chai và thứ tự tối ưu

| Nút cổ chai | Dấu hiệu đo | Bậc xuất hiện (ước lượng) | Biện pháp theo thứ tự ưu tiên |
|---|---|---|---|
| Pool kết nối (`pg` mặc định `max = 10`, code hiện tạo `new Pool({ connectionString })` không cấu hình) | `pg_pool_waiting`, p95 tăng mà CPU DB thấp | Large | Cấu hình `max`, `connectionTimeoutMillis`, `statement_timeout`; tx ngắn; không gọi I/O ngoài trong tx |
| Dòng nóng (một ghế, bộ đếm khu đứng, voucher) | `pg_locks` wait, `lock_timeout` errors | Mọi bậc khi tranh một ghế | UPDATE có điều kiện + `lock_timeout` (ADR-012); trả 409 nhanh; không retry tự động phía server |
| Sơ đồ lớn | Thời gian tải, byte/response | Large, Peak | Tách hình học (immutable, ETag) khỏi trạng thái; trạng thái dạng mảng nén; không JSON từng ghế |
| N+1 | Số lệnh SQL/request trong trace | Bất kỳ | Truy vấn theo tập (`= ANY($1)`); test đếm lệnh trên route nóng |
| Phát WS | Frame/s, event loop lag | Large, Peak | Gộp delta 250 ms, một room/performance, giới hạn payload; tách process WS khi event loop lag > ngưỡng |
| Gọi ngoài đồng bộ (provider, mail) | Span dài trong request | Bất kỳ | Ra khỏi transaction; mail qua outbox/job; provider có timeout |
| Thuật toán gợi ý | `vticket_allocation_duration_seconds` | Large, Peak | Timeout + fallback greedy; worker thread khi lô lớn |

**Thứ tự tối ưu bắt buộc:** (1) đúng invariant → (2) đo baseline → (3) truy vấn/index → (4) thuật toán → (5) giảm dữ liệu truyền → (6) cache dữ liệu bất biến → (7) bất đồng bộ hóa → (8) scale ngang. Không nhảy sang bước sau khi chưa có số đo chứng minh bước trước không đủ (AP-08).

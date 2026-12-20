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

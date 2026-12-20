# Concurrency Testing — V-TICKET 2.0

> **Dự kiến** — chưa thực thi, chưa có kết quả. Đây là tầng kiểm thử quan trọng nhất cho rủi ro **R02 bán trùng ghế** và **R03 thanh toán trùng/sát hạn**.
> "10.000 người cùng đặt một ghế" là **mục tiêu nghiên cứu**, không phải kết quả đã đạt. Gắn với PoC-01 (concurrency) và PoC-02 (idempotency).

## 1. Nguyên tắc

| Nguyên tắc | Cách làm |
|---|---|
| Race phải là race thật | Nhiều kết nối DB thật (pool ≥ 20), request phát song song qua HTTP vào app thật; không giả lập bằng mock |
| Kiểm hậu điều kiện ở DB | Sau mỗi lượt: truy vấn đếm trực tiếp (ghế, hold, payment, vé, check-in) — không tin response |
| Lặp nhiều lần | Race có tính xác suất: mỗi kịch bản chạy ≥ 20 lượt (CI) / ≥ 100 lượt (nightly); **một** vi phạm = fail |
| Ghi lại để tái lập | Seed, pool size, số worker, commit SHA, cấu hình máy trong log |
| Tách khỏi performance | Mục tiêu là **tính đúng** dưới tranh chấp; latency chỉ ghi nhận, không là tiêu chí pass |

Công cụ: Jest + Testcontainers cho bộ CI (quy mô nhỏ–vừa); k6 hoặc script Node phát tải cho quy mô 10.000 request (nightly trên `perf-lab`).

## 2. Kịch bản

| # | Kịch bản | Thiết lập | Kỳ vọng (điều kiện pass) | INV / BR | Module sở hữu TC |
|---|---|---|---|---|---|
| C01 | **10.000 request giữ cùng một ghế** | 1 performance `ON_SALE`, 1 ghế `AVAILABLE`, 10.000 user khác nhau, mỗi user một `Idempotency-Key` | **Đúng 1** response 201; 9.999 response 409 `BKG_SEAT_UNAVAILABLE`; 0 response 5xx; DB: ghế `HELD`, đúng 1 `seat_hold_items` thuộc hold `ACTIVE`; outbox đúng 1 `booking.hold.created` | INV-001 | BKG |
| C02 | C01 tiếp tục đến thanh toán | Người thắng checkout + thanh toán thành công | **0 double-sell**: đúng 1 đơn `PAID`, đúng 1 vé hợp lệ cho ghế | INV-001, INV-002 | BKG, TKT |
| C03 | Yêu cầu nhiều ghế chồng lấn | 1.000 request, mỗi request 2–6 ghế ngẫu nhiên (seed) trong 20 ghế | Mọi hold all-or-nothing; không ghế nào thuộc 2 hold hiệu lực; tổng ghế HELD = Σ ghế các hold thành công | INV-001 | BKG |
| C04 | Một user mở nhiều tab giữ ghế | 1 user, 50 request song song, ghế khác nhau | Số hold `ACTIVE` của user cho performance ≤ `hold.max_active_per_user_per_performance` (mặc định 1) | BR hold limit | BKG |
| C05 | Hết hạn đúng lúc thanh toán | Hold sát `expires_at` ở `PAYMENT_PENDING`; job expire và callback thanh toán thành công (`payment.payment.succeeded`) chạy song song | Trong `payment.grace_seconds`, sweeper **không** thu hồi ghế `PAYMENT_PENDING`. Kết quả: hoặc (hold `CONVERTED`, ghế `SOLD`, vé `ISSUED`) hoặc (hết TTL + grace: hold `EXPIRED`, ghế `AVAILABLE`, payment đến sau được hoàn tự động theo WF-GEN-014) — **không** có trạng thái lai | INV-001, INV-004, R03 | BKG, PAY |
| C06 | **Replay thanh toán idempotent** | 100 request song song cùng `Idempotency-Key` + body | Đúng 1 `payment_attempt` được tạo; mọi response giống nhau (201 hoặc 409 `GEN_IDEMPOTENCY_IN_PROGRESS` rồi kết quả đã lưu khi gọi lại) | INV-004 | PAY |
| C07 | Thanh toán song song khác key cho cùng đơn | 20 request, 20 key khác nhau, cùng `orderId` | Tối đa 1 payment `SUCCEEDED`; các attempt còn lại bị từ chối | INV-004 | PAY |
| C08 | Callback provider gửi trùng | Cùng callback thành công giao 10 lần song song | Đơn `PAID` một lần; một bộ `journal_entries`; vé phát một lần | INV-002, INV-003 | PAY |
| C09 | **Voucher race** | Voucher còn 1 lượt; 500 đơn khác nhau áp dụng song song | Đúng 1 `voucher_redemptions`; các đơn còn lại nhận lỗi voucher hết lượt; tổng tiền mỗi đơn tính lại đúng | INV-010 | PRC |
| C10 | Voucher giới hạn 1 lần/user | 1 user, 20 đơn song song | Đúng 1 redemption cho user | BR voucher | PRC |
| C11 | **Double check-in** | 1 vé `ISSUED`; 2 cổng × 25 lần quét song song | Đúng 1 `checkins` `ACCEPTED`; còn lại bị từ chối "đã check-in"; vé `CHECKED_IN` | INV-006 | TKT |
| C12 | Hoàn tiền song song | Đơn 2 vé; 2 refund từng phần + 1 refund toàn phần song song | Σ hoàn ≤ đã trả; sổ cái cân bằng | INV-005, INV-003 | PAY |
| C13 | Chuyển nhượng vs niêm yết bán lại | Cùng vé: transfer và tạo listing song song | Chỉ một thao tác thành công; vé có đúng 1 chủ | INV-007 | TKT, RSL |
| C14 | Ví mô phỏng chi song song | Số dư đủ cho 1 đơn; 10 thanh toán ví song song | Đúng 1 thành công; số dư không âm | INV-015 | PAY |
| C15 | Recovery giữ ghế vs khách giữ ghế | Hold `RECOVERY` (ghế → `RECOVERY_HOLD`) và 100 hold `CUSTOMER` (ghế → `HELD`) cùng ghế | Đúng 1 hold thắng; plan xử lý thiếu ghế bằng phương án khác | INV-001, INV-011 | RCV, BKG |
| C16 | Khu đứng (không số ghế) | Sức chứa 100; 1.000 request song song | Bộ đếm khu: giữ + đang thanh toán + đã bán + khóa ≤ 100; người thừa nhận 409 `BKG_ZONE_SOLD_OUT` (TC-BKG-063) | INV-009 | BKG |
| C17 | Phê duyệt song song | Cùng một `approval_requests` `PENDING`; 2 người duyệt khác nhau quyết định đồng thời; người yêu cầu cũng thử duyệt | Đúng 1 quyết định có hiệu lực ở mỗi bước; người yêu cầu bị từ chối (SoD); `identity.approval.*` phát đúng 1 lần | BR-ACC-052, BR-ACC-053 | ACC |

Mỗi dòng sẽ được định nghĩa thành `TC-<CODE>-NNN` loại `concurrency` trong `test-cases.md` của module sở hữu (cột cuối).

## 3. Truy vấn kiểm hậu điều kiện (minh họa)

```sql
-- INV-001: không ghế nào thuộc quá một hold hiệu lực
SELECT shi.performance_seat_id, count(*)
FROM seat_hold_items shi JOIN seat_holds h ON h.id = shi.hold_id
WHERE h.status IN ('ACTIVE','PAYMENT_PENDING')
GROUP BY shi.performance_seat_id HAVING count(*) > 1;   -- kỳ vọng: 0 dòng

-- INV-002: ghế SOLD có đúng một vé hợp lệ
SELECT ps.id FROM performance_seats ps
LEFT JOIN tickets t ON t.performance_seat_id = ps.id AND t.status IN ('ISSUED','LOCKED','CHECKED_IN')
WHERE ps.status = 'SOLD' GROUP BY ps.id HAVING count(t.id) <> 1;   -- kỳ vọng: 0 dòng
```

Tên cột cuối cùng theo [data-dictionary](../09-database/data-dictionary.md).

## 4. Hai phương án khóa được so sánh (PoC-01 → ADR-012)

| Phương án | Chạy C01–C05, C15, C16 | Ghi nhận |
|---|---|---|
| A. `UPDATE performance_seats SET status='HELD' … WHERE id = ANY($ids) AND status='AVAILABLE'`, so số dòng, rollback nếu thiếu (khu đứng: `UPDATE` bộ đếm có điều kiện sức chứa) | Bắt buộc | Tính đúng, latency p95/p99, tỷ lệ deadlock/retry |
| B. Redis lock theo ghế + ghi PostgreSQL | Chỉ khi ADR-008 xem xét Redis | Như trên + hành vi khi Redis mất (xem [failure-simulation](failure-simulation.md)) |

Cả hai phương án phải **pass tính đúng**; chọn theo độ phức tạp và số đo. Không công bố số đo khi chưa chạy.

## 5. Liên kết

[concurrency-strategy](../08-system-design/concurrency-strategy.md) · [ADR-012](../18-decisions/ADR-012-seat-hold-concurrency-control.md) · [performance-testing](performance-testing.md) · [error-handling §5](../13-engineering/error-handling.md)

# Failure Handling — V-TICKET 2.0

> Chế độ lỗi dự kiến, cách phát hiện, giảm thiểu, giảm cấp (degradation) và phục hồi. Danh sách lỗi bám theo
> mục "Mô phỏng sự cố" trong mindmap gốc (Redis down, DB quá tải, worker dừng, WebSocket mất kết nối) và bổ sung
> outbox lag, payment provider timeout. Trạng thái: **Proposed**; kịch bản kiểm thử tại [failure-simulation.md](../14-testing/failure-simulation.md).

## 1. Nguyên tắc

1. **An toàn trước, khả dụng sau:** khi không chắc, từ chối giữ ghế/thu tiền thay vì có nguy cơ bán trùng (INV-001) hoặc thu trùng (INV-004).
2. Không mất dữ liệu đã commit: event đi qua outbox, job có checkpoint.
3. Mọi trạng thái trung gian có timeout và đường bù trừ ([consistency-strategy.md §4](consistency-strategy.md#4-saga)).
4. Giảm cấp có chủ đích, có thông báo cho khách và Operator (ROLE-07) — không im lặng.

## 2. Ma trận chế độ lỗi

| ID | Lỗi | Phát hiện | Giảm thiểu | Giảm cấp | Phục hồi |
|---|---|---|---|---|---|
| FM-01 | PostgreSQL quá tải (pool cạn, lock wait tăng) | Metric: pool wait, `lock_timeout` errors, p95 hold latency, CPU DB | Giới hạn pool, `lock_timeout`/`statement_timeout`, phòng chờ giảm tốc độ nhả, pre-check từ chối sớm | Trả `503` có `Retry-After` cho hold mới; trang xem sự kiện vẫn chạy từ CDN; Operator có thể `sales_paused` (`catalog.performance.sales_paused`) | Tăng tốc độ nhả dần; hold đã tạo vẫn còn TTL, không mất |
| FM-02 | PostgreSQL không khả dụng | Health check, lỗi kết nối | Không có (source of truth) | Toàn bộ thao tác ghi dừng; SPA hiển thị trang bảo trì; WS ngừng phát delta | Khôi phục DB ([backup-recovery.md](../16-devops/backup-recovery.md)); scheduler chạy bù expire hold; outbox relay gửi tiếp từ chỗ dừng |
| FM-03 | Redis down (nếu ADR-008 chấp nhận Redis) | Health check, lỗi client Redis | Redis **không** giữ dữ liệu quyết định → không ảnh hưởng tính đúng | Rate limit chuyển in-memory theo node; WS fan-out nhiều node chuyển sang `LISTEN/NOTIFY` hoặc client poll snapshot mỗi N giây; vị trí hàng đợi đọc từ PostgreSQL | Tự động dùng lại khi Redis lên; không cần đồng bộ ngược |
| FM-04 | Worker dừng | Heartbeat worker, tuổi hold `ACTIVE` quá hạn lớn nhất, outbox lag | Chạy ≥ 1 worker dự phòng (job dùng `SKIP LOCKED`) | Ghế đã hết hạn chưa được trả về → giảm tồn kho bán được tạm thời; **bảo vệ**: điều kiện hold trong BKG luôn kiểm tra `expires_at > now()` nên hold quá hạn không thể thanh toán | Worker lên lại xử lý tồn đọng theo lô; cảnh báo Operator nếu quá ngưỡng |
| FM-05 | WebSocket mất kết nối (client hoặc node WS) | Client: heartbeat timeout; server: số kết nối giảm đột ngột | Reconnect với backoff + jitter (tránh herd) | Client hiển thị "Đang kết nối lại", poll snapshot định kỳ; đồng hồ hold vẫn chạy theo `expiresAt` | Khi nối lại gửi `lastSeq`; hở `seq` → tải lại snapshot |
| FM-06 | Outbox lag (relay chậm hoặc message lỗi lặp) | Metric: tuổi message chưa gửi lâu nhất, số message pending, số `dead_letter` | Relay theo lô, retry backoff, poison message chuyển `dead_letter` không chặn hàng | Ghế trên UI cập nhật chậm; vé phát hành chậm — dữ liệu nguồn vẫn đúng | Sửa consumer, phát lại `dead_letter` (idempotent nên an toàn); đối soát §6 của [consistency-strategy.md](consistency-strategy.md) |
| FM-07 | Payment provider timeout / không phản hồi | Timeout gọi provider, attempt `PENDING` quá ngưỡng | Hold và ghế chuyển `PAYMENT_PENDING` → có `payment.grace_seconds`; gọi lại bằng cùng Idempotency-Key; job hỏi trạng thái (status inquiry) | Khách thấy "Đang xác nhận thanh toán", không cho bấm thanh toán lần hai | Kết quả về sau grace → đơn đã `EXPIRED`: hoàn tiền `LATE_PAYMENT` tự động (FM-11); kết quả về trong grace: xác nhận đơn |
| FM-08 | Callback thanh toán trùng / sai thứ tự | Unique `provider_txn_id` vi phạm; state guard từ chối | Consumer idempotent | — | Ghi log, không xử lý lại |
| FM-09 | Allocation vượt thời gian (R05) | Timeout trong thư viện | Timeout + fallback greedy | Trả gợi ý kém tối ưu hơn kèm cờ `fallback=true` | Ghi log cho benchmark |
| FM-10 | Simulation chạy nặng ảnh hưởng vận hành | CPU/IO DB tăng khi có `sim.runs` `RUNNING` | Chạy ở worker riêng, DB role `sim` bị giới hạn tài nguyên (đề xuất) | Tạm dừng run (`PAUSED`) | Tiếp tục khi tải giảm |
| FM-11 | Thanh toán thành công sau khi hold hết hạn (WF-GEN-014) | Consumer BKG nhận `payment.payment.succeeded` cho đơn `EXPIRED`/`CANCELLED`; metric tỷ lệ thanh toán muộn | Grace period + status inquiry (FM-07) | Không cấp ghế, không giành lại ghế từ khách khác (INV-001) | Refund `LATE_PAYMENT` tự duyệt; tỷ lệ tăng đột biến → Operator mở incident MOD-12 xử lý theo lô (Phase 4) |
| FM-12 | Đã thu tiền nhưng không có vé (WF-GEN-015) | Job orphan detector PAY (mỗi 60 giây): đơn `PAID` thiếu `ticket.ticket.issued` quá `payment.orphan_detect_minutes` | Phát hành vé idempotent, retry consumer | Khách thấy "Vé đang được phát hành" | `payment.payment.orphaned` → TKT phát hành lại; quá `payment.orphan_resolution_minutes` → refund `TICKET_NOT_ISSUED`; MOD-20 truy vết (Phase 5) |
| FM-13 | Gửi thông báo thất bại (SMTP sink/adapter lỗi) | `notification_deliveries` `FAILED`, metric tỷ lệ lỗi theo kênh | Retry backoff theo kênh | In-app vẫn có (bản ghi `notifications`) | Thất bại cuối → `notification.delivery.failed`; Operator gửi lại; MOD-09 hỗ trợ khách |
| FM-14 | Consumer quyết định phê duyệt bị kẹt | Đối tượng `PENDING_APPROVAL` trong khi request đã quyết định (đối soát) | Consumer idempotent, retry | Đối tượng chưa đổi trạng thái — an toàn (không thực thi khi chưa xử lý quyết định) | Phát lại event từ `dead_letter` |
| FM-15 | Cần bảo trì / sự cố hạ tầng kéo dài | Operator, health check | Chế độ bảo trì `maintenance_windows` (MOD-14): không chồng lấn đợt mở bán đang mở trừ khi suất đã `SALES_PAUSED`; trong cửa sổ chặn ghi theo phạm vi, allowlist gồm route hoàn tất thanh toán của MOD-08 (BR-OPS-031) | Trả `503 OPS_MAINTENANCE_MODE` + `Retry-After`; WS `system.maintenance_changed`; khách đang `PAYMENT_PENDING` vẫn hoàn tất được | Kết thúc cửa sổ; ghi `recovery_runs` nếu là khôi phục sau sự cố |

## 3. Phân tích chi tiết: Payment provider timeout (FM-07)

**Problem.** Khách bấm thanh toán ở phút thứ 4:50 của hold 5 phút; provider không trả lời trong 30 giây.

**Options.**
(a) Coi timeout là thất bại → trả ghế: khách có thể bị trừ tiền mà mất ghế.
(b) Giữ ghế vô thời hạn tới khi biết kết quả: ghế bị khóa lâu, có thể bị lạm dụng.
(c) Grace period có giới hạn + status inquiry + hoàn tiền tự động nếu kết quả đến muộn.

**Trade-offs.** (c) cân bằng giữa quyền lợi khách và tồn kho; đánh đổi là cần saga bù trừ.

**Proposed Decision.** (c) với `payment.grace_seconds` = 120 (đề xuất, domain-model §5 — quyết định mở). **Consequences:** có thể phát sinh refund tự động; phải đo tỷ lệ trong load test MOD-13 (Phase 5) và mô phỏng MOD-19.

## 4. Giám sát tối thiểu cần có (Phase 1–2)

| Tín hiệu | Ngưỡng cảnh báo (đề xuất, cần hiệu chỉnh) |
|---|---|
| Tuổi outbox message pending lâu nhất | > 10 giây |
| Hold `ACTIVE` quá hạn chưa expire | > 30 giây |
| Tỷ lệ `409 BKG_SEAT_UNAVAILABLE` | Chỉ để quan sát (cao là bình thường khi mở bán) |
| Tỷ lệ `5xx` trên `POST` hold | > 1% trong 1 phút |
| Payment `PENDING` quá grace | > 0 |
| Vi phạm đối soát INV-002/INV-004 | > 0 (cảnh báo nghiêm trọng) |
| Ghế bán trùng (bộ đếm tính đúng `double_sold_seats`, MOD-13) | > 0 (cảnh báo nghiêm trọng; mục tiêu đặc tả v2 0%) |
| Payment `orphan_status = DETECTED` | > 0 |
| `notification_deliveries` `FAILED` cuối cùng | Tỷ lệ > 1% trong 15 phút (đề xuất) |

Chi tiết công cụ: [monitoring.md](../16-devops/monitoring.md).

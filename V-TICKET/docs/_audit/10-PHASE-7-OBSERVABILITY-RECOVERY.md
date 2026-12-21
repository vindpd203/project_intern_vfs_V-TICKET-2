# 10 PHASE 7 OBSERVABILITY RECOVERY

21/12/2026 · V-TICKET · [Tổng hợp](00-PHASE-5-6-7-AUDIT-SUMMARY.md) · [Rủi ro](13-TECHNICAL-RISK-REGISTER.md) · Đường dẫn tính từ docs/ trừ khi ghi rõ.

## Từ tín hiệu đến hành động

16-devops/monitoring §§2–9 thiết kế log JSON, request/trace/correlation ID, dashboard, metrics và trace. Không dùng seatId hay userId làm label. Kiểm che PII xuyên log thư và job. Các ngưỡng dưới đây theo §6 hoặc NFR, ô mở cần duyệt. Nguồn là thiết kế.

| Metric | Purpose | Data source | Calculation | Threshold | Action |
|---|---|---|---|---|---|
| InvariantViolation | giữ đúng tồn kho | job đối soát | increase lỗi 5m | >0 | RB-01 ngừng bán suất, lưu trace |
| HoldSuccessRateLow | phân biệt hết vé | attempt counter | success/tổng khi còn ghế | <0,8 trong 5m | RB-07 kiểm 409 và tồn kho |
| HoldExpiryStalled | phát hiện giữ quá hạn | queue, heartbeat | tuổi job, trễ heartbeat | >120s hoặc >60s trong 2m | RB-04 kiểm lock và payment trước cho chạy lại |
| ApiLatencyHigh | độ trễ hold | histogram | p95 route | >1s trong 5m | RB-08 kiểm pool, CPU và query |
| DbDown | khả dụng | pg_up | giá trị 0 | 1m | RB-03 cô lập ghi |
| OutboxLagHigh | vé chậm | outbox | lag giây | >30s trong 5m | RB-06 kiểm relay và idempotency |
| WAL | khả năng PITR | archiver | failed_count tăng | 10m | RB-05 kiểm kho và disk |
| PAID thiếu vé | đối soát | order, item, ticket | đếm item thiếu sau hạn R5 | chốt theo WF15 | chặn phát trùng, replay có audit |
| Refund | chi đúng | ledger và provider | chênh tổng đã chi | bất kỳ sai lệch cần rà | dừng batch, đối soát trước nhả |


SLI là phép đo thực tế, SLO là mục tiêu theo cửa sổ. p95 hold 300 ms tại 1.000 req/s là NFR thử tải, cảnh báo 1s trong 5 phút phục vụ trực ca. Chưa đủ mẫu số request hợp lệ, quy tắc loại downtime, burn rate, cửa sổ và owner để cam kết SLA. Đề nghị tách conflict 409 khỏi lỗi hạ tầng nhưng vẫn đếm cho trải nghiệm. Kiểm disk, event loop, pool, lock và dead letter trước mở rộng tracing.

## Runbook và diễn tập

§8 mới dẫn mã RB. Operator ghi thời gian, scope, trace đã lọc, thông báo lead. DB down thì tạm dừng ghi, kiểm live và ready riêng, kiểm kết nối và migration, không restart vòng lặp. Job kẹt thì kiểm heartbeat, lease, backlog và payment_id, chỉ replay qua consumer chống trùng. Nếu bất nhất tiền hoặc vé, dừng bán liên quan, chuyển người đối soát, xác nhận ledger, inventory và quyền trước mở, ghi timeline, nguyên nhân, chủ việc và lịch retest. Còn cần người nhận cảnh báo, thời hạn escalation, thao tác an toàn và dấu hiệu kết thúc từng RB.

backup-recovery §§2–8 đề xuất demo RPO 15 phút/RTO 1 giờ, staging 24 giờ/4 giờ. Base backup và WAL mã hóa ngoài host, giữ 7 bản ngày, 4 tuần, WAL 7 ngày, kiểm tự động đêm và drill tháng là kế hoạch. Chốt kho, công cụ và quyền giải mã độc lập. Dump ngày không chứng minh 15 phút. Thử mất host, hỏng DB, migration sai, mất object, lộ khóa và backup gần nhất hỏng. Phục hồi vào mạng cô lập, tắt phát thư/chi, kiểm checksum, schema và mốc commit. Kiểm tối đa một vé trước replay, chống trùng theo eventId, đối soát provider, đơn PAID và WF15, refund và check-in. Chỉ chuyển traffic khi hội tụ và có phê duyệt. Đo RPO từ detected_at trừ commit cuối, RTO đến verified_at trong drill hoặc traffic_switched_at khi thật. Lưu run và đối chiếu mục tiêu. NOT VERIFIED.

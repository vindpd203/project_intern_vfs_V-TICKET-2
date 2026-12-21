# 06 PHASE 6 PERFORMANCE REVIEW

21/12/2026 · V-TICKET · [Tổng hợp](00-PHASE-5-6-7-AUDIT-SUMMARY.md) · [Rủi ro](13-TECHNICAL-RISK-REGISTER.md) · Đường dẫn tính từ docs/ trừ khi ghi rõ.

## Có thể thiết kế benchmark, chưa thể xác nhận năng lực

14-testing/performance-testing §§1–7, 04-requirements/non-functional-requirements NFR-001/002/003/008/011 và 16-devops/infrastructure §7. Bảng chỉ ra phần còn cần ghi trong manifest từng lần chạy.

| Profile | Thiết kế hiện có | Điểm cần khóa để tái lập |
|---|---|---|
| P1/L0 | smoke 1–2 phút, Small, 0 lỗi 5xx | seed, build, CPU/RAM và pool, baseline sau warm-up |
| P2/L2 | arrival rate 15–30 phút, hành trình Medium/Large | mix đọc/ghi, think time, dropped iterations, tách 409 và 5xx |
| P3/L4 | spike 10–20 phút, waiting room | biểu đồ join và admit, không dùng cho VS chưa có WRM |
| P4/L6 | stress đến điểm gãy, 429/503 có kiểm soát | ghi bậc cuối an toàn, tài nguyên bão hòa và thời gian hồi phục |
| P5/L1 | 100 → 1k → 10k tranh một ghế | barrier, cửa sổ overlap, tách C01 khỏi stress |
| P6/L5 | soak 2–4h, pool, outbox và expiry | định nghĩa xu hướng RAM sau GC, so đầu và cuối cùng tải |
| L3 | 1k → 10k WS, 50 hold/s | NFR-003 p95 ≤1s từ commit, không tính từ gửi batch, xem 014 |
| P7 | 50k ghế, Chrome trace | NFR-002 ≤2s lần đầu, ≥30 fps pan/zoom, ghi hit-test, heap và DPR |


200.000 truy cập mở bán, 50.000 đồng thời và 1.000 request/s vào booking là đại lượng khác nhau. Chỉ so p95 ≤300 ms, p99 ≤800 ms của hold tại tải NFR-001. Đo riêng máy phát và đích, success, timeout, queue, lock wait, pool, event loop, WAL/IO và GC. Chạy bậc nhỏ không suy tuyến tính lên Peak. So cùng commit, seed, cache nóng/lạnh và nhiễu nền, dừng khi sai invariant. Chưa có đường cong capacity.

P7 cần cố định laptop, Chrome, CPU throttling, latency/băng thông, thao tác pan/zoom lặp và thời điểm canvas tương tác được. Thêm mobile touch, bàn phím, giảm mạng, mất WS và snapshot sau reconnect, kiểm lựa chọn cũ không ghi đè SOLD. Không tự áp ngưỡng mobile. Với workload batch tách throughput phục hồi 500–5.000 ghế và 10.000 hoàn mô phỏng khỏi HTTP, đếm nhóm không phân bổ được và tổng tiền trước/sau. Tất cả NOT VERIFIED.

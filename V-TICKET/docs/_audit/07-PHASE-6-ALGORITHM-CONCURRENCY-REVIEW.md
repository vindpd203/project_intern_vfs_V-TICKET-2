# 07 PHASE 6 ALGORITHM CONCURRENCY REVIEW

21/12/2026 · V-TICKET · [Tổng hợp](00-PHASE-5-6-7-AUDIT-SUMMARY.md) · [Rủi ro](13-TECHNICAL-RISK-REGISTER.md) · Đường dẫn tính từ docs/ trừ khi ghi rõ.

## Đồng thời

14-testing/concurrency-testing §§1–4 có kịch bản và hậu điều kiện, so sánh khóa, nhưng số iteration không chứng minh giao dịch chồng lấn. Đề nghị nhiều kết nối PostgreSQL độc lập, barrier sau chuẩn bị, giữ khóa có kiểm soát, lưu dấu thời gian DB trước/sau chờ và thứ tự commit, đổi thứ tự hai giao dịch và lặp theo seed. Kiểm ngay trong DB rồi kiểm lần nữa sau drain outbox. Không dùng thời gian trình duyệt thay clock_timestamp sau khóa. Backend/test/shared/transaction.spec.ts thử deadlock và timeout, 40001 giả lập, chưa chứng minh luồng ghế.


| Ca | Điểm tranh chấp | Cần chứng minh ngoài response |
|---|---|---|
| C01–04,18 | cùng ghế, nhóm chồng lấn, nhiều tab | đúng một chủ, không ghi từng phần, 1 outbox, theo đến vé |
| C05–08,19,21 | TTL, checkout, key, callback | DB clock sau lock, attempt hiện hành, ledger cân, event cũ không nhả hold mới |
| C09–10,14 | voucher và ví | giới hạn toàn cục, theo người và không âm |
| C11–13,20 | scan, refund, transfer | scan_id replay trả kết quả trước, không ACCEPTED mới, revoke và chi thành công mới nhả |
| C15–17 | recovery, khu đứng, phê duyệt | không vượt sức chứa, một quyết định, kiểm scope và SoD |


C01 yêu cầu 1×201 + 9.999×409 và 0×5xx. TC-BKG-032 chấp nhận 409/503, L1 chấp nhận ≤0,1% 5xx. Một 503 tạo verdict khác nhau. NFR-011 cần PO xác nhận câu về tỷ lệ lỗi. §3 GROUP BY performance_seat_id gom NULL khu đứng, INNER JOIN mất hold không item. WHERE SOLD chưa loại refund như comment. C20 group ticket không phát hiện hai dòng cùng scan_id khác kết quả. Thêm fixture lỗi có chủ đích trước khi tin SQL. Không dùng mô hình mô phỏng thay DB.

## Thuật toán

11-algorithms/benchmark-strategy §§3,8 có seed S10, warm-up ≥5, lặp micro ≥30 và hệ thống ≥5. PoC-04 dùng fx-venue-50k-grid và occupancy 80, kiểm top-1 sliding window với vét cạn nhỏ. PoC-05 10k ghế/1k nhóm so greedy, local search với OR-Tools trên tập nhỏ. PoC-06 fx-incident-5000 so min-cost flow hai pha theo tỷ lệ nhóm giữ được. Thử ghế trống toàn bộ, kín, rời rạc, lối đi, nhóm 1/6, ngân sách sát biên, hòa điểm và không có nghiệm. Kiểm không trùng, liền kề theo topology, ràng buộc cứng trước điểm, tie-break tất định, fallback khi timeout và stale snapshot trước hold. Báo phân phối thời gian, RAM, độ phân mảnh và chất lượng trên cùng fixture.

algorithm-overview mục Optimality gap dùng (opt−H)/abs(opt) cho GSO và RCV. seat-reallocation §2 tối thiểu hóa nên dùng (H−opt)/abs(opt), opt 100 và H 120 là +20%. Khi opt 0 báo chênh lệch tuyệt đối. Với solver chưa tối ưu, ghi trạng thái và bound đúng chiều, không gọi là optimum. Kết quả benchmark NOT VERIFIED.

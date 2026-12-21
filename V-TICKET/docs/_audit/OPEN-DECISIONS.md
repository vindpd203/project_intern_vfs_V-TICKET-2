# OPEN-DECISIONS · V-TICKET · 21/12/2026

[Trạng thái](FINAL-READINESS-REPORT.md) · [Kế hoạch](REMEDIATION-PLAN.md) · [Theo dõi](REMEDIATION-TRACKER.md) · [Câu hỏi gốc](2026-12-21/18-OPEN-QUESTIONS.md)

Đây là các quyết định Product Owner cần chốt sau đợt sửa. Trong lúc chưa chốt, tài liệu áp dụng quy tắc ở cột "Đang áp dụng" và không tự chọn phương án. TTL 5 phút, giới hạn 6 vé/đơn và việc thanh toán là mô phỏng không cần xác nhận lại.

| ID | Vấn đề | Phương án | Khuyến nghị | Đang áp dụng / ảnh hưởng nếu chưa chốt | Ưu tiên |
|---|---|---|---|---|---|
| OD-REM-01 · [101](2026-12-21/10-DATABASE-API-REVIEW.md#vt-audit-101) | Bán vé đứng và đơn hỗn hợp ngay ở mốc demo? | **A** · Giữ, vì hợp đồng item/vé XOR đã được đặc tả. **B** · Tạm chặn vé đứng ở cả UI và API trước bước thanh toán. | A. Tài liệu đã đủ, chi phí nằm ở migration và E2E. | Hợp đồng đã sẵn. Chưa chốt thì chưa biết có cần E2E vé đứng cho demo hay không | Cao |
| OD-REM-02 · [051](2026-12-21/05-BUSINESS-FLOW-REVIEW.md#vt-audit-051) | Khi nào bán lại ghế sau khi hoàn (DM-OPEN-02, D8) | — | — | ✅ **Đã chốt 21/12/2026: phương án A.** Trả ghế sau khi thu hồi vé và chi `SUCCEEDED`; chi lỗi thì giữ tồn, chuyển Accountant. Đã ghi vào [domain-model](../08-system-design/domain-model.md) và [WF16](../07-workflows/wf16-order-cancellation-refund.md). DM-OPEN-01 vẫn mở | Đã đóng |
| OD-REM-03 · [054](2026-12-21/08-CONCURRENCY-FAILURE-REVIEW.md#vt-audit-054) | Có cho giữ lại ghế khi tiền về muộn (OD-PAY-8) không? | **A** · Luôn tự hoàn (WF14). **B** · Phục hồi nếu chưa chốt hoàn. | A cho Phase 2–4 | Đang luôn tự hoàn, không tái giữ song song | Thấp |
| OD-REM-04 · [041](2026-12-21/04-ROLE-PERMISSION-MATRIX.md#vt-audit-041) | Role nào duyệt từng bước của PRICE_TABLE, PRICING_POLICY, REFUND_BATCH, SETTLEMENT (MT-19)? | **A** · Đổi mẫu theo quyền đang có. **B** · Thêm quyền hẹp theo nghiệp vụ. | A, kèm deny test theo SoD | Chưa có policy `ACTIVE` thì dùng BR-ACC-052; bước không đủ quyền bị từ chối | Trung bình |
| OD-REM-05 · [161](2026-12-21/16-IMPLEMENTATION-READINESS.md#vt-audit-161) | Hạn bồi hoàn cho đơn `PAID` thiếu vé | **A** · 30 phút từ `paid_at`. **B** · 60 phút từ `paid_at`. | B. RCV cảnh báo ở phút 30 nên vẫn còn cơ hội phát lại vé. | Đang dùng 60 phút (đề xuất); chỉ PAY quyết định | Trung bình |
| OD-REM-06 · [162](2026-12-21/16-IMPLEMENTATION-READINESS.md#vt-audit-162) | Đơn 0 đồng không cấp được vé: ai hủy, có trả voucher không? | **A** · Operator duyệt hủy, nhả ghế, khôi phục voucher một lần, có log. **B** · Giữ quyền đến hết suất rồi xử lý tay. | A | Giữ ghế, chuyển Operator; không tạo payment hay refund | Trung bình |
| OD-REM-07 · [047](2026-12-21/12-SECURITY-QUALITY-OPERATIONS.md#vt-audit-047) | RTO cho demo | **A** · 1 giờ. **B** · 2 giờ, kèm sửa NFR-014. | A. Các nguồn đã thống nhất 1 giờ. | Lập kế hoạch drill theo 1 giờ | Thấp |
| OD-REM-08 · [021](2026-12-21/02-PRODUCT-BUSINESS-REVIEW.md#vt-audit-021), [022](2026-12-21/02-PRODUCT-BUSINESS-REVIEW.md#vt-audit-022) | Mốc đầu và cách kiểm chứng giá trị tối ưu ghế | **A** · Lát cắt trình diễn sớm, chỉ đánh giá thuật toán bằng mô phỏng. **B** · Đủ các mục Must và có nghiên cứu người dùng. | A với một người làm; ghi rõ là không kết luận về sở thích người mua | Không coi ước tính là ngày giao; BO-03 chỉ đo bằng mô phỏng | Trung bình |
| OD-REM-09 · [071](2026-12-21/07-SEAT-OPTIMIZATION-REVIEW.md#vt-audit-071) | Duyệt hàm điểm `scoringVersion = 3` | Lập ADR mới để duyệt, hoặc giữ ở trạng thái dự thảo | Lập ADR khi làm PoC-04 | Đang là dự thảo; chưa đóng băng vector trọng số | Thấp |

Ngoài phạm vi tài liệu. Để đóng VT-AUDIT-043/044/046 cần một task code/CI riêng: thêm canary và mailer test cho smoke, job scan chặn publish, cùng việc phát và kiểm `iss`/`aud`/`jti`. Việc này cần người dùng cho phép sửa code.

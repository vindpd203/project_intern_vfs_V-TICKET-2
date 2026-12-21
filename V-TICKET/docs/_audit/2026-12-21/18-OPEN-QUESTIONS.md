# 18. Câu hỏi cần quyết định

[Tổng quan](00-AUDIT-SUMMARY.md) · [Đọc tiếp](19-FINAL-VERDICT.md) · [Đối chiếu](13-CONFLICT-MATRIX.md) · 21/12/2026

## Chỉ quyết định còn mở

Đây là phương án để duyệt, không đổi phạm vi đã cam kết. Cột cuối mô tả giới hạn an toàn trong thời gian chưa có quyết định. Xem mã để đọc điều khoản hiện tại.

| Nguồn | Câu hỏi Product Owner | Phương án A | Phương án B | Trong lúc chờ |
| --- | --- | --- | --- | --- |
| [VT-AUDIT-101](10-DATABASE-API-REVIEW.md#vt-audit-101) | Mốc demo có phải bán vé đứng và đơn hỗn hợp ngay không? | Giữ đầy đủ, thêm hợp đồng admission theo item, tốn migration và E2E. | Dời riêng demo nếu được duyệt, chặn cả UI và API trước thanh toán, giảm phạm vi trình diễn. | Không bán loại vé chưa thể cấp. |
| [VT-AUDIT-051](05-BUSINESS-FLOW-REVIEW.md#vt-audit-051) | Khi nào cho bán lại ghế sau quyết định hoàn? | Sau thu hồi và hoàn thành công, an toàn hơn nhưng ghế chờ lâu. | Sau thu hồi chắc chắn và cam kết hoàn không đảo ngược nếu invariant cho phép, cần quy trình chi lỗi. | Chưa nhả khi vé còn dùng được. |
| [VT-AUDIT-054](08-CONCURRENCY-FAILURE-REVIEW.md#vt-audit-054) | Có cho phép ngoại lệ giữ lại ghế cho khoản đến muộn ở Phase 4 không? | Giữ tự hoàn WF14, đơn giản nhưng khách cần mua lại. | Chỉ phục hồi nếu chưa chốt hoàn và có quyền phù hợp, phải thay đổi chính sách và kiểm tra đồng thời. | Giữ quy tắc hiện hành, không tự tái giữ song song. |
| [VT-AUDIT-041](04-ROLE-PERMISSION-MATRIX.md#vt-audit-041) | Role nào chịu trách nhiệm từng bước giá, chính sách giá, lô hoàn và quyết toán? | Đổi mẫu theo quyền hiện có, giảm thay đổi phạm vi. | Điều chỉnh quyền hẹp theo nghiệp vụ nếu cần, tăng kiểm tra SoD. | Từ chối bước không đủ quyền. |
| [VT-AUDIT-161](16-IMPLEMENTATION-READINESS.md#vt-audit-161) | Hạn bồi hoàn tính từ đâu và khách được cam kết bao lâu? | 30 phút từ PAID, ít chờ nhưng giảm cơ hội phát lại. | 60 phút từ PAID, cảnh báo sớm, cần thông báo thời gian chờ. | Không chạy hai quyết định độc lập. |
| [VT-AUDIT-162](16-IMPLEMENTATION-READINESS.md#vt-audit-162) | Khi không cấp được vé miễn phí, ai được hủy và có trả voucher không? | Duyệt hủy và hoàn quyền lợi khi đủ điều kiện, cần log. | Giữ quyền đến hết suất rồi xử lý tay, khó tái bán. | Giữ và chuyển Operator theo WF15. |
| [VT-AUDIT-047](12-SECURITY-QUALITY-OPERATIONS.md#vt-audit-047) | Demo phải khôi phục trong một hay hai giờ? | Một giờ theo NFR, tốn công diễn tập hơn. | Hai giờ nếu sửa NFR và được duyệt, gián đoạn dài. | Lập kế hoạch theo mức nghiêm hơn. |
| [VT-AUDIT-021](02-PRODUCT-BUSINESS-REVIEW.md#vt-audit-021) | Với một người, mốc đầu chấp nhận lát cắt trình diễn hay đủ Must, vào ngày nào? | Lát cắt sớm, công bố rõ giới hạn. | Đủ Must cần thêm thời gian, đo lại sau sprint đầu. | Không coi ước tính là ngày giao. |

## Chuyển đúng người xử lý

Identity và QA thống nhất phản hồi xác minh [VT-AUDIT-103](10-DATABASE-API-REVIEW.md#vt-audit-103) và [VT-AUDIT-104](10-DATABASE-API-REVIEW.md#vt-audit-104) theo yêu cầu một lần và chống lộ tài khoản. Frontend và EVT quyết định route [VT-AUDIT-111](11-UI-UX-REVIEW.md#vt-audit-111) sau khi kiểm tra liên kết đã công bố. Kiến trúc sư và chủ module chốt lock, ownership, tham số hàm điểm và mapping giá. Chỉ chuyển lại PO nếu thay đổi quyền lợi, số tiền hoặc ưu tiên nhóm ghế. Không yêu cầu PO xác nhận lại TTL 5 phút, giới hạn 6 vé hay việc thanh toán mô phỏng.

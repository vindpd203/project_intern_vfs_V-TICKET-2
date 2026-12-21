# 05 · Từ cấu hình bán vé đến đối soát

[Tổng quan](00-AUDIT-SUMMARY.md) · [Luồng](05-BUSINESS-FLOW-REVIEW.md) · [Trạng thái](06-STATE-MACHINE-REVIEW.md) · [Đồng thời](08-CONCURRENCY-FAILURE-REVIEW.md)

Đọc theo [danh mục workflow](../../07-workflows/README.md). Mỗi số WF dẫn đến các bước, nhánh lỗi, dữ liệu và event của luồng tương ứng. Đây là mô phỏng trên đặc tả. TX là transaction PostgreSQL cục bộ, kết thúc ở commit hoặc rollback. Dấu → giữa hai TX biểu thị bước sau có thể chưa xảy ra khi bước trước đã commit. Cột xử lý lỗi ghi cả đầu mối đề xuất khi cần can thiệp, không cấp thêm quyền cho đầu mối đó.

## Năm hành trình

| Luồng / WF | Khởi phát và điều kiện | Module, dữ liệu đọc → ghi và biên TX | Khi đứt chuỗi, thử lại và bù trừ | Trạng thái cuối và điều người dùng thấy |
|---|---|---|---|---|
| 01a · [WF01](../../07-workflows/wf01-account-registration.md) [WF02](../../07-workflows/wf02-organization-onboarding.md) | Guest đăng ký, Customer đã xác thực nộp hồ sơ | ACC kiểm tra định danh, TX user và yêu cầu xác thực → thông báo → TX hồ sơ tổ chức và approval → TX áp dụng quyết định, role theo tổ chức | Gửi lại xác thực có giới hạn. Admin không xung đột lợi ích xét hồ sơ, từ chối kèm lý do để nộp lại | Tổ chức ACTIVE, Organizer vào được trang quản trị |
| 01b · [WF04](../../07-workflows/wf04-venue-seat-map-design.md) [WF03](../../07-workflows/wf03-event-creation-review.md) [WF05](../../07-workflows/wf05-sales-configuration.md) | Organizer có tổ chức, Venue Manager đúng địa điểm | EVT lưu venue, MAP kiểm tra ghế và xuất bản version trong TX riêng. EVT gắn suất, hạng, quota, bảng giá PRC, phase và chính sách, nộp ACC. Sau duyệt đúng version, publish rồi scheduler mở bán và tổng hợp Event trong TX | Bản đồ lỗi thì sửa nháp. Admin từ chối thì sửa và gửi lại. Không mở nếu tồn kho chưa sẵn sàng, Organizer kiểm tra trước khi chạy lại scheduler | Suất ON_SALE, danh mục hiện giờ, giá và trạng thái bán. Mở lại còn VT-AUDIT-052 |
| 02a · [WF06](../../07-workflows/wf06-event-discovery.md) [WF07](../../07-workflows/wf07-waiting-room.md) [WF08](../../07-workflows/wf08-manual-seat-selection.md) [WF09](../../07-workflows/wf09-seat-recommendation.md) [WF10](../../07-workflows/wf10-global-seat-optimization.md) [WF11](../../07-workflows/wf11-seat-hold-release.md) | Guest xem sự kiện, Customer chọn suất đang bán, có admission nếu yêu cầu | EVT đọc công khai → WRM cấp lượt → xem snapshot, tự chọn hoặc SSA/GSO đề xuất. BKG kiểm tra lại từng ghế, TX giữ đủ nhóm, hold items, khóa giá, outbox | Gợi ý cũ thì rollback cả nhóm và chọn lại. Token hết hạn quay lại hàng. Sweeper nhả hold quá hạn, Operator xem bất thường | HELD, thấy danh sách ghế và đồng hồ theo hạn máy chủ |
| 02b · [WF12](../../07-workflows/wf12-order-voucher.md) [WF13](../../07-workflows/wf13-payment-ticket-issuance.md) | Chủ hold còn hạn xác nhận checkout | BKG đọc giá và voucher PRC, ghi đơn và item. PAY khởi tạo, BKG chuyển payment pending. Sau xác nhận mô phỏng, TX PAY ghi sổ và outbox → TX BKG đổi hold, đơn và ghế → TX TKT tạo vé từng item, OPS nhận yêu cầu gửi | Timeout tra lại trước retry. Thất bại khi còn hạn cho thử lại. Không thu tiền đơn tổng 0, vẫn phát qua sự kiện đơn PAID. Lỗi gửi chỉ gửi lại thông báo | PAID, SOLD rồi ISSUED. Khách thấy đơn đã trả trước khi vé xuất hiện trong Ví vé |
| 02c · [WF14](../../07-workflows/wf14-late-payment-after-hold-expiry.md) [WF15](../../07-workflows/wf15-paid-without-ticket.md) | Callback muộn hoặc job thấy đơn đã trả thiếu vé | PAY đọc attempt, BKG kiểm tra deadline và chủ ghế. Đã hết hạn thì tạo refund riêng. Với đơn PAID, phát lại outbox, TKT chỉ bù item thiếu | R5 kiểm tra sau 10 phút. PAY đối soát, Operator theo dõi, Accountant xử lý hoàn lỗi. Xem VT-AUDIT-054 | EXPIRED kèm hoàn tiền hoặc PAID có vé. Đơn miễn phí thiếu vé vẫn cần phát, không tạo refund giả |
| 03 · [WF19](../../07-workflows/wf19-checkin.md) [WF20](../../07-workflows/wf20-used-ticket-handling.md) | Staff được giao cổng, khách xuất trình QR | TKT kiểm tra token, phiên bản, suất, cổng, giờ và trạng thái. Xác thực đơn thuần chưa tiêu vé. TX check-in cập nhật có điều kiện và ghi checkins | Mất phản hồi thì tra lần quét. Quét lại bị từ chối, Staff xem giờ và cổng cũ, Operator xem ngoại lệ. Không tự reset vé | CHECKED_IN, máy quét báo chấp nhận hoặc lý do từ chối. Offline xem kịch bản 16 |
| 04a · [WF16](../../07-workflows/wf16-order-cancellation-refund.md) | Customer hủy đơn PENDING_PAYMENT, hold ACTIVE | TX BKG kiểm tra chủ và trạng thái, VOID item, RELEASED hold, trả ghế, nhả khóa giá, outbox → PRC trả lượt voucher | Nếu PAYMENT_PENDING trả 409 và chờ PAY. Lỗi ghi thì rollback toàn TX, lỗi consumer giao lại. Operator xem R4 | CANCELLED, ghế về bán và khách thấy đơn hủy |
| 04b · [WF16](../../07-workflows/wf16-order-cancellation-refund.md) | Chủ vé cũng là người mua, vé ISSUED, còn hạn hoàn theo policy | PAY khóa payment, tính item trừ phí và phần đã hoàn, TX tạo refund → ACC duyệt nếu vượt ngưỡng hoặc thủ công → TKT revoke → PAY chi và đảo sổ → BKG cập nhật item, đơn và ghế → OPS thông báo | Từ chối giữ vé. Nếu đã quét phải đối soát. Provider timeout tra theo refund ID trước khi retry, Accountant xử lý lỗi cuối. Thứ tự còn VT-AUDIT-051 | PARTIALLY_REFUNDED hoặc REFUNDED, ghế AVAILABLE hoặc BLOCKED theo policy. Khách thấy tiến độ và số tiền |
| 05a · [WF21](../../07-workflows/wf21-seat-map-change-after-sale.md) [WF22](../../07-workflows/wf22-bulk-reallocation.md) | Venue Manager hoặc Organizer phải đổi sơ đồ đã bán | MAP tạo version mới, EVT xác định suất, RCV khoanh vùng item, BKG chặn ghế và TKT khóa vé bị ảnh hưởng. Dry-run, giữ ghế thay thế khi nộp duyệt, gửi offer. TX xử lý theo từng phản hồi | Hash đổi thì tính lại. Bị bác nhả hold thay thế. Hết hạn theo mặc định đã duyệt. Operator xử lý offer lỗi, không ghi đè bản PUBLISHED | Khách nhận đề nghị, chấp thuận nhận vé thay thế hoặc đi luồng hoàn. Không chuyển ghế ngầm |
| 05b · [WF23](../../07-workflows/wf23-event-postpone-cancel.md) [WF24](../../07-workflows/wf24-bulk-refund.md) | Organizer hoãn hoặc hủy trước khi diễn, cần duyệt hủy nếu đã có đơn PAID | EVT dừng bán, ghi thay đổi và outbox. RCV phân loại, PAY xử lý batch theo từng refund, TKT vô hiệu vé. Đổi địa điểm ảnh hưởng vị trí phải đi qua đánh giá [WF21](../../07-workflows/wf21-seat-map-change-after-sale.md), tự động ánh xạ khác venue là UNKNOWN | Hoãn cho giữ vé hoặc hoàn. Hủy không đảo ngược, thử lại item lỗi, Accountant xử lý tồn. Operator kiểm tra hold đang thanh toán theo [WF14](../../07-workflows/wf14-late-payment-after-hold-expiry.md) | Khách nhận lịch mới hoặc xác nhận hủy và tiến độ hoàn. Chỉ archive sau khi xử lý hết tồn |

## Các nhánh sau phát hành và vận hành

| WF | Người khởi phát, điều kiện | Đọc → ghi, ranh giới | Thử lại, bù trừ và đầu mối | Kết quả hiển thị |
|---|---|---|---|---|
| [WF17](../../07-workflows/wf17-ticket-transfer.md) [WF18](../../07-workflows/wf18-ticket-gift.md) | Chủ vé đủ điều kiện chuyển/tặng | TKT đọc policy và chủ, TX khóa vé → người nhận xác nhận → TX vô hiệu vé cũ, tạo vé mới và lịch sử | Hết hạn/từ chối mở khóa. Xác nhận lặp tra kết quả. Operator tra support case | Bên nhận thấy QR mới, QR cũ không dùng được |
| [WF25](../../07-workflows/wf25-reconciliation-settlement.md) | Job hoặc Accountant khi đủ kỳ | PAY so provider, sổ và đơn, ghi từng sai lệch → duyệt settlement ACC → ghi journal | Chạy lại theo kỳ, chênh lệch chờ Accountant, TTM bù trừ có duyệt | Bảng đối soát và quyết toán |
| [WF26](../../07-workflows/wf26-anomaly-detection.md) | AIM/FAE nhận tín hiệu bất thường | Đọc lịch sử, TX ghi cảnh báo, áp dụng hạn chế qua module có quyền | Lọc cảnh báo lặp, Operator xét và gỡ hạn chế, Admin xử lý tài khoản | Cảnh báo có quyết định, khách thấy hạn chế nếu áp dụng |
| [WF27](../../07-workflows/wf27-sales-strategy-simulation.md) | Organizer/Analyst có cấu hình giả lập | TWN đọc snapshot, seed và chiến lược, ghi run trong sim | Chạy lại cùng seed, Analyst xem run lỗi, bỏ kết quả dở | Báo cáo so sánh, không đổi ghế thật |
| [WF28](../../07-workflows/wf28-load-test-failure-recovery.md) | Analyst/Operator có môi trường lab, duyệt theo loại tải | LAB tạo run, OPS thu metric, ghi kết quả riêng trong lab | Ngắt khi vượt ngưỡng, Operator khôi phục môi trường trước run mới | Trạng thái run và báo cáo phục hồi |
| [WF29](../../07-workflows/wf29-transaction-trace-complaint.md) | Khách khiếu nại, Staff tiếp nhận | TKT tạo case, TTM đọc timeline, replay cô lập, TX bù riêng sau duyệt nếu cần | Không replay vào dữ liệu thật. Operator điều tra, Accountant kiểm tra tiền, chống lặp giao dịch bù | Khách thấy phản hồi, nội bộ thấy lịch sử xử lý |
| [WF30](../../07-workflows/wf30-post-event-analysis.md) | Job sau sự kiện | Đọc kết quả bán, check-in và doanh thu, cập nhật báo cáo theo kỳ | Chạy lại khi đối soát xong, Analyst so tổng với Accountant trước xuất | Organizer xem kết quả theo tổ chức |

## Điểm đồng bộ cần chốt

Sơ đồ là phương án kiểm soát đề xuất cho hoàn từng vé, chưa phải quyết định sản phẩm.

```mermaid
flowchart TD
  A[PAY duyệt refund] --> B{TKT thu hồi đúng item thành công?}
  B -->|Đã check-in hoặc đổi chủ| C[Chặn chi và đối soát]
  B -->|Có| D[PAY chi theo refundId]
  D -->|Không rõ| E[Tra cứu trạng thái]
  E -->|Chưa chi và còn lượt| D
  E -->|Hết lượt| F[Accountant xử lý]
  E -->|Đã chi| G[BKG xác minh item và cập nhật đơn]
  D -->|Thành công| G
  G --> H{Policy cho bán lại?}
  H -->|Có| I[AVAILABLE]
  H -->|Không| J[BLOCKED]
```

<a id="vt-audit-051"></a>

### VT-AUDIT-051 — Chưa chốt điều kiện chi hoàn và trả ghế

- Severity: P0
- Category: Nhất quán nghiệp vụ
- Status: OPEN · DM-OPEN-01/02
- Affected Modules: MOD-04, 08, 09
- Source Files: [WF16 L31–39](../../07-workflows/wf16-order-cancellation-refund.md#L31) · [Domain L391–392](../../08-system-design/domain-model.md#L391)
- Evidence: WF16 nêu BR-TKT-027 trả ghế khi APPROVED và BR-BKG-029 trả khi SUCCEEDED. Bước 5 và 6 có thể do hai consumer khác nhau chạy.
- Current Behavior: Before — job chọn APPROVED, consumer revoke xử lý riêng. WF16 cấm bán trước revoke nhưng chưa chọn cơ chế đồng bộ.
- Expected Behavior: After — hoàn vé có item chỉ chi sau bằng chứng thu hồi đúng vé. Chỉ mở bán khi đã thu hồi và chi thành công.
- Root Cause: Hai mốc nghiệp vụ khác nhau cùng điều khiển tồn kho, D8 còn mở.
- Business Impact: Có thể hoàn cho vé vừa dùng, hoặc mở bán khi khách cũ chưa được hoàn.
- Technical Impact: Outbox bảo đảm giao lại, không bảo đảm consumer TKT xong trước job PAY.
- Failure Scenario: Staff quét khi refund chờ duyệt. Job chi chạy trước khi TKT phát hiện vé CHECKED_IN.
- Recommended Solution: Chốt mốc cùng PO. Xác minh lại owner và trạng thái trong TX thu hồi. PAY đợi đủ xác nhận theo refund và item, BKG kiểm tra chủ item trước khi trả ghế. Ngoại lệ chuyển đối soát và xử lý khoản phải trả bằng entry bù.
- Alternative Solution: Dùng chung TX qua port để revoke và ghi điều kiện được chi, tách lệnh gọi provider ra sau commit.
- Trade-offs: Chờ xác nhận kéo dài thời gian khóa ghế. TX chung giảm khoảng trống nhưng tăng phụ thuộc.
- Estimated Effort: 1–2 ngày đặc tả và ca kiểm thử
- Dependencies: SOD-01, INV-002/003/005, chính sách trả ghế
- Acceptance Criteria: Đảo thứ tự job, quét trước thu hồi, giao lặp và giả lập chi lỗi. Không chi cho vé đã quét, không có hai vé hợp lệ, chỉ trả đúng item một lần khi đủ điều kiện.
- Confidence Level: Cao về mâu thuẫn. Cần PO quyết định mốc.

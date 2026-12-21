# 06 · Vòng đời dữ liệu và invariant

[Tổng quan](00-AUDIT-SUMMARY.md) · [Luồng](05-BUSINESS-FLOW-REVIEW.md) · [Trạng thái](06-STATE-MACHINE-REVIEW.md) · [Đồng thời](08-CONCURRENCY-FAILURE-REVIEW.md)

Nguồn đối chiếu chính là [domain-model §2–3](../../08-system-design/domain-model.md) và các bảng chuyển trạng thái [EVT](../../06-modules/02-event-management/state-machine.md), [BKG](../../06-modules/04-booking-engine/state-machine.md), [PAY](../../06-modules/08-wallet-payment/state-machine.md), [TKT](../../06-modules/09-ticket-checkin/state-machine.md), [WRM](../../06-modules/05-virtual-waiting-room/state-machine.md), [RCV](../../06-modules/12-adaptive-recovery/state-machine.md). Bảng cô đọng các đường đi và nhánh có tác động liên module. ∅ chỉ khởi tạo. Các chuỗi mũi tên phải đi tuần tự, không cho phép bỏ bước. Tên actor chỉ có giá trị trong scope được giao.

## State Transition Table

| Entity | From | Action | To | Actor | Điều kiện | Side Effects |
|---|---|---|---|---|---|---|
| Event | ∅ | Tạo và nộp | DRAFT → PENDING_REVIEW | Organizer | Tổ chức hợp lệ, qua checklist | Khóa sửa, mở EVENT_REVIEW |
| Event | PENDING_REVIEW | Duyệt hoặc bác | APPROVED hoặc REJECTED | Admin qua ACC | Đúng subjectVersion và SoD | Lưu review. Sửa nội dung trọng yếu trước công bố quay về DRAFT |
| Event | APPROVED | Công bố, bắt đầu bán | PUBLISHED → ON_SALE | Organizer, scheduler | Checklist còn đúng, có suất bán | Ghi thời điểm công bố và trạng thái tổng hợp |
| Event | ON_SALE | Dừng hoặc đóng | SALES_PAUSED ↔ ON_SALE, hoặc SALES_CLOSED | Organizer, Operator, scheduler | Dừng có lý do, đóng theo suất | Chỉ mở lại suất bị dừng cùng lý do. D20 xem 052 |
| Event | Đã công bố, chưa diễn | Hoãn, đổi lịch | POSTPONED → PUBLISHED | Organizer | Hết suất hoãn mới công bố lại | Cập nhật hạn hoàn và thông báo |
| Event | Trước khi diễn | Hủy | CANCELLED → REFUND_PROCESSING → ARCHIVED | Organizer/Admin, job | Duyệt nếu có đơn PAID, giải quyết hết refund | Hủy suất, không có đơn đã trả thì bỏ bước hoàn |
| Event | ON_SALE, SALES_PAUSED, SALES_CLOSED | Bắt đầu và kết thúc | IN_PROGRESS → COMPLETED → ARCHIVED | Job, Organizer | Suất đầu bắt đầu, sau đó tất cả kết thúc hoặc hủy, đủ điều kiện lưu | Ngừng khám phá khi lưu |
| Event Session = Performance | ∅ | Lập lịch, mở đợt | SCHEDULED → ON_SALE ↔ SALES_PAUSED | Organizer, job | Đúng lịch, version và điều kiện bán | Mở tồn kho và cập nhật Event cùng TX cho trạng thái bán |
| Performance | ON_SALE, SALES_PAUSED | Đóng và diễn | SALES_CLOSED → IN_PROGRESS → COMPLETED | Job | Đến thời điểm tương ứng, có thể vào IN_PROGRESS trực tiếp khi đang bán | Cập nhật tổng hợp. Hết ghế là thuộc tính dẫn xuất |
| Performance | Trước IN_PROGRESS | Hoãn hoặc hủy | POSTPONED → SCHEDULED hoặc CANCELLED | Organizer/EVT | Phê duyệt theo chính sách | Khởi động xử lý vé bị ảnh hưởng |
| Seat = performance_seat | AVAILABLE | Giữ nhóm, trả tiền | HELD → PAYMENT_PENDING → SOLD | BKG theo Customer và PAY | Đủ cả nhóm, đúng hold, trong hạn, đúng số tiền | Gắn hold rồi item. Đơn miễn phí đi HELD → SOLD |
| Seat | HELD, PAYMENT_PENDING | Bỏ, thất bại, hết hạn | AVAILABLE hoặc về HELD khi trả thất bại còn TTL | BKG | Đúng hold, xác nhận trạng thái PAY nếu đang thanh toán | Xóa liên kết khi trả ghế, tăng version |
| Seat | AVAILABLE | Chặn, bảo trì, dành riêng | BLOCKED, MAINTENANCE, RESERVED | BKG theo người quản lý có quyền | Ghế trống, có lý do | Bỏ ràng buộc về AVAILABLE, vé mời RESERVED → SOLD |
| Seat | SOLD | Hoàn hoặc phong tỏa | AVAILABLE hoặc BLOCKED | BKG theo PAY/RCV | Theo policy hoặc sự cố | Nếu bác sự cố và vé hợp lệ thì BLOCKED → SOLD. Xem 051 |
| Seat | AVAILABLE | Giữ thay thế | RECOVERY_HOLD → SOLD hoặc AVAILABLE | BKG theo RCV | Offer được nhận hoặc bị từ chối/hết hạn | Tạo item thay thế hoặc nhả giữ |
| Seat Hold | ∅ | Giữ và bắt đầu thanh toán | ACTIVE → PAYMENT_PENDING | Customer qua BKG/PAY | Đủ quota, chưa hết TTL | Ghế chuyển cùng hold |
| Seat Hold | ACTIVE | Bỏ, quá hạn hoặc chuyển trực tiếp | RELEASED, EXPIRED, CONVERTED | Customer, job, BKG | Chuyển trực tiếp khi tổng 0 hoặc recovery đã chấp thuận | Nhả hoặc bán cả nhóm |
| Seat Hold | PAYMENT_PENDING | Xử lý kết quả | CONVERTED, ACTIVE hoặc EXPIRED | Consumer, sweeper | succeeded_at trong hạn và đúng tiền, hoặc thất bại còn TTL, hoặc hết hạn đã xác minh | Cập nhật ghế và đơn tương ứng |
| Booking | ∅ | Theo dõi đặt vé | Hold → Order → Ticket | BKG, PAY, TKT | Theo khóa hold, đơn, item | Không có aggregate Booking độc lập cần nhân đôi status. affected_bookings là tiến trình RCV |
| Order | ∅ | Checkout | PENDING_PAYMENT → PAID | Customer, BKG | Một suất, tính lại giá, thành công hoặc tổng 0 | CONFIRMED item, phát booking.order.paid |
| Order | PENDING_PAYMENT | Hủy hoặc hết hạn | CANCELLED hoặc EXPIRED | Chủ đơn, job | Hủy chỉ khi hold ACTIVE, hết hạn theo hold | VOID item, nhả voucher |
| Order | PAID | Hoàn | PARTIALLY_REFUNDED → REFUNDED hoặc REFUNDED ngay | BKG theo PAY | Đếm item đã hoàn, không chỉ so tiền sau phí | Trả hoặc giữ lại ghế theo policy |
| Payment | ∅ | Tạo và kết thúc | PENDING → SUCCEEDED, FAILED hoặc CANCELLED | PAY, provider mô phỏng | Khóa theo đơn, kiểm tra reference, hủy cần xác nhận chưa thu | Ghi sổ khi thu, giải phóng khoản giữ nếu hủy. Refund là đối tượng khác |
| Ticket | ∅ | Phát, khóa, mở | ISSUED ↔ LOCKED | TKT | Item đủ điều kiện, đúng lý do khóa | Một chủ hiện tại, không quét khi khóa |
| Ticket | ISSUED, LOCKED | Thay hoặc thu hồi | VOIDED hoặc REVOKED | TKT | Đổi chủ/cấp lại hoặc hoàn/hủy | VOIDED có vé thay thế, REVOKED không có |
| Ticket | ISSUED | Vào cổng | CHECKED_IN | Staff | Token hợp lệ, đúng cổng và cửa sổ giờ | Một lượt ACCEPTED |
| Refund | ∅ | Gửi và duyệt | REQUESTED → PENDING_APPROVAL → APPROVED hoặc REJECTED | Chủ vé, PAY, Accountant qua ACC | Đúng policy và hạn mức, SoD. Tự duyệt bỏ bước chờ | Khi duyệt ghi nghĩa vụ hoàn, yêu cầu revoke |
| Refund | APPROVED | Chi | PROCESSING → SUCCEEDED hoặc FAILED | PAY | Khóa theo refund, điều kiện 051 cần chốt | Đảo sổ khi thành công, FAILED có thể về PROCESSING |
| Check-in | ∅ | Validate hoặc check-in | VALID, ACCEPTED hoặc REJECTED_* | Staff qua TKT | Phân biệt action, kiểm tra vé tại thời điểm ghi | Mỗi lần quét có kết quả riêng, VALID không tự chuyển thành ACCEPTED |
| Waiting List | ∅ | Xếp hàng mở bán | WAITING → ADMITTED → USED | Khách, WRM, BKG | Room nhận khách, đủ quota, hold.created cùng entry | Cấp số, token, ghi first_used_at. Danh sách chờ vé trả lại ngoài luồng này |
| Queue Entry | WAITING, ADMITTED | Bỏ lượt, rời, hết hạn, từ chối | SKIPPED, ABANDONED, EXPIRED, REJECTED | WRM, khách | Theo heartbeat, TTL, số lần gọi lại và policy | SKIPPED → WAITING giữ thứ tự nếu kịp recall, quá hạn → ABANDONED |

## Kiểm tra đường cấm và phục hồi

Mốc kết thúc áp dụng cho bản ghi, không cấm giao dịch bù trừ độc lập. Chứng cứ cần kiểm tra khi chạy test gồm event/audit theo [INV-013](../../03-business-analysis/business-invariants.md) và bản ghi nghiệp vụ bên dưới. Đây là tiêu chí kiểm tra, chưa có bằng chứng runtime.

| Đối tượng | Kết thúc và chuyển sai cần chặn | Timeout, retry, phục hồi | Dấu vết kiểm tra |
|---|---|---|---|
| Event | ARCHIVED không sửa, IN_PROGRESS không hủy trực tiếp | Job archive sau thời hạn cấu hình, kiểm version khi chạy lại, sự cố qua RCV | event_reviews, catalog.event.* |
| Performance | COMPLETED/CANCELLED không mở lại | Theo starts_at và đợt, job chạy lại kiểm trạng thái | catalog.performance.*, version |
| Seat | SOLD không phải terminal tuyệt đối, cấm SOLD → HELD | Không tự hết hạn ghế bán, sửa lệch R4/R7 theo hold | seat.status_changed, version |
| Hold | Không hồi sinh EXPIRED, RELEASED, CONVERTED | TTL đề xuất 300 s, grace 120 s, R8 cảnh báo thay vì tự nhả recovery | hold_id, end_reason |
| Booking | Không tự tạo trạng thái song song | Theo từng bước, R1–R8 | correlationId và item |
| Order | CANCELLED, EXPIRED, REFUNDED không về PAID | Deadline theo hold, R1 bù chuyển đổi, R2 hoàn muộn | order_items, outbox |
| Payment | Không đổi FAILED/CANCELLED sang SUCCEEDED | Hết hạn yêu cầu tra provider, lệch kết quả vào đối soát, thử mới bằng attempt phù hợp | attempts, provider_reference, journal |
| Ticket | CHECKED_IN, VOIDED, REVOKED không quét lại | R5 sau 10 phút, phát bù item thiếu, không tái sử dụng token cũ | ownerships, revoke_reason |
| Refund | SUCCEEDED, REJECTED không chi lại | Lỗi tạm tra kết quả trước retry, hết lượt chuyển Accountant | refund_id, postings, approval |
| Check-in | Không sửa kết quả cũ hoặc chấp nhận hai lần | Online kiểm tại DB, offline mở rộng đồng bộ sau, BR-TKT-022 thừa nhận rủi ro qua cổng | action, result, cổng, giờ |
| Queue | USED, ABANDONED, EXPIRED, REJECTED không recall | Hạn token và recall_deadline, join lặp dùng entry hiệu lực | queue_number, recall_count |

## Invariant và bằng chứng cần thu

| Phạm vi | Đã ghi trong [danh sách INV](../../03-business-analysis/business-invariants.md) | Cần chứng minh hoặc xác nhận |
|---|---|---|
| Tồn kho | 001, 009, 014, một chủ giữ hoặc đơn, quota và một suất | Đếm cả recovery, ghế đứng và item còn hiệu lực của đơn hoàn một phần khi tranh chấp |
| Vé | 002, 006, 007, 011, duy nhất theo ghế và item, một chủ, đồng ý đổi, một lượt vào | Khi đang phát cho phép thiếu tạm, sau WF15 cần đủ. Re-entry chưa hỗ trợ Phase 2, không suy rộng online sang hai cổng offline |
| Thu tiền | 003, 004, 010, 015, bút toán cân, tối đa một thành công, tính giá máy chủ, ví không âm | Unique payment chưa chứng minh consumer không ghi doanh thu lặp. So journal theo reference sau redelivery và xác nhận đơn 0 không có payment |
| Hoàn | 005 giới hạn tổng, BR-PAY-018 giới hạn item | Test cả khoản đang duyệt và phí không hoàn. Điều kiện đồng bộ vé và tiền chờ 051, 054 |
| Bất biến dữ liệu | 008, 012, 013, version xuất bản bất biến, sim/lab tách biệt, log append-only | Kiểm quyền ghi chéo và cập nhật trực tiếp bằng role vận hành, bù bằng entry mới |


<a id="vt-audit-052"></a>

### VT-AUDIT-052 — Event có hai định nghĩa đóng bán

- Severity: P1
- Category: Mâu thuẫn trạng thái
- Status: OPEN
- Affected Modules: MOD-02
- Source Files: [Domain L116–117](../../08-system-design/domain-model.md#L116) và [EVT L75–87](../../06-modules/02-event-management/state-machine.md#L75)
- Evidence: D20 cho phép SALES_CLOSED → ON_SALE. MOD-02 liệt kê chính cạnh này trong nhóm cấm và tính cả suất có đợt tương lai khi xét đóng.
- Current Behavior: Before — cùng lịch có thể giữ ON_SALE ở khoảng nghỉ hoặc đóng rồi từ chối mở lại.
- Expected Behavior: After — Event đóng khi không suất nào đang bán hoặc tạm dừng, mở lại khi một suất hợp lệ bắt đầu bán.
- Root Cause: Hai định nghĩa tổng hợp Event khác nhau.
- Business Impact: Khách có thể thấy trạng thái mở khi không mua được hoặc bỏ lỡ đợt sau.
- Technical Impact: Guard scheduler và bảng chuyển cho kết quả khác D20.
- Failure Scenario: Suất A hết bán hôm nay, suất B SCHEDULED mở ngày mai, cả hai chưa diễn.
- Recommended Solution: Theo D20, sửa guard BR-EVT-014/031, sơ đồ và test Event. Giữ độc lập quy tắc BETWEEN_PHASES của một suất.
- Alternative Solution: Nếu chọn đóng vĩnh viễn thì sửa D20 và quy định trạng thái hiển thị giữa hai suất.
- Trade-offs: Theo D20 cần thêm cạnh Event nhưng giữ đúng nghĩa đang bán.
- Estimated Effort: 0,5–1 ngày tài liệu
- Dependencies: Scheduler, catalog và kiểm thử trạng thái
- Acceptance Criteria: A đóng, Event SALES_CLOSED. B mở, Event ON_SALE đúng một lần kể cả job lặp. Không mở lại Performance A.
- Confidence Level: Cao

<a id="vt-audit-053"></a>

### VT-AUDIT-053 — Mã từ chối quét trùng không cùng từ điển

- Severity: P2
- Category: Hợp đồng dữ liệu
- Status: OPEN
- Affected Modules: MOD-09
- Source Files: [Concurrency L115–117](../../08-system-design/concurrency-strategy.md#L115) · [Constraints L141](../../09-database/constraints.md#L141) · [TKT L88](../../06-modules/09-ticket-checkin/data-model.md#L88)
- Evidence: Tài liệu chung ghi DUPLICATE và DUPLICATE_OFFLINE, danh mục result dùng REJECTED_ALREADY_CHECKED_IN và REJECTED_DUPLICATE_OFFLINE.
- Current Behavior: Before — bên thua ghi DUPLICATE.
- Expected Behavior: After — bên thua online ghi REJECTED_ALREADY_CHECKED_IN, nhập trùng offline ghi REJECTED_DUPLICATE_OFFLINE.
- Root Cause: Tên tắt ở chiến lược chung chưa khớp mã module.
- Business Impact: Staff có thể nhận sai hướng dẫn khi khách đã qua cổng.
- Technical Impact: Báo cáo đếm theo enum có thể bỏ sót lượt từ chối.
- Failure Scenario: Hai cổng cùng quét, một máy nhận mã ngoài tập kết quả được mô tả.
- Recommended Solution: Dùng enum TKT ở cả hai ví dụ và test hợp đồng.
- Alternative Solution: Giữ alias nội bộ và ánh xạ tại biên nếu có dữ liệu cũ.
- Trade-offs: Một bộ mã đơn giản hơn, alias tăng chi phí test.
- Estimated Effort: 0,25 ngày tài liệu
- Dependencies: BR-TKT-004/022, INV-006
- Acceptance Criteria: Hai quét online có một ACCEPTED và một REJECTED_ALREADY_CHECKED_IN. Đồng bộ trùng dùng mã offline tương ứng.
- Confidence Level: Cao

# 08 · Tranh chấp và phục hồi sau lỗi

[Tổng quan](00-AUDIT-SUMMARY.md) · [Luồng](05-BUSINESS-FLOW-REVIEW.md) · [Trạng thái](06-STATE-MACHINE-REVIEW.md) · [Đồng thời](08-CONCURRENCY-FAILURE-REVIEW.md)

Phân tích lịch xen kẽ giả định, chưa chạy load test hoặc fault injection. Mã C tham chiếu [concurrency-strategy](../../08-system-design/concurrency-strategy.md), R tham chiếu [BKG §8](../../06-modules/04-booking-engine/technical-design.md#L157). Đối chiếu [BKG](../../06-modules/04-booking-engine/business-rules.md), [PAY](../../06-modules/08-wallet-payment/business-rules.md), [trạng thái PAY](../../06-modules/08-wallet-payment/state-machine.md), [TKT](../../06-modules/09-ticket-checkin/business-rules.md), [ràng buộc DB](../../09-database/constraints.md), [tính nhất quán](../../08-system-design/consistency-strategy.md) và [các bước WF01–30](05-BUSINESS-FLOW-REVIEW.md). Cột Gap phân biệt thiếu quyết định với kiểm thử cần chạy. Risk là hậu quả giả định nếu cơ chế thất bại.

## 23 lịch xen kẽ

| Scenario | Expected Behavior | Current Specification | Gap | Risk | Recommendation |
|---|---|---|---|---|---|
| 01 · A, B cùng ghế | Một thắng khi cả hai hợp lệ và DB hoạt động | C1, cập nhật có điều kiện, INV-001 | Cần đo tranh chấp | Bán trùng hoặc cạn pool | Đồng bộ thời điểm ghi, kiểm một hold hiệu lực, bên thua 409 |
| 02 · A giữ 1–3, B giữ 3–5 | Một nhóm đủ, nhóm kia trắng | C2, khóa theo ID, kiểm số dòng | Kiểm cả thứ tự đầu vào đảo | Giữ nhóm dở | Buộc rollback sau hai dòng, đếm cả hold_items và khóa giá |
| 03 · Hai tab cùng user | Thấy cùng hold theo scope | BR-BKG-019, WRM dùng lại entry | Cần thử hai khóa yêu cầu khác nhau | Vượt quota | Gửi đồng thời trước khi tab nhận WS, đọc lại hold và quota |
| 04 · Bấm thanh toán lặp | Một khoản thu và một lần ghi doanh thu | C3, BR-PAY-035, INV-004 | Test cả cùng key, đổi key và đổi payload | Trừ ví hai lần | Đếm payment và journal, từ chối tái dùng key sai nội dung |
| 05 · TTL qua khi đang trả | Chỉ bắt đầu khi hợp lệ, đã bắt đầu thì có grace | C4, H3/H5, BKG §7 lấy succeeded_at | 055, chờ khóa trước khi bắt đầu | Chấp nhận hold quá hạn | Thử trước, bằng và sau expires_at, lặp tại deadline thanh toán |
| 06 · Đã thu, ghế thuộc người khác | Không lấy lại ghế, hoàn đủ | WF14, R2 và BR-PAY-010 | 054, cần tách khỏi sự cố thiếu vé | Khách sau mất ghế | Gán ghế cho B rồi phát lại callback A, kiểm chủ ghế và refund |
| 07 · Callback tới muộn | Xét giờ thu và trạng thái thực tế | BKG §7 hỏi PAY trước expire, WF14 nếu đã hết | 054 khi ghế còn trống | Vừa trả vé vừa hoàn | Hoãn giao event qua sweeper, thử hai giá trị succeeded_at |
| 08 · Callback lặp | Không lặp side effect | BR-PAY-055 unique provider và event_id, WF14 dedupe reference | Test cùng reference khác event_id | Ghi sổ kép | Crash sau lưu webhook trước xử lý, retry nội bộ, so journal và outbox |
| 09 · Callback đảo thứ tự | Không hạ SUCCEEDED, không tự hồi sinh CANCELLED | PAY §1 cấm đổi terminal, PROVIDER_STATUS_MISMATCH | Cần thử cả hai chiều | Giao vé sai hoặc bỏ thu | Phát FAILED rồi SUCCEEDED và ngược lại, tra provider, chuyển đối soát nếu lệch |
| 10 · Đã trả chưa có vé | Giữ SOLD, chỉ phát item thiếu hoặc bồi hoàn | WF15, R5, BR-PAY-036 | 054, tách khỏi đơn EXPIRED | Hoàn và phát cùng lúc | Dừng TKT sau item đầu, chạy lại, thử đơn 0 và refund đã duyệt |
| 11 · Có vé, gửi email lỗi | Vé vẫn tra được | WF13, thông báo sau phát | Test riêng OPS | Gửi trùng hoặc phát vé lần hai | Từ chối delivery, retry thông báo và so ticket ID trước sau |
| 12 · Server restart khi giữ | Trước commit rollback, sau commit giữ đến TTL | C3, BKG §6, R4/R6 | Kiểm WS khi epoch đổi | Ghế ma trên UI | Restart hai phía commit, gọi lại cùng key, tải snapshot mới |
| 13 · Mất kết nối DB | Không bán từ cache, chưa biết commit phải tra lại | C1/C3 và outbox | Cần phân biệt rollback với mất ACK | Ghi lặp | Ngắt kết nối khi COMMIT, tra key khi DB phục hồi trước thử lại |
| 14 · Cache báo AVAILABLE sai | DB quyết định | C1, BKG version và snapshot | Cần đo độ trễ cập nhật | Khách chọn ghế đã bán | Cố tình bỏ delta, thử hold phải thất bại rồi đồng bộ lại |
| 15 · Job chạy hai lần | Một lần thay đổi hiệu lực | R1–R8, C4 guard trạng thái | Test hai worker song song | Nhả nhầm ghế mới | Chạy hai sweeper trước và sau tái giữ, kiểm hold_id |
| 16 · Hai Staff cùng vé | Online đúng một ACCEPTED | C6, BR-TKT-004/022 | 053. Offline không bảo đảm ngăn vào trùng vật lý | Hai người qua cổng | Hai máy online kiểm mã từ chối. Offline tắt mặc định, thử sync và alert riêng |
| 17 · Hoàn lỗi giữa chừng | Không chi lặp, không bán trước thu hồi | WF16, WF24, INV-005 | 051 | Vé còn dùng được sau hoàn | Mất ACK provider, tra theo refund ID, chỉ chạy lại mục chưa xong |
| 18 · Hủy khi đang bán | Ngừng giữ mới, phân loại đơn đang trả và đã trả | WF23/24, BR-EVT-017/018 | Kiểm cửa sổ trước consumer | Bỏ sót hoàn | Cho cancel commit giữa đọc suất và ghi hold, kiểm lại điều kiện bán và đối soát đơn phát sinh |
| 19 · Đổi sơ đồ sau bán | Bản cũ bất biến, đổi ghế có căn cứ | WF21/22, INV-008/011 | Test stale dry-run | Vé trỏ ghế mất | Đổi hash sau mô phỏng, buộc tính lại, kiểm hold thay thế khi từ chối |
| 20 · Mất mạng sau trả | Khách vào lại thấy đúng đơn | WF13/15, API-BKG-010, C3 | Test mất response trước vé | Bấm trả lần nữa | Poll cùng orderId, đối chiếu trạng thái và không khởi tạo khoản thu mới |
| 21 · Hàng nghìn lượt mở bán | Điều tiết theo năng lực, không oversell | WF07, C1, K1/K2 BKG | Chưa có số đo ở đây | Pool chờ, timeout dây chuyền | Tách tải đọc, admit, ghi ghế nóng, đo p95/p99 và đếm vi phạm sau tải |
| 22 · Hủy và trả cùng lúc | Chỉ một đường thắng | WF16 A cấm hủy PAYMENT_PENDING, C4 | Thử cả hai thứ tự | Vừa nhả vừa bán | Khóa order rồi hold, cho bên còn lại đọc lại, nếu đã thu sau hủy đi WF14 |
| 23 · Khôi phục lệch đơn | Đối soát trước khi tự sửa | R1–R8, WF25/29, giao dịch bù | Cần diễn tập restore | Sửa sai chủ hoặc ghi đè sổ | Replay trên bản cô lập, chạy đối soát hai lần, lần hai không sinh bút toán mới, vi phạm invariant chuyển xử lý có duyệt |

## Chọn cơ chế tối thiểu

| Kỹ thuật | Mức cần và vị trí | Giới hạn hoặc chi phí |
|---|---|---|
| Database Transaction | Bắt buộc với nhóm ghế, chuyển đơn và ghi sổ cục bộ | Không giữ TX khi chờ provider |
| Unique Constraint | Cần cho hold item hiệu lực, payment thành công, vé và check-in | Không chứng minh đủ item hoặc tổng hoàn |
| Optimistic Locking | Phù hợp sửa cấu hình, kiểm version snapshot | Retry liên tục khi ghế nóng làm tăng tải |
| Pessimistic Locking | Chọn lọc theo dòng, thứ tự cố định cho nhóm ghế, ví và hạn mức hoàn | Đo chờ khóa so với SKIP LOCKED có thể từ chối nhầm khi đối thủ rollback |
| Idempotency | Key và hash cho API, khóa nghiệp vụ cho consumer, reference cho provider | Hai key khác nhau vẫn cần guard DB |
| Seat Hold TTL | Hạn DB, grace có điều kiện, sweeper kèm kiểm lúc ghi | Tách RECOVERY, không tự nhả theo TTL khách |
| Retry Policy | Hữu hạn, lỗi tạm, tra trạng thái khi chưa biết kết quả | WF14 đề xuất 1/2/4/8/16 phút cho hoàn muộn, không áp dụng chung |
| Timeout Policy | Giới hạn khóa và statement, tách khỏi deadline nghiệp vụ | Timeout không chứng minh provider chưa chi |
| Compensation | Hoàn muộn và entry đảo sau commit | Giữ lịch sử và phê duyệt theo loại giao dịch |
| Reconciliation | R1–R8 và đối soát PAY bắt sai lệch liên module | Không tự sửa xung đột chủ ghế |
| Transactional Outbox | Ghi cùng TX nguồn, consumer chống lặp | Giao ít nhất một lần, không tự đồng bộ hai consumer |
| Queue | WRM khi quá tải, có thể dùng relay DB cho công việc nền | Chưa cần broker riêng chỉ để khóa ghế |
| Distributed Lock | Chưa cần cho quyền sở hữu ghế khi PostgreSQL quyết định | Thêm lease và đường lỗi, vẫn cần điều kiện ghi DB |

## Phân luồng kết quả thu tiền đề xuất

```mermaid
flowchart TD
  A[Callback đã xác minh hoặc đối soát] --> B{Đơn và hold sau khi khóa}
  B -->|Đã hết hạn hoặc hủy| C[Hoàn muộn đúng một lần]
  B -->|Đang chờ| D{Thu đúng hạn và khớp tiền?}
  D -->|Đúng| E[Chuyển đơn PAID và ghế SOLD]
  D -->|Quá hạn| C
  D -->|Lệch tiền| F[Đối soát]
  B -->|Đã PAID cùng payment| G{Item còn thiếu vé?}
  E --> G
  G -->|Không| H[Không phát thêm]
  G -->|Có| I{Đã duyệt hoàn item?}
  I -->|Có| J[Chặn cấp lại và kiểm tra thu hồi]
  I -->|Chưa| K[Phát bù theo item và kiểm lại trước commit]
```


<a id="vt-audit-054"></a>

### VT-AUDIT-054 — Khoản thu muộn có thể đi cả nhánh hoàn lẫn tái giữ

- Severity: P0
- Category: Xung đột quy trình phục hồi
- Status: OPEN · OD-PAY-8
- Affected Modules: MOD-04, 08, 09, 12
- Source Files: [WF14 L95,144](../../07-workflows/wf14-late-payment-after-hold-expiry.md#L144) · [PAY L29](../../06-modules/08-wallet-payment/business-rules.md#L29) · [RCV L45](../../06-modules/12-adaptive-recovery/business-rules.md#L45)
- Evidence: WF14 nêu đối soát tự hoàn và phát payment.payment.orphaned. BR-RCV-036 cho giữ ghế AVAILABLE để hoàn tất, đồng thời cấm cả vé và hoàn toàn phần.
- Current Behavior: Before — BR-PAY-010 hoàn ngay đơn hết hạn, Phase 4 có thể hiểu cùng tín hiệu là yêu cầu khôi phục ghế.
- Expected Behavior: After — EXPIRED/CANCELLED chỉ hoàn muộn, PAID thiếu vé xử lý riêng theo item với một quyết định cuối.
- Root Cause: Ý nghĩa orphaned chưa thống nhất giữa hai giai đoạn.
- Business Impact: Có thể bồi hoàn trong lúc cấp quyền vào cửa.
- Technical Impact: Dedupe theo paymentId trong từng module không loại trừ hai hành động khác nhau.
- Failure Scenario: BKG bỏ lỡ callback, đối soát sau 15 phút, RCV thấy ghế trống khi refund đang xử lý.
- Recommended Solution: Giữ mặc định WF14, phân biệt nguyên nhân và kiểm tra quyết định PAY trước hành động RCV. Chặn phát khi hoàn đã duyệt, kiểm lại tại lúc ghi.
- Alternative Solution: Nếu PO chọn tái giữ, quy định nhánh độc quyền trước khi duyệt hoàn, tạo đơn mới và kiểm tra công bằng.
- Trade-offs: Hoàn mặc định đơn giản, khách phải đặt lại. Tái giữ cần quyết định thêm về hàng đợi.
- Estimated Effort: 1–2 ngày đặc tả và test
- Dependencies: BR-PAY-010/036, BR-RCV-036, WF15
- Acceptance Criteria: Giao lặp và đảo thứ tự orphaned với refund. Đơn hết hạn có một refund và không phát vé, đơn PAID thiếu vé không hoàn cùng item đã phục hồi, ghế của người khác bất biến.
- Confidence Level: Cao về khác biệt thiết kế giữa các phase

<a id="vt-audit-055"></a>

### VT-AUDIT-055 — Mốc kiểm hạn khi chờ khóa chưa rõ

- Severity: P1
- Category: Điều kiện thời gian
- Status: NEEDS CLARIFICATION
- Affected Modules: MOD-04, 08
- Source Files: [C4 L98](../../08-system-design/concurrency-strategy.md#L98) · [BKG L113](../../06-modules/04-booking-engine/technical-design.md#L113) · [PostgreSQL §9.9.5](https://www.postgresql.org/docs/current/functions-datetime.html#FUNCTIONS-DATETIME-CURRENT)
- Evidence: Guard expires_at > now() dùng thời điểm bắt đầu transaction PostgreSQL, không tiến theo thời gian chờ khóa.
- Current Behavior: Before — TX bắt đầu khi còn hạn có thể qua điều kiện dù lúc lấy được khóa đã quá hạn.
- Expected Behavior: After — chỉ rõ mốc chấp nhận bắt đầu thanh toán, tách với succeeded_at của giao dịch đã bắt đầu.
- Root Cause: Chọn đồng hồ DB nhưng chưa phân biệt thời điểm mở TX với thời điểm quyết định sau khóa.
- Business Impact: Hai khách có thể thấy thời gian giữ khác chính sách công bố.
- Technical Impact: Kết quả phụ thuộc thời điểm mở TX so với lúc sweeper xử lý.
- Failure Scenario: TX bắt đầu trước hạn 100 ms, chờ một khóa 300 ms, dòng vẫn ACTIVE khi khóa được nhả.
- Recommended Solution: Đề xuất khóa theo thứ tự BKG, lấy clock_timestamp() một lần sau khóa rồi so sánh ngay trước chuyển trạng thái. Tại đúng hạn từ chối khởi tạo.
- Alternative Solution: Nếu ưu tiên thời điểm mở TX, ghi rõ quy tắc đó và giới hạn thời gian chờ.
- Trade-offs: Kiểm sau khóa bám sát đồng hồ khách nhưng có thể từ chối yêu cầu gửi sát hạn.
- Estimated Effort: 0,5 ngày đặc tả và lịch test
- Dependencies: Chính sách TTL, C4, H3/H5
- Acceptance Criteria: Hai session giữ khóa qua hạn mà không sửa trạng thái. Với phương án đề xuất, bên chờ nhận BKG_HOLD_EXPIRED, không có khoản thu mới. Kiểm riêng giao dịch đang trong grace.
- Confidence Level: Cao về ngữ nghĩa DB, trung bình về chính sách mong muốn

# User Stories — MOD-12 Adaptive Recovery Engine (RCV)

> Epic: **EP-RCV — Xử lý sự cố và tái phân bổ chỗ ngồi thích ứng** (bản trước: phục hồi khi đóng khu vực ghế; đặc tả v2 mở rộng 11 loại sự cố). Toàn bộ story thuộc **Phase 4**. Danh mục toàn hệ thống: [user-story-catalog.md](../../04-requirements/user-story-catalog.md).
> DoD chung (áp dụng mọi story): code review đạt, unit + integration test của TC liên quan pass, audit log kiểm chứng, tài liệu API cập nhật, không vi phạm INV-011/INV-002/INV-005, xem [definition-of-done.md](../../17-planning/definition-of-done.md).

| US | As a | I want | So that | Diễn giải | Feature | Priority | Dependencies | AC |
|---|---|---|---|---|---|---|---|---|
| US-RCV-001 | Operator | báo cáo và xác nhận sự cố đóng khu vực trên sơ đồ ghế | ghế hỏng ngừng bán ngay và quy trình phục hồi bắt đầu | Operator chọn section, xác nhận, hệ thống phong tỏa | FEAT-RCV-001 | Phase 4 | BKG block, TKT lock | AC-RCV-001, AC-RCV-002 |
| US-RCV-002 | Venue Manager / Staff | báo cáo nhanh sự cố từ hiện trường bằng điện thoại | Operator biết sớm mà không cần gọi điện | Chỉ tạo `REPORTED`, không phong tỏa | FEAT-RCV-001 | Phase 4 | ACC scope | AC-RCV-001, AC-RCV-003 |
| US-RCV-003 | Operator | xem số ghế, vé, đơn, nhóm, giá trị bị ảnh hưởng và cung ghế thay thế | biết quy mô trước khi lập phương án | Bảng chỉ số + overlay sơ đồ | FEAT-RCV-002 | Phase 4 | BKG, TKT | AC-RCV-004 |
| US-RCV-004 | Operator | xem danh sách khách bị ảnh hưởng với thông tin đã che | liên hệ đúng người mà không lộ PII | Gom theo đơn + chủ vé hiện tại | FEAT-RCV-003 | Phase 4 | ACC, TKT | AC-RCV-005 |
| US-RCV-005 | Operator | xem ghế thay thế ứng viên của từng nhóm | kiểm chứng đề xuất của thuật toán | Top-K khối ghế theo điểm | FEAT-RCV-004 | Phase 4 | MAP, SSA | AC-RCV-006 |
| US-RCV-006 | Operator | chạy tái phân bổ tự động cho hàng nghìn ghế trong thời gian giới hạn | không phải xếp ghế thủ công | Solver + fallback greedy | FEAT-RCV-005 | Phase 4 | Thư viện allocation | AC-RCV-007, AC-RCV-008, AC-RCV-029 |
| US-RCV-007 | Customer đi nhóm | được xếp ghế mới cạnh nhau | cả nhóm vẫn ngồi cùng | Không tách nhóm khi không được đồng ý | FEAT-RCV-006 | Phase 4 | — | AC-RCV-009 |
| US-RCV-008 | Customer | được đề xuất ghế hạng cao hơn không mất thêm tiền | tôi hài lòng dù gặp sự cố | Nâng tối đa 1 bậc, miễn phí | FEAT-RCV-007 | Phase 4 | EVT tier rank | AC-RCV-010 |
| US-RCV-009 | Customer | được hoàn phần chênh lệch nếu bị xếp hạng thấp hơn | tôi không bị thiệt | Tính theo giá thời điểm mua | FEAT-RCV-008 | Phase 4 | PRC/EVT giá | AC-RCV-011 |
| US-RCV-010 | Accountant | thấy chi phí bồi hoàn chi tiết của từng phương án | kiểm soát ngân sách sự cố | Breakdown + cờ vượt ngưỡng | FEAT-RCV-009 | Phase 4 | PAY | AC-RCV-012 |
| US-RCV-011 | Operator | tạo nhiều phương án theo 5 chiến lược cùng lúc | có lựa chọn cho người duyệt | 1 option / chiến lược, tất định theo seed | FEAT-RCV-010 | Phase 4 | — | AC-RCV-013 |
| US-RCV-012 | Operator | so sánh các phương án và dry-run trước khi trình | chắc chắn phương án khả thi trên tồn kho thật | Dry-run nội bộ (Phase 4), qua MOD-19 từ Phase 5 | FEAT-RCV-011 | Phase 4 | TWN | AC-RCV-014, AC-RCV-015 |
| US-RCV-013 | Organizer | duyệt hoặc từ chối phương án cho sự kiện của tôi | quyết định nghiệp vụ thuộc về ban tổ chức | Không duyệt plan do chính mình tạo | FEAT-RCV-012 | Phase 4 | ACC | AC-RCV-016, AC-RCV-018, AC-RCV-030 |
| US-RCV-014 | Accountant | duyệt phần tài chính khi chi phí vượt ngưỡng | chi tiêu lớn có kiểm soát | Plan chỉ APPROVED khi đủ duyệt | FEAT-RCV-012 | Phase 4 | — | AC-RCV-017 |
| US-RCV-015 | Customer | nhận thông báo rõ ràng về sự cố, ghế mới, hạn và hành động mặc định | tôi quyết định kịp thời | Email + in-app + nhắc lại | FEAT-RCV-013 | Phase 4 | Notification | AC-RCV-019, AC-RCV-020 |
| US-RCV-016 | Customer | chấp nhận hoặc từ chối đề xuất bằng một thao tác | ghế của tôi chỉ đổi khi tôi đồng ý | Hết hạn → hành động mặc định | FEAT-RCV-014 | Phase 4 | — | AC-RCV-021, AC-RCV-022, AC-RCV-023 |
| US-RCV-017 | Operator | tính lại phương án cho khách muốn lựa chọn khác, có giới hạn vòng | khách có thêm cơ hội mà quy trình không kéo dài | Tối đa 2 vòng | FEAT-RCV-015 | Phase 4 | FEAT-RCV-011, 012 | AC-RCV-024 |
| US-RCV-018 | Customer | nhận vé mới ngay sau khi chấp nhận | tôi vào cửa bằng vé hợp lệ | Vé cũ VOIDED | FEAT-RCV-016 | Phase 4 | TKT, BKG | AC-RCV-025 |
| US-RCV-019 | Customer | được hoàn tiền đầy đủ khi từ chối | tôi không mất tiền vì sự cố | Refund RECOVERY qua PAY | FEAT-RCV-017 | Phase 4 | PAY | AC-RCV-026 |
| US-RCV-020 | Organizer / Operator | xem báo cáo sau sự cố với chỉ số dự kiến vs thực tế | rút kinh nghiệm và đối soát chi phí | Báo cáo + đóng incident | FEAT-RCV-018 | Phase 4 | `domain_events` | AC-RCV-027, AC-RCV-028 |
| US-RCV-021 | Operator | phân loại sự cố và đặt mức độ nghiêm trọng dựa trên gợi ý của hệ thống | sự cố được xử lý theo đúng luồng và ưu tiên | Ma trận gợi ý, ghi đè cần lý do | FEAT-RCV-019 | Phase 4 | FEAT-RCV-002 | AC-RCV-031 |
| US-RCV-022 | Operator | phân công người xử lý chính, người phối hợp và ghi tiến độ | ai cũng biết ai chịu trách nhiệm và sự cố đang ở bước nào | Dòng thời gian append-only | FEAT-RCV-020 | Phase 4 | ACC, MOD-14 | AC-RCV-032 |
| US-RCV-023 | Organizer | xem dashboard sự cố của các sự kiện thuộc tổ chức mình | nắm tình hình và chi phí mà không phải hỏi Operator | Lọc theo sự kiện, mức độ, trạng thái | FEAT-RCV-020 | Phase 4 | MOD-11 (xuất báo cáo) | AC-RCV-033 |
| US-RCV-024 | Operator | tạm dừng bán vé của suất bị sự cố nghiêm trọng ngay từ màn hình sự cố | không bán thêm vé vào vùng đang đánh giá | Gọi MOD-02, chờ xác nhận | FEAT-RCV-021 | Phase 4 | MOD-02 | AC-RCV-034 |
| US-RCV-025 | Venue Manager | báo ghế hỏng và bàn giao ghế sang bảo trì sau khi khách đã được đổi chỗ | ghế hỏng không bị bán và khách không bị bỏ rơi | `AVAILABLE → MAINTENANCE`; `SOLD → BLOCKED → MAINTENANCE` | FEAT-RCV-022 | Phase 4 | MOD-04 | AC-RCV-035 |
| US-RCV-026 | Organizer | khai báo giảm sức chứa và nhận đề xuất tập ghế phải đóng ít ảnh hưởng nhất | ít khách bị đổi chỗ nhất | Ưu tiên ghế trống, nguyên hàng/khu | FEAT-RCV-023 | Phase 4 | MOD-03, MOD-17 | AC-RCV-036 |
| US-RCV-027 | Organizer | xem số vé, số khách, chi phí bị ảnh hưởng của một thay đổi sơ đồ trước khi gửi duyệt | quyết định đổi sơ đồ có cơ sở | Diff theo `seat_key` | FEAT-RCV-024 | Phase 4 | MOD-03, MOD-01 | AC-RCV-037, AC-RCV-038 |
| US-RCV-028 | Organizer | chuyển suất diễn sang địa điểm mới mà khách được đề xuất vị trí tương đương | giữ khách thay vì hủy suất | Gán chéo suất, đơn thay thế | FEAT-RCV-025 | Phase 4 | MOD-02, MOD-04 | AC-RCV-039 |
| US-RCV-029 | Customer | khi sự kiện bị hoãn, chọn giữ vé cho lịch mới hoặc hoàn tiền 100% | tôi quyết định theo lịch cá nhân | Mặc định giữ vé | FEAT-RCV-026 | Phase 4 | MOD-02, MOD-08 | AC-RCV-040 |
| US-RCV-030 | Accountant | theo dõi lô hoàn tiền và bồi hoàn thêm của một suất bị hủy tại một chỗ | chắc chắn không khách nào bị bỏ sót hoặc hoàn hai lần | Liên kết lô MOD-08 | FEAT-RCV-026, FEAT-RCV-017 | Phase 4 | MOD-08 | AC-RCV-041, AC-RCV-053 |
| US-RCV-031 | Customer | đã thanh toán nhưng chưa có vé thì được cấp vé, ghế tương đương hoặc hoàn tiền | tôi không mất tiền mà không có vé | Tự hoàn tất khi ghế gốc còn trống | FEAT-RCV-027 | Phase 4 | MOD-08, MOD-09 | AC-RCV-042, AC-RCV-043 |
| US-RCV-032 | Operator | xử lý sai lệch dữ liệu đặt vé bằng hành động khắc phục có duyệt và có truy vết | sửa đúng mà không can thiệp tay vào database | Hành động qua module sở hữu | FEAT-RCV-028 | Phase 4 | MOD-20, MOD-01 | AC-RCV-044 |
| US-RCV-033 | Customer | yêu cầu một phương án khác nếu ghế đề xuất chưa phù hợp | tôi có thêm lựa chọn trước khi phải hoàn tiền | Tối đa 2 lần, lựa chọn đã xác nhận của người khác không bị ảnh hưởng | FEAT-RCV-014, FEAT-RCV-015 | Phase 4 | — | AC-RCV-045, AC-RCV-046 |
| US-RCV-034 | Customer | nhận thông báo ngay khi sự cố được xác nhận, trước khi có phương án | tôi không bị bất ngờ và biết khi nào có đề xuất | Thông báo sự cố qua MOD-14 | FEAT-RCV-013 | Phase 4 | MOD-14 | AC-RCV-048 |
| US-RCV-035 | Organizer | duyệt phương án và danh sách nâng hạng miễn phí trong hộp duyệt chung | quyết định nghiệp vụ tập trung một nơi | Engine phê duyệt MOD-01 | FEAT-RCV-012, FEAT-RCV-007 | Phase 4 | MOD-01 | AC-RCV-047 |
| US-RCV-036 | Accountant | duyệt bồi hoàn vượt ngưỡng và chọn hình thức bồi hoàn theo chính sách | chi phí sự cố trong kiểm soát | Bước Accountant khi vượt ngưỡng | FEAT-RCV-009, FEAT-RCV-017 | Phase 4 | MOD-01, MOD-08 | AC-RCV-049 |
| US-RCV-037 | Operator | ghi nhận sự cố xảy ra khi suất đang diễn | có hồ sơ để hoàn tiền/bồi hoàn sau sự kiện | Chế độ tại chỗ, chỉ `REFUND_ONLY` | FEAT-RCV-001 | Phase 4 | — | AC-RCV-051 |

## Given / When / Then (tóm tắt theo story)

| US | Given | When | Then |
|---|---|---|---|
| US-RCV-001 | Performance ON_SALE, section B có 1.200 ghế SOLD | Operator xác nhận incident | 1.200 ghế `BLOCKED(INCIDENT)`, vé `LOCKED`, incident `ASSESSING` |
| US-RCV-002 | Staff được phân công performance P | Staff báo cáo section C | Incident `REPORTED`, tồn kho không đổi, Operator nhận thông báo |
| US-RCV-003 | Incident `ASSESSING` | Assessment chạy xong | Hiển thị số ghế/vé/đơn/nhóm/giá trị và `supplyByTier` |
| US-RCV-004 | Có 350 affected booking | Operator mở danh sách | Email/SĐT bị che, audit ghi lượt xem |
| US-RCV-005 | Nhóm 4 người hạng A | Operator mở ứng viên | ≤ 20 khối 4 ghế liền nhau ngoài khu vực, đúng ràng buộc |
| US-RCV-006 | 2.000 ghế bị ảnh hưởng | Chạy solver | Kết quả trong ≤ 30 s hoặc fallback greedy có cờ |
| US-RCV-007 | Nhóm 5 vé cùng đơn | Chiến lược Minimize Group Separation | Hoặc 5 ghế liền nhau, hoặc REFUND — không tách |
| US-RCV-008 | Hạng Standard hết chỗ, VIP còn chỗ | Chiến lược Maximize Satisfaction | Gán VIP, `priceDiffRefundVnd=0`, khách không trả thêm |
| US-RCV-009 | Mua hạng A 2.000.000đ, hạng B 1.500.000đ lúc mua | Gán hạng B | `priceDiffRefundVnd = 500.000` |
| US-RCV-010 | Option có 100 refund, 50 hạ hạng | Accountant xem | Breakdown 4 thành phần, tổng khớp |
| US-RCV-011 | Chọn 5 chiến lược, seed 42 | Tạo plan | 5 option; chạy lại cùng seed cho cùng `assignmentHash` |
| US-RCV-012 | Plan `DRAFT` | Chưa dry-run mà bấm trình | 409 `RCV_DRY_RUN_REQUIRED` |
| US-RCV-013 | Plan `PENDING_APPROVAL` dưới ngưỡng | Organizer duyệt | Plan `APPROVED` |
| US-RCV-014 | Chi phí vượt ngưỡng, Organizer đã duyệt | Accountant chưa duyệt | Plan vẫn `PENDING_APPROVAL` |
| US-RCV-015 | Plan `APPROVED`, giờ diễn sau 3 ngày | Operator thực thi | Offer có hạn = gửi + 24h, thông báo nêu hành động mặc định |
| US-RCV-016 | Offer `OFFERED` còn hạn | Khách bấm Chấp nhận | Offer `ACCEPTED`, vé mới được phát hành |
| US-RCV-017 | Đã 2 vòng tính lại | Operator yêu cầu vòng 3 | 409 `RCV_RECOMPUTE_LIMIT` |
| US-RCV-018 | Offer `ACCEPTED` | Saga hoàn tất | Vé cũ `VOIDED`, vé mới `ISSUED` cho ghế mới |
| US-RCV-019 | Offer `DECLINED`, đã trả 3.000.000đ | Refund xử lý | Refund 3.000.000đ một lần duy nhất, vé `REVOKED` |
| US-RCV-020 | Mọi booking đã giải quyết | Operator sinh báo cáo và đóng | Incident `CLOSED`, báo cáo có chỉ số dự kiến vs thực tế |
| US-RCV-021 | Incident `SECTION_CLOSURE` ảnh hưởng 1.200 ghế `SOLD` | Assessment xong | `suggestedSeverity=CRITICAL`; Operator đổi sang `HIGH` phải nhập lý do |
| US-RCV-022 | Incident chưa phân công 10 phút | Operator nhận incident | `assignee` = Operator, activity `ASSIGNED`, cảnh báo tắt |
| US-RCV-023 | Organizer tổ chức X | Mở dashboard sự cố | Chỉ thấy incident của sự kiện tổ chức X |
| US-RCV-024 | Performance `ON_SALE`, incident `CRITICAL` | Operator tạm dừng bán | Performance `SALES_PAUSED`, incident `sales_pause_state=PAUSED` |
| US-RCV-025 | 3 ghế hỏng: 1 trống, 2 đã bán | Xác nhận rồi khách chấp nhận đổi chỗ | Ghế trống `MAINTENANCE` ngay; 2 ghế còn lại `MAINTENANCE` sau bàn giao |
| US-RCV-026 | Suất 2.000 ghế, 1.700 đã bán, giới hạn còn 1.800 | Chạy đề xuất | Tập đóng 200 ghế ưu tiên ghế trống trước, số ghế `SOLD` bị đóng nhỏ nhất có thể |
| US-RCV-027 | Change request xóa hàng A khu B | Organizer mở tác động | Thấy số ghế bán bị xóa, số đơn, chi phí dự toán, `RECOVERY_REQUIRED` |
| US-RCV-028 | Suất đích ở venue mới | Khách chấp nhận offer | Có đơn thay thế ở suất đích, vé mới `ISSUED`, vé cũ `VOIDED` |
| US-RCV-029 | Sự kiện hoãn, có lịch mới | Khách không phản hồi tới hạn | Vé giữ nguyên, booking `KEPT` |
| US-RCV-030 | Suất bị hủy, MOD-08 đã tạo lô | Accountant mở SCR-RCV-013 | Thấy tiến độ lô; không có refund RCV trùng |
| US-RCV-031 | Thanh toán về sau khi hold hết hạn, ghế gốc vẫn trống | RCV xử lý | Ghế được giữ lại, đơn hoàn tất, vé phát hành, không refund |
| US-RCV-032 | Hai vé hợp lệ cùng một ghế | Operator chọn `VOID_DUPLICATE_TICKET` cho vé chưa check-in | Vé chưa check-in nhận offer ghế thay thế; không sửa trực tiếp DB |
| US-RCV-033 | Offer `OFFERED`, còn 2 lượt | Khách yêu cầu phương án khác | Offer mới được gửi; các offer đã `ACCEPTED` khác giữ nguyên |
| US-RCV-034 | Incident `MEDIUM` vừa xác nhận | Hệ thống gửi thông báo | Chủ vé bị ảnh hưởng nhận thông báo sự cố đúng một lần |
| US-RCV-035 | Plan có 80 gán nâng hạng | Organizer duyệt trong engine MOD-01 | Plan `APPROVED`, danh sách nâng hạng lưu trong approval request |
| US-RCV-036 | Tổng chi phí vượt ngưỡng | Chỉ Organizer duyệt | Plan giữ `PENDING_APPROVAL` tới khi Accountant duyệt |
| US-RCV-037 | Suất `IN_PROGRESS` | Operator báo sự cố khu C | Incident tạo với `onsite=true`; chỉ tạo được plan `REFUND_ONLY` |

# User Stories — MOD-02 EVT

> 47 user story (Phase 1), mỗi feature ≥ 1 story. Epic: **EP-EVT-A Cấu hình sự kiện**, **EP-EVT-B Duyệt & công khai**, **EP-EVT-C Mở bán**, **EP-EVT-D Thay đổi vòng đời (hoãn/hủy/kết thúc)**, **EP-EVT-E Báo cáo**; bổ sung theo đặc tả v2: **EP-EVT-F Khám phá & tương tác**, **EP-EVT-G Địa điểm**, **EP-EVT-H Vé & đợt bán**, **EP-EVT-I Khuyến mãi**.
> AC chi tiết: [acceptance-criteria.md](acceptance-criteria.md).

## Definition of Done chung

1. API khớp [api-specification.md](api-specification.md), lỗi RFC 9457 `EVT_*`; chuyển trạng thái chỉ qua state machine ([state-machine.md](state-machine.md)).
2. Unit test domain (state machine, ma trận chỉnh sửa, checklist) + integration test Testcontainers cho các TC liên kết; TC chưa chạy giữ `⬜ Planned`.
3. Domain event phát qua outbox trong cùng transaction (BR-EVT-028); consumer idempotent đã có test.
4. UI đủ trạng thái loading/empty/error/success/disabled/permission ([ui-ux.md](ui-ux.md)).
5. Audit cho hành động có ghi; đồng bộ tài liệu theo [AGENTS.md](../../../../AGENTS.md).

## Danh sách

| US | Tóm tắt | Epic | Feature | Phase | AC |
|---|---|---|---|---|---|
| US-EVT-001 | Tạo sự kiện nháp | EP-EVT-A | FEAT-EVT-001 | Phase 1 | AC-EVT-001, AC-EVT-002 |
| US-EVT-002 | Sửa sự kiện an toàn khi đã bán | EP-EVT-A | FEAT-EVT-002 | Phase 1 | AC-EVT-003, AC-EVT-004 |
| US-EVT-003 | Sao chép sự kiện cho tour | EP-EVT-A | FEAT-EVT-003 | Phase 1 | AC-EVT-005 |
| US-EVT-004 | Quản lý địa điểm | EP-EVT-A | FEAT-EVT-004 | Phase 1 | AC-EVT-006, AC-EVT-007 |
| US-EVT-005 | Thêm suất diễn | EP-EVT-A | FEAT-EVT-005 | Phase 1 | AC-EVT-008, AC-EVT-009 |
| US-EVT-006 | Định nghĩa hạng vé trên sơ đồ | EP-EVT-A | FEAT-EVT-006 | Phase 1 | AC-EVT-010 |
| US-EVT-007 | Giữ lại ghế kỹ thuật | EP-EVT-A | FEAT-EVT-007 | Phase 1 | AC-EVT-011, AC-EVT-012 |
| US-EVT-008 | Đặt luật bán vé | EP-EVT-A | FEAT-EVT-008 | Phase 1 | AC-EVT-013, AC-EVT-014 |
| US-EVT-009 | Công bố chính sách hoàn tiền | EP-EVT-A | FEAT-EVT-009 | Phase 1 | AC-EVT-015 |
| US-EVT-010 | Lên lịch đợt mở bán | EP-EVT-C | FEAT-EVT-010 | Phase 1 | AC-EVT-016 |
| US-EVT-011 | Admin duyệt sự kiện | EP-EVT-B | FEAT-EVT-011 | Phase 1 | AC-EVT-018, AC-EVT-019, AC-EVT-061 |
| US-EVT-012 | Công khai sự kiện | EP-EVT-B | FEAT-EVT-012 | Phase 1 | AC-EVT-020 |
| US-EVT-013 | Hoãn sự kiện | EP-EVT-D | FEAT-EVT-013 | Phase 1 | AC-EVT-022 |
| US-EVT-014 | Hủy sự kiện | EP-EVT-D | FEAT-EVT-014 | Phase 1 | AC-EVT-024, AC-EVT-026 |
| US-EVT-015 | Kết thúc tự động | EP-EVT-D | FEAT-EVT-015 | Phase 1 | AC-EVT-027, AC-EVT-028 |
| US-EVT-016 | Báo cáo bán vé | EP-EVT-E | FEAT-EVT-016 | Phase 1 | AC-EVT-029, AC-EVT-030 |
| US-EVT-017 | Admin phê duyệt hủy | EP-EVT-D | FEAT-EVT-014 | Phase 1 | AC-EVT-025 |
| US-EVT-018 | Operator tạm dừng khẩn cấp | EP-EVT-C | FEAT-EVT-010 | Phase 1 | AC-EVT-017 |
| US-EVT-019 | Khách chọn giữ vé hoặc hoàn tiền khi hoãn | EP-EVT-D | FEAT-EVT-013 | Phase 1 | AC-EVT-023 |
| US-EVT-020 | Khách xem sự kiện công khai | EP-EVT-B | FEAT-EVT-012 | Phase 1 | AC-EVT-021 |
| US-EVT-021 | Khách khám phá sự kiện từ trang chủ | EP-EVT-F | FEAT-EVT-017 | Phase 1 | AC-EVT-031 |
| US-EVT-022 | Admin chọn sự kiện nổi bật | EP-EVT-F | FEAT-EVT-017 | Phase 1 | AC-EVT-032 |
| US-EVT-023 | Khách tìm kiếm, lọc, sắp xếp sự kiện | EP-EVT-F | FEAT-EVT-018 | Phase 1 | AC-EVT-033 |
| US-EVT-024 | Khách lưu sự kiện yêu thích và theo dõi BTC | EP-EVT-F | FEAT-EVT-019 | Phase 1 | AC-EVT-034 |
| US-EVT-025 | Khách đăng ký thông báo mở bán | EP-EVT-F | FEAT-EVT-020 | Phase 1 | AC-EVT-035 |
| US-EVT-026 | Organizer quản lý media và nội dung | EP-EVT-A | FEAT-EVT-021 | Phase 1 | AC-EVT-036 |
| US-EVT-027 | Admin quản lý danh mục sự kiện | EP-EVT-A | FEAT-EVT-022 | Phase 1 | AC-EVT-037 |
| US-EVT-028 | Organizer khai báo nghệ sĩ và nhà tài trợ | EP-EVT-A | FEAT-EVT-023 | Phase 1 | AC-EVT-038 |
| US-EVT-029 | Organizer công bố điều khoản và độ tuổi | EP-EVT-A | FEAT-EVT-024 | Phase 1 | AC-EVT-039 |
| US-EVT-030 | Quản lý khu vực, cổng, tiện ích của địa điểm | EP-EVT-G | FEAT-EVT-025 | Phase 1 | AC-EVT-040 |
| US-EVT-031 | Quản lý lịch và bảo trì địa điểm | EP-EVT-G | FEAT-EVT-026 | Phase 1 | AC-EVT-041, AC-EVT-042 |
| US-EVT-032 | Organizer xem khách bị ảnh hưởng khi đổi/hủy suất | EP-EVT-D | FEAT-EVT-027 | Phase 1 | AC-EVT-044 |
| US-EVT-033 | Khách bị ảnh hưởng nhận lựa chọn rõ ràng | EP-EVT-D | FEAT-EVT-027 | Phase 1 | AC-EVT-044 |
| US-EVT-034 | Organizer cấu hình loại vé | EP-EVT-H | FEAT-EVT-028 | Phase 1 | AC-EVT-045, AC-EVT-046 |
| US-EVT-035 | Organizer phát hành vé mời | EP-EVT-H | FEAT-EVT-029 | Phase 1 | AC-EVT-047 |
| US-EVT-036 | Organizer đặt quyền của vé | EP-EVT-H | FEAT-EVT-030 | Phase 1 | AC-EVT-048 |
| US-EVT-037 | Organizer cấu hình loại đợt và quota | EP-EVT-H | FEAT-EVT-031 | Phase 1 | AC-EVT-050, AC-EVT-051 |
| US-EVT-038 | Organizer tạo chương trình khuyến mãi và mã | EP-EVT-I | FEAT-EVT-032 | Phase 1 | AC-EVT-053, AC-EVT-057 |
| US-EVT-039 | Organizer chọn loại ưu đãi và đối tượng | EP-EVT-I | FEAT-EVT-033 | Phase 1 | AC-EVT-054 |
| US-EVT-040 | Organizer đặt giới hạn, ngân sách, điều kiện kết hợp | EP-EVT-I | FEAT-EVT-034 | Phase 1 | AC-EVT-055 |
| US-EVT-041 | Theo dõi hiệu quả khuyến mãi | EP-EVT-I | FEAT-EVT-035 | Phase 1 | AC-EVT-056 |
| US-EVT-042 | Organizer tạo nhiều suất một lần | EP-EVT-A | FEAT-EVT-005 | Phase 1 | AC-EVT-043 |
| US-EVT-043 | Tạm dừng bán toàn sự kiện | EP-EVT-C | FEAT-EVT-010 | Phase 1 | AC-EVT-052 |
| US-EVT-044 | Sự kiện đang diễn ra và lưu trữ | EP-EVT-D | FEAT-EVT-015 | Phase 1 | AC-EVT-058, AC-EVT-059, AC-EVT-060 |
| US-EVT-045 | Khách chia sẻ sự kiện | EP-EVT-F | FEAT-EVT-012 | Phase 1 | AC-EVT-062 |
| US-EVT-046 | Organizer giới hạn số vé mỗi người | EP-EVT-A | FEAT-EVT-008 | Phase 1 | AC-EVT-049 |
| US-EVT-047 | Organizer đặt giá khác nhau theo suất | EP-EVT-A | FEAT-EVT-006 | Phase 1 | AC-EVT-063 |

---

### US-EVT-001 — Tạo sự kiện nháp
- **As an** organizer, **I want** to create a draft event linked to one of my venues, **so that** I can configure it step by step before submitting it for review.
- Diễn giải: Bản nháp được lưu từng bước, chưa ai ngoài tổ chức thấy.
- Dependencies: US-ACC-012 (tổ chức ACTIVE), US-EVT-004.
- AC: AC-EVT-001, AC-EVT-002.
- DoD riêng: Slug tự sinh không dấu từ tiêu đề tiếng Việt.

### US-EVT-002 — Sửa sự kiện an toàn khi đã bán
- **As an** organizer, **I want** the editor to tell me which fields are locked once tickets are sold, **so that** I never break tickets customers already paid for.
- Diễn giải: Ma trận chỉnh sửa BR-EVT-004 hiển thị ngay trên form.
- Dependencies: US-EVT-001, MOD-04 (đếm HELD/SOLD).
- AC: AC-EVT-003, AC-EVT-004.
- DoD riêng: Mỗi trường khóa có tooltip lý do.

### US-EVT-003 — Sao chép sự kiện cho tour
- **As an** organizer running a 5-city tour, **I want** to duplicate an event with its tiers and policies, **so that** I only change the venue and dates.
- Dependencies: US-EVT-001.
- AC: AC-EVT-005.
- DoD riêng: Cảnh báo hiển thị khi phân bổ hạng bị bỏ do đổi venue.

### US-EVT-004 — Quản lý địa điểm
- **As a** venue manager, **I want** to maintain my venue's address, gates and accessibility facilities, **so that** organizers and customers get correct information and gate staff can be assigned.
- Dependencies: US-ACC-013.
- AC: AC-EVT-006, AC-EVT-007.
- DoD riêng: Venue mới có liên kết sang Seat Map Studio.

### US-EVT-005 — Thêm suất diễn
- **As an** organizer, **I want** to add performances with their own date and seat map version, **so that** each night has independent seat inventory.
- Dependencies: US-EVT-001, MOD-03 (seat map PUBLISHED).
- AC: AC-EVT-008, AC-EVT-009.
- DoD riêng: Lịch venue hiển thị khoảng bận để tránh trùng.

### US-EVT-006 — Định nghĩa hạng vé trên sơ đồ
- **As an** organizer, **I want** to paint price tiers onto sections and override individual rows or seats, **so that** every sellable seat has exactly one price.
- Dependencies: US-EVT-005.
- AC: AC-EVT-010.
- DoD riêng: Hiển thị số ghế chưa gán theo thời gian thực trên Canvas.

### US-EVT-007 — Giữ lại ghế kỹ thuật
- **As an** organizer, **I want** to hold back seats for cameras and guests even after sales open, **so that** production needs are met without ever taking a seat a customer is holding.
- Diễn giải: Holdback sau mở bán là all-or-nothing qua BKG.
- Dependencies: US-EVT-006, MOD-04.
- AC: AC-EVT-011, AC-EVT-012.
- DoD riêng: Ghế xung đột được tô đỏ trên sơ đồ.

### US-EVT-008 — Đặt luật bán vé
- **As an** organizer, **I want** to set hold time and ticket limits within platform bounds, **so that** sales are fair and predictable for buyers.
- Dependencies: US-EVT-001.
- AC: AC-EVT-013, AC-EVT-014.
- DoD riêng: Min/max hiển thị cạnh từng tham số.

### US-EVT-009 — Công bố chính sách hoàn tiền
- **As an** organizer, **I want** to publish a clear refund policy that is locked into each order, **so that** customers know exactly what they are entitled to.
- Dependencies: US-EVT-001, MOD-08.
- AC: AC-EVT-015.
- DoD riêng: Văn bản chính sách hiển thị giống nhau ở trang sự kiện và trang thanh toán.

### US-EVT-010 — Lên lịch đợt mở bán
- **As an** organizer, **I want** presale and general sale phases to open and close automatically, **so that** sales start exactly at the announced time.
- Dependencies: US-EVT-005, MOD-14 scheduler.
- AC: AC-EVT-016.
- DoD riêng: Đếm ngược tới giờ mở bán trên trang công khai.

### US-EVT-011 — Admin duyệt sự kiện
- **As an** admin, **I want** a review queue with an automatic completeness checklist, **so that** I can approve legitimate events quickly and reject incomplete ones with a reason.
- Dependencies: US-EVT-001.
- AC: AC-EVT-018, AC-EVT-019, AC-EVT-061.
- DoD riêng: Hàng chờ sắp xếp theo ngày mở bán gần nhất. Từ đặc tả v2, hàng chờ và quyết định thuộc engine phê duyệt MOD-01; EVT phản ứng với `identity.approval.approved/rejected` (BR-EVT-035).

### US-EVT-012 — Công khai sự kiện
- **As an** organizer, **I want** to choose when my approved event becomes public, **so that** I can coordinate the announcement with marketing.
- Dependencies: US-EVT-011.
- AC: AC-EVT-020.
- DoD riêng: Hỗ trợ hẹn giờ công khai.

### US-EVT-013 — Hoãn sự kiện
- **As an** organizer, **I want** to postpone an event and later set new dates while keeping everyone's seats, **so that** customers do not lose their tickets.
- Dependencies: US-EVT-005, MOD-04, MOD-05.
- AC: AC-EVT-022.
- DoD riêng: Thông báo hoãn gửi tới mọi chủ vé (qua email adapter).

### US-EVT-014 — Hủy sự kiện
- **As an** organizer, **I want** to cancel an event and have every paid order refunded automatically, **so that** I don't process thousands of refunds by hand.
- Dependencies: MOD-08 (lô hoàn tiền), MOD-09 (thu hồi vé).
- AC: AC-EVT-024, AC-EVT-026.
- DoD riêng: Màn hình xác nhận hiển thị số đơn và tổng tiền dự kiến hoàn.

### US-EVT-015 — Kết thúc tự động
- **As an** organizer, **I want** performances to close and complete automatically after the show, **so that** reports and settlement can start without manual steps.
- Dependencies: MOD-14 scheduler.
- AC: AC-EVT-027, AC-EVT-028.
- DoD riêng: Job idempotent, có metric số suất được kết thúc.

### US-EVT-016 — Báo cáo bán vé
- **As an** organizer, **I want** a live sales report by tier and performance, **so that** I can decide when to open more seats or promote slow tiers.
- Dependencies: Events từ MOD-04/10/11.
- AC: AC-EVT-029, AC-EVT-030.
- DoD riêng: Hiển thị thời điểm cập nhật (`asOf`).

### US-EVT-017 — Admin phê duyệt hủy
- **As an** admin, **I want** to review the financial impact before an event with paid orders is cancelled, **so that** mass refunds are never triggered by a single person by mistake.
- Dependencies: US-EVT-014.
- AC: AC-EVT-025.
- DoD riêng: Nút phê duyệt bị vô hiệu với người khởi tạo.

### US-EVT-018 — Operator tạm dừng khẩn cấp
- **As an** operator, **I want** to pause sales for a performance immediately during an incident, **so that** no more seats are sold while we investigate.
- Dependencies: US-EVT-010.
- AC: AC-EVT-017.
- DoD riêng: Organizer nhận thông báo trong cùng phút.

### US-EVT-019 — Khách chọn giữ vé hoặc hoàn tiền khi hoãn
- **As a** customer whose concert was postponed, **I want** to either keep my seat for the new date or get a full refund before a clear deadline, **so that** I am not forced into a date I cannot attend.
- Diễn giải: Không phản hồi = giữ vé; yêu cầu hoàn đi qua MOD-08 với lý do `EVENT_POSTPONED`.
- Dependencies: US-EVT-013, MOD-08, MOD-09.
- AC: AC-EVT-023.
- DoD riêng: Hạn chót hiển thị theo giờ Việt Nam trên vé.

### US-EVT-020 — Khách xem sự kiện công khai
- **As a** guest, **I want** to browse upcoming events with prices, sale times and refund policy, **so that** I can decide what to buy before sales open.
- Dependencies: US-EVT-012.
- AC: AC-EVT-021.
- DoD riêng: Trang chi tiết tải được khi sự kiện đang mở bán (cache CDN, MOD-14).

### US-EVT-021 — Khách khám phá sự kiện từ trang chủ
- **As a** guest or customer, **I want** a home page showing featured, on-sale, opening-soon and nearby events, **so that** I can find something to attend without knowing what to search for.
- Dependencies: US-EVT-012, US-EVT-022.
- AC: AC-EVT-031.
- DoD riêng: Dải rỗng tự ẩn; trang không lộ sự kiện ngoài trạng thái công khai (BR-EVT-036).

### US-EVT-022 — Admin chọn sự kiện nổi bật
- **As an** admin, **I want** to pick and rank up to 12 featured events with an end date, **so that** the home page promotes the right events without manual cleanup.
- Dependencies: US-EVT-021.
- AC: AC-EVT-032.
- DoD riêng: Thao tác được audit; sự kiện rời trạng thái công khai tự gỡ nổi bật.

### US-EVT-023 — Khách tìm kiếm, lọc, sắp xếp sự kiện
- **As a** customer, **I want** to search by keyword and filter by date, place, category and price, then sort the results, **so that** I can quickly narrow down events I can afford and attend.
- Dependencies: US-EVT-020, US-EVT-027.
- AC: AC-EVT-033.
- DoD riêng: Cursor ổn định khi sắp xếp (tie-break `id`); tìm kiếm không dấu.

### US-EVT-024 — Khách lưu sự kiện yêu thích và theo dõi BTC
- **As a** customer, **I want** to save events and follow organizers, **so that** I can come back later and hear about their new events.
- Dependencies: US-EVT-020; MOD-14 (thông báo sự kiện mới của BTC).
- AC: AC-EVT-034.
- DoD riêng: Bấm nhiều lần không tạo bản ghi trùng.

### US-EVT-025 — Khách đăng ký thông báo mở bán
- **As a** customer, **I want** to be reminded before and when sales open, **so that** I do not miss popular events.
- Dependencies: US-EVT-010, US-EVT-024; MOD-14.
- AC: AC-EVT-035.
- DoD riêng: Mỗi lần mở đợt chỉ gửi một thông báo cho mỗi đăng ký.

### US-EVT-026 — Organizer quản lý media và nội dung
- **As an** organizer, **I want** to upload banners, posters, videos and a photo gallery and write detailed content sections, **so that** the event page sells the experience.
- Dependencies: US-EVT-001.
- AC: AC-EVT-036.
- DoD riêng: Ảnh bắt buộc `altText`; nội dung được sanitize phía server.

### US-EVT-027 — Admin quản lý danh mục sự kiện
- **As an** admin, **I want** to maintain a two-level event category list, **so that** organizers classify events consistently and customers can filter reliably.
- Dependencies: —.
- AC: AC-EVT-037.
- DoD riêng: Danh mục chỉ ngừng dùng, không xóa cứng.

### US-EVT-028 — Organizer khai báo nghệ sĩ và nhà tài trợ
- **As an** organizer, **I want** to list artists/speakers per performance and sponsors by tier, **so that** customers know who performs and sponsors get visibility.
- Dependencies: US-EVT-005, US-EVT-026.
- AC: AC-EVT-038.
- DoD riêng: Bỏ nghệ sĩ sau khi đã bán phát `catalog.event.updated` với `materialChange=true`.

### US-EVT-029 — Organizer công bố điều khoản và độ tuổi
- **As an** organizer, **I want** to publish participation terms and an age limit that buyers must accept, **so that** entry conditions are clear and enforceable at the gate.
- Dependencies: US-EVT-009; MOD-04 (lưu phiên bản điều khoản trên đơn), MOD-09 (kiểm tra độ tuổi tại cổng).
- AC: AC-EVT-039.
- DoD riêng: Phiên bản điều khoản bất biến.

### US-EVT-030 — Quản lý khu vực, cổng, tiện ích của địa điểm
- **As a** venue manager, **I want** to define zones, gates, amenities and accessibility capacity, **so that** seat maps, check-in and customers use the same venue facts.
- Dependencies: US-EVT-004; MOD-03 (section tham chiếu khu), MOD-09 (cổng check-in).
- AC: AC-EVT-040.
- DoD riêng: Khu đang được sơ đồ đã xuất bản tham chiếu không xóa được.

### US-EVT-031 — Quản lý lịch và bảo trì địa điểm
- **As a** venue manager, **I want** one calendar of performances, setup, maintenance and holds that blocks conflicts, **so that** the venue is never double-booked.
- Dependencies: US-EVT-005, US-EVT-030.
- AC: AC-EVT-041, AC-EVT-042.
- DoD riêng: Kiểm tra trùng lịch dùng chung advisory lock với tạo suất.

### US-EVT-032 — Organizer xem khách bị ảnh hưởng khi đổi/hủy suất
- **As an** organizer, **I want** to see how many orders, tickets and refunds a change affects and to offer keep/refund/exchange options, **so that** I can decide responsibly and inform customers.
- Dependencies: US-EVT-013, US-EVT-014; MOD-12, MOD-08.
- AC: AC-EVT-044.
- DoD riêng: Chỉ số tổng hợp, không PII.

### US-EVT-033 — Khách bị ảnh hưởng nhận lựa chọn rõ ràng
- **As a** ticket holder of a changed performance, **I want** a notification with my options and the deadline, **so that** I can keep, refund or exchange my ticket in time.
- Dependencies: US-EVT-032; MOD-14, MOD-12, MOD-08.
- AC: AC-EVT-044.
- DoD riêng: Thông báo gửi cho chủ vé hiện tại (sau chuyển nhượng).

### US-EVT-034 — Organizer cấu hình loại vé
- **As an** organizer, **I want** free, group, member, early-bird and invitation ticket kinds, **so that** I can run the sales models my event needs.
- Dependencies: US-EVT-006; MOD-04 (thực thi lúc giữ ghế), MOD-01 (hạng thành viên).
- AC: AC-EVT-045, AC-EVT-046.
- DoD riêng: Early Bird bắt buộc hạng dự phòng.

### US-EVT-035 — Organizer phát hành vé mời
- **As an** organizer, **I want** to reserve an invitation pool and send invitation tickets to guests, **so that** partners and press get seats without paying.
- Dependencies: US-EVT-034; MOD-04 (ghế `RESERVED`, đơn 0 đồng), MOD-09 (phát hành vé), MOD-14.
- AC: AC-EVT-047.
- DoD riêng: Phát hành idempotent theo `Idempotency-Key`.

### US-EVT-036 — Organizer đặt quyền của vé
- **As an** organizer, **I want** to set transferability, resale, refundability and validity per tier, **so that** each ticket type behaves as promised.
- Dependencies: US-EVT-034; MOD-09, MOD-10, MOD-08.
- AC: AC-EVT-048.
- DoD riêng: Quyền được snapshot vào đơn.

### US-EVT-037 — Organizer cấu hình loại đợt và quota
- **As an** organizer, **I want** presale, public, member and invite-code phases with per-tier quotas and rollover, **so that** I can reward fans and still sell out.
- Dependencies: US-EVT-010; MOD-04 (đếm quota đợt), MOD-16 (access policy, Phase 4).
- AC: AC-EVT-050, AC-EVT-051.
- DoD riêng: Chuyển vé còn lại xảy ra trong cùng transaction với kết thúc đợt.

### US-EVT-038 — Organizer tạo chương trình khuyến mãi và mã
- **As an** organizer, **I want** to create a promotion with shared or unique voucher codes and activate it (with approval when the budget is large), **so that** I can drive sales within a controlled budget.
- Dependencies: US-EVT-006; MOD-07 (áp dụng và ghi nhận lượt dùng), MOD-01 (engine phê duyệt).
- AC: AC-EVT-053, AC-EVT-057.
- DoD riêng: Thay thế cấu hình của FEAT-PRC-008.

### US-EVT-039 — Organizer chọn loại ưu đãi và đối tượng
- **As an** organizer, **I want** percentage, fixed, quantity-tiered, group and member discounts, **so that** each promotion targets the right buyers.
- Dependencies: US-EVT-038.
- AC: AC-EVT-054.
- DoD riêng: Validation khớp với PRC (tổng không âm — INV-010).

### US-EVT-040 — Organizer đặt giới hạn, ngân sách, điều kiện kết hợp
- **As an** organizer, **I want** usage limits, a budget cap and stacking rules, **so that** a promotion cannot overspend or combine unexpectedly.
- Dependencies: US-EVT-038; MOD-07.
- AC: AC-EVT-055.
- DoD riêng: Không hạ giới hạn dưới mức đã dùng.

### US-EVT-041 — Theo dõi hiệu quả khuyến mãi
- **As an** organizer or accountant, **I want** redemptions, discount cost and revenue per promotion, **so that** I can judge whether a promotion pays off.
- Dependencies: US-EVT-038; MOD-07, MOD-04.
- AC: AC-EVT-056.
- DoD riêng: Hiển thị `asOf` và cảnh báo `stale`.

### US-EVT-042 — Organizer tạo nhiều suất một lần
- **As an** organizer of a long run, **I want** to generate performances from a recurrence rule, **so that** I do not create dozens of shows by hand.
- Dependencies: US-EVT-005.
- AC: AC-EVT-043.
- DoD riêng: Có chế độ xem trước (`dryRun`); all-or-nothing.

### US-EVT-043 — Tạm dừng bán toàn sự kiện
- **As an** organizer, **I want** to pause and resume sales for all performances at once, **so that** I can react quickly to an event-wide issue.
- Dependencies: US-EVT-010, US-EVT-018.
- AC: AC-EVT-052.
- DoD riêng: Tiếp tục không mở lại suất đang bị Operator tạm dừng khẩn cấp.

### US-EVT-044 — Sự kiện đang diễn ra và lưu trữ
- **As an** organizer, **I want** the event to show as in progress while it runs, then archive automatically after settlement or refunds finish, **so that** the lifecycle reflects reality.
- Dependencies: US-EVT-015, US-EVT-014; MOD-08 (tiến độ hoàn tiền).
- AC: AC-EVT-058, AC-EVT-059, AC-EVT-060.
- DoD riêng: Trạng thái sự kiện tổng hợp từ suất trong cùng transaction.

### US-EVT-045 — Khách chia sẻ sự kiện
- **As a** customer, **I want** to share an event link with a proper preview, **so that** my friends can see it and buy tickets too.
- Dependencies: US-EVT-020.
- AC: AC-EVT-062.
- DoD riêng: Liên kết không chứa định danh người dùng.

### US-EVT-046 — Organizer giới hạn số vé mỗi người
- **As an** organizer, **I want** to cap tickets per person per performance and per event, **so that** scalpers cannot hoard tickets.
- Dependencies: US-EVT-008; MOD-04 (thực thi).
- AC: AC-EVT-049.
- DoD riêng: Giới hạn nằm trong chính sách bán có phiên bản.

### US-EVT-047 — Organizer đặt giá khác nhau theo suất
- **As an** organizer, **I want** a different list price per performance for the same tier, **so that** weekend shows can be priced higher.
- Dependencies: US-EVT-006; MOD-07 (giá gốc cho định giá).
- AC: AC-EVT-063.
- DoD riêng: Đổi giá chỉ áp dụng đơn mới.

# User Stories — MOD-04 Booking Engine

> 39 user story (US-BKG-022..039 bổ sung theo đặc tả v2). Epic: **EP-BKG-A** Giữ ghế & chống bán trùng · **EP-BKG-B** Đơn hàng & thanh toán sát hạn · **EP-BKG-C** Đồng bộ thời gian thực · **EP-BKG-D** Vận hành & phục hồi · **EP-BKG-E** Giỏ hàng & checkout · **EP-BKG-F** Kho vé, đợt bán & vé mời. Ưu tiên: Phase 2 (phase của module).
> AC đầy đủ: [acceptance-criteria.md](acceptance-criteria.md). Catalog toàn hệ thống: [user-story-catalog.md](../../04-requirements/user-story-catalog.md).

## Definition of Done chung (áp dụng mọi story)

1. Code + unit test domain (Jest) cho mọi BR liên quan; integration test với PostgreSQL thật (Testcontainers).
2. Test case liên kết ở [test-cases.md](test-cases.md) được chạy và có bằng chứng (log CI).
3. API khớp [api-specification.md](api-specification.md); lỗi trả RFC 9457 đúng `code`.
4. Domain event ghi qua outbox; metric + log có `holdId`/`orderId`/`traceId`.
5. Cập nhật `Implementation Status` trong [features.md](features.md) và PROGRESS.md.
6. Story có chữ "concurrency" phải có test đồng thời (k6 hoặc Jest song song) chứng minh 0 bán trùng.

## Danh sách

| US | Epic | Feature | Priority | Dependencies | AC |
|---|---|---|---|---|---|
| US-BKG-001 | A | FEAT-BKG-001 | Phase 2 | MOD-03 render | AC-BKG-001, 002 |
| US-BKG-002 | A | FEAT-BKG-002 | Phase 2 | MOD-05 | AC-BKG-003, 004, 005, 006 |
| US-BKG-003 | A | FEAT-BKG-003 | Phase 2 | US-BKG-002 | AC-BKG-007, 008 |
| US-BKG-004 | B | FEAT-BKG-004 | Phase 2 | US-BKG-002 | AC-BKG-009 |
| US-BKG-005 | A | FEAT-BKG-005 | Phase 2 | MOD-14 scheduler | AC-BKG-010, 011, 032 |
| US-BKG-006 | C | FEAT-BKG-006 | Phase 2 | Outbox | AC-BKG-012 |
| US-BKG-007 | B | FEAT-BKG-007 | Phase 2 | US-BKG-002 | AC-BKG-013, 014 |
| US-BKG-008 | B | FEAT-BKG-008 | Phase 2 | US-BKG-007 | AC-BKG-015 |
| US-BKG-009 | B | FEAT-BKG-009 | Phase 2 | US-BKG-007 | AC-BKG-016 |
| US-BKG-010 | D | FEAT-BKG-009 | Phase 2 | MOD-01 scope | AC-BKG-030 |
| US-BKG-011 | C | FEAT-BKG-010 | Phase 2 | US-BKG-006 | AC-BKG-017 |
| US-BKG-012 | A | FEAT-BKG-011 | Phase 2 | PoC-01 | AC-BKG-004, 018 |
| US-BKG-013 | B | FEAT-BKG-012 | Phase 2 | PoC-02 | AC-BKG-019, 020 |
| US-BKG-014 | C | FEAT-BKG-013 | Phase 2 | US-BKG-006 | AC-BKG-021 |
| US-BKG-015 | B | FEAT-BKG-014 | Phase 2 | MOD-08 | AC-BKG-022, 040 |
| US-BKG-016 | B | FEAT-BKG-014 | Phase 2 | MOD-08 refund | AC-BKG-023 |
| US-BKG-017 | D | FEAT-BKG-015 | Phase 2 | MOD-08, MOD-09 | AC-BKG-024, 025, 029 |
| US-BKG-018 | D | FEAT-BKG-016 | Phase 2 | MOD-01 scope | AC-BKG-026 |
| US-BKG-019 | D | FEAT-BKG-016 | Phase 2 | MOD-12 | AC-BKG-026 |
| US-BKG-020 | D | FEAT-BKG-017 | Phase 2 | MOD-12, MOD-15 | AC-BKG-027, 043 |
| US-BKG-021 | D | FEAT-BKG-018 | Phase 2 | MOD-02, MOD-03 | AC-BKG-028, 044 |
| US-BKG-022 | F | FEAT-BKG-019 | Phase 2 | MOD-03 khu STANDING | AC-BKG-045, 046 |
| US-BKG-023 | D | FEAT-BKG-020 | Phase 2 | US-BKG-022, MOD-14 scheduler | AC-BKG-047 |
| US-BKG-024 | F | FEAT-BKG-021 | Phase 2 | MOD-02 sales phases, MOD-16 (Phase 4) | AC-BKG-048, 049 |
| US-BKG-025 | E | FEAT-BKG-022 | Phase 2 | MOD-03 adjacency | AC-BKG-050 |
| US-BKG-026 | E | FEAT-BKG-023 | Phase 2 | US-BKG-002 | AC-BKG-051 |
| US-BKG-027 | E | FEAT-BKG-024 | Phase 2 | MOD-02 `attendee_info_mode` | AC-BKG-052 |
| US-BKG-028 | E | FEAT-BKG-025 | Phase 2 | MOD-07 lát cắt voucher, MOD-02 vouchers | AC-BKG-053 |
| US-BKG-029 | E | FEAT-BKG-026 | Phase 2 | MOD-08 | AC-BKG-054, 055 |
| US-BKG-030 | B | FEAT-BKG-027 | Phase 2 | US-BKG-007 | AC-BKG-056 |
| US-BKG-031 | D | FEAT-BKG-027 | Phase 2 | MOD-01 scope | AC-BKG-057 |
| US-BKG-032 | D | FEAT-BKG-028 | Phase 2 | US-BKG-017, MOD-08, MOD-09 | AC-BKG-058 |
| US-BKG-033 | F | FEAT-BKG-029 | Phase 2 | US-BKG-034, MOD-01 approval, MOD-09 | AC-BKG-059, 060 |
| US-BKG-034 | F | FEAT-BKG-016 | Phase 2 | MOD-01 scope | AC-BKG-042 |
| US-BKG-035 | C | FEAT-BKG-010 | Phase 2 | US-BKG-011 | AC-BKG-036 |
| US-BKG-036 | D | FEAT-BKG-013, FEAT-BKG-015 | Phase 2 | US-BKG-014, US-BKG-017 | AC-BKG-039, 041 |
| US-BKG-037 | E | FEAT-BKG-007 | Phase 2 | MOD-08 fee policy | AC-BKG-034 |
| US-BKG-038 | B | FEAT-BKG-011, FEAT-BKG-012 | Phase 2 | PoC-02 | AC-BKG-037, 038 |
| US-BKG-039 | C | FEAT-BKG-002, FEAT-BKG-006, FEAT-BKG-009 | Phase 2 | US-BKG-006 | AC-BKG-031, 033, 035 |

## Chi tiết

### US-BKG-001 — Chọn ghế trên sơ đồ
**As a** Customer, **I want** bấm chọn nhiều ghế trống trên sơ đồ và thấy giá tạm tính, **so that** tôi chọn đúng chỗ mong muốn trước khi giữ.
Diễn giải: lựa chọn chỉ ở client, không tốn request ghi; chặn ghế không trống và vượt 6 ghế.
- Given sơ đồ đã tải, When bấm ghế AVAILABLE, Then ghế được đánh dấu và panel cập nhật giá (AC-BKG-001).
- Given đã chọn 6 ghế và max = 6, When bấm ghế thứ 7, Then bị chặn với thông báo (AC-BKG-002).

### US-BKG-002 — Giữ ghế đã chọn
**As a** Customer, **I want** giữ toàn bộ ghế đã chọn trong 5 phút, **so that** không ai lấy mất ghế khi tôi thanh toán.
Diễn giải: all-or-nothing, 1 hold/performance, cần admission token nếu có phòng chờ.
- Given 3 ghế AVAILABLE, When bấm "Giữ ghế", Then hold ACTIVE, hết hạn sau 300 giây (AC-BKG-003).
- Given 1 trong 3 ghế vừa bị giữ, When bấm "Giữ ghế", Then 409 và không ghế nào bị giữ (AC-BKG-004).

### US-BKG-003 — Bỏ ghế đang giữ
**As a** Customer, **I want** bỏ một ghế hoặc toàn bộ ghế đang giữ, **so that** tôi đổi ý mà không phải đợi hết giờ.
- Given hold ACTIVE, When bỏ toàn bộ, Then ghế trở về AVAILABLE và người khác thấy ngay (AC-BKG-007).
- Given hold 3 ghế, When bỏ 1 ghế, Then chỉ ghế đó được trả, thời hạn không đổi (AC-BKG-008).

### US-BKG-004 — Thấy đồng hồ đếm ngược chính xác
**As a** Customer, **I want** thấy thời gian giữ ghế còn lại theo giờ server, **so that** tôi không bị mất ghế bất ngờ dù đồng hồ máy tôi sai.
- Given máy lệch 3 phút, When xem countdown, Then thời gian còn lại đúng theo server ±1 giây và có cảnh báo ở mốc 60 giây (AC-BKG-009).

### US-BKG-005 — Ghế được trả khi người giữ bỏ dở
**As a** Customer đang chờ ghế đẹp, **I want** ghế người khác giữ mà không thanh toán được trả lại đúng hạn, **so that** tôi có cơ hội mua.
- Given hold quá 300 giây, When sweeper chạy, Then ghế AVAILABLE, đơn EXPIRED (AC-BKG-010).
- Given sweeper chưa chạy, When người giữ cố tạo đơn, Then 409 `BKG_HOLD_EXPIRED` (AC-BKG-011).

### US-BKG-006 — Thấy trạng thái ghế thời gian thực
**As a** Customer, **I want** sơ đồ tự cập nhật khi ghế bị giữ hoặc được trả, **so that** tôi không bấm vào ghế đã mất.
- Given đang xem sơ đồ, When ghế đổi trạng thái, Then nhận delta có `seq` liên tiếp; thiếu `seq` thì client tự đồng bộ lại (AC-BKG-012).

### US-BKG-007 — Tạo đơn từ ghế đang giữ
**As a** Customer, **I want** xác nhận đặt vé với giá do hệ thống tính, **so that** tôi chuyển sang thanh toán với số tiền chính xác.
- Given hold ACTIVE, When xác nhận, Then đơn PENDING_PAYMENT với tổng tiền server tính (AC-BKG-013); hạn đơn bằng hạn hold (AC-BKG-014).

### US-BKG-008 — Hủy đơn chưa thanh toán
**As a** Customer, **I want** hủy đơn chưa thanh toán, **so that** ghế được trả cho người khác và tôi chọn lại.
- Given đơn PENDING_PAYMENT, When hủy, Then đơn CANCELLED, ghế AVAILABLE; đơn PAID không hủy được ở đây (AC-BKG-015).

### US-BKG-009 — Xem trạng thái đơn của tôi
**As a** Customer, **I want** xem trạng thái đơn và hold của mình, **so that** tôi biết đã mua thành công hay chưa.
- Given đơn của tôi, When mở chi tiết, Then thấy trạng thái hiện tại; đơn người khác trả 404 (AC-BKG-016).

### US-BKG-010 — Ban tổ chức theo dõi đơn và tồn kho
**As an** Organizer, **I want** xem đơn và số ghế available/held/sold/blocked của suất diễn thuộc tổ chức, **so that** tôi điều chỉnh kế hoạch bán.
- Given suất diễn của tổ chức tôi, When mở SCR-BKG-006, Then thấy số liệu; tổ chức khác → 404 (AC-BKG-030).

### US-BKG-011 — Dùng chung hold trên nhiều tab
**As a** Customer, **I want** mở trang đặt vé trên nhiều tab mà vẫn thấy cùng một lượt giữ ghế, **so that** tôi không vô tình tạo xung đột.
- Given hold ở tab A, When mở tab B, Then tab B hiển thị cùng hold; bỏ ghế ở A thì B cập nhật ≤ 2 giây (AC-BKG-017).

### US-BKG-012 — Không bao giờ bị bán trùng ghế
**As an** Organizer, **I want** hệ thống bảo đảm mỗi ghế chỉ bán cho một người dù hàng nghìn người cùng bấm, **so that** không có tranh chấp tại cửa.
- Given 10.000 request đồng thời cùng một ghế (mục tiêu nghiên cứu), When xử lý xong, Then đúng 1 hold thành công (AC-BKG-018); multi-ghế all-or-nothing (AC-BKG-004).

### US-BKG-013 — Bấm nhiều lần không tạo nhiều đơn
**As a** Customer, **I want** bấm "Đặt" nhiều lần hoặc mạng retry mà chỉ có một đơn, **so that** tôi không bị tính tiền hai lần.
- Given cùng `Idempotency-Key`, When gửi lại, Then nhận cùng đơn (AC-BKG-019); hai key khác nhau cùng hold → vẫn một đơn (AC-BKG-020).

### US-BKG-014 — Mất mạng vẫn giữ được ghế
**As a** Customer dùng 4G, **I want** ghế vẫn được giữ khi mất kết nối tạm thời, **so that** tôi tiếp tục thanh toán khi có mạng lại.
- Given hold còn 3 phút, When mất kết nối 60 giây rồi kết nối lại, Then hold vẫn ACTIVE và sơ đồ đồng bộ lại (AC-BKG-021).

### US-BKG-015 — Thanh toán sát hạn vẫn được ghi nhận
**As a** Customer, **I want** khoản thanh toán bắt đầu trước khi hết giờ giữ ghế được hoàn tất, **so that** tôi không mất ghế chỉ vì cổng thanh toán chậm.
- Given bắt đầu thanh toán lúc còn 10 giây, When payment thành công trong grace period, Then đơn PAID, ghế SOLD (AC-BKG-022).

### US-BKG-016 — Được hoàn tiền tự động khi thanh toán về muộn
**As a** Customer, **I want** được hoàn tiền tự động nếu tiền bị trừ sau khi hold đã hết hạn, **so that** tôi không mất tiền mà không có vé.
- Given hold đã EXPIRED, When payment SUCCEEDED đến, Then không bán ghế, yêu cầu hoàn tiền được tạo và tôi được thông báo (AC-BKG-023).

### US-BKG-017 — Operator phục hồi giao dịch kẹt
**As an** Operator, **I want** hệ thống tự phát hiện và sửa hold/đơn/thanh toán lệch nhau, và tôi có thể giải phóng hold kẹt có lý do, **so that** ghế và tiền không bị treo sau sự cố.
- Given payment SUCCEEDED nhưng đơn PENDING_PAYMENT, When reconcile, Then đơn PAID, ghế SOLD (AC-BKG-024); PAYMENT_PENDING quá hạn và payment FAILED → expire (AC-BKG-025); force-release có audit, Admin bị từ chối (AC-BKG-029).

### US-BKG-018 — Ban tổ chức khóa ghế không bán
**As an** Organizer, **I want** khóa các ghế dành cho thiết bị sản xuất hoặc quota, **so that** chúng không được bán.
- Given ghế AVAILABLE, When khóa với lý do PRODUCTION, Then ghế BLOCKED; ghế HELD → 409 (AC-BKG-026).

### US-BKG-019 — Operator khóa ghế do sự cố
**As an** Operator, **I want** khóa ngay các ghế trống trong khu vực gặp sự cố, **so that** không phát sinh thêm khách bị ảnh hưởng.
- Given khu vực gặp sự cố, When khóa với lý do INCIDENT, Then ghế AVAILABLE trong khu → BLOCKED, có audit (AC-BKG-026).

### US-BKG-020 — Giữ ghế thay thế cho phương án phục hồi
**As an** Operator thực thi recovery plan đã duyệt, **I want** hệ thống giữ ghế thay thế trong lúc chờ khách phản hồi, **so that** ghế đề xuất không bị bán cho người khác.
- Given plan APPROVED, When MOD-12 tạo hold RECOVERY, Then ghế HELD với `hold_type = RECOVERY`, TTL theo thời hạn phản hồi (AC-BKG-027).

### US-BKG-021 — Tồn kho được khởi tạo khi mở bán
**As an** Organizer, **I want** tồn kho ghế được tạo tự động và chính xác trước khi mở bán, **so that** khách có thể giữ ghế ngay khi bán bắt đầu.
- Given seat map version PUBLISHED 1.200 ghế (2 ghế `sellable = false`, 3 ghế che khuất tầm nhìn), When chuẩn bị mở bán, Then 1.198 ghế AVAILABLE (3 ghế có `view_restricted`), 2 BLOCKED `NOT_FOR_SALE`; gọi lại không nhân đôi (AC-BKG-028, AC-BKG-044).

### US-BKG-022 — Mua vé khu đứng theo số lượng
**As a** Customer, **I want** chọn số lượng vé khu Fanzone không đánh số ghế, **so that** tôi mua vé đứng như mua ghế mà không phải chọn chỗ cụ thể.
Diễn giải: khu đứng dùng bộ đếm sức chứa; vé khu đứng nằm chung giỏ với ghế có số và tính vào giới hạn 6 vé.
- Given khu Fanzone còn 3 chỗ, When tôi chọn 2 vé, Then giỏ có 2 vé khu đứng và khu còn 1 chỗ (AC-BKG-045).
- Given khu còn 1 chỗ và hai người cùng chọn 1 vé, When gửi đồng thời, Then đúng một người thành công (AC-BKG-045); đơn có 2 vé khu đứng sinh 2 item (AC-BKG-046).

### US-BKG-023 — Kho vé luôn khớp dữ liệu gốc
**As an** Operator, **I want** hệ thống tự đối soát bộ đếm và trạng thái kho vé với dữ liệu gốc, **so that** số "còn lại" hiển thị cho khách và ban tổ chức không bị sai sau sự cố.
- Given bộ đếm khu đứng lệch 2 so với tổng item hiệu lực, When đồng bộ kho chạy, Then bộ đếm được sửa, có audit; ở chế độ dry-run chỉ báo cáo (AC-BKG-047).

### US-BKG-024 — Mua vé theo đợt mở bán
**As a** Customer trong hội viên, **I want** giữ ghế trong đợt presale bằng mã của tôi trong giới hạn của đợt, **so that** tôi được quyền mua sớm đúng như chương trình công bố.
**As an** Organizer, **I want** ghế dành cho đợt sau không bán ở đợt trước và tự mở khi đợt sau bắt đầu, **so that** tôi chia kho vé theo kế hoạch.
- Given đợt presale chỉ bán hạng VIP, giới hạn 4 vé/người, When tôi giữ hạng Standard hoặc vé thứ 5, Then bị từ chối với lý do cụ thể (AC-BKG-048).
- Given 200 ghế dành cho đợt công khai, When đợt công khai mở, Then 200 ghế chuyển `AVAILABLE` (AC-BKG-049).

### US-BKG-025 — Giữ cả nhóm ghế cùng nhau
**As a** Customer đi cùng gia đình, **I want** giữ 4 ghế liền nhau như một nhóm không bị tách, **so that** cả nhà ngồi cạnh nhau.
- Given 4 ghế liền nhau, When giữ với "Giữ cùng nhau", Then giữ đủ 4 hoặc không ghế nào; bỏ lẻ 1 ghế bị từ chối (AC-BKG-050).

### US-BKG-026 — Đổi ghế mà không mất ghế đang giữ
**As a** Customer, **I want** đổi một ghế trong giỏ sang ghế tốt hơn vừa trống, **so that** tôi không phải bỏ giỏ và giữ lại từ đầu.
- Given giỏ có ghế A, When đổi A sang B và B vừa bị người khác giữ, Then giỏ vẫn giữ A (AC-BKG-051).

### US-BKG-027 — Nhập thông tin người tham dự
**As a** Customer mua vé hội nghị cho đồng nghiệp, **I want** nhập tên từng người tham dự, **so that** vé in đúng tên người vào cổng.
- Given sự kiện yêu cầu thông tin từng vé, When tôi xác nhận mà thiếu tên vé 2, Then hệ thống chỉ ra vé thiếu; sau khi xác nhận không sửa được ở bước checkout (AC-BKG-052).

### US-BKG-028 — Áp dụng voucher
**As a** Customer, **I want** nhập mã giảm giá và thấy ngay số tiền được giảm, **so that** tôi biết chính xác số tiền phải trả.
- Given mã hợp lệ giảm 10%, When áp mã, Then tổng tiền giảm đúng và do server tính; mã hết lượt bị từ chối với lý do (AC-BKG-053).

### US-BKG-029 — Xác nhận và chuyển sang thanh toán
**As a** Customer, **I want** xem lại toàn bộ thông tin và số tiền rồi xác nhận một lần trước khi thanh toán, **so that** tôi không bị trừ tiền khác với số đã thấy.
- Given đơn đầy đủ thông tin, When xác nhận, Then được chuyển sang trang thanh toán; nếu giá vừa đổi thì phải xem lại (AC-BKG-054).
- Given vé miễn phí, When xác nhận, Then đơn hoàn tất ngay mà không qua thanh toán (AC-BKG-055).

### US-BKG-030 — Xem lịch sử mua vé
**As a** Customer, **I want** xem các đơn sắp diễn ra và đã qua, tìm theo mã đơn hoặc tên sự kiện, **so that** tôi nhanh chóng tìm lại vé đã mua.
- Given tôi có 12 đơn, When chọn "Sắp diễn ra" và tìm "Hà Nội", Then chỉ thấy đơn của tôi khớp điều kiện (AC-BKG-056).

### US-BKG-031 — Tìm đơn để hỗ trợ khách
**As an** Operator, **I want** tìm đơn theo mã đơn, email hoặc nhãn ghế với dữ liệu cá nhân được che, **so that** tôi hỗ trợ khách nhanh mà không lộ thông tin.
- Given khách cung cấp email, When tìm theo email đầy đủ, Then thấy đơn với email đã che và lượt tìm được ghi audit; tìm theo mẫu `*@gmail.com` bị từ chối (AC-BKG-057).

### US-BKG-032 — Xử lý đơn bất thường
**As an** Operator, **I want** một hàng việc các đơn bất thường với hành động xử lý được định nghĩa sẵn, **so that** mọi khách bị ảnh hưởng (trả tiền mà chưa có vé, thanh toán muộn…) đều được xử lý và có lịch sử.
- Given đơn đã thanh toán sau khi hết hạn giữ ghế, When tôi chọn "Yêu cầu hoàn tiền" có lý do, Then yêu cầu được gửi MOD-08 và anomaly chuyển `RESOLVED`; không có hành động "đặt đã thanh toán" (AC-BKG-058).

### US-BKG-033 — Phát hành vé mời
**As an** Organizer, **I want** phát hành vé mời từ ghế đã để dành cho nhà tài trợ, **so that** khách mời nhận vé hợp lệ mà ghế không lọt ra bán công khai.
- Given 4 ghế `RESERVED` cho nhà tài trợ, When phát hành cho tài khoản khách mời, Then đơn vé mời 0 đồng `PAID`, ghế `SOLD`, vé được phát hành (AC-BKG-059); Organizer tổ chức khác nhận 404 (AC-BKG-060).

### US-BKG-034 — Đánh dấu ghế bảo trì và ghế để dành
**As a** Venue Manager, **I want** đánh dấu ghế hỏng là đang bảo trì, **so that** không ai mua phải ghế hỏng.
**As an** Organizer, **I want** để dành ghế cho khách mời với ghi chú đối tượng, **so that** ghế không được bán công khai.
- Given ghế `AVAILABLE`, When Venue Manager đặt bảo trì / Organizer để dành, Then ghế `MAINTENANCE` / `RESERVED`; Organizer đặt bảo trì bị 403 (AC-BKG-042).

### US-BKG-035 — Tải lại trang vẫn giữ giỏ hàng
**As a** Customer, **I want** tải lại trang hoặc mở lại trình duyệt mà vẫn thấy giỏ hàng và đúng bước checkout, **so that** tôi không mất ghế vì lỡ tay.
- Given giỏ có 2 ghế ở bước "Thông tin", When nhấn F5, Then trang khôi phục giỏ, bước, countdown theo server (AC-BKG-036).

### US-BKG-036 — Hệ thống tự phục hồi sau sự cố máy chủ
**As a** Customer, **I want** sau khi máy chủ khởi động lại, sơ đồ và giỏ hàng của tôi hiển thị đúng, **so that** tôi không thấy ghế "ma".
- Given máy chủ khởi động lại khi tôi đang xem sơ đồ, When WebSocket kết nối lại, Then tôi nhận yêu cầu tải snapshot mới (AC-BKG-039); giao dịch dở dang được reconcile trước khi hệ thống nhận ghi (AC-BKG-041).

### US-BKG-037 — Thấy phí dịch vụ và tổng thanh toán rõ ràng
**As a** Customer, **I want** thấy giá vé, giảm giá, phí dịch vụ và tổng tiền tách dòng, **so that** tôi biết mình trả cho những gì.
- Given đơn 2 vé 1.200.000đ, phí 5% theo chính sách hiện hành, When xem bước xác nhận, Then thấy từng dòng do server tính và tổng đúng công thức (AC-BKG-034).

### US-BKG-038 — Bấm nhiều lần hoặc thao tác song song không gây lỗi
**As a** Customer, **I want** bấm "Xác nhận" hai lần hoặc sửa đơn ở hai tab mà không tạo hiệu ứng kép, **so that** tôi không bị trừ tiền/voucher hai lần.
- Given hai tab sửa người tham dự cùng lúc, When tab thứ hai lưu, Then bị báo xung đột (AC-BKG-037); double-click "Xác nhận" chỉ tạo một lần xác nhận (AC-BKG-038).

### US-BKG-039 — Thấy đúng 8 trạng thái ghế
**As a** Customer, **I want** sơ đồ phân biệt ghế trống, đang giữ, đã bán, không mở bán và ghế có tầm nhìn hạn chế, **so that** tôi chỉ chọn được ghế thực sự mua được.
- Given suất diễn có ghế ở cả 8 trạng thái, When xem sơ đồ, Then chỉ ghế `AVAILABLE` chọn được, giỏ thêm được ghế và vé khu đứng (AC-BKG-031, 033); tổng hợp tồn kho đếm đúng 8 trạng thái (AC-BKG-035).

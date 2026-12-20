# User Stories — MOD-05 Virtual Waiting Room (WRM)

> Trạng thái: Tài liệu dự kiến (Planned) — chưa triển khai. Module: [README](README.md).

Epic: **E1 Trải nghiệm chờ** (khách), **E2 Tiếp nhận & token** (khách + hệ thống), **E3 Vận hành phòng chờ** (Organizer/Operator/Analyst/Super Admin).
US-WRM-001..012 tương ứng 1:1 với FEAT-WRM-001..012; US-WRM-013..016 bổ sung; US-WRM-017..028 bổ sung theo đặc tả v2 (FEAT-WRM-013..018 và các FEAT mở rộng). Cột Priority ghi Phase của module (Phase 2).

## 1. Danh sách

| US | Epic | Feature | Priority | Story | Diễn giải | Dependencies |
|---|---|---|---|---|---|---|
| US-WRM-001 | E1 | FEAT-WRM-001 | Phase 2 | As a **Customer/Guest**, I want to join the waiting room of a hot performance, so that I get a fair turn instead of refreshing the booking page. | Khách vào hàng đợi khi suất diễn mở bán đông người | MOD-02 (performance), MOD-01 |
| US-WRM-002 | E1 | FEAT-WRM-002 | Phase 2 | As a **Customer**, I want a fixed queue number, so that I know my order cannot be changed by anyone. | Số thứ tự cố định, không ai chen ngang | — |
| US-WRM-003 | E1 | FEAT-WRM-003 | Phase 2 | As a **Customer**, I want to see roughly how many people are ahead of me, so that I don't need to reload the page. | Vị trí cập nhật tự động | WebSocket (MOD-14) |
| US-WRM-004 | E1 | FEAT-WRM-004 | Phase 2 | As a **Customer**, I want an estimated waiting time range, so that I can decide whether to keep waiting. | ETA dạng khoảng, nói rõ khi không ước tính được | US-WRM-005 |
| US-WRM-005 | E2 | FEAT-WRM-005 | Phase 2 | As a **Customer**, I want to be let into seat selection with a time-limited pass when it's my turn, so that I can choose seats without competing with the whole crowd. | Được cấp quyền vào trang chọn ghế trong 10 phút | MOD-04 |
| US-WRM-006 | E2 | FEAT-WRM-006 | Phase 2 | As the **platform**, I want to throttle excessive requests, so that the waiting room itself never collapses at sales opening. | Giới hạn tần suất join/poll | MOD-14 |
| US-WRM-007 | E1 | FEAT-WRM-007 | Phase 2 | As a **Customer** on an unstable mobile network, I want to keep my place after a short disconnection, so that I don't lose my turn. | Rớt mạng ngắn không mất chỗ | — |
| US-WRM-008 | E2 | FEAT-WRM-008 | Phase 2 | As an **Organizer**, I want one person to hold only one place per performance queue, so that multi-tab users and bots don't crowd out real fans. | Một người một lượt | MOD-01 |
| US-WRM-009 | E3 | FEAT-WRM-009 | Phase 2 | As an **Operator**, I want to change the admission rate during a sale, so that the booking engine stays within capacity. | Điều tốc khi hệ thống chậm hoặc khỏe | MOD-04 số liệu |
| US-WRM-010 | E3 | FEAT-WRM-010 | Phase 2 | As an **Operator**, I want a live dashboard of the queue, so that I can detect problems early. | Dashboard thời gian thực | MOD-14 metrics |
| US-WRM-011 | E3 | FEAT-WRM-011 | Phase 2 | As an **Organizer**, I want to enable and schedule a waiting room for my performance, so that it opens automatically before sales start. | Bật và lên lịch phòng chờ | MOD-02 |
| US-WRM-012 | E2 | FEAT-WRM-012 | Phase 2 | As the **Booking Engine**, I want to verify admission tokens, so that only admitted users can create holds. | MOD-04 xác minh token | MOD-04 |
| US-WRM-013 | E3 | FEAT-WRM-011 | Phase 2 | As an **Operator**, I want to pause admission immediately with a reason, so that I can protect the system during an incident. | Tạm dừng khẩn cấp có audit | — |
| US-WRM-014 | E3 | FEAT-WRM-010 | Phase 2 | As an **Analyst**, I want aggregated queue metrics (no personal data), so that I can evaluate abandonment and conversion. | Số liệu tổng hợp, không PII | — |
| US-WRM-015 | E1 | FEAT-WRM-003 | Phase 2 | As a **Customer**, I want to be told when tickets are temporarily sold out, so that I can choose to leave or wait for released seats. | Thông báo tạm hết vé | MOD-04 `booking.hold.*` |
| US-WRM-016 | E3 | FEAT-WRM-009 | Phase 2 | As a **Super Admin**, I want to set platform default and hard-cap queue policies, so that no room exceeds system capacity. | Mặc định và trần nền tảng | — |
| US-WRM-017 | E1 | FEAT-WRM-013 | Phase 2 | As a **Customer**, I want to be notified when my turn arrives even if the queue tab is in the background, so that I don't miss my booking window. | Thông báo đến lượt qua in-app/push/email và trình duyệt | MOD-14 Notification Center, MOD-01 tùy chọn thông báo |
| US-WRM-018 | E1 | FEAT-WRM-014 | Phase 2 | As a **Customer** who missed my turn, I want a short chance to return to the front, so that a brief network drop doesn't send me to the back of the queue. | Lỡ lượt được quay lại hàng một lần trong 5 phút | US-WRM-017 |
| US-WRM-019 | E3 | FEAT-WRM-015 | Phase 2 | As an **Operator**, I want admission to slow down automatically when the booking engine is overloaded, so that the sale survives even before I react. | Tự động giảm lưu lượng khi quá tải | MOD-04 số liệu, MOD-14 metrics |
| US-WRM-020 | E3 | FEAT-WRM-016 | Phase 2 (kích hoạt cùng MOD-16) | As an **Organizer**, I want a priority queue with classes (accessibility, member presale, general), so that priority groups get a fair share of each admission batch. | Hàng đợi ưu tiên theo lớp do MOD-16 tính | MOD-16 FAE |
| US-WRM-021 | E3 | FEAT-WRM-016 | Phase 2 (kích hoạt cùng MOD-16) | As an **Organizer**, I want people who join before sales open to be ordered randomly, so that arriving earliest or using bots gives no advantage. | Hàng đợi ngẫu nhiên trước giờ mở bán | MOD-16 FAE |
| US-WRM-022 | E3 | FEAT-WRM-017 | Phase 2 | As an **Organizer**, I want a separate queue for each sales phase, including a members-only phase, so that presale buyers are not crowded out by the public. | Hàng đợi theo đợt và hàng đợi thành viên | MOD-02 `sales_phases`, MOD-16 |
| US-WRM-023 | E1 | FEAT-WRM-018 | Phase 2 | As a **Customer**, I want to be warned before my maximum waiting time runs out, so that I know my chances and am not kept waiting forever. | Thời gian chờ tối đa và cảnh báo | US-WRM-017 |
| US-WRM-024 | E1 | FEAT-WRM-002 | Phase 2 | As a **Customer**, I want a short queue code I can read to support staff, so that they can check my queue history when I complain. | Mã hàng đợi để tra cứu hỗ trợ | MOD-09 Customer Support |
| US-WRM-025 | E2 | FEAT-WRM-005 | Phase 2 | As a **Customer** waiting in line, I want access slots to be freed as soon as admitted buyers finish paying, so that the queue moves faster. | Thu hồi quyền khi đơn đã thanh toán | MOD-04 `booking.order.paid` |
| US-WRM-026 | E1 | FEAT-WRM-007 | Phase 2 | As a **Customer**, I want to keep my place when I reload the page, so that pressing F5 never costs me my turn. | Giữ vị trí khi tải lại trang | — |
| US-WRM-027 | E3 | FEAT-WRM-010 | Phase 2 | As an **Organizer**, I want a read-only queue dashboard for my performance with average wait and a traffic chart, so that I can follow the sale without access to operational controls. | Dashboard chỉ đọc trên Organizer Portal | — |
| US-WRM-028 | E3 | FEAT-WRM-009 | Phase 2 | As an **Operator**, I want to tune operational parameters (concurrency, grace, max wait, overload guard) during a sale, so that I can react without stopping the room. | Điều chỉnh tham số vận hành trực tiếp | — |

## 2. Acceptance Criteria (Given/When/Then)

| US | Given | When | Then | AC |
|---|---|---|---|---|
| US-WRM-001 | Room `OPEN` | Khách bấm "Mua vé" | Nhận entry `WAITING`, số thứ tự, vị trí; room chưa mở → thấy đếm ngược | AC-WRM-001, AC-WRM-002 |
| US-WRM-002 | 2 khách join lần lượt | Hệ thống cấp số | Người join trước có số nhỏ hơn; số không đổi đến khi entry kết thúc | AC-WRM-003 |
| US-WRM-003 | Entry `WAITING`, WS kết nối | Tick tiếp nhận chạy | Vị trí hiển thị giảm hoặc giữ nguyên, cập nhật ≤ 5 giây sau tick | AC-WRM-004 |
| US-WRM-004 | Room đang tiếp nhận | Khách xem SCR-WRM-001 | Thấy ETA khoảng phút; khi tạm dừng thấy "chưa thể ước tính" | AC-WRM-005 |
| US-WRM-005 | Entry đến lượt | Khách claim | Nhận token hạn 600 giây kể từ lúc được tiếp nhận; quá hạn phải xếp lại | AC-WRM-006, AC-WRM-007 |
| US-WRM-006 | Một visitor gửi join liên tục | Vượt ngưỡng | Nhận 429 với `Retry-After` | AC-WRM-008 |
| US-WRM-007 | Khách mất mạng 60 giây | Kết nối lại | Cùng entry, cùng số; quá 120 giây lúc đến lượt → bị bỏ qua | AC-WRM-009, AC-WRM-010 |
| US-WRM-008 | Khách mở 2 tab | Tab 2 join | Cùng 1 entry; tab 1 nhận "phiên mở ở nơi khác" | AC-WRM-011, AC-WRM-012 |
| US-WRM-009 | Operator trên SCR-WRM-004 | Đặt tốc độ trong biên + lý do | Tick kế tiếp dùng tốc độ mới; có audit | AC-WRM-013, AC-WRM-014 |
| US-WRM-010 | Phòng đang chạy | Mở dashboard | Thấy số chờ, tiếp nhận/phút, bỏ cuộc, token hết hạn | AC-WRM-015 |
| US-WRM-011 | Performance `SCHEDULED` | Organizer bật phòng và lên lịch | Room `OPEN` đúng `opens_at`; tiếp nhận khi `sales_opened` | AC-WRM-016, AC-WRM-017 |
| US-WRM-012 | Token của user A | User B gửi kèm khi tạo hold | MOD-04 từ chối `WRM_TOKEN_SUBJECT_MISMATCH` | AC-WRM-018, AC-WRM-019 |
| US-WRM-013 | Room `OPEN` | Operator `pause` có lý do | Quota = 0 từ tick kế tiếp; khách thấy tạm dừng; audit | AC-WRM-016 |
| US-WRM-014 | Analyst cấp tổ chức | Mở số liệu | Chỉ thấy số tổng hợp; gọi danh sách entry → 403 | AC-WRM-015, AC-WRM-020 |
| US-WRM-015 | Không còn ghế và hold | Tick chạy | Khách nhận `SOLD_OUT`; ghế trả về → tiếp nhận lại | AC-WRM-004 |
| US-WRM-016 | Super Admin | Đặt hard cap 6.000/phút | Room tạo sau áp dụng; Operator đặt vượt → 422 | AC-WRM-013 |
| US-WRM-017 | Customer bật push, tab ở nền | Entry chuyển `ADMITTED` | Nhận đúng 1 thông báo kèm deep link tới SCR-WRM-002; guest chỉ nhận qua trình duyệt | AC-WRM-021 |
| US-WRM-018 | Customer mất mạng lúc đến lượt | Kết nối lại trong 5 phút và bấm "Quay lại hàng" | Entry `WAITING` với số cũ, được tiếp nhận ở tick kế tiếp; lần lỡ thứ hai thì kết thúc | AC-WRM-022, AC-WRM-023 |
| US-WRM-019 | Room `OPEN`, p95 tạo hold vượt ngưỡng | Guard chạy | Tốc độ hiệu lực giảm một nửa; nghiêm trọng thì dừng tiếp nhận với lý do `OVERLOAD`; Operator nhận cảnh báo | AC-WRM-024 |
| US-WRM-020 | Room `PRIORITY` liên kết policy MOD-16 | Tick tiếp nhận | Số người mỗi lớp theo kế hoạch lô của MOD-16, trong lớp theo thứ tự khóa | AC-WRM-025 |
| US-WRM-021 | Room `RANDOMIZED_PRE_OPEN` | Khách join trong cửa sổ trước giờ mở bán | Không thấy vị trí cho tới khi cửa sổ đóng; sau đó thứ tự theo khóa ngẫu nhiên, người đến sau xếp sau | AC-WRM-026 |
| US-WRM-022 | Đợt thành viên có phòng riêng | Khách không phải thành viên join | Bị từ chối `WRM_NOT_ELIGIBLE`; đợt đóng thì phòng đóng, khách được báo đợt kế tiếp | AC-WRM-027, AC-WRM-028 |
| US-WRM-023 | Room `max_wait_minutes = 60` | Khách chờ 55 phút thời gian tiếp nhận | Nhận cảnh báo; tới 60 phút entry `EXPIRED`; thời gian tạm dừng không tính | AC-WRM-029 |
| US-WRM-024 | Khách có `queueCode` | Operator tra theo mã kèm `caseRef` | Thấy entry đã che PII; không có `caseRef` → 422 | AC-WRM-030 |
| US-WRM-025 | `max_concurrent_admitted` đã đầy | Một người được tiếp nhận thanh toán xong | Token của họ bị thu hồi, tick kế tiếp tiếp nhận thêm người | AC-WRM-031 |
| US-WRM-026 | Entry `WAITING` | Khách nhấn F5 hoặc mở lại tab | Cùng entry, cùng số và mã | AC-WRM-032 |
| US-WRM-027 | Organizer của tổ chức | Mở SCR-WRM-007 | Thấy KPI và biểu đồ lưu lượng, không có nút điều khiển; phòng của tổ chức khác → 404 | AC-WRM-033 |
| US-WRM-028 | Room `OPEN` | Operator tăng `max_concurrent_admitted` có lý do | Hiệu lực từ tick kế tiếp, có audit; giảm grace → 409 | AC-WRM-034 |

## 3. Definition of Done (áp dụng mọi US của module)

- Code + unit test cho domain rule liên quan (BR được liệt kê trong feature); integration test với PostgreSQL (Testcontainers).
- Test case liên kết trong [test-cases.md](test-cases.md) chuyển từ `⬜ Planned` sang có bằng chứng thực thi.
- API khớp [api-specification.md](api-specification.md), lỗi theo RFC 9457 với mã `WRM_*`.
- Audit log cho thao tác vận hành; metrics xuất hiện trên SCR-WRM-004.
- Cập nhật `Implementation Status` trong [features.md](features.md) và [PROGRESS.md](../../../../PROGRESS.md) chỉ khi có bằng chứng.

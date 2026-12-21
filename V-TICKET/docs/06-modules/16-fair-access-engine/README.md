# MOD-16 — Fair Access Engine (FAE)

| Thuộc tính | Giá trị |
|---|---|
| Module ID | MOD-16 |
| Mã | `FAE` |
| Tên (EN) | Fair Access Engine |
| Tên (VN) | Bộ máy phân phối quyền truy cập công bằng |
| Nhóm | G. Module đặc trưng — ⭐ module điểm nhấn thứ 8 theo đặc tả v2 (mục XI, là đề xuất) |
| Đặc tả v2 | [product-specification-v2.md](../../04-requirements/product-specification-v2.md) mục **M16. Fair Access Engine** (16.1 Fairness Policy, 16.2 Anti-abuse, 16.3 Fair Queue, 16.4 Fairness Analytics); ánh xạ từng gạch đầu dòng: [features.md §Ánh xạ đặc tả v2](features.md#ánh-xạ-đặc-tả-v2) |
| MOD cũ | MOD-08 (thư mục `08-fair-access-engine`, đổi số theo [spec-v2-mapping §1](../../04-requirements/spec-v2-mapping.md#1-đánh-số-module)) |
| Role theo đặc tả v2 | Customer, Operator, Admin; role liên quan khác: Guest (xem quy tắc, kiểm chứng), Organizer (cấu hình chính sách cho sự kiện của mình), Analyst (phân tích), Super Admin (template nền tảng, bộ luật rủi ro) |
| Bounded Context | Inventory & Booking (cùng MOD-04 BKG, MOD-05 WRM) — xem [domain-model.md](../../08-system-design/domain-model.md) |
| Phase | **Phase 4 — Nghiệp vụ nâng cao** ([spec-v2-mapping §2](../../04-requirements/spec-v2-mapping.md#2-ưu-tiên-5-phase-thay-cho-mvpp1p2)); bản trước ghi P1 theo mindmap gốc (đánh số cũ) M08 — [v-ticket.md](../../mindmap/v-ticket.md). Weighted Lottery/Hybrid (cần mô phỏng MOD-19) và tín hiệu ML (MOD-11) chỉ đầy đủ khi các module Phase 5 sẵn sàng |
| Trạng thái thực tế | ⬜ Not Started (Planned) — chỉ có tài liệu, chưa có code, bảng dữ liệu hay API |

## 1. Mô tả

FAE quyết định **thứ tự** và **tư cách (eligibility)** của người mua khi mở bán một đợt (`sales_phase`): ai được vào trước, ai trúng lottery, ai thuộc quota nào. Theo đặc tả v2, FAE còn sở hữu **chính sách công bằng** (giới hạn vé theo tài khoản/sự kiện/nhiều đơn, giới hạn giữ ghế và phiên mua đồng thời, quyền mua thành viên và nhóm khách), **chống lạm dụng** (phát hiện nhiều tab, giữ–thả ghế, bot, đơn không thanh toán, đầu cơ; chấm điểm rủi ro; xác minh bổ sung; tạm hạn chế; khiếu nại) và **phân tích công bằng** (phân bố vé, mức tập trung, tỷ lệ từ chối, cảnh báo nhầm, so sánh chính sách). FAE **không** tự cho người dùng vào bán — việc admission (phát `admission_token`, quản lý `queue_entries`) do [MOD-05 WRM](../05-virtual-waiting-room/README.md) thực thi; việc giữ ghế do [MOD-04 BKG](../04-booking-engine/README.md) thực thi — cả hai gọi FAE tại các điểm kiểm tra.

## 2. Mục tiêu nghiệp vụ và vấn đề

| Vấn đề (mindmap gốc (đánh số cũ) M08 — "Why"; đặc tả v2 §16) | FAE giải quyết bằng |
|---|---|
| Tải đột biến khi mở bán (mục tiêu nghiên cứu 200.000 người truy cập, 50.000 đồng thời — **chưa đạt, là target benchmark**) khiến "ai bấm nhanh hơn thắng" — lợi thế cho bot và mạng nhanh | Time Window ngẫu nhiên hóa, Lottery, loại bot/trùng trước khi bốc thăm |
| "Chính sách bán dựa trên cảm tính" | Chính sách được cấu hình tường minh, mô phỏng trước (MOD-19), đo bằng chỉ số công bằng |
| Người mua nghi ngờ kết quả bị can thiệp | Ngẫu nhiên kiểm chứng được (commit-reveal), kết quả bất biến sau công bố, kiểm toán công khai |
| Nhóm ưu tiên (khách cần hỗ trợ tiếp cận, hội viên) bị lấn át | Priority Queue có chống đói (anti-starvation), Quota Allocation, quyền mua theo nhóm khách |
| Gom vé bằng nhiều đơn, nhiều tài khoản, nhiều tab; giữ–thả ghế; đầu cơ | Giới hạn tích lũy, một vị trí mỗi cụm danh tính, bộ phát hiện + điểm rủi ro + hạn chế tạm thời |
| Người dùng hợp lệ bị chặn nhầm | Xác minh bổ sung thay vì chặn ngay, hạn chế có thời hạn, khiếu nại do người khác xét, đo tỷ lệ cảnh báo nhầm |

## 3. Giá trị và đối tượng

| Đối tượng | Giá trị |
|---|---|
| ROLE-01 Guest | Đọc quy tắc công khai, kiểm chứng kết quả bốc thăm |
| ROLE-02 Customer | Cơ hội minh bạch, tự xác minh kết quả bốc thăm, biết hạn mức còn lại, xác minh/khiếu nại khi bị hạn chế |
| ROLE-03 Organizer | Chọn chiến lược phân phối phù hợp, so sánh bằng mô phỏng trước khi áp dụng |
| ROLE-07 Operator | Tạm dừng khẩn cấp có audit, giám sát, loại entry gian lận, xử lý hồ sơ rủi ro, xét khiếu nại |
| ROLE-08 Analyst | Báo cáo công bằng (Jain's index, tỉ lệ thành công theo cohort) |
| ROLE-09 Admin | Kiểm toán kết quả, không can thiệp kết quả đã công bố; quản lý bộ luật rủi ro; xem xét lại khiếu nại |

## 4. Chức năng chính (20)

| FEAT | Chức năng | Phase | Đặc tả v2 |
|---|---|---|---|
| FEAT-FAE-001 | FIFO | Phase 4 | 16.3 |
| FEAT-FAE-002 | Lottery | Phase 4 | 16.3 |
| FEAT-FAE-003 | Weighted Lottery | Phase 4 (kích hoạt cần MOD-19, Phase 5) | — (giữ từ bản trước) |
| FEAT-FAE-004 | Time Window (+ pre-queue) | Phase 4 | 16.3 |
| FEAT-FAE-005 | Priority Queue | Phase 4 | 16.1 |
| FEAT-FAE-006 | Quota Allocation (theo nhóm khách) | Phase 4 | 16.1, 16.3 |
| FEAT-FAE-007 | Hybrid Queue | Phase 4 (kích hoạt cần MOD-19, Phase 5) | — (giữ từ bản trước) |
| FEAT-FAE-008 | Cấu hình chính sách (+ công khai quy tắc) | Phase 4 | 16.1, 16.3 |
| FEAT-FAE-009 | Mô phỏng chính sách | Phase 4 (chạy khi MOD-19 sẵn sàng) | 16.4 (gián tiếp) |
| FEAT-FAE-010 | Đánh giá tính công bằng (mở rộng chỉ số) | Phase 4 | 16.4 |
| FEAT-FAE-011 | Kiểm toán kết quả | Phase 4 | — (giữ từ bản trước) |
| FEAT-FAE-012 | Giới hạn mua theo tài khoản, sự kiện, nhiều đơn | Phase 4 | 16.1 |
| FEAT-FAE-013 | Giới hạn lượt giữ ghế và phiên mua đồng thời | Phase 4 | 16.1 |
| FEAT-FAE-014 | Quyền mua thành viên và nhóm khách | Phase 4 | 16.1, 16.3 |
| FEAT-FAE-015 | Phát hiện hành vi lạm dụng | Phase 4 | 16.2 |
| FEAT-FAE-016 | Chấm điểm rủi ro | Phase 4 | 16.2 |
| FEAT-FAE-017 | Xác minh bổ sung và tạm hạn chế | Phase 4 | 16.2 |
| FEAT-FAE-018 | Khiếu nại và xem xét lại | Phase 4 | 16.2 |
| FEAT-FAE-019 | Chống chiếm nhiều vị trí và tái sử dụng quyền truy cập | Phase 4 | 16.3 |
| FEAT-FAE-020 | So sánh hiệu quả chính sách công bằng | Phase 4 | 16.4 |

Chi tiết và bảng ánh xạ 30 gạch đầu dòng đặc tả v2: [features.md](features.md). Ghi chú: MOD-05 WRM (Phase 2) mặc định xếp hàng FIFO khi **chưa có** chính sách FAE; FAE (Phase 4) chính thức hóa FIFO thành một chiến lược có cấu hình, kiểm toán. Thứ tự trong Phase 4 đề xuất: 001/002/004/006/008/011/012/013 → 014/015/016/017/018/019 → 005/010/020 → 003/007/009 (phụ thuộc MOD-19).

## 5. Phạm vi

| Trong phạm vi | Ngoài phạm vi |
|---|---|
| Chính sách phân phối gắn với một `sales_phase` (`access_policies`) | Phát/hủy `admission_token`, quản lý phòng chờ (MOD-05 WRM) |
| Bốc thăm có seed kiểm chứng (`lottery_draws`, `draw_entries`) | Giữ ghế, tạo đơn (MOD-04 BKG) |
| Khóa ordering key, tư cách, kế hoạch lô admission theo lớp ưu tiên | Phát hiện bot ở tầng mạng/WAF (MOD-14 OPS); FAE chỉ tiêu thụ cờ nghi vấn |
| Bộ đếm quota (`quota_buckets`) | Định giá, áp dụng khuyến mãi hội viên (MOD-07 PRC); cấu hình khuyến mãi (MOD-02 EVT) |
| Giới hạn mua tích lũy, giữ ghế, phiên đồng thời; quyền mua theo cohort | Giới hạn vé **mỗi đơn** `order.max_tickets` (chính sách sự kiện MOD-02, MOD-04 kiểm tra) |
| Bộ phát hiện theo luật, điểm rủi ro, hạn chế tạm thời ≤ 30 ngày, khiếu nại | Mô hình ML phát hiện bất thường (MOD-11 AIM); khóa tài khoản (MOD-01 ACC); thu hồi vé (MOD-09 TKT) |
| Phân tích công bằng, so sánh chính sách | Khung báo cáo/xuất định kỳ (MOD-11 AIM); gửi thông báo (MOD-14 Notification Center); tra cứu/xuất audit toàn hệ thống (MOD-20 TTM) |
| Gọi mô phỏng chính sách qua MOD-19 TWN; tính chỉ số công bằng | Engine mô phỏng (MOD-19 TWN sở hữu) |
| Audit trail và artefact kiểm chứng công khai | Sửa kết quả đã công bố (bị cấm với mọi role) |

## 6. Input / Output

| Input | Nguồn |
|---|---|
| `sales_phases`, `performances`, `ticket_tiers`, `event_policies` (`order.max_tickets`) | MOD-02 EVT |
| Sự kiện `catalog.performance.sales_opened/paused/closed/cancelled/postponed`, `catalog.sales_phase.opened/closed` | MOD-02 EVT |
| `booking.hold.*`, `booking.order.*`; lời gọi `reservePurchaseAllowance` trong transaction hold | MOD-04 BKG |
| `resale.listing.created` | MOD-10 RSL |
| `ml.anomaly.detected` (Phase 5) | MOD-11 AIM |
| `payment.refund.succeeded` | MOD-08 PAY |
| Ngữ cảnh queue entry (userId, joinedAt, cờ nghi vấn bot) | MOD-05 WRM (gọi đồng bộ) |
| Sự kiện `booking.hold.created/released/expired`, `booking.order.paid` | MOD-04 BKG |
| Thuộc tính người dùng (xác thực email/điện thoại, hạng hội viên, cờ hỗ trợ tiếp cận đã xác minh), `identity.user.locked` | MOD-01 ACC |
| Kết quả mô phỏng `simulation.run.completed` | MOD-19 TWN |

| Output | Đích |
|---|---|
| Ordering key / lớp ưu tiên / kế hoạch lô admission / tư cách | MOD-05 WRM |
| Kết quả quota reserve/release | MOD-04 BKG |
| `access.draw.completed`, `access.risk.flagged`, `access.restriction.applied` (canonical) và các event nội bộ `access.*` | WRM, MOD-14 Notification Center, MOD-11, MOD-09, TTM (event log) |
| Kết quả hạn mức/hạn chế/quyền mua tại điểm kiểm tra | MOD-04 BKG, MOD-05 WRM |
| Báo cáo công bằng, artefact kiểm chứng (seed, commitment, entries hash) | Organizer, Analyst, công chúng |

## 7. Phụ thuộc chính

MOD-01 ACC, MOD-02 EVT, MOD-04 BKG, MOD-05 WRM, MOD-08 PAY, MOD-09 TKT, MOD-10 RSL, MOD-11 AIM, MOD-14 OPS, MOD-19 TWN, Shared kernel (`audit_logs`, `domain_events`, `outbox_messages`, `processed_events`). Luồng end-to-end: WF07 (WF-GEN-007) [wf07-waiting-room.md](../../07-workflows/wf07-waiting-room.md), WF26 (WF-GEN-026) [wf26-anomaly-detection.md](../../07-workflows/wf26-anomaly-detection.md). Chi tiết: [dependencies.md](dependencies.md).

## 8. Bộ tài liệu

| File | Nội dung |
|---|---|
| [features.md](features.md) | Ánh xạ đặc tả v2 (30 gạch đầu dòng) + 20 feature đầy đủ template |
| [roles-permissions.md](roles-permissions.md) | Ma trận 10 role, PERM-FAE-001..030 |
| [business-rules.md](business-rules.md) | BR-FAE-001..040 có phân loại |
| [use-cases.md](use-cases.md) | UC-FAE-001..024 |
| [user-stories.md](user-stories.md) | US-FAE-001..028 |
| [workflows.md](workflows.md) | WF-FAE-001..010, liên kết WF05, WF07, WF11, WF26, WF29, WF30 |
| [state-machine.md](state-machine.md) | Access Policy, Lottery Draw, Draw Entry, Quota Bucket, Purchase Limit Policy, Purchase Entitlement, Access Position, Risk Assessment, Access Restriction, Access Appeal, Risk Rule Set |
| [data-model.md](data-model.md) | 4 bảng sở hữu + 9 bảng đề xuất theo đặc tả v2 (13) |
| [api-specification.md](api-specification.md) | API-FAE-001..048 (41 REST + 7 service interface nội bộ), domain events, WebSocket, mã lỗi |
| [ui-ux.md](ui-ux.md) | SCR-FAE-001..020 theo 6 portal |
| [validations.md](validations.md) | Validation theo tầng |
| [edge-cases.md](edge-cases.md) | EC-FAE-001..026 |
| [dependencies.md](dependencies.md) | Upstream/downstream, events |
| [test-cases.md](test-cases.md) | TC-FAE-001..086 (dự kiến, chưa chạy) |
| [acceptance-criteria.md](acceptance-criteria.md) | AC-FAE-001..048 |
| [technical-design.md](technical-design.md) | Thiết kế kỹ thuật đề xuất |
| [algorithms.md](algorithms.md) | Thuật toán xếp thứ tự, bốc thăm, quota, chỉ số công bằng; A9–A13 chấm điểm rủi ro, bộ phát hiện, chỉ số tập trung, khóa cụm, so sánh |
| [complexity-analysis.md](complexity-analysis.md) | Độ phức tạp thời gian/bộ nhớ |
| [benchmark-plan.md](benchmark-plan.md) | Kế hoạch benchmark (chưa có kết quả) |

Không bỏ qua file chuẩn nào. Lý thuyết chung: [11-algorithms/fairness.md](../../11-algorithms/fairness.md), [11-algorithms/queue-management.md](../../11-algorithms/queue-management.md).

## 9. Quyết định còn mở

| ID tạm | Câu hỏi | Đề xuất |
|---|---|---|
| D-FAE-01 | Có trộn giá trị public randomness beacon (công bố sau khi đóng đăng ký) vào seed không? | Có, nếu PoC cho thấy khả thi; nếu không, dùng commit-reveal thuần + rủi ro insider ghi nhận |
| D-FAE-02 | Nguồn dữ liệu xác minh "hỗ trợ tiếp cận" cho lớp ưu tiên | Organizer xác minh thủ công, ACC lưu cờ đã xác minh |
| D-FAE-03 | Quota chế độ `SEAT_RESERVED` dùng `performance_seats.status=BLOCKED` lý do `QUOTA` (MOD-04) — cần MOD-04 đồng ý API block/unblock | Dùng service interface BKG, không ghi trực tiếp |
| D-FAE-04 | Lưu seed bí mật: secret của ứng dụng hay KMS | Phụ thuộc hạ tầng MOD-14; tối thiểu mã hóa AES-256-GCM với khóa ngoài DB |
| D-FAE-05 | Bộ đếm cửa sổ của bộ phát hiện: truy vấn `domain_events` hay bảng bộ đếm riêng | Bắt đầu bằng truy vấn `domain_events` có index; thêm bảng nếu benchmark S8 cho thấy chậm |
| D-FAE-06 | BR-FAE-016 yêu cầu mô phỏng MOD-19 (Phase 5) để kích hoạt Weighted/Hybrid, trong khi FAE thuộc Phase 4 | Phase 4 giao FIFO, Lottery, Time Window (+ pre-queue), Priority, Quota; Weighted/Hybrid mở khi MOD-19 có |
| D-FAE-07 | Thử thách chống bot tương tác: tự xây hay dịch vụ ngoài | Đề xuất OTP lại qua MOD-01 làm mặc định (không phụ thuộc bên thứ ba); thử thách tương tác là tùy chọn cần ADR nếu dùng dịch vụ ngoài |
| D-FAE-08 | Nguồn `deviceHash` cho khóa cụm (MOD-05 sinh từ cookie ký/visitor id hay dấu vân tay trình duyệt) | Ưu tiên `visitor_id` ký HMAC sẵn có của MOD-05, tránh thu thập dấu vân tay chi tiết |

### Nghiệm thu lát cắt đầu tiên

Kiểm TC-FAE-001/002 với thời gian vào trùng nhau. Lặp lại trên cùng snapshot để đối chiếu thứ tự. Quyết định thứ tự không phải quyền sở hữu ghế. BKG phải kiểm lại suất, hạn và phạm vi trước khi giữ.

Tra [quyền](roles-permissions.md), [ca kiểm thử](test-cases.md) và [điều kiện hoàn thành](../../17-planning/definition-of-done.md).

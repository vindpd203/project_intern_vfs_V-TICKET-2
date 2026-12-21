# README — MOD-05 Virtual Waiting Room (WRM)

> Trạng thái: Tài liệu dự kiến (Planned) — chưa triển khai. Module: [README](README.md).

## 1. Định danh

| Thuộc tính | Giá trị |
|---|---|
| Module ID | MOD-05 |
| Mã | WRM |
| Tên tiếng Anh | Virtual Waiting Room |
| Tên tiếng Việt | Hệ thống phòng chờ trực tuyến (phòng chờ ảo) |
| Nhóm | B. Bán vé & phân phối |
| Bounded Context | Inventory & Booking ([domain-model §1](../../08-system-design/domain-model.md)) |
| Phase | **Phase 2 — Hoàn thiện hệ thống bán vé** ([spec-v2-mapping.md §2](../../04-requirements/spec-v2-mapping.md)); trong mindmap gốc (đánh số cũ) thuộc giai đoạn M2 "Booking realtime + Waiting Room". Chế độ thứ tự ngoài FIFO và hàng đợi thành viên kích hoạt khi MOD-16 FAE có mặt (Phase 4) |
| Đặc tả nguồn | [product-specification-v2.md](../../04-requirements/product-specification-v2.md) mục M05 (5.1 Customer Queue, 5.2 Admission Control, 5.3 Queue Configuration, 5.4 Queue Dashboard); ánh xạ từng bullet: [features.md §Ánh xạ đặc tả v2](features.md#ánh-xạ-đặc-tả-v2) |
| Role theo đặc tả | Customer, Organizer, Operator, Admin (thêm Guest, Analyst, Super Admin theo ma trận quyền) |
| Trạng thái thực tế | ⬜ Not Started (Planned) — chưa có code, bảng, API |

## 2. Mô tả

Phòng chờ ảo đặt **trước** [MOD-04 Booking Engine](../04-booking-engine/README.md) cho các suất diễn "nóng". Khi mở bán, người mua không gọi thẳng API giữ ghế mà vào một hàng đợi theo suất diễn, nhận số thứ tự, theo dõi vị trí/thời gian chờ và chỉ được vào trang chọn ghế khi được cấp **admission token** có chữ ký, có hạn. Tốc độ cấp token được điều tiết theo năng lực của Booking Engine.

| Câu hỏi | Trả lời |
|---|---|
| What | Hàng đợi theo suất diễn + điều tiết tốc độ vào trang chọn ghế bằng token ký số |
| Why | Bảo vệ MOD-04/PostgreSQL khỏi tải đột biến (rủi ro "Tải đột biến khi mở bán" trong mindmap gốc), tạo trải nghiệm minh bạch và thứ tự có thể giải thích |
| Who | Guest, Customer (chờ, nhận thông báo, quay lại hàng); Organizer (cấu hình phòng theo đợt bán, dashboard chỉ đọc); Operator (vận hành, điều tốc, tham số vận hành); Admin (chỉ đọc cấu hình/số liệu); Analyst (số liệu tổng hợp); Super Admin (mặc định nền tảng) |
| When | Từ `opens_at` (mặc định 30 phút trước giờ mở bán của suất/đợt) đến khi suất diễn `SALES_CLOSED`/`CANCELLED`/`POSTPONED` hoặc đợt bán đóng |
| How | Cấp `queue_number` tăng đơn điệu, vòng tiếp nhận (admission tick) mỗi 1 giây theo token bucket, JWS admission token, WebSocket + polling fallback |

## 3. Mục tiêu nghiệp vụ, vấn đề, giá trị

| Mục tiêu | Vấn đề giải quyết | Giá trị |
|---|---|---|
| Hấp thụ tải mở bán (mục tiêu nghiên cứu **200.000 người truy cập khi mở bán** — *chưa đạt, chưa đo*) | Hàng trăm nghìn request giữ ghế cùng giây làm DB quá tải, tăng lỗi và tranh chấp ghế | Booking Engine chỉ nhận số phiên nằm trong năng lực đã hiệu chỉnh |
| Thứ tự minh bạch | Người mua không biết mình có cơ hội hay không, F5 liên tục | Vị trí, ETA, thông báo hết vé rõ ràng |
| Công bằng cơ bản | Một người mở nhiều tab/thiết bị chiếm nhiều lượt | 1 entry hiệu lực / người / phòng; token gắn với tài khoản |
| Vận hành chủ động | Không có "van" điều tiết khi hệ thống suy giảm | Operator tạm dừng/tiếp tục cấp lượt, chỉnh tốc độ và tham số vận hành; chế độ `ADAPTIVE` và bảo vệ quá tải tự động giảm lưu lượng |
| Không bỏ rơi khách | Khách rớt mạng hoặc không thấy màn hình đúng lúc đến lượt | Thông báo đến lượt qua Notification Center MOD-14, cho quay lại hàng một lần sau khi lỡ lượt, thời gian chờ tối đa có cảnh báo |

## 4. Chức năng chính

| FEAT | Chức năng | Mục đặc tả v2 | Phase |
|---|---|---|---|
| FEAT-WRM-001 | Tham gia hàng đợi (gồm rời hàng đợi) | 5.1 | Phase 2 |
| FEAT-WRM-002 | Cấp số thứ tự và mã hàng đợi (FIFO mặc định) | 5.1, 5.3 | Phase 2 |
| FEAT-WRM-003 | Hiển thị vị trí, số người phía trước, cập nhật thời gian thực | 5.1 | Phase 2 |
| FEAT-WRM-004 | Ước tính thời gian chờ | 5.1 | Phase 2 |
| FEAT-WRM-005 | Cấp và thu hồi quyền truy cập (admission token) | 5.2 | Phase 2 |
| FEAT-WRM-006 | Giới hạn lưu lượng | 5.2 | Phase 2 |
| FEAT-WRM-007 | Xử lý mất kết nối và tải lại trang | 5.1 | Phase 2 |
| FEAT-WRM-008 | Phát hiện phiên trùng | (chống lạm dụng, nguồn chỉ số 5.4) | Phase 2 |
| FEAT-WRM-009 | Điều chỉnh tốc độ và tham số vận hành | 5.2, 5.3, 5.4 | Phase 2 |
| FEAT-WRM-010 | Dashboard hàng đợi | 5.4 | Phase 2 |
| FEAT-WRM-011 | Cấu hình và vòng đời phòng chờ (tạm dừng/tiếp tục cấp lượt) | 5.2 | Phase 2 |
| FEAT-WRM-012 | Xác minh admission token cho MOD-04 | 5.2 | Phase 2 |
| FEAT-WRM-013 | Thông báo đến lượt | 5.1 | Phase 2 |
| FEAT-WRM-014 | Xử lý bỏ lượt | 5.1 | Phase 2 |
| FEAT-WRM-015 | Tự động giảm lưu lượng khi quá tải | 5.2 | Phase 2 |
| FEAT-WRM-016 | Hàng đợi ưu tiên và ngẫu nhiên trước giờ mở bán | 5.3 | Phase 2 (khung) · MOD-16 Phase 4 |
| FEAT-WRM-017 | Hàng đợi theo đợt mở bán và hàng đợi thành viên | 5.3 | Phase 2 · thành viên khi MOD-16 Phase 4 |
| FEAT-WRM-018 | Thời gian chờ tối đa | 5.3 | Phase 2 |

Chi tiết: [features.md](features.md).

## 5. Phạm vi

| Trong phạm vi | Ngoài phạm vi |
|---|---|
| Hàng đợi theo suất diễn hoặc theo **đợt mở bán** (tối đa 1 phòng đang chạy / performance) | Tính khóa/lớp thứ tự, lottery, quota, tư cách thành viên — thuộc [MOD-16 FAE](../16-fair-access-engine/README.md) (Phase 4); WRM chỉ thực thi |
| Thứ tự **FIFO** mặc định; ưu tiên/ngẫu nhiên trước giờ mở bán theo khóa của MOD-16 | Chống bot nâng cao (CAPTCHA, proof-of-work) — nhóm chống lạm dụng của MOD-16, chưa chốt |
| Cấp/xác minh admission token | Giữ ghế, chống bán trùng — [MOD-04 BKG](../04-booking-engine/README.md) (INV-001) |
| Điều tốc thủ công + token bucket; `ADAPTIVE`; bảo vệ quá tải tự động | Hạ tầng rate limit ở edge/CDN — [MOD-14 OPS](../14-infrastructure-devops/README.md) |
| Thông báo đến lượt/bỏ lượt/chờ tối đa: phát domain event + template | Gửi thông báo qua kênh (in-app, email, SMS mô phỏng, push) — Notification Center [MOD-14 OPS](../14-infrastructure-devops/README.md) |
| Dashboard hàng đợi (Operations Center + Organizer Portal chỉ đọc) | Báo cáo ngày/tuần/tháng, xuất CSV/Excel/PDF — khung báo cáo [MOD-11 AIM](../11-ai-machine-learning/README.md); mô phỏng hành vi hàng đợi — [MOD-19 TWN](../19-event-digital-twin/README.md) dùng lại thuật toán |

## 6. Input / Output

| Input | Nguồn |
|---|---|
| Performance, trạng thái bán (`ON_SALE`, `SALES_PAUSED`…), giờ mở bán, đợt mở bán (`sales_phases`, tư cách, mã mời) | [MOD-02 EVT](../02-event-management/README.md) qua `catalog.performance.*`, `catalog.sales_phase.*` |
| Danh tính người dùng (JWT) | [MOD-01 ACC](../01-account-identity/README.md) |
| Tín hiệu năng lực bán: ghế còn, hold đang hoạt động, hold chuyển đổi/hết hạn, p95/lỗi tạo hold, đơn đã thanh toán | MOD-04 qua `booking.hold.*`, `booking.order.paid` + truy vấn đọc |
| Metrics pool DB, kết nối WS | MOD-14 OPS (bảo vệ quá tải) |
| Khóa/lớp thứ tự, kế hoạch lô, tư cách (Phase 4) | MOD-16 qua API-FAE-020/021/022 và `access.draw.completed` |

| Output | Đích |
|---|---|
| Admission token (JWS) | Client → MOD-04 xác minh khi tạo hold |
| `queue.entry.joined`, `queue.entry.admitted`, `queue.entry.expired` (+ nội bộ `queue.entry.skipped`, `queue.entry.max_wait_warned`) | Event log, Notification Center MOD-14, MOD-19, MOD-13, MOD-11 |
| WebSocket `queue.position_updated`, `queue.admitted`… | Client |
| Số liệu hàng đợi (`queue_room_metrics`) | Operations Center, Organizer Portal, báo cáo MOD-11 |

## 7. Tài liệu trong module

| File | Nội dung |
|---|---|
| [features.md](features.md) | 18 feature chi tiết (FEAT-WRM-001..018) + ánh xạ 34 bullet đặc tả v2 |
| [roles-permissions.md](roles-permissions.md) | Ma trận quyền 10 role, PERM-WRM-001..013 |
| [business-rules.md](business-rules.md) | BR-WRM-001..034 |
| [use-cases.md](use-cases.md) | UC-WRM-001..016 |
| [user-stories.md](user-stories.md) | US-WRM-001..028 |
| [workflows.md](workflows.md) | WF-WRM-001..014; liên kết WF07, WF05, WF08, WF23, WF26, WF28 |
| [state-machine.md](state-machine.md) | `queue_entries` (gồm `SKIPPED`), `queue_rooms` |
| [data-model.md](data-model.md) | `queue_rooms`, `queue_entries`, `admission_tokens`, `queue_room_metrics` |
| [api-specification.md](api-specification.md) | API-WRM-001..017, WebSocket, domain events |
| [ui-ux.md](ui-ux.md) | SCR-WRM-001..007 (Customer Portal, Organizer Portal, Operations Center, Admin Portal) |
| [validations.md](validations.md) | Kiểm tra dữ liệu theo tầng |
| [edge-cases.md](edge-cases.md) | EC-WRM-001..026 |
| [dependencies.md](dependencies.md) | Upstream/downstream, events |
| [test-cases.md](test-cases.md) | TC-WRM-001..077 (dự kiến, chưa thực thi) |
| [acceptance-criteria.md](acceptance-criteria.md) | AC-WRM-001..034 |
| [technical-design.md](technical-design.md) | Thiết kế kỹ thuật đề xuất |
| [algorithms.md](algorithms.md) | Điều tốc, ước tính ETA, phát hiện phiên trùng, token ký số, bảo vệ quá tải, tiếp nhận theo khóa/lớp MOD-16, bỏ lượt và chờ tối đa |
| [complexity-analysis.md](complexity-analysis.md) | Độ phức tạp thời gian/bộ nhớ |
| [benchmark-plan.md](benchmark-plan.md) | Kế hoạch đo (chưa có kết quả) |

Không bỏ qua file nào trong bộ chuẩn.

## 8. Liên kết

- Quy ước chung: [docs/README.md](../../README.md) · Domain model §3.10: [domain-model.md](../../08-system-design/domain-model.md) · Invariants: [business-invariants.md](../../03-business-analysis/business-invariants.md) · Role: [role-overview.md](../../05-roles-permissions/role-overview.md)
- Luồng liên module: [WF07 (WF-GEN-007) Tham gia phòng chờ](../../07-workflows/wf07-waiting-room.md) · [WF05 (WF-GEN-005)](../../07-workflows/wf05-sales-configuration.md) · Đặc tả: [product-specification-v2.md](../../04-requirements/product-specification-v2.md), [spec-v2-mapping.md](../../04-requirements/spec-v2-mapping.md) · Thuật toán chung: [queue-management.md](../../11-algorithms/queue-management.md) · Redis (chờ PoC-01): [ADR-008](../../18-decisions/ADR-008-redis-usage.md)

### Nghiệm thu lát cắt đầu tiên

Thử TC-WRM-001/002 với cả hai cấu hình đăng nhập. Admission chỉ mở quyền thử giữ chỗ cho đúng suất. Lặp join ở hai tab và thử dùng token ở suất khác, không được tạo thêm quyền mua hoặc bỏ qua hàng đợi. BKG vẫn kiểm tồn khi giữ.

Tra [quyền](roles-permissions.md), [ca kiểm thử](test-cases.md) và [điều kiện hoàn thành](../../17-planning/definition-of-done.md).

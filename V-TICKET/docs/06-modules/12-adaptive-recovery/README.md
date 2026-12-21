# MOD-12 — Adaptive Recovery Engine (RCV)

| Thuộc tính | Giá trị |
|---|---|
| Module ID | MOD-12 (mindmap gốc (đánh số cũ) M17; đặc tả v2: M12) |
| Mã | `RCV` |
| Tên (EN) | Adaptive Recovery Engine ⭐ (điểm nhấn số 1 — đề xuất, chưa kiểm chứng) |
| Tên (VN) | Hệ thống xử lý sự cố và tái phân bổ chỗ ngồi thích ứng |
| Nhóm | E. AI, phân tích & xử lý sự cố (theo [docs/README.md §4](../../README.md)) |
| Phase | **Phase 4 — Nghiệp vụ nâng cao** ([spec-v2-mapping.md](../../04-requirements/spec-v2-mapping.md)) |
| Đặc tả nguồn | [product-specification-v2.md](../../04-requirements/product-specification-v2.md) mục M12 (12.1 Incident Management, 12.2 loại sự cố, 12.3 Impact Analysis, 12.4 Seat Reallocation, 12.5 Customer Resolution, ví dụ 500 ghế); ánh xạ chi tiết: [features.md §Ánh xạ đặc tả v2](features.md) |
| Bounded Context | Recovery (cùng MOD-20 TTM) — xem [domain-model.md §1](../../08-system-design/domain-model.md) |
| Kịch bản lõi | Đóng một hoặc nhiều khu vực ghế của một suất diễn trước giờ diễn (`SECTION_CLOSURE`); đặc tả v2 mở rộng thành 11 loại sự cố (BR-RCV-026) |
| Trạng thái thực tế | ⬜ Not Started (Planned) — chưa có code, database, API |

## 1. Mô tả

RCV xử lý sự cố làm mất hoặc thay đổi chỗ ngồi đã bán (khu bị đóng, ghế hỏng, đổi sân khấu, đổi sơ đồ sau mở bán, giảm sức chứa, đổi địa điểm, hoãn/hủy, thanh toán thành công nhưng chưa có vé, sai lệch dữ liệu đặt vé): tạo và phân loại sự cố → phân công, khóa khu vực, tạm dừng bán khi cần → phân tích phạm vi và khách bị ảnh hưởng → sinh nhiều phương án tái phân bổ ghế theo chiến lược (min-cost flow dùng chung với MOD-15, phạt phân mảnh theo MOD-17) → dry-run (Phase 4 nội bộ; Phase 5 qua MOD-19) → phê duyệt qua engine MOD-01 (SOD-02) → thông báo qua MOD-14 → khách chấp nhận / từ chối / yêu cầu phương án khác → phát hành lại vé (MOD-09) hoặc hoàn tiền / bồi thường (MOD-08) → báo cáo sau sự cố và đóng (`recovery.incident.closed`).

Ghế thay thế được giữ ở trạng thái `RECOVERY_HOLD` (hold loại `RECOVERY`); ghế đã bán trong vùng sự cố ở `BLOCKED` (`INCIDENT`), ghế hỏng chuyển `MAINTENANCE` sau khi khách được xử lý — theo 8 trạng thái ghế chuẩn của [domain-model.md §3.4](../../08-system-design/domain-model.md).

## 2. Mục tiêu nghiệp vụ & vấn đề

| Vấn đề (mindmap gốc (đánh số cũ) M17 "Why") | Giá trị RCV mang lại |
|---|---|
| Sự cố sát giờ diễn xử lý thủ công (gọi điện, bảng tính) | Quy trình có trạng thái, có phân công, có phê duyệt, có audit; thời gian lập phương án tính bằng phút thay vì giờ |
| Khách đi nhóm bị tách khi đổi ghế thủ công | Chiến lược Minimize Group Separation, giữ nhóm là ràng buộc |
| Đổi ghế tùy tiện gây khiếu nại | INV-011: không đổi ghế đã xác nhận khi khách chưa chấp nhận; khách được yêu cầu phương án khác mà không mất lựa chọn của người khác |
| Chi phí bồi hoàn không kiểm soát | Tính chênh lệch giá + bồi hoàn trước khi duyệt; Accountant duyệt khi vượt ngưỡng (engine MOD-01) |
| Không biết phương án có khả thi trên tồn kho thật | Dry-run bắt buộc trước khi trình duyệt |
| Khách trả tiền nhưng không có vé, dữ liệu đặt vé sai lệch | Luồng `PAID_NO_TICKET`, `BOOKING_DATA_MISMATCH` có truy vết MOD-20 |

## 3. Đối tượng

| Role | Vai trò trong RCV |
|---|---|
| ROLE-07 Operator | Tạo/xác nhận/phân loại/phân công sự cố, tạm dừng bán, lập/so sánh/trình phương án, thực thi, theo dõi dashboard, khắc phục sai lệch, báo cáo |
| ROLE-03 Organizer | Báo cáo sự cố của sự kiện mình, phê duyệt nghiệp vụ phương án (qua MOD-01), xem tác động thay đổi sơ đồ |
| ROLE-04 Venue Manager | Báo cáo sự cố hiện trường (ghế hỏng, sân khấu, sức chứa), xem sự cố của venue |
| ROLE-06 Accountant | Phê duyệt phần tài chính khi vượt ngưỡng, hoàn tiền hàng loạt, theo dõi tiến độ hoàn tiền |
| ROLE-02 Customer | Nhận thông báo và đề xuất, chấp nhận/từ chối/yêu cầu phương án khác, chọn giữ vé/hoàn tiền khi hoãn |
| ROLE-09 Admin | Theo dõi toàn nền tảng, hỗ trợ khách (dữ liệu che), **không** duyệt/thực thi |
| ROLE-05 Staff | Báo cáo sự cố từ hiện trường (chỉ tạo `REPORTED`) |
| ROLE-08 Analyst, ROLE-10 Super Admin | Đọc báo cáo/dashboard tổng hợp ẩn danh; Super Admin cấu hình chính sách mặc định |

Chi tiết quyền: [roles-permissions.md](roles-permissions.md).

## 4. Chức năng chính

| FEAT | Chức năng | Phase |
|---|---|---|
| FEAT-RCV-001 | Phát hiện sự cố | Phase 4 |
| FEAT-RCV-002 | Phân tích phạm vi ảnh hưởng | Phase 4 |
| FEAT-RCV-003 | Xác định khách hàng bị ảnh hưởng | Phase 4 |
| FEAT-RCV-004 | Tìm ghế thay thế | Phase 4 |
| FEAT-RCV-005 | Tái phân bổ ghế | Phase 4 |
| FEAT-RCV-006 | Giữ nhóm khách hàng | Phase 4 |
| FEAT-RCV-007 | Đề xuất nâng hạng | Phase 4 |
| FEAT-RCV-008 | Tính chênh lệch giá | Phase 4 |
| FEAT-RCV-009 | Tính chi phí bồi hoàn | Phase 4 |
| FEAT-RCV-010 | Tạo nhiều phương án | Phase 4 |
| FEAT-RCV-011 | So sánh phương án (kèm dry-run) | Phase 4 |
| FEAT-RCV-012 | Phê duyệt | Phase 4 |
| FEAT-RCV-013 | Gửi thông báo | Phase 4 |
| FEAT-RCV-014 | Tiếp nhận phản hồi | Phase 4 |
| FEAT-RCV-015 | Tính toán lại | Phase 4 |
| FEAT-RCV-016 | Phát hành lại vé | Phase 4 |
| FEAT-RCV-017 | Hoàn tiền | Phase 4 |
| FEAT-RCV-018 | Báo cáo sau sự cố | Phase 4 |
| FEAT-RCV-019 | Phân loại sự cố và mức độ nghiêm trọng | Phase 4 |
| FEAT-RCV-020 | Phân công, theo dõi tiến độ và dashboard sự cố | Phase 4 |
| FEAT-RCV-021 | Tạm dừng / mở lại bán vé do sự cố | Phase 4 |
| FEAT-RCV-022 | Sự cố ghế hỏng và chuyển bảo trì | Phase 4 |
| FEAT-RCV-023 | Thay đổi vị trí sân khấu và giảm sức chứa | Phase 4 |
| FEAT-RCV-024 | Đánh giá và xử lý thay đổi sơ đồ sau mở bán | Phase 4 |
| FEAT-RCV-025 | Thay đổi địa điểm | Phase 4 |
| FEAT-RCV-026 | Hoãn, hủy sự kiện và hủy suất diễn | Phase 4 |
| FEAT-RCV-027 | Thanh toán thành công nhưng chưa có vé | Phase 4 |
| FEAT-RCV-028 | Sai lệch dữ liệu đặt vé | Phase 4 |

Chi tiết và bảng ánh xạ từng gạch đầu dòng của đặc tả v2: [features.md](features.md).

## 5. Phạm vi

| Trong phạm vi | Ngoài phạm vi |
|---|---|
| 11 loại sự cố (BR-RCV-026), trong đó `SECTION_CLOSURE` là kịch bản lõi | Thay đổi lịch/hủy sự kiện ở mức catalog — MOD-02 EVT sở hữu; RCV xử lý hệ quả với khách |
| Ghế có số (reserved seating) | Khu đứng (general admission) — chưa đặc tả |
| Bồi hoàn dạng tín dụng ví mô phỏng (MOD-08 PAY) theo chính sách | Thanh toán thật (dự án chỉ mô phỏng) |
| Sự cố trước giờ diễn; sự cố khi suất đang diễn ở chế độ tại chỗ (chỉ hoàn tiền/bồi hoàn — BR-RCV-044) | Xếp chỗ tạm tại hiện trường (Staff ghi nhận vào activity, không đổi ghế trong hệ thống) |
| Đề xuất cho khách, yêu cầu phương án khác (tối đa theo policy), tính lại tăng dần | Thương lượng tự do / chat với khách — kênh hỗ trợ MOD-09 |
| Lô hoàn tiền `source=RECOVERY` qua MOD-08; liên kết lô hủy sự kiện | Tạo refund trùng với lô hủy sự kiện của MOD-08 |
| Ghi trạng thái trong bảng RCV; đổi ghế/vé/tiền qua API module sở hữu | Ghi trực tiếp `performance_seats`, `tickets`, `refunds` |
| Dry-run nội bộ (Phase 4) | Dry-run qua Digital Twin MOD-19 — Phase 5, tùy chọn |

## 6. Input / Output

| Input | Nguồn |
|---|---|
| Suất diễn, giờ diễn, chính sách sự kiện, hủy/hoãn, tạm dừng bán | MOD-02 EVT |
| Hình học ghế, section/row, cờ accessibility, tầm nhìn, `seat_key`, yêu cầu thay đổi sơ đồ | MOD-03 MAP |
| Trạng thái `performance_seats`, đơn `PAID`, giá đã trả từng item | MOD-04 BKG |
| Vé hợp lệ và chủ sở hữu hiện tại; ticket hỗ trợ | MOD-09 TKT |
| Thanh toán mồ côi, sai lệch đối soát, kết quả lô hoàn tiền | MOD-08 PAY |
| Hàm chấm điểm/tìm khối ghế liền nhau, min-cost flow, đếm ghế lẻ | MOD-06 SSA, MOD-15 GSO, MOD-17 FRG (thư viện allocation) |
| Kết quả phê duyệt | MOD-01 ACC (engine phê duyệt) |
| Kết quả truy vết | MOD-20 TTM |
| Kết quả dry-run (Phase 5) | MOD-19 TWN |

| Output | Đích |
|---|---|
| Ghế `BLOCKED (INCIDENT)`, `MAINTENANCE`, hold `RECOVERY` (ghế `RECOVERY_HOLD`) | BKG |
| Vé `LOCKED` (`lock_reason=RECOVERY`) → `VOIDED` + vé mới, hoặc `REVOKED` | TKT |
| Yêu cầu hoàn tiền (type `RECOVERY`), lô hoàn tiền, tín dụng bồi hoàn | PAY |
| Approval request `RECOVERY_PLAN` (gồm nâng hạng miễn phí) / `REFUND_BATCH` | ACC |
| Yêu cầu thông báo (thông báo sự cố, offer, nhắc hạn, kết quả) | MOD-14 OPS Notification Center |
| Lệnh tạm dừng/mở lại bán | EVT |
| Domain event `recovery.*` (Outbox), gồm `recovery.incident.closed`, `recovery.offer.alternative_requested` | TTM, OPS, LAB, Analytics |
| Báo cáo sau sự cố, dashboard | Organizer, Operator, Accountant, Admin, Analyst (ẩn danh) |

## 7. Dependencies

Upstream: ACC, EVT, MAP, BKG, TKT, PAY, SSA/GSO/FRG, OPS (Notification), TTM, TWN (Phase 5, tùy chọn). Downstream: TTM (recovery history), OPS, LAB (benchmark), MAP (gắn version sơ đồ mới). Chi tiết: [dependencies.md](dependencies.md).

## 8. Danh mục file

| File | Nội dung |
|---|---|
| [features.md](features.md) | 28 feature (FEAT-RCV-001..028), bảng ánh xạ đặc tả v2, kịch bản minh họa 500 ghế |
| [roles-permissions.md](roles-permissions.md) | Ma trận 10 role, PERM-RCV-001..032 |
| [business-rules.md](business-rules.md) | BR-RCV-001..044 (BR-RCV-003 Deprecated (ADR-014)), hồ sơ xử lý theo loại sự cố |
| [use-cases.md](use-cases.md) | UC-RCV-001..023 |
| [user-stories.md](user-stories.md) | US-RCV-001..037 |
| [workflows.md](workflows.md) | WF-RCV-001..011, liên kết WF14, WF15, WF21–WF24, WF29 |
| [state-machine.md](state-machine.md) | Incident, Recovery Plan, Recovery Offer, `resolution_status` |
| [data-model.md](data-model.md) | 7 bảng sở hữu (gồm `incident_activities` mới; `plan_approvals` Deprecated (ADR-014)) |
| [api-specification.md](api-specification.md) | API-RCV-001..036 (API-RCV-013 Deprecated (ADR-014)), WebSocket, domain events |
| [ui-ux.md](ui-ux.md) | SCR-RCV-001..014 theo 6 portal |
| [validations.md](validations.md) | Kiểm tra dữ liệu theo tầng (§1–§7) |
| [edge-cases.md](edge-cases.md) | EC-RCV-001..030 |
| [dependencies.md](dependencies.md) | Phụ thuộc module |
| [test-cases.md](test-cases.md) | TC-RCV-001..099 (dự kiến) |
| [acceptance-criteria.md](acceptance-criteria.md) | AC-RCV-001..056 |
| [technical-design.md](technical-design.md) | Thiết kế kỹ thuật đề xuất |
| [algorithms.md](algorithms.md) | Greedy, Hungarian, Min-Cost Max-Flow, A4 chọn ghế đóng, tính lại tăng dần |
| [complexity-analysis.md](complexity-analysis.md) | Độ phức tạp thời gian/bộ nhớ |
| [benchmark-plan.md](benchmark-plan.md) | Kế hoạch PoC-06 và benchmark (chưa có kết quả) |

Không bỏ qua file nào. Lý thuyết dùng chung: [11-algorithms/seat-reallocation.md](../../11-algorithms/seat-reallocation.md). Luồng liên module (đặc tả v2): WF22 (WF-GEN-022) [wf22-bulk-reallocation.md](../../07-workflows/wf22-bulk-reallocation.md), WF21 (WF-GEN-021) [wf21-seat-map-change-after-sale.md](../../07-workflows/wf21-seat-map-change-after-sale.md), WF23 (WF-GEN-023) [wf23-event-postpone-cancel.md](../../07-workflows/wf23-event-postpone-cancel.md), WF24 (WF-GEN-024) [wf24-bulk-refund.md](../../07-workflows/wf24-bulk-refund.md), WF14 (WF-GEN-014), WF15 (WF-GEN-015), WF29 (WF-GEN-029) — xem [workflows.md](workflows.md).

## 9. Mục tiêu benchmark

Tái phân bổ **500–5.000 ghế** trong một sự cố là **mục tiêu nghiên cứu (target)**, chưa đạt được, sẽ đo trong PoC-06 ([benchmark-plan.md](benchmark-plan.md)). Ví dụ 500 ghế của đặc tả v2 (350 đổi ghế / 80 nâng hạng / 40 hoàn tiền / 30 yêu cầu khác) là kịch bản minh họa, không phải kết quả đo.

## Kiểm tra trước triển khai

Phục hồi theo item PAID. Đọc [quy tắc](business-rules.md), đối chiếu [chuyển trạng thái](state-machine.md) và chạy [ca kiểm thử](test-cases.md) theo chuỗi BR-RCV-036 → AC-RCV-042/043 → TC-RCV-080–082. Không tái giữ đơn hết hạn. PAY quản lý thời hạn bồi hoàn theo WF15, RCV chỉ cảnh báo. Đối chiếu kết quả liên module với [bảng nghiệm thu](../../07-workflows/README.md).

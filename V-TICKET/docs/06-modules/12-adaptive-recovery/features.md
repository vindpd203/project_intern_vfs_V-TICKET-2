# Features — MOD-12 Adaptive Recovery Engine (RCV)

> Mỗi `FEAT-RCV-NNN` tương ứng yêu cầu `FR-RCV-NNN` (cùng số) trong [functional-requirements.md](../../04-requirements/functional-requirements.md).
> Ưu tiên: toàn module thuộc **Phase 4 — Nghiệp vụ nâng cao** ([spec-v2-mapping.md §2](../../04-requirements/spec-v2-mapping.md#2-ưu-tiên-5-phase-thay-cho-mvpp1p2)). Kịch bản lõi của bản trước: **đóng khu vực ghế trước giờ diễn** (`SECTION_CLOSURE`); đặc tả v2 (mục M12) mở rộng thành 11 loại sự cố (BR-RCV-026). Mọi Implementation Status: **⬜ Not Started (Planned)**.
> Trạng thái ghế theo 8 trạng thái chuẩn ([domain-model.md §3.4](../../08-system-design/domain-model.md)): ghế thay thế = `RECOVERY_HOLD` (hold loại `RECOVERY`); ghế đã bán trong vùng sự cố = `BLOCKED` (`block_reason=INCIDENT`); ghế hỏng = `MAINTENANCE`. Phê duyệt đi qua engine phê duyệt chung của MOD-01; thông báo qua Notification Center MOD-14; audit qua `AuditService` (shared kernel).
> Viết tắt: OPR = Operator, ORG = Organizer, ACT = Accountant, CUS = Customer, VM = Venue Manager.

## Ánh xạ đặc tả v2

Nguồn: [product-specification-v2.md](../../04-requirements/product-specification-v2.md) mục **M12. Adaptive Recovery Engine** (12.1–12.5 và ví dụ thực tế), cùng các dòng của mục V (chức năng dùng chung) và mục VI (WF01–WF30) có nhắc M12. Mỗi gạch đầu dòng của mục M12 xuất hiện đúng một lần.

| Mục | Gạch đầu dòng đặc tả | FEAT | Mức độ phủ |
|---|---|---|---|
| 12.1 | Tạo sự cố | FEAT-RCV-001 | Mở rộng (11 loại, nhiều kiểu phạm vi, nguồn hệ thống) |
| 12.1 | Phân loại sự cố | FEAT-RCV-019 | Mới |
| 12.1 | Xác định mức độ nghiêm trọng | FEAT-RCV-019 | Mới |
| 12.1 | Xác định phạm vi ảnh hưởng | FEAT-RCV-001, FEAT-RCV-002 | Mở rộng (`scopeType` ghế/hàng/khu/suất/sự kiện/đơn) |
| 12.1 | Phân công người xử lý | FEAT-RCV-020 | Mới |
| 12.1 | Tạm khóa khu vực bị ảnh hưởng | FEAT-RCV-001 | Đã có (phong tỏa khi xác nhận) |
| 12.1 | Tạm dừng bán vé khi cần | FEAT-RCV-021 | Mới |
| 12.1 | Theo dõi tiến độ | FEAT-RCV-020 | Mới |
| 12.1 | Đóng sự cố | FEAT-RCV-018 | Mở rộng (`recovery.incident.closed` thành event chuẩn) |
| 12.1 | Báo cáo sau sự cố | FEAT-RCV-018 | Đã có |
| 12.2 | Ghế bị hỏng | FEAT-RCV-022 | Mới |
| 12.2 | Khu vực không thể sử dụng | FEAT-RCV-001 | Đã có (`SECTION_CLOSURE`) |
| 12.2 | Thay đổi vị trí sân khấu | FEAT-RCV-023 | Mới |
| 12.2 | Thay đổi sơ đồ ghế | FEAT-RCV-024 | Mới |
| 12.2 | Giảm sức chứa | FEAT-RCV-023 | Mới |
| 12.2 | Thay đổi địa điểm | FEAT-RCV-025 | Mới |
| 12.2 | Hoãn sự kiện | FEAT-RCV-026 | Mới |
| 12.2 | Hủy sự kiện | FEAT-RCV-026 | Mới |
| 12.2 | Hủy một suất diễn | FEAT-RCV-026 | Mới |
| 12.2 | Thanh toán thành công nhưng chưa có vé | FEAT-RCV-027 | Mới |
| 12.2 | Sai lệch dữ liệu đặt vé | FEAT-RCV-028 | Mới |
| 12.3 | Xác định số ghế bị ảnh hưởng | FEAT-RCV-002 | Đã có |
| 12.3 | Xác định đơn hàng liên quan | FEAT-RCV-002, FEAT-RCV-003 | Đã có |
| 12.3 | Xác định khách hàng liên quan | FEAT-RCV-003 | Đã có |
| 12.3 | Xác định nhóm khách đi cùng nhau | FEAT-RCV-003, FEAT-RCV-006 | Đã có |
| 12.3 | Xác định nhu cầu hỗ trợ tiếp cận | FEAT-RCV-003 | Đã có |
| 12.3 | Tính tổng giá trị vé bị ảnh hưởng | FEAT-RCV-002 | Đã có |
| 12.3 | Dự toán chi phí bồi hoàn | FEAT-RCV-002, FEAT-RCV-009 | Mở rộng (`compensationEstimateVnd` ngay ở bước đánh giá) |
| 12.3 | Xác định số ghế thay thế khả dụng | FEAT-RCV-002 | Đã có (`supplyByTier`, chỉ tính ghế `AVAILABLE`) |
| 12.4 | Tìm ghế thay thế cùng hạng | FEAT-RCV-004 | Đã có |
| 12.4 | Tìm ghế có chất lượng tương đương | FEAT-RCV-004 | Mở rộng (ngưỡng chất lượng, thuộc tính tầm nhìn bị che) |
| 12.4 | Giữ các nhóm khách ngồi cùng nhau | FEAT-RCV-006 | Đã có |
| 12.4 | Ưu tiên đáp ứng nhu cầu tiếp cận | FEAT-RCV-004, FEAT-RCV-005 | Đã có |
| 12.4 | Tính chênh lệch giá | FEAT-RCV-008 | Đã có |
| 12.4 | Đề xuất nâng hạng miễn phí | FEAT-RCV-007 | Mở rộng (phê duyệt nâng hạng miễn phí qua engine MOD-01) |
| 12.4 | Đề xuất hạ hạng kèm hoàn chênh lệch | FEAT-RCV-008 | Đã có |
| 12.4 | Tối ưu tổng chi phí bồi thường | FEAT-RCV-005, FEAT-RCV-009 | Mở rộng (min-cost flow dùng chung với MOD-15, phạt ghế lẻ theo MOD-17) |
| 12.4 | Tạo nhiều phương án xử lý | FEAT-RCV-010 | Đã có |
| 12.5 | Gửi thông báo sự cố | FEAT-RCV-013 | Mở rộng (thông báo sự cố ngay khi xác nhận, qua MOD-14) |
| 12.5 | Gửi phương án thay thế | FEAT-RCV-013 | Đã có |
| 12.5 | Hiển thị ghế cũ và ghế mới | FEAT-RCV-014 | Đã có (SCR-RCV-008) |
| 12.5 | Khách hàng đồng ý | FEAT-RCV-014 | Đã có |
| 12.5 | Khách hàng từ chối | FEAT-RCV-014 | Đã có |
| 12.5 | Khách hàng yêu cầu phương án khác | FEAT-RCV-014 | Mở rộng (`REQUEST_ALTERNATIVE`, event `recovery.offer.alternative_requested`) |
| 12.5 | Khách hàng yêu cầu hoàn tiền | FEAT-RCV-014, FEAT-RCV-017 | Đã có (`DECLINE` lý do `REFUND`) |
| 12.5 | Tính toán lại phương án còn lại | FEAT-RCV-015 | Mở rộng (tính lại tăng dần, bảo toàn lựa chọn đã xác nhận) |
| 12.5 | Phát hành lại vé | FEAT-RCV-016 | Đã có (qua MOD-09) |
| 12.5 | Hoàn tiền hoặc bồi thường theo chính sách | FEAT-RCV-017, FEAT-RCV-009 | Mở rộng (hình thức bồi hoàn, lô hoàn tiền qua MOD-08) |
| Ví dụ | 500 ghế bị ảnh hưởng do đổi sân khấu (350 / 80 / 40 / 30) | FEAT-RCV-010, FEAT-RCV-015, FEAT-RCV-023 | Mở rộng — [kịch bản minh họa](#kịch-bản-minh-họa-đặc-tả-v2-500-ghế) |

Tổng: **48** gạch đầu dòng — Đã có **22**, Mở rộng **11**, Mới **15**, Thuộc module khác **0** (cộng 1 dòng ví dụ minh họa).

### Chức năng dùng chung (mục V) và luồng WF (mục VI) liên quan RCV

| Nguồn | Nội dung | Xử lý trong RCV | Module sở hữu |
|---|---|---|---|
| V.1 Notification Center | Gửi thông báo sự cố, phương án, nhắc hạn | RCV cung cấp template và phát domain event (FEAT-RCV-013) | Thuộc module khác → MOD-14 |
| V.3 Dashboard & Reporting | Dashboard sự cố | FEAT-RCV-020 (dashboard nghiệp vụ của RCV, SCR-RCV-011) | RCV (khung báo cáo/xuất file: MOD-11) |
| V.4 Approval Workflow | Phê duyệt nâng hạng miễn phí; phê duyệt hoàn tiền hàng loạt | FEAT-RCV-012, FEAT-RCV-007, FEAT-RCV-026 tạo approval request; giữ `PENDING_APPROVAL` của plan | Engine: MOD-01 |
| V.4 Approval Workflow | Phê duyệt thay đổi sơ đồ đã mở bán | RCV cung cấp đánh giá tác động (FEAT-RCV-024) | Thuộc module khác → MOD-03 (yêu cầu), MOD-01 (engine) |
| V.2 Customer Support | Khiếu nại liên quan sự cố, thanh toán chưa có vé | Liên kết `support_cases` vào incident (FEAT-RCV-020, FEAT-RCV-027, FEAT-RCV-028) | Thuộc module khác → MOD-09 |
| V.5 Audit & Activity Log | Ai/lúc nào/trước-sau/lý do/kết quả | Ghi qua `AuditService` (BR-RCV-024) | Shared kernel; tra cứu MOD-20 |
| VI WF14 | Thanh toán thành công khi hết hạn giữ ghế | FEAT-RCV-027 (WF-RCV-010) | M04, M08, M12 |
| VI WF15 | Thanh toán thành công nhưng chưa có vé | FEAT-RCV-027 (WF-RCV-010) | M08, M09, M12, M20 |
| VI WF21 | Thay đổi sơ đồ sau khi bán vé | FEAT-RCV-024 (WF-RCV-008) | M03, M12, M15 |
| VI WF22 | Tái phân bổ ghế hàng loạt | FEAT-RCV-004..010 (WF-RCV-001, WF-RCV-002) | M12, M15, M17 |
| VI WF23 | Hoãn hoặc hủy sự kiện | FEAT-RCV-025, FEAT-RCV-026 (WF-RCV-009) | M02, M08, M09, M12 |
| VI WF24 | Hoàn tiền hàng loạt | FEAT-RCV-017, FEAT-RCV-026 (WF-RCV-009) | M08, M12 |
| VI WF29 | Truy vết giao dịch và xử lý khiếu nại | FEAT-RCV-028 (WF-RCV-011) | M12, M20 |

## Tổng quan

| FEAT | Tên | Priority | UC | US | AC |
|---|---|---|---|---|---|
| FEAT-RCV-001 | Phát hiện sự cố | Phase 4 | UC-RCV-001, UC-RCV-013 | US-RCV-001, US-RCV-002, US-RCV-037 | AC-RCV-001..003, AC-RCV-051 |
| FEAT-RCV-002 | Phân tích phạm vi ảnh hưởng | Phase 4 | UC-RCV-002 | US-RCV-003 | AC-RCV-004, AC-RCV-056 |
| FEAT-RCV-003 | Xác định khách hàng bị ảnh hưởng | Phase 4 | UC-RCV-002 | US-RCV-004 | AC-RCV-005 |
| FEAT-RCV-004 | Tìm ghế thay thế | Phase 4 | UC-RCV-003 | US-RCV-005 | AC-RCV-006, AC-RCV-052 |
| FEAT-RCV-005 | Tái phân bổ ghế | Phase 4 | UC-RCV-003 | US-RCV-006 | AC-RCV-007, 008, 029, AC-RCV-052 |
| FEAT-RCV-006 | Giữ nhóm khách hàng | Phase 4 | UC-RCV-003 | US-RCV-007 | AC-RCV-009 |
| FEAT-RCV-007 | Đề xuất nâng hạng | Phase 4 | UC-RCV-003 | US-RCV-008, US-RCV-035 | AC-RCV-010, AC-RCV-047 |
| FEAT-RCV-008 | Tính chênh lệch giá | Phase 4 | UC-RCV-003 | US-RCV-009 | AC-RCV-011 |
| FEAT-RCV-009 | Tính chi phí bồi hoàn | Phase 4 | UC-RCV-003 | US-RCV-010, US-RCV-036 | AC-RCV-012, AC-RCV-049 |
| FEAT-RCV-010 | Tạo nhiều phương án | Phase 4 | UC-RCV-003 | US-RCV-011 | AC-RCV-013, AC-RCV-050 |
| FEAT-RCV-011 | So sánh phương án (kèm dry-run) | Phase 4 | UC-RCV-004 | US-RCV-012 | AC-RCV-014, 015, AC-RCV-055 |
| FEAT-RCV-012 | Phê duyệt | Phase 4 | UC-RCV-005 | US-RCV-013, US-RCV-014, US-RCV-035 | AC-RCV-016, 017, 018, 030, AC-RCV-047 |
| FEAT-RCV-013 | Gửi thông báo | Phase 4 | UC-RCV-006 | US-RCV-015, US-RCV-034 | AC-RCV-019, 020, AC-RCV-048 |
| FEAT-RCV-014 | Tiếp nhận phản hồi | Phase 4 | UC-RCV-007, UC-RCV-008, UC-RCV-023 | US-RCV-016, US-RCV-033 | AC-RCV-021, 022, 023, AC-RCV-045 |
| FEAT-RCV-015 | Tính toán lại | Phase 4 | UC-RCV-009, UC-RCV-023 | US-RCV-017, US-RCV-033 | AC-RCV-024, AC-RCV-045, AC-RCV-046 |
| FEAT-RCV-016 | Phát hành lại vé | Phase 4 | UC-RCV-010 | US-RCV-018 | AC-RCV-025 |
| FEAT-RCV-017 | Hoàn tiền | Phase 4 | UC-RCV-011, UC-RCV-008 | US-RCV-019, US-RCV-030, US-RCV-036 | AC-RCV-026, AC-RCV-049, AC-RCV-053 |
| FEAT-RCV-018 | Báo cáo sau sự cố | Phase 4 | UC-RCV-012 | US-RCV-020 | AC-RCV-027, 028, AC-RCV-054 |
| FEAT-RCV-019 | Phân loại sự cố và mức độ nghiêm trọng | Phase 4 | UC-RCV-014 | US-RCV-021 | AC-RCV-031 |
| FEAT-RCV-020 | Phân công, theo dõi tiến độ và dashboard sự cố | Phase 4 | UC-RCV-014 | US-RCV-022, US-RCV-023 | AC-RCV-032, AC-RCV-033 |
| FEAT-RCV-021 | Tạm dừng / mở lại bán vé do sự cố | Phase 4 | UC-RCV-015 | US-RCV-024 | AC-RCV-034 |
| FEAT-RCV-022 | Sự cố ghế hỏng và chuyển bảo trì | Phase 4 | UC-RCV-016 | US-RCV-025 | AC-RCV-035 |
| FEAT-RCV-023 | Thay đổi vị trí sân khấu và giảm sức chứa | Phase 4 | UC-RCV-017 | US-RCV-026 | AC-RCV-036 |
| FEAT-RCV-024 | Đánh giá và xử lý thay đổi sơ đồ sau mở bán | Phase 4 | UC-RCV-018 | US-RCV-027 | AC-RCV-037, AC-RCV-038 |
| FEAT-RCV-025 | Thay đổi địa điểm | Phase 4 | UC-RCV-019 | US-RCV-028 | AC-RCV-039 |
| FEAT-RCV-026 | Hoãn, hủy sự kiện và hủy suất diễn | Phase 4 | UC-RCV-020 | US-RCV-029, US-RCV-030 | AC-RCV-040, AC-RCV-041 |
| FEAT-RCV-027 | Thanh toán thành công nhưng chưa có vé | Phase 4 | UC-RCV-021 | US-RCV-031 | AC-RCV-042, AC-RCV-043 |
| FEAT-RCV-028 | Sai lệch dữ liệu đặt vé | Phase 4 | UC-RCV-022 | US-RCV-032 | AC-RCV-044 |

---

## FEAT-RCV-001 — Phát hiện sự cố

| Mục | Nội dung |
|---|---|
| Tên chức năng | Phát hiện / báo cáo và xác nhận sự cố (Incident Detection) |
| Mô tả | Ghi nhận sự cố đóng khu vực ghế cho một suất diễn. Báo cáo tạo incident `REPORTED` (chưa ảnh hưởng tồn kho). Operator **xác nhận** → `ASSESSING` và kích hoạt phong tỏa (containment). Operator có thể **hủy bỏ** (`DISMISSED`) nếu báo nhầm |
| Mục đích | Dừng bán ghế trong khu vực hỏng ngay lập tức, tạo điểm khởi đầu có audit cho quy trình phục hồi |
| Actor | OPR (báo cáo, xác nhận, hủy bỏ); VM, Staff, ORG (chỉ báo cáo); System (đặc tả v2: incident hệ thống từ event MAP/PAY/EVT — BR-RCV-026; tự phát hiện từ cảnh báo vận hành MOD-14 là đề xuất sau Phase 4) |
| Điều kiện trước | Performance thuộc `SCHEDULED/ON_SALE/SALES_PAUSED/SALES_CLOSED/POSTPONED`; `IN_PROGRESS` chỉ nhận ở chế độ xử lý tại chỗ (BR-RCV-004, BR-RCV-044); section/ghế thuộc `seat_map_version` của performance |
| Điều kiện sau | Báo cáo: incident `REPORTED`, event `recovery.incident.reported`. Xác nhận: `ASSESSING`; ghế khu vực `BLOCKED` (`block_reason=INCIDENT`), vé `LOCKED` (`lock_reason=RECOVERY`), hold `CUSTOMER` `ACTIVE` (ghế `HELD`) trong khu vực bị release; ghế `PAYMENT_PENDING` chờ kết quả thanh toán (BR-RCV-002) |
| Input | `performanceId`, `type` (danh mục BR-RCV-026; lõi `SECTION_CLOSURE`), `scopeType`, `sectionIds[]` / `seatIds[]` (≥1, theo `scopeType`), `severity` (LOW/MEDIUM/HIGH/CRITICAL), `description` (10–2000 ký tự), `detectedAt`, `evidenceUrls[]` (tùy chọn) |
| Output | `incidentId`, `status`, `referenceCode` (ví dụ `INC-20261220-0007`), cảnh báo trùng (nếu có) |
| Business Rules | BR-RCV-002, BR-RCV-003, BR-RCV-004, BR-RCV-024 |
| Main Flow | 1. Người báo cáo chọn performance và vẽ/chọn section trên sơ đồ. 2. Hệ thống kiểm tra trạng thái performance, giờ diễn, section. 3. Tạo incident `REPORTED`, phát event, thông báo Operator trực. 4. Operator mở incident, bấm "Xác nhận". 5. Hệ thống gọi BKG khóa ghế, TKT khóa vé, chuyển `ASSESSING`, tự động chạy FEAT-RCV-002 |
| Alternative Flow | A1. Đã có incident mở cho cùng section → cảnh báo trùng (EC-RCV-018), người báo cáo chọn gộp hoặc vẫn tạo. A2. Operator hủy bỏ ở `REPORTED/ASSESSING` → `DISMISSED`, gỡ khóa ghế/vé (UC-RCV-013) |
| Exception Flow | E1. Performance `COMPLETED`/`CANCELLED` → `422 RCV_PERFORMANCE_NOT_ACTIVE` (mã `RCV_PERFORMANCE_STARTED` bản trước không còn dùng — suất `IN_PROGRESS` được nhận ở chế độ tại chỗ). E2. Section không thuộc seat map version → `422 RCV_INVALID_SCOPE`. E3. BKG/TKT lỗi khi phong tỏa → giữ `REPORTED`, trả `503`, Operator thử lại (thao tác idempotent) |
| Validation | Xem [validations.md §1](validations.md) |
| Permissions | PERM-RCV-001, PERM-RCV-002, PERM-RCV-003, PERM-RCV-004 |
| Màn hình liên quan | SCR-RCV-001, SCR-RCV-002, SCR-RCV-003 |
| API dự kiến | API-RCV-001, API-RCV-002, API-RCV-003, API-RCV-004, API-RCV-005 |
| Dependencies | EVT (performance), MAP (section), BKG (block/unblock, release hold), TKT (lock/unlock) |
| Priority | Phase 4 |
| Acceptance Criteria | AC-RCV-001, AC-RCV-002, AC-RCV-003 |
| Mở rộng (đặc tả v2) | Đặc tả v2 mục 12.1/12.2: `type` mở rộng thành 11 loại (BR-RCV-026); `scopeType` ∈ `SEATS`/`ROWS`/`SECTIONS`/`PERFORMANCE`/`EVENT`/`ORDERS`; nguồn tạo `MANUAL` hoặc `SYSTEM` (từ event `venue.seat_map_version.change_requested`, `catalog.*.postponed/cancelled`, `payment.payment.orphaned`, `payment.reconciliation.discrepancy_found`) — loại nguồn hệ thống được hệ thống xác nhận ngay (không cần PERM-RCV-003) và không phong tỏa ghế khi loại sự cố không liên quan ghế. Suất `IN_PROGRESS`: chế độ tại chỗ (BR-RCV-044). Chi tiết theo loại: FEAT-RCV-022..028 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-RCV-002 — Phân tích phạm vi ảnh hưởng

| Mục | Nội dung |
|---|---|
| Tên chức năng | Impact Analysis |
| Mô tả | Tính thống kê tác động của incident: số ghế bị ảnh hưởng theo 8 trạng thái chuẩn (`SOLD/HELD/PAYMENT_PENDING/AVAILABLE/BLOCKED/MAINTENANCE/RESERVED/RECOVERY_HOLD`), theo hạng vé, số đơn, số vé, tổng giá trị đã thanh toán, số nhóm, số ghế accessibility, cung ghế thay thế khả dụng theo hạng |
| Mục đích | Cho Operator/Organizer biết quy mô trước khi lập phương án; xác định có đủ ghế thay thế hay phải hoàn tiền |
| Actor | System (chạy tự động sau xác nhận), OPR (chạy lại) |
| Điều kiện trước | Incident `ASSESSING` |
| Điều kiện sau | Bản ghi `impact_assessments` mới (version tăng), `affected_bookings` được tạo (FEAT-RCV-003) |
| Input | `incidentId` |
| Output | `affectedSeatCount`, `soldSeatCount`, `affectedOrderCount`, `affectedTicketCount`, `affectedGroupCount`, `accessibilitySeatCount`, `paidValueVnd`, `supplyByTier[]` (ghế `AVAILABLE` ngoài mọi vùng sự cố mở), `compensationEstimateVnd`, `feasibilityHint` (ENOUGH/PARTIAL/NONE), `inventoryVersionHash` |
| Business Rules | BR-RCV-002, BR-RCV-003 |
| Main Flow | 1. Đọc `performance_seats` của section bị đóng (snapshot nhất quán, `REPEATABLE READ`). 2. Đọc order item `PAID` và vé hợp lệ. 3. Tổng hợp chỉ số. 4. Đọc cung ghế thay thế. 5. Lưu assessment + hash tồn kho |
| Alternative Flow | A1. Operator chạy lại khi tồn kho thay đổi → assessment version mới, assessment cũ giữ để audit |
| Exception Flow | E1. Không có ghế SOLD trong khu vực → `feasibilityHint=NO_IMPACT`, Operator có thể đi thẳng tới báo cáo và đóng incident |
| Validation | `incidentId` tồn tại, trạng thái `ASSESSING/PLANNING` |
| Permissions | PERM-RCV-002, PERM-RCV-003 |
| Màn hình liên quan | SCR-RCV-003 |
| API dự kiến | API-RCV-006, API-RCV-003 |
| Dependencies | BKG (seats, orders), TKT (tickets), MAP (tier ↔ section) |
| Priority | Phase 4 |
| Acceptance Criteria | AC-RCV-004 |
| Mở rộng (đặc tả v2) | Thêm `compensationEstimateVnd` (dự toán bồi hoàn theo policy, trước khi có plan — dùng cho dashboard và quyết định tạm dừng bán), số ghế theo 8 trạng thái, `reservedSeatCount` (ghế `RESERVED` trong vùng — EC-RCV-026); với loại không theo ghế (`PAID_NO_TICKET`, `BOOKING_DATA_MISMATCH`, `EVENT_*`) chỉ số tính theo đơn/vé. AC-RCV-056 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-RCV-003 — Xác định khách hàng bị ảnh hưởng

| Mục | Nội dung |
|---|---|
| Tên chức năng | Affected Customer Identification |
| Mô tả | Tạo danh sách `affected_bookings`, mỗi bản ghi là một **đơn vị phục hồi** = (order, chủ sở hữu vé hiện tại) với các vé trong khu vực bị đóng, kèm ghế còn lại của cùng đơn ngoài khu vực (ngữ cảnh nhóm) |
| Mục đích | Xác định đúng người nhận đề xuất (kể cả vé đã chuyển nhượng — INV-007) và đơn vị "nhóm" cần giữ |
| Actor | System; OPR, ORG xem (PII che) |
| Điều kiện trước | Assessment đã chạy |
| Điều kiện sau | `affected_bookings` ở `resolution_status=PENDING` |
| Input | `incidentId`, `assessmentId` |
| Output | Danh sách: `affectedBookingId`, `orderId`, `ownerUserId`, `ticketIds[]`, `seatIds[]`, `tierIds[]`, `groupSize`, `outsideSeatIds[]`, `needsAccessibility`, `paidAmountVnd`, `contactMasked` |
| Business Rules | BR-RCV-005, BR-RCV-024 |
| Main Flow | 1. Với mỗi vé hợp lệ trong khu vực, gom theo (`orderId`, `ownerUserId`). 2. Gắn ghế ngoài khu vực của cùng đơn và cùng chủ. 3. Đánh dấu nhu cầu accessibility nếu ghế gốc có cờ accessibility. 4. Lưu |
| Alternative Flow | A1. Đơn `PARTIALLY_REFUNDED` → chỉ tính vé còn hợp lệ (EC-RCV-005). A2. Vé đang niêm yết bán lại → yêu cầu RSL hủy listing (EC-RCV-003) |
| Exception Flow | E1. Vé `VOIDED/REVOKED` → bỏ qua. E2. Không đọc được TKT → assessment thất bại, giữ `ASSESSING` |
| Validation | Mỗi ticket chỉ thuộc một affected booking trong một incident (unique) |
| Permissions | PERM-RCV-005 |
| Màn hình liên quan | SCR-RCV-003 |
| API dự kiến | API-RCV-007 |
| Dependencies | BKG, TKT, ACC (liên hệ khách) |
| Priority | Phase 4 |
| Acceptance Criteria | AC-RCV-005 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-RCV-004 — Tìm ghế thay thế

| Mục | Nội dung |
|---|---|
| Tên chức năng | Replacement Candidate Generation |
| Mô tả | Với mỗi affected booking, sinh tối đa K khối ghế ứng viên (mặc định K=20) thỏa ràng buộc cứng, chấm điểm theo chất lượng ghế (khoảng cách sân khấu, góc nhìn — dùng hàm chấm điểm của SSA), độ gần ghế còn lại của nhóm, chênh lệch hạng |
| Mục đích | Thu hẹp không gian tìm kiếm cho bộ tối ưu (FEAT-RCV-005) |
| Actor | System (gọi trong lúc tạo phương án); OPR xem ứng viên |
| Điều kiện trước | Có affected bookings; incident `PLANNING` |
| Điều kiện sau | Danh sách ứng viên lưu trong `recovery_options.candidate_summary` (không giữ ghế) |
| Input | Affected bookings, ghế `AVAILABLE` ngoài vùng sự cố (cộng ghế `RECOVERY_HOLD` do chính plan giữ khi tính lại — BR-RCV-038), tham số `maxUpgradeTiers`, `allowDowngrade`, `K` |
| Output | Per booking: `[{seatIds[], tierId, qualityScore, adjacencyScore, tierDelta}]` |
| Business Rules | BR-RCV-007, BR-RCV-025 |
| Main Flow | 1. Lọc ghế theo hạng cho phép (cùng hạng, +1 bậc, hạ hạng nếu cho phép). 2. Với nhóm k ghế: tìm khối k ghế liền nhau theo hàng (sliding window, thư viện SSA). 3. Chấm điểm, giữ top-K. 4. Nếu không có khối liền nhau → sinh ứng viên tách (đánh dấu `split=true`) |
| Alternative Flow | A1. Ghế gốc accessibility → chỉ nhận ghế accessibility (EC-RCV-009) |
| Exception Flow | E1. Không có ứng viên → booking đánh dấu `REFUND_ONLY` |
| Validation | `K` 1–50; `maxUpgradeTiers` 0–1 |
| Permissions | PERM-RCV-006, PERM-RCV-009 |
| Màn hình liên quan | SCR-RCV-004 |
| API dự kiến | API-RCV-010 |
| Dependencies | MAP (hình học, adjacency), SSA (sliding window, scoring), BKG (trạng thái ghế) |
| Priority | Phase 4 |
| Acceptance Criteria | AC-RCV-006 |
| Mở rộng (đặc tả v2) | Chất lượng tương đương: `\|q_k − q̄_b\| ≤ recovery.quality_tolerance` (mặc định đề xuất 0,10) mới được gắn nhãn "tương đương"; ghế có `map_seats.view_restriction` chỉ đề xuất cho booking có ghế gốc cũng bị hạn chế tầm nhìn, hoặc gắn cờ `obstructedView=true` để khách xác nhận (BR-RCV-041). AC-RCV-052 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-RCV-005 — Tái phân bổ ghế

| Mục | Nội dung |
|---|---|
| Tên chức năng | Seat Reallocation (Recovery Matching) |
| Mô tả | Giải bài toán gán affected booking → khối ghế thay thế (hoặc → hoàn tiền) tối thiểu hóa hàm chi phí theo chiến lược. Thuật toán: greedy theo nhóm (baseline), Hungarian, Min-Cost Max-Flow — xem [algorithms.md](algorithms.md). Kết quả chỉ là **đề xuất**, không đổi ghế/vé |
| Mục đích | Tối đa hóa số khách được xếp lại hợp lý trong thời gian ngắn |
| Actor | System (theo yêu cầu OPR) |
| Điều kiện trước | Ứng viên đã sinh; plan `DRAFT` |
| Điều kiện sau | Mỗi `recovery_option` có `assignment_payload` (bất biến) + chỉ số |
| Input | Ứng viên, chiến lược, trọng số, `seed`, `solverTimeoutSeconds` (mặc định 30) |
| Output | Gán (bookingId → seatIds/REFUND), `reallocatedCount`, `refundCount`, `algorithm`, `fallbackUsed`, `solverMs`, `assignmentHash` |
| Business Rules | BR-RCV-001, BR-RCV-006, BR-RCV-007, BR-RCV-014, BR-RCV-022 |
| Main Flow | 1. Phân vùng bài toán theo hạng/zone. 2. Chạy solver theo chiến lược. 3. Kiểm tra ràng buộc cứng (không trùng ghế, accessibility, nhóm). 4. Lưu option |
| Alternative Flow | A1. Hết thời gian solver → dùng kết quả greedy, `fallbackUsed=true` |
| Exception Flow | E1. Solver lỗi → option `INFEASIBLE` kèm lý do; các option khác vẫn được lưu |
| Validation | Không ghế nào được gán cho 2 booking; số ghế gán = `groupSize` hoặc 0 |
| Permissions | PERM-RCV-006 |
| Màn hình liên quan | SCR-RCV-004 |
| API dự kiến | API-RCV-008 |
| Dependencies | Thư viện allocation (SSA/GSO), MAP |
| Priority | Phase 4 |
| Acceptance Criteria | AC-RCV-007, AC-RCV-008, AC-RCV-029 |
| Mở rộng (đặc tả v2) | Tối ưu tổng chi phí bồi thường: A3 dùng chung bộ giải min-cost flow của thư viện allocation (MOD-15 GSO, [algorithms](../15-global-seat-optimization/algorithms.md)); thêm phạt số ghế lẻ phát sinh (hàm đếm orphan của MOD-17 FRG) vào hàm mục tiêu và tie-break (BR-RCV-041, [algorithms.md §2.5](algorithms.md)). AC-RCV-052 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-RCV-006 — Giữ nhóm khách hàng

| Mục | Nội dung |
|---|---|
| Tên chức năng | Group Preservation |
| Mô tả | Đảm bảo các vé của cùng đơn vị phục hồi được xếp liền nhau (cùng hàng, liên tiếp; hoặc 2 hàng liền kề nếu chính sách cho phép) và ưu tiên gần ghế còn lại của nhóm ngoài khu vực |
| Mục đích | Khách đi nhóm (persona mindmap gốc (đánh số cũ)) không bị tách |
| Actor | System |
| Điều kiện trước | Affected booking có `groupSize ≥ 2` |
| Điều kiện sau | Option ghi `groupSeparationCount` và cờ `split` trên từng gán |
| Input | `groupSize`, `outsideSeatIds[]`, chính sách `recovery.allow_adjacent_rows` (mặc định true) |
| Output | Khối ghế liền nhau hoặc gán tách có cờ |
| Business Rules | BR-RCV-005, BR-RCV-006 |
| Main Flow | 1. Chiến lược Minimize Group Separation: tách = cấm (ràng buộc cứng); không có khối → REFUND. 2. Chiến lược khác: tách = phạt `w_g` |
| Alternative Flow | A1. Nhóm có ghế ngoài khu vực (EC-RCV-016) → điểm thưởng cho khối gần ghế còn lại |
| Exception Flow | E1. Nhóm 6 ghế không có khối 6 → đề xuất tách chỉ khi chiến lược cho phép, khách phải chủ động chấp nhận |
| Validation | Gán tách không bao giờ là hành động mặc định khi hết hạn (BR-RCV-016) |
| Permissions | PERM-RCV-006 |
| Màn hình liên quan | SCR-RCV-004, SCR-RCV-008 |
| API dự kiến | API-RCV-008 |
| Dependencies | MAP (adjacency), SSA |
| Priority | Phase 4 |
| Acceptance Criteria | AC-RCV-009 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-RCV-007 — Đề xuất nâng hạng

| Mục | Nội dung |
|---|---|
| Tên chức năng | Upgrade Proposal |
| Mô tả | Khi cùng hạng không đủ chỗ hoặc chiến lược Maximize Satisfaction, đề xuất ghế hạng cao hơn **tối đa 1 bậc**, **miễn phí** cho khách |
| Mục đích | Giữ khách ở lại sự kiện thay vì hoàn tiền |
| Actor | System; CUS nhìn thấy trong đề xuất |
| Điều kiện trước | Có ghế trống hạng cao hơn 1 bậc |
| Điều kiện sau | Gán có `tierDelta=+1`; chi phí cơ hội ghi vào `upgradeOpportunityCostVnd` |
| Input | `maxUpgradeTiers` (0–1), thứ tự hạng từ EVT `ticket_tiers.rank` |
| Output | Gán nâng hạng + chi phí cơ hội |
| Business Rules | BR-RCV-008, BR-RCV-025 |
| Main Flow | 1. Thêm ghế hạng +1 vào tập ứng viên với chi phí cơ hội = giá niêm yết hạng mới − giá hạng gốc. 2. Solver cân nhắc theo trọng số chiến lược |
| Alternative Flow | A1. Organizer tắt nâng hạng trong policy → `maxUpgradeTiers=0` |
| Exception Flow | E1. Hạng gốc là hạng cao nhất → không có nâng hạng |
| Validation | `tierDelta ≤ maxUpgradeTiers`; khách không bị thu thêm |
| Permissions | PERM-RCV-006 |
| Màn hình liên quan | SCR-RCV-004, SCR-RCV-008 |
| API dự kiến | API-RCV-008 |
| Dependencies | EVT (tier rank), PRC (giá niêm yết — nếu chưa có PRC dùng giá tier EVT) |
| Priority | Phase 4 (nâng hạng có thu phí: ngoài phạm vi, chưa lên lộ trình) |
| Acceptance Criteria | AC-RCV-010 |
| Mở rộng (đặc tả v2) | Nâng hạng miễn phí cần phê duyệt (đặc tả V.4 "Phê duyệt nâng hạng miễn phí"): danh sách gán `tierDelta=+1` được đưa vào bước duyệt của Organizer trong approval request MOD-01; khi tính lại tăng dần, nâng hạng vượt số lượng đã duyệt phải tạo approval request mới (BR-RCV-038, BR-RCV-039). AC-RCV-047 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-RCV-008 — Tính chênh lệch giá

| Mục | Nội dung |
|---|---|
| Tên chức năng | Price Difference Calculation |
| Mô tả | Với gán hạ hạng: `diff = min(paidItemAmount, max(0, listPriceOriginalTier@purchase − listPriceReplacementTier@purchase))`; với nâng hạng/cùng hạng: `diff = 0` (khách không trả thêm). Giá lấy theo **thời điểm mua** |
| Mục đích | Hoàn phần chênh lệch công bằng, không phụ thuộc biến động giá sau khi mua (EC-RCV-017) |
| Actor | System |
| Điều kiện trước | Option có gán |
| Điều kiện sau | `priceDiffRefundVnd` từng gán và tổng option |
| Input | `order_items.paid_amount`, giá tier tại thời điểm mua (PRC `price_history` hoặc snapshot giá trong order item) |
| Output | `priceDiffRefundVnd` (BIGINT VND) |
| Business Rules | BR-RCV-008 |
| Main Flow | 1. Lấy giá tại thời điểm mua của hạng gốc và hạng thay thế. 2. Tính theo công thức. 3. Làm tròn xuống đơn vị VND |
| Alternative Flow | A1. Item mua bằng voucher 100% → `paidItemAmount=0` → diff=0 |
| Exception Flow | E1. Không có giá lịch sử → dùng giá tier hiện tại, gắn cờ `priceSource=CURRENT` để Accountant xem xét |
| Validation | `0 ≤ diff ≤ paidItemAmount` (INV-005) |
| Permissions | PERM-RCV-009 |
| Màn hình liên quan | SCR-RCV-004, SCR-RCV-008 |
| API dự kiến | API-RCV-009 |
| Dependencies | BKG (order items), PRC/EVT (giá) |
| Priority | Phase 4 |
| Acceptance Criteria | AC-RCV-011 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-RCV-009 — Tính chi phí bồi hoàn

| Mục | Nội dung |
|---|---|
| Tên chức năng | Compensation Cost Calculation & Policy |
| Mô tả | Tính tổng chi phí phương án = Σ hoàn chênh lệch + Σ hoàn toàn phần (REFUND) + Σ bồi hoàn theo chính sách (tín dụng ví) + Σ chi phí cơ hội nâng hạng; so với ngưỡng duyệt tài chính. Bao gồm cấu hình chính sách phục hồi theo sự kiện/nền tảng |
| Mục đích | Minh bạch chi phí trước khi duyệt; kích hoạt duyệt Accountant (SOD-02) |
| Actor | System; ORG/Super Admin cấu hình policy |
| Điều kiện trước | Option có gán và chênh lệch giá |
| Điều kiện sau | `costBreakdown`, `totalCostVnd`, `requiresFinancialApproval` |
| Input | Policy `recovery.compensation_policy` (`NONE` / `PERCENT_OF_PAID` / `FIXED_PER_TICKET`, giá trị), `recovery.compensation_approval_threshold_vnd` |
| Output | `refundTotalVnd`, `priceDiffRefundVnd`, `compensationCreditVnd`, `upgradeOpportunityCostVnd`, `totalCostVnd`, `requiresFinancialApproval` |
| Business Rules | BR-RCV-009, BR-RCV-010 |
| Main Flow | 1. Tính từng thành phần. 2. So ngưỡng. 3. Lưu vào option |
| Alternative Flow | A1. Organizer cập nhật policy trước sự cố (SCR-RCV-010) trong biên nền tảng |
| Exception Flow | E1. Policy ngoài biên → `422 RCV_POLICY_OUT_OF_BOUNDS`. E2. Policy không được đổi khi sự kiện có incident đang mở → `409 RCV_INCIDENT_INVALID_STATE` |
| Validation | Phần trăm 0–100; số tiền ≥ 0 |
| Permissions | PERM-RCV-009, PERM-RCV-021 |
| Màn hình liên quan | SCR-RCV-004, SCR-RCV-006, SCR-RCV-010 |
| API dự kiến | API-RCV-009, API-RCV-025 |
| Dependencies | PAY (tín dụng ví), ACC (ngưỡng tổ chức) |
| Priority | Phase 4 |
| Acceptance Criteria | AC-RCV-012 |
| Mở rộng (đặc tả v2) | Bồi hoàn theo chính sách có hình thức `WALLET_CREDIT` (mặc định, MOD-08) hoặc `VOUCHER` (cấu hình voucher ở MOD-02, áp dụng ở MOD-07 — quyết định mở); trần bồi hoàn mỗi vé `recovery.compensation_cap_per_ticket_vnd`; tổng vượt `recovery.compensation_approval_threshold_vnd` → bước Accountant trong approval request (BR-RCV-042). Dự toán sớm ở FEAT-RCV-002. AC-RCV-049 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-RCV-010 — Tạo nhiều phương án

| Mục | Nội dung |
|---|---|
| Tên chức năng | Multi-strategy Plan Generation |
| Mô tả | Tạo một recovery plan `DRAFT` với 1–5 option, mỗi option ứng với một chiến lược: `MINIMIZE_COST`, `MAXIMIZE_SATISFACTION`, `MAXIMIZE_REALLOCATED`, `MINIMIZE_GROUP_SEPARATION`, `BALANCED` (+ `REFUND_ONLY` khi sát giờ diễn). Hỗ trợ thay thế (supersede) plan cũ |
| Mục đích | Cho người duyệt lựa chọn có so sánh thay vì một đáp án duy nhất |
| Actor | OPR |
| Điều kiện trước | Incident `ASSESSING/PLANNING`; không có plan non-terminal khác (BR-RCV-013) hoặc plan cũ được supersede |
| Điều kiện sau | Plan `DRAFT`; incident `PLANNING`; options lưu bất biến |
| Input | `strategies[]`, `seed` (tùy chọn, mặc định sinh và lưu), `maxUpgradeTiers`, `allowDowngrade`, `defaultActionOnExpiry` (`REFUND` mặc định) |
| Output | `planId`, `options[]` với chỉ số |
| Business Rules | BR-RCV-013, BR-RCV-022, BR-RCV-004 |
| Main Flow | 1. OPR chọn chiến lược. 2. Chạy FEAT-RCV-004..009 cho từng chiến lược (song song). 3. Lưu plan + options |
| Alternative Flow | A1. Supersede plan non-terminal cũ → plan cũ `SUPERSEDED`, hold RECOVERY của nó được release |
| Exception Flow | E1. Sát giờ diễn hơn `recovery.min_lead_time_minutes` → chỉ cho `REFUND_ONLY` (`422 RCV_LEAD_TIME_TOO_SHORT` nếu chọn chiến lược khác) |
| Validation | 1–5 chiến lược, không trùng |
| Permissions | PERM-RCV-006, PERM-RCV-014 |
| Màn hình liên quan | SCR-RCV-004 |
| API dự kiến | API-RCV-008, API-RCV-015 |
| Dependencies | Thư viện allocation |
| Priority | Phase 4 |
| Acceptance Criteria | AC-RCV-013 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-RCV-011 — So sánh phương án (kèm dry-run)

| Mục | Nội dung |
|---|---|
| Tên chức năng | Option Comparison & Dry-run |
| Mô tả | Bảng so sánh chỉ số các option; chạy dry-run option được chọn qua MOD-19 (mô phỏng phản hồi khách theo tỷ lệ chấp nhận giả định, kiểm tra khả thi trên bản sao tồn kho); OPR chọn option và trình duyệt |
| Mục đích | Nguyên tắc mindmap gốc (đánh số cũ) M17 "Dry-run qua Simulation trước khi duyệt" |
| Actor | OPR |
| Điều kiện trước | Plan `DRAFT` |
| Điều kiện sau | Dry-run đạt → `SIMULATED`; submit → `PENDING_APPROVAL`, hold `RECOVERY` cho ghế của option được tạo qua BKG (ghế chuyển `AVAILABLE → RECOVERY_HOLD`) |
| Input | `optionId`, `acceptanceRateAssumption` (0–1, mặc định 0.7), `seed` |
| Output | `dryRunResult` (feasible, conflictsDetected, expectedRefundCount, expectedCostVnd, simulationRunId), `inventoryVersionHash` |
| Business Rules | BR-RCV-011, BR-RCV-014 |
| Main Flow | 1. So sánh option. 2. Chạy dry-run. 3. Plan `SIMULATED`. 4. Submit: kiểm tra hash tồn kho chưa đổi, BKG tạo hold RECOVERY (all-or-nothing), plan `PENDING_APPROVAL`, tạo approval request ở engine MOD-01 (BR-RCV-039) |
| Alternative Flow | A1. Dry-run phát hiện xung đột → plan ở `DRAFT`, OPR tạo lại |
| Exception Flow | E1. Submit khi chưa dry-run → `409 RCV_DRY_RUN_REQUIRED`. E2. Tồn kho đổi → `409 RCV_DRY_RUN_STALE`. E3. Hold RECOVERY thất bại một phần → rollback toàn bộ, `409 RCV_CANDIDATE_UNAVAILABLE` (EC-RCV-001) |
| Validation | Option thuộc plan; option không `INFEASIBLE` |
| Permissions | PERM-RCV-007, PERM-RCV-008, PERM-RCV-009 |
| Màn hình liên quan | SCR-RCV-004 |
| API dự kiến | API-RCV-009, API-RCV-011, API-RCV-012 |
| Dependencies | TWN (dry-run), BKG (hold RECOVERY) |
| Priority | Phase 4 |
| Acceptance Criteria | AC-RCV-014, AC-RCV-015 |
| Mở rộng (đặc tả v2) | Phase 4 không phụ thuộc MOD-19 TWN (Phase 5): dry-run mặc định là **kiểm tra khả thi nội bộ** (đối chiếu option với snapshot tồn kho, mô phỏng tỷ lệ chấp nhận bằng PRNG có seed, không ghi bảng vận hành); khi MOD-19 sẵn sàng (Phase 5) chuyển sang dry-run qua TWN, `dryRunEngine` ∈ `INTERNAL`/`TWIN` (BR-RCV-011). AC-RCV-055 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-RCV-012 — Phê duyệt

| Mục | Nội dung |
|---|---|
| Tên chức năng | Plan Approval (SOD-02) |
| Mô tả | Organizer của sự kiện duyệt/từ chối nghiệp vụ; nếu `requiresFinancialApproval` thì Accountant (tổ chức hoặc nền tảng) duyệt thêm phần tài chính. Plan chỉ `APPROVED` khi đủ mọi phê duyệt bắt buộc |
| Mục đích | Tách người đề xuất – người duyệt – người thực thi |
| Actor | ORG, ACT |
| Điều kiện trước | Plan `PENDING_APPROVAL` |
| Điều kiện sau | Approval request (MOD-01 `approval_requests`/`approval_steps`) ghi quyết định — bảng `plan_approvals` bản trước **Deprecated (ADR-014)**; `identity.approval.approved` → plan `APPROVED` (`recovery.plan.approved`); `identity.approval.rejected` → `REJECTED` (`recovery.plan.rejected`), hold RECOVERY release (ghế `RECOVERY_HOLD → AVAILABLE`) |
| Input | `decision` (APPROVE/REJECT), `approvalType` (BUSINESS/FINANCIAL), `comment` (bắt buộc khi REJECT, 10–1000 ký tự) |
| Output | Trạng thái plan, danh sách phê duyệt còn thiếu |
| Business Rules | BR-RCV-010, BR-RCV-012, BR-RCV-013, BR-RCV-014 |
| Main Flow | 1. ORG mở SCR-RCV-005, xem option, dry-run, chi phí. 2. APPROVE. 3. Nếu cần tài chính → ACT duyệt ở SCR-RCV-006. 4. Đủ → `APPROVED` |
| Alternative Flow | A1. ACT từ chối phần tài chính → plan `REJECTED`. A2. Chưa duyệt khi gần hết thời gian → nhắc ORG, cảnh báo Admin (EC-RCV-010) |
| Exception Flow | E1. Người duyệt là người tạo plan → `403 RCV_SOD_VIOLATION`. E2. Admin/Super Admin gọi duyệt → `403`. E3. Plan không ở `PENDING_APPROVAL` → `409 RCV_PLAN_INVALID_STATE` |
| Validation | Mỗi (plan, approvalType) tối đa một quyết định |
| Permissions | PERM-RCV-010, PERM-RCV-011, PERM-RCV-012 |
| Màn hình liên quan | SCR-RCV-005, SCR-RCV-006 |
| API dự kiến | API phê duyệt của engine MOD-01 (API-RCV-013 **Deprecated (ADR-014)**); đọc chi tiết qua API-RCV-009 |
| Dependencies | ACC (role, tổ chức), notification |
| Priority | Phase 4 |
| Acceptance Criteria | AC-RCV-016, AC-RCV-017, AC-RCV-018, AC-RCV-030 |
| Mở rộng (đặc tả v2) | Phê duyệt qua engine chung MOD-01 (đặc tả V.4): RCV tạo approval request `subject_type=RECOVERY_PLAN`, `subject_id=planId`, các bước: Organizer (nghiệp vụ, gồm danh sách nâng hạng miễn phí) và Accountant (khi vượt ngưỡng bồi hoàn hoặc là hoàn tiền hàng loạt); RCV giữ `PENDING_APPROVAL` và phản ứng `identity.approval.approved`/`rejected`; SoD vẫn kiểm tra theo user id (BR-RCV-012, BR-RCV-039). Lý do từ chối và lịch sử duyệt lưu ở MOD-01. AC-RCV-047 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-RCV-013 — Gửi thông báo

| Mục | Nội dung |
|---|---|
| Tên chức năng | Offer Dispatch & Notification |
| Mô tả | Khi Operator thực thi plan `APPROVED`: tạo `recovery_offers` (`OFFERED`) cho từng affected booking, tính hạn phản hồi, gửi email + in-app + WebSocket; nhắc lại theo lịch; Operator gửi lại thủ công khi cần |
| Mục đích | Khách biết sự cố, phương án, hạn và hành động mặc định đã công bố (điều kiện INV-011) |
| Actor | OPR (thực thi, gửi lại), System |
| Điều kiện trước | Plan `APPROVED` |
| Điều kiện sau | Plan `EXECUTING`; incident `RESOLVING`; offer `OFFERED`; event `recovery.plan.executed`, `recovery.offer.sent` |
| Input | `planId` (+ `Idempotency-Key`) |
| Output | Số offer đã tạo/gửi, lỗi gửi |
| Business Rules | BR-RCV-015, BR-RCV-016, BR-RCV-020 |
| Main Flow | 1. Tạo offer từng booking (deadline = min(now + 24h, startAt − 2h)). 2. Booking `REFUND_ONLY` → offer loại REFUND (khách chỉ xác nhận/nhận thông tin). 3. Gửi thông báo qua Outbox. 4. Lên lịch nhắc ở 50% thời hạn và 2h trước hạn |
| Alternative Flow | A1. Email bounce → đánh dấu `deliveryStatus=FAILED`, OPR gửi lại (API-RCV-020) |
| Exception Flow | E1. Tạo offer lỗi giữa chừng → job tiếp tục từ booking chưa có offer (idempotent theo `affected_booking_id`) |
| Validation | Mỗi affected booking tối đa một offer `OFFERED` |
| Permissions | PERM-RCV-013, PERM-RCV-018 |
| Màn hình liên quan | SCR-RCV-007 |
| API dự kiến | API-RCV-014, API-RCV-020, API-RCV-024 |
| Dependencies | Notification Center MOD-14 (RCV cung cấp template + phát event), ACC (liên hệ, tùy chọn nhận thông báo) |
| Priority | Phase 4 |
| Acceptance Criteria | AC-RCV-019, AC-RCV-020 |
| Mở rộng (đặc tả v2) | Thông báo sự cố (đặc tả 12.5 "Gửi thông báo sự cố"): khi incident được xác nhận (severity ≥ `MEDIUM`), mọi chủ vé bị ảnh hưởng nhận **thông báo sự cố** (chưa có phương án, nêu thời điểm dự kiến có đề xuất); gửi qua Notification Center MOD-14 bằng domain event + template của RCV (`RCV_INCIDENT_NOTICE`, `RCV_OFFER`, `RCV_OFFER_REMINDER`, `RCV_RESOLUTION_RESULT`) (BR-RCV-040). AC-RCV-048 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-RCV-014 — Tiếp nhận phản hồi

| Mục | Nội dung |
|---|---|
| Tên chức năng | Customer Response Handling |
| Mô tả | Khách xem đề xuất (sơ đồ vị trí ghế mới, hạng, chênh lệch hoàn, bồi hoàn, hạn) và **Chấp nhận** hoặc **Từ chối (nhận hoàn tiền)**. Hết hạn → áp dụng hành động mặc định đã duyệt |
| Mục đích | Bảo đảm INV-011: chỉ đổi ghế khi có sự đồng ý hoặc mặc định đã công bố |
| Actor | CUS (chủ vé hiện tại), System (expiry job) |
| Điều kiện trước | Offer `OFFERED`, chưa quá hạn |
| Điều kiện sau | `ACCEPTED` → FEAT-RCV-016; `DECLINED` → FEAT-RCV-017; `EXPIRED` → hành động mặc định |
| Input | `decision` (ACCEPT/DECLINE), `Idempotency-Key`, `reason` (tùy chọn) |
| Output | Trạng thái offer, link vé mới hoặc mã hoàn tiền |
| Business Rules | BR-RCV-001, BR-RCV-021, BR-RCV-016 |
| Main Flow | 1. Khách mở link/thông báo. 2. Xem chi tiết. 3. Chọn. 4. Cập nhật có điều kiện `WHERE status='OFFERED' AND deadline_at > now()`. 5. Phát event `recovery.offer.accepted/declined` |
| Alternative Flow | A1. Offer có gán tách nhóm → phải tick xác nhận "đồng ý ngồi tách". A2. Khách chọn "muốn phương án khác" (`REQUEST_ALTERNATIVE`) → FEAT-RCV-015 tính lại tăng dần (BR-RCV-038) |
| Exception Flow | E1. Quá hạn → `409 RCV_OFFER_EXPIRED`. E2. Đã phản hồi → trả kết quả cũ nếu cùng Idempotency-Key, ngược lại `409 RCV_OFFER_ALREADY_RESPONDED` |
| Validation | Người gọi là `owner_user_id` của offer |
| Permissions | PERM-RCV-016, PERM-RCV-017 |
| Màn hình liên quan | SCR-RCV-008 |
| API dự kiến | API-RCV-017, API-RCV-018, API-RCV-019 |
| Dependencies | TKT, PAY (qua FEAT-RCV-016/017) |
| Priority | Phase 4 |
| Acceptance Criteria | AC-RCV-021, AC-RCV-022, AC-RCV-023 |
| Mở rộng (đặc tả v2) | Thêm lựa chọn **yêu cầu phương án khác** (`decision=REQUEST_ALTERNATIVE`, tối đa `recovery.max_alternative_requests_per_booking` = 2): offer `DECLINED` lý do `ALTERNATIVE_REQUESTED`, phát `recovery.offer.alternative_requested`, kích hoạt FEAT-RCV-015 tính lại tăng dần. "Yêu cầu hoàn tiền" = `DECLINE` lý do `REFUND`. Offer loại `POSTPONEMENT_CHOICE` (FEAT-RCV-026) nhận `KEEP_TICKET`/`REFUND`. AC-RCV-045 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-RCV-015 — Tính toán lại

| Mục | Nội dung |
|---|---|
| Tên chức năng | Recompute for Declined Customers |
| Mô tả | Với khách đã chọn "muốn phương án khác", tạo plan con (`parent_plan_id`) chỉ gồm các booking đó, dùng ghế còn lại (kể cả ghế do khách khác từ chối được trả lại); tối đa `recovery.max_recompute_rounds` = 2 vòng |
| Mục đích | Nguyên tắc "giới hạn vòng lặp" — cho khách thêm cơ hội nhưng không kéo dài vô hạn |
| Actor | OPR |
| Điều kiện trước | Plan cha `EXECUTING`; còn vòng; còn thời gian trước giờ diễn ≥ `recovery.min_lead_time_minutes` |
| Điều kiện sau | Plan con `DRAFT` → đi lại FEAT-RCV-011/012 (phê duyệt lại theo SOD-02) |
| Input | `planId`, `affectedBookingIds[]` (tùy chọn, mặc định tất cả yêu cầu phương án khác) |
| Output | `childPlanId`, `round` |
| Business Rules | BR-RCV-017 |
| Main Flow | 1. Kiểm tra vòng và thời gian. 2. Tạo plan con. 3. Chạy lại tối ưu |
| Alternative Flow | A1. Hết vòng → các booking đó áp dụng REFUND |
| Exception Flow | E1. Vượt vòng → `409 RCV_RECOMPUTE_LIMIT` |
| Validation | `round ≤ max_recompute_rounds` |
| Permissions | PERM-RCV-015 |
| Màn hình liên quan | SCR-RCV-007, SCR-RCV-004 |
| API dự kiến | API-RCV-016 |
| Dependencies | Như FEAT-RCV-005 |
| Priority | Phase 4 |
| Acceptance Criteria | AC-RCV-024 |
| Mở rộng (đặc tả v2) | Tính lại tăng dần sau mỗi phản hồi (đặc tả 12.5 và ví dụ thực tế): mỗi `recovery.offer.alternative_requested` hoặc ghế được trả lại (offer `DECLINED`/`EXPIRED`) → hệ thống tính lại **chỉ cho các booking còn mở**, giữ nguyên gán đã `ACCEPTED` và ghế `RECOVERY_HOLD` của offer đang `OFFERED`; kết quả nằm trong **phạm vi đã duyệt** (`approved_envelope`: chi phí tăng thêm, số nâng hạng, biên hạng) → plan revision `recovery.plan.revised` (nội bộ), gửi offer mới không cần duyệt lại; vượt phạm vi → plan con + approval request MOD-01 (luồng cũ UC-RCV-009). Giới hạn theo booking thay cho giới hạn theo plan (BR-RCV-038; BR-RCV-017 giữ cho plan con). AC-RCV-045, AC-RCV-046 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-RCV-016 — Phát hành lại vé

| Mục | Nội dung |
|---|---|
| Tên chức năng | Ticket Reissue |
| Mô tả | Khi offer `ACCEPTED` (hoặc mặc định `ACCEPT_REPLACEMENT` khi hết hạn): BKG chuyển hold RECOVERY → ghế mới `SOLD`, cập nhật order item; TKT chuyển vé cũ `VOIDED` và phát hành vé mới `ISSUED` cho chủ hiện tại; hoàn chênh lệch (nếu có) qua PAY |
| Mục đích | Khách có vé hợp lệ cho ghế mới; giữ INV-002 |
| Actor | System (saga) |
| Điều kiện trước | Offer `ACCEPTED`; hold RECOVERY còn hiệu lực |
| Điều kiện sau | `affected_bookings.resolution_status=REISSUED`; event `ticket.ticket.voided`, `ticket.ticket.issued` (do TKT phát) |
| Input | `offerId` |
| Output | `newTicketIds[]` |
| Business Rules | BR-RCV-018, BR-RCV-001 |
| Main Flow | 1. BKG: convert hold RECOVERY + đổi ghế order item (idempotent theo `offerId`). 2. TKT: void + issue. 3. PAY: hoàn chênh lệch (nếu > 0). 4. Gửi vé mới |
| Alternative Flow | A1. Diff = 0 → bỏ bước PAY |
| Exception Flow | E1. TKT lỗi → saga retry (backoff, tối đa 5), ghế vẫn được hold RECOVERY; quá retry → `RESOLUTION_FAILED`, cảnh báo OPR (EC-RCV-012) |
| Validation | Mỗi offer chỉ phát hành một lần |
| Permissions | PERM-RCV-017 (khởi phát bởi khách); thực thi nội bộ bằng service account |
| Màn hình liên quan | SCR-RCV-008, SCR-RCV-007 |
| API dự kiến | Kích hoạt bởi API-RCV-019; gọi API nội bộ BKG/TKT/PAY |
| Dependencies | BKG, TKT, PAY |
| Priority | Phase 4 |
| Acceptance Criteria | AC-RCV-025 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-RCV-017 — Hoàn tiền

| Mục | Nội dung |
|---|---|
| Tên chức năng | Recovery Refund |
| Mô tả | Khi offer `DECLINED`, booking `REFUND_ONLY`, hoặc `EXPIRED` với mặc định `REFUND`: tạo refund type `RECOVERY` qua PAY cho các vé bị ảnh hưởng (đã được phê duyệt cùng plan → `REQUESTED → APPROVED`), TKT `REVOKED` vé, cộng tín dụng bồi hoàn theo policy |
| Mục đích | "Phương án cuối là hoàn tiền" |
| Actor | System |
| Điều kiện trước | Plan `EXECUTING` |
| Điều kiện sau | `resolution_status=REFUNDED` khi PAY phát `payment.refund.succeeded` |
| Input | `offerId`, số tiền = Σ paid amount các item bị ảnh hưởng |
| Output | `refundId` |
| Business Rules | BR-RCV-019, BR-RCV-016 |
| Main Flow | 1. Gọi PAY tạo refund với `Idempotency-Key = rcv-offer-{offerId}-refund`. 2. TKT revoke. 3. PAY credit bồi hoàn (nếu có). 4. Chờ event kết quả |
| Alternative Flow | A1. Hoàn ghế bị đóng: ghế vẫn `BLOCKED(INCIDENT)` — không trả về bán |
| Exception Flow | E1. `payment.refund.failed` → retry theo PAY; incident không được đóng (EC-RCV-011) |
| Validation | Tổng hoàn ≤ tổng đã thanh toán của đơn (INV-005) |
| Permissions | Thực thi nội bộ theo plan đã duyệt (PERM-RCV-013 gốc) |
| Màn hình liên quan | SCR-RCV-007, SCR-RCV-008 |
| API dự kiến | Kích hoạt bởi API-RCV-019 / expiry job / API-RCV-014; gọi API refund của PAY |
| Dependencies | PAY, TKT |
| Priority | Phase 4 |
| Acceptance Criteria | AC-RCV-026 |
| Mở rộng (đặc tả v2) | Hoàn tiền/bồi thường theo chính sách: số refund của một plan ≥ `recovery.bulk_refund_batch_min_count` → yêu cầu lô hoàn tiền FEAT-PAY-007 (`source=RECOVERY`, `sourceRef=planId`) thay cho refund lẻ (BR-RCV-043); hủy sự kiện/suất dùng lô PAY tạo theo `catalog.*.cancelled`, RCV không tạo refund trùng (BR-RCV-035); bồi hoàn theo BR-RCV-042. AC-RCV-049, AC-RCV-053 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-RCV-018 — Báo cáo sau sự cố

| Mục | Nội dung |
|---|---|
| Tên chức năng | Post-incident Report & Close |
| Mô tả | Sinh báo cáo: timeline (từ domain events), chỉ số dự kiến vs thực tế (reallocated, refunded, tách nhóm, chi phí, thời gian phản hồi trung vị, tỷ lệ chấp nhận), nguyên nhân, bài học; đóng incident |
| Mục đích | Học từ sự cố; đối chiếu chi phí với Accountant; dữ liệu cho TTM recovery history |
| Actor | OPR (sinh, đóng); ORG, ACT, Admin, Super Admin, Analyst (đọc) |
| Điều kiện trước | Tất cả offer ở trạng thái kết thúc; mọi booking `REISSUED/REFUNDED` |
| Điều kiện sau | Incident `RESOLVED` → (sau khi có báo cáo) `CLOSED`; plan `COMPLETED` |
| Input | `rootCause` (text), `lessonsLearned` (text) |
| Output | Báo cáo (JSON + bản xem HTML/PDF xuất) |
| Business Rules | BR-RCV-023, BR-RCV-024 |
| Main Flow | 1. Khi offer cuối cùng kết thúc và mọi resolution xong → plan `COMPLETED`, incident `RESOLVED`. 2. OPR sinh báo cáo, nhập nguyên nhân. 3. Đóng incident |
| Alternative Flow | A1. Analyst chỉ xem bản tổng hợp ẩn danh |
| Exception Flow | E1. Còn booking `RESOLUTION_FAILED` → `409 RCV_INCIDENT_NOT_CLOSABLE` |
| Validation | `rootCause` 10–4000 ký tự |
| Permissions | PERM-RCV-019, PERM-RCV-020, PERM-RCV-022 |
| Màn hình liên quan | SCR-RCV-009 |
| API dự kiến | API-RCV-021, API-RCV-022, API-RCV-023 |
| Dependencies | `domain_events` (shared kernel), TTM (đọc) |
| Priority | Phase 4 |
| Acceptance Criteria | AC-RCV-027, AC-RCV-028 |
| Mở rộng (đặc tả v2) | `recovery.incident.closed` là domain event chuẩn (đặc tả v2) — phát khi đóng, mang `incidentType`, số booking theo kết quả, tổng chi phí thực tế; báo cáo có phần riêng theo loại sự cố (ví dụ tiến độ lô hoàn tiền cho hủy suất, danh sách ghế chuyển `MAINTENANCE` cho ghế hỏng). Chỉ số báo cáo nuôi dashboard sự cố (FEAT-RCV-020). AC-RCV-054 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-RCV-019 — Phân loại sự cố và mức độ nghiêm trọng

| Mục | Nội dung |
|---|---|
| Tên chức năng | Incident Classification & Severity |
| Mô tả | Gán và điều chỉnh `type` (11 loại, BR-RCV-026), `scopeType` và `severity` (`LOW`/`MEDIUM`/`HIGH`/`CRITICAL`) của incident. Hệ thống **gợi ý** mức độ theo ma trận BR-RCV-027 (số ghế `SOLD` bị ảnh hưởng, phạm vi, thời gian còn lại tới giờ diễn, có khách cần hỗ trợ tiếp cận); Operator chấp nhận hoặc ghi đè kèm lý do. Mỗi loại có **hồ sơ xử lý** (có phong tỏa ghế hay không, chiến lược cho phép, hành động mặc định khi hết hạn) quyết định luồng tiếp theo |
| Mục đích | Phân luồng đúng: ghế hỏng, đổi sơ đồ, hoãn/hủy, thanh toán chưa có vé… cần cách xử lý khác nhau; mức độ quyết định có tạm dừng bán và mức cảnh báo |
| Actor | OPR (phân loại, đổi mức độ); System (gợi ý mức độ, phân loại tự động cho incident nguồn hệ thống) |
| Điều kiện trước | Incident `REPORTED`/`ASSESSING`/`PLANNING`; chưa có plan từ `PENDING_APPROVAL` trở đi khi đổi `type`/`scopeType` |
| Điều kiện sau | `incidents.type/scope_type/severity` cập nhật, `severity_source` (`SUGGESTED`/`MANUAL`), bản ghi `incident_activities` (`RECLASSIFIED`/`SEVERITY_CHANGED`), event nội bộ `recovery.incident.reclassified`; đổi phạm vi → chạy lại đánh giá (FEAT-RCV-002) |
| Input | `type?`, `scopeType?`, `sectionIds[]?`/`seatIds[]?`, `severity?`, `reason` (10–1000 ký tự, bắt buộc khi ghi đè gợi ý hoặc đổi loại), header `If-Match` (version) |
| Output | Incident sau cập nhật, `suggestedSeverity`, `handlingProfile` (theo loại) |
| Business Rules | BR-RCV-026, BR-RCV-027, BR-RCV-024 |
| Main Flow | 1. Incident tạo xong → hệ thống tính `suggestedSeverity` từ assessment sơ bộ. 2. Operator xem trên SCR-RCV-003, chấp nhận hoặc chọn mức khác kèm lý do. 3. Lưu, ghi activity, audit. 4. `CRITICAL` → đề xuất tạm dừng bán (FEAT-RCV-021) và cảnh báo Admin trực |
| Alternative Flow | A1. Assessment mới (tồn kho thay đổi) làm `suggestedSeverity` tăng → badge cảnh báo, không tự ghi đè mức Operator đã chọn. A2. Incident nguồn hệ thống được gán loại sẵn (ví dụ `PAID_NO_TICKET` từ `payment.payment.orphaned`) |
| Exception Flow | E1. Đổi `type` khi plan đã `PENDING_APPROVAL` trở đi → `409 RCV_CLASSIFICATION_LOCKED`. E2. `type` không khớp `scopeType` (ví dụ `EVENT_CANCELLATION` với `SEATS`) → `422 RCV_INVALID_SCOPE`. E3. Version lệch → `409 RCV_VERSION_CONFLICT` |
| Validation | [validations.md §7](validations.md) |
| Permissions | PERM-RCV-023 |
| Màn hình liên quan | SCR-RCV-003, SCR-RCV-001 |
| API dự kiến | API-RCV-026 |
| Dependencies | Không gọi module khác; dùng số liệu FEAT-RCV-002 |
| Priority | Phase 4 |
| Acceptance Criteria | AC-RCV-031 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-RCV-020 — Phân công, theo dõi tiến độ và dashboard sự cố

| Mục | Nội dung |
|---|---|
| Tên chức năng | Incident Assignment, Progress Tracking & Incident Dashboard |
| Mô tả | (a) Gán **người xử lý chính** (Operator) và **người phối hợp** (Venue Manager/Staff/Organizer thuộc tổ chức sự kiện) cho incident. (b) Dòng thời gian tiến độ append-only (`incident_activities`): ghi chú, mốc (đã phong tỏa, đã có plan, đã gửi offer…), liên kết `support_cases` MOD-09 và phiên điều tra MOD-20. (c) **Dashboard sự cố** (đặc tả V.3): số incident theo trạng thái/loại/mức độ, incident quá SLA, tiến độ phản hồi offer, `RESOLUTION_FAILED`, chi phí dự toán vs thực tế; lọc theo tổ chức/sự kiện/thời gian |
| Mục đích | Biết ai đang chịu trách nhiệm, sự cố đang ở bước nào; tổng quan cho Operations Center và Organizer |
| Actor | OPR (phân công, ghi tiến độ, xem toàn nền tảng); ORG (người phối hợp thuộc tổ chức, ghi tiến độ, dashboard theo tổ chức); VM, Staff (ghi tiến độ khi được phân công); ACT, Admin, Super Admin (xem dashboard); Analyst (bản tổng hợp ẩn danh) |
| Điều kiện trước | Incident chưa `CLOSED`/`DISMISSED` (phân công, ghi tiến độ); dashboard: luôn |
| Điều kiện sau | `incidents.assignee_user_id`, `assigned_at`; activity `ASSIGNED`/`NOTE`/`MILESTONE`; event nội bộ `recovery.incident.assigned`; thông báo cho người được giao qua MOD-14; WebSocket `recovery.incident_assigned`, `recovery.dashboard_updated` |
| Input | Phân công: `assigneeUserId`, `collaboratorUserIds[]?`, `note?`. Tiến độ: `activityType` (`NOTE`/`MILESTONE`/`LINK`), `content` (1–2000 ký tự), `linkRef?` (`supportCaseId`/`investigationId`). Dashboard: `organizationId?`, `eventId?`, `from`, `to`, `groupBy` |
| Output | Incident với assignee; danh sách activity (cursor); dashboard `{countsByStatus, countsByType, countsBySeverity, overdue[], offerFunnel, resolutionFailed, costEstimateVsActual}` |
| Business Rules | BR-RCV-028, BR-RCV-024 |
| Main Flow | 1. Incident mới chưa có assignee → hiện ở cột "Chưa phân công" của SCR-RCV-011. 2. Operator tự nhận hoặc giao cho Operator khác; thêm người phối hợp. 3. Người được giao nhận thông báo. 4. Mỗi chuyển trạng thái tự sinh activity `MILESTONE`; người tham gia ghi thêm `NOTE`. 5. Dashboard đọc read model tổng hợp (cập nhật theo event `recovery.*`) |
| Alternative Flow | A1. Assignee bị khóa tài khoản/mất role → incident về "Chưa phân công", cảnh báo. A2. Organizer chỉ thấy dashboard của tổ chức mình |
| Exception Flow | E1. Assignee không có PERM-RCV-003 trong scope → `422 RCV_ASSIGNEE_NOT_ELIGIBLE`. E2. Ghi activity vào incident đã đóng → `409 RCV_INCIDENT_INVALID_STATE` |
| Validation | [validations.md §7](validations.md) |
| Permissions | PERM-RCV-024, PERM-RCV-025, PERM-RCV-026 |
| Màn hình liên quan | SCR-RCV-003 (tab Lịch sử), SCR-RCV-011, SCR-RCV-012 |
| API dự kiến | API-RCV-027, API-RCV-028, API-RCV-029, API-RCV-030 |
| Dependencies | ACC (user, role, scope), MOD-14 (thông báo), MOD-09 (`support_cases`), MOD-20 (liên kết điều tra), MOD-11 (khung xuất báo cáo CSV/Excel/PDF) |
| Priority | Phase 4 |
| Acceptance Criteria | AC-RCV-032, AC-RCV-033 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-RCV-021 — Tạm dừng / mở lại bán vé do sự cố

| Mục | Nội dung |
|---|---|
| Tên chức năng | Incident-driven Sales Pause |
| Mô tả | Từ màn hình incident, Operator (hoặc Organizer của sự kiện) yêu cầu MOD-02 **tạm dừng bán** suất diễn/sự kiện bị ảnh hưởng và **mở lại** khi đủ điều kiện. RCV không ghi `performances`; gọi service interface của MOD-02 và xác nhận qua event `catalog.performance.sales_paused` |
| Mục đích | Khi sự cố lan rộng (đổi sân khấu, giảm sức chứa, đổi sơ đồ) việc khóa từng ghế chưa đủ — cần dừng mọi giao dịch mới trong lúc đánh giá |
| Actor | OPR, ORG; System (đề xuất khi severity `CRITICAL` hoặc `scopeType` ∈ {`PERFORMANCE`, `EVENT`}) |
| Điều kiện trước | Incident `REPORTED`…`RESOLVING`; performance `ON_SALE` (tạm dừng) hoặc `SALES_PAUSED` do chính incident (mở lại) |
| Điều kiện sau | `incidents.sales_pause_state` = `REQUESTED` → `PAUSED` (khi nhận `catalog.performance.sales_paused`) → `RESUMED`; activity `SALES_PAUSE_REQUESTED`; hold `CUSTOMER` đang mở do MOD-02/MOD-04 xử lý theo quy tắc tạm dừng của họ |
| Input | `action` (`PAUSE`/`RESUME`), `performanceIds[]` (mặc định suất của incident), `reason` (10–500 ký tự), `Idempotency-Key` |
| Output | `{salesPauseState, performances:[{performanceId, requested}]}` |
| Business Rules | BR-RCV-029 |
| Main Flow | 1. Operator bấm "Tạm dừng bán" trên SCR-RCV-003. 2. RCV gọi MOD-02 tạm dừng (idempotent theo `rcv-incident-{id}-pause`). 3. MOD-02 phát `catalog.performance.sales_paused`. 4. RCV cập nhật `PAUSED`, thông báo Organizer. 5. Khi điều kiện mở lại thỏa (BR-RCV-029) → Operator/Organizer bấm "Mở lại bán" |
| Alternative Flow | A1. Sự kiện có nhiều incident mở cùng yêu cầu dừng → chỉ mở lại khi incident cuối cùng cho phép. A2. Organizer đã tự dừng bán ở MOD-02 → RCV ghi nhận `PAUSED` không gọi lại |
| Exception Flow | E1. Performance `IN_PROGRESS`/`SALES_CLOSED`/`CANCELLED` → `409 RCV_SALES_PAUSE_NOT_APPLICABLE` (EC-RCV-029). E2. MOD-02 lỗi → `503 RCV_DEPENDENCY_UNAVAILABLE`, `sales_pause_state` giữ nguyên |
| Validation | [validations.md §7](validations.md) |
| Permissions | PERM-RCV-027 |
| Màn hình liên quan | SCR-RCV-003 |
| API dự kiến | API-RCV-031 |
| Dependencies | MOD-02 EVT (tạm dừng/mở lại bán, `catalog.performance.sales_paused`), MOD-14 (thông báo) |
| Priority | Phase 4 |
| Acceptance Criteria | AC-RCV-034 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-RCV-022 — Sự cố ghế hỏng và chuyển bảo trì

| Mục | Nội dung |
|---|---|
| Tên chức năng | Seat Damage Incident & Maintenance Handover |
| Mô tả | Incident `SEAT_DAMAGE` với `scopeType=SEATS` (một hoặc nhiều ghế cụ thể). Xác nhận: ghế `AVAILABLE` → `MAINTENANCE` ngay; ghế `SOLD` → `BLOCKED` (`INCIDENT`), vé `LOCKED` và đi qua luồng phục hồi chuẩn; ghế `HELD` → release hold rồi `MAINTENANCE`; ghế `PAYMENT_PENDING` chờ kết quả (EC-RCV-019). Sau khi mọi khách của ghế đã được giải quyết (`REISSUED`/`REFUNDED`) → **bàn giao bảo trì**: `BLOCKED → MAINTENANCE` qua BKG. Ra khỏi `MAINTENANCE` (sửa xong) là thao tác của BKG, không thuộc RCV |
| Mục đích | Ghế hỏng không bán tiếp; khách đã mua được đổi chỗ có đồng ý; trạng thái ghế phản ánh đúng thực tế vật lý (đặc tả 8 trạng thái) |
| Actor | VM, Staff, ORG (báo cáo); OPR (xác nhận, bàn giao bảo trì); VM (bàn giao bảo trì cho venue của mình) |
| Điều kiện trước | Ghế thuộc `performance_seats` của suất chưa `COMPLETED`/`CANCELLED`; không thuộc incident `SEAT_DAMAGE` mở khác (EC-RCV-018) |
| Điều kiện sau | Ghế `MAINTENANCE` (sau bàn giao), event `booking.seat.status_changed` (BKG phát, `toStatus=MAINTENANCE`, `reason=INCIDENT:{incidentId}`); activity `MILESTONE` |
| Input | Như API-RCV-001 với `type=SEAT_DAMAGE`, `seatIds[]` (1–200); bàn giao: `seatIds[]?` (mặc định mọi ghế của incident đã giải quyết), `note?` |
| Output | `{maintenanceSeatIds[], pendingSeatIds[]}` |
| Business Rules | BR-RCV-030, BR-RCV-002, BR-RCV-001 |
| Main Flow | 1. VM báo ghế hỏng trên SCR-RCV-002 (chọn ghế trên Canvas). 2. Operator xác nhận → BKG chuyển trạng thái theo BR-RCV-030. 3. Ghế đã bán đi tiếp FEAT-RCV-002..017 (thường quy mô nhỏ, chiến lược `BALANCED`). 4. Khi booking của ghế giải quyết xong → Operator/VM bấm "Bàn giao bảo trì" → BKG `BLOCKED → MAINTENANCE`. 5. Báo cáo liệt kê ghế đã chuyển bảo trì |
| Alternative Flow | A1. Không có ghế `SOLD` → incident `ASSESSING → RESOLVED` ngay sau khi chuyển `MAINTENANCE`. A2. Báo nhầm → `DISMISSED`, ghế `MAINTENANCE` do incident này tạo → yêu cầu BKG `MAINTENANCE → AVAILABLE`, ghế `BLOCKED` → `SOLD` |
| Exception Flow | E1. Bàn giao ghế còn booking chưa giải quyết → `409 RCV_SEAT_NOT_RELEASABLE`. E2. BKG từ chối chuyển trạng thái → `503 RCV_DEPENDENCY_UNAVAILABLE`, thử lại idempotent |
| Validation | `seatIds` thuộc suất của incident, không trùng, 1–200 |
| Permissions | PERM-RCV-001, PERM-RCV-003, PERM-RCV-028 |
| Màn hình liên quan | SCR-RCV-002, SCR-RCV-003 |
| API dự kiến | API-RCV-001, API-RCV-004, API-RCV-032 |
| Dependencies | MOD-04 BKG (FEAT-BKG-016 khóa/mở khóa ghế, `booking.seat.status_changed`), MOD-03 MAP (vị trí ghế), MOD-09 TKT |
| Priority | Phase 4 |
| Acceptance Criteria | AC-RCV-035 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-RCV-023 — Thay đổi vị trí sân khấu và giảm sức chứa

| Mục | Nội dung |
|---|---|
| Tên chức năng | Stage Change & Capacity Reduction |
| Mô tả | Hai loại sự cố thay đổi bố trí **không tạo phiên bản sơ đồ mới**: (a) `STAGE_CHANGE` — sân khấu dời/mở rộng làm một tập ghế/hàng không dùng được (bị loại) hoặc chỉ **giảm tầm nhìn** (ghế vẫn dùng được); (b) `CAPACITY_REDUCTION` — cơ quan chức năng/venue giới hạn sức chứa còn `newCapacity` (theo suất hoặc theo khu). Với (b), hệ thống **đề xuất tập ghế phải đóng** bằng thuật toán A4 ([algorithms.md §4.5](algorithms.md)): ưu tiên đóng ghế `AVAILABLE`, sau đó ghế ít ảnh hưởng (ít `SOLD`, ít phá nhóm, ưu tiên nguyên hàng/khu để dễ giăng dây), giữ ghế hỗ trợ tiếp cận. Tập ghế đóng chuyển thành phạm vi incident và đi luồng phục hồi chuẩn |
| Mục đích | Đặc tả 12.2 "Thay đổi vị trí sân khấu", "Giảm sức chứa"; giảm số khách bị ảnh hưởng tới mức tối thiểu |
| Actor | ORG, VM, OPR (báo cáo); OPR (chọn tập ghế đóng, xác nhận) |
| Điều kiện trước | Suất chưa `COMPLETED`/`CANCELLED`; với `CAPACITY_REDUCTION`: `newCapacity` < số ghế đang có thể sử dụng |
| Điều kiện sau | `incidents.seat_ids` = tập ghế đóng đã chốt; ghế bị loại → `BLOCKED` (`INCIDENT`), chuyển `MAINTENANCE` khi không dùng lại trong suất; ghế chỉ giảm tầm nhìn → không đổi trạng thái, booking tương ứng nhận offer **tùy chọn** (mặc định giữ ghế) |
| Input | `type`, `scopeType` (`SEATS`/`ROWS`/`SECTIONS`), `seatIds[]`/`rowIds[]`; `CAPACITY_REDUCTION`: `newCapacity` (theo suất) hoặc `capacityBySection[]`, `selectionMode` (`AUTO_SUGGEST`/`MANUAL`); `STAGE_CHANGE`: `viewImpactSeatIds[]?` |
| Output | `closureProposal {seatIds[], soldAffected, groupsBroken, accessibilityKept}`; incident sau chốt |
| Business Rules | BR-RCV-031, BR-RCV-002, BR-RCV-041 |
| Main Flow | 1. Organizer báo `CAPACITY_REDUCTION` với `newCapacity`. 2. Hệ thống chạy A4 → `closureProposal`. 3. Operator xem trên sơ đồ (SCR-RCV-004 chế độ "Chọn ghế đóng"), chỉnh tay nếu cần. 4. Chốt → xác nhận incident → phong tỏa → FEAT-RCV-002..017 |
| Alternative Flow | A1. `STAGE_CHANGE` chỉ giảm tầm nhìn → offer loại `REPLACEMENT` với `optional=true`, hết hạn = giữ ghế cũ (`KEEP_TICKET`), không tính vào chi phí bắt buộc. A2. Ghế đóng đủ từ ghế `AVAILABLE` → không có booking bị ảnh hưởng, incident `RESOLVED` sau phong tỏa |
| Exception Flow | E1. `newCapacity` < số ghế `SOLD` hiện có → vẫn cho chốt, phần thiếu chỗ xử lý bằng hoàn tiền (`refund_only`). E2. `newCapacity` ≥ sức chứa hiện tại → `422 RCV_INVALID_SCOPE` |
| Validation | `newCapacity` ≥ 0; tập ghế thuộc suất; [validations.md §7](validations.md) |
| Permissions | PERM-RCV-001, PERM-RCV-003, PERM-RCV-006 |
| Màn hình liên quan | SCR-RCV-002, SCR-RCV-003, SCR-RCV-004 |
| API dự kiến | API-RCV-001, API-RCV-004, API-RCV-008 |
| Dependencies | MOD-03 MAP (hình học, hàng, `view_restriction`), MOD-04 BKG, MOD-17 FRG (đếm ghế lẻ khi chọn tập đóng) |
| Priority | Phase 4 |
| Acceptance Criteria | AC-RCV-036 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-RCV-024 — Đánh giá và xử lý thay đổi sơ đồ sau mở bán

| Mục | Nội dung |
|---|---|
| Tên chức năng | Seat Map Change after Sale (WF21) |
| Mô tả | Khi MOD-03 phát `venue.seat_map_version.change_requested` (đổi sơ đồ đã dùng cho suất đang bán — cần phê duyệt và đánh giá tác động), RCV tạo incident `SEAT_MAP_CHANGE` (nguồn `SYSTEM`, `source_ref` = change request) ở `ASSESSING` **không phong tỏa**, so khớp version cũ/mới theo `seat_key`: ghế giữ nguyên (cùng `seat_key`, cùng hạng) / di chuyển hình học / đổi hạng / bị xóa. Ghế `SOLD`/`HELD`/`PAYMENT_PENDING` bị xóa hoặc đổi hạng là **bị ảnh hưởng**. Kết quả đánh giá được đọc bởi người duyệt thay đổi sơ đồ (approval request do MOD-03 tạo ở engine MOD-01). Được duyệt → RCV phong tỏa ghế bị ảnh hưởng và chạy luồng phục hồi (ứng viên = ghế tồn tại ở cả hai version); bị từ chối → incident `DISMISSED` |
| Mục đích | Đặc tả 12.2 "Thay đổi sơ đồ ghế", V.4 "Phê duyệt thay đổi sơ đồ đã mở bán": người duyệt biết trước số khách, chi phí; không vé nào bị đổi ghế ngầm (INV-008, INV-011) |
| Actor | System (nhận event, đánh giá); ORG, VM, OPR, người duyệt thay đổi sơ đồ (xem tác động); OPR (lập phương án sau khi được duyệt) |
| Điều kiện trước | Event `venue.seat_map_version.change_requested` có `performanceIds`, `fromVersionId`, `toVersionId`, `changeRequestId` |
| Điều kiện sau | Incident + `impact_assessments` (có `map_diff`); sau khi khách được giải quyết, số ghế bán bị xóa = 0 → Organizer/VM nhận thông báo có thể gắn lại version (việc gắn lại do MOD-02/MOD-03 thực hiện, FEAT-MAP-025) |
| Input | Payload event; truy vấn: `changeRequestId` |
| Output | `{incidentId, kept, moved, tierChanged, removed, affected:{sold, held, paymentPending}, affectedOrders, compensationEstimateVnd, decisionHint: REBIND_ALLOWED / RECOVERY_REQUIRED}` |
| Business Rules | BR-RCV-032, BR-RCV-001 |
| Main Flow | 1. Nhận event (consumer idempotent theo `changeRequestId`). 2. Diff theo `seat_key` (dùng dữ liệu version bất biến của MAP). 3. Đọc trạng thái ghế BKG. 4. Lưu incident + assessment. 5. Người duyệt xem SCR-RCV-012 tab "Tác động thay đổi sơ đồ". 6. `identity.approval.approved` cho change request → RCV xác nhận incident (phong tỏa ghế bị xóa/đổi hạng) → FEAT-RCV-003..017. 7. Hết ghế bán bị ảnh hưởng → thông báo sẵn sàng gắn lại version |
| Alternative Flow | A1. Không có ghế bán bị ảnh hưởng → `decisionHint=REBIND_ALLOWED`, incident `ASSESSING → RESOLVED` ngay. A2. Ghế chỉ di chuyển hình học (cùng `seat_key`, cùng hạng) → không coi là đổi ghế, không gửi offer; vé giữ nguyên |
| Exception Flow | E1. Change request bị từ chối → incident `DISMISSED` lý do `CHANGE_REJECTED`, không có phong tỏa nào để hoàn tác (EC-RCV-025). E2. `changeRequestId` không tồn tại khi truy vấn → `404 RCV_CHANGE_REQUEST_NOT_FOUND` |
| Validation | Hai version cùng `seat_map_id`; performance thuộc version cũ |
| Permissions | PERM-RCV-029 (xem tác động); PERM-RCV-006 trở đi cho phần phục hồi |
| Màn hình liên quan | SCR-RCV-012, SCR-RCV-003 |
| API dự kiến | API-RCV-033 |
| Dependencies | MOD-03 MAP (`venue.seat_map_version.change_requested`, dữ liệu version, FEAT-MAP-025), MOD-01 (engine phê duyệt), MOD-04 BKG, MOD-15 GSO (bộ giải dùng chung) |
| Priority | Phase 4 |
| Acceptance Criteria | AC-RCV-037, AC-RCV-038 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-RCV-025 — Thay đổi địa điểm

| Mục | Nội dung |
|---|---|
| Tên chức năng | Venue Change |
| Mô tả | Incident `VENUE_CHANGE` (`scopeType=PERFORMANCE`): suất diễn chuyển sang địa điểm khác. Organizer tạo **suất diễn đích** ở MOD-02 (cùng sự kiện, venue mới, chưa mở bán công khai) rồi báo sự cố kèm `targetPerformanceId`. Mọi vé hợp lệ của suất gốc là bị ảnh hưởng. RCV ánh xạ chéo sơ đồ: cùng hạng (theo `tierMapping` do Organizer cung cấp khi tên hạng khác), xếp theo thứ hạng chất lượng tương đối (percentile của `q`) để giữ "vị trí tương đương", giữ nhóm, ưu tiên tiếp cận. Khách chấp nhận → BKG tạo **đơn thay thế** ở suất đích (đơn 0 đồng liên kết đơn gốc) vì INV-014 không cho một đơn chứa ghế của hai suất; vé cũ `VOIDED`, vé mới `ISSUED` |
| Mục đích | Đặc tả 12.2 "Thay đổi địa điểm"; MOD-02 (FEAT-EVT-013) chuyển trường hợp đổi địa điểm sang RCV |
| Actor | ORG (báo cáo, cung cấp ánh xạ hạng), OPR (lập phương án), CUS (phản hồi) |
| Điều kiện trước | Suất gốc chưa `IN_PROGRESS`; suất đích `SCHEDULED`, cùng sự kiện, đã có tồn kho ghế (FEAT-BKG-018) |
| Điều kiện sau | Như luồng chuẩn; `recovery_offers.target_performance_id`; khi mọi booking giải quyết → Organizer hủy suất gốc ở MOD-02 (RCV không tự hủy) |
| Input | API-RCV-001 với `type=VENUE_CHANGE`, `scopeType=PERFORMANCE`, `targetPerformanceId`, `tierMapping[]` (`fromTierId → toTierId`) |
| Output | Plan với gán chéo suất; `capacityShortfall` |
| Business Rules | BR-RCV-033, BR-RCV-001, BR-RCV-006 |
| Main Flow | 1. Organizer tạo suất đích (MOD-02). 2. Báo incident `VENUE_CHANGE`. 3. Operator xác nhận → tạm dừng bán suất gốc (FEAT-RCV-021), không phong tỏa từng ghế (toàn suất). 4. Lập plan, duyệt, gửi offer. 5. Chấp nhận → BKG tạo đơn thay thế + chuyển hold `RECOVERY` ở suất đích thành `SOLD`; TKT phát hành vé mới. 6. Từ chối/hết hạn → hoàn tiền |
| Alternative Flow | A1. Sức chứa venue mới thiếu → phần thiếu `refund_only`, ưu tiên giữ khách cần hỗ trợ tiếp cận và nhóm (EC-RCV-024) |
| Exception Flow | E1. `targetPerformanceId` khác sự kiện hoặc đã mở bán công khai → `422 RCV_TARGET_PERFORMANCE_INVALID` |
| Validation | `tierMapping` phủ mọi hạng có vé bán |
| Permissions | PERM-RCV-001, PERM-RCV-006 |
| Màn hình liên quan | SCR-RCV-002, SCR-RCV-004, SCR-RCV-008 |
| API dự kiến | API-RCV-001, API-RCV-008, API-RCV-019 |
| Dependencies | MOD-02 EVT (suất đích, hủy suất gốc), MOD-03 MAP (hai sơ đồ), MOD-04 BKG (đơn thay thế — yêu cầu bổ sung cho MOD-04), MOD-09 TKT |
| Priority | Phase 4 |
| Acceptance Criteria | AC-RCV-039 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-RCV-026 — Hoãn, hủy sự kiện và hủy suất diễn

| Mục | Nội dung |
|---|---|
| Tên chức năng | Postponement & Cancellation Coordination (WF23, WF24) |
| Mô tả | RCV tự tạo incident khi nhận `catalog.event.postponed` / `catalog.performance.postponed` (`EVENT_POSTPONEMENT`), `catalog.event.cancelled` (`EVENT_CANCELLATION`), `catalog.performance.cancelled` (`PERFORMANCE_CANCELLATION`). Trạng thái sự kiện/suất do MOD-02 sở hữu; RCV điều phối phần **khách hàng**: (a) Hoãn → offer `POSTPONEMENT_CHOICE` cho từng chủ vé: **giữ vé** (mặc định; vé và ghế không đổi khi dời lịch cùng venue/sơ đồ) hoặc **hoàn tiền 100%** trước `refundDeadline` của MOD-02; (b) Hủy → liên kết lô hoàn tiền mà MOD-08 tạo theo `catalog.*.cancelled` (FEAT-PAY-007), theo dõi tiến độ, đề xuất **bồi hoàn thêm** theo chính sách (cần duyệt nếu vượt ngưỡng), thông báo khách, báo cáo |
| Mục đích | Đặc tả 12.2 "Hoãn sự kiện", "Hủy sự kiện", "Hủy một suất diễn"; một nơi theo dõi quyền lợi khách mà không hoàn tiền hai lần |
| Actor | System (tạo incident từ event), OPR (theo dõi, bồi hoàn thêm), ORG (xem), ACT (duyệt bồi hoàn; duyệt lô hoàn tiền ở MOD-08), CUS (chọn giữ vé/hoàn tiền) |
| Điều kiện trước | Event nguồn từ MOD-02 |
| Điều kiện sau | Hoãn: affected booking `KEPT` hoặc `REFUNDED`. Hủy: `incidents.refund_batch_id`; incident `RESOLVED` khi lô `COMPLETED` (hoặc `COMPLETED_WITH_ERRORS` đã xử lý hết lỗi) và bồi hoàn thêm (nếu có) hoàn tất |
| Input | Payload event; bồi hoàn thêm: plan `REFUND_ONLY` với policy bồi hoàn |
| Output | Tiến độ: `{batchId, totalOrders, succeeded, failed, compensationCredited}` |
| Business Rules | BR-RCV-034, BR-RCV-035, BR-RCV-043, BR-RCV-042 |
| Main Flow | Hoãn: 1. Nhận `catalog.performance.postponed`. 2. Incident `ASSESSING`, affected bookings = mọi vé hợp lệ. 3. Khi MOD-02 phát lịch mới (kèm `refundDeadline`) → plan một option `REFUND_ONLY` mang offer `POSTPONEMENT_CHOICE` (duyệt theo BR-RCV-039 khi có bồi hoàn) → gửi offer. 4. Khách chọn hoàn → refund lẻ lý do `EVENT_POSTPONED` qua MOD-08. Hủy: 1. Nhận `catalog.performance.cancelled`. 2. Tìm lô hoàn tiền của MOD-08 theo `sourceRef`; chưa thấy sau `recovery.batch_link_wait_minutes` → cảnh báo Operator (không tự tạo lô trùng). 3. Theo dõi `payment.refund_batch.completed`. 4. Gửi thông báo, báo cáo |
| Alternative Flow | A1. Incident chỗ ngồi đang mở trên suất bị hủy → plan non-terminal `SUPERSEDED`, offer `EXPIRED` lý do `PERFORMANCE_CANCELLED`, hold `RECOVERY` release (WF-RCV-006) và gộp vào incident hủy. A2. Khách đã tự yêu cầu hoàn ở MOD-08 trước khi có offer → booking `NO_ACTION` (EC-RCV-023) |
| Exception Flow | E1. Lô hoàn tiền `COMPLETED_WITH_ERRORS` → incident không đóng tới khi lỗi được xử lý (BR-RCV-023). E2. Yêu cầu lô thủ công khi đã có lô cùng `sourceRef` → `409 RCV_REFUND_BATCH_EXISTS` |
| Validation | Offer `POSTPONEMENT_CHOICE` hạn ≤ `refundDeadline` |
| Permissions | PERM-RCV-030, PERM-RCV-031, PERM-RCV-017 |
| Màn hình liên quan | SCR-RCV-008, SCR-RCV-013, SCR-RCV-006 |
| API dự kiến | API-RCV-034, API-RCV-035, API-RCV-019 |
| Dependencies | MOD-02 EVT (FEAT-EVT-013, FEAT-EVT-014), MOD-08 PAY (FEAT-PAY-005, FEAT-PAY-007), MOD-09 TKT (thu hồi vé), MOD-14 (thông báo) |
| Priority | Phase 4 |
| Acceptance Criteria | AC-RCV-040, AC-RCV-041 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-RCV-027 — Thanh toán thành công nhưng chưa có vé

| Mục | Nội dung |
|---|---|
| Tên chức năng | Paid-without-Ticket Resolution (WF14, WF15) |
| Mô tả | Incident `PAID_NO_TICKET` (nguồn `SYSTEM`) tạo khi nhận `payment.payment.orphaned` (MOD-08: payment `SUCCEEDED` nhưng không có đơn `PAID`/vé hợp lệ — ví dụ thanh toán về sau khi hold hết hạn, hoặc lỗi phát hành vé). Mỗi payment là một affected booking (`case_kind=PAID_NO_TICKET`). Xử lý theo nhánh: (1) Đơn `PAID` nhưng thiếu vé → yêu cầu MOD-09 phát hành vé (idempotent) — không đổi ghế; (2) Đơn `EXPIRED`, ghế gốc còn `AVAILABLE` → giữ ghế bằng hold `RECOVERY` (`AVAILABLE → RECOVERY_HOLD`) rồi hoàn tất đơn và phát hành vé **không cần khách đồng ý** (khách đã trả tiền cho đúng ghế đó); (3) Ghế gốc đã bán cho người khác → offer ghế cùng hạng (`REPLACEMENT`) hoặc hoàn tiền; mặc định khi hết hạn = hoàn tiền |
| Mục đích | Đặc tả 12.2 "Thanh toán thành công nhưng chưa có vé"; không để khách mất tiền mà không có vé, không cấp vé và hoàn tiền cùng lúc |
| Actor | System; OPR (xử lý ngoại lệ); CUS (chọn khi ghế gốc không còn) |
| Điều kiện trước | Payment `SUCCEEDED`; suất chưa `COMPLETED`/`CANCELLED` (nếu đã → chỉ hoàn tiền) |
| Điều kiện sau | Affected booking `FULFILLED` (vé đã phát hành), `REISSUED` (ghế thay thế) hoặc `REFUNDED`; liên kết `support_cases` nếu khách đã khiếu nại |
| Input | Payload `payment.payment.orphaned` (`paymentId`, `orderId?`, `holdId?`, `amount`) |
| Output | Kết quả nhánh xử lý, `ticketIds[]` hoặc `refundId` |
| Business Rules | BR-RCV-036, BR-RCV-005 |
| Main Flow | 1. Consumer idempotent theo `paymentId`. 2. Tạo/gộp incident `PAID_NO_TICKET` theo suất (một incident mở/suất, nhiều affected booking). 3. Xác định nhánh. 4. Nhánh 2: BKG hold `RECOVERY` all-or-nothing → hoàn tất đơn → MOD-09 phát hành vé. 5. Nhánh 3: tìm ứng viên (FEAT-RCV-004) → offer qua luồng chuẩn (duyệt theo BR-RCV-039 khi có nâng hạng/bồi hoàn). 6. Quá `recovery.paid_no_ticket.resolution_minutes` mà nhánh tự động chưa xong → chuyển hoàn tiền |
| Alternative Flow | A1. Ghế gốc bị khách khác giữ đúng lúc RCV giữ → chuyển nhánh 3 (EC-RCV-021). A2. Khách đã mở yêu cầu hỗ trợ → liên kết case, kết quả cập nhật vào case |
| Exception Flow | E1. Event trùng → bỏ qua (EC-RCV-022). E2. MOD-08 đã tự hoàn tiền trước khi RCV xử lý → `NO_ACTION`, không phát hành vé |
| Validation | Số tiền payment = tổng đơn; không có refund `SUCCEEDED` cho cùng payment khi phát hành vé (INV-004, INV-005) |
| Permissions | PERM-RCV-002 (xem), PERM-RCV-017 (khách phản hồi); thực thi nội bộ bằng service account |
| Màn hình liên quan | SCR-RCV-003, SCR-RCV-008 |
| API dự kiến | API-RCV-003, API-RCV-019 |
| Dependencies | MOD-08 PAY (`payment.payment.orphaned`, refund), MOD-04 BKG (FEAT-BKG-014, FEAT-BKG-017), MOD-09 TKT (phát hành vé, `support_cases`), MOD-20 TTM (timeline giao dịch) |
| Priority | Phase 4 |
| Acceptance Criteria | AC-RCV-042, AC-RCV-043 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-RCV-028 — Sai lệch dữ liệu đặt vé

| Mục | Nội dung |
|---|---|
| Tên chức năng | Booking Data Discrepancy Resolution (WF29) |
| Mô tả | Incident `BOOKING_DATA_MISMATCH` (nguồn `SYSTEM` từ `payment.reconciliation.discrepancy_found` / kết quả đối soát INV-002 của MOD-04, hoặc `MANUAL` từ Operator khi xử lý khiếu nại). Mỗi sai lệch là một affected booking với `discrepancy.kind`: `SOLD_SEAT_WITHOUT_TICKET`, `TICKET_WITHOUT_SOLD_SEAT`, `DUPLICATE_TICKET_SAME_SEAT`, `PAID_ORDER_SEAT_NOT_SOLD`, `AMOUNT_MISMATCH`. Operator chọn **hành động khắc phục** (`ISSUE_MISSING_TICKET`, `VOID_DUPLICATE_TICKET`, `OFFER_REPLACEMENT`, `REQUEST_REFUND`, `LINK_INVESTIGATION`), mỗi hành động thực thi qua module sở hữu; điều tra nguyên nhân gốc liên kết MOD-20 (`ttm.investigation.completed`) |
| Mục đích | Đặc tả 12.2 "Sai lệch dữ liệu đặt vé"; khắc phục có kiểm soát thay vì sửa tay trong DB |
| Actor | System (phát hiện), OPR (chọn và thực thi hành động), ACT (duyệt hành động tiền qua MOD-01), CUS (phản hồi khi bị đổi ghế) |
| Điều kiện trước | Incident `ASSESSING`/`PLANNING`/`RESOLVING` |
| Điều kiện sau | Affected booking `CORRECTED` / `REISSUED` / `REFUNDED`; activity `MILESTONE` cho từng hành động; liên kết `investigation_ref` |
| Input | `affectedBookingId`, `action`, `params` (ví dụ `keepTicketId`), `reason` (10–1000), `Idempotency-Key` |
| Output | `{actionId, status, resultRef}` |
| Business Rules | BR-RCV-037, BR-RCV-001 |
| Main Flow | 1. Nhận phát hiện → incident + affected bookings. 2. Operator mở SCR-RCV-014, xem chi tiết và timeline giao dịch (MOD-20). 3. Chọn hành động. 4. Hành động không đổi ghế khách, không liên quan tiền (ví dụ phát hành vé thiếu cho đúng ghế đã bán) → thực thi ngay. 5. Hành động đổi ghế khách → offer (INV-011). 6. Hành động tiền → approval request MOD-01 (Accountant). 7. Hết sai lệch → `RESOLVED` |
| Alternative Flow | A1. Hai vé hợp lệ cùng một ghế, một vé đã check-in → giữ vé đã check-in, vé còn lại nhận offer ghế thay thế hoặc hoàn tiền (EC-RCV-028) |
| Exception Flow | E1. Hành động không hợp lệ với `discrepancy.kind` → `422 RCV_CORRECTIVE_ACTION_NOT_ALLOWED`. E2. Sai lệch đã tự hết khi kiểm tra lại (eventual consistency) → `NO_ACTION` |
| Validation | [validations.md §7](validations.md) |
| Permissions | PERM-RCV-032 |
| Màn hình liên quan | SCR-RCV-014 |
| API dự kiến | API-RCV-036 |
| Dependencies | MOD-04 BKG (FEAT-BKG-015 đối soát), MOD-08 PAY (FEAT-PAY-011 đối soát, refund), MOD-09 TKT (phát hành/void vé), MOD-20 TTM (FEAT-TTM-007, FEAT-TTM-010), MOD-01 (phê duyệt) |
| Priority | Phase 4 (liên kết điều tra MOD-20 khả dụng từ Phase 5; trước đó chỉ dùng dữ liệu đối soát) |
| Acceptance Criteria | AC-RCV-044 |
| Implementation Status | ⬜ Not Started (Planned) |

---

## Kịch bản minh họa (đặc tả v2): 500 ghế

> Ví dụ thực tế của đặc tả v2 mục M12. **Số liệu là giả định minh họa**, không phải kết quả chạy thuật toán hay đo đạc. Dùng làm bộ dữ liệu cho TC-RCV-091 (dự kiến).

**Bối cảnh:** Ban tổ chức đổi vị trí sân khấu (incident `STAGE_CHANGE`, FEAT-RCV-023) khiến **500 ghế đã bán** không thể sử dụng.

| Bước | Diễn biến | FEAT |
|---|---|---|
| 1 | Organizer báo sự cố; Operator xác nhận → 500 ghế `SOLD → BLOCKED (INCIDENT)`, vé `LOCKED (RECOVERY)`; hệ thống gợi ý `severity=HIGH` và đề xuất tạm dừng bán | 001, 019, 021, 023 |
| 2 | Đánh giá: 500 ghế, số đơn/nhóm/khách cần hỗ trợ tiếp cận, tổng giá trị đã trả, `compensationEstimateVnd`, cung ghế thay thế theo hạng | 002, 003 |
| 3 | Operator tạo plan 5 chiến lược; chọn option `BALANCED` sau dry-run nội bộ | 004–011 |
| 4 | Kết quả gán của option (bảng dưới); Organizer duyệt (gồm danh sách 80 nâng hạng miễn phí), Accountant duyệt vì tổng hoàn chênh lệch + hoàn toàn phần + bồi hoàn vượt ngưỡng | 012 |
| 5 | Thực thi: hold `RECOVERY` cho 470 ghế thay thế (`AVAILABLE → RECOVERY_HOLD`), gửi offer cho chủ vé hiện tại | 013 |
| 6 | Khách phản hồi; mỗi phản hồi `REQUEST_ALTERNATIVE`/`DECLINE` kích hoạt tính lại tăng dần cho phần còn lại, **giữ nguyên** các lựa chọn đã `ACCEPTED` | 014, 015 |
| 7 | Chấp nhận → phát hành lại vé; từ chối/hết hạn → hoàn tiền; 30 ghế hoàn toàn bộ (số refund dưới `recovery.bulk_refund_batch_min_count` → refund lẻ) | 016, 017 |
| 8 | Mọi booking giải quyết → báo cáo dự kiến vs thực tế → đóng, phát `recovery.incident.closed` | 018 |

| Phương án xử lý (option `BALANCED`, giả định) | Số ghế | Tiền khách nhận lại | Ghi chú |
|---|---|---|---|
| Chuyển sang ghế cùng hạng | 350 | 0 (+ bồi hoàn theo policy nếu có) | `tierDelta=0` |
| Nâng hạng miễn phí | 80 | 0 | `tierDelta=+1`, chi phí cơ hội tính vào `upgradeOpportunityCostVnd`; cần duyệt (BR-RCV-039) |
| Hạ hạng và hoàn chênh lệch | 40 | `priceDiffRefundVnd` theo BR-RCV-008 | Ví dụ giá giả định: hạng A 2.000.000đ, hạng B 1.500.000đ → hoàn 500.000đ/ghế |
| Hoàn tiền toàn bộ | 30 | Toàn bộ số đã trả của vé | `action=REFUND` (không còn khối ghế phù hợp) |
| **Tổng** | **500** | | Ràng buộc: tổng = số ghế `SOLD` bị ảnh hưởng (AC-RCV-050) |

Tính lại tăng dần (minh họa): giả sử 10 khách trong nhóm "cùng hạng" chọn **yêu cầu phương án khác** và 5 khách nhóm "hạ hạng" từ chối để nhận hoàn tiền toàn phần. Ghế `RECOVERY_HOLD` của 5 offer bị từ chối được trả về tập ứng viên; bộ giải chạy lại **chỉ cho 10 booking** còn mở, cố định mọi gán đã `ACCEPTED` và ghế của offer đang `OFFERED`. Nếu kết quả mới nằm trong `approved_envelope` (không vượt chi phí tăng thêm và số nâng hạng đã duyệt) → gửi offer mới ngay; nếu cần thêm nâng hạng ngoài số đã duyệt → approval request mới (BR-RCV-038).

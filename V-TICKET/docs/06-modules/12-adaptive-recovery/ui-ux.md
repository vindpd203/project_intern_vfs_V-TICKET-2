# UI/UX — MOD-12 Adaptive Recovery Engine (RCV)

> Trạng thái: ⬜ Planned (Phase 4). 6 portal theo đặc tả v2 §VIII: Operations Center `/ops/...` ([operations-center.md](../../12-ui-ux/operations-center.md)), Organizer Portal `/organizer/...` ([organizer-portal.md](../../12-ui-ux/organizer-portal.md)), Finance Portal `/finance/...`, Customer Portal `/me/...` ([customer-portal.md](../../12-ui-ux/customer-portal.md)), Staff Portal `/staff/...`, Admin Portal `/admin/...` ([administration-portal.md](../../12-ui-ux/administration-portal.md)).
> Quyết định phê duyệt (plan, nâng hạng miễn phí, hoàn tiền hàng loạt, bồi hoàn vượt ngưỡng) thực hiện trên màn hình hộp phê duyệt dùng chung của MOD-01 (API-ACC-075/076/077); SCR-RCV-005/006 là màn hình ngữ cảnh RCV hiển thị chi tiết plan và nhúng khung quyết định đó.
> Sơ đồ ghế dùng component Canvas 2D chung của MAP (ADR-006) với lớp overlay: đỏ = khu vực đóng, xanh = ghế thay thế đề xuất, xám = không khả dụng. Mọi màu có thêm pattern/nhãn để không phụ thuộc màu (accessibility).

## Danh mục màn hình

| SCR | Route | Portal | Roles | Feature |
|---|---|---|---|---|
| SCR-RCV-001 | `/ops/incidents` | Operations Center | Operator, Admin, Super Admin (đọc) | FEAT-RCV-001, 019, 020 |
| SCR-RCV-002 | `/ops/incidents/new`, `/staff/incidents/new`, `/organizer/incidents/new` | Operations Center, Staff Portal, Organizer Portal | Operator, Staff, Venue Manager, Organizer | FEAT-RCV-001, 019, 022, 023, 025 |
| SCR-RCV-003 | `/ops/incidents/:incidentId` | Operations Center | Operator; Organizer, Accountant (đọc, scope tổ chức) | FEAT-RCV-001, 002, 003, 019, 020, 021, 022, 027 |
| SCR-RCV-004 | `/ops/incidents/:incidentId/plans/:planId` | Operations Center | Operator | FEAT-RCV-004 … 011, 015, 023, 025 |
| SCR-RCV-005 | `/organizer/recovery/plans/:planId` | Organizer Portal | Organizer | FEAT-RCV-012 |
| SCR-RCV-006 | `/finance/recovery-approvals` | Finance Portal | Accountant | FEAT-RCV-009, 012, 026 |
| SCR-RCV-007 | `/ops/incidents/:incidentId/execution` | Operations Center | Operator | FEAT-RCV-013, 015, 016, 017 |
| SCR-RCV-008 | `/me/recovery-offers/:offerId` | Customer Portal | Customer (owner) | FEAT-RCV-006, 007, 008, 014, 016, 017, 025, 026, 027 |
| SCR-RCV-009 | `/ops/incidents/:incidentId/report` | Operations Center | Operator; Organizer, Accountant, Admin, Super Admin, Analyst (đọc) | FEAT-RCV-018 |
| SCR-RCV-010 | `/organizer/events/:eventId/recovery-policy`, `/admin/settings/recovery-policy` | Organizer Portal, Admin Portal | Organizer, Super Admin | FEAT-RCV-009 |
| SCR-RCV-011 | `/ops/incidents/dashboard` | Operations Center | Operator, Admin, Super Admin; Analyst (chỉ số tổng hợp) | FEAT-RCV-020 |
| SCR-RCV-012 | `/organizer/incidents`, `/organizer/incidents/:incidentId` | Organizer Portal | Organizer, Venue Manager (đọc, scope tổ chức/venue) | FEAT-RCV-020, 024 |
| SCR-RCV-013 | `/ops/incidents/:incidentId/refunds` | Operations Center | Operator; Accountant (đọc) | FEAT-RCV-026 |
| SCR-RCV-014 | `/ops/incidents/:incidentId/discrepancies` | Operations Center | Operator; Accountant (đọc, hành động tiền qua phê duyệt) | FEAT-RCV-027, 028 |
---

### SCR-RCV-001 — Danh sách sự cố

| Mục | Nội dung |
|---|---|
| Mục đích | Theo dõi mọi incident đang mở/đã đóng |
| Entry points | Menu Operations Center; thông báo "Sự cố mới" |
| Layout | Thanh lọc (trạng thái, sự kiện, mức độ, thời gian) + bảng + badge đếm theo trạng thái |
| Components | FilterBar, DataTable (mã, sự kiện, suất diễn, giờ diễn còn lại, mức độ, trạng thái, người phụ trách), CountdownBadge |
| Data / API | API-RCV-002; WebSocket `recovery.incident_updated` |
| Actions | Mở chi tiết; "Báo cáo sự cố" → SCR-RCV-002 |
| States | Loading: skeleton 10 dòng · Empty: "Không có sự cố đang mở" · Error: banner + Thử lại · Permission: 403 page |
| Responsive | ≥1280 bảng đầy đủ; <768 dạng thẻ |

### SCR-RCV-002 — Báo cáo sự cố

| Mục | Nội dung |
|---|---|
| Mục đích | Tạo incident thuộc 11 loại (BR-RCV-026) — trước đặc tả v2 chỉ `SECTION_CLOSURE` |
| Layout | Bước 1 chọn loại sự cố và sự kiện/suất diễn · Bước 2 chọn phạm vi theo loại: section hoặc từng ghế trên sơ đồ (`SECTIONS`/`SEATS`), cả suất/sự kiện (`PERFORMANCE`/`EVENT`), suất đích + ánh xạ hạng (`VENUE_CHANGE`), sức chứa mới (`CAPACITY_REDUCTION`), ghế giảm tầm nhìn (`STAGE_CHANGE`) · Bước 3 mô tả, mức độ (gợi ý tự động theo BR-RCV-027, có thể sửa), ảnh bằng chứng · Tóm tắt |
| Inputs | type (select), performance (select), sections hoặc seats (click trên Canvas, multi), severity (radio, gợi ý sẵn), description (textarea), detectedAt (datetime, mặc định now), evidence (upload ≤ 10 ảnh) |
| Validation | Xem [validations.md](validations.md); nút Gửi disabled khi chưa chọn section |
| Actions | Gửi (API-RCV-001), cảnh báo trùng → "Gộp vào INC-…" / "Vẫn tạo" |
| States | Success: toast + chuyển SCR-RCV-003 (Operator) hoặc màn xác nhận (Staff) · Error 422: hiển thị lỗi tại trường |
| Responsive | Bản `/staff` tối ưu mobile: danh sách section dạng list thay cho Canvas |

### SCR-RCV-003 — Chi tiết sự cố & phạm vi ảnh hưởng

| Mục | Nội dung |
|---|---|
| Layout | Header (mã, loại, mức độ, trạng thái, người phụ trách, trạng thái bán, badge "Tại chỗ" khi `onsite`, countdown tới giờ diễn) · Tab Tổng quan (sơ đồ overlay + thẻ chỉ số 8 trạng thái ghế + dự toán bồi hoàn) · Tab Khách bị ảnh hưởng · Tab Phương án · Tab Lịch sử (timeline activity append-only: phân công, ghi chú, mốc, liên kết) · Tab Bảo trì (chỉ `SEAT_DAMAGE`) |
| Data / API | API-RCV-003, API-RCV-006, API-RCV-007, API-RCV-026, API-RCV-027, API-RCV-028, API-RCV-029, API-RCV-031, API-RCV-032; WebSocket `recovery.incident_updated`, `recovery.incident_assigned` |
| Actions | Xác nhận (API-RCV-004, dialog xác nhận hệ quả phong tỏa), Hủy bỏ (API-RCV-005, lý do bắt buộc), Phân loại lại/đổi mức độ (API-RCV-026; khóa khi plan đã trình), Gán người xử lý (API-RCV-027), Thêm ghi chú/mốc (API-RCV-028), Tạm dừng/mở lại bán (API-RCV-031, dialog nêu hệ quả với khách đang giữ ghế), Bàn giao bảo trì (API-RCV-032), Mở truy vết trong Time Machine (MOD-20), Chạy lại đánh giá, Tạo phương án → SCR-RCV-004 |
| Disabled | Nút Tạo phương án disabled khi chưa `ASSESSING`; tooltip lý do |
| PII | Tên/email/SĐT che; Organizer/Accountant chỉ xem cột tiền và số lượng |
| States | Loading assessment: progress "Đang phân tích …" · Empty (NO_IMPACT): gợi ý đóng sự cố |

### SCR-RCV-004 — Lập & so sánh phương án

| Mục | Nội dung |
|---|---|
| Layout | Panel trái: chọn chiến lược (checkbox 5), tham số (nâng hạng 0/1, cho phép hạ hạng, hành động mặc định, seed); với `CAPACITY_REDUCTION`/`STAGE_CHANGE` thêm chế độ "Chọn ghế đóng" (đề xuất A4, chỉnh tay rồi chốt `closureSeatIds`) · Giữa: bảng so sánh option (cột = chiến lược; dòng = reallocated, refund, tách nhóm, nâng/hạ hạng, hài lòng TB, chi phí 4 thành phần, ghế lẻ phát sinh, ghế tầm nhìn hạn chế, thuật toán, fallback, thời gian solver) · Phải: sơ đồ ghế xem trước option đang chọn |
| Data / API | API-RCV-008, API-RCV-009, API-RCV-010, API-RCV-011, API-RCV-012, API-RCV-015, API-RCV-016 |
| Actions | Tạo phương án · Xem ứng viên của một nhóm · Dry-run (Phase 4: nội bộ; Phase 5: Digital Twin) · Trình duyệt (tạo approval request MOD-01) · Thay thế plan |
| Validation | Trình duyệt disabled khi chưa `SIMULATED` hoặc dry-run stale (badge "Tồn kho đã thay đổi") |
| States | Solver đang chạy: progress theo chiến lược, nút Hủy chờ · Option `INFEASIBLE`: cột xám + lý do · Fallback: badge "Greedy fallback" |
| Responsive | Chỉ hỗ trợ desktop ≥ 1280 (màn hình vận hành) |

### SCR-RCV-005 — Phê duyệt nghiệp vụ (Organizer)

| Mục | Nội dung |
|---|---|
| Entry points | Email/in-app "Phương án chờ duyệt" |
| Layout | Tóm tắt sự cố · Option đã chọn + chỉ số · Kết quả dry-run · Bản xem trước thông báo gửi khách (gồm hạn và hành động mặc định) · Khung quyết định |
| Inputs | Quyết định (Duyệt/Từ chối), comment (bắt buộc khi từ chối) |
| API | API-RCV-009; quyết định qua API-ACC-076/077 (MOD-01). API-RCV-013 Deprecated (ADR-014) |
| States | Permission: nếu user là người tạo plan → banner "Bạn không thể duyệt phương án do mình tạo (SOD-02)", nút disabled · Đã quyết định: hiển thị read-only |

### SCR-RCV-006 — Duyệt tài chính (Accountant)

| Mục | Nội dung |
|---|---|
| Layout | Hàng đợi plan `requiresFinancialApproval` · Chi tiết: breakdown chi phí, so với ngưỡng, số refund, tổng tín dụng bồi hoàn |
| API | API-RCV-009, API-RCV-035; quyết định cấp tài chính qua API-ACC-077 (MOD-01, request `RECOVERY_PLAN` cấp 2 / `REFUND_BATCH`). API-RCV-013 Deprecated (ADR-014) |
| States | Empty: "Không có phương án chờ duyệt tài chính" |

### SCR-RCV-007 — Theo dõi thực thi & phản hồi

| Mục | Nội dung |
|---|---|
| Layout | Thanh tiến độ (offered/accepted/declined/expired) · Bảng offer (trạng thái, hạn, gửi lỗi) · Danh sách `RESOLUTION_FAILED` nổi bật |
| API | API-RCV-014, API-RCV-020, API-RCV-024, API-RCV-016; WebSocket `recovery.execution_progress` |
| Actions | Thực thi (khi `APPROVED`) · Gửi lại thông báo · Tính toán lại · Mở trong Time Machine (MOD-20) cho booking lỗi |

### SCR-RCV-008 — Đề xuất cho khách

| Mục | Nội dung |
|---|---|
| Entry points | Link email, thông báo in-app, `/me/tickets` (badge "Cần phản hồi") |
| Layout | Thông báo sự cố ngắn gọn · Sơ đồ: ghế cũ (gạch chéo) và ghế mới (nổi bật) · Thẻ so sánh hạng/vị trí · Tiền hoàn chênh lệch và bồi hoàn · Countdown hạn · Hành động mặc định nếu không phản hồi |
| Inputs | Chấp nhận / Từ chối và nhận hoàn tiền / Muốn phương án khác (hiển thị số lượt còn lại, ẩn khi hết); checkbox đồng ý ngồi tách (nếu `split`). Offer `POSTPONEMENT_CHOICE`: Giữ vé cho lịch mới / Hoàn tiền (mặc định giữ vé). Đổi địa điểm: hiển thị địa điểm, suất mới và ghế mới. Thanh toán muộn: thông báo vé đã phát hành hoặc ghế tương đương. Ghế tầm nhìn hạn chế: nhãn "Tầm nhìn hạn chế" |
| API | API-RCV-018, API-RCV-019; WebSocket `recovery.offer_updated`; danh sách `/me/recovery-offers` (API-RCV-017) |
| States | Success chấp nhận: "Vé mới đã được phát hành" + link vé · Success từ chối: mã hoàn tiền + thời gian dự kiến · Expired: thông báo kết quả hành động mặc định · Error 409: làm mới trạng thái |
| Responsive | Mobile-first; sơ đồ zoom vào khu vực ghế mới |
| Accessibility | Nút ≥ 44px, countdown có `aria-live="polite"`, mô tả ghế bằng văn bản ("Khu A, hàng F, ghế 12–15") |

### SCR-RCV-009 — Báo cáo sau sự cố

| Mục | Nội dung |
|---|---|
| Layout | Timeline · Bảng dự kiến (option) vs thực tế · Chi phí · Nguyên nhân, bài học · Xuất PDF |
| API | API-RCV-021, API-RCV-022, API-RCV-023 |
| States | Not ready: "Sự cố chưa được giải quyết xong" · Analyst: ẩn mọi định danh |

### SCR-RCV-010 — Chính sách phục hồi

| Mục | Nội dung |
|---|---|
| Inputs | Hạn phản hồi (giờ), lead time tối thiểu (phút), nâng hạng tối đa (0/1), chính sách bồi hoàn (loại + giá trị), ngưỡng duyệt tài chính (chỉ Super Admin/biên nền tảng) |
| API | API-RCV-025 |
| Validation | Hiển thị biên nền tảng cạnh mỗi trường; lỗi 409 `RCV_VERSION_CONFLICT` → "Dữ liệu đã bị người khác thay đổi, tải lại" |
| Disabled | Khóa toàn form khi sự kiện có incident mở |

### SCR-RCV-011 — Dashboard sự cố (Operations Center)

| Mục | Nội dung |
|---|---|
| Mục đích | Bức tranh tổng thể các sự cố đang mở trên toàn nền tảng (đặc tả v2 §12.1 "theo dõi tiến độ") |
| Entry points | Menu Operations Center → Sự cố → Dashboard; cảnh báo "Sự cố chưa có người xử lý" |
| Layout | Hàng thẻ chỉ số (đang mở, theo mức độ, chưa gán, offer quá hạn) · Biểu đồ theo loại/trạng thái · Bảng incident sắp xếp theo mức độ rồi tuổi |
| Data / API | API-RCV-030; WebSocket `recovery.dashboard_updated`, `recovery.incident_assigned` |
| Actions | Lọc tổ chức/sự kiện/mức độ; mở SCR-RCV-003; gán nhanh người xử lý (API-RCV-027) |
| States | Loading: skeleton thẻ · Empty: "Không có sự cố đang mở" · Analyst: chỉ thẻ và biểu đồ, không có bảng định danh |
| Responsive | Desktop ≥ 1280 |

### SCR-RCV-012 — Sự cố của sự kiện (Organizer Portal)

| Mục | Nội dung |
|---|---|
| Mục đích | Organizer/Venue Manager theo dõi sự cố của sự kiện/venue mình và xem tác động của yêu cầu thay đổi sơ đồ sau mở bán |
| Entry points | Menu Organizer Portal → Sự cố; link từ yêu cầu thay đổi sơ đồ (Seat Map Studio, MOD-03) |
| Layout | Danh sách incident (scope tổ chức) · Chi tiết: tóm tắt, tiến độ khách phản hồi, chi phí, tab "Tác động thay đổi sơ đồ" (bảng `removed`/`tierChanged`/`moved`/`added`, số booking, chi phí ước tính) |
| Data / API | API-RCV-002, API-RCV-003, API-RCV-030 (scope tổ chức), API-RCV-033 |
| Actions | Báo cáo sự cố → SCR-RCV-002; mở phê duyệt plan → SCR-RCV-005; mở hộp phê duyệt thay đổi sơ đồ (MOD-01) |
| PII | Chỉ số lượng và tiền, không thông tin cá nhân khách |
| States | Empty: "Sự kiện chưa có sự cố" · Change request không tồn tại: 404 `RCV_CHANGE_REQUEST_NOT_FOUND` |

### SCR-RCV-013 — Tiến độ hoàn tiền của sự cố

| Mục | Nội dung |
|---|---|
| Mục đích | Theo dõi lô hoàn tiền gắn với incident (lô RCV `source=RECOVERY` hoặc lô hủy sự kiện của MOD-08) |
| Layout | Thẻ tổng (yêu cầu, thành công, lỗi, bỏ qua) · Bảng booking (trạng thái hoàn, mã refund) · Liên kết sang lô trong Finance Portal |
| Data / API | API-RCV-034, API-RCV-035; event `payment.refund_batch.completed` cập nhật |
| Actions | Tạo lô hoàn tiền cho plan (khi vượt ngưỡng, nút disabled khi đã có lô) |
| States | Chưa có lô: "Sự cố chưa phát sinh hoàn tiền" · Lô đang chờ duyệt: badge "Chờ phê duyệt (MOD-01)" |

### SCR-RCV-014 — Sai lệch dữ liệu & thanh toán chưa có vé

| Mục | Nội dung |
|---|---|
| Mục đích | Xử lý booking `case_kind=PAID_NO_TICKET`/`DATA_MISMATCH` |
| Layout | Bảng case (loại, đơn, thanh toán, mô tả sai lệch, trạng thái) · Panel chi tiết: dữ liệu đối chiếu từng nguồn (đơn, ghế, vé, thanh toán), kết quả truy vết MOD-20 nếu có |
| Data / API | API-RCV-007 (lọc `caseKind`), API-RCV-036 |
| Actions | Hành động khắc phục (phát hành lại vé, đề xuất ghế thay thế, yêu cầu hoàn tiền — qua phê duyệt, hủy vé trùng, đánh dấu không cần xử lý), lý do bắt buộc; mở Time Machine (MOD-20) |
| Disabled | Hành động không hợp lệ cho loại case bị ẩn; hành động tiền với người thiếu quyền bị disabled kèm tooltip |
| States | Empty: "Không có sai lệch cần xử lý" · 422 `RCV_CORRECTIVE_ACTION_NOT_ALLOWED`: thông báo tại panel |

**Bản mẫu luồng liên module.** [Thử trên trình duyệt](../../12-ui-ux/prototype.html) · [Các bước và giới hạn](../../12-ui-ux/screen-inventory.md#cách-thử-bản-mẫu). Các màn hình nghiệp vụ vẫn ở trạng thái Planned.

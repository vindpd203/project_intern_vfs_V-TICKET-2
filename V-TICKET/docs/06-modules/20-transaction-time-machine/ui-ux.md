# UI/UX — MOD-20 Transaction Time Machine (TTM)

> Trạng thái: ⬜ Planned. Theo 6 portal của đặc tả v2 ([spec-v2-mapping.md §7](../../04-requirements/spec-v2-mapping.md)); route cũ `/ops/time-machine/...` đổi thành `/ops/timeline/...`, `/admin/audit-trail` thành `/admin/audit`. Portal chính: Operations Center `/ops/timeline/...` ([operations-center.md](../../12-ui-ux/operations-center.md)); Finance `/finance/...`; Administration `/admin/...` ([administration-portal.md](../../12-ui-ux/administration-portal.md)). Màn hình vận hành: desktop ≥ 1280px.
> Accountant không dùng Operations Center: SCR-TTM-001, 002, 010, 011, 012 được gắn thêm vào Finance Portal dưới `/finance/timeline/...` (cùng màn hình, dữ liệu lọc theo phạm vi tài chính của PERM-TTM-001/005/023/024).
> Quy ước hiển thị PII: giá trị che có icon khóa; bấm "Hiện" mở dialog lý do (WF-TTM-005).

## Danh mục màn hình

| SCR | Portal | Route | Roles | Feature |
|---|---|---|---|---|
| SCR-TTM-001 | Operations Center | `/ops/timeline` | Operator, Accountant (tài chính), Admin, Super Admin | FEAT-TTM-002 |
| SCR-TTM-002 | Operations Center | `/ops/timeline/aggregates/:aggregateType/:aggregateId` | như trên | FEAT-TTM-001, 003, 004 |
| SCR-TTM-003 | Operations Center | `/ops/timeline/compare` | như trên | FEAT-TTM-005 |
| SCR-TTM-004 | Operations Center | `/ops/timeline/replays/:sessionId` | Operator, Super Admin, Accountant (phiên của mình), Admin (đọc), Analyst (phiên ẩn danh, what-if) | FEAT-TTM-006, 007, 009 |
| SCR-TTM-005 | Operations Center | `/ops/timeline/traces/:traceId` | Operator, Admin, Super Admin | FEAT-TTM-008 |
| SCR-TTM-006 | Operations Center | `/ops/timeline/compensations/:compensationId` (và `/new`) | Operator, Accountant | FEAT-TTM-010 |
| SCR-TTM-007 | Finance Portal, Admin Portal | `/finance/compensations`, `/admin/compensations` | Accountant, Admin, Super Admin | FEAT-TTM-010 |
| SCR-TTM-008 | Operations Center, Organizer Portal | `/ops/timeline/recovery-history`, `/organizer/recovery/history` | Operator, Accountant, Admin, Super Admin, Organizer, Analyst | FEAT-TTM-011 |
| SCR-TTM-009 | Admin Portal | `/admin/audit` (chi tiết: `/admin/audit/:auditLogId`) | Admin, Super Admin; Operator/Accountant (lọc theo phạm vi) | FEAT-TTM-012 |
| SCR-TTM-010 | Operations Center | `/ops/timeline/investigations` | Operator, Super Admin; Accountant (hồ sơ tài chính); Admin (đọc) | FEAT-TTM-019 |
| SCR-TTM-011 | Operations Center | `/ops/timeline/investigations/:investigationId` | như SCR-TTM-010 | FEAT-TTM-017, 018, 019, 007, 014, 016 |
| SCR-TTM-012 | Operations Center | `/ops/timeline/context` | Operator, Admin, Super Admin; Accountant (facet PRICE/POLICY) | FEAT-TTM-014 |
| SCR-TTM-013 | Finance Portal, Operations Center | `/finance/reconciliation/trace/:checkId`, `/ops/timeline/consistency/:checkId` | Accountant, Operator, Super Admin; Admin (đọc) | FEAT-TTM-015 |
| SCR-TTM-014 | Operations Center | `/ops/timeline/history-catalog` | Operator, Admin, Super Admin | FEAT-TTM-013 |

---

### SCR-TTM-001 — Tra cứu giao dịch

| Mục | Nội dung |
|---|---|
| Mục đích | Điểm vào điều tra |
| Entry points | Menu Time Machine; link "Điều tra" từ SCR-RCV-007, từ cảnh báo monitoring |
| Layout | Ô tìm một dòng có chọn loại khóa (Order/Payment/Refund/Ticket/Hold/User/Correlation/Trace/Idempotency) + bộ lọc nâng cao (performance + thời gian) · Bảng kết quả với cột Bất thường (badge đỏ) |
| Validation | Nút Tìm disabled khi chưa có khóa hẹp; thông báo "Thu hẹp phạm vi: tối đa 7 ngày" |
| API | API-TTM-002 |
| States | Loading skeleton · Empty "Không tìm thấy giao dịch" · Error 400 hiển thị gợi ý · Permission: Accountant thấy ghi chú "Chỉ hiển thị giao dịch tài chính" |

### SCR-TTM-002 — Timeline & trạng thái theo thời gian

| Mục | Nội dung |
|---|---|
| Layout | Trái: timeline dọc (event + audit, màu theo module BKG/PAY/TKT/RCV, icon gap) · Trên: thanh trượt thời gian (time scrubber) theo `sequence` · Phải: panel trạng thái tái dựng (JSON tree + badge COMPLETE/INCOMPLETE + hash) · Nút "Tạo snapshot", "So sánh với hiện tại", "Mở trace", "Tạo phiên replay" |
| API | API-TTM-001, API-TTM-003, API-TTM-004, API-TTM-005 |
| States | Gap: banner vàng "Thiếu version 7–8 của Order …" · Projector chưa có: panel trạng thái disabled + lý do · Reconstruction quá lớn: gợi ý dùng replay |
| Accessibility | Timeline điều hướng bằng phím ↑/↓, mỗi mục có nhãn đọc màn hình (loại event, thời gian, actor) |

### SCR-TTM-003 — So sánh trạng thái

| Mục | Nội dung |
|---|---|
| Layout | Hai cột chọn nguồn (aggregate + thời điểm / Hiện tại) · Diff side-by-side, tô màu ADDED/REMOVED/CHANGED kèm ký hiệu +/−/~ |
| API | API-TTM-006 |
| Actions | "Ghi vào RCA", "Tạo bù trừ" (mở SCR-TTM-006 điền sẵn target) |
| States | Equal: "Không có khác biệt" · Error 422 khác loại aggregate |

### SCR-TTM-004 — Phiên replay, RCA, what-if

| Mục | Nội dung |
|---|---|
| Layout | Header trạng thái + progress bar (WebSocket) · Tab Read model (truy vấn bảng sandbox dạng bảng, chỉ đọc) · Tab Bất thường gợi ý · Tab RCA (form: category, summary, chọn bằng chứng từ timeline/trace) · Tab What-if (danh sách mutation, chạy, diff, cảnh báo invariant) |
| API | API-TTM-007, API-TTM-008, API-TTM-009, API-TTM-010, API-TTM-012 |
| States | `RUNNING`: nút Hủy · `FAILED`: lỗi + gợi ý · `EXPIRED`: read model không còn, chỉ xem findings · Analyst: chỉ phiên `ANONYMIZED` |
| Cảnh báo | Banner cố định "Sandbox — không ảnh hưởng dữ liệu thật" |

### SCR-TTM-005 — Trace

| Mục | Nội dung |
|---|---|
| Layout | Waterfall span theo thời gian, nhóm theo module · Chi tiết span (attributes đã lọc) · Danh sách domain event cùng `trace_id` |
| API | API-TTM-011 |
| States | Expired: "Trace đã hết thời gian lưu (7 ngày) — hiển thị event" · 503 backend: chỉ event |

### SCR-TTM-006 — Giao dịch bù trừ (tạo / chi tiết / thực thi)

| Mục | Nội dung |
|---|---|
| Layout | Bước 1 target (aggregate + expectedVersion tự điền) · Bước 2 các bước action (chọn từ danh mục, tham số) · Bước 3 lý do + bằng chứng · Tóm tắt (loại, số tiền, người duyệt cần) · Sau submit: timeline trạng thái, bảng bước với kết quả |
| API | API-TTM-013, API-TTM-014, API-TTM-016, API-TTM-017, API-TTM-022 |
| Validation | Không cho thêm action ngoài danh mục; số tiền > gốc → lỗi tại trường |
| Disabled | Nút Thực thi disabled nếu user là người duyệt (tooltip SOD-06) hoặc chưa `APPROVED`; Retry hiển thị số lần còn lại |
| States | `FAILED`: bước lỗi đỏ + nút "Thử lại từ bước n" · `COMPLETED`: link tới timeline target |

### SCR-TTM-007 — Hàng đợi duyệt bù trừ

| Mục | Nội dung |
|---|---|
| Layout | Bảng compensation chờ tôi duyệt (lọc theo loại) · Panel chi tiết: bằng chứng, diff what-if, trạng thái target hiện tại · Khung quyết định |
| API | API-TTM-022, API-TTM-023; quyết định duyệt gọi engine phê duyệt MOD-01 (API-TTM-015 `Deprecated (ADR-014)`); hộp duyệt chung của MOD-01 liên kết sang màn hình này để xem bằng chứng |
| States | Người tạo xem: nút duyệt ẩn + banner SOD-06 · Empty: "Không có giao dịch chờ duyệt" |

### SCR-TTM-008 — Lịch sử phục hồi

| Mục | Nội dung |
|---|---|
| Layout | Bộ lọc thời gian/sự kiện/loại · Thẻ tổng hợp (số incident, số compensation, tổng tiền đảo, thời gian xử lý trung vị) · Bảng hợp nhất (link sang SCR-RCV-009 hoặc SCR-TTM-006) |
| API | API-TTM-018 |
| States | `partial=true`: banner "Dữ liệu RCV tạm thời không khả dụng" · Analyst: chỉ thẻ tổng hợp |

### SCR-TTM-009 — Audit trail

| Mục | Nội dung |
|---|---|
| Layout | Bộ lọc actor/resource/action/thời gian · Bảng bản ghi (che PII) · Nút Xuất CSV · Dialog "Hiện thông tin" (lý do, caseRef, break-glass cho SA) |
| API | API-TTM-019, API-TTM-020, API-TTM-021 |
| States | Export đang tạo: toast + thông báo khi xong · Reveal còn hiệu lực: countdown 15 phút · Không có nút sửa/xóa (append-only) |
| Chi tiết bản ghi (v2) | Drawer/route `/admin/audit/:auditLogId`: ai (che), role + scope đã dùng, lúc nào, module, tài nguyên, kết quả (`SUCCESS`/`DENIED`/`FAILED`), lý do, diff `before_state` → `after_state` (đã che lúc ghi), timeline lịch sử phê duyệt (bước, người duyệt, quyết định, lý do từ chối — đọc từ MOD-01), link "Mở timeline tài nguyên" (SCR-TTM-002). API-TTM-037 |
| Bộ lọc bổ sung (v2) | Module, kết quả; Accountant/Operator thấy ghi chú phạm vi đang áp dụng |

### SCR-TTM-010 — Danh sách hồ sơ điều tra

| Mục | Nội dung |
|---|---|
| Portal / Route | Operations Center · `/ops/timeline/investigations` |
| Mục đích | Hàng việc điều tra của Operator: hồ sơ tự mở từ cảnh báo (`payment.payment.orphaned`), từ support case, từ sự cố |
| Entry points | Menu Timeline; link "Điều tra" từ support case MOD-09, SCR-RCV-007, SCR-TTM-013 |
| Layout | Bộ lọc trạng thái/nguồn/người phụ trách/thời gian · Bảng (mã hồ sơ, tiêu đề, nguồn, khóa giao dịch, bước lỗi, số giao dịch ảnh hưởng, trạng thái, người phụ trách) · Nút "Tạo hồ sơ" (dialog: nguồn, khóa, tiêu đề) |
| API | API-TTM-028, API-TTM-029 |
| States | Loading skeleton · Empty "Chưa có hồ sơ điều tra" · Error 403 · Accountant: ghi chú "Chỉ hồ sơ tài chính" · Admin: không có nút Tạo |
| Responsive | Desktop ≥ 1280px; tablet chỉ đọc |

### SCR-TTM-011 — Không gian điều tra

| Mục | Nội dung |
|---|---|
| Portal / Route | Operations Center · `/ops/timeline/investigations/:investigationId` |
| Mục đích | Một màn hình cho toàn bộ vụ việc: timeline giao dịch, bước lỗi, ngữ cảnh, phạm vi, RCA, bù trừ, báo cáo |
| Layout | Header (mã, trạng thái, nguồn + link support case/incident, nút Kết luận/Đóng/Mở lại/Hủy) · Cột trái: timeline theo `sequence` (như ví dụ đặc tả, mỗi dòng có thời gian, hoạt động, kết quả, nhóm lịch sử) · Cột phải dạng tab: **Bước lỗi** (sơ đồ bước mẫu luồng, bước lỗi đỏ, số lần thử, kiểm tra quyền sở hữu ghế) · **Ngữ cảnh** (facet tại mốc đã chọn) · **Phạm vi** (thẻ tổng hợp + bảng, nút "Tạo sự cố MOD-12" khi vượt ngưỡng) · **Mô phỏng lại** (link phiên RESIMULATION, kết quả từng bước) · **RCA** (form findings, version) · **Bù trừ** (danh sách compensation, nút "Đề xuất" mở SCR-TTM-006 điền sẵn) · **Báo cáo** (xuất PDF/CSV, lịch sử xuất) |
| Validation | Kết luận disabled khi thiếu RCA hoặc bước lỗi (tooltip lý do); Đóng disabled khi còn compensation chưa kết thúc |
| API | API-TTM-030 … API-TTM-036, API-TTM-001, API-TTM-025, API-TTM-007/008 |
| States | Phân tích phạm vi đang chạy: progress qua WebSocket `ttm.investigation_updated` · Kết quả `INCOMPLETE` (gap version): banner vàng · `CONCLUDED`: form RCA chỉ đọc, nút Mở lại · Banner cố định ở tab Mô phỏng lại: "Môi trường cô lập — không thanh toán, hoàn tiền hay phát hành vé thật" |
| Accessibility | Timeline điều hướng bằng phím; trạng thái bước dùng cả màu và nhãn chữ (OK/FAILED/MISSING/LATE) |

### SCR-TTM-012 — Ngữ cảnh tại thời điểm

| Mục | Nội dung |
|---|---|
| Portal / Route | Operations Center · `/ops/timeline/context` |
| Layout | Chọn đối tượng (suất diễn + nhãn ghế / orderId / performanceId) · Chọn thời điểm (date-time đến giây, hoặc kéo từ timeline) · Checkbox facet · Thẻ kết quả từng facet có badge `RECORDED`/`DERIVED`/`UNAVAILABLE` và link bằng chứng · Mini seat map hiển thị ghế theo 8 trạng thái tại T (đọc phiên bản sơ đồ có hiệu lực) |
| API | API-TTM-025 |
| States | Facet bị cấm (Accountant chọn HOLDER): checkbox disabled + tooltip · 404 T trước khi tồn tại · Loading per-facet |

### SCR-TTM-013 — Truy vết đối chiếu (reconciliation trace)

| Mục | Nội dung |
|---|---|
| Portal / Route | Finance Portal `/finance/reconciliation/trace/:checkId`; Operations Center `/ops/timeline/consistency/:checkId` |
| Entry points | Nút "Truy vết" trên mục đối soát của MOD-08; nút "Đối chiếu suất diễn" trên SCR-TTM-001 |
| Layout | Phạm vi + luật đã chạy · Thẻ đếm theo loại sai lệch · Bảng sai lệch (loại, mức, aggregate liên quan, phát hiện tại sequence, link timeline) · Nút "Mở điều tra" (Operator) |
| API | API-TTM-026, API-TTM-027 |
| States | `RUNNING`: progress lô · `partial=true`: banner luật lỗi · Empty "Không có sai lệch ngoài cửa sổ dung sai (300 giây)" · Không có nút sửa dữ liệu (chỉ đọc) |

### SCR-TTM-014 — Danh mục & độ phủ lịch sử

| Mục | Nội dung |
|---|---|
| Portal / Route | Operations Center · `/ops/timeline/history-catalog` |
| Layout | Bảng 10 nhóm lịch sử (nguồn event/audit, module sở hữu) · Chọn suất diễn + khoảng ≤ 7 ngày → cột số bản ghi, gap, trạng thái `OK`/`GAP`/`NO_SOURCE` · Link "Xem timeline nhóm" |
| API | API-TTM-024 |
| States | Chưa chọn suất diễn: chỉ danh mục tĩnh · `GAP`: badge đỏ + gợi ý kiểm tra outbox |

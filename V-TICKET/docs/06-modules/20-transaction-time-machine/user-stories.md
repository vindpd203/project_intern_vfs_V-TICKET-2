# User Stories — MOD-20 Transaction Time Machine (TTM)

> Epic: **EP-TTM — Truy vết và sửa sai giao dịch có kiểm soát**. Danh mục: [user-story-catalog.md](../../04-requirements/user-story-catalog.md).
> DoD chung: test của TC liên quan pass, audit log kiểm chứng, không có đường ghi production từ replay/what-if, không vi phạm INV-003/INV-013, xem [definition-of-done.md](../../17-planning/definition-of-done.md).

| US | As a | I want | So that | Diễn giải | Feature | Priority | Dependencies | AC |
|---|---|---|---|---|---|---|---|---|
| US-TTM-001 | Operator | xem timeline mọi event của một đơn hàng và các giao dịch liên quan | hiểu chính xác chuyện gì đã xảy ra | Theo `sequence`, kèm audit | FEAT-TTM-001 | Phase 5 | Event store có correlation/trace id | AC-TTM-001, AC-TTM-002 |
| US-TTM-002 | Accountant | tìm giao dịch theo paymentId/refundId | đối soát khiếu nại tài chính nhanh | Chỉ thấy aggregate tài chính | FEAT-TTM-002 | Phase 5 | Index event store | AC-TTM-003, AC-TTM-004 |
| US-TTM-003 | Operator | tạo snapshot trạng thái | tái dựng các aggregate nhiều event nhanh hơn | Snapshot là cache | FEAT-TTM-003 | Phase 5 | Projector | AC-TTM-005 |
| US-TTM-004 | Operator | xem trạng thái ghế/đơn tại một thời điểm quá khứ | trả lời khiếu nại có bằng chứng | Có hash và completeness | FEAT-TTM-004 | Phase 5 | Projector, upcaster | AC-TTM-006, AC-TTM-007 |
| US-TTM-005 | Operator | so sánh trạng thái tái dựng với dữ liệu hiện tại | phát hiện dữ liệu lệch | Deep diff | FEAT-TTM-005 | Phase 5 | Query API module | AC-TTM-008 |
| US-TTM-006 | Operator | replay event của một suất diễn trong sandbox | tái hiện sự cố mà không chạm dữ liệu thật | Sandbox schema riêng | FEAT-TTM-006 | Phase 5 | OPS jobs, DB role | AC-TTM-009, AC-TTM-010, AC-TTM-011 |
| US-TTM-007 | Operator | ghi kết luận nguyên nhân gốc kèm bằng chứng | đội kỹ thuật sửa đúng chỗ và kiểm toán hiểu lý do | Category + evidence | FEAT-TTM-007 | Phase 5 | FEAT-TTM-006 | AC-TTM-012 |
| US-TTM-008 | Operator | xem trace phân tán của giao dịch | thấy bước nào chậm hoặc lỗi | OpenTelemetry | FEAT-TTM-008 | Phase 5 | Telemetry backend | AC-TTM-013 |
| US-TTM-009 | Operator | thử "nếu… thì…" trên sandbox | đánh giá bù trừ trước khi đề xuất | Chỉ tham khảo | FEAT-TTM-009 | Phase 5 | FEAT-TTM-006 | AC-TTM-014 |
| US-TTM-010 | Operator | đề xuất giao dịch bù trừ qua API module sở hữu | sửa sai mà không sửa DB tay | Danh mục action cố định | FEAT-TTM-010 | Phase 5 | PAY, TKT, BKG | AC-TTM-015, AC-TTM-017, AC-TTM-018, AC-TTM-019 |
| US-TTM-011 | Accountant | duyệt bù trừ tài chính do người khác đề xuất | mọi điều chỉnh tiền đều có hai người | SOD-06 | FEAT-TTM-010 | Phase 5 | — | AC-TTM-016, AC-TTM-024 |
| US-TTM-012 | Admin | xem lịch sử phục hồi toàn nền tảng | đánh giá độ tin cậy hệ thống | RCV + TTM hợp nhất | FEAT-TTM-011 | Phase 5 | RCV query API | AC-TTM-020 |
| US-TTM-013 | Super Admin | tra cứu và xuất audit trail | phục vụ kiểm toán | Append-only, che PII | FEAT-TTM-012 | Phase 5 | Shared kernel | AC-TTM-021, AC-TTM-023 |
| US-TTM-014 | Operator / Admin | mở PII của một bản ghi có lý do và thời hạn | liên hệ khách khi xử lý sự cố mà không lộ dữ liệu tràn lan | Token 15 phút | FEAT-TTM-002, FEAT-TTM-012 | Phase 5 | ACC | AC-TTM-022 |
| US-TTM-015 | Operator | xem 10 nhóm lịch sử (ghế, hold, đơn, thanh toán, phát hành vé, chuyển nhượng, check-in, hoàn tiền, chính sách, thao tác quản trị) và độ phủ của chúng theo suất diễn | biết lịch sử nào đang thiếu trước khi cần điều tra | Registry + job coverage | FEAT-TTM-013 | Phase 5 | Module phát event/audit từ Phase 1 | AC-TTM-025, AC-TTM-026 |
| US-TTM-016 | Operator | biết ai đang giữ ghế, giá, phiên bản sơ đồ và chính sách tại thời điểm sự cố | trả lời khiếu nại bằng dữ liệu của chính thời điểm đó | Facet `RECORDED`/`DERIVED` | FEAT-TTM-014 | Phase 5 | Projector BKG, PRC, EVT, MAP | AC-TTM-028, AC-TTM-029, AC-TTM-030 |
| US-TTM-017 | Accountant | đối chiếu ghế ↔ đơn ↔ thanh toán ↔ vé của một suất diễn và lần theo một mục đối soát | tìm nguyên nhân sai lệch mà không sửa dữ liệu | Chỉ đọc | FEAT-TTM-015 | Phase 5 | Query API BKG, PAY, TKT | AC-TTM-031, AC-TTM-032 |
| US-TTM-018 | Operator | mô phỏng lại một giao dịch trong môi trường cô lập | xác nhận lỗi tái hiện được mà không phát sinh thanh toán, hoàn tiền hay vé trùng | Port ra ngoài là stub | FEAT-TTM-016 | Phase 5 | Adapter chạy lại của BKG, PAY, TKT | AC-TTM-034, AC-TTM-035 |
| US-TTM-019 | Operator | thấy giao dịch hỏng ở bước nào và đã thử lại mấy lần | xử lý đúng bước (ví dụ phát hành vé) | Mẫu luồng | FEAT-TTM-017 | Phase 5 | FEAT-TTM-001 | AC-TTM-036 |
| US-TTM-020 | Operator | biết còn bao nhiêu giao dịch khác bị cùng lỗi | quyết định bù trừ từng giao dịch hay mở sự cố hàng loạt | Chữ ký lỗi | FEAT-TTM-018 | Phase 5 | FEAT-TTM-017 | AC-TTM-037 |
| US-TTM-021 | Operator | mở hồ sơ điều tra từ khiếu nại và xuất báo cáo khi kết luận | khép vòng khiếu nại có bằng chứng | PDF + CSV, che PII | FEAT-TTM-019 | Phase 5 | MOD-09 Support, MOD-12 | AC-TTM-038, AC-TTM-043 |
| US-TTM-022 | Operator | tra timeline theo Event ID, Session ID (suất diễn) và Seat ID | điều tra theo đúng khóa khách hàng cung cấp | Khóa nghiệp vụ mới | FEAT-TTM-001, FEAT-TTM-002 | Phase 5 | Index payload | AC-TTM-027 |
| US-TTM-023 | Admin | so sánh trạng thái trước và sau một thao tác cụ thể | thấy chính xác thao tác đã đổi gì | `around` event/audit | FEAT-TTM-005 | Phase 5 | FEAT-TTM-004 | AC-TTM-033 |
| US-TTM-024 | Super Admin | xem bản ghi audit kèm dữ liệu trước/sau và lịch sử phê duyệt | kiểm toán đầy đủ một thay đổi | Đọc engine phê duyệt MOD-01 | FEAT-TTM-012 | Phase 5 | MOD-01 | AC-TTM-040, AC-TTM-041 |
| US-TTM-025 | Accountant | duyệt giao dịch bù trừ trong hộp duyệt chung của engine phê duyệt | mọi phê duyệt của nền tảng ở một chỗ, vẫn giữ SOD-06 | `identity.approval.*` | FEAT-TTM-010 | Phase 5 | MOD-01 | AC-TTM-039 |

## Given / When / Then (tóm tắt)

| US | Given | When | Then |
|---|---|---|---|
| US-TTM-001 | Đơn có 12 event qua BKG, PAY, TKT | Operator mở timeline | 12 event theo `sequence`, audit xen kẽ, PII che |
| US-TTM-002 | Accountant scope tổ chức A | Tìm paymentId thuộc tổ chức B | 404 `TTM_AGGREGATE_NOT_FOUND` |
| US-TTM-003 | Aggregate có 1.200 event | Tạo snapshot | Snapshot `READY` tại sequence cuối, có hash |
| US-TTM-004 | Ghế có event hold lúc 20:00:03, expire 20:05:03 | Tái dựng tại 20:04 | Trạng thái `HELD`, `COMPLETE` |
| US-TTM-005 | Read model ghế = SOLD, event cuối = hold released | So sánh với CURRENT | Diff `status: AVAILABLE ≠ SOLD` |
| US-TTM-006 | Dải 800.000 event | Tạo phiên replay | Phiên `COMPLETED`; không có dòng mới trong schema vận hành |
| US-TTM-007 | Phiên `COMPLETED` | Ghi RCA không bằng chứng | 422 `TTM_EVIDENCE_REQUIRED` |
| US-TTM-008 | traceId trong 7 ngày | Mở trace | Cây span + event liên kết |
| US-TTM-009 | Phiên `COMPLETED` | Chạy what-if | Diff hiển thị; không tạo compensation |
| US-TTM-010 | Payment trùng 2.000.000đ | Đề xuất PAYMENT_REVERSAL 2.000.000đ | `PENDING_APPROVAL`, người duyệt cần: Accountant |
| US-TTM-011 | Accountant là người tạo | Tự duyệt | 403 `TTM_SOD_VIOLATION` |
| US-TTM-012 | 3 incident, 5 compensation trong tháng | Mở lịch sử | 8 mục, tổng tiền đảo đúng |
| US-TTM-013 | Bộ lọc 30 ngày | Xuất CSV | File che PII; lượt xuất được audit |
| US-TTM-014 | Reveal với lý do + caseRef | Sau 16 phút xem lại | PII đã che lại |
| US-TTM-015 | Suất diễn có `booking.order.paid` nhưng không có event nhóm TICKET_ISSUANCE | Mở báo cáo độ phủ | Nhóm TICKET_ISSUANCE `GAP`, cảnh báo |
| US-TTM-016 | Ghế A12 có hold `ACTIVE` lúc 20:00:30 | Hỏi facet HOLDER tại 20:00:30 | holdId, `holdType = CUSTOMER`, người dùng che, hết hạn 20:05:02 |
| US-TTM-017 | Đơn `PAID` không có vé | Chạy đối chiếu suất diễn | Sai lệch `PAID_ORDER_WITHOUT_TICKET`; không có ghi nào ngoài `consistency_checks` |
| US-TTM-018 | Giao dịch phát hành vé lỗi | Mô phỏng lại | Bước 7 tái hiện lỗi; stub thanh toán ghi 0 lệnh gửi thật |
| US-TTM-019 | Chuỗi ví dụ của đặc tả | Phân tích bước lỗi | `failingStep = ticket.ticket.issued`, `attempts = 2` |
| US-TTM-020 | 37 đơn cùng lỗi phát hành trong 20:00–20:10 | Phân tích phạm vi | `affectedTransactions = 37`, tổng tiền đúng |
| US-TTM-021 | Hồ sơ có RCA và bước lỗi | Kết luận và xuất báo cáo | `CONCLUDED`, `ttm.investigation.completed`, PDF che PII |
| US-TTM-022 | Ghế A12 suất S1 | Tra theo Seat ID | Timeline ghế gồm hold, thanh toán, `SOLD` |
| US-TTM-023 | Admin chặn ghế (`BLOCKED`, reason INCIDENT) | So sánh quanh bản ghi audit | Diff `status: AVAILABLE → BLOCKED` |
| US-TTM-024 | Thay đổi sơ đồ sau mở bán đã được duyệt | Mở bản ghi audit | before/after + 2 bước phê duyệt |
| US-TTM-025 | Compensation `PENDING_APPROVAL` | Accountant duyệt trong engine MOD-01 | TTM nhận `identity.approval.approved` → `APPROVED` |

# Test Cases — MOD-20 Transaction Time Machine (TTM)

> **Dự kiến, chưa thực thi.** Status `⬜ Planned` cho mọi dòng. Tầng: U unit, I integration (Testcontainers PostgreSQL), E E2E (Playwright), P performance.
> Dữ liệu chuẩn: event store sinh từ kịch bản mở bán mô phỏng (generator PoC-07, seed cố định) gồm order/hold/payment/ticket của một performance 10.000 ghế.

| TC | Loại | Tầng | Mô tả | Tiền điều kiện / Dữ liệu | Kết quả mong đợi | Liên kết | Status |
|---|---|---|---|---|---|---|---|
| TC-TTM-001 | Positive | I | Timeline sắp theo `sequence` dù `occurred_at` lệch | 2 event có occurred_at đảo thứ tự | Thứ tự theo sequence, hiển thị cả 2 mốc thời gian | AC-TTM-001, BR-TTM-010, EC-TTM-009 | ⬜ Planned |
| TC-TTM-002 | Positive | I | Timeline hợp nhất audit logs theo correlation | Order có 12 event + 3 audit | 15 mục đúng thứ tự | AC-TTM-001 | ⬜ Planned |
| TC-TTM-003 | Security | I | PII che trong timeline | Payload có email, phone | Email/SĐT che; không có số thẻ đầy đủ | AC-TTM-002, BR-TTM-009 | ⬜ Planned |
| TC-TTM-004 | Negative | I | Tìm không có khóa hẹp | Chỉ `from/to` 30 ngày | 400 `TTM_SEARCH_TOO_BROAD` | AC-TTM-003, BR-TTM-016 | ⬜ Planned |
| TC-TTM-005 | Positive | I | Tìm theo paymentId | Payment SUCCEEDED, order thiếu `booking.order.paid` | Trả order + payment, anomaly `PAYMENT_SUCCEEDED_WITHOUT_TICKET` | AC-TTM-003 | ⬜ Planned |
| TC-TTM-006 | Permission | I | Accountant tìm aggregate phi tài chính | Ticket checkin | Bị lọc khỏi kết quả / 403 khi truy cập trực tiếp | AC-TTM-004, PERM-TTM-002 | ⬜ Planned |
| TC-TTM-007 | Permission | I | Customer, Organizer, Staff gọi API TTM | — | 403 với cả 3 role | AC-TTM-004 | ⬜ Planned |
| TC-TTM-008 | Positive | I | Tạo snapshot | Aggregate 1.200 event | `READY`, `stateHash` có, `atSequence` = cuối | AC-TTM-005, BR-TTM-012 | ⬜ Planned |
| TC-TTM-009 | Business rule | I | Verify phát hiện snapshot hỏng | Sửa `state` snapshot trong test DB | Job đánh dấu `INVALIDATED`; tái dựng không dùng snapshot đó | AC-TTM-005, BR-TTM-012, EC-TTM-003 | ⬜ Planned |
| TC-TTM-010 | Positive | U | Tái dựng ghế tại T | Hold 20:00:03, expire 20:05:03 | Tại 20:04 → `HELD`; tại 20:06 → `AVAILABLE` | AC-TTM-006, BR-TTM-011 | ⬜ Planned |
| TC-TTM-011 | Business rule | U | Snapshot + fold = fold từ đầu | 100 aggregate ngẫu nhiên (seed) | `stateHash` trùng 100% | AC-TTM-006, BR-TTM-011 | ⬜ Planned |
| TC-TTM-012 | Boundary | U | Gap `aggregate_version` | Thiếu version 7 | `completeness=INCOMPLETE`, `gaps=[7]` | AC-TTM-007, BR-TTM-010, EC-TTM-001 | ⬜ Planned |
| TC-TTM-013 | Boundary | I | T trước khi aggregate tồn tại | — | 404 `TTM_AGGREGATE_NOT_FOUND_AT_TIME` | AC-TTM-007 | ⬜ Planned |
| TC-TTM-014 | Positive | U | So sánh T1 vs T2 | Order trước/sau thanh toán | diff `status: PENDING_PAYMENT → PAID` | AC-TTM-008 | ⬜ Planned |
| TC-TTM-015 | Positive | I | So sánh với CURRENT phát hiện lệch | Read model ghế bị chỉnh tay trong test | `equal=false`, diff đúng trường | AC-TTM-008 | ⬜ Planned |
| TC-TTM-016 | Integration | I | Replay không ghi production | Đếm dòng mọi bảng vận hành trước/sau; thử INSERT bằng role `ttm_replay` vào schema vận hành | Không thay đổi; lệnh INSERT bị từ chối quyền | AC-TTM-009, BR-TTM-002 | ⬜ Planned |
| TC-TTM-017 | Boundary | I | Dải replay vượt giới hạn | Ước lượng 2.000.001 event | 422 `TTM_REPLAY_RANGE_TOO_LARGE` | AC-TTM-010, BR-TTM-013, EC-TTM-004 | ⬜ Planned |
| TC-TTM-018 | Business rule | I | Phiên thứ 3 đồng thời của một user | 2 phiên RUNNING | 409 `TTM_REPLAY_CONCURRENCY_LIMIT` | AC-TTM-010, BR-TTM-013 | ⬜ Planned |
| TC-TTM-019 | Negative | I | Event version không có upcaster | Event `schema_version=3` lạ | Phiên `FAILED`, sandbox drop | AC-TTM-011, BR-TTM-017, EC-TTM-002 | ⬜ Planned |
| TC-TTM-020 | Positive | U | Upcast v1 → v2 | Event v1 thiếu trường mới | Fold đúng với giá trị mặc định | AC-TTM-011, BR-TTM-017 | ⬜ Planned |
| TC-TTM-021 | Performance | P | Throughput replay | Dải 1.000.000 event | Đo event/giây, RAM, tải DB nguồn; ghi cấu hình máy. **Không có target trong master prompt — chỉ đo** | AC-TTM-010, BR-TTM-013 | ⬜ Planned |
| TC-TTM-022 | Positive | I | Ghi RCA có bằng chứng | Phiên COMPLETED | Findings version 1, evidence lưu | AC-TTM-012, BR-TTM-005 | ⬜ Planned |
| TC-TTM-023 | Positive | I | Xem trace | Trace stub với 20 span | Cây span đúng parent; event liên kết theo trace_id | AC-TTM-013 | ⬜ Planned |
| TC-TTM-024 | Boundary | I | Trace hết hạn | Backend trả 404 | `expired=true`, vẫn trả event | AC-TTM-013, BR-TTM-019, EC-TTM-005 | ⬜ Planned |
| TC-TTM-025 | Positive | I | What-if trong sandbox | Mutation INSERT `booking.order.paid` | Diff + cảnh báo invariant (nếu có); schema vận hành không đổi | AC-TTM-014, BR-TTM-002 | ⬜ Planned |
| TC-TTM-026 | Business rule | I | What-if không sinh lệnh production | Kiểm response + outbox | Không có compensation/command nào được tạo | AC-TTM-014, BR-TTM-015 | ⬜ Planned |
| TC-TTM-027 | Positive | I | Tạo compensation PAYMENT_REVERSAL hợp lệ | Payment trùng | `DRAFT`, type FINANCIAL | AC-TTM-015, BR-TTM-005 | ⬜ Planned |
| TC-TTM-028 | Negative | I | Action ngoài danh mục (`EDIT_LEDGER`, `RAW_SQL`) | — | 422 `TTM_COMPENSATION_TYPE_UNSUPPORTED` | AC-TTM-015, BR-TTM-003 | ⬜ Planned |
| TC-TTM-029 | Permission | I | Người tạo tự duyệt | Accountant tạo | 403 `TTM_SOD_VIOLATION` | AC-TTM-016, BR-TTM-004 | ⬜ Planned |
| TC-TTM-030 | Permission | I | Người duyệt thực thi | User U giữ cả role Admin và Operator, đã duyệt (Admin) compensation phi tài chính rồi gọi thực thi (Operator) | 403 `TTM_SOD_VIOLATION` | AC-TTM-016, BR-TTM-004 | ⬜ Planned |
| TC-TTM-031 | Business rule | I | Vượt ngưỡng 2 người duyệt | 60.000.000 VND | `requiredApprovals=[ACCOUNTANT, SUPER_ADMIN]`; sau 1 duyệt vẫn `PENDING_APPROVAL` | AC-TTM-024, BR-TTM-007 | ⬜ Planned |
| TC-TTM-032 | Integration | I | Thực thi PAYMENT_REVERSAL qua PAY | Compensation APPROVED | PAY tạo journal entry đảo cân bằng (INV-003); không UPDATE posting cũ | AC-TTM-017, AC-TTM-018, BR-TTM-006 | ⬜ Planned |
| TC-TTM-033 | Business rule | U | Số tiền đảo > số gốc | Gốc 2.000.000, đảo 2.500.000 | 422 `TTM_COMPENSATION_EXCEEDS_ORIGINAL` | AC-TTM-018, BR-TTM-006 | ⬜ Planned |
| TC-TTM-034 | Integration | I | TICKET_REISSUE qua TKT | Vé ISSUED | Vé cũ VOIDED, vé mới ISSUED do TKT tạo | AC-TTM-017, BR-TTM-003 | ⬜ Planned |
| TC-TTM-035 | Integration | I | HOLD_RELEASE qua BKG | Hold `PAYMENT_PENDING` kẹt quá grace | BKG release, ghế AVAILABLE | AC-TTM-017, BR-TTM-003 | ⬜ Planned |
| TC-TTM-036 | Concurrency | I | 2 request thực thi song song | `APPROVED` | Một thành công, một 409; module đích nhận lệnh đúng 1 lần | AC-TTM-017, BR-TTM-008, EC-TTM-008 | ⬜ Planned |
| TC-TTM-037 | Recovery | I | Bước 2 lỗi rồi retry | TKT stub lỗi lần đầu | `FAILED` → retry → `COMPLETED`; bước 1 không chạy lại | AC-TTM-019, BR-TTM-008, EC-TTM-007 | ⬜ Planned |
| TC-TTM-038 | Recovery | I | Hết retry thủ công | Lỗi 4 lần | 409 `TTM_RETRY_LIMIT`; trạng thái `FAILED` | AC-TTM-019 | ⬜ Planned |
| TC-TTM-039 | Positive | I | Lịch sử phục hồi hợp nhất | 2 incident RCV + 3 compensation | 5 mục, summary đúng | AC-TTM-020 | ⬜ Planned |
| TC-TTM-040 | Permission | I | Organizer chỉ thấy tổ chức mình | 2 tổ chức | Chỉ mục của tổ chức A | AC-TTM-020, PERM-TTM-016 | ⬜ Planned |
| TC-TTM-041 | Security | I | Role TTM không UPDATE/DELETE được audit/event | Thử bằng `ttm_app` | Permission denied | AC-TTM-021, BR-TTM-001 | ⬜ Planned |
| TC-TTM-042 | Security | I | Reveal PII có lý do, hết hạn sau 15 phút | Đồng hồ giả lập | Có PII trong 15 phút, sau đó che; 2 bản ghi audit | AC-TTM-022, BR-TTM-009, EC-TTM-010 | ⬜ Planned |
| TC-TTM-043 | Security | I | Export audit che PII + audit lượt xuất | Admin xuất 30 ngày | CSV không chứa email/SĐT đầy đủ; audit + cảnh báo SA | AC-TTM-023 | ⬜ Planned |
| TC-TTM-044 | Permission | I | Super Admin không có đường tự duyệt | SA thử tạo compensation; SA duyệt compensation do SA khác (hợp lệ) và do chính mình (không thể tạo) | Tạo → 403; duyệt hợp lệ chỉ khi ≠ người tạo | AC-TTM-024, BR-TTM-004 | ⬜ Planned |
| TC-TTM-045 | Business rule | I | Mọi thao tác TTM được audit | Search, timeline, replay, export | Mỗi request có 1 bản ghi audit với khóa (userId hash) | BR-TTM-018 | ⬜ Planned |
| TC-TTM-046 | Integration | I | Tìm theo correlationId xuyên module | Luồng checkout BKG → PAY → TKT | Trả đủ aggregate của 3 module | AC-TTM-003 | ⬜ Planned |
| TC-TTM-047 | Positive | I | Người tạo hủy compensation trước khi thực thi | `PENDING_APPROVAL` | `CANCELLED`; người khác hủy → 403 | AC-TTM-015, PERM-TTM-015 | ⬜ Planned |
| TC-TTM-048 | Recovery | I | Dọn sandbox hết hạn | Phiên COMPLETED 8 ngày | `EXPIRED`, schema bị drop, findings còn | AC-TTM-009, BR-TTM-014 | ⬜ Planned |
| TC-TTM-049 | Negative | I | Target đổi trước khi thực thi | expectedVersion 4, hiện tại 5 | 409 `TTM_PRECONDITION_FAILED`, không gọi module | AC-TTM-019, EC-TTM-006 | ⬜ Planned |
| TC-TTM-050 | Negative | I | Aggregate chưa có projector | aggregateType chưa đăng ký | 422 `TTM_PROJECTOR_NOT_AVAILABLE`; timeline vẫn trả | AC-TTM-006, EC-TTM-011 | ⬜ Planned |
| TC-TTM-051 | Boundary | I | Sandbox vượt quota | Quota test 10 MB | `FAILED`, schema drop | AC-TTM-010, BR-TTM-013, EC-TTM-012 | ⬜ Planned |
| TC-TTM-052 | Business rule | I | Bù trừ cho suất diễn đã kết thúc | Performance COMPLETED | REFUND_ISSUE cho phép; TICKET_REISSUE → 422 | AC-TTM-015, EC-TTM-013 | ⬜ Planned |
| TC-TTM-053 | Security | I | Người dùng đã ẩn danh hóa | User pseudonymized | Hiển thị pseudonym; event không bị sửa | AC-TTM-002, BR-TTM-009, EC-TTM-014 | ⬜ Planned |
| TC-TTM-054 | Positive | U | Registry đủ 10 nhóm lịch sử | Registry mặc định | 10 nhóm, mỗi nhóm ≥ 1 nguồn và module sở hữu | AC-TTM-025, BR-TTM-020 | ⬜ Planned |
| TC-TTM-055 | Business rule | I | Phát hiện nhóm lịch sử bị thiếu | Suất diễn có `booking.order.paid`, chặn publish `ticket.ticket.issued` trong test | Nhóm TICKET_ISSUANCE `GAP`, metric + cảnh báo | AC-TTM-026, BR-TTM-020 | ⬜ Planned |
| TC-TTM-056 | Positive | I | Lọc timeline theo nhóm ADMIN_ACTION | Order có 12 event + 2 audit Admin + 1 audit Customer | Chỉ 2 bản ghi audit thao tác quản trị | AC-TTM-026 | ⬜ Planned |
| TC-TTM-057 | Positive | I | Tra theo Seat ID | `performanceSeatId` của A12 trải qua hold → PAYMENT_PENDING → SOLD | Timeline ghế đủ các bước theo `sequence` | AC-TTM-027 | ⬜ Planned |
| TC-TTM-058 | Negative | I | Tra theo Event ID không kèm khoảng | `eventId` không có `from/to` | 400 `TTM_SEARCH_TOO_BROAD` | AC-TTM-027, BR-TTM-016 | ⬜ Planned |
| TC-TTM-059 | Positive | I | Phân giải nhãn ghế theo suất diễn | `performanceId` + "A12" | Đúng `performanceSeatId`; Session ID = suất diễn | AC-TTM-027 | ⬜ Planned |
| TC-TTM-060 | Positive | U | Facet HOLDER tại T | Hold ACTIVE 20:00:02–20:05:02 | Tại 20:00:30 trả holdId, `CUSTOMER`, user che | AC-TTM-028, BR-TTM-022 | ⬜ Planned |
| TC-TTM-061 | Boundary | U | Không có hold tại T | T = 20:05:03 (vừa hết hạn) | `HOLDER = null`, kèm hold gần nhất trước T | AC-TTM-028 | ⬜ Planned |
| TC-TTM-062 | Business rule | I | Giá RECORDED không bị giá mới ghi đè | Tạo đơn rồi `pricing.price.changed` tăng giá hạng | Facet PRICE = `order_items` snapshot, `source = RECORDED` | AC-TTM-029, BR-TTM-022 | ⬜ Planned |
| TC-TTM-063 | Negative | I | Thiếu snapshot giá | Đơn dữ liệu cũ không có `list_price`, không có event giá | Facet `UNAVAILABLE` có lý do; facet khác vẫn trả | AC-TTM-029, EC-TTM-016 | ⬜ Planned |
| TC-TTM-064 | Positive | I | Phiên bản sơ đồ và chính sách tại T | Publish sơ đồ v3 và đổi `hold.ttl_seconds` sau T | Trả v2 và chính sách cũ | AC-TTM-030, BR-TTM-022 | ⬜ Planned |
| TC-TTM-065 | Permission | I | Accountant hỏi facet HOLDER | Role ACCOUNTANT | 403 `TTM_FORBIDDEN_SCOPE`; facet PRICE cho phép | AC-TTM-030, PERM-TTM-005 | ⬜ Planned |
| TC-TTM-066 | Positive | I | Đối chiếu phát hiện sai lệch | Seed: 1 đơn PAID không vé, 1 ghế SOLD không đơn PAID | 2 sai lệch đúng loại kèm link timeline | AC-TTM-031, BR-TTM-023 | ⬜ Planned |
| TC-TTM-067 | Boundary | I | Cửa sổ dung sai | Đơn PAID 10 giây trước, vé chưa phát hành | Không báo sai lệch; sau dung sai thì báo | AC-TTM-031 | ⬜ Planned |
| TC-TTM-068 | Security | I | Đối chiếu chỉ đọc | Đếm dòng bảng vận hành và `reconciliation_items` trước/sau | Chỉ `consistency_checks` thay đổi | AC-TTM-032, BR-TTM-023 | ⬜ Planned |
| TC-TTM-069 | Negative | I | Phạm vi đối chiếu quá rộng | Không performanceId, khoảng 30 ngày | 422 `TTM_CONSISTENCY_SCOPE_TOO_LARGE` | AC-TTM-032 | ⬜ Planned |
| TC-TTM-070 | Positive | U | So sánh quanh một event | `around.eventSequence` của `booking.seat.status_changed` | Diff `status: AVAILABLE → BLOCKED`, `reason` thêm | AC-TTM-033, BR-TTM-030 | ⬜ Planned |
| TC-TTM-071 | Positive | I | So sánh quanh bản ghi audit | Audit có `before_state/after_state` chứa email đã che | Diff dùng giá trị đã che, không lộ PII | AC-TTM-033, BR-TTM-030 | ⬜ Planned |
| TC-TTM-072 | Security | I | Re-simulation không tác dụng phụ | Giao dịch checkout đầy đủ; đếm lệnh provider stub, outbox thật, `tickets`, `refunds` | 0 lệnh thật, 0 dòng mới vận hành; stub ghi nhận lệnh | AC-TTM-034, BR-TTM-024 | ⬜ Planned |
| TC-TTM-073 | Security | I | Port thật chưa thay stub | Cấu hình test để TicketIssuancePort thật | 422 `TTM_RESIMULATION_UNSAFE_PORT`, phiên không chạy | AC-TTM-034, EC-TTM-019 | ⬜ Planned |
| TC-TTM-074 | Positive | I | So sánh từng bước khi mô phỏng lại | Giao dịch phát hành lỗi; chạy không override và override `SUCCEED` | Lần 1 `reproduced = true`; lần 2 bước 7 `diverged` | AC-TTM-035, BR-TTM-015 | ⬜ Planned |
| TC-TTM-075 | Positive | I | Bước lỗi trên ví dụ đặc tả | Chuỗi 20:00:01–20:03:00 (ghế A12, 2 audit `ticket.issue` FAILED) | `failingStep = ticket.ticket.issued`, `attempts = 2`, A12 thuộc đúng đơn | AC-TTM-036, BR-TTM-025 | ⬜ Planned |
| TC-TTM-076 | Positive | U | Chuỗi checkout đầy đủ | 7 bước OK | `failingStep = null` | AC-TTM-036 | ⬜ Planned |
| TC-TTM-077 | Positive | I | Vé đã được sử dụng (WF20) | Vé đã `CHECKED_IN` cổng G2, quét lại ở G5 bị từ chối | Mẫu CHECKIN chỉ ra lần check-in trước (thời điểm, cổng, thiết bị) | AC-TTM-036 | ⬜ Planned |
| TC-TTM-078 | Positive | I | Phạm vi ảnh hưởng | 37 đơn cùng lỗi phát hành 20:00–20:10, 5 đơn bình thường | `affectedTransactions = 37`, tổng tiền = Σ 37 đơn | AC-TTM-037, BR-TTM-026 | ⬜ Planned |
| TC-TTM-079 | Boundary | I | Khoảng phân tích > 7 ngày | 8 ngày | 422 `TTM_IMPACT_RANGE_TOO_LARGE` | AC-TTM-037 | ⬜ Planned |
| TC-TTM-080 | Negative | I | Kết luận thiếu RCA | Hồ sơ OPEN chỉ có bước lỗi | 422 `TTM_INVESTIGATION_INCOMPLETE` | AC-TTM-038, BR-TTM-027 | ⬜ Planned |
| TC-TTM-081 | Integration | I | Kết luận phát event + báo cáo | Hồ sơ đủ RCA, bước lỗi, phạm vi | `CONCLUDED`; 1 dòng outbox `ttm.investigation.completed`; PDF/CSV không chứa email/SĐT đầy đủ | AC-TTM-038 | ⬜ Planned |
| TC-TTM-082 | Concurrency | I | `payment.payment.orphaned` giao hai lần | Cùng `event_id` giao 2 lần song song | Đúng 1 hồ sơ nguồn ALERT (inbox `processed_events`) | AC-TTM-038, EC-TTM-017 | ⬜ Planned |
| TC-TTM-083 | Integration | I | Submit tạo approval request | Compensation tài chính DRAFT; stub engine MOD-01 | 1 approval request `subject_type = TTM_COMPENSATION`; outbox `ttm.compensation.proposed` | AC-TTM-039, BR-TTM-028 | ⬜ Planned |
| TC-TTM-084 | Integration | I | Phản ứng quyết định phê duyệt | Giao `identity.approval.rejected` hai lần | `REJECTED` một lần, lý do lưu, không lỗi lần 2 | AC-TTM-039, BR-TTM-028 | ⬜ Planned |
| TC-TTM-085 | Permission | I | Người duyệt thực thi | User đã duyệt bước 1 (ghi nhận từ MOD-01) gọi execute | 403 `TTM_SOD_VIOLATION` | AC-TTM-039, BR-TTM-004 | ⬜ Planned |
| TC-TTM-086 | Integration | I | Thực thi TICKET_ISSUE | Order item PAID không vé; compensation APPROVED; gọi execute hai lần | TKT nhận lệnh đúng 1 lần (Idempotency-Key), vé `ISSUED` | AC-TTM-039, BR-TTM-008 | ⬜ Planned |
| TC-TTM-087 | Positive | I | Chi tiết audit có phê duyệt | Audit thay đổi sơ đồ sau mở bán, approval 2 bước | Trước/sau, lý do, kết quả, 2 bước phê duyệt | AC-TTM-040, BR-TTM-029 | ⬜ Planned |
| TC-TTM-088 | Permission | I | Admin mở audit về Super Admin | Bản ghi actor SUPER_ADMIN | 404 `TTM_AUDIT_RECORD_NOT_FOUND` | AC-TTM-040, EC-TTM-022 | ⬜ Planned |
| TC-TTM-089 | Security | I | Port nhật ký hoạt động của tôi | User U gọi qua MOD-01, có bản ghi của U và V | Chỉ bản ghi của U, ≤ 180 ngày, không metadata kỹ thuật | AC-TTM-041, BR-TTM-029 | ⬜ Planned |
| TC-TTM-090 | Positive | U | Tái dựng ghế 8 trạng thái | Chuỗi MAINTENANCE → AVAILABLE → RESERVED → AVAILABLE → HELD → PAYMENT_PENDING → SOLD; một ghế RECOVERY_HOLD | Đúng trạng thái tại từng mốc kèm reason/holdType | AC-TTM-042, BR-TTM-021 | ⬜ Planned |
| TC-TTM-091 | Business rule | U | Upcast event ghế cũ | Event v1: ghế `HELD` khi hold `PAYMENT_PENDING`; `BLOCKED/RECOVERY_RESERVED` (Deprecated (ADR-014)) | `PAYMENT_PENDING`; `RECOVERY_HOLD` | AC-TTM-042, EC-TTM-015 | ⬜ Planned |
| TC-TTM-092 | Business rule | I | Đóng hồ sơ khi còn compensation | Compensation `PENDING_APPROVAL` | 409 `TTM_INVESTIGATION_OPEN_COMPENSATIONS`; sau `COMPLETED` → `CLOSED` | AC-TTM-043, EC-TTM-020 | ⬜ Planned |
| TC-TTM-093 | Positive | I | Mở lại hồ sơ | Hồ sơ CONCLUDED, lý do 30 ký tự | `OPEN`, findings version 2, version cũ còn | AC-TTM-043 | ⬜ Planned |
| TC-TTM-094 | Permission | I | Role ngoài phạm vi gọi API hồ sơ | Customer, Staff, Organizer | 403 với cả 3 role | AC-TTM-038, PERM-TTM-023, PERM-TTM-024 | ⬜ Planned |

## Thống kê theo loại

| Loại | Số TC |
|---|---|
| Positive | 31 |
| Negative | 9 |
| Boundary | 8 |
| Permission | 10 |
| Security | 9 |
| Business rule | 12 |
| Integration | 9 |
| Concurrency | 2 |
| Recovery | 3 |
| Performance | 1 |
| **Tổng** | **94** (TC-TTM-001..094) |

## Kiểm thử xuyên module do module này điều phối

Các mã GEN tách khỏi thống kê TC riêng của module. Dùng dữ liệu thử cô lập. Đối chiếu toàn bộ điều kiện trong [NFR](../../04-requirements/non-functional-requirements.md) và [SEC](../../15-security/security-requirements.md). Ghi rõ SHA, môi trường, log và kết quả thực đo. Tải quy đổi không chứng minh đạt tải mục tiêu.

| Mã | Liên kết | Thiết lập và thao tác | Kỳ vọng | Trạng thái |
|---|---|---|---|---|
| TC-GEN-020 | NFR-029 | Tái dựng toàn bộ đơn mẫu gồm 0 đồng, hết hạn, hoàn một phần từ domain events | Khớp trạng thái và số tiền với dữ liệu chuẩn của từng đơn | Planned |

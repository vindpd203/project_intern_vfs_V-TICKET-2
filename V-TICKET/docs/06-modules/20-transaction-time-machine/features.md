# Features — MOD-20 Transaction Time Machine (TTM)

> `FEAT-TTM-NNN` ↔ `FR-TTM-NNN` (cùng số) trong [functional-requirements.md](../../04-requirements/functional-requirements.md). Mọi Implementation Status: **⬜ Not Started (Planned)**.
> Viết tắt: OPR = Operator, ACT = Accountant, ADM = Admin, SA = Super Admin. "Aggregate hỗ trợ" = Order, SeatHold, PerformanceSeat, Payment, Refund, Ticket, RecoveryOffer (bổ sung đặc tả v2, chỉ đọc cho ngữ cảnh: EventPolicy, PriceTable, SeatMapVersion, ResaleListing).
> Ưu tiên: toàn module thuộc **Phase 5** ([spec-v2-mapping.md §2](../../04-requirements/spec-v2-mapping.md)); các bảng kernel `domain_events`/outbox/`audit_logs` mà TTM đọc được xây từ **Phase 1**.

## Ánh xạ đặc tả v2

Nguồn: [product-specification-v2.md](../../04-requirements/product-specification-v2.md) mục M20 (20.1–20.4) và mục V.5 Audit & Activity Log. Mỗi gạch đầu dòng của đặc tả xuất hiện đúng một lần.

| Mục | Gạch đầu dòng đặc tả | FEAT | Độ phủ |
|---|---|---|---|
| 20.1 | Lưu lịch sử thay đổi trạng thái ghế (8 trạng thái) | FEAT-TTM-013, FEAT-TTM-001 | Mới |
| 20.1 | Lưu lịch sử giữ ghế | FEAT-TTM-013 | Mới |
| 20.1 | Lưu lịch sử đơn hàng | FEAT-TTM-013 | Mới |
| 20.1 | Lưu lịch sử thanh toán | FEAT-TTM-013 | Mới |
| 20.1 | Lưu lịch sử phát hành vé | FEAT-TTM-013 | Mới |
| 20.1 | Lưu lịch sử chuyển nhượng | FEAT-TTM-013 | Mới |
| 20.1 | Lưu lịch sử check-in | FEAT-TTM-013 | Mới |
| 20.1 | Lưu lịch sử hoàn tiền | FEAT-TTM-013 | Mới |
| 20.1 | Lưu lịch sử thay đổi chính sách | FEAT-TTM-013 | Mới |
| 20.1 | Lưu lịch sử thao tác quản trị | FEAT-TTM-013, FEAT-TTM-012 | Mới |
| 20.2 | Tra cứu theo User ID | FEAT-TTM-002 | Đã có |
| 20.2 | Tra cứu theo Event ID | FEAT-TTM-002, FEAT-TTM-001 | Mở rộng |
| 20.2 | Tra cứu theo Session ID (= suất diễn, đặc tả mục 2.4 "Event Session") | FEAT-TTM-002, FEAT-TTM-001 | Mở rộng |
| 20.2 | Tra cứu theo Seat ID (`performance_seats.id`) | FEAT-TTM-002, FEAT-TTM-001 | Mở rộng |
| 20.2 | Tra cứu theo Booking ID (= lượt giữ ghế `seat_holds.id` của MOD-04) | FEAT-TTM-002 | Đã có |
| 20.2 | Tra cứu theo Order ID | FEAT-TTM-002 | Đã có |
| 20.2 | Tra cứu theo Payment ID | FEAT-TTM-002 | Đã có |
| 20.2 | Tra cứu theo Ticket ID | FEAT-TTM-002 | Đã có |
| 20.2 | Tra cứu theo Refund ID | FEAT-TTM-002 | Đã có |
| 20.2 | Tra cứu theo Correlation ID | FEAT-TTM-002 | Đã có |
| 20.3 | Xem trạng thái ghế tại một thời điểm trong quá khứ | FEAT-TTM-004 | Mở rộng |
| 20.3 | Xem ai đang giữ ghế tại thời điểm xảy ra sự cố | FEAT-TTM-014 | Mới |
| 20.3 | Xem giá vé tại thời điểm đặt | FEAT-TTM-014 | Mới |
| 20.3 | Xem phiên bản sơ đồ đang áp dụng | FEAT-TTM-014 | Mới |
| 20.3 | Xem chính sách đang áp dụng | FEAT-TTM-014 | Mới |
| 20.3 | Tái dựng trạng thái đơn hàng | FEAT-TTM-004 | Đã có |
| 20.3 | Đối chiếu dữ liệu giữa các module | FEAT-TTM-015 | Mới |
| 20.3 | So sánh trạng thái trước và sau một thao tác | FEAT-TTM-005 | Mở rộng |
| 20.4 | Tái hiện chuỗi sự kiện | FEAT-TTM-006, FEAT-TTM-001 | Đã có |
| 20.4 | Mô phỏng lại giao dịch trong môi trường cô lập | FEAT-TTM-016 | Mới |
| 20.4 | Phát hiện bước xảy ra lỗi | FEAT-TTM-017 | Mới |
| 20.4 | Phân tích nguyên nhân gốc | FEAT-TTM-007 | Mở rộng |
| 20.4 | Xác định phạm vi ảnh hưởng | FEAT-TTM-018 | Mới |
| 20.4 | Đề xuất giao dịch bù trừ | FEAT-TTM-010 | Mở rộng |
| 20.4 | Xuất báo cáo điều tra | FEAT-TTM-019 | Mới |
| V.5 | Ai thực hiện thao tác | FEAT-TTM-012 | Đã có |
| V.5 | Thực hiện lúc nào | FEAT-TTM-012 | Đã có |
| V.5 | Thực hiện trên tài nguyên nào | FEAT-TTM-012 | Đã có |
| V.5 | Dữ liệu trước khi thay đổi | FEAT-TTM-012 | Mở rộng |
| V.5 | Dữ liệu sau khi thay đổi | FEAT-TTM-012 | Mở rộng |
| V.5 | Lý do thay đổi | FEAT-TTM-012 | Đã có |
| V.5 | Kết quả thực hiện | FEAT-TTM-012 | Đã có |
| V.5 | Lịch sử phê duyệt (đọc từ engine phê duyệt của MOD-01) | FEAT-TTM-012 | Mở rộng |
| V.5 | Tra cứu và xuất nhật ký theo quyền hạn (kể cả nhật ký hoạt động người dùng của MOD-01 là bộ lọc trên API tra cứu này) | FEAT-TTM-012 | Mở rộng |

Tổng: 44 gạch đầu dòng — Đã có 14 · Mở rộng 11 · Mới 19 · Thuộc module khác 0. Việc **ghi** audit thuộc shared kernel (`AuditService`, mọi module gọi) — không phải chức năng của TTM; TTM sở hữu tra cứu/xuất. Ví dụ thực tế của đặc tả (thanh toán thành công nhưng không nhận được vé) được đặc tả tại [FEAT-TTM-017](#feat-ttm-017--phát-hiện-bước-lỗi) và [workflows.md WF-TTM-006](workflows.md).

## Tổng quan

| FEAT | Tên | Priority | UC | US | AC |
|---|---|---|---|---|---|
| FEAT-TTM-001 | Event Timeline | Phase 5 | UC-TTM-001 | US-TTM-001 | AC-TTM-001, 002 |
| FEAT-TTM-002 | Transaction Search | Phase 5 | UC-TTM-001 | US-TTM-002, US-TTM-014 | AC-TTM-003, 004 |
| FEAT-TTM-003 | State Snapshot | Phase 5 | UC-TTM-002 | US-TTM-003 | AC-TTM-005 |
| FEAT-TTM-004 | State Reconstruction | Phase 5 | UC-TTM-002 | US-TTM-004 | AC-TTM-006, 007 |
| FEAT-TTM-005 | State Comparison | Phase 5 | UC-TTM-003 | US-TTM-005 | AC-TTM-008 |
| FEAT-TTM-006 | Event Replay | Phase 5 | UC-TTM-004 | US-TTM-006 | AC-TTM-009, 010, 011 |
| FEAT-TTM-007 | Root Cause Analysis | Phase 5 | UC-TTM-005 | US-TTM-007 | AC-TTM-012 |
| FEAT-TTM-008 | Distributed Tracing | Phase 5 | UC-TTM-005 | US-TTM-008 | AC-TTM-013 |
| FEAT-TTM-009 | Mô phỏng phương án thay thế | Phase 5 | UC-TTM-006 | US-TTM-009 | AC-TTM-014 |
| FEAT-TTM-010 | Compensating Transaction | Phase 5 | UC-TTM-007, 008, 009 | US-TTM-010, US-TTM-011 | AC-TTM-015 … 019, 024 |
| FEAT-TTM-011 | Recovery History | Phase 5 | UC-TTM-010 | US-TTM-012 | AC-TTM-020 |
| FEAT-TTM-012 | Audit Trail | Phase 5 | UC-TTM-010 | US-TTM-013, US-TTM-014, US-TTM-024 | AC-TTM-021, 022, 023, 040, 041 |
| FEAT-TTM-013 | Danh mục lịch sử giao dịch (Event History Catalog) | Phase 5 | UC-TTM-001 | US-TTM-015 | AC-TTM-025, 026 |
| FEAT-TTM-014 | Ngữ cảnh tại thời điểm (Point-in-time Context) | Phase 5 | UC-TTM-012 | US-TTM-016 | AC-TTM-028, 029, 030 |
| FEAT-TTM-015 | Đối chiếu dữ liệu xuyên module | Phase 5 | UC-TTM-013 | US-TTM-017 | AC-TTM-031, 032 |
| FEAT-TTM-016 | Mô phỏng lại giao dịch cô lập | Phase 5 | UC-TTM-014 | US-TTM-018 | AC-TTM-034, 035 |
| FEAT-TTM-017 | Phát hiện bước lỗi | Phase 5 | UC-TTM-011 | US-TTM-019 | AC-TTM-036 |
| FEAT-TTM-018 | Xác định phạm vi ảnh hưởng | Phase 5 | UC-TTM-011 | US-TTM-020 | AC-TTM-037 |
| FEAT-TTM-019 | Hồ sơ điều tra & báo cáo điều tra | Phase 5 | UC-TTM-011 | US-TTM-021 | AC-TTM-038, 043 |

Bổ sung đặc tả v2 cho FEAT đã có: FEAT-TTM-001/002 (US-TTM-022, AC-TTM-027), FEAT-TTM-004 (AC-TTM-042), FEAT-TTM-005 (US-TTM-023, AC-TTM-033), FEAT-TTM-010 (US-TTM-025, AC-TTM-039), FEAT-TTM-007 (AC-TTM-038).

---

## FEAT-TTM-001 — Event Timeline

| Mục | Nội dung |
|---|---|
| Tên chức năng | Event Timeline |
| Mở rộng (đặc tả v2) | Timeline nhận thêm khóa nghiệp vụ `keyType` ∈ {`EVENT`, `PERFORMANCE`, `PERFORMANCE_SEAT`, `USER`} (mọi event có payload tham chiếu khóa, bắt buộc khoảng ≤ 7 ngày với EVENT/PERFORMANCE/USER) và bộ lọc `categories[]` theo 10 nhóm lịch sử của FEAT-TTM-013. Mỗi mục hiển thị nhóm, kết quả (`SUCCESS`/`FAILED` — bản ghi audit `FAILED` của job như lần phát hành vé lỗi cũng xuất hiện) và `causationId` để đi theo chuỗi nhân quả. API-TTM-001 mở rộng; AC-TTM-027 |
| Mô tả | Hiển thị theo thứ tự `sequence` mọi domain event của một aggregate và các aggregate liên kết (cùng `correlation_id`), xen kẽ bản ghi `audit_logs` liên quan (ai, làm gì, từ đâu) |
| Mục đích | Trả lời "chuyện gì đã xảy ra với đơn/ghế/thanh toán này, theo thứ tự nào" |
| Actor | OPR, ADM, SA; ACT (chỉ aggregate tài chính) |
| Điều kiện trước | Aggregate tồn tại trong event store |
| Điều kiện sau | Không đổi dữ liệu; lượt xem ghi audit (BR-TTM-018) |
| Input | `aggregateType`, `aggregateId`, `from?`, `to?`, `includeCorrelated` (mặc định true), `cursor`, `limit` |
| Output | `[{sequence, occurredAt, recordedAt, eventType, schemaVersion, aggregateType, aggregateId, aggregateVersion, actor (masked), correlationId, causationId, traceId, payload (masked)}]` + audit entries |
| Business Rules | BR-TTM-001, BR-TTM-009, BR-TTM-010, BR-TTM-018 |
| Main Flow | 1. Đọc events theo `(aggregate_type, aggregate_id)`. 2. Mở rộng theo `correlation_id`. 3. Hợp nhất audit logs theo `correlation_id`/`resource_id`. 4. Che PII. 5. Sắp theo `sequence` |
| Alternative Flow | A1. `includeCorrelated=false` → chỉ aggregate chính. A2. Lọc theo loại event |
| Exception Flow | E1. Aggregate không có event → 404 `TTM_AGGREGATE_NOT_FOUND`. E2. Phát hiện gap `aggregate_version` → hiển thị cảnh báo gap (EC-TTM-001) |
| Validation | `limit` 1–500; `from ≤ to` |
| Permissions | PERM-TTM-001 |
| Màn hình liên quan | SCR-TTM-002 |
| API dự kiến | API-TTM-001 |
| Dependencies | Shared kernel `domain_events`, `audit_logs` |
| Priority | Phase 5 |
| Acceptance Criteria | AC-TTM-001, AC-TTM-002 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-TTM-002 — Transaction Search

| Mục | Nội dung |
|---|---|
| Tên chức năng | Transaction Search |
| Mở rộng (đặc tả v2) | Thêm khóa `eventId`, `performanceId` (Session ID của đặc tả, không cần `eventTypes`), `performanceSeatId` (Seat ID; hoặc `performanceId` + nhãn ghế như "A12"); `holdId` hiển thị trên UI là "Booking ID". `eventId`/`performanceId` vẫn cần khoảng ≤ 7 ngày (BR-TTM-016). Bất thường bổ sung: `ISSUANCE_FAILED_AFTER_PAYMENT`, `SEAT_STATE_DRIFT`. API-TTM-002 mở rộng; AC-TTM-027 |
| Mô tả | Tìm giao dịch theo khóa: `orderId`, `paymentId`, `refundId`, `ticketId`, `holdId`, `userId`, `correlationId`, `traceId`, `idempotencyKey`, hoặc (performanceId + khoảng thời gian ≤ 7 ngày + loại event); trả về danh sách aggregate liên quan và trạng thái cuối |
| Mục đích | Điểm vào nhanh cho điều tra "khách bị trừ tiền nhưng không có vé" |
| Actor | OPR, ADM, SA; ACT (tài chính) |
| Điều kiện trước | Có ít nhất một khóa hẹp (BR-TTM-016) |
| Điều kiện sau | Audit lượt tìm (khóa tìm được lưu dạng hash nếu là userId) |
| Input | Một trong các khóa trên; `from`, `to`; `cursor`, `limit` |
| Output | `[{aggregateType, aggregateId, lastEventType, lastSequence, currentStatus, correlationIds[]}]` + cờ `anomalies[]` (ví dụ `PAYMENT_SUCCEEDED_WITHOUT_TICKET`, `HOLD_STUCK_PAYMENT_PENDING`) |
| Business Rules | BR-TTM-009, BR-TTM-016, BR-TTM-018 |
| Main Flow | 1. Validate khóa. 2. Truy vấn index event store. 3. Gom theo aggregate. 4. Chạy bộ luật phát hiện bất thường đơn giản. 5. Trả kết quả |
| Alternative Flow | A1. Tìm theo `traceId` → chuyển SCR-TTM-005 |
| Exception Flow | E1. Không có khóa hẹp → 400 `TTM_SEARCH_TOO_BROAD`. E2. Ngoài scope → 404 `TTM_AGGREGATE_NOT_FOUND` |
| Validation | Khoảng thời gian ≤ 7 ngày khi không có khóa ID |
| Permissions | PERM-TTM-002, PERM-TTM-019 (khi cần mở PII) |
| Màn hình liên quan | SCR-TTM-001 |
| API dự kiến | API-TTM-002 |
| Dependencies | Shared kernel (index `correlation_id`, `aggregate_id`, payload keys) |
| Priority | Phase 5 |
| Acceptance Criteria | AC-TTM-003, AC-TTM-004 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-TTM-003 — State Snapshot

| Mục | Nội dung |
|---|---|
| Tên chức năng | State Snapshot |
| Mô tả | Lưu trạng thái đã fold của một aggregate tại `sequence` xác định, kèm hash; tự động mỗi `ttm.snapshot_every_n_events` (500) event/aggregate hoặc theo yêu cầu |
| Mục đích | Tăng tốc tái dựng; snapshot là **cache**, không phải nguồn sự thật |
| Actor | System (job), OPR, SA |
| Điều kiện trước | Có projector cho aggregate type |
| Điều kiện sau | `state_snapshots` `READY` |
| Input | `aggregateType`, `aggregateId`, `atSequence?` (mặc định mới nhất) |
| Output | `snapshotId`, `atSequence`, `aggregateVersion`, `stateHash`, `status` |
| Business Rules | BR-TTM-012 |
| Main Flow | 1. Tìm snapshot gần nhất ≤ sequence. 2. Fold event tiếp theo bằng projector. 3. Lưu state + hash |
| Alternative Flow | A1. Snapshot đã tồn tại cùng `(aggregate, sequence, projectorVersion)` → trả bản cũ |
| Exception Flow | E1. Verify phát hiện hash lệch → `INVALIDATED`, tạo lại từ đầu (EC-TTM-003) |
| Validation | `atSequence ≥ 1` |
| Permissions | PERM-TTM-003, PERM-TTM-004 |
| Màn hình liên quan | SCR-TTM-002 |
| API dự kiến | API-TTM-003, API-TTM-004 |
| Dependencies | Projector của module sở hữu |
| Priority | Phase 5 |
| Acceptance Criteria | AC-TTM-005 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-TTM-004 — State Reconstruction

| Mục | Nội dung |
|---|---|
| Tên chức năng | State Reconstruction |
| Mở rộng (đặc tả v2) | Trạng thái ghế tái dựng theo **8 trạng thái** (`AVAILABLE`, `HELD`, `PAYMENT_PENDING`, `SOLD`, `BLOCKED`, `MAINTENANCE`, `RESERVED`, `RECOVERY_HOLD`) kèm `reason` (với `BLOCKED`) và `holdType`; event trước đặc tả v2 (ghế `HELD` khi hold `PAYMENT_PENDING`, `BLOCKED/RECOVERY_RESERVED` — Deprecated (ADR-014)) được upcast sang trạng thái mới (BR-TTM-021, EC-TTM-015). Tầm nhìn bị che (`view_restriction`) là thuộc tính, không phải trạng thái. AC-TTM-042 |
| Mô tả | Tái dựng trạng thái aggregate tại thời điểm `at` (theo `recorded_at`) hoặc `sequence` = snapshot gần nhất + fold các event sau đó; đồng bộ cho một aggregate |
| Mục đích | Biết chính xác trạng thái khi khách khiếu nại ("lúc 20:01:05 ghế của tôi đang thế nào?") |
| Actor | OPR, ADM, SA; ACT (tài chính) |
| Điều kiện trước | Projector có sẵn (EC-TTM-011) |
| Điều kiện sau | Không ghi dữ liệu vận hành |
| Input | `aggregateType`, `aggregateId`, `at` hoặc `sequence` |
| Output | `state` (JSON, PII che), `atSequence`, `eventsApplied`, `fromSnapshotId?`, `stateHash`, `completeness` (`COMPLETE`/`INCOMPLETE` + gaps) |
| Business Rules | BR-TTM-010, BR-TTM-011, BR-TTM-017 |
| Main Flow | 1. Xác định sequence tương ứng `at`. 2. Lấy snapshot ≤ sequence. 3. Fold events (upcast nếu cần). 4. Kiểm tra liên tục `aggregate_version`. 5. Trả state + hash |
| Alternative Flow | A1. Không có snapshot → fold từ event đầu |
| Exception Flow | E1. `at` trước khi aggregate tồn tại → 404 `TTM_AGGREGATE_NOT_FOUND_AT_TIME`. E2. Version event không hỗ trợ → 422 `TTM_UNKNOWN_EVENT_VERSION` |
| Validation | Chỉ một trong `at`/`sequence` |
| Permissions | PERM-TTM-005 |
| Màn hình liên quan | SCR-TTM-002 |
| API dự kiến | API-TTM-005 |
| Dependencies | Projector, snapshot |
| Priority | Phase 5 |
| Acceptance Criteria | AC-TTM-006, AC-TTM-007 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-TTM-005 — State Comparison

| Mục | Nội dung |
|---|---|
| Tên chức năng | State Comparison |
| Mở rộng (đặc tả v2) | So sánh "trước/sau một thao tác": input `around {eventSequence | auditLogId}` → trái = trạng thái tại `sequence − 1`, phải = trạng thái tại `sequence` của event; với bản ghi audit, dùng `before_state`/`after_state` đã che PII trong `audit_logs` và đối chiếu với trạng thái tái dựng (BR-TTM-030). API-TTM-006 mở rộng; US-TTM-023, AC-TTM-033 |
| Mô tả | So sánh hai trạng thái: (aggregate, T1) vs (aggregate, T2), hoặc trạng thái tái dựng vs trạng thái hiện tại trong bảng vận hành (đọc qua query API của module sở hữu) để phát hiện lệch giữa event log và read model |
| Mục đích | Phát hiện dữ liệu lệch (ví dụ `performance_seats` = SOLD nhưng event cuối là `booking.hold.released`) |
| Actor | OPR, ADM, SA; ACT (tài chính) |
| Điều kiện trước | Hai đầu vào hợp lệ |
| Điều kiện sau | Không ghi dữ liệu |
| Input | `left {aggregateType, aggregateId, at\|sequence}`, `right {… \| CURRENT}` |
| Output | `diff[]` (`path`, `left`, `right`, `kind`: ADDED/REMOVED/CHANGED), `equal` |
| Business Rules | BR-TTM-011 |
| Main Flow | 1. Tái dựng/đọc hai trạng thái. 2. Chuẩn hóa (sắp key, bỏ trường kỹ thuật). 3. Deep diff |
| Alternative Flow | A1. Hai aggregate khác nhau cùng type (ví dụ hai ghế) — cho phép |
| Exception Flow | E1. Khác aggregate type → 422 |
| Validation | Cùng `aggregateType` |
| Permissions | PERM-TTM-006 |
| Màn hình liên quan | SCR-TTM-003 |
| API dự kiến | API-TTM-006 |
| Dependencies | FEAT-TTM-004; query API module sở hữu (cho CURRENT) |
| Priority | Phase 5 |
| Acceptance Criteria | AC-TTM-008 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-TTM-006 — Event Replay

| Mục | Nội dung |
|---|---|
| Tên chức năng | Event Replay (sandbox) |
| Mở rộng (đặc tả v2) | Thêm `purpose = RESIMULATION` cho FEAT-TTM-016 (mô phỏng lại một giao dịch, cùng sandbox và vòng đời phiên). Phiên có thể gắn `investigationId` (FEAT-TTM-019) |
| Mô tả | Phát lại một dải event (theo performance/khoảng thời gian/correlation) vào **read model cô lập** trong schema sandbox `ttm_sandbox_<sessionId>`, bất đồng bộ, có tiến độ; không bao giờ ghi production |
| Mục đích | Tái hiện trạng thái nhiều aggregate cùng lúc (ví dụ toàn bộ ghế một suất diễn lúc mở bán) để điều tra |
| Actor | OPR, SA; ACT (dải tài chính) |
| Điều kiện trước | Trong giới hạn (BR-TTM-013); số phiên đang chạy của user < 2 |
| Điều kiện sau | `replay_sessions` `COMPLETED`, sandbox có read model; tự xóa sau 7 ngày |
| Input | `scope {performanceId? , correlationId?, aggregateTypes[]}`, `fromSequence/at`, `toSequence/at`, `piiMode` (`MASKED`/`ANONYMIZED`), `purpose` (`INVESTIGATION`/`WHAT_IF`) |
| Output | `sessionId`, `status`, `progress {applied, total}`, `checkpoints[]` |
| Business Rules | BR-TTM-002, BR-TTM-013, BR-TTM-014, BR-TTM-017 |
| Main Flow | 1. Ước lượng số event. 2. Tạo schema sandbox. 3. Worker đọc event theo batch 5.000, áp projector, ghi sandbox. 4. Checkpoint mỗi batch. 5. `COMPLETED`, phát `recovery.replay_session.completed` |
| Alternative Flow | A1. Hủy giữa chừng → `CANCELLED`, sandbox dọn |
| Exception Flow | E1. Vượt giới hạn → 422 `TTM_REPLAY_RANGE_TOO_LARGE`. E2. Event version lạ → `FAILED`. E3. Hết quota sandbox → `FAILED` + dọn (EC-TTM-012) |
| Validation | `from < to`; ≤ `ttm.replay_max_events` |
| Permissions | PERM-TTM-007, PERM-TTM-008 |
| Màn hình liên quan | SCR-TTM-004 |
| API dự kiến | API-TTM-007, API-TTM-008, API-TTM-009 |
| Dependencies | Projector, OPS jobs, DB role `ttm_replay` |
| Priority | Phase 5 |
| Acceptance Criteria | AC-TTM-009, AC-TTM-010, AC-TTM-011 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-TTM-007 — Root Cause Analysis

| Mục | Nội dung |
|---|---|
| Tên chức năng | Root Cause Analysis (RCA) |
| Mở rộng (đặc tả v2) | Findings ghi trên **hồ sơ điều tra** (`investigations.findings`, API-TTM-033), kèm tham chiếu bước lỗi (FEAT-TTM-017) và phạm vi ảnh hưởng (FEAT-TTM-018). API-TTM-010 (findings trên phiên replay) `Deprecated (ADR-014) → API-TTM-033`; cột `replay_sessions.findings` chỉ còn đọc cho dữ liệu cũ. AC-TTM-038 |
| Mô tả | Ghi kết luận điều tra vào `replay_sessions.findings`: nguyên nhân gốc (phân loại: `CONCURRENCY`, `IDEMPOTENCY`, `EXTERNAL_PROVIDER`, `TIMEOUT`, `DATA_DRIFT`, `HUMAN_ERROR`, `OTHER`), event/trace làm bằng chứng, aggregate bị ảnh hưởng, đề xuất (bù trừ, sửa code, đổi policy). Có gợi ý tự động: chuỗi event bất thường (ví dụ hai `payment.payment.succeeded` cùng order — vi phạm INV-004) |
| Mục đích | Biến điều tra thành tri thức có cấu trúc, liên kết tới giao dịch bù trừ |
| Actor | OPR, SA |
| Điều kiện trước | Phiên replay `COMPLETED` hoặc điều tra không replay (session `purpose=INVESTIGATION` không cần sandbox) |
| Điều kiện sau | `findings` lưu, có thể tham chiếu từ compensation (BR-TTM-005) |
| Input | `rootCauseCategory`, `summary` (20–4000), `evidence [{type: EVENT/TRACE/AUDIT, ref}]` (≥ 1), `affectedAggregates[]`, `recommendations[]` |
| Output | Findings đã lưu (version) |
| Business Rules | BR-TTM-005 |
| Main Flow | 1. Xem gợi ý bất thường. 2. Chọn bằng chứng. 3. Ghi kết luận |
| Alternative Flow | A1. Cập nhật findings → tăng version, giữ lịch sử |
| Exception Flow | E1. Không có bằng chứng → 422 `TTM_EVIDENCE_REQUIRED` |
| Validation | `evidence` tham chiếu tồn tại |
| Permissions | PERM-TTM-009 |
| Màn hình liên quan | SCR-TTM-004 |
| API dự kiến | API-TTM-010 |
| Dependencies | FEAT-TTM-006, FEAT-TTM-008 |
| Priority | Phase 5 |
| Acceptance Criteria | AC-TTM-012 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-TTM-008 — Distributed Tracing

| Mục | Nội dung |
|---|---|
| Tên chức năng | Distributed Tracing |
| Mô tả | Hiển thị trace OpenTelemetry (span HTTP, DB, job, WebSocket) theo `traceId`, ghép với domain event có cùng `trace_id`; điều hướng từ event sang trace và ngược lại |
| Mục đích | Thấy độ trễ và lỗi theo từng bước kỹ thuật của một giao dịch |
| Actor | OPR, ADM, SA |
| Điều kiện trước | Trace còn trong thời gian lưu của telemetry backend (BR-TTM-019) |
| Điều kiện sau | Không ghi |
| Input | `traceId` |
| Output | Cây span (`spanId`, `parentSpanId`, `name`, `service/module`, `start`, `durationMs`, `status`, attributes đã lọc PII) + events liên kết |
| Business Rules | BR-TTM-019, BR-TTM-009 |
| Main Flow | 1. Gọi API telemetry backend. 2. Lọc thuộc tính nhạy cảm. 3. Ghép events |
| Alternative Flow | A1. Trace hết hạn → chỉ hiển thị events + thông báo (EC-TTM-005) |
| Exception Flow | E1. Backend không khả dụng → 503 `TTM_TRACE_BACKEND_UNAVAILABLE`, vẫn hiển thị events |
| Validation | `traceId` 32 hex |
| Permissions | PERM-TTM-010 |
| Màn hình liên quan | SCR-TTM-005 |
| API dự kiến | API-TTM-011 |
| Dependencies | MOD-14 OPS (telemetry backend — lựa chọn công cụ là quyết định mở) |
| Priority | Phase 5 |
| Acceptance Criteria | AC-TTM-013 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-TTM-009 — Mô phỏng phương án thay thế

| Mục | Nội dung |
|---|---|
| Tên chức năng | What-if Simulation |
| Mô tả | Trên sandbox của một phiên replay, áp dụng **lệnh giả định** (ví dụ "nếu bỏ event `booking.hold.expired` #123", "nếu refund được duyệt lúc T") rồi fold lại, so sánh kết quả với lịch sử thật; dùng để đánh giá giao dịch bù trừ trước khi đề xuất |
| Mục đích | Kiểm tra trước tác động của bù trừ |
| Actor | OPR, SA; Analyst (chỉ phiên `ANONYMIZED`) |
| Điều kiện trước | Phiên replay `COMPLETED` |
| Điều kiện sau | Kết quả what-if lưu trong sandbox + `replay_sessions.what_if_results`; **không** tạo lệnh production (BR-TTM-015) |
| Input | `mutations [{type: SKIP_EVENT / INSERT_EVENT / REORDER, ref, payload?}]` (≤ 50) |
| Output | `diff` so với lịch sử, cảnh báo vi phạm invariant giả lập (ví dụ ghế hai đơn) |
| Business Rules | BR-TTM-002, BR-TTM-015 |
| Main Flow | 1. Clone read model sandbox. 2. Áp mutations. 3. Fold lại. 4. Kiểm tra invariant. 5. Diff |
| Alternative Flow | A1. Dùng kết quả làm bằng chứng khi tạo compensation (liên kết, không tự tạo) |
| Exception Flow | E1. Mutation tham chiếu event ngoài dải → 422 `TTM_WHAT_IF_INVALID` |
| Validation | ≤ 50 mutation; INSERT_EVENT phải là event type hợp lệ |
| Permissions | PERM-TTM-011 |
| Màn hình liên quan | SCR-TTM-004 |
| API dự kiến | API-TTM-012 |
| Dependencies | FEAT-TTM-006; MOD-19 TWN (tái dùng engine nếu phù hợp — quyết định mở) |
| Priority | Phase 5 |
| Acceptance Criteria | AC-TTM-014 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-TTM-010 — Compensating Transaction

| Mục | Nội dung |
|---|---|
| Tên chức năng | Compensating Transaction |
| Mở rộng (đặc tả v2) | Phê duyệt chuyển sang **engine phê duyệt của MOD-01** (`approval_requests`, `subject_type = TTM_COMPENSATION`): submit tạo approval request với các bước theo BR-TTM-007, TTM giữ trạng thái `PENDING_APPROVAL` và phản ứng `identity.approval.approved`/`identity.approval.rejected`; submit phát `ttm.compensation.proposed` (thay `recovery.compensation.requested` — Deprecated (ADR-014)). Thêm action `TICKET_ISSUE` (TKT phát hành vé còn thiếu cho order_item `PAID` — WF15). Bước vẫn do **module sở hữu thực thi** qua command API; TTM không ghi bảng module khác. API-TTM-015 `Deprecated (ADR-014) → quyết định duyệt tại MOD-01`. BR-TTM-028; US-TTM-025, AC-TTM-039 |
| Mô tả | Đề xuất, phê duyệt (SOD-06) và thực thi giao dịch bù trừ gồm các bước thuộc danh mục cho phép; mỗi bước gọi API của module sở hữu: `PAYMENT_REVERSAL` / `REFUND_ISSUE` / `WALLET_CREDIT` (PAY — bút toán đảo, INV-003), `TICKET_REISSUE` / `TICKET_REVOKE` (TKT), `HOLD_RELEASE` / `ORDER_CANCEL` (BKG, chỉ đơn `PENDING_PAYMENT`) |
| Mục đích | Sửa sai có kiểm soát, không sửa DB trực tiếp |
| Actor | OPR, ACT (tạo bù trừ tài chính); ACT, ADM, SA (duyệt); OPR (thực thi) |
| Điều kiện trước | Có lý do + bằng chứng (incident RCV, phiên replay, trace); target aggregate ở trạng thái khớp `expectedState` |
| Điều kiện sau | `COMPLETED`: mọi bước thành công, event `ttm.compensation.executed`; liên kết vào Recovery History |
| Input | `type`, `targets [{aggregateType, aggregateId, expectedVersion}]`, `steps [{action, params}]`, `amountVnd?`, `reason` (20–2000), `evidenceRefs[]` (≥ 1) |
| Output | `compensationId`, `status`, `requiredApprovals[]`, kết quả từng bước |
| Business Rules | BR-TTM-003, BR-TTM-004, BR-TTM-005, BR-TTM-006, BR-TTM-007, BR-TTM-008 |
| Main Flow | 1. Tạo `DRAFT`. 2. Submit → `PENDING_APPROVAL`. 3. Duyệt theo loại (ACT cho tài chính, ADM cho phi tài chính; + SA khi > ngưỡng). 4. OPR (≠ người duyệt) thực thi → `EXECUTING`. 5. Từng bước gọi API module với `Idempotency-Key = ttm-comp-{id}-step-{n}`, kiểm `expectedVersion`. 6. `COMPLETED` |
| Alternative Flow | A1. Hủy trước khi duyệt xong → `CANCELLED`. A2. Từ chối → `REJECTED` |
| Exception Flow | E1. Target đã đổi → 409 `TTM_PRECONDITION_FAILED` (EC-TTM-006). E2. Bước lỗi → `FAILED`, retry thủ công ≤ 3 từ bước lỗi (EC-TTM-007). E3. Số tiền đảo > gốc → 422 `TTM_COMPENSATION_EXCEEDS_ORIGINAL` |
| Validation | Xem [validations.md](validations.md) |
| Permissions | PERM-TTM-012, PERM-TTM-013, PERM-TTM-014, PERM-TTM-015 |
| Màn hình liên quan | SCR-TTM-006, SCR-TTM-007 |
| API dự kiến | API-TTM-013, API-TTM-014, API-TTM-015, API-TTM-016, API-TTM-017, API-TTM-022, API-TTM-023 |
| Dependencies | PAY, TKT, BKG (command API idempotent) |
| Priority | Phase 5 |
| Acceptance Criteria | AC-TTM-015, AC-TTM-016, AC-TTM-017, AC-TTM-018, AC-TTM-019, AC-TTM-024 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-TTM-011 — Recovery History

| Mục | Nội dung |
|---|---|
| Tên chức năng | Recovery History |
| Mô tả | Danh sách hợp nhất (read-only) các hoạt động phục hồi: incident/plan/offer của RCV (đọc qua query API RCV) và compensation của TTM, lọc theo sự kiện, tổ chức, thời gian, kết quả; chỉ số tổng hợp (số bù trừ, tổng tiền đảo, thời gian xử lý) |
| Mục đích | Nhìn toàn cảnh "hệ thống đã tự sửa/được sửa những gì" cho kiểm toán và cải tiến |
| Actor | OPR, ACT, ADM, SA; Organizer (scope tổ chức); Analyst (tổng hợp ẩn danh) |
| Điều kiện trước | — |
| Điều kiện sau | Không ghi |
| Input | `organizationId?`, `eventId?`, `from`, `to`, `kind?` (INCIDENT/COMPENSATION), `cursor`, `limit` |
| Output | `items[]` + `summary` |
| Business Rules | BR-TTM-018 |
| Main Flow | 1. Đọc RCV + TTM. 2. Áp scope. 3. Hợp nhất theo thời gian |
| Alternative Flow | A1. Analyst → chỉ `summary` ẩn danh |
| Exception Flow | E1. RCV query lỗi → trả phần TTM + cảnh báo `partial=true` |
| Validation | `to − from ≤ 366 ngày` |
| Permissions | PERM-TTM-016 |
| Màn hình liên quan | SCR-TTM-008 |
| API dự kiến | API-TTM-018 |
| Dependencies | MOD-12 RCV |
| Priority | Phase 5 |
| Acceptance Criteria | AC-TTM-020 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-TTM-012 — Audit Trail

| Mục | Nội dung |
|---|---|
| Tên chức năng | Audit Trail |
| Mở rộng (đặc tả v2) | Chi tiết bản ghi hiển thị `before_state`/`after_state` (đã che PII lúc ghi) dạng diff, `reason`, `result`, phạm vi role đã dùng và **lịch sử phê duyệt** của tài nguyên (đọc qua query API engine phê duyệt MOD-01). Cung cấp port nội bộ `AuditQueryPort` cho MOD-01 hiển thị "nhật ký hoạt động của tôi" (PERM-ACC-012, SCR-ACC-009) = bộ lọc `actor_user_id = chính mình` trên cùng dữ liệu. API-TTM-037; BR-TTM-029; US-TTM-024, AC-TTM-040, AC-TTM-041 |
| Mô tả | Tra cứu `audit_logs` (ai, hành động, resource, kết quả, IP/thiết bị, lý do) theo actor/resource/thời gian; xuất CSV (che PII); mở PII có lý do + thời hạn 15 phút (break-glass cho SA) |
| Mục đích | Kiểm toán, điều tra lạm quyền, tuân thủ |
| Actor | ADM, SA; OPR, ACT (phạm vi hành động liên quan) |
| Điều kiện trước | — |
| Điều kiện sau | Mọi lượt xem/xuất/mở PII **cũng được ghi** vào `audit_logs` |
| Input | `actorId?`, `resourceType?`, `resourceId?`, `action?`, `from`, `to`, `cursor`, `limit`; export: cùng bộ lọc + `format=csv`; reveal: `targetRef`, `reason`, `caseRef` |
| Output | Danh sách bản ghi (masked); file export; token reveal (TTL 15 phút) |
| Business Rules | BR-TTM-001, BR-TTM-009, BR-TTM-018 |
| Main Flow | 1. Lọc. 2. Hiển thị. 3. (Tùy chọn) xuất/mở PII |
| Alternative Flow | A1. SA break-glass: reveal không cần caseRef nhưng gửi cảnh báo tới SA khác (role-overview §5) |
| Exception Flow | E1. Export > 100.000 dòng → 422 `TTM_EXPORT_RANGE_TOO_LARGE`. E2. Reveal thiếu lý do → 422 `TTM_PII_REVEAL_REASON_REQUIRED` |
| Validation | `to − from ≤ 90 ngày` cho export |
| Permissions | PERM-TTM-017, PERM-TTM-018, PERM-TTM-019 |
| Màn hình liên quan | SCR-TTM-009 |
| API dự kiến | API-TTM-019, API-TTM-020, API-TTM-021 |
| Dependencies | Shared kernel `audit_logs`, ACC |
| Priority | Phase 5 |
| Acceptance Criteria | AC-TTM-021, AC-TTM-022, AC-TTM-023 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-TTM-013 — Danh mục lịch sử giao dịch

| Mục | Nội dung |
|---|---|
| Tên chức năng | Event History Catalog |
| Mô tả | Registry khai báo 10 nhóm lịch sử của đặc tả 20.1 → nguồn dữ liệu (event type trong `domain_events`, action trong `audit_logs`), aggregate và module sở hữu (bảng dưới). TTM **không lưu bản sao**: lịch sử nằm trong bảng kernel append-only (Phase 1). Job kiểm tra độ phủ (coverage) theo suất diễn: nhóm bắt buộc không có bản ghi trong khi có hoạt động liên quan, hoặc có gap `aggregate_version` → cảnh báo cho Operator |
| Mục đích | Bảo đảm "lưu lịch sử" của 10 nhóm là kiểm chứng được, không chỉ là giả định; cho timeline lọc theo nhóm |
| Actor | OPR, ADM, SA (xem danh mục và báo cáo độ phủ); System (job coverage) |
| Điều kiện trước | Module sở hữu phát event qua Outbox và ghi audit qua `AuditService` từ Phase 1 |
| Điều kiện sau | Không ghi dữ liệu nghiệp vụ; kết quả coverage lưu trong metric `ttm_history_coverage_gaps` và cảnh báo MOD-14 |
| Input | `performanceId?`, `from`, `to` (≤ 7 ngày) cho báo cáo độ phủ |
| Output | `categories[{code, sources[], aggregateTypes[], ownerModules[], entryCount, gapCount, status: OK/GAP/NO_SOURCE}]` |
| Business Rules | BR-TTM-020, BR-TTM-001, BR-TTM-010 |
| Main Flow | 1. Đọc registry. 2. Đếm bản ghi theo nhóm trong khoảng. 3. So sánh với hoạt động kỳ vọng (ví dụ có `booking.order.paid` mà không có nhóm TICKET_ISSUANCE). 4. Trả kết quả + cảnh báo |
| Alternative Flow | A1. Không truyền `performanceId` → chỉ trả danh mục tĩnh |
| Exception Flow | E1. Nguồn chưa được module đăng ký (event type chưa tồn tại) → nhóm `NO_SOURCE`, không lỗi trang |
| Validation | `to − from ≤ 7 ngày` |
| Permissions | PERM-TTM-020 |
| Màn hình liên quan | SCR-TTM-014; bộ lọc nhóm trên SCR-TTM-002 |
| API dự kiến | API-TTM-024; API-TTM-001 (`categories[]`) |
| Dependencies | Shared kernel; BKG, PAY, TKT, RSL, EVT, PRC, MAP, FAE (nguồn event) |
| Priority | Phase 5 |
| Acceptance Criteria | AC-TTM-025, AC-TTM-026 |
| Implementation Status | ⬜ Not Started (Planned) |

| Nhóm (`code`) | Nguồn chính | Aggregate | Module sở hữu nguồn |
|---|---|---|---|
| `SEAT_STATE` | `booking.seat.status_changed` (fromStatus/toStatus/reason cho `BLOCKED`, `MAINTENANCE`, `RESERVED`, `RECOVERY_HOLD`), `booking.seat.blocked/unblocked`, `booking.hold.*` (ghế `HELD`/`PAYMENT_PENDING`/`AVAILABLE`), `booking.order.paid` (ghế `SOLD`) | PerformanceSeat | BKG |
| `HOLD` | `booking.hold.created`, `.payment_started`, `.released`, `.expired`, `.converted` | SeatHold | BKG |
| `ORDER` | `booking.order.created`, `.paid`, `.cancelled`, `.expired`; `pricing.voucher.redeemed` | Order | BKG, PRC |
| `PAYMENT` | `payment.payment.succeeded`, `.failed`, `.orphaned`; `payment.wallet.topped_up` | Payment | PAY |
| `TICKET_ISSUANCE` | `ticket.ticket.issued`, `.reissued`, `.voided`, `.revoked`; bản ghi audit `actor_type = JOB`, action `ticket.issue`, `result = FAILED` cho lần phát hành lỗi | Ticket | TKT |
| `TRANSFER` | `ticket.transfer.requested`, `ticket.transfer.accepted`, `ticket.ticket.transferred`, `ticket.ticket.locked` (`lock_reason` TRANSFER/RESALE), `resale.listing.*`, `resale.transaction.completed` | Ticket, ResaleListing | TKT, RSL |
| `CHECKIN` | `ticket.ticket.checked_in`, `ticket.checkin.rejected` | Ticket | TKT |
| `REFUND` | `payment.refund.requested`, `.approved`, `.succeeded`, `.failed` | Refund | PAY |
| `POLICY_CHANGE` | `pricing.policy.approved`, `pricing.price.changed`, `venue.seat_map_version.published`, `venue.seat_map_version.change_requested`, `catalog.sales_phase.opened/closed`; audit action thay đổi `event_policies`, `access_policies` | EventPolicy, PriceTable, SeatMapVersion | EVT, PRC, MAP, FAE |
| `ADMIN_ACTION` | `audit_logs` có `actor_role` ∈ {OPERATOR, ADMIN, SUPER_ADMIN} hoặc `break_glass_session_id` khác null; `identity.role.assigned`, `identity.user.locked` | — | Shared kernel (audit) |

## FEAT-TTM-014 — Ngữ cảnh tại thời điểm

| Mục | Nội dung |
|---|---|
| Tên chức năng | Point-in-time Context |
| Mô tả | Trả lời các câu hỏi điều tra tại thời điểm T cho một ghế/đơn/suất diễn: trạng thái ghế, **ai đang giữ ghế** (hold, loại hold, người dùng đã che, giữ lúc, hết hạn), **giá vé tại thời điểm đặt**, **phiên bản sơ đồ đang áp dụng**, **chính sách đang áp dụng** (hold TTL, số vé tối đa/đơn, chính sách hoàn, chính sách giá đã duyệt). Mỗi facet ghi rõ nguồn `RECORDED` (giá trị đã snapshot lúc đó) hoặc `DERIVED` (suy từ event) và bằng chứng |
| Mục đích | Trả lời khiếu nại "lúc 20:00 ghế A12 có ai giữ không, tôi bị tính giá nào" bằng dữ liệu của chính thời điểm đó, không bằng cấu hình hiện tại |
| Actor | OPR, ADM, SA; ACT (facet PRICE, POLICY và đơn hàng) |
| Điều kiện trước | Projector của BKG, PRC, EVT, MAP đã đăng ký (EC-TTM-011) |
| Điều kiện sau | Không ghi dữ liệu; lượt xem audit (BR-TTM-018) |
| Input | Một trong `performanceSeatId`, `orderId`, `performanceId`; `at`; `facets[]` ⊆ {`SEAT_STATE`, `HOLDER`, `PRICE`, `MAP_VERSION`, `POLICY`} |
| Output | `{at, asOfSequence, facets: {SEAT_STATE: {status, reason?}, HOLDER: {holdId, holdType, userRef (masked), heldAt, expiresAt, holdStatus}, PRICE: {tierCode, listPrice, discountAmount, paidAmount (ánh xạ `order_items.final_amount` — DD-01, [data-dictionary](../../09-database/data-dictionary.md)), priceLockId?, source}, MAP_VERSION: {seatMapVersionId, versionNo, publishedAt}, POLICY: {eventPolicyVersion, holdTtlSeconds, maxTicketsPerOrder, refundPolicyCode, pricePolicyApprovedAt?}}, evidence[]}` |
| Business Rules | BR-TTM-022, BR-TTM-021, BR-TTM-009, BR-TTM-011 |
| Main Flow | 1. Xác định `asOfSequence` của `at`. 2. Với mỗi facet: lấy giá trị đã snapshot (ví dụ `order_items.unit_price/discount_amount/fee_amount/final_amount`, `performances.seat_map_version_id`, phiên bản `event_policies`) có hiệu lực tại T. 3. Nếu không có snapshot → fold event liên quan (`pricing.price.changed`, `venue.seat_map_version.published`) và đánh dấu `DERIVED`. 4. Che PII, trả bằng chứng |
| Alternative Flow | A1. `orderId` → facet PRICE theo từng dòng đơn tại thời điểm tạo đơn. A2. Ghế không có hold tại T → `HOLDER = null` kèm hold gần nhất trước/sau T |
| Exception Flow | E1. Facet không suy ra được (thiếu snapshot và thiếu event) → facet `UNAVAILABLE` + lý do (EC-TTM-016); các facet khác vẫn trả. E2. T trước khi đối tượng tồn tại → 404 `TTM_AGGREGATE_NOT_FOUND_AT_TIME` |
| Validation | Đúng một khóa đối tượng; `at` không ở tương lai; `facets` ≥ 1 |
| Permissions | PERM-TTM-005 (ACT: chỉ facet PRICE, POLICY và đối tượng Order) |
| Màn hình liên quan | SCR-TTM-012; panel ngữ cảnh trên SCR-TTM-011 |
| API dự kiến | API-TTM-025 |
| Dependencies | MOD-04 BKG, MOD-07 PRC, MOD-02 EVT, MOD-03 MAP (projector/query API) |
| Priority | Phase 5 |
| Acceptance Criteria | AC-TTM-028, AC-TTM-029, AC-TTM-030 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-TTM-015 — Đối chiếu dữ liệu xuyên module

| Mục | Nội dung |
|---|---|
| Tên chức năng | Cross-module Consistency Check |
| Mô tả | Chạy bộ luật đối chiếu **chỉ đọc** giữa BKG, PAY, TKT cho một suất diễn hoặc khoảng ≤ 7 ngày, liệt kê sai lệch kèm liên kết timeline. Luật: C1 ghế `SOLD` ↔ đúng một đơn `PAID` chứa ghế ↔ một vé hợp lệ (INV-001); C2 đơn `PAID` tổng dương ↔ đúng một payment `SUCCEEDED` (INV-004) khớp tổng final_amount, đơn 0 đồng không có payment; C3 payment `SUCCEEDED` ↔ bút toán sổ cái (đọc qua query API PAY); C4 refund `SUCCEEDED` ↔ vé `REVOKED`/`VOIDED` ↔ ghế không còn `SOLD` cho đơn đó; C5 hold `PAYMENT_PENDING` quá `hold.ttl_seconds` + `payment.grace_seconds` chưa có kết quả; C6 `version` của dòng hiện tại = `aggregate_version` của event cuối. Màn hình Finance dùng làm **reconciliation trace** cho mục đối soát của PAY |
| Mục đích | "Đối chiếu dữ liệu giữa các module" (20.3) và truy vết đối soát (WF25) mà không trùng chức năng đối soát payment ↔ ledger ↔ provider của MOD-08 |
| Actor | ACT (Finance Portal), OPR, SA; ADM (đọc) |
| Điều kiện trước | Phạm vi hợp lệ (BR-TTM-023) |
| Điều kiện sau | `consistency_checks` `COMPLETED` với danh sách sai lệch; **không** ghi `reconciliation_items` của PAY hay bảng module nào khác |
| Input | `scope {performanceId? , from?, to?, paymentReconciliationItemId?}`, `rules[]` (mặc định C1–C6) |
| Output | `checkId`, `status`, `discrepancies[{type, severity, aggregates[], detectedAtSequence, timelineLink}]`; loại: `SEAT_SOLD_WITHOUT_PAID_ORDER`, `PAID_ORDER_WITHOUT_TICKET`, `PAYMENT_WITHOUT_PAID_ORDER`, `ORDER_PAYMENT_AMOUNT_MISMATCH`, `PAYMENT_WITHOUT_LEDGER_ENTRY`, `REFUND_TICKET_STILL_VALID`, `HOLD_STUCK_PAYMENT_PENDING`, `READ_MODEL_DRIFT` |
| Business Rules | BR-TTM-023, BR-TTM-016, BR-TTM-018 |
| Main Flow | 1. Tạo check (async). 2. Worker đọc read replica theo lô ghế/đơn. 3. Áp luật, bỏ qua sai lệch còn trong cửa sổ `ttm.consistency_tolerance_seconds` (nhất quán sau — DM-OPEN-01/02). 4. Lưu kết quả. 5. Sai lệch tài chính hiển thị liên kết sang đối soát MOD-08; sai lệch khác có nút "Mở điều tra" (FEAT-TTM-019) |
| Alternative Flow | A1. Mở từ một mục đối soát của PAY (`payment.reconciliation.discrepancy_found`) → scope là các aggregate của mục đó |
| Exception Flow | E1. Phạm vi quá rộng → 422 `TTM_CONSISTENCY_SCOPE_TOO_LARGE`. E2. Query API module lỗi → check `FAILED` với luật bị ảnh hưởng, giữ kết quả luật khác (`partial=true`) |
| Validation | Có `performanceId` hoặc `paymentReconciliationItemId`, hoặc `to − from ≤ 7 ngày` |
| Permissions | PERM-TTM-021, PERM-TTM-022 |
| Màn hình liên quan | SCR-TTM-013 |
| API dự kiến | API-TTM-026, API-TTM-027 |
| Dependencies | MOD-04 BKG, MOD-08 PAY, MOD-09 TKT (query API), MOD-14 (job) |
| Priority | Phase 5 |
| Acceptance Criteria | AC-TTM-031, AC-TTM-032 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-TTM-016 — Mô phỏng lại giao dịch cô lập

| Mục | Nội dung |
|---|---|
| Tên chức năng | Isolated Transaction Re-simulation |
| Mô tả | Phiên replay `purpose = RESIMULATION` cho **một giao dịch** (một `correlationId`): dựng trạng thái các aggregate liên quan tại đầu giao dịch trong sandbox, chạy lại chuỗi lệnh đã ghi (giữ ghế → tạo đơn → bắt đầu thanh toán → webhook → phát hành vé) qua logic domain của module sở hữu, với **mọi port ra ngoài thay bằng stub ghi nhận**: provider thanh toán, hoàn tiền, phát hành vé, Notification, Outbox. Phản hồi bên ngoài (webhook, kết quả provider) phát lại từ payload event đã ghi. Kết quả so sánh từng bước giữa lịch sử thật và lần chạy lại |
| Mục đích | Xác nhận lỗi tái hiện được (hoặc không) và kiểm tra bản sửa trước khi đề xuất bù trừ — **không bao giờ** sinh thanh toán, hoàn tiền hay phát hành vé trùng trên môi trường thật (yêu cầu của đặc tả) |
| Actor | OPR, SA; ACT (giao dịch tài chính) |
| Điều kiện trước | Giao dịch có `correlationId`; module sở hữu mỗi bước cung cấp adapter chạy lại với port được tiêm (EC-TTM-019) |
| Điều kiện sau | `replay_sessions` `COMPLETED` với `resimulation_result`; không có dòng mới trong schema vận hành, outbox thật hay lệnh gửi provider |
| Input | `correlationId`, `investigationId?`, `overrides?` (ví dụ `ticketIssuanceStub: SUCCEED` để thử giả định bước lỗi đã được sửa) |
| Output | `steps[{n, command, module, actualOutcome, resimulatedOutcome, diverged, stubCalls[]}]`, `reproduced` (true/false) |
| Business Rules | BR-TTM-024, BR-TTM-002, BR-TTM-013, BR-TTM-015 |
| Main Flow | 1. Tạo phiên RESIMULATION. 2. Tái dựng trạng thái đầu giao dịch vào sandbox. 3. Kiểm tra mọi port ra ngoài đã là stub (thiếu → từ chối). 4. Chạy từng lệnh, ghi kết quả. 5. So sánh với lịch sử, đánh dấu bước lệch |
| Alternative Flow | A1. Có `overrides` → kết quả là what-if, chỉ tham khảo (BR-TTM-015) |
| Exception Flow | E1. Port thật chưa thay stub → 422 `TTM_RESIMULATION_UNSAFE_PORT`, không chạy. E2. Bước không có adapter → bước `NOT_SUPPORTED`, phiên vẫn hoàn tất. E3. Phản hồi bên ngoài không có trong payload → bước `UNKNOWN_EXTERNAL` |
| Validation | `correlationId` tồn tại; ≤ 200 event trong chuỗi |
| Permissions | PERM-TTM-007, PERM-TTM-008 |
| Màn hình liên quan | SCR-TTM-004 (tab Re-simulation), SCR-TTM-011 |
| API dự kiến | API-TTM-007, API-TTM-008 (mở rộng `purpose = RESIMULATION`) |
| Dependencies | FEAT-TTM-006; BKG, PAY, TKT (adapter chạy lại); DB role `ttm_replay` |
| Priority | Phase 5 |
| Acceptance Criteria | AC-TTM-034, AC-TTM-035 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-TTM-017 — Phát hiện bước lỗi

| Mục | Nội dung |
|---|---|
| Tên chức năng | Failing Step Detection |
| Mô tả | So chuỗi event thực tế của một giao dịch với **mẫu luồng** (flow template) đã khai báo để chỉ ra bước đầu tiên thất bại, bị thiếu hoặc trễ, số lần thử lại và bằng chứng. Mẫu (có phiên bản): `CHECKOUT` = `booking.hold.created` → `booking.order.created` → `booking.hold.payment_started` → `payment.payment.succeeded` → `booking.order.paid` → `booking.hold.converted` → `ticket.ticket.issued`; `REFUND` = `payment.refund.requested` → `.approved` → `.succeeded` → `ticket.ticket.revoked` → `booking.seat.status_changed`; `TRANSFER` = `ticket.transfer.requested` → `ticket.transfer.accepted` → `ticket.ticket.transferred`; `CHECKIN` = `ticket.ticket.checked_in` hoặc `ticket.checkin.rejected` (WF20: vé đã sử dụng — chỉ ra lần check-in trước: thời điểm, cổng, thiết bị) |
| Mục đích | Chỉ chính xác giao dịch hỏng ở bước nào (ví dụ thực tế của đặc tả: hỏng ở bước phát hành vé) |
| Actor | OPR, SA; ACT (luồng REFUND) |
| Điều kiện trước | Hồ sơ điều tra `OPEN` có khóa giao dịch |
| Điều kiện sau | `investigations.failing_step` lưu kết quả (có `asOfSequence`) |
| Input | `investigationId`, `correlationId` hoặc khóa giao dịch, `template?` (tự nhận diện theo event đầu) |
| Output | `{template, templateVersion, steps[{name, expectedEvent, status: OK/FAILED/MISSING/LATE, at?, attempts, evidence[]}], failingStep, seatOwnershipCheck}` |
| Business Rules | BR-TTM-025, BR-TTM-010 |
| Main Flow | 1. Đọc chuỗi theo `correlationId`, sắp theo `sequence`. 2. Khớp từng bước với mẫu; bước có bản ghi audit `result = FAILED` → `FAILED`, đếm `attempts`. 3. Bước đầu tiên không `OK` = `failingStep`. 4. Kiểm tra quyền sở hữu ghế (FEAT-TTM-014 facet HOLDER/SEAT_STATE) để xác nhận ghế không thuộc đơn khác (INV-001) |
| Alternative Flow | A1. Mọi bước `OK` → `failingStep = null`, kết luận "không lỗi luồng" |
| Exception Flow | E1. Không nhận diện được mẫu → 422 `TTM_FLOW_TEMPLATE_NOT_FOUND`. E2. Chuỗi có gap version → kết quả `INCOMPLETE` (BR-TTM-010) |
| Validation | Mẫu thuộc danh sách khai báo |
| Permissions | PERM-TTM-023 |
| Màn hình liên quan | SCR-TTM-011 |
| API dự kiến | API-TTM-031 |
| Dependencies | FEAT-TTM-001, FEAT-TTM-014; TKT ghi audit cho lần phát hành lỗi (yêu cầu gửi MOD-09) |
| Priority | Phase 5 |
| Acceptance Criteria | AC-TTM-036 |
| Implementation Status | ⬜ Not Started (Planned) |

### Ví dụ thực tế của đặc tả — thanh toán thành công nhưng không nhận được vé

Khách khiếu nại đã thanh toán nhưng không có vé. Timeline tra theo `orderId` (hoặc Support case MOD-09 → hồ sơ điều tra):

| Thời gian | Hoạt động (đặc tả) | Kết quả | Nguồn trong V-TICKET | Bước mẫu `CHECKOUT` |
|---|---|---|---|---|
| 20:00:01 | Chọn ghế A12 | Thành công | Span trace của request chọn ghế (FEAT-TTM-008); không phải domain event | (trước mẫu) |
| 20:00:02 | Giữ ghế | Thành công | `booking.hold.created`; ghế A12 `AVAILABLE → HELD` | 1 OK |
| 20:01:15 | Tạo đơn hàng | Thành công | `booking.order.created` | 2 OK |
| 20:02:30 | Thanh toán | Thành công | `booking.hold.payment_started`; ghế `HELD → PAYMENT_PENDING` | 3 OK |
| 20:02:31 | Nhận webhook | Thành công | `payment.payment.succeeded` → `booking.order.paid`, `booking.hold.converted`; ghế `SOLD` | 4–6 OK |
| 20:02:32 | Phát hành vé | Thất bại | Audit `actor_type = JOB`, action `ticket.issue`, `result = FAILED` | 7 FAILED (attempt 1) |
| 20:02:35 | Worker thử lại | Thất bại | Audit `ticket.issue` `FAILED` | 7 FAILED (attempt 2) |
| 20:03:00 | Cảnh báo vận hành | Thành công | `payment.payment.orphaned` (PAY) → cảnh báo Notification/alert MOD-14; TTM tự mở hồ sơ điều tra nguồn `ALERT` | — |

Kết quả: `failingStep = ticket.ticket.issued` (2 lần thử), `seatOwnershipCheck`: A12 `SOLD` cho đúng order này, không có đơn khác. Operator xử lý theo WF15 — đề xuất bù trừ `TICKET_ISSUE` (FEAT-TTM-010) hoặc chuyển MOD-12 khi nhiều giao dịch cùng bị (FEAT-TTM-018). Mọi phân tích/re-simulation chạy cô lập, không phát hành vé hay thanh toán trùng.

## FEAT-TTM-018 — Xác định phạm vi ảnh hưởng

| Mục | Nội dung |
|---|---|
| Tên chức năng | Impact Scope Analysis |
| Mô tả | Từ chữ ký lỗi của một hồ sơ (mẫu luồng + bước lỗi + mã lỗi/nguyên nhân + khoảng thời gian, tùy chọn suất diễn/provider), tìm mọi giao dịch khác có cùng chữ ký; tổng hợp số giao dịch, số khách (đếm, không lộ danh tính), số ghế, suất diễn, tổng tiền VND; danh sách chi tiết phân trang và xuất được |
| Mục đích | Biết sự cố là đơn lẻ hay hàng loạt để chọn bù trừ từng giao dịch (FEAT-TTM-010) hay chuyển MOD-12 RCV xử lý hàng loạt |
| Actor | OPR, SA; ACT (chữ ký tài chính) |
| Điều kiện trước | Hồ sơ có `failingStep` (FEAT-TTM-017) hoặc chữ ký do người dùng khai báo |
| Điều kiện sau | `investigations.impact_scope` lưu kết quả kèm `asOfSequence`; chạy lại được khi sự cố còn tiếp diễn (EC-TTM-018) |
| Input | `investigationId`, `signature {template, failingStep, errorCode?, performanceId?, providerCode?}`, `from`, `to` (≤ 7 ngày) |
| Output | `{affectedTransactions, affectedCustomers, affectedSeats, performances[], totalAmountVnd, items (cursor), asOfSequence}` |
| Business Rules | BR-TTM-026, BR-TTM-009, BR-TTM-016 |
| Main Flow | 1. Validate khoảng. 2. Job quét index event store theo chữ ký. 3. Lưu tổng hợp + danh sách. 4. Gợi ý: số giao dịch ≥ ngưỡng `ttm.impact_incident_suggestion_count` → nút "Tạo sự cố MOD-12" |
| Alternative Flow | A1. Không có giao dịch khác → `affectedTransactions = 1` (chính giao dịch điều tra) |
| Exception Flow | E1. Khoảng > 7 ngày → 422 `TTM_IMPACT_RANGE_TOO_LARGE`. E2. Hồ sơ không `OPEN` → 409 `TTM_INVESTIGATION_INVALID_STATE` |
| Validation | `from < to`; chữ ký có ít nhất `template` + `failingStep` |
| Permissions | PERM-TTM-023 |
| Màn hình liên quan | SCR-TTM-011 |
| API dự kiến | API-TTM-032 |
| Dependencies | FEAT-TTM-017; MOD-12 RCV (tạo sự cố do Operator thực hiện tại RCV) |
| Priority | Phase 5 |
| Acceptance Criteria | AC-TTM-037 |
| Implementation Status | ⬜ Not Started (Planned) |

## FEAT-TTM-019 — Hồ sơ điều tra & báo cáo điều tra

| Mục | Nội dung |
|---|---|
| Tên chức năng | Investigation Case & Report |
| Mô tả | Hồ sơ điều tra (`investigations`) gom mọi thứ của một vụ việc: nguồn (khiếu nại Support MOD-09, sự cố MOD-12, `payment.payment.orphaned`, cảnh báo, thủ công), khóa giao dịch, mốc timeline đánh dấu, bước lỗi, ngữ cảnh tại thời điểm, phiên replay/re-simulation, RCA, phạm vi ảnh hưởng, giao dịch bù trừ đề xuất. Kết luận hồ sơ phát `ttm.investigation.completed`; xuất **báo cáo điều tra** PDF (tường thuật + timeline) và CSV (timeline, danh sách ảnh hưởng), che PII |
| Mục đích | "Xuất báo cáo điều tra" (20.4) và khép vòng xử lý khiếu nại (WF29) |
| Actor | OPR (chính), SA; ACT (hồ sơ tài chính); ADM (đọc, xuất) |
| Điều kiện trước | Có ít nhất một khóa giao dịch hoặc tham chiếu nguồn |
| Điều kiện sau | `CONCLUDED`: có kết luận + báo cáo; `CLOSED`: mọi compensation liên kết ở trạng thái kết thúc |
| Input | Tạo: `source {type: SUPPORT_CASE/INCIDENT/ALERT/MANUAL, ref?}`, `subjectKeys[{keyType, id}]`, `title`, `assigneeId?`; kết luận: `conclusion` (20–4000); báo cáo: `formats[]` ⊆ {PDF, CSV} |
| Output | Hồ sơ (status, các phần phân tích, liên kết), `reportId` + link tải ký hạn 1 giờ |
| Business Rules | BR-TTM-027, BR-TTM-005, BR-TTM-009, BR-TTM-018 |
| Main Flow | 1. Tạo hồ sơ `OPEN` (tay, hoặc tự động khi nhận `payment.payment.orphaned`, idempotent theo `paymentId`). 2. Phân tích (FEAT-TTM-017, 014, 016, 018). 3. Ghi RCA (FEAT-TTM-007). 4. (Tùy chọn) đề xuất bù trừ (FEAT-TTM-010). 5. Kết luận → `CONCLUDED`, phát `ttm.investigation.completed`. 6. Xuất báo cáo. 7. Đóng khi compensation kết thúc → `CLOSED` |
| Alternative Flow | A1. Mở lại hồ sơ `CONCLUDED` có lý do → `OPEN`, findings tăng version. A2. Hồ sơ tạo nhầm → `CANCELLED` |
| Exception Flow | E1. Kết luận thiếu RCA hoặc thiếu kết quả bước lỗi → 422 `TTM_INVESTIGATION_INCOMPLETE`. E2. Đóng khi còn compensation chưa kết thúc → 409 `TTM_INVESTIGATION_OPEN_COMPENSATIONS` (EC-TTM-020). E3. Hồ sơ không tồn tại/ngoài scope → 404 `TTM_INVESTIGATION_NOT_FOUND` |
| Validation | Xem [validations.md §6](validations.md) |
| Permissions | PERM-TTM-023, PERM-TTM-024, PERM-TTM-025 |
| Màn hình liên quan | SCR-TTM-010, SCR-TTM-011 |
| API dự kiến | API-TTM-028, API-TTM-029, API-TTM-030, API-TTM-033, API-TTM-034, API-TTM-035, API-TTM-036 |
| Dependencies | MOD-09 TKT (Support case — liên kết hai chiều qua event), MOD-12 RCV (incident), MOD-08 PAY (`payment.payment.orphaned`), MOD-14 (job xuất file) |
| Priority | Phase 5 |
| Acceptance Criteria | AC-TTM-038, AC-TTM-043 |
| Implementation Status | ⬜ Not Started (Planned) |

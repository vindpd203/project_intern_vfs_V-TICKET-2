# Validations — MOD-20 Transaction Time Machine (TTM)

> Tầng: **FE** Frontend (Zod), **BE** Backend DTO, **BIZ** domain/business rule, **DB** constraint.

## 1. Tra cứu / timeline / tái dựng

| Field | Type | Required | Min | Max | Rule | Error Message | Tầng |
|---|---|---|---|---|---|---|---|
| aggregateType | enum | Có | — | — | Order, SeatHold, PerformanceSeat, Payment, Refund, Ticket, RecoveryOffer | "Loại đối tượng không được hỗ trợ" | FE, BE |
| aggregateId | uuid | Có | — | — | | "Mã không hợp lệ" | FE, BE |
| khóa tìm (search) | string/uuid | Một khóa hẹp | — | — | Hoặc performanceId + khoảng ≤ 7 ngày (BR-TTM-016) | "Thu hẹp phạm vi tìm kiếm" | FE, BIZ |
| traceId | string | Khi tìm theo trace | 32 | 32 | Hex chữ thường | "Trace ID gồm 32 ký tự hex" | FE, BE |
| from, to | datetime | Tùy | — | — | `from < to`; ≤ 7 ngày (search), ≤ 366 ngày (history) | "Khoảng thời gian không hợp lệ" | FE, BE |
| limit | int | Không | 1 | 500 | Mặc định 50 | "limit 1–500" | BE |
| at / sequence | datetime / int64 | Đúng một | — | — | sequence ≥ 1 | "Chọn thời điểm hoặc sequence" | BE |

## 2. Replay / RCA / what-if

| Field | Type | Required | Min | Max | Rule | Error Message | Tầng |
|---|---|---|---|---|---|---|---|
| scope | object | Có | — | — | Có `performanceId` hoặc `correlationId`; `aggregateTypes` ≥ 1 | "Chọn phạm vi replay" | FE, BE |
| khoảng replay | — | Có | — | ≤ 24h và ≤ 2.000.000 event | BR-TTM-013 | "Phạm vi replay quá lớn" | BIZ |
| piiMode | enum | Có | — | — | MASKED / ANONYMIZED; Analyst chỉ ANONYMIZED | "Chế độ PII không hợp lệ" | BE, BIZ |
| rootCauseCategory | enum | Có | — | — | 7 giá trị (features FEAT-TTM-007) | — | FE, BE |
| summary | string | Có | 20 | 4000 | | "Mô tả 20–4000 ký tự" | FE, BE |
| evidence | array | Có | 1 | 50 | Mỗi tham chiếu tồn tại | "Cần ít nhất một bằng chứng" | BE, BIZ |
| mutations | array | Có | 1 | 50 | SKIP/INSERT/REORDER; ref trong dải phiên | "Thay đổi giả định không hợp lệ" | BE, BIZ |

## 3. Compensation

| Field | Type | Required | Min | Max | Rule | Error Message | Tầng |
|---|---|---|---|---|---|---|---|
| Idempotency-Key | uuid | Có | — | — | | "Thiếu Idempotency-Key" | BE |
| targets | array | Có | 1 | 10 | `expectedVersion` = version hiện tại khi submit | "Dữ liệu đích đã thay đổi, tải lại" | BE, BIZ |
| steps | array | Có | 1 | 10 | action ∈ danh mục BR-TTM-003 | "Hành động không được hỗ trợ" | FE, BIZ |
| steps[].params.amountVnd | int64 | Với action tài chính | 1 | Số gốc còn lại | Σ ≤ gốc (INV-005) | "Số tiền vượt số đã thanh toán" | FE, BIZ |
| ORDER_CANCEL target | — | — | — | — | Order phải `PENDING_PAYMENT` | "Chỉ hủy được đơn chưa thanh toán" | BIZ (BKG kiểm lại) |
| TICKET_REISSUE target | — | — | — | — | Performance chưa kết thúc | "Không phát hành lại vé cho suất diễn đã kết thúc" | BIZ (TKT kiểm lại) |
| reason | string | Có | 20 | 2000 | | "Lý do 20–2000 ký tự" | FE, BE, DB |
| evidenceRefs | array | Có | 1 | 20 | | "Cần bằng chứng" | BE |
| decision | enum | Có (duyệt) | — | — | APPROVE / REJECT | — | BE |
| comment | string | Khi REJECT | 10 | 1000 | | "Nhập lý do từ chối" | FE, BE |
| (SoD) | — | — | — | — | approver ∉ {creator, executor}; approver2 ≠ approver1 | "Vi phạm phân tách nhiệm vụ (SOD-06)" | BIZ, DB CHECK |

## 4. Audit trail / PII

| Field | Type | Required | Min | Max | Rule | Error Message | Tầng |
|---|---|---|---|---|---|---|---|
| export range | — | Có | — | 90 ngày, 100.000 dòng | | "Phạm vi xuất quá lớn" | BIZ |
| reveal.reason | string | Có | 20 | 500 | | "Nhập lý do mở thông tin" | FE, BE |
| reveal.caseRef | string | Có (trừ SA break-glass) | 3 | 64 | Incident ID hoặc support case | "Cần mã sự cố/hỗ trợ" | BE, BIZ |
| X-PII-Reveal-Token | header | Khi xem PII | — | — | Đúng target, chưa hết 15 phút | 403 | BE |

## 5. Ràng buộc database

| Bảng | Ràng buộc |
|---|---|
| `state_snapshots` | UNIQUE (`aggregate_type`,`aggregate_id`,`at_sequence`,`projector_version`); CHECK status |
| `replay_sessions` | CHECK `from_sequence < to_sequence`; CHECK status, purpose, pii_mode |
| `compensations` | CHECK `amount_vnd >= 0`; CHECK `approver1_user_id <> created_by`; CHECK `approver2_user_id NOT IN (created_by, approver1_user_id)`; CHECK `executed_by NOT IN (approver1_user_id, approver2_user_id)`; CHECK `manual_retry_count BETWEEN 0 AND 3`; CHECK `rejection_reason` khi `REJECTED` |
| `domain_events`, `audit_logs` | Role `ttm_app`, `ttm_replay`: chỉ SELECT (INV-013) |
| `investigations` | UNIQUE (`code`); UNIQUE (`source_type`, `source_ref`) WHERE `source_type = 'ALERT'` (một hồ sơ tự động / paymentId); CHECK status ∈ (`OPEN`,`CONCLUDED`,`CLOSED`,`CANCELLED`); CHECK `conclusion` NOT NULL khi `CONCLUDED`/`CLOSED` |
| `consistency_checks` | CHECK status ∈ (`QUEUED`,`RUNNING`,`COMPLETED`,`FAILED`); CHECK có `performance_id` hoặc `payment_reconciliation_item_id` hoặc `to_at − from_at ≤ 7 ngày` |
| `replay_sessions` (v2) | CHECK purpose ∈ (`INVESTIGATION`,`WHAT_IF`,`RESIMULATION`); CHECK `correlation_id` NOT NULL khi `RESIMULATION` |
| `compensations` (v2) | CHECK `approval_request_id` NOT NULL khi status ∉ (`DRAFT`,`CANCELLED`) và bản ghi tạo sau ADR-014 |

## 6. Hồ sơ điều tra & phân tích (đặc tả v2)

| Field | Type | Required | Min | Max | Rule | Error Message | Tầng |
|---|---|---|---|---|---|---|---|
| source.type | enum | Có | — | — | `SUPPORT_CASE` / `INCIDENT` / `ALERT` (chỉ hệ thống) / `MANUAL` | "Nguồn hồ sơ không hợp lệ" | FE, BE |
| source.ref | uuid | Khi ≠ MANUAL | — | — | Tồn tại ở module nguồn (support case MOD-09, incident MOD-12) | "Không tìm thấy yêu cầu hỗ trợ/sự cố" | BE, BIZ |
| subjectKeys | array | Có | 1 | 20 | `keyType` ∈ ORDER, PAYMENT, REFUND, TICKET, HOLD, PERFORMANCE_SEAT, CORRELATION, USER | "Cần ít nhất một khóa giao dịch" | FE, BE |
| title | string | Có | 5 | 200 | | "Tiêu đề 5–200 ký tự" | FE, BE |
| template | enum | Không | — | — | CHECKOUT / REFUND / TRANSFER / CHECKIN | "Mẫu luồng không hợp lệ" | BE |
| signature | object | Có (phạm vi) | — | — | Có `template` + `failingStep` | "Chữ ký lỗi thiếu bước lỗi" | BE, BIZ |
| from, to (phạm vi) | datetime | Có | — | ≤ 7 ngày | `from < to` | "Khoảng phân tích tối đa 7 ngày" | FE, BIZ |
| conclusion | string | Khi kết luận | 20 | 4000 | Hồ sơ có findings + failingStep (BR-TTM-027) | "Cần RCA và kết quả bước lỗi trước khi kết luận" | FE, BIZ |
| transitions.action | enum | Có | — | — | REOPEN (từ CONCLUDED), CLOSE (từ CONCLUDED), CANCEL (từ OPEN) | "Thao tác không hợp lệ với trạng thái hồ sơ" | BE, BIZ |
| transitions.reason | string | Có | 10 | 1000 | | "Nhập lý do" | FE, BE |
| report.formats | array | Có | 1 | 2 | ⊆ {PDF, CSV} | "Chọn định dạng báo cáo" | FE, BE |

## 7. Ngữ cảnh tại thời điểm / đối chiếu / mô phỏng lại / audit (đặc tả v2)

| Field | Type | Required | Min | Max | Rule | Error Message | Tầng |
|---|---|---|---|---|---|---|---|
| context: khóa đối tượng | uuid | Đúng một | — | — | `performanceSeatId` \| `orderId` \| `performanceId`; hoặc `performanceId` + `seatLabel` | "Chọn đúng một đối tượng" | FE, BE |
| context.at | datetime | Có | — | now | Không ở tương lai | "Thời điểm không hợp lệ" | FE, BE |
| context.facets | array | Có | 1 | 5 | ⊆ {SEAT_STATE, HOLDER, PRICE, MAP_VERSION, POLICY}; Accountant chỉ PRICE, POLICY | "Facet không được phép" | FE, BIZ |
| consistency.scope | object | Có | — | — | BR-TTM-023 | "Thu hẹp phạm vi đối chiếu" | FE, BIZ |
| consistency.rules | array | Không | 1 | 6 | ⊆ {C1..C6}; Accountant chỉ C2, C3, C4 | "Luật không hợp lệ" | BE, BIZ |
| resimulation.correlationId | uuid | Có | — | — | Chuỗi ≤ 200 event | "Giao dịch quá dài để mô phỏng lại" | BE, BIZ |
| resimulation.overrides | object | Không | — | — | Chỉ đổi kết quả stub, không bật port thật | "Không thể bật kết nối thật trong mô phỏng" | BIZ |
| compare.around | object | Không | — | — | Đúng một `eventSequence` hoặc `auditLogId`; không kết hợp với `left/right` | "Chọn một thao tác để so sánh" | BE |
| keyType (timeline) | enum | Không | — | — | EVENT / PERFORMANCE / PERFORMANCE_SEAT / USER; EVENT/PERFORMANCE/USER cần `from/to` ≤ 7 ngày | "Thu hẹp phạm vi tìm kiếm" | FE, BIZ |
| categories | array | Không | 1 | 10 | Mã nhóm FEAT-TTM-013 | "Nhóm lịch sử không hợp lệ" | BE |

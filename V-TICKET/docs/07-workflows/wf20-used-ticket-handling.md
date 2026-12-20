# WF-GEN-020 — Xử lý vé đã được sử dụng (đặc tả WF20)

> Vé `CHECKED_IN` ("vé đã sử dụng" theo [spec-v2-mapping.md §3.3](../04-requirements/spec-v2-mapping.md)) là trạng thái **không quay lui**. Luồng này gom mọi tình huống phát sinh quanh vé đã dùng: quét lại tại cổng, trùng lượt quét offline, nghi chia sẻ ảnh QR, khách khiếu nại "tôi chưa vào nhưng vé báo đã dùng", và chặn các thao tác hậu kỳ (hoàn tiền, tặng, bán lại, cấp lại) trên vé đã dùng.
> Điều tra dựa trên lịch sử append-only (`checkins`, `ticket_ownerships`, `domain_events`) qua MOD-20 — không bao giờ "xóa" một lượt check-in.
> Trạng thái: **⬜ Not Started (Planned)**.

## 1. Tổng quan

| Mục | Nội dung |
|---|---|
| ID | `WF-GEN-020` (= WF20) |
| Module | MOD-09 TKT (từ chối quét, lịch sử xác thực vé, phát hiện quét bất thường `scan_anomalies`, Customer Support `support_cases`, ngoại lệ check-in); MOD-20 TTM (hồ sơ điều tra, timeline vé, tái dựng trạng thái, giao dịch bù trừ); hỗ trợ: MOD-01 ACC (engine phê duyệt), MOD-08 PAY (chặn hoàn tiền, thực thi bồi hoàn), MOD-10 RSL (chặn niêm yết), MOD-11 AIM (mô hình bất thường), MOD-14 OPS (cảnh báo) |
| Actor | ROLE-05 STAFF (gặp vé đã dùng tại cổng, mở support case); ROLE-02 CUSTOMER (khiếu nại); ROLE-07 OPERATOR (điều tra, đề xuất xử lý); ROLE-06 ACCOUNTANT (duyệt bồi hoàn); ROLE-03 ORGANIZER (xem lịch sử check-in của sự kiện, quyết định ngoại lệ vào cửa theo chính sách) |
| Trigger | (1) Quét vé đã `CHECKED_IN`; (2) đồng bộ offline phát hiện lượt trùng; (3) cùng vé bị quét nhiều lần/nhiều cổng trong thời gian ngắn; (4) khách mở support case; (5) yêu cầu hoàn/tặng/bán lại/cấp lại trên vé đã dùng |
| Input | `ticketId`/`ticketRef`, `scanId`, `gateId`, `deviceId`; với khiếu nại: mã đơn, mô tả, bằng chứng đính kèm |
| Điều kiện trước | Vé đã có đúng một bản ghi `checkins` `ACCEPTED` (INV-006) |
| Kết quả / điều kiện sau | Lượt quét lặp bị từ chối và được ghi lại; khiếu nại có kết luận dựa trên bằng chứng (RCA); nếu hệ thống có lỗi hoặc khách bị thiệt → bồi hoàn qua giao dịch bù trừ có duyệt. Vé **luôn giữ** `CHECKED_IN`; không tạo `ACCEPTED` thứ hai |
| Phase | Phase 2 (từ chối quét, chặn thao tác, support case, lịch sử xác thực và quét bất thường theo luật, ngoại lệ có phê duyệt, cảnh báo trùng offline). Phase 5 (điều tra/tái dựng/bù trừ MOD-20; mô hình bất thường MOD-11; liên kết timeline trong support case chỉ hiện khi MOD-20 có). Dữ liệu điều tra (`checkins`, `domain_events`) có từ Phase 1–2 |

## 2. Các bước chính

### 2.1. Quét lại vé đã dùng tại cổng

1. TKT nhận quét (API-TKT-012) → vé `CHECKED_IN` → INSERT `checkins` `REJECTED_ALREADY_CHECKED_IN`, outbox `ticket.checkin.rejected`.
2. Staff Portal hiển thị **lần check-in đầu**: cổng, giờ, Staff (mã nội bộ), thiết bị — không lộ PII ngoài tên che (BR-TKT-012).
3. Staff hỏi khách; nếu khách khẳng định chưa vào → Staff tạo hộ support case `TICKET_COMPLAINT` gắn `ticketId` (API-TKT-045, PERM-TKT-029; mỗi đối tượng chính chỉ một khiếu nại mở — BR-TKT-040) → `support.case.created`; case được định tuyến cho Staff có assignment của suất (BR-TKT-041). Staff **không** có nút cho vào thủ công hay sửa trạng thái (SOD-05).

### 2.2. Trùng lượt quét offline

1. Đồng bộ lô (API-TKT-021): lượt có `scannedAt` sớm nhất giữ `ACCEPTED`; lượt sau ghi `REJECTED_DUPLICATE_OFFLINE` (BR-TKT-022).
2. Cảnh báo Operator kèm hai thiết bị, hai cổng, chênh lệch thời gian và độ lệch đồng hồ thiết bị so với giờ server lần đồng bộ cuối.
3. Hai người đã vào trong cửa sổ offline là **rủi ro còn lại đã chấp nhận** (hệ thống chỉ phát hiện sau đồng bộ); Operator ghi nhận vào báo cáo suất diễn và chuyển dữ liệu cho phát hiện bất thường.

### 2.3. Nghi chia sẻ ảnh QR / quét bất thường

1. Nhiều `REJECTED_ALREADY_CHECKED_IN` cho cùng vé, cùng vé ở ≥ 2 cổng trong thời gian ngắn, hoặc QR `OLD_VERSION` lặp lại → TKT ghi `scan_anomalies` theo luật (FEAT-TKT-021, BR-TKT-038), WS `checkin.anomaly_detected`, cảnh báo trên SCR-TKT-007; Organizer/Operator xem lịch sử xác thực (API-TKT-043) và xác nhận cảnh báo (API-TKT-044, API-TKT-056). MOD-11 tiêu thụ `ticket.checkin.rejected` để chấm điểm mô hình (`ml.anomaly.detected`, Phase 5).
2. Operator xem chuỗi lượt quét; nếu nghi gian lận có tổ chức (nhiều vé cùng tài khoản) → chuyển [WF-GEN-026](wf26-anomaly-detection.md).

### 2.4. Khiếu nại "vé đã bị dùng" — điều tra và xử lý

1. Người xử lý nhận support case (API-TKT-050, 051; [WF-TKT-012](../06-modules/09-ticket-checkin/workflows.md)), mở hồ sơ điều tra MOD-20 (API-TTM-028, [WF-TTM-006](../06-modules/20-transaction-time-machine/workflows.md)) và tra timeline vé (API-TTM-001/002 theo `ticketId`): chuỗi `ticket.ticket.issued` → (`ticket.transfer.*`, `ticket.ticket.transferred`, `ticket.ticket.reissued`) → mọi lượt quét (`checkins` cả `ACCEPTED` và `REJECTED`) → `qr_version` tại từng thời điểm.
2. Tái dựng trạng thái vé tại thời điểm check-in đầu (API-TTM-005): ai là chủ, QR phiên bản nào còn hiệu lực, vé có đang `LOCKED` không.
3. Kết luận (phân tích bước lỗi API-TTM-031, RCA API-TTM-033, kết luận API-TTM-034 → `ttm.investigation.completed`; MOD-09 dùng kết quả để phản hồi khách), ba khả năng chính:

| Kết luận | Bằng chứng điển hình | Xử lý |
|---|---|---|
| Khách đã vào thật / người đi cùng dùng QR | Lượt `ACCEPTED` khớp thiết bị/cổng/giờ hợp lý; khách là người chia sẻ QR | Đóng case, giải thích; không bồi hoàn |
| QR bị lộ do bên thứ ba (ảnh chụp trước khi xoay QR, QR tĩnh PDF bị phát tán) | Lượt `ACCEPTED` bằng QR tĩnh hoặc phiên bản cũ trong cửa sổ cho phép; khách có bằng chứng giữ vé | Cho vào theo **ngoại lệ có phê duyệt** (đặc tả §9.3): Staff tạo `checkin_exceptions` (API-TKT-034) → `approval_request` `CHECKIN_EXCEPTION` ở MOD-01, Organizer của sự kiện hoặc Operator duyệt (API-ACC-077) — ghi nhận trong support case + `audit_logs`, **không** tạo `checkins` `ACCEPTED` thứ hai cho vé đã dùng; nếu khách không được vào → bồi hoàn |
| Lỗi hệ thống (Staff check-in nhầm vé, đồng bộ offline sai thứ tự do đồng hồ lệch, lỗi phần mềm) | `staff_user_id`/`device_id` của lượt `ACCEPTED` không khớp thực tế; trace cho thấy lỗi | Bồi hoàn toàn phần hoặc một phần + ghi lỗi vào báo cáo sự cố; khắc phục lỗi gốc |

4. **Bồi hoàn:** Operator đề xuất giao dịch bù trừ (API-TTM-013, 014) → `ttm.compensation.proposed` → duyệt qua engine MOD-01 (`TTM_COMPENSATION`, API-ACC-077; BR-TTM-028, SOD-06: người duyệt khác người tạo) → thực thi (API-TTM-016) qua PAY (API-PAY-052) (refund với lý do bồi hoàn, cho phép trên vé `CHECKED_IN` chỉ qua đường bù trừ có duyệt — không qua API hoàn vé của khách). Vé vẫn `CHECKED_IN`; ghế vẫn `SOLD` (suất diễn đã/đang diễn ra).
5. Đóng support case (API-TKT-053 → `support.case.resolved`), thông báo khách; khách đánh giá chất lượng hỗ trợ (API-TKT-054, FEAT-TKT-027).

### 2.5. Chặn thao tác trên vé đã dùng

| Thao tác | Kết quả | Quy tắc |
|---|---|---|
| Khách yêu cầu hoàn vé | `422 PAY_TICKET_ALREADY_USED` | BR-PAY-031 |
| Tặng / chuyển nhượng | `409 TKT_TICKET_ALREADY_USED` | BR-TKT-017 (chỉ vé `ISSUED`) |
| Niêm yết bán lại | `409 RSL_TICKET_NOT_ELIGIBLE` | Điều kiện vé `ISSUED` của MOD-10 |
| Cấp lại vé | Từ chối | BR-TKT-016 |
| Thu hồi do hoàn tiền | Vé không đổi, refund vào đối soát | WF-TKT-005 bước 3b |

Sau suất diễn, vé `CHECKED_IN` hiển thị ở mục "Vé đã sử dụng" (SCR-TKT-001) và là dữ liệu tham dự cho [WF-GEN-030](wf30-post-event-analysis.md).

## 3. Sơ đồ tuần tự (khiếu nại và điều tra)

```mermaid
sequenceDiagram
    autonumber
    actor C as Customer
    actor S as Staff
    participant TKT as MOD-09 TKT
    actor OP as Operator
    participant TTM as MOD-20 TTM
    actor AC as Accountant
    participant PAY as MOD-08 PAY
    C->>S: Xuất trình QR tại cổng
    S->>TKT: POST /staff/checkins
    TKT->>TKT: Vé CHECKED_IN, INSERT checkins REJECTED_ALREADY_CHECKED_IN
    TKT-->>S: Từ chối, lần đầu tại cổng G2 lúc 18:05
    S->>TKT: Tạo hộ support case TICKET_COMPLAINT gắn ticketId
    TKT-->>OP: support.case.created
    OP->>TTM: Mở hồ sơ điều tra, timeline theo ticketId
    TTM-->>OP: issued, transferred, các lượt quét, qr_version
    OP->>TTM: Tái dựng trạng thái vé lúc 18:05
    TTM-->>OP: Chủ vé, QR hiệu lực, thiết bị quét
    OP->>TTM: Ghi RCA, ttm.investigation.completed
    alt Lỗi hệ thống hoặc QR bị lộ, khách bị thiệt
        OP->>TTM: Đề xuất bù trừ, ttm.compensation.proposed
        AC->>TTM: Duyệt qua MOD-01 TTM_COMPENSATION, khác người tạo
        TTM->>PAY: Lệnh bồi hoàn có Idempotency-Key
        PAY-->>TTM: payment.refund.succeeded
    else Khách đã vào hoặc tự chia sẻ QR
        OP->>TKT: Kết luận không bồi hoàn
    end
    TKT-->>C: support.case.resolved, thông báo kết quả
```

## 4. Sơ đồ quyết định

```mermaid
flowchart TD
    A["Tình huống liên quan vé CHECKED_IN"] --> B{"Loại"}
    B -->|"Quét lại tại cổng"| C["REJECTED_ALREADY_CHECKED_IN, hiển thị lần đầu"]
    C --> D{"Khách khẳng định chưa vào?"}
    D -->|"Không"| D1["Kết thúc"]
    D -->|"Có"| E["Mở support case"]
    B -->|"Trùng offline"| F["Lượt sau REJECTED_DUPLICATE_OFFLINE, cảnh báo Operator"]
    F --> G["Ghi nhận rủi ro còn lại vào báo cáo suất"]
    B -->|"Quét bất thường lặp lại"| H["TKT ghi scan_anomalies, cảnh báo"]
    H --> H1{"Nghi gian lận có tổ chức?"}
    H1 -->|"Có"| H2["WF-GEN-026"]
    H1 -->|"Không"| D1
    B -->|"Hoàn, tặng, bán lại, cấp lại"| I["Từ chối theo quy tắc"]
    B -->|"Khiếu nại trực tuyến"| E
    E --> J["Operator điều tra bằng MOD-20"]
    J --> K{"Kết luận"}
    K -->|"Khách đã vào"| K1["Đóng case, không bồi hoàn"]
    K -->|"QR bị lộ, khách có bằng chứng giữ vé"| K2{"Còn trong giờ diễn?"}
    K2 -->|"Có"| K3["Ngoại lệ CHECKIN_EXCEPTION duyệt qua MOD-01, ghi audit"]
    K2 -->|"Không"| K4["Đề xuất bồi hoàn"]
    K -->|"Lỗi hệ thống"| K4
    K4 --> L{"Duyệt TTM_COMPENSATION qua MOD-01?"}
    L -->|"Có"| L1["Thực thi bù trừ qua PAY"]
    L -->|"Không"| L2["Compensation REJECTED, Operator điều chỉnh"]
```

## 5. Nhánh xử lý

| Nhánh | Điều kiện | Xử lý |
|---|---|---|
| Success | Quét lặp được từ chối rõ ràng; khiếu nại có kết luận dựa trên bằng chứng | Như §2 |
| Alternative — khách đến sai suất | Vé suất khác đã dùng | Thông điệp "sai suất" ưu tiên hơn "đã dùng" khi suất không khớp (thứ tự kiểm tra ở [WF-GEN-019](wf19-checkin.md)) |
| Alternative — vé đã chuyển chủ trước khi dùng | Người cũ khiếu nại | Timeline cho thấy vé cũ `VOIDED`; lượt `ACCEPTED` thuộc vé mới của người nhận → không phải lỗi |
| Failure — dữ liệu điều tra thiếu | Gap `aggregate_version` trong timeline | MOD-20 đánh dấu `INCOMPLETE`; Operator ghi giới hạn bằng chứng vào RCA, ưu tiên quyền lợi khách khi lỗi thuộc hệ thống |
| Failure — bù trừ lỗi khi thực thi | PAY lỗi | Chạy lại từng bước idempotent ([WF-TTM-004](../06-modules/20-transaction-time-machine/workflows.md)) |
| Cancellation | Khách rút khiếu nại | Đóng case, không hành động tài chính |
| Expiry | Khiếu nại sau thời hạn lưu lịch sử chi tiết | Theo chính sách lưu trữ dữ liệu; `checkins` và `domain_events` là append-only nên còn trong thời hạn lưu |
| Recovery | Check-in nhầm do Staff | Không đảo `CHECKED_IN`; bồi hoàn + ghi nhận sai sót của Staff vào báo cáo; Organizer có thể thu hồi phân công |

## 6. Thay đổi dữ liệu

| Bảng (module sở hữu) | Thay đổi |
|---|---|
| `checkins` (TKT, append-only) | INSERT các lượt từ chối (`REJECTED_ALREADY_CHECKED_IN`, `REJECTED_DUPLICATE_OFFLINE`, `OLD_VERSION`…) |
| `tickets` (TKT) | **Không đổi** (giữ `CHECKED_IN`) |
| `support_cases`, `support_messages`, `support_attachments` (TKT) | Case khiếu nại, trao đổi, bằng chứng |
| `scan_anomalies`, `checkin_exceptions` (TKT) | Cảnh báo quét bất thường; ngoại lệ vào cửa chờ duyệt |
| `approval_requests`, `approval_steps` (ACC) | `CHECKIN_EXCEPTION`, `TTM_COMPENSATION` |
| `investigations`, `replay_sessions`, `state_snapshots`, `compensations` (TTM) | Hồ sơ điều tra `OPEN → CONCLUDED → CLOSED`; compensation `DRAFT → PENDING_APPROVAL → APPROVED → EXECUTING → COMPLETED` (hoặc `REJECTED`) |
| `refunds`, `journal_entries`, `ledger_postings` (PAY) | Chỉ khi bồi hoàn được duyệt; bút toán đảo (INV-003) |
| `performance_seats` (BKG), `orders` (BKG) | Không đổi trạng thái ghế; đơn có thể `PARTIALLY_REFUNDED`/`REFUNDED` khi bồi hoàn |
| `audit_logs` | Quyết định ngoại lệ vào cửa, phê duyệt bồi hoàn, mở PII có kiểm soát |

## 7. Domain events

| Event | Publisher | Consumer |
|---|---|---|
| `ticket.checkin.rejected` | TKT | Operations Center, MOD-11, MOD-20 |
| `identity.approval.approved` / `identity.approval.rejected` | ACC | TKT (`CHECKIN_EXCEPTION`), TTM (`TTM_COMPENSATION`) |
| `ml.anomaly.detected` | AIM | Operations Center, MOD-16 FAE (chấm điểm rủi ro) |
| `support.case.created`, `support.case.resolved` | TKT | Notification Center, MOD-20 (mở hồ sơ điều tra) |
| `ttm.investigation.completed`, `ttm.compensation.proposed` | TTM | Finance Portal, Operations Center |
| `payment.refund.approved`, `payment.refund.succeeded` | PAY | BKG (trạng thái đơn), Notification Center |

## 8. Điểm idempotency

- `checkins.scan_id` UNIQUE: retry quét/đồng bộ không nhân bản bản ghi từ chối.
- Bù trừ: `Idempotency-Key` theo `compensationId` + bước; `expectedVersion` chặn thực thi khi trạng thái đã đổi.
- Support case: mỗi đối tượng chính chỉ có một khiếu nại đang mở (partial unique, trùng → `409` kèm `caseId` cũ — BR-TKT-040).

## 9. Xử lý lỗi và bù trừ

- Không có thao tác "bỏ check-in". Mọi điều chỉnh là **bù trừ tài chính** có lý do, bằng chứng, hai người (SOD-06) — đúng nguyên tắc [business-invariants.md §3](../03-business-analysis/business-invariants.md).
- Mở PII đầy đủ của chủ vé để liên hệ chỉ qua cơ chế có kiểm soát của MOD-20 ([WF-TTM-005](../06-modules/20-transaction-time-machine/workflows.md)), có lý do và hết hạn.

## 10. Invariant và business rule

- **INV-006** chỉ một `ACCEPTED` mỗi vé mỗi suất (re-entry không hỗ trợ ở Phase 2); **INV-007** chủ vé tại thời điểm check-in xác định bằng `ticket_ownerships`; **INV-005** bồi hoàn không vượt số đã thu; **INV-003**; **INV-013** lịch sử append-only.
- BR-TKT-004, 012, 013, 014, 016, 017, 022, 035, 038, 039, 040, 041, 045; BR-PAY-031; BR-TTM-004 (SOD-06), BR-TTM-027, BR-TTM-028. SoD: SOD-05, SOD-06.

## 11. Liên kết

| Loại | ID |
|---|---|
| Workflow nội bộ | WF-TKT-002, WF-TKT-005, WF-TKT-006, WF-TKT-010, WF-TKT-012, WF-TTM-003, WF-TTM-004, WF-TTM-005, WF-TTM-006 |
| Feature | FEAT-TKT-005, FEAT-TKT-006, FEAT-TKT-007 (chống dùng nhiều lần), FEAT-TKT-011, FEAT-TKT-019 (ngoại lệ có phê duyệt), FEAT-TKT-021 (lịch sử xác thực, quét bất thường); Customer Support FEAT-TKT-022 … 027; FEAT-TTM-001, 002, 004, 007, 010, 012, 017, 018, 019 |
| API | API-TKT-009, 012, 021, 024, 034, 043, 044, 045, 050, 051, 053, 054, 056; API-TTM-001, 002, 005, 013, 014, 016, 021, 028, 031, 033, 034; API-ACC-077 |
| Màn hình | SCR-TKT-001 (mục "Vé đã sử dụng"), SCR-TKT-005, SCR-TKT-007, SCR-TKT-011 (tra vé, Operations Center), SCR-TKT-021, SCR-TKT-022, SCR-TKT-023 (support), SCR-TTM-002, SCR-TTM-006, SCR-TTM-007, SCR-TTM-011 |
| Permission | PERM-TKT-018 `checkin.read`, PERM-TKT-010 `ticket_ownership.read`, PERM-TTM-001 `event_timeline.read`, PERM-TTM-012 `compensation.create`, PERM-TTM-013 `compensation.approve`, PERM-TTM-019 `pii.reveal`, PERM-TTM-023 `investigation.manage`, PERM-TKT-026 `scan_anomaly.read`, PERM-TKT-029 `support_case.handle` |
| Luồng kề | [WF-GEN-019](wf19-checkin.md), [WF-GEN-029](wf29-transaction-trace-complaint.md) |

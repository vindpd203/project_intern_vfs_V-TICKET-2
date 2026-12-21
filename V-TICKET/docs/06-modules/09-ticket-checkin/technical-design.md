# Technical Design — MOD-09 Ticket Issuance & Check-in (TKT)

> **[Đã chốt]** = ADR Accepted / invariant / yêu cầu master prompt; **[Đề xuất]** = chờ PoC/ADR. Chưa có code.

## 1. Problem

| Vấn đề | Hệ quả nếu sai |
|---|---|
| Phát hành vé từ event at-least-once | Vé trùng ghế (vi phạm INV-002) |
| QR bị làm giả hoặc chia sẻ bằng ảnh chụp | Người không có vé vào cửa |
| Nhiều cổng quét cùng vé cùng lúc | Vào cửa hai lần (INV-006) |
| Mạng tại địa điểm không ổn định | Ách tắc cổng hoặc phải chấp nhận rủi ro offline |
| Chuyển nhượng/cấp lại/thu hồi thay đổi vé và ghế | Cửa sổ bất nhất giữa `tickets` và `performance_seats` |
| Người nhận chuyển nhượng chưa chấp nhận | Vé "lơ lửng" giữa hai chủ, QR cũ vẫn dùng được |
| Ngoại lệ tại cổng do Staff tự quyết | Vượt quy tắc vào cửa, không truy vết |
| Ùn tắc cục bộ ở một cổng | Khách trễ giờ diễn, an toàn đám đông |
| Khiếu nại phân tán (email, quầy) | Không truy vết, trùng xử lý, lộ PII |

## 2. Proposed solution

| Thành phần | Mô tả | Trạng thái |
|---|---|---|
| Module `ticketing` trong Modular Monolith | Service interface + event; port tới MOD-04/10 | [Đã chốt] ADR-001 |
| Consumer idempotent | Inbox `processed_events(event_id)` + partial unique | [Đề xuất] ADR-007 |
| Token QR | **Mặc định — Proposed (ADR-021):** token mờ ngẫu nhiên ≥128 bit (base64url), DB chỉ lưu băm, cổng luôn xác thực online. **Phương án offline (chờ QR-OD-1):** `VT1.<b64url(JSON)>.<b64url(Ed25519 sig)>`, payload `{r, p, v, t, k}`, ~110–130 ký tự → QR version ≈ 6–7, mức sửa lỗi M; chỉ dùng nếu PO đưa check-in offline vào phạm vi | Proposed (ADR-021) |
| QR theo phase | Phase 2: token ký số tĩnh `t = 0` cho app và PDF (BR-TKT-048). Phase 4 (cờ `dynamic_qr_enabled`): `t = floor(serverTime/60)`; app tải 180 token (3 giờ) — hiển thị offline; server chấp nhận `t ± 1` | [Đề xuất] |
| Chuyển nhượng có chấp nhận | `ticket_transfers` + vé `LOCKED(TRANSFER)`; chấp nhận mới VOID + ISSUE (§13) | [Đề xuất] theo domain-model §3.9, WF18 |
| Ngoại lệ check-in | `checkin_exceptions` + engine phê duyệt MOD-01; thực thi qua guard nguyên tử (§14) | [Đề xuất] |
| Tải cổng và điều phối | Job 1 phút tính tốc độ/backlog; `gate_dispatches` mở rộng tập khu được phép (§15) | [Đề xuất] |
| Customer Support | Bounded context con `support` trong module TKT: `support_cases/messages/attachments`, định tuyến theo scope, job SLA (§16) | [Đề xuất] — chức năng dùng chung đặt ở MOD-09 theo docs/README §4 |
| Check-in nguyên tử | `UPDATE tickets SET status='CHECKED_IN' … WHERE id=$1 AND status='ISSUED' AND qr_version=$2` + INSERT `checkins` ACCEPTED (partial unique) trong một TX | [Đã chốt] INV-006 |
| Unit of Work liên module | Thu hồi ngoài refund/đổi ghế gọi port MOD-04 trong cùng TX DB | [Đề xuất] — phụ thuộc consistency-strategy |
| Offline (Phase 2 mở rộng) | Bundle không PII + khóa công khai; đồng bộ, phát hiện trùng | [Đề xuất] OD-TKT-1 |

## 3. Alternatives & trade-offs

| Chủ đề | Chọn | Phương án khác | Lý do |
|---|---|---|---|
| Nội dung QR | Proposed (ADR-021): token mờ ngẫu nhiên ≥128 bit, lưu băm, xác thực online | Token ký số `VT1.*.*` (giữ làm phương án offline, chờ QR-OD-1); QR chứa UUID vé thuần | Token mờ thu hồi tức thì, không cần quản lý khóa; token ký số chỉ có lợi khi phải xác minh offline; UUID thuần dễ đoán nếu lộ định dạng |
| Thuật toán ký (chỉ áp dụng nếu chọn phương án offline) | Ed25519 | HMAC-SHA256 | HMAC cần chia sẻ secret cho thiết bị offline (lộ = làm giả); Ed25519 chỉ phát khóa công khai |
| QR động | Server ký trước theo cửa sổ | Thiết bị khách tự tính TOTP từ secret riêng | TOTP cần secret trên máy khách và server lưu secret từng vé; ký sẵn đơn giản hơn, đổi lại token tải trước 3 giờ có thể bị trích xuất bởi chính chủ (chấp nhận: vẫn chỉ vào được một lần) |
| Chống dùng hai lần | DB constraint + UPDATE có điều kiện | Redis `SETNX` | PostgreSQL là nguồn sự thật (ADR-002); tải check-in (≈ 14 lượt/giây mục tiêu) không cần Redis |
| Cấp lại | VOID + vé mới | Chỉ tăng `qr_version` | Theo yêu cầu domain (vé cũ `VOIDED`, có vé thay thế); `qr_version` dành cho sự cố khóa ký hàng loạt |
| Chuyển nhượng | Người nhận phải chấp nhận (cập nhật ADR-014) | Tức thì (lựa chọn cũ, OD-TKT-3) | Đặc tả 9.2 và domain-model §3.9 (`lock_reason = TRANSFER` = chờ chấp nhận); người nhận chủ động, tránh vé bị đẩy cho người không muốn; đổi lại thêm trạng thái chờ và job hết hạn |
| Thời điểm thu phí chuyển nhượng | Khi tạo yêu cầu, hoàn nếu không thành | Khi người nhận chấp nhận (WF-GEN-018) | **Đã chốt (D6):** giữ phí (`wallet_holds`) khi tạo yêu cầu — xử lý thiếu số dư lúc người chuyển đang thao tác; chốt khi chấp nhận; nhả khi không thành |
| Phê duyệt ngoại lệ check-in | Engine phê duyệt MOD-01 | Bảng phê duyệt riêng trong TKT | Không tạo chức năng trùng (Approval Workflow thuộc MOD-01); SoD tập trung |
| Phát hiện quét bất thường | Quy tắc ngưỡng (BR-TKT-038) | Mô hình ML (MOD-11) | Đủ cho Phase 2, giải thích được; MOD-11 tiêu thụ dữ liệu cho mô hình sau |
| Thống kê | Aggregate định kỳ 5 s + cache | Bảng counter cập nhật trong TX check-in | Tránh hot-row khi nhiều cổng ghi cùng bucket; nâng cấp nếu đo thấy chậm |

## 4. Components

```mermaid
flowchart TB
    subgraph API["ticketing API"]
        MC["MyTicketsController"]
        SC["StaffScanController"]
        OC["OrganizerTicketController"]
        GC["GateAssignmentController"]
        KC["SigningKeyController"]
    end
    subgraph APP["Application"]
        IS["IssuanceConsumer"]
        RV["RevocationConsumer"]
        QS["QrTokenService"]
        VS["VerificationService"]
        CS["CheckinService"]
        TS["TransferService saga"]
        TA["TransferAcceptanceService"]
        MS["ManualCheckinService"]
        XS["CheckinExceptionService"]
        GL["GateLoadMonitor job"]
        AD["ScanAnomalyDetector"]
        SS["SupportCaseService"]
        SLA["SupportSlaJob"]
        RS["ReissueService"]
        ST["CheckinStatsPublisher"]
    end
    subgraph INF["Infrastructure"]
        KS["KeyProvider secret store"]
        BP["BookingPort MOD-04"]
        PP["PaymentPort MOD-08"]
        IP["IdentityPort MOD-01"]
        AP["ApprovalPort MOD-01"]
        NP["NotificationPort MOD-14"]
        FS["Object storage MOD-14"]
        REPO["Repositories pg"]
        OB["Outbox writer"]
    end
    SC --> VS
    SC --> CS
    CS --> VS
    MC --> QS
    MC --> TS
    MC --> RS
    QS --> KS
    VS --> KS
    TS --> PP
    TS --> IP
    RS --> BP
    RV --> BP
    IS --> REPO
    CS --> REPO
    CS --> OB
    ST --> REPO
    MC --> TA
    TA --> PP
    SC --> MS
    MS --> CS
    SC --> XS
    XS --> AP
    XS --> CS
    GL --> REPO
    CS --> AD
    SS --> NP
    SS --> FS
    SLA --> SS
```

## 5. Data flow, transaction, concurrency

| Luồng | Transaction | Concurrency |
|---|---|---|
| Phát hành | Inbox + N vé + ownership + outbox | Unique inbox; partial unique ghế/item |
| Check-in | UPDATE có điều kiện + INSERT checkin + outbox | Partial unique `ACCEPTED`; unique `scan_id` (retry) |
| Chuyển nhượng | (Cập nhật ADR-014, chi tiết §13) Saga: (1) PAY charge [TX PAY] → (2) TX TKT: khóa vé `LOCKED(TRANSFER)` + `ticket_transfers PENDING` → (3) người nhận chấp nhận: TX VOID, INSERT, ownership; không thành → mở khóa + PAY refund | Khóa dòng vé chặn đồng thời với check-in/refund (EC-TKT-008/009/021); `UPDATE ticket_transfers … WHERE status='PENDING'` |
| Cấp lại/đổi ghế | Một TX gồm TKT + port MOD-04 | Khóa vé rồi khóa ghế (thứ tự cố định: ticket → performance_seat) |
| Thu hồi | Refund ghi vé + outbox rồi BKG theo WF16. Ngoài refund xem BR-TKT-027 | Không nhả khi còn quyền vào cửa |

Thứ tự trong TX VOID + INSERT: UPDATE vé cũ trước, INSERT vé mới sau để partial unique `performance_seat_id` không xung đột.

## 6. Xác minh token (VerificationService)

> Proposed (ADR-021): với token mờ mặc định, bước 1–3 thay bằng "băm token, tra vé theo băm" (không có `kid`/chữ ký/cửa sổ); bước 4–6 giữ nguyên. Bảng dưới mô tả phương án ký số, chỉ áp dụng nếu QR-OD-1 duyệt offline.

| Bước | Kiểm tra | Kết quả nếu sai |
|---|---|---|
| 1 | Định dạng `VT1.*.*`, base64url | `REJECTED_INVALID_TOKEN` |
| 2 | `kid` ∈ {ACTIVE, VERIFY_ONLY}; chữ ký Ed25519 | `REJECTED_INVALID_TOKEN` |
| 3 | `t`: tĩnh (`0`) khi `dynamic_qr_enabled = false` (Phase 2) hoặc PDF khi `static_qr_enabled`; động (Phase 4): độ lệch giữa `t` và cửa sổ hiện tại ≤ 1 | `REJECTED_EXPIRED_TOKEN` |
| 4 | Tra vé theo `r`; sự kiện rồi suất `p` khớp assignment (BR-TKT-046) | `REJECTED_INVALID_TOKEN` / `REJECTED_WRONG_EVENT` / `REJECTED_WRONG_PERFORMANCE` |
| 5 | Trạng thái vé (`VOIDED` kiểm trước `v` để thông báo đúng) | `REJECTED_VOIDED/REVOKED/LOCKED/ALREADY_CHECKED_IN` |
| 6 | `v == qr_version` | `REJECTED_OLD_VERSION` |
| 7 | Suất `CANCELLED`; cửa sổ check-in | `REJECTED_PERFORMANCE_CANCELLED` / `REJECTED_OUTSIDE_WINDOW` |
| 8 | Cổng `ACTIVE` và section được phép (gồm khu của điều phối `ACTIVE` tới cổng này — BR-TKT-037) | `REJECTED_WRONG_GATE` |
| 9 | Ghế `BLOCKED` (đọc MOD-04) | `warning: SEAT_BLOCKED_INCIDENT` |

## 7. Caching & realtime

| Dữ liệu | Cache | Ghi chú |
|---|---|---|
| Khóa công khai theo `kid` | Bộ nhớ, làm mới khi xoay | Xác minh không gọi secret store |
| Performance (giờ, trạng thái), event policy, gate | Bộ nhớ 60 s, invalidate bằng event | Cổng đổi section có hiệu lực ≤ 60 s |
| Trạng thái vé | **Không cache** | Nguồn chuẩn cho INV-006 |
| Thống kê | Aggregate mỗi 5 s/suất đang mở cửa, cache 5 s, phát WS | Nhiều instance: cần pub/sub chung (theo quyết định Redis — ADR-008) |

## 8. Error handling

| Lỗi | Xử lý |
|---|---|
| Từ chối nghiệp vụ khi quét | 200 + `result` (Staff app hiển thị ngay, không coi là lỗi HTTP) |
| Vi phạm unique INV-002 khi phát hành | Không commit, dead-letter, alert `TKT_INVARIANT_VIOLATION` (bug ở MOD-04) |
| Port MOD-04 lỗi trong TX | Rollback toàn bộ; consumer retry |
| PAY lỗi trong saga chuyển nhượng | Bù trừ `releaseTransferFee` (chưa chốt) / `refundTransferFee` (đã chốt); đối soát MOD-08 là lưới cuối |
| Secret store lỗi | Không cấp token mới (503 `TKT_SIGNING_UNAVAILABLE`); xác minh vẫn chạy bằng khóa công khai cache |

## 9. Security

| Chủ đề | Biện pháp |
|---|---|
| Token | Không PII; Ed25519; xoay khóa 90 ngày (đề xuất); khóa riêng chỉ trong secret store |
| Dò `ticketRef` | 128-bit ngẫu nhiên; rate limit quét theo thiết bị; chữ ký bắt buộc |
| Staff | Scope Assigned, assignment có hạn; thiết bị đăng ký `deviceId`; tên khách che |
| Chuyển nhượng | Không tiết lộ email có tồn tại; rate limit tra cứu; audit |
| Offline bundle | Chỉ hash `ticketRef` (HMAC theo suất), không PII; hết hạn 30 phút; lưu mã hóa trên thiết bị |
| Audit | Thu hồi, cấp lại, chuyển nhượng, phân công, xoay khóa, bật offline |

## 10. Performance & scalability (TARGET — chưa đo)

| Chỉ số | Mục tiêu | Đo bằng |
|---|---|---|
| Check-in p95 | ≤ 300 ms (mạng nội bộ) | TC-TKT-055 |
| Throughput check-in | 50.000 vé / 60 phút / 40 cổng (≈ 14 lượt/giây trung bình, đỉnh giả định gấp 5) | TC-TKT-055 |
| Phát hành vé | p95 ≤ 5 s từ `PAID` | TC-TKT-056 |
| `checkins` tăng nhanh | Phân vùng theo tháng; index theo `(performance_id, gate_id, received_at)` | Theo dõi kích thước |

## 11. Observability

| Loại | Chỉ số |
|---|---|
| Metrics | `tickets_issued_total`, `issuance_consumer_lag_seconds`, `checkin_scans_total{action,result}`, `checkin_latency_ms`, `duplicate_offline_total`, `transfer_saga_compensations_total`, `inv002_violations` (phải = 0) |
| Alert | Lag phát hành > 60 s; `inv002_violations > 0`; tỷ lệ `REJECTED_INVALID_TOKEN` tăng đột biến (dấu hiệu QR giả); cổng không có lượt quét > 10 phút trong giờ mở cửa |
| Tracing | `ticketId`, `scanId`, `transferId`, `orderId` trên span/log |

## 12. Patterns & SOLID

| Pattern / nguyên tắc | Áp dụng |
|---|---|
| Idempotent Consumer + Outbox | Phát hành, thu hồi |
| Saga (orchestration) | Chuyển nhượng với PAY (charge → transfer → compensate) |
| Specification / Chain of checks | `VerificationService` chạy chuỗi kiểm tra §6, mỗi check một class (Single Responsibility, Open/Closed khi thêm check như re-entry) |
| Port & Adapter | `BookingPort`, `PaymentPort`, `IdentityPort`, `KeyProvider` (Dependency Inversion) |
| State pattern | Chuyển trạng thái vé tập trung một nơi, guard theo bảng [state-machine.md](state-machine.md) |

## 13. Chuyển nhượng có người nhận chấp nhận

| Bước | Thiết kế |
|---|---|
| Tạo yêu cầu | Kiểm tra chính sách (BR-TKT-033: chính sách MOD-10, quyền hạng vé MOD-02, cutoff, số lần) → `PaymentPort.holdTransferFee(transferId)` nếu có phí → TX: `UPDATE tickets SET status='LOCKED', lock_reason='TRANSFER', lock_ref=:transferId WHERE status='ISSUED'` + INSERT `ticket_transfers PENDING` + outbox. TX lỗi → `releaseTransferFee` (saga bù trừ) |
| Chấp nhận | TX: `UPDATE ticket_transfers SET status='ACCEPTED' WHERE id=:id AND status='PENDING' AND expires_at > now()` (0 dòng → 409) → khóa vé, kiểm tra `lock_ref` → VOID vé cũ → INSERT vé mới (`transfer_count + 1`) → ownership `TRANSFER` → outbox; sau commit `captureTransferFee(transferId)` (idempotent, retry) |
| Kết thúc khác | Từ chối/hủy/job hết hạn (mỗi phút, theo index `(status, expires_at)`) dùng cùng UPDATE có điều kiện; mở khóa vé; nhả phí giữ idempotent theo `transferId` |
| Liên module | `identity.user.locked` → hủy transfer `PENDING` liên quan; `payment.refund.approved` khi `PENDING` → `FAILED` + vé `REVOKED` |

## 14. Check-in thủ công và ngoại lệ

| Thành phần | Thiết kế |
|---|---|
| `ManualCheckinService` | Chuẩn hóa `ticketRef`, tra vé, chạy cùng chuỗi kiểm tra §6 từ bước 4 (bỏ kiểm tra chữ ký); bộ đếm lần sai theo thiết bị trong PostgreSQL (bảng nhỏ hoặc cột trên phiên thiết bị — chọn khi code), khóa 5 phút sau 5 lần sai |
| `CheckinExceptionService` | Chỉ nhận lượt quét gốc bị từ chối với lý do được phép (BR-TKT-035), trong 10 phút; TX: INSERT `checkin_exceptions` + `ApprovalPort.create(subject_type=CHECKIN_EXCEPTION)` |
| Thực thi | Consumer `identity.approval.approved` gọi `CheckinService` với `source=EXCEPTION` → vẫn dùng UPDATE có điều kiện (INV-006); ghi `execution_result`; WS `checkin.exception_decided` |

## 15. Tải cổng, điều phối và quét bất thường

| Thành phần | Thiết kế |
|---|---|
| `GateLoadMonitor` | Job 1 phút cho suất trong cửa sổ check-in: đếm `checkins ACCEPTED` theo cổng trong 5 phút (index `(performance_id, gate_id, received_at)`), backlog = vé `ISSUED` của các khu được phép; so ngưỡng BR-TKT-036; chống lặp 10 phút theo thời điểm cảnh báo cuối của cổng (trạng thái job, không cần cột mới) |
| Điều phối | `VerificationService` bước 8 đọc tập khu được phép = `gates.allowed_section_ids` ∪ khu của `gate_dispatches ACTIVE` tới cổng (cache theo suất, làm mới khi có `checkin.dispatch_updated`) |
| `ScanAnomalyDetector` | Consumer nội bộ sau commit lượt quét; quy tắc ngưỡng BR-TKT-038 trên cửa sổ thời gian ngắn; upsert `scan_anomalies` theo khóa gộp (vé/thiết bị + loại) |

## 16. Customer Support

| Thành phần | Thiết kế |
|---|---|
| Lưu trữ | `support_cases` (version cho optimistic lock), `support_messages` append-only, `support_attachments` trỏ object storage riêng tư (MOD-14); URL tải ký 5 phút |
| Định tuyến | Hàm thuần `routeCase(category, links, now)` → `queue` + scope (tổ chức/suất) theo BR-TKT-041; kiểm tra scope khi đọc bằng guard chung với `roles-permissions.md` |
| SLA | `SupportSlaJob` mỗi 5 phút quét `(status, first_response_due_at)` → chuyển cấp; job ngày đóng case `RESOLVED` quá `support.auto_close_days` |
| Ngữ cảnh khiếu nại | Đọc qua port MOD-04/MOD-08/MOD-10; link timeline MOD-20 (API-TTM-001) khi MOD-20 sẵn sàng (Phase 5) |
| PII | Serializer theo role (BR-TKT-045); ghi chú `INTERNAL` không bao giờ vào DTO của khách; Operator/Admin mở case ghi `AuditService` |

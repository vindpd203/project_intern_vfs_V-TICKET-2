# Workflows — MOD-09 Ticket Issuance & Check-in (TKT)

> 13 workflow nội bộ (WF-TKT-003 Deprecated). Luồng end-to-end theo đặc tả v2: xem bảng ánh xạ WF-GEN ở cuối file — WF13 ([WF-GEN-013](../../07-workflows/wf13-payment-ticket-issuance.md)), WF15 ([WF-GEN-015](../../07-workflows/wf15-paid-without-ticket.md)), WF16 ([WF-GEN-016](../../07-workflows/wf16-order-cancellation-refund.md)), WF17 ([WF-GEN-017](../../07-workflows/wf17-ticket-transfer.md)), WF18 ([WF-GEN-018](../../07-workflows/wf18-ticket-gift.md)), WF19 ([WF-GEN-019](../../07-workflows/wf19-checkin.md)), WF20 ([WF-GEN-020](../../07-workflows/wf20-used-ticket-handling.md)), WF23 ([WF-GEN-023](../../07-workflows/wf23-event-postpone-cancel.md)), WF26 ([WF-GEN-026](../../07-workflows/wf26-anomaly-detection.md)), WF29 ([WF-GEN-029](../../07-workflows/wf29-transaction-trace-complaint.md)), WF30 ([WF-GEN-030](../../07-workflows/wf30-post-event-analysis.md)).

| WF | Tên | Trigger | Nhánh bao phủ |
|---|---|---|---|
| WF-TKT-001 | Phát hành vé | `booking.order.paid` | thành công, lặp event, suất đã hủy, lỗi bất biến |
| WF-TKT-002 | Soát vé và check-in online | Staff quét | thành công, từ chối, đồng thời, retry |
| WF-TKT-003 | Chuyển nhượng tức thì — **Deprecated (ADR-014) → WF-TKT-009** | Customer | thành công, thiếu phí, lỗi sau thu phí (bù trừ) |
| WF-TKT-004 | Cấp lại vé | Customer / Operator / MOD-12 | cùng ghế, đổi ghế |
| WF-TKT-005 | Thu hồi vé | Refund / gian lận | thành công, race với check-in |
| WF-TKT-006 | Check-in offline và đồng bộ (Phase 2 mở rộng) | Mất mạng | thành công, trùng, gói quá hạn |
| WF-TKT-007 | Cổng và phân công Staff | Organizer | đồng bộ cổng từ `venue_gates`, cấu hình, phân công, thu hồi, hết hạn |
| WF-TKT-008 | Xoay khóa ký QR | Super Admin | định kỳ, bị lộ |
| WF-TKT-009 | Tặng/chuyển nhượng có người nhận chấp nhận | Customer | chấp nhận, từ chối, hủy, hết hạn, thu hồi khi đang chờ |
| WF-TKT-010 | Check-in mã thủ công và ngoại lệ có phê duyệt | Staff | thủ công thành công, mã sai/khóa, ngoại lệ duyệt/từ chối/hết hạn |
| WF-TKT-011 | Giám sát cổng quá tải và điều phối | Job mỗi phút / Staff báo cáo | cảnh báo, điều phối, hết hạn, cổng đích tắt |
| WF-TKT-012 | Vòng đời yêu cầu hỗ trợ / khiếu nại | Customer / Staff tạo hộ | định tuyến, xử lý, chuyển cấp SLA, giải quyết, đánh giá, mở lại, tự đóng |
| WF-TKT-013 | Gửi email vé qua Notification Center | `ticket.ticket.issued` / `reissued` / `transferred`, khách gửi lại | thành công, gửi thất bại, gửi lại quá hạn mức |

---

## WF-TKT-001 — Phát hành vé

```mermaid
sequenceDiagram
    autonumber
    participant B as MOD-04 Booking
    participant O as Outbox relay
    participant T as TKT consumer
    participant DB as PostgreSQL
    participant C as Customer
    B->>O: booking.order.paid (qua outbox)
    O->>T: deliver event eventId
    T->>DB: INSERT processed_events eventId (unique)
    alt eventId mới
        T->>DB: TX INSERT tickets ISSUED cho từng item, ticket_ownerships PURCHASE, outbox ticket.ticket.issued
        DB-->>T: commit
        T-->>C: WS ticket.status_changed và thông báo
    else eventId đã xử lý
        T-->>O: ack, bỏ qua
    end
```

| Mục | Nội dung |
|---|---|
| DB changes | `tickets`, `ticket_ownerships`, `processed_events` (inbox), `outbox_messages` |
| Failure | Lỗi DB → không ack, relay retry (backoff). Vi phạm unique `performance_seat_id` → alert `TKT_INVARIANT_VIOLATION`, đưa event vào dead-letter để điều tra (không tự sửa) |
| Liên module | Suất đã `CANCELLED` khi event tới: vẫn phát hành; thu hồi khi refund batch của MOD-08 được duyệt |

## WF-TKT-002 — Soát vé và check-in online

```mermaid
sequenceDiagram
    autonumber
    participant S as Staff app
    participant A as TKT API
    participant DB as PostgreSQL
    participant W as WS gateway
    S->>A: POST staff checkins token gateId scanId
    A->>A: kiểm tra assignment ACTIVE và rate limit
    A->>A: xác minh chữ ký Ed25519, kid, cửa sổ thời gian
    A->>DB: SELECT ticket theo ticketRef
    A->>A: kiểm tra qr_version, suất diễn, cổng, cửa sổ check-in, trạng thái
    alt hợp lệ
        A->>DB: TX UPDATE tickets SET CHECKED_IN WHERE status ISSUED, INSERT checkins ACCEPTED, outbox
        alt UPDATE 1 dòng
            A-->>S: ACCEPTED màn hình xanh
            DB-->>W: checkin.stats_updated (gộp 5 giây)
        else UPDATE 0 dòng do cổng khác vừa check-in
            A->>DB: INSERT checkins REJECTED_ALREADY_CHECKED_IN
            A-->>S: đỏ kèm cổng và giờ lần đầu
        end
    else không hợp lệ
        A->>DB: INSERT checkins REJECTED lý do
        A-->>S: đỏ kèm lý do
    end
```

| Nhánh | Xử lý |
|---|---|
| Retry cùng `scanId` | Unique `checkins(scan_id)` → trả kết quả đã lưu |
| Đồng thời 2 cổng | Cập nhật có điều kiện + partial unique `ACCEPTED` → đúng 1 thành công |
| Ghế `BLOCKED` do sự cố | ACCEPTED kèm cảnh báo, Staff hướng khách tới quầy |
| Suất `CANCELLED` | `REJECTED_PERFORMANCE_CANCELLED` |
| Mất mạng (offline chưa bật) | App hiện hướng dẫn chuyển cổng/hotspot; không check-in |

## WF-TKT-003 — Chuyển nhượng

> **Deprecated (ADR-014) → WF-TKT-009.** Luồng chuyển ngay (thu phí → void → phát hành) không có bước người nhận chấp nhận, mâu thuẫn domain-model §3.9 (`lock_reason = TRANSFER` = chờ người nhận chấp nhận) và WF18. Giữ lại làm tham chiếu lịch sử.

```mermaid
sequenceDiagram
    autonumber
    participant C as Customer người chuyển
    participant T as TKT
    participant ID as MOD-01 Identity
    participant P as MOD-08 PAY
    participant R as Người nhận
    C->>T: POST transfers recipientEmail (Idempotency-Key)
    T->>ID: tra user theo email (đã xác thực, không khóa)
    T->>T: kiểm tra ISSUED, cutoff 24 giờ, transfer_count nhỏ hơn 2
    T->>P: chargeTransferFee(transferId)
    alt thu phí thành công
        P-->>T: CHARGED
        T->>T: TX khóa vé, VOID vé cũ, INSERT vé mới cho người nhận, ownership TRANSFER, outbox
        alt TX thành công
            T-->>C: 200 đã chuyển
            T-->>R: thông báo nhận vé
        else TX lỗi
            T->>P: refundTransferFee(transferId)
            T-->>C: 409 chuyển thất bại, phí đã hoàn
        end
    else thiếu số dư
        P-->>T: PAY_INSUFFICIENT_FUNDS
        T-->>C: 402 TKT_TRANSFER_FEE_FAILED
    end
```

| Mục | Nội dung |
|---|---|
| Events | `ticket.ticket.voided`, `ticket.ticket.transferred`, `ticket.ticket.issued` |
| Recovery | Crash giữa thu phí và TX chuyển → đối soát của MOD-08 phát hiện phí không có `ticket.ticket.transferred` sau 15 phút → hoàn phí |

## WF-TKT-004 — Cấp lại vé

```mermaid
flowchart TD
    A["Yêu cầu cấp lại"] --> B{"Nguồn"}
    B -- "Khách" --> C{"reissue_count nhỏ hơn 3 và chưa check-in?"}
    B -- "Operator" --> D{"Có supportCaseId?"}
    B -- "MOD-12" --> E{"Offer ACCEPTED hoặc hành động mặc định đã duyệt?"}
    C -- "Không" --> X["Từ chối 409 hoặc 422"]
    D -- "Không" --> X
    E -- "Không" --> X
    C -- "Có" --> F["TX: khóa vé, VOID vé cũ"]
    D -- "Có" --> F
    E -- "Có" --> G["TX: khóa vé, VOID vé cũ, port MOD-04 đổi ghế"]
    F --> H["INSERT vé mới cùng ghế, ownership REISSUE"]
    G --> I["INSERT vé mới ghế mới, ownership RECOVERY"]
    H --> J["Outbox voided và issued, thông báo khách"]
    I --> J
```

## WF-TKT-005 — Thu hồi vé

| Bước | Hành động |
|---|---|
| 1 | Nhận `payment.refund.approved {orderItemIds}` hoặc lệnh thủ công (lý do + ghi chú) |
| 2 | TX: `SELECT … FOR UPDATE` vé hợp lệ của item |
| 3a | ISSUED/LOCKED → REVOKED, lưu lý do và outbox `ticket.ticket.revoked`. Với refund, BKG quyết định tồn kho theo [WF16](../../07-workflows/wf16-order-cancellation-refund.md). Ngoài refund xem BR-TKT-027 |
| 3b | `CHECKED_IN` (race) → không đổi; outbox `ticket.ticket.revoke_skipped` → MOD-08 đưa vào đối soát |
| 3c | Đã `REVOKED/VOIDED` → bỏ qua (idempotent) |
| 4 | Thông báo chủ vé; WS `ticket.status_changed` |
| Failure | Lỗi ghi vé/outbox → rollback TX và retry. Khi chờ xác nhận hoàn, giữ tồn kho ngoài bán và đối soát theo item. Không chi nếu lượt quét đã thắng |

## WF-TKT-006 — Check-in offline và đồng bộ (Phase 2 mở rộng)

```mermaid
sequenceDiagram
    autonumber
    participant S as Staff device
    participant A as TKT API
    participant DB as PostgreSQL
    participant OP as Operator
    S->>A: GET offline-bundle (khi còn mạng)
    A-->>S: public keys, danh sách ticketRef hash, version, section, trạng thái, generatedAt
    Note over S: Mất mạng, cổng đã bật offline
    S->>S: xác minh chữ ký cục bộ, tra bundle, ghi local checkin
    Note over S: Có mạng lại
    S->>A: POST offline-sync danh sách lượt quét
    A->>DB: áp dụng theo scannedAt, lượt đầu ACCEPTED, lượt sau REJECTED_DUPLICATE_OFFLINE
    A-->>S: kết quả đồng bộ
    A-->>OP: alert nếu có duplicate
```

| Ràng buộc | Giá trị |
|---|---|
| Tuổi tối đa của bundle | 30 phút — quá hạn thiết bị khóa quét offline |
| Chu kỳ sync | 30 s khi có mạng |
| Rủi ro còn lại | Hai thiết bị offline cùng nhận một vé trong cửa sổ offline → cả hai người đã vào; hệ thống chỉ phát hiện và ghi nhận sau đồng bộ |

## WF-TKT-007 — Cổng và phân công Staff

| Bước | Hành động | DB / event |
|---|---|---|
| 1 | Organizer/Venue Manager đồng bộ cổng của suất từ danh mục `venue_gates` của địa điểm (MOD-02) (API-TKT-037) rồi cấu hình khu được phép, công suất (API-TKT-016); đồng bộ lại không xóa/đổi mã cổng đã có `checkins` (BR-TKT-047) | `gates` (`performance_id`, `venue_gate_id`) |
| 2 | Organizer phân công Staff cho suất (+ cổng) | `staff_assignments` ACTIVE; MOD-01 tạo role assignment STAFF scope PERFORMANCE, `expires_at` = end + 24 h (`identity.role.assigned`) |
| 3 | Thu hồi | assignment `REVOKED`; MOD-01 thu hồi role assignment; phiên quét đang mở bị từ chối ở lượt quét kế tiếp |
| 4 | Hết hạn | Job mỗi 5 phút chuyển `EXPIRED` |

## WF-TKT-008 — Xoay khóa ký QR

| Nhánh | Bước |
|---|---|
| Định kỳ (đề xuất 90 ngày) | 1. Tạo khóa mới `ACTIVE` trong secret store → 2. Khóa cũ `VERIFY_ONLY` 24 h → 3. Hết 24 h → `RETIRED` (từ chối) → 4. App tải token mới theo `kid` mới |
| Bị lộ (`compromised=true`) | 1. Khóa cũ `REVOKED` ngay → 2. Tăng `qr_version` mọi vé `ISSUED` của suất diễn chưa diễn ra (batch theo suất) → 3. Push thông báo khách mở lại app → 4. PDF cũ vô hiệu; alert các Super Admin khác |

## WF-TKT-009 — Tặng/chuyển nhượng có người nhận chấp nhận

> Thay WF-TKT-003. Hiện thực phần TKT của WF18 ([WF-GEN-018](../../07-workflows/wf18-ticket-gift.md)); chuyển nhượng có giá qua thị trường bán lại thuộc WF17 ([WF-GEN-017](../../07-workflows/wf17-ticket-transfer.md), MOD-10 điều phối, TKT khóa `LOCKED(RESALE)` và swap vé trong một transaction).

```mermaid
sequenceDiagram
    autonumber
    actor G as Người chuyển
    participant T as TKT
    participant ID as MOD-01 Identity
    participant P as MOD-08 PAY
    participant N as MOD-14 Notification
    actor R as Người nhận
    G->>T: POST transfers recipientEmail message (Idempotency-Key)
    T->>ID: tra người nhận đã xác thực, không khóa
    T->>T: kiểm tra chính sách MOD-10, quyền hạng vé MOD-02, cutoff, số lần
    opt Chính sách thu phí
        T->>P: holdTransferFee transferId
        P-->>T: HELD (wallet_holds)
    end
    T->>T: TX vé ISSUED sang LOCKED TRANSFER, INSERT ticket_transfers PENDING, outbox
    T-->>G: 202 PENDING
    T->>N: ticket.transfer.requested
    N-->>R: email và thông báo trong app
    alt Người nhận chấp nhận trước expires_at
        R->>T: POST accept (Idempotency-Key)
        T->>T: TX khóa vé, VOID vé cũ, INSERT vé mới cho người nhận, ownership TRANSFER, transfer ACCEPTED
        T->>P: captureTransferFee transferId (idempotent)
        T->>N: ticket.transfer.accepted, ticket.ticket.transferred
    else Từ chối, người chuyển hủy hoặc hết hạn
        T->>T: TX transfer DECLINED hoặc CANCELLED hoặc EXPIRED, vé LOCKED sang ISSUED
        T->>P: releaseTransferFee transferId (idempotent)
        T->>N: thông báo người chuyển
    end
```

| Mục | Nội dung |
|---|---|
| Events | `ticket.transfer.requested`, `ticket.ticket.locked`; `ticket.transfer.accepted`, `ticket.ticket.voided`, `ticket.ticket.issued`, `ticket.ticket.transferred`; nội bộ `ticket.transfer.declined`/`cancelled`/`expired` |
| Đồng thời | Accept/cancel/job hết hạn cùng dùng `UPDATE ticket_transfers … WHERE status='PENDING'` → đúng một trạng thái kết thúc (TC-TKT-074, TC-TKT-075) |
| Thu hồi khi đang chờ | `payment.refund.approved` / hủy suất → transfer `FAILED`, vé `LOCKED → REVOKED`, nhả phí giữ (EC-TKT-021) |
| Recovery | Crash sau giữ phí trước khi tạo transfer → đối soát MOD-08 nhả khoản giữ không có `ticket.transfer.requested` sau 15 phút; crash sau chấp nhận trước khi chốt → MOD-08 chốt khi nhận `ticket.transfer.accepted` |
| Thời điểm phí (D6) | Giữ phí khi tạo yêu cầu, chốt khi người nhận chấp nhận (khớp WF-GEN-018), nhả khi không thành — OD-TKT-10 đã đóng |

## WF-TKT-010 — Check-in mã thủ công và ngoại lệ có phê duyệt

```mermaid
flowchart TD
    A["Staff: QR không đọc được hoặc bị từ chối"] --> B{"Cách xử lý"}
    B -- "Nhập mã" --> C["POST checkins/manual confirm=false"]
    C --> D{"Mã đúng?"}
    D -- "Không" --> E["REJECTED_INVALID_CODE, đếm lần sai"]
    E --> F{"Sai 5 lần liên tiếp?"}
    F -- "Có" --> G["Khóa nhập mã 5 phút, anomaly MANUAL_ENTRY_FAILURES"]
    F -- "Không" --> C
    D -- "Có" --> H["Xem trước ghế và tên che, Staff đối chiếu"]
    H --> I["confirm=true: kiểm tra như quét QR, guard nguyên tử"]
    B -- "Ngoại lệ" --> J{"Lý do được phép và trong 10 phút?"}
    J -- "Không" --> K["422 TKT_EXCEPTION_NOT_ALLOWED"]
    J -- "Có" --> L["TX: checkin_exceptions PENDING_APPROVAL và approval_requests MOD-01"]
    L --> M{"Kết quả phê duyệt"}
    M -- "approved" --> N["Thực thi check-in nguyên tử, source EXCEPTION"]
    M -- "rejected hoặc hết hạn" --> O["ticket.checkin.rejected, WS checkin.exception_decided"]
    N --> P["WS checkin.exception_decided tới Staff"]
```

| Mục | Nội dung |
|---|---|
| Phê duyệt | Engine phê duyệt MOD-01 (`approval_requests`, subject `CHECKIN_EXCEPTION`); người duyệt là Organizer của sự kiện hoặc Operator, khác người yêu cầu (SOD) |
| Bất biến | Thực thi sau duyệt vẫn qua `UPDATE … WHERE status='ISSUED'` → INV-006 giữ (EC-TKT-023) |
| Đặc tả | WF19 ([WF-GEN-019](../../07-workflows/wf19-checkin.md)), WF20 ([WF-GEN-020](../../07-workflows/wf20-used-ticket-handling.md)) |

## WF-TKT-011 — Giám sát cổng quá tải và điều phối

| Bước | Hành động | DB / event |
|---|---|---|
| 1 | Job mỗi phút tính `acceptedPerMinute` (trượt 5 phút) và số vé chờ theo khu của từng cổng `ACTIVE` trong suất đang mở cửa | Đọc `checkins`, `tickets`, `gates` |
| 2 | Vượt ngưỡng BR-TKT-036 hoặc Staff báo cáo (API-TKT-042) → cảnh báo kèm cổng gợi ý (cổng `ACTIVE` có `utilization` thấp nhất) | WS `checkin.gate_load_alert`; nội bộ `ticket.gate.overloaded` |
| 3 | Organizer/Operator tạo điều phối (API-TKT-040): khu, cổng đích, thời hạn 5–120 phút | `gate_dispatches` `ACTIVE`; WS `checkin.dispatch_updated`; nếu `notifyAttendees` → yêu cầu MOD-14 gửi thông báo cho chủ vé các khu |
| 4 | Trong thời hạn: vé các khu điều phối được chấp nhận ở cổng đích; hướng dẫn vào cửa (API-TKT-027) hiển thị cổng đích | BR-TKT-037 |
| 5 | Hết `valid_until` → `EXPIRED`; hủy thủ công (API-TKT-041) hoặc cổng đích `INACTIVE` → `CANCELLED` | WS `checkin.dispatch_updated` |

## WF-TKT-012 — Vòng đời yêu cầu hỗ trợ / khiếu nại

```mermaid
sequenceDiagram
    autonumber
    actor C as Khách
    participant T as TKT Support
    participant H as Người xử lý
    participant TT as MOD-20 Timeline
    participant N as MOD-14 Notification
    participant J as Job SLA
    C->>T: POST support-cases category, links, attachments
    T->>T: kiểm tra sở hữu liên kết, chống trùng, định tuyến hàng đợi, SLA
    T->>N: support.case.created, xác nhận cho khách
    H->>T: nhận case, START
    H->>TT: xem timeline theo orderId (khiếu nại thanh toán)
    loop Trao đổi
        H->>T: tin PUBLIC hoặc ghi chú INTERNAL
        C->>T: trả lời, tệp đính kèm
    end
    opt Quá hạn phản hồi đầu
        J->>T: ESCALATED, escalation_level tăng
    end
    H->>T: RESOLVE resolutionCode, resolutionRefs
    T->>N: support.case.resolved
    C->>T: đánh giá 1 đến 5
    J->>T: CLOSED sau support.auto_close_days
```

| Mục | Nội dung |
|---|---|
| Định tuyến | BR-TKT-041: thanh toán/hoàn tiền → Accountant; check-in/vé trong cửa sổ check-in → Staff của suất; còn lại → Operator |
| Liên module | Hoàn tiền do Accountant thực hiện ở MOD-08 (API-PAY-008); cấp lại vé qua API-TKT-007 kèm `supportCaseId`; tra cứu giao dịch qua API-TTM-001 |
| Đặc tả | WF29 ([WF-GEN-029](../../07-workflows/wf29-transaction-trace-complaint.md)); chức năng dùng chung Customer Support (đặc tả §V.2) |

## WF-TKT-013 — Gửi email vé qua Notification Center

| Bước | Hành động |
|---|---|
| 1 | TKT commit vé và outbox `ticket.ticket.issued` (gộp theo `orderId`), `ticket.ticket.reissued` hoặc `ticket.ticket.transferred` |
| 2 | MOD-14 tiêu thụ event, gọi port đọc của TKT lấy dữ liệu template (ghế, suất, cổng khuyến nghị, link vé; PDF QR tĩnh nếu sự kiện cho phép — BR-TKT-008) |
| 3 | MOD-14 gửi tới email đã xác thực của chủ vé hiện tại; TKT không gửi email trực tiếp |
| 4 | `notification.delivery.failed` → TKT đánh dấu trạng thái email của vé; khách gửi lại qua API-TKT-026 (≤ 3 lần/giờ/vé — BR-TKT-030) |
| Ràng buộc | Không gửi tài liệu của vé `VOIDED`/`REVOKED`; mỗi đơn một email phát hành |

## Ánh xạ tới workflow tổng quát (WF-GEN)

| Đặc tả v2 | WF-GEN | Vai trò của TKT | WF nội bộ |
|---|---|---|---|
| WF13 | [WF-GEN-013](../../07-workflows/wf13-payment-ticket-issuance.md) | Phát hành vé sau `booking.order.paid`, email vé | WF-TKT-001, WF-TKT-013 |
| WF15 | [WF-GEN-015](../../07-workflows/wf15-paid-without-ticket.md) | Phát hành bù idempotent, cấp lại theo support case | WF-TKT-001, WF-TKT-004, WF-TKT-012 |
| WF16 | [WF-GEN-016](../../07-workflows/wf16-order-cancellation-refund.md) | Lối vào hoàn vé, thu hồi vé khi refund duyệt | WF-TKT-005 |
| WF17 | [WF-GEN-017](../../07-workflows/wf17-ticket-transfer.md) | Khóa `LOCKED(RESALE)`, swap vé (MOD-10 điều phối) | WF-TKT-009 (phần khóa/swap dùng chung) |
| WF18 | [WF-GEN-018](../../07-workflows/wf18-ticket-gift.md) | Tặng vé có người nhận chấp nhận | WF-TKT-009 |
| WF19 | [WF-GEN-019](../../07-workflows/wf19-checkin.md) | Quét QR, mã thủ công, ngoại lệ, quá tải cổng | WF-TKT-002, WF-TKT-006, WF-TKT-007, WF-TKT-010, WF-TKT-011 |
| WF20 | [WF-GEN-020](../../07-workflows/wf20-used-ticket-handling.md) | Từ chối vé đã dùng, lịch sử xác thực, quét bất thường | WF-TKT-002, WF-TKT-010 |
| WF23 | [WF-GEN-023](../../07-workflows/wf23-event-postpone-cancel.md) | Thu hồi vé khi suất hủy, giữ vé khi hoãn | WF-TKT-005 |
| WF26 | [WF-GEN-026](../../07-workflows/wf26-anomaly-detection.md) | Cung cấp `scan_anomalies` và `ticket.checkin.rejected` | WF-TKT-010, WF-TKT-011 |
| WF29 | [WF-GEN-029](../../07-workflows/wf29-transaction-trace-complaint.md) | Customer Support, khiếu nại thanh toán → Accountant | WF-TKT-012 |
| WF30 | [WF-GEN-030](../../07-workflows/wf30-post-event-analysis.md) | Dữ liệu check-in, tốc độ cổng, đánh giá hỗ trợ cho báo cáo (MOD-11) | WF-TKT-002, WF-TKT-011, WF-TKT-012 |

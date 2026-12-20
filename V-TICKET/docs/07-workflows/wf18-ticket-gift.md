# WF-GEN-018 — Tặng vé (đặc tả WF18)

> Chủ vé chuyển vé **miễn giá** cho người khác. Vé bị khóa `LOCKED` với `lock_reason = TRANSFER` ("vé đang chuyển nhượng" theo đặc tả §9.2) **cho tới khi người nhận chấp nhận**; khi chấp nhận, vé cũ `VOIDED` và vé mới `ISSUED` cho người nhận trong một transaction. Từ chối/hết hạn/người tặng hủy → vé mở khóa về `ISSUED`.
> Điều kiện tặng (cho phép, cutoff, số lần chuyển, loại vé bị cấm) do chính sách chuyển nhượng của MOD-10 quyết định qua `TransferPolicyService.evaluate` (quyết định D5; khóa cấu hình `transfer.*`). Tặng vé **miễn phí** (phí 0, quyết định D6); khi chính sách phí MOD-08 > 0 cho chuyển quyền sở hữu, phí được **giữ** trên ví lúc gửi yêu cầu, **chốt** khi người nhận chấp nhận, **nhả** khi không thành.
> Trạng thái: **⬜ Not Started (Planned)**.

## 1. Tổng quan

| Mục | Nội dung |
|---|---|
| ID | `WF-GEN-018` (= WF18) |
| Module | MOD-09 TKT (chính: khóa vé, `ticket_transfers`, phát hành vé mới, lịch sử chủ sở hữu — [WF-TKT-009](../06-modules/09-ticket-checkin/workflows.md)); MOD-10 RSL (chủ sở hữu chính sách chuyển nhượng `TransferPolicyService`: số lần chuyển tối đa, thời hạn, loại vé bị cấm, phát hiện đầu cơ — BR-RSL-036, 037); hỗ trợ: MOD-01 ACC (tra người nhận đã xác thực), MOD-02 EVT (quyền chuyển nhượng theo hạng vé), MOD-08 PAY (giữ/chốt/nhả phí qua `wallet_holds` nếu chính sách phí > 0), MOD-14 OPS (Notification Center, job hết hạn) |
| Actor | ROLE-02 CUSTOMER người tặng (chủ vé hiện tại); ROLE-02 CUSTOMER người nhận (tài khoản đã xác thực); ROLE-03 ORGANIZER (bật/tắt chuyển nhượng cho sự kiện); hệ thống: job hết hạn lời tặng |
| Trigger | Người tặng chọn "Tặng vé" trên SCR-TKT-003 |
| Input | `ticketId`, email hoặc username người nhận, lời nhắn (tùy chọn), header `Idempotency-Key` |
| Điều kiện trước | Vé `ISSUED` (không `LOCKED`, `CHECKED_IN`, `VOIDED`, `REVOKED`) thuộc người tặng (INV-007); `TransferPolicyService.evaluate(ticketId, GIFT, userId)` đạt: `transfer.enabled`, trước giờ diễn ≥ `transfer.cutoff_hours`, `transfer_count` của chuỗi vé < `transfer.max_count` (2), hạng vé cho phép chuyển (BR-RSL-037, BR-TKT-017, BR-TKT-033); không có refund đang mở cho item; người nhận ≠ người tặng và đã có tài khoản xác thực |
| Kết quả / điều kiện sau | Chấp nhận: vé cũ `LOCKED → VOIDED` (`void_reason = TRANSFER`), vé mới `ISSUED` thuộc người nhận, cùng `performance_seat_id`, QR mới; `ticket_ownerships` thêm dòng `TRANSFER` có `transfer_id`. Không chấp nhận: vé `LOCKED → ISSUED`, người tặng giữ vé. `performance_seats` **không đổi** (ghế `SOLD`) |
| Phase | Phase 2: MOD-09 cài đặt tối thiểu cùng interface `TransferPolicyService` với giá trị mặc định (BR-TKT-017; OD-RSL-9, quyết định D5). Phase 4: MOD-10 quản lý tập trung chính sách chuyển nhượng (FEAT-RSL-013, FEAT-RSL-015) |

## 2. Các bước chính

1. **Tạo lời tặng** (API-TKT-005, FEAT-TKT-010). TKT tra người nhận qua MOD-01: có tài khoản đã xác thực, không bị khóa → dùng `userId`; chưa có tài khoản → **không hỗ trợ**, người tặng được nhắc mời người nhận đăng ký trước (trả lỗi dạng chung `TKT_RECIPIENT_INVALID`, không tiết lộ email có tồn tại hay không). TKT gọi `TransferPolicyService.evaluate` (API-RSL-026).
2. **Giữ phí (chỉ khi phí > 0)** — PAY `holdTransferFee(transferId)` tạo `wallet_holds` (`purpose = TRANSFER_FEE`) trên ví người chuyển (BR-PAY-021, BR-TKT-018); tặng vé phí 0 → bỏ qua. Ví không đủ → từ chối ngay, vé không bị khóa.
3. **Khóa vé** trong một transaction TKT: `UPDATE tickets SET status='LOCKED', lock_reason='TRANSFER', lock_ref=:transferId WHERE id=:ticketId AND status='ISSUED' AND owner_user_id=:giver`; INSERT `ticket_transfers` `PENDING` (`fee_amount`, `expires_at` = min(now + `ticket.transfer_accept_hours` (24 h đề xuất), hạn chót chuyển nhượng) — BR-TKT-033); outbox `ticket.transfer.requested`, `ticket.ticket.locked`. Từ lúc này QR cũ bị từ chối tại cổng (`TKT_TICKET_LOCKED`) và vé không niêm yết bán lại được.
4. **Thông báo người nhận** qua Notification Center (email + in-app), link tới SCR-TKT-013 (`/me/tickets/transfers`); người tặng thấy vé ở mục "Vé đang chuyển nhượng" (SCR-TKT-001); WS `ticket.transfer_updated`.
5. **Người nhận chấp nhận** (API-TKT-030, đăng nhập, xác nhận) hoặc từ chối (API-TKT-031); người tặng có thể hủy (API-TKT-032).
6. **Chuyển chủ** trong một transaction TKT: `UPDATE ticket_transfers SET status='ACCEPTED' WHERE id=:transferId AND status='PENDING'`; kiểm tra vé vẫn `LOCKED` với `lock_ref = transferId` và lời tặng chưa hết hạn; vé cũ `LOCKED → VOIDED`; INSERT vé mới `ISSUED` (`owner_user_id` = người nhận, `origin_ticket_id`, `transfer_count + 1`, `qr_version` mới); INSERT `ticket_ownerships` (`TRANSFER`, `transfer_id`); outbox `ticket.transfer.accepted`, `ticket.ticket.voided`, `ticket.ticket.issued`, `ticket.ticket.transferred`. Sau commit, PAY `captureTransferFee(transferId)` chốt khoản giữ (idempotent; nếu gọi lỗi, PAY chốt khi tiêu thụ `ticket.transfer.accepted`).
7. **Hoàn tất:** thông báo hai bên; manifest offline của cổng nhận delta (vé cũ `VOIDED`, vé mới hợp lệ); người nhận thấy vé tại SCR-TKT-001.
8. **Không chấp nhận:** người nhận từ chối / người tặng hủy / job hết hạn → `ticket_transfers` `DECLINED`/`CANCELLED`/`EXPIRED` (cập nhật có điều kiện `WHERE status='PENDING'`), vé `LOCKED → ISSUED` (xóa `lock_reason`, `lock_ref`); PAY `releaseTransferFee(transferId)` nhả khoản giữ (nếu có) — không có tiền bị trừ.

## 3. Sơ đồ tuần tự

```mermaid
sequenceDiagram
    autonumber
    actor G as Người tặng
    participant TKT as MOD-09 TKT
    participant ACC as MOD-01 ACC
    participant NTF as MOD-14 Notification
    actor R as Người nhận
    participant PAY as MOD-08 PAY
    participant JOB as MOD-14 Job
    G->>TKT: POST transfers, Idempotency-Key, ticketId, recipientEmail
    TKT->>ACC: Tra người nhận đã xác thực
    ACC-->>TKT: userId
    TKT->>TKT: TransferPolicyService.evaluate GIFT
    opt Phí lớn hơn 0
        TKT->>PAY: holdTransferFee transferId
        PAY-->>TKT: HELD, wallet_holds
    end
    TKT->>TKT: TX vé ISSUED sang LOCKED TRANSFER, ticket_transfers PENDING, outbox
    TKT->>NTF: ticket.transfer.requested
    NTF-->>R: Email và thông báo nhận vé
    alt Người nhận chấp nhận trước hạn
        R->>TKT: POST accept transferId
        TKT->>TKT: TX transfer ACCEPTED, vé cũ VOIDED, vé mới ISSUED cho người nhận, ownership TRANSFER
        opt Có phí đang giữ
            TKT->>PAY: captureTransferFee transferId
        end
        TKT->>NTF: ticket.transfer.accepted, ticket.ticket.transferred
        NTF-->>G: Vé đã được chuyển
        NTF-->>R: Vé mới đã sẵn sàng
    else Từ chối, người tặng hủy hoặc hết hạn
        JOB->>TKT: Lời tặng hết hạn, hoặc người nhận từ chối, người tặng hủy
        TKT->>TKT: TX transfer DECLINED, CANCELLED hoặc EXPIRED, vé LOCKED về ISSUED
        opt Có phí đang giữ
            TKT->>PAY: releaseTransferFee transferId
        end
        NTF-->>G: Lời tặng không thành công, vé vẫn của bạn
    end
```

## 4. Sơ đồ quyết định

```mermaid
flowchart TD
    A["Người tặng tạo lời tặng"] --> B{"Vé ISSUED, đúng chủ, sự kiện cho phép?"}
    B -->|"Vé LOCKED"| B1["409 TKT_TICKET_LOCKED"]
    B -->|"Đã check-in hoặc không hiệu lực"| B2["409 TKT_TICKET_NOT_ACTIVE"]
    B -->|"Sự kiện tắt chuyển nhượng"| B3["422 TKT_TRANSFER_DISABLED"]
    B -->|"Có"| C{"TransferPolicyService: trước cutoff, dưới giới hạn số lần?"}
    C -->|"Quá cutoff"| C1["422 TKT_TRANSFER_CUTOFF_PASSED"]
    C -->|"Quá số lần"| C2["422 TKT_TRANSFER_LIMIT_EXCEEDED"]
    C -->|"Đạt"| F{"Phí lớn hơn 0?"}
    F -->|"Có"| G{"Giữ phí trên ví thành công?"}
    G -->|"Không"| G1["Từ chối, vé không bị khóa"]
    G -->|"Có"| D["Vé LOCKED TRANSFER, ticket_transfers PENDING"]
    F -->|"Không, tặng miễn phí"| D
    D --> E{"Phản hồi"}
    E -->|"Chấp nhận"| H["Vé cũ VOIDED, vé mới ISSUED cho người nhận, chốt phí giữ"]
    E -->|"Từ chối"| I["Vé về ISSUED cho người tặng, nhả phí giữ"]
    E -->|"Người tặng hủy"| I
    E -->|"Hết hạn"| I
    E -->|"Suất diễn bị hủy"| J["Lời tặng hủy, vé xử lý theo WF-GEN-023"]
```

## 5. Nhánh xử lý

| Nhánh | Điều kiện | Xử lý |
|---|---|---|
| Success | Người nhận chấp nhận trước hạn | Vé mới thuộc người nhận; người tặng không còn thấy vé (chỉ trong lịch sử) |
| Alternative — người nhận chưa có tài khoản | Email chưa đăng ký | Không tạo lời tặng; người tặng mời người nhận đăng ký ([WF-GEN-001](wf01-account-registration.md)) rồi gửi lại (FEAT-TKT-010 A4) |
| Alternative — tặng nhiều vé | Nhiều vé cùng đơn | Mỗi vé một lời tặng độc lập (đơn giản hóa chấp nhận/từ chối từng phần) |
| Failure — thiếu phí (chỉ khi phí > 0) | Ví người chuyển không đủ để giữ phí (`PAY_INSUFFICIENT_FUNDS`) | Không tạo yêu cầu; vé giữ `ISSUED` |
| Failure — transaction chấp nhận lỗi | Lỗi DB | ROLLBACK; transfer vẫn `PENDING`, phí vẫn ở trạng thái giữ (chưa chốt), người nhận có thể thử lại tới `expires_at` |
| Cancellation | Người tặng hủy trước khi người nhận chấp nhận | Vé `LOCKED → ISSUED`; nếu người nhận chấp nhận cùng lúc → điều kiện `lock_ref` + trạng thái lời tặng quyết định đúng một kết quả |
| Cancellation — sự kiện / hoàn tiền | `catalog.performance.cancelled` hoặc `payment.refund.approved` | Transfer `FAILED`, vé `LOCKED → REVOKED`, nhả phí giữ; hoàn tiền cho **người tặng** (chủ hiện tại) |
| Expiry | `expires_at` hoặc cutoff trước giờ diễn | Job MOD-14 mở khóa vé; thông báo hai bên |
| Recovery — sự cố ghế | MOD-12 cần khóa vé (`RECOVERY`) | Lời tặng hủy, `lock_reason` chuyển `RECOVERY`; offer phục hồi gửi cho **người tặng** (chủ hiện tại) |
| Hoàn tiền khi đang tặng | Người tặng yêu cầu hoàn | Bị chặn vì vé `LOCKED`; phải hủy lời tặng trước ([WF-GEN-016](wf16-order-cancellation-refund.md)) |

## 6. Thay đổi dữ liệu

| Bảng (module sở hữu) | Thay đổi |
|---|---|
| `tickets` (TKT) | Vé cũ `ISSUED → LOCKED` (`lock_reason = TRANSFER`, `lock_ref = transferId`); chấp nhận: `LOCKED → VOIDED`; không chấp nhận: `LOCKED → ISSUED`. Vé mới INSERT `ISSUED` (`origin_ticket_id`, `transfer_count + 1`) |
| `ticket_ownerships` (TKT) | INSERT dòng `TRANSFER` với `transfer_id` UNIQUE |
| `ticket_transfers` (TKT) | INSERT `PENDING` → `ACCEPTED` / `DECLINED` / `CANCELLED` / `EXPIRED` / `FAILED`; `fee_amount` (0 với tặng vé), `new_ticket_id` |
| `wallet_holds` (PAY) | Chỉ khi phí > 0: khoản giữ `TRANSFER_FEE` tạo khi gửi yêu cầu → chốt khi chấp nhận / nhả khi không thành |
| `journal_entries`, `ledger_postings`, `wallets` (PAY) | Khi chốt phí (Nợ ví người chuyển / Có doanh thu phí chuyển nhượng) |
| `performance_seats` (BKG) | Không đổi |
| `notifications`, `notification_deliveries` (OPS); `outbox_messages`, `domain_events`, `audit_logs` | Append |

## 7. Domain events

| Event | Publisher | Consumer |
|---|---|---|
| `ticket.transfer.requested` | TKT | Notification Center, MOD-10 (giám sát đầu cơ), MOD-20 |
| `ticket.ticket.locked` | TKT | Staff Portal (manifest), MOD-20 |
| `ticket.transfer.accepted` | TKT | Notification Center, MOD-08 (chốt phí giữ nếu chưa chốt), MOD-20 |
| `ticket.transfer.declined` / `cancelled` / `expired` (nội bộ MOD-09) | TKT | Notification Center, MOD-08 (nhả phí giữ) |
| `ticket.ticket.voided`, `ticket.ticket.issued`, `ticket.ticket.transferred` | TKT | Notification Center, Staff Portal (delta manifest), MOD-11 |
| `catalog.performance.cancelled`, `recovery.incident.reported` | EVT, RCV | TKT (hủy lời tặng) |

WS (không phải domain event): `ticket.transfer_updated` tới người tặng và người nhận.

## 8. Điểm idempotency

- Tạo lời tặng: `Idempotency-Key`; một vé chỉ có tối đa một lời tặng đang chờ (điều kiện `status='ISSUED'` khi khóa).
- Chấp nhận: theo `transferId`; `ticket_ownerships.transfer_id` UNIQUE chặn phát hành vé mới lần hai.
- Phí: `holdTransferFee`/`captureTransferFee`/`releaseTransferFee` idempotent theo `transferId`; đối soát MOD-08 nhả khoản giữ không có `ticket.transfer.requested` sau 15 phút; chốt khi nhận `ticket.transfer.accepted` nếu lời gọi chốt bị lỡ.

## 9. Xử lý lỗi và bù trừ

- Lỗi giữa void vé cũ và tạo vé mới không thể xảy ra (cùng transaction) → INV-002, INV-007 luôn đúng.
- Không cần hoàn phí: phí chỉ được **chốt** sau khi chuyển chủ thành công; mọi nhánh thất bại chỉ nhả khoản giữ (quyết định D6).
- Check-in đồng thời với chấp nhận: vé `LOCKED` bị từ chối tại cổng (BR-TKT-028), nên không có race giữa check-in và chuyển chủ.

## 10. Invariant và business rule

- **INV-007** đúng một chủ hiện tại; **INV-002** đúng một vé hợp lệ cho ghế `SOLD`; **INV-006** vé `LOCKED`/`VOIDED` không check-in được.
- BR-TKT-003, 015, 017, 018, 028, 033; BR-PAY-021; BR-RSL-036, BR-RSL-037 (chính sách chuyển nhượng MOD-10 — đặc tả §10.4).
- Quyết định áp dụng: D5 (MOD-10 sở hữu `TransferPolicyService`, MOD-09 cài đặt tối thiểu ở Phase 2), D6 (phí giữ khi gửi, chốt khi chấp nhận, nhả khi không thành; tặng vé phí 0). WF-TKT-003 (chuyển ngay, không chấp nhận) đã Deprecated, thay bằng WF-TKT-009.

## 11. Liên kết

| Loại | ID |
|---|---|
| Workflow nội bộ | WF-TKT-009 (thay WF-TKT-003 — Deprecated), WF-TKT-004, WF-PAY-009, WF-RSL-005 |
| Feature | FEAT-TKT-004 (quản lý chủ sở hữu), FEAT-TKT-010 (tặng/chuyển quyền sở hữu có chấp nhận), FEAT-TKT-002 (QR); FEAT-PAY-009 (phí chuyển nhượng), FEAT-PAY-014 (số dư khả dụng/đang giữ); FEAT-RSL-013, FEAT-RSL-015 (chính sách chuyển nhượng) |
| API | API-TKT-001, 002, 005, 009, 029, 030, 031, 032; API-RSL-026; API-PAY-019, API-PAY-021, API-PAY-037 |
| Màn hình | SCR-TKT-001, SCR-TKT-002, SCR-TKT-003 (chuyển vé), SCR-TKT-013 (yêu cầu chuyển nhượng đến/đi) |
| Permission | PERM-TKT-006 `ticket.transfer.own`, PERM-TKT-021 `ticket.transfer.respond.own`, PERM-TKT-001 `ticket.read.own`, PERM-TKT-010 `ticket_ownership.read` |

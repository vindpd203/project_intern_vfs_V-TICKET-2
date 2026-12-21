# State Machines — MOD-09 Ticket Issuance & Check-in (TKT)

> Trạng thái `tickets` theo **nguồn chuẩn** [domain-model.md](../../08-system-design/domain-model.md) §3.9. Trạng thái `staff_assignments`, `gates`, `ticket_signing_keys`, `ticket_transfers`, `checkin_exceptions`, `gate_dispatches`, `scan_anomalies`, `support_cases` là đề xuất của module.
> `checkins` là log append-only (không có state machine): mỗi dòng có `action` (`VERIFY`/`CHECKIN`) và `result`.

## 1. Ticket (`tickets`)

```mermaid
stateDiagram-v2
    [*] --> ISSUED
    ISSUED --> CHECKED_IN
    ISSUED --> LOCKED
    LOCKED --> ISSUED
    ISSUED --> VOIDED
    LOCKED --> VOIDED
    ISSUED --> REVOKED
    LOCKED --> REVOKED
    CHECKED_IN --> [*]
    VOIDED --> [*]
    REVOKED --> [*]
```

| Trạng thái | Ý nghĩa | Vé hợp lệ (INV-002)? | Quét được? |
|---|---|---|---|
| `ISSUED` | Vé đang hiệu lực | Có | Có |
| `LOCKED` | `lock_reason`: `TRANSFER` — chờ người nhận chấp nhận tặng/chuyển nhượng (FEAT-TKT-010); `RESALE` — đang niêm yết bán lại (MOD-10, Phase 4); `RECOVERY` — chờ phương án phục hồi (MOD-12). `TRANSFER`/`RESALE` = "vé đang chuyển nhượng" của đặc tả v2 | Có | Không (`LOCKED`) |
| `CHECKED_IN` | Đã vào cửa | Có | Không (`ALREADY_CHECKED_IN`) |
| `VOIDED` | Bị thay thế bởi vé mới (chuyển nhượng, bán lại, cấp lại) | Không | Không (`VOIDED`) |
| `REVOKED` | Bị thu hồi, không có vé thay thế (hoàn tiền, hủy suất, gian lận) | Không | Không (`REVOKED`) |

| Từ | Sang | Actor / Trigger | Guard | Side effects |
|---|---|---|---|---|
| (khởi tạo) | `ISSUED` | Consumer `booking.order.paid`; vé mới khi chuyển/cấp lại/bán lại | Không có vé hợp lệ khác cho ghế/item | Ownership mở; `ticket.ticket.issued` |
| `ISSUED` | `CHECKED_IN` | Staff (API-TKT-012) | Assignment, cửa sổ, `qr_version`, `UPDATE … WHERE status='ISSUED'` | `checkins` ACCEPTED; `ticket.ticket.checked_in` |
| `ISSUED` | `LOCKED` | Customer gửi yêu cầu chuyển nhượng (`TRANSFER`); MOD-10 (niêm yết, `RESALE`); MOD-12 (chờ phương án, `RECOVERY`) | Vé chưa check-in; trước giờ diễn; với `TRANSFER`: BR-TKT-033, phí đã thu | `lock_reason`, `lock_ref`; `ticket.ticket.locked`; với `TRANSFER` thêm `ticket.transfer.requested` |
| `LOCKED` | `ISSUED` | Người nhận từ chối / người chuyển hủy / hết hạn chấp nhận (`TRANSFER`); MOD-10 hủy/hết hạn niêm yết; MOD-12 khách giữ ghế cũ | `lock_reason` khớp luồng mở khóa | Event `ticket.ticket.unlocked` (module-internal); `TRANSFER`: nhả phí giữ |
| `ISSUED`/`LOCKED` | `VOIDED` | Người nhận chấp nhận chuyển nhượng (`LOCKED(TRANSFER)` → `VOIDED`), bán lại thành công, cấp lại (thêm `ticket.ticket.reissued`) | Vé thay thế được INSERT trong **cùng** TX | `void_reason`, `replaced_by`; `ticket.ticket.voided` |
| `ISSUED`/`LOCKED` | `REVOKED` | `payment.refund.approved`, Operator/Organizer/Admin (gian lận, tranh chấp) | Lý do bắt buộc; với refund không tự nhả tồn kho, xem WF16 | `ticket.ticket.revoked` |

| Chuyển không hợp lệ | Lý do |
|---|---|
| `CHECKED_IN → *` | Không hủy check-in, không hoàn/chuyển vé đã dùng (INV-006) |
| `VOIDED/REVOKED → *` | Trạng thái kết thúc; muốn khôi phục phải phát hành vé mới qua luồng hợp lệ |
| `LOCKED → CHECKED_IN` | Vé đang niêm yết/chờ phục hồi không vào cửa (BR-TKT-028) |
| `ISSUED → VOIDED` không có vé thay thế | Vi phạm định nghĩa `VOIDED` (domain-model §3.9) |

Recovery: consumer lỗi giữa chừng → TX rollback, event được giao lại; kiểm tra INV-002 định kỳ (job đối chiếu `performance_seats SOLD` ↔ vé hợp lệ) báo alert nếu lệch.

## 2. Staff assignment (`staff_assignments`) — đề xuất

```mermaid
stateDiagram-v2
    [*] --> ACTIVE
    ACTIVE --> REVOKED
    ACTIVE --> EXPIRED
    REVOKED --> [*]
    EXPIRED --> [*]
```

| Từ | Sang | Actor | Guard / Side effects |
|---|---|---|---|
| (khởi tạo) | `ACTIVE` | Organizer | Staff là thành viên tổ chức; tạo role assignment STAFF (MOD-01) |
| `ACTIVE` | `REVOKED` | Organizer | Thu hồi role assignment; lượt quét kế tiếp bị 403 |
| `ACTIVE` | `EXPIRED` | Job | `now > performance.ends_at + 24 h` |

## 3. Gate (`gates`) — đề xuất

| Trạng thái | Chuyển | Ghi chú |
|---|---|---|
| (khởi tạo) → `ACTIVE` | Đồng bộ từ `venue_gates` theo suất (API-TKT-037) | Mỗi suất một bộ cổng (BR-TKT-047) |
| `ACTIVE` ↔ `INACTIVE` | Organizer/Venue Manager | Cổng `INACTIVE` → quét trả `WRONG_GATE`; không xóa cổng đã có `checkins`; điều phối `ACTIVE` tới cổng này bị `CANCELLED` |
| Quá tải | Chỉ báo tính toán (BR-TKT-036) | Không phải trạng thái lưu; ghi nhận bằng event `ticket.gate.overloaded` (module-internal) |
| `offline_enabled` (cờ, Phase 2 mở rộng) | Operator bật/tắt | Không phải trạng thái vòng đời |

## 4. Signing key (`ticket_signing_keys`) — đề xuất

```mermaid
stateDiagram-v2
    [*] --> ACTIVE
    ACTIVE --> VERIFY_ONLY
    VERIFY_ONLY --> RETIRED
    ACTIVE --> REVOKED
    VERIFY_ONLY --> REVOKED
    RETIRED --> [*]
    REVOKED --> [*]
```

| Trạng thái | Ký token mới | Xác minh token |
|---|---|---|
| `ACTIVE` (đúng một khóa) | Có | Có |
| `VERIFY_ONLY` (24 h sau xoay) | Không | Có |
| `RETIRED` | Không | Không |
| `REVOKED` (bị lộ) | Không | Không — kèm tăng `qr_version` |

## 5. Ticket transfer (`ticket_transfers`) — đề xuất (FEAT-TKT-010)

```mermaid
stateDiagram-v2
    [*] --> PENDING
    PENDING --> ACCEPTED
    PENDING --> DECLINED
    PENDING --> CANCELLED
    PENDING --> EXPIRED
    PENDING --> FAILED
    ACCEPTED --> [*]
    DECLINED --> [*]
    CANCELLED --> [*]
    EXPIRED --> [*]
    FAILED --> [*]
```

| Từ | Sang | Actor / Trigger | Guard | Side effects |
|---|---|---|---|---|
| (khởi tạo) | `PENDING` | Người chuyển (API-TKT-005) | BR-TKT-033; phí đã thu; vé `ISSUED` → `LOCKED(TRANSFER)` cùng TX | `ticket.transfer.requested`; thông báo người nhận |
| `PENDING` | `ACCEPTED` | Người nhận (API-TKT-030) | `now < expires_at`; người nhận không bị khóa; vé còn `LOCKED(TRANSFER)` | Vé cũ `VOIDED`, vé mới `ISSUED`; `ticket.transfer.accepted`, `ticket.ticket.transferred` |
| `PENDING` | `DECLINED` | Người nhận (API-TKT-031) | — | Vé `ISSUED`; nhả phí giữ; thông báo người chuyển |
| `PENDING` | `CANCELLED` | Người chuyển (API-TKT-032); `identity.user.locked` của một bên | — | Như trên |
| `PENDING` | `EXPIRED` | Job mỗi phút | `now ≥ expires_at` | Như trên |
| `PENDING` | `FAILED` | Consumer `payment.refund.approved` / hủy suất | Vé bị thu hồi khi đang chờ | Vé `LOCKED → REVOKED` (FEAT-TKT-008); nhả phí chuyển nhượng đang giữ |

Chuyển không hợp lệ: mọi chuyển từ trạng thái kết thúc; `ACCEPTED` sau `expires_at` (409 `TKT_TRANSFER_NOT_PENDING`).

## 6. Check-in exception (`checkin_exceptions`) — đề xuất (FEAT-TKT-019)

```mermaid
stateDiagram-v2
    [*] --> PENDING_APPROVAL
    PENDING_APPROVAL --> APPROVED
    PENDING_APPROVAL --> REJECTED
    PENDING_APPROVAL --> EXPIRED
    APPROVED --> [*]
    REJECTED --> [*]
    EXPIRED --> [*]
```

| Từ | Sang | Trigger | Guard / Side effects |
|---|---|---|---|
| (khởi tạo) | `PENDING_APPROVAL` | Staff (API-TKT-034) | BR-TKT-035; tạo `approval_requests` ở MOD-01 cùng TX |
| `PENDING_APPROVAL` | `APPROVED` | `identity.approval.approved` | Thực thi check-in nguyên tử; ghi `execution_result` (có thể là `REJECTED_ALREADY_CHECKED_IN` — EC-TKT-023); WS `checkin.exception_decided` |
| `PENDING_APPROVAL` | `REJECTED` | `identity.approval.rejected` | `ticket.checkin.rejected`; WS tới Staff |
| `PENDING_APPROVAL` | `EXPIRED` | Job | `now ≥ expires_at`; hủy approval request ở MOD-01; `ticket.checkin.rejected` |

## 7. Gate dispatch (`gate_dispatches`) — đề xuất (FEAT-TKT-020)

```mermaid
stateDiagram-v2
    [*] --> ACTIVE
    ACTIVE --> EXPIRED
    ACTIVE --> CANCELLED
    EXPIRED --> [*]
    CANCELLED --> [*]
```

| Từ | Sang | Trigger | Ghi chú |
|---|---|---|---|
| (khởi tạo) | `ACTIVE` | Organizer/Operator (API-TKT-040) | BR-TKT-037 |
| `ACTIVE` | `EXPIRED` | Job | `now ≥ valid_until` |
| `ACTIVE` | `CANCELLED` | Organizer/Operator (API-TKT-041); cổng đích chuyển `INACTIVE` | Banner Staff và hướng dẫn khách cập nhật |

## 8. Scan anomaly (`scan_anomalies`) — đề xuất (FEAT-TKT-021)

`OPEN` → `ACKNOWLEDGED` → `RESOLVED` | `DISMISSED`; `OPEN` → `DISMISSED` (báo động giả). Lần phát hiện lặp khi `OPEN` chỉ tăng `occurrences`. Actor: Organizer/Operator/Admin theo PERM-TKT-026; ghi chú bắt buộc khi `RESOLVED`/`DISMISSED`.

## 9. Support case (`support_cases`) — đề xuất (FEAT-TKT-022..027)

```mermaid
stateDiagram-v2
    [*] --> NEW
    NEW --> ASSIGNED
    NEW --> CANCELLED
    ASSIGNED --> IN_PROGRESS
    ASSIGNED --> CANCELLED
    IN_PROGRESS --> WAITING_CUSTOMER
    WAITING_CUSTOMER --> IN_PROGRESS
    IN_PROGRESS --> ESCALATED
    WAITING_CUSTOMER --> ESCALATED
    ASSIGNED --> ESCALATED
    ESCALATED --> ASSIGNED
    IN_PROGRESS --> RESOLVED
    WAITING_CUSTOMER --> RESOLVED
    RESOLVED --> IN_PROGRESS
    RESOLVED --> CLOSED
    CLOSED --> [*]
    CANCELLED --> [*]
```

| Từ | Sang | Actor / Trigger | Guard | Side effects |
|---|---|---|---|---|
| (khởi tạo) | `NEW` | Customer; Staff tạo hộ | BR-TKT-040 | Định tuyến `queue` (BR-TKT-041); `support.case.created` |
| `NEW` | `ASSIGNED` | Tự nhận / Operator gán | Người xử lý có PERM-TKT-029 trong scope | Thông báo |
| `NEW`/`ASSIGNED` | `CANCELLED` | Khách rút yêu cầu | Chưa có phản hồi của người xử lý | — |
| `ASSIGNED` | `IN_PROGRESS` | Người xử lý phản hồi đầu tiên | — | `first_responded_at` |
| `IN_PROGRESS` | `WAITING_CUSTOMER` | Người xử lý | — | Thông báo khách |
| `WAITING_CUSTOMER` | `IN_PROGRESS` | Khách gửi tin | — | — |
| `ASSIGNED`/`IN_PROGRESS`/`WAITING_CUSTOMER` | `ESCALATED` | Người xử lý (lý do) / job SLA | `escalation_level < 3` | `escalation_level` +1; `support.case.escalated` (module-internal) |
| `ESCALATED` | `ASSIGNED` | Người xử lý cấp trên nhận | — | — |
| `IN_PROGRESS`/`WAITING_CUSTOMER` | `RESOLVED` | Người xử lý | `resolution_code` bắt buộc | `support.case.resolved`; mời đánh giá |
| `RESOLVED` | `IN_PROGRESS` | Khách mở lại | ≤ `support.auto_close_days` sau `resolved_at` | Giữ người xử lý cũ |
| `RESOLVED` | `CLOSED` | Job | Hết `support.auto_close_days` | `closed_at` |

Chuyển không hợp lệ: `CLOSED`/`CANCELLED` → bất kỳ (mở lại sau hạn = case mới có `reopened_from_case_id`); `NEW → RESOLVED` (phải có người xử lý); khách đặt `RESOLVED`. Đánh giá không đổi trạng thái (chỉ khi `RESOLVED` hoặc `CLOSED` trong thời hạn, một lần).

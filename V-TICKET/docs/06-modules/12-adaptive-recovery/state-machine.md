# State Machines — MOD-12 Adaptive Recovery Engine (RCV)

> Trạng thái chuẩn: [domain-model.md §3.12](../../08-system-design/domain-model.md). Ba aggregate có **vòng đời độc lập**: Incident, Recovery Plan, Recovery Offer.
> Mọi chuyển trạng thái: cập nhật có điều kiện `WHERE status = :from AND version = :v`, tăng `version`, ghi `audit_logs`, phát event qua Outbox trong cùng transaction.

## 1. Incident (`incidents`)

- Khởi tạo: `REPORTED`. Kết thúc: `CLOSED`, `DISMISSED`.

```mermaid
stateDiagram-v2
    [*] --> REPORTED
    REPORTED --> ASSESSING: confirm
    REPORTED --> DISMISSED: dismiss
    ASSESSING --> DISMISSED: dismiss
    ASSESSING --> PLANNING: plan created
    PLANNING --> RESOLVING: plan executed
    RESOLVING --> RESOLVED: all bookings resolved
    RESOLVED --> CLOSED: report generated and close
    ASSESSING --> RESOLVED: no impact
    PLANNING --> RESOLVED: performance cancelled
    CLOSED --> [*]
    DISMISSED --> [*]
```

| Từ | Đến | Actor | Guard | Side effects |
|---|---|---|---|---|
| — | `REPORTED` | OP, OR, VM, ST; System (đặc tả v2: `venue.seat_map_version.change_requested`, `payment.payment.orphaned`, `catalog.*.cancelled/postponed`) | BR-RCV-003, BR-RCV-004, BR-RCV-026; incident hệ thống idempotent theo (`source`,`source_ref`) | `recovery.incident.reported`, activity `STATUS_CHANGED`, thông báo Operator qua MOD-14 |
| `REPORTED` | `ASSESSING` | OP; System (incident hệ thống không cần xác nhận tay) | PERM-RCV-003 | Phong tỏa BKG/TKT theo hồ sơ loại (BR-RCV-002, BR-RCV-026 — loại không phong tỏa thì bỏ bước này), chạy assessment, thông báo sự cố cho khách (BR-RCV-040), `recovery.incident.confirmed` |
| `REPORTED`, `ASSESSING` | `DISMISSED` | OP; System (`SEAT_MAP_CHANGE` khi change request bị từ chối — `identity.approval.rejected`, EC-RCV-025) | Chưa có plan `PENDING_APPROVAL` trở đi; lý do bắt buộc | Gỡ phong tỏa (`BLOCKED → SOLD`/`AVAILABLE`, domain-model §3.4), supersede plan nháp, `recovery.incident.dismissed` |
| `ASSESSING` | `PLANNING` | System | Plan đầu tiên tạo thành công | — |
| `ASSESSING` | `RESOLVED` | OP; System | Assessment `NO_IMPACT` (không ghế SOLD/booking bị ảnh hưởng); hoặc `PAID_NO_TICKET` được phát hành vé gốc ngay (BR-RCV-036) | `recovery.incident.resolved` (đã có trong domain-model §3.12) |
| `PLANNING` | `RESOLVED` | System | Suất diễn bị hủy khi đang lập phương án; lô hoàn tiền MOD-08 hoàn tất (BR-RCV-035) | Supersede plan, liên kết lô hoàn tiền (đã có trong domain-model §3.12) |
| `PLANNING` | `RESOLVING` | System | Plan `EXECUTING` | — |
| `RESOLVING` | `RESOLVED` | System | Mọi affected booking ở trạng thái kết thúc (`REISSUED/REFUNDED/NO_ACTION/KEPT/FULFILLED/CORRECTED`); lô hoàn tiền liên kết (nếu có) đã `payment.refund_batch.completed` | `recovery.incident.resolved` |
| `RESOLVED` | `CLOSED` | OP | Báo cáo đã sinh (BR-RCV-023); với `SEAT_DAMAGE` đã bàn giao bảo trì (BR-RCV-030) | `recovery.incident.closed` (canonical, đặc tả v2) |

Chuyển không hợp lệ (trả `409 RCV_INCIDENT_INVALID_STATE`): `PLANNING → DISMISSED`, `RESOLVING → PLANNING`, `CLOSED → *`, `DISMISSED → *`, `REPORTED → PLANNING`.

~~Quyết định mở: `ASSESSING → RESOLVED` và `PLANNING → RESOLVED` chưa có trong domain-model §3.12~~ — **đã giải quyết**: domain-model §3.12 đã bổ sung cả hai chuyển đổi và việc hoàn tác `BLOCKED → SOLD` khi `DISMISSED`.

Thuộc tính không đổi trạng thái (đặc tả v2): phân loại lại/đổi mức độ (khóa từ khi plan `PENDING_APPROVAL`, BR-RCV-026/027), phân công (BR-RCV-028), `sales_pause_state` `NONE → REQUESTED → PAUSED → RESUMED` (BR-RCV-029) — mỗi thay đổi ghi `incident_activities`.

Recovery: nếu phong tỏa lỗi giữa chừng, incident vẫn `REPORTED`; lệnh confirm lặp lại idempotent (BKG/TKT nhận khóa `rcv-incident-{id}-contain`).

## 2. Recovery Plan (`recovery_plans`)

- Khởi tạo: `DRAFT`. Kết thúc: `COMPLETED`, `REJECTED`, `FAILED`, `SUPERSEDED`.

```mermaid
stateDiagram-v2
    [*] --> DRAFT
    DRAFT --> SIMULATED: dry-run ok
    SIMULATED --> DRAFT: inventory changed
    SIMULATED --> PENDING_APPROVAL: submit
    PENDING_APPROVAL --> APPROVED: identity.approval.approved
    PENDING_APPROVAL --> REJECTED: identity.approval.rejected
    APPROVED --> EXECUTING: execute
    EXECUTING --> COMPLETED: all offers terminal and resolved
    EXECUTING --> FAILED: unrecoverable error
    DRAFT --> SUPERSEDED: new plan
    SIMULATED --> SUPERSEDED: new plan
    PENDING_APPROVAL --> SUPERSEDED: new plan
    APPROVED --> SUPERSEDED: new plan
    COMPLETED --> [*]
    REJECTED --> [*]
    FAILED --> [*]
    SUPERSEDED --> [*]
```

| Từ | Đến | Actor | Guard | Side effects |
|---|---|---|---|---|
| — | `DRAFT` | OP | BR-RCV-013 (không có plan non-terminal khác) | Lưu options |
| `DRAFT` | `SIMULATED` | OP | Dry-run khả thi | Lưu `inventory_version_hash`, `simulation_run_id`; `recovery.plan.simulated` |
| `SIMULATED` | `DRAFT` | System | Hash tồn kho đổi hoặc dry-run > 30 phút | Xóa đánh dấu dry-run |
| `DRAFT` | `SIMULATED` (Phase 4) | OP | Dry-run nội bộ khả thi (`dry_run_engine=INTERNAL`); Phase 5 dùng MOD-19 (`TWIN`) | Như trên, không có `simulation_run_id` |
| `SIMULATED` | `PENDING_APPROVAL` | OP | BR-RCV-011; hold RECOVERY tạo đủ (ghế `AVAILABLE → RECOVERY_HOLD`) | Tạo approval request MOD-01 (`RECOVERY_PLAN`, kèm `REFUND_BATCH` nếu có), `recovery.plan.submitted` |
| `PENDING_APPROVAL` | `APPROVED` | System (nhận `identity.approval.approved` — người quyết định: OR, + AC khi vượt ngưỡng) | Mọi request liên quan đã duyệt; SOD-02 do engine MOD-01 kiểm tra (`excludedApproverIds`) | Lưu `approved_envelope`; `recovery.plan.approved` |
| `PENDING_APPROVAL` | `REJECTED` | System (nhận `identity.approval.rejected`) | Lý do bắt buộc (MOD-01) | Release hold RECOVERY (`RECOVERY_HOLD → AVAILABLE`); `recovery.plan.rejected` |
| `APPROVED` | `EXECUTING` | OP | Không phải người duyệt | Tạo offer; `recovery.plan.executed` |
| `EXECUTING` | `EXECUTING` (revision+1) | System | Tính lại tăng dần sau `REQUEST_ALTERNATIVE` trong `approved_envelope` (BR-RCV-038) | Offer mới, `recovery.plan.revised`; vượt biên → approval request mới, offer chỉ gửi sau khi duyệt |
| `EXECUTING` | `COMPLETED` | System | Mọi offer kết thúc, mọi booking giải quyết | `recovery.plan.completed` |
| `EXECUTING` | `FAILED` | System | Lỗi không thể tiếp tục (WF-RCV-005) | Release hold còn lại; `recovery.plan.failed` |
| chưa thực thi | `SUPERSEDED` | OP, System | Plan mới / dismiss / hủy suất diễn | Release hold; `recovery.plan.superseded` |

Chuyển không hợp lệ: `DRAFT → PENDING_APPROVAL` (bỏ qua dry-run), `REJECTED → PENDING_APPROVAL` (phải tạo plan mới), `EXECUTING → SUPERSEDED`, `APPROVED → DRAFT`. API-RCV-013 (ghi duyệt trực tiếp) Deprecated (ADR-014) — không còn actor người dùng nào chuyển plan sang `APPROVED`/`REJECTED` qua RCV.

## 3. Recovery Offer (`recovery_offers`)

- Khởi tạo: `OFFERED`. Kết thúc: `ACCEPTED`, `DECLINED`, `EXPIRED`.

```mermaid
stateDiagram-v2
    [*] --> OFFERED
    OFFERED --> ACCEPTED: customer accepts before deadline
    OFFERED --> DECLINED: customer declines
    OFFERED --> EXPIRED: deadline passed or performance cancelled
    ACCEPTED --> [*]
    DECLINED --> [*]
    EXPIRED --> [*]
```

| Từ | Đến | Actor | Guard | Side effects |
|---|---|---|---|---|
| — | `OFFERED` | System (execute) | Plan `EXECUTING`; một offer mở / booking | Thông báo, lịch nhắc; `recovery.offer.sent` |
| `OFFERED` | `ACCEPTED` | CU (chủ vé) | `deadline_at > now()`; offer tách cần `splitConsent=true`; offer loại REFUND không có ACCEPT đổi ghế; offer `POSTPONEMENT_CHOICE` chọn `KEEP_TICKET` | Saga reissue (ghế `RECOVERY_HOLD → SOLD`); `KEEP_TICKET` → booking `KEPT`; `recovery.offer.accepted` |
| `OFFERED` | `DECLINED` | CU | `deadline_at > now()`; `REQUEST_ALTERNATIVE` còn lượt (BR-RCV-038); offer hoãn chọn `REFUND` | Refund; hoặc `decline_reason=ALTERNATIVE_REQUESTED` → `recovery.offer.alternative_requested` + offer mới (`previous_offer_id`); `recovery.offer.declined` |
| `OFFERED` | `EXPIRED` | System | `deadline_at <= now()` hoặc suất diễn hủy | Hành động mặc định (BR-RCV-016; offer hoãn/tùy chọn: `KEEP_TICKET`); `recovery.offer.expired` |

Chuyển không hợp lệ: mọi chuyển từ trạng thái kết thúc (`409 RCV_OFFER_ALREADY_RESPONDED` / `RCV_OFFER_EXPIRED`).

## 4. Trạng thái phụ: `affected_bookings.resolution_status`

Không phải aggregate riêng — cột tiến trình: `PENDING → OFFERED → REISSUED | REFUNDED | NO_ACTION | KEPT`; `PENDING → FULFILLED` (thanh toán muộn, ghế gốc còn trống — BR-RCV-036); `PENDING → CORRECTED` (sai lệch dữ liệu đã khắc phục — BR-RCV-037); `→ RESOLUTION_FAILED → (retry) REISSUED | REFUNDED`. `OFFERED → OFFERED` khi offer thay thế sau `REQUEST_ALTERNATIVE`. `REFUND_ONLY` là cờ (`refund_only=true`), không phải trạng thái.

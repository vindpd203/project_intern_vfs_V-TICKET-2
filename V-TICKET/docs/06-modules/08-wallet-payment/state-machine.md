# State Machines — MOD-08 Wallet & Payment (PAY)

> Trạng thái `payments` và `refunds` theo **nguồn chuẩn** [domain-model.md](../../08-system-design/domain-model.md) §3.7–3.8. Trạng thái `refund_batches`, tài khoản escrow và `reconciliation_items` là **đề xuất của module** (domain-model chưa định nghĩa — OD-PAY-6, OD-PAY-7).
> Mọi chuyển trạng thái dùng cập nhật có điều kiện `UPDATE … WHERE id=? AND status=<from>` (+ `version`) để chống ghi chồng.

## 1. Payment (`payments`)

```mermaid
stateDiagram-v2
    [*] --> PENDING
    PENDING --> SUCCEEDED
    PENDING --> FAILED
    PENDING --> CANCELLED
    SUCCEEDED --> [*]
    FAILED --> [*]
    CANCELLED --> [*]
```

| Từ | Sang | Actor / Trigger | Guard | Side effects |
|---|---|---|---|---|
| (khởi tạo) | `PENDING` | Customer (API-PAY-004/002) | Đơn `PENDING_PAYMENT`, hold còn ≥ 10 s, không có payment `PENDING/SUCCEEDED` khác (BR-PAY-035) | Hold → `PAYMENT_PENDING` (MOD-04); attempt #1 |
| `PENDING` | `SUCCEEDED` | Callback HMAC hợp lệ / `getStatus` / ví đủ tiền | Partial unique index INV-004 | Entry vào escrow (hoặc ví với top-up); outbox `payment.payment.succeeded` |
| `PENDING` | `FAILED` | Provider từ chối và hết `max_attempts`; ví thiếu | — | Outbox `payment.payment.failed`; hold về `ACTIVE` nếu còn TTL |
| `PENDING` | `CANCELLED` | Đơn hết hạn/hủy **và** provider xác nhận không thu tiền | Provider trả `CANCELLED` | Không ghi sổ |

| Chuyển không hợp lệ | Lý do |
|---|---|
| `SUCCEEDED → *` | Hoàn tiền là thực thể `refunds` riêng; payment bất biến sau khi thành công |
| `FAILED/CANCELLED → SUCCEEDED` | Không cho phép. Nếu provider báo thành công cho attempt thuộc payment đã `FAILED` (không thể xảy ra với provider giả lập đúng hợp đồng) → item đối soát `PROVIDER_STATUS_MISMATCH` |
| `PENDING → CANCELLED` khi chưa có xác nhận provider | Có thể dẫn tới thu tiền mà không ghi sổ |

`payment_attempts`: `PENDING → SUCCEEDED | FAILED | TIMED_OUT`; tối đa 3 attempt/payment (BR-PAY-030).

Recovery: payment `PENDING` quá timeout → WF-PAY-008.

**Mở rộng (đặc tả v2) — yêu cầu thanh toán (FEAT-PAY-017):** không thêm trạng thái mới cho `payments` (giữ đúng domain-model §3.7). Yêu cầu chưa xác nhận là `PENDING` với `confirmed_at IS NULL` và `expires_at`.

| Từ | Sang | Actor / Trigger | Guard | Side effects |
|---|---|---|---|---|
| `PENDING` (chưa xác nhận) | `SUCCEEDED` | Customer xác nhận (API-PAY-041) — ví | `expires_at > now`, ví không `LOCKED`, khoản giữ `ACTIVE` | TX-6: capture 2011 → 2020, `confirmed_at`, biên nhận, outbox |
| `PENDING` (chưa xác nhận) | `CANCELLED` | Customer hủy (API-PAY-042) / job hết hạn | `cancel_reason` ∈ {`CUSTOMER_CANCELLED`, `EXPIRED`}; sandbox: provider xác nhận không thu | Nhả khoản giữ, `releasePaymentPending` (MOD-04), outbox `payment.payment.cancelled` |
| (khởi tạo) | `SUCCEEDED` | ~~`VOUCHER_ONLY` (tổng 0 ₫)~~ — Deprecated (ADR-014) | — | Không dùng: đơn 0 ₫ do MOD-04 chuyển `PAID` không có payment (D7) |

## 2. Refund (`refunds`)

```mermaid
stateDiagram-v2
    [*] --> REQUESTED
    REQUESTED --> PENDING_APPROVAL
    REQUESTED --> APPROVED
    PENDING_APPROVAL --> APPROVED
    PENDING_APPROVAL --> REJECTED
    APPROVED --> PROCESSING
    PROCESSING --> SUCCEEDED
    PROCESSING --> FAILED
    FAILED --> PROCESSING
    SUCCEEDED --> [*]
    REJECTED --> [*]
```

| Từ | Sang | Actor | Guard | Side effects |
|---|---|---|---|---|
| (khởi tạo) | `REQUESTED` | Customer, Operator, Admin, Organizer, Accountant, hệ thống | INV-005 sơ bộ, BR-PAY-017, BR-PAY-031 | Outbox `payment.refund.requested` |
| `REQUESTED` | `APPROVED` | Hệ thống | Nguồn `EVENT_CANCELLED` (batch đã duyệt), `LATE_PAYMENT`, `RECOVERY` (plan đã duyệt), hoặc `CUSTOMER_REQUEST` ≤ ngưỡng | Như dòng `PENDING_APPROVAL → APPROVED` |
| `REQUESTED` | `PENDING_APPROVAL` | Hệ thống | Thủ công hoặc > ngưỡng | Thông báo Accountant |
| `PENDING_APPROVAL` | `APPROVED` | Accountant | `approved_by ≠ created_by` (SOD-01); kiểm tra lại INV-005 và vé chưa check-in trong TX | Entry Nợ 2020 (hoặc 2030+5010 nếu đã settlement) / Có 2040; outbox `payment.refund.approved` → MOD-09 thu hồi vé |
| `PENDING_APPROVAL` | `REJECTED` | Accountant | Lý do bắt buộc | Outbox `payment.refund.rejected` |
| `APPROVED` | `PROCESSING` | Worker | — | Gọi provider / ghi ví |
| `PROCESSING` | `SUCCEEDED` | Worker | — | Entry Nợ 2040 / Có 2010 hoặc 1010; outbox `payment.refund.succeeded` |
| `PROCESSING` | `FAILED` | Worker | Provider lỗi | `attempt_count+1`, `next_retry_at`; hết 5 lượt → outbox `payment.refund.failed` + alert |
| `FAILED` | `PROCESSING` | Job / Operator | `attempt_count < 5` hoặc Operator retry | — |

**Mở rộng (đặc tả v2):** `PENDING_APPROVAL → APPROVED/REJECTED` được kích hoạt bởi `identity.approval.approved/rejected` của **engine phê duyệt MOD-01** (`refunds.approval_request_id`), không còn qua API-PAY-010/011 (Deprecated). Guard bổ sung khi áp dụng: `decidedBy ≠ created_by` (vi phạm → giữ `PENDING_APPROVAL`, audit, alert); event trùng bị bỏ qua bởi inbox. Lý do mới tự duyệt `REQUESTED → APPROVED`: `TICKET_NOT_ISSUED`, `DUPLICATE_CHARGE`. Retry `FAILED → PROCESSING` luôn gọi `getStatus` trước (BR-PAY-045).

Không hợp lệ: `APPROVED → REJECTED` (đã ghi sổ và đã thu hồi vé — muốn hủy phải đảo bút toán qua đối soát), `SUCCEEDED → *`, `REJECTED → *`.
Trạng thái kết thúc: `SUCCEEDED`, `REJECTED`. `FAILED` sau hết lượt là trạng thái chờ xử lý thủ công (không terminal về nghiệp vụ — tiền vẫn nằm ở 2040).

## 3. Refund Batch (`refund_batches`) — đề xuất

```mermaid
stateDiagram-v2
    [*] --> PENDING_APPROVAL
    PENDING_APPROVAL --> APPROVED
    PENDING_APPROVAL --> REJECTED
    APPROVED --> RUNNING
    RUNNING --> PAUSED
    PAUSED --> RUNNING
    RUNNING --> COMPLETED
    RUNNING --> COMPLETED_WITH_ERRORS
    COMPLETED_WITH_ERRORS --> RUNNING
    COMPLETED --> [*]
    REJECTED --> [*]
```

| Từ | Sang | Actor | Guard | Side effects |
|---|---|---|---|---|
| (khởi tạo) | `PENDING_APPROVAL` | Hệ thống / Accountant / Operator | Không có batch hoạt động cùng `source_ref` | Snapshot `total_orders`, `total_amount` |
| `PENDING_APPROVAL` | `APPROVED` / `REJECTED` | Accountant (qua engine phê duyệt MOD-01, `identity.approval.approved/rejected` — đặc tả v2) | SOD-01 | Audit |
| `APPROVED` | `RUNNING` | Job | — | `started_at` |
| `RUNNING` ↔ `PAUSED` | | Operator (Accountant chỉ pause) | — | Job dừng sau chunk hiện tại |
| `RUNNING` | `COMPLETED` / `COMPLETED_WITH_ERRORS` | Job | Không còn đơn sau checkpoint | Outbox `payment.refund_batch.completed` |
| `COMPLETED_WITH_ERRORS` | `RUNNING` | Operator (retry) | Còn refund `FAILED` | Chỉ xử lý refund lỗi |

Recovery: crash ở `RUNNING` → job đọc `checkpoint_order_id` và tiếp tục; không có trạng thái riêng cho crash.

## 4. Escrow account (`ledger_accounts.status` với `account_type=ESCROW`) — đề xuất

```mermaid
stateDiagram-v2
    [*] --> ACTIVE
    ACTIVE --> FROZEN
    FROZEN --> ACTIVE
    ACTIVE --> CLOSED
    CLOSED --> [*]
```

| Từ | Sang | Actor | Guard |
|---|---|---|---|
| `ACTIVE` | `FROZEN` | Accountant; Operator khi có incident mở | `reason` bắt buộc |
| `FROZEN` | `ACTIVE` | Accountant | — |
| `ACTIVE` | `CLOSED` | Job settlement | BR-PAY-013; số dư về 0 |

`FROZEN` vẫn cho ghi Nợ (hoàn tiền) nhưng chặn settlement (BR-PAY-033). `CLOSED` → refund sau settlement ghi Nợ 2030/5010.

## 5. Reconciliation run và item — đề xuất

| Entity | Trạng thái | Chuyển |
|---|---|---|
| `reconciliation_runs` | `RUNNING → COMPLETED`, `RUNNING → FAILED` | Job |
| `reconciliation_items` | `OPEN → PROPOSED → RESOLVED`; `PROPOSED → OPEN` (bị từ chối); `OPEN → RESOLVED` (tự xử lý ORPHAN_PAYMENT); `PROPOSED → ACCEPTED_AS_IS` (duyệt chấp nhận) | Accountant A đề xuất, Accountant B duyệt (BR-PAY-032) |

```mermaid
stateDiagram-v2
    [*] --> OPEN
    OPEN --> PROPOSED
    PROPOSED --> OPEN
    PROPOSED --> RESOLVED
    PROPOSED --> ACCEPTED_AS_IS
    OPEN --> RESOLVED
    RESOLVED --> [*]
    ACCEPTED_AS_IS --> [*]
```

## 6. Settlement (`settlements`) — đề xuất (đặc tả v2)

```mermaid
stateDiagram-v2
    [*] --> DRAFT
    DRAFT --> PENDING_APPROVAL
    DRAFT --> VOIDED
    PENDING_APPROVAL --> APPROVED
    PENDING_APPROVAL --> REJECTED
    PENDING_APPROVAL --> VOIDED
    APPROVED --> COMPLETED
    APPROVED --> VOIDED
    COMPLETED --> [*]
    REJECTED --> [*]
    VOIDED --> [*]
```

| Từ | Sang | Actor / Trigger | Guard | Side effects |
|---|---|---|---|---|
| (khởi tạo) | `DRAFT` | Accountant (API-PAY-054) | BR-PAY-050 (mọi suất kết thúc, escrow `CLOSED`, không refund mở); không có settlement hiệu lực khác | Tính `settlement_lines`, `figures_hash` |
| `DRAFT` | `PENDING_APPROVAL` | Accountant (API-PAY-057) | Tính lại số liệu | Tạo `approval_request` `SETTLEMENT` (engine MOD-01) |
| `PENDING_APPROVAL` | `APPROVED` / `REJECTED` | `identity.approval.approved/rejected` | Người duyệt ≠ người lập | Audit; thông báo người lập |
| `APPROVED` | `COMPLETED` | Accountant (API-PAY-058) | `figures_hash` không đổi | TX-7: entry `PAYOUT`, outbox `payment.settlement.completed` |
| `DRAFT` / `PENDING_APPROVAL` / `APPROVED` | `VOIDED` | Hệ thống | Refund/điều chỉnh mới làm đổi `figures_hash` | Hủy approval request đang chờ; thông báo Accountant |

Không hợp lệ: `COMPLETED → *` (điều chỉnh sau đó đi vào settlement kỳ sau qua dòng `PRIOR_PERIOD_ADJUSTMENT`), `REJECTED → APPROVED`, `VOIDED → *`.

## 7. Wallet (`wallets.status`) — đề xuất (đặc tả v2)

```mermaid
stateDiagram-v2
    [*] --> ACTIVE
    ACTIVE --> LOCKED
    LOCKED --> ACTIVE
```

| Từ | Sang | Actor / Trigger | Guard | Side effects |
|---|---|---|---|---|
| (khởi tạo) | `ACTIVE` | Customer (API-PAY-036) / tạo lười | Chưa có ví | Tạo tài khoản 2010, 2011 |
| `ACTIVE` | `LOCKED` | Accountant/Admin (`MANUAL`); `identity.user.locked` (`IDENTITY`) | Lý do bắt buộc với `MANUAL` | Chặn nạp/chi/giữ mới; outbox `payment.wallet.locked` |
| `LOCKED` | `ACTIVE` | Accountant/Admin (chỉ `MANUAL`); MOD-01 mở khóa user (chỉ `IDENTITY`) | BR-PAY-038 | Outbox `payment.wallet.unlocked` |

Không có trạng thái kết thúc: ví không bị xóa (dữ liệu tài chính); xóa tài khoản người dùng ở MOD-01 chỉ ẩn danh thông tin cá nhân, sổ cái giữ nguyên.

## 8. Wallet hold (`wallet_holds`) — đề xuất (đặc tả v2)

```mermaid
stateDiagram-v2
    [*] --> ACTIVE
    ACTIVE --> CAPTURED
    ACTIVE --> RELEASED
    ACTIVE --> EXPIRED
    CAPTURED --> [*]
    RELEASED --> [*]
    EXPIRED --> [*]
```

| Từ | Sang | Trigger | Side effects |
|---|---|---|---|
| (khởi tạo) | `ACTIVE` | Tạo yêu cầu thanh toán ví `confirm=false`; MOD-10 giữ tiền người mua (Phase 4) | Entry `WALLET_HOLD` (Nợ 2010 / Có 2011) |
| `ACTIVE` | `CAPTURED` | Xác nhận thanh toán / giao dịch bán lại hoàn tất | Entry `PAYMENT_WALLET_CAPTURE` (Nợ 2011 / Có đích) |
| `ACTIVE` | `RELEASED` | Khách hủy, payment `CANCELLED`, MOD-10 hủy giao dịch | Entry `WALLET_HOLD_RELEASE` (Nợ 2011 / Có 2010) |
| `ACTIVE` | `EXPIRED` | Job khi quá `expires_at` | Entry `WALLET_HOLD_RELEASE` (như `RELEASED`, khác nguyên nhân) |

Mọi chuyển dùng `UPDATE … WHERE status='ACTIVE'` — một khoản giữ chỉ chốt hoặc nhả một lần (BR-PAY-037).

## 9. Orphan payment (`payments.orphan_status`) — đề xuất (đặc tả v2)

```mermaid
stateDiagram-v2
    [*] --> NONE
    NONE --> DETECTED
    DETECTED --> RESOLVED_TICKETED
    DETECTED --> RESOLVED_COMPENSATED
    RESOLVED_TICKETED --> [*]
    RESOLVED_COMPENSATED --> [*]
```

| Từ | Sang | Trigger | Guard | Side effects |
|---|---|---|---|---|
| `NONE` | `DETECTED` | Job orphan detector | Đơn `PAID` quá `payment.orphan_detect_minutes`, thiếu vé | Outbox `payment.payment.orphaned` |
| `DETECTED` | `RESOLVED_TICKETED` | Đủ `ticket.ticket.issued` cho mọi item | Chưa có refund `TICKET_NOT_ISSUED` `APPROVED` | Outbox `payment.payment.orphan_resolved` |
| `DETECTED` | `RESOLVED_COMPENSATED` | Quá `payment.orphan_resolution_minutes` hoặc Operator/Accountant chọn `REFUND` | — | Refund `TICKET_NOT_ISSUED` tự duyệt; outbox `payment.payment.orphan_resolved` |

Đơn chỉ có một phần item thiếu vé: refund chỉ cho item thiếu; item đã có vé giữ nguyên.

## 10. Trạng thái phụ trợ khác (đặc tả v2)

| Entity | Trạng thái | Chuyển |
|---|---|---|
| `reconciliation_runs` (`run_type=DAILY_CLOSE`) | như §5 | Thêm guard: một run `COMPLETED` mỗi `business_date`; kết thúc → `payment.reconciliation.completed` |
| `reconciliation_items` | như §5 | Loại mới `MISSING_IN_SYSTEM`, `DUPLICATE_RECORDING` có đường `OPEN → RESOLVED` tự động (hành động `RECOVER_PAYMENT`, `REFUND_DUPLICATE`) |
| `ledger_rebuild_runs` | `RUNNING → COMPLETED` \| `FAILED` | Job; `FAILED` chạy lại được (chỉ ghi cache) |
| `finance_exports` | `QUEUED → RUNNING → READY → EXPIRED`; `RUNNING → FAILED` | Job; `READY → EXPIRED` sau 7 ngày |
| `provider_webhook_events` | `RECEIVED → PROCESSED` \| `FAILED → PROCESSED` | Xử lý callback; `FAILED` retry nội bộ |
| `payment_receipts` | Không có trạng thái (bất biến) | Điều chỉnh bằng biên nhận `ADJUSTMENT` mới |

## 11. Trạng thái ghế liên quan thanh toán (tham chiếu, MOD-04 sở hữu)

Theo [domain-model.md §3.4](../../08-system-design/domain-model.md) (8 trạng thái ghế). PAY **không** ghi `performance_seats`; bảng dưới chỉ nêu sự kiện PAY gây ra (BR-PAY-053).

| Sự kiện phía PAY | Chuyển trạng thái ghế (do MOD-04) |
|---|---|
| Tạo yêu cầu thanh toán (`markPaymentPending`) | `HELD → PAYMENT_PENDING` |
| Thanh toán thất bại / khách hủy / yêu cầu hết hạn khi hold còn TTL (`releasePaymentPending`) | `PAYMENT_PENDING → HELD` |
| Không có kết quả quá TTL + `payment.grace_seconds` | `PAYMENT_PENDING → AVAILABLE` |
| `payment.payment.succeeded` | `PAYMENT_PENDING → SOLD` |
| Refund `SUCCEEDED` (`refund_returns_inventory`) | `SOLD → AVAILABLE` hoặc `SOLD → BLOCKED` (`WITHHELD_AFTER_REFUND`) |

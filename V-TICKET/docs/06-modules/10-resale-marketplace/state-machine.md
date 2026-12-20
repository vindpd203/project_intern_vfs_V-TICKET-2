# State Machines — MOD-10 Resale Marketplace (RSL)

> Listing dùng trạng thái chuẩn [domain-model §3.11](../../08-system-design/domain-model.md). Resale Transaction và Dispute là trạng thái **nội bộ module**, đã được ghi nhận ở mức đề xuất trong [domain-model §7](../../08-system-design/domain-model.md). Resale Risk Case (§4) bổ sung theo đặc tả v2, cần thêm vào domain-model §7.
> Trạng thái vé (`ISSUED`, `LOCKED`, `VOIDED`, `REVOKED`, `CHECKED_IN`) do MOD-09 sở hữu (domain-model §3.9).

## 1. Resale Listing (`resale_listings`)

- Khởi tạo: `ACTIVE` (không có trạng thái nháp — listing chỉ tồn tại khi vé đã khóa).
- Kết thúc: `SOLD`, `CANCELLED`, `EXPIRED`.

```mermaid
stateDiagram-v2
    [*] --> ACTIVE
    ACTIVE --> RESERVED
    RESERVED --> ACTIVE
    RESERVED --> SOLD
    ACTIVE --> CANCELLED
    ACTIVE --> EXPIRED
    RESERVED --> EXPIRED
    RESERVED --> CANCELLED
    SOLD --> [*]
    CANCELLED --> [*]
    EXPIRED --> [*]
```

| Từ | Sang | Actor | Guard | Side effects |
|---|---|---|---|---|
| — | ACTIVE | Seller | BR-RSL-001..007, 027, 032 | Vé `LOCKED`; `resale.listing.created` |
| ACTIVE | RESERVED | Buyer | Buyer ≠ seller; UPDATE `WHERE status='ACTIVE'` | Tạo giao dịch; `reserved_until` |
| RESERVED | ACTIVE | System | Giao dịch `FAILED/EXPIRED/CANCELLED` hoặc bù trừ; chưa qua cutoff; vé còn eligible | Xóa `reserved_by_transaction_id` |
| RESERVED | SOLD | System | Giao dịch `TRANSFERRED` | `resale.listing.sold` |
| ACTIVE | CANCELLED | Seller / System | Seller hủy; tắt resale; hủy/hoãn suất diễn; sự cố; khóa tài khoản | Mở khóa vé (trừ sự cố); `resale.listing.cancelled` |
| ACTIVE | EXPIRED | System | `now ≥ expires_at` | Mở khóa vé |
| RESERVED | EXPIRED | System | Giao dịch kết thúc không thành công sau cutoff | Mở khóa vé |
| RESERVED | CANCELLED | System | Hủy suất diễn, sự cố, vé bị thu hồi (sau khi giao dịch bù trừ) | Mở khóa vé nếu còn hợp lệ |

**Chuyển không hợp lệ** (trả 409): `SOLD → *`, `CANCELLED → *`, `EXPIRED → *`, `RESERVED → CANCELLED` bởi seller, `ACTIVE → SOLD` (bỏ qua reserve).
Các cạnh `RESERVED → EXPIRED | CANCELLED` đã được domain-model §3.11 ghi nhận ("bổ sung theo MOD-10"). Đặc tả v2 thêm lý do hủy `SUSPENDED` cho `ACTIVE → CANCELLED` (FEAT-RSL-017) và cạnh `RESERVED → CANCELLED` khi giao dịch bị bù trừ vì hồ sơ rủi ro `CONFIRMED` — không thêm trạng thái mới.

## 2. Resale Transaction (`resale_transactions`)

- Khởi tạo: `PAYMENT_PENDING`. Kết thúc: `SETTLED`, `REFUNDED`, `FAILED`, `EXPIRED`, `CANCELLED`.
- Cờ phụ (không phải trạng thái): `stuck`, `payout_hold`, `saga_step` (`PAY`, `CAPTURE_ESCROW`, `SWAP`, `MARK_SOLD`, `SETTLE`, `COMPENSATE`, `DONE`).

```mermaid
stateDiagram-v2
    [*] --> PAYMENT_PENDING
    PAYMENT_PENDING --> ESCROWED
    PAYMENT_PENDING --> FAILED
    PAYMENT_PENDING --> EXPIRED
    PAYMENT_PENDING --> CANCELLED
    ESCROWED --> TRANSFERRED
    ESCROWED --> COMPENSATING
    COMPENSATING --> REFUNDED
    TRANSFERRED --> SETTLED
    TRANSFERRED --> REFUNDED
    SETTLED --> [*]
    REFUNDED --> [*]
    FAILED --> [*]
    EXPIRED --> [*]
    CANCELLED --> [*]
```

| Từ | Sang | Actor | Guard | Side effects |
|---|---|---|---|---|
| PAYMENT_PENDING | ESCROWED | System | `payment.payment.succeeded` trước `reserved_until` (+grace) | Entry capture; `saga_step=SWAP` |
| PAYMENT_PENDING | FAILED | System | `payment.payment.failed` | Listing `ACTIVE`/`EXPIRED` |
| PAYMENT_PENDING | EXPIRED | Job | TTL + grace hết | Listing `ACTIVE`/`EXPIRED`; payment muộn → hoàn |
| PAYMENT_PENDING | CANCELLED | Buyer | Payment chưa `SUCCEEDED` | Hủy payment `PENDING` |
| ESCROWED | TRANSFERRED | System | TKT reissue thành công | Listing `SOLD`; `payout_release_at` tính |
| ESCROWED | COMPENSATING | System / Operator | SWAP thất bại vĩnh viễn hoặc hết retry; sự cố; hủy suất diễn | Bắt đầu hoàn escrow |
| COMPENSATING | REFUNDED | System | PAY hoàn thành công | Listing `ACTIVE`/`CANCELLED` |
| TRANSFERRED | SETTLED | Job | `payout_release_at ≤ now`, `payout_hold=false` | Entry settle |
| TRANSFERRED | REFUNDED | System | Tranh chấp `FULL_REFUND` được duyệt, hoặc hủy suất diễn | Hoàn escrow; TKT thu hồi vé người mua |

**Không hợp lệ:** `TRANSFERRED → COMPENSATING` (không un-swap, BR-RSL-016); `SETTLED → REFUNDED` (tiền đã giải ngân — xử lý qua MOD-20 compensating transaction); `ESCROWED → CANCELLED` bởi buyer.
**Recovery:** mọi trạng thái không kết thúc có `next_retry_at`; job resume tiếp tục theo `saga_step` (WF-RSL-004).

**Cờ `review_hold` (đặc tả v2, BR-RSL-042..044):** chỉ đặt được khi giao dịch `ESCROWED` (trước SWAP); không phải trạng thái mới. Khi bật: job resume bỏ qua, người mua không hủy được (409 `RSL_TRANSACTION_UNDER_REVIEW`). Gỡ bằng hồ sơ `CLEARED` → saga tiếp tục `ESCROWED → TRANSFERRED`; hồ sơ `CONFIRMED` hoặc tới cutoff → `ESCROWED → COMPENSATING → REFUNDED`. Giao dịch `PAYMENT_PENDING` của người bị tạm ngừng đi `PAYMENT_PENDING → CANCELLED`; giao dịch `TRANSFERRED` chỉ bật `payout_hold`.

## 3. Dispute (`disputes`)

- Khởi tạo: `OPEN`. Kết thúc: `RESOLVED`, `REJECTED`, `WITHDRAWN`.
- `outcome` (khi `RESOLVED`): `RELEASE_TO_SELLER`, `PARTIAL_REFUND`, `FULL_REFUND`.

```mermaid
stateDiagram-v2
    [*] --> OPEN
    OPEN --> UNDER_REVIEW
    OPEN --> WITHDRAWN
    UNDER_REVIEW --> RESOLVED
    UNDER_REVIEW --> REJECTED
    UNDER_REVIEW --> PENDING_APPROVAL
    PENDING_APPROVAL --> RESOLVED
    PENDING_APPROVAL --> UNDER_REVIEW
    RESOLVED --> [*]
    REJECTED --> [*]
    WITHDRAWN --> [*]
```

| Từ | Sang | Actor | Guard | Side effects |
|---|---|---|---|---|
| — | OPEN | Customer | BR-RSL-020 | `payout_hold=true` |
| OPEN | UNDER_REVIEW | Admin | BR-RSL-021 (SoD) | `assigned_admin_id` |
| OPEN | WITHDRAWN | Customer (người mở) | — | `payout_hold=false` |
| UNDER_REVIEW | RESOLVED | Admin | Hoàn < ngưỡng hoặc không hoàn | PAY hoàn/giải ngân |
| UNDER_REVIEW | PENDING_APPROVAL | Admin | Hoàn ≥ ngưỡng | Thông báo Accountant |
| PENDING_APPROVAL | RESOLVED | Accountant | approver ≠ resolver | PAY hoàn |
| PENDING_APPROVAL | UNDER_REVIEW | Accountant | Từ chối có lý do | Admin quyết định lại |
| UNDER_REVIEW | REJECTED | Admin | Ghi chú ≥ 20 ký tự | `payout_hold=false` |

**Không hợp lệ:** mọi chuyển từ trạng thái kết thúc; Admin tự chuyển `PENDING_APPROVAL → RESOLVED`.

**Đặc tả v2 (BR-RSL-045, 046):** `[*] → OPEN` còn được kích hoạt bởi chuyển cấp từ yêu cầu hỗ trợ MOD-09 (`support_case_id`). Cạnh `PENDING_APPROVAL → RESOLVED` và `PENDING_APPROVAL → UNDER_REVIEW` do RSL thực hiện khi nhận `identity.approval.approved` / `identity.approval.rejected` từ engine phê duyệt MOD-01 (Accountant thao tác ở MOD-01, không gọi RSL trực tiếp). Event trùng → bỏ qua (inbox).

## 4. Resale Risk Case (`resale_risk_cases`) — đặc tả v2

- Khởi tạo: `OPEN` (phát hiện/khiếu nại/thủ công) hoặc `SUSPENDED` (tạm ngừng tự động khi `resale.auto_suspend_enabled=true` và điểm ≥ `resale.auto_suspend_score`).
- Kết thúc: `CLEARED`, `CONFIRMED`. Hạn chế của `CONFIRMED` tự hết tại `restricted_until` (hồ sơ vẫn `CONFIRMED`).

```mermaid
stateDiagram-v2
    [*] --> OPEN
    [*] --> SUSPENDED
    OPEN --> SUSPENDED
    OPEN --> CLEARED
    OPEN --> CONFIRMED
    SUSPENDED --> CLEARED
    SUSPENDED --> CONFIRMED
    CLEARED --> [*]
    CONFIRMED --> [*]
```

| Từ | Sang | Actor | Guard | Side effects |
|---|---|---|---|---|
| — | OPEN | System / Admin | Điểm ≥ ngưỡng (BR-RSL-041) hoặc tạo thủ công; chưa có hồ sơ chưa kết thúc của người dùng | `resale.risk_case.opened`; thông báo Admin |
| — | SUSPENDED | System | Tạm ngừng tự động bật, điểm ≥ `auto_suspend_score` | Áp dụng BR-RSL-042 với `restriction=BLOCK_ALL`, `restricted_until` mặc định |
| OPEN | SUSPENDED | Admin | SoD (BR-RSL-043), `restriction` + `restrictedUntil` hợp lệ | BR-RSL-042 |
| OPEN | CLEARED | Admin | SoD; ghi chú ≥ 20 ký tự | Không có giữ nào cần gỡ |
| OPEN | CONFIRMED | Admin | SoD; ghi chú; `restriction` hợp lệ | Áp dụng BR-RSL-042 rồi BR-RSL-043 nhánh CONFIRM |
| SUSPENDED | CLEARED | Admin | SoD; ghi chú | Gỡ `review_hold`, `payout_hold` (nếu không có tranh chấp mở), gỡ hạn chế; saga tiếp tục |
| SUSPENDED | CONFIRMED | Admin | SoD; ghi chú | Giao dịch `review_hold` → `COMPENSATING`; hạn chế giữ đến `restricted_until` |

**Không hợp lệ** (409 `RSL_RISK_CASE_INVALID_STATE`): mọi chuyển từ `CLEARED`/`CONFIRMED`; `SUSPENDED → OPEN`. Mở lại nghi vấn sau khi kết thúc = hồ sơ mới.
**Recovery:** áp dụng theo lô ≤ 500 bản ghi; lỗi giữa lô → hồ sơ giữ trạng thái mới, job `resale.risk_case.apply` áp dụng tiếp phần chưa xử lý (mỗi bản ghi kiểm tra điều kiện nên chạy lại an toàn).

## 5. Vé liên quan đến RSL (tham chiếu MOD-09)

Vé đang niêm yết hoặc đang trong giao dịch bán lại: `ISSUED → LOCKED` với `lock_reason=RESALE` (domain-model §3.9 — "vé đang chuyển nhượng" trong đặc tả v2). Chuyển nhượng/tặng của MOD-09 dùng `lock_reason=TRANSFER`. RSL chỉ mở khóa vé có `lock_reason=RESALE` và `lock_ref` khớp listing (FEAT-RSL-004).

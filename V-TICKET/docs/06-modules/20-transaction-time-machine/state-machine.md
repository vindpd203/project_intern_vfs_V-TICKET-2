# State Machines — MOD-20 Transaction Time Machine (TTM)

> [domain-model.md §3](../../08-system-design/domain-model.md) chưa định nghĩa trạng thái cho thực thể TTM; các state machine dưới đây là **đề xuất của module**, cần bổ sung vào domain-model khi được chấp thuận.
> Chuyển trạng thái: cập nhật có điều kiện theo `status` + `version`, ghi `audit_logs`, phát event qua Outbox.

## 1. Replay Session (`replay_sessions`)

- Khởi tạo: `CREATED`. Kết thúc: `EXPIRED` (mọi phiên cuối cùng đều hết hạn sandbox).
- Áp dụng cho cả 3 `purpose`: `INVESTIGATION`, `WHAT_IF`, `RESIMULATION` (v2 — FEAT-TTM-016). Với `RESIMULATION`, guard `CREATED → RUNNING` thêm điều kiện mọi port ra ngoài là stub (BR-TTM-024); không thỏa → không tạo phiên (422).

```mermaid
stateDiagram-v2
    [*] --> CREATED
    CREATED --> RUNNING: worker picks job
    CREATED --> CANCELLED: user cancels
    RUNNING --> COMPLETED: all batches applied
    RUNNING --> FAILED: unknown version or quota or timeout
    RUNNING --> CANCELLED: user cancels
    COMPLETED --> EXPIRED: retention elapsed
    FAILED --> EXPIRED: cleanup
    CANCELLED --> EXPIRED: cleanup
    EXPIRED --> [*]
```

| Từ | Đến | Actor | Guard | Side effects |
|---|---|---|---|---|
| — | `CREATED` | OP, AC, SA | BR-TTM-013 | Ước lượng event, enqueue job |
| `CREATED` | `RUNNING` | Worker | Slot trống | Tạo schema sandbox |
| `RUNNING` | `COMPLETED` | Worker | Hết dải | `recovery.replay_session.completed` |
| `RUNNING` | `FAILED` | Worker | Version lạ (BR-TTM-017), quota, timeout | Drop schema, lưu `error` |
| `CREATED`, `RUNNING` | `CANCELLED` | Người tạo, SA | — | Dừng sau batch, drop schema |
| `COMPLETED`, `FAILED`, `CANCELLED` | `EXPIRED` | Job dọn dẹp | Quá `sandbox_retention_days` (COMPLETED) hoặc ngay (FAILED/CANCELLED); không gắn compensation mở | Drop schema nếu còn; giữ metadata + findings |

Không hợp lệ: `COMPLETED → RUNNING` (muốn chạy lại = phiên mới), `EXPIRED → *`.
Recovery: worker crash khi `RUNNING` → job runner nhận lại, tiếp tục từ `last_applied_sequence`.

## 2. State Snapshot (`state_snapshots`)

- Khởi tạo: `PENDING`. Kết thúc: `FAILED`, `INVALIDATED`.

```mermaid
stateDiagram-v2
    [*] --> PENDING
    PENDING --> READY: folded and hashed
    PENDING --> FAILED: projector error
    READY --> INVALIDATED: verify mismatch or projector version change
    FAILED --> [*]
    INVALIDATED --> [*]
```

| Từ | Đến | Actor | Guard | Side effects |
|---|---|---|---|---|
| — | `PENDING` | Job, OP, SA | Projector tồn tại | — |
| `PENDING` | `READY` | Worker | Fold thành công | Lưu `state`, `state_hash` |
| `PENDING` | `FAILED` | Worker | Lỗi projector/upcaster | Ghi lỗi |
| `READY` | `INVALIDATED` | Job verify | Hash lệch khi fold lại, hoặc `projector_version` mới | Snapshot mới được tạo khi cần |

## 3. Compensation (`compensations`)

- Khởi tạo: `DRAFT`. Kết thúc: `COMPLETED`, `REJECTED`, `CANCELLED`, `FAILED` (sau khi hết retry thủ công).

```mermaid
stateDiagram-v2
    [*] --> DRAFT
    DRAFT --> PENDING_APPROVAL: submit
    DRAFT --> CANCELLED: creator cancels
    PENDING_APPROVAL --> APPROVED: all required approvals
    PENDING_APPROVAL --> REJECTED: approver rejects
    PENDING_APPROVAL --> CANCELLED: creator cancels
    APPROVED --> CANCELLED: creator cancels
    APPROVED --> EXECUTING: executor starts
    EXECUTING --> COMPLETED: all steps ok
    EXECUTING --> FAILED: step failed
    FAILED --> EXECUTING: manual retry
    COMPLETED --> [*]
    REJECTED --> [*]
    CANCELLED --> [*]
    FAILED --> [*]
```

| Từ | Đến | Actor | Guard | Side effects |
|---|---|---|---|---|
| — | `DRAFT` | OP, AC | BR-TTM-003, BR-TTM-005, BR-TTM-006 | — |
| `DRAFT` | `PENDING_APPROVAL` | Người tạo | Validate lại `expectedVersion`; (v2) tạo được approval request ở MOD-01 | Tính `required_approvals` (BR-TTM-007); (v2) lưu `approval_request_id`, phát `ttm.compensation.proposed` (thay `recovery.compensation.requested` — `Deprecated (ADR-014)`) |
| `PENDING_APPROVAL` | `APPROVED` | (v2) Consumer `identity.approval.approved` — quyết định do AC / AD / SA ra tại engine MOD-01 | SOD-06; đủ số bước duyệt | Ghi `approver*_*` từ payload; `ttm.compensation.approved` |
| `PENDING_APPROVAL` | `REJECTED` | (v2) Consumer `identity.approval.rejected` | Lý do từ chối có trong payload | Lưu `rejection_reason`; `ttm.compensation.rejected` |
| `DRAFT`, `PENDING_APPROVAL`, `APPROVED` | `CANCELLED` | Người tạo | Chưa thực thi | `ttm.compensation.cancelled`; (v2) yêu cầu MOD-01 hủy approval request còn mở |
| `APPROVED` | `EXECUTING` | OP | ≠ người duyệt | Gọi bước 1 |
| `EXECUTING` | `COMPLETED` | System | Mọi bước `SUCCEEDED` | `ttm.compensation.executed` |
| `EXECUTING` | `FAILED` | System | Bước lỗi sau retry tự động | `ttm.compensation.failed`, cảnh báo |
| `FAILED` | `EXECUTING` | OP | `manual_retry_count < 3`; target còn khớp | Tiếp tục từ bước lỗi |

Không hợp lệ: `REJECTED → PENDING_APPROVAL` (tạo bản mới), `COMPLETED → *`, `EXECUTING → CANCELLED` (đã có tác động; phải tạo compensation đảo).
Trạng thái bước (`steps[n].status`): `PENDING → SUCCEEDED | FAILED`; `FAILED → PENDING` khi retry.

## 4. Investigation (`investigations`) — đặc tả v2

- Khởi tạo: `OPEN`. Kết thúc: `CLOSED`, `CANCELLED`.

```mermaid
stateDiagram-v2
    [*] --> OPEN
    OPEN --> CONCLUDED: conclude with RCA and failing step
    OPEN --> CANCELLED: opened by mistake
    CONCLUDED --> OPEN: reopen with reason
    CONCLUDED --> CLOSED: all linked compensations terminal
    CLOSED --> [*]
    CANCELLED --> [*]
```

| Từ | Đến | Actor | Guard | Side effects |
|---|---|---|---|---|
| — | `OPEN` | OP, AC, SA; System (consumer `payment.payment.orphaned`) | Có khóa giao dịch hoặc nguồn; ALERT: chưa có hồ sơ cùng `paymentId` | Audit; WebSocket `ttm.investigation_updated` |
| `OPEN` | `CONCLUDED` | OP, AC, SA | Có findings (FEAT-TTM-007) và `failing_step` (BR-TTM-027) | Outbox `ttm.investigation.completed`; cho phép xuất báo cáo |
| `OPEN` | `CANCELLED` | Người tạo, SA | Không có compensation liên kết ngoài `DRAFT`/`CANCELLED` | Audit với lý do |
| `CONCLUDED` | `OPEN` | OP, SA | Lý do; chưa `CLOSED` | Findings tăng version khi sửa; lần kết luận sau phát lại `ttm.investigation.completed` với version mới |
| `CONCLUDED` | `CLOSED` | OP, SA; System khi compensation cuối kết thúc | Mọi compensation liên kết ∈ {`COMPLETED`, `REJECTED`, `CANCELLED`, `FAILED` đã hết retry} | Audit |

Không hợp lệ: `CLOSED → *`, `CANCELLED → *`, `OPEN → CLOSED` (phải kết luận trước).

## 5. Consistency Check (`consistency_checks`) — đặc tả v2

```mermaid
stateDiagram-v2
    [*] --> QUEUED
    QUEUED --> RUNNING: worker picks job
    RUNNING --> COMPLETED: all rules evaluated
    RUNNING --> FAILED: all rules failed or timeout
    COMPLETED --> [*]
    FAILED --> [*]
```

| Từ | Đến | Actor | Guard | Side effects |
|---|---|---|---|---|
| — | `QUEUED` | AC, OP, SA | BR-TTM-023 | Enqueue job (MOD-14) |
| `QUEUED` | `RUNNING` | Worker | Slot trống | — |
| `RUNNING` | `COMPLETED` | Worker | Mọi luật đã chạy (có thể `partial = true` nếu một số luật lỗi) | Lưu `discrepancies`, `summary` |
| `RUNNING` | `FAILED` | Worker | Mọi luật lỗi hoặc timeout | Lưu lỗi |

Muốn chạy lại = tạo check mới (giữ lịch sử).

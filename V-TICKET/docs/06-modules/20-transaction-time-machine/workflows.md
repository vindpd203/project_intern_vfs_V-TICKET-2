# Workflows — MOD-20 Transaction Time Machine (TTM)

> Luồng end-to-end liên quan (đặc tả v2 mục VI, MOD-20 tham gia):
>
> | Spec | Mã | File | Vai trò của TTM |
> |---|---|---|---|
> | WF15 | WF-GEN-015 | [wf15-paid-without-ticket.md](../../07-workflows/wf15-paid-without-ticket.md) | Hồ sơ điều tra tự mở từ `payment.payment.orphaned`, phát hiện bước lỗi phát hành vé, đề xuất `TICKET_ISSUE` — WF-TTM-006 |
> | WF20 | WF-GEN-020 | [wf20-used-ticket-handling.md](../../07-workflows/wf20-used-ticket-handling.md) | Timeline vé + mẫu CHECKIN chỉ ra lần check-in trước (cổng, thời điểm, thiết bị) — WF-TTM-006 nhánh 2a |
> | WF25 | WF-GEN-025 | [wf25-reconciliation-settlement.md](../../07-workflows/wf25-reconciliation-settlement.md) | Reconciliation trace: đối chiếu xuyên module cho mục đối soát của MOD-08 — WF-TTM-007 |
> | WF29 | WF-GEN-029 | [wf29-transaction-trace-complaint.md](../../07-workflows/wf29-transaction-trace-complaint.md) | Truy vết giao dịch và xử lý khiếu nại từ support case MOD-09 — WF-TTM-006, WF-TTM-008 |

| WF | Tên | Loại |
|---|---|---|
| WF-TTM-001 | Điều tra giao dịch dở dang | Thành công / thay thế |
| WF-TTM-002 | Replay trong sandbox | Thành công / thất bại / hết hạn |
| WF-TTM-003 | Giao dịch bù trừ (đề xuất → duyệt → thực thi) | Thành công / từ chối / hủy |
| WF-TTM-004 | Lỗi khi thực thi bù trừ và phục hồi | Thất bại / phục hồi |
| WF-TTM-005 | Mở PII có kiểm soát | Thành công / hết hạn |
| WF-TTM-006 | Điều tra khiếu nại giao dịch (hồ sơ điều tra → bước lỗi → phạm vi → RCA → bù trừ → báo cáo) | Thành công / thay thế / thất bại |
| WF-TTM-007 | Truy vết đối chiếu xuyên module | Thành công / một phần |
| WF-TTM-008 | Mô phỏng lại giao dịch cô lập | Tái hiện / không tái hiện / từ chối |

---

## WF-TTM-001 — Điều tra giao dịch dở dang

| Mục | Nội dung |
|---|---|
| Actor | Operator (Accountant với giao dịch tài chính) |
| Trigger | Khiếu nại khách / cảnh báo `PAYMENT_SUCCEEDED_WITHOUT_TICKET` / liên kết từ SCR-RCV-007 |
| Input | paymentId / orderId / correlationId |
| Output | Kết luận (RCA) và có thể một compensation |
| DB changes | Chỉ `replay_sessions` (nếu tạo phiên điều tra) và `audit_logs` (shared kernel) |
| Events | `recovery.replay_session.completed` (nếu có replay) |

```mermaid
flowchart TD
    A["Nhập khóa tìm"] --> B{"Khóa đủ hẹp?"}
    B -- "Không" --> B1["400 TTM_SEARCH_TOO_BROAD"]
    B -- "Có" --> C["Danh sách aggregate + cờ bất thường"]
    C --> D["Mở timeline theo sequence"]
    D --> E{"Có gap aggregate_version?"}
    E -- "Có" --> E1["Đánh dấu INCOMPLETE, ghi chú điều tra event mất"]
    E -- "Không" --> F["Tái dựng trạng thái tại các mốc"]
    E1 --> F
    F --> G["So sánh với CURRENT"]
    G --> H{"Lệch?"}
    H -- "Không" --> I["Kết luận: không lỗi dữ liệu, phản hồi khách"]
    H -- "Có" --> J["Xem trace của event cuối"]
    J --> K["Ghi RCA với bằng chứng"]
    K --> L{"Cần sửa?"}
    L -- "Có" --> M["WF-TTM-003"]
    L -- "Không" --> N["Đóng điều tra"]
```

## WF-TTM-002 — Replay trong sandbox

```mermaid
sequenceDiagram
    autonumber
    participant OP as Operator
    participant TTM as TTM API
    participant JOB as Replay worker
    participant ES as domain_events
    participant SB as Sandbox schema
    OP->>TTM: POST replay-sessions (scope, range)
    TTM->>ES: count events in range
    TTM-->>OP: 201 session CREATED (estimatedEvents)
    TTM->>JOB: enqueue job
    JOB->>SB: CREATE SCHEMA ttm_sandbox_id (role ttm_replay)
    loop batch 5000 events
        JOB->>ES: SELECT by sequence range
        JOB->>JOB: upcast + project
        JOB->>SB: upsert read model
        JOB->>TTM: checkpoint progress
    end
    JOB->>TTM: COMPLETED
    TTM-->>OP: WebSocket ttm.replay_progress 100%
```

| Nhánh | Xử lý |
|---|---|
| Thành công | `CREATED → RUNNING → COMPLETED` |
| Hủy | Operator cancel → worker dừng sau batch hiện tại → `CANCELLED`, drop schema |
| Thất bại | Version lạ, hết quota, timeout 30 phút → `FAILED`, drop schema, giữ log lỗi |
| Hết hạn | Sau 7 ngày → `EXPIRED`, drop schema, giữ metadata + findings |
| Phục hồi | Worker crash → job runner chạy lại từ checkpoint cuối (idempotent upsert) |

## WF-TTM-003 — Giao dịch bù trừ

```mermaid
sequenceDiagram
    autonumber
    participant OP as Operator (creator)
    participant TTM as TTM
    participant ACC as MOD-01 approval engine
    participant AC as Accountant (approver)
    participant OP2 as Operator (executor)
    participant PAY as PAY
    OP->>TTM: POST compensations (PAYMENT_REVERSAL, evidence)
    TTM->>TTM: validate catalog, amount ≤ original, expectedVersion
    OP->>TTM: POST submit
    TTM->>ACC: create approval request (subject TTM_COMPENSATION)
    TTM-->>TTM: outbox ttm.compensation.proposed
    ACC-->>AC: approval inbox (Notification MOD-14)
    AC->>ACC: APPROVE in approval engine
    ACC-->>TTM: identity.approval.approved
    TTM->>TTM: record approvers, status APPROVED
    OP2->>TTM: POST execute
    TTM->>PAY: reversal command (Idempotency-Key ttm-comp-id-step-1, expectedVersion)
    PAY-->>TTM: journal entry posted (balanced, INV-003)
    TTM->>TTM: COMPLETED, outbox ttm.compensation.executed
```

| Bước | DB changes (`compensations`) | Events |
|---|---|---|
| Tạo | INSERT (`DRAFT`) | — |
| Submit | → `PENDING_APPROVAL`, `required_approvals`, `approval_request_id` | `ttm.compensation.proposed` (v2; thay `recovery.compensation.requested` — Deprecated (ADR-014)) |
| Duyệt (v2: quyết định tại MOD-01, TTM nhận `identity.approval.approved`) | Ghi `approver1_*` / `approver2_*`; đủ → `APPROVED` | `ttm.compensation.approved` |
| Từ chối (v2: nhận `identity.approval.rejected`) | → `REJECTED`, `rejection_reason` | `ttm.compensation.rejected` |
| Hủy | → `CANCELLED` (chỉ người tạo, trước `EXECUTING`) | `ttm.compensation.cancelled` |
| Thực thi | → `EXECUTING`; `steps[n].status` từng bước | — |
| Hoàn tất | → `COMPLETED` | `ttm.compensation.executed` |

## WF-TTM-004 — Lỗi khi thực thi bù trừ

```mermaid
flowchart TD
    A["Thực thi bước n"] --> B{"Kết quả"}
    B -- "OK" --> C{"Còn bước?"}
    C -- "Có" --> A
    C -- "Không" --> D["COMPLETED"]
    B -- "Lỗi tạm thời (5xx, timeout)" --> E["Retry tự động backoff 3 lần cùng Idempotency-Key"]
    E --> B
    B -- "Precondition failed / lỗi nghiệp vụ / hết retry" --> F["Compensation FAILED, bước n FAILED"]
    F --> G{"Operator"}
    G -- "Retry thủ công (tối đa 3)" --> A
    G -- "Không thể tiếp tục" --> H["Tạo compensation mới đảo các bước đã thành công (cần duyệt lại)"]
```

Nguyên tắc: không rollback ngầm các bước đã thành công — mọi đảo ngược là một compensation mới có duyệt (SOD-06) để giữ dấu vết.

## WF-TTM-005 — Mở PII có kiểm soát

```mermaid
flowchart TD
    A["Người dùng bấm Hiện thông tin"] --> B{"Có PERM-TTM-019?"}
    B -- "Không" --> B1["403"]
    B -- "Có" --> C["Nhập lý do + caseRef (SA: break-glass)"]
    C --> D{"Hợp lệ?"}
    D -- "Không" --> D1["422 TTM_PII_REVEAL_REASON_REQUIRED"]
    D -- "Có" --> E["Cấp token 15 phút cho đúng targetRef"]
    E --> F["Ghi audit_logs; SA break-glass gửi cảnh báo tới SA khác"]
    F --> G["Hiển thị PII"]
    G --> H["Hết 15 phút: che lại, token vô hiệu"]
```

## WF-TTM-006 — Điều tra khiếu nại giao dịch (WF15, WF20, WF29)

| Mục | Nội dung |
|---|---|
| Actor | Operator (Accountant với khiếu nại tài chính); Secondary: MOD-09 Support, MOD-08 PAY, MOD-12 RCV, MOD-01 (phê duyệt) |
| Trigger | Support case khiếu nại thanh toán/vé/chuyển nhượng (MOD-09); `payment.payment.orphaned`; incident MOD-12 |
| Input | Khóa giao dịch (orderId/paymentId/correlationId) hoặc nguồn |
| Output | Hồ sơ `CONCLUDED` + báo cáo; compensation đề xuất (nếu cần); `ttm.investigation.completed` cho MOD-09 cập nhật support case |
| DB changes | `investigations`; tùy chọn `replay_sessions` (RESIMULATION), `compensations` |
| Events | Nhận `payment.payment.orphaned`; phát `ttm.investigation.completed`, `ttm.compensation.proposed` |

```mermaid
flowchart TD
    A["Nguồn: support case / payment.payment.orphaned / incident"] --> B["Hồ sơ điều tra OPEN"]
    B --> C["Timeline theo sequence (ví dụ đặc tả 20:00:01 - 20:03:00)"]
    C --> D["Phân tích bước lỗi theo mẫu luồng"]
    D --> E{"Bước lỗi?"}
    E -- "Không (ví dụ vé đã check-in trước đó - WF20)" --> F["Kết luận: không lỗi hệ thống, gửi bằng chứng check-in"]
    E -- "Có: ticket.ticket.issued thất bại 2 lần" --> G["Ngữ cảnh tại thời điểm: ghế A12 SOLD cho đúng đơn"]
    G --> H["Phạm vi ảnh hưởng (cùng chữ ký lỗi, tối đa 7 ngày)"]
    H --> I{"Số giao dịch >= ngưỡng gợi ý?"}
    I -- "Có" --> J["Operator tạo sự cố ở MOD-12 (xử lý hàng loạt)"]
    I -- "Không" --> K["Tùy chọn: mô phỏng lại cô lập (WF-TTM-008)"]
    K --> L["Ghi RCA với bằng chứng"]
    J --> L
    L --> M["Đề xuất bù trừ TICKET_ISSUE (WF-TTM-003, duyệt qua MOD-01)"]
    M --> N["Kết luận: CONCLUDED, phát ttm.investigation.completed"]
    F --> N
    N --> O["Xuất báo cáo PDF/CSV (che PII)"]
    O --> P{"Mọi compensation đã kết thúc?"}
    P -- "Có" --> Q["CLOSED"]
    P -- "Chưa" --> R["Chờ; đóng bị chặn 409"]
```

| Nhánh | Xử lý |
|---|---|
| Thành công | `OPEN → CONCLUDED → CLOSED`; MOD-09 nhận `ttm.investigation.completed` để phản hồi khách (quyết định đóng support case thuộc MOD-09) |
| Thay thế | Phạm vi lớn → MOD-12 xử lý hàng loạt; hồ sơ liên kết `incidentId` |
| Thất bại | Kết luận thiếu RCA → 422; chuỗi có gap → `INCOMPLETE`, ghi rõ trong báo cáo |
| Phục hồi | `payment.payment.orphaned` giao lại → không tạo hồ sơ trùng (inbox + unique) |

## WF-TTM-007 — Truy vết đối chiếu xuyên module (WF25)

```mermaid
sequenceDiagram
    autonumber
    participant AC as Accountant
    participant PAY as MOD-08 reconciliation
    participant TTM as TTM
    participant JOB as Consistency worker
    participant Q as Query API BKG/PAY/TKT
    PAY-->>AC: reconciliation item (payment.reconciliation.discrepancy_found)
    AC->>TTM: POST consistency-checks (paymentReconciliationItemId)
    TTM-->>AC: 202 checkId QUEUED
    TTM->>JOB: enqueue
    loop lô ghế / đơn
        JOB->>Q: read seats, orders, payments, tickets (read replica)
        JOB->>JOB: rules C1-C6, skip within tolerance
    end
    JOB->>TTM: COMPLETED discrepancies
    AC->>TTM: GET consistency-checks/checkId
    AC->>PAY: xử lý mục đối soát tại MOD-08 (TTM không ghi)
```

| Nhánh | Xử lý |
|---|---|
| Thành công | `QUEUED → RUNNING → COMPLETED`; sai lệch tài chính xử lý tiếp tại MOD-08, sai lệch khác → "Mở điều tra" (WF-TTM-006) |
| Một phần | Query API một module lỗi → `partial = true`, luật khác vẫn có kết quả |
| Thất bại | Phạm vi quá rộng → 422; mọi luật lỗi → `FAILED` |

## WF-TTM-008 — Mô phỏng lại giao dịch cô lập

```mermaid
flowchart TD
    A["Chọn giao dịch (correlationId) từ hồ sơ"] --> B{"Mọi port ra ngoài là stub?"}
    B -- "Không" --> B1["422 TTM_RESIMULATION_UNSAFE_PORT, không chạy"]
    B -- "Có" --> C["Phiên RESIMULATION CREATED"]
    C --> D["Dựng trạng thái đầu giao dịch trong sandbox"]
    D --> E["Chạy lại từng lệnh qua adapter của module, phản hồi provider phát lại từ payload"]
    E --> F{"Bước có adapter?"}
    F -- "Không" --> F1["Bước NOT_SUPPORTED"]
    F -- "Có" --> G["So kết quả với lịch sử"]
    F1 --> H["COMPLETED: reproduced true/false"]
    G --> H
    H --> I["Đính kết quả vào hồ sơ; override chỉ tham khảo"]
```

Nguyên tắc: không có đường nào từ re-simulation sang lệnh production (BR-TTM-015, BR-TTM-024); sửa thật chỉ qua compensation có duyệt (WF-TTM-003).

# State Machine — MOD-13 Simulation & Performance Laboratory (LAB)

> Test Run dùng vòng đời chuẩn [domain-model §3.13](../../08-system-design/domain-model.md#313-simulation-run--mod-19--mod-13) (chung với MOD-19) **không dùng `PAUSED`**; chuyển `CREATED → CANCELLED` đã được bổ sung vào domain model ngày 20/12/2026 và tài liệu này đã đồng bộ (cột `closed_reason` của vòng 1 → Deprecated (ADR-014), thay bằng `cancel_reason`).
> Approval là trạng thái cục bộ của run, nguồn quyết định là **engine phê duyệt MOD-01** (`approval_requests`). Scenario, Dataset là vòng đời nội bộ module. Chuyển trạng thái mới theo đặc tả v2: bước `scale_point` của run `SCALABILITY` (§5).

## 1. Test Run (`lab.test_runs.status`)

```mermaid
stateDiagram-v2
    [*] --> CREATED
    CREATED --> RUNNING
    CREATED --> CANCELLED
    RUNNING --> COMPLETED
    RUNNING --> CANCELLED
    RUNNING --> FAILED
    COMPLETED --> [*]
    CANCELLED --> [*]
    FAILED --> [*]
```

| # | Từ | Đến | Actor / Trigger | Guard | Side effects |
|---|---|---|---|---|---|
| T0 | `CREATED` | `CANCELLED` | Abort khi chưa chạy (PERM-LAB-009); `identity.approval.rejected`; job hết hạn duyệt | Run chưa được runner nhận | `cancel_reason` ∈ {`ABORTED_BEFORE_START`, `APPROVAL_REJECTED`, `APPROVAL_EXPIRED`}; rút approval request còn `PENDING` ở engine MOD-01; không chiếm khóa môi trường; event `lab.run.cancelled` |
| T1 | `CREATED` | `RUNNING` | Runner nhận run | `approval_status ∈ {NOT_REQUIRED, APPROVED}` và duyệt chưa hết hạn; dataset `READY`; khóa môi trường lấy được (BR-LAB-008) | `started_at`, `runner_id`; scenario `LOCKED`; event `lab.run.started` |
| T2 | `RUNNING` | `COMPLETED` | Runner gửi `FINISHED` | Summary hợp lệ; teardown đã chạy | Verdict (`PASS`/`FAIL`/`INCONCLUSIVE`), `metadata_complete`, nhả khóa; event `lab.run.completed` |
| T3 | `RUNNING` | `CANCELLED` | Abort (PERM-LAB-009) | — | Lệnh dừng gửi runner; `partial=true`; teardown; nhả khóa; event `lab.run.cancelled` |
| T4 | `RUNNING` | `FAILED` | Runner `ERRORED`; mất heartbeat 60 s (`RUNNER_LOST`); `DURATION_EXCEEDED`; `TARGET_REJECTED`; `ENVIRONMENT_UNRECOVERED`; v2: `PROVIDER_CONTROL_UNAVAILABLE`, `BUSINESS_PRECONDITION_FAILED` | — | `failure_reason`; `partial=true`; event `lab.run.failed` |

### Hủy run trước khi chạy

Vòng 1 (khi domain model chưa có `CREATED → CANCELLED`) dùng cách tạm: giữ `status=CREATED` và đóng bằng `closed_reason`. **Deprecated (ADR-014) → T0**: domain model §3.13 đã bổ sung `CREATED → CANCELLED`, nên run bị từ chối duyệt, hết hạn duyệt hoặc bị abort khi còn `CREATED` chuyển `CANCELLED` với `cancel_reason` ∈ {`APPROVAL_REJECTED`, `APPROVAL_EXPIRED`, `ABORTED_BEFORE_START`}. Run `CANCELLED` từ `CREATED` có `partial=false` và không có kết quả đo; UI hiển thị "Đã hủy trước khi chạy".

### Chuyển không hợp lệ

| Từ | Đến / Hành động | Mã lỗi |
|---|---|---|
| `COMPLETED`, `CANCELLED`, `FAILED` | Bất kỳ; ingest thêm chunk | 409 `LAB_RUN_INVALID_STATE` |
| `RUNNING` | `PAUSED` | Không hỗ trợ ở LAB (409 `LAB_RUN_INVALID_STATE`) |
| `CREATED` | `RUNNING` khi `approval_status ∉ {NOT_REQUIRED, APPROVED}` | Runner không nhận; ingest → 409 `LAB_RUN_INVALID_STATE` |

## 2. Approval (`lab.test_runs.approval_status`)

```mermaid
stateDiagram-v2
    [*] --> NOT_REQUIRED
    [*] --> PENDING
    PENDING --> APPROVED
    PENDING --> REJECTED
    PENDING --> EXPIRED
    APPROVED --> EXPIRED
    NOT_REQUIRED --> [*]
    APPROVED --> [*]
    REJECTED --> [*]
    EXPIRED --> [*]
```

| Từ | Đến | Actor | Guard | Side effects |
|---|---|---|---|---|
| (tạo) | `NOT_REQUIRED` | Hệ thống | Không destructive hoặc môi trường tạm | — |
| (tạo) | `PENDING` | Hệ thống | Destructive trên môi trường dùng chung (BR-LAB-013) | Tạo approval request `subject_type=LAB_RUN` ở engine MOD-01, lưu `approval_request_id`; engine phát `identity.approval.requested` và Notification Center MOD-14 thông báo người duyệt |
| `PENDING` | `APPROVED` | Consumer `identity.approval.approved` (người duyệt là Super Admin ≠ người tạo, do engine kiểm tra) | `approvalRequestId` khớp; idempotent | `approved_by`, `approval_expires_at = now + 24h` |
| `PENDING` | `REJECTED` | Consumer `identity.approval.rejected` | Lý do bắt buộc (engine) | Run `CREATED → CANCELLED` (`APPROVAL_REJECTED`) |
| `PENDING` / `APPROVED` (chưa `RUNNING`) | `EXPIRED` | Job định kỳ của LAB | Quá 24 giờ | Run `CREATED → CANCELLED` (`APPROVAL_EXPIRED`); request `PENDING` được rút ở engine |

## 3. Test Scenario (`lab.test_scenarios.status`)

```mermaid
stateDiagram-v2
    [*] --> DRAFT
    DRAFT --> LOCKED
    DRAFT --> ARCHIVED
    LOCKED --> ARCHIVED
    ARCHIVED --> [*]
```

`DRAFT → LOCKED` khi run đầu tiên được tạo (BR-LAB-010); `LOCKED → DRAFT` không hợp lệ (409 `LAB_SCENARIO_LOCKED`) — tạo version mới; `ARCHIVED` khi không có run hoạt động.

## 4. Dataset (`lab.datasets.status`)

```mermaid
stateDiagram-v2
    [*] --> GENERATING
    GENERATING --> READY
    GENERATING --> FAILED
    READY --> PURGED
    FAILED --> [*]
    PURGED --> [*]
```

| Từ | Đến | Trigger | Guard | Side effects |
|---|---|---|---|---|
| `GENERATING` | `READY` | Job sinh xong | Checksum tính được | `checksum`, `row_counts` |
| `GENERATING` | `FAILED` | Lỗi sinh | — | Dọn dữ liệu đã ghi |
| `READY` | `PURGED` | PERM-LAB-006 | Không có run `RUNNING` dùng dataset | Xóa dữ liệu tổng hợp trong DB môi trường test; giữ metadata (BR-LAB-014) |

## 5. Điểm quy mô của run `SCALABILITY` (trạng thái trong `verdict_details.scalingCurve[].status`)

Không phải aggregate riêng; là tiến trình bên trong một run `RUNNING` (FEAT-LAB-014, BR-LAB-023).

```mermaid
stateDiagram-v2
    [*] --> PENDING
    PENDING --> WARMING_UP
    PENDING --> NOT_RUN
    WARMING_UP --> MEASURING
    WARMING_UP --> FAILED
    MEASURING --> MEASURED
    MEASURING --> FAILED
    MEASURED --> [*]
    FAILED --> [*]
    NOT_RUN --> [*]
```

| Từ | Đến | Trigger | Side effects |
|---|---|---|---|
| `PENDING` | `WARMING_UP` | Điểm trước kết thúc (hoặc điểm đầu tiên); với `SUT_REPLICAS`: replica healthy | Chunk mang `scaleLabel` của điểm |
| `PENDING` | `NOT_RUN` | `stopOnThresholdBreach` và điểm trước vượt ngưỡng; run bị abort/hết thời lượng | Điểm không có số đo |
| `WARMING_UP` | `MEASURING` | Hết warm-up (BR-LAB-009) | Bắt đầu tính metric của điểm |
| `WARMING_UP` / `MEASURING` | `FAILED` | Replica không healthy 120 s; runner lỗi cục bộ | Verdict run tối đa `INCONCLUSIVE` (EC-LAB-017) |
| `MEASURING` | `MEASURED` | Hết `holdSecondsPerPoint` | Kết quả `measured=true` cho điểm |

# Data Model — MOD-20 Transaction Time Machine (TTM)

> Trạng thái: **Proposed**. Bảng sở hữu theo [domain-model.md §2](../../08-system-design/domain-model.md): `state_snapshots`, `replay_sessions`, `compensations`; bổ sung đặc tả v2 (đề xuất, cần cập nhật domain-model §2/§7): `investigations`, `consistency_checks`. Bảng đọc: `domain_events`, `audit_logs` (shared kernel, INV-013).
> Quy ước: UUID PK, tiền `BIGINT` VND, `timestamptz` UTC, audit fields, `version`.

## 1. ER

```mermaid
erDiagram
    DOMAIN_EVENTS ||--o{ STATE_SNAPSHOTS : folded_into
    REPLAY_SESSIONS ||--o{ COMPENSATIONS : evidence_for
    INVESTIGATIONS ||--o{ REPLAY_SESSIONS : uses
    INVESTIGATIONS ||--o{ COMPENSATIONS : proposes
    CONSISTENCY_CHECKS }o--o| INVESTIGATIONS : opens
    DOMAIN_EVENTS {
        bigint sequence PK
        uuid event_id UK
        varchar aggregate_type
        uuid aggregate_id
        int aggregate_version
        varchar event_type
        uuid correlation_id
    }
    STATE_SNAPSHOTS {
        uuid id PK
        varchar aggregate_type
        uuid aggregate_id
        bigint at_sequence
        char state_hash
        varchar status
    }
    REPLAY_SESSIONS {
        uuid id PK
        varchar status
        varchar purpose
        bigint from_sequence
        bigint to_sequence
        varchar sandbox_schema
    }
    COMPENSATIONS {
        uuid id PK
        varchar type
        varchar status
        bigint amount_vnd
        uuid created_by
        uuid approver1_user_id
        uuid approval_request_id
        uuid investigation_id
    }
    INVESTIGATIONS {
        uuid id PK
        varchar code UK
        varchar status
        varchar source_type
        uuid source_ref
        jsonb failing_step
        jsonb impact_scope
        jsonb findings
    }
    CONSISTENCY_CHECKS {
        uuid id PK
        varchar status
        uuid performance_id
        uuid payment_reconciliation_item_id
        jsonb discrepancies
        uuid investigation_id
    }
```

## 2. Yêu cầu đối với shared kernel (TTM chỉ đọc)

Định nghĩa gốc ở [event-driven-design.md](../../08-system-design/event-driven-design.md), [data-dictionary.md](../../09-database/data-dictionary.md), [audit-logging.md](../../15-security/audit-logging.md). TTM **cần** các cột sau để hoạt động; nếu shared kernel không có, TTM không khả thi:

| Bảng | Cột cần | Lý do |
|---|---|---|
| `domain_events` | `sequence` (bigint, đơn điệu toàn cục), `event_id`, `event_type`, `schema_version`, `aggregate_type`, `aggregate_id`, `aggregate_version`, `occurred_at`, `recorded_at`, `correlation_id`, `causation_id`, `trace_id`, `actor_user_id`, `organization_id`, `payload` (jsonb) | Thứ tự (BR-TTM-010), upcasting (BR-TTM-017), tìm kiếm, scope |
| `domain_events` index | `(aggregate_type, aggregate_id, aggregate_version)` UNIQUE, `(correlation_id)`, `(trace_id)`, `(recorded_at)`, GIN trên khóa payload: `orderId`, `paymentId`, `ticketId`, `refundId`, `holdId`, `performanceId`, và (v2) `eventId`, `performanceSeatId`, `userId` | Search/timeline theo 10 khóa của đặc tả 20.2 (FEAT-TTM-001, 002) |
| `audit_logs` | `id`, `occurred_at`, `actor_type`, `actor_user_id`, `actor_role`, `actor_scope_type/id`, `module`, `action`, `resource_type`, `resource_id`, `organization_id`, `result`, `reason`, `before_state`, `after_state`, `correlation_id`, `trace_id`, `ip_address`, `user_agent`, `metadata` — định nghĩa gốc [audit-logging.md §1](../../15-security/audit-logging.md) (chưa có `correlation_id`: TTM yêu cầu bổ sung; tạm thời ghép theo `trace_id` + `resource_id`) | Audit trail (V.5: ai, lúc nào, tài nguyên, trước/sau, lý do, kết quả), hợp nhất timeline, bước lỗi của job (`actor_type = JOB`, `result = FAILED`) |

## 3. Bảng sở hữu

### 3.1. `state_snapshots`

| Cột | Kiểu | Null | Ràng buộc / Ghi chú |
|---|---|---|---|
| id | uuid | N | PK |
| aggregate_type | varchar(48) | N | Trong danh sách aggregate hỗ trợ |
| aggregate_id | uuid | N | |
| at_sequence | bigint | N | `≥ 1` |
| aggregate_version | int | N | |
| projector_version | varchar(16) | N | Phiên bản projector đã dùng |
| state | jsonb | Y | Null khi `PENDING/FAILED` |
| state_hash | char(64) | Y | SHA-256 state chuẩn hóa |
| status | varchar(16) | N | `PENDING`,`READY`,`FAILED`,`INVALIDATED` |
| trigger | varchar(16) | N | `AUTO` / `MANUAL` |
| error | text | Y | |
| created_at, created_by, updated_at, updated_by, version | | | |

UNIQUE (`aggregate_type`, `aggregate_id`, `at_sequence`, `projector_version`). Index: (`aggregate_type`, `aggregate_id`, `at_sequence` DESC) WHERE `status='READY'`.

### 3.2. `replay_sessions`

| Cột | Kiểu | Null | Ghi chú |
|---|---|---|---|
| id | uuid | N | PK |
| purpose | varchar(16) | N | `INVESTIGATION` / `WHAT_IF` / `RESIMULATION` (v2, FEAT-TTM-016) |
| status | varchar(16) | N | `CREATED`,`RUNNING`,`COMPLETED`,`FAILED`,`CANCELLED`,`EXPIRED` |
| scope | jsonb | N | `{performanceId?, correlationId?, aggregateTypes[]}` |
| from_sequence, to_sequence | bigint | N | CHECK `from_sequence < to_sequence` |
| estimated_events, applied_events | bigint | N | `applied ≤ estimated` khi COMPLETED |
| last_applied_sequence | bigint | Y | Checkpoint |
| pii_mode | varchar(16) | N | `MASKED` / `ANONYMIZED` |
| sandbox_schema | varchar(63) | Y | `ttm_sandbox_<id rút gọn>`; null sau khi drop |
| sandbox_bytes | bigint | Y | ≤ quota |
| incident_id | uuid | Y | Khóa logic RCV `incidents` |
| findings | jsonb | Y | RCA: `{version, rootCauseCategory, summary, evidence[], affectedAggregates[], recommendations[]}` — `Deprecated (ADR-014) → investigations.findings`; chỉ đọc cho dữ liệu cũ |
| investigation_id | uuid | Y | (v2) FK `investigations` |
| correlation_id | uuid | Y | (v2) Bắt buộc khi `RESIMULATION` |
| resimulation_result | jsonb | Y | (v2) `{reproduced, steps[{n, command, module, actualOutcome, resimulatedOutcome, diverged, stubCalls[]}]}` |
| what_if_results | jsonb | Y | `[{runAt, mutations[], diffSummary, invariantWarnings[]}]` |
| error | text | Y | |
| started_at, completed_at, expires_at | timestamptz | Y | |
| created_at, created_by, updated_at, updated_by, version | | | |

Index: (`created_by`, `status`) cho giới hạn phiên đồng thời; (`status`, `expires_at`) cho job dọn dẹp.

### 3.3. `compensations`

| Cột | Kiểu | Null | Ghi chú |
|---|---|---|---|
| id | uuid | N | PK |
| type | varchar(24) | N | `FINANCIAL` / `NON_FINANCIAL` (dẫn xuất từ action của steps) |
| status | varchar(20) | N | 8 trạng thái [state-machine.md §3](state-machine.md) |
| targets | jsonb | N | `[{aggregateType, aggregateId, expectedVersion}]` |
| steps | jsonb | N | `[{n, action, module, params, idempotencyKey, status, attempts, result, error}]`; 1–10 bước; action thêm `TICKET_ISSUE` (v2) |
| amount_vnd | bigint | N | ≥ 0; Σ tiền các bước tài chính |
| original_amount_vnd | bigint | Y | Số gốc để kiểm BR-TTM-006 |
| reason | text | N | 20–2000 ký tự |
| evidence_refs | jsonb | N | ≥ 1 (`incidentId`, `replaySessionId`, `traceId`, `auditLogId`, `eventSequence`) |
| replay_session_id | uuid | Y | FK `replay_sessions` |
| investigation_id | uuid | Y | (v2) FK `investigations` |
| approval_request_id | uuid | Y | (v2) Khóa logic `approval_requests` của MOD-01 (engine phê duyệt); bắt buộc từ khi submit |
| required_approvals | text[] | Y | `ACCOUNTANT`/`ADMIN`/`SUPER_ADMIN` |
| approver1_user_id, approver1_role, approver1_at | uuid / varchar / timestamptz | Y | CHECK `approver1_user_id <> created_by`. (v2) Bản sao từ quyết định của engine MOD-01 (`identity.approval.approved`), dùng để kiểm SOD-06 khi thực thi |
| approver2_user_id, approver2_role, approver2_at | | Y | CHECK ≠ `created_by` và ≠ `approver1_user_id` |
| rejection_reason | text | Y | Bắt buộc khi `REJECTED` |
| executed_by | uuid | Y | CHECK ≠ `approver1_user_id`, ≠ `approver2_user_id` |
| executed_at, completed_at | timestamptz | Y | |
| manual_retry_count | smallint | N | 0–3 |
| organization_id | uuid | Y | Scope cho Accountant cấp tổ chức |
| created_at, created_by, updated_at, updated_by, version | | | |

Index: (`status`, `created_at`) cho hàng đợi duyệt; (`organization_id`, `status`).

### 3.4. `investigations` (đặc tả v2 — FEAT-TTM-017, 018, 019)

| Cột | Kiểu | Null | Ghi chú |
|---|---|---|---|
| id | uuid | N | PK |
| code | varchar(20) | N | UNIQUE, ví dụ `INV-2026-000123` |
| title | varchar(200) | N | |
| status | varchar(16) | N | `OPEN`, `CONCLUDED`, `CLOSED`, `CANCELLED` ([state-machine.md §4](state-machine.md)) |
| source_type | varchar(16) | N | `SUPPORT_CASE`, `INCIDENT`, `ALERT`, `MANUAL` |
| source_ref | uuid | Y | Khóa logic: `support_cases.id` (MOD-09), `incidents.id` (MOD-12), `paymentId` (ALERT) |
| subject_keys | jsonb | N | `[{keyType, id}]`, 1–20 |
| organization_id | uuid | Y | Scope cho Accountant cấp tổ chức |
| assignee_id | uuid | Y | Operator phụ trách |
| failing_step | jsonb | Y | Kết quả FEAT-TTM-017 (template, version, steps, failingStep, seatOwnershipCheck, asOfSequence) |
| context_snapshots | jsonb | Y | Kết quả FEAT-TTM-014 đã đính vào hồ sơ |
| impact_scope | jsonb | Y | Tổng hợp FEAT-TTM-018 + `asOfSequence` + version; danh sách chi tiết đọc lại theo chữ ký, không lưu PII |
| findings | jsonb | Y | RCA (FEAT-TTM-007) có `version`; lịch sử version trong `findings_history` |
| findings_history | jsonb | Y | Các version cũ (append trong ứng dụng) |
| conclusion | text | Y | 20–4000; bắt buộc khi `CONCLUDED`/`CLOSED` |
| concluded_at, closed_at | timestamptz | Y | |
| reports | jsonb | Y | `[{reportId, formats[], createdAt, createdBy, storageKey}]` |
| created_at, created_by, updated_at, updated_by, version | | | |

UNIQUE (`code`); UNIQUE (`source_type`, `source_ref`) WHERE `source_type = 'ALERT'`. Index: (`status`, `assignee_id`), (`organization_id`, `status`), GIN trên `subject_keys`.

### 3.5. `consistency_checks` (đặc tả v2 — FEAT-TTM-015)

| Cột | Kiểu | Null | Ghi chú |
|---|---|---|---|
| id | uuid | N | PK |
| status | varchar(16) | N | `QUEUED`, `RUNNING`, `COMPLETED`, `FAILED` |
| performance_id | uuid | Y | Scope |
| payment_reconciliation_item_id | uuid | Y | Khóa logic `reconciliation_items` của MOD-08 (chỉ đọc) |
| from_at, to_at | timestamptz | Y | ≤ 7 ngày khi không có hai khóa trên |
| rules | text[] | N | ⊆ C1..C6 |
| partial | boolean | N | Một số luật lỗi |
| discrepancies | jsonb | Y | `[{type, severity, aggregates[], detectedAtSequence}]` |
| summary | jsonb | Y | Đếm theo loại |
| investigation_id | uuid | Y | Hồ sơ mở từ check |
| organization_id | uuid | Y | Scope |
| started_at, completed_at | timestamptz | Y | |
| created_at, created_by, updated_at, updated_by, version | | | |

Index: (`created_by`, `status`), (`performance_id`, `created_at` DESC).

### 3.6. Dữ liệu đọc thêm từ module khác (đặc tả v2, chỉ đọc qua query API/projector)

| Nguồn | Dùng cho |
|---|---|
| `order_items.unit_price`, `discount_amount`, `fee_amount`, `final_amount`; `price_locks`, `price_history` (BKG, PRC) | Facet PRICE (FEAT-TTM-014) |
| `performances.seat_map_version_id`; `seat_map_versions` (EVT, MAP) | Facet MAP_VERSION |
| Phiên bản `event_policies` (EVT); chính sách giá đã duyệt (PRC) | Facet POLICY |
| `approval_requests`, `approval_steps` (ACC) | Lịch sử phê duyệt trong audit (FEAT-TTM-012), quyết định compensation |
| `support_cases` (TKT) | Nguồn hồ sơ điều tra |
| `reconciliation_items`, sổ cái (PAY) | Luật C3, reconciliation trace |

## 4. Sandbox schema (tạm thời)

- Tên `ttm_sandbox_<sessionId>`, tạo bởi DB role `ttm_replay` (CREATE trên database, SELECT trên `domain_events`, không quyền trên schema vận hành).
- Bảng read model sandbox có cấu trúc tương tự bảng module sở hữu nhưng **không** FK sang schema vận hành. Bị drop theo BR-TTM-014.
- Lựa chọn thay thế: database instance riêng cho replay — quyết định mở (xem [technical-design.md](technical-design.md)).

## 5. Transaction boundaries

| Lệnh | Transaction |
|---|---|
| Tạo/submit/duyệt/hủy compensation | 1 transaction trên `compensations` (+ outbox), `SELECT … FOR UPDATE` khi duyệt |
| Thực thi bước | Gọi API module (transaction của module đó) → cập nhật `steps[n]` trong transaction TTM riêng; idempotency bảo đảm an toàn khi crash giữa hai transaction |
| Replay batch | Mỗi batch: transaction trên sandbox + cập nhật checkpoint `replay_sessions` |
| Submit compensation (v2) | Gọi engine MOD-01 tạo approval request (idempotent theo `compensationId`) → transaction TTM: `PENDING_APPROVAL` + `approval_request_id` + outbox `ttm.compensation.proposed`; MOD-01 lỗi → giữ `DRAFT`, 503 |
| Nhận `identity.approval.approved/rejected` (v2) | Inbox `processed_events` + conditional update `PENDING_APPROVAL → APPROVED/REJECTED` trong một transaction |
| Kết luận hồ sơ (v2) | Một transaction: `OPEN → CONCLUDED` + outbox `ttm.investigation.completed` |
| Nhận `payment.payment.orphaned` (v2) | Inbox + INSERT `investigations` (`ON CONFLICT` theo unique ALERT) |

## 6. Lifecycle & retention

| Dữ liệu | Lưu |
|---|---|
| `compensations` | Vĩnh viễn (tối thiểu theo yêu cầu kế toán, đề xuất 10 năm) |
| `replay_sessions` metadata + findings | 1 năm |
| Sandbox | 7 ngày |
| `state_snapshots` | Có thể xóa bất kỳ lúc nào (cache); giữ bản mới nhất mỗi aggregate |
| `investigations` + báo cáo | Đề xuất 5 năm (bằng chứng khiếu nại); file báo cáo theo retention lưu trữ MOD-14 — chờ pháp chế xác nhận |
| `consistency_checks` | 1 năm |

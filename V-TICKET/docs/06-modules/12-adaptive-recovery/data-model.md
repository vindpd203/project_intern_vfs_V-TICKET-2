# Data Model — MOD-12 Adaptive Recovery Engine (RCV)

> Trạng thái: **Proposed** — chưa có migration/database. Tên bảng và chủ sở hữu theo [domain-model.md §2](../../08-system-design/domain-model.md).
> Quy ước: UUID PK (UUIDv7), tiền `BIGINT` VND, `timestamptz` UTC, audit fields `created_at, created_by, updated_at, updated_by`, `version` cho optimistic lock.
> RCV **chỉ ghi** 7 bảng dưới đây (6 bảng gốc trừ `plan_approvals` — Deprecated (ADR-014) — cộng bảng mới `incident_activities` theo đặc tả v2; cần bổ sung vào domain-model §2). Tham chiếu sang bảng module khác (`performances`, `orders`, `tickets`, `payments`, `performance_seats`, `seat_holds`, `refunds`, `refund_batches`, `approval_requests`, `seat_map_change_requests`, `sim.runs`) là **khóa logic** (không FK vật lý xuyên module, theo [ADR-001](../../18-decisions/ADR-001-modular-monolith.md)).

## 1. ER

```mermaid
erDiagram
    INCIDENTS ||--o{ IMPACT_ASSESSMENTS : assessed_by
    INCIDENTS ||--o{ AFFECTED_BOOKINGS : affects
    INCIDENTS ||--o{ RECOVERY_PLANS : resolved_by
    RECOVERY_PLANS ||--o{ RECOVERY_OPTIONS : offers
    INCIDENTS ||--o{ INCIDENT_ACTIVITIES : logs
    RECOVERY_PLANS ||--o{ PLAN_APPROVALS : "approved_by (Deprecated)"
    RECOVERY_PLANS ||--o{ RECOVERY_OFFERS : sends
    RECOVERY_PLANS ||--o{ RECOVERY_PLANS : parent_of
    AFFECTED_BOOKINGS ||--o{ RECOVERY_OFFERS : receives
    RECOVERY_OPTIONS ||--o{ RECOVERY_OFFERS : based_on
    INCIDENTS {
        uuid id PK
        varchar reference_code UK
        uuid performance_id
        varchar type
        varchar scope_type
        varchar severity
        varchar status
        uuid assignee_user_id
        varchar sales_pause_state
        int version
    }
    INCIDENT_ACTIVITIES {
        uuid id PK
        uuid incident_id FK
        varchar activity_type
        uuid actor_user_id
        timestamptz created_at
    }
    IMPACT_ASSESSMENTS {
        uuid id PK
        uuid incident_id FK
        int assessment_version
        char inventory_version_hash
    }
    AFFECTED_BOOKINGS {
        uuid id PK
        uuid incident_id FK
        uuid order_id
        uuid owner_user_id
        varchar resolution_status
    }
    RECOVERY_PLANS {
        uuid id PK
        uuid incident_id FK
        uuid parent_plan_id FK
        varchar status
        uuid approval_request_id
        int revision
        bigint seed
    }
    RECOVERY_OPTIONS {
        uuid id PK
        uuid plan_id FK
        varchar strategy
        char assignment_hash
        bigint total_cost_vnd
    }
    RECOVERY_OFFERS {
        uuid id PK
        uuid plan_id FK
        uuid affected_booking_id FK
        varchar status
        timestamptz deadline_at
    }
    PLAN_APPROVALS {
        uuid id PK
        uuid plan_id FK
        varchar approval_type
        varchar decision
        uuid approver_user_id
    }
```

## 2. Bảng chi tiết

### 2.1. `incidents`

| Cột | Kiểu | Null | Ràng buộc / Ghi chú |
|---|---|---|---|
| id | uuid | N | PK |
| reference_code | varchar(32) | N | UNIQUE, dạng `INC-YYYYMMDD-NNNN` |
| organization_id | uuid | N | Tổ chức sở hữu sự kiện (scope phân quyền) |
| event_id | uuid | N | Khóa logic EVT |
| performance_id | uuid | Y | Khóa logic EVT; NULL chỉ khi `scope_type='EVENT'` (CHECK) — đặc tả v2 |
| type | varchar(32) | N | CHECK IN 11 giá trị (BR-RCV-026): `SECTION_CLOSURE`, `SEAT_DAMAGE`, `STAGE_CHANGE`, `SEAT_MAP_CHANGE`, `CAPACITY_REDUCTION`, `VENUE_CHANGE`, `EVENT_POSTPONEMENT`, `EVENT_CANCELLATION`, `PERFORMANCE_CANCELLATION`, `PAID_NO_TICKET`, `BOOKING_DATA_MISMATCH` |
| scope_type | varchar(16) | N | CHECK IN (`SECTIONS`,`SEATS`,`PERFORMANCE`,`EVENT`) — đặc tả v2 |
| severity_source | varchar(16) | N | `SUGGESTED` / `MANUAL` (BR-RCV-027) |
| source | varchar(16) | N | `MANUAL` / `SYSTEM`; `source_ref` varchar(128) Y — id event/change request/payment nguồn; partial UNIQUE (`source`,`source_ref`) WHERE `source='SYSTEM'` |
| target_performance_id | uuid | Y | Bắt buộc khi `VENUE_CHANGE` (CHECK) |
| type_params | jsonb | Y | `tierMapping`, `newCapacity`, `viewImpactSeatIds`, `closureSeatIds` theo loại |
| assignee_user_id, assigned_at | uuid, timestamptz | Y | Người xử lý chính (BR-RCV-028) |
| collaborator_user_ids | uuid[] | Y | ≤ 5 |
| sales_pause_state | varchar(16) | N | `NONE`,`REQUESTED`,`PAUSED`,`RESUMED` (BR-RCV-029), mặc định `NONE` |
| onsite | boolean | N | `true` khi báo cáo lúc suất `IN_PROGRESS` (BR-RCV-044) |
| refund_batch_id | uuid | Y | Khóa logic lô MOD-08 (lô RCV hoặc lô hủy sự kiện liên kết) |
| investigation_ref | varchar(64) | Y | Mã điều tra MOD-20 |
| severity | varchar(16) | N | CHECK IN (`LOW`,`MEDIUM`,`HIGH`,`CRITICAL`) |
| status | varchar(16) | N | CHECK IN (`REPORTED`,`ASSESSING`,`PLANNING`,`RESOLVING`,`RESOLVED`,`CLOSED`,`DISMISSED`) |
| section_ids | uuid[] | Y | Bắt buộc `cardinality ≥ 1` khi `scope_type='SECTIONS'`; khóa logic `map_sections` |
| seat_ids | uuid[] | Y | Bắt buộc khi `scope_type='SEATS'` (≤ 500) |
| description | text | N | 10–2000 ký tự |
| evidence_urls | text[] | Y | ≤ 10 |
| detected_at | timestamptz | N | ≤ now() |
| reported_by, confirmed_by | uuid | N / Y | |
| confirmed_at, dismissed_at, resolved_at, closed_at | timestamptz | Y | |
| dismissed_reason | text | Y | Bắt buộc khi `DISMISSED` (CHECK) |
| root_cause, lessons_learned | text | Y | Bắt buộc trước `CLOSED` |
| report_payload | jsonb | Y | Báo cáo sau sự cố (bất biến sau `CLOSED`) |
| audit fields + version | | N | |

Index: `(performance_id, status)`, `(organization_id, status, created_at DESC)`, `(status) WHERE status NOT IN ('CLOSED','DISMISSED')`, `(assignee_user_id, status)`, `(event_id, type)`.

### 2.1a. `incident_activities` (append-only, đặc tả v2)

| Cột | Kiểu | Null | Ràng buộc / Ghi chú |
|---|---|---|---|
| id | uuid | N | PK |
| incident_id | uuid | N | FK `incidents` |
| activity_type | varchar(32) | N | CHECK IN (`ASSIGNED`,`NOTE`,`MILESTONE`,`LINK`,`STATUS_CHANGED`,`SALES_PAUSE_REQUESTED`,`SEVERITY_CHANGED`,`RECLASSIFIED`) |
| content | text | Y | ≤ 4000 ký tự |
| link_ref | varchar(200) | Y | Bắt buộc khi `LINK` |
| payload | jsonb | Y | Giá trị trước/sau với loại hệ thống |
| actor_user_id | uuid | Y | NULL khi hệ thống ghi |
| created_at | timestamptz | N | |

DB role RCV chỉ có INSERT/SELECT (không UPDATE/DELETE). Index `(incident_id, created_at)`. Đây là timeline nghiệp vụ của incident; audit log chuẩn vẫn ghi qua AuditService (kernel).

### 2.2. `impact_assessments`

| Cột | Kiểu | Ghi chú |
|---|---|---|
| id | uuid | PK |
| incident_id | uuid | FK `incidents` |
| assessment_version | int | UNIQUE (`incident_id`, `assessment_version`) |
| affected_seat_count, sold_seat_count, held_seat_count, available_seat_count | int | ≥ 0 |
| payment_pending_seat_count, maintenance_seat_count, reserved_seat_count, recovery_hold_seat_count, blocked_seat_count | int | ≥ 0 — đủ 8 trạng thái ghế chuẩn (đặc tả v2) |
| compensation_estimate_vnd | bigint | ≥ 0; dự toán theo policy bồi hoàn |
| map_diff | jsonb | Y; chỉ `SEAT_MAP_CHANGE`: `{removed, tierChanged, moved, added}` theo `seat_key` |
| affected_order_count, affected_ticket_count, affected_group_count, accessibility_seat_count | int | ≥ 0 |
| paid_value_vnd | bigint | ≥ 0 |
| supply_by_tier | jsonb | `[{tierId, availableCount, recoveryHoldCount}]` (đặc tả v2: `reservedCount` → `recoveryHoldCount`; cung chỉ tính ghế `AVAILABLE`) |
| feasibility_hint | varchar(16) | `ENOUGH`/`PARTIAL`/`NONE`/`NO_IMPACT` |
| inventory_version_hash | char(64) | SHA-256 của (seatId, version) tồn kho đọc được |
| created_at, created_by | | Bất biến (không UPDATE) |

### 2.3. `affected_bookings`

| Cột | Kiểu | Ghi chú |
|---|---|---|
| id | uuid | PK |
| incident_id, assessment_id | uuid | FK |
| order_id, owner_user_id | uuid | UNIQUE (`incident_id`, `order_id`, `owner_user_id`) — BR-RCV-005 |
| case_kind | varchar(24) | `SEAT_AFFECTED` (mặc định), `PAID_NO_TICKET`, `DATA_MISMATCH`, `SCHEDULE_CHANGE` — đặc tả v2 |
| payment_id | uuid | Y; khóa logic `payments`; partial UNIQUE WHERE `case_kind='PAID_NO_TICKET'` |
| discrepancy | jsonb | Y; mô tả sai lệch theo nguồn (đơn/ghế/vé/thanh toán) |
| alternative_request_count | smallint | 0–2 (BR-RCV-038) |
| ticket_ids, seat_ids, tier_ids | uuid[] | Cùng cardinality = `group_size` |
| outside_seat_ids | uuid[] | Ghế cùng đơn/chủ ngoài khu vực |
| group_size | smallint | CHECK 1–50 (đơn có `booking.override` có thể > 6) |
| needs_accessibility | boolean | |
| paid_amount_vnd | bigint | ≥ 0, tổng paid các item bị ảnh hưởng |
| refund_only | boolean | Không có ứng viên khả thi |
| resolution_status | varchar(24) | `PENDING`,`OFFERED`,`REISSUED`,`REFUNDED`,`NO_ACTION`,`RESOLUTION_FAILED`; đặc tả v2 thêm `KEPT` (giữ vé khi hoãn), `FULFILLED` (thanh toán muộn được phát hành vé gốc), `CORRECTED` (sai lệch đã khắc phục) |
| resolution_attempts | smallint | ≥ 0 |
| audit fields + version | | |

Index: `(incident_id, resolution_status)`, `(owner_user_id)`.

### 2.4. `recovery_plans`

| Cột | Kiểu | Ghi chú |
|---|---|---|
| id | uuid | PK |
| incident_id | uuid | FK |
| parent_plan_id | uuid | FK self, null với plan gốc |
| round | smallint | 0 với plan gốc; CHECK `round ≤ 2` |
| status | varchar(20) | 9 trạng thái `DRAFT`, `SIMULATED`, `PENDING_APPROVAL`, `APPROVED`, `REJECTED`, `EXECUTING`, `COMPLETED`, `FAILED`, `SUPERSEDED` ([state-machine.md §2](state-machine.md)) |
| strategies | text[] | 1–5 phần tử, không trùng |
| seed | bigint | Lưu để tái lập (BR-RCV-022) |
| params | jsonb | `maxUpgradeTiers`, `allowDowngrade`, `k`, `solverTimeoutSeconds`, `acceptanceRateAssumption` |
| default_action_on_expiry | varchar(24) | `REFUND` / `ACCEPT_REPLACEMENT` |
| selected_option_id | uuid | FK `recovery_options`, bắt buộc từ `PENDING_APPROVAL` |
| dry_run_engine | varchar(16) | `INTERNAL` (Phase 4) / `TWIN` (Phase 5, MOD-19) |
| simulation_run_id | uuid | Khóa logic `sim.runs` (chỉ khi `TWIN`) |
| dry_run_result | jsonb | |
| dry_run_at | timestamptz | |
| inventory_version_hash | char(64) | |
| requires_financial_approval | boolean | |
| approval_request_id | uuid | Khóa logic `approval_requests` (MOD-01, `subject_type=RECOVERY_PLAN`) — thay `plan_approvals` |
| approved_envelope | jsonb | Biên đã duyệt (tổng chi phí, số nâng hạng, số refund) dùng khi tính lại tăng dần (BR-RCV-038/039) |
| revision | int | Tăng mỗi lần tính lại tăng dần (không đổi trạng thái plan) |
| target_performance_id | uuid | Y; sao chép từ incident `VENUE_CHANGE` |
| includes_bulk_refund | boolean | Số refund ≥ ngưỡng lô (BR-RCV-043) |
| submitted_by, executed_by | uuid | |
| submitted_at, approved_at, executed_at, completed_at | timestamptz | |
| audit fields + version | | |

Unique partial: `(incident_id) WHERE parent_plan_id IS NULL AND status IN ('DRAFT','SIMULATED','PENDING_APPROVAL','APPROVED','EXECUTING')` (BR-RCV-013); `(parent_plan_id) WHERE status IN (…non-terminal…)`.

### 2.5. `recovery_options` (bất biến)

| Cột | Kiểu | Ghi chú |
|---|---|---|
| id | uuid | PK |
| plan_id | uuid | FK; UNIQUE (`plan_id`, `strategy`) |
| strategy | varchar(32) | `MINIMIZE_COST`,`MAXIMIZE_SATISFACTION`,`MAXIMIZE_REALLOCATED`,`MINIMIZE_GROUP_SEPARATION`,`BALANCED`,`REFUND_ONLY` |
| feasibility | varchar(16) | `FEASIBLE` / `INFEASIBLE` |
| algorithm | varchar(16) | `GREEDY`,`HUNGARIAN`,`MCMF`,`REFUND_ONLY` |
| fallback_used | boolean | |
| solver_ms | int | |
| assignment_payload | jsonb | `[{affectedBookingId, action: REASSIGN/REFUND, seatIds[], tierId, tierDelta, split, priceDiffRefundVnd, compensationCreditVnd, satisfaction}]` |
| assignment_hash | char(64) | SHA-256 payload chuẩn hóa |
| candidate_summary | jsonb | Top-K ứng viên mỗi booking (phục vụ FEAT-RCV-004) |
| reallocated_count, refund_count, group_separation_count, upgrade_count, downgrade_count | int | ≥ 0 |
| fragmentation_orphan_count, obstructed_view_count | int | ≥ 0 — đặc tả v2 (ghế lẻ phát sinh theo MOD-17; ghế tầm nhìn hạn chế) |
| avg_satisfaction | numeric(5,4) | 0–1 |
| refund_total_vnd, price_diff_refund_vnd, compensation_credit_vnd, upgrade_opportunity_cost_vnd, total_cost_vnd | bigint | ≥ 0; `total = tổng 4 thành phần` (CHECK) |
| created_at, created_by | | DB role RCV không có UPDATE trên bảng này |

### 2.6. `recovery_offers`

| Cột | Kiểu | Ghi chú |
|---|---|---|
| id | uuid | PK |
| plan_id, option_id, affected_booking_id | uuid | FK |
| owner_user_id | uuid | Người duy nhất được phản hồi |
| offer_type | varchar(24) | `REPLACEMENT` / `REFUND` / `POSTPONEMENT_CHOICE` (đặc tả v2) |
| optional | boolean | `true` với ghế chỉ giảm tầm nhìn (BR-RCV-031) |
| target_performance_id | uuid | Y; offer đổi địa điểm |
| revision, previous_offer_id | int, uuid | Offer thay thế sau `REQUEST_ALTERNATIVE` (BR-RCV-038) |
| obstructed_view | boolean | Ghế đề xuất có hạn chế tầm nhìn |
| proposed_seat_ids | uuid[] | Rỗng khi `REFUND` |
| proposed_tier_id | uuid | |
| tier_delta | smallint | −2..1 |
| split | boolean | |
| price_diff_refund_vnd, compensation_credit_vnd, refund_amount_vnd | bigint | ≥ 0 |
| default_action | varchar(24) | Sao chép từ plan tại lúc gửi; thêm `KEEP_TICKET` (offer hoãn/tùy chọn) |
| status | varchar(16) | `OFFERED`,`ACCEPTED`,`DECLINED`,`EXPIRED` |
| decline_reason | varchar(32) | `REFUND`,`ALTERNATIVE_REQUESTED`,`PERFORMANCE_CANCELLED` |
| choice | varchar(16) | Y; offer `POSTPONEMENT_CHOICE`: `KEEP_TICKET`/`REFUND` |
| split_consent | boolean | Bắt buộc true khi ACCEPT và `split=true` |
| deadline_at, sent_at, responded_at | timestamptz | |
| response_idempotency_key | varchar(64) | |
| recovery_hold_id | uuid | Khóa logic `seat_holds` (type RECOVERY) |
| new_ticket_ids | uuid[] | |
| refund_id | uuid | Khóa logic `refunds` |
| delivery_status | varchar(16) | `PENDING`,`SENT`,`FAILED` |
| resend_count | smallint | 0–3 |
| reminders_sent | text[] | `HALF_WINDOW`, `T_MINUS_2H` |
| audit fields + version | | |

Unique partial: `(affected_booking_id) WHERE status='OFFERED'`. Index: `(status, deadline_at) WHERE status='OFFERED'` (expiry job), `(owner_user_id, created_at DESC)`.

### 2.7. `plan_approvals` (append-only) — Deprecated (ADR-014) → `approval_requests`/`approval_steps` (MOD-01)

> Không tạo bảng này. Phê duyệt plan dùng engine MOD-01 (`subject_type=RECOVERY_PLAN` (gồm nâng hạng miễn phí), `REFUND_BATCH`); `recovery_plans.approval_request_id` giữ tham chiếu. Định nghĩa dưới đây giữ lại để truy vết.

| Cột | Kiểu | Ghi chú |
|---|---|---|
| id | uuid | PK |
| plan_id | uuid | FK; UNIQUE (`plan_id`, `approval_type`) |
| approval_type | varchar(16) | `BUSINESS` / `FINANCIAL` |
| decision | varchar(16) | `APPROVED` / `REJECTED` |
| approver_user_id | uuid | ≠ `recovery_plans.created_by`, `submitted_by` (trigger + domain) |
| approver_role | varchar(32) | `ORGANIZER` / `ACCOUNTANT` |
| comment | text | Bắt buộc khi `REJECTED` |
| decided_at, created_at | timestamptz | |

## 3. Transaction boundaries

| Lệnh | Trong một transaction RCV | Ngoài transaction (saga/Outbox) |
|---|---|---|
| Confirm incident | UPDATE incident + INSERT outbox | Lệnh block/lock tới BKG/TKT (idempotent) |
| Tạo plan | INSERT plan + options | Solver chạy trước, ngoài transaction |
| Submit | UPDATE plan sau khi BKG xác nhận hold | Gọi BKG tạo hold RECOVERY trước (đồng bộ, all-or-nothing) |
| Approve | ~~INSERT approval~~ (Deprecated (ADR-014)); nhận `identity.approval.approved/rejected` → UPDATE plan (khóa dòng `FOR UPDATE`, idempotent theo `approvalRequestId`) | Thông báo qua MOD-14 |
| Submit (đặc tả v2) | UPDATE plan + tạo approval request MOD-01 cùng transaction qua `ApprovalSubjectPort` | — |
| Activity | INSERT `incident_activities` cùng transaction với thay đổi incident | — |
| Tính lại tăng dần | UPDATE `revision` plan + INSERT offer mới + UPDATE offer cũ (`DECLINED`) | Hold RECOVERY mới qua BKG trước |
| Execute | UPDATE plan, incident + INSERT offers (batch 500/transaction) | Thông báo qua Outbox |
| Respond | Conditional UPDATE offer + affected_booking + outbox | Saga reissue/refund |

## 4. Lifecycle & retention

- `incidents`, `incident_activities`, `recovery_options` (payload), `recovery_offers` (và `plan_approvals` nếu từng tồn tại — Deprecated (ADR-014)): lưu tối thiểu 5 năm (dữ liệu liên quan tài chính) — đề xuất, xác nhận ở [data-lifecycle.md](../../09-database/data-lifecycle.md).
- PII không lưu trong bảng RCV ngoài `owner_user_id`; liên hệ khách đọc từ ACC khi gửi thông báo.

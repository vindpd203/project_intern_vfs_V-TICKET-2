# Data Model — MOD-06 SSA

> Trạng thái: **Đề xuất (Planned)** — chưa có migration có phiên bản.
> Quy ước: [docs/README §7](../../README.md#7-quy-ước-kỹ-thuật-dùng-chung-trong-tài-liệu) — bảng `snake_case` số nhiều, PK UUID (UUIDv7), tiền `BIGINT` VND, `timestamptz` UTC, audit fields `created_at, created_by, updated_at, updated_by`.
> SSA **không** sở hữu dữ liệu ghế. Bảng SSA chỉ là log và cấu hình (thuật toán là hàm thuần — [domain-model §2](../../08-system-design/domain-model.md#2-thực-thể-chính-và-module-sở-hữu)).

## 1. Thực thể

| Bảng | Có trong domain-model? | Vai trò | Ghi bởi |
|---|---|---|---|
| `allocation_requests` | Có (SSA/GSO) | Một yêu cầu phân bổ cho **một nhóm** | Chỉ adapter SSA qua AllocationHistoryPort, nguồn riêng cho MOD-15/18/12 |
| `allocation_results` | Có (SSA/GSO) | Phương án xếp hạng của một request (bất biến) | Như trên |
| `allocation_policies` | Có ([domain-model §7](../../08-system-design/domain-model.md#7-bổ-sung-từ-tài-liệu-module-20122026), mức đề xuất) | Trọng số, chế độ ghế lẻ theo sự kiện + mặc định nền tảng | SSA |
| `allocation_suspensions` | Có (domain-model §7, mức đề xuất) | Lịch sử tạm dừng gợi ý theo performance | SSA |

Bảng batch (`allocation_batches`, `allocation_batch_items`, …) thuộc MOD-15: [data-model MOD-15](../15-global-seat-optimization/data-model.md).

Đồng bộ đặc tả v2 (ADR-014) **không thêm bảng mới**; chỉ thêm cột cho nhu cầu chi tiết (FEAT-SSA-014), chế độ lựa chọn (FEAT-SSA-015), dạng tách (FEAT-SSA-016), phương án thay thế (FEAT-SSA-017), kiểm tra lại (FEAT-SSA-018), điểm hiển thị và mã lý do (BR-SSA-035). SSA vẫn chỉ **đọc** `performance_seats` (8 trạng thái — [domain-model §3.4](../../08-system-design/domain-model.md#34-performance-seat-performance_seats--mod-04)).

## 2. ER

```mermaid
erDiagram
    PERFORMANCES ||--o{ ALLOCATION_REQUESTS : "scopes"
    USERS ||--o{ ALLOCATION_REQUESTS : "requests"
    ALLOCATION_REQUESTS ||--o{ ALLOCATION_RESULTS : "produces"
    ALLOCATION_REQUESTS |o--o| ALLOCATION_REQUESTS : "retry_of"
    ALLOCATION_REQUESTS |o--o{ ALLOCATION_REQUESTS : "alternative_of"
    ALLOCATION_BATCHES |o--o{ ALLOCATION_REQUESTS : "groups"
    EVENTS ||--o| ALLOCATION_POLICIES : "configures"
    ALLOCATION_POLICIES ||--o{ ALLOCATION_REQUESTS : "applied_to"
    PERFORMANCES ||--o{ ALLOCATION_SUSPENSIONS : "suspends"

    ALLOCATION_REQUESTS {
        uuid id PK
        uuid performance_id FK
        uuid user_id FK
        varchar source
        uuid batch_id FK
        uuid retry_of_request_id FK
        uuid alternative_of_request_id FK
        smallint quantity
        bigint budget_vnd
        bigint per_ticket_budget_vnd
        varchar selection_mode
        varchar status
        jsonb policy_snapshot
        timestamptz snapshot_at
        uuid hold_id
        uuid selected_result_id FK
    }
    ALLOCATION_RESULTS {
        uuid id PK
        uuid request_id FK
        smallint rank
        uuid_array seat_ids
        bigint total_price_vnd
        numeric score
        jsonb score_breakdown
        smallint orphan_delta
        smallint orphan_created
        boolean is_split
        varchar split_shape
        char label
        smallint display_score
    }
    ALLOCATION_POLICIES {
        uuid id PK
        uuid event_id FK
        jsonb weights
        varchar orphan_policy
        smallint max_options
        text_array enabled_modes
        integer version
    }
    ALLOCATION_SUSPENSIONS {
        uuid id PK
        uuid performance_id FK
        varchar status
        text reason
        timestamptz auto_resume_at
    }
```

## 3. Chi tiết bảng

### 3.1. `allocation_requests`

| Cột | Kiểu | Null | Ràng buộc / Ghi chú |
|---|---|---|---|
| id | uuid | N | PK, UUIDv7 (sinh trước khi tính để trả `requestId`) |
| performance_id | uuid | N | FK `performances.id` |
| user_id | uuid | Y | FK `users.id`; null khi source `SIM`/`RCV` không gắn khách |
| source | varchar(16) | N | CHECK IN (`SSA_SUGGEST`,`SSA_EVALUATE`,`SSA_PREVIEW`,`GSO_BATCH`,`REC`,`RCV`,`SIM`) |
| batch_id | uuid | Y | FK `allocation_batches.id` (MOD-15); CHECK (`source`='GSO_BATCH') = (`batch_id` IS NOT NULL) |
| retry_of_request_id | uuid | Y | FK `allocation_requests.id` |
| alternative_of_request_id | uuid | Y | FK `allocation_requests.id` — request gốc khi tạo bằng API-SSA-012 hoặc khi thay thế sau kiểm tra lại (FEAT-SSA-017/018) |
| alternative_depth | smallint | N | Mặc định 0; CHECK 0..3 (`allocation.max_alternative_depth`) |
| excluded_seat_ids | uuid[] | N | Mặc định `'{}'`; ghế đã hiển thị trong chuỗi thay thế (BR-SSA-033) |
| quantity | smallint | N | CHECK BETWEEN 1 AND 50 (chặn kỹ thuật; giới hạn nghiệp vụ do policy — BR-SSA-001) |
| budget_vnd | bigint | Y | CHECK ≥ 0 |
| per_ticket_budget_vnd | bigint | Y | CHECK ≥ 0 (BR-SSA-026) |
| tier_ids | uuid[] | N | Mặc định `'{}'` = mọi hạng |
| section_ids | uuid[] | N | Mặc định `'{}'` = mọi khu (BR-SSA-027) |
| max_stage_distance_m | numeric(7,2) | Y | CHECK > 0 AND ≤ 1000 (BR-SSA-028) |
| selection_mode | varchar(20) | N | Mặc định `BALANCED`; CHECK IN (`BEST_AVAILABLE`,`CHEAPEST`,`BEST_VIEW`,`CLOSEST_TO_STAGE`,`FAMILY`,`GROUP`,`ACCESSIBILITY`,`BALANCED`) (BR-SSA-030) |
| preference_flags | jsonb | N | `{preferCenter, preferAisle, preferTogether}` (BR-SSA-029) |
| accessibility_type | varchar(12) | Y | `WHEELCHAIR`/`EASY_ACCESS`; bắt buộc khi `accessibility_count` > 0 |
| preference_profile | varchar(16) | Y | Deprecated (ADR-014) → `selection_mode`; không ghi ở request mới (chưa có dữ liệu thật vì chưa cài đặt) |
| accessibility_count | smallint | N | Mặc định 0; CHECK 0 ≤ x ≤ quantity |
| allow_split | boolean | N | Mặc định false |
| policy_id | uuid | Y | FK `allocation_policies.id` |
| policy_version | integer | Y | Version policy tại thời điểm tính |
| policy_snapshot | jsonb | N | Trọng số thực dùng (sau chế độ + cờ), `rankingRule`, `modeConstraints`, `splitShapes`, `orphanPolicy`, `diversifyEpsilon`, `degradedCriteria`, `scoringVersion`, `algorithmVersion`, `k_min`, seed và phiên bản PRNG |
| seat_map_version_id | uuid | N | Version dùng để tính static score |
| snapshot_at | timestamptz | N | Thời điểm snapshot tồn kho |
| status | varchar(16) | N | CHECK IN (`SUGGESTED`,`PARTIAL`,`NO_RESULT`,`FAILED`,`EVALUATED`,`PREVIEWED`,`HELD`,`STALE`,`ABANDONED`,`BATCHED`) — [state-machine.md](state-machine.md) |
| partial | boolean | N | true nếu hết thời gian |
| relaxation_hints | jsonb | Y | Chỉ khi `NO_RESULT` |
| error_code | varchar(64) | Y | Khi `FAILED` |
| duration_ms | integer | N | Thời gian tính (không gồm I/O) |
| windows_scanned | integer | N | Số cửa sổ đã xét (đo thuật toán) |
| hold_id | uuid | Y | Tham chiếu logic `seat_holds.id` (MOD-04) — **không FK** chéo module; UNIQUE partial `WHERE hold_id IS NOT NULL` |
| selected_result_id | uuid | Y | FK `allocation_results.id` |
| late_outcome | boolean | N | Mặc định false (state-machine §1.4) |
| compared_at | timestamptz | Y | Lần so sánh gần nhất |
| rechecked_at | timestamptz | Y | Lần kiểm tra lại gần nhất (API-SSA-013) |
| recheck_count | smallint | N | Mặc định 0 |
| resolved_at | timestamptz | Y | Khi sang HELD/STALE/ABANDONED |
| created_at, created_by, updated_at, updated_by | | | Audit fields; `created_by` = user hoặc `SYSTEM:<module>` |

### 3.2. `allocation_results`

| Cột | Kiểu | Null | Ràng buộc / Ghi chú |
|---|---|---|---|
| id | uuid | N | PK (= `optionId` trong API) |
| request_id | uuid | N | FK `allocation_requests.id` ON DELETE CASCADE |
| rank | smallint | N | CHECK ≥ 1; UNIQUE (`request_id`, `rank`) |
| seat_ids | uuid[] | N | `performance_seats.id`, sắp theo vị trí; CHECK `cardinality(seat_ids)` BETWEEN 1 AND 50 |
| total_price_vnd | bigint | N | CHECK ≥ 0; giá tham khảo (BR-SSA-003) |
| score | numeric(7,6) | N | CHECK 0 ≤ score ≤ 1 |
| score_breakdown | jsonb | N | `{distance, viewingAngle, adjacency, price, fragmentation, accessibility}` mỗi giá trị ∈ [0,1] |
| orphan_delta | smallint | N | v2: CHECK BETWEEN −3 AND 6. Đề xuất v3: −18..36 theo algorithms §7 |
| orphan_created | smallint | N | = max(0, orphan_delta) — cột MOD-15 dùng cho chỉ số |
| is_split | boolean | N | = (`split_shape` ≠ `NONE`) |
| split_shape | varchar(16) | N | Mặc định `NONE`; CHECK IN (`NONE`,`TWO_ROWS`,`SAME_ROW_AISLE`,`MULTI_ROW`) (BR-SSA-031) |
| label | varchar(2) | N | A, B, C… theo `rank` (BR-SSA-035) |
| display_score | smallint | N | round(100·`score`); CHECK 0..100 |
| reason_codes | text[] | N | Mã lý do từ danh mục cố định (BR-SSA-035), MOD-18 render |
| alternative_kind | varchar(16) | Y | `NEXT_BEST`/`CHEAPER`/`CLOSER`/`OTHER_SECTION`/`REPLACEMENT` khi request là phương án thay thế |
| fragmentation_source | varchar(8) | N | `FRG`/`LOCAL` (BR-SSA-032) |
| created_at, created_by | | | Bảng bất biến: không có `updated_*` |

### 3.3. `allocation_policies`

| Cột | Kiểu | Null | Ràng buộc / Ghi chú |
|---|---|---|---|
| id | uuid | N | PK |
| event_id | uuid | Y | FK `events.id`; UNIQUE; null = mặc định nền tảng (UNIQUE partial index `ON ((true)) WHERE event_id IS NULL` → tối đa 1 dòng) |
| weights | jsonb | N | Trọng số chế độ `BALANCED`; 6 khóa bắt buộc; CHECK từng giá trị ∈ [0,1]; tổng = 1 kiểm tra ở domain (BR-SSA-019) |
| orphan_policy | varchar(10) | N | CHECK IN (`PENALIZE`,`AVOID`,`ALLOW`) |
| orphan_avoid_tolerance | numeric(4,3) | N | Mặc định 0.050; CHECK 0..0.2 |
| max_options | smallint | N | Mặc định 3; CHECK 1..5 |
| enabled_profiles | text[] | Y | Deprecated (ADR-014) → `enabled_modes` |
| enabled_modes | text[] | N | Mặc định 8 chế độ; CHECK chứa `BEST_AVAILABLE` và `BALANCED` (BR-SSA-030) |
| focal_point | jsonb | Y | `{x, y}` theo hệ tọa độ seat map; null = tâm cạnh trước `STAGE` |
| diversify_epsilon | numeric(4,3) | N | Mặc định 0.020; CHECK 0..0.1 |
| change_reason | text | Y | Bắt buộc khi có performance `ON_SALE` |
| version | integer | N | Optimistic lock |
| created_at, created_by, updated_at, updated_by | | | |

### 3.4. `allocation_suspensions`

| Cột | Kiểu | Null | Ràng buộc / Ghi chú |
|---|---|---|---|
| id | uuid | N | PK |
| performance_id | uuid | N | FK `performances.id`; UNIQUE partial (`performance_id`) `WHERE status='ACTIVE'` |
| status | varchar(8) | N | CHECK IN (`ACTIVE`,`LIFTED`) |
| reason | text | N | 10–500 ký tự |
| auto_resume_at | timestamptz | Y | ≤ `created_at` + 24h |
| lifted_at | timestamptz | Y | |
| lifted_by | uuid | Y | null + `lift_source='SYSTEM'` khi tự mở |
| lift_source | varchar(8) | Y | `USER`/`SYSTEM` |
| created_at, created_by, updated_at, updated_by | | | `created_by` = người tạm dừng |

## 4. Index

| Bảng | Index | Phục vụ |
|---|---|---|
| allocation_requests | (`performance_id`, `created_at` DESC) | API-SSA-008, chỉ số |
| allocation_requests | (`user_id`, `performance_id`, `created_at` DESC) | Rate limit dự phòng, lịch sử khách |
| allocation_requests | (`created_at`) partial `WHERE status IN ('SUGGESTED','PARTIAL','EVALUATED')` | Job ABANDONED |
| allocation_requests | (`batch_id`) partial `WHERE batch_id IS NOT NULL` | MOD-15 |
| allocation_requests | UNIQUE (`hold_id`) partial `WHERE hold_id IS NOT NULL` | Consumer idempotent |
| allocation_requests | (`alternative_of_request_id`) partial `WHERE alternative_of_request_id IS NOT NULL` | Đếm độ sâu chuỗi thay thế, chỉ số `alternativeUsageRate` |
| allocation_requests | (`performance_id`, `selection_mode`, `created_at`) | `modeDistribution` (API-SSA-009) |
| allocation_results | UNIQUE (`request_id`, `rank`) | Đọc phương án |
| allocation_suspensions | UNIQUE (`performance_id`) partial `WHERE status='ACTIVE'` | Guard + chống tạm dừng trùng |

## 5. Ownership, lifecycle, retention

| Dữ liệu | Owner | Lifecycle | Retention (đề xuất) |
|---|---|---|---|
| `allocation_requests` (source SSA_*) | SSA | [state-machine.md](state-machine.md) | Partition theo tháng (`created_at`), giữ 90 ngày, sau đó chỉ còn chỉ số tổng hợp; MOD-11 export ẩn danh trước khi xóa |
| `allocation_results` (source SSA_*) | SSA | Bất biến | Kết quả không được chọn xóa sau `allocation.result_retention_hours` (24h); kết quả được chọn (`selected_result_id`) giữ theo request |
| Dòng `GSO_BATCH`/`RCV`/`REC` | SSA qua AllocationHistoryPort | Theo module nguồn | Theo module đó (không bị job SSA xóa) |
| Dòng `SIM` | MOD-19 | — | Chỉ ghi vào schema `sim` (INV-012) — bảng tương ứng `sim.allocation_requests` cùng cấu trúc |
| `allocation_policies` | SSA | Cập nhật có version | Vĩnh viễn; lịch sử qua `audit_logs` |
| `allocation_suspensions` | SSA | ACTIVE → LIFTED | 1 năm |

Cột `user_id` là dữ liệu cá nhân gián tiếp → xử lý theo [data-protection.md](../../15-security/data-protection.md) (ẩn danh khi xuất cho Analyst — BR-SSA-020); khi nhận `identity.user.deleted` (MOD-01) → `user_id = null`.

## 6. Transaction boundaries

| Giao dịch | Nội dung | Isolation |
|---|---|---|
| T1 Ghi log gợi ý | INSERT 1 `allocation_requests` + ≤ 5 `allocation_results` (multi-row) | READ COMMITTED; không khóa dòng nào của MOD-04 |
| T2 Cập nhật kết quả | Consumer `booking.hold.created`: UPDATE … `SET status='HELD', hold_id=…` `WHERE id=… AND hold_id IS NULL` | READ COMMITTED, idempotent |
| T3 Đánh dấu STALE | UPDATE request cũ trong cùng T1 của request mới | Cùng T1 |
| T4 Cập nhật policy | UPDATE `allocation_policies` `WHERE id=… AND version=:v` + INSERT `audit_logs` + INSERT `outbox_messages` | Một transaction |
| T5 Tạm dừng/mở lại | INSERT/UPDATE `allocation_suspensions` + audit + outbox | Một transaction; unique partial index chặn tạm dừng trùng |
| Đọc snapshot | SELECT `performance_seats` (id, map_seat_id, status, tier_id) theo `performance_id`; giá tham khảo theo ghế từ bảng giá tĩnh (lát cắt MOD-07 dùng từ Phase 2) / giá động MOD-07 (Phase 4) | READ COMMITTED, chỉ đọc; không `FOR UPDATE` |
| T6 Kiểm tra lại (API-SSA-013) | SELECT `performance_seats` (id, status) `WHERE id = ANY(:seatIds)` trực tiếp, không cache; nếu có ghế không `AVAILABLE`: UPDATE request `STALE` (`WHERE status IN ('SUGGESTED','PARTIAL')`) + T1 cho request thay thế; luôn UPDATE `rechecked_at`, `recheck_count` | READ COMMITTED; không khóa dòng MOD-04 |

## DD-06 · Quyền ghi lịch sử

Chỉ adapter ứng dụng SSA ghi allocation_requests và allocation_results qua **AllocationHistoryPort** công khai. GSO_BATCH, REC, RCV và SSA_* truyền source, requestId ổn định, scope, phiên bản và dữ liệu nghiệp vụ. Không nhận source từ client. SSA xác thực nguồn gọi, suất, quyền và phiên bản, giữ transaction nội bộ của use case qua unit of work. Khóa logic (source, requestId), PK requestId duy nhất toàn cục. Replay cùng payload trả ID cũ, cùng ID khác nguồn hoặc payload trả conflict và rollback. Kết quả bất biến theo (request_id, rank), retry không cấp rank mới. Repair hợp lệ dùng rank mới theo vòng repair đã lưu. Chuyển trạng thái so sánh trạng thái kỳ vọng. GSO vẫn sở hữu bảng batch. Không cho module ngoài import repository SSA. Thư viện thuần không I/O, không tự ghi. SIM chỉ ghi schema sim, dry-run chỉ ghi lab, không gọi writer vận hành (INV-012).

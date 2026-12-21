# Data Model — MOD-18 REC

> Trạng thái: **Đề xuất (Proposed)**. Theo [domain-model.md](../../08-system-design/domain-model.md), REC sở hữu `recommendation_profiles`, `recommendation_logs`. Tài liệu này **đề xuất bổ sung** `recommendation_settings` (kill switch theo performance) — quyết định mở OD-REC-02 ([technical-design.md](technical-design.md#11-quyết-định-mở)). Phiên gợi ý là trạng thái **tạm** trong cache (không phải bảng). Đồng bộ spec v2 (ADR-014): thêm cột `recommendation_logs.reason_codes`, `recommendation_profiles.approval_request_id`, giá trị `event_type` `RESCORED`/`WHATIF`, khóa JSON `budgetTotalVnd`, `whatIf`; không thêm bảng mới.

## 1. ER

```mermaid
erDiagram
    USERS ||--o| RECOMMENDATION_PROFILES : prefers
    RECOMMENDATION_PROFILES ||--o{ RECOMMENDATION_PROFILES : preset_used_by
    PERFORMANCES ||--o{ RECOMMENDATION_LOGS : logged_for
    RECOMMENDATION_PROFILES ||--o{ RECOMMENDATION_LOGS : weights_from
    PERFORMANCES ||--o| RECOMMENDATION_SETTINGS : configured_by
    RECOMMENDATION_PROFILES {
        uuid id PK
        text profile_type
        text owner_type
        uuid owner_id
        uuid lineage_id
        text name
        text status
        boolean is_default
        jsonb weights
        jsonb preferences
        uuid preferred_preset_id FK
        uuid approval_request_id
        timestamptz accessibility_consent_at
        int version
    }
    RECOMMENDATION_LOGS {
        uuid id PK
        uuid recommendation_id
        text event_type
        uuid performance_id FK
        uuid user_id
        text subject_ref
        uuid preset_id
        int preset_version
        text scoring_version
        jsonb request
        jsonb result
        int latency_ms
        boolean degraded
        text_array reason_codes
        timestamptz created_at
    }
    RECOMMENDATION_SETTINGS {
        uuid performance_id PK
        text mode
        text reason
        int version
    }
```

## 2. `recommendation_profiles`

| Cột | Kiểu | Null | Ràng buộc / Mô tả |
|---|---|---|---|
| `id` | uuid | N | PK |
| `profile_type` | text | N | CHECK IN (`USER_PREFERENCE`, `WEIGHT_PRESET`) |
| `owner_type` | text | N | `USER` (với USER_PREFERENCE); `ORGANIZATION` / `PLATFORM` (với WEIGHT_PRESET) |
| `owner_id` | uuid | Y | `user_id` / `organization_id`; null khi PLATFORM |
| `lineage_id` | uuid | Y | Nhóm các version của cùng preset |
| `name`, `description` | text | Y | Bắt buộc với preset (3–60 / ≤ 500 ký tự) |
| `status` | text | N | USER_PREFERENCE: luôn `ACTIVE`; WEIGHT_PRESET: `DRAFT`, `PENDING_ACTIVATION`, `ACTIVE`, `RETIRED` |
| `is_default` | boolean | N | Preset mặc định của scope |
| `weights` | jsonb | Y | `{distance, viewingAngle, adjacency, price, fragmentation, accessibility}` đã chuẩn hóa (BR-REC-004) |
| `preferences` | jsonb | Y | USER_PREFERENCE: `{defaultQuantity, budgetMaxPerSeatVnd, budgetTotalVnd, allowSplitRows, accessibilityNeeds?}` — `accessibilityNeeds` chỉ khi có consent (BR-REC-024) |
| `preferred_preset_id` | uuid | Y | FK → preset `ACTIVE` |
| `accessibility_consent_at` | timestamptz | Y | Thời điểm đồng ý |
| `activated_by`, `activated_at`, `rejection_reason` | — | Y | Preset; `activated_by` = người duyệt lấy từ sự kiện `identity.approval.approved` |
| `approval_request_id` | uuid | Y | FK logic → `approval_requests` (MOD-01) của lần `submit` gần nhất; null với USER_PREFERENCE |
| `version` | int | N | Optimistic lock |
| `created_at`, `created_by`, `updated_at`, `updated_by` | — | — | Audit fields |

Constraint/index:

| Tên | Định nghĩa | Mục đích |
|---|---|---|
| `ux_rec_profile_user` | UNIQUE (`owner_id`) WHERE `profile_type='USER_PREFERENCE'` | 1 hồ sơ/khách |
| `ux_rec_preset_default` | UNIQUE (`owner_type`, `owner_id`) WHERE `profile_type='WEIGHT_PRESET' AND is_default AND status='ACTIVE'` | 1 mặc định/scope |
| `ux_rec_preset_lineage_active` | UNIQUE (`lineage_id`) WHERE `status='ACTIVE'` | 1 version active/preset |
| `ck_rec_activator` | `activated_by IS NULL OR activated_by <> created_by` | BR-REC-016 |
| `ix_rec_preset_scope` | (`profile_type`, `owner_type`, `owner_id`, `status`) | API-REC-010 |

## 3. `recommendation_logs` (append-only)

| Cột | Kiểu | Null | Mô tả |
|---|---|---|---|
| `id` | uuid | N | PK (UUIDv7) |
| `recommendation_id` | uuid | N | Id phiên |
| `event_type` | text | N | CHECK IN (`COMPUTED`,`UPDATED`,`DEGRADED`,`EXPLAINED`,`COMPARED`,`SELECTED`,`EXPIRED`,`CLOSED`,`RESCORED`,`WHATIF`) — 2 giá trị cuối bổ sung theo spec v2 |
| `performance_id` | uuid | N | FK logic → EVT |
| `user_id` | uuid | Y | Null với Guest hoặc sau ẩn danh hóa (BR-REC-014) |
| `subject_ref` | text | N | HMAC(user_id hoặc guest cookie id, salt quý) — dùng cho Analyst (BR-REC-015) |
| `preset_id`, `preset_version`, `scoring_version` | — | Y | Tái lập (BR-REC-017) |
| `request` | jsonb | Y | `{quantity, tierIds, budgetMaxPerSeatVnd, budgetTotalVnd, allowSplitRows, k, weights, accessibilityRequired: boolean, whatIf?: {scenario, params}}` — không lưu chi tiết nhu cầu tiếp cận |
| `result` | jsonb | Y | `{options:[{optionId, seatIds, score, breakdown, metrics, origin}], resultVersion, fragmentationSource}` (COMPUTED/UPDATED/RESCORED), `{scenario, results:[…]}` (WHATIF) hoặc `{optionId}` (SELECTED…) |
| `reason_codes` | text[] | Y | Mã lý do: không tìm được ghế (`NO_AVAILABLE_SEATS`, `TIER_UNAVAILABLE`, `NO_CONTIGUOUS_BLOCK`, `ACCESSIBILITY_UNAVAILABLE`, `OVER_BUDGET` — BR-REC-028) và mã template giải thích đã dùng; phục vụ API-REC-014/021 |
| `latency_ms` | int | Y | Thời gian tính |
| `degraded` | boolean | N | Mặc định false |
| `created_at` | timestamptz | N | Thời điểm ghi |

- Partition theo tháng (`created_at`), drop partition quá `rec.log_retention_days` (BR-REC-015).
- Index: (`recommendation_id`, `created_at`), (`user_id`, `created_at` DESC) cho API-REC-018, (`performance_id`, `event_type`, `created_at`) cho tổng hợp và API-REC-021; GIN (`reason_codes`) cho lọc theo mã lý do.
- DB role ứng dụng: chỉ `INSERT`/`SELECT`; job ẩn danh hóa có role riêng chỉ `UPDATE user_id = NULL` (BR-REC-023).

## 4. `recommendation_settings` (đề xuất bổ sung)

| Cột | Kiểu | Null | Mô tả |
|---|---|---|---|
| `performance_id` | uuid | N | PK, FK logic → `performances` |
| `mode` | text | N | CHECK IN (`ENABLED`,`DEGRADED_ONLY`,`DISABLED`); không có dòng = `ENABLED` |
| `reason` | text | Y | Bắt buộc khi không `ENABLED` (5–500 ký tự) |
| `version` | int | N | Optimistic lock |
| audit fields | — | — | Chuẩn; lịch sử qua `audit_logs` |

## 5. Trạng thái tạm (cache, không phải bảng)

| Key | Nội dung | TTL |
|---|---|---|
| `rec:session:{recommendationId}` | Request đã chuẩn hóa, Top-K, dự trữ K' (= 3K), phương án `WHAT_IF` đã thêm, `pinnedOptionIds`, `resultVersion`, `fragmentationSource`, `ownerRef` | `rec.session_ttl_seconds` (900), gia hạn khi có hoạt động |
| `rec:candidates:{performanceId}:{quantity}:{allowSplit}` | Vector c_i của mọi cửa sổ (Float32Array) + chỉ mục seat → option | Đến khi performance rời `ON_SALE`; cập nhật tăng dần |
| `rec:seat-index:{performanceId}` | seatId → tập `recommendationId` có option chứa ghế | Theo phiên |

Lưu in-process ở Phase 3 (modular monolith, một instance); What-if `OTHER_PERFORMANCE` dùng lại `rec:candidates:{otherPerformanceId}:…` nếu đã có, nếu chưa thì dựng trong ngân sách thời gian; Redis chỉ khi ADR-008 được chấp nhận sau PoC-01.

## 6. Dữ liệu đọc từ module khác

| Nguồn | Dữ liệu | Cách |
|---|---|---|
| SSA | Bộ sinh ứng viên, `scoreCriteria(option) → c[6]`, `scoringVersion`; đại lượng thực `distanceMeters`, `orphanDelta`, `fragmentationSource`, `isSplit` (đã có trong output SSA), độ lệch góc trung bình, số ghế che khuất (yêu cầu SSA trả kèm), `degradedCriteria` | Thư viện in-process |
| BKG | Trạng thái ghế, `seat.status_changed` | Read port + WS/event |
| MAP | Hình học, thuộc tính tiếp cận | Qua SSA |
| PRC | Giá theo ghế/tier | Read port (đầu vào tiêu chí Price) |
| WRM | Xác thực admission token | Sync port |
| EVT | Trạng thái performance, `order.max_tickets`, tier mở bán; danh sách suất diễn `ON_SALE` cùng sự kiện (What-if) | Read port + `catalog.performance.*` |
| ACC | Approval request của preset | Sync port (tạo) + `identity.approval.approved/rejected` |

## 7. Transaction boundaries

| Thao tác | Transaction |
|---|---|
| Lưu hồ sơ | 1 tx: UPDATE … WHERE `version = :v` |
| Gửi duyệt preset | 1 tx: preset → `PENDING_ACTIVATION`, lưu `approval_request_id` (tạo qua port engine phê duyệt MOD-01 với `Idempotency-Key` = presetId + version) |
| Kích hoạt preset | 1 tx khi xử lý `identity.approval.approved` (consumer idempotent qua `processed_events`): preset → `ACTIVE`, version cũ → `RETIRED`, outbox `recommendation.preset.activated` |
| Tính lại / What-if | Không transaction nghiệp vụ; INSERT log `RESCORED`/`WHATIF` ngoài đường găng |
| Ghi log | INSERT đơn lẻ, ngoài đường găng (lỗi không chặn response) |
| Kill switch | 1 tx: upsert `recommendation_settings` + audit; sau commit đóng phiên trong cache |
| Ẩn danh hóa | Job theo lô 1.000 dòng, idempotent |

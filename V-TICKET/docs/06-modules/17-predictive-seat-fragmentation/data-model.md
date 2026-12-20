# Data Model — MOD-17 FRG

> Trạng thái: **Đề xuất (Proposed)** — chưa có migration. Quy ước: snake_case số nhiều, UUID PK (UUIDv7), tiền BIGINT VND, `timestamptz` UTC.
> [domain-model.md](../../08-system-design/domain-model.md) giao cho FRG bảng `fragmentation_snapshots`; §7 đã chấp nhận ở mức đề xuất `fragmentation_recommendations`, `fragmentation_policies` (OD-FRG-02 đã đóng). Vòng đồng bộ đặc tả v2 **đề xuất thêm** bảng `fragmentation_alerts` (cảnh báo khu vực, FEAT-FRG-010) và các cột ngữ cảnh trên `fragmentation_snapshots` (FEAT-FRG-012) — cần bổ sung vào domain-model §7 (OD-FRG-06).

## 1. ER

```mermaid
erDiagram
    PERFORMANCES ||--o{ FRAGMENTATION_SNAPSHOTS : analyzed_by
    SEAT_MAP_VERSIONS ||--o{ FRAGMENTATION_SNAPSHOTS : based_on
    FRAGMENTATION_SNAPSHOTS ||--o{ FRAGMENTATION_RECOMMENDATIONS : produces
    FRAGMENTATION_POLICIES ||--o{ FRAGMENTATION_SNAPSHOTS : applied_in
    FRAGMENTATION_SNAPSHOTS ||--o{ FRAGMENTATION_ALERTS : raises
    FRAGMENTATION_SNAPSHOTS {
        uuid id PK
        uuid performance_id FK
        uuid seat_map_version_id FK
        text status
        text trigger
        uuid policy_id FK
        int policy_version
        text algorithm_version
        timestamptz as_of
        bigint inventory_watermark
        jsonb summary
        jsonb segments
        jsonb group_size_distribution
        jsonb forecast
        jsonb heatmap
        text failure_reason
        int attempt
        timestamptz heartbeat_at
        text context_type
        uuid context_ref
        jsonb followup_request
    }
    FRAGMENTATION_RECOMMENDATIONS {
        uuid id PK
        uuid snapshot_id FK
        uuid performance_id FK
        text type
        text target_module
        text status
        jsonb scope
        bigint expected_recoverable_revenue_vnd
        timestamptz expires_at
        uuid decided_by
        text decision_reason
    }
    FRAGMENTATION_POLICIES {
        uuid id PK
        text scope_type
        uuid scope_id
        int version
        jsonb settings
    }
    FRAGMENTATION_ALERTS {
        uuid id PK
        uuid performance_id FK
        uuid event_id
        uuid organization_id
        text zone_type
        uuid zone_id
        text severity
        text status
        jsonb metrics
        uuid first_snapshot_id FK
        uuid last_snapshot_id FK
        timestamptz opened_at
        uuid acknowledged_by
        timestamptz resolved_at
        int version
    }
```

## 2. `fragmentation_snapshots`

| Cột | Kiểu | Null | Ràng buộc / Mô tả |
|---|---|---|---|
| `id` | uuid | N | PK |
| `performance_id` | uuid | N | FK logic → `performances.id` (EVT); không cascade |
| `seat_map_version_id` | uuid | N | FK logic → `seat_map_versions.id` (MAP), BR-FRG-018 |
| `status` | text | N | CHECK IN (`PENDING`,`RUNNING`,`COMPLETED`,`SUPERSEDED`,`FAILED`,`PURGED`) |
| `trigger` | text | N | CHECK IN (`SCHEDULED`,`ON_DEMAND`,`SALES_CLOSED`,`PRICE_CHANGED`,`PRE_CHANGE`,`POST_CHANGE`,`SIMULATION`) |
| `context_type` | text | Y | CHECK IN (`GSO_BATCH`,`RECOVERY_PLAN`); bắt buộc khi trigger `PRE_CHANGE`/`POST_CHANGE` (CHECK) — BR-FRG-028 |
| `context_ref` | uuid | Y | Id lô GSO (`allocation_batches.id`) hoặc phương án RCV (`recovery_plans.id`); FK logic, không cascade |
| `followup_request` | jsonb | Y | Yêu cầu snapshot nối tiếp khi bản này đang `RUNNING`: `{trigger:"POST_CHANGE", contextType, contextRef, requestedAt}`; worker tạo `PENDING` mới khi bản này kết thúc (EC-FRG-021) |
| `requested_by` | uuid | Y | User (on-demand); null với scheduler |
| `policy_id`, `policy_version` | uuid, int | N | Policy hiệu lực khi chạy (BR-FRG-022) |
| `policy_values` | jsonb | N | Bản sao giá trị policy đã dùng (tái lập) |
| `algorithm_version` | text | N | Ví dụ `frg-1.0.0` (BR-FRG-010) |
| `as_of` | timestamptz | Y | Thời điểm snapshot đọc tồn kho |
| `inventory_watermark` | bigint | Y | BR-FRG-011 |
| `summary` | jsonb | Y | `{nSell, availableEligible, accessibleAvailable, segmentCount, meanSegmentLength, longestRun, orphanSeats, orphanRate, singleSeatRatio, splitRowCount, servableGroups:{2..6}, segmentsFitting:{2..6}, fiBySection, lengthHistogram, variantIfReleased, expectedUnsoldSeats, fragmentationScore, expectedLostRevenueVnd, zones:[{zoneType, zoneId, availableSeats, segmentCount, meanSegmentLength, longestRun, orphanSeats, singleSeatRatio, splitRowCount, fi, zoneFragmentationScore, level, servableGroups, segmentsFitting}]}` — giữ lại khi `PURGED` (dùng cho so sánh trước/sau, BR-FRG-028) |
| `segments` | jsonb | Y | Mảng nén theo hàng: `{rowId, sectionId, tierId, freeInRow, longestRun, split, runs:[[startIdx,len,boundaryL,boundaryR]]}`; biên ∈ {`SOLD`,`HELD`,`PAYMENT_PENDING`,`RECOVERY_HOLD`,`BLOCKED`,`MAINTENANCE`,`RESERVED`,`AISLE`,`GAP`,`TIER_EDGE`,`ROW_END`} |
| `group_size_distribution` | jsonb | Y | `{p:{1..6}, sampleSize, confidence, source, demand:{source, modelVersion?, expectedRemainingOrders, horizonEndsAt, expectedGroups:{1..6}}}` — phần `demand` cho FEAT-FRG-003 mở rộng (BR-FRG-029) |
| `forecast` | jsonb | Y | `{lambda, demandAssumed, table:{L:[E,Pfull]}, bySection:[…], priceAsOf, priceFallback}` |
| `heatmap` | jsonb | Y | `{thresholds, seats:[[seatId,risk]], sections:[[sectionId,risk,level]]}` (chỉ ghế risk > 0) |
| `failure_reason` | text | Y | `WORKER_TIMEOUT`, `DB_READ_ERROR`, `PERFORMANCE_CANCELLED`, `VALIDATION_FAILED` |
| `attempt` | int | N | ≥ 1, ≤ 3 |
| `started_at`, `completed_at`, `heartbeat_at` | timestamptz | Y | Theo dõi job |
| `created_at`, `created_by`, `updated_at`, `updated_by` | — | — | Audit fields chuẩn |

Index / constraint:

| Tên | Định nghĩa | Mục đích |
|---|---|---|
| `ux_frg_snap_active` | UNIQUE (`performance_id`) WHERE `status IN ('PENDING','RUNNING')` | BR-FRG-013 (1 job/performance) |
| `ux_frg_snap_latest` | UNIQUE (`performance_id`) WHERE `status = 'COMPLETED'` | Đúng 1 snapshot mới nhất |
| `ix_frg_snap_perf_asof` | (`performance_id`, `as_of` DESC) | Lịch sử, API-FRG-002 |
| `ix_frg_snap_status_heartbeat` | (`status`, `heartbeat_at`) WHERE `status='RUNNING'` | WF-FRG-005 |
| `ix_frg_snap_context` | (`context_type`, `context_ref`) WHERE `context_ref IS NOT NULL` | Tìm cặp `PRE_CHANGE`/`POST_CHANGE` (API-FRG-022) |
| `ck_frg_snap_context` | CHECK (`trigger NOT IN ('PRE_CHANGE','POST_CHANGE')` OR (`context_type IS NOT NULL AND context_ref IS NOT NULL`)) | BR-FRG-028 |
| `ck_frg_snap_no_pii` | Kiểm tra ở tầng domain + test (không có cột PII) | BR-FRG-016 |

Dung lượng ước tính (thiết kế, chưa đo): 50.000 ghế → `segments` nén theo hàng vài trăm KB; `heatmap` ≤ số ghế trống. Có thể chuyển `segments` sang bảng con nếu JSONB > 1 MB (OD-FRG-03).

## 3. `fragmentation_recommendations` (đề xuất bổ sung)

| Cột | Kiểu | Null | Ràng buộc / Mô tả |
|---|---|---|---|
| `id` | uuid | N | PK |
| `snapshot_id` | uuid | N | FK → `fragmentation_snapshots.id` |
| `performance_id` | uuid | N | Phi chuẩn hóa để lọc nhanh |
| `type` | text | N | CHECK IN (`ORPHAN_DISCOUNT`,`ALLOCATION_WEIGHT`,`GLOBAL_OPTIMIZATION_MODE`,`QUOTA_RELEASE_REVIEW`) |
| `target_module` | text | N | CHECK IN (`PRC`,`SSA`,`GSO`,`BKG`) |
| `status` | text | N | CHECK IN (`PROPOSED`,`ACCEPTED`,`DISMISSED`,`EXPIRED`,`APPLIED`) |
| `scope` | jsonb | N | `{seatIds?[], sectionId?, suggestedDiscountPct?, suggestedWeight?}` |
| `rationale` | jsonb | N | Số liệu dẫn tới đề xuất (risk, orphanSeats, hoursToClose) |
| `expected_recoverable_revenue_vnd` | bigint | N | ≥ 0, dự báo |
| `expires_at` | timestamptz | N | BR-FRG-015 |
| `decided_by`, `decided_at`, `decision_reason` | uuid, timestamptz, text | Y | Bắt buộc khi `ACCEPTED`/`DISMISSED` |
| `applied_event_id` | uuid | Y | Sự kiện module đích xác nhận |
| `version` | int | N | Optimistic lock khi quyết định |
| audit fields | — | — | Chuẩn |

Index: (`performance_id`, `status`), (`status`, `expires_at`) cho job hết hạn; CHECK (`status NOT IN ('ACCEPTED','DISMISSED')` OR `decided_by IS NOT NULL`).

## 4. `fragmentation_policies` (đề xuất bổ sung)

| Cột | Kiểu | Null | Mô tả |
|---|---|---|---|
| `id` | uuid | N | PK |
| `scope_type` | text | N | `PLATFORM` hoặc `EVENT` |
| `scope_id` | uuid | Y | null khi PLATFORM; `event_id` khi EVENT |
| `version` | int | N | Tăng mỗi lần cập nhật (optimistic lock) |
| `settings` | jsonb | N | Khóa: `k_min`, `held_as_taken`, `split_by_tier`, `snapshot_interval_seconds`, `run_timeout_seconds`, `min_sample_orders`, `prior_distribution`, `default_demand_factor`, `risk_threshold_medium`, `risk_threshold_high`, `discount_window_hours`, `max_suggested_discount_pct`, `recommendation_ttl_seconds`, `dismiss_cooldown_seconds`, `retention_days`; thêm theo đặc tả v2: `alert_zone_index_threshold` (0.8), `alert_consecutive_snapshots` (2), `alert_min_free_seats` (20), `alert_resolve_margin` (0.05), `tiebreak_group_size` (`SAME_AS_REQUEST`), `alternative_scope` (`SECTION`), `max_alternatives` (3) |
| audit fields | — | — | Chuẩn; lịch sử thay đổi qua `audit_logs` |

UNIQUE (`scope_type`, `scope_id`). Giá trị hiệu lực = platform ⊕ override event.

## 4a. `fragmentation_alerts` (đề xuất bổ sung — đặc tả v2)

| Cột | Kiểu | Null | Ràng buộc / Mô tả |
|---|---|---|---|
| `id` | uuid | N | PK |
| `performance_id` | uuid | N | FK logic → `performances.id` |
| `event_id`, `organization_id` | uuid | N | Phi chuẩn hóa để lọc theo scope Organizer/Ops |
| `zone_type` | text | N | CHECK IN (`SECTION`,`TIER`) |
| `zone_id` | uuid | N | `map_sections.id` hoặc `ticket_tiers.id` (FK logic) |
| `severity` | text | N | CHECK IN (`HIGH`) — để mở rộng mức sau này mà không đổi schema |
| `status` | text | N | CHECK IN (`OPEN`,`ACKNOWLEDGED`,`RESOLVED`,`EXPIRED`) |
| `metrics` | jsonb | N | Bản sao chỉ số khu vực ở snapshot gần nhất: `{zoneFragmentationScore, fi, singleSeatRatio, availableSeats, servableGroups}` — không PII |
| `first_snapshot_id`, `last_snapshot_id` | uuid | N | FK → `fragmentation_snapshots.id` |
| `opened_at` | timestamptz | N | |
| `acknowledged_by`, `acknowledged_at`, `ack_note` | uuid, timestamptz, text | Y | Bắt buộc khi `ACKNOWLEDGED`; `ack_note` ≤ 500 ký tự |
| `resolved_at`, `resolved_snapshot_id`, `close_reason` | timestamptz, uuid, text | Y | `close_reason` ∈ {`BELOW_THRESHOLD`,`SALES_CLOSED`,`PERFORMANCE_POSTPONED`,`PERFORMANCE_CANCELLED`} |
| `version` | int | N | Optimistic lock khi xác nhận |
| audit fields | — | — | `created_at`, `created_by` (hệ thống), `updated_at`, `updated_by` |

Index / constraint:

| Tên | Định nghĩa | Mục đích |
|---|---|---|
| `ux_frg_alert_open` | UNIQUE (`performance_id`, `zone_type`, `zone_id`) WHERE `status IN ('OPEN','ACKNOWLEDGED')` | Tối đa 1 cảnh báo mở mỗi khu vực (BR-FRG-026) |
| `ix_frg_alert_org_status` | (`organization_id`, `status`, `opened_at` DESC) | API-FRG-020 |
| `ix_frg_alert_perf_status` | (`performance_id`, `status`) | Đóng hàng loạt khi suất diễn rời trạng thái bán |
| `ck_frg_alert_ack` | CHECK (`status <> 'ACKNOWLEDGED'` OR `acknowledged_by IS NOT NULL`) | Bắt buộc người xác nhận |

Không lưu cảnh báo cho dữ liệu mô phỏng (BR-FRG-026); lifecycle: [state-machine.md §3](state-machine.md#3-fragmentation-alert-fragmentation_alertsstatus); lưu trữ theo `retention_days` như snapshot định kỳ.

## 5. Dữ liệu đọc từ module khác (không sở hữu)

| Nguồn | Bảng / interface | Trường dùng | Cách đọc |
|---|---|---|---|
| BKG | `performance_seats` | `id, map_seat_id, status` (8 trạng thái, BR-FRG-003), `block_reason, version, tier_id` | Read-only transaction (BR-FRG-001) |
| BKG | `orders`, `order_items` | Số item mỗi đơn `PAID` | Truy vấn tổng hợp `COUNT` theo đơn, không lấy `user_id` |
| MAP | `map_rows`, `map_seats`, `map_elements`, `map_sections` | Thứ tự ghế trong hàng, adjacency, gap, `is_accessible`, `AISLE`, section (khu vực); `view_restriction` chỉ là thuộc tính, không ảnh hưởng phân loại trống | Qua interface `SeatMapReadPort`, cache theo version |
| PRC | Interface giá | Giá theo ghế/tier tại thời điểm | Đồng bộ, 1 lần/snapshot |
| EVT | `performances`, `event_policies` | Trạng thái, `order.max_tickets`, thời điểm đóng bán | Interface `CatalogReadPort` |
| AIM (Phase 5) | Dự báo nhu cầu (`predictions` họ `DEMAND_FORECAST`) | Số vé/đơn kỳ vọng còn lại | Interface `DemandForecastPort`, fallback thống kê (BR-FRG-029) |
| GSO, RCV | Sự kiện `allocation.batch.completed`, `recovery.plan.executed` | `batchId`/`planId`, `performanceId` | Chỉ để gắn `context_ref`, không đọc bảng của GSO/RCV |

## 6. Transaction boundaries & lifecycle

| Thao tác | Transaction |
|---|---|
| Tạo `PENDING` | 1 tx ghi (unique index chống trùng) |
| Đọc tồn kho | 1 tx `REPEATABLE READ READ ONLY` riêng, không giữ khóa ghi |
| Ghi kết quả `COMPLETED` + `SUPERSEDED` + outbox | 1 tx ghi |
| Quyết định đề xuất | 1 tx: UPDATE … WHERE `version = :v AND status='PROPOSED'` + audit |
| Đánh giá cảnh báo sau snapshot | 1 tx: INSERT/UPDATE `fragmentation_alerts` + outbox `fragmentation.alert.raised`/`resolved`; vi phạm `ux_frg_alert_open` → chuyển sang UPDATE bản đang mở |
| Xác nhận cảnh báo | 1 tx: UPDATE … WHERE `version = :v AND status='OPEN'` + `audit_logs` qua `AuditService` |
| Yêu cầu `POST_CHANGE` | 1 tx: nâng bản `PENDING` (nếu có) hoặc ghi `followup_request` vào bản `RUNNING` hoặc INSERT `PENDING` mới |
| Mô phỏng | Ghi `sim.fragmentation_snapshots` (cùng cấu trúc) — INV-012 |

Lifecycle: xem [state-machine.md](state-machine.md); retention theo BR-FRG-020.

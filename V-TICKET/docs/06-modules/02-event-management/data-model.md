# Data Model — MOD-02 EVT

> Trạng thái: **Đề xuất** — chưa có migration. Bảng chính theo [domain-model.md §2](../../08-system-design/domain-model.md): `venues`, `events`, `performances`, `ticket_tiers`, `sales_phases`, `event_policies`. Bảng **bổ trợ nội bộ module**: `tier_allocations`, `tier_quotas`, `event_reviews`, `event_cancellation_requests`, `performance_sales_stats` (projection báo cáo).
> Bổ sung theo đặc tả v2 (Phase 1): `event_categories`, `event_media`, `event_artists`, `event_sponsors`, `event_follows`, `event_favorites`, `sale_subscriptions`, `venue_zones`, `venue_gates`, `venue_amenities`, `venue_schedules`, `event_invitations`, `promotions`, `vouchers` (cấu hình khuyến mãi chuyển từ PRC — **không chứa bộ đếm sử dụng**; lượt dùng nằm ở `pricing_usage_counters` + `voucher_redemptions` của PRC — D18), `promotion_stats` (projection). Cột Deprecated (ADR-014) giữ trong bản đề xuất để truy vết, không dùng cho chức năng mới.
> Quy ước: UUID PK (UUIDv7), tiền `BIGINT` VND, `timestamptz` UTC, audit fields `created_at, created_by, updated_at, updated_by`, `version` cho optimistic lock.

## 1. ER Diagram

```mermaid
erDiagram
    VENUES ||--o{ EVENTS : hosts
    EVENTS ||--o{ PERFORMANCES : schedules
    EVENTS ||--o{ TICKET_TIERS : defines
    EVENTS ||--o{ EVENT_POLICIES : versions
    EVENTS ||--o{ EVENT_REVIEWS : reviewed_in
    EVENTS ||--o{ EVENT_CANCELLATION_REQUESTS : cancelled_by
    PERFORMANCES ||--o{ SALES_PHASES : sells_in
    PERFORMANCES ||--o{ TIER_ALLOCATIONS : maps
    TICKET_TIERS ||--o{ TIER_ALLOCATIONS : assigned_to
    PERFORMANCES ||--o{ TIER_QUOTAS : limits
    TICKET_TIERS ||--o{ TIER_QUOTAS : quota_of
    PERFORMANCES ||--o{ PERFORMANCE_SALES_STATS : reports
    EVENT_CATEGORIES ||--o{ EVENTS : classifies
    EVENT_CATEGORIES ||--o{ EVENT_CATEGORIES : parent_of
    EVENTS ||--o{ EVENT_MEDIA : shows
    EVENTS ||--o{ EVENT_ARTISTS : features
    EVENTS ||--o{ EVENT_SPONSORS : sponsored_by
    EVENTS ||--o{ EVENT_FAVORITES : saved_in
    EVENTS ||--o{ SALE_SUBSCRIPTIONS : watched_by
    VENUES ||--o{ VENUE_ZONES : divided_into
    VENUES ||--o{ VENUE_GATES : entered_by
    VENUES ||--o{ VENUE_AMENITIES : offers
    VENUES ||--o{ VENUE_SCHEDULES : booked_by
    PERFORMANCES ||--o{ EVENT_INVITATIONS : invites
    EVENTS ||--o{ PROMOTIONS : promotes
    PROMOTIONS ||--o{ VOUCHERS : issues
    PROMOTIONS ||--o{ PROMOTION_STATS : measured_by

    VENUES {
        uuid id PK
        uuid organization_id
        text name
        jsonb address
        numeric geo_lat
        numeric geo_lng
        text timezone
        int reference_capacity
        text_array accessibility_features
        jsonb gates_deprecated
        text status
        int version
    }
    EVENTS {
        uuid id PK
        uuid organization_id
        uuid venue_id FK
        text slug UK
        text title
        text category_deprecated
        uuid primary_category_id FK
        uuid_array secondary_category_ids
        text description
        jsonb content_sections
        text cover_image_url_deprecated
        int age_restriction_deprecated
        text status
        int featured_rank
        timestamptz featured_until
        bigint min_price_vnd
        uuid copied_from_event_id
        timestamptz submitted_at
        timestamptz published_at
        timestamptz publish_at
        timestamptz cancelled_at
        timestamptz refund_processing_started_at
        timestamptz archived_at
        int version
    }
    PERFORMANCES {
        uuid id PK
        uuid event_id FK
        uuid venue_id FK
        uuid seat_map_version_id
        text label
        timestamptz start_at
        timestamptz end_at
        timestamptz doors_open_at
        text status
        text pause_reason
        text postponed_from_status
        timestamptz first_sales_opened_at
        timestamptz started_at
        boolean allow_onsite_sales
        jsonb change_options
        uuid seat_map_change_request_id
        timestamptz seat_map_rebound_at
        timestamptz refund_deadline
        int version
    }
    TICKET_TIERS {
        uuid id PK
        uuid event_id FK
        text code
        text name
        bigint price_vnd
        text kind
        int group_size
        text_array eligible_membership_tiers
        timestamptz available_from
        timestamptz available_until
        int quantity_limit
        uuid fallback_tier_id
        int max_per_user
        boolean transferable
        int transfer_cutoff_hours
        boolean resale_allowed
        text refund_override
        text validity_type
        timestamptz valid_from
        timestamptz valid_until
        int max_entries
        text color
        int sort_order
        text status
    }
    TIER_ALLOCATIONS {
        uuid id PK
        uuid performance_id FK
        uuid ticket_tier_id FK
        text target_type
        uuid target_id
        int ga_capacity
    }
    TIER_QUOTAS {
        uuid performance_id PK
        uuid ticket_tier_id PK
        int sale_cap
        int holdback_count
        bigint list_price_vnd
        int invitation_quota
    }
    SALES_PHASES {
        uuid id PK
        uuid performance_id FK
        text name
        timestamptz starts_at
        timestamptz ends_at
        uuid_array tier_ids
        text eligibility_deprecated
        text phase_type
        bytea invite_code_hash
        text_array eligible_membership_tiers
        jsonb tier_quotas
        text rollover_policy
        jsonb rolled_over_quantity
        uuid rolled_over_from_phase_id
        text closed_reason
        uuid access_policy_id
        int per_user_limit
        boolean queue_enabled
        text status
    }
    EVENT_POLICIES {
        uuid id PK
        uuid event_id FK
        text kind
        int version
        jsonb values
        timestamptz effective_from
        timestamptz superseded_at
    }
    EVENT_REVIEWS {
        uuid id PK
        uuid event_id FK
        uuid approval_request_id
        int reviewed_version
        text decision
        text reason
        uuid reviewer_id
        timestamptz decided_at
    }
    EVENT_CANCELLATION_REQUESTS {
        uuid id PK
        uuid event_id FK
        uuid_array performance_ids
        text reason
        uuid requested_by
        uuid decided_by
        uuid approval_request_id
        text status
        int paid_order_count
        bigint expected_refund_vnd
        text idempotency_key UK
    }
    PERFORMANCE_SALES_STATS {
        uuid performance_id PK
        uuid ticket_tier_id PK
        int held_count
        int sold_count
        int blocked_count
        bigint gross_vnd
        bigint refunded_vnd
        int refund_failed_count
        int checked_in_count
        timestamptz as_of
    }
    EVENT_CATEGORIES {
        uuid id PK
        text code UK
        text name
        uuid parent_id FK
        int sort_order
        text status
    }
    EVENT_MEDIA {
        uuid id PK
        uuid event_id FK
        text type
        text url
        text alt_text
        boolean is_primary
        int sort_order
    }
    EVENT_ARTISTS {
        uuid id PK
        uuid event_id FK
        text name
        text role
        text bio
        text image_url
        uuid_array performance_ids
        int sort_order
    }
    EVENT_SPONSORS {
        uuid id PK
        uuid event_id FK
        text name
        text tier
        text logo_url
        text website_url
        int sort_order
    }
    EVENT_FOLLOWS {
        uuid user_id PK
        uuid organization_id PK
        timestamptz created_at
    }
    EVENT_FAVORITES {
        uuid user_id PK
        uuid event_id PK
        timestamptz created_at
    }
    SALE_SUBSCRIPTIONS {
        uuid id PK
        uuid user_id
        uuid event_id FK
        uuid performance_id
        text status
        uuid last_notified_phase_id
        timestamptz notified_at
    }
    VENUE_ZONES {
        uuid id PK
        uuid venue_id FK
        text code
        text name
        int capacity
        int accessible_capacity
        text status
    }
    VENUE_GATES {
        uuid id PK
        uuid venue_id FK
        text code
        text name
        text type
        text_array zone_codes
        boolean accessible
        text status
    }
    VENUE_AMENITIES {
        uuid id PK
        uuid venue_id FK
        text type
        text name
        text zone_code
        text description
    }
    VENUE_SCHEDULES {
        uuid id PK
        uuid venue_id FK
        text type
        timestamptz start_at
        timestamptz end_at
        text_array zone_codes
        text note
        text status
        timestamptz expires_at
    }
    EVENT_INVITATIONS {
        uuid id PK
        uuid performance_id FK
        uuid ticket_tier_id FK
        uuid batch_id
        text recipient_email
        text recipient_name
        uuid seat_id
        text status
        uuid order_id
        uuid ticket_id
        text idempotency_key
        timestamptz claim_expires_at
    }
    PROMOTIONS {
        uuid id PK
        uuid event_id FK
        uuid organization_id
        text name
        jsonb benefit
        jsonb audience
        jsonb scope
        timestamptz valid_from
        timestamptz valid_until
        int usage_limit_total
        int usage_limit_per_user
        bigint budget_vnd
        boolean stackable
        text exclusivity_group
        text code_mode
        text status
        uuid approval_request_id
        timestamptz first_redeemed_at
        int version
    }
    VOUCHERS {
        uuid id PK
        uuid promotion_id FK
        text code UK
        text status
        text idempotency_key
    }
    PROMOTION_STATS {
        uuid promotion_id PK
        date stat_date PK
        int redemptions
        int orders
        bigint discount_vnd
        bigint revenue_vnd
        timestamptz as_of
    }
```

## 2. Chi tiết bảng

| Bảng | Ràng buộc chính | Index | Lifecycle |
|---|---|---|---|
| `venues` | CHECK `status IN ('ACTIVE','ARCHIVED')`; CHECK `timezone='Asia/Ho_Chi_Minh'` (Phase 1); `gates` Deprecated (ADR-014) → `venue_gates`; `reference_capacity` > 0 | `(organization_id, status)` | ARCHIVED, không xóa |
| `events` | UNIQUE `slug`; CHECK status ∈ 14 trạng thái (domain-model §3.1, [state-machine.md](state-machine.md)); CHECK `featured_rank BETWEEN 1 AND 12`; `category`, `cover_image_url`, `age_restriction` Deprecated (ADR-014) → `primary_category_id`, `event_media`, chính sách `TERMS`; FK `venue_id`; `organization_id` = tổ chức của venue (kiểm tra domain) | `(organization_id, status)`; `(status, published_at)` cho danh mục; GIN full-text không dấu (`unaccent`) trên `title` (BR-EVT-037); `(featured_rank) WHERE featured_rank IS NOT NULL` | Không xóa trừ BR-EVT-029 |
| `performances` | CHECK `end_at > start_at`; CHECK status ∈ 8 trạng thái §3.2 (thêm `IN_PROGRESS`); CHECK `pause_reason IS NULL OR status='SALES_PAUSED'`; `pause_reason` ∈ {MANUAL, EMERGENCY, CANCELLATION_PENDING, EVENT_PAUSE, SEAT_MAP_CHANGE, BETWEEN_PHASES}; (tùy chọn) EXCLUDE USING gist `(venue_id WITH =, tstzrange(start_at - interval '60 min', end_at + interval '60 min') WITH &&) WHERE status NOT IN ('CANCELLED','COMPLETED')` | `(event_id)`; `(venue_id, start_at)`; `(status, end_at)` cho job | Giữ vĩnh viễn |
| `ticket_tiers` | UNIQUE `(event_id, code)`; CHECK `price_vnd >= 0`; CHECK status ∈ {ACTIVE, ARCHIVED}; CHECK `kind IN ('STANDARD','FREE','GROUP','MEMBER','EARLY_BIRD','INVITATION')`; CHECK `kind<>'FREE' OR price_vnd=0`; CHECK `kind<>'EARLY_BIRD' OR fallback_tier_id IS NOT NULL`; CHECK `refund_override IN ('INHERIT','NON_REFUNDABLE')`; CHECK `transfer_cutoff_hours BETWEEN 0 AND 72` | `(event_id)` | ARCHIVED khi xóa mà đã từng bán |
| `tier_allocations` | UNIQUE `(performance_id, target_type, target_id)`; CHECK `target_type IN ('SECTION','ROW','SEAT','GA_AREA')`; CHECK `(target_type='GA_AREA') = (ga_capacity IS NOT NULL)` | `(performance_id)` | Khóa sửa theo BR-EVT-004 |
| `tier_quotas` | PK `(performance_id, ticket_tier_id)`; CHECK `sale_cap >= 0`, `holdback_count >= 0`, `invitation_quota >= 0`; CHECK `list_price_vnd IS NULL OR (list_price_vnd >= 0 AND list_price_vnd % 1000 = 0)` | — | — |
| `sales_phases` | CHECK `starts_at < ends_at`; CHECK status ∈ {SCHEDULED, ACTIVE, ENDED, CANCELLED}; EXCLUDE gist `(performance_id WITH =, tstzrange(starts_at, ends_at) WITH &&) WHERE status <> 'CANCELLED'`; CHECK `per_user_limit BETWEEN 1 AND 6`; CHECK `phase_type IN ('PRESALE','PUBLIC','MEMBER','INVITE_CODE')`; partial UNIQUE `(performance_id) WHERE phase_type='PUBLIC' AND status <> 'CANCELLED'`; CHECK `rollover_policy IN ('ROLL_TO_NEXT','NONE')`; `eligibility`, `presale_code_hash` Deprecated (ADR-014) → `phase_type`, `invite_code_hash` | `(status, starts_at)`; `(status, ends_at)` cho scheduler | ENDED bất biến |
| `event_policies` | UNIQUE `(event_id, kind, version)`; CHECK `kind IN ('SALES','REFUND','TERMS')`; partial UNIQUE `(event_id, kind) WHERE superseded_at IS NULL`; bản ghi **không UPDATE** ngoài `superseded_at` | `(event_id, kind)` | Bất biến (BR-EVT-005) |
| `event_reviews` | `approval_request_id` tham chiếu approval request của MOD-01 (không FK vật lý); CHECK `decision IN ('APPROVED','REJECTED')`; CHECK `decision='APPROVED' OR length(reason) >= 20` | `(event_id, decided_at)` | Append-only |
| `event_cancellation_requests` | `approval_request_id` (engine MOD-01); CHECK status ∈ {PENDING_APPROVAL, APPROVED, REJECTED, WITHDRAWN}; CHECK `decided_by IS NULL OR decided_by <> requested_by`; partial UNIQUE `(event_id) WHERE status='PENDING_APPROVAL'`; UNIQUE `idempotency_key` | `(status)` | Giữ vĩnh viễn |
| `performance_sales_stats` | PK `(performance_id, ticket_tier_id)`; bộ đếm ≥ 0 | — | Dựng lại được từ nguồn (WF-EVT-008) |
| `event_categories` | UNIQUE `code`; CHECK status ∈ {ACTIVE, INACTIVE}; tối đa 2 cấp (kiểm tra domain) | `(parent_id, sort_order)` | INACTIVE, không xóa |
| `event_media` | CHECK `type IN ('BANNER','POSTER','VIDEO','GALLERY')`; partial UNIQUE `(event_id) WHERE type='BANNER' AND is_primary` | `(event_id, type, sort_order)` | Xóa cứng được (BR-EVT-040) |
| `event_artists` / `event_sponsors` | CHECK `role IN ('ARTIST','SPEAKER','GUEST')` / `tier IN ('TITLE','GOLD','SILVER','PARTNER')` | `(event_id, sort_order)` | Thay toàn bộ khi PUT |
| `event_follows` | PK `(user_id, organization_id)` | `(organization_id)` cho thông báo sự kiện mới | Xóa khi user bị xóa |
| `event_favorites` | PK `(user_id, event_id)` | `(user_id, created_at)` | Xóa khi user bị xóa |
| `sale_subscriptions` | CHECK status ∈ {ACTIVE, NOTIFIED, CANCELLED}; partial UNIQUE `(user_id, event_id, coalesce(performance_id, '00000000-0000-0000-0000-000000000000')) WHERE status='ACTIVE'` | `(event_id, status)` | NOTIFIED/CANCELLED giữ 90 ngày |
| `venue_zones` / `venue_gates` | UNIQUE `(venue_id, code)`; CHECK `accessible_capacity <= capacity`; CHECK `type IN ('ENTRY','EXIT','BOTH')` | `(venue_id)` | INACTIVE khi đang được tham chiếu (BR-EVT-044) |
| `venue_amenities` | — | `(venue_id)` | Thay toàn bộ khi PUT |
| `venue_schedules` | CHECK `type IN ('SETUP','MAINTENANCE','EXTERNAL_BOOKING','HOLD')`; CHECK `start_at < end_at`; CHECK status ∈ {ACTIVE, CANCELLED, EXPIRED}; (tùy chọn) EXCLUDE gist toàn địa điểm khi `zone_codes` rỗng | `(venue_id, start_at)` | HOLD → EXPIRED sau `venue.hold_expire_days` |
| `event_invitations` | CHECK status ∈ {PENDING_ISSUE, ISSUED, FAILED, REVOKED}; UNIQUE `(performance_id, idempotency_key, recipient_email)`; partial UNIQUE `(performance_id, seat_id) WHERE status IN ('PENDING_ISSUE','ISSUED')` | `(performance_id, status)`; `(batch_id)` | Giữ vĩnh viễn (audit) |
| `promotions` | CHECK status ∈ {DRAFT, PENDING_APPROVAL, SCHEDULED, ACTIVE, SUSPENDED, ENDED, CANCELLED}; CHECK `valid_from < valid_until`; CHECK `usage_limit_per_user BETWEEN 1 AND 6`; CHECK `budget_vnd IS NULL OR budget_vnd >= 100000`; **không có cột đếm lượt dùng/ngân sách đã dùng** | `(event_id, status)`; `(status, valid_from)`, `(status, valid_until)` cho scheduler | ENDED/CANCELLED bất biến |
| `vouchers` | UNIQUE `code` (chữ hoa, toàn nền tảng); CHECK status ∈ {ACTIVE, DISABLED}; UNIQUE `(promotion_id, idempotency_key, code)` | `(promotion_id, status)` | DISABLED, không xóa |
| `promotion_stats` | PK `(promotion_id, stat_date)`; bộ đếm ≥ 0 | — | Dựng lại được từ `voucher_redemptions` của PRC (BR-EVT-058) |

`organization_id`, `user_id`, `seat_map_version_id`, `seat_map_change_request_id`, `access_policy_id`, `approval_request_id`, `order_id`, `ticket_id`, `seat_id` không có FK vật lý sang bảng của module khác (ACC/MAP/FAE/BKG/TKT); toàn vẹn kiểm tra qua service interface.

### `event_policies.values` (JSON Schema rút gọn)

| kind | Trường |
|---|---|
| SALES | `holdTtlSeconds`, `orderMaxTickets`, `holdMaxActivePerUserPerPerformance`, `maxTicketsPerUserPerPerformance` (mặc định 6), `maxTicketsPerUserPerEvent`, `queueEnabled`, `allocationMode`, `orphanSeatPrevention` |
| REFUND | `type`, `refundableUntilHours`, `feePercent`, `refundReturnsInventory`, `appliesToExistingOrders` |
| TERMS | `termsMarkdown`, `minAge`, `ageVerification`, `requireAcceptance` |

## 3. Ownership

| Dữ liệu | Ghi | Đọc |
|---|---|---|
| Mọi bảng trên | Chỉ EVT | Module khác qua `CatalogQueryService` (event/performance/tier/policy hiện hành và theo `policyVersionId`), `SeatMapUsageQuery` (MAP), `ScopeResolver` (ACC) |
| Danh mục công khai | EVT | Đọc qua API công khai, có cache |
| `promotions`, `vouchers` (cấu hình) | Chỉ EVT | PRC qua `catalog.promotion.*` và `PromotionQueryService` (áp dụng ưu đãi) |
| Lượt dùng voucher, bộ đếm ngân sách | PRC (`pricing_usage_counters`, `voucher_redemptions`) | EVT đọc qua read model/query của PRC (BR-EVT-057, BR-EVT-058) |
| `performance_seats.status` cho kho mời / bảo trì / gắn lại sơ đồ | BKG (`reserveSeats`, chuyển `MAINTENANCE`, tái tạo theo version mới) theo yêu cầu của EVT | BKG, EVT |
| `performance_seats.ticket_tier_id` | BKG (sinh từ phân giải `tier_allocations` của EVT lúc pre-materialize) | BKG, SSA |

## 4. Transaction boundaries

| Thao tác | Trong 1 transaction | Khóa |
|---|---|---|
| Tạo/sửa suất | Kiểm tra trùng lịch + insert/update performance | `pg_advisory_xact_lock(hashtext(venue_id))` |
| Nộp/duyệt/công khai | Update event có điều kiện + review + outbox | Optimistic (`version`) |
| Scheduler đợt | Update phase + performance + outbox | `FOR UPDATE SKIP LOCKED` trên phase |
| Holdback | Gọi BKG (transaction của BKG) → transaction EVT lưu `tier_quotas` + outbox; lỗi bước 2 → bù `unblockSeats` | `requestId` idempotent |
| Hủy | Request + event + performances + phases + outbox | `FOR UPDATE` dòng `events` |
| Hoãn/dời lịch | Event + performances + phases + outbox | `FOR UPDATE` dòng `events` + advisory lock venue khi dời lịch |
| Projection báo cáo | UPSERT stats + `processed_events` | Theo dòng stats |
| Tổng hợp trạng thái sự kiện (BR-EVT-031) | Update performance + tính lại event + outbox | `FOR UPDATE` dòng `events` |
| Kết thúc đợt + rollover (BR-EVT-053) | Phase ENDED + cộng quota đợt kế tiếp + outbox `catalog.sales_phase.closed` | `FOR UPDATE` các phase của suất |
| Mục lịch địa điểm (BR-EVT-045) | Kiểm tra trùng + insert `venue_schedules` | Advisory lock venue (chung với tạo suất) |
| Tạo nhiều suất (BR-EVT-046) | Toàn bộ suất hoặc không | Advisory lock venue |
| Kho vé mời | Gọi BKG `reserveSeats` → transaction EVT lưu `invitation_quota`; lỗi bước 2 → bù `releaseReservedSeats` | `requestId` idempotent |
| Phát hành vé mời | Insert `event_invitations` + outbox `catalog.invitation.requested` | UNIQUE idempotency |
| Khuyến mãi | Update `promotions` có điều kiện `version` + outbox `catalog.promotion.*` | Optimistic (`version`) |
| Gắn lại seat map (BR-EVT-062) | Performance SALES_PAUSED + version mới + outbox `catalog.performance.seat_map_rebound`; sau commit gọi MOD-03 `confirmChangeApplied` (idempotent) | Optimistic (`version`) |

## 5. Audit

Audit fields trên mọi bảng; hành động duyệt/công khai/hoãn/hủy/holdback/tạm dừng khẩn cấp/đặt nổi bật/danh mục/mục lịch địa điểm/vé mời/khuyến mãi/lưu trữ/gắn lại sơ đồ ghi `audit_logs` qua `AuditService` của shared kernel (append-only, INV-013); tra cứu qua MOD-20. Data dictionary tổng: [data-dictionary.md](../../09-database/data-dictionary.md).
